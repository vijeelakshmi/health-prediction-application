import React, { useState, useEffect } from 'react';
import toast from 'react-hot-toast';
import { FaSave, FaTimes, FaRobot, FaUserMd } from 'react-icons/fa';

const PatientForm = ({ patient, onSubmit, onCancel, isEditing }) => {
  const [formData, setFormData] = useState({
    full_name: '',
    date_of_birth: '',
    email: '',
    glucose: '',
    haemoglobin: '',
    cholesterol: '',
  });
  
  const [errors, setErrors] = useState({});
  const [isPredicting, setIsPredicting] = useState(false);

  useEffect(() => {
    if (patient) {
      setFormData({
        full_name: patient.full_name || '',
        date_of_birth: patient.date_of_birth || '',
        email: patient.email || '',
        glucose: patient.glucose || '',
        haemoglobin: patient.haemoglobin || '',
        cholesterol: patient.cholesterol || '',
      });
    }
  }, [patient]);

  const validateField = (name, value) => {
    switch (name) {
      case 'full_name':
        if (!value.trim()) return 'Full name is required';
        if (value.trim().length < 2) return 'Name must be at least 2 characters';
        return '';
      case 'date_of_birth':
        if (!value) return 'Date of birth is required';
        const dob = new Date(value);
        if (dob > new Date()) return 'Date cannot be in the future';
        const age = new Date().getFullYear() - dob.getFullYear();
        if (age > 120) return 'Invalid age (max 120 years)';
        return '';
      case 'email':
        if (!value) return 'Email is required';
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(value)) return 'Invalid email format';
        return '';
      case 'glucose':
        if (!value) return 'Glucose is required';
        const glucoseNum = parseFloat(value);
        if (isNaN(glucoseNum)) return 'Must be a number';
        if (glucoseNum < 50 || glucoseNum > 400) return 'Value out of range (50-400 mg/dL)';
        return '';
      case 'haemoglobin':
        if (!value) return 'Haemoglobin is required';
        const hbNum = parseFloat(value);
        if (isNaN(hbNum)) return 'Must be a number';
        if (hbNum < 5 || hbNum > 25) return 'Value out of range (5-25 g/dL)';
        return '';
      case 'cholesterol':
        if (!value) return 'Cholesterol is required';
        const cholNum = parseFloat(value);
        if (isNaN(cholNum)) return 'Must be a number';
        if (cholNum < 50 || cholNum > 500) return 'Value out of range (50-500 mg/dL)';
        return '';
      default:
        return '';
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    const error = validateField(name, value);
    setErrors(prev => ({ ...prev, [name]: error }));
  };

  const validateForm = () => {
    const newErrors = {};
    Object.keys(formData).forEach(key => {
      const error = validateField(key, formData[key]);
      if (error) newErrors[key] = error;
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      toast.error('Please fix validation errors');
      return;
    }
    
    setIsPredicting(true);
    try {
      await onSubmit({
        ...formData,
        glucose: parseFloat(formData.glucose),
        haemoglobin: parseFloat(formData.haemoglobin),
        cholesterol: parseFloat(formData.cholesterol),
      });
    } finally {
      setIsPredicting(false);
    }
  };

  const getFieldStatus = (fieldName) => {
    if (errors[fieldName]) return 'error';
    if (formData[fieldName]) return 'valid';
    return '';
  };

  return (
    <form className="patient-form" onSubmit={handleSubmit}>
      <div className="form-header">
        <FaUserMd className="form-icon" />
        <h2>{isEditing ? '✏️ Edit Patient' : '➕ New Patient'}</h2>
        {isPredicting && <span className="predicting-badge">AI Processing...</span>}
      </div>
      
      <div className="form-group">
        <label>Full Name *</label>
        <input
          type="text"
          name="full_name"
          value={formData.full_name}
          onChange={handleChange}
          className={getFieldStatus('full_name')}
          placeholder="Enter patient's full name"
        />
        {errors.full_name && <span className="error-text">{errors.full_name}</span>}
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Date of Birth *</label>
          <input
            type="date"
            name="date_of_birth"
            value={formData.date_of_birth}
            onChange={handleChange}
            className={getFieldStatus('date_of_birth')}
          />
          {errors.date_of_birth && <span className="error-text">{errors.date_of_birth}</span>}
        </div>
        
        <div className="form-group">
          <label>Email *</label>
          <input
            type="email"
            name="email"
            value={formData.email}
            onChange={handleChange}
            className={getFieldStatus('email')}
            placeholder="patient@example.com"
          />
          {errors.email && <span className="error-text">{errors.email}</span>}
        </div>
      </div>
      
      <div className="form-row">
        <div className="form-group">
          <label>Glucose (mg/dL) *</label>
          <input
            type="number"
            step="0.1"
            name="glucose"
            value={formData.glucose}
            onChange={handleChange}
            className={getFieldStatus('glucose')}
            placeholder="70-140"
          />
          {errors.glucose && <span className="error-text">{errors.glucose}</span>}
        </div>
        
        <div className="form-group">
          <label>Haemoglobin (g/dL) *</label>
          <input
            type="number"
            step="0.1"
            name="haemoglobin"
            value={formData.haemoglobin}
            onChange={handleChange}
            className={getFieldStatus('haemoglobin')}
            placeholder="12-16"
          />
          {errors.haemoglobin && <span className="error-text">{errors.haemoglobin}</span>}
        </div>
        
        <div className="form-group">
          <label>Cholesterol (mg/dL) *</label>
          <input
            type="number"
            step="0.1"
            name="cholesterol"
            value={formData.cholesterol}
            onChange={handleChange}
            className={getFieldStatus('cholesterol')}
            placeholder="125-200"
          />
          {errors.cholesterol && <span className="error-text">{errors.cholesterol}</span>}
        </div>
      </div>
      
      <div className="form-actions">
        <button type="submit" className="btn-primary" disabled={isPredicting}>
          <FaSave /> {isPredicting ? 'Predicting...' : (isEditing ? 'Update & Predict' : 'Save & Predict')}
        </button>
        {onCancel && (
          <button type="button" className="btn-secondary" onClick={onCancel}>
            <FaTimes /> Cancel
          </button>
        )}
      </div>
      
      <div className="form-footer">
        <FaRobot className="ai-badge" />
        <span>AI will generate health prediction automatically</span>
      </div>
    </form>
  );
};

export default PatientForm;