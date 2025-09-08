const natural = require('natural');
const tokenizer = new natural.WordTokenizer();
const stemmer = natural.PorterStemmer;

// Multi-specialty symptom keywords database
const symptomKeywords = {
  // General symptoms
  fever: ['fever', 'temperature', 'hot', 'chills', 'febrile'],
  cough: ['cough', 'coughing', 'throat', 'phlegm', 'sputum'],
  headache: ['headache', 'head', 'migraine', 'cephalgia'],
  nausea: ['nausea', 'vomiting', 'emesis', 'sick', 'stomach'],
  fatigue: ['tired', 'fatigue', 'exhausted', 'weak', 'lethargy'],

  // Respiratory symptoms
  shortness_of_breath: ['shortness of breath', 'dyspnea', 'breathless', 'difficulty breathing'],
  wheezing: ['wheezing', 'whistling', 'asthma', 'bronchospasm'],
  chest_pain: ['chest pain', 'chest discomfort', 'angina', 'thoracic pain'],

  // Cardiovascular symptoms
  palpitations: ['palpitations', 'heart racing', 'irregular heartbeat', 'arrhythmia'],
  edema: ['swelling', 'edema', 'fluid retention', 'pitting edema'],
  syncope: ['fainting', 'syncope', 'passing out', 'dizziness'],

  // Gastrointestinal symptoms
  abdominal_pain: ['abdominal pain', 'stomach pain', 'belly ache', 'cramping'],
  diarrhea: ['diarrhea', 'loose stools', 'watery stool'],
  constipation: ['constipation', 'hard stools', 'difficulty defecating'],

  // Neurological symptoms
  dizziness: ['dizziness', 'vertigo', 'lightheaded', 'spinning'],
  numbness: ['numbness', 'tingling', 'paresthesia', 'pins and needles'],
  confusion: ['confusion', 'disoriented', 'memory loss', 'cognitive impairment'],

  // Dermatological symptoms
  rash: ['rash', 'skin eruption', 'dermatitis', 'hives'],
  itching: ['itching', 'pruritus', 'itchy skin'],
  skin_lesions: ['lesions', 'sores', 'ulcers', 'wounds'],

  // Musculoskeletal symptoms
  joint_pain: ['joint pain', 'arthritis', 'arthralgia'],
  muscle_pain: ['muscle pain', 'myalgia', 'soreness'],
  back_pain: ['back pain', 'low back pain', 'lumbar pain'],

  // Endocrine symptoms
  excessive_thirst: ['excessive thirst', 'polydipsia', 'thirsty'],
  frequent_urination: ['frequent urination', 'polyuria', 'urinating often'],
  weight_changes: ['weight loss', 'weight gain', 'unexplained weight change']
};

// Specialty-specific medical knowledge base
const medicalAdvice = {
  // General
  fever: 'Monitor temperature. Stay hydrated. Consult doctor if >101.5°F or persistent.',
  cough: 'Stay hydrated. Use cough drops. See doctor if severe or with fever.',
  headache: 'Rest in dark room. Hydrate. Over-the-counter pain relievers if needed.',
  nausea: 'Eat small meals. Ginger tea. Consult doctor if severe.',
  fatigue: 'Rest adequately. Balanced diet. See doctor if chronic.',

  // Respiratory
  shortness_of_breath: 'Seek immediate medical attention if severe. Monitor oxygen saturation.',
  wheezing: 'Use rescue inhaler if prescribed. Seek medical attention if worsening.',
  chest_pain: 'Seek immediate medical attention. May indicate cardiac emergency.',

  // Cardiovascular
  palpitations: 'Monitor heart rate. Consult cardiologist if persistent or concerning.',
  edema: 'Elevate affected areas. Consult doctor for evaluation of underlying cause.',
  syncope: 'Seek medical evaluation. May indicate cardiac or neurological issues.',

  // Gastrointestinal
  abdominal_pain: 'Monitor for severity and associated symptoms. Seek care if severe.',
  diarrhea: 'Stay hydrated. BRAT diet. Consult doctor if bloody or persistent.',
  constipation: 'Increase fiber and water intake. Consult doctor if chronic.',

  // Neurological
  dizziness: 'Avoid sudden movements. Consult doctor if persistent or severe.',
  numbness: 'Seek medical evaluation. May indicate neurological issues.',
  confusion: 'Seek immediate medical attention. May indicate serious condition.',

  // Dermatological
  rash: 'Avoid irritants. Use prescribed creams. Consult dermatologist if persistent.',
  itching: 'Use moisturizers. Antihistamines if appropriate. Consult doctor if severe.',
  skin_lesions: 'Keep clean and covered. Seek medical evaluation for proper diagnosis.',

  // Musculoskeletal
  joint_pain: 'Rest affected joints. Use anti-inflammatories if appropriate. Consult rheumatologist.',
  muscle_pain: 'Rest and gentle stretching. Consult doctor if severe or persistent.',
  back_pain: 'Maintain good posture. Gentle exercises. Consult doctor if severe.',

  // Endocrine
  excessive_thirst: 'Monitor blood sugar if diabetic. Consult endocrinologist.',
  frequent_urination: 'Monitor fluid intake. Consult doctor for evaluation.',
  weight_changes: 'Consult healthcare provider for evaluation of underlying causes.'
};

