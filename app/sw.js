// PALCO no celular · funciona sem internet depois da primeira visita (guarda as lições, a planilha livre e o que já foi aberto)
var CACHE = "palco-movel-v7";
var BASE = ["./", "index.html", "manifest.webmanifest", "licoes/encontros.json", "licoes/roteiros/e01.json", "licoes/roteiros/e02.json", "licoes/roteiros/e03.json", "licoes/roteiros/e04.json", "licoes/roteiros/e05.json", "licoes/roteiros/e06.json", "licoes/roteiros/e07.json", "licoes/roteiros/e08.json", "licoes/roteiros/e09.json", "licoes/roteiros/e10.json", "licoes/roteiros/e11.json", "licoes/roteiros/e12.json", "licoes/roteiros/e13.json", "licoes/roteiros/e14.json", "licoes/roteiros/e15.json", "licoes/roteiros/e16.json", "licoes/roteiros/e17.json", "licoes/roteiros/e18.json", "licoes/roteiros/e19.json", "licoes/roteiros/e20.json", "licoes/roteiros/e21.json", "licoes/roteiros/e22.json", "licoes/roteiros/e23.json", "licoes/roteiros/e24.json", "licoes/roteiros/e25.json", "licoes/roteiros/e26.json", "licoes/roteiros/e27.json", 
  "../plataforma/celo/pensativo.webp", "../plataforma/celo/apontando.webp", "../plataforma/celo/joinha.webp", "../plataforma/celo/feliz.webp", "../plataforma/celo/comemorando.webp", "../plataforma/celo/ops.webp", "../plataforma/celo/uau.webp",
  "planilha.html", "app.css", "palco-movel.js", "motor/formula.js", "motor/formato.js", "motor/calc.js", "motor/ajuda.js", "motor/planilha.js", "motor/excel-shim.js",
  "tela/grafico.js", "tela/grade.js", "tela/fita.js", "tela/controles.js", "vendor/three.module.min.js",
  "icones/icone-192.png", "icones/icone-512.png", "icones/icone-mask-512.png", "icones/apple-180.png",
  "../plataforma/app.js", "../plataforma/app.css", "../plataforma/modulos/motor.js", "../plataforma/modulos/treino.js", "../plataforma/roteiros/e01.json", "../plataforma/celo/acenando.webp"];
self.addEventListener("install", function (e) { e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(BASE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener("activate", function (e) { e.waitUntil(caches.keys().then(function (ks) { return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); })); }).then(function () { return self.clients.claim(); })); });
// rede primeiro (o professor publica correções), cópia guardada quando não houver internet
self.addEventListener("fetch", function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== location.origin) return;
  e.respondWith(fetch(e.request).then(function (r) { if (r.ok && !/\.mp4$/.test(u.pathname)) { var cp = r.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, cp); }); } return r; })
    .catch(function () { return caches.match(e.request, { ignoreSearch: true }); }));
});
