importScripts('liste.js', 'ortak.js');
/* Ekranın dosyaları telefonda saklanır; siteye ulaşılamayınca son sürüm açılır. */
const KUTU = 'pusula-16', DOSYA = ['./', 'stil.css?v=16', 'liste.js', 'ortak.js', 'teknik.js?v=16', 'grafik.js?v=16', 'sohbet.js?v=16', 'uygulama.js?v=16', 'manifest.webmanifest', 'ikon-180.png'];
self.addEventListener('install', e => { self.skipWaiting(); e.waitUntil(caches.open(KUTU).then(c => c.addAll(DOSYA.map(d => new Request(d, { cache: 'reload' }))))); });
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(l => Promise.all(l.filter(k => k !== KUTU).map(k => caches.delete(k)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  const u = new URL(e.request.url); if (e.request.method !== 'GET' || u.origin !== location.origin ) return;
  e.respondWith((async () => { const c = await caches.open(KUTU); try { const r = await fetch(e.request, { cache: 'no-cache', signal: AbortSignal.timeout(4000) }); if (r.ok && !r.redirected) { c.put(e.request, r.clone()); return r; } } catch { /* saklanan sürüm */ } return (await c.match(e.request, { ignoreSearch: true })) || (e.request.mode === 'navigate' ? c.match('./') : Response.error()); })());
});
/* Bildirim metni telefonda yazılır; cüzdan hiçbir yere gönderilmez. */
/* Gelen bildirimin telefondaki kopyası: Bildirimler ekranı defter henüz yenilenmemişken de gösterebilsin. */
const sakla = async x => { try { const l = (await Depo.oku('bildirimYerel')) || []; await Depo.yaz('bildirimYerel', [x, ...l].slice(0, 60)); } catch { /* defterde zaten var */ } };
self.addEventListener('push', e => e.waitUntil((async () => {
  let t = 'Günlük liste hazır', b = 'Görmek için dokun.', at = 0;
  try {
    const p = await paketAc(await e.data.arrayBuffer()); t = p.t; b = p.b;
    if (p.alarm) { await sakla({ z: p.z || Date.now(), t, b, i: p.i }); for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) w.postMessage('islem'); return self.registration.showNotification(t, { body: b, icon: 'ikon-180.png', tag: 'islem' + Date.now(), data: 'islem:' + (p.i || '') }); }
    at = p.at; await Depo.yaz('son', p); for (const w of await self.clients.matchAll({ type: 'window', includeUncontrolled: true })) w.postMessage('yenile');
    const c = (await Depo.oku('cuzdan')) || []; if (c.length) {
      const v = cozumle(p), m = new Map(v.varlik.map(a => [a.id, a])), k = c.map(h => [h.s, h.y < 0 ? 'KISA' : karar(m.get(h.id), v).k]), sat = k.filter(x => x[1] === 'SAT').map(x => x[0]), tut = k.filter(x => x[1] === 'TUT').length, kp = 0;
      b = [sat.length ? 'SAT: ' + sat.join(', ') : '', tut ? 'Tut: ' + tut + ' varlık' : '', kp ? 'Borsası kapalı: ' + kp : ''].filter(Boolean).join('. ') + '.\n' + b;
    }
  } catch { /* genel metin gösterilir */ }
  if (at) await sakla({ z: at, t, b, g: 1 });
  await self.registration.showNotification(t, { body: b, icon: 'ikon-180.png', tag: 'gunluk', renotify: true });
})()));
self.addEventListener('notificationclick', e => { e.notification.close(); e.waitUntil((async () => {
  const m = /^islem(?::(.*))?$/.exec(e.notification.data || ''), i = m && (m[1] || ''); if (m) await Depo.yaz('dokunma', { i, z: Date.now() }).catch(() => {});
  const l = await self.clients.matchAll({ type: 'window', includeUncontrolled: true }); if (l.length) { l[0].postMessage(m ? 'islemac:' + i : 'yenile'); return l[0].focus(); } return self.clients.openWindow(m ? './#islem-' + i : './');
})()); });
