import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import PDManagement from './pages/PDManagement';
import CallManagement from './pages/CallManagement';
import Patients from './pages/Patients';
import Doctors from './pages/Doctors';
import Assignments from './pages/Assignments';
import './App.css';

function App() {
  return (
    <Router>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/pd-management" element={<PDManagement />} />
          <Route path="/call-management" element={<CallManagement />} />
          {/* Keep old routes for backward compatibility */}
          <Route path="/patients" element={<Patients />} />
          <Route path="/doctors" element={<Doctors />} />
          <Route path="/assignments" element={<Assignments />} />
        </Routes>
      </Layout>
    </Router>
  );
}

export default App;

