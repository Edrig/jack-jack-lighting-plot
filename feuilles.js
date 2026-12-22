/* Outils, suite : feuilles de travail tirées du plan (idées reprises de Lightwright, Capture, Setplot, StageTools).
   ✅ Contrôle : adresses, FID, puissances, lignes élec, faisceau, pannes ; chaque alerte ouvre le projecteur.
   🧵 Câbles : tirage DMX par univers (chaîne au plus proche) et câbles élec du sol, liste à sortir.
   🧮 Comptages : projecteurs, poids par perche, crochets, élingues, gélatines.
   🎛 Magic sheet : projecteurs par groupe, FID et adresse, une page à imprimer.
   📥 MVR : lit un fichier MVR (dans le navigateur, rien n'est envoyé), le compare au plan, ajoute au sol.
   📝 Travail : notes et pannes par personne et par jour (gardées sur cet appareil).
   🔗 Lien d'une seule feuille : #feuille=… (tableaux compressés dans le lien, lecture seule, sans compte). */
(function(){
  'use strict';
  var O = window.OUTILS; if (!O || !O.kit) return;
  var K = O.kit, el = K.el, esc = K.esc, ls = K.ls, lj = K.lj, nf = K.nf, tn = K.tn, dl = K.dl, csv = K.csv, SITE = K.site, JJ = K.jj, R = K.R, btns = K.btns, adTxt = K.adTxt, show = K.show;
  function $(s, r){ return (r || document).querySelector(s); }
  function num(a, b){ return (+a.fid || 1e9) - (+b.fid || 1e9); }
  function sum(L, f){ return L.reduce(function(s, x){ return s + f(x); }, 0); }
  function save(k, v){ ls(k, JSON.stringify(v)); }

  /* ── tableaux : une première ligne d'en-têtes puis les lignes ; même donnée pour l'écran, le CSV, l'impression et le lien ── */
  function table(p, rows){ var t = el('table', null, p), h = el('tr', null, el('thead', null, t)), b = el('tbody', null, t); (rows[0] || []).forEach(function(c){ el('th', null, h, String(c)); });
    rows.slice(1).forEach(function(r){ var tr = el('tr', null, b); r.forEach(function(c){ el('td', null, tr, String(c == null ? '' : c)); }); }); return t; }
  function tHTML(rows){ var d = document.createElement('div'); table(d, rows); return d.innerHTML; }
  function sheets(S){ return S.map(function(s){ return (s.h ? '<h3>' + esc(s.h) + '</h3>' : '') + tHTML(s.r); }).join(''); }
  // boutons communs d'une feuille : CSV, impression, lien
  function outs(p, title, file, get, more){ btns(p, (more || []).concat([
      ['⬇ CSV', function(){ var out = []; get().forEach(function(s){ if (s.h) out.push([s.h]); out = out.concat(s.r, [[]]); }); dl(file + '-' + SITE + '.csv', csv(out)); }],
      ['🖨 Imprimer / PDF', function(){ K.print(title, sheets(get())); }], ['🔗 Lien de cette feuille', function(){ share(title, get()); }]])); }

  /* ════════ lien d'une seule feuille ════════ */
  function share(title, S){ var C = window.SHARE_CODE; if (!C) return;
    var g = ((document.getElementById('plGroup') || {}).value || '').trim();
    C.encode({ f: 1, t: title, g: g, d: Date.now(), s: S.map(function(s){ return { h: s.h || '', r: s.r.map(function(r){ return r.map(function(c){ return c == null ? '' : c; }); }) }; }) }).then(function(code){
      var url = location.origin + location.pathname + '#feuille=' + code; linkBox(title, url); }); }
  function linkBox(title, url){ var o = el('div', { 'class': 'ot-ov', style: 'z-index:9100', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Lien de la feuille' }, document.body), b = el('div', { 'class': 'ot-box', style: 'width:min(460px,100%);height:auto;padding:14px' }, o);
    el('b', null, b, '🔗 ' + title); el('p', { 'class': 'ot-note' }, b, 'Ce lien ouvre seulement cette feuille, en lecture seule et sans compte. C\'est une copie de maintenant : si le plan change, refais un lien. Toute personne qui a le lien voit la feuille.');
    var i = el('input', { readonly: '', 'aria-label': 'Lien', 'class': 'ot-lk', style: 'width:100%;font:12px monospace;padding:6px' }, b); i.value = url;
    var r = el('div', { 'class': 'ot-row' }, b), c = el('button', { type: 'button', 'class': 'ot-bt' }, r, 'Copier'), x = el('button', { type: 'button', 'class': 'ot-bt' }, r, 'Fermer');
    c.onclick = function(){ i.select(); var ok = function(){ c.textContent = '✓ Copié'; }; if (navigator.clipboard) navigator.clipboard.writeText(url).then(ok, function(){ document.execCommand('copy'); ok(); }); else { document.execCommand('copy'); ok(); } };
    if (navigator.share){ var s = el('button', { type: 'button', 'class': 'ot-bt' }, r, 'Partager…'); s.onclick = function(){ navigator.share({ title: title, url: url }).catch(function(){}); }; }
    x.onclick = function(){ o.remove(); }; o.addEventListener('click', function(e){ if (e.target === o) o.remove(); }); i.focus(); i.select(); }
  function receive(){ var m = /[#&]feuille=([A-Za-z0-9_-]+)/.exec(location.hash), C = window.SHARE_CODE; if (!m || !C) return;
    C.decode(m[1]).then(function(d){ if (!d || d.f !== 1 || !Array.isArray(d.s)) throw 0;
      var cut = function(c){ return String(c == null ? '' : c).slice(0, 400); }, S = d.s.slice(0, 20).map(function(s){ return { h: cut(s && s.h), r: (Array.isArray(s && s.r) ? s.r : []).slice(0, 1500).map(function(r){ return (Array.isArray(r) ? r : []).slice(0, 30).map(cut); }) }; });
      var t = cut(d.t) || 'Feuille', dt = +d.d ? new Date(+d.d).toLocaleString('fr-FR', { dateStyle: 'medium', timeStyle: 'short' }) : '';
      document.querySelectorAll('.ot-fe').forEach(function(n){ n.remove(); });
      var o = el('div', { 'class': 'ot-ov ot-fe', role: 'dialog', 'aria-modal': 'true', 'aria-label': t }, document.body), b = el('div', { 'class': 'ot-box' }, o), h = el('div', { 'class': 'ot-hd' }, b);
      el('b', null, h, t); el('small', null, h, [JJ ? 'Jack Jack' : 'Toï Toï', cut(d.g), dt && 'copie du ' + dt].filter(Boolean).join(' · '));
      var bd = el('div', { 'class': 'ot-bd' }, b); S.forEach(function(s){ if (s.h) el('h3', null, bd, s.h); table(bd, s.r); });
      btns(bd, [['🖨 Imprimer / PDF', function(){ K.print(t, sheets(S)); }], ['⬇ CSV', function(){ var out = []; S.forEach(function(s){ out = out.concat(s.h ? [[s.h]] : [], s.r, [[]]); }); dl('feuille-' + SITE + '.csv', csv(out)); }], ['Voir le plan', shut]]);
      var x = el('button', { type: 'button', 'class': 'ot-bt ot-x', 'aria-label': 'Fermer' }, h, '✕'); x.onclick = shut;
      function shut(){ o.remove(); history.replaceState(null, '', location.pathname + location.search); }
    }).catch(function(){ alert('Lien de feuille incomplet ou abîmé : demande un nouveau lien.'); history.replaceState(null, '', location.pathname + location.search); }); }

  /* ════════ ✅ contrôle ════════ */
  function goTo(x){ O.close(); var f = x.f; if (PL.on && PL.items.indexOf(f) >= 0){ window.show('sol'); PL.msel = []; PL.sel = PL.items.indexOf(f); plDraw(); return; }
    var i = F.indexOf(f); if (i >= 0){ window.show(f.v); window.pick(i); } }
  function checks(){ var L = K.fixtures(), A = [], W = K.watts, PW = window.ELEC_POWERED || function(){ return true; };
    function add(lv, k, x, t){ A.push({ lv: lv, k: k, x: x, t: t }); }
    var by = {}, fid = {};
    L.forEach(function(x){ if (x.t === 'ext') return;
      if (!x.ad) add(2, 'Sans adresse', x, 'pas d\'adresse DMX ni de circuit'); else if (x.ad.g && !x.ad.c) add(1, 'Sans circuit', x, 'numéro de circuit gradué à noter'); else if (!x.ad.g) (by[x.ad.u] = by[x.ad.u] || []).push(x);
      if (!x.fid) add(1, 'Sans FID', x, 'pas de numéro de fixture');
      else (fid[x.fid] = fid[x.fid] || []).push(x);
      if (T[x.t].mode !== 'Gradateur' && !x.fp) add(1, 'Mode DMX à définir', x, 'nombre de canaux inconnu : chevauchements non vérifiables');
      if (PW(x.f) && !W(x.f)) add(1, 'Puissance inconnue', x, 'à saisir dans ⚡ Phases');
      if (!K.beamOf(x.t) && x.t !== 'smoke' && x.t !== 'look') add(0, 'Angle de faisceau inconnu', x, 'pas de cône ni d\'éclairement'); });
    Object.keys(by).forEach(function(u){ var xs = by[u].sort(function(a, b){ return a.ad.a - b.ad.a; }); xs.forEach(function(x, i){ var e = x.ad.a + Math.max(1, x.fp) - 1; if (e > 512 || x.ad.a < 1) add(2, 'Hors univers', x, 'finit au canal ' + e);
        for (var j = i + 1; j < xs.length && xs[j].ad.a <= e; j++) if (!(xs[j].ad.a === x.ad.a && xs[j].t === x.t)) add(2, 'Adresses qui se chevauchent', x, adTxt(x) + ' (' + Math.max(1, x.fp) + ' ch) et ' + adTxt(xs[j]) + ' ' + tn(xs[j].t)); }); });
    Object.keys(fid).forEach(function(k){ var g = fid[k]; if (g.length > 1 && g.some(function(x){ return adTxt(x) !== adTxt(g[0]); })) add(2, 'FID en double', g[1], 'FID ' + k + ' sur ' + g.map(adTxt).join(' et ')); });
    if (window.ELEC_SOLVE){ var S = ELEC_SOLVE(K.solItems()); S.out.forEach(function(o){ if (!o.l){ var x = L.filter(function(q){ return q.f === o.it; })[0]; if (x) add(2, 'Sans ligne élec', x, 'aucune ligne possible'); } });
      S.arr.forEach(function(l){ if (l.w > l.max) add(2, 'Ligne élec dépassée', null, l.lbl + ' : ' + Math.round(l.w) + ' W pour ' + l.max + ' W'); }); }
    var ph = K.phases(K.units()), ca = +ls('ot-phA'); if (!ca) add(0, 'Calibre des phases', null, 'indique le calibre de la salle dans ⚡ Phases pour contrôler les surcharges'); else ['L1', 'L2', 'L3'].forEach(function(k){ var a = ph[k] / 230; if (a > ca) add(2, 'Phase en surcharge', null, k + ' : ' + nf(a) + ' A pour ' + ca + ' A (tout à pleine puissance)'); });
    if (window.PANNES){ var P = PANNES.all(); Object.keys(P).forEach(function(k){ var x = L.filter(function(q){ return pKey(q.f) === k; })[0]; add(1, 'Panne en cours', x || null, (x ? '' : (P[k].n || '') + ' : ') + P[k].t); }); }
    return A.sort(function(a, b){ return b.lv - a.lv || a.k.localeCompare(b.k); }); }
  function pKey(f){ return f.uid && PL.items.indexOf(f) >= 0 ? 'I:' + f.uid : 'F:' + (f.v || 'sol') + ':' + f.t + ':' + f.uni + ':' + f.addr; }
  R.chk = function(p){ var A = checks(), LV = ['Info', 'À compléter', 'À corriger'], n2 = A.filter(function(a){ return a.lv === 2; }).length, n1 = A.filter(function(a){ return a.lv === 1; }).length;
    el('p', { 'class': n2 ? 'ot-warn' : 'ot-ok' }, p, n2 || n1 ? n2 + ' à corriger · ' + n1 + ' à compléter · ' + (A.length - n1 - n2) + ' info' : '✓ Rien à corriger sur ce plan' + (A.length ? ' · ' + A.length + ' info' : ''));
    var g = {}, ord = []; A.forEach(function(a){ if (!g[a.k]){ g[a.k] = []; ord.push(a.k); } g[a.k].push(a); });
    ord.forEach(function(k){ var d = el('details', { 'class': 'ot-dt' }, p), L = g[k]; if (L[0].lv === 2 || L.length <= 8) d.open = true; var s = el('summary', null, d); el('span', { 'class': 'ot-pl ot-l' + L[0].lv }, s, LV[L[0].lv]); s.appendChild(document.createTextNode(' ' + k + ' (' + L.length + ')'));
      L.forEach(function(a){ var b = el(a.x ? 'button' : 'div', a.x ? { type: 'button', 'class': 'ot-ln' } : { 'class': 'ot-ln' }, d); b.textContent = (a.x ? [a.x.fid && 'FID ' + a.x.fid, tn(a.x.t), a.x.pos, adTxt(a.x)].filter(Boolean).join(' · ') + ' : ' : '') + a.t; if (a.x) b.onclick = function(){ goTo(a.x); }; }); });
    el('p', { 'class': 'ot-note' }, p, 'Clique une ligne pour ouvrir le projecteur sur le plan. Les projecteurs au même circuit gradué, ou même type à la même adresse, sont considérés couplés, pas en erreur.');
    outs(p, 'Contrôle du plan', 'controle', function(){ return [{ r: [['niveau', 'contrôle', 'FID', 'projecteur', 'position', 'détail']].concat(A.map(function(a){ return [LV[a.lv], a.k, a.x ? a.x.fid : '', a.x ? tn(a.x.t) : '', a.x ? a.x.pos : '', a.t]; })) }]; }); };

  /* ════════ 🧵 câbles ════════ */
  var LEN = [1, 2, 3, 5, 10, 15, 20, 25, 30, 40, 50];
  function stock(m){ return LEN.filter(function(l){ return l >= m; })[0] || Math.ceil(m / 10) * 10; }
  function dist(a, b){ var s = PPM, d = (Math.abs(a.f.x - b.f.x) + Math.abs(a.f.y - b.f.y)) / s, h = function(x){ return x.v === 'sol' && x.f.sup === 'pied' ? (+x.f.h || 1.8) : 0; }; return d + (a.v === 'sol' ? h(a) + h(b) : 0) + 1; }
  function runs(){ var g = {}, dep = lj('ot-dep:' + SITE, {}); K.fixtures().forEach(function(x){ if (!x.ad || x.ad.g) return; var k = x.ad.u + '|' + x.v; (g[k] = g[k] || []).push(x); });
    return Object.keys(g).sort(function(a, b){ return parseInt(a, 10) - parseInt(b, 10) || a.localeCompare(b); }).map(function(k){ var L = g[k].slice().sort(function(a, b){ return a.f.x - b.f.x; }), o = [L.shift()], hops = [];
      while (L.length){ var last = o[o.length - 1]; L.sort(function(a, b){ return dist(last, a) - dist(last, b); }); var n = L.shift(); hops.push({ a: last, b: n, m: dist(last, n), c: stock(dist(last, n)) }); o.push(n); }
      var d = dep[k] >= 0 ? +dep[k] : 10; return { k: k, u: k.split('|')[0], v: k.split('|')[1], o: o, hops: hops, dep: d, tot: d + sum(hops, function(h){ return h.c; }) }; }); }
  function ref(x){ return x.fid || adTxt(x); }
  function elecCab(){ if (!window.ELEC_SOLVE || !window.ELEC_CABLE) return []; var S = ELEC_SOLVE(K.solItems()); return S.out.filter(function(o){ return o.l; }).map(function(o){ return { it: o.it, l: o.l, c: ELEC_CABLE(o.it, o.l) }; }); }
  function cabData(){ var RU = runs(), E = elecCab(), n = {}, e = {}; RU.forEach(function(r){ if (r.dep) n[stock(r.dep)] = (n[stock(r.dep)] || 0) + 1; r.hops.forEach(function(h){ n[h.c] = (n[h.c] || 0) + 1; }); }); E.forEach(function(x){ e[x.c] = (e[x.c] || 0) + 1; });
    function list(o){ return Object.keys(o).map(Number).sort(function(a, b){ return a - b; }).map(function(l){ return [l + ' m', o[l], l * o[l] + ' m']; }); }
    var S = [{ h: 'Câbles DMX à sortir', r: [['longueur', 'quantité', 'total']].concat(list(n)) }]; if (E.length) S.push({ h: 'Câbles élec du sol à sortir', r: [['longueur', 'quantité', 'total']].concat(list(e)) });
    S.push({ h: 'Tirage DMX', r: [['ligne', 'ordre (FID)', 'départ', 'câbles entre projecteurs', 'total']].concat(RU.map(function(r){ return ['U' + r.u + ' ' + r.v, r.o.map(ref).join(' → '), r.dep + ' m', r.hops.map(function(h){ return h.c; }).join(' + ') || '—', r.tot + ' m' + (r.o.length > 32 ? ' · ⚠ plus de 32 appareils : splitter' : '')]; })) }); return { S: S, RU: RU, E: E }; }
  R.cab = function(p){ var D = cabData(), dep = lj('ot-dep:' + SITE, {}); var w = el('div', { 'class': 'ot-2' }, p); D.S.slice(0, -1).forEach(function(s){ var d = el('div', null, w); el('h3', null, d, s.h); table(d, s.r); });
    el('h3', null, p, 'Tirage DMX'); var t = el('table', null, p); t.innerHTML = '<thead><tr><th>Ligne</th><th>Départ (m)</th><th>Ordre et câbles</th><th>Total</th></tr></thead>'; var tb = el('tbody', null, t);
    D.RU.forEach(function(r){ var tr = el('tr', null, tb); el('td', null, tr, 'U' + r.u + ' ' + r.v + ' (' + r.o.length + ')'); var i = el('input', { type: 'number', min: 0, max: 200, value: r.dep, style: 'width:64px', 'aria-label': 'Longueur du départ U' + r.u + ' ' + r.v }, el('td', null, tr)); i.onchange = function(){ dep[r.k] = Math.max(0, Math.min(200, +i.value || 0)); save('ot-dep:' + SITE, dep); show('cab'); };
      el('td', null, tr, ref(r.o[0]) + r.hops.map(function(h){ return ' —' + h.c + ' m→ ' + ref(h.b); }).join('')); el('td', null, tr, r.tot + ' m' + (r.o.length > 32 ? ' ⚠ plus de 32 appareils : splitter' : '')); });
    el('p', { 'class': 'ot-note' }, p, 'Estimation : une ligne par univers, grill et sol séparés, chaque projecteur relié au plus proche en partant de jardin. Longueur = distance au plan en suivant les perches + 1 m de mou (+ les pieds au sol), arrondie au câble du dessus. Le départ (node, splitter ou prise DMX) n\'est pas sur le plan : 10 m par défaut, à corriger. Garder 10 % de rab et une terminaison par ligne.');
    outs(p, 'Câbles', 'cables', function(){ return cabData().S; }); };

  /* ════════ 🧮 comptages ════════ */
  // poids (kg) : GDTF du dossier mvr/ ou fiche ; les projecteurs traditionnels ne sont pas devinés, à saisir
  var KG = { ledbeam: [9.85, 'GDTF'], painte: [19.6, 'GDTF'], quad: [8.3, 'GDTF'], csm: [11.9, 'GDTF'], nonabeam: [16, 'GDTF'], blinder: [5.22, 'fiche'], funstripe: [5.4, 'notice OXO'], atomic: [7.8, 'fiche, avec lyre'], mac: [22.4, 'fiche'], parkolor: [7.2, 'fiche'], rush: [6, 'fiche Martin'], proton: [15.7, 'fiche Elation'], tenore: [5.6, 'DTS'] };
  var HK = { acl: 2, funstripe: 2, beamspot: 2, proton: 2, csm: 2, mac: 2, painte: 2, ledbeam: 2 };
  function kgOf(t){ var m = lj('ot-kg', {}); return m[t] > 0 ? +m[t] : KG[t] ? KG[t][0] : 0; }
  function hkOf(t){ var m = lj('ot-hk', {}); return m[t] >= 0 ? +m[t] : HK[t] || 1; }
  function gKey(x){ return x.f.uid && PL.items.indexOf(x.f) >= 0 ? x.f.uid : x.v + '|' + x.t + '|' + x.f.addr + '|' + ((x.f._orig || x.f).x) + '|' + ((x.f._orig || x.f).y); }
  function isTrad(x){ return T[x.t].mode === 'Gradateur' && !/LED|guirl/i.test(tn(x.t)) && ['quartz', 'guirl', 'publicl'].indexOf(x.t) < 0; }
  function cntData(){ var L = K.fixtures().filter(function(x){ return x.t !== 'ext'; }), ty = {}, pe = {}, gl = {}, G = lj('ot-gl:' + SITE, {});
    L.forEach(function(x){ var o = ty[x.t] = ty[x.t] || { g: 0, s: 0 }; o[x.v === 'grill' ? 'g' : 's']++; if (x.v === 'grill'){ var b = K.pont(x.f.pos), q = pe[b] = pe[b] || { n: 0, kg: 0, u: 0, h: 0 }; q.n++; var w = kgOf(x.t); if (w) q.kg += w; else q.u++; q.h += hkOf(x.t); }
      var r = isTrad(x) && G[gKey(x)]; if (r){ var n = x.t === 'acl' ? 4 : 1; gl[r] = gl[r] || { n: 0, d: {} }; gl[r].n += n; gl[r].d[tn(x.t)] = (gl[r].d[tn(x.t)] || 0) + n; } });
    return { L: L, ty: ty, pe: pe, gl: gl, G: G }; }
  function lee(r){ var g = O.lee.filter(function(q){ return String(q.n) === String(r); })[0]; return g; }
  function cntSheets(){ var D = cntData(); return [
    { h: 'Projecteurs', r: [['type', 'grill', 'sol', 'total', 'poids unitaire (kg)', 'crochets au grill', 'élingues au grill']].concat(Object.keys(D.ty).map(function(t){ var o = D.ty[t]; return [tn(t), o.g, o.s, o.g + o.s, kgOf(t) || 'à saisir', o.g * hkOf(t), o.g]; })) },
    { h: 'Poids par perche', r: [['perche', 'projecteurs', 'poids', 'crochets']].concat(Object.keys(D.pe).map(function(k){ var o = D.pe[k]; return [k, o.n, kgTxt(o), o.h]; })) },
    { h: 'Gélatines', r: [['LEE', 'nom', 'feuilles', 'détail']].concat(Object.keys(D.gl).map(function(r){ var g = lee(r), o = D.gl[r]; return [r, g ? g.nm : 'hors liste', o.n, Object.keys(o.d).map(function(k){ return o.d[k] + ' × ' + k; }).join(', ')]; })) }].filter(function(s){ return s.r.length > 1; }); }
  function kgTxt(o){ return o.u ? (o.kg ? 'au moins ' + nf(o.kg) + ' kg' : '?') + ' (' + o.u + ' sans poids)' : nf(o.kg) + ' kg'; }
  R.cnt = function(p){ var D = cntData(), t = el('table', null, p); t.innerHTML = '<thead><tr><th>Type</th><th>Grill</th><th>Sol</th><th>Total</th><th>Poids (kg)</th><th>Crochets</th></tr></thead>'; var tb = el('tbody', null, t);
    Object.keys(D.ty).sort(function(a, b){ return tn(a).localeCompare(tn(b)); }).forEach(function(k){ var o = D.ty[k], tr = el('tr', null, tb); [tn(k), o.g, o.s, o.g + o.s].forEach(function(c){ el('td', null, tr, String(c)); });
      var td = el('td', null, tr), i = el('input', { type: 'number', min: 0, max: 200, step: .1, value: kgOf(k) || null, placeholder: 'à saisir', style: 'width:78px', 'aria-label': 'Poids ' + tn(k) }, td); if (KG[k]) el('small', null, td, ' ' + KG[k][1]); i.onchange = function(){ var m = lj('ot-kg', {}); if (+i.value > 0) m[k] = +i.value; else delete m[k]; save('ot-kg', m); show('cnt'); };
      var h = el('input', { type: 'number', min: 0, max: 6, value: hkOf(k), style: 'width:52px', 'aria-label': 'Crochets par ' + tn(k) }, el('td', null, tr)); h.onchange = function(){ var m = lj('ot-hk', {}); m[k] = Math.max(0, Math.min(6, +h.value || 0)); save('ot-hk', m); show('cnt'); }; });
    el('h3', null, p, 'Poids par perche'); table(p, [['Perche', 'Projecteurs', 'Poids', 'Crochets', 'Élingues']].concat(Object.keys(D.pe).map(function(k){ var o = D.pe[k]; return [k, o.n, kgTxt(o), o.h, o.n]; })));
    el('p', { 'class': 'ot-note' }, p, 'Projecteurs seuls, sans crochets, câbles ni perche. Ce total ne remplace pas la charge admise de la perche ni un calcul d\'accroche. ' + (JJ ? 'P2 / P3 : projecteurs notés entre les deux perches.' : 'Le Toï Toï n\'a pas de noms de ponts : regroupement par nom de position, à vérifier.') + ' Crochets par projecteur : supposés, corrigeables.');
    var tr2 = D.L.filter(isTrad).sort(num); if (tr2.length){ el('h3', null, p, 'Gélatines'); var gs = Object.keys(D.gl); el('p', null, p, gs.length ? gs.map(function(r){ var g = lee(r); return D.gl[r].n + ' × L' + r + (g ? ' ' + g.nm : ''); }).join(' · ') : 'Aucune gélatine notée. Tape un numéro LEE devant un projecteur traditionnel.');
      var d = el('details', { 'class': 'ot-dt' }, p); d.open = !!window._otGl; d.ontoggle = function(){ window._otGl = d.open; }; el('summary', null, d, 'Noter les gélatines (' + tr2.length + ' projecteurs traditionnels)'); var gr = el('div', { 'class': 'ot-gl' }, d);
      tr2.forEach(function(x){ var lb = el('label', null, gr), sw = el('span', { 'class': 'ot-sw' }, lb), v = D.G[gKey(x)] || '', g = v && lee(v), i; if (g) sw.style.background = O.hex(g.x, g.y); el('span', null, lb, ' ' + [x.fid || adTxt(x), tn(x.t), x.pos].join(' · ') + ' '); i = el('input', { value: v, inputmode: 'numeric', maxlength: 4, placeholder: 'LEE', style: 'width:56px' }, lb);
        i.onchange = function(){ var G = lj('ot-gl:' + SITE, {}), r = i.value.replace(/\D/g, ''); if (r) G[gKey(x)] = r; else delete G[gKey(x)]; save('ot-gl:' + SITE, G); show('cnt'); }; });
      el('p', { 'class': 'ot-note' }, p, 'Une feuille par projecteur, 4 par rampe ACL. Les gélatines, poids et crochets saisis restent sur cet appareil ; le lien de la feuille les transmet.'); }
    outs(p, 'Comptages', 'comptages', cntSheets); };

  /* ════════ 🎛 magic sheet ════════ */
  function groups(){ var g = {}, ord = []; K.fixtures().filter(function(x){ return x.t !== 'ext'; }).forEach(function(x){ var n = x.f.grp && x.f.grp[0] !== 'Trad' ? x.f.grp[0] : x.ad && x.ad.g ? 'Trad · ' + tn(x.t) : tn(x.t) + (x.v === 'sol' ? ' · sol' : ' · ' + K.pont(x.f.pos)); if (!g[n]){ g[n] = []; ord.push(n); } g[n].push(x); });
    return ord.map(function(n){ var L = g[n].sort(function(a, b){ return a.f.x - b.f.x || a.f.y - b.f.y; }), s = L[0].f.grp && L[0].f.grp[0] === n ? L[0].f.grp[1] : ''; return { n: n, id: typeof s === 'number' ? s : '', L: L }; }).sort(function(a, b){ return Math.min.apply(null, a.L.map(function(x){ return +x.fid || 1e9; })) - Math.min.apply(null, b.L.map(function(x){ return +x.fid || 1e9; })); }); }
  R.mag = function(p){ var g = groups(), h = '<div class="ot-mg">' + g.map(function(q){ return '<section><h4>' + esc(q.n) + (q.id ? ' <small>grouping ' + esc(q.id) + '</small>' : '') + '</h4><div>' + q.L.map(function(x){ var c = (window.UC && UC[x.ad && !x.ad.g ? x.ad.u : 'G'] || {}).c || '#777'; return '<span style="border-color:' + esc(c) + '"><b>' + esc(x.fid || '—') + '</b><i>' + esc(x.ad ? x.ad.g ? 'c' + x.ad.c : x.ad.u + '.' + x.ad.a : '?') + '</i></span>'; }).join('') + '</div></section>'; }).join('') + '</div>';
    el('p', { 'class': 'ot-note' }, p, 'Un cadre par groupe, projecteurs de jardin (gauche) à cour (droite). En gros le FID, dessous l\'adresse (c = circuit gradué), couleur = univers.');
    var d = el('div', null, p); d.innerHTML = h; el('style', null, d, MGCSS);
    btns(p, [['🖨 Imprimer / PDF (paysage)', function(){ K.print('Magic sheet', '<style>@page{size:A4 landscape;margin:8mm}' + MGCSS + '</style>' + h); }], ['🔗 Lien de cette feuille', function(){ share('Magic sheet', [{ r: [['groupe', 'FID de jardin à cour']].concat(g.map(function(q){ return [q.n + (q.id ? ' (' + q.id + ')' : ''), q.L.map(function(x){ return x.fid || adTxt(x); }).join(' · ')]; })) }]); }]]); };
  var MGCSS = '.ot-mg{display:flex;flex-wrap:wrap;gap:8px;align-items:flex-start}.ot-mg section{border:1px solid #B9A97C;border-radius:6px;padding:6px 8px;break-inside:avoid}.ot-mg h4{margin:0 0 4px;font-size:13px}.ot-mg h4 small{font-weight:400;opacity:.7}.ot-mg section>div{display:flex;flex-wrap:wrap;gap:4px}.ot-mg span{border:2px solid;border-radius:5px;min-width:42px;text-align:center;padding:2px 4px;background:#fff;color:#000}.ot-mg b{display:block;font-size:16px;line-height:1.1}.ot-mg i{font:normal 9.5px monospace}';

  /* ════════ 📥 MVR ════════ */
  function unzip(buf, name){ var u = new Uint8Array(buf), dv = new DataView(buf), i = u.length - 22; while (i >= 0 && dv.getUint32(i, true) !== 0x06054b50) i--; if (i < 0) return Promise.reject(new Error('ce n\'est pas un fichier MVR (zip)'));
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true); for (var k = 0; k < n; k++){ var me = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), us = dv.getUint32(p + 24, true), nl = dv.getUint16(p + 28, true), xl = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), of = dv.getUint32(p + 42, true);
      if (new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl)).toLowerCase() === name.toLowerCase()){ if (us > 8e7) return Promise.reject(new Error('fichier trop gros')); var s = of + 30 + dv.getUint16(of + 26, true) + dv.getUint16(of + 28, true), d = u.subarray(s, s + cs);
        return me === 0 ? Promise.resolve(new TextDecoder().decode(d)) : new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); } p += 46 + nl + xl + cl; } return Promise.reject(new Error(name + ' absent du fichier')); }
  function kid(n, t){ for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (c.tagName === t) return c; return null; }
  function kt(n, t){ var c = kid(n, t); return c ? c.textContent.trim() : ''; }
  var ID = [[1, 0, 0], [0, 1, 0], [0, 0, 1], [0, 0, 0]];
  function mat(n){ var a = (kt(n, 'Matrix').match(/-?[\d.]+(?:e[-+]?\d+)?/gi) || []).map(Number); if (a.length === 16) a = [0, 1, 2, 4, 5, 6, 8, 9, 10, 12, 13, 14].map(function(i){ return a[i]; }); return a.length === 12 && a.every(isFinite) ? [a.slice(0, 3), a.slice(3, 6), a.slice(6, 9), a.slice(9, 12)] : ID; }
  function mul(a, b){ return a.map(function(r, i){ return [0, 1, 2].map(function(j){ return r[0] * b[0][j] + r[1] * b[1][j] + r[2] * b[2][j] + (i === 3 ? b[3][j] : 0); }); }); }   // enfant a dans parent b (vecteurs lignes)
  var RX = [['ledbeam', /led\s?beam\s?350/i], ['painte', /painte/i], ['quad', /colorado.*quad/i], ['csm', /colou?r\s?strike/i], ['atomic', /atom(ic)?\s?3000/i], ['funstripe', /fun\s?strip/i], ['blinder', /audience blinder/i], ['tenore', /tenore/i], ['beamspot', /beamspot/i], ['nonabeam', /nona-?\s?beam/i], ['smoke', /unique\s?2/i], ['look', /unique\s?2/i], ['mac', /mac\s?250/i], ['parkolor', /parkolor\s?120/i], ['rush', /rush\s?par\s?1/i], ['proton', /prot?r?on\s?eclypse/i], ['acl', /\bacl\b/i], ['par64', /par\s?-?64/i]];
  function parseMvr(x){ var d = new DOMParser().parseFromString(x, 'application/xml'), out = []; if (d.getElementsByTagName('parsererror').length) throw new Error('description XML illisible');
    (function walk(n, M, layer){ for (var c = n.firstElementChild; c; c = c.nextElementSibling){ var t = c.tagName; if (t === 'AUXData') continue; var m = /^(Layer|GroupObject|Fixture|Truss|Support|SceneObject)$/.test(t) ? mul(mat(c), M) : M, ly = t === 'Layer' ? c.getAttribute('name') || '' : layer;
        if (t === 'Fixture'){ var sp = kt(c, 'GDTFSpec').replace(/\.gdtf$/i, ''), nm = c.getAttribute('name') || ''; if (!/Generic@Grouping/i.test(sp)){ var ad = kid(c, 'Addresses'), a = ad && kid(ad, 'Address'), v = a ? a.textContent.trim() : '', u = 0, ch = 0, z = /^(\d+)\.(\d+)$/.exec(v); if (z){ u = +z[1]; ch = +z[2]; } else if (+v > 0){ u = Math.floor((+v - 1) / 512) + 1; ch = (+v - 1) % 512 + 1; }
            var s = sp.replace('@', ' ') + ' ' + nm, ty = RX.filter(function(q){ return T[q[0]] && q[1].test(s); })[0]; out.push({ nm: nm, sp: sp.replace('@', ' · '), md: kt(c, 'GDTFMode'), u: u, a: ch, fid: kt(c, 'FixtureID'), t: ty ? ty[0] : '', M: m, ly: ly }); } }
        walk(c, m, ly); } })(d.documentElement, ID, ''); return out; }
  var MV = null;
  function a3(u, a){ return u + '.' + ('00' + a).slice(-3); }
  function mvCmp(){ var P = {}, seen = {}; K.fixtures().forEach(function(x){ if (x.fid) (P[x.fid] = P[x.fid] || []).push(x); }); var rows = MV.L.map(function(m){ var p = m.fid && P[m.fid], ad = m.u ? a3(m.u, m.a) : '', s; if (p) seen[m.fid] = 1;
      s = !p ? 'absent du plan' : m.t && m.t !== p[0].t ? '≠ type : ' + tn(p[0].t) : p[0].ad && p[0].ad.g ? 'OK (gradué ' + p[0].ad.c + ')' : ad !== adTxt(p[0]) ? '≠ adresse : ' + adTxt(p[0]) + ' au plan' : 'OK'; return [m.fid, m.nm, m.sp, m.md, ad, [m.M[3][0], m.M[3][1], m.M[3][2]].map(function(v){ return nf(v / 1000, 2); }).join(' / '), s]; });
    var miss = Object.keys(P).filter(function(k){ return !seen[k]; }).map(function(k){ var x = P[k][0]; return [k, x.lbl, tn(x.t), '', adTxt(x), '', 'absent du MVR']; }); return { rows: rows, miss: miss }; }
  function mvAdd(L){ var xs = L.map(function(m){ return m.M[3][0] / 1000; }), ys = L.map(function(m){ return -m.M[3][1] / 1000; }), mx = Math.max.apply(null, xs), nx = Math.min.apply(null, xs), my = Math.max.apply(null, ys), ny = Math.min.apply(null, ys), far = nx < -8 || mx > 8 || ny < -3 || my > 12, dx = far ? -(nx + mx) / 2 : 0, dy = far ? 3 - (ny + my) / 2 : 0;
    if (!confirm('Ajouter ' + L.length + ' projecteur' + (L.length > 1 ? 's' : '') + ' du MVR à l\'implantation sol ?' + (far ? '\nLeur position sort du plateau : ils seront recentrés.' : '') + '\nLes projecteurs déjà au plan restent ; ↶ Annuler revient en arrière.')) return;
    if (!PL.on) window.plSet(true); L.forEach(function(m){ var w = m.M[2], bx = -w[0], by = -w[1], r = window.BEAM && BEAM[m.t] && Math.hypot(bx, by) > .05 ? Math.atan2(-bx, -by) : Math.atan2(-m.M[0][1], m.M[0][0]), g = T[m.t].mode === 'Gradateur', it = { t: m.t, uni: g ? 'G' : m.u || 6, addr: g || !m.u ? '' : a3(m.u, m.a), fid: null, x: Math.round(OX + (m.M[3][0] / 1000 + dx) * PPM), y: Math.round(OY + (-m.M[3][1] / 1000 + dy) * PPM), rot: (Math.round(r * 180 / Math.PI) + 360) % 360, lbl: '' }, z = m.M[3][2] / 1000; if (z > .6){ it.sup = 'pied'; it.h = Math.round(z * 10) / 10; } PL.items.push(it); });
    plSave(); plDraw(); O.close(); window.show('sol'); }
  R.mvr = function(p){ el('p', { 'class': 'ot-note' }, p, 'Choisis un .mvr (grandMA3, Capture, Vectorworks, plan d\'un groupe). Il est lu dans le navigateur, rien n\'est envoyé. Comparaison avec le plan par FID.');
    var r = el('div', { 'class': 'ot-row' }, p), i = el('input', { type: 'file', accept: '.mvr', 'aria-label': 'Fichier MVR' }, r), er = el('p', { 'class': 'ot-warn', role: 'alert' }, p);
    i.onchange = function(){ var f = i.files[0]; if (!f) return; er.textContent = ''; if (f.size > 3e8){ er.textContent = 'Fichier trop gros (300 Mo max).'; return; } f.arrayBuffer().then(function(b){ return unzip(b, 'GeneralSceneDescription.xml'); }).then(function(x){ var L = parseMvr(x); if (!L.length) throw new Error('aucun projecteur dedans'); MV = { n: f.name, L: L }; show('mvr'); }).catch(function(e){ er.textContent = 'Lecture impossible : ' + (e && e.message || 'fichier abîmé') + '.'; }); };
    if (!MV) return; var C = mvCmp(), H = ['FID', 'Nom', 'Projecteur', 'Mode', 'Adresse', 'X / Y / Z (m)', 'Comparé au plan'], ok = C.rows.filter(function(q){ return /^OK/.test(q[6]); }).length, dif = C.rows.filter(function(q){ return /^≠/.test(q[6]); }).length;
    el('p', { 'class': dif ? 'ot-warn' : 'ot-ok' }, p, MV.n + ' : ' + MV.L.length + ' projecteurs · ' + ok + ' identiques · ' + dif + ' différents · ' + (C.rows.length - ok - dif) + ' absents du plan · ' + C.miss.length + ' FID du plan absents du MVR');
    var low = MV.L.filter(function(m){ return m.t && m.M[3][2] < 3000; }), un = MV.L.filter(function(m){ return !m.t && m.M[3][2] < 3000; }).length; if (low.length) btns(p, [['＋ Ajouter au sol (' + low.length + ')', function(){ mvAdd(low); }]]); if (un) el('p', { 'class': 'ot-note' }, p, un + ' non ajoutable' + (un > 1 ? 's' : '') + ' : type non reconnu (gradateurs génériques, projecteurs absents du plan).');
    table(p, [H].concat(C.rows.filter(function(q){ return !/^OK/.test(q[6]); }), C.miss, C.rows.filter(function(q){ return /^OK/.test(q[6]); }))); el('p', { 'class': 'ot-note' }, p, 'Seuls les projecteurs à moins de 3 m de haut et d\'un type connu peuvent être ajoutés au sol. Le grill n\'est jamais modifié.');
    outs(p, 'Patch du MVR ' + MV.n, 'patch-mvr', function(){ return [{ r: [H].concat(C.rows, C.miss) }]; }); };

  /* ════════ 📝 travail ════════ */
  var WK = 'ot-wk:' + SITE;
  function wk(){ var o = lj(WK, {}); o.n = Array.isArray(o.n) ? o.n : []; o.p = o.p || {}; return o; }
  function wkList(){ var o = wk(), L = o.n.map(function(n){ return { t: n.t, who: n.who, day: n.day, done: n.done, n: n }; }); if (window.PANNES){ var P = PANNES.all(); Object.keys(P).forEach(function(k){ var a = o.p[k] || {}; L.push({ t: '🔧 ' + (P[k].n ? P[k].n + ' : ' : '') + P[k].t, who: a.who, day: a.day, k: k }); }); } return L; }
  function dayT(d){ return d ? new Date(d + 'T12:00').toLocaleDateString('fr-FR', { weekday: 'short', day: 'numeric', month: 'short' }) : 'Sans date'; }
  R.wrk = function(p){ var by = ls('ot-wkby') === 'day' ? 'day' : 'who', L = wkList(), who = {}; L.forEach(function(x){ if (x.who) who[x.who] = 1; });
    var dlst = el('datalist', { id: 'ot-who' }, p); Object.keys(who).sort().forEach(function(w){ el('option', { value: w }, dlst); });
    var f = el('form', { 'class': 'ot-row' }, p), t = el('input', { placeholder: 'À faire : changer lampe P2, refaire câble…', maxlength: 200, 'aria-label': 'Note', style: 'flex:1 1 220px' }, f), w = el('input', { placeholder: 'Personne', list: 'ot-who', maxlength: 40, 'aria-label': 'Personne', style: 'width:120px' }, f), d = el('input', { type: 'date', 'aria-label': 'Jour' }, f); el('button', { type: 'submit', 'class': 'ot-bt' }, f, 'Ajouter');
    f.onsubmit = function(e){ e.preventDefault(); if (!t.value.trim()) return t.focus(); var o = wk(); o.n.push({ id: Date.now(), t: t.value.trim(), who: w.value.trim(), day: d.value }); save(WK, o); show('wrk'); };
    var r = el('div', { 'class': 'ot-row' }, p); [['who', 'Par personne'], ['day', 'Par jour']].forEach(function(m){ var b = el('button', { type: 'button', 'class': 'ot-bt', 'aria-pressed': by === m[0] ? 'true' : 'false' }, r, (by === m[0] ? '● ' : '') + m[1]); b.onclick = function(){ ls('ot-wkby', m[0]); show('wrk'); }; });
    var g = {}; L.forEach(function(x){ var k = by === 'who' ? x.who || 'À attribuer' : x.day || ''; (g[k] = g[k] || []).push(x); }); if (!L.length) el('p', null, p, 'Rien à faire pour l\'instant. Les pannes notées sur le plan arrivent ici toutes seules.');
    function sheet(k){ return [{ r: [['fait', 'à faire', by === 'who' ? 'jour' : 'personne']].concat(g[k].filter(function(x){ return !x.done; }).map(function(x){ return ['☐', x.t, by === 'who' ? dayT(x.day) : x.who || 'à attribuer']; })) }]; }
    Object.keys(g).sort().forEach(function(k){ var nm = by === 'who' ? k : dayT(k), h = el('div', { 'class': 'ot-row' }, p), open = g[k].filter(function(x){ return !x.done; }).length; el('h3', { style: 'margin:4px 0' }, h, nm + ' (' + open + ')'); if (open) [['🖨', 'Imprimer', function(){ K.print('À faire · ' + nm, sheets(sheet(k))); }], ['🔗', 'Lien', function(){ share('À faire · ' + nm, sheet(k)); }]].forEach(function(b){ el('button', { type: 'button', 'class': 'ot-bt', title: b[1], 'aria-label': b[1] + ' ' + nm }, h, b[0]).onclick = b[2]; });
      g[k].forEach(function(x){ var q = el('div', { 'class': 'ot-wk' + (x.done ? ' dn' : '') }, p); if (x.n){ var c = el('input', { type: 'checkbox', 'aria-label': 'Fait : ' + x.t }, q); c.checked = !!x.done; c.onchange = function(){ upd(x, function(n){ n.done = c.checked ? 1 : 0; }); }; } el('span', null, q, x.t);
        var a = el('input', { value: x.who || '', placeholder: 'Personne', list: 'ot-who', maxlength: 40, 'aria-label': 'Personne pour ' + x.t }, q), e = el('input', { type: 'date', value: x.day || '', 'aria-label': 'Jour pour ' + x.t }, q); a.onchange = function(){ upd(x, function(n){ n.who = a.value.trim(); }); }; e.onchange = function(){ upd(x, function(n){ n.day = e.value; }); };
        if (x.n){ var z = el('button', { type: 'button', 'class': 'ot-bt', 'aria-label': 'Supprimer ' + x.t }, q, '✕'); z.onclick = function(){ var o = wk(); o.n = o.n.filter(function(n){ return n.id !== x.n.id; }); save(WK, o); show('wrk'); }; } }); });
    function upd(x, fn){ var o = wk(), n = x.n ? o.n.filter(function(q){ return q.id === x.n.id; })[0] : (o.p[x.k] = o.p[x.k] || {}); if (n) fn(n); save(WK, o); show('wrk'); }
    el('p', { 'class': 'ot-note' }, p, 'Les notes restent sur cet appareil ; 🔗 en envoie une copie à la personne. Une panne disparaît de la liste quand elle est marquée « ✓ Réparé » dans l\'Inspecteur.'); };

  /* étiquettes de câbles et de lignes (onglet Étiquettes) */
  O.cableLabels = function(kind){ if (kind === 'dmx'){ var o = []; runs().forEach(function(r){ var n = 'U' + r.u + ' ' + r.v; if (r.dep) o.push(['DMX ' + n, 'départ → ' + ref(r.o[0]), r.dep + ' m · ' + tn(r.o[0].t)]); r.hops.forEach(function(h){ o.push(['DMX ' + n, ref(h.a) + ' → ' + ref(h.b), h.c + ' m · vers ' + tn(h.b.t)]); }); }); return o.reduce(function(s, x){ return s.concat([x.concat('bout A'), x.concat('bout B')]); }, []); }
    var U = K.units(); K.phases(U); return U.map(function(u){ return [u.ph, u.lbl, Math.round(u.w) + ' W · ' + nf(u.w / 230) + ' A · ' + u.n + ' proj.', u.z]; }); };
  O.share = share;
  K.tabs.unshift(['chk', '✅ Contrôle', 1]); K.tabs.splice(4, 0, ['mag', '🎛 Magic sheet', 1], ['cab', '🧵 Câbles', 1], ['cnt', '🧮 Comptages', 1], ['wrk', '📝 Travail', 1], ['mvr', '📥 MVR', 1]);
  el('style', null, document.head, '.ot-2{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:0 16px}.ot-dt{border:1px solid #D8CBA8;border-radius:8px;padding:6px 8px;margin:6px 0}.ot-dt summary{cursor:pointer;font-weight:600}.ot-pl{font-size:11px;padding:1px 6px;border-radius:9px;color:#fff;background:#6B6250}.ot-pl.ot-l1{background:#8A5200}.ot-pl.ot-l2{background:#B3261E}.ot-ln{display:block;width:100%;text-align:left;font:inherit;color:inherit;background:none;border:0;border-top:1px solid #E2D6B8;padding:7px 2px}button.ot-ln{cursor:pointer}button.ot-ln:hover{background:rgba(201,162,39,.15)}.ot-gl{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:4px 12px;margin-top:6px}.ot-gl label{display:flex;align-items:center;gap:6px}.ot-gl label span:nth-child(2){flex:1}.ot-wk{display:flex;gap:6px;align-items:center;flex-wrap:wrap;border-top:1px solid #E2D6B8;padding:5px 0}.ot-wk>span{flex:1 1 200px}.ot-wk.dn>span{text-decoration:line-through;opacity:.55}.ot-wk input[placeholder=Personne]{width:110px}@media (max-width:640px){.ot-hd{flex-wrap:nowrap}.ot-hd>b{display:none}.ot-hd .ot-tabs{flex-wrap:nowrap;overflow-x:auto}.ot-hd .ot-tabs button{white-space:nowrap;min-height:36px}.ot-fe .ot-hd{flex-wrap:wrap}.ot-fe .ot-hd>b{display:block}}');
  receive(); window.addEventListener('hashchange', receive);
})();
