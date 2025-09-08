const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const rateLimit = require('express-rate-limit');

// Security configuration
const SECURITY_CONFIG = {
  JWT_SECRET: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
  ENCRYPTION_KEY: process.env.ENCRYPTION_KEY || 'your-32-character-encryption-key12',
  BCRYPT_ROUNDS: 12,
  MAX_LOGIN_ATTEMPTS: 5,
  LOCKOUT_TIME: 15 * 60 * 1000, // 15 minutes
  SESSION_TIMEOUT: 24 * 60 * 60 * 1000, // 24 hours
  HIPAA_COMPLIANCE: true
};

// Rate limiting
const createRateLimiter = (windowMs, maxRequests, message) => {
  return rateLimit({
    windowMs,
    max: maxRequests,
    message: { error: message },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

// General API rate limiter
const apiLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  100, // limit each IP to 100 requests per windowMs
  'Too many requests from this IP, please try again later.'
);

// Authentication rate limiter
const authLimiter = createRateLimiter(
  15 * 60 * 1000, // 15 minutes
  5, // limit each IP to 5 auth attempts per windowMs
  'Too many authentication attempts, please try again later.'
);

// Data encryption/decryption utilities
class DataEncryption {
  constructor() {
    this.algorithm = 'aes-256-gcm';
    this.key = crypto.scryptSync(SECURITY_CONFIG.ENCRYPTION_KEY, 'salt', 32);
  }

  encrypt(text) {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipher(this.algorithm, this.key);
    cipher.setAAD(Buffer.from('medical-data'));

    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');

    const authTag = cipher.getAuthTag();

    return {
      encrypted,
      iv: iv.toString('hex'),
      authTag: authTag.toString('hex')
    };
  }

  decrypt(encryptedData) {
    try {
      const decipher = crypto.createDecipher(this.algorithm, this.key);
      decipher.setAAD(Buffer.from('medical-data'));
      decipher.setAuthTag(Buffer.from(encryptedData.authTag, 'hex'));

      let decrypted = decipher.update(encryptedData.encrypted, 'hex', 'utf8');
      decrypted += decipher.final('utf8');

      return decrypted;
    } catch (error) {
      throw new Error('Decryption failed - data may be corrupted');
    }
  }
}

// HIPAA-compliant audit logging
class AuditLogger {
  constructor() {
    this.logs = [];
  }

  logAccess(userId, action, resource, ipAddress, userAgent) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      userId,
      action,
      resource,
      ipAddress,
      userAgent,
      compliance: 'HIPAA',
      eventType: 'access'
    };

    this.logs.push(logEntry);
    console.log(`[AUDIT] ${userId} ${action} ${resource} from ${ipAddress}`);

    // In production, would write to secure audit log
  }

  logDataModification(userId, action, resource, oldValue, newValue, ipAddress) {
    const logEntry = {
      timestamp: new Date().toISOString(),
      userId,
      action,
      resource,
      oldValue: this.maskSensitiveData(oldValue),
      newValue: this.maskSensitiveData(newValue),
      ipAddress,
      compliance: 'HIPAA',
      eventType: 'modification'
    };

    this.logs.push(logEntry);
    console.log(`[AUDIT] ${userId} modified ${resource}`);
  }

  maskSensitiveData(data) {
    if (typeof data === 'string') {
      // Mask PHI (Protected Health Information)
      return data.replace(/\b\d{3}-\d{2}-\d{4}\b/g, 'XXX-XX-XXXX') // SSN
                 .replace(/\b\d{10}\b/g, 'XXXXXXXXXX'); // Phone
    }
    return data;
  }

  getLogs(userId = null, limit = 100) {
    let filteredLogs = this.logs;
    if (userId) {
      filteredLogs = this.logs.filter(log => log.userId === userId);
    }
    return filteredLogs.slice(-limit);
  }
}

// Authentication middleware
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ error: 'Access token required' });
  }

  jwt.verify(token, SECURITY_CONFIG.JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ error: 'Invalid or expired token' });
    }

    req.user = user;

    // Log access for HIPAA compliance
    auditLogger.logAccess(
      user.id,
      'ACCESS',
      req.originalUrl,
      req.ip,
      req.get('User-Agent')
    );

    next();
  });
};

// Role-based authorization middleware
const authorizeRoles = (...roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Data sanitization middleware
const sanitizeInput = (req, res, next) => {
  // Remove potential XSS vectors
  const sanitize = (obj) => {
    for (let key in obj) {
      if (typeof obj[key] === 'string') {
        // Basic XSS prevention
        obj[key] = obj[key].replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '');
        obj[key] = obj[key].replace(/javascript:/gi, '');
        obj[key] = obj[key].replace(/on\w+\s*=/gi, '');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  if (req.params) sanitize(req.params);

  next();
};

// CORS configuration for medical data
const corsOptions = {
  origin: function (origin, callback) {
    // Allow localhost development and specific medical institution domains
    const allowedOrigins = [
      'http://localhost:3000',
      'http://localhost:3001',
      'http://127.0.0.1:3000',
      'http://127.0.0.1:3001',
      'https://medical-institution.com',
      // Add your allowed domains here
    ];

    // Allow requests with no origin (like mobile apps or curl requests)
    // Allow localhost origins for development
    if (!origin || allowedOrigins.indexOf(origin) !== -1 || origin.includes('localhost')) {
      callback(null, true);
    } else {
      console.log(`CORS blocked origin: ${origin}`);
      callback(new Error('Not allowed by CORS'));
    }
  },
  credentials: true,
  optionsSuccessStatus: 200,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};

// Session management
class SessionManager {
  constructor() {
    this.sessions = new Map();
  }

  createSession(userId, userAgent, ipAddress) {
    const sessionId = crypto.randomBytes(32).toString('hex');
    const session = {
      id: sessionId,
      userId,
      userAgent,
      ipAddress,
      createdAt: new Date(),
      lastActivity: new Date(),
      expiresAt: new Date(Date.now() + SECURITY_CONFIG.SESSION_TIMEOUT)
    };

    this.sessions.set(sessionId, session);
    return sessionId;
  }

  validateSession(sessionId, userAgent, ipAddress) {
    const session = this.sessions.get(sessionId);

    if (!session) {
      return false;
    }

    // Check if session expired
    if (new Date() > session.expiresAt) {
      this.sessions.delete(sessionId);
      return false;
    }

    // Check for suspicious activity (different IP or user agent)
    if (session.ipAddress !== ipAddress || session.userAgent !== userAgent) {
      auditLogger.logAccess(
        session.userId,
        'SUSPICIOUS_ACTIVITY',
        'session',
        ipAddress,
        userAgent
      );
      // In production, might require additional verification
    }

    // Update last activity
    session.lastActivity = new Date();
    return true;
  }

  destroySession(sessionId) {
    this.sessions.delete(sessionId);
  }

  cleanupExpiredSessions() {
    const now = new Date();
    for (const [sessionId, session] of this.sessions) {
      if (now > session.expiresAt) {
        this.sessions.delete(sessionId);
      }
    }
  }
}

// Initialize security components
const dataEncryption = new DataEncryption();
const auditLogger = new AuditLogger();
const sessionManager = new SessionManager();

// Periodic cleanup of expired sessions
setInterval(() => {
  sessionManager.cleanupExpiredSessions();
}, 60 * 60 * 1000); // Clean up every hour

module.exports = {
  SECURITY_CONFIG,
  apiLimiter,
  authLimiter,
  authenticateToken,
  authorizeRoles,
  sanitizeInput,
  corsOptions,
  dataEncryption,
  auditLogger,
  sessionManager
};