import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.preprocessing import StandardScaler
from sklearn.model_selection import train_test_split
import logging
from typing import Dict, Any, List, Optional
import json

logger = logging.getLogger(__name__)

class MultimodalFusion:
    def __init__(self):
        self.scaler = StandardScaler()
        self.fusion_model = None
        self.feature_columns = [
            'age', 'gender', 'bmi', 'smoking_history', 'family_history',
            'image_confidence', 'severity_score', 'symptom_count',
            'genetic_risk_score', 'comorbidity_score'
        ]
        self._load_or_create_model()

    def _load_or_create_model(self):
        """Load existing fusion model or create new one"""
        try:
            # In production, would load from saved model file
            self.fusion_model = RandomForestClassifier(
                n_estimators=100,
                max_depth=10,
                random_state=42
            )
            logger.info("Initialized multimodal fusion model")
        except Exception as e:
            logger.error(f"Error initializing fusion model: {e}")

    def fuse(self, image_analysis: Dict[str, Any], patient_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Fuse image analysis results with patient clinical data
        """
        try:
            # Extract features from image analysis
            image_features = self._extract_image_features(image_analysis)

            # Extract features from patient data
            clinical_features = self._extract_clinical_features(patient_data)

            # Combine features
            combined_features = {**image_features, **clinical_features}

            # Create feature vector
            feature_vector = self._create_feature_vector(combined_features)

            # Make prediction using fusion model
            if self.fusion_model:
                prediction = self.fusion_model.predict_proba([feature_vector])[0]
                predicted_class = np.argmax(prediction)
                confidence = float(prediction[predicted_class])
            else:
                # Fallback to rule-based fusion
                predicted_class, confidence = self._rule_based_fusion(combined_features)

            # Generate fused diagnosis
            fused_diagnosis = self._generate_fused_diagnosis(
                image_analysis, patient_data, predicted_class, confidence
            )

            return {
                'fused_diagnosis': fused_diagnosis,
                'confidence': confidence,
                'risk_factors': self._identify_risk_factors(combined_features),
                'recommendations': self._generate_fused_recommendations(fused_diagnosis, combined_features)
            }

        except Exception as e:
            logger.error(f"Error in multimodal fusion: {e}")
            return {
                'fused_diagnosis': image_analysis.get('primary_diagnosis', 'unknown'),
                'confidence': image_analysis.get('confidence', 0.0),
                'error': str(e)
            }

    def _extract_image_features(self, image_analysis: Dict[str, Any]) -> Dict[str, float]:
        """Extract numerical features from image analysis"""
        return {
            'image_confidence': image_analysis.get('confidence', 0.0),
            'severity_score': image_analysis.get('severity_score', 0.5),
            'abnormality_count': len(image_analysis.get('top_predictions', []))
        }

    def _extract_clinical_features(self, patient_data: Dict[str, Any]) -> Dict[str, Any]:
        """Extract clinical features from patient data"""
        features = {}

        # Basic demographics
        features['age'] = patient_data.get('age', 50)
        features['gender'] = 1 if patient_data.get('gender', '').lower() == 'male' else 0
        features['bmi'] = patient_data.get('bmi', 25.0)

        # Medical history
        features['smoking_history'] = 1 if patient_data.get('smoking_history', False) else 0
        features['family_history'] = 1 if patient_data.get('family_history', False) else 0

        # Symptoms
        symptoms = patient_data.get('symptoms', [])
        features['symptom_count'] = len(symptoms)

        # Comorbidities
        comorbidities = patient_data.get('comorbidities', [])
        features['comorbidity_score'] = len(comorbidities) * 0.2

        # Genomics (simplified)
        genetic_data = patient_data.get('genetic_data', {})
        features['genetic_risk_score'] = self._calculate_genetic_risk(genetic_data)

        return features

    def _create_feature_vector(self, features: Dict[str, Any]) -> List[float]:
        """Create standardized feature vector for model input"""
        vector = []
        for col in self.feature_columns:
            value = features.get(col, 0.0)
            if isinstance(value, bool):
                value = 1.0 if value else 0.0
            vector.append(float(value))

        return vector

    def _rule_based_fusion(self, features: Dict[str, Any]) -> tuple:
        """Rule-based fusion when ML model is not available"""
        # Simple rule-based system
        risk_score = (
            features.get('age', 50) * 0.01 +
            features.get('smoking_history', 0) * 0.3 +
            features.get('family_history', 0) * 0.2 +
            features.get('genetic_risk_score', 0) * 0.4 +
            features.get('severity_score', 0.5) * 0.5
        )

        if risk_score > 0.7:
            return 1, min(risk_score, 0.95)  # High risk
        elif risk_score > 0.4:
            return 0, 0.6  # Moderate risk
        else:
            return 0, 0.3  # Low risk

    def _calculate_genetic_risk(self, genetic_data: Dict[str, Any]) -> float:
        """Calculate genetic risk score"""
        risk_score = 0.0

        # Simplified genetic risk calculation
        risk_variants = genetic_data.get('risk_variants', [])
        protective_variants = genetic_data.get('protective_variants', [])

        risk_score += len(risk_variants) * 0.1
        risk_score -= len(protective_variants) * 0.05

        return max(0.0, min(1.0, risk_score))

    def _generate_fused_diagnosis(self, image_analysis: Dict[str, Any],
                                patient_data: Dict[str, Any],
                                predicted_class: int,
                                confidence: float) -> str:
        """Generate comprehensive diagnosis combining all modalities"""

        primary_image_diagnosis = image_analysis.get('primary_diagnosis', 'normal')

        # Adjust diagnosis based on clinical context
        if predicted_class == 1:  # High risk
            if primary_image_diagnosis == 'normal':
                return 'clinical_suspicion'  # Normal image but high clinical risk
            else:
                return f"{primary_image_diagnosis}_high_risk"
        else:
            return primary_image_diagnosis

    def _identify_risk_factors(self, features: Dict[str, Any]) -> List[str]:
        """Identify significant risk factors"""
        risk_factors = []

        if features.get('age', 50) > 60:
            risk_factors.append('Advanced age')
        if features.get('smoking_history', 0) > 0:
            risk_factors.append('Smoking history')
        if features.get('family_history', 0) > 0:
            risk_factors.append('Family history')
        if features.get('genetic_risk_score', 0) > 0.5:
            risk_factors.append('Genetic predisposition')
        if features.get('severity_score', 0.5) > 0.7:
            risk_factors.append('Severe imaging findings')

        return risk_factors

    def _generate_fused_recommendations(self, diagnosis: str, features: Dict[str, Any]) -> List[str]:
        """Generate recommendations based on fused diagnosis"""
        recommendations = []

        if 'high_risk' in diagnosis or diagnosis == 'clinical_suspicion':
            recommendations.extend([
                'Immediate specialist consultation recommended',
                'Additional diagnostic tests may be required',
                'Close monitoring advised'
            ])

        if features.get('smoking_history', 0) > 0:
            recommendations.append('Smoking cessation counseling')

        if features.get('age', 50) > 60:
            recommendations.append('Age-appropriate screening schedule')

        return recommendations

    def predict_progression(self, patient_history: Dict[str, Any]) -> Dict[str, Any]:
        """Predict disease progression based on patient history"""
        try:
            # Extract historical data
            timeline = patient_history.get('timeline', [])
            current_diagnosis = patient_history.get('current_diagnosis', 'normal')

            # Simple progression prediction based on historical data
            if len(timeline) < 2:
                return {
                    'progression_risk': 'low',
                    'timeline': {},
                    'recommendations': ['Insufficient historical data for progression analysis']
                }

            # Calculate progression trend
            progression_score = self._calculate_progression_score(timeline)

            if progression_score > 0.7:
                progression_risk = 'high'
                timeline_prediction = {'6_months': 'significant_change', '1_year': 'advanced_stage'}
            elif progression_score > 0.4:
                progression_risk = 'moderate'
                timeline_prediction = {'6_months': 'minor_change', '1_year': 'stable_to_progressive'}
            else:
                progression_risk = 'low'
                timeline_prediction = {'6_months': 'stable', '1_year': 'stable'}

            return {
                'progression_risk': progression_risk,
                'timeline': timeline_prediction,
                'risk_factors': self._identify_progression_risk_factors(patient_history)
            }

        except Exception as e:
            logger.error(f"Error predicting progression: {e}")
            return {'error': str(e)}

    def _calculate_progression_score(self, timeline: List[Dict[str, Any]]) -> float:
        """Calculate progression score from historical data"""
        if len(timeline) < 2:
            return 0.0

        # Simple scoring based on severity changes over time
        severity_changes = []
        for i in range(1, len(timeline)):
            prev_severity = timeline[i-1].get('severity_score', 0.5)
            curr_severity = timeline[i].get('severity_score', 0.5)
            change = curr_severity - prev_severity
            severity_changes.append(change)

        avg_change = np.mean(severity_changes)
        return max(0.0, min(1.0, avg_change * 2))  # Scale to 0-1

    def _identify_progression_risk_factors(self, patient_history: Dict[str, Any]) -> List[str]:
        """Identify factors that increase progression risk"""
        risk_factors = []

        timeline = patient_history.get('timeline', [])
        if len(timeline) >= 2:
            recent_severity = timeline[-1].get('severity_score', 0.5)
            if recent_severity > 0.8:
                risk_factors.append('High current severity')

        treatment_compliance = patient_history.get('treatment_compliance', 1.0)
        if treatment_compliance < 0.8:
            risk_factors.append('Poor treatment compliance')

        return risk_factors