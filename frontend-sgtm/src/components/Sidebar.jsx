import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

function Sidebar({ actif, variante, role = "chef" }) {
    const couleurSGTM = "#E79D24"; 
    const couleurIngenieur = "#E79D24";

    // État pour stocker le nombre de messages reçus non lus
    const [nbMessages, setNbMessages] = useState(0);

    // 1. Vérification dynamique : est-ce un chef ou un responsable ?
    const roleMinuscule = role.toLowerCase();
    const estChefOuResponsable = roleMinuscule.includes('chef') || roleMinuscule.includes('responsable');

    // 2. On adapte la couleur d'accentuation selon les droits
    const couleurActive = estChefOuResponsable ? couleurSGTM : couleurIngenieur;

    // 3. Formatage propre du métier pour le badge
    let texteRole = role.charAt(0).toUpperCase() + role.slice(1);
    if (roleMinuscule.includes('chef')) {
        texteRole = "Chef de Projet";
    } else if (roleMinuscule.includes('responsable')) {
        texteRole = "Responsable";
    }

    // 4. Appel API pour compter les messages NON LUS de l'utilisateur connecté
    const chargerNotifications = () => {
        const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM'));
        if (utilisateurConnecte && utilisateurConnecte.nom_complet) {
            const nomUtilisateur = utilisateurConnecte.nom_complet;

            axios.get('http://127.0.0.1:8000/messages')
                .then(reponse => {
                    // On ne compte que les messages non lus destinés à cet utilisateur (ou à Tous)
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

        // Écoute l'événement déclenché par la page de messagerie lors de la lecture d'un message
        window.addEventListener('messageLu', chargerNotifications);
        return () => window.removeEventListener('messageLu', chargerNotifications);
    }, []);

    return (
        <div className="d-flex flex-column flex-shrink-0 shadow-lg" style={{ width: '280px', backgroundColor: '#111827', zIndex: 1000 }}>
            
            {/* LOGO */}
            <div className="pt-5 pb-2 d-flex justify-content-center align-items-center">
                <img src="/logosgtm.png" alt="Logo SGTM" style={{ width: '140px', filter: 'drop-shadow(0px 0px 8px rgba(255, 255, 255, 0.8))' }} />
            </div>
            
            {/* BADGE TOTALEMENT DYNAMIQUE */}
            <div className="text-center mt-2 mb-4">
                <span className="badge rounded-pill px-4 py-2" style={{ 
                    backgroundColor: 'rgba(231, 157, 36, 0.15)',
                    color: couleurActive, 
                    border: `1px solid ${couleurActive}` 
                }}>
                    {texteRole}
                </span>
            </div>

            <ul className="nav nav-pills flex-column mb-auto mt-2 px-3 gap-2">
                
                {/* ========================================== */}
                {/* 👑 MENUS VISIBLES PAR CHEFS ET RESPONSABLES */}
                {/* ========================================== */}
                {estChefOuResponsable && (
                    <>
                        <li className="nav-item">
                            <Link to="/projets" className="nav-link text-white fw-semibold d-flex align-items-center" 
                                  style={{ backgroundColor: actif === 'projets' ? couleurSGTM : 'transparent', borderRadius: '8px' }}>
                                Portefeuille Projets
                            </Link>
                        </li>

                        {variante === "complet" && (
                            <>
                                <li className="nav-item">
                                    <Link to="/dashboard" className="nav-link text-white d-flex align-items-center" 
                                          style={{ backgroundColor: actif === 'documents' ? couleurSGTM : 'transparent', borderRadius: '8px', opacity: actif === 'documents' ? 1 : 0.8 }}>
                                        Tous les Documents
                                    </Link>
                                </li>
                                <li className="nav-item">
                                    <Link to="/assignations" className="nav-link text-white d-flex align-items-center" 
                                          style={{ backgroundColor: actif === 'assignations' ? couleurSGTM : 'transparent', borderRadius: '8px', opacity: actif === 'assignations' ? 1 : 0.7 }}>
                                        Assignations
                                    </Link>
                                </li>
                            </>
                        )}

                        <li className="nav-item mt-2">
                            <Link to="/alertes" className="nav-link text-white d-flex justify-content-between align-items-center" 
                                  style={{ backgroundColor: actif === 'alertes' ? couleurSGTM : 'transparent', borderRadius: '8px', opacity: actif === 'alertes' ? 1 : 0.7 }}>
                                <span>Urgences & Alertes</span>
                                {/* 👇 BADGE DE NOTIFICATION MIS À JOUR 👇 */}
                                {nbMessages > 0 && (
                                    <span className="badge bg-danger rounded-pill shadow-sm" style={{ fontSize: '0.75rem' }}>
                                        {nbMessages}
                                    </span>
                                )}
                            </Link>
                        </li>
                    </>
                )}

                {/* ========================================== */}
                {/* 💻 MENUS VISIBLES PAR TOUS LES AUTRES MEMBRES */}
                {/* ========================================== */}
                {!estChefOuResponsable && (
                    <>
                        <li className="nav-item">
                            <Link to="/mon-espace" className="nav-link text-white fw-semibold d-flex align-items-center" 
                                  style={{ backgroundColor: actif === 'mon-espace' ? couleurIngenieur : 'transparent', borderRadius: '8px' }}>
                                Mon Espace de Travail
                            </Link>
                        </li>
                        
                        <li className="nav-item mt-2">
                            <Link to="/alertes" className="nav-link text-white d-flex justify-content-between align-items-center" 
                                  style={{ backgroundColor: actif === 'alertes' ? couleurIngenieur : 'transparent', borderRadius: '8px', opacity: actif === 'alertes' ? 1 : 0.7 }}>
                                <span>Messagerie Interne</span>
                                {/* 👇 BADGE DE NOTIFICATION MIS À JOUR 👇 */}
                                {nbMessages > 0 && (
                                    <span className="badge bg-danger rounded-pill shadow-sm" style={{ fontSize: '0.75rem' }}>
                                        {nbMessages}
                                    </span>
                                )}
                            </Link>
                        </li>
                    </>
                )}
                
            </ul>
            
            <div className="px-4 pb-4">
                <Link 
                    to="/" 
                    className="text-white text-decoration-none" 
                    style={{ opacity: 0.5 }}
                    onClick={() => localStorage.removeItem('utilisateurSGTM')}
                >
                    Déconnexion
                </Link>
            </div>
        </div>
    );
}

export default Sidebar;