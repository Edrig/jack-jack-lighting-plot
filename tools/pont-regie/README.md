# Pont régie — OSC et NDI pour la setlist

Petit programme pour **Mac et Windows**, à lancer sur l'ordinateur où la setlist est ouverte (Chrome ou Edge).

- **OSC** : la grandMA3 (ou QLab, TouchOSC, Chataigne…) pilote la setlist : `/setlist/next`, `/setlist/prev`, `/setlist/go 5`, `/setlist/start`, `/setlist/stop`, `/setlist/artist 2`. Port 8000 par défaut (modifiable dans la fenêtre).
- **NDI** : l'écran du concert, sans boutons (artiste, perf / morceau, chrono, progression, consignes, suivant), devient une source NDI sur le réseau : grandMA3, OBS, vMix, Resolume, NDI Studio Monitor… Fond noir ou transparent.

**Télécharger :** [releases ▸ pont-regie](https://github.com/Edrig/jack-jack-lighting-plot/releases/tag/pont-regie) — Windows, Mac Apple Silicon (M1 et suivants), Mac Intel.

## Installation

- **Windows** : télécharger `Pont-regie-Windows.exe` et le lancer : un seul fichier, rien à dézipper (au premier lancement il se déballe une fois dans le dossier de l'utilisateur, ensuite il démarre directement). Au premier lancement, Windows peut afficher « Windows a protégé votre ordinateur » : *Informations complémentaires ▸ Exécuter quand même*. Autoriser l'accès au réseau privé (pare-feu) : il faut pour l'OSC et le NDI.
- **Mac** : dézipper, glisser « Pont regie » dans Applications. Le programme n'est pas signé : la première fois, **clic droit ▸ Ouvrir ▸ Ouvrir** (ou Réglages Système ▸ Confidentialité et sécurité ▸ Ouvrir quand même). Autoriser les connexions réseau entrantes.

## Dans la setlist

Setlist ▸ **🎵 Audio / Ableton / Chataigne ▸ Pont régie** :
1. « Connecter le pont ». L'état affiche « Pont régie 1.6 connecté, OSC sur le port 8000 ».
2. Cocher « Écran du concert en NDI », choisir le nom de la source (par défaut « Setlist Toï Toï » ou « Setlist Jack Jack »), la taille (1280 × 720 ou 1920 × 1080) et le fond.
3. Le pont dessine lui-même l'écran : une fois le concert lancé, la source NDI reste (chrono compris) même si l'onglet de la setlist se ferme. Elle affiche « En attente du concert » tant qu'aucun concert n'est lancé, ou après « ■ Arrêter ». Avec la synchro 🔗, le pont suit aussi seul les changements faits sur les autres appareils (il lui faut Internet).

## grandMA3

**Télécommande OSC** : Menu ▸ In & Out ▸ OSC : une ligne avec l'adresse IP de l'ordinateur du pont, port 8000, *Send* activé. Puis dans une cue ou une macro (1 = numéro de la ligne OSC). Toujours mettre le type et la valeur dans les guillemets (`,i,1`), sinon grandMA3 affiche une erreur et n'envoie rien :

| Commande | grandMA3 |
|---|---|
| suivant / précédent | `SendOSC 1 "/setlist/next,i,1"` · `SendOSC 1 "/setlist/prev,i,1"` |
| top / lancer / reprendre | `SendOSC 1 "/setlist/start,i,1"` |
| pause (chrono et NDI figés) | `SendOSC 1 "/setlist/stop,i,1"` |
| lecture / pause (bascule) | `SendOSC 1 "/setlist/play,i,1"` |
| morceau 5 | `SendOSC 1 "/setlist/go,i,5"` |
| artiste 2 | `SendOSC 1 "/setlist/artist,i,2"` |

Une valeur 0 (relâché d'un bouton) est ignorée pour suivant, précédent, start, stop, play.

**Retour vers la console (1.8)** : le pont peut colorer la touche de l'artiste en cours dans le layout. Sur la console : ligne OSC avec *Receive Command*. Dans la setlist : panneau Pont régie ▸ grandMA3 ▸ « Retour vers la console » (IP, port, préfixe). Le pont envoie seulement des `Assign Appearance <n> At Macro <n>` construits à partir de ces numéros (voir `tools/gma3-layout`). Touches faites à la main (1.12) : champ « macros des artistes », dans l'ordre de passage (ex. `3, 8, 13, 18`), avec au besoin les numéros d'apparences normales et en cours. Noms (1.13) : « Envoyer les noms des groupes et morceaux » écrit les noms sur les macros (`Label Macro n "nom"`) ; avec des macros de morceaux à toi (ex. `20-34`), elles suivent le groupe en cours.

**Afficher le NDI sur la console (compact XT…)** : la console et l'ordinateur du pont sur le même réseau. Pool Videos ▸ éditer un objet vide ▸ *Source* ▸ **NDI** ▸ *Select Source* ▸ « … (Setlist Toï Toï) ». La vidéo s'utilise ensuite comme image d'une *Appearance*, par exemple sur un élément de Layout agrandi dans une vue. Si la liste NDI est vide : vérifier le réseau, et que les logiciels tiers / NDI sont activés dans la console.

## Version Python (sans application)

`pip install -r requirements.txt` puis `python pont_regie.py` (`--port 9000` pour un autre port, `--nogui` sans fenêtre). Sans ces modules, la fenêtre s'ouvre mais affiche « NDI : indisponible » (l'OSC marche quand même).

## Sécurité

La page se connecte au pont en local seulement (`127.0.0.1:20811`), et seule la page du site est acceptée. L'OSC est reçu sur toutes les cartes réseau (port réglable).

NDI® est une marque déposée de Vizrt NDI AB — https://ndi.video/ . Le pont utilise la bibliothèque NDI fournie avec [cyndilib](https://github.com/nocarryr/cyndilib) ; licence NDI : https://ndi.video/sdk/ .
