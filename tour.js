/* Visite guidée — premier passage + bouton « ? Visite » pour la relancer */
(function(){
  var KEY = 'tour-done:' + location.pathname;
  var $ = function(s){ return document.querySelector(s); };
  function visible(el){ return el && !el.hidden && el.getClientRects().length > 0; }
  function selected(){ var b = $('#ib'); return b && !b.querySelector('.iempty'); }

  function bt(txt, scope){ var r = scope ? document.querySelector(scope) : document; if (!r) return null; return Array.prototype.filter.call(r.querySelectorAll('button,a'), function(b){ return b.textContent.indexOf(txt) >= 0 && b.getClientRects().length; })[0] || null; }
  var STEPS = [
    { t: 'Bienvenue 👋',
      h: 'Ce site regroupe le plan de feux, le patch et le parc de la salle. Cette visite rapide (1 min) présente l’essentiel. Vous pouvez la quitter à tout moment avec <kbd>Échap</kbd>.' },
    { el: '#plot-grill', pre: function(){ var t = $('#tab-grill'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); },
      t: 'Le plan du grill',
      h: 'Chaque symbole est un projecteur, avec son ID et son adresse DMX (univers.adresse). Les chiffres rouges sont les circuits gradués.<br><b>À vous :</b> cliquez sur un projecteur.',
      wait: selected },
    { el: '#inspector', t: 'L’inspecteur',
      h: 'Fiche du projecteur sélectionné : type, mode, adresse, canaux, lien GDTF.<br>• <kbd>◀</kbd> <kbd>▶</kbd> ou <kbd>←</kbd> <kbd>→</kbd> : projecteur précédent / suivant<br>• <kbd>Ctrl</kbd>/<kbd>Maj</kbd> + clic : multi-sélection<br>• <kbd>✕</kbd> ou <kbd>Échap</kbd> : désélectionner<br>• Focus d’un projecteur fixe : en mode <b>✎ Éditer le grill</b>, glissez la poignée jaune au bout du cône' },
    { el: '.focus-tgl', t: 'Focus approximatif',
      h: 'Affiche les cônes de focus des projecteurs fixes (trad, PAR, découpes…). Caché par défaut pour garder le plan lisible.' },
    { el: '#tab-sol', t: 'Le plan du sol',
      h: '<b>À vous :</b> cliquez sur l’onglet <b>Sol</b>.',
      wait: function(){ var t = $('#tab-sol'); return t && t.getAttribute('aria-selected') === 'true'; } },
    { el: '#pltools', pre: function(){ var t = $('#tab-sol'); if (t && t.getAttribute('aria-selected') !== 'true') t.click(); }, t: 'Mode implantation sol',
      h: 'Le bouton <b>✎ Mode implantation sol</b> permet de préparer l’implantation d’une compagnie : ajouter, glisser, tourner, dupliquer des sources, noter leurs besoins (alim, DMX, adresse avec contrôle des conflits), puis <b>exporter en image</b> ou en <b>CSV</b>, ou copier un <b>🔗 lien à partager</b> qui contient tout le plan. Tout reste enregistré dans votre navigateur.' },
    { el: '#soiree', t: 'Soirée à plusieurs groupes',
      h: 'Un onglet par groupe : chacun a son implantation et ses besoins. <b>+ Groupe</b> en ajoute un, <b>⧉ Dupliquer</b> part du groupe courant, ◀ ▶ règlent l’ordre de passage, avec les heures de balance et de set.' },
    { el: function(){ return $('#shRail') || $('.nav'); }, t: 'Les autres vues',
      h: 'La colonne de gauche passe d’une vue à l’autre : plan, feuille de route, patch, matériel, setlist (carte DMX, liste, types et GDTF). <kbd>Ctrl</kbd>+<kbd>K</kbd> cherche une vue, une action, un groupe ou un projecteur.' },
    { el: '#carte', t: 'Carte DMX',
      h: 'Occupation de chaque univers, adresse par adresse : pratique pour trouver un trou pour un guest.' },
    { el: '.lp-pal', pre: function(){ if (window.PL && !PL.on && window.plSet) plSet(true); else if (window.PL_LOCK) PL_LOCK(false); }, t: 'Poser au doigt',
      h: 'En mode implantation : touchez un projecteur (le chiffre = ce qu’il reste en stock), puis touchez le plan. Il arrive à cet endroit avec la <b>première adresse libre</b> déjà remplie ; l’inspecteur propose une adresse libre et signale les chevauchements.' },
    { el: function(){ return Array.prototype.filter.call(document.querySelectorAll('#shRail .sh-ri'), function(b){ return /Setlist/.test(b.textContent); })[0]; }, t: 'Consignes lumière & setlist',
      h: 'Dans la <b>Setlist</b>, pour chaque groupe : consignes rapides en un toucher (strobe, fumée, noirs…), notes, et la setlist (📋 coller celle envoyée par le groupe) et <b>▶ Mode concert</b> : morceau en cours, suivant, gros boutons. Elles suivent le groupe dans la soirée, le lien et la fiche PDF.' },
    { el: '#route', t: 'Feuille de route',
      h: 'Date, horaires, contacts et besoins électriques par zone (calculés depuis l’implantation). Elle est commune aux pages lumière et son de la salle, et ouvre la fiche PDF.' },
    { el: '#patch', t: 'Patch complet',
      h: 'Tout le patch grill + sol. Cliquez une ligne pour retrouver le projecteur sur le plan. Le bouton <b>CSV</b> exporte le patch.' },
    { el: function(){ return Array.prototype.filter.call(document.querySelectorAll('#shRail .sh-ri'), function(b){ return /Outils/.test(b.textContent); })[0]; }, t: 'Outils',
      h: 'Calculés sur le plan affiché : <b>contrôle</b> du plan, <b>phases</b>, réseau, <b>étiquettes</b> à imprimer, magic sheet, câbles, comptages, notes de travail, lecture d’un <b>MVR</b>, faisceau, dip switch et gélatines. Sans accès régie : faisceau, dip switch et gélatines.' },
    { el: '#ficheBtn', t: 'Fiche technique PDF',
      h: 'Plan grill, implantation sol, besoins de la compagnie et patch, prêts à imprimer ou à « Enregistrer en PDF ».' },
    { el: '#themeBtn', t: 'Thème',
      h: 'Bascule entre le thème clair et le thème sombre néon. Les exports restent toujours en clair.' },
    { el: '#tourBtn', t: 'C’est tout !',
      h: 'Vous pouvez relancer cette visite à tout moment avec ce bouton. Le site marche aussi hors ligne : ajoutez-le à l’écran d’accueil de la tablette pour la régie.' }
  ];

  var SON_STEPS = [
    { t: 'Plateau son 👋',
      h: 'Cette page sert à préparer le plateau son d’une soirée : implantation, micros, input list, retours et feuille de route. Visite rapide, <kbd>Échap</kbd> pour quitter.' },
    { el: '#soiree', t: 'La soirée',
      h: 'Un onglet par groupe, chacun avec <b>son plateau et son patch</b>. <b>+ Groupe</b> en ajoute un, <b>⧉ Dupliquer</b> repart du groupe courant, ◀ ▶ règlent l’ordre de passage, avec les heures de balance et de set.' },
    { el: '.son-pal', t: 'Poser le matériel au doigt',
      h: 'Touchez un élément (Retour, Batterie, Ampli, DJ, Multi, 16 A…) puis <b>touchez le plan</b> à l’endroit voulu. <b>+ Micro</b> ouvre les entrées toutes prêtes (Grosse caisse, Chant lead, Basse…) : micro, pied, 48 V et entrée de DL sont choisis tout seuls, et le micro se place près de son instrument. <b>Modèle…</b> remplit plateau + input list + retours d’un coup, <b>📍 Placer les micros</b> range ceux en attente.' },
    { el: function(){ return bt('🎤 Musicien'); }, t: 'Musiciens et pratos', h: 'Mêmes musiciens et pratos que sur le plan lumière du même groupe : ce qui est posé ou déplacé d’un côté l’est aussi de l’autre. 🔗 Lier, 🧲 Aimant et 📌 <i>reste toute la soirée</i> marchent pareil. <b>💡 Lumière</b> (barre Soirée) revient au plan lumière sur le même groupe.' },
    { el: '#plot-sol', t: 'Le plan',
      h: 'Glissez les éléments pour les placer, <kbd>R</kbd> pour tourner. Les <b>ronds numérotés</b> sont les entrées de l’input list : en pointillé en bas, ils attendent d’être placés. Glissez-les sur le plateau ; double-clic pour les remettre en attente, clic pour retrouver la ligne.' },
    { el: '#inspector', t: 'L’inspecteur',
      h: 'Élément sélectionné : étiquette (par ex. « Mix 1 · chant » pour un retour), position, rotation. <b>📌 Reste sur le plateau toute la soirée</b> le copie dans tous les groupes (repère ◆ sur le plan) : on peut le déplacer d’un groupe à l’autre, il ne sera jamais « à retirer ». <kbd>⧉</kbd> ou appui long pour sélectionner plusieurs éléments au doigt.' },
    { el: '#son', t: 'Input list et retours',
      h: '<b>+ Ligne</b> ou <b>Modèle groupe rock</b>, puis source, micro / DI (stock de la salle), pied, stage box et entrée. Le 48 V se coche tout seul pour les statiques et les DI actives. En dessous, les 6 lignes de retours.' },
    { el: '.son-warn', t: 'Contrôle',
      h: 'Vert si tout va bien. En rouge : micros, pieds ou retours au-delà du stock, entrée de stage box en double ou inexistante, plus de 40 entrées sur la PRO1.' },
    { el: '#changements', t: 'Changements de plateau',
      h: 'Entre deux groupes : ce qu’il faut retirer, installer, déplacer ou laisser en place, les entrées à débrancher / câbler / repatcher et les retours qui changent. Dans la barre Soirée, « voir … » affiche le plateau précédent en transparence.' },
    { el: '#route', t: 'Feuille de route',
      h: 'Date, horaires (le bouton ajoute balances et sets de la soirée), contacts, besoins électriques par zone. Commune avec la page lumière.' },
    { el: '#ficheBtn', t: 'Fiche PDF',
      h: 'Feuille de route, ordre de passage, puis pour chaque groupe : plateau avec les micros, input list et retours.' },
    { el: '#shareBtn', t: 'Lien du plan',
      h: 'Un lien qui contient toute la soirée (groupes, plateaux, input lists, feuille de route) à envoyer aux groupes ou au collègue.' },
    { el: '#tourBtn', t: 'C’est tout !', h: 'La visite se relance avec ce bouton.' }
  ];
  // nouveautés côté son
  SON_STEPS.splice(3, 0, { el: function(){ return bt('Importer une fiche'); }, t: 'Importer une fiche technique',
      h: 'Collez l’input list du rider du groupe (français ou anglais) : les lignes deviennent des entrées avec micro, pied, 48 V et entrée de stage box, et les retours sont comptés.' });
  SON_STEPS.splice(SON_STEPS.length - 1, 0, { el: '.so-sl', t: 'Setlist côté son', h: 'Ouvre l’éditeur de setlist en vue son : notes et événements son par morceau (mute, effet, talkback…), mode concert synchronisé avec la lumière.' });

  // éditeur de setlist (setlist.html)
  var SL = /setlist\.html$/.test(location.pathname);
  function closeSc(){ var x = bt('✕', '#sc .hd'); if (x) x.click(); }
  function openSc(){ if (!$('#sc')){ var p = $('#d-play'); if (p) p.click(); } }
  var SL_STEPS = [
    { t: 'Éditeur de setlist 🎼', pre: closeSc, h: 'Une page pour préparer les setlists de toute la soirée, en lumière ou en son. Tout est enregistré au fil de l’eau. <kbd>Échap</kbd> pour quitter la visite.' },
    { el: '#tabs', t: 'Un onglet par groupe', h: 'Les groupes de la soirée, avec leur nombre de morceaux. La setlist suit le groupe sur le plan lumière.' },
    { el: '#ghead', t: 'Minutage et créneau', h: 'Durée totale, transitions comprises (pause, noir, parlé, réglables ici), comparée au créneau de la feuille de route : la jauge passe au rouge si le set dépasse. La frise montre les couleurs morceau par morceau.' },
    { el: '#slwarn', t: 'Contradictions', h: 'Une consigne « Pas de strobe » et un strobe dans la setlist, ou deux consignes opposées : c’est signalé ici et sur le morceau concerné.' },
    { el: '#cons', t: 'Consignes du groupe', pre: function(){ var c = $('#cons'); if (c) c.open = true; }, h: 'Les consignes en un toucher, celles propres au groupe (en pointillé) et les notes. <b>✎ Gérer la liste</b> pour renommer ou ajouter les consignes de la salle.' },
    { el: '.song', t: 'Un morceau', pre: function(){ var c = $('#cons'); if (c) c.open = false; }, h: 'Titre, durée, BPM, transition vers le suivant, couleurs en un toucher, effets, notes. Poignée ⋮⋮ pour réordonner, ⧉ pour dupliquer, <kbd>Ctrl</kbd>+<kbd>Z</kbd> pour annuler.' },
    { el: function(){ var a = $('.song .evadd'); return a && a.parentNode; }, t: 'Événements minutés', h: 'Strobe à 2:10, blinders, noir, solo, repère… avec la frise du morceau. En mode concert, ils clignotent 3 s avant.' },
    { el: '#b-paste', t: 'Coller une setlist', h: 'Collez la setlist du groupe : « 3. Hiver 5:00 - bleu, fumée, 92 bpm, strobe à 3:40, enchaîné ». Couleurs, effets, BPM, événements et transitions sont reconnus. Le formulaire groupe utilise la même écriture.' },
    { el: '#b-cons', t: 'Export console', h: 'Une cue par morceau (et des sous-cues pour les événements) en XML pour grandMA2 / grandMA3, plus CSV et impression d’une page par groupe.' },
    { el: '.vsw', t: 'Lumière / Son', h: 'La même setlist, vue son : notes et événements son par morceau.' },
    { el: '#d-chat', t: 'Tchat régie', pre: closeSc, h: 'Messages entre la régie lumière et la régie son (ou le plateau) : messages rapides « Prêt ? », « Coupe la fumée »… Chiffré, sur le même code que la synchro.' },
    { el: '#sc .cur', t: 'Mode concert', pre: openSc, h: 'Morceau en cours en grand, ambiance, effets, notes, et le suivant en dessous. Chrono du morceau et du set, fin projetée par rapport au créneau, prochain événement avec compte à rebours.' },
    { el: '#sc .ft', t: 'Gros boutons', pre: openSc, h: '« Top départ » lance le chrono, puis Suivant / Précédent (ou balayer l’écran, ou les flèches du clavier). Pensé pour le téléphone posé sur la console.' },
    { el: '#sc .hd', t: 'Synchro, tchat, repère', pre: openSc, h: '🔗 relie plusieurs appareils : quand la lumière passe au morceau suivant, le son suit (ou l’inverse). 💬 ouvre le tchat. ⏱ Repère note l’instant dans le morceau pour la prochaine fois.' },
    { el: '#tourBtn', pre: closeSc, t: 'Fin de l’éditeur', h: 'La visite se relance avec ce bouton.' }
  ];
  if (SL) STEPS = SL_STEPS;
  else if (window.PAGE_MODE === 'son') STEPS = SON_STEPS;

  // ── démo complète (lien « ?visite ») : enchaîne plan lumière → éditeur → plateau son
  function nextLink(href, tour, label){ return '<p style="margin:10px 0 0"><a href="' + href + '" onclick="try{sessionStorage.setItem(\'demo-tour\',\'' + tour + '\')}catch(e){}" style="display:inline-block;background:#C9A227;color:#1C1A2B;font-weight:700;padding:8px 12px;border-radius:6px;text-decoration:none">' + label + '</a></p>'; }
  var base = (document.querySelector('script[src*="tour.js"]') || {}).src || ''; base = base.replace(/tour\.js.*$/, '');
  // aides pour la démo : vues du rail, menus, fenêtres
  function anyBt(txt, scope){ var r = scope ? document.querySelector(scope) : document; if (!r) return null; return Array.prototype.filter.call(r.querySelectorAll('button,a'), function(b){ return b.textContent.indexOf(txt) >= 0; })[0] || null; }
  function rail(txt){ return Array.prototype.filter.call(document.querySelectorAll('#shRail .sh-ri'), function(b){ return b.textContent.indexOf(txt) >= 0; })[0] || null; }
  function closeDet(){ Array.prototype.forEach.call(document.querySelectorAll('details.sh-menu[open]'), function(d){ d.removeAttribute('open'); }); }
  function openDet(sel){ closeDet(); var d = document.querySelector(sel); if (d) d.setAttribute('open', ''); return d; }
  function closePop(){ closeDet(); ['.lib-pan', '.pd-mod'].forEach(function(s){ var p = document.querySelector(s); if (p) p.remove(); }); }
  function goGroup(re){ var t = Array.prototype.filter.call(document.querySelectorAll('#soiree .so-t'), function(b){ return re.test(b.textContent); })[0]; if (t && !t.classList.contains('on')) t.click(); }
  function solEdit(){ closePop(); var sv = document.getElementById('plot-sol'); if (window.show && sv && sv.hasAttribute('hidden')) show('sol'); if (window.PL && !PL.on && window.plSet) plSet(true); }
  var LUM_DEMO = [
    { pre: closePop, t: 'Démo Toï Toï 👋', h: 'Une soirée fictive du 12 décembre avec 4 groupes (Lila Moon, Les Sangliers, Yann Ponthus, DJ Okapi), préparée de A à Z : plan lumière, setlists, plateau son, feuille de route.<br>Tout se touche : la démo vit à part, les vraies données ne bougent pas.<br><br><b>Pour présenter :</b> <kbd>→</kbd> / <kbd>Espace</kbd> suivant, <kbd>←</kbd> précédent (une télécommande de présentation marche aussi), <kbd>Échap</kbd> pour quitter la visite.' },
    { el: '#soiree', pre: function(){ closePop(); if (window.show) show('sol'); }, t: 'La soirée', h: 'Un onglet par groupe dans l’ordre de passage, avec l’heure de set ou de balance et l’état de sa fiche : <b>✓ Fiche</b> reçue, <b>📥 À importer</b>, <b>⏳ Relancer</b> (message de relance prêt à envoyer). Chaque groupe garde son implantation, ses consignes et sa setlist.' },
    { el: function(){ var d = document.querySelector('#soiree details[data-k="so"]'); return d && d.querySelector('.sh-mb'); }, pre: function(){ openDet('#soiree details[data-k="so"]'); }, t: 'Le menu de la soirée', h: '<b>⏱ Décaler la soirée</b> : un retard de 20 min ? Balances, sets et feuille de route bougent d’un coup.<br><b>📘 Dossier technique</b> : un seul PDF avec horaires, plans, consignes, setlists, input list et patch.<br><b>📴 Préparer pour ce soir</b> : tout en cache pour une salle sans réseau.<br><b>🎭 Lien plateau</b> : le plan en lecture seule pour l’équipe.' },
    { el: '#plot-sol', pre: function(){ solEdit(); goGroup(/Lila/); }, t: 'Implantation sol', h: 'Le plan sol du groupe : glisser, tourner (<kbd>R</kbd>), dupliquer. Chaque source garde ses besoins (alim, DMX, adresse). Le mode édition et la vue restent comme on les a laissés au rechargement.' },
    { el: '.gg-tg', pre: solEdit, t: 'Grill en fantôme', h: 'Affiche les projecteurs du grill en transparence sur le plan sol : on voit tout de suite ce qui éclaire où avant de poser un pied.' },
    { el: '.lp-pal', pre: solEdit, t: 'Poser au doigt', h: 'Touchez un projecteur (le chiffre = ce qu’il reste en stock), puis le plan : il arrive avec la <b>première adresse DMX libre</b> du bon univers. L’inspecteur signale les chevauchements d’adresse.' },
    { el: function(){ return bt('🎤 Musicien'); }, pre: solEdit, t: 'Musiciens et pratos', h: 'Musiciens et pratos 2 × 1 se posent comme les projecteurs. <b>🧲 Aimant</b> colle les pratos entre eux, <b>🔗 Lier</b> (<kbd>Ctrl</kbd>+<kbd>G</kbd>) fait bouger un batteur et son prato ensemble, 📌 garde un élément toute la soirée.' },
    { el: function(){ return rail('Son'); }, pre: closePop, t: 'Lumière ↔ Son', h: 'Le plateau son du même groupe est à un clic. Musiciens et pratos sont partagés entre les deux pages : déplacés d’un côté, ils bougent de l’autre.' },
    { el: function(){ return rail('Setlist'); }, pre: function(){ closePop(); goGroup(/Sangliers/); }, t: 'Consignes, setlist, mode concert', h: 'Les consignes du groupe (en un toucher), ses notes et sa setlist se font dans l’<b>éditeur de setlist</b> : setlist collée telle que le groupe l’envoie, contradictions signalées, événements minutés, <b>▶ Mode concert</b> et export console grandMA. Tout suit le groupe dans la soirée et le dossier PDF.' },
    { el: '#route', pre: closePop, t: 'Feuille de route', h: 'Horaires de la journée (déchargement, balances, sets, changements), contacts, besoins électriques par zone. Une feuille par date, commune aux pages lumière et son.' },
    { el: '#changements', t: 'Changements entre groupes', h: 'Ce qui bouge sur le plateau d’un groupe à l’autre, et les conflits d’horaires ou d’adresses de la soirée.' },
    { el: function(){ return anyBt('🧾 Documents', '#patch'); }, pre: closePop, t: 'Patch', h: 'Tout le patch grill + sol, une ligne par appareil (clic = le projecteur sur le plan), export CSV. <b>🧾 Documents</b> ouvre les documents de patch.' },
    { el: '.pd-mod', pre: function(){ closeDet(); if (!document.querySelector('.pd-mod') && window.PATCHDOC) PATCHDOC.open(); }, t: 'Documents de patch', h: '<b>Feuilles par univers</b> à imprimer avec une case à cocher par ligne, <b>étiquettes</b> de projecteurs (toutes ou seulement le sol), <b>contrôle</b> des Fix ID en double, circuits pris deux fois et chevauchements, et <b>comparaison avec la console</b> : on donne l’export des fixtures de la grandMA2, la page liste les écarts.' },
    { el: '#carte', pre: closePop, t: 'Carte DMX', h: 'Occupation de chaque univers adresse par adresse : pratique pour trouver un trou pour un guest.' },
    { el: function(){ var d = document.querySelector('.sh-top details'); return d && d.querySelector('.sh-mb'); }, pre: function(){ closePop(); openDet('.sh-top details'); }, t: 'Partager', h: '<b>Lien du plan</b> pour un collègue, <b>fiche technique PDF</b>, <b>formulaire</b> à envoyer à un groupe, et le <b>QR code de la soirée</b> : un seul QR à montrer pendant l’install, chaque groupe choisit son nom et remplit sa fiche (input list, consignes, setlist, et même une photo de fiche papier lue automatiquement).' },
    { el: '.lib-pan', pre: function(){ closeDet(); var m = document.querySelector('.pd-mod'); if (m) m.remove(); if (!document.querySelector('.lib-pan')){ var b = anyBt('📚', '#soiree'); if (b) b.click(); } }, t: 'Bibliothèque des groupes', h: 'Les groupes déjà accueillis : implantation, plateau, consignes, setlist. Quand un groupe déjà venu revient dans une nouvelle soirée, la page propose de <b>reprendre</b> ce qu’on avait.' },
    { el: '.lib-h', pre: function(){ if (!document.querySelector('.lib-pan')){ var b = anyBt('📚', '#soiree'); if (b) b.click(); } if (!document.querySelector('.lib-h')){ var r = Array.prototype.filter.call(document.querySelectorAll('.lib-r'), function(x){ return /Sangliers/.test(x.textContent); })[0]; var h = r && anyBt('🕘', null) && Array.prototype.filter.call(r.querySelectorAll('button'), function(x){ return /🕘/.test(x.textContent); })[0]; if (h) h.click(); } }, t: 'Historique des fiches', h: 'Chaque fiche reçue est gardée : ici Les Sangliers, venus en mai puis en décembre. On voit ce qui a changé d’une version à l’autre (setlist, input list, retours…) et on peut revenir à une ancienne version.' },
    { el: function(){ return rail('Soirées'); }, pre: closePop, t: 'Soirées en ligne', h: 'La soirée se range en ligne, chiffrée par mot de passe, ou sur la Freebox de la salle : on la rouvre sur la tablette de régie ou le téléphone. Une pastille en haut indique si on est hors ligne ou si la Freebox répond.' },
    { el: '.sh-k', pre: closePop, t: 'Recherche', h: '<kbd>Ctrl</kbd>+<kbd>K</kbd> : une vue, une action, un groupe, un projecteur par son numéro ou son adresse.' },
    { pre: closePop, t: 'Suite : l’éditeur de setlist', h: 'On passe à l’éditeur de setlist, sur le set de DJ Okapi : lecture audio et mode concert.' + nextLink(base + 'setlist.html?k=ttz-implantation-sol&g=3', 'sl', 'Continuer ▶ Éditeur de setlist') }
  ];
  // éditeur de setlist : lecture audio (pistes de synthèse en démo) et nouveau bloc de consignes du mode concert
  var SL_DEMO = SL_STEPS.slice(0, -1);
  (function(){ var at = function(t){ for (var i = 0; i < SL_DEMO.length; i++) if (SL_DEMO[i].t === t) return i; return -1; };
    var iv = at('Lumière / Son'); if (iv >= 0) SL_DEMO[iv] = Object.assign({}, SL_DEMO[iv], { el: function(){ var v = document.querySelector('.vsw'); return v && v.getClientRects().length ? v : rail('Son'); } });
    var ia = at('Tchat régie'); SL_DEMO.splice(ia < 0 ? SL_DEMO.length : ia, 0,
      { el: '#d-audio', pre: function(){ closeSc(); if (window.SLP && SLP.demoFill) SLP.demoFill(); }, t: 'Audio & Ableton 🎵', h: 'Pour les sets sur bande (DJ, drag, playback) : on dépose les fichiers audio des morceaux, ils restent sur l’appareil. En mode concert, la lecture fait avancer le chrono : les consignes minutées tombent pile au bon moment. Avec Ableton Live 11, le script PlanFeu donne la piste en cours et sa forme d’onde, et Play / Stop pilotent Live.<br><i>Pour la démo, des pistes de synthèse sont déjà chargées.</i>' });
    var ib = at('Gros boutons'); SL_DEMO.splice(ib < 0 ? SL_DEMO.length : ib + 1, 0,
      { el: '#sc .slp-wv', pre: openSc, t: 'Lecture et forme d’onde', h: '▶ lance la piste : la barre avance sur la forme d’onde, un clic sur la forme d’onde saute à cet endroit. Pause, reprise : le chrono suit.' },
      { el: '#sc .nev', pre: openSc, t: 'Consigne en cours / suivante', h: 'Le bloc du haut donne la consigne <b>en cours</b> et la <b>suivante</b> avec son compte à rebours : <b>STANDBY</b> à 10 s, <b>GO</b> à 3 s, et un bip à l’heure exacte (🔔 / 🔕 pour couper les bips).' }); })();
  SL_DEMO.push({ pre: closeSc, t: 'Suite : le plateau son', h: 'Dernière étape : la page son de la soirée.' + nextLink(base + 'toitoi/son.html', 'son', 'Continuer ▶ Plateau son') });
  // plateau son : presets, retours et sorties, fiche scannée
  var SON_DEMO = SON_STEPS.slice(0, -1);
  (function(){ var at = function(t){ for (var i = 0; i < SON_DEMO.length; i++) if (SON_DEMO[i].t === t) return i; return -1; };
    var ii = at('Importer une fiche technique'); if (ii >= 0) SON_DEMO[ii] = { el: function(){ return bt('Importer une fiche'); }, t: 'Importer une fiche technique', h: 'Le PDF du rider, ou même <b>une photo</b> de la fiche papier (lue automatiquement, à relire) : les lignes deviennent des entrées avec micro, pied, 48 V et entrée de stage box, les retours sont remplis (« Retour 1 (Sandrine) : sa voix + clavier »).' };
    var iL = at('Input list et retours'); SON_DEMO.splice(iL < 0 ? SON_DEMO.length : iL + 1, 0,
      { el: function(){ return Array.prototype.filter.call(document.querySelectorAll('#son select'), function(s){ return s.options[0] && /Instrument/.test(s.options[0].text); })[0]; }, t: 'Instruments en un clic', h: '<b>+ Instrument…</b> : batterie 4, 5 ou 7 micros, basse, guitares, claviers stéréo, DJ, ordi, voix… Les lignes arrivent toutes prêtes ; si un micro n’est pas dans le stock de la salle, c’est noté.' },
      { el: function(){ var h = Array.prototype.filter.call(document.querySelectorAll('#son .son-h'), function(x){ return /Retours/i.test(x.textContent); })[0]; return h && h.nextElementSibling; }, t: 'Retours', h: 'Pour chaque retour : pour qui, quelle enceinte (wedge, side fill, in-ear), <b>ce qu’il veut entendre</b> et la sortie console.' },
      { el: function(){ var h = Array.prototype.filter.call(document.querySelectorAll('#son .son-h'), function(x){ return /Sorties/i.test(x.textContent); })[0]; return h && h.nextElementSibling; }, t: 'Sorties console', h: 'La liste complète des sorties : façade, subs, rappels, et les retours ajoutés automatiquement. Elle part dans la fiche PDF et le dossier de la soirée.' }); })();
  SON_DEMO = SON_DEMO.filter(function(x){ return x.t !== 'Fiche PDF' && x.t !== 'Lien du plan'; }).map(function(x){ return x.t === 'Setlist côté son' ? Object.assign({}, x, { el: function(){ return rail('Setlist'); } }) : x; });
  SON_DEMO.push({ el: function(){ var d = document.querySelector('.sh-top details'); return d && d.querySelector('.sh-mb'); }, pre: function(){ openDet('.sh-top details'); }, t: 'Fiche et liens', h: 'Fiche plateau son en PDF (plateau avec les micros, input list, retours, sorties) et lien qui contient toute la soirée, pour les groupes ou le collègue.' });
  SON_DEMO.push({ pre: closeDet, t: 'Fin de la démo 🎉', h: 'C’est le tour complet : plan lumière, setlists et mode concert, plateau son, documents. Tu peux continuer à explorer, ou sortir de la démo.<p style="margin:10px 0 0"><button type="button" class="go" onclick="window.DEMO_QUIT&&DEMO_QUIT()">Quitter la démo</button></p>' });
  var DEMO = null; try { DEMO = window.DEMO && sessionStorage.getItem('demo-tour'); } catch(e){}
  var want = DEMO && (SL ? DEMO === 'sl' : window.PAGE_MODE === 'son' ? DEMO === 'son' : DEMO === 'lum');
  if (want){ STEPS = SL ? SL_DEMO : window.PAGE_MODE === 'son' ? SON_DEMO : LUM_DEMO; try { sessionStorage.removeItem('demo-tour'); } catch(e){} }
  var css = document.createElement('style');
  css.textContent =
    '#tourBtn{position:fixed;right:14px;bottom:14px;z-index:9000;font:600 12px/1 var(--fn,monospace);padding:8px 11px;border-radius:18px;border:1px solid #C9A227;background:#1C1A2B;color:#F3D77A;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}' +
    '#tourBtn:hover{background:#2A2740}' +
    '.tour-spot{position:fixed;z-index:9601;pointer-events:none;border-radius:6px;box-shadow:0 0 0 3px #F3D77A,0 0 0 9999px rgba(10,8,20,.55);will-change:left,top,width,height}' +
    '.tour-spot.none{box-shadow:0 0 0 9999px rgba(10,8,20,.55)}' +
    '.tour-tip{position:fixed;z-index:9602;left:50%;width:380px;max-width:calc(100vw - 24px);transform:translateX(-50%);transition:top .45s cubic-bezier(.4,0,.2,1),bottom .45s cubic-bezier(.4,0,.2,1),opacity .2s;'+'background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:8px;padding:14px 16px 12px;font:13px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)}' +
    '.tour-tip h3{text-transform:none;letter-spacing:0;margin:0 0 6px;font:700 15px/1.2 system-ui,sans-serif;color:#F3D77A}' +
    '.tour-tip kbd{font:11px var(--fn,monospace);background:#0E0C17;border:1px solid #5D597F;border-radius:3px;padding:0 4px}' +
    '.tour-tip .tb{display:flex;align-items:center;gap:6px;margin-top:12px}' +
    '.tour-tip .tb span{flex:1;font-size:11px;color:#A9A3D0}' +
    '.tour-tip button{font:12px system-ui,sans-serif;padding:5px 10px;border-radius:4px;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;cursor:pointer}' +
    '.tour-tip button.go{background:#C9A227;border-color:#C9A227;color:#1C1A2B;font-weight:700}' +
    '.tour-tip button:disabled{opacity:.35;cursor:default}' +
    '.tour-tip .wait{display:block;margin-top:8px;font-size:11px;color:#9FE8C8}';
  document.head.appendChild(css);

  var btn = document.createElement('button');
  btn.id = 'tourBtn'; btn.type = 'button'; btn.textContent = '? Visite';
  btn.title = 'Visite guidée du site';
  btn.addEventListener('click', function(){ start(); });
  document.body.appendChild(btn);

  var spot, tip, cur = -1, poll = null, steps = [];

  function start(){
    end(true);
    steps = STEPS;
    spot = document.createElement('div'); spot.className = 'tour-spot';
    tip = document.createElement('div'); tip.className = 'tour-tip'; tip.setAttribute('role', 'dialog');
    document.body.appendChild(spot); document.body.appendChild(tip);
    window.addEventListener('resize', place); window.addEventListener('scroll', place, true);
    window.addEventListener('keydown', onKey, true);
    go(0);
  }
  function end(silent){
    clearInterval(poll); poll = null; cancelAnimationFrame(anim); anim = null;
    if (spot) spot.remove(); if (tip) tip.remove(); spot = tip = null; cur = -1;
    window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true);
    window.removeEventListener('keydown', onKey, true);
    if (!silent) try { localStorage.setItem(KEY, '1'); } catch(e){}
  }
  function onKey(ev){
    if (ev.key === 'Escape'){ ev.stopPropagation(); end(); return; }
    var tg = ev.target, typing = tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable);
    if (typing || ev.ctrlKey || ev.metaKey || ev.altKey) return;
    // flèches, Espace, Page suivante / précédente : clavier ou télécommande de présentation
    if (ev.key === 'ArrowRight' || ev.key === 'PageDown' || (ev.key === ' ' && tg && tg.tagName !== 'BUTTON')){ ev.preventDefault(); ev.stopPropagation(); var a = tip && tip.querySelector('a'); if (cur === steps.length - 1 && a) a.click(); else go(cur + 1); }
    else if (ev.key === 'ArrowLeft' || ev.key === 'PageUp'){ ev.preventDefault(); ev.stopPropagation(); if (cur > 0) go(cur - 1); }
  }
  // plan verrouillé (lecture) : la visite déverrouille pour montrer les outils de modification
  function unlockFor(n){ if (n && document.documentElement.classList.contains('pl-lock') && window.PL_LOCK && n.closest && n.closest('.lp-pal,.son-pal,#pltools,.lp-mus')) PL_LOCK(false); }
  function target(s){ var n = !s.el ? null : typeof s.el === 'function' ? s.el() : document.querySelector(s.el); unlockFor(n); if (n && window.UI_REVEAL) UI_REVEAL(n); return n; }

  function go(i){
    clearInterval(poll); poll = null;
    // saute les étapes dont la cible n'existe pas sur cette page
    while (i < steps.length && i > -1){
      var s = steps[i]; if (s.pre) s.pre();
      if (!s.el || visible(target(s))) break;
      i += (i >= cur ? 1 : -1);
    }
    if (i < 0) i = 0;
    if (i >= steps.length){ end(); return; }
    cur = i; var s = steps[i], el = target(s);
    var last = i === steps.length - 1, waiting = s.wait && !s.wait();
    tip.innerHTML = '<h3>' + s.t + '</h3><div>' + s.h + '</div>' +
      (waiting ? '<span class="wait">⏳ En attente de votre clic… (ou « Suivant »)</span>' : '') +
      '<div class="tb"><span>' + (i + 1) + ' / ' + steps.length + '</span>' +
      (last ? '' : '<button data-a="skip">Passer</button>') +
      '<button data-a="prev"' + (i === 0 ? ' disabled' : '') + '>◀</button>' +
      '<button class="go" data-a="next">' + (last ? 'Terminer' : 'Suivant ▶') + '</button></div>';
    tip.querySelector('[data-a=next]').onclick = function(){ go(cur + 1); };
    tip.querySelector('[data-a=prev]').onclick = function(){ go(cur - 1); };
    var sk = tip.querySelector('[data-a=skip]'); if (sk) sk.onclick = function(){ end(); };
    dock(el); scrollTo(el);
    if (waiting) poll = setInterval(function(){ if (s.wait()){ clearInterval(poll); poll = null; setTimeout(function(){ go(cur + 1); }, 450); } }, 250);
    tip.querySelector('[data-a=next]').focus({ preventScroll: true });
  }

  // ── popup ancré en bas (ou en haut si la cible est en bas) : il ne saute plus d'un coin à l'autre
  var side = 'bottom';
  function isFixed(el){ for (var n = el; n && n !== document.body; n = n.parentElement){ if (getComputedStyle(n).position === 'fixed') return true; } return false; }
  function dock(el){
    var want = 'bottom';
    if (el && isFixed(el) && el.getBoundingClientRect().top > innerHeight * .5) want = 'top';
    if (el && !isFixed(el)){
      var r = el.getBoundingClientRect(), H = el.offsetHeight || r.height;
      // cible très basse dans la page (fin de page) : popup en haut
      var maxScroll = document.documentElement.scrollHeight - innerHeight;
      var docTop = r.top + scrollY;
      if (docTop - 80 > maxScroll && H < innerHeight * .5) want = 'top';
    }
    side = want;
    if (side === 'bottom'){ tip.style.top = (innerHeight - tip.offsetHeight - 18) + 'px'; }
    else { tip.style.top = '18px'; }
  }
  // zone libre pour la cible = écran moins le popup
  function freeZone(){
    var th = tip ? tip.offsetHeight + 30 : 0;
    return side === 'bottom' ? { top: 14, bottom: innerHeight - th } : { top: th + 14, bottom: innerHeight - 14 };
  }
  // défilement maison, lent et adouci
  var anim = null;
  function scrollTo(el){
    cancelAnimationFrame(anim); anim = null;
    if (!el){ follow(); return; }
    var r = el.getBoundingClientRect(), z = freeZone(), room = z.bottom - z.top, dy;
    if (isFixed(el)) dy = 0;                                           // élément fixe (bouton Visite) : pas de défilement
    else if (r.height > room) dy = (r.top >= z.top && r.top < z.top + room * .45) ? 0 : r.top - z.top - 6; // grande cible : haut visible suffit
    else if (r.top >= z.top + 6 && r.bottom <= z.bottom - 6) dy = 0;  // déjà visible : on ne bouge pas
    else dy = r.top - (z.top + (room - r.height) / 2);          // sinon : centrée dans la zone libre
    var y0 = scrollY, y1 = Math.max(0, Math.min(y0 + dy, document.documentElement.scrollHeight - innerHeight));
    var d = Math.abs(y1 - y0), dur = Math.min(1100, Math.max(350, d * .6)), t0 = performance.now();
    function ease(t){ return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }
    function step(now){
      var t = Math.min(1, (now - t0) / dur);
      window.scrollTo(0, y0 + (y1 - y0) * ease(t));
      placeSpot(false);
      if (t < 1) anim = requestAnimationFrame(step); else { anim = null; follow(); }
    }
    if (d < 2) { anim = null; follow(); } else anim = requestAnimationFrame(step);
  }
  // le halo glisse vers la nouvelle cible (transition CSS), puis suit sans retard
  function follow(){ placeSpot(true); }
  function placeSpot(smooth){
    if (!spot || cur < 0) return;
    var el = target(steps[cur]), pad = 8;
    spot.style.transition = smooth ? 'left .4s cubic-bezier(.4,0,.2,1),top .4s cubic-bezier(.4,0,.2,1),width .4s cubic-bezier(.4,0,.2,1),height .4s cubic-bezier(.4,0,.2,1)' : 'none';
    if (!el){
      spot.className = 'tour-spot none';
      spot.style.left = innerWidth / 2 + 'px'; spot.style.top = innerHeight / 2 + 'px'; spot.style.width = '0px'; spot.style.height = '0px';
      return;
    }
    spot.className = 'tour-spot';
    var r = el.getBoundingClientRect();
    var L = Math.max(r.left - pad, 2), T = Math.max(r.top - pad, 2);
    var R = Math.min(r.right + pad, innerWidth - 2), B = Math.min(r.bottom + pad, innerHeight - 2);
    spot.style.left = L + 'px'; spot.style.top = T + 'px';
    spot.style.width = Math.max(R - L, 0) + 'px'; spot.style.height = Math.max(B - T, 0) + 'px';
  }
  function place(){ if (!tip || cur < 0) return; if (anim) return; dock(target(steps[cur])); placeSpot(false); }

  var seen = /[#&](demande\b|rl=)/.test(location.hash); try { seen = seen || localStorage.getItem(KEY) === '1'; } catch(e){}   // demande régie lumière : pas de visite guidée
  if (want) setTimeout(start, 1200);
  else if (!seen && !SL && !window.DEMO && !/[?&]notour\b/.test(location.search) && !/impl=|feuille=/.test(location.hash)) setTimeout(start, 700);
})();
