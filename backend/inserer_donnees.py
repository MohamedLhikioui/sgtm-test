import pandas as pd
from sqlalchemy.orm import sessionmaker
from database import engine, DocumentSGTM
from test_extraction import extraire_donnees_sgtm

# Fonction de conversion : transforme tout NaN/vide en None pour MySQL
def nettoyer_valeur(valeur):
    if pd.isna(valeur):
        return None
    return str(valeur)

print("1. Lancement de l'extraction Excel...")
fichier_excel = 'data/SDS SPH-PSA.xlsx'
donnees_propres = extraire_donnees_sgtm(fichier_excel)

print(f"2. {len(donnees_propres)} documents nettoyés prêts pour l'insertion.")

# Création de la session SQLAlchemy
Session = sessionmaker(bind=engine)
session = Session()

print("3. Insertion des données dans MySQL en cours...")
try:
    for doc in donnees_propres:
        # On applique la conversion sur chaque champ
        nouvelle_ligne = DocumentSGTM(
            numero_doc=nettoyer_valeur(doc['Supplier Document NUMBER']),
            titre_doc=nettoyer_valeur(doc['Supplier Document TITLE']),
            date_livraison=nettoyer_valeur(doc['Final (Certified) Forecast Due Date']),
            categorie=nettoyer_valeur(doc['Categorie'])
        )
        session.add(nouvelle_ligne)

    # Validation de la transaction
    session.commit()
    print("\n=== SUCCÈS ABSOLU ===")
    print("Tous les documents ont été sauvegardés dans MySQL Workbench !")

except Exception as erreur:
    session.rollback()
    print(f"\nUne erreur est survenue : {erreur}")

finally:
    session.close()