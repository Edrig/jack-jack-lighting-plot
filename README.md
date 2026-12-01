# Jack Jack — Plan feu saison 26-27

Plan feu interactif d'une seule page pour le **Jack Jack** : vue **Grill** (P1/U1 → P5/U5, service, perche public) et vue **Sol**, avec patch DMX complet (U1–U7, U8 ×2 guest) et circuits gradués.

Fork de [DaveHomeAssist/lansdowne-lighting-plot](https://github.com/DaveHomeAssist/lansdowne-lighting-plot), adapté d'après les plans *PF Grill* et *PF Sol Jack Jack 26-27* (date 09/25-26, échelle 1/35). Le grill suit la feuille imprimée à jour (annotée à la main), qui diffère du PDF.

## Contenu

| Fichier | Rôle |
|---|---|
| `index.html` | Toute l'appli (HTML/CSS/JS autonome). Onglets Grill / Sol, inspecteur au clic (avec la carte des canaux en adresses absolues), carte DMX par univers, liste compacte par fixture ID, fiches types (canaux du mode, instances, lien GDTF Share + table DMX fabricant), patch complet. |
| `og-card.svg` | Image de partage. |
| `favicon.svg` | Favicon. |

## Implantation sol (groupes accueillis)

**Raccourcis du plan** : Ctrl+Z annuler, Ctrl+Y (ou Ctrl+Maj+Z) rétablir, Ctrl+C / Ctrl+X / Ctrl+V copier, couper, coller la sélection (les copies reçoivent une adresse DMX libre ; on peut coller dans un autre groupe de la même salle), Ctrl+D dupliquer. Boutons ↶ ↷ ⧉ 📋 dans la barre du plan pour le tactile. L'historique est propre à chaque groupe.

Onglet **Sol** → **Mode implantation sol** : déplacer (glisser), tourner (R / Maj+R), dupliquer, supprimer, ajouter des projecteurs du parc ou des « sources du groupe » nommées, saisir le nom du groupe et la date, puis **Exporter PNG** (avec cartouche et récapitulatif du parc utilisé). Pour chaque « source du groupe » (package floor), on saisit quantité, alimentation (direct 16 A / gradué), puissance, canaux DMX, univers (U8 guest A/B, U6, U7) et adresse de départ saisie à la main — la page affiche la plage obtenue et signale les dépassements de 512 et les chevauchements avec le patch maison ou d'autres sources : l'export ajoute le tableau des besoins et les totaux (W, A, canaux par univers). Les modifications restent dans le navigateur ; « Réinitialiser » revient à l'encodage de base.

## CSV

- **Implantation sol** : boutons « ⬇ CSV » / « ⬆ Importer CSV » du mode implantation. Séparateur `;`, UTF-8. Colonnes : `type;nom;fixture_id;univers;adresse;x_m;y_m;rotation;quantite;alimentation;w_unite;dmx_ch_unite;patch_univers;patch_adresse;remarque`. `x_m` = mètres depuis l'axe (négatif = jardin), `y_m` = mètres depuis P1 vers la face. Les lignes `#` (groupe, date) sont relues à l'import. Un `type` inconnu devient une source du groupe.
- **Patch complet** : bouton « ⬇ Export CSV » de la section Patch.

## Utilisation

Ouvrir `index.html` dans un navigateur (ou activer GitHub Pages sur `main`). Aucune dépendance hormis Google Fonts.

## Données

Les projecteurs sont dans le tableau `F` du `<script>` : `add(vue, type, univers|'G', adresse|circuit, x, y, position, note)`.
Les coordonnées sont en points PDF du plan A3 (centre x = 595, perche P1 y = 113, 81 pt = 1 m), donc reprises telles quelles des plans.
Les modes viennent du cartouche « MODES Machines » ; les types de trad (PAR, PC, versatiles…) sont lus d'après les symboles.

À confirmer sur place :
- puissance exacte des PC (650 W / 1000 W) d'après symboles.

Le patch DMX (IDs, univers, adresses, modes) est aligné sur l'export MVR du show grandMA3 ; les gradateurs sont en U9, adresse = numéro de circuit (ID 9xx = 900 + circuit).

Exception : les 6 COLORado latéraux du sol (#309–#314, 6.089 → 6.169, 16 ch) remplacent les PAR 64 trad des circuits 7/8/9 et 16/17/18 ; ce patch est **proposé** et reste à reporter dans le show.

Les projecteurs **au sol** correspondent à l'encodage de base ; leurs emplacements sont fictifs.

## Toï Toï Le Zinc

Le dossier `toitoi/` contient la même appli adaptée au Toï Toï Le Zinc (plan de feux et patch DMX de mars 2026) : https://edrig.github.io/jack-jack-lighting-plot/toitoi/

- Patch repris du show grandMA2 `ttz_edrig_2k26` (identique à la feuille `TTZ-Patch_DMX-mars2026` sauf le sol) : U1–U4, deux gradateurs 12 circuits en 2.001 → 2.024, ID trad = circuit.
- Sol : 6 ParKolor en U4 — contre 214/213/212/215 (4.016 → 4.061), latéraux sur pied 211 (4.001) et 216 (4.076, ajouté : à créer dans le show).
- Positions reprises de la vue de dessus de `TTZ-plans_de_feux_mars26` (A.xxx = U1, B.xxx = U2). Pas d'échelle sur le plan : positions en unités plan.
- Positions au sol : implantation de base (pas de plan de sol fourni).

## Fonctions communes (extras.js)

- **Lien à partager** (mode implantation sol) : toute l'implantation est encodée dans l'adresse (`#impl=…`). La personne qui ouvre le lien choisit « Ouvrir » ; sa propre implantation est mise de côté et peut être restaurée.
- **📄 Fiche technique PDF** : plan grill, implantation sol (ou plan sol de base), besoins des sources de la compagnie, parc utilisé et patch, mis en page en A4 paysage. « Enregistrer en PDF » dans la fenêtre d'impression.
- **Focus éditable** : sélectionner un projecteur fixe, puis glisser la poignée jaune au bout du cône (orientation par pas de 5°, Alt pour un réglage libre) ou saisir orientation, portée et ouverture dans l'inspecteur. Réglages gardés dans le navigateur, lien « réinitialiser » à côté de la case focus.
- **Hors ligne** : service worker (`sw.js`) + manifestes ; les deux plans s'installent sur tablette / téléphone et restent consultables sans réseau.
- **✎ Éditer le grill** (onglet Grill) : glisser les projecteurs (aimantés sur les autres, Maj = libre), R / Maj+R pour tourner, Suppr pour retirer, ajout par type + circuit ou adresse, « ↺ Plan imprimé » pour revenir au PF. Les réglages passent dans le lien partageable et dans le CSV du patch (colonnes `x_m`, `y_m`, `rotation_symbole`, `orientation_deg`, `portee_m`, `ouverture_deg`, `ref`, `modifie`) ; « ⬆ Import CSV » relit ces colonnes, et une ligne Grill sans `ref` ajoute un projecteur.
- **⬇ MVR** (Jack Jack) : reconstruit le MVR du show (`mvr/scene.xml` + GDTF) avec la position de chaque projecteur (perches à 5,50 m par défaut, projecteurs 25 cm dessous, sol à 0,2 m au-dessus du plateau) et un calque « Salle (décor) » en glTF d'après la fiche technique : plateau 12 × 5,20 × 0,80 m, cadre 8,25 m, murs, pendrillons, 6 perches, perche backdrop 3,70 m, américaine face 9,40 m, porteurs, subs et l'orientation des projecteurs fixes vers leur point de focus (visé à 1,5 m). Les projecteurs ajoutés d'un type présent dans le show sont créés, les retirés supprimés.
- **⧉ Sélection multiple au doigt** : bouton dans l'inspecteur ou appui long sur un projecteur.
- **Groupings console** (Jack Jack) : section qui récapitule la numérotation grandMA3 — familles en centaine pleine (Painte 100, LEDBeam 200, COLORado 300, Strike M 400, Blinder 700, Trad 900, Sunstrip 1000), sous-groupings à partir de x50 ; projecteurs : Strike M 401–402, blinders 701–702, trad 901–954 (900 + circuit). L'export MVR applique ces IDs et renumérote les anciens (20xx, 80x).
- **Son (Toï Toï)** — `son.js` + `SON_CFG` dans la page, d'après la fiche technique d'avril 2026 : éléments son dans l'implantation sol (retours MAX12 / MAX15 / SX300, stage boxes DL151 / DL155 / DL451, batterie, amplis, clavier, table DJ, praticable, pieds, DI, prises) avec contrôle du stock ; section « Son » avec input list (source, micro / DI, pied, 48 V, stage box + entrée), 6 lignes de retours, alertes (micros, pieds, entrées en double, capacité des stage boxes et de la PRO1), modèle « groupe rock », CSV. L'input list passe dans le lien partageable et dans la fiche PDF.
- **Soirée** (toutes les pages) : plusieurs groupes dans la soirée, chacun avec son implantation et son patch (et son input list côté son) ; ordre de passage, heures de balance et de set ; la fiche PDF sort l'ordre de passage puis une page par groupe ; le lien partageable transporte toute la soirée.
- **Feuille de route** : date, horaires, contacts, besoins électriques par zone (saisis + calculés depuis les implantations), commune aux pages lumière et son d'une même salle, en tête de la fiche PDF.
- **Toï Toï — plateau son** (`toitoi/son.html`) : page séparée de la lumière ; les entrées de l'input list apparaissent sur le plan (ronds numérotés à glisser) ; visite guidée dédiée.

## Soirées : préparation et concert

- **Importer une fiche** (page son, « 📄 ») : coller l'input list d'une fiche technique ou d'un rider (français ou anglais). Entrées, micros, pieds, 48 V, stage box, retours et instruments sont posés automatiquement.
- **Bibliothèque** (« 📚 » dans la barre Soirée) : enregistrer un groupe déjà venu (son + lumière, partagée entre les deux pages) et le recharger ou l'ajouter à une soirée.
- **Formulaire groupe** (« ✉ Formulaire ») : lien `toitoi/groupe.html` à envoyer au groupe. Il remplit input list, retours, électricité, consignes lumière et setlist, puis renvoie un lien ; ouvert sur la page son ou lumière, il crée ou met à jour le groupe.
- **Conflits** (« ⚠ » dans la barre Soirée, détail dans « Changements de plateau ») : sets qui se chevauchent, balances trop tard, changement trop court pour le travail prévu, adresses DMX qui se chevauchent, entrées en double, fumée d'un groupe à l'autre.
- **Mode concert** : chrono du morceau et du set, fin projetée et retard sur la feuille de route, alerte à 10 min de la fin, pense-bêtes à un temps du morceau (« strobe à 2:10 » dans les notes), couleur de chaque morceau.
- **Export console** (« 🎛 ») : une cue par morceau (nommée d'après la setlist) en macro XML grandMA2 / grandMA3 ou en lignes de commande.
- **Éditeur de setlist** (`setlist.html`, bouton « ✎ Éditeur de setlist » dans Consignes) : tous les groupes de la soirée, ordre au doigt, durée, BPM (avec point qui bat en mode concert), couleurs, effets, enchaînement, pense-bêtes, créneau de set, frise colorée, coller / CSV, export console, impression d'une page par groupe, mode concert. Synchronisé avec la page lumière.
- **Bibliothèque** : « ⬇ Exporter » / « ⬆ Importer » en fichier `.json` pour la sauvegarder ou la passer d'un appareil à l'autre.
- **Consignes** : liste propre à chaque salle (« + Consigne », « ✎ Gérer la liste » : renommer partout, retirer, liste par défaut). Un groupe peut avoir ses propres consignes hors liste, y compris celles ajoutées dans le formulaire groupe.
- **Minutage** : pause entre morceaux réglable (pause, noir, parlé ; enchaîné = 0 s), prise en compte dans le créneau et dans la fin projetée du mode concert.
- **Événements minutés** (éditeur de setlist) : par morceau, une liste « temps · type · précision » (Strobe, Blinders, Fumée, Noir, Couleur, Cue, Solo, Repère). En mode concert : barre de progression avec les repères, prochain événement avec compte à rebours, alerte 3 s avant, bouton « ⏱ Repère » pour noter un temps en direct. Exportés en sous-cues console (2.1, 2.2…), en CSV et à l'impression.
- **Soirées sur GitHub, chiffrées** (« ☁ » dans la barre Soirée) : la soirée est chiffrée (AES-256-GCM, clé dérivée du mot de passe par PBKDF2) puis enregistrée dans `soirees/<nom>.json`. Lien court `…#s=<nom>` qui demande le mot de passe. Une même soirée contient la partie son et la partie lumière. Écriture : jeton GitHub « fine-grained » limité à ce dépôt (Contents : read and write), gardé sur l'appareil.
- **Feuille de route par date** : une par date de soirée (`route:<salle>:<AAAA-MM-JJ>`), on peut préparer plusieurs dates en parallèle. Changer la date du plan change de feuille.
- **📴 Préparer pour ce soir** : vérifie que le site, la setlist et la soirée sont gardés sur l'appareil pour marcher sans réseau, et demande un stockage protégé.
- **Setlist vue son** (`setlist.html?v=son`, bouton « 🎚 Setlist » sur la page son) : notes et événements minutés propres au son (effet, mute, micro, retour, talkback, playback…), la lumière reste visible en rappel.
- **Synchro entre appareils** (bouton 🔗 en mode concert) : même code sur deux téléphones, chacun suit le même morceau avec sa vue (son ou lumière). Relais par ntfy.sh, il faut du réseau. Le bouton « Mode concert » de la page lumière ouvre ce mode concert.
- **Tchat régie** (💬 dans la setlist et en mode concert) : messages entre les appareils du même code de synchro, messages rapides (« Prêt ? », « Go ! », « Coupe la fumée »…), alerte en mode concert. Le salon ntfy.sh porte une empreinte du code et les messages (tchat et synchro) sont chiffrés en AES-GCM avec une clé tirée du code.

## Formulaire groupe

`toitoi/groupe.html` (Toï Toï : son + lumière) et `groupe.html` (Jack Jack : lumière) partagent le même code ; la page choisit la salle selon son emplacement. `groupe.html` est généré par `python3 tools/build-groupe-jj.py` : à relancer après chaque modification du formulaire. Les anciens liens `toitoi/groupe.html?s=jj` redirigent vers `groupe.html`.
