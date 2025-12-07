import React, { useState, useEffect, useRef } from 'react';
import { patientAPI } from '../services/api';
import './Modal.css';

const PatientModal = ({ patient, onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    problem: '',
    age: '',
    mobile: '',
    email: '',
    service_location: 'Delhi',
    address: '',
    package: '1_day',
    package_start_date: '',
  });
  
  const availableLocations = ['Delhi', 'Noida', 'Ghaziabad', 'Greater Noida'];
  const [loading, setLoading] = useState(false);
  const addressInputRef = useRef(null);
  const autocompleteRef = useRef(null);

  // Initialize Google Places Autocomplete
  useEffect(() => {
    if (window.google && window.google.maps && addressInputRef.current) {
      const autocomplete = new window.google.maps.places.Autocomplete(
        addressInputRef.current,
        {
          types: ['address'],
          componentRestrictions: { country: ['in'] },
          fields: ['formatted_address', 'address_components', 'geometry'],
        }
      );

      autocompleteRef.current = autocomplete;

      // Handle place selection
      autocomplete.addListener('place_changed', () => {
        const place = autocomplete.getPlace();
        
        if (place.formatted_address) {
          setFormData(prev => ({
            ...prev,
            address: place.formatted_address
          }));

          // Extract city/area from address components
          if (place.address_components) {
            const cityComponent = place.address_components.find(
              component => 
                component.types.includes('locality') || 
                component.types.includes('administrative_area_level_2')
            );
            
            if (cityComponent) {
              const city = cityComponent.long_name;
              // Check if it matches our available locations
              const matchedLocation = availableLocations.find(
                loc => city.toLowerCase().includes(loc.toLowerCase()) || 
                       loc.toLowerCase().includes(city.toLowerCase())
              );
              
              if (matchedLocation) {
                setFormData(prev => ({
                  ...prev,
                  service_location: matchedLocation
                }));
              }
            }
          }
        }
      });
    }

    return () => {
      if (autocompleteRef.current) {
        window.google?.maps?.event?.clearInstanceListeners?.(autocompleteRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (patient) {
      setFormData({
        name: patient.name || '',
        problem: patient.problem || '',
        age: patient.age || '',
        mobile: patient.mobile || '',
        email: patient.email || '',
        service_location: patient.service_location || patient.location || 'Delhi',
        address: patient.address || '',
        package: patient.package || '1_day',
        package_start_date: patient.package_start_date || '',
      });
    } else {
      // Leave start date empty for new patient (optional)
      setFormData(prev => ({
        ...prev,
        package_start_date: ''
      }));
    }
  }, [patient]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;
    
    // Handle mobile number - only allow digits
    if (name === 'mobile') {
      processedValue = value.replace(/\D/g, '').slice(0, 10);
    } else if (name === 'age') {
      processedValue = parseInt(value) || '';
    } else {
      processedValue = value;
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (patient) {
        await patientAPI.update(patient.id, formData);
      } else {
        await patientAPI.create(formData);
      }
      onClose();
    } catch (error) {
      alert('Error saving patient');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>{patient ? 'Edit Patient' : 'Add New Patient'}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Patient Name *</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              placeholder="Enter patient name"
            />
          </div>
          <div className="form-group">
            <label>Problem/Condition *</label>
            <input
              type="text"
              name="problem"
              value={formData.problem}
              onChange={handleChange}
              required
              placeholder="Enter problem/condition"
            />
          </div>
          <div className="form-group">
            <label>Age *</label>
            <input
              type="number"
              name="age"
              value={formData.age}
              onChange={handleChange}
              required
              min="1"
              max="150"
              placeholder="Enter age"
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
              Patient's email address (optional)
            </small>
          </div>
          <div className="form-group">
            <label>Service Location *</label>
            <select
              name="service_location"
              value={formData.service_location}
              onChange={handleChange}
              required
            >
              {availableLocations.map(loc => (
                <option key={loc} value={loc}>{loc}</option>
              ))}
            </select>
            <small className="form-hint">
              Select the area where service will be provided
            </small>
          </div>
          <div className="form-group">
            <label>Detailed Address *</label>
            <input
              ref={addressInputRef}
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Start typing address... (Google Places Autocomplete)"
              required
              autoComplete="off"
            />
            <small className="form-hint">
              Start typing to search address using Google Places. Service location will be auto-detected.
            </small>
          </div>
          <div className="form-group">
            <label>Package *</label>
            <select
              name="package"
              value={formData.package}
              onChange={handleChange}
              required
            >
              <option value="1_day">1 Day</option>
              <option value="7_days">7 Days</option>
              <option value="15_days">15 Days</option>
              <option value="30_days">30 Days</option>
            </select>
          </div>
          <div className="form-group">
            <label>Package Start Date</label>
            <input
              type="date"
              name="package_start_date"
              value={formData.package_start_date}
              onChange={handleChange}
            />
            <small className="form-hint">
              When does the package start? (Optional - leave empty if not started yet)
            </small>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit" disabled={loading}>
              {loading ? 'Saving...' : patient ? 'Update' : 'Add Patient'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientModal;

