import tensorflow as tf
from tensorflow.keras.models import Sequential
from tensorflow.keras.layers import Conv2D, MaxPooling2D, Flatten, Dense, Dropout
import numpy as np
import logging
from typing import Dict, Any, List

logger = logging.getLogger(__name__)

class PathologyModel:
    def __init__(self):
        self.model = None
        self.classes = [
            'normal', 'benign', 'malignant', 'carcinoma', 'sarcoma',
            'lymphoma', 'melanoma', 'adenocarcinoma'
        ]
        self._create_model()

    def _create_model(self):
        """Create CNN model for pathology image analysis"""
        self.model = Sequential([
            Conv2D(64, (3, 3), activation='relu', input_shape=(224, 224, 3)),
            MaxPooling2D((2, 2)),
            Conv2D(128, (3, 3), activation='relu'),
            MaxPooling2D((2, 2)),
            Conv2D(256, (3, 3), activation='relu'),
            MaxPooling2D((2, 2)),
            Conv2D(256, (3, 3), activation='relu'),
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
        logger.info("Created pathology CNN model")

    def analyze(self, image_array: np.ndarray) -> Dict[str, Any]:
        """Analyze pathology image"""
        try:
            # Ensure correct shape
            if len(image_array.shape) == 3:
                image_array = np.expand_dims(image_array, axis=0)

            predictions = self.model.predict(image_array)[0]
            primary_idx = np.argmax(predictions)

            return {
                'primary_diagnosis': self.classes[primary_idx],
                'confidence': float(predictions[primary_idx]),
                'top_predictions': [
                    {'condition': self.classes[i], 'confidence': float(predictions[i])}
                    for i in np.argsort(predictions)[-3:][::-1]
                ],
                'requires_biopsy': predictions[primary_idx] < 0.8,
                'recommendations': self._generate_recommendations(self.classes[primary_idx])
            }
        except Exception as e:
            logger.error(f"Error analyzing pathology image: {e}")
            return {'error': str(e)}

    def _generate_recommendations(self, diagnosis: str) -> List[str]:
        """Generate recommendations based on pathology diagnosis"""
        if diagnosis == 'malignant':
            return ['Immediate oncology consultation', 'Staging workup required', 'Multidisciplinary tumor board review']
        elif diagnosis == 'benign':
            return ['Routine follow-up', 'Monitor for changes']
        else:
            return ['Further histological analysis recommended', 'Immunohistochemistry may be helpful']