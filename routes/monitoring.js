const express = require('express');
const WebSocket = require('ws');

const router = express.Router();

// In-memory storage for monitoring data (replace with database in production)
let monitoringData = [];
let activeDevices = new Map(); // device_id -> last_seen

// WebSocket server for real-time data
let wss;

// Initialize WebSocket server with existing HTTP server
function initializeWebSocket(server) {
    wss = new WebSocket.Server({ server });

    wss.on('connection', (ws, req) => {
        const deviceId = req.url.split('/').pop() || 'unknown';
        console.log(`Device connected: ${deviceId}`);

        activeDevices.set(deviceId, new Date());

        ws.on('message', (message) => {
            try {
                const data = JSON.parse(message.toString());
                handleRealtimeData(deviceId, data, ws);
            } catch (error) {
                console.error('Error parsing WebSocket message:', error);
            }
        });

        ws.on('close', () => {
            console.log(`Device disconnected: ${deviceId}`);
            activeDevices.delete(deviceId);
        });

        // Send acknowledgment
        ws.send(JSON.stringify({ type: 'connected', deviceId }));
    });
}

// Handle real-time data from devices
function handleRealtimeData(deviceId, data, ws) {
    const timestamp = new Date().toISOString();

    // Process different types of monitoring data
    if (data.type === 'vitals') {
        const vitalsData = {
            id: monitoringData.length + 1,
            device_id: deviceId,
            type: 'vitals',
            heart_rate: data.heart_rate,
            blood_pressure: data.blood_pressure,
            oxygen_saturation: data.oxygen_saturation,
            temperature: data.temperature,
            timestamp,
            alerts: generateAlerts(data)
        };

        monitoringData.push(vitalsData);

        // Check for critical alerts
        const criticalAlerts = vitalsData.alerts.filter(alert => alert.severity === 'critical');
        if (criticalAlerts.length > 0) {
            broadcastAlert(deviceId, criticalAlerts);
        }

        // Send acknowledgment
        ws.send(JSON.stringify({
            type: 'data_received',
            timestamp,
            alerts: vitalsData.alerts
        }));

    } else if (data.type === 'ecg') {
        const ecgData = {
            id: monitoringData.length + 1,
            device_id: deviceId,
            type: 'ecg',
            signals: data.signals,
            sampling_rate: data.sampling_rate || 250,
            timestamp,
            analysis: analyzeECG(data.signals)
        };

        monitoringData.push(ecgData);

        ws.send(JSON.stringify({
            type: 'ecg_analysis',
            analysis: ecgData.analysis,
            timestamp
        }));

    } else if (data.type === 'activity') {
        const activityData = {
            id: monitoringData.length + 1,
            device_id: deviceId,
            type: 'activity',
            steps: data.steps,
            calories: data.calories,
            distance: data.distance,
            timestamp
        };

        monitoringData.push(activityData);

        ws.send(JSON.stringify({
            type: 'activity_logged',
            timestamp
        }));
    }
}

// Generate alerts based on vitals
function generateAlerts(vitals) {
    const alerts = [];

    if (vitals.heart_rate) {
        if (vitals.heart_rate < 50) {
            alerts.push({
                type: 'bradycardia',
                message: 'Heart rate is too low',
                severity: 'high',
                value: vitals.heart_rate
            });
        } else if (vitals.heart_rate > 120) {
            alerts.push({
                type: 'tachycardia',
                message: 'Heart rate is too high',
                severity: 'high',
                value: vitals.heart_rate
            });
        }
    }

    if (vitals.oxygen_saturation && vitals.oxygen_saturation < 95) {
        alerts.push({
            type: 'hypoxemia',
            message: 'Low oxygen saturation',
            severity: 'critical',
            value: vitals.oxygen_saturation
        });
    }

    if (vitals.temperature && vitals.temperature > 38.5) {
        alerts.push({
            type: 'fever',
            message: 'High temperature detected',
            severity: 'medium',
            value: vitals.temperature
        });
    }

    return alerts;
}

// Basic ECG analysis
function analyzeECG(signals) {
    // Simplified ECG analysis - in production, use ML models
    const avgAmplitude = signals.reduce((sum, val) => sum + Math.abs(val), 0) / signals.length;

    return {
        rhythm: avgAmplitude > 0.5 ? 'normal' : 'irregular',
        average_amplitude: avgAmplitude,
        potential_issues: avgAmplitude < 0.3 ? ['Low amplitude - check electrode contact'] : []
    };
}

// Broadcast alerts to connected healthcare providers
function broadcastAlert(deviceId, alerts) {
    wss.clients.forEach(client => {
        if (client.readyState === WebSocket.OPEN) {
            client.send(JSON.stringify({
                type: 'alert',
                deviceId,
                alerts,
                timestamp: new Date().toISOString()
            }));
        }
    });
}

// REST API endpoints

// Get monitoring data for a device
router.get('/:deviceId', (req, res) => {
    const { deviceId } = req.params;
    const deviceData = monitoringData.filter(data => data.device_id === deviceId);

    res.json({
        deviceId,
        data: deviceData,
        count: deviceData.length,
        lastSeen: activeDevices.get(deviceId)
    });
});

// Get all monitoring data
router.get('/', (req, res) => {
    const summary = {
        totalDevices: activeDevices.size,
        activeDevices: Array.from(activeDevices.keys()),
        totalReadings: monitoringData.length,
        recentAlerts: monitoringData
            .filter(data => data.alerts && data.alerts.length > 0)
            .slice(-10) // Last 10 alerts
    };

    res.json(summary);
});

// Register a new device
router.post('/devices', (req, res) => {
    const { deviceId, deviceType, userId } = req.body;

    if (!deviceId) {
        return res.status(400).json({ error: 'Device ID is required' });
    }

    activeDevices.set(deviceId, new Date());

    res.status(201).json({
        deviceId,
        deviceType: deviceType || 'wearable',
        userId: userId || 1,
        registered: true,
        websocketUrl: `ws://localhost:3001/monitoring/ws/${deviceId}`
    });
});

// Get device status
router.get('/devices/:deviceId/status', (req, res) => {
    const { deviceId } = req.params;
    const lastSeen = activeDevices.get(deviceId);

    if (!lastSeen) {
        return res.status(404).json({ error: 'Device not found' });
    }

    const isActive = (new Date() - lastSeen) < 300000; // 5 minutes

    res.json({
        deviceId,
        isActive,
        lastSeen,
        status: isActive ? 'online' : 'offline'
    });
});

// Manual alert trigger (for testing)
router.post('/:deviceId/alert', (req, res) => {
    const { deviceId } = req.params;
    const { message, severity = 'medium' } = req.body;

    const alert = {
        type: 'manual',
        message,
        severity,
        timestamp: new Date().toISOString()
    };

    broadcastAlert(deviceId, [alert]);

    res.json({ success: true, alert });
});

// Export initialization function and router
module.exports = { router, initializeWebSocket };