// Specialty mapping for symptoms
const specialtyMapping = {
  fever: 'general',
  cough: 'pulmonology',
  headache: 'neurology',
  nausea: 'gastroenterology',
  fatigue: 'general',
  shortness_of_breath: 'pulmonology',
  wheezing: 'pulmonology',
  chest_pain: 'cardiology',
  palpitations: 'cardiology',
  edema: 'cardiology',
  syncope: 'cardiology',
  abdominal_pain: 'gastroenterology',
  diarrhea: 'gastroenterology',
  constipation: 'gastroenterology',
  dizziness: 'neurology',
  numbness: 'neurology',
  confusion: 'neurology',
  rash: 'dermatology',
  itching: 'dermatology',
  skin_lesions: 'dermatology',
  joint_pain: 'rheumatology',
  muscle_pain: 'orthopedics',
  back_pain: 'orthopedics',
  excessive_thirst: 'endocrinology',
  frequent_urination: 'endocrinology',
  weight_changes: 'endocrinology'
};

function analyzeSymptoms(text) {
  const tokens = tokenizer.tokenize(text.toLowerCase());
  const stemmedTokens = tokens.map(token => stemmer.stem(token));

  const detectedSymptoms = [];
  const advice = [];
  const specialties = new Set();
  const severityIndicators = ['severe', 'intense', 'extreme', 'unbearable', 'emergency', 'urgent'];

  // Check for severity indicators
  const hasSeverity = severityIndicators.some(indicator =>
    tokens.includes(indicator) || stemmedTokens.includes(stemmer.stem(indicator))
  );

  for (const [symptom, keywords] of Object.entries(symptomKeywords)) {
    const matched = keywords.some(keyword => {
      const keywordTokens = tokenizer.tokenize(keyword.toLowerCase());
      const stemmedKeywords = keywordTokens.map(token => stemmer.stem(token));

      // Check for exact matches or stemmed matches
      return stemmedKeywords.some(stemmedKeyword =>
        stemmedTokens.includes(stemmedKeyword)
      ) || keywords.some(kw => text.toLowerCase().includes(kw));
    });

    if (matched) {
      detectedSymptoms.push(symptom);
      advice.push(medicalAdvice[symptom]);

      // Add specialty
      if (specialtyMapping[symptom]) {
        specialties.add(specialtyMapping[symptom]);
      }
    }
  }

  // Determine urgency level
  let urgencyLevel = 'low';
  if (hasSeverity || detectedSymptoms.length > 3) {
    urgencyLevel = 'high';
  } else if (detectedSymptoms.length > 1) {
    urgencyLevel = 'medium';
  }

  // Check for emergency keywords
  const emergencyKeywords = ['chest pain', 'shortness of breath', 'severe bleeding', 'unconscious', 'stroke'];
  const isEmergency = emergencyKeywords.some(keyword => text.toLowerCase().includes(keyword));

  return {
    detectedSymptoms,
    advice,
    specialties: Array.from(specialties),
    confidence: detectedSymptoms.length > 0 ? Math.min(0.9, 0.5 + (detectedSymptoms.length * 0.1)) : 0.1,
    needsProfessional: urgencyLevel === 'high' || isEmergency || detectedSymptoms.length > 2,
    urgencyLevel,
    isEmergency,
    recommendedSpecialties: Array.from(specialties).length > 0 ? Array.from(specialties) : ['general']
  };
}

