import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000/api';
const API_TIMEOUT = parseInt(import.meta.env.VITE_API_TIMEOUT) || 30000;

// Create axios instance with default config
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: API_TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`📤 ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    console.log(`📥 ${response.status} ${response.config.url}`);
    return response;
  },
  (error) => {
    if (error.response) {
      console.error('API Error:', error.response.data);
      throw error;
    } else if (error.request) {
      console.error('Network Error:', error.request);
      throw new Error('Network error - cannot connect to server');
    } else {
      console.error('Error:', error.message);
      throw error;
    }
  }
);

// Patient Service
export const patientService = {
  // Get all patients
  getAll: async (skip = 0, limit = 100) => {
    const response = await api.get('/patients', { params: { skip, limit } });
    return response.data;
  },
  
  // Get patient by ID
  getById: async (id) => {
    const response = await api.get(`/patients/${id}`);
    return response.data;
  },
  
  // Get patient by email
  getByEmail: async (email) => {
    const response = await api.get(`/patients/email/${email}`);
    return response.data;
  },
  
  // Create new patient
  create: async (patientData) => {
    const response = await api.post('/patients', patientData);
    return response.data;
  },
  
  // Update patient
  update: async (id, patientData) => {
    const response = await api.put(`/patients/${id}`, patientData);
    return response.data;
  },
  
  // Delete patient
  delete: async (id) => {
    await api.delete(`/patients/${id}`);
    return true;
  },
  
  // Re-predict for existing patient
  repredict: async (id) => {
    const response = await api.post(`/patients/${id}/repredict`);
    return response.data;
  }
};

// AI Prediction Service
export const predictionService = {
  // Single prediction
  predict: async (data) => {
    const response = await api.post('/predict', data);
    return response.data;
  },
  
  // Batch prediction
  batchPredict: async (patients) => {
    const response = await api.post('/predict/batch', patients);
    return response.data;
  },
  
  // Health check
  healthCheck: async () => {
    const response = await api.get('/predict/health');
    return response.data;
  }
};

// System Service
export const systemService = {
  // Root endpoint
  getInfo: async () => {
    const response = await api.get('/');
    return response.data;
  },
  
  // Health check
  healthCheck: async () => {
    const response = await api.get('/health');
    return response.data;
  }
};

export default api;