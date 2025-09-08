const express = require('express');
const axios = require('axios');

const router = express.Router();

// Add axios to package.json dependencies
// This route integrates with the Python multimodal fusion service

// Fuse image analysis with patient data
router.post('/analyze-multimodal', async (req, res) => {
  const { imageAnalysis, patientData, genomicData } = req.body;

  if (!imageAnalysis || !patientData) {
    return res.status(400).json({
      error: 'Image analysis and patient data are required'
    });
  }

  try {
    // Call Python ML service for multimodal fusion
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

    const response = await axios.post(`${mlServiceUrl}/api/ml/analyze-image`, {
      specialty: imageAnalysis.specialty || 'radiology',
      patient_data: {
        ...patientData,
        genomic_data: genomicData || {}
      }
    }, {
      headers: {
        'Content-Type': 'application/json'
      }
    });

    res.json({
      fusedAnalysis: response.data,
      timestamp: new Date().toISOString(),
      integration: 'python_ml_service'
    });

  } catch (error) {
    console.error('Error calling ML service:', error.message);

    // Fallback to basic fusion if ML service is unavailable
    const basicFusion = performBasicFusion(imageAnalysis, patientData, genomicData);

    res.status(206).json({ // 206 Partial Content - using fallback
      fusedAnalysis: basicFusion,
      timestamp: new Date().toISOString(),
      integration: 'fallback_basic_fusion',
      warning: 'ML service unavailable, using basic fusion'
    });
  }
});

// Predict disease progression
router.post('/predict-progression', async (req, res) => {
  const { patientHistory, currentAnalysis } = req.body;

  if (!patientHistory) {
    return res.status(400).json({
      error: 'Patient history is required'
    });
  }

  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

    const response = await axios.post(`${mlServiceUrl}/api/ml/predict-progression`, {
      patient_history: patientHistory
    });

    res.json({
      prediction: response.data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error calling prediction service:', error.message);

    // Fallback prediction
    const fallbackPrediction = {
      progression_risk: 'unknown',
      timeline: {},
      recommendations: ['Unable to generate prediction - consult healthcare provider']
    };

    res.status(206).json({
      prediction: fallbackPrediction,
      timestamp: new Date().toISOString(),
      warning: 'Prediction service unavailable'
    });
  }
});

// Get fusion statistics
router.get('/stats', (req, res) => {
  // In production, this would track fusion operations
  res.json({
    totalFusions: 0,
    successfulFusions: 0,
    averageConfidence: 0.0,
    lastFusion: null
  });
});

// Basic fusion fallback function
function performBasicFusion(imageAnalysis, patientData, genomicData = {}) {
  const fusedResult = {
    primary_diagnosis: imageAnalysis.primary_diagnosis || 'unknown',
    confidence: imageAnalysis.confidence || 0.0,
    risk_factors: [],
    recommendations: []
  };

  // Basic risk assessment
  if (patientData.age > 60) {
    fusedResult.risk_factors.push('Advanced age');
  }

  if (patientData.smoking_history) {
    fusedResult.risk_factors.push('Smoking history');
  }

  if (patientData.family_history) {
    fusedResult.risk_factors.push('Family history');
  }

  // Genomic risk factors
  if (genomicData.risk_variants && genomicData.risk_variants.length > 0) {
    fusedResult.risk_factors.push('Genetic predisposition');
  }

  // Generate recommendations
  if (fusedResult.risk_factors.length > 0) {
    fusedResult.recommendations.push('Consult with healthcare provider for comprehensive evaluation');
  }

  if (imageAnalysis.confidence < 0.7) {
    fusedResult.recommendations.push('Consider additional diagnostic tests');
  }

  return fusedResult;
}

// Get treatment recommendations
router.post('/recommend-treatment', async (req, res) => {
  const { patientData, diagnosis } = req.body;

  if (!patientData || !diagnosis) {
    return res.status(400).json({
      error: 'Patient data and diagnosis are required'
    });
  }

  try {
    const mlServiceUrl = process.env.ML_SERVICE_URL || 'http://localhost:8000';

    const response = await axios.post(`${mlServiceUrl}/api/ml/recommend-treatment`, {
      patient_data: patientData,
      diagnosis: diagnosis
    });

    res.json({
      treatmentRecommendations: response.data,
      timestamp: new Date().toISOString()
    });

  } catch (error) {
    console.error('Error calling treatment recommendation service:', error.message);

    // Fallback recommendations
    const fallbackRecommendations = {
      primary_recommendations: [
        'Consult with healthcare provider',
        'Complete comprehensive evaluation'
      ],
      alternative_options: [
        'Consider specialist consultation',
        'Review current medications'
      ],
      treatment_plan: {
        immediate_actions: ['Schedule follow-up'],
        monitoring_schedule: ['Regular check-ups']
      }
    };

    res.status(206).json({
      treatmentRecommendations: fallbackRecommendations,
      timestamp: new Date().toISOString(),
      warning: 'Treatment recommendation service unavailable'
    });
  }
});

module.exports = router;