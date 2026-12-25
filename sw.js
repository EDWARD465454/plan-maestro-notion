/* red primero; sin internet usa la copia */
var C='pm-v3',F=["./", "index.html", "store.js", "cat.js", "manifest.json", "vendor/three.module.js", "vendor/three.core.js", "vendor/RoundedBoxGeometry.js", "img/cover.jpg", "img/curso.jpg", "img/ingles.jpg", "img/lectura.jpg", "img/deporte.jpg", "img/musica.jpg", "img/icon.png"];
self.addEventListener('install',function(e){e.waitUntil(caches.open(C).then(function(c){return c.addAll(F)}));self.skipWaiting()});
self.addEventListener('fetch',function(e){if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
e.respondWith(fetch(e.request).then(function(r){var k=r.clone();if(r.ok)caches.open(C).then(function(c){c.put(e.request,k)});return r}).catch(function(){return caches.match(e.request)}))});
