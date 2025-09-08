const express = require('express');
const { analyzeSymptoms, generateFollowUpQuestions, integrateWithMLService } = require('../modules/nlp');
const { authenticateToken } = require('../middleware/security');

const router = express.Router();

// In-memory storage for testing (replace with database in production)
let symptomsHistory = [];
let adviceHistory = [];

// Get user's symptom history
router.get('/', (req, res) => {
  res.json(symptomsHistory);
});

// Report new symptoms (public endpoint for demo purposes)
router.post('/', async (req, res) => {
  const { description, severity = 5, durationHours = 24 } = req.body;

  if (!description) {
    return res.status(400).json({ error: 'Description is required' });
  }

  try {
    // Use a default user ID for testing
    const defaultUserId = 1;

    // Analyze symptoms with enhanced NLP
    const analysis = analyzeSymptoms(description);
    const enhancedAnalysis = integrateWithMLService(description, analysis);
    const followUpQuestions = generateFollowUpQuestions(analysis.detectedSymptoms);

    // Create symptom record
    const newSymptom = {
      id: symptomsHistory.length + 1,
      user_id: defaultUserId,
      symptom_description: description,
      severity,
      duration_hours: durationHours,
      reported_at: new Date().toISOString()
    };

    // Create advice record
    const newAdvice = {
      id: adviceHistory.length + 1,
      user_id: defaultUserId,
      symptoms: description,
      ai_advice: analysis.advice.join('; '),
      confidence_score: analysis.confidence,
      follow_up_required: analysis.needsProfessional,
      created_at: new Date().toISOString()
    };

    // Store in memory
    symptomsHistory.push(newSymptom);
    adviceHistory.push(newAdvice);

    res.status(201).json({
      symptom: newSymptom,
      analysis: enhancedAnalysis,
      followUpQuestions,
      specialties: enhancedAnalysis.specialties || [],
      urgencyLevel: enhancedAnalysis.urgencyLevel || 'low',
      recommendedSpecialties: enhancedAnalysis.recommendedSpecialties || ['general']
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

// Get advice history
router.get('/advice', (req, res) => {
  res.json(adviceHistory);
});

module.exports = router;