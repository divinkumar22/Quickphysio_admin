import React, { useState } from 'react';
import Patients from './Patients';
import Doctors from './Doctors';
import Assignments from './Assignments';
import './PDManagement.css';

const PDManagement = () => {
  const [activeTab, setActiveTab] = useState('patients');

  const tabs = [
    { id: 'patients', label: 'Patients', icon: '👥' },
    { id: 'doctors', label: 'Doctors', icon: '👨‍⚕️' },
    { id: 'assignments', label: 'Assignments', icon: '🔗' },
  ];

  return (
    <div className="pd-management">
      <div className="pd-header">
        <h1>P&D Management</h1>
        <p className="pd-subtitle">Manage Patients, Doctors & Assignments</p>
      </div>
      
      <div className="pd-tabs">
        {tabs.map(tab => (
          <button
            key={tab.id}
            className={`pd-tab ${activeTab === tab.id ? 'active' : ''}`}
            onClick={() => setActiveTab(tab.id)}
          >
            <span className="tab-icon">{tab.icon}</span>
            <span className="tab-label">{tab.label}</span>
          </button>
        ))}
      </div>

      <div className="pd-content">
        {activeTab === 'patients' && <Patients />}
        {activeTab === 'doctors' && <Doctors />}
        {activeTab === 'assignments' && <Assignments />}
      </div>
    </div>
  );
};

export default PDManagement;

