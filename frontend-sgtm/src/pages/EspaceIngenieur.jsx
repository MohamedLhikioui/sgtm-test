import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useSearchParams } from 'react-router-dom';

// FORMATAGE DES DATES
const formaterDate = (dateStr) => {
    if (!dateStr) return "";
    if (dateStr.includes('T')) {
        const d = new Date(dateStr);
        return d.toLocaleDateString('fr-FR');
    }
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
};

// ICONES SVG PROFESSIONNELLES
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-event me-1 text-muted" viewBox="0 0 16 16"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconClock = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-clock-history me-1 text-danger" viewBox="0 0 16 16"><path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022l-.074.997zm2.004.45a7.003 7.003 0 0 0-.985-.299l.219-.976c.383.086.76.2 1.126.342l-.36.933zm1.37.71a7.01 7.01 0 0 0-.439-.27l.493-.87a8.025 8.025 0 0 1 .979.654l-.615.789a6.996 6.996 0 0 0-.418-.302zm1.834 1.79a6.99 6.99 0 0 0-.653-.796l.724-.69c.27.285.52.59.747.91l-.818.576zm.744 1.352a7.08 7.08 0 0 0-.214-.468l.893-.45a7.976 7.976 0 0 1 .45 1.088l-.95.313a7.023 7.023 0 0 0-.179-.483zm.53 2.507a6.991 6.991 0 0 0-.1-1.025l.985-.17c.067.386.106.778.116 1.17l-1 .025zm-.131 1.538c.033-.17.06-.339.081-.51l.993.123a7.957 7.957 0 0 1-.23 1.155l-.964-.267c.046-.165.086-.332.12-.501zm-.952 2.379c.184-.29.346-.594.486-.908l.914.405c-.16.36-.345.706-.555 1.038l-.845-.535zm-.964 1.205c.122-.122.239-.248.35-.378l.758.653a8.073 8.073 0 0 1-.401.432l-.707-.707z"/><path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0v1z"/><path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/></svg>;

