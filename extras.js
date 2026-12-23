/* Extras communs Jack Jack / Toï Toï :
   1. lien partageable de l'implantation sol
   2. fiche technique PDF
   3. focus éditable (poignée + inspecteur)
   4. mode hors ligne (service worker) */
(function(){
  'use strict';
  var NS = 'http://www.w3.org/2000/svg';
  var BASE = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var TITLE = (document.querySelector('.title-main') || {}).textContent || document.title;
  var SHORT = /toï toï|toi toi/i.test(TITLE) ? 'Toï Toï' : 'Jack Jack';
  var FK = 'focus-edit:' + location.pathname;
  // visiteur sans accès régie : plan de base et patch seulement (voir regie.js)
  var VISITOR = function(){ return document.documentElement.classList.contains('visitor'); };
  /* plan simple (sans accès régie) : l'implantation dessinée se garde à part (« …-visiteur »), jamais dans la soirée ni le plan de la régie
     gardés sur l'appareil ; la clé redevient la vraie dès que la régie est ouverte */
  if (window.PL && typeof PL.KEY === 'string' && !Object.getOwnPropertyDescriptor(PL, 'KEY').get){ var PLK0 = PL.KEY;
    Object.defineProperty(PL, 'KEY', { configurable: true, enumerable: true, get: function(){ return VISITOR() && !window.RO_MODE ? PLK0 + '-visiteur' : PLK0; } });
    if (VISITOR()){ PL.items = []; try { if (typeof plLoad === 'function') plLoad(); } catch(e){} } }
  // visiteur : il peut dessiner un plan sol (gardé sur son appareil) et l'envoyer par mail à la régie (voir « ✉ Envoyer »)
  function $(s, r){ return (r || document).querySelector(s); }
  function el(tag, attrs, parent, html){
    var n = document.createElement(tag);
    if (attrs) for (var k in attrs){ if (k === 'style') n.style.cssText = attrs[k]; else if (k.slice(0,2) === 'on') n[k] = attrs[k]; else n.setAttribute(k, attrs[k]); }
    if (html != null) n.innerHTML = html;
    if (parent) parent.appendChild(n);
    return n;
  }
  function sv(tag, attrs, parent){ var n = document.createElementNS(NS, tag); for (var k in attrs) n.setAttribute(k, attrs[k]); if (parent) parent.appendChild(n); return n; }
  function esc(s){ return String(s == null ? '' : s).replace(/[&<>"]/g, function(c){ return { '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;' }[c]; }); }

  // ── styles ──
  el('style', null, document.head).textContent = [
    '.x-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:8000;background:#1C1A2B;color:#EDE9FF;border:1px solid #C9A227;border-radius:8px;padding:10px 14px;font:13px/1.4 system-ui,sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35);max-width:min(560px,calc(100vw - 24px));display:flex;gap:10px;align-items:center;flex-wrap:wrap}',
    '.x-toast button{font:12px system-ui,sans-serif;padding:4px 9px;border-radius:4px;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;cursor:pointer}',
    '.x-toast button.go{background:#C9A227;border-color:#C9A227;color:#1C1A2B;font-weight:700}',
    '.x-toast input{flex:1;min-width:220px;font:11px var(--fn,monospace);padding:4px 6px;border-radius:3px;border:1px solid #5D597F;background:#0E0C17;color:#EDE9FF}',
    '.x-banner{position:fixed;left:50%;top:50%;transform:translate(-50%,-50%);z-index:9500;width:min(480px,92vw);box-sizing:border-box;display:flex;gap:10px;align-items:center;flex-wrap:wrap;padding:18px 18px 14px;border:1.5px solid #6A1B9A;background:#F3E5F5;color:#3A1450;font:14px/1.5 system-ui,sans-serif;border-radius:10px;box-shadow:0 0 0 100vmax rgba(20,10,30,.45),0 10px 30px rgba(0,0,0,.35)}',
    '.x-banner>span{flex:1 1 100%}.x-banner button{flex:1 1 0;padding:9px 12px!important;font-size:14px!important}',
    'body.dark .x-banner{background:#2A1D3A;color:#F1E4FF;border-color:#B794FF}',
    '.x-banner b{font-weight:700}.x-banner .sp{flex:1}',
    '.x-banner button{font:12px system-ui,sans-serif;padding:5px 11px;border-radius:4px;border:1px solid #6A1B9A;background:#fff;color:#3A1450;cursor:pointer}',
    '.x-banner button.go{background:#6A1B9A;color:#fff}',
    '.theme-btn.x-fiche{margin-left:6px}',
    '.fe-h{cursor:grab;touch-action:none}.fe-h:active{cursor:grabbing}',
    'svg.plot .plitem{touch-action:none}',
    '@media(max-width:600px){.theme-btn.x-fiche{margin:4px 4px 0 0}.x-banner{font-size:12px}}',
    '.fe-box{margin-top:8px;border-top:1px dashed var(--rule);padding-top:6px}',
    '.fe-box .fe-t{font:600 10px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#B8860B);margin-bottom:4px}',
    '.fe-box .fe-r{display:grid;grid-template-columns:1fr 80px;gap:4px 8px;align-items:center;font:11px var(--fn,monospace)}',
    '.fe-box input{font:11px var(--fn,monospace);width:100%;box-sizing:border-box;padding:2px 4px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}',
    '.fe-box .fe-n{font:10px/1.35 system-ui,sans-serif;color:var(--ink-light);margin-top:5px}',
    '.fe-box button{margin-top:6px;font:10px var(--fn,monospace);padding:3px 8px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;border-radius:2px}',
    '.ge-btn{margin-left:auto;font:11px var(--fn,monospace);padding:4px 9px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;border-radius:2px}',
    '.ge-btn.on{background:#6A1B9A;border-color:#6A1B9A;color:#fff}',
    '.ge-tools{display:none;flex-wrap:wrap;gap:6px;align-items:center;padding:6px 4px 8px;border-bottom:1px dashed var(--rule);margin-bottom:4px;font:11px var(--fn,monospace)}',
    'body.ge-on .ge-tools{display:flex}',
    '.ge-tools button,.ge-tools select,.ge-tools input{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 7px;border-radius:2px}',
    '.ge-tools .hint{color:var(--ink-light);font-size:10px;width:100%}',
    'body.ge-on #plot-grill .fixture-group{cursor:move;touch-action:none}',
    '.nav-x.on{background:#6A1B9A;border-color:#6A1B9A;color:#fff}',
    '#inspector .ih{flex-wrap:wrap;row-gap:4px}',
    '.so-bar{display:flex;flex-wrap:wrap;gap:6px;align-items:center;padding:4px 4px 8px;margin-bottom:4px;border-bottom:1px dashed var(--rule);font:11px var(--fn,monospace)}',
    '.so-bar .so-l{color:var(--ink-light);text-transform:uppercase;letter-spacing:.06em;font-size:10px}',
    '.so-bar button,.so-bar input{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
    '.so-bar .so-t.on{background:#00695C;border-color:#00695C;color:#fff}',
    '.fe-reset-all{margin-left:8px;font:10px var(--fn,monospace);background:none;border:none;color:var(--gold,#B8860B);text-decoration:underline;cursor:pointer;padding:0}',
    '#fiche{display:none}',
    '@media print{',
    '  body.print-fiche>*:not(#fiche){display:none!important}',
    '  body.print-fiche{background:#fff!important}',
    '  body.print-fiche #fiche{display:block}',
    '  #fiche{font:9px/1.35 "DM Sans",system-ui,sans-serif;color:#1C1408}',
    '  #fiche .fp{break-after:page;page-break-after:always}',
    '  #fiche .fqr{text-align:center;font-size:11px;color:#1C1408;padding-top:6mm}#fiche .fqr svg{display:block;margin:0 auto 5mm}#fiche .fqr p{margin:2mm 0}',
    '  #fiche .fp:last-child{break-after:auto;page-break-after:auto}',
    '  #fiche .fh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #1C1408;padding-bottom:4px;margin-bottom:6px}',
    '  #fiche .fh h1{font:700 17px "Playfair Display",Georgia,serif;margin:0}',
    '  #fiche .fh h1 em{font-weight:400;color:#8B6914}',
    '  #fiche .fh .m{font:9px "DM Mono",monospace;color:#5C4A28;text-align:right}',
    '  #fiche h2{font:700 11px "DM Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin:8px 0 4px}',
    '  #fiche svg{width:100%;height:auto;max-height:165mm;display:block}',
    '  #fiche .fp.pl{height:186mm;display:flex;flex-direction:column;overflow:hidden}',
    '  #fiche .fp.pl>svg{flex:1 1 0;min-height:0;max-height:none;height:auto}',
    '  #fiche .fp.pl>*:not(svg){flex:none}',
    '  #fiche .side{display:grid;grid-template-columns:1fr auto;gap:0 8mm;align-items:start}',
    '  #fiche table{border-collapse:collapse;width:100%;font:8px "DM Mono",monospace}',
    '  #fiche th,#fiche td{border-bottom:.5px solid #C8B888;padding:1.5px 4px;text-align:left;vertical-align:top}',
    '  #fiche th{background:#E8DFC8;font-weight:500}',
    '  #fiche .cols{columns:2;column-gap:8mm}',
    '  #fiche .lg{display:flex;flex-wrap:wrap;gap:3px 12px;font:8px "DM Mono",monospace;margin-top:4px}',
    '  #fiche .lg i{display:inline-block;width:9px;height:9px;border:1px solid;border-radius:2px;margin-right:3px;vertical-align:-1px}',
    '  #fiche .note{font-size:8.5px;color:#5C4A28}',
    '  #fiche .gp-top{display:flex;flex-wrap:wrap;gap:2mm 6mm;font:9px "DM Mono",monospace;margin-bottom:2mm}#fiche .gp-top b{font-weight:700}',
    '  #fiche .gp-b{display:inline-block;border:.4mm solid #1C1408;border-radius:2mm;padding:0 2mm;font-weight:700}',
    '  #fiche .gp-cols{display:grid;grid-template-columns:1fr 1fr;gap:0 7mm;align-items:start}#fiche .gp-cols h2{margin-top:3mm}',
    '  #fiche .gp-x{font-size:8.5px;margin:1mm 0}#fiche .gp-x b{font-weight:700}',
    '  #fiche .gp2-n{font:700 20px "Playfair Display",Georgia,serif;margin:0 0 1.5mm}#fiche .gp2-b{columns:2;column-gap:8mm;margin-top:2mm;border-top:.4mm solid #C8B888;padding-top:1mm}#fiche .gp2-b h2{break-after:avoid}#fiche .gp2-b table{break-inside:auto}',
    '  #fiche .gp2-w{display:grid;grid-template-columns:1.6fr 1fr;gap:0 6mm;align-items:start}#fiche .gp2-l svg{width:100%;max-height:140mm}#fiche .gp2-t{font:700 9px "DM Mono",monospace;text-transform:uppercase;letter-spacing:.06em;margin-bottom:1mm}',
    '  #fiche .gp2-r .gp-cols{display:block}#fiche .gp2-r h2{margin-top:2.5mm}#fiche .gp2-r table{font-size:7.5px}',
    '  @page{size:A4 landscape;margin:9mm}',
    '}'
  ].join('\n');

  var toast0 = toast; window.toast = function(){ return toast0.apply(null, arguments); };
  function toast(html, buttons, ms){
    var old = $('.x-toast'); if (old) old.remove();
    var t = el('div', { 'class': 'x-toast', role: 'status' }, document.body, html);
    (buttons || []).forEach(function(b){ var x = el('button', b.go ? { 'class': 'go' } : null, t); x.textContent = b.t; x.onclick = function(){ if (b.f) b.f(); t.remove(); }; });
    var x = el('button', { 'aria-label': 'Fermer' }, t); x.textContent = '✕'; x.onclick = function(){ t.remove(); };
    if (ms !== 0) setTimeout(function(){ if (t.parentNode) t.remove(); }, ms || 6000);
    return t;
  }

  /* ════════ 3. FOCUS ÉDITABLE ════════ */
  function fkey(f){ if (f._add != null) return '+' + f._add; var o = f._orig || f; return f.v + '|' + f.addr + '|' + o.x + '|' + o.y; }
  function loadFO(){ try { return JSON.parse(localStorage.getItem(FK) || '{}'); } catch(e){ return {}; } }
  function saveFO(o){ try { if (Object.keys(o).length) localStorage.setItem(FK, JSON.stringify(o)); else localStorage.removeItem(FK); } catch(e){} }
  function usesAim(f){ return f._orig ? f._orig.aim != null : f.aim != null; }
  function beamOf(o){ return o.beam || BEAM[o.t]; }
  function aimDeg(o){ return (o.aim != null ? o.aim : o.rot) || 0; }
  function norm(a){ a = Math.round(a) % 360; return a < 0 ? a + 360 : a; }

  // rotation du symbole + focus redessiné sur place
  function refreshFx(idx){
    var f = F[idx], g = groups[idx];
    var w = g && g.querySelector('g.fxrot');
    if (w) w.setAttribute('transform', 'rotate(' + (f.rot || 0) + ' ' + (f._bx != null ? f._bx : f.x) + ' ' + (f._by != null ? f._by : f.y) + ')');
    var old = document.querySelector('.focus[data-i="' + idx + '"]'), layer = old ? old.parentNode : document.querySelector('#plot-' + f.v + ' > .focus-layer');
    if (!layer) return;
    var n = drawFocus(layer, f, UC[f.uni], idx);
    if (n){ if (old){ layer.insertBefore(n, old); if (old.classList.contains('fsel')) n.classList.add('fsel'); } }
    if (old) old.remove();
  }
  function storeFx(idx){
    var f = F[idx], o = loadFO(), k = fkey(f), ori = f._orig || {}, d = {};
    if (f._add != null){ var a = (o['+'] || [])[f._add]; if (a){ a.x = f.x; a.y = f.y; a.rot = f.rot || 0; a.aim = f.aim; a.throw = f.throw; a.beam = f.beam; } saveFO(o); resetAllLink(); return; }
    if (f.x !== ori.x) d.x = f.x; if (f.y !== ori.y) d.y = f.y;
    if ((f.rot || 0) !== (ori.rot || 0)) d.rot = f.rot || 0;
    if (f.aim != null && f.aim !== ori.aim) d.aim = f.aim;
    if ((f.throw || 1) !== (ori.throw || 1)) d.throw = f.throw;
    if (f.beam && f.beam !== ori.beam) d.beam = f.beam;
    if (Object.keys(d).length) o[k] = d; else delete o[k];
    saveFO(o); resetAllLink();
  }
  function resetFx(idx){
    var f = F[idx], ori = f._orig || {};
    f.rot = ori.rot; f.aim = ori.aim; f.throw = ori.throw; f.beam = ori.beam;
    var o = loadFO(), k = fkey(f);
    if (f._add != null) storeFx(idx);
    else if (o[k]){ ['rot','aim','throw','beam'].forEach(function(p){ delete o[k][p]; }); if (!Object.keys(o[k]).length) delete o[k]; saveFO(o); }
    refreshFx(idx); resetAllLink();
  }

  // poignée en bout de cône
  var HL = { grill: null, sol: null }, CUR = -1;
  function handleLayer(v){
    var s = svgs[v]; if (!HL[v] || HL[v].parentNode !== s) HL[v] = sv('g', { 'class': 'fe-layer' }, s);
    s.appendChild(HL[v]); return HL[v];
  }
  function clearHandles(){ for (var v in HL) if (HL[v]) HL[v].textContent = ''; }
  function endPoint(o){
    var L = FOCUS_LEN * (o.throw || 1), a = aimDeg(o) * Math.PI / 180;
    return { x: o.x - Math.sin(a) * L, y: o.y + Math.cos(a) * L, L: L };
  }
  window.FOCUS_END = endPoint;   // outils.js et vues.js : point visé par le focus (coordonnées du plan)
  function drawHandle(layer, o, onDrag, onEnd){
    var p = endPoint(o);
    var line = sv('line', { x1: o.x, y1: o.y, x2: p.x, y2: p.y, stroke: '#C9A227', 'stroke-width': 1.2, 'stroke-dasharray': '3 3', 'pointer-events': 'none' }, layer);
    var h = sv('g', { 'class': 'fe-h', tabindex: 0, role: 'slider', 'aria-label': 'Orientation et portée du focus' }, layer);
    sv('circle', { cx: p.x, cy: p.y, r: 11, fill: 'rgba(201,162,39,.18)', stroke: 'none' }, h);
    var c = sv('circle', { cx: p.x, cy: p.y, r: 6.5, fill: '#F3D77A', stroke: '#6B4E00', 'stroke-width': 1.5 }, h);
    var title = sv('title', {}, h); title.textContent = 'Glisser pour orienter le focus et régler la portée (Alt : sans aimantation)';
    h.addEventListener('click', function(ev){ ev.stopPropagation(); });
    h.addEventListener('pointerdown', function(ev){
      ev.stopPropagation(); ev.preventDefault();
      var svg = layer.ownerSVGElement;
      function mv(e2){
        var pt = svg.createSVGPoint(); pt.x = e2.clientX; pt.y = e2.clientY; pt = pt.matrixTransform(svg.getScreenCTM().inverse());
        var vx = pt.x - o.x, vy = pt.y - o.y, d = Math.hypot(vx, vy); if (d < 8) return;
        var a = Math.atan2(-vx, vy) * 180 / Math.PI; if (!e2.altKey) a = Math.round(a / 5) * 5;
        var th = Math.max(.15, Math.min(4, d / FOCUS_LEN)); if (!e2.altKey) th = Math.round(th * 20) / 20;
        onDrag(norm(a), th);
        var q = endPoint(o); line.setAttribute('x2', q.x); line.setAttribute('y2', q.y);
        h.querySelectorAll('circle').forEach(function(ci){ ci.setAttribute('cx', q.x); ci.setAttribute('cy', q.y); });
      }
      function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up); onEnd(); }
      window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
    });
    return h;
  }
  function showHandle(idx){
    clearHandles(); CUR = idx;
    if (idx < 0 || PL.on || !(window.GE && GE.on && F[idx].v === 'grill')) return;
    var f = F[idx]; if (!BEAM[f.t]) return;
    drawHandle(handleLayer(f.v), f, function(a, th){
      if (usesAim(f)) f.aim = a; else f.rot = a;
      f.throw = th; refreshFx(idx); fillBox(idx);
    }, function(){ storeFx(idx); });
  }

  // bloc « Focus » dans l'inspecteur
  function fmtM(th){ return (th * FOCUS_LEN / PPM).toFixed(1); }
  function focusBox(target, o, onChange, onReset, isPL){
    var b = el('div', { 'class': 'fe-box' }, target);
    el('div', { 'class': 'fe-t' }, b).textContent = 'Focus';
    var r = el('div', { 'class': 'fe-r' }, b);
    function row(lbl, val, step, cb){ el('span', null, r).textContent = lbl; var x = el('input', { type: 'number', step: step, value: val }, r); x.addEventListener('input', function(){ var n = parseFloat(x.value); if (!isNaN(n)) cb(n); }); return x; }
    var iA = row('Orientation (°)', aimDeg(o), 5, function(n){ onChange({ a: norm(n) }); });
    var iL = row('Portée (m)', fmtM(o.throw || 1), .1, function(n){ onChange({ th: Math.max(.15, Math.min(4, n * PPM / FOCUS_LEN)) }); });
    var iB = row('Ouverture (°)', beamOf(o), 1, function(n){ onChange({ b: Math.max(1, Math.min(90, n)) }); });
    if (onReset){ var rb = el('button', null, b); rb.textContent = 'Réinitialiser le focus'; rb.onclick = onReset; }
    b._set = function(o2){ if (document.activeElement !== iA) iA.value = aimDeg(o2); if (document.activeElement !== iL) iL.value = fmtM(o2.throw || 1); if (document.activeElement !== iB) iB.value = beamOf(o2); };
    return b;
  }
  var BOX = null;
  function fillBox(idx){ if (BOX && BOX.isConnected && CUR === idx) BOX._set(F[idx]); }
  function addBox(idx){
    BOX = null; var f = F[idx]; if (!BEAM[f.t]) return;
    if (!(window.GE && GE.on && f.v === 'grill')){
      // lecture seule hors mode édition
      var host0 = $('#ib .ib') || $('#ib'), b0 = el('div', { 'class': 'fe-box' }, host0);
      el('div', { 'class': 'fe-t' }, b0).textContent = 'Focus';
      var r0 = el('div', { 'class': 'fe-r' }, b0);
      [['Orientation', norm(aimDeg(f)) + '°'], ['Portée', fmtM(f.throw || 1) + ' m'], ['Ouverture', beamOf(f) + '°']].forEach(function(x){ el('span', null, r0).textContent = x[0]; el('span', null, r0).textContent = x[1]; });
      return;
    }
    var host = $('#ib .ib') || $('#ib');
    BOX = focusBox(host, f, function(c){
      if (c.a != null){ if (usesAim(f)) f.aim = c.a; else f.rot = c.a; }
      if (c.th != null) f.throw = c.th;
      if (c.b != null) f.beam = c.b;
      refreshFx(idx); storeFx(idx); showHandle(idx);
    }, function(){ resetFx(idx); showHandle(idx); BOX._set(F[idx]); });
  }
  // branchement sur la sélection
  var _pick = pick;
  pick = function(idx){ _pick(idx); if (!PL.on){ showHandle(idx); addBox(idx); } };
  window.pick = pick;
  var _clear = clear;
  clear = function(){ _clear(); clearHandles(); CUR = -1; };
  window.clear = clear;
  ['grill','sol'].forEach(function(v){ svgs[v].addEventListener('click', function(){ if (!PL.on){ clearHandles(); CUR = -1; } }); });
  if (typeof msRender === 'function'){ var _ms = msRender; msRender = function(){ _ms(); clearHandles(); CUR = -1; }; }
  // implantation : poignée sur l'élément sélectionné
  var _pd = plDraw;
  plDraw = function(){
    _pd();
    if (!PL.on || PL.sel < 0 || PL.msel.length > 1) return;
    var it = PL.items[PL.sel]; if (!it || !BEAM[it.t]) return;
    var o = { t: it.t, v: 'sol', x: it.x, y: it.y, rot: it.rot, throw: it.throw, beam: it.beam };
    drawHandle(PL.layer, o, function(a, th){ it.rot = a; it.throw = th; o.rot = a; o.throw = th; plDraw(); }, function(){ plSave(); });
    var host = $('#ib .ib');
    if (host && !host.querySelector('.fe-box')){
      focusBox(host, o, function(c){ if (c.a != null) it.rot = c.a; if (c.th != null) it.throw = c.th; if (c.b != null) it.beam = c.b; plSave(); plDraw(); }, null, true);
    } else if (host){ var bx = host.querySelector('.fe-box'); if (bx && bx._set) bx._set(o); }
  };
  // la poignée de l'implantation suit les re-rendus de l'inspecteur
  // lien « réinitialiser tous les focus »
  function resetAllLink(){
    var lbl = $('.focus-tgl'); if (!lbl) return;
    var a = $('.fe-reset-all');
    var fo = loadFO(), n = Object.keys(fo).filter(function(k){ var v = fo[k]; return k !== '+' && v && (v.rot != null || v.aim != null || v.throw != null || v.beam != null); }).length;
    if (!n){ if (a) a.remove(); return; }
    if (!a){ a = el('button', { 'class': 'fe-reset-all', type: 'button' }); lbl.parentNode.insertBefore(a, lbl.nextSibling); a.onclick = function(){
      var o2 = loadFO(); Object.keys(o2).forEach(function(k){ if (k === '+') return; ['rot','aim','throw','beam'].forEach(function(p){ delete o2[k][p]; }); if (!Object.keys(o2[k]).length) delete o2[k]; }); saveFO(o2);
      F.forEach(function(f, i){ if (f._add != null) return; if (f._orig){ var o = f._orig; if (f.rot !== o.rot || f.aim !== o.aim || f.throw !== o.throw || f.beam !== o.beam){ f.rot = o.rot; f.aim = o.aim; f.throw = o.throw; f.beam = o.beam; refreshFx(i); } } });
      if (window.GE && GE.moved) GE.moved();
      if (CUR >= 0){ showHandle(CUR); if (BOX) BOX._set(F[CUR]); } resetAllLink(); toast('Focus remis comme sur le plan.'); }; }
    a.textContent = '↺ ' + n + ' focus modifié' + (n > 1 ? 's' : '') + ' — réinitialiser';
  }
  resetAllLink();
  function applyFO(o){
    saveFO(o || {});
    F.forEach(function(f, i){
      var ori = f._orig || {}, v = (o || {})[fkey(f)] || {}, before = [f.rot, f.aim, f.throw, f.beam].join();
      f.rot = v.rot != null ? v.rot : ori.rot; f.aim = v.aim != null ? v.aim : ori.aim; f.throw = v.throw != null ? v.throw : ori.throw; f.beam = v.beam != null ? v.beam : ori.beam;
      if ([f.rot, f.aim, f.throw, f.beam].join() !== before) refreshFx(i);
    });
    if (CUR >= 0){ showHandle(CUR); if (BOX && BOX.isConnected) BOX._set(F[CUR]); }
    resetAllLink();
  }
  // (import CSV : voir « CSV DU PATCH » plus bas)

  /* ════════ 5. ÉDITION DU GRILL (placement) ════════ */
  F.forEach(function(f){ f._bx = f.x; f._by = f.y; });
  var GE = window.GE = { on: false, drag: false };
  function svgP(svg, ev){ var pt = svg.createSVGPoint(); pt.x = ev.clientX; pt.y = ev.clientY; return pt.matrixTransform(svg.getScreenCTM().inverse()); }
  function moveFx(idx){
    var f = F[idx], g = groups[idx], dx = f.x - f._bx, dy = f.y - f._by;
    if (dx || dy) g.setAttribute('transform', 'translate(' + dx + ' ' + dy + ')'); else g.removeAttribute('transform');
    refreshFx(idx);
    var tr = document.querySelector('#ptb tr[data-i="' + idx + '"]'); if (tr && tr.lastChild) tr.lastChild.textContent = meters(f);
  }
  GE.moved = function(){ F.forEach(function(f, i){ if (f.x !== f._bx || f.y !== f._by) moveFx(i); }); };
  GE.moved();
  // perches : libellés du plan (P1 / U1…, Service, contre / mid / face…)
  var PIPES = [];
  Array.prototype.forEach.call(svgs.grill.children, function(n){
    if (n.tagName !== 'text') return; var t = n.textContent.trim(), x = +n.getAttribute('x'), y = +n.getAttribute('y');
    if ((n.getAttribute('text-anchor') === 'end' && x < 360 && t.length < 14) || /^Public/.test(t)) PIPES.push({ lbl: t.replace(/\s*·.*$/, ''), y: y - 4 });
  });
  function nearestPipe(y){ var b = null; PIPES.forEach(function(p){ if (!b || Math.abs(p.y - y) < Math.abs(b.y - y)) b = p; }); return b ? b.lbl : ''; }
  function snap(idx, nx, ny){
    var bx = null, by = null;
    F.forEach(function(o, j){ if (j === idx || o.v !== 'grill') return;
      if (Math.abs(o.x - nx) < 6 && (bx == null || Math.abs(o.x - nx) < Math.abs(bx - nx))) bx = o.x;
      if (Math.abs(o.y - ny) < 6 && (by == null || Math.abs(o.y - ny) < Math.abs(by - ny))) by = o.y; });
    return { x: bx != null ? bx : nx, y: by != null ? by : ny };
  }
  function geRotate(idx, d){ var f = F[idx]; f.rot = norm((f.rot || 0) + d); refreshFx(idx); storeFx(idx); showHandle(idx); if (BOX && BOX.isConnected) BOX._set(f); fillPlace(idx); }
  function geRemove(idx){
    var f = F[idx], o = loadFO(), k = fkey(f);
    if (f._add != null){ if (o['+'] && o['+'][f._add]) o['+'][f._add].del = true; }
    else { o[k] = o[k] || {}; o[k].hide = true; }
    saveFO(o); clear();
    groups[idx].style.display = 'none'; var fz = document.querySelector('.focus[data-i="' + idx + '"]'); if (fz) fz.style.display = 'none';
    var tr = document.querySelector('#ptb tr[data-i="' + idx + '"]'); if (tr) tr.style.display = 'none';
    toast('Projecteur retiré du grill' + (f.uni === 'G' ? ' (circuit ' + f.addr + ')' : ' (' + f.addr + ')') + '.', [{ t: 'Annuler', f: function(){
      var o2 = loadFO(); if (f._add != null){ if (o2['+'] && o2['+'][f._add]) delete o2['+'][f._add].del; } else if (o2[k]){ delete o2[k].hide; if (!Object.keys(o2[k]).length) delete o2[k]; }
      saveFO(o2); groups[idx].style.display = ''; if (fz) fz.style.display = ''; if (tr) tr.style.display = ''; } }], 8000);
  }
  function fidRule(t, uni, addr){
    if (uni === 'G'){ var ex = F.find(function(f){ return f.uni === 'G' && f.fid && /^\d+$/.test(f.addr); }); return ex ? ex.fid - (+ex.addr) + (+addr) : null; }
    return (typeof FID !== 'undefined' && FID[addr]) || null;
  }
  function geAdd(t, addr, x, y, extra){
    var ty = T[t], grad = ty.mode === 'Gradateur', uni;
    addr = String(addr || '').trim();
    if (grad){ if (!/^\d+$/.test(addr)) throw new Error('indiquer un numéro de circuit'); uni = 'G'; }
    else { var m = /^(\d+)\.(\d+)$/.exec(addr); if (!m) throw new Error('indiquer une adresse U.AAA (ex. 2.300)'); uni = +m[1]; if (!UC[uni]) throw new Error('univers ' + uni + ' inconnu sur ce plan'); addr = m[1] + '.' + String(+m[2]).padStart(3, '0'); }
    var o = loadFO(); o['+'] = o['+'] || [];
    var a = { t: t, uni: uni, addr: addr, x: Math.round(x), y: Math.round(y), rot: 0, pos: nearestPipe(y) };
    var fid = fidRule(t, uni, addr); if (fid) a.fid = fid;
    if (extra) for (var k in extra) if (extra[k] != null && extra[k] !== '') a[k] = extra[k];
    o['+'].push(a); saveFO(o); return o['+'].length - 1;
  }
  function geReload(selKey){ try { sessionStorage.setItem('ge-on', '1'); if (selKey != null) sessionStorage.setItem('ge-sel', String(selKey)); } catch(e){} location.reload(); }
  // barre d'outils
  var tabsBar = $('.tabs'), geBtn = el('button', { type: 'button', id: 'geBtn', 'class': 'ge-btn', title: 'Déplacer, tourner, ajouter ou retirer des projecteurs du grill' });
  geBtn.textContent = '✎ Éditer le grill';
  if (tabsBar) tabsBar.appendChild(geBtn);
  var geBar = el('div', { id: 'geTools', 'class': 'ge-tools' });
  var plotArea = $('.plot-area'); if (plotArea) plotArea.insertBefore(geBar, plotArea.firstChild);
  var tsel = el('select', { id: 'geType', 'aria-label': 'Type de projecteur à ajouter' }, geBar);
  Object.keys(T).sort(function(a, b){ return T[a].n.localeCompare(T[b].n); }).forEach(function(k){ if (k === 'ext') return; var op = el('option', { value: k }, tsel); op.textContent = T[k].n; });
  tsel.value = T.pc650 ? 'pc650' : Object.keys(T)[0];
  var tadr = el('input', { id: 'geAddr', placeholder: 'circuit (ex. 24) ou U.AAA', size: 18 }, geBar);
  function phAddr(){ tadr.placeholder = T[tsel.value].mode === 'Gradateur' ? 'n° de circuit (ex. 24)' : 'adresse U.AAA (ex. 2.300)'; }
  tsel.onchange = phAddr; phAddr();
  var bAdd = el('button', { type: 'button' }, geBar); bAdd.textContent = '+ Ajouter';
  bAdd.onclick = function(){ try { var vb = svgs.grill.viewBox.baseVal; var k = geAdd(tsel.value, tadr.value, OX, vb.y + vb.height * .45); geReload('+' + k); } catch(e){ toast(esc(e.message)); } };
  var bL = el('button', { type: 'button', title: 'Tourner −15° (Maj+R)' }, geBar); bL.textContent = '⟲';
  var bR = el('button', { type: 'button', title: 'Tourner +15° (R)' }, geBar); bR.textContent = '⟳';
  var bDel = el('button', { type: 'button', title: 'Retirer le projecteur sélectionné (Suppr)' }, geBar); bDel.textContent = 'Retirer';
  var bRes = el('button', { type: 'button', title: 'Remettre tous les projecteurs du grill comme sur le plan imprimé (les focus sont gardés)' }, geBar); bRes.textContent = '↺ Plan imprimé';
  function selIdx(){ return (CUR >= 0 && F[CUR].v === 'grill') ? CUR : -1; }
  bL.onclick = function(){ var i = selIdx(); if (i >= 0) geRotate(i, -15); };
  bR.onclick = function(){ var i = selIdx(); if (i >= 0) geRotate(i, 15); };
  bDel.onclick = function(){ var i = selIdx(); if (i >= 0) geRemove(i); };
  bRes.onclick = function(){ var o = loadFO(); Object.keys(o).forEach(function(k){ if (k === '+'){ delete o[k]; return; } if (k.indexOf('grill|') !== 0) return; delete o[k].x; delete o[k].y; delete o[k].hide; if (!Object.keys(o[k]).length) delete o[k]; }); saveFO(o); geReload(); };
  function geSet(on){
    GE.on = on; document.body.classList.toggle('ge-on', on); geBtn.classList.toggle('on', on);
    geBtn.textContent = on ? '✓ Terminer l\'édition' : '✎ Éditer le grill';
    if (CUR >= 0) pick(CUR);
  }
  geBtn.onclick = function(){ geSet(!GE.on); };
  var _show = show;
  show = function(v){ _show(v); geBtn.style.display = v === 'grill' ? '' : 'none'; if (v !== 'grill' && GE.on) geSet(false); };
  // glisser-déposer
  svgs.grill.addEventListener('pointerdown', function(ev){
    if (!GE.on || ev.button > 0) return; var g = ev.target.closest && ev.target.closest('.fixture-group'); if (!g) return;
    var idx = groups.indexOf(g); if (idx < 0 || F[idx].v !== 'grill') return;
    ev.preventDefault(); var f = F[idx], p0 = svgP(svgs.grill, ev), ox = f.x, oy = f.y, moved = false;
    function mv(e2){ var p = svgP(svgs.grill, e2); if (!moved && Math.hypot(p.x - p0.x, p.y - p0.y) < 3) return; moved = true; GE.drag = true;
      var nx = ox + p.x - p0.x, ny = oy + p.y - p0.y; if (!e2.shiftKey){ var s2 = snap(idx, nx, ny); nx = s2.x; ny = s2.y; }
      f.x = Math.round(nx); f.y = Math.round(ny); moveFx(idx); if (CUR === idx){ showHandle(idx); fillPlace(idx); } }
    function up(){ window.removeEventListener('pointermove', mv); window.removeEventListener('pointerup', up);
      if (moved){ storeFx(idx); setTimeout(function(){ GE.drag = false; }, 0); if (CUR !== idx) pick(idx); } }
    window.addEventListener('pointermove', mv); window.addEventListener('pointerup', up);
  }, true);
  svgs.grill.addEventListener('click', function(ev){ if (GE.drag){ ev.stopPropagation(); ev.preventDefault(); GE.drag = false; } }, true);
  document.addEventListener('keydown', function(ev){
    if (!GE.on || /INPUT|SELECT|TEXTAREA/.test(document.activeElement.tagName)) return; var i = selIdx(); if (i < 0) return;
    if (ev.key === 'r' || ev.key === 'R'){ ev.preventDefault(); geRotate(i, ev.shiftKey ? -15 : 15); }
    else if (ev.key === 'Delete' || ev.key === 'Backspace'){ ev.preventDefault(); geRemove(i); }
  });
  // bloc « Placement » dans l'inspecteur
  var PBOX = null;
  function fillPlace(idx){ if (PBOX && PBOX.isConnected && PBOX._i === idx) PBOX._set(); }
  function addPlace(idx){
    PBOX = null; var f = F[idx]; if (!GE.on || f.v !== 'grill') return;
    var host = $('#ib .ib') || $('#ib'), b = el('div', { 'class': 'fe-box' }); host.insertBefore(b, host.querySelector('.fe-box'));
    el('div', { 'class': 'fe-t' }, b).textContent = 'Placement (grill)';
    var r = el('div', { 'class': 'fe-r' }, b);
    function row(lbl, step, get, setv){ el('span', null, r).textContent = lbl; var x = el('input', { type: 'number', step: step }, r); x.value = get(); x.addEventListener('input', function(){ var n = parseFloat(x.value); if (isNaN(n)) return; setv(n); moveFx(idx); storeFx(idx); showHandle(idx); if (BOX && BOX.isConnected) BOX._set(f); pp.textContent = nearestPipe(f.y); }); return { i: x, g: get }; }
    var rows = [
      row('X (m, − = jardin)', .05, function(){ return ((f.x - OX) / PPM).toFixed(2); }, function(n){ f.x = Math.round(OX + n * PPM); }),
      row('Y (m)', .05, function(){ return ((f.y - OY) / PPM).toFixed(2); }, function(n){ f.y = Math.round(OY + n * PPM); }),
      row('Rotation symbole (°)', 15, function(){ return f.rot || 0; }, function(n){ f.rot = norm(n); })];
    el('span', null, r).textContent = 'Perche la plus proche'; var pp = el('span', null, r); pp.textContent = nearestPipe(f.y);
    var bt = el('div', null, b);
    var b1 = el('button', { type: 'button' }, bt); b1.textContent = 'Retirer'; b1.onclick = function(){ geRemove(idx); };
    if (f._add == null){ var b2 = el('button', { type: 'button', style: 'margin-left:6px' }, bt); b2.textContent = 'Position d\'origine'; b2.onclick = function(){ f.x = f._orig.x; f.y = f._orig.y; f.rot = f._orig.rot; moveFx(idx); storeFx(idx); showHandle(idx); b._set(); if (BOX && BOX.isConnected) BOX._set(f); }; }
    b._i = idx; b._set = function(){ rows.forEach(function(q){ if (document.activeElement !== q.i) q.i.value = q.g(); }); pp.textContent = nearestPipe(f.y); };
    PBOX = b;
  }
  var _pick2 = pick;
  pick = function(idx){ _pick2(idx); if (!PL.on) addPlace(idx); };
  // retour après un ajout / un import
  (function(){ var on = null, s2 = null; try { on = sessionStorage.getItem('ge-on'); s2 = sessionStorage.getItem('ge-sel'); sessionStorage.removeItem('ge-on'); sessionStorage.removeItem('ge-sel'); } catch(e){}
    if (on){ show('grill'); geSet(true); if (s2){ var i = F.findIndex(function(f){ return fkey(f) === s2; }); if (i >= 0){ pick(i); var pa = $('.plot-area'); if (pa) pa.scrollIntoView({ block: 'start' }); } } } })();

  /* ════════ CSV DU PATCH : export / import (focus + placement) ════════ */
  var CSVCOLS = ['fixture_id','nom','instances','type','mode','univers','adresse_debut','adresse_fin','canaux','plan','position','x_m','y_m','rotation_symbole','orientation_deg','portee_m','ouverture_deg','ref','modifie','grouping','grouping_id','note'];
  function modif(f){
    if (f._add != null) return 'ajouté'; var o = f._orig || {}, m = [];
    if (f.x !== o.x || f.y !== o.y || (f.rot || 0) !== (o.rot || 0)) m.push('placement');
    if (f.aim !== o.aim || f.throw !== o.throw || f.beam !== o.beam || ((f.rot || 0) !== (o.rot || 0) && !usesAim(f) && BEAM[f.t])) m.push('focus');
    return m.join(' + ');
  }
  function patchCsvOut(){
    var L = [csvLine(CSVCOLS)];
    var ord = F.map(function(f, i){ return i; }).sort(function(a, b){ return addrKey(F[a]) - addrKey(F[b]) || F[a].x - F[b].x; });
    ord.forEach(function(i){
      var f = F[i], ty = T[f.t], gr = f.uni === 'G', p = gr ? null : f.addr.split('.'), fp = Math.max(ty.fp || 1, 1), bm = !!BEAM[f.t];
      L.push(csvLine([f.fid || '', f.name || '', gr ? '' : instRange(f), ty.n, ty.mode, gr ? 'GRAD' : 'U' + f.uni, gr ? 'circuit ' + f.addr : f.addr,
        gr ? '' : p[0] + '.' + String(+p[1] + fp - 1).padStart(3, '0'), gr ? '' : (ty.fp || ''), f.v === 'grill' ? 'Grill' : 'Sol', f.pos,
        dec((f.x - OX) / PPM), dec((f.y - OY) / PPM), norm(f.rot || 0), bm ? norm(aimDeg(f)) : '', bm ? dec((f.throw || 1) * FOCUS_LEN / PPM) : '', bm ? beamOf(f) : '',
        fkey(f), modif(f), f.grp ? f.grp[0] : '', f.grp ? f.grp[1] : '', f.note || '']));
    });
    csvDownload((SHORT === 'Jack Jack' ? 'JackJack_patch_26-27' : 'ToiToi_patch') + '.csv', L);
  }
  function patchCsvIn(txt){
    var rows = csvParse(txt).filter(function(r){ return r.length > 1 && (r[0] || '')[0] !== '#'; });
    if (!rows.length) throw new Error('fichier vide');
    var h = rows[0].map(function(x){ return x.trim().toLowerCase(); }), ix = {};
    CSVCOLS.forEach(function(c){ ix[c] = h.indexOf(c); });
    if (ix.orientation_deg < 0 && ix.x_m < 0) throw new Error('colonnes du patch introuvables (exporter d\'abord le patch en CSV)');
    function g(r, c){ return ix[c] >= 0 ? (r[ix[c]] || '').trim() : ''; }
    var byRef = {}; F.forEach(function(f, i){ byRef[fkey(f)] = i; });
    var byName = {}; Object.keys(T).forEach(function(k){ byName[T[k].n.toLowerCase()] = k; });
    var n = 0, added = 0, changed = {};
    rows.slice(1).forEach(function(r){
      var ref = g(r, 'ref'), cand = [];
      if (ix.ref >= 0 && ref){ if (byRef[ref] != null) cand = [byRef[ref]]; else return; }
      else if (ix.ref >= 0 && !ref && g(r, 'plan').toLowerCase() === 'grill'){
        // nouvelle ligne sans réf. : projecteur ajouté au grill
        var t = byName[g(r, 'type').toLowerCase()]; if (!t) return;
        var ad = g(r, 'adresse_debut').replace(/^circuit\s*/i, ''), xm = num(g(r, 'x_m')), ym = num(g(r, 'y_m'));
        if (isNaN(xm) || isNaN(ym)) return;
        try { geAdd(t, ad, OX + xm * PPM, OY + ym * PPM, { rot: num(g(r, 'rotation_symbole')) || 0, pos: g(r, 'position') }); added++; } catch(e){}
        return;
      } else {
        F.forEach(function(f, i){ var plan = f.v === 'grill' ? 'grill' : 'sol', ad = f.uni === 'G' ? 'circuit ' + f.addr : f.addr;
          if (g(r, 'plan').toLowerCase() === plan && g(r, 'adresse_debut') === ad && Math.abs(num(g(r, 'x_m')) - (f.x - OX) / PPM) < .02 && Math.abs(num(g(r, 'y_m')) - (f.y - OY) / PPM) < .02) cand.push(i); });
      }
      cand.forEach(function(i){
        var f = F[i], v;
        if (ix.ref >= 0 && f.v === 'grill'){
          v = num(g(r, 'x_m')); if (!isNaN(v)){ var nx = Math.round(OX + v * PPM); if (Math.abs(nx - f.x) > 1) f.x = nx; }
          v = num(g(r, 'y_m')); if (!isNaN(v)){ var ny = Math.round(OY + v * PPM); if (Math.abs(ny - f.y) > 1) f.y = ny; }
        }
        v = num(g(r, 'rotation_symbole')); if (!isNaN(v) && norm(v) !== norm(f.rot || 0)) f.rot = norm(v);
        if (BEAM[f.t]){
          v = num(g(r, 'orientation_deg')); if (!isNaN(v)){ if (usesAim(f)) f.aim = norm(v); else if (ix.rotation_symbole < 0 && norm(v) !== norm(f.rot || 0)) f.rot = norm(v); }
          v = num(g(r, 'portee_m')); if (!isNaN(v) && v > 0){ var th = Math.round(v * PPM / FOCUS_LEN * 1000) / 1000; if (Math.abs(th - (f.throw || 1)) > .004) f.throw = th; }
          v = num(g(r, 'ouverture_deg')); if (!isNaN(v) && v > 0 && v !== beamOf(f)) f.beam = v === BEAM[f.t] ? undefined : v;
        }
        changed[i] = 1; n++;
      });
    });
    Object.keys(changed).forEach(function(i){ i = +i; moveFx(i); storeFx(i); });
    if (CUR >= 0){ showHandle(CUR); if (BOX && BOX.isConnected) BOX._set(F[CUR]); fillPlace(CUR); }
    return { n: n, added: added };
  }
  var pc = $('#patchCsv');
  if (pc){
    pc.onclick = patchCsvOut; pc.title = 'Patch complet avec placement et focus (modifiable dans un tableur, puis « ⬆ Import CSV »)';
    var fi = el('input', { type: 'file', id: 'focusCsvFile', accept: '.csv,text/csv', style: 'display:none' }, document.body);
    var ib2 = el('button', { type: 'button', id: 'focusCsvIn', title: 'Recharger placement et focus depuis un CSV du patch exporté puis modifié. Une ligne Grill sans « ref » ajoute un projecteur.', style: pc.getAttribute('style') + ';margin-left:6px' });
    ib2.textContent = '⬆ Import CSV';
    var wrap = el('span'); pc.parentNode.insertBefore(wrap, pc); wrap.appendChild(pc); wrap.appendChild(ib2);
    ib2.onclick = function(){ fi.click(); };
    fi.onchange = function(){ var fl = fi.files[0]; if (!fl) return; var rd = new FileReader(); rd.onload = function(){
      try { var r = patchCsvIn(rd.result);
        if (r.added){ try { sessionStorage.setItem('x-msg', r.n + ' projecteurs mis à jour, ' + r.added + ' ajoutés depuis le CSV.'); } catch(e){} geReload(); return; }
        toast(r.n + ' projecteurs mis à jour depuis le CSV.'); } catch(e){ toast('Import impossible : ' + esc(e.message)); } };
      rd.readAsText(fl, 'utf-8'); fi.value = ''; };
  }
  (function(){ var m = null; try { m = sessionStorage.getItem('x-msg'); sessionStorage.removeItem('x-msg'); } catch(e){} if (m) toast(esc(m)); })();

  /* ════════ 6. EXPORT MVR (grandMA3) ════════ */
  var MVR = SHORT === 'Jack Jack' ? { dir: BASE + 'mvr/', gz: 5.5, cz: 6.5, hang: .25, sz: .2, tz: 1.5 } : null;
  var CRC = (function(){ var t = new Uint32Array(256); for (var n = 0; n < 256; n++){ var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; } return t; })();
  function crc32(u){ var c = 0xFFFFFFFF; for (var i = 0; i < u.length; i++) c = CRC[(c ^ u[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zipStore(files){ // [{name, data:Uint8Array}] → Blob (sans compression)
    var parts = [], cd = [], off = 0, d = new Date();
    var tm = (d.getHours() << 11) | (d.getMinutes() << 5) | (d.getSeconds() >> 1), dt = ((d.getFullYear() - 1980) << 9) | ((d.getMonth() + 1) << 5) | d.getDate();
    files.forEach(function(f){
      var nm = new TextEncoder().encode(f.name), c = crc32(f.data), n = f.data.length;
      var h = new DataView(new ArrayBuffer(30));
      h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(8, 0, true); h.setUint16(10, tm, true); h.setUint16(12, dt, true);
      h.setUint32(14, c, true); h.setUint32(18, n, true); h.setUint32(22, n, true); h.setUint16(26, nm.length, true); h.setUint16(28, 0, true);
      parts.push(new Uint8Array(h.buffer), nm, f.data);
      var e = new DataView(new ArrayBuffer(46));
      e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(10, 0, true); e.setUint16(12, tm, true); e.setUint16(14, dt, true);
      e.setUint32(16, c, true); e.setUint32(20, n, true); e.setUint32(24, n, true); e.setUint16(28, nm.length, true); e.setUint32(42, off, true);
      cd.push(new Uint8Array(e.buffer), nm); off += 30 + nm.length + n;
    });
    var cs = cd.reduce(function(a, b){ return a + b.length; }, 0), z = new DataView(new ArrayBuffer(22));
    z.setUint32(0, 0x06054b50, true); z.setUint16(8, files.length, true); z.setUint16(10, files.length, true); z.setUint32(12, cs, true); z.setUint32(16, off, true);
    return new Blob(parts.concat(cd, [new Uint8Array(z.buffer)]), { type: 'application/octet-stream' });
  }
  function uuid(){ var b = crypto.getRandomValues(new Uint8Array(16)), h = Array.prototype.map.call(b, function(x){ return ('0' + x.toString(16)).slice(-2); }).join('').toUpperCase(); return h.slice(0, 8) + '-' + h.slice(8, 12) + '-' + h.slice(12, 16) + '-' + h.slice(16, 20) + '-' + h.slice(20); }
  function vnorm(v){ var l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }
  function cross(a, b){ return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  // hauteur au sol : support de l'implantation (sur pied / surélevé, hauteur notée ou par défaut), sinon posé au sol
  function supZ(f){ var d = window.PL_SUP || { pied: 1.8, sur: 0.4 }; return f.sup === 'pied' ? (+f.h || d.pied) : f.sup === 'sur' ? (+f.h || d.sur) + MVR.sz : MVR.sz; }
  function mm(f){ return [(f.x - OX) / PPM * 1000, -(f.y - OY) / PPM * 1000, (f.v === 'grill' ? MVR.gz - MVR.hang : supZ(f)) * 1000]; }
  function matrixOf(list){
    var p = [0, 0, 0]; list.forEach(function(f){ var q = mm(f); p[0] += q[0]; p[1] += q[1]; p[2] += q[2]; }); p = p.map(function(v){ return v / list.length; });
    var f = list[0], u, v, w;
    if (BEAM[f.t]){ // projecteur fixe : axe du faisceau (−Z du GDTF) vers le point de focus, à hauteur de visage
      var e = endPoint(f), t = [(e.x - OX) / PPM * 1000, -(e.y - OY) / PPM * 1000, MVR.tz * 1000];
      var b = vnorm([t[0] - p[0], t[1] - p[1], t[2] - p[2]]); w = [-b[0], -b[1], -b[2]];
      u = cross([0, 0, 1], w); u = Math.hypot(u[0], u[1], u[2]) < 1e-6 ? [1, 0, 0] : vnorm(u); v = cross(w, u);
    } else {
      var r = (f.rot || 0) * Math.PI / 180, c = Math.cos(r), s = Math.sin(r);
      if (f.v === 'grill'){ u = [c, -s, 0]; v = [s, c, 0]; w = [0, 0, 1]; }      // suspendu (orientation GDTF par défaut)
      else { u = [c, -s, 0]; v = [-s, -c, 0]; w = [0, 0, -1]; }                  // posé au sol
    }
    function q(a){ return '{' + a.map(function(x){ return (Math.round(x * 1e6) / 1e6).toString(); }).join(',') + '}'; }
    return q(u) + q(v) + q(w) + q(p);
  }
  /* ── décor 3D de la salle (glTF binaire, en mètres, Y vers le haut comme le veut glTF) ── */
  function glb(boxes, rgba){
    // boxes : [[x0,y0,z0,x1,y1,z1], …] en coordonnées MVR (m, Z vers le haut) → glTF (x, z, −y)
    var P = [], N = [], I = [];
    var faces = [[0, 0, -1], [0, 0, 1], [0, -1, 0], [0, 1, 0], [-1, 0, 0], [1, 0, 0]];
    boxes.forEach(function(b){
      var x0 = Math.min(b[0], b[3]), x1 = Math.max(b[0], b[3]), y0 = Math.min(b[1], b[4]), y1 = Math.max(b[1], b[4]), z0 = Math.min(b[2], b[5]), z1 = Math.max(b[2], b[5]);
      faces.forEach(function(n){
        var ax = n[0] ? 0 : n[1] ? 1 : 2, s = n[ax] > 0, base = P.length / 3, pts = [];
        var lo = [x0, y0, z0], hi = [x1, y1, z1], fix = s ? hi[ax] : lo[ax], o = [0, 1, 2].filter(function(k){ return k !== ax; });
        [[0, 0], [1, 0], [1, 1], [0, 1]].forEach(function(c){ var v = [0, 0, 0]; v[ax] = fix; v[o[0]] = c[0] ? hi[o[0]] : lo[o[0]]; v[o[1]] = c[1] ? hi[o[1]] : lo[o[1]]; pts.push(v); });
        pts.forEach(function(v){ P.push(v[0], v[2], -v[1]); N.push(n[0], n[2], -n[1]); });
        // ordre des sommets : face tournée vers l'extérieur
        var e1 = [pts[1][0] - pts[0][0], pts[1][1] - pts[0][1], pts[1][2] - pts[0][2]], e2 = [pts[2][0] - pts[0][0], pts[2][1] - pts[0][1], pts[2][2] - pts[0][2]];
        var cr = cross(e1, e2), out = cr[0] * n[0] + cr[1] * n[1] + cr[2] * n[2] > 0;
        // la conversion (x, z, −y) est une rotation : l'orientation des faces est conservée
        if (out) I.push(base, base + 1, base + 2, base, base + 2, base + 3); else I.push(base, base + 2, base + 1, base, base + 3, base + 2);
      });
    });
    var pos = new Float32Array(P), nor = new Float32Array(N), idx = new Uint32Array(I);
    var mn = [Infinity, Infinity, Infinity], mx = [-Infinity, -Infinity, -Infinity];
    for (var i = 0; i < pos.length; i += 3) for (var k = 0; k < 3; k++){ mn[k] = Math.min(mn[k], pos[i + k]); mx[k] = Math.max(mx[k], pos[i + k]); }
    var bin = new Uint8Array(pos.byteLength + nor.byteLength + idx.byteLength);
    bin.set(new Uint8Array(pos.buffer), 0); bin.set(new Uint8Array(nor.buffer), pos.byteLength); bin.set(new Uint8Array(idx.buffer), pos.byteLength + nor.byteLength);
    var json = { asset: { version: '2.0', generator: 'plan feu Jack Jack' }, scene: 0, scenes: [{ nodes: [0] }], nodes: [{ mesh: 0 }],
      meshes: [{ primitives: [{ attributes: { POSITION: 0, NORMAL: 1 }, indices: 2, material: 0 }] }],
      materials: [{ pbrMetallicRoughness: { baseColorFactor: rgba, metallicFactor: 0, roughnessFactor: .9 } }],
      buffers: [{ byteLength: bin.length }],
      bufferViews: [{ buffer: 0, byteOffset: 0, byteLength: pos.byteLength, target: 34962 }, { buffer: 0, byteOffset: pos.byteLength, byteLength: nor.byteLength, target: 34962 }, { buffer: 0, byteOffset: pos.byteLength + nor.byteLength, byteLength: idx.byteLength, target: 34963 }],
      accessors: [{ bufferView: 0, componentType: 5126, count: pos.length / 3, type: 'VEC3', min: mn, max: mx }, { bufferView: 1, componentType: 5126, count: nor.length / 3, type: 'VEC3' }, { bufferView: 2, componentType: 5125, count: idx.length, type: 'SCALAR' }] };
    var js = new TextEncoder().encode(JSON.stringify(json)), jl = Math.ceil(js.length / 4) * 4, bl = Math.ceil(bin.length / 4) * 4;
    var out = new Uint8Array(12 + 8 + jl + 8 + bl), dv = new DataView(out.buffer);
    dv.setUint32(0, 0x46546C67, true); dv.setUint32(4, 2, true); dv.setUint32(8, out.length, true);
    dv.setUint32(12, jl, true); dv.setUint32(16, 0x4E4F534A, true); out.set(js, 20); for (var j = js.length; j < jl; j++) out[20 + j] = 0x20;
    dv.setUint32(20 + jl, bl, true); dv.setUint32(24 + jl, 0x004E4942, true); out.set(bin, 28 + jl);
    return out;
  }
  // d'après la fiche technique Jack Jack (2023) : scène 12 × 5,20 m, hauteur 0,80 m, cadre 8,25 m,
  // hauteur sous perche 5,50 m, 6 perches fixes, américaine face motorisée 9,40 m, perche backdrop 3,70 m.
  // Z = 0 au niveau du plateau ; la salle est à −0,80 m.
  function decorJJ(gz, cz){
    function X(px){ return (px - OX) / PPM; } function Y(py){ return -(py - OY) / PPM; }
    var objs = [], th = .2, ep = .02, nez = Y(524), fond = nez + 5.2, pz = gz + .025;
    var tube = [.75, .75, .78, 1], noir = [.06, .06, .07, 1], mur = [.12, .12, .13, 1];
    function tubeX(name, x0, x1, y, z){ objs.push({ n: name, c: tube, b: [[x0, y - .025, z - .025, x1, y + .025, z + .025]] }); }
    objs.push({ n: 'Plateau', c: [.16, .14, .12, 1], b: [[-6, fond, -.8, 6, nez, 0]] });
    objs.push({ n: 'Salle', c: [.22, .22, .24, 1], b: [[-6.2, nez, -.85, 6.2, nez - 11.25, -.8]] });
    objs.push({ n: 'Murs plateau', c: mur, b: [[-6.2, fond, 0, -6, nez, cz], [6, fond, 0, 6.2, nez, cz], [-6.2, fond + .2, 0, 6.2, fond, cz]] });
    // cadre de scène : ouverture 8,25 m
    objs.push({ n: 'Cadre de scène', c: mur, b: [[-6.2, nez + th / 2, 0, -4.125, nez - th / 2, cz], [4.125, nez + th / 2, 0, 6.2, nez - th / 2, cz], [-4.125, nez + th / 2, gz + .3, 4.125, nez - th / 2, cz]] });
    // pendrillons, rideau de fond sur perche (ouverture au mitard)
    objs.push({ n: 'Pendrillons', c: noir, b: [[105, 1090, 107], [113, 206, 279], [979, 1091, 249], [979, 1091, 358], [105, 270, 513], [930, 1095, 513]].map(function(p){ return [X(p[0]), Y(p[2]) - ep, 0, X(p[1]), Y(p[2]) + ep, gz]; }) });
    // 6 perches fixes à 5,50 m (P1 à P5 + service) et perche backdrop 3,70 m
    [[113, 'P1'], [202, 'P2'], [279, 'P3'], [358, 'P4'], [458, 'P5'], [498, 'Service']].forEach(function(p){ tubeX('Perche ' + p[1], X(100), X(1095), Y(p[0]), pz); });
    tubeX('Perche backdrop', -1.85, 1.85, Y(100), pz);
    // américaine face motorisée 9,40 m (mobile de 0 à 3,30 m du nez de scène)
    tubeX('Américaine face', -4.7, 4.7, Y(762), pz);
    objs.push({ n: 'Porteurs grill', c: [.42, .4, .36, 1], b: [305, 503, 700, 897].map(function(px){ return [X(px) - .05, Y(80), gz + .2, X(px) + .05, Y(708), gz + .4]; }) });
    objs.push({ n: 'Subs', c: [.05, .05, .05, 1], b: [[274, 468], [869, 468]].map(function(q){ return [X(q[0]), Y(q[1]), 0, X(q[0] + 56), Y(q[1] + 56), .6]; }) });
    return objs;
  }
  function addDecor(doc, layers, files, gz){
    var cz = Math.max(gz + 1, MVR.cz || 0), objs = decorJJ(gz, cz);
    var L = doc.createElement('Layer'); L.setAttribute('uuid', uuid()); L.setAttribute('name', 'Salle (décor)');
    var CL = doc.createElement('ChildList'); L.appendChild(CL);
    objs.forEach(function(o, i){
      var fn = 'decor_' + String(i + 1).padStart(2, '0') + '_' + o.n.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_') + '.glb';
      files.push({ name: fn, data: glb(o.b, o.c) });
      var so = doc.createElement('SceneObject'); so.setAttribute('uuid', uuid()); so.setAttribute('name', o.n);
      var m = doc.createElement('Matrix'); m.textContent = '{1,0,0}{0,1,0}{0,0,1}{0,0,0}'; so.appendChild(m);
      var gs = doc.createElement('Geometries'), g3 = doc.createElement('Geometry3D'); g3.setAttribute('fileName', fn); gs.appendChild(g3); so.appendChild(gs);
      CL.appendChild(so);
    });
    layers.appendChild(L);
    return objs.length;
  }
  // ── plateau du groupe : pratos et musiciens (avec instruments) de l'implantation en cours ──
  var PRATO_H = .4;   // hauteur des pratos (m)
  function addStage(doc, layers, files){
    if (typeof PL === 'undefined' || !PL.items) return 0;
    var its = PL.items.filter(function(it){ return it.t === 'prato' || it.t === 'mus'; }); if (!its.length) return 0;
    function X(px){ return (px - OX) / PPM; } function Y(py){ return -(py - OY) / PPM; }
    var pr = its.filter(function(it){ return it.t === 'prato'; });
    function onPr(m){ return pr.some(function(p){ var r = -(p.rot || 0) * Math.PI / 180, dx = X(m.x) - X(p.x), dy = Y(m.y) - Y(p.y), lx = dx * Math.cos(r) + dy * Math.sin(r), ly = -dx * Math.sin(r) + dy * Math.cos(r); return Math.abs(lx) <= 1 && Math.abs(ly) <= .5; }); }
    var L = doc.createElement('Layer'); L.setAttribute('uuid', uuid()); L.setAttribute('name', 'Plateau du groupe'); var CL = doc.createElement('ChildList'); L.appendChild(CL);
    function put(name, boxes, rgba, it, z){
      var fn = 'plateau_' + String(CL.childNodes.length + 1).padStart(2, '0') + '_' + name.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^\w]+/g, '_').slice(0, 40) + '.glb';
      files.push({ name: fn, data: glb(boxes, rgba) });
      var r = (it.rot || 0) * Math.PI / 180, c = Math.cos(r), sn = Math.sin(r), q = function(a){ return '{' + a.map(function(x){ return (Math.round(x * 1e6) / 1e6).toString(); }).join(',') + '}'; };
      var so = doc.createElement('SceneObject'); so.setAttribute('uuid', uuid()); so.setAttribute('name', name);
      var m = doc.createElement('Matrix'); m.textContent = q([c, -sn, 0]) + q([sn, c, 0]) + q([0, 0, 1]) + q([X(it.x) * 1000, Y(it.y) * 1000, z * 1000]); so.appendChild(m);
      var gs = doc.createElement('Geometries'), g3 = doc.createElement('Geometry3D'); g3.setAttribute('fileName', fn); gs.appendChild(g3); so.appendChild(gs); CL.appendChild(so); }
    pr.forEach(function(p, i){ put('Prato 2x1 ' + (i + 1), [[-1, -.5, 0, 1, .5, PRATO_H]], [.35, .3, .24, 1], p, 0); });
    its.filter(function(it){ return it.t === 'mus'; }).forEach(function(m){
      var ins = m.ins || '', b = [[-.25, -.15, 0, .25, .15, 1.45], [-.12, -.12, 1.45, .12, .12, 1.75]];   // silhouette (face au public = −Y local)
      if (/Batterie/.test(ins)) b.push([-.8, -1.5, 0, .8, -.3, .75], [-.25, .1, 0, .25, .5, .5]);        // fût + tabouret
      if (/Clavier/.test(ins)) b.push([-.7, -.8, 0, .7, -.45, .9]);
      if (/Machines|DJ/.test(ins)) b.push([-.6, -.75, 0, .6, -.35, .95]);
      if (/Contrebasse/.test(ins)) b.push([.2, -.5, 0, .6, -.2, 1.8]);
      if (/Chant/.test(ins) && !/Batterie/.test(ins)) b.push([-.02, -.55, 0, .02, -.5, 1.6]);                // pied de micro
      put('Musicien ' + (m.lbl || '') + (ins ? ' (' + ins + ')' : ''), b, [.42, .27, .55, 1], m, onPr(m) ? PRATO_H : 0); });
    layers.appendChild(L); return its.length; }
  function kid(n, tag){ for (var c = n.firstElementChild; c; c = c.nextElementSibling) if (c.localName === tag) return c; return null; }
  function setMatrix(doc, fx, val){ var m = kid(fx, 'Matrix'); if (!m){ m = doc.createElement('Matrix'); fx.insertBefore(m, fx.firstElementChild); } m.textContent = val; }
  // ── sol de l'implantation en cours (groupe affiché) : positions, rotations, patch ; IDs de fixture par type ──
  var SOLID = { painte: [111, 112], ledbeam: [209, 210, 211, 212], quad: [309, 310, 311, 312, 313, 314], funstripe: [1001, 1002, 1003, 1004, 1005, 1006], atomic: [601], smoke: [501], nonabeam: [1101, 1102, 1103, 1104], csm: [401, 402], blinder: [701, 702] };
  function solItems(){ if (typeof PL === 'undefined' || !PL.items || !PL.items.length) return null;
    var used = {}, out = [], pools = {}; Object.keys(SOLID).forEach(function(k){ pools[k] = SOLID[k].slice(); });
    var its = PL.items.filter(function(it){ return it.t !== 'ext' && T[it.t] && !T[it.t].son && !T[it.t].deco; });
    // d'abord ceux déjà reliés au show (même type + adresse que l'encodage de base), puis les autres dans l'ordre
    its.forEach(function(it){ if (it.uni === 'G') return; if (it.fid && pools[it.t] && pools[it.t].indexOf(it.fid) >= 0 && !used[it.fid]){ used[it.fid] = 1; out.push(Object.assign({}, it, { v: 'sol', fid: it.fid })); it._m = 1; } });
    its.forEach(function(it){ if (it._m){ delete it._m; return; }
      if (it.uni === 'G'){ if (/^\d+$/.test(String(it.addr))) out.push(Object.assign({}, it, { v: 'sol', fid: 900 + (+it.addr) })); return; }
      var p = pools[it.t] || (pools[it.t] = []), fid = p.filter(function(x){ return !used[x]; })[0];
      if (!fid){ var mx = Math.max.apply(null, (SOLID[it.t] || [990]).concat(Object.keys(used).map(Number).filter(function(x){ return SOLID[it.t] && Math.floor(x / 100) === Math.floor(SOLID[it.t][0] / 100); }))); fid = mx + 1; while (used[fid]) fid++; }
      used[fid] = 1; out.push(Object.assign({}, it, { v: 'sol', fid: fid })); });
    return out; }
  // types absents du show : GDTF à déposer dans mvr/ ; le mode est lu dans le fichier (description.xml)
  var EXTRA = { nonabeam: { spec: 'Briteq@BT-NONABEAM.gdtf', ch: 45 }, smoke: { spec: 'Look Solutions@Unique 2.1.gdtf', ch: 2 } };
  function gdtfMode(buf, ch){ var u = new Uint8Array(buf), dv = new DataView(buf), i = u.length - 22; while (i > 0 && dv.getUint32(i, true) !== 0x06054b50) i--; if (i <= 0) return Promise.reject();
    var n = dv.getUint16(i + 10, true), p = dv.getUint32(i + 16, true);
    for (var k = 0; k < n; k++){ var meth = dv.getUint16(p + 10, true), cs = dv.getUint32(p + 20, true), nl = dv.getUint16(p + 28, true), el2 = dv.getUint16(p + 30, true), cl = dv.getUint16(p + 32, true), off = dv.getUint32(p + 42, true), nm = new TextDecoder().decode(u.subarray(p + 46, p + 46 + nl));
      if (nm === 'description.xml'){ var lnl = dv.getUint16(off + 26, true), lel = dv.getUint16(off + 28, true), data = u.subarray(off + 30 + lnl + lel, off + 30 + lnl + lel + cs);
        var txt = meth === 0 ? Promise.resolve(new TextDecoder().decode(data)) : new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text();
        return txt.then(function(x){ var d = new DOMParser().parseFromString(x, 'application/xml'), ms = Array.prototype.slice.call(d.getElementsByTagName('DMXMode'));
          var best = ms.filter(function(m){ return m.getElementsByTagName('DMXChannel').length === ch; })[0] || ms.filter(function(m){ return (m.getAttribute('Name') || '').indexOf(String(ch)) >= 0; })[0] || ms[0];
          if (!best) throw new Error('aucun mode'); return best.getAttribute('Name'); }); }
      p += 46 + nl + el2 + cl; }
    return Promise.reject(); }
  function loadExtra(){ return Promise.all(Object.keys(EXTRA).map(function(k){ var x = EXTRA[k]; x.ok = false;
    return fetch(MVR.dir + encodeURIComponent(x.spec)).then(function(r){ if (!r.ok) throw 0; return r.arrayBuffer(); }).then(function(b){ return gdtfMode(b, x.ch); }).then(function(m){ x.mode = m; x.ok = true; }, function(){}); })); }
  var GDTF_FULL = {
    'Robe@Robin LEDBeam 350.gdtf': { spec: 'Robe Lighting@Robin LEDBeam 350.gdtf', modes: { 'Mode 1': 'Mode 1 - Standard 16 - bit' } },                 // 22 canaux
    'Chauvet@COLORado 3 Quad Zoom.gdtf': { spec: 'Chauvet Professional@COLORado 3 Quad Zoom.gdtf', modes: { '16 channel': '16CH' } },                  // 16 canaux
    'Chauvet@Color Strike M.gdtf': { spec: 'Chauvet Professional@Color Strike M.gdtf', modes: { '30 channel': '30Ch Mode' } },                       // 30 canaux
    'Acme@Atom 3000.gdtf': { spec: 'Martin Professional@Atomic 3000 DMX.gdtf', modes: { '4 channel': '4 Channel' } },                                  // 4 canaux
    'Eurolite@Audience Blinder 2x100W LED COB WW.gdtf': { spec: 'Eurolite@Audience Blinder 2x100W LED COB WW (Jack Jack).gdtf', modes: { '4 channel': '4 channel' } },   // fait d'après le manuel Eurolite
    'Robe Lighting@Robin iPainte.gdtf': { spec: 'Black Light Design@Robe Robin Painte.gdtf', modes: { 'Mode 2 - enhanced gobo control': 'Mode 2 - enhanced gobo control' } }   // Painte, 45 canaux
  };
  function buildMvr(){
    return loadExtra().then(function(){ return fetch(MVR.dir + 'scene.xml'); }).then(function(r){ if (!r.ok) throw new Error('scene.xml introuvable'); return r.text(); }).then(function(xml){
      var doc = new DOMParser().parseFromString(xml, 'application/xml'), fx = Array.prototype.slice.call(doc.getElementsByTagName('Fixture'));
      var byFid = {}, solPL = solItems(); F.forEach(function(f){ if (solPL && f.v === 'sol') return; if (f.fid) (byFid[f.fid] = byFid[f.fid] || []).push(f); });
      if (solPL) solPL.forEach(function(f){ (byFid[f.fid] = byFid[f.fid] || []).push(f); });
      var solBase = {}; F.forEach(function(f){ if (f.v === 'sol' && f.fid) solBase[f.fid] = 1; });
      var solAddr = {}; if (solPL) solPL.forEach(function(f){ if (f.uni !== 'G') solAddr[f.fid] = f.addr; });
      var specOf = {}, seen = {}, placed = 0, removed = 0, created = 0, skipped = [], groupings = 0, renum = 0, newNodes = {};
      // projecteurs retirés du grill
      var hidden = {}, fo = loadFO(); Object.keys(fo).forEach(function(k){ if (fo[k] && fo[k].hide){ var a = k.split('|'); if (a[0] === 'grill' && typeof FID !== 'undefined' && FID[a[1]]) hidden[FID[a[1]]] = 1; } });
      var anyNode = fx.find(function(n){ var a = kid(n, 'Addresses'); return a && a.firstElementChild && !kid(n, 'ChildList'); });
      fx.forEach(function(n){
        var id = kid(n, 'FixtureID'), fid = id ? +id.textContent.trim() : 0;
        if (typeof GRP !== 'undefined'){ var gp = GRP.find(function(g){ return g[0] === n.getAttribute('name'); }); var gs = kid(n, 'GDTFSpec'); if (gp && gs && /Grouping/.test(gs.textContent)){ if (!id){ id = doc.createElement('FixtureID'); n.insertBefore(id, kid(n, 'UnitNumber') || null); } if (id.textContent.trim() !== String(gp[1])){ id.textContent = gp[1]; groupings++; } return; } }
        if (!fid) return;
        if (typeof FIDMAP === 'function' && FIDMAP(fid) !== fid){ fid = FIDMAP(fid); id.textContent = fid; var idn = kid(n, 'FixtureIDNumeric'); if (idn) idn.textContent = fid; renum++; }
        if (hidden[fid] && !byFid[fid]){ n.parentNode.removeChild(n); removed++; return; }
        if (solPL && solBase[fid] && !byFid[fid]){ n.parentNode.removeChild(n); removed++; return; }   // au sol de base, mais pas dans cette implantation
        var list = byFid[fid]; if (!list) return;
        seen[fid] = 1; var sp = kid(n, 'GDTFSpec'); if (sp) specOf[list[0].t] = { spec: sp.textContent, node: n };
        if (solAddr[fid]){ var ad0 = kid(n, 'Addresses'), pa0 = solAddr[fid].split('.'); if (ad0 && pa0.length === 2){ ad0.textContent = ''; var a0 = doc.createElement('Address'); a0.setAttribute('break', '0'); a0.textContent = String((+pa0[0] - 1) * 512 + (+pa0[1])); ad0.appendChild(a0); } }
        if (list.length > 1 && list.every(function(f){ return f.uni === 'G'; })){   // même circuit gradué pour plusieurs projecteurs (2 ACL, 2 Versatile…) : un projecteur par position, même adresse
          setMatrix(doc, n, matrixOf([list[0]]));
          list.slice(1).forEach(function(f, k){ var c = n.cloneNode(true); c.setAttribute('uuid', uuid()); c.setAttribute('name', n.getAttribute('name') + ' (' + (k + 2) + ')');
            var ci = kid(c, 'FixtureID'); if (ci) ci.textContent = ''; var cn = kid(c, 'FixtureIDNumeric'); if (cn) cn.textContent = '0'; var cc = kid(c, 'ChildList'); if (cc) c.removeChild(cc);
            setMatrix(doc, c, matrixOf([f])); n.parentNode.insertBefore(c, n.nextSibling); placed++; });
        } else setMatrix(doc, n, matrixOf(list));
        placed++;
      });
      // projecteurs DMX ajoutés : copie d'une fixture du même type
      Object.keys(byFid).forEach(function(fid){ if (seen[fid]) return; var list = byFid[fid], f = list[0]; if (f.uni === 'G') return;
        var mdl = specOf[f.t];
        if (!mdl && EXTRA[f.t] && EXTRA[f.t].ok && anyNode){ mdl = { node: anyNode, spec: EXTRA[f.t].spec, mode: EXTRA[f.t].mode }; }
        if (!mdl){ skipped.push('#' + fid + ' ' + T[f.t].n + (EXTRA[f.t] ? ' (déposer « ' + EXTRA[f.t].spec + ' » dans mvr/)' : '')); return; }
        var n = mdl.node.cloneNode(true);
        if (mdl.mode){ var gs1 = kid(n, 'GDTFSpec'), gm1 = kid(n, 'GDTFMode'); if (gs1) gs1.textContent = mdl.spec; if (gm1) gm1.textContent = mdl.mode; } n.setAttribute('uuid', uuid()); n.setAttribute('name', T[f.t].n.replace(/^(Robe|Chauvet|Martin|OXO|Eurolite) /, '') + ' ' + fid);
        kid(n, 'FixtureID').textContent = fid; var fn = kid(n, 'FixtureIDNumeric'); if (fn) fn.textContent = fid;
        var ad = kid(n, 'Addresses'), pa = f.addr.split('.'); if (ad){ ad.textContent = ''; var a = doc.createElement('Address'); a.setAttribute('break', '0'); a.textContent = String((+pa[0] - 1) * 512 + (+pa[1])); ad.appendChild(a); }
        var cl = kid(n, 'ChildList'); if (cl) n.removeChild(cl);
        setMatrix(doc, n, matrixOf(list)); var root = doc.getElementsByTagName('Layer')[0]; root = root && kid(root, 'ChildList'); (root || mdl.node.parentNode).appendChild(n); newNodes[fid] = n; created++; });
      var extra = [], ndec = 0; var lay = doc.getElementsByTagName('Layers')[0]; if (lay && MVR.decor !== false) ndec = addDecor(doc, lay, extra, MVR.gz); if (lay && MVR.stage) ndec += addStage(doc, lay, extra);
      // sous-groupings absents du show (projecteurs créés) : on les crée
      var allFx = function(){ return Array.prototype.slice.call(doc.getElementsByTagName('Fixture')); };
      var gModel = allFx().find(function(n){ var sp = kid(n, 'GDTFSpec'); return sp && /Grouping/.test(sp.textContent); });
      if (typeof GRP !== 'undefined' && gModel) GRP.forEach(function(g){
        if (g[2] === 'G' || allFx().some(function(n){ return n.getAttribute('name') === g[0]; })) return;
        var mem = g[2].map(function(id){ return newNodes[id]; }).filter(Boolean); if (!mem.length) return;
        var gn = gModel.cloneNode(true); gn.setAttribute('uuid', uuid()); gn.setAttribute('name', g[0]);
        var gi = kid(gn, 'FixtureID'); if (gi) gi.textContent = g[1];
        var gcl = kid(gn, 'ChildList'); if (gcl) gn.removeChild(gcl); gcl = doc.createElement('ChildList'); gn.appendChild(gcl);
        mem[0].parentNode.insertBefore(gn, mem[0]); mem.forEach(function(n){ gcl.appendChild(n); }); groupings++;
      });
      // groupings de famille (x00) : on regroupe les sous-groupings dedans
      if (typeof GFAM !== 'undefined') GFAM.forEach(function(fm){
        var subs = allFx().filter(function(n){ var sp = kid(n, 'GDTFSpec'); return n.parentNode && sp && /Grouping/.test(sp.textContent) && fm[2].indexOf(n.getAttribute('name')) >= 0; });
        if (!subs.length) return;
        var par = subs[0].cloneNode(true); par.setAttribute('uuid', uuid()); par.setAttribute('name', fm[0]);
        var pid = kid(par, 'FixtureID'); if (pid) pid.textContent = fm[1];
        var pcl = kid(par, 'ChildList'); if (pcl) par.removeChild(pcl); pcl = doc.createElement('ChildList'); par.appendChild(pcl);
        subs[0].parentNode.insertBefore(par, subs[0]);
        subs.forEach(function(n){ pcl.appendChild(n); }); groupings++;
      });
      // profils GDTF complets (GDTF Share) à la place des profils réduits de l'export console : même nombre de canaux, mode correspondant
      var nRep = 0; Array.prototype.forEach.call(doc.getElementsByTagName('Fixture'), function(n){ var gs = kid(n, 'GDTFSpec'), gm = kid(n, 'GDTFMode'); if (!gs || !gm) return;
        var r = GDTF_FULL[gs.textContent.trim()], m = r && r.modes[gm.textContent.trim()]; if (!m) return; gs.textContent = r.spec; gm.textContent = m; nRep++; });
      if (MVR.flat){   // ChamSys MagicQ et autres : sans les groupings grandMA3 (projecteurs remontés à la place du grouping)
        var unwrap = function(){ var g = allFx().find(function(n){ var sp = kid(n, 'GDTFSpec'); return sp && /Grouping/.test(sp.textContent); }); if (!g) return false;
          var cl = kid(g, 'ChildList'); while (cl && cl.firstElementChild) g.parentNode.insertBefore(cl.firstElementChild, g); g.parentNode.removeChild(g); return true; };
        while (unwrap()); groupings = 0; }
      var out = new XMLSerializer().serializeToString(doc);
      if (!/^<\?xml/.test(out)) out = '<?xml version="1.0" encoding="UTF-8"?>\n' + out;
      var specs = {}; Array.prototype.forEach.call(doc.getElementsByTagName('GDTFSpec'), function(s){ var t = s.textContent.trim(); if (t) specs[t] = 1; });
      return Promise.all(Object.keys(specs).map(function(nm){ return fetch(MVR.dir + encodeURIComponent(nm)).then(function(r){ if (!r.ok) throw new Error(nm + ' introuvable'); return r.arrayBuffer(); }).then(function(b){ return { name: nm, data: new Uint8Array(b) }; }); }))
        .then(function(gd){ return { blob: zipStore([{ name: 'GeneralSceneDescription.xml', data: new TextEncoder().encode(out) }].concat(gd, extra)), decor: ndec, placed: placed, removed: removed, created: created, skipped: skipped, groupings: groupings, renum: renum, full: nRep }; });
    });
  }
  window.buildMvr = buildMvr;
  function mvrDialog(){
    var g0 = 5.5; try { g0 = +localStorage.getItem('mvr-pipe-z') || 5.5; } catch(e){}
    var t = toast('<b>Export MVR</b> · hauteur sous perche (m) :', [], 0);
    var c0 = 6.5; try { c0 = +localStorage.getItem('mvr-ceil-z') || 6.5; } catch(e){}
    var inp = el('input', { type: 'number', step: '0.1', value: g0, style: 'flex:0;min-width:70px;width:70px' }); t.insertBefore(inp, t.lastChild);
    var lc = el('span'); lc.textContent = 'plafond (m) :'; t.insertBefore(lc, t.lastChild);
    var inc = el('input', { type: 'number', step: '0.1', value: c0, style: 'flex:0;min-width:70px;width:70px' }); t.insertBefore(inc, t.lastChild);
    var ld = el('label', { style: 'display:flex;gap:4px;align-items:center' }); var cd = el('input', { type: 'checkbox', checked: '', style: 'flex:0;min-width:0' }, ld); ld.appendChild(document.createTextNode('décor 3D')); t.insertBefore(ld, t.lastChild);
    var lp = el('label', { style: 'display:flex;gap:4px;align-items:center', title: 'Pratos et musiciens (avec instruments) du groupe affiché, dans un calque à part' }); var cp = el('input', { type: 'checkbox', style: 'flex:0;min-width:0' }, lp); lp.appendChild(document.createTextNode('plateau du groupe')); t.insertBefore(lp, t.lastChild);
    try { cp.checked = localStorage.getItem('mvr-stage') === '1'; } catch(e){}
    var lf = el('label', { style: 'display:flex;gap:4px;align-items:center', title: 'Pour Capture, ChamSys MagicQ et les autres logiciels : sans les groupings grandMA3 (ils ne lisent pas les projecteurs rangés dans un grouping)' }); var cf = el('input', { type: 'checkbox', style: 'flex:0;min-width:0' }, lf); lf.appendChild(document.createTextNode('Capture / MagicQ (sans groupings)')); t.insertBefore(lf, t.lastChild);
    var go = el('button', { 'class': 'go', type: 'button' }); go.textContent = '⬇ Télécharger'; t.insertBefore(go, t.lastChild);
    go.onclick = function(){
      MVR.gz = parseFloat(inp.value) || 5.5; MVR.cz = parseFloat(inc.value) || MVR.gz + 1; MVR.decor = cd.checked; MVR.stage = cp.checked; MVR.flat = cf.checked; try { localStorage.setItem('mvr-stage', cp.checked ? '1' : '0'); } catch(e){} try { localStorage.setItem('mvr-pipe-z', MVR.gz); localStorage.setItem('mvr-ceil-z', MVR.cz); } catch(e){}
      go.disabled = true; go.textContent = '…';
      buildMvr().then(function(r){
        var a = document.createElement('a'); a.href = URL.createObjectURL(r.blob); a.download = 'JackJack_' + new Date().toISOString().slice(0, 10) + (MVR.flat ? '_sans-groupings' : '') + '.mvr'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000);
        toast('MVR exporté : ' + r.placed + ' projecteurs placés' + (r.created ? ', ' + r.created + ' ajoutés' : '') + (r.removed ? ', ' + r.removed + ' retirés' : '') + (r.full ? ', ' + r.full + ' en profil GDTF complet' : '') + (r.groupings ? ', ' + r.groupings + ' groupings numérotés' : '') + (r.renum ? ', ' + r.renum + ' trad renumérotés en 9xx' : '') + (r.skipped.length ? '. Non exportés (type absent du show) : ' + esc(r.skipped.join(', ')) : '') + (r.decor ? ', décor 3D (' + r.decor + ' éléments)' : '') + '. Perches à ' + MVR.gz + ' m, focus visés à ' + MVR.tz + ' m au-dessus du plateau.', [], 12000);
      }).catch(function(e){ toast('Export MVR impossible : ' + esc(e.message)); });
    };
  }
  if (MVR && pc){ var mb = el('button', { type: 'button', id: 'mvrOut', title: 'Fichier MVR pour grandMA3 : patch du show + positions et orientations du plan', style: pc.getAttribute('style') + ';margin-left:6px' }); mb.textContent = '⬇ MVR'; mb.onclick = mvrDialog; pc.parentNode.appendChild(mb); }

  /* ════════ 7. MULTI-SÉLECTION AU DOIGT ════════ */
  window.MULTI_ON = false;
  var mBtn = el('button', { type: 'button', 'class': 'nav-x', id: 'multiBtn', title: 'Sélection multiple (tactile) : chaque toucher ajoute ou retire un élément' });
  mBtn.textContent = '⧉';
  var sc = $('#selClear'); if (sc) sc.parentNode.insertBefore(mBtn, sc);
  function setMulti(on){
    window.MULTI_ON = on; mBtn.classList.toggle('on', on); document.body.classList.toggle('multi-on', on);
    if (on) toast('Sélection multiple : touchez les projecteurs à ajouter ou retirer.' + (PL.on ? ' Pour déplacer le groupe, désactivez ⧉ puis glissez un élément sélectionné.' : '') + ' ⧉ pour terminer.', [], 5000);
  }
  mBtn.onclick = function(){ setMulti(!window.MULTI_ON); };
  // appui long sur un projecteur : passe en sélection multiple
  ['grill', 'sol'].forEach(function(v){
    var timer = null, start = null;
    svgs[v].addEventListener('pointerdown', function(ev){
      if (ev.pointerType !== 'touch' || window.MULTI_ON || (GE.on && v === 'grill')) return;
      var g = ev.target.closest && ev.target.closest('.fixture-group'); if (!g) return;
      start = { x: ev.clientX, y: ev.clientY };
      timer = setTimeout(function(){ timer = null; setMulti(true);
        if (PL.on){ if (PL.sel >= 0 && PL.msel.indexOf(PL.sel) < 0) PL.msel = [PL.sel]; plDraw(); }
        else { var i = groups.indexOf(g); if (i >= 0 && !sel) pick(i); }
        if (navigator.vibrate) navigator.vibrate(30); lp = true; }, 550);
    });
    var lp = false; svgs[v].addEventListener('click', function(ev){ if (lp){ lp = false; ev.stopPropagation(); ev.preventDefault(); } }, true);
    function cancel(ev){ if (!timer) return; if (ev.type === 'pointermove' && start && Math.hypot(ev.clientX - start.x, ev.clientY - start.y) < 8) return; clearTimeout(timer); timer = null; }
    svgs[v].addEventListener('pointermove', cancel); svgs[v].addEventListener('pointerup', cancel); svgs[v].addEventListener('pointercancel', cancel);
  });
  // tout désélectionner quitte aussi le mode multiple
  var _clr = clear; clear = function(){ _clr(); if (window.MULTI_ON) setMulti(false); };
  var scb = $('#selClear'); if (scb){ var _o = scb.onclick; scb.onclick = function(e){ if (_o) _o.call(this, e); if (window.MULTI_ON) setMulti(false); }; }

  /* ════════ 8. SOIRÉE : plusieurs groupes, chacun son implantation et son patch ════════ */
  var SOK = (typeof PLK0 === 'string' ? PLK0 : PL.KEY) + '-soiree';   // la soirée de la régie (jamais celle d'un visiteur)
  function soLoad(){ try { var o = JSON.parse(localStorage.getItem(SOK) || 'null'); if (o && o.groups && o.groups.length) return o; } catch(e){} return null; }
  function soSave(o){ try { if (o) localStorage.setItem(SOK, JSON.stringify(o)); else localStorage.removeItem(SOK); } catch(e){} if (o && typeof SO_TAB === 'object' && !SO_TAB.stale) SO_TAB.cur = o.cur; }
  /* deux onglets de la même page partagent la soirée et le plan en cours (stockage du navigateur) : si un autre onglet
     change de groupe, celui-ci ne doit plus rien enregistrer (sinon il écrirait un groupe par-dessus un autre) → bandeau « recharger » */
  var SO_TAB = { cur: (soLoad() || {}).cur, stale: false };
  function soStale(why){ if (SO_TAB.stale) return; SO_TAB.stale = true; var b = el('div', { 'class': 'x-toast', role: 'alert', style: 'z-index:9999;top:12px;bottom:auto;background:#7a1d12;color:#fff' }, document.body);
    b.innerHTML = '⚠ ' + why + ' Cet onglet n\'enregistre plus rien pour ne pas mélanger les groupes. '; var r = el('button', { type: 'button', 'class': 'go' }, b); r.textContent = 'Recharger'; r.onclick = function(){ location.reload(); }; }
  window.addEventListener('storage', function(e){ if (e.key !== SOK || SO_TAB.stale) return; var n = null; try { n = JSON.parse(e.newValue || 'null'); } catch(x){} if (!n || SO_TAB.cur == null) return;
    if (n.cur !== SO_TAB.cur) soStale('La soirée a changé de groupe dans un autre onglet.'); });
  function curImpl(){ try { return JSON.parse(localStorage.getItem(PL.KEY) || 'null'); } catch(e){ return null; } }
  function snap(g){ var im = curImpl(); if (PL.on) im = { items: PL.items, group: $('#plGroup').value, date: $('#plDate').value }; g.impl = im ? JSON.parse(JSON.stringify(im)) : null; g.son = window.SON ? JSON.parse(JSON.stringify(SON.get())) : null; if (im && im.group) g.name = im.group; return g; }
  function soInit(){ var o = soLoad(); if (o) return o; var g = snap({ name: $('#plGroup') && $('#plGroup').value || 'Groupe 1', bal: '', set: '' }); return { cur: 0, groups: [g] }; }
  function soSync(o){ if (SO_TAB.stale || VISITOR()) return; if (SO_TAB.cur != null && o.cur !== SO_TAB.cur){ soStale('La soirée a changé de groupe dans un autre onglet.'); return; } snap(o.groups[o.cur]); soSave(o); }
  function soGo(o, i){
    if (SO_TAB.stale){ toast('⚠ Recharge la page avant de changer de groupe (un autre onglet a changé la soirée).', [{ t: 'Recharger', go: true, f: function(){ location.reload(); } }], 0); return; }
    soSync(o); if (SO_TAB.stale) return; o.cur = i; SO_TAB.cur = i; soSave(o);
    var g = o.groups[i];
    try { if (g.impl) localStorage.setItem(PL.KEY, JSON.stringify(g.impl)); else localStorage.setItem(PL.KEY, JSON.stringify({ items: window.PAGE_MODE === 'son' ? [] : plBase(), group: g.name, date: '' })); } catch(e){}
    if (window.SON) SON.put(g.son);
    if (window.SO_SOFT && (window.PAGE_MODE !== 'son' || (window.SON && SON.reload))){ try { SO_SOFT(); return; } catch(e){ console.error(e); } }   // changement sans recharger la page
    try { sessionStorage.setItem('so-open', '1'); } catch(e){}
    location.reload();
  }
  window.SOIREE = { load: soLoad };
  var soBar = el('div', { id: 'soiree', 'class': 'so-bar' });
  var pa0 = $('.plot-area'); if (pa0) pa0.insertBefore(soBar, $('#pltools'));
  function soRender(){
    var o = soLoad(); soBar.innerHTML = '';
    el('span', { 'class': 'so-l' }, soBar).textContent = 'Soirée';
    var list = o ? o.groups : [{ name: $('#plGroup').value || 'Groupe 1' }], cur = o ? o.cur : 0;
    list.forEach(function(g, i){
      var b = el('button', { type: 'button', 'class': 'so-t' + (i === cur ? ' on' : '') }, soBar);
      b.textContent = (i + 1) + ' · ' + (g.name || 'Groupe ' + (i + 1)) + (g.set ? ' · ' + g.set : '');
      b.onclick = function(){ if (i === cur) return; soGo(soLoad() || o || soInit(), i); };   // relu : les autres groupes ont pu changer (éléments permanents)
    });
    var add = el('button', { type: 'button', title: 'Ajouter un groupe à la soirée (implantation et patch vides)' }, soBar); add.textContent = '+ Groupe';
    add.onclick = function(){ var o2 = o || soInit(); soSync(o2); var pm = (o2.groups[o2.cur].impl && o2.groups[o2.cur].impl.items || []).filter(function(it){ return it.perm; }); o2.groups.push({ name: (o2.drag ? 'Artiste ' : 'Groupe ') + (o2.groups.length + 1), bal: '', set: '', impl: pm.length ? { items: JSON.parse(JSON.stringify(pm)), group: 'Groupe ' + (o2.groups.length + 1), date: '' } : null, son: null }); soSave(o2); soGo(o2, o2.groups.length - 1); };
    var dup = el('button', { type: 'button', title: 'Nouveau groupe à partir de celui-ci (même implantation et même patch)' }, soBar); dup.textContent = '⧉ Dupliquer';
    dup.onclick = function(){ var o2 = o || soInit(); soSync(o2); var c = JSON.parse(JSON.stringify(o2.groups[o2.cur])); c.name = c.name + ' (copie)'; if (c.impl) c.impl.group = c.name; o2.groups.splice(o2.cur + 1, 0, c); soSave(o2); soGo(o2, o2.cur + 1); };
    if (o && o.groups.length > 1){
      // option de toute la soirée : drag show (chaque ligne de setlist est une perf), avec son déroulé
      var dgl = el('label', { 'class': 'so-fl', title: 'Drag show : chaque ligne de setlist est une perf, lancée à la main ; le déroulé du show mélange les artistes' }, soBar), dgc = el('input', { type: 'checkbox' }, dgl); dgc.checked = !!o.drag; dgl.appendChild(document.createTextNode(' 🎭 Drag show'));
      dgc.onchange = function(){ var o2 = soLoad() || o; if (dgc.checked) o2.drag = 1; else delete o2.drag; soSave(o2); soRender(); };
      if (o.drag && window.PAGE_MODE !== 'son'){ var dra = el('a', { 'class': 'so-sl', style: 'font:12px var(--fn,monospace);padding:5px 10px;border:1px solid #b07a1a;color:#b07a1a;border-radius:3px;text-decoration:none', href: BASE + 'setlist.html?k=' + encodeURIComponent(PL.KEY) + '#deroule', title: 'Ordre de passage de toutes les perfs, artistes mélangés' }, soBar); var nOrd = (o.ord || []).length; dra.textContent = '🎬 Déroulé du show' + (nOrd ? ' (' + nOrd + ')' : ''); }
      var all = el('button', { type: 'button', title: 'Copier l\'implantation de ce groupe (positions, patch, alimentation) sur tous les autres groupes de la soirée' }, soBar); all.textContent = '⇉ Implantation à tous';
      all.onclick = function(){ var o2 = soLoad() || o; soSync(o2); var src = o2.groups[o2.cur], n = o2.groups.length - 1;
        if (!confirm('Copier l\'implantation sol de « ' + (src.name || 'ce groupe') + ' » sur les ' + n + ' autres groupes ? Leurs projecteurs et sources seront remplacés ; chaque groupe garde ses musiciens et ses pratos (consignes et setlists ne changent pas).')) return;
        var own = function(x){ return T[x.t] && T[x.t].deco && !x.perm; };   // musiciens / pratos propres au groupe : on ne les écrase pas
        var it = JSON.stringify(((src.impl && src.impl.items) || []).filter(function(x){ return !own(x); }));
        o2.groups.forEach(function(g2, k){ if (k === o2.cur) return; var mine = ((g2.impl && g2.impl.items) || []).filter(own);
          g2.impl = Object.assign({}, g2.impl || {}, { items: mine.filter(function(x){ return x.t === 'prato'; }).concat(JSON.parse(it), mine.filter(function(x){ return x.t !== 'prato'; })), group: g2.name || '' }); });
        soSave(o2); soRender(); toast('Implantation copiée sur ' + n + ' groupe' + (n > 1 ? 's' : '') + '. ↶ sur chaque groupe ne l\'annule pas : refais la copie depuis un autre groupe au besoin.', [], 6000); };
      var g = o.groups[cur];
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Arrivée';
      var ia = el('input', { type: 'time', value: g.arr || '', title: 'Heure d\'arrivée du groupe (feuille de route)' }, soBar); ia.onchange = function(){ if (ia.value) g.arr = ia.value; else delete g.arr; soSave(o); };
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Balance';
      var ib = el('input', { type: 'time', value: g.bal || '' }, soBar); ib.onchange = function(){ g.bal = ib.value; soSave(o); };
      el('span', { 'class': 'so-l' }, soBar).textContent = 'Set';
      var is = el('input', { type: 'time', value: g.set || '' }, soBar); is.onchange = function(){ g.set = is.value; soSave(o); soRender(); };
      [['tl', '🎛 Lighteux', 'Le groupe vient avec son lighteux : le dossier de soirée ajoute plan de feux, implantation et patch'], ['ts', '🎚 Sondier', 'Le groupe vient avec son sondier : bouton pour lui sortir un PDF du patch son']].forEach(function(a){
        var lb = el('label', { 'class': 'so-fl', title: a[2] }, soBar), cb = el('input', { type: 'checkbox' }, lb); cb.checked = !!g[a[0]]; lb.appendChild(document.createTextNode(' ' + a[1]));
        cb.onchange = function(){ if (cb.checked) g[a[0]] = true; else delete g[a[0]]; soSave(o); soRender(); }; });
      if (g.ts){ var ps = el('button', { type: 'button', title: 'PDF du patch son de « ' + (g.name || 'ce groupe') + ' » pour son sondier (input list, retours' + (window.PAGE_MODE === 'son' ? ', plateau son' : '') + ')' }, soBar); ps.textContent = '🖨 PDF sondier'; ps.onclick = function(){ printSondier(cur); }; }
      var mv = el('button', { type: 'button', title: 'Avancer dans l\'ordre de passage' }, soBar); mv.textContent = '◀';
      mv.onclick = function(){ if (cur < 1) return; soSync(o); var t = o.groups.splice(cur, 1)[0]; o.groups.splice(cur - 1, 0, t); o.cur = cur - 1; soSave(o); soRender(); };
      var mv2 = el('button', { type: 'button', title: 'Reculer dans l\'ordre de passage' }, soBar); mv2.textContent = '▶';
      mv2.onclick = function(){ if (cur >= o.groups.length - 1) return; soSync(o); var t = o.groups.splice(cur, 1)[0]; o.groups.splice(cur + 1, 0, t); o.cur = cur + 1; soSave(o); soRender(); };
      var del = el('button', { type: 'button', title: 'Retirer ce groupe de la soirée' }, soBar); del.textContent = '✕ Retirer';
      del.onclick = function(){ var rm = o.groups.splice(cur, 1)[0]; o.cur = Math.max(0, cur - 1); soSave(o); var g2 = o.groups[o.cur]; o.cur = -1; o.cur = o.groups.indexOf(g2);
        try { if (g2.impl) localStorage.setItem(PL.KEY, JSON.stringify(g2.impl)); else localStorage.removeItem(PL.KEY); } catch(e){} if (window.SON) SON.put(g2.son); if (window.LIGHT && window.PAGE_MODE !== 'son') LIGHT.put(g2.lt);
        if (o.groups.length === 1) soSave(null);
        try { sessionStorage.setItem('so-open', '1'); sessionStorage.setItem('x-msg', '« ' + (rm.name || 'groupe') + ' » retiré de la soirée.'); } catch(e){} location.reload(); };
    }
      if (o && o.drag && window.DRAGTX) DRAGTX.apply(soBar);   // drag show : « artiste » / « perf »
  }
  // le nom du groupe (champ « Nom du groupe ») renomme l'onglet
  // nom du groupe : le navigateur ne doit pas le remplir avec un identifiant enregistré (le nom d'une soirée, ex. « 2026-12-12-… »)
  var gIn = $('#plGroup'); if (gIn){ gIn.setAttribute('autocomplete', 'off'); gIn.setAttribute('data-lpignore', 'true'); gIn.setAttribute('data-1p-ignore', '');
    var gLast = gIn.value; gIn.addEventListener('focus', function(){ gLast = gIn.value; });
    gIn.addEventListener('input', function(){ var o = soLoad();
      if (/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+$/.test(gIn.value.trim())){ gIn.value = o ? o.groups[o.cur].name || '' : gLast; return; }   // nom de soirée collé par le remplissage auto : refusé
      gLast = gIn.value; if (!o) { soRender(); return; }
      o.groups[o.cur].name = gIn.value || 'Groupe ' + (o.cur + 1); soSave(o); soRender(); }); }
  // plan affiché = plan du groupe courant de la soirée (évite d'afficher le plan de base au premier affichage)
  (function(){ var o = soLoad(); if (!o) return; var g = o.groups[o.cur]; if (!g || !g.impl || !g.impl.items) return; var raw = null; try { raw = localStorage.getItem(PL.KEY); } catch(e){}
    var d = null; try { d = JSON.parse(raw || 'null'); } catch(e){}
    // la soirée est mise à jour à chaque enregistrement : si le plan seul diffère (plan de base, autre version), c'est la soirée qui fait foi
    if (d && d.items && JSON.stringify(d.items) === JSON.stringify(g.impl.items)) return;
    try { localStorage.setItem(PL.KEY, JSON.stringify(g.impl)); } catch(e){} plLoad(); if (PL.layer) plDraw(); })();
  // la soirée suit chaque enregistrement
  var _ps = plSave; plSave = function(){ _ps(); var o = soLoad(); if (o) soSync(o); };
  soRender();
  // téléphone en paysage : la palette et les outils d'implantation se replient derrière un bouton
  (function(){ var b = null, K = 'tools-open';
    function put(){ var pal = $('.son-pal') || $('.lp-pal'), tl = $('#pltools'), first = pal || tl; if (!first || !first.parentNode) return;
      if (!b){ b = el('button', { type: 'button', 'class': 'tools-tg' }, null); b.onclick = function(){ var on = !document.body.classList.contains('tools-open'); document.body.classList.toggle('tools-open', on); lsx(K, on ? '1' : null); txt(); }; }
      if (b.nextSibling !== first) first.parentNode.insertBefore(b, first); txt(); }
    function txt(){ if (b) b.textContent = document.body.classList.contains('tools-open') ? '🧰 Outils ▴ replier' : '🧰 Outils ▾'; }
    if (lsx(K) === '1' || window.DEMO) document.body.classList.add('tools-open');
    el('style', null, document.head).textContent = '.tools-tg{display:none}'
      + '@media(max-height:520px) and (orientation:landscape){.tools-tg{display:inline-block;margin:4px 0;font:12px var(--fn,monospace);padding:5px 10px;border:1px solid var(--ink);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer}'
      + 'body:not(.tools-open) .son-pal,body:not(.tools-open) .lp-pal,body:not(.tools-open) #pltools.edit{display:none!important}}';
    setTimeout(put, 0); window.addEventListener('load', function(){ setTimeout(put, 50); }); })();
  // garder la vue (grill / sol) et le mode implantation d'un rechargement à l'autre
  /* implantation du groupe affichée verrouillée par défaut (lecture) : on la voit sans risquer de la bouger ;
     « ✎ Modifier l'implantation » déverrouille, et ce choix est retenu pour la page. */
  var PLT0 = ($('#plToggle') || {}).textContent || '✎ Mode implantation sol';
  function plLocked(){ return document.documentElement.classList.contains('pl-lock'); }
  function plLock(on){ document.documentElement.classList.toggle('pl-lock', !!(on && PL.on)); var tb = $('#pltools'), t = $('#plToggle');
    if (tb) tb.classList.toggle('edit', PL.on && !on); if (window.LP_RENDER) LP_RENDER(); if (t){ t.classList.toggle('on', PL.on && !on); t.textContent = !PL.on ? PLT0 : on ? '✎ Modifier l\'implantation' : '✓ Terminer les modifs'; } }
  (function(){ var _ps0 = plSet; plSet = function(on, lock){ _ps0(on); plLock(on ? !!lock : false); }; })();
  window.PL_LOCK = function(on){ plLock(on); };
  el('style', null, document.head).textContent = '.pl-lock #pl-layer{pointer-events:none}.chg-0{font:12px var(--fn,monospace);color:var(--ink-light);margin:6px 0 10px}';
  (function(){ var KE = 'pl-edit:' + PL.KEY, KV = 'pl-view:' + PL.KEY, ready = false, ro = function(){ return window.RO_MODE || document.documentElement.classList.contains('visitor'); };
    var _ps = plSet; plSet = function(on, lock){ _ps.apply(this, arguments); if (ready && !ro()) try { localStorage.setItem(KE, on && !lock ? '1' : '0'); } catch(e){} };
    var _pk = plLock; plLock = function(on){ _pk(on); if (ready && !ro() && PL.on) try { localStorage.setItem(KE, on ? '0' : '1'); } catch(e){} };
    var _sh = show; show = function(v){ _sh.apply(this, arguments); if (ready && !ro() && (v === 'grill' || v === 'sol')) try { localStorage.setItem(KV, v); } catch(e){} };
    var go = function(fn){ if (document.readyState === 'complete') setTimeout(fn, 0); else window.addEventListener('load', function(){ setTimeout(fn, 0); }); };   // après tous les scripts de la page
    go(function(){ if (VISITOR() && !window.RO_MODE && PL.on && !window.X_OPENED){ try { plSet(false); } catch(e){} }   // plan simple : toujours le plan de base (grill et sol), jamais l'implantation d'un groupe
      if (!ro()){ var v = lsx(KV), e = lsx(KE) === '1';
        if (e){ if (svgs.sol.hasAttribute('hidden')) show('sol'); if (!PL.on) plSet(true); } else if (PL.on) plLock(true);   /* verrouillé par défaut (lumière et son) */ if (!e && v && svgs[v] && svgs[v].hasAttribute('hidden')) show(v); }
      ready = true;
      var t = $('#plToggle'); if (t) t.onclick = function(){ if (!PL.on) plSet(true, false); else if (plLocked()) plLock(false); else if (soLoad() || PL.items.length) plLock(true); else plSet(false); }; }); })();
  (function(){ var f = null; try { f = sessionStorage.getItem('so-open'); sessionStorage.removeItem('so-open'); } catch(e){} if (f && window.PAGE_MODE !== 'son' && !VISITOR()){ show('sol'); if (!PL.on) plSet(true, true); } })();
  var _sh2 = show; show = function(v){ _sh2(v); soBar.style.display = v === 'sol' ? '' : 'none'; };
  // onglet Sol : avec une soirée (ou un plan modifié), on montre directement l'implantation du groupe, pas le plan de la salle
  var shBusy = false, _shSol = show; show = function(v){ _shSol(v); if (shBusy || VISITOR() || v !== 'sol' || window.PAGE_MODE === 'son' || !window.plSet || PL.on) return;
    var mod = false; try { var strip = function(L){ return JSON.stringify((L || []).map(function(it){ return [it.t, it.x, it.y, it.rot || 0, it.addr || '']; })); }; mod = !!soLoad() || (PL.items.length > 0 && strip(PL.items) !== strip(plBase())); } catch(e){} if (mod){ shBusy = true; try { plSet(true, true); } finally { shBusy = false; } } };
  soBar.style.display = svgs.sol.hasAttribute('hidden') ? 'none' : '';

  /* ════════ 9. FEUILLE DE ROUTE (commune aux pages lumière et son de la salle) ════════ */
  // une feuille de route par date (clé route:<salle>:<AAAA-MM-JJ>), l'ancienne clé par salle sert de repli
  var RK0 = 'route:' + SHORT, RK = RK0;
  function rDate(){ var im = null; try { im = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); } catch(e){} return (($('#plDate') || {}).value) || (im && im.date) || ''; }
  function rKey(d){ return d ? RK0 + ':' + d : RK0; }
  var RDEF = SHORT === 'Toï Toï'
    ? { h: [['', '', '', 'Déchargement'], ['', '', '', 'Installation'], ['', '', '', 'Balances'], ['17:00', '01:00', '8 h', 'Ouverture public'], ['', '00:30', '', 'Fin des concerts (au plus tard)'], ['', '01:30', '', 'Fermeture']],
        c: [['Régie', '', '09 51 90 85 04 · regie.toitoilezinc@gmail.com'], ['Accueil', '', 'contact@toitoilezinc.fr']], p: { log: 'Loge au rez-de-chaussée, derrière la scène' } }
    : { h: [['', '', '', 'Déchargement'], ['', '', '', 'Installation'], ['', '', '', 'Balances'], ['', '', '', 'Ouverture public'], ['', '', '', 'Fin']],
        c: [['Régie générale', '', '+33 (0)4 78 26 87 25 · regie@jackjack.fr']] };
  function rJ(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
  function rLoad(){ var d = rDate(); RK = rKey(d); var o = rJ(RK);
    if (!o && d){ var old = rJ(RK0); if (old && old.d === d) o = JSON.parse(JSON.stringify(old)); }
    if (o){ if (d && !o.d) o.d = d; if (RDEF.p){ o.p = o.p || {}; for (var pk in RDEF.p) if (!o.p[pk]) o.p[pk] = RDEF.p[pk]; } return o; }
    return { d: d, h: RDEF.h.map(function(x){ return x.slice(); }), c: RDEF.c.map(function(x){ return x.slice(); }), e: [], p: Object.assign({}, RDEF.p || {}) }; }
  var R = rLoad(); R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; });
  function rSave(){ try { localStorage.setItem(RK, JSON.stringify(R)); } catch(e){} }
  window.ROUTE = { get: function(){ return R; }, key: function(){ return RK; }, put: function(v){ try { if (v) localStorage.setItem(v.d ? rKey(v.d) : RK, JSON.stringify(v)); if (v && (!v.d || rKey(v.d) === RK)){ R = v; if (typeof rRender === 'function') rRender(); } } catch(e){} },
    reload: function(){ R = rLoad(); R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; }); if (typeof rRender === 'function') rRender(); },
    contact: function(role, nom, tel){ if (R.c.some(function(c){ return c[0] === role; })) R.c = R.c.map(function(c){ return c[0] === role ? [role, nom || c[1], tel || c[2]] : c; }); else R.c.push([role, nom || '', tel || '']); rSave(); if (typeof rRender === 'function') rRender(); } };
  (function(){ var pd = $('#plDate'); if (pd) pd.addEventListener('change', function(){ if (rKey(pd.value) !== RK) ROUTE.reload(); });
    /* la date du plan change aussi par programme (chargement d'une soirée) : la feuille de route suit, sinon elle garde les horaires d'une autre date */
    if (pd && typeof plDraw === 'function'){ var _pdR = plDraw; plDraw = function(){ _pdR.apply(this, arguments); if (pd.value && rKey(pd.value) !== RK) ROUTE.reload(); }; } })();
  var rs = el('section', { 'class': 'box', id: 'route' });
  var ranchor = $('#son') || $('#types') || $('#patch'); if (ranchor) ranchor.parentNode.insertBefore(rs, ranchor);
  el('h2', null, rs, 'Feuille de route');
  var rb = el('div', { 'class': 'rt', style: 'padding:8px 12px' }, rs);
  var nav2 = $('.nav'); if (nav2){ var ra = el('a', { href: '#route' }); ra.textContent = 'Feuille de route'; nav2.insertBefore(ra, nav2.querySelector('a[href="#son"]') || nav2.querySelector('a[href="#types"]') || null); }
  el('style', null, document.head).textContent = [
    '.rt .row{display:flex;flex-wrap:wrap;gap:6px;align-items:center;margin-bottom:6px;font:11px var(--fn,monospace)}',
    '.rt h3{font:600 11px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;margin:12px 0 4px;color:var(--gold,#B8860B)}',
    '.rt table{border-collapse:collapse;width:100%;font:11px var(--fn,monospace)}',
    '.rt td{padding:2px 3px;border-bottom:1px dotted var(--rule)}',
    '.rt th{text-align:left;background:var(--paper-dark);padding:4px 5px;font-weight:500}',
    '.rt input{font:11px var(--fn,monospace);border:1px solid transparent;background:transparent;color:var(--ink);padding:3px 4px;width:100%;box-sizing:border-box}',
    '.rt input:focus{border-color:var(--rule);background:var(--paper)}',
    '.rt button{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
    '.rt td.x button{border:none;background:none;color:var(--ink-light)}',
    '.rt .auto td{color:var(--ink-mid)}'
  ].join('\n');
  function tmin(v){ var m = /^(\d{1,2}):(\d{2})/.exec(v || ''); return m ? (+m[1]) * 60 + (+m[2]) : null; }
  function tfmt(n){ n = ((n % 1440) + 1440) % 1440; return String(Math.floor(n / 60)).padStart(2, '0') + ':' + String(n % 60).padStart(2, '0'); }
  function dmin(v){ v = String(v || '').trim().toLowerCase(); if (!v) return null; var m;
    if ((m = /^(\d+):(\d{2})$/.exec(v))) return (+m[1]) * 60 + (+m[2]);
    if ((m = /^(\d+)\s*h\s*(\d+)?/.exec(v))) return (+m[1]) * 60 + (+(m[2] || 0));
    if ((m = /^(\d+)\s*(min|mn|m)?$/.exec(v))) return +m[1]; return null; }
  function dfmt(n){ if (n == null) return ''; var h = Math.floor(n / 60), m = n % 60; return h ? h + ' h' + (m ? ' ' + String(m).padStart(2, '0') : '') : m + ' min'; }
  // deux valeurs sur trois suffisent : la troisième se calcule
  function solve(r, changed){
    var a = tmin(r[0]), b = tmin(r[1]), d = dmin(r[2]);
    function span(){ var x = b - a; if (x < 0) x += 1440; return x; }
    if (changed === 0){ if (a != null && d != null) r[1] = tfmt(a + d); else if (a != null && b != null) r[2] = dfmt(span()); }   // début : on garde la durée
    else if (changed === 1){ if (a != null && b != null) r[2] = dfmt(span()); else if (b != null && d != null) r[0] = tfmt(b - d); } // fin : la durée suit
    else if (changed === 2 && d != null){ if (a != null) r[1] = tfmt(a + d); else if (b != null) r[0] = tfmt(b - d); r[2] = dfmt(d); }
  }
  function tkey(r){ var v = tmin(r[0]); if (v == null) v = tmin(r[1]); if (v == null) return -1; if (v < 360) v += 1440; return v; }
  function hTable(){
    el('h3', null, rb).textContent = 'Horaires';
    var t = el('table', { 'class': 'r-h' }, rb); t.innerHTML = '<thead><tr><th>Début</th><th>Fin</th><th>Durée</th><th>Quoi</th><th></th></tr></thead>';
    var tb = el('tbody', null, t);
    R.h.forEach(function(r, i){
      var tr = el('tr', null, tb), ins = [];
      function nt(){ var v = !r[0] && !r[1] && (r[3] || '').trim(); tr.classList.toggle('r-nt', !!v); tr.title = v ? 'Pas d\'heure : la ligne ira dans « Horaire à caler » du PDF' : ''; }
      [0, 1, 2, 3].forEach(function(k){ var td = el('td', k < 2 ? { style: 'width:92px' } : k === 2 ? { style: 'width:80px' } : null, tr), x = el('input', k < 2 ? { type: 'time' } : k === 2 ? { placeholder: 'ex. 45 min' } : null, td); x.value = r[k] || ''; ins.push(x);
        x.oninput = function(){ r[k] = x.value; nt(); if (k < 2) { solve(r, k); ins.forEach(function(y, j){ if (j !== k && y !== document.activeElement) y.value = r[j] || ''; }); } rSave(); };
        if (k === 2) x.onchange = function(){ r[2] = x.value; solve(r, 2); ins.forEach(function(y, j){ y.value = r[j] || ''; }); rSave(); }; });
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button' }, tx); bx.textContent = '✕'; bx.onclick = function(){ R.h.splice(i, 1); rSave(); rRender(); }; nt();
    });
    var bl = el('div', { 'class': 'row', style: 'margin-top:6px' }, rb);
    var b = el('button', { type: 'button' }, bl); b.textContent = '+ horaire'; b.onclick = function(){ R.h.push(['', '', '', '']); rSave(); rRender(); };
    var so = el('button', { type: 'button' }, bl); so.textContent = '↕ Trier'; so.onclick = function(){ R.h.sort(function(a, c){ return tkey(a) - tkey(c); }); rSave(); rRender(); };
  }
  function rTable(title, cols, rows, widths, add){
    el('h3', null, rb).textContent = title;
    var t = el('table', null, rb), th = '<thead><tr>' + cols.map(function(c){ return '<th>' + c + '</th>'; }).join('') + '<th></th></tr></thead>'; t.innerHTML = th;
    var tb = el('tbody', null, t);
    rows.forEach(function(r, i){
      var tr = el('tr', null, tb);
      cols.forEach(function(c, k){ var td = el('td', widths[k] ? { style: 'width:' + widths[k] } : null, tr), x = el('input', k === 0 && title === 'Horaires' ? { type: 'time' } : null, td); x.value = r[k] || ''; x.oninput = function(){ r[k] = x.value; rSave(); }; });
      var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button' }, tx); bx.textContent = '✕'; bx.onclick = function(){ rows.splice(i, 1); rSave(); rRender(); };
    });
    var b = el('button', { type: 'button' }, rb); b.textContent = '+ ' + add; b.onclick = function(){ rows.push(cols.map(function(){ return ''; })); rSave(); rRender(); };
  }
  // besoins électriques par zone, calculés depuis l'implantation (sources des compagnies)
  function zone(x){ var vb = svgs.sol.viewBox.baseVal, w = vb.width / 3; return x < vb.x + w ? 'Jardin' : (x > vb.x + 2 * w ? 'Cour' : 'Centre'); }
  function powerAuto(items){
    var z = {};
    (items || []).forEach(function(it){ if (it.t !== 'ext' || it.alim === 'none') return; var q = +it.qty || 1, w = q * (+it.w || 0), k = zone(it.x) + (it.alim === 'grad' ? ' · gradué' : ' · direct');
      z[k] = z[k] || { w: 0, n: [] }; z[k].w += w; z[k].n.push(q + '× ' + (it.lbl || 'source')); });
    (items || []).forEach(function(it){ if (it.t !== 's_pwr') return; var k = zone(it.x) + ' · prise 16 A'; z[k] = z[k] || { w: 0, n: [] }; z[k].n.push(it.lbl || 'prise'); });
    return z;
  }
  function rRender(){
    rb.innerHTML = ''; if (!R.d){ var d0 = rDate(); if (d0){ R.d = d0; rSave(); } }
    var r1 = el('div', { 'class': 'row' }, rb); el('span', null, r1).textContent = 'Date';
    var di = el('input', { type: 'date', style: 'width:auto;border:1px solid var(--rule)' }, r1); di.value = R.d || ''; di.onchange = function(){ var nk = rKey(di.value), ex = di.value && nk !== RK && rJ(nk); if (ex){ RK = nk; R = ex; R.h = (R.h || []).map(function(r){ return r.length === 2 ? [r[0], '', '', r[1]] : r; }); rRender(); } else { R.d = di.value; RK = nk; rSave(); } var pd = $('#plDate'); if (pd && di.value && pd.value !== di.value){ pd.value = di.value; pd.dispatchEvent(new Event('change')); } };
    var bt = el('button', { type: 'button', title: 'Ajoute les balances et les sets de la soirée' }, r1); bt.textContent = '+ Horaires de la soirée';
    bt.onclick = function(){ var so = window.SOIREE && SOIREE.load(); if (!so) return; so.groups.forEach(function(g){ if (g.arr) R.h.push([g.arr, '', '', 'Arrivée · ' + g.name]); }); so.groups.slice().reverse().forEach(function(g){ if (g.bal) R.h.push([g.bal, '', '', 'Balance · ' + g.name]); });
      so.groups.forEach(function(g){ if (g.set) R.h.push([g.set, '', '', 'Set · ' + g.name]); }); R.h.sort(function(a, b){ return tkey(a) - tkey(b); }); rSave(); rRender(); };
    hTable();
    el('h3', null, rb).textContent = 'Pratique';
    R.p = R.p || {}; var pt = el('table', { 'class': 'r-pr' }, rb), ptb = el('tbody', null, pt);
    [['adr', 'Adresse', 'rue, ville'], ['acc', 'Accès / déchargement', 'ex. cour arrière, monte-charge'], ['park', 'Stationnement', 'ex. 1 place camion devant'], ['rep', 'Repas', 'ex. repas chaud 19:30 pour 8'], ['log', 'Loges', 'ex. 1 loge, douche'], ['wifi', 'Wifi', 'réseau · mot de passe'], ['note', 'Notes', '']].forEach(function(a){
      var tr = el('tr', null, ptb); el('th', null, tr).textContent = a[1]; var x = el('input', { placeholder: a[2] }, el('td', null, tr)); x.value = R.p[a[0]] || ''; x.oninput = function(){ if (x.value) R.p[a[0]] = x.value; else delete R.p[a[0]]; rSave(); }; });
    rTable('Contacts', ['Rôle', 'Nom', 'Téléphone / mail'], R.c, ['140px', '180px'], 'contact');
    rTable('Électricité — besoins par zone', ['Zone', 'Besoin', 'Remarque'], R.e, ['140px', '220px'], 'besoin');
    var z = powerAuto(PL.items && PL.items.length ? PL.items : ((curImpl() || {}).items));
    var ks = Object.keys(z);
    if (ks.length){ var t = el('table', { 'class': 'auto', style: 'margin-top:6px' }, rb); t.innerHTML = '<thead><tr><th>Depuis l\'implantation</th><th>Puissance</th><th>Sources</th></tr></thead><tbody>' + ks.map(function(k){ return '<tr><td>' + esc(k) + '</td><td>' + (z[k].w ? z[k].w + ' W' : '') + '</td><td>' + esc(z[k].n.join(', ')) + '</td></tr>'; }).join('') + '</tbody>'; }
    if (RX) RX();
  }
  var RX = null;
  rRender();
  /* déroulé de la soirée (feuille de route + groupes), partagé par le PDF et le lien groupes */
  function routeEv(groups){
    function k(v){ v = tmin(v); return v == null ? null : (v < 360 ? v + 1440 : v); }   // après minuit : à la suite de la soirée
    function slDur(g){ var L = (g.lt && g.lt.sl) || [], s = 0; L.forEach(function(r){ var m = /^(\d+)\s*[:'’]\s*(\d{1,2})/.exec(String(r[1] || '')); if (m) s += (+m[1]) * 60 + (+m[2]); }); return s ? Math.round(s / 60) : null; }
    /* déroulé : lignes de la feuille de route + balances / sets / changements de plateau des groupes, en une seule chronologie (comme une day sheet de tournée) */
    var ev = [], todo = [], gn = {};
    groups.forEach(function(g){ if (g.name) gn[g.name.trim().toLowerCase()] = 1; });
    var hasBal = groups.some(function(g){ return g.bal; }), hasSet = groups.some(function(g){ return g.set; });
    (R.h || []).forEach(function(r){ var q = (r[3] || '').trim(), a = k(r[0]), z = k(r[1]); if (!q && a == null && z == null) return;
      var m = /^(balance|set|arrivée)\s*[·:-]\s*(.+)$/i.exec(q); if (m && gn[m[2].trim().toLowerCase()]) return;   // déjà repris depuis les groupes
      if (a == null && z == null){ if (!(/^balances?$/i.test(q) && hasBal) && !(/^(concerts?|sets?)$/i.test(q) && hasSet)) todo.push(q); return; }
      var d = dmin(r[2]); if (a != null && z != null && d == null){ d = z - a; if (d < 0) d += 1440; }
      ev.push({ t: a != null ? a : z, a: r[0] || '', z: r[1] || '', d: d, q: q, r: 1, c: a == null ? (/concert|set|musique/i.test(q) ? 'lim' : 'end') : /ouverture|portes|doors/i.test(q) ? 'pub' : /changement|changeover/i.test(q) ? 'chg' : '' }); });
    var sets = groups.map(function(g, i){ return { g: g, i: i, t: k(g.set) }; }).filter(function(x){ return x.t != null; }).sort(function(x, y){ return x.t - y.t; });
    groups.forEach(function(g, i){ if (g.arr) ev.push({ t: k(g.arr), a: g.arr, z: '', d: null, q: 'Arrivée · ' + (g.name || 'Groupe ' + (i + 1)), c: 'arr', gi: i }); });
    groups.forEach(function(g, i){ if (g.bal) ev.push({ t: k(g.bal), a: g.bal, z: '', d: null, q: 'Balance · ' + (g.name || 'Groupe ' + (i + 1)), c: 'bal', gi: i }); });
    sets.forEach(function(x, j){ var g = x.g, nx = sets[j + 1], d = slDur(g), end = d != null ? x.t + d : (nx ? nx.t : ev.filter(function(e){ return (e.c === 'lim' || e.c === 'end') && e.t > x.t; }).map(function(e){ return e.t; }).sort(function(p, q){ return p - q; })[0]);
      if (end === undefined) end = null;
      if (end != null && nx && end > nx.t) end = nx.t;
      ev.push({ t: x.t, a: g.set, z: end != null ? tfmt(end) : '', d: end != null ? end - x.t : null, q: (g.name || 'Groupe ' + (x.i + 1)), c: 'set', n: j + 1, gi: x.i });
      if (nx && end != null && nx.t - end > 0 && !ev.some(function(e){ return e.r && e.c === 'chg' && e.t >= end && e.t < nx.t; })) ev.push({ t: end, a: tfmt(end), z: nx.g.set, d: nx.t - end, q: 'Changement de plateau → ' + (nx.g.name || ''), c: 'chg' }); });
    ev.sort(function(x, y){ return x.t - y.t || (x.c === 'chg') - (y.c === 'chg'); });
    return { ev: ev, todo: todo };
  }
  window.FICHE_ROUTE = function(){
    var so = window.SOIREE && SOIREE.load(), groups = so ? so.groups : [];
    function tb(cols, rows, cls){ rows = rows.filter(function(r){ return r.some(function(v){ return v; }); }); if (!rows.length) return ''; return '<table' + (cls ? ' class="' + cls + '"' : '') + '><thead><tr>' + cols.map(function(c){ return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>' + rows.map(function(r){ return '<tr>' + r.map(function(v){ return '<td>' + esc(v) + '</td>'; }).join('') + '</tr>'; }).join('') + '</tbody></table>'; }
    var RE = routeEv(groups), ev = RE.ev, todo = RE.todo;
    var ds = ev.length ? '<table class="fr-tl"><thead><tr><th>Début</th><th>Fin</th><th>Durée</th><th>Quoi</th></tr></thead><tbody>' + ev.map(function(e){
      return '<tr class="fr-' + (e.c || 'x') + '"><td class="fr-t">' + esc(e.a || '') + '</td><td class="fr-t">' + esc(e.z || '') + '</td><td>' + (e.d != null ? esc(dfmt(e.d)) : '') + '</td><td>' + (e.c === 'set' ? '<b>Set ' + e.n + ' · ' + esc(e.q) + '</b>' : e.c === 'lim' || e.c === 'end' ? '<b>' + esc(e.q) + '</b>' : esc(e.q)) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    if (todo.length) ds += '<p class="fr-todo"><b>Horaire à caler :</b> ' + todo.map(esc).join(' · ') + '</p>';
    var CT = (R.c || []).map(function(c){ return c.slice(); }), LB = typeof libLoad === 'function' ? libLoad() : {};
    groups.forEach(function(g){ var nm = (g.name || '').trim(), f = ((LB[nm.toLowerCase()] || {}).fiche) || {}, tel = [f.tel, f.mail].filter(Boolean).join(' · '), c = CT.filter(function(x){ return (x[0] || '').trim().toLowerCase() === nm.toLowerCase(); })[0];
      if (!nm) return; if (c){ if ((!c[2] || /compl/i.test(c[2])) && tel) c[2] = tel; if (!c[1] && f.ct) c[1] = f.ct; } else if (tel || f.ct) CT.push([nm, f.ct || 'Contact groupe', tel]); });
    CT = CT.filter(function(c){ return !/^\(?à compléter\)?$/i.test((c[2] || '').trim()) || c[1] && !/^contact/i.test(c[1]); });
    var cs = tb(['Rôle', 'Nom', 'Téléphone / mail'], CT);
    var PR = R.p || {}, pk = [['adr', 'Adresse'], ['acc', 'Accès / déchargement'], ['park', 'Stationnement'], ['rep', 'Repas'], ['log', 'Loges'], ['wifi', 'Wifi'], ['note', 'Notes']].filter(function(a){ return (PR[a[0]] || '').trim(); });
    var ps = pk.length ? '<table class="fr-pr"><tbody>' + pk.map(function(a){ return '<tr><th>' + a[1] + '</th><td>' + esc(PR[a[0]]) + '</td></tr>'; }).join('') + '</tbody></table>' : '';
    var all = [], items = groups.length ? groups.map(function(g){ return g.impl && g.impl.items || []; }) : [PL.items];
    items.forEach(function(a){ all = all.concat(a || []); });
    var z = powerAuto(all), ZN = {}, zo = [];
    function zf(n){ var k = (n || '').split('·')[0].trim() || 'Autre', kk = k.toLowerCase(); if (!ZN[kk]){ ZN[kk] = { n: k, b: [], w: 0, s: [] }; zo.push(kk); } return ZN[kk]; }
    (R.e || []).forEach(function(r){ if (!r.some(Boolean)) return; var o = zf(r[0]); o.b.push([r[1], r[2]].filter(Boolean).join(' — ')); });
    Object.keys(z).forEach(function(k){ var o = zf(k), t = (k.split('·')[1] || '').trim(); o.w += z[k].w || 0; o.s.push((t ? t + ' : ' : '') + z[k].n.join(', ')); });
    var es = zo.length ? '<table class="fr-el"><thead><tr><th>Zone</th><th>Besoins notés</th><th>Puissance calculée</th><th>Sources (implantations)</th></tr></thead><tbody>' + zo.map(function(kk){ var o = ZN[kk]; return '<tr><td><b>' + esc(o.n) + '</b></td><td>' + esc(o.b.join(' · ')) + '</td><td>' + (o.w ? o.w + ' W' : '') + '</td><td>' + esc(o.s.join(' · ')) + '</td></tr>'; }).join('') + '</tbody></table>' : '', zs = '';
    if (!ds && !cs && !es && !ps) return '';
    var dd = R.d || rDate() || (so && so.date) || (groups.map(function(g){ return g.impl && g.impl.date; }).filter(Boolean)[0]) || '', dt = dd ? new Date(dd + 'T12:00:00') : null, dl = dt && !isNaN(dt) ? dt.toLocaleDateString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }) : '';
    var gl = groups.map(function(g, i){ return esc(g.name || 'Groupe ' + (i + 1)); });
    var h = '<div class="fr-hd"><b>' + esc(dl || 'Date à définir') + '</b><span>' + esc(SHORT) + (so && so.name ? ' · ' + esc(so.name) : '') + '</span>' + (gl.length ? '<span>' + groups.length + ' groupe' + (groups.length > 1 ? 's' : '') + ' : ' + gl.join(', ') + '</span>' : '') + '</div>';
    h += '<div class="fr-g"><div>' + (ds ? '<h2>Déroulé</h2>' + ds : '') + '</div><div>' + (ps ? '<h2>Pratique</h2>' + ps : '') + (cs ? '<h2>Contacts</h2>' + cs : '') + (es ? '<h2>Électricité</h2>' + es : '') + (window.PANNES_HTML ? PANNES_HTML() : '') + '</div></div>';
    return h;
  };

  /* ── éléments permanents : restent sur le plateau toute la soirée ── */
  function uid(){ return 'u' + Math.random().toString(36).slice(2, 9); }
  function permSpread(it, on){
    var so = soLoad(); if (!so) return;
    so.groups.forEach(function(g, i){ if (i === so.cur) return; g.impl = g.impl || { items: [], group: g.name, date: '' }; g.impl.items = g.impl.items || [];
      var ex = g.impl.items.find(function(x){ return x.uid === it.uid; });
      if (on && !ex){ var c = JSON.parse(JSON.stringify(it)); delete c.fid; if (c.t === 'mus') delete c.lbl; g.impl.items.push(c); }
      else if (ex) ex.perm = on; });
    soSave(so);
  }
  var _pdP = plDraw; plDraw = function(){
    var ch = false; PL.items.forEach(function(it){ if (!it.uid){ it.uid = uid(); ch = true; } }); if (ch) try { plSave(); } catch(e){}
    _pdP();
    if (!PL.on || !PL.layer) return;
    var gs = PL.layer.querySelectorAll(':scope > .plitem');
    function tbox(host){ var I = host.getScreenCTM(), bb = null; if (!I) return null; I = I.inverse();   // boîte réelle à l'écran (rotation comprise), en coordonnées du plan
      Array.prototype.forEach.call(host.children, function(ch){ if (ch.tagName !== 'g' || /perm-pin/.test(ch.getAttribute('class') || '')) return; try { var b = ch.getBBox(), M = I.multiply(ch.getScreenCTM()); if (!b.width && !b.height) return;
        [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(function(q){ var X = M.a * q[0] + M.c * q[1] + M.e, Y = M.b * q[0] + M.d * q[1] + M.f;
          if (!bb || X - Y > bb.X - bb.Y) bb = { X: X, Y: Y }; }); } catch(e){} });   // coin réel le plus en haut à droite
      return bb && { x: bb.X - 2, y: bb.Y + 2, width: 0, height: 0 }; }
    PL.items.forEach(function(it, i){ if (!it.perm || !gs[i]) return; var b = tbox(gs[i]); if (!b) return;
      var pin = e('g', { 'class': 'perm-pin', 'pointer-events': 'none' }, gs[i]); e('circle', { cx: b.x + b.width + 2, cy: b.y - 2, r: 5.5, fill: '#1C1408' }, pin); txt(pin, b.x + b.width + 2, b.y + 1, '◆', { fs: 7, fill: '#FFD58A' }).setAttribute('style', 'stroke:none'); });
    var host = $('#ib .ib'), it2 = PL.items[PL.sel];
    if (!host || !it2 || PL.msel.length > 1 || host.querySelector('.perm-row') || VISITOR()) return;   // plan simple : pas de réglage de soirée
    var row = el('label', { 'class': 'perm-row' }), cb = el('input', { type: 'checkbox' }, row); cb.checked = !!it2.perm;
    row.appendChild(document.createTextNode(' 📌 Reste sur le plateau toute la soirée'));
    cb.onchange = function(){ it2.perm = cb.checked; permSpread(it2, cb.checked); plSave(); plDraw(); };
    var pli = host.querySelector('.pli'); host.insertBefore(row, pli ? pli.nextSibling : null);
  };
  // supprimer un élément permanent le retire de toute la soirée
  var _pSave = plSave; var permBefore = null;
  plSave = function(){ if (VISITOR() && !window.RO_MODE){ _pSave(); return; }   // plan simple : enregistré à part, sans toucher la soirée
    if (SO_TAB.stale){ toast('⚠ Non enregistré : un autre onglet a changé de groupe. Recharge la page.', [{ t: 'Recharger', go: true, f: function(){ location.reload(); } }], 0); return; } var so = soLoad();
    if (so && permBefore){ var now = PL.items.filter(function(x){ return x.perm; }).map(function(x){ return x.uid; });
      var gone = permBefore.filter(function(u){ return now.indexOf(u) < 0 && !PL.items.some(function(x){ return x.uid === u; }); });
      if (gone.length){ so.groups.forEach(function(g, i){ if (i !== so.cur && g.impl && g.impl.items) g.impl.items = g.impl.items.filter(function(x){ return gone.indexOf(x.uid) < 0; }); }); soSave(so); } }
    permBefore = PL.items.filter(function(x){ return x.perm; }).map(function(x){ return x.uid; });
    if (so && permSync(so)) soSave(so);
    _pSave(); };
  // « reste toute la soirée » : présent sur le plan de chaque groupe ; projecteurs, pratos, sources gardent la même place partout,
  // un musicien peut changer de place et de nom d'un groupe à l'autre
  function permSync(so){ var ch = false, P = PL.items.filter(function(x){ return x.perm && x.uid; }); if (!P.length) return false;
    so.groups.forEach(function(g, i){ if (i === so.cur) return; g.impl = g.impl || { items: [], group: g.name, date: '' }; var L = g.impl.items = g.impl.items || [];
      P.forEach(function(p){ var ex = L.find(function(x){ return x.uid === p.uid; });
        if (!ex){ var c = JSON.parse(JSON.stringify(p)); delete c.fid; if (p.t === 'mus'){ delete c.lbl; } L.push(c); ch = true; return; }
        if (!ex.perm){ ex.perm = true; ch = true; }
        if (ex.lk !== p.lk){ if (p.lk) ex.lk = p.lk; else delete ex.lk; ch = true; }   // groupes liés gardés partout
        if (p.t === 'mus') return;
        ['t', 'x', 'y', 'rot', 'addr', 'uni', 'lbl', 'ins'].forEach(function(k){ if (JSON.stringify(ex[k]) !== JSON.stringify(p[k])){ if (p[k] === undefined) delete ex[k]; else ex[k] = JSON.parse(JSON.stringify(p[k])); ch = true; } }); }); });
    return ch; }
  el('style', null, document.head).textContent = '.perm-row{display:flex;align-items:center;gap:4px;margin:8px 0 2px;font:11px var(--fn,monospace);cursor:pointer}.perm-row input{width:auto}';

  /* ════════ 10. CHANGEMENTS DE PLATEAU (entre deux groupes de la soirée) ════════ */
  function nm(it){ return (it.perm ? '📌 ' : '') + (it.t === 'ext' ? (it.lbl || 'Source') : T[it.t] ? T[it.t].n : it.t) + (it.lbl && it.t !== 'ext' ? ' « ' + it.lbl + ' »' : ''); }
  function itemDiff(A, B){
    // les musiciens ne sont pas du matériel : ils n'apparaissent pas dans les changements (ni retirés, ni déplacés)
    var noMus = function(L){ return (L || []).filter(function(it){ return it.t !== 'mus'; }); };
    var A0 = noMus(A); A = noMus(A); B = noMus(B); var stay = [], move = [], add = [], rem = [];
    var key = function(it){ return it.t === 'ext' ? 'ext:' + (it.lbl || '') : it.t; };
    B.slice().forEach(function(b){
      if (!b.uid) return; var i = A.findIndex(function(a){ return a.uid && a.uid === b.uid; }); if (i < 0) return;
      var a = A.splice(i, 1)[0], d = Math.hypot(a.x - b.x, a.y - b.y); B.splice(B.indexOf(b), 1);
      if (d < 3 && (a.rot || 0) === (b.rot || 0)) stay.push(b); else move.push({ a: a, b: b, d: d });
    });
    B.forEach(function(b){
      var best = -1, bd = Infinity; A.forEach(function(a, i){ if (key(a) !== key(b)) return; var d = Math.hypot(a.x - b.x, a.y - b.y); if (d < bd){ bd = d; best = i; } });
      if (best < 0){ add.push(b); return; }
      var a = A.splice(best, 1)[0]; if (bd < 25 && ((a.rot || 0) === (b.rot || 0))) stay.push(b); else move.push({ a: a, b: b, d: bd });
    });
    rem = A; return { stay: stay, move: move, add: add, rem: rem, aItems: A0 };
  }
  // lignes du groupe précédent non reprises : laisser branché si le micro ne gêne pas le plateau suivant
  var RAD = { s_drum: 40, s_riser: 105, s_keys: 60, s_dj: 62, s_bass: 24, s_gtr: 24, s_wedge: 22 };
  function near(r, it, mg){ var sy = T[it.t] ? T[it.t].sym : '', rad = RAD[it.t] || RAD[sy] || 16;
    return sy === 's_riser' ? (Math.abs(r.x - it.x) < 100 && Math.abs(r.y - it.y) < 50) : Math.hypot(r.x - it.x, r.y - it.y) < rad + (mg || 12); }
  function blocker(r, gb, itd){
    if (r.x == null) return 'position inconnue';
    // le micro part avec son instrument (retiré ou déplacé), sauf sur un praticable
    var gone = itd ? itd.rem.concat(itd.move.map(function(m){ return m.a; })) : [];
    for (var g0 = 0; g0 < gone.length; g0++){ var o = gone[g0]; if ((T[o.t] || {}).sym !== 's_riser' && near(r, o, 45)) return 'suit ' + nm(o) + ' (' + (itd.rem.indexOf(o) >= 0 ? 'retiré' : 'déplacé') + ')'; }
    // gêne : seulement ce qui arrive ou bouge pour le groupe suivant
    var its = itd ? itd.add.concat(itd.move.map(function(m){ return m.b; })) : ((gb.impl && gb.impl.items) || []);
    for (var k = 0; k < its.length; k++){ var it = its[k], sy = T[it.t] ? T[it.t].sym : '', rad = RAD[it.t] || RAD[sy] || 16;
      if (near(r, it)) return 'gêne : ' + nm(it); }
    var ins = (gb.son && gb.son.inputs) || [];
    for (var m = 0; m < ins.length; m++){ var q = ins[m]; if (q.x != null && Math.hypot(r.x - q.x, r.y - q.y) < 26) return 'gêne : micro ' + (q.src || ''); }
    return '';
  }
  function inDiff(A, B, gb, later, itd){
    var out = [], k = function(r){ return (r.sb || '') + ' ' + (r['in'] || ''); };
    var ma = {}; (A || []).forEach(function(r){ ma[k(r)] = r; });
    var mb = {}; (B || []).forEach(function(r){ mb[k(r)] = r; });
    var usedA = {}; (A || []).forEach(function(r){ if (r.mic) usedA[r.mic] = (usedA[r.mic] || 0) + 1; });
    function stockOf(m){ if (!window.SON_CFG) return null; var f = SON_CFG.mics.concat(SON_CFG.dis).filter(function(x){ return x[0] === m; })[0]; return f ? f[1] : null; }
    // stock restant pour le groupe suivant, modèle par modèle
    var left = {}; if (window.SON_CFG){ SON_CFG.mics.concat(SON_CFG.dis).forEach(function(m){ left[m[0]] = m[1]; }); (B || []).forEach(function(r){ if (r.mic && left[r.mic] != null) left[r.mic]--; }); }
    Object.keys(Object.assign({}, ma, mb)).sort(function(x, y){ return x.localeCompare(y, 'fr', { numeric: true }); }).forEach(function(key){
      var a = ma[key], b = mb[key];
      if (a && b){ if (a.mic === b.mic && a.src === b.src) return; out.push(['repatch', key, a.src + ' (' + (a.mic || '—') + ')', b.src + ' (' + (b.mic || '—') + ')']); return; }
      if (b){ // ligne libre pendant le groupe précédent : préparée pendant son set
        var txtB = b.src + ' (' + (b.mic || '—') + ')', inst = null, gA = { impl: { items: (itd && itd.aItems) || [] }, son: { inputs: A || [] } };
        if (itd) itd.add.concat(itd.move.map(function(m){ return m.b; })).forEach(function(o){ if (!inst && (T[o.t] || {}).sym !== 's_riser' && b.x != null && near(b, o, 45)) inst = o; });
        var busy = b.x == null ? 'position inconnue' : '';
        var stayU = itd ? itd.stay.map(function(x){ return x.uid; }).filter(Boolean) : [];
        if (!busy){ var ai = gA.impl.items.filter(function(x){ return !x.uid || stayU.indexOf(x.uid) < 0; }); for (var q = 0; q < ai.length; q++) if (near(b, ai[q])) { busy = nm(ai[q]); break; } }
        if (!busy) (A || []).forEach(function(r){ if (!busy && r.x != null && Math.hypot(r.x - b.x, r.y - b.y) < 26) busy = 'micro ' + r.src; });
        if (!busy && b.mic && usedA[b.mic] != null && stockOf(b.mic) != null && usedA[b.mic] >= stockOf(b.mic)) busy = b.mic + ' utilisé par le groupe précédent';
        if (!inst && !busy) out.push(['pré-installer', key, '', txtB + ' · micro et ligne en place avant le changement']);
        else out.push(['pré-câbler', key, '', txtB + ' · ligne en attente au sol, micro au changement (' + (inst ? 'avec ' + nm(inst) : busy) + ')']);
        return; }
      // ligne libérée
      var why = gb ? blocker(a, gb, itd) : 'position inconnue', reuse = (later || []).filter(function(g){ return (g.son && g.son.inputs || []).some(function(r){ return k(r) === key && r.mic === a.mic && r.src === a.src; }); })[0];
      if (!why && a.mic && left[a.mic] != null){ if (left[a.mic] <= 0) why = a.mic + ' nécessaire pour la suite'; else left[a.mic]--; }
      var txt0 = a.src + ' (' + (a.mic || '—') + ')';
      var line = (later || []).filter(function(g){ return (g.son && g.son.inputs || []).some(function(r){ return k(r) === key; }); })[0];
      if (why) out.push(['en attente au sol', key, txt0, 'retirer le micro · ' + why + (line ? ' · ligne pour ' + line.name : '')]);
      else out.push(['laisser branché', key, txt0, reuse ? 'resservira pour ' + reuse.name : 'ne gêne pas']);
    });
    return out;
  }
  function mixDiff(A, B){ var o = []; (B || []).forEach(function(b, i){ var a = (A || [])[i] || {}; if ((a.who || '') !== (b.who || '') || (a.spk || '') !== (b.spk || '')) o.push([b.n, (a.who || '—') + (a.spk ? ' · ' + a.spk : ''), (b.who || '—') + (b.spk ? ' · ' + b.spk : '')]); }); return o; }
  function chgHTML(ga, gb, pdf, later){
    var it = itemDiff(ga.impl && ga.impl.items, gb.impl && gb.impl.items), h = '';
    var head = esc(ga.name) + ' → ' + esc(gb.name) + (ga.set || gb.set ? ' <span class="chg-t">(' + (ga.set ? 'set ' + esc(ga.set) : '') + (ga.set && gb.set ? ' → ' : '') + (gb.set ? 'set ' + esc(gb.set) : '') + ')</span>' : '');
    h += pdf ? '<h2>' + head + '</h2>' : '<h3 class="chg-h">' + head + '</h3>';
    function list(title, arr, f){ if (!arr.length) return ''; return '<div class="chg-c"><b>' + title + ' (' + arr.length + ')</b><ul>' + arr.map(function(x){ return '<li>' + f(x) + '</li>'; }).join('') + '</ul></div>'; }
    h += '<div class="chg-g">' + list('À retirer', it.rem, function(x){ return esc(nm(x)); }) + list('À installer', it.add, function(x){ return esc(nm(x)); })
      + list('À déplacer / tourner', it.move, function(x){ return esc(nm(x.b)); }) + list('Reste en place', it.stay, function(x){ return esc(nm(x)); }) + '</div>';
    if (window.SON){
      var d = inDiff(ga.son && ga.son.inputs, gb.son && gb.son.inputs, gb, later, it), m = mixDiff(ga.son && ga.son.mixes, gb.son && gb.son.mixes);
      if (d.length) h += '<table class="chg-tb"><thead><tr><th>Action</th><th>Entrée</th><th>Avant</th><th>Après</th></tr></thead><tbody>' + d.map(function(r){ return '<tr class="' + (r[0] === 'laisser branché' || r[0] === 'pré-installer' ? 'keep' : r[0] === 'en attente au sol' || r[0] === 'pré-câbler' ? 'wait' : '') + '"><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td><td>' + esc(r[3]) + '</td></tr>'; }).join('') + '</tbody></table>';
      if (m.length) h += '<table class="chg-tb"><thead><tr><th>Retour</th><th>Avant</th><th>Après</th></tr></thead><tbody>' + m.map(function(r){ return '<tr><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>'; }).join('') + '</tbody></table>';
    }
    if (h.indexOf('chg-c') < 0 && h.indexOf('chg-tb') < 0){ h += '<p class="chg-0">Rien à changer sur le plateau entre ces deux groupes : leurs implantations (projecteurs, pratos, backline) et leurs patchs son sont vides ou identiques. Dès qu\'ils sont remplis, cette fiche liste ce qu\'il faut retirer, installer, déplacer, et les lignes son à laisser branchées ou à repatcher.</p>';
    }
    return h;
  }
  var cs = el('section', { 'class': 'box', id: 'changements' });
  var canchor = $('#route'); if (canchor) canchor.parentNode.insertBefore(cs, canchor.nextSibling);
  el('h2', null, cs, 'Changements de plateau');
  var cb = el('div', { style: 'padding:8px 12px' }, cs);
  el('style', null, document.head).textContent = [
    '.chg-h{font:600 12px var(--fn,monospace);margin:10px 0 6px;color:var(--ink)}.chg-t{color:var(--ink-light);font-weight:400}',
    '.chg-g{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:8px}',
    '.chg-c{border:1px solid var(--rule);padding:6px 8px;font:11px var(--fn,monospace);background:var(--paper)}',
    '.chg-c b{display:block;margin-bottom:3px}.chg-c ul{margin:0;padding-left:16px}',
    '.chg-tb tr.keep td{color:#1A6B1A}.chg-tb tr.wait td:first-child{color:#B26A00}',
    '.chg-tb{border-collapse:collapse;width:100%;font:11px var(--fn,monospace);margin-top:6px}.chg-tb th{text-align:left;background:var(--paper-dark);padding:3px 5px}.chg-tb td{padding:2px 5px;border-bottom:1px dotted var(--rule)}',
    '#route tr.r-nt td{background:rgba(217,130,43,.16)}#route tr.r-nt td:first-child{box-shadow:inset 3px 0 #D9822B}',
    '@media (max-width:640px){#route table.r-h thead{display:none}#route table.r-h tbody tr{display:grid;grid-template-columns:1fr 1fr 74px 30px;border-bottom:1px solid var(--rule,#ccc);padding:2px 0}#route table.r-h td{width:auto!important;border:0}#route table.r-h td:nth-child(4){grid-column:1/4}#route table.r-h td:nth-child(5){grid-row:1;grid-column:4}#route table.r-pr tr{display:block}#route table.r-pr th,#route table.r-pr td{display:block;width:auto}#route table.r-pr th{padding-top:6px;background:none}}',
    '#route table.r-pr th{text-align:left;font-weight:600;white-space:nowrap;width:1%;padding-right:10px}#route table.r-pr input{width:100%}',
    '#fiche .fr-hd{display:flex;flex-wrap:wrap;gap:2mm 6mm;align-items:baseline;border-bottom:1.5px solid #222;padding:1mm 0 2mm;margin-bottom:3mm;font-size:11px}#fiche .fr-hd b{font-size:15px}#fiche .fr-hd b::first-letter{text-transform:uppercase}#fiche .fr-hd span{color:#555}',
    '#fiche .fr-g{display:grid;grid-template-columns:1.35fr 1fr;gap:6mm;align-items:start}#fiche .fr-g h2:first-child{margin-top:0}',
    '#fiche .fr-g table{font-size:10px}#fiche .fr-tl{font-size:10.5px}#fiche .fr-tl td{padding:1.4mm 2mm}#fiche .fr-w{color:#C00;font-weight:600;font-size:.9em}#fiche .fr-tl td.fr-t{font-variant-numeric:tabular-nums;white-space:nowrap;width:13mm}#fiche .fr-tl td:nth-child(3){white-space:nowrap;width:15mm;color:#555}',
    '#fiche .fr-set td{background:#F3EBD3}#fiche .fr-chg td{color:#777;font-style:italic;font-size:.92em}#fiche .fr-bal td:last-child{color:#2F5E8F}#fiche .fr-pub td{background:#E5F0E0;font-weight:600}#fiche .fr-arr td:last-child{color:#6B4FA0}#fiche .fr-pr th{text-align:left;white-space:nowrap;width:32mm;background:none;font-weight:600}#fiche .fr-el td:first-child{white-space:nowrap}#fiche .fr-lim td{color:#555}#fiche .fr-lim span{font-weight:normal;font-size:.9em}',
    '#fiche .fr-todo{font-size:9px;color:#555;margin:2mm 0 0;padding:1.5mm 2mm;border:.5px dashed #bbb}',
    '#fiche .chg-g{display:grid;grid-template-columns:repeat(4,1fr);gap:4mm}#fiche .chg-c{border:.5px solid #C8B888;padding:2mm;font-size:8px}#fiche .chg-c ul{margin:0;padding-left:4mm}'
  ].join('\n');
  function chgRender(){
    var so = soLoad(); cb.innerHTML = '';
    if (!so || so.groups.length < 2){ cs.style.display = 'none'; return; }
    cs.style.display = ''; soSync(so);
    for (var i = 0; i < so.groups.length - 1; i++) cb.insertAdjacentHTML('beforeend', chgHTML(so.groups[i], so.groups[i + 1], false, so.groups.slice(i + 2)));
  }
  chgRender();
  var _ps2 = plSave; plSave = function(){ _ps2(); chgRender(); };
  if (window.SON){ var _put = SON.get; setInterval(function(){ if (document.hidden) return; var j = JSON.stringify(SON.get()); if (j !== chgRender._j){ chgRender._j = j; chgRender(); } }, 1500); }
  window.FICHE_CHG = function(){ var so = soLoad(); if (!so || so.groups.length < 2) return ''; var h = ''; for (var i = 0; i < so.groups.length - 1; i++) h += chgHTML(so.groups[i], so.groups[i + 1], true, so.groups.slice(i + 2)); return h; };
  // fantôme du plateau précédent sur le plan
  var ghostOn = false; try { ghostOn = localStorage.getItem('ghost') === '1'; } catch(e){}
  function ghost(){
    var old = svgs.sol.querySelector('#ghost-layer'); if (old) old.remove();
    var so = soLoad(); if (!ghostOn || !so || so.cur < 1 || !PL.on) return;
    var prev = so.groups[so.cur - 1], items = prev.impl && prev.impl.items || [];
    var gl = e('g', { id: 'ghost-layer', opacity: '.28', 'pointer-events': 'none' }); svgs.sol.insertBefore(gl, PL.layer || null);
    items.forEach(function(it){ if (!T[it.t]) return; var g = e('g', { transform: 'rotate(' + (it.rot || 0) + ' ' + it.x + ' ' + it.y + ')' }, gl); sym(g, { t: it.t, uni: it.t === 'ext' ? 'X' : (it.uni || 'G'), x: it.x, y: it.y, v: 'sol' }); });
    var t = txt(gl, svgs.sol.viewBox.baseVal.x + 12, svgs.sol.viewBox.baseVal.y + 18, 'en transparence : ' + prev.name, { fs: 10, fill: '#5C4A28', a: 'start' });
  }
  var _pd4 = plDraw; plDraw = function(){ _pd4(); ghost(); };
  var _sr = soRender; soRender = function(){ _sr(); var so = soLoad(); if (!so || so.groups.length < 2 || so.cur < 1) return;
    var lb = el('label', { style: 'display:flex;gap:4px;align-items:center;font:11px var(--fn,monospace)' }, soBar), c = el('input', { type: 'checkbox', style: 'padding:0' }, lb); c.checked = ghostOn;
    lb.appendChild(document.createTextNode('voir ' + so.groups[so.cur - 1].name)); c.onchange = function(){ ghostOn = c.checked; try { localStorage.setItem('ghost', ghostOn ? '1' : '0'); } catch(e){} ghost(); }; };
  soRender();

  /* ════════ 11. CONSIGNES LUMIÈRE + SETLIST (par groupe de la soirée) ════════ */
  var LK = PL.KEY + '-consignes';
  var LT_TAGS = ['Strobe OK', 'Pas de strobe', 'Fumée OK', 'Pas de fumée', 'Blinders OK', 'Pas de blinders', 'Noir entre les morceaux', 'Pas de noir', 'Face douce', 'Pas de face sur le chant', 'Contres très présents', 'Ambiance chaude', 'Ambiance froide', 'Pas de rouge', 'Suivre le chant', 'Batteur éclairé', 'Ambiance salle pendant le set', 'Gros final'];
  function ltLoad(){ try { var o = JSON.parse(localStorage.getItem(LK) || 'null'); if (o) return o; } catch(e){} return { n: '', tags: [], sl: [] }; }
  var LT = ltLoad(); LT.tags = LT.tags || []; LT.sl = LT.sl || [];
  function ltSave(){ try { localStorage.setItem(LK, JSON.stringify(LT)); } catch(e){} var o = window.SOIREE && SOIREE.load(); if (o){ o.groups[o.cur].lt = JSON.parse(JSON.stringify(LT)); try { localStorage.setItem(PL.KEY + '-soiree', JSON.stringify(o)); } catch(e){} } }
  function ltEmpty(v){ return !v || (!v.n && !(v.tags || []).length && !(v.sl || []).length); }
  window.LIGHT = { get: function(){ return ltEmpty(LT) ? null : JSON.parse(JSON.stringify(LT)); }, put: function(v){ try { if (v && !ltEmpty(v)) localStorage.setItem(LK, JSON.stringify(v)); else localStorage.removeItem(LK); } catch(e){} } };
  // la soirée emporte les consignes de chaque groupe
  var _snap = snap; snap = function(g){ _snap(g); if (window.PAGE_MODE !== 'son') g.lt = LIGHT.get(); else if (!('lt' in g)) g.lt = null; return g; };
  var _soGo = soGo; soGo = function(o, i){ if (window.PAGE_MODE !== 'son'){ var keep = o.groups[o.cur]; _snap(keep); keep.lt = LIGHT.get(); LIGHT.put(o.groups[i].lt); } _soGo(o, i); };
  function durS(v){ var m = /^(\d+)\s*[:'’m]\s*(\d{1,2})/.exec(String(v || '').trim()); if (m) return (+m[1]) * 60 + (+m[2]); m = /^(\d+)\s*(min|mn)?$/.exec(String(v || '').trim()); return m ? (+m[1]) * 60 : 0; }
  var COLS = [['rouge', '#E0262B'], ['orange', '#F57C1F'], ['ambré', '#F2A33A'], ['ambre', '#F2A33A'], ['jaune', '#F5D63D'], ['vert', '#2FA84F'], ['cyan', '#29C4D9'], ['turquoise', '#29C4D9'], ['bleu nuit', '#1E2F8F'], ['bleu', '#2F6BE0'], ['violet', '#8A3FD1'], ['uv', '#6A1FD1'], ['magenta', '#E02DB5'], ['rose', '#F28BC0'], ['blanc froid', '#DDEBFF'], ['blanc', '#FFFFFF'], ['chaud', '#F5B45A'], ['froid', '#8FB8FF'], ['noir', '#111111'], ['plein feu', '#FFF4D6']];
  function colorsOf(t){ var s = ' ' + String(t || '').toLowerCase() + ' ', out = [];
    COLS.forEach(function(c){ var i = s.indexOf(c[0]); if (i >= 0 && !out.some(function(o){ return o[2] <= i && i < o[2] + o[0].length; })) out.push([c[0], c[1], i]); }); return out.sort(function(a, b){ return a[2] - b[2]; }).slice(0, 4); }
  window.COLORS_OF = colorsOf;
  function durF(s){ return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function parseSL(txt){ if (window.SL_PARSE) return SL_PARSE(txt, colorsOf); return String(txt || '').split(/\r?\n/).map(function(l){ l = l.trim(); if (!l) return null; l = l.replace(/^\s*\d+\s*[\.\)\-–:]\s*/, '');
    var d = '', note = '', mm = /^(.*?\d{1,2}\s*[:'’]\s*\d{2}\s*\)?)\s+[-–]\s+(.+)$/.exec(l); if (mm){ l = mm[1]; note = mm[2].trim(); }
    var m = /[\s\-–(]*(\d{1,2}\s*[:'’]\s*\d{2})\s*\)?\s*$/.exec(l); if (m){ d = m[1].replace(/\s/g, '').replace(/[’']/, ':'); l = l.slice(0, m.index).trim(); }
    else if (!mm){ var m2 = /^(.+?)\s+[-–]\s+(.+)$/.exec(l); if (m2){ l = m2[1]; note = m2[2]; } }
    var amb = [], rest = []; note.split(/\s*[,;]\s*/).forEach(function(x){ if (!x) return; (x.length < 26 && window.COLORS_OF && COLORS_OF(x).length && !/strobe|fum|blinder|noir sec/i.test(x) ? amb : rest).push(x); });
    return [l, d, amb.join(' / '), rest.join(', ')]; }).filter(Boolean); }
  window.PARSE_SL = parseSL;
  if (window.PAGE_MODE !== 'son'){
    var ls = el('section', { 'class': 'box', id: 'consignes' });
    var lanchor = $('#route') || $('#types') || $('#patch'); if (lanchor) lanchor.parentNode.insertBefore(ls, lanchor);
    el('h2', null, ls, 'Consignes lumière & setlist');
    var lb = el('div', { 'class': 'rt lt', style: 'padding:8px 12px' }, ls);
    // (plus de lien « Consignes » : tout se fait dans la setlist)
    el('style', null, document.head).textContent = [
      '.lt .chips{display:flex;flex-wrap:wrap;gap:5px;margin:4px 0 8px}',
      '.lt .chips button{font:11px var(--fn,monospace);border:1px solid var(--rule);background:var(--paper);color:var(--ink-mid);padding:5px 9px;border-radius:14px;cursor:pointer}',
      '.lt .chips button.on{background:var(--ink);color:var(--paper);border-color:var(--ink)}',
      '.lt textarea{width:100%;box-sizing:border-box;font:12px var(--fn,monospace);border:1px solid var(--rule);background:var(--paper);color:var(--ink);padding:6px;min-height:64px;resize:vertical}',
      '.lt td.n{width:24px;color:var(--ink-light)} .lt td.mv button{border:none;background:none;padding:2px 4px;color:var(--ink-light)}',
      '.lt .tot{font:11px var(--fn,monospace);color:var(--ink-mid);margin:4px 0}',
      '.lt .btn-ed{display:inline-block;font:12px var(--fn,monospace);background:var(--ink);color:var(--paper);padding:5px 10px;border-radius:2px;text-decoration:none;margin-right:4px}',
      '.lt td:nth-child(2) input{font-weight:700}.lt td:nth-child(4) input{color:var(--gold,#B8860B)}.lt td input::placeholder,.lt td textarea::placeholder{opacity:.35}',
      '.lt td textarea{font:11px var(--fn,monospace);border:1px solid transparent;background:transparent;color:var(--ink);padding:3px 4px;width:100%;box-sizing:border-box;min-height:0;resize:none;overflow:hidden}',
      '.lt .chips button.ed{border-style:dashed;color:var(--ink-mid)}',
      '#lt-scene{position:fixed;inset:0;z-index:10000;background:#0b0b0b;color:#eee;display:flex;flex-direction:column;font-family:var(--fn,monospace);user-select:none}',
      '#lt-scene .hd{display:flex;align-items:center;gap:8px;padding:10px 12px;border-bottom:1px solid #2a2a2a}#lt-scene .hd b{flex:1;font-size:16px}#lt-scene .pos{color:#888;font-size:14px}',
      '#lt-scene button{font:14px var(--fn,monospace);background:#1c1c1c;color:#eee;border:1px solid #3a3a3a;border-radius:10px;padding:8px 12px;min-height:40px;cursor:pointer}',
      '#lt-scene .tg{padding:6px 12px;font-size:12px;color:#f0b44c;border-bottom:1px solid #222}',
      '#lt-scene .np{padding:12px;font-size:15px;white-space:pre-wrap;color:#ccc;background:#151515;border-bottom:1px solid #222}',
      '#lt-scene .cur>:first-child{margin-top:auto}#lt-scene .cur>:last-child{margin-bottom:auto}#lt-scene .nxt .no{display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
      '#lt-scene .cur{flex:1;display:flex;flex-direction:column;justify-content:flex-start;padding:16px 18px;border-left:6px solid #f0b44c;margin:10px 0;overflow:auto}',
      '#lt-scene .l{display:flex;gap:14px;align-items:baseline;color:#888;font-size:16px}#lt-scene .cur .l .n{font-size:22px;color:#f0b44c}',
      '#lt-scene .cur .t{font-size:clamp(30px,9vw,64px);font-weight:700;line-height:1.1;margin:6px 0 10px}',
      '#lt-scene .cur .a{font-size:clamp(20px,6vw,36px);color:#f0b44c}#lt-scene .cur .no{font-size:clamp(17px,4.8vw,28px);color:#eee;margin-top:10px;white-space:pre-wrap}',
      '#lt-scene .nxt{padding:12px 18px;border-top:1px solid #2a2a2a;color:#999}#lt-scene .nxt .t{font-size:20px;font-weight:700;color:#bbb;margin-top:2px}#lt-scene .nxt .a{font-size:15px;color:#b8873a}#lt-scene .nxt .no{font-size:14px;color:#999}',
      '#lt-scene .clk{display:flex;gap:14px;align-items:baseline;flex-wrap:wrap;padding:6px 12px;font-size:14px;color:#aaa;border-bottom:1px solid #222}#lt-scene .clk .big{font-size:22px;color:#fff;font-weight:700}#lt-scene .clk i{font-style:normal;color:#888;font-size:14px}#lt-scene .clk .late{color:#ff6b5b}#lt-scene .clk .early{color:#7fd17f}#lt-scene .clk .ok{color:#ccc}',
      '#lt-scene .al{margin:8px 12px 0;padding:12px;background:#f0b44c;color:#111;font-size:20px;font-weight:700;border-radius:8px;animation:ltal 1s ease-in-out 4}@keyframes ltal{50%{opacity:.35}}',
      '#lt-scene .band{display:flex;height:16px;border-radius:4px;overflow:hidden;margin-bottom:10px}#lt-scene .band span{flex:1}#lt-scene .nxt .band{height:6px;margin-bottom:4px}',
      '#lt-scene .l .q{font-size:12px;color:#666;border:1px solid #444;border-radius:4px;padding:0 5px}',
      '.lt td .sw{width:18px;height:18px;border:1px solid var(--ink-light);border-radius:50%;padding:0;margin-right:4px;vertical-align:middle;cursor:pointer;flex:none}.lt td .sw.none{background:repeating-linear-gradient(45deg,transparent 0 3px,var(--rule) 3px 4px)!important}',
      '.lt td:nth-child(4){position:relative;white-space:nowrap}.lt td:nth-child(4) input{width:calc(100% - 26px)}',
      '.pal-pop{position:absolute;z-index:40;top:100%;left:0;display:grid;grid-template-columns:repeat(5,30px);gap:5px;padding:6px;background:var(--paper);border:1px solid var(--ink);box-shadow:0 4px 12px rgba(0,0,0,.2)}.pal-pop button{width:30px;height:30px;border:1px solid #999;border-radius:50%;padding:0;cursor:pointer}.pal-pop .clr{background:var(--paper);font-size:12px}',
      '.lt .cx{border:1px solid var(--rule);padding:6px;margin-top:6px}.lt .cx .row{display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:6px}.lt .cx textarea{font-size:11px}',
      '#lt-scene .ft{display:flex;gap:10px;padding:10px 12px calc(10px + env(safe-area-inset-bottom));border-top:1px solid #2a2a2a}',
      '#lt-scene .ft button{flex:1;font-size:24px;font-weight:700;min-height:96px;display:flex;flex-direction:column;align-items:center;justify-content:center;border-radius:14px}#lt-scene .ft button small{font-size:12px;font-weight:400;color:#999}',
      '#lt-scene .ft button.go{flex:2;background:#f0b44c;color:#111;border-color:#f0b44c}#lt-scene .ft button.go small{color:#333}#lt-scene .ft button:disabled{opacity:.3}',
      '@media (pointer:coarse){.lt .chips button{padding:8px 12px;font-size:13px}.lt input{font-size:14px;padding:6px}}',
      '@media (max-width:700px){.lt thead{display:none}.lt table,.lt tbody{display:block}.lt tr{display:grid;grid-template-columns:22px 1fr 64px 30px 30px;border-bottom:1px solid var(--rule);padding:4px 0}.lt td{border:none}.lt td:nth-child(4),.lt td:nth-child(5){grid-column:2/4}.lt td:nth-child(6){grid-row:1;grid-column:4}.lt td:nth-child(7){grid-row:1;grid-column:5}.lt .chips button{padding:6px 10px;font-size:12px}}'
    ].join('\n');
    var LT_EDIT = false;
    window.addEventListener('storage', function(e){ if (e.key === LK || e.key === PL.KEY + '-soiree'){ LT = ltLoad(); LT.tags = LT.tags || []; LT.sl = LT.sl || []; ltRender(); } });
    window.LIGHT.set = function(v){ LT = v || { n: '', tags: [], sl: [] }; LT.tags = LT.tags || []; LT.sl = LT.sl || []; ltSave(); ltRender(); };
    function grpName(){ var o = window.SOIREE && SOIREE.load(); return o ? (o.groups[o.cur].name || '') : ($('#plGroup') && $('#plGroup').value || ''); }
    function ltRender(){
      lb.innerHTML = '';
      var gn = grpName(); el('div', { 'class': 'tot' }, lb).textContent = gn ? 'Groupe : ' + gn : 'Groupe courant';
      el('h3', null, lb).textContent = 'Consignes rapides';
      var ch = el('div', { 'class': 'chips' }, lb), folded = LT.tags.length && !LT_EDIT;
      if (folded){ LT.tags.forEach(function(t){ el('button', { type: 'button', 'class': 'on' }, ch).textContent = t; }); var ed = el('button', { type: 'button', 'class': 'ed' }, ch); ed.textContent = '✎ modifier'; ch.onclick = function(){ LT_EDIT = true; ltRender(); }; }
      else if (LT.tags.length){ var ok2 = el('button', { type: 'button', 'class': 'ed' }, ch); ok2.textContent = '✓ ok'; ok2.onclick = function(){ LT_EDIT = false; ltRender(); }; }
      if (!folded && window.TAGCAT){ var tcb = el('div', null, ch); tcb.style.width = '100%'; TAGCAT.render(tcb, { salle: SHORT, implKey: PL.KEY, selected: LT.tags, onChange: function(ren){ ltSave(); if (ren) ltRender(); } }); }
      else if (!folded) LT_TAGS.forEach(function(t){ var b = el('button', { type: 'button', 'class': LT.tags.indexOf(t) >= 0 ? 'on' : '' }, ch); b.textContent = t; b.onclick = function(){ var k = LT.tags.indexOf(t); if (k >= 0) LT.tags.splice(k, 1); else LT.tags.push(t); ltSave(); ltRender(); }; });
      el('h3', null, lb).textContent = 'Notes';
      var ta = el('textarea', { placeholder: 'ex. couleurs du groupe, morceaux calmes, demandes du chanteur…' }, lb); ta.value = LT.n || ''; ta.oninput = function(){ LT.n = ta.value; ltSave(); };
      if (LT.pl && LT.pl.length && window.STAGE){ var pw = el('div', { style: 'margin:6px 0 2px' }, lb); el('div', { style: 'font:600 11px var(--fn);letter-spacing:.06em;color:var(--ink-mid);margin-bottom:3px' }, pw).textContent = 'PLACEMENT SUR SCÈNE (DONNÉ PAR LE GROUPE)';
        var pv = el('div', null, pw); pv.innerHTML = STAGE.svg(LT.pl, { max: 380, ob: LT.ob }); if (LT.plt) el('div', { style: 'font:12px var(--fb);margin-top:3px' }, pw).textContent = LT.plt; }
      el('h3', null, lb).textContent = 'Setlist';
      var cfx = window.SL_CONFLICTS ? SL_CONFLICTS(LT) : []; if (cfx.length){ var wb = el('div', { style: 'background:#fff3e0;border-left:5px solid #d9822b;padding:6px 10px;margin:4px 0 8px;font:12px var(--fn);color:#6a3a00' }, lb);
        el('b', null, wb).textContent = '⚠ À vérifier avec le groupe'; cfx.forEach(function(x){ el('div', null, wb).textContent = x.txt; }); }
      if (LT.sl.length){
        var t = el('table', null, lb); t.innerHTML = '<thead><tr><th>#</th><th>Titre</th><th>Durée</th><th>Ambiance / couleur</th><th>Notes lumière</th><th></th><th></th></tr></thead>';
        var tb = el('tbody', null, t);
        LT.sl.forEach(function(r, i){ var tr = el('tr', null, tb); el('td', { 'class': 'n' }, tr).textContent = i + 1;
          [['Titre', ''], ['durée', '64px'], ['ambiance / couleur', ''], ['notes lumière', '']].forEach(function(c, k){ var td = el('td', c[1] ? { style: 'width:' + c[1] } : null, tr), x = el(k === 3 ? 'textarea' : 'input', k === 3 ? { placeholder: c[0], rows: 1 } : { placeholder: c[0] }, td); x.value = r[k] || '';
            function fit(){ if (k === 3){ x.style.height = 'auto'; x.style.height = x.scrollHeight + 'px'; } }
            x.oninput = function(){ r[k] = x.value; ltSave(); fit(); if (k === 1) tot(); }; setTimeout(fit, 0);
            x.onkeydown = function(ev){ if (ev.key !== 'Enter' || ev.shiftKey) return; ev.preventDefault(); if (i === LT.sl.length - 1){ LT.sl.push(['', '', '', '']); ltSave(); ltRender(); } var n = lb.querySelectorAll('tbody tr')[i + 1]; if (n) n.querySelectorAll('input,textarea')[k].focus(); }; });
          var atd = tr.children[3], sw = el('button', { type: 'button', 'class': 'sw', title: 'Choisir une couleur' }); atd.insertBefore(sw, atd.firstChild);
          function swDraw(){ var cs = colorsOf(r[2]); sw.style.background = cs.length ? (cs.length > 1 ? 'linear-gradient(90deg,' + cs.map(function(c){ return c[1]; }).join(',') + ')' : cs[0][1]) : 'transparent'; sw.classList.toggle('none', !cs.length); }
          swDraw(); atd.querySelector('input').addEventListener('input', swDraw);
          sw.onclick = function(){ var pp = lb.querySelector('.pal-pop'); if (pp){ var same = pp._i === i; pp.remove(); if (same) return; } pp = el('div', { 'class': 'pal-pop' }); pp._i = i; atd.appendChild(pp);
            COLS.filter(function(c){ return ['ambre', 'turquoise', 'chaud', 'froid', 'plein feu', 'noir'].indexOf(c[0]) < 0; }).forEach(function(c){ var b = el('button', { type: 'button', title: c[0], style: 'background:' + c[1] }, pp); b.onclick = function(){ var cur = (r[2] || '').trim(); r[2] = colorsOf(cur).some(function(x){ return x[0] === c[0]; }) ? cur : (cur ? cur + ' / ' : '') + c[0]; atd.querySelector('input').value = r[2]; ltSave(); swDraw(); pp.remove(); }; });
            var cl = el('button', { type: 'button', 'class': 'clr' }, pp); cl.textContent = '✕'; cl.title = 'Effacer'; cl.onclick = function(){ r[2] = ''; atd.querySelector('input').value = ''; ltSave(); swDraw(); pp.remove(); }; };
          var mv = el('td', { 'class': 'mv' }, tr), up = el('button', { type: 'button', title: 'Monter' }, mv); up.textContent = '▲'; up.onclick = function(){ if (!i) return; LT.sl.splice(i - 1, 0, LT.sl.splice(i, 1)[0]); ltSave(); ltRender(); };
          var tx = el('td', { 'class': 'x' }, tr), bx = el('button', { type: 'button', title: 'Retirer' }, tx); bx.textContent = '✕'; bx.onclick = function(){ LT.sl.splice(i, 1); ltSave(); ltRender(); };
        });
        var tt = el('div', { 'class': 'tot' }, lb);
        function tot(){ var s = LT.sl.reduce(function(a, r){ return a + durS(r[1]); }, 0); tt.textContent = LT.sl.length + ' morceaux' + (s ? ' · ≈ ' + Math.round(s / 60) + ' min de musique' : ''); }
        tot();
      }
      var row = el('div', { 'class': 'row', style: 'margin-top:6px' }, lb);
      if (LT.sl.some(function(r){ return r[0]; }) || LT.tags.length || LT.n){ var sc = el('button', { type: 'button', title: 'Affichage plein écran pour le concert : gros texte, fond noir, morceau en cours' }, row); sc.textContent = '▶ Mode concert'; sc.onclick = function(){ location.href = BASE + 'setlist.html?k=' + encodeURIComponent(PL.KEY) + '&play=1'; }; }
      if (LT.sl.some(function(r){ return r[0]; })){ var ce = el('button', { type: 'button', title: 'Une cue par morceau dans une séquence grandMA2 / grandMA3' }, row); ce.textContent = '🎛 Export console'; ce.onclick = consoleExport; }
      var ed = el('a', { 'class': 'btn-ed', href: (($('script[src*="extras.js"]') || {}).src || 'extras.js').replace(/extras\.js[^/]*$/, 'setlist.html') + '?k=' + encodeURIComponent(PL.KEY), title: 'Éditeur complet : ordre au doigt, BPM, effets, enchaînements, impression, CSV' }, row); ed.textContent = '✎ Éditeur de setlist';
      var b1 = el('button', { type: 'button' }, row); b1.textContent = '+ Morceau'; b1.onclick = function(){ LT.sl.push(['', '', '', '']); ltSave(); ltRender(); var r = lb.querySelectorAll('tbody tr'); if (r.length) r[r.length - 1].querySelector('input').focus(); };
      var b2 = el('button', { type: 'button', title: 'Coller la setlist envoyée par le groupe (un titre par ligne, durée en fin de ligne si connue)' }, row); b2.textContent = '📋 Coller une setlist';
      b2.onclick = function(){ var box = lb.querySelector('.paste'); if (box){ box.remove(); return; } box = el('div', { 'class': 'paste' }, lb); var tp = el('textarea', { placeholder: '1. Intro 2:10\n2. Premier titre 3:45\n3. …' }, box); tp.focus();
        var bt = el('div', { 'class': 'row', style: 'margin-top:4px' }, box), ok = el('button', { type: 'button' }, bt); ok.textContent = 'Ajouter ces morceaux'; ok.onclick = function(){ var rows = parseSL(tp.value); if (!rows.length){ toast(tp.value.trim() ? 'Rien de reconnu.' : 'Rien à ajouter : la zone de texte est vide.', [], 4000); return; } LT.sl = LT.sl.filter(function(r){ return r.some(Boolean); }).concat(rows); ltSave(); ltRender(); };
        // fiche ou conduite du groupe en PDF / photo : bouton, ou fichier glissé / collé dans la zone
        var fi = el('input', { type: 'file', accept: 'application/pdf,.pdf,image/*', style: 'display:none' }, bt), fb = el('button', { type: 'button' }, bt), fs = el('span', { style: 'font:11px var(--fn,monospace);color:var(--ink-mid)' }, bt);
        fb.textContent = '📎 Fiche PDF ou photo'; fs.textContent = 'ou glisse / colle le fichier dans la zone';
        function rd(f){ if (!f) return; fs.textContent = 'Lecture de « ' + f.name + ' »…'; ok.disabled = true;
          var vq = (/\?v=\d+/.exec(($('script[src*="extras.js"]') || {}).src || '') || [''])[0];
          (window.FICHE ? Promise.resolve(window.FICHE) : new Promise(function(okk, ko){ var sc = document.createElement('script'); sc.src = BASE + 'fiche.js' + vq; sc.onload = function(){ okk(window.FICHE); }; sc.onerror = ko; document.head.appendChild(sc); }))
            .then(function(F){ return F.text(f, { progress: function(t){ fs.textContent = t; } }).then(function(r){ var C = F.conduite(r), L = C.length ? F.conduiteLines(C) : F.setlist(r.text);
              tp.value = L.length ? L.join('\n') : r.text; fs.textContent = L.length ? L.length + ' lignes lues' + (r.ocr ? ' (OCR : relis bien)' : '') + ', vérifie puis ajoute.' : 'Pas de setlist reconnue : garde seulement les titres.'; }); })
            .catch(function(e){ fs.textContent = 'Lecture impossible (' + ((e && e.message) || 'erreur') + ').'; }).then(function(){ ok.disabled = false; }); }
        function fileOf(dt){ var f = dt && dt.files && dt.files[0]; return f && (/pdf/i.test(f.type + f.name) || /^image\//.test(f.type)) ? f : null; }
        fb.onclick = function(){ fi.click(); }; fi.onchange = function(){ rd(fi.files[0]); fi.value = ''; };
        box.addEventListener('dragover', function(e){ e.preventDefault(); }); box.addEventListener('drop', function(e){ var f = fileOf(e.dataTransfer); if (f){ e.preventDefault(); rd(f); } });
        tp.addEventListener('paste', function(e){ var f = fileOf(e.clipboardData); if (f){ e.preventDefault(); rd(f); } }); };
      if (LT.sl.length || LT.n || LT.tags.length){ var b3 = el('button', { type: 'button' }, row); b3.textContent = 'Vider'; b3.onclick = function(){ var old = LT; LT = { n: '', tags: [], sl: [] }; ltSave(); ltRender(); toast('Consignes vidées.', [{ t: 'Annuler', go: true, f: function(){ LT = old; ltSave(); ltRender(); } }], 6000); }; }
    }
    var SC_I = 0;
    function scene(){
      var sl = LT.sl.filter(function(r){ return r.some(Boolean); }), o = el('div', { id: 'lt-scene' }, document.body);
      var hd = el('div', { 'class': 'hd' }, o); el('b', null, hd).textContent = grpName() || 'Setlist'; var pos = el('span', { 'class': 'pos' }, hd);
      var mk = el('button', { type: 'button', title: 'Noter un repère au temps actuel du morceau' }, hd); mk.textContent = '⏱ Repère';
      mk.onclick = function(){ if (!SC.t0){ flash('Touchez d\'abord « Top départ »'); return; } var r = sl[SC_I]; if (!r) return; var sec = Math.round((Date.now() - SC.s0) / 1000); while (r.length < 9) r.push(r.length === 5 || r.length === 8 ? [] : ''); if (!Array.isArray(r[8])) r[8] = []; r[8].push([sec, 'Repère', '']); r[8].sort(function(a, b){ return a[0] - b[0]; }); ltSave(); flash('Repère à ' + Math.floor(sec / 60) + ':' + String(sec % 60).padStart(2, '0') + ' enregistré'); };
      if (LT.n){ var nb = el('button', { type: 'button' }, hd); nb.textContent = 'Notes'; nb.onclick = function(){ np.hidden = !np.hidden; }; }
      var x = el('button', { type: 'button' }, hd); x.textContent = '✕'; x.onclick = close;
      var clk = el('div', { 'class': 'clk' }, o);   // chrono : morceau, set, retard sur la feuille de route
      if (LT.tags.length) el('div', { 'class': 'tg' }, o).textContent = LT.tags.join(' · ');
      var np = el('div', { 'class': 'np' }, o); np.textContent = LT.n || ''; np.hidden = !!sl.length;
      var al = el('div', { 'class': 'al' }, o); al.hidden = true;
      var cur = el('div', { 'class': 'cur' }, o), nxt = el('div', { 'class': 'nxt' }, o);
      var ft = el('div', { 'class': 'ft' }, o), pv = el('button', { type: 'button' }, ft), nx = el('button', { type: 'button', 'class': 'go' }, ft);
      pv.innerHTML = '◀<small>Précédent</small>';
      pv.onclick = function(){ go(SC_I - 1); }; nx.onclick = function(){ if (!SC.t0){ start(); return; } go(SC_I + 1); };
      if (!sl.length){ ft.style.display = 'none'; cur.style.display = nxt.style.display = 'none'; np.hidden = false; }
      var slot = setSlot();
      function card(box, r, i, big){ box.innerHTML = ''; box.style.borderLeftColor = ''; if (!r){ el('div', { 'class': 't' }, box).textContent = big ? '' : 'Fin du set'; return; }
        var cs = colorsOf(r[2]); if (cs.length){ var band = el('div', { 'class': 'band' }, box); cs.forEach(function(c){ el('span', { style: 'background:' + c[1] }, band); }); if (big) box.style.borderLeftColor = cs[0][1]; }
        var l = el('div', { 'class': 'l' }, box); el('span', { 'class': 'n' }, l).textContent = (big ? '' : 'Ensuite · ') + (i + 1); el('span', { 'class': 'q' }, l).textContent = 'cue ' + (i + 1); if (r[1]) el('span', { 'class': 'd' }, l).textContent = r[1];
        el('div', { 'class': 't' }, box).textContent = r[0] || '—'; if (r[2]) el('div', { 'class': 'a' }, box).textContent = r[2]; if (r[3]) el('div', { 'class': 'no' }, box).textContent = r[3]; }
      function go(i){ var j = Math.max(0, Math.min(sl.length - 1, i)); if (j !== SC_I || !SC.s0) SC.s0 = Date.now(); SC_I = j; SC.done = {}; al.hidden = true;
        card(cur, sl[SC_I], SC_I, true); card(nxt, sl[SC_I + 1], SC_I + 1, false);
        pos.textContent = (SC_I + 1) + ' / ' + sl.length; pv.disabled = SC_I === 0 || !SC.t0; nx.disabled = SC.t0 && SC_I >= sl.length - 1;
        nx.innerHTML = SC.t0 ? 'Suivant ▶<small>&nbsp;</small>' : 'Top départ ▶<small>lance le chrono</small>'; tick(); }
      function start(){ SC.t0 = Date.now(); SC.s0 = Date.now(); SC.warn10 = false; go(SC_I); }
      function mmss(ms){ var s = Math.max(0, Math.round(ms / 1000)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
      function nowMin(){ var d = new Date(), v = d.getHours() * 60 + d.getMinutes() + d.getSeconds() / 60; return d.getHours() < 8 ? v + 1440 : v; }
      function flash(msg){ al.textContent = msg; al.hidden = false; try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch(e){} }
      function tick(){ if (!o.isConnected) return; var t = Date.now(), h = '';
        if (!SC.t0){ clk.innerHTML = '<span>' + new Date().toTimeString().slice(0, 5) + '</span>' + (slot && slot.a != null ? '<span>set prévu ' + hm(slot.a) + (slot.b != null ? '–' + hm(slot.b) : '') + '</span>' : ''); return; }
        var se = t - SC.s0, r = sl[SC_I] || [], dur = durS(r[1]) * 1000;
        h += '<span class="big">' + mmss(se) + (dur ? ' <i>/ ' + r[1] + '</i>' : '') + '</span><span>set ' + mmss(t - SC.t0) + '</span>';
        // fin projetée = maintenant + reste du morceau + morceaux suivants
        var G = LT.gap || {}, gp = function(q){ return q[6] === 'enchaîné' ? 0 : q[6] === 'parlé' ? (G.t != null ? +G.t : 60) : q[6] === 'noir' ? (G.n != null ? +G.n : 10) : (G.p != null ? +G.p : 20); };
        var rest = Math.max(0, dur - se) / 60000 + sl.slice(SC_I + 1).reduce(function(a, q){ return a + durS(q[1]) / 60; }, 0) + sl.slice(SC_I, -1).reduce(function(a, q){ return a + gp(q); }, 0) / 60, endP = nowMin() + rest;
        if (slot && slot.b != null){ var dl = Math.round(endP - slot.b), left = slot.b - nowMin();
          h += '<span class="' + (dl > 2 ? 'late' : dl < -2 ? 'early' : 'ok') + '">fin ≈ ' + hm(Math.round(endP)) + ' (' + (dl > 0 ? '+' : '') + dl + ' min)</span>';
          if (left <= 10 && left > 0 && !SC.warn10){ SC.warn10 = true; flash('Plus que 10 min de set prévues'); } }
        clk.innerHTML = h;
        // pense-bêtes : « 2:10 strobe » dans les notes du morceau
        cues(r[3]).concat((r[8] || []).map(function(e){ return [e[0], [e[1], e[2]].filter(Boolean).join(' : ')]; })).forEach(function(c){ if (SC.done[c[0]]) return; if (se >= (c[0] - 4) * 1000){ SC.done[c[0]] = 1; flash(c[1]); } });
      }
      var tm = setInterval(tick, 1000);
      var sx = null; o.addEventListener('touchstart', function(e){ sx = e.touches[0].clientX; }, { passive: true });
      o.addEventListener('touchend', function(e){ if (sx == null) return; var dx = e.changedTouches[0].clientX - sx; sx = null; if (Math.abs(dx) > 60 && SC.t0) go(SC_I + (dx < 0 ? 1 : -1)); });
      function key(ev){ if (ev.key === 'Escape') close(); else if (ev.key === 'ArrowDown' || ev.key === 'ArrowRight' || ev.key === ' ' || ev.key === 'PageDown'){ ev.preventDefault(); if (!SC.t0) start(); else go(SC_I + 1); } else if (ev.key === 'ArrowUp' || ev.key === 'ArrowLeft' || ev.key === 'PageUp'){ ev.preventDefault(); go(SC_I - 1); } }
      function close(){ clearInterval(tm); document.removeEventListener('keydown', key, true); o.remove(); ltRender(); document.body.style.overflow = ''; try { if (lock) lock.release(); } catch(e){} }
      document.addEventListener('keydown', key, true); document.body.style.overflow = 'hidden';
      var lock = null; try { if (navigator.wakeLock) navigator.wakeLock.request('screen').then(function(l){ lock = l; }, function(){}); } catch(e){}
      if (SC_I >= sl.length) SC_I = 0; if (sl.length) go(SC_I); else tick();
    }
    var SC = { t0: 0, s0: 0, done: {} };
    function setSlot(){ var R2 = window.ROUTE ? ROUTE.get() : null, nm = (grpName() || '').toLowerCase(); if (!R2 || !nm) return null;
      var r = (R2.h || []).filter(function(x){ return /^set/i.test(x[3] || '') && (x[3] || '').toLowerCase().indexOf(nm) >= 0; })[0]; if (!r) return null;
      var f = function(s){ var m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); if (!m) return null; var v = (+m[1]) * 60 + (+m[2]); return +m[1] < 8 ? v + 1440 : v; }; return { a: f(r[0]), b: f(r[1]) }; }
    function hm(v){ v = ((Math.round(v) % 1440) + 1440) % 1440; return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); }
    function cues(note){ var o = [], re = /(\d{1,2}):(\d{2})(?!\d)\s*([^,;·\n]*)/g, m, t = String(note || ''); while ((m = re.exec(t))) o.push([(+m[1]) * 60 + (+m[2]), (m[3] || '').trim() || t]); return o; }
    // export console : une cue par morceau, nommée d'après la setlist
    function consoleExport(){
      var sl = LT.sl.filter(function(r){ return r[0]; }), gn = grpName() || 'Groupe';
      var old = lb.querySelector('.cx'); if (old){ old.remove(); return; }
      var bx = el('div', { 'class': 'cx' }, lb), row = el('div', { 'class': 'row' }, bx);
      el('span', null, row).textContent = 'Séquence n°'; var sq = el('input', { type: 'number', value: (LT.seq || 101), style: 'width:70px' }, row);
      var b2 = el('button', { type: 'button' }, row); b2.textContent = '⬇ Macro grandMA2 (XML)'; var b3 = el('button', { type: 'button' }, row); b3.textContent = '⬇ Macro grandMA3 (XML)';
      var ta = el('textarea', { readonly: '', style: 'min-height:110px' }, bx);
      el('p', { 'class': 'tot' }, bx).textContent = 'Crée la séquence avec une cue vide par morceau, au nom du titre (ambiance en info). Tu enregistres ensuite le contenu de chaque cue. Les lignes se collent aussi telles quelles en ligne de commande.';
      function q(s){ return String(s || '').replace(/"/g, "'"); }
      function lines(ma3){ var n = +sq.value || 101, L = []; L.push((ma3 ? 'Store Sequence ' + n + ' "' + q(gn) + '"' : 'Store Sequence ' + n + ' /nc') ); if (!ma3) L.push('Label Sequence ' + n + ' "' + q(gn) + '"');
        sl.forEach(function(r, i){ L.push('Store Sequence ' + n + ' Cue ' + (i + 1) + ' /nc'); L.push('Label Sequence ' + n + ' Cue ' + (i + 1) + ' "' + q(r[0]) + '"'); if (r[2] || r[3]) L.push((ma3 ? 'Set Sequence ' + n + ' Cue ' + (i + 1) + ' Property "Note" "' : 'Assign Sequence ' + n + ' Cue ' + (i + 1) + ' /info="') + q([r[2], r[3]].filter(Boolean).join(' · ')) + '"'); }); return L; }
      function upd(){ LT.seq = +sq.value || 101; ltSave(); ta.value = lines(false).join('\n'); } sq.oninput = upd; upd();
      function xe(s){ return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }
      function dl(name, txt){ var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([txt], { type: 'text/xml' })); a.download = name; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); }
      var fn = 'Setlist ' + gn.replace(/[^\w\- ]+/g, '').trim();
      b2.onclick = function(){ var L = lines(false); dl(fn + ' (gMA2).xml', '<?xml version="1.0" encoding="utf-8"?>\n<MA xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns="http://schemas.malighting.de/grandma2/xml/MA" xsi:schemaLocation="http://schemas.malighting.de/grandma2/xml/MA http://schemas.malighting.de/grandma2/xml/3.9.60/MA.xsd" major_vers="3" minor_vers="9" stream_vers="60">\n  <Info datetime="' + new Date().toISOString().slice(0, 19) + '" showfile="setlist" />\n  <Macro index="0" name="' + xe(fn) + '">\n' + L.map(function(c, i){ return '    <Macroline index="' + i + '">\n      <text>' + xe(c) + '</text>\n    </Macroline>'; }).join('\n') + '\n  </Macro>\n</MA>\n'); };
      b3.onclick = function(){ var L = lines(true); dl(fn + ' (gMA3).xml', '<?xml version="1.0" encoding="UTF-8"?>\n<GMA3 DataVersion="2.2.5.2">\n  <Macro Name="' + xe(fn) + '">\n' + L.map(function(c){ return '    <MacroLine Command="' + xe(c) + '" />'; }).join('\n') + '\n  </Macro>\n</GMA3>\n'); };
    }
    ltRender();
    var gIn2 = $('#plGroup'); if (gIn2) gIn2.addEventListener('input', function(){ var d = lb.querySelector('.tot'); if (d) d.textContent = 'Groupe : ' + (gIn2.value || ''); });
  }
  window.FICHE_LT = function(v){
    if (ltEmpty(v)) return '';
    var h = '';
    if ((v.tags || []).length) h += '<h2>Consignes</h2><p class="tags">' + v.tags.map(function(t){ return '<b>' + esc(t) + '</b>'; }).join(' · ') + '</p>';
    if (v.n) h += '<h2>Notes</h2><p style="white-space:pre-wrap">' + esc(v.n) + '</p>';
    var sl = (v.sl || []).filter(function(r){ return r.some(Boolean); });
    if (sl.length){ var s = sl.reduce(function(a, r){ return a + durS(r[1]); }, 0);
      var band = sl.some(function(r){ return colorsOf(r[2]).length; }) ? '<div style="display:flex;height:5mm;margin:0 0 2mm;border:.3mm solid #555">' + sl.map(function(r){ var c = colorsOf(r[2]), w = durS(r[1]) || 240; return '<span style="flex:' + w + ';display:flex;flex-direction:column;border-right:.3mm solid #fff">' + (c.length ? c.map(function(x){ return '<i style="flex:1;background:' + x[1] + '"></i>'; }).join('') : '<i style="flex:1;background:#eee"></i>') + '</span>'; }).join('') + '</div>' : '';
      h += '<h2>Setlist' + (s ? ' · ' + durF(s) : '') + '</h2>' + band + '<table><thead><tr><th>#</th><th>Titre</th><th>Durée</th><th>Ambiance / couleur</th><th>Notes lumière</th></tr></thead><tbody>' + sl.map(function(r, i){ return '<tr><td>' + (i + 1) + '</td><td>' + esc(r[0]) + '</td><td>' + esc(r[1]) + '</td><td>' + colorsOf(r[2]).map(function(c){ return '<span style="display:inline-block;width:3mm;height:3mm;border-radius:50%;border:.3mm solid #555;margin-right:1mm;vertical-align:-.5mm;background:' + c[1] + '"></span>'; }).join('') + esc(r[2]) + '</td><td>' + esc(r[3]) + ((r[8] || []).length ? '<br><i>' + r[8].map(function(e){ return durF(e[0]) + ' ' + esc(e[1] + (e[2] ? ' ' + e[2] : '')); }).join(' · ') + '</i>' : '') + '</td></tr>'; }).join('') + '</tbody></table>'; }
    return h;
  };

  /* ════════ 12. IMPLANTATION LUMIÈRE AU DOIGT : palette + adresse libre ════════ */
  if (window.PAGE_MODE !== 'son' && window.PLTYPES && $('#plAdd')){
    function fpOf(t){ return Math.max((T[t] && T[t].fp) || 1, 1); }
    function isGrad(it){ return it.uni === 'G' || (T[it.t] && T[it.t].mode === 'Gradateur'); }
    function occ(self){ var o = [], c = {};
      F.filter(function(f){ return f.v === 'grill'; }).concat(PL.items.filter(function(it){ return it !== self && it.t !== 'ext'; })).forEach(function(f){
        if (isGrad(f)){ if (/^\d+$/.test(f.addr || '')) c[+f.addr] = f; return; }
        var m = /^(\d+)\.(\d+)$/.exec(f.addr || ''); if (m) o.push({ u: +m[1], a: +m[2], b: +m[2] + fpOf(f.t) - 1, f: f }); });
      return { r: o, c: c }; }
    function freeAddr(it){ var oc = occ(it);
      if (isGrad(it)){ for (var c = 1; c < 200; c++) if (!oc.c[c]) return String(c); return ''; }
      var u = +it.uni || uniFor(it.t), n = fpOf(it.t), rs = oc.r.filter(function(r){ return r.u === u; });
      for (var a = 1; a + n - 1 <= 512; a++){ var b = a + n - 1, hit = rs.find(function(r){ return a <= r.b && b >= r.a; }); if (!hit) return u + '.' + String(a).padStart(3, '0'); a = hit.b; }
      return ''; }
    function clash(it){ var oc = occ(it);
      if (isGrad(it)){ var g = oc.c[+it.addr]; return g ? 'circuit déjà pris' + (g.fid ? ' par #' + g.fid : '') : ''; }
      var m = /^(\d+)\.(\d+)$/.exec(it.addr || ''); if (!m) return it.addr ? 'format U.AAA' : ''; var a = +m[2], b = a + fpOf(it.t) - 1;
      if (b > 512) return 'dépasse 512';
      var h = oc.r.find(function(r){ return r.u === +m[1] && a <= r.b && b >= r.a; }); return h ? 'chevauche ' + (h.f.fid ? '#' + h.f.fid + ' ' : '') + h.f.addr : ''; }
    function uniFor(t){ var c = {}; F.concat(PL.items).forEach(function(f){ if (f.t === t && typeof f.uni === 'number') c[f.uni] = (c[f.uni] || 0) + 1; }); var k = Object.keys(c).sort(function(a, b){ return c[b] - c[a]; })[0];
      if (k) return +k; var any = F.find(function(f){ return typeof f.uni === 'number' && UC[f.uni]; }); return any ? any.uni : 6; }
    function autoAddr(it){ if (!it || it.t === 'ext' || it.addr || (T[it.t] && T[it.t].deco)) return; if (!isGrad(it) && (typeof it.uni !== 'number' || !UC[it.uni])) it.uni = uniFor(it.t); it.addr = freeAddr(it); var m = /^(\d+)\./.exec(it.addr); if (m && !isGrad(it)) it.uni = +m[1]; }
    window.PL_AUTOADDR = autoAddr;
    var addB = $('#plAdd'), _add = addB.onclick; addB.onclick = function(e){ var pd = plDraw, n0 = PL.items.length; plDraw = function(){}; try { _add.call(this, e); } finally { plDraw = pd; } if (PL.items.length > n0) autoAddr(PL.items[PL.items.length - 1]); plSave(); plDraw(); };
    var dupB = $('#plDup'); if (dupB) dupB.addEventListener('click', function(){ autoAddr(PL.items[PL.sel]); plSave(); plDraw(); });
    // inspecteur : adresse libre proposée + alerte de chevauchement
    var _pi = plInspector; plInspector = function(){ _pi(); var it = PL.items[PL.sel]; if (!PL.on || !it || it.t === 'ext' || (T[it.t] && T[it.t].deco)) return;
      var ai = Array.prototype.find.call(document.querySelectorAll('#ib .pli input'), function(x){ return /^ex\. (6\.001|7)$/.test(x.placeholder); }); if (!ai) return;
      var row = $('#ib .lp-free'), lb2; if (!row){ lb2 = el('label', { 'class': 'lp-free-l' }); lb2.textContent = 'Libre'; row = el('div', { 'class': 'lp-free' }); ai.parentNode.insertBefore(row, ai.nextSibling); ai.parentNode.insertBefore(lb2, row); ai.addEventListener('input', function(){ fill(); }); }
      function fill(){ var cur = PL.items[PL.sel]; if (!cur) return; row.innerHTML = ''; var f = freeAddr(cur), k = clash(cur);
        if (f && f !== cur.addr){ var b = el('button', { type: 'button' }, row); b.textContent = '→ ' + f; b.title = 'Prendre la première ' + (isGrad(cur) ? 'ligne' : 'adresse') + ' libre'; b.onclick = function(){ cur.addr = f; var m = /^(\d+)\./.exec(f); if (m && !isGrad(cur)) cur.uni = +m[1]; plSave(); INS.for = -1; plDraw(); }; }
        var s = el('span', null, row); s.textContent = k ? '⚠ ' + k : (cur.addr ? '✓ libre' : ''); s.style.color = k ? '#C62828' : '#1A6B1A'; }
      fill(); };
    // palette : toucher un projo puis toucher le plan
    var ARM = null, lpal = el('div', { 'class': 'lp-pal' }), lpa = $('.plot-area'); if (lpa) lpa.insertBefore(lpal, $('#pltools'));
    function lpPlace(){ var sob = $('#soiree'); if (sob && sob.parentNode === lpa) lpa.insertBefore(lpal, sob.nextSibling); }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', lpPlace); else setTimeout(lpPlace, 0);
    function shortN(k){ return k === 'ext' ? 'Source groupe' : T[k].n.replace(/^(Robe|Chauvet|Martin|OXO|Briteq|DTS|Look Solutions|Ayrton|Elation|Cameo|Showtec|ETC|Robert Juliat|Prolights|Clay Paky|Contest|ADJ|Starway) /i, ''); }
    window.LP_RENDER = function(){ if (plLocked() && ARM){ ARM = null; document.body.classList.remove('armed'); } lpRender(); };
    // liste = stock de la salle (onglet Matériel) en premier, avec « dispo / total » ; les autres projecteurs de la salle seulement s'il en reste à poser
    function lpOrder(){ var S = window.STOCK || {}, st = Object.keys(S).filter(function(k){ return T[k]; });
      return ['ext'].concat(st, PLTYPES.filter(function(k){ return k !== 'ext' && st.indexOf(k) < 0; })); }
    function lpRender(){ lpal.innerHTML = ''; var S = window.STOCK || {}, hasS = Object.keys(S).length > 0;
      lpOrder().forEach(function(k){ var cap = k === 'ext' ? Infinity : plCap(k), left = k === 'ext' ? Infinity : cap - PL.items.filter(function(it){ return it.t === k; }).length, inS = S[k] != null;
        if (hasS && !inS && k !== 'ext' && left <= 0) return;   // projecteur fixe de la salle, déjà posé : pas dans la liste
        var b = el('button', { type: 'button', 'data-t': k, 'class': (ARM === k ? 'on' : '') + (left <= 0 ? ' out' : '') + (inS ? ' stk' : '') }, lpal);
        b.innerHTML = esc(shortN(k)) + (k === 'ext' ? '' : ' <i>' + Math.max(left, 0) + (inS ? '/' + S[k] : '') + '</i>');
        b.title = k === 'ext' ? 'Source du groupe : glisser sur le plan, ou toucher puis toucher le plan' : left <= 0 ? 'Plus rien en stock (tout est déjà posé) : dépassement signalé' : (inS ? left + ' dispo sur ' + S[k] + ' en stock' : left + ' à poser') + ' — glisser sur le plan, ou toucher puis toucher le plan';
        b.onclick = function(){ if (b.dataset.dragged){ delete b.dataset.dragged; return; } ARM = ARM === k ? null : k; document.body.classList.toggle('armed', !!ARM); lpRender(); };
        b.addEventListener('pointerdown', function(ev){ lpDrag(ev, b, shortN(k), function(cx, cy){ lpPut(k, cx, cy); }); }); });
      lpal.style.display = PL.on && !plLocked() && !svgs.sol.hasAttribute('hidden') ? '' : 'none'; }
    function lpPut(t, cx, cy){ var pt = svgs.sol.createSVGPoint(); pt.x = cx; pt.y = cy; var p = pt.matrixTransform(svgs.sol.getScreenCTM().inverse());
      var sel = $('#plType'); if (!Array.prototype.some.call(sel.options, function(o){ return o.value === t; })){ var o = el('option', { value: t }, sel); o.textContent = T[t].n; } sel.value = t;
      $('#plAdd').click(); var it = PL.items[PL.items.length - 1]; it.x = Math.round(p.x); it.y = Math.round(p.y); PL.sel = PL.items.length - 1; PL.msel = [];
      ARM = null; document.body.classList.remove('armed'); plSave(); plDraw(); }
    svgs.sol.addEventListener('pointerdown', function(ev){ if (!ARM || !PL.on) return; ev.stopPropagation(); ev.preventDefault(); lpPut(ARM, ev.clientX, ev.clientY); }, true);
    // glisser-déposer depuis la palette (souris et doigt) : au doigt, il faut tirer vers le bas, la palette défile toujours à l'horizontale
    var LPGH = null;
    window.LP_DRAG = function(ev, b, lab, put){ lpDrag(ev, b, lab, put); };   // aussi pour musiciens et pratos (section musiciens)
    window.LP_PT = function(cx, cy){ var pt = svgs.sol.createSVGPoint(); pt.x = cx; pt.y = cy; return pt.matrixTransform(svgs.sol.getScreenCTM().inverse()); };
    function lpDrag(ev, b, lab, put){ if (ev.button > 0 || !PL.on) return; var x0 = ev.clientX, y0 = ev.clientY, touch = ev.pointerType !== 'mouse', on = false;
      function over(e){ var r = svgs.sol.getBoundingClientRect(); return e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom; }
      function mv(e){ var dx = e.clientX - x0, dy = e.clientY - y0;
        if (!on){ if (Math.abs(dx) + Math.abs(dy) < 7) return; if (touch && Math.abs(dy) < Math.abs(dx)){ end(); return; } on = true; try { b.setPointerCapture(e.pointerId); } catch(x){}
          LPGH = el('div', { 'class': 'lp-ghost' }, document.body); LPGH.textContent = '＋ ' + lab; document.body.classList.add('lp-dragging'); }
        e.preventDefault(); LPGH.style.transform = 'translate(' + (e.clientX + 12) + 'px,' + (e.clientY + 12) + 'px)'; svgs.sol.classList.toggle('lp-drop', over(e)); }
      function up(e){ if (on){ b.dataset.dragged = '1'; setTimeout(function(){ delete b.dataset.dragged; }, 400); if (over(e)) put(e.clientX, e.clientY); } end(); }
      function end(){ document.removeEventListener('pointermove', mv); document.removeEventListener('pointerup', up); document.removeEventListener('pointercancel', end);
        if (LPGH){ LPGH.remove(); LPGH = null; } svgs.sol.classList.remove('lp-drop'); document.body.classList.remove('lp-dragging'); }
      document.addEventListener('pointermove', mv, { passive: false }); document.addEventListener('pointerup', up); document.addEventListener('pointercancel', end); }
    var _pd3 = plDraw; plDraw = function(){ _pd3(); lpRender(); };
    var _ps3 = plSet; plSet = function(on){ _ps3.apply(this, arguments); if (!on){ ARM = null; document.body.classList.remove('armed'); } lpRender(); };
    var _sh3 = show; show = function(v){ _sh3(v); lpRender(); };
    document.addEventListener('keydown', function(ev){ if (ev.key === 'Escape' && ARM){ ARM = null; document.body.classList.remove('armed'); lpRender(); } });
    el('style', null, document.head).textContent = [
      '.lp-pal{display:flex;flex-wrap:wrap;gap:6px;padding:6px 4px 8px;border-bottom:1px dashed var(--rule);margin-bottom:4px}',
      '.mus-ask{position:fixed;z-index:9999;width:290px;padding:10px;border:1px solid var(--ink);border-radius:10px;background:var(--paper);color:var(--ink);box-shadow:0 12px 28px rgba(0,0,0,.35);font:12px var(--fn,monospace)}.mus-ask label{display:block;font-weight:700;margin-bottom:6px}.mus-ask input{width:100%;box-sizing:border-box;font-size:16px;padding:7px 8px;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink)}.mus-ch{display:flex;flex-wrap:wrap;gap:4px;margin:8px 0}.mus-ch button,.mus-row button{min-height:32px;padding:3px 9px;border:1px solid var(--rule);border-radius:999px;background:var(--paper);color:var(--ink);font:inherit;cursor:pointer}.mus-row{display:flex;gap:6px;justify-content:flex-end}.mus-row button[type=submit]{background:var(--ink);color:var(--paper);border-color:var(--ink);border-radius:6px}'
      + '.lp-pal button{touch-action:pan-x;cursor:grab}.lp-ghost{position:fixed;left:0;top:0;z-index:9999;pointer-events:none;padding:6px 12px;border-radius:999px;background:var(--gold,#B8860B);color:#fff;font:700 12px var(--fn,monospace);box-shadow:0 8px 18px rgba(0,0,0,.35)}body.lp-dragging{cursor:grabbing;user-select:none}#plot-sol.lp-drop{outline:3px dashed var(--gold,#B8860B);outline-offset:-3px}',
      '.lp-pal button{font:12px var(--fn,monospace);border:1px solid var(--gold,#B8860B);background:var(--paper);color:var(--ink);padding:7px 10px;border-radius:16px;cursor:pointer;min-height:34px}',
      '.lp-pal button i{font-style:normal;color:var(--ink-light);margin-left:3px}.lp-pal button.on{background:var(--gold,#B8860B);color:#fff}.lp-pal button.on i{color:#fff}.lp-pal button.out{opacity:.35}',
      'body.armed #plot-sol{cursor:crosshair}',
      '.lp-free{display:flex;gap:6px;align-items:center;font:11px var(--fn,monospace)}.lp-free button{font:11px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:3px 8px;border-radius:2px;cursor:pointer}',
      '@media (pointer:coarse){.so-bar button,.so-bar input,#pltools button,#pltools select,#pltools input,#ib input,#ib select,#ib button{min-height:36px;font-size:13px}}',
      '@media (max-width:700px){.lp-pal button{flex:1 1 auto}#inspector.active{position:sticky;bottom:0;z-index:50;max-height:55vh;overflow:auto;box-shadow:0 -6px 20px rgba(0,0,0,.25)}}'
    ].join('\n');
    lpRender();
  }

  /* ════════ 13. PLATEAU SON EN GRISÉ SUR LE PLAN LUMIÈRE ════════ */
  if (window.PAGE_MODE !== 'son'){
    var SPK = PL.KEY.replace('implantation-sol', 'son-plateau'), SREF = PL.KEY + '-sonref';
    function jget(k){ try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch(e){ return null; } }
    function slim(items){ return (items || []).filter(function(it){ return (/^s_/.test(it.t) && it.t !== 's_riser') || it.t === 'ext'; }).map(function(it){ return { t: it.t, x: it.x, y: it.y, rot: it.rot || 0, lbl: it.lbl || '' }; }); }
    // plateau son de chaque groupe : depuis la page son de la salle (même navigateur) ou depuis un lien reçu
    var PERS = /chant|ch(œ|oe)ur|voix|vocal|\bmc\b|lead|violon|sax|trompette|trombone|flûte|flute|accord[ée]on|cajon|contrebasse|acoustique|harmonica|ukul/i, NOTP = /grosse|caisse|charl|tom|oh |overhead|\bdi\b/i;
    // micro = [x, y, k] : k&1 pied de micro, k&2 musicien derrière
    function mics(son){ return ((son && son.inputs) || []).filter(function(r){ return r.x != null; }).map(function(r){ var s = r.src || ''; var pe = PERS.test(s) && !NOTP.test(s), a = [r.x, r.y, (/^(sans|pince)$/i.test(r.pied || '') ? 0 : 1) | (pe ? 2 : 0) | (/grosse|caisse|charl|\btom|\boh\b|overhead|kick|snare/i.test(s) ? 4 : 0) | (/clavier|piano|synth|keys/i.test(s) ? 8 : 0) | (/\bdj|djm|platine/i.test(s) ? 16 : 0) | (/basse|bass/i.test(s) ? 32 : 0) | (/guitare|gtr|guit/i.test(s) && !/acoustique/i.test(s) ? 64 : 0)]; if (pe) a.push(who(s)); return a; }); }
    function who(s){ s = s.replace(/\s*\b(micro|mic|DI|L|R)\b\s*/gi, ' ').replace(/\(([^)]*)\)/, '$1').trim().toLowerCase(); return s.length > 22 ? s.slice(0, 21) + '…' : s; }
    function pack(items, son){ return { it: slim(items), mc: mics(son) }; }
    function sonMap(){ var m = {}, so = jget(SPK + '-soiree');
      if (so && so.groups) so.groups.forEach(function(g, i){ var v = pack(g.impl && g.impl.items, i === so.cur ? (jget(SPK.replace('-plateau', '')) || g.son) : g.son); m['#' + i] = v; if (g.name) m[g.name.toLowerCase()] = v; });
      else { var cur = jget(SPK); if (cur && cur.items){ m['#0'] = pack(cur.items, jget(SPK.replace('-plateau', ''))); if (cur.group) m[cur.group.toLowerCase()] = m['#0']; } }
      return sNorm(m); }
    function sNorm(m){ Object.keys(m || {}).forEach(function(k){ if (Array.isArray(m[k])) m[k] = { it: m[k], mc: [] }; }); return m || {}; }
    function refMap(){ return sNorm(jget(SREF)); }
    window.SONREF = { get: function(){ var m = sonMap(), r = refMap(); Object.keys(r).forEach(function(k){ if (!m[k]) m[k] = r[k]; }); return Object.keys(m).length ? m : null; }, put: function(v){ try { if (v) localStorage.setItem(SREF, JSON.stringify(v)); } catch(e){} } };
    var sonOn = true; try { sonOn = localStorage.getItem('son-ghost') !== '0'; } catch(e){}
    function sonItems(){ var m = sonMap(), so = soLoad(), name = so ? (so.groups[so.cur].name || '') : ($('#plGroup') && $('#plGroup').value || ''), idx = so ? so.cur : 0;
      if (window.SON_FOR){ name = SON_FOR.n; idx = SON_FOR.i; }
      // priorité : même nom (page son de ce navigateur, puis lien reçu), puis même place dans la soirée
      var r = refMap(), k = name.toLowerCase(), named = Object.keys(m).concat(Object.keys(r)).some(function(x){ return x[0] !== '#'; });
      if (k && (m[k] || r[k])) return m[k] || r[k]; if (k && named) return null; return r['#' + idx] || m['#' + idx] || null; }
    function sonLayer(){
      var old = svgs.sol.querySelector('#son-ghost'); if (old) old.remove();
      if (!sonOn && !window.SON_GHOST_FORCE) return; var so0 = sonItems();   /* dossier PDF : plateau son toujours dessiné */ if (!so0 || (!so0.it.length && !so0.mc.length)) return; var items = so0.it;
      var c = '#00695C', cb = 'rgba(0,105,92,0.13)', gl = e('g', { id: 'son-ghost', 'pointer-events': 'none' });   // mêmes symboles et couleurs que la page son
      svgs.sol.insertBefore(gl, PL.on && PL.layer ? PL.layer : null);
      function B(t, a){ e(t, Object.assign({}, a, { fill: cb, stroke: c, 'stroke-width': 1.4 }), g); }
      function L(a){ a.stroke = a.stroke || c; a['stroke-width'] = a['stroke-width'] || .8; a.fill = a.fill || 'none'; return e(a.d ? 'path' : a.r ? 'circle' : 'line', a, g); }
      var g, fl = so0.mc.reduce(function(a, m){ return a | (Array.isArray(m) ? m[2] : 0); }, 0), any = so0.mc.length > 0;
      // un instrument joué = net ; présent mais pas joué (reste sur le plateau) = très pâle
      function plays(t, lbl){ if (/non utilis|pas jou/i.test(lbl || '')) return false; if (!any) return true;
        return t === 's_drum' ? !!(fl & 4) : t === 's_keys' ? !!(fl & 8) : t === 's_dj' ? !!(fl & 16) : t === 's_bass' ? !!(fl & 32) : t === 's_gtr' ? !!(fl & 64) : true; }
      items.forEach(function(it){ var x = it.x, y = it.y, lab = it.lbl, dy = 0, on = plays(it.t, it.lbl);
        g = e('g', { transform: 'rotate(' + (it.rot || 0) + ' ' + x + ' ' + y + ')', opacity: on ? '.85' : '.3' }, gl);
        switch (it.t){
          case 's_max12': case 's_max15': case 's_sx300': B('path', { d: 'M' + (x - 18) + ',' + (y - 8) + ' h36 l-6,16 h-24 Z' }); L({ x1: x - 11, y1: y + 4, x2: x + 11, y2: y + 4 }); lab = lab && !/non utilis/i.test(lab) ? lab : 'retour'; dy = 20; break;
          case 's_drum': if (window.ST_ICONS) ST_ICONS.kit(g, x, y, c, cb); else B('circle', { cx: x, cy: y, r: 34 }); lab = 'batterie'; dy = 46; break;
          case 's_bass': case 's_gtr': B('rect', { x: x - 18, y: y - 11, width: 36, height: 22, rx: 2 }); for (var i = -12; i <= 12; i += 6) L({ x1: x + i, y1: y - 7, x2: x + i, y2: y + 7, 'stroke-width': .7 }); lab = lab || (it.t === 's_bass' ? 'ampli basse' : 'ampli guitare'); dy = 22; break;
          case 's_keys': if (window.ST_ICONS) ST_ICONS.keys(g, x, y, c, cb); else B('rect', { x: x - 55, y: y - 12, width: 110, height: 24, rx: 2 }); lab = lab || 'clavier'; dy = 30; break;
          case 's_dj': if (window.ST_ICONS) ST_ICONS.mach(g, x, y, c, cb); else B('rect', { x: x - 55, y: y - 28, width: 110, height: 56, rx: 3 }); lab = lab || 'table DJ'; dy = 36; break;
          case 's_riser': if (PL.items.some(function(p2){ return p2.t === 'prato' && Math.abs(p2.x - x) < 60 && Math.abs(p2.y - y) < 40; })) return;   // déjà posé en prato sur le plan
            e('rect', { x: x - 100, y: y - 50, width: 200, height: 100, fill: 'rgba(139,107,46,.10)', stroke: '#8B6B2E', 'stroke-width': 1.2, 'stroke-dasharray': '6 3' }, g); L({ d: 'M' + (x - 100) + ',' + (y - 50) + ' L' + (x + 100) + ',' + (y + 50) + ' M' + (x + 100) + ',' + (y - 50) + ' L' + (x - 100) + ',' + (y + 50), stroke: '#8B6B2E', 'stroke-width': .5 }); lab = ''; break;
          case 's_mic': case 's_micp': B('circle', { cx: x, cy: y, r: 6 }); L({ d: 'M' + x + ',' + y + ' l9,-9', 'stroke-width': 1.6, 'stroke-linecap': 'round' }); lab = ''; break;
          case 'ext': B('rect', { x: x - 22, y: y - 9, width: 44, height: 18, rx: 3 }); dy = 20; break;
          default: lab = ''; return;   // multis, prises, DI : inutiles pour la lumière
        }
        if (lab) txt(gl, x, y + dy, lab + (on ? '' : ' (pas jouée)').replace('(pas jouée)', /s_drum/.test(it.t) ? '(pas jouée)' : '(pas utilisé)'), { fs: 8.5, fill: c }).setAttribute('opacity', on ? '.85' : '.35');
      });
      // pieds de micro (positions de la page son) et musiciens
      var ppl = [];
      var realMus = PL.items.some(function(it){ return it.t === 'mus'; });   // musiciens déjà posés sur le plan (partagés avec la page son) : pas de silhouettes fantômes en double
      function person(x, y, nm){ if (realMus) return; var near = ppl.find(function(p){ return Math.hypot(p[0] - x, p[1] - y) < 55; }); if (near){ if (nm && near[3] && near[2].indexOf(nm) < 0 && near[2].length < 40){ near[2] += ' · ' + nm; near[3].textContent = near[2]; } return; } var rec = [x, y, nm || '', null]; ppl.push(rec);
        if (nm){ rec[3] = txt(gl, x, y + 21, nm, { fs: 9, fill: '#1F6F68', fw: 600 }); }
        var pc = '#1F6F68', pg = e('g', null, gl); e('circle', { cx: x, cy: y - 8, r: 7, fill: pc, stroke: '#fff', 'stroke-width': 1 }, pg); e('path', { d: 'M' + (x - 14) + ',' + (y + 10) + ' Q' + x + ',' + (y - 8) + ' ' + (x + 14) + ',' + (y + 10) + ' Z', fill: pc, stroke: '#fff', 'stroke-width': 1 }, pg); }
      items.forEach(function(it){ if (it.t === 's_drum' && (!any || fl & 4)) person(it.x, it.y - 50, 'batteur'); else if (it.t === 's_keys' && (!any || fl & 8)) person(it.x, it.y - 34, 'claviériste'); else if (it.t === 's_dj' && (!any || fl & 16)) person(it.x, it.y - 58, 'DJ'); else if (it.t === 's_bass' && (!any || fl & 32)) person(it.x, it.y + 62, 'bassiste'); else if (it.t === 's_gtr' && (!any || fl & 64)) person(it.x, it.y + 62, 'guitariste'); });
      so0.mc.forEach(function(m){ if (!Array.isArray(m)) m = [m.x, m.y, (/^(sans|pince)$/i.test(m.p || '') ? 0 : 1) | (PERS.test(m.s || '') && !NOTP.test(m.s || '') ? 2 : 0), who(m.s || '')];
        if ((m[2] & 1) && !PL.items.some(function(q){ return q.t === 'mus' && Math.hypot(q.x - m[0], q.y - m[1]) < 60; })){ e('circle', { cx: m[0], cy: m[1], r: 6, fill: cb, stroke: c, 'stroke-width': 1.4, opacity: .85 }, gl); e('path', { d: 'M' + m[0] + ',' + m[1] + ' l9,-9', stroke: c, 'stroke-width': 1.6, 'stroke-linecap': 'round', opacity: .85 }, gl); }
        if (m[2] & 2) person(m[0], m[1] - 30, m[3]); });
    }
    var _pd5 = plDraw; plDraw = function(){ _pd5(); sonLayer(); };
    var sTg = el('label', { 'class': 'son-tg', style: 'display:flex;gap:4px;align-items:center;font:11px var(--fn,monospace);color:#4A6B66' }), sCb = el('input', { type: 'checkbox', style: 'padding:0' }, sTg);
    sTg.appendChild(document.createTextNode('👻 plateau son (musiciens, micros, retours)')); sCb.checked = sonOn; sCb.onchange = function(){ sonOn = sCb.checked; try { localStorage.setItem('son-ghost', sonOn ? '1' : '0'); } catch(e){} sonLayer(); };
    function placeTg(){ var si = sonItems(), have = !!(si && (si.it.length || si.mc.length)); sTg.style.display = have ? '' : 'none'; if (soBar && sTg.parentNode !== soBar) soBar.appendChild(sTg); }
    var _srG = soRender; soRender = function(){ _srG(); placeTg(); };
    placeTg(); sonLayer();
  }

  // ═══ 20 · Musiciens et praticables : des éléments du plan sol comme les projecteurs ═══
  // (sélection, inspecteur, glisser, rotation ⟲ ⟳ / R, dupliquer, copier-coller, annuler) — sans adresse ni DMX
  if (typeof PL !== 'undefined' && typeof T !== 'undefined' && svgs && svgs.sol && window.STAGE){
    T.mus = { n: 'Musicien', mode: '—', sym: 'mus', deco: true }; T.prato = { n: 'Praticable 2 × 1 m', mode: '—', sym: 'prato', deco: true };
    if (window.PAGE_MODE === 'son') plLoad();   // la page son écarte au chargement les types inconnus : on relit maintenant que musiciens et pratos existent
    var DECO = function(it){ return it && T[it.t] && T[it.t].deco; };
    var MB = SHORT === 'Jack Jack' ? [105, 107, 1090, 513] : [450, 110, 1074, 475];   // zone de jeu (face en bas du plan) ; Toï Toï : entre les subs, derrière le bord de scène (jamais sur la découpe)
    function mX(p){ return Math.round(MB[0] + p / 100 * (MB[2] - MB[0])); } function mY(p){ return Math.round(MB[1] + p / 100 * (MB[3] - MB[1])); }
    var PCOL = '#6A1B9A';
    function drawMus(g, it){ var x = it.x, y = it.y, K = PPM / 100, ins = String(it.ins || ''), c = PCOL;
      // page son : l'instrument posé à part (batterie, clavier, DJ) remplace le dessin porté par le musicien
      if (window.PAGE_MODE === 'son'){ var near = function(t){ return PL.items.some(function(q){ return q.t === t && Math.hypot(q.x - x, q.y - y) < 1.6 * PPM; }); };
        if (near('s_drum')) ins = ins.replace(/Batterie/g, ''); if (near('s_keys')) ins = ins.replace(/Clavier/g, ''); if (near('s_dj')) ins = ins.replace(/Machines/g, ''); }
      function E(t, a){ return e(t, a, g); }
      if (/Batterie/.test(ins)){ var D = function(cx, cy){ return [x + cx * K, y + cy * K]; };
        [[-50, 62, 22], [56, 64, 25]].forEach(function(q){ var p = D(q[0], q[1]); E('circle', { cx: p[0], cy: p[1], r: q[2] * K, fill: 'none', stroke: c, 'stroke-width': .6, 'stroke-dasharray': '2 1.5' }); });
        var kq = D(0, 62); E('rect', { x: kq[0] - 26 * K, y: kq[1] - 24 * K, width: 52 * K, height: 48 * K, rx: 6 * K, fill: 'rgba(106,27,154,.10)', stroke: c, 'stroke-width': 1 });
        [[-15, 48, 12], [15, 48, 12], [-30, 30, 17], [-60, 18, 17], [44, 28, 20]].forEach(function(q){ var p = D(q[0], q[1]); E('circle', { cx: p[0], cy: p[1], r: q[2] * K, fill: '#F2EDE0', stroke: c, 'stroke-width': .9 }); });
        E('circle', { cx: x, cy: y, r: 16 * K, fill: 'none', stroke: c, 'stroke-width': .6 }); }
      if (/Clavier/.test(ins)){ var ky = y + 60 * K, kx = x, kg = g;
        // batteur-claviériste (one-man band) : clavier côté cour du kit, tourné vers lui
        if (/Batterie/.test(ins)){ kx = x + 122 * K; ky = y + 52 * K; kg = e('g', { transform: 'rotate(-38 ' + kx + ' ' + ky + ')' }, g); }
        e('rect', { x: kx - 70 * K, y: ky - 18 * K, width: 140 * K, height: 36 * K, rx: 2, fill: 'rgba(106,27,154,.10)', stroke: c, 'stroke-width': 1 }, kg);
        for (var kk = 1; kk < 14; kk++) e('line', { x1: kx - 70 * K + kk * 10 * K, y1: ky - 18 * K, x2: kx - 70 * K + kk * 10 * K, y2: ky, stroke: c, 'stroke-width': .5 }, kg); }
      if (/Guitare|Basse|Banjo/.test(ins)) E('path', { d: 'M' + (x - 22 * K) + ',' + (y + 22 * K) + ' L' + (x + 26 * K) + ',' + (y + 14 * K), stroke: c, 'stroke-width': 2.2, 'stroke-linecap': 'round', opacity: .7 });
      if (/Contrebasse/.test(ins)) E('ellipse', { cx: x + 26 * K, cy: y + 26 * K, rx: 16 * K, ry: 22 * K, fill: 'none', stroke: c, 'stroke-width': 1 });
      if (/Machines/.test(ins)) E('rect', { x: x - 50 * K, y: y + 32 * K, width: 100 * K, height: 45 * K, rx: 2, fill: 'rgba(106,27,154,.10)', stroke: c, 'stroke-width': 1 });
      // page son : si un micro chant de l'input list est déjà posé près du musicien, on ne dessine pas un second pied
      var vocNear = window.PAGE_MODE === 'son' && window.SON && (SON.get().inputs || []).some(function(i){ return /chant|voix|vocal|lead|ch(oe|œ)ur|backing|chœur/i.test(i.src || '') && i.x != null && Math.hypot(i.x - x, i.y - y) < 1.3 * (typeof PPM !== 'undefined' ? PPM : 100); });
      if (/Chant/.test(ins) && !vocNear){   // pied de micro vu de dessus : trépied + perche + micro devant la bouche vu de dessus : trépied + perche + micro devant la bouche
        var dr = /Batterie/.test(ins), kb = /Clavier/.test(ins), B = dr && kb ? [62, -8] : dr ? [-42, -4] : (kb ? [-88, 40] : [0, 46]), M = dr && kb ? [9, 15] : dr ? [-10, 15] : (kb ? [-12, 18] : [0, 19]);   // batteur-claviériste : pied côté clavier
        var bx = x + B[0] * K, by = y + B[1] * K, mx = x + M[0] * K, my = y + M[1] * K;
        [90, 210, 330].forEach(function(a){ var r = a * Math.PI / 180; E('line', { x1: bx, y1: by, x2: bx + Math.cos(r) * 15 * K, y2: by + Math.sin(r) * 15 * K, stroke: '#333', 'stroke-width': 1.1, 'stroke-linecap': 'round' }); });
        E('line', { x1: bx, y1: by, x2: mx, y2: my, stroke: '#333', 'stroke-width': 1.3, 'stroke-linecap': 'round' });
        E('circle', { cx: bx, cy: by, r: 2.6 * K + .6, fill: '#333' });
        var ang = Math.atan2(my - by, mx - bx) * 180 / Math.PI; E('ellipse', { cx: mx, cy: my, rx: 5 * K + .8, ry: 3 * K + .6, fill: '#555', stroke: '#fff', 'stroke-width': .6, transform: 'rotate(' + ang.toFixed(1) + ' ' + mx + ' ' + my + ')' }); }
      // silhouette vue de dessus, le nez vers où regarde le musicien (0° = vers le public)
      E('ellipse', { cx: x, cy: y, rx: 22 * K, ry: 12 * K, fill: c, stroke: '#fff', 'stroke-width': 1, 'class': 'fb' });
      E('circle', { cx: x, cy: y, r: 9.5 * K, fill: '#8E3FB8', stroke: '#fff', 'stroke-width': 1 });
      E('path', { d: 'M' + (x - 4 * K) + ',' + (y + 8 * K) + ' L' + x + ',' + (y + 15 * K) + ' L' + (x + 4 * K) + ',' + (y + 8 * K) + ' Z', fill: '#fff' }); }
    function drawPrato(g, it){ var x = it.x, y = it.y, w = 2 * PPM, h = PPM;
      e('rect', { x: x - w / 2, y: y - h / 2, width: w, height: h, fill: 'rgba(139,107,46,.10)', stroke: '#8B6B2E', 'stroke-width': 1.2, 'stroke-dasharray': '6 3', 'class': 'fb' }, g);
      e('line', { x1: x - w / 2, y1: y - h / 2, x2: x + w / 2, y2: y + h / 2, stroke: '#8B6B2E', 'stroke-width': .5 }, g); e('line', { x1: x + w / 2, y1: y - h / 2, x2: x - w / 2, y2: y + h / 2, stroke: '#8B6B2E', 'stroke-width': .5 }, g);
    }
    // instruments posés seuls (page son : batterie, clavier, DJ) : mêmes dessins que l'équipement des musiciens du plan lumière
    var ICO = {
      kit: function(g, x, y, c, f){ var K = PPM / 100, D = function(cx, cy){ return [x + cx * K, y + (cy - 40) * K]; }, E = function(t, a){ return e(t, a, g); };
        [[-50, 62, 22], [56, 64, 25]].forEach(function(q){ var p = D(q[0], q[1]); E('circle', { cx: p[0], cy: p[1], r: q[2] * K, fill: 'none', stroke: c, 'stroke-width': .6, 'stroke-dasharray': '2 1.5' }); });
        var kq = D(0, 62); E('rect', { x: kq[0] - 26 * K, y: kq[1] - 24 * K, width: 52 * K, height: 48 * K, rx: 6 * K, fill: f, stroke: c, 'stroke-width': 1, 'class': 'fb' });
        [[-15, 48, 12], [15, 48, 12], [-30, 30, 17], [-60, 18, 17], [44, 28, 20]].forEach(function(q){ var p = D(q[0], q[1]); E('circle', { cx: p[0], cy: p[1], r: q[2] * K, fill: '#F2EDE0', stroke: c, 'stroke-width': .9 }); });
        var st = D(0, 0); E('circle', { cx: st[0], cy: st[1], r: 16 * K, fill: 'none', stroke: c, 'stroke-width': .6 }); },
      keys: function(g, x, y, c, f){ var K = PPM / 100; e('rect', { x: x - 70 * K, y: y - 18 * K, width: 140 * K, height: 36 * K, rx: 2, fill: f, stroke: c, 'stroke-width': 1, 'class': 'fb' }, g);
        for (var kk = 1; kk < 14; kk++) e('line', { x1: x - 70 * K + kk * 10 * K, y1: y - 18 * K, x2: x - 70 * K + kk * 10 * K, y2: y, stroke: c, 'stroke-width': .5 }, g); },
      mach: function(g, x, y, c, f){ var K = PPM / 100; e('rect', { x: x - 50 * K, y: y - 22 * K, width: 100 * K, height: 45 * K, rx: 2, fill: f, stroke: c, 'stroke-width': 1, 'class': 'fb' }, g);
        [-25, 25].forEach(function(d){ e('circle', { cx: x + d * K, cy: y, r: 13 * K, fill: 'none', stroke: c, 'stroke-width': .7 }, g); }); }
    };
    window.ST_ICONS = ICO;
    var isPr = function(it){ return it && (it.t === 'prato' || it.t === 's_riser'); };   // s_riser = le prato de la page son
    var _symD = sym; sym = function(g, f){ if (f && f.t === 's_riser') return drawPrato(g, f);   // même icône de prato sur la page son
      if (f && window.PAGE_MODE === 'son' && /^s_(drum|keys|dj)$/.test(f.t)){ var sc = '#00695C', sf = 'rgba(0,105,92,.10)'; return f.t === 's_drum' ? ICO.kit(g, f.x, f.y, sc, sf) : f.t === 's_keys' ? ICO.keys(g, f.x, f.y, sc, sf) : ICO.mach(g, f.x, f.y, sc, sf); }
      if (f && (f.t === 'mus' || f.t === 'prato')){ var it = PL.items.find(function(i){ return i.t === f.t && i.x === f.x && i.y === f.y; }) || f; return f.t === 'mus' ? drawMus(g, it) : drawPrato(g, it); } return _symD.apply(this, arguments); };
    // pratos aimantés : un prato qu'on déplace se colle bord à bord aux autres (rotations de 0/90/180/270°)
    function pBox(it){ var r = (((it.rot || 0) % 180) + 180) % 180, w = 2 * PPM, h = PPM; if (r === 90){ var t = w; w = h; h = t; } else if (r !== 0) return null; return { l: it.x - w / 2, r: it.x + w / 2, t: it.y - h / 2, b: it.y + h / 2 }; }
    function snapPratos(){ var mov = (PL.msel.length > 1 ? PL.msel : [PL.sel]).map(function(i){ return PL.items[i]; }).filter(function(it){ return it && isPr(it); }); if (!mov.length) return;
      var others = PL.items.filter(function(it){ return isPr(it) && mov.indexOf(it) < 0; }), TH = 14, bx = null, by = null;
      mov.forEach(function(a){ var A = pBox(a); if (!A) return; others.forEach(function(o){ var B = pBox(o); if (!B) return;
        var nearY = A.b > B.t - TH && A.t < B.b + TH, nearX = A.r > B.l - TH && A.l < B.r + TH;
        if (nearY) [B.r - A.l, B.l - A.r, B.l - A.l, B.r - A.r].forEach(function(d){ if (Math.abs(d) < TH && (bx === null || Math.abs(d) < Math.abs(bx))) bx = d; });
        if (nearX) [B.b - A.t, B.t - A.b, B.t - A.t, B.b - A.b].forEach(function(d){ if (Math.abs(d) < TH && (by === null || Math.abs(d) < Math.abs(by))) by = d; }); }); });
      var all = (PL.msel.length > 1 ? PL.msel : [PL.sel]).map(function(i){ return PL.items[i]; }).filter(Boolean);   // le matériel posé dessus suit l'aimant
      if (bx !== null || by !== null) all.forEach(function(a){ if (bx !== null) a.x = Math.round(a.x + bx); if (by !== null) a.y = Math.round(a.y + by); }); }
    var MAG = false; try { MAG = localStorage.getItem('prato-mag2') === '1'; } catch(e){}
    var _pdS = plDraw; plDraw = function(){ if (PL.on && MAG && !ALTDRAG) snapPratos(); return _pdS.apply(this, arguments); };
    // déplacer un prato emporte ce qui est posé dessus (projecteurs, musiciens) ; Alt pendant le glisser = sans aimant
    var ALTDRAG = false;
    function onPrato(p, it){ if (it === p || isPr(it)) return false; var a = -(p.rot || 0) * Math.PI / 180, dx = it.x - p.x, dy = it.y - p.y, lx = dx * Math.cos(a) - dy * Math.sin(a), ly = dx * Math.sin(a) + dy * Math.cos(a);
      return Math.abs(lx) <= PPM + 2 && Math.abs(ly) <= PPM / 2 + 2; }
    svgs.sol.addEventListener('pointerdown', function(ev){ ALTDRAG = ev.altKey; if (!PL.on || ev.ctrlKey || ev.metaKey || ev.shiftKey || window.MULTI_ON) return;
      var g = ev.target.closest && ev.target.closest('.plitem'); if (!g || !PL.layer) return; var i = Array.prototype.indexOf.call(PL.layer.querySelectorAll(':scope > .plitem'), g), p = PL.items[i];
      if (!p) return; var team = [i];
      if (p.lk) PL.items.forEach(function(it, j){ if (j !== i && it.lk === p.lk) team.push(j); });   // groupe lié : tout bouge ensemble
      if (team.length > 1) PL.msel = team; }, true);
    window.addEventListener('pointerup', function(){ ALTDRAG = false; });
    // ── groupes liés (« aimantés ») : n'importe quels éléments du plan qui se déplacent ensemble ──
    function selIdx(){ return PL.msel.length > 1 ? PL.msel.slice() : (PL.sel >= 0 ? [PL.sel] : []); }
    function link(){ var t = selIdx(); if (t.length < 2){ toast('Sélectionne d\'abord plusieurs éléments (Maj+clic ou ⧉), puis « 🔗 Lier ».', [], 4000); return; }
      var id = 'L' + Math.random().toString(36).slice(2, 8); t.forEach(function(i){ PL.items[i].lk = id; }); plSave(); plDraw(); toast('🔗 ' + t.length + ' éléments liés : ils se déplacent ensemble.', [], 2500); }
    function unlink(){ var t = selIdx(), ids = {}; t.forEach(function(i){ if (PL.items[i].lk) ids[PL.items[i].lk] = 1; }); var n = 0;
      PL.items.forEach(function(it){ if (it.lk && ids[it.lk]){ delete it.lk; n++; } }); if (!n){ toast('Rien à délier.', [], 1500); return; } plSave(); plDraw(); toast('⛓ Groupe délié (' + n + ' éléments).', [], 2000); }
    document.addEventListener('keydown', function(ev){ if (!PL.on || !(ev.ctrlKey || ev.metaKey) || ev.key.toLowerCase() !== 'g') return; var a = document.activeElement; if (a && /INPUT|SELECT|TEXTAREA/.test(a.tagName)) return; ev.preventDefault(); if (ev.shiftKey) unlink(); else link(); });
    var _pdL = plDraw; plDraw = function(){ var r = _pdL.apply(this, arguments); if (!PL.on || !PL.layer) return r;
      var sel = PL.items[PL.sel]; if (!sel || !sel.lk) return r; var gs = PL.layer.querySelectorAll(':scope > .plitem'), L0 = PL.layer.getScreenCTM(); if (!L0) return r; L0 = L0.inverse();
      // cadre aligné sur l'orientation du groupe (celle du premier prato, sinon de l'élément sélectionné)
      var pr = PL.items.filter(function(it){ return it.lk === sel.lk && isPr(it); })[0], th = (((pr || sel).rot || 0) % 90 + 90) % 90 * Math.PI / 180, c = Math.cos(th), sn = Math.sin(th), bb = null;
      PL.items.forEach(function(it, j){ if (it.lk !== sel.lk || !gs[j]) return;
        Array.prototype.forEach.call(gs[j].children, function(ch){ if (ch.tagName !== 'g') return; try { var b = ch.getBBox(), M = L0.multiply(ch.getScreenCTM()); if (!b.width && !b.height) return;
          [[b.x, b.y], [b.x + b.width, b.y], [b.x, b.y + b.height], [b.x + b.width, b.y + b.height]].forEach(function(q){ var X = M.a * q[0] + M.c * q[1] + M.e, Y = M.b * q[0] + M.d * q[1] + M.f, u = X * c + Y * sn, v = -X * sn + Y * c;
            bb = bb ? { l: Math.min(bb.l, u), t: Math.min(bb.t, v), r: Math.max(bb.r, u), b: Math.max(bb.b, v) } : { l: u, t: v, r: u, b: v }; }); } catch(e){} }); });
      if (bb) e('rect', { x: bb.l - 6, y: bb.t - 6, width: bb.r - bb.l + 12, height: bb.b - bb.t + 12, rx: 4, 'class': 'lk-out', transform: 'rotate(' + (th * 180 / Math.PI).toFixed(2) + ')', fill: 'none', stroke: '#d9822b', 'stroke-width': 1.2, 'stroke-dasharray': '5 3', 'pointer-events': 'none' }, PL.layer);
      return r; };
    var _plLabD = plLabel; plLabel = function(it){ if (it && it.t === 'mus') return it.lbl || 'Musicien'; if (it && isPr(it)) return ''; return _plLabD(it); };
    // inspecteur
    var _piD = plInspector; plInspector = function(){ var it = PL.items[PL.sel]; if (!PL.on || !DECO(it)) return _piD.apply(this, arguments);
      var ib = $('#ib'); if (INS.for === PL.sel && ib.contains(document.activeElement)) return; INS.for = PL.sel; $('#inspector').classList.add('active');
      $('#ich').textContent = it.t === 'mus' ? 'MUSICIEN' : 'PRATICABLE'; ib.innerHTML = ''; var box = el('div', { 'class': 'ib' }, ib);
      function row(lbl){ var r = el('div', { style: 'margin:6px 0' }, box); el('div', { style: 'font:600 11px var(--fn,monospace);color:var(--ink-mid);margin-bottom:3px' }, r).textContent = lbl; return r; }
      if (it.t === 'mus'){ var r1 = row('Prénom'), nm = el('input', { value: it.lbl || '', style: 'width:100%' }, r1); nm.oninput = function(){ it.lbl = nm.value; plSave(); plDraw(); };
        var r2 = row('Instruments'), ch = el('div', { style: 'display:flex;flex-wrap:wrap;gap:4px' }, r2);
        STAGE.INS.forEach(function(x){ var on = String(it.ins || '').split(' + ').indexOf(x[0]) >= 0, b = el('button', { type: 'button', style: 'font:12px var(--fb);border:1px solid var(--rule);border-radius:12px;padding:4px 8px;cursor:pointer;' + (on ? 'background:#1C1A2B;color:#F3D77A' : 'background:var(--paper)') }, ch); b.textContent = x[1] + ' ' + x[0];
          b.onclick = function(){ var c2 = it.ins ? it.ins.split(' + ') : [], k = c2.indexOf(x[0]); if (k >= 0) c2.splice(k, 1); else c2.push(x[0]); it.ins = c2.join(' + '); INS.for = -9; plSave(); plDraw(); }; }); }
      var r3 = row('Orientation'), ro = el('div', { style: 'display:flex;gap:6px;align-items:center' }, r3);
      el('span', null, ro).textContent = (it.rot || 0) + '° ' + (it.t === 'mus' ? ((it.rot || 0) % 360 === 0 ? '(face au public)' : '') : '');
      [['⟲ −15°', -15], ['⟳ +15°', 15], ['↻ 90°', 90]].forEach(function(b){ var x = el('button', { type: 'button' }, ro); x.textContent = b[0]; x.onclick = function(){ it.rot = (((it.rot || 0) + b[1]) % 360 + 360) % 360; INS.for = -9; plSave(); plDraw(); }; });
      el('p', { style: 'font:11px var(--fn,monospace);color:var(--ink-light);margin:8px 0 0' }, box).textContent = 'Glisser pour déplacer · R / ⟲ ⟳ pour tourner · Dupliquer, Supprimer, Ctrl+C / Ctrl+V comme pour les projecteurs.'; };
    // groupe lié : liste dans l'inspecteur, retrait d'un élément, rotation de l'ensemble
    function lkOf(){ var t = selIdx(), id = t.length && PL.items[t[0]] && PL.items[t[0]].lk; if (!id) return null;
      return t.every(function(j){ return PL.items[j] && PL.items[j].lk === id; }) ? id : null; }
    function lkTeam(id){ var t = []; PL.items.forEach(function(it, j){ if (it.lk === id) t.push(j); }); return t; }
    function rotGroup(t, d){ var xs = t.map(function(j){ return PL.items[j].x; }), ys = t.map(function(j){ return PL.items[j].y; });
      var cx = (Math.min.apply(0, xs) + Math.max.apply(0, xs)) / 2, cy = (Math.min.apply(0, ys) + Math.max.apply(0, ys)) / 2, a = d * Math.PI / 180, c = Math.cos(a), sn = Math.sin(a);
      t.forEach(function(j){ var it = PL.items[j], dx = it.x - cx, dy = it.y - cy; it.x = Math.round(cx + dx * c - dy * sn); it.y = Math.round(cy + dx * sn + dy * c); it.rot = (((it.rot || 0) + d) % 360 + 360) % 360; });
      INS.for = -9; plSave(); plDraw(); }
    if (typeof plRotAll === 'function'){ var _pra = plRotAll; plRotAll = function(d){ var id = lkOf(); if (id) return rotGroup(lkTeam(id), d); return _pra.apply(this, arguments); }; }
    function lkName(it){ if (it.t === 'mus') return '🎤 ' + (it.lbl || 'Musicien') + (it.ins ? ' · ' + it.ins : ''); if (isPr(it)) return '▭ Prato 2×1';
      if (it.t === 'ext') return '⚡ ' + (it.lbl || 'Source'); return '💡 ' + (it.fid ? '#' + it.fid + ' ' : '') + ((T[it.t] && T[it.t].n) || it.t).replace(/^(Robe|Chauvet|Martin|OXO|Starway|Elation|Look Solutions|Eurolite|Briteq|DTS) /, '') + (it.addr ? ' · ' + it.addr : ''); }
    function lkDrop(j){ var it = PL.items[j], id = it && it.lk; if (!id) return; delete it.lk; var rest = lkTeam(id); if (rest.length < 2) rest.forEach(function(k){ delete PL.items[k].lk; });
      rest = lkTeam(id); PL.msel = rest.length > 1 ? rest : []; PL.sel = rest.length ? rest[0] : j; INS.for = -9; plSave(); plDraw(); }
    var _piL = plInspector; plInspector = function(){ var r = _piL.apply(this, arguments); var ib = $('#ib'); if (!PL.on || !ib) return r;
      var old = ib.querySelector('.lk-box'); if (old) old.remove(); var cur = PL.items[PL.sel], id = lkOf() || (cur && cur.lk); if (!id) return r; var t = lkTeam(id); if (t.length < 2) return r;
      var box = el('div', { 'class': 'lk-box', style: 'margin:8px 0 4px;padding:6px 8px;border:1px dashed #d9822b;border-radius:6px;background:rgba(217,130,43,.06)' }, ib);
      el('div', { style: 'font:600 11px var(--fn,monospace);color:#b5651d;margin-bottom:4px' }, box).textContent = '🔗 Groupe lié · ' + t.length + ' éléments';
      t.forEach(function(j){ var it = PL.items[j], rw = el('div', { style: 'display:flex;align-items:center;gap:6px;padding:2px 0;font:12px var(--fb)' + (j === PL.sel ? ';font-weight:700' : '') }, box);
        var nm = el('span', { style: 'flex:1;cursor:pointer;overflow:hidden;text-overflow:ellipsis;white-space:nowrap', title: 'Désigner cet élément' }, rw); nm.textContent = lkName(it);
        nm.onclick = function(){ PL.sel = j; INS.for = -9; plDraw(); };
        var x = el('button', { type: 'button', title: 'Retirer du groupe (il reste sur le plan)', style: 'border:1px solid var(--rule);background:var(--paper);border-radius:10px;padding:0 7px;cursor:pointer;color:#C62828' }, rw); x.textContent = '✕';
        x.onclick = function(ev){ ev.stopPropagation(); lkDrop(j); }; });
      var ro = el('div', { style: 'display:flex;gap:5px;flex-wrap:wrap;margin-top:6px;align-items:center' }, box); el('span', { style: 'font:11px var(--fn,monospace);color:var(--ink-mid)' }, ro).textContent = 'Tourner l\'ensemble';
      [['⟲ −15°', -15], ['⟳ +15°', 15], ['↻ 90°', 90], ['↺ 180°', 180]].forEach(function(b){ var x = el('button', { type: 'button' }, ro); x.textContent = b[0]; x.onclick = function(){ rotGroup(lkTeam(id), b[1]); }; });
      var dl = el('button', { type: 'button', style: 'margin-top:6px' }, box); dl.textContent = '⛓ Délier tout'; dl.onclick = function(){ lkTeam(id).forEach(function(k){ delete PL.items[k].lk; }); PL.msel = []; INS.for = -9; plSave(); plDraw(); toast('⛓ Groupe délié.', [], 1500); };
      return r; };
    // (pas d'adresse DMX, pas de stock, pas d'export console)
    // ajout depuis la palette
    function musParse(v){ var w = String(v || '').trim().split(/\s+/), ins = [], nm = [];
      w.forEach(function(x){ var y = x.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''), k = STAGE.INS.filter(function(a){ var n = a[0].toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, ''); return y === n || y.replace(/s$/, '') === n || (y.length > 3 && n.indexOf(y) === 0) || (/^(voix|chanteur|chanteuse)$/.test(y) && n === 'chant') || (/^(guitariste|gtr)$/.test(y) && n === 'guitare') || (/^bassiste$/.test(y) && n === 'basse') || (/^(batteur|batteuse|drums?)$/.test(y) && n === 'batterie') || (/^(claviers?|piano|synth|clavieriste)$/.test(y) && n === 'clavier'); })[0];
        if (k){ if (ins.indexOf(k[0]) < 0) ins.push(k[0]); } else nm.push(x); });
      return [nm.join(' '), ins.join(' + ')]; }
    function addItem(it, under){ if (under) PL.items.unshift(it); else PL.items.push(it); PL.sel = under ? 0 : PL.items.length - 1; PL.msel = []; if (!PL.on && window.plSet) plSet(true); plSave(); plDraw(); }
    // saisie du musicien : petite fenêtre près du geste (Entrée = valider, Échap = annuler), prénom + instrument en une ligne ou en boutons
    function musAsk(cx, cy, done){ var old = $('.mus-ask'); if (old) old.remove(); var bx = el('form', { 'class': 'mus-ask' }, document.body);
      bx.style.left = Math.max(8, Math.min(window.innerWidth - 300, cx - 140)) + 'px'; bx.style.top = Math.max(8, Math.min(window.innerHeight - 180, cy + 14)) + 'px';
      var lb = el('label', null, bx); lb.textContent = '🎤 Musicien'; var inp = el('input', { type: 'text', maxlength: '60', placeholder: 'Prénom et instrument (ex. Théo chant guitare)', autocomplete: 'off' }, bx);
      var ch = el('div', { 'class': 'mus-ch' }, bx); ['chant', 'guitare', 'basse', 'batterie', 'clavier', 'DJ', 'cuivres', 'percussions'].forEach(function(w){ var c = el('button', { type: 'button' }, ch); c.textContent = w; c.onclick = function(){ inp.value = (inp.value.trim() + ' ' + w).trim(); inp.focus(); }; });
      var row = el('div', { 'class': 'mus-row' }, bx), ok = el('button', { type: 'submit' }, row), no = el('button', { type: 'button' }, row); ok.textContent = 'Placer'; no.textContent = 'Annuler';
      function close(){ bx.remove(); document.removeEventListener('keydown', esc1, true); } function esc1(e){ if (e.key === 'Escape'){ e.stopPropagation(); close(); } }
      document.addEventListener('keydown', esc1, true); no.onclick = close;
      bx.onsubmit = function(e){ e.preventDefault(); var v = inp.value.trim(); close(); done(musParse(v || 'Musicien')); }; setTimeout(function(){ inp.focus(); }, 30); }
    function musAt(p, r){ addItem({ t: 'mus', uni: 'X', x: Math.round(p.x), y: Math.round(p.y), rot: 0, lbl: r[0], ins: r[1] }); }
    function musAdd(ev){ var bb = ev && ev.currentTarget && ev.currentTarget.getBoundingClientRect ? ev.currentTarget.getBoundingClientRect() : { left: 100, bottom: 100 };
      musAsk(bb.left + 60, bb.bottom, function(r){ var n = PL.items.filter(function(i){ return i.t === 'mus'; }).length, dr = /Batterie/.test(r[1]); musAt({ x: mX(dr ? 50 : [50, 25, 75, 12, 88, 38, 62][n % 7]), y: mY(dr ? 25 : 68) }, r); }); }
    function prAdd(){ var n = PL.items.filter(function(i){ return i.t === 'prato'; }).length; addItem({ t: 'prato', uni: 'X', x: mX(30 + (n % 3) * 20), y: mY(20), rot: 0 }, true); }
    // placement du formulaire groupe (LT.pl, en %) → musiciens du plan ; anciennes données (LT.pl / LT.pr dessinés à part) reprises une fois
    function fromPl(pl, replace){ if (!pl || !pl.length) return 0; if (replace) PL.items = PL.items.filter(function(i){ return i.t !== 'mus'; });
      pl.forEach(function(m){ PL.items.push({ t: 'mus', uni: 'X', x: mX(m[2]), y: mY(m[3]), rot: +m[4] || 0, lbl: m[0] || '', ins: m[1] || '' }); }); return pl.length; }
    function migrate(){ if (typeof LT === 'undefined' || !LT || LT.plMig) return; var n = 0;
      if (LT.pl && LT.pl.length && !PL.items.some(function(i){ return i.t === 'mus'; })) n += fromPl(LT.pl, false);
      (LT.pr || []).forEach(function(r){ PL.items.unshift({ t: 'prato', uni: 'X', x: mX(r[0]), y: mY(r[1]), rot: r[3] != null ? +r[3] : (r[2] ? 90 : 0) }); n++; }); delete LT.pr;
      LT.plMig = 1; try { localStorage.setItem(LK, JSON.stringify(LT)); } catch(e){} if (n){ plSave(); plDraw(); } }
    window.MUS_FROM_PL = function(pl){ var n = fromPl(pl, true); if (n){ if (typeof LT !== 'undefined' && LT){ LT.plMig = 1; } plSave(); plDraw(); } return n; };
    var pal0 = $('.lp-pal') || $('.son-pal'); if (pal0){ var pb = el('button', { type: 'button', 'class': 'lp-mus', title: 'Ajouter un musicien (prénom et instrument)' }); pb.textContent = '🎤 Musicien'; pb.onclick = function(ev){ if (pb.dataset.dragged) return; musAdd(ev); };
      pb.addEventListener('pointerdown', function(ev){ if (window.LP_DRAG) LP_DRAG(ev, pb, 'Musicien', function(cx, cy){ var p = LP_PT(cx, cy); musAsk(cx, cy, function(r){ musAt(p, r); }); }); });
      var pb2 = el('button', { type: 'button', 'class': 'lp-mus', title: 'Ajouter un praticable 2 × 1 m' }); pb2.textContent = '▭ Prato 2×1'; pb2.onclick = function(){ if (pb2.dataset.dragged) return; prAdd(); };
      pb2.addEventListener('pointerdown', function(ev){ if (window.LP_DRAG) LP_DRAG(ev, pb2, 'Prato 2×1', function(cx, cy){ var p = LP_PT(cx, cy); addItem({ t: 'prato', uni: 'X', x: Math.round(p.x), y: Math.round(p.y), rot: 0 }, true); }); });
      var pb3 = el('button', { type: 'button', 'class': 'lp-mus', title: 'Aimant des pratos : un prato déplacé se colle aux autres (Alt pendant le glisser pour le désactiver ponctuellement)' });
      var magT = function(){ pb3.textContent = MAG ? '🧲 Aimant pratos : oui' : '🧲 Aimant pratos : non'; pb3.classList.toggle('on', MAG); }; magT();
      pb3.onclick = function(){ MAG = !MAG; try { localStorage.setItem('prato-mag2', MAG ? '1' : '0'); } catch(e){} magT(); };
      var pb4 = el('button', { type: 'button', 'class': 'lp-mus', title: 'Lier les éléments sélectionnés : ils se déplacent ensemble (Ctrl+G)' }); pb4.textContent = '🔗 Lier'; pb4.onclick = link;
      var pb5 = el('button', { type: 'button', 'class': 'lp-mus', title: 'Délier le groupe sélectionné (Ctrl+Maj+G)' }); pb5.textContent = '⛓ Délier'; pb5.onclick = unlink;
      if (window.PAGE_MODE === 'son') pb2.style.display = 'none';
      var putB = function(){ [pb, pb2, pb3, pb4, pb5].forEach(function(x){ if (x.parentNode !== pal0) pal0.appendChild(x); }); };
      new MutationObserver(putB).observe(pal0, { childList: true }); putB(); }
    var _plLoadD = plLoad; plLoad = function(){ var r = _plLoadD.apply(this, arguments); setTimeout(migrate, 0); return r; };
    setTimeout(migrate, 300);
    window.MUS = { add: musAdd, prato: prAdd, parse: musParse };
  }

  /* ════════ 13b. DOCUMENTS DE PATCH : feuilles par univers, étiquettes, contrôle, comparaison console ════════ */
  if (window.PAGE_MODE !== 'son' && window.PLTYPES && $('#patch')){
    var PD_CSS = '.pd-w{display:flex;flex-direction:column;gap:10px}.pd-w .row{display:flex;gap:6px;flex-wrap:wrap}.pd-w button{font:12px var(--fn,monospace);padding:6px 10px;border:1px solid var(--rule);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer}'
      + '.pd-w button.go{background:var(--ink);color:var(--paper)}.pd-ck{font:12px var(--fn,monospace);line-height:1.5}.pd-ck .bad{color:#C62828}.pd-ck .warn{color:#B8860B}.pd-ck .ok{color:#1A6B1A}.pd-ck table{border-collapse:collapse;width:100%}.pd-ck td,.pd-ck th{border-bottom:1px solid var(--rule);padding:2px 6px;text-align:left}'
      + '.pdoc{display:none}@media print{body.print-pdoc>*:not(.pdoc){display:none!important}body.print-pdoc .pdoc{display:block!important}body.print-pdoc{background:#fff!important;padding:0!important}}'
      + '.pdoc{-webkit-print-color-adjust:exact;print-color-adjust:exact;font:10pt Helvetica,Arial,sans-serif;color:#000}.pdoc h1{font-size:15pt;margin:0 0 2mm}.pdoc h2{font-size:12pt;margin:5mm 0 2mm;border-bottom:1.5pt solid #000}.pdoc .sub{font-size:9pt;color:#444;margin-bottom:3mm}'
      + '.pdoc table{border-collapse:collapse;width:100%;font-size:9.5pt}.pdoc th,.pdoc td{border:.5pt solid #888;padding:1mm 2mm;text-align:left}.pdoc th{background:#eee}.pdoc td.m{font-family:monospace;white-space:nowrap}.pdoc .pb{page-break-before:always}.pdoc .bar{display:flex;height:5mm;border:.5pt solid #000;margin:1mm 0 3mm}.pdoc .bar i{display:block;height:100%;border-right:.3pt solid #fff}'
      + '.pdoc .labs{display:grid;grid-template-columns:repeat(3,1fr);gap:0}.pdoc .lab{border:.4pt dashed #999;height:33mm;padding:2.5mm 3mm;box-sizing:border-box;overflow:hidden;break-inside:avoid;display:flex;flex-direction:column;justify-content:space-between}'
      + '.pdoc .lab .id{font:700 20pt Helvetica,Arial,sans-serif;line-height:1}.pdoc .lab .ad{font:700 15pt monospace;line-height:1}.pdoc .lab .t{font-size:8.5pt;line-height:1.2}.pdoc .lab .r{display:flex;justify-content:space-between;align-items:flex-end;gap:2mm}';
    el('style', null, document.head).textContent = PD_CSS;
    var pdDim = function(){ return typeof DIMU !== 'undefined' ? DIMU : 2; };
    var pdIsG = function(f){ return f.uni === 'G' || (T[f.t] && T[f.t].mode === 'Gradateur'); };
    // tous les appareils patchés : grill fixe + implantation du groupe en cours (le sol y est déjà)
    function pdRows(){ var src = F.filter(function(f){ return f.v === 'grill'; }).concat(PL.items || []), out = [];
      src.forEach(function(f){ var ty = T[f.t]; if (!ty || f.t === 'ext' || ty.deco) return;
        var r = { f: f, fid: f.fid ? String(f.fid) : '', n: ty.n || f.t, mode: ty.mode || '', fp: Math.max(ty.fp || 1, 1), pos: f.pos || f.note || '', plan: f.v === 'grill' ? 'Grill' : 'Sol', addr: String(f.addr || '').trim(), g: pdIsG(f) };
        if (r.g){ r.u = 'G'; r.c = parseInt(r.addr, 10) || 0; r.a = r.c; r.b = r.c; r.con = r.c ? pdDim() + '.' + String(r.c).padStart(3, '0') : ''; }
        else { var m = /^(\d+)\.(\d+)$/.exec(r.addr); if (m){ r.u = +m[1]; r.a = +m[2]; r.b = r.a + r.fp - 1; r.con = r.u + '.' + String(r.a).padStart(3, '0'); } else r.u = null; }
        out.push(r); });
      return out.sort(function(x, y){ var ux = x.u === 'G' ? 999 : x.u == null ? 1000 : x.u, uy = y.u === 'G' ? 999 : y.u == null ? 1000 : y.u; return ux - uy || (x.a || 0) - (y.a || 0); }); }
    var pdEnd = function(r){ return r.u + '.' + String(r.b).padStart(3, '0'); };
    var pdLab = function(r){ return (r.fid ? '#' + r.fid + ' ' : '') + r.n + (r.pos ? ' (' + r.pos + ')' : ''); };
    // contrôle : chevauchements, circuits pris deux fois, Fix ID en double, adresses manquantes ou hors 512
    function pdCheck(R){ var o = [], seen = {}, gc = {}, pair = 0;
      var twin = function(a, b){ return a && a.g && b.g && a.addr === b.addr && a.f.t === b.f.t && a.fid === b.fid; };   // 2 lampes sur le même circuit, même Fix ID : jumelées, voulu
      R.forEach(function(r){ if (r.g && twin(gc[r.c], r)){ pair++; return; }
        if (r.fid){ if (seen[r.fid]) o.push(['bad', 'Fix ID ' + r.fid + ' utilisé deux fois : ' + pdLab(seen[r.fid]) + ' et ' + pdLab(r)]); else seen[r.fid] = r; }
        if (!r.addr) o.push(['warn', pdLab(r) + ' : pas d\'adresse']);
        else if (r.u == null) o.push(['bad', pdLab(r) + ' : adresse « ' + r.addr + ' » illisible (format U.AAA)']);
        else if (r.g){ if (gc[r.c]) o.push(['bad', 'Circuit ' + r.c + ' pris deux fois : ' + pdLab(gc[r.c]) + ' et ' + pdLab(r)]); else gc[r.c] = r; }
        else if (r.b > 512) o.push(['bad', pdLab(r) + ' : ' + r.con + ' → ' + pdEnd(r) + ' dépasse 512']);
        if (!r.fid) o.push(['warn', pdLab(r) + ' (' + (r.addr || 'sans adresse') + ') : pas de Fix ID']); });
      var D = R.filter(function(r){ return !r.g && r.u != null; });
      for (var i = 0; i < D.length; i++) for (var j = i + 1; j < D.length && D[j].u === D[i].u && D[j].a <= D[i].b; j++)
        o.push(['bad', 'Chevauchement en U' + D[i].u + ' : ' + pdLab(D[i]) + ' ' + D[i].con + '→' + pdEnd(D[i]) + ' et ' + pdLab(D[j]) + ' ' + D[j].con + '→' + pdEnd(D[j])]);
      if (pair && !o.length) o.push(['ok', pair + ' projecteur(s) jumelé(s) sur un même circuit (même Fix ID) : normal']);
      return o; }
    // lecture tolérante d'un export console : XML grandMA2 (Fixture fixture_id + Patch), CSV ou texte « fixID … U.AAA »
    function pdParse(txt){ var m = {}, n = 0, x;
      if (/<Fixture\b/i.test(txt)){ var re = /<Fixture\b([^>]*)>([\s\S]*?)<\/Fixture>/gi;
        while ((x = re.exec(txt))){ var at = x[1], body = x[2], id = /fixture_id="(\d+)"/i.exec(at) || /channel_id="(\d+)"/i.exec(at), p = /<Patch>\s*(\d+)\.(\d+)\s*<\/Patch>/i.exec(body) || /patch="(\d+)\.(\d+)"/i.exec(at), nm = /name="([^"]*)"/i.exec(at), ft = /<FixtureType\b[^>]*name="([^"]*)"/i.exec(body);
          if (!id) continue; m[id[1]] = { addr: p ? +p[1] + '.' + String(+p[2]).padStart(3, '0') : '', name: (nm && nm[1]) || (ft && ft[1]) || '' }; n++; } }
      else txt.split(/\r?\n/).forEach(function(l){ var c = l.split(/[;,\t]/).map(function(s){ return s.trim().replace(/^"|"$/g, ''); }), id = null, ad = null;
          c.forEach(function(s){ var q = /^(\d{1,2})[.\/:](\d{1,3})$/.exec(s); if (q && !ad) ad = +q[1] + '.' + String(+q[2]).padStart(3, '0'); else if (/^\d{1,5}$/.test(s) && id == null) id = s; });
          if (id != null && ad){ m[id] = { addr: ad, name: c.filter(function(s){ return /[a-z]/i.test(s); })[0] || '' }; n++; } });
      return { m: m, n: n }; }
    function pdCompare(R, C){ var o = [], P = {};
      R.forEach(function(r){ if (!r.fid) return; P[r.fid] = r; var c = C.m[r.fid];
        if (!c) o.push(['warn', pdLab(r) + ' (' + (r.con || '—') + ') : absent de la console']);
        else if (r.con && c.addr && c.addr !== r.con) o.push(['bad', pdLab(r) + ' : plan ' + r.con + ' / console ' + c.addr]);
        else if (r.con && !c.addr) o.push(['warn', pdLab(r) + ' : non patché dans la console (plan ' + r.con + ')']); });
      Object.keys(C.m).forEach(function(id){ if (!P[id]) o.push(['warn', 'Console #' + id + (C.m[id].name ? ' ' + C.m[id].name : '') + ' (' + (C.m[id].addr || 'non patché') + ') : absent du plan']); });
      return o; }
    function pdList(box, o, okTxt){ box.innerHTML = o.length ? o.map(function(x){ return '<div class="' + x[0] + '">' + (x[0] === 'bad' ? '✕ ' : '⚠ ') + esc(x[1]) + '</div>'; }).join('') : '<div class="ok">✓ ' + esc(okTxt) + '</div>'; }
    // impression : un bloc .pdoc temporaire, le reste de la page masqué
    function pdPrint(title, html){ var d = el('div', { 'class': 'pdoc' }, document.body, html), dark = window.THEME && THEME.isDark && THEME.isDark(); if (dark) THEME.set(false);
      var ot = document.title; document.title = title; document.body.classList.add('print-pdoc'); var done = false;
      function after(){ if (done) return; done = true; document.body.classList.remove('print-pdoc'); d.remove(); document.title = ot; if (dark) THEME.set(true); window.removeEventListener('afterprint', after); }
      window.addEventListener('afterprint', after); setTimeout(function(){ window.print(); setTimeout(after, 1500); }, 60); }
    function pdHead(t){ var o = soLoad(), g = o ? (o.groups[o.cur] || {}).name : (($('#plGroup') || {}).value || ''), dt = ($('#plDate') || {}).value || '';
      return '<h1>' + esc(t) + ' — ' + esc(SHORT) + '</h1><div class="sub">' + esc([g, dt ? fmtD(dt) : '', 'imprimé le ' + new Date().toLocaleDateString('fr-FR')].filter(Boolean).join(' · ')) + '</div>'; }
    var fmtD = function(d){ var p = d.split('-'); return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : d; };
    function pdSheets(){ var R = pdRows(), U = {}, h = pdHead('Patch par univers'), ck = pdCheck(R).filter(function(x){ return x[0] === 'bad'; });
      R.forEach(function(r){ var k = r.u == null ? '?' : r.u; (U[k] = U[k] || []).push(r); });
      if (ck.length) h += '<p style="color:#C00"><b>⚠ ' + ck.length + ' erreur(s) de patch</b> : ' + ck.map(function(x){ return esc(x[1]); }).join(' · ') + '</p>';
      Object.keys(U).sort(function(a, b){ return (a === 'G' ? 999 : a === '?' ? 1000 : +a) - (b === 'G' ? 999 : b === '?' ? 1000 : +b); }).forEach(function(k, i){ var L = U[k], uc = UC[k] || {};
        h += '<h2' + (i && L.length > 14 ? ' class="pb"' : '') + '>' + (k === 'G' ? 'Gradateurs (univers ' + pdDim() + ')' : k === '?' ? 'Sans adresse' : 'Univers ' + k) + (uc.d ? ' — ' + esc(uc.d) : '') + '</h2>';
        if (k !== 'G' && k !== '?'){ var used = L.reduce(function(s, r){ return s + r.fp; }, 0); h += '<div class="bar" style="position:relative">' + L.map(function(r){ return '<i style="position:absolute;top:0;left:' + ((r.a - 1) / 5.12) + '%;width:' + (r.fp / 5.12) + '%;background:' + (uc.c || '#555') + '"></i>'; }).join('') + '</div>'; h += '<div class="sub">' + L.length + ' appareil(s) · ' + used + ' canaux sur 512 · libre à partir de ' + k + '.' + String(Math.max.apply(null, L.map(function(r){ return r.b; })) + 1).padStart(3, '0') + '</div>'; }
        h += '<table><tr><th>' + (k === 'G' ? 'Circuit' : 'Adresse') + '</th><th>Fin</th><th>Fix ID</th><th>Projecteur</th><th>Mode</th><th>Plan</th><th>Position</th><th>✓</th></tr>'
          + L.map(function(r){ return '<tr><td class="m">' + esc(r.g ? r.c + ' (' + r.con + ')' : r.addr || '—') + '</td><td class="m">' + (r.g || r.u == null ? '' : pdEnd(r)) + '</td><td class="m">' + esc(r.fid) + '</td><td>' + esc(r.n) + '</td><td>' + esc(r.mode) + (r.g || /\b(ch|canaux)\b/.test(r.mode) ? '' : ' · ' + r.fp + ' ch') + '</td><td>' + r.plan + '</td><td>' + esc(r.pos) + '</td><td style="width:8mm"></td></tr>'; }).join('') + '</table>'; });
      pdPrint('Patch par univers ' + SHORT, h); }
    function pdLabels(only){ var R = pdRows().filter(function(r){ return r.addr && (!only || r.plan === only); }), h = '<div class="labs">';
      R.forEach(function(r){ h += '<div class="lab"><div class="r"><span class="id">' + esc(r.fid ? '#' + r.fid : '') + '</span><span class="ad">' + esc(r.g ? 'CIR ' + r.c : r.con) + '</span></div><div class="t"><b>' + esc(r.n) + '</b><br>' + esc(r.g ? 'Gradateur ' + r.con : r.mode + (/\b(ch|canaux)\b/.test(r.mode) ? '' : ' · ' + r.fp + ' ch') + ' · → ' + pdEnd(r)) + '</div><div class="r t"><span>' + esc(r.plan + (r.pos ? ' · ' + r.pos : '')) + '</span><span>' + esc(SHORT) + '</span></div></div>'; });
      pdPrint('Etiquettes projecteurs ' + SHORT, h + '</div>'); }
    function pdDlg(){ var old = $('.pd-mod'); if (old) old.remove();
      var m = el('div', { 'class': 'sh-modal pd-mod', role: 'dialog', 'aria-modal': 'true' }, document.body), hd = el('div', { 'class': 'sh-mh2' }, m); el('b', null, hd).textContent = '🧾 Documents de patch';
      var x = el('button', { type: 'button', 'aria-label': 'Fermer' }, hd); x.textContent = '✕'; x.onclick = function(){ m.remove(); };
      var bd = el('div', { 'class': 'sh-mbd pd-w' }, m), R = pdRows();
      var r1 = el('div', { 'class': 'row' }, bd), b1 = el('button', { type: 'button', 'class': 'go' }, r1); b1.textContent = '🖨 Feuilles par univers'; b1.onclick = function(){ m.remove(); pdSheets(); };
      var b2 = el('button', { type: 'button' }, r1); b2.textContent = '🏷 Étiquettes (toutes)'; b2.onclick = function(){ m.remove(); pdLabels(); };
      var b3 = el('button', { type: 'button' }, r1); b3.textContent = '🏷 Étiquettes sol'; b3.title = 'Seulement le matériel au sol (celui qui bouge d\'une soirée à l\'autre)'; b3.onclick = function(){ m.remove(); pdLabels('Sol'); };
      el('b', null, bd).textContent = 'Contrôle du patch (' + R.length + ' appareils)'; var ck = el('div', { 'class': 'pd-ck' }, bd); var ckl = pdCheck(R); pdList(ck, ckl.filter(function(x){ return x[0] !== 'ok'; }), 'Aucun doublon, aucun chevauchement.' + (ckl.length && ckl[0][0] === 'ok' ? ' ' + ckl[0][1] + '.' : ''));
      el('b', null, bd).textContent = 'Comparer avec la console';
      var r2 = el('div', { 'class': 'row' }, bd), b4 = el('button', { type: 'button' }, r2); b4.textContent = '📂 Fichier exporté de la console…';
      el('span', { 'class': 'pd-ck', style: 'align-self:center;opacity:.75' }, r2).textContent = 'grandMA2 : Export Fixtures en XML, ou un CSV « Fix ID ; U.AAA »';
      var fi = el('input', { type: 'file', accept: '.xml,.csv,.txt,text/*', style: 'display:none' }, r2), cmp = el('div', { 'class': 'pd-ck' }, bd); b4.onclick = function(){ fi.click(); };
      fi.onchange = function(){ var f = fi.files[0]; if (!f) return; f.text().then(function(t){ var C = pdParse(t); if (!C.n){ cmp.innerHTML = '<div class="bad">✕ Aucun appareil reconnu dans « ' + esc(f.name) + ' ».</div>'; return; }
        var o = pdCompare(R, C); pdList(cmp, o, C.n + ' appareils : la console correspond au plan.'); if (o.length) cmp.insertAdjacentHTML('afterbegin', '<div><b>' + esc(f.name) + '</b> : ' + C.n + ' appareils lus, ' + o.length + ' différence(s)</div>'); }); fi.value = ''; }; }
    window.PATCHDOC = { rows: pdRows, check: pdCheck, parse: pdParse, compare: pdCompare, open: pdDlg, sheets: pdSheets, labels: pdLabels };
    var pcb = $('#patchCsv'); if (pcb){ var pdb = el('button', { type: 'button', title: 'Feuilles par univers, étiquettes, contrôle des doublons, comparaison avec la console' }, null); pdb.textContent = '🧾 Documents'; pdb.setAttribute('style', pcb.getAttribute('style') || ''); pdb.style.marginLeft = '6px'; pdb.onclick = pdDlg;
      var wrap = pcb.parentNode; if (wrap.tagName === 'H2'){ var sp = el('span', null, null); wrap.insertBefore(sp, pcb); sp.appendChild(pcb); sp.appendChild(pdb); } else wrap.insertBefore(pdb, pcb.nextSibling); }
  }

  /* ════════ 14. BIBLIOTHÈQUE DE GROUPES (groupes déjà venus) ════════ */
  var LIBK = 'lib:' + SHORT, PART = window.PAGE_MODE === 'son' ? 'son' : 'lum';   // une bibliothèque par salle, partagée entre pages son et lumière
  function libLoad(){ try { return JSON.parse(localStorage.getItem(LIBK) || '{}') || {}; } catch(e){ return {}; } }
  function libSave(l){ try { localStorage.setItem(LIBK, JSON.stringify(l)); } catch(e){ toast('Bibliothèque pleine : supprime d\'anciens groupes.', [], 6000); } }
  function libPut(name, g){ var l = libLoad(), k = (name || '').trim().toLowerCase(); if (!k) return false;
    var e2 = l[k] || { name: name.trim() }; e2.name = name.trim(); e2.at = new Date().toISOString().slice(0, 10);
    var vd = ($('#plDate') || {}).value || ''; if (vd){ e2.dates = (e2.dates || []).filter(function(x){ return x !== vd; }).concat([vd]).sort().slice(-20); }
    e2[PART] = { items: ((g.impl && g.impl.items) || []).filter(function(it){ return !it.perm; }), son: g.son || null, lt: g.lt || null }; l[k] = e2; libSave(l); return true; }
  function libPart(e2){ var p = e2[PART] || {}; return { name: e2.name, items: p.items || [], son: p.son || null, lt: p.lt || null }; }
  window.GROUPLIB = { put: libPut, load: libLoad };
  function libApply(e2, asNew){
    var o = soLoad(), keep = (PL.on ? PL.items : ((curImpl() || {}).items || [])).filter(function(it){ return it.perm; });
    var base = window.PAGE_MODE === 'son' ? [] : plBase().filter(function(b){ return !e2.items.some(function(it){ return it.t === b.t && it.addr === b.addr; }); });
    var items = JSON.parse(JSON.stringify(keep.concat(window.PAGE_MODE === 'son' ? e2.items : e2.items.length ? e2.items : base)));
    var g = { name: e2.name, impl: { items: items, group: e2.name, date: ($('#plDate') || {}).value || '' }, son: e2.son ? JSON.parse(JSON.stringify(e2.son)) : null, lt: e2.lt ? JSON.parse(JSON.stringify(e2.lt)) : null };
    if (asNew){ var o2 = o || soInit(); soSync(o2); g.bal = ''; g.set = ''; delete g.arr; o2.groups.push(g); soSave(o2); soGo(o2, o2.groups.length - 1); return; }
    if (o){ var c = o.groups[o.cur]; g.bal = c.bal; g.set = c.set; if (c.arr) g.arr = c.arr; o.groups[o.cur] = g; soSave(o); }
    try { localStorage.setItem(PL.KEY, JSON.stringify(g.impl)); } catch(e){}
    if (window.SON) SON.put(g.son); if (window.LIGHT && window.PAGE_MODE !== 'son') LIGHT.put(g.lt);
    try { sessionStorage.setItem('so-open', '1'); sessionStorage.setItem('x-msg', '« ' + e2.name + ' » chargé depuis la bibliothèque.'); } catch(e){} location.reload();
  }
  function libPanel(){
    var old = $('.lib-pan'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'lib-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    var o = soLoad(), cur = o ? o.groups[o.cur].name : (($('#plGroup') || {}).value || '');
    var h = el('div', { 'class': 'row' }, p); el('b', null, h).textContent = '📚 Groupes enregistrés';
    var sv = el('button', { type: 'button', 'class': 'go' }, h); sv.textContent = '💾 Enregistrer « ' + (cur || 'ce groupe') + ' »';
    sv.onclick = function(){ var nm = cur || prompt('Nom du groupe ?'); if (!nm) return; var g = snap({ name: nm }); if (window.PAGE_MODE !== 'son' && window.LIGHT) g.lt = LIGHT.get(); libPut(nm, g); toast('« ' + esc(nm) + ' » enregistré dans la bibliothèque.', [], 4000); p.remove(); libPanel(); };
    var ex = el('button', { type: 'button', title: 'Télécharger toute la bibliothèque (.json) pour la sauvegarder ou la passer sur un autre appareil' }, h); ex.textContent = '⬇ Exporter';
    ex.onclick = function(){ var l = libLoad(), n = Object.keys(l).length; if (!n){ toast('Bibliothèque vide.', [], 3000); return; }
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify({ type: 'bibliotheque-groupes', salle: SHORT, date: new Date().toISOString().slice(0, 10), groupes: l }, null, 1)], { type: 'application/json' }));
      a.download = 'Bibliotheque ' + SHORT + ' ' + new Date().toISOString().slice(0, 10) + '.json'; a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 2000); };
    var im = el('button', { type: 'button', title: 'Ajouter les groupes d\'un fichier exporté (les groupes du même nom sont mis à jour)' }, h); im.textContent = '⬆ Importer';
    var fi = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }, h); im.onclick = function(){ fi.click(); };
    fi.onchange = function(){ var f = fi.files[0]; if (!f) return; f.text().then(function(t){ var d = JSON.parse(t), g = d && (d.groupes || d); if (!g || typeof g !== 'object') throw 0;
        if (d.salle && d.salle !== SHORT && !confirm('Ce fichier vient de « ' + d.salle + ' ». L\'importer quand même ici ?')) return;
        var l = libLoad(), nw = 0, up = 0; Object.keys(g).forEach(function(k){ var e2 = g[k]; if (!e2 || !e2.name) return; var kk = e2.name.trim().toLowerCase(), cur = l[kk];
          if (!cur){ l[kk] = e2; nw++; } else { ['son', 'lum', 'fiche'].forEach(function(p){ if (e2[p] && (!cur[p] || (e2.at || '') >= (cur.at || ''))) cur[p] = e2[p]; }); if ((e2.at || '') > (cur.at || '')) cur.at = e2.at; up++; } });
        libSave(l); draw(); toast(nw + ' groupe' + (nw > 1 ? 's' : '') + ' ajouté' + (nw > 1 ? 's' : '') + (up ? ', ' + up + ' mis à jour' : '') + '.', [], 5000); }).catch(function(){ toast('Fichier illisible : choisis un export de la bibliothèque.', [], 5000); }); fi.value = ''; };
    var q = el('input', { type: 'search', placeholder: 'Chercher…' }, h);
    var ls = el('div', { 'class': 'lib-ls' }, p);
    function draw(){ ls.innerHTML = ''; var l = libLoad(), ks = Object.keys(l).filter(function(k){ return !q.value || k.indexOf(q.value.toLowerCase()) >= 0; }).sort();
      if (!ks.length){ ls.textContent = Object.keys(l).length ? 'Aucun résultat.' : 'Vide pour l\'instant : enregistre un groupe après sa venue pour le retrouver la prochaine fois.'; return; }
      ks.forEach(function(k){ var e2 = l[k], r = el('div', { 'class': 'lib-r' }, ls);
        var sp = e2.son || {}, lp = e2.lum || {}, info = []; if (sp.son && sp.son.inputs) info.push(sp.son.inputs.length + ' entrées'); if (lp.lt && lp.lt.sl && lp.lt.sl.length) info.push(lp.lt.sl.length + ' morceaux'); if (lp.lt && lp.lt.tags && lp.lt.tags.length) info.push('consignes'); info.push((e2.son ? 'son' : '') + (e2.son && e2.lum ? ' + ' : '') + (e2.lum ? 'lumière' : ''));
        el('span', { 'class': 'n' }, r).innerHTML = '<b>' + esc(e2.name) + '</b> <i>' + esc(info.join(' · ') + (e2.at ? ' · ' + e2.at : '')) + '</i>';
        var pp = libPart(e2);
        var a = el('button', { type: 'button' }, r); a.textContent = 'Charger ici'; a.title = 'Remplace le groupe en cours (les éléments 📌 restent)'; a.onclick = function(){ libApply(pp, false); };
        var b = el('button', { type: 'button' }, r); b.textContent = '+ Soirée'; b.title = 'Ajouter comme nouveau groupe de la soirée'; b.onclick = function(){ libApply(pp, true); };
        libRowX(r, e2, k, draw);
        var x = el('button', { type: 'button' }, r); x.textContent = '✕'; x.title = 'Supprimer de la bibliothèque'; x.onclick = function(){ var l2 = libLoad(), keep2 = l2[k]; delete l2[k]; libSave(l2); draw(); toast('« ' + esc(e2.name) + ' » supprimé.', [{ t: 'Annuler', go: true, f: function(){ var l3 = libLoad(); l3[k] = keep2; libSave(l3); draw(); } }], 6000); }; }); }
    q.oninput = draw; draw();
  }
  var _sr2 = soRender; soRender = function(){ _sr2(); var b = el('button', { type: 'button', title: 'Groupes déjà venus : enregistrer / recharger un groupe complet' }, null); b.textContent = '📚'; b.onclick = libPanel; var add = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return /Dupliquer/.test(x.textContent); }); soBar.insertBefore(b, add ? add.nextSibling : null); };

  /* ════════ 14b. HISTORIQUE DES FICHES REÇUES (versions par groupe, sans relance) ════════ */
  function histAdd(e2, d){ if (!e2 || !d) return; var h = e2.hist || [], js = JSON.stringify(d);
    if (h.length && JSON.stringify(h[h.length - 1].d) === js) return;
    h.push({ at: new Date().toISOString().slice(0, 16), d: JSON.parse(js) }); e2.hist = h.slice(-8); }
  function fLines(t){ return String(t || '').split(/\n/).map(function(x){ return x.trim(); }).filter(Boolean); }
  // ce qui a changé entre deux fiches, en clair
  function ficheDiff(a, b){ var o = []; a = a || {}; b = b || {};
    var la = fLines(a.sl), lb = fLines(b.sl); if (la.join('|') !== lb.join('|')) o.push('setlist (' + la.length + ' → ' + lb.length + ' lignes)');
    var ra = fLines(a.rider), rb = fLines(b.rider); if (ra.join('|') !== rb.join('|')){ var nw = rb.filter(function(x){ return ra.indexOf(x) < 0; }).length, gone = ra.filter(function(x){ return rb.indexOf(x) < 0; }).length; o.push('fiche son (' + [nw ? '+' + nw : '', gone ? '−' + gone : ''].filter(Boolean).join(' ') + ' lignes)'); }
    if ((a.tags || []).join() !== (b.tags || []).join()) o.push('ambiances');
    if ((a.n || '') !== (b.n || '')) o.push('consignes lumière');
    if (JSON.stringify(a.pl || []) !== JSON.stringify(b.pl || [])) o.push('implantation plateau');
    if ((+a.w || 0) !== (+b.w || 0)) o.push('retours (' + (+a.w || 0) + ' → ' + (+b.w || 0) + ')');
    if ((a.bl || '') !== (b.bl || '')) o.push('backline'); if ((a.pw || '') !== (b.pw || '')) o.push('électricité');
    if ([a.ct, a.tel, a.mail].join() !== [b.ct, b.tel, b.mail].join()) o.push('contact');
    if ((a.date || '') !== (b.date || '')) o.push('date');
    return o; }
  // appliquer une fiche : groupe en cours, groupe de la soirée du même nom, ou nouveau groupe
  function ficheTo(d){ var o = soLoad(), cur = o ? o.groups[o.cur].name : (($('#plGroup') || {}).value || ''), nm = (d.name || '').toLowerCase();
    if (!o || (cur || '').toLowerCase() === nm){ ficheLive(d); return; }
    var oi = o.groups.findIndex(function(g){ return (g.name || '').toLowerCase() === nm; });
    if (oi >= 0){ try { sessionStorage.setItem('grp-pend', JSON.stringify(d)); } catch(e){} soGo(o, oi); } else ficheNewGroup(d); }
  var fmtAt = function(s){ var m = /^(\d{4})-(\d\d)-(\d\d)(?:T(\d\d:\d\d))?/.exec(s || ''); return m ? m[3] + '/' + m[2] + '/' + m[1].slice(2) + (m[4] ? ' ' + m[4] : '') : s || ''; };
  function libRowX(r, e2, k, redraw){ var h = e2.hist || [], ds = e2.dates || []; if (!h.length && !ds.length && !(window.FICHE_MERGE && FICHE_MERGE.backup(e2.name))) return;
    var b = el('button', { type: 'button', title: 'Versions de la fiche reçues et dates de venue' }, r); b.textContent = '🕘 ' + (h.length || ds.length);
    b.onclick = function(){ var nx = r.nextSibling; if (nx && nx.classList && nx.classList.contains('lib-h')){ nx.remove(); return; }
      var box = el('div', { 'class': 'lib-h' }, null); r.parentNode.insertBefore(box, r.nextSibling);
      if (ds.length) el('div', { 'class': 'lib-hd' }, box).textContent = 'Venu' + (ds.length > 1 ? ' ' + ds.length + ' fois' : '') + ' : ' + ds.map(fmtAt).join(', ');
      h.slice().reverse().forEach(function(v, i){ var j = h.length - 1 - i, prev = j ? h[j - 1].d : null, df = prev ? ficheDiff(prev, v.d) : null, row = el('div', { 'class': 'lib-hr' }, box);
        el('span', null, row).innerHTML = '<b>' + (j === h.length - 1 ? 'Dernière' : 'Version ' + (j + 1)) + '</b> · reçue le ' + esc(fmtAt(v.at)) + (v.d.date ? ' · pour le ' + esc(fmtAt(v.d.date)) : '')
          + '<br><i>' + (df ? (df.length ? 'Changé : ' + esc(df.join(', ')) : 'Identique à la précédente') : 'Première fiche reçue') + '</i>';
        var ap = el('button', { type: 'button', title: 'Appliquer cette version au groupe (ce que la fiche ne contient pas est gardé)' }, row); ap.textContent = j === h.length - 1 ? 'Appliquer' : '↺ Restaurer';
        ap.onclick = function(){ var d = JSON.parse(JSON.stringify(v.d)); if (j < h.length - 1 && !confirm('Revenir à la fiche du ' + fmtAt(v.at) + ' pour « ' + e2.name + ' » ?')) return; var pp = $('.lib-pan'); if (pp) pp.remove(); ficheTo(d); };
        var dl = el('button', { type: 'button', title: 'Oublier cette version' }, row); dl.textContent = '✕';
        dl.onclick = function(){ var l = libLoad(), cur = l[k]; if (!cur || !cur.hist) return; cur.hist.splice(j, 1); if (!cur.hist.length) delete cur.hist; libSave(l); redraw(); }; });
      if (!h.length) el('div', { 'class': 'lib-hd' }, box).textContent = 'Aucune fiche reçue par le formulaire : seulement enregistré à la main.';
      var bk = window.FICHE_MERGE && FICHE_MERGE.backup(e2.name); if (bk){ var br = el('div', { 'class': 'lib-hr' }, box); el('span', null, br).innerHTML = '<b>Ta version</b> · avant la fiche appliquée le ' + esc(fmtAt(bk.at)) + '<br><i>Ce que tu avais préparé (' + (window.PAGE_MODE === 'son' ? 'input list, plateau, retours' : 'consignes, notes, setlist') + ')</i>';
        var rb = el('button', { type: 'button' }, br); rb.textContent = '↶ Restaurer'; rb.onclick = function(){ if (!confirm('Revenir à ta version d\'avant la fiche pour « ' + e2.name + ' » ?')) return; var pp = $('.lib-pan'); if (pp) pp.remove(); FICHE_MERGE.restore(e2.name); }; } }; }
  // un groupe déjà venu ajouté à une nouvelle soirée : proposer de reprendre sa fiche (une fois par groupe et par soirée)
  var _srH = soRender, libAskT = 0; soRender = function(){ _srH(); clearTimeout(libAskT); libAskT = setTimeout(libAsk, 1500); };
  function libAsk(){ var o = soLoad(); if (!o) return; var g = o.groups[o.cur], nm = ((g && g.name) || '').trim(); if (!nm) return;
    var e2 = libLoad()[nm.toLowerCase()], dt = ($('#plDate') || {}).value || ''; if (!e2 || (!e2.fiche && !e2[PART])) return;
    var empty = window.PAGE_MODE === 'son' ? !((g.son && g.son.inputs && g.son.inputs.length) || (window.SON && SON.get && ((SON.get() || {}).inputs || []).length))
      : !((g.lt && ((g.lt.sl || []).length || g.lt.n)) || (window.LIGHT && LIGHT.get && (((LIGHT.get() || {}).sl || []).length || (LIGHT.get() || {}).n)));
    var sk = 'lib-ask:' + SHORT + ':' + dt + ':' + nm.toLowerCase(); if (!empty || sessionStorage.getItem(sk) || (e2.dates || []).indexOf(dt) >= 0 && e2.dates.length === 1) return;
    try { sessionStorage.setItem(sk, '1'); } catch(e){}
    var last = (e2.dates || []).filter(function(x){ return x !== dt; }).pop() || e2.at;
    var t = toast('📚 <b>' + esc(e2.name) + '</b> est déjà venu' + (last ? ' (' + esc(fmtAt(last)) + ')' : '') + '. Reprendre ce qu\'on avait ?', [], 15000);
    var b = el('button', { 'class': 'go' }); b.textContent = 'Reprendre'; b.onclick = function(){ t.remove(); libApply(libPart(e2), false); }; t.insertBefore(b, t.lastChild); }
  soRender();
  el('style', null, document.head).textContent = '.lib-pan{border:1px solid var(--rule);background:var(--paper);padding:8px;margin:4px 0;font:12px var(--fn,monospace)}.lib-pan .row{display:flex;gap:6px;flex-wrap:wrap;align-items:center;margin-bottom:6px}.lib-pan .row b{flex:1}'
    + '.lib-pan button{font:12px var(--fn,monospace);border:1px solid var(--ink);background:var(--paper);color:var(--ink);padding:5px 9px;border-radius:3px;cursor:pointer;min-height:30px}.lib-pan button.go{background:var(--ink);color:var(--paper)}'
    + '.lib-h{margin:0 0 6px 14px;padding:4px 8px;border-left:2px solid var(--rule);font-size:12px}.lib-hd{opacity:.75;margin:2px 0}.lib-hr{display:flex;gap:6px;align-items:center;padding:3px 0}.lib-hr span{flex:1}.lib-hr i{color:var(--ink-light);font-style:normal}.lib-r{display:flex;gap:6px;align-items:center;padding:5px 0;border-top:1px dashed var(--rule)}.lib-r .n{flex:1}.lib-r i{color:var(--ink-light);font-style:normal;font-size:11px}.lib-pan input{font:12px var(--fn,monospace);padding:5px}';

  /* ════════ 15. FICHE ENVOYÉE PAR LE GROUPE (formulaire groupe.html) ════════ */
  function ficheApply(d, ch){ ch = ch || {};
    var nm = d.name || 'Groupe', gi = $('#plGroup'); if (gi && gi.value !== nm){ gi.value = nm; gi.dispatchEvent(new Event('input')); }
    var di = $('#plDate'); if (di && d.date && !di.value){ di.value = d.date; di.dispatchEvent(new Event('change')); }
    if (window.PAGE_MODE === 'son'){
      var D0 = JSON.parse(JSON.stringify(SON.get())), it0 = JSON.parse(JSON.stringify(PL.items));
      if (window.RIDER){ var p = RIDER.parse(d.rider || ''); p.wedges = Math.max(p.wedges, +d.w || 0);
        if (ch.inp !== 'mine'){ if (!(RIDER.place && RIDER.place(d, p))) RIDER.apply(p, true); }
        else (p.mixc || []).forEach(function(q){ var x = SON.get().mixes.filter(function(m){ return m.n === q.n; })[0]; if (x){ if (q.who) x.who = q.who; x.want = q.want; } }); }
      var D1 = SON.get();
      if (ch.inp === 'merge'){ PL.items = it0; D1.inputs = mergeRows(D0.inputs, D1.inputs, 0, ['mic', 'pied', 'ph', 'sb', 'in', 'note', 'x', 'y', 'mu', 'pa', 'mun']);
        // entrée de stage box prise deux fois après fusion : la ligne arrivée en dernier prend la suivante libre
        var us = {}; D1.inputs.forEach(function(r){ if (!r.sb || !r['in']) return; var k = r.sb + '|' + r['in']; if (us[k]){ var n = 1; while (us[r.sb + '|' + n]) n++; r['in'] = n; k = r.sb + '|' + n; } us[k] = 1; }); }
      if (ch.ret === 'mine') D1.mixes = D0.mixes;
      if (d.bl || d.pw){ var nt = [d.bl ? 'Backline apporté : ' + d.bl : '', d.pw ? 'Électricité : ' + d.pw : ''].filter(Boolean).join('\n');
        if (ch.note === 'merge' && D0.note && D0.note.indexOf(nt) < 0) D1.note = D0.note + '\n' + nt; else if (ch.note !== 'mine') D1.note = nt; else D1.note = D0.note || ''; }
      SON.put(D1); if (SON.reload) SON.reload();
    } else if (window.LIGHT && LIGHT.set){
      // on garde ce que le groupe n'a pas rempli (setlist modèle, réglages des pauses…)
      var lt0 = (LIGHT.get && LIGHT.get()) || {}, nsl = window.PARSE_SL ? slFromNotes(PARSE_SL(d.sl || ''), d.n) : [];
      var tg = (d.tags || []).length ? d.tags.slice() : (lt0.tags || []), nn = d.n || lt0.n || '', sl = nsl.length ? nsl : (lt0.sl || []);
      if (window.SL_PARSE && SL_PARSE.isMail && SL_PARSE.isMail(d.sl) && nn.indexOf(String(d.sl).trim().slice(0, 40)) < 0) nn = (nn ? nn + '\n\n' : '') + 'Message du groupe (à la place de la setlist) :\n' + String(d.sl).trim();   // un mail collé n'est pas une setlist
      if (ch.tags === 'mine') tg = lt0.tags || []; else if (ch.tags === 'merge') tg = (lt0.tags || []).concat((d.tags || []).filter(function(t){ return (lt0.tags || []).indexOf(t) < 0; }));
      if (ch.n === 'mine') nn = lt0.n || ''; else if (ch.n === 'merge') nn = lt0.n && d.n && lt0.n.indexOf(d.n) < 0 ? lt0.n + '\n— Fiche du groupe —\n' + d.n : nn;
      if (ch.sl === 'mine') sl = lt0.sl || []; else if (ch.sl === 'merge') sl = mergeSl(lt0.sl || [], nsl);
      var lt1 = Object.assign({}, lt0, { tags: tg, n: nn, sl: sl }); if (d.pl && d.pl.length && ch.pl !== 'mine'){ lt1.pl = d.pl; lt1.plt = d.plt || ''; lt1.ob = d.ob || []; lt1.plMig = 1; if (window.MUS_FROM_PL) setTimeout(function(){ MUS_FROM_PL(d.pl); }, 0); } LIGHT.set(lt1);
      var cfl = window.SL_CONFLICTS ? SL_CONFLICTS(lt1) : []; if (cfl.length) setTimeout(function(){ toast('⚠ ' + esc(nm) + ' : ' + cfl.length + ' contradiction' + (cfl.length > 1 ? 's' : '') + ' entre consignes et setlist (ex. ' + esc(cfl[0].txt) + '). À vérifier avec le groupe.', [], 12000); }, 900);
    }
    if (window.ROUTE && (d.ct || d.tel || d.mail)) ROUTE.contact(nm, d.ct || 'Contact groupe', [d.tel, d.mail].filter(Boolean).join(' · '));
    if (window.ROUTE && d.pw){ var R2 = ROUTE.get(); if (R2 && R2.e && !R2.e.some(function(x){ return x[2] === nm; })){ R2.e.push(['Scène', d.pw, nm]); ROUTE.put(R2); } }
    plSave && plSave();
    if (/^l?s?$/.test(d.tech || '') && d.tech){ var so1 = soLoad(); if (so1 && so1.groups[so1.cur]){ var gg = so1.groups[so1.cur]; if (/l/.test(d.tech)) gg.tl = true; if (/s/.test(d.tech)) gg.ts = true; soSave(so1); } }   // le groupe vient avec son lighteux / sondier
    var g = snap({ name: nm }); if (window.PAGE_MODE !== 'son' && window.LIGHT) g.lt = LIGHT.get(); libPut(nm, g); var l = libLoad(), k = nm.toLowerCase(); if (l[k]){ l[k].fiche = d; histAdd(l[k], d); libSave(l); }
  }
  /* fusion « ma préparation » + « fiche reçue » : fenêtre partie par partie, sauvegarde de ma version avant */
  var nrm2 = function(x){ return String(x || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/^[\s\d.)\-–]+/, '').replace(/[^a-z0-9]+/g, ' ').trim(); };
  // lignes reçues dans l'ordre du groupe ; pour une même source / un même titre, on garde mes réglages
  function mergeRows(mine, theirs, key, keep){ var used = [];
    return (theirs || []).map(function(t){ var kt = nrm2(Array.isArray(t) ? t[key] : t.src), j = (mine || []).findIndex(function(m, i){ return used.indexOf(i) < 0 && nrm2(Array.isArray(m) ? m[key] : m.src) === kt; });
      if (j < 0) return t; used.push(j); var m = mine[j], r = JSON.parse(JSON.stringify(t)); keep.forEach(function(f){ var v = m[f]; if (v !== undefined && v !== '' && v !== null) r[f] = v; }); return r; }); }
  /* demandes par morceau écrites dans les notes plutôt que dans la setlist (« Lindalë : lumière Bleu ») : rangées sur le bon morceau */
  function slFromNotes(sl, n){ if (!sl || !sl.length || !n || !window.PARSE_SL) return sl;
    var key = function(x){ return String(x || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }, ks = sl.map(function(r){ return key(r[0]); });
    String(n).split(/\r?\n/).forEach(function(l){ var m = /^\s*(?:\d+\s*[.)]\s+)?(.+?)\s*(?::|=|—|–|-\s)\s*(.+)$/.exec(l); if (!m) return; var i = ks.indexOf(key(m[1])); if (i < 0) return;
      var want = m[2].replace(/^\s*(lumi[eè]re|light|couleurs?|ambiance)\s*:?\s*/i, '').trim(); if (!want) return;
      var p = PARSE_SL('x - ' + want)[0]; if (!p) return; var r = sl[i] = sl[i].slice();
      if (p[2] && !r[2]) r[2] = p[2]; if (p[4] && !r[4]) r[4] = p[4]; r[5] = (r[5] || []).concat((p[5] || []).filter(function(x){ return (r[5] || []).indexOf(x) < 0; }));
      if (p[3] && (r[3] || '').indexOf(p[3]) < 0) r[3] = r[3] ? r[3] + ' · ' + p[3] : p[3]; if (p[6] && !r[6]) r[6] = p[6]; });
    return sl; }
  window.SL_FROM_NOTES = slFromNotes;
  function mergeSl(mine, theirs){ var used = [];
    return (theirs || []).map(function(t){ var j = (mine || []).findIndex(function(m, i){ return used.indexOf(i) < 0 && nrm2(m[0]) === nrm2(t[0]); }); if (j < 0) return t; used.push(j);
      var m = mine[j], r = t.slice(); r[2] = m[2] || t[2];
      r[3] = !t[3] || (m[3] || '').indexOf(t[3]) >= 0 ? (m[3] || t[3] || '') : !m[3] ? t[3] : m[3] + ' · ' + t[3];
      r[4] = t[4] || m[4]; r[5] = (m[5] || []).concat((t[5] || []).filter(function(x){ return (m[5] || []).indexOf(x) < 0; })); r[6] = t[6] || m[6] || ''; r[7] = m[7] || t[7] || '';
      for (var i = 8; i < m.length; i++) if (r[i] === undefined || r[i] === '') r[i] = m[i]; return r; }); }
  function slSum(a){ return a.length + ' morceau' + (a.length > 1 ? 'x' : ''); }
  var plur = function(n, w){ return n + ' ' + w + (n > 1 ? 's' : ''); };
  // parties où ma préparation et la fiche du groupe sont toutes deux remplies et différentes
  function ficheConf(d){ var o = [];
    if (window.PAGE_MODE === 'son'){ if (!window.SON || !window.RIDER) return o; var D = SON.get(), p = RIDER.parse(d.rider || '');
      if (D.inputs.length && p.inputs.length){ var a = D.inputs.map(function(r){ return nrm2(r.src); }), b = p.inputs.map(function(r){ return nrm2(r.src); }), same = b.filter(function(x){ return a.indexOf(x) >= 0; }).length;
        if (a.join('|') !== b.join('|') || D.inputs.some(function(r){ return r.mic || r.sb; })) o.push({ k: 'inp', l: 'Input list et plateau', m: plur(D.inputs.length, 'entrée') + ', plateau placé à la main', t: plur(p.inputs.length, 'entrée') + (same ? ' (' + plur(same, 'source') + ' en commun : tes micros, pieds et entrées y sont gardés en fusion)' : ''), mg: true, def: 'merge' }); }
      if ((p.mixc || []).length && D.mixes.some(function(m){ return m.who || m.want; })) o.push({ k: 'ret', l: 'Retours', m: plur(D.mixes.filter(function(m){ return m.who || m.want; }).length, 'retour') + ' rempli' + (D.mixes.filter(function(m){ return m.who || m.want; }).length > 1 ? 's' : ''), t: plur(p.mixc.length, 'retour') + ' décrit' + (p.mixc.length > 1 ? 's' : ''), mg: false, def: 'theirs' });
      if ((d.bl || d.pw) && (D.note || '').trim()) o.push({ k: 'note', l: 'Note (backline, électricité)', m: D.note.slice(0, 60), t: [d.bl, d.pw].filter(Boolean).join(' · ').slice(0, 60), mg: true, def: 'merge' });
      return o; }
    if (!window.LIGHT) return o; var lt0 = (LIGHT.get && LIGHT.get()) || {}, nsl = window.PARSE_SL ? slFromNotes(PARSE_SL(d.sl || ''), d.n) : [], m0 = lt0.sl || [];
    if (m0.length && nsl.length && JSON.stringify(m0) !== JSON.stringify(nsl)){ var tm = m0.map(function(x){ return nrm2(x[0]); }), tt = nsl.map(function(x){ return nrm2(x[0]); }), cm = tt.filter(function(x){ return tm.indexOf(x) >= 0; }).length, add = tt.length - cm, rm = tm.filter(function(x){ return tt.indexOf(x) < 0; }).length;
      o.push({ k: 'sl', l: 'Setlist', m: slSum(m0), t: slSum(nsl) + [add ? ' · ' + add + ' nouveau' + (add > 1 ? 'x' : '') : '', rm ? ' · ' + rm + ' retiré' + (rm > 1 ? 's' : '') : ''].join('') + (cm ? ' — en fusion, tes couleurs et notes restent sur ' + (cm > 1 ? 'les ' + cm + ' morceaux' : 'le morceau') + ' en commun' : ''), mg: cm > 0, def: cm ? 'merge' : 'theirs' }); }
    var ta = lt0.tags || [], tb = d.tags || []; if (ta.length && tb.length && ta.slice().sort().join() !== tb.slice().sort().join()) o.push({ k: 'tags', l: 'Consignes', m: ta.join(', '), t: tb.join(', '), mg: true, def: 'theirs' });
    if ((lt0.n || '').trim() && (d.n || '').trim() && lt0.n.indexOf(d.n) < 0) o.push({ k: 'n', l: 'Notes', m: lt0.n.slice(0, 70), t: d.n.slice(0, 70), mg: true, def: 'merge' });
    if ((lt0.pl || []).length && (d.pl || []).length && JSON.stringify(lt0.pl) !== JSON.stringify(d.pl)) o.push({ k: 'pl', l: 'Placement des musiciens', m: plur(lt0.pl.length, 'musicien') + ' placé' + (lt0.pl.length > 1 ? 's' : ''), t: plur(d.pl.length, 'musicien'), mg: false, def: 'theirs' });
    return o; }
  var BAKK = function(nm){ return 'fiche-bak:' + PL.KEY + ':' + (nm || '').trim().toLowerCase(); };
  function ficheBackup(nm){ var b = { at: new Date().toISOString().slice(0, 16), name: nm, items: JSON.parse(JSON.stringify(PL.items || [])) };
    if (window.PAGE_MODE === 'son'){ if (window.SON) b.son = JSON.parse(JSON.stringify(SON.get())); } else if (window.LIGHT) b.lt = LIGHT.get();
    try { localStorage.setItem(BAKK(nm), JSON.stringify(b)); } catch(e){} }
  function ficheBak(nm){ try { return JSON.parse(localStorage.getItem(BAKK(nm)) || 'null'); } catch(e){ return null; } }
  function curName(){ var o = soLoad(); return o ? (o.groups[o.cur].name || '') : (($('#plGroup') || {}).value || ''); }
  function ficheRestore(nm){ var b = ficheBak(nm); if (!b) return false; if (curName().trim().toLowerCase() !== (nm || '').trim().toLowerCase()){ toast('Ouvre d\'abord le groupe « ' + esc(nm) + ' » dans la soirée.', [], 5000); return false; }
    PL.items = b.items || PL.items;
    if (window.PAGE_MODE === 'son'){ if (b.son && window.SON){ SON.put(b.son); if (SON.reload) SON.reload(); } } else if (window.LIGHT && LIGHT.set) LIGHT.set(b.lt || null);
    plSave && plSave(); plDraw && plDraw(); toast('↶ Ta version d\'avant la fiche (' + esc(b.at.replace('T', ' ')) + ') est revenue.', [], 6000); return true; }
  window.FICHE_MERGE = { conf: ficheConf, mergeSl: mergeSl, mergeRows: mergeRows, restore: ficheRestore, backup: ficheBak };
  // point d'entrée : fiche reçue → fenêtre de choix si elle écrase quelque chose, sinon appliquée directement
  function ficheLive(d){ var nm = d.name || 'Groupe', cf = ficheConf(d);
    function go(ch){ ficheBackup(nm); ficheApply(d, ch);
      var t = toast('Fiche de « ' + esc(nm) + ' » appliquée.', [], 12000), b = el('button', null); b.textContent = '↶ Revenir à ma version'; b.onclick = function(){ t.remove(); ficheRestore(nm); }; t.insertBefore(b, t.lastChild); }
    if (!cf.length){ go({}); return; }
    var old = $('.fm-mod'); if (old) old.remove();
    var m = el('div', { 'class': 'sh-modal fm-mod', role: 'dialog', 'aria-modal': 'true' }, document.body), hd = el('div', { 'class': 'sh-mh2' }, m); el('b', null, hd).textContent = '📨 Fiche de « ' + nm + ' » : ce qui change';
    var bd = el('div', { 'class': 'sh-mbd fm-w' }, m); el('p', null, bd).textContent = 'Le groupe a rempli des parties que tu avais déjà préparées. Pour chacune, choisis ce que tu gardes. Le reste de la fiche (contact, horaires, parties vides chez toi) est ajouté tel quel. Ta version actuelle est sauvegardée avant.';
    var ch = {};
    cf.forEach(function(c){ ch[c.k] = c.def; var r = el('div', { 'class': 'fm-r' }, bd); el('b', null, r).textContent = c.l;
      el('div', { 'class': 'fm-s' }, r).innerHTML = '<span>Toi : ' + esc(c.m) + '</span><span>Groupe : ' + esc(c.t) + '</span>';
      var opts = [['mine', 'Garder la mienne'], ['theirs', 'Prendre la leur']].concat(c.mg ? [['merge', 'Fusionner']] : []), sw = el('div', { 'class': 'fm-o' }, r);
      opts.forEach(function(o){ var lb = el('label', null, sw), ip = el('input', { type: 'radio', name: 'fm-' + c.k, value: o[0] }, lb); ip.checked = o[0] === c.def; ip.onchange = function(){ ch[c.k] = o[0]; }; lb.appendChild(document.createTextNode(' ' + o[1])); }); });
    var row = el('div', { 'class': 'fm-b' }, bd), ok = el('button', { type: 'button', 'class': 'go' }, row), no = el('button', { type: 'button' }, row);
    ok.textContent = 'Appliquer'; no.textContent = 'Plus tard (rangée dans 📚)';
    ok.onclick = function(){ m.remove(); go(ch); };
    no.onclick = function(){ m.remove(); var l = libLoad(), k2 = nm.toLowerCase(); l[k2] = l[k2] || { name: nm, at: new Date().toISOString().slice(0, 10) }; l[k2].fiche = d; histAdd(l[k2], d); libSave(l); toast('Fiche rangée dans la bibliothèque 📚 : 🕘 puis « Appliquer » quand tu veux.', [], 6000); };
    var x = el('button', { type: 'button', 'aria-label': 'Fermer' }, hd); x.textContent = '✕'; x.onclick = no.onclick; }
  el('style', null, document.head).textContent = '.fm-w p{font-size:13px;margin:0 0 8px}.fm-r{border-top:1px dashed var(--rule);padding:8px 0}.fm-r b{font-size:14px}.fm-s{display:flex;flex-direction:column;gap:2px;font:12px var(--fn,monospace);color:var(--ink-mid);margin:4px 0}'
    + '.fm-o{display:flex;gap:6px 14px;flex-wrap:wrap}.fm-o label{display:flex;align-items:center;gap:5px;font-size:13px;cursor:pointer}.fm-o input{width:auto;margin:0}.fm-b{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.fm-b button{font:13px var(--fb,sans-serif);padding:8px 12px;border:1px solid var(--ink);border-radius:6px;background:var(--paper);color:var(--ink);cursor:pointer}.fm-b button.go{background:var(--ink);color:var(--paper)}';
  function ficheNewGroup(d){ var o2 = soLoad() || soInit(); soSync(o2); var pm = ((o2.groups[o2.cur].impl && o2.groups[o2.cur].impl.items) || []).filter(function(it){ return it.perm; });
    o2.groups.push({ name: d.name || 'Groupe', bal: '', set: '', impl: { items: (window.PAGE_MODE === 'son' ? [] : plBase()).concat(JSON.parse(JSON.stringify(pm))), group: d.name || '', date: d.date || '' }, son: null, lt: null });
    soSave(o2); try { sessionStorage.setItem('grp-pend', JSON.stringify(d)); } catch(e){} soGo(o2, o2.groups.length - 1); }
  // fiche en attente après rechargement (nouveau groupe, ou chargé depuis la bibliothèque)
  // appliquée dès que le bon groupe est affiché (après rechargement, ou changement de groupe sans rechargement)
  function pendFlush(){ var pd = null; try { pd = JSON.parse(sessionStorage.getItem('grp-pend') || 'null'); } catch(e){} if (!pd) return;
    var o = soLoad(), cur = o ? (o.groups[o.cur].name || '') : (($('#plGroup') || {}).value || '');
    if (o && cur.trim().toLowerCase() !== String(pd.name || '').trim().toLowerCase()) return;   // pas encore sur le groupe de la fiche
    try { sessionStorage.removeItem('grp-pend'); } catch(e){} ficheLive(pd); }
  setTimeout(pendFlush, 50);
  var _srP = soRender; soRender = function(){ _srP.apply(this, arguments); setTimeout(pendFlush, 30); };
  // une entrée de la bibliothèque qui n'a que la fiche reçue : on l'applique à l'ouverture
  var _la = libApply; libApply = function(pp, asNew){ var l = libLoad(), e2 = l[(pp.name || '').toLowerCase()];
    if (e2 && e2.fiche && !e2[PART]){ if (asNew) return ficheNewGroup(e2.fiche); try { sessionStorage.setItem('grp-pend', JSON.stringify(e2.fiche)); } catch(e){} }
    _la(pp, asNew); };
  function grpRecv(){
    var m = /[#&]grp=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return; var AUTO = /[#&]auto\b/.test(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    decode(m[1]).then(function(d){ d = cleanDeep(d, 0); if (!d || typeof d !== 'object' || typeof d.name !== 'string' || !d.name) return; if (d.pl && !Array.isArray(d.pl)) delete d.pl; if (d.ob && !Array.isArray(d.ob)) delete d.ob; if (d.w != null) d.w = +d.w || 0;
      var o = soLoad(), cur = o ? o.groups[o.cur].name : (($('#plGroup') || {}).value || ''), same = cur && cur.toLowerCase() === d.name.toLowerCase();
      var oi = (!same && o) ? o.groups.findIndex(function(g){ return (g.name || '').toLowerCase() === d.name.toLowerCase(); }) : -1;
      if (AUTO){ if (same){ ficheLive(d); }
        else if (oi >= 0){ try { sessionStorage.setItem('grp-pend', JSON.stringify(d)); } catch(e){} soGo(o, oi); }
        else ficheNewGroup(d);
        return; }
      var t = toast('📨 Fiche de <b>' + esc(d.name) + '</b>' + (d.date ? ' (' + esc(d.date) + ')' : '') + ' reçue.', [], 0);
      function btn(lbl, go, f){ var b = el('button', go ? { 'class': 'go' } : null); b.textContent = lbl; b.onclick = function(){ t.remove(); f(); }; t.insertBefore(b, t.lastChild); }
      if (same) btn('Mettre à jour « ' + cur + ' »', true, function(){ ficheLive(d); });
      else if (oi >= 0) btn('Mettre à jour « ' + o.groups[oi].name + ' » (groupe ' + (oi + 1) + ')', true, function(){ try { sessionStorage.setItem('grp-pend', JSON.stringify(d)); } catch(e){} soGo(o, oi); });
      else btn('+ Nouveau groupe dans la soirée', true, function(){ ficheNewGroup(d); });
      if (!same && oi < 0) btn('Remplacer « ' + (cur || 'le groupe en cours') + ' »', false, function(){ ficheLive(d); });
      btn('📚 Bibliothèque seulement', false, function(){ var l = libLoad(), k = d.name.toLowerCase(); l[k] = l[k] || { name: d.name, at: new Date().toISOString().slice(0, 10) }; l[k].fiche = d; histAdd(l[k], d); libSave(l); toast('Rangée dans la bibliothèque 📚.', [], 4000); });
    }, function(){ toast('Lien de fiche abîmé.', [], 5000); });
  }
  grpRecv(); window.addEventListener('hashchange', grpRecv);
  // lien du formulaire à envoyer au groupe
  // passer de la lumière au son (Toï Toï) en gardant le même groupe
  if (SHORT === 'Toï Toï'){
    var SON_P = window.PAGE_MODE === 'son';
    (function(){ var w = null; if (/[#&]s=/.test(location.hash)) return;   // soirée ☁ en cours d'ouverture : le groupe sera choisi après
      try { w = sessionStorage.getItem('so-want'); sessionStorage.removeItem('so-want'); } catch(e){} if (!w) return;
      var o = soLoad(); if (!o) return; var k = o.groups.findIndex(function(g){ return (g.name || '').toLowerCase() === w.toLowerCase(); });
      if (k >= 0 && k !== o.cur) setTimeout(function(){ soGo(soLoad(), k); }, 0);
      else if (k < 0) setTimeout(function(){ toast('« ' + esc(w) + ' » n\'existe pas encore dans la soirée ' + (SON_P ? 'son' : 'lumière') + ' de cette page : ajoute-le avec « + Groupe ».', [], 6000); }, 300); })();
    var _srX = soRender; soRender = function(){ _srX(); var b = el('button', { type: 'button', 'class': 'so-x', title: SON_P ? 'Aller au plan lumière (même groupe)' : 'Aller au plateau son (même groupe)', style: 'margin-left:auto;font-weight:600' }, soBar);
      b.textContent = SON_P ? '💡 Lumière' : '🔊 Son';
      b.onclick = function(){ var o = soLoad(), nm = o ? (o.groups[o.cur].name || '') : (($('#plGroup') || {}).value || ''); if (o) soSync(o);
        try { if (nm) sessionStorage.setItem('so-want', nm); if (SON_P) sessionStorage.setItem('so-open', '1'); } catch(e){}
        // soirée ☁ en cours : l'autre page ouvre la même (mot de passe déjà connu de l'onglet), sauf si elle l'a déjà
        var cs = lsx(CSK), other = 'cloud-slug:' + (SON_P ? PL.KEY.replace('son-plateau', 'implantation-sol') : PL.KEY.replace('implantation-sol', 'son-plateau'));
        location.href = (SON_P ? 'index.html' : 'son.html') + (cs && pwFor(cs) && lsx(other) !== cs ? '#s=' + cs : ''); }; };
  }
  var _sr3 = soRender; soRender = function(){ _sr3(); var b = el('button', { type: 'button', title: 'Lien du formulaire à envoyer au groupe : il remplit son input list, ses consignes lumière et sa setlist' }, null); b.textContent = '✉ Formulaire';
    b.onclick = function(){ var o = soLoad(), g = o ? o.groups[o.cur] : null, nm = g ? g.name : (($('#plGroup') || {}).value || ''), dt = (($('#plDate') || {}).value || '');
      var u = BASE + (SHORT === 'Jack Jack' ? '' : 'toitoi/') + 'groupe.html?' + [nm ? 'g=' + encodeURIComponent(nm) : '', dt ? 'd=' + dt : ''].filter(Boolean).join('&');
      var done = function(ok){ var t = toast((ok ? 'Lien copié : ' : 'Lien : ') + 'à envoyer à « ' + esc(nm || 'groupe') + ' ». Il te renverra un lien à ouvrir ici.', [], 12000); var i = el('input', { readonly: '', value: u }); t.insertBefore(i, t.lastChild); };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(function(){ done(true); }, function(){ done(false); }); else done(false); };
    var lib = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return x.textContent === '📚'; }); soBar.insertBefore(b, lib ? lib.nextSibling : null); };
  soRender();

  /* ════════ 16. CONFLITS ENTRE GROUPES DE LA SOIRÉE ════════ */
  function tmin2(s){ var m = /^(\d{1,2}):(\d{2})$/.exec(s || ''); if (!m) return null; var v = (+m[1]) * 60 + (+m[2]); return +m[1] < 8 ? v + 1440 : v; }
  function hm2(v){ v = ((v % 1440) + 1440) % 1440; return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); }
  function conflicts(so){
    var out = [], G = so.groups, R2 = window.ROUTE ? ROUTE.get() : null, rows = (R2 && R2.h || []).map(function(r){ return { a: tmin2(r[0]), b: tmin2(r[1]), q: r[3] || '' }; });
    function slot(kind, name){ var k = (name || '').toLowerCase(); return rows.filter(function(r){ return r.q.toLowerCase().indexOf(kind) === 0 && r.q.toLowerCase().indexOf(k) >= 0; })[0]; }
    var names = {}; G.forEach(function(g){ var k = (g.name || '').toLowerCase(); if (names[k]) out.push(['warn', 'Deux groupes s\'appellent « ' + g.name + ' » : le plateau son, les consignes et la feuille de route peuvent se mélanger.']); names[k] = 1; });
    // horaires
    var first = rows.filter(function(r){ return /^set/i.test(r.q) && r.a != null; }).sort(function(x, y){ return x.a - y.a; })[0], doors = rows.filter(function(r){ return /portes/i.test(r.q) && r.a != null; })[0], lim = doors || first;
    G.forEach(function(g){ var b = slot('balance', g.name); if (b && lim && b.b != null && b.b > lim.a) out.push([doors ? 'warn' : 'bad', 'Balance de « ' + g.name + ' » jusqu\'à ' + hm2(b.b) + (doors ? ' : ouverture des portes à ' : ' : le premier set commence à ') + hm2(lim.a) + '.']); });
    var bal = G.map(function(g){ return [g.name, slot('balance', g.name)]; }).filter(function(x){ return x[1] && x[1].a != null && x[1].b != null; });
    for (var i = 0; i < bal.length; i++) for (var j = i + 1; j < bal.length; j++){ var x = bal[i][1], y = bal[j][1]; if (x.a < y.b && y.a < x.b) out.push(['warn', 'Balances de « ' + bal[i][0] + ' » et « ' + bal[j][0] + ' » en même temps.']); }
    // ordre de passage réel = heure de début du set (feuille de route, sinon horaire du groupe), pas l'ordre des onglets
    var last = -1e9, O = G.map(function(g, i){ var r = slot('set', g.name), st = r && r.a != null ? r.a : tmin2(g.set); if (st != null) last = st; return { g: g, k: st != null ? st : last + i * 1e-3, i: i }; })
      .sort(function(x, y){ return x.k - y.k || x.i - y.i; }).map(function(x){ return x.g; });
    var oth = function(r){ return r && /\((club|autre sc[eè]ne|ext[ée]rieur|bar)\)/i.test(r.q); };
    O = O.filter(function(g){ return !oth(slot('set', g.name)); });   // autre scène : ni chevauchement ni changement de plateau
    for (var k = 0; k < O.length - 1; k++){
      var A = O[k], B = O[k + 1], sa = slot('set', A.name), sb = slot('set', B.name);
      var aEnd = sa && sa.b, bStart = sb ? sb.a : tmin2(B.set);
      if (aEnd != null && bStart != null && bStart < aEnd) out.push(['bad', 'Le set de « ' + B.name + ' » (' + hm2(bStart) + ') commence avant la fin de « ' + A.name + ' » (' + hm2(aEnd) + ').']);
      // temps de changement prévu / travail à faire
      // groupe sur une autre scène (ex. « Set · X (club) » dans la feuille de route) : pas de changement de plateau
      var other = function(r){ return r && /\((club|autre sc[eè]ne|ext[ée]rieur|bar)\)/i.test(r.q); };
      if (other(sa) || other(sb)) continue;
      // musiciens et pratos ne comptent pas comme travail lumière
      var noDeco = function(L){ return (L || []).filter(function(x){ return !(T[x.t] && T[x.t].deco); }); };
      var it = itemDiff(noDeco(A.impl && A.impl.items), noDeco(B.impl && B.impl.items)), work = it.rem.length + it.add.length + it.move.length * (window.PAGE_MODE === 'son' ? 1 : .5);
      if (window.SON){ var d = inDiff(A.son && A.son.inputs, B.son && B.son.inputs, B, O.slice(k + 2), it); work += d.filter(function(r){ return !/laisser branché|pré-installer|pré-câbler/.test(r[0]); }).length * .5; }
      work = Math.ceil(work);
      if (aEnd != null && bStart != null && work > 3){ var gap = bStart - aEnd; if (gap < work) out.push([gap < work * .6 ? 'bad' : 'warn', 'Changement « ' + A.name + ' » → « ' + B.name + ' » : environ ' + work + ' min de travail pour ' + gap + ' min prévues.']); }
      // fumée qui reste dans la salle
      var ta = (A.lt && A.lt.tags) || [], tb = (B.lt && B.lt.tags) || [];
      if (window.PAGE_MODE !== 'son' && ta.indexOf('Fumée OK') >= 0 && tb.indexOf('Pas de fumée') >= 0) out.push(['info', 'Fumée pendant « ' + A.name + ' » mais pas pour « ' + B.name + ' » : couper la machine bien avant la fin du set (le voile met 10 à 15 min à partir).']);
    }
    // par groupe : adresses DMX (lumière) / stage box (son)
    G.forEach(function(g){ var items = (g.impl && g.impl.items) || [];
      if (window.PAGE_MODE !== 'son'){ var rs = [];
        F.filter(function(f){ return f.v === 'grill'; }).concat(items.filter(function(it){ return it.t !== 'ext'; })).forEach(function(f){ var m = /^(\d+)\.(\d+)$/.exec(f.addr || ''); if (!m || f.uni === 'G') return; var n = Math.max((T[f.t] && T[f.t].fp) || 1, 1); rs.push([+m[1], +m[2], +m[2] + n - 1, f]); });
        items.filter(function(it){ return it.t === 'ext' && it.uni2 && it.addr0; }).forEach(function(it){ var u = +String(it.uni2).replace(/\D/g, ''), a = +it.addr0, n = (+it.ch || 1) * (+it.qty || 1); if (u && a) rs.push([u, a, a + n - 1, it]); });
        var seen = {};
        for (var i2 = 0; i2 < rs.length; i2++) for (var j2 = i2 + 1; j2 < rs.length; j2++){ var p = rs[i2], q = rs[j2]; if (p[0] === q[0] && p[1] <= q[2] && q[1] <= p[2]){ var key = p[0] + '.' + Math.max(p[1], q[1]); if (seen[key]) continue; seen[key] = 1;
          var lab = function(f){ return f.t === 'ext' ? (f.lbl || 'source') : ((T[f.t] && T[f.t].n) || f.t) + (f.fid ? ' #' + f.fid : ''); };
          out.push(['bad', '« ' + g.name + ' » : ' + lab(p[3]) + ' et ' + lab(q[3]) + ' se chevauchent en ' + p[0] + '.' + String(Math.max(p[1], q[1])).padStart(3, '0') + '.']); } }
      } else if (g.son && g.son.inputs){ var ins = g.son.inputs, used = {}, per = {};
        ins.forEach(function(r){ if (!r.sb || !r['in']) return; var k2 = r.sb + ' ' + r['in']; if (used[k2]) out.push(['bad', '« ' + g.name + ' » : ' + k2 + ' pris par « ' + used[k2] + ' » et « ' + (r.src || '?') + ' ».']); used[k2] = r.src || '?'; per[r.sb] = (per[r.sb] || 0) + 1; });
        var cons = (window.SON_CFG && SON_CFG.console) || null; if (cons && ins.length > cons[1]) out.push(['bad', '« ' + g.name + ' » : ' + ins.length + ' entrées pour ' + cons[1] + ' sur la ' + cons[0] + '.']);
      }
      if (!g.set && !slot('set', g.name)) out.push(['info', 'Pas d\'heure de set pour « ' + g.name + ' ».']);
    });
    return out;
  }
  window.CONFLICTS = function(){ var so = soLoad(); return so && so.groups.length > 1 ? conflicts(so) : []; };
  var cfBox = el('div', { 'class': 'cf-box' }); cb.parentNode.insertBefore(cfBox, cb);
  var _cr = chgRender; chgRender = function(){ _cr(); var so = soLoad(); cfBox.innerHTML = ''; if (!so || so.groups.length < 2) return; var c = conflicts(so);
    var h = el('div', { 'class': 'cf-h ' + (c.some(function(x){ return x[0] === 'bad'; }) ? 'bad' : c.length ? 'warn' : 'ok') }, cfBox); h.textContent = c.length ? '⚠ ' + c.length + ' point' + (c.length > 1 ? 's' : '') + ' à vérifier dans la soirée' : '✓ Aucun conflit entre les groupes';
    if (c.length){ var ul = el('ul', null, cfBox); c.forEach(function(x){ el('li', { 'class': x[0] }, ul).textContent = x[1]; }); }
    var bdg = soBar.querySelector('.cf-b'); if (bdg) bdg.remove(); if (c.length){ bdg = el('a', { 'class': 'cf-b ' + (c.some(function(x){ return x[0] === 'bad'; }) ? 'bad' : 'warn'), href: '#changements', title: 'Points à vérifier entre les groupes' }, soBar); bdg.textContent = '⚠ ' + c.length; } };
  var _sr4 = soRender; soRender = function(){ _sr4(); setTimeout(chgRender, 0); };
  el('style', null, document.head).textContent = '.cf-box{padding:8px 12px 0;font:12px var(--fn,monospace)}.cf-h{font-weight:600;padding:6px 8px;border-radius:3px}.cf-h.ok{background:#E3F1E3;color:#1A6B1A}.cf-h.warn{background:#FFF3D6;color:#8A5A00}.cf-h.bad{background:#FBE3E0;color:#A12A1F}'
    + '.cf-box ul{margin:6px 0 0;padding-left:18px}.cf-box li{margin:3px 0}.cf-box li.bad{color:#A12A1F}.cf-box li.warn{color:#8A5A00}.cf-box li.info{color:var(--ink-mid)}'
    + '.cf-b{font:600 12px var(--fn,monospace);padding:5px 9px;border-radius:12px;text-decoration:none;margin-left:4px}.cf-b.warn{background:#FFF3D6;color:#8A5A00}.cf-b.bad{background:#FBE3E0;color:#A12A1F}';
  chgRender();

  /* ════════ 17. SOIRÉES SUR GITHUB, CHIFFRÉES PAR MOT DE PASSE ════════
     Fichier soirees/<nom>.json du dépôt : { v, enc, it, salt, iv, data } ; data = AES-GCM(JSON { salle, at, parts: { lum, son } }).
     Lecture : API publique (sans jeton). Écriture : jeton GitHub « fine-grained » (Contents : lecture/écriture) gardé sur l'appareil. */
  var GH = (function(){ try { return localStorage.getItem('gh-repo'); } catch(e){ return null; } })() || 'Edrig/jack-jack-lighting-plot', GHB = 'main', GHDIR = 'soirees';
  var PART = window.PAGE_MODE === 'son' ? 'son' : 'lum', CSK = 'cloud-slug:' + PL.KEY;
  function lsx(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} return null; }
  function ssx(k, v){ try { if (v === undefined) return sessionStorage.getItem(k); sessionStorage.setItem(k, v); } catch(e){} return null; }
  function b64(bytes){ var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s); }
  function unb64(s){ var b = atob(String(s).replace(/\s/g, '')), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  function slugify(s){ return String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 60); }
  function kdf(pw, salt, it){ return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function(k){ return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: salt, iterations: it, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']); }); }
  function seal(obj, pw){ var salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12)), it = 250000;
    return kdf(pw, salt, it).then(function(k){ return crypto.subtle.encrypt({ name: 'AES-GCM', iv: iv }, k, new TextEncoder().encode(JSON.stringify(obj))); }).then(function(ct){ return { v: 1, enc: 'aes-256-gcm+pbkdf2-sha256', it: it, salt: b64(salt), iv: b64(iv), data: b64(new Uint8Array(ct)) }; }); }
  function open1(f, pw){ return kdf(pw, unb64(f.salt), f.it || 250000).then(function(k){ return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(f.iv) }, k, unb64(f.data)); }).then(function(pt){ return JSON.parse(new TextDecoder().decode(pt)); }); }
  /* format 2 (Freebox) : chaque partie (lumière, son) chiffrée à part, pour que le serveur puisse donner à un invité
     seulement les parties auxquelles il a droit. Format 1 (GitHub, fichiers) : toute la soirée d'un bloc. */
  function docOpen(f, pw){
    if (!(f && f.v === 2 && f.parts)) return open1(f, pw);
    var d = { v: 2, salle: f.salle, parts: {}, stamp: {}, by: {}, at: '' };
    return Promise.all(Object.keys(f.parts).map(function(k){ return open1(f.parts[k], pw).then(function(x){ d.parts[k] = x.part; d.stamp[k] = f.parts[k].st; d.by[k] = x.by; if ((f.parts[k].at || '') > d.at) d.at = f.parts[k].at; }); }))
      .then(function(){ return d; }); }
  function rnd8(){ return Math.random().toString(36).slice(2, 10); }
  function partSeal(val, by, pw, st){ return seal({ part: val, by: by || '' }, pw).then(function(o){ o.st = st || rnd8(); o.at = new Date().toISOString(); o.salle = SHORT; return o; }); }
  // ancienne soirée (un bloc) → format 2, partie par partie, repères de version gardés
  function toV2(d, pw){ var out = { v: 2, salle: SHORT, parts: {} };
    return Promise.all(Object.keys(d.parts || {}).map(function(k){ return partSeal(d.parts[k], d.by && d.by[k], pw, d.stamp && d.stamp[k]).then(function(o){ out.parts[k] = o; }); })).then(function(){ return out; }); }
  // enregistre la partie de cette page. r : ce qui a été lu (getFile), d : son contenu déchiffré, ifSt : version attendue de la partie
  function docWrite(slug, r, d, pw, val, by, ifSt, msg){
    if (!fbxOn()){ var d1 = d && d.v !== 2 ? d : { salle: SHORT, parts: (d && d.parts) || {}, stamp: (d && d.stamp) || {}, by: (d && d.by) || {} }, ns = rnd8();
      d1.stamp = d1.stamp || {}; d1.stamp[PART] = ns; d1.parts = d1.parts || {}; d1.parts[PART] = val; d1.by = d1.by || {}; d1.by[PART] = by; d1.salle = SHORT; d1.at = new Date().toISOString();
      return seal(d1, pw).then(function(f2){ f2.salle = SHORT; locPut(slug, f2); return putFile(slug, f2, r && r.sha, msg); }).then(function(x){ return { st: ns, etag: x && x.etag }; }); }
    if (r && r.f && r.f.v !== 2 && d){   // ancien format sur la Freebox : conversion en une fois (régie seulement)
      var d2 = JSON.parse(JSON.stringify(d)); d2.parts = d2.parts || {}; d2.parts[PART] = val; d2.by = d2.by || {}; d2.by[PART] = by; d2.stamp = d2.stamp || {}; var ns2 = rnd8(); d2.stamp[PART] = ns2;
      return toV2(d2, pw).then(function(v2){ locPut(slug, v2); return putFile(slug, v2, r.sha, msg); }).then(function(x){ return { st: ns2, etag: x && x.etag }; }); }
    return partSeal(val, by, pw).then(function(o){
      return fbx('/soirees/' + slug + '/' + PART, { method: 'PUT', body: o, etag: ifSt || undefined }).then(function(x){
        var f2 = r && r.f && r.f.v === 2 ? JSON.parse(JSON.stringify(r.f)) : { v: 2, salle: SHORT, parts: {} }; f2.parts[PART] = o; f2.salle = SHORT; locPut(slug, f2);
        // copie de secours GitHub (option) : à chaque enregistrement à la main, au plus toutes les 10 min pour l'enregistrement automatique (pas une version par modif dans le dépôt public)
        var auto = / \(auto\)$/.test(msg || ''), gk = 'fbx-gh-at:' + slug; if (lsx('fbx-gh') === '1' && lsx('gh-token') && (!auto || Date.now() - (+lsx(gk) || 0) > 600000)){ lsx(gk, String(Date.now())); _gfGH(slug).then(function(g){ return _pfGH(slug, f2, g && g.sha, msg.replace(' (auto)', ' (copie de secours)')); }).catch(function(){}); }
        return { st: o.st, etag: x && x.etag }; }); }); }
  function api(path, opt){ opt = opt || {}; var h = { Accept: 'application/vnd.github+json' }, t = lsx('gh-token'); if (t) h.Authorization = 'Bearer ' + t; if (opt.body) h['Content-Type'] = 'application/json';
    return fetch('https://api.github.com/repos/' + GH + '/contents/' + path + (opt.method ? '' : (path.indexOf('?') < 0 ? '?' : '&') + 'ref=' + GHB), { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function(r){ if (r.status === 404 && !opt.method) return null; return r.json().then(function(j){ if (!r.ok) throw new Error(r.status === 401 || r.status === 403 ? 'jeton refusé (' + r.status + ')' : r.status === 409 || r.status === 422 ? 'conflit, réessaie' : (j && j.message) || ('erreur ' + r.status)); return j; }); }); }
  function getFile(slug){ return api(GHDIR + '/' + slug + '.json').then(function(j){ if (!j) return null; return { sha: j.sha, f: JSON.parse(new TextDecoder().decode(unb64(j.content))) }; }); }
  function putFile(slug, obj, sha, msg){ var content = b64(new TextEncoder().encode(JSON.stringify(obj))); return api(GHDIR + '/' + slug + '.json', { method: 'PUT', body: { message: msg, content: content, sha: sha || undefined, branch: GHB } }); }
  // mots de passe de soirées : gardés le temps de l'onglet seulement (plus jamais en clair dans le stockage permanent)
  try { Object.keys(localStorage).forEach(function(k){ if (k.indexOf('cloud-pw:') === 0) localStorage.removeItem(k); }); } catch(e){}
  function pwFor(slug){ return ssx('cloud-pw:' + slug); }
  // ── Trousseau des soirées : les mots de passe des soirées gardés sur l'appareil, chiffrés par une clé ouverte par un code
  //    (ou par empreinte / Face ID, extension WebAuthn PRF) ; ouvert une fois, il sert à tous les onglets du site jusqu'à leur fermeture.
  //    Codes faux : blocage de plus en plus long (1 min à 1 h), rien n'est effacé. Rien ne part sur GitHub ni sur la Freebox.
  // l'ouverture d'une soirée recharge la page : la demande « garder dans le trousseau » (ou la proposition du code PIN)
  // est notée dans l'onglet et faite après le rechargement (ou tout de suite s'il n'y en a pas)
  function pwSet(slug, p){ ssx('cloud-pw:' + slug, p);
    if (KC_WANT[slug]){ delete KC_WANT[slug]; ssx('kc-pend', JSON.stringify({ s: slug, k: 'keep' })); setTimeout(kcPending, 1500); }
    else if (KC.on()) KC.note(slug, p);
    else { try { if (localStorage.getItem('kc-no') || ssx('kc-asked')) return; } catch(e){ return; } ssx('kc-pend', JSON.stringify({ s: slug, k: 'prop' })); setTimeout(kcPending, 1500); } }
  function kcPending(){ var q = null; try { q = JSON.parse(ssx('kc-pend') || 'null'); } catch(e){} if (!q || !q.s) return; try { sessionStorage.removeItem('kc-pend'); } catch(e){} var p = pwFor(q.s); if (!p) return;
    if (q.k === 'keep') KC.keep(q.s, p); else kcPropose(q.s, p); }
  // pas encore de trousseau : le proposer une fois par session, après l'ouverture ou l'enregistrement d'une soirée (« Ne plus proposer » pour de bon)
  function kcPropose(slug, p){ try { if (localStorage.getItem('kc-no') || ssx('kc-asked')) return; } catch(e){ return; } ssx('kc-asked', '1');
    setTimeout(function(){ if (KC.on() || document.querySelector('.kc-prop')) return;   // carte à part : les autres messages (toasts) ne l'effacent pas
      var c = el('div', { 'class': 'x-toast kc-prop', role: 'dialog' }, document.body); c.innerHTML = '🔑 Ne plus retaper les mots de passe des soirées sur cet appareil ? Un <b>code PIN</b> les garde, chiffrés, et les ouvre toutes.';
      [['Créer mon code PIN', 1, function(){ KC.keep(slug, p); }], ['Plus tard', 0, null], ['Ne plus proposer', 0, function(){ try { localStorage.setItem('kc-no', '1'); } catch(e){} toast('D\'accord. Le trousseau reste dans le panneau ☁ (« 🔑 Trousseau »).', [], 4000); }]].forEach(function(b){
        var x = el('button', b[1] ? { 'class': 'go' } : null, c); x.textContent = b[0]; x.onclick = function(){ c.remove(); if (b[2]) b[2](); }; });
      setTimeout(function(){ if (c.parentNode) c.remove(); }, 60000); }, 2500); }
  var KC_WANT = {}; setTimeout(function(){ if (window.KC) KC.ready.then(function(){ setTimeout(kcPending, 1200); }); }, 0);
  var KC = window.KC = (function(){
    var VK = 'kc-vault', SK = 'kc-mk', FK = 'kc-fail', te = new TextEncoder(), td = new TextDecoder(), S = crypto.subtle, chan = null, mk = null, pend = null;
    function V(){ try { return JSON.parse(localStorage.getItem(VK) || 'null'); } catch(e){ return null; } }
    function setV(v){ try { if (v) localStorage.setItem(VK, JSON.stringify(v)); else localStorage.removeItem(VK); } catch(e){} }
    function rnd(n){ return crypto.getRandomValues(new Uint8Array(n)); }
    function aes(raw){ return S.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']); }
    function kSeal(raw, data){ var iv = rnd(12); return aes(raw).then(function(k){ return S.encrypt({ name: 'AES-GCM', iv: iv }, k, data); }).then(function(c){ return { iv: b64(iv), c: b64(new Uint8Array(c)) }; }); }
    function kOpen(raw, o){ return aes(raw).then(function(k){ return S.decrypt({ name: 'AES-GCM', iv: unb64(o.iv) }, k, unb64(o.c)); }).then(function(b){ return new Uint8Array(b); }); }
    function codeKey(code, salt, it){ return S.importKey('raw', te.encode(code), 'PBKDF2', false, ['deriveBits']).then(function(k){ return S.deriveBits({ name: 'PBKDF2', salt: salt, iterations: it, hash: 'SHA-256' }, k, 256); }).then(function(b){ return new Uint8Array(b); }); }
    function hk(p){ return S.importKey('raw', p, 'HKDF', false, ['deriveBits']).then(function(k){ return S.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt: te.encode('kc-v1'), info: te.encode('trousseau des soirées') }, k, 256); }).then(function(b){ return new Uint8Array(b); }); }
    function getMk(){ if (mk) return mk; var s = ssx(SK); return s ? (mk = unb64(s)) : null; }
    function readMap(){ var v = V(), k = getMk(); if (!v || !k) return Promise.resolve(null); return kOpen(k, v.m).then(function(b){ return JSON.parse(td.decode(b)); }); }
    function writeMap(m){ var v = V(), k = getMk(); if (!v || !k) return Promise.reject(new Error('trousseau fermé')); return kSeal(k, te.encode(JSON.stringify(m))).then(function(o){ var v2 = V() || v; v2.m = o; v2.n = Object.keys(m).length; setV(v2); }); }
    function setMk(raw, share){ mk = raw; ssx(SK, b64(raw)); try { localStorage.removeItem(FK); } catch(e){} if (share !== false && chan) chan.postMessage({ mk: b64(raw) });
      return readMap().then(function(m){ Object.keys(m || {}).forEach(function(s){ ssx('cloud-pw:' + s, m[s]); }); return m; }); }
    function lockHere(){ var keep = lsx(CSK); mk = null; try { sessionStorage.removeItem(SK); Object.keys(sessionStorage).forEach(function(k){ if (k.indexOf('cloud-pw:') === 0 && k !== 'cloud-pw:' + keep) sessionStorage.removeItem(k); }); } catch(e){} }
    try { chan = new BroadcastChannel('kc'); chan.onmessage = function(e){ var d = e.data || {};
      if (d.q && getMk()) chan.postMessage({ mk: b64(getMk()) });
      else if (d.mk && !getMk() && V()) pend = setMk(unb64(d.mk), false).catch(function(){ lockHere(); });
      else if (d.lock) lockHere(); }; } catch(e){}
    var ready = new Promise(function(res){ if (!V() || getMk() || !chan){ res(); return; }
      var t = setTimeout(res, 300); chan.addEventListener('message', function h(e){ if (e.data && e.data.mk){ chan.removeEventListener('message', h); clearTimeout(t); setTimeout(function(){ (pend || Promise.resolve()).then(res, res); }, 0); } }); chan.postMessage({ q: 1 }); });
    function create(code){ var k = rnd(32), salt = rnd(16), it = 310000;
      return codeKey(code, salt, it).then(function(ck){ return kSeal(ck, k); }).then(function(w){ return kSeal(k, te.encode('{}')).then(function(m){ setV({ v: 1, wc: { s: b64(salt), it: it, iv: w.iv, c: w.c }, m: m, n: 0 }); return setMk(k); }); })
      .then(function(){ var cur = {}; try { Object.keys(sessionStorage).forEach(function(x){ if (x.indexOf('cloud-pw:') === 0) cur[x.slice(9)] = sessionStorage.getItem(x); }); } catch(e){} return Object.keys(cur).length ? writeMap(cur) : null; }); }   // les soirées déjà ouvertes dans l'onglet y entrent tout de suite
    // codes faux : blocage de plus en plus long (rien n'est effacé) ; l'empreinte / Face ID ouvre quand même et remet à zéro
    function fails(){ var f = {}; try { f = JSON.parse(localStorage.getItem(FK) || '{}') || {}; } catch(e){} if (typeof f !== 'object') f = {}; return { n: +f.n || 0, until: +f.until || 0 }; }
    function waitTxt(ms){ var m = Math.ceil(ms / 60000); return m >= 60 ? Math.round(m / 60) + ' h' : m + ' min'; }
    function blocked(){ var f = fails(), left = f.until - Date.now(); return left > 0 ? 'Trousseau bloqué après ' + f.n + ' codes faux : réessaie dans ' + waitTxt(left) + (V() && V().wp ? ', ou ouvre-le par empreinte / Face ID' : '') + ' (ou tape le mot de passe de la soirée).' : ''; }
    function unlockCode(code){ var v = V(); if (!v) return Promise.reject(new Error('pas de trousseau')); var bl = blocked(); if (bl) return Promise.reject(new Error(bl));
      return codeKey(code, unb64(v.wc.s), v.wc.it).then(function(ck){ return kOpen(ck, v.wc); }).then(function(k){ return setMk(k); }, function(){
        var f = fails(), n = f.n + 1, d = n >= 10 ? 3600 : n >= 8 ? 900 : n >= 5 ? 60 * (n - 4) : 0;   // 5 → 1 min, 6 → 2, 7 → 3, 8–9 → 15 min, 10 et plus → 1 h
        try { localStorage.setItem(FK, JSON.stringify({ n: n, until: d ? Date.now() + d * 1000 : 0 })); } catch(e){}
        throw new Error(d ? 'Code faux (' + n + ' de suite) : trousseau bloqué ' + waitTxt(d * 1000) + '.' : 'Code faux (' + n + ' de suite ; à 5, le trousseau se bloque un moment).'); }); }
    function changeCode(code){ var k = getMk(), v = V(); if (!k || !v) return Promise.reject(new Error('trousseau fermé')); var salt = rnd(16), it = 310000;
      return codeKey(code, salt, it).then(function(ck){ return kSeal(ck, k); }).then(function(w){ v = V(); v.wc = { s: b64(salt), it: it, iv: w.iv, c: w.c }; setV(v); }); }
    // empreinte / Face ID : une clé d'accès (passkey) dont l'extension PRF donne une clé secrète, qui ouvre la même clé du trousseau
    function pkOk(){ return !!(window.PublicKeyCredential && navigator.credentials && window.isSecureContext); }
    var NOPRF = 'Ce navigateur ou cet appareil ne sait pas ouvrir le trousseau par empreinte / Face ID (extension PRF absente). Le code marche toujours.';
    function prfGet(wp){ return navigator.credentials.get({ publicKey: { challenge: rnd(32), rpId: location.hostname, allowCredentials: [{ type: 'public-key', id: unb64(wp.id) }], userVerification: 'required', timeout: 60000, extensions: { prf: { eval: { first: unb64(wp.salt) } } } } })
      .then(function(c){ var r = c && c.getClientExtensionResults().prf; if (!r || !r.results || !r.results.first) throw new Error(NOPRF); return new Uint8Array(r.results.first); }); }
    function pkAdd(){ var k = getMk(); if (!k || !V()) return Promise.reject(new Error('Ouvre d\'abord le trousseau avec le code.')); if (!pkOk()) return Promise.reject(new Error(NOPRF));
      var salt = rnd(32);
      return navigator.credentials.create({ publicKey: { challenge: rnd(32), rp: { name: 'Plans de feu · trousseau', id: location.hostname }, user: { id: rnd(16), name: 'Trousseau des soirées', displayName: 'Trousseau des soirées' },
          pubKeyCredParams: [{ type: 'public-key', alg: -7 }, { type: 'public-key', alg: -257 }], authenticatorSelection: { residentKey: 'preferred', userVerification: 'required' }, timeout: 60000, extensions: { prf: { eval: { first: salt } } } } })
        .then(function(c){ var x = c.getClientExtensionResults().prf || {}, wp = { id: b64(new Uint8Array(c.rawId)), salt: b64(salt) };
          if (x.enabled === false) throw new Error(NOPRF);
          return (x.results && x.results.first ? Promise.resolve(new Uint8Array(x.results.first)) : prfGet(wp)).then(hk).then(function(wk){ return kSeal(wk, k); })
            .then(function(o){ var v = V(); wp.iv = o.iv; wp.c = o.c; v.wp = wp; setV(v); }); }); }
    function unlockPk(){ var v = V(); if (!v || !v.wp) return Promise.reject(new Error('pas d\'empreinte enregistrée'));
      return prfGet(v.wp).then(hk).then(function(wk){ return kOpen(wk, v.wp); }).then(function(k){ return setMk(k); }); }
    function pkDel(){ var v = V(); if (v){ delete v.wp; setV(v); } }
    // fenêtres
    function box(title){ var o = el('div', { 'class': 'cl-ov kc-ov' }, document.body), b = el('div', { 'class': 'cl-box' }, o); el('b', null, b).textContent = title; return { o: o, b: b }; }
    // pavé numérique du code PIN (4 à 8 chiffres) : à l'écran, ou au clavier (chiffres, ⌫, Entrée)
    function pad(b, onOk){ var v = '', d = el('div', { 'class': 'kc-dots' }, b), g = el('div', { 'class': 'kc-pad' }, b);
      function draw(){ d.textContent = v ? v.replace(/./g, '●') : '· · · ·'; }
      function key(k){ if (/^[0-9]$/.test(k)){ if (v.length < 8) v += k; } else if (k === '⌫') v = v.slice(0, -1); else if (k === '✓'){ onOk(v); return; } draw(); }
      ['1', '2', '3', '4', '5', '6', '7', '8', '9', '⌫', '0', '✓'].forEach(function(k){ var x = el('button', { type: 'button', 'class': k === '✓' ? 'go' : '' }, g); x.textContent = k; if (k === '⌫') x.title = 'Effacer'; if (k === '✓') x.title = 'Valider'; x.onclick = function(){ key(k); }; });
      function kd(e){ if (!g.isConnected){ document.removeEventListener('keydown', kd, true); return; } if (e.target && /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return; if (/^[0-9]$/.test(e.key)) key(e.key); else if (e.key === 'Backspace') key('⌫'); else if (e.key === 'Enter') key('✓'); else return; e.preventDefault(); e.stopPropagation(); }
      document.addEventListener('keydown', kd, true); draw();
      return { get: function(){ return v; }, set: function(x){ v = x || ''; draw(); } }; }
    function msg(b){ var p = el('p', { 'class': 'kc-err' }, b); return p; }
    function pkErr(e){ return e && e.name === 'NotAllowedError' ? 'Annulé (ou délai dépassé).' : (e && e.message) || String(e); }
    function ask(cb, opt){ opt = opt || {}; var v = V(), d = box('🔑 Trousseau des soirées'), b = d.b, busy = false;
      el('p', { 'class': 'kc-tip' }, b).textContent = (opt.why || 'Code PIN du trousseau : les soirées gardées sur cet appareil s\'ouvriront sans mot de passe.') + (v && v.n ? ' (' + v.n + ' soirée' + (v.n > 1 ? 's' : '') + ')' : '');
      function fin(r){ d.o.remove(); cb(r); }
      var P = pad(b, function(code){ if (busy || code.length < 4) return; busy = true; er.textContent = '…';
        unlockCode(code).then(function(){ fin(true); }, function(e){ busy = false; er.textContent = e.message; P.set(''); }); });
      var bl0 = blocked(); if (bl0) setTimeout(function(){ er.textContent = bl0; }, 0);
      var er = msg(b), row = el('div', { 'class': 'row' }, b);
      if (v && v.wp && pkOk()){ var pb = el('button', { type: 'button' }, row); pb.textContent = '👆 Empreinte / Face ID'; pb.onclick = function(){ er.textContent = '…'; unlockPk().then(function(){ fin(true); }, function(e){ er.textContent = pkErr(e); }); }; }
      var no = el('button', { type: 'button' }, row); no.textContent = opt.alt || 'Annuler'; no.onclick = function(){ fin(false); }; }
    // choisir un code : deux fois au pavé
    function twice(b, title, done){ var t = el('p', { 'class': 'kc-step' }, b), first = null; t.textContent = title;
      var P = pad(b, function(code){ if (code.length < 4){ er.textContent = '4 chiffres au moins.'; return; }
        if (first == null){ first = code; P.set(''); er.textContent = ''; t.textContent = 'Retape le même code'; return; }
        if (code !== first){ first = null; P.set(''); t.textContent = title; er.textContent = 'Les deux codes ne sont pas pareils : recommence.'; return; }
        done(code, er); });
      var er = msg(b); return er; }
    function createDlg(cb){ var d = box('🔑 Créer le trousseau des soirées'), b = d.b;
      el('p', { 'class': 'kc-tip' }, b).textContent = 'Un seul code PIN ouvre tous les mots de passe de soirées gardés sur cet appareil, une fois par session (tant qu\'un onglet du site reste ouvert). Ils restent chiffrés sur l\'appareil, rien ne part en ligne. Un code court protège d\'un coup d\'œil, pas de quelqu\'un qui copie les données du navigateur : 6 chiffres ou plus. 5 codes faux de suite bloquent le trousseau un moment (de 1 min à 1 h), sans rien effacer ; l\'empreinte / Face ID l\'ouvre quand même.';
      twice(b, 'Choisis un code PIN (4 à 8 chiffres)', function(code, er){ er.textContent = '…';
        create(code).then(function(){ b.innerHTML = ''; el('b', null, b).textContent = '✓ Trousseau créé'; pkOffer(b, function(){ d.o.remove(); cb(true); }); }, function(e){ er.textContent = e.message; }); });
      var row = el('div', { 'class': 'row' }, b), no = el('button', { type: 'button' }, row); no.textContent = 'Annuler'; no.onclick = function(){ d.o.remove(); cb(false); }; }
    function pkOffer(b, done){ if (!pkOk()){ done(); return; }
      el('p', { 'class': 'kc-tip' }, b).textContent = 'Tu peux aussi l\'ouvrir par empreinte / Face ID / Windows Hello sur cet appareil (le code marche toujours).';
      var er = msg(b), row = el('div', { 'class': 'row' }, b), y = el('button', { type: 'button', 'class': 'go' }, row), n = el('button', { type: 'button' }, row); y.textContent = '👆 Ajouter l\'empreinte / Face ID'; n.textContent = 'Plus tard';
      y.onclick = function(){ er.textContent = '…'; pkAdd().then(function(){ er.textContent = '✓ Empreinte / Face ID ajoutée.'; setTimeout(done, 900); }, function(e){ er.textContent = pkErr(e); }); }; n.onclick = done; }
    function changeDlg(cb){ var d = box('🔑 Changer le code du trousseau'), b = d.b;
      twice(b, 'Nouveau code PIN (4 à 8 chiffres)', function(code, er){ changeCode(code).then(function(){ d.o.remove(); toast('Code du trousseau changé.'); cb && cb(true); }, function(e){ er.textContent = e.message; }); });
      var row = el('div', { 'class': 'row' }, b), no = el('button', { type: 'button' }, row); no.textContent = 'Annuler'; no.onclick = function(){ d.o.remove(); cb && cb(false); }; }
    function note(slug, p){ if (!getMk() || !slug || !p) return Promise.resolve(); return readMap().then(function(m){ m = m || {}; if (m[slug] === p) return; m[slug] = p; return writeMap(m); }).catch(function(){}); }
    function keep(slug, p){ if (getMk()) return note(slug, p).then(function(){ toast('« ' + esc(slug) + ' » gardée dans le trousseau.'); });
      if (V()) ask(function(ok){ if (ok) note(slug, p).then(function(){ toast('« ' + esc(slug) + ' » gardée dans le trousseau.'); }); }, { why: 'Code du trousseau pour y garder « ' + slug + ' ».' });
      else createDlg(function(ok){ if (ok) note(slug, p).then(function(){ toast('« ' + esc(slug) + ' » gardée dans le trousseau.'); }); }); }
    function forget(slug){ return readMap().then(function(m){ if (m && m[slug] != null){ delete m[slug]; return writeMap(m); } }); }
    function lock(){ lockHere(); if (chan) chan.postMessage({ lock: 1 }); }
    function wipe(){ lock(); setV(null); try { localStorage.removeItem(FK); } catch(e){} }
    // ligne dans le panneau ☁
    function row(p){ var w = el('div', { 'class': 'cl-tk kc-row' }, p);
      function draw(){ w.innerHTML = ''; var v = V();
        function a(t, f, tt){ var x = el('a', { href: '#' }, w); x.textContent = t; if (tt) x.title = tt; x.onclick = function(e){ e.preventDefault(); f(); }; w.appendChild(document.createTextNode(' ')); return x; }
        if (!v){ el('span', null, w).textContent = '🔑 Trousseau : un code (ou l\'empreinte) pour ne plus retaper les mots de passe des soirées sur cet appareil · '; a('créer', function(){ createDlg(draw); }); return; }
        var n = v.n || 0, s = n + ' soirée' + (n > 1 ? 's' : '');
        if (!getMk()){ el('span', null, w).textContent = '🔒 Trousseau verrouillé (' + s + ') · '; a('ouvrir', function(){ ask(draw); }); a('supprimer', function(){ if (confirm('Supprimer le trousseau de cet appareil ?\nLes mots de passe des ' + s + ' seront à retaper (les soirées, elles, ne bougent pas).')){ wipe(); draw(); } }); return; }
        el('span', null, w).textContent = '🔓 Trousseau ouvert : ' + s + (v.wp ? ' · 👆 empreinte' : '') + ' · '; a('verrouiller', function(){ lock(); draw(); }, 'Le code sera redemandé (tous les onglets)');
        var g = a('gérer ▾', function(){ var L = w.querySelector('.kc-list'); if (L){ L.remove(); return; } L = el('div', { 'class': 'kc-list' }, w);
          readMap().then(function(m){ Object.keys(m || {}).sort().forEach(function(k){ var r = el('div', null, L); el('span', null, r).textContent = k + ' '; var x = el('a', { href: '#', title: 'Oublier ce mot de passe' }, r); x.textContent = '✕ oublier'; x.onclick = function(e){ e.preventDefault(); forget(k).then(draw); }; });
            if (!Object.keys(m || {}).length) el('div', null, L).textContent = 'Aucune soirée gardée pour l\'instant : ouvre ou enregistre une soirée, elle s\'ajoute toute seule.';
            var r2 = el('div', null, L), l1 = el('a', { href: '#' }, r2); l1.textContent = 'changer le code'; l1.onclick = function(e){ e.preventDefault(); changeDlg(draw); }; r2.appendChild(document.createTextNode(' · '));
            if (pkOk()){ var l2 = el('a', { href: '#' }, r2); l2.textContent = v.wp ? 'retirer l\'empreinte / Face ID' : '👆 ajouter l\'empreinte / Face ID';
              l2.onclick = function(e){ e.preventDefault(); if (v.wp){ pkDel(); draw(); return; } l2.textContent = '…'; pkAdd().then(draw, function(e2){ l2.textContent = pkErr(e2); }); }; r2.appendChild(document.createTextNode(' · ')); }
            var l3 = el('a', { href: '#' }, r2); l3.textContent = 'supprimer le trousseau'; l3.onclick = function(e){ e.preventDefault(); if (confirm('Supprimer le trousseau de cet appareil ?')){ wipe(); draw(); } }; }); });
        g.className = 'kc-g'; }
      draw(); return w; }
    return { pad: pad, ready: ready, on: function(){ return !!V(); }, open: function(){ return !!getMk(); }, ask: ask, createDlg: createDlg, note: note, keep: keep, forget: forget, lock: lock, wipe: wipe, row: row, pkAdd: pkAdd, unlockCode: unlockCode, create: create, pkOk: pkOk };
  })();
  // salle de chaque soirée enregistrée : étiquette en clair à côté du contenu chiffré (+ mémoire locale), pour filtrer la liste par salle
  function salleMap(){ try { return JSON.parse(lsx('cl-salle') || '{}') || {}; } catch(e){ return {}; } }
  function salleSet(slug, v){ if (!/^[a-z0-9-]{1,60}$/.test(slug) || (v !== 'Jack Jack' && v !== 'Toï Toï')) return; var m = salleMap(); if (m[slug] === v) return; m[slug] = v; lsx('cl-salle', JSON.stringify(m)); }
  // ── stockage régie sur la Freebox (freebox/regie_store.py) : prioritaire quand l'adresse et la clé sont réglées sur cet appareil ──
  function fbxU(){ return String(lsx('fbx-url') || window.FBX_URL || '').replace(/\/+$/, ''); }
  // plan simple (régie pas ouverte sur cet appareil) : la clé régie / le compte admin gardés ici sont ignorés (pas de soirées, fiches, direct) ;
  // un accès invité (lien) ou un compte tech continue de marcher
  function fbxOn(){ if (!(fbxU() && lsx('fbx-key'))) return false; if (VISITOR()){ var m = guestMe(); if (!m || m.role === 'admin' || m.role === 'regie') return false; } return true; }
  function fbx(path, opt){ opt = opt || {}; var h = { Authorization: 'Bearer ' + lsx('fbx-key') }; if (opt.body) h['Content-Type'] = 'application/json'; if (opt.etag) h['If-Match'] = opt.etag;
    return fetch(fbxU() + path, { method: opt.method || 'GET', headers: h, body: opt.body ? JSON.stringify(opt.body) : undefined, cache: 'no-store' })
      .then(function(r){ if (r.status === 404 && !opt.method) return null; if (opt.raw && r.ok) return r;
        return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error(r.status === 401 ? (j && j.expired ? 'accès invité expiré' : 'clé Freebox refusée') : r.status === 403 && j && j.error ? j.error : r.status === 409 ? 'conflit, réessaie' : (j && j.error) || ('Freebox : erreur ' + r.status)); return { j: j, etag: r.headers.get('ETag') }; }); }); }
  var _gfGH = getFile, _pfGH = putFile;
  getFile = function(slug){ if (!fbxOn()) return _gfGH(slug);
    return fbx('/soirees/' + slug).then(function(r){ return r ? { sha: 'fbx:' + (r.etag || ''), f: r.j, src: 'fbx' } : Promise.race([_gfGH(slug), new Promise(function(ok){ setTimeout(function(){ ok(null); }, 4000); })]).catch(function(){ return null; }); },   // pas sur la Freebox : éventuelle ancienne copie GitHub (sans bloquer si GitHub ne répond pas)
     
      function(e){ if (/clé/.test(e.message)) throw e; return _gfGH(slug); }); };   // Freebox injoignable : copie GitHub s'il y en a une
  putFile = function(slug, obj, sha, msg){ if (!fbxOn()) return _pfGH(slug, obj, sha, msg);
    return fbx('/soirees/' + slug, { method: 'PUT', body: obj, etag: sha && sha.indexOf('fbx:') === 0 ? (sha.slice(4) || undefined) : undefined }).then(function(r){
      if (lsx('fbx-gh') === '1' && lsx('gh-token')) _gfGH(slug).then(function(g){ return _pfGH(slug, obj, g && g.sha, msg); }).catch(function(){});   // copie de secours sur GitHub (option)
      return r; }); };
  /* ── accès invités (jeton temporaire donné par la régie via un QR code) ──
     #u=<jeton>&fx=<adresse Freebox> dans le lien : le jeton remplace la clé régie sur cet appareil, avec des droits limités
     (lumière / son : modifier, lire ou rien) jusqu'à son expiration. */
  function guestMe(){ try { return JSON.parse(lsx('fbx-me') || 'null'); } catch(e){ return null; } }
  function isGuest(){ var m = guestMe(); return !!(m && (m.role === 'guest' || m.role === 'tech')); }   // un compte « tech » a les mêmes limites qu'un invité, sans date de fin
  function gRight(part){ var m = guestMe(); return m && (m.role === 'guest' || m.role === 'tech') ? (m[part] || '-') : 'w'; }
  function partName(pt){ return pt === 'son' ? 'son' : 'lumière'; }
  function otherPage(){ var son = /\/son\.html$/.test(location.pathname); if (son) return location.pathname.replace(/son\.html$/, ''); return /toitoi\/?(index\.html)?$/.test(location.pathname) ? location.pathname.replace(/(index\.html)?$/, 'son.html') : null; }
  (function(){ var h = location.hash, u = /[#&]u=([A-Za-z0-9_-]{20,100})/.exec(h), fx = /[#&]fx=([^&]+)/.exec(h); if (!u) return;
    var url = ''; try { url = decodeURIComponent(fx ? fx[1] : ''); } catch(e){}
    history.replaceState(null, '', location.pathname + location.search + ('#' + h.slice(1).split('&').filter(function(x){ return !/^(u|fx)=/.test(x); }).join('&')).replace(/^#$/, ''));
    if (!/^https:\/\/[a-z0-9.-]+(:\d+)?(\/[A-Za-z0-9_\/-]*)?$/i.test(url)) return;
    lsx('fbx-url', url.replace(/\/+$/, '')); lsx('fbx-key', u[1]); lsx('fbx-me', JSON.stringify({ role: 'guest', name: 'Invité' }));
    if (window.REGIE_GRANT) REGIE_GRANT();
    // droits de l'invité d'abord, puis la page est rechargée avec la soirée (#s=…) : lecture seule ou non dès l'ouverture
    window.GUEST_PENDING = true; toast('👤 Connexion de l\'accès invité…', [], 0);
    fbx('/me').then(function(r){ if (!r || !r.j || !r.j.role) throw new Error('réponse vide'); lsx('fbx-me', JSON.stringify(r.j)); location.reload(); },
      function(e){ toast('🔒 Accès invité refusé : ' + esc(e.message || 'erreur') + '. Demande un nouveau QR code à la régie.', [], 0); lsx('fbx-key', null); lsx('fbx-me', null); }); })();
  function guestWipe(){ // invité expiré ou retiré : on efface ce que cet appareil a gardé de la soirée
    try { Object.keys(localStorage).forEach(function(k){ if (!/^(tour-done:|theme)/.test(k)) localStorage.removeItem(k); }); sessionStorage.clear(); } catch(e){} }
  if (isGuest() && gRight(PART) === 'r'){ window.RO_MODE = true; window.GUEST_RO = true; document.documentElement.classList.add('ro'); }
  if (fbxOn() && !window.GUEST_PENDING) fbx('/me').then(function(r){ var m = r && r.j; if (!m || !m.role) return; var old = lsx('fbx-me'); lsx('fbx-me', JSON.stringify(m));
      if ((m.role === 'guest' || m.role === 'tech') && old !== JSON.stringify(m)){ var o = {}; try { o = JSON.parse(old || '{}'); } catch(e){} if (o.lum !== m.lum || o.son !== m.son) location.reload(); } },
    function(e){ var gm = guestMe(); if (gm && gm.acct && /refusée/.test(e.message || '')){ lsx('fbx-key', null); lsx('fbx-me', null); toast('👤 Ta session de compte est terminée (compte retiré, bloqué ou code changé) : reconnecte-toi.', [{ t: 'Se connecter', go: true, f: function(){ ACCT.login(); } }], 0); return; }
      if (/expir|refusée/.test(e.message || '') && isGuest()){ guestWipe(); toast('🔒 Ton accès invité ' + (/expir/.test(e.message) ? 'a expiré' : 'a été retiré') + ' : la soirée a été effacée de cet appareil.', [], 0); setTimeout(function(){ location.replace(location.pathname); }, 4000); } });
  function guestBanner(){ var m = guestMe(); if (!m || (m.role !== 'guest' && m.role !== 'tech') || document.getElementById('guestBar')) return;
    var b = el('div', { id: 'guestBar', 'class': 'guest-bar', role: 'status' }), pa = $('.plot-area') || document.body.firstChild; (pa && pa.parentNode || document.body).insertBefore(b, pa || null);
    var r = gRight(PART), left = Math.max(0, Math.round((m.exp * 1000 - Date.now()) / 3600000));
    b.innerHTML = '<span>👤 <b>' + esc(m.name || 'Invité') + '</b> · partie ' + partName(PART) + ' : ' + (r === 'w' ? 'modification' : r === 'r' ? 'lecture seule' : 'pas d\'accès') + (m.acct ? ' · compte tech' : ' · accès encore ' + (left >= 24 ? Math.round(left / 24) + ' j' : left + ' h')) + '</span>';
    var op = otherPage(), o2 = PART === 'son' ? 'lum' : 'son'; if (op && gRight(o2) !== '-'){ var a = el('a', { href: op }, b); a.textContent = 'Partie ' + partName(o2) + ' →'; } }
  setTimeout(guestBanner, 300);
  /* ── comptes perso (serveur régie de la Freebox) : identifiant + code PIN au pavé → jeton de session gardé à la place de la clé régie.
     Rôles : admin (tout + comptes et historique), régie (soirées de ses salles, invités, fiches), tech (comme un invité, sans date de fin). */
  var ACCT = window.ACCT = (function(){
    var RN = { admin: 'admin', regie: 'régie', tech: 'tech' }, SN = { jj: 'Jack Jack', tt: 'Toï Toï' }, RTN = { w: 'modifie', r: 'lit', '-': '—' };
    function me(){ var m = guestMe(); return m && m.acct ? m : null; }
    function isAdmin(){ var m = guestMe(); return fbxOn() && !!m && m.role === 'admin'; }
    function call(path, method, body){ return fetch(fbxU() + path, { method: method || 'GET', headers: Object.assign({ Authorization: 'Bearer ' + (lsx('fbx-key') || '') }, body ? { 'Content-Type': 'application/json' } : {}), body: body ? JSON.stringify(body) : undefined, cache: 'no-store' })
      .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error((j && j.error) || ('erreur ' + r.status)); return j; }); }, function(){ throw new Error('serveur régie injoignable'); }); }
    function login(){ if (!fbxU()){ toast('Adresse du serveur régie inconnue sur cet appareil.'); return; } if (document.querySelector('.ac-ov')) return;
      var o = el('div', { 'class': 'cl-ov kc-ov ac-ov' }, document.body), b = el('div', { 'class': 'cl-box' }, o); el('b', null, b).textContent = '👤 Connexion à mon compte';
      var lg = el('input', { placeholder: 'identifiant', autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', 'class': 'ac-lg' }, b); try { lg.value = lsx('acct-last') || ''; } catch(e){}
      el('p', { 'class': 'kc-step' }, b).textContent = 'Code PIN';
      var busy = false, P = KC.pad(b, function(pin){ if (busy) return; if (!lg.value.trim()){ er.textContent = 'Identifiant ?'; lg.focus(); return; } if (pin.length < 4) return; busy = true; er.textContent = '…';
        fetch(fbxU() + '/login', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ login: lg.value.trim().toLowerCase(), pin: pin }), cache: 'no-store' })
          .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error(j.error || 'erreur ' + r.status); return j; }); }, function(){ throw new Error('serveur régie injoignable'); })
          .then(function(j){ lsx('fbx-url', fbxU()); lsx('fbx-key', j.token); lsx('fbx-me', JSON.stringify(j.me)); lsx('acct-last', j.me.login);
            var s = j.me.salles || []; try { localStorage.setItem('regie-ok', s.length === 1 && s[0] === 'tt' ? 'tt' : '1'); } catch(e){}
            o.remove(); toast('👤 Connecté : ' + esc(j.me.name) + ' (' + RN[j.me.role] + ')'); setTimeout(function(){ location.reload(); }, 700); },
            function(e){ busy = false; P.set(''); er.textContent = e.message; }); });
      lg.onkeydown = function(e){ e.stopPropagation(); if (e.key === 'Enter'){ e.preventDefault(); lg.blur(); } };
      var er = el('p', { 'class': 'kc-err' }, b), row = el('div', { 'class': 'row' }, b), no = el('button', { type: 'button' }, row); no.textContent = 'Annuler'; no.onclick = function(){ o.remove(); };
      el('p', { 'class': 'kc-tip' }, b).textContent = 'Ton compte est créé par l\'admin de la régie. Les soirées restent chiffrées : leur mot de passe (ou le trousseau) reste demandé.';
      setTimeout(function(){ (lg.value ? null : lg) && lg.focus(); }, 30); }
    function logout(go){ var k = lsx('fbx-key'); return fetch(fbxU() + '/logout', { method: 'POST', headers: { Authorization: 'Bearer ' + k } }).catch(function(){}).then(function(){ lsx('fbx-key', null); lsx('fbx-me', null); if (go !== false) location.reload(); }); }
    // ligne du panneau ☁
    function row(p){ var m = guestMe(), w = el('div', { 'class': 'cl-tk ac-row' }, p);
      function a(t, f){ var x = el('a', { href: '#' }, w); x.textContent = t; x.onclick = function(e){ e.preventDefault(); f(); }; w.appendChild(document.createTextNode(' ')); return x; }
      if (m && m.acct){ el('span', null, w).textContent = '👤 ' + (m.name || m.login) + ' (' + RN[m.role] + (m.role !== 'admin' ? ' · ' + (m.salles || []).map(function(k){ return SN[k]; }).join(' + ') : '') + ') · '; a('se déconnecter', function(){ logout(); }); }
      else if (!fbxOn()){ el('span', null, w).textContent = '👤 Compte perso : '; a('se connecter', login); }
      if (isAdmin()){ w.appendChild(document.createTextNode('· ')); a('👥 comptes et historique', admin); } }
    // fenêtre admin : comptes, invités, historique
    function admin(){ var o = el('div', { 'class': 'cl-ov ac-ov' }, document.body), b = el('div', { 'class': 'cl-box ac-box' }, o);
      var hd = el('div', { 'class': 'ac-hd' }, b); el('b', null, hd).textContent = '👥 Comptes et historique'; var cx = el('button', { type: 'button', title: 'Fermer' }, hd); cx.textContent = '✕'; cx.onclick = function(){ o.remove(); };
      var tabs = el('div', { 'class': 'ac-tabs' }, b), body = el('div', { 'class': 'ac-body' }, b), cur = 'acc';
      [['acc', 'Comptes'], ['inv', 'Invités'], ['log', 'Historique']].forEach(function(t){ var x = el('button', { type: 'button', 'data-t': t[0] }, tabs); x.textContent = t[1]; x.onclick = function(){ cur = t[0]; draw(); }; });
      o.onkeydown = function(e){ if (e.key === 'Escape') o.remove(); };
      function draw(){ [].forEach.call(tabs.children, function(x){ x.classList.toggle('on', x.dataset.t === cur); }); body.innerHTML = '…'; ({ acc: accTab, inv: invTab, log: logTab })[cur](); }
      function errOut(e){ body.innerHTML = ''; el('p', { 'class': 'kc-err' }, body).textContent = e.message; }
      function accTab(){ call('/accounts').then(function(L){ body.innerHTML = ''; var nb = el('button', { type: 'button', 'class': 'go' }, body); nb.textContent = '+ Nouveau compte'; nb.onclick = function(){ form(null); };
        var t = el('table', { 'class': 'ac-t' }, body); t.innerHTML = '<tr><th>Identifiant</th><th>Nom</th><th>Rôle</th><th>Salles</th><th>Lumière</th><th>Son</th><th>Dernière connexion</th><th></th></tr>';
        var mid = (guestMe() || {}).id;
        L.forEach(function(x){ var r = el('tr', null, t);
          [x.login, x.name, RN[x.role] + (x.locked ? ' 🔒 bloqué' : ''), (x.salles || []).map(function(k){ return SN[k]; }).join(' + '), x.role === 'tech' ? RTN[x.lum] : 'modifie', x.role === 'tech' ? RTN[x.son] : 'modifie', x.last ? new Date(x.last * 1000).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : 'jamais'].forEach(function(v){ el('td', null, r).textContent = v; });
          var td = el('td', { 'class': 'ac-act' }, r), e1 = el('button', { type: 'button' }, td); e1.textContent = 'Modifier'; e1.onclick = function(){ form(x); };
          if (x.id !== mid){ var d1 = el('button', { type: 'button', title: 'Supprimer le compte' }, td); d1.textContent = '✕'; d1.onclick = function(){ if (!confirm('Supprimer le compte « ' + x.login + ' » ?\nLa personne est déconnectée de tous ses appareils.')) return; call('/accounts/' + x.id, 'DELETE').then(draw, errOut); }; } });
        if (!L.length) el('p', { 'class': 'kc-tip' }, body).textContent = 'Aucun compte pour l\'instant. Crée le tien (rôle admin), puis ceux des régisseurs et des techs.'; }, errOut); }
      function form(x){ body.innerHTML = ''; var f = el('div', { 'class': 'ac-f' }, body); el('b', null, f).textContent = x ? 'Modifier « ' + x.login + ' »' : 'Nouveau compte';
        function fld(lab, inp){ var l = el('label', null, f); l.textContent = lab; l.appendChild(inp); return inp; }
        var lg = fld('Identifiant', el('input', { value: x ? x.login : '', placeholder: 'ex. marie', autocapitalize: 'none', spellcheck: 'false' })), nm = fld('Nom affiché', el('input', { value: x ? x.name : '', placeholder: 'ex. Marie (régie TT)' }));
        var rs = fld('Rôle', el('select')); [['regie', 'Régie : soirées de ses salles, lumière + son, invités, fiches'], ['tech', 'Tech : lumière / son selon les droits ci-dessous'], ['admin', 'Admin : tout, plus les comptes et l\'historique']].forEach(function(o2){ var op = el('option', { value: o2[0] }, rs); op.textContent = o2[1]; }); rs.value = x ? x.role : 'regie';
        var sw = el('div', { 'class': 'ac-sal' }, f); el('span', null, sw).textContent = 'Salles : '; var sc = {};
        Object.keys(SN).forEach(function(k){ var l = el('label', null, sw); sc[k] = el('input', { type: 'checkbox' }, l); sc[k].checked = !x || (x.salles || []).indexOf(k) >= 0; l.appendChild(document.createTextNode(' ' + SN[k])); });
        var rw = el('div', { 'class': 'ac-sal' }, f), rsel = {};
        ['lum', 'son'].forEach(function(k){ var l = el('label', null, rw); l.appendChild(document.createTextNode(k === 'lum' ? 'Lumière ' : 'Son ')); var s2 = rsel[k] = el('select', null, l); [['w', 'modifie'], ['r', 'lit'], ['-', 'rien']].forEach(function(o2){ var op = el('option', { value: o2[0] }, s2); op.textContent = o2[1]; }); s2.value = x ? x[k] : (k === 'lum' ? 'w' : 'r'); });
        function sync(){ rw.style.display = rs.value === 'tech' ? '' : 'none'; } rs.onchange = sync; sync();
        var pn = fld(x ? 'Nouveau code PIN (vide = inchangé ; ferme ses sessions)' : 'Code PIN (4 à 8 chiffres, à donner à la personne)', el('input', { type: 'text', inputmode: 'numeric', autocomplete: 'off', maxlength: '8', placeholder: '••••' }));
        var gen = el('a', { href: '#' }, f); gen.textContent = 'tirer un code au hasard'; gen.onclick = function(e){ e.preventDefault(); var a2 = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000; pn.value = String(a2).padStart(6, '0'); };
        var ul = null; if (x && x.locked){ var l2 = el('label', { 'class': 'cl-rm' }, f); ul = el('input', { type: 'checkbox' }, l2); ul.checked = true; l2.appendChild(document.createTextNode(' débloquer le compte (bloqué après 10 codes faux)')); }
        var er = el('p', { 'class': 'kc-err' }, f), row2 = el('div', { 'class': 'row' }, f), ok = el('button', { type: 'button', 'class': 'go' }, row2), no = el('button', { type: 'button' }, row2); ok.textContent = x ? 'Enregistrer' : 'Créer le compte'; no.textContent = 'Retour'; no.onclick = draw;
        ok.onclick = function(){ var sal = Object.keys(sc).filter(function(k){ return sc[k].checked; }); if (pn.value && !/^[0-9]{4,8}$/.test(pn.value)){ er.textContent = 'Code PIN : 4 à 8 chiffres.'; return; }
          ok.disabled = true; call('/accounts', 'POST', { id: x ? x.id : undefined, login: lg.value.trim().toLowerCase(), name: nm.value.trim(), role: rs.value, salles: sal, lum: rsel.lum.value, son: rsel.son.value, pin: pn.value || undefined, unlock: ul && ul.checked ? 1 : undefined })
            .then(function(a2){ toast((x ? 'Compte « ' : 'Compte créé : « ') + esc(a2.login) + ' »' + (pn.value ? ' · code PIN ' + esc(pn.value) + ' (à lui donner)' : ''), [], pn.value ? 15000 : 3500); draw(); }, function(e){ ok.disabled = false; er.textContent = e.message; }); };
        setTimeout(function(){ (x ? nm : lg).focus(); }, 30); }
      function invTab(){ call('/users').then(function(L){ body.innerHTML = ''; if (!L.length){ el('p', { 'class': 'kc-tip' }, body).textContent = 'Aucun accès invité en cours. Ils se créent soirée par soirée, depuis le panneau ☁.'; return; }
        var t = el('table', { 'class': 'ac-t' }, body); t.innerHTML = '<tr><th>Invité</th><th>Soirées</th><th>Lumière</th><th>Son</th><th>Fin</th><th></th></tr>';
        L.forEach(function(x){ var r = el('tr', null, t); [x.name, (x.soirees || []).join(', ').replace('*', 'toutes'), RTN[x.lum], RTN[x.son], new Date(x.exp * 1000).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })].forEach(function(v){ el('td', null, r).textContent = v; });
          var d1 = el('button', { type: 'button' }, el('td', { 'class': 'ac-act' }, r)); d1.textContent = 'Retirer'; d1.onclick = function(){ if (confirm('Retirer l\'accès de « ' + x.name + ' » ?')) call('/users/' + x.id, 'DELETE').then(draw, errOut); }; }); }, errOut); }
      function logTab(){ call('/log?n=400').then(function(L){ body.innerHTML = ''; var q = el('input', { placeholder: 'filtrer (nom, action, soirée, IP)…', 'class': 'ac-q' }, body), t = el('table', { 'class': 'ac-t' }, body);
        function fill(){ var v = q.value.toLowerCase(); t.innerHTML = '<tr><th>Quand</th><th>Qui</th><th>Quoi</th><th>Détail</th><th>IP</th></tr>';
          L.filter(function(e){ return !v || JSON.stringify(e).toLowerCase().indexOf(v) >= 0; }).slice(0, 300).forEach(function(e){ var r = el('tr', { 'class': /refus|bloqu|supprim|retir/.test(e.act) ? 'ac-warn' : '' }, t);
            var KL = { soiree: 'soirée ', partie: 'partie ', compte: '', role: 'rôle ', salles: '', nom: '', lum: 'lumière ', son: 'son ', id: 'n° ' }, VL = { lum: 'lumière', son: 'son', regie: 'régie', jj: 'Jack Jack', tt: 'Toï Toï', w: 'modifie', r: 'lit', '-': 'rien' };
            var det = Object.keys(e).filter(function(k){ return ['t', 'who', 'act', 'ip'].indexOf(k) < 0; }).map(function(k){ return (KL[k] != null ? KL[k] : k + ' ') + String(e[k]).split(',').map(function(v){ return VL[v] || v; }).join(' + '); }).join(' · ');
            [new Date(e.t * 1000).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'medium' }), e.who, e.act, det, e.ip].forEach(function(v){ el('td', null, r).textContent = v || ''; }); }); }
        q.oninput = fill; q.onkeydown = function(e){ e.stopPropagation(); }; fill(); if (!L.length) el('p', { 'class': 'kc-tip' }, body).textContent = 'Rien pour l\'instant.'; }, errOut); }
      draw(); }
    return { me: me, login: login, logout: logout, row: row, admin: admin, isAdmin: isAdmin };
  })();
  // fenêtre mot de passe
  function askPw(title, cb, remember){ var o = el('div', { 'class': 'cl-ov' }, document.body), b = el('div', { 'class': 'cl-box' }, o);
    el('b', null, b).textContent = title; var i = el('input', { type: 'password', placeholder: 'mot de passe de la soirée', autocomplete: 'current-password' }, b);
    var rl = el('label', { 'class': 'cl-rm' }, b), rc = el('input', { type: 'checkbox' }, rl); rl.appendChild(document.createTextNode(KC.on() ? ' la garder dans le trousseau (code demandé)' : ' la garder dans un trousseau (un code pour toutes les soirées)')); if (!remember) rl.style.display = 'none'; else if (remember === 2) rc.checked = true;
    var row = el('div', { 'class': 'row' }, b), ok = el('button', { type: 'button', 'class': 'go' }, row), no = el('button', { type: 'button' }, row); ok.textContent = 'Ouvrir'; no.textContent = 'Annuler';
    function done(v){ o.remove(); cb(v, rc.checked); } ok.onclick = function(){ if (i.value) done(i.value); }; no.onclick = function(){ done(null); }; i.onkeydown = function(e){ if (e.key === 'Enter' && i.value) done(i.value); }; setTimeout(function(){ i.focus(); }, 30); }
  // ouvrir une soirée : #s=nom (et éventuellement &k=motdepasse)
  // copie locale (chiffrée) de la dernière version connue de chaque soirée : sert hors ligne et entre les pages lumière / son
  function locGet(slug){ try { return JSON.parse(lsx('cloud-loc:' + slug) || 'null'); } catch(e){ return null; } }
  function locPut(slug, f){ try { if (f && ((f.enc && f.data) || (f.v === 2 && f.parts))) localStorage.setItem('cloud-loc:' + slug, JSON.stringify(f)); } catch(e){} }
  // ouvrir un document de soirée chiffré (cloud ou fichier) : mot de passe connu de l'onglet → pas de question
  function openDoc(slug, f, kpw){
    function tryPw(pw, rem){ if (!pw) return; docOpen(f, pw).then(function(d){ if (window.REGIE_GRANT) REGIE_GRANT();
        if (isGuest() && gRight(PART) === '-'){ pwSet(slug, pw); lsx(CSK, slug); var op = otherPage(); toast('Ton accès invité ne comprend pas la partie ' + partName(PART) + '.', op ? [{ t: 'Ouvrir la partie ' + partName(PART === 'son' ? 'lum' : 'son'), go: true, f: function(){ location.href = op + '#s=' + slug; } }] : [], 0); return; } pwSet(slug, pw); lsx(CSK, slug); locPut(slug, f); if (d.salle) salleSet(slug, d.salle);
        var conv = f.v !== 2 && fbxOn() && !isGuest() ? getFile(slug).then(function(r){ if (r && r.src === 'fbx' && r.f && r.f.v !== 2) var v2c = null; return docOpen(r.f, pw).then(function(dd){ return toV2(dd, pw); }).then(function(v2){ v2c = v2; return putFile(slug, v2, r.sha, 'Soirée ' + slug + ' (format 2)'); }).then(function(){ locPut(slug, v2c); }); }).catch(function(){}) : Promise.resolve();   // ancienne soirée sur la Freebox : convertie pour les accès invités (avant de recharger la page)
        lsx('cloud-st:' + slug + ':' + PART, (d.stamp && d.stamp[PART]) || ''); if (d.parts && d.parts[PART]) lsx('live-base:' + slug + ':' + PART, JSON.stringify(d.parts[PART])); else lsx('live-base:' + slug + ':' + PART, null);
        var part = d.parts && d.parts[PART]; if (!part){ try { sessionStorage.removeItem('so-want'); } catch(e){} if (window.LIVE && fbxOn()){ LIVE.start(); toast('Cette soirée n\'a pas encore de partie ' + partName(PART) + ' : ce que tu prépares ici y sera enregistré tout seul.', [], 6000); return; } toast('Cette soirée n\'a pas encore de partie ' + (PART === 'son' ? 'son' : 'lumière') + '. Ouvre-la depuis l\'autre page, ou prépare-la ici puis « ☁ Enregistrer ».', [], 9000); return; }
        return conv.then(function(){ return encode(part); }).then(function(c){ history.replaceState(null, '', location.pathname + location.search + '#impl=' + c); RX_AUTO = true; receive(); }); },
      function(){ askPw('Mot de passe incorrect pour « ' + slug + ' »', typed, rem ? 2 : 1); }); }
    function typed(pw, rem){ if (pw && rem) KC_WANT[slug] = 1; else delete KC_WANT[slug]; tryPw(pw, rem); }
    KC.ready.then(function(){ var known = kpw || pwFor(slug); if (known){ tryPw(known, false); return; }
      if (KC.on() && !KC.open()) KC.ask(function(ok){ var p = pwFor(slug); if (p) tryPw(p, false); else askPw('Soirée « ' + slug + ' »' + (ok ? ' (pas dans le trousseau)' : ''), typed, ok ? 2 : 1); }, { why: 'Soirée « ' + slug + ' » : ouvre le trousseau, ou tape le mot de passe de la soirée.', alt: 'Taper le mot de passe de la soirée' });
      else askPw('Soirée « ' + slug + ' »', typed, KC.open() ? 2 : 1); }); }
  function cloudOpen(){
    if (window.GUEST_PENDING) return;
    var m = /[#&]s=([a-z0-9-]+)/.exec(location.hash); if (!m) return; var slug = m[1], k = /[#&]k=([^&]+)/.exec(location.hash);
    history.replaceState(null, '', location.pathname + location.search);
    toast('☁ Chargement de « ' + slug + ' »…', [], 4000);
    getFile(slug).then(function(r){ if (!r){ var lc = locGet(slug); if (lc) return lc; throw new Error('soirée introuvable'); } return r.f; },
      function(e){ var lc = locGet(slug); if (lc){ toast('Hors ligne : copie locale de « ' + esc(slug) + ' ».', [], 5000); return lc; } throw e; })
      .then(function(f){ openDoc(slug, f, k && decodeURIComponent(k[1])); })
      .catch(function(e){ toast('☁ ' + esc(e.message || 'Erreur'), [], 7000); });
  }
  // fichier de soirée : même format que le cloud (chiffré), pour une sauvegarde sur l'appareil, une clé USB…
  function fileSave(slug, pass, st){
    var part = packShare(shareData()), base = locGet(slug);
    (base ? Promise.resolve(base) : getFile(slug).then(function(r){ return r && r.f; }, function(){ return null; }))
      .then(function(f){ return f ? docOpen(f, pass).catch(function(){ throw new Error('« ' + slug + ' » existe déjà avec un autre mot de passe.'); }) : { salle: SHORT, parts: {} }; })
      .then(function(d){ d.parts = d.parts || {}; d.parts[PART] = part; d.salle = SHORT; d.at = new Date().toISOString(); d.stamp = d.stamp || {}; d.stamp[PART] = Math.random().toString(36).slice(2, 10);
        return seal(d, pass).then(function(f2){ f2.salle = SHORT; locPut(slug, f2); pwSet(slug, pass); lsx(CSK, slug); lsx('cloud-st:' + slug + ':' + PART, d.stamp[PART]);
          var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(f2)], { type: 'application/json' })); a.download = slug + '.soiree.json'; document.body.appendChild(a); a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(a.href); }, 4000);
          if (st) st.textContent = '💾 Fichier « ' + slug + '.soiree.json » téléchargé (chiffré, partie ' + (PART === 'son' ? 'son' : 'lumière') + (Object.keys(d.parts).length > 1 ? ' + l\'autre partie' : '') + ').'; }); })
      .catch(function(e){ if (st) st.textContent = '✕ ' + (e.message || 'Erreur'); }); }
  function fileOpen(file){ file.text().then(function(t){ var f = JSON.parse(t); if (!f || !f.enc || !f.data || !f.iv || !f.salt) throw new Error('ce n\'est pas un fichier de soirée');
      var slug = slugify(String(file.name || 'soiree').replace(/\.soiree\.json$|\.json$/i, '')) || 'soiree'; openDoc(slug, f); })
    .catch(function(e){ toast('📂 ' + esc(e.message || 'Fichier illisible'), [], 6000); }); }
  window.SOIREE_FILE = { save: fileSave, open: fileOpen };
  /* enregistrement ☁ de la partie de cette page dans la soirée (chiffrée) ; refuse si la partie a été modifiée ailleurs (sauf force) */
  function cloudPut(slug, pass, force){
    var part = packShare(shareData()), r0 = null;
    return getFile(slug).then(function(r){ r0 = r; if (!r) return { salle: SHORT, parts: {} };
        return docOpen(r.f, pass).catch(function(){ throw new Error('« ' + slug + ' » existe déjà avec un autre mot de passe.'); }); })
      .then(function(d){ var mine = lsx('cloud-st:' + slug + ':' + PART), theirs = d.stamp && d.stamp[PART];
        // modifiée ailleurs depuis que je l'ai ouverte (ou enregistrée) ici
        if (!force && theirs && theirs !== mine){ var e = new Error('changed'); e.at = d.at; e.by = d.by && d.by[PART]; throw e; }
        salleSet(slug, SHORT); var me = guestMe();
        return docWrite(slug, r0, d, pass, part, me && me.role === 'guest' ? me.name : 'Régie', theirs, 'Soirée ' + slug + ' (' + (PART === 'son' ? 'son' : 'lumière') + ')'); })
      .then(function(w){ lsx('cloud-st:' + slug + ':' + PART, w.st); pwSet(slug, pass); lsx(CSK, slug); lsx('live-base:' + slug + ':' + PART, JSON.stringify(part)); if (window.LIVE && fbxOn()) setTimeout(LIVE.start, 0); return slug; }); }
  // Ctrl+F : enregistre tout de suite la soirée ouverte (nom et mot de passe déjà connus dans cet onglet), sinon ouvre le panneau ☁
  function quickSave(){ var slug = lsx(CSK), pass = slug && pwFor(slug), nm = PART === 'son' ? 'son' : 'lumière';
    if (isGuest() && gRight(PART) !== 'w'){ toast('Accès invité en lecture seule pour la partie ' + nm + '.', [], 3500); return; }
    if (window.LIVE && LIVE.state().on && !LIVE.state().ro){ var sl = LIVE.state().slug || slug, t0 = Date.now(); LIVE.save(); toast('☁ Enregistrement de « ' + esc(sl) + ' »…', [], 0);   // soirée en direct : la fusion s'en charge, on attend la fin pour confirmer
      (function wt(){ setTimeout(function(){ var S = LIVE.state(); if (S.saving || S.dirtyAt && !S.err){ if (Date.now() - t0 < 12000) return wt(); toast('☁ « ' + esc(sl) + ' » : enregistrement toujours en cours, il se finira tout seul.', [], 4000); return; }
        if (S.err) toast('☁ ✕ ' + esc(S.err), [], 6000); else toast('☁ « ' + esc(sl) + ' » enregistrée (partie ' + nm + ')', [], 2500); }, 300); })(); return; }
    if (!slug || !pass || (!fbxOn() && !lsx('gh-token'))){ if (!$('.cl-pan:not(.fx-pan)')) cloudPanel(); var b = $('.cl-pan .go'); if (b) b.focus();
      toast('Ctrl+F : choisis le nom et le mot de passe de la soirée, puis « ☁ Enregistrer » (ensuite Ctrl+F enregistre directement).', [], 6000); return; }
    if (quickSave.busy) return; quickSave.busy = true; toast('☁ Enregistrement de « ' + esc(slug) + ' »…', [], 0);
    cloudPut(slug, pass, false).then(function(){ toast('☁ « ' + esc(slug) + ' » enregistrée (partie ' + nm + ')', [], 2500); },
      function(e){ if (e.message === 'changed') toast('⚠ « ' + esc(slug) + ' » a été modifiée ailleurs' + (e.at ? ' (' + new Date(e.at).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' }) + ')' : '') + ' depuis son ouverture ici.', [
          { t: 'Recharger la version en ligne', go: true, f: function(){ location.hash = 's=' + slug; } }, { t: 'Écraser quand même', f: function(){ cloudPut(slug, pass, true).then(function(){ toast('☁ « ' + esc(slug) + ' » enregistrée (partie ' + nm + ')', [], 2500); }, function(e2){ toast('☁ ✕ ' + esc(e2.message || 'Échec'), [], 6000); }); } }], 0);
        else toast('☁ ✕ ' + esc(e.message || 'Échec'), [], 6000); }).then(function(){ quickSave.busy = false; }); }
  document.addEventListener('keydown', function(ev){ if (ev.ctrlKey && !ev.altKey && !ev.metaKey && !ev.shiftKey && (ev.key || '').toLowerCase() === 'f'){ ev.preventDefault(); ev.stopPropagation(); quickSave(); } }, true);
  // panneau : enregistrer / ouvrir
  function cloudPanel(){
    var old = $('.cl-pan:not(.fx-pan)'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'cl-pan lib-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    var so = soLoad(), dflt = lsx(CSK) || slugify((($('#plDate') || {}).value || new Date().toISOString().slice(0, 10)) + ' ' + (so ? so.groups.map(function(g){ return g.name; }).slice(0, 3).join(' ') : (($('#plGroup') || {}).value || 'soiree')));
    var h = el('div', { 'class': 'row' }, p); el('b', null, h).textContent = fbxOn() ? '☁ Soirées sur ta Freebox (chiffrées)' : '☁ Soirées sur GitHub (chiffrées)';
    var f = el('div', { 'class': 'cl-f' }, p);
    el('label', null, f).textContent = 'Nom de la soirée (visible dans le lien)'; var sn = el('input', { value: dflt, placeholder: '2026-12-04-oktobeourfest', autocomplete: 'username', name: 'soiree' }, f);   // « identifiant » du mot de passe : le navigateur l'associe à ce champ, pas au nom du groupe
    el('label', null, f).textContent = 'Mot de passe (chiffre toute la soirée : contacts, notes, setlists)'; var pw = el('input', { type: 'password', autocomplete: 'new-password', value: pwFor(dflt) || '' }, f);
    var rl = el('label', { 'class': 'cl-rm' }, f), rc = el('input', { type: 'checkbox' }, rl); rl.appendChild(document.createTextNode(' mémoriser le mot de passe sur cet appareil')); rl.style.display = 'none';
    sn.oninput = function(){ var v = slugify(sn.value); if (pwFor(v)) pw.value = pwFor(v); };
    var fw = el('div', { 'class': 'cl-tk' }, f);
    KC.row(f); ACCT.row(f);
    // réglages (Freebox, clé, GitHub) : réservés aux admins ; un compte régie ou tech voit seulement la connexion
    var NADM = (function(){ var m = guestMe(); return !!(m && m.acct && m.role !== 'admin'); })();
    function fbDraw(){ fw.innerHTML = '';
      if (fbxOn()){ var s1 = el('span', null, fw); s1.textContent = '🏠 Freebox : ' + fbxU().replace(/^https:\/\//, '') + ' · ';
        var te = el('a', { href: '#' }, fw); te.textContent = 'tester'; te.onclick = function(e){ e.preventDefault(); te.textContent = '…'; fbx('/soirees').then(function(r){ te.textContent = '✓ connectée (' + ((r && r.j) || []).length + ' soirée(s))'; }, function(e2){ te.textContent = '✕ ' + e2.message; }); };
        if (NADM) return;
        fw.appendChild(document.createTextNode(' · ')); var rx = el('a', { href: '#' }, fw); rx.textContent = 'retirer de cet appareil'; rx.onclick = function(e){ e.preventDefault(); lsx('fbx-key', null); lsx('fbx-url', null); fbDraw(); };
        var gl = el('label', { 'class': 'cl-rm' }, fw), gc = el('input', { type: 'checkbox' }, gl); gl.appendChild(document.createTextNode(' copie de secours chiffrée sur GitHub (dépôt public)')); gc.checked = lsx('fbx-gh') === '1'; gc.onchange = function(){ lsx('fbx-gh', gc.checked ? '1' : null); };
        return; }
      el('span', null, fw).textContent = '🏠 Stockage sur ta Freebox (réservé à toi) : adresse et clé régie du serveur (voir freebox/README.md).';
      var ui = el('input', { placeholder: 'https://…freeboxos.fr', value: fbxU() }, fw), ki = el('input', { type: 'password', placeholder: 'clé régie', autocomplete: 'off' }, fw), kb = el('button', { type: 'button' }, fw); kb.textContent = 'Connecter';
      kb.onclick = function(){ var u = ui.value.trim().replace(/\/+$/, ''); if (!/^https:\/\//.test(u) && !/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(u)){ ui.focus(); return; } if (!ki.value.trim()){ ki.focus(); return; }
        lsx('fbx-url', u); lsx('fbx-key', ki.value.trim()); kb.textContent = '…';
        var kl = ki.value.trim().length; fbx('/soirees').then(function(){ fbDraw(); list(); }, function(e2){ lsx('fbx-key', null); kb.textContent = 'Connecter'; el('div', { style: 'color:#C62828' }, fw).textContent = '✕ ' + (e2.message === 'Failed to fetch' ? 'serveur injoignable' : e2.message + (/refusée/.test(e2.message) ? ' (' + kl + ' caractères saisis : vérifie majuscules, 0/O, l/1 ; le plus sûr est de la copier-coller)' : '')); }); }; }
    fbDraw();
    var tk = lsx('gh-token'), tkw = el('div', { 'class': 'cl-tk' }, f); if (NADM) tkw.style.display = 'none';
    function tkDraw(){ tkw.innerHTML = ''; if (lsx('gh-token')){ var s = el('span', null, tkw); s.textContent = '🔑 Jeton GitHub enregistré sur cet appareil · '; var x = el('a', { href: '#' }, tkw); x.textContent = 'retirer'; x.onclick = function(e){ e.preventDefault(); lsx('gh-token', null); tkDraw(); }; return; }
      tkw.innerHTML = '<span>Pour enregistrer, il faut un jeton GitHub (une fois par appareil) : <a href="https://github.com/settings/personal-access-tokens/new" target="_blank" rel="noopener">créer un jeton</a> → « Only select repositories » : ' + esc(GH.split('/')[1]) + ' → Permissions : <b>Contents : Read and write</b> → Generate, puis colle-le ici.</span>';
      var ti = el('input', { type: 'password', placeholder: 'github_pat_…', autocomplete: 'off' }, tkw), tb = el('button', { type: 'button' }, tkw); tb.textContent = 'Garder le jeton'; tb.onclick = function(){ if (ti.value.trim()){ lsx('gh-token', ti.value.trim()); tkDraw(); } }; }
    tkDraw();
    var row = el('div', { 'class': 'row' }, f), sv = el('button', { type: 'button', 'class': 'go' }, row); sv.textContent = '☁ Enregistrer cette soirée';
    var fs1 = el('button', { type: 'button', title: 'Télécharger la soirée dans un fichier chiffré (même mot de passe), à garder sur l\'appareil ou une clé USB' }, row); fs1.textContent = '💾 Fichier';
    var fo1 = el('button', { type: 'button', title: 'Ouvrir un fichier de soirée (.soiree.json)' }, row); fo1.textContent = '📂 Ouvrir un fichier';
    var fi1 = el('input', { type: 'file', accept: '.json,application/json', style: 'display:none' }, row); fo1.onclick = function(){ fi1.click(); }; fi1.onchange = function(){ if (fi1.files[0]){ p.remove(); fileOpen(fi1.files[0]); } fi1.value = ''; };
    var st = el('div', { 'class': 'cl-st' }, p);
    fs1.onclick = function(){ var slug = slugify(sn.value), pass = pw.value; if (!slug){ sn.focus(); return; } if (pass.length < 12){ st.textContent = 'Mot de passe : au moins 12 caractères (ou une phrase de passe).'; pw.focus(); return; } st.textContent = 'Chiffrement…'; fileSave(slug, pass, st); };
    var force = false;
    sv.onclick = function(){ var slug = slugify(sn.value), pass = pw.value; if (!slug){ sn.focus(); return; } if (pass.length < 12){ st.textContent = 'Mot de passe : au moins 12 caractères (ou une phrase de passe).'; pw.focus(); return; } if (!lsx('gh-token') && !fbxOn()){ st.textContent = 'Règle d\'abord la Freebox ou ajoute un jeton GitHub.'; return; }
      sv.disabled = true; st.textContent = 'Chiffrement et envoi…';
      cloudPut(slug, pass, force).then(function(){ force = false;
          var base = location.origin + location.pathname, u = base + '#s=' + slug;
          st.innerHTML = '✓ Enregistrée (partie ' + (PART === 'son' ? 'son' : 'lumière') + '). Lien court, le mot de passe sera demandé :';
          var li = el('input', { readonly: '', value: u, 'class': 'cl-l' }, st); li.onfocus = function(){ li.select(); };
          var r2 = el('div', { 'class': 'row' }, st), cp = el('button', { type: 'button' }, r2); cp.textContent = 'Copier'; cp.onclick = function(){ (navigator.clipboard ? navigator.clipboard.writeText(li.value) : Promise.reject()).then(function(){ cp.textContent = 'Copié ✓'; }, function(){ li.select(); }); };
          var qb = el('button', { type: 'button' }, r2); qb.textContent = '▦ QR'; qb.onclick = function(){ loadQR().then(function(){ var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o); el('div', { 'class': 'qr-img' }, bx, qrSvg(li.value)); el('p', null, bx).textContent = slug; var c2 = el('button', { type: 'button' }, bx); c2.textContent = 'Fermer'; c2.onclick = function(){ o.remove(); }; o.onclick = function(e){ if (e.target === o) o.remove(); }; }); };
          var wk = el('label', { 'class': 'cl-rm' }, r2), wc = el('input', { type: 'checkbox' }, wk); wk.appendChild(document.createTextNode(' inclure le mot de passe dans le lien (pour une personne de confiance)'));
          wc.onchange = function(){ li.value = u + (wc.checked ? '&k=' + encodeURIComponent(pass) : ''); cp.textContent = 'Copier'; };
          list(); })
        .catch(function(e){
          if (e.message === 'changed'){ st.innerHTML = '';
            el('div', { style: 'color:#a0520a;font-weight:600' }, st).textContent = '⚠ Cette soirée a été modifiée ailleurs' + (e.at ? ' (le ' + new Date(e.at).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + ')' : '') + ' depuis que tu l\'as ouverte ici. Enregistrer maintenant remplacerait ces modifications.';
            var r3 = el('div', { 'class': 'row' }, st), rl = el('button', { type: 'button', 'class': 'go' }, r3); rl.textContent = 'Recharger la version en ligne';
            rl.onclick = function(){ var pp = st.closest('.pop'); if (pp) pp.remove(); location.hash = 's=' + slug; };
            var ov = el('button', { type: 'button' }, r3); ov.textContent = 'Écraser quand même'; ov.onclick = function(){ force = true; sv.click(); };
            return; }
          st.textContent = '✕ ' + (e.message || 'Échec'); })
        .then(function(){ sv.disabled = false; }); };
    el('h3', null, p).textContent = 'Soirées enregistrées';
    var lw = el('div', { 'class': 'lib-ls' }, p);
    var FIL = SHORT;   // filtre de la liste : salle de cette page, l'autre salle, ou non classées
    function list(){ lw.textContent = '…'; var src = {};
      Promise.all([fbxOn() ? fbx('/soirees').then(function(r){ return (r && r.j) || []; }, function(){ return []; }) : [], api(GHDIR).catch(function(){ return null; })]).then(function(rs){
        (rs[0] || []).forEach(function(x){ src[x.name] = '🏠'; }); ((rs[1] || [])).filter(function(x){ return /\.json$/.test(x.name); }).forEach(function(x){ var n = x.name.replace(/\.json$/, ''); src[n] = src[n] ? '🏠 + GitHub' : 'GitHub'; });
        var fs = Object.keys(src).filter(function(n){ return /^[a-z0-9-]{1,60}$/.test(n); }).sort().reverse();
        if (!fs.length){ lw.textContent = 'Aucune pour l\'instant.'; return; }
        var M = salleMap(), todo = fs.filter(function(n){ return !M[n]; });
        draw(fs);
        // salle inconnue sur cet appareil : on lit l'étiquette du fichier (ou on déchiffre si le mot de passe est connu)
        todo.reduce(function(pr, n){ return pr.then(function(){ return getFile(n).then(function(r){ if (!r || !r.f) return; if (r.f.salle) return salleSet(n, String(r.f.salle));
          var pw = pwFor(n); if (pw) return docOpen(r.f, pw).then(function(d){ if (d && d.salle) salleSet(n, d.salle); }, function(){}); }, function(){}); }); }, Promise.resolve()).then(function(){ if (todo.length) draw(fs); });
        function draw(fs){ lw.innerHTML = ''; var M2 = salleMap(), other = SHORT === 'Jack Jack' ? 'Toï Toï' : 'Jack Jack';
          var grp = { }; grp[SHORT] = []; grp[other] = []; grp['?'] = [];
          fs.forEach(function(n){ (grp[M2[n]] || grp['?']).push(n); });
          var tabs = el('div', { 'class': 'row cl-fil', role: 'group', 'aria-label': 'Filtrer par salle' }, lw);
          [[SHORT, SHORT], ['?', 'Non classées']].forEach(function(t){ if (t[0] !== SHORT && (!grp[t[0]].length || TT_ONLY())) return; var b = el('button', { type: 'button', 'aria-pressed': FIL === t[0] ? 'true' : 'false', 'class': FIL === t[0] ? 'go' : '' }, tabs); b.textContent = t[1] + ' (' + grp[t[0]].length + ')'; b.onclick = function(){ FIL = t[0]; draw(fs); }; });
          var L = grp[FIL] || []; if (!L.length){ el('div', { style: 'padding:6px 0;color:var(--ink-light)' }, lw).textContent = FIL === '?' ? 'Aucune soirée non classée.' : 'Aucune soirée enregistrée pour ' + FIL + '.'; return; }
          L.forEach(function(sl){ var r = el('div', { 'class': 'lib-r' }, lw); el('span', { 'class': 'n' }, r).innerHTML = '<b>' + esc(sl) + '</b> <small>' + esc(src[sl] || '') + '</small>' + (sl === lsx(CSK) ? ' <i>(en cours)</i>' : '');
            var o2 = el('button', { type: 'button' }, r); o2.textContent = 'Ouvrir'; o2.onclick = function(){ location.hash = 's=' + sl; cloudOpen(); p.remove(); };
            if (FIL === SHORT){ var u2 = el('button', { type: 'button' }, r); u2.textContent = 'Reprendre ce nom'; u2.title = 'Enregistrer la soirée affichée sous ce nom'; u2.onclick = function(){ sn.value = sl; sn.oninput(); }; }
            // supprimer : Freebox (mise de côté par le serveur) et / ou copie GitHub (jeton nécessaire)
            var where = src[sl] || '', onF = /🏠/.test(where), onG = /GitHub/.test(where);
            [[onF, '🏠', 'de la Freebox'], [onG, 'GitHub', 'de GitHub']].forEach(function(w){ if (!w[0]) return; var d2 = el('button', { type: 'button', title: 'Supprimer « ' + sl + ' » ' + w[2] }, r); d2.textContent = '✕' + (onF && onG ? ' ' + w[1] : '');
              d2.onclick = function(){ if (!confirm('Supprimer la soirée « ' + sl + ' » ' + w[2] + ' ?' + (onF && onG ? '\nL\'autre copie est gardée.' : '\nC\'est la seule copie.'))) return; d2.disabled = true;
                var job = w[1] === '🏠' ? fbx('/soirees/' + sl, { method: 'DELETE' })
                  : (lsx('gh-token') ? _gfGH(sl).then(function(g){ if (!g) return; return api(GHDIR + '/' + sl + '.json', { method: 'DELETE', body: { message: 'Soirée ' + sl + ' : supprimée', sha: g.sha, branch: GHB } }); }) : Promise.reject(new Error('jeton GitHub nécessaire (plus bas)')));
                job.then(function(){ if (!(onF && onG) && lsx(CSK) === sl) lsx(CSK, null); toast('Soirée « ' + esc(sl) + ' » supprimée ' + esc(w[2]) + '.', [], 4000); list(); },
                  function(e){ d2.disabled = false; toast('✕ ' + esc(e.message || 'Suppression impossible'), [], 6000); }); }; });
            if (FIL === '?'){ var c2 = el('button', { type: 'button', title: 'Ancienne soirée sans étiquette : la ranger dans cette salle (sur cet appareil ; elle sera étiquetée au prochain enregistrement)' }, r); c2.textContent = '→ ' + SHORT; c2.onclick = function(){ salleSet(sl, SHORT); draw(fs); }; } }); } })
      .catch(function(e){ lw.textContent = 'Liste indisponible (' + (e.message || 'réseau') + ').'; }); }
    list();
    if (fbxOn() && !isGuest()) guestAdmin(p, function(){ return slugify(sn.value); }, function(){ return pw.value; });
  }
  // ── panneau régie : créer / retirer des accès invités ──
  function pagePath(pt){ return pt === PART ? location.pathname : otherPage(); }
  function hhmm(t){ return new Date(t * 1000).toLocaleString('fr-FR', { weekday: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }); }
  function qrBox(url, cap, warn){ loadQR().then(function(){ var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o);
      el('div', { 'class': 'qr-img' }, bx, qrSvg(url)); el('p', null, bx).textContent = cap;
      if (warn !== '') el('p', { style: 'color:#a0520a' }, bx).textContent = warn || 'Ce QR donne accès à la soirée : ne le montre qu\'à la bonne personne.';
      var cp = el('button', { type: 'button', 'class': 'go' }, bx); cp.textContent = 'Copier le lien'; cp.onclick = function(){ (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function(){ cp.textContent = 'Copié ✓'; }, function(){ prompt('Lien', url); }); };
      var cl = el('button', { type: 'button' }, bx); cl.textContent = 'Fermer'; cl.onclick = function(){ o.remove(); }; o.onclick = function(ev){ if (ev.target === o) o.remove(); }; }); }
  function guestAdmin(p, gs, gp){
    el('h3', null, p).textContent = '👥 Accès invités (temporaires)';
    var f = el('div', { 'class': 'cl-f gu-f' }, p);
    el('label', null, f).textContent = 'Nom de l\'invité (il le verra)'; var nm = el('input', { placeholder: 'Ingé son du groupe, plateau…', maxlength: '60' }, f);
    var row = el('div', { 'class': 'gu-r' }, f);
    function sel(lbl, opts, v){ var w = el('label', null, row); w.appendChild(document.createTextNode(lbl + ' ')); var x = el('select', null, w); opts.forEach(function(o){ el('option', { value: o[0] }, x).textContent = o[1]; }); x.value = v; return x; }
    var RT = [['w', 'modifier'], ['r', 'lire'], ['-', 'aucun']];
    var du = sel('Durée', [['6', '6 h'], ['14', 'ce soir (14 h)'], ['24', '24 h'], ['72', '3 jours'], ['168', '7 jours']], '14');
    var rl = sel('Lumière', RT, PART === 'lum' ? 'w' : 'r'), rs = sel('Son', RT, PART === 'son' ? 'w' : (otherPage() ? 'r' : '-'));
    var kl = el('label', { 'class': 'cl-rm' }, f), kc = el('input', { type: 'checkbox' }, kl); kc.checked = true; kl.appendChild(document.createTextNode(' mettre le mot de passe de la soirée dans le QR (sinon l\'invité devra le taper)'));
    var go = el('button', { type: 'button', 'class': 'go' }, f); go.textContent = '➕ Créer l\'accès et son QR code';
    var out = el('div', { 'class': 'cl-st' }, f), lw = el('div', { 'class': 'lib-ls gu-ls' }, p);
    go.onclick = function(){ var slug = gs(), pass = gp();
      if (!slug){ out.textContent = 'Indique d\'abord le nom de la soirée (en haut).'; return; }
      if (kc.checked && pass.length < 12){ out.textContent = 'Tape le mot de passe de la soirée en haut (ou décoche la case).'; return; }
      if (rl.value === '-' && rs.value === '-'){ out.textContent = 'Donne au moins un droit (lumière ou son).'; return; }
      var page = pagePath(rl.value !== '-' ? 'lum' : 'son'); if (!page){ out.textContent = 'Pas de page son pour cette salle.'; return; }
      go.disabled = true; out.textContent = 'Création…';
      fbx('/users', { method: 'POST', body: { name: nm.value.trim() || 'Invité', hours: +du.value, soirees: [slug], lum: rl.value, son: rs.value } })
        .then(function(r){ var g = r.j; var url = location.origin + page + '#s=' + slug + (kc.checked ? '&k=' + encodeURIComponent(pass) : '') + '&u=' + g.token + '&fx=' + encodeURIComponent(fbxU());
          out.textContent = '✓ Accès créé pour « ' + g.name + ' », jusqu\'à ' + hhmm(g.exp) + '.'; nm.value = ''; qrBox(url, g.name + ' · ' + slug + ' · jusqu\'à ' + hhmm(g.exp)); ls(); })
        .catch(function(e){ out.textContent = '✕ ' + (e.message === 'route inconnue' ? 'mets à jour le serveur de la Freebox (accès invités)' : e.message); })
        .then(function(){ go.disabled = false; }); };
    var RN = { w: 'modif', r: 'lecture', '-': '—' };
    function ls(){ lw.textContent = '…'; fbx('/users').then(function(r){ var L = (r && r.j) || []; lw.innerHTML = ''; if (!L.length){ lw.textContent = 'Aucun invité actif.'; return; }
        L.forEach(function(g){ var it = el('div', { 'class': 'lib-it gu-it' }, lw); el('b', null, it).textContent = g.name;
          el('span', null, it).textContent = (g.soirees || []).join(', ').replace('*', 'toutes') + ' · lumière ' + RN[g.lum] + ' · son ' + RN[g.son] + ' · jusqu\'à ' + hhmm(g.exp);
          var x = el('button', { type: 'button' }, it); x.textContent = 'Retirer'; x.onclick = function(){ x.disabled = true; fbx('/users/' + g.id, { method: 'DELETE' }).then(ls, function(e){ x.disabled = false; out.textContent = '✕ ' + e.message; }); }; }); },
      function(e){ lw.textContent = /route inconnue|réservé|404/.test(e.message) ? 'Accès invités : mets à jour le serveur de la Freebox (voir freebox/README.md).' : 'Liste indisponible (' + e.message + ').'; }); }
    ls(); }
  // ── 📥 réponses des formulaires reçues sur la Freebox (fiche + PDF), visibles seulement avec la clé régie ──
  var INB = { n: 0, list: [] };
  function seenIds(){ try { return JSON.parse(lsx('fbx-seen') || '[]'); } catch(e){ return []; } }
  var TT_ONLY = function(){ try { return localStorage.getItem('regie-ok') === 'tt'; } catch(e){ return false; } };   // compte régie « Toï Toï seulement »
  function archIds(){ try { return JSON.parse(lsx('fbx-arch') || '[]') || []; } catch(e){ return []; } }
  function archSet(id, on){ var a = archIds().filter(function(x){ return x !== id; }); if (on) a.push(id); lsx('fbx-arch', JSON.stringify(a.slice(-500))); }
  var HERE = /\/toitoi\//.test(location.pathname) ? 'tt' : 'jj';
  function venOf(x){ return x.venue === 'jj' ? 'jj' : 'tt'; }
  // seulement les fiches de la salle de cette page (l'autre salle : un lien)
  function inbVis(L){ return (L || []).filter(function(x){ return venOf(x) === HERE; }); }
  // lue / archivée : l'état gardé sur le serveur (partagé entre appareils) ; à défaut (ancien serveur), celui de cet appareil
  function inSeen(x){ return !!x.seen || seenIds().indexOf(x.id) >= 0; }
  function inArch(x){ return x.arch != null ? !!x.arch : archIds().indexOf(x.id) >= 0; }
  function inState(x, ch){ if (ch.seen){ var s2 = seenIds(); if (s2.indexOf(x.id) < 0){ s2.push(x.id); lsx('fbx-seen', JSON.stringify(s2.slice(-300))); } }
    if ('arch' in ch) archSet(x.id, !!ch.arch); return fbx('/inbox/' + x.id + '/state', { method: 'POST', body: ch }).catch(function(){}); }
  function inboxPoll(){ if (!fbxOn() || isGuest()) return; fbx('/inbox').then(function(r){ var all = (r && r.j) || []; INB.list = inbVis(all); INB.n = INB.list.filter(function(x){ return !inSeen(x) && !inArch(x); }).length;
      INB.other = all.filter(function(x){ return venOf(x) !== HERE && !inSeen(x) && !inArch(x); }).length; var b = $('#fbxIn'); if (b) b.textContent = '📥' + (INB.n ? ' ' + INB.n : ''); }, function(){}); }
  function openFile(id, name){ fbx('/inbox/' + id + '/' + encodeURIComponent(name), { raw: true }).then(function(r){ if (!r) throw new Error('introuvable'); return r.blob(); })
      .then(function(b){ var u = URL.createObjectURL(b), a = el('a', { href: u, download: name }, document.body); if (/pdf|image/.test(b.type)){ a.removeAttribute('download'); a.target = '_blank'; a.rel = 'noopener'; } a.click(); a.remove(); setTimeout(function(){ URL.revokeObjectURL(u); }, 60000); })
      .catch(function(e){ toast('📥 ' + esc(e.message || 'Erreur'), [], 5000); }); }
  function inboxPanel(){ var old = $('.fx-pan'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'cl-pan lib-pan fx-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    var h = el('div', { 'class': 'row' }, p); el('b', null, h).textContent = '📥 Fiches reçues · ' + (HERE === 'jj' ? 'Jack Jack' : 'Toï Toï'); var x = el('button', { type: 'button', style: 'margin-left:auto' }, h); x.textContent = '✕'; x.onclick = function(){ p.remove(); };
    var lw = el('div', null, p); lw.textContent = '…';
    fbx('/inbox').then(function(r){ var all = (r && r.j) || [], L = inbVis(all); INB.list = L; lw.innerHTML = '';
      var oth = all.filter(function(x){ return venOf(x) !== HERE; }), on = oth.filter(function(x){ return !inSeen(x) && !inArch(x); }).length, oname = HERE === 'jj' ? 'Toï Toï' : 'Jack Jack';
      if (oth.length && !TT_ONLY()){ var ol = el('a', { href: BASE + (HERE === 'jj' ? 'toitoi/' : '') + 'index.html', style: 'display:block;font:12px var(--fn);margin:0 0 6px' }, p); ol.textContent = '↗ Fiches du ' + oname + ' : ' + (on ? on + ' nouvelle' + (on > 1 ? 's' : '') : 'rien de nouveau') + ' (sur sa page)'; p.insertBefore(ol, lw); }
      if (!L.length){ lw.textContent = 'Aucune fiche reçue pour l\'instant.'; return; }
      var here = HERE, VB = {}, ab = null;
      // rangées par salle (la salle de cette page d'abord), les plus récentes en haut ; une fiche importée part dans les archives
      L = L.slice().sort(function(a, b){ var va = (a.venue === 'jj' ? 'jj' : 'tt') === here ? 0 : 1, vb = (b.venue === 'jj' ? 'jj' : 'tt') === here ? 0 : 1; return va - vb || (b.at || 0) - (a.at || 0); });
      function par(it){ if (inArch(it)){ if (!ab){ var d = el('details', { style: 'margin-top:10px' }); ab = el('summary', { style: 'cursor:pointer;font:12px var(--fn)' }, d); ab.dataset.n = 0; ab.box = d; } ab.dataset.n = +ab.dataset.n + 1; ab.textContent = '🗄 Archives (' + ab.dataset.n + ') : fiches déjà lues et importées'; return ab.box; }
        var v = it.venue === 'jj' ? 'jj' : 'tt'; if (!VB[v]){ el('div', { style: 'font:600 11px var(--fn);letter-spacing:.08em;text-transform:uppercase;margin:10px 0 4px;color:var(--ink-mid)' }, lw).textContent = v === 'jj' ? 'Jack Jack' : 'Toï Toï'; VB[v] = el('div', null, lw); } return VB[v]; }
      if (!L.some(function(it){ return !inArch(it); })) el('p', { style: 'font:12px var(--fn);color:var(--ink-mid)' }, lw).textContent = 'Aucune nouvelle fiche : tout est dans les archives.';
      L.forEach(function(it){ var isA = inArch(it), row = el('div', { 'class': 'lib-r', style: 'flex-wrap:wrap' + (!inSeen(it) && !isA ? ';background:rgba(217,130,43,.12)' : '') }, par(it));
        var t = el('span', { 'class': 'n', style: 'flex:1 1 260px' }, row);
        t.innerHTML = '<b>' + esc(it.name || '?') + '</b> · ' + (it.venue === 'jj' ? 'Jack Jack' : 'Toï Toï') + (it.date ? ' · ' + esc(it.date) : '') + '<br><small>reçue le ' + new Date(it.at * 1000).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) + (it.contact ? ' · ' + esc(it.contact) : '') + '</small>';
        function stx(o, w){ return o ? w + (o.who ? ' par ' + esc(o.who) : '') + ' le ' + new Date(o.t * 1000).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }) : ''; }
        var stl = [stx(it.seen, '👁 lue'), stx(it.imp, '⬇ importée')].filter(Boolean).join(' · '); if (stl) t.innerHTML += '<br><small style="color:var(--ink-mid)">' + stl + '</small>';
        var op = el('button', { type: 'button', 'class': 'go' }, row); op.textContent = 'Ouvrir la fiche'; op.title = 'Résumé, puis import côté lumière ou son';
        op.onclick = function(){ inState(it, { seen: 1 }); window.open(BASE + (it.venue === 'jj' ? '' : 'toitoi/') + 'groupe.html#r=' + it.c, '_blank', 'noopener'); inboxPoll(); row.style.background = ''; };
        if (it.kind === 'lum'){ t.innerHTML = '🎛 ' + t.innerHTML; op.textContent = 'Ouvrir la demande'; op.title = 'Demande du régisseur lumière : plan sol, grill, console, matériel';
          op.onclick = function(){ inState(it, { seen: 1 }); p.remove(); inboxPoll();
            if ((it.venue === 'jj') === !/\/toitoi\//.test(location.pathname) && window.PAGE_MODE !== 'son') location.hash = 'rl=' + it.c; else location.href = BASE + (it.venue === 'jj' ? '' : 'toitoi/') + 'index.html#rl=' + it.c; }; }
        if (it.c && it.kind !== 'lum'){ var im = el('button', { type: 'button', 'class': 'go' }, row), here = /\/toitoi\//.test(location.pathname) ? 'tt' : 'jj', ven = it.venue === 'jj' ? 'jj' : 'tt';
          im.textContent = '⬇ Importer dans la soirée'; im.title = 'Mettre à jour le groupe s\'il est déjà dans la soirée, sinon l\'ajouter (en un clic)';
          im.onclick = function(){ inState(it, { seen: 1, imp: 1, arch: true }); p.remove(); inboxPoll();
            if (ven !== here){ location.href = BASE + (ven === 'jj' ? '' : 'toitoi/') + (window.PAGE_MODE === 'son' && ven === 'tt' ? 'son.html' : 'index.html') + '#grp=' + it.c + '&auto'; return; }
            location.hash = 'grp=' + it.c + '&auto'; }; }
        (it.files || []).forEach(function(f){ var fb = el('button', { type: 'button', title: Math.round(f.size / 1024) + ' Ko' }, row); fb.textContent = (/\.pdf$/i.test(f.name) ? '📄 ' : '🖼 ') + f.name; fb.onclick = function(){ openFile(it.id, f.name); }; });
        var ar = el('button', { type: 'button', title: isA ? 'Remettre avec les nouvelles fiches' : 'Ranger dans les archives (lue et utilisée)' }, row); ar.textContent = isA ? '↩ Sortir des archives' : '🗄 Archiver'; ar.onclick = function(){ ar.disabled = true; inState(it, { arch: !isA, seen: 1 }).then(function(){ p.remove(); inboxPanel(); }); };
        var dl = el('button', { type: 'button', title: 'Supprimer de la Freebox' }, row); dl.textContent = '🗑';
        dl.onclick = function(){ if (!confirm('Supprimer la fiche de « ' + (it.name || '?') + ' » et ses documents de la Freebox ?')) return; fbx('/inbox/' + it.id, { method: 'DELETE' }).then(function(){ row.remove(); inboxPoll(); }, function(e){ toast('📥 ' + esc(e.message), [], 5000); }); }; }); if (ab) lw.appendChild(ab.box); },
      function(e){ lw.textContent = '✕ ' + (e.message === 'Failed to fetch' ? 'Freebox injoignable' : e.message); }); }
  var _srF = soRender; soRender = function(){ _srF(); if (!fbxOn() || isGuest()) return; var b = el('button', { type: 'button', id: 'fbxIn', title: 'Fiches et documents envoyés par les groupes (Freebox)' }, null); b.textContent = '📥' + (INB.n ? ' ' + INB.n : ''); b.onclick = inboxPanel;
    soBar.insertBefore(b, soBar.firstChild ? soBar.firstChild.nextSibling : null); };
  if (fbxOn()){ inboxPoll(); setInterval(inboxPoll, 120000); }
  var _sr5 = soRender; soRender = function(){ _sr5(); var b = el('button', { type: 'button', title: 'Enregistrer / ouvrir des soirées (chiffrées par mot de passe) — Ctrl+F : enregistrer la soirée ouverte' }, null); b.textContent = '☁'; b.onclick = cloudPanel;
    var lib = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return x.textContent === '📚'; }); soBar.insertBefore(b, lib ? lib.nextSibling : null); };
  soRender();
  el('style', null, document.head).textContent = '.cl-f{display:grid;gap:4px;max-width:560px}.cl-f label{font:11px var(--fn,monospace);color:var(--ink-mid);margin-top:4px}.cl-f input{font:13px var(--fn,monospace);padding:7px;border:1px solid var(--rule);border-radius:3px}'
    + '.ac-box{width:min(980px,96vw);max-width:none!important;max-height:90vh;overflow:auto}.ac-hd{display:flex;justify-content:space-between;align-items:center}.ac-tabs{display:flex;gap:6px;margin:10px 0}.ac-tabs button{padding:6px 12px;border-radius:6px;cursor:pointer}.ac-tabs button.on{background:#1C1A2B;color:#F3D77A}.ac-t{border-collapse:collapse;width:100%;font:12px var(--fm,monospace);margin-top:8px}.ac-t th,.ac-t td{border-bottom:1px solid rgba(0,0,0,.12);padding:5px 6px;text-align:left;vertical-align:top}.ac-t tr.ac-warn td{color:#b3261e}.ac-act{white-space:nowrap}.ac-act button{margin-left:4px;cursor:pointer}.ac-f{display:grid;gap:8px;max-width:520px}.ac-f label{display:grid;gap:3px;font:12px var(--fn,sans-serif)}.ac-f input,.ac-f select,.ac-q,.ac-lg{font:14px var(--fn,sans-serif);padding:7px;box-sizing:border-box;width:100%}.ac-sal{display:flex;gap:14px;flex-wrap:wrap;align-items:center;font:12px var(--fn,sans-serif)}.ac-sal label{display:flex!important;gap:5px;align-items:center}'
    + '.x-toast.kc-prop{bottom:auto;top:70px;z-index:9500}'
    + '.kc-tip{font:12px/1.45 var(--fn,sans-serif);opacity:.8;margin:6px 0;max-width:420px}.kc-err{font:12px var(--fm,monospace);color:#b3261e;min-height:1em;margin:4px 0}.kc-dots{font:22px/1 var(--fm,monospace);letter-spacing:.35em;text-align:center;margin:10px 0 6px;min-height:24px}.kc-step{font:600 13px var(--fn,sans-serif);text-align:center;margin:8px 0 0}.kc-pad{display:grid;grid-template-columns:repeat(3,64px);gap:8px;justify-content:center;margin:6px 0}.kc-pad button{height:52px;font:20px var(--fm,monospace);border-radius:10px;cursor:pointer}.kc-ov .cl-box{max-width:min(440px,94vw)}.kc-list{margin:4px 0 0 1.4em;display:grid;gap:3px}.kc-row a{white-space:nowrap}'
    + '.cl-rm{display:flex;gap:6px;align-items:center;font:12px var(--fn,monospace);color:var(--ink-mid)}.cl-tk{font:11px var(--fn,monospace);color:var(--ink-mid);display:grid;gap:4px;margin-top:6px;padding:6px;border:1px dashed var(--rule)}'
    + '.cl-st{font:12px var(--fn,monospace);margin:8px 0;display:grid;gap:6px}.cl-l{font:12px var(--fn,monospace);padding:6px;width:100%}'
    + '.cl-ov{position:fixed;inset:0;z-index:10002;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}.cl-box{background:var(--paper,#fff);padding:16px;border-radius:8px;display:grid;gap:10px;min-width:280px;font:13px var(--fn,monospace)}.cl-box input[type=password]{font:15px var(--fn,monospace);padding:9px}.cl-box .row{display:flex;gap:8px}.cl-box button{padding:8px 14px;border:1px solid var(--ink);background:var(--paper);border-radius:4px;cursor:pointer}.cl-box button.go{background:var(--ink);color:var(--paper)}';
  cloudOpen(); window.addEventListener('hashchange', function(){ if (/[#&]s=/.test(location.hash)) cloudOpen(); });
  window.CLOUD = { seal: seal, open: open1, slugify: slugify };

  // page son : accès à la setlist (vue son : notes et événements propres au son)
  if (window.PAGE_MODE === 'son'){ var _sr7 = soRender; soRender = function(){ _sr7(); var a = el('a', { 'class': 'so-sl', href: BASE + 'setlist.html?k=' + encodeURIComponent(PL.KEY.replace('son-plateau', 'implantation-sol')) + '&v=son', title: 'Setlist du groupe, vue son : notes, effets, mutes, playback, événements minutés' }, soBar); a.textContent = '🎚 Setlist'; }; soRender();
    el('style', null, document.head).textContent = '.so-sl{font:12px var(--fn,monospace);padding:5px 10px;border:1px solid #00695C;color:#00695C;border-radius:3px;text-decoration:none}'; }
  /* ════════ 18. PRÉPARER POUR CE SOIR (HORS LIGNE) ════════ */
  var OFF_FILES = ['', 'index.html', 'tour.js', 'extras.js', 'ui.js', 'ui.css', 'player.js', 'son.js', 'ocr.js', 'fiche.js', 'qr.js', 'consignes.js', 'demo.js', 'regie.js', 'config.js', 'regie.json', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
    'toitoi/', 'toitoi/index.html', 'toitoi/son.html', 'toitoi/groupe.html', 'setlist.html', 'groupe.html', 'toitoi/manifest.webmanifest'];
  function offPrep(){
    var old = $('.off-pan'); if (old){ old.remove(); return; }
    var p = el('div', { 'class': 'off-pan lib-pan' }), bar = $('#soiree'); bar.parentNode.insertBefore(p, bar.nextSibling);
    el('b', null, el('div', { 'class': 'row' }, p)).textContent = '📴 Préparer pour ce soir (sans réseau)';
    var ul = el('ul', { 'class': 'off-l' }, p);
    function line(ok, txt){ var li = el('li', { 'class': ok === null ? 'wait' : ok ? 'ok' : 'ko' }, ul); li.textContent = (ok === null ? '… ' : ok ? '✓ ' : '✕ ') + txt; return li; }
    function set(li, ok, txt){ li.className = ok ? 'ok' : 'ko'; li.textContent = (ok ? '✓ ' : '✕ ') + txt; }
    if (!('serviceWorker' in navigator) || !window.caches){ line(false, 'Ce navigateur ne sait pas garder le site hors ligne.'); return; }
    var l1 = line(null, 'Site installé sur cet appareil'), l2 = line(null, 'Pages et scripts gardés'), l3 = line(null, 'Stockage protégé'), l4 = line(null, 'Données de la soirée');
    var to = new Promise(function(res){ setTimeout(function(){ res(null); }, 6000); });
    Promise.race([navigator.serviceWorker.ready, to]).then(function(reg){ set(l1, !!reg, reg ? 'Site installé sur cet appareil (service worker actif)' : 'Service worker pas encore actif : recharge la page une fois en ligne, puis relance.');
      if (!reg) return;
      var here = location.pathname.replace(/^.*?\/(toitoi\/)?([^\/]*)$/, '$1$2'), urls = OFF_FILES.concat([here]).map(function(u){ return BASE + u; });
      // passer chaque fichier par le service worker (il le range en cache), puis vérifier dans le cache
      return Promise.all(urls.map(function(u){ return fetch(u, { cache: 'reload' }).catch(function(){}); }))
        .then(function(){ return fetch('https://fonts.googleapis.com/css2?family=DM+Mono:wght@400;500&family=Playfair+Display:ital,wght@0,700;1,400&family=DM+Sans:wght@400;500&display=swap').catch(function(){}); })
        .then(function(){ return Promise.all(urls.map(function(u){ return caches.match(u, { ignoreSearch: true }).then(function(m){ return !!m; }); })); })
        .then(function(oks){ var miss = urls.filter(function(u, i){ return !oks[i]; }); set(l2, !miss.length, miss.length ? miss.length + ' fichier(s) manquant(s) : ' + miss.map(function(u){ return u.replace(BASE, ''); }).join(', ') : urls.length + ' fichiers gardés (plans, son, setlist, formulaire, QR)'); }); })
    .then(function(){ return navigator.storage && navigator.storage.persist ? navigator.storage.persist() : false; })
    .then(function(pers){ set(l3, !!pers, pers ? 'Stockage protégé : le navigateur ne videra pas les données' : 'Stockage non garanti : installe le site sur l\'écran d\'accueil (Partager → Sur l\'écran d\'accueil) pour le protéger'); })
    .then(function(){ var so = soLoad(), R2 = window.ROUTE ? ROUTE.get() : null, info = [];
      if (so) info.push(so.groups.length + ' groupe' + (so.groups.length > 1 ? 's' : '')); else info.push('groupe en cours');
      if (window.PAGE_MODE !== 'son'){ var n = 0; (so ? so.groups : []).forEach(function(g, i){ var lt = i === so.cur && window.LIGHT ? LIGHT.get() : g.lt; if (lt && lt.sl && lt.sl.length) n++; }); info.push(n + ' setlist' + (n > 1 ? 's' : '')); }
      if (R2 && R2.d) info.push('feuille de route du ' + R2.d.split('-').reverse().join('/'));
      set(l4, true, 'Données sur l\'appareil : ' + info.join(' · '));
      el('p', { 'class': 'off-t' }, p).innerHTML = 'Pour vérifier : passe en <b>mode avion</b>, puis recharge cette page et ouvre le mode concert. Les liens ☁ et la synchro entre appareils ont besoin du réseau ; tout le reste marche sans.'; })
    .catch(function(e){ line(false, 'Erreur : ' + (e && e.message || e)); });
  }
  var _sr6 = soRender; soRender = function(){ _sr6(); var b = el('button', { type: 'button', title: 'Préparer pour ce soir : garder le site et la soirée sur cet appareil, sans réseau' }, null); b.textContent = '📴'; b.onclick = offPrep;
    var cl = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return x.textContent === '☁'; }); soBar.insertBefore(b, cl ? cl.nextSibling : null); };
  soRender();
  el('style', null, document.head).textContent = '.off-l{list-style:none;margin:6px 0;padding:0;font:12px var(--fn,monospace)}.off-l li{padding:3px 0}.off-l li.ok{color:#1A6B1A}.off-l li.ko{color:#A12A1F}.off-l li.wait{color:var(--ink-light)}.off-t{font:12px var(--fn,monospace);color:var(--ink-mid);margin:6px 0 0}';

  /* ════════ 1. LIEN PARTAGEABLE ════════ */
  function b64u(bytes){ var s = ''; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
  function unb64u(str){ str = str.replace(/-/g, '+').replace(/_/g, '/'); while (str.length % 4) str += '='; var s = atob(str), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); return u; }
  function pipe(bytes, stream){ return new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer().then(function(b){ return new Uint8Array(b); }); }
  function encode(obj){
    var raw = new TextEncoder().encode(JSON.stringify(obj));
    if (window.CompressionStream) return pipe(raw, new CompressionStream('deflate-raw')).then(function(z){ return 'z' + b64u(z); });
    return Promise.resolve('j' + b64u(raw));
  }
  function decode(code){
    var kind = code[0], bytes = unb64u(code.slice(1));
    var p = kind === 'z' ? pipe(bytes, new DecompressionStream('deflate-raw')) : Promise.resolve(bytes);
    return p.then(function(u){ return JSON.parse(new TextDecoder().decode(u)); });
  }
  window.SHARE_CODE = { encode: encode, decode: decode };   // feuilles.js : lien d'une seule feuille
  // lien plus court : rien en double, rien d'inutile
  function cleanItems(items, keepUid){ return (items || []).map(function(it){ var c = {}; for (var k in it){ var v = it[k]; if (k === 'fid' || v === '' || v == null || (k === 'rot' && !v) || k === '_orig') continue; if (k === 'uid' && !it.perm && !keepUid[v]) continue; c[k] = v; } return c; }); }
  function packShare(d){
    if (d.so && d.so.groups && d.so.groups.length){
      d.so = JSON.parse(JSON.stringify(d.so));
      d.so.groups.forEach(function(g){ var ref = {}; (g.son && g.son.inputs || []).forEach(function(r){ if (r.mu) ref[r.mu] = 1; });
        if (g.impl){ g.impl.items = cleanItems(g.impl.items, ref); if (!g.impl.date) delete g.impl.date; if (g.impl.group === g.name) delete g.impl.group; }
        ['bal', 'set', 'son', 'lt'].forEach(function(k){ if (g[k] == null || g[k] === '') delete g[k]; }); });
      delete d.i; delete d.g; delete d.d; delete d.lt; if (d.son) delete d.son;
    }
    if (d.sp){ var seen = [], arr = []; Object.keys(d.sp).forEach(function(k){ var v = d.sp[k], j = seen.indexOf(v); if (j < 0){ seen.push(v); arr.push({ k: [k], it: v.it, mc: v.mc }); } else arr[j].k.push(k); });
      d.sp = arr; }
    d.v = 2; return d;
  }
  // un lien ou une fiche reçus viennent de n'importe qui : on ne garde que des données de forme attendue
  function cleanDeep(v, depth){ if (depth > 10) return undefined; if (typeof v === 'string') return v.slice(0, 20000); if (typeof v === 'number') return isFinite(v) ? v : 0; if (typeof v === 'boolean' || v === null) return v;
    if (Array.isArray(v)) return v.slice(0, 3000).map(function(x){ return cleanDeep(x, depth + 1); });
    if (typeof v === 'object'){ var o = {}; Object.keys(v).slice(0, 500).forEach(function(k){ if (k === '__proto__' || k === 'constructor' || k === 'prototype') return; var x = cleanDeep(v[k], depth + 1); if (x !== undefined) o[k] = x; }); return o; }
    return undefined; }
  var CL_ID = /^[A-Za-z0-9_-]{1,32}$/, CL_NUM = { x: 1, y: 1, rot: 1 };
  function cleanFlat(o, num){ var c = {}; Object.keys(o).forEach(function(k){ var v = o[k]; if (v !== null && typeof v === 'object') return;
      if (CL_NUM[k] || (num && num[k])) c[k] = +v || 0; else if (k === 'uid' || k === 'lk' || k === 'mu'){ if (typeof v === 'string' && CL_ID.test(v)) c[k] = v; } else c[k] = typeof v === 'string' ? v.slice(0, 500) : v; }); return c; }
  function cleanItems(L){ return (Array.isArray(L) ? L : []).filter(function(it){ return it && typeof it === 'object' && typeof it.t === 'string' && /^[A-Za-z0-9_]{1,24}$/.test(it.t); }).map(function(it){ return cleanFlat(it); }); }
  function cleanSon(s){ if (!s || typeof s !== 'object') return s == null ? s : null;
    var ok = function(x){ return x && typeof x === 'object'; };
    s.inputs = (Array.isArray(s.inputs) ? s.inputs : []).filter(ok).map(function(x){ return cleanFlat(x); });
    s.mixes = (Array.isArray(s.mixes) ? s.mixes : []).filter(ok).map(function(x){ return cleanFlat(x); }); return s; }
  function cleanShare(d){ if (!d || typeof d !== 'object') return null; d = cleanDeep(d, 0);
    if ('i' in d) d.i = cleanItems(d.i); if ('son' in d) d.son = cleanSon(d.son);
    if (d.so && typeof d.so === 'object'){ d.so.cur = Math.max(0, parseInt(d.so.cur, 10) || 0); d.so.groups = (Array.isArray(d.so.groups) ? d.so.groups : []).filter(function(g){ return g && typeof g === 'object'; });
      if (!d.so.groups.length) delete d.so; else { if (d.so.cur >= d.so.groups.length) d.so.cur = 0;
        d.so.groups.forEach(function(g){ ['name', 'bal', 'set'].forEach(function(k){ if (g[k] != null) g[k] = String(g[k]).slice(0, 200); }); if (g.impl && typeof g.impl === 'object') g.impl.items = cleanItems(g.impl.items); else g.impl = { items: [] }; if ('son' in g) g.son = cleanSon(g.son); }); } }
    return d; }
  function unpackShare(d){
    d = cleanShare(d); if (!d) return d;
    if (d && d.so && d.so.groups && !d.i){ var g = d.so.groups[d.so.cur] || d.so.groups[0];
      d.so.groups.forEach(function(x){ if (x.impl && !x.impl.group) x.impl.group = x.name; if (x.impl && !x.impl.date) x.impl.date = ''; ['bal', 'set'].forEach(function(k){ if (x[k] == null) x[k] = ''; }); if (!('son' in x)) x.son = null; if (!('lt' in x)) x.lt = null; });
      d.i = g.impl && g.impl.items || []; d.g = g.name || ''; d.d = g.impl && g.impl.date || ''; if (g.lt) d.lt = g.lt; if (g.son) d.son = g.son; }
    if (d && Array.isArray(d.sp)){ var m = {}; d.sp.forEach(function(a){ var v = { it: a.it, mc: a.mc || [] }; a.k.forEach(function(k){ m[k] = v; }); }); d.sp = m; }
    return d;
  }
  /* identifiants stables des éléments (projecteurs…) : indispensables pour fusionner les modifs de plusieurs appareils.
     Un élément sans uid en reçoit un déduit de son contenu (le même sur tous les appareils), gardé ensuite. */
  function hsh(t){ var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function fixUids(L, tag){ var ch = false; (L || []).forEach(function(it, i){ if (it && typeof it === 'object' && !it.uid){ it.uid = 'k' + hsh(tag + '|' + i + '|' + it.t + '|' + it.x + '|' + it.y); ch = true; } }); return ch; }
  function ensureUids(){
    try { if (PL.items.length && fixUids(PL.items, '') && typeof plSave === 'function') plSave();
      var o = curImpl(); if (o && fixUids(o.items, '')) localStorage.setItem(PL.KEY, JSON.stringify(o));
      var so = soLoad(); if (so){ var ch = false; so.groups.forEach(function(g, gi){ if (g.impl && fixUids(g.impl.items, '')) ch = true; }); if (ch) localStorage.setItem(SOK, JSON.stringify(so)); } } catch(e){} }
  // liens envoyés : sans les notes de travail (R.wk) ni les réglages de salle (R.rg) de l'équipe, qui ne voyagent qu'avec la soirée enregistrée en régie
  function linkData(){ var d = shareData(); if (d.rt && (d.rt.wk || d.rt.rg)){ d.rt = JSON.parse(JSON.stringify(d.rt)); delete d.rt.wk; delete d.rt.rg; } return d; }
  function shareData(){
    if (!PL.on) try { plLoad(); } catch(e){}   // hors mode modif : l'implantation enregistrée (et pas le plan de base)
    ensureUids();
    var base0 = PL.items.length || window.PAGE_MODE === 'son' ? null : plBase(); if (base0) fixUids(base0, '');
    var items = (base0 || PL.items).map(function(it){ var c = {}; for (var k in it){ if (k === 'fid' || it[k] === '' || it[k] == null) continue; c[k] = it[k]; } return c; });
    var fo = loadFO();
    var son = window.SON ? SON.get() : null; if (son && !son.inputs.length && !son.mixes.some(function(x){ return x.who || x.spk; })) son = null;
    var so = window.SOIREE && SOIREE.load(); if (so){ snap(so.groups[so.cur]); }
    return { v: 1, g: $('#plGroup').value, d: $('#plDate').value, i: items, fo: Object.keys(fo).length ? fo : undefined, son: son || undefined, so: so || undefined, rt: window.ROUTE ? ROUTE.get() : undefined, lt: window.LIGHT && window.PAGE_MODE !== 'son' ? (LIGHT.get() || undefined) : undefined, sp: window.SONREF ? (SONREF.get() || undefined) : undefined };
  }
  /* QR code du lien (bibliothèque chargée à la demande) */
  var QR_MAX = 2900;
  function loadQR(){ return new Promise(function(ok, ko){ if (window.qrcode) return ok(); var src = ($('script[src*="extras.js"]') || {}).src || 'extras.js'; var sc = document.createElement('script'); sc.src = src.replace(/extras\.js[^/]*$/, 'qr.js'); sc.onload = function(){ ok(); }; sc.onerror = ko; document.head.appendChild(sc); }); }
  var QRN = 0; function qrSvg(url){ var q = qrcode(0, 'L'); q.addData(url, 'Byte'); q.make(); QRN = q.getModuleCount(); return q.createSvgTag({ cellSize: 4, margin: 4, scalable: true }); }
  // lien complet s'il tient dans un QR, sinon le groupe en cours seul
  /* QR imprimé (dossier PDF) : sans wifi ni contacts privés (seuls restent les contacts publics de la salle), et périmé le lendemain de la soirée à 14 h (sans date : 2 jours après l'impression) */
  function qrExp(){ var d = (window.ROUTE && ROUTE.get().d) || rDate() || ($('#plDate') || {}).value || ''; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d);
    return m ? new Date(+m[1], +m[2] - 1, +m[3] + 1, 14, 0, 0).getTime() : Date.now() + 2 * 864e5; }
  function qrSafe(d, pdf){ if (!pdf) return d; if (d.rt){ d.rt = JSON.parse(JSON.stringify(d.rt)); var pub = {}; (RDEF.c || []).forEach(function(r){ String(r[2] || '').split('·').forEach(function(x){ x = x.trim().toLowerCase(); if (x) pub[x] = 1; }); });   // contacts publics de la salle (site, annuaires) : on les garde
    d.rt.c = (d.rt.c || []).filter(function(r){ var xs = String(r[2] || '').split('·').map(function(x){ return x.trim().toLowerCase(); }).filter(Boolean); return xs.length && xs.every(function(x){ return pub[x]; }); }).map(function(r){ return [r[0], '', r[2]]; });
    if (d.rt.p) delete d.rt.p.wifi; } d.x = qrExp(); return d; }
  function qrLink(pdf){ var base = location.origin + location.pathname + '#impl=', SD = function(){ return qrSafe(linkData(), pdf); };
    return encode(packShare(SD())).then(function(c){ if ((base + c).length <= QR_MAX) return { url: base + c, part: false };
      var d0 = SD(); delete d0.rt;   // sans la feuille de route
      return encode(packShare(d0)).then(function(c1){ if ((base + c1).length <= QR_MAX) return { url: base + c1, part: false, nort: true };
      var d = SD(), so = d.so, nm = so ? so.groups[so.cur].name : d.g; delete d.so;
      if (d.sp){ var k = (nm || '').toLowerCase(), v = d.sp[k] || (so ? d.sp['#' + so.cur] : null); d.sp = v ? { '#0': v } : undefined; if (v && k) d.sp[k] = v; }
      return encode(packShare(d)).then(function(c2){ var u = base + c2; return { url: u, part: true, name: nm, fit: u.length <= QR_MAX }; }); }); }); }
  function showQR(){
    loadQR().then(qrLink).then(function(r){
      var o = el('div', { 'class': 'qr-ov' }, document.body), bx = el('div', { 'class': 'qr-box' }, o);
      if (!r.fit && r.part){ bx.innerHTML = '<p>Le plan est trop chargé pour tenir dans un QR code, même pour un seul groupe. Envoie plutôt le lien.</p>'; }
      else { var w = el('div', { 'class': 'qr-img' }, bx, qrSvg(r.url));
        el('p', null, bx).textContent = r.part ? 'La soirée complète ne tient pas dans un QR code : celui-ci ouvre « ' + (r.name || 'le groupe en cours') + ' » seul. Le lien 🔗 contient toute la soirée.' : 'Scanner pour ouvrir ce plan sur un téléphone.' + (r.nort ? ' (sans la feuille de route, déjà sur papier)' : '');
        var dl = el('button', { type: 'button', 'class': 'go' }, bx); dl.textContent = '⬇ Image PNG';
        dl.onclick = function(){ var sv = w.querySelector('svg'), xml = new XMLSerializer().serializeToString(sv), img = new Image(), n = 1000;
          img.onload = function(){ var cv = document.createElement('canvas'); cv.width = cv.height = n; var cx = cv.getContext('2d'); cx.fillStyle = '#fff'; cx.fillRect(0, 0, n, n); cx.drawImage(img, 0, 0, n, n);
            var a = document.createElement('a'); a.download = 'QR ' + SHORT + (r.name ? ' - ' + r.name : '') + '.png'; a.href = cv.toDataURL('image/png'); a.click(); };
          img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml); }; }
      var cl = el('button', { type: 'button' }, bx); cl.textContent = 'Fermer'; cl.onclick = function(){ o.remove(); }; o.onclick = function(ev){ if (ev.target === o) o.remove(); };
    }, function(){ toast('QR code indisponible (hors ligne ?).', [], 5000); });
  }
  el('style', null, document.head).textContent = '.qr-ov{position:fixed;inset:0;z-index:10001;background:rgba(0,0,0,.6);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.gu-r{display:flex;flex-wrap:wrap;gap:8px 14px;margin:6px 0}.gu-r label{display:flex;align-items:center;gap:5px;font-size:13px}.gu-r select{width:auto}.gu-it{display:flex;flex-wrap:wrap;gap:4px 10px;align-items:center}.gu-it span{flex:1 1 220px;font-size:12px;opacity:.8}'
    + '.guest-bar{display:flex;flex-wrap:wrap;gap:6px 14px;align-items:center;margin:8px 16px;padding:8px 12px;border:1px solid var(--rule,#C8B888);border-radius:8px;background:rgba(232,184,74,.15);font:13px var(--fn,monospace)}.guest-bar a{font-weight:700}'
    + '.qr-box{background:#fff;color:#111;border-radius:10px;padding:16px;max-width:min(92vw,560px);text-align:center;font:12px var(--fn,monospace)}.qr-img svg{width:min(84vw,480px);height:auto;display:block;margin:0 auto}'
    + '.qr-box button{font:12px var(--fn,monospace);margin:6px 4px 0;padding:8px 14px;border:1px solid #111;background:#fff;border-radius:4px;cursor:pointer}.qr-box button.go{background:#111;color:#fff}';
  window.SHOWQR = showQR;
  function shareLink(){
    if (!PL.on){ plLoad(); }
    var nfo = Object.keys(loadFO()).filter(function(k){ return k !== '+'; }).length + ((loadFO()['+'] || []).filter(function(a){ return a && !a.del; }).length);
    encode(packShare(linkData())).then(function(code){
      var url = location.origin + location.pathname + '#impl=' + code;
      var done = function(ok){
        var t = toast((ok ? '🔗 Lien copié. ' : '🔗 Lien du plan : ') + 'Il contient l\'implantation sol' + (nfo ? ' et ' + nfo + ' réglage' + (nfo > 1 ? 's' : '') + ' du grill / sol (focus, placements)' : '') + ' : la personne qui l\'ouvre retrouve exactement ce plan.', [], 12000);
        var inp = el('input', { readonly: '', value: url }); t.insertBefore(inp, t.lastChild); inp.onfocus = function(){ inp.select(); };
        var qb = el('button', { type: 'button', 'class': 'go' }); qb.textContent = '▦ QR code'; qb.onclick = function(){ t.remove(); showQR(); }; t.insertBefore(qb, t.lastChild);
        if (!ok){ inp.focus(); inp.select(); }
      };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(function(){ done(true); }, function(){ done(false); });
      else done(false);
    });
  }
  var tools = $('#pltools .grp');
  if (tools){
    var sb = el('button', { id: 'plShare', type: 'button', title: 'Copier un lien qui contient toute l\'implantation (à envoyer à la compagnie ou à la régie)' });
    sb.textContent = '🔗 Lien à partager'; sb.onclick = shareLink;
    var exp = $('#plExport'); if (exp) exp.parentNode.insertBefore(sb, exp); else tools.appendChild(sb);
  }
  // visiteur (compagnie sans identifiant) : envoie son plan sol par mail à la régie de la salle
  function mailPlan(){
    if (!PL.on) plLoad();
    if (!PL.items.length){ toast('Le plan sol est vide : place d\'abord tes projecteurs (✎ Mode implantation sol).', [], 6000); return; }
    var to = ''; (RDEF.c || []).forEach(function(r){ if (!to && /r[ée]gie/i.test(r[0])){ var m = String(r[2] || '').match(/[\w.+-]+@[\w-]+\.[\w.]+/); if (m) to = m[0]; } });
    encode(packShare(linkData())).then(function(code){
      var url = location.origin + location.pathname + '#impl=' + code, g = (($('#plGroup') || {}).value || '').trim() || 'ma compagnie';
      var body = 'Bonjour,\n\nVoici notre plan sol pour le ' + SHORT + ' (' + PL.items.length + ' élément' + (PL.items.length > 1 ? 's' : '') + ') :\n' + url + '\n\nLe lien ouvre le plan directement sur le site de la salle.\n\n' + g;
      var href = 'mailto:' + to + '?subject=' + encodeURIComponent('Plan sol ' + g) + '&body=' + encodeURIComponent(body);
      var t = toast('✉ Ton logiciel de mail va s\'ouvrir' + (to ? ' (à ' + to + ')' : '') + '. S\'il ne s\'ouvre pas, copie le lien ci-dessous et envoie-le à la régie.', [], 15000);
      var inp = el('input', { readonly: '', value: url }); t.insertBefore(inp, t.lastChild); inp.onfocus = function(){ inp.select(); };
      var cb = el('button', { type: 'button', 'class': 'go' }); cb.textContent = 'Copier le lien'; cb.onclick = function(){ if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(url).then(function(){ cb.textContent = 'Copié ✓'; }, function(){ inp.focus(); inp.select(); }); else { inp.focus(); inp.select(); } }; t.insertBefore(cb, t.lastChild);
      if (url.length + body.length < 1900 || !/Android|iPhone|iPad/i.test(navigator.userAgent)) location.href = href;
      else { var ml = el('a', { href: href, 'class': 'go' }); ml.textContent = 'Ouvrir le mail'; t.insertBefore(ml, t.lastChild); }
    });
  }
  if (tools){
    var mb = el('button', { id: 'plMail', type: 'button', title: 'Envoyer ton plan sol par mail à la régie de la salle' });
    mb.textContent = '✉ Envoyer ce plan sol'; mb.onclick = mailPlan;
    var exp2 = $('#plExport'); if (exp2) exp2.parentNode.insertBefore(mb, exp2); else tools.appendChild(mb);
    el('style', null, document.head).textContent = 'html:not(.visitor) #plMail{display:none}'
      // plan simple (sans accès régie) : plan de base grill et sol (le mode implantation reste possible), sans Élec ni coordonnées
      + 'html.visitor #elecBtn{display:none!important}html.visitor table.p th:last-child,html.visitor table.p td:last-child{display:none}';
  }
  var RX_AUTO = false;   // soirée ☁ ouverte avec son mot de passe : on l'ouvre directement, sans bandeau « Ouvrir »
  // écrit une implantation / soirée reçue dans le stockage de la page (bak : garde la version d'avant pour « Restaurer la mienne »)
  function applyShare(d, bak){
    var prev = localStorage.getItem(PL.KEY), prevFO = localStorage.getItem(FK);
    if (bak){ localStorage.setItem(PL.KEY + '-avant-lien', prev || ''); localStorage.setItem(FK + '-avant-lien', prevFO || ''); }
    localStorage.setItem(PL.KEY, JSON.stringify({ items: d.i, group: d.g || '', date: d.d || '' }));
    if (VISITOR() && !window.RO_MODE) return !!prev;   // plan simple sans compte : seulement l'implantation sol, rangée à part (PL.KEY visiteur) ; rien d'autre n'est écrit
    saveFO(d.fo || {});
    if (d.son && window.SON) SON.put(d.son);
    if (d.rt && window.ROUTE) ROUTE.put(d.rt);
    if (d.sp && window.SONREF) SONREF.put(d.sp);
    if (window.LIGHT && window.PAGE_MODE !== 'son') LIGHT.put(d.lt || (d.so && d.so.groups[d.so.cur] && d.so.groups[d.so.cur].lt) || null);
    if (window.STAGE_FROM) STAGE_FROM(d.so, d.i, d.g);
    if (d.so){ if (bak) localStorage.setItem(PL.KEY + '-soiree-avant-lien', localStorage.getItem(PL.KEY + '-soiree') || ''); localStorage.setItem(PL.KEY + '-soiree', JSON.stringify(d.so)); } else localStorage.removeItem(PL.KEY + '-soiree');
    return !!(prev || prevFO); }
  var LIVE_RX = false;
  function receive(){
    // lien court vers une soirée rangée dans le dépôt : #demo=nom (fichier demos/nom.txt)
    if (VISITOR() && /[#&]demo=/.test(location.hash)){ if (window.REGIE_ASK) setTimeout(function(){ REGIE_ASK('Ce lien ouvre une soirée : accès régie nécessaire.'); }, 0); return; }   // #impl= s'ouvre aussi sans compte (implantation seule)
    var dm = /[#&]demo=([A-Za-z0-9_-]+)/.exec(location.hash);
    if (dm){ var base = (($('script[src*="extras.js"]') || {}).src || 'extras.js').replace(/extras\.js[^/]*$/, '');
      fetch(base + 'demos/' + dm[1] + '.txt', { cache: 'no-cache' }).then(function(r){ if (!r.ok) throw 0; return r.text(); }).then(function(t){ var c = (/impl=([A-Za-z0-9_-]+)/.exec(t) || [])[1]; if (!c) throw 0; history.replaceState(null, '', location.pathname + location.search + '#impl=' + c); receive(); }, function(){ toast('Démo introuvable.', [], 5000); });
      return; }

    var m = /[#&]impl=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return;
    decode(m[1]).then(function(d){
      if (d && +d.x && Date.now() > +d.x){ history.replaceState(null, '', location.pathname + location.search);
        toast('⏱ Ce QR code est périmé : il ne marchait que jusqu\'au ' + esc(new Date(+d.x).toLocaleString('fr-FR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '. Demande un lien à jour à la régie.', [], 0); return; }
      d = unpackShare(d);
      if (!d || !d.i) throw new Error('vide');
      var area = $('.plot-area');
      var bn = el('div', { 'class': 'x-banner', role: 'alert' });
      bn.innerHTML = '<span>📥 Implantation partagée : <b>' + esc(d.g || 'sans nom') + '</b>' + (d.d ? ' · ' + esc(d.d.split('-').reverse().join('/')) : '') + ' · ' + d.i.length + ' éléments' + (d.fo ? ' · ' + Object.keys(d.fo).length + ' réglages grill / sol' : '') + (d.son ? ' · input list ' + d.son.inputs.length + ' entrées' : '') + (d.so && d.so.groups.length > 1 ? ' · soirée de ' + d.so.groups.length + ' groupes' : '') + '</span><span class="sp"></span>';
      var ok = el('button', { 'class': 'go', type: 'button' }, bn); ok.textContent = 'Ouvrir';
      var no = el('button', { type: 'button' }, bn); no.textContent = 'Ignorer';
      area.parentNode.insertBefore(bn, area.parentNode.firstChild);
      function dropHash(){ history.replaceState(null, '', location.pathname + location.search); }
      no.onclick = function(){ bn.remove(); dropHash(); };
      ok.onclick = function(){
        try { var had = applyShare(d, true); if (!LIVE_RX) sessionStorage.setItem('x-opened', JSON.stringify({ g: d.g || '', d: d.d || '', had: had, i: d.i })); } catch(e){}
        LIVE_RX = false; location.replace(location.pathname + location.search);
      };
      if (RX_AUTO){ RX_AUTO = false; bn.style.display = 'none'; ok.onclick(); }
    }).catch(function(){ toast('Ce lien d\'implantation est incomplet ou abîmé.'); });
  }
  receive();
  (function(){ var o = null; try { o = JSON.parse(sessionStorage.getItem('x-opened') || 'null'); sessionStorage.removeItem('x-opened'); } catch(e){} if (!o) return;
    window.X_OPENED = true;   // implantation ouverte par un lien : la montrer, même en plan simple
    show('sol'); plSet(true, true);
    // filet : si autre chose a vidé ou remplacé le plan au chargement (synchro, accès qui change), on remet l'implantation du lien
    var fix = function(){ if (!Array.isArray(o.i) || !o.i.length || PL.items.length) return; PL.items = JSON.parse(JSON.stringify(o.i)); var gi = $('#plGroup'), di = $('#plDate'); if (gi && !gi.value) gi.value = o.g || ''; if (di && !di.value) di.value = o.d || ''; try { plSave(); } catch(e){} plDraw(); };
    fix(); setTimeout(fix, 1500); setTimeout(fix, 4000);
    var plot = $('.plot-area'); if (plot) setTimeout(function(){ plot.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100);
    toast('Plan « ' + esc(o.g || 'sans nom') + ' » ouvert.' + (o.had ? ' Ta version précédente est mise de côté.' : ''), o.had ? [{ t: 'Restaurer la mienne', f: function(){ try { var a = localStorage.getItem(PL.KEY + '-avant-lien'), b = localStorage.getItem(FK + '-avant-lien'); if (a) localStorage.setItem(PL.KEY, a); else localStorage.removeItem(PL.KEY); if (b) localStorage.setItem(FK, b); else localStorage.removeItem(FK); var c = localStorage.getItem(PL.KEY + '-soiree-avant-lien'); if (c) localStorage.setItem(PL.KEY + '-soiree', c); else localStorage.removeItem(PL.KEY + '-soiree'); } catch(e){} location.reload(); } }] : [], 15000);
  })();
  window.addEventListener('hashchange', receive);

  /* ════════ 2. FICHE TECHNIQUE PDF ════════ */
  function cloneSvg(svg, title){
    var c = svg.cloneNode(true);
    c.removeAttribute('hidden'); c.removeAttribute('class'); c.removeAttribute('id');
    c.querySelectorAll('.fe-layer,.lk-out').forEach(function(n){ n.remove(); });
    c.querySelectorAll('.sel,.fsel').forEach(function(n){ n.classList.remove('sel'); n.classList.remove('fsel'); });
    if (window.THEME && THEME.toLight) THEME.toLight(c);
    // lisible aussi en noir et blanc : textes trop clairs assombris (même teinte)
    c.querySelectorAll('text').forEach(function(t){ var f = t.getAttribute('fill'); if (f) t.setAttribute('fill', darken(f, .32)); });
    var st = document.createElementNS(NS, 'style');
    st.textContent = 'text{paint-order:stroke;stroke:#fff;stroke-width:2.6px;stroke-linejoin:round}' + ($('#focusTgl') && !$('#focusTgl').checked ? '.focus{display:none}' : '');
    c.insertBefore(st, c.firstChild);
    return c;
  }
  function darken(col, maxL){
    var m = /^#?([0-9a-f]{6})$/i.exec(col || ''); if (!m) return col;
    var n = parseInt(m[1], 16), r = n >> 16 & 255, g = n >> 8 & 255, b = n & 255;
    var L = (.2126 * r + .7152 * g + .0722 * b) / 255; if (L <= maxL) return col;
    var k = maxL / L; function h(v){ return ('0' + Math.round(v * k).toString(16)).slice(-2); }
    return '#' + h(r) + h(g) + h(b);
  }
  function legendHTML(){
    var h = '<div class="lg">';
    Object.keys(UC).forEach(function(k){ var u = UC[k]; if (!u || !u.lbl || k === 'X') return; h += '<span><i style="background:' + u.b + ';border-color:' + u.c + '"></i>' + esc(u.lbl) + (u.d ? ' · ' + esc(u.d) : '') + '</span>'; });
    return h + '</div>';
  }
  function header(sub){
    var d = new Date();
    return '<div class="fh"><h1>' + ($('.title-main') ? $('.title-main').innerHTML : esc(TITLE)) + '</h1><div class="m">' + esc(sub) + '<br>Fiche générée le ' + d.toLocaleDateString('fr-FR') + ' · ' + esc(location.host + location.pathname) + '</div></div>';
  }
  function needsHTML(items){
    var ext = items.filter(function(it){ return it.t === 'ext'; });
    if (!ext.length) return '';
    var W = 0, ch = 0;
    var rows = ext.map(function(it){
      if (typeof nDefaults === 'function') nDefaults(it);
      var q = +it.qty || 1, w = q * (+it.w || 0), c = q * (+it.ch || 0); W += it.alim === 'none' ? 0 : w; ch += c;
      var r = (typeof gRange === 'function') ? gRange(it) : null;
      return '<tr><td>' + esc(it.lbl || 'Source') + '</td><td>' + q + '</td><td>' + ({ direct: 'Direct 16 A', grad: 'Gradué', none: '—' }[it.alim] || '') + '</td><td>' + (w ? w + ' W' : '—') + '</td><td>' + (c || '—') + '</td><td>' + (r && typeof gFmt === 'function' ? esc(gFmt(r)) : '—') + '</td><td>' + esc(it.note || '') + '</td></tr>';
    }).join('');
    return '<h2>Besoins des sources de la compagnie</h2><table><thead><tr><th>Source</th><th>Qté</th><th>Alim</th><th>Puissance</th><th>Canaux DMX</th><th>Patch</th><th>Remarque</th></tr></thead><tbody>' + rows + '</tbody></table><div class="note">Total : ' + W + ' W · ' + ch + ' canaux DMX</div>';
  }
  function parcHTML(items){
    var cnt = {}; items.forEach(function(it){ if (it.t === 'ext' || !T[it.t] || T[it.t].deco) return; var k = T[it.t].n; cnt[k] = (cnt[k] || 0) + 1; });
    var ks = Object.keys(cnt); if (!ks.length) return '';
    return '<h2>Parc maison utilisé au sol</h2><div>' + ks.map(function(k){ return cnt[k] + ' × ' + esc(k); }).join('<br>') + '</div>';
  }
  // son d'un groupe pris dans la soirée de l'autre page (Toï Toï : plateau son), pour le dossier vu depuis la lumière
  function dossierSon(nm, raw){ var pre = PL.KEY.split('-')[0] + '-', n2 = (nm || '').trim().toLowerCase(), D = null;
    lsKeys().forEach(function(k){ if (D || k === SOK || k.indexOf(pre) || !/-soiree$/.test(k)) return; try { var o = JSON.parse(localStorage.getItem(k)); (o.groups || []).forEach(function(g){ if (!D && (g.name || '').trim().toLowerCase() === n2 && g.son && (g.son.inputs || []).length) D = g.son; }); } catch(e){} });
    if (raw || !D) return raw ? D : ''; var h = '<h2>Input list</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Stage box</th><th>Remarque</th></tr></thead><tbody>';
    D.inputs.forEach(function(r, i){ h += '<tr><td>' + (i + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc([r.sb, r['in']].filter(Boolean).join(' ')) + '</td><td>' + esc(r.note || '') + '</td></tr>'; });
    h += '</tbody></table>'; var M = (D.mixes || []).filter(function(x){ return x.who || x.spk || x.want; });
    if (M.length) h += '<h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Ce qu\'il veut entendre</th><th>Sortie</th></tr></thead><tbody>' + M.map(function(x){ return '<tr><td>' + x.n + '</td><td>' + esc(x.who) + '</td><td>' + esc(x.spk) + '</td><td>' + esc(x.want || '') + '</td><td>' + esc(x.out || 'Aux ' + x.n) + '</td></tr>'; }).join('') + '</tbody></table>';
    return h; }
  // page de garde du dossier de soirée : horaires, sommaire, points à vérifier
  function dossierCover(){ var SO = window.SOIREE && SOIREE.load(), dt = ($('#plDate') || {}).value || '', G = SO ? SO.groups : [{ name: ($('#plGroup') || {}).value || '' }];
    var h = '<h2>Soirée' + (dt ? ' du ' + esc(dt.split('-').reverse().join('/')) : '') + '</h2><table><thead><tr><th>#</th><th>Groupe</th><th>Balance</th><th>Set</th><th>Entrées son</th><th>Setlist</th><th>Contact</th></tr></thead><tbody>';
    G.forEach(function(g, i){ var lt = g.lt || {}, ns = g.son && g.son.inputs ? g.son.inputs.length : 0; if (!ns){ var sx = dossierSon(g.name, true); ns = sx ? sx.inputs.length : 0; }
      var lib = libLoad()[(g.name || '').trim().toLowerCase()], f = lib && lib.fiche;
      h += '<tr><td>' + (i + 1) + '</td><td><b>' + esc(g.name || '') + '</b></td><td>' + esc(g.bal || '') + '</td><td>' + esc(g.set || '') + '</td><td>' + (ns || '—') + '</td><td>' + ((lt.sl || []).length ? lt.sl.length + ' morceaux' : '—') + '</td><td>' + esc(f ? [f.ct, f.tel].filter(Boolean).join(' · ') : '') + '</td></tr>'; });
    h += '</tbody></table>';
    var w = []; if (window.PATCHDOC){ var ck = PATCHDOC.check(PATCHDOC.rows()).filter(function(x){ return x[0] === 'bad'; }); if (ck.length) w.push(ck.length + ' erreur(s) de patch (doublons / chevauchements)'); }
    G.forEach(function(g){ if (!g.bal && SO) w.push('« ' + (g.name || '?') + ' » : pas d\'heure de balance'); if (!g.set && SO) w.push('« ' + (g.name || '?') + ' » : pas d\'heure de set'); });
    if (w.length) h += '<h2>À vérifier</h2><ul>' + w.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ul>';
    var tl = SO && SO.groups.filter(function(g){ return g.tl; }).map(function(g){ return g.name; }), ts = SO && SO.groups.filter(function(g){ return g.ts; }).map(function(g){ return g.name; });
    h += '<h2>Contenu</h2><p>Feuille de route · changements de plateau · une page par groupe : horaires, contact, besoins, input list et retours, consignes lumière et setlist'
      + (!SO || (tl && tl.length) ? ' · plan de feux, implantation' + (tl && tl.length ? ' (' + esc(tl.join(', ')) + ')' : '') + ' et patch complet' : ' · pas de plan de feux ni de patch : aucun groupe ne vient avec son lighteux')
      + (ts && ts.length ? ' · sondier(s) du groupe : ' + esc(ts.join(', ')) + ' (PDF du patch son à part, bouton 🖨 PDF sondier)' : '') + ' · QR code du plan.</p>';
    return h; }
  window.DOSSIER_SON = dossierSon;
  // dossier de soirée : tout ce qu'il faut savoir d'un groupe sur une page (horaires, contact, besoins, son, lumière, setlist)
  function lsKeys(){ var o = []; try { for (var i = 0; i < localStorage.length; i++) o.push(localStorage.key(i)); } catch(e){} return o; }   // marche aussi avec le stockage de la démo
  // consignes / setlist d'un groupe prises dans la soirée de l'autre page (vue depuis la page son)
  function otherLt(nm){ var pre = PL.KEY.split('-')[0] + '-', n2 = (nm || '').trim().toLowerCase(), r = null;
    lsKeys().forEach(function(k){ if (r || k === SOK || k.indexOf(pre) || !/-soiree$/.test(k)) return; try { (JSON.parse(localStorage.getItem(k)).groups || []).forEach(function(g){ if (!r && (g.name || '').trim().toLowerCase() === n2 && g.lt) r = g.lt; }); } catch(e){} });
    return r; }
  function slLong(lt){ var L = ((lt && lt.sl) || []).filter(function(r){ return r.some(Boolean); }); return L.reduce(function(a, r){ return a + 1 + ((r[3] || '').length > 45 ? .6 : 0); }, 0) > 9; }   // setlist trop longue pour le bas de la page du groupe : page à part   // setlist trop longue pour la page du groupe : page à part
  function groupPage(g, i, parts){ var nm = g.name || ('Groupe ' + (i + 1)), lib = libLoad()[(nm || '').trim().toLowerCase()], f = (lib && lib.fiche) || {};
    var son = window.PAGE_MODE === 'son' ? g.son : (g.son && g.son.inputs && g.son.inputs.length ? g.son : dossierSon(nm, true)), lt = g.lt || otherLt(nm) || {};
    var h = '<div class="gp-top">' + (g.arr ? '<span>Arrivée ' + esc(g.arr) + '</span>' : '') + '<span><b>' + (g.bal ? 'Balance ' + esc(g.bal) : 'Balance ?') + '</b></span><span><b>' + (g.set ? 'Set ' + esc(g.set) : 'Set ?') + '</b></span>'
      + ((f.ct || f.tel || f.mail) ? '<span>Contact : ' + esc([f.ct, f.tel, f.mail].filter(Boolean).join(' · ')) + '</span>' : '')
      + (g.tl ? '<span class="gp-b">🎛 Lighteux du groupe</span>' : '<span>Lumière : régie ' + esc(SHORT) + '</span>') + (g.ts ? '<span class="gp-b">🎚 Sondier du groupe</span>' : '<span>Son : régie ' + esc(SHORT) + '</span>') + '</div>';
    var x = [['Backline', f.bl], ['Électricité sur scène', f.pw], ['Placement', f.plt]].filter(function(a){ return a[1]; });
    if (x.length) h += x.map(function(a){ return '<div class="gp-x"><b>' + a[0] + ' :</b> ' + esc(a[1]) + '</div>'; }).join('');
    var L = '', R = '';
    if (son && son.inputs && son.inputs.length){ L += '<h2>Input list · ' + son.inputs.length + ' entrées</h2><table><thead><tr><th>#</th><th>Source</th><th>Micro / DI</th><th>Pied</th><th>48 V</th><th>Entrée</th></tr></thead><tbody>'
        + son.inputs.map(function(r, k){ return '<tr><td>' + (k + 1) + '</td><td>' + esc(r.src) + '</td><td>' + esc(r.mic) + '</td><td>' + esc(r.pied) + '</td><td>' + (r.ph ? '48 V' : '') + '</td><td>' + esc([r.sb, r['in']].filter(Boolean).join(' ')) + '</td></tr>'; }).join('') + '</tbody></table>';
      var M = (son.mixes || []).filter(function(m){ return m.who || m.spk || m.want; });
      if (M.length) L += '<h2>Retours</h2><table><thead><tr><th>Ligne</th><th>Pour</th><th>Enceinte(s)</th><th>Il veut entendre</th></tr></thead><tbody>' + M.map(function(m){ return '<tr><td>' + m.n + '</td><td>' + esc(m.who) + '</td><td>' + esc(m.spk) + '</td><td>' + esc(m.want || '') + '</td></tr>'; }).join('') + '</tbody></table>'; }
    else L += '<h2>Son</h2><p class="note">Pas d\'input list.</p>';
    if (window.FICHE_LT){ R = FICHE_LT(slLong(lt) ? { tags: lt.tags, n: lt.n } : lt) || ''; if (slLong(lt)) R += '<h2>Setlist</h2><p class="note">' + lt.sl.filter(function(r){ return r.some(Boolean); }).length + ' morceaux : page suivante.</p>'; }
    if (!R) R = '<h2>Lumière</h2><p class="note">Pas de consignes ni de setlist.</p>';
    if (son && son.note) R += '<h2>Notes son</h2><p style="white-space:pre-wrap">' + esc(son.note) + '</p>';
    if (parts) return { top: h, son: L, lum: R };
    return h + '<div class="gp-cols"><div>' + L + '</div><div>' + R + '</div></div>'; }
  // PDF pour le sondier d'un groupe : son patch, ses retours (et le plateau son vu de la page son)
  function printSondier(gi){ window.SONDIER = gi; printFiche(); }
  window.PRINT_SONDIER = printSondier;
  function makeFiche(){
    var DOS = window.DOSSIER; window.DOSSIER = false; var SND = window.SONDIER; window.SONDIER = null;
    if (SND != null) return ficheSondier(SND);
    var wasPL = PL.on, wasSel = PL.sel, wasDark = window.THEME && THEME.isDark && THEME.isDark(), view = svgs.grill.hasAttribute('hidden') ? 'sol' : 'grill';
    if (!wasPL) clear();
    var fiche = $('#fiche') || el('div', { id: 'fiche' }, document.body);
    fiche.innerHTML = '';
    // implantation enregistrée ?
    var impl = null; try { var d = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); if (d && d.items) impl = d; } catch(e){}
    if (window.PAGE_MODE === 'son' && !impl) impl = { group: $('#plGroup').value, date: $('#plDate').value };
    var grp = impl && impl.group ? impl.group : '';
    // page 1 : grill
    var SONP = window.PAGE_MODE === 'son';
    if (DOS) el('div', { 'class': 'fp' }, fiche, header('Dossier technique de la soirée') + dossierCover());
    if (window.FICHE_ROUTE){ var rh = FICHE_ROUTE(); if (rh) el('div', { 'class': 'fp' }, fiche, header('Feuille de route') + rh); }
    // dossier : plan de feux et patch seulement si un groupe vient avec son lighteux (sinon la régie maison les a déjà)
    var SO0 = window.SOIREE && SOIREE.load(), TL = !DOS || !SO0 || SO0.groups.some(function(g){ return g.tl; });
    if (!SONP && TL){ var p1 = el('div', { 'class': 'fp pl' }, fiche, header('Plan grill' + (grp ? ' · ' + grp : '')));
    p1.appendChild(cloneSvg(svgs.grill)); p1.insertAdjacentHTML('beforeend', legendHTML()); }
    // soirée : une page plateau (+ son) par groupe, après l'ordre de passage
    var SO = window.SOIREE && SOIREE.load(); if (SO) snap(SO.groups[SO.cur]);
    var many = SO && SO.groups.length > 1;
    if (many){
      var po = el('div', { 'class': 'fp' }, fiche, header('Soirée · ordre de passage'));
      po.insertAdjacentHTML('beforeend', '<table><thead><tr><th>#</th><th>Groupe</th><th>Balance</th><th>Set</th><th>Plateau</th>' + (window.SON ? '<th>Entrées</th>' : '') + '</tr></thead><tbody>' + SO.groups.map(function(g, i){
        var n = g.impl && g.impl.items ? g.impl.items.length : 0; return '<tr><td>' + (i + 1) + '</td><td>' + esc(g.name || '') + '</td><td>' + esc(g.bal || '') + '</td><td>' + esc(g.set || '') + '</td><td>' + n + ' éléments</td>' + (window.SON ? '<td>' + (g.son ? g.son.inputs.length : 0) + '</td>' : '') + '</tr>'; }).join('') + '</tbody></table>');
      if (window.FICHE_CHG){ var chh = FICHE_CHG(); if (chh) el('div', { 'class': 'fp' }, fiche, header('Changements de plateau') + chh); }
    }
    var keepItems = PL.items, keepG = $('#plGroup').value, keepD = $('#plDate').value;
    (many ? SO.groups : [null]).forEach(function(g, gi){
      var im = g ? g.impl : impl, nm = g ? (g.name || '') : grp;
      // dossier : sans lighteux, le plan du groupe montre seulement le plateau (musiciens, instruments, pratos), sans les projecteurs
      // dossier : une seule page par groupe, plan du plateau à gauche (sans projecteurs si pas de lighteux), tout le reste à droite
      var stageOnly = DOS && g && !g.tl && !SONP, p2, gR = null;
      if (DOS && g){ p2 = el('div', { 'class': 'fp gp2' }, fiche); }
      else p2 = el('div', { 'class': 'fp pl' }, fiche);
      if (im || g){
        if (!PL.on){ show('sol'); plSet(true); }
        if (g){ PL.items = im && im.items ? JSON.parse(JSON.stringify(im.items)) : (SONP ? [] : plBase()); }
        if (stageOnly) PL.items = PL.items.filter(function(it){ return T[it.t] && T[it.t].deco; });
        window.SON_FOR = g ? { n: g.name || '', i: SO.groups.indexOf(g) } : null; window.SON_GHOST_FORCE = !!(DOS && g);
        PL.sel = -1; PL.msel = []; plDraw(); window.SON_FOR = null; window.SON_GHOST_FORCE = false;
        p2.innerHTML = header((SONP ? 'Plateau son' : stageOnly ? 'Plateau · musiciens et instruments' : 'Implantation sol') + (nm ? ' · ' + nm : '') + (g && (g.bal || g.set) ? ' · ' + [g.bal ? 'balance ' + g.bal : '', g.set ? 'set ' + g.set : ''].filter(Boolean).join(' · ') : (im && im.date ? ' · ' + im.date.split('-').reverse().join('/') : '')));
        if (DOS && g){ var gp = groupPage(g, gi, true); p2.innerHTML = header((gi + 1) + ' · ' + (nm || 'Groupe'));
          // nom du groupe en grand, horaires et contacts ; plan au plus grand à gauche, input list et retours à droite ; consignes, notes et setlist en bas
          p2.insertAdjacentHTML('beforeend', '<div class="gp2-n">' + (gi + 1) + ' · ' + esc(nm || 'Groupe') + '</div>' + gp.top);
          var w2 = el('div', { 'class': 'gp2-w' }, p2), lc = el('div', { 'class': 'gp2-l' }, w2); gR = el('div', { 'class': 'gp2-r' }, w2);
          el('div', { 'class': 'gp2-t' }, lc).textContent = SONP ? 'Plateau son' : stageOnly ? 'Plateau · musiciens et instruments' : 'Implantation sol (avec projecteurs)'; lc.appendChild(cloneSvg(svgs.sol)); gR.innerHTML = gp.son;
          el('div', { 'class': 'gp2-b' }, p2).innerHTML = gp.lum;
          var ltx = g.lt || otherLt(nm); if (slLong(ltx) && window.FICHE_LT) el('div', { 'class': 'fp' }, fiche, header('Setlist · ' + (nm || 'Groupe')) + FICHE_LT({ sl: ltx.sl })); }
        else p2.appendChild(cloneSvg(svgs.sol));
        var nh = stageOnly || gR ? '' : needsHTML(PL.items), ph = stageOnly || gR ? '' : parcHTML(PL.items); if (nh || ph) p2.insertAdjacentHTML('beforeend', '<div class="side"><div>' + nh + '</div><div>' + ph + '</div></div>'); var eh = stageOnly || gR || !window.ELEC_HTML ? '' : ELEC_HTML(PL.items); if (eh) p2.insertAdjacentHTML('beforeend', '<div>' + eh + '</div>');
      } else {
        p2.innerHTML = header('Plan sol (encodage de base)');
        p2.appendChild(cloneSvg(svgs.sol));
      }
      if (DOS && g) return;   // consignes, setlist et son : déjà sur la page du groupe
      if (!SONP && window.FICHE_LT){ var lh = FICHE_LT(g ? g.lt : LIGHT.get()); if (lh) el('div', { 'class': 'fp' }, fiche, header('Consignes lumière' + (nm ? ' · ' + nm : '')) + lh); }
      if (window.FICHE_SON){ var sh = FICHE_SON(g ? g.son : null); if (sh) el('div', { 'class': 'fp' }, fiche, header('Son' + (nm ? ' · ' + nm : '')) + sh); }
      else if (DOS){ var sh3 = dossierSon(nm); if (sh3) el('div', { 'class': 'fp' }, fiche, header('Son' + (nm ? ' · ' + nm : '')) + sh3); }
    });
    if (PL.on){ PL.items = keepItems; $('#plGroup').value = keepG; $('#plDate').value = keepD; if (!wasPL) plSet(false); else { PL.sel = wasSel; plDraw(); } }
    // page 3 : patch + stock
    if (!SONP && TL){ var p3 = el('div', { 'class': 'fp' }, fiche, header('Patch complet'));
    var tbl = $('#patch table'); if (tbl){ var tc = tbl.cloneNode(true); tc.removeAttribute('class'); tc.querySelectorAll('[class]').forEach(function(n){ n.removeAttribute('class'); }); tc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); p3.appendChild(tc); }
    var st = $('#stock'); if (st && !st.hidden && $('#stockt')){ var s2 = el('div', null, p3, '<h2>Parc LED en stock</h2>'); var sc = $('#stockt').cloneNode(true); sc.removeAttribute('id'); sc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); s2.appendChild(sc); }
    }
    var fq = window.FICHE_QR; if (fq){ var qmm = Math.max(40, Math.min(110, Math.round((fq.n + 8) * 0.55))), pq = el('div', { 'class': 'fp' }, fiche, header('Plan interactif'));
      var qd = el('div', { 'class': 'fqr' }, pq, fq.svg + '<p><b>' + esc(fq.cap) + '</b> sur un téléphone ou une tablette : scanner ce QR code avec l\'appareil photo.</p><p>Implantation, focus, patch' + (window.PAGE_MODE === 'son' ? ', input list, micros' : ', consignes, setlist') + ' : tout se retrouve à jour et modifiable.</p>' + (fq.exp ? '<p>Valable jusqu\'au <b>' + esc(new Date(fq.exp).toLocaleString('fr-FR', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })) + '</b>, puis périmé. Sans le wifi ni les contacts privés.</p>' : ''));
      qd.querySelector('svg').setAttribute('style', 'width:' + qmm + 'mm;height:' + qmm + 'mm'); }
    show(view);
    return { dark: wasDark, grp: grp, dos: DOS };
  }
  function ficheSondier(gi){ var SO = window.SOIREE && SOIREE.load(), SONP = window.PAGE_MODE === 'son', view = svgs.grill.hasAttribute('hidden') ? 'sol' : 'grill';
    if (SO) snap(SO.groups[SO.cur]); var g = SO ? SO.groups[gi] : { name: ($('#plGroup') || {}).value || '', son: window.SON ? SON.get() : null }, nm = (g && g.name) || '';
    var fiche = $('#fiche') || el('div', { id: 'fiche' }, document.body); fiche.innerHTML = '';
    var son = SONP ? (window.FICHE_SON ? FICHE_SON(g.son || { inputs: [], mixes: [] }) : '') : dossierSon(nm);
    var top = '<div class="gp-top">' + (g.bal ? '<span><b>Balance ' + esc(g.bal) + '</b></span>' : '') + (g.set ? '<span><b>Set ' + esc(g.set) + '</b></span>' : '') + '<span>' + esc(SHORT) + '</span></div>';
    el('div', { 'class': 'fp' }, fiche, header('Patch son · ' + (nm || 'groupe')) + top + (son || '<p>Pas encore d\'input list pour ce groupe.</p>'));
    if (SONP && g.impl && g.impl.items){ var keep = PL.items, wasOn = PL.on; if (!PL.on){ show('sol'); plSet(true, true); } PL.items = JSON.parse(JSON.stringify(g.impl.items)); window.SON_FOR = { n: nm, i: gi }; PL.sel = -1; PL.msel = []; plDraw(); window.SON_FOR = null;
      var pp = el('div', { 'class': 'fp pl' }, fiche, header('Plateau son · ' + nm)); pp.appendChild(cloneSvg(svgs.sol)); PL.items = keep; if (!wasOn) plSet(false); else plDraw(); }
    show(view);
    return { dark: false, grp: nm, dos: false, snd: true }; }
  function printFiche(){
    ficheQR().then(function(){ printFiche0(); });
  }
  function ficheQR(){ return loadQR().then(function(){ return qrLink(true); }).then(function(r){ window.FICHE_QR = r.fit === false ? null : { svg: qrSvg(r.url), n: QRN, exp: qrExp(), cap: r.part ? 'Plan de « ' + (r.name || 'ce groupe') + ' »' : 'Ouvrir ce plan' }; }).catch(function(){ window.FICHE_QR = null; }); }
  window.FICHE_QR_PREP = ficheQR;
  window.QR_LINK_PDF = function(){ return qrLink(true); };
  function printFiche0(){
    var info = { dark: window.THEME && THEME.isDark && THEME.isDark() };
    if (info.dark) THEME.set(false);
    info = Object.assign(info, makeFiche());
    var oldTitle = document.title;
    document.title = (info.snd ? 'Patch son ' : info.dos ? 'Dossier technique ' : window.PAGE_MODE === 'son' ? 'Fiche plateau son ' : 'Fiche technique ') + SHORT + (info.grp ? ' — ' + info.grp : '') + ' — ' + new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
    document.body.classList.add('print-fiche');
    var done = false;
    function after(){ if (done) return; done = true; document.body.classList.remove('print-fiche'); document.title = oldTitle; if (info.dark) THEME.set(true); window.removeEventListener('afterprint', after); }
    window.addEventListener('afterprint', after);
    setTimeout(function(){ window.print(); setTimeout(after, 1500); }, 60);
  }
  window.makeFiche = makeFiche;
  var tb = $('#themeBtn');
  if (tb){
    var fb = el('button', { 'class': 'theme-btn x-fiche', id: 'ficheBtn', type: 'button', title: 'Fiche technique : plan grill, implantation sol, besoins de la compagnie et patch — « Enregistrer en PDF » dans la fenêtre d\'impression' });
    fb.textContent = '📄 Fiche technique PDF'; fb.onclick = printFiche;
    tb.parentNode.insertBefore(fb, tb.nextSibling);
    var shb = el('button', { 'class': 'theme-btn x-fiche', id: 'shareBtn', type: 'button', title: 'Copier un lien qui contient l\'implantation sol et les focus modifiés (grill et sol)' });
    shb.textContent = '🔗 Lien du plan'; shb.onclick = shareLink;
    fb.parentNode.insertBefore(shb, fb.nextSibling);
  }

  /* ════════ 4. HORS LIGNE ════════ */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && BASE){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(function(){});
    });
    function net(){ var off = !navigator.onLine; document.body.classList.toggle('offline', off); if (off) toast('Hors ligne : le plan reste consultable, les modifications restent dans ce navigateur.', [], 5000); }
    window.addEventListener('offline', net);
  }

  // ═══ 19 · Plan : annuler / rétablir (Ctrl+Z / Ctrl+Y), copier / couper / coller (Ctrl+C / X / V) ═══
  if (typeof PL !== 'undefined' && typeof plSave === 'function' && typeof plDraw === 'function' && $('#plReset')){
    var UH = { u: [], r: [], lu: [], lr: [], cur: JSON.stringify(PL.items), t: 0, g: null, mute: false };   // lu / lr : heure de chaque action (pour l'historique « Oops »)
    function grpId(){ try { var o = soLoad(); return o ? o.cur + ':' + (o.groups[o.cur] || {}).name : PL.KEY; } catch(e){ return PL.KEY; } }
    UH.g = grpId();
    function uhInit(){ UH.u = []; UH.r = []; UH.lu = []; UH.lr = []; UH.cur = JSON.stringify(PL.items); UH.g = grpId(); uhBtns(); }
    if (typeof plLoad === 'function'){ var _plU = plLoad; plLoad = function(){ var r = _plU.apply(this, arguments); uhInit(); return r; }; }
    if (document.readyState === 'complete') setTimeout(uhInit, 0); else window.addEventListener('load', function(){ setTimeout(uhInit, 0); });
    function uhBtns(){ if (!UB) return; UB.u.disabled = !UH.u.length; UB.r.disabled = !UH.r.length; }
    var _psU = plSave; plSave = function(){ _psU.apply(this, arguments); if (UH.mute) return;
      var now = JSON.stringify(PL.items), g = grpId();
      if (g !== UH.g){ UH.g = g; UH.u = []; UH.r = []; UH.lu = []; UH.lr = []; UH.cur = now; uhBtns(); return; }   // autre groupe : nouvel historique
      if (now === UH.cur) return;
      var t = Date.now(); if (t - UH.t > 450 || !UH.u.length){ UH.u.push(UH.cur); UH.lu.push(t); if (UH.u.length > 80){ UH.u.shift(); UH.lu.shift(); } UH.t = t; }  // rafale < 0,45 s = une seule étape
      UH.cur = now; UH.r = []; UH.lr = []; uhBtns(); if (window.OOPS_REFRESH) OOPS_REFRESH(); };
    function uhGo(from, to, lbl, quiet){ if (!from.length) return; to.push(UH.cur); UH.cur = from.pop(); var lf = from === UH.u ? UH.lu : UH.lr, lt = to === UH.u ? UH.lu : UH.lr; lt.push(lf.pop()); PL.items = JSON.parse(UH.cur); PL.sel = -1; PL.msel = [];
      UH.mute = true; try { plSave(); plDraw(); } finally { UH.mute = false; } UH.cur = JSON.stringify(PL.items); UH.t = 0; uhBtns(); if (!quiet) toast(lbl, [], 1400); if (window.OOPS_REFRESH) OOPS_REFRESH(); }
    function undo(){ uhGo(UH.u, UH.r, '↶ Annulé'); } function redo(){ uhGo(UH.r, UH.u, '↷ Rétabli'); }
    // presse-papiers (gardé dans le navigateur : on peut coller dans un autre groupe de la même salle)
    var CLK = 'pl-clip:' + PL.KEY, pasteN = 0;
    function copy(cut){ var t = typeof plTeam === 'function' ? plTeam() : (PL.sel >= 0 ? [PL.sel] : []); if (!t.length){ toast('Sélectionne d’abord un ou plusieurs appareils.', [], 1800); return; }
      var items = t.map(function(j){ return JSON.parse(JSON.stringify(PL.items[j])); }); try { localStorage.setItem(CLK, JSON.stringify(items)); } catch(e){} pasteN = 0;
      if (cut){ if (typeof plDelAll === 'function') plDelAll(); else { PL.items.splice(t[0], 1); PL.sel = -1; plSave(); plDraw(); } }
      toast((cut ? '✂ Coupé' : '⧉ Copié') + ' : ' + items.length + ' appareil' + (items.length > 1 ? 's' : ''), [], 1400); }
    function paste(){ var items; try { items = JSON.parse(localStorage.getItem(CLK) || 'null'); } catch(e){} if (!items || !items.length){ toast('Rien à coller.', [], 1400); return; }
      pasteN++; var start = PL.items.length;
      items.forEach(function(it){ if (it.t !== 'ext' && typeof T !== 'undefined' && !T[it.t]) return; var c = JSON.parse(JSON.stringify(it)); c.x += 30 * pasteN; c.y += 20 * pasteN; c.fid = null; if (c.t !== 'ext') c.addr = '';
        PL.items.push(c); if (window.PL_AUTOADDR) PL_AUTOADDR(c); });
      var n = PL.items.length - start; if (!n) return; PL.msel = n > 1 ? Array.apply(null, Array(n)).map(function(_, k){ return start + k; }) : []; PL.sel = PL.items.length - 1;
      plSave(); plDraw(); toast('📋 Collé : ' + n + ' appareil' + (n > 1 ? 's' : '') + (window.PL_AUTOADDR ? ', adresses libres attribuées' : ''), [], 1800); }
    document.addEventListener('keydown', function(ev){ if (!(ev.ctrlKey || ev.metaKey) || ev.altKey) return; var a = document.activeElement;
      if (a && (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.isContentEditable)) return;   // dans un champ : annuler/copier natifs
      var k = ev.key.toLowerCase();
      if (k === 'z' && !ev.shiftKey){ ev.preventDefault(); undo(); }
      else if (k === 'y' || (k === 'z' && ev.shiftKey)){ ev.preventDefault(); redo(); }
      else if (k === 'c'){ if (window.getSelection && String(getSelection())) return; ev.preventDefault(); copy(false); }
      else if (k === 'x'){ ev.preventDefault(); copy(true); }
      else if (k === 'v'){ ev.preventDefault(); paste(); }
      else if (k === 'd' && typeof plDupAll === 'function'){ ev.preventDefault(); plDupAll(); } });
    // boutons (tactile)
    // ── historique « Oops » : liste des actions, clic = revenir à ce point ──
    function oName(it){ if (!it) return '?'; var tt = typeof T !== 'undefined' && T[it.t];
      if (it.t === 'mus') return (it.lbl || 'Musicien'); if (it.t === 'prato') return 'Prato'; if (it.t === 'ext') return it.lbl || 'Source';
      return ((tt && tt.n) || it.t).replace(/^(Robe|Chauvet|Martin|OXO|Starway|Elation|Look Solutions|Eurolite|Briteq|DTS|Showtec|Prolights|Cameo) /, '') + (it.fid ? ' #' + it.fid : (it.addr ? ' ' + it.addr : '')); }
    function oDiff(a, b){ var A, B; try { A = JSON.parse(a); B = JSON.parse(b); } catch(e){ return 'Modification'; }
      var key = function(it){ return it.uid || null; }, ka = {}, kb = {};
      A.forEach(function(it, i){ if (key(it)) ka[key(it)] = it; }); B.forEach(function(it){ if (key(it)) kb[key(it)] = it; });
      var add = [], del = [], kinds = {};
      function cmp(x, y){ if (x.x !== y.x || x.y !== y.y) (kinds.Déplacé = kinds.Déplacé || []).push(y);
        else if ((x.rot || 0) !== (y.rot || 0)) (kinds.Tourné = kinds.Tourné || []).push(y);
        else if ((x.addr || '') !== (y.addr || '') || (x.uni || '') !== (y.uni || '')) (kinds['Patch modifié'] = kinds['Patch modifié'] || []).push(y);
        else if ((x.lbl || '') !== (y.lbl || '') || (x.ins || '') !== (y.ins || '')) (kinds.Renommé = kinds.Renommé || []).push(y);
        else if ((x.lk || '') !== (y.lk || '')) (kinds[y.lk ? 'Lié' : 'Délié'] = kinds[y.lk ? 'Lié' : 'Délié'] || []).push(y);
        else if (!!x.perm !== !!y.perm) (kinds[y.perm ? '📌 Toute la soirée' : '📌 Retiré de la soirée'] = kinds[y.perm ? '📌 Toute la soirée' : '📌 Retiré de la soirée'] || []).push(y);
        else if (JSON.stringify(x) !== JSON.stringify(y)) (kinds.Modifié = kinds.Modifié || []).push(y); }
      if (A.length === B.length && A.every(function(it, i){ return it.t === B[i].t; })) A.forEach(function(it, i){ cmp(it, B[i]); });
      else { var ua = A.map(function(it){ return JSON.stringify(it); }), ub = [];   // différence en multi-ensemble, puis appariement par uid des restes
        B.forEach(function(it){ var sx = JSON.stringify(it), j = ua.indexOf(sx); if (j >= 0) ua.splice(j, 1); else ub.push(it); });
        ua = ua.map(function(sx){ return JSON.parse(sx); });
        ub.forEach(function(it){ var j = -1; if (key(it)) for (var q = 0; q < ua.length; q++) if (key(ua[q]) === key(it)){ j = q; break; }
          if (j >= 0){ cmp(ua[j], it); ua.splice(j, 1); } else add.push(it); });
        del = ua; }
      var parts = [], lst = function(verb, L){ parts.push(verb + ' ' + (L.length === 1 ? oName(L[0]) : L.length + ' éléments')); };
      if (kinds.Modifié && kinds.Modifié.length > 8){ kinds['Mise à jour'] = kinds.Modifié; delete kinds.Modifié; }
      if (add.length) lst('Ajouté', add); if (del.length) lst('Supprimé', del); Object.keys(kinds).forEach(function(k){ lst(k, kinds[k]); });
      return parts.join(' · ') || 'Modification'; }
    function oopsPanel(){ if (VISITOR()) return; if (window.UI_TAB){ UI_TAB('oops'); return; }   // interface à panneaux : onglet « Oops » à droite
      var old = $('.oops-pan'); if (old){ old.remove(); window.OOPS_REFRESH = null; return; }
      var p = el('div', { 'class': 'oops-pan', style: 'position:fixed;right:12px;bottom:12px;z-index:9000;width:min(380px,92vw);max-height:60vh;overflow:auto;background:var(--paper,#F5EFE2);color:var(--ink,#1C1408);border:1.5px solid #1C1A2B;border-radius:8px;box-shadow:0 8px 24px rgba(0,0,0,.3);font:13px/1.35 system-ui,sans-serif' }, document.body);
      window.OOPS_REFRESH = function(){ oopsDraw(p, oopsPanel); }; OOPS_REFRESH(); }
    window.OOPS_INTO = function(c){ window.OOPS_REFRESH = function(){ oopsDraw(c, null); }; OOPS_REFRESH(); };
    window.OOPS_DIFF = oDiff;
    function oopsDraw(p, close){ p.innerHTML = '';
        var h = el('div', { 'class': 'oops-h', style: 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.15);position:sticky;top:0;background:inherit' }, p);
        el('b', null, h).textContent = '🕘 Oops · ' + ((function(){ try { var o = soLoad(); return o ? o.groups[o.cur].name : ''; } catch(e){ return ''; } })() || 'plan'); if (close){ var x = el('button', { type: 'button', style: 'margin-left:auto' }, h); x.textContent = '✕'; x.onclick = close; }
        var steps = [];   // du plus récent au plus ancien : rétablissables (grisés), position actuelle, annulables
        var cur = UH.cur;
        for (var i = UH.r.length - 1; i >= 0; i--){ var prev = i === UH.r.length - 1 ? cur : UH.r[i + 1]; steps.push({ redo: UH.r.length - i, t: UH.lr[i], d: oDiff(prev, UH.r[i]) }); }
        steps.reverse();
        var pos = steps.length; steps.push({ here: true });
        for (var j = UH.u.length - 1; j >= 0; j--){ var nx = j === UH.u.length - 1 ? cur : UH.u[j + 1]; steps.push({ undo: UH.u.length - j, t: UH.lu[j], d: oDiff(UH.u[j], nx) }); }
        if (steps.length === 1){ el('div', { style: 'padding:10px;opacity:.7' }, p).textContent = 'Aucune modification du plan depuis l\'ouverture de ce groupe.'; return; }
        steps.forEach(function(st){ var r = el('div', { style: 'display:flex;gap:8px;align-items:baseline;padding:5px 10px;border-bottom:1px solid rgba(0,0,0,.06);' + (st.here ? 'background:rgba(217,130,43,.18);font-weight:600' : 'cursor:pointer') + (st.redo ? ';opacity:.5' : '') }, p);
          if (st.here){ r.textContent = '▶ Plan actuel'; return; }
          el('span', { style: 'font:11px var(--fn,monospace);opacity:.7;flex:0 0 auto' }, r).textContent = st.t ? new Date(st.t).toLocaleTimeString('fr-FR') : '';
          el('span', { style: 'flex:1' }, r).textContent = st.d;
          r.title = st.undo ? 'Revenir avant cette action (annule ' + st.undo + ' étape' + (st.undo > 1 ? 's' : '') + ')' : 'Refaire jusqu\'à cette action';
          r.onclick = function(){ var n = st.undo || st.redo; for (var k = 0; k < n; k++){ if (st.undo) uhGo(UH.u, UH.r, '', true); else uhGo(UH.r, UH.u, '', true); }
            toast(st.undo ? '↶ Retour avant : ' + esc(st.d) : '↷ Rétabli : ' + esc(st.d), [], 2200); }; }); }
    var UB = null, rs = $('#plReset');
    if (rs){ UB = {}; [['u', '↶', 'Annuler (Ctrl+Z)', undo], ['r', '↷', 'Rétablir (Ctrl+Y)', redo], ['c', '⧉', 'Copier la sélection (Ctrl+C)', function(){ copy(false); }], ['v', '📋', 'Coller (Ctrl+V)', paste], ['o', '🕘 Oops', 'Historique des modifications du plan (comme Oops sur grandMA)', oopsPanel]].filter(function(b){ return b[0] !== 'o' || !VISITOR(); }).forEach(function(b){
        var x = document.createElement('button'); x.type = 'button'; x.textContent = b[1]; x.title = b[2]; x.onclick = b[3]; rs.parentNode.insertBefore(x, rs); UB[b[0]] = x; }); uhBtns(); }
  }
  /* ════════ 22. DISPOSITION PLATEAU PARTAGÉE ENTRE PAGES LUMIÈRE ET SON (même salle, même groupe) ════════ */
  if (typeof T !== 'undefined' && T.mus && typeof PL !== 'undefined'){
    var STK = 'stage:' + PL.KEY.replace(/-(implantation-sol|son-plateau)$/, ''), stEmpty = {};
    var SONPG = window.PAGE_MODE === 'son';
    var stDeco = function(it){ return (T[it.t] && T[it.t].deco) || (SONPG && it.t === 's_riser'); };
    var stName = function(){ var o = soLoad(); return ((o ? o.groups[o.cur].name : (($('#plGroup') || {}).value)) || '').trim().toLowerCase(); };
    var stGet = function(){ try { return JSON.parse(localStorage.getItem(STK) || '{}') || {}; } catch(e){ return {}; } };
    var stMine = function(){ return PL.items.filter(stDeco).map(function(it){ var c = JSON.parse(JSON.stringify(it)); delete c.fid; if (c.t === 's_riser'){ c.t = 'prato'; c.uni = 'X'; delete c.lbl; delete c.addr; } return c; }); };
    function stOut(){ var k = stName(), all = stGet(), mine = stMine(), cur = all[k] ? all[k].items : null;
      if (!mine.length && !cur) return; if (!mine.length && !stEmpty[k]) return;   // ne vide la disposition partagée que si on l'a vidée ici
      if (cur && JSON.stringify(cur) === JSON.stringify(mine)) return; all[k] = { items: mine, at: Date.now() }; try { localStorage.setItem(STK, JSON.stringify(all)); } catch(e){} }
    function stIn(){ var k = stName(), e2 = stGet()[k]; if (!e2) { stEmpty[k] = PL.items.some(stDeco); return false; }
      var mine = stMine(); stEmpty[k] = true; if (JSON.stringify(mine) === JSON.stringify(e2.items)) return false;
      var keep = PL.items.filter(function(it){ return !stDeco(it); }), pr = e2.items.filter(function(it){ return it.t === 'prato'; }).map(function(it){ var c = JSON.parse(JSON.stringify(it)); if (SONPG){ c.t = 's_riser'; c.uni = 'S'; } return c; }), mu = e2.items.filter(function(it){ return it.t !== 'prato'; });
      PL.items = pr.concat(keep, mu); PL.sel = -1; PL.msel = []; return true; }
    var _psS = plSave; plSave = function(){ _psS.apply(this, arguments); if (PL.items.some(stDeco)) stEmpty[stName()] = true; stOut(); };
    var _plS = plLoad; plLoad = function(){ _plS.apply(this, arguments); if (stIn()) setTimeout(function(){ plSave(); }, 0); };
    if (stIn()){ plSave(); plDraw(); } else stOut();
    // l'autre page ouverte dans un autre onglet : mise à jour en direct
    window.addEventListener('storage', function(ev){ if (ev.key === STK && stIn()){ plSave(); plDraw(); } });
    // soirée ouverte depuis un lien ou une sauvegarde : sa disposition plateau fait foi (on remplace celle du navigateur)
    window.STAGE_FROM = function(so, items, name){ var all = stGet(), conv = function(L){ return (L || []).filter(stDeco).map(function(it){ var c = JSON.parse(JSON.stringify(it)); delete c.fid; if (c.t === 's_riser'){ c.t = 'prato'; c.uni = 'X'; delete c.lbl; delete c.addr; } return c; }); };
      var put = function(nm, L){ var k = (nm || '').trim().toLowerCase(); all[k] = { items: conv(L), at: Date.now() }; stEmpty[k] = true; };
      if (so && so.groups) so.groups.forEach(function(g){ put(g.name, g.impl && g.impl.items); }); else put(name, items);
      try { localStorage.setItem(STK, JSON.stringify(all)); } catch(e){} };
  }

  /* ════════ 23. ◀ ▶ DE L'INSPECTEUR : élément par élément, même après un clic dans l'inspecteur ou une multi-sélection ════════ */
  if (typeof fxStep === 'function' && typeof PL !== 'undefined'){
    var _fxS = fxStep; fxStep = function(d){ if (!PL.on) return _fxS.apply(this, arguments);
      PL.msel = []; if (typeof INS !== 'undefined') INS.for = -1;
      var a = document.activeElement; if (a && a.blur && $('#inspector') && $('#inspector').contains(a)) a.blur();
      _fxS.apply(this, arguments); };   // un seul élément à la fois (le cadre du groupe lié reste affiché dans l'inspecteur)
  }

  /* ════════ 24. NOUVELLE SOIRÉE VIERGE ════════ */
  if (typeof soRender === 'function' && typeof PL !== 'undefined'){
    var NBK = PL.KEY + '-avant-nouvelle';
    function soNew(){ var o = soLoad(), nm = o ? o.groups.map(function(g){ return g.name; }).join(', ') : (($('#plGroup') || {}).value || 'le plan actuel');
      if (!confirm('Nouvelle soirée vierge ?\n\nLa soirée actuelle (' + nm + ') est mise de côté sur cet appareil : un bouton permet de la retrouver. Ta sauvegarde ☁ en ligne n\'est pas touchée.')) return;
      try { if (o) soSync(o); } catch(e){}
      var bk = {}; [SOK, PL.KEY, LK, CSK].forEach(function(k){ try { bk[k] = localStorage.getItem(k); } catch(e){} });
      if (window.SON){ bk.son = JSON.stringify(SON.get()); SON.put(null); }
      try { localStorage.setItem(NBK, JSON.stringify(bk)); } catch(e){}
      [SOK, PL.KEY, LK, CSK].forEach(function(k){ try { localStorage.removeItem(k); } catch(e){} });
      try { sessionStorage.setItem('so-new', '1'); sessionStorage.removeItem('so-open'); } catch(e){}
      location.replace(location.pathname + location.search); }
    function soBack(){ var bk = null; try { bk = JSON.parse(localStorage.getItem(NBK) || 'null'); } catch(e){} if (!bk) return;
      Object.keys(bk).forEach(function(k){ if (k === 'son'){ if (window.SON) SON.put(JSON.parse(bk.son || 'null')); return; } try { if (bk[k] == null) localStorage.removeItem(k); else localStorage.setItem(k, bk[k]); } catch(e){} });
      try { localStorage.removeItem(NBK); sessionStorage.setItem('so-open', '1'); } catch(e){} location.replace(location.pathname + location.search); }
    var _srN = soRender; soRender = function(){ _srN(); var b = el('button', { type: 'button', title: 'Repartir d\'une soirée vierge (la soirée actuelle est mise de côté)' }, null); b.textContent = '🆕 Nouvelle';
      b.onclick = soNew; var ref = Array.prototype.find.call(soBar.querySelectorAll('button'), function(x){ return /Dupliquer/.test(x.textContent); }); soBar.insertBefore(b, ref ? ref.nextSibling : null); };
    soRender();
    (function(){ var f = null; try { f = sessionStorage.getItem('so-new'); sessionStorage.removeItem('so-new'); } catch(e){} if (!f) return;
      setTimeout(function(){ toast('🆕 Soirée vierge : renomme le groupe, ajoute les autres avec « + Groupe ». « ☁ » l\'enregistrera sous un nouveau nom.', [{ t: 'Retrouver l\'ancienne', f: soBack }], 12000); }, 300); })();
  }

  /* ════════ 21. CHANGEMENT DE GROUPE FLUIDE (sans rechargement) ════════ */
  window.SO_SOFT = function(){
    var y = window.scrollY; PL.sel = -1; PL.msel = []; plLoad();
    if (window.PAGE_MODE === 'son'){ SON.reload(); soRender(); chgRender(); plDraw(); if (typeof INS !== 'undefined' && PL.on){ INS.for = -1; plInspector(); } window.scrollTo(0, y); document.dispatchEvent(new CustomEvent('so-switch')); return; }
    var lt = null; try { lt = JSON.parse(localStorage.getItem(LK) || 'null'); } catch(e){}
    if (LIGHT.set) LIGHT.set(lt);
    show('sol'); if (!PL.on) plSet(true, true); soRender(); chgRender(); plDraw();
    if (typeof INS !== 'undefined'){ INS.for = -1; plInspector(); }
    window.scrollTo(0, y); document.dispatchEvent(new CustomEvent('so-switch'));
  };

  /* ════════ 25. INTERFACE À PANNEAUX (ui.js) : API, relance, changement de plateau, lien plateau en lecture seule ════════ */
  function formUrl(nm, dt){ return BASE + (SHORT === 'Jack Jack' ? '' : 'toitoi/') + 'groupe.html?' + [nm ? 'g=' + encodeURIComponent(nm) : '', dt ? 'd=' + dt : ''].filter(Boolean).join('&'); }
  function gStat(g){   // état de la fiche d'un groupe : ok (fiche reçue ou remplie), inb (dans 📥, pas importée), wait (à relancer)
    var nm = (g.name || '').toLowerCase(), l = libLoad()[nm], lt = g.lt || {}, sn = g.son || {};
    if ((l && l.fiche) || (lt.tags && lt.tags.length) || (lt.sl && lt.sl.length) || lt.n || (sn.inputs && sn.inputs.length)) return 'ok';
    if (INB.list.some(function(x){ return (x.name || '').toLowerCase() === nm; })) return 'inb';
    return 'wait'; }
  function roPack(){ var o = soLoad(); if (o) soSync(o); var G = o ? o.groups : [snap({ name: ($('#plGroup') || {}).value || 'Groupe' })];
    var keep = {}; G.forEach(function(g){ ((g.impl && g.impl.items) || []).forEach(function(it){ if (it.lk) keep[it.uid] = 1; }); });
    return { v: 1, d: ($('#plDate') || {}).value || '', c: o ? o.cur : 0, g: G.map(function(g){ return { n: g.name || '', s: g.set || '', b: g.bal || '', i: cleanItems((g.impl && g.impl.items) || []).map(function(it){ var c = {}; for (var k in it){ if (k === '_orig' || it[k] === '' || it[k] == null) continue; c[k] = it[k]; } return c; }) }; }) }; }
  var _srUI = soRender; soRender = function(){ _srUI(); if (window.UI_FRISE) UI_FRISE(); };
  window.XUI = {
    short: SHORT, base: BASE, son: window.PAGE_MODE === 'son', esc: esc, toast: toast,
    so: function(){ return soLoad(); }, go: function(i){ var o = soLoad(); if (o && i !== o.cur) soGo(o, i); },
    render: function(){ soRender(); }, stat: gStat, inbox: function(){ return INB.list; },
    chg: function(i){ var o = soLoad(); if (!o || !o.groups[i + 1]) return ''; soSync(o); o = soLoad(); return chgHTML(o.groups[i], o.groups[i + 1], false, o.groups.slice(i + 2)); },
    form: function(i){ var o = soLoad(), g = o ? o.groups[i] : null, nm = g ? g.name : (($('#plGroup') || {}).value || ''); return { name: nm, url: formUrl(nm, ($('#plDate') || {}).value || ''), date: ($('#plDate') || {}).value || '' }; },
    // formulaire de la soirée : un seul lien / QR code, chaque groupe choisit qui il est
    soForm: function(){ var o = soLoad(), dt = ($('#plDate') || {}).value || '', G = o ? o.groups.map(function(g){ return (g.name || '').trim(); }).filter(Boolean) : [];
      // nom de la soirée : celui donné à la soirée, sinon tiré du nom de la soirée ☁ (« 2026-12-05-oktobeourfest-3 » → « Oktobeourfest 3 »)
      var sg = lsx('cloud-slug:' + PL.KEY) || '', nm = ((o && o.name) || sg.replace(/^\d{4}-\d{2}-\d{2}-?/, '').replace(/[-_]+/g, ' ')).trim().slice(0, 60); nm = nm.charAt(0).toUpperCase() + nm.slice(1);
      return { url: BASE + (SHORT === 'Jack Jack' ? '' : 'toitoi/') + 'groupe.html?' + [dt ? 'd=' + dt : '', nm ? 'n=' + encodeURIComponent(nm) : ''].concat(G.map(function(n){ return 'gs=' + encodeURIComponent(n); })).filter(Boolean).join('&'), date: dt, groups: G, name: nm, short: SHORT }; },
    qr: function(url){ return loadQR().then(function(){ return qrSvg(url); }); },
    // décaler toute la soirée de « min » minutes : balances, sets et feuille de route
    shift: function(min, what){ min = Math.round(+min || 0); if (!min) return 0; what = what || { bal: true, set: true, route: true }; var n = 0;
      var sh = function(t){ var m = /^(\d{1,2}):(\d{2})$/.exec(t || ''); if (!m) return t; var v = ((+m[1] * 60 + +m[2] + min) % 1440 + 1440) % 1440; n++; return String(Math.floor(v / 60)).padStart(2, '0') + ':' + String(v % 60).padStart(2, '0'); };
      var o = soLoad(); if (o){ o.groups.forEach(function(g){ if (what.bal){ g.bal = sh(g.bal); if (g.arr) g.arr = sh(g.arr); } if (what.set) g.set = sh(g.set); }); soSave(o); }
      if (what.route && window.ROUTE){ var R0 = ROUTE.get(); if (R0 && R0.h){ R0.h.forEach(function(r){ r[0] = sh(r[0]); r[1] = sh(r[1]); }); ROUTE.put(R0); } }
      soRender(); return n; },
    // Freebox joignable ? (null = pas configurée sur cet appareil)
    fbxPing: function(){ if (!fbxOn()) return Promise.resolve(null); var ac = window.AbortController ? new AbortController() : null, t = setTimeout(function(){ if (ac) ac.abort(); }, 5000);
      return fetch(fbxU() + '/soirees', { headers: { Authorization: 'Bearer ' + lsx('fbx-key') }, cache: 'no-store', signal: ac ? ac.signal : undefined }).then(function(r){ clearTimeout(t); return r.ok; }, function(){ clearTimeout(t); return false; }); },
    dossier: function(){ window.DOSSIER = true; printFiche(); },
    roLink: function(){ return encode(roPack()).then(function(c){ return location.origin + location.pathname + '#ro=' + c; }); }
  };
  // lien « plateau » en lecture seule pour l'équipe plateau : rien n'est enregistré sur l'appareil qui l'ouvre
  (function(){
    var m = /[#&]ro=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m || window.PAGE_MODE === 'son') return;
    window.RO_MODE = true; document.documentElement.classList.add('ro');
    var _set = Storage.prototype.setItem; Storage.prototype.setItem = function(k){ if (this === localStorage && !/^(tour-done:|regie-)|theme/.test(k)) return; return _set.apply(this, arguments); };
    Storage.prototype.removeItem = (function(_rm){ return function(k){ if (this === localStorage && !/^(tour-done:)/.test(k)) return; return _rm.apply(this, arguments); }; })(Storage.prototype.removeItem);
    decode(m[1]).then(function(d){ d = cleanDeep(d, 0); if (!d || !Array.isArray(d.g) || !d.g.length) throw 0;
      var G = d.g.slice(0, 30).map(function(g){ return { n: String(g.n || '').slice(0, 80), s: String(g.s || '').slice(0, 8), b: String(g.b || '').slice(0, 8), i: cleanItems(g.i) }; });
      var bar = el('div', { id: 'roBar', 'class': 'so-bar ro-bar' }), pa = $('.plot-area'); if (pa) pa.insertBefore(bar, pa.firstChild);
      var cur = Math.min(G.length - 1, Math.max(0, +d.c || 0));
      function showG(i){ cur = i; var it = G[i].i; window.plLoad = function(){ PL.items = JSON.parse(JSON.stringify(it)); };
        var hv = document.documentElement.classList.contains('visitor'); document.documentElement.classList.remove('visitor');
        try { show('sol'); PL.on = false; plSet(true); } finally { if (hv) document.documentElement.classList.add('visitor'); }
        bar.innerHTML = ''; el('span', { 'class': 'so-l' }, bar).textContent = 'Plateau' + (d.d ? ' · ' + d.d : '') + ' (lecture seule)';
        G.forEach(function(g, k){ var b = el('button', { type: 'button', 'class': 'so-t' + (k === cur ? ' on' : '') }, bar); b.textContent = (k + 1) + ' · ' + (g.n || 'Groupe ' + (k + 1)) + (g.s ? ' · ' + g.s : ''); b.onclick = function(){ showG(k); }; }); }
      showG(cur);
    }).catch(function(){ toast('Lien plateau abîmé.', [], 6000); });
  })();

  /* ════════ 26. GRILL EN FANTÔME SUR LE PLAN SOL (option) ════════ */
  if (typeof svgs !== 'undefined' && svgs.sol && typeof F !== 'undefined' && typeof sym === 'function'){
    var GG = (function(){ try { return localStorage.getItem('grill-ghost') === '1'; } catch(e){ return false; } })();
    function grillGhost(){ var old = svgs.sol.querySelector('#grill-ghost'); if (old) old.remove(); if (!GG) return;
      var gg = e('g', { id: 'grill-ghost', 'pointer-events': 'none', opacity: '.35' }); svgs.sol.insertBefore(gg, svgs.sol.firstChild.nextSibling);
      /* la structure du grill (truss, perches, emprise), pas les projecteurs : tout ce qui précède la couche des projos dans le plan grill */
      var src = svgs.grill; if (!src) return;
      for (var n = src.firstElementChild; n; n = n.nextElementSibling){ var cl = n.getAttribute('class') || '';
        if (/focus-layer|fixture-group/.test(cl)) break; if (!/^(line|rect|path|circle|ellipse|polyline|polygon)$/i.test(n.tagName)) continue;
        var c = n.cloneNode(true); c.removeAttribute('id'); gg.appendChild(c); } }
    // matériel fixe de la salle : 2 subs d&b 27S-SUB (15" cardio) en avant-scène jardin et cour (Toï Toï)
    function salleFixe(){ var old = svgs.sol.querySelector('#salle-fixe'); if (old) old.remove(); if (SHORT !== 'Toï Toï') return;
      var sg = e('g', { id: 'salle-fixe', 'pointer-events': 'none' }); svgs.sol.appendChild(sg);
      [[400, 'jardin'], [1124, 'cour']].forEach(function(q){ var x = q[0], w = 60, d = 64, y = 490;   // dans les débords, contre le bord de la découpe, juste devant le bord de scène
        e('rect', { x: x - w / 2, y: y, width: w, height: d, rx: 3, fill: '#2B2B2B', stroke: '#111', 'stroke-width': 1 }, sg);
        e('circle', { cx: x, cy: y + d / 2 + 4, r: 19, fill: 'none', stroke: '#777', 'stroke-width': 1 }, sg);
        txt(sg, x, y + 12, 'SUB', { fs: 9, fill: '#EEE', fw: 600 }); txt(sg, x, y + d + 12, '27S-SUB ' + q[1], { fs: 8, fill: '#555' }); }); }
    var _pdG = plDraw; plDraw = function(){ _pdG.apply(this, arguments); grillGhost(); salleFixe(); };
    if (!VISITOR()){ var _srGG = soRender; soRender = function(){ _srGG(); var l = el('label', { 'class': 'gg-tg', title: 'Projecteurs du grill en transparence sur le plan sol' }, soBar), c = el('input', { type: 'checkbox' }, l); c.checked = GG;
      l.appendChild(document.createTextNode(' grill en fantôme')); c.onchange = function(){ GG = c.checked; try { localStorage.setItem('grill-ghost', GG ? '1' : '0'); } catch(er){} grillGhost(); }; if (window.UI_FRISE) UI_FRISE(); };
    soRender(); }
    grillGhost(); salleFixe();
  }

  /* ════════ 27. SOIRÉE EN DIRECT : enregistrement automatique sur la Freebox + modifications des autres appareils ════════
     Actif quand une soirée ☁ est ouverte dans l'onglet (nom + mot de passe connus) et que la Freebox est réglée.
     Chaque modif est enregistrée ~2 s après ; les versions des autres arrivent par attente longue (/wait).
     Fusion à trois voies (dernière version commune / ici / en ligne) : par projecteur (uid), par groupe, par champ ;
     seul un même élément modifié des deux côtés garde la modif la plus récente. Le groupe affiché reste propre à chaque appareil. */
  (function(){
    if (!window.PL || !PL.KEY || (window.RO_MODE && !window.GUEST_RO)) return;
    try { if (sessionStorage.getItem('demo-mode') === '1') return; } catch(e){}
    var LV = { slug: null, pass: null, last: null, etag: '', dirtyAt: 0, saving: false, err: '', at: 0, ro: false, name: '', on: false, wait: true, pend: null };
    var EQ = function(a, b){ return JSON.stringify(a) === JSON.stringify(b); };
    function isO(v){ return v !== null && typeof v === 'object' && !Array.isArray(v); }
    function idKey(arrs){ var ks = ['uid', 'id', 'name'];
      for (var i = 0; i < ks.length; i++){ var k = ks[i], ok = arrs.every(function(a){ var seen = {}; return a.every(function(x){ if (!isO(x) || typeof x[k] !== 'string' || !x[k] || seen[x[k]]) return false; seen[x[k]] = 1; return true; }); }); if (ok) return k; }
      return null; }
    function m3(b, l, r){
      if (EQ(l, r)) return l; if (EQ(b, l)) return r; if (EQ(b, r)) return l;
      if (isO(l) && isO(r)){ var o = {}, bb = isO(b) ? b : {}, ks = {}; Object.keys(l).concat(Object.keys(r)).forEach(function(k){ ks[k] = 1; });
        Object.keys(ks).forEach(function(k){ var v = m3(bb[k], l[k], r[k]); if (v !== undefined) o[k] = v; }); return o; }
      if (Array.isArray(l) && Array.isArray(r)){ var B = Array.isArray(b) ? b : [], key = idKey([B, l, r]);
        if (key){ var mb = {}, mr = {}, out = [], done = {}; B.forEach(function(x){ mb[x[key]] = x; }); r.forEach(function(x){ mr[x[key]] = x; });
          l.forEach(function(x){ var id = x[key]; done[id] = 1; var v = m3(mb[id], x, mr[id]); if (v !== undefined) out.push(v); });
          r.forEach(function(x, i){ var id = x[key]; if (done[id]) return; var v = m3(mb[id], undefined, x); if (v === undefined) return;
            var prev = i > 0 ? r[i - 1][key] : null, at = -1; out.forEach(function(y, j){ if (y[key] === prev) at = j; }); if (at >= 0) out.splice(at + 1, 0, v); else if (i === 0) out.unshift(v); else out.push(v); });
          return out; }
        if (l.length === r.length && r.length === B.length) return l.map(function(x, i){ return m3(B[i], x, r[i]); }); }
      return l;   // même élément changé des deux côtés : la modif d'ici (la plus récente) gagne
    }
    function merge(base, loc, rem){ if (!base) return loc; var m = m3(base, loc, rem);
      if (m && m.so && loc && loc.so && m.so.groups){ m.so.cur = Math.min(m.so.groups.length - 1, Math.max(0, loc.so.cur || 0)); }   // groupe affiché : celui d'ici
      return m; }
    function local(){ try { return JSON.parse(JSON.stringify(packShare(shareData()))); } catch(e){ return null; } }
    function bk(){ return 'live-base:' + LV.slug + ':' + PART; }
    function base(){ try { return JSON.parse(lsx(bk()) || 'null'); } catch(e){ return null; } }
    function setBase(v){ try { localStorage.setItem(bk(), JSON.stringify(v)); } catch(e){} }
    // occupé : on applique les modifs reçues seulement quand personne ne tape / ne déplace / n'a un panneau ouvert
    var lastIn = 0, down = false;
    ['pointerdown', 'keydown', 'wheel'].forEach(function(t){ document.addEventListener(t, function(){ lastIn = Date.now(); if (t === 'pointerdown') down = true; }, true); });
    document.addEventListener('pointerup', function(){ down = false; lastIn = Date.now(); }, true);
    function busy(){ var a = document.activeElement; return down || Date.now() - lastIn < 1500 || (a && (/INPUT|SELECT|TEXTAREA/.test(a.tagName) || a.isContentEditable) && a.type !== 'checkbox') || !!$('.cl-ov,.qr-ov,.sh-modal,.sh-bd,.x-banner'); }
    // b / r : versions de référence ; la fusion est refaite au moment d'appliquer, avec ce qui a pu être modifié ici entre-temps
    function applyRemote(b, r, who){ LV.pend = { b: b, r: r, who: who }; st(); tryApply(); }
    function tryApply(){ if (!LV.pend) return; if (busy()){ clearTimeout(tryApply.t); tryApply.t = setTimeout(tryApply, 700); return; }
      var p = LV.pend, loc = local(); LV.pend = null; var m = merge(p.b, loc, p.r); p.dirty = !EQ(m, p.r) && !LV.ro; if (EQ(m, loc)){ if (p.dirty) LV.dirtyAt = Date.now(); st(); return; }
      var d = unpackShare(JSON.parse(JSON.stringify(m))); if (!d || !d.i) return;
      try { applyShare(d, false); sessionStorage.setItem('live-msg', JSON.stringify({ who: p.who || '', y: scrollY })); if (p.dirty) sessionStorage.setItem('live-dirty', LV.slug); } catch(e){ return; }
      location.reload(); }
    (function(){ var o = null; try { o = JSON.parse(sessionStorage.getItem('live-msg') || 'null'); sessionStorage.removeItem('live-msg'); } catch(e){} if (!o) return;
      setTimeout(function(){ if (o.y) scrollTo(0, o.y); }, 60); toast('🔄 Soirée mise à jour' + (o.who ? ' par ' + esc(o.who) : '') + ' (modifs fusionnées avec les tiennes).', [], 3500); })();
    // indicateur dans la barre de soirée
    function st(){ var e = document.getElementById('liveSt'); if (!e) return; var t, c;
      if (!LV.on){ var sg = lsx(CSK), why = !sg ? '' : VISITOR() ? 'accès régie à donner' : !fbxOn() ? 'clé Freebox à saisir sur cet appareil' : !pwFor(sg) ? 'mot de passe de la soirée à redonner' : '';
        // une soirée ☁ est ouverte mais cet appareil n'est pas en direct : on le dit, et un clic ouvre ☁ Soirées pour régler ça
        if (!why || window.GUEST_PENDING){ e.hidden = true; return; } e.hidden = false; e.textContent = '○ pas en direct'; e.className = 'live-st ko'; e.style.cursor = 'pointer';
        e.title = 'Cet appareil ne partage pas « ' + sg + ' » en direct : ' + why + '. Clique pour ouvrir ☁ Soirées.'; e.onclick = function(){ if (VISITOR() && window.REGIE_ASK) REGIE_ASK('Accès régie pour la soirée en direct.'); else if (!$('.cl-pan:not(.fx-pan)')) cloudPanel(); }; return; }
      e.hidden = false; e.style.cursor = ''; e.onclick = null;
      if (LV.err){ t = '⚠ hors ligne'; c = 'ko'; } else if (LV.saving || LV.dirtyAt){ t = '● enregistrement…'; c = 'busy'; } else if (LV.pend){ t = '● mise à jour…'; c = 'busy'; } else { t = '● en direct'; c = 'ok'; }
      if (LV.ro) t += ' · lecture'; e.textContent = t; e.className = 'live-st ' + c;
      e.title = 'Soirée « ' + LV.slug + ' » en direct sur la Freebox' + (LV.ro ? ' (lecture seule pour toi)' : ' : chaque modif est enregistrée toute seule et partagée avec les autres appareils') + (LV.at ? '\nDernier enregistrement : ' + new Date(LV.at).toLocaleTimeString('fr-FR') : '') + (LV.err ? '\n' + LV.err : ''); }
    var _sr = soRender; soRender = function(){ _sr(); var bar = $('#soiree'); if (!bar || document.getElementById('liveSt')) return st(); var e = el('span', { id: 'liveSt', 'class': 'live-st', role: 'status' }, bar); e.hidden = true; st(); };
    // enregistrement (avec fusion si quelqu'un a enregistré entre-temps)
    function save(tries){ if (LV.ro || LV.saving) return; LV.saving = true; LV.dirtyAt = 0; st(); var loc = local(), x0 = null, merged = null;
      var r0 = null, pb = null;
      getFile(LV.slug).then(function(r){ if (!r) throw new Error('soirée introuvable sur la Freebox'); r0 = r; return docOpen(r.f, LV.pass); })
        .then(function(d){ var mine = lsx('cloud-st:' + LV.slug + ':' + PART), theirs = d.stamp && d.stamp[PART], rem = d.parts && d.parts[PART];
          merged = theirs && theirs !== mine && rem ? merge(base(), loc, rem) : loc; pb = d.by && d.by[PART];
          return docWrite(LV.slug, r0, d, LV.pass, merged, LV.name || 'Régie', theirs, 'Soirée ' + LV.slug + ' (auto)'); })
        .then(function(w){ lsx('cloud-st:' + LV.slug + ':' + PART, w.st); setBase(merged); LV.etag = (w && w.etag) || LV.etag; LV.at = Date.now(); LV.err = ''; LV.saving = false;
          if (!EQ(merged, loc)) applyRemote(loc, merged, pb); else LV.last = JSON.stringify(loc); st(); })
        .catch(function(e){ LV.saving = false; var m = String(e && e.message || e);
          if (/conflit/.test(m) && (tries || 0) < 3) return setTimeout(function(){ save((tries || 0) + 1); }, 300 + Math.random() * 500);
          if (/expir/.test(m)) LV.on = false; LV.err = m; LV.dirtyAt = Date.now(); st(); }); }
    // modifs des autres
    function pull(){ return getFile(LV.slug).then(function(r){ if (!r) return; LV.etag = String(r.sha || '').replace(/^fbx:/, '');
        return docOpen(r.f, LV.pass).then(function(d){ var mine = lsx('cloud-st:' + LV.slug + ':' + PART), theirs = d.stamp && d.stamp[PART], rem = d.parts && d.parts[PART];
          LV.err = ''; if (!theirs || theirs === mine || !rem) return st();
          locPut(LV.slug, r.f); var loc = local(), m = merge(base(), loc, rem);
          var b0 = base(); lsx('cloud-st:' + LV.slug + ':' + PART, theirs); setBase(rem); if (!EQ(m, loc)) applyRemote(b0, rem, d.by && d.by[PART]); else if (!EQ(m, rem) && !LV.ro) LV.dirtyAt = Date.now(); st(); }); }); }
    function loop(){ if (!LV.on) return; var u = fbxU() + '/soirees/' + LV.slug + '/wait?e=' + encodeURIComponent(LV.etag.replace(/"/g, ''));
      (LV.wait ? fetch(u, { headers: { Authorization: 'Bearer ' + lsx('fbx-key') }, cache: 'no-store' }).then(function(r){ if (r.status === 404){ LV.wait = false; return { changed: true }; } if (!r.ok) throw new Error('Freebox : ' + r.status); return r.json(); })
        : new Promise(function(ok){ setTimeout(function(){ ok({ changed: true }); }, 12000); }))   // ancien serveur sans /wait : simple vérification régulière
        .then(function(j){ return j && j.changed ? pull() : null; })
        .then(function(){ setTimeout(loop, 150); }, function(e){ LV.err = String(e.message || e); st(); setTimeout(loop, 5000); }); }
    // détection des modifs d'ici
    function tick(){ if (!LV.on || LV.ro || LV.pend) return; var c = JSON.stringify(local());
      if (LV.last === null){ LV.last = c; return; }
      if (c !== LV.last){ LV.last = c; LV.dirtyAt = Date.now(); st(); }
      else if (LV.dirtyAt && !LV.saving && Date.now() - LV.dirtyAt > 1800) save(); }
    function start(){ if (LV.on) return; var slug = lsx(CSK), pass = slug && pwFor(slug); if (!slug || !pass || !fbxOn() || VISITOR() || window.GUEST_PENDING) return;
      LV.slug = slug; LV.pass = pass; LV.on = true; if (!base()) setBase(local());
      try { if (sessionStorage.getItem('live-dirty') === slug){ sessionStorage.removeItem('live-dirty'); LV.dirtyAt = Date.now(); } } catch(e){}   // fusion appliquée ici, pas encore envoyée
      var g = null; try { g = JSON.parse(lsx('fbx-me') || 'null'); } catch(e){}
      if (g && g.role === 'guest'){ LV.name = g.name || 'Invité'; LV.ro = g[PART] !== 'w'; } else LV.name = 'Régie';
      LV.last = JSON.stringify(local()); if (!document.getElementById('liveSt')) try { soRender(); } catch(e){} st(); setInterval(tick, 1000); getFile(slug).then(function(r){ LV.etag = r ? String(r.sha || '').replace(/^fbx:/, '') : ''; }, function(){}).then(function(){ pull().catch(function(){}).then(loop); }); }
    window.LIVE = { start: start, m3: merge, state: function(){ var o = {}; for (var k in LV) if (k !== 'pass') o[k] = LV[k]; return o; }, dbg: function(){ return { base: base(), local: local() }; }, peek: function(){ return getFile(LV.slug).then(function(r){ return docOpen(r.f, LV.pass); }).then(function(d){ return { theirs: d.stamp && d.stamp[PART], mine: lsx('cloud-st:' + LV.slug + ':' + PART), rem: d.parts[PART], by: d.by }; }); }, save: function(){ LV.dirtyAt = Date.now() - 5000; tick(); } };
    setTimeout(start, 50);
  })();

  /* ════════ 28. OOPS POUR TOUTES LES DONNÉES : plan, son, setlist et consignes, horaires, groupes, focus, feuille de route ════════
     L'état de la soirée est relevé toutes les 1,5 s ; chaque changement devient une ligne de l'historique (gardé dans l'onglet).
     Cliquer une ligne remet la soirée comme avant cette action ; le retour lui-même s'ajoute à l'historique (on peut donc revenir). */
  (function(){
    if (!window.PL || !PL.KEY || window.RO_MODE || typeof shareData !== 'function') return;
    try { if (sessionStorage.getItem('demo-mode') === '1') return; } catch(e){}
    var OK = 'oops:' + PL.KEY, H = { list: [], last: null, on: false, box: null, t: null };
    function st(){ try { return JSON.parse(JSON.stringify(packShare(shareData()))); } catch(e){ return null; } }
    function cmpK(s){ try { var o = JSON.parse(s); if (o && o.so) delete o.so.cur; return JSON.stringify(o); } catch(e){ return s; } }   // changer de groupe affiché n'est pas une modif
    function gs(o){ return o && o.so && o.so.groups ? o.so.groups : [{ name: o && o.g || '', impl: { items: o && o.i || [] }, son: o && o.son, lt: o && o.lt }]; }
    function J(x){ return JSON.stringify(x == null ? null : x); }
    function label(a, b){ var A, B; try { A = JSON.parse(a); B = JSON.parse(b); } catch(e){ return 'Modification'; }
      var ga = gs(A), gb = gs(B), out = [];
      if (ga.length !== gb.length) out.push(gb.length > ga.length ? 'Groupe ajouté' : 'Groupe retiré');
      else ga.forEach(function(g, i){ if ((g.name || '') !== (gb[i].name || '')) out.push('Groupe renommé : ' + (gb[i].name || '?')); });
      gb.forEach(function(g, i){ var a = ga.filter(function(x){ return (x.name || '') === (g.name || ''); })[0] || ga[i]; if (!a) return; var n = g.name || ('groupe ' + (i + 1));
        var ia = a.impl && a.impl.items || [], ib = g.impl && g.impl.items || [];
        if (J(ia) !== J(ib)) out.push((window.OOPS_DIFF ? OOPS_DIFF(J(ia), J(ib)) : 'Plan modifié') + ' · ' + n);
        if (J(a.son && a.son.inputs) !== J(g.son && g.son.inputs)) out.push('Input list · ' + n);
        if (J(a.son && a.son.mixes) !== J(g.son && g.son.mixes)) out.push('Retours · ' + n);
        if (J(a.lt) !== J(g.lt)) out.push('Setlist / consignes · ' + n);
        if ((a.bal || '') !== (g.bal || '') || (a.set || '') !== (g.set || '') || (a.arr || '') !== (g.arr || '')) out.push('Horaires · ' + n);
        if (!!a.tl !== !!g.tl || !!a.ts !== !!g.ts) out.push('Lighteux / sondier · ' + n); });
      if (J(A.fo) !== J(B.fo)) out.push('Focus / réglages des projecteurs');
      if (J(A.rt) !== J(B.rt)) out.push('Feuille de route');
      if (J(A.sp) !== J(B.sp)) out.push('Plateau son');
      return out.length ? out.slice(0, 3).join(' · ') + (out.length > 3 ? ' (+' + (out.length - 3) + ')' : '') : 'Modification'; }
    // historique gardé dans l'onglet, compressé
    function zip(t){ if (!window.CompressionStream) return Promise.resolve('0' + t);
      return new Response(new Blob([t]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer().then(function(b){ var u = new Uint8Array(b), s = ''; for (var i = 0; i < u.length; i += 8192) s += String.fromCharCode.apply(null, u.subarray(i, i + 8192)); return '1' + btoa(s); }); }
    function unzip(z){ if (!z) return Promise.resolve(null); if (z[0] === '0') return Promise.resolve(z.slice(1));
      var b = atob(z.slice(1)), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
      return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
    /* copie durable (localStorage) plus courte : 12 retours, 600 Ko maxi, pour ne jamais gêner l'enregistrement des vraies données */
    function keepLocal(){ var n = 12; (function go(){ var L = H.list.slice(-n); zip(JSON.stringify({ list: L, last: H.last })).then(function(z){ if (z.length > 6e5 && n > 2){ n = Math.floor(n / 2); return go(); } try { localStorage.setItem(OK, z); } catch(e){ try { localStorage.removeItem(OK); } catch(e2){} } }); })(); }
    function persist(){ clearTimeout(H.t); H.t = setTimeout(function(){ zip(JSON.stringify({ list: H.list, last: H.last })).then(function(z){ try { sessionStorage.setItem(OK, z); } catch(e){ H.list = H.list.slice(-10); } }); keepLocal(); }, 400); }
    function push(before, after, lbl){ var t = Date.now(), p = H.list[H.list.length - 1];
      if (p && t - p.t < 2500 && p.l === lbl) { p.t = t; }   // rafale sur la même chose : une seule ligne
      else { H.list.push({ t: t, l: lbl, s: before }); if (H.list.length > 40) H.list.shift(); }
      persist(); draw(); }
    function tick(){ var c = st(); if (!c) return; var s = JSON.stringify(c); if (H.last == null){ H.last = s; persist(); return; }
      if (cmpK(s) !== cmpK(H.last)){ push(H.last, s, label(H.last, s)); } H.last = s; }
    function restore(e){ var cur = H.last, o; try { o = JSON.parse(e.s); var now = JSON.parse(cur); if (o.so && now.so) o.so.cur = Math.min(o.so.groups.length - 1, now.so.cur || 0); } catch(er){ return; }
      H.list.push({ t: Date.now(), l: '↶ Retour avant « ' + e.l + ' »', s: cur }); H.last = null;
      zip(JSON.stringify({ list: H.list, last: null })).then(function(z){ try { sessionStorage.setItem(OK, z); try { localStorage.removeItem(OK); } catch(e3){} sessionStorage.setItem('oops-msg', e.l); var lv = window.LIVE && LIVE.state(); if (lv && lv.on && !lv.ro) sessionStorage.setItem('live-dirty', lv.slug); } catch(er){}
        var d = unpackShare(o); if (!d || !d.i) return; try { applyShare(d, false); } catch(er){ return; } location.reload(); }); }
    function draw(){ var p = H.box; if (!p) return; p.innerHTML = '';
      var h = el('div', { 'class': 'oops-h', style: 'display:flex;align-items:center;gap:8px;padding:8px 10px;border-bottom:1px solid rgba(0,0,0,.15);position:sticky;top:0;background:inherit' }, p);
      el('b', null, h).textContent = '🕘 Oops · toute la soirée';
      if (!H.list.length){ el('div', { style: 'padding:10px;opacity:.7' }, p).textContent = 'Aucune modification ces 7 derniers jours sur cet appareil (plan, son, setlist, horaires, focus, feuille de route).'; return; }
      var r0 = el('div', { style: 'padding:5px 10px;background:rgba(217,130,43,.18);font-weight:600' }, p); r0.textContent = '▶ État actuel';
      H.list.slice().reverse().forEach(function(e){ var r = el('div', { style: 'display:flex;gap:8px;align-items:baseline;padding:5px 10px;border-bottom:1px solid rgba(0,0,0,.06);cursor:pointer', title: 'Remettre la soirée comme avant cette action (le retour s\'ajoute à l\'historique : on peut y revenir)' }, p);
        var dT = new Date(e.t); el('span', { style: 'font:11px var(--fn,monospace);opacity:.7;flex:0 0 auto' }, r).textContent = (dT.toDateString() === new Date().toDateString() ? '' : dT.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit' }) + ' ') + dT.toLocaleTimeString('fr-FR');
        el('span', { style: 'flex:1' }, r).textContent = e.l;
        r.onclick = function(){ restore(e); }; }); }
    window.OOPS_INTO = function(c){ H.box = c; window.OOPS_REFRESH = draw; draw(); };
    window.OOPS_ALL = { state: function(){ return H; }, tick: tick };
    var msg = null; try { msg = sessionStorage.getItem('oops-msg'); sessionStorage.removeItem('oops-msg'); } catch(e){}
    if (msg) setTimeout(function(){ toast('↶ Soirée remise comme avant « ' + esc(msg) + ' ». Le retour est dans Oops : tu peux y revenir.', [], 5000); }, 400);
    var z0 = null; try { z0 = sessionStorage.getItem(OK) || localStorage.getItem(OK); } catch(e){}
    unzip(z0).then(function(t){ try { var o = JSON.parse(t || 'null'); if (o){ var lim = Date.now() - 7 * 864e5; H.list = (o.list || []).filter(function(e){ return e.t > lim; }); H.last = o.last; } } catch(e){} }, function(){})
      .then(function(){ setTimeout(function(){ tick(); setInterval(tick, 1500); draw(); }, 300); });
  })();
  /* ════════ 30. LIEN « FEUILLE DE ROUTE » POUR LES GROUPES, CHECKLIST MONTAGE / DÉMONTAGE, CARNET DE PANNES ════════ */
  (function(){
    if (!$('#route')) return;
    function ns(t, a, p){ var n = document.createElementNS('http://www.w3.org/2000/svg', t); for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); return n; }
    el('style', null, document.head).textContent = [
      '.rt .fr-lk{display:flex;flex-wrap:wrap;gap:6px;align-items:center}.rt .fr-lk label{display:flex;gap:4px;align-items:center;font:11px var(--fn,monospace)}.rt .fr-lk input{width:auto}',
      '.rt .ck{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:4px 18px}.rt .ck h4{margin:4px 0;font:600 11px var(--fn,monospace)}.rt .ck label{display:flex;gap:8px;align-items:flex-start;padding:5px 2px;border-bottom:1px dotted var(--rule);cursor:pointer;font:12px var(--fb,system-ui)}.rt .ck label input{width:auto;margin-top:2px;flex:0 0 auto;transform:scale(1.25)}.rt .ck label.on span{text-decoration:line-through;opacity:.55}.rt .ck .ed{display:flex;gap:4px;margin:2px 0}.rt .ck .ed input{border:1px solid var(--rule)}',
      '.pn-box{margin:8px 0;padding:8px;border:1px solid var(--rule,#ccc);border-radius:4px;font:12px var(--fb,system-ui)}.pn-box b{display:block;font:600 11px var(--fn,monospace);letter-spacing:.06em;text-transform:uppercase;margin-bottom:4px}.pn-box.on{border-color:#C62828;background:rgba(198,40,40,.07)}.pn-box .pn-t{color:#C62828;font-weight:600}.pn-box .row{display:flex;gap:6px;margin-top:4px}.pn-box input{flex:1;min-width:0;font:12px var(--fb,system-ui);padding:5px;border:1px solid var(--rule,#ccc)}.pn-box button{font:12px var(--fb,system-ui);padding:5px 9px;cursor:pointer}',
      '.rt .pn-l td{color:#C62828}.pn-b{pointer-events:none}',
      '.rt-sm{display:flex;flex-wrap:wrap;gap:4px;margin:2px 0 8px}.rt-sm a{font:11px var(--fn,monospace);padding:4px 9px;border:1px solid var(--rule);border-radius:999px;color:var(--ink-mid);text-decoration:none;background:var(--paper)}.rt-sm a:hover{color:var(--ink);border-color:var(--ink)}.rt h3{scroll-margin-top:12px}'
    ].join('\n');

    /* ── carnet de pannes (par salle, gardé sur l'appareil, suit la soirée en direct via l'historique Oops) ── */
    /* Synchro entre appareils : les pannes voyagent dans la feuille de route de la soirée ouverte (R.pn), qui part sur la Freebox
       avec la soirée en direct. Une panne réparée devient une « pierre tombale » datée, pour ne pas revenir par un autre appareil. */
    var PNK = 'pannes:' + SHORT;
    function pnRaw(){ try { return JSON.parse(localStorage.getItem(PNK) || '{}') || {}; } catch(e){ return {}; } }
    function pnAll(){ var o = pnRaw(), r = {}; Object.keys(o).forEach(function(k){ if (o[k] && !o[k].x && o[k].t) r[k] = o[k]; }); return r; }
    function pnMerge(a, b){ var o = {}, lim = Date.now() - 60 * 864e5; [a || {}, b || {}].forEach(function(m){ Object.keys(m).forEach(function(k){ var v = m[k]; if (!v || typeof v !== 'object') return;
        var u = +v.u || +v.d || 0; if (v.x && u < lim) return; if (!o[k] || u > (+o[k].u || +o[k].d || 0)) o[k] = { t: String(v.t || '').slice(0, 160), d: +v.d || u, n: String(v.n || '').slice(0, 160), u: u, x: v.x ? 1 : undefined }; }); });
      Object.keys(o).forEach(function(k){ if (!o[k].x) delete o[k].x; }); return o; }
    function pnSync(){ if (!window.ROUTE) return; var R = ROUTE.get(), loc = pnRaw(), m = pnMerge(loc, R.pn), J1 = JSON.stringify(m);
      if (J1 !== JSON.stringify(loc)){ try { localStorage.setItem(PNK, J1); } catch(e){} pnDraw(); }
      if (J1 !== JSON.stringify(R.pn || {})){ R.pn = m; ROUTE.put(R); return true; } }
    function pnPut(o){ var raw = pnRaw(), now = Date.now(); Object.keys(raw).forEach(function(k){ if (!o[k] && !raw[k].x) raw[k] = { x: 1, u: now }; });
      Object.keys(o).forEach(function(k){ var v = o[k]; if (!raw[k] || raw[k].x || raw[k].t !== v.t) raw[k] = { t: v.t, d: v.d || now, n: v.n || '', u: now }; });
      try { localStorage.setItem(PNK, JSON.stringify(raw)); } catch(e){} pnDraw(); if (!pnSync() && RX) rRender(); }
    var pnSeen = '';   // une panne arrivée d'un autre appareil (fusion de la soirée en direct) : on la reprend
    setInterval(function(){ var R = window.ROUTE && ROUTE.get(); if (!R) return; var cur = JSON.stringify(R.pn || {}); if (cur === pnSeen) return; pnSeen = cur;
      var before = JSON.stringify(pnRaw()); pnSync(); pnSeen = JSON.stringify(ROUTE.get().pn || {});
      var rt = $('#route'); if (JSON.stringify(pnRaw()) !== before && RX && !(rt && rt.contains(document.activeElement) && /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName))) rRender(); }, 3000);
    function fKey(i){ var f = window.F && F[i]; return f ? 'F:' + f.v + ':' + f.t + ':' + f.uni + ':' + f.addr : null; }
    function fLab(i){ var f = F[i], tn = (window.T && T[f.t] && T[f.t].n) || f.t; return (f.pos ? f.pos + ' · ' : '') + tn + ' (' + (f.uni === 'G' ? 'gradué ' : 'U' + f.uni + ' · ') + f.addr + ')'; }
    function iKey(it){ return it && (it.uid ? 'I:' + it.uid : null); }
    function iLab(it){ var tn = (window.T && T[it.t] && T[it.t].n) || it.t; return (it.name || it.pos || 'Sol') + ' · ' + tn + (it.addr ? ' (' + it.addr + ')' : ''); }
    function pnBox(host, key, lab){ if (!host || !key) return; var o = pnAll(), p = o[key], old = host.querySelector('.pn-box'); if (old) old.remove();
      if (VISITOR()) return;   // plan simple (sans accès régie) : pas de carnet de pannes
      var b = el('div', { 'class': 'pn-box' + (p ? ' on' : '') }, host); el('b', null, b, '🔧 Panne');
      if (p){ el('div', { 'class': 'pn-t' }, b, p.t); el('div', { style: 'opacity:.7;font-size:11px' }, b, 'notée le ' + new Date(p.d).toLocaleDateString('fr-FR'));
        var r = el('div', { 'class': 'row' }, b), ok = el('button', { type: 'button' }, r, '✓ Réparé'); ok.onclick = function(){ var o2 = pnAll(); delete o2[key]; pnPut(o2); pnBox(host, key, lab); }; }
      else { var r2 = el('div', { 'class': 'row' }, b), x = el('input', { placeholder: 'ex. lampe HS, couleur bloquée…', maxlength: '160' }, r2), go = el('button', { type: 'button' }, r2, 'Noter');
        function add(){ var t = x.value.trim(); if (!t) return x.focus(); var o2 = pnAll(); o2[key] = { t: t, d: Date.now(), n: lab }; pnPut(o2); pnBox(host, key, lab); }
        go.onclick = add; x.onkeydown = function(e){ if (e.key === 'Enter') add(); }; } }
    // projecteurs fixes (grill / sol) : dans le panneau de détail
    if (typeof pick === 'function'){ var _pkPn = pick; pick = function(idx){ _pkPn.apply(this, arguments); if (!(window.PL && PL.on)) pnBox($('#ib .ib') || $('#ib'), fKey(idx), fLab(idx)); }; window.pick = pick; }
    // implantation : dans l'inspecteur
    if (typeof plInspector === 'function'){ var _piPn = plInspector; plInspector = function(){ var r = _piPn.apply(this, arguments); var it = PL.on && PL.items[PL.sel];
      if (it && it.t !== 'ext' && !(window.T && T[it.t] && T[it.t].deco)) pnBox($('#ib .ib') || $('#ib'), iKey(it), iLab(it)); return r; }; }
    function badge(svg, x, y, t){ if (!svg) return; var g = ns('g', { 'class': 'pn-b', transform: 'translate(' + (x + 13) + ',' + (y - 13) + ')' }, svg);
      ns('circle', { r: '9', fill: '#C62828', stroke: '#fff', 'stroke-width': '2' }, g); var tx = ns('text', { 'text-anchor': 'middle', y: '5', fill: '#fff', 'font-size': '14', 'font-weight': '700', 'font-family': 'system-ui,sans-serif' }, g); tx.textContent = '!';
      ns('title', {}, g).textContent = '🔧 ' + t; }
    function pnDraw(){ document.querySelectorAll('.pn-b').forEach(function(n){ n.remove(); }); var o = pnAll(); if (!Object.keys(o).length || !window.svgs) return;
      if (window.F) F.forEach(function(f, i){ var p = o[fKey(i)]; if (p && !(window.PL && PL.on && f.v === 'sol')) badge(svgs[f.v], f.x, f.y, p.t); });
      if (window.PL && PL.on && PL.layer) PL.items.forEach(function(it){ var p = o[iKey(it)]; if (p) badge(PL.layer, it.x, it.y, p.t); }); }
    if (typeof plDraw === 'function'){ var _pdPn = plDraw; plDraw = function(){ var r = _pdPn.apply(this, arguments); pnDraw(); return r; }; }
    setTimeout(pnDraw, 0);
    window.PANNES = { all: pnAll, draw: pnDraw, put: pnPut, sync: pnSync, raw: pnRaw };
    window.PANNES_HTML = function(){ var o = pnAll(), k = Object.keys(o); if (!k.length) return '';
      return '<h2>Pannes en cours</h2><table><thead><tr><th>Appareil</th><th>Panne</th><th>Depuis</th></tr></thead><tbody>' + k.map(function(x){ var p = o[x]; return '<tr><td>' + esc(p.n || x) + '</td><td>' + esc(p.t) + '</td><td>' + esc(new Date(p.d).toLocaleDateString('fr-FR')) + '</td></tr>'; }).join('') + '</tbody></table>'; };

    /* ── checklist montage / démontage : liste par salle, cases cochées par soirée (dans la feuille de route) ── */
    var CKK = 'chk:' + SHORT, CKD = { m: ['Régie allumée, show chargé', 'Tous les projecteurs testés', 'Piles neuves dans les micros HF', 'Machine à fumée : liquide et test', 'Câbles au sol gaffés', 'Retours (wedges) branchés et testés', 'Line-check avec le groupe'],
      d: ['Projecteurs et fumée éteints', 'Micros HF rangés, piles retirées', 'Gaffer au sol retiré', 'Show sauvegardé', 'Pannes notées sur le plan', 'Courant scène coupé'] };
    function ckT(){ try { var o = JSON.parse(localStorage.getItem(CKK) || 'null'); if (o && Array.isArray(o.m) && Array.isArray(o.d)) return o; } catch(e){} return { m: CKD.m.slice(), d: CKD.d.slice() }; }
    function ckSet(o){ try { localStorage.setItem(CKK, JSON.stringify(o)); } catch(e){} }
    var ckEdit = false;

    RX = function(){ var rb = $('#route .rt'); if (!rb) return; var R = ROUTE.get();
      /* lien pour les groupes */
      el('h3', null, rb, 'Lien pour les groupes');
      el('p', { style: 'margin:0 0 6px;font:11px var(--fn,monospace);color:var(--ink-mid)' }, rb, 'Page en lecture seule avec leurs horaires, le déroulé, le bloc Pratique et les contacts régie / accueil (jamais les contacts des groupes). À envoyer par SMS ou mail.');
      var lk = el('div', { 'class': 'fr-lk' }, rb), wl = el('label', null, lk), wc = el('input', { type: 'checkbox' }, wl); el('span', null, wl, 'avec le wifi');
      var so = window.SOIREE && SOIREE.load(), gs = so ? so.groups : [];
      gs.forEach(function(g, i){ var b = el('button', { type: 'button' }, lk, '🔗 ' + (g.name || 'Groupe ' + (i + 1))); b.onclick = function(){ frLink(i, wc.checked); }; });
      var ba = el('button', { type: 'button' }, lk, '🔗 Toute la soirée'); ba.onclick = function(){ frLink(null, wc.checked); };
      /* checklist */
      var T0 = ckT(), ck = R.ck = R.ck || {}, all = T0.m.map(function(x){ return 'm:' + x; }).concat(T0.d.map(function(x){ return 'd:' + x; })), n = all.filter(function(k){ return ck[k]; }).length;
      var h3 = el('h3', null, rb, 'Checklist montage / démontage (' + n + '/' + all.length + ')'); h3.id = 'route-ck';
      var cw = el('div', { 'class': 'ck' }, rb);
      [['m', 'Montage'], ['d', 'Démontage']].forEach(function(s){ var col = el('div', null, cw); el('h4', null, col, s[1]);
        T0[s[0]].forEach(function(t, j){ var k = s[0] + ':' + t;
          if (ckEdit){ var ed = el('div', { 'class': 'ed' }, col), x = el('input', { maxlength: '120' }, ed); x.value = t; x.onchange = function(){ var o = ckT(); o[s[0]][j] = x.value.trim() || t; ckSet(o); rRender(); };
            var del = el('button', { type: 'button', title: 'Retirer' }, ed, '✕'); del.onclick = function(){ var o = ckT(); o[s[0]].splice(j, 1); ckSet(o); rRender(); }; return; }
          var lb = el('label', { 'class': ck[k] ? 'on' : '' }, col), c = el('input', { type: 'checkbox' }, lb); c.checked = !!ck[k]; el('span', null, lb, t);
          c.onchange = function(){ if (c.checked) ck[k] = 1; else delete ck[k]; R.ck = ck; ROUTE.put(R); }; });
        if (ckEdit){ var ad = el('div', { 'class': 'ed' }, col), nx = el('input', { placeholder: '+ ajouter une ligne', maxlength: '120' }, ad);
          nx.onchange = function(){ var v = nx.value.trim(); if (!v) return; var o = ckT(); o[s[0]].push(v); ckSet(o); rRender(); }; } });
      var cr = el('div', { 'class': 'row', style: 'margin-top:6px' }, rb), eb = el('button', { type: 'button' }, cr, ckEdit ? '✓ Fin de la modification' : '✎ Modifier la liste (' + SHORT + ')');
      eb.onclick = function(){ ckEdit = !ckEdit; rRender(); };
      if (n && !ckEdit){ var zb = el('button', { type: 'button' }, cr, 'Tout décocher'); zb.onclick = function(){ R.ck = {}; ROUTE.put(R); }; }
      if (ckEdit){ var rs0 = el('button', { type: 'button' }, cr, 'Liste par défaut'); rs0.onclick = function(){ try { localStorage.removeItem(CKK); } catch(e){} rRender(); }; }
      /* pannes en cours */
      var o = pnAll(), pk = Object.keys(o);
      el('h3', null, rb, '🔧 Pannes en cours (' + pk.length + ')');
      if (!pk.length) el('p', { style: 'margin:0;font:11px var(--fn,monospace);color:var(--ink-mid)' }, rb, 'Aucune. Pour en noter une : touche un projecteur sur le plan, puis « 🔧 Panne » dans le détail. Les pannes passent sur tes autres appareils avec la soirée en direct.');
      else { var pt = el('table', { 'class': 'pn-l' }, rb), tb = el('tbody', null, pt);
        pk.forEach(function(k){ var p = o[k], tr = el('tr', null, tb); el('td', null, tr, p.n || k); el('td', null, tr, p.t); el('td', null, tr, new Date(p.d).toLocaleDateString('fr-FR'));
          var bt = el('button', { type: 'button' }, el('td', { 'class': 'x' }, tr), '✓ Réparé'); bt.onclick = function(){ var o2 = pnAll(); delete o2[k]; pnPut(o2); }; }); }
      /* sommaire : la feuille de route est longue, on saute directement à la partie voulue */
      var hs = Array.prototype.slice.call(rb.querySelectorAll('h3')), sm = el('div', { 'class': 'rt-sm' }), first = rb.querySelector('.row'); if (first && first.nextSibling) rb.insertBefore(sm, first.nextSibling); else rb.appendChild(sm);
      hs.forEach(function(h, i){ if (!h.id) h.id = 'rt-' + i; var t = h.textContent.replace(/\s*—.*$/, '').replace(/^🔧\s*/, '').replace(/ montage \/ démontage/i, ''); var a = el('a', { href: '#' + h.id }, sm, t);
        a.onclick = function(e){ e.preventDefault(); h.scrollIntoView({ behavior: 'smooth', block: 'start' }); }; }); };

    function frLink(gi, wifi){ var R = ROUTE.get(), so = window.SOIREE && SOIREE.load(), gs = so ? so.groups : [], RE = routeEv(gs), gn = {};
      gs.forEach(function(g){ if (g.name) gn[g.name.trim().toLowerCase()] = 1; });
      var ev = RE.ev.map(function(e){ var lab = e.c === 'set' ? 'Concert · ' + e.q : e.q; return [e.a || '', e.z || '', e.d != null ? dfmt(e.d) : '', lab, e.c || '', gi != null && e.gi === gi ? 1 : 0]; });
      var p = Object.assign({}, R.p || {}); if (!wifi) delete p.wifi;
      var c = (R.c || []).filter(function(x){ var r = (x[0] || '').trim(); return r && !gn[r.toLowerCase()] && /r[ée]gie|accueil|salle|direction|technique|son|lumi/i.test(r) && !/groupe|lighteux|sondier|à compl/i.test(r + ' ' + (x[2] || '')); }).map(function(x){ return [x[0] || '', x[1] || '', x[2] || '']; });
      var o = { v: 1, s: SHORT, d: R.d || rDate() || '', g: gi != null ? (gs[gi].name || 'Groupe ' + (gi + 1)) : '', ev: ev, todo: RE.todo, p: p, c: c };
      encode(o).then(function(code){ var url = BASE + 'route.html#fr=' + code;
        qrBox(url, 'Feuille de route' + (o.g ? ' pour ' + o.g : ' de la soirée') + ' : le groupe ouvre ce lien sur son téléphone. Si les horaires changent, renvoie un nouveau lien.', c.length ? 'Contacts inclus : ' + c.map(function(x){ return x[0]; }).join(', ') + (wifi ? ' · wifi inclus' : '') + '.' : (wifi ? 'Wifi inclus.' : '')); }); }
    setTimeout(pnSync, 500); rRender();
  })();
  /* ════════ 31. RÉPARTITION ÉLEC DU SOL : chaque projecteur sur une ligne (direct 16 A ou circuit gradué), charge par ligne ════════
     Arrivées de la salle : window.ELEC_SOL dans la page ({ gradW, boxes: [{ id, lbl, x, y, grad: [n…], dir: ['1D3'…] }] } ; un direct 16 A par repère de dir, ou un seul par boîte).
     Rattachement : à la main (Inspecteur), sinon circuit gradué déjà noté sur le projecteur, sinon la ligne la plus proche qui a encore la place. */
  if (window.PAGE_MODE !== 'son' && window.PLTYPES && $('#pltools')) (function(){
    var ES = window.ELEC_SOL, V = 230, DIR_W = 16 * V;
    // puissances (fiches fabricant ou puissance de lampe) ; 0 = inconnue, à saisir sur le projecteur
    var PW = { parkolor: 111, mac: 323, rush: 78, proton: 843, look: 1500, smoke: 1500, fresnel: 650, pc650: 650, par56: 500, pc1000: 1000, par64: 1000, acl: 1000, dec: 1000,
      tenore: 135, beamspot: 71, quad: 260, ledbeam: 450, painte: 440, csm: 696, blinder: 200, versa: 1000 /* Coemar Versatile, lampe Rondolux GX9,5 : 1000 W maxi (800 W en GE) */, atomic: 1840, funstripe: 100, nonabeam: 730 };
    function isG(it){ if (it.t === 'ext') return it.alim === 'grad'; return it.uni === 'G' || !!(T[it.t] && T[it.t].mode === 'Gradateur'); }
    function watts(it){ if (+it.pw > 0) return Math.round(+it.pw); if (it.t === 'ext') return (+it.qty || 1) * (+it.w || 0); return PW[it.t] || 0; }
    function powered(it){ return !!it && !(T[it.t] && T[it.t].deco) && T[it.t] !== undefined && !(it.t === 'ext' && it.alim === 'none'); }
    function items(){ if (PL.on) return PL.items; var c = curImpl(); return c && c.items && c.items.length ? c.items : (typeof plBase === 'function' ? plBase() : []); }
    // disjoncteur d'une prise directe : « 7D3 » → { n: 7, q: 'Q13', g: 'Q6', a: 40 }
    function brk(dn){ var n = parseInt(dn, 10), r = n && (ES.dirs || []).filter(function(d){ return n >= d.from && n <= d.to; })[0]; return r ? { n: n, q: 'Q' + (r.q1 + n - r.from), g: r.q, a: r.a } : null; }
    // gr / gi : ce que le grill met déjà sur le même circuit (circuits muraux = circuits du grill, confirmé par le régisseur 23/12/2026)
    function lines(){ var L = {}; (ES.boxes || []).forEach(function(b){
        (b.dir && b.dir.length ? b.dir : ['']).forEach(function(d, i){ var id = 'D' + b.id + (i ? i + 1 : ''); L[id] = { id: id, k: 'direct', dn: d, br: brk(d), lbl: 'Direct ' + (d || '16 A') + ' · ' + b.lbl, max: DIR_W, at: [b], its: [], w: 0 }; });
        (b.grad || []).forEach(function(n){ var id = 'G' + n; L[id] = L[id] || { id: id, k: 'grad', n: n, lbl: 'Gradué ' + n, max: ES.gradW || 2000, at: [], its: [], w: 0, gr: 0, gi: [] }; L[id].at.push(b); }); });
      (ES.ded || []).forEach(function(d){ L[d.id] = { id: d.id, k: 'direct', ded: d.t, dn: d.nom, br: null, lbl: d.nom + ' · ' + d.lbl, max: DIR_W, at: [d], its: [], w: 0 }; });   // prise réservée à un appareil
      F.forEach(function(f){ if (f.v !== 'grill' || !isG(f)) return; var m = /(\d+)\s*$/.exec(String(f.addr || '')), l = m && L['G' + (+m[1])]; if (l){ l.gr += watts(f); l.gi.push(f); } });
      return L; }
    function load(l){ return l.w + (l.gr || 0); }
    function near(it, l){ var best = null, d = Infinity; l.at.forEach(function(b){ var k = Math.abs(b.x - it.x) + Math.abs(b.y - it.y); if (k < d){ d = k; best = b; } }); return { b: best, d: d }; }
    // univers DMX d'un élément du sol, et bloc mural qui a cette prise du même côté (jardin / cour)
    function uniOf(it){ return it.t === 'ext' ? ((/U(\d)/.exec(it.uni2 || '') || [])[1] || '') : isG(it) ? '' : String(it.uni || ''); }
    function side(it){ return it.x < (window.OX || 595); }
    function boxOf(it){ var u = uniOf(it), c = u ? (ES.boxes || []).filter(function(b){ return (b.dmx || []).some(function(d){ return d[1].indexOf('U' + u) === 0; }); }) : [], q = c.filter(function(b){ return side(b) === side(it); }); c = q.length ? q : c;
      return c.slice().sort(function(a, b){ return Math.abs(a.x - it.x) + Math.abs(a.y - it.y) - Math.abs(b.x - it.x) - Math.abs(b.y - it.y); })[0] || null; }
    function lat(it){ return Math.abs(it.x - (window.OX || 595)) > 200; }   // latéraux, contre les coulisses
    var BIG = 1400;   // strobe, machine à brouillard : une prise pour lui seul
    // choix automatique : l'élec suit le DMX (même bloc, même côté) ; un gros consommateur prend la dernière prise libre du bloc, les autres se partagent la première jusqu'à 80 %
    function solve(list){ var L = lines(), arr = Object.keys(L).map(function(k){ return L[k]; }), out = [];
      function put(o, l, how){ o.l = l; o.how = how; if (l){ l.its.push({ it: o.it, w: o.w }); l.w += o.w; if (o.w >= BIG && !o.g) l.big = true; } }
      (list || []).forEach(function(it, i){ if (!powered(it)) return; var g = isG(it), o = { it: it, i: i, w: watts(it), g: g, l: null, how: 'auto' }; out.push(o);
        if (it.ln && L[it.ln]) put(o, L[it.ln], 'main'); else if (g && /^\d+$/.test(String(it.addr || '')) && L['G' + it.addr]) put(o, L['G' + it.addr], 'circuit'); });
      out.filter(function(o){ return !o.l; }).sort(function(a, b){ return (b.w >= BIG) - (a.w >= BIG) || (lat(a.it) - lat(b.it)) || a.i - b.i; }).forEach(function(o){ var it = o.it, g = o.g, w = o.w, l = g ? null : arr.filter(function(x){ return x.ded === it.t && !x.its.length; })[0] || null, b = g || l ? null : (ES.boxes || []).filter(function(x){ return x.id === (ES.elec || {})[it.t]; })[0] || boxOf(it);
        if (b){ var d = arr.filter(function(x){ return x.k === 'direct' && x.at[0] === b; }); l = w >= BIG ? d.slice().reverse().filter(function(x){ return !x.its.length && w <= x.max; })[0] : (function(){ var u = lat(it) ? 'L' : 'C', far = function(x){ return ES.back == null || x.at[0].y - ES.back < 60; }, ok = function(x){ return !x.big && x.w + w <= x.max * .8; }, C = arr.filter(function(x){ return x.k === 'direct' && !x.ded && side(x.at[0]) === side(b); }).sort(function(a, z){ return a.at[0].y - z.at[0].y; });
            return C.filter(function(x){ return x.gu === u && ok(x); })[0] || C.filter(function(x){ return far(x) && !x.its.length; })[0] || C.filter(function(x){ return far(x) && ok(x); })[0] || C.filter(function(x){ return !x.its.length; })[0] || C.filter(ok)[0]; })(); if (l && w < BIG) l.gu = l.gu || (lat(it) ? 'L' : 'C'); }
        if (!l){ var c = arr.filter(function(x){ return x.k === (g ? 'grad' : 'direct') && !x.ded; }).sort(function(a, z){ return near(it, a).d - near(it, z).d || (a.w + w > a.max * .6) - (z.w + w > z.max * .6); });
          l = c.filter(function(x){ return load(x) + w <= x.max && !(x.gi && x.gi.length) && !x.big && !(w >= BIG && !g && x.its.length); })[0] || c.filter(function(x){ return load(x) + w <= x.max; })[0] || c[0] || null; }
        put(o, l, 'auto'); });
      return { L: L, arr: arr, out: out }; }
    // ordre d'une guirlande depuis le bloc : au plus proche, puis inversions tant que ça raccourcit
    function pad(i){ var k = +ES.slack || 0; return i ? .5 + 2 * k : 1.5 + k; }   // mou : 1 m de déplacement par projecteur (régisseur, 23/12/2026), donc 2 entre deux projecteurs
    var LENS = [2, 3, 5, 10, 15, 20, 25, 30, 40, 50];
    function md(a, b){ return Math.abs(a.x - b.x) + Math.abs(a.y - b.y); }
    // passage des câbles : au maximum le long du lointain (régisseur, 23/12/2026). Traverser le plateau de côté « coûte » 4 fois plus que longer le fond ; entre voisins, on va tout droit.
    function via(a, b){ var Y = ES && ES.back; if (Y == null) return false; if (ES.ligne && a.t && b.t && a.fid && b.fid && ES.ligne.ordre.indexOf(+a.fid) >= 0 && ES.ligne.ordre.indexOf(+b.fid) >= 0) return a.t !== b.t; if (lkSame(a, b)) return (a.x - (window.OX || 595)) * (b.x - (window.OX || 595)) < 0 && Math.abs(a.x - b.x) / ptm() > 1.3;   // liaison jardin ↔ cour : le DMX repart du projecteur dans le toron (régisseur, 23/12/2026)
      var dx = Math.abs(a.x - b.x), up = Math.abs(a.y - Y) + Math.abs(b.y - Y); if (!a.t || !b.t){ var wq = a.t ? a : b, wb = a.t ? b : a; if ((ES.porte || []).indexOf(wb.id) >= 0 && isOpt(wq)) return true; return dx / ptm() > 1.3 && up + dx < Math.abs(a.y - b.y) + (lat(wq) ? 2 : 4) * dx; } return dx / ptm() > 1.3 && up + dx < Math.abs(a.y - b.y) + 2 * dx; }   // depuis le mur : par le lointain ; entre projecteurs : sans remonter pour rien
    function hz(p){ return p.sup ? (+p.h || (p.sup === 'pied' ? 1.8 : .4)) * ptm() : 0; }   // monter sur le pied ou le cube
    function rl(a, b){ return hz(a) + hz(b) + (via(a, b) ? Math.abs(a.y - ES.back) + Math.abs(b.y - ES.back) + Math.abs(a.x - b.x) : md(a, b)); }   // longueur réelle
    function rc(a, b){ return via(a, b) ? rl(a, b) : Math.abs(a.y - b.y) + (Math.abs(a.x - b.x) / ptm() > 1.3 ? (a.t && b.t || lat(a.t ? a : b) ? 2 : 4) : 1) * Math.abs(a.x - b.x); }   // coût pour choisir l'ordre
    function chain(b, its){ var L = its.slice(), o = [], p = b; while (L.length){ L.sort(function(a, z){ return rc(p, a) - rc(p, z); }); p = L.shift(); o.push(p); }
      function tot(q){ return q.reduce(function(s, x, i){ return s + rc(i ? q[i - 1] : b, x); }, 0); }
      for (var go = true, n = 0; go && n < 20; n++){ go = false; for (var i = 0; i < o.length - 1; i++) for (var j = i + 1; j < o.length; j++){ var q = o.slice(0, i).concat(o.slice(i, j + 1).reverse(), o.slice(j + 1)); if (tot(q) < tot(o) - .5){ o = q; go = true; } } }
      return { its: o, m: o.map(function(x, i){ var m = rl(i ? o[i - 1] : b, x) / ptm() + pad(i); return LENS.filter(function(c){ return c >= m; })[0] || Math.ceil(m); }) }; }
    // types chaînés entre eux d'un côté à l'autre (LEDBeam, Painte : régisseur, 23/12/2026) : { type: bloc de départ }
    function lkBox(it, u){ var id = (ES.link || {})[it.t]; return id ? (ES.boxes || []).filter(function(b){ return b.id === id && (b.dmx || []).some(function(d){ return d[1].indexOf('U' + u) === 0; }); })[0] || null : null; }
    function lkSame(a, b){ return !!(a.t && a.t === b.t && (ES.link || {})[a.t]); }
    // tirages DMX du sol : [{ b, u, s: prise, its, m }]
    function dmxRuns(list){ var g = {}; (list || []).forEach(function(it){ if (T[it.t] && T[it.t].deco) return; var u = uniOf(it), li = [ES.ligne, ES.ligne6].filter(function(x){ return x && x.u === +u; })[0], lg = li && ES.boxes.filter(function(x){ return x.id === li.box; })[0], b = u && (lg || lkBox(it, u) || boxOf(it)); if (!b || (it.t === 'ext' && !+it.ch)) return; var k = b.id + '|' + u; (g[k] = g[k] || { b: b, u: u, L: [] }).L.push(it); });
      return Object.keys(g).map(function(k){ var r = g[k], pt = porte(r); if (pt) return pt; var l6 = ES.ligne6 && +r.u === ES.ligne6.u ? ES.ligne6.ordre : null, c = l6 ? { its: r.L.slice().sort(function(a, b){ var i = l6.indexOf(+a.fid), j = l6.indexOf(+b.fid); return (i < 0 ? 999 : i) - (j < 0 ? 999 : j); }) } : optChain(r.b, r.L); if (l6){ c.fix = c.its.length; c.m = c.its.map(function(x, i){ var m = rl(i ? c.its[i - 1] : r.b, x) / ptm() + pad(i); return LENS.filter(function(q){ return q >= m; })[0] || Math.ceil(m); }); } return { b: r.b, u: r.u, s: r.b.dmx.filter(function(d){ return d[1].indexOf('U' + r.u) === 0; })[0][0], its: c.its, m: c.m, mp: c.its.map(function(q, i){ var x = i ? jnt(c.its[i - 1], q) : null; return x ? x.m : [c.m[i]]; }), fix: c.fix }; }); }
    // une seule ligne U7 dans l'ordre du régisseur : elle reste au lointain, chaque groupe en option s'insère sur un raccord avec un aller et un retour ; le dernier est en bout de ligne
    function porte(r){ var LG = ES.ligne; if (!LG || r.b.id !== LG.box || +r.u !== LG.u) return null; var O = window.OX || 595, M = ptm(), k = +ES.slack || 0, L = function(m){ return LENS.filter(function(c){ return c >= m; })[0]; }, JL = ES.boxes.filter(function(b){ return b.id === (r.b.x < O ? 'JL' : 'CL'); })[0];
      var rk = function(x){ var i = LG.ordre.indexOf(+x.fid); return i < 0 ? 999 : i; }, its = r.L.slice().sort(function(a, b){ return rk(a) - rk(b); }), G = []; its.forEach(function(q){ var g = G[G.length - 1]; if (g && g[0].t === q.t && (g[0].x < O) === (q.x < O)) g.push(q); else G.push([q]); });
      var recs = [], mp = [], acc = [], cur = { x: JL.x, wall: 1 }, inn = function(q){ return q.x < O ? 1 : -1; }, up = function(f, x){ return (Math.abs(f.y - ES.back) + Math.abs(f.x - x) + hz(f)) / M + .5 + k; }, last = -1; G.forEach(function(g, i){ if (!isOpt(g[0])) last = i; });
      function rec(o, m){ o.m = L(m); acc.push(o.m); recs.push(o); } function arr(){ mp.push(acc); acc = []; }
      function trunk(o, x, op, ex){ var w = cur.wall ? (Math.abs(r.b.y - ES.back) + Math.abs(x - JL.x)) / M + .5 : Math.abs(x - cur.x) / M + .3; if (cur.q) w += up(cur.q, cur.x) - .3; if (o.q) w += up(o.q, x) - .3; rec({ tr: 1, opt: op, from: cur, to: o, x: x }, w); }
      G.forEach(function(g, i){ var q0 = g[0], qn = g[g.length - 1], op = i > last; if (isOpt(q0)){ var jx = q0.t === 'quad' ? q0.x + inn(q0) * 48 : q0.x; trunk({ j: jx }, jx, op); rec({ g: g, from: { j: jx }, to: { q: q0 } }, up(q0, jx)); arr(); g.slice(1).forEach(function(q, n){ rec({ g: g, from: { q: g[n] }, to: { q: q } }, rl(g[n], q) / M + pad(1)); arr(); }); if (i < G.length - 1){ rec({ g: g, from: { q: qn }, to: { j: jx }, ret: 1 }, up(qn, jx)); cur = { x: jx, j: jx }; } }
        else { var ex = q0.y - ES.back < 60 ? q0.x : q0.x - inn(q0) * 26; trunk({ q: q0 }, ex, op); arr(); g.slice(1).forEach(function(q, n){ rec({ fx: 1, from: { q: g[n] }, to: { q: q } }, rl(g[n], q) / M + pad(1)); arr(); }); cur = { x: qn.x + (qn.y - ES.back < 60 ? 8 : inn(qn) * 26), q: qn }; } });
      return { b: r.b, u: r.u, s: r.b.dmx.filter(function(d){ return d[1].indexOf('U' + r.u) === 0; })[0][0], its: its, m: mp.map(function(q){ return q.reduce(function(a, b){ return a + b; }, 0); }), mp: mp, fix: -1, recs: recs, JL: JL }; }
    // liaison COLORado → Funstrip : le tronçon du toron finit sur deux raccords débranchables, une rallonge de chaque côté ne se pose qu'avec l'option (régisseur, 23/12/2026)
    function jnt(p, q){ if (!isOpt(p) || !isOpt(q) || p.t === q.t || !via(p, q)) return null; var O = window.OX || 595, M = ptm(), k = +ES.slack || 0, sx = p.x - (p.x < O ? -1 : 1) * (p.y - ES.back < 60 ? 8 : lat(p) ? 48 : 26), ex = q.y - ES.back < 60 ? q.x : q.x + (q.x < O ? -1 : 1) * (lat(q) ? 48 : 26), L = function(m){ return LENS.filter(function(c){ return c >= m; })[0]; }, up = function(f, x){ return (Math.abs(f.y - ES.back) + Math.abs(f.x - x) + hz(f)) / M + .5 + k; };
      return { sx: sx, ex: ex, m: [L(up(p, sx)), L(Math.abs(ex - sx) / M + .3), L(up(q, ex))] }; }
    // projecteurs facultatifs (COLORado, Funstrip : régisseur, 23/12/2026) en bout de ligne : on les enlève sans couper les autres
    function isOpt(it){ return (ES.opt || []).indexOf(it.t) >= 0; }
    function optChain(b, L){ var C = L.filter(function(x){ return !isOpt(x); }), O = L.filter(isOpt); var K2 = C.filter(function(x){ return lkBox(x, uniOf(x)) === b; }); if (K2.length){ var K1 = C.filter(function(x){ return K2.indexOf(x) < 0; }), a1 = K1.length ? chain(b, K1).its : []; K2.sort(function(x, z){ return x.t === z.t ? Math.abs(x.x - b.x) - Math.abs(z.x - b.x) : x.t < z.t ? -1 : 1; }); var ln = function(q){ return q.reduce(function(t, x, i){ return t + rl(i ? q[i - 1] : b, x); }, 0); }, c1 = a1.concat(K2), c2 = K2.concat(K1.length ? chain(K2[K2.length - 1], K1).its : []); if (ln(c2) < ln(c1) * 1.15) c1 = c2; var all = c1.concat(O.length ? chain(c1[c1.length - 1], O).its : []); return { its: all, fix: a1.length + K2.length, m: all.map(function(x, i){ var m = rl(i ? all[i - 1] : b, x) / ptm() + pad(i); return LENS.filter(function(c){ return c >= m; })[0] || Math.ceil(m); }) }; }
      if (!C.length || !O.length){ var c0 = chain(b, L); c0.fix = C.length ? L.length : 0; return c0; }
      function cost(b, its){ return its.reduce(function(s, x, i){ return s + rc(i ? its[i - 1] : b, x); }, 0); } var best = null;
      C.forEach(function(e){ var a = chain(b, C.filter(function(x){ return x !== e; })).its.concat([e]), o = chain(e, O).its, ys = O.map(function(x){ return x.y; }); if (Math.max.apply(null, ys) - Math.min.apply(null, ys) < 20) o = O.slice().sort(function(x, z){ return Math.abs(z.x - (window.OX || 595)) - Math.abs(x.x - (window.OX || 595)); }); var t = cost(b, a) + cost(e, o); if (!best || t < best.t) best = { t: t, a: a, o: o }; });
      var its = best.a.concat(best.o); return { its: its, fix: best.a.length, m: its.map(function(x, i){ var m = rl(i ? its[i - 1] : b, x) / ptm() + pad(i); return LENS.filter(function(c){ return c >= m; })[0] || Math.ceil(m); }) }; }
    function ordTxt(o, fix){ if (fix === -1) return o.map(function(q, i){ var op = isOpt(q), a = i && isOpt(o[i - 1]) && o[i - 1].t === q.t && (o[i - 1].x < 595) === (q.x < 595), z = o[i + 1] && isOpt(o[i + 1]) && o[i + 1].t === q.t && (o[i + 1].x < 595) === (q.x < 595); return (op && !a ? '(' : '') + rf(q) + (op && !z ? ')' : ''); }).join(' → ') + ', option entre parenthèses'; return fix == null || fix >= o.length ? o.map(rf).join(' → ') : (fix ? o.slice(0, fix).map(rf).join(' → ') + ' → ' : '') + 'option : ' + o.slice(fix).map(rf).join(' → '); }
    if (ES && ES.boxes && ES.boxes.some(function(b){ return b.dmx; })) window.SOL_DMX = dmxRuns;
    function rf(it){ return it.fid ? String(it.fid) : it.t === 'ext' ? name(it) : isG(it) ? 'circuit ' + it.addr : (uniOf(it) + '.' + String(it.addr || '?')); }
    // départs du sol, un bloc à la fois : DMX et élec sortent ensemble
    function deps(R, list){ var D = dmxRuns(list); return (ES.boxes || []).concat(ES.ded || []).map(function(b){ var r = [];
        D.filter(function(d){ return d.b === b; }).forEach(function(d){ r.push({ k: d.s, c: 'U' + d.u, u: d.u, o: d.its, m: d.mp.map(function(x){ return x.length > 1 ? '(' + x.join(' + ') + ')' : x[0]; }), t: '', fix: d.fix }); });
        R.arr.filter(function(l){ return l.its.length && (l.k === 'direct' ? l.at[0] === b : near(l.its[0].it, l).b === b); }).forEach(function(l){ var c = l.k === 'direct' ? path(l) : chain(b, l.its.map(function(x){ return x.it; })); r.push({ k: l.k === 'direct' ? l.dn || 'Direct' : l.n + 'G3', c: l.k === 'direct' ? 'élec' : 'gradué', o: c.its, m: c.m, r: l.k === 'direct' ? ralTxt(l) : '', t: load(l) ? load(l) + ' W · ' + Math.round(load(l) / l.max * 100) + ' %' : 'puissance à saisir' }); });
        return { b: b, r: r }; }).filter(function(x){ return x.r.length; }); }
    // rallonges à doublette intégrée, triplettes séparées (matériel du régisseur, 23/12/2026) : on raccorde au lointain, une seule descente par groupe, jamais de remontée.
    // Un bout = { its, n: sorties utiles, m: longueur, X, Y, P: tracé } ; dans P et Y, null = le couloir du lointain.
    function ral(l){ if (l.ral) return l.ral; var b = l.at[0], A = l.its.map(function(x){ return x.it; }), Y0 = ES.back == null ? b.y : ES.back, sb = b.x < (window.OX || 595) ? -1 : 1, out = [], M = ptm();
      function len(P){ var t = 0; for (var i = 1; i < P.length; i++) t += Math.abs(P[i][0] - P[i - 1][0]) + Math.abs((P[i][1] == null ? Y0 : P[i][1]) - (P[i - 1][1] == null ? Y0 : P[i - 1][1])); return t; }
      function add(o, first){ var hh = o.its.reduce(function(s, x){ return Math.max(s, hz(x)); }, 0), m = (len(o.P) + hh * .5) / M + (first ? 1.5 : .7) + (o.its.length ? +ES.slack || 0 : 0); o.m = LENS.filter(function(c){ return c >= m; })[0] || Math.ceil(m); out.push(o); return o; }
      function sd(q){ return q.x < (window.OX || 595) ? -1 : 1; }
      if (l.ded || A.length === 1){ var q = A[0], s1 = sd(q); if (l.ded) add({ its: A, n: 1, X: q.x + s1 * 28, Y: q.y + 5, P: [[b.x, b.y], [q.x + s1 * 28, q.y + 5]] }, true); else if (q.y - Y0 < 60) add({ its: A, n: 1, X: q.x - s1 * 30, Y: q.y - 12, P: [[b.x, b.y], [b.x, null], [q.x - s1 * 30, null], [q.x - s1 * 30, q.y - 12]] }, true); else add({ its: A, n: 1, X: q.x + s1 * 28, Y: q.y + 5, P: [[b.x, b.y], [b.x, null], [q.x + s1 * 28, null], [q.x + s1 * 28, q.y + 5]] }, true); return l.ral = out; }
      function packs(L, key){ L = L.slice().sort(key); var o = []; L.forEach(function(x){ var g = o[o.length - 1]; if (g && g.length < 3 && md(g[g.length - 1], x) / M <= 1.5) g.push(x); else o.push([x]); }); return o; }
      function byX(a, z){ return Math.abs(a.x - b.x) - Math.abs(z.x - b.x); }
      // passage libre pour descendre entre les appareils
      function gap(X, y1, y2){ var best = X, bd = 1e9; for (var x = X - 70; x <= X + 70; x++){ var c = A.every(function(q){ return q.y < y1 - 20 || q.y > y2 + 20 || Math.abs(q.x - x) >= (q.sup ? 18 : 13); }); if (c && Math.abs(x - X) < bd){ bd = Math.abs(x - X); best = x; } } return best; }
      var D = [], La = A.filter(lat), Ce = A.filter(function(q){ return !lat(q); });
      [-1, 1].forEach(function(sx){ var g = packs(La.filter(function(q){ return sd(q) === sx; }), function(a, z){ return a.y - z.y; }); if (g.length) D.push(g.map(function(I){ var m = I[I.length >> 1], ys = I.map(function(q){ return q.y; }); return { its: I, X: m.x + sx * 44, Y: I.length === 3 ? m.y : (Math.min.apply(null, ys) + Math.max.apply(null, ys)) / 2 }; })); });
      var nb = packs(Ce.filter(function(q){ return q.y - Y0 < 60; }), byX).map(function(I){ return { its: I, X: I.length === 2 ? (I[0].x + I[1].x) / 2 : I[I.length >> 1].x, Y: Y0 + 7, back: 1 }; });
      var mi = packs(Ce.filter(function(q){ return q.y - Y0 >= 60; }), byX).map(function(I){ return { its: I, X: I.reduce(function(s, q){ return s + q.x; }, 0) / I.length, Y: Math.max.apply(null, I.map(function(q){ return q.y; })) + 27 }; });
      if (nb.length || mi.length) D.push(nb.concat(mi)); D.sort(function(a, z){ return Math.abs(a[0].X - b.x) - Math.abs(z[0].X - b.x); });
      var cur = [[b.x, b.y], [b.x, null]], first = true, pj = -1;
      D.forEach(function(d, k){ if (k < D.length - 1 || (D.length === 1 && !d[0].back && d.every(function(z){ return z.its.every(isOpt); }))){ add({ its: [], n: k < D.length - 1 ? 2 : 1, X: d[0].X, Y: null, P: cur.concat([[d[0].X, null]]), join: 1, par: pj }, first); pj = out.length - 1; cur = [[d[0].X, null]]; first = false; }
        var p = cur; d.forEach(function(z, i){ var nx = d[i + 1], P, last = i ? d[i - 1] : null; if (!last || last.back && z.back){ P = p.concat([[z.X, null], [z.X, z.Y]]); if (!z.back && !lat(z.its[0])){ var g = gap(z.X, Y0, z.Y); P = p.concat([[g, null], [g, z.Y], [z.X, z.Y]]); } } else { var g2 = last.back ? gap(last.X, last.Y, z.Y) : last.X; P = [[last.X, last.Y], [g2, last.Y], [g2, z.Y], [z.X, z.Y]]; }
          z.n = z.its.length + (nx ? 1 : 0); z.P = P; z.par = i ? out.length - 1 : pj; add(z, first); first = false; p = z.back ? [[z.X, null]] : p; }); });
      return l.ral = out; }
    function ralTxt(l){ return ral(l).map(function(x){ return x.join ? x.m + ' m (raccord au lointain)' : x.m + ' m' + (x.n > 2 ? ' + triplette' : '') + (x.its.length > 1 || ral(l).length > 1 ? ' (' + x.its.map(rf).join(', ') + ')' : ''); }).join(' → '); }
    window.ELEC_RAL = function(l){ return l.k === 'direct' ? ral(l).reduce(function(o, x){ o.push([x.m, 'doublette']); if (x.n > 2) o.push([0, 'triplette séparée']); return o; }, []) : chain(near(l.its[0].it, l).b, l.its.map(function(x){ return x.it; })).m.map(function(m){ return [m, 'gradué']; }); };
    function path(l){ if (l.path) return l.path; var o = []; ral(l).forEach(function(z){ o = o.concat(z.its); }); return l.path = { its: o, m: o.map(function(){ return 0; }) }; }
    function depHTML(R, list){ if (!window.SOL_DMX) return ''; return '<h3 class="dph">Départs du sol, DMX et élec ensemble</h3><table class="elt dpt"><thead><tr><th>Prise</th><th>Ordre des projecteurs</th><th>Câbles</th></tr></thead><tbody>' + deps(R, list).map(function(x){ return '<tr><td colspan="3"><b>' + esc(x.b.lbl.charAt(0).toUpperCase() + x.b.lbl.slice(1).replace(/ \(.*$/, '')) + '</b></td></tr>' + x.r.map(function(q){ return '<tr><td><b>' + esc(q.k) + '</b> <small' + (q.u ? ' style="color:' + ((UC[q.u] || {}).c || '') + '"' : '') + '>' + esc(q.c) + '</small></td><td>' + esc(ordTxt(q.o, q.fix)) + (q.t ? '<br><small>' + esc(q.t) + '</small>' : '') + '</td><td>' + esc(q.r || q.m.join(' + ') + ' m') + '</td></tr>'; }).join(''); }).join('') + '</tbody></table>'; }
    // tous les câbles du sol : [{ n: repère, k, from, to, m, tor: toron ou kit, opt, d: sortie en m depuis le mur, x: sortie sur le couloir, a, z: points }]
    var TLP = 'Toron LEDBeam + Painte', NMS = { quad: 'COLORado', funstripe: 'Funstrip', ledbeam: 'LEDBeam', painte: 'Painte', atomic: 'Atomic', smoke: 'Unique', versa: 'Versatile', acl: 'ACL' };
    function cabs(list){ var R = solve(list), out = [], M = ptm(), SD = function(p){ return p.x < (window.OX || 595) ? 'JAR' : 'COUR'; }, SN = NMS;
      function bx(b){ return SD(b) + (ES.back != null && b.y - ES.back < 60 ? ' loint.' : ' face'); }
      function nm(its){ var g = {}, o = []; its.forEach(function(q){ var t = SN[q.t] || name(q); if (!g[t]){ g[t] = []; o.push(t); } if (g[t].indexOf(rf(q)) < 0) g[t].push(rf(q)); }); return o.map(function(t){ return t + ' ' + g[t].join(', '); }).join(' + '); }
      function kit(its){ return 'Kit ' + (SN[its[0].t] || 'option') + ' ' + SD(its[0]); } function far(b){ return ES.back != null && b.y - ES.back < 60; }
      R.arr.filter(function(l){ return l.k === 'direct' && l.its.length; }).sort(function(a, b){ return (a.br ? a.br.n : 99) - (b.br ? b.br.n : 99); }).forEach(function(l){ var b = l.at[0], Z = ral(l), kids = function(i){ return Z.filter(function(z){ return z.par === i; }); }; Z.forEach(function(z, i){ var P = z.P, ex = null, x0 = null, pz = z.par >= 0 ? Z[z.par] : null, ch = kids(i), op = z.its.length > 0 && z.its.every(isOpt) && !ch.some(function(c){ return !c.its.every(isOpt); });
          P.forEach(function(p){ if (p[1] == null){ if (x0 == null) x0 = p[0]; ex = p[0]; } }); var run = ex != null && Math.abs(ex - x0) / M > .5;
          out.push({ n: (l.dn || 'Direct') + (Z.length > 1 ? '.' + (i + 1) : ''), k: 'élec', from: l.ded ? 'mur, prise dédiée' : pz ? (pz.join ? 'raccord ' : 'bout ') + (l.dn || '') + '.' + (z.par + 1) : 'mur ' + bx(b) + ', prise ' + l.dn, to: z.join ? 'raccord au lointain' : nm(z.its) + (z.n > 2 ? ' (triplette)' : ''), m: z.m, opt: op, tor: op ? kit(z.its) : !l.ded && run ? 'Toron ' + SD(b) : '', d: ex == null || l.ded ? null : Math.abs(ex - b.x) / M, x: ex, b: b, a: pz ? [pz.X, pz.Y] : [b.x, b.y], z: [z.X, z.Y], its: z.its }); }); });
      dmxRuns(list).sort(function(a, b){ return a.s < b.s ? -1 : 1; }).forEach(function(r){ if (r.recs){ r.recs.forEach(function(c, i){ var A = c.from, Z = c.to, o = { n: r.s + '.' + (i + 1), k: 'DMX U' + r.u, m: c.m, opt: c.tr ? c.opt : !c.fx, b: r.JL, d: null, x: null, its: Z.q ? [Z.q] : [], pf: A.q || null, tt: c.g ? kit(c.g) : TLP, a: A.q ? [A.q.x, A.q.y] : A.wall ? [r.JL.x, r.b.y] : [A.j, null], z: Z.q ? [Z.q.x, Z.q.y] : [Z.j, null] };
            if (A.wall){ o.from = 'mur ' + bx(r.b) + ', prise ' + r.s; o.po = 1; } else if (A.q) o.from = nm([A.q]); else o.ja = A.j; if (Z.q) o.to = nm([Z.q]); else o.jb = Z.j;
            if (c.tr){ o.x = c.x; o.d = Math.abs(c.x - r.JL.x) / M; if (A.q) o.sx = A.x; } else if (c.g && (A.j != null || Z.j != null)) o.jn = 1; if (c.ret) o.ret = 1; out.push(o); }); return; }
        r.its.forEach(function(q, i){ var p = i ? r.its[i - 1] : r.b, v = via(p, q), s1 = q.x < (window.OX || 595) ? -1 : 1, ex = v ? (q.y - ES.back < 60 ? q.x : q.x + s1 * (lat(q) ? 48 : 26)) : null, op = isOpt(q), st = i ? p.x : r.b.x;
          var tb = i && v && !op ? ES.boxes.filter(function(x){ return x.id === 'CL'; })[0] : null, sx = i && v ? p.x - (p.x < (window.OX || 595) ? -1 : 1) * (p.y - ES.back < 60 ? 8 : lat(p) ? 48 : 26) : null; if (tb && Math.abs(st - r.b.x) / M < 2.5) tb = null;
          out.push({ n: r.s + (r.its.length > 1 ? '.' + (i + 1) : ''), k: 'DMX U' + r.u, from: i ? nm([p]) : 'mur ' + bx(r.b) + ', prise ' + r.s, to: nm([q]), m: r.m[i], opt: op, sx: sx, tor: tb ? 'Toron COUR' : op ? (i && p.t === q.t ? kit([q]) : '') : v && far(r.b) && Math.abs(st - r.b.x) / M < 2.5 ? 'Toron ' + SD(r.b) : '', d: ex == null ? null : Math.abs(ex - (tb || r.b).x) / M, x: ex, b: tb || r.b, a: [p.x, p.y], z: [q.x, q.y], its: [q], pf: i ? p : null }); }); });
      R.arr.filter(function(l){ return l.k !== 'direct' && l.its.length; }).forEach(function(l){ var b = near(l.its[0].it, l).b, c = chain(b, l.its.map(function(x){ return x.it; })); c.its.forEach(function(q, i){ var p = i ? c.its[i - 1] : b, s1 = q.x < (window.OX || 595) ? -1 : 1, ex = via(p, q) ? (q.y - ES.back < 60 ? q.x : q.x + s1 * (lat(q) ? 48 : 26)) : null;
          out.push({ n: l.n + 'G3' + (c.its.length > 1 ? '.' + (i + 1) : ''), k: 'gradué', from: i ? nm([p]) + ' ' + SD(p).toLowerCase() : 'mur ' + bx(b) + ', prise ' + l.n + 'G3', to: nm([q]) + (c.its.length > 1 ? ' ' + SD(q).toLowerCase() : ''), m: c.m[i], opt: false, tor: i ? '' : 'Gradués ' + SD(b), d: ex == null ? null : Math.abs(ex - b.x) / M, x: ex, b: b, a: [p.x, p.y], z: [q.x, q.y], its: [q], pf: i ? p : null }); }); });
      // un seul toron, de mur à mur, pour les LEDBeam et les Painte du sol ; Funstrip et COLORado se branchent sur des attentes (régisseur, 23/12/2026)
      var LPt = function(q){ return q && (q.t === 'ledbeam' || q.t === 'painte'); }, byN = {}; out.forEach(function(c){ byN[c.n] = c; });
      out.forEach(function(c){ if (c.tt){ c.tor = c.tt; return; } var up = /^(?:bout|raccord) (.*)$/.exec(c.from), old = c.tor; if (/^Toron/.test(c.tor)) c.tor = ''; if (c.k !== 'gradué' && ((c.its || []).some(LPt) || (ES.ligne && c.k === 'élec' && (c.its || []).some(function(q){ return q.t === 'atomic'; })))){ c.tor = TLP; while (up && byN[up[1]]){ byN[up[1]].tor = TLP; byN[up[1]].up = 1; up = /^(?:bout|raccord) (.*)$/.exec(byN[up[1]].from); } } else if (c.k === 'élec' && c.opt && up && byN[up[1]]){ byN[up[1]].tor = TLP; byN[up[1]].up = 1; } else if (/^DMX/.test(c.k) && c.opt && c.x != null && c.pf && c.pf.t !== c.its[0].t) c.tor = TLP; else if (/^DMX/.test(c.k) && c.opt && !c.pf) c.tor = kit(c.its); });
      out.forEach(function(c){ if (c.up && c.tor !== TLP) c.tor = TLP; if (c.tor === TLP && c.k === 'élec' && c.its.length && c.its.every(isOpt)) c.to = 'attente ' + c.to; });
      // options : raccords R1, R2… du jardin à la cour, puis trois morceaux par liaison
      var JN = []; out.forEach(function(c){ var j = !c.tt && c.tor === TLP && c.opt && c.pf ? jnt(c.pf, c.its[0]) : null; if (j){ c.j = j; JN.push(j.sx, j.ex); } [c.ja, c.jb].forEach(function(v){ if (v != null && JN.indexOf(v) < 0) JN.push(v); }); }); JN.sort(function(a, b){ return a - b; });
      out.forEach(function(c){ if (!c.tt) return; var R = function(v){ return 'R' + (JN.indexOf(v) + 1); }; if (c.ja != null) c.from = 'raccord ' + R(c.ja); if (c.jb != null) c.to = (c.ret ? 'retour au raccord ' : 'raccord ') + R(c.jb); if (c.tt === TLP) c.r = [c.ja != null ? R(c.ja) : null, c.jb != null ? R(c.jb) : null]; });
      out = out.reduce(function(o, c){ if (!c.j) return o.concat([c]); var j = c.j, q = c.its[0], ra = 'raccord R' + (JN.indexOf(j.sx) + 1), rb = 'raccord R' + (JN.indexOf(j.ex) + 1), mk1 = function(s, x){ var z = { n: c.n + s, k: c.k, opt: true, b: c.b, jn: 1 }; Object.keys(x).forEach(function(y){ z[y] = x[y]; }); return z; };
        return o.concat([mk1('a', { from: nm([c.pf]), to: ra, m: j.m[0], tor: kit([c.pf]), d: null, x: null, a: c.a, z: [j.sx, null], its: [], pf: c.pf }), mk1('b', { from: ra, to: rb, m: j.m[1], tor: TLP, d: Math.abs(j.ex - c.b.x) / M, x: j.ex, a: [j.sx, null], z: [j.ex, null], its: [], pf: null, r: [ra.slice(8), rb.slice(8)] }), mk1('c', { from: rb, to: nm([q]), m: j.m[2], tor: kit([q]), d: null, x: null, a: [j.ex, null], z: c.z, its: [q], pf: null })]); }, []);
      // cotes du toron de mur à mur : depuis le mur le plus proche
      out.forEach(function(c){ if (c.tor !== TLP || c.x == null) return; ES.boxes.forEach(function(b){ if ((b.id === 'JL' || b.id === 'CL') && Math.abs(c.x - b.x) / M < c.d - .01){ c.d = Math.abs(c.x - b.x) / M; c.b = b; } }); });
      var nT = {}; out.forEach(function(c){ nT[c.tor] = (nT[c.tor] || 0) + 1; }); out.forEach(function(c){ if (/^(Gradués|Toron)/.test(c.tor) && nT[c.tor] < 2) c.tor = ''; }); [TLP, 'Gradués JAR', 'Gradués COUR'].forEach(function(t){ out.filter(function(c){ return c.tor === t; }).sort(function(a, b){ return t === TLP ? (a.x == null ? a.z[0] : a.x) - (b.x == null ? b.z[0] : b.x) : a.d - b.d; }).forEach(function(c, i){ c.l = 'ABCDEFGHIJKLMNOPQRST'.charAt(i); }); }); return out; }
    if (ES && ES.boxes && ES.boxes.some(function(b){ return b.dmx; })) window.SOL_CABS = cabs;
    // schéma d'un toron à l'échelle : tronc le long du lointain, sorties à leur cote, bout de chaque câble
    // tous les points où un câble entre dans le tronc ou en sort, du jardin à la cour
    function torPts(C, t){ var W2 = ['JL', 'CL'].map(function(i){ return ES.boxes.filter(function(b){ return b.id === i; })[0].x; }), M = ptm(), o = []; C.filter(function(c){ return c.tor === t && c.x != null; }).forEach(function(c){ var w = /^mur/.test(c.from); o.push({ c: c, e: 1, w: w, x: w ? c.a[0] : c.sx != null ? c.sx : c.a[0] }, { c: c, e: 0, x: c.x }); });
      o.forEach(function(p){ p.j = (p.x - W2[0]) / M; p.k = (W2[1] - p.x) / M; p.d = Math.min(p.j, p.k); p.m = p.j <= p.k ? 'jardin' : 'cour'; }); return o.sort(function(a, b){ return a.x - b.x || b.e - a.e; }); }
    function torSVG(C, t, list){ var LP = t === TLP, all = C.filter(function(c){ return c.tor === t; }).sort(function(a, b){ return a.l < b.l ? -1 : 1; }); if (!all.length) return '';
      var M = ptm(), OX0 = window.OX || 595, b0 = all[0].b, L = all.filter(function(c){ return c.x != null; }), S2 = all.filter(function(c){ return c.x == null; }), KT = LP ? C.filter(function(c){ return /^Kit/.test(c.tor); }) : [], fr = function(v){ return v.toFixed(1).replace('.', ','); }, o = [], TT = [], PL = [], JQ = [];
      var JB = ES.boxes.filter(function(b){ return b.id === 'JL'; })[0], CB = ES.boxes.filter(function(b){ return b.id === 'CL'; })[0], jar = b0.x < OX0, xa = LP ? JB.x : jar ? b0.x : b0.x - 7 * M, xb = LP ? CB.x : jar ? b0.x + 7 * M : b0.x;
      var W = LP ? 1500 : 1000, mg = 60, k1 = (W - 2 * mg) / (xb - xa), S = k1 * M, XP = function(px){ return mg + (px - xa) * k1; }, col = function(c){ return c.opt ? '#E65100' : c.k === 'gradué' ? '#8D6E00' : /^DMX/.test(c.k) ? '#0F6E6E' : '#1565C0'; }, dsh = function(c){ return /^DMX/.test(c.k) ? ' stroke-dasharray="9 4"' : ''; };
      var s0 = function(c){ return c.sx != null ? c.sx : c.a[0]; }, wall = function(c){ return /^mur/.test(c.from); };
      // couloirs du tronc : les câbles qui ne se recouvrent pas partagent la même ligne
      var LN = [], lane = {}; L.slice().sort(function(a, b){ return Math.abs(b.x - s0(b)) - Math.abs(a.x - s0(a)); }).forEach(function(c){ var u = Math.min(c.x, s0(c)), v = Math.max(c.x, s0(c)), g = 14, tx = wall(c) ? 0 : 150 / k1; if (tx){ if (s0(c) < c.x) u -= tx; else v += tx; } for (var i = 0; ; i++){ if (!LN[i]) LN[i] = []; if (!LN[i].some(function(q){ return u - g < q[1] && v + g > q[0]; })){ LN[i].push([u, v]); lane[c.n] = i; break; } } });
      var n = LN.length, gap = 17, y0 = 204, yB = y0 + n * gap, px = null, lv = 0, LV = {}; L.slice().sort(function(a, b){ return a.x - b.x; }).forEach(function(c){ lv = px != null && (c.x - px) * k1 < 30 ? lv + 1 : 0; px = c.x; LV[c.n] = lv; });
      var mL = Math.max.apply(null, L.map(function(c){ return LV[c.n]; })), yQ = yB + 14 + mL * 26 + 28, yF = yQ + 14, YP = function(py){ return yF + (py - ES.back) * k1; }, inv = [], op = []; all.concat(KT).forEach(function(c){ (c.its || []).concat(c.pf ? [c.pf] : []).forEach(function(q){ (isOpt(q) ? op : inv).push(q); }); }); KT.forEach(function(c){ (c.its || []).forEach(function(q){ op.push(q); }); });
      var yM = Math.max.apply(null, inv.concat(op).map(function(q){ return q.y; })), yE = YP(yM) + 66, by = yE + 14, nr = Math.min(LP ? 7 : 4, all.length), cw = (W - 24) / nr, bh = 118, H = by + (bh + 10) * Math.ceil(all.length / nr) + 4;
      function Tt(x, y, tx, a){ a = a || {}; o.push('<text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" font-size="' + (a.s || 13) + '" font-weight="' + (a.w || 400) + '" text-anchor="' + (a.a || 'start') + '" fill="' + (a.c || '#1C1408') + '"' + (a.h ? ' stroke="' + a.h + '" stroke-width="4" stroke-linejoin="round" paint-order="stroke"' : '') + '>' + esc(tx) + '</text>'); }
      function P(p, c, w, x){ o.push('<path d="M' + p.map(function(q){ return q[0].toFixed(1) + ',' + q[1].toFixed(1); }).join(' L') + '" fill="none" stroke="' + c + '" stroke-width="' + w + '" stroke-linejoin="round"' + (x || '') + '/>'); }
      function R(x, y, w, h, f, st, rx){ o.push('<rect x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" width="' + w.toFixed(1) + '" height="' + h.toFixed(1) + '" rx="' + (rx || 0) + '" fill="' + f + '"' + (st ? ' stroke="' + st + '" stroke-width="1.6"' : '') + '/>'); }
      function dot(x, y, l, c){ o.push('<circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="11" fill="' + c + '" stroke="#fff" stroke-width="2"/>'); Tt(x, y + 4.8, l, { s: 13, w: 700, a: 'middle', c: '#fff' }); }
      // 0 : doublette seule, 1 : avec triplette, 2 : triplette en option
      function plug(x, y, tri){ var w = tri ? 62 : 24; x -= w / 2; [[x, 24, 2, '#1565C0', '#fff', '']].concat(tri ? [[x + 28, 34, 3, tri === 2 ? '#fff' : '#E65100', tri === 2 ? '#E65100' : '#fff', tri === 2 ? '#E65100' : '']] : []).forEach(function(q){ R(q[0], y - 6.5, q[1], 13, q[3], q[5] || '#fff', 3); for (var i = 0; i < q[2]; i++) o.push('<circle cx="' + (q[0] + 7 + i * 10).toFixed(1) + '" cy="' + y.toFixed(1) + '" r="2.4" fill="' + q[4] + '"/>'); }); }
      function tri(c){ return !/triplette/.test(c.to) ? 0 : (c.its || []).every(isOpt) ? 2 : 1; }
      function fix(q){ var io = op.indexOf(q) >= 0, on = io || inv.indexOf(q) >= 0, g = document.createElementNS('http://www.w3.org/2000/svg', 'g'), x = XP(q.x), y = YP(q.y); try { sym(g, q); } catch (e){ return; }
        o.push('<g opacity="' + (on ? 1 : .25) + '"><g transform="translate(' + x.toFixed(1) + ' ' + y.toFixed(1) + ') scale(' + k1.toFixed(3) + ') translate(' + -q.x + ' ' + -q.y + ')">' + (q.sup === 'sur' ? '<rect x="' + (q.x - 15) + '" y="' + (q.y - 15) + '" width="30" height="30" rx="1.5" fill="#EFE4C4" stroke="#5C4A28"/>' : '') + g.innerHTML + '</g></g>'); if (!on) return;
        var dy = q.t === 'funstripe' ? 32 * k1 + 13 : q.t === 'versa' ? 14 * k1 + 14 : 16 * k1 + 13, one = /^(acl|versa)$/.test(q.t); if (q.t === 'quad'){ var s = q.x < OX0 ? 1 : -1; TT.push([x + s * 22 * k1, y + 4, rf(q), { s: 12.5, w: 700, a: s > 0 ? 'start' : 'end', c: '#E65100', h: '#FFFEF9' }]); return; } TT.push([x, y + dy, NMS[q.t] + (one ? ' ' + rf(q) : ''), { s: 10.5, a: 'middle', c: io ? '#E65100' : '#5C4A28', h: '#FFFEF9' }]); if (!one) TT.push([x, y + dy + 13, rf(q), { s: 12.5, w: 700, a: 'middle', c: io ? '#E65100' : '#1C1408', h: '#FFFEF9' }]); }
      function cord(c, x, y){ (c.its || []).forEach(function(q){ P([[x, y], [XP(q.x), YP(q.y) - (q.t === 'funstripe' ? 26 * k1 : 0)]], isOpt(q) ? '#E65100' : '#1565C0', 1.6, ' stroke-dasharray="2 3"'); }); }
      R(0, 0, W, H, '#FFFEF9', '', 8);
      var PT = torPts(C, t), yT = y0 - gap / 2 - 5, fx = PT.map(function(p){ return XP(p.x); }), sp = 15, i0; for (i0 = 0; i0 < 60; i0++) for (var q0 = 1; q0 < fx.length; q0++){ var dd = sp - (fx[q0] - fx[q0 - 1]); if (dd > 0){ fx[q0 - 1] -= dd / 2; fx[q0] += dd / 2; } } var lo = mg + 12, hi = W - mg - 12; fx.forEach(function(v, i){ fx[i] = Math.max(v, lo + i * sp); }); for (i0 = fx.length - 1; i0 >= 0; i0--) fx[i0] = Math.min(fx[i0], hi - (fx.length - 1 - i0) * sp);
      PT.forEach(function(p, i){ var cl = col(p.c), x = XP(p.x), tx = p.c.l + (p.e ? ' entre' : ' sort') + ' · ' + (p.w ? 'au mur' : fr(p.d) + ' m'); P([[fx[i], yT - 20], [x, yT - 3], [x, yT + 4]], cl, 1.6); o.push('<path d="' + (p.e ? 'M' + (x - 4.5) + ',' + (yT - 6) + 'h9l-4.5,8z' : 'M' + (x - 4.5) + ',' + (yT + 2) + 'h9l-4.5,-8z') + '" fill="' + (p.e ? '#fff' : cl) + '" stroke="' + cl + '" stroke-width="1.5"/><text transform="translate(' + (fx[i] + 4.2).toFixed(1) + ' ' + (yT - 25).toFixed(1) + ') rotate(-90)" font-size="12" font-weight="' + (p.e ? 400 : 700) + '" fill="' + cl + '">' + esc(tx) + '</text>'); });
      Tt(16, 26, t.replace('JAR', 'JARDIN') + ' · ' + all.length + ' câbles', { s: 18, w: 700 });
      function rule(x0, s, m){ for (var i = 0; i <= m; i++){ var x = x0 + s * i * S; P([[x, 46], [x, 54]], '#8A7A4A', 1.2); Tt(x, 43, i ? i + ' m' : 'mur', { s: 11, a: 'middle', c: '#5C4A28' }); } P([[x0, 54], [x0 + s * m * S, 54]], '#8A7A4A', 1.2); }
      if (LP || jar){ rule(XP(xa), 1, LP ? 6 : 7); R(XP(xa) - 14, 58, 14, yE - 58, '#C9B37E'); } if (LP || !jar){ rule(XP(xb), -1, LP ? 6 : 7); R(XP(xb), 58, 14, yE - 58, '#C9B37E'); }
      var ux = L.reduce(function(m, c){ return [Math.min(m[0], c.x, s0(c)), Math.max(m[1], c.x, s0(c))]; }, [1e9, -1e9]); R(XP(ux[0]), y0 - gap / 2 - 5, XP(ux[1]) - XP(ux[0]), n * gap + 8, '#EFE6C8');
      list.forEach(function(q){ if (inv.indexOf(q) < 0 && op.indexOf(q) < 0 && NMS[q.t] && q.y <= yM + 2 && q.x > xa && q.x < xb) fix(q); });
      // kits des options, à brancher sur les attentes
      KT.forEach(function(c){ var x1 = XP(c.z[0]), y1 = c.z[1] == null ? yQ : YP(c.z[1]); if (c.jn){ var ja = c.a[1] == null, xj = XP(ja ? c.a[0] : c.z[0]), xf = XP(ja ? c.z[0] : c.a[0]), yf = YP(ja ? c.z[1] : c.a[1]); var st0 = (ja ? c.its[0] : c.pf).t === 'funstripe'; if (c.ret){ xj += xj < W / 2 ? 9 : -9; if (st0) yf += 16; } P([[xj, yQ], [xj, yf], [xf, yf]], '#E65100', 2, ' stroke-dasharray="6 3"'); if (!st0 && (!ja || xj > W / 2 || KT.some(function(z){ return z.ret && z.jb === c.ja; }))) TT.push([xj + (ja ? -7 : 7) * (xj < W / 2 ? 1 : -1), yQ + 118, c.n + ' · ' + c.m + ' m', { s: 11.5, w: 700, c: '#E65100', a: xj < W / 2 === !ja ? 'start' : 'end', h: '#FFFEF9' }]); return; } if (c.k === 'élec'){ var x0 = wall(c) ? XP(c.b.x) : XP(c.a[0]); P(wall(c) ? [[x0, yB + 14], [x1, yB + 14], [x1, y1]] : [[x0, yQ], [x1, yQ], [x1, y1]], '#E65100', 2, ' stroke-dasharray="10 3"'); cord(c, x1, y1); PL.push([x1, y1, 1]); TT.push([x1 + (x1 < W / 2 ? -38 : 38), y1 + 4, c.n + ' · ' + c.m + ' m', { s: 11.5, w: 700, c: '#E65100', a: x1 < W / 2 ? 'end' : 'start', h: '#FFFEF9' }]); }
        else if (wall(c)){ var xw = XP(c.b.x); P([[xw, y1], [x1, y1]], '#E65100', 2, ' stroke-dasharray="6 3"'); TT.push([xw + (xw < W / 2 ? 8 : -8), y1 - 6, 'prise ' + c.from.replace(/.*prise /, '') + ' à la face · ' + c.m + ' m', { s: 11.5, w: 700, c: '#E65100', a: xw < W / 2 ? 'start' : 'end', h: '#FFFEF9' }]); } else P([[XP(c.a[0]), YP(c.a[1])], [x1, y1]], '#E65100', 2, ' stroke-dasharray="6 3"'); });
      function xlr(x, y, l){ R(x - 13, y - 8, 26, 16, '#fff', '#E65100', 8); Tt(x, y + 4.2, l, { s: 11.5, w: 700, a: 'middle', c: '#E65100' }); }
      // suites après la sortie
      S2.forEach(function(c){ var cl = col(c); if (c.k === 'élec'){ var x = XP(c.a[0]), s = c.a[0] < OX0 ? -38 : 32, zx = XP(c.z[0]), zy = c.z[1] == null ? yQ : YP(c.z[1]) + 24; P([[x, yQ], [x + s, yQ], [x + s, zy], [zx, zy]], cl, 3.4); cord(c, zx, zy); PL.push([zx, zy, tri(c)]); c._p = [zx + (s < 0 ? -50 : 50), zy]; } else { P([[XP(c.a[0]), YP(c.a[1])], [XP(c.z[0]), YP(c.z[1])]], cl, 3.4, dsh(c)); var dt = Math.abs(c.a[1] - c.z[1]) > 8 ? .5 : .72; c._p = [XP(c.a[0]) + (XP(c.z[0]) - XP(c.a[0])) * dt + (dt < .6 ? 8 : 0), YP(c.a[1]) + (YP(c.z[1]) - YP(c.a[1])) * dt - (dt < .6 ? 6 : 0)]; } });
      L.forEach(function(c){ var y = y0 + lane[c.n] * gap, x = XP(c.x), cl = col(c), a = XP(s0(c)), w = c.opt ? 3 : 4;
        if (c.sx != null) P([[XP(c.a[0]), YP(c.a[1])], [a, YP(c.a[1])], [a, y]], cl, 2.6, dsh(c)); P([[a, y], [x, y]], cl, w, dsh(c));
        if (!wall(c)){ o.push('<circle cx="' + a.toFixed(1) + '" cy="' + y + '" r="5" fill="#fff" stroke="' + cl + '" stroke-width="2.4"/>'); var ou = a < x ? -1 : 1; TT.push([a + ou * 10, y + 4, c.l + ' · de ' + c.from, { h: '#EFE6C8', s: 11.5, w: 700, c: cl, a: ou < 0 ? 'end' : 'start' }]); }
        if (c.r){ if (c.r[0]){ P([[a, y], [a, yQ]], cl, w, dsh(c)); JQ.push([a, yQ, c.r[0]]); } else if (c.po){ var wx = a + (a < W / 2 ? 7 : -7); P([[a, YP(yM) + 30], [wx, YP(yM) + 30], [wx, y]], cl, w, dsh(c)); TT.push([wx + (a < W / 2 ? 8 : -8), YP(yM) + 35, 'prise ' + c.from.replace(/.*prise /, '') + ' à la face, passe sous la porte · ' + c.m + ' m', { s: 11.5, w: 700, c: cl, a: a < W / 2 ? 'start' : 'end', h: '#FFFEF9' }]); } if (c.r[1]){ P([[x, y], [x, yQ]], cl, w, dsh(c)); JQ.push([x, yQ, c.r[1]]); } else P([[x, y], [x, YP(c.z[1])], [XP(c.z[0]), YP(c.z[1])]], cl, w, dsh(c)); } else if (c.k === 'élec'){ P([[x, y], [x, yQ]], cl, 4); cord(c, x, yQ); PL.push([x, yQ, tri(c)]); } else P([[x, y], [x, YP(c.z[1])], [XP(c.z[0]), YP(c.z[1])]], cl, w, dsh(c)); c._p = [x, yB + 14 + LV[c.n] * 26]; });
      list.forEach(function(q){ if (inv.indexOf(q) >= 0 || op.indexOf(q) >= 0) fix(q); }); PL.forEach(function(q){ plug(q[0], q[1], q[2]); }); JQ.forEach(function(q){ xlr(q[0], q[1], q[2]); }); TT.forEach(function(q){ Tt(q[0], q[1], q[2], q[3]); });
      all.forEach(function(c, k){ var cl = col(c), bY = by + Math.floor(k / nr) * (bh + 10), w = Math.min(226, cw - 8), l = 12 + cw * (k % nr + .5) - w / 2, tr = tri(c), ln = [], nx = C.filter(function(q){ return q !== c && (q.from === 'bout ' + c.n || q.from === 'raccord ' + c.n); }); dot(c._p[0], c._p[1], c.l, cl); delete c._p;
        R(l, bY, w, bh, '#fff', cl, 7); dot(l + w - 18, bY + 17, c.l, cl); Tt(l + 9, bY + 21, c.n + ' · ' + c.m + ' m', { s: 14.5, w: 700, c: cl }); Tt(l + 9, bY + 39, 'part de : ' + (wall(c) ? 'mur, prise ' + c.from.replace(/.*prise /, '') : c.from), { s: 11.5, c: '#5C4A28' });
        if (c.x != null) Tt(l + 9, bY + 55, (function(q){ return 'sort à ' + fr(q.d) + ' m du mur ' + q.m; })(PT.filter(function(p){ return p.c === c && !p.e; })[0]), { s: 11.5, w: 700 }); if (c.k === 'élec') plug(l + 9 + (tr ? 31 : 12), bY + (c.x != null ? 69 : 53), tr);
        nx.filter(function(q){ return !q.opt; }).forEach(function(q){ ln.push(['→ ' + q.n, 700]); }); nx.filter(function(q){ return q.opt; }).forEach(function(q){ ln.push(['attente ' + q.n + ' : COLORado', 700, '#E65100']); });
        if (tr === 2) ln.push(['attente ' + c.to.replace(/^attente | \(triplette\)/g, ''), 700, '#E65100']); else if (c.r) ln.push(['→ ' + c.to, 700, c.r[1] ? '#E65100' : ''], [c.po ? 'passe sous la porte, puis lointain' : 'à demeure dans le toron', 700, '#E65100']); else if (!nx.length) ln.push([(c.opt ? 'attente ' : '→ ') + c.to.replace(' (triplette)', ''), 700, c.opt ? '#E65100' : '']);
        ln.slice(0, 3).forEach(function(q, j){ Tt(l + 9, bY + (c.k === 'élec' ? (c.x != null ? 92 : 77) : c.x != null ? 75 : 60) + j * 16, q[0], { s: q[0].length > 30 ? 10.6 : 12, w: q[1], c: q[2] }); }); });
      return '<svg class="tosv' + (LP ? ' lp' : '') + '" viewBox="0 0 ' + W + ' ' + H.toFixed(0) + '" role="img" aria-label="' + esc('Schéma ' + t) + '" font-family="sans-serif">' + o.join('') + '</svg>'; }
    function torSVGs(list){ var C = cabs(list); return [TLP, 'Gradués JAR', 'Gradués COUR'].map(function(t){ return torSVG(C, t, list); }).filter(Boolean); }
    if (window.SOL_CABS) { window.SOL_TORSVG = torSVGs; window.SOL_TORPTS = function(list){ return torPts(cabs(list), TLP); }; }
    function ptsHTML(C){ var P = torPts(C, TLP), f = function(v){ return v.toFixed(1).replace('.', ','); }; if (!P.length) return ''; return '<h3 class="dph">Points du ' + esc(TLP.toLowerCase().replace('ledbeam', 'LEDBeam').replace('painte', 'Painte')) + ', du jardin à la cour</h3><table class="elt tot"><thead><tr><th>Depuis le jardin</th><th>Depuis la cour</th><th>Point</th><th>Câble</th><th>Côté projecteur ou prise</th></tr></thead><tbody>' + P.map(function(p){ return '<tr><td><b>' + f(p.j) + ' m</b></td><td>' + f(p.k) + ' m</td><td><b>' + p.c.l + '</b> ' + (p.e ? '↓ entre' : '↑ sort') + '</td><td>' + esc(p.c.n) + '</td><td>' + esc(p.e ? 'de ' + p.c.from : 'vers ' + p.c.to) + '</td></tr>'; }).join('') + '</tbody></table>'; }
    function torHTML(list){ if (!window.SOL_CABS) return ''; var C = cabs(list), ord = [], g = {}; C.forEach(function(c){ var t = c.tor || 'À part'; if (!g[t]){ g[t] = []; ord.push(t); } g[t].push(c); }); var w = function(t){ return /^Toron/.test(t) ? 0 : /^Grad/.test(t) ? 1 : /^Kit/.test(t) ? 2 : 3; }; ord.sort(function(a, b){ return w(a) - w(b) || (a < b ? 1 : -1); });
      return '<h3 class="dph">Torons du sol</h3>' + torSVGs(list).map(function(v){ return '<div class="tosc" tabindex="0">' + v + '</div>'; }).join('') + '<div class="note">Schémas à l\'échelle. Bleu : élec. Tirets verts : DMX. Orange : attentes et kits des Funstrip et COLORado, à brancher seulement s\'ils sont là. En haut, chaque point du tronc avec sa cote depuis le mur le plus proche : triangle plein, le câble sort ; triangle creux, il entre. Triplette creuse : à ajouter avec l\'option. R1 à R4 : raccords XLR débranchables, la rallonge vers l\'option se pose de là.</div><table class="elt tot"><thead><tr><th>Câble</th><th>De → vers</th><th>Longueur</th><th>Sort à</th></tr></thead><tbody>' + ord.map(function(t){ return '<tr><td colspan="4"><b>' + esc(t) + '</b></td></tr>' + g[t].slice().sort(function(a, b){ return a.l && b.l ? (a.l < b.l ? -1 : 1) : 0; }).map(function(c){ return '<tr><td><b>' + esc(c.n) + '</b></td><td>' + esc(c.from + ' → ' + c.to) + '</td><td>' + c.m + ' m</td><td>' + (/^(Toron|Grad)/.test(t) ? '<b>' + c.l + '</b>' + (c.d != null ? ' · ' + c.d.toFixed(1).replace('.', ',') + ' m du mur ' + (c.b.x < (window.OX || 595) ? 'jardin' : 'cour') : '') : '') + '</td></tr>'; }).join(''); }).join('') + '</tbody></table>' + ptsHTML(C) + '<div class="note">Longueurs avec 1 m de déplacement possible pour chaque projecteur. Les kits ne sortent que si les COLORado ou les Funstrip sont installés.</div>'; }
    window.SOL_DEP = function(list){ return deps(solve(list), list).map(function(x){ return { n: x.b.lbl.replace(/ \(.*$/, ''), r: x.r.map(function(q){ return [q.k + ' · ' + q.c, ordTxt(q.o, q.fix), q.r || q.m.join(' + ') + ' m', q.t]; }) }; }); };
    window.ELEC_LOAD = load; window.ELEC_W = watts; window.ELEC_POWERED = powered; window.ELEC_ISG = isG; if (ES && ES.boxes) window.ELEC_SOLVE = solve;   // outils.js (bilan par phase)
    function ptm(){ return window.PPM || 81; }   // points du plan par mètre
    function cable(it, l){ if (l.k === 'direct'){ var P = path(l), i0 = P.its.indexOf(it); if (i0 >= 0) return P.m[i0]; } var m = rl(near(it, l).b, it) / ptm() + 2; return [5, 10, 15, 20, 25, 30, 40, 50].filter(function(c){ return c >= m; })[0] || Math.ceil(m); }
    if (ES && ES.boxes) window.ELEC_CABLE = cable;
    function name(it){ return it.t === 'ext' ? (it.lbl || 'Source groupe') : (T[it.t] ? T[it.t].n : it.t) + (it.lbl ? ' « ' + it.lbl + ' »' : ''); }
    function amp(w){ return (w / V).toFixed(1).replace('.', ',') + ' A'; }
    // tableau (panneau du plan et fiche technique)
    function table(R, forPrint){ var rows = R.arr.filter(function(l){ return l.its.length; }).sort(function(a, b){ return a.k === b.k ? (a.n || 0) - (b.n || 0) || a.id.localeCompare(b.id) : a.k === 'direct' ? -1 : 1; });
      var h = '<table class="elt"><thead><tr><th>Ligne</th><th>Projecteurs</th><th>Charge</th><th>Câble</th></tr></thead><tbody>';
      rows.forEach(function(l){ var pc = Math.round(load(l) / l.max * 100), over = load(l) > l.max;
        var cm = l.k === 'direct' ? ralTxt(l) : Math.max.apply(null, l.its.map(function(x){ return cable(x.it, l); })) + ' m';
        h += '<tr class="' + (over ? 'over' : '') + '"><td><b>' + esc(l.k === 'direct' ? 'Direct ' + (l.dn || '16 A') : 'Gradué ' + l.n) + '</b><br><small>' + esc(l.at.map(function(b){ return b.lbl; }).join(' / ')) + (l.br ? '<br>' + l.br.q + ' · général ' + l.br.g : '') + '</small></td><td>'
          + (function(){ var g = {}, ord = []; l.its.forEach(function(x){ var k = name(x.it) + '|' + x.w; if (!g[k]){ g[k] = { n: 0, x: x }; ord.push(k); } g[k].n++; }); return ord.map(function(k){ var o = g[k]; return (o.n > 1 ? o.n + '× ' : '') + esc(name(o.x.it)) + ' <small>' + (o.x.w ? (o.n > 1 ? o.n + ' × ' : '') + o.x.w + ' W' : '? W') + '</small>'; }).join('<br>'); })() + (l.gi && l.gi.length ? '<br><small>+ grill : ' + esc(l.gi.map(name).filter(function(n, i, a){ return a.indexOf(n) === i; }).map(function(n){ return l.gi.filter(function(f){ return name(f) === n; }).length + '× ' + n; }).join(', ')) + ' ' + (l.gr ? l.gr + ' W' : '? W') + '</small>' : '') + '</td><td>' + load(l) + ' W · ' + amp(load(l))
          + (forPrint ? '' : '<div class="elb"><i style="width:' + Math.min(100, pc) + '%"></i></div>') + '<small>' + pc + ' % de ' + (l.k === 'direct' ? '16 A' : (l.max / 1000).toString().replace('.', ',') + ' kW') + (over ? ' · <b>⚠ dépassé</b>' : '') + '</small></td><td>' + esc(cm) + '</td></tr>'; });
      var none = R.out.filter(function(x){ return !x.l; }), unk = R.out.filter(function(x){ return !x.w; });
      h += '</tbody></table>';
      var tot = R.out.reduce(function(s, x){ return s + x.w; }, 0);
      h += '<div class="note">Total ' + tot + ' W · ' + amp(tot) + ' — ' + R.out.length + ' projecteurs alimentés' + (none.length ? ' · <b>⚠ ' + none.length + ' sans ligne possible</b> : ' + esc(none.map(function(x){ return name(x.it); }).join(', ')) : '')
        + (unk.length ? ' · puissance inconnue : ' + esc(unk.map(function(x){ return name(x.it); }).join(', ')) + ' (à saisir dans l\'Inspecteur)' : '') + '. Rallonges à doublette intégrée : une sortie repart vers la suivante, les projecteurs voisins se partagent le reste, avec une triplette au bout s\'il faut plus de 2 sorties. Longueurs d\'après le plan, avec du mou, arrondies au-dessus.' + (R.out.some(function(x){ return x.it.t === 'atomic'; }) ? ' Atomic 3000 : 8 A en moyenne mais jusqu\'à 33 A en pointe (fiche Martin), une ligne pour lui seul est conseillée.' : '') + (ES.note ? ' ' + esc(ES.note) : '') + '</div>';
      return h; }
    window.ELEC_HTML = function(list){ if (!ES || !ES.boxes || !ES.boxes.length) return ''; var R = solve(list); if (!R.out.length) return ''; return '<h2>Répartition électrique du sol</h2>' + depHTML(R, list) + table(R, true); };
    // calque ⚡ sur le plan sol + panneau sous le plan
    var ON = false, tools = $('#pltools'), btn = el('button', { type: 'button', id: 'elecBtn', title: 'Répartition électrique du sol : ligne de chaque projecteur, charge par ligne' }, tools); btn.textContent = '⚡ Élec';
    var pan = el('div', { id: 'elecp', hidden: '' }); svgs.sol.parentNode.insertBefore(pan, svgs.sol.nextSibling);   // sous le plan
    el('style', null, document.head).textContent = '#elecBtn.on{background:#F2A33A;color:#111;border-color:#F2A33A}#elecp{margin:8px 0;padding:10px 12px;border:1px solid var(--rule);border-radius:8px;background:var(--paper);font:13px var(--fn,monospace)}'
      + '#elecp .tosc{overflow-x:auto;margin:0 0 10px;border:1px solid var(--rule);border-radius:8px}#elecp .tosv{display:block;width:100%;min-width:760px;height:auto}#elecp .tosv.lp{min-width:1180px}#elecp h3{margin:0 0 6px;font-size:15px}#elecp .dph:not(:first-child){margin-top:18px}#elecp .emd{margin-bottom:10px}#elecp .emd button{min-height:40px;padding:6px 16px;border:1px solid var(--rule);border-radius:8px;background:var(--paper);color:var(--ink);font:inherit;cursor:pointer}#elecp .emd button[aria-pressed=true]{background:var(--ink);color:var(--paper)}#elecp .elt,.fp .elt{width:100%;border-collapse:collapse}#elecp .elt th,#elecp .elt td{border-bottom:1px solid var(--rule);padding:5px 6px;text-align:left;vertical-align:top}#elecp .elt tr.over td{background:rgba(198,40,40,.1)}'
      + '#elecp .elb{height:6px;background:#ddd;border-radius:3px;overflow:hidden;margin:3px 0;min-width:80px}#elecp .elb i{display:block;height:100%;background:#2E7D32}#elecp tr.over .elb i{background:#C62828}#elecp .note{color:var(--ink-light);margin-top:6px}'
      + '@media (max-width:700px){#elecp .elt thead{display:none}#elecp .elt tr{display:grid;padding:6px 0;border-bottom:1px solid var(--rule)}#elecp .elt td{border:0;padding:2px 0}}';
    var MODE = 'elec', COLS = ['#1565C0', '#00838F', '#8E24AA', '#C2185B', '#3949AB', '#2E7D32'];
    // tracé d'un seul type à la fois (DMX ou élec) : un couloir par ligne le long du lointain, une couleur par ligne
    function draw(){ var old = svgs.sol.querySelector('#elecg'); if (old) old.remove(); if (!ON || !ES) return;
      var R = solve(items()), NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'), OXX = window.OX || 595, BY = (ES.back == null ? 116 : ES.back) - 4; g.id = 'elecg'; g.setAttribute('pointer-events', 'none'); g.setAttribute('class', 'm-' + MODE); svgs.sol.appendChild(g);
      function mk(t, a, p){ var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); (p || g).appendChild(n); return n; }
      var top = null; function sg(p){ return p.x < OXX ? -1 : 1; } function lane(i){ return BY - i * 5.5; } function near0(q){ return q.y - BY < 62; } function xo(q){ return Math.abs(q.x - OXX) > 200 ? 48 : 26; }
      function line(P, col, a){ var d = P.map(function(p, k){ return (k ? 'L' : 'M') + p[0].toFixed(1) + ',' + p[1].toFixed(1); }).join(' '); mk('path', { d: d, fill: 'none', stroke: '#fff', 'stroke-width': 4.6, 'stroke-linejoin': 'round', opacity: .85 }); mk('path', Object.assign({ d: d, fill: 'none', stroke: col, 'stroke-width': 2.6, 'stroke-linejoin': 'round' }, a || {})); }
      function txt1(x, y, t, col, an, fs){ var n = mk('text', { x: x, y: y, 'font-size': fs || 9.5, 'font-weight': 700, 'text-anchor': an || 'middle', fill: col, 'paint-order': 'stroke', stroke: '#fff', 'stroke-width': 3 }, top); n.textContent = t; return n; }
      function pill(b, i, t, col, q){ var w = t.length * 6.1 + 8, x = b.x - sg(b) * (30 + i * (MODE === 'dmx' ? 50 : 40)), y = lane(i); if (q && Math.abs(q.x - b.x) > 100){ x = b.x - sg(b) * 70; y = q.y; } mk('rect', { x: x - w / 2, y: y - 6.5, width: w, height: 13, rx: 6.5, fill: col, stroke: '#fff', 'stroke-width': 1 }, top); var n = mk('text', { x: x, y: y + 3.4, 'font-size': 9.5, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff', style: 'stroke:none' }, top); n.textContent = t; }
      function bloc(x, y, n, col, tip){ var w = n * 7 + 3, q = mk('g', { 'class': 'rb' + n }, top); mk('title', {}, q).textContent = tip; mk('rect', { x: x - w / 2, y: y - 5.5, width: w, height: 11, rx: 2.5, fill: col, stroke: '#fff', 'stroke-width': 1 }, q); for (var k = 0; k < n; k++) mk('circle', { cx: x - w / 2 + 5 + k * 7, cy: y, r: 2.1, fill: '#fff' }, q); return w; }
      var cnt = { '-1': 0, '1': 0 }, up = { '-1': 0, '1': 0 }, todo = [];
      // montée au mur puis couloir : renvoie [x mur, y couloir, n° de couloir]
      function start(b){ var s = sg(b), i = cnt[s]++, low = b.y - BY > 60, wx = b.x - s * (low ? 4 + 5 * up[s]++ : 0); return { i: i, Y: lane(i), P: [[wx, b.y], [wx, lane(i)]] }; }
      // guirlande de projecteur en projecteur (DMX, gradués) : arrivée par l'extérieur, départ vers le lointain par l'intérieur
      function free(X, y1, y2){ var bx = X, bd = 1e9, L = items(); for (var x = X - 40; x <= X + 40; x++) if (Math.abs(x - X) < bd && L.every(function(q){ return q.y < y1 || q.y > y2 - 20 || Math.abs(q.x - x) >= 14; })){ bd = Math.abs(x - X); bx = x; } return bx; }
      function garland(b, its, col, name, num, a, fix){ var cut = -1, st = start(b), P = st.P.slice(), prev = b; if (!via(b, its[0])) P = [[b.x, b.y]];
        its.forEach(function(q, qi){ if (fix != null && qi === fix && qi) cut = P.length - 1; var s = sg(q); if (via(prev, q)){ if (prev !== b){ var ex = prev.x - sg(prev) * (near0(prev) ? 8 : xo(prev)); P.push([ex, prev.y], [ex, st.Y]); } if (near0(q)) P.push([q.x, st.Y], [q.x, q.y]); else { var ix = (ES.porte || []).indexOf(b.id) >= 0 && isOpt(q) ? q.x - s * (xo(q) - (prev === b ? 9 : 0)) : free(q.x + s * (xo(q) + st.i * 4), BY, q.y); P.push([ix, st.Y], [ix, q.y], [q.x, q.y]); } } else if (prev !== b && q.y < prev.y - 40 && Math.abs(prev.x - q.x) > 20 && Math.abs(prev.x - q.x) < 60) P.push([prev.x, prev.y + 8], [q.x, prev.y + 8], [q.x, q.y]); else if (prev !== b && Math.abs(prev.x - q.x) > 80 && Math.abs(prev.y - q.y) > 8 && Math.abs(prev.y - q.y) <= 40){ var hx = q.x + (prev.x < q.x ? -34 : 34); P.push([hx, prev.y], [hx, q.y], [q.x, q.y]); } else if (prev !== b && Math.abs(prev.x - q.x) > 20 && Math.abs(prev.y - q.y) > 40){ var bx = prev.x + (q.x < prev.x ? -1 : 1) * (lat(prev) && (T[prev.t] || {}).sym !== 'smoke' ? 48 : 24); if (Math.abs(q.x) && (T[prev.t] || {}).sym === 'smoke') bx = prev.x + 40; P.push([bx, prev.y], [bx, q.y], [q.x, q.y]); } else P.push([prev === b ? b.x : prev.x, q.y], [q.x, q.y]); prev = q; });
        if (cut > 0){ line(P.slice(0, cut + 1), col, a); line(P.slice(cut), col, { 'stroke-dasharray': '7 3' }); } else line(P, col, fix === 0 ? { 'stroke-dasharray': '7 3' } : a); if (via(b, its[0])) todo.push([b, st.i, name, col]); else todo.push([b, st.i, name, col, its[0]]);
        if (num) its.forEach(function(q, k){ todo.push(function(){ var tall = (T[q.t] || {}).sym === 'strip', x = q.x, y = tall ? q.y - 18 : q.y; var op = fix === -1 ? isOpt(q) : fix != null && k >= fix; mk('circle', { cx: x, cy: y, r: 7.5, fill: op ? '#fff' : col, stroke: op ? col : '#fff', 'stroke-width': op ? 1.8 : 1.3 }, top); var n = mk('text', { x: x, y: y + 3.6, 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle', fill: op ? col : '#fff', style: 'stroke:none' }, top); n.textContent = k + 1; }); }); }
      // rallonges : raccords au lointain, une descente par groupe ; chaque projecteur se branche sur le bout le plus proche
      function cords(l, col){ var b = l.at[0], ded = l.ded, st = ded ? { i: 0, Y: BY, P: [[b.x, b.y]] } : start(b); ral(l).forEach(function(z){ var P = z.P.map(function(p, k){ return [z.P[0][0] === b.x && p[0] === b.x ? st.P[0][0] : p[0], p[1] == null ? st.Y : p[1]]; }), X = z.X, Y = z.Y == null ? st.Y : z.Y, n = z.its.length, s = sg({ x: X }), h = z.back || !lat({ x: X }) && n > 1; line(P, col);
          z.its.forEach(function(q){ mk('path', { d: 'M' + X + ',' + Y + ' L' + q.x + ',' + (z.back && (T[q.t] || {}).sym === 'strip' ? q.y - 26 : q.y), stroke: col, 'stroke-width': 1.3, fill: 'none', 'stroke-dasharray': '3 2' }); });
          todo.push(function(){ var tr = z.n > 2, t = z.m + ' m'; if (z.join){ bloc(X, Y, 2, col, 'Raccord au lointain : rallonge ' + t); txt1(X + s * 12, Y + 13, t, col, s < 0 ? 'end' : 'start'); return; }
            if (h){ bloc(tr ? X - 13 : X, Y, 2, col, 'Rallonge ' + t + ', bout en doublette'); if (tr) bloc(X + 9, Y, 3, '#E65100', 'Triplette séparée'); if (z.back) txt1(X - 25, Y + 3.4, t, col, 'end'); else txt1(X, Y + 17, t, col); } else { bloc(X, tr ? Y - 6 : Y, 2, col, 'Rallonge ' + t + ', bout en doublette'); if (tr) bloc(X, Y + 6, 3, '#E65100', 'Triplette séparée'); txt1(tr ? X + s * 15 : X, tr ? Y + 3.4 : Y + 16, t, col, !tr ? 'middle' : s < 0 ? 'end' : 'start'); } }); });
        if (!ded) todo.push([b, st.i, l.dn || 'D', col]); else todo.push(function(){ txt1(ral(l)[0].X + 2, b.y - 14, 'prise dédiée', col); }); }
      if (MODE === 'dmx' && window.SOL_DMX) dmxRuns(items()).sort(function(a, b){ return a.b.y - b.b.y; }).forEach(function(r){ garland(r.b, r.its, (UC[r.u] || {}).c || '#555', r.s, true, null, r.fix); });
      if (MODE === 'elec'){ var k = 0; R.arr.filter(function(l){ return l.k === 'direct' && l.its.length; }).sort(function(a, b){ return a.at[0].y - b.at[0].y; }).forEach(function(l){ cords(l, load(l) > l.max ? '#C62828' : COLS[k++ % COLS.length]); });
        R.arr.filter(function(l){ return l.k !== 'direct' && l.its.length; }).forEach(function(l){ var nb = near(l.its[0].it, l).b; garland(nb, chain(nb, l.its.map(function(x){ return x.it; })).its, load(l) > l.max ? '#C62828' : '#8D6E00', l.n + 'G3', false, { 'stroke-dasharray': '7 3' }); }); }
      if (MODE === 'toron' && window.SOL_CABS){ var C = cabs(items()), TC = { 'Toron LEDBeam + Painte': '#7B1FA2', 'Gradués JAR': '#8D6E00', 'Gradués COUR': '#8D6E00' };
        C.filter(function(c){ return !c.tor && !c.opt && c.k !== 'gradué'; }).forEach(function(c){ var p0 = [c.a[0], c.a[1] == null ? BY : c.a[1]], p1 = [c.z[0], c.z[1] == null ? BY : c.z[1]], e0 = c.sx != null ? c.sx : p0[0]; line(c.x == null ? [p0, p1] : [p0, [e0, p0[1]], [e0, BY + 9], [c.x, BY + 9], [c.x, p1[1]], p1], '#8A8A8A', { 'stroke-width': 1.4, 'stroke-dasharray': '4 3' }); });
        C.filter(function(c){ return c.tor === TLP && c.x == null; }).forEach(function(c){ line([[c.a[0], c.a[1] == null ? BY : c.a[1]], [c.z[0], c.z[1] == null ? BY : c.z[1]]], '#7B1FA2', { 'stroke-width': 1.8 }); todo.push(function(){ var x = c.k === 'élec' ? c.z[0] : c.a[0] + (c.z[0] - c.a[0]) * .7, y = c.k === 'élec' ? c.z[1] : c.a[1]; mk('circle', { cx: x, cy: y, r: 6.4, fill: '#7B1FA2', stroke: '#fff', 'stroke-width': 1.3 }, top); mk('text', { x: x, y: y + 3.3, 'font-size': 9, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff', style: 'stroke:none' }, top).textContent = c.l; }); });
        Object.keys(TC).forEach(function(t){ var LP = t === TLP, L = C.filter(function(c){ return c.tor === t && c.x != null; }).sort(function(a, b){ return LP ? a.x - b.x : a.d - b.d; }); if (!L.length) return; var gr = /^Grad/.test(t), b = L[0].b, col = TC[t], y = gr ? BY - 14 : BY, sB = sg(b), last = L.reduce(function(m, c){ return [c.x, c.sx].reduce(function(o, v){ return v != null && Math.abs(v - b.x) > Math.abs(o - b.x) ? v : o; }, m); }, b.x);
          L.forEach(function(c){ var ty = c.z[1] == null ? y : c.z[1]; line([[c.x, y], [c.x, ty], [c.z[0], ty]], col, { 'stroke-width': 1.8 }); var ent = c.po || (c.r && c.r[0] && C.some(function(z){ return z.tor === TLP && z.x === c.a[0]; })) ? null : c.sx != null ? c.sx : !/^mur/.test(c.from) ? c.a[0] - (c.r ? 0 : sg(c.b) * 15) : null; if (LP && ent != null) todo.push(function(){ mk('circle', { cx: ent, cy: y, r: 6.6, fill: '#fff', stroke: c.opt ? '#E65100' : col, 'stroke-width': 1.8 }, top); mk('text', { x: ent, y: y + 3.3, 'font-size': 9, 'font-weight': 700, 'text-anchor': 'middle', fill: c.opt ? '#E65100' : col, style: 'stroke:none' }, top).textContent = c.l; }); if (c.sx != null) line([[c.a[0], c.a[1]], [c.sx, c.a[1]], [c.sx, y]], c.opt ? '#E65100' : col, { 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }); });
          var bJ = ES.boxes.filter(function(q){ return q.id === 'JL'; })[0], bC = ES.boxes.filter(function(q){ return q.id === 'CL'; })[0], dT = LP ? 'M' + bJ.x + ',' + bJ.y + ' V' + y + ' H' + bC.x + ' V' + bC.y : 'M' + (b.x - sB * (gr ? 6 : 0)) + ',' + b.y + ' V' + y + ' H' + last;
          mk('path', { d: dT, fill: 'none', stroke: '#fff', 'stroke-width': 9, 'stroke-linejoin': 'round' }); mk('path', { d: dT, fill: 'none', stroke: col, 'stroke-width': Math.min(7, 3 + L.length * 1.2), 'stroke-linejoin': 'round' });
          var px = null, row = 0; L.forEach(function(c, ci){ if (c.po) line([[c.b.x, c.a[1]], [c.b.x + sg(c.b) * -9, c.a[1]], [c.b.x + sg(c.b) * -9, y]], '#E65100', { 'stroke-width': 1.8, 'stroke-dasharray': '5 3' }); var cc = c.opt ? '#E65100' : col, end = !gr && ci === L.length - 1; row = px != null && Math.abs(c.x - px) < 34 ? row + 1 : 0; px = c.x; var rr = row, cy = gr ? y : y + rr * (L.length > 4 ? 11 : 3); todo.push(function(){ mk('circle', { cx: c.x, cy: cy, r: 7.2, fill: cc, stroke: '#fff', 'stroke-width': 1.4 }, top); var n = mk('text', { x: c.x, y: cy + 3.6, 'font-size': 10, 'font-weight': 700, 'text-anchor': 'middle', fill: '#fff', style: 'stroke:none' }, top); n.textContent = c.l; if (L.length > 4) return; if (end) rr = 1; txt1(c.x + sB * (rr ? -10 : 10), gr ? y - 9 : end ? y - 6 : y + 17, c.d.toFixed(1).replace('.', ',') + ' m', col, (rr ? -sB : sB) < 0 ? 'end' : 'start', 9.5); }); }); });
        var K = {}; C.filter(function(c){ return /^Kit/.test(c.tor); }).forEach(function(c){ K[c.tor] = K[c.tor] || 1; }); items().filter(isOpt).forEach(function(q){ var t = 'Kit ' + (q.t === 'quad' ? 'COLORado' : 'Funstrip') + ' ' + (q.x < OXX ? 'JAR' : 'COUR'); if (!K[t]) return; if (K[t] === 1) K[t] = [1e9, 1e9, -1e9, -1e9]; var hy = (T[q.t] || {}).sym === 'strip' ? 32 : 16; K[t] = [Math.min(K[t][0], q.x - 20), Math.min(K[t][1], q.y - hy), Math.max(K[t][2], q.x + 20), Math.max(K[t][3], q.y + hy)]; });
        Object.keys(K).forEach(function(t){ var k = K[t]; if (k === 1) return; mk('rect', { x: k[0], y: k[1], width: k[2] - k[0], height: k[3] - k[1], rx: 6, fill: '#E65100', 'fill-opacity': .07, stroke: '#E65100', 'stroke-width': 1.6, 'stroke-dasharray': '6 3' }); todo.push(function(){ var cr = /COLOR/.test(t), L1 = /JAR/.test(t); if (cr) txt1((k[0] + k[2]) / 2, k[3] + 13, t, '#E65100', 'middle', 9.5); else txt1(L1 ? k[2] + 5 : k[0] - 5, L1 ? k[3] - 16 : k[3] - 3, t, '#E65100', L1 ? 'start' : 'end', 9); }); }); }
      top = mk('g', {}); todo.forEach(function(t){ if (typeof t === 'function') t(); else pill(t[0], t[1], t[2], t[3], t[4]); });
      pan.innerHTML = '<div class="emd" role="group" aria-label="Tracé affiché"><b>Sur le plan :</b> <button type="button" data-m="elec" aria-pressed="' + (MODE === 'elec') + '">⚡ Élec</button> <button type="button" data-m="dmx" aria-pressed="' + (MODE === 'dmx') + '">DMX</button>' + (window.SOL_CABS ? ' <button type="button" data-m="toron" aria-pressed="' + (MODE === 'toron') + '">Torons</button>' : '') + '</div>' + (MODE === 'toron' ? torHTML(items()) : '') + depHTML(R, items()) + '<h3 class="dph">⚡ Répartition électrique du sol</h3>' + table(R) + '<div class="note">Les câbles longent le lointain, avec les raccords au lointain et une seule descente par groupe. Vue élec : une couleur par prise, boîtier à 2 trous = bout de rallonge en doublette, orange à 3 trous = triplette ajoutée, pointillé fin = cordon du projecteur, brun = gradué. Vue DMX : les numéros donnent l\'ordre du tirage ; tirets et numéros creux = COLORado et Funstrip, facultatifs, sur l\'U7 (prises de face). Les 4 LEDBeam sont chaînées entre elles depuis le jardin, les 2 Painte depuis la cour. En automatique, l\'élec sort d\'abord des blocs du lointain, une ligne pour les latéraux et une pour le centre quand il reste une prise, et un strobe ou une machine à brouillard a sa prise. Pour changer : sélectionne le projecteur en mode implantation ▸ Inspecteur ▸ Ligne.</div>'; }
    pan.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('[data-m]'); if (b){ MODE = b.getAttribute('data-m'); draw(); var n = pan.querySelector('[data-m="' + MODE + '"]'); if (n) n.focus({ preventScroll: true }); } });
    btn.onclick = function(){ if (!ES || !ES.boxes || !ES.boxes.length){ toast('Arrivées électriques du sol pas encore renseignées pour cette salle.', [], 5000); return; }
      ON = !ON; btn.classList.toggle('on', ON); pan.hidden = !ON; if (ON && typeof show === 'function' && svgs.sol.hasAttribute('hidden')) show('sol'); draw(); };
    // fiche d'un bloc mural : carré ⚡ cliquable en permanence sur le plan du sol
    var BF = null, bfFrom = null;
    function bfClose(){ if (!BF) return; BF.remove(); BF = null; if (bfFrom && bfFrom.focus) bfFrom.focus(); }
    function bfOpen(b, from){ bfClose(); bfFrom = from; var V = VISITOR(), R = solve(items()), nm = b.lbl.charAt(0).toUpperCase() + b.lbl.slice(1).replace(/ \(.*$/, '');
      function who(l){ var c = {}; l.its.forEach(function(o){ var n = name(o.it); c[n] = (c[n] || 0) + 1; }); var a = Object.keys(c).map(function(n){ return (c[n] > 1 ? c[n] + '× ' : '') + n; }), g = {}; (l.gi || []).forEach(function(f){ var n = name(f); g[n] = (g[n] || 0) + 1; });
        return a.concat(Object.keys(g).map(function(n){ return (g[n] > 1 ? g[n] + '× ' : '') + n + ' (grill)'; })).join(', '); }
      function row(k, s, l){ var w = l ? load(l) : 0, t = l ? who(l) : ''; return '<tr' + (l && w > l.max ? ' class="over"' : '') + '><td><b>' + esc(k) + '</b>' + (s ? '<br><small>' + esc(s) + '</small>' : '') + '</td><td>' + (V || !l ? '' : t ? esc(t) + '<br><small>' + (w ? w + ' W · ' + Math.round(w / l.max * 100) + ' % de ' + (l.max / 1000).toFixed(1).replace('.', ',') + ' kW' : 'puissance inconnue') + '</small>' : '<span class="fr">libre</span>') + '</td></tr>'; }
      var ds = R.arr.filter(function(l){ return l.k === 'direct' && l.at[0] === b; }), gs = R.arr.filter(function(l){ return l.k === 'grad' && l.at.indexOf(b) >= 0; }), au = [['Harting', b.hart && b.hart + ' (mêmes circuits que les prises)'], ['Triphasé', b.tri], ['Son et backline', b.son], ['Réseau', b.res], ['Multipaire / vidéo', b.mod], ['Repère', b.nom && b.nom.replace(/^Repère /, '')]].filter(function(x){ return x[1]; });
      // façade du bloc : INF[clé] = { t: titre, s: [lignes], l: ligne élec }
      var INF = {}, uOf = {}; (b.dmx || []).forEach(function(d){ uOf[d[0].slice(-2)] = d[1]; });
      function uCol(n){ var u = (/U(\d)/.exec(uOf[n] || '') || [])[1]; return (UC[u] || {}).c || '#8A8A8A'; }
      function pcOf(l){ return Math.round(load(l) / l.max * 100); }
      function sock(k, l, sub){ INF[k] = { t: k, s: sub, l: l }; var u = l.its.length || (l.gi || []).length, pc = pcOf(l), st = V ? 'na' : !u ? 'li' : load(l) > l.max ? 'ov' : 'oc';
        return '<button type="button" class="sk ' + st + '" data-k="' + esc(k) + '" aria-label="' + esc(k + (V ? '' : !u ? ', libre' : load(l) ? ', ' + pc + ' %' : ', occupé')) + '"><i style="--p:' + (V ? 0 : u ? Math.max(6, Math.min(100, pc)) : 0) + '"><u></u></i><b>' + esc(k) + '</b><small>' + (V ? '' : !u ? 'libre' : load(l) ? pc + ' %' : '? W') + '</small></button>'; }
      var S = gs.map(function(l){ var o = l.at.filter(function(x){ return x !== b; })[0]; return sock(l.n + 'G3', l, ['Gradué · circuit ' + l.n, o ? 'Même circuit au ' + o.lbl.replace(/ \(.*$/, '') : '', b.hart ? 'Repris sur la Harting' : '']); })
        .concat(ds.map(function(l){ return sock(l.dn || 'Direct', l, ['Direct 16 A', l.br && !V ? 'Disjoncteur ' + l.br.q + ' · général ' + l.br.g + ' (30 mA)' : '']); }));
      function other(k, cls, art, t, lines){ INF[k] = { t: t, s: lines }; return '<button type="button" class="' + cls + '" data-k="' + esc(k) + '" aria-label="' + esc(t) + '">' + art + '<b>' + esc(k) + '</b></button>'; }
      var P3 = '<i><u></u></i>', bas = (b.hart ? other('Harting', 'hg', '<i>' + new Array(17).join('<u></u>') + '</i>', 'Harting ' + b.hart, ['Mêmes circuits que les 6 prises graduées du bloc : la charge s\'additionne.']) : '')
        + (b.son ? other('Son / backline', 'ce bl', P3, 'Direct son et backline', [b.son, 'Réservé au son et au backline, pas pour la lumière.']) : '') + (b.tri ? other('32 A', 'ce rg', P3, 'Triphasé 32 A', [b.tri]) : '');
      var KN = { MIC: 'Ligne micro', MOD: 'Ligne modulation', ETH: 'Réseau', VID: 'Vidéo', DMX: 'DMX, XLR 5', RJ: 'DMX, RJ45' };
      function conn(R0){ return (R0 || []).map(function(r){ return '<div class="cr" style="--n:' + r.length + '">' + r.map(function(c){ if (!c) return '<span></span>'; var p = c.split(' '), d = p[0] === 'DMX' || p[0] === 'RJ', u = d ? uOf[p[1]] : ''; INF[c] = { t: d ? 'DMX ' + p[1] : c, s: [KN[p[0]], u ? 'Univers ' + u : '', /guest/.test(u) ? 'Boîtier réservé aux groupes : ne rien y brancher de la maison.' : ''].concat(d && !V ? dmxRuns(items()).filter(function(r){ return r.b === b && r.s === 'DMX ' + p[1]; }).map(function(r){ return 'Ordre : ' + ordTxt(r.its, r.fix); }) : []) };
        return '<button type="button" class="cn ' + (p[0] === 'ETH' || p[0] === 'RJ' ? 'rj' : 'xl') + (d ? ' dm' : '') + '" data-k="' + esc(c) + '"' + (d ? ' style="--c:' + uCol(p[1]) + '"' : '') + ' aria-label="' + esc(INF[c].t + ' ' + KN[p[0]]) + '"><i></i><b>' + esc(d ? (p[0] === 'RJ' ? 'RJ45' : c) : c) + '</b>' + (d && p[0] === 'DMX' ? '<em>' + esc(u.replace(' guest', '')) + '</em>' : '') + '</button>'; }).join('') + '</div>'; }).join(''); }
      function boit(t, R0){ return R0 ? '<div class="fa cf">' + (t ? '<div class="tp">' + esc(t) + '</div>' : '') + conn(R0) + '</div>' : ''; }
      BF = el('div', { id: 'elbf', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Bloc ' + b.lbl }, document.body);
      BF.innerHTML = '<div class="bx"><div class="hd"><h3>⚡ ' + esc(nm) + '</h3><button type="button" class="cl" aria-label="Fermer">×</button></div><div class="bd">'
        + '<div class="fa"><div class="sg">' + S.join('') + '</div>' + (bas ? '<div class="ba">' + bas + '</div>' : '') + '</div>' + boit(b.tp, b.cn) + boit(b.gt, b.cg)
        + '<div class="inf" aria-live="polite"></div>'
        + (V ? '' : '<p class="lg"><span class="li">libre</span><span class="oc">occupé</span><span class="ov">surcharge</span></p>')
        + '<details><summary>Liste complète</summary><table>' + ds.map(function(l){ return row(l.dn || 'Direct', V || !l.br ? '' : 'disjoncteur ' + l.br.q + ' · général ' + l.br.g, l); }).join('') + gs.map(function(l){ return row(l.n + 'G3', '', l); }).join('')
        + (b.dmx || []).map(function(d){ return '<tr><td><b>' + esc(d[0]) + '</b></td><td>' + esc(d[1]) + '</td></tr>'; }).join('') + au.map(function(x){ return '<tr><td><b>' + esc(x[0]) + '</b></td><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</table></details>'
        + (V ? '' : '<p class="nt">Occupation d\'après le plan, pas d\'après ce qui est vraiment branché. Sans ligne choisie, la prise la plus proche est supposée.</p>') + '</div></div>';
      var inf = BF.querySelector('.inf');
      function pick(k){ var n = INF[k], l = n && n.l; if (!n) return; Array.prototype.forEach.call(BF.querySelectorAll('[data-k]'), function(q){ q.setAttribute('aria-pressed', q.getAttribute('data-k') === k ? 'true' : 'false'); });
        inf.innerHTML = '<h4>' + esc(n.t) + '</h4>' + n.s.filter(Boolean).map(function(t){ return '<div>' + esc(t) + '</div>'; }).join('')
          + (l && !V ? '<div class="wh">' + (who(l) ? esc(who(l)) : '<span class="fr">Libre sur le plan</span>') + '</div>' + (load(l) ? '<div class="br' + (load(l) > l.max ? ' ov' : '') + '"><i style="width:' + Math.min(100, pcOf(l)) + '%"></i></div><div>' + load(l) + ' W sur ' + l.max + ' W · reste ' + Math.max(0, l.max - load(l)) + ' W</div>' : who(l) ? '<div>Puissance inconnue</div>' : '') : ''); }
      BF.querySelector('.bd').addEventListener('click', function(e){ var q = e.target.closest && e.target.closest('[data-k]'); if (q) pick(q.getAttribute('data-k')); });
      inf.textContent = 'Touche une prise pour voir son détail.';
      var x = BF.querySelector('.cl'); x.onclick = bfClose; x.focus(); BF.onclick = function(e){ if (e.target === BF) bfClose(); };
      BF.onkeydown = function(e){ e.stopPropagation(); if (e.key === 'Escape') bfClose(); else if (e.key === 'Tab'){ var F = BF.querySelectorAll('button,summary'), a = F[0], z = F[F.length - 1]; if (e.shiftKey && document.activeElement === a){ e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z){ e.preventDefault(); a.focus(); } } }; }
    function bfDraw(){ if (!ES || !ES.boxes || !ES.boxes.length) return; var o = svgs.sol.querySelector('#elecb'); if (o){ if (o !== svgs.sol.lastChild) svgs.sol.appendChild(o); return; }
      var NS = 'http://www.w3.org/2000/svg', g = document.createElementNS(NS, 'g'); g.id = 'elecb'; svgs.sol.appendChild(g);
      ES.boxes.forEach(function(b){ function mk(t, a, p){ var n = document.createElementNS(NS, t); for (var k in a) n.setAttribute(k, a[k]); p.appendChild(n); return n; }
        var q = mk('g', { 'class': 'elbx', tabindex: 0, role: 'button', 'aria-label': 'Prises du ' + b.lbl }, g); mk('title', {}, q).textContent = 'Prises du ' + b.lbl.replace(/ \(.*$/, '');
        mk('rect', { x: b.x - 26, y: b.y - 26, width: 52, height: 52, fill: 'transparent' }, q); mk('rect', { 'class': 'sq', x: b.x - 9, y: b.y - 9, width: 18, height: 18, rx: 3, fill: '#F2A33A', stroke: '#5C4A28', 'stroke-width': 1.2 }, q);
        mk('text', { x: b.x, y: b.y + 4, 'font-size': 11, 'text-anchor': 'middle', fill: '#111' }, q).textContent = '⚡';
        ['pointerdown', 'mousedown', 'touchstart'].forEach(function(ev){ q.addEventListener(ev, function(e){ e.stopPropagation(); }, { passive: true }); });
        q.addEventListener('click', function(e){ e.stopPropagation(); bfOpen(b, q); }); q.addEventListener('keydown', function(e){ if (e.key === 'Enter' || e.key === ' '){ e.preventDefault(); e.stopPropagation(); bfOpen(b, q); } }); }); }
    el('style', null, document.head).textContent = '.elbx{cursor:pointer;outline:none}.elbx:hover .sq,.elbx:focus-visible .sq{stroke:#C62828;stroke-width:2.6}@media print{#elecb{display:none}}'
      + '#elbf{position:fixed;inset:0;z-index:9000;background:rgba(20,14,4,.45);display:flex;align-items:center;justify-content:center;padding:12px}#elbf .bx{background:var(--paper,#FBF7EC);color:var(--ink,#1C1408);border-radius:12px;width:100%;max-width:560px;max-height:100%;display:flex;flex-direction:column;font:14px/1.4 var(--fn,sans-serif)}'
      + '#elbf .hd{display:flex;align-items:center;justify-content:space-between;padding:8px 8px 8px 16px;border-bottom:1px solid var(--rule)}#elbf h3{margin:0;font-size:17px}#elbf .hd button{min-width:44px;min-height:44px;font-size:22px;border:0;background:none;color:inherit;cursor:pointer}#elbf .bd{overflow:auto;padding:4px 16px 14px}'
      + '#elbf h4{margin:12px 0 4px;font-size:13px}#elbf p{margin:0}#elbf table{width:100%;border-collapse:collapse}#elbf td{padding:5px 6px 5px 0;border-bottom:1px solid var(--rule);vertical-align:top;text-align:left}#elbf td:first-child{width:42%}#elbf tr.over td{color:#C62828}#elbf .fr{color:#2E7D32}#elbf .dx{display:inline-block;border:2px solid;border-radius:8px;padding:4px 9px;margin:0 6px 6px 0}#elbf .nt{margin-top:10px;font-size:12px;opacity:.75}'
      + '#elbf .fa{background:#1B1B1D;border:1px solid #3A3A3E;border-radius:10px;padding:12px 10px;margin-top:10px;color:#F4F1E8}#elbf .fa button{border:0;background:none;color:inherit;font:inherit;cursor:pointer;padding:4px 0;border-radius:8px;display:flex;flex-direction:column;align-items:center;gap:3px;min-width:0;min-height:44px}#elbf .fa button[aria-pressed=true]{background:#46464C}#elbf .fa button:focus-visible{outline:2px solid #F2A33A}#elbf .fa b{font-size:13px;white-space:nowrap}'
      + '#elbf .sg{display:grid;grid-template-columns:repeat(4,1fr);gap:8px 4px}#elbf .sk{--k:#6FCF73}#elbf .sk.oc{--k:#F2A33A}#elbf .sk.ov{--k:#FF6B5E}#elbf .sk.na{--k:#77777D}#elbf .sk i{width:58px;height:58px;border-radius:50%;display:grid;place-items:center;background:conic-gradient(var(--k) calc(var(--p)*1%),#48484E 0)}#elbf .sk.li i{background:#6FCF73}#elbf .sk u{width:46px;height:46px;border-radius:50%;background:radial-gradient(circle at 50% 24%,#B9B9BE 0 3px,transparent 3.6px),radial-gradient(circle at 30% 56%,#000 0 4px,transparent 4.6px),radial-gradient(circle at 70% 56%,#000 0 4px,transparent 4.6px),#2F2F33}#elbf .sk small{font-size:12px;color:var(--k)}#elbf .sk.na small{display:none}'
      + '#elbf .ba{display:flex;justify-content:space-around;align-items:flex-end;gap:10px;margin-top:10px;padding-top:10px;border-top:1px solid #3A3A3E}#elbf .hg i{display:grid;grid-template-columns:repeat(8,7px);gap:4px 5px;padding:9px 12px;background:#D9D3BE;border:4px solid #8C8C90;border-radius:5px}#elbf .hg u{width:7px;height:7px;border-radius:50%;background:#4A4638}'
      + '#elbf .ce{min-width:64px!important}#elbf .ce i{width:46px;height:46px;border-radius:50%;display:grid;place-items:center;background:var(--q)}#elbf .ce.bl{--q:#2F7FD6}#elbf .ce.rg{--q:#D8322A}#elbf .ce u{width:30px;height:30px;border-radius:50%;background:radial-gradient(circle at 50% 22%,#fff 0 2.6px,transparent 3px),radial-gradient(circle at 24% 62%,#fff 0 2.2px,transparent 2.8px),radial-gradient(circle at 76% 62%,#fff 0 2.2px,transparent 2.8px),#1B1B1D}'
      + '#elbf .tp{display:table;margin:0 auto 10px;padding:3px 12px;background:#5FE02E;color:#10240A;font-weight:700;font-size:13px;text-align:center;transform:rotate(-1deg)}#elbf .cr{display:grid;grid-template-columns:repeat(var(--n),minmax(0,1fr));gap:2px}#elbf .cr+.cr{margin-top:6px}#elbf .cr[style*="--n:3"]{max-width:260px;margin-left:auto;margin-right:auto}#elbf .cn i{width:28px;height:28px;border-radius:50%;border:3px solid #A9A9AE;background:radial-gradient(circle at 50% 28%,#D8D8DC 0 2px,transparent 2.5px),radial-gradient(circle at 30% 62%,#D8D8DC 0 2px,transparent 2.5px),radial-gradient(circle at 70% 62%,#D8D8DC 0 2px,transparent 2.5px),#000;box-sizing:border-box}#elbf .cn.rj i{border-radius:5px;background:linear-gradient(#D9B24C,#D9B24C) 50% 5px/14px 4px no-repeat,#000}#elbf .cn b{font-size:11px;font-weight:600;white-space:normal;text-align:center;line-height:1.15}#elbf .cn.dm i{border-color:var(--c);box-shadow:0 0 0 2px #F4F1E8}#elbf .cn em{font-style:normal;font-weight:700;font-size:12px;background:var(--c);color:#fff;border-radius:5px;padding:0 6px}'
      + '#elbf .inf{position:sticky;bottom:0;background:var(--paper,#FBF7EC);box-shadow:0 -6px 14px rgba(0,0,0,.18);margin-top:10px;padding:10px 12px;border:1px solid var(--rule);border-radius:10px;min-height:74px}#elbf .inf h4{margin:0 0 2px;font-size:16px}#elbf .wh{margin-top:6px;font-weight:600}#elbf .br{height:8px;border-radius:4px;background:var(--rule);overflow:hidden;margin:6px 0 4px}#elbf .br i{display:block;height:100%;background:#F2A33A}#elbf .br.ov i{background:#C62828}#elbf .lg{display:flex;gap:14px;margin:8px 0;font-size:12px}#elbf .lg span{font-size:12px;color:inherit}#elbf .lg span::before{content:"";display:inline-block;width:10px;height:10px;border-radius:50%;margin-right:5px;background:#6FCF73}#elbf .lg .oc::before{background:#F2A33A}#elbf .lg .ov::before{background:#FF6B5E}#elbf summary{cursor:pointer;padding:10px 0;min-height:24px}'
      + '@media (max-width:640px){#elbf .cn b{width:min-content}#elbf{align-items:flex-end;padding:0}#elbf .bx{border-radius:14px 14px 0 0;max-height:88%}}';
    bfDraw();
    var _pdE = plDraw; plDraw = function(){ _pdE.apply(this, arguments); if (ON) draw(); bfDraw(); };
    // Inspecteur : ligne et puissance du projecteur sélectionné
    var _piE = plInspector; plInspector = function(){ _piE.apply(this, arguments); var it = PL.items[PL.sel]; if (!ES || !PL.on || !powered(it)) return; var VIS0 = VISITOR();   // plan simple : puissance seulement, pas de choix de ligne
      var ib = $('#ib'); if (!ib || ib.querySelector('.elx')) return;
      var R = solve(PL.items), me = R.out.filter(function(x){ return x.it === it; })[0], box = el('div', { 'class': 'pli elx', style: 'margin-top:8px' }, ib.querySelector('.ib') || ib);
      var l1 = el('label', null, box); l1.textContent = '⚡ Ligne'; var s = el('select', { style: 'width:100%' }, box), g = isG(it);
      el('option', { value: '' }, s, 'Auto' + (me && me.l && me.how !== 'main' ? ' → ' + (me.l.k === 'direct' ? 'direct ' + (me.l.dn || '16 A') + ' ' + me.l.at[0].lbl : 'gradué ' + me.l.n) : ''));
      R.arr.filter(function(l){ return l.k === (g ? 'grad' : 'direct'); }).forEach(function(l){ var o = el('option', { value: l.id }, s, (l.k === 'direct' ? 'Direct ' + (l.dn || '16 A') + ' · ' + l.at[0].lbl : 'Gradué ' + l.n + ' · ' + l.at.map(function(b){ return b.lbl; }).join(' / ')) + ' (' + load(l) + ' W' + (l.gi && l.gi.length ? ', pris au grill' : '') + ')'); if (it.ln === l.id) o.selected = true; });
      s.onchange = function(){ if (s.value) it.ln = s.value; else delete it.ln; plSave(); INS.for = -1; plDraw(); };
      if (VIS0){ l1.style.display = 'none'; s.style.display = 'none'; }
      var l2 = el('label', null, box); l2.textContent = 'Puissance (W)'; var p = el('input', { type: 'number', min: '0', max: '20000', step: '10', placeholder: String(watts(Object.assign({}, it, { pw: 0 })) || '?'), style: 'width:100%' }, box); if (+it.pw > 0) p.value = it.pw;
      p.onchange = function(){ var v = Math.max(0, Math.min(20000, Math.round(+p.value || 0))); if (v) it.pw = v; else delete it.pw; plSave(); plDraw(); };
      if (!VIS0 && me && me.l && load(me.l) > me.l.max){ var w = el('div', { style: 'color:#C62828;margin-top:4px' }, box); w.textContent = '⚠ Ligne surchargée : ' + load(me.l) + ' W pour ' + me.l.max + ' W.'; } };
  })();

  /* ════════ 31b. SUPPORT DES PROJECTEURS SOL : au sol, sur pied ou surélevé (hauteur en m) ════════
     Noté sur l'élément (it.sup = 'pied' | 'sur', it.h en m), repris par les vues Face / Côté / Iso (vues.js). */
  if (window.PAGE_MODE !== 'son' && window.PL && $('#pltools')) (function(){
    var SUPL = { '': 'Au sol', pied: 'Sur pied', sur: 'Sur cube' };
    function supDef(k){ return ((window.PL_SUP || {})[k]) || (k === 'pied' ? 1.8 : 0.4); }
    function supOk(it){ return !!it && T[it.t] && !T[it.t].deco; }
    function supTxt(it){ if (!it.sup) return ''; var h = +it.h || supDef(it.sup); return (it.sup === 'pied' ? (it.vert ? '⊥ pied, debout ' : '⊥ pied ') : h >= .6 ? '▭ cube haut ' : '▭ cube bas ') + String(Math.round(h * 100) / 100).replace('.', ',') + ' m'; }
    var _piSup = plInspector; plInspector = function(){ var r = _piSup.apply(this, arguments); var it = PL.items[PL.sel], ib = $('#ib'); if (!PL.on || !ib || !supOk(it) || ib.querySelector('.supx')) return r;
      var box = el('div', { 'class': 'pli supx', style: 'margin-top:8px' }, ib.querySelector('.ib') || ib); el('label', null, box).textContent = 'Support';
      var row = el('div', { style: 'display:flex;gap:4px;flex-wrap:wrap' }, box);
      Object.keys(SUPL).forEach(function(k){ var on = (it.sup || '') === k, b = el('button', { type: 'button', style: 'flex:1 1 auto;padding:4px 8px;border:1px solid var(--rule);border-radius:8px;cursor:pointer;' + (on ? 'background:var(--ink);color:var(--paper)' : 'background:var(--paper);color:var(--ink)') }, row); b.textContent = SUPL[k];
        b.onclick = function(){ if (k) it.sup = k; else { delete it.sup; delete it.h; } if (k !== 'pied') delete it.vert; INS.for = -1; plSave(); plDraw(); }; });
      if (it.sup === 'pied'){ var lv = el('label', { style: 'display:flex;gap:6px;align-items:center;margin-top:4px' }, box), cv = el('input', { type: 'checkbox' }, lv); lv.appendChild(document.createTextNode('Debout (rampe verticale sur le pied)')); cv.checked = !!it.vert; cv.onchange = function(){ if (cv.checked) it.vert = 1; else delete it.vert; plSave(); plDraw(); }; }
      if (it.sup){ var l2 = el('label', { style: 'display:block;margin-top:4px' }, box); l2.textContent = 'Hauteur ' + (it.sup === 'pied' ? 'du projecteur' : 'du support') + ' (m)';
        var h = el('input', { type: 'number', min: '0', max: '12', step: '0.1', placeholder: String(supDef(it.sup)), style: 'width:100%' }, box); if (+it.h > 0) h.value = it.h;
        h.onchange = function(){ var v = Math.max(0, Math.min(12, Math.round((+h.value || 0) * 100) / 100)); if (v) it.h = v; else delete it.h; plSave(); plDraw(); }; }
      return r; };
    var _pdSup = plDraw; plDraw = function(){ _pdSup.apply(this, arguments); if (!PL.layer) return;
      PL.items.forEach(function(it){ var s = supOk(it) && supTxt(it); if (!s) return; if (it.sup === 'sur'){ var q = document.createElementNS('http://www.w3.org/2000/svg', 'rect'), H = (+it.h || supDef('sur')) >= .6, A = { x: it.x - 15, y: it.y - 15, width: 30, height: 30, rx: 1.5, fill: H ? '#D9C79A' : '#EFE4C4', 'fill-opacity': .55, stroke: '#5C4A28', 'stroke-width': H ? 1.6 : .9, 'pointer-events': 'none', 'class': 'cube' }; for (var k in A) q.setAttribute(k, A[k]); PL.layer.insertBefore(q, PL.layer.firstChild); if (Math.abs((+it.h || .4) - (H ? .8 : .4)) < .01) return; }   // hauteur écrite seulement si elle n'est pas l'habituelle var t = document.createElementNS('http://www.w3.org/2000/svg', 'text');
        t.setAttribute('x', it.x + 13); t.setAttribute('y', it.y - 12); t.setAttribute('font-size', '8.5'); t.setAttribute('fill', '#5C4A28'); t.setAttribute('font-family', 'DM Mono, monospace'); t.setAttribute('paint-order', 'stroke'); t.setAttribute('stroke', '#fff'); t.setAttribute('stroke-width', '2.5'); t.setAttribute('pointer-events', 'none'); t.setAttribute('class', 'sup-tag');
        t.textContent = s; PL.layer.appendChild(t); }); };
    if (PL.on) try { plDraw(); } catch(e){}   // plan déjà dessiné avant cette section (lien ouvert, soirée) : on remet les étiquettes
  })();

  /* ════════ 31c. EXPORT PNG DU SOL : avec ou sans les focus ════════ */
  if (window.PAGE_MODE !== 'son' && typeof plExport === 'function' && $('#plExport')) (function(){
    var NOFOC = 0, _plExF = plExport;
    plExport = function(){ toast('<b>Exporter le plan sol en PNG</b>', [{ t: 'Avec focus', go: 1, f: function(){ run(false); } }, { t: 'Sans focus', f: function(){ run(true); } }], 0); };
    function run(sans){ if (!sans) return _plExF(); NOFOC = Date.now();
      var oS = XMLSerializer.prototype.serializeToString, oC = HTMLAnchorElement.prototype.click;
      XMLSerializer.prototype.serializeToString = function(n){ try { if (n && n.querySelectorAll) n.querySelectorAll('.focus-layer,.focus').forEach(function(x){ x.remove(); }); } catch(e){} return oS.apply(this, arguments); };
      HTMLAnchorElement.prototype.click = function(){ if (NOFOC && /\.png$/.test(this.download || '')){ this.download = this.download.replace(/\.png$/, '_sans-focus.png'); NOFOC = 0; HTMLAnchorElement.prototype.click = oC; } return oC.apply(this, arguments); };
      setTimeout(function(){ if (HTMLAnchorElement.prototype.click !== oC){ HTMLAnchorElement.prototype.click = oC; NOFOC = 0; } }, 8000);
      try { _plExF(); } finally { XMLSerializer.prototype.serializeToString = oS; } }
    $('#plExport').onclick = function(){ plExport(); };
  })();

  /* ════════ 32. MODE IMPLANTATION SOL : barre d'outils compacte ════════
     Une ligne d'outils collée en haut du plan (défiler à l'horizontale), une ligne « Ajouter » (palette, projecteurs épuisés en fin),
     légende sur une ligne : le plan reste visible sans descendre, y compris sur téléphone. */
  (function(){
    var area = $('#plot-sol') && $('#plot-sol').closest('.plot-area'); if (!area || !$('#pltools')) return;
    el('style', null, document.head).textContent = [
      '.plot-area.pl-edit #pltools{position:sticky;top:0;z-index:6;display:flex;flex-wrap:nowrap;align-items:center;gap:6px;overflow-x:auto;scrollbar-width:thin;padding:6px 8px;margin:0 0 6px;background:var(--paper);border:1px solid var(--rule);border-radius:10px;box-shadow:0 6px 14px -12px rgba(0,0,0,.5)}',
      '.plot-area.pl-edit #pltools>.grp{display:contents}',
      '.plot-area.pl-edit #pltools button,.plot-area.pl-edit #pltools summary{flex:0 0 auto;min-height:36px;padding:4px 11px;border:1px solid var(--rule);border-radius:8px;background:var(--paper);color:var(--ink);font:12px var(--fn,monospace);white-space:nowrap;cursor:pointer}',
      '.plot-area.pl-edit #pltools button:hover{border-color:var(--ink)}.plot-area.pl-edit #pltools button:disabled{opacity:.35;cursor:default}',
      '.plot-area.pl-edit #pltools #plToggle{background:var(--ink);color:var(--paper);border-color:var(--ink);font-weight:700}',
      '.plot-area.pl-edit #pltools #elecBtn.on{background:#F2A33A;border-color:#F2A33A;color:#111}',
      '.plot-area.pl-edit #pltools .stu-sep{flex:0 0 1px;align-self:stretch;margin:4px 2px;background:var(--rule)}',
      '.plot-area.pl-edit #plType,.plot-area.pl-edit #plLabel,.plot-area.pl-edit #plAdd{display:none!important}',
      '.plot-area.pl-edit #pltools .hint,.plot-area.pl-edit #plStockWarn{flex:0 0 auto!important;width:auto!important;max-width:none!important;order:99;margin:0!important;font:11px var(--fn,monospace);color:var(--ink-light);white-space:nowrap}.plot-area.pl-edit #pltools .hint:empty,.plot-area.pl-edit #plStockWarn:empty{display:none}',
      '.plot-area.pl-edit #plStockWarn:not(:empty){color:#C62828}',
      '.plot-area.pl-edit #pltools .sh-plus{flex:0 0 auto;position:static}.plot-area.pl-edit #pltools .sh-plus summary{list-style:none}',
      '.plot-area.pl-edit .lp-pal{display:flex;flex-wrap:wrap;align-items:center;gap:6px;padding:2px 2px 8px;margin:0 0 4px}',   /* tout visible, sur plusieurs lignes si besoin (pas de défilement) */
      '.plot-area.pl-edit .lp-pal::before{content:"Ajouter";flex:0 0 auto;font:700 11px var(--fn,monospace);color:var(--ink-light);margin-right:2px}',
      '.plot-area.pl-edit .lp-pal button{flex:0 0 auto;min-height:30px;padding:2px 9px;border-radius:999px;font-size:12px;white-space:nowrap}',
      '.plot-area.pl-edit .lp-pal button.out{order:3;opacity:.45}',
      '.plot-area.pl-edit .lp-pal button.lp-mus{order:2}.plot-area.pl-edit .lp-pal button.lp-mus:first-of-type{margin-left:6px}',
      '.plot-area.pl-edit .lp-pal button i{margin-left:4px;font-style:normal;font-weight:700}',
      '.plot-area.pl-edit .sh-leg{flex-wrap:nowrap;overflow-x:auto;scrollbar-width:thin;padding-bottom:4px}.plot-area.pl-edit .sh-leg button{flex:0 0 auto;white-space:nowrap}',
      '.plot-area.pl-edit .tools-tg{display:none!important}',
      'body.tools-open .plot-area.pl-edit .lp-pal,body.tools-open .plot-area.pl-edit #pltools{display:flex!important}',
      '@media (max-width:700px){.plot-area.pl-edit #pltools{top:0;border-radius:8px}.plot-area.pl-edit #pltools button,.plot-area.pl-edit #pltools summary{min-height:40px}.plot-area.pl-edit .lp-pal button{min-height:40px}}'
    ].join('');
    // libellés courts et séparateurs (les boutons gardent leur infobulle)
    function tidy(){ var t0 = $('#pltools'); if (!t0 || t0.dataset.stu) return; t0.dataset.stu = '1'; var t = $('.pl-grp') || t0;   // .pl-grp : menu rangé dans l'onglet « Ajouter » (ui.js)
      var tg = $('#plToggle'); if (tg && !tg.title) tg.title = 'Terminer les modifications du plan sol';
      [['#plDup', '⧉ Dupliquer'], ['#plDel', '🗑 Supprimer'], ['#plShare', '🔗 Partager'], ['#plMail', '✉ Envoyer']].forEach(function(x){ var b = $(x[0]); if (b){ if (!b.title) b.title = b.textContent.trim(); b.textContent = x[1]; } });
      function sepBefore(sel){ var n = typeof sel === 'string' ? $(sel) : sel; if (n && n.parentNode && !(n.previousElementSibling && n.previousElementSibling.classList.contains('stu-sep'))) n.parentNode.insertBefore(el('span', { 'class': 'stu-sep' }), n); }
      sepBefore('#plRotL'); var und = Array.prototype.filter.call(t.querySelectorAll('button'), function(b){ return b.textContent.trim() === '↶'; })[0]; sepBefore(und);
      var cp = Array.prototype.filter.call(t.querySelectorAll('button'), function(b){ return b.textContent.trim() === '⧉'; })[0]; sepBefore(cp); sepBefore('#plShare');
      var eb = $('#elecBtn'), pl = t.querySelector('.sh-plus'); if (eb && pl && pl.parentNode && !$('.pl-grp')){ pl.parentNode.insertBefore(eb, pl); sepBefore(eb); } }
    function sync(){ var on = !!(window.PL && PL.on); area.classList.toggle('pl-edit', on); if (on) tidy(); }
    var _psS = plSet; plSet = function(){ var r = _psS.apply(this, arguments); sync(); return r; };
    var _pdS = plDraw; plDraw = function(){ _pdS.apply(this, arguments); sync(); };
    sync();
  })();

  // ── Demande régie lumière : le régisseur lumière d'un groupe (sans compte) prépare sa demande sur le plan de la salle.
  //    <page plan>#demande : implantation sol (stock de la salle + son matériel), demandes grill, console / patch, matériel apporté,
  //    notes, documents → envoi par mail et copie complète dans les fiches reçues de la régie. La régie l'ouvre avec #rl=<code>. ──
  (function(){
    if (window.PAGE_MODE === 'son' || !window.PL || !window.plSet) return;
    var JJp = !/\/toitoi\//.test(location.pathname), SAL = JJp ? 'Jack Jack' : 'Toï Toï Le Zinc', MAILTO = ((window.REGIE_MAILS || {})[JJp ? 'jj' : 'tt']) || '';   // adresse de la salle : réglée dans config.js (REGIE_MAILS), sinon le régisseur la tape
    var DK = 'dem-lum:' + (JJp ? 'jj' : 'tt'), D = null, pan = null, DOCS = [], RO = null;
    function blank(){ return { name: '', date: '', reg: '', tel: '', mail: '', con: { who: 'salle', model: '', uni: '', proto: '', file: '', n: '' }, grill: [], gear: [], n: '' }; }
    function load(){ try { D = JSON.parse(localStorage.getItem(DK) || 'null'); } catch(e){} D = Object.assign(blank(), D || {}); D.con = Object.assign(blank().con, D.con || {}); }
    function keep(){ if (RO) return; try { localStorage.setItem(DK, JSON.stringify(D)); } catch(e){} }
    function grillList(){ var out = []; (window.F || []).forEach(function(f){ if (f.v !== 'grill') return; var t = (window.T || {})[f.t] || {}; out.push((f.fid ? '#' + f.fid + ' ' : '') + (t.n || f.t) + (f.pos ? ' · ' + f.pos : '') + (f.addr ? ' (' + (f.uni === 'G' ? 'grad. ' : '') + f.addr + ')' : '')); }); return out; }
    function implItems(){ try { plLoad(); } catch(e){} return (PL.items || []).length ? PL.items : (window.plBase ? plBase() : []); }
    function summary(p){ var L = [], c = p.con || {}, RT = { salle: 'console de la salle', moi: 'j\'apporte ma console' };
      L.push('Demande régie lumière — ' + (p.name || '?') + (p.date ? ' — ' + p.date : '') + ' — ' + (p.salle || SAL));
      L.push('Régisseur : ' + [p.reg, p.tel, p.mail].filter(Boolean).join(' · '));
      L.push('', 'CONSOLE / PATCH', '- ' + (RT[c.who] || c.who) + (c.model ? ' : ' + c.model : '') + (c.uni ? ' · ' + c.uni + ' univers' : '') + (c.proto ? ' · ' + c.proto : '') + (c.file ? ' · show file : ' + c.file : ''));
      if (c.n) L.push('- ' + c.n);
      var g = (p.grill || []).filter(function(r){ return r[0] || r[1]; }); if (g.length){ L.push('', 'DEMANDES GRILL'); g.forEach(function(r){ L.push('- ' + (r[0] || 'grill') + ' : ' + (r[1] || '')); }); }
      var m = (p.gear || []).filter(function(r){ return r[0]; }); if (m.length){ L.push('', 'MATÉRIEL APPORTÉ'); m.forEach(function(r){ L.push('- ' + (r[1] || 1) + ' × ' + r[0] + (r[2] ? ' · ' + r[2] + ' W' : '') + (r[3] ? ' · ' + r[3] + ' canaux' : '') + (r[4] ? ' · ' + r[4] : '')); });
        var w = m.reduce(function(a, r){ return a + (+r[1] || 1) * (+r[2] || 0); }, 0); if (w) L.push('  Total ≈ ' + w + ' W'); }
      var it = (p.impl && p.impl.i) || []; if (it.length){ var cnt = {}; it.forEach(function(x){ var n = x.t === 'ext' ? (x.lbl || 'matériel du groupe') : x.t === 'mus' ? null : ((window.T || {})[x.t] || {}).n || x.t; if (n) cnt[n] = (cnt[n] || 0) + 1; });
        L.push('', 'IMPLANTATION SOL : ' + Object.keys(cnt).map(function(k){ return cnt[k] + ' × ' + k; }).join(', ')); }
      if (p.n) L.push('', 'NOTES', p.n);
      return L.join('\n'); }
    function css(){ if (document.getElementById('dem-css')) return; var s = el('style', { id: 'dem-css' }, document.head);
      s.textContent = '#demPan{position:fixed;top:0;right:0;bottom:0;width:min(400px,100vw);z-index:9000;background:var(--paper,#F5EFE2);color:var(--ink,#1C1408);border-left:2px solid #1C1A2B;box-shadow:-6px 0 24px rgba(0,0,0,.25);overflow:auto;padding:14px 16px 90px;box-sizing:border-box;font:13px/1.45 var(--fn,system-ui,sans-serif)}'
        + '#demPan.min{transform:translateX(calc(100% - 0px));}#demPan h2{font:600 17px var(--fd,Georgia,serif);margin:0 0 4px}#demPan h3{font:600 11px var(--fm,monospace);letter-spacing:.08em;text-transform:uppercase;margin:16px 0 6px;color:var(--ink-mid,#6b5a3a)}'
        + '#demPan label{display:block;font-size:12px;margin:6px 0 2px}#demPan input,#demPan select,#demPan textarea{width:100%;box-sizing:border-box;font:14px var(--fn,system-ui);padding:7px;border:1px solid #b9ab8e;border-radius:6px;background:#fffdf7}#demPan textarea{min-height:64px}'
        + '#demPan .two{display:grid;grid-template-columns:1fr 1fr;gap:8px}#demPan .rw{display:grid;gap:6px;align-items:center;margin:4px 0}#demPan .rw.g{grid-template-columns:1.2fr 1fr 28px}#demPan .rw.m{grid-template-columns:1.6fr 52px 64px 56px 1fr 28px}#demPan .rw.h{font-size:10px;color:var(--ink-mid,#6b5a3a)}'
        + '#demPan .rw button,#demPan .add{cursor:pointer;border:1px solid #1C1A2B;border-radius:6px;background:#fff;padding:5px 8px}#demPan .hint{font-size:11px;color:var(--ink-mid,#6b5a3a);margin:4px 0}#demPan .bar{position:sticky;bottom:-90px;background:var(--paper,#F5EFE2);padding:10px 0;display:flex;gap:8px;flex-wrap:wrap}'
        + '#demPan .go{background:#1C1A2B;color:#F3D77A;border:0;border-radius:8px;padding:10px 14px;font:600 14px var(--fn,system-ui);cursor:pointer}#demPan .sec{background:#fff;border:1px solid #1C1A2B;border-radius:8px;padding:10px 14px;cursor:pointer;text-decoration:none;color:inherit;font:14px var(--fn,system-ui)}#demPan .msg{font-size:12px;min-height:1em}#demPan .err{color:#b3261e}'
        + '#demTab{position:fixed;right:0;top:40%;z-index:9001;writing-mode:vertical-rl;background:#1C1A2B;color:#F3D77A;border:0;border-radius:8px 0 0 8px;padding:12px 7px;font:600 13px var(--fn,system-ui);cursor:pointer}'
        + '@media (min-width:900px){html.dem body{padding-right:400px}html.dem.dem-min body{padding-right:0}html.dem:not(.dem-min) #demTab{right:400px}}html.dem #soiree{display:none!important}#demPan[data-ro] input,#demPan[data-ro] select,#demPan[data-ro] textarea{background:transparent;border-color:transparent}'; }
    function rowsUI(box, key, cls, cols, mk){ box.innerHTML = ''; var hd = el('div', { 'class': 'rw h ' + cls }, box); cols.forEach(function(c){ el('span', null, hd).textContent = c; }); if (!RO) el('span', null, hd);
      D[key].forEach(function(r, i){ var rw = el('div', { 'class': 'rw ' + cls }, box); mk(rw, r, i); if (!RO){ var x = el('button', { type: 'button', title: 'Retirer la ligne' }, rw); x.textContent = '✕'; x.onclick = function(){ D[key].splice(i, 1); keep(); draw(); }; } }); }
    function inp(parent, val, on, attrs){ var i = el(attrs && attrs.tag || 'input', Object.assign({}, attrs || {}), parent); delete i.tag; if (attrs && attrs.tag) i.removeAttribute('tag'); i.value = val == null ? '' : val; if (RO) i.disabled = true; i.oninput = i.onchange = function(){ on(i.value); keep(); }; return i; }
    function draw(){ css(); if (!pan){ pan = el('div', { id: 'demPan', role: 'complementary' }, document.body); var tab = el('button', { id: 'demTab', type: 'button' }, document.body); tab.textContent = '📝 Demande'; tab.onclick = function(){ var m = pan.hidden = !pan.hidden; document.documentElement.classList.toggle('dem-min', m); }; }
      if (RO) pan.setAttribute('data-ro', ''); pan.innerHTML = '';
      el('h2', null, pan).textContent = RO ? '🎛 Demande régie lumière reçue' : '🎛 Demande régie lumière';
      el('p', { 'class': 'hint' }, pan).textContent = RO ? (D.name || '?') + (D.date ? ' · ' + D.date : '') + ' · ' + (D.salle || SAL) : SAL + ' : pose tes projecteurs sur le plan sol (palette du stock de la salle, « Source du groupe » pour ton matériel), puis remplis la demande. Elle reste sur cet appareil tant que tu ne l\'as pas envoyée.';
      el('h3', null, pan).textContent = 'Groupe et régisseur';
      var tw = el('div', { 'class': 'two' }, pan), a1 = el('div', null, tw), a2 = el('div', null, tw); el('label', null, a1).textContent = 'Groupe / spectacle'; inp(a1, D.name, function(v){ D.name = v; var g = $('#plGroup'); if (g && !RO){ g.value = v; } }); el('label', null, a2).textContent = 'Date'; inp(a2, D.date, function(v){ D.date = v; }, { type: 'date' });
      el('label', null, pan).textContent = 'Régisseur lumière (prénom nom)'; inp(pan, D.reg, function(v){ D.reg = v; });
      var tw2 = el('div', { 'class': 'two' }, pan), b1 = el('div', null, tw2), b2 = el('div', null, tw2); el('label', null, b1).textContent = 'Téléphone'; inp(b1, D.tel, function(v){ D.tel = v; }, { type: 'tel' }); el('label', null, b2).textContent = 'Mail'; inp(b2, D.mail, function(v){ D.mail = v; }, { type: 'email' });
      el('h3', null, pan).textContent = 'Implantation sol';
      var n = (RO ? ((RO.impl && RO.impl.i) || []) : implItems()).filter(function(x){ return x.t !== 'mus' && x.t !== 'prato'; }).length; el('p', { 'class': 'hint' }, pan).textContent = RO ? n + ' élément(s) au sol dans la demande.' : n + ' élément(s) au sol. Glisse les projecteurs de la palette sur le plan (« ✎ Mode implantation sol »), et ton matériel avec « Source du groupe ».';
      if (RO && RO.impl){ var ap = el('button', { type: 'button', 'class': 'go' }, pan); ap.textContent = '⬇ Appliquer l\'implantation au plan sol'; ap.title = 'Ouvre l\'implantation demandée sur le plan (ta version actuelle est mise de côté)'; ap.onclick = function(){ encode(RO.impl).then(function(c){ location.hash = 'impl=' + c; }); }; }
      el('h3', null, pan).textContent = 'Console / patch';
      var cs = inp(pan, D.con.who, function(v){ D.con.who = v; draw(); }, { tag: 'select' }); [['salle', 'J\'utilise la console de la salle'], ['moi', 'J\'apporte ma console']].forEach(function(o){ var op = el('option', { value: o[0] }, cs); op.textContent = o[1]; }); cs.value = D.con.who;
      var tw3 = el('div', { 'class': 'two' }, pan), c1 = el('div', null, tw3), c2 = el('div', null, tw3);
      el('label', null, c1).textContent = D.con.who === 'moi' ? 'Ma console (modèle)' : 'Console souhaitée / logiciel'; inp(c1, D.con.model, function(v){ D.con.model = v; }, { placeholder: D.con.who === 'moi' ? 'ex. grandMA3 compact' : 'ex. MA2 onPC' });
      el('label', null, c2).textContent = 'Univers DMX'; inp(c2, D.con.uni, function(v){ D.con.uni = v; }, { type: 'number', min: '1', max: '64', placeholder: 'ex. 2' });
      var tw4 = el('div', { 'class': 'two' }, pan), d1 = el('div', null, tw4), d2 = el('div', null, tw4);
      el('label', null, d1).textContent = 'Liaison'; var ps = inp(d1, D.con.proto, function(v){ D.con.proto = v; }, { tag: 'select' }); ['', 'DMX (XLR 5)', 'Art-Net', 'sACN', 'les deux (DMX + réseau)'].forEach(function(o){ var op = el('option', { value: o }, ps); op.textContent = o || '—'; }); ps.value = D.con.proto;
      el('label', null, d2).textContent = 'Show file'; var fs = inp(d2, D.con.file, function(v){ D.con.file = v; }, { tag: 'select' }); ['', 'j\'apporte le mien', 'à faire sur place', 'busking, pas de show'].forEach(function(o){ var op = el('option', { value: o }, fs); op.textContent = o || '—'; }); fs.value = D.con.file;
      el('label', null, pan).textContent = 'Patch / remarques console'; inp(pan, D.con.n, function(v){ D.con.n = v; }, { tag: 'textarea', placeholder: 'ex. patch des PAR de la salle en mode 8 canaux, fixture IDs à partir de 101, timecode…' });
      el('h3', null, pan).textContent = 'Demandes grill';
      var gl = grillList(), gb = el('div', null, pan);
      rowsUI(gb, 'grill', 'g', ['Projecteur', 'Demande'], function(rw, r){ var s1 = inp(rw, r[0], function(v){ r[0] = v; }, { tag: 'select' }); ['', 'Tout le grill', 'Toute la face', 'Tous les contres'].concat(gl).forEach(function(o){ var op = el('option', { value: o }, s1); op.textContent = o || '— choisir —'; }); if (r[0] && gl.indexOf(r[0]) < 0 && ['Tout le grill', 'Toute la face', 'Tous les contres'].indexOf(r[0]) < 0){ var op2 = el('option', { value: r[0] }, s1); op2.textContent = r[0]; } s1.value = r[0] || '';
        inp(rw, r[1], function(v){ r[1] = v; }, { placeholder: 'ex. L201, pointé chanteur, à couper' }); });
      if (!RO){ var ag = el('button', { type: 'button', 'class': 'add' }, pan); ag.textContent = '+ Demande grill'; ag.onclick = function(){ D.grill.push(['', '']); keep(); draw(); }; }
      el('h3', null, pan).textContent = 'Matériel apporté';
      var mb = el('div', null, pan);
      rowsUI(mb, 'gear', 'm', ['Modèle', 'Qté', 'W', 'Canaux', 'Où'], function(rw, r){ inp(rw, r[0], function(v){ r[0] = v; }, { placeholder: 'ex. Sunstrip, machine à brouillard' }); inp(rw, r[1], function(v){ r[1] = v; }, { type: 'number', min: '1' }); inp(rw, r[2], function(v){ r[2] = v; }, { type: 'number', min: '0' }); inp(rw, r[3], function(v){ r[3] = v; }, { type: 'number', min: '0' });
        var w = inp(rw, r[4], function(v){ r[4] = v; }, { tag: 'select' }); ['', 'sol', 'grill', 'plateau', 'régie'].forEach(function(o){ var op = el('option', { value: o }, w); op.textContent = o || '—'; }); w.value = r[4] || ''; });
      if (!RO){ var am = el('button', { type: 'button', 'class': 'add' }, pan); am.textContent = '+ Matériel'; am.onclick = function(){ D.gear.push(['', 1, '', '', 'sol']); keep(); draw(); }; }
      var tot = D.gear.reduce(function(a, r){ return a + (+r[1] || 1) * (+r[2] || 0); }, 0); if (tot) el('p', { 'class': 'hint' }, pan).textContent = 'Puissance totale apportée ≈ ' + tot + ' W' + (tot > 3000 ? ' : la régie vérifie les circuits disponibles.' : '.');
      el('h3', null, pan).textContent = 'Notes';
      inp(pan, D.n, function(v){ D.n = v; }, { tag: 'textarea', placeholder: 'ex. heure d\'arrivée, besoin d\'aide au montage, fumée autorisée ?' });
      if (RO){ var bar0 = el('div', { 'class': 'bar' }, pan), cp = el('button', { type: 'button', 'class': 'sec' }, bar0); cp.textContent = '📋 Copier le résumé'; cp.onclick = function(){ navigator.clipboard && navigator.clipboard.writeText(summary(RO)).then(function(){ toast('Résumé copié.'); }); };
        var cl = el('button', { type: 'button', 'class': 'sec' }, bar0); cl.textContent = 'Fermer'; cl.onclick = stop; return; }
      el('h3', null, pan).textContent = 'Documents (plan, fiche technique)';
      var fi = el('input', { type: 'file', multiple: '', accept: '.pdf,.png,.jpg,.jpeg,application/pdf,image/png,image/jpeg' }, pan), fl = el('div', { 'class': 'hint' }, pan);
      function fdraw(){ fl.textContent = DOCS.length ? DOCS.map(function(f){ return '📎 ' + f.name + ' (' + Math.round(f.size / 1024) + ' Ko)'; }).join(' · ') : 'PDF, PNG ou JPEG, 5 fichiers et 12 Mo chacun au plus.'; }
      fi.onchange = function(){ [].forEach.call(fi.files, function(f){ if (DOCS.length < 5 && f.size <= 12 * 1024 * 1024) DOCS.push(f); }); fi.value = ''; fdraw(); }; fdraw();
      var bar = el('div', { 'class': 'bar' }, pan), go = el('button', { type: 'button', 'class': 'go' }, bar), ml = el('a', { 'class': 'sec', href: '#' }, bar), msg = el('p', { 'class': 'msg' }, pan);
      go.textContent = '📨 Envoyer à la régie'; ml.textContent = '📧 Par mail';
      function pack(){ var p = JSON.parse(JSON.stringify(D)); p.v = 1; p.kind = 'lum'; p.salle = SAL; var sd = null; try { sd = shareData(); } catch(e){} p.impl = { v: 1, g: D.name || (sd && sd.g) || '', d: D.date || (sd && sd.d) || '', i: (sd && sd.i) || implItems(), fo: sd && sd.fo }; return p; }
      function check(){ if (!D.name.trim()){ msg.className = 'msg err'; msg.textContent = 'Le nom du groupe d\'abord.'; return false; } if (!D.reg.trim() || !(D.tel.trim() || D.mail.trim())){ msg.className = 'msg err'; msg.textContent = 'Ton nom et un téléphone ou un mail, pour que la régie te réponde.'; return false; } return true; }
      var SENT = null, FX = fbxU();
      function send(p, c){ if (SENT) return SENT; if (!FX) return Promise.reject(new Error('régie non joignable en ligne'));
        SENT = Promise.all(DOCS.map(function(f){ return new Promise(function(ok, ko){ var r = new FileReader(); r.onload = function(){ ok({ name: f.name, b64: String(r.result).split(',')[1] || '' }); }; r.onerror = function(){ ko(new Error('lecture de « ' + f.name + ' » impossible')); }; r.readAsDataURL(f); }); }))
          .then(function(fl2){ return fetch(FX + '/inbox', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ venue: JJp ? 'jj' : 'tt', kind: 'lum', name: 'Régie lumière · ' + p.name, date: p.date || '', ct: [p.reg, p.tel || p.mail].filter(Boolean).join(' · '), c: c, files: fl2 }) }); })
          .then(function(r){ return r.json().catch(function(){ return {}; }).then(function(j){ if (!r.ok) throw new Error(j.error || ('erreur ' + r.status)); }); })
          .catch(function(e){ SENT = null; throw e; }); return SENT; }
      function prep(){ var p = pack(); return encode(p).then(function(c){ return { p: p, c: c, url: location.origin + location.pathname + '#rl=' + c }; }); }
      go.onclick = function(){ if (!check()) return; go.disabled = true; msg.className = 'msg'; msg.textContent = 'Envoi…';
        prep().then(function(x){ return send(x.p, x.c); }).then(function(){ go.textContent = '✓ Envoyée à la régie'; msg.textContent = 'Merci ! La régie a reçu ta demande' + (DOCS.length ? ' et tes documents.' : '.') + ' Tu peux aussi l\'envoyer par mail.'; },
          function(e){ go.disabled = false; msg.className = 'msg err'; msg.textContent = '✕ ' + (e.message === 'Failed to fetch' ? 'régie injoignable : envoie-la par mail' : e.message); }); };
      ml.onclick = function(e){ e.preventDefault(); if (!check()) return; prep().then(function(x){
          var body = summary(x.p) + '\n\nDemande complète (plan sol compris) : ' + x.url + (DOCS.length ? '\n\nEn pièces jointes : ' + DOCS.map(function(f){ return f.name; }).join(', ') : '');
          location.href = 'mailto:' + MAILTO + '?subject=' + encodeURIComponent('Demande régie lumière ' + x.p.name + (x.p.date ? ' — ' + x.p.date : '')) + '&body=' + encodeURIComponent(body);
          msg.className = 'msg'; msg.textContent = 'Mail préparé' + (DOCS.length ? ' : pense à joindre tes documents.' : '.') + ' Copie à la régie…';
          send(x.p, x.c).then(function(){ msg.textContent = 'Mail préparé' + (DOCS.length ? ' (pense à joindre tes documents)' : '') + ' · ✓ demande complète aussi enregistrée à la régie.'; go.disabled = true; go.textContent = '✓ Envoyée à la régie'; }, function(){ msg.textContent = 'Mail préparé (la copie interne n\'est pas partie, le mail suffit).'; }); }); }; }
    function start(ro){ if (RO && !ro) return; RO = ro || null; if (ro){ D = Object.assign(blank(), ro); D.con = Object.assign(blank().con, ro.con || {}); } else load();
      document.documentElement.classList.add('dem'); try { show('sol'); } catch(e){}
      if (!ro){ if (!PL.on) plSet(true); var g = $('#plGroup'); if (g && D.name && !g.value) g.value = D.name; } draw(); }
    function stop(){ if (pan){ pan.remove(); pan = null; } var t = document.getElementById('demTab'); if (t) t.remove(); RO = null; document.documentElement.classList.remove('dem', 'dem-min'); history.replaceState(null, '', location.pathname + location.search); }
    function route(){ var h = location.hash, m = /[#&]rl=([A-Za-z0-9_-]+)/.exec(h);
      if (m){ decode(m[1]).then(function(p){ if (!p || p.kind !== 'lum') throw 0; history.replaceState(null, '', location.pathname + location.search); start(p); }, function(){ toast('Lien de demande illisible.'); }); return; }
      if (/[#&]demande\b/.test(h)) start(); }
    window.addEventListener('hashchange', route); setTimeout(route, 400);
    window.DEMANDE = { start: start, stop: stop, summary: summary };
  })();

})();
