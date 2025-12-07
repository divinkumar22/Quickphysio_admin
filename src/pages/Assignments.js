import React, { useState, useEffect } from 'react';
import { assignmentAPI, patientAPI, doctorAPI } from '../services/api';
import './Assignments.css';

const Assignments = () => {
  const [assignments, setAssignments] = useState([]);
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [assignForm, setAssignForm] = useState({
    patient_id: '',
    doctor_id: '',
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [assignmentsRes, patientsRes, doctorsRes] = await Promise.all([
        assignmentAPI.getAll(),
        patientAPI.getAll(),
        doctorAPI.getAll(),
      ]);
      setAssignments(assignmentsRes.data);
      setPatients(patientsRes.data);
      setDoctors(doctorsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };

  const handleAssign = () => {
    setAssignForm({ patient_id: '', doctor_id: '' });
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    try {
      await assignmentAPI.create(assignForm);
      setShowAssignModal(false);
      fetchData();
    } catch (error) {
      alert('Error creating assignment');
      console.error(error);
    }
  };

  const handleUnassign = async (id) => {
    if (window.confirm('Are you sure you want to remove this assignment?')) {
      try {
        await assignmentAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Error removing assignment');
      }
    }
  };

  const getUnassignedPatients = () => {
    const assignedPatientIds = assignments.map(a => a.patient_id);
    return patients.filter(p => !assignedPatientIds.includes(p.id));
  };

  if (loading) {
    return <div className="loading">Loading assignments...</div>;
  }

  return (
    <div className="assignments-page">
      <div className="page-header">
        <h1>Patient-Doctor Assignments</h1>
        <button className="btn-primary" onClick={handleAssign}>
          + Assign Patient to Doctor
        </button>
      </div>

      {assignments.length === 0 ? (
        <div className="empty-state">
          <p>No assignments found. Assign a patient to a doctor!</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Patient Name</th>
                <th>Problem</th>
                <th>Package</th>
                <th>Doctor Name</th>
                <th>Doctor Location</th>
                <th>Assigned Date</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {assignments.map((assignment) => {
                const patient = patients.find(p => p.id === assignment.patient_id);
                const doctor = doctors.find(d => d.id === assignment.doctor_id);
                const getPackageLabel = (pkg) => {
                  const labels = {
                    '1_day': '1 Day',
                    '7_days': '7 Days',
                    '15_days': '15 Days',
                    '30_days': '30 Days',
                  };
                  return labels[pkg] || pkg;
                };
                return (
                  <tr key={assignment.id}>
                    <td><strong>{assignment.patient_name}</strong></td>
                    <td>{patient?.problem || 'N/A'}</td>
                    <td>
                      {patient?.package ? (
                        <span className="package-badge">{getPackageLabel(patient.package)}</span>
                      ) : 'N/A'}
                    </td>
                    <td><strong>{assignment.doctor_name}</strong></td>
                    <td>{doctor?.location || 'N/A'}</td>
                    <td>
                      {new Date(assignment.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <button
                        className="btn-delete"
                        onClick={() => handleUnassign(assignment.id)}
                      >
                        Unassign
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {showAssignModal && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Assign Patient to Doctor</h2>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>×</button>
            </div>
            <form onSubmit={handleAssignSubmit} className="modal-form">
              <div className="form-group">
                <label>Select Patient *</label>
                <select
                  name="patient_id"
                  value={assignForm.patient_id}
                  onChange={(e) => setAssignForm({ ...assignForm, patient_id: e.target.value })}
                  required
                >
                  <option value="">Choose a patient...</option>
                  {getUnassignedPatients().map((patient) => (
                    <option key={patient.id} value={patient.id}>
                      {patient.name} - {patient.problem}
                    </option>
                  ))}
                </select>
                {getUnassignedPatients().length === 0 && (
                  <p className="form-hint">All patients are assigned</p>
                )}
              </div>
              <div className="form-group">
                <label>Select Doctor *</label>
                <select
                  name="doctor_id"
                  value={assignForm.doctor_id}
                  onChange={(e) => setAssignForm({ ...assignForm, doctor_id: e.target.value })}
                  required
                >
                  <option value="">Choose a doctor...</option>
                  {doctors.map((doctor) => (
                    <option key={doctor.id} value={doctor.id}>
                      {doctor.name} - {doctor.location}
                    </option>
                  ))}
                </select>
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => setShowAssignModal(false)}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Assign
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Assignments;

