/* Plateau son : éléments backline / retours dans l'implantation sol, input list, retours, contrôle du stock.
   Configuration de la salle dans window.SON_CFG (voir la page). */
(function(){
  'use strict';
  var C = window.SON_CFG; if (!C) return;
  var KEY = C.key || 'son:' + location.pathname;
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, html){ var n = document.createElement(tag); if (attrs) for (var k in attrs){ if (k === 'style') n.style.cssText = attrs[k]; else n.setAttribute(k, attrs[k]); } if (html != null) n.innerHTML = html; if (parent) parent.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  /* ── 1. éléments son dans l'implantation sol ── */
  UC.S = { c: '#00695C', b: 'rgba(0,105,92,0.13)', t: '#004D40', lbl: 'SON', d: 'Plateau son' };
  var SONT = {
    s_max12: { n: 'Retour d&b MAX12', sym: 's_wedge', st: 'max12' },
    s_max15: { n: 'Retour d&b MAX15', sym: 's_wedge', st: 'max15' },
    s_sx300: { n: 'Retour EV SX300', sym: 's_wedge', st: 'sx300' },
    s_dl151: { n: 'Stage box DL151 (24 in)', sym: 's_box', st: 'dl151' },
    s_dl155: { n: 'Stage box DL155 (16 in / 16 out)', sym: 's_box', st: 'dl155' },
    s_dl451: { n: 'Stage box DL451 (8 in / 16 out)', sym: 's_box', st: 'dl451' },
    s_drum: { n: 'Batterie', sym: 's_drum' },
    s_bass: { n: 'Ampli basse', sym: 's_amp' },
    s_gtr: { n: 'Ampli guitare', sym: 's_amp' },
    s_keys: { n: 'Clavier', sym: 's_keys' },
    s_dj: { n: 'Table DJ', sym: 's_dj' },
    s_riser: { n: 'Praticable 2 × 1 m', sym: 's_riser' },
    s_mic: { n: 'Pied de micro grand', sym: 's_mic', st: 'pied_g' },
    s_micp: { n: 'Pied de micro petit', sym: 's_mic', st: 'pied_p' },
    s_di: { n: 'DI', sym: 's_di' },
    s_pwr: { n: 'Prise 16 A', sym: 's_pwr' },
    s_multi: { n: 'Multi analogique ' + ((C.multi || {}).pairs || 8) + ' voies', sym: 's_multi', st: 'multi' }
  };
  Object.keys(SONT).forEach(function(k){ T[k] = { n: SONT[k].n, mode: 'Son', sym: SONT[k].sym, son: true }; if (C.rack && SONT[k].sym === 's_box') return; if (PLTYPES.indexOf(k) < 0) PLTYPES.splice(PLTYPES.indexOf('ext'), 0, k); });
  // stage boxes fixes : rack dessiné sur le plan
  if (C.rack){ var rk = C.rack, rg = e('g', { 'class': 'son-rack' }, svgs.sol);
    e('rect', { x: rk.x, y: rk.y, width: rk.w, height: rk.h, rx: 3, fill: 'rgba(0,105,92,0.13)', stroke: '#00695C', 'stroke-width': 1.4 }, rg);
    (rk.lines || []).forEach(function(l, i){ txt(rg, rk.x + rk.w / 2, rk.y + 14 + i * 12, l, { fs: i ? 8 : 9, fill: '#004D40', fw: i ? 400 : 500 }); }); }
  var SC = C.stock || {};
  function soCap(k){ var st = SONT[k].st; return st && SC[st] != null ? SC[st] : Infinity; }
  var _cap = plCap; plCap = function(k){ return SONT[k] ? soCap(k) : _cap(k); };
  var _stock = plStock; plStock = function(){ var o = _stock(); Object.keys(SONT).forEach(function(k){ var c = soCap(k), n = PL.items.filter(function(it){ return it.t === k; }).length; if (n > c) o.push(T[k].n + ' : ' + n + ' pour ' + c + ' en stock'); }); return o; };
  // symboles (vue de dessus, face vers le bas)
  var _sym = sym;
  sym = function(g, f){
    var s = T[f.t].sym; if (!/^s_/.test(s)) return _sym(g, f);
    var u = UC.S, x = f.x, y = f.y, c = u.c, b = u.b;
    function both(tag, a){ e(tag, Object.assign({}, a, { fill: b, stroke: c, 'stroke-width': '1.4', 'class': 'fb' }), g); e(tag, Object.assign({}, a, { fill: 'none', stroke: c, 'stroke-width': '1.4', 'class': 'fr' }), g); }
    if (s === 's_wedge'){ both('path', { d: 'M' + (x - 18) + ',' + (y - 8) + ' h36 l-6,16 h-24 Z' }); e('line', { x1: x - 11, y1: y + 4, x2: x + 11, y2: y + 4, stroke: c, 'stroke-width': '0.8' }, g); }
    else if (s === 's_box'){ both('rect', { x: x - 15, y: y - 9, width: 30, height: 18, rx: 2 }); txt(g, x, y + 3.5, 'SB', { fs: 9, fill: c, fw: 500 }); }
    else if (s === 's_drum'){ both('circle', { cx: x, cy: y, r: 34 }); [[-14, -10, 9], [10, -12, 8], [16, 10, 11], [-4, 14, 13]].forEach(function(t){ e('circle', { cx: x + t[0], cy: y + t[1], r: t[2], fill: 'none', stroke: c, 'stroke-width': '0.9' }, g); }); }
    else if (s === 's_amp'){ both('rect', { x: x - 18, y: y - 11, width: 36, height: 22, rx: 2 }); for (var i = -12; i <= 12; i += 6) e('line', { x1: x + i, y1: y - 7, x2: x + i, y2: y + 7, stroke: c, 'stroke-width': '0.7' }, g); }
    else if (s === 's_keys'){ both('rect', { x: x - 55, y: y - 12, width: 110, height: 24, rx: 2 }); for (var j = -45; j <= 45; j += 10) e('line', { x1: x + j, y1: y - 12, x2: x + j, y2: y + 2, stroke: c, 'stroke-width': '0.7' }, g); }
    else if (s === 's_dj'){ both('rect', { x: x - 55, y: y - 28, width: 110, height: 56, rx: 3 }); [-30, 30].forEach(function(d){ e('circle', { cx: x + d, cy: y, r: 14, fill: 'none', stroke: c, 'stroke-width': '0.9' }, g); }); e('rect', { x: x - 8, y: y - 16, width: 16, height: 32, fill: 'none', stroke: c, 'stroke-width': '0.8' }, g); }
    else if (s === 's_riser'){ both('rect', { x: x - 100, y: y - 50, width: 200, height: 100 }); e('path', { d: 'M' + (x - 100) + ',' + (y - 50) + ' L' + (x + 100) + ',' + (y + 50) + ' M' + (x + 100) + ',' + (y - 50) + ' L' + (x - 100) + ',' + (y + 50), stroke: c, 'stroke-width': '0.5', 'stroke-dasharray': '4 3' }, g); }
    else if (s === 's_mic'){ both('circle', { cx: x, cy: y, r: 6 }); e('path', { d: 'M' + x + ',' + y + ' l9,-9', stroke: c, 'stroke-width': '1.6', 'stroke-linecap': 'round' }, g); }
    else if (s === 's_di'){ both('rect', { x: x - 7, y: y - 5, width: 14, height: 10, rx: 1.5 }); txt(g, x, y + 2.5, 'DI', { fs: 6, fill: c }); }
    else if (s === 's_multi'){ both('rect', { x: x - 13, y: y - 10, width: 26, height: 20, rx: 3 }); txt(g, x, y + 3.5, 'M' + ((C.multi || {}).pairs || 8), { fs: 8, fill: c, fw: 500 }).setAttribute('style', 'stroke:none'); }
    else if (s === 's_pwr'){ both('rect', { x: x - 8, y: y - 8, width: 16, height: 16, rx: 2 }); txt(g, x, y + 4, '⚡', { fs: 11, fill: c }); }
  };
  // les éléments son gardent leur couleur et n'ont ni adresse ni ID
  var _pd = plDraw; plDraw = function(){ PL.items.forEach(function(it){ if (T[it.t] && T[it.t].son) it.uni = 'S'; else if (it.uni === 'S') it.uni = T[it.t] && T[it.t].mode === 'Gradateur' ? 'G' : (C.defUni || 1); }); _pd(); };
  var _pi = plInspector; plInspector = function(){ _pi(); var it = PL.items[PL.sel]; if (!PL.on || !it || !T[it.t] || !T[it.t].son) return;
    Array.prototype.slice.call(document.querySelectorAll('#ib .pli label')).forEach(function(l){ if (/^(Fixture ID|Adresse|Circuit)/.test(l.textContent)){ var nx = l.nextElementSibling; if (nx && nx.tagName === 'INPUT') nx.remove(); l.remove(); } });
    var ich = $('#ich'); if (ich) ich.textContent = it.lbl || 'SON';
    var ib = $('#ib .ib'); if (ib) Array.prototype.slice.call(ib.querySelectorAll('.ichs')).forEach(function(n){ n.remove(); });
    var lb = Array.prototype.find.call(document.querySelectorAll('#ib .pli label'), function(l){ return /Étiquette/.test(l.textContent); }); if (lb && lb.nextElementSibling) lb.nextElementSibling.placeholder = /s_max|s_sx/.test(it.t) ? 'ex. Mix 1 · chant' : 'ex. guitare jardin';
  };
  var _plLabel = plLabel; plLabel = function(it){ if (it.mix){ var m = D.mixes[it.mix - 1]; return 'Mix ' + it.mix + (m && m.who ? ' · ' + m.who : ''); } return _plLabel(it); };
  var _pi2 = plInspector; plInspector = function(){ _pi2(); var it = PL.items[PL.sel]; if (!PL.on || !it) return;
    var g = $('#ib .pli'); if (!g) return;
    if (window.PAGE_MODE === 'son' && it.t === 'ext'){ // sur la page son : pas de DMX
      Array.prototype.forEach.call(g.querySelectorAll('.sep'), function(sp){ if (/DMX/.test(sp.textContent)) sp.textContent = 'Besoins électriques'; });
      Array.prototype.slice.call(g.querySelectorAll('label')).forEach(function(l){ if (/^(DMX ch|Univers|Adresse départ|Patch)/.test(l.textContent)){ var nx = l.nextElementSibling; if (nx && !/^(LABEL|DIV)$/.test(nx.tagName)) nx.remove(); l.remove(); } }); }
    if (T[it.t] && T[it.t].sym === 's_wedge' && !g.querySelector('.mix-sel')){
      var lb = el('label'); lb.textContent = 'Ligne de retour'; var x = el('select', { 'class': 'mix-sel' });
      opt(x, [''].concat(D.mixes.map(function(m){ return String(m.n); })), it.mix ? String(it.mix) : '');
      Array.prototype.forEach.call(x.options, function(o){ if (o.value){ var m = D.mixes[+o.value - 1]; o.textContent = 'Mix ' + o.value + (m.who ? ' · ' + m.who : '') + (m.spk ? ' (' + m.spk + ')' : ''); } });
      x.onchange = function(){ it.mix = x.value ? +x.value : undefined; plSave(); plDraw(); };
      var et = Array.prototype.find.call(g.querySelectorAll('label'), function(l){ return /Étiquette/.test(l.textContent); });
      var ref = et ? et.nextElementSibling.nextSibling : g.firstChild; g.insertBefore(lb, ref); g.insertBefore(x, ref);
      if (it.mix){ var n = D.mixes.filter(function(m){ return m.n === it.mix; })[0]; }
    }
  };
  // nom du multi posé : d'abord ceux du stock (C.multi.names), puis Multi A, B…
  function multiName0(used){ var N = ((C.multi || {}).names || []).filter(function(n){ return used.indexOf(n) < 0; }); if (N.length) return N[0];
    for (var c = 65; c < 91; c++) if (used.indexOf('Multi ' + String.fromCharCode(c)) < 0) return 'Multi ' + String.fromCharCode(c); return 'Multi'; }
  var _psM = plSave; plSave = function(){ PL.items.forEach(function(it){ if (it.t === 's_multi' && !it.lbl) it.lbl = multiName0(PL.items.filter(function(x){ return x.t === 's_multi' && x !== it; }).map(function(x){ return x.lbl; })); }); return _psM.apply(this, arguments); };
  var addBtn = $('#plAdd'); if (addBtn){ var _add = addBtn.onclick; addBtn.onclick = function(){ var n0 = PL.items.length; _add.apply(this, arguments); if (PL.items.length === n0) return; var it = PL.items[PL.items.length - 1]; if (it && T[it.t] && T[it.t].son){ it.uni = 'S'; it.addr = ''; if (T[it.t].sym === 's_wedge') it.rot = 180; if (it.t === 's_multi' && !it.lbl){ var used = PL.items.filter(function(x){ return x.t === 's_multi' && x !== it; }).map(function(x){ return x.lbl; }); it.lbl = multiName0(used); } plSave(); plDraw(); } }; }
  var _pal = plPalette; plPalette = function(){ _pal(); Array.prototype.forEach.call(document.querySelectorAll('#plType option'), function(o){ o.textContent = o.textContent.replace(' (Infinity dispo)', ''); }); };
  plPalette();

  /* ── 2. input list et retours ── */
  var D = load();
  function blank(){ return { inputs: [], mixes: (C.mixes || []).map(function(m, i){ return { n: i + 1, who: '', spk: '', want: '', out: '' }; }), outs: outsDef() }; }
  // sorties console par défaut (façade, subs) ; les retours y sont ajoutés automatiquement
  function outsDef(){ return (C.outs || [['Façade G / D', 'Main L / R'], ['Subs', 'Matrix 1']]).map(function(o){ return { n: o[0], dest: o[1] }; }); }
  function load(){ try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.inputs) return d; } catch(e){} return blank(); }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(D)); } catch(e){} check(); }
  window.SON = { get: function(){ return D; }, put: function(v){ try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch(e){} } };

  var sec = el('section', { 'class': 'box', id: 'son' });
  var anchor = $('#types') || $('#patch'); anchor.parentNode.insertBefore(sec, anchor);
  el('h2', null, sec, 'Son — input list et retours');
  var wrap = el('div', { style: 'padding:8px 12px' }, sec);
  var bar = el('div', { 'class': 'son-bar' }, wrap);
  var tblBox = el('div', { 'class': 'son-inbox', style: 'overflow-x:auto' }, wrap);
  var warn = el('div', { 'class': 'son-warn' }, wrap);
  el('h3', { 'class': 'son-h' }, wrap, 'Retours');
  var mixBox = el('div', { style: 'overflow-x:auto' }, wrap);
  el('h3', { 'class': 'son-h' }, wrap, 'Sorties console');
  var outBox = el('div', { style: 'overflow-x:auto' }, wrap);
  var nav = $('.nav'); if (nav){ var a = el('a', { href: '#son' }); a.textContent = 'Son'; var pa = nav.querySelector('a[href="#patch"]'); nav.insertBefore(a, pa); }
  el('style', null, document.head).textContent = [
    '.son-bar{display:flex;flex-wrap:wrap;gap:6px;margin-bottom:8px}',
    '.son-bar button{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
    '#son table{border-collapse:collapse;width:100%;font:11px var(--fn,monospace)}',
    '#son th{text-align:left;background:var(--paper-dark);padding:4px 5px;font-weight:500;border-bottom:1px solid var(--rule)}',
    '#son td{padding:2px 3px;border-bottom:1px dotted var(--rule)}',
    '#son td input,#son td select{width:100%;box-sizing:border-box;font:11px var(--fn,monospace);border:1px solid transparent;background:transparent;color:var(--ink);padding:3px 4px}',
    '#son td input:focus,#son td select:focus{border-color:var(--rule);background:var(--paper)}',
    '#son td.n{width:34px;color:var(--gold,#B8860B);font-weight:500;text-align:right;padding-right:6px}',
    '#son td.x button{border:none;background:none;color:var(--ink-light);cursor:pointer}',
    '#son input[type=checkbox]{width:auto}',
    '.son-warn{font:11px var(--fn,monospace);margin:8px 0;color:#1A6B1A}.son-warn.ko{color:#C62828}',
    '@media(max-width:760px){#son table{min-width:520px}#son .son-inbox table{min-width:700px}#son div[style*=overflow]{-webkit-overflow-scrolling:touch;margin-right:-4px}}',
    '.son-h{font:600 11px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px;color:var(--gold,#B8860B)}'
  ].join('\n');

  var SUBS = C.subs || [];   // [micro demandé, remplaçant, micro du stock utilisé] : « SM58 sans grille » à la place d'un SM57
  var MICS = C.mics.concat(C.dis).map(function(m){ return m[0]; }).concat(SUBS.map(function(x){ return x[1]; }));
  var PAIRS = (C.multi || {}).pairs || 8;
  function multis(){ return PL.items.filter(function(it){ return it.t === 's_multi'; }); }
  function multiName(u){ var m = multis().filter(function(x){ return x.uid === u; })[0]; return m ? (m.lbl || 'Multi') : ''; }
  function freePair(u, self){ var used = D.inputs.filter(function(r){ return r !== self && r.mu === u; }).map(function(r){ return +r.pa; }); for (var i = 1; i <= PAIRS; i++) if (used.indexOf(i) < 0) return i; return ''; }
  function freeDL(self){ for (var b = 0; b < C.boxes.length; b++){ var bx = C.boxes[b]; if (/multi/i.test(bx[0])) continue; var used = D.inputs.filter(function(r){ return r !== self && r.sb === bx[0]; }).map(function(r){ return +r['in']; }); for (var i = 1; i <= bx[1]; i++) if (used.indexOf(i) < 0) return [bx[0], i]; } return null; }
  function capOf(sb){ var b = C.boxes.find(function(x){ return x[0] === sb; }); return b ? b[1] : 0; }
  function freeIn(sb, self){ var u = D.inputs.filter(function(r){ return r !== self && r.sb === sb; }).map(function(r){ return +r['in']; }), n = capOf(sb) || 99; for (var i = 1; i <= n; i++) if (u.indexOf(i) < 0) return i; return ''; }
  function inOpts(x, r){ var n = capOf(r.sb), own = {}; D.inputs.forEach(function(o, j){ if (o !== r && o.sb === r.sb && o['in']) own[+o['in']] = (j + 1) + ' ' + (o.src || ''); });
    var h = '<option value="">—</option>'; for (var i = 1; i <= Math.max(n, +r['in'] || 0); i++) h += '<option value="' + i + '"' + (own[i] ? ' disabled' : '') + '>' + i + (own[i] ? ' · ' + esc(own[i]).slice(0, 18) : ' · libre') + '</option>'; x.innerHTML = h; x.value = r['in'] || ''; }
  function pairOpts(x, r){ var own = {}; D.inputs.forEach(function(o, j){ if (o !== r && o.mu === r.mu && o.pa) own[+o.pa] = (j + 1) + ' ' + (o.src || ''); });
    var h = '<option value="">—</option>'; for (var i = 1; i <= Math.max(PAIRS, +r.pa || 0); i++) h += '<option value="' + i + '"' + (own[i] ? ' disabled' : '') + '>' + i + (own[i] ? ' · ' + esc(own[i]).slice(0, 18) : ' · libre') + '</option>'; x.innerHTML = h; x.value = r.pa || ''; }
  function setBox(r, sb){ r.sb = sb; r['in'] = sb ? freeIn(sb, r) : ''; }
  function setMulti(r, u){ if (!u){ delete r.mu; delete r.pa; return; } r.mu = u; r.mun = multiName(u); r.pa = freePair(u, r); if (!r.sb || !r['in'] || /multi/i.test(r.sb)){ var f = freeDL(r); if (f){ r.sb = f[0]; r['in'] = f[1]; } } }
  function opt(sel, vals, cur){ sel.innerHTML = ''; vals.forEach(function(v){ var o = el('option', { value: v }, sel); o.textContent = v || '—'; }); if (cur && vals.indexOf(cur) < 0){ var o2 = el('option', { value: cur }, sel); o2.textContent = cur; } sel.value = cur || ''; }
  function render(){
    tblBox.innerHTML = '';
    var t = el('table', null, tblBox);
    t.innerHTML = '<thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Entrée</th><th>Multi</th><th>Voie</th><th>Remarque</th><th></th></tr></thead>';
    var tb = el('tbody', null, t);
    D.inputs.forEach(function(r, i){
      var tr = el('tr', null, tb);
      el('td', { 'class': 'n' }, tr).textContent = i + 1;
      function inp(k, ph, type){ var td = el('td', null, tr), x = el('input', { type: type || 'text', placeholder: ph || '' }, td); x.value = r[k] == null ? '' : r[k]; x.oninput = function(){ r[k] = type === 'number' ? (x.value === '' ? '' : +x.value) : x.value; save(); }; return x; }
      function sel(k, vals){ var td = el('td', null, tr), x = el('select', null, td); opt(x, vals, r[k]); x.onchange = function(){ r[k] = x.value; if (k === 'mic'){ var d = C.mics.concat(C.dis).find(function(m){ return m[0] === x.value; }); if (d) r.ph = !!d[2]; } save(); render(); }; return x; }
      inp('src', 'ex. Grosse caisse');
      sel('mic', [''].concat(MICS, ['Autre (fourni)']));
      sel('pied', ['', 'Grand', 'Petit', 'Batterie', 'Pince', 'Sans']);
      var td48 = el('td', { style: 'text-align:center' }, tr), cb = el('input', { type: 'checkbox' }, td48); cb.checked = !!r.ph; cb.onchange = function(){ r.ph = cb.checked; save(); };
      var sbx = sel('sb', [''].concat(C.boxes.map(function(b){ return b[0]; }))); sbx.onchange = function(){ setBox(r, sbx.value); save(); render(); };
      var tin = el('td', null, tr), xin = el('select', null, tin); inOpts(xin, r); xin.onchange = function(){ r['in'] = xin.value === '' ? '' : +xin.value; save(); render(); };
      var tdm = el('td', null, tr), sm = el('select', null, tdm), ml = multis();
      sm.innerHTML = '<option value="">—</option>' + ml.map(function(m){ return '<option value="' + esc(m.uid) + '">' + esc(m.lbl || 'Multi') + '</option>'; }).join(''); sm.value = r.mu || ''; if (!ml.length) sm.disabled = true;
      sm.onchange = function(){ setMulti(r, sm.value); save(); render(); };
      var tpa = el('td', null, tr), pa = el('select', null, tpa); pairOpts(pa, r); pa.onchange = function(){ r.pa = pa.value === '' ? '' : +pa.value; save(); render(); }; if (!r.mu) pa.disabled = true;
      inp('note', '');
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button', title: 'Supprimer la ligne' }, tx); bx.textContent = '✕'; bx.onclick = function(){ D.inputs.splice(i, 1); save(); render(); };
    });
    mixBox.innerHTML = '';
    var m = el('table', null, mixBox); m.innerHTML = '<thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Ce qu\'il veut entendre</th><th>Sortie console</th></tr></thead>';
    var mb = el('tbody', null, m);
    D.mixes.forEach(function(x){
      var tr = el('tr', null, mb); el('td', { 'class': 'n' }, tr).textContent = x.n;
      var a = el('input', { placeholder: 'ex. chant lead' }, el('td', null, tr)); a.value = x.who || ''; a.oninput = function(){ x.who = a.value; save(); if (PL.items.some(function(it){ return it.mix === x.n; })) plDraw(); };
      var s = el('select', null, el('td', null, tr)); opt(s, [''].concat(C.wedgeOpts, ['In-ear (IEM)', 'Side fill']), x.spk); s.onchange = function(){ x.spk = s.value; save(); renderOuts(); };
      var wnt = el('input', { placeholder: 'ex. sa voix, un peu de guitare, kick' }, el('td', null, tr)); wnt.value = x.want || ''; wnt.oninput = function(){ x.want = wnt.value; save(); };
      var ou = el('input', { placeholder: 'Aux ' + x.n }, el('td', null, tr)); ou.value = x.out || ''; ou.oninput = function(){ x.out = ou.value; save(); renderOuts(); };
    });
    renderOuts();
    check();
  }
  // sorties : façade, subs, puis une par retour utilisé (sortie console = celle choisie, sinon Aux n)
  function outsAll(){ if (!D.outs) D.outs = outsDef(); return D.outs.map(function(o){ return { n: o.n, dest: o.dest, own: o }; })
      .concat(D.mixes.filter(function(x){ return x.who || x.spk || x.want; }).map(function(x){ return { n: 'Retour ' + x.n + (x.who ? ' · ' + x.who : ''), dest: x.out || 'Aux ' + x.n, spk: x.spk }; })); }
  function renderOuts(){ outBox.innerHTML = ''; var t = el('table', null, outBox); t.innerHTML = '<thead><tr><th>#</th><th>Sortie</th><th>Sortie console</th><th>Enceinte(s)</th><th></th></tr></thead>'; var tb = el('tbody', null, t);
    outsAll().forEach(function(o, i){ var tr = el('tr', null, tb); el('td', { 'class': 'n' }, tr).textContent = i + 1;
      if (o.own){ var a = el('input', null, el('td', null, tr)); a.value = o.n; a.oninput = function(){ o.own.n = a.value; save(); }; var b = el('input', null, el('td', null, tr)); b.value = o.dest || ''; b.oninput = function(){ o.own.dest = b.value; save(); }; el('td', null, tr);
        var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button', title: 'Supprimer la sortie' }, tx); bx.textContent = '✕'; bx.onclick = function(){ D.outs.splice(D.outs.indexOf(o.own), 1); save(); renderOuts(); }; }
      else { el('td', null, tr).textContent = o.n; el('td', null, tr).textContent = o.dest; el('td', null, tr).textContent = o.spk || ''; el('td', null, tr); } });
    var add = el('button', { type: 'button', style: 'margin-top:6px;font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);padding:3px 8px;cursor:pointer' }, outBox, '+ Sortie');
    add.onclick = function(){ D.outs.push({ n: '', dest: '' }); save(); renderOuts(); var ins = outBox.querySelectorAll('tbody tr input'); var last = ins[ins.length - 2]; if (last) last.focus(); }; }
  function check(){
    var used = {}, ko = [], info = [];
    D.inputs.forEach(function(r){ if (!r.mic) return; var sb = SUBS.filter(function(x){ return x[1] === r.mic; })[0], k = sb ? sb[2] : r.mic; used[k] = (used[k] || 0) + 1; });
    Object.keys(used).forEach(function(k){ if (/stéréo/i.test(k)) used[k] = Math.ceil(used[k] / 2); }); // une DI stéréo = 2 entrées
    C.mics.concat(C.dis).forEach(function(m){ if ((used[m[0]] || 0) > m[1]) ko.push(m[0] + ' : ' + used[m[0]] + ' / ' + m[1]); });
    var pg = D.inputs.filter(function(r){ return r.pied === 'Grand'; }).length, pp = D.inputs.filter(function(r){ return r.pied === 'Petit'; }).length, pb = D.inputs.filter(function(r){ return r.pied === 'Batterie'; }).length;
    if (pg > C.stands.g) ko.push('pieds grands : ' + pg + ' / ' + C.stands.g); if (pp > C.stands.p) ko.push('pieds petits : ' + pp + ' / ' + C.stands.p); if (pb > C.stands.b) ko.push('pieds batterie : ' + pb + ' / ' + C.stands.b);
    C.boxes.forEach(function(b){ var n = D.inputs.filter(function(r){ return r.sb === b[0]; }), ins = n.map(function(r){ return +r['in']; }).filter(Boolean);
      if (n.length > b[1]) ko.push(b[0] + ' : ' + n.length + ' entrées pour ' + b[1]);
      var dup = ins.filter(function(v, i){ return ins.indexOf(v) !== i; }); if (dup.length) ko.push(b[0] + ' : entrée ' + dup[0] + ' utilisée deux fois');
      var out = ins.filter(function(v){ return v > b[1]; }); if (out.length) ko.push(b[0] + ' : entrée ' + out[0] + ' inexistante'); });
    var wd = {}; D.mixes.forEach(function(x){ var m = /^(?:(\d+)\s*×\s*)?(\w+)(?:\s*\+\s*(\w+))?/.exec(x.spk || ''); if (!m) return; wd[m[2]] = (wd[m[2]] || 0) + (+m[1] || 1); if (m[3]) wd[m[3]] = (wd[m[3]] || 0) + 1; });
    Object.keys(wd).forEach(function(k){ var st = SC[k.toLowerCase()]; if (st != null && wd[k] > st) ko.push('retours ' + k + ' : ' + wd[k] + ' / ' + st); });
    multis().forEach(function(m){ var rs = D.inputs.filter(function(r){ return r.mu === m.uid; }), ps = rs.map(function(r){ return +r.pa; }).filter(Boolean);
      if (rs.length > PAIRS) ko.push((m.lbl || 'Multi') + ' : ' + rs.length + ' lignes pour ' + PAIRS + ' voies');
      var dp = ps.filter(function(v, i){ return ps.indexOf(v) !== i; }); if (dp.length) ko.push((m.lbl || 'Multi') + ' : voie ' + dp[0] + ' utilisée deux fois');
      if (ps.some(function(v){ return v > PAIRS; })) ko.push((m.lbl || 'Multi') + ' : voie inexistante'); });
    D.inputs.forEach(function(r){ if (r.mu && !multiName(r.mu)) ko.push('« ' + (r.src || 'entrée') + ' » : multi absent du plateau'); });
    if (D.inputs.length > C.console[1]) ko.push(C.console[0] + ' : ' + D.inputs.length + ' entrées pour ' + C.console[1]);
    info.push(D.inputs.length + ' entrée' + (D.inputs.length > 1 ? 's' : '') + ' / ' + C.console[1] + ' (' + C.console[0] + ')');
    info.push(D.inputs.filter(function(r){ return r.ph; }).length + ' en 48 V');
    warn.className = 'son-warn' + (ko.length ? ' ko' : '');
    warn.textContent = (ko.length ? '⚠ ' + ko.join(' · ') + ' — ' : '✓ ') + info.join(' · ');
  }
  // barre d'outils
  function btn(t, f, title){ var b = el('button', { type: 'button', title: title || '' }, bar); b.textContent = t; b.onclick = f; return b; }
  btn('+ Ligne', function(){ var f = freeDL(null) || [C.boxes[0][0], '']; D.inputs.push({ src: '', mic: '', pied: '', ph: false, sb: f[0], 'in': f[1], note: '' }); save(); render(); var ins = tblBox.querySelectorAll('tbody tr:last-child input'); if (ins[0]) ins[0].focus(); });
  /* ── patch de la soirée : laisser un maximum de lignes branchées d'un groupe à l'autre ──
     Une même source avec le même micro (ex. la batterie partagée) garde la même entrée toute la soirée ;
     une nouvelle source prend une entrée que personne n'a encore utilisée (ligne prête en avance, rien à débrancher),
     sinon l'entrée libérée depuis le plus longtemps, jamais celle du groupe d'avant (pas de repatch au changement). */
  function soirKey(){ return window.PL && PL.KEY ? PL.KEY + '-soiree' : null; }
  function lineKey(r){ return String(r.src || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim() + '|' + (r.mic || ''); }
  function optPlan(G){ var slots = []; C.boxes.forEach(function(b){ if (/multi/i.test(b[0])) return; for (var i = 1; i <= b[1]; i++) slots.push(b[0] + '|' + i); });
    var assign = {}, owner = {}, out = [];
    G.forEach(function(g, gi){ var rows = ((g.son && g.son.inputs) || []).map(function(r){ return JSON.parse(JSON.stringify(r)); }), here = {}, seen = {};
      var el2 = rows.filter(function(r){ return !r.mu && !/multi/i.test(r.sb || '') && (r.src || r.mic); });
      el2.forEach(function(r){ var k = lineKey(r); seen[k] = (seen[k] || 0) + 1; r._k = k + '#' + seen[k]; });
      el2.forEach(function(r){ var sl = assign[r._k]; if (sl && !here[sl]){ here[sl] = 1; r._s = sl; } });
      el2.forEach(function(r){ if (r._s) return; var pref = r.sb || '';
        var cand = slots.filter(function(sl){ return !here[sl]; });
        var fresh = cand.filter(function(sl){ return !owner[sl]; }), old = cand.filter(function(sl){ return owner[sl] && owner[sl].last < gi - 1; });
        var pick = function(L){ return L.filter(function(sl){ return sl.split('|')[0] === pref; })[0] || L[0]; };
        var sl = pick(fresh) || (old.sort(function(a, b){ return owner[a].last - owner[b].last; }), pick(old)) || pick(cand); if (!sl) return;
        here[sl] = 1; r._s = sl; });
      el2.forEach(function(r){ if (!r._s) return; assign[r._k] = r._s; owner[r._s] = { k: r._k, last: gi }; var p = r._s.split('|'); r.sb = p[0]; r['in'] = +p[1]; });
      rows.forEach(function(r){ delete r._k; delete r._s; }); out.push(rows); });
    return out; }
  function kept(G){ var n = 0; for (var i = 1; i < G.length; i++){ var a = {}; (G[i - 1] || []).forEach(function(r){ if (r.sb && r['in']) a[r.sb + '|' + r['in']] = lineKey(r); });
      (G[i] || []).forEach(function(r){ if (r.sb && r['in'] && a[r.sb + '|' + r['in']] === lineKey(r)) n++; }); } return n; }
  function repatch(G){ var n = 0; for (var i = 1; i < G.length; i++){ var a = {}; (G[i - 1] || []).forEach(function(r){ if (r.sb && r['in']) a[r.sb + '|' + r['in']] = lineKey(r); });
      (G[i] || []).forEach(function(r){ var k = r.sb + '|' + r['in']; if (r.sb && r['in'] && a[k] && a[k] !== lineKey(r)) n++; }); } return n; }
  function optimize(){ var SK = soirKey(), o = null; try { o = JSON.parse(localStorage.getItem(SK) || 'null'); } catch(e){}
    if (!o || !o.groups || o.groups.length < 2){ alert('Patch de la soirée : il faut une soirée avec au moins deux groupes.'); return; }
    o.groups[o.cur].son = JSON.parse(JSON.stringify(D));
    var before = o.groups.map(function(g){ return (g.son && g.son.inputs) || []; }), after = optPlan(o.groups);
    var k0 = kept(before), k1 = kept(after), r0 = repatch(before), r1 = repatch(after);
    if (JSON.stringify(before) === JSON.stringify(after)){ alert('Le patch de la soirée est déjà optimal : ' + k1 + ' ligne(s) restent branchées d\'un groupe à l\'autre, ' + r1 + ' repatch.'); return; }
    if (!confirm('Patch de la soirée (' + o.groups.length + ' groupes)\n\nLignes qui restent branchées d\'un groupe à l\'autre : ' + k0 + ' → ' + k1 + '\nEntrées à repatcher aux changements : ' + r0 + ' → ' + r1 + '\n\nLes nouvelles sources passent sur des entrées libres (prêtes en avance). Appliquer ?')) return;
    try { sessionStorage.setItem('son-opt-undo', JSON.stringify(o)); } catch(e){}
    o.groups.forEach(function(g, i){ g.son = g.son || { inputs: [], mixes: [] }; g.son.inputs = after[i]; });
    localStorage.setItem(SK, JSON.stringify(o)); D.inputs = after[o.cur]; save(); render(); if (undoB) undoB.hidden = false; }
  var optB = btn('🧩 Patch soirée', optimize, 'Répartit les entrées de toute la soirée : une même source garde sa ligne d\'un groupe à l\'autre, les nouvelles prennent des entrées libres. Un maximum de lignes reste branché, les suivantes sont prêtes en avance.');
  var undoB = btn('↶ Patch d\'avant', function(){ var u = null; try { u = JSON.parse(sessionStorage.getItem('son-opt-undo') || 'null'); } catch(e){} if (!u) return;
    localStorage.setItem(soirKey(), JSON.stringify(u)); D.inputs = (u.groups[u.cur].son || {}).inputs || []; save(); render(); sessionStorage.removeItem('son-opt-undo'); undoB.hidden = true; }, 'Revenir au patch d\'avant l\'optimisation');
  undoB.hidden = !(function(){ try { return sessionStorage.getItem('son-opt-undo'); } catch(e){ return null; } })();
  window.SON_OPT = { plan: optPlan, kept: kept, repatch: repatch };
  function nextIn(sb){ var u = D.inputs.filter(function(r){ return r.sb === sb; }).map(function(r){ return +r['in']; }); for (var i = 1; i < 99; i++) if (u.indexOf(i) < 0) return i; return ''; }
  btn('Modèle groupe rock', function(){ if (D.inputs.length) return; D.inputs = C.template.map(function(r, i){ return { src: r[0], mic: r[1], pied: r[2], ph: !!r[3], sb: C.boxes[0][0], 'in': i + 1, note: '' }; }); save(); render(); }, 'Remplit une input list type (seulement si la liste est vide)');
  // modèles d'instruments : ajoutent leurs lignes à l'input list (micros de la salle quand ils existent)
  var PRESETS = [
    ['Batterie 4 micros', [['Grosse caisse', 'Shure Beta 52', 'Batterie'], ['Caisse claire', 'Shure SM57', 'Petit'], ['OH jardin', 'Audio-Technica AE3000', 'Grand', 1], ['OH cour', 'Audio-Technica AE3000', 'Grand', 1]]],
    ['Batterie 5 micros', [['Grosse caisse', 'Shure Beta 52', 'Batterie'], ['Caisse claire', 'Shure SM57', 'Petit'], ['Tom basse', 'Sennheiser E604', 'Pince'], ['OH jardin', 'Audio-Technica AE3000', 'Grand', 1], ['OH cour', 'Audio-Technica AE3000', 'Grand', 1]]],
    ['Batterie 7 micros', [['Grosse caisse', 'Shure Beta 52', 'Batterie'], ['Caisse claire', 'Shure SM57', 'Petit'], ['Charleston', 'Shure SM81', 'Petit', 1], ['Tom', 'Sennheiser E604', 'Pince'], ['Tom basse', 'Sennheiser E604', 'Pince'], ['OH jardin', 'Audio-Technica AE3000', 'Grand', 1], ['OH cour', 'Audio-Technica AE3000', 'Grand', 1]]],
    ['Basse (DI + ampli)', [['Basse DI', 'DI Radial J48 mono', 'Sans', 1], ['Basse ampli', 'Sennheiser E906', 'Petit']]],
    ['Guitare électrique', [['Guitare', 'Sennheiser E906', 'Petit']]],
    ['Guitare acoustique', [['Guitare acoustique', 'DI Radial J48 mono', 'Sans', 1]]],
    ['Claviers stéréo', [['Clavier G', 'DI Radial J48 stéréo', 'Sans', 1], ['Clavier D', 'DI Radial J48 stéréo', 'Sans', 1]]],
    ['DJ / platines', [['DJ G', 'DI Radial ProD2 stéréo', 'Sans'], ['DJ D', 'DI Radial ProD2 stéréo', 'Sans']]],
    ['Ordinateur / pistes', [['Pistes G', 'DI Radial ProD2 stéréo', 'Sans'], ['Pistes D', 'DI Radial ProD2 stéréo', 'Sans']]],
    ['Voix', [['Chant', 'Shure SM58', 'Grand']]],
    ['Voix (chœur)', [['Chœur', 'Shure SM58', 'Grand']]]
  ].concat(C.presets || []);
  var ps = el('select', { title: 'Ajouter les lignes d\'un instrument à l\'input list', style: 'font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 4px' }, bar);
  ps.innerHTML = '<option value="">+ Instrument…</option>' + PRESETS.map(function(p, i){ return '<option value="' + i + '">' + esc(p[0]) + '</option>'; }).join('');
  ps.onchange = function(){ var p = PRESETS[+ps.value]; ps.value = ''; if (!p) return;
    p[1].forEach(function(q){ var f = freeDL(null) || [C.boxes[0][0], ''], has = MICS.indexOf(q[1]) >= 0; D.inputs.push({ src: q[0], mic: has ? q[1] : '', pied: q[2] || '', ph: !!q[3], sb: f[0], 'in': f[1], note: has ? '' : q[1] }); });
    save(); render(); if (window.toast) window.toast('« ' + p[0] + ' » : ' + p[1].length + ' ligne' + (p[1].length > 1 ? 's' : '') + ' ajoutée' + (p[1].length > 1 ? 's' : '') + '.'); };
  var COLS = ['n', 'source', 'micro_di', 'pied', 'phantom_48v', 'stage_box', 'entree', 'multi', 'paire', 'remarque'];
  btn('⬇ CSV', function(){ var L = [csvLine(COLS)].concat(D.inputs.map(function(r, i){ return csvLine([i + 1, r.src, r.mic, r.pied, r.ph ? 'oui' : '', r.sb, r['in'], r.mu ? multiName(r.mu) : '', r.mu ? r.pa : '', r.note]); }), ['', csvLine(['ligne_retour', 'pour', 'enceinte', 'contenu', 'sortie'])], D.mixes.map(function(x){ return csvLine([x.n, x.who, x.spk, x.want || '', x.out || '']); }));
    csvDownload((C.file || 'input_list') + '.csv', L); }, 'Input list + retours en CSV');
  var fi = el('input', { type: 'file', accept: '.csv,text/csv', style: 'display:none' }, document.body);
  btn('⬆ CSV', function(){ fi.click(); }, 'Charger une input list (colonnes source, micro_di, pied, phantom_48v, stage_box, entree, remarque)');
  fi.onchange = function(){ var f = fi.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function(){
    var rows = csvParse(rd.result).filter(function(r){ return r.length > 1 && (r[0] || '')[0] !== '#'; }); var h = rows[0].map(function(x){ return x.trim().toLowerCase(); });
    var ix = {}; COLS.forEach(function(c){ ix[c] = h.indexOf(c); }); if (ix.source < 0) ix.source = h.findIndex(function(x){ return /source|instrument/.test(x); });
    if (ix.source < 0) return;
    var out = [], mix = false;
    rows.slice(1).forEach(function(r){ if (/^ligne_retour/i.test(r[0] || '')){ mix = true; return; } if (mix){ var m = D.mixes.find(function(x){ return String(x.n) === String(r[0]); }); if (m){ m.who = r[1] || ''; m.spk = r[2] || ''; m.want = r[3] || ''; m.out = r[4] || ''; } return; }
      function g(c){ return ix[c] >= 0 ? (r[ix[c]] || '').trim() : ''; } if (!g('source') && !g('micro_di')) return;
      var o = { src: g('source'), mic: g('micro_di'), pied: g('pied'), ph: /^(oui|x|1|yes|48)/i.test(g('phantom_48v')), sb: g('stage_box'), 'in': g('entree') ? +g('entree') : '', note: g('remarque') }; var mm = multis().filter(function(m){ return (m.lbl || '').toLowerCase() === g('multi').toLowerCase(); })[0]; if (mm){ o.mu = mm.uid; o.pa = +g('paire') || ''; } out.push(o); });
    D.inputs = out; save(); render(); }; rd.readAsText(f, 'utf-8'); fi.value = ''; };
  btn('Vider', function(){ D = blank(); save(); render(); });
  render();


  /* ── 3. micros de l'input list sur le plan ── */
  var ML = null, VB = svgs.sol.viewBox.baseVal;
  function park(i, n){ var w = VB.width - 120; return { x: Math.round(VB.x + 60 + (n > 1 ? w * i / (n - 1) : w / 2)), y: Math.round(VB.y + VB.height - 40) }; }
  function svgPt2(ev){ var pt = svgs.sol.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svgs.sol.getScreenCTM().inverse()); }
  function drawMics(){
    if (ML) ML.remove(); if (!PL.on) return;
    ML = e('g', { id: 'mic-layer' }, svgs.sol);
    var ml0 = multis(), cl = e('g', { 'class': 'mic-cables', 'pointer-events': 'none' }, ML);
    D.inputs.forEach(function(r){ if (r.x == null || !r.mu) return; var m = ml0.filter(function(x){ return x.uid === r.mu; })[0]; if (m) e('line', { x1: r.x, y1: r.y, x2: m.x, y2: m.y, stroke: '#00695C', 'stroke-width': .8, 'stroke-dasharray': '3 2', opacity: .6 }, cl); });
    if (C.rack) ml0.forEach(function(m){ e('line', { x1: m.x, y1: m.y, x2: C.rack.x + C.rack.w / 2, y2: C.rack.y + C.rack.h, stroke: '#00695C', 'stroke-width': 1.4, opacity: .35 }, cl); });
    var free = D.inputs.filter(function(r){ return r.x == null; }), fi = 0;
    D.inputs.forEach(function(r, i){
      var pos = r.x != null ? { x: r.x, y: r.y } : park(fi++, free.length), placed = r.x != null;
      var g = e('g', { 'class': 'mic' + (placed ? '' : ' mic-park'), transform: 'translate(' + pos.x + ' ' + pos.y + ')' }, ML);
      e('circle', { cx: 0, cy: 0, r: 18, fill: 'transparent' }, g);
      if (MSI === i) e('circle', { cx: 0, cy: 0, r: 13, fill: 'none', stroke: '#FF8F00', 'stroke-width': 2.5 }, g);
      e('circle', { cx: 0, cy: 0, r: 9, fill: placed ? '#00695C' : 'none', stroke: '#00695C', 'stroke-width': 1.4, 'stroke-dasharray': placed ? '' : '3 2' }, g);
      txt(g, 0, 3.5, String(i + 1), { fs: 9, fill: placed ? '#fff' : '#00695C', fw: 500 }).setAttribute('style', 'stroke:none');
      var lb = txt(g, 0, 20, (r.src || '').slice(0, 16), { fs: 8, fill: '#004D40' }); lb.setAttribute('class', 'mic-lbl');
      var t = document.createElementNS('http://www.w3.org/2000/svg', 'title'); t.textContent = (i + 1) + ' · ' + (r.src || '') + (r.mic ? ' · ' + r.mic : '') + (r.sb ? ' · ' + r.sb + ' ' + (r['in'] || '') : ''); g.appendChild(t);
      g.addEventListener('pointerdown', function(ev){
        ev.stopPropagation(); ev.preventDefault(); var p0 = svgPt2(ev), ox = pos.x, oy = pos.y, moved = false;
        function mv(e2){ var p = svgPt2(e2); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 3) return; moved = true; r.x = Math.round(ox + p.x - p0.x); r.y = Math.round(oy + p.y - p0.y); g.setAttribute('transform', 'translate(' + r.x + ' ' + r.y + ')'); }
        function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); if (moved){ save(); drawMics(); if (MSI === i) micInspector(i); } else { flash(i); micInspector(i); } }
        window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
      });
      g.addEventListener('click', function(ev){ ev.stopPropagation(); });
      g.addEventListener('dblclick', function(ev){ ev.stopPropagation(); delete r.x; delete r.y; save(); drawMics(); });
    });
  }
  var MSI = -1;
  function micInspector(i){
    var r = D.inputs[i]; if (!r){ MSI = -1; return; }
    if (PL.sel >= 0 || PL.msel.length){ PL.sel = -1; PL.msel = []; plDraw(); }
    MSI = i; drawMics();
    var ib = $('#ib'), ich = $('#ich'); $('#inspector').classList.add('active'); if (ich) ich.textContent = 'ENTRÉE ' + (i + 1);
    ib.innerHTML = ''; var box = el('div', { 'class': 'ib' }, ib);
    var pv = el('div', { 'class': 'ipreview', style: 'background:' + UC.S.b + ';border-color:' + UC.S.c + ';color:' + UC.S.t }, box); pv.textContent = (i + 1) + ' · ' + (r.src || 'entrée');
    var g = el('div', { 'class': 'pli' }, box);
    function lab(t){ el('label', null, g).textContent = t; }
    function inp(t, k, type){ lab(t); var x = el('input', { type: type || 'text' }, g); x.value = r[k] == null ? '' : r[k]; x.oninput = function(){ r[k] = type === 'number' ? (x.value === '' ? '' : +x.value) : x.value; save(); render(); if (k === 'src') pv.textContent = (i + 1) + ' · ' + (r.src || 'entrée'); }; return x; }
    function sel(t, k, vals){ lab(t); var x = el('select', null, g); opt(x, vals, r[k]); x.onchange = function(){ r[k] = x.value; if (k === 'mic'){ var d = C.mics.concat(C.dis).find(function(m){ return m[0] === x.value; }); if (d) r.ph = !!d[2]; } save(); render(); micInspector(i); }; }
    inp('Source', 'src');
    sel('Micro / DI', 'mic', [''].concat(MICS, ['Autre (fourni)']));
    sel('Pied', 'pied', ['', 'Grand', 'Petit', 'Batterie', 'Pince', 'Sans']);
    lab('48 V'); var cb = el('input', { type: 'checkbox', style: 'width:auto;justify-self:start' }, g); cb.checked = !!r.ph; cb.onchange = function(){ r.ph = cb.checked; save(); render(); };
    lab('Stage box'); var isb = el('select', null, g); opt(isb, [''].concat(C.boxes.map(function(b){ return b[0]; })), r.sb); isb.onchange = function(){ setBox(r, isb.value); save(); render(); micInspector(i); };
    lab('Entrée'); var iin = el('select', null, g); inOpts(iin, r); iin.onchange = function(){ r['in'] = iin.value === '' ? '' : +iin.value; save(); render(); micInspector(i); };
    lab('Multi'); var xm = el('select', null, g); var ml = multis(); xm.innerHTML = '<option value="">— (direct au rack)</option>' + ml.map(function(m){ return '<option value="' + esc(m.uid) + '">' + esc(m.lbl || 'Multi') + '</option>'; }).join(''); xm.value = r.mu || '';
    xm.onchange = function(){ setMulti(r, xm.value); save(); render(); micInspector(i); };
    if (r.mu){ lab('Voie'); var ipa = el('select', null, g); pairOpts(ipa, r); ipa.onchange = function(){ r.pa = ipa.value === '' ? '' : +ipa.value; save(); render(); micInspector(i); }; }
    inp('Remarque', 'note');
    var bt = el('div', { 'class': 'plbtns' }, box);
    var b1 = el('button', { type: 'button' }, bt); b1.textContent = r.x != null ? 'Remettre en attente' : 'Placer au centre';
    b1.onclick = function(){ if (r.x != null){ delete r.x; delete r.y; } else { r.x = Math.round(VB.x + VB.width / 2); r.y = Math.round(VB.y + VB.height / 2); } save(); micInspector(i); };
    var b2 = el('button', { type: 'button' }, bt); b2.textContent = 'Supprimer l\'entrée';
    b2.onclick = function(){ D.inputs.splice(i, 1); MSI = -1; save(); render(); ib.innerHTML = ''; if (ich) ich.textContent = '—'; };
    var dn = el('div', { 'class': 'plbtns' }, box);
    [['◀ Entrée préc.', -1], ['Entrée suiv. ▶', 1]].forEach(function(x){ var b = el('button', { type: 'button' }, dn); b.textContent = x[0]; b.onclick = function(){ var n = (i + x[1] + D.inputs.length) % D.inputs.length; micInspector(n); flash(n); }; });
  }
  svgs.sol.addEventListener('click', function(){ if (MSI >= 0){ MSI = -1; drawMics(); } });
  // flèches / [ ] et boutons ◀ ▶ de l'inspecteur : micro précédent / suivant
  function micStep(d){ if (!D.inputs.length) return; var n = (MSI + d + D.inputs.length) % D.inputs.length; micInspector(n); flash(n); }
  document.addEventListener('keydown', function(ev){
    if (MSI < 0 || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName) || ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (ev.key === 'ArrowLeft' || ev.key === '['){ ev.preventDefault(); ev.stopImmediatePropagation(); micStep(-1); }
    else if (ev.key === 'ArrowRight' || ev.key === ']'){ ev.preventDefault(); ev.stopImmediatePropagation(); micStep(1); }
    else if (ev.key === 'Escape'){ MSI = -1; drawMics(); }
  }, true);
  ['fxPrev', 'fxNext'].forEach(function(id, k){ var b = document.getElementById(id); if (b) b.addEventListener('click', function(ev){ if (MSI < 0) return; ev.stopImmediatePropagation(); ev.preventDefault(); micStep(k ? 1 : -1); }, true); });
  var _pdM = plDraw; plDraw = function(){ if (PL.sel >= 0 && MSI >= 0){ MSI = -1; } _pdM(); };
  function flash(i){ var tr = tblBox.querySelectorAll('tbody tr')[i]; if (!tr) return; tr.classList.add('son-hl'); setTimeout(function(){ tr.classList.remove('son-hl'); }, 1600); }
  el('style', null, document.head).textContent = '#mic-layer .mic{cursor:grab;touch-action:none}#mic-layer .mic-lbl{paint-order:stroke;stroke:var(--paper);stroke-width:2.6px}#son tr.son-hl td{background:rgba(0,105,92,.15)}';
  var _msig = ''; var _pd3 = plDraw; plDraw = function(){ _pd3(); drawMics(); var sg = multis().map(function(m){ return m.uid + m.lbl; }).join(); if (sg !== _msig){ _msig = sg; D.inputs.forEach(function(r){ if (r.mu){ var n = multiName(r.mu); if (n) r.mun = n; } }); render(); } };
  var _save0 = save; save = function(){ _save0(); drawMics(); };
  drawMics();
  // changement de groupe sans recharger la page
  window.SON.reload = function(){ D = load(); MSI = -1; render(); check(); drawMics(); };


  /* ── 4. RAPIDE AU DOIGT : palette, entrées en un geste, modèles, placement auto ── */
  // valeurs par défaut d'après le nom de la source
  var GUESS = [
    [/grosse caisse|kick|\bgc\b/i, 'Shure Beta 52', 'Batterie', 0], [/caisse claire|snare|\bcc\b/i, 'Shure SM57', 'Petit', 0],
    [/charley|charleston|hi.?hat|\bhh\b/i, 'Shure SM81', 'Petit', 1], [/tom/i, 'Sennheiser E604', 'Pince', 0],
    [/\boh\b|overhead/i, 'Audio-Technica AE3000', 'Grand', 1], [/contrebasse/i, 'Audio-Technica ATM350', 'Pince', 1],
    [/basse|bass/i, 'DI Radial J48 mono', 'Sans', 1], [/guitare acoustique|acoustique|folk/i, 'DI Radial J48 mono', 'Sans', 1],
    [/guitare|gtr|gratte/i, 'Sennheiser E906', 'Petit', 0], [/clavier|piano|synth|keys|orgue/i, 'DI Radial J48 stéréo', 'Sans', 1],
    [/dj|djm|platine/i, 'DI Radial ProD2 stéréo', 'Sans', 0], [/ordi|laptop|\bpc\b|playback|sampler/i, 'DI Radial J48 stéréo', 'Sans', 1],
    [/violon|alto|violoncelle|fl[uû]te|sax|trompette|trombone|cuivre|clarinette/i, 'Audio-Technica ATM350', 'Pince', 1],
    [/cajon|percu|conga|bongo/i, 'Shure Beta 91A', 'Sans', 1], [/chant|voix|vocal|ch(œ|oe)ur|lead|mc\b/i, 'Shure SM58', 'Grand', 0]];
  function gFor(src){ src = src || ''; var v = /^(chant|ch(œ|oe)ur|voix|vocal|lead)/i.test(src); return GUESS.filter(function(x){ return v ? /chant/.test(x[0].source) : x[0].test(src); })[0]; }
  function guess(r){ if (r.mic) return; var g = gFor(r.src); if (!g) return; r.mic = g[1]; r.pied = r.pied || g[2]; r.ph = r.ph || !!g[3]; }
  function addInput(src){ var f = freeDL(null) || [C.boxes[0][0], '']; var r = { src: src || '', mic: '', pied: '', ph: false, sb: f[0], 'in': f[1], note: '' }; guess(r); D.inputs.push(r); autoPlace([r]); save(); render(); return r; }
  // placement automatique des micros près de leur instrument
  var ANCH = [[/grosse caisse|kick|caisse claire|snare|charley|charleston|hi.?hat|\btom|\boh\b|overhead/i, 's_drum', 38], [/basse|bass/i, 's_bass', 34], [/guitare|gtr/i, 's_gtr', 34], [/clavier|piano|synth|keys/i, 's_keys', 40], [/dj|djm|platine/i, 's_dj', 45]];
  function autoPlace(rows){
    var cx = VB.x + VB.width / 2, front = (window.STAGE_GEOM && STAGE_GEOM.front - 40) || VB.y + VB.height * .66, k = 0;
    (rows || D.inputs).forEach(function(r){ if (r.x != null) return;
      var voc = /^(chant|ch(œ|oe)ur|voix|vocal|lead)/i.test(r.src || '');
      // voix au nom d'un musicien posé (« Chœur basse (David) ») : micro devant lui
      var nmm = /\(([^)]+)\)\s*$/.exec(r.src || ''), mu = nmm && PL.items.filter(function(i){ return i.t === 'mus' && (i.lbl || '').toLowerCase() === nmm[1].toLowerCase(); })[0];
      if (voc && mu){ var Kk = (typeof PPM !== 'undefined' ? PPM : 100) / 100; r.x = Math.round(mu.x); r.y = Math.round(mu.y + 19 * Kk); return; }
      if (voc){ var who = ANCH.filter(function(x){ return x[1] !== 's_drum' && x[0].test((r.src || '').replace(/^\S+\s*/, '')); })[0], wi = who && PL.items.filter(function(i){ return i.t === who[1]; })[0];
        if (!wi && /batt/i.test(r.src || '')) wi = PL.items.filter(function(i){ return i.t === 's_drum'; })[0];
        if (wi){ r.x = Math.round(wi.x); r.y = Math.round(wi.t === 's_drum' ? wi.y + 55 : wi.t === 's_keys' ? wi.y - 28 : Math.max(wi.y + 70, front - 20)); return; } }
      var a = voc ? null : ANCH.filter(function(x){ return x[0].test(r.src || ''); })[0], it = a && PL.items.filter(function(i){ return i.t === a[1]; })[0];
      if (it){ var n = D.inputs.filter(function(q){ return q !== r && q.x != null && Math.hypot(q.x - it.x, q.y - it.y) < a[2] + 30; }).length, an = -Math.PI / 2 + n * 0.9;
        r.x = Math.round(it.x + Math.cos(an) * a[2]); r.y = Math.round(it.y + Math.sin(an) * a[2]); }
      else if (/chant|voix|vocal|ch(œ|oe)ur|lead/i.test(r.src || '')){ var v = D.inputs.filter(function(q){ return q !== r && q.x != null && /chant|voix|vocal|ch(œ|oe)ur|lead/i.test(q.src || ''); }).length; r.x = Math.round(cx + (v % 2 ? 1 : -1) * Math.ceil(v / 2) * 140); r.y = Math.round(front); }
      else { r.x = Math.round(cx - 200 + (k % 5) * 100); r.y = Math.round(front - 90 - Math.floor(k / 5) * 60); k++; } });
  }
  // palette : toucher un élément puis toucher le plan
  var ARMED = null, pal = el('div', { 'class': 'son-pal' });
  var pa = $('.plot-area'); pa.insertBefore(pal, $('#pltools'));
  function palAfterSoiree(){ var sob = $('#soiree'); if (sob && sob.parentNode === pa) pa.insertBefore(pal, sob.nextSibling); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', palAfterSoiree); else setTimeout(palAfterSoiree, 0);
  [['s_max12', 'Retour'], ['s_sx300', 'SX300'], ['s_drum', 'Batterie'], ['s_bass', 'Ampli basse'], ['s_gtr', 'Ampli guit.'], ['s_keys', 'Clavier'], ['s_dj', 'DJ'], ['s_riser', 'Pratos'], ['s_multi', 'Multi'], ['s_pwr', '16 A'], ['ext', 'Source']].forEach(function(p){
    var b = el('button', { type: 'button', 'data-t': p[0] }, pal); b.textContent = p[1];
    b.onclick = function(){ ARMED = ARMED === p[0] ? null : p[0]; pal.querySelectorAll('button').forEach(function(x){ x.classList.toggle('on', x.getAttribute('data-t') === ARMED); }); document.body.classList.toggle('armed', !!ARMED); }; });
  var mic = el('button', { type: 'button', 'class': 'mic-b' }, pal); mic.textContent = '+ Micro'; mic.onclick = function(){ qs.classList.toggle('open'); };
  var qs = el('div', { 'class': 'son-qs' }, pal);
  ['Grosse caisse', 'Caisse claire', 'Charleston', 'Tom', 'Tom basse', 'OH jardin', 'OH cour', 'Basse', 'Guitare', 'Guitare acoustique', 'Clavier L', 'Clavier R', 'Chant lead', 'Chœur', 'Violon', 'Sax', 'Cajon', 'DJ L', 'DJ R', 'Ordi L', 'Ordi R', 'Autre…'].forEach(function(n){
    var b = el('button', { type: 'button' }, qs); b.textContent = n;
    b.onclick = function(){ var r = addInput(n === 'Autre…' ? '' : n); var i = D.inputs.indexOf(r); micInspector(i); if (n === 'Autre…'){ var f = $('#ib input'); if (f) f.focus(); } }; });
  svgs.sol.addEventListener('pointerdown', function(ev){
    if (!ARMED || !PL.on) return; ev.stopPropagation(); ev.preventDefault();
    var p = svgPt2(ev), t = ARMED, sel = $('#plType'); if (sel){ if (!Array.prototype.some.call(sel.options, function(o){ return o.value === t; })){ var o = el('option', { value: t }, sel); o.textContent = T[t].n; } sel.value = t; }
    $('#plAdd').click(); var it = PL.items[PL.items.length - 1]; it.x = Math.round(p.x); it.y = Math.round(p.y); PL.sel = PL.items.length - 1; PL.msel = []; plSave(); plDraw();
    ARMED = null; pal.querySelectorAll('button').forEach(function(x){ x.classList.remove('on'); }); document.body.classList.remove('armed');
  }, true);
  // modèles de plateau complets (plateau + input list + retours)
  if (C.templates){
    var ts = el('select', { 'class': 'son-tpl' }, pal); ts.innerHTML = '<option value="">Modèle…</option>' + Object.keys(C.templates).map(function(k){ return '<option>' + esc(k) + '</option>'; }).join('');
    ts.onchange = function(){ var k = ts.value; ts.value = ''; if (!k) return;
      function apply(){ var tp = JSON.parse(JSON.stringify(C.templates[k])), map = {};
        var keep = PL.items.filter(function(it){ return it.perm; });
        tp.items.forEach(function(it){ var u = 'u' + Math.random().toString(36).slice(2, 9); if (it.uid) map[it.uid] = u; it.uid = u; });
        tp.inputs.forEach(function(r){ if (r.mu) r.mu = map[r.mu] || undefined; });
        PL.items = keep.concat(tp.items.filter(function(it){ return !keep.some(function(p){ return p.t === it.t && Math.hypot(p.x - it.x, p.y - it.y) < 30; }); }));
        D.inputs = tp.inputs; D.mixes = tp.mixes; PL.sel = -1; plSave(); plDraw(); save(); render(); }
      if (!D.inputs.length && !PL.items.some(function(it){ return !it.perm; })) apply();
      else { var t = document.createElement('div'); t.className = 'x-toast'; t.innerHTML = 'Remplacer le plateau et l\'input list par « ' + esc(k) + ' » ?'; var y = el('button', { 'class': 'go' }, t); y.textContent = 'Remplacer'; y.onclick = function(){ apply(); t.remove(); }; var n2 = el('button', null, t); n2.textContent = 'Annuler'; n2.onclick = function(){ t.remove(); }; document.body.appendChild(t); } };
  }
  // ── import d'une fiche technique / rider collée en texte ──
  var EN = [[/lead ?vo|main ?vo|chant ?lead|chant principal|\blead\b/i, 'Chant lead'], [/\bbv\b|backing|ch(œ|oe)ur|back ?vo/i, 'Chœur'], [/vox|vocal|voix|chant|\bmc\b/i, 'Chant'], [/kick|bd\b|bass ?drum|\bgc\b|grosse caisse/i, 'Grosse caisse'], [/snare|\bsd\b|caisse claire|\bcc\b/i, 'Caisse claire'], [/hi.?hat|\bhh\b|charley|charleston/i, 'Charleston'],
    [/floor ?tom|tom ?basse|\bft\b|tom ?3/i, 'Tom basse'], [/rack ?tom|\btom\b/i, 'Tom'], [/\boh\b.*\b(l|left|jar\w*|g|gauche)\b|overhead.*\b(l|left|jar\w*|gauche)\b/i, 'OH jardin'], [/\boh\b.*\b(r|right|cour|d|droite)\b|overhead.*\b(r|right)\b/i, 'OH cour'], [/\boh\b|overhead/i, 'OH'],
    [/contrebasse|double ?bass|upright/i, 'Contrebasse'], [/\bbass|basse/i, 'Basse'], [/acoustic|acoustique|folk/i, 'Guitare acoustique'], [/guitar|guitare|\bgtr\b|gratte/i, 'Guitare'],
    [/keys?\b|key ?board|clavier|piano|synth|rhodes|organ|orgue|nord/i, 'Clavier'], [/\bdj\b|djm|cdj|platine|turntable/i, 'DJ'], [/laptop|\bpb\b|play ?back|track|ordi|sampler|spd/i, 'Ordi'],
    [/violin|violon/i, 'Violon'], [/cello|violoncelle/i, 'Violoncelle'], [/sax/i, 'Sax'], [/trumpet|trompette/i, 'Trompette'], [/trombone/i, 'Trombone'], [/flute|flûte/i, 'Flûte'], [/accord[ée]on/i, 'Accordéon'], [/cajon/i, 'Cajon'], [/conga|bongo|percu/i, 'Percussions'],
[/talk ?back|spare|réserve/i, '']];
  var MICRE = /\b(sm ?5[78]|beta ?(52|56|57|58|91a?|98)|e ?6\d\d|e ?9\d\d|md ?421|md ?441|c ?414|km ?18\d|sm ?81|sm ?94|ae ?3000|atm ?350|m ?88|d ?112|d ?6|i ?5|di(\b| ?box| ?stéréo| ?stereo| ?mono)|j48|prod2|ksm\w*|neumann \w+|akg \w+|audix \w+)\b/i;
  var STANDRE = /\b(grand|petit|court|long|tall|short|boom|perche|pince|clip|sans|none)\b/i;
  function riderParse(txt){
    var ins = [], wedges = 0, seen = {}, mus = [], pwr = 0, mixc = [], mode = 'in';
    String(txt || '').split(/\r?\n/).forEach(function(l){ var raw = l.trim(); if (!raw) return;
      // titres de partie : « PATCH OUT », « Retours », « Ligne retour / musicien » → les lignes numérotées qui suivent sont des retours
      if (raw.length < 40 && /^(patch\s*out|retours?(\s+(musiciens?|scène))?|monitors?|monitoring|ligne\s+retour\b.*|sorties?|outputs?|mix\s+retours?)\s*:?$/i.test(raw.replace(/\s{2,}.*/, ''))){ mode = 'out'; return; }
      if (raw.length < 40 && /^(patch(\s*in)?|input\s*list|inputs?|entrées|liste des entrées)\s*:?$/i.test(raw.replace(/\s{2,}.*/, ''))){ mode = 'in'; return; }
      if (mode === 'out'){ var mo = /^\s*(\d{1,2})\s*[\.\)\-–:|\t ]\s*(.{2,80})$/.exec(raw); if (mo){ var wt = mo[2].replace(/\s{2,}/g, ' ').trim(); mixc.push({ n: +mo[1], who: wt.slice(0, 40), want: '' }); wedges = Math.max(wedges, +mo[1]); return; } }
      // « - Prénom : Chant lead + Guitare 2 (ampli…) » : un musicien et ses instruments
      var mm = /^[-–•*]\s*([^:]{2,40}?)\s*:\s*(.+)$/.exec(raw);
      // « Sandrine au clavier et au chant », « Maxime à la batterie » (pas le sondier : « Seb au son »)
      var ma = /^[+\-–•*]?\s*([A-ZÀ-Ý][\wà-ÿ'’-]{1,20}(?: [A-ZÀ-Ý][\wà-ÿ'’-]{1,20})?)\s+(?:au|à la|à l['’]|aux|on|:)\s*(.+)$/.exec(raw);
      if (!mm && ma && !musIns(ma[1]) && !/\b(son|sondier|régie|lumière|technique)\b/i.test(ma[2]) && ma[2].length < 60){ var it3 = musIns(ma[2]); if (it3){ mus.push([ma[1], it3, false]); return; } }
      if (mm && !musIns(mm[1])){ var it2 = musIns(mm[2]); if (it2){ mus.push([mm[1].replace(/\s*[«"“][^»"”]*[»"”]\s*/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 24), it2, /simulat|modél|kemper|helix|quad ?cortex|axe ?fx/i.test(mm[2])]); return; } }
      var pw = raw.match(/\b16 ?a\b/gi); if (pw && raw.replace(/\b16 ?a\b/gi, '').trim().length < 3){ pwr += pw.length; return; }
      // « Retour 2 (guitare) : sa voix + guitare », « Mix 1 : chant lead, kick » : contenu d'un retour
      var mc = /^(?:retours?|wedges?|mix|monitors?|ears?|iem|in[- ]?ears?)\s*(?:n°|#)?\s*(\d{1,2})\s*(?:\(([^)]{1,40})\))?\s*[:\-–]\s*(.{2,140})$/i.exec(raw);
      if (mc){ mixc.push({ n: +mc[1], who: (mc[2] || '').trim(), want: mc[3].trim() }); wedges = Math.max(wedges, +mc[1]); return; }
      var w = /(\d+)\s*[x×]?\s*(retours?|wedges?|monitors?|mix(es)?\s*retour|ears?|iem)/i.exec(raw) || /(retours?|wedges?|monitors?)\s*[:x×]?\s*(\d+)/i.exec(raw);
      if (w && !/^\s*(\d+)\s*[\.\)\-–:|\t]/.test(raw)){ wedges = Math.max(wedges, +(w[1] && /^\d+$/.test(w[1]) ? w[1] : w[2])); return; }
      var m = /^\s*(?:ch\.?|in(?:put)?|n°|#)?\s*(\d{1,2})\s*[\.\)\-–:|\t ]\s*(.+)$/i.exec(raw); if (!m) return;   // une entrée = une ligne numérotée
      var rest = m[2]; if (/^[x×]\s/i.test(rest)) return;   // « 3 x Pieds de micro » : une quantité, pas une entrée
      if (/\b\d{1,2}\s*[:'’]\s*\d{2}\b/.test(rest) && !MICRE.test(rest) && !EN.some(function(x){ return x[0].test(rest); })) return;   // « 2. Titre 4:10 » : un morceau de setlist
      var cols0 = rest; if (!EN.some(function(x){ return x[0].test(cols0); }) && !MICRE.test(cols0) && /\b(façade|table|pieds?|câbles?|musicien\w*|multipaire|retours?|console|loge|catering|repas|entrées)\b/i.test(cols0)) return;
      var cols = rest.split(/\t|\s+[-–|;]\s+|;|\|| {2,}/).map(function(c){ return c.trim(); }).filter(Boolean), src = cols[0] || rest;
      var tr = EN.filter(function(x){ return x[0].test(src); })[0], name = tr ? tr[1] : src.replace(new RegExp(MICRE.source, 'gi'), ' ').replace(/\b(grand|petit|court|long)\s+pied\b|\bpied\s+(grand|petit|court|long)\b|\bxlr\b|\(\s*\)/gi, ' ').replace(/\s+/g, ' ').trim().slice(0, 30) || src.slice(0, 30);
      if (tr && tr[1] === '') return;
      if (tr && /^(Grosse caisse|Caisse claire)$/.test(name)) name += /\b(in|inside|int[ée]rieur)\b/i.test(src) ? ' in' : /\b(out|outside|ext[ée]rieur)\b/i.test(src) ? ' out' : /\b(top|dessus|haut)\b/i.test(src) ? ' dessus' : /\b(bottom|bot|btm|dessous|bas)\b/i.test(src) ? ' dessous' : '';
      if (!tr && !MICRE.test(rest) && (/[\[\]{}=<>@#%*_~^|\\]/.test(src) || (src.match(/[A-Za-zÀ-ÿ]/g) || []).length < src.replace(/\s/g, '').length * .7 || !/[A-Za-zÀ-ÿ]{3,}/.test(src) || src.split(/\s+/).length > 6)) return;   // texte illisible (OCR)
      var side = /\b(l|left|g|gauche|jar)\b/i.test(src) ? ' L' : /\b(r|right|d|droite|cour)\b/i.test(src) ? ' R' : '';
      if (side && /Clavier|DJ|Ordi|Percussions/.test(name)) name += side;
      if (/Chant$|Chœur$/.test(name)){ var o = (src.match(/\b(gtr|guit\w*|bass\w*|keys?|clav\w*|drums?|batt\w*)\b/i) || [])[1]; if (o) name += ' ' + (/gtr|guit/i.test(o) ? 'guitare' : /bass/i.test(o) ? 'basse' : /key|clav/i.test(o) ? 'clavier' : 'batterie'); }
      seen[name] = (seen[name] || 0) + 1; if (seen[name] > 1 && !/ [LR]$/.test(name) && /Tom|Chœur|Chant|Percussions|Guitare|OH|Grosse caisse|Caisse claire/.test(name)) name += ' ' + seen[name];
      var mics = rest.match(new RegExp(MICRE.source, 'gi')) || [], mic = mics[0] || (/\bxlr\b|line ?out|sortie ligne|simulateur/i.test(rest) ? 'XLR' : ''), st = (rest.match(STANDRE) || [])[0] || '';
      var nt = cols.slice(1).filter(function(c){ return !MICRE.test(c) && !STANDRE.test(c) && !/48 ?v/i.test(c); }); if (mics[1]) nt.unshift('ou ' + mics[1]);
      ins.push({ src: name, micTxt: mic, stand: st, ph: /48 ?v|phantom|fant/i.test(rest), note: nt.join(' · ').slice(0, 60) }); });
    // voix sans nom (« Voix », « Chant 2 ») : on les attribue aux musiciens qui chantent, dans l'ordre de la fiche
    var sing = mus.filter(function(m){ return /Chant/.test(m[1]); }), gen = ins.filter(function(r){ return /^Chant( \d)?$/.test(r.src); });
    if (sing.length && gen.length === sing.length) gen.forEach(function(r, k){ var m = sing[k], o = m[1].replace(/\s*\+?\s*Chant\s*\+?\s*/, '').split(' + ')[0];
      r.src = (o ? 'Chœur ' + o.toLowerCase() : (k ? 'Chœur' : 'Chant lead')) + ' (' + m[0] + ')'; });
    return { inputs: ins, wedges: wedges, mus: mus, pwr: pwr, mixc: mixc };
  }
  // instruments d'un musicien, avec les noms des icônes du plan (Chant, Guitare, Basse, Batterie, Clavier…)
  function musIns(t){ var L = [[/chant|voix|vocal|lead|mc\b/i, 'Chant'], [/contrebasse/i, 'Contrebasse'], [/basse|bass/i, 'Basse'], [/guitare|guitar|gtr/i, 'Guitare'], [/batterie|drums?|fûts/i, 'Batterie'], [/clavier|piano|synth|keys/i, 'Clavier'], [/machines?|dj|sampler|ordi/i, 'Machines'], [/trompette|sax|cuivre|trombone/i, 'Cuivres'], [/violon/i, 'Violon'], [/percu/i, 'Percussions'], [/banjo/i, 'Banjo']];
    var out = []; L.forEach(function(x){ if (x[0].test(t) && !(x[1] === 'Basse' && /contrebasse/i.test(t) && !/\bbasse\b(?! ?:)/i.test(t.replace(/contrebasse/ig, '')))) out.push(x[1]); });
    if (out.indexOf('Contrebasse') >= 0) out = out.filter(function(x){ return x !== 'Basse'; });
    if (out.length > 1 && out[0] === 'Chant'){ out.push(out.shift()); }   // instrument d'abord : « Guitare + Chant »
    return out.join(' + ');
  }
  function micFromTxt(t){ if (!t || /^(di|j48|prod)/i.test(t)) return ''; var k = t.toLowerCase().replace(/\s+/g, ''), best = '';
    (C.mics || []).concat(C.dis || []).forEach(function(m){ var n = (Array.isArray(m) ? m[0] : m), c = n.toLowerCase().replace(/\s+/g, ''); if (!best && c.indexOf(k) >= 0) best = n; }); return best || t; }
  function standFix(s){ s = (s || '').toLowerCase(); return /grand|tall|long|boom|perche/.test(s) ? 'Grand' : /petit|court|short/.test(s) ? 'Petit' : /pince|clip/.test(s) ? 'Pince' : /sans|none/.test(s) ? 'Sans' : ''; }
  function addEl(t, x, y){ var sel = $('#plType'); if (sel){ if (!Array.prototype.some.call(sel.options, function(o){ return o.value === t; })){ var o = el('option', { value: t }, sel); o.textContent = T[t].n; } sel.value = t; }
    $('#plAdd').click(); var it = PL.items[PL.items.length - 1]; it.x = Math.round(x); it.y = Math.round(y); return it; }
  function riderApply(p, replace){
    var SG = window.STAGE_GEOM || {}, cx = VB.x + VB.width / 2, up = SG.up || VB.y + VB.height * .29, mid = SG.mid || VB.y + VB.height * .52, front = SG.front || VB.y + VB.height * .8;
    if (replace){ PL.items = PL.items.filter(function(it){ return it.perm; }); D.inputs = []; }
    (p.mixc || []).forEach(function(q){ var x = D.mixes.filter(function(m){ return m.n === q.n; })[0]; if (!x) return; if (q.who) x.who = q.who; x.want = q.want; });
    var has = function(t){ return PL.items.some(function(it){ return it.t === t; }); }, any = function(re){ return p.inputs.some(function(r){ return re.test(r.src); }); };
    if (any(/Grosse caisse|Caisse claire|Charleston|Tom|OH/) && !has('s_drum')) addEl('s_drum', cx, up);
    if (any(/^Basse/) && !has('s_bass')) addEl('s_bass', cx - 170, up + 30);   // plateau serré : les subs sont en avant-scène jardin et cour
    if (any(/^Guitare( \d)?$/) && !has('s_gtr')) addEl('s_gtr', cx + 170, up + 30);
    if (any(/^Clavier/) && !has('s_keys')){ var hb = has('s_bass'), hg = has('s_gtr'); addEl('s_keys', hb && !hg ? cx + 190 : cx - 190, mid + 50); }
    if (any(/^DJ/) && !has('s_dj')) addEl('s_dj', cx, mid + 60);
    var nw = PL.items.filter(function(it){ return /^s_max1[25]$/.test(it.t) && !/non utilis/i.test(it.lbl || ''); }).length;
    for (var i = nw; i < p.wedges; i++){ var k = i - nw, n = p.wedges - nw; var wd = addEl('s_max12', cx + (k - (n - 1) / 2) * Math.min(120, 440 / Math.max(1, n - 1)), front + 25); wd.rot = 180; if (!wd.mix) wd.mix = Math.min(k + 1 + nw, (C.mixes || [1, 2, 3, 4, 5, 6]).length); }
    var subFix = function(){ SUBS.forEach(function(x){ var st = (C.mics.filter(function(m){ return m[0] === x[0]; })[0] || [])[1] || 0, rs = D.inputs.filter(function(r){ return r.mic === x[0]; }), over = rs.length - st;
      if (over <= 0) return; var cand = rs.filter(function(r){ return !/Grosse caisse|Caisse claire|Charleston|Tom|OH/.test(r.src); }).reverse().concat(rs.slice().reverse());
      for (var i = 0, done = []; i < cand.length && done.length < over; i++) if (done.indexOf(cand[i]) < 0){ cand[i].mic = x[1]; cand[i].note = (cand[i].note ? cand[i].note + ' · ' : '') + 'à la place d\'un ' + x[0].replace(/^Shure /, ''); done.push(cand[i]); } }); };
    var rows = p.inputs.map(function(q){ var f = freeDL(null) || [C.boxes[0][0], ''], r = { src: q.src, mic: micFromTxt(q.micTxt), pied: standFix(q.stand), ph: q.ph, sb: f[0], 'in': f[1], note: q.note }; D.inputs.push(r);
      if (q.micTxt === 'XLR'){ r.mic = 'Ligne XLR (direct)'; r.pied = r.pied || 'Sans'; }   // simulateur d'ampli, sortie ligne : pas de micro ni de DI
      var hadMic = !!r.mic, isDI = /^(di|j48|prod)/i.test(q.micTxt || ''); if (!(isDI && !gFor(r.src))) guess(r);
      if (!r.mic && isDI){ var stereo = / [LR]$|\b(g|d|l|r|gauche|droite|st[ée]r[ée]o)\b/i.test(r.src), dd = (C.dis || []).filter(function(m){ return stereo === /st[ée]r[ée]o/i.test(m[0]); })[0] || (C.dis || [])[0]; if (dd){ r.mic = dd[0]; r.ph = !!dd[2]; } r.pied = r.pied || 'Sans'; }
      var g = gFor(r.src); if (g && !r.pied) r.pied = g[2]; if (g && !hadMic) r.ph = r.ph || !!g[3];
      // 48 V : d'après le stock de la salle, sinon d'après le modèle (statiques connus)
      var cat = (C.mics || []).concat(C.dis || []).filter(function(m){ return m[0] === r.mic; })[0]; if (cat && cat[2]) r.ph = true;
      else if (!cat && /km ?18\d|sm ?81|c ?414|ae ?3000|atm ?350|ksm|neumann|dpa|4099|sm ?94|surface|statique|condens/i.test((r.mic || '') + ' ' + (q.micTxt || '') + ' ' + (q.note || ''))) r.ph = true;
      return r; });
    subFix();
    // musiciens de la fiche, placés à leur instrument (mêmes musiciens que le plan lumière)
    if (p.mus && p.mus.length && !PL.items.some(function(it){ return it.t === 'mus'; }) && T.mus){ var K = (typeof PPM !== 'undefined' ? PPM : 100) / 100, sing = 0, fr = front - 90;
      var at = function(t){ return PL.items.filter(function(it){ return it.t === t; })[0]; };
      p.mus.forEach(function(m){ var ins2 = m[1], x = cx, y = fr, o;
        if (/Batterie/.test(ins2) && (o = at('s_drum'))){ x = o.x; y = o.y - 40 * K; }
        else if (/^Basse/.test(ins2) && (o = at('s_bass'))){ var kb2 = at('s_keys'); x = o.x + (kb2 && Math.abs(kb2.x - o.x) < 120 ? 95 : 25); y = o.y + 115; }
        else if (/^Guitare/.test(ins2) && !m[2] && (o = at('s_gtr'))){ var kb3 = at('s_keys'); x = o.x - (kb3 && Math.abs(kb3.x - o.x) < 120 ? 95 : 25); y = o.y + 115; }
        else if (/^Guitare/.test(ins2)){ x = cx + 190; y = mid + 60; }
        else if (/^Clavier/.test(ins2) && (o = at('s_keys'))){ x = o.x; y = o.y - 60 * K; }
        else { x = cx + [0, -110, 110, -210, 210][sing % 5]; sing++; }
        PL.items.push({ t: 'mus', uni: 'X', x: Math.round(x), y: Math.round(y), rot: 0, lbl: m[0], ins: ins2 }); }); }
    // prises 16 A : au pied de la batterie et des amplis
    // chaque ampli (basse, guitare, clavier, DJ) a besoin d'une prise ; la batterie seulement si la fiche en demande plus
    if (!has('s_pwr')){ var amps = PL.items.filter(function(it){ return /^s_(bass|gtr|keys|dj)$/.test(it.t); }), dr0 = PL.items.filter(function(it){ return it.t === 's_drum'; })[0];
      var spots = amps.concat(dr0 && p.pwr > amps.length ? [dr0] : []);
      spots.forEach(function(o){ var pw2 = addEl('s_pwr', o.x + (o.t === 's_drum' ? 80 : 50), o.y - 30); pw2.lbl = '16 A ' + (T[o.t] ? T[o.t].n.toLowerCase() : ''); }); }
    stageClamp(); autoPlace(rows); PL.sel = -1; plSave(); plDraw(); save(); render();
    if (window.toast) window.toast(rows.length + ' entrée' + (rows.length > 1 ? 's' : '') + (p.wedges ? ', ' + p.wedges + ' retours' : '') + ' importés : vérifie micros, pieds et placement.', [], 7000);
  }
  var rb = el('button', { type: 'button', 'class': 'son-imp' }, pal); rb.textContent = '📄 Importer une fiche';
  var rp = el('div', { 'class': 'son-qs son-rider' }, pal);
  rp.innerHTML = '<textarea placeholder="Colle ici l\'input list de la fiche technique ou du rider du groupe (une ligne par entrée, numérotée).&#10;1 Kick - Beta 52&#10;2 Snare - SM57&#10;3 Bass DI&#10;…&#10;4 retours"></textarea><div class="rp-out"></div>';
  var rta = rp.querySelector('textarea'), rout = rp.querySelector('.rp-out');
  // fiche en PDF : le texte est lu sur l'appareil (pdf.js), rien n'est envoyé
  var pdfRow = el('div', { style: 'display:flex;gap:8px;align-items:center;margin:6px 0;flex-wrap:wrap' }), pdfIn = el('input', { type: 'file', accept: 'application/pdf,.pdf,image/*', style: 'display:none' }, pdfRow), pdfB = el('button', { type: 'button' }, pdfRow), pdfS = el('span', { style: 'font:11px var(--fn,monospace);color:var(--ink-light)' }, pdfRow);
  pdfB.textContent = '📎 Choisir la fiche (PDF ou photo)'; pdfS.textContent = 'ou glisse le fichier ici, ou colle le texte dessous'; rp.insertBefore(pdfRow, rta);
  var ROOTJS = ((document.querySelector('script[src*="son.js"]') || {}).src || '').replace(/son\.js[^/]*$/, ''), PDFJS = null;
  function pdfjs(){ if (PDFJS) return PDFJS; var v = ROOTJS + 'vendor/pdfjs/'; PDFJS = import(v + 'pdf.min.mjs').then(function(m){ m.GlobalWorkerOptions.workerSrc = v + 'pdf.worker.min.mjs'; return m; }); return PDFJS; }
  function pdfText(file){ return file.arrayBuffer().then(function(buf){ return pdfjs().then(function(m){ return m.getDocument({ data: new Uint8Array(buf) }).promise; }); }).then(function(doc){
    var pages = []; for (var i = 1; i <= Math.min(doc.numPages, 12); i++) pages.push(doc.getPage(i).then(function(pg){ return pg.getTextContent(); }).then(function(tc){
      var rows = {}; tc.items.forEach(function(it){ if (!it.str || !it.str.trim()) return; var y = Math.round(it.transform[5] / 3); (rows[y] = rows[y] || []).push(it); });
      return Object.keys(rows).sort(function(a, b){ return b - a; }).map(function(y){ var r = rows[y].sort(function(a, b){ return a.transform[4] - b.transform[4]; }), out = '', end = null;
        r.forEach(function(it){ var x = it.transform[4]; if (end != null) out += x - end > 12 ? '  ' : (x - end > 1 ? ' ' : ''); out += it.str; end = x + (it.width || 0); }); return out.replace(/\s+$/, ''); }).join('\n'); }));
    return Promise.all(pages).then(function(t){ return t.join('\n'); }); }); }
  // fiche scannée ou photo : lecture de l'image (OCR, sur l'appareil)
  var OCRP = null;
  function ocrLib(){ if (OCRP) return OCRP; OCRP = new Promise(function(ok, ko){ if (window.OCR) return ok(window.OCR); var sc = document.createElement('script'); sc.src = ROOTJS + 'ocr.js'; sc.onload = function(){ ok(window.OCR); }; sc.onerror = function(){ OCRP = null; ko(); }; document.head.appendChild(sc); }); return OCRP; }
  function ocrLoad(f){ pdfS.textContent = '« ' + f.name + ' » : texte dessiné ou scanné, lecture de l\'image (OCR)… la première fois, ça peut prendre 30 s.';
    return ocrLib().then(function(O){ return O.read(f, { pdfjs: pdfjs, progress: function(t){ pdfS.textContent = '« ' + f.name + ' » : OCR, ' + t; } }); }).then(function(t){
      if (!t || t.length < 20){ pdfS.textContent = 'Rien de lisible dans « ' + f.name + ' » : copie l\'input list à la main.'; return; }
      rta.value = t; rta.oninput(); pdfS.textContent = '« ' + f.name + ' » lu par OCR : relis bien le texte (erreurs de lecture possibles), puis importe.'; }, function(){ pdfS.textContent = 'OCR impossible sur cet appareil : copie l\'input list à la main.'; }); }
  function pdfLoad(f){ if (!f) return; if (f.size > 25e6){ pdfS.textContent = 'Fichier trop lourd (25 Mo max).'; return; }
    if (/^image\//.test(f.type)) return ocrLoad(f);
    if (!/pdf/i.test(f.type + f.name)) return; pdfS.textContent = 'Lecture de « ' + f.name + ' »…';
    pdfText(f).then(function(t){ if (t.replace(/\s+/g, '').length < 40) return ocrLoad(f); rta.value = t; rta.oninput(); pdfS.textContent = '« ' + f.name + ' » lu : vérifie le résumé, puis importe.'; }, function(){ ocrLoad(f); }); }
  pdfB.onclick = function(){ pdfIn.click(); }; pdfIn.onchange = function(){ pdfLoad(pdfIn.files[0]); pdfIn.value = ''; };
  rp.addEventListener('dragover', function(e){ e.preventDefault(); }); rp.addEventListener('drop', function(e){ e.preventDefault(); pdfLoad(e.dataTransfer && e.dataTransfer.files[0]); });
  rb.onclick = function(){ rp.classList.toggle('open'); if (rp.classList.contains('open')) rta.focus(); };
  rta.oninput = function(){ var p = riderParse(rta.value); rout.innerHTML = '';
    if (!p.inputs.length){ rout.textContent = rta.value.trim() ? 'Aucune ligne numérotée reconnue.' : ''; return; }
    el('div', { 'class': 'rp-sum' }, rout).textContent = p.inputs.length + ' entrées' + (p.wedges ? ' · ' + p.wedges + ' retours' : '') + ' : ' + p.inputs.map(function(r){ return r.src + (r.micTxt ? ' (' + r.micTxt + ')' : ''); }).join(', ') + (p.mus && p.mus.length ? ' · musiciens : ' + p.mus.map(function(m){ return m[0] + ' (' + m[1].toLowerCase() + ')'; }).join(', ') : '');
    var b1 = el('button', { type: 'button', 'class': 'go' }, rout); b1.textContent = D.inputs.length ? 'Remplacer le plateau' : 'Importer'; b1.onclick = function(){ riderApply(p, true); rp.classList.remove('open'); rta.value = ''; rout.innerHTML = ''; };
    if (D.inputs.length){ var b2 = el('button', { type: 'button' }, rout); b2.textContent = 'Ajouter à la suite'; b2.onclick = function(){ riderApply(p, false); rp.classList.remove('open'); rta.value = ''; rout.innerHTML = ''; }; } };
  // placement envoyé par le groupe (formulaire) : musiciens [nom, instruments, x%, y%] + matériel [type, x%, y%, mix]
  // x% : jardin → cour vu du public, y% : lointain → face, ramenés sur la zone de jeu du plan
  // salle avec une zone de jeu déclarée (Toï Toï : entre les subs, derrière le bord de scène) : rien de posé en dehors
  function stageClamp(){ var SG = window.STAGE_GEOM; if (!SG || SG.x0 == null) return;
    PL.items.forEach(function(it){ if (it.perm || !/^(mus|s_|prato)/.test(it.t)) return; it.x = Math.max(SG.x0, Math.min(SG.x1, it.x)); it.y = Math.max(SG.y0, Math.min(SG.y1, it.y)); }); }
  function placeFrom(d, p){ var pl = d.pl || [], ob = d.ob || []; if (!pl.length && !ob.length) return false;
    var SG = window.STAGE_GEOM || {}, hasB = SG.x0 != null;
    function X(v){ return hasB ? SG.x0 + (SG.x1 - SG.x0) * v / 100 : VB.x + VB.width * (.12 + .76 * v / 100); } function Y(v){ return hasB ? SG.y0 + (SG.y1 - SG.y0) * v / 100 : VB.y + VB.height * (.26 + .62 * v / 100); }
    PL.items = PL.items.filter(function(it){ return it.perm; }); D.inputs = [];
    var OT = { wed: 's_max12', pied: 's_mic', amp_g: 's_gtr', amp_b: 's_bass', di: 's_di', pwr: 's_pwr' }, usedAmp = {};
    ob.forEach(function(b){ var t = OT[b[0]]; if (!t || !T[t]) return; var it = addEl(t, X(b[1]), Y(b[2])); if (b[0] === 'wed'){ it.rot = 180; if (b[3]) it.mix = +b[3]; } });
    var IT = [[/^(Batterie|Percussions)$/, 's_drum', 0], [/^(Basse|Contrebasse)$/, 's_bass', 1], [/^(Guitare|Banjo)$/, 's_gtr', 1], [/^Clavier$/, 's_keys', 0], [/^Machines$/, 's_dj', 0]];
    pl.forEach(function(m){ (m[1] || '').split(/\s*\+\s*/).forEach(function(ins){ var r = IT.filter(function(x){ return x[0].test(ins); })[0]; if (!r) return;
      // un ampli posé par le groupe sert d'instrument au musicien le plus proche
      if (r[2]){ var amps = PL.items.filter(function(it){ return it.t === r[1] && !usedAmp[PL.items.indexOf(it)]; }); if (amps.length){ var best = amps.sort(function(a, b){ return Math.hypot(a.x - X(m[2]), a.y - Y(m[3])) - Math.hypot(b.x - X(m[2]), b.y - Y(m[3])); })[0]; usedAmp[PL.items.indexOf(best)] = 1; if (m[0]) best.lbl = m[0]; return; } }
      var it = addEl(r[1], X(m[2]), Y(m[3]) - (r[2] ? 40 : 0)); if (m[0]) it.lbl = m[0]; }); });
    riderApply(p, false);
    // plusieurs guitares / basses / claviers : k-ième entrée → k-ième instrument posé (ordre des musiciens)
    [[/^(guitare|gtr|banjo)/i, 's_gtr'], [/^(basse|bass|contrebasse)/i, 's_bass'], [/^(clavier|piano|synth|keys)/i, 's_keys']].forEach(function(a){
      var its = PL.items.filter(function(it){ return it.t === a[1]; }); if (its.length < 2) return;
      D.inputs.filter(function(r){ return a[0].test(r.src || ''); }).forEach(function(r, k){ var it = its[Math.min(k, its.length - 1)]; r.x = Math.round(it.x); r.y = Math.round(it.y + 34); }); });
    // micros chant : sur le chanteur (par prénom si l'input list le cite, sinon dans l'ordre)
    var singers = pl.filter(function(m){ return /Chant/.test(m[1] || ''); }), voc = D.inputs.filter(function(r){ return /^(chant|ch(œ|oe)ur|voix|vocal|lead)/i.test(r.src || ''); }), done = [];
    voc.forEach(function(r){ var m = singers.filter(function(s){ return s[0] && done.indexOf(s) < 0 && (r.src || '').toLowerCase().indexOf(s[0].toLowerCase()) >= 0; })[0] || singers.filter(function(s){ return done.indexOf(s) < 0; })[0];
      if (!m) return; done.push(m); r.x = Math.round(X(m[2])); r.y = Math.round(Y(m[3]) + 22); });
    plSave(); plDraw(); save(); render(); return true; }
  window.RIDER = { parse: riderParse, apply: riderApply, place: placeFrom };
  var ap = el('button', { type: 'button' }, pal); ap.textContent = '📍 Placer les micros'; ap.onclick = function(){ autoPlace(); save(); };
  el('style', null, document.head).textContent = [
    '.son-pal{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 8px;border-bottom:1px dashed var(--rule);margin-bottom:4px;position:relative}',
    '.son-pal button,.son-pal select{font:12px var(--fn,monospace);border:1px solid #00695C;background:var(--paper);color:#004D40;padding:7px 10px;border-radius:16px;cursor:pointer;min-height:34px}',
    '.son-pal button.on{background:#00695C;color:#fff}.son-pal .mic-b{background:#00695C;color:#fff}',
    '.son-rider textarea{width:100%;min-height:120px;font:12px var(--fn,monospace);box-sizing:border-box}.son-rider .rp-out{width:100%;font:11px var(--fn,monospace)}.son-rider .rp-sum{margin:4px 0}.son-rider button.go{background:#00695C;color:#fff}',
    '.son-qs{display:none;flex-wrap:wrap;gap:6px;width:100%;padding:6px;border:1px solid #00695C;border-radius:6px;background:rgba(0,105,92,.06)}.son-qs.open{display:flex}',
    'body.armed #plot-sol{cursor:crosshair}',
    '@media (pointer:coarse){#son td input,#son td select{min-height:34px;font-size:13px}.so-bar button,.so-bar input,#pltools button,#pltools select,#pltools input{min-height:36px}#mic-layer .mic circle{stroke-width:2}}',
    '@media (max-width:700px){svg.plot#plot-sol{min-width:0}.son-pal button{flex:1 1 auto}#inspector.active{position:sticky;bottom:0;z-index:50;max-height:55vh;overflow:auto;box-shadow:0 -6px 20px rgba(0,0,0,.25)}}'
  ].join('\n');
  // source tapée : micro, pied et 48 V devinés ; Entrée = ligne suivante
  tblBox.addEventListener('change', function(ev){ var tr = ev.target.closest('tr'); if (!tr || ev.target !== tr.querySelector('input')) return; var i = Array.prototype.indexOf.call(tr.parentNode.children, tr), r = D.inputs[i]; if (r && !r.mic){ guess(r); save(); render(); } });
  tblBox.addEventListener('keydown', function(ev){ if (ev.key !== 'Enter' || ev.target.tagName !== 'INPUT') return; ev.preventDefault(); var tr = ev.target.closest('tr'), i = Array.prototype.indexOf.call(tr.parentNode.children, tr); var r = D.inputs[i]; if (r && !r.mic) guess(r);
    if (i === D.inputs.length - 1) addInput(''); else { save(); render(); } var rows = tblBox.querySelectorAll('tbody tr'); var nx = rows[i + 1] && rows[i + 1].querySelector('input'); if (nx) nx.focus(); });

  // fiche PDF : page son
  window.FICHE_SON = function(d0){
    var D = d0 || window.SON.get();
    if (!D.inputs.length && !D.mixes.some(function(x){ return x.who || x.spk; })) return '';
    var h = '<h2>Input list</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Entrée</th><th>Multi</th><th>Remarque</th></tr></thead><tbody>';
    D.inputs.forEach(function(r, i){ h += '<tr><td>' + (i + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc(r.sb) + '</td><td>' + esc(r['in']) + '</td><td>' + (r.mu ? esc(r.mun || multiName(r.mu) || 'multi') + ' · ' + esc(r.pa) : '') + '</td><td>' + esc(r.note) + '</td></tr>'; });
    h += '</tbody></table><h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Ce qu\'il veut entendre</th><th>Sortie console</th></tr></thead><tbody>';
    D.mixes.forEach(function(x){ if (!(x.who || x.spk || x.want)) return; h += '<tr><td>' + x.n + '</td><td>' + esc(x.who) + '</td><td>' + esc(x.spk) + '</td><td>' + esc(x.want || '') + '</td><td>' + esc(x.out || 'Aux ' + x.n) + '</td></tr>'; });
    h += '</tbody></table><h2>Sorties console</h2><table><thead><tr><th>Sortie</th><th>Sortie console</th></tr></thead><tbody>';
    (D.outs || outsDef()).forEach(function(o){ h += '<tr><td>' + esc(o.n) + '</td><td>' + esc(o.dest) + '</td></tr>'; });
    return h + '</tbody></table>' + (d0 ? '' : '<div class="note">' + esc(warn.textContent) + '</div>');
  };
})();
