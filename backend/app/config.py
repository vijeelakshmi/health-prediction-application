import os
from typing import List
from dotenv import load_dotenv

load_dotenv()

class Settings:
    """Application configuration settings"""
    
    def __init__(self):
        # Database
        self.DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./health.db")
        
        # AI API Configuration
        self.AI_API_KEY = os.getenv("AI_API_KEY", "")
        self.AI_API_URL = os.getenv("AI_API_URL", "https://api.example.com/health-predict")
        self.AI_API_TIMEOUT = int(os.getenv("AI_API_TIMEOUT", "10"))
        
        # Security
        self.SECRET_KEY = os.getenv("SECRET_KEY", "dev-secret-key-change-in-production")
        
        # CORS - Parse once at initialization
        cors_origins_str = os.getenv("CORS_ORIGINS", "http://localhost:5173,http://localhost:3000")
        self.CORS_ORIGINS = [origin.strip() for origin in cors_origins_str.split(",") if origin.strip()]
        
        # Application
        self.DEBUG = os.getenv("DEBUG", "True").lower() == "true"
        self.RATE_LIMIT_PER_MINUTE = int(os.getenv("RATE_LIMIT_PER_MINUTE", "60"))
    
    def get_cors_origins(self) -> List[str]:
        """Return CORS origins list"""
        return self.CORS_ORIGINS

# Create a single instance
settings = Settings()