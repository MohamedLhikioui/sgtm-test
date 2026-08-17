import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import DashboardPage from './pages/DashboardPage';
import AlertsPage from './pages/AlertsPage';
import AssignationsPage from './pages/AssignationsPage'; 
import EspaceIngenieur from './pages/EspaceIngenieur'; 
import ProfilPage from './pages/ProfilPage';
function App() {
  return (
    <Router>
      <Routes>
       
        <Route path="/" element={<LoginPage />} />
        
      
        <Route path="/projets" element={<ProjectsPage />} />

        <Route path="/mon-espace" element={<EspaceIngenieur />} />
        
     
        <Route path="/dashboard" element={<DashboardPage />} />
        
        
        <Route path="/alertes" element={<AlertsPage />} />

        
        <Route path="/assignations" element={<AssignationsPage />} />

        <Route path="/profil" element={<ProfilPage />} />
      </Routes>
    </Router>
  );
}

export default App;