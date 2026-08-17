import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import Navbar from '../components/Navbar';
import Sidebar from '../components/Sidebar';

function ProjectsPage() {
    const couleurSGTM = "#E79D24";
    const navigate = useNavigate();

    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { id: null, nom_complet: "Invité", role: "ingenieur" };
    
    const chefId = utilisateurConnecte.id;
    const roleDynamique = utilisateurConnecte.role ? utilisateurConnecte.role.toLowerCase() : "";
    const estChef = roleDynamique.includes('chef');

    const [projets, setProjets] = useState([]);
    const [chargement, setChargement] = useState(true);

    const [showModal, setShowModal] = useState(false);
    const [nomProjet, setNomProjet] = useState('');
    const [fichier, setFichier] = useState(null);
    const [uploadEnCours, setUploadEnCours] = useState(false);

    // --- STATES POUR LE PARTAGE DE PROJET ---
    const [showPartageModal, setShowPartageModal] = useState(false);
    const [projetCiblePartage, setProjetCiblePartage] = useState('');
    const [chefsDisponibles, setChefsDisponibles] = useState([]);
    const [chefSelectionneId, setChefSelectionneId] = useState('');

    const [termeRecherche, setTermeRecherche] = useState('');

    const fetchProjets = () => {
        setChargement(true);
        const urlAPI = chefId ? `http://127.0.0.1:8000/projets?chef_id=${chefId}` : 'http://127.0.0.1:8000/projets';

        axios.get(urlAPI)
            .then((reponse) => {
                const projetsInverses = reponse.data.reverse();
                setProjets(projetsInverses);
                setChargement(false);
            })
            .catch((erreur) => {
                console.error("Erreur lors du chargement des projets :", erreur);
                setChargement(false);
            });
    };

    // Récupérer la liste de tous les utilisateurs pour le partage
    const fetchChefs = () => {
        axios.get('http://127.0.0.1:8000/utilisateurs')
            .then((reponse) => {
                // On ne garde que ceux qui ont le rôle de chef
                const uniquementChefs = reponse.data.filter(u => u.role && u.role.toLowerCase().includes('chef'));
                setChefsDisponibles(uniquementChefs);
            })
            .catch((err) => console.error("Erreur chargement chefs :", err));
    };

    useEffect(() => {
        fetchProjets();
        fetchChefs();
    }, []);

    const handleUpload = async (e) => {
        e.preventDefault();

        if (!nomProjet || !fichier) {
            alert("Veuillez entrer un nom de projet et sélectionner un fichier !");
            return;
        }

        setUploadEnCours(true);
        const formData = new FormData();
        formData.append("nom_projet", nomProjet);
        formData.append("chef_id", chefId); 
        formData.append("fichier", fichier);

        try {
            await axios.post('http://127.0.0.1:8000/upload-documents', formData, {
                headers: { 'Content-Type': 'multipart/form-data' }
            });
            
            setShowModal(false);
            setNomProjet('');
            setFichier(null);
            setUploadEnCours(false);
            fetchProjets(); 
        } catch (erreur) {
            console.error("Erreur d'upload :", erreur);
            alert("Une erreur est survenue lors de la création du projet.");
            setUploadEnCours(false);
        }
    };

    // --- FONCTION POUR PARTAGER LE PROJET ---
    const handlePartagerSubmit = async (e) => {
        e.preventDefault();
        if (!chefSelectionneId) return alert("Veuillez sélectionner un chef.");

        try {
            await axios.post('http://127.0.0.1:8000/projets/partager', {
                nom_projet: projetCiblePartage,
                chef_id: parseInt(chefSelectionneId)
            });
            alert(`✅ Projet "${projetCiblePartage}" partagé avec succès !`);
            setShowPartageModal(false);
            setChefSelectionneId('');
        } catch (err) {
            console.error(err);
            alert("❌ Erreur lors du partage du projet.");
        }
    };

    const handleArchiverProjet = async (nomProjet) => {
        if (window.confirm(`Voulez-vous archiver le projet "${nomProjet}" ? Il n'apparaîtra plus sur votre tableau de bord.`)) {
            try {
                await axios.put(`http://127.0.0.1:8000/projets/${nomProjet}/archiver`);
                fetchProjets(); 
            } catch (erreur) {
                console.error("Erreur lors de l'archivage :", erreur);
                alert("Impossible d'archiver ce projet.");
            }
        }
    };

    const handleSupprimerPhysique = async (nomProjet) => {
        if (window.confirm(`⚠️ DANGER : Voulez-vous DÉTRUIRE DÉFINITIVEMENT le projet "${nomProjet}" et tous ses documents ? Cette action est irréversible.`)) {
            try {
                await axios.delete(`http://127.0.0.1:8000/projets/${nomProjet}/physique`);
                fetchProjets(); 
            } catch (erreur) {
                console.error("Erreur lors de la suppression :", erreur);
                alert("Impossible de supprimer ce projet.");
            }
        }
    };

    const projetsFiltres = projets.filter(projet => 
        projet.nom.toLowerCase().includes(termeRecherche.toLowerCase())
    );

    const getStyleProjet = (statut) => {
        switch (statut) {
            case "Terminé":
                return { bordure: "#10b981", badge: "bg-success" };
            case "En pause":
            case "En retard":
                return { bordure: "#ef4444", badge: "bg-danger" };
            case "En cours":
            default:
                return { bordure: couleurSGTM, badge: "bg-warning text-dark" };
        }
    };

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            
            <Sidebar actif="projets" variante="simple" role={roleDynamique} />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                
                <Navbar />
                
                <div className="p-5 overflow-auto flex-grow-1">
                    
                    <div className="d-flex justify-content-between align-items-center mb-5">
                        
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                    <path d="M9.828 3h3.982a2 2 0 0 1 1.992 2.181l-.637 7A2 2 0 0 1 13.174 14H2.825a2 2 0 0 1-1.991-1.819l-.637-7a1.99 1.99 0 0 1 .342-1.31L.5 3a2 2 0 0 1 2-2h3.672a2 2 0 0 1 1.414.586l.828.828A2 2 0 0 0 9.828 3zm-8.322.12C1.72 3.042 1.95 3 2.19 3h5.396l-.707-.707A1 1 0 0 0 6.172 2H2.5a1 1 0 0 0-1 .981l.006.139z"/>
                                </svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>Portefeuille de Projets</h2>
                                <p className="text-muted mb-0">Sélectionnez un projet pour consulter ses documents associés.</p>
                            </div>
                        </div>
                        
                        <div className="d-flex gap-3 align-items-center">
                            
                            <div className="input-group shadow-sm" style={{ width: '300px', borderRadius: '8px', overflow: 'hidden', backgroundColor: '#ffffff', border: '1px solid #616263' }}>
                                <span className="input-group-text bg-white border-0" style={{ paddingRight: '10px', paddingLeft: '15px' }}>
                                    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="#64748b" viewBox="0 0 16 16">
                                        <path d="M11.742 10.344a6.5 6.5 0 1 0-1.397 1.398h-.001c.03.04.062.078.098.115l3.85 3.85a1 1 0 0 0 1.415-1.414l-3.85-3.85a1.007 1.007 0 0 0-.115-.1zM12 6.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0z"/>
                                    </svg>
                                </span>
                                <input 
                                    type="text" 
                                    className="form-control border-0 shadow-none bg-white" 
                                    placeholder="Rechercher un projet..." 
                                    value={termeRecherche}
                                    onChange={(e) => setTermeRecherche(e.target.value)}
                                    style={{ fontSize: '0.95rem' }}
                                />
                            </div>

                            {estChef && (
                                <button 
                                    className="btn fw-bold shadow-sm text-white" 
                                    style={{ backgroundColor: couleurSGTM, borderRadius: '8px', padding: '0.5rem 1rem' }}
                                    onClick={() => setShowModal(true)}
                                >
                                    + Nouveau Projet
                                </button>
                            )}
                        </div>
                    </div>
                    
                    {chargement ? (
                        <div className="text-center text-muted py-5">
                            <div className="spinner-border text-warning mb-3" role="status"></div>
                            <div>Chargement des projets depuis la base SGTM...</div>
                        </div>
                    ) : (
                        <div className="row g-4">
                            {projetsFiltres.length > 0 ? (
                                projetsFiltres.map((projet) => {
                                    const styleActuel = getStyleProjet(projet.statut);

                                    return (
                                        <div className="col-md-6 col-lg-4" key={projet.id}>
                                            <div className="card h-100 border-0 shadow-sm" 
                                                 style={{ 
                                                     backgroundColor: '#ffffff', 
                                                     borderTop: `5px solid ${styleActuel.bordure}`, 
                                                     borderRadius: '12px', 
                                                     transition: 'transform 0.2s, box-shadow 0.2s', 
                                                     cursor: 'pointer' 
                                                 }}
                                                 onMouseOver={(e) => { e.currentTarget.style.transform = 'translateY(-5px)'; e.currentTarget.style.boxShadow = '0 10px 20px rgba(0,0,0,0.08)'; }}
                                                 onMouseOut={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.05)'; }}>
                                                
                                                <div className="card-body p-4 position-relative">
                                                    
                                                    {/* 👇 BOUTONS DE GESTION (Archiver, Supprimer ET Partager) 👇 */}
                                                    {estChef && (
                                                        <div className="position-absolute d-flex gap-1" style={{ top: '15px', right: '15px' }}>
                                                            
                                                            {/* Bouton Partager avec un autre chef */}
                                                            <button 
                                                                className="btn btn-sm btn-outline-primary border-0" 
                                                                onClick={(e) => { 
                                                                    e.stopPropagation(); 
                                                                    setProjetCiblePartage(projet.nom); 
                                                                    setShowPartageModal(true); 
                                                                }}
                                                                title="Partager ce projet avec un autre chef"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                                                    <path d="M7 14s-1 0-1-1 1-4 5-4 5 3 5 4-1 1-1 1H7zm4-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                                                                    <path fillRule="evenodd" d="M5.216 14A2.238 2.238 0 0 1 5 13c0-1.354.68-2.35 1.136-2.97C4.89 9.523 3.292 9 2 9c-1.433 0-3 1.5-3 3v1h6.216z"/>
                                                                    <path d="M13 5v1h1V5h1V4h-1V3h-1v1h-1v1h1z"/>
                                                                </svg>
                                                            </button>

                                                            <button 
                                                                className="btn btn-sm btn-outline-warning border-0" 
                                                                onClick={(e) => { e.stopPropagation(); handleArchiverProjet(projet.nom); }}
                                                                title="Archiver le projet"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                                                    <path d="M0 2a1 1 0 0 1 1-1h14a1 1 0 0 1 1 1v2a1 1 0 0 1-1 1v7.5a2.5 2.5 0 0 1-2.5 2.5h-9A2.5 2.5 0 0 1 1 12.5V5a1 1 0 0 1-1-1V2zm2 3v7.5A1.5 1.5 0 0 0 3.5 14h9a1.5 1.5 0 0 0 1.5-1.5V5H2zm13-3H1v2h14V2zM5 7.5a.5.5 0 0 1 .5-.5h5a.5.5 0 0 1 0 1h-5a.5.5 0 0 1-.5-.5z"/>
                                                                </svg>
                                                            </button>

                                                            <button 
                                                                className="btn btn-sm btn-outline-danger border-0" 
                                                                onClick={(e) => { e.stopPropagation(); handleSupprimerPhysique(projet.nom); }}
                                                                title="Supprimer définitivement"
                                                            >
                                                                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                                                    <path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/>
                                                                    <path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/>
                                                                </svg>
                                                            </button>
                                                        </div>
                                                    )}

                                                    <div className="d-flex justify-content-between align-items-start mb-3" style={{ paddingRight: '90px' }}>
                                                        <span className="badge bg-light text-secondary border">Client SGTM</span>
                                                        <span className={`badge ${styleActuel.badge}`} style={projet.statut !== 'Terminé' && projet.statut !== 'En pause' ? { backgroundColor: '#fef3c7', color: '#b45309' } : {}}>{projet.statut || "En cours"}</span>
                                                    </div>
                                                    
                                                    <h4 className="card-title fw-bold mb-3" style={{ color: '#2c3e50' }}>{projet.nom}</h4>
                                                    
                                                    <div className="d-flex align-items-center text-muted mb-4">
                                                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="me-2" viewBox="0 0 16 16"><path d="M14 4.5V14a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V2a2 2 0 0 1 2-2h5.5L14 4.5zm-3 0A1.5 1.5 0 0 1 9.5 3V1H4a1 1 0 0 0-1 1v12a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1V4.5h-2z"/></svg>
                                                        <span>{projet.nb_documents} documents stockés</span>
                                                    </div>
                                                    
                                                    <button 
                                                        className="btn w-100 fw-semibold text-white shadow-sm" 
                                                        style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }}
                                                        onClick={() => navigate(`/dashboard?projet=${projet.nom}`)}
                                                    >
                                                        Ouvrir le projet ➔
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                <div className="col-12 text-center text-muted py-5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" fill="#cbd5e1" className="mb-3" viewBox="0 0 16 16">
                                        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM7 4a1 1 0 0 1 2 0v4.5a.5.5 0 0 1-.146.354l-2 2a.5.5 0 0 1-.708-.708L8 8.293V4z"/>
                                    </svg>
                                    <h5>Aucun projet trouvé.</h5>
                                    {termeRecherche ? (
                                        <p>Aucun résultat pour "<strong>{termeRecherche}</strong>". Essayez un autre mot-clé.</p>
                                    ) : (
                                        <p>Cliquez sur "+ Nouveau Projet" pour commencer.</p>
                                    )}
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            {/* MODAL : CRÉER UN PROJET */}
            {showModal && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold">Créer un Nouveau Projet</h5>
                                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <form onSubmit={handleUpload}>
                                    <div className="mb-4">
                                        <label className="form-label fw-semibold">Nom du Projet</label>
                                        <input 
                                            type="text" 
                                            className="form-control" 
                                            placeholder="Ex: Projet Port Dakhla"
                                            value={nomProjet}
                                            onChange={(e) => setNomProjet(e.target.value)}
                                            required
                                        />
                                    </div>
                                    
                                    {/* 👇 LE BOUTON DE TÉLÉCHARGEMENT INTÉGRÉ 👇 */}
                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-2">
                                            <label className="form-label fw-semibold mb-0">Fichier de base (Excel)</label>
                                            <a 
                                                href="http://127.0.0.1:8000/download-template" 
                                                download="Template_SGTM.xlsx"
                                                className="btn btn-sm text-success border-success bg-white d-flex align-items-center gap-1 shadow-sm fw-bold"
                                                title="Télécharger le modèle Excel vierge"
                                            >
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" fill="currentColor" viewBox="0 0 16 16">
                                                    <path d="M.5 9.9a.5.5 0 0 1 .5.5v2.5a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-2.5a.5.5 0 0 1 1 0v2.5a2 2 0 0 1-2 2H2a2 2 0 0 1-2-2v-2.5a.5.5 0 0 1 .5-.5z"/>
                                                    <path d="M7.646 11.854a.5.5 0 0 0 .708 0l3-3a.5.5 0 0 0-.708-.708L8.5 10.293V1.5a.5.5 0 0 0-1 0v8.793L5.354 8.146a.5.5 0 1 0-.708.708l3 3z"/>
                                                </svg>
                                                Télécharger Modèle
                                            </a>
                                        </div>
                                        <input 
                                            type="file" 
                                            className="form-control" 
                                            accept=".xlsx, .xls"
                                            onChange={(e) => setFichier(e.target.files[0])}
                                            required
                                        />
                                        <small className="text-muted mt-1 d-block">Remplissez le modèle Excel vierge puis importez-le ici.</small>
                                    </div>

                                    <div className="d-grid mt-4">
                                        <button type="submit" className="btn text-white fw-bold py-2" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }} disabled={uploadEnCours}>
                                            {uploadEnCours ? "Création..." : "Créer et Importer"}
                                        </button>
                                    </div>
                                </form>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* 👇 MODAL : PARTAGER LE PROJET AVEC UN AUTRE CHEF 👇 */}
            {showPartageModal && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0">
                                <h5 className="modal-title fw-bold">Partager le projet : {projetCiblePartage}</h5>
                                <button type="button" className="btn-close" onClick={() => setShowPartageModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <form onSubmit={handlePartagerSubmit}>
                                    <div className="mb-4">
                                        <label className="form-label fw-semibold">Sélectionner un Chef de Projet</label>
                                        <select 
                                            className="form-select"
                                            value={chefSelectionneId}
                                            onChange={(e) => setChefSelectionneId(e.target.value)}
                                            required
                                        >
                                            <option value="">-- Choisir un collègue --</option>
                                            {chefsDisponibles.map(chef => (
                                                <option key={chef.id} value={chef.id}>
                                                    {chef.nom_complet} ({chef.email})
                                                </option>
                                            ))}
                                        </select>
                                    </div>
                                    <div className="d-grid">
                                        <button type="submit" className="btn text-white fw-bold py-2" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }}>
                                            Accorder l'accès au projet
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

export default ProjectsPage;