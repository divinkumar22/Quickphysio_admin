import React, { useState, useEffect } from 'react';
import { patientAPI, doctorAPI, assignmentAPI } from '../services/api';
import './Dashboard.css';

const Dashboard = () => {
  const [stats, setStats] = useState({
    totalPatients: 0,
    totalDoctors: 0,
    totalAssignments: 0,
    unassignedPatients: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [patientsRes, doctorsRes, assignmentsRes] = await Promise.all([
        patientAPI.getAll(),
        doctorAPI.getAll(),
        assignmentAPI.getAll(),
      ]);

      const patients = patientsRes.data;
      const unassigned = patients.filter(p => !p.assigned_doctor_id).length;

      setStats({
        totalPatients: patients.length,
        totalDoctors: doctorsRes.data.length,
        totalAssignments: assignmentsRes.data.length,
        unassignedPatients: unassigned,
      });
      setLoading(false);
    } catch (error) {
      console.error('Error fetching stats:', error);
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="dashboard-loading">Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h1>Dashboard Overview</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-icon">👥</div>
          <div className="stat-info">
            <h3>Total Patients</h3>
            <p className="stat-number">{stats.totalPatients}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">👨‍⚕️</div>
          <div className="stat-info">
            <h3>Total Doctors</h3>
            <p className="stat-number">{stats.totalDoctors}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">🔗</div>
          <div className="stat-info">
            <h3>Active Assignments</h3>
            <p className="stat-number">{stats.totalAssignments}</p>
          </div>
        </div>
        <div className="stat-card">
          <div className="stat-icon">⚠️</div>
          <div className="stat-info">
            <h3>Unassigned Patients</h3>
            <p className="stat-number">{stats.unassignedPatients}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;

