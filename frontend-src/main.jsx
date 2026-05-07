import React from 'react';
import { createRoot } from 'react-dom/client';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import Subscription from './pages/dashboard/Subscription.jsx';
import ProducerVerification from './pages/dashboard/ProducerVerification.jsx';
import Consultations from './pages/dashboard/Consultations.jsx';
import AdminPanel from './pages/dashboard/admin/AdminPanel.jsx';
import './styles/subscription.css';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard/subscription" replace />} />
        <Route path="/dashboard/subscription" element={<Subscription />} />
        <Route path="/dashboard/producer-verification" element={<ProducerVerification />} />
        <Route path="/dashboard/consultations" element={<Consultations />} />
        <Route path="/dashboard/admin" element={<AdminPanel />} />
      </Routes>
    </BrowserRouter>
  );
}

createRoot(document.getElementById('root')).render(<App />);
