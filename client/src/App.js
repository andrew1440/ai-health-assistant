import React, { useState } from 'react';
import './App.css';

function App() {
  const [symptoms, setSymptoms] = useState('');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!symptoms.trim()) {
      setError('Please describe your symptoms');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('http://localhost:3001/api/symptoms', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: symptoms,
          severity: 5, // Default severity
          durationHours: 24 // Default duration
        })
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

  return (
    <div className="App">
      <header className="App-header">
        <h1>AI Health Assistant</h1>
        <p>Describe your symptoms for personalized health advice</p>
      </header>

      <main className="container">
        <form onSubmit={handleSubmit} className="symptom-form">
          <div className="form-group">
            <label htmlFor="symptoms">Symptoms:</label>
            <textarea
              id="symptoms"
              value={symptoms}
              onChange={(e) => setSymptoms(e.target.value)}
              placeholder="Describe your symptoms (e.g., I have a headache and feel tired)"
              rows="4"
              required
            />
          </div>
          <button type="submit" disabled={loading}>
            {loading ? 'Analyzing...' : 'Get Health Advice'}
          </button>
        </form>

        {error && <div className="error">{error}</div>}

        {analysis && (
          <div className="results">
            <h2>Analysis Results</h2>
            <div className="detected-symptoms">
              <h3>Detected Symptoms:</h3>
              <ul>
                {analysis.analysis.detectedSymptoms.map((symptom, index) => (
                  <li key={index}>{symptom}</li>
                ))}
              </ul>
            </div>

            <div className="advice">
              <h3>Health Advice:</h3>
              {analysis.analysis.advice.map((advice, index) => (
                <p key={index}>{advice}</p>
              ))}
            </div>

            {analysis.analysis.needsProfessional && (
              <div className="warning">
                <strong>⚠️ Please consult a healthcare professional for proper diagnosis.</strong>
              </div>
            )}

            {analysis.followUpQuestions.length > 0 && (
              <div className="follow-up">
                <h3>Follow-up Questions:</h3>
                <ul>
                  {analysis.followUpQuestions.map((question, index) => (
                    <li key={index}>{question}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}

export default App;
