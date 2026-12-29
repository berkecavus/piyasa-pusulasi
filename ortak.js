/* Sayfa ve servis çalışanının ortak parçaları. Cüzdan yalnızca bu telefonda, IndexedDB içinde durur. */
const Depo = (() => {
  const ac = () => new Promise((ok, no) => { const r = indexedDB.open('pusula', 1); r.onupgradeneeded = () => r.result.createObjectStore('k'); r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
  const is = async (m, f) => { const d = await ac(); try { return await new Promise((ok, no) => { const t = d.transaction('k', m), r = f(t.objectStore('k')); t.oncomplete = () => ok(r.result); t.onerror = () => no(t.error); }); } finally { d.close(); } };
  return { oku: k => is('readonly', s => s.get(k)), yaz: (k, v) => is('readwrite', s => s.put(v, k)) };
})();
/* SAT: günlük sıralamanın en kötü %10'u (geçmişte bunların çoğu düştü ve ortalama düşüş komisyondan büyüktü). AL için geçmişte kanıt yok, bu yüzden verilmez. */
function karar(a, v) {
  if (!v || !v.gun) return { k: 'yok', neden: 'Günlük liste bekleniyor' };
  if (!a) return { k: 'yok', neden: 'Bu varlık listede yok' };
  if (a.g === 'dunya') return { k: 'TUT', neden: 'Bu piyasada günlük tahmin yapılmıyor' };
  if (!a.tah) return { k: 'TUT', neden: 'İşlem hacmi düşük, günlük tahmin yok' };
  return v.sat.includes(a.id) ? { k: 'SAT', neden: 'Düşmesi en çok beklenenler arasında' } : { k: 'TUT', neden: 'Belirgin düşüş işareti yok' };
}
/* Bildirim paketi: [sürüm][özet boyu][gzip özet][2 baytlık fiyatlar, LISTE sırasıyla]. */
async function paketAc(ab) {
  const u = new Uint8Array(ab); if (u[0] === 2) return { alarm: true, ...JSON.parse(await new Response(new Blob([u.slice(1)]).stream().pipeThrough(new DecompressionStream('gzip'))).text()) }; if (u[0] !== 1) throw new Error('Bilinmeyen paket'); const n = u[1] | u[2] << 8, z = JSON.parse(await new Response(new Blob([u.slice(3, 3 + n)]).stream().pipeThrough(new DecompressionStream('gzip'))).text());
  if (z.s !== LISTE.surum) z.uyumsuz = true; else { z.f = []; for (let i = 3 + n; i + 1 < u.length; i += 2) z.f.push(u[i] | u[i + 1] << 8); } return z;
}
function cozumle(z) {
  if (!z) return null; const l = [...LISTE.bist.map(([s, n]) => ({ id: s + '.IS', s, n, g: 'bist', c: 'TRY' })), ...LISTE.abd.map(([s, n]) => ({ id: s, s, n, g: 'dunya', c: 'USD' })), ...LISTE.coin.map(([s, n]) => ({ id: 'K:' + s, s, n, g: 'kripto', c: 'USD' }))];
  l.forEach((a, i) => { const f = z.f && z.f[i]; if (f) a.p = +Math.exp((f - 1) / 65534 * 36 - 20).toPrecision(4); a.e = z.e[a.id] ?? null; }); for (const i of z.tah || []) if (l[i]) l[i].tah = 1; return { ...z, varlik: l };
}
