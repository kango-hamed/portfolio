---
titre: "Entrepôt de données DW SSI"
nom: "DW SSI"
ordre: 9
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: cube
accent: bleu
categorie: "Data"
statut: "TP ETL"
filtres: [data]
accroche: "Des données brutes au *tableau de bord*."   # le mot entre *étoiles* est mis en couleur
resume: "Un pipeline ETL qui alimente un entrepôt de données, restitué dans un tableau de bord."
code: ""   # lien GitHub du dépôt
points:
  - "Extraction, transformation, chargement"
  - "Visualisation Power BI"
stack: ["ETL", "SQL", "Power BI"]
stackDetail:
  - groupe: "Données"
    techs: ["ETL", "SQL"]
  - groupe: "Restitution"
    techs: ["Power BI"]
fonctionnalites:
  - titre: "Extraction"
    texte: "Récupération des données sources."
  - titre: "Transformation et chargement"
    texte: "Nettoyage puis chargement dans l'entrepôt DW SSI."
  - titre: "Restitution"
    texte: "Visualisation décisionnelle dans Power BI."
architecture:
  - ligne: "Pipeline"
    etapes:
      - { nom: "Sources", role: "données brutes" }
      - { nom: "Extract", role: "collecte" }
      - { nom: "Transform", role: "nettoyage" }
      - { nom: "Load", role: "entrepôt" }
      - { nom: "Power BI", role: "tableau de bord" }
suite:
  - "Finaliser la visualisation Power BI"
# Médias : ajoute "fichier" (dans public/media/dw-ssi/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: image
    legende: "Le tableau de bord Power BI"
    fichier: ""
  - type: image
    legende: "Le schéma de l'entrepôt"
    fichier: ""
---

Un pipeline ETL qui alimente un entrepôt de données, restitué dans un tableau de bord.
