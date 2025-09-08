import tensorflow as tf
from tensorflow.keras.models import Sequential, load_model
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout
from tensorflow.keras.preprocessing.image import img_to_array, load_img
import numpy as np
import os
import logging
from typing import Dict, Any, List, Optional

logger = logging.getLogger(__name__)

class RadiologyModel:
    def __init__(self, model_path: Optional[str] = None):
        self.model_path = model_path or "models/radiology_cnn.h5"
        self.model = None
        self.classes = [
            'normal', 'pneumonia', 'covid', 'tuberculosis',
            'lung_cancer', 'pneumothorax', 'effusion', 'nodule'
        ]
        self._load_or_create_model()

    def _load_or_create_model(self):
        """Load existing model or create a new one"""
        if os.path.exists(self.model_path):
            try:
                self.model = load_model(self.model_path)
                logger.info("Loaded existing radiology model")
            except Exception as e:
                logger.warning(f"Failed to load model: {e}")
                self._create_model()
        else:
            self._create_model()

    def _create_model(self):
        """Create a CNN model for radiology image analysis"""
        self.model = Sequential([
            Conv2D(32, (3, 3), activation='relu', input_shape=(224, 224, 3)),
            MaxPooling2D((2, 2)),
            Conv2D(64, (3, 3), activation='relu'),
            MaxPooling2D((2, 2)),
            Conv2D(128, (3, 3), activation='relu'),
            MaxPooling2D((2, 2)),
            Conv2D(128, (3, 3), activation='relu'),
            MaxPooling2D((2, 2)),
            Flatten(),
            Dense(512, activation='relu'),
            Dropout(0.5),
            Dense(len(self.classes), activation='softmax')
        ])

        self.model.compile(
            optimizer='adam',
            loss='categorical_crossentropy',
            metrics=['accuracy']
        )
        logger.info("Created new radiology CNN model")

    def preprocess_image(self, image_path: str) -> np.ndarray:
        """Preprocess image for model input"""
        try:
            img = load_img(image_path, target_size=(224, 224))
            img_array = img_to_array(img)
            img_array = img_array / 255.0  # Normalize
            img_array = np.expand_dims(img_array, axis=0)
            return img_array
        except Exception as e:
            logger.error(f"Error preprocessing image: {e}")
            raise

    def analyze(self, image_path: str) -> Dict[str, Any]:
        """Analyze radiology image and return diagnosis"""
        try:
            # Preprocess image
            processed_image = self.preprocess_image(image_path)

            # Make prediction
            predictions = self.model.predict(processed_image)[0]

            # Get top predictions
            top_indices = np.argsort(predictions)[-3:][::-1]
            top_predictions = [
                {
                    'condition': self.classes[idx],
                    'confidence': float(predictions[idx])
                }
                for idx in top_indices
            ]

            # Determine primary diagnosis
            primary_idx = np.argmax(predictions)
            primary_diagnosis = self.classes[primary_idx]
            confidence = float(predictions[primary_idx])

            # Generate recommendations based on diagnosis
            recommendations = self._generate_recommendations(primary_diagnosis, confidence)

            return {
                'primary_diagnosis': primary_diagnosis,
                'confidence': confidence,
                'top_predictions': top_predictions,
                'recommendations': recommendations,
                'requires_specialist': confidence < 0.8 or primary_diagnosis in ['lung_cancer', 'tuberculosis'],
                'severity_score': self._calculate_severity(predictions)
            }

        except Exception as e:
            logger.error(f"Error analyzing radiology image: {e}")
            return {
                'error': str(e),
                'primary_diagnosis': 'unknown',
                'confidence': 0.0,
                'recommendations': ['Please consult a radiologist for manual review']
            }

    def _generate_recommendations(self, diagnosis: str, confidence: float) -> List[str]:
        """Generate clinical recommendations based on diagnosis"""
        recommendations = []

        if diagnosis == 'normal':
            recommendations.append("No abnormalities detected. Continue routine screening.")
        elif diagnosis == 'pneumonia':
            recommendations.extend([
                "Antibiotic therapy recommended",
                "Chest X-ray follow-up in 4-6 weeks",
                "Monitor oxygen saturation"
            ])
        elif diagnosis == 'covid':
            recommendations.extend([
                "Isolate patient immediately",
                "PCR test confirmation recommended",
                "Monitor respiratory symptoms closely"
            ])
        elif diagnosis == 'tuberculosis':
            recommendations.extend([
                "Start anti-TB regimen",
                "Contact tracing required",
                "Regular follow-up chest X-rays"
            ])
        elif diagnosis == 'lung_cancer':
            recommendations.extend([
                "Urgent oncology consultation",
                "CT chest with contrast",
                "Biopsy consideration"
            ])
        elif diagnosis == 'pneumothorax':
            recommendations.extend([
                "Chest tube insertion may be required",
                "Monitor respiratory status",
                "Repeat chest X-ray in 24 hours"
            ])

        if confidence < 0.7:
            recommendations.insert(0, "Low confidence - radiologist review recommended")

        return recommendations

    def _calculate_severity(self, predictions: np.ndarray) -> float:
        """Calculate severity score based on predictions"""
        severity_weights = {
            'normal': 0.0,
            'pneumonia': 0.6,
            'covid': 0.7,
            'tuberculosis': 0.8,
            'lung_cancer': 1.0,
            'pneumothorax': 0.9,
            'effusion': 0.5,
            'nodule': 0.4
        }

        severity_score = sum(
            predictions[i] * severity_weights.get(cls, 0.5)
            for i, cls in enumerate(self.classes)
        )

        return float(severity_score)

    def save_model(self):
        """Save the trained model"""
        os.makedirs(os.path.dirname(self.model_path), exist_ok=True)
        self.model.save(self.model_path)
        logger.info(f"Model saved to {self.model_path}")