import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';

import LoginPage from './pages/LoginPage';
import ProjectsPage from './pages/ProjectsPage';
import DashboardPage from './pages/DashboardPage';
import AssignationsPage from './pages/AssignationsPage';
import EspaceIngenieur from './pages/EspaceIngenieur';
import ProfilPage from './pages/ProfilPage';
import AlertesPage from './pages/AlertsPage';
import RapportPage from './pages/RapportPage'; 

import RouteProtegee from './components/RouteProtegee';

function App() {
    return (
        <Router>
            <Routes>
                <Route path="/" element={<LoginPage />} />

                <Route path="/projets" element={<RouteProtegee><ProjectsPage /></RouteProtegee>} />
                <Route path="/dashboard" element={<RouteProtegee><DashboardPage /></RouteProtegee>} />
                <Route path="/assignations" element={<RouteProtegee><AssignationsPage /></RouteProtegee>} />
                <Route path="/mon-espace" element={<RouteProtegee><EspaceIngenieur /></RouteProtegee>} />
                <Route path="/profil" element={<RouteProtegee><ProfilPage /></RouteProtegee>} />
                <Route path="/alertes" element={<RouteProtegee><AlertesPage /></RouteProtegee>} />
                <Route path="/rapport" element={<RouteProtegee><RapportPage /></RouteProtegee>} />
            </Routes>
        </Router>
    );
}

export default App;