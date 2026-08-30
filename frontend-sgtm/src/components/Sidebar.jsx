import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import axios from 'axios';

function Sidebar({ actif, variante, role = "chef" }) {
    const couleurSGTM = "#E79D24"; 
    const couleurStandard = "#E79D24";

    const [nbMessages, setNbMessages] = useState(0);
    const location = useLocation();

    const [isOuvert, setIsOuvert] = useState(() => {
        return localStorage.getItem('sidebarOuverteSGTM') !== 'false';
    });

    const roleMinuscule = role ? role.toLowerCase() : "ingenieur";
    
    const estVraiChef = roleMinuscule.includes('chef');
    const estResponsable = roleMinuscule.includes('responsable');
    const estChefOuResponsable = estVraiChef || estResponsable;

    const couleurActive = estChefOuResponsable ? couleurSGTM : couleurStandard;

    let texteRole = role.charAt(0).toUpperCase() + role.slice(1);
    if (estVraiChef) {
        texteRole = "Chef de Projet";
    }

    const urlParams = new URLSearchParams(location.search);
    const projetDansUrl = urlParams.get('projet');
    const projetMemoire = localStorage.getItem('projetActifSGTM');
    const projetActif = projetDansUrl || projetMemoire;

    const estDansUnProjet = location.pathname.includes('/mon-espace') || location.pathname.includes('/dashboard') || location.pathname.includes('/rapport') || location.pathname.includes('/assignations');

    const chargerNotifications = () => {
        const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM'));
        if (utilisateurConnecte && utilisateurConnecte.nom_complet) {
            const nomUtilisateur = utilisateurConnecte.nom_complet;

            axios.get('http://127.0.0.1:8000/messages')
                .then(reponse => {
                    const messagesNonLus = reponse.data.filter(
                        msg => (msg.destinataire === nomUtilisateur || msg.destinataire === "Tous") && msg.est_lu === false
                    );
                    setNbMessages(messagesNonLus.length);
                })
                .catch(erreur => console.error("Erreur de chargement des notifications :", erreur));
        }
    };

    useEffect(() => {
        chargerNotifications();
        window.addEventListener('messageLu', chargerNotifications);
        return () => window.removeEventListener('messageLu', chargerNotifications);
    }, []);

    useEffect(() => {
        localStorage.setItem('sidebarOuverteSGTM', isOuvert);
    }, [isOuvert]);

    return (
        <div style={{ position: 'relative', height: '100%', zIndex: 1000 }}>
            
            <button
                onClick={() => setIsOuvert(!isOuvert)}
                className="shadow-sm"
                style={{
                    position: 'absolute',
                    top: '25px',
                    left: isOuvert ? '280px' : '0px',
                    transition: 'left 0.3s ease',
                    width: '32px',
                    height: '36px',
                    backgroundColor: couleurActive,
                    color: 'white',
                    border: 'none',
                    borderRadius: '0 8px 8px 0',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    cursor: 'pointer',
                    zIndex: 1001
                }}
            >
                {isOuvert ? (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M11.354 1.646a.5.5 0 0 1 0 .708L5.707 8l5.647 5.646a.5.5 0 0 1-.708.708l-6-6a.5.5 0 0 1 0-.708l6-6a.5.5 0 0 1 .708 0z"/></svg>
                ) : (
                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path fillRule="evenodd" d="M4.646 1.646a.5.5 0 0 1 .708 0l6 6a.5.5 0 0 1 0 .708l-6 6a.5.5 0 0 1-.708-.708L10.293 8 4.646 2.354a.5.5 0 0 1 0-.708z"/></svg>
                )}
            </button>

            <div className="shadow-lg h-100" style={{ width: isOuvert ? '280px' : '0px', transition: 'width 0.3s ease', overflow: 'hidden', backgroundColor: '#111827' }}>
                <div className="d-flex flex-column flex-shrink-0 h-100" style={{ width: '280px' }}>
                    
                    <div className="pt-5 pb-2 d-flex justify-content-center align-items-center">
                        <img src="/logosgtm.png" alt="Logo SGTM" style={{ width: '140px', filter: 'drop-shadow(0px 0px 8px rgba(255, 255, 255, 0.8))' }} />
                    </div>
                    
                    <div className="text-center mt-2 mb-4">
                        <span className="badge rounded-pill px-4 py-2" style={{ backgroundColor: 'rgba(231, 157, 36, 0.15)', color: couleurActive, border: `1px solid ${couleurActive}` }}>
                            {texteRole}
                        </span>
                    </div>

                    <ul className="nav nav-pills flex-column mb-auto mt-2 px-3 gap-2">
                        
                        <li className="nav-item">
                            <Link to="/projets" className="nav-link text-white fw-semibold d-flex align-items-center" style={{ backgroundColor: actif === 'projets' ? (estVraiChef ? couleurSGTM : couleurStandard) : 'transparent', borderRadius: '8px' }}>
                                {estChefOuResponsable ? "Portefeuille Projets" : "Liste des Projets"}
                            </Link>
                        </li>

                        {estDansUnProjet && projetActif && (
                            <>
                                <li className="nav-item">
                                    <Link to={`/dashboard?projet=${projetActif}`} className="nav-link text-white d-flex align-items-center" style={{ backgroundColor: actif === 'documents' ? (estVraiChef ? couleurSGTM : couleurStandard) : 'transparent', borderRadius: '8px' }}>
                                        Dashboard Visuel
                                    </Link>
                                </li>
                                
                                {/* RAPPORT (CHEF ET RESPONSABLE) */}
                                {(estVraiChef || estResponsable) && (
                                    <li className="nav-item">
                                        <Link to={`/rapport?projet=${projetActif}`} className="nav-link text-white d-flex align-items-center" style={{ backgroundColor: actif === 'rapport' ? couleurSGTM : 'transparent', borderRadius: '8px' }}>
                                            Rapport & Assignations
                                        </Link>
                                    </li>
                                )}

                                {/* VUE DES TÂCHES SÉPARÉE SELON LE RÔLE */}
                                {estChefOuResponsable ? (
                                    <li className="nav-item">
                                        <Link to={`/assignations?projet=${projetActif}`} className="nav-link text-white fw-semibold d-flex align-items-center" style={{ backgroundColor: actif === 'assignations' ? couleurSGTM : 'transparent', borderRadius: '8px' }}>
                                            Assignations Globales
                                        </Link>
                                    </li>
                                ) : (
                                    <li className="nav-item">
                                        <Link to={`/mon-espace?projet=${projetActif}`} className="nav-link text-white fw-semibold d-flex align-items-center" style={{ backgroundColor: actif === 'mon-espace' ? couleurStandard : 'transparent', borderRadius: '8px' }}>
                                            Mon Espace de Travail
                                        </Link>
                                    </li>
                                )}
                            </>
                        )}

                        <li className="nav-item mt-2">
                            <Link to="/alertes" className="nav-link text-white d-flex justify-content-between align-items-center" style={{ backgroundColor: actif === 'alertes' ? (estVraiChef ? couleurSGTM : couleurStandard) : 'transparent', borderRadius: '8px' }}>
                                <span>Messagerie Interne</span>
                                {nbMessages > 0 && <span className="badge bg-danger rounded-pill shadow-sm">{nbMessages}</span>}
                            </Link>
                        </li>

                        <li className="nav-item mt-2 border-top pt-2" style={{ borderColor: 'rgba(255,255,255,0.1)' }}>
                            <Link to="/profil" className="nav-link text-white d-flex align-items-center gap-2" style={{ backgroundColor: actif === 'profil' ? (estVraiChef ? couleurSGTM : couleurStandard) : 'transparent', borderRadius: '8px' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1z"/></svg>
                                Annuaire & Profil
                            </Link>
                        </li>

                    </ul>
                    
                    <div className="px-4 pb-4">
                        <Link to="/" className="text-white text-decoration-none" style={{ opacity: 0.5 }} onClick={() => { localStorage.removeItem('utilisateurSGTM'); localStorage.removeItem('projetActifSGTM'); }}>Déconnexion</Link>
                    </div>

                </div>
            </div>
        </div>
    );
}

export default Sidebar;