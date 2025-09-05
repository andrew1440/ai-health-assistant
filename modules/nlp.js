const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Symptom keywords database (simplified)
const symptomKeywords = {
  fever: ['fever', 'temperature', 'hot', 'chills'],
  cough: ['cough', 'coughing', 'throat'],
  headache: ['headache', 'head', 'migraine', 'pain'],
  nausea: ['nausea', 'vomiting', 'sick', 'stomach'],
  fatigue: ['tired', 'fatigue', 'exhausted', 'weak']
};

// Medical knowledge base (simplified)
const medicalAdvice = {
  fever: 'Monitor temperature. Stay hydrated. Consult doctor if >101.5°F or persistent.',
  cough: 'Stay hydrated. Use cough drops. See doctor if severe or with fever.',
  headache: 'Rest in dark room. Hydrate. Over-the-counter pain relievers if needed.',
  nausea: 'Eat small meals. Ginger tea. Consult doctor if severe.',
  fatigue: 'Rest adequately. Balanced diet. See doctor if chronic.'
};

function analyzeSymptoms(text) {
  const tokens = tokenizer.tokenize(text.toLowerCase());
  const stemmedTokens = tokens.map(token => stemmer.stem(token));

  const detectedSymptoms = [];
  const advice = [];

  for (const [symptom, keywords] of Object.entries(symptomKeywords)) {
    const matched = keywords.some(keyword =>
      stemmedTokens.includes(stemmer.stem(keyword))
    );
    if (matched) {
      detectedSymptoms.push(symptom);
      advice.push(medicalAdvice[symptom]);
    }
  }

  return {
    detectedSymptoms,
    advice,
    confidence: detectedSymptoms.length > 0 ? 0.8 : 0.1,
    needsProfessional: detectedSymptoms.length > 2 || text.includes('severe') || text.includes('emergency')
  };
}

function generateFollowUpQuestions(symptoms) {
  const questions = [];
  if (symptoms.includes('fever')) {
    questions.push('What is your current temperature?');
    questions.push('How long have you had the fever?');
  }
  if (symptoms.includes('cough')) {
    questions.push('Is your cough dry or productive?');
    questions.push('Do you have shortness of breath?');
  }
  if (symptoms.includes('headache')) {
    questions.push('On a scale of 1-10, how severe is the pain?');
    questions.push('Where is the pain located?');
  }
  return questions;
}

module.exports = {
  analyzeSymptoms,
  generateFollowUpQuestions
};