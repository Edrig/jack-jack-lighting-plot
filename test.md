# Plan de tests — version alpha

Campagne à passer avant chaque mise en ligne importante. Chaque test a un numéro, une action et le résultat attendu. Les tests marqués **(auto)** sont joués par le script Playwright (hors du dépôt, voir « Lancer la campagne ») ; les autres se font à la main, sur place ou sur un vrai appareil.

## 0. Conditions

- Serveur local : `python3 -m http.server 8765` à la racine du dépôt.
- Navigateur : Chromium (Playwright). À la main : Chrome PC, Chrome Android, Safari iPad.
- Formats d'écran : téléphone 360×780 et 780×360, tablette 820×1180 et 1180×820, PC 1440×900 et 1080×1800 (écran pivoté).
- Accès régie posé (`localStorage['regie-ok']='1'`) sauf pour les tests « visiteur ».

Pages : `index.html` (Jack Jack), `toitoi/index.html` (Toï Toï lumière), `toitoi/son.html` (plateau son), `setlist.html` (éditeur de setlist), `toitoi/groupe.html` et `groupe.html` (formulaires groupe).

## 1. Fichiers du dépôt

| N° | Action | Attendu |
|---|---|---|
| 1.1 | Syntaxe de tous les `.js` et des scripts dans les `.html` **(auto)** | Aucune erreur |
| 1.2 | Lecture de tous les `.json` (démo, régie, soirées, manifestes) **(auto)** | JSON valide |
| 1.3 | Chaque fichier de `CORE` dans `sw.js` existe **(auto)** | Aucun fichier manquant |
| 1.4 | Scripts `?v=` des 5 pages au même numéro **(auto)** | Un seul numéro de version |
| 1.5 | `groupe.html` régénéré depuis `toitoi/groupe.html` **(auto)** | Aucune différence après `build-groupe-jj.py` |
| 1.6 | Recherche de secrets : mots de passe, clés, jetons GitHub, numéros de téléphone **(auto)** | Rien de réel (démo : numéros fictifs 06 00 00 00 0x seulement) |
| 1.7 | Soirées de `soirees/` **(auto)** | Toutes chiffrées (`enc: aes-256-gcm…`), aucune donnée en clair |
| 1.8 | Script Live `PlanFeu` : compilation Python 3.7 **(auto)** | Compile, pas de syntaxe plus récente |
| 1.9 | Liens internes des pages (href, src) **(auto)** | Tous les fichiers visés existent |

## 2. Chargement des pages

| N° | Action | Attendu |
|---|---|---|
| 2.1 | Ouvrir les 6 pages dans les 6 formats **(auto)** | Aucune erreur de page ni de console, aucune violation CSP |
| 2.2 | Même chose : largeur **(auto)** | Rien ne dépasse de l'écran (pas de défilement horizontal de la page) |
| 2.3 | Visiteur (sans accès régie) sur les plans **(auto)** | Plan de base et patch visibles ; soirée, implantation, consignes masquées |
| 2.4 | Temps de chargement local **(auto)** | Page utilisable en moins de 3 s |
| 2.5 | Thème sombre sur chaque page **(auto)** | Aucune erreur, textes lisibles |
| 2.6 | `?classic` sur les plans **(auto)** | L'ancienne interface s'affiche sans erreur |

## 3. Plan lumière (Jack Jack et Toï Toï)

| N° | Action | Attendu |
|---|---|---|
| 3.1 | Onglets Grill / Sol **(auto)** | Le bon plan s'affiche |
| 3.2 | Clic sur un projecteur **(auto)** | Inspecteur rempli (type, mode, adresse) |
| 3.3 | ◀ ▶ dans l'inspecteur **(auto)** | Projecteur précédent / suivant |
| 3.4 | Mode implantation : poser un projecteur depuis la palette **(auto)** | Ajouté avec la première adresse libre du bon univers |
| 3.5 | Adresse en chevauchement saisie à la main **(auto)** | Alerte « chevauche … » |
| 3.6 | Glisser, tourner (R), dupliquer, supprimer, annuler (Ctrl+Z), rétablir (Ctrl+Y) **(auto)** | Chaque action appliquée puis défaite |
| 3.7 | Recharger la page en mode implantation, puis hors mode **(auto)** | Le mode et la vue sont retrouvés |
| 3.8 | Export CSV du patch **(auto)** | Fichier téléchargé, une ligne par appareil |
| 3.9 | Export PNG **(auto)** | Image téléchargée |
| 3.10 | Export MVR (Jack Jack) **(auto)** | Archive téléchargée, contient `GeneralSceneDescription.xml` |
| 3.11 | Fiche technique PDF **(auto)** | Aperçu d'impression construit sans erreur, pages plan + patch |
| 3.12 | Documents de patch : feuilles par univers, étiquettes **(auto)** | Contenu construit, pas d'erreur |
| 3.13 | Contrôle du patch sur un doublon ajouté **(auto)** | Doublon signalé |
| 3.14 | Comparaison console : XML grandMA2 et CSV **(auto)** | Écarts listés, appareils absents des deux côtés |
| 3.15 | Recherche Ctrl+K : un numéro de projecteur, une vue **(auto)** | Résultat trouvé, la vue s'ouvre |
| 3.18 | Ctrl+K « 101 thru 104 », « 101 t 103 + 301 », « 101-104 - 102 » (grill, puis sol en mode implantation) **(auto)** | Les bons ID sélectionnés sur le plan |
| 3.16 | Éditeur de grill : déplacer un projecteur puis annuler | Position revenue |
| 3.17 | Grill en fantôme sur le plan sol **(auto)** | Case cochée = calque visible |

