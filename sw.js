/* USAR-SHORE · funzionamento senza rete. Ideata e realizzata da Alessio Corvino */
const CACHE = 'usar-shore-v1.7.0';
const FILES = [
 "./",
 "index.html",
 "manifest.webmanifest",
 "config.json",
 "css/app.css",
 "css/tema.css",
 "js/data.js",
 "js/calcolo.js",
 "js/registro.js",
 "js/misure.js",
 "js/sollevamento.js",
 "js/app.js",
 "img/as_colonna.jpg",
 "img/as_componenti.jpg",
 "img/as_manicotto.jpg",
 "img/as_modelli.jpg",
 "img/as_raker1.jpg",
 "img/as_raker2.jpg",
 "img/as_snodi_binario.jpg",
 "img/as_snodo1.jpg",
 "img/as_snodo2.jpg",
 "img/as_spinotto.jpg",
 "img/as_testina.jpg",
 "img/as_tripode.jpg",
 "img/foto_flyingraker.jpg",
 "img/foto_kit_raker.jpg",
 "img/logo_usar.png",
 "img/logo_vvf.png",
 "img/ls_componenti_it.png",
 "img/ls_finestra_it.png",
 "img/ls_orizzontale_it.png",
 "img/ls_raker_it.png",
 "img/ls_solaio_duro_it.png",
 "img/ls_solaio_terra_it.png",
 "img/ls_tripode_it.png",
 "img/ls_verticale_it.png",
 "img/pt_bipode_kit.jpg",
 "img/pt_bipode_uso.jpg",
 "img/pt_tripode_appoggio.jpg",
 "img/pt_tripode_basi.jpg",
 "img/pt_tripode_componenti.jpg",
 "img/pt_tripode_kit.png",
 "img/pt_tripode_kitfoto.jpg",
 "img/pt_tripode_noncons.jpg",
 "img/pt_tripode_sollevamento.jpg",
 "img/pt_tripode_uso.jpg",
 "img/supporter_x2.jpg",
 "icons/apple-touch-icon.png",
 "icons/icon-192.png",
 "icons/icon-512-maskable.png",
 "icons/icon-512.png",
 "schede/Schede_rapide_puntelli_Airshore_ART.pdf",
 "schede/USAR-SHORE_Schede_rapide_Paratech_v2.pdf",
 "schede/USAR-SHORE_Schede_sollevamento.pdf",
 "schede/USAR-SHORE_Scheda_trincea.pdf",
 "schede/USAR-SHORE_Scheda_cribbing.pdf",
 "schede/USAR-SHORE_Scheda_legno_STOP.pdf",
 "img/pt_trincea.jpg",
 "img/as_trincea.jpg",
 "img/cribbing.png",
 "img/legno.png",
 "img/cn_bipode_disegno.jpg",
 "img/cn_bipode_foto.jpg",
 "img/cn_bipode_foto2.jpg",
 "img/cn_bipode_schema.jpg",
 "img/cn_ritegno_comp.jpg",
 "img/cn_ritegno_finito.jpg",
 "img/cn_ritegno_foto.jpg",
 "img/cn_stampella_foto.jpg",
 "img/cn_stampella_foto2.jpg",
 "img/cn_trincea_comp.jpg",
 "img/cn_trincea_foto.jpg",
 "img/cn_trincea_foto2.jpg"
];
self.addEventListener('install', e => { e.waitUntil(caches.open(CACHE).then(c => Promise.all(FILES.map(f => c.add(new Request(f, {cache: 'reload'})).catch(() => null))))); self.skipWaiting(); });
self.addEventListener('activate', e => { e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x !== CACHE).map(x => caches.delete(x))))); self.clients.claim(); });
self.addEventListener('message', e => { if (e.data === 'versione') e.source.postMessage({versione: CACHE}); });
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url);
  if (e.request.method !== 'GET') return;
  if (u.origin !== location.origin) return; // APP_ELENCO e link esterni: sempre dalla rete
  if (u.pathname.endsWith('config.json')) { // prima la rete, poi la copia
    e.respondWith(fetch(e.request).then(r => { const c = r.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return r; }).catch(() => caches.match(e.request)));
    return;
  }
  e.respondWith(caches.match(e.request, {ignoreSearch: true}).then(r => r || fetch(e.request).then(n => { const c = n.clone(); caches.open(CACHE).then(x => x.put(e.request, c)); return n; })));
});
