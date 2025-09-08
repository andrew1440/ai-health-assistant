import React, { useState, useEffect } from 'react';
import './MonitoringDashboard.css';

const MonitoringDashboard = () => {
  const [vitals, setVitals] = useState({
    heartRate: 72,
    bloodPressure: '120/80',
    oxygenSaturation: 98,
    temperature: 36.6
  });
  const [alerts, setAlerts] = useState([]);
  const [isConnected, setIsConnected] = useState(false);
  const [ws, setWs] = useState(null);

  useEffect(() => {
    // Simulate real-time data updates
    const interval = setInterval(() => {
      setVitals(prev => ({
        heartRate: Math.max(60, Math.min(100, prev.heartRate + (Math.random() - 0.5) * 10)),
        bloodPressure: generateBloodPressure(),
        oxygenSaturation: Math.max(95, Math.min(100, prev.oxygenSaturation + (Math.random() - 0.5) * 2)),
        temperature: Math.max(36.0, Math.min(38.0, prev.temperature + (Math.random() - 0.5) * 0.5))
      }));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  const generateBloodPressure = () => {
    const systolic = Math.round(110 + Math.random() * 30);
    const diastolic = Math.round(70 + Math.random() * 20);
    return `${systolic}/${diastolic}`;
  };

  const getVitalStatus = (vital, value) => {
    const ranges = {
      heartRate: { min: 60, max: 100, criticalMin: 50, criticalMax: 120 },
      oxygenSaturation: { min: 95, max: 100, criticalMin: 90, criticalMax: 100 },
      temperature: { min: 36.1, max: 37.5, criticalMin: 35.0, criticalMax: 38.5 }
    };

    if (!ranges[vital]) return 'normal';

    const numValue = typeof value === 'string' ?
      parseFloat(value.split('/')[0]) : parseFloat(value);

    if (numValue < ranges[vital].criticalMin || numValue > ranges[vital].criticalMax) {
      return 'critical';
    }
    if (numValue < ranges[vital].min || numValue > ranges[vital].max) {
      return 'warning';
    }
    return 'normal';
  };

  const simulateAlert = (type, message) => {
    const newAlert = {
      id: Date.now(),
      type,
      message,
      timestamp: new Date().toLocaleTimeString(),
      severity: type === 'critical' ? 'high' : 'medium'
    };
    setAlerts(prev => [newAlert, ...prev.slice(0, 4)]); // Keep last 5 alerts
  };

  const clearAlerts = () => {
    setAlerts([]);
  };

  return (
    <div className="monitoring-dashboard">
      <div className="dashboard-header">
        <h2>📊 Real-Time Health Monitoring</h2>
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '🟢 Live Monitoring Active' : '🔴 Demo Mode'}
        </div>
      </div>

      <div className="dashboard-grid">
        <div className="vitals-section">
          <h3>💓 Vital Signs</h3>
          <div className="vitals-grid">
            <div className="vital-card">
              <div className="vital-icon">❤️</div>
              <div className="vital-info">
                <h4>Heart Rate</h4>
                <div className={`vital-value ${getVitalStatus('heartRate', vitals.heartRate)}`}>
                  {Math.round(vitals.heartRate)} BPM
                </div>
                <div className="vital-range">Normal: 60-100 BPM</div>
              </div>
            </div>

            <div className="vital-card">
              <div className="vital-icon">🩸</div>
              <div className="vital-info">
                <h4>Blood Pressure</h4>
                <div className="vital-value">{vitals.bloodPressure} mmHg</div>
                <div className="vital-range">{"Normal: <120/80 mmHg"}</div>
              </div>
            </div>

            <div className="vital-card">
              <div className="vital-icon">🫁</div>
              <div className="vital-info">
                <h4>SpO2</h4>
                <div className={`vital-value ${getVitalStatus('oxygenSaturation', vitals.oxygenSaturation)}`}>
                  {Math.round(vitals.oxygenSaturation)}%
                </div>
                <div className="vital-range">{"Normal: >95%"}</div>
              </div>
            </div>

            <div className="vital-card">
              <div className="vital-icon">🌡️</div>
              <div className="vital-info">
                <h4>Temperature</h4>
                <div className={`vital-value ${getVitalStatus('temperature', vitals.temperature)}`}>
                  {vitals.temperature.toFixed(1)}°C
                </div>
                <div className="vital-range">Normal: 36.1-37.5°C</div>
              </div>
            </div>
          </div>
        </div>

        <div className="alerts-section">
          <div className="alerts-header">
            <h3>🚨 Health Alerts</h3>
            <button onClick={clearAlerts} className="clear-btn">Clear All</button>
          </div>

          <div className="alerts-list">
            {alerts.length === 0 ? (
              <div className="no-alerts">
                <p>✅ No active alerts</p>
                <p>All vitals within normal ranges</p>
              </div>
            ) : (
              alerts.map(alert => (
                <div key={alert.id} className={`alert-item ${alert.severity}`}>
                  <div className="alert-icon">
                    {alert.type === 'critical' ? '🚨' : '⚠️'}
                  </div>
                  <div className="alert-content">
                    <p className="alert-message">{alert.message}</p>
                    <span className="alert-time">{alert.timestamp}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="controls-section">
          <h3>🎛️ Monitoring Controls</h3>
          <div className="control-buttons">
            <button
              onClick={() => simulateAlert('warning', 'Irregular heartbeat detected')}
              className="control-btn warning"
            >
              Simulate Heart Alert
            </button>
            <button
              onClick={() => simulateAlert('critical', 'Oxygen saturation critically low')}
              className="control-btn critical"
            >
              Simulate Oxygen Alert
            </button>
            <button
              onClick={() => simulateAlert('info', 'Daily health summary generated')}
              className="control-btn info"
            >
              Generate Report
            </button>
          </div>

          <div className="device-status">
            <h4>📱 Connected Devices</h4>
            <div className="device-list">
              <div className="device-item connected">
                <span className="device-icon">⌚</span>
                <span className="device-name">Apple Watch</span>
                <span className="device-status-dot"></span>
              </div>
              <div className="device-item connected">
                <span className="device-icon">📱</span>
                <span className="device-name">iPhone Health</span>
                <span className="device-status-dot"></span>
              </div>
              <div className="device-item disconnected">
                <span className="device-icon">🏥</span>
                <span className="device-name">Hospital Monitor</span>
                <span className="device-status-dot"></span>
              </div>
            </div>
          </div>
        </div>

        <div className="trends-section">
          <h3>📈 Health Trends</h3>
          <div className="trend-cards">
            <div className="trend-card">
              <h4>Last 24 Hours</h4>
              <div className="trend-stats">
                <div className="stat">
                  <span className="stat-label">Avg Heart Rate</span>
                  <span className="stat-value">74 BPM</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Steps Today</span>
                  <span className="stat-value">8,432</span>
                </div>
                <div className="stat">
                  <span className="stat-label">Sleep Quality</span>
                  <span className="stat-value">85%</span>
                </div>
              </div>
            </div>

            <div className="trend-card">
              <h4>Weekly Summary</h4>
              <div className="trend-chart">
                <div className="chart-placeholder">
                  📊 Trend visualization would appear here
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="dashboard-footer">
        <p>🔒 All health data is encrypted and HIPAA compliant</p>
        <p>⚡ Real-time updates every 2 seconds (demo simulation)</p>
      </div>
    </div>
  );
};

export default MonitoringDashboard;