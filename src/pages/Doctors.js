import React, { useState, useEffect } from 'react';
import { doctorAPI, patientAPI, visitAPI } from '../services/api';
import DoctorModal from '../components/DoctorModal';
import './Doctors.css';

const Doctors = () => {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDoctor, setEditingDoctor] = useState(null);
  const [showPatientsModal, setShowPatientsModal] = useState(false);
  const [selectedDoctor, setSelectedDoctor] = useState(null);
  const [doctorPatients, setDoctorPatients] = useState([]);
  const [loadingPatients, setLoadingPatients] = useState(false);
  const [showVisitModal, setShowVisitModal] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState(null);
  const [visitForm, setVisitForm] = useState({
    scheduled_date: '',
    scheduled_time: '',
    notes: '',
  });
  const [locationFilter, setLocationFilter] = useState('All');
  const availableLocations = ['All', 'Delhi', 'Noida', 'Ghaziabad', 'Greater Noida'];


  const fetchDoctors = async () => {
    try {
      const locationParam = locationFilter !== 'All' ? locationFilter : null;
      const response = locationParam 
        ? await doctorAPI.getAll(locationParam)
        : await doctorAPI.getAll();
      setDoctors(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching doctors:', error);
      setLoading(false);
    }
  };
  
  useEffect(() => {
    fetchDoctors();
  }, [locationFilter]);

  const handleAdd = () => {
    setEditingDoctor(null);
    setShowModal(true);
  };

  const handleEdit = (doctor) => {
    setEditingDoctor(doctor);
    setShowModal(true);
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this doctor? All assignments will be removed.')) {
      try {
        await doctorAPI.delete(id);
        fetchDoctors();
      } catch (error) {
        alert('Error deleting doctor');
      }
    }
  };

  const handleModalClose = () => {
    setShowModal(false);
    setEditingDoctor(null);
    fetchDoctors();
  };

  const handleViewPatients = async (doctor) => {
    setSelectedDoctor(doctor);
    setShowPatientsModal(true);
    setLoadingPatients(true);
    try {
      const response = await patientAPI.getByDoctor(doctor.id);
      setDoctorPatients(response.data);
    } catch (error) {
      console.error('Error fetching doctor patients:', error);
      setDoctorPatients([]);
    } finally {
      setLoadingPatients(false);
    }
  };

  const handleScheduleVisit = (patient) => {
    setSelectedPatient(patient);
    setVisitForm({
      scheduled_date: '',
      scheduled_time: '',
      notes: '',
    });
    setShowVisitModal(true);
  };

  const handleVisitSubmit = async (e) => {
    e.preventDefault();
    if (!selectedPatient || !selectedDoctor) return;

    try {
      await visitAPI.create({
        patient_id: selectedPatient.id,
        doctor_id: selectedDoctor.id,
        scheduled_date: visitForm.scheduled_date,
        scheduled_time: visitForm.scheduled_time,
        notes: visitForm.notes || null,
      });
      alert('Visit scheduled successfully!');
      setShowVisitModal(false);
      setSelectedPatient(null);
      // Refresh patients list
      if (selectedDoctor) {
        handleViewPatients(selectedDoctor);
      }
    } catch (error) {
      alert('Error scheduling visit: ' + (error.response?.data?.detail || error.message));
      console.error(error);
    }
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
    return <div className="loading">Loading doctors...</div>;
  }

  return (
    <div className="doctors-page">
      <div className="page-header">
        <h1>Doctor Management</h1>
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
            + Add Doctor
          </button>
        </div>
      </div>

      {doctors.length === 0 ? (
        <div className="empty-state">
          <p>No doctors found. Add your first doctor!</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Email</th>
                <th>Qualifications</th>
                <th>Service Locations</th>
                <th>Address</th>
                <th>Degree PDF</th>
                <th>Patients Assigned</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {doctors.map((doctor) => (
                <tr key={doctor.id}>
                  <td><strong>{doctor.name}</strong></td>
                  <td>
                    {doctor.mobile ? (
                      <a href={`tel:${doctor.mobile}`} className="contact-link">
                        {doctor.mobile}
                      </a>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    {doctor.email ? (
                      <a href={`mailto:${doctor.email}`} className="contact-link">
                        {doctor.email}
                      </a>
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    {doctor.qualifications && doctor.qualifications.length > 0 ? (
                      <div className="qualifications-display">
                        {doctor.qualifications.map((qual, idx) => {
                          const qualText = typeof qual === 'string' 
                            ? qual 
                            : `${qual.degree_type} in ${qual.field} (${qual.college_name})`;
                          return (
                            <span key={idx} className="qual-badge" title={qualText}>
                              {typeof qual === 'string' ? qual : `${qual.degree_type} - ${qual.field}`}
                            </span>
                          );
                        })}
                      </div>
                    ) : doctor.education ? (
                      <span className="qual-badge">{doctor.education}</span>
                    ) : (
                      <span>-</span>
                    )}
                  </td>
                  <td>
                    {doctor.service_locations && doctor.service_locations.length > 0 ? (
                      <div className="locations-display">
                        {doctor.service_locations.map((loc, idx) => (
                          <span key={idx} className="location-badge">{loc}</span>
                        ))}
                      </div>
                    ) : doctor.location ? (
                      <span className="location-badge">{doctor.location}</span>
                    ) : (
                      <span>-</span>
                    )}
                  </td>
                  <td>
                    {doctor.address ? (
                      <span title={doctor.address}>{doctor.address.substring(0, 30)}...</span>
                    ) : (
                      <span className="no-address">-</span>
                    )}
                  </td>
                  <td>
                    {doctor.qualifications && doctor.qualifications.length > 0 ? (
                      <div className="pdf-links">
                        {doctor.qualifications.map((qual, idx) => {
                          const pdfPath = typeof qual === 'object' ? qual.degree_pdf_path : (idx === 0 ? doctor.degree_pdf_path : null);
                          return pdfPath ? (
                            <a 
                              key={idx}
                              href={`http://localhost:8000${pdfPath}`} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="pdf-link"
                            >
                              📄 {typeof qual === 'object' ? qual.field : 'View PDF'}
                            </a>
                          ) : null;
                        })}
                        {(!doctor.qualifications.some(q => (typeof q === 'object' ? q.degree_pdf_path : null))) && (
                          <span className="no-pdf">No PDF</span>
                        )}
                      </div>
                    ) : doctor.degree_pdf_path ? (
                      <a 
                        href={`http://localhost:8000${doctor.degree_pdf_path}`} 
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="pdf-link"
                      >
                        📄 View PDF
                      </a>
                    ) : (
                      <span className="no-pdf">No PDF</span>
                    )}
                  </td>
                  <td>
                    <span className="patient-count">{doctor.patient_count}</span>
                  </td>
                  <td>
                    <div className="action-buttons">
                      <button
                        className="btn-view"
                        onClick={() => handleViewPatients(doctor)}
                      >
                        View Patients
                      </button>
                      <button
                        className="btn-edit"
                        onClick={() => handleEdit(doctor)}
                      >
                        Edit
                      </button>
                      <button
                        className="btn-delete"
                        onClick={() => handleDelete(doctor.id)}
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
        <DoctorModal
          doctor={editingDoctor}
          onClose={handleModalClose}
        />
      )}

      {showPatientsModal && selectedDoctor && (
        <div className="modal-overlay" onClick={() => setShowPatientsModal(false)}>
          <div className="modal-content patients-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Patients Assigned to Dr. {selectedDoctor.name}</h2>
              <button className="modal-close" onClick={() => setShowPatientsModal(false)}>×</button>
            </div>
            <div className="modal-body">
              {loadingPatients ? (
                <div className="loading">Loading patients...</div>
              ) : doctorPatients.length === 0 ? (
                <div className="empty-state">
                  <p>No patients assigned to this doctor yet.</p>
                </div>
              ) : (
                <div className="patients-list">
                    <div className="table-container">
                      <table className="data-table">
                      <thead>
                        <tr>
                          <th>Name</th>
                          <th>Problem</th>
                          <th>Age</th>
                          <th>Package</th>
                          <th>Start Date</th>
                          <th>End Date</th>
                          <th>Status</th>
                          <th>Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {doctorPatients.map((patient) => (
                          <tr key={patient.id}>
                            <td><strong>{patient.name}</strong></td>
                            <td>{patient.problem}</td>
                            <td>{patient.age}</td>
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
                              <button
                                className="btn-schedule-visit"
                                onClick={() => handleScheduleVisit(patient)}
                                title="Schedule Visit"
                              >
                                Schedule Visit
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    </div>
                </div>
              )}
            </div>
            <div className="modal-actions">
              <button
                type="button"
                className="btn-cancel"
                onClick={() => setShowPatientsModal(false)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {showVisitModal && selectedPatient && selectedDoctor && (
        <div className="modal-overlay" onClick={() => setShowVisitModal(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h2>Schedule Visit</h2>
              <button className="modal-close" onClick={() => setShowVisitModal(false)}>×</button>
            </div>
            <form onSubmit={handleVisitSubmit} className="modal-form">
              <div className="form-group">
                <label>Patient</label>
                <input
                  type="text"
                  value={selectedPatient.name}
                  disabled
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Doctor</label>
                <input
                  type="text"
                  value={selectedDoctor.name}
                  disabled
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Visit Date *</label>
                <input
                  type="date"
                  value={visitForm.scheduled_date}
                  onChange={(e) => setVisitForm({...visitForm, scheduled_date: e.target.value})}
                  required
                  min={new Date().toISOString().split('T')[0]}
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Visit Time *</label>
                <input
                  type="time"
                  value={visitForm.scheduled_time}
                  onChange={(e) => setVisitForm({...visitForm, scheduled_time: e.target.value})}
                  required
                  className="form-input"
                />
              </div>
              <div className="form-group">
                <label>Notes (Optional)</label>
                <textarea
                  value={visitForm.notes}
                  onChange={(e) => setVisitForm({...visitForm, notes: e.target.value})}
                  placeholder="Add any notes about this visit..."
                  rows="3"
                  className="form-input"
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancel"
                  onClick={() => {
                    setShowVisitModal(false);
                    setSelectedPatient(null);
                  }}
                >
                  Cancel
                </button>
                <button type="submit" className="btn-submit">
                  Schedule Visit
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Doctors;

