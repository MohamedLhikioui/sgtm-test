import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

// ICONES SVG
const IconEdit = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M15.502 1.94a.5.5 0 0 1 0 .706L14.459 3.69l-2-2L13.502.646a.5.5 0 0 1 .707 0l1.293 1.293zm-1.75 2.456-2-2L4.939 9.21a.5.5 0 0 0-.121.196l-.805 2.414a.25.25 0 0 0 .316.316l2.414-.805a.5.5 0 0 0 .196-.12l6.813-6.814z"/><path fillRule="evenodd" d="M1 13.5A1.5 1.5 0 0 0 2.5 15h11a1.5 1.5 0 0 0 1.5-1.5v-6a.5.5 0 0 0-1 0v6a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5v-11a.5.5 0 0 1 .5-.5H9a.5.5 0 0 0 0-1H2.5A1.5 1.5 0 0 0 1 2.5v11z"/></svg>;
const IconTrash = () => <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16"><path d="M5.5 5.5A.5.5 0 0 1 6 6v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm2.5 0a.5.5 0 0 1 .5.5v6a.5.5 0 0 1-1 0V6a.5.5 0 0 1 .5-.5zm3 .5a.5.5 0 0 0-1 0v6a.5.5 0 0 0 1 0V6z"/><path fillRule="evenodd" d="M14.5 3a1 1 0 0 1-1 1H13v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V4h-.5a1 1 0 0 1-1-1V2a1 1 0 0 1 1-1H6a1 1 0 0 1 1-1h2a1 1 0 0 1 1 1h3.5a1 1 0 0 1 1 1v1zM4.118 4 4 4.059V13a1 1 0 0 0 1 1h6a1 1 0 0 0 1-1V4.059L11.882 4H4.118zM2.5 3V2h11v1h-11z"/></svg>;

