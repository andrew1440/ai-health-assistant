import React, { useState } from 'react';
import './TreatmentRecommender.css';

const TreatmentRecommender = () => {
  const [patientData, setPatientData] = useState({
    age: '',
    gender: 'female',
    diagnosis: '',
    severity_score: 0.5,
    comorbidities: '',
    current_medications: ''
  });
  const [recommendations, setRecommendations] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setPatientData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!patientData.diagnosis.trim()) {
      setError('Please enter a diagnosis');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // Simulate treatment recommendation (in production, this would call the backend)
      const mockRecommendations = generateMockRecommendations(patientData);
      setRecommendations(mockRecommendations);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const generateMockRecommendations = (data) => {
    const recommendations = {
      primary_recommendations: [],
      alternative_options: [],
      treatment_plan: {
        immediate_actions: [],
        short_term_goals: [],
        long_term_goals: []
      },
      monitoring_schedule: [],
      lifestyle_modifications: [],
      follow_up_timeline: '4-6 weeks',
      confidence_score: 0.85
    };

    // Generate recommendations based on diagnosis
    const diagnosis = data.diagnosis.toLowerCase();

    if (diagnosis.includes('pneumonia')) {
      recommendations.primary_recommendations = [
        'Antibiotic therapy based on culture results',
        'Oxygen supplementation if hypoxemic',
        'Chest physiotherapy'
      ];
      recommendations.monitoring_schedule = [
        'Daily chest X-rays until improvement',
        'Oxygen saturation monitoring',
        'Vital signs every 4 hours'
      ];
    } else if (diagnosis.includes('diabetes')) {
      recommendations.primary_recommendations = [
        'Blood glucose monitoring',
        'Diabetes education program',
        'Medication adjustment as needed'
      ];
      recommendations.lifestyle_modifications = [
        'Carbohydrate counting education',
        'Regular exercise regimen',
        'Weight management support'
      ];
    } else if (diagnosis.includes('hypertension')) {
      recommendations.primary_recommendations = [
        'Antihypertensive medication regimen',
        'Blood pressure monitoring',
        'Lifestyle counseling'
      ];
      recommendations.lifestyle_modifications = [
        'Low sodium diet',
        'Regular aerobic exercise',
        'Stress management techniques'
      ];
    } else {
      recommendations.primary_recommendations = [
        'Consultation with appropriate specialist',
        'Comprehensive diagnostic evaluation',
        'Symptom management as indicated'
      ];
    }

    // Age-based considerations
    if (parseInt(data.age) > 65) {
      recommendations.primary_recommendations.unshift('Geriatric assessment and care coordination');
    }

    // Comorbidity considerations
    if (data.comorbidities) {
      recommendations.treatment_plan.immediate_actions.push('Review medication interactions');
    }

    return recommendations;
  };

  const resetForm = () => {
    setPatientData({
      age: '',
      gender: 'female',
      diagnosis: '',
      severity_score: 0.5,
      comorbidities: '',
      current_medications: ''
    });
    setRecommendations(null);
    setError(null);
  };

  return (
    <div className="treatment-recommender">
      <div className="recommender-header">
        <h2>💊 AI Treatment Recommendations</h2>
        <p>Get personalized treatment plans based on patient data and diagnosis</p>
      </div>

      <form onSubmit={handleSubmit} className="patient-form">
        <div className="form-grid">
          <div className="form-group">
            <label htmlFor="age">Age:</label>
            <input
              type="number"
              id="age"
              name="age"
              value={patientData.age}
              onChange={handleInputChange}
              min="1"
              max="120"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="gender">Gender:</label>
            <select
              id="gender"
              name="gender"
              value={patientData.gender}
              onChange={handleInputChange}
            >
              <option value="female">Female</option>
              <option value="male">Male</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div className="form-group full-width">
            <label htmlFor="diagnosis">Diagnosis:</label>
            <input
              type="text"
              id="diagnosis"
              name="diagnosis"
              value={patientData.diagnosis}
              onChange={handleInputChange}
              placeholder="e.g., Pneumonia, Diabetes, Hypertension"
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="severity_score">Severity Score:</label>
            <input
              type="range"
              id="severity_score"
              name="severity_score"
              min="0"
              max="1"
              step="0.1"
              value={patientData.severity_score}
              onChange={handleInputChange}
            />
            <span className="severity-display">{(patientData.severity_score * 10).toFixed(0)}/10</span>
          </div>

          <div className="form-group full-width">
            <label htmlFor="comorbidities">Comorbidities:</label>
            <input
              type="text"
              id="comorbidities"
              name="comorbidities"
              value={patientData.comorbidities}
              onChange={handleInputChange}
              placeholder="e.g., Diabetes, Hypertension, Asthma"
            />
          </div>

          <div className="form-group full-width">
            <label htmlFor="current_medications">Current Medications:</label>
            <input
              type="text"
              id="current_medications"
              name="current_medications"
              value={patientData.current_medications}
              onChange={handleInputChange}
              placeholder="e.g., Metformin, Lisinopril, Aspirin"
            />
          </div>
        </div>

        <div className="form-actions">
          <button type="submit" disabled={loading} className="recommend-btn">
            {loading ? '🔄 Generating...' : '🎯 Get Recommendations'}
          </button>
          <button type="button" onClick={resetForm} className="reset-btn">
            🔄 Reset
          </button>
        </div>
      </form>

      {error && (
        <div className="error-message">
          ❌ {error}
        </div>
      )}

      {recommendations && (
        <div className="recommendations-results">
          <h3>📋 Treatment Recommendations</h3>

          <div className="result-card confidence">
            <h4>Confidence Score</h4>
            <div className="confidence-display">
              <div className="confidence-bar">
                <div
                  className="confidence-fill"
                  style={{ width: `${recommendations.confidence_score * 100}%` }}
                ></div>
              </div>
              <span className="confidence-text">
                {Math.round(recommendations.confidence_score * 100)}% Confidence
              </span>
            </div>
          </div>

          <div className="result-grid">
            <div className="result-card primary-rec">
              <h4>💊 Primary Recommendations</h4>
              <ul>
                {recommendations.primary_recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>

            <div className="result-card monitoring">
              <h4>📊 Monitoring Schedule</h4>
              <ul>
                {recommendations.monitoring_schedule.map((item, index) => (
                  <li key={index}>{item}</li>
                ))}
              </ul>
            </div>
          </div>

          {recommendations.lifestyle_modifications.length > 0 && (
            <div className="result-card lifestyle">
              <h4>🏃 Lifestyle Modifications</h4>
              <ul>
                {recommendations.lifestyle_modifications.map((mod, index) => (
                  <li key={index}>{mod}</li>
                ))}
              </ul>
            </div>
          )}

          <div className="result-card treatment-plan">
            <h4>📅 Treatment Plan</h4>
            <div className="plan-sections">
              <div className="plan-section">
                <h5>Immediate Actions</h5>
                <ul>
                  {recommendations.treatment_plan.immediate_actions.map((action, index) => (
                    <li key={index}>{action}</li>
                  ))}
                </ul>
              </div>

              <div className="plan-section">
                <h5>Short-term Goals</h5>
                <ul>
                  {recommendations.treatment_plan.short_term_goals.map((goal, index) => (
                    <li key={index}>{goal}</li>
                  ))}
                </ul>
              </div>

              <div className="plan-section">
                <h5>Long-term Goals</h5>
                <ul>
                  {recommendations.treatment_plan.long_term_goals.map((goal, index) => (
                    <li key={index}>{goal}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          <div className="result-card follow-up">
            <h4>📅 Follow-up Timeline</h4>
            <p className="timeline">{recommendations.follow_up_timeline}</p>
          </div>

          <div className="disclaimer">
            <p>⚠️ <strong>Important:</strong> These AI-generated recommendations are for informational purposes only and should be reviewed and approved by qualified healthcare professionals before implementation.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default TreatmentRecommender;