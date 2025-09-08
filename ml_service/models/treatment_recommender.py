import pandas as pd
import numpy as np
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler, LabelEncoder
import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger(__name__)

class TreatmentRecommender:
    def __init__(self):
        self.model = None
        self.scaler = StandardScaler()
        self.label_encoder = LabelEncoder()
        self.feature_columns = [
            'age', 'gender', 'bmi', 'diagnosis', 'severity_score',
            'comorbidities_count', 'medication_history', 'allergy_count',
            'previous_treatment_response', 'genetic_factors'
        ]
        self.treatment_options = [
            'lifestyle_modification',
            'medication_therapy',
            'physical_therapy',
            'surgical_intervention',
            'monitoring_only',
            'combined_therapy',
            'specialist_referral'
        ]
        self._load_or_create_model()

    def _load_or_create_model(self):
        """Load existing model or create new one"""
        try:
            # In production, would load from saved model file
            self.model = RandomForestClassifier(
                n_estimators=100,
                max_depth=15,
                random_state=42
            )
            logger.info("Initialized treatment recommendation model")
        except Exception as e:
            logger.error(f"Error initializing treatment model: {e}")

    def recommend_treatment(self, patient_data: Dict[str, Any], diagnosis: str) -> Dict[str, Any]:
        """
        Recommend personalized treatment based on patient data and diagnosis
        """
        try:
            # Extract features
            features = self._extract_features(patient_data, diagnosis)

            # Generate recommendations using rule-based system
            recommendations = self._generate_rule_based_recommendations(features, diagnosis)

            # If ML model is available, use it for additional insights
            if self.model:
                ml_insights = self._get_ml_insights(features)
                recommendations['ml_insights'] = ml_insights

            # Add treatment plan
            treatment_plan = self._create_treatment_plan(recommendations, features)

            return {
                'primary_recommendations': recommendations['primary'],
                'alternative_options': recommendations['alternatives'],
                'treatment_plan': treatment_plan,
                'monitoring_schedule': recommendations['monitoring'],
                'lifestyle_modifications': recommendations['lifestyle'],
                'follow_up_timeline': recommendations['follow_up'],
                'confidence_score': recommendations['confidence']
            }

        except Exception as e:
            logger.error(f"Error generating treatment recommendations: {e}")
            return self._get_fallback_recommendations(diagnosis)

    def _extract_features(self, patient_data: Dict[str, Any], diagnosis: str) -> Dict[str, Any]:
        """Extract features for treatment recommendation"""
        return {
            'age': patient_data.get('age', 50),
            'gender': patient_data.get('gender', 'unknown'),
            'bmi': patient_data.get('bmi', 25.0),
            'diagnosis': diagnosis,
            'severity_score': patient_data.get('severity_score', 0.5),
            'comorbidities_count': len(patient_data.get('comorbidities', [])),
            'medication_history': len(patient_data.get('current_medications', [])),
            'allergy_count': len(patient_data.get('allergies', [])),
            'previous_treatment_response': patient_data.get('treatment_response', 'unknown'),
            'genetic_factors': len(patient_data.get('genetic_risk_factors', []))
        }

    def _generate_rule_based_recommendations(self, features: Dict[str, Any], diagnosis: str) -> Dict[str, Any]:
        """Generate rule-based treatment recommendations"""
        recommendations = {
            'primary': [],
            'alternatives': [],
            'monitoring': [],
            'lifestyle': [],
            'follow_up': '4-6 weeks',
            'confidence': 0.8
        }

        # Age-based considerations
        if features['age'] > 65:
            recommendations['primary'].append('Geriatric assessment')
            recommendations['monitoring'].append('Regular vital signs monitoring')

        # BMI-based recommendations
        if features['bmi'] > 30:
            recommendations['lifestyle'].extend([
                'Weight management program',
                'Dietary counseling',
                'Regular exercise regimen'
            ])

        # Diagnosis-specific recommendations
        if 'pneumonia' in diagnosis.lower():
            recommendations['primary'].extend([
                'Antibiotic therapy based on culture results',
                'Oxygen supplementation if hypoxemic'
            ])
            recommendations['monitoring'].append('Daily chest X-rays until improvement')

        elif 'diabetes' in diagnosis.lower():
            recommendations['primary'].extend([
                'Blood glucose monitoring',
                'Diabetes education',
                'Medication adjustment'
            ])
            recommendations['lifestyle'].extend([
                'Carbohydrate counting',
                'Regular exercise',
                'Weight management'
            ])

        elif 'hypertension' in diagnosis.lower():
            recommendations['primary'].extend([
                'Antihypertensive medication',
                'Blood pressure monitoring'
            ])
            recommendations['lifestyle'].extend([
                'Low sodium diet',
                'Regular exercise',
                'Stress management'
            ])

        elif 'depression' in diagnosis.lower():
            recommendations['primary'].extend([
                'Psychotherapy',
                'Antidepressant medication if indicated'
            ])
            recommendations['monitoring'].append('Regular mood assessment')

        # Comorbidity considerations
        if features['comorbidities_count'] > 2:
            recommendations['primary'].append('Multidisciplinary care coordination')
            recommendations['confidence'] -= 0.1

        # Allergy considerations
        if features['allergy_count'] > 0:
            recommendations['primary'].append('Allergy review before prescribing')

        # Default recommendations if none specific
        if not recommendations['primary']:
            recommendations['primary'].extend([
                'Consultation with appropriate specialist',
                'Comprehensive evaluation'
            ])

        return recommendations

    def _get_ml_insights(self, features: Dict[str, Any]) -> Dict[str, Any]:
        """Get insights from ML model (placeholder)"""
        return {
            'predicted_success_rate': 0.75,
            'risk_of_adverse_events': 0.15,
            'expected_outcome': 'good_response'
        }

    def _create_treatment_plan(self, recommendations: Dict[str, Any], features: Dict[str, Any]) -> Dict[str, Any]:
        """Create a structured treatment plan"""
        return {
            'immediate_actions': recommendations['primary'][:2],
            'short_term_goals': [
                'Symptom control within 1-2 weeks',
                'Functional improvement',
                'Patient education completion'
            ],
            'long_term_goals': [
                'Disease management',
                'Prevention of complications',
                'Quality of life improvement'
            ],
            'medication_plan': self._generate_medication_plan(features),
            'education_plan': [
                'Disease process explanation',
                'Treatment rationale',
                'Self-management skills'
            ]
        }

    def _generate_medication_plan(self, features: Dict[str, Any]) -> List[str]:
        """Generate medication recommendations"""
        medications = []

        # This would be more sophisticated in production
        if features['comorbidities_count'] > 0:
            medications.append('Review current medications for interactions')

        if features['allergy_count'] > 0:
            medications.append('Prescribe with allergy considerations')

        medications.append('Regular medication review and adjustment as needed')

        return medications

    def _get_fallback_recommendations(self, diagnosis: str) -> Dict[str, Any]:
        """Fallback recommendations when analysis fails"""
        return {
            'primary_recommendations': [
                'Consult healthcare provider for comprehensive evaluation',
                'Complete diagnostic workup'
            ],
            'alternative_options': [
                'Second opinion consultation',
                'Specialist referral'
            ],
            'treatment_plan': {
                'immediate_actions': ['Schedule follow-up appointment'],
                'short_term_goals': ['Establish diagnosis'],
                'long_term_goals': ['Optimize health management']
            },
            'monitoring_schedule': ['Weekly check-ins'],
            'lifestyle_modifications': ['Maintain healthy lifestyle'],
            'follow_up_timeline': '1 week',
            'confidence_score': 0.5
        }

    def update_model_with_feedback(self, patient_data: Dict[str, Any], treatment: str, outcome: str):
        """Update model with treatment outcome feedback"""
        # This would be used for continuous learning
        logger.info(f"Feedback received: treatment={treatment}, outcome={outcome}")
        # In production, this would update the ML model