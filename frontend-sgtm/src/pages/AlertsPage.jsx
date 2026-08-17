import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

function AlertesPage() {
    const couleurSGTM = "#E79D24";
    const utilisateurConnecte = JSON.parse(localStorage.getItem('utilisateurSGTM')) || { nom_complet: "Invité", role: "ingenieur" };
    const roleDynamique = utilisateurConnecte.role || "";
    const nomUtilisateur = utilisateurConnecte.nom_complet;

    const [messages, setMessages] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);

    const [ongletActif, setOngletActif] = useState('reception');

    const [showModal, setShowModal] = useState(false);
    const [destinataire, setDestinataire] = useState('');
    const [priorite, setPriorite] = useState('Normale');
    const [objet, setObjet] = useState('');
    const [contenu, setContenu] = useState('');
    const [envoiEnCours, setEnvoiEnCours] = useState(false);

    const [messageALire, setMessageALire] = useState(null);

    const fetchData = async () => {
        setChargement(true);
        try {
            const [reponseMessages, reponseEquipe] = await Promise.all([
                axios.get('http://127.0.0.1:8000/messages').catch(() => ({ data: [] })), 
                axios.get('http://127.0.0.1:8000/utilisateurs').catch(() => ({ data: [] }))
            ]);
            
            setMessages(reponseMessages.data);
            setEquipe(reponseEquipe.data);
            setChargement(false);
        } catch (erreur) {
            console.error("Erreur de chargement :", erreur);
            setChargement(false);
        }
    };

    useEffect(() => {
        fetchData();
    }, []);

    const handleEnvoyer = async (e) => {
        e.preventDefault();
        setEnvoiEnCours(true);

        try {
            await axios.post('http://127.0.0.1:8000/messages', {
                expediteur: nomUtilisateur,
                destinataire: destinataire,
                priorite: priorite,
                objet: objet,
                contenu: contenu,
                date_envoi: new Date().toISOString()
            });

            setDestinataire('');
            setPriorite('Normale');
            setObjet('');
            setContenu('');
            setShowModal(false);
            setEnvoiEnCours(false);
            
            setOngletActif('envois');
            fetchData();
            
        } catch (erreur) {
            alert("Erreur lors de l'envoi du message.");
            console.error(erreur);
            setEnvoiEnCours(false);
        }
    };

    // 👇 FONCTION CLEF : Marque le message comme lu et met à jour l'interface en temps réel
    const handleLireMessage = async (msg) => {
        setMessageALire(msg);
        
        if (!msg.est_lu && (msg.destinataire === nomUtilisateur || msg.destinataire === "Tous")) {
            try {
                await axios.put(`http://127.0.0.1:8000/messages/${msg.id}/lu`);
                setMessages(messages.map(m => m.id === msg.id ? { ...m, est_lu: true } : m));
                window.dispatchEvent(new Event('messageLu')); // Actualise le badge de la Sidebar
            } catch (erreur) {
                console.error("Erreur lors de la mise à jour du statut lu", erreur);
            }
        }
    };

    const messagesRecus = messages.filter(msg => msg.destinataire === nomUtilisateur || msg.destinataire === "Tous");
    const messagesEnvoyes = messages.filter(msg => msg.expediteur === nomUtilisateur);
    const messagesAffiches = ongletActif === 'reception' ? messagesRecus : messagesEnvoyes;

    const getPrioriteStyle = (prio) => {
        switch (prio) {
            case 'Urgente': return 'bg-danger';
            case 'Haute': return 'bg-warning text-dark';
            default: return 'bg-info text-white';
        }
    };

    const roleMinuscule = roleDynamique.toLowerCase();
    const estChefOuResponsable = roleMinuscule.includes('chef') || roleMinuscule.includes('responsable');

    const equipeSansMoi = equipe.filter(membre => membre.nom_complet !== nomUtilisateur);
    const listeSuperieurs = equipeSansMoi.filter(membre => {
        if (!membre.role) return false;
        const r = membre.role.toLowerCase();
        return r.includes('chef') || r.includes('responsable');
    });

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            
            <Sidebar actif="alertes" variante="complet" role={roleDynamique} />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                
                <Navbar />
                
                <div className="p-5 overflow-auto flex-grow-1">
                    
                    <div className="d-flex justify-content-between align-items-center mb-4">
                        <div className="d-flex align-items-center gap-3">
                            <div className="d-flex justify-content-center align-items-center bg-white shadow-sm" style={{ width: '50px', height: '50px', borderRadius: '12px', border: `2px solid ${couleurSGTM}` }}>
                                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" fill={couleurSGTM} viewBox="0 0 16 16">
                                    <path d="M2 2a2 2 0 0 0-2 2v8.01A2 2 0 0 0 2 14h5.5l3.5 3.5v-3.5H14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H2zm1 3h8a.5.5 0 0 1 0 1H3a.5.5 0 0 1 0-1zm0 2.5h8a.5.5 0 0 1 0 1H3a.5.5 0 0 1 0-1zm0 2.5h5a.5.5 0 0 1 0 1H3a.5.5 0 0 1 0-1z"/>
                                </svg>
                            </div>
                            <div>
                                <h2 className="fw-bold mb-1" style={{ color: '#1e293b', letterSpacing: '-0.5px' }}>Communications & Alertes</h2>
                                <p className="text-muted mb-0">Messagerie interne : Communiquez directement concernant le projet.</p>
                            </div>
                        </div>
                        
                        <button 
                            className="btn fw-bold shadow text-white d-flex align-items-center gap-2 px-4 py-2" 
                            style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }}
                            onClick={() => setShowModal(true)}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" viewBox="0 0 16 16">
                                <path d="M15.964.686a.5.5 0 0 0-.65-.65L.767 5.855H.766l-.452.18a.5.5 0 0 0-.082.887l.41.26.001.002 4.995 3.178 3.178 4.995.002.002.26.41a.5.5 0 0 0 .886-.083l6-15Zm-1.833 1.89L6.637 10.07l-.215-.338a.5.5 0 0 0-.154-.154l-.338-.215 7.494-7.494 1.178-.471-.47 1.178Z"/>
                            </svg>
                            Nouveau Message
                        </button>
                    </div>

                    <div className="d-flex gap-3 mb-4 border-bottom pb-2">
                        <button 
                            className={`btn fw-bold px-4 rounded-pill d-flex align-items-center ${ongletActif === 'reception' ? 'btn-dark' : 'btn-light text-muted'}`}
                            onClick={() => setOngletActif('reception')}
                            style={{ transition: 'all 0.2s' }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="me-2" viewBox="0 0 16 16">
                                <path d="M4.98 4a.5.5 0 0 0-.39.188L1.54 8H6a.5.5 0 0 1 .5.5 1.5 1.5 0 1 0 3 0A.5.5 0 0 1 10 8h4.46l-3.05-3.812A.5.5 0 0 0 11.02 4H4.98zm-1.17-.437A1.5 1.5 0 0 1 4.98 3h6.04a1.5 1.5 0 0 1 1.17.563l3.7 4.625a.5.5 0 0 1 .106.374l-.39 3.124A1.5 1.5 0 0 1 14.117 13H1.883a1.5 1.5 0 0 1-1.489-1.314l-.39-3.124a.5.5 0 0 1 .106-.374l3.7-4.625z"/>
                            </svg>
                            Boîte de réception 
                            {messagesRecus.filter(m => !m.est_lu).length > 0 && (
                                <span className={`badge ms-2 ${ongletActif === 'reception' ? 'bg-white text-dark' : 'bg-secondary'}`}>
                                    {messagesRecus.filter(m => !m.est_lu).length}
                                </span>
                            )}
                        </button>
                        <button 
                            className={`btn fw-bold px-4 rounded-pill d-flex align-items-center ${ongletActif === 'envois' ? 'btn-dark' : 'btn-light text-muted'}`}
                            onClick={() => setOngletActif('envois')}
                            style={{ transition: 'all 0.2s' }}
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" fill="currentColor" className="me-2" viewBox="0 0 16 16">
                                <path d="M15.854.146a.5.5 0 0 1 .11.54l-5.819 14.547a.75.75 0 0 1-1.329.124l-3.178-4.995L.643 7.184a.75.75 0 0 1 .124-1.33L15.314.037a.5.5 0 0 1 .54.11ZM6.636 10.07l2.761 4.338L14.13 2.576 6.636 10.07Zm6.787-8.201L1.591 6.602l4.339 2.76 7.494-7.493Z"/>
                            </svg>
                            Éléments envoyés
                        </button>
                    </div>

                    <div className="card shadow-sm border-0" style={{ borderRadius: '12px' }}>
                        <div className="card-body p-4">
                            {chargement ? (
                                <div className="text-center py-5">
                                    <div className="spinner-border" style={{ color: couleurSGTM }}></div>
                                </div>
                            ) : messagesAffiches.length > 0 ? (
                                <div className="table-responsive">
                                    <table className="table align-middle table-hover">
                                        <thead>
                                            <tr style={{ borderBottom: `2px solid ${couleurSGTM}` }}>
                                                <th className="small text-uppercase fw-bold py-3 text-muted px-3">
                                                    {ongletActif === 'reception' ? 'De (Expéditeur)' : 'À (Destinataire)'}
                                                </th>
                                                <th className="small text-uppercase fw-bold py-3 text-muted">Objet</th>
                                                <th className="small text-uppercase fw-bold py-3 text-muted">Priorité</th>
                                                <th className="small text-uppercase fw-bold py-3 text-muted">Date</th>
                                                <th className="small text-uppercase fw-bold py-3 text-muted text-end px-4">Action</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {messagesAffiches.map((msg, idx) => (
                                                <tr key={idx} style={{ 
                                                    borderBottom: '1px solid #f1f5f9', 
                                                    cursor: 'pointer',
                                                    backgroundColor: (ongletActif === 'reception' && !msg.est_lu) ? '#f8fafc' : 'transparent',
                                                    fontWeight: (ongletActif === 'reception' && !msg.est_lu) ? 'bold' : 'normal'
                                                }} onClick={() => handleLireMessage(msg)}>
                                                    <td className="px-3" style={{ color: '#1e293b' }}>
                                                        {ongletActif === 'reception' ? msg.expediteur : msg.destinataire}
                                                    </td>
                                                    <td style={{ color: '#334155' }}>{msg.objet}</td>
                                                    <td><span className={`badge rounded-pill ${getPrioriteStyle(msg.priorite)}`}>{msg.priorite}</span></td>
                                                    <td className="text-muted small">
                                                        {new Date(msg.date_envoi).toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                                                    </td>
                                                    <td className="text-end px-4">
                                                        <button className={`btn btn-sm fw-semibold rounded-pill px-3 ${!msg.est_lu && ongletActif === 'reception' ? 'btn-dark' : 'btn-outline-dark'}`} onClick={(e) => { e.stopPropagation(); handleLireMessage(msg); }}>
                                                            Lire
                                                        </button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            ) : (
                                <div className="text-center py-5">
                                    <svg xmlns="http://www.w3.org/2000/svg" width="60" height="60" fill="#cbd5e1" className="mb-3" viewBox="0 0 16 16">
                                        <path d="M2 2a2 2 0 0 0-2 2v8.01A2 2 0 0 0 2 14h5.5l3.5 3.5v-3.5H14a2 2 0 0 0 2-2V4a2 2 0 0 0-2-2H2zm0 1h12a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1H8.5l-2.5 2.5V13H2a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1z"/>
                                    </svg>
                                    <h5 className="fw-bold" style={{ color: '#475569' }}>
                                        {ongletActif === 'reception' ? 'Votre boîte de réception est vide' : 'Aucun message envoyé'}
                                    </h5>
                                    <p className="text-muted mb-0">Vos communications apparaîtront ici.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            {/* MODAL : LECTURE D'UN MESSAGE */}
            {messageALire && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1060 }}>
                    <div className="modal-dialog modal-dialog-centered">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4">
                                <h5 className="modal-title fw-bold" style={{ color: '#1e293b' }}>Lecture du message</h5>
                                <button type="button" className="btn-close shadow-none" onClick={() => setMessageALire(null)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <div className="p-3 mb-4 rounded" style={{ backgroundColor: '#f8fafc', border: '1px solid #e2e8f0' }}>
                                    <div className="mb-2"><strong className="text-muted">De :</strong> <span className="fw-bold text-dark">{messageALire.expediteur}</span></div>
                                    <div className="mb-2"><strong className="text-muted">À :</strong> <span className="fw-bold text-dark">{messageALire.destinataire}</span></div>
                                    <div><strong className="text-muted">Date :</strong> <span className="small">{new Date(messageALire.date_envoi).toLocaleString('fr-FR')}</span></div>
                                </div>
                                
                                <h5 className="fw-bold mb-3 d-flex align-items-center gap-2">
                                    {messageALire.objet}
                                    <span className={`badge ${getPrioriteStyle(messageALire.priorite)}`} style={{ fontSize: '0.7rem' }}>{messageALire.priorite}</span>
                                </h5>
                                
                                <div className="p-3 rounded bg-white border" style={{ minHeight: '150px', whiteSpace: 'pre-wrap', color: '#334155' }}>
                                    {messageALire.contenu}
                                </div>
                            </div>
                            <div className="modal-footer border-0 px-4 pb-4">
                                {ongletActif === 'reception' && (
                                    <button type="button" className="btn text-white fw-bold px-4 me-auto" style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }} onClick={() => {
                                        setDestinataire(messageALire.expediteur);
                                        setObjet(`RE: ${messageALire.objet}`);
                                        setMessageALire(null);
                                        setShowModal(true);
                                    }}>
                                        Répondre
                                    </button>
                                )}
                                <button type="button" className="btn btn-secondary fw-bold rounded-pill px-4" onClick={() => setMessageALire(null)}>Fermer</button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* MODAL : RÉDIGER UN MESSAGE */}
            {showModal && (
                <div className="modal" tabIndex="-1" style={{ display: 'block', backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1050 }}>
                    <div className="modal-dialog modal-dialog-centered modal-lg">
                        <div className="modal-content shadow-lg border-0" style={{ borderRadius: '12px' }}>
                            <div className="modal-header border-0 pb-0 pt-4 px-4">
                                <h5 className="modal-title fw-bold" style={{ color: '#1e293b' }}>
                                    {estChefOuResponsable ? 'Rédiger une directive / alerte' : 'Répondre au Chef de Projet'}
                                </h5>
                                <button type="button" className="btn-close shadow-none" onClick={() => setShowModal(false)}></button>
                            </div>
                            <div className="modal-body p-4">
                                <form onSubmit={handleEnvoyer}>
                                    
                                    <div className="row mb-3">
                                        <div className="col-md-8">
                                            <label className="form-label fw-semibold text-dark">Destinataire</label>
                                            
                                            {estChefOuResponsable ? (
                                                <select 
                                                    className="form-select border" 
                                                    style={{ borderColor: '#93c5fd', backgroundColor: '#f8fafc', boxShadow: '0 0 0 0.1rem rgba(59, 130, 246, 0.1)' }}
                                                    value={destinataire}
                                                    onChange={(e) => setDestinataire(e.target.value)}
                                                    required
                                                >
                                                    <option value="" disabled>Sélectionnez un destinataire...</option>
                                                    <option value="Tous" className="fw-bold text-primary">Toute l'équipe (Diffusion générale)</option>
                                                    {equipeSansMoi.map((membre) => (
                                                        <option key={membre.id} value={membre.nom_complet}>
                                                            {membre.nom_complet} {membre.role ? `— ${membre.role.toUpperCase()}` : ''}
                                                        </option>
                                                    ))}
                                                </select>
                                            ) : (
                                                <select 
                                                    className="form-select border" 
                                                    style={{ borderColor: '#93c5fd', backgroundColor: '#f8fafc', boxShadow: '0 0 0 0.1rem rgba(59, 130, 246, 0.1)' }}
                                                    value={destinataire}
                                                    onChange={(e) => setDestinataire(e.target.value)}
                                                    required
                                                >
                                                    <option value="" disabled>Sélectionnez un Chef ou Responsable...</option>
                                                    {listeSuperieurs.map((sup) => (
                                                        <option key={sup.id} value={sup.nom_complet} className="fw-semibold">
                                                            {sup.nom_complet} — {sup.role ? sup.role.toUpperCase() : 'SUPÉRIEUR'}
                                                        </option>
                                                    ))}
                                                    
                                                    {listeSuperieurs.length === 0 && (
                                                        <option value="Chef de Projet" className="fw-semibold">Chef de Projet / Responsable</option>
                                                    )}
                                                </select>
                                            )}

                                        </div>
                                        <div className="col-md-4">
                                            <label className="form-label fw-semibold text-dark">Priorité</label>
                                            <select 
                                                className="form-select border-0 bg-light" 
                                                value={priorite}
                                                onChange={(e) => setPriorite(e.target.value)}
                                            >
                                                <option value="Normale">Normale</option>
                                                <option value="Haute">Haute</option>
                                                <option value="Urgente">Urgente</option>
                                            </select>
                                        </div>
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label fw-semibold text-dark">Objet</label>
                                        <input 
                                            type="text" 
                                            className="form-control" 
                                            placeholder="Ex: Demande de validation document..."
                                            value={objet}
                                            onChange={(e) => setObjet(e.target.value)}
                                            required
                                        />
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-semibold text-dark">Contenu du message</label>
                                        <textarea 
                                            className="form-control" 
                                            rows="5" 
                                            placeholder="Détaillez votre message ici..."
                                            value={contenu}
                                            onChange={(e) => setContenu(e.target.value)}
                                            required
                                        ></textarea>
                                    </div>

                                    <div className="d-grid">
                                        <button 
                                            type="submit" 
                                            className="btn text-white fw-bold py-2 shadow-sm d-flex justify-content-center align-items-center gap-2" 
                                            style={{ backgroundColor: couleurSGTM, borderRadius: '8px' }}
                                            disabled={envoiEnCours}
                                        >
                                            {envoiEnCours ? <span className="spinner-border spinner-border-sm"></span> : "Envoyer le message ➔"}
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

export default AlertesPage;