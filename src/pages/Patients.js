import React, { useState, useEffect } from 'react';
import { patientAPI, doctorAPI, assignmentAPI } from '../services/api';
import PatientModal from '../components/PatientModal';
import './Patients.css';

const Patients = () => {
  const [patients, setPatients] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingPatient, setEditingPatient] = useState(null);
  const [showAssignModal, setShowAssignModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [locationFilter, setLocationFilter] = useState('All');
  const availableLocations = ['All', 'Delhi', 'Noida', 'Ghaziabad', 'Greater Noida'];

  const fetchData = async () => {
    try {
      const locationParam = locationFilter !== 'All' ? locationFilter : null;
      const [patientsRes, doctorsRes] = await Promise.all([
        locationParam ? patientAPI.getAll(locationParam) : patientAPI.getAll(),
        locationParam ? doctorAPI.getAll(locationParam) : doctorAPI.getAll(),
      ]);
      setPatients(patientsRes.data);
      setDoctors(doctorsRes.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching data:', error);
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchData();
  }, [locationFilter]);

  const handleAdd = () => {
    setEditingPatient(null);
    setShowModal(true);
  };

  const handleEdit = (patient) => {
    setEditingPatient(patient);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this patient?')) {
      try {
        await patientAPI.delete(id);
        fetchData();
      } catch (error) {
        alert('Error deleting patient');
      }
    }
  };

  const handleAssign = (patient) => {
    setSelectedPatient(patient);
    setShowAssignModal(true);
  };

  const handleAssignSubmit = async (e) => {
    e.preventDefault();
    const doctorId = e.target.doctor_id.value;
    if (!doctorId) return;
    
    try {
      await assignmentAPI.create({
        patient_id: selectedPatient.id,
        doctor_id: doctorId,
      });
      setShowAssignModal(false);
      setSelectedPatient(null);
      fetchData();
    } catch (error) {
      alert('Error assigning patient to doctor');
      console.error(error);
    }
  };

  const handleUnassign = async (patient) => {
    if (window.confirm('Are you sure you want to unassign this patient?')) {
      try {
        // Find assignment
        const assignmentsRes = await assignmentAPI.getAll();
        const assignment = assignmentsRes.data.find(
          a => a.patient_id === patient.id && a.doctor_id === patient.assigned_doctor_id
        );
        if (assignment) {
          await assignmentAPI.delete(assignment.id);
          fetchData();
        }
      } catch (error) {
        alert('Error unassigning patient');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingPatient(null);
    fetchData();
  };

  const getDoctorName = (doctorId) => {
    const doctor = doctors.find(d => d.id === doctorId);
    return doctor ? doctor.name : 'Unknown';
  };

  const getPackageLabel = (pkg) => {
    const labels = {
      '1_day': '1 Day',
      '7_days': '7 Days',
      '15_days': '15 Days',
      '30_days': '30 Days',
    };
    return labels[pkg] || pkg;
  };

  if (loading) {
    return <div className="loading">Loading patients...</div>;
  }

  return (
    <div className="patients-page">
      <div className="page-header">
        <h1>Patient Management</h1>
        <div className="header-actions">
          <div className="filter-group">
            <label>Filter by Location:</label>
            <select
              value={locationFilter}
              onChange={(e) => setLocationFilter(e.target.value)}
              className="location-filter"
            >
              {availableLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
          </div>
          <button className="btn-primary" onClick={handleAdd}>
            + Add Patient
          </button>
        </div>
      </div>

      {patients.length === 0 ? (
        <div className="empty-state">
          <p>No patients found. Add your first patient!</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Problem</th>
                <th>Age</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>Service Location</th>
                <th>Address</th>
                <th>Package</th>
                <th>Start Date</th>
                <th>End Date</th>
                <th>Status</th>
                <th>Assigned Doctor</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {patients.map((patient) => (
                <tr key={patient.id}>
                  <td><strong>{patient.name}</strong></td>
                  <td>{patient.problem}</td>
                  <td>{patient.age}</td>
                  <td>
                    {patient.mobile ? (
                      <a href={`tel:${patient.mobile}`} className="contact-link">
                        {patient.mobile}
                      </a>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    {patient.email ? (
                      <a href={`mailto:${patient.email}`} className="contact-link">
                        {patient.email}
                      </a>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    <span className="location-badge">{patient.service_location || patient.location}</span>
                  </td>
                  <td>
                    {patient.address ? (
                      <span title={patient.address}>{patient.address.substring(0, 30)}...</span>
                    ) : (
                      <span className="no-address">-</span>
                    )}
                  </td>
                  <td>
                    <span className="package-badge">{getPackageLabel(patient.package)}</span>
                  </td>
                  <td>
                    {patient.package_start_date ? (
                      new Date(patient.package_start_date).toLocaleDateString()
                    ) : (
                      <span className="no-date">-</span>
                    )}
                  </td>
                  <td>
                    {patient.package_end_date ? (
                      new Date(patient.package_end_date).toLocaleDateString()
                    ) : (
                      <span className="no-date">-</span>
                    )}
                  </td>
                  <td>
                    {patient.package_status ? (
                      <span className={`status-badge ${patient.package_status.toLowerCase()}`}>
                        {patient.package_status}
                      </span>
                    ) : (
                      <span className="status-badge not-started">Not Started</span>
                    )}
                  </td>
                  <td>
                    {patient.assigned_doctor_id ? (
                      <div className="doctor-assigned">
                        <span className="doctor-name">{getDoctorName(patient.assigned_doctor_id)}</span>
                        <button
                          className="btn-unassign-small"
                          onClick={() => handleUnassign(patient)}
                          title="Unassign"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <button
                        className="btn-assign"
                        onClick={() => handleAssign(patient)}
                      >
                        Assign Doctor
                      </button>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(patient)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(patient.id)}
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showModal && (
        <PatientModal
          patient={editingPatient}
          onClose={handleModalClose}
        />
      )}

      {showAssignModal && selectedPatient && (
        <div className="modal-overlay" onClick={() => setShowAssignModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Assign Doctor to {selectedPatient.name}</h2>
              <button className="modal-close" onClick={() => setShowAssignModal(false)}>×</button>
            </div>
            <form onSubmit={handleAssignSubmit} className="modal-form">
              <div className="form-group">
                <label>Select Doctor *</label>
                <select
                  name="doctor_id"
                  required
                  className="form-select"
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
                  onClick={() => {
                    setShowAssignModal(false);
                    setSelectedPatient(null);
                  }}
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

export default Patients;

