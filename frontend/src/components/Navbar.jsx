import React from 'react';
import { FaHeartbeat, FaBrain, FaChartLine, FaDatabase } from 'react-icons/fa';

const Navbar = ({ activeTab, onTabChange, stats }) => {
  const tabs = [
    { id: 'patients', label: 'Patients', icon: <FaDatabase /> },
    { id: 'dashboard', label: 'Dashboard', icon: <FaChartLine /> },
    { id: 'analytics', label: 'Analytics', icon: <FaBrain /> }
  ];

  return (
    <nav className="navbar">
      <div className="nav-brand">
        <FaHeartbeat className="brand-icon" />
        <h1>HealthPredict AI</h1>
      </div>
      
      <div className="nav-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => onTabChange(tab.id)}
          >
            {tab.icon}
            <span>{tab.label}</span>
          </button>
        ))}
      </div>
      
      <div className="nav-stats">
        <div className="stat-badge">
          <span className="stat-label">Total Patients</span>
          <span className="stat-value">{stats?.total || 0}</span>
        </div>
        <div className="stat-badge">
          <span className="stat-label">High Risk</span>
          <span className="stat-value danger">{stats?.highRisk || 0}</span>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;