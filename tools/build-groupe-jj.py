#!/usr/bin/env python3
"""Génère groupe.html (formulaire groupe du Jack Jack, à la racine) à partir de toitoi/groupe.html.
Le code est le même : la page choisit la salle selon son emplacement. Seuls l'en-tête (titre lu par les
aperçus de liens) et les chemins relatifs changent. À relancer après chaque modification du formulaire."""
import pathlib, re
root = pathlib.Path(__file__).resolve().parent.parent
s = (root / 'toitoi' / 'groupe.html').read_text(encoding='utf-8')
rep = [
    ('href="../favicon.svg"', 'href="favicon.svg"'),
    ('src="../consignes.js', 'src="consignes.js'),
    ('src="../config.js', 'src="config.js'),
    ('<title>Toï Toï Le Zinc — Fiche du groupe</title>', '<title>Jack Jack — Fiche lumière du groupe</title>'),
    ('<h1>Toï Toï Le Zinc — <em>Fiche du groupe</em></h1>', '<h1>Jack Jack — <em>Fiche lumière du groupe</em></h1>'),
]
for a, b in rep:
    assert a in s, a
    s = s.replace(a, b)
s = s.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n<!-- Généré par tools/build-groupe-jj.py depuis toitoi/groupe.html : ne pas modifier à la main. -->', 1)
(root / 'groupe.html').write_text(s, encoding='utf-8')
print('groupe.html écrit')