## 4. Soirée

| N° | Action | Attendu |
|---|---|---|
| 4.1 | + Groupe, renommer, changer de groupe **(auto)** | Chaque groupe garde son implantation |
| 4.2 | ⧉ Dupliquer, ◀ ▶ ordre de passage, retirer **(auto)** | Ordre et contenu corrects |
| 4.3 | Horaires de balance et de set **(auto)** | Affichés sur la carte du groupe |
| 4.4 | ⏱ Décaler la soirée de +30 puis −30 min **(auto)** | Balances, sets, feuille de route décalés puis revenus ; passage de minuit correct |
| 4.5 | 🆕 Nouvelle soirée **(auto)** | Soirée vierge, l'ancienne est rangée |
| 4.6 | Changements entre groupes **(auto)** | Liste de ce qui bouge, conflits d'horaires |
| 4.7 | Lien du plan (`#impl=`) : créer puis ouvrir dans un nouvel onglet **(auto)** | Soirée identique |
| 4.8 | Lien plateau lecture seule (`#ro=`) **(auto)** | Plan visible, aucune modification possible ni enregistrée |
| 4.9 | 📚 Enregistrer, charger, + soirée, exporter, importer **(auto)** | Groupe retrouvé à l'identique |
| 4.10 | Historique : deux fiches reçues pour un groupe **(auto)** | Deux versions, différences listées, restauration |
| 4.11 | Groupe déjà venu ajouté vide à une nouvelle soirée **(auto)** | Proposition « Reprendre » |
| 4.12 | 📘 Dossier technique **(auto)** | Page de garde + feuille de route + plans + son + patch |
| 4.14 | Fiche reçue pour un groupe déjà préparé (lumière) : setlist, consignes, notes différentes **(auto)** | Fenêtre « ce qui change » ; en fusion, mes couleurs et notes restent sur les morceaux en commun ; « ↶ Revenir à ma version » rend la préparation d'avant |
| 4.15 | Même chose côté son (input list) **(auto)** | En fusion, mes micros et entrées gardés sur les sources en commun, pas d'entrée en double ; retour à ma version possible |
| 4.16 | « Plus tard » dans la fenêtre **(auto)** | Rien n'est appliqué, la fiche est dans 📚 (🕘) |
| 4.13 | Soirée ☁ chiffrée : enregistrer puis rouvrir avec le mot de passe (Freebox réelle) | Soirée identique ; mauvais mot de passe refusé |

## 5. Consignes, setlist, mode concert

| N° | Action | Attendu |
|---|---|---|
| 5.1 | Consignes en un toucher, notes **(auto)** | Enregistrées avec le groupe |
| 5.2 | Coller une setlist « 3. Hiver 5:00 - bleu, fumée, 92 bpm, strobe à 3:40, enchaîné » **(auto)** | Titre, durée, couleur, effet, BPM, événement et transition reconnus |
| 5.3 | Consigne « Pas de strobe » + strobe dans la setlist **(auto)** | Contradiction signalée |
| 5.4 | Éditeur : ajouter, déplacer, dupliquer, supprimer, annuler **(auto)** | Liste correcte |
| 5.5 | CSV setlist : export puis import **(auto)** | Setlist identique |
| 5.6 | Export console XML grandMA2 / grandMA3 **(auto)** | XML valide, une cue par morceau |
| 5.7 | Mode concert : Top départ, suivant, précédent, flèches **(auto)** | Morceau et chrono suivent |
| 5.8 | Événement minuté : STANDBY à 10 s, GO à 3 s, bip à l'heure **(auto)** | Bloc consignes au bon état |
| 5.9 | 🔔 / 🔕 **(auto)** | Bips coupés et réglage gardé |
| 5.10 | Audio local : piste attachée, lecture, clic sur la forme d'onde **(auto)** | Position suit, saut au clic |
| 5.11 | Live 11 + script PlanFeu : play / stop depuis la page, piste et forme d'onde | Live suit ; priorité à Live |
| 5.12 | Synchro et tchat entre deux appareils (ntfy) | Morceau suivant sur les deux, messages reçus |

