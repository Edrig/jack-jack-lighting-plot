/* Consignes lumière : liste propre à chaque salle (ajout, renommage, suppression),
   partagée par tous les groupes ; un groupe peut aussi avoir ses propres consignes hors liste. */
(function(){
  'use strict';
  var DEF = ['Strobe OK', 'Pas de strobe', 'Fumée OK', 'Pas de fumée', 'Blinders OK', 'Pas de blinders', 'Noir entre les morceaux', 'Pas de noir', 'Face douce', 'Pas de face sur le chant', 'Contres très présents', 'Ambiance chaude', 'Ambiance froide', 'Pas de rouge', 'Suivre le chant', 'Batteur éclairé', 'Ambiance salle pendant le set', 'Gros final'];
  var OPP = { 'Strobe OK': 'Pas de strobe', 'Fumée OK': 'Pas de fumée', 'Blinders OK': 'Pas de blinders', 'Noir entre les morceaux': 'Pas de noir', 'Ambiance chaude': 'Ambiance froide' };
  function key(salle){ return 'lt-tags:' + salle; }
  function J(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function W(k, v){ try { localStorage.setItem(k, JSON.stringify(v)); } catch(e){} }
  function list(salle){ var l = J(key(salle)); return Array.isArray(l) ? l : DEF.slice(); }
  function save(salle, l){ W(key(salle), l); }
  function same(a, b){ return String(a).trim().toLowerCase() === String(b).trim().toLowerCase(); }
  // contraires : seulement pour les consignes d'origine
  function opposite(t){ for (var a in OPP){ if (t === a) return OPP[a]; if (t === OPP[a]) return a; } return null; }
  function toggle(sel, t){ var k = sel.indexOf(t); if (k >= 0){ sel.splice(k, 1); return; } sel.push(t); var o = opposite(t); if (o){ var j = sel.indexOf(o); if (j >= 0) sel.splice(j, 1); } }
  // renommer partout : liste, soirée, groupe en cours, bibliothèque
  function renameEverywhere(salle, implKey, from, to){
    var l = list(salle).map(function(x){ return x === from ? to : x; }); save(salle, l);
    function fix(lt){ if (lt && lt.tags) lt.tags = lt.tags.map(function(x){ return x === from ? to : x; }); return lt; }
    if (implKey){ var so = J(implKey + '-soiree'); if (so && so.groups){ so.groups.forEach(function(g){ fix(g.lt); }); W(implKey + '-soiree', so); }
      var c = J(implKey + '-consignes'); if (c){ fix(c); W(implKey + '-consignes', c); } }
    var lib = J('lib:' + salle); if (lib){ Object.keys(lib).forEach(function(k){ var e = lib[k]; if (e.lum) fix(e.lum.lt); if (e.fiche && e.fiche.tags) e.fiche.tags = e.fiche.tags.map(function(x){ return x === from ? to : x; }); }); W('lib:' + salle, lib); }
  }
  var CSS = '.tc{display:flex;flex-wrap:wrap;gap:5px;align-items:center}.tc button,.tc input{font:12px var(--fb,sans-serif);border:1px solid var(--rule,#C8B888);background:#fff;color:var(--ink-mid,#5C4A28);padding:5px 10px;border-radius:14px;cursor:pointer;min-height:30px}'
    + '.tc button.on{background:var(--ink,#1C1408);color:var(--paper,#F2EDE0);border-color:var(--ink,#1C1408)}.tc button.ex{border-style:dashed}.tc button.ex.on{border-style:solid;box-shadow:inset 0 0 0 2px var(--gold,#B8860B)}'
    + '.tc .add{border-style:dashed;color:var(--gold,#B8860B)}.tc .mg{background:none;border:none;color:var(--ink-light,#9B8560);text-decoration:underline;padding:5px 4px}'
    + '.tc.manage button.tg{padding-right:4px}.tc.manage button.tg i{font-style:normal;margin-left:6px;padding:0 5px;border-radius:50%;background:var(--paper-dark,#E8DFC8);color:#A12A1F}.tc.manage button.tg b{font-weight:400;margin-left:4px;color:var(--gold,#B8860B)}'
    + '.tc input{cursor:text;min-width:150px;border-color:var(--gold,#B8860B)}.tc .hint{font:11px var(--fn,monospace);color:var(--ink-light,#9B8560);width:100%}'
    + '@media (pointer:coarse){.tc button,.tc input{padding:8px 12px;font-size:13px}}';
  var styled = false;
  /* opts : { salle, implKey, selected: [] (modifié sur place), onChange(), compact } */
  function render(box, opts){
    if (!styled){ styled = true; var st = document.createElement('style'); st.textContent = CSS; document.head.appendChild(st); }
    var sel = opts.selected, manage = !!box._manage;
    box.innerHTML = ''; box.className = 'tc' + (manage ? ' manage' : '');
    function mk(t, cls, txt){ var b = document.createElement('button'); b.type = 'button'; if (cls) b.className = cls; b.textContent = txt != null ? txt : t; box.appendChild(b); return b; }
    var cat = list(opts.salle), extra = sel.filter(function(t){ return !cat.some(function(c){ return same(c, t); }); });
    cat.forEach(function(t){ var b = mk(t, 'tg' + (sel.indexOf(t) >= 0 ? ' on' : ''));
      if (!manage){ b.onclick = function(){ toggle(sel, t); opts.onChange(); render(box, opts); }; return; }
      var x = document.createElement('i'); x.textContent = '✕'; x.title = 'Retirer de la liste'; b.appendChild(x);
      x.onclick = function(ev){ ev.stopPropagation(); save(opts.salle, list(opts.salle).filter(function(c){ return c !== t; })); render(box, opts); };
      b.onclick = function(){ edit(b, t, function(v){ if (!v || v === t) return; if (list(opts.salle).some(function(c){ return same(c, v); })) return; renameEverywhere(opts.salle, opts.implKey, t, v); var k = sel.indexOf(t); if (k >= 0) sel[k] = v; opts.onChange(true); }); }; });
    // consignes propres au groupe (hors liste de la salle)
    extra.forEach(function(t){ var b = mk(t, 'tg ex on'); b.title = 'Consigne propre à ce groupe (hors liste de la salle)';
      if (!manage){ b.onclick = function(){ toggle(sel, t); opts.onChange(); render(box, opts); }; return; }
      var p = document.createElement('b'); p.textContent = '+ liste'; p.title = 'Ajouter à la liste de la salle'; b.appendChild(p);
      p.onclick = function(ev){ ev.stopPropagation(); var l = list(opts.salle); l.push(t); save(opts.salle, l); render(box, opts); };
      b.onclick = function(){ edit(b, t, function(v){ var k = sel.indexOf(t); if (k < 0) return; if (v) sel[k] = v; else sel.splice(k, 1); opts.onChange(); }); }; });
    var add = mk('', 'add', '+ Consigne'); add.title = 'Nouvelle consigne pour ce groupe (et dans la liste de la salle)';
    add.onclick = function(){ edit(add, '', function(v){ if (!v) return; var l = list(opts.salle), ex = l.filter(function(c){ return same(c, v); })[0];
      if (!ex){ l.push(v); save(opts.salle, l); ex = v; } if (sel.indexOf(ex) < 0) sel.push(ex); opts.onChange(); }); };
    var mg = mk('', 'mg', manage ? '✓ Terminé' : '✎ Gérer la liste'); mg.onclick = function(){ box._manage = !manage; render(box, opts); };
    if (manage){ var rs = mk('', 'mg', 'Liste par défaut'); rs.onclick = function(){ var l = list(opts.salle); DEF.forEach(function(d){ if (!l.some(function(c){ return same(c, d); })) l.push(d); }); save(opts.salle, l); render(box, opts); };
      var h = document.createElement('div'); h.className = 'hint'; h.textContent = 'Toucher une consigne pour la renommer (partout : soirée, bibliothèque) · ✕ la retire de la liste de la salle (les groupes qui l\'ont cochée la gardent) · « + liste » range une consigne de groupe dans la liste.'; box.appendChild(h); }
    function edit(btn, val, done){ var inp = document.createElement('input'); inp.value = val; inp.placeholder = 'nouvelle consigne'; box.replaceChild(inp, btn); inp.focus(); inp.select();
      var fin = false; function end(ok){ if (fin) return; fin = true; var v = inp.value.trim().replace(/\s+/g, ' ').slice(0, 48); if (ok) done(v); render(box, opts); }
      inp.onkeydown = function(e){ if (e.key === 'Enter'){ e.preventDefault(); end(true); } else if (e.key === 'Escape') end(false); }; inp.onblur = function(){ end(true); }; }
  }
  window.TAGCAT = { list: list, save: save, render: render, toggle: toggle, DEF: DEF };
})();

/* Analyse d'une setlist collée (formulaire groupe, « Coller » de l'éditeur).
   « 3. Hiver 5:00 - bleu, fumée, 92 bpm, strobe à 3:40, 4:10 noir, enchaîné »
   → [titre, durée, ambiance, notes, bpm, effets[], transition, '', événements[[s, type, texte]]] */
(function(){
  'use strict';
  var FXA = [[/^strobes?$/i, 'Strobe'], [/^(fum[ée]e|smoke)$/i, 'Fumée'], [/^blinders?$/i, 'Blinders'], [/^contre[- ]?jours?$/i, 'Contre-jour'], [/^face seule$/i, 'Face seule'],
    [/^plein feu$/i, 'Plein feu'], [/^lent$/i, 'Lent'], [/^salle allum[ée]e$/i, 'Salle allumée'], [/^noir sec( à la fin)?$/i, 'Noir sec à la fin']];
  var TRA = [[/^(puis )?(encha[iî]n[ée]?e?|sans transition|direct)$/i, 'enchaîné'], [/^(puis )?noir$/i, 'noir'], [/^(puis )?(parl[ée]|annonce)$/i, 'parlé']];
  var T = '(\\d{1,2})\\s*[:\'’]\\s*(\\d{2})';
  var E1 = new RegExp('^(?:à|a|@|vers)?\\s*' + T + '\\s*(?:[:\\-–]\\s*)?(.*)$', 'i'), E2 = new RegExp('^(.+?)\\s+(?:à|a|@|vers|at)\\s*' + T + '$', 'i');
  var NEGSTROB = /(pas de|sans|no|[ée]viter|jamais)\s+(le |les |de |du )?strob\w*|strob\w*\s+(off|coup[ée]s?)/ig;   // « strobe off », « pas de strobe » : ce n'est pas un strobe
  function evType(t, colorsOf){ t = String(t || '').replace(NEGSTROB, ''); return /strob/i.test(t) ? 'Strobe' : /blind/i.test(t) ? 'Blinders' : /fum|smoke/i.test(t) ? 'Fumée' : /noir|black/i.test(t) ? 'Noir'
    : /solo/i.test(t) ? 'Solo' : /\bcue\b/i.test(t) ? 'Cue' : (colorsOf && colorsOf(t).length) ? 'Couleur' : 'Repère'; }
  // un message (« Salut Gaetan, on va jouer 1h… Merci ») collé à la place de la setlist : ce n'est pas une liste de morceaux
  function isMail(txt){ var L = String(txt || '').split(/\r?\n/).map(function(x){ return x.trim(); }).filter(Boolean); if (!L.length) return false;
    var hello = /^(salut|bonjour|bonsoir|hello|coucou|hey|yo)\b/i.test(L[0]), bye = /^(merci|cordialement|bises?|bisous|à (samedi|bient[ôo]t|plus)|a\+|ciao)\b/i.test(L[L.length - 1]);
    var dur = L.filter(function(x){ return /\d{1,2}\s*[:'’]\s*\d{2}|\d+\s*bpm/i.test(x); }).length, longs = L.filter(function(x){ return x.length > 70 && /[.!?…]$|[a-z]\s[a-z]+\s[a-z]+\s[a-z]+\s[a-z]+\s[a-z]+/i.test(x); }).length;
    return !dur && (hello || bye) && (longs >= 1 || L.length <= 6); }
  // « Sol's Caldera 4'57 (150bpm) », « Intro ≈ 2' », « Blabla 30" » : BPM et durée sortis du titre
  function pullBpm(l){ var b = /\s*\(?\s*(\d{2,3})\s*bpm\s*\)?/i.exec(l); return b ? [l.slice(0, b.index) + l.slice(b.index + b[0].length), b[1]] : [l, '']; }
  function pullDur(l){ var m = /[\s\-–(≈~]*(\d{1,2})\s*[:'’]\s*(\d{2})\s*\)?\s*$/.exec(l); if (m) return [l.slice(0, m.index).trim(), (+m[1]) + ':' + m[2]];
    m = /[\s(≈~]*(?:env\.?\s*)?(\d{1,2})\s*(?:['’]|min\b|mn\b)\s*\)?\s*$/i.exec(l); if (m) return [l.slice(0, m.index).trim(), (+m[1]) + ':00'];
    m = /[\s(≈~]*(\d{1,3})\s*(?:"|''|’’|s\b|sec\b)\s*\)?\s*$/i.exec(l); if (m && +m[1] < 600) return [l.slice(0, m.index).trim(), Math.floor(m[1] / 60) + ':' + String(m[1] % 60).padStart(2, '0')];
    return [l, '']; }
  var BYE = /^(on salue|salut(ations)?|merci( (à|a) (tous|vous))?|rappel|fin du (set|concert))\b.{0,30}$/i;   // « On salue à la fin ;) » : pas un morceau, va dans les notes du dernier
  function parse(txt, colorsOf){ if (isMail(txt)) return []; var out = String(txt || '').split(/\r?\n/).map(function(l){ l = l.trim(); if (!l) return null; l = l.replace(/^\s*\d+\s*[\.\)\-–:]\s*/, '');
    if (BYE.test(l) && !/\d\s*[:'’"]/.test(l)) return { bye: l };
    var trx = '', ta = /\s+(?:→|->|⇒)\s*(.+)$/.exec(l); if (ta){ trx = ta[1].trim(); l = l.slice(0, ta.index).trim(); }   // « → transition vers le suivant » (conduite)
    var d = '', note = '', mm = /^(.*?\d{1,2}\s*[:'’]\s*\d{2}\s*\)?)\s+[-–]\s+(.+)$/.exec(l) || /^(.*?\d\s*(?:["'’]|'')\s*(?:\(\s*\d{2,3}\s*bpm\s*\))?)\s*[-–]\s*(.+)$/i.exec(l);
    if (mm){ l = mm[1]; note = mm[2].trim(); } else { var m2 = /^(.+?)\s+[-–]\s+(.+)$/.exec(l); if (m2){ l = m2[1]; note = m2[2]; } }
    var pb = pullBpm(l), bpm0 = pb[1]; l = pb[0].trim();
    // autres façons d'écrire les demandes, gardées seulement si elles parlent bien de lumière (couleurs, effets, BPM) :
    // « Titre — rouge », « Titre : rouge, noir », « Titre (rouge) »
    if (!note){ var lk = function(x){ return (colorsOf && colorsOf(x).length) || /\b(\d{2,3}\s*bpm|fum[ée]e|strobe?|blind|noir|douche|contre|stroboscope|lasers?|ambre|chaud|froid)\b/i.test(x); };
      var m3 = /^(.+?)\s+(?:—|:|–)\s+(.+)$/.exec(l) || /^(.+?)\s*:\s+(.+)$/.exec(l), m4 = /^(.+?)\s*\(([^()]+)\)\s*$/.exec(l);
      if (m3 && lk(m3[2])){ l = m3[1]; note = m3[2]; } else if (m4 && lk(m4[2])){ l = m4[1]; note = m4[2]; } }
    var pd = pullDur(l); l = pd[0]; d = pd[1]; if (!d){ pb = pullBpm(l); if (pb[1]){ bpm0 = bpm0 || pb[1]; l = pb[0].trim(); pd = pullDur(l); l = pd[0]; d = pd[1]; } }
    var amb = [], rest = [], fx = [], ev = [], bpm = bpm0, tr = '';
    note.split(/\s*;\s*|\s*,(?!\d)\s*/).forEach(function(x){ if (!x) return; var b = /^(\d{2,3})\s*bpm$/i.exec(x); if (b){ bpm = b[1]; return; }
      var e = E1.exec(x), sec, tx; if (e){ sec = (+e[1]) * 60 + (+e[2]); tx = e[3].trim(); } else if ((e = E2.exec(x))){ sec = (+e[2]) * 60 + (+e[3]); tx = e[1].trim(); }
      if (e){ var ty = evType(tx, colorsOf); ev.push([sec, ty, tx.toLowerCase() === ty.toLowerCase() ? '' : tx]); return; }
      for (var i = 0; i < FXA.length; i++) if (FXA[i][0].test(x)){ if (fx.indexOf(FXA[i][1]) < 0) fx.push(FXA[i][1]); return; }
      for (var j = 0; j < TRA.length; j++) if (TRA[j][0].test(x)){ tr = TRA[j][1]; return; }
      if (/strob/i.test(x.replace(NEGSTROB, '')) && fx.indexOf('Strobe') < 0) fx.push('Strobe');
      if (!amb.length && colorsOf && /\//.test(x)){ var cl = x.split(/\s*[\/·]\s*/).map(function(w){ return w.replace(/\(.*?\)/g, '').trim(); }).filter(function(w){ return w && w.length < 14 && colorsOf(w).length && !/strob|fum|blind|public|plateau|face/i.test(w); });
        if (cl.length) amb.push(cl.join(' / ')); if (cl.length && x.replace(/\(.*?\)/g, '').split(/\s*\/\s*/).every(function(w){ return cl.indexOf(w.trim()) >= 0 || !w.trim(); })) return; }   // « Rouge/Vert/Jaune » : les couleurs vont dans l'ambiance   // « Bleu/Blanc/Strobe(refrain) » : le strobe est noté aussi en effet
      (x.length < 26 && colorsOf && colorsOf(x).length && !/strobe|fum|blinder|noir sec/i.test(x) ? amb : rest).push(x); });
    ev.sort(function(a, c){ return a[0] - c[0]; });
    if (trx){ tr = ''; for (var q = 0; q < TRA.length; q++) if (TRA[q][0].test(trx)){ tr = TRA[q][1]; break; }
      // transition écrite dans une conduite (« BLABLA PRÉSENTATION », « INTRO DRUM ») : parlé ou joué (enchaîné), le texte part dans les notes
      if (!tr){ tr = /blabla|parl|pr[ée]sent|annonce|public|discours|speech|merci/i.test(trx) ? 'parlé' : 'enchaîné'; rest.push('puis : ' + trx); } }
    return [l, d, amb.join(' / '), rest.join(', '), bpm, fx, tr, '', ev]; }).filter(Boolean), rows = [];
    out.forEach(function(r){ if (r.bye){ var p = rows[rows.length - 1]; if (p) p[3] = (p[3] ? p[3] + ', ' : '') + 'puis : ' + r.bye; return; } rows.push(r); });
    return rows; }
  parse.isMail = isMail;
  window.SL_PARSE = parse;
})();

/* Contradictions entre les consignes « Pas de … » du groupe et sa setlist
   (ex. « Pas de strobe » + strobe à 3:40). Renvoie [{ i, tag, txt }]. */
(function(){
  'use strict';
  function nz(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); }
  function mmss(s){ return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  // consignes contradictoires entre elles : paires connues + « Pas de X » face à une consigne qui demande X
  var PAIRS = [['Strobe OK', 'Pas de strobe'], ['Fumée OK', 'Pas de fumée'], ['Blinders OK', 'Pas de blinders'], ['Noir entre les morceaux', 'Pas de noir'], ['Ambiance chaude', 'Ambiance froide']];
  var NEG = /^\s*(?:pas de|pas d'|sans|jamais de|no)\s+(.+)$/i;
  function tagConflicts(tags){ var out = [], seen = {}; tags = tags || [];
    function add(a, b){ var k = [a, b].sort().join('|'); if (seen[k]) return; seen[k] = 1; out.push({ i: -1, tag: a, txt: 'Consignes « ' + a + ' » et « ' + b + ' » se contredisent' }); }
    var low = tags.map(nz);
    PAIRS.forEach(function(p){ var a = low.indexOf(nz(p[0])), b = low.indexOf(nz(p[1])); if (a >= 0 && b >= 0) add(tags[a], tags[b]); });
    tags.forEach(function(t){ var m = NEG.exec(t); if (!m) return; var w = nz(m[1]).trim().replace(/s$/, ''); if (w.length < 3 || w.indexOf(' ') >= 0) return; var stem = w.slice(0, Math.max(4, Math.min(6, w.length)));
      tags.forEach(function(u){ if (u === t || NEG.test(u) || /^\s*peu de|tres peu/i.test(nz(u))) return; var z = nz(u); if (z.indexOf(w) >= 0 || z.indexOf(stem) >= 0) add(t, u); }); });
    return out; }
  window.TAG_CONFLICTS = tagConflicts;
  function conflicts(lt){ var out = []; if (!lt) return out; out = tagConflicts(lt.tags); if (!lt.tags || !lt.sl) return out;
    lt.tags.forEach(function(tag){ var m = /^\s*(?:pas de|pas d'|sans|jamais de|no)\s+(.+)$/i.exec(tag); if (!m) return;
      var w = nz(m[1]).trim().replace(/s$/, ''); if (w.length < 3) return; var stem = w.split(/\s+/)[0].slice(0, Math.max(4, Math.min(6, w.length)));
      var hit = function(s){ s = nz(s); return s.indexOf(w) >= 0 || (stem.length >= 4 && w.indexOf(' ') < 0 && s.indexOf(stem) >= 0); };
      lt.sl.forEach(function(r, i){ var why = [];
        (r[5] || []).forEach(function(f){ if (hit(f)) why.push(f); });
        (r[8] || []).forEach(function(e){ if (hit(e[1] + ' ' + (e[2] || ''))) why.push((e[2] || e[1]) + ' à ' + mmss(e[0])); });
        if (hit(r[2])) why.push('ambiance ' + r[2]);
        if (r[6] && hit(r[6])) why.push('puis ' + r[6]);
        if (hit(r[3])) why.push('note « ' + String(r[3]).slice(0, 40) + ' »');
        if (why.length) out.push({ i: i, tag: tag, txt: (i + 1) + '. ' + (r[0] || 'morceau') + ' : ' + why.join(', ') + ' — consigne « ' + tag + ' »' }); }); });
    return out.sort(function(a, b){ return a.i - b.i; }); }
  window.SL_CONFLICTS = conflicts;
})();

/* Placement sur scène décrit par le groupe : [[nom, instruments, x, y]] en % (x : jardin → cour vu du public, y : lointain → face). */
(function(){
  'use strict';
  var INS = [['Chant', '🎤'], ['Guitare', '🎸'], ['Basse', '🎸'], ['Batterie', '🥁'], ['Clavier', '🎹'], ['Contrebasse', '🎻'], ['Banjo', '🪕'], ['Machines', '🎛'], ['Cuivres', '🎺'], ['Percussions', '🪘'], ['Violon', '🎻'], ['Autre', '•']];
  function ico(ins){ var a = String(ins || '').split(/\s*\+\s*/), m = INS.filter(function(x){ return x[0] === a[0]; })[0]; return m ? m[1] : '•'; }
  function e(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function svg(pl, o){ o = o || {}; var W = 100, H = 62;
    var s = '<svg viewBox="-12 -6 ' + (W + 24) + ' ' + (H + 18) + '" xmlns="http://www.w3.org/2000/svg" style="width:100%;max-width:' + (o.max || 520) + 'px;display:block;font-family:system-ui,sans-serif;touch-action:none">'
      + '<rect x="0" y="0" width="' + W + '" height="' + H + '" rx="2" fill="#efe7d6" stroke="#b9a988" stroke-width=".5"/>'
      + '<text x="' + W / 2 + '" y="-1.5" font-size="3.2" text-anchor="middle" fill="#8a7b5c">LOINTAIN</text>'
      + '<text x="' + W / 2 + '" y="' + (H + 6) + '" font-size="3.6" text-anchor="middle" fill="#6b5d40" font-weight="700">FACE · PUBLIC</text>'
      + '<text x="-4" y="' + H / 2 + '" font-size="3.2" text-anchor="middle" fill="#8a7b5c" transform="rotate(-90 -4 ' + H / 2 + ')">JARDIN</text>'
      + '<text x="' + (W + 4) + '" y="' + H / 2 + '" font-size="3.2" text-anchor="middle" fill="#8a7b5c" transform="rotate(90 ' + (W + 4) + ' ' + H / 2 + ')">COUR</text>';
    // matériel posé par le groupe : retours (n° de mix), pieds de micro, amplis, DI, prises
    (o.ob || []).forEach(function(b, i){ var x = b[1] * W / 100, y = b[2] * H / 100, sel = o.sel === 'o' + i, st = sel ? '#d9822b' : '#1C1A2B', g = '<g data-o="' + i + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" style="cursor:' + (o.edit ? 'grab' : 'default') + '">';
      if (sel) g += '<circle r="6" fill="none" stroke="#d9822b" stroke-width=".6" stroke-dasharray="1 1"/>';
      if (b[0] === 'wed') g += '<path d="M-4.2 1.8 L4.2 1.8 L3 -1.8 L-3 -1.8 Z" fill="#5d5540" stroke="' + st + '" stroke-width=".5"/><text y="1.1" font-size="2.8" text-anchor="middle" fill="#fff" font-weight="700">' + e(b[3] || '') + '</text>';
      else if (b[0] === 'pied') g += '<circle r="1.3" fill="none" stroke="' + st + '" stroke-width=".6"/><path d="M0 0 L2.6 -2.2" stroke="' + st + '" stroke-width=".6"/><circle cx="2.8" cy="-2.4" r=".6" fill="' + st + '"/>';
      else if (b[0] === 'amp_g' || b[0] === 'amp_b') g += '<rect x="-3.6" y="-2.3" width="7.2" height="4.6" rx=".6" fill="#3a3530" stroke="' + st + '" stroke-width=".5"/><text y="1.1" font-size="2.8" text-anchor="middle" fill="#F3D77A" font-weight="700">' + (b[0] === 'amp_g' ? 'G' : 'B') + '</text>';
      else if (b[0] === 'di') g += '<rect x="-1.8" y="-1.2" width="3.6" height="2.4" rx=".3" fill="#eee" stroke="' + st + '" stroke-width=".4"/><text y=".8" font-size="1.8" text-anchor="middle" fill="#1C1A2B" font-weight="700">DI</text>';
      else if (b[0] === 'pwr') g += '<rect x="-2.2" y="-1.6" width="4.4" height="3.2" rx=".5" fill="#fff4c2" stroke="' + st + '" stroke-width=".4"/><text y="1" font-size="2.6" text-anchor="middle">⚡</text>';
      var lb = { wed: 'retour' + (b[3] ? ' ' + e(String(b[3])) : ''), amp_g: 'ampli guit.', amp_b: 'ampli basse', pwr: '16 A' }[b[0]];
      if (lb) g += '<text y="4.6" font-size="2.2" text-anchor="middle" fill="#6b5d40">' + lb + '</text>';
      s += g + '</g>'; });
    (pl || []).forEach(function(p, i){ var x = p[2] * W / 100, y = p[3] * H / 100, sing = /Chant/.test(p[1]) && !/^Chant/.test(p[1]);
      s += '<g data-i="' + i + '" transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ')" style="cursor:' + (o.edit ? 'grab' : 'default') + '">'
        + '<circle r="5.2" fill="#1C1A2B" stroke="#C9A227" stroke-width=".7"/><text y="2" font-size="5.4" text-anchor="middle">' + ico(p[1]) + '</text>'
        + (sing ? '<text x="4.4" y="-3" font-size="3.4" text-anchor="middle">🎤</text>' : '')
        + '<text y="9.2" font-size="3.4" text-anchor="middle" fill="#1C1A2B" font-weight="700">' + e(p[0] || '?') + '</text>'
        + '<text y="12.8" font-size="2.7" text-anchor="middle" fill="#5d5540">' + e(String(p[1] || '').replace(/\s*\+\s*/g, ', ').toLowerCase()) + '</text></g>'; });
    return s + '</svg>'; }
  function text(pl){ return (pl || []).map(function(p){ var x = p[2] < 34 ? 'jardin' : p[2] > 66 ? 'cour' : 'centre', y = p[3] < 40 ? 'lointain' : p[3] > 70 ? 'face' : 'milieu';
    return (p[0] || '?') + ' (' + String(p[1] || '').replace(/\s*\+\s*/g, ', ').toLowerCase() + ') : ' + x + ', ' + y; }).join(' · '); }
  var OBJ = [['wed', 'Retour'], ['pied', 'Pied micro'], ['amp_g', 'Ampli guit.'], ['amp_b', 'Ampli basse'], ['di', 'DI'], ['pwr', 'Prise 16 A']];
  // modèles de départ : musiciens [instrument, x, y] et matériel [type, x, y, n° mix]
  var TPL = {
    rock4: { n: 'Rock à 4', pl: [['Chant', 50, 66], ['Guitare', 22, 62], ['Basse', 78, 62], ['Batterie', 50, 22]],
      ob: [['wed', 50, 94, 1], ['wed', 22, 94, 2], ['wed', 78, 94, 3], ['wed', 66, 24, 4], ['pied', 57, 78], ['amp_g', 14, 36], ['amp_b', 86, 36]] },
    rock5: { n: 'Rock à 5 (2 guitares)', pl: [['Chant', 50, 68], ['Guitare', 20, 62], ['Guitare', 80, 62], ['Basse', 66, 34], ['Batterie', 36, 22]],
      ob: [['wed', 50, 94, 1], ['wed', 20, 94, 2], ['wed', 80, 94, 3], ['wed', 66, 62, 4], ['wed', 52, 22, 5], ['pied', 57, 80], ['amp_g', 10, 36], ['amp_g', 90, 36], ['amp_b', 82, 20]] },
    chgtr: { n: 'Chant-guitare', pl: [['Chant + Guitare', 50, 60]], ob: [['wed', 50, 92, 1], ['pied', 57, 76], ['di', 40, 74]] },
    duo: { n: 'Duo chant + machines', pl: [['Chant', 36, 66], ['Machines', 64, 50]], ob: [['wed', 36, 93, 1], ['wed', 64, 80, 2], ['pied', 43, 79], ['di', 76, 50], ['pwr', 78, 36]] }
  };
  window.STAGE = { INS: INS, OBJ: OBJ, TPL: TPL, svg: svg, text: text, ico: ico };
})();
/* drag show : l'interface dit « artiste » et « perf » au lieu de « groupe » et « morceau » (texte, infobulles, champs)
   DRAGTX.watch(racine, actif) : traduit et suit les changements de la page ; DRAGTX.apply(racine) : une fois. */
(function(){
  var L = 'A-Za-zÀ-ÿ0-9_';
  function W(word, repl){ return [new RegExp('(^|[^' + L + '])' + word + '(?![' + L + '])', 'g'), function(m, p){ return p + (typeof repl === 'function' ? repl.apply(null, [].slice.call(arguments, 2)) : repl); }]; }
  var fem = function(a){ return a.replace(/és$/, 'ées').replace(/é$/, 'ée'); };
  var R = [
    W('des groupes', 'des artistes'), W('les groupes', 'les artistes'), W('Les groupes', 'Les artistes'), W('du groupe', 'de l\'artiste'), W('au groupe', 'à l\'artiste'),
    W('le groupe', 'l\'artiste'), W('Le groupe', 'L\'artiste'), W('ce groupe', 'cet artiste'), W('Ce groupe', 'Cet artiste'),
    W('groupes', 'artistes'), W('Groupes', 'Artistes'), W('groupe', 'artiste'), W('Groupe', 'Artiste'), W('GROUPE', 'ARTISTE'),
    W('morceaux (ajoutés|importés|trouvés|reconnus)', function(a){ return 'perfs ' + fem(a); }), W('morceau (ajouté|importé|retiré|trouvé)', function(a){ return 'perf ' + fem(a); }), W('Morceau (ajouté|importé|retiré)', function(a){ return 'Perf ' + fem(a); }),
    W('morceau suivant', 'perf suivante'), W('Morceau suivant', 'Perf suivante'), W('morceau précédent', 'perf précédente'), W('Morceau précédent', 'Perf précédente'),
    W('le même morceau', 'la même perf'), W('même morceau', 'même perf'),
    W('du morceau', 'de la perf'), W('au morceau', 'à la perf'), W('le morceau', 'la perf'), W('Le morceau', 'La perf'), W('ce morceau', 'cette perf'), W('Ce morceau', 'Cette perf'),
    W('un morceau', 'une perf'), W('Un morceau', 'Une perf'), W('chaque morceau', 'chaque perf'), W('Chaque morceau', 'Chaque perf'),
    W('morceaux', 'perfs'), W('Morceaux', 'Perfs'), W('morceau', 'perf'), W('Morceau', 'Perf'), W('MORCEAU', 'PERF')
  ];
  function tx(t){ if (!t || !/groupe|morceau/i.test(t)) return t; for (var i = 0; i < R.length; i++) t = t.replace(R[i][0], R[i][1]); return t; }
  var SKIP = /^(SCRIPT|STYLE|TEXTAREA|INPUT|SELECT|OPTION|CODE|PRE)$/;
  function skip(n){ for (var e = n.nodeType === 1 ? n : n.parentNode; e && e.nodeType === 1; e = e.parentNode){ if (SKIP.test(e.tagName) || e.isContentEditable || e.hasAttribute('data-notx')) return true; } return false; }
  function attrs(e){ ['title', 'placeholder', 'aria-label'].forEach(function(a){ var v = e.getAttribute && e.getAttribute(a); if (v){ var t = tx(v); if (t !== v) e.setAttribute(a, t); } }); }
  function apply(root){ if (!root) return; if (root.nodeType === 3){ if (!skip(root)){ var t = tx(root.nodeValue); if (t !== root.nodeValue) root.nodeValue = t; } return; }
    if (root.nodeType !== 1 || skip(root)) return; attrs(root);
    var it = document.createTreeWalker(root, NodeFilter.SHOW_TEXT | NodeFilter.SHOW_ELEMENT), n; while ((n = it.nextNode())){ if (n.nodeType === 1){ if (!skip(n)) attrs(n); } else if (!skip(n)){ var v = tx(n.nodeValue); if (v !== n.nodeValue) n.nodeValue = v; } } }
  var OB = null;
  function watch(root, on){ if (!on){ if (OB){ OB.disconnect(); OB = null; } return; } apply(root); if (OB || !window.MutationObserver) return;
    OB = new MutationObserver(function(ms){ ms.forEach(function(m){ if (m.type === 'childList') m.addedNodes.forEach(apply); else if (m.type === 'characterData') apply(m.target); else if (m.type === 'attributes') attrs(m.target); }); });
    OB.observe(root, { childList: true, subtree: true, characterData: true, attributes: true, attributeFilter: ['title', 'placeholder', 'aria-label'] }); }
  window.DRAGTX = { tx: tx, apply: apply, watch: watch };
})();
