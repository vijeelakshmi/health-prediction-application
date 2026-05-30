import React, { useState, useEffect } from 'react';
import { Toaster, toast } from 'react-hot-toast';
import PatientForm from './components/PatientForm';
import PatientTable from './components/PatientTable';
import RiskChart from './components/RiskChart';
import Navbar from './components/Navbar';
import { patientService, systemService } from './services/api';

function App() {
  const [patients, setPatients] = useState([]);
  const [editingPatient, setEditingPatient] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('patients');
  const [stats, setStats] = useState({ total: 0, highRisk: 0 });

  useEffect(() => {
    fetchPatients();
    checkServerHealth();
  }, []);

  const checkServerHealth = async () => {
    try {
      await systemService.healthCheck();
      console.log('Server is healthy');
    } catch (error) {
      toast.error('Cannot connect to server. Please ensure backend is running.');
    }
  };

  const fetchPatients = async () => {
    try {
      setLoading(true);
      const data = await patientService.getAll();
      setPatients(data);
      
      // Calculate stats
      const highRiskCount = data.filter(p => 
        p.remarks && p.remarks.includes('HIGH RISK')
      ).length;
      setStats({ total: data.length, highRisk: highRiskCount });
    } catch (error) {
      toast.error('Failed to load patients');
      console.error('Fetch error:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (formData) => {
    try {
      const newPatient = await patientService.create(formData);
      setPatients(prev => [newPatient, ...prev]);
      toast.success(` ${newPatient.full_name} saved with AI prediction!`);
      setEditingPatient(null);
      fetchPatients(); // Refresh stats
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to save patient';
      toast.error(message);
      throw error;
    }
  };

  const handleUpdate = async (formData) => {
    try {
      const updatedPatient = await patientService.update(editingPatient.id, formData);
      setPatients(prev => prev.map(p => 
        p.id === editingPatient.id ? updatedPatient : p
      ));
      toast.success(` ${updatedPatient.full_name} updated with fresh AI prediction!`);
      setEditingPatient(null);
      fetchPatients(); // Refresh stats
    } catch (error) {
      const message = error.response?.data?.detail || 'Failed to update patient';
      toast.error(message);
      throw error;
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(' Delete this patient record permanently?')) {
      try {
        await patientService.delete(id);
        setPatients(prev => prev.filter(p => p.id !== id));
        toast.success('Patient deleted successfully');
        fetchPatients(); // Refresh stats
      } catch (error) {
        toast.error('Failed to delete patient');
      }
    }
  };

  const handleRepredict = async (patient) => {
    toast.loading(' AI is re-analyzing health data...', { id: 'repredict' });
    try {
      const updatedPatient = await patientService.repredict(patient.id);
      setPatients(prev => prev.map(p => 
        p.id === patient.id ? updatedPatient : p
      ));
      toast.success(` AI re-prediction completed for ${patient.full_name}`, { id: 'repredict' });
    } catch (error) {
      toast.error('AI prediction failed. Please try again.', { id: 'repredict' });
    }
  };

  return (
    <div className="app">
      <Toaster 
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: { background: '#363636', color: '#fff' },
          success: { duration: 3000 },
          error: { duration: 5000 },
        }}
      />
      
      <Navbar activeTab={activeTab} onTabChange={setActiveTab} stats={stats} />
      
      <main className="main-content">
        {activeTab === 'patients' && (
          <div className="two-column-layout">
            <div className="form-column">
              <PatientForm
                patient={editingPatient}
                onSubmit={editingPatient ? handleUpdate : handleCreate}
                onCancel={() => setEditingPatient(null)}
                isEditing={!!editingPatient}
              />
            </div>
            
            <div className="table-column">
              <PatientTable
                patients={patients}
                onEdit={setEditingPatient}
                onDelete={handleDelete}
                onRepredict={handleRepredict}
                loading={loading}
              />
            </div>
          </div>
        )}
        
        {activeTab === 'dashboard' && (
          <div className="dashboard-view">
            <RiskChart patients={patients} />
          </div>
        )}
        
        {activeTab === 'analytics' && (
          <div className="analytics-view">
            <div className="stats-grid">
              <div className="stat-card-large">
                <h3>System Status</h3>
                <div className="stat-value">{patients.length}</div>
                <div className="stat-label">Total Patients</div>
              </div>
              <div className="stat-card-large">
                <h3>AI Predictions</h3>
                <div className="stat-value">{patients.filter(p => p.remarks).length}</div>
                <div className="stat-label">Completed</div>
              </div>
              <div className="stat-card-large">
                <h3>Risk Alerts</h3>
                <div className="stat-value danger">{stats.highRisk}</div>
                <div className="stat-label">High Risk Patients</div>
              </div>
            </div>
            
            <div className="info-card">
              <h3>About HealthPredict AI</h3>
              <p>
                This application uses an advanced AI engine to analyze blood test results 
                and predict potential health risks including diabetes, anemia, and cardiovascular conditions.
              </p>
              <h4>Key Features:</h4>
              <ul>
                <li> Real-time AI health risk assessment</li>
                <li> Comprehensive patient record management</li>
                <li> Visual analytics and risk distribution</li>
                <li> Export patient data to CSV</li>
                <li> Secure data storage with SQLite/PostgreSQL</li>
              </ul>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

export default App;