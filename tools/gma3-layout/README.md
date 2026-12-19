# Layout grandMA3 : télécommande de la setlist + écran NDI

Icônes pour piloter la setlist (mode concert) depuis un layout grandMA3, avec l'écran du concert en NDI dans le même layout. Il faut le **Pont régie 1.7** (ou plus) lancé sur l'ordinateur de la setlist, voir `tools/pont-regie/README.md`.

- `icones/` : tuiles 256 × 256 de couleur avec le texte (à utiliser telles quelles).
- `fonds/` : artistes et morceaux sans texte, n° en coin : le **nom de la macro** (nom de l'artiste, titre du morceau) s'affiche par-dessus. La setlist donne ces noms : panneau Pont régie ▸ **⬇ Noms des macros grandMA3** (fichier texte : icône, nom de macro, ligne SendOSC, pour chaque artiste et chaque morceau de la soirée). Les touches Morceau jouent dans l'artiste en cours : renommer ou faire une rangée par artiste.
- `glyphes/` : le même dessin, blanc sur fond transparent, sans texte (la couleur et le nom viennent alors de l'élément grandMA3).
- `exemple-layout.png` : une disposition possible (écran NDI 16:9 à gauche, transport à droite, artistes et morceaux en bas).

## Plugin qui crée tout (macros, apparences, layout)

- **Pour la soirée** : setlist ▸ panneau Pont régie ▸ **⬇ Plugin grandMA3 : layout setlist**. Le zip contient `setlist_layout.xml` + `setlist_layout.lua` aux noms des artistes et des morceaux de la soirée.
- **Version générique** (Artiste 1–8, Morceau 1–12) : dossier `plugin/`.

1. Copier les deux fichiers sur une clé dans `gma3_library/datapools/plugins/`, pool *Plugins* ▸ *Import*, puis lancer le plugin.
2. Il crée : macro « Écran NDI » (vide, grande, à habiller avec la vidéo NDI), Précédent, Suivant, Top / reprise, Pause, Lecture / pause, puis une rangée par artiste : la touche de l'artiste (met son 1er morceau en attente) et une touche par morceau (choisit l'artiste, attend 1 s, lance le morceau). Chaque macro a son apparence de couleur, et le layout « Setlist » les range.
3. Réglages en tête du `.lua` : n° de ligne OSC, premier n° de macro (1001), de layout (101), d'apparence (1001). Relancer le plugin remplace ce qu'il a créé à ces numéros.
4. Icônes : importer `images-ordre/` (34 images, dans l'ordre, dont 27 à 34 = artistes « en cours ») à la suite dans le pool *Images*, mettre le n° de la première dans `IMAGES`, relancer.

5. **Artiste en cours en couleur** : chaque artiste a deux apparences, normale (n° = macro décalé) et « en cours » (+ 19, vert). Sur la console, la ligne OSC doit avoir *Receive Command* ; dans la setlist (panneau Pont régie ▸ grandMA3) cocher « Retour vers la console » avec l'IP de la console, son port et son préfixe. Le Pont régie (1.8 ou plus) envoie alors `/cmd "Assign Appearance … At Macro …"` à chaque changement de groupe.
6. **Speed master au BPM du morceau** : même réglage, champ « speed master » (1 à 16, 0 = non). Le pont envoie `Master 3.n At BPM …` à chaque morceau qui a un BPM.
8. **Lowlight** : macro « Lowlight bleu » (n° MACRO + 6) : `ClearAll` ▸ `Fixture Thru` ▸ `At Highlight` ▸ `Attribute "ColorRGB_R" At 0` ▸ `Attribute "ColorRGB_G" At 0` ▸ `Attribute "ColorRGB_B" At 100` ▸ `Store Lowlight` ▸ `ClearAll`. Les valeurs de highlight de chaque projecteur, en bleu. Le MVR ne peut pas porter le lowlight (il n'existe pas dans le format GDTF) : à lancer une fois après l'import du MVR.
7. **Sécurité** : si un morceau d'un autre groupe tourne (pas en pause ni arrêté), « artiste n » doit être envoyé deux fois en 4 s ; un morceau d'un autre artiste est ignoré au premier appui. Dans la setlist, la liste ☰ demande confirmation dans ce cas.

Non testé sur console : l'essayer d'abord sur grandMA3 onPC. S'il ne peut pas régler une position ou une image, il le dit dans la ligne de commande et le reste est créé quand même.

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
