/* Mode démo (lien « ?visite ») : toutes les données vont dans un bac à sable
   (clés « demo: » du stockage local), les données réelles ne sont jamais touchées. */
(function(){
  var P = 'demo:', ss, real; try { ss = window.sessionStorage; real = window.localStorage; } catch(e){ return; }
  var enter = /[?&]visite\b/.test(location.search);
  function keys(){ var a = []; for (var i = 0; i < real.length; i++){ var k = real.key(i); if (k && k.indexOf(P) === 0) a.push(k.slice(P.length)); } return a; }
  if (enter){ keys().forEach(function(k){ real.removeItem(P + k); }); ss.setItem('demo-mode', '1'); ss.setItem('demo-tour', /setlist\.html/.test(location.pathname) ? 'sl' : /son\.html/.test(location.pathname) ? 'son' : 'lum'); }
  if (ss.getItem('demo-mode') !== '1') return;
  var fake = { getItem: function(k){ return real.getItem(P + k); }, setItem: function(k, v){ real.setItem(P + k, String(v)); }, removeItem: function(k){ real.removeItem(P + k); },
    clear: function(){ keys().forEach(function(k){ real.removeItem(P + k); }); }, key: function(i){ return keys()[i] || null; } };
  Object.defineProperty(fake, 'length', { get: function(){ return keys().length; } });
  try { Object.defineProperty(window, 'localStorage', { value: fake, configurable: true }); } catch(e){ return; }
  window.DEMO = true;
  var base = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  if (enter){
    try { var x = new XMLHttpRequest(); x.open('GET', base + 'demos/toitoi-visite.json', false); x.send(); if (x.status === 200){ var o = JSON.parse(x.responseText); Object.keys(o).forEach(function(k){ fake.setItem(k, o[k]); }); } } catch(e){}
    history.replaceState(null, '', location.pathname + location.search.replace(/[?&]visite\b/, '').replace(/^&/, '?') + location.hash);
  }
  // pistes audio de synthèse créées par la démo (fichiers « demo-N.wav » dans la base audio de la setlist)
  function audioClear(){ return new Promise(function(ok){ try { var r = indexedDB.open('setlist-audio', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('t'); };
    r.onsuccess = function(){ try { var t = r.result.transaction('t', 'readwrite'), c = t.objectStore('t').openCursor(); c.onsuccess = function(){ var x = c.result; if (!x) return; if (x.value && /^demo-\d+\.wav$/.test(x.value.name || '')) x.delete(); x.continue(); }; t.oncomplete = t.onerror = function(){ ok(); }; } catch(e){ ok(); } };
    r.onerror = function(){ ok(); }; } catch(e){ ok(); } }); }
  window.DEMO_QUIT = function(){ fake.clear(); audioClear().then(function(){ ss.removeItem('demo-mode'); ss.removeItem('demo-tour'); location.href = base + 'toitoi/index.html'; }); };
  document.addEventListener('DOMContentLoaded', function(){
    var b = document.createElement('div'); b.id = 'demoPill';
    b.style.cssText = 'position:fixed;left:12px;bottom:12px;z-index:8999;display:flex;gap:6px;align-items:center;background:#1C1A2B;color:#F3D77A;border:1px solid #C9A227;border-radius:18px;padding:5px 6px 5px 12px;font:600 12px/1 system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,.3)';
    b.innerHTML = '🎓 Démo<span style="font-weight:400;color:#cfc8f0">· tes données ne sont pas touchées</span>';
    var q = document.createElement('button'); q.type = 'button'; q.textContent = 'Quitter'; q.style.cssText = 'font:12px system-ui;border:1px solid #5D597F;background:#2A2740;color:#EDE9FF;border-radius:12px;padding:4px 9px;cursor:pointer';
    var st = document.createElement('style'); st.textContent = 'body:has(#sc) #demoPill{display:none}'; document.head.appendChild(st);
    q.onclick = window.DEMO_QUIT; b.appendChild(q); document.body.appendChild(b);
    if (matchMedia('(max-width:560px)').matches) b.querySelector('span').remove();
  });
})();
