import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; // 👈 On importe axios pour parler à Python

function LoginPage() {
    // 1. Les états pour stocker ce que l'utilisateur tape
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState(''); // Pour afficher les erreurs
    
    const navigate = useNavigate();
    const couleurSGTM = "#E79D24";

    // 2. La fonction qui se déclenche quand on clique sur "Se connecter"
    const handleLogin = async (e) => {
        e.preventDefault();
        setErreur(''); // On efface les anciennes erreurs

        try {
            // On frappe à la porte de notre API Python
            const reponse = await axios.post('http://localhost:8000/login', {
                email: email,
                mot_de_passe: motDePasse
            });

            // Si Python dit OUI, on récupère le badge (les données de l'utilisateur)
            const utilisateur = reponse.data;

            // On sauvegarde l'utilisateur dans la mémoire du navigateur
            localStorage.setItem('utilisateurSGTM', JSON.stringify(utilisateur));

            // On l'envoie sur la bonne page selon son métier !
            if (utilisateur.role === 'chef') {
                navigate('/projets');
            } if (utilisateur.role === 'chef') {
                navigate('/projets'); // Le chef va sur le portefeuille projets
            } else {
                navigate('/mon-espace'); // TOUS les autres (ingénieur, technicien, etc.) vont ici
            }
            

        } catch (error) {
            // Si Python dit NON (erreur 401)
            setErreur("Email ou mot de passe incorrect. Veuillez réessayer.");
            console.error("Erreur de connexion:", error);
        }
    };

    return (
        <div className="container-fluid vh-100 p-0"> 
            <div className="row g-0 h-100">
                
                {/* --- CÔTÉ GAUCHE : La photo de chantier --- */}
                <div className="col-md-7 d-none d-md-block" style={{
                    backgroundImage: 'url("/btp.jfif")', 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center', 
                    borderRight: `5px solid ${couleurSGTM}`
                }}>
                </div>

                {/* --- CÔTÉ DROIT : Le Formulaire SGTM --- */}
                <div className="col-md-5 d-flex justify-content-center align-items-center bg-white">
                    <div className="card shadow-none p-4" style={{ width: '100%', maxWidth: '400px', border: 'none' }}>
                        
                        <div className="text-center mb-4">
                            <img 
                                src="/logosgtm.png" 
                                alt="Logo SGTM" 
                                className="mb-3"
                                style={{ maxWidth: '160px' }} 
                            />
                            <h2 className="fw-bold" style={{ color: '#000000' }}>Portail SGTM</h2>
                            <p className="text-muted">Système de Gestion Documentaire</p>
                        </div>
                        
                        <form onSubmit={handleLogin}>
                            
                            {/* Affichage de l'erreur si elle existe */}
                            {erreur && (
                                <div className="alert alert-danger py-2 text-center fw-bold" role="alert">
                                    {erreur}
                                </div>
                            )}

                            <div className="mb-3">
                                <label className="form-label fw-semibold">Adresse Email</label>
                                <input 
                                    type="email" 
                                    className="form-control" 
                                    placeholder="Ex: m.lhikioui@sgtm.com" 
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="mb-4">
                                <label className="form-label fw-semibold">Mot de passe</label>
                                <input 
                                    type="password" 
                                    className="form-control" 
                                    placeholder="••••••••"
                                    value={motDePasse}
                                    onChange={(e) => setMotDePasse(e.target.value)}
                                    required 
                                />
                            </div>
                            <button 
                                type="submit" 
                                className="btn w-100 fw-bold"
                                style={{ backgroundColor: couleurSGTM, color: 'white', border: 'none' }}
                            >
                                Se connecter
                            </button>
                        </form>
                    </div>
                </div>

            </div>
        </div>
    );
}

export default LoginPage;