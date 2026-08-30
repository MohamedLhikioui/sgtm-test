import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import { useSearchParams } from 'react-router-dom';

// FONCTIONS DE FORMATAGE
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
    if (doc.titre_doc && doc.titre_doc !== "N/A" && doc.titre_doc !== "Sans titre") return `${doc.titre_doc} (${doc.numero_doc})`;
    return doc.numero_doc;
};

// ICONES SVG PROFESSIONNELLES
const IconWarningLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#f59e0b" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(245, 158, 11, 0.4))' }}><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>;
const IconWarningSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="me-2 text-danger" viewBox="0 0 16 16"><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>;
const IconTrashLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#ef4444" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(239, 68, 68, 0.4))' }}><path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5ZM11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H2.506a.58.58 0 0 0-.01 0H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1h-.995a.59.59 0 0 0-.01 0H11Zm1.814 1-1.071 13.313A1 1 0 0 1 10.749 15H5.251a1 1 0 0 1-.994-.92L3.186 3.5h9.628ZM8 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Zm-6 0a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z"/></svg>;
const IconSwapSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-primary" viewBox="0 0 16 16"><path fillRule="evenodd" d="M11.5 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 1 0 .708.708L11 2.707V14.5a.5.5 0 0 0 .5.5zm-7-14a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L4 13.293V1.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconTrashSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-danger" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;
const IconCheck = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/></svg>;
const IconCross = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>;
const IconClock = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-clock-history me-1" viewBox="0 0 16 16"><path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022l-.074.997zm2.004.45a7.003 7.003 0 0 0-.985-.299l.219-.976c.383.086.76.2 1.126.342l-.36.933zm1.37.71a7.01 7.01 0 0 0-.439-.27l.493-.87a8.025 8.025 0 0 1 .979.654l-.615.789a6.996 6.996 0 0 0-.418-.302zm1.834 1.79a6.99 6.99 0 0 0-.653-.796l.724-.69c.27.285.52.59.747.91l-.818.576zm.744 1.352a7.08 7.08 0 0 0-.214-.468l.893-.45a7.976 7.976 0 0 1 .45 1.088l-.95.313a7.023 7.023 0 0 0-.179-.483zm.53 2.507a6.991 6.991 0 0 0-.1-1.025l.985-.17c.067.386.106.778.116 1.17l-1 .025zm-.131 1.538c.033-.17.06-.339.081-.51l.993.123a7.957 7.957 0 0 1-.23 1.155l-.964-.267c.046-.165.086-.332.12-.501zm-.952 2.379c.184-.29.346-.594.486-.908l.914.405c-.16.36-.345.706-.555 1.038l-.845-.535zm-.964 1.205c.122-.122.239-.248.35-.378l.758.653a8.073 8.073 0 0 1-.401.432l-.707-.707z"/><path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0v1z"/><path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconCalendarLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" className="me-2 text-dark" viewBox="0 0 16 16"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconTools = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M.102 2.223A3.004 3.004 0 0 0 3.78 5.897l6.341 6.252A3.003 3.003 0 0 0 13 16a3 3 0 1 0-.851-5.878L5.897 3.813A3.004 3.004 0 0 0 2.223.102l.235.281a1.5 1.5 0 0 1-.395 2.184l-.403.284a1.5 1.5 0 0 1-2.185-.395z"/></svg>;
const IconAssignDate = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-check me-1" viewBox="0 0 16 16"><path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-event me-1" viewBox="0 0 16 16"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;

