import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

// ICONES SVG
const IconWarningLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#f59e0b" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(245, 158, 11, 0.4))' }}><path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/></svg>;
const IconTrashLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="55" height="55" fill="#ef4444" viewBox="0 0 16 16" style={{ filter: 'drop-shadow(0px 4px 6px rgba(239, 68, 68, 0.4))' }}><path d="M6.5 1h3a.5.5 0 0 1 .5.5v1H6v-1a.5.5 0 0 1 .5-.5ZM11 2.5v-1A1.5 1.5 0 0 0 9.5 0h-3A1.5 1.5 0 0 0 5 1.5v1H2.506a.58.58 0 0 0-.01 0H1.5a.5.5 0 0 0 0 1h.538l.853 10.66A2 2 0 0 0 4.885 16h6.23a2 2 0 0 0 1.994-1.84l.853-10.66h.538a.5.5 0 0 0 0-1h-.995a.59.59 0 0 0-.01 0H11Zm1.814 1-1.071 13.313A1 1 0 0 1 10.749 15H5.251a1 1 0 0 1-.994-.92L3.186 3.5h9.628ZM8 5.5a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5Zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Zm-6 0a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6Z"/></svg>;
const IconSwapSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-primary" viewBox="0 0 16 16"><path fillRule="evenodd" d="M11.5 15a.5.5 0 0 0 .5-.5V2.707l3.146 3.147a.5.5 0 0 0 .708-.708l-4-4a.5.5 0 1 0 .708.708L11 2.707V14.5a.5.5 0 0 0 .5.5zm-7-14a.5.5 0 0 1 .5.5v11.793l3.146-3.147a.5.5 0 0 1 .708.708l-4 4a.5.5 0 0 1-.708 0l-4-4a.5.5 0 0 1 .708-.708L4 13.293V1.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconTrashSmall = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2 text-danger" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;
const IconCheck = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/></svg>;
const IconCross = () => <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M4.646 4.646a.5.5 0 0 1 .708 0L8 7.293l2.646-2.647a.5.5 0 0 1 .708.708L8.707 8l2.647 2.646a.5.5 0 0 1-.708.708L8 8.707l-2.646 2.647a.5.5 0 0 1-.708-.708L7.293 8 4.646 5.354a.5.5 0 0 1 0-.708z"/></svg>;
const IconCalendar = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-event" viewBox="0 0 16 16"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconCalendarLarge = () => <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" className="me-2 text-dark" viewBox="0 0 16 16"><path d="M11 6.5a.5.5 0 0 1 .5-.5h1a.5.5 0 0 1 .5.5v1a.5.5 0 0 1-.5.5h-1a.5.5 0 0 1-.5-.5v-1z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;
const IconUser = () => <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" className="bi bi-person-circle" viewBox="0 0 16 16"><path d="M11 6a3 3 0 1 1-6 0 3 3 0 0 1 6 0z"/><path fillRule="evenodd" d="M0 8a8 8 0 1 1 16 0A8 8 0 0 1 0 8zm8-7a7 7 0 0 0-5.468 11.37C3.242 11.226 4.805 10 8 10s4.757 1.225 5.468 2.37A7 7 0 0 0 8 1 z"/></svg>;
const IconClock = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-clock-history" viewBox="0 0 16 16"><path d="M8.515 1.019A7 7 0 0 0 8 1V0a8 8 0 0 1 .589.022l-.074.997zm2.004.45a7.003 7.003 0 0 0-.985-.299l.219-.976c.383.086.76.2 1.126.342l-.36.933zm1.37.71a7.01 7.01 0 0 0-.439-.27l.493-.87a8.025 8.025 0 0 1 .979.654l-.615.789a6.996 6.996 0 0 0-.418-.302zm1.834 1.79a6.99 6.99 0 0 0-.653-.796l.724-.69c.27.285.52.59.747.91l-.818.576zm.744 1.352a7.08 7.08 0 0 0-.214-.468l.893-.45a7.976 7.976 0 0 1 .45 1.088l-.95.313a7.023 7.023 0 0 0-.179-.483zm.53 2.507a6.991 6.991 0 0 0-.1-1.025l.985-.17c.067.386.106.778.116 1.17l-1 .025zm-.131 1.538c.033-.17.06-.339.081-.51l.993.123a7.957 7.957 0 0 1-.23 1.155l-.964-.267c.046-.165.086-.332.12-.501zm-.952 2.379c.184-.29.346-.594.486-.908l.914.405c-.16.36-.345.706-.555 1.038l-.845-.535zm-.964 1.205c.122-.122.239-.248.35-.378l.758.653a8.073 8.073 0 0 1-.401.432l-.707-.707z"/><path d="M8 1a7 7 0 1 0 4.95 11.95l.707.707A8.001 8.001 0 1 1 8 0v1z"/><path d="M7.5 3a.5.5 0 0 1 .5.5v5.21l3.248 1.856a.5.5 0 0 1-.496.868l-3.5-2A.5.5 0 0 1 7 9V3.5a.5.5 0 0 1 .5-.5z"/></svg>;
const IconEdit = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-pencil-square" viewBox="0 0 16 16"><path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/><path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"/></svg>;
const IconPlus = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="bi bi-plus" viewBox="0 0 16 16"><path d="M8 4a.5.5 0 0 1 .5.5v3h3a.5.5 0 0 1 0 1h-3v3a.5.5 0 0 1-1 0v-3h-3a.5.5 0 0 1 0-1h3v-3A.5.5 0 0 1 8 4z"/></svg>;
const IconAssignDate = () => <svg xmlns="http://www.w3.org/2000/svg" width="13" height="13" fill="currentColor" className="bi bi-calendar-check me-1" viewBox="0 0 16 16"><path d="M10.854 7.146a.5.5 0 0 1 0 .708l-3 3a.5.5 0 0 1-.708 0l-1.5-1.5a.5.5 0 1 1 .708-.708L7.5 9.793l2.646-2.647a.5.5 0 0 1 .708 0z"/><path d="M3.5 0a.5.5 0 0 1 .5.5V1h8V.5a.5.5 0 0 1 1 0V1h1a2 2 0 0 1 2 2v11a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V3a2 2 0 0 1 2-2h1V.5a.5.5 0 0 1 .5-.5zM1 4v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V4H1z"/></svg>;

