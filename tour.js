/* Visite guidée — premier passage + bouton « ? Visite » pour la relancer */
(function(){
  var KEY = 'tour-done:' + location.pathname;
  var $ = function(s){ return document.querySelector(s); };
  function visible(el){ return el && !el.hidden && el.getClientRects().length > 0; }
  function selected(){ var b = $('#ib'); return b && !b.querySelector('.iempty'); }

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
    { el: '.nav', t: 'Les autres vues',
      h: 'Raccourcis vers le reste de la page : carte DMX par univers, liste compacte, types de projecteurs (canaux, instances, lien GDTF Share) et patch complet.' },
    { el: '#carte', t: 'Carte DMX',
      h: 'Occupation de chaque univers, adresse par adresse : pratique pour trouver un trou pour un guest.' },
    { el: '.lp-pal', pre: function(){ if (window.PL && !PL.on && window.plSet) plSet(true); }, t: 'Poser au doigt',
      h: 'En mode implantation : touchez un projecteur (le chiffre = ce qu’il reste en stock), puis touchez le plan. Il arrive à cet endroit avec la <b>première adresse libre</b> déjà remplie ; l’inspecteur propose une adresse libre et signale les chevauchements.' },
    { el: '#consignes', t: 'Consignes lumière & setlist',
      h: 'Pour chaque groupe : consignes rapides en un toucher (strobe, fumée, noirs…), notes, et la setlist (📋 coller celle envoyée par le groupe) et <b>▶ Mode concert</b> : morceau en cours, suivant, gros boutons. Elles suivent le groupe dans la soirée, le lien et la fiche PDF.' },
    { el: '#route', t: 'Feuille de route',
      h: 'Date, horaires, contacts et besoins électriques par zone (calculés depuis l’implantation). Elle est commune aux pages lumière et son de la salle, et ouvre la fiche PDF.' },
    { el: '#patch', t: 'Patch complet',
      h: 'Tout le patch grill + sol. Cliquez une ligne pour retrouver le projecteur sur le plan. Le bouton <b>CSV</b> exporte le patch.' },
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
  if (window.PAGE_MODE === 'son') STEPS = SON_STEPS;
  var css = document.createElement('style');
  css.textContent =
    '#tourBtn{position:fixed;right:14px;bottom:14px;z-index:9000;font:600 12px/1 var(--fn,monospace);padding:8px 11px;border-radius:18px;border:1px solid #C9A227;background:#1C1A2B;color:#F3D77A;cursor:pointer;box-shadow:0 2px 8px rgba(0,0,0,.3)}' +
    '#tourBtn:hover{background:#2A2740}' +
    '.tour-spot{position:fixed;z-index:9001;pointer-events:none;border-radius:6px;box-shadow:0 0 0 3px #F3D77A,0 0 0 9999px rgba(10,8,20,.55);will-change:left,top,width,height}' +
    '.tour-spot.none{box-shadow:0 0 0 9999px rgba(10,8,20,.55)}' +
    '.tour-tip{position:fixed;z-index:9002;left:50%;width:380px;max-width:calc(100vw - 24px);transform:translateX(-50%);transition:top .45s cubic-bezier(.4,0,.2,1),bottom .45s cubic-bezier(.4,0,.2,1),opacity .2s;'+'background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:8px;padding:14px 16px 12px;font:13px/1.45 system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.45)}' +
    '.tour-tip h3{margin:0 0 6px;font:700 15px/1.2 system-ui,sans-serif;color:#F3D77A}' +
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
    document.addEventListener('keydown', onKey, true);
    go(0);
  }
  function end(silent){
    clearInterval(poll); poll = null; cancelAnimationFrame(anim); anim = null;
    if (spot) spot.remove(); if (tip) tip.remove(); spot = tip = null; cur = -1;
    window.removeEventListener('resize', place); window.removeEventListener('scroll', place, true);
    document.removeEventListener('keydown', onKey, true);
    if (!silent) try { localStorage.setItem(KEY, '1'); } catch(e){}
  }
  function onKey(ev){
    if (ev.key === 'Escape'){ ev.stopPropagation(); end(); }
  }
  function target(s){ return s.el ? document.querySelector(s.el) : null; }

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

  var seen = false; try { seen = localStorage.getItem(KEY) === '1'; } catch(e){}
  if (!seen && !/[?&]notour\b/.test(location.search) && !/impl=/.test(location.hash)) setTimeout(start, 700);
})();
