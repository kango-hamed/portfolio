---
titre: "KULTURE360 — parcelle connectée"
nom: "KULTURE360"
ordre: 6
visible: true   # false = masqué en ligne (reste visible dans les aperçus de brouillon)
depot: ""   # dépôt GitHub source, ex. kango-hamed/nom (sert à l'import)
icone: leaf
accent: orange
categorie: "IoT"
statut: "En ligne"
filtres: [iot, backend, devops]
accroche: "Une parcelle agricole *connectée* à sa plateforme."   # le mot entre *étoiles* est mis en couleur
resume: "Un capteur de terrain envoie la température d'une parcelle et reçoit des commandes d'irrigation depuis une plateforme web."
lien: "https://k360.eng-ineer.com"
code: ""   # lien GitHub du dépôt
points:
  - "Arduino Uno R4 WiFi + sonde DS18B20"
  - "Contrat API versionné : télémétrie, commandes, acquittements"
  - "Plateforme, interface ferme et API sur sous-domaines dédiés"
stack: ["Arduino", "API REST", "HTTP/JSON", "DNS"]
stackDetail:
  - groupe: "Matériel"
    techs: ["Arduino Uno R4 WiFi", "DS18B20", "OneWire"]
  - groupe: "Échanges"
    techs: ["HTTP/JSON", "API REST /api/v1"]
  - groupe: "Mise en ligne"
    techs: ["Sous-domaines", "DNS"]
fonctionnalites:
  - titre: "Télémétrie"
    texte: "La carte publie la température mesurée par la sonde DS18B20 vers la Core API."
  - titre: "Commandes à distance"
    texte: "Elle récupère les commandes, pilote l'actionneur d'irrigation puis renvoie un acquittement."
  - titre: "Contrat d'API fixe"
    texte: "Routes versionnées et identifiants stables (parcelle, appareil, capteur) partagés entre matériel et logiciel."
architecture:
  - ligne: "Terrain"
    etapes:
      - { nom: "DS18B20", role: "sonde" }
      - { nom: "Uno R4 WiFi", role: "contrôleur" }
      - { nom: "Irrigation", role: "actionneur" }
  - ligne: "Plateforme"
    etapes:
      - { nom: "POST /telemetry", role: "mesures" }
      - { nom: "GET /commands", role: "ordres" }
      - { nom: "POST /acks", role: "acquittements" }
      - { nom: "api-k360", role: "Core API" }
      - { nom: "k360 · farm-k360", role: "interfaces web" }
defis:
  - titre: "Du prototype au réseau public"
    texte: "L'adresse IP locale utilisée en prototypage a été remplacée par des sous-domaines dédiés à l'API et aux interfaces."
# Médias : ajoute "fichier" (dans public/media/kulture360/ ou une URL complète) et "poster" pour les vidéos.
medias:
  - type: video
    legende: "Commande d'irrigation envoyée depuis le web, la LED s'allume"
    fichier: ""
  - type: image
    legende: "Le boîtier capteur sur la parcelle"
    fichier: ""
  - type: image
    legende: "Le tableau de bord k360"
    fichier: ""
---

Un capteur de terrain envoie la température d'une parcelle et reçoit des commandes d'irrigation depuis une plateforme web.
