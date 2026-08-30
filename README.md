# Application de Gestion Documentaire et Suivi des Livrables — SGTM

Application web complète pour la centralisation du suivi des documents techniques (SDS), l'automatisation de la synchronisation des révisions et la gestion des assignations internes.

Architecture : FastAPI (Python) pour le backend, React (Vite) pour le frontend, et MySQL pour la base de données relationnelle.

---

## 📋 Prérequis Système

* Python 3.8+ (avec pip)
* Node.js 18+ & npm
* Serveur MySQL actif (via XAMPP, WampServer, Laragon ou MySQL Server standard)

---

## 🗄️ 1. Configuration de la Base de Données (MySQL)

1. Démarrer le service MySQL sur votre machine (ex: Démarrer le module MySQL dans le panneau de contrôle XAMPP).
2. Créer la base de données :
   * Ouvrez votre interface de gestion (phpMyAdmin ou MySQL Workbench).
   * Créez une nouvelle base de données (nommez-la par exemple sgtm_db).
   * Si vous disposez d'un script SQL (dump.sql), importez-le dans cette base.
3. Configurer les accès dans le code :
   * Ouvrez le fichier backend/database.py.
   * Adaptez la chaîne de connexion DATABASE_URL avec vos identifiants MySQL locaux :
     DATABASE_URL = "mysql+pymysql://UTILISATEUR:MOT_DE_PASSE@localhost:3306/NOM_DE_VOTRE_BASE"
     (Exemple classique sous XAMPP : mysql+pymysql://root:@localhost:3306/sgtm_db)

---

## 🚀 2. Démarrage du Serveur Backend (FastAPI)

Ouvrez un terminal, positionnez-vous dans le dossier backend et lancez :

1. Créer l'environnement virtuel Python :
   python -m venv venv

2. Activer l'environnement virtuel :
   * Sur Windows (CMD) :
     venv\Scripts\activate
   * Sur Windows (PowerShell) :
     .\venv\Scripts\Activate.ps1

3. Installer toutes les dépendances requises :
   pip install -r requirements.txt

4. Lancer le serveur API :
   uvicorn api:app --reload

> Backend opérationnel : Le serveur tourne sur http://127.0.0.1:8000. Laissez ce terminal actif.

---

## 💻 3. Démarrage de l'Interface Frontend (React / Vite)

Ouvrez un deuxième terminal, placez-vous dans le dossier frontend-sgtm et exécutez :

1. Installer les modules Node.js :
   npm install

2. Démarrer le serveur de développement :
   npm run dev

> Interface opérationnelle : Ouvrez votre navigateur sur l'adresse locale indiquée par Vite (généralement http://localhost:5173).

---

## 🔑 4. Authentification & Rôles

* Profil Chef de Projet : Création de projets, téléversement de SDS, synchronisation de rapports Excel et assignation des livrables.
* Profil Ingénieur / Collaborateur : Vue ciblée sur les tâches assignées, mise à jour des statuts internes et espace de travail individuel.