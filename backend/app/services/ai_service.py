import httpx
import asyncio
import logging
from typing import Dict, Any, Optional, List
from datetime import datetime
from app.config import settings

logger = logging.getLogger(__name__)

class AIPredictionService:
    """Service for AI/ML health risk prediction"""
    
    # Reference ranges for health markers
    REFERENCE_RANGES = {
        "glucose": {"normal": (70, 99), "prediabetes": (100, 125), "diabetes": (126, float('inf'))},
        "haemoglobin": {"low": (0, 11.9), "normal": (12, 16), "high": (16.1, 30)},
        "cholesterol": {"optimal": (0, 199), "borderline": (200, 239), "high": (240, float('inf'))}
    }
    
    @classmethod
    async def predict_health_risk(
        cls, 
        glucose: float, 
        haemoglobin: float, 
        cholesterol: float, 
        patient_name: str,
        additional_factors: Optional[Dict] = None
    ) -> str:
        """
        Call external AI/ML Health API for risk prediction
        
        Supports multiple API endpoints:
        1. Real external API (with API key)
        2. Mock/simulated API for development
        3. Fallback rule-based system
        """
        
        # Try external API first if configured
        if settings.AI_API_KEY and settings.AI_API_URL:
            try:
                result = await cls._call_external_api(glucose, haemoglobin, cholesterol, patient_name)
                if result:
                    return result
            except Exception as e:
                logger.warning(f"External AI API failed: {e}, falling back to local prediction")
        
        # Fallback to intelligent local prediction
        return await cls._intelligent_local_prediction(glucose, haemoglobin, cholesterol, patient_name)
    
    @classmethod
    async def _call_external_api(
        cls, 
        glucose: float, 
        haemoglobin: float, 
        cholesterol: float, 
        patient_name: str
    ) -> Optional[str]:
        """
        Call actual external AI/ML Health API
        Examples:
        - Infermedica API: https://developer.infermedica.com/
        - Google Healthcare API: https://cloud.google.com/healthcare-api
        - IBM Watson Health: https://www.ibm.com/watson-health
        - RapidAPI Health APIs: https://rapidapi.com/collection/health-apis
        """
        async with httpx.AsyncClient(timeout=settings.AI_API_TIMEOUT) as client:
            payload = {
                "patient_name": patient_name,
                "glucose_mg_dl": glucose,
                "haemoglobin_g_dl": haemoglobin,
                "cholesterol_mg_dl": cholesterol,
                "timestamp": datetime.now().isoformat()
            }
            
            headers = {
                "Authorization": f"Bearer {settings.AI_API_KEY}",
                "Content-Type": "application/json",
                "Accept": "application/json"
            }
            
            # Example for Infermedica API
            # response = await client.post(
            #     "https://api.infermedica.com/v3/diagnosis",
            #     headers={"App-Id": "your-id", "App-Key": settings.AI_API_KEY},
            #     json=payload
            # )
            
            # Example for custom ML endpoint
            response = await client.post(settings.AI_API_URL, json=payload, headers=headers)
            
            if response.status_code == 200:
                data = response.json()
                return data.get("prediction", {}).get("clinical_remark")
            
            logger.error(f"External API returned {response.status_code}: {response.text}")
            return None
    
    @classmethod
    async def _intelligent_local_prediction(
        cls, 
        glucose: float, 
        haemoglobin: float, 
        cholesterol: float, 
        patient_name: str
    ) -> str:
        """Sophisticated local prediction engine with detailed clinical insights"""
        
        await asyncio.sleep(0.1)  # Simulate processing time
        
        risks = []
        recommendations = []
        risk_score = 0
        
        # --- Glucose Analysis (Diabetes Risk) ---
        if glucose >= cls.REFERENCE_RANGES["glucose"]["diabetes"][0]:
            risks.append(f" CRITICAL: Glucose level ({glucose} mg/dL) indicates diabetes risk")
            recommendations.append("Schedule HbA1c test immediately")
            recommendations.append("Consult endocrinologist for diabetes management")
            risk_score += 3
        elif glucose >= cls.REFERENCE_RANGES["glucose"]["prediabetes"][0]:
            risks.append(f" WARNING: Elevated glucose ({glucose} mg/dL) - Prediabetes range")
            recommendations.append("Reduce sugar and refined carbohydrate intake")
            recommendations.append("Increase physical activity (30 min/day)")
            risk_score += 2
        elif glucose < cls.REFERENCE_RANGES["glucose"]["normal"][0]:
            risks.append(f" Low glucose ({glucose} mg/dL) - Possible hypoglycemia")
            recommendations.append("Regular meal timing and monitoring recommended")
            risk_score += 1
        else:
            risks.append(f" Glucose optimal ({glucose} mg/dL)")
        
        # --- Haemoglobin Analysis (Anemia/Polycythemia) ---
        if haemoglobin < cls.REFERENCE_RANGES["haemoglobin"]["low"][1]:
            risks.append(f" ALERT: Low haemoglobin ({haemoglobin} g/dL) - Suggests anemia")
            recommendations.append("Iron-rich diet: spinach, red meat, lentils")
            recommendations.append("Complete blood count (CBC) and ferritin test advised")
            risk_score += 2
        elif haemoglobin > cls.REFERENCE_RANGES["haemoglobin"]["high"][0]:
            risks.append(f" Elevated haemoglobin ({haemoglobin} g/dL) - Possible polycythemia")
            recommendations.append("Hydration assessment and further evaluation needed")
            risk_score += 1
        else:
            risks.append(f" Haemoglobin normal ({haemoglobin} g/dL)")
        
        # --- Cholesterol Analysis (Cardiovascular Risk) ---
        if cholesterol >= cls.REFERENCE_RANGES["cholesterol"]["high"][0]:
            risks.append(f" SEVERE: Cholesterol ({cholesterol} mg/dL) - High cardiovascular risk")
            recommendations.append("Immediate lipid-lowering therapy consultation")
            recommendations.append("Mediterranean diet and statin evaluation")
            risk_score += 3
        elif cholesterol >= cls.REFERENCE_RANGES["cholesterol"]["borderline"][0]:
            risks.append(f" Borderline high cholesterol ({cholesterol} mg/dL)")
            recommendations.append("Reduce saturated fats, increase fiber intake")
            recommendations.append("Annual lipid panel monitoring")
            risk_score += 2
        else:
            risks.append(f" Cholesterol optimal ({cholesterol} mg/dL)")
        
        # Determine overall risk level
        if risk_score >= 5:
            risk_level = "HIGH RISK"
            urgency = " Immediate medical consultation strongly advised"
        elif risk_score >= 3:
            risk_level = "MODERATE RISK"
            urgency = " Schedule follow-up within 1-2 months"
        else:
            risk_level = "LOW RISK"
            urgency = " Continue healthy lifestyle practices"
        
        # Construct final clinical remark
        remark = f"{risk_level} | {patient_name}: "
        remark += " | ".join(risks)
        remark += f"\n RECOMMENDATIONS: {'; '.join(recommendations[:3])}"
        remark += f"\n {urgency}"
        remark += f"\n Values: Glu={glucose}mg/dL, Hb={haemoglobin}g/dL, Chol={cholesterol}mg/dL"
        
        return remark
    
    @classmethod
    async def batch_predict(cls, patients_data: List[Dict]) -> List[str]:
        """Batch prediction for multiple patients"""
        tasks = []
        for patient in patients_data:
            task = cls.predict_health_risk(
                patient["glucose"],
                patient["haemoglobin"],
                patient["cholesterol"],
                patient["full_name"]
            )
            tasks.append(task)
        
        return await asyncio.gather(*tasks)

# Factory function for dependency injection
def get_ai_service() -> AIPredictionService:
    return AIPredictionService()