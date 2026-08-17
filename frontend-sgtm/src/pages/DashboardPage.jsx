import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import { useSearchParams } from 'react-router-dom';
import Navbar from '../components/Navbar';

import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from 'recharts';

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

function DashboardPage() {
    const [searchParams] = useSearchParams();
    const nomProjetUrl = searchParams.get('projet');
    
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const roleDynamique = utilisateurConnecte.role ? utilisateurConnecte.role.toLowerCase() : "";
    const estChef = roleDynamique.includes('chef');

    const [nomProjetActif, setNomProjetActif] = useState(nomProjetUrl || localStorage.getItem('projetActifSGTM') || "");
    const couleurSGTM = "#E79D24";
    
    const fondTicketSGTM = "rgba(231, 157, 36, 0.20)"; 
    const bordureTicketSGTM = "rgba(231, 157, 36, 0.6)"; 
    
    const [documents, setDocuments] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);
    
    const [termeRecherche, setTermeRecherche] = useState("");
    const [categorieFiltre, setCategorieFiltre] = useState("Toutes");
    const [statutFiltre, setStatutFiltre] = useState("Tous"); 

    const [showSyncModal, setShowSyncModal] = useState(false);
    const [fichierSync, setFichierSync] = useState(null);
    const [uploadEnCours, setUploadEnCours] = useState(false);
    const [nomProjetSync, setNomProjetSync] = useState(""); 

    const [vueActive, setVueActive] = useState("tableau");

    const fetchDocuments = () => {
        setChargement(true);
        const projetCourant = nomProjetUrl || localStorage.getItem('projetActifSGTM');
        
        const urlAPI = projetCourant 
            ? `http://127.0.0.1:8000/projets/${projetCourant}/documents` 
            : `http://127.0.0.1:8000/documents`;

        Promise.all([
            axios.get(urlAPI),
            axios.get('http://127.0.0.1:8000/equipe')
        ])
        .then(([reponseDocs, reponseEquipe]) => {
            setDocuments(reponseDocs.data);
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
            setNomProjetSync(nomProjetUrl);
            localStorage.setItem('projetActifSGTM', nomProjetUrl);
        } else {
            const sauvegarde = localStorage.getItem('projetActifSGTM');
            if (sauvegarde) {
                setNomProjetActif(sauvegarde);
                setNomProjetSync(sauvegarde);
            }
        }
        fetchDocuments();
    }, [nomProjetUrl]);

    const handleAssignation = async (docId, nomMembre) => {
        if (!nomMembre) return; 

        try {
            await axios.put(`http://127.0.0.1:8000/documents/${docId}/assigner`, {
                nom_assigne: nomMembre
            });
            fetchDocuments();
        } catch (erreur) {
            alert("Erreur lors de l'assignation.");
            console.error(erreur);
        }
    };

    const handleSynchronisation = async (e) => {
        e.preventDefault();
        if (!fichierSync) return alert("Veuillez sélectionner le rapport de mise à jour.");
        if (!nomProjetSync) return alert("Veuillez indiquer le nom du projet.");

        setUploadEnCours(true);
        const formData = new FormData();
        formData.append("nom_projet", nomProjetSync);
        formData.append("file", fichierSync);

        try {
            const reponse = await axios.post('http://127.0.0.1:8000/sync-rapport/', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            alert(`✅ Synchronisation réussie !\nNouveaux : ${reponse.data.statistiques.nouveaux_documents_crees}\nMis à jour : ${reponse.data.statistiques.documents_mis_a_jour}`);
            
            setShowSyncModal(false);
            setFichierSync(null);
            fetchDocuments(); 
            
        } catch (erreur) {
            console.error(erreur);
            alert("❌ Erreur lors de la synchronisation.");
        } finally {
            setUploadEnCours(false);
        }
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

    const totalDocs = documents.length;
    const aFaire = documents.filter(d => d.statut_interne === "À faire" || !d.statut_interne).length;
    const enCours = documents.filter(d => d.statut_interne === "En cours d'étude").length;
    const termine = documents.filter(d => d.statut_interne === "Terminé").length;
    const enRevision = documents.filter(d => d.revision && String(d.revision).trim() !== '0' && String(d.revision).trim() !== '').length;
    const assignes = documents.filter(d => d.assigne_a && d.assigne_a !== "Non assigné" && String(d.assigne_a).trim() !== "").length;
    const nonAssignes = totalDocs - assignes;

    const donneesGraphique = [
        { name: 'À faire', value: aFaire, color: '#ef4444' }, 
        { name: 'En cours', value: enCours, color: '#3b82f6' }, 
        { name: 'Terminé', value: termine, color: '#10b981' }   
    ];

    // 👇 FONCTION DU PLANNER AVEC LA DATE AJOUTÉE 👇
    const renderColonnePlanner = (titre, docsColonne, couleur) => (
        <div className="col-md-4">
            <div className="rounded p-3 shadow-sm" style={{ backgroundColor: '#f1f5f9', height: '100%', minHeight: '500px' }}>
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <h6 className="fw-bold mb-0" style={{ color: '#334155' }}>
                        <span className="me-2 d-inline-block rounded-circle" style={{ width: '10px', height: '10px', backgroundColor: couleur }}></span>
                        {titre}
                    </h6>
                    <span className="badge bg-white text-dark shadow-sm">{docsColonne.length}</span>
                </div>
                
                <div className="d-flex flex-column gap-3">
                    {docsColonne.map((doc) => (
                        <div key={doc.id} className="card border-0 shadow-sm" style={{ borderRadius: '8px', borderLeft: `4px solid ${couleur}` }}>
                            <div className="card-body p-3">
                                <div className="d-flex justify-content-between mb-2 flex-wrap gap-1">
                                    <span className="badge rounded-pill bg-light text-secondary border" style={{ fontSize: '0.7rem' }}>
                                        {doc.categorie || "General"}
                                    </span>
                                    {/* AFFICHE LA DATE SI ELLE EXISTE */}
                                    {doc.date_livraison && (
                                        <span className="badge bg-light text-dark border" style={{ fontSize: '0.7rem' }}>
                                            📅 {doc.date_livraison}
                                        </span>
                                    )}
                                    {doc.revision && String(doc.revision).trim() !== '0' && (
                                        <span className="badge bg-danger" style={{ fontSize: '0.7rem' }}>Rev: {doc.revision}</span>
                                    )}
                                </div>
                                <h6 className="fw-bold text-dark mb-1" style={{ fontSize: '0.9rem' }}>{doc.numero_doc}</h6>
                                <p className="text-muted small mb-3 text-truncate" style={{ fontSize: '0.8rem' }} title={doc.titre_doc}>
                                    {doc.titre_doc}
                                </p>
                                
                                <div className="mt-auto">
                                    {estChef ? (
                                        <select 
                                            className="form-select form-select-sm fw-semibold shadow-none border-0 bg-light" 
                                            style={{ cursor: 'pointer', fontSize: '0.8rem' }}
                                            value={doc.assigne_a || ""}
                                            onChange={(e) => handleAssignation(doc.id, e.target.value)}
                                        >
                                            <option value="">+ Assigner</option>
                                            {equipe.map((membre) => (
                                                <option key={membre.id} value={membre.nom_complet}>
                                                    {membre.nom_complet}
                                                </option>
                                            ))}
                                        </select>
                                    ) : (
                                        <span className="fw-semibold text-secondary" style={{ fontSize: '0.8rem' }}>
                                            {doc.assigne_a && doc.assigne_a !== "Non assigné" ? `👤 ${doc.assigne_a}` : "En attente"}
                                        </span>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {docsColonne.length === 0 && (
                        <div className="text-center text-muted p-4 small border border-dashed rounded" style={{ borderColor: '#cbd5e1' }}>
                            Aucun document
                        </div>
                    )}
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
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                    <path d="M4 0h5.293A1 1 0 0 1 10 .293L13.707 4a1 1 0 0 1 .293.707V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2zm5.5 1.5v2a1 1 0 0 0 1 1h2l-3-3zM4.5 9a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7zm0 2.5a.5.5 0 0 0 0 1h7a.5.5 0 0 0 0-1h-7z"/>
                                </svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>
                                    {nomProjetActif ? `Projet : ${nomProjetActif}` : "Tous les Documents"}
                                </h2>
                                <p className="text-muted mb-0">Analysez l'avancement global et gérez les assignations.</p>
                            </div>
                        </div>
                        
                        <div className="d-flex gap-3 align-items-center">
                            {estChef && (
                                <button 
                                    className="btn fw-bold shadow-sm text-white d-flex align-items-center gap-2"
                                    style={{ backgroundColor: '#2c3e50', borderRadius: '8px' }}
                                    onClick={() => setShowSyncModal(true)}
                                >
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                        <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                                        <path d="M7.646 1.146a.5.5 0 0 1 .708 0l3 3a.5.5 0 0 1-.708.708L8.5 2.707V11.5a.5.5 0 0 1-1 0V2.707L5.354 4.854a.5.5 0 1 1-.708-.708l3-3z"/>
                                    </svg>
                                    Importer Rapport
                                </button>
                            )}
                        </div>
                    </div>

                    {!chargement && totalDocs > 0 && (
                        <div className="row mb-5 g-4">
                            <div className="col-md-4">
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
                            <div className="col-md-4">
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
                            <div className="col-md-4">
                                <div className="card shadow-sm h-100" style={{ borderRadius: '12px', backgroundColor: enRevision > 0 ? '#fef2f2' : fondTicketSGTM, border: enRevision > 0 ? '2px solid #fecaca' : `2px solid ${bordureTicketSGTM}` }}>
                                    <div className="card-body p-4 d-flex flex-column justify-content-center align-items-center text-center">
                                        <h6 className="text-uppercase fw-bold mb-4 small" style={{ color: enRevision > 0 ? '#ef4444' : '#b45309' }}>Indice de Qualité</h6>
                                        <div className="rounded-circle d-flex align-items-center justify-content-center mb-3 shadow-sm" style={{ width: '80px', height: '80px', backgroundColor: enRevision > 0 ? '#ef4444' : '#10b981', color: 'white' }}>
                                            <svg xmlns="http://www.w3.org/2000/svg" width="36" height="36" fill="currentColor" viewBox="0 0 16 16">
                                                {enRevision > 0 ? (
                                                    <path d="M8.982 1.566a1.13 1.13 0 0 0-1.96 0L.165 13.233c-.457.778.091 1.767.98 1.767h13.713c.889 0 1.438-.99.98-1.767L8.982 1.566zM8 5c.535 0 .954.462.9.995l-.35 3.507a.552.552 0 0 1-1.1 0L7.1 5.995A.905.905 0 0 1 8 5zm.002 6a1 1 0 1 1 0 2 1 1 0 0 1 0-2z"/>
                                                ) : (
                                                    <path d="M10.97 4.97a.75.75 0 0 1 1.07 1.05l-3.99 4.99a.75.75 0 0 1-1.08.02L4.324 8.384a.75.75 0 1 1 1.06-1.06l2.094 2.093 3.473-4.425a.267.267 0 0 1 .02-.022z"/>
                                                )}
                                            </svg>
                                        </div>
                                        <h2 className="fw-bold" style={{ color: enRevision > 0 ? '#991b1b' : '#166534' }}>
                                            {enRevision} Retour{enRevision > 1 ? 's' : ''} Client
                                        </h2>
                                        <p className={`mb-0 fw-semibold ${enRevision > 0 ? 'text-danger' : 'text-success'}`}>
                                            {enRevision > 0 ? "Ces documents nécessitent une révision urgente." : "Aucun rejet ! La qualité des rendus est parfaite."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    <div className="card shadow-sm p-4 border-0" style={{ borderTop: `4px solid ${couleurSGTM}`, borderRadius: '12px' }}>
                        <div className="d-flex justify-content-between align-items-center mb-4 flex-wrap gap-3">
                            
                            <h5 className="mb-0 fw-bold d-flex align-items-center gap-2" style={{ color: '#2c3e50' }}>
                                Fichiers du projet
                            </h5>
                            
                            <div className="d-flex align-items-center gap-3 flex-wrap">
                                
                                <div className="btn-group shadow-sm me-2" role="group">
                                    <button 
                                        type="button" 
                                        className={`btn btn-sm ${vueActive === 'tableau' ? 'btn-dark' : 'btn-outline-secondary bg-white'}`}
                                        onClick={() => setVueActive('tableau')}
                                        title="Vue Tableau"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M0 2a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2V2zm15 2h-4v3h4V4zm0 4h-4v3h4V8zm0 4h-4v3h3a1 1 0 0 0 1-1v-2zm-5 3v-3H6v3h4zm-5 0v-3H1v2a1 1 0 0 0 1 1h3zm-4-4h4V8H1v3zm0-4h4V4H1v3zm5-3v3h4V4H6zm4 4H6v3h4V8z"/></svg>
                                    </button>
                                    <button 
                                        type="button" 
                                        className={`btn btn-sm ${vueActive === 'planner' ? 'btn-dark' : 'btn-outline-secondary bg-white'}`}
                                        onClick={() => setVueActive('planner')}
                                        title="Vue Planner (Kanban)"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M1 3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H2a1 1 0 0 1-1-1V3zm4 1v3a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H6a1 1 0 0 0-1 1zm4 0v5a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1h-2a1 1 0 0 0-1 1zm-8 0v2a1 1 0 0 0 1 1h2a1 1 0 0 0 1-1V4a1 1 0 0 0-1-1H2a1 1 0 0 0-1 1z"/></svg>
                                    </button>
                                </div>

                                <div className="input-group shadow-sm" style={{ width: '320px', borderRadius: '10px', overflow: 'hidden', backgroundColor: '#ffffff', border: '1px solid #cbd5e1' }}>
                                    <span className="input-group-text bg-transparent border-0 ps-3">
                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#64748b" viewBox="0 0 16 16">
                                            <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                                        </svg>
                                    </span>
                                    <input 
                                        type="text" 
                                        className="form-control border-0 shadow-none bg-transparent py-2" 
                                        placeholder="Rechercher par numéro ou titre..." 
                                        value={termeRecherche}
                                        onChange={(e) => setTermeRecherche(e.target.value)}
                                        style={{ fontSize: '0.9rem' }}
                                    />
                                    {termeRecherche && (
                                        <button className="btn border-0 bg-transparent text-muted px-2" type="button" onClick={() => setTermeRecherche("")}>✕</button>
                                    )}
                                </div>

                                <div className="d-flex align-items-center">
                                    <select 
                                        className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" 
                                        style={{ width: '140px', borderRadius: '6px' }}
                                        value={categorieFiltre}
                                        onChange={(e) => setCategorieFiltre(e.target.value)}
                                    >
                                        <option value="Toutes">Catégories</option>
                                        {categoriesUniques.map((cat, index) => <option key={index} value={cat}>{cat}</option>)}
                                    </select>
                                </div>

                                <div className="d-flex align-items-center">
                                    <select 
                                        className="form-select form-select-sm shadow-sm bg-white border fw-medium text-muted" 
                                        style={{ width: '140px', borderRadius: '6px' }}
                                        value={statutFiltre}
                                        onChange={(e) => setStatutFiltre(e.target.value)}
                                    >
                                        <option value="Tous">Statuts</option>
                                        {statutsUniques.map((statut, index) => <option key={index} value={statut}>{statut}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                        
                        {chargement ? (
                            <div className="text-center text-muted py-5">
                                <div className="spinner-border text-warning mb-3" role="status"></div>
                                <div>Chargement sécurisé des données...</div>
                            </div>
                        ) : vueActive === 'tableau' ? (
                            <div className="table-responsive mt-3">
                                <table className="table align-middle bg-white rounded shadow-sm">
                                    <thead>
                                        <tr style={{ borderBottom: `2px solid ${couleurSGTM}` }}>
                                            <th className="small text-uppercase fw-bold py-3 px-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopLeftRadius: '8px' }}>ID</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Nom du Document</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Catégorie</th> 
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Date Prévue</th> 
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Statut</th>
                                            <th className="small text-uppercase fw-bold py-3 px-4" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopRightRadius: '8px', width: '250px' }}>Assigné à</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documentsFiltres.length > 0 ? (
                                            documentsFiltres.map((doc, index) => (
                                                <tr key={doc.id} style={{ transition: 'all 0.2s', borderBottom: '1px solid #f1f5f9' }} onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fafafa'} onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}>
                                                    <td className="fw-bold px-3" style={{ color: couleurSGTM }}>#{index + 1}</td>
                                                    <td className="fw-semibold" style={{ color: '#1e293b' }}>
                                                        {doc.numero_doc || doc.titre_doc}
                                                        {doc.revision && String(doc.revision).trim() !== '0' && String(doc.revision).trim() !== '' && (
                                                            <span className="ms-2 badge text-danger" style={{ border: '1px solid #fca5a5', backgroundColor: '#fef2f2', fontSize: '0.65rem' }}>Rév: {doc.revision}</span>
                                                        )}
                                                    </td>
                                                    <td>
                                                        <span className="badge rounded-pill" style={{ ...getCategorieStyle(), padding: '0.45em 0.85em' }}>{doc.categorie || "Non définie"}</span>
                                                    </td>
                                                    <td className="text-muted small fw-medium">
                                                        {doc.date_livraison ? `📅 ${doc.date_livraison}` : "--"}
                                                    </td>
                                                    <td>
                                                        <span className="badge rounded-pill" style={{ ...getStatutStyle(doc.statut_interne), padding: '0.45em 0.85em' }}>{doc.statut_interne || "À faire"}</span>
                                                    </td>
                                                    <td className="px-4">
                                                        {estChef ? (
                                                            <select 
                                                                className="form-select form-select-sm fw-semibold shadow-none" 
                                                                style={{ borderColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#198754' : '#dee2e6', backgroundColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#f8fff9' : '#ffffff', cursor: 'pointer' }}
                                                                value={doc.assigne_a || ""}
                                                                onChange={(e) => handleAssignation(doc.id, e.target.value)}
                                                            >
                                                                <option value="">-- Non assigné --</option>
                                                                {equipe.map((membre) => <option key={membre.id} value={membre.nom_complet}>{membre.nom_complet} ({membre.role ? membre.role.toUpperCase() : ''})</option>)}
                                                            </select>
                                                        ) : (
                                                            <span className="fw-semibold text-secondary small">{doc.assigne_a && doc.assigne_a !== "Non assigné" ? `👤 ${doc.assigne_a}` : "En attente d'assignation"}</span>
                                                        )}
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center text-muted py-5">Aucun document ne correspond à vos filtres.</td>
                                            </tr>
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

            {showSyncModal && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold" style={{ color: '#2c3e50' }}>Mise à jour via Rapport Excel</h5>
                                <button type="button" className="btn-close" onClick={() => setShowSyncModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <p className="text-muted small mb-4">
                                    Importez le dernier rapport du client. Le système mettra à jour automatiquement les statuts, révisions et dates de livraison de ce tableau.
                                </p>
                                <form onSubmit={handleSynchronisation}>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold">Nom du Projet</label>
                                        <input type="text" className="form-control" value={nomProjetSync} onChange={(e) => setNomProjetSync(e.target.value)} required />
                                    </div>
                                    <div className="mb-4">
                                        <label className="form-label fw-bold">Fichier Excel (.xlsx)</label>
                                        <input type="file" className="form-control" accept=".xlsx, .xls" onChange={(e) => setFichierSync(e.target.files[0])} required />
                                    </div>
                                    <div className="d-grid mt-4">
                                        <button type="submit" className="btn text-white fw-bold py-2" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }} disabled={uploadEnCours || !fichierSync}>
                                            {uploadEnCours ? "Synchronisation en cours..." : "Mettre à jour les documents"}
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

export default DashboardPage;