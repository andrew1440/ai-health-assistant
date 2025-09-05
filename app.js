const express = require('express');
const bodyParser = require('body-parser');
const cors = require('cors');
const helmet = require('helmet');
require('dotenv').config();
const { analyzeSymptoms, generateFollowUpQuestions } = require('./modules/nlp');
const { authenticateToken } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const symptomRoutes = require('./routes/symptoms');
const ehrRoutes = require('./routes/ehr');
const feedbackRoutes = require('./routes/feedback');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(helmet());
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/symptoms', symptomRoutes);
app.use('/api/ehr', ehrRoutes);
app.use('/api/feedback', feedbackRoutes);

// Basic route
app.get('/', (req, res) => {
  res.json({ message: 'AI Health Assistant API is running' });
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;