function EspaceIngenieur() {
    const [searchParams] = useSearchParams();
    const projetUrl = searchParams.get('projet') || localStorage.getItem('projetActifSGTM') || "Général";

    // IDENTIFICATION DE L'UTILISATEUR
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const nomIngenieur = utilisateurConnecte.nom_complet; 
    const roleDynamique = utilisateurConnecte.role;
    const couleurSGTM = "#E79D24"; 
    
    // ETATS DU COMPOSANT
    const [documents, setDocuments] = useState([]);
    const [chargement, setChargement] = useState(true);

    // SAUVEGARDE DU PROJET ACTIF
    useEffect(() => {
        if (projetUrl && projetUrl !== "Tous") {
            localStorage.setItem('projetActifSGTM', projetUrl);
        }
    }, [projetUrl]);

    // RECUPERATION DES DOCUMENTS ASSIGNES
    const fetchMesDocuments = () => {
        setChargement(true);
        axios.get('http://127.0.0.1:8000/documents')
            .then((reponse) => {
                const mesDocs = reponse.data.filter(doc => {
                    const estPourMoi = doc.assigne_a === nomIngenieur;
                    const nomProjetDoc = doc.projet_nom || doc.nom_projet || "";
                    const correspondProjet = nomProjetDoc.toLowerCase() === projetUrl.toLowerCase();
                    return estPourMoi && correspondProjet;
                });
                setDocuments(mesDocs);
                setChargement(false);
            })
            .catch((erreur) => {
                console.error("Erreur API :", erreur);
                setChargement(false);
            });
    };

    useEffect(() => {
        fetchMesDocuments();
    }, [projetUrl]);

    // MISE A JOUR DU STATUT INTERNE
    const changerStatut = async (idDocument, nouveauStatut) => {
        try {
            await axios.put(`http://127.0.0.1:8000/documents/${idDocument}/statut`, {
                statut_interne: nouveauStatut
            });
            fetchMesDocuments(); 
        } catch (erreur) {
            alert("Erreur lors de la mise à jour du statut.");
            console.error(erreur);
        }
    };

    // REPARTITION DES DOCUMENTS PAR COLONNE
    const docsAFaire = documents.filter(doc => doc.statut_interne === "À faire" || !doc.statut_interne);
    const docsEnCours = documents.filter(doc => doc.statut_interne === "En cours d'étude");
    const docsTermines = documents.filter(doc => doc.statut_interne === "Terminé");

    // COMPOSANT CARTE DOCUMENT
    const DocumentCard = ({ doc, accentColor, cardBg }) => {
        // LOGIQUE D'AFFICHAGE DU BADGE (NOUVEAU, REASSIGNE OU DEJA ASSIGNE)
        const estNouveau = !doc.revision || String(doc.revision).trim() === '0' || String(doc.revision).trim() === '';
        const aEteReassigne = doc.ancien_assigne && doc.ancien_assigne !== "Non assigné";

        return (
            <div className="card border-0 mb-3" style={{ 
                backgroundColor: cardBg, 
                borderLeft: `4px solid ${!estNouveau && (doc.statut_interne === "À faire" || !doc.statut_interne) ? '#ef4444' : accentColor}`, 
                borderRadius: '8px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)' 
            }}>
                <div className="card-body p-3">
                    
                    <h6 className="fw-bold mb-1" style={{ color: '#1e293b', fontSize: '1rem' }}>{doc.numero_doc || doc.titre_doc}</h6>
                    <p className="text-muted small mb-3 text-truncate" title={doc.titre_doc}>
                        {doc.titre_doc || "Sans titre"}
                    </p>

                    {/* BLOC DES DATES */}
                    <div className="p-2 mb-3 bg-white rounded shadow-sm border small d-flex flex-column gap-1">
                        {doc.date_assignation && (
                            <div className="text-muted d-flex align-items-center" style={{ fontSize: '0.75rem' }}>
                                <IconCalendar /> Assigné le : &nbsp;<strong>{formaterDate(doc.date_assignation)}</strong>
                            </div>
                        )}
                        {doc.date_limite_interne ? (
                            <div className="text-danger fw-bold d-flex align-items-center" style={{ fontSize: '0.75rem' }}>
                                <IconClock /> Date limite : &nbsp;{formaterDate(doc.date_limite_interne)}
                            </div>
                        ) : (
                            <div className="text-muted fst-italic d-flex align-items-center" style={{ fontSize: '0.75rem' }}>
                                <IconClock /> Aucune date limite définie
                            </div>
                        )}
                    </div>
                    
                    {/* AFFICHAGE DU BADGE DE CONTEXTE */}
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        {aEteReassigne ? (
                            <span className="badge shadow-sm" style={{ backgroundColor: '#fff7ed', color: '#b45309', border: '1px solid #fde68a', padding: '0.4em 0.6em' }}>
                                Déjà assigné à {doc.ancien_assigne}
                            </span>
                        ) : estNouveau ? (
                            <span className="badge shadow-sm" style={{ backgroundColor: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', padding: '0.4em 0.6em' }}>
                                Nouveau
                            </span>
                        ) : (
                            <span className="badge shadow-sm" style={{ backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '0.4em 0.6em' }}>
                                Déjà assigné
                            </span>
                        )}
                    </div>
                    
                    {/* BOUTONS D'ACTION SELON LE STATUT */}
                    <div>
                        {(doc.statut_interne === "À faire" || !doc.statut_interne) && (
                            <button className="btn btn-sm w-100 fw-semibold d-flex justify-content-center align-items-center gap-2 shadow-sm" 
                                    style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', color: '#475569', transition: 'all 0.2s' }}
                                    onClick={() => changerStatut(doc.id, "En cours d'étude")}>
                                Commencer l'étude ➔
                            </button>
                        )}
                        {doc.statut_interne === "En cours d'étude" && (
                            <button className="btn btn-sm w-100 fw-semibold d-flex justify-content-center align-items-center gap-2 shadow-sm" 
                                    style={{ backgroundColor: '#ffffff', border: '1px solid #bbf7d0', color: '#166534', transition: 'all 0.2s' }}
                                    onClick={() => changerStatut(doc.id, "Terminé")}>
                                Marquer Terminé ✓
                            </button>
                        )}
                        {doc.statut_interne === "Terminé" && (
                            <div className="d-flex align-items-center justify-content-center gap-2 text-muted small fw-medium py-1 bg-white shadow-sm" style={{ borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                En attente client
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            
            <Sidebar actif="mon-espace" role={roleDynamique} />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                
                <Navbar />
                
                <div className="p-4 overflow-auto flex-grow-1">
                    
                    <div className="d-flex justify-content-between align-items-center mb-5">
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16"><path d="M2 3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H2zm0 1h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1.5 2a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 1 0v-5a.5.5 0 0 0-.5-.5zm4 0a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 1 0v-3a.5.5 0 0 0-.5-.5zm4 0a.5.5 0 0 0-.5.5v4a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5z"/></svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>
                                    Espace de Travail : <span style={{ color: couleurSGTM }}>{projetUrl}</span>
                                </h2>
                                <p className="text-muted mb-0">Tâches assignées à <strong>{nomIngenieur}</strong> pour ce chantier.</p>
                            </div>
                        </div>
                    </div>

                    {chargement ? (
                        <div className="text-center mt-5"><div className="spinner-border text-secondary"></div></div>
                    ) : (
                        <div className="row h-100">
                            
                            {/* COLONNE 1 : A FAIRE */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#fff1f2', border: '1px solid #ffe4e6', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #fecdd3' }}>
                                        <h6 className="fw-bold mb-0 text-danger" style={{ fontSize: '0.85rem' }}>A FAIRE</h6>
                                        <span className="badge bg-danger rounded-pill">{docsAFaire.length}</span>
                                    </div>
                                    <div>{docsAFaire.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#ef4444" cardBg="#ffe4e6" />)}</div>
                                </div>
                            </div>

                            {/* COLONNE 2 : EN COURS */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #bfdbfe' }}>
                                        <h6 className="fw-bold mb-0 text-primary" style={{ fontSize: '0.85rem' }}>EN COURS</h6>
                                        <span className="badge bg-primary rounded-pill">{docsEnCours.length}</span>
                                    </div>
                                    <div>{docsEnCours.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#3b82f6" cardBg="#dbeafe" />)}</div>
                                </div>
                            </div>

                            {/* COLONNE 3 : TERMINE */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce3', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #bbf7d0' }}>
                                        <h6 className="fw-bold mb-0 text-success" style={{ fontSize: '0.85rem' }}>TERMINE</h6>
                                        <span className="badge bg-success rounded-pill">{docsTermines.length}</span>
                                    </div>
                                    <div>{docsTermines.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#10b981" cardBg="#dcfce3" />)}</div>
                                </div>
                            </div>

                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}

export default EspaceIngenieur;