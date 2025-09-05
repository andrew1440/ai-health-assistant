const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Sync EHR data (placeholder for actual EHR integration)
router.post('/sync', authenticateToken, async (req, res) => {
  const { ehrSystem, patientId } = req.body;

  try {
    // Placeholder: In real implementation, this would connect to actual EHR API
    const mockEhrData = {
      allergies: ['Penicillin'],
      medications: ['Ibuprofen 200mg'],
      conditions: ['Hypertension'],
      lastVisit: '2023-09-01'
    };

    await pool.query(
      'INSERT INTO ehr_data (user_id, ehr_system, data_type, data_content) VALUES ($1, $2, $3, $4)',
      [req.user.id, ehrSystem, 'patient_summary', JSON.stringify(mockEhrData)]
    );

    res.json({
      message: 'EHR data synced successfully',
      data: mockEhrData
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to sync EHR data' });
  }
});

// Get synced EHR data
router.get('/data', authenticateToken, async (req, res) => {
  try {
    const ehrData = await pool.query(
      'SELECT * FROM ehr_data WHERE user_id = $1 ORDER BY synced_at DESC',
      [req.user.id]
    );
    res.json(ehrData.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;