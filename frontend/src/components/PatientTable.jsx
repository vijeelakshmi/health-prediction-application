import React, { useState } from 'react';
import { FaEdit, FaTrash, FaRobot, FaSearch, FaDownload, FaChevronLeft, FaChevronRight } from 'react-icons/fa';
import { format } from 'date-fns';

const PatientTable = ({ patients, onEdit, onDelete, onRepredict, loading }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [sortField, setSortField] = useState('full_name');
  const [sortDirection, setSortDirection] = useState('asc');

  const calculateAge = (dob) => {
    const birth = new Date(dob);
    const today = new Date();
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  const getRiskLevel = (remark) => {
    if (!remark) return { level: 'Unknown', color: '#gray' };
    if (remark.includes('HIGH RISK')) return { level: 'High', color: '#dc2626', bg: '#fee2e2' };
    if (remark.includes('MODERATE RISK')) return { level: 'Moderate', color: '#f59e0b', bg: '#fed7aa' };
    if (remark.includes('LOW RISK')) return { level: 'Low', color: '#10b981', bg: '#d1fae5' };
    return { level: 'Unknown', color: '#6b7280', bg: '#f3f4f6' };
  };

  // Filter patients based on search
  const filteredPatients = patients.filter(patient =>
    patient.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    patient.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Sort patients
  const sortedPatients = [...filteredPatients].sort((a, b) => {
    let aVal = a[sortField];
    let bVal = b[sortField];
    
    if (sortField === 'age') {
      aVal = calculateAge(a.date_of_birth);
      bVal = calculateAge(b.date_of_birth);
    }
    
    if (aVal < bVal) return sortDirection === 'asc' ? -1 : 1;
    if (aVal > bVal) return sortDirection === 'asc' ? 1 : -1;
    return 0;
  });

  // Pagination
  const totalPages = Math.ceil(sortedPatients.length / rowsPerPage);
  const startIndex = (currentPage - 1) * rowsPerPage;
  const paginatedPatients = sortedPatients.slice(startIndex, startIndex + rowsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const exportToCSV = () => {
    const headers = ['Name', 'Age', 'Email', 'Glucose', 'Haemoglobin', 'Cholesterol', 'Risk Level'];
    const rows = patients.map(p => [
      p.full_name,
      calculateAge(p.date_of_birth),
      p.email,
      p.glucose,
      p.haemoglobin,
      p.cholesterol,
      getRiskLevel(p.remarks).level
    ]);
    
    const csvContent = [headers, ...rows].map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `patients_export_${format(new Date(), 'yyyy-MM-dd')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (loading) {
    return (
      <div className="table-loading">
        <div className="spinner"></div>
        <p>Loading patient records...</p>
      </div>
    );
  }

  return (
    <div className="patient-table-container">
      <div className="table-controls">
        <div className="search-box">
          <FaSearch className="search-icon" />
          <input
            type="text"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="table-actions">
          <select value={rowsPerPage} onChange={(e) => setRowsPerPage(Number(e.target.value))}>
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={25}>25 per page</option>
            <option value={50}>50 per page</option>
          </select>
          
          <button className="btn-export" onClick={exportToCSV}>
            <FaDownload /> Export CSV
          </button>
        </div>
      </div>
      
      <div className="table-wrapper">
        <table>
          <thead>
            <tr>
              <th onClick={() => handleSort('full_name')} style={{ cursor: 'pointer' }}>
                Name {sortField === 'full_name' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th onClick={() => handleSort('age')} style={{ cursor: 'pointer' }}>
                Age {sortField === 'age' && (sortDirection === 'asc' ? '↑' : '↓')}
              </th>
              <th>Email</th>
              <th>Glucose</th>
              <th>Hb</th>
              <th>Chol</th>
              <th>AI Risk Assessment</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedPatients.length === 0 ? (
              <tr>
                <td colSpan="8" className="empty-state">
                  No patients found
                </td>
              </tr>
            ) : (
              paginatedPatients.map((patient) => {
                const risk = getRiskLevel(patient.remarks);
                return (
                  <tr key={patient.id}>
                    <td className="patient-name">{patient.full_name}</td>
                    <td>{calculateAge(patient.date_of_birth)} yrs</td>
                    <td className="patient-email">{patient.email}</td>
                    <td>{patient.glucose}</td>
                    <td>{patient.haemoglobin}</td>
                    <td>{patient.cholesterol}</td>
                    <td className="remark-cell">
                      <span className="remark-text" title={patient.remarks}>
                        {patient.remarks ? patient.remarks.substring(0, 80) + (patient.remarks.length > 80 ? '...' : '') : '—'}
                      </span>
                      {patient.remarks && (
                        <span className="risk-badge" style={{ backgroundColor: risk.bg, color: risk.color }}>
                          {risk.level} Risk
                        </span>
                      )}
                    </td>
                    <td className="action-buttons">
                      <button className="icon-btn edit" onClick={() => onEdit(patient)} title="Edit">
                        <FaEdit />
                      </button>
                      <button className="icon-btn delete" onClick={() => onDelete(patient.id)} title="Delete">
                        <FaTrash />
                      </button>
                      <button className="icon-btn predict" onClick={() => onRepredict(patient)} title="Re-run AI Prediction">
                        <FaRobot />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      
      {totalPages > 1 && (
        <div className="pagination">
          <button
            onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
            disabled={currentPage === 1}
          >
            <FaChevronLeft /> Previous
          </button>
          <span className="page-info">
            Page {currentPage} of {totalPages}
          </span>
          <button
            onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
            disabled={currentPage === totalPages}
          >
            Next <FaChevronRight />
          </button>
        </div>
      )}
    </div>
  );
};

export default PatientTable;