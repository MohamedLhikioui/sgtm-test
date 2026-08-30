import React from 'react';
import { Navigate } from 'react-router-dom';

function RouteProtegee({ children }) {
    // 1. On fouille dans la mémoire du navigateur pour voir si le badge SGTM existe
    const utilisateurConnecte = localStorage.getItem('utilisateurSGTM');

    // 2. Si on ne trouve rien (l'utilisateur n'est pas connecté)
    if (!utilisateurConnecte) {
        // On le renvoie immédiatement vers la page de login ("/")
        return <Navigate to="/" replace />;
    }

    // 3. S'il a son badge, on affiche le composant (la page) qu'il a demandé
    return children;
}

export default RouteProtegee;