function generateFollowUpQuestions(symptoms) {
  const questions = [];

  // General follow-up questions
  if (symptoms.includes('fever')) {
    questions.push('What is your current temperature?');
    questions.push('How long have you had the fever?');
    questions.push('Have you taken any fever-reducing medication?');
  }

  if (symptoms.includes('cough')) {
    questions.push('Is your cough dry or productive (bringing up mucus)?');
    questions.push('Do you have shortness of breath?');
    questions.push('When did the cough start?');
  }

  if (symptoms.includes('headache')) {
    questions.push('On a scale of 1-10, how severe is the pain?');
    questions.push('Where is the pain located?');
    questions.push('How long does each headache episode last?');
  }

  // Respiratory follow-up
  if (symptoms.includes('shortness_of_breath')) {
    questions.push('How long have you had difficulty breathing?');
    questions.push('Is it worse with exertion or at rest?');
    questions.push('Do you have a history of lung disease?');
  }

  if (symptoms.includes('wheezing')) {
    questions.push('Do you have a history of asthma or allergies?');
    questions.push('What triggers your wheezing?');
  }

  if (symptoms.includes('chest_pain')) {
    questions.push('Describe the chest pain (sharp, dull, crushing)?');
    questions.push('Does the pain radiate to other areas?');
    questions.push('What makes the pain better or worse?');
  }

  // Cardiovascular follow-up
  if (symptoms.includes('palpitations')) {
    questions.push('How often do you experience palpitations?');
    questions.push('How long do episodes last?');
    questions.push('Do you have a history of heart disease?');
  }

  if (symptoms.includes('edema')) {
    questions.push('Where is the swelling located?');
    questions.push('When did you first notice the swelling?');
    questions.push('Does it improve with elevation?');
  }

  // Gastrointestinal follow-up
  if (symptoms.includes('abdominal_pain')) {
    questions.push('Where exactly is the abdominal pain?');
    questions.push('Describe the pain (cramping, sharp, dull)?');
    questions.push('Are there any associated symptoms (nausea, vomiting, diarrhea)?');
  }

  if (symptoms.includes('diarrhea')) {
    questions.push('How many bowel movements per day?');
    questions.push('Is there blood in the stool?');
    questions.push('Have you traveled recently?');
  }

  // Neurological follow-up
  if (symptoms.includes('dizziness')) {
    questions.push('Is it vertigo (room spinning) or lightheadedness?');
    questions.push('Does it occur with position changes?');
  }

  if (symptoms.includes('numbness')) {
    questions.push('Which parts of your body are affected?');
    questions.push('Is the numbness constant or intermittent?');
  }

  // Dermatological follow-up
  if (symptoms.includes('rash')) {
    questions.push('Describe the rash (red, itchy, scaly)?');
    questions.push('Where did it start and has it spread?');
    questions.push('Have you been exposed to new substances?');
  }

  // Musculoskeletal follow-up
  if (symptoms.includes('joint_pain')) {
    questions.push('Which joints are affected?');
    questions.push('Is there swelling or redness?');
    questions.push('Is the pain worse in the morning?');
  }

  if (symptoms.includes('back_pain')) {
    questions.push('Describe the location and radiation of pain?');
    questions.push('Does it improve or worsen with certain positions?');
  }

  // Endocrine follow-up
  if (symptoms.includes('excessive_thirst')) {
    questions.push('How much fluid are you drinking daily?');
    questions.push('Do you have frequent urination?');
  }

  // Add general questions if no specific symptoms detected
  if (questions.length === 0) {
    questions.push('How long have you been experiencing these symptoms?');
    questions.push('On a scale of 1-10, how severe are your symptoms?');
    questions.push('Have you noticed any triggers or patterns?');
  }

  // Limit to top 5 most relevant questions
  return questions.slice(0, 5);
}

function integrateWithMLService(text, analysis) {
  // This function would call the Python ML service for advanced NLP
  // For now, return enhanced analysis based on detected specialties
  const enhancedAnalysis = { ...analysis };

  // Add specialty-specific insights
  if (analysis.specialties.includes('cardiology')) {
    enhancedAnalysis.cardiacRiskFactors = [
      'Check blood pressure',
      'Monitor cholesterol levels',
      'Assess family history of heart disease'
    ];
  }

  if (analysis.specialties.includes('pulmonology')) {
    enhancedAnalysis.respiratoryAssessment = [
      'Consider pulmonary function tests',
      'Check oxygen saturation',
      'Evaluate for asthma or COPD'
    ];
  }

  if (analysis.specialties.includes('neurology')) {
    enhancedAnalysis.neurologicalEvaluation = [
      'Assess cognitive function',
      'Check for focal neurological signs',
      'Consider neuroimaging if indicated'
    ];
  }

  return enhancedAnalysis;
}

module.exports = {
  analyzeSymptoms,
  generateFollowUpQuestions,
  integrateWithMLService
};