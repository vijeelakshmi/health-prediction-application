from pydantic import BaseModel, EmailStr, Field, validator
from datetime import datetime
from typing import Optional
import re

class PatientBase(BaseModel):
    """Base patient schema"""
    full_name: str = Field(..., min_length=2, max_length=200, description="Patient's full name")
    date_of_birth: str = Field(..., description="Date of birth in YYYY-MM-DD format")
    email: EmailStr = Field(..., description="Valid email address")
    glucose: float = Field(..., gt=0, le=500, description="Blood glucose level (mg/dL)")
    haemoglobin: float = Field(..., gt=0, le=30, description="Haemoglobin level (g/dL)")
    cholesterol: float = Field(..., gt=0, le=500, description="Cholesterol level (mg/dL)")
    
    @validator('date_of_birth')
    def validate_date_of_birth(cls, v):
        """Validate that date of birth is not in the future"""
        try:
            dob = datetime.strptime(v, '%Y-%m-%d')
            if dob > datetime.now():
                raise ValueError('Date of birth cannot be in the future')
            # Age validation (optional: age between 0 and 120)
            age = datetime.now().year - dob.year
            if age > 120:
                raise ValueError('Invalid age: over 120 years')
            return v
        except ValueError as e:
            if 'unconverted data remains' in str(e):
                raise ValueError('Date must be in YYYY-MM-DD format')
            raise e
    
    @validator('email')
    def validate_email(cls, v):
        """Additional email validation"""
        email_pattern = r'^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$'
        if not re.match(email_pattern, v):
            raise ValueError('Invalid email format')
        return v.lower()
    
    @validator('glucose')
    def validate_glucose(cls, v):
        """Validate glucose levels with warning ranges"""
        if v < 50 or v > 400:
            raise ValueError('Glucose value out of normal range (50-400 mg/dL)')
        return round(v, 1)
    
    @validator('haemoglobin')
    def validate_haemoglobin(cls, v):
        """Validate haemoglobin levels"""
        if v < 5 or v > 25:
            raise ValueError('Haemoglobin value out of normal range (5-25 g/dL)')
        return round(v, 1)
    
    @validator('cholesterol')
    def validate_cholesterol(cls, v):
        """Validate cholesterol levels"""
        if v < 50 or v > 500:
            raise ValueError('Cholesterol value out of normal range (50-500 mg/dL)')
        return round(v, 1)
    
    class Config:
        json_schema_extra = {
            "example": {
                "full_name": "John Doe",
                "date_of_birth": "1990-05-15",
                "email": "john.doe@example.com",
                "glucose": 95.5,
                "haemoglobin": 14.2,
                "cholesterol": 185.0
            }
        }

class PatientCreate(PatientBase):
    """Schema for creating a new patient"""
    pass

class PatientUpdate(PatientBase):
    """Schema for updating an existing patient"""
    pass

class PatientResponse(PatientBase):
    """Schema for patient response including system fields"""
    id: int
    remarks: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    
    class Config:
        from_attributes = True
        
    @validator('created_at', 'updated_at', pre=True)
    def format_datetime(cls, v):
        if isinstance(v, datetime):
            return v
        return v

class AIPredictRequest(BaseModel):
    """Request schema for AI prediction"""
    glucose: float = Field(..., gt=0, le=500)
    haemoglobin: float = Field(..., gt=0, le=30)
    cholesterol: float = Field(..., gt=0, le=500)
    patient_name: str = Field(..., min_length=2, max_length=200)
    
    class Config:
        json_schema_extra = {
            "example": {
                "glucose": 95.5,
                "haemoglobin": 14.2,
                "cholesterol": 185.0,
                "patient_name": "John Doe"
            }
        }

class AIPredictResponse(BaseModel):
    """Response schema for AI prediction"""
    remarks: str
    risk_level: Optional[str] = None
    recommendations: Optional[list[str]] = None
    
    class Config:
        json_schema_extra = {
            "example": {
                "remarks": "Patient shows normal health markers. Low risk profile.",
                "risk_level": "Low",
                "recommendations": ["Maintain healthy diet", "Regular exercise"]
            }
        }