function RapportPage() {
    const couleurSGTM = "#E79D24";
    const [searchParams] = useSearchParams();
    const projetUrl = searchParams.get('projet') || localStorage.getItem('projetActifSGTM');

    // VERIFICATION DU ROLE UTILISATEUR
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const roleDynamique = utilisateurConnecte.role ? utilisateurConnecte.role.toLowerCase() : "";
    const estVraiChef = roleDynamique.includes('chef');
    
    // ETATS DU COMPOSANT
    const [documents, setDocuments] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);

    const [filtresColonnes, setFiltresColonnes] = useState({ statut_interne: "Tous" });
    const [showSyncModal, setShowSyncModal] = useState(false);
    const [fichierSync, setFichierSync] = useState(null);
    const [uploadEnCours, setUploadEnCours] = useState(false);

    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [actionConfirm, setActionConfirm] = useState(null);
    
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [docToAssign, setDocToAssign] = useState(null);
    const [assignForm, setAssignForm] = useState({ nom_assigne: "", date_limite_interne: "" });

    const dateAujourdhui = new Date().toISOString().split('T')[0];

    // CONFIGURATION DES COLONNES
    // isStickyLeft permet de figer la colonne Titre lors du defilement horizontal
    const colonnesExcel = [
        { key: 'numero_doc', label: 'No. de document', minWidth: '150px' },
        { key: 'revision', label: 'Révision', minWidth: '100px' },
        { key: 'version', label: 'Version', minWidth: '100px' },
        { key: 'titre_doc', label: 'Titre', minWidth: '350px', isStickyLeft: true },
        { key: 'type_document', label: 'Type', minWidth: '150px', isSelect: true },
        { key: 'statut_client', label: 'Statut', minWidth: '150px', isSelect: true },
        { key: 'statut_revision', label: 'Statut de la Révision', minWidth: '180px', isSelect: true },
        { key: 'sujet_revision', label: 'Sujet de révision', minWidth: '200px', isSelect: true },
        { key: 'discipline', label: 'Discipline', minWidth: '150px', isSelect: true },
        { key: 'cree_par', label: 'Créé Par', minWidth: '120px', isSelect: true },
        { key: 'sous_projet', label: 'Sous-projet', minWidth: '150px', isSelect: true }
    ];

    const fetchDocuments = () => {
        setChargement(true);
        const urlAPI = projetUrl ? `http://127.0.0.1:8000/projets/${projetUrl}/documents` : `http://127.0.0.1:8000/documents`;

        Promise.all([
            axios.get(urlAPI),
            axios.get('http://127.0.0.1:8000/equipe')
        ])
        .then(([reponseDocs, reponseEquipe]) => {
            const documentsDuRapport = reponseDocs.data.filter(doc => 
                doc.categorie === "Import_Annexe" || 
                (doc.type_document != null && doc.type_document !== "") || 
                (doc.statut_client != null && doc.statut_client !== "") ||
                (doc.discipline != null && doc.discipline !== "")
            );
            
            setDocuments(documentsDuRapport);
            setEquipe(reponseEquipe.data);
            setChargement(false);
        })
        .catch((erreur) => {
            console.error("Erreur :", erreur);
            setChargement(false);
        });
    };

    useEffect(() => {
        fetchDocuments();
    }, [projetUrl]);

    // GESTION DU FILTRAGE DES DONNEES
    const statutsUniques = ["À faire", "En cours d'étude", "Terminé"]; 
    const documentsFiltres = documents.filter(doc => {
        let correspond = true;
        for (const col of colonnesExcel) {
            const filtreVal = filtresColonnes[col.key]?.toLowerCase();
            if (filtreVal && !String(doc[col.key] || "").toLowerCase().includes(filtreVal)) {
                correspond = false;
                break;
            }
        }
        if (filtresColonnes['statut_interne'] && filtresColonnes['statut_interne'] !== "Tous") {
            if (doc.statut_interne !== filtresColonnes['statut_interne']) correspond = false;
        }
        if (filtresColonnes['assigne_a']) {
            if (!String(doc.assigne_a || "").toLowerCase().includes(filtresColonnes['assigne_a'].toLowerCase())) {
                correspond = false;
            }
        }
        return correspond;
    });

    const handleSynchronisation = async (e) => {
        e.preventDefault();
        if (!fichierSync) return alert("Veuillez sélectionner le rapport Excel.");
        
        const messageSecurite = `Êtes-vous absolument sûr que le fichier sélectionné appartient bien au projet "${projetUrl}" ?\n\nL'importation d'un rapport appartenant à un autre projet va créer des incohérences dans la base de données.`;
        if (!window.confirm(messageSecurite)) return;
        
        setUploadEnCours(true);
        const formData = new FormData();
        formData.append("nom_projet", projetUrl);
        formData.append("file", fichierSync);

        try {
            await axios.post('http://127.0.0.1:8000/sync-rapport/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert(`Rapport synchronisé avec succès pour le projet ${projetUrl}.`);
            setShowSyncModal(false);
            setFichierSync(null);
            fetchDocuments(); 
        } catch (erreur) {
            alert("Erreur lors de la synchronisation du rapport.");
        } finally {
            setUploadEnCours(false);
        }
    };

    // GESTION DES REASSIGNATIONS ET DU CALENDRIER
    const handleSelectChange = (e, doc) => {
        const nouveauMembre = e.target.value;
        const ancienMembre = doc.assigne_a;

        if (nouveauMembre === "") {
            setActionConfirm({ doc, nouveauMembre: "", ancienMembre, type: 'retirer' });
            setShowConfirmModal(true);
            return;
        }

        if (ancienMembre && ancienMembre !== "Non assigné" && ancienMembre !== nouveauMembre) {
            setActionConfirm({ doc, nouveauMembre, ancienMembre, type: 'modifier' });
            setShowConfirmModal(true); 
        } else {
            ouvrirCalendrier(doc, nouveauMembre);
        }
    };

    const ouvrirCalendrier = (doc, nom_assigne) => {
        setDocToAssign(doc);
        let datePropre = doc.date_limite_interne || "";
        if (datePropre.includes("0022") || datePropre.startsWith("00")) datePropre = ""; 
        setAssignForm({ nom_assigne, date_limite_interne: datePropre });
        setShowAssignModal(true);
    };

    const initierRetrait = () => {
        setActionConfirm({ doc: docToAssign, nouveauMembre: "", ancienMembre: docToAssign.assigne_a, type: 'retirer' });
        setShowConfirmModal(true);
        setShowAssignModal(false);
    };

    const validerConfirmationPro = async () => {
        setShowConfirmModal(false);

        if (actionConfirm.type === 'retirer') {
            try {
                await axios.put(`http://127.0.0.1:8000/documents/${actionConfirm.doc.id}/assigner`, { nom_assigne: "", date_limite_interne: null });
                fetchDocuments();
            } catch (err) { alert("Erreur lors de la désassignation."); }
        } else {
            ouvrirCalendrier(actionConfirm.doc, actionConfirm.nouveauMembre);
        }
    };

    const annulerAction = () => {
        setShowConfirmModal(false);
        setDocToAssign(null);
        fetchDocuments(); 
    };

    const submitAssignationCalendrier = async (e) => {
        e.preventDefault();
        if (assignForm.date_limite_interne < dateAujourdhui) {
            alert("Erreur : La date d'échéance ne peut pas être dans le passé.");
            return;
        }
        try {
            await axios.put(`http://127.0.0.1:8000/documents/${docToAssign.id}/assigner`, assignForm);
            setShowAssignModal(false);
            fetchDocuments();
        } catch (erreur) {
            alert("Erreur lors l'assignation.");
        }
    };

    const handleChangementFiltre = (key, valeur) => {
        setFiltresColonnes(prev => ({ ...prev, [key]: valeur }));
    };

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            <Sidebar actif="rapport" variante="complet" role={roleDynamique} />

            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                <Navbar />
                
                <div className="p-4 overflow-auto flex-grow-1">
                    
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16"><path fillRule="evenodd" d="M14 4.5V14a2 2 0 0 1-2 2h-1v-1h1a1 1 0 0 0 1-1V4.5h-2A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v9H2V2a2 2 0 0 1 2-2h5.5L14 4.5ZM1.928 15.849v-3.337h1.136v-.662H0v.662h1.134v3.337h.794ZM4.92 12.512h1.696v.67H5.163v1.165h1.223v.646H5.163v1.205h1.503v.653H4.126v-4.339h.794Zm3.518 4.339h-.73l-1.353-2.14v2.14h-.731v-4.339h.73l1.352 2.144V12.51h.733v4.34Z"/></svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b' }}>Rapport Excel & Assignations : {projetUrl}</h2>
                                <p className="text-muted mb-0"><strong>{documentsFiltres.length}</strong> ligne(s) affichée(s) selon vos filtres.</p>
                            </div>
                        </div>

                        {estVraiChef && (
                            <button className="btn fw-bold shadow-sm text-white d-flex align-items-center gap-2" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }} onClick={() => setShowSyncModal(true)}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/><path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/></svg>
                                Importer un Rapport Excel
                            </button>   
                        )}
                    </div>

                    <div className="card shadow-sm border-0" style={{ borderRadius: '10px', overflow: 'hidden' }}>
                        <div className="table-responsive" style={{ maxHeight: 'calc(100vh - 200px)', overflowX: 'auto', overflowY: 'auto' }}>
                            <table className="table table-hover table-bordered mb-0 align-middle" style={{ fontSize: '0.85rem' }}>
                                <thead className="table-light sticky-top" style={{ zIndex: 12 }}>
                                    <tr>
                                        {/* MODIFICATION DES EN-TETES POUR MATCHER LE THEME SGTM */}
                                        {colonnesExcel.map((col) => (
                                            <th key={col.key} className="p-2 align-top text-uppercase" 
                                                style={{ 
                                                    whiteSpace: 'nowrap', 
                                                    minWidth: col.minWidth, 
                                                    backgroundColor: '#fffaf3',
                                                    color: '#9a3412',
                                                    position: col.isStickyLeft ? 'sticky' : 'static',
                                                    left: col.isStickyLeft ? 0 : 'auto',
                                                    zIndex: col.isStickyLeft ? 10 : 2,
                                                    boxShadow: col.isStickyLeft ? '2px 0 5px rgba(0,0,0,0.1)' : 'none'
                                                }}>
                                                <div className="mb-2 fw-bold">{col.label}</div>
                                                {col.isSelect ? (
                                                    <select 
                                                        className="form-select form-select-sm border shadow-none bg-white text-muted" 
                                                        value={filtresColonnes[col.key] || ""}
                                                        onChange={(e) => handleChangementFiltre(col.key, e.target.value)}
                                                        style={{ fontSize: '0.75rem' }}
                                                    >
                                                        <option value="">Tous...</option>
                                                        {[...new Set(documents.map(doc => doc[col.key]).filter(val => val && String(val).trim() !== ""))].sort().map((optionVal, idx) => (
                                                            <option key={idx} value={optionVal}>{optionVal}</option>
                                                        ))}
                                                    </select>
                                                ) : (
                                                    <input 
                                                        type="text" 
                                                        className="form-control form-control-sm border shadow-none bg-white text-muted" 
                                                        placeholder="Filtrer..."
                                                        value={filtresColonnes[col.key] || ""}
                                                        onChange={(e) => handleChangementFiltre(col.key, e.target.value)}
                                                        style={{ fontSize: '0.75rem' }}
                                                    />
                                                )}
                                            </th>
                                        ))}
                                        
                                        <th className="p-2 align-top text-uppercase" style={{ borderLeft: '3px solid #dee2e6', whiteSpace: 'nowrap', minWidth: '150px', backgroundColor: '#fffaf3', color: '#9a3412' }}>
                                            <div className="mb-2 fw-bold text-center">Statut SGTM</div>
                                            <select 
                                                className="form-select form-select-sm border shadow-none bg-white text-muted" 
                                                value={filtresColonnes['statut_interne'] || "Tous"}
                                                onChange={(e) => handleChangementFiltre('statut_interne', e.target.value)}
                                                style={{ fontSize: '0.75rem' }}
                                            >
                                                <option value="Tous">Tous</option>
                                                {statutsUniques.map(s => <option key={s} value={s}>{s}</option>)}
                                            </select>
                                        </th>
                                        
                                        <th className="p-2 align-top text-center text-uppercase" style={{ minWidth: '220px', backgroundColor: '#fffaf3', color: '#b45309', whiteSpace: 'nowrap', position: 'sticky', right: 0, zIndex: 10, boxShadow: '-2px 0 5px rgba(0,0,0,0.1)' }}>
                                            <div className="fw-bold mb-2 mt-1 d-flex align-items-center justify-content-center">
                                                <IconTools /> ASSIGNATION INTERNE
                                            </div>
                                            <input 
                                                type="text" 
                                                className="form-control form-control-sm border shadow-none bg-white mx-auto text-muted" 
                                                placeholder="Filtrer ingénieur..."
                                                value={filtresColonnes['assigne_a'] || ""}
                                                onChange={(e) => handleChangementFiltre('assigne_a', e.target.value)}
                                                style={{ fontSize: '0.75rem', width: '90%' }}
                                            />
                                        </th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {chargement ? (
                                        <tr><td colSpan={colonnesExcel.length + 2} className="text-center py-5"><div className="spinner-border text-secondary"></div></td></tr>
                                    ) : documentsFiltres.length > 0 ? (
                                        documentsFiltres.map(doc => {
                                            const rowBgColor = (!doc.assigne_a || doc.assigne_a === "Non assigné") ? "#f8d7da" : "#ffffff";
                                            return (
                                                <tr key={doc.id} style={{ backgroundColor: rowBgColor }}>
                                                    
                                                    <td className="fw-bold text-dark text-nowrap">{doc.numero_doc || 'N/A'}</td>
                                                    <td className="text-center fw-semibold text-danger">{doc.revision || '0'}</td>
                                                    <td className="text-center fw-semibold">{doc.version || '1'}</td>
                                                    <td className="text-wrap fw-bold text-dark" style={{ minWidth: '350px', position: 'sticky', left: 0, backgroundColor: rowBgColor, zIndex: 3, boxShadow: '2px 0 5px rgba(0,0,0,0.1)' }}>
                                                        {doc.titre_doc || 'N/A'}
                                                    </td>
                                                    <td className="text-secondary text-nowrap">{doc.type_document || 'N/A'}</td>
                                                    <td className="text-muted"><span className="badge bg-secondary">{doc.statut_client || "N/A"}</span></td>
                                                    <td className="text-secondary text-nowrap">{doc.statut_revision || 'N/A'}</td>
                                                    <td className="text-secondary text-wrap" style={{ minWidth: '200px' }}>{doc.sujet_revision || 'N/A'}</td>
                                                    <td className="text-secondary text-nowrap">{doc.discipline || 'N/A'}</td>
                                                    <td className="text-secondary text-nowrap">{doc.cree_par || 'N/A'}</td>
                                                    <td className="text-secondary text-nowrap">{doc.sous_projet || doc.projet_nom || 'N/A'}</td>

                                                    <td className="text-center" style={{ borderLeft: '3px solid #dee2e6', whiteSpace: 'nowrap' }}>
                                                        <span className={`badge ${doc.statut_interne === 'Terminé' ? 'bg-success' : doc.statut_interne === "En cours d'étude" ? 'bg-primary' : 'bg-danger'}`}>
                                                            {doc.statut_interne || 'À faire'}
                                                        </span>
                                                    </td>
                                                    
                                                    <td style={{ position: 'sticky', right: 0, zIndex: 1, backgroundColor: '#f8f9fa', boxShadow: '-2px 0 5px rgba(0,0,0,0.05)' }}>
                                                        <select 
                                                            className="form-select form-select-sm fw-bold shadow-sm mb-1 mx-auto" 
                                                            style={{ borderColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#10b981' : '#f87171', color: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#065f46' : '#991b1b', fontSize: '0.8rem', width: '90%' }}
                                                            value={doc.assigne_a && doc.assigne_a !== "Non assigné" ? doc.assigne_a : ""}
                                                            onChange={(e) => handleSelectChange(e, doc)}
                                                        >
                                                            <option value="">-- Non assigné --</option>
                                                            {equipe.map(m => <option key={m.id} value={m.nom_complet}>{m.nom_complet} ({m.role.toUpperCase()})</option>)}
                                                        </select>
                                                        
                                                        {/* AFFICHAGE DE L'ANCIEN ASSIGNE POUR LA TRACABILITE */}
                                                        {doc.ancien_assigne && doc.ancien_assigne !== "Non assigné" && (
                                                            <div className="text-muted fst-italic mt-1 text-center" style={{ fontSize: '0.70rem' }}>
                                                                (Précédemment : {doc.ancien_assigne})
                                                            </div>
                                                        )}

                                                        {doc.assigne_a && doc.assigne_a !== "Non assigné" && (
                                                            <div className="d-flex flex-column align-items-center justify-content-center mt-2 gap-1">
                                                                {doc.date_assignation && <span className="text-secondary fw-medium d-flex align-items-center gap-2" style={{ fontSize: '0.65rem' }}><IconAssignDate /> Assigné le : {formaterDateAssignation(doc.date_assignation)}</span>}
                                                                {doc.date_limite_interne && <span className="text-danger fw-bold d-flex align-items-center gap-2" style={{ fontSize: '0.7rem' }}><IconClock /> Échéance : {formaterDateLimite(doc.date_limite_interne)}</span>}
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    ) : (
                                        <tr><td colSpan={colonnesExcel.length + 2} className="text-center text-muted py-5">Aucun document trouvé avec ces filtres.</td></tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL DE CONFIRMATION PROFESSIONNELLE */}
            {showConfirmModal && actionConfirm && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.6)', zIndex: 1060 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '15px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex justify-content-between align-items-center">
                                <h5 className="modal-title fw-bold d-flex align-items-center" style={{ color: '#1e293b' }}>{actionConfirm.type === 'retirer' ? <><IconTrashSmall /> Retirer l'assignation</> : <><IconSwapSmall /> Modification d'assignation</>}</h5>
                                <button type="button" className="btn-close shadow-none" onClick={annulerAction}></button>
                            </div>
                            <div className="modal-body p-4 text-center">
                                <div className="mb-3 d-flex justify-content-center">{actionConfirm.type === 'retirer' ? <IconTrashLarge /> : <IconWarningLarge />}</div>
                                <p className="fs-6 text-dark mb-2">Le document <strong className="text-primary">{getNomAffichage(actionConfirm.doc)}</strong> est déjà assigné à <strong>{actionConfirm.ancienMembre}</strong>.</p>
                                {actionConfirm.type === 'retirer' ? <p className="text-muted mt-3">Êtes-vous sûr de vouloir le retirer et le laisser <strong>Non assigné</strong> ? L'utilisateur n'aura plus accès à cette tâche.</p> : <p className="text-muted mt-3">Voulez-vous vraiment retirer cette tâche à <span className="text-danger fw-bold">{actionConfirm.ancienMembre}</span> pour l'assigner à <span className="text-success fw-bold">{actionConfirm.nouveauMembre}</span> ?</p>}
                            </div>
                            <div className="modal-footer border-0 px-4 pb-4 d-flex justify-content-center gap-3">
                                <button type="button" className="btn btn-light fw-bold rounded-pill px-4 shadow-sm d-flex align-items-center" onClick={annulerAction}><IconCross /> Annuler</button>
                                <button type="button" className={`btn fw-bold rounded-pill px-4 shadow-sm text-white d-flex align-items-center ${actionConfirm.type === 'retirer' ? 'btn-danger' : 'bg-success'}`} onClick={validerConfirmationPro}><IconCheck /> Confirmer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL D'ASSIGNATION */}
            {showAssignModal && docToAssign && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex align-items-center gap-2">
                                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2"><IconCalendarLarge /> Confirmer l'assignation</h5>
                                <button type="button" className="btn-close ms-auto" onClick={annulerAction}></button>
                            </div>
                            <form onSubmit={submitAssignationCalendrier}>
                                <div className="modal-body p-4">
                                    <div className="alert alert-success border shadow-sm mb-4">Assignation prévue pour <strong>{assignForm.nom_assigne}</strong>.</div>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small text-muted d-flex align-items-center gap-2"><IconCalendar /> Définir l'échéance finale <span className="text-danger">*</span></label>
                                        <input type="date" className="form-control form-control-lg shadow-sm" required min={dateAujourdhui} value={assignForm.date_limite_interne} onChange={(e) => setAssignForm({ ...assignForm, date_limite_interne: e.target.value })}/>
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 pb-4 px-4 d-flex justify-content-center gap-3">
                                    {docToAssign.assigne_a && docToAssign.assigne_a !== "Non assigné" && <button type="button" className="btn btn-outline-danger fw-bold rounded-pill shadow-sm" onClick={initierRetrait}>Retirer l'assignation</button>}
                                    <div className="d-flex gap-2">
                                        <button type="button" className="btn btn-light fw-bold text-secondary border rounded-pill shadow-sm d-flex align-items-center" onClick={annulerAction}><IconCross /> Annuler</button>
                                        <button type="submit" className="btn text-white fw-bold shadow-sm rounded-pill d-flex align-items-center" style={{ backgroundColor: couleurSGTM }}><IconCheck /> Valider</button>
                                    </div>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL DE SYNCHRONISATION EXCEL */}
            {estVraiChef && showSyncModal && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4">
                                <h5 className="modal-title fw-bold">Importer Rapport Excel</h5>
                                <button type="button" className="btn-close" onClick={() => setShowSyncModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="alert alert-warning shadow-sm border d-flex align-items-center gap-2" style={{ backgroundColor: '#fffbeb', borderColor: '#fcd34d' }}>
                                    <IconWarningSmall />
                                    <div>
                                        <h6 className="fw-bold text-danger mb-1">Avertissement de sécurité</h6>
                                        <p className="small text-dark mb-0">Assurez-vous que le fichier sélectionné concerne bien le projet <strong>{projetUrl}</strong>. Les assignations et statuts existants seront conservés.</p>
                                    </div>
                                </div>
                                <form onSubmit={handleSynchronisation}>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold">Fichier Excel (.xlsx)</label>
                                        <input type="file" className="form-control" accept=".xlsx, .xls" onChange={(e) => setFichierSync(e.target.files[0])} required />
                                    </div>
                                    <div className="d-grid mt-4">
                                        <button type="submit" className="btn text-white fw-bold py-2 shadow-sm rounded-pill" style={{ backgroundColor: '#10b981' }} disabled={uploadEnCours}>
                                            {uploadEnCours ? "Importation en cours..." : "Lancer la mise à jour"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default RapportPage;