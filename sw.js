/* Ritmobloc · solo para la máquina recreativa (lo registra el juego cuando se abre con ?recreativa=1).
   Guarda la última copia del juego para que la máquina arranque aunque no haya red.
   Con red, siempre se sirve la versión de internet; la copia guardada solo se usa si la red falla o tarda. */
var CACHE = 'ritmobloc-recreativa-1', KEY = 'juego';
function guardar(res){ if (res && res.ok){ var cp = res.clone(); caches.open(CACHE).then(function(c){ c.put(KEY, cp); }); } return res; }
self.addEventListener('install', function(e){
  self.skipWaiting();
  e.waitUntil(fetch('./', {cache:'reload'}).then(guardar).catch(function(){}));
});
self.addEventListener('activate', function(e){ e.waitUntil(self.clients.claim()); });
self.addEventListener('fetch', function(e){
  var r = e.request;
  if (r.method !== 'GET' || r.mode !== 'navigate') return;
  if (new URL(r.url).origin !== self.location.origin) return;
  var copia = function(){ return caches.open(CACHE).then(function(c){ return c.match(KEY); }); };
  e.respondWith(new Promise(function(ok){
    var hecho = false;
    var t = setTimeout(function(){ copia().then(function(m){ if (m && !hecho){ hecho = true; ok(m); } }); }, 6000);
    fetch(r).then(function(res){ clearTimeout(t); guardar(res); if (!hecho){ hecho = true; ok(res); } })
      .catch(function(){ clearTimeout(t); copia().then(function(m){ if (!hecho){ hecho = true; ok(m || Response.error()); } }); });
  }));
});
