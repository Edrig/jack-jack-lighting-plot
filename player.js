/* Player audio + Ableton (MIDI) pour la setlist : le mode concert suit la musique.
   - Pistes audio ou vidéo gardées sur l'appareil (IndexedDB), une par morceau, rangées par groupe.
   - En mode concert, le chrono du morceau = la position de lecture : repères et consignes minutées tombent pile.
   - Ableton Live (ou tout logiciel MIDI) : Program Change n → morceau n+1, ou note C1 (36) → morceau 1, D1 → 2…
     Start MIDI relance le chrono du morceau en cours. Web MIDI : Chrome / Edge, avec loopMIDI sous Windows. */
(function(){
  'use strict';
  // pour l'instant seule la liaison directe avec Live (script PlanFeu) est proposée : MIDI et Link sont masqués et inactifs
  var ALT_SYNC = false;
  var DB = null;
  function db(){ if (DB) return DB; DB = new Promise(function(ok, ko){ var r = indexedDB.open('setlist-audio', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('t'); }; r.onsuccess = function(){ ok(r.result); }; r.onerror = function(){ ko(r.error); }; }); return DB; }
  function tx(mode, fn){ return db().then(function(d){ return new Promise(function(ok, ko){ var t = d.transaction('t', mode), s = t.objectStore('t'), q = fn(s); t.oncomplete = function(){ ok(q && q.result); }; t.onerror = function(){ ko(t.error); }; }); }); }
  function nrm(s){ return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\.[a-z0-9]{2,4}$/, '').replace(/^[\s\d_.\-–)]+/, '').replace(/[^a-z0-9]+/g, ' ').trim(); }
  function key(K, grp, title){ return K + '|' + nrm(grp) + '|' + nrm(title); }
  function put(k, file){ return tx('readwrite', function(s){ return s.put({ name: file.name, type: file.type, blob: file, at: Date.now() }, k); }); }
  function get(k){ return tx('readonly', function(s){ return s.get(k); }); }
  function del(k){ return tx('readwrite', function(s){ return s.delete(k); }); }
  function mmss(s){ s = Math.max(0, Math.round(s || 0)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); }
  function secs(t){ t = String(t || '').trim().replace(',', '.'); if (!t) return null; var m = t.split(':'), v = m.length > 1 ? (+m[0]) * 60 + (+m[1]) : +t; return isFinite(v) && v >= 0 ? v : null; }
  // fondu de sortie programmé par morceau (sur cet appareil) : { at: secondes, d: durée }
  function foGet(k){ try { var o = JSON.parse(localStorage.getItem('slp-fo:' + k) || 'null'); return o && o.at >= 0 && o.d > 0 ? o : null; } catch(e){ return null; } }
  function foSet(k, o){ lsx('slp-fo:' + k, o ? JSON.stringify(o) : null); }
  function el(t, a, p, txt){ var n = document.createElement(t); if (a) for (var k in a) n.setAttribute(k, a[k]); if (txt != null) n.textContent = txt; if (p) p.appendChild(n); return n; }
  function lsx(k, v){ try { if (v === undefined) return localStorage.getItem(k); if (v === null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch(e){} return null; }
  function durOf(file){ return new Promise(function(ok){ var a = new Audio(), u = URL.createObjectURL(file); a.preload = 'metadata'; a.src = u; a.onloadedmetadata = function(){ ok(a.duration); URL.revokeObjectURL(u); }; a.onerror = function(){ ok(0); URL.revokeObjectURL(u); }; }); }

  var css = el('style', null, document.head);
  css.textContent = '.slp-pop{position:fixed;inset:0;z-index:300;background:rgba(0,0,0,.55);display:flex;align-items:flex-start;justify-content:center;padding:14px;overflow:auto}'
    + '.slp-box{background:var(--paper,#F2EDE0);color:var(--ink,#1C1408);max-width:640px;width:100%;border-radius:10px;padding:14px 16px;font:14px var(--fb,sans-serif)}'
    + '.slp-box h3{margin:0 0 6px;font:700 18px var(--fd,serif)}.slp-box p{margin:4px 0 8px;font:12px var(--fn,monospace);color:var(--ink-mid,#5C4A28)}'
    + '.slp-row{display:flex;gap:8px;align-items:center;border-bottom:1px dotted var(--rule,#C8B888);padding:6px 0;flex-wrap:wrap}.slp-row b{flex:1 1 180px}.slp-row small{font:11px var(--fn,monospace);color:var(--ink-mid,#5C4A28)}'
    + '.slp-box button,.slp-box select{font:13px var(--fb,sans-serif);border:1px solid var(--ink,#1C1408);background:#fff;border-radius:6px;padding:6px 10px;cursor:pointer}.slp-box button.go{background:var(--gold,#B8860B);color:#fff;border-color:var(--gold,#B8860B)}'
    + '.slp-box .ok{color:#1A6B1A}.slp-box .no{color:#9B8560}.slp-log{font:11px var(--fn,monospace);background:#fff;border-radius:6px;padding:6px;min-height:20px;margin-top:6px}'
    + '#sc .slp-bar{display:flex;gap:8px;align-items:center;justify-content:center;padding:6px 10px;flex-wrap:wrap}'
    + '#sc .slp-bar button{min-height:46px;min-width:58px;font:600 20px var(--fb,sans-serif);border:1px solid #444;background:#1b1b1b;color:#fff;border-radius:8px;cursor:pointer}'
    + '#sc .slp-bar button.pl{background:#B8860B;border-color:#B8860B;min-width:120px}#sc .slp-bar span{font:12px var(--fn,monospace);color:#999}#sc .slp-bar span.m{color:#7fd17f}'
    + '#sc .slp-vid{display:none;cursor:pointer}#sc .slp-vid.on{display:block}#sc .slp-vid video{display:block;width:120px;height:68px;background:#000;border:1px solid #444;border-radius:6px;object-fit:contain}@media (max-width:520px),(max-height:500px){#sc .slp-vid video{width:80px;height:45px}}'
    + '#sc .slp-bar button.fd{font-size:16px;min-width:78px}#sc .slp-bar button.fd.on{background:#7a3b00;border-color:#E8B84A}#sc .slp-bar select{min-height:46px;font:14px var(--fb,sans-serif);background:#1b1b1b;color:#fff;border:1px solid #444;border-radius:8px;padding:0 4px}'
    + '@media (max-width:520px),(max-height:500px){#sc .slp-bar{gap:6px}#sc .slp-bar button{min-width:44px;padding:0 6px}#sc .slp-bar button.pl{min-width:84px}#sc .slp-bar button.fd{min-width:0;font-size:15px}}'
    + '.slp-fo{display:inline-flex;gap:4px;align-items:center;font:11px var(--fn,monospace);color:var(--ink-mid,#5C4A28)}.slp-box .slp-fo input{width:52px;font:12px var(--fn,monospace);border:1px solid var(--rule,#C8B888);border-radius:5px;padding:4px}'
    + '#sc .slp-wv{position:relative;margin:0 10px 4px;height:64px;cursor:pointer;touch-action:none}#sc .slp-wv canvas{width:100%;height:100%;display:block}';

  /* ── forme d'onde : pics calculés une fois par fichier, gardés en mémoire ── */
  var PK = {};
  function isVid(v){ return !!v && (/^video\//.test((v.blob && v.blob.type) || v.type || '') || /\.(mp4|m4v|mov|webm|mkv|avi)$/i.test(v.name || '')); }
  function peaks(k, blob){ if (PK[k]) return Promise.resolve(PK[k]); var AC = window.AudioContext || window.webkitAudioContext; if (!AC || blob.size > 500e6) return Promise.reject();   // vidéo très lourde : pas de forme d'onde (décodage trop gourmand)
    return blob.arrayBuffer().then(function(buf){ var ac = new AC(); return new Promise(function(ok, ko){ ac.decodeAudioData(buf, ok, ko); }).then(function(ab){ try { ac.close(); } catch(e){}
      var N = 600, ch = [], i, j; for (i = 0; i < ab.numberOfChannels; i++) ch.push(ab.getChannelData(i)); var len = ab.length, step = Math.max(1, Math.floor(len / N)), out = new Float32Array(N), mx = 0;
      for (i = 0; i < N; i++){ var a0 = i * step, a1 = Math.min(len, a0 + step), m = 0; for (j = a0; j < a1; j += 16){ for (var c = 0; c < ch.length; c++){ var v = Math.abs(ch[c][j]); if (v > m) m = v; } } out[i] = m; if (m > mx) mx = m; }
      if (mx) for (i = 0; i < N; i++) out[i] /= mx; PK[k] = { p: out, d: ab.duration }; return PK[k]; }); }); }

  /* ── MIDI (Ableton) ── */
  var MIDI = { acc: null, inp: null, h: null, last: '' };
  function midiAccess(){ if (MIDI.acc) return Promise.resolve(MIDI.acc); if (!navigator.requestMIDIAccess) return Promise.reject(new Error('Web MIDI indisponible : utilise Chrome ou Edge.'));
    return navigator.requestMIDIAccess().then(function(a){ MIDI.acc = a; return a; }); }
  // télécommande d'Ableton : canal 16, CC 118 = Play, CC 119 = Stop (à apprendre une fois en mode MIDI Map dans Live)
  function midiOut(){ if (!ALT_SYNC) return null; var n = lsx('slp-midi-out'), o = null; if (!n || !MIDI.acc) return null; MIDI.acc.outputs.forEach(function(x){ if (x.name === n) o = x; }); return o; }
  // un seul message, valeur 127 (un « relâché » à 0 peut être lu par Live comme un second appui)
  // le bouton Play de Live, mappé sur un CC, est un interrupteur : 127 = lecture, 0 = arrêt (un seul mapping suffit)
  function remote(play){ var o = midiOut(); if (!o) return false; try { o.send([0xBF, 118, play ? 127 : 0]); } catch(e){ return false; } if (MIDI.log) MIDI.log((play ? 'Play' : 'Stop') + ' envoyé à Live (' + o.name + ', canal 16, CC 118 = ' + (play ? 127 : 0) + ')'); return true; }
  // fermer proprement les ports à la fermeture / au rechargement de la page (certains pilotes MIDI virtuels supportent mal l'inverse)
  function midiClose(){ if (!MIDI.acc) return; try { MIDI.acc.inputs.forEach(function(i){ i.onmidimessage = null; if (i.close) i.close(); }); MIDI.acc.outputs.forEach(function(o){ if (o.close) o.close(); }); } catch(e){} MIDI.inp = null; }
  window.addEventListener('pagehide', midiClose);
  function midiInputs(){ var L = []; if (MIDI.acc) MIDI.acc.inputs.forEach(function(i){ L.push(i); }); return L; }
  function midiListen(name){ if (MIDI.inp){ MIDI.inp.onmidimessage = null; MIDI.inp = null; } if (!name || !MIDI.acc) return false;
    var i = midiInputs().filter(function(x){ return x.name === name; })[0]; if (!i) return false; MIDI.inp = i;
    i.onmidimessage = function(ev){ var d = ev.data, s = d[0] & 0xF0, m = null;
      if (s === 0xC0) m = { song: d[1], txt: 'Program Change ' + d[1] + ' → morceau ' + (d[1] + 1) };
      else if (s === 0x90 && d[2] > 0 && d[1] >= 36) m = { song: d[1] - 36, txt: 'Note ' + d[1] + ' → morceau ' + (d[1] - 35) };
      else if (d[0] === 0xF8){ clockTick(ev.timeStamp || performance.now()); return; }   // horloge MIDI : 24 par noire → tempo
      else if (d[0] === 0xFA) m = { start: true, txt: 'Start' };
      else if (d[0] === 0xFB) m = { cont: true, txt: 'Continue' };
      else if (d[0] === 0xFC) m = { stop: true, txt: 'Stop' };
      else if (d[0] === 0xF2) m = { spp: (d[1] | (d[2] << 7)), txt: 'Position ' + ((d[1] | (d[2] << 7)) / 4).toFixed(2) + ' temps' };   // Song Position Pointer, en doubles-croches
      if (!m) return; MIDI.last = m.txt; if (MIDI.h) MIDI.h(m); if (MIDI.log) MIDI.log(m.txt); };
    return true; }
  // tempo d'après l'horloge MIDI (moyenne glissante sur une noire)
  var CK = { ts: [], bpm: 0 };
  function clockTick(t){ var a = CK.ts; a.push(t); if (a.length > 25) a.shift(); if (a.length >= 13){ var per = (a[a.length - 1] - a[0]) / (a.length - 1); if (per > 0) CK.bpm = 60000 / (per * 24); } CK.last = t; }
  function midiAuto(){ if (!ALT_SYNC) return Promise.resolve(false); var n = lsx('slp-midi'); if ((!n && !lsx('slp-midi-out')) || !navigator.requestMIDIAccess) return Promise.resolve(false);
    return midiAccess().then(function(){ return (n && midiListen(n)) || !!midiOut(); }, function(){ return false; }); }

  /* ── Ableton Link, via la passerelle tools/link-bridge.py (ws://127.0.0.1:20809) ── */
  var LK = { ws: null, m: null, h: null, st: null, retry: null };
  function linkOn(){ return ALT_SYNC && lsx('slp-link') === '1'; }
  function linkConnect(){ if (LK.ws || !linkOn()) return; var ws; try { ws = new WebSocket('ws://127.0.0.1:20809'); } catch(e){ return; } LK.ws = ws;
    ws.onmessage = function(ev){ var m; try { m = JSON.parse(ev.data); } catch(e){ return; } if (!m || m.k !== 'link') return; m = { t: +m.t || 120, b: +m.b || 0, p: !!m.p, n: +m.n || 0 }; LK.m = m; if (LK.h) LK.h(m); if (LK.st) LK.st(); };
    ws.onclose = function(){ LK.ws = null; LK.m = null; if (LK.st) LK.st(); if (linkOn()){ clearTimeout(LK.retry); LK.retry = setTimeout(linkConnect, 2000); } };
    ws.onerror = function(){}; }
  function linkOff(){ lsx('slp-link', null); clearTimeout(LK.retry); if (LK.ws) LK.ws.close(); LK.ws = null; LK.m = null; }
  function linkTxt(){ var m = LK.m; if (!LK.ws) return 'passerelle non joignable (lance link-bridge.py)'; if (!m) return 'connexion…'; return m.t.toFixed(1) + ' BPM · ' + (m.p ? '▶ lecture' : '⏸ arrêt') + ' · ' + m.n + ' pair' + (m.n > 1 ? 's' : '') + (m.n ? '' : ' (Ableton pas vu : Link activé ?)'); }

  /* ── Ableton Live direct : script de surface de contrôle « PlanFeu » (tools/live-remote), ws://127.0.0.1:20810 ── */
  var LV = { ws: null, m: null, h: null, st: null, retry: null, pk: {}, req: {}, raw: '', log: [] };
  function lvLog(t){ LV.log.push(new Date().toTimeString().slice(0, 8) + ' · ' + t); if (LV.log.length > 12) LV.log.shift(); }
  function liveOn(){ var v = lsx('slp-live'); return v === '1' || v === 'ch'; }   // '1' = Ableton Live, 'ch' = Chataigne (même chemin dans la page)
  function chOn(){ return lsx('slp-live') === 'ch'; }
  function SRC(){ return chOn() ? 'Chataigne' : 'Live'; }
  // formes d'onde gardées sur l'appareil : affichage immédiat au prochain lancement du même fichier
  function pkSave(path, pk){ try { localStorage.setItem('slp-pk:' + path, JSON.stringify({ p: pk.p.map(function(v){ return Math.round(v * 100); }), d: pk.d })); } catch(e){} }
  function pkLoad(path){ if (LV.pk[path]) return LV.pk[path]; try { var o = JSON.parse(localStorage.getItem('slp-pk:' + path) || 'null'); if (o && Array.isArray(o.p)){ LV.pk[path] = { p: o.p.map(function(v){ return Math.max(0, Math.min(1, (+v || 0) / 100)); }), d: +o.d || 0 }; return LV.pk[path]; } } catch(e){} return null; }
  function liveSend(o){ if (LV.ws && LV.ws.readyState === 1){ try { LV.ws.send(JSON.stringify(o)); return true; } catch(e){} } return false; }
  function liveConnect(){ if (LV.ws || !liveOn()) return; if (chOn()){ chConnect(); return; } var ws; try { ws = new WebSocket('ws://127.0.0.1:20810'); } catch(e){ return; } LV.ws = ws;
    ws.onmessage = function(ev){ var m; try { m = JSON.parse(ev.data); } catch(e){ lvLog('message illisible'); return; } if (!m || typeof m !== 'object') return;
      if (m.k === 'peaks') lvLog('forme d\'onde reçue : ' + (Array.isArray(m.p) ? m.p.length + ' points, ' + (+m.d || 0).toFixed(1) + ' s' : 'vide') + ' · ' + String(m.path || '').split(/[\\/]/).pop()); else LV.raw = String(ev.data).slice(0, 2000);
      if (m.k === 'peaks' && typeof m.path === 'string' && Array.isArray(m.p)){ LV.pk[m.path] = { p: m.p.slice(0, 2000).map(function(v){ return Math.max(0, Math.min(1, +v || 0)); }), d: +m.d || 0 }; pkSave(m.path, LV.pk[m.path]); if (C && C.lvPk) C.lvPk(m.path); return; }
      if (m.k !== 'live') return;
      m = { play: !!m.play, tempo: +m.tempo || 120, beat: +m.beat || 0, track: String(m.track || '').slice(0, 120), clip: String(m.clip || '').slice(0, 120), warp: !!m.warp,
            pos: m.pos == null ? null : +m.pos || 0, len: +m.len || 0, path: typeof m.path === 'string' ? m.path.slice(0, 600) : '', peaks: !!m.peaks, perr: String(m.perr || '').slice(0, 120) };
      LV.m = m; if (m.path) pkLoad(m.path); if (m.path && m.peaks && !LV.pk[m.path] && !LV.req[m.path]){ LV.req[m.path] = 1; lvLog('forme d\'onde demandée : ' + m.path.split(/[\\/]/).pop() + (liveSend({ cmd: 'peaks', path: m.path }) ? '' : ' (envoi impossible)')); }
      if (LV.h) LV.h(m); if (LV.st) LV.st(); };
    ws.onopen = function(){ lvLog('connecté à Live'); };
    ws.onclose = function(){ lvLog('déconnecté'); LV.ws = null; LV.m = null; LV.req = {}; if (LV.st) LV.st(); if (liveOn()){ clearTimeout(LV.retry); LV.retry = setTimeout(liveConnect, 2000); } };
    ws.onerror = function(){}; }
  function liveOff(){ lsx('slp-live', null); clearTimeout(LV.retry); if (LV.ws) LV.ws.close(); LV.ws = null; LV.m = null; }
  function liveTxt(){ if (chOn()) return chTxt(); var m = LV.m; if (!LV.ws) return 'Live non joignable (script PlanFeu choisi en surface de contrôle ?)'; if (!m) return 'connexion…'; return (m.play ? '▶' : '⏸') + ' ' + m.tempo.toFixed(1) + ' BPM' + (m.clip ? ' · ' + (m.track ? m.track + ' — ' : '') + m.clip + (m.pos != null ? ' · ' + mmss(m.pos) + (m.len ? ' / ' + mmss(m.len) : '') : '') + (m.warp ? ' · Warp activé (position recalculée ; Warp coupé conseillé pour un playback)' : '') + (m.perr ? ' · forme d\'onde : ' + m.perr : '') : ' · aucun clip audio en lecture'); }

  /* ── panneau « Audio & Ableton » de l'éditeur ── */
  /* ── Chataigne : OSC Remote Control (Préférences, port 42000). L'arbre OSCQuery se lit en HTTP, l'état des séquences arrive
     par WebSocket (LISTEN, réponses en OSC binaire) et les ordres repartent en OSC binaire sur la même WebSocket. Pas de passerelle à installer.
     La page voit Chataigne comme Live : séquence en cours = « clip », position = chrono du morceau, ▶ / ⏸ de la page = Play / Pause de la séquence. ── */
  var CH = { list: [], seqs: {}, cur: null, ws: null, at: 0 };
  function chPort(){ return 42000; }   // port par défaut de Chataigne (la sécurité de la page n'autorise que celui-là)
  function oscStr(t){ var b = new TextEncoder().encode(t), o = new Uint8Array((b.length + 4) & ~3); o.set(b); return o; }
  function oscMsg(addr, args){ args = args || []; var h = [oscStr(addr), oscStr(',' + args.map(function(x){ return x[0]; }).join(''))], n = h[0].length + h[1].length, out = new Uint8Array(n + args.length * 4), dv = new DataView(out.buffer), o = 0;
    h.forEach(function(x){ out.set(x, o); o += x.length; }); args.forEach(function(x){ if (x[0] === 'f') dv.setFloat32(o, x[1]); else dv.setInt32(o, x[1]); o += 4; }); return out; }
  function oscParse(u){ var dv = new DataView(u.buffer, u.byteOffset, u.byteLength), o = 0;
    function str(){ var e = o; while (e < u.length && u[e]) e++; var t = new TextDecoder().decode(u.subarray(o, e)); o = (e + 4) & ~3; return t; }
    var a = str(); if (a === '#bundle'){ o += 8; var L = []; while (o + 4 <= u.length){ var sz = dv.getInt32(o); o += 4; if (sz <= 0 || o + sz > u.length) break; L = L.concat(oscParse(u.subarray(o, o + sz))); o += sz; } return L; }
    var tt = str(), v = []; for (var i = 1; i < tt.length; i++){ var c = tt[i];
      if (c === 'f'){ v.push(dv.getFloat32(o)); o += 4; } else if (c === 'i'){ v.push(dv.getInt32(o)); o += 4; } else if (c === 'd'){ v.push(dv.getFloat64(o)); o += 8; } else if (c === 'h' || c === 't'){ v.push(0); o += 8; }
      else if (c === 'T') v.push(true); else if (c === 'F') v.push(false); else if (c === 's'){ v.push(str()); } else if (c === 'r'){ v.push(0); o += 4; } else break; }
    return [{ a: a, v: v }]; }
  function chVal(n){ return n && Array.isArray(n.VALUE) ? n.VALUE[0] : n ? n.VALUE : null; }
  function chSend(addr, args){ if (!CH.ws || CH.ws.readyState !== 1) return false; try { CH.ws.send(oscMsg(addr, args)); return true; } catch(e){ return false; } }
  function chCurSeq(){ return CH.seqs[CH.cur] || CH.list.filter(function(q){ return q.play; })[0] || null; }
  // séquence d'un morceau : son nom contient le titre (« Velvet - Toxic » pour « Toxic »), ou l'inverse pour un nom de séquence assez long
  function chFor(title){ var t = nrm(title), best = null, bl = 0; if (!t) return null;
    CH.list.forEach(function(q){ var n = nrm(q.name), ok = n.indexOf(t) >= 0 || (n.length >= 4 && t.indexOf(n) >= 0); if (ok && n.length > bl && (!best || n.indexOf(t) >= 0)){ best = q; bl = n.length; } }); return best; }
  // lance la séquence (depuis 0:00) et arrête celles qui jouaient
  function chPlay(q){ CH.list.forEach(function(o){ if (o !== q && o.play) chSend(o.path + '/stop'); }); if (q.t > 0.05) chSend(q.path + '/currentTime', [['f', 0]]); CH.cur = q.path; return chSend(q.path + '/play'); }
  // ordres venus de la page (même format que pour Live)
  function chCmd(json){ var o; try { o = JSON.parse(json); } catch(e){ return; } var q = chCurSeq(), want = C && C.chWant;
    if (o.cmd === 'continue'){ if (want && (!q || q !== want) && !(q && q.play)){ chPlay(want); return; } if (q) chSend(q.path + '/play'); else if (want) chPlay(want); }
    else if (o.cmd === 'stop'){ CH.list.forEach(function(x){ if (x.play) chSend(x.path + '/pause'); }); }
    else if (o.cmd === 'seek' && q) chSend(q.path + '/currentTime', [['f', +o.sec || 0]]); }
  // clips audio / vidéo d'une séquence (calques) : fichier, début dans la séquence, décalage dans le fichier, longueur
  function chClips(seq){ var L = []; (function walk(n){ var c = n && n.CONTENTS; if (!c || typeof c !== 'object') return;
      if (c.filePath && c.startTime && chVal(c.filePath)){ var f = String(chVal(c.filePath)).split(/[\\/]/).pop(); L.push({ f: f.toLowerCase(), name: f, v: !!c.opacity, at: +chVal(c.startTime) || 0, off: c.clipStartOffset ? +chVal(c.clipStartOffset) || 0 : 0, len: +chVal(c.length) || +chVal(c.clipLength) || 0, st: c.stretchFactor ? +chVal(c.stretchFactor) || 1 : 1 }); }
      for (var k in c) walk(c[k]); })(seq);
    var au = L.filter(function(x){ return !x.v; }); return (au.length ? au : L).sort(function(a, b){ return a.at - b.at; }); }
  // forme d'onde de la séquence entière : les fichiers ajoutés dans la page (📎), posés à leur place dans la séquence
  function chPkFile(f){ return pkLoad('chf:' + f); }
  function chPkBuild(q){ var d = q.len || q.clips.reduce(function(m, x){ return Math.max(m, x.at + (x.len || 0)); }, 0), N = 1200, P = new Array(N), any = false; if (!d) return null;
    for (var i = 0; i < N; i++) P[i] = 0;
    q.clips.forEach(function(x){ var pk = chPkFile(x.f); if (!pk || !pk.d) return; any = true; var len = x.len || (pk.d - x.off) / (x.st || 1);
      for (var i = Math.max(0, Math.floor(x.at / d * N)); i < N; i++){ var t = i / N * d; if (t > x.at + len) break; var ft = x.off + (t - x.at) * (x.st || 1); if (ft < 0 || ft > pk.d) continue; var v = pk.p[Math.min(pk.p.length - 1, Math.floor(ft / pk.d * pk.p.length))] || 0; if (v > P[i]) P[i] = v; } });
    if (!any){ delete LV.pk['ch:' + q.path]; return null; } LV.pk['ch:' + q.path] = { p: P, d: d }; return LV.pk['ch:' + q.path]; }
  // fichiers de Chataigne ajoutés dans la page : seule la forme d'onde est gardée (sur l'appareil)
  function chAddFiles(F){ return F.reduce(function(pr, file){ return pr.then(function(){ var f = file.name.toLowerCase();
      return peaks('chf:' + f + '|' + file.size, file).then(function(pk){ pkSave('chf:' + f, { p: Array.prototype.slice.call(pk.p), d: pk.d }); delete LV.pk['chf:' + f]; }, function(){ lvLog('forme d\'onde impossible : ' + file.name); }); }); }, Promise.resolve())
      .then(function(){ CH.list.forEach(chPkBuild); var q = chCurSeq(); if (q && C && C.lvPk) C.lvPk('ch:' + q.path); chEmit(true); }); }
  /* dossier du show : choisi une fois (📁), la page y retrouve les fichiers des séquences par leur nom et calcule les formes d'onde toute seule.
     L'accès au dossier est gardé (IndexedDB) ; Chrome peut le garder « à chaque visite », sinon un clic « Autoriser » par session. */
  var CHD = { h: null, idx: null, busy: false, perm: '', n: 0 };
  function chDirLoad(){ if (CHD.h || !window.showDirectoryPicker) return Promise.resolve(CHD.h); return tx('readonly', function(st){ return st.get('ch-dir'); }).then(function(h){ CHD.h = h || null; return CHD.h; }, function(){ return null; }); }
  function chDirPerm(ask){ if (!CHD.h) return Promise.resolve('none'); var o = { mode: 'read' }; return (ask ? CHD.h.requestPermission(o) : CHD.h.queryPermission(o)).then(function(p){ CHD.perm = p; return p; }, function(){ CHD.perm = 'prompt'; return 'prompt'; }); }
  function chDirPick(){ return window.showDirectoryPicker({ id: 'chataigne-show', mode: 'read' }).then(function(h){ CHD.h = h; CHD.idx = null; CHD.perm = 'granted'; return tx('readwrite', function(st){ return st.put(h, 'ch-dir'); }).catch(function(){}); }).then(function(){ return chDirScan(false); }); }
  // index nom de fichier → fichier, sous-dossiers compris (4 niveaux, 5000 entrées au plus)
  function chDirIndex(){ if (CHD.idx) return Promise.resolve(CHD.idx); var idx = {}, n = 0;
    function walk(dir, depth){ var it = dir.values(); function next(){ if (n > 5000) return Promise.resolve(); return it.next().then(function(r){ if (r.done) return; var e = r.value; n++;
        if (e.kind === 'file'){ var k = e.name.toLowerCase(); if (!idx[k]) idx[k] = e; return next(); } return (depth < 4 ? walk(e, depth + 1) : Promise.resolve()).then(next); }); } return next(); }
    return walk(CHD.h, 0).then(function(){ CHD.idx = idx; CHD.n = n; return idx; }); }
  function chDirScan(ask){ if (CHD.busy) return Promise.resolve(); return chDirLoad().then(function(){ return chDirPerm(ask); }).then(function(p){ if (p !== 'granted' || !CH.list.length) return;
      CHD.busy = true; if (window.__chsd) __chsd();
      return chDirIndex().then(function(idx){ var want = {}; CH.list.forEach(function(q){ q.clips.forEach(function(x){ if (idx[x.f]) want[x.f] = idx[x.f]; }); });
        return Object.keys(want).reduce(function(pr, k){ return pr.then(function(){ return want[k].getFile().then(function(file){ var sig = file.size + '|' + file.lastModified;
            if (chPkFile(k) && lsx('slp-pkm:chf:' + k) === sig) return;   // déjà calculée pour ce fichier
            if (file.size > 600e6){ lvLog('trop gros pour la forme d\'onde : ' + file.name); return; }
            return peaks('chf:' + k + '|' + sig, file).then(function(pk){ pkSave('chf:' + k, { p: Array.prototype.slice.call(pk.p), d: pk.d }); delete LV.pk['chf:' + k]; lsx('slp-pkm:chf:' + k, sig); }, function(){ lvLog('forme d\'onde impossible : ' + file.name); }); }, function(){}); }); }, Promise.resolve()); })
        .then(function(){ CH.list.forEach(chPkBuild); var q = chCurSeq(); if (q && C && C.lvPk) C.lvPk('ch:' + q.path); chEmit(true); }); })
    .then(function(){ CHD.busy = false; if (window.__chsd) __chsd(); }, function(){ CHD.busy = false; if (window.__chsd) __chsd(); }); }
  function chMissing(){ var o = {}; CH.list.forEach(function(q){ q.clips.forEach(function(x){ if (!chPkFile(x.f)) o[x.name] = 1; }); }); return Object.keys(o); }
  function chEmit(force){ var now = Date.now(); if (!force && now - CH.at < 150) return; CH.at = now; var q = chCurSeq(); if (!q){ LV.m = null; if (LV.st) LV.st(); return; }
    var m = { play: !!q.play, tempo: 120, beat: 0, track: '', clip: q.name, warp: false, pos: q.t, len: q.len, path: LV.pk['ch:' + q.path] ? 'ch:' + q.path : '', peaks: false, perr: '' }; LV.m = m; LV.raw = JSON.stringify(m); if (LV.h) LV.h(m); if (LV.st) LV.st(); }
  function chConnect(){ if (LV.ws || !chOn()) return; var base = '127.0.0.1:' + chPort(), fake = { readyState: 0, send: chCmd, close: function(){ fake.readyState = 3; if (CH.ws) try { CH.ws.close(); } catch(e){} } }; LV.ws = fake;
    function fail(t){ if (LV.ws !== fake) return; LV.ws = null; LV.m = null; CH.ws = null; lvLog(t); if (LV.st) LV.st(); if (liveOn()){ clearTimeout(LV.retry); LV.retry = setTimeout(liveConnect, 3000); } }
    lvLog('lecture des séquences de Chataigne (' + base + ')');
    fetch('http://' + base + '/', { cache: 'no-store' }).then(function(r){ return r.json(); }).then(function(tree){ if (LV.ws !== fake) return; CH.list = []; CH.seqs = {};
      (function walk(n){ var c = n && n.CONTENTS; if (!c || typeof c !== 'object') return;
        if (c.currentTime && c.isPlaying && c.play && n.FULL_PATH){ var q = { name: String(n.DESCRIPTION || n.FULL_PATH.split('/').pop()).slice(0, 120), path: String(n.FULL_PATH), play: !!chVal(c.isPlaying), t: +chVal(c.currentTime) || 0, len: +chVal(c.totalTime) || 0 }; q.clips = chClips(n); CH.list.push(q); CH.seqs[q.path] = q; if (q.play) CH.cur = q.path; chPkBuild(q); }
        for (var k in c) walk(c[k]); })(tree);
      lvLog(CH.list.length + ' séquence(s) : ' + CH.list.map(function(q){ return q.name; }).join(', '));
      CHD.idx = null; chDirScan(false);   // formes d'onde depuis le dossier du show, si l'accès est déjà donné
      var ws; try { ws = new WebSocket('ws://' + base); } catch(e){ fail('WebSocket refusée'); return; } ws.binaryType = 'arraybuffer'; CH.ws = ws;
      ws.onopen = function(){ if (LV.ws !== fake){ ws.close(); return; } fake.readyState = 1; lvLog('connecté à Chataigne');
        CH.list.forEach(function(q){ ['isPlaying', 'currentTime', 'totalTime'].forEach(function(p){ ws.send(JSON.stringify({ COMMAND: 'LISTEN', DATA: [q.path + '/' + p, true] })); }); });
        if (C && C.chOnGo) C.chOnGo(); chEmit(true); };
      ws.onmessage = function(ev){ if (typeof ev.data === 'string') return; var L; try { L = oscParse(new Uint8Array(ev.data)); } catch(e){ return; }
        L.forEach(function(m){ var i = m.a.lastIndexOf('/'), q = CH.seqs[m.a.slice(0, i)], p = m.a.slice(i + 1), v = m.v[0]; if (!q) return;
          if (p === 'isPlaying'){ v = v === true || +v > 0; if (v && !q.play) CH.cur = q.path; q.play = v; chEmit(true); }
          else if (p === 'currentTime'){ q.t = +v || 0; if (!CH.cur && q.t > 0) CH.cur = q.path; chEmit(false); }
          else if (p === 'totalTime') q.len = +v || 0; }); };
      ws.onclose = function(){ fail('déconnecté de Chataigne'); }; ws.onerror = function(){};
    }).catch(function(){ fail('Chataigne non joignable sur ' + base); }); }
  function chTxt(){ if (!LV.ws) return 'Chataigne non joignable sur le port ' + chPort() + ' (Fichier ▸ Préférences ▸ OSC Remote Control activé ? page ouverte sur le même ordinateur ?)'; if (LV.ws.readyState !== 1) return 'connexion…';
    var m = LV.m; return CH.list.length + ' séquence' + (CH.list.length > 1 ? 's' : '') + (m ? ' · ' + (m.play ? '▶ ' : '⏸ ') + m.clip + ' · ' + mmss(m.pos) + (m.len ? ' / ' + mmss(m.len) : '') : ' · aucune en cours'); }
  // Suivant (ou ▶ Lancer la perf en drag show) : la séquence du morceau part dans Chataigne
  function cue(i){ if (!C || !chOn() || !LV.ws || LV.ws.readyState !== 1 || lsx('slp-ch-go') === '0') return; var r = C.ctx.sl[i] || [], q = chFor(r[0]);
    if (!q){ if (r[0]) C.ctx.flash('🌰 Pas de séquence Chataigne pour « ' + r[0] + ' »'); return; } if (chPlay(q)) C.ctx.flash('🌰 ▶ ' + q.name, true); }
  function panel(){ var X = window.SLX; if (!X) return; var grp = X.group(), K = X.K;
    var o = el('div', { 'class': 'slp-pop' }, document.body), b = el('div', { 'class': 'slp-box' }, o);
    o.onclick = function(e){ if (e.target === o) o.remove(); };
    el('h3', null, b, '🎵 Audio & Ableton — ' + grp);
    el('p', null, b, 'Les pistes restent sur cet appareil (rien n\'est envoyé en ligne). En mode concert, le chrono de chaque morceau suit la lecture : les repères et consignes minutées tombent au bon moment.');
    var top = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin:6px 0' }, b);
    var fl = el('label', { 'class': 'go', style: 'display:inline-block;cursor:pointer;font:13px var(--fb);border-radius:6px;padding:7px 12px;background:var(--gold,#B8860B);color:#fff' }, top, '+ Ajouter des fichiers audio / vidéo');
    var fi = el('input', { type: 'file', accept: 'audio/*,video/*', multiple: '', hidden: '' }, fl);
    var lst = el('div', null, b), info = el('p', null, b);
    function songs(){ return X.songs().filter(function(r){ return r[0]; }); }
    function draw(){ lst.innerHTML = ''; songs().forEach(function(r, i){ var row = el('div', { 'class': 'slp-row' }, lst); el('b', null, row, (i + 1) + '. ' + r[0]); var st = el('small', { 'class': 'no' }, row, '…');
        get(key(K, grp, r[0])).then(function(v){ st.textContent = v ? (isVid(v) ? '🎬 ' : '✓ ') + v.name : 'pas de fichier'; st.className = v ? 'ok' : 'no'; if (v) rm.hidden = false; });
        var ch = el('label', { style: 'cursor:pointer;font:12px var(--fb);border:1px solid var(--ink);border-radius:6px;padding:5px 9px;background:#fff' }, row, 'Choisir…'), ci = el('input', { type: 'file', accept: 'audio/*,video/*', hidden: '' }, ch);
        ci.onchange = function(){ var f = ci.files[0]; if (f) attach(r, f).then(draw); };
        var rm = el('button', { type: 'button', title: 'Retirer le fichier' }, row, '✕'); rm.hidden = true; rm.onclick = function(){ del(key(K, grp, r[0])).then(draw); };
        var kf = key(K, grp, r[0]), fo = foGet(kf), fw0 = el('span', { 'class': 'slp-fo', title: 'Fondu de sortie automatique pendant la lecture (laisser vide : aucun)' }, row, '🔉 fade à ');
        var fa = el('input', { type: 'text', inputmode: 'decimal', placeholder: 'm:ss', 'aria-label': 'Début du fade out' }, fw0); el('span', null, fw0, ' sur ');
        var fdd = el('input', { type: 'number', min: '0.5', step: '0.5', placeholder: '5', 'aria-label': 'Durée du fade out (s)' }, fw0); el('span', null, fw0, ' s');
        if (fo){ fa.value = mmss(fo.at); fdd.value = fo.d; }
        fa.onchange = fdd.onchange = function(){ var at = secs(fa.value), d = +fdd.value || 5; if (at == null){ foSet(kf, null); fa.value = ''; X.save(); if (C && C.foLoad) C.foLoad(); return; } foSet(kf, { at: at, d: Math.max(0.5, Math.min(60, d)) }); fa.value = mmss(at); if (fdd.value) fdd.value = Math.max(0.5, Math.min(60, d)); X.save(); if (C && C.foLoad) C.foLoad(); }; }); }
    function attach(r, f){ return put(key(K, grp, r[0]), f).then(function(){ if (r[1]) return; return durOf(f).then(function(d){ if (d && isFinite(d)){ r[1] = mmss(d); X.save(); } }); }); }
    fi.onchange = function(){ var F = Array.prototype.slice.call(fi.files), S = songs(), used = {}, done = [], pend = [];
      // 1) par titre (le nom du fichier contient le titre, ou l'inverse)
      F.forEach(function(f){ var n = nrm(f.name), best = -1, bl = 0; S.forEach(function(r, i){ var t = nrm(r[0]); if (!t || used[i]) return; if ((n.indexOf(t) >= 0 || t.indexOf(n) >= 0) && t.length > bl){ best = i; bl = t.length; } });
        if (best >= 0){ used[best] = 1; done.push([S[best], f]); } else pend.push(f); });
      // 2) le reste dans l'ordre des fichiers (numérotés 01, 02…) sur les morceaux sans fichier
      pend.sort(function(a, b){ return a.name.localeCompare(b.name, 'fr', { numeric: true }); });
      S.forEach(function(r, i){ if (!used[i] && pend.length){ used[i] = 1; done.push([r, pend.shift()]); } });
      Promise.all(done.map(function(x){ return attach(x[0], x[1]); })).then(function(){ info.textContent = done.length + ' fichier' + (done.length > 1 ? 's' : '') + ' rangé' + (done.length > 1 ? 's' : '') + (pend.length ? ' · ' + pend.length + ' sans morceau (ajoute le morceau puis « Choisir… »)' : '') + '. Les durées vides ont été remplies.'; draw(); X.render(); });
      fi.value = ''; };
    draw();
    // Ableton
    el('h3', { style: 'margin-top:14px;font-size:15px' }, b, '🎛 Ableton Live (MIDI)');
    el('p', null, b, 'Sans rien installer d\'autre qu\'un port MIDI virtuel (IAC sur Mac, loopMIDI ou les ports virtuels de Windows MIDI Services sur PC) : dans Ableton, Préférences ▸ Link, Tempo & MIDI, sur ce port, activer « Sync » (et « Track » pour les numéros). Ableton envoie alors Start, Stop, Continue, la position et l\'horloge : la page suit lecture, pause, reprise et sauts, et affiche le tempo. Pour changer de numéro automatiquement, un clip MIDI par numéro envoie une note (C1 = numéro 1, C#1 = 2…) ou un Program Change. Chrome ou Edge uniquement.');
    var mr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), mb = el('button', { type: 'button' }, mr, 'Activer le MIDI'), sel = el('select', null, mr); sel.hidden = true;
    var mo = el('button', { type: 'button', title: 'Oublier les ports MIDI : la page ne les ouvrira plus' }, mr, 'Couper le MIDI'); mo.onclick = function(){ lsx('slp-midi', null); lsx('slp-midi-out', null); midiClose(); sel.hidden = true; log.textContent = 'MIDI coupé : la page n\'ouvre plus aucun port.'; };
    var log = el('div', { 'class': 'slp-log' }, b, lsx('slp-midi') ? 'Entrée enregistrée : ' + lsx('slp-midi') : 'MIDI non activé.');
    function fillSel(){ sel.innerHTML = ''; el('option', { value: '' }, sel, '— aucune entrée —'); midiInputs().forEach(function(i){ var op = el('option', { value: i.name }, sel, i.name); if (i.name === lsx('slp-midi')) op.selected = true; }); sel.hidden = false; }
    mb.onclick = function(){ midiAccess().then(function(a){ fillSel(); a.onstatechange = fillSel; log.textContent = midiInputs().length ? 'Choisis l\'entrée qui reçoit Ableton. Les messages reçus s\'affichent ici.' : 'Aucune entrée MIDI : lance loopMIDI (ou IAC) puis réessaie.'; if (lsx('slp-midi')) midiListen(lsx('slp-midi')); }, function(e){ log.textContent = e.message || 'MIDI refusé.'; }); };
    sel.onchange = function(){ lsx('slp-midi', sel.value || null); var ok = midiListen(sel.value); log.textContent = ok ? 'Écoute de « ' + sel.value + ' ». Lance une scène dans Ableton pour tester.' : 'MIDI coupé.'; };
    MIDI.log = function(t){ if (log.isConnected) log.textContent = new Date().toTimeString().slice(0, 8) + ' · ' + t; };
    el('p', { style: 'margin-top:10px' }, b, 'Télécommande (le ▶ / ⏸ de la page pilote Live) : choisis une sortie vers Ableton, de préférence un 2e port virtuel (ex. « loopMIDI Port 2 », entrée Remote = On dans Live). Puis dans Live : MIDI Map (Ctrl+M), clique Play, clique « Envoyer Play » ici, Ctrl+M pour sortir. Ce seul mapping suffit : Play envoie CC 118 = 127, Stop envoie CC 118 = 0.');
    var orow = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), osel = el('select', null, orow), tp = el('button', { type: 'button' }, orow, 'Envoyer Play'), ts = el('button', { type: 'button' }, orow, 'Envoyer Stop');
    function fillOut(){ osel.innerHTML = ''; el('option', { value: '' }, osel, '— pas de télécommande —'); if (MIDI.acc) MIDI.acc.outputs.forEach(function(x){ var op = el('option', { value: x.name }, osel, x.name); if (x.name === lsx('slp-midi-out')) op.selected = true; }); }
    fillOut(); if (!MIDI.acc && (lsx('slp-midi') || lsx('slp-midi-out'))) midiAccess().then(function(){ fillOut(); fillSel(); }, function(){}); osel.onchange = function(){ lsx('slp-midi-out', osel.value || null); };
    var _fs = fillSel; fillSel = function(){ _fs(); fillOut(); };
    tp.onclick = function(){ log.textContent = remote(true) ? 'Play envoyé (canal 16, CC 118 = 127).' : 'Choisis d\'abord une sortie (et active le MIDI).'; };
    ts.onclick = function(){ log.textContent = remote(false) ? 'Stop envoyé (canal 16, CC 118 = 0).' : 'Choisis d\'abord une sortie (et active le MIDI).'; };
    el('h3', { style: 'margin-top:14px;font-size:15px' }, b, '🎚 Ableton Live en direct (recommandé)');
    el('p', null, b, 'Le script « PlanFeu » tourne dans Live : la page reçoit la piste et le clip en cours (le numéro se choisit tout seul d\'après le titre), la position exacte, lecture / arrêt, le tempo et la forme d\'onde (WAV / AIFF). Le ▶ / ⏸ de la page commande Live. Installation : dézipper PlanFeu-Live.zip et copier le dossier PlanFeu dans Documents ▸ Ableton ▸ User Library ▸ Remote Scripts, redémarrer Live, puis Préférences ▸ Link, Tempo & MIDI ▸ Surface de contrôle ▸ PlanFeu (Entrée et Sortie : Aucun).');
    var zl = el('a', { href: 'https://github.com/Edrig/jack-jack-lighting-plot/raw/main/tools/live-remote/PlanFeu-Live.zip', download: '', style: 'display:inline-block;margin:0 0 8px' }, b); zl.textContent = '⬇ Télécharger le script PlanFeu pour Live (zip)';
    var vr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), vb = el('button', { type: 'button' }, vr), vst = el('div', { 'class': 'slp-log' }, b);
    function vsd(){ var on = lsx('slp-live') === '1'; vb.textContent = on ? 'Déconnecter Live' : 'Connecter Live'; vst.textContent = on ? liveTxt() : 'Liaison directe non utilisée.'; if (window.__chsd) __chsd(); }
    LV.st = function(){ if (vst.isConnected) vsd(); else if (C && C.lvShow) C.lvShow(); if (C && C.chOnGo && chOn()) C.chOnGo(); };
    vb.onclick = function(){ var on = lsx('slp-live') === '1'; if (liveOn()) liveOff(); if (!on){ lsx('slp-live', '1'); liveConnect(); } vsd(); }; vsd();
    // debug : ce que Live envoie (dernier état brut, demandes et réceptions de forme d'onde, aperçu)
    var dbg = el('details', { style: 'margin-top:6px' }, b); el('summary', { style: 'cursor:pointer;font:12px var(--fn)' }, dbg, '🔍 Debug de la liaison Live');
    var dpre = el('pre', { 'class': 'slp-log', style: 'white-space:pre-wrap;max-height:220px;overflow:auto' }, dbg), dcv = el('canvas', { width: '600', height: '60', style: 'width:100%;height:60px;background:#111;border-radius:6px;margin-top:6px' }, dbg);
    var dact = el('div', { style: 'display:flex;gap:8px;margin-top:6px' }, dbg), drq = el('button', { type: 'button' }, dact, 'Redemander la forme d\'onde');
    drq.onclick = function(){ var m = LV.m; if (!m || !m.path){ lvLog('pas de clip avec fichier en lecture'); return; } delete LV.req[m.path]; delete LV.pk[m.path]; LV.req[m.path] = 1; lvLog('forme d\'onde redemandée' + (liveSend({ cmd: 'peaks', path: m.path }) ? '' : ' (envoi impossible)')); };
    function ddraw(){ if (!dbg.isConnected) return; if (dbg.open){ var m = LV.m, pk = m && m.path ? LV.pk[m.path] : null;
        dpre.textContent = 'Connexion : ' + (LV.ws ? (LV.ws.readyState === 1 ? 'ouverte' : 'en cours') : 'fermée') + '\nDernier état reçu :\n' + (LV.raw || '—') + '\n\nFichier du clip : ' + (m && m.path ? m.path : '—') + '\nLive dit forme d\'onde prête : ' + (m ? (m.peaks ? 'oui' : 'non') : '—') + (m && m.perr ? '\nRaison donnée par Live : ' + m.perr : '') + '\nForme d\'onde dans la page : ' + (pk ? pk.p.length + ' points, ' + pk.d.toFixed(1) + ' s' : 'non') + '\n\nJournal :\n' + (LV.log.join('\n') || '—');
        var g = dcv.getContext('2d'); g.clearRect(0, 0, 600, 60); if (pk){ g.fillStyle = '#E8B84A'; for (var x = 0; x < 600; x++){ var v = pk.p[Math.floor(x / 600 * pk.p.length)] || 0; g.fillRect(x, 30 - v * 28, 1, Math.max(1, v * 56)); } } else { g.fillStyle = '#777'; g.font = '12px monospace'; g.fillText('aucune forme d\'onde reçue', 10, 34); } }
      setTimeout(ddraw, 500); } ddraw();
    el('h3', { style: 'margin-top:14px;font-size:15px' }, b, '🌰 Chataigne (séquences audio / vidéo)');
    el('p', null, b, 'Chataigne joue la bande son ou la vidéo de chaque morceau (une séquence par morceau ou par perf, avec ses calques audio / vidéo). La page suit la séquence en cours (numéro, chrono, lecture / pause), et « Suivant » (ou « ▶ Lancer la perf » en drag show) lance la séquence du morceau. Le ▶ / ⏸ de la page commande Chataigne. Dans Chataigne : Fichier ▸ Préférences ▸ OSC Remote Control activé (port 42000). Nomme chaque séquence avec le titre du morceau (ex. « Velvet - Toxic »). Pour la forme d\'onde : 📁 choisis une fois le dossier des fichiers du show. La page doit être ouverte sur l\'ordinateur où tourne Chataigne ; les autres appareils suivent par la synchro 🔗.');
    var cr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), cbn = el('button', { type: 'button' }, cr);
    var cgl = el('label', { style: 'display:flex;gap:6px;align-items:center;font:13px var(--fn);margin:6px 0' }, b), cgo = el('input', { type: 'checkbox' }, cgl); cgo.checked = lsx('slp-ch-go') !== '0'; cgl.appendChild(document.createTextNode('« Suivant » / « Lancer la perf » démarre la séquence du morceau'));
    cgo.onchange = function(){ lsx('slp-ch-go', cgo.checked ? null : '0'); };
    var cdr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin:4px 0' }, b), cdb = el('button', { type: 'button', title: 'Le dossier où sont les fichiers audio / vidéo des séquences : la page y retrouve chaque fichier par son nom et calcule les formes d\'onde' }, cdr, '📁 Dossier du show'), cda = el('button', { type: 'button', hidden: '' }, cdr, 'Autoriser le dossier'), cds = el('span', { style: 'font:12px var(--fn)' }, cdr);
    if (!window.showDirectoryPicker){ cdb.disabled = true; cds.textContent = 'Dossier : Chrome ou Edge sur ordinateur.'; }
    cdb.onclick = function(){ chDirPick().then(csd, function(){}); }; cda.onclick = function(){ chDirScan(true).then(csd); };
    function cdd(){ if (!window.showDirectoryPicker) return; chDirLoad().then(function(){ return chDirPerm(false); }).then(function(p){ cda.hidden = !(CHD.h && p !== 'granted'); if (CHD.h) cda.textContent = 'Autoriser « ' + CHD.h.name + ' »';
        cds.textContent = !CHD.h ? 'aucun dossier choisi' : CHD.busy ? '📁 ' + CHD.h.name + ' · calcul des formes d\'onde…' : p === 'granted' ? '📁 ' + CHD.h.name + (CHD.idx ? ' · ' + CHD.n + ' fichiers' : '') : '📁 ' + CHD.h.name + ' · accès à redonner (un clic)'; }); }
    var cfl = el('label', { style: 'display:inline-block;cursor:pointer;font:13px var(--fn);border:1px solid var(--rule,#ccc);border-radius:6px;padding:6px 10px;margin:2px 0 6px' }, b, '📎 ou fichiers un par un'), cfi = el('input', { type: 'file', accept: 'audio/*,video/*', multiple: '', hidden: '' }, cfl);
    cfl.title = 'Les mêmes fichiers audio (ou vidéo) que dans les séquences de Chataigne. Seule la forme d\'onde est gardée sur cet appareil.';
    cfi.onchange = function(){ var F = Array.prototype.slice.call(cfi.files); cfi.value = ''; if (!F.length) return; cst.textContent = 'Calcul des formes d\'onde…'; chAddFiles(F).then(csd); };
    var cst = el('div', { 'class': 'slp-log' }, b), cmp = el('div', { 'class': 'slp-log', style: 'white-space:pre-wrap' }, b);
    function csd(){ if (!cst.isConnected){ window.__chsd = null; return; } cdd(); cbn.textContent = chOn() ? 'Déconnecter Chataigne' : 'Connecter Chataigne'; cst.textContent = chOn() ? chTxt() : 'Chataigne non utilisé.';
      cmp.textContent = chOn() && CH.list.length ? songs().map(function(r, i){ var q = chFor(r[0]); return (q ? '✓ ' : '✗ ') + (i + 1) + '. ' + r[0] + ' → ' + (q ? q.name + (LV.pk['ch:' + q.path] ? ' 〰' : '') : 'pas de séquence à ce nom'); }).join('\n') + (function(){ var mi = chMissing(); return mi.length ? '\n\nForme d\'onde : introuvable' + (CHD.h ? ' dans le dossier' : ' (choisis le 📁 dossier du show)') + ' : ' + mi.slice(0, 8).join(', ') + (mi.length > 8 ? '…' : '') : '\n\n〰 Formes d\'onde prêtes'; })() : ''; }
    window.__chsd = csd;
    cbn.onclick = function(){ var on = chOn(); if (liveOn()) liveOff(); if (!on){ lsx('slp-live', 'ch'); liveConnect(); } vsd(); csd(); }; csd();
    if (liveOn() && !LV.ws) liveConnect();   // liaison choisie : on (re)lit Chataigne / Live dès l'ouverture du panneau
    rmPanel(b);
    el('h3', { style: 'margin-top:14px;font-size:15px' }, b, '🔗 Ableton Link (start / stop / pause / timing)');
    el('p', null, b, 'Le chrono du morceau suit Ableton : Start = le chrono tourne, calé sur les temps de Link ; Stop = pause ; ⏮ = retour à 0:00. Le morceau se choisit dans la page (Suivant). Sur le PC régie : pip install aalink websockets, puis lancer link-bridge.py (dossier tools du site). Dans Ableton : Préférences ▸ Link, Tempo & MIDI ▸ Link et Start Stop Sync activés.');
    var lr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), lb = el('button', { type: 'button' }, lr), ls = el('select', null, lr);
    [['', 'Au Start : reprendre où on s\'était arrêté'], ['zero', 'Au Start : repartir à 0:00']].forEach(function(x){ var op = el('option', { value: x[0] }, ls, x[1]); if ((lsx('slp-link-start') || '') === x[0]) op.selected = true; });
    ls.onchange = function(){ lsx('slp-link-start', ls.value || null); };
    var lst2 = el('div', { 'class': 'slp-log' }, b);
    function lsd(){ lb.textContent = linkOn() ? 'Déconnecter Link' : 'Connecter Link'; lst2.textContent = linkOn() ? linkTxt() : 'Link non utilisé.'; } LK.st = function(){ if (lst2.isConnected) lsd(); else if (C && C.lkShow) C.lkShow(); };
    lb.onclick = function(){ if (linkOn()) linkOff(); else { lsx('slp-link', '1'); linkConnect(); } lsd(); }; lsd();
    if (!ALT_SYNC){ var hid = el('div', { hidden: '' }), on = false; Array.prototype.slice.call(b.children).forEach(function(k){ if (k.tagName === 'H3') on = /MIDI|Link/.test(k.textContent) && !/en direct|télécommande|Pont régie/i.test(k.textContent); if (on) hid.appendChild(k); }); b.appendChild(hid); }
    var cl = el('div', { style: 'text-align:right;margin-top:12px' }, b), cb = el('button', { type: 'button', 'class': 'go' }, cl, 'Fermer'); cb.onclick = function(){ o.remove(); }; }

  /* ── télécommande OSC (passerelle tools/osc-bridge.py, ws://127.0.0.1:20811) et MIDI (Web MIDI, sans rien installer) ──
     Commandes : next, prev, go n, start, stop, artist n. Elles ouvrent le mode concert s'il est fermé. */
  var RM = { ws: null, retry: null, last: '', st: null, mi: null };
  function rmLog(t){ RM.last = new Date().toTimeString().slice(0, 8) + ' · ' + t; if (RM.st) RM.st(); }
  var RMTXT = { next: 'suivant', prev: 'précédent', go: 'aller à', start: 'top / lancer / reprendre', stop: 'pause', pause: 'pause', play: 'lecture / pause', artist: 'artiste' };
  function rmDo(c, n, src){ if (!RMTXT[c]) return; rmLog(src + ' ' + RMTXT[c] + (n != null ? ' ' + n : ''));
    if (window.SC_REMOTE){ window.SC_REMOTE(c, n, src); return; } var d = document.getElementById('d-play'); if (!d) return; d.click();   // concert fermé : on l'ouvre
    var k = 0; (function w(){ if (window.SC_REMOTE){ window.SC_REMOTE(c, n, src); return; } if (k++ < 20) setTimeout(w, 100); })(); }
  function oscOn(){ return lsx('slp-osc') === '1'; }
  // réglages grandMA3 (plugin + retour « artiste en cours ») : ligne OSC, IP / port / préfixe de la console, 1re macro, 1re apparence
  function gmaNums(v){ return (String(v || '').match(/\d+/g) || []).map(Number).filter(function(n){ return n >= 1 && n <= 9999; }).slice(0, 20); }
  // « 20-34, 40 » ou « 20 thru 34 » → liste de numéros
  function gmaRange(v){ var o = []; String(v || '').replace(/(\d+)(?:\s*(?:-|thru|à)\s*(\d+))?/gi, function(_, a, b){ a = +a; b = b ? +b : a; for (var i = a; i <= b && o.length < 60; i++) if (i >= 1 && i <= 9999) o.push(i); }); return o; }
  // noms à écrire sur les macros : groupes, puis morceaux (touches faites à la main : ceux du groupe en cours ; plugin : tous)
  function gmaLabels(c, B, cur){ var o = [], M = gmaNums(c.macs), S = gmaRange(c.sgs), nm = function(r, j){ return String((r && r.t) || 'Morceau ' + (j + 1)); };
    B.groups.slice(0, 20).forEach(function(g, i){ var n = M.length ? M[i] : c.mac + 20 * (i + 1); if (n) o.push([n, String(g.name || 'Artiste ' + (i + 1))]); if (!M.length && !S.length) (g.rows || []).slice(0, 18).forEach(function(r, j){ o.push([n + 1 + j, nm(r, j)]); }); });
    if (S.length){ var R = (B.groups[cur] && B.groups[cur].rows) || []; S.forEach(function(n, j){ o.push([n, R[j] ? nm(R[j], j) : '· ' + (j + 1)]); }); } return o; }
  function gmaCfg(){ var c = {}; try { c = JSON.parse(lsx('slp-gma') || '{}') || {}; } catch(e){} return { on: !!c.on, host: String(c.host || ''), port: +c.port || 8000, pre: String(c.pre || '').replace(/[^A-Za-z0-9_-]/g, '').slice(0, 20), osc: +c.osc || 1, mac: +c.mac || 1001, app: +c.app || 1001, sm: Math.max(0, Math.min(16, +c.sm || 0)), lab: !!c.lab, sgs: String(c.sgs || '').replace(/[^0-9,\-a-zà ]/gi, '').slice(0, 80), macs: gmaNums(c.macs).join(', '), apn: gmaNums(c.apn).join(', '), apa: gmaNums(c.apa).join(', ') }; }
  var GMS = '';
  setInterval(function(){ var c = gmaCfg(); if (!c.on || !c.host || !RM.ws || RM.ws.readyState !== 1 || !window.SC_NDI_STATE || !window.SC_BUNDLE) return; var st, B; try { st = SC_NDI_STATE(); B = SC_BUNDLE(); } catch(e){ return; } if (!st || !B) return;
    var m = JSON.stringify({ k: 'gma', on: 1, host: c.host, port: c.port, pre: c.pre, mac: c.mac, app: c.app, n: Math.min(20, B.groups.length), cur: +st.gi || 0, sm: c.sm, bpm: +st.bpm || 0, macs: gmaNums(c.macs), apn: gmaNums(c.apn), apa: gmaNums(c.apa), lab: c.lab ? gmaLabels(c, B, +st.gi || 0) : 0 }); if (m === GMS) return; GMS = m; try { RM.ws.send(m); } catch(e){} }, 1000);
  /* NDI : la page dessine l'écran du concert (window.SC_NDI, dans setlist.html) et envoie les images au Pont régie, qui publie la source NDI */
  function ndiOn(){ return lsx('slp-ndi') === '1'; }
  function ndiName(){ return lsx('slp-ndi-name') || ('Setlist ' + (/^ttz/.test((window.SLX && SLX.K) || '') ? 'Toï Toï' : 'Jack Jack')); }
  function ndiRes(){ return lsx('slp-ndi-res') === '1080' ? [1920, 1080] : [1280, 720]; }
  function ndiCfg(){ if (RM.ws && RM.ws.readyState === 1) try { RM.ws.send(JSON.stringify({ k: 'ndi', on: ndiOn(), name: ndiName() })); } catch(e){} }
  var NDC = null, NDB = false;
  function ndiIdle(g, W, H){ var k = H / 720; g.font = '700 ' + Math.round(48 * k) + 'px system-ui, sans-serif'; g.fillStyle = '#666'; g.textAlign = 'center'; g.fillText('En attente du concert', W / 2, H / 2); g.textAlign = 'left'; }
  // Pont régie 1.5 et suivants (« draw ») : la page envoie seulement l'état du concert ; le pont dessine l'écran et le garde, chrono compris,
  // même si la page se ferme. « Arrêter » le concert envoie un état vide (écran « En attente du concert ») après 2 s, pour ne pas clignoter au groupe suivant.
  var NDS = { last: '', at: 0, nul: 0 };
  // et toute la soirée (groupes, morceaux, consignes) + le code de synchro : le pont suit les autres appareils même quand cette page est fermée
  var NDBU = '';
  setInterval(function(){ if (!ndiOn() || !RM.draw || !RM.ws || RM.ws.readyState !== 1 || !window.SC_BUNDLE) return; var b; try { b = JSON.stringify(SC_BUNDLE()); } catch(e){ return; }
    if (b === NDBU) return; NDBU = b; try { RM.ws.send('{"k":"show","b":' + b + '}'); } catch(e){} }, 2000);
  setInterval(function(){ if (!ndiOn() || !RM.draw || !RM.ws || RM.ws.readyState !== 1 || !RM.ndi) return; var st = null; try { st = window.SC_NDI_STATE ? SC_NDI_STATE() : null; } catch(e){ return; }
    var now = Date.now(); if (!st){ if (!NDS.nul) NDS.nul = now; if (now - NDS.nul < 2000) return; } else NDS.nul = 0;
    if (st){ st = Object.assign({}, st); if (lsx('slp-ndi-notes') !== '1') delete st.notes; if (lsx('slp-ndi-bpm') === '0') delete st.bpm; if (lsx('slp-ndi-chat') !== '1') delete st.msg; }   // options : notes du morceau, consignes du tchat
    var R = ndiRes(), m = JSON.stringify({ k: 'scene', s: st, w: R[0], h: R[1], bg: lsx('slp-ndi-bg') === 'alpha' ? 'alpha' : 'black', t: st ? 0 : 1 }), key = m;
    if (key === NDS.last && now - NDS.at < 3000) return; NDS.last = key; NDS.at = now; try { RM.ws.send(JSON.stringify(Object.assign(JSON.parse(m), { now: now }))); } catch(e){} }, 250);
  setInterval(function(){ if (!ndiOn() || RM.draw || NDB || !RM.ws || RM.ws.readyState !== 1 || !RM.ndi || document.hidden && !window.SC_NDI) return; var R = ndiRes(), W = R[0], H = R[1];
    if (!NDC){ NDC = document.createElement('canvas'); } if (NDC.width !== W){ NDC.width = W; NDC.height = H; } var g = NDC.getContext('2d'); g.clearRect(0, 0, W, H);
    if (lsx('slp-ndi-bg') !== 'alpha'){ g.fillStyle = '#000'; g.fillRect(0, 0, W, H); }
    try { (window.SC_NDI || ndiIdle)(g, W, H); } catch(e){ return; }
    NDB = true; NDC.toBlob(function(b){ NDB = false; if (b && RM.ws && RM.ws.readyState === 1 && RM.ws.bufferedAmount < 4e6) try { RM.ws.send(b); } catch(e){} }, 'image/webp', 0.9); }, 100);   // 10 images / s (le pont les renvoie à 25 / s)

  function oscConnect(){ if (RM.ws || !oscOn()) return; var ws; try { ws = new WebSocket('ws://127.0.0.1:20811'); } catch(e){ return; } RM.ws = ws;
    ws.onmessage = function(ev){ var m; try { m = JSON.parse(ev.data); } catch(e){ return; } if (!m || typeof m !== 'object') return;
      if (m.k === 'hello'){ RM.port = +m.port || 0; RM.ndi = !!m.ndi; RM.draw = !!m.draw; NDS.last = ''; NDBU = ''; RM.v = String(m.v || '').slice(0, 10); rmLog((RM.v ? 'Pont régie ' + RM.v : 'passerelle OSC') + ' prêt (port ' + RM.port + ')'); ndiCfg(); return; }
      if (m.k === 'ndist'){ RM.ndi = !!m.ok; RM.rx = +m.rx || 0; RM.non = !!m.on; if (RM.st) RM.st(); return; }
      if (m.k === 'osc' && RMTXT[m.c]) rmDo(m.c, m.n != null ? Math.max(1, Math.min(999, +m.n || 1)) : null, 'OSC'); };
    ws.onclose = function(){ RM.ws = null; RM.port = 0; RM.ndi = false; RM.draw = false; RM.v = ''; if (RM.st) RM.st(); if (oscOn()){ clearTimeout(RM.retry); RM.retry = setTimeout(oscConnect, 3000); } }; ws.onerror = function(){}; }
  function oscOff(){ lsx('slp-osc', null); clearTimeout(RM.retry); if (RM.ws) RM.ws.close(); RM.ws = null; }
  function oscTxt(){ return !oscOn() ? 'Pont régie non utilisé.' : !RM.ws ? 'connexion…' : RM.ws.readyState !== 1 ? 'Pont régie non joignable : lance-le sur cet ordinateur (ou osc-bridge.py).' : (RM.v ? 'Pont régie ' + RM.v + ' connecté' : 'Passerelle prête') + (RM.port ? ', OSC sur le port ' + RM.port : '') + '.'
    + (ndiOn() ? (RM.v && !RM.ndi ? ' NDI indisponible dans le pont.' : !RM.v ? ' NDI : il faut le Pont régie (osc-bridge.py ne fait que l\'OSC).' : ' NDI « ' + ndiName() + ' » : ' + (RM.non ? (RM.rx ? RM.rx + ' récepteur' + (RM.rx > 1 ? 's' : '') : 'en ligne, aucun récepteur') : 'démarrage…') + '.') : ''); }
  // MIDI : Program Change n = morceau n ; notes 1 à 4 = suivant, précédent, top / lancer, pause ; CC 1 valeur n = artiste n (drag show). Tous canaux.
  function rmMidiMsg(ev){ var d = ev.data, s = d[0] & 0xF0;
    if (s === 0xC0) rmDo('go', Math.max(1, d[1]), 'MIDI');
    else if (s === 0x90 && d[2] > 0){ var c = { 1: 'next', 2: 'prev', 3: 'start', 4: 'stop', 5: 'play' }[d[1]]; if (c) rmDo(c, null, 'MIDI'); }
    else if (s === 0xB0 && d[1] === 1 && d[2] > 0) rmDo('artist', d[2], 'MIDI'); }
  function rmMidi(name){ if (RM.mi){ RM.mi.removeEventListener('midimessage', rmMidiMsg); RM.mi = null; } if (!name || !MIDI.acc) return false;
    var i = midiInputs().filter(function(x){ return x.name === name; })[0]; if (!i) return false; RM.mi = i; i.addEventListener('midimessage', rmMidiMsg); if (i.open) i.open().catch(function(){}); return true; }
  function rmAuto(){ if (oscOn()) oscConnect(); var n = lsx('slp-rmidi'); if (n && navigator.requestMIDIAccess) midiAccess().then(function(){ rmMidi(n); if (RM.st) RM.st(); }, function(){}); }
  document.addEventListener('DOMContentLoaded', function(){ setTimeout(rmAuto, 500); });
  function rmPanel(b){ el('h3', { style: 'margin-top:14px;font-size:15px' }, b, '🎛 Pont régie : télécommande OSC / MIDI et écran NDI');
    el('p', null, b, 'Une console ou un logiciel pilote la setlist : morceau / perf suivant, précédent, aller au n°, top départ (ou lancer la perf), pause, artiste n. Le mode concert s\'ouvre tout seul.');
    var t = el('pre', { 'class': 'slp-log', style: 'white-space:pre-wrap' }, b);
    t.textContent = 'Commande                   MIDI (tous canaux)    grandMA3 (ligne OSC n° 1)\n'
      + 'suivant                    note 1                SendOSC 1 "/setlist/next,i,1"\n'
      + 'précédent                  note 2                SendOSC 1 "/setlist/prev,i,1"\n'
      + 'top / lancer / reprendre   note 3                SendOSC 1 "/setlist/start,i,1"\n'
      + 'pause (chrono figé)        note 4                SendOSC 1 "/setlist/stop,i,1"\n'
      + 'lecture / pause (bascule)  note 5                SendOSC 1 "/setlist/play,i,1"\n'
      + 'aller au morceau 5         Program Change 5      SendOSC 1 "/setlist/go,i,5"\n'
      + 'artiste 2                  CC 1 valeur 2         SendOSC 1 "/setlist/artist,i,2"\n'
      + '(grandMA3 : le type et la valeur dans les guillemets, « ,i,1 », sinon erreur et rien n\'est envoyé ; 1 = n° de la ligne OSC)';
    el('p', null, b, 'OSC et NDI : lance le programme « Pont régie » (Mac / Windows) sur cet ordinateur, puis « Connecter le pont ». Côté grandMA3 : une ligne OSC vers l\'adresse IP de cet ordinateur, port 8000, Send activé, puis SendOSC dans les cues ou les macros. MIDI : SendMIDI depuis la console (onPC : port MIDI virtuel loopMIDI / IAC ; console : câble MIDI vers une interface USB), sans le pont.');
    var gl = el('a', { href: 'https://github.com/Edrig/jack-jack-lighting-plot/tree/main/tools/gma3-layout', target: '_blank', rel: 'noopener', style: 'display:inline-block;margin:0 12px 8px 0' }, b); gl.textContent = '🎛 Icônes et layout grandMA3 (avec l\'écran NDI)';
    // noms des macros grandMA3 = noms des artistes et des morceaux de la soirée (affichés par-dessus les icônes « fonds »)
    var nb = el('button', { type: 'button', style: 'margin:0 12px 8px 0' }, b, '⬇ Noms des macros grandMA3'); nb.title = 'Liste à recopier dans le pool Macros : nom de chaque macro (artiste, morceau) et sa ligne SendOSC';
    nb.onclick = function(){ var B = null; try { B = window.SC_BUNDLE ? SC_BUNDLE() : null; } catch(e){} if (!B || !B.groups || !B.groups.length){ alert('Ouvre d\'abord la soirée dans la setlist.'); return; }
      function pad(x, n){ x = String(x); return x.length >= n ? x + '  ' : x + Array(n - x.length + 1).join(' '); }
      var L = ['Macros grandMA3 de la setlist (1 = n° de la ligne OSC). Nom de la macro = texte affiché sur l\'icône « fonds ».', '', 'ARTISTES', pad('Icône', 16) + pad('Nom de la macro', 34) + 'Ligne de macro'];
      B.groups.forEach(function(g, i){ L.push(pad('artiste-' + (i + 1), 16) + pad(g.name || ('Artiste ' + (i + 1)), 34) + 'SendOSC 1 "/setlist/artist,i,' + (i + 1) + '"'); });
      B.groups.forEach(function(g, i){ if (!g.rows || !g.rows.length) return; L.push('', 'MORCEAUX DE ' + String(g.name || ('Artiste ' + (i + 1))).toUpperCase() + ' (les touches Morceau jouent dans l\'artiste en cours)');
        g.rows.forEach(function(r, j){ L.push(pad('morceau-' + (j < 9 ? '0' : '') + (j + 1), 16) + pad(r.t || ('Morceau ' + (j + 1)), 34) + 'SendOSC 1 "/setlist/go,i,' + (j + 1) + '"'); }); });
      var a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([L.join('\r\n') + '\r\n'], { type: 'text/plain;charset=utf-8' })); a.download = 'macros-grandma3-setlist.txt'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    var gd = el('details', { style: 'margin:0 0 8px' }, b); el('summary', null, gd, 'grandMA3 : numéros et retour « artiste en cours »');
    el('p', null, gd, 'Le plugin crée les macros et apparences à partir de ces numéros. Retour : le pont colore la touche de l\'artiste en cours sur la console (ligne OSC de la console avec « Receive Command » activé). Pont régie 1.8 ou plus.');
    var gf = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, gd), GC = gmaCfg();
    function gin(lab, k, w, typ){ var l = el('label', null, gf, lab + ' '), i = el('input', { type: typ || 'number', style: 'width:' + w + 'px' }, l); i.value = GC[k]; i.onchange = function(){ var c = gmaCfg(); c[k] = typ === 'text' ? i.value.trim() : +i.value; lsx('slp-gma', JSON.stringify(c)); i.value = gmaCfg()[k]; GMS = ''; }; return i; }
    var gl0 = el('label', null, gf), gon = el('input', { type: 'checkbox' }, gl0); gl0.appendChild(document.createTextNode(' Retour vers la console')); gon.checked = GC.on; gon.onchange = function(){ var c = gmaCfg(); c.on = gon.checked; lsx('slp-gma', JSON.stringify(c)); GMS = ''; };
    gin('IP console', 'host', 120, 'text'); gin('port', 'port', 70); gin('préfixe', 'pre', 70, 'text'); gin('ligne OSC', 'osc', 50); gin('1re macro', 'mac', 70); gin('1re apparence', 'app', 70); gin('speed master (0 = non)', 'sm', 50).title = 'BPM du morceau envoyé à ce speed master à chaque changement de morceau : Master 3.n At BPM …';
    el('p', { style: 'margin:8px 0 4px' }, gd, 'Touches d\'artistes faites à la main (pas celles du plugin) : donne les numéros de macros dans l\'ordre de passage, ex. 3, 8, 13, 18. Vide = macros du plugin. Les apparences vides sont celles du plugin ; un seul numéro vaut pour tous les artistes. Pont régie 1.12 ou plus.');
    gf = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, gd);
    gin('macros des artistes', 'macs', 130, 'text').placeholder = '3, 8, 13, 18'; gin('apparences normales', 'apn', 110, 'text').placeholder = 'du plugin'; gin('apparence en cours', 'apa', 90, 'text').placeholder = 'du plugin';
    el('p', { style: 'margin:8px 0 4px' }, gd, 'Noms : écrit le nom des groupes et des morceaux sur les macros de la console (remplace leur nom actuel). Macros des morceaux à toi, ex. 20-34 : elles prennent les noms du groupe en cours et changent avec lui. Pont régie 1.13 ou plus.');
    gf = el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;align-items:center' }, gd);
    var gl1 = el('label', null, gf), glb = el('input', { type: 'checkbox' }, gl1); gl1.appendChild(document.createTextNode(' Envoyer les noms des groupes et morceaux')); glb.checked = GC.lab; glb.onchange = function(){ var c = gmaCfg(); c.lab = glb.checked; lsx('slp-gma', JSON.stringify(c)); GMS = ''; };
    gin('macros des morceaux', 'sgs', 110, 'text').placeholder = '20-34';
    var pb = el('button', { type: 'button', style: 'margin:0 12px 8px 0' }, b, '⬇ Plugin grandMA3 : layout setlist'); pb.title = 'Plugin qui crée dans grandMA3 les macros (SendOSC), leurs apparences et un layout avec l\'écran NDI, aux noms des artistes et des morceaux de la soirée';
    pb.onclick = function(){ var B = null; try { B = window.SC_BUNDLE ? SC_BUNDLE() : null; } catch(e){} if (!B || !B.groups || !B.groups.length){ alert('Ouvre d\'abord la soirée dans la setlist.'); return; } if (!window.GMA3_PLUGIN) return;
      var a = document.createElement('a'); var gc = gmaCfg(); a.href = URL.createObjectURL(GMA3_PLUGIN(B, { osc: gc.osc, macro: gc.mac, appear: gc.app }).zip()); a.download = 'grandma3-setlist-layout.zip'; document.body.appendChild(a); a.click(); setTimeout(function(){ URL.revokeObjectURL(a.href); a.remove(); }, 1000); };
    var zl = el('a', { href: 'https://github.com/Edrig/jack-jack-lighting-plot/releases/tag/pont-regie', target: '_blank', rel: 'noopener', style: 'display:inline-block;margin:0 0 8px' }, b); zl.textContent = '⬇ Télécharger le Pont régie (Mac / Windows)';
    var r1 = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center' }, b), ob = el('button', { type: 'button' }, r1), ms = el('select', null, r1), ma = el('button', { type: 'button' }, r1, 'Activer le MIDI');
    var nr = el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:6px' }, b), nl = el('label', { style: 'display:flex;gap:6px;align-items:center;font:13px var(--fn)' }, nr), nc = el('input', { type: 'checkbox' }, nl); nl.appendChild(document.createTextNode('Écran du concert en NDI')); nc.checked = ndiOn();
    var nn = el('input', { type: 'text', value: ndiName(), maxlength: '60', title: 'Nom de la source NDI', style: 'width:170px' }, nr), nrs = el('select', { title: 'Taille de l\'image NDI' }, nr), nbg = el('select', { title: 'Fond de l\'image NDI' }, nr);
    [['', '1280 × 720'], ['1080', '1920 × 1080']].forEach(function(x){ var op = el('option', { value: x[0] }, nrs, x[1]); if ((lsx('slp-ndi-res') || '') === x[0]) op.selected = true; });
    [['', 'fond noir'], ['alpha', 'fond transparent (incrustation)']].forEach(function(x){ var op = el('option', { value: x[0] }, nbg, x[1]); if ((lsx('slp-ndi-bg') || '') === x[0]) op.selected = true; });
    nc.onchange = function(){ lsx('slp-ndi', nc.checked ? '1' : null); if (nc.checked && !oscOn()){ lsx('slp-osc', '1'); oscConnect(); } ndiCfg(); sd(); };
    nn.onchange = function(){ var v = nn.value.replace(/[^\p{L}\p{N} ._()'-]/gu, '').trim().slice(0, 60); nn.value = v || ndiName(); lsx('slp-ndi-name', v || null); ndiCfg(); sd(); };
    [['slp-ndi-bpm', 'BPM'], ['slp-ndi-notes', 'notes du morceau'], ['slp-ndi-chat', 'consignes du tchat (20 s)']].forEach(function(o){ var l = el('label', { style: 'display:flex;gap:4px;align-items:center;font:12px var(--fn)', title: 'Afficher sur l\'écran NDI (Pont régie 1.10 ou plus)' }, nr), c = el('input', { type: 'checkbox' }, l); l.appendChild(document.createTextNode(o[1])); var dOn = o[0] === 'slp-ndi-bpm'; c.checked = dOn ? lsx(o[0]) !== '0' : lsx(o[0]) === '1'; c.onchange = function(){ lsx(o[0], c.checked ? '1' : dOn ? '0' : null); }; });
    nrs.onchange = function(){ lsx('slp-ndi-res', nrs.value || null); }; nbg.onchange = function(){ lsx('slp-ndi-bg', nbg.value || null); };
    var st = el('div', { 'class': 'slp-log' }, b);
    function fill(){ ms.innerHTML = ''; el('option', { value: '' }, ms, '— pas d\'entrée MIDI —'); midiInputs().forEach(function(i){ var op = el('option', { value: i.name }, ms, i.name); if (i.name === lsx('slp-rmidi')) op.selected = true; }); ma.hidden = !!MIDI.acc; ms.hidden = !MIDI.acc; }
    function sd(){ if (!st.isConnected){ RM.st = null; return; } ob.textContent = oscOn() ? 'Déconnecter le pont' : 'Connecter le pont'; st.textContent = oscTxt() + (RM.mi ? ' · MIDI : ' + RM.mi.name : '') + (RM.last ? '\nDernière commande : ' + RM.last : ''); }
    RM.st = sd; ob.onclick = function(){ if (oscOn()) oscOff(); else { lsx('slp-osc', '1'); oscConnect(); } sd(); };
    ma.onclick = function(){ midiAccess().then(function(){ fill(); sd(); }, function(e){ st.textContent = (e && e.message) || 'MIDI refusé'; }); };
    ms.onchange = function(){ lsx('slp-rmidi', ms.value || null); rmMidi(ms.value); sd(); };
    fill(); sd(); setTimeout(sd, 800); }

  /* ── mode concert ── */
  var C = null;
  function mount(ctx){ unmount(); var a = document.createElement('video'); a.preload = 'auto'; a.playsInline = true; a.setAttribute('playsinline', ''); C = { ctx: ctx, a: a, url: null, has: false, auto: false, tm: null };
    var bar = el('div', { 'class': 'slp-bar' }), rw = el('button', { type: 'button', title: 'Revenir au début du morceau' }, bar, '⏮'), bk = el('button', { type: 'button', title: '−10 s' }, bar, '−10'),
      pl = el('button', { type: 'button', 'class': 'pl', title: 'Lecture / pause (touche P)' }, bar, '▶'), fw = el('button', { type: 'button', title: '+10 s' }, bar, '+10'),
      fb = el('button', { type: 'button', 'class': 'fd', title: 'Fade out puis pause (touche F) — appuyer pendant le fondu : l\'annuler' }, bar, '🔉 Fade'), fs = el('select', { title: 'Durée du fade out' }, bar), st = el('span', null, bar);
    [2, 3, 5, 8, 10, 15].forEach(function(v){ el('option', { value: v }, fs, v + ' s'); }); fs.value = lsx('slp-fade') || '5'; if (!fs.value) fs.value = '5'; fs.onchange = function(){ lsx('slp-fade', fs.value); }; C.fs = fs;
    // vidéo : aperçu dans la barre (toucher = ouvrir l'écran vidéo) et bouton 📺 pour la sortie sur le vidéoprojecteur
    var vbx = el('div', { 'class': 'slp-vid', title: 'Aperçu vidéo · toucher : ouvrir l\'écran vidéo' }, bar); vbx.appendChild(a); vbx.onclick = screenOpen;
    var scb = el('button', { type: 'button', 'class': 'scr', title: 'Écran vidéo : fenêtre à glisser sur le vidéoprojecteur (double-clic dedans = plein écran)' }, bar, '📺'); scb.onclick = screenOpen; C.vbx = vbx; C.scb = scb;
    bar.insertBefore(vbx, bar.firstChild);
    ctx.hd.parentNode.insertBefore(bar, ctx.hd.nextSibling); C.bar = bar; C.st = st; C.pl = pl;
    var wv = el('div', { 'class': 'slp-wv', title: 'Toucher pour aller à ce moment du morceau' }), cv = el('canvas', null, wv); bar.parentNode.insertBefore(wv, bar.nextSibling); C.wv = wv; C.cv = cv; wv.style.display = 'none';
    function seek(ev){ var r0 = wv.getBoundingClientRect(), f0 = Math.max(0, Math.min(1, (ev.clientX - r0.left) / r0.width));
      if (C.lv && LV.ws && LV.ws.readyState === 1 && C.lpk && !(C.has && !a.paused)){ var sec = f0 * (C.lpk.d || (LV.m && LV.m.len) || 0); if (!sec) return;   // Live joue : on déplace Live
        if (!(LV.m && LV.m.play)){ ctx.flash('Lance la lecture dans Live pour te déplacer dans le morceau'); return; } liveSend({ cmd: 'seek', sec: sec }); if (ctx.seek) ctx.seek(sec); ctx.setClock(Date.now() - sec * 1000); C.lpos = sec; C.lpt = Date.now(); return; }
      if (!C.has || !a.duration) return; var r = wv.getBoundingClientRect(); a.currentTime = Math.max(0, Math.min(1, (ev.clientX - r.left) / r.width)) * a.duration; jumped(); sync(); ctx.send(); draw(); }
    wv.addEventListener('pointerdown', function(ev){ ev.preventDefault(); seek(ev); });
    function draw(){ var PKX = C && ((C.has && C.pk) || C.lpk); if (!PKX || !wv.isConnected) return; var W = wv.clientWidth, H = wv.clientHeight, dpr = window.devicePixelRatio || 1; if (cv.width !== W * dpr){ cv.width = W * dpr; cv.height = H * dpr; }
      var g = cv.getContext('2d'); g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H); var P = PKX.p, n = P.length, d = (C.has && a.duration) || PKX.d || 1, s0 = ctx.clock(), pos = Math.min(1, ((C.lv || C.rlv) && C.lfrozen ? C.lpos : C.rlv && !C.lv && s0 ? (Date.now() - s0) / 1000 : C.ext && a.paused && s0 ? (Date.now() - s0) / 1000 : a.currentTime || 0) / d), mid = H / 2;
      for (var x = 0; x < W; x++){ var v = P[Math.min(n - 1, Math.floor(x / W * n))], h = Math.max(1, v * (H / 2 - 4)); g.fillStyle = x / W < pos ? '#E8B84A' : '#555'; g.fillRect(x, mid - h, 1, h * 2); }
      (ctx.ev ? ctx.ev(ctx.sl[ctx.idx()] || []) : []).forEach(function(e){ var ex = Math.min(W - 2, e[0] / d * W); g.fillStyle = ctx.col ? ctx.col(e[1]) : '#E02DB5'; g.fillRect(ex, 0, 2, H); g.beginPath(); g.moveTo(ex - 5, 0); g.lineTo(ex + 7, 0); g.lineTo(ex + 1, 7); g.fill(); });
      if (C.has && C.fo && C.pk){ var fx = C.fo.at / d * W, fx2 = Math.min(W, (C.fo.at + C.fo.d) / d * W); g.fillStyle = 'rgba(0,0,0,.45)'; g.beginPath(); g.moveTo(fx, 0); g.lineTo(fx2, H); g.lineTo(W, H); g.lineTo(W, 0); g.closePath(); g.fill(); g.strokeStyle = '#E8B84A'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(fx, 0); g.lineTo(fx2, H); g.stroke(); g.fillStyle = '#E8B84A'; g.font = '11px monospace'; g.fillText('fade', Math.min(W - 28, fx + 3), 11); }
      g.fillStyle = '#fff'; g.fillRect(Math.round(pos * W), 0, 2, H);
      if (!C.has && (C.lv || C.rlv)){ var tx = mmss(pos * d) + ' / ' + mmss(d); g.font = '600 12px monospace'; var tw = g.measureText(tx).width; g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(W - tw - 10, 2, tw + 8, 16); g.fillStyle = '#fff'; g.fillText(tx, W - tw - 6, 14); } }   // Live / Chataigne : position en cours sur la forme d'onde
    C.draw = draw; C.raf = 0; (function loop(){ if (!C || C.a !== a) return; draw(); C.raf = requestAnimationFrame(loop); })();
    function upd(){ pl.textContent = extOn() ? (livePlaying() ? '⏸' : '▶') : (a.paused ? '▶' : '⏸'); }
    C.upd = upd;
    C.stop = function(){ if (extOn()){ if (livePlaying()) pl.click(); return; } if (C.has && !a.paused){ a.pause(); ctx.send(); upd(); } };   // télécommande : pause
    C.play = function(){ if (extOn()){ if (!livePlaying()) pl.click(); return; } if (C.has && a.paused){ var pr = a.play(); if (pr && pr.catch) pr.catch(function(){}); ctx.send(); upd(); } };   // télécommande : reprise
    // Ableton prioritaire : s'il pilote (transport MIDI ou Link avec un pair), le ▶ / ⏸ le commande au lieu de jouer la piste locale
    // Live aux commandes dès qu'une télécommande est réglée (même avant le premier Play), ou s'il envoie sa synchro, ou via Link
    function extOn(){ return !!(C && ((C.lv && LV.ws && LV.ws.readyState === 1) || (lsx('slp-midi-out') && midiOut()) || (C.xseen && Date.now() - (C.xlast || 0) < 600000) || (C.lk && LK.m && LK.m.n > 0))); }
    C.extOn = extOn;
    // état de Live : ce qu'il renvoie (synchro MIDI ou Link) ; sans retour, la dernière commande envoyée
    function livePlaying(){ if (C.lv && LV.m) return LV.m.play; if (C.lk && LK.m) return LK.m.p; if (C.xseen && Date.now() - (C.xlast || 0) < 600000) return C.xrun; return !!C.rp; }
    pl.onclick = function(){ if (extOn()){ var playing = livePlaying(), ok = false;
        if (C.lv) ok = liveSend({ cmd: playing ? 'stop' : 'continue' });
        if (!ok && C.lk && LK.ws && LK.ws.readyState === 1){ try { LK.ws.send(JSON.stringify({ k: 'cmd', play: !playing })); ok = true; } catch(e){} }
        if (!ok) ok = remote(!playing); if (ok){ C.rp = !playing; upd(); } ctx.flash(ok ? (playing ? '⏹ Stop envoyé à ' + SRC() : '▶ Play envoyé à ' + SRC()) : 'Télécommande non réglée : 🎵 Audio / Ableton ▸ sortie MIDI'); return; }
      if (!C.has) return; gain(); if (C.ac && C.ac.state === 'suspended') C.ac.resume(); if (C.fd && !a.paused){ a.pause(); ctx.send(); return; } if (a.paused){ C.ext = false; if (!ctx.started()) ctx.setClock(Date.now() - a.currentTime * 1000); a.play().then(function(){ sync(); ctx.send(); }, function(){}); } else { a.pause(); ctx.send(); } };
    rw.onclick = function(){ C.el = 0; if (C.fadeStop) C.fadeStop(); C.foDone = false; if (C.lk && ctx.started()) ctx.setClock(Date.now()); a.currentTime = 0; jumped(); sync(); ctx.send(); }; bk.onclick = function(){ a.currentTime = Math.max(0, a.currentTime - 10); jumped(); sync(); ctx.send(); }; fw.onclick = function(){ a.currentTime = Math.min(a.duration || 1e9, a.currentTime + 10); jumped(); sync(); ctx.send(); };
    // saut dans le morceau : les repères déjà passés ne se déclenchent pas tous d'un coup
    function jumped(){ if (ctx.seek) ctx.seek(a.currentTime); if (C.fo && a.currentTime < C.fo.at - 0.2) C.foDone = false; }
    /* fade out : gain Web Audio (iPhone / iPad ignorent audio.volume), sinon volume de l'élément ; fin du fondu = pause */
    function gain(){ if (C.gn !== undefined) return C.gn; C.gn = null; var AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null;
      try { var ac = new AC(), src = ac.createMediaElementSource(a), g = ac.createGain(); src.connect(g); g.connect(ac.destination); C.ac = ac; C.gn = g; } catch(e){} return C.gn; }
    function vol(v){ if (C.gn){ var t = C.ac.currentTime; C.gn.gain.cancelScheduledValues(t); C.gn.gain.setValueAtTime(v, t); } else a.volume = v; }
    function fadeStop(keep){ if (!C.fd) return; clearTimeout(C.fd.tm); clearInterval(C.fd.iv); C.fd = null; fb.classList.remove('on'); fb.textContent = '🔉 Fade'; if (!keep) vol(1); }
    function fade(d, planned){ if (!C.has || a.paused) return; fadeStop(true); var g = C.gn, t0 = Date.now(), v0 = g ? g.gain.value : a.volume;
      if (g){ var t = C.ac.currentTime; g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(v0, t); g.gain.linearRampToValueAtTime(0, t + d); }
      C.fd = { d: d, t0: t0, iv: setInterval(function(){ var f = Math.min(1, (Date.now() - t0) / (d * 1000)); if (!g) a.volume = Math.max(0, v0 * (1 - f)); fb.textContent = '🔉 ' + Math.max(0, Math.ceil(d - f * d)) + ' s'; }, 100),
        tm: setTimeout(function(){ fadeStop(true); a.pause(); vol(1); ctx.send(); if (planned) a.onended(); }, d * 1000) };
      fb.classList.add('on'); ctx.flash('🔉 Fade out ' + d + ' s', true); }
    fb.onclick = function(){ if (C.fd){ fadeStop(); ctx.flash('Fade annulé'); return; } fade(+fs.value || 5); };
    C.foLoad = function(){ C.fo = null; C.foDone = false; var r = ctx.sl[ctx.idx()] || []; if (r[0] && window.SLX) C.fo = foGet(key(SLX.K, SLX.group(), r[0])); };
    a.ontimeupdate = function(){ if (C && C.fo && !C.foDone && !a.paused && !C.fd && a.currentTime >= C.fo.at && a.currentTime < C.fo.at + C.fo.d){ C.foDone = true; fade(Math.max(0.5, C.fo.d - (a.currentTime - C.fo.at)), true); } };
    C.fadeStop = fadeStop; C.gain = gain;
    a.onplay = a.onpause = function(ev){ if (!C) return; if (ev && ev.type === 'pause' && C.fd) fadeStop(); upd(); if (C && C.has && ctx.seek && ctx.started()) ctx.seek(a.currentTime + 0.01); };
    a.onended = function(){ var i = ctx.idx(), r = ctx.sl[i]; if (i < ctx.sl.length - 1){ C.auto = r && r[6] === 'enchaîné'; ctx.go(i + 1); } };
    // Ableton maître (C.ext) : le chrono vient du MIDI, la piste locale ne le pilote que si on la lance ici
    function sync(){ if (!C || !ctx.started()) return; if (C.has && !(C.ext && a.paused)){ ctx.setClock(Date.now() - a.currentTime * 1000); return; } if (C.ext && !C.lk && C.xseen && !C.xrun) ctx.setClock(Date.now() - C.el); }
    C.tm = setInterval(sync, 200);
    C.key = function(ev){ var tg = ev.target; if (tg && (/^(INPUT|TEXTAREA|SELECT)$/.test(tg.tagName) || tg.isContentEditable)) return;   // on écrit (tchat, nom…) : la touche P reste une lettre
      if ((ev.key === 'p' || ev.key === 'P') && !ev.ctrlKey && !ev.metaKey){ ev.preventDefault(); pl.click(); }
      else if ((ev.key === 'f' || ev.key === 'F') && !ev.ctrlKey && !ev.metaKey && C.has){ ev.preventDefault(); fb.click(); } }; document.addEventListener('keydown', C.key, true);
    // Ableton : la page suit les scènes
    /* transport MIDI d'Ableton (Préférences ▸ Link, Tempo & MIDI ▸ sortie « Sync ») : Start = 0:00, Continue = reprise,
       Stop = pause, Song Position = saut ; le chrono tourne en temps réel entre deux messages */
    C.xrun = false;
    MIDI.h = function(m){ if (!C) return; C.ext = true; var now = Date.now();
      if (m.song != null){ if (m.song < ctx.sl.length){ ctx.go(m.song); ctx.flash('🎛 ' + (ctx.sl[m.song][0] || 'morceau ' + (m.song + 1)), true); if (C.xrun) ctx.setClock(now); } return; }
      C.xseen = true; C.xlast = now;
      if (m.spp != null){ var r = ctx.sl[ctx.idx()] || [], bpm = CK.bpm || +r[4] || 120; C.el = m.spp / 4 * 60000 / bpm; if (ctx.seek) ctx.seek(C.el / 1000); if (ctx.started()) ctx.setClock(now - C.el); return; }
      if ((m.start || m.cont) && !C.a.paused) C.a.pause();   // Ableton prioritaire
      if (m.start || m.cont) C.rp = true; if (m.stop) C.rp = false;
      if (m.start || m.cont){ if (m.start){ C.el = 0; if (ctx.seek) ctx.seek(0); } C.xrun = true; ctx.setClock(now - C.el); ctx.send(); return; }
      if (m.stop){ if (C.xrun && ctx.started()) C.el = now - ctx.clock(); C.xrun = false; ctx.flash('⏸ Ableton : arrêt'); ctx.send(); } if (C.upd) C.upd(); };
    midiAuto().then(function(ok){ if (C) C.midi = ok; show(); });
    // Ableton Link : start / stop / pause, chrono avancé au rythme des temps de Link
    C.el = 0; C.lp = null; C.lb = 0;
    C.lkShow = function(){ var t = Date.now(); if (!C || t - (C.lst || 0) < 400) return; C.lst = t; show(); }; if (!LK.st || !document.querySelector('.slp-box')) LK.st = C.lkShow;
    LK.h = function(m){ if (!C) return; C.lk = true; C.ext = true;
      if (C.lp == null){ C.lp = m.p; C.lb = m.b; }
      if (m.p && !C.lp && !a.paused) a.pause();   // Ableton prioritaire
      if (m.p && !C.lp){ if (lsx('slp-link-start') === 'zero') { C.el = 0; ctx.seek && ctx.seek(0); } ctx.setClock(Date.now() - C.el); ctx.send(); }
      else if (m.p && C.lp){ var db = m.b - C.lb; if (db > 0 && db < 8) C.el += db * 60000 / m.t; }
      else if (!m.p && C.lp){ ctx.flash('⏸ Ableton : arrêt'); ctx.send(); }
      if (C.lp !== m.p && C.upd) C.upd(); C.lp = m.p; C.lb = m.b; if (ctx.started() && !(C.has && !a.paused)) ctx.setClock(Date.now() - C.el); };
    if (linkOn()){ C.lk = true; linkConnect(); }
    // Ableton Live en direct : numéro d'après le nom du clip / de la piste, chrono = position du clip, forme d'onde envoyée par Live
    C.lvShow = function(){ var t = Date.now(); if (!C || t - (C.lvst || 0) < 400) return; C.lvst = t; show(); }; if (!LV.st || !document.querySelector('.slp-box')) LV.st = C.lvShow;
    LV.h = function(m){ if (!C) return; var now = Date.now(); C.lv = true; C.ext = true; if (m.play && !a.paused) a.pause();
      var nm = nrm(m.clip + ' ' + m.track);
      if (m.clip && nm !== C.lname){ C.lname = nm; var best = -1, bl = 0; ctx.sl.forEach(function(r, i){ var t = nrm(r[0]); if (t && nm.indexOf(t) >= 0 && t.length > bl){ best = i; bl = t.length; } });
        if (best >= 0 && best !== ctx.idx()){ ctx.go(best); ctx.flash('🎚 ' + (ctx.sl[best][0] || ''), true); } }
      if (m.pos != null && m.play){ if (C.lpos == null || Math.abs(m.pos - (C.lpos + (now - (C.lpt || now)) / 1000)) > 1.5){ if (ctx.seek) ctx.seek(m.pos); } C.lpos = m.pos; C.lpt = now; var s0n = now - m.pos * 1000, s0c = ctx.clock(); if (!ctx.started() || !s0c || Math.abs(s0n - s0c) > 80) ctx.setClock(s0n); }
      else if (!m.play && C.lpos != null && ctx.started()){ ctx.setClock(now - C.lpos * 1000); C.lpt = now; }
      C.lfrozen = !m.play && C.lpos != null;
      C.lpk = m.path ? LV.pk[m.path] || null : null;
      var jump = m.pos != null && C.lbpos != null && Math.abs(m.pos - (C.lbpos + (m.play ? (now - C.lbt) / 1000 : 0))) > 2;
      if (C.lplay !== m.play){ C.lplay = m.play; if (C.upd) C.upd(); if (ctx.seek && C.lpos != null) ctx.seek(C.lpos + 0.01); lvCast(m, now); } else if (jump || (m.clip || m.track) !== C.lbclip) lvCast(m, now); };
    // état de Live envoyé aux autres appareils synchronisés : lecture / pause, position, clip, forme d'onde (une fois par fichier)
    C.lvPk = function(path){ if (LV.m && LV.m.path === path) lvCast(LV.m, Date.now()); };   // forme d'onde arrivée de Live : on la passe aux autres
    C.lvHello = function(){ if (LV.m){ C.lbsent = {}; lvCast(LV.m, Date.now()); } };   // un appareil vient de rejoindre le salon
    function lvCast(m, now){ if (!ctx.send) return; C.lbpos = C.lpos; C.lbt = now; C.lbclip = m.clip || m.track; var ph = m.path ? hsh(m.path) : '';
      ctx.send({ lv: { play: !!m.play, pos: Math.round((C.lpos || 0) * 10) / 10, clip: String(m.clip || m.track || '').slice(0, 60), ph: ph } });
      var pk = m.path && LV.pk[m.path]; if (pk && ph && ctx.sendRaw && !(C.lbsent || {})[ph]){ (C.lbsent = C.lbsent || {})[ph] = 1; ctx.sendRaw({ k: 'lvpk', ph: ph, du: pk.d || 0, q: pkPack(pk.p) }); } }
    C.chOnGo = function(){ if (C) C.chWant = chFor((ctx.sl[ctx.idx()] || [])[0]); };
    if (liveOn()){ C.lv = true; liveConnect(); }
    onGo(ctx.idx(), true); }
  function show(){ if (!C) return; if (C.vbx){ C.vbx.classList.toggle('on', !!(C.has && C.vid)); } if (C.scb) C.scb.dataset.v = C.has && C.vid ? '1' : ''; C.bar.style.display = C.has || C.midi || C.lk || C.lv || C.rlv ? '' : 'none'; C.wv.style.display = (C.has && C.pk) || C.lpk ? '' : 'none'; Array.prototype.forEach.call(C.bar.querySelectorAll('button'), function(b, k){ if (b.classList.contains('scr')){ b.style.display = b.dataset.v ? '' : 'none'; return; } b.style.display = C.has || ((C.lk || C.midi) && (k === 0 || k === 2)) || (C.lv && k === 2) ? '' : 'none'; }); C.fs.style.display = C.has ? '' : 'none'; if (C.upd) C.upd();
    C.st.innerHTML = ''; if (C.has) el('span', null, C.st, (C.vid ? '🎬 ' : '🎵 ') + C.name); if (C.midi) el('span', { 'class': 'm' }, C.st, (C.has ? ' · ' : '') + '🎛 Ableton : ' + lsx('slp-midi') + (CK.bpm ? ' · ' + CK.bpm.toFixed(1) + ' BPM' : '')); if (C.lk) el('span', { 'class': 'm' }, C.st, ' · 🔗 Link ' + linkTxt()); if (C.lv) el('span', { 'class': 'm' }, C.st, (chOn() ? ' · 🌰 Chataigne ' : ' · 🎚 Live ') + liveTxt()); if (C.rlv && !C.lv) el('span', { 'class': 'm' }, C.st, (C.has ? ' · ' : '') + '🎚 Live (autre appareil) ' + (C.rlv.play ? '▶ ' : '⏸ ') + C.rlv.clip); }
  function onGo(i, force){ if (C && chOn()) C.chWant = chFor((C.ctx.sl[i] || [])[0]); if (!C || (C.i === i && !force)) return; C.i = i; C.el = 0; var a = C.a, ctx = C.ctx, r = ctx.sl[i] || [], auto = C.auto; C.auto = false; if (C.fadeStop) C.fadeStop(); a.pause(); if (C.foLoad) C.foLoad(); if (C.url){ URL.revokeObjectURL(C.url); C.url = null; } C.has = false; C.vid = false; C.name = ''; C.pk = null; show(); screenFeed();
    if (!r[0] || !window.SLX) return; var want = i;
    get(key(SLX.K, SLX.group(), r[0])).then(function(v){ if (!C || ctx.idx() !== want || !v) return; C.url = URL.createObjectURL(v.blob); a.src = C.url; a.currentTime = 0; C.has = true; C.vid = isVid(v); C.name = v.name; show(); screenFeed(); var kk = key(SLX.K, SLX.group(), r[0]) + '|' + v.at; peaks(kk, v.blob).then(function(pk){ if (C && ctx.idx() === want){ C.pk = pk; show(); } }, function(){});
      if (auto && !(C.extOn && C.extOn())){ a.play().then(function(){ ctx.setClock(Date.now() - a.currentTime * 1000); ctx.send(); }, function(){}); } }); }
  /* écran vidéo : fenêtre à part (même site) qui reçoit l'image du lecteur, sans le son (le son reste sur la page).
     On la glisse sur le vidéoprojecteur ; double-clic = plein écran. Elle reste ouverte d'un morceau à l'autre (noir si le morceau n'a pas de vidéo). */
  var VW = null;
  function screenOpen(){ if (!C) return; var w = VW && !VW.closed ? VW : window.open('', 'slp-video', 'popup=yes,width=960,height=540');
    if (!w){ C.ctx.flash('Fenêtre bloquée par le navigateur : autorise les pop-ups pour ce site'); return; } VW = w; var d = w.document;
    if (!d.getElementById('v')){ d.title = 'Écran vidéo'; d.body.style.cssText = 'margin:0;background:#000;overflow:hidden';
      var v = d.createElement('video'); v.id = 'v'; v.muted = true; v.autoplay = true; v.playsInline = true; v.style.cssText = 'width:100vw;height:100vh;object-fit:contain;background:#000;display:block'; d.body.appendChild(v);
      var h = d.createElement('div'); h.textContent = 'Double-clic : plein écran · glisse cette fenêtre sur l\'écran du vidéoprojecteur'; h.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);font:14px sans-serif;color:#fff;background:rgba(0,0,0,.6);padding:6px 12px;border-radius:6px'; d.body.appendChild(h); setTimeout(function(){ h.remove(); }, 6000);
      d.addEventListener('dblclick', function(){ if (d.fullscreenElement) d.exitFullscreen(); else d.documentElement.requestFullscreen().catch(function(){}); });
      d.addEventListener('mousemove', function(){ d.body.style.cursor = ''; clearTimeout(w.__ct); w.__ct = setTimeout(function(){ d.body.style.cursor = 'none'; }, 2000); }); }
    screenFeed(); try { w.focus(); } catch(e){} }
  function screenFeed(){ var w = VW; if (!w || w.closed) return; var v = w.document.getElementById('v'); if (!v) return;
    if (!C || !C.has || !C.vid){ v.srcObject = null; return; } var a = C.a, cs = a.captureStream || a.mozCaptureStream;
    if (!cs){ if (C.ctx) C.ctx.flash('Écran vidéo : navigateur non compatible (Chrome ou Edge)'); return; }
    try { v.srcObject = cs.call(a); var p = v.play(); if (p && p.catch) p.catch(function(){}); } catch(e){} }
  function unmount(){ if (!C) return; C.vid = false; screenFeed(); cancelAnimationFrame(C.raf); if (C.wv) C.wv.remove(); clearInterval(C.tm); if (C.fadeStop) C.fadeStop(true); C.a.pause(); if (C.ac) try { C.ac.close(); } catch(e){} if (C.url) URL.revokeObjectURL(C.url); document.removeEventListener('keydown', C.key, true); if (C.bar) C.bar.remove(); MIDI.h = null; LK.h = null; LV.h = null; C = null; }

  // setlist : site gardé hors ligne aussi depuis cette page, et état du réseau visible en permanence
  try { if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register(location.pathname.replace(/[^\/]*$/, '') + 'sw.js').catch(function(){}); } catch(e){}
  function netPill(){ var n = document.getElementById('slp-net'); if (!n){ n = el('div', { id: 'slp-net', role: 'status' }, document.body); }
    var off = !navigator.onLine; n.hidden = !off; n.textContent = off ? '● Hors ligne : setlist, pistes et chrono marchent, la synchro entre appareils reprendra avec le réseau' : ''; }
  css.textContent += '#slp-net{position:fixed;left:50%;transform:translateX(-50%);bottom:8px;z-index:400;background:#C62828;color:#fff;font:600 12px var(--fn,monospace);padding:6px 12px;border-radius:14px;box-shadow:0 2px 8px rgba(0,0,0,.4)}';
  window.addEventListener('online', netPill); window.addEventListener('offline', netPill); document.addEventListener('DOMContentLoaded', netPill);
  /* ── démo (lien « ?visite ») : pistes de synthèse pour montrer la lecture et la forme d'onde sans vrais fichiers ── */
  function synthWav(sec, bpm, seed){ var SR = 8000, n = Math.round(sec * SR), b = new Uint8Array(44 + n), dv = new DataView(b.buffer);
    var w = function(o, t){ for (var i = 0; i < t.length; i++) b[o + i] = t.charCodeAt(i); };
    w(0, 'RIFF'); dv.setUint32(4, 36 + n, true); w(8, 'WAVEfmt '); dv.setUint32(16, 16, true); dv.setUint16(20, 1, true); dv.setUint16(22, 1, true); dv.setUint32(24, SR, true); dv.setUint32(28, SR, true); dv.setUint16(32, 1, true); dv.setUint16(34, 8, true); w(36, 'data'); dv.setUint32(40, n, true);
    var beat = 60 / (bpm || 110), notes = [55, 65.4, 73.4, 49], r = seed * 9301 % 233280;
    for (var i = 0; i < n; i++){ var t = i / SR, p = t / sec, bt = t % beat, bar = Math.floor(t / (beat * 4));
      // forme du morceau : intro douce, montée, refrains forts, pont calme, final
      var sect = p < .12 ? .25 : p < .35 ? .55 : p < .5 ? 1 : p < .62 ? .35 : p < .9 ? 1 : .5 * (1 - (p - .9) / .1);
      var kick = Math.sin(2 * Math.PI * 52 * bt) * Math.exp(-bt * 18) * (sect > .3 ? 1 : 0);
      var bass = Math.sin(2 * Math.PI * notes[(bar + seed) % 4] * t) * .35;
      r = (r * 9301 + 49297) % 233280; var hat = ((bt % (beat / 2)) < .03 ? (r / 233280 - .5) * .5 : 0) * (sect > .5 ? 1 : 0);
      var v = (kick * .8 + bass + hat) * sect * .9; b[44 + i] = Math.max(0, Math.min(255, Math.round(128 + v * 110))); }
    return new Blob([b], { type: 'audio/wav' }); }
  function secOf(d){ var m = /^(\d+):(\d\d)$/.exec(d || ''); return m ? +m[1] * 60 + +m[2] : 0; }
  // remplit les morceaux du groupe en cours qui n'ont pas de fichier (démo seulement)
  function demoFill(){ var X = window.SLX; if (!X || !window.DEMO) return Promise.resolve(0); var grp = X.group(), K = X.K, n = 0;
    return X.songs().filter(function(r){ return r[0]; }).reduce(function(pr, r, i){ return pr.then(function(){ var k = key(K, grp, r[0]);
      return get(k).then(function(v){ if (v) return; var sec = secOf(r[1]) || 200, f = synthWav(Math.min(sec, 330), +r[4] || 110, i + 1); try { f = new File([f], 'demo-' + (i + 1) + '.wav', { type: 'audio/wav' }); } catch(e){ f.name = 'demo-' + (i + 1) + '.wav'; }
        n++; return put(k, f); }); }); }, Promise.resolve()).then(function(){ return n; }); }
  function hsh(t){ var h = 5381; for (var i = 0; i < t.length; i++) h = ((h << 5) + h + t.charCodeAt(i)) | 0; return (h >>> 0).toString(36); }
  function pkPack(p){ var n = 300, b = ''; for (var i = 0; i < n; i++){ var v = p[Math.floor(i * p.length / n)] || 0; b += String.fromCharCode(Math.max(0, Math.min(255, Math.round(v * 255)))); } return btoa(b); }
  function pkUnpack(q){ try { var b = atob(String(q || '')), o = []; for (var i = 0; i < b.length && i < 600; i++) o.push(b.charCodeAt(i) / 255); return o; } catch(e){ return null; } }
  var RPK = {};
  // reçu d'un autre appareil qui a Live : on affiche la même chose (piste, lecture / pause, forme d'onde), sans piloter Live d'ici
  function remotePk(m){ var p = pkUnpack(m.q); if (!p || !/^[a-z0-9]{1,13}$/.test(m.ph || '')) return; RPK[m.ph] = { p: p, d: +m.du || 0 }; if (C && C.rlv && C.rlv.ph === m.ph){ C.lpk = RPK[m.ph]; show(); } }
  function remote(lv){ if (!C || C.lv) return; if (!lv){ if (C.rlv){ C.rlv = null; C.lpk = null; C.lfrozen = false; show(); } return; }
    C.rlv = { play: !!lv.play, pos: +lv.pos || 0, clip: String(lv.clip || (C.rlv && C.rlv.clip) || '').slice(0, 60), ph: String(lv.ph || (C.rlv && C.rlv.ph) || '').slice(0, 13) }; C.lpos = C.rlv.pos; C.lfrozen = !C.rlv.play; C.lpk = RPK[C.rlv.ph] || null; show(); }
  // fades programmés d'un groupe, pour la synchro entre appareils : { titre: { at, d } }
  function foAll(K, grp, sl){ var o = {}; (sl || []).forEach(function(r){ var v = r[0] && foGet(key(K, grp, r[0])); if (v) o[r[0]] = v; }); return o; }
  function foPut(K, grp, sl, m){ (sl || []).forEach(function(r){ if (!r[0]) return; var v = m[r[0]]; foSet(key(K, grp, r[0]), v && v.at >= 0 && v.d > 0 ? { at: +v.at, d: +v.d } : null); }); if (C && C.foLoad) C.foLoad(); }
  // passage du concert dans la fenêtre widget : où en est la piste, puis reprise au même endroit
  function audioState(){ return C && C.a ? { has: !!C.has, t: C.a.currentTime || 0, play: !!(C.has && !C.a.paused), lv: !!(liveOn() && LV.ws && LV.ws.readyState === 1 && LV.m && LV.m.play) } : null; }
  function resume(t, play){ var n = 0; (function w(){ if (!C || n++ > 60) return; if (!C.has || !(C.a.readyState >= 1)){ setTimeout(w, 100); return; }
      try { C.a.currentTime = Math.max(0, +t || 0); } catch(e){} if (play){ var pr = C.a.play(); if (pr && pr.catch) pr.catch(function(){ if (C && C.ctx && C.ctx.flash) C.ctx.flash('▶ Touchez lecture pour reprendre la piste'); }); } })(); }
  window.SLP = { ndiLive: function(){ return ndiOn() && !!RM.ws && RM.ws.readyState === 1 && !!RM.ndi; }, rmidi: function(d){ rmMidiMsg({ data: d }); }, stop: function(){ if (C && C.stop) C.stop(); }, play: function(){ if (C && C.play) C.play(); }, cue: cue, audioState: audioState, resume: resume, foAll: foAll, foPut: foPut, foReload: function(){ if (C && C.foLoad) C.foLoad(); }, demoFill: demoFill, remote: remote, hello: function(){ if (C && C.lv && C.lvHello) setTimeout(C.lvHello, 300); }, remotePk: remotePk, mount: mount, onGo: onGo, unmount: unmount, panel: panel, midi: function(m){ if (MIDI.h) MIDI.h(m); } };   // midi : même chemin qu'un message reçu (essais sans Ableton)
  document.addEventListener('DOMContentLoaded', function(){ var d = document.getElementById('d-play'); if (!d) return;
    var b = el('button', { type: 'button', id: 'd-audio', title: 'Pistes audio ou vidéo (lecture en mode concert), synchro Ableton Live et Chataigne' }); b.textContent = '🎵 Audio / Ableton / Chataigne'; b.onclick = panel; d.parentNode.insertBefore(b, d); });
})();
