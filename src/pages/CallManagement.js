import React, { useState, useEffect } from 'react';
import { inquiryAPI } from '../services/api';
import './CallManagement.css';

const CallManagement = () => {
  const [allInquiries, setAllInquiries] = useState([]);
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCallNoteModal, setShowCallNoteModal] = useState(false);
  const [showConvertModal, setShowConvertModal] = useState(false);
  const [showViewNotesModal, setShowViewNotesModal] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [followUpDue, setFollowUpDue] = useState([]);

  const tabs = [
    { id: 'all', label: 'All Calls', icon: '📞', count: null },
    { id: 'new', label: 'New', icon: '🆕', count: null },
    { id: 'today_followup', label: 'Today Follow-up', icon: '📅', count: null },
    { id: 'converted', label: 'Converted', icon: '✅', count: null },
    { id: 'rejected', label: 'Rejected', icon: '❌', count: null },
  ];

  useEffect(() => {
    fetchAllData();
  }, []);

  useEffect(() => {
    filterInquiries();
  }, [activeTab, allInquiries]);

  const fetchAllData = async () => {
    try {
      const res = await inquiryAPI.getAll();
      setAllInquiries(res.data);
      setLoading(false);
      // Also fetch follow-up due for alert
      const followUpRes = await inquiryAPI.getFollowUpDue();
      setFollowUpDue(followUpRes.data);
    } catch (error) {
      console.error('Error fetching inquiries:', error);
      setLoading(false);
    }
  };

  const filterInquiries = () => {
    const today = new Date().toISOString().split('T')[0];
    let filtered = [];

    switch (activeTab) {
      case 'all':
        filtered = allInquiries;
        break;
      case 'new':
        filtered = allInquiries.filter(inq => inq.status === 'new');
        break;
      case 'today_followup':
        filtered = allInquiries.filter(inq => 
          inq.status === 'follow_up_scheduled' && 
          inq.next_call_date === today
        );
        break;
      case 'converted':
        filtered = allInquiries.filter(inq => inq.status === 'converted');
        break;
      case 'rejected':
        filtered = allInquiries.filter(inq => inq.status === 'rejected');
        break;
      default:
        filtered = allInquiries;
    }

    setInquiries(filtered);
  };

  const getTabCount = (tabId) => {
    const today = new Date().toISOString().split('T')[0];
    switch (tabId) {
      case 'all':
        return allInquiries.length;
      case 'new':
        return allInquiries.filter(inq => inq.status === 'new').length;
      case 'today_followup':
        return allInquiries.filter(inq => 
          inq.status === 'follow_up_scheduled' && 
          inq.next_call_date === today
        ).length;
      case 'converted':
        return allInquiries.filter(inq => inq.status === 'converted').length;
      case 'rejected':
        return allInquiries.filter(inq => inq.status === 'rejected').length;
      default:
        return 0;
    }
  };

  const handleAddInquiry = async (formData) => {
    try {
      await inquiryAPI.create(formData);
      setShowAddModal(false);
      fetchAllData();
    } catch (error) {
      alert('Error adding inquiry');
      console.error(error);
    }
  };

  const handleAddCallNote = async (noteData) => {
    try {
      await inquiryAPI.addCallNote(selectedInquiry.id, noteData);
      setShowCallNoteModal(false);
      setSelectedInquiry(null);
      fetchAllData();
    } catch (error) {
      alert('Error adding call note');
      console.error(error);
    }
  };

  const handleConvert = async (patientData) => {
    try {
      await inquiryAPI.convertToPatient(selectedInquiry.id, patientData);
      setShowConvertModal(false);
      setSelectedInquiry(null);
      fetchAllData();
      alert('Inquiry converted to patient successfully!');
    } catch (error) {
      alert('Error converting to patient');
      console.error(error);
    }
  };

  const handleReject = async (inquiry) => {
    if (window.confirm(`Are you sure you want to reject inquiry for ${inquiry.name}?`)) {
      try {
        await inquiryAPI.reject(inquiry.id);
        fetchAllData();
      } catch (error) {
        alert('Error rejecting inquiry');
      }
    }
  };

  const getStatusBadgeClass = (status) => {
    const classes = {
      'new': 'status-new',
      'follow_up_scheduled': 'status-scheduled',
      'converted': 'status-converted',
      'rejected': 'status-rejected',
    };
    return classes[status] || 'status-default';
  };

  const getStatusLabel = (status) => {
    const labels = {
      'new': 'New',
      'follow_up_scheduled': 'Follow-up Scheduled',
      'converted': 'Converted',
      'rejected': 'Rejected',
    };
    return labels[status] || status;
  };

  if (loading) {
    return <div className="loading">Loading inquiries...</div>;
  }

  return (
    <div className="call-management">
      <div className="page-header">
        <h1>Call Management</h1>
        <div className="header-actions">
          <button className="btn-primary" onClick={() => setShowAddModal(true)}>
            + Add Inquiry
          </button>
        </div>
      </div>

      <div className="call-tabs">
        {tabs.map(tab => {
          const count = getTabCount(tab.id);
          return (
            <button
              key={tab.id}
              className={`call-tab ${activeTab === tab.id ? 'active' : ''}`}
              onClick={() => setActiveTab(tab.id)}
            >
              <span className="tab-icon">{tab.icon}</span>
              <span className="tab-label">{tab.label}</span>
              {count > 0 && <span className="tab-count">{count}</span>}
            </button>
          );
        })}
      </div>

      {activeTab === 'today_followup' && followUpDue.length > 0 && (
        <div className="follow-up-alert">
          <div className="alert-header">
            <span className="alert-icon">🔔</span>
            <h3>Follow-up Due Today ({followUpDue.length})</h3>
          </div>
          <div className="alert-list">
            {followUpDue.map(inquiry => (
              <div key={inquiry.id} className="alert-item">
                <span><strong>{inquiry.name}</strong> - {inquiry.mobile}</span>
                <span>{inquiry.problem}</span>
                <button
                  className="btn-call-now"
                  onClick={() => {
                    setSelectedInquiry(inquiry);
                    setShowCallNoteModal(true);
                  }}
                >
                  Make Call
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {inquiries.length === 0 ? (
        <div className="empty-state">
          <p>No inquiries found. Add your first inquiry!</p>
        </div>
      ) : (
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Mobile</th>
                <th>Location</th>
                <th>Problem</th>
                <th>Status</th>
                <th>Follow-up</th>
                <th>Next Call Date</th>
                <th>Call Notes</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {inquiries.map((inquiry) => (
                <tr key={inquiry.id}>
                  <td><strong>{inquiry.name}</strong></td>
                  <td>
                    <a href={`tel:${inquiry.mobile}`} className="contact-link">
                      {inquiry.mobile}
                    </a>
                  </td>
                  <td>{inquiry.location}</td>
                  <td>{inquiry.problem}</td>
                  <td>
                    <span className={`status-badge ${getStatusBadgeClass(inquiry.status)}`}>
                      {getStatusLabel(inquiry.status)}
                    </span>
                  </td>
                  <td>
                    {inquiry.follow_up_number > 0 ? (
                      <span className="follow-up-badge">Follow-up #{inquiry.follow_up_number}</span>
                    ) : (
                      <span className="no-data">Initial</span>
                    )}
                  </td>
                  <td>
                    {inquiry.next_call_date ? (
                      new Date(inquiry.next_call_date).toLocaleDateString()
                    ) : (
                      <span className="no-data">-</span>
                    )}
                  </td>
                  <td>
                    {inquiry.call_notes && inquiry.call_notes.length > 0 ? (
                      <button
                        className="btn-view-notes"
                        onClick={() => {
                          setSelectedInquiry(inquiry);
                          setShowViewNotesModal(true);
                        }}
                        title="View Call Notes"
                      >
                        📋 {inquiry.call_notes.length} note(s)
                      </button>
                    ) : (
                      <span className="no-data">No notes</span>
                    )}
                  </td>
                  <td>
                    <div className="action-buttons">
                      {inquiry.status !== 'converted' && inquiry.status !== 'rejected' && (
                        <>
                          <button
                            className="btn-call"
                            onClick={() => {
                              setSelectedInquiry(inquiry);
                              setShowCallNoteModal(true);
                            }}
                            title="Add Call Note"
                          >
                            📞 Call
                          </button>
                          <button
                            className="btn-convert"
                            onClick={() => {
                              setSelectedInquiry(inquiry);
                              setShowConvertModal(true);
                            }}
                            title="Convert to Patient"
                          >
                            ✅ Convert
                          </button>
                        </>
                      )}
                      {inquiry.status !== 'converted' && (
                        <button
                          className="btn-reject"
                          onClick={() => handleReject(inquiry)}
                          title="Reject"
                        >
                          ❌ Reject
                        </button>
                      )}
                      {inquiry.status === 'converted' && inquiry.converted_patient_id && (
                        <a
                          href={`/patients`}
                          className="btn-view-patient"
                          title="View Patient"
                        >
                          👁️ View Patient
                        </a>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {showAddModal && (
        <AddInquiryModal
          onClose={() => setShowAddModal(false)}
          onSubmit={handleAddInquiry}
        />
      )}

      {showCallNoteModal && selectedInquiry && (
        <CallNoteModal
          inquiry={selectedInquiry}
          onClose={() => {
            setShowCallNoteModal(false);
            setSelectedInquiry(null);
          }}
          onSubmit={handleAddCallNote}
        />
      )}

      {showConvertModal && selectedInquiry && (
        <ConvertToPatientModal
          inquiry={selectedInquiry}
          onClose={() => {
            setShowConvertModal(false);
            setSelectedInquiry(null);
          }}
          onSubmit={handleConvert}
        />
      )}

      {showViewNotesModal && selectedInquiry && (
        <ViewCallNotesModal
          inquiry={selectedInquiry}
          onClose={() => {
            setShowViewNotesModal(false);
            setSelectedInquiry(null);
          }}
        />
      )}
    </div>
  );
};

// Add Inquiry Modal
const AddInquiryModal = ({ onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    location: '',
    problem: '',
    email: '',
    source: 'WhatsApp',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    let processedValue = value;
    
    if (name === 'mobile') {
      processedValue = value.replace(/\D/g, '').slice(0, 10);
    }
    
    setFormData(prev => ({
      ...prev,
      [name]: processedValue,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add New Inquiry</h2>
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
            <label>Mobile Number *</label>
            <input
              type="tel"
              name="mobile"
              value={formData.mobile}
              onChange={handleChange}
              required
              placeholder="Enter 10-digit mobile number"
              pattern="[0-9]{10}"
              maxLength="10"
            />
          </div>
          <div className="form-group">
            <label>Location *</label>
            <input
              type="text"
              name="location"
              value={formData.location}
              onChange={handleChange}
              required
              placeholder="Enter location"
            />
          </div>
          <div className="form-group">
            <label>Problem/Condition *</label>
            <textarea
              name="problem"
              value={formData.problem}
              onChange={handleChange}
              required
              placeholder="Enter problem/condition"
              rows="3"
            />
          </div>
          <div className="form-group">
            <label>Email (Optional)</label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              placeholder="Enter email address"
            />
          </div>
          <div className="form-group">
            <label>Source</label>
            <select
              name="source"
              value={formData.source}
              onChange={handleChange}
            >
              <option value="WhatsApp">WhatsApp</option>
              <option value="Website">Website</option>
              <option value="Phone">Phone</option>
              <option value="Referral">Referral</option>
              <option value="Other">Other</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Add Inquiry
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Call Note Modal
const CallNoteModal = ({ inquiry, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    date: new Date().toISOString().split('T')[0],
    time: new Date().toTimeString().slice(0, 5),
    caller_name: '',
    description: '',
    decision: '',
    schedule_next_call: false,
    next_call_date: '',
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!formData.caller_name.trim()) {
      alert('Please enter caller name');
      return;
    }
    if (!formData.description.trim()) {
      alert('Please enter call description');
      return;
    }
    
    const noteData = {
      date: formData.date,
      time: formData.time,
      caller_name: formData.caller_name,
      description: formData.description,
      decision: formData.decision || null,
      schedule_next_call: formData.schedule_next_call,
      next_call_date: formData.schedule_next_call ? formData.next_call_date : null,
    };
    
    onSubmit(noteData);
  };

  const maxFollowUps = 3;
  const canSchedule = inquiry.follow_up_number < maxFollowUps;

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Add Call Note - {inquiry.name}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
          <div className="form-group">
            <label>Call Date *</label>
            <input
              type="date"
              name="date"
              value={formData.date}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Call Time *</label>
            <input
              type="time"
              name="time"
              value={formData.time}
              onChange={handleChange}
              required
            />
          </div>
          <div className="form-group">
            <label>Caller Name *</label>
            <input
              type="text"
              name="caller_name"
              value={formData.caller_name}
              onChange={handleChange}
              required
              placeholder="Enter name of person making the call"
            />
          </div>
          <div className="form-group">
            <label>Call Description/Notes *</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              placeholder="Enter call details, patient response, etc."
              rows="5"
            />
          </div>
          <div className="form-group">
            <label>Patient Decision</label>
            <input
              type="text"
              name="decision"
              value={formData.decision}
              onChange={handleChange}
              placeholder="Patient's decision (e.g., 'Need time to think', 'Interested', etc.)"
            />
          </div>
          
          {canSchedule ? (
            <>
              <div className="form-group">
                <label className="checkbox-label">
                  <input
                    type="checkbox"
                    name="schedule_next_call"
                    checked={formData.schedule_next_call}
                    onChange={handleChange}
                  />
                  <span>Schedule Next Follow-up Call</span>
                </label>
              </div>
              {formData.schedule_next_call && (
                <div className="form-group">
                  <label>Next Call Date</label>
                  <input
                    type="date"
                    name="next_call_date"
                    value={formData.next_call_date}
                    onChange={handleChange}
                    min={formData.date}
                  />
                  <small className="form-hint">
                    {inquiry.follow_up_number === 0 && '1st follow-up: 3 days later'}
                    {inquiry.follow_up_number === 1 && '2nd follow-up: 7 days later'}
                    {inquiry.follow_up_number === 2 && '3rd follow-up: 7 days later'}
                  </small>
                </div>
              )}
            </>
          ) : (
            <div className="alert-warning">
              ⚠️ Maximum follow-ups reached. This inquiry will be marked as rejected if no decision is made.
            </div>
          )}

          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Save Call Note
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// Convert to Patient Modal
const ConvertToPatientModal = ({ inquiry, onClose, onSubmit }) => {
  const [formData, setFormData] = useState({
    age: '',
    service_location: 'Delhi',
    address: '',
    package: '1_day',
    package_start_date: '',
  });

  const availableLocations = ['Delhi', 'Noida', 'Ghaziabad', 'Greater Noida'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'age' ? parseInt(value) || '' : value,
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Convert to Patient - {inquiry.name}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <form onSubmit={handleSubmit} className="modal-form">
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
          </div>
          <div className="form-group">
            <label>Address</label>
            <input
              type="text"
              name="address"
              value={formData.address}
              onChange={handleChange}
              placeholder="Enter detailed address (optional)"
            />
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
              Optional - leave empty if not started yet
            </small>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn-cancel" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-submit">
              Convert to Patient
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

// View Call Notes Modal
const ViewCallNotesModal = ({ inquiry, onClose }) => {
  const callNotes = inquiry.call_notes || [];

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content call-notes-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <h2>Call Notes - {inquiry.name}</h2>
          <button className="modal-close" onClick={onClose}>×</button>
        </div>
        <div className="call-notes-content">
          {callNotes.length === 0 ? (
            <div className="no-notes">
              <p>No call notes available</p>
            </div>
          ) : (
            <div className="notes-list">
              {callNotes.map((note, index) => (
                <div key={index} className="note-item">
                  <div className="note-header">
                    <div className="note-number">Call #{index + 1}</div>
                    <div className="note-date-time">
                      <span className="note-date">{new Date(note.date).toLocaleDateString()}</span>
                      <span className="note-time">{note.time}</span>
                    </div>
                  </div>
                  <div className="note-caller">
                    <strong>Caller:</strong> {note.caller_name || 'N/A'}
                  </div>
                  <div className="note-description">
                    <strong>Description:</strong>
                    <p>{note.description}</p>
                  </div>
                  {note.decision && (
                    <div className="note-decision">
                      <strong>Patient Decision:</strong>
                      <p>{note.decision}</p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
        <div className="modal-actions">
          <button type="button" className="btn-cancel" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default CallManagement;
