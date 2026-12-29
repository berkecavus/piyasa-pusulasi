/* Mumlardan hesaplanan göstergeler. Hepsi telefonda hesaplanır. Mum dizisi: {t:[ms], o, h, l, c, v} */
const Teknik = (() => {
  'use strict';
  const son = l => l[l.length - 1], top = l => l.reduce((a, b) => a + b, 0);
  const sma = (c, n) => { let s = 0; return c.map((x, i) => { s += x; if (i >= n) s -= c[i - n]; return i >= n - 1 ? s / n : null; }); };
  const ema = (c, n) => { const k = 2 / (n + 1); let e = null, s = 0; return c.map((x, i) => { if (i < n) { s += x; e = s / (i + 1); return i === n - 1 ? e : null; } return e = e + k * (x - e); }); };
  const rsi = (c, n = 14) => { let a = 0, b = 0; return c.map((x, i) => { if (!i) return null; const d = x - c[i - 1], y = Math.max(d, 0), z = Math.max(-d, 0); if (i <= n) { a += y / n; b += z / n; } else { a = (a * (n - 1) + y) / n; b = (b * (n - 1) + z) / n; } return i < n ? null : a + b ? 100 * a / (a + b) : 50; }); };
  const macd = c => { const a = ema(c, 12), b = ema(c, 26), m = c.map((_, i) => b[i] == null ? null : a[i] - b[i]), i0 = m.findIndex(x => x != null), s = i0 < 0 ? [] : ema(m.slice(i0), 9), g = m.map((_, i) => i0 >= 0 && i >= i0 ? s[i - i0] : null); return { m, s: g, h: m.map((x, i) => g[i] == null ? null : x - g[i]) }; };
  const boll = (c, n = 20, k = 2) => { const o = sma(c, n), u = [], a = []; c.forEach((_, i) => { if (o[i] == null) { u.push(null); a.push(null); return; } let s = 0; for (let j = i - n + 1; j <= i; j++) s += (c[j] - o[i]) ** 2; s = Math.sqrt(s / n) * k; u.push(o[i] + s); a.push(o[i] - s); }); return { o, u, a }; };
  const atr = (m, n = 14) => { let a = null, s = 0; return m.c.map((_, i) => { const p = i ? m.c[i - 1] : m.o[i], r = Math.max(m.h[i], p) - Math.min(m.l[i], p); if (i < n) { s += r; a = s / (i + 1); return i === n - 1 ? a : null; } return a = (a * (n - 1) + r) / n; }); };
  /* Destek ve direnç: fiyatın birden çok kez döndüğü yerler. Yakın dönüşler (yarım günlük hareketten yakın) tek seviye sayılır. */
  function seviye(m, bit = m.c.length, A = atr(m)) {
    const bas = Math.max(0, bit - 260), a = A[bit - 1], f = m.c[bit - 1], P = []; if (!(a > 0)) return { alt: [], ust: [] };
    for (let i = bas + 4; i < bit - 4; i++) { let d = 1, t = 1; for (let j = i - 4; j <= i + 4; j++) { if (m.l[j] < m.l[i]) d = 0; if (m.h[j] > m.h[i]) t = 0; } if (d) P.push([m.l[i], i]); if (t) P.push([m.h[i], i]); }
    P.sort((x, y) => x[0] - y[0]); const K = []; for (const p of P) { const k = son(K); if (k && p[0] - k.p <= a * 0.7) { k.l.push(p); k.p = top(k.l.map(x => x[0])) / k.l.length; } else K.push({ p: p[0], l: [p] }); }
    const S = K.map(k => { const g = k.l.map(x => x[1]).sort((x, y) => x - y).filter((x, i, l) => !i || x - l[i - 1] > 3); return { p: k.p, n: g.length, son: son(g) }; }).filter(k => k.n >= 2);
    return { alt: S.filter(k => k.p < f - a * 0.15).reverse().slice(0, 3), ust: S.filter(k => k.p > f + a * 0.15).slice(0, 3) };
  }
  /* Haftalık mum: günlüklerden toplanır (pazartesi başlar). */
  const hafta = m => { const o = { t: [], o: [], h: [], l: [], c: [], v: [] }; let k = null; m.t.forEach((t, i) => { const w = Math.floor((t / 864e5 + 3) / 7); if (w !== k) { k = w; o.t.push(t); o.o.push(m.o[i]); o.h.push(m.h[i]); o.l.push(m.l[i]); o.c.push(m.c[i]); o.v.push(m.v[i]); } else { const j = o.t.length - 1; o.h[j] = Math.max(o.h[j], m.h[i]); o.l[j] = Math.min(o.l[j], m.l[i]); o.c[j] = m.c[i]; o.v[j] += m.v[i]; } }); return o; };
  /* Varlığın bugünkü hali. yil: bir yıldaki işlem günü sayısı; kiyas: {t:[gün], c} */
  function ozet(m, yil, kiyas) {
    const c = m.c, n = c.length, f = son(c); if (n < 60) return null;
    const a = son(atr(m)), get = k => n > k ? f / c[n - 1 - k] - 1 : null, yk = c.slice(-yil), g = []; for (let i = Math.max(1, n - yil); i < n; i++) g.push(c[i] / c[i - 1] - 1);
    let tp = 0, dd = 0; for (const x of c.slice(-yil)) { tp = Math.max(tp, x); dd = Math.min(dd, x / tp - 1); }
    const std = l => { const o = top(l) / l.length; return Math.sqrt(top(l.map(x => (x - o) ** 2)) / l.length); }, mut = g.map(Math.abs).sort((x, y) => x - y), ay = yil > 300 ? 30 : 21, hafta1 = yil > 300 ? 7 : 5;
    const v = m.v.slice(-21, -1), vo = top(v) / (v.length || 1), v5 = top(m.v.slice(-6, -1)) / 5, O = Object.fromEntries([20, 50, 100, 200].map(k => [k, son(sma(c, k))])), o50e = sma(c, 50)[n - 11];
    let kv = null; if (kiyas) { const K = new Map(kiyas.t.map((t, i) => [t, kiyas.c[i]])), gn = i => Math.floor(m.t[i] / 864e5), bul = i => { for (let q = gn(i), z = 0; z < 6; z++) if (K.has(q - z)) return K.get(q - z); return null; }, x = [], y = [];
      const kf = son(kiyas.c), kg = k => { const b = n > k ? bul(n - 1 - k) : null; return b ? kf / b - 1 : null; }; for (let i = Math.max(1, n - 120); i < n; i++) { const p = bul(i - 1), q = bul(i); if (p && q && p !== q) { x.push(c[i] / c[i - 1] - 1); y.push(q / p - 1); } }
      if (x.length > 40) { const ox = top(x) / x.length, oy = top(y) / y.length, ko = top(x.map((q, i) => (q - ox) * (y[i] - oy))) / x.length; kv = { beta: ko / std(y) ** 2, kor: ko / std(x) / std(y), g: [hafta1, ay, ay * 3, yil].map(kg) }; } }
    return { f, a, ap: a / f, get: [hafta1, ay, ay * 3, yil].map(get), ayG: get(ay), yh: Math.max(...yk), yl: Math.min(...yk), dd, simdiDd: f / tp - 1, tipik: mut[Math.floor(mut.length / 2)], kotu: Math.min(...g), iyi: Math.max(...g), oy: std(g.slice(-20)), oyU: std(g), rsi: son(rsi(c)), macd: son(macd(c).h), macdO: macd(c).h[n - 4], hac: vo > 0 ? v5 / vo : null, hacVar: vo > 0, O, o50y: o50e ? O[50] / o50e - 1 : null, sev: seviye(m), kv };
  }
  return { sma, ema, rsi, macd, boll, atr, seviye, hafta, ozet };
})();
if (typeof module !== 'undefined') module.exports = Teknik;
