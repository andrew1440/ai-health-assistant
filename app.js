const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const { analyzeSymptoms, generateFollowUpQuestions } = require('./modules/nlp');
const authRoutes = require('./routes/auth');
const symptomRoutes = require('./routes/symptoms');
const ehrRoutes = require('./routes/ehr');
const feedbackRoutes = require('./routes/feedback');
const { router: monitoringRoutes, initializeWebSocket } = require('./routes/monitoring');
const fusionRoutes = require('./routes/fusion');
const {
  apiLimiter,
  authLimiter,
  authenticateToken,
  authorizeRoles,
  sanitizeInput,
  corsOptions,
  auditLogger
} = require('./middleware/security');

const app = express();
const PORT = process.env.PORT || 3001;

// Trust proxy for rate limiting (needed when behind a proxy like React dev server)
app.set('trust proxy', 1);

// Security middleware
app.use(apiLimiter); // Rate limiting
app.use(sanitizeInput); // Input sanitization
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
    },
  },
}));
app.use(cors(corsOptions)); // Secure CORS
app.use(bodyParser.json({ limit: '10mb' })); // Limit payload size
app.use(bodyParser.urlencoded({ extended: true, limit: '10mb' }));

// Routes
app.use('/api/auth', authLimiter, authRoutes); // Stricter rate limiting for auth
app.use('/api/symptoms', symptomRoutes); // Public endpoint for demo
app.use('/api/ehr', authenticateToken, authorizeRoles('doctor', 'admin'), ehrRoutes);
app.use('/api/feedback', authenticateToken, feedbackRoutes);
app.use('/api/monitoring', authenticateToken, monitoringRoutes);
app.use('/api/fusion', authenticateToken, fusionRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'AI Health Assistant API is running' });
});


// Start the server
const server = app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

// Initialize WebSocket server with the HTTP server
initializeWebSocket(server);
console.log('WebSocket server initialized on main server');

module.exports = { app, server };