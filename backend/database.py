from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime


# 1. CONFIGURATION DE LA CONNEXION


# Chaîne de connexion MySQL. 
# L'informaticien devra modifier 'root:123456' par ses propres identifiants
# et s'assurer que la base 'sgtm_docs' est bien créée sur son serveur local.
URL_BASE_DE_DONNEES = "mysql+pymysql://root:123456@localhost:3306/sgtm_docs"

engine = create_engine(URL_BASE_DE_DONNEES, echo=True)
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

Base = declarative_base()


# 2. DEFINITION DES TABLES (MODELES ORM)


# Table de gestion des comptes et droits d'acces
class Utilisateur(Base):
    __tablename__ = 'utilisateurs'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_complet = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    mot_de_passe = Column(String(255))
    role = Column(String(100)) # Roles attendus : "Chef de Projet", "Responsable", "Ingénieur"

# Table principale : Centralise tous les documents importes (Fichier initial + Rapports)
class DocumentSGTM(Base):
    __tablename__ = 'documents_projet'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_projet = Column(String(255))
    numero_doc = Column(String(255))
    titre_doc = Column(String(255))
    
    # Informations issues de l'importation initiale
    date_livraison = Column(String(100), nullable=True)
    categorie = Column(String(100), nullable=True)
    
    # Informations issues des synchronisations du rapport client
    revision = Column(String(50), default="0")
    version = Column(String(50), default="1")
    type_document = Column(String(255), nullable=True)
    statut_client = Column(String(255), nullable=True)
    statut_revision = Column(String(255), nullable=True)
    sujet_revision = Column(Text, nullable=True)
    discipline = Column(String(255), nullable=True)
    cree_par = Column(String(255), nullable=True)
    sous_projet = Column(String(255), nullable=True)
    
    # Informations de pilotage interne SGTM
    statut_interne = Column(String(100), default="À faire") # Cycle de vie interne du document
    priorite = Column(String(50), default="Normal")
    assigne_a = Column(String(255), nullable=True) # Nom de l'ingenieur responsable
    
    # Colonne memoire pour la tracabilite (conserve l'ancien assigne lors d'une reassignation)
    ancien_assigne = Column(String(255), nullable=True) 
    
    date_assignation = Column(DateTime, nullable=True)
    date_limite_interne = Column(String(50), nullable=True) 
    
    est_archive = Column(Boolean, default=False) # Permet de masquer les documents des projets termines

# Table de messagerie pour les alertes internes entre collaborateurs
class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    expediteur = Column(String(100))
    destinataire = Column(String(100)) # Peut contenir le nom d'un membre ou "Tous"
    objet = Column(String(255))
    contenu = Column(Text)
    priorite = Column(String(50), default="Normale")
    date_envoi = Column(DateTime, default=datetime.utcnow)
    est_lu = Column(Boolean, default=False) 

# Table de liaison (Many-to-Many simplifie) pour le partage de projets entre Chefs/Responsables
class AccesProjet(Base):
    __tablename__ = 'acces_projets'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_projet = Column(String(255), index=True)
    utilisateur_id = Column(Integer, ForeignKey('utilisateurs.id')) # Pointe vers le Chef/Resp autorise


# 3. CREATION AUTOMATIQUE

if __name__ == "__main__":
    Base.metadata.create_all(engine)
    print("\n=== SUCCES ===")
    print("Base de donnees synchronisee. La structure de table est a jour.")