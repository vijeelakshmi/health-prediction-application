from fastapi import APIRouter, HTTPException, status
from app.schemas.patient_schema import AIPredictRequest, AIPredictResponse
from app.services.ai_service import AIPredictionService
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/predict", tags=["AI Prediction"])

@router.post("/", response_model=AIPredictResponse)
async def predict_health_risk(request: AIPredictRequest):
    """
    Predict health risk based on blood test results
    Uses external AI/ML API or fallback prediction engine
    """
    try:
        remark = await AIPredictionService.predict_health_risk(
            request.glucose,
            request.haemoglobin,
            request.cholesterol,
            request.patient_name
        )
        
        # Extract risk level from remark
        risk_level = "Unknown"
        if "HIGH RISK" in remark:
            risk_level = "High"
        elif "MODERATE RISK" in remark:
            risk_level = "Moderate"
        elif "LOW RISK" in remark:
            risk_level = "Low"
        
        # Extract recommendations (simple parsing)
        recommendations = []
        if "RECOMMENDATIONS:" in remark:
            rec_part = remark.split("RECOMMENDATIONS:")[1].split("🎯")[0]
            recommendations = [r.strip() for r in rec_part.split(";") if r.strip()]
        
        return AIPredictResponse(
            remarks=remark,
            risk_level=risk_level,
            recommendations=recommendations[:3]  # Limit to 3 recommendations
        )
        
    except Exception as e:
        logger.error(f"Prediction endpoint error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Prediction service error: {str(e)}"
        )

@router.post("/batch")
async def batch_predict(patients: list[AIPredictRequest]):
    """
    Batch prediction for multiple patients
    """
    try:
        patients_data = [
            {
                "glucose": p.glucose,
                "haemoglobin": p.haemoglobin,
                "cholesterol": p.cholesterol,
                "full_name": p.patient_name
            }
            for p in patients
        ]
        
        results = await AIPredictionService.batch_predict(patients_data)
        
        return {
            "predictions": [
                {"patient_name": patients[i].patient_name, "remark": results[i]}
                for i in range(len(patients))
            ]
        }
    except Exception as e:
        logger.error(f"Batch prediction error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Batch prediction failed: {str(e)}"
        )

@router.get("/health")
async def health_check():
    """Health check endpoint for the AI service"""
    return {
        "status": "healthy",
        "service": "AI Prediction Service",
        "external_api_configured": bool(AIPredictionService._call_external_api.__code__)
    }