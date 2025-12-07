import React, { useState, useEffect } from 'react';
import { doctorAPI } from '../services/api';
import './Modal.css';

const DoctorModal = ({ doctor, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    password: '',
    address: '',
  });
  const [serviceLocations, setServiceLocations] = useState(['Delhi']);
  const availableLocations = ['Delhi', 'Noida', 'Ghaziabad', 'Greater Noida'];
  const [qualifications, setQualifications] = useState([
    {
      degree_type: 'Bachelor',
      field: '',
      college_name: '',
      passout_date: '',
      degree_pdf: null,
      degree_pdf_path: null
    }
  ]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (doctor) {
      setFormData({
        name: doctor.name || '',
        mobile: doctor.mobile || '',
        email: doctor.email || '',
        password: '', // Don't show existing password
        address: doctor.address || '',
      });
      
      // Handle service locations
      if (doctor.service_locations && doctor.service_locations.length > 0) {
        setServiceLocations(doctor.service_locations);
      } else if (doctor.location) {
        // Old format
        setServiceLocations([doctor.location]);
      }
      
      // Handle old format or new format
      if (doctor.qualifications && doctor.qualifications.length > 0) {
        if (typeof doctor.qualifications[0] === 'string') {
          // Old format - convert to new
          setQualifications([{
            degree_type: 'Bachelor',
            field: doctor.qualifications[0],
            college_name: '',
            passout_date: '',
            degree_pdf: null,
            degree_pdf_path: doctor.degree_pdf_path || null
          }]);
        } else {
          // New format
          setQualifications(doctor.qualifications.map(q => ({
            ...q,
            degree_pdf: null
          })));
        }
      }
    }
  }, [doctor]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleQualificationChange = (index, field, value) => {
    const updated = qualifications.map((qual, idx) => {
      if (idx === index) {
        return { ...qual, [field]: value };
      }
      return qual;
    });
    setQualifications(updated);
  };

  const handleFileChange = (index, file) => {
    if (file) {
      if (file.type !== 'application/pdf') {
        alert('Please upload only PDF files');
        return;
      }
      if (file.size > 5 * 1024 * 1024) {
        alert('File size should be less than 5MB');
        return;
      }
      
      const updated = qualifications.map((qual, idx) => {
        if (idx === index) {
          return { ...qual, degree_pdf: file };
        }
        return qual;
      });
      setQualifications(updated);
    }
  };

  const addQualification = () => {
    setQualifications([...qualifications, {
      degree_type: 'Bachelor',
      field: '',
      college_name: '',
      passout_date: '',
      degree_pdf: null,
      degree_pdf_path: null
    }]);
  };

  const removeQualification = (index) => {
    if (qualifications.length > 1) {
      setQualifications(qualifications.filter((_, idx) => idx !== index));
    } else {
      alert('At least one qualification is required');
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Validate service locations
    if (serviceLocations.length === 0) {
      alert('Please select at least one service location');
      return;
    }
    
    // Validate password for new doctor
    if (!doctor && (!formData.password || formData.password.trim().length < 4)) {
      alert('Please enter a password (minimum 4 characters) for new doctor');
      return;
    }
    
    // Validate qualifications
    for (let qual of qualifications) {
      if (!qual.field.trim() || !qual.college_name.trim() || !qual.passout_date.trim()) {
        alert('Please fill all fields for all qualifications');
        return;
      }
    }

    setLoading(true);

    try {
      const submitData = new FormData();
      submitData.append('name', formData.name);
      submitData.append('mobile', formData.mobile || '');
      submitData.append('email', formData.email || '');
      // Only append password if it's provided (for new doctor) or being updated
      if (formData.password && formData.password.trim()) {
        submitData.append('password', formData.password);
      }
      submitData.append('service_locations', JSON.stringify(serviceLocations));
      submitData.append('address', formData.address || '');
      
      // Prepare qualifications data (without files)
      const qualsData = qualifications.map(q => ({
        degree_type: q.degree_type,
        field: q.field,
        college_name: q.college_name,
        passout_date: q.passout_date,
        degree_pdf_path: q.degree_pdf_path // Keep existing PDF path if not updating
      }));
      submitData.append('qualifications', JSON.stringify(qualsData));
      
      // Add PDF files
      qualifications.forEach((qual, idx) => {
        if (qual.degree_pdf) {
          submitData.append(`degree_pdfs`, qual.degree_pdf);
        }
      });

      if (doctor) {
        await doctorAPI.update(doctor.id, submitData);
      } else {
        await doctorAPI.create(submitData);
      }
      onClose();
    } catch (error) {
      console.error('Full error:', error);
      const errorMsg = error.response?.data?.detail || error.response?.data?.message || error.message || 'Unknown error';
      alert('Error saving doctor: ' + errorMsg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content doctor-modal-large" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{doctor ? 'Edit Doctor' : 'Add New Doctor'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Doctor Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter doctor name"
            />
          </div>
          <div className="form-group">
            <label>Mobile Number</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              placeholder="Enter mobile number (e.g., 9876543210)"
              pattern="[0-9]{10}"
              maxLength="10"
            />
            <small className="form-hint">
              10-digit mobile number (optional)
            </small>
          </div>
          <div className="form-group">
            <label>Email Address</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email address (optional)"
            />
            <small className="form-hint">
              Doctor's email address (optional)
            </small>
          </div>
          
          <div className="form-group">
            <label>Password {doctor ? '(Leave blank to keep current)' : '*'}</label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              placeholder={doctor ? "Enter new password (optional)" : "Enter password for login"}
              required={!doctor}
            />
            <small className="form-hint">
              {doctor 
                ? "Leave blank to keep current password. Enter new password to change it."
                : "Password for doctor login (required for new doctors)"
              }
            </small>
          </div>

          <div className="qualifications-section">
            <div className="section-header">
              <label>Qualifications *</label>
              <button type="button" className="btn-add-qual" onClick={addQualification}>
                + Add Qualification
              </button>
            </div>

            {qualifications.map((qual, index) => (
              <div key={index} className="qualification-item">
                <div className="qual-header">
                  <strong>Qualification {index + 1}</strong>
                  {qualifications.length > 1 && (
                    <button type="button" className="btn-remove-qual" onClick={() => removeQualification(index)}>
                      Remove
                    </button>
                  )}
                </div>

                <div className="qual-fields">
                  <div className="form-group">
                    <label>Degree Type *</label>
                    <select
                      value={qual.degree_type}
                      onChange={(e) => handleQualificationChange(index, 'degree_type', e.target.value)}
                      required
                    >
                      <option value="Bachelor">Bachelor</option>
                      <option value="Master">Master</option>
                      <option value="PhD">PhD</option>
                      <option value="Diploma">Diploma</option>
                      <option value="Certificate">Certificate</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label>Field/Degree *</label>
                    <input
                      type="text"
                      value={qual.field}
                      onChange={(e) => handleQualificationChange(index, 'field', e.target.value)}
                      required
                      placeholder="e.g., MBBS, BPT, MPT, MD"
                    />
                  </div>

                  <div className="form-group">
                    <label>College/University Name *</label>
                    <input
                      type="text"
                      value={qual.college_name}
                      onChange={(e) => handleQualificationChange(index, 'college_name', e.target.value)}
                      required
                      placeholder="Enter college/university name"
                    />
                  </div>

                  <div className="form-group">
                    <label>Passout Date *</label>
                    <input
                      type="date"
                      value={qual.passout_date}
                      onChange={(e) => handleQualificationChange(index, 'passout_date', e.target.value)}
                      required
                    />
                  </div>

                  <div className="form-group">
                    <label>Degree Certificate PDF</label>
                    <input
                      type="file"
                      accept=".pdf"
                      onChange={(e) => handleFileChange(index, e.target.files[0])}
                    />
                    <small className="form-hint">
                      Upload degree certificate PDF (max 5MB)
                    </small>
                    {qual.degree_pdf && (
                      <div className="file-info">
                        Selected: {qual.degree_pdf.name} ({(qual.degree_pdf.size / 1024).toFixed(2)} KB)
                      </div>
                    )}
                    {qual.degree_pdf_path && !qual.degree_pdf && (
                      <div className="file-info">
                        Current: <a href={`http://localhost:8000${qual.degree_pdf_path}`} target="_blank" rel="noopener noreferrer">View PDF</a>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="form-group">
            <label>Service Locations *</label>
            <div className="location-checkboxes">
              {availableLocations.map(location => (
                <label key={location} className="checkbox-label">
                  <input
                    type="checkbox"
                    checked={serviceLocations.includes(location)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setServiceLocations([...serviceLocations, location]);
                      } else {
                        setServiceLocations(serviceLocations.filter(loc => loc !== location));
                      }
                    }}
                  />
                  <span>{location}</span>
                </label>
              ))}
            </div>
            <small className="form-hint">
              Select at least one service location
            </small>
          </div>

          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter doctor's address (optional)"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Saving...' : doctor ? 'Update' : 'Add Doctor'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default DoctorModal;
