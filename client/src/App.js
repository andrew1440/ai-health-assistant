import React, { useState, useEffect } from 'react';
import './App.css';
import SymptomAnalyzer from './components/SymptomAnalyzer';
import ImageAnalyzer from './components/ImageAnalyzer';
import MonitoringDashboard from './components/MonitoringDashboard';
import TreatmentRecommender from './components/TreatmentRecommender';

function App() {
  const [activeTab, setActiveTab] = useState('symptoms');
  const [isConnected, setIsConnected] = useState(false);

  useEffect(() => {
    // Check backend connection
    fetch('http://localhost:3001/')
      .then(response => response.json())
      .then(data => {
        console.log('Backend connected:', data);
        setIsConnected(true);
      })
      .catch(error => {
        console.error('Backend connection failed:', error);
        setIsConnected(false);
      });
  }, []);

  return (
    <div className="App">
      <header className="App-header">
        <h1>🩺 AI Medical Diagnosis System</h1>
        <div className={`connection-status ${isConnected ? 'connected' : 'disconnected'}`}>
          {isConnected ? '✅ Backend Connected' : '❌ Backend Disconnected'}
        </div>
      </header>

      <nav className="App-navigation">
        <button
          className={activeTab === 'symptoms' ? 'active' : ''}
          onClick={() => setActiveTab('symptoms')}
        >
          Symptom Analysis
        </button>
        <button
          className={activeTab === 'images' ? 'active' : ''}
          onClick={() => setActiveTab('images')}
        >
          Image Analysis
        </button>
        <button
          className={activeTab === 'monitoring' ? 'active' : ''}
          onClick={() => setActiveTab('monitoring')}
        >
          Real-time Monitoring
        </button>
        <button
          className={activeTab === 'treatment' ? 'active' : ''}
          onClick={() => setActiveTab('treatment')}
        >
          Treatment Plans
        </button>
      </nav>

      <main className="App-main">
        {activeTab === 'symptoms' && <SymptomAnalyzer />}
        {activeTab === 'images' && <ImageAnalyzer />}
        {activeTab === 'monitoring' && <MonitoringDashboard />}
        {activeTab === 'treatment' && <TreatmentRecommender />}
      </main>

      <footer className="App-footer">
        <p>AI-Based Medical Diagnosis System - Multi-Specialty Healthcare Assistant</p>
        <p>Features: Radiology • Pathology • Cardiology • Real-time Monitoring • Treatment Planning</p>
      </footer>
    </div>
  );
}

export default App;
