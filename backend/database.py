from sqlalchemy import create_engine, Column, Integer, String, Text, DateTime, Boolean, ForeignKey
from sqlalchemy.orm import declarative_base, sessionmaker
from datetime import datetime

# 1. LA CONNEXION À MYSQL
URL_BASE_DE_DONNEES = "mysql+pymysql://root:123456@localhost:3306/sgtm_db"

engine = create_engine(URL_BASE_DE_DONNEES, echo=True)

# ==========================================
# 👇 LE MOTEUR DE SESSION 👇
# ==========================================
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()
# ==========================================

# 2. LA FONDATION
Base = declarative_base()

# 3. LA MODÉLISATION DES TABLES

# --- Les membres de l'équipe ---
class Utilisateur(Base):
    __tablename__ = 'utilisateurs'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_complet = Column(String(255))
    email = Column(String(255), unique=True, index=True)
    mot_de_passe = Column(String(255))
    role = Column(String(100)) # ex: "chef" ou "ingenieur"


# --- Les documents ---
class DocumentSGTM(Base):
    __tablename__ = 'documents_projet'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_projet = Column(String(255))
    numero_doc = Column(String(255))
    titre_doc = Column(String(255))
    date_livraison = Column(String(100))
    categorie = Column(String(100))
    
    revision = Column(String(50), default="0")
    version = Column(String(50), default="1")
    statut_interne = Column(String(100), default="À faire")
    statut_client = Column(String(100), default="En attente")
    priorite = Column(String(50), default="Normal")
    assigne_a = Column(String(255), nullable=True)
    
    # 👇 NOUVELLE COLONNE POUR L'ARCHIVAGE (SOFT DELETE) 👇
    est_archive = Column(Boolean, default=False)


# --- LA TABLE DES MESSAGES / ALERTES ---
class Message(Base):
    __tablename__ = "messages"

    id = Column(Integer, primary_key=True, autoincrement=True)
    expediteur = Column(String(100))
    destinataire = Column(String(100))
    objet = Column(String(255))
    contenu = Column(Text)
    priorite = Column(String(50), default="Normale")
    date_envoi = Column(DateTime, default=datetime.utcnow)
    est_lu = Column(Boolean, default=False) # 👈 Indispensable pour gérer le badge de notification


# --- NOUVELLE TABLE : LES DROITS D'ACCÈS AUX PROJETS ---
class AccesProjet(Base):
    __tablename__ = 'acces_projets'
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    nom_projet = Column(String(255), index=True)
    utilisateur_id = Column(Integer, ForeignKey('utilisateurs.id'))


# 4. L'EXÉCUTION (Création des tables)
if __name__ == "__main__":
    Base.metadata.create_all(engine)
    print("\n=== SUCCÈS ===")
    print("Les tables (y compris 'messages', 'archivage' et 'acces_projets') ont été créées avec succès dans MySQL !")