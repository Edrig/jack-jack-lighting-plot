/* Accès régie : sans mot de passe régie, on ne voit que le plan de feu de base et le patch
   (groupings + ID). La classe « visitor » est posée dans le <head> de chaque page ;
   ici : la fenêtre de connexion, le bouton 🔑 / 🔒 et le blocage des pages son / setlist.
   Le site est public : c'est un affichage réservé, pas une protection des fichiers.
   Les soirées, elles, restent chiffrées par leur mot de passe. */
(function(){
  var ROOT = (document.currentScript && document.currentScript.src || '').replace(/[^\/]*$/, '');
  var H = document.documentElement;
  function unb(s){ var b = atob(s), u = new Uint8Array(b.length); for (var i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; }
  // salle de la page : un compte « Toï Toï seulement » n'ouvre que les pages du Toï Toï
  var TT = /\/toitoi\//.test(location.pathname) || (/setlist\.html$/.test(location.pathname) && /[?&]k=ttz/.test(location.search));
  function one(f, pw){ return crypto.subtle.importKey('raw', new TextEncoder().encode(pw), 'PBKDF2', false, ['deriveKey']).then(function(k){
        return crypto.subtle.deriveKey({ name: 'PBKDF2', salt: unb(f.salt), iterations: f.it || 250000, hash: 'SHA-256' }, k, { name: 'AES-GCM', length: 256 }, false, ['decrypt']); })
      .then(function(k){ return crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb(f.iv) }, k, unb(f.data)); }); }
  // renvoie 'all' (accès complet), 'tt' (Toï Toï seulement) ou false
  function check(pw){
    return fetch(ROOT + 'regie.json', { cache: 'no-cache' }).then(function(r){ return r.json(); }).then(function(f){
      return one(f, pw).then(function(){ return 'all'; }, function(){
        return (f.users || []).reduce(function(pr, u){ return pr.then(function(got){ return got || one(u, pw).then(function(){ return u.scope === 'tt' ? 'tt' : false; }, function(){ return false; }); }); }, Promise.resolve(false)); }); })
      .catch(function(){ return false; });
  }
  function grant(scope){ try { localStorage.setItem('regie-ok', scope === 'tt' ? 'tt' : '1'); } catch(e){} H.classList.remove('visitor'); window.VISITOR = false; }
  window.REGIE_GRANT = function(){ var cur = null; try { cur = localStorage.getItem('regie-ok'); } catch(e){} grant(TT && cur !== '1' ? 'tt' : 'all'); };   // mot de passe d'une soirée : accès régie à la salle de cette page
  window.VISITOR = H.classList.contains('visitor');
  function ask(msg, onCancel){
    if (document.getElementById('rg-ov')) return;
    var o = document.createElement('div'); o.id = 'rg-ov';
    o.innerHTML = '<div class="rg-box"><b>🔑 Accès régie</b><p>' + (msg || 'Plan complet, soirées, implantation, consignes, feuille de route, son.') + '</p>' +
      '<input type="password" placeholder="mot de passe régie" autocomplete="current-password"><p class="rg-err"></p>' +
      '<div class="rg-row"><button type="button" class="rg-go">Entrer</button><button type="button" class="rg-no">Annuler</button></div>' +
      (window.ACCT ? '<p class="rg-acct"><a href="#">👤 Se connecter avec mon compte (identifiant + code PIN)</a></p>' : '') + '</div>';
    document.body.appendChild(o);
    var i = o.querySelector('input'), err = o.querySelector('.rg-err'), go = o.querySelector('.rg-go');
    function tryIt(){ if (!i.value) return; go.disabled = true; go.textContent = '…';
      check(i.value).then(function(ok){ if (ok === 'all' || (ok === 'tt' && TT)){ grant(ok); location.reload(); return; } go.disabled = false; go.textContent = 'Entrer';
        if (ok === 'tt'){ err.innerHTML = 'Ce mot de passe ouvre seulement le Toï Toï. <a href="' + ROOT + 'toitoi/">Aller au Toï Toï</a>'; try { localStorage.setItem('regie-ok', 'tt'); } catch(e){} return; }
        err.textContent = 'Mot de passe incorrect.'; i.select(); }); }
    go.onclick = tryIt; i.onkeydown = function(e){ if (e.key === 'Enter') tryIt(); if (e.key === 'Escape') o.querySelector('.rg-no').click(); };
    o.querySelector('.rg-no').onclick = function(){ o.remove(); if (onCancel) onCancel(); };
    var ac = o.querySelector('.rg-acct a'); if (ac) ac.onclick = function(e){ e.preventDefault(); o.remove(); window.ACCT.login(); };
    setTimeout(function(){ i.focus(); }, 30);
  }
  window.REGIE_ASK = ask;
  var css = document.createElement('style');
  css.textContent = '#rg-ov{position:fixed;inset:0;z-index:9600;background:rgba(20,10,30,.5);display:flex;align-items:center;justify-content:center}' +
    '.rg-box{background:var(--paper,#F5EFE2);color:var(--ink,#1C1408);border:1.5px solid #1C1A2B;border-radius:10px;padding:18px;width:min(380px,92vw);font:14px/1.45 system-ui,sans-serif;box-shadow:0 10px 30px rgba(0,0,0,.35)}' +
    '.rg-box b{font-size:16px}.rg-box p{margin:6px 0 10px}.rg-box input{width:100%;box-sizing:border-box;font:15px system-ui;padding:9px;border:1px solid #999;border-radius:6px}' +
    '.rg-err{color:#C62828;min-height:1em;margin:6px 0!important}.rg-row{display:flex;gap:8px}.rg-row button{flex:1;font:14px system-ui;padding:9px;border-radius:6px;border:1px solid #1C1A2B;background:#fff;cursor:pointer}' +
    '.rg-row .rg-go{background:#1C1A2B;color:#F3D77A}' +
    '.rg-btn{margin-left:6px}.rg-acct{margin:12px 0 0!important;font-size:13px}.rg-acct a{color:inherit}';
  document.head.appendChild(css);
  document.addEventListener('DOMContentLoaded', function(){
    var demo = false; try { demo = sessionStorage.getItem('demo-mode') === '1'; } catch(e){}
    if (!demo){
      var tb = document.getElementById('themeBtn'), b = document.createElement('button'); b.type = 'button'; b.className = 'theme-btn rg-btn';
      if (window.VISITOR){ b.textContent = '🔑 Régie'; if (!TT && localStorage.getItem('regie-ok') === 'tt') b.title = 'Ton accès régie ne couvre que le Toï Toï'; b.title = 'Accès régie : soirées, implantation, consignes, son'; b.onclick = function(){ ask(); }; }
      else { b.textContent = '🔒'; b.title = 'Quitter le mode régie sur cet appareil (retour au plan de base et au patch)';
        b.onclick = function(){ if (!confirm('Quitter le mode régie sur cet appareil ?\nTes données restent enregistrées ; le mot de passe régie sera redemandé.')) return; try { localStorage.removeItem('regie-ok'); if (window.KC) KC.lock(); } catch(e){} var me = null; try { me = JSON.parse(localStorage.getItem('fbx-me') || 'null'); } catch(e){} if (me && me.acct && window.ACCT){ ACCT.logout(); return; } location.reload(); }; }
      if (tb && tb.parentNode) tb.parentNode.insertBefore(b, tb.nextSibling); else { var hd = document.querySelector('header'); if (hd) hd.appendChild(b); }
    }
    // pages réservées à la régie : son et éditeur de setlist
    if (window.VISITOR && (window.PAGE_MODE === 'son' || /setlist\.html$/.test(location.pathname)))
      ask('Cette page est réservée à la régie.', function(){ location.href = window.PAGE_MODE === 'son' ? 'index.html' : 'index.html'; });
  });
})();
