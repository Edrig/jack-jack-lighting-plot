/* Vues Face, Côté et Iso du plateau (lecture seule), reprises de pixel-patchplot (vues.js) :
   chaque projecteur à sa place en mètres, x = (x − OX) / PPM (cour +), p = (y − OY) / PPM (vers la face +), z = hauteur.
   Grill : hauteur des perches (réglable, partagée avec l'export MVR au Jack Jack) moins l'accroche.
   Sol : au sol, sur pied ou surélevé (Support dans l'inspecteur) ; posé sur un prato → hauteur du prato.
   Face : depuis le public. Côté : depuis le jardin (lointain à gauche). Iso : glisser pour tourner, molette pour zoomer.
   ⬇ PNG : la vue affichée, en image. */
(function(){
  'use strict';
  if (window.PAGE_MODE === 'son' || typeof PL === 'undefined' || typeof F === 'undefined' || !document.getElementById('tab-sol')) return;
  var KEEP = false, NS = 'http://www.w3.org/2000/svg', VIEWS = [['face', 'Face'], ['cote', 'Côté'], ['iso', 'Iso']], CUR = null;
  var JJ = !/\/toitoi\//.test(location.pathname), HK = 'vue-pipe-z:' + (JJ ? 'jj' : 'tt'), HANG = 0.25, PR_H = (typeof PRATO_H === 'number' ? PRATO_H : 0.4);
  var SUP = window.PL_SUP = { pied: 1.8, sur: 0.4 };   // hauteurs par défaut quand le support n'a pas de hauteur notée
  function ls(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } }
  window.VUE_PIPEZ = function(){ return pipeZ(); };
  function pipeZ(){ var v = +ls(HK) || (JJ ? +ls('mvr-pipe-z') : 0); return v > 0 ? v : (JJ ? 5.5 : 4); }
  function pipeSrc(){ return +ls(HK) > 0 || (JJ && +ls('mvr-pipe-z') > 0) ? '' : JJ ? ' (valeur de l\'export MVR)' : ' (à confirmer)'; }
  function $(s, r){ return (r || document).querySelector(s); }
  function sv(tag, a, p){ var n = document.createElementNS(NS, tag); for (var k in a) if (a[k] !== undefined) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
  function tx(p, x, y, s, o){ o = o || {}; var t = sv('text', { x: x, y: y, 'text-anchor': o.a || 'middle', 'font-family': 'DM Mono, monospace', 'font-size': o.fs || 11, fill: o.fill || '#5C4A28', 'font-weight': o.fw }, p); t.textContent = s; return t; }
  var st = document.createElement('style');
  st.textContent = '#plot-vue{width:100%;min-width:0;height:auto;display:block;background:#F2EDE0;touch-action:none;user-select:none}#plot-vue[hidden]{display:none}.vue-iso #plot-vue{cursor:grab}.vue-iso #plot-vue:active{cursor:grabbing}'
    + '#vueBar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;font:11px var(--fn,monospace);color:var(--ink-mid,#5C4A28);padding:6px 2px}#vueBar[hidden]{display:none}.vue-on .plot-area .orient{display:none}'
    + '#vueBar button,#vueBar input{font:11px var(--fn,monospace);padding:4px 8px;border:1px solid var(--rule,#C8B888);border-radius:6px;background:var(--paper,#fff);color:var(--ink,#1C1408)}#vueBar button{cursor:pointer}#vueBar .vi{flex:1 1 200px}';
  document.head.appendChild(st);

  /* ── onglets ── */
  var bar = document.getElementById('tab-sol').parentNode, sol = document.getElementById('plot-sol');
  var svg = sv('svg', { id: 'plot-vue', 'class': 'plot', role: 'img', 'aria-label': 'Vue du plateau', hidden: '' });
  sol.parentNode.insertBefore(svg, sol.nextSibling);
  var vb = document.createElement('div'); vb.id = 'vueBar'; vb.hidden = true; svg.parentNode.insertBefore(vb, svg.nextSibling);
  var info = document.createElement('span'); info.className = 'vi';
  var hl = document.createElement('label'); hl.textContent = 'Perches (m) '; var hin = document.createElement('input'); hin.type = 'number'; hin.min = '1'; hin.max = '20'; hin.step = '0.1'; hin.style.width = '64px'; hl.appendChild(hin);
  hin.onchange = function(){ var v = +hin.value; ls(HK, v > 0 ? String(v) : null); draw(); };
  var rl = document.createElement('button'); rl.type = 'button'; rl.textContent = '⟲ 90°'; rl.onclick = function(){ CAM.yaw -= 90; draw(); };
  var rr = document.createElement('button'); rr.type = 'button'; rr.textContent = '⟳ 90°'; rr.onclick = function(){ CAM.yaw += 90; draw(); };
  var pn = document.createElement('button'); pn.type = 'button'; pn.textContent = '⬇ PNG'; pn.title = 'Enregistrer la vue affichée en image'; pn.onclick = png;
  [info, hl, rl, rr, pn].forEach(function(n){ vb.appendChild(n); });
  var TB = {};
  VIEWS.forEach(function(v){ var b = document.createElement('button'); b.className = 'tab'; b.type = 'button'; b.setAttribute('role', 'tab'); b.id = 'tab-' + v[0]; b.setAttribute('aria-selected', 'false'); b.setAttribute('aria-controls', 'plot-vue'); b.textContent = v[1];
    b.addEventListener('click', function(){ open(v[0]); }); bar.insertBefore(b, bar.querySelector('.focus-tgl') || null); TB[v[0]] = b; });
  function open(v){ CUR = v; if (typeof show === 'function') show('__vue');   // masque grill et sol (et sort du mode implantation)
    Object.keys(TB).forEach(function(k){ TB[k].setAttribute('aria-selected', k === v ? 'true' : 'false'); });
    svg.removeAttribute('hidden'); vb.hidden = false; rl.hidden = rr.hidden = v !== 'iso'; document.documentElement.classList.toggle('vue-iso', v === 'iso'); document.documentElement.classList.add('vue-on'); draw(); }
  function closeV(){ if (!CUR) return; CUR = null; svg.setAttribute('hidden', ''); vb.hidden = true; document.documentElement.classList.remove('vue-iso'); document.documentElement.classList.remove('vue-on'); Object.keys(TB).forEach(function(k){ TB[k].setAttribute('aria-selected', 'false'); }); }
  if (typeof show === 'function'){ var _showV = show; show = function(v){ if (KEEP && v !== '__vue') return; if (v !== '__vue') closeV(); try { return _showV.apply(this, arguments); } catch(e){ if (v !== '__vue') throw e; } }; }
  ['tab-grill', 'tab-sol'].forEach(function(id){ var b = document.getElementById(id); if (b) b.addEventListener('click', closeV); });

  /* ── données ── */
  function W(x, y){ return [(x - OX) / PPM, (y - OY) / PPM]; }
  function col(u){ var c = (typeof UC !== 'undefined') && UC[u]; return (c && c.c) || '#00897B'; }
  function short(n){ return String(n || '').replace(/^(Robe|Chauvet|Martin|OXO|Starway|Elation|Look Solutions|Eurolite|Briteq|DTS|Ayrton|ADJ) /, ''); }
  function isPr(it){ return it.t === 'prato'; }
  function prBox(it){ var p = W(it.x, it.y), a = (it.rot || 0) * Math.PI / 180, c = Math.cos(a), s = Math.sin(a);
    return [[-1, -.5], [1, -.5], [1, .5], [-1, .5]].map(function(q){ return [p[0] + q[0] * c - q[1] * s, p[1] + q[0] * s + q[1] * c]; }); }
  function inside(pt, P){ var o = false; for (var i = 0, j = P.length - 1; i < P.length; j = i++){ if ((P[i][1] > pt[1]) !== (P[j][1] > pt[1]) && pt[0] < (P[j][0] - P[i][0]) * (pt[1] - P[i][1]) / (P[j][1] - P[i][1]) + P[i][0]) o = !o; } return o; }
  function plItems(){ var L = PL.items || []; if (!L.length && typeof plLoad === 'function'){ var k = PL.items; try { plLoad(); L = PL.items; } finally { PL.items = k; } } return L; }
  function collect(){ var E = { fix: [], pr: [], mus: [] }, gz = pipeZ() - HANG, L = plItems();
    L.forEach(function(it){ if (isPr(it)) E.pr.push({ P: prBox(it), h: PR_H }); });
    function base(p){ return E.pr.some(function(b){ return inside(p, b.P); }) ? PR_H : 0; }
    F.forEach(function(f){ if (f.v !== 'grill' || !T[f.t] || T[f.t].deco) return; var p = W(f.x, f.y); E.fix.push({ p: [p[0], p[1], gz], c: col(f.uni), n: f.addr || short(T[f.t].n), g: 1, t: f.t, u: f.uni, fi: F.indexOf(f) }); });
    L.forEach(function(it){ if (isPr(it) || !T[it.t]) return; var p = W(it.x, it.y);
      if (it.t === 'mus'){ E.mus.push({ p: [p[0], p[1], base(p)], n: it.lbl || 'Musicien' }); return; }
      if (T[it.t].deco) return;
      var z = it.sup === 'pied' ? (+it.h || SUP.pied) : it.sup === 'sur' ? (+it.h || SUP.sur) : base(p), c = it.t === 'ext' ? '#6A1B9A' : col(it.uni || 'G');
      E.fix.push({ t: it.t, u: it.t === 'ext' ? 'X' : (it.uni || 'G'), p: [p[0], p[1], z + 0.15], c: c, n: (typeof plLabel === 'function' ? plLabel(it) : '') || short(T[it.t].n), sup: it.sup, z0: z, fi: it.addr ? F.findIndex(function(f){ return f.v === 'sol' && f.t === it.t && f.addr === it.addr; }) : -1 }); });
    return E; }

  /* ── dessin commun : une projection p(x, prof, z) → [u, v, profondeur] ── */
  var CAM = { yaw: -45, pitch: 30, zoom: 1, px: 0, py: 0 };
  function render(kind){ svg.innerHTML = ''; var E = collect(), S = 60, proj;
    // cadre : tout ce qui est dessiné
    var pts = [], b = [Infinity, -Infinity, Infinity, -Infinity, Infinity, -Infinity];
    E.fix.forEach(function(f){ pts.push(f.p); }); E.mus.forEach(function(m){ pts.push(m.p); }); E.pr.forEach(function(r){ r.P.forEach(function(q){ pts.push([q[0], q[1], 0]); }); });
    pts.forEach(function(p){ b[0] = Math.min(b[0], p[0]); b[1] = Math.max(b[1], p[0]); b[2] = Math.min(b[2], p[1]); b[3] = Math.max(b[3], p[1]); });
    if (!isFinite(b[0])) b = [-4, 4, 0, 6]; b[0] = Math.floor(b[0]) - 1; b[1] = Math.ceil(b[1]) + 1; b[2] = Math.floor(b[2]) - 1; b[3] = Math.ceil(b[3]) + 1;
    if (kind === 'face') proj = function(p){ return [p[0] * S, -p[2] * S, -p[1]]; };
    else if (kind === 'cote') proj = function(p){ return [-p[1] * S, -p[2] * S, p[0]]; };
    else { var ya = CAM.yaw * Math.PI / 180, pa = CAM.pitch * Math.PI / 180, cy = Math.cos(ya), sy = Math.sin(ya), cp = Math.cos(pa), sp = Math.sin(pa), k = S * CAM.zoom, c0 = [(b[0] + b[1]) / 2, (b[2] + b[3]) / 2, (pipeZ() - HANG) / 2];
      proj = function(p){ var X = p[0] - c0[0], Y = p[1] - c0[1], Z = p[2] - c0[2], x = X * cy - Y * sy, y = X * sy + Y * cy; return [CAM.px + x * k, CAM.py - (Z * cp - y * sp) * k, y * cp + Z * sp]; }; }
    var g = sv('g', null, svg), lin = sv('g', null, g), obj = [], fs = 11;
    function L(a, c, o){ var A = proj(a), C = proj(c); return sv('line', Object.assign({ x1: A[0], y1: A[1], x2: C[0], y2: C[1], stroke: '#C8B888', 'stroke-width': 0.6 }, o || {}), lin); }
    // sol : quadrillage de 1 m (iso), ligne de sol et repères de hauteur (face, côté)
    if (kind === 'iso'){ for (var x = b[0]; x <= b[1]; x++) L([x, b[2], 0], [x, b[3], 0], x === 0 ? { stroke: '#9B8560', 'stroke-dasharray': '6 3' } : null); for (var y = b[2]; y <= b[3]; y++) L([b[0], y, 0], [b[1], y, 0]);
      var gz = pipeZ() - HANG; [b[2], b[3]].forEach(function(yy){ L([b[0], yy, gz], [b[1], yy, gz], { stroke: '#9B8560', 'stroke-dasharray': '2 4' }); });
      [[b[0], (b[2] + b[3]) / 2, 'JARDIN'], [b[1], (b[2] + b[3]) / 2, 'COUR'], [0, b[2], 'LOINTAIN'], [0, b[3], 'FACE / PUBLIC']].forEach(function(q){ var P = proj([q[0], q[1], 0]); tx(lin, P[0], P[1] + 14, q[2], { fs: 10 }); }); }
    else { var a0 = kind === 'face' ? b[0] : -b[3], a1 = kind === 'face' ? b[1] : -b[2], top = Math.ceil(pipeZ()) + 1;
      for (var z = 1; z <= top; z++){ sv('line', { x1: a0 * S, y1: -z * S, x2: a1 * S, y2: -z * S, stroke: '#DCCFAE', 'stroke-width': 0.5 }, lin); tx(lin, a0 * S + 3, -z * S - 3, z + ' m', { a: 'start', fs: 9 }); }
      for (var u = Math.ceil(a0); u <= a1; u++) sv('line', { x1: u * S, y1: 0, x2: u * S, y2: -top * S, stroke: '#E6DCC2', 'stroke-width': u === 0 && kind === 'face' ? 1 : 0.4 }, lin);
      sv('line', { x1: a0 * S, y1: 0, x2: a1 * S, y2: 0, stroke: '#1C1408', 'stroke-width': 2 }, lin);
      var gzz = (pipeZ() - HANG) * S; sv('line', { x1: a0 * S, y1: -gzz, x2: a1 * S, y2: -gzz, stroke: '#9B8560', 'stroke-width': 1, 'stroke-dasharray': '2 4' }, lin);
      tx(lin, a0 * S + 4, 16, kind === 'face' ? '← JARDIN' : '← LOINTAIN', { a: 'start', fs: 10 }); tx(lin, a1 * S - 4, 16, kind === 'face' ? 'COUR →' : 'FACE / PUBLIC →', { a: 'end', fs: 10 }); }
    // pratos (boîtes), musiciens, projecteurs : du plus loin au plus près
    E.pr.forEach(function(r){ var bot = r.P.map(function(q){ return [q[0], q[1], 0]; }), tp = r.P.map(function(q){ return [q[0], q[1], r.h]; }), d = 0;
      tp.forEach(function(q){ d += proj(q)[2]; }); obj.push({ d: d / 4 - 0.01, f: function(){ var gg = sv('g', null, g);
        var faces = [tp]; for (var i = 0; i < 4; i++){ var j = (i + 1) % 4; faces.push([bot[i], bot[j], tp[j], tp[i]]); }
        faces.map(function(fc){ var dd = 0; fc.forEach(function(q){ dd += proj(q)[2]; }); return { fc: fc, d: dd / 4 }; }).sort(function(a, c){ return c.d - a.d; }).forEach(function(o, n){
          sv('path', { d: 'M' + o.fc.map(function(q){ var P = proj(q); return P[0] + ' ' + P[1]; }).join('L') + 'z', fill: o.fc === tp ? '#D9C9A0' : '#BFAE84', stroke: '#7A6A48', 'stroke-width': 0.8, 'fill-opacity': 0.92 }, gg); }); } }); });
    E.mus.forEach(function(m){ var P = m.p, d = proj(P)[2]; obj.push({ d: d, f: function(){ var gg = sv('g', null, g), A = proj([P[0], P[1], P[2]]), H = proj([P[0], P[1], P[2] + 1.45]), Hd = proj([P[0], P[1], P[2] + 1.62]), r = Math.max(3, Math.abs(Hd[1] - H[1]));
      sv('line', { x1: A[0], y1: A[1], x2: H[0], y2: H[1], stroke: '#455A64', 'stroke-width': 3, 'stroke-linecap': 'round' }, gg); sv('circle', { cx: Hd[0], cy: Hd[1], r: r, fill: '#455A64' }, gg); tx(gg, Hd[0], Hd[1] - r - 3, m.n, { fs: 9, fill: '#455A64' }); } }); });
    E.fix.forEach(function(f){ if (window.UI_HIDDEN && UI_HIDDEN(f.u)) return; var P = proj(f.p); obj.push({ d: P[2], f: function(){ var gg = sv('g', null, g);
      if (f.g){ var T0 = proj([f.p[0], f.p[1], f.p[2] + HANG]); sv('line', { x1: T0[0], y1: T0[1], x2: P[0], y2: P[1], stroke: '#7A6A48', 'stroke-width': 1 }, gg); }
      else if (f.z0 > 0.01){ var B = proj([f.p[0], f.p[1], 0]), Z = proj([f.p[0], f.p[1], f.z0]); sv('line', { x1: B[0], y1: B[1], x2: Z[0], y2: Z[1], stroke: '#5C4A28', 'stroke-width': f.sup === 'pied' ? 1.6 : 4, 'stroke-opacity': .7 }, gg);
        if (f.sup === 'sur'){ var k = .22, cs = [[-k, -k], [k, -k], [k, k], [-k, k]], bt = cs.map(function(o){ return proj([f.p[0] + o[0], f.p[1] + o[1], 0]); }), tp = cs.map(function(o){ return proj([f.p[0] + o[0], f.p[1] + o[1], f.z0]); }); cs.forEach(function(o, i){ var j = (i + 1) % 4; sv('polygon', { points: [bt[i], bt[j], tp[j], tp[i]].map(function(q){ return q[0] + ',' + q[1]; }).join(' '), fill: '#D9C79A', 'fill-opacity': .6, stroke: '#5C4A28', 'stroke-width': .8 }, gg); }); sv('polygon', { points: tp.map(function(q){ return q[0] + ',' + q[1]; }).join(' '), fill: '#EFE4C4', stroke: '#5C4A28', 'stroke-width': .8 }, gg); }
        if (f.sup === 'pied'){ var w = 0.35; [[-w, 0], [w, 0], [0, -w], [0, w]].forEach(function(o){ var Q = proj([f.p[0] + o[0], f.p[1] + o[1], 0]); sv('line', { x1: Q[0], y1: Q[1], x2: Z[0], y2: Z[1], stroke: '#5C4A28', 'stroke-width': 0.8, 'stroke-opacity': .55 }, gg); }); } }
      var top = icon(gg, f, P, kind === 'iso' ? Math.max(.35, Math.min(1.2, .55 * CAM.zoom)) : .55);
      if (isSel(f.fi)) sv('circle', { cx: P[0], cy: P[1], r: Math.max(12, P[1] - top + 4), fill: 'none', stroke: '#D4A017', 'stroke-width': 2.5, 'stroke-dasharray': '4 2' }, gg);
      gg.style.cursor = f.fi >= 0 ? 'pointer' : 'default'; gg.addEventListener('click', function(ev){ ev.stopPropagation(); if (MOVED) return;
        if (f.fi >= 0 && typeof selClick === 'function'){ KEEP = true; try { selClick(f.fi, ev); } finally { KEEP = false; } draw(); } else info.textContent = f.n + ' : élément de la soirée sans projecteur du plan correspondant (sélection en mode implantation sur le plan Sol).'; });
      if (kind !== 'iso' || CAM.zoom > 0.8) tx(gg, P[0], top - 3, f.n, { fs: 8.5, fill: f.c }); } }); });
    obj.sort(function(a, c){ return c.d - a.d; }).forEach(function(o){ o.f(); });
    // cône du faisceau des projecteurs sélectionnés, jusqu'au plan de focus (outils.js : angle de champ et éclairement)
    if (window.OUTILS_BEAM) E.fix.forEach(function(f){ if (!isSel(f.fi) || !F[f.fi]) return; var src = F[f.fi], zt = +ls('ot-fz') || 1.5, e = null;
      try { e = src.v === 'grill' && window.FOCUS_END ? FOCUS_END(src) : null; } catch(er){}
      var tp = e ? W(e.x, e.y) : [f.p[0], f.p[1] + (f.g ? 0 : 4)], c = [tp[0], tp[1], zt], d = Math.hypot(c[0] - f.p[0], c[1] - f.p[1], c[2] - f.p[2]), o = OUTILS_BEAM(f.t, d); if (!o || d < 0.3) return;
      var r = o.dia / 2, ring = [], cg = sv('g', { 'pointer-events': 'none' }, g); for (var i = 0; i < 32; i++){ var a = i / 32 * 2 * Math.PI; ring.push(proj([c[0] + r * Math.cos(a), c[1] + r * Math.sin(a), zt])); }
      var A = proj(f.p), hull = ring.slice().sort(function(m, n){ return Math.atan2(m[1] - A[1], m[0] - A[0]) - Math.atan2(n[1] - A[1], n[0] - A[0]); });
      sv('path', { d: 'M' + A[0] + ' ' + A[1] + 'L' + hull[0][0] + ' ' + hull[0][1] + 'L' + hull[hull.length - 1][0] + ' ' + hull[hull.length - 1][1] + 'z', fill: f.c, 'fill-opacity': .12, stroke: 'none' }, cg);
      sv('path', { d: 'M' + ring.map(function(q){ return q[0] + ' ' + q[1]; }).join('L') + 'z', fill: f.c, 'fill-opacity': .18, stroke: f.c, 'stroke-width': 1, 'stroke-dasharray': '4 2' }, cg);
      var mx = ring.reduce(function(s, q){ return [s[0] + q[0] / 32, s[1] + q[1] / 32]; }, [0, 0]);
      tx(cg, mx[0], mx[1] + 15, 'Ø ' + o.dia.toFixed(1).replace('.', ',') + ' m' + (o.lux ? ' · ' + Math.round(o.lux) + ' lx' + (o.ap ? ' ≈' : '') : '') + ' · ' + Math.round(o.ang) + '°', { fs: 9.5, fill: '#1C1408', fw: 700 }); });
    // cadre de la vue
    try { var bb = g.getBBox(), m = 24;
      if (kind === 'iso'){ var Rr = 0.5 * Math.hypot(b[1] - b[0], b[3] - b[2], pipeZ()), Wv = 2.3 * Rr * S, Hv = Wv * 0.62; bb = { x: -Wv / 2 + m, y: -Hv / 2 + m, width: Wv - 2 * m, height: Hv - 2 * m }; }   // iso : cadre fixe, le zoom et la rotation ne le changent pas
      svg.setAttribute('viewBox', [bb.x - m, bb.y - m - 18, bb.width + 2 * m, bb.height + 2 * m + 18].join(' '));
      tx(svg, bb.x - m + 8, bb.y - m - 2, (JJ ? 'Jack Jack' : 'Toï Toï') + ' · ' + (kind === 'face' ? 'vue de face (depuis le public)' : kind === 'cote' ? 'vue de côté (depuis le jardin)' : 'vue iso') + groupName(), { a: 'start', fs: 12, fill: '#1C1408', fw: 700 }); } catch(e){}
    var nH = window.UI_HIDDEN ? E.fix.filter(function(f){ return UI_HIDDEN(f.u); }).length : 0; E.fix = E.fix.filter(function(f){ return !(window.UI_HIDDEN && UI_HIDDEN(f.u)); });
    var nG = E.fix.filter(function(f){ return f.g; }).length;
    info.textContent = nG + ' au grill · ' + (E.fix.length - nG) + ' au sol · ' + E.pr.length + ' prato' + (E.pr.length > 1 ? 's' : '') + ' · ' + E.mus.length + ' musicien' + (E.mus.length > 1 ? 's' : '') + ' · perches à ' + pipeZ() + ' m' + pipeSrc() + (nH ? ' · ' + nH + ' masqué' + (nH > 1 ? 's' : '') + ' (calques)' : '') + (kind === 'iso' ? ' · glisser pour tourner, Maj + glisser pour déplacer, molette pour zoomer, double-clic pour recadrer' : ''); }
  // projecteur dessiné avec son symbole du plan (sym() de la page), à l'échelle de la vue ; rond de couleur si le symbole manque
  function icon(p, f, P, k){ var gi = sv('g', { transform: 'translate(' + P[0] + ' ' + P[1] + ') scale(' + k + ')' }, p), ok = false;
    if (typeof sym === 'function' && T[f.t] && T[f.t].sym !== 'ruban' && UC[f.u]){ try { sym(gi, { t: f.t, uni: f.u, x: 0, y: 0, v: f.g ? 'grill' : 'sol' }); ok = gi.childNodes.length > 0; } catch(e){ ok = false; } }
    if (!ok){ while (gi.firstChild) gi.removeChild(gi.firstChild); sv('circle', { cx: 0, cy: 0, r: 6 / k, fill: f.c, stroke: '#1C1408', 'stroke-width': 0.8 / k }, gi); }
    var h = 12; try { var bb = gi.getBBox(); if (bb.height) h = -bb.y * k; } catch(e){}
    return P[1] - Math.max(6, h); }
  function isSel(i){ if (!(i >= 0) || typeof groups === 'undefined') return false; var M = window.MSEL || []; return (M.length > 1 && M.indexOf(i) >= 0) || (window.sel && groups[i] === window.sel); }
  function groupName(){ var g = document.getElementById('plGroup'); return g && g.value ? ' · ' + g.value : ''; }
  function draw(){ if (!CUR) return; hin.value = pipeZ(); render(CUR); }

  /* ── iso : rotation et zoom ── */
  var drag = null, MOVED = false;
  function svgPt(e){ var q = svg.createSVGPoint(); q.x = e.clientX; q.y = e.clientY; return q.matrixTransform(svg.getScreenCTM().inverse()); }
  svg.addEventListener('pointerdown', function(e){ MOVED = false; if (CUR !== 'iso') return; drag = { x: e.clientX, y: e.clientY, yaw: CAM.yaw, pitch: CAM.pitch, px: CAM.px, py: CAM.py, pan: e.shiftKey || e.button === 1 || e.button === 2, id: e.pointerId, u: (svg.viewBox.baseVal.width || 1) / (svg.clientWidth || 1) }; });
  svg.addEventListener('pointermove', function(e){ if (!drag) return; var dx = e.clientX - drag.x, dy = e.clientY - drag.y; if (!MOVED && Math.abs(dx) + Math.abs(dy) < 4) return;
    if (!MOVED){ MOVED = true; try { svg.setPointerCapture(drag.id); } catch(er){} }   // capture seulement après un vrai glisser : un simple clic sélectionne le projecteur
    if (drag.pan){ CAM.px = drag.px + dx * drag.u; CAM.py = drag.py + dy * drag.u; } else { CAM.yaw = drag.yaw - dx * 0.4; CAM.pitch = Math.max(5, Math.min(89, drag.pitch + dy * 0.3)); } render('iso'); });
  function up(){ drag = null; setTimeout(function(){ MOVED = false; }, 0); } svg.addEventListener('pointerup', up); svg.addEventListener('pointercancel', up);
  svg.addEventListener('contextmenu', function(e){ if (CUR === 'iso') e.preventDefault(); });
  svg.addEventListener('wheel', function(e){ if (CUR !== 'iso') return; e.preventDefault(); var f = e.deltaY < 0 ? 1.15 : 1 / 1.15, z = Math.max(0.3, Math.min(8, CAM.zoom * f)); f = z / CAM.zoom; if (f === 1) return;
    var m = svgPt(e); CAM.px = m.x - f * (m.x - CAM.px); CAM.py = m.y - f * (m.y - CAM.py); CAM.zoom = z; render('iso'); }, { passive: false });   // zoom vers la souris
  svg.addEventListener('click', function(){ if (MOVED) return; if (window.sel && typeof clear === 'function'){ KEEP = true; try { clear(); } finally { KEEP = false; } draw(); } });
  if (typeof pick === 'function'){ var _pkV = pick; pick = function(){ var r = _pkV.apply(this, arguments); if (CUR) draw(); return r; }; }
  if (typeof clear === 'function'){ var _clV = clear; clear = function(){ var r = _clV.apply(this, arguments); if (CUR) draw(); return r; }; }
  svg.addEventListener('dblclick', function(){ if (CUR !== 'iso') return; CAM = { yaw: -45, pitch: 30, zoom: 1, px: 0, py: 0 }; render('iso'); });

  /* ── export PNG de la vue affichée ── */
  function png(){ var vbx = (svg.getAttribute('viewBox') || '0 0 1000 600').split(/\s+/).map(Number), k = Math.max(1, Math.min(4, 2400 / vbx[2])), cl = svg.cloneNode(true);
    cl.setAttribute('xmlns', NS); cl.setAttribute('width', vbx[2] * k); cl.setAttribute('height', vbx[3] * k); cl.removeAttribute('hidden');
    cl.insertBefore(sv('rect', { x: vbx[0], y: vbx[1], width: vbx[2], height: vbx[3], fill: '#F2EDE0' }), cl.firstChild);
    var src = new XMLSerializer().serializeToString(cl), im = new Image();
    im.onload = function(){ var c = document.createElement('canvas'); c.width = Math.round(vbx[2] * k); c.height = Math.round(vbx[3] * k); var x = c.getContext('2d'); x.fillStyle = '#F2EDE0'; x.fillRect(0, 0, c.width, c.height); x.drawImage(im, 0, 0, c.width, c.height);
      c.toBlob(function(bl){ var a = document.createElement('a'), g = document.getElementById('plGroup'), nm = ((g && g.value) || (JJ ? 'jack-jack' : 'toi-toi')).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
        a.href = URL.createObjectURL(bl); a.download = nm + '-vue-' + CUR + '.png'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000); }, 'image/png'); };
    im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(src); }

  if (typeof plSave === 'function'){ var _psVu = plSave; plSave = function(){ var r = _psVu.apply(this, arguments); if (CUR) draw(); return r; }; }
  document.addEventListener('so-switch', draw); document.addEventListener('ui-layers', draw);
  window.VUES = { open: open, draw: draw, close: closeV, png: png };
})();
