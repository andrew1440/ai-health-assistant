import React, { useState, useRef } from 'react';
import './ImageAnalyzer.css';

const ImageAnalyzer = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [specialty, setSpecialty] = useState('radiology');
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const fileInputRef = useRef(null);

  const specialties = [
    { value: 'radiology', label: 'Radiology (X-ray, CT, MRI)', icon: '🩻' },
    { value: 'pathology', label: 'Pathology (Histology)', icon: '🔬' },
    { value: 'cardiology', label: 'Cardiology (Echocardiogram)', icon: '❤️' }
  ];

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      setSelectedFile(file);
      setError(null);

      // Create preview
      const reader = new FileReader();
      reader.onload = (e) => setPreview(e.target.result);
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      setError('Please select an image file');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('file', selectedFile);

      const response = await fetch(`/api/ml/analyze-image?specialty=${specialty}`, {
        method: 'POST',
        body: formData,
      });

      if (!response.ok) {
        throw new Error('Failed to analyze image');
      }

      const data = await response.json();
      setAnalysis(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setSelectedFile(null);
    setPreview(null);
    setAnalysis(null);
    setError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const getConfidenceColor = (confidence) => {
    if (confidence >= 0.8) return '#28a745';
    if (confidence >= 0.6) return '#ffc107';
    return '#dc3545';
  };

  return (
    <div className="image-analyzer">
      <div className="analyzer-header">
        <h2>🖼️ AI Medical Image Analysis</h2>
        <p>Upload medical images for AI-powered analysis across multiple specialties</p>
      </div>

      <form onSubmit={handleSubmit} className="image-form">
        <div className="form-section">
          <div className="specialty-selection">
            <label>Select Specialty:</label>
            <div className="specialty-options">
              {specialties.map((spec) => (
                <button
                  key={spec.value}
                  type="button"
                  className={`specialty-btn ${specialty === spec.value ? 'active' : ''}`}
                  onClick={() => setSpecialty(spec.value)}
                >
                  <span className="specialty-icon">{spec.icon}</span>
                  <span className="specialty-label">{spec.label}</span>
                </button>
              ))}
            </div>
          </div>

          <div className="file-upload">
            <label htmlFor="image-upload" className="upload-label">
              📎 Choose Medical Image
            </label>
            <input
              ref={fileInputRef}
              type="file"
              id="image-upload"
              accept="image/*,.dcm,.nii"
              onChange={handleFileSelect}
              style={{ display: 'none' }}
            />
            <p className="upload-info">
              Supported formats: PNG, JPG, JPEG, DICOM (.dcm), NIfTI (.nii)
            </p>
          </div>
        </div>

        {preview && (
          <div className="image-preview">
            <h4>📸 Image Preview</h4>
            <div className="preview-container">
              <img src={preview} alt="Medical image preview" />
              <div className="image-info">
                <p><strong>File:</strong> {selectedFile.name}</p>
                <p><strong>Size:</strong> {(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                <p><strong>Specialty:</strong> {specialties.find(s => s.value === specialty)?.label}</p>
              </div>
            </div>
          </div>
        )}

        <div className="form-actions">
          <button type="submit" disabled={loading || !selectedFile} className="analyze-btn">
            {loading ? '🔄 Analyzing...' : '🔍 Analyze Image'}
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

      {analysis && (
        <div className="analysis-results">
          <h3>📋 Analysis Results</h3>

          <div className="result-card primary-finding">
            <h4>Primary Finding</h4>
            <div className="finding-content">
              <p className="diagnosis">{analysis.analysis?.primary_diagnosis || 'Normal'}</p>
              <div className="confidence-meter">
                <div className="confidence-bar">
                  <div
                    className="confidence-fill"
                    style={{
                      width: `${(analysis.confidence || 0) * 100}%`,
                      backgroundColor: getConfidenceColor(analysis.confidence || 0)
                    }}
                  ></div>
                </div>
                <span className="confidence-text">
                  {Math.round((analysis.confidence || 0) * 100)}% Confidence
                </span>
              </div>
            </div>
          </div>

          {analysis.analysis?.top_predictions && analysis.analysis.top_predictions.length > 0 && (
            <div className="result-card predictions">
              <h4>🔍 Top Predictions</h4>
              <div className="predictions-list">
                {analysis.analysis.top_predictions.map((pred, index) => (
                  <div key={index} className="prediction-item">
                    <span className="prediction-condition">{pred.condition}</span>
                    <span className="prediction-confidence">
                      {Math.round(pred.confidence * 100)}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="result-grid">
            {analysis.analysis?.recommendations && (
              <div className="result-card recommendations">
                <h4>💊 Clinical Recommendations</h4>
                <ul>
                  {analysis.analysis.recommendations.map((rec, index) => (
                    <li key={index}>{rec}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="result-card analysis-info">
              <h4>📊 Analysis Details</h4>
              <div className="info-grid">
                <div className="info-item">
                  <span className="label">Specialty:</span>
                  <span className="value">{specialty}</span>
                </div>
                <div className="info-item">
                  <span className="label">Processing Time:</span>
                  <span className="value">~2-3 seconds</span>
                </div>
                <div className="info-item">
                  <span className="label">Model Version:</span>
                  <span className="value">v1.0</span>
                </div>
                <div className="info-item">
                  <span className="label">Requires Review:</span>
                  <span className="value">
                    {(analysis.confidence || 0) < 0.8 ? 'Yes' : 'No'}
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div className="disclaimer">
            <p>⚠️ <strong>Important:</strong> This AI analysis is a supportive tool and does not replace professional radiological or pathological interpretation. All findings should be reviewed by qualified healthcare professionals.</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default ImageAnalyzer;