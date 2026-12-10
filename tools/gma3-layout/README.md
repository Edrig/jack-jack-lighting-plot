# Layout grandMA3 : télécommande de la setlist + écran NDI

Icônes pour piloter la setlist (mode concert) depuis un layout grandMA3, avec l'écran du concert en NDI dans le même layout. Il faut le **Pont régie 1.7** (ou plus) lancé sur l'ordinateur de la setlist, voir `tools/pont-regie/README.md`.

- `icones/` : tuiles 256 × 256 de couleur avec le texte (à utiliser telles quelles).
- `fonds/` : artistes et morceaux sans texte, n° en coin : le **nom de la macro** (nom de l'artiste, titre du morceau) s'affiche par-dessus. La setlist donne ces noms : panneau Pont régie ▸ **⬇ Noms des macros grandMA3** (fichier texte : icône, nom de macro, ligne SendOSC, pour chaque artiste et chaque morceau de la soirée). Les touches Morceau jouent dans l'artiste en cours : renommer ou faire une rangée par artiste.
- `glyphes/` : le même dessin, blanc sur fond transparent, sans texte (la couleur et le nom viennent alors de l'élément grandMA3).
- `exemple-layout.png` : une disposition possible (écran NDI 16:9 à gauche, transport à droite, artistes et morceaux en bas).

## Commandes (une macro par tuile)

1 = numéro de la ligne OSC (Menu ▸ In & Out ▸ OSC : IP de l'ordinateur du pont, port 8000, *Send* activé). Garder `,i,…` dans les guillemets, sinon grandMA3 refuse et n'envoie rien.

| Fichier | Rôle | Ligne de macro |
|---|---|---|
| `prev.png` | Précédent | `SendOSC 1 "/setlist/prev,i,1"` |
| `next.png` | Suivant | `SendOSC 1 "/setlist/next,i,1"` |
| `start.png` | Top / reprise | `SendOSC 1 "/setlist/start,i,1"` |
| `pause.png` | Pause | `SendOSC 1 "/setlist/stop,i,1"` |
| `play.png` | Lecture / pause | `SendOSC 1 "/setlist/play,i,1"` |
| `ndi.png` | Écran NDI | vue / élément vidéo (pas de commande) |
| `artiste-1.png` | Artiste 1 | `SendOSC 1 "/setlist/artist,i,1"` |
| `artiste-2.png` | Artiste 2 | `SendOSC 1 "/setlist/artist,i,2"` |
| `artiste-3.png` | Artiste 3 | `SendOSC 1 "/setlist/artist,i,3"` |
| `artiste-4.png` | Artiste 4 | `SendOSC 1 "/setlist/artist,i,4"` |
| `artiste-5.png` | Artiste 5 | `SendOSC 1 "/setlist/artist,i,5"` |
| `artiste-6.png` | Artiste 6 | `SendOSC 1 "/setlist/artist,i,6"` |
| `artiste-7.png` | Artiste 7 | `SendOSC 1 "/setlist/artist,i,7"` |
| `artiste-8.png` | Artiste 8 | `SendOSC 1 "/setlist/artist,i,8"` |
| `morceau-01.png` | Morceau 1 | `SendOSC 1 "/setlist/go,i,1"` |
| `morceau-02.png` | Morceau 2 | `SendOSC 1 "/setlist/go,i,2"` |
| `morceau-03.png` | Morceau 3 | `SendOSC 1 "/setlist/go,i,3"` |
| `morceau-04.png` | Morceau 4 | `SendOSC 1 "/setlist/go,i,4"` |
| `morceau-05.png` | Morceau 5 | `SendOSC 1 "/setlist/go,i,5"` |
| `morceau-06.png` | Morceau 6 | `SendOSC 1 "/setlist/go,i,6"` |
| `morceau-07.png` | Morceau 7 | `SendOSC 1 "/setlist/go,i,7"` |
| `morceau-08.png` | Morceau 8 | `SendOSC 1 "/setlist/go,i,8"` |
| `morceau-09.png` | Morceau 9 | `SendOSC 1 "/setlist/go,i,9"` |
| `morceau-10.png` | Morceau 10 | `SendOSC 1 "/setlist/go,i,10"` |
| `morceau-11.png` | Morceau 11 | `SendOSC 1 "/setlist/go,i,11"` |
| `morceau-12.png` | Morceau 12 | `SendOSC 1 "/setlist/go,i,12"` |

## Mise en place

1. **Images** : copier `icones/` (ou `glyphes/`) sur une clé dans `gma3_library/media/images`, puis importer dans le pool *Images*.
2. **Macros** : une macro par tuile avec la ligne ci-dessus, nommée comme la tuile.
3. **Apparences** : une apparence par image, puis l'assigner à la macro (ou à l'élément du layout).
4. **Layout** : glisser les macros dans un layout et les disposer comme `exemple-layout.png`.
5. **Écran NDI** : pool *Videos* ▸ objet vide ▸ *Source* ▸ **NDI** ▸ « … (Setlist Jack Jack / Toï Toï) ». Faire une apparence avec cette vidéo et la mettre sur un grand élément 16:9 du layout (par exemple une macro vide nommée « Écran NDI »). L'image suit la pause : chrono figé pendant `/setlist/stop`.

Les noms exacts des menus peuvent varier selon la version de grandMA3. Non testé sur console.
