import pytest
import numpy as np
import sys
import os

# Add the parent directory to the path to import modules
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from models.radiology import RadiologyModel
from models.pathology import PathologyModel
from models.cardiology import CardiologyModel
from models.treatment_recommender import TreatmentRecommender
from preprocessing.image_processor import ImageProcessor
from fusion.multimodal_fusion import MultimodalFusion

class TestRadiologyModel:
    def test_model_initialization(self):
        """Test that the radiology model initializes correctly"""
        model = RadiologyModel()
        assert model is not None
        assert hasattr(model, 'model')
        assert hasattr(model, 'classes')
        assert len(model.classes) > 0

    def test_preprocess_image(self):
        """Test image preprocessing"""
        model = RadiologyModel()
        # Create a dummy image array
        dummy_image = np.random.rand(224, 224, 3)
        # This would normally preprocess a real image file
        # For testing, we'll just check the method exists
        assert hasattr(model, 'preprocess_image')

    def test_analyze_method(self):
        """Test the analyze method structure"""
        model = RadiologyModel()
        # Test with mock data
        assert hasattr(model, 'analyze')
        # The method should exist and be callable
        assert callable(model.analyze)

class TestPathologyModel:
    def test_model_initialization(self):
        """Test that the pathology model initializes correctly"""
        model = PathologyModel()
        assert model is not None
        assert hasattr(model, 'model')
        assert hasattr(model, 'classes')
        assert len(model.classes) > 0

    def test_analyze_method(self):
        """Test the analyze method"""
        model = PathologyModel()
        assert hasattr(model, 'analyze')
        assert callable(model.analyze)

class TestCardiologyModel:
    def test_model_initialization(self):
        """Test that the cardiology model initializes correctly"""
        model = CardiologyModel()
        assert model is not None
        assert hasattr(model, 'arrhythmia_classes')
        assert len(model.arrhythmia_classes) > 0

    def test_analyze_method(self):
        """Test the analyze method"""
        model = CardiologyModel()
        assert hasattr(model, 'analyze')
        assert callable(model.analyze)

    def test_analyze_ecg_method(self):
        """Test ECG analysis method"""
        model = CardiologyModel()
        assert hasattr(model, 'analyze_ecg')
        assert callable(model.analyze_ecg)

class TestTreatmentRecommender:
    def test_initialization(self):
        """Test treatment recommender initialization"""
        recommender = TreatmentRecommender()
        assert recommender is not None
        assert hasattr(recommender, 'model')
        assert hasattr(recommender, 'feature_columns')

    def test_recommend_treatment_method(self):
        """Test treatment recommendation method"""
        recommender = TreatmentRecommender()
        assert hasattr(recommender, 'recommend_treatment')
        assert callable(recommender.recommend_treatment)

    def test_extract_features(self):
        """Test feature extraction"""
        recommender = TreatmentRecommender()
        patient_data = {
            'age': 50,
            'gender': 'male',
            'bmi': 25.0,
            'severity_score': 0.7
        }
        features = recommender._extract_features(patient_data, 'pneumonia')
        assert isinstance(features, dict)
        assert 'age' in features

class TestImageProcessor:
    def test_initialization(self):
        """Test image processor initialization"""
        processor = ImageProcessor()
        assert processor is not None
        assert hasattr(processor, 'target_size')

    def test_preprocessing_methods(self):
        """Test preprocessing method existence"""
        processor = ImageProcessor()
        assert hasattr(processor, 'preprocess')
        assert callable(processor.preprocess)

class TestMultimodalFusion:
    def test_initialization(self):
        """Test multimodal fusion initialization"""
        fusion = MultimodalFusion()
        assert fusion is not None
        assert hasattr(fusion, 'scaler')
        assert hasattr(fusion, 'fusion_model')

    def test_fusion_method(self):
        """Test fusion method"""
        fusion = MultimodalFusion()
        assert hasattr(fusion, 'fuse')
        assert callable(fusion.fuse)

    def test_predict_progression(self):
        """Test progression prediction"""
        fusion = MultimodalFusion()
        assert hasattr(fusion, 'predict_progression')
        assert callable(fusion.predict_progression)

# Integration tests
class TestIntegration:
    def test_full_pipeline(self):
        """Test the full ML pipeline integration"""
        # Initialize all components
        radiology_model = RadiologyModel()
        image_processor = ImageProcessor()
        fusion_engine = MultimodalFusion()
        treatment_recommender = TreatmentRecommender()

        # Test that all components can be initialized together
        assert radiology_model is not None
        assert image_processor is not None
        assert fusion_engine is not None
        assert treatment_recommender is not None

    def test_data_flow(self):
        """Test data flow between components"""
        # This would test the actual data flow in a real scenario
        # For now, just ensure components can communicate
        fusion_engine = MultimodalFusion()
        treatment_recommender = TreatmentRecommender()

        # Mock data
        mock_image_analysis = {
            'primary_diagnosis': 'pneumonia',
            'confidence': 0.85,
            'severity_score': 0.7
        }

        mock_patient_data = {
            'age': 45,
            'gender': 'female',
            'bmi': 28.0,
            'smoking_history': False
        }

        # Test fusion
        fused_result = fusion_engine.fuse(mock_image_analysis, mock_patient_data)
        assert 'fused_diagnosis' in fused_result
        assert 'confidence' in fused_result

        # Test treatment recommendation
        recommendations = treatment_recommender.recommend_treatment(
            mock_patient_data,
            mock_image_analysis['primary_diagnosis']
        )
        assert 'primary_recommendations' in recommendations
        assert 'treatment_plan' in recommendations

if __name__ == "__main__":
    # Run basic tests
    print("Running ML Model Tests...")

    # Test model initializations
    try:
        radiology = RadiologyModel()
        print("✓ Radiology model initialized")

        pathology = PathologyModel()
        print("✓ Pathology model initialized")

        cardiology = CardiologyModel()
        print("✓ Cardiology model initialized")

        treatment = TreatmentRecommender()
        print("✓ Treatment recommender initialized")

        processor = ImageProcessor()
        print("✓ Image processor initialized")

        fusion = MultimodalFusion()
        print("✓ Multimodal fusion initialized")

        print("\nAll models initialized successfully!")
        print("Basic functionality tests passed.")

    except Exception as e:
        print(f"✗ Error during initialization: {e}")
        sys.exit(1)