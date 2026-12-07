/* ════════ Écoute : détection du début des morceaux par l'audio (mode concert de la setlist) ════════
   Le navigateur écoute une entrée audio (micro de l'ordi, ou mieux une sortie de console sur une carte son).
   Il repère le schéma « morceau → creux ou applaudissements → reprise forte et stable » et propose de passer
   au morceau suivant (3 s pour annuler), ou passe tout seul selon le réglage.
   Rien n'est enregistré ni envoyé : le son est analysé sur place, en direct. */
(function(){
  if (!window.SLP || !navigator.mediaDevices) return;
  function lsx(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){ return null; } }
  function el(t, a, p, txt){ var n = document.createElement(t); if (a) for (var k in a) n.setAttribute(k, a[k]); if (p) p.appendChild(n); if (txt != null) n.textContent = txt; return n; }
  function durS(v){ var m = /^(\d+)\s*[:'’]\s*(\d{1,2})/.exec(String(v || '')); return m ? (+m[1]) * 60 + (+m[2]) : 0; }
  var DEF = { on: false, dev: '', mode: 'confirm', gap: 14, onDb: 7, flat: 0.32, L: null };
  function cfg(){ var o = {}; try { o = JSON.parse(lsx('ecoute:cfg') || '{}') || {}; } catch(e){} for (var k in DEF) if (!(k in o)) o[k] = DEF[k]; return o; }
  function save(o){ lsx('ecoute:cfg', JSON.stringify(o)); }

  var css = el('style', null, document.head);
  css.textContent = '.ec-b{position:relative}.ec-b i{position:absolute;right:3px;top:3px;width:7px;height:7px;border-radius:50%;background:#777}.ec-b.m i{background:#2FA84F}.ec-b.g i{background:#D9822B}.ec-b.x i{background:#C33}'
    + '.ec-ban{position:fixed;left:50%;bottom:calc(90px + env(safe-area-inset-bottom));transform:translateX(-50%);z-index:400;background:#14301c;color:#fff;border:2px solid #2FA84F;border-radius:10px;padding:10px 14px;display:flex;gap:12px;align-items:center;font:600 16px var(--fb,system-ui);box-shadow:0 6px 24px rgba(0,0,0,.5);max-width:94vw}'
    + '.ec-ban button{font:600 15px var(--fb,system-ui);padding:8px 12px;border-radius:8px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}.ec-ban button.ok{background:#2FA84F;border-color:#2FA84F}'
    + '.ec-pop{position:fixed;inset:0;z-index:420;background:rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center;padding:12px}'
    + '.ec-box{background:#fff;color:#222;border-radius:12px;max-width:520px;width:100%;max-height:92vh;overflow:auto;padding:16px;font:14px var(--fb,system-ui)}.ec-box h3{margin:0 0 8px;font-size:17px}.ec-box p{margin:6px 0;line-height:1.4}.ec-box label{display:flex;gap:8px;align-items:center;margin:8px 0;flex-wrap:wrap}.ec-box select,.ec-box input[type=range]{flex:1;min-width:140px}'
    + '.ec-mt{height:14px;background:#eee;border-radius:7px;position:relative;overflow:hidden;margin:6px 0}.ec-mt b{position:absolute;left:0;top:0;bottom:0;background:#2FA84F;transition:width .1s}.ec-mt s{position:absolute;top:0;bottom:0;width:2px;background:#C33}.ec-mt u{position:absolute;top:0;bottom:0;width:2px;background:#D9822B}'
    + '.ec-st{font:12px var(--fn,monospace);color:#555}.ec-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}.ec-row button{font:14px var(--fb,system-ui);padding:8px 12px;border-radius:8px;border:1px solid #222;background:#fff;cursor:pointer}.ec-row button.go{background:#2FA84F;border-color:#2FA84F;color:#fff}';

  /* ── moteur ── */
  var E = { ac: null, st: null, an: null, sp: null, ctx: null, btn: null, S: -90, F: 0, st8: 'gap', gapT: 0, below: 0, win: [], last: 0, ban: null, cal: null, err: '', lvl: [] };
  var C = cfg();
  function stop(){ try { if (E.sp) E.sp.disconnect(); if (E.st) E.st.getTracks().forEach(function(t){ t.stop(); }); if (E.ac) E.ac.close(); } catch(e){} E.ac = E.st = E.an = E.sp = null; E.win = []; paint(); }
  function start(){ stop(); E.err = '';
    var c = { echoCancellation: false, noiseSuppression: false, autoGainControl: false }; if (C.dev) c.deviceId = { exact: C.dev };
    return navigator.mediaDevices.getUserMedia({ audio: c }).catch(function(e){ if (C.dev){ C.dev = ''; save(C); return navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } }); } throw e; })
      .then(function(st){ var AC = window.AudioContext || window.webkitAudioContext, ac = new AC(); E.ac = ac; E.st = st;
        var src = ac.createMediaStreamSource(st), an = ac.createAnalyser(); an.fftSize = 2048; an.smoothingTimeConstant = 0; src.connect(an);
        // ScriptProcessor : appelé par le moteur audio, donc pas ralenti quand l'onglet passe derrière (widget concert, autre fenêtre)
        var sp = ac.createScriptProcessor(2048, 1, 1), mute = ac.createGain(); mute.gain.value = 0; an.connect(sp); sp.connect(mute); mute.connect(ac.destination);
        var td = new Float32Array(an.fftSize), fd = new Float32Array(an.frequencyBinCount), dt = 2048 / ac.sampleRate, lo = Math.floor(200 / (ac.sampleRate / an.fftSize)), hi = Math.floor(8000 / (ac.sampleRate / an.fftSize));
        sp.onaudioprocess = function(){ an.getFloatTimeDomainData(td); an.getFloatFrequencyData(fd); var s = 0; for (var i = 0; i < td.length; i++) s += td[i] * td[i];
          var db = 10 * Math.log10(s / td.length + 1e-12), lg = 0, ar = 0, n = 0; for (var j = lo; j < hi; j++){ var p = Math.pow(10, fd[j] / 10) + 1e-12; lg += Math.log(p); ar += p; n++; }
          var fl = n ? Math.exp(lg / n) / (ar / n) : 0; frame(db, fl, dt); };
        E.an = an; E.sp = sp; resume(); paint(); })
      .catch(function(e){ E.err = /Permission|NotAllowed/i.test(e && e.name || '') ? 'micro refusé par le navigateur' : 'entrée audio indisponible'; C.on = false; save(C); paint(); throw e; }); }

  /* le navigateur garde le son en pause tant qu'on n'a pas touché la page (ouverture du mode concert sans geste, téléphone en veille) :
     on relance au premier toucher, et l'état est montré sur le bouton 👂 */
  function resume(){ if (E.ac && E.ac.state !== 'running'){ try { E.ac.resume().then(paint, paint); } catch(e){} } }
  ['pointerdown', 'keydown', 'touchend'].forEach(function(t){ document.addEventListener(t, resume, true); });
  document.addEventListener('visibilitychange', function(){ if (!document.hidden) resume(); });
  // une trame (~45 ms) : niveau lissé S, « bruit » F (applaudissements, brouhaha), niveau de référence L du groupe
  function frame(db, fl, dt, tNow){ var a = 1 - Math.exp(-dt / 0.4), b = 1 - Math.exp(-dt / 1.0), now = tNow || Date.now();
    E.S += (db - E.S) * a; E.F += (fl - E.F) * b;
    if (E.cal){ E.cal.push(E.S); return; }
    if (C.L == null) C.L = Math.max(-40, E.S);
    if (E.S > C.L) C.L += (E.S - C.L) * (1 - Math.exp(-dt / 1.5)); else if (E.st8 === 'music') C.L -= dt * 0.04;   // suit le niveau du concert, redescend doucement
    var music = E.S > C.L - C.onDb && E.F < C.flat, quiet = E.S < C.L - C.gap, noisy = E.F >= C.flat && E.S < C.L - 3;
    if (E.st8 === 'music'){
      if (quiet || noisy){ E.below += dt; if (E.below >= (quiet ? 1.2 : 2.5)){ E.st8 = 'gap'; E.gapT = now - E.below * 1000; E.win = []; paint(); } } else E.below = 0;
    } else {
      E.win.push([now, music]); while (E.win.length && (now - E.win[0][0] > 2000 || E.win[0][0] > now)) E.win.shift();
      var ok = E.win.filter(function(w){ return w[1]; }).length;
      if (E.win.length > 20 && ok / E.win.length >= 0.85 && now - E.gapT > 1500 + 2000){ var t0 = (E.win.filter(function(w){ return w[1]; })[0] || [now])[0];
        E.st8 = 'music'; E.below = 0; E.win = []; paint(); onset(t0); } }
    if (++E.lvl.n % 40 === 0) lsx('ecoute:L', String(C.L)); }
  E.lvl.n = 0;

  function onset(t0){ var x = E.ctx; if (!x || !x.o || !x.o.isConnected) return; if (x.follow && x.follow()) return;
    var A = window.SLP.audioState ? SLP.audioState() : null; if (A && (A.play || A.lv)) return;   // un fichier ou Live donne déjà le vrai début
    var i = x.idx(), s0 = x.clock(), r = x.sl[i] || [], el0 = s0 ? (t0 - s0) / 1000 : null;
    if (s0 && el0 < Math.max(25, durS(r[1]) * 0.5)) return;                                       // trop tôt dans le morceau : pont, break, arrêt
    if (s0 && i >= x.sl.length - 1) return;                                                       // dernier morceau : rien après
    var j = s0 ? i + 1 : i, nm = (x.sl[j] && x.sl[j][0]) || 'morceau ' + (j + 1);
    function goNow(){ x.go(j); x.setClock(t0); x.flash('👂 ' + nm); }
    if (C.mode === 'auto'){ goNow(); return; }
    var dg = x.drag && x.drag();
    banner((s0 ? (dg ? '👂 Nouvelle perf : ' : '👂 Nouveau morceau : ') : (dg ? '👂 La perf commence : ' : '👂 Le set commence : ')) + (j + 1) + '. ' + nm, goNow, C.mode === 'confirm' ? 3 : 0); }

  function banner(t, ok, sec){ if (E.ban) E.ban.remove(); var b = el('div', { 'class': 'ec-ban', role: 'status' }, document.body); E.ban = b; el('span', null, b, t);
    var y = el('button', { type: 'button', 'class': 'ok' }, b, sec ? 'Passer' : 'Passer ▶'), n = el('button', { type: 'button' }, b, 'Annuler'), tm = null, k = sec;
    function end(){ clearInterval(tm); b.remove(); if (E.ban === b) E.ban = null; }
    y.onclick = function(){ end(); ok(); }; n.onclick = end;
    if (sec){ n.textContent = 'Annuler (' + k + ')'; tm = setInterval(function(){ k--; if (k <= 0){ end(); ok(); } else n.textContent = 'Annuler (' + k + ')'; }, 1000); }
    else tm = setInterval(function(){ if (!b.isConnected) clearInterval(tm); }, 1000), setTimeout(function(){ if (b.isConnected) end(); }, 15000); }

  function paint(){ var b = E.btn; if (!b) return; var held = !!E.ac && E.ac.state !== 'running';
    b.classList.toggle('m', !!E.an && !held && E.st8 === 'music'); b.classList.toggle('g', !!E.an && !held && E.st8 !== 'music'); b.classList.toggle('x', !!E.err || held);
    b.title = E.err ? '👂 Écoute : ' + E.err : held ? '👂 Écoute en pause : touche l\'écran pour la relancer' : E.an ? '👂 Écoute active : ' + (E.st8 === 'music' ? 'musique' : 'entre deux morceaux') + ' — réglages' : '👂 Détecter le début des morceaux à l\'écoute — réglages'; }

  /* ── réglages ── */
  function panel(){ var p = el('div', { 'class': 'ec-pop' }, document.body), bx = el('div', { 'class': 'ec-box' }, p); p.onclick = function(e){ if (e.target === p) close(); };
    el('h3', null, bx, '👂 Détection du début des morceaux');
    el('p', null, bx, 'La page écoute une entrée audio et repère la reprise après un creux ou des applaudissements. Le mieux : une sortie de console (aux, matrice) dans une carte son. Le micro de l\'ordi marche aussi, en captant davantage le public. Le son est analysé sur place, rien n\'est enregistré.');
    var on = el('label', null, bx), cb = el('input', { type: 'checkbox' }, on); cb.checked = !!C.on; el('b', null, on, 'Écoute active pendant le mode concert');
    var dl = el('label', null, bx, 'Entrée'), ds = el('select', null, dl); el('option', { value: '' }, ds, 'Entrée par défaut');
    function devs(){ navigator.mediaDevices.enumerateDevices().then(function(L){ L.filter(function(d){ return d.kind === 'audioinput' && d.deviceId && d.deviceId !== 'default'; }).forEach(function(d, i){ if (ds.querySelector('option[value="' + CSS.escape(d.deviceId) + '"]')) return; el('option', { value: d.deviceId }, ds, d.label || 'Entrée ' + (i + 1)); }); ds.value = C.dev || ''; }).catch(function(){}); }
    devs(); if (C.on && !E.an) start().then(devs, function(){ cb.checked = false; });
    var ml = el('label', null, bx, 'Quand un morceau démarre'), ms = el('select', null, ml);
    [['confirm', 'passer au suivant après 3 s (annulable)'], ['ask', 'proposer seulement (bouton « Passer »)'], ['auto', 'passer tout de suite']].forEach(function(o){ el('option', { value: o[0] }, ms, o[1]); }); ms.value = C.mode;
    var sl = el('label', null, bx, 'Creux entre morceaux'), sr = el('input', { type: 'range', min: '6', max: '24', step: '1' }, sl), sv = el('span', { 'class': 'ec-st' }, sl); sr.value = C.gap;
    var fl = el('label', null, bx, 'Applaudissements'), fr = el('input', { type: 'range', min: '15', max: '60', step: '1' }, fl), fv = el('span', { 'class': 'ec-st' }, fl); fr.value = Math.round(C.flat * 100);
    function lab(){ sv.textContent = '−' + sr.value + ' dB'; fv.textContent = fr.value < 26 ? 'très sensible' : fr.value > 42 ? 'peu sensible' : 'normal'; } lab();
    var mt = el('div', { 'class': 'ec-mt' }, bx), mb = el('b', null, mt), mu = el('u', null, mt), ms2 = el('s', null, mt), info = el('div', { 'class': 'ec-st' }, bx);
    el('p', { 'class': 'ec-st' }, bx, 'Vert : niveau actuel. Trait rouge : niveau du concert. Trait orange : en dessous, c\'est un creux. Calibrer pendant une balance (le groupe joue fort) règle le niveau du concert.');
    var row = el('div', { 'class': 'ec-row' }, bx), cal = el('button', { type: 'button' }, row, '🎚 Calibrer (10 s de musique)'), tst = el('button', { type: 'button' }, row, 'Tester le passage'), ok = el('button', { type: 'button', 'class': 'go' }, row, 'Fermer');
    function pct(db){ return Math.max(0, Math.min(100, (db + 70) / 70 * 100)) + '%'; }
    var iv = setInterval(function(){ if (!p.isConnected){ clearInterval(iv); return; } if (!E.an){ info.textContent = E.err ? '⚠ ' + E.err : 'Écoute coupée.'; mb.style.width = '0'; return; }
      mb.style.width = pct(E.S); ms2.style.left = pct(C.L); mu.style.left = pct(C.L - C.gap); mb.style.background = E.F >= C.flat ? '#D9822B' : '#2FA84F';
      info.textContent = (E.ac && E.ac.state !== 'running' ? '⏸ son en pause (touche l\'écran) · ' : '') + (E.cal ? '⏺ calibrage… ' : '') + 'niveau ' + Math.round(E.S) + ' dB · concert ' + Math.round(C.L) + ' dB · bruit ' + Math.round(E.F * 100) + ' % · ' + (E.st8 === 'music' ? 'musique' : 'creux'); }, 150);
    function apply(){ C.on = cb.checked; C.dev = ds.value; C.mode = ms.value; C.gap = +sr.value; C.flat = +fr.value / 100; save(C); }
    cb.onchange = function(){ apply(); if (C.on) start().then(devs, function(){ cb.checked = false; }); else stop(); };
    ds.onchange = function(){ apply(); if (C.on) start(); };
    ms.onchange = sr.oninput = fr.oninput = function(){ apply(); lab(); };
    cal.onclick = function(){ if (!E.an){ cb.checked = true; apply(); start().then(cal.onclick, function(){}); return; } E.cal = []; cal.disabled = true;
      setTimeout(function(){ var v = (E.cal || []).slice().sort(function(a, b){ return a - b; }); E.cal = null; cal.disabled = false;
        if (v.length > 20){ C.L = v[Math.floor(v.length * 0.8)]; save(C); E.st8 = 'music'; info.textContent = 'Niveau du concert : ' + Math.round(C.L) + ' dB'; } }, 10000); };
    tst.onclick = function(){ close(); if (E.ctx) banner('👂 Test : le passage ressemblera à ça', function(){}, 0); };
    function close(){ clearInterval(iv); p.remove(); paint(); }
    ok.onclick = close; }

  /* ── branché sur le mode concert ── */
  var _mount = SLP.mount, _un = SLP.unmount;
  SLP.mount = function(ctx){ _mount.apply(this, arguments); E.ctx = ctx; C = cfg(); var L0 = parseFloat(lsx('ecoute:L')); if (C.L == null && isFinite(L0)) C.L = L0;
    var b = el('button', { type: 'button', 'class': 'ec-b', 'aria-label': 'Écoute' }); b.innerHTML = '👂<i></i>'; E.btn = b; b.onclick = panel;
    if (ctx.hd){ var x = ctx.hd.lastElementChild; ctx.hd.insertBefore(b, x); }
    E.st8 = 'gap'; E.gapT = 0; E.win = []; paint(); if (C.on) start().catch(function(){}); };
  SLP.unmount = function(){ if (_un) _un.apply(this, arguments); E.ctx = null; if (E.ban){ E.ban.remove(); E.ban = null; } stop(); E.btn = null; };
  window.ECOUTE = { stop: stop, ctx: function(){ return E.ctx; }, state: function(){ return { on: !!E.an, st: E.st8, S: E.S, F: E.F, L: C.L, err: E.err }; }, frame: frame, cfg: function(){ return C; }, onset: onset };
})();
