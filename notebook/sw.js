// V150: Map notebook - keeps the page on this PC so it opens without internet. Requests to Shop Hub are not touched.
var CACHE = "map-notebook-v155";  // V155: + pdf.js (shows a PDF page by page)
var FILES = ["./", "./index.html", "./manifest.json", "./step-pics.js", "./pdf/pdf.min.js", "./pdf/pdf.worker.min.js", "./icon-192.png", "./icon-512.png", "./help/who.png", "./help/new-map.png", "./help/start-step.png",
  "./help/timer.png", "./help/finish-map.png", "./help/process.png", "./help/log.png", "./help/mode.png", "./help/wood-start.png",
  "./help/wood-finish.png", "./help/new-map-other.png"];  // V150.2: Help pictures work offline too (V151.2: + the V151.1 ones)
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (keys) { return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); })
    .then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;  // Shop Hub and Drive go straight to the network
  e.respondWith(fetch(u.href, { cache: "no-cache", credentials: "same-origin" }).then(function (r) {  // online: the newest page, kept for later (V151.2: past the browser's 10-minute cache)
    var copy = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, copy); }); return r;
  }, function () { return caches.match(e.request, { ignoreSearch: true }).then(function (r) { return r || caches.match("./index.html"); }); }));
});
