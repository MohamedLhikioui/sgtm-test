import React, { useState, useEffect } from 'react';
import axios from 'axios';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';

// --- FONCTIONS DE DESIGN PREMIUM ---
const getStatutStyle = (statut) => {
    switch (statut) {
        case "À faire":
            return { backgroundColor: '#fff1f2', color: '#be123c', border: '1px solid #ffe4e6' };
        case "En cours d'étude":
            return { backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #dbeafe' };
        case "Terminé":
            return { backgroundColor: '#f0fdf4', color: '#15803d', border: '1px solid #dcfce3' };
        default:
            return { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0' };
    }
};

const getCategorieStyle = () => {
    return { backgroundColor: '#f8fafc', color: '#475569', border: '1px solid #e2e8f0', fontWeight: '600' };
};
// ---------------------------------------------

function AssignationsPage() {
    const couleurSGTM = "#E79D24"; // Couleur de la charte SGTM
    
    const [documents, setDocuments] = useState([]);
    const [equipe, setEquipe] = useState([]);
    const [chargement, setChargement] = useState(true);

    // On récupère le projet actif stocké en mémoire
    const projetActif = localStorage.getItem('projetActifSGTM') || "";

    const fetchData = async () => {
        setChargement(true);
        try {
            // Si un projet est actif, on peut filtrer par projet, sinon on prend tout
            const urlAPI = projetActif 
                ? `http://127.0.0.1:8000/projets/${projetActif}/documents` 
                : `http://localhost:8000/documents`;

            const [reponseDocs, reponseEquipe] = await Promise.all([
                axios.get(urlAPI),
                axios.get('http://localhost:8000/equipe')
            ]);
            
            // On ne garde que les documents qui ont un propriétaire assigné
            const docsDejaAssignes = reponseDocs.data.filter(
                doc => doc.assigne_a && doc.assigne_a !== "" && doc.assigne_a !== "Non assigné"
            );
            
            setDocuments(docsDejaAssignes);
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

    const handleAssignation = async (docId, nomMembre) => {
        try {
            await axios.put(`http://localhost:8000/documents/${docId}/assigner`, {
                nom_assigne: nomMembre || ""
            });
            fetchData();
        } catch (erreur) {
            alert("Erreur lors de la modification de l'assignation.");
            console.error(erreur);
        }
    };

    return (
        <div className="container-fluid p-0 vh-100 d-flex" style={{ backgroundColor: '#f4f7f6' }}>
            <Sidebar actif="assignations" variante="complet" role="chef" />
            
            <div className="flex-grow-1 d-flex flex-column h-100 overflow-hidden bg-transparent">
                <Navbar />
                
                <div className="p-5 overflow-auto flex-grow-1">
                    
                    {/* SECTION TITRE */}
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
                            <div className="d-flex justify-content-between align-items-center mb-4">
                                <h5 className="mb-0 fw-bold d-flex align-items-center gap-2" style={{ color: '#2c3e50' }}>
                                    Documents assignés
                                    <span className="badge rounded-pill" style={{ backgroundColor: '#fef3c7', color: '#b45309', fontSize: '0.8rem' }}>
                                        {documents.length}
                                    </span>
                                </h5>
                            </div>
                            
                            <div className="table-responsive">
                                <table className="table align-middle">
                                    {/* 👇 EN-TÊTE DU TABLEAU IDENTIQUE AU DASHBOARD 👇 */}
                                    <thead>
                                        <tr style={{ borderBottom: `2px solid ${couleurSGTM}` }}>
                                            <th className="small text-uppercase fw-bold py-3 px-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopLeftRadius: '8px' }}>ID</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Nom du Document</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Catégorie</th> 
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Version</th>
                                            <th className="small text-uppercase fw-bold py-3" style={{ backgroundColor: '#fffaf3', color: '#9a3412' }}>Statut</th>
                                            <th className="small text-uppercase fw-bold py-3 px-4" style={{ backgroundColor: '#fffaf3', color: '#9a3412', borderTopRightRadius: '8px', width: '250px' }}>Assigné à</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {documents.length > 0 ? (
                                            documents.map((doc, index) => (
                                                <tr key={doc.id} style={{ transition: 'all 0.2s', borderBottom: '1px solid #f1f5f9' }}
                                                    onMouseOver={(e) => e.currentTarget.style.backgroundColor = '#fafafa'}
                                                    onMouseOut={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
                                                >
                                                    {/* ID avec la couleur SGTM */}
                                                    <td className="fw-bold px-3" style={{ color: couleurSGTM }}>#{index + 1}</td>
                                                    
                                                    {/* Nom du document */}
                                                    <td className="fw-semibold" style={{ color: '#1e293b' }}>{doc.numero_doc || doc.titre_doc}</td>
                                                    
                                                    {/* Catégorie */}
                                                    <td>
                                                        <span className="badge rounded-pill" style={{ ...getCategorieStyle(), padding: '0.45em 0.85em' }}>
                                                            {doc.categorie || "Non définie"}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Version */}
                                                    <td>
                                                        <span className="badge bg-light text-dark border">v{doc.version || '1'}</span>
                                                    </td>
                                                    
                                                    {/* Statut */}
                                                    <td>
                                                        <span className="badge rounded-pill fw-bold" style={{ ...getStatutStyle(doc.statut_interne), padding: '0.5em 0.9em' }}>
                                                            {doc.statut_interne || 'À faire'}
                                                        </span>
                                                    </td>
                                                    
                                                    {/* Sélecteur d'assignation */}
                                                    <td className="px-4">
                                                        <select 
                                                            className="form-select form-select-sm fw-semibold shadow-none" 
                                                            style={{ 
                                                                borderColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#198754' : '#dee2e6',
                                                                backgroundColor: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#f8fff9' : '#ffffff',
                                                                color: doc.assigne_a && doc.assigne_a !== "Non assigné" ? '#166534' : '#475569',
                                                                cursor: 'pointer'
                                                            }}
                                                            value={doc.assigne_a || ""}
                                                            onChange={(e) => handleAssignation(doc.id, e.target.value)}
                                                        >
                                                            <option value="">-- Retirer l'assignation --</option>
                                                            {equipe.map((membre) => (
                                                                <option key={membre.id} value={membre.nom_complet}>
                                                                    {membre.nom_complet} {membre.role ? `(${membre.role.toUpperCase()})` : ''}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                </tr>
                                            ))
                                        ) : (
                                            <tr>
                                                <td colSpan="6" className="text-center text-muted py-5">
                                                    <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" fill="#cbd5e1" className="mb-3" viewBox="0 0 16 16">
                                                        <path d="M8 1a7 7 0 1 0 0 14A7 7 0 0 0 8 1zM7 4a1 1 0 0 1 2 0v4.5a.5.5 0 0 1-.146.354l-2 2a.5.5 0 0 1-.708-.708L8 8.293V4z"/>
                                                    </svg>
                                                    <h5>Aucun document assigné.</h5>
                                                    <p className="mb-0">Tous les documents ont été traités ou aucun n'a été distribué pour ce projet.</p>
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
        </div>
    );
}

export default AssignationsPage;