---
titre: "Pseudo-cluster Hadoop sous Docker"
nom: "Hadoop Docker"
ordre: 8
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: nodes
accent: bleu
categorie: "Big data · DevOps"
statut: "TP Master"
filtres: [data, devops]
accroche: "Un cluster Hadoop *dans des conteneurs*."   # le mot entre *étoiles* est mis en couleur
resume: "Un cluster Hadoop complet en conteneurs pour comprendre HDFS et l'exécution distribuée."
code: ""   # lien GitHub du dépôt
points:
  - "Nœuds conteneurisés et mis en réseau"
  - "Compte-rendu technique documenté"
stack: ["Docker", "Hadoop", "HDFS", "Linux"]
stackDetail:
  - groupe: "Conteneurs"
    techs: ["Docker", "Réseau Docker"]
  - groupe: "Big data"
    techs: ["Hadoop", "HDFS"]
  - groupe: "Système"
    techs: ["Linux"]
fonctionnalites:
  - titre: "Pseudo-cluster"
    texte: "Les services Hadoop tournent dans des conteneurs Docker reliés par un réseau dédié."
  - titre: "Stockage distribué"
    texte: "Manipulation de fichiers répartis sur HDFS."
  - titre: "Compte-rendu"
    texte: "Démarche documentée étape par étape."
architecture:
  - ligne: "Cluster"
    etapes:
      - { nom: "Docker", role: "conteneurs" }
      - { nom: "Réseau", role: "communication" }
      - { nom: "NameNode", role: "métadonnées" }
      - { nom: "DataNodes", role: "blocs HDFS" }
# Médias : ajoute "fichier" (dans public/media/hadoop-docker/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: image
    legende: "Les conteneurs du cluster en marche"
    fichier: ""
  - type: image
    legende: "L'interface web HDFS"
    fichier: ""
---

Un cluster Hadoop complet en conteneurs pour comprendre HDFS et l'exécution distribuée.
