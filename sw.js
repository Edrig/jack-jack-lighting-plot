/* Service worker : plans consultables hors ligne (Jack Jack + Toï Toï) */
var V = 'plans-v34';
var CORE = ['./', 'index.html', 'tour.js', 'extras.js', 'son.js', 'qr.js', 'consignes.js', 'demo.js', 'favicon.svg', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png',
            'toitoi/', 'toitoi/index.html', 'toitoi/son.html', 'toitoi/groupe.html', 'setlist.html','groupe.html', 'toitoi/manifest.webmanifest'];
self.addEventListener('install', function(e){
  e.waitUntil(caches.open(V).then(function(c){ return Promise.all(CORE.map(function(u){ return c.add(u).catch(function(){}); })); }).then(function(){ return self.skipWaiting(); }));
});
self.addEventListener('activate', function(e){
  e.waitUntil(caches.keys().then(function(ks){ return Promise.all(ks.filter(function(k){ return k !== V; }).map(function(k){ return caches.delete(k); })); }).then(function(){ return self.clients.claim(); }));
});
self.addEventListener('fetch', function(e){
  var r = e.request; if (r.method !== 'GET') return;
  var url = new URL(r.url);
  // fichiers du site : réseau d'abord (toujours à jour en ligne), cache si hors ligne
  if (url.origin === location.origin){
    e.respondWith(fetch(r, { cache: 'no-cache' }).then(function(res){ if (res.ok){ var cp = res.clone(); caches.open(V).then(function(c){ c.put(r, cp); }); } return res; })
      .catch(function(){ return caches.match(r, { ignoreSearch: true }).then(function(m){ return m || (r.mode === 'navigate' ? caches.match(url.pathname.replace(/[^\/]*$/, '') + 'index.html') : undefined); }); }));
    return;
  }
  // polices Google : cache d'abord
  if (!/fonts\.(googleapis|gstatic)\.com$/.test(url.hostname)) return;
  e.respondWith(caches.match(r).then(function(m){
    return m || fetch(r).then(function(res){ var cp = res.clone(); caches.open(V).then(function(c){ c.put(r, cp); }); return res; });
  }));
});