// FONCTIONS UTILITAIRES
const getStatutStyle = (statut) => {
    switch (statut) {
        case "À faire":
            return { backgroundColor: '#fee2e2', color: '#991b1b', border: '1px solid #fecaca' };
        case "En cours d'étude":
            return { backgroundColor: '#e0f2fe', color: '#075985', border: '1px solid #bae6fd' };
        case "Terminé":
            return { backgroundColor: '#dcfce3', color: '#166534', border: '1px solid #bbf7d0' };
        default:
            return { backgroundColor: '#f3f4f6', color: '#374151', border: '1px solid #e5e7eb' };
    }
};

const getCategorieStyle = () => {
    return { backgroundColor: '#ffffff', color: '#475569', border: '1px solid #e2e8f0', fontWeight: '600' };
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

function DashboardPage() {
    const [searchParams] = useSearchParams();
    const nomProjetUrl = searchParams.get('projet');
    
    // VERIFICATION DES ROLES
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const roleDynamique = utilisateurConnecte.role ? utilisateurConnecte.role.toLowerCase() : "";
    const estChefOuResponsable = roleDynamique.includes('chef') || roleDynamique.includes('responsable');

    // ETATS DU PROJET ET DES DOCUMENTS
    const [nomProjetActif, setNomProjetActif] = useState(nomProjetUrl || localStorage.getItem('projetActifSGTM') || "");
    const couleurSGTM = "#E79D24";
    const fondTicketSGTM = "rgba(231, 157, 36, 0.20)"; 
    const bordureTicketSGTM = "rgba(231, 157, 36, 0.6)"; 
    
    const [documents, setDocuments] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);
    
    // ETATS DE RECHERCHE ET DE FILTRAGE
    const [termeRecherche, setTermeRecherche] = useState("");
    const [categorieFiltre, setCategorieFiltre] = useState("Toutes");
    const [statutFiltre, setStatutFiltre] = useState("Tous"); 
    const [vueActive, setVueActive] = useState("tableau");

    // ETATS DES MODALES
    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [actionConfirm, setActionConfirm] = useState(null);
    const [showAssignModal, setShowAssignModal] = useState(false);
    const [docToAssign, setDocToAssign] = useState(null);
    const [assignForm, setAssignForm] = useState({ nom_assigne: "", date_limite_interne: "" });

    const obtenirDateAujourdhui = () => {
        const today = new Date();
        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, '0');
        const day = String(today.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    };
    const dateAujourdhui = obtenirDateAujourdhui();

    // RECUPERATION DES DONNEES DE L'API
    const fetchDocuments = () => {
        setChargement(true);
        const projetCourant = nomProjetUrl || localStorage.getItem('projetActifSGTM');
        const urlAPI = projetCourant ? `http://127.0.0.1:8000/projets/${projetCourant}/documents` : `http://127.0.0.1:8000/documents`;

        Promise.all([
            axios.get(urlAPI),
            axios.get('http://127.0.0.1:8000/equipe')
        ])
        .then(([reponseDocs, reponseEquipe]) => {
            const documentsDashboardUniquement = reponseDocs.data.filter(doc => doc.categorie !== "Import_Annexe");
            
            setDocuments(documentsDashboardUniquement);
            setEquipe(reponseEquipe.data);
            setChargement(false);
        })
        .catch((erreur) => {
            console.error("Erreur lors du chargement :", erreur);
            setChargement(false);
        });
    };

    useEffect(() => {
        if (nomProjetUrl) {
            setNomProjetActif(nomProjetUrl);
            localStorage.setItem('projetActifSGTM', nomProjetUrl);
        } else {
            const sauvegarde = localStorage.getItem('projetActifSGTM');
            if (sauvegarde) setNomProjetActif(sauvegarde);
        }
        fetchDocuments();
    }, [nomProjetUrl]);

    // GESTION DE LA REASSIGNATION ET DES MODALES
    const openAssignModal = (doc, nomPreSelectionne = null) => {
        setDocToAssign(doc);
        let datePropre = doc.date_limite_interne || "";
        if (datePropre.includes("0022") || datePropre.startsWith("00")) datePropre = ""; 
        const nomAUtiliser = nomPreSelectionne !== null ? nomPreSelectionne : (doc.assigne_a && doc.assigne_a !== "Non assigné" ? doc.assigne_a : "");
        setAssignForm({ nom_assigne: nomAUtiliser, date_limite_interne: datePropre });
        setShowAssignModal(true);
    };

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
            openAssignModal(doc, nouveauMembre);
        }
    };

    const submitAssignation = async (e) => {
        e.preventDefault();
        if (assignForm.date_limite_interne < dateAujourdhui) {
            alert("Erreur : La date d'échéance ne peut pas être dans le passé ! Veuillez choisir aujourd'hui ou une date future.");
            return;
        }
        executerAssignation();
    };

    const initierRetrait = () => {
        setActionConfirm({ doc: docToAssign, nouveauMembre: "", ancienMembre: docToAssign.assigne_a, type: 'retirer' });
        setShowConfirmModal(true);
        setShowAssignModal(false);
    };

    const executerAssignation = async () => {
        try {
            await axios.put(`http://127.0.0.1:8000/documents/${docToAssign.id}/assigner`, assignForm);
            setShowAssignModal(false); 
            setShowConfirmModal(false); 
            fetchDocuments();
        } catch (erreur) { 
            alert("Erreur lors de l'assignation."); 
        }
    };

    const executerRetrait = async () => {
        try {
            await axios.put(`http://127.0.0.1:8000/documents/${actionConfirm.doc.id}/assigner`, { nom_assigne: "", date_limite_interne: null });
            setShowConfirmModal(false); 
            fetchDocuments();
        } catch (erreur) { 
            alert("Erreur lors de la désassignation."); 
        }
    };

    const validerConfirmationPro = () => {
        setShowConfirmModal(false);
        if (actionConfirm.type === 'retirer') {
            executerRetrait();
        } else {
            openAssignModal(actionConfirm.doc, actionConfirm.nouveauMembre);
        }
    };

    const annulerAction = () => { 
        setShowConfirmModal(false); 
        setDocToAssign(null); 
        fetchDocuments(); 
    };

    const categoriesUniques = [...new Set(documents.map(doc => doc.categorie).filter(cat => cat != null))];
    const statutsUniques = ["À faire", "En cours d'étude", "Terminé"]; 

    const documentsFiltres = documents.filter(doc => {
        const correspondCategorie = categorieFiltre === "Toutes" || doc.categorie === categorieFiltre;
        const correspondStatut = statutFiltre === "Tous" || doc.statut_interne === statutFiltre;
        const texteRecherche = termeRecherche.toLowerCase();
        const numeroDoc = doc.numero_doc ? doc.numero_doc.toLowerCase() : "";
        const titreDoc = doc.titre_doc ? doc.titre_doc.toLowerCase() : "";
        const correspondRecherche = numeroDoc.includes(texteRecherche) || titreDoc.includes(texteRecherche);
        return correspondCategorie && correspondStatut && correspondRecherche;
    });

    const totalDocs = documentsFiltres.length;
    const aFaire = documentsFiltres.filter(d => d.statut_interne === "À faire" || !d.statut_interne).length;
    const enCours = documentsFiltres.filter(d => d.statut_interne === "En cours d'étude").length;
    const termine = documentsFiltres.filter(d => d.statut_interne === "Terminé").length;
    const assignes = documentsFiltres.filter(d => d.assigne_a && d.assigne_a !== "Non assigné" && String(d.assigne_a).trim() !== "").length;
    const nonAssignes = totalDocs - assignes;

    const donneesGraphique = [
        { name: 'À faire', value: aFaire, color: '#ef4444' }, 
        { name: 'En cours', value: enCours, color: '#3b82f6' }, 
        { name: 'Terminé', value: termine, color: '#10b981' }   
    ];

    const renderColonnePlanner = (titre, docsColonne, couleur) => (
        <div className="col-md-4">
            <div className="rounded p-3 shadow-sm" style={{ backgroundColor: '#f1f5f9', height: '100%', minHeight: '500px' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0" style={{ color: '#334155' }}><span className="me-2 d-inline-block rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: couleur }}></span>{titre}</h6>
                    <span className="badge bg-white text-dark shadow-sm">{docsColonne.length}</span>
                </div>
                <div className="d-flex flex-column gap-3">
                    {docsColonne.map((doc) => (
                        <div key={doc.id} className="card border-0 shadow-sm" style={{ borderRadius: '8px', borderLeft: `4px solid ${couleur}` }}>
                            <div className="card-body p-3">
                                <div className="d-flex justify-content-between mb-2 flex-wrap gap-1">
                                    <span className="badge rounded-pill bg-light text-secondary border" style={{ fontSize: '0.7rem' }}>{doc.categorie || "General"}</span>
                                </div>
                                <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.9rem' }}>{doc.numero_doc}</h6>
                                <p className="text-muted small mb-3 text-truncate" style={{ fontSize: '0.8rem' }} title={doc.titre_doc}>{doc.titre_doc}</p>
                                <div className="mt-auto pt-2 border-top">
                                    {doc.assigne_a && doc.assigne_a !== "Non assigné" ? (
                                        <div className="d-flex flex-column gap-1">
                                            <span className="fw-bold text-dark d-flex align-items-center gap-2" style={{ fontSize: '0.8rem' }}><IconUser /> {doc.assigne_a}</span>
                                            
                                            {/* TRACABILITE : Affichage dans la vue Kanban */}
                                            {doc.ancien_assigne && doc.ancien_assigne !== "Non assigné" && (
                                                <span className="text-muted fst-italic d-block" style={{ fontSize: '0.70rem' }}>
                                                    (Précédemment : {doc.ancien_assigne})
                                                </span>
                                            )}

                                            {doc.date_assignation && <span className="text-secondary fw-medium d-flex align-items-center gap-2" style={{ fontSize: '0.65rem' }}><IconAssignDate /> Assigné le : {formaterDateAssignation(doc.date_assignation)}</span>}
                                            {doc.date_limite_interne && <span className="text-danger fw-bold d-flex align-items-center gap-2" style={{ fontSize: '0.7rem' }}><IconClock /> Échéance : {formaterDateLimite(doc.date_limite_interne)}</span>}
                                            {estChefOuResponsable && <button className="btn btn-sm btn-link p-0 text-decoration-none mt-1 text-primary text-start d-flex align-items-center gap-1" style={{ fontSize: '0.75rem' }} onClick={() => openAssignModal(doc)}><IconEdit /> Modifier l'assignation</button>}
                                        </div>
                                    ) : (
                                        estChefOuResponsable ? <button className="btn btn-sm btn-outline-success w-100 fw-bold shadow-sm d-flex align-items-center justify-content-center gap-1" style={{ fontSize: '0.8rem' }} onClick={() => openAssignModal(doc)}><IconPlus /> Assigner</button> : <span className="text-muted small fst-italic">Non assigné</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            <Sidebar actif="documents" variante="complet" role={roleDynamique} />
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                <Navbar />
                <div className="p-5 overflow-auto flex-grow-1">
                    <div className="d-flex justify-content-between align-items-center mb-5">
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16"><path d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm5.5 1.5v2a1 1 0 0 0 1 1h2l-3-3zM4.5 9a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7zm0 2.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/></svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b' }}>{nomProjetActif ? `Projet : ${nomProjetActif}` : "Tous les Documents"}</h2>
                                <p className="text-muted mb-0">Analysez l'avancement global et gérez les assignations.</p>
                            </div>
                        </div>
                    </div>

                    {!chargement && totalDocs > 0 && (
                        <div className="row mb-5 g-4 justify-content-center">
                            <div className="col-md-6">
                                <div className="card shadow-sm h-100" style={{ borderRadius: '12px', backgroundColor: fondTicketSGTM, border: `2px solid ${bordureTicketSGTM}` }}>
                                    <div className="card-body p-4 text-center">
                                        <h6 className="text-uppercase fw-bold mb-1 small" style={{ color: '#b45309' }}>Avancement Global</h6>
                                        <h4 className="fw-bold mb-3" style={{ color: '#1e293b' }}>Total : {totalDocs} Documents</h4>
                                        <div style={{ height: '220px', width: '100%' }}>
                                            <ResponsiveContainer width="100%" height="100%">
                                                <PieChart margin={{ top: 0, right: 0, bottom: 20, left: 0 }}>
                                                    <Pie data={donneesGraphique} cx="50%" cy="45%" innerRadius={55} outerRadius={75} paddingAngle={5} dataKey="value">
                                                        {donneesGraphique.map((entry, index) => <Cell key={`cell-${index}`} fill={entry.color} />)}
                                                    </Pie>
                                                    <Tooltip />
                                                    <Legend verticalAlign="bottom" height={20} iconType="circle" wrapperStyle={{ bottom: 0 }}/>
                                                </PieChart>
                                            </ResponsiveContainer>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="card shadow-sm h-100" style={{ borderRadius: '12px', backgroundColor: fondTicketSGTM, border: `2px solid ${bordureTicketSGTM}` }}>
                                    <div className="card-body p-4 d-flex flex-column justify-content-center">
                                        <h6 className="text-uppercase fw-bold mb-4 small text-center" style={{ color: '#b45309' }}>Répartition de l'équipe</h6>
                                        <div className="mb-4 text-center">
                                            <h1 className="fw-bold" style={{ color: '#1e293b', fontSize: '3rem' }}>{assignes}</h1>
                                            <span className="text-success fw-bold">Documents Assignés</span>
                                        </div>
                                        <div className="text-center p-3 rounded bg-white shadow-sm" style={{ border: '1px solid #ffe4e6' }}>
                                            <span className="fw-bold text-danger fs-5">{nonAssignes}</span>
                                            <p className="mb-0 small text-danger fw-semibold">Documents en attente d'assignation</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="card shadow-sm p-4 border-0" style={{ borderTop: `4px solid ${couleurSGTM}`, borderRadius: '12px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            <h5 className="mb-0 fw-bold d-flex align-items-center gap-2" style={{ color: '#2c3e50' }}>Fichiers du projet</h5>
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                <div className="btn-group shadow-sm me-2">
                                    <button className={`btn btn-sm ${vueActive === 'tableau' ? 'btn-dark' : 'btn-outline-secondary bg-white'}`} onClick={() => setVueActive('tableau')}>Tableau</button>
                                    <button className={`btn btn-sm ${vueActive === 'planner' ? 'btn-dark' : 'btn-outline-secondary bg-white'}`} onClick={() => setVueActive('planner')}>Kanban</button>
                                </div>
                                <div className="input-group shadow-sm" style={{ width: '320px', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#ffffff', border: '1px solid #cbd5e1' }}>
                                    <span className="input-group-text bg-transparent border-0 ps-3"><svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#64748b" viewBox="0 0 16 16"><path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/></svg></span>
                                    <input type="text" className="form-control border-0 shadow-none bg-transparent py-2" placeholder="Rechercher numéro ou titre..." value={termeRecherche} onChange={(e) => setTermeRecherche(e.target.value)} style={{ fontSize: '0.9rem' }} />
                                    {termeRecherche && <button className="btn border-0 bg-transparent text-muted px-2" type="button" onClick={() => setTermeRecherche("")}>✕</button>}
                                </div>
                                <div className="d-flex align-items-center">
                                    <select className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" style={{ width: '140px', borderRadius: '6px' }} value={categorieFiltre} onChange={(e) => setCategorieFiltre(e.target.value)}>
                                        <option value="Toutes">Catégories</option>
                                        {categoriesUniques.map((cat, index) => <option key={index} value={cat}>{cat}</option>)}
                                    </select>
                                </div>
                                <div className="d-flex align-items-center">
                                    <select className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" style={{ width: '140px', borderRadius: '6px' }} value={statutFiltre} onChange={(e) => setStatutFiltre(e.target.value)}>
                                        <option value="Tous">Statuts</option>
                                        {statutsUniques.map((statut, index) => <option key={index} value={statut}>{statut}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        {chargement ? (
                            <div className="text-center py-5"><div className="spinner-border text-warning mb-3"></div></div>
                        ) : vueActive === 'tableau' ? (
                            <div className="table-responsive mt-3">
                                <table className="table align-middle bg-white rounded shadow-sm">
                                    <thead>
                                        <tr style={{ borderBottom: `2px solid ${couleurSGTM}` }}>
                                            <th className="small text-uppercase fw-bold py-3 px-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', width: '60px' }}>ID</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', minWidth: '180px' }}>Numéro doc</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', minWidth: '220px' }}>Titre du Document</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Catégorie</th> 
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Version</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Statut</th>
                                            <th className="small text-uppercase fw-bold py-3 px-4 text-center" style={{ backgroundColor: '#fffaf3', color: '#9a3412', minWidth: '220px' }}>Assignation & Échéance</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documentsFiltres.length > 0 ? (
                                            documentsFiltres.map((doc, index) => (
                                                <tr key={doc.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                                                    <td className="fw-bold px-3" style={{ color: couleurSGTM }}>#{index + 1}</td>
                                                    <td className="fw-bold" style={{ color: '#1e293b', fontSize: '0.85rem' }}>{doc.numero_doc || "--"}</td>
                                                    <td className="text-muted small fw-medium">{doc.titre_doc || "Sans titre"}</td>
                                                    <td><span className="badge rounded-pill" style={{ ...getCategorieStyle(), padding: '0.45em 0.85em' }}>{doc.categorie || "Non définie"}</span></td>
                                                    <td><span className="badge bg-light text-dark border">v{doc.version || '1'}</span></td>
                                                    <td><span className="badge rounded-pill fw-bold" style={{ ...getStatutStyle(doc.statut_interne), padding: '0.5em 0.9em' }}>{doc.statut_interne || 'À faire'}</span></td>
                                                    <td className="px-4 text-center">
                                                        {estChefOuResponsable ? (
                                                            <>
                                                                <select className="form-select form-select-sm fw-bold shadow-sm mb-1 mx-auto" style={{ borderColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#10b981' : '#f87171', color: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#065f46' : '#991b1b', fontSize: '0.8rem', width: '90%' }} value={doc.assigne_a && doc.assigne_a !== "Non assigné" ? doc.assigne_a : ""} onChange={(e) => handleSelectChange(e, doc)}>
                                                                    <option value="">-- Non assigné --</option>
                                                                    {equipe.map(m => <option key={m.id} value={m.nom_complet}>{m.nom_complet} ({m.role.toUpperCase()})</option>)}
                                                                </select>

                                                                {/* TRACABILITE : Affichage de l'ancien assigne pour le chef de projet */}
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
                                                            </>
                                                        ) : (
                                                            <div className="d-flex flex-column align-items-center justify-content-center gap-1">
                                                                <span className={`badge px-3 py-2 fw-bold ${doc.assigne_a && doc.assigne_a !== "Non assigné" ? 'bg-success text-white' : 'bg-light text-muted border'}`} style={{ fontSize: '0.8rem' }}>
                                                                    {doc.assigne_a && doc.assigne_a !== "Non assigné" ? doc.assigne_a : "Non assigné"}
                                                                </span>

                                                                {/* TRACABILITE : Affichage en lecture seule pour l'ingenieur */}
                                                                {doc.ancien_assigne && doc.ancien_assigne !== "Non assigné" && (
                                                                    <div className="text-muted fst-italic mt-1 text-center" style={{ fontSize: '0.70rem' }}>
                                                                        (Précédemment : {doc.ancien_assigne})
                                                                    </div>
                                                                )}

                                                                {doc.assigne_a && doc.assigne_a !== "Non assigné" && (
                                                                    <>
                                                                        {doc.date_assignation && <span className="text-secondary fw-medium d-flex align-items-center gap-1" style={{ fontSize: '0.65rem' }}><IconAssignDate /> Assigné le : {formaterDateAssignation(doc.date_assignation)}</span>}
                                                                        {doc.date_limite_interne && <span className="text-danger fw-bold d-flex align-items-center gap-1" style={{ fontSize: '0.7rem' }}><IconClock /> Échéance : {formaterDateLimite(doc.date_limite_interne)}</span>}
                                                                    </>
                                                                )}
                                                            </div>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr><td colSpan="7" className="text-center py-5">Aucun document.</td></tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                            <div className="row g-4 mt-1">
                                {renderColonnePlanner("À faire", documentsFiltres.filter(d => d.statut_interne === "À faire" || !d.statut_interne), "#ef4444")}
                                {renderColonnePlanner("En cours d'étude", documentsFiltres.filter(d => d.statut_interne === "En cours d'étude"), "#3b82f6")}
                                {renderColonnePlanner("Terminé", documentsFiltres.filter(d => d.statut_interne === "Terminé"), "#10b981")}
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* MODALE DE CONFIRMATION DE REASSIGNATION */}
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

            {/* MODALE D'ASSIGNATION AVEC CALENDRIER */}
            {showAssignModal && docToAssign && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4 d-flex align-items-center gap-2">
                                <h5 className="modal-title fw-bold text-dark d-flex align-items-center gap-2"><IconCalendarLarge /> Confirmer l'assignation</h5>
                                <button type="button" className="btn-close ms-auto" onClick={annulerAction}></button>
                            </div>
                            <form onSubmit={submitAssignation}>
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
        </div>
    );
}

export default DashboardPage;