function ProfilPage() {
    const couleurSGTM = "#E79D24";
    const fondTransparentSGTM = "rgba(231, 157, 36, 0.15)"; 

    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur", email: "" };
    const roleDynamique = utilisateurConnecte.role || "";
    const roleMinuscule = roleDynamique.toLowerCase();
    
    // VERIFICATION DES DROITS
    const estVraiChef = roleMinuscule.includes('chef');

    // ETATS DE CREATION
    const [nomComplet, setNomComplet] = useState('');
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [roleNouveau, setRoleNouveau] = useState('');
    
    // ETATS D'EDITION (NOUVEAU)
    const [showEditModal, setShowEditModal] = useState(false);
    const [membreAEditer, setMembreAEditer] = useState(null);
    const [editForm, setEditForm] = useState({ nom_complet: '', email: '', role: '', mot_de_passe: '' });

    // ETATS GENERAUX
    const [succesMsg, setSuccesMsg] = useState('');
    const [erreurMsg, setErreurMsg] = useState('');
    const [chargement, setChargement] = useState(false);
    const [membres, setMembres] = useState([]);
    const [recherche, setRecherche] = useState('');
    const [filtreRole, setFiltreRole] = useState('Tous');
    const [pageCourante, setPageCourante] = useState(1);
    const elementsParPage = 5; 

    // LECTURE DES DONNEES
    const fetchMembres = async () => {
        try {
            const reponse = await axios.get('http://127.0.0.1:8000/utilisateurs');
            setMembres(reponse.data);
        } catch (erreur) {
            console.error("Erreur lors de la récupération de l'équipe :", erreur);
        }
    };

    useEffect(() => {
        fetchMembres();
    }, []);

    useEffect(() => {
        setPageCourante(1);
    }, [recherche, filtreRole]);

    // AJOUT D'UN MEMBRE
    const handleAjouterMembre = async (e) => {
        e.preventDefault();
        setChargement(true);
        setSuccesMsg('');
        setErreurMsg('');

        try {
            await axios.post('http://127.0.0.1:8000/utilisateurs', {
                nom_complet: nomComplet,
                email: email,
                mot_de_passe: motDePasse,
                role: roleNouveau
            });

            setSuccesMsg(`Le membre "${nomComplet}" a été ajouté avec succès.`);
            setNomComplet('');
            setEmail('');
            setMotDePasse('');
            setRoleNouveau('');
            setChargement(false);
            fetchMembres(); 
        } catch (err) {
            setErreurMsg(err.response?.data?.detail || "Une erreur est survenue lors de l'ajout.");
            setChargement(false);
        }
    };

    // SUPPRESSION D'UN MEMBRE
    const handleSupprimerMembre = async (id, nom) => {
        if (window.confirm(`Êtes-vous sûr de vouloir supprimer définitivement ${nom} de l'équipe ?`)) {
            try {
                await axios.delete(`http://127.0.0.1:8000/utilisateurs/${id}`);
                fetchMembres(); 
            } catch (erreur) {
                alert("Impossible de supprimer ce membre.");
            }
        }
    };

    // MODIFICATION D'UN MEMBRE (NOUVEAU)
    const openEditModal = (membre) => {
        setMembreAEditer(membre);
        setEditForm({
            nom_complet: membre.nom_complet,
            email: membre.email,
            role: membre.role || '',
            mot_de_passe: '' // Laisse vide par defaut pour ne pas l'ecraser accidentellement
        });
        setShowEditModal(true);
    };

    const handleModifierMembre = async (e) => {
        e.preventDefault();
        setChargement(true);
        
        try {
            await axios.put(`http://127.0.0.1:8000/utilisateurs/${membreAEditer.id}`, editForm);
            setShowEditModal(false);
            setMembreAEditer(null);
            fetchMembres();
        } catch (err) {
            alert("Erreur lors de la modification de l'utilisateur.");
        } finally {
            setChargement(false);
        }
    };

    // FILTRAGE ET PAGINATION
    const rolesDisponibles = ["Tous", ...new Set(membres.map(m => m.role ? m.role.toLowerCase() : 'non défini'))];

    const membresFiltres = membres.filter(membre => {
        const matchRecherche = membre.nom_complet.toLowerCase().includes(recherche.toLowerCase()) || 
                               membre.email.toLowerCase().includes(recherche.toLowerCase());
        
        const roleMembre = membre.role ? membre.role.toLowerCase() : 'non défini';
        const matchRole = filtreRole === 'Tous' || roleMembre === filtreRole;

        return matchRecherche && matchRole;
    });

    const indexDernierMembre = pageCourante * elementsParPage;
    const indexPremierMembre = indexDernierMembre - elementsParPage;
    const membresPagines = membresFiltres.slice(indexPremierMembre, indexDernierMembre);
    const nombreTotalPages = Math.ceil(membresFiltres.length / elementsParPage) || 1;

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            
            <Sidebar actif="profil" variante="complet" role={roleDynamique} />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                
                <Navbar />
                
                <div className="p-5 overflow-auto flex-grow-1">
                    
                    <div className="d-flex align-items-center gap-3 mb-4">
                        <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                <path d="M3 14s-1 0-1-1 1-4 6-4 6 3 6 4-1 1-1 1H3zm5-6a3 3 0 1 0 0-6 3 3 0 0 0 0 6z"/>
                            </svg>
                        </div>
                        <div>
                            <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>Mon Profil & Gestion</h2>
                            <p className="text-muted mb-0">Consultez vos informations personnelles et gérez les accès de l'équipe.</p>
                        </div>
                    </div>

                    <div className="row g-4">
                        {/* CARTE INFOS PERSONNELLES */}
                        <div className={estVraiChef ? "col-md-5" : "col-md-12"}>
                            <div className="card shadow-sm border-0 h-100" style={{ borderRadius: '12px', backgroundColor: fondTransparentSGTM }}>
                                <div className="card-body p-4 text-center">
                                    <div className="rounded-circle text-white d-flex align-items-center justify-content-center mx-auto mb-3 shadow" style={{ width: '80px', height: '80px', backgroundColor: couleurSGTM, fontSize: '2rem', fontWeight: 'bold' }}>
                                        {utilisateurConnecte.nom_complet.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                    </div>
                                    <h4 className="fw-bold text-dark">{utilisateurConnecte.nom_complet}</h4>
                                    <p className="text-muted mb-3">{utilisateurConnecte.email}</p>
                                    <span className="badge px-3 py-2 rounded-pill bg-white shadow-sm" style={{ color: couleurSGTM, border: `1px solid ${couleurSGTM}` }}>
                                        {roleDynamique.toUpperCase()}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* CARTE AJOUT (UNIQUEMENT POUR LE CHEF) */}
                        {estVraiChef && (
                            <div className="col-md-7">
                                <div className="card shadow-sm border-0 h-100" style={{ borderRadius: '12px', backgroundColor: fondTransparentSGTM }}>
                                    <div className="card-body p-4">
                                        <h5 className="fw-bold mb-3" style={{ color: '#1e293b' }}>Ajouter un nouveau membre</h5>
                                        {succesMsg && <div className="alert alert-success py-2 small bg-white shadow-sm border-0">{succesMsg}</div>}
                                        {erreurMsg && <div className="alert alert-danger py-2 small bg-white shadow-sm border-0">{erreurMsg}</div>}
                                        <form onSubmit={handleAjouterMembre}>
                                            <div className="row">
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label fw-semibold small text-dark">Nom complet</label>
                                                    <input type="text" className="form-control border-0 shadow-sm bg-white" value={nomComplet} onChange={(e) => setNomComplet(e.target.value)} required />
                                                </div>
                                                <div className="col-md-6 mb-3">
                                                    <label className="form-label fw-semibold small text-dark">Email</label>
                                                    <input type="email" className="form-control border-0 shadow-sm bg-white" value={email} onChange={(e) => setEmail(e.target.value)} required />
                                                </div>
                                            </div>
                                            <div className="row mb-3">
                                                <div className="col-md-6">
                                                    <label className="form-label fw-semibold small text-dark">Mot de passe</label>
                                                    <input type="password" className="form-control border-0 shadow-sm bg-white" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} required />
                                                </div>
                                                <div className="col-md-6">
                                                    <label className="form-label fw-semibold small text-dark">Rôle</label>
                                                    <input type="text" className="form-control border-0 shadow-sm bg-white" value={roleNouveau} onChange={(e) => setRoleNouveau(e.target.value)} list="roles-suggestions" required />
                                                    <datalist id="roles-suggestions">
                                                        <option value="Ingénieur" />
                                                        <option value="Responsable" />
                                                        <option value="Chef de Projet" />
                                                    </datalist>
                                                </div>
                                            </div>
                                            <button type="submit" className="btn text-white fw-bold w-100 py-2 shadow-sm mt-2" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }} disabled={chargement}>
                                                {chargement ? <span className="spinner-border spinner-border-sm"></span> : "Créer le compte"}
                                            </button>
                                        </form>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* TABLEAU DES UTILISATEURS */}
                    <div className="row mt-4 mb-4">
                        <div className="col-12">
                            <div className="card shadow-sm border-0" style={{ borderRadius: '12px', backgroundColor: fondTransparentSGTM }}>
                                <div className="card-body p-4">
                                    
                                    <div className="d-flex justify-content-between align-items-center border-bottom border-secondary border-opacity-25 pb-3 mb-3 flex-wrap gap-3">
                                        <h5 className="fw-bold mb-0" style={{ color: '#1e293b' }}>
                                            Annuaire de l'équipe ({membres.length})
                                        </h5>
                                        
                                        <div className="d-flex gap-2" style={{ minWidth: '350px' }}>
                                            <input 
                                                type="text" 
                                                className="form-control border-0 shadow-sm bg-white" 
                                                placeholder="Rechercher un nom ou email..." 
                                                value={recherche}
                                                onChange={(e) => setRecherche(e.target.value)}
                                            />
                                            <select 
                                                className="form-select border-0 shadow-sm bg-white" 
                                                style={{ width: '180px' }}
                                                value={filtreRole}
                                                onChange={(e) => setFiltreRole(e.target.value)}
                                            >
                                                {rolesDisponibles.map((r, idx) => (
                                                    <option key={idx} value={r}>{r.charAt(0).toUpperCase() + r.slice(1)}</option>
                                                ))}
                                            </select>
                                        </div>
                                    </div>
                                    
                                    <div className="table-responsive bg-white rounded-3 p-2 shadow-sm">
                                        <table className="table align-middle table-hover mb-0">
                                            <thead>
                                                <tr>
                                                    <th className="small text-uppercase fw-bold text-muted py-2 border-0">Nom Complet</th>
                                                    <th className="small text-uppercase fw-bold text-muted py-2 border-0">Adresse Email</th>
                                                    <th className="small text-uppercase fw-bold text-muted py-2 border-0 text-center">Rôle SGTM</th>
                                                    {estVraiChef && <th className="border-0 text-end pe-3">Actions</th>}
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {membresPagines.length > 0 ? membresPagines.map((membre) => (
                                                    <tr key={membre.id} style={{ borderBottom: '1px solid #f8fafc' }}>
                                                        <td className="fw-semibold text-dark py-3">
                                                            <div className="d-flex align-items-center gap-3">
                                                                <div className="rounded-circle text-white d-flex align-items-center justify-content-center shadow-sm" 
                                                                     style={{ width: '35px', height: '35px', backgroundColor: '#334155', fontSize: '0.8rem', fontWeight: 'bold' }}>
                                                                    {membre.nom_complet.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                                                                </div>
                                                                {membre.nom_complet}
                                                            </div>
                                                        </td>
                                                        <td className="text-muted">{membre.email}</td>
                                                        <td className="text-center">
                                                            <span className="badge px-3 py-2 rounded-pill bg-white shadow-sm" style={{ color: couleurSGTM, border: `1px solid ${couleurSGTM}` }}>
                                                                {membre.role ? membre.role.toUpperCase() : 'NON DÉFINI'}
                                                            </span>
                                                        </td>
                                                        
                                                        {estVraiChef && (
                                                            <td className="text-end pe-3">
                                                                <button 
                                                                    onClick={() => openEditModal(membre)}
                                                                    className="btn btn-sm btn-outline-primary border-0 me-2"
                                                                    title="Modifier ce membre"
                                                                >
                                                                    <IconEdit />
                                                                </button>
                                                                <button 
                                                                    onClick={() => handleSupprimerMembre(membre.id, membre.nom_complet)}
                                                                    className="btn btn-sm btn-outline-danger border-0"
                                                                    title="Supprimer ce membre"
                                                                >
                                                                    <IconTrash />
                                                                </button>
                                                            </td>
                                                        )}
                                                    </tr>
                                                )) : (
                                                    <tr>
                                                        <td colSpan={estVraiChef ? "4" : "3"} className="text-center py-4 text-muted">Aucun collaborateur trouvé pour cette recherche.</td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>

                                    {membresFiltres.length > elementsParPage && (
                                        <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top border-secondary border-opacity-25">
                                            <span className="small text-muted">
                                                Affichage {indexPremierMembre + 1} à {Math.min(indexDernierMembre, membresFiltres.length)} sur {membresFiltres.length}
                                            </span>
                                            <div className="d-flex gap-2">
                                                <button 
                                                    className="btn btn-sm btn-light border shadow-sm bg-white"
                                                    disabled={pageCourante === 1}
                                                    onClick={() => setPageCourante(pageCourante - 1)}
                                                >
                                                    Précédent
                                                </button>
                                                <span className="btn btn-sm bg-white text-dark fw-bold border shadow-sm" style={{ pointerEvents: 'none' }}>
                                                    Page {pageCourante} / {nombreTotalPages}
                                                </span>
                                                <button 
                                                    className="btn btn-sm btn-light border shadow-sm bg-white"
                                                    disabled={pageCourante === nombreTotalPages}
                                                    onClick={() => setPageCourante(pageCourante + 1)}
                                                >
                                                    Suivant
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* MODALE D'EDITION (UNIQUEMENT POUR LE CHEF) */}
            {showEditModal && membreAEditer && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4">
                                <h5 className="modal-title fw-bold text-dark">Modifier l'utilisateur</h5>
                                <button type="button" className="btn-close" onClick={() => setShowEditModal(false)}></button>
                            </div>
                            <form onSubmit={handleModifierMembre}>
                                <div className="modal-body p-4">
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small text-muted">Nom complet</label>
                                        <input type="text" className="form-control" required value={editForm.nom_complet} onChange={(e) => setEditForm({ ...editForm, nom_complet: e.target.value })} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small text-muted">Email</label>
                                        <input type="email" className="form-control" required value={editForm.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label fw-bold small text-muted">Rôle</label>
                                        <select className="form-select" required value={editForm.role} onChange={(e) => setEditForm({ ...editForm, role: e.target.value })}>
                                            <option value="Ingénieur">Ingénieur</option>
                                            <option value="Responsable">Responsable</option>
                                            <option value="Chef de Projet">Chef de Projet</option>
                                        </select>
                                    </div>
                                    <div className="mb-2">
                                        <label className="form-label fw-bold small text-muted">Nouveau mot de passe (Optionnel)</label>
                                        <input type="password" className="form-control" placeholder="Laissez vide pour conserver l'actuel" value={editForm.mot_de_passe} onChange={(e) => setEditForm({ ...editForm, mot_de_passe: e.target.value })} />
                                    </div>
                                </div>
                                <div className="modal-footer border-0 pt-0 pb-4 px-4 d-flex justify-content-end gap-2">
                                    <button type="button" className="btn btn-light fw-bold text-secondary border rounded-pill shadow-sm" onClick={() => setShowEditModal(false)}>Annuler</button>
                                    <button type="submit" className="btn text-white fw-bold shadow-sm rounded-pill" style={{ backgroundColor: couleurSGTM }} disabled={chargement}>
                                        {chargement ? "Enregistrement..." : "Sauvegarder"}
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default ProfilPage;