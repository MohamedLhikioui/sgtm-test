import React from 'react';
import { useNavigate } from 'react-router-dom';

function Navbar() {
    const navigate = useNavigate();
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "" };
    
    // Récupère les initiales (ex: "Hind Elmaymouni" -> "HE")
    const initiales = utilisateurConnecte.nom_complet
        .split(' ')
        .map(n => n[0])
        .join('')
        .toUpperCase();

    return (
        <div className="d-flex justify-content-end align-items-center px-5 py-3 bg-white border-bottom shadow-sm" style={{ height: '70px' }}>
            <div 
                className="d-flex align-items-center gap-3 cursor-pointer" 
                style={{ cursor: 'pointer' }}
                onClick={() => navigate('/profil')}
                title="Voir mon profil"
            >
                <div className="text-end">
                    <h6 className="fw-bold mb-0 text-dark">{utilisateurConnecte.nom_complet}</h6>
                    <small className="text-muted text-capitalize">{utilisateurConnecte.role}</small>
                </div>
                <div className="rounded-circle text-white d-flex align-items-center justify-content-center fw-bold shadow-sm" 
                     style={{ width: '42px', height: '42px', backgroundColor: '#E79D24', fontSize: '1rem' }}>
                    {initiales}
                </div>
            </div>
        </div>
    );
}

export default Navbar;