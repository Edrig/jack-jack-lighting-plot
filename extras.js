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
    '.x-banner{display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin:0 0 8px;padding:9px 12px;border:1.5px solid #6A1B9A;background:#F3E5F5;color:#3A1450;font:13px/1.4 system-ui,sans-serif;border-radius:4px}',
    'body.dark .x-banner{background:#2A1D3A;color:#F1E4FF;border-color:#B794FF}',
    '.x-banner b{font-weight:700}.x-banner .sp{flex:1}',
    '.x-banner button{font:12px system-ui,sans-serif;padding:5px 11px;border-radius:4px;border:1px solid #6A1B9A;background:#fff;color:#3A1450;cursor:pointer}',
    '.x-banner button.go{background:#6A1B9A;color:#fff}',
    '.theme-btn.x-fiche{margin-left:6px}',
    '.fe-h{cursor:grab}.fe-h:active{cursor:grabbing}',
    '.fe-box{margin-top:8px;border-top:1px dashed var(--rule);padding-top:6px}',
    '.fe-box .fe-t{font:600 10px var(--fn,monospace);letter-spacing:.08em;text-transform:uppercase;color:var(--gold,#B8860B);margin-bottom:4px}',
    '.fe-box .fe-r{display:grid;grid-template-columns:1fr 80px;gap:4px 8px;align-items:center;font:11px var(--fn,monospace)}',
    '.fe-box input{font:11px var(--fn,monospace);width:100%;box-sizing:border-box;padding:2px 4px;border:1px solid var(--rule);background:var(--paper);color:var(--ink)}',
    '.fe-box .fe-n{font:10px/1.35 system-ui,sans-serif;color:var(--ink-light);margin-top:5px}',
    '.fe-box button{margin-top:6px;font:10px var(--fn,monospace);padding:3px 8px;border:1px solid var(--ink);background:var(--paper);color:var(--ink);cursor:pointer;border-radius:2px}',
    '.fe-reset-all{margin-left:8px;font:10px var(--fn,monospace);background:none;border:none;color:var(--gold,#B8860B);text-decoration:underline;cursor:pointer;padding:0}',
    '#fiche{display:none}',
    '@media print{',
    '  body.print-fiche>*:not(#fiche){display:none!important}',
    '  body.print-fiche{background:#fff!important}',
    '  body.print-fiche #fiche{display:block}',
    '  #fiche{font:9px/1.35 "DM Sans",system-ui,sans-serif;color:#1C1408}',
    '  #fiche .fp{break-after:page;page-break-after:always}',
    '  #fiche .fp:last-child{break-after:auto;page-break-after:auto}',
    '  #fiche .fh{display:flex;justify-content:space-between;align-items:flex-end;border-bottom:1.5px solid #1C1408;padding-bottom:4px;margin-bottom:6px}',
    '  #fiche .fh h1{font:700 17px "Playfair Display",Georgia,serif;margin:0}',
    '  #fiche .fh h1 em{font-weight:400;color:#8B6914}',
    '  #fiche .fh .m{font:9px "DM Mono",monospace;color:#5C4A28;text-align:right}',
    '  #fiche h2{font:700 11px "DM Mono",monospace;letter-spacing:.06em;text-transform:uppercase;margin:8px 0 4px}',
    '  #fiche svg{width:100%;height:auto;max-height:165mm;display:block}',
    '  #fiche table{border-collapse:collapse;width:100%;font:8px "DM Mono",monospace}',
    '  #fiche th,#fiche td{border-bottom:.5px solid #C8B888;padding:1.5px 4px;text-align:left;vertical-align:top}',
    '  #fiche th{background:#E8DFC8;font-weight:500}',
    '  #fiche .cols{columns:2;column-gap:8mm}',
    '  #fiche .lg{display:flex;flex-wrap:wrap;gap:3px 12px;font:8px "DM Mono",monospace;margin-top:4px}',
    '  #fiche .lg i{display:inline-block;width:9px;height:9px;border:1px solid;border-radius:2px;margin-right:3px;vertical-align:-1px}',
    '  #fiche .note{font-size:8.5px;color:#5C4A28}',
    '  @page{size:A4 landscape;margin:9mm}',
    '}'
  ].join('\n');

  function toast(html, buttons, ms){
    var old = $('.x-toast'); if (old) old.remove();
    var t = el('div', { 'class': 'x-toast', role: 'status' }, document.body, html);
    (buttons || []).forEach(function(b){ var x = el('button', b.go ? { 'class': 'go' } : null, t); x.textContent = b.t; x.onclick = function(){ if (b.f) b.f(); t.remove(); }; });
    var x = el('button', { 'aria-label': 'Fermer' }, t); x.textContent = '✕'; x.onclick = function(){ t.remove(); };
    if (ms !== 0) setTimeout(function(){ if (t.parentNode) t.remove(); }, ms || 6000);
    return t;
  }

  /* ════════ 3. FOCUS ÉDITABLE ════════ */
  function fkey(f){ return f.v + '|' + f.addr + '|' + f.x + '|' + f.y; }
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
    if (w) w.setAttribute('transform', 'rotate(' + (f.rot || 0) + ' ' + f.x + ' ' + f.y + ')');
    var old = document.querySelector('.focus[data-i="' + idx + '"]'), layer = old ? old.parentNode : document.querySelector('#plot-' + f.v + ' > .focus-layer');
    if (!layer) return;
    var n = drawFocus(layer, f, UC[f.uni], idx);
    if (n){ if (old){ layer.insertBefore(n, old); if (old.classList.contains('fsel')) n.classList.add('fsel'); } }
    if (old) old.remove();
  }
  function storeFx(idx){
    var f = F[idx], o = loadFO(), k = fkey(f), ori = f._orig || {}, d = {};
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
    var o = loadFO(); delete o[fkey(f)]; saveFO(o);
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
    if (idx < 0 || PL.on) return;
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
    el('div', { 'class': 'fe-n' }, b).textContent = 'Glissez la poignée jaune au bout du cône pour l\'orienter et régler la portée. 0° = vers la face, 90° = vers jardin, 270° = vers cour.' + (isPL ? '' : ' Réglage enregistré dans ce navigateur.');
    if (onReset){ var rb = el('button', null, b); rb.textContent = 'Réinitialiser le focus'; rb.onclick = onReset; }
    b._set = function(o2){ if (document.activeElement !== iA) iA.value = aimDeg(o2); if (document.activeElement !== iL) iL.value = fmtM(o2.throw || 1); if (document.activeElement !== iB) iB.value = beamOf(o2); };
    return b;
  }
  var BOX = null;
  function fillBox(idx){ if (BOX && BOX.isConnected && CUR === idx) BOX._set(F[idx]); }
  function addBox(idx){
    BOX = null; var f = F[idx]; if (!BEAM[f.t]) return;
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
    var n = Object.keys(loadFO()).length;
    if (!n){ if (a) a.remove(); return; }
    if (!a){ a = el('button', { 'class': 'fe-reset-all', type: 'button' }); lbl.parentNode.insertBefore(a, lbl.nextSibling); a.onclick = function(){
      saveFO({}); F.forEach(function(f, i){ if (f._orig){ var o = f._orig; if (f.rot !== o.rot || f.aim !== o.aim || f.throw !== o.throw || f.beam !== o.beam){ f.rot = o.rot; f.aim = o.aim; f.throw = o.throw; f.beam = o.beam; refreshFx(i); } } });
      if (CUR >= 0){ showHandle(CUR); if (BOX) BOX._set(F[CUR]); } resetAllLink(); toast('Focus remis comme sur le plan.'); }; }
    a.textContent = '↺ ' + n + ' focus modifié' + (n > 1 ? 's' : '') + ' — réinitialiser';
  }
  resetAllLink();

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
  function shareData(){
    var items = PL.items.map(function(it){ var c = {}; for (var k in it){ if (k === 'fid' || it[k] === '' || it[k] == null) continue; c[k] = it[k]; } return c; });
    return { v: 1, g: $('#plGroup').value, d: $('#plDate').value, i: items };
  }
  function shareLink(){
    if (!PL.on){ plLoad(); }
    encode(shareData()).then(function(code){
      var url = location.origin + location.pathname + '#impl=' + code;
      var done = function(ok){
        var t = toast((ok ? '🔗 Lien copié. ' : '🔗 Lien de l\'implantation : ') + 'La personne qui l\'ouvre retrouve exactement ce plan.', [], 12000);
        var inp = el('input', { readonly: '', value: url }); t.insertBefore(inp, t.lastChild); inp.onfocus = function(){ inp.select(); };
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
  function receive(){
    var m = /[#&]impl=([A-Za-z0-9_-]+)/.exec(location.hash); if (!m) return;
    decode(m[1]).then(function(d){
      if (!d || !d.i) throw new Error('vide');
      var area = $('.plot-area');
      var bn = el('div', { 'class': 'x-banner', role: 'alert' });
      bn.innerHTML = '📥 <span>Implantation partagée : <b>' + esc(d.g || 'sans nom') + '</b>' + (d.d ? ' · ' + esc(d.d.split('-').reverse().join('/')) : '') + ' · ' + d.i.length + ' éléments</span><span class="sp"></span>';
      var ok = el('button', { 'class': 'go', type: 'button' }, bn); ok.textContent = 'Ouvrir';
      var no = el('button', { type: 'button' }, bn); no.textContent = 'Ignorer';
      area.parentNode.insertBefore(bn, area.parentNode.firstChild);
      function dropHash(){ history.replaceState(null, '', location.pathname + location.search); }
      no.onclick = function(){ bn.remove(); dropHash(); };
      ok.onclick = function(){
        var prev = null; try { prev = localStorage.getItem(PL.KEY); if (prev) localStorage.setItem(PL.KEY + '-avant-lien', prev); localStorage.setItem(PL.KEY, JSON.stringify({ items: d.i, group: d.g || '', date: d.d || '' })); } catch(e){}
        bn.remove(); dropHash();
        if (PL.on) plSet(false);
        show('sol'); plSet(true);
        var plot = $('.plot-area'); if (plot) plot.scrollIntoView({ behavior: 'smooth', block: 'start' });
        toast('Implantation « ' + esc(d.g || 'sans nom') + ' » ouverte.' + (prev ? ' Ta version précédente est mise de côté.' : ''), prev ? [{ t: 'Restaurer la mienne', f: function(){ try { localStorage.setItem(PL.KEY, prev); } catch(e){} plSet(false); plSet(true); toast('Ta version est restaurée.'); } }] : [], 15000);
      };
    }).catch(function(){ toast('Ce lien d\'implantation est incomplet ou abîmé.'); });
  }
  receive();
  window.addEventListener('hashchange', receive);

  /* ════════ 2. FICHE TECHNIQUE PDF ════════ */
  function cloneSvg(svg, title){
    var c = svg.cloneNode(true);
    c.removeAttribute('hidden'); c.removeAttribute('class'); c.removeAttribute('id');
    c.querySelectorAll('.fe-layer').forEach(function(n){ n.remove(); });
    c.querySelectorAll('.sel,.fsel').forEach(function(n){ n.classList.remove('sel'); n.classList.remove('fsel'); });
    if (window.THEME && THEME.toLight) THEME.toLight(c);
    var st = document.createElementNS(NS, 'style');
    st.textContent = 'text{paint-order:stroke;stroke:#fff;stroke-width:2.6px;stroke-linejoin:round}' + ($('#focusTgl') && !$('#focusTgl').checked ? '.focus{display:none}' : '');
    c.insertBefore(st, c.firstChild);
    return c;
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
    var cnt = {}; items.forEach(function(it){ if (it.t === 'ext') return; var k = T[it.t].n; cnt[k] = (cnt[k] || 0) + 1; });
    var ks = Object.keys(cnt); if (!ks.length) return '';
    return '<h2>Parc maison utilisé au sol</h2><div class="cols">' + ks.map(function(k){ return cnt[k] + ' × ' + esc(k); }).join('<br>') + '</div>';
  }
  function makeFiche(){
    var wasPL = PL.on, wasSel = PL.sel, wasDark = window.THEME && THEME.isDark && THEME.isDark(), view = svgs.grill.hasAttribute('hidden') ? 'sol' : 'grill';
    if (!wasPL) clear();
    var fiche = $('#fiche') || el('div', { id: 'fiche' }, document.body);
    fiche.innerHTML = '';
    // implantation enregistrée ?
    var impl = null; try { var d = JSON.parse(localStorage.getItem(PL.KEY) || 'null'); if (d && d.items) impl = d; } catch(e){}
    var grp = impl && impl.group ? impl.group : '';
    // page 1 : grill
    var p1 = el('div', { 'class': 'fp' }, fiche, header('Plan grill' + (grp ? ' · ' + grp : '')));
    p1.appendChild(cloneSvg(svgs.grill)); p1.insertAdjacentHTML('beforeend', legendHTML());
    // page 2 : sol (implantation si elle existe)
    var p2 = el('div', { 'class': 'fp' }, fiche);
    if (impl){
      if (!PL.on){ show('sol'); plSet(true); }
      PL.sel = -1; PL.msel = []; plDraw();
      p2.innerHTML = header('Implantation sol' + (grp ? ' · ' + grp : '') + (impl.date ? ' · ' + impl.date.split('-').reverse().join('/') : ''));
      p2.appendChild(cloneSvg(svgs.sol));
      p2.insertAdjacentHTML('beforeend', needsHTML(PL.items) + parcHTML(PL.items));
      if (!wasPL) plSet(false); else { PL.sel = wasSel; plDraw(); }
    } else {
      p2.innerHTML = header('Plan sol (encodage de base)');
      p2.appendChild(cloneSvg(svgs.sol));
    }
    // page 3 : patch + stock
    var p3 = el('div', { 'class': 'fp' }, fiche, header('Patch complet'));
    var tbl = $('#patch table'); if (tbl){ var tc = tbl.cloneNode(true); tc.removeAttribute('class'); tc.querySelectorAll('[class]').forEach(function(n){ n.removeAttribute('class'); }); tc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); p3.appendChild(tc); }
    var st = $('#stock'); if (st && !st.hidden && $('#stockt')){ var s2 = el('div', null, p3, '<h2>Parc LED en stock</h2>'); var sc = $('#stockt').cloneNode(true); sc.removeAttribute('id'); sc.querySelectorAll('[style]').forEach(function(n){ n.removeAttribute('style'); }); s2.appendChild(sc); }
    show(view);
    return { dark: wasDark, grp: grp };
  }
  function printFiche(){
    var info = { dark: window.THEME && THEME.isDark && THEME.isDark() };
    if (info.dark) THEME.set(false);
    info = Object.assign(info, makeFiche());
    var oldTitle = document.title;
    document.title = 'Fiche technique ' + SHORT + (info.grp ? ' — ' + info.grp : '') + ' — ' + new Date().toLocaleDateString('fr-FR').replace(/\//g, '-');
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
  }

  /* ════════ 4. HORS LIGNE ════════ */
  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol) && BASE){
    window.addEventListener('load', function(){
      navigator.serviceWorker.register(BASE + 'sw.js', { scope: BASE }).catch(function(){});
    });
    function net(){ var off = !navigator.onLine; document.body.classList.toggle('offline', off); if (off) toast('Hors ligne : le plan reste consultable, les modifications restent dans ce navigateur.', [], 5000); }
    window.addEventListener('offline', net);
  }
})();
