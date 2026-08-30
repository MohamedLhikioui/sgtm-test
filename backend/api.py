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

# Importation des tables
from database import engine, Base, DocumentSGTM, Utilisateur, Message, AccesProjet

app = FastAPI()

Base.metadata.create_all(bind=engine)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"], 
    allow_credentials=True,
    allow_methods=["*"], 
    allow_headers=["*"], 
)

SessionLocal = sessionmaker(bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# ##########################################
# MODELES DE DONNEES
# ##########################################

class UpdateStatut(BaseModel):
    statut_interne: str

class AssignationRequest(BaseModel):
    nom_assigne: str
    date_limite_interne: Optional[str] = None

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

class UtilisateurUpdate(BaseModel):
    nom_complet: str
    email: str
    role: str
    mot_de_passe: Optional[str] = None


# ROUTES DE BASE


@app.get("/")
def dire_bonjour():
    return {"message": "Bonjour ! L'API est connectée."}

@app.get("/download-template")
def telecharger_modele():
    chemin_fichier = "template/template_vide.xlsx" 
    if not os.path.exists(chemin_fichier):
        return {"erreur": f"Le fichier template est introuvable au chemin : {chemin_fichier}"}
    return FileResponse(
        path=chemin_fichier, 
        filename="Template_Saisie_SGTM.xlsx",
        media_type="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
    )


# ##########################################
# IMPORTATION DU PROJET
# ##########################################

@app.post("/upload-documents")
async def recevoir_fichier_excel(
    nom_projet: str = Form(...), 
    chef_id: Optional[int] = Form(None),
    fichier: UploadFile = File(...), 
    db: Session = Depends(get_db)
):
    nom_propre = nom_projet.strip().lower()
    projet_existant = db.query(DocumentSGTM).filter(func.lower(func.trim(DocumentSGTM.nom_projet)) == nom_propre).first()
    
    if projet_existant:
        raise HTTPException(status_code=400, detail=f"Le projet '{nom_projet}' existe déjà ! Veuillez choisir un autre nom.")

    try:
        contenu = await fichier.read()
        excel_file = pd.ExcelFile(io.BytesIO(contenu))
        sheet_a_lire = 'SDS ELECTRICAL ' if 'SDS ELECTRICAL ' in excel_file.sheet_names else excel_file.sheet_names[0]
        
        df = pd.read_excel(excel_file, sheet_name=sheet_a_lire, skiprows=10)
        
        colonnes_utiles = ['Supplier Document NUMBER', 'Supplier Document TITLE', 'Final (Certified) Forecast Due Date']
        cols_presentes = [c for c in colonnes_utiles if c in df.columns]
        df = df[cols_presentes].copy()
        
        df['Categorie'] = None
        categorie_actuelle = "General" 
        
        for index, ligne in df.iterrows():
            numero = ligne.get('Supplier Document NUMBER')
            titre_doc = ligne.get('Supplier Document TITLE')
            
            if pd.isna(titre_doc) and pd.notna(numero):
                categorie_actuelle = numero
            else:
                df.at[index, 'Categorie'] = categorie_actuelle
                
        df_propre = df.dropna(subset=['Supplier Document TITLE']).copy()
        df_propre = df_propre.astype(object).where(pd.notnull(df_propre), None)
        
        resultat_final = df_propre.to_dict(orient='records')
        
        for doc_data in resultat_final:
            val_date = doc_data.get('Final (Certified) Forecast Due Date')
            nouveau_document = DocumentSGTM(
                nom_projet=nom_projet, 
                numero_doc=str(doc_data.get('Supplier Document NUMBER', '')),      
                titre_doc=str(doc_data.get('Supplier Document TITLE', '')),        
                date_livraison=str(val_date) if val_date is not None else None,    
                categorie=str(doc_data.get('Categorie', 'General')),
                est_archive=False,
                statut_interne="À faire"
            )
            db.add(nouveau_document)
        
        if chef_id:
            deja_lie = db.query(AccesProjet).filter(AccesProjet.nom_projet == nom_projet, AccesProjet.utilisateur_id == chef_id).first()
            if not deja_lie:
                nouvel_acces = AccesProjet(nom_projet=nom_projet, utilisateur_id=chef_id)
                db.add(nouvel_acces)

        db.commit()
        return {
            "message": "Succès ! Le fichier initial a été importé.",
            "nom_fichier": fichier.filename,
            "nombre_de_documents_valides": len(resultat_final)
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur d'importation : {str(e)}")

# ##########################################
# SYNCHRONISATION DU RAPPORT
# ##########################################

@app.post("/sync-rapport/")
async def synchroniser_rapport(
    nom_projet: str = Form(...), 
    file: UploadFile = File(...), 
    chef_id: Optional[int] = Form(None),
    db: Session = Depends(get_db)
):
    try:
        contents = await file.read()
        excel_file = pd.ExcelFile(io.BytesIO(contents))
        sheet_a_lire = 'Docs' if 'Docs' in excel_file.sheet_names else excel_file.sheet_names[0]
        
        df_raw = pd.read_excel(excel_file, sheet_name=sheet_a_lire, header=None)
        header_row = 0
        
        for i, row in df_raw.head(20).iterrows():
            row_values = [str(val).strip().lower() for val in row.values if pd.notna(val)]
            if any('no. de document' in val or 'titre' in val or 'fichier' in val or 'document number' in val for val in row_values):
                header_row = i
                break
                
        df = pd.read_excel(excel_file, sheet_name=sheet_a_lire, header=header_row)
        df = df.fillna("")

        compteur_crees = 0
        compteur_maj = 0

        for index, row in df.iterrows():
            cols = {str(col).strip().lower(): col for col in df.columns}
            
            col_numero = cols.get("no. de document", cols.get("document number", None))
            col_titre = cols.get("titre", cols.get("title", None))
            
            if not col_numero: continue 
                
            numero_excel = str(row.get(col_numero, "")).strip()
            if not numero_excel or numero_excel.lower() == 'nan' or numero_excel == 'S/O': continue
                
            titre_excel = str(row.get(col_titre, "")) if col_titre else ""

            revision_excel = str(row.get(cols.get("révision", cols.get("revision", "")), "")).strip()
            version_excel = str(row.get(cols.get("version", ""), "")).strip() 
            type_doc_excel = str(row.get(cols.get("type", cols.get("type de document", "")), "")).strip()
            statut_excel = str(row.get(cols.get("statut", cols.get("status", "")), "")).strip()
            statut_rev_excel = str(row.get(cols.get("statut de la révision", ""), "")).strip()
            sujet_rev_excel = str(row.get(cols.get("sujet de révision", ""), "")).strip()
            discipline_excel = str(row.get(cols.get("discipline", ""), "")).strip()
            cree_par_excel = str(row.get(cols.get("créé par", cols.get("créé", "")), "")).strip()
            sous_projet_excel = str(row.get(cols.get("sous-projet", ""), "")).strip()

            doc_existant = db.query(DocumentSGTM).filter(DocumentSGTM.numero_doc == numero_excel, DocumentSGTM.nom_projet == nom_projet).first()

            if doc_existant:
                if str(doc_existant.revision) != revision_excel and revision_excel:
                    doc_existant.statut_interne = "À faire"
                doc_existant.revision = revision_excel
                doc_existant.version = version_excel
                doc_existant.type_document = type_doc_excel
                doc_existant.statut_client = statut_excel
                doc_existant.statut_revision = statut_rev_excel
                doc_existant.sujet_revision = sujet_rev_excel
                doc_existant.discipline = discipline_excel
                doc_existant.cree_par = cree_par_excel
                doc_existant.sous_projet = sous_projet_excel
                if titre_excel: doc_existant.titre_doc = titre_excel
                compteur_maj += 1
            else:
                nouveau_doc = DocumentSGTM(
                    nom_projet=nom_projet,
                    numero_doc=numero_excel,
                    titre_doc=titre_excel,
                    revision=revision_excel,
                    version=version_excel,
                    type_document=type_doc_excel,
                    statut_client=statut_excel,
                    statut_revision=statut_rev_excel,
                    sujet_revision=sujet_rev_excel,
                    discipline=discipline_excel,
                    cree_par=cree_par_excel,
                    sous_projet=sous_projet_excel,
                    categorie="Import_Annexe",
                    est_archive=False,
                    statut_interne="À faire"
                )
                db.add(nouveau_doc)
                compteur_crees += 1

        if chef_id:
            deja_lie = db.query(AccesProjet).filter(AccesProjet.nom_projet == nom_projet, AccesProjet.utilisateur_id == chef_id).first()
            if not deja_lie:
                nouvel_acces = AccesProjet(nom_projet=nom_projet, utilisateur_id=chef_id)
                db.add(nouvel_acces)

        db.commit()
        return {
            "message": "Synchronisation réussie",
            "projet": nom_projet,
            "statistiques": {"crees": compteur_crees, "mis_a_jour": compteur_maj}
        }
    except Exception as e:
        db.rollback()
        raise HTTPException(status_code=500, detail=f"Erreur de lecture Excel : {str(e)}")

# ##########################################
# GESTION DES DOCUMENTS ET ASSIGNATIONS
# ##########################################

@app.get("/projets/{nom_projet}/documents")
def obtenir_documents_projet(nom_projet: str, db: Session = Depends(get_db)):
    nom_propre = nom_projet.strip().lower()
    documents = db.query(DocumentSGTM).filter(func.lower(func.trim(DocumentSGTM.nom_projet)) == nom_propre).all()
    return [doc for doc in documents if doc.est_archive is not True]

@app.get("/documents")
def obtenir_documents(db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).all()
    return [doc for doc in documents if doc.est_archive is not True]

@app.put("/documents/{doc_id}/assigner")
def assigner_document(doc_id: int, req: AssignationRequest, db: Session = Depends(get_db)):
    document = db.query(DocumentSGTM).filter(DocumentSGTM.id == doc_id).first()
    if not document: raise HTTPException(status_code=404, detail="Document non trouvé")
    
    # ###############################################################
    # LOGIQUE DE TRACABILITE DES ASSIGNATIONS
    # ###############################################################
    # 1. Interception de l'ancienne valeur
    # On verifie 3 criteres stricts avant de memoriser l'ancien utilisateur :
    # - Le document possede deja un responsable assigne
    # - Le nouveau nom recu depuis l'interface est different de l'ancien
    # - Le nom actuel n'est pas la valeur par defaut "Non assigne"
    
    if document.assigne_a and document.assigne_a != req.nom_assigne and document.assigne_a != "Non assigné":
        # 2. Sauvegarde en base de donnees
        # La colonne "ancien_assigne" agit comme une memoire morte.
        # On y copie et fige le nom actuel avant qu'il ne soit definitivement ecrase.
        document.ancien_assigne = document.assigne_a
    # ###############################################################
    
    # 3. Finalisation de la nouvelle assignation
    # Le script reprend ici son comportement classique de mise a jour.
    document.assigne_a = req.nom_assigne
    document.statut_interne = "À faire"
    
    if req.nom_assigne and req.nom_assigne.strip() != "":
        document.date_assignation = datetime.now()
        document.date_limite_interne = req.date_limite_interne
    else:
        document.date_assignation = None
        document.date_limite_interne = None
        
    db.commit()
    db.refresh(document)
    return document

@app.put("/documents/{id_document}/statut")
def modifier_statut_interne(id_document: int, infos: UpdateStatut, db: Session = Depends(get_db)):
    doc = db.query(DocumentSGTM).filter(DocumentSGTM.id == id_document).first()
    if not doc: raise HTTPException(status_code=404, detail="Document introuvable.")
    doc.statut_interne = infos.statut_interne
    db.commit()
    return {"message": "Statut interne mis à jour"}

# ##########################################
# GESTION DES PROJETS (TABLEAU DE BORD)
# ##########################################

@app.get("/projets", tags=["Tableau de Bord"])
def obtenir_liste_projets(chef_id: Optional[int] = None, db: Session = Depends(get_db)):
    query = db.query(
        DocumentSGTM.nom_projet, 
        DocumentSGTM.est_archive, 
        func.count(DocumentSGTM.id).label('nb_documents')
    ).filter(
        (DocumentSGTM.categorie != "Import_Annexe") | (DocumentSGTM.categorie == None)
    )

    if chef_id:
        projets_autorises = db.query(AccesProjet.nom_projet).filter(AccesProjet.utilisateur_id == chef_id).subquery()
        query = query.filter(DocumentSGTM.nom_projet.in_(projets_autorises))

    resultats = query.group_by(DocumentSGTM.nom_projet, DocumentSGTM.est_archive).all()

    projets_formates = []
    for index, ligne in enumerate(resultats):
        if ligne.nom_projet:
            statut_projet = "Archivé" if ligne.est_archive == True else "En cours"
            projets_formates.append({
                "id": index + 1, "nom": ligne.nom_projet, "client": "Client SGTM", 
                "nb_documents": ligne.nb_documents, "statut": statut_projet,
                "date_ajout": datetime.now().strftime("%d/%m/%Y") 
            })
    return projets_formates

@app.post("/projets/partager")
def partager_projet(req: PartageProjetRequest, db: Session = Depends(get_db)):
    chef_existe = db.query(Utilisateur).filter(Utilisateur.id == req.chef_id).first()
    if not chef_existe: raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    deja_lie = db.query(AccesProjet).filter(AccesProjet.nom_projet == req.nom_projet, AccesProjet.utilisateur_id == req.chef_id).first()
    if deja_lie: return {"message": "Ce chef a déjà accès à ce projet."}
    nouvel_acces = AccesProjet(nom_projet=req.nom_projet, utilisateur_id=req.chef_id)
    db.add(nouvel_acces)
    db.commit()
    return {"message": f"Accès accordé."}

@app.put("/projets/{nom_projet}/archiver")
def archiver_projet(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == nom_projet).all()
    for doc in documents: doc.est_archive = True
    db.commit()
    return {"message": "Projet archivé."}

@app.put("/projets/{nom_projet}/restaurer")
def restaurer_projet(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == nom_projet).all()
    for doc in documents: doc.est_archive = False
    db.commit()
    return {"message": "Projet restauré."}

@app.delete("/projets/{nom_projet}/physique")
def supprimer_projet_physique(nom_projet: str, db: Session = Depends(get_db)):
    documents = db.query(DocumentSGTM).filter(DocumentSGTM.nom_projet == nom_projet).all()
    acces = db.query(AccesProjet).filter(AccesProjet.nom_projet == nom_projet).all()
    for a in acces: db.delete(a)
    for doc in documents: db.delete(doc)
    db.commit()
    return {"message": "Supprimé."}

# ##########################################
# UTILISATEURS ET MESSAGES
# ##########################################

@app.get("/equipe")
def get_equipe(db: Session = Depends(get_db)):
    return db.query(Utilisateur).filter(Utilisateur.role != "chef").all()

@app.get("/utilisateurs")
def obtenir_tous_les_utilisateurs(db: Session = Depends(get_db)):
    return db.query(Utilisateur).all()

@app.post("/login")
def connexion_utilisateur(req: LoginRequest, db: Session = Depends(get_db)):
    utilisateur = db.query(Utilisateur).filter(Utilisateur.email == req.email, Utilisateur.mot_de_passe == req.mot_de_passe).first()
    if not utilisateur: raise HTTPException(status_code=401, detail="Email ou mot de passe incorrect.")
    return {"id": utilisateur.id, "nom_complet": utilisateur.nom_complet, "email": utilisateur.email, "role": utilisateur.role}

@app.post("/utilisateurs")
def creer_utilisateur(req: UtilisateurCreate, db: Session = Depends(get_db)):
    nouveau_membre = Utilisateur(nom_complet=req.nom_complet, email=req.email, mot_de_passe=req.mot_de_passe, role=req.role)
    db.add(nouveau_membre)
    db.commit()
    return {"message": "Créé."}

@app.delete("/utilisateurs/{user_id}")
def supprimer_utilisateur(user_id: int, db: Session = Depends(get_db)):
    utilisateur = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    db.delete(utilisateur)
    db.commit()
    return {"message": "Supprimé."}

@app.get("/messages", response_model=List[MessageResponse])
def get_messages(db: Session = Depends(get_db)):
    return db.query(Message).order_by(Message.date_envoi.desc()).all()

@app.post("/messages", response_model=MessageResponse)
def create_message(message: MessageCreate, db: Session = Depends(get_db)):
    nouveau_message = Message(**message.dict(), est_lu=False)
    db.add(nouveau_message)
    db.commit()
    db.refresh(nouveau_message)
    return nouveau_message

@app.put("/messages/{msg_id}/lu")
def marquer_message_lu(msg_id: int, db: Session = Depends(get_db)):
    msg = db.query(Message).filter(Message.id == msg_id).first()
    if msg:
        msg.est_lu = True
        db.commit()
    return {"statut": "succès"}


@app.put("/utilisateurs/{user_id}")
def modifier_utilisateur(user_id: int, req: UtilisateurUpdate, db: Session = Depends(get_db)):
    utilisateur = db.query(Utilisateur).filter(Utilisateur.id == user_id).first()
    if not utilisateur: 
        raise HTTPException(status_code=404, detail="Utilisateur introuvable.")
    
    # Mise a jour des champs classiques
    utilisateur.nom_complet = req.nom_complet
    utilisateur.email = req.email
    utilisateur.role = req.role
    
    # Mise a jour du mot de passe uniquement s'il a ete modifie dans le formulaire
    if req.mot_de_passe and req.mot_de_passe.strip() != "":
        utilisateur.mot_de_passe = req.mot_de_passe
        
    db.commit()
    return {"message": "Utilisateur mis à jour avec succès."}