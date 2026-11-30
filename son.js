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
    s_multi: { n: 'Multi analogique ' + ((C.multi || {}).pairs || 8) + ' paires', sym: 's_multi', st: 'multi' }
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
  var addBtn = $('#plAdd'); if (addBtn){ var _add = addBtn.onclick; addBtn.onclick = function(){ _add.apply(this, arguments); var it = PL.items[PL.items.length - 1]; if (it && T[it.t] && T[it.t].son){ it.uni = 'S'; it.addr = ''; if (T[it.t].sym === 's_wedge') it.rot = 180; if (it.t === 's_multi' && !it.lbl){ var used = PL.items.filter(function(x){ return x.t === 's_multi' && x !== it; }).map(function(x){ return x.lbl; }); for (var c = 65; c < 91; c++){ if (used.indexOf('Multi ' + String.fromCharCode(c)) < 0){ it.lbl = 'Multi ' + String.fromCharCode(c); break; } } } plSave(); plDraw(); } }; }
  var _pal = plPalette; plPalette = function(){ _pal(); Array.prototype.forEach.call(document.querySelectorAll('#plType option'), function(o){ o.textContent = o.textContent.replace(' (Infinity dispo)', ''); }); };
  plPalette();

  /* ── 2. input list et retours ── */
  var D = load();
  function blank(){ return { inputs: [], mixes: (C.mixes || []).map(function(m, i){ return { n: i + 1, who: '', spk: '' }; }) }; }
  function load(){ try { var d = JSON.parse(localStorage.getItem(KEY) || 'null'); if (d && d.inputs) return d; } catch(e){} return blank(); }
  function save(){ try { localStorage.setItem(KEY, JSON.stringify(D)); } catch(e){} check(); }
  window.SON = { get: function(){ return D; }, put: function(v){ try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch(e){} } };

  var sec = el('section', { 'class': 'box', id: 'son' });
  var anchor = $('#types') || $('#patch'); anchor.parentNode.insertBefore(sec, anchor);
  el('h2', null, sec, 'Son — input list et retours');
  var wrap = el('div', { style: 'padding:8px 12px' }, sec);
  var bar = el('div', { 'class': 'son-bar' }, wrap);
  var tblBox = el('div', { style: 'overflow-x:auto' }, wrap);
  var warn = el('div', { 'class': 'son-warn' }, wrap);
  el('h3', { 'class': 'son-h' }, wrap, 'Retours');
  var mixBox = el('div', { style: 'overflow-x:auto' }, wrap);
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
    '.son-h{font:600 11px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px;color:var(--gold,#B8860B)}'
  ].join('\n');

  var MICS = C.mics.concat(C.dis).map(function(m){ return m[0]; });
  var PAIRS = (C.multi || {}).pairs || 8;
  function multis(){ return PL.items.filter(function(it){ return it.t === 's_multi'; }); }
  function multiName(u){ var m = multis().filter(function(x){ return x.uid === u; })[0]; return m ? (m.lbl || 'Multi') : ''; }
  function freePair(u, self){ var used = D.inputs.filter(function(r){ return r !== self && r.mu === u; }).map(function(r){ return +r.pa; }); for (var i = 1; i <= PAIRS; i++) if (used.indexOf(i) < 0) return i; return ''; }
  function freeDL(self){ for (var b = 0; b < C.boxes.length; b++){ var bx = C.boxes[b]; if (/multi/i.test(bx[0])) continue; var used = D.inputs.filter(function(r){ return r !== self && r.sb === bx[0]; }).map(function(r){ return +r['in']; }); for (var i = 1; i <= bx[1]; i++) if (used.indexOf(i) < 0) return [bx[0], i]; } return null; }
  function setMulti(r, u){ if (!u){ delete r.mu; delete r.pa; return; } r.mu = u; r.mun = multiName(u); r.pa = freePair(u, r); if (!r.sb || !r['in'] || /multi/i.test(r.sb)){ var f = freeDL(r); if (f){ r.sb = f[0]; r['in'] = f[1]; } } }
  function opt(sel, vals, cur){ sel.innerHTML = ''; vals.forEach(function(v){ var o = el('option', { value: v }, sel); o.textContent = v || '—'; }); if (cur && vals.indexOf(cur) < 0){ var o2 = el('option', { value: cur }, sel); o2.textContent = cur; } sel.value = cur || ''; }
  function render(){
    tblBox.innerHTML = '';
    var t = el('table', null, tblBox);
    t.innerHTML = '<thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Entrée</th><th>Multi</th><th>Paire</th><th>Remarque</th><th></th></tr></thead>';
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
      sel('sb', [''].concat(C.boxes.map(function(b){ return b[0]; })));
      inp('in', '', 'number').style.width = '56px';
      var tdm = el('td', null, tr), sm = el('select', null, tdm), ml = multis();
      sm.innerHTML = '<option value="">—</option>' + ml.map(function(m){ return '<option value="' + m.uid + '">' + esc(m.lbl || 'Multi') + '</option>'; }).join(''); sm.value = r.mu || ''; if (!ml.length) sm.disabled = true;
      sm.onchange = function(){ setMulti(r, sm.value); save(); render(); };
      var pa = inp('pa', '', 'number'); pa.style.width = '50px'; if (!r.mu) pa.disabled = true;
      inp('note', '');
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button', title: 'Supprimer la ligne' }, tx); bx.textContent = '✕'; bx.onclick = function(){ D.inputs.splice(i, 1); save(); render(); };
    });
    mixBox.innerHTML = '';
    var m = el('table', null, mixBox); m.innerHTML = '<thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th></tr></thead>';
    var mb = el('tbody', null, m);
    D.mixes.forEach(function(x){
      var tr = el('tr', null, mb); el('td', { 'class': 'n' }, tr).textContent = x.n;
      var a = el('input', { placeholder: 'ex. chant lead' }, el('td', null, tr)); a.value = x.who || ''; a.oninput = function(){ x.who = a.value; save(); if (PL.items.some(function(it){ return it.mix === x.n; })) plDraw(); };
      var s = el('select', null, el('td', null, tr)); opt(s, [''].concat(C.wedgeOpts), x.spk); s.onchange = function(){ x.spk = s.value; save(); };
    });
    check();
  }
  function check(){
    var used = {}, ko = [], info = [];
    D.inputs.forEach(function(r){ if (r.mic) used[r.mic] = (used[r.mic] || 0) + 1; });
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
      if (rs.length > PAIRS) ko.push((m.lbl || 'Multi') + ' : ' + rs.length + ' lignes pour ' + PAIRS + ' paires');
      var dp = ps.filter(function(v, i){ return ps.indexOf(v) !== i; }); if (dp.length) ko.push((m.lbl || 'Multi') + ' : paire ' + dp[0] + ' utilisée deux fois');
      if (ps.some(function(v){ return v > PAIRS; })) ko.push((m.lbl || 'Multi') + ' : paire inexistante'); });
    D.inputs.forEach(function(r){ if (r.mu && !multiName(r.mu)) ko.push('« ' + (r.src || 'entrée') + ' » : multi absent du plateau'); });
    if (D.inputs.length > C.console[1]) ko.push(C.console[0] + ' : ' + D.inputs.length + ' entrées pour ' + C.console[1]);
    info.push(D.inputs.length + ' entrée' + (D.inputs.length > 1 ? 's' : '') + ' / ' + C.console[1] + ' (' + C.console[0] + ')');
    info.push(D.inputs.filter(function(r){ return r.ph; }).length + ' en 48 V');
    warn.className = 'son-warn' + (ko.length ? ' ko' : '');
    warn.textContent = (ko.length ? '⚠ ' + ko.join(' · ') + ' — ' : '✓ ') + info.join(' · ');
  }
  // barre d'outils
  function btn(t, f, title){ var b = el('button', { type: 'button', title: title || '' }, bar); b.textContent = t; b.onclick = f; return b; }
  btn('+ Ligne', function(){ D.inputs.push({ src: '', mic: '', pied: '', ph: false, sb: C.boxes[0][0], 'in': nextIn(C.boxes[0][0]), note: '' }); save(); render(); var ins = tblBox.querySelectorAll('tbody tr:last-child input'); if (ins[0]) ins[0].focus(); });
  function nextIn(sb){ var u = D.inputs.filter(function(r){ return r.sb === sb; }).map(function(r){ return +r['in']; }); for (var i = 1; i < 99; i++) if (u.indexOf(i) < 0) return i; return ''; }
  btn('Modèle groupe rock', function(){ if (D.inputs.length) return; D.inputs = C.template.map(function(r, i){ return { src: r[0], mic: r[1], pied: r[2], ph: !!r[3], sb: C.boxes[0][0], 'in': i + 1, note: '' }; }); save(); render(); }, 'Remplit une input list type (seulement si la liste est vide)');
  var COLS = ['n', 'source', 'micro_di', 'pied', 'phantom_48v', 'stage_box', 'entree', 'multi', 'paire', 'remarque'];
  btn('⬇ CSV', function(){ var L = [csvLine(COLS)].concat(D.inputs.map(function(r, i){ return csvLine([i + 1, r.src, r.mic, r.pied, r.ph ? 'oui' : '', r.sb, r['in'], r.mu ? multiName(r.mu) : '', r.mu ? r.pa : '', r.note]); }), ['', csvLine(['ligne_retour', 'pour', 'enceinte'])], D.mixes.map(function(x){ return csvLine([x.n, x.who, x.spk]); }));
    csvDownload((C.file || 'input_list') + '.csv', L); }, 'Input list + retours en CSV');
  var fi = el('input', { type: 'file', accept: '.csv,text/csv', style: 'display:none' }, document.body);
  btn('⬆ CSV', function(){ fi.click(); }, 'Charger une input list (colonnes source, micro_di, pied, phantom_48v, stage_box, entree, remarque)');
  fi.onchange = function(){ var f = fi.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function(){
    var rows = csvParse(rd.result).filter(function(r){ return r.length > 1 && (r[0] || '')[0] !== '#'; }); var h = rows[0].map(function(x){ return x.trim().toLowerCase(); });
    var ix = {}; COLS.forEach(function(c){ ix[c] = h.indexOf(c); }); if (ix.source < 0) ix.source = h.findIndex(function(x){ return /source|instrument/.test(x); });
    if (ix.source < 0) return;
    var out = [], mix = false;
    rows.slice(1).forEach(function(r){ if (/^ligne_retour/i.test(r[0] || '')){ mix = true; return; } if (mix){ var m = D.mixes.find(function(x){ return String(x.n) === String(r[0]); }); if (m){ m.who = r[1] || ''; m.spk = r[2] || ''; } return; }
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
    sel('Stage box', 'sb', [''].concat(C.boxes.map(function(b){ return b[0]; })));
    inp('Entrée', 'in', 'number');
    lab('Multi'); var xm = el('select', null, g); var ml = multis(); xm.innerHTML = '<option value="">— (direct au rack)</option>' + ml.map(function(m){ return '<option value="' + m.uid + '">' + esc(m.lbl || 'Multi') + '</option>'; }).join(''); xm.value = r.mu || '';
    xm.onchange = function(){ setMulti(r, xm.value); save(); render(); micInspector(i); };
    if (r.mu) inp('Paire', 'pa', 'number');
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

  // fiche PDF : page son
  window.FICHE_SON = function(d0){
    var D = d0 || window.SON.get();
    if (!D.inputs.length && !D.mixes.some(function(x){ return x.who || x.spk; })) return '';
    var h = '<h2>Input list</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Entrée</th><th>Multi</th><th>Remarque</th></tr></thead><tbody>';
    D.inputs.forEach(function(r, i){ h += '<tr><td>' + (i + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc(r.sb) + '</td><td>' + esc(r['in']) + '</td><td>' + (r.mu ? esc(r.mun || multiName(r.mu) || 'multi') + ' · ' + esc(r.pa) : '') + '</td><td>' + esc(r.note) + '</td></tr>'; });
    h += '</tbody></table><h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th></tr></thead><tbody>';
    D.mixes.forEach(function(x){ h += '<tr><td>' + x.n + '</td><td>' + esc(x.who) + '</td><td>' + esc(x.spk) + '</td></tr>'; });
    return h + '</tbody></table>' + (d0 ? '' : '<div class="note">' + esc(warn.textContent) + '</div>');
  };
})();
