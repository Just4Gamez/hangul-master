/* Hangul Master - service worker (offline). Tukar VERSI bila fail aplikasi dikemas kini. */
const VERSI = 'hangul-master-v6';
const FAIL_UTAMA = ['./', './index.html', './manifest.json',
  './icon-192.png', './icon-512.png', './icon-maskable-512.png', './apple-touch-icon.png'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(VERSI).then(c => c.addAll(FAIL_UTAMA)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', e => {
  e.waitUntil(
    caches.keys().then(ks => Promise.all(ks.filter(k => k !== VERSI).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', e => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // Fon & ikon Google: simpan selepas dimuat sekali, guna semula bila tiada internet
  if (url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com') {
    e.respondWith(
      caches.open(VERSI).then(c => c.match(req).then(hit => {
        const dariRangkaian = fetch(req).then(res => { if (res && res.status === 200) c.put(req, res.clone()); return res; }).catch(() => hit);
        return hit || dariRangkaian;
      }))
    );
    return;
  }

  if (url.origin !== location.origin) return;

  // Fail aplikasi: ambil versi terkini bila ada internet, kalau tiada guna simpanan
  e.respondWith(
    fetch(req).then(res => {
      if (res && res.status === 200) { const salin = res.clone(); caches.open(VERSI).then(c => c.put(req, salin)); }
      return res;
    }).catch(() => caches.match(req).then(hit => hit || caches.match('./index.html')))
  );
});
