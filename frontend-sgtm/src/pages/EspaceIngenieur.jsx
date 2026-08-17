import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

function EspaceIngenieur() {
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    
    const nomIngenieur = utilisateurConnecte.nom_complet; 
    const roleDynamique = utilisateurConnecte.role;
    const couleurSGTM = "#E79D24"; // Ajout de la couleur de la charte
    
    const [documents, setDocuments] = useState([]);
    const [chargement, setChargement] = useState(true);
    const [afficherAlerte, setAfficherAlerte] = useState(true);

    const [projetFiltre, setProjetFiltre] = useState("Tous");

    const fetchMesDocuments = () => {
        setChargement(true);
        axios.get('http://127.0.0.1:8000/documents')
            .then((reponse) => {
                const mesDocs = reponse.data.filter(doc => doc.assigne_a === nomIngenieur);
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
    }, []); // eslint-disable-line react-hooks/exhaustive-deps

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

    const projetsUniques = [...new Set(documents.map(doc => doc.projet_nom || doc.nom_projet).filter(Boolean))];

    const documentsFiltres = documents.filter(doc => {
        if (projetFiltre === "Tous") return true;
        return (doc.projet_nom === projetFiltre || doc.nom_projet === projetFiltre);
    });

    const docsAFaire = documentsFiltres.filter(doc => doc.statut_interne === "À faire" || !doc.statut_interne);
    const docsEnCours = documentsFiltres.filter(doc => doc.statut_interne === "En cours d'étude");
    const docsTermines = documentsFiltres.filter(doc => doc.statut_interne === "Terminé");

    const nouveauxDocs = docsAFaire.filter(doc => !doc.revision || String(doc.revision).trim() === '0' || String(doc.revision).trim() === '');
    const docsEnRevision = docsAFaire.filter(doc => doc.revision && String(doc.revision).trim() !== '0' && String(doc.revision).trim() !== '');

    const DocumentCard = ({ doc, accentColor, cardBg }) => {
        const estRevision = doc.revision && String(doc.revision).trim() !== '0' && String(doc.revision).trim() !== '';
        const nomDuProjet = doc.projet_nom || doc.nom_projet || "Général";

        return (
            <div className="card border-0 mb-3" style={{ 
                backgroundColor: cardBg, 
                borderLeft: `4px solid ${estRevision && (doc.statut_interne === "À faire" || !doc.statut_interne) ? '#ef4444' : accentColor}`, 
                borderRadius: '8px',
                boxShadow: '0 2px 5px rgba(0,0,0,0.05)' 
            }}>
                <div className="card-body p-3">
                    
                    <div className="d-flex align-items-center mb-2">
                        <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="#E79D24" className="me-2 flex-shrink-0" viewBox="0 0 16 16">
                            <path d="M9.828 3h3.982a2 2 0 0 1 1.992 2.181l-.637 7A2 2 0 0 1 13.174 14H2.825a2 2 0 0 1-1.991-1.819l-.637-7a1.99 1.99 0 0 1 .342-1.31L.5 3a2 2 0 0 1 2-2h3.672a2 2 0 0 1 1.414.586l.828.828A2 2 0 0 0 9.828 3zm-8.322.12C1.72 3.042 1.95 3 2.19 3h5.396l-.707-.707A1 1 0 0 0 6.172 2H2.5a1 1 0 0 0-1 .981l.006.139z"/>
                        </svg>
                        <span className="text-muted fw-bold text-uppercase text-truncate" style={{ fontSize: '0.65rem', letterSpacing: '0.5px' }}>
                            {nomDuProjet}
                        </span>
                    </div>

                    <h6 className="fw-bold mb-1" style={{ color: '#1e293b', fontSize: '1rem' }}>{doc.numero_doc || doc.titre_doc}</h6>
                    <p className="text-muted small mb-3 text-truncate" title={doc.titre_doc}>
                        {doc.titre_doc || "Sans titre"}
                    </p>
                    
                    <div className="d-flex justify-content-between align-items-center mb-3">
                        {estRevision ? (
                            <span className="badge shadow-sm" style={{ backgroundColor: '#fef2f2', color: '#ef4444', border: '1px solid #fecaca', padding: '0.4em 0.6em' }}>
                                🔴 Retour Client
                            </span>
                        ) : (
                            <span className="badge shadow-sm" style={{ backgroundColor: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', padding: '0.4em 0.6em' }}>
                                🔵 Nouveau
                            </span>
                        )}
                        
                        <div className="d-flex gap-1">
                            <span className="badge bg-white text-secondary border">v{doc.version || '1'}</span>
                            <span className={`badge bg-white ${estRevision ? 'text-danger' : 'text-secondary'}`} style={{ border: `1px solid ${estRevision ? '#fca5a5' : '#dee2e6'}` }}>
                                Rév: {doc.revision || '0'}
                            </span>
                        </div>
                    </div>
                    
                    <div>
                        {(doc.statut_interne === "À faire" || !doc.statut_interne) && (
                            <button className="btn btn-sm w-100 fw-semibold d-flex justify-content-center align-items-center gap-2 shadow-sm" 
                                    style={{ backgroundColor: '#ffffff', border: '1px solid #cbd5e1', color: '#475569', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#f1f5f9'; e.currentTarget.style.borderColor = '#94a3b8'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; e.currentTarget.style.borderColor = '#cbd5e1'; }}
                                    onClick={() => changerStatut(doc.id, "En cours d'étude")}>
                                Commencer l'étude
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                    <path fillRule="evenodd" d="M4 8a.5.5 0 0 1 .5-.5h5.793L8.146 5.354a.5.5 0 1 1 .708-.708l3 3a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708-.708L10.293 8.5H4.5A.5.5 0 0 1 4 8z"/>
                                </svg>
                            </button>
                        )}
                        {doc.statut_interne === "En cours d'étude" && (
                            <button className="btn btn-sm w-100 fw-semibold d-flex justify-content-center align-items-center gap-2 shadow-sm" 
                                    style={{ backgroundColor: '#ffffff', border: '1px solid #bbf7d0', color: '#166534', transition: 'all 0.2s' }}
                                    onMouseOver={(e) => { e.currentTarget.style.backgroundColor = '#dcfce3'; }}
                                    onMouseOut={(e) => { e.currentTarget.style.backgroundColor = '#ffffff'; }}
                                    onClick={() => changerStatut(doc.id, "Terminé")}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                                </svg>
                                Marquer Terminé
                            </button>
                        )}
                        {doc.statut_interne === "Terminé" && (
                            <div className="d-flex align-items-center justify-content-center gap-2 text-muted small fw-medium py-1 bg-white shadow-sm" style={{ borderRadius: '4px', border: '1px solid #e2e8f0' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M8 3.5a.5.5 0 0 0-1 0V9a.5.5 0 0 0 .252.434l3.5 2a.5.5 0 0 0 .496-.868L8 8.71z"/>
                                    <path d="M8 16A8 8 0 1 0 8 0a8 8 0 0 0 0 16zm7-8A7 7 0 1 1 1 8a7 7 0 0 1 14 0z"/>
                                </svg>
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
                    
                    {/* 👇 SECTION TITRE AMÉLIORÉE (Alignée avec tes autres pages) 👇 */}
                    <div className="d-flex justify-content-between align-items-center mb-5">
                        
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                {/* Icône de tableau de bord / Kanban adaptée au Workspace */}
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                    <path d="M2 3a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V5a2 2 0 0 0-2-2H2zm0 1h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1zm1.5 2a.5.5 0 0 0-.5.5v5a.5.5 0 0 0 1 0v-5a.5.5 0 0 0-.5-.5zm4 0a.5.5 0 0 0-.5.5v3a.5.5 0 0 0 1 0v-3a.5.5 0 0 0-.5-.5zm4 0a.5.5 0 0 0-.5.5v4a.5.5 0 0 0 1 0v-4a.5.5 0 0 0-.5-.5z"/>
                                </svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>Espace de Travail</h2>
                                <p className="text-muted mb-0">Bienvenue <strong>{nomIngenieur}</strong>. Gérez vos documents et priorités.</p>
                            </div>
                        </div>

                        <div className="d-flex align-items-center bg-white p-2 rounded shadow-sm border" style={{ minWidth: '250px' }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="#64748b" className="me-2 ms-1" viewBox="0 0 16 16">
                                <path d="M.5 3l.04.87a1.99 1.99 0 0 0-.342 1.311l.637 7A2 2 0 0 0 2.826 14H9v-1H2.826a1 1 0 0 1-.995-.91l-.637-7A1 1 0 0 1 2.19 4h11.62a1 1 0 0 1 .996 1.09L14.54 8h1.005l.256-2.819A2 2 0 0 0 13.81 3H9.828a2 2 0 0 1-1.414-.586l-.828-.828A2 2 0 0 0 6.172 1H2.5a2 2 0 0 0-2 2zm5.672-1a1 1 0 0 1 .707.293L7.586 3H2.19c-.24 0-.47.042-.683.12L1.5 2.98a1 1 0 0 1 1-.98h3.672z"/>
                                <path d="M13.5 9a.5.5 0 0 1 .5.5V11h1.5a.5.5 0 1 1 0 1H14v1.5a.5.5 0 1 1-1 0V12h-1.5a.5.5 0 0 1 0-1H13V9.5a.5.5 0 0 1 .5-.5z"/>
                            </svg>
                            <select 
                                className="form-select form-select-sm border-0 shadow-none fw-semibold" 
                                value={projetFiltre} 
                                onChange={(e) => setProjetFiltre(e.target.value)}
                                style={{ color: '#334155' ,backgroundcolor:"#E79D24"}}
                            >
                                <option value="Tous">Tous les projets</option>
                                {projetsUniques.map((nomProjet, index) => (
                                    <option key={index} value={nomProjet}>{nomProjet}</option>
                                ))}
                            </select>
                        </div>
                    </div>
                    {/* 👆 FIN DE LA SECTION TITRE 👆 */}

                    {!chargement && docsAFaire.length > 0 && afficherAlerte && (
                        <div className="alert fade show d-flex align-items-start mb-4" 
                             role="alert" 
                             style={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderLeft: '4px solid #E79D24', borderRadius: '8px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
                            <div className="me-3 mt-1" style={{ color: '#E79D24' }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 16 16">
                                    <path d="M8 16a2 2 0 0 0 2-2H6a2 2 0 0 0 2 2zM8 1.918l-.797.161A4.002 4.002 0 0 0 4 6c0 .628-.134 2.197-.459 3.742-.16.767-.376 1.566-.663 2.258h10.244c-.287-.692-.502-1.49-.663-2.258C12.134 8.197 12 6.628 12 6a4.002 4.002 0 0 0-3.203-3.92L8 1.917zM14.22 12c.223.447.481.801.78 1H1c.299-.199.557-.553.78-1C2.68 10.2 3 6.88 3 6c0-2.42 1.72-4.44 4.005-4.901a1 1 0 1 1 1.99 0A5.002 5.002 0 0 1 13 6c0 .88.32 4.2 1.22 6z"/>
                                </svg>
                            </div>
                            <div className="flex-grow-1">
                                <h6 className="fw-bold mb-2" style={{ color: '#1e293b' }}>Mise à jour de vos tâches ({docsAFaire.length})</h6>
                                
                                {nouveauxDocs.length > 0 && (
                                    <div className="mb-2">
                                        <div className="small fw-bold d-flex align-items-center mb-1" style={{ color: '#3b82f6' }}>
                                            <div style={{ width: '6px', height: '6px', backgroundColor: '#3b82f6', borderRadius: '50%', marginRight: '6px' }}></div>
                                            NOUVEAUX DOCUMENTS :
                                        </div>
                                        {nouveauxDocs.map(doc => (
                                            <div key={doc.id} className="small text-muted ms-3 mb-1">
                                                • <strong>{doc.numero_doc || doc.titre_doc}</strong> <span style={{color: '#94a3b8'}}>(Projet : {doc.projet_nom || doc.nom_projet || "Général"})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                                
                                {docsEnRevision.length > 0 && (
                                    <div>
                                        <div className="small fw-bold d-flex align-items-center mb-1" style={{ color: '#ef4444' }}>
                                            <div style={{ width: '6px', height: '6px', backgroundColor: '#ef4444', borderRadius: '50%', marginRight: '6px' }}></div>
                                            RETOURS CLIENTS À TRAITER :
                                        </div>
                                        {docsEnRevision.map(doc => (
                                            <div key={doc.id} className="small text-danger ms-3 mb-1">
                                                • <strong>{doc.numero_doc || doc.titre_doc}</strong> <span style={{opacity: 0.8}}>(Projet : {doc.projet_nom || doc.nom_projet || "Général"})</span>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                            <button type="button" className="btn-close shadow-none mt-1" onClick={() => setAfficherAlerte(false)}></button>
                        </div>
                    )}

                    {chargement ? (
                        <div className="text-center mt-5"><div className="spinner-border text-secondary"></div></div>
                    ) : (
                        <div className="row h-100">
                            
                            {/* COLONNE 1 : À FAIRE */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#fff1f2', border: '1px solid #ffe4e6', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #fecdd3' }}>
                                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#be123c', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#e11d48', borderRadius: '2px' }}></div>
                                            À FAIRE
                                        </h6>
                                        <span className="badge bg-danger rounded-pill shadow-sm">{docsAFaire.length}</span>
                                    </div>
                                    <div style={{ overflowY: 'auto', paddingRight: '4px' }}>
                                        {docsAFaire.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#ef4444" cardBg="#ffe4e6" />)}
                                    </div>
                                </div>
                            </div>

                            {/* COLONNE 2 : EN COURS */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#eff6ff', border: '1px solid #dbeafe', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #bfdbfe' }}>
                                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#1d4ed8', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#2563eb', borderRadius: '2px' }}></div>
                                            EN COURS
                                        </h6>
                                        <span className="badge bg-primary rounded-pill shadow-sm">{docsEnCours.length}</span>
                                    </div>
                                    <div style={{ overflowY: 'auto', paddingRight: '4px' }}>
                                        {docsEnCours.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#3b82f6" cardBg="#dbeafe" />)}
                                    </div>
                                </div>
                            </div>

                            {/* COLONNE 3 : TERMINÉ */}
                            <div className="col-md-4">
                                <div className="p-3 h-100 shadow-sm" style={{ backgroundColor: '#f0fdf4', border: '1px solid #dcfce3', borderRadius: '10px' }}>
                                    <div className="d-flex justify-content-between align-items-center mb-3 pb-2" style={{ borderBottom: '2px solid #bbf7d0' }}>
                                        <h6 className="fw-bold mb-0 d-flex align-items-center gap-2" style={{ color: '#15803d', fontSize: '0.85rem', letterSpacing: '0.5px' }}>
                                            <div style={{ width: '8px', height: '8px', backgroundColor: '#16a34a', borderRadius: '2px' }}></div>
                                            TERMINÉ
                                        </h6>
                                        <span className="badge bg-success rounded-pill shadow-sm">{docsTermines.length}</span>
                                    </div>
                                    <div style={{ overflowY: 'auto', paddingRight: '4px' }}>
                                        {docsTermines.map(doc => <DocumentCard key={doc.id} doc={doc} accentColor="#10b981" cardBg="#dcfce3" />)}
                                    </div>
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