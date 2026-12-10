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
| 3.19 | Ctrl+K « mac 250 & hd120 », « krypton , parkolor », « 101 thru 104 & hd120 » **(auto)** | Tous les projecteurs de chaque morceau sélectionnés, compte par morceau affiché |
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
| 4.12b | 📘 Dossier : page Feuille de route | Un seul déroulé chronologique (balances, sets numérotés avec fin, changements, ouverture, fin) ; lignes sans heure dans « Horaire à caler » ; contacts et électricité à droite |
| 4.12c | Feuille de route : bloc Pratique + arrivée d'un groupe | Pratique et « Arrivée · groupe » dans le PDF ; ligne sans heure surlignée dans l'éditeur |
| 4.40 | Feuille de route : lien groupe, checklist, pannes **(auto)** | Lien → page lecture seule (horaires du groupe en tête, contacts régie / accueil seulement) ; case cochée gardée ; panne → pastille rouge + liste + PDF |
| 4.49 | Téléphone : menu « ⋯ Plus » | Barre du bas sans débordement ; Matériel, Groupes, Thème, Aide dans Plus |
| 5.50 | Concert sur un appareil → les autres pages Setlist suivent **(auto)** | Passent sur le groupe, bandeau avec morceau et fin estimée, Rejoindre |
| 5.60 | Tchat en portrait **(auto)** | Messages rapides visibles, pas de clavier d'office ; encart de message masqué au toucher |
| 5.70 | 📄 Docs du groupe dans la Setlist **(auto)** | Fiche remplie + PDF envoyés, seulement pour le bon groupe |
| 10.1 | Fiche PDF / photo → setlist **(auto)** | PDF texte : seuls les titres de la setlist ; setlist en image dans le PDF : OCR de cette page ; page son : bouton « N morceaux trouvés » → setlist pré-remplie |
| 12.3 | Couleurs écrites dans les notes de la fiche **(auto)** | « Titre : lumière Bleu » dans les notes → couleur sur le morceau à l'import |
| 10.6 | Conduite en tableau → setlist **(auto)** | 10 lignes, couleurs en ambiance, Strobe en effet, transitions en « puis » + texte dans les notes |
| 9.1 | QR du dossier PDF périmé **(auto)** | Date limite le lendemain 14 h ; contacts publics seuls, pas de wifi ; avant : ouvre le plan ; après : « QR code périmé », rien chargé |
| 4.50 | Pannes entre appareils **(auto)** | Panne notée → dans la feuille de route ; panne d'un autre appareil reprise ; réparée ailleurs → retirée, ne revient pas |
| 4.54 | Frise compacte (téléphone, tablette, couché) | Frise sur une ligne, ≈ 55 px, changement de groupe au toucher |
| 4.17 | ☁ : supprimer une soirée de la Freebox, de GitHub, ou d'un seul des deux quand elle est aux deux endroits **(auto)** | Seule la copie choisie disparaît de la liste ; confirmation demandée |
| 4.18 | Soirée ☁ ouverte avec son mot de passe, puis Lumière → Son → Lumière **(auto)** | Même soirée et même groupe des deux côtés, mot de passe jamais redemandé |
| 4.19 | 💾 Fichier puis 📂 Ouvrir un fichier sur un autre appareil sans réseau **(auto)** | Fichier chiffré avec les deux parties ; soirée retrouvée avec le mot de passe |
| 4.20 | Ctrl+F sur les pages lumière et son **(auto, Freebox simulée)** | Sans soirée ouverte : panneau ☁ ; ensuite : enregistrement direct, message « enregistrée » |
| 4.21 | Ctrl+F alors que la partie a été modifiée ailleurs **(auto)** | Avertissement avec « Recharger » / « Écraser quand même », rien n'est écrasé |
| 4.22 | Serveur Freebox : invités, droits, attente longue **(auto, 24 tests)** | Invité limité à sa soirée, lecture / modif respectées, pas d'accès aux fiches, retrait et expiration, réveil immédiat à chaque enregistrement |
| 4.23 | Soirée en direct entre deux appareils **(auto, vrai serveur local)** | Modif enregistrée toute seule et reçue ; modifs simultanées fusionnées ; rien appliqué pendant la saisie ; Freebox ne voit que du chiffré ; pas d'enregistrement en boucle |
| 4.24 | Accès invité par QR **(auto)** | Création + QR ; lumière en lecture seule (rien enregistré) ; son modifiable et reçu par la régie ; retrait → soirée effacée de l'appareil invité |
| 4.25 | Sur ta vraie Freebox, après mise à jour de la stack | « ● en direct » sur deux appareils, un invité scanné depuis un téléphone |
| 4.26 | Séparation lumière / son côté serveur **(auto)** | Invité « son » : partie lumière refusée par le serveur ; invité sans droit son : partie son pas envoyée ; ancienne soirée convertie à l'ouverture par la régie |
| 4.27 | Dossier de soirée **(auto)** | Une page par groupe : nom en grand, plan agrandi à gauche, input list et retours à droite, consignes / notes / setlist en bas (setlist longue : page à part), « régie Toï Toï » ; projecteurs, plan de feux et patch seulement pour les groupes cochés 🎛 Lighteux |
| 4.28 | Groupe coché 🎚 Sondier → 🖨 PDF sondier **(auto)** | PDF « Patch son » du groupe : input list, retours (+ plateau son depuis la page son) |
| 4.29 | Formulaire du groupe : « Vous venez avec votre technicien ? » | À l'import de la fiche, les cases 🎛 / 🎚 du groupe se cochent |
| 4.30 | Page son, soirée de plusieurs groupes : 🧩 Patch soirée **(auto)** | Même source + même micro = même ligne d'un groupe à l'autre (batterie partagée), nouvelles sources sur des entrées libres ; aperçu avant d'appliquer ; ↶ Patch d'avant |
| 4.31 | Changement de plateau | Les musiciens n'apparaissent plus (ni retirés, ni déplacés) ; seulement le matériel |
| 4.32 | Démo Toï Toï, plans des 4 groupes | Musiciens, instruments et retours sur scène (rien dans le public) |
| 2.30 | Onglet Sol avec une soirée **(auto)** | Implantation du groupe affichée verrouillée, sans palette (projecteurs, musicien, prato, aimant, lier) ; « ✎ Modifier l'implantation » déverrouille ; choix retenu |
| 2.31 | Oops après des modifs du plan, de la feuille de route, du son ou de la setlist **(auto)** | Une ligne par modif, avec ce qui a changé et le groupe |
| 2.32 | Oops après fermeture de l'onglet **(auto)** | L'historique est toujours là au retour (7 jours) |
| 5.30 | 👂 Écoute en mode concert **(auto, son simulé)** | Creux puis reprise → « Nouveau morceau » et passage après 3 s ; break trop tôt ignoré ; applaudissements puis reprise → proposé, Annuler garde le morceau |
| 5.36 | 👂 Écoute en vrai (balance) | Calibrer pendant une balance, puis vérifier le passage au morceau suivant sur un vrai enchaînement |
| 2.32 | Clic sur une ligne de Oops **(auto)** | La soirée revient comme avant cette action ; le retour s'ajoute à Oops (on peut y revenir) |
| 2.33 | Page lumière : rail | Plus de page « Consignes » : consignes, notes et setlist se font dans Setlist |
| 2.34 | Page son **(auto)** | Plateau verrouillé par défaut, palette masquée (sauf 📄 Importer une fiche) ; ✎ déverrouille ; choix retenu |
| 2.35 | Menus | Setlist : 💡 Lumière / 🎚 Son en haut ; pages Toï Toï : bascule Lumière ↔ Son en bas du menu principal |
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
| 5.13 | Tchat ouvert en mode concert : taper « p », Espace, flèches dans le message ; bouton 🍹 Punch **(auto)** | Le texte s'écrit, ni lecture ni changement de morceau ; « 🍹 On boit un punch ? » envoyé |
| 5.14 | Live sur l'appareil A (script PlanFeu), appareil B synchronisé en mode concert **(auto, Live simulé)** | B affiche « Live (autre appareil) », la piste, la forme d'onde et la position ; pause dans Live = chrono figé sur B |
| 5.12 | Synchro et tchat entre deux appareils (ntfy) | Morceau suivant sur les deux, messages reçus |
| 5.15 | Mode concert, piste locale : 🔉 Fade avec durée 2 s (touche F) **(auto)** | Volume descend, compte à rebours, puis pause ; volume rétabli |
| 5.16 | 🎵 Audio : « fade à 0:02 sur 1 s » sur un morceau enchaîné, lecture **(auto)** | Fondu automatique à 0:02, puis morceau suivant ; zone de fade visible sur la forme d'onde |
| 5.17 | Deux appareils dans le même salon : titre changé sur A **(auto, relais simulé)** | B mis à jour en quelques secondes, message « Setlist mise à jour » + Annuler |
| 5.18 | B en train d'écrire dans un champ quand A modifie **(auto)** | La modif attend que B sorte du champ, rien n'est écrasé pendant la saisie |
| 5.19 | B en mode concert, A ajoute un morceau **(auto)** | Liste du concert mise à jour, chrono et morceau en cours gardés |
| 5.20 | Fade programmé réglé sur A **(auto)** | Même fade sur B |
| 5.21 | Un 3e appareil rejoint le salon avec une ancienne version **(auto)** | Il reçoit la version la plus récente |
| 5.22 | Option « Partager les modifications de la setlist » coupée **(auto)** | Plus rien n'est envoyé ni reçu |
| 5.23 | iPhone : fade en lecture (Safari ignore le volume de l'élément audio) | Le fondu s'entend quand même (gain Web Audio) |
| 5.24 | Chrome / Edge sur PC et Mac, mode concert : 🪟 Widget **(auto)** | Petite fenêtre au premier plan : morceau, chrono, consigne suivante, ▶/⏸, 🔉, Suivant ; fermée avec le concert |
| 5.27 | Mode concert, 🪟 Widget **(auto)** | Le concert passe dans une petite fenêtre à part : même morceau, même chrono, la piste continue |
| 5.28 | L'onglet principal change de page **(auto)** | Le widget continue (piste et chrono) |
| 5.29 | 📌 dans la fenêtre widget **(auto)** | Petite fenêtre au premier plan (Chrome / Edge) |
| 5.30 | Retour sur la setlist : « Reprendre ici » **(auto)** | Le concert revient dans l'onglet, la fenêtre widget se ferme, rien n'est coupé |
| 5.31 | Lien de synchro ?play=1, puis 💡 / 🎚 et rechargement **(auto)** | Concert ouvert une seule fois ; changer de vue ou recharger ne relance pas le concert |
| 5.26 | Bouton 🍹 Punch (ou message rapide « 🍹 On boit un punch ? ») **(auto)** | Notification arc-en-ciel plein écran sur tous les appareils du salon (et dans le widget), ~4 s, vibration sur téléphone ; un clic la ferme |
| 5.25 | Widget par-dessus Live / la console, page de la setlist cachée derrière | Le chrono et le compte à rebours continuent ; P, F, flèches et Espace marchent dans le widget ; taille retenue |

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

## Campagne du 03/12/2026

131 contrôles automatiques : **131 OK**, **0 KO**.

| Test | Résultat |
|---|---|
| 1.1 syntaxe JS | OK |
| 1.2 JSON valides | OK |
| 1.3 fichiers CORE du service worker | OK |
| 1.4 un seul numéro de version | OK |
| 1.5 groupe.html à jour | OK |
| 1.6 aucun secret dans le dépôt | OK |
| 1.7 soirées chiffrées | OK |
| 1.8 script Live compatible Python 3.7 | OK |
| 1.9 liens internes | OK |
| 1.10 pas de __pycache__ publié | OK |
| 2.1 6 pages × 6 formats sans erreur ni violation CSP | OK |
| 2.2 rien ne dépasse de l'écran | OK |
| 2.3 mode visiteur : plan et patch seulement | OK |
| 2.4 chargement < 3 s | OK |
| 2.5 thème sombre sans erreur | OK |
| 2.6 ?classic | OK |
| 3.1 onglets Grill / Sol JJ | OK |
| 3.2 inspecteur au clic JJ | OK |
| 3.3 ◀ ▶ projecteur suivant / précédent JJ | OK |
| 3.4 ajout avec adresse libre JJ | OK |
| 3.5/3.13 chevauchement signalé JJ | OK |
| 3.6 tourner, dupliquer, supprimer, annuler, rétablir JJ | OK |
| 3.7 mode implantation gardé au rechargement JJ | OK |
| 3.8 export CSV du patch JJ | OK |
| 3.9 export PNG JJ | OK |
| 3.10 export MVR JJ | OK |
| 3.11 fiche technique PDF JJ | OK |
| 3.12 feuilles par univers et étiquettes JJ | OK |
| 3.14 comparaison console (XML + CSV) JJ | OK |
| 3.15 recherche Ctrl+K JJ | OK |
| 3.18 sélection « thru » par ID JJ | OK |
| 3.16 éditeur de grill on / off JJ | OK |
| 3.17 grill en fantôme JJ | OK |
| 3.x sans erreur de page JJ | OK |
| 3.1 onglets Grill / Sol TT | OK |
| 3.2 inspecteur au clic TT | OK |
| 3.3 ◀ ▶ projecteur suivant / précédent TT | OK |
| 3.4 ajout avec adresse libre TT | OK |
| 3.5/3.13 chevauchement signalé TT | OK |
| 3.6 tourner, dupliquer, supprimer, annuler, rétablir TT | OK |
| 3.7 mode implantation gardé au rechargement TT | OK |
| 3.8 export CSV du patch TT | OK |
| 3.9 export PNG TT | OK |
| 3.11 fiche technique PDF TT | OK |
| 3.12 feuilles par univers et étiquettes TT | OK |
| 3.14 comparaison console (XML + CSV) TT | OK |
| 3.15 recherche Ctrl+K TT | OK |
| 3.18 sélection « thru » par ID TT | OK |
| 3.16 éditeur de grill on / off TT | OK |
| 3.17 grill en fantôme TT | OK |
| 3.x sans erreur de page TT | OK |
| 4.1a + Groupe | OK |
| 4.1b chaque groupe garde son implantation | OK |
| 4.3 horaires balance / set | OK |
| 4.4 décaler la soirée +30 / −30 (passage de minuit) | OK |
| 4.2 dupliquer, avancer, retirer | OK |
| 4.6 changements entre groupes | OK |
| 4.7 lien du plan #impl= ouvert ailleurs | OK |
| 4.8 lien plateau lecture seule | OK |
| 4.12 dossier technique de la soirée | OK |
| 4.5 nouvelle soirée | OK |
| 4.x sans erreur | OK |
| 4.9 bibliothèque : enregistrer, exporter, importer | OK |
| 4.9b sans erreur | OK |
| JJ 4.1a + Groupe | OK |
| JJ 4.1b chaque groupe garde son implantation | OK |
| JJ 4.3 horaires balance / set | OK |
| JJ 4.4 décaler la soirée +30 / −30 (passage de minuit) | OK |
| JJ 4.2 dupliquer, avancer, retirer | OK |
| JJ 4.6 changements entre groupes | OK |
| JJ 4.7 lien du plan #impl= ouvert ailleurs | OK |
| JJ 4.8 lien plateau lecture seule | OK |
| JJ 4.12 dossier technique de la soirée | OK |
| JJ 4.5 nouvelle soirée | OK |
| JJ 4.x sans erreur | OK |
| JJ 4.9 bibliothèque : enregistrer, exporter, importer | OK |
| JJ 4.9b sans erreur | OK |
| 4.14a fusion setlist/consignes/notes | OK |
| 4.14b retour à ma version | OK |
| 4.14c sans erreur | OK |
| 4.15a fusion input list | OK |
| 4.15b retour à ma version (son) | OK |
| 4.15c sans erreur (son) | OK |
| 4.16 « Plus tard » : rien appliqué, fiche dans 📚 | OK |
| 4.11 groupe déjà venu : « Reprendre » proposé | OK |
| 4.10 historique : 2 versions et différences | OK |
| 4.10b sans erreur | OK |
| 5.2 coller une setlist | OK |
| 5.3 contradiction consigne / setlist | OK |
| 5.4 ajouter puis annuler | OK |
| 5.5 CSV setlist : export puis import | OK |
| 5.6 export console gMA2 / gMA3 (XML valide) | OK |
| 5.8 consigne suivante : STANDBY à 10 s puis GO à 3 s | OK |
| 5.7 mode concert : suivant / précédent | OK |
| 5.9 bips 🔔 / 🔕 gardés | OK |
| 5.x sans erreur | OK |
| 5.10 audio local : forme d'onde, lecture, saut au clic | OK |
| 5.10b sans erreur | OK |
| 5.15 fade out manuel 2 s puis pause | OK |
| 5.16 fade out programmé (panneau audio) | OK |
| 5.17 synchro des modifs : titre changé sur A → B | OK |
| 5.18 modif reçue pendant la saisie : appliquée en sortant du champ | OK |
| 5.19 mode concert : morceau ajouté ailleurs, sans couper | OK |
| 5.20 fade programmé partagé | OK |
| 5.21 appareil qui rejoint le salon : dernière version | OK |
| 5.22 option de partage coupée : rien n'est envoyé | OK |
| 5.24 widget : ouverture, Suivant, lecture depuis le widget, fermeture avec le concert, 4 tailles | OK |
| 5.26 🍹 punch : notification arc-en-ciel chez l'envoyeur et chez les autres, puis disparaît | OK |
| 5.27–5.30 widget détaché : passage, changement de page, 📌, reprise | OK |
| 6.1 modèle rock + ligne, 48 V sur les statiques | OK |
| 6.2 presets d'instruments (11) | OK |
| 6.6 entrée de stage box en double signalée | OK |
| 6.5 CSV input list : export puis import | OK |
| 6.4 retours repris dans les sorties console | OK |
| 6.3a import d'une fiche collée (setlist ignorée) | OK |
| 6.3b fiche PDF texte | OK |
| 6.3c photo de fiche (OCR) | OK |
| 6.8 fiche plateau son PDF | OK |
| 6.x sans erreur | OK |
| 6.7 musicien du plateau son visible sur le plan lumière | OK |
| 6.7b sans erreur | OK |
| 7.1 formulaire de la soirée : choisir son groupe | OK |
| 7.2 préparer l'envoi : lien régie #r= → plan #grp= | OK |
| 7.4 PDF texte joint : input list et setlist repérées | OK |
| 7.4b photo lue par OCR | OK |
| 7.x sans erreur (formulaire) | OK |
| 7.3 fiche reçue appliquée au groupe et rangée dans 📚 | OK |
| 7.5 / 8.2 champs piégés affichés en texte, rien exécuté | OK |
| 7.3b sans erreur | OK |
| 7.6 formulaire Jack Jack (lumière seule) | OK |
| 8.1 CSP sur chaque page, sans unsafe-eval ni joker | OK |
| 8.4 / 8.5 serveur Freebox (22 contrôles) | OK |
| 8.2 liens #impl= et #ro= piégés : rien exécuté | OK |
| 8.3 imports piégés (bibliothèque, CSV setlist) : rien exécuté | OK |
| 8.x sans erreur | OK |
| 9.1 pages rechargées sans réseau | OK |
| 9.2 pastille « Hors ligne » | OK |
| 9.2b pastille hors ligne de la setlist | OK |
| 10.1 démo : toutes les étapes en 4 formats (lumière, setlist, son) | OK |
| 10.2 flèches et Échap | OK |
| 10.3 quitter la démo : données réelles intactes, pistes de démo supprimées | OK |
| 10.x sans erreur | OK |


### Bugs trouvés par cette campagne (corrigés)

- Setlist : « + Morceau » créait un morceau incomplet qui plantait l'affichage.
- Setlist : « Annuler » après un ajout ne défaisait rien au premier appui.
- Fiche reçue + « Nouveau groupe » : la fiche restait en attente et pouvait s'appliquer à un autre groupe au rechargement suivant.
- « + Ajouter » quand tout le stock d'un appareil est posé : erreur sur les trois plans.
- Visite guidée : Échap et flèches inactifs en mode implantation.

- 34. Toï Toï : 2 PAR 56 au sol sous les ParKolor lat, palette PAR 56 4/6, ParKolor 0/6 (stock sol seul) (OK, Playwright).

- 35. Trousseau des soirées : création au pavé (codes différents refusés), partage entre onglets, verrouillage partout, code faux compté, « taper le mot de passe » à la place, 5 codes faux → bloqué un moment, rien d'effacé, empreinte PRF (authentificateur virtuel) (OK, Playwright). Régressions soirée en direct (6.x) et invités (7.x) OK.
- À tester à la main : empreinte / Face ID sur un vrai téléphone (iPhone Safari, Android Chrome) et Windows Hello.

- 36. Serveur, comptes perso : création, identifiant pris, PIN court, connexion, salles (liste et accès), création de soirée limitée à ses salles, invités de la régie, droits tech, admin par compte, blocage à 10 codes faux et déblocage, déconnexion, suppression, historique, PIN jamais en clair (19/19 OK).
- 37. Comptes dans le site (dont 37.2b : réglages invisibles pour un compte régie) : création par l'admin, connexion au pavé depuis « 🔑 Régie », régie TT enregistre une soirée, tech en lecture seule (bandeau), historique, suppression → session terminée, code faux (OK, Playwright).
- À faire sur la vraie Freebox : mettre à jour regie_store.py, créer le compte admin.

- 38. Formulaire groupe : CSV de setlist au format de l'éditeur, nom du CSV dans le mail, copie complète enregistrée à la régie dès l'envoi, sans doublon (OK, Playwright). Formulaire 7.x OK.

- 39. Demande régie lumière : visiteur sans compte, implantation + panneau, brouillon, envoi → fiches reçues (🎛), ouverture régie en lecture, implantation appliquée, Jack Jack (liste du grill), téléphone, lien depuis le formulaire groupe (OK, Playwright).

- 40. Nom du groupe : un nom de soirée (« 2026-12-12-… ») collé par le remplissage auto est refusé (OK, Playwright).

- 41. Proposition du code PIN après l'enregistrement d'une soirée, création depuis la carte, « Ne plus proposer », fenêtre du code après l'ouverture d'une soirée (rechargement) (OK, Playwright).
- 42. Fiches reçues : seulement la salle de la page + lien vers l'autre, archivage gardé sur le serveur et vu depuis un autre appareil, import → importée + archivée (OK, Playwright). Serveur comptes 36.x OK.

- 43. Setlist ▸ 🎵 : la partie « Pont régie » est visible sans les réglages avancés (OK, Playwright).

- 44. Concert en NDI : ✕ le garde en arrière-plan, OSC « suivant » marche caché, « ▶ Mode concert » le fait revenir, « ■ Arrêter » le ferme (OK, Playwright + vrai Pont régie et NDI).

- 45. Import setlist : durées « 4'57 », « ≈ 2' », « 30" », BPM « (150bpm) » sortis du titre, « On salue » dans les notes, message détecté (node + formulaire 7.x + 12.x OK).

- 46. Pont 1.5 : la page envoie l'état, le pont dessine ; page fermée → source NDI toujours là, chrono qui avance (OK, vrai NDI). 44.x et 25.x / 26.x OK.

- 47. Pont 1.6 : page fermée, un état de synchro chiffré (faux relais) fait passer l'écran NDI au morceau 2 (OK, vrai NDI). 46.x OK.

- 48. Deux onglets : un onglet change de groupe → l'autre affiche « recharger » et n'écrase aucun groupe (OK, Playwright). Soirées 6.x, formulaire 7.x OK.

- 49. Carnet de pannes : absent sans accès régie, présent avec (OK, Playwright).

- 50. Plan simple : plan de base, sans implantation / Élec / X-Y, ligne du patch → plan + sélection (OK, Playwright).

- 51. Plan simple : clé admin ignorée, 📥 seulement avec la régie (OK). 52. Plan simple : implantation à part, soirée intacte, pas d'Oops ; onglet « Ajouter » du panneau en mode modification (OK, Playwright).

- Écran ≥ 900 px, mode implantation sol : onglet « Ajouter » = palette + Outils + Groupe + Fichiers ; boutons fonctionnels ; barre du plan réduite au bouton du mode (JJ et Toï Toï). Téléphone inchangé.

- Vues Face / Côté / Iso (JJ et Toï Toï) : affichage, rotation iso, ⬇ PNG téléchargé ; hauteur des perches modifiable.
- Support « sur pied 2,2 m » : étiquette sur le plan, projecteur à 2,2 m dans les vues.
- Export PNG sol avec et sans focus : deux fichiers, focus absents du second.

- OSC via le Pont régie (Playwright + vrai pont) : start, play (pause / reprise, chrono figé dans l'état NDI), stop puis start, artist 2 puis 1, en mode normal et drag show.

- Plugin grandMA3 : zip téléchargé depuis la setlist (3 fichiers, zip valide) ; Lua exécuté dans un faux grandMA3 (lupa) : macros, lignes SendOSC, attente 1 s, éléments du layout.

- Sécurité de changement de groupe et retour grandMA3 (vrai pont, récepteur UDP) : 1er appui bloqué en cours de morceau, 2e appui passe, passage direct en pause, « artiste + morceau » bloqué au 1er appui ; commandes Assign Appearance reçues pour l'artiste en cours.

### Reste à tester à la main
- Retour grandMA3 sur console : ligne OSC Receive Command, touche artiste verte au changement de groupe.
- Plugin « Setlist layout » sur grandMA3 onPC / console : création des macros, apparences, positions du layout, images.
- grandMA3 réelle : /setlist/play, /setlist/artist n vers le Pont régie 1.7 ; écran NDI figé pendant la pause.

3.16 (déplacer un projecteur dans l'éditeur de grill), 4.13 (soirée ☁ sur la Freebox réelle), 5.11 (Live 11 + script PlanFeu), 5.12 (synchro et tchat entre deux appareils), 7.6 (envoi direct à la Freebox), 9.3 (OCR hors ligne sur l'appareil de régie), et un passage complet sur un vrai téléphone Android et un iPad.
- Visiteur (sans accès régie) : ✎ Mode implantation sol, poser 2 projecteurs, « ✉ Envoyer ce plan sol » → le mail s'ouvre vers la régie avec un lien #impl= ; ouvrir ce lien côté régie.
- Menu ⋯ d'un groupe créé à la main : renommer, vérifier le nom dans la barre et la setlist.
- Boîte de réception : tri par salle, import → archivé, « Sortir des archives ».
- Ctrl+K : « pc jardin », « trad 12 », « univers 1 ».
- Drag show, soirée à 3 artistes : 🎬 Déroulé du show → Alterner, monter une perf, en retirer une ; mode concert : Top départ, Lancer, « Artiste suivant » bascule de groupe, « ☰ Perfs » → choisir une perf d'un autre artiste ; deuxième appareil synchronisé qui suit.
- Deux appareils en mode concert, synchro active : changer de groupe sur l'un → l'autre bascule sans question.
- Chataigne (OSC Remote Control activé, séquences nommées comme les morceaux) : Connecter Chataigne, vérifier ✓ / ✗, Top départ / Suivant lancent les séquences, ⏸ de la page met en pause, séquence lancée dans Chataigne → la page suit ; drag show : Lancer la perf.
- Chataigne : 📁 Dossier du show (fichiers dans un sous-dossier) → 〰 sur les séquences sans rien importer ; recharger la page → « Autoriser » si demandé ; forme d'onde et position en mode concert.
- Soirée : cocher 🎭 Drag show dans la barre Soirée → « + Artiste », lien 🎬 Déroulé ; setlist : déroulé affiché, vocabulaire artiste / perf ; concert : nom de l'artiste en grand.
- Lecteur : ajouter une vidéo à un morceau, mode concert → aperçu, 📺 écran vidéo glissé sur un 2e écran, plein écran, morceau suivant sans vidéo → noir.
- Événement « Couleur » (texte avec une couleur) dans un morceau : en mode concert, le bandeau change de couleur au moment de l'événement.
- Télécommande : python tools/osc-bridge.py, Connecter OSC, depuis la grandMA3 SendOSC /setlist/next, /setlist/go 3, /setlist/start ; MIDI : SendMIDI "Program" 2, notes 1 à 4 ; drag show : /setlist/artist 2.
- Mode concert : 🖥 Écran → fenêtre sans boutons qui suit le concert ; capture NDI (OBS + DistroAV) de cette fenêtre ; fermer le concert → « En attente ».
- Pont régie : lancer l'appli (Mac / Windows), Connecter le pont, cocher Écran du concert en NDI ; voir la source dans NDI Studio Monitor puis sur la grandMA3 (pool Videos ▸ NDI) ; SendOSC depuis la console.
- Plan sol Jack Jack : ⚡ Élec → traits vers les prises murales, tableau sous le plan ; mode implantation : déplacer un projecteur, la ligne change ; Inspecteur ▸ Ligne à la main, Puissance ; fiche technique PDF avec le tableau.
- Mode implantation sol (PC et téléphone) : barre d'outils sur une ligne en haut du plan, palette sur une ligne ; Jack Jack : poser un Strike M au sol → « ↓ à descendre du grill ».
- Implantation sol Jack Jack : palette Quad 2/16…, glisser un Quad sur le plan (souris et doigt) ; toucher puis toucher le plan.
