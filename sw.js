/* Service worker : plans consultables hors ligne (Jack Jack + Toï Toï) */
var V = 'plans-v267';
var CORE = ['./', 'index.html', 'tour.js', 'extras.js', 'ui.js', 'vues.js', 'outils.js', 'feuilles.js', 'ui.css', 'player.js', 'gma3plug.js', 'ecoute.js', 'route.html', 'son.js', 'ocr.js', 'fiche.js', 'qr.js', 'consignes.js', 'demo.js', 'regie.js', 'config.js', 'regie.json', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
            'toitoi/', 'toitoi/index.html', 'toitoi/son.html', 'toitoi/groupe.html', 'setlist.html','groupe.html', 'toitoi/manifest.webmanifest'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(V).then(function(c){ return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); })).then(function(){
    // scripts versionnés appelés par les pages (extras.js?v=…) : en cache tout de suite, pour un rechargement instantané
    return Promise.all(['index.html', 'toitoi/index.html', 'toitoi/son.html', 'setlist.html', 'groupe.html', 'toitoi/groupe.html'].map(function(pg){
      return c.match(pg).then(function(m){ return m ? m.text() : ''; }).then(function(t){ var base = new URL(pg, self.registration.scope), re = /src="([^"]+\?v=\d+)"/g, x, l = [];
        while ((x = re.exec(t))) l.push(new URL(x[1], base).href); return Promise.all(l.map(function(u){ return c.add(u).catch(function(){}); })); }); })); }); })
    .then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
// Stratégie de chargement :
//  · scripts versionnés (?v=…), pdf.js, GDTF, icônes : cache d'abord (le ?v change à chaque mise en ligne) ;
//  · pages et autres fichiers : réseau d'abord, mais si le réseau traîne plus de 2,5 s on sert la copie en cache
//    (la copie est mise à jour en arrière-plan dès que le réseau répond) ;
//  · polices Google : cache d'abord.
function put(r, res){ if (res && res.ok){ var cp = res.clone(); caches.open(V).then(function(c){ c.put(r, cp); }); } return res; }
function cacheFirst(r){ return caches.match(r).then(function(m){ return m || fetch(r).then(function(res){ return put(r, res); }); }); }
function netFirst(r, url){
  var net = fetch(r, { cache: 'no-cache' }).then(function(res){ return put(r, res); });
  var old = function(){ return caches.match(r, { ignoreSearch: true }).then(function(m){ return m || (r.mode === 'navigate' ? caches.match(url.pathname.replace(/[^\/]*$/, '') + 'index.html') : undefined); }); };
  var slow = new Promise(function(ok){ setTimeout(function(){ old().then(function(m){ if (m) ok(m); }); }, 2500); });
  return Promise.race([net.catch(function(){ return old().then(function(m){ if (m) return m; throw new Error('offline'); }); }), slow]);
}
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  var url = new URL(r.url);
  if (url.origin === location.origin){
    if (/[?&]v=\d/.test(url.search) || /\/(vendor|mvr)\/|\.(png|svg|gdtf|woff2?)$/i.test(url.pathname)) e.respondWith(cacheFirst(r));
    else e.respondWith(netFirst(r, url));
    return;
  }
  if (/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) e.respondWith(cacheFirst(r));
});
