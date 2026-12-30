/* Walker Labs app helper. It makes the site installable as an app (home screen or Chromebook shelf icon).
   It does not store pages or change how anything loads: every request goes to the internet as usual.
   Only when a page can't load at all (no internet) does it show a friendly "You're offline" page. */
var CACHE = 'wl-app-v1', OFFLINE = '/offline.html';
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll([OFFLINE, '/shared/app-icon-192.png']); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k.indexOf('wl-app-') === 0 && k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var r = e.request;
  if (r.mode !== 'navigate' || r.method !== 'GET') return; /* everything else goes straight to the network */
  e.respondWith(fetch(r).catch(function () { return caches.match(OFFLINE); }));
});
