import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios'; 

function LoginPage() {
    const [email, setEmail] = useState('');
    const [motDePasse, setMotDePasse] = useState('');
    const [erreur, setErreur] = useState(''); 
    
    const navigate = useNavigate();
    const couleurSGTM = "#E79D24";

    const handleLogin = async (e) => {
        e.preventDefault();
        setErreur(''); 

        try {
            const reponse = await axios.post('http://127.0.0.1:8000/login', {
                email: email,
                mot_de_passe: motDePasse
            });

            const utilisateur = reponse.data;
            localStorage.setItem('utilisateurSGTM', JSON.stringify(utilisateur));

            // 👇 MODIFICATION : TOUT LE MONDE VA SUR LA PAGE DES PROJETS MAINTENANT 👇
            // Les restrictions d'affichage se feront directement sur cette page
            navigate('/projets'); 

        } catch (error) {
            setErreur("Email ou mot de passe incorrect. Veuillez réessayer.");
            console.error("Erreur de connexion:", error);
        }
    };

    return (
        <div className="container-fluid vh-100 p-0"> 
            <div className="row g-0 h-100">
                <div className="col-md-7 d-none d-md-block" style={{
                    backgroundImage: 'url("/btp.jfif")', 
                    backgroundSize: 'cover', 
                    backgroundPosition: 'center', 
                    borderRight: `5px solid ${couleurSGTM}`
                }}>
                </div>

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