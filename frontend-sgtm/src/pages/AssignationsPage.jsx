import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

// ICONES SVG PROFESSIONNELLES
const IconWarningLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#f59e0b" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(245, 158, 11, 0.4))' }}><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>;
const IconTrashLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#ef4444" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(239, 68, 68, 0.4))' }}><path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5ZM11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H2.506a.58.58 0 0 0-.01 0H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1h-.995a.59.59 0 0 0-.01 0H11Zm1.814 1-1.071 13.313A1 1 0 0 1 10.749 15H5.251a1 1 0 0 1-.994-.92L3.186 3.5h9.628ZM8 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Zm-6 0a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z"/></svg>;
const IconSwapSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-primary" viewBox="0 0 16 16"><path fillRule="evenodd" d="M11.5 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 1 0 .708.708L11 2.707V14.5a.5.5 0 0 0 .5.5zm-7-14a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L4 13.293V1.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconTrashSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-danger" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;
const IconCheck = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/></svg>;
const IconCross = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>;
const IconClock = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-clock-history me-1" viewBox="0 0 16 16"><path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022l-.074.997zm2.004.45a7.003 7.003 0 0 0-.985-.299l.219-.976c.383.086.76.2 1.126.342l-.36.933zm1.37.71a7.01 7.01 0 0 0-.439-.27l.493-.87a8.025 8.025 0 0 1 .979.654l-.615.789a6.996 6.996 0 0 0-.418-.302zm1.834 1.79a6.99 6.99 0 0 0-.653-.796l.724-.69c.27.285.52.59.747.91l-.818.576zm.744 1.352a7.08 7.08 0 0 0-.214-.468l.893-.45a7.976 7.976 0 0 1 .45 1.088l-.95.313a7.023 7.023 0 0 0-.179-.483zm.53 2.507a6.991 6.991 0 0 0-.1-1.025l.985-.17c.067.386.106.778.116 1.17l-1 .025zm-.131 1.538c.033-.17.06-.339.081-.51l.993.123a7.957 7.957 0 0 1-.23 1.155l-.964-.267c.046-.165.086-.332.12-.501zm-.952 2.379c.184-.29.346-.594.486-.908l.914.405c-.16.36-.345.706-.555 1.038l-.845-.535zm-.964 1.205c.122-.122.239-.248.35-.378l.758.653a8.073 8.073 0 0 1-.401.432l-.707-.707z"/><path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0v1z"/><path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconAssignDate = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-check me-1" viewBox="0 0 16 16"><path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;

// FONCTIONS DE FORMATAGE
const getStatutStyle = (statut) => {
    switch (statut) {
        case "À faire": return { backgroundColor: '#fff1f2', color: '#be123c', border: '1px solid #ffe4e6' };
        case "En cours d'étude": return { backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe' };
        case "Terminé": return { backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #dcfce3' };
        default: return { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0' };
    }
};

const getCategorieStyle = () => {
    return { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontWeight: '600' };
};

const formaterDateLimite = (dateStr) => {
    if (!dateStr) return "";
    const parts = dateStr.split('-');
    if (parts.length === 3) return `${parts[2]}/${parts[1]}/${parts[0]}`;
    return dateStr;
};

const formaterDateAssignation = (dateStr) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return d.toLocaleDateString('fr-FR');
};

const getNomAffichage = (doc) => {
    if (!doc) return "";
    if (doc.titre_doc && doc.titre_doc !== "N/A" && doc.titre_doc !== "Sans titre") {
        return `${doc.titre_doc} (${doc.numero_doc})`;
    }
    return doc.numero_doc;
};

function AssignationsPage() {
    const couleurSGTM = "#E79D24"; 
    
    // GESTION DU ROLE UTILISATEUR
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const roleDynamique = utilisateurConnecte.role ? utilisateurConnecte.role.toLowerCase() : "";

    // ETATS PRINCIPAUX
    const [documents, setDocuments] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [actionConfirm, setActionConfirm] = useState(null);

    // ETATS POUR LES FILTRES
    const [termeRecherche, setTermeRecherche] = useState("");
    const [assigneFiltre, setAssigneFiltre] = useState("Tous");
    const [statutFiltre, setStatutFiltre] = useState("Tous");

    const projetActif = localStorage.getItem('projetActifSGTM') || "";

    // CHARGEMENT DES DONNEES
    const fetchData = async () => {
        setChargement(true);
        try {
            const urlAPI = projetActif 
                ? `http://127.0.0.1:8000/projets/${projetActif}/documents` 
                : `http://127.0.0.1:8000/documents`;

            const [reponseDocs, reponseEquipe] = await Promise.all([
                axios.get(urlAPI),
                axios.get('http://127.0.0.1:8000/equipe')
            ]);
            
            const docsFiltresEtTries = reponseDocs.data
                .filter(doc => doc.assigne_a && doc.assigne_a !== "" && doc.assigne_a !== "Non assigné")
                .sort((a, b) => {
                    const nomA = (a.numero_doc || a.titre_doc || "").toLowerCase();
                    const nomB = (b.numero_doc || b.titre_doc || "").toLowerCase();
                    return nomA.localeCompare(nomB);
                });
            
            setDocuments(docsFiltresEtTries);
            setEquipe(reponseEquipe.data);
            setChargement(false);
        } catch (erreur) {
            console.error("Erreur API :", erreur);
            setChargement(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    // GESTION DES REASSIGNATIONS
    // Cette fonction intercepte le changement dans le menu deroulant.
    const handleSelectChange = (e, doc) => {
        const nouveauMembre = e.target.value;
        const ancienMembre = doc.assigne_a;

        if (ancienMembre && ancienMembre !== "Non assigné" && ancienMembre !== nouveauMembre) {
            const type = nouveauMembre === "" ? 'retirer' : 'modifier';
            setActionConfirm({ doc, nouveauMembre, ancienMembre, type });
            setShowConfirmModal(true); 
        } else {
            executerAssignation(doc.id, nouveauMembre);
        }
    };

    const executerAssignation = async (docId, nomMembre) => {
        try {
            await axios.put(`http://127.0.0.1:8000/documents/${docId}/assigner`, {
                nom_assigne: nomMembre || ""
            });
            fetchData();
            setShowConfirmModal(false);
        } catch (erreur) {
            alert("Erreur lors de la modification de l'assignation.");
            console.error(erreur);
        }
    };

    const validerConfirmation = () => {
        if (actionConfirm) {
            executerAssignation(actionConfirm.doc.id, actionConfirm.nouveauMembre);
        }
    };

    const annulerAssignation = () => {
        setShowConfirmModal(false);
        fetchData(); 
    };

    // APPLICATION DES FILTRES SUR LA LISTE DES DOCUMENTS
    const membresUniques = [...new Set(documents.map(doc => doc.assigne_a).filter(Boolean))];
    const statutsUniques = ["À faire", "En cours d'étude", "Terminé"];

    const documentsFiltres = documents.filter(doc => {
        const correspondRecherche = (doc.numero_doc && doc.numero_doc.toLowerCase().includes(termeRecherche.toLowerCase())) || 
                                    (doc.titre_doc && doc.titre_doc.toLowerCase().includes(termeRecherche.toLowerCase()));
        const correspondAssigne = assigneFiltre === "Tous" || doc.assigne_a === assigneFiltre;
        const correspondStatut = statutFiltre === "Tous" || doc.statut_interne === statutFiltre;

        return correspondRecherche && correspondAssigne && correspondStatut;
    });

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            <Sidebar actif="assignations" variante="complet" role={roleDynamique} />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                <Navbar />
                
                <div className="p-5 overflow-auto flex-grow-1">
                    
                    <div className="d-flex align-items-center gap-3 mb-5">
                        <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                <path d="M14.5 3a.5.5 0 0 1 .5.5v9a.5.5 0 0 1-.5.5h-13a.5.5 0 0 1-.5-.5v-9a.5.5 0 0 1 .5-.5h13zm-13-1A1.5 1.5 0 0 0 0 3.5v9A1.5 1.5 0 0 0 1.5 14h13a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 14.5 2h-13z"/>
                                <path d="M7 5.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 1 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0zM7 9.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5zm-1.496-.854a.5.5 0 0 1 0 .708l-1.5 1.5a.5.5 0 0 1-.708 0l-.5-.5a.5.5 0 0 1 .708-.708l.146.147 1.146-1.147a.5.5 0 0 1 .708 0z"/>
                            </svg>
                        </div>
                        <div>
                            <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>
                                {projetActif ? `Suivi des Assignations : ${projetActif}` : "Suivi Global des Assignations"}
                            </h2>
                            <p className="text-muted mb-0">Consultez et gérez les documents actuellement distribués à votre équipe.</p>
                        </div>
                    </div>

                    {chargement ? (
                        <div className="text-center mt-5"><div className="spinner-border" style={{ color: couleurSGTM }}></div></div>
                    ) : (
                        <div className="card shadow-sm p-4 border-0" style={{ borderTop: `4px solid ${couleurSGTM}`, borderRadius: '12px' }}>
                            <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                                <h5 className="mb-0 fw-bold d-flex align-items-center gap-2" style={{ color: '#2c3e50' }}>
                                    Documents assignés
                                    <span className="badge rounded-pill" style={{ backgroundColor: '#fef3c7', color: '#b45309', fontSize: '0.8rem' }}>
                                        {documentsFiltres.length}
                                    </span>
                                </h5>

                                {/* BARRE DE RECHERCHE ET FILTRES */}
                                <div className="d-flex align-items-center gap-3 flex-wrap">
                                    <div className="input-group shadow-sm" style={{ width: '280px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff', border: '1px solid #cbd5e1' }}>
                                        <span className="input-group-text bg-transparent border-0 ps-3">
                                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#64748b" viewBox="0 0 16 16"><path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/></svg>
                                        </span>
                                        <input type="text" className="form-control border-0 shadow-none bg-transparent py-2" placeholder="Numéro ou Titre..." value={termeRecherche} onChange={(e) => setTermeRecherche(e.target.value)} style={{ fontSize: '0.9rem' }} />
                                    </div>
                                    <select className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" style={{ width: '160px', borderRadius: '6px' }} value={assigneFiltre} onChange={(e) => setAssigneFiltre(e.target.value)}>
                                        <option value="Tous">Tous les membres</option>
                                        {membresUniques.map((m, i) => <option key={i} value={m}>{m}</option>)}
                                    </select>
                                    <select className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" style={{ width: '140px', borderRadius: '6px' }} value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)}>
                                        <option value="Tous">Tous les statuts</option>
                                        {statutsUniques.map((s, i) => <option key={i} value={s}>{s}</option>)}
                                    </select>
                                </div>
                            </div>
                            
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    <thead>
                                        <tr style={{ borderBottom: `2px solid ${couleurSGTM}` }}>
                                            <th className="small text-uppercase fw-bold py-3 px-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopLeftRadius: '8px', width: '60px' }}>ID</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', minWidth: '180px' }}>Numéro doc</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', minWidth: '220px' }}>Titre du Document</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Catégorie</th> 
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Version</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Statut</th>
                                            <th className="small text-uppercase fw-bold py-3 px-4 text-center" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopRightRadius: '8px', width: '250px' }}>Assignation & Échéance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documentsFiltres.length > 0 ? (
                                            documentsFiltres.map((doc, index) => (
                                                <tr key={doc.id} style={{ transition: 'all 0.2s', borderBottom: '1px solid #f1f5f9' }}
                                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fafafa'}
                                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    <td className="fw-bold px-3" style={{ color: couleurSGTM }}>#{index + 1}</td>
                                                    <td className="fw-bold" style={{ color: '#1e293b', fontSize: '0.85rem' }}>{doc.numero_doc || "--"}</td>
                                                    <td className="text-muted small fw-medium">{doc.titre_doc || "Sans titre"}</td>
                                                    <td>
                                                        <span className="badge rounded-pill" style={{ ...getCategorieStyle(), padding: '0.45em 0.85em' }}>
                                                            {doc.categorie || "Non définie"}
                                                        </span>
                                                    </td>
                                                    <td>
                                                        <span className="badge bg-light text-dark border">v{doc.version || '1'}</span>
                                                    </td>
                                                    <td>
                                                        <span className="badge rounded-pill fw-bold" style={{ ...getStatutStyle(doc.statut_interne), padding: '0.5em 0.9em' }}>
                                                            {doc.statut_interne || 'À faire'}
                                                        </span>
                                                    </td>
                                                    <td className="px-4 text-center">
                                                        <select 
                                                            className="form-select form-select-sm fw-bold shadow-sm mb-1 mx-auto" 
                                                            style={{ 
                                                                borderColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#10b981' : '#f87171', 
                                                                color: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#065f46' : '#991b1b', 
                                                                fontSize: '0.8rem', width: '90%' 
                                                            }}
                                                            value={doc.assigne_a || ""}
                                                            onChange={(e) => handleSelectChange(e, doc)}
                                                        >
                                                            <option value="">-- Retirer l'assignation --</option>
                                                            {equipe.map((membre) => (
                                                                <option key={membre.id} value={membre.nom_complet}>
                                                                    {membre.nom_complet} {membre.role ? `(${membre.role.toUpperCase()})` : ''}
                                                                </option>
                                                            ))}
                                                        </select>

                                                        {/* AFFICHAGE DE L'ANCIEN ASSIGNE POUR LA TRACABILITE */}
                                                        {doc.ancien_assigne && doc.ancien_assigne !== "Non assigné" && (
                                                            <div className="text-muted fst-italic mt-1" style={{ fontSize: '0.70rem' }}>
                                                                (Précédemment : {doc.ancien_assigne})
                                                            </div>
                                                        )}

                                                        {doc.assigne_a && doc.assigne_a !== "Non assigné" && (
                                                            <div className="d-flex flex-column align-items-center justify-content-center mt-2 gap-1">
                                                                {doc.date_assignation && (
                                                                    <span className="text-secondary fw-medium d-flex align-items-center" style={{ fontSize: '0.65rem' }}>
                                                                        <IconAssignDate /> Assigné le : {formaterDateAssignation(doc.date_assignation)}
                                                                    </span>
                                                                )}
                                                                {doc.date_limite_interne && (
                                                                    <span className="text-danger fw-bold d-flex align-items-center" style={{ fontSize: '0.7rem' }}>
                                                                        <IconClock /> Échéance : {formaterDateLimite(doc.date_limite_interne)}
                                                                    </span>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="7" className="text-center text-muted py-5">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="#cbd5e1" className="mb-3" viewBox="0 0 16 16">
                                                        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM7 4a1 1 0 0 1 2 0v4.5a.5.5 0 0 1-.146.354l-2 2a.5.5 0 0 1-.708-.708L8 8.293V4z"/>
                                                    </svg>
                                                    <h5>Aucun document assigné ne correspond.</h5>
                                                    <p className="mb-0">Modifiez vos filtres ou effectuez une autre recherche.</p>
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL DE CONFIRMATION PROFESSIONNELLE */}
            {showConfirmModal && actionConfirm && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                                <h5 className="modal-title fw-bold d-flex align-items-center" style={{ color: '#1e293b' }}>
                                    {actionConfirm.type === 'retirer' ? (
                                        <><IconTrashSmall /> Retirer l'assignation</>
                                    ) : (
                                        <><IconSwapSmall /> Modification d'assignation</>
                                    )}
                                </h5>
                                <button type="button" className="btn-close shadow-none" onClick={annulerAssignation}></button>
                            </div>
                            <div className="modal-body p-4 text-center">
                                <div className="mb-3 d-flex justify-content-center">
                                    {actionConfirm.type === 'retirer' ? <IconTrashLarge /> : <IconWarningLarge />}
                                </div>
                                
                                <p className="fs-6 text-dark mb-2">
                                    Le document <strong className="text-primary">{getNomAffichage(actionConfirm.doc)}</strong> est déjà assigné à <strong>{actionConfirm.ancienMembre}</strong>.
                                </p>
                                
                                {actionConfirm.type === 'retirer' ? (
                                    <p className="text-muted mt-3">Êtes-vous sûr de vouloir le retirer et le laisser <strong>Non assigné</strong> ? L'utilisateur n'aura plus accès à cette tâche.</p>
                                ) : (
                                    <p className="text-muted mt-3">Voulez-vous vraiment retirer cette tâche à <span className="text-danger fw-bold">{actionConfirm.ancienMembre}</span> pour l'assigner à <span className="text-success fw-bold">{actionConfirm.nouveauMembre}</span> ?</p>
                                )}
                            </div>
                            <div className="modal-footer border-0 px-4 pb-4 d-flex justify-content-center gap-3">
                                <button type="button" className="btn btn-light fw-bold rounded-pill px-4 shadow-sm d-flex align-items-center" onClick={annulerAssignation}>
                                    <IconCross /> Annuler
                                </button>
                                <button type="button" className={`btn fw-bold rounded-pill px-4 shadow-sm text-white d-flex align-items-center ${actionConfirm.type === 'retirer' ? 'btn-danger' : 'bg-success'}`} onClick={validerConfirmation}>
                                    <IconCheck /> Confirmer
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AssignationsPage;