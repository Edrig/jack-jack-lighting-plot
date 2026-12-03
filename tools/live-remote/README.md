# PlanFeu : Ableton Live → setlist du plan feu

Script de surface de contrôle pour **Ableton Live 11** (Mac et Windows). En mode concert, la setlist suit Live : piste et clip en cours, position exacte, lecture / arrêt, tempo, forme d'onde ; le ▶ / ⏸ de la page commande Live.

**Télécharger :** [PlanFeu-Live.zip](https://github.com/Edrig/jack-jack-lighting-plot/raw/main/tools/live-remote/PlanFeu-Live.zip)

## Installation

1. Dézippe : tu obtiens un dossier `PlanFeu` (avec `__init__.py` et `PlanFeu.py` dedans).
2. Copie ce dossier dans **Documents ▸ Ableton ▸ User Library ▸ Remote Scripts** (crée `Remote Scripts` s'il n'existe pas). Même chemin sur Mac et Windows.
3. Quitte et relance Live.
4. **Live ▸ Préférences ▸ Link, Tempo & MIDI ▸ Surface de contrôle** : choisis **PlanFeu**, Entrée et Sortie : **Aucun**.
5. Sur le même ordinateur, ouvre la setlist dans Chrome ou Edge ▸ **🎵 Audio / Ableton** ▸ **Connecter Live**. L'état affiche « ▶ … BPM · piste · clip ».

Les autres appareils (régie lumière, son) voient le même état via la synchro 🔗 de la setlist.

## Si ça ne marche pas

- **PlanFeu n'est pas dans la liste** : le dossier doit s'appeler exactement `PlanFeu` et contenir directement `__init__.py` (pas un dossier en trop après le dézippage). Relance Live.
- **« Live non joignable »** : vérifie que PlanFeu est bien choisi en surface de contrôle, et que la page est ouverte sur le même ordinateur que Live.

Sécurité : le script n'écoute que sur l'ordinateur lui-même (`127.0.0.1:20810`) et n'accepte que les pages du plan feu.
