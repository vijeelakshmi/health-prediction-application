from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List
from app.services.database import get_db
from app.models.patient import Patient
from app.schemas.patient_schema import PatientCreate, PatientUpdate, PatientResponse
from app.services.ai_service import AIPredictionService
import logging

logger = logging.getLogger(__name__)
router = APIRouter(prefix="/api/patients", tags=["Patients"])

@router.get("/", response_model=List[PatientResponse])
async def get_all_patients(
    skip: int = 0, 
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """Retrieve all patients with pagination"""
    patients = db.query(Patient).offset(skip).limit(limit).all()
    return patients

@router.get("/{patient_id}", response_model=PatientResponse)
async def get_patient(patient_id: int, db: Session = Depends(get_db)):
    """Retrieve a specific patient by ID"""
    patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found"
        )
    return patient

@router.get("/email/{email}", response_model=PatientResponse)
async def get_patient_by_email(email: str, db: Session = Depends(get_db)):
    """Retrieve a patient by email address"""
    patient = db.query(Patient).filter(Patient.email == email).first()
    if not patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with email {email} not found"
        )
    return patient

@router.post("/", response_model=PatientResponse, status_code=status.HTTP_201_CREATED)
async def create_patient(patient: PatientCreate, db: Session = Depends(get_db)):
    """Create a new patient with AI-generated health prediction"""
    # Check for duplicate email
    existing = db.query(Patient).filter(Patient.email == patient.email).first()
    if existing:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Patient with this email already exists"
        )
    
    # Generate AI prediction remark
    try:
        ai_remark = await AIPredictionService.predict_health_risk(
            patient.glucose,
            patient.haemoglobin, 
            patient.cholesterol,
            patient.full_name
        )
    except Exception as e:
        logger.error(f"AI prediction failed: {e}")
        ai_remark = "⚠️ AI prediction temporarily unavailable. Please consult healthcare provider."
    
    # Create new patient record
    db_patient = Patient(
        full_name=patient.full_name,
        date_of_birth=patient.date_of_birth,
        email=patient.email,
        glucose=patient.glucose,
        haemoglobin=patient.haemoglobin,
        cholesterol=patient.cholesterol,
        remarks=ai_remark
    )
    
    db.add(db_patient)
    db.commit()
    db.refresh(db_patient)
    
    logger.info(f"Created patient: {db_patient.full_name} (ID: {db_patient.id})")
    return db_patient

@router.put("/{patient_id}", response_model=PatientResponse)
async def update_patient(
    patient_id: int, 
    patient: PatientUpdate, 
    db: Session = Depends(get_db)
):
    """Update an existing patient and regenerate AI prediction"""
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found"
        )
    
    # Check email uniqueness (if email is being changed)
    if patient.email != db_patient.email:
        existing = db.query(Patient).filter(Patient.email == patient.email).first()
        if existing:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail="Email already registered to another patient"
            )
    
    # Update fields
    for field, value in patient.model_dump().items():
        setattr(db_patient, field, value)
    
    # Regenerate AI prediction with updated values
    try:
        updated_remark = await AIPredictionService.predict_health_risk(
            patient.glucose,
            patient.haemoglobin,
            patient.cholesterol,
            patient.full_name
        )
        db_patient.remarks = updated_remark
    except Exception as e:
        logger.error(f"AI prediction update failed: {e}")
    
    db.commit()
    db.refresh(db_patient)
    
    logger.info(f"Updated patient: {db_patient.full_name} (ID: {db_patient.id})")
    return db_patient

@router.delete("/{patient_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_patient(patient_id: int, db: Session = Depends(get_db)):
    """Delete a patient record"""
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found"
        )
    
    db.delete(db_patient)
    db.commit()
    
    logger.info(f"Deleted patient: {db_patient.full_name} (ID: {db_patient.id})")
    return None

@router.post("/{patient_id}/repredict", response_model=PatientResponse)
async def repredict_patient(patient_id: int, db: Session = Depends(get_db)):
    """Regenerate AI prediction for an existing patient without changing data"""
    db_patient = db.query(Patient).filter(Patient.id == patient_id).first()
    if not db_patient:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Patient with ID {patient_id} not found"
        )
    
    # Regenerate AI prediction
    try:
        fresh_remark = await AIPredictionService.predict_health_risk(
            db_patient.glucose,
            db_patient.haemoglobin,
            db_patient.cholesterol,
            db_patient.full_name
        )
        db_patient.remarks = fresh_remark
        db.commit()
        db.refresh(db_patient)
    except Exception as e:
        logger.error(f"AI reprediction failed: {e}")
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="AI prediction service temporarily unavailable"
        )
    
    return db_patient