from fastapi import FastAPI, File, UploadFile, Depends, Form, HTTPException
from fastapi.responses import FileResponse
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel
import pandas as pd
from sqlalchemy.orm import Session, sessionmaker
from sqlalchemy import func
import io
import os
from datetime import datetime
from typing import List, Optional

# Importation de tes tables depuis database.py (avec AccesProjet)
from database import engine, Base, DocumentSGTM, Utilisateur, Message, AccesProjet

app = FastAPI()

# Création automatique des tables si elles n'existent pas
Base.metadata.create_all(bind=engine)

# Configuration CORS pour autoriser la communication avec React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

# On crée le pont de connexion vers MySQL
SessionLocal = sessionmaker(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ==========================================
# MODÈLES DE DONNÉES (Pour la sécurité du Front-End)
# ==========================================

class UpdateStatut(BaseModel):
    statut_interne: str

class AssignationRequest(BaseModel):
    nom_assigne: str

class LoginRequest(BaseModel):
    email: str
    mot_de_passe: str

class MessageCreate(BaseModel):
    expediteur: str
    destinataire: str
    objet: str
    contenu: str
    priorite: str
    date_envoi: datetime

class MessageResponse(MessageCreate):
    id: int
    est_lu: bool = False

    class Config:
        from_attributes = True 

class UtilisateurCreate(BaseModel):
    nom_complet: str
    email: str
    mot_de_passe: str
    role: str

class PartageProjetRequest(BaseModel):
    nom_projet: str
    chef_id: int


# ==========================================
# MODULE 1 : VÉRIFICATION ET FICHIERS DE BASE
# ==========================================

@app.get("/")
def dire_bonjour():
    return {"message": "Bonjour ! L'API est connectée."}

@app.get("/download-template")
def telecharger_modele():
    chemin_fichier = "template_vide.xlsx" 
    if not os.path.exists(chemin_fichier):
        return {"erreur": "Le fichier template est introuvable."}
        
    return FileResponse(
        path=chemin_fichier, 
        filename="Template_Saisie_SGTM.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )

# ==========================================
# MODULE 2 : IMPORTATION ET SYNCHRONISATION EXCEL
# ==========================================

@app.post("/upload-documents")
async def recevoir_fichier_excel(
    nom_projet: str = Form(...), 
    chef_id: Optional[int] = Form(None), # 👈 Permet de lier le créateur au projet
    fichier: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    try:
        contenu = await fichier.read()
        df = pd.read_excel(io.BytesIO(contenu), sheet_name='SDS ELECTRICAL ', skiprows=10)
        
        colonnes_utiles = [
            'Supplier Document NUMBER', 
            'Supplier Document TITLE',
            'Final (Certified) Forecast Due Date'
        ]
        df = df[colonnes_utiles].copy()
        
        df['Categorie'] = None
        categorie_actuelle = "General" 
        
        for index, ligne in df.iterrows():
            numero = ligne['Supplier Document NUMBER']
            titre_doc = ligne['Supplier Document TITLE']
            
            if pd.isna(titre_doc) and pd.notna(numero):
                categorie_actuelle = numero
            else:
                df.at[index, 'Categorie'] = categorie_actuelle
                
        df_propre = df.dropna(subset=['Supplier Document TITLE']).copy()
        df_propre = df_propre.astype(object).where(pd.notnull(df_propre), None)
        
        resultat_final = df_propre.to_dict(orient='records')
        
        for doc_data in resultat_final:
            nouveau_document = DocumentSGTM(
                nom_projet=nom_projet, 
                numero_doc=doc_data['Supplier Document NUMBER'],
                titre_doc=doc_data['Supplier Document TITLE'],
                date_livraison=doc_data['Final (Certified) Forecast Due Date'],
                categorie=doc_data['Categorie']
            )
            db.add(nouveau_document)
        
        # 👇 SI UN CHEF_ID EST FOURNI, ON LUI DONNE L'ACCÈS AUTOMATIQUEMENT DANS LA TABLE DE LIAISON
        if chef_id:
            deja_lie = db.query(AccesProjet).filter(
                AccesProjet.nom_projet == nom_projet,
                AccesProjet.utilisateur_id == chef_id
            ).first()
            
            if not deja_lie:
                nouvel_acces = AccesProjet(nom_projet=nom_projet, utilisateur_id=chef_id)
                db.add(nouvel_acces)

        db.commit()
        
        return {
            "message": "Succès ! Le fichier a été nettoyé avec ton algorithme SGTM.",
            "nom_fichier": fichier.filename,
            "nombre_de_documents_valides": len(resultat_final),
            "apercu_des_premiers_documents": resultat_final[:3]
        }
        
    except Exception as e:
        return {"erreur": f"Impossible de lire le fichier : {str(e)}"}


@app.post("/sync-rapport/")
async def synchroniser_rapport(
    nom_projet: str = Form(...), 
    file: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    try:
        contents = await file.read()
        df = pd.read_excel(io.BytesIO(contents), skiprows=11)
        df = df.fillna("")

        compteur_crees = 0
        compteur_maj = 0

        for index, row in df.iterrows():
            numero_excel = str(row.get("No. de document", "")).strip()
            titre_excel = str(row.get("Titre", "")).strip()
            
            revision_excel = str(row.get("Révision", "")).strip()
            version_excel = str(row.get("Version", "")).strip() 
            
            statut_excel = str(row.get("Statut", "")).strip()
            date_excel = str(row.get("Date de livraison", "")).strip() 

            if not numero_excel:
                continue

            doc_existant = db.query(DocumentSGTM).filter(
                DocumentSGTM.numero_doc == numero_excel,
                DocumentSGTM.nom_projet == nom_projet
            ).first()

            if doc_existant:
                if str(doc_existant.revision) != revision_excel:
                    doc_existant.statut_interne = "À faire"
                
                doc_existant.revision = revision_excel
                doc_existant.statut_client = statut_excel
                
                if version_excel:
                    doc_existant.version = version_excel
                if titre_excel:
                    doc_existant.titre_doc = titre_excel
                if date_excel: 
                    doc_existant.date_livraison = date_excel 
                
                compteur_maj += 1
            else:
                nouveau_doc = DocumentSGTM(
                    nom_projet=nom_projet,
                    numero_doc=numero_excel,
                    titre_doc=titre_excel,
                    revision=revision_excel,
                    version=version_excel, 
                    statut_client=statut_excel,
                    date_livraison=date_excel 
                )
                db.add(nouveau_doc)
                compteur_crees += 1

        db.commit()
        return {
            "message": "Synchronisation terminée avec succès !",
            "projet": nom_projet,
            "statistiques": {
                "nouveaux_documents_crees": compteur_crees,
                "documents_mis_a_jour": compteur_maj
            }
        }

    except Exception as e:
        db.rollback()
        return {"erreur": f"Un problème est survenu pendant la synchronisation : {str(e)}"}

# ==========================================
# MODULE 3 : GESTION DES PROJETS (Tableau de Bord) - FILTRÉ PAR CHEF
# ==========================================

@app.get("/projets", tags=["Tableau de Bord"])
def obtenir_liste_projets(chef_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(
        DocumentSGTM.nom_projet,
        func.count(DocumentSGTM.id).label('nb_documents')
    ).filter(
        DocumentSGTM.est_archive == False
    )

    if chef_id:
        projets_autorises = db.query(AccesProjet.nom_projet).filter(AccesProjet.utilisateur_id == chef_id).subquery()
        query = query.filter(DocumentSGTM.nom_projet.in_(projets_autorises))

    resultats = query.group_by(DocumentSGTM.nom_projet).all()

    projets_formatés = []
    
    for index, ligne in enumerate(resultats):
        if ligne.nom_projet:
            projets_formatés.append({
                "id": index + 1,
                "nom": ligne.nom_projet,
                "client": "Client SGTM", 
                "nb_documents": ligne.nb_documents,
                "statut": "En cours",
                "date_ajout": datetime.now().strftime("%d/%m/%Y") 
            })
            
    return projets_formatés

# --- NOUVEAU : ROUTE POUR PARTAGER UN PROJET AVEC UN AUTRE CHEF (Jusqu'à 3 chefs ou plus) ---
@app.post("/projets/partager", tags=["Tableau de Bord"])
def partager_projet(req: PartageProjetRequest, db: Session = Depends(get_db)):
    # Vérifier si le projet existe
    projet_existe = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == req.nom_projet).first()
    if not projet_existe:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    
    # Vérifier si le chef existe
    chef_existe = db.query(Utilisateur).filter(Utilisateur.id == req.chef_id).first()
    if not chef_existe:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")

    # Vérifier si l'accès est déjà accordé
    deja_lie = db.query(AccesProjet).filter(
        AccesProjet.nom_projet == req.nom_projet,
        AccesProjet.utilisateur_id == req.chef_id
    ).first()

    if deja_lie:
        return {"message": "Ce chef a déjà accès à ce projet."}

    # Ajouter le nouvel accès
    nouvel_acces = AccesProjet(nom_projet=req.nom_projet, utilisateur_id=req.chef_id)
    db.add(nouvel_acces)
    db.commit()
    
    return {"message": f"Le projet '{req.nom_projet}' a été partagé avec succès avec {chef_existe.nom_complet}."}


# --- NOUVEAU : SUPPRESSION LOGIQUE (ARCHIVAGE) ---
@app.put("/projets/{nom_projet}/archiver", tags=["Tableau de Bord"])
def archiver_projet(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == nom_projet).all()
    
    if not documents:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    
    for doc in documents:
        doc.est_archive = True
        
    db.commit()
    return {"message": f"Le projet {nom_projet} a été archivé avec succès."}

# --- NOUVEAU : SUPPRESSION PHYSIQUE TOTALE ---
@app.delete("/projets/{nom_projet}/physique", tags=["Tableau de Bord"])
def supprimer_projet_physique(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == nom_projet).all()
    
    if not documents:
        raise HTTPException(status_code=404, detail="Projet introuvable.")
    
    acces = db.query(AccesProjet).filter(AccesProjet.nom_projet == nom_projet).all()
    for a in acces:
        db.delete(a)
        
    for doc in documents:
        db.delete(doc)
        
    db.commit()
    return {"message": f"Le projet {nom_projet} a été DÉFINITIVEMENT supprimé."}

@app.get("/projets/{nom_projet}/documents", tags=["Tableau de Bord"])
def obtenir_documents_projet(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(
        DocumentSGTM.nom_projet == nom_projet,
        DocumentSGTM.est_archive == False
    ).all()
    
    if not documents:
        raise HTTPException(status_code=404, detail="Aucun document trouvé pour ce projet.")
    return documents

@app.get("/documents", tags=["Tableau de Bord"])
def obtenir_documents(db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.est_archive == False).all()
    return documents


# ==========================================
# MODULE 4 : GESTION DE L'ÉQUIPE ET ASSIGNATION
# ==========================================

@app.get("/equipe", tags=["Équipe"])
def get_equipe(db: Session = Depends(get_db)):
    membres = db.query(Utilisateur).filter(Utilisateur.role != "chef").all()
    return membres

@app.get("/utilisateurs", tags=["Équipe", "Messagerie"])
def obtenir_tous_les_utilisateurs(db: Session = Depends(get_db)):
    return db.query(Utilisateur).all()

@app.put("/documents/{doc_id}/assigner", tags=["Équipe"])
def assigner_document(doc_id: int, req: AssignationRequest, db: Session = Depends(get_db)):
    document = db.query(DocumentSGTM).filter(DocumentSGTM.id == doc_id).first()
    
    if not document:
        raise HTTPException(status_code=404, detail="Document non trouvé")
    
    document.assigne_a = req.nom_assigne
    document.statut_interne = "À faire"
    
    db.commit()
    db.refresh(document)
    
    return document


# ==========================================
# MODULE 5 : ESPACE PERSONNEL (L'Ingénieur)
# ==========================================

@app.put("/documents/{id_document}/statut", tags=["Espace Personnel"])
def modifier_statut_interne(id_document: int, infos: UpdateStatut, db: Session = Depends(get_db)):
    doc = db.query(DocumentSGTM).filter(DocumentSGTM.id == id_document).first()
    
    if not doc:
        raise HTTPException(status_code=404, detail="Document introuvable.")
    
    doc.statut_interne = infos.statut_interne
    
    db.commit()
    return {
        "message": "Statut interne mis à jour", 
        "nouveau_statut": doc.statut_interne
    }


# ==========================================
# MODULE 6 : CONNEXION (Login)
# ==========================================

@app.post("/login", tags=["Authentification"])
def connexion_utilisateur(req: LoginRequest, db: Session = Depends(get_db)):
    utilisateur = db.query(Utilisateur).filter(
        Utilisateur.email == req.email, 
        Utilisateur.mot_de_passe == req.mot_de_passe
    ).first()

    if not utilisateur:
        raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect.")

    return {
        "id": utilisateur.id,
        "nom_complet": utilisateur.nom_complet,
        "email": utilisateur.email,
        "role": utilisateur.role
    }

# ==========================================
# MODULE 7 : MESSAGERIE INTERNE & GESTION UTILISATEURS
# ==========================================

@app.get("/messages", response_model=List[MessageResponse], tags=["Messagerie"])
def get_messages(db: Session = Depends(get_db)):
    return db.query(Message).order_by(Message.date_envoi.desc()).all()

@app.post("/messages", response_model=MessageResponse, tags=["Messagerie"])
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    nouveau_message = Message(
        expediteur=message.expediteur,
        destinataire=message.destinataire,
        objet=message.objet,
        contenu=message.contenu,
        priorite=message.priorite,
        date_envoi=message.date_envoi,
        est_lu=False
    )
    db.add(nouveau_message)
    db.commit()
    db.refresh(nouveau_message)
    return nouveau_message

@app.put("/messages/{msg_id}/lu", tags=["Messagerie"])
def marquer_message_lu(msg_id: int, db: Session = Depends(get_db)):
    msg = db.query(Message).filter(Message.id == msg_id).first()
    if msg:
        msg.est_lu = True
        db.commit()
    return {"statut": "succès", "message": "Message marqué comme lu"}

@app.post("/utilisateurs", tags=["Équipe"])
def creer_utilisateur(req: UtilisateurCreate, db: Session = Depends(get_db)):
    existe = db.query(Utilisateur).filter(Utilisateur.email == req.email).first()
    if existe:
        raise HTTPException(status_code=400, detail="Cet email est déjà utilisé.")
    
    nouveau_membre = Utilisateur(
        nom_complet=req.nom_complet,
        email=req.email,
        mot_de_passe=req.mot_de_passe,
        role=req.role
    )
    db.add(nouveau_membre)
    db.commit()
    db.refresh(nouveau_membre)
    return {"message": "Utilisateur créé avec succès !", "id": nouveau_membre.id}

@app.delete("/utilisateurs/{user_id}", tags=["Équipe"])
def supprimer_utilisateur(user_id: int, db: Session = Depends(get_db)):
    utilisateur = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    if not utilisateur:
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    db.delete(utilisateur)
    db.commit()
    return {"message": "Le membre a été supprimé avec succès."}