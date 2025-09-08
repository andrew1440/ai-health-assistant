from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
import uvicorn
import os
from typing import List, Dict, Any, Optional
import logging

# Import ML modules
from .models.radiology import RadiologyModel
from .models.pathology import PathologyModel
from .models.cardiology import CardiologyModel
from .models.treatment_recommender import TreatmentRecommender
from .preprocessing.image_processor import ImageProcessor
from .fusion.multimodal_fusion import MultimodalFusion

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = FastAPI(title="AI Medical Diagnosis ML Service", version="1.0.0")

# CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "http://localhost:3001"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Initialize models
radiology_model = RadiologyModel()
pathology_model = PathologyModel()
cardiology_model = CardiologyModel()
treatment_recommender = TreatmentRecommender()
image_processor = ImageProcessor()
fusion_engine = MultimodalFusion()

@app.get("/")
async def root():
    return {"message": "AI Medical Diagnosis ML Service is running"}

@app.post("/api/ml/analyze-image")
async def analyze_medical_image(
    file: UploadFile = File(...),
    specialty: str = "radiology",
    patient_data: Optional[Dict[str, Any]] = None
):
    """
    Analyze medical images using appropriate ML models
    """
    try:
        # Validate file type
        if not file.filename.lower().endswith(('.png', '.jpg', '.jpeg', '.dcm', '.nii')):
            raise HTTPException(status_code=400, detail="Unsupported file format")

        # Save uploaded file temporarily
        temp_path = f"temp_{file.filename}"
        with open(temp_path, "wb") as buffer:
            content = await file.read()
            buffer.write(content)

        # Preprocess image
        processed_image = image_processor.preprocess(temp_path, specialty)

        # Analyze based on specialty
        if specialty == "radiology":
            result = radiology_model.analyze(processed_image)
        elif specialty == "pathology":
            result = pathology_model.analyze(processed_image)
        elif specialty == "cardiology":
            result = cardiology_model.analyze(processed_image)
        else:
            raise HTTPException(status_code=400, detail="Unsupported specialty")

        # Clean up temp file
        os.remove(temp_path)

        # If patient data provided, perform multimodal fusion
        if patient_data:
            fused_result = fusion_engine.fuse(result, patient_data)
            return {
                "analysis": result,
                "fused_diagnosis": fused_result,
                "confidence": fused_result.get("confidence", 0.0)
            }

        return {
            "analysis": result,
            "confidence": result.get("confidence", 0.0)
        }

    except Exception as e:
        logger.error(f"Error analyzing image: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")

@app.post("/api/ml/analyze-signals")
async def analyze_biosignals(data: Dict[str, Any]):
    """
    Analyze biosignals from wearable devices
    """
    try:
        signal_type = data.get("type", "ecg")
        signals = data.get("signals", [])

        if signal_type == "ecg":
            result = cardiology_model.analyze_ecg(signals)
        else:
            raise HTTPException(status_code=400, detail="Unsupported signal type")

        return {
            "analysis": result,
            "alerts": result.get("alerts", []),
            "recommendations": result.get("recommendations", [])
        }

    except Exception as e:
        logger.error(f"Error analyzing signals: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Signal analysis failed: {str(e)}")

@app.post("/api/ml/predict-progression")
async def predict_disease_progression(patient_history: Dict[str, Any]):
    """
    Predict disease progression based on patient history
    """
    try:
        prediction = fusion_engine.predict_progression(patient_history)
        return {
            "prediction": prediction,
            "risk_factors": prediction.get("risk_factors", []),
            "timeline": prediction.get("timeline", {})
        }

    except Exception as e:
        logger.error(f"Error predicting progression: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Prediction failed: {str(e)}")

@app.post("/api/ml/recommend-treatment")
async def recommend_treatment(data: Dict[str, Any]):
    """
    Generate personalized treatment recommendations
    """
    try:
        patient_data = data.get("patient_data", {})
        diagnosis = data.get("diagnosis", "unknown")

        if not patient_data:
            raise HTTPException(status_code=400, detail="Patient data is required")

        recommendations = treatment_recommender.recommend_treatment(patient_data, diagnosis)

        from datetime import datetime
        return {
            "recommendations": recommendations,
            "timestamp": datetime.utcnow().isoformat()
        }

    except Exception as e:
        logger.error(f"Error generating treatment recommendations: {str(e)}")
        raise HTTPException(status_code=500, detail=f"Treatment recommendation failed: {str(e)}")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)