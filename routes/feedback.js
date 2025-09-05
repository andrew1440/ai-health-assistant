const express = require('express');
const pool = require('../db');
const { authenticateToken } = require('../middleware/auth');

const router = express.Router();

// Submit feedback on advice accuracy
router.post('/', authenticateToken, async (req, res) => {
  const { adviceId, rating, comments } = req.body;

  try {
    await pool.query(
      'INSERT INTO feedback (user_id, advice_id, rating, comments) VALUES ($1, $2, $3, $4)',
      [req.user.id, adviceId, rating, comments]
    );

    // Placeholder: In real implementation, this would update the NLP model
    // For now, just log the feedback
    console.log(`Feedback received: Rating ${rating} for advice ${adviceId}`);

    res.json({ message: 'Feedback submitted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit feedback' });
  }
});

// Get user's feedback history
router.get('/', authenticateToken, async (req, res) => {
  try {
    const feedback = await pool.query(
      'SELECT * FROM feedback WHERE user_id = $1 ORDER BY created_at DESC',
      [req.user.id]
    );
    res.json(feedback.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
});

module.exports = router;