from app.routes.patients import router as patients_router
from app.routes.ai_predict import router as ai_predict_router

__all__ = ["patients_router", "ai_predict_router"]