import React, { useState } from 'react';
import './SymptomAnalyzer.css';

const SymptomAnalyzer = () => {
  const [symptoms, setSymptoms] = useState('');
  const [severity, setSeverity] = useState(5);
  const [duration, setDuration] = useState(24);
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError('Please describe your symptoms');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          description: symptoms,
          severity: parseInt(severity),
          durationHours: parseInt(duration)
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to analyze symptoms');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const getSeverityColor = (level) => {
    if (level >= 8) return '#dc3545'; // red
    if (level >= 6) return '#fd7e14'; // orange
    if (level >= 4) return '#ffc107'; // yellow
    return '#28a745'; // green
  };

  const getSpecialtyIcon = (specialty) => {
    const icons = {
      cardiology: '❤️',
      pulmonology: '🫁',
      neurology: '🧠',
      gastroenterology: '🫄',
      dermatology: '🩹',
      rheumatology: '🦴',
      endocrinology: '🩸',
      general: '🏥'
    };
    return icons[specialty] || '🏥';
  };

  return (
    <div className="symptom-analyzer">
      <div className="analyzer-header">
        <h2>🩺 AI Symptom Analysis</h2>
        <p>Describe your symptoms and get AI-powered analysis with specialty recommendations</p>
      </div>

      <form onSubmit={handleSubmit} className="symptom-form">
        <div className="form-group">
          <label htmlFor="symptoms">Describe your symptoms:</label>
          <textarea
            id="symptoms"
            value={symptoms}
            onChange={(e) => setSymptoms(e.target.value)}
            placeholder="e.g., I have chest pain, shortness of breath, and feel dizzy..."
            rows="4"
            required
          />
        </div>

        <div className="form-row">
          <div className="form-group">
            <label htmlFor="severity">Severity (1-10):</label>
            <input
              type="range"
              id="severity"
              min="1"
              max="10"
              value={severity}
              onChange={(e) => setSeverity(e.target.value)}
            />
            <span className="severity-value">{severity}/10</span>
          </div>

          <div className="form-group">
            <label htmlFor="duration">Duration (hours):</label>
            <input
              type="number"
              id="duration"
              value={duration}
              onChange={(e) => setDuration(e.target.value)}
              min="1"
              max="8760"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="analyze-btn">
          {loading ? '🔄 Analyzing...' : '🔍 Analyze Symptoms'}
        </button>
      </form>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {analysis && (
        <div className="analysis-results">
          <h3>📋 Analysis Results</h3>

          <div className="result-card primary-diagnosis">
            <h4>Primary Diagnosis</h4>
            <p className="diagnosis">{analysis.analysis?.primary_diagnosis || 'Unknown'}</p>
            <div className="confidence">
              Confidence: <span style={{ color: getSeverityColor(analysis.analysis?.confidence * 10) }}>
                {Math.round((analysis.analysis?.confidence || 0) * 100)}%
              </span>
            </div>
          </div>

          <div className="result-grid">
            <div className="result-card specialties">
              <h4>🏥 Recommended Specialties</h4>
              <div className="specialty-list">
                {(analysis.recommendedSpecialties || analysis.analysis?.specialties || []).map((specialty, index) => (
                  <span key={index} className="specialty-tag">
                    {getSpecialtyIcon(specialty)} {specialty}
                  </span>
                ))}
              </div>
            </div>

            <div className="result-card urgency">
              <h4>🚨 Urgency Level</h4>
              <div className={`urgency-badge ${analysis.urgencyLevel || 'low'}`}>
                {analysis.urgencyLevel?.toUpperCase() || 'LOW'}
              </div>
              {analysis.isEmergency && (
                <p className="emergency-notice">⚠️ Seek immediate medical attention!</p>
              )}
            </div>
          </div>

          <div className="result-card recommendations">
            <h4>💊 Recommendations</h4>
            <ul>
              {(analysis.analysis?.advice || []).map((advice, index) => (
                <li key={index}>{advice}</li>
              ))}
            </ul>
          </div>

          {analysis.followUpQuestions && analysis.followUpQuestions.length > 0 && (
            <div className="result-card follow-up">
              <h4>❓ Follow-up Questions</h4>
              <ul>
                {analysis.followUpQuestions.map((question, index) => (
                  <li key={index}>{question}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="disclaimer">
            <p>⚠️ <strong>Disclaimer:</strong> This AI analysis is for informational purposes only and does not replace professional medical advice. Please consult a healthcare provider for proper diagnosis and treatment.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default SymptomAnalyzer;