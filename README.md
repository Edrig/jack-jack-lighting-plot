# Plans feu — Jack Jack et Toï Toï Le Zinc

Nouveautés : voir le [changelog](CHANGELOG.md).

Plans feu interactifs (grill + sol, patch DMX) et outils de régie pour les soirées concerts du **Jack Jack** et du **Toï Toï Le Zinc**. Le site est statique, hébergé sur GitHub Pages, installable sur téléphone et utilisable sans réseau.

| Page | Adresse |
|---|---|
| Jack Jack — plan lumière | <https://edrig.github.io/jack-jack-lighting-plot/> |
| Toï Toï — plan lumière | <https://edrig.github.io/jack-jack-lighting-plot/toitoi/> |
| Formulaire groupe Jack Jack (lumière) | <https://edrig.github.io/jack-jack-lighting-plot/groupe.html> |
| Formulaire groupe Toï Toï (son + lumière) | <https://edrig.github.io/jack-jack-lighting-plot/toitoi/groupe.html> |
| Visite guidée (démo Toï Toï, données fictives) | <https://edrig.github.io/jack-jack-lighting-plot/toitoi/?visite> |

La page son et l'éditeur de setlist s'ouvrent depuis les plans, en mode régie.

## Accès

- **Visiteur** : plan de feu de base, groupings console et patch complet, en lecture seule.
- **Régie** (bouton 🔑, mot de passe régie) : soirées, implantation sol, consignes, feuille de route, page son, setlist. Le mode reste actif sur l'appareil ; 🔒 pour en sortir.
- Le dépôt est public : l'accès régie masque l'interface, il ne protège pas les fichiers. Ce qui est confidentiel passe par les soirées chiffrées (voir [Données et sécurité](#données-et-sécurité)).

## Fonctions

**Plans**
- Vues Grill et Sol, inspecteur au clic (canaux en adresses absolues, ◀ ▶ pour passer d'un projecteur à l'autre), carte DMX par univers, liste compacte, fiches types (canaux, GDTF), groupings console, patch complet avec export CSV.
- Édition du grill et du focus des projecteurs fixes.
- **Implantation sol** par groupe : glisser, tourner (R / Maj+R), copier-coller, annuler (Ctrl+Z / Ctrl+Y), sources du groupe avec besoins électriques et contrôle des adresses DMX.
- **Disposition plateau** : musiciens (batterie, clavier, pied de micro…), pratos 2 × 1 m avec aimant, groupes liés (🔗 Lier, Ctrl+G) qui se déplacent et tournent ensemble, éléments 📌 « reste toute la soirée » recopiés sur tous les groupes. Disposition partagée entre les pages lumière et son du Toï Toï.
- Exports : PNG, fiche technique PDF (A4 paysage), CSV, **MVR** (Jack Jack, avec le décor de la salle et les GDTF), export console grandMA2 / grandMA3.

**Soirées**
- Plusieurs groupes par soirée (changement de groupe instantané), ordre de passage, horaires de balance et de set, 🆕 nouvelle soirée vierge.
- ⇉ Implantation à tous : copie le sol d'un groupe sur les autres, chacun garde ses musiciens et ses pratos.
- Alertes : chevauchements, changements de plateau trop courts, contradictions entre consignes et setlist, adresses ou entrées en double.
- Feuille de route par date, bibliothèque des groupes déjà venus (📚).
- Feuille de route : lien 🔗 par groupe vers `route.html` (lecture seule, données dans le lien, contacts régie / accueil seulement), checklist montage / démontage par salle, carnet de pannes 🔧 (pastille sur le plan, gardé sur l'appareil).
- Page son du Toï Toï : input list, retours, stage boxes, import d'un rider, plateau. Bouton 🔊 Son / 💡 Lumière pour passer d'une page à l'autre sur le même groupe.

**Avec les groupes**
- Formulaire à envoyer au groupe : consignes, setlist (avec événements minutés), placement scénique, documents PDF ou image. Le groupe renvoie un lien, ou envoie directement sa fiche à la régie (📨, quand la Freebox est en place).
- 📥 dans la barre Soirée : fiches et documents reçus.

**Pendant le concert**
- Éditeur de setlist, mode concert (chrono, fin projetée, événements minutés avec compte à rebours), synchro et tchat régie entre appareils (via ntfy.sh, messages chiffrés).
- 📴 Préparer pour ce soir : tout est gardé sur l'appareil pour marcher sans réseau.

## Données et sécurité

- **Soirées ☁** : chiffrées dans le navigateur (AES-256-GCM, clé tirée du mot de passe par PBKDF2, 250 000 itérations, mot de passe de 12 caractères minimum). Elles sont stockées sur la **Freebox** de la régie (voir [`freebox/README.md`](freebox/README.md)), avec une copie de secours possible dans `soirees/` du dépôt. Lien court `…#s=<nom>` qui demande le mot de passe.
- **Fiches des groupes** : déposées sur la Freebox, lisibles seulement avec la clé régie.
- **Liens `#impl=`** : la soirée y est compressée, pas chiffrée. Toute personne qui a le lien peut la lire.
- Les mots de passe de soirées ne sont gardés que le temps de l'onglet. La clé régie Freebox et l'éventuel jeton GitHub restent sur l'appareil, jamais dans le dépôt.
- Les pages appliquent une liste blanche de connexions (CSP) et contrôlent les données des liens et des fiches reçus.

## Sources des plans

- **Jack Jack** : plans *PF Grill* et *PF Sol Jack Jack 26-27* (échelle 1/35). Le grill suit la feuille imprimée à jour, annotée à la main. Patch aligné sur l'export MVR du show grandMA3 ; gradateurs en U9 (adresse = circuit, ID 900 + circuit). Les 6 COLORado latéraux du sol (#309–#314) sont un patch proposé, à reporter dans le show. Prises DMX sol : U7 au lointain, U6 à la face.
- **Toï Toï** : plan de feux et patch DMX de mars 2026, show grandMA2 `ttz_edrig_2k26` (U1–U4, gradateurs en 2.001 → 2.024, ID trad = circuit). Son d'après la fiche technique d'avril 2026.
- Coordonnées en points du plan A3 (Jack Jack : centre x = 595, P1 y = 113, 81 pt = 1 m), reprises telles quelles des plans.
- À confirmer sur place : puissance exacte des PC du Jack Jack (650 ou 1000 W).

## Développement

| Fichier | Rôle |
|---|---|
| `index.html`, `toitoi/index.html` | Plans lumière (données des projecteurs dans le tableau `F`) |
| `toitoi/son.html` + `son.js` | Plateau son du Toï Toï |
| `extras.js` | Fonctions communes : soirées, implantation, exports, sécurité des imports… |
| `consignes.js` | Consignes, analyse de setlist, placement scénique |
| `setlist.html` | Éditeur de setlist et mode concert |
| `toitoi/groupe.html` | Formulaire groupe ; `groupe.html` (Jack Jack) est **généré** par `python3 tools/build-groupe-jj.py` |
| `regie.js`, `regie.json` | Accès régie (vérification du mot de passe, sans donnée) |
| `config.js` | Adresse publique du stockage Freebox |
| `tour.js`, `demo.js`, `demos/` | Visite guidée et démo |
| `sw.js` | Service worker (hors ligne) |
| `mvr/`, `vendor/pdfjs/` | MVR et GDTF du show, pdf.js |
| `freebox/` | Serveur de stockage régie et guide d'installation |

Mise en ligne d'une modification :

```sh
V=$(date +%y%m%d%H%M); sed -i -E "s#\.js\?v=[0-9]+#.js?v=$V#g" index.html toitoi/index.html toitoi/son.html setlist.html toitoi/groupe.html
python3 tools/build-groupe-jj.py
# puis incrémenter la version du cache dans sw.js (plans-vNN), commit et push
```

Fork de [DaveHomeAssist/lansdowne-lighting-plot](https://github.com/DaveHomeAssist/lansdowne-lighting-plot).

## Setlist : audio, Ableton (MIDI) et Ableton Link

- 🎵 Audio / Ableton (page setlist) : pistes audio par morceau, gardées sur l'appareil ; en mode concert le chrono suit la lecture, avec la forme d'onde.
- MIDI (sans script) : sortie « Sync » d'Ableton vers un port virtuel (IAC, loopMIDI, Windows MIDI Services) → Start / Stop / Continue / position / horloge pilotent le chrono ; Program Change n ou note C1+n → morceau n+1. Chrome / Edge.
- Chataigne : « Connecter Chataigne » (OSC Remote Control, port 42000) ; une séquence par morceau, nommée avec son titre ; Suivant / Lancer la perf lancent la séquence, la page suit celle en cours. Voir tools/chataigne/README.md.
- Télécommande OSC / MIDI (grandMA3…) : MIDI direct (Program Change n = morceau n, notes 1–4 = suivant / précédent / top / pause, CC 1 = artiste) ; OSC via tools/osc-bridge.py (/setlist/next, /prev, /go n, /start, /stop, /artist n).
- Pont régie (tools/pont-regie, Mac / Windows) : OSC → setlist et écran du concert en NDI (grandMA3, OBS, vMix…).
- Ableton Live en direct (recommandé) : script de surface de contrôle `tools/live-remote/PlanFeu` (à copier dans User Library ▸ Remote Scripts, choisir « PlanFeu » en surface de contrôle). La page reçoit piste et clip en cours (numéro choisi d'après le titre), position, lecture / arrêt, tempo et forme d'onde (WAV / AIFF) ; ▶ / ⏸ commande Live. ws://127.0.0.1:20810.
- Fiche technique → setlist (`fiche.js`) : texte du PDF lu sur l'appareil, OCR des pages en image (`ocr.js`), setlist repérée dans la fiche ; depuis Coller une setlist ou depuis l'import de fiche de la page son.
- 👂 Écoute (mode concert, `ecoute.js`) : la page écoute une entrée audio (sortie console sur une carte son, ou micro) et repère la reprise après un creux ou des applaudissements ; elle passe au morceau suivant (3 s pour annuler), le propose, ou passe tout de suite. Calibrage sur une balance. Ignorée si un fichier audio ou Live donne déjà le début. Rien n'est enregistré.
- Ableton Link : `tools/link-bridge.py` (`pip install aalink websockets`), à lancer sur le PC régie ; la page s'y connecte en local (ws://127.0.0.1:20809). Start = chrono, Stop = pause, avance calée sur les temps de Link.