## 6. Plateau son

| N° | Action | Attendu |
|---|---|---|
| 6.1 | + Ligne, Modèle groupe rock **(auto)** | Entrées créées, 48 V coché pour les statiques |
| 6.2 | + Instrument… (chaque preset) **(auto)** | Lignes ajoutées ; micro absent du stock noté |
| 6.3 | Import d'une fiche en texte, PDF et photo (OCR) **(auto)** | Entrées et retours reconnus ; lignes de setlist ignorées |
| 6.4 | Retours : pour qui, enceinte, ce qu'il veut entendre, sortie **(auto)** | Enregistrés, repris dans les sorties console |
| 6.5 | CSV input list : export puis import **(auto)** | Identique, colonnes contenu et sortie comprises |
| 6.6 | Stage box : entrée en double, trop d'entrées **(auto)** | Alerte rouge |
| 6.7 | Musicien déplacé sur la page son **(auto)** | Même position sur la page lumière du même groupe |
| 6.8 | Fiche plateau son PDF **(auto)** | Input list, retours, sorties |

## 7. Formulaire groupe

| N° | Action | Attendu |
|---|---|---|
| 7.1 | Formulaire de la soirée (`?gs=`) : choisir son groupe **(auto)** | Nom repris, champs ouverts |
| 7.2 | Remplir et préparer l'envoi **(auto)** | Lien `#grp=` produit |
| 7.3 | Ouvrir le lien `#grp=` sur le plan **(auto)** | Fiche proposée, appliquée au bon groupe, rangée dans 📚 |
| 7.4 | Joindre un PDF texte, un PDF scanné, une photo **(auto)** | Setlist / input list lues, OCR signalé « relis bien » |
| 7.5 | Champs avec du HTML ou du script **(auto)** | Affiché comme du texte, rien n'est exécuté |
| 7.6 | Envoi direct à la Freebox (réelle) | Fiche dans 📥, notification ntfy |

## 8. Sécurité

| N° | Action | Attendu |
|---|---|---|
| 8.1 | CSP présente sur chaque page **(auto)** | Balise CSP, pas de `unsafe-eval` |
| 8.2 | Liens piégés `#impl=`, `#ro=`, `#grp=` avec `<img onerror>` et `javascript:` **(auto)** | Aucun script exécuté |
| 8.3 | Import bibliothèque / CSV piégés **(auto)** | Aucun script exécuté |
| 8.4 | Serveur Freebox : sans clé, mauvaise clé, chemins `..`, noms de fichiers piégés, taille, débit **(auto)** | Refusé (401 / 400 / 413 / 429) |
| 8.5 | Serveur Freebox : dépôt de fiche public, lecture régie, version (If-Match) **(auto)** | Accepté ; conflit de version refusé (409) |

## 9. Hors ligne

| N° | Action | Attendu |
|---|---|---|
| 9.1 | Service worker installé, puis coupure réseau et rechargement des 5 pages **(auto)** | Pages chargées depuis le cache |
| 9.2 | Pastille hors ligne **(auto)** | « Hors ligne » affiché sans réseau |
| 9.3 | OCR hors ligne après un premier usage | Lecture d'une photo sans réseau |

## 10. Démo

| N° | Action | Attendu |
|---|---|---|
| 10.1 | `toitoi/?visite` : parcours lumière → setlist → son dans les 6 formats **(auto)** | Toutes les étapes trouvent leur cible |
| 10.2 | Flèches / Espace / Échap **(auto)** | Suivant, précédent, quitter |
| 10.3 | Quitter la démo **(auto)** | Données réelles intactes, pistes de démo supprimées |

## Lancer la campagne

Les scripts restent hors du dépôt (voir `AGENTS.md`). Ils lancent le serveur local, jouent les tests **(auto)** et écrivent un rapport avec le numéro de chaque test, OK / KO et le détail des erreurs.

## Résultats

Voir la dernière campagne en fin de fichier.
