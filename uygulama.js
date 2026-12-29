(async () => {
'use strict';
const $ = s => document.querySelector(s), ana = $('#ana'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (d, x) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x), CUR = { TRY: '₺', USD: '$', EUR: '€', GBP: '£', JPY: '¥' };
const fiyat = (x, c) => (CUR[c] || '') + (Math.abs(x) >= 1 ? nf(2, x) : new Intl.NumberFormat('tr-TR', { maximumSignificantDigits: 4 }).format(x)) + (CUR[c] ? '' : ' ' + c), tl = x => (x < 0 ? '−' : '') + '₺' + nf(Math.abs(x) >= 1000 ? 0 : 2, Math.abs(x)), arti = x => (x > 0 ? '+' : '') + tl(x);
const yuz = (x, d) => (x > 0 ? '+' : x < 0 ? '−' : '') + '%' + nf(d, Math.abs(x) * 100), saat = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), ton = x => x > 0 ? 'up' : x < 0 ? 'dn' : '';
const GIZLI = 'https://github.com/berkecavus/pusula-hesap/settings/secrets/actions/new'; // yalnızca sahibine açılır
const G = { kripto: 'Coinler', bist: 'Borsa İstanbul' }, GA = { kripto: 'Coin', bist: 'Borsa İstanbul', dunya: 'Dünya borsaları' }, uygulama = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const fd = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
const sira = (a, q) => { const s = fd(a.s), n = fd(a.n); return s === q || n === q ? 3 : s.startsWith(q) || n.startsWith(q) ? 2 : 1; };
const S = { anim: true, L: null, H: null, D: {}, tok: await Depo.oku('okuma').catch(() => null), gercek: (await Depo.oku('gercek').catch(() => null)) || 0, uz: {}, varlik: null, ara: '', grup: -1, sira: 'bilinen', adet: 40, konu: 'kripto', vade: null, ar: 90, sek: 'mevcut', v: null, m: new Map(), c: (await Depo.oku('cuzdan').catch(() => null)) || [], form: null, hata: '', abone: null };

const sayi = s => { s = String(s).replace(/[\s₺$]/g, ''); if (!s) return NaN; if (s.includes(',')) return +s.replace(/\./g, '').replace(',', '.'); return /^[1-9]\d{0,2}(\.\d{3})+$/.test(s) ? +s.replace(/\./g, '') : +s; };
/* Analiz yalnızca bildirimle gelir ve telefonda saklanır; ekran hiçbir sunucudan analiz istemez. */
async function yukle() {
  const z = await Depo.oku('son').catch(() => null); S.v = cozumle(z); S.m = new Map((S.v ? S.v.varlik : cozumle({ e: {} }).varlik).map(a => [a.id, a])); S.hata = z?.uyumsuz ? 'Uygulama eski kalmış. Kapatıp mobil veriyle yeniden aç.' : ''; if (!S.form) ciz(); canli();
}
/* Coin fiyatları doğrudan Binance'ten yenilenir. Yalnızca coin kodları istenir, adet gönderilmez. */
async function canli() {
  if (document.hidden) return; const l = [...new Set([...S.c.map(h => h.id), ...(S.varlik ? [S.varlik] : []), ...['ust', 'alt'].flatMap(y => S.v?.liste.kripto?.[y] || [])])].filter(id => id.startsWith('K:') && S.m.has(id)); if (!l.length) return;
  try { const r = await (await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbols=' + encodeURIComponent(JSON.stringify(l.map(i => i.slice(2) + 'USDT'))))).json(); for (const x of r) { const a = S.m.get('K:' + x.symbol.slice(0, -4)); if (a) a.p = +x.price; }
    if (S.varlik) { const e = $('#vf'); if (e && S.D[S.varlik]) e.innerHTML = vFiyat(S.D[S.varlik]); } else if (!S.form && S.v && (S.sek === 'mevcut' || S.sek === 'tahmin')) ciz(); } catch { /* son fiyat kalır */ }
}
/* ---------- Kapalı depodan okuma ----------
   Analiz ve haberler yalnızca Berke'nin salt okuma anahtarıyla gelir; anahtar bu telefonda durur, GitHub'dan başka yere gitmez. */
async function uzak(dal, yol, dk) {
  const k = 'u:' + yol, eski = await Depo.oku(k).catch(() => null); if (eski && Date.now() - eski.z < dk * 6e4) return eski.v; if (!S.tok) return eski?.v ?? null;
  try {
    const r = await fetch(`https://api.github.com/repos/berkecavus/pusula-hesap/contents/${yol}?ref=${dal}`, { cache: 'no-store', headers: { Authorization: 'Bearer ' + S.tok, Accept: 'application/vnd.github.raw+json' }, signal: AbortSignal.timeout(20000) });
    if (!r.ok) throw Object.assign(new Error('HTTP ' + r.status), { kod: r.status }); const v = await r.json(); await Depo.yaz(k, { z: Date.now(), v }); S.uz.hata = ''; return v;
  } catch (e) { S.uz.hata = e.kod === 401 ? 'Okuma anahtarının süresi dolmuş veya anahtar yanlış. Yenisini ekle.' : e.kod === 404 || e.kod === 403 ? 'Anahtar bu veriyi göremiyor. Oluştururken pusula-hesap deposunu ve Contents iznini seçtiğinden emin ol.' : 'GitHub\'a ulaşılamadı. Şirket Wi-Fi\'ındaysan mobil veriye geç.'; if (eski) return eski.v; throw e; }
}
const dosya = id => 'v/' + id.replace(/[^A-Za-z0-9.-]/g, '_') + '.json';
async function getir(ne, id) {
  const an = ne + (id || ''); if (S.uz[an]) return; S.uz[an] = true; const ilk = ne === 'D' ? !S.D[id] : !S[ne];
  try { const v = ne === 'L' ? await uzak('analiz', 'liste.json', 30) : ne === 'H' ? await uzak('haber', 'haber.json', 15) : await uzak('analiz', dosya(id), 30);
    if (v) { if (ne === 'L') { S.L = v; S.Lm = new Map(v.liste.map(x => [x[0], x])); } else if (ne === 'H') S.H = v; else S.D[id] = v; } } catch (e) { console.warn(e.message); }
  S.uz[an] = false; S.uz['son' + an] = Date.now(); if (!S.form && (ilk || ne === 'H') && !/INPUT|SELECT/.test(document.activeElement?.tagName)) ciz();
}
/* Ekranın istediği veriyi en çok 10 dakikada bir yoklar. */
const iste = (ne, id) => { const t = S.uz['son' + ne + (id || '')]; if (S.tok && !(ne === 'D' && S.Lm && !S.Lm.has(id)) && !(Date.now() - t < 6e5)) getir(ne, id); };

const ik = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, OK = 'M9 6l6 6-6 6', YUK = 'M7 17L17 7M9 7h8v8', DUS = 'M7 7l10 10M17 9v8H9';
const RENK = ['#338ced', '#e76624', '#00a888', '#d28e05', '#e24d8b', '#0aac23', '#9887ef'], GRI = '#8b94a7', av = (s, r) => `<span class="av" aria-hidden="true" style="--c:${r || GRI}">${esc(s.slice(0, 3))}</span>`;
const once = z => { const d = (Date.now() - z) / 6e4; return d < 60 ? Math.max(1, Math.round(d)) + ' dk önce' : d < 1440 ? Math.round(d / 60) + ' saat önce' : Math.round(d / 1440) + ' gün önce'; };
const gunT = t => new Date(t * 864e5).toLocaleDateString('tr-TR', { timeZone: 'UTC', day: 'numeric', month: 'short' });
const cip = (ad, cur, l) => `<div class="cip">${l.map(([k, n]) => `<button data-${ad}="${k}" aria-pressed="${String(k) === String(cur)}">${n}</button>`).join('')}</div>`;
/* Son kapanıştan bu yana değişim; yeni fiyat yoksa son günün değişimi. */
const gunluk = (kap, d, p) => { const r = p > 0 && kap > 0 ? p / kap - 1 : 0; return Math.abs(r) < 5e-4 || Math.abs(r) > 0.6 ? d : r; };
const oku = d => d == null ? '' : `<span class="${ton(d)}">${yuz(d, 1)}</span>`;
function yol(c, w, h, p = 2) { const lo = Math.min(...c), hi = Math.max(...c), n = c.length - 1; return c.map((v, i) => `${i ? 'L' : 'M'}${(i / n * w).toFixed(1)} ${(p + (hi - v) / (hi - lo || 1) * (h - 2 * p)).toFixed(1)}`).join(''); }
const kivilcim = (c, w, h, cl = '') => `<svg class="kv ${cl}" viewBox="0 0 ${w} ${h}" preserveAspectRatio="none" style="height:${h}px" aria-hidden="true"><path class="al" d="${yol(c, w, h)}L${w} ${h}L0 ${h}Z"/><path d="${yol(c, w, h)}" vector-effect="non-scaling-stroke"/></svg>`;
/* Cüzdan dağılımı halkası. Parçalar arasında boşluk kalır; 7'den sonrası gri "diğer" olur. */
function halka(l, T) {
  const R = 92, C = 2 * Math.PI * R, bos = l.length > 1 ? 5 : 0; let a = 0;
  return l.map(([d, r]) => { const u = d / T * C, g = Math.max(1.5, u - bos), o = `<circle r="${R}" cx="110" cy="110" stroke="${r}" stroke-dasharray="${g.toFixed(1)} ${(C - g).toFixed(1)}" stroke-dashoffset="${(-a - bos / 2).toFixed(1)}"/>`; a += u; return o; }).join('');
}
/* Bugünkü adetlerle son 30 günün değeri. Bütün varlıkların geçmişi inmeden çizilmez. */
function gecmis(r) {
  const son = Math.floor(Date.now() / 864e5) - 1, o = []; if (!r.length || r.some(x => !S.D[x.h.id] || !(x.kr > 0))) return null;
  for (let t = son - 29; t <= son; t++) { let v = 0; for (const x of r) { const D = S.D[x.h.id]; let i = D.gt.length - 1; while (i > 0 && D.gt[i] > t) i--; v += x.h.q * D.gc[i] * x.kr; } o.push(v); }
  o.push(r.reduce((s, x) => s + x.d, 0)); return o;
}
const menu = (ac, b, m) => `<button class="mn" data-ac="${ac}"><span><b>${b}</b><span class="m">${m}</span></span>${ik(OK)}</button>`;
function vMevcut() {
  const v = S.v, r = S.c.map(h => { const a = S.m.get(h.id), kr = a ? (a.c === 'TRY' ? 1 : a.c === 'USD' ? v.kur.USD : NaN) : NaN, d = a && a.p > 0 ? h.q * a.p * kr : NaN; return { h, a, d, kr, kz: d - h.m, k: karar(a, v) }; }), ok = r.filter(x => x.d > 0).sort((x, y) => y.d - x.d), T = ok.reduce((s, x) => s + x.d, 0), M = ok.reduce((s, x) => s + x.h.m, 0), sat = r.filter(x => x.k.k === 'SAT').length;
  if (!r.length) return `<section class="kasa bos"><svg class="halka" viewBox="0 0 220 220" aria-hidden="true"><circle class="iz" r="92" cx="110" cy="110"/></svg><div class="orta"><span>Toplam değer</span><b>₺0</b></div><p>İlk varlığını ekle, kârını ve 2 saatlik kararını burada gör.</p><div class="a"><button class="b" data-ac="ekle">Varlık ekle</button><button class="g" data-ac="kod">Bilgisayardan al</button></div></section>`;
  iste('L'); r.forEach(x => iste('D', x.h.id)); ok.forEach((x, i) => { x.r = i < 7 ? RENK[i] : GRI; });
  const dl = [...ok.slice(0, 7).map(x => [x.d, x.r]), ...(ok.length > 7 ? [[ok.slice(7).reduce((s, x) => s + x.d, 0), GRI]] : [])];
  let bg = 0, bn = 0; for (const x of ok) { const L = S.Lm?.get(x.h.id), d = L ? gunluk(L[4], L[6], x.a.p) : null; x.g = d; if (d != null) { bg += x.d - x.d / (1 + d); bn++; } }
  const gc = gecmis(ok), kz = T - M;
  r.sort((x, y) => (y.k.k === 'SAT') - (x.k.k === 'SAT') || (y.d || 0) - (x.d || 0));
  return `<section class="kasa num${S.anim ? ' ac' : ''}"><svg class="halka" viewBox="0 0 220 220" role="img" aria-label="Cüzdan dağılımı: ${esc(ok.map(x => x.h.s + ' yüzde ' + nf(0, x.d / T * 100)).join(', '))}"><circle class="iz" r="92" cx="110" cy="110"/>${T > 0 ? halka(dl, T) : ''}</svg>
  <div class="orta"><span>Toplam değer</span><b id="top" data-t="${T}">${tl(T)}</b>${M > 0 ? `<em class="${kz < 0 ? 'e' : ''}">${ik(kz < 0 ? DUS : YUK)}${yuz(T / M - 1, 1)}</em>` : ''}</div>
  <dl><div><dt>Yatırdığın</dt><dd>${tl(M)}</dd></div><div><dt>${kz < 0 ? 'Zarar' : 'Kâr'}</dt><dd class="${ton(kz)}">${arti(kz)}</dd></div>${bn && bn === ok.length ? `<div><dt>Son gün</dt><dd class="${ton(bg)}">${arti(bg)}</dd></div>` : S.gercek ? `<div><dt>Satış kârı</dt><dd class="${ton(S.gercek)}">${arti(S.gercek)}</dd></div>` : ''}</dl>
  ${gc ? `<figure>${kivilcim(gc, 320, 54)}<figcaption>Son 30 gün, bugünkü adetlerinle <span class="${ton(gc[30] / gc[0] - 1)}">${yuz(gc[30] / gc[0] - 1, 1)}</span></figcaption></figure>` : ''}</section>
  <section class="c"><div class="ust"><div><h2>2 saatlik karar</h2><p class="m">${sat ? `${sat} varlık için sat işareti var` : 'Şu an sat işareti yok'}</p></div><button class="ufak" data-ac="duzen">Düzenle</button></div><div>${r.map(x => `<button class="v num" data-v="${esc(x.h.id)}">${av(x.h.s, x.r)}<span><b>${esc(x.h.s)}</b><span class="m">${x.d > 0 ? `Cüzdanın %${nf(0, x.d / T * 100)} kadarı` : esc(x.a?.n || '')}</span></span><span class="sag"><b>${x.d > 0 ? tl(x.d) : '–'}</b>${x.d > 0 && x.h.m > 0 ? `<span class="${ton(x.kz)}">${yuz(x.d / x.h.m - 1, 1)}</span>` : ''}</span><span class="kr"><span class="k ${x.k.k}">${{ kapali: 'Kapalı', yok: 'Veri yok' }[x.k.k] || x.k.k}</span><span>${esc(x.k.neden)}${x.a?.e != null && x.k.k !== 'kapali' ? ` <span style="white-space:nowrap">(${yuz(x.a.e, 2)})</span>` : ''}</span></span></button>`).join('')}</div>${S.gercek && bn === ok.length ? `<p class="m">Satışlarından bugüne kadar <b class="${ton(S.gercek)}">${arti(S.gercek)}</b> kaldı.</p>` : ''}</section>
  <details data-d="karar"><summary>Kararlar nasıl veriliyor?</summary><p>"Sat", beklenen düşüş %0,2 komisyondan büyükse çıkar. Geçmişte bu durumlar satanın lehine sonuçlandı, ama çok seyrektir.</p><p>"Al" için 2 saatte işe yarayan bir işaret bulamadım, bu yüzden al yazmaz.</p></details>`;
}
/* ---------- Analiz ---------- */
const TOKEN = 'https://github.com/settings/personal-access-tokens/new?name=Pusula+telefon&description=Telefondaki+Pusula+uygulamasi+analizi+okur&expires_in=none&contents=read';
const vAnahtar = () => `<section class="c"><h2>Analiz ve haberleri aç</h2><p class="m">Bunlar senin gizli deponda durur. Telefonun okuyabilmesi için bir kez okuma anahtarı eklemen gerekiyor.</p>${S.uz.hata ? `<p class="n">${esc(S.uz.hata)}</p>` : ''}
  <div class="ad1"><i>1</i><div><p><a href="${TOKEN}" target="_blank" rel="noopener">GitHub'da anahtar sayfasını aç</a></p></div></div><div class="ad1"><i>2</i><div><p>"Repository access" altında <b>Only select repositories</b> de ve <b>pusula-hesap</b> deposunu seç.</p></div></div><div class="ad1"><i>3</i><div><p>En altta <b>Generate token</b>'a bas, çıkan anahtarı kopyala.</p></div></div><div class="ad1"><i>4</i><div><label>Anahtarı buraya yapıştır<input id="tok" type="password" autocomplete="off" autocapitalize="off" autocorrect="off" placeholder="github_pat_…"></label><p class="dn" id="he" role="alert"></p><button class="b" data-ac="toktamam">Kaydet</button></div></div><p class="m">Anahtar yalnızca bu depoyu okuyabilir ve bu telefonda kalır. Kimseye gönderme.</p></section>`;
const bekle = ne => S.uz.hata ? `<p class="n">${esc(S.uz.hata)}</p><div class="a"><button class="b" data-ac="yeniden">Yeniden dene</button><button class="g" data-ac="toksil">Anahtarı değiştir</button></div>` : `<section class="c isk" aria-label="Yükleniyor"><i></i><i></i><i></i><i></i></section>`;
const SIRA = { bilinen: 'Bilinenler', yuk: 'Yükseliş ihtimali', dus: 'Düşüş ihtimali', art: 'Son gün artanlar', aza: 'Son gün azalanlar' };
const lp = x => { const a = S.m.get(x[0]); return a?.p > 0 && Math.abs(a.p / x[4] - 1) < 0.6 ? a.p : x[4]; };
function satirlar() {
  const q = fd(S.ara.trim()), l = S.L.liste.filter(x => (S.grup < 0 || x[3] === +S.grup) && (!q || fd(x[1] + ' ' + x[2]).includes(q))), D = new Map(), g = x => { if (!D.has(x)) D.set(x, gunluk(x[4], x[6], lp(x))); return D.get(x); };
  if (q) l.sort((x, y) => sira({ s: y[1], n: y[2] }, q) - sira({ s: x[1], n: x[2] }, q)); else if (S.sira === 'bilinen') l.sort((x, y) => y[9] - x[9]);
  else { const f = { yuk: x => x[7], dus: x => 1 - x[7], art: g, aza: x => -g(x) }[S.sira], u = l.filter(x => !x[8] && (S.sira[0] === 'a' ? g(x) != null : x[7] != null)).sort((x, y) => f(y) - f(x)); l.length = 0; l.push(...u); }
  S.top = l.length; return l.slice(0, S.adet).map(x => `<button class="s1 num" data-v="${esc(x[0])}"><span><b>${esc(x[1])}</b><span class="m">${esc(x[2] === x[1] ? ['Coin', 'Borsa İstanbul', 'Dünya'][x[3]] : x[2])}</span></span>${x[7] == null ? '<span class="ih m">Belirsiz</span>' : `<span class="ih ${x[7] >= 0.5 ? 'up' : 'dn'}">${ik(x[7] >= 0.5 ? YUK : DUS)}%${nf(0, (x[7] >= 0.5 ? x[7] : 1 - x[7]) * 100)}</span>`}<span class="sag"><b>${fiyat(lp(x), x[5])}</b>${oku(g(x))}</span></button>`).join('') + (l.length > S.adet ? '<button class="g dah" data-ac="daha">Daha fazla göster</button>' : l.length ? '' : '<p class="m">Listede yok.</p>');
}
function vAnaliz() {
  if (!S.tok) return vAnahtar(); iste('L'); if (!S.L) return bekle();
  return `<div class="pz">${S.L.piyasa.map(p => `<section class="c num"><span class="m">${p.ad}</span><b>${nf(p.p < 1000 ? 2 : 0, p.p)}</b>${oku(p.d)}${kivilcim(p.c, 120, 34)}</section>`).join('')}</div>
  <section class="c"><input id="ara2" type="search" placeholder="Coin veya hisse ara" aria-label="Coin veya hisse ara" autocomplete="off" autocorrect="off" value="${esc(S.ara)}">${cip('grup', S.grup, [[-1, 'Tümü'], [0, 'Coin'], [1, 'BIST'], [2, 'Dünya']])}<label class="sec">Sırala<select id="sirala">${Object.entries(SIRA).map(([k, n]) => `<option value="${k}"${k === S.sira ? ' selected' : ''}>${n}</option>`).join('')}</select></label><p class="m">Yüzde, coinlerde 14 gün, hisselerde 10 işlem günü içindir.</p><div id="lis">${satirlar()}</div></section>`;
}
const vFiyat = d => { const a = S.m.get(d.id), p = a?.p > 0 && Math.abs(a.p / d.p - 1) < 0.6 ? a.p : d.p, L = S.Lm?.get(d.id); return `<b>${fiyat(p, d.c)}</b> ${oku(gunluk(d.p, L ? L[6] : d.gc.length > 1 ? d.gc.at(-1) / d.gc.at(-2) - 1 : null, p))}`; };
/* Fiyat çizgisi ve sağında beklenen bölge. */
function grafik(d, k) {
  const W = 340, H = 190, B = 20, n = Math.min(S.ar, d.gc.length), c = d.gc.slice(-n), t = d.gt.slice(-n), h = k ? +k.g.match(/\d+/)[0] : 0, fw = k ? Math.max(h, n * 0.16) : 0, lo0 = Math.min(...c, k ? k.alt : Infinity), hi0 = Math.max(...c, k ? k.ust : -Infinity), pd = (hi0 - lo0) * 0.06 || 1, lo = lo0 - pd, hi = hi0 + pd, X = i => i / (n - 1 + fw) * W, Y = v => 6 + (hi - v) / (hi - lo) * (H - B - 10), son = c[n - 1], x0 = X(n - 1);
  S.gr = { c, t, X, W, cur: d.c }; const ln = c.map((v, i) => `${i ? 'L' : 'M'}${X(i).toFixed(1)} ${Y(v).toFixed(1)}`).join(''); let fan = '';
  if (k) { const u = [], a = []; for (let i = 0; i <= 12; i++) { const z = Math.sqrt(i / 12), x = x0 + (W - x0) * i / 12; u.push(`${x.toFixed(1)} ${Y(son + (k.ust - son) * z).toFixed(1)}`); a.unshift(`${x.toFixed(1)} ${Y(son + (k.alt - son) * z).toFixed(1)}`); } fan = `<path class="fan" d="M${u.join('L')}L${a.join('L')}Z"/>`; }
  return `<div class="gr" id="gr"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Fiyat grafiği"><path class="al" d="${ln}L${x0} ${H - B}L0 ${H - B}Z"/>${fan}<path class="ln" d="${ln}"/><circle cx="${x0}" cy="${Y(son)}" r="4"/><line id="gi" y1="0" y2="${H - B}" style="display:none"/><text x="0" y="${H - 4}">${gunT(t[0])}</text>${!k || W - x0 > 78 ? `<text x="${x0}" y="${H - 4}" text-anchor="end">${gunT(t[n - 1])}</text>` : ''}${k ? `<text x="${W}" y="${H - 4}" text-anchor="end">${esc(k.g)}</text>` : ''}</svg></div><p class="m num" id="go">${k ? `Açık alan: ${esc(k.g)} sonra 10'da 8 ihtimalle ${fiyat(k.alt, d.c)} ile ${fiyat(k.ust, d.c)} arası.` : 'Grafiğe dokunup günlük fiyatı görebilirsin.'}</p>`;
}
function vVarlik() {
  const id = S.varlik, a = S.m.get(id), d = S.D[id], h = S.c.find(x => x.id === id), geri = `<button class="ger" data-ac="geri">${ik('M15 6l-6 6 6 6')}Geri</button>`; iste('D', id); iste('H'); iste('L');
  if (!S.tok) return geri + vAnahtar(); if (!d) return geri + (S.Lm && !S.Lm.has(id) ? '<p class="n">Bu varlık için günlük analiz yok.</p>' : bekle());
  const i = S.vade != null && d.k[S.vade] ? S.vade : Math.max(0, d.en), k = d.k[i], hb = S.H?.v[id] || [], kr = h && S.v ? karar(a, S.v) : null, al = d.osc.filter(o => o.s > 0).length, sa = d.osc.filter(o => o.s < 0).length, c = k ? (k.bos ? '' : k.y > 0 ? 'up' : 'dn') : '';
  return `${geri}<section class="bs num"><div><h2>${esc(d.n)}</h2><p class="m">${esc(d.s)}, ${d.m ? esc(d.m) : GA[d.g]}</p></div><p id="vf">${vFiyat(d)}</p></section>
  ${d.az ? '<p class="n">İşlem hacmi düşük. İstediğin fiyattan satamayabilirsin.</p>' : ''}
  ${kr ? `<section class="c"><span class="kr" style="margin:0"><span class="k ${kr.k}">${{ kapali: 'Kapalı', yok: 'Veri yok' }[kr.k] || kr.k}</span><span>Cüzdanında var. 2 saatlik karar: ${esc(kr.neden.toLocaleLowerCase('tr'))}</span></span></section>` : ''}
  ${k ? `<section class="c num"><div class="vd">${d.k.map((x, j) => `<button data-vade="${j}" aria-pressed="${j === i}"><span>${esc(x.g)}</span><b class="${x.bos ? 'm' : x.y > 0 ? 'up' : 'dn'}">${ik(x.y > 0 ? YUK : DUS)}%${nf(0, x.p * 100)}</b></button>`).join('')}</div>
  <h2>Berke, ${esc(d.n)} için ${esc(k.g)} içinde ${k.y > 0 ? 'yükseliş' : 'düşüş'} ihtimali <span class="${c}">%${nf(0, k.p * 100)}</span></h2><p class="m">${esc(k.gec)}</p>
  ${k.art.length ? `<div><h3>${k.ters ? `Benzerlerinden ${k.y > 0 ? 'zayıf' : 'iyi'} görünme sebepleri` : 'Sebepleri'}</h3><ul>${k.art.map(x => `<li>${esc(x)}</li>`).join('')}${k.eks.map(x => `<li class="m">Karşı işaret: ${esc(x)}</li>`).join('')}</ul></div>` : ''}
  ${k.hedef ? `<dl class="sv"><div><dt>Alırsan hedef</dt><dd>${fiyat(k.hedef, d.c)}</dd></div><div><dt>Zarar durdur</dt><dd>${fiyat(k.dur, d.c)}</dd></div><div><dt>%95 altına inmez</dt><dd>${fiyat(k.taban, d.c)}</dd></div></dl>` : ''}</section>` : '<p class="n">Geçmişi kısa olduğu için tahmin yapılamıyor. En az bir yıllık veri gerekiyor.</p>'}
  <section class="c"><div class="ust"><h2>Fiyat</h2>${cip('ar', S.ar, [[30, '1 ay'], [90, '3 ay'], [366, '1 yıl']])}</div>${grafik(d, k)}</section>
  ${d.osc.length ? `<section class="c num"><div><h2>Osilatörler</h2><p class="m">${al} al, ${sa} sat, ${d.osc.length - al - sa} nötr</p></div><div>${d.osc.map(o => { const [lo, hi, A, B] = o.a, z = v => Math.min(100, Math.max(0, (v - lo) / (hi - lo) * 100)); return `<div class="os"><span>${esc(o.ad)}</span><b class="${o.s > 0 ? 'up' : o.s < 0 ? 'dn' : 'm'}">${o.s > 0 ? 'Al' : o.s < 0 ? 'Sat' : 'Nötr'}</b><span class="tr" style="--x:${z(A)}%;--y:${z(B)}%"><i style="left:${z(o.v)}%"></i></span><span class="m">${nf(Math.abs(o.v) < 10 ? 2 : 0, o.v)}</span>${o.gec ? `<span class="m gc">Bu işaret geçmişte ${esc(o.gec)}</span>` : ''}</div>`; }).join('')}</div></section>` : ''}
  ${d.tek ? `<section class="c num"><h2>Teknik görünüm</h2><p>${esc(d.tek.y)}</p><dl class="tk"><dt>21 günlük değişim</dt><dd>${oku(d.tek.r21)}</dd><dt>1 yıllık değişim</dt><dd>${oku(d.tek.r252)}</dd><dt>50 günlük ortalama</dt><dd>${fiyat(d.tek.o50, d.c)}</dd><dt>200 günlük ortalama</dt><dd>${fiyat(d.tek.o200, d.c)}</dd><dt>1 yılın zirvesi</dt><dd>${fiyat(d.tek.zir, d.c)}</dd></dl></section>` : ''}
  <section class="c"><h2>Haberler</h2>${hb.length ? haberler(hb) : `<p class="m">Bu varlık için toplanmış haber yok.</p><a class="g lnk" href="https://news.google.com/search?q=${encodeURIComponent(d.n + (d.g === 'kripto' ? ' kripto' : ' hisse'))}&hl=tr&gl=TR&ceid=TR:tr" target="_blank" rel="noopener">Google Haberler'de ara</a>`}</section>
  ${a ? `<button class="b" data-ac="ekle">${h ? 'Cüzdana ekleme yap' : 'Cüzdana ekle'}</button>` : ''}<p class="son">Analiz ${new Date(d.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>`;
}
/* ---------- Haberler ---------- */
const haberler = l => `<div>${l.filter(x => /^https:/.test(x.u)).map(x => `<a class="hb" href="${esc(x.u)}" target="_blank" rel="noopener"><b>${x.v ? `<i>${esc(x.v)}</i>` : ''}${esc(x.b)}</b><span class="m"><bdi>${esc(x.k)}</bdi>, ${once(x.z)}${x.t ? `<em class="${x.t > 0 ? 'up' : 'dn'}">${x.t > 0 ? 'Olumlu' : 'Olumsuz'}</em>` : ''}</span></a>`).join('')}</div>`;
function vHaber() {
  if (!S.tok) return vAnahtar(); iste('H'); if (!S.H) return bekle(); const ben = S.c.length > 0; if (!ben && S.konu === 'benim') S.konu = 'kripto'; const gor = new Set();
  const l = S.konu === 'benim' ? S.c.flatMap(h => (S.H.v[h.id] || []).slice(0, 5).map(x => ({ ...x, v: h.s }))).filter(x => !gor.has(x.b) && gor.add(x.b)).sort((x, y) => y.z - x.z) : S.H.genel[S.konu] || [];
  return `${cip('konu', S.konu, [...(ben ? [['benim', 'Cüzdanım']] : []), ['kripto', 'Kripto'], ['bist', 'BIST'], ['dunya', 'Dünya']])}<section class="c">${l.length ? haberler(l) : '<p class="m">Burada gösterilecek yeni haber yok.</p>'}</section><p class="son">Olumlu ve olumsuz işareti başlıktaki kelimelerden çıkar. ${once(S.H.at)} güncellendi.</p>`;
}
function vTahmin() {
  const v = S.v, G2 = ['kripto', 'bist'];
  const kart = g => {
    const l = v.liste[g]; if (!l) return `<section class="c"><h2>${G[g]}</h2><p class="m">${{ kapali: 'Borsa kapalı. Fiyatlar açılışa kadar değişmez.', yakin: 'Kapanışa 2 saatten az kaldı, tahmin yapılmıyor.', yeni: 'Borsa yeni açıldı, ilk tahmin bir saat içinde gelir.' }[v.durum[g]] || 'Bu saat için veri alınamadı.'}</p></section>`;
    const mx = Math.max(...l.ust.concat(l.alt).map(i => Math.abs(S.m.get(i).e))) || 1, t = v.test[g], c = y => v.canli[g]?.[y], canli = y => { const k = c(y); return k && k.n >= 20 ? ` Kurulumdan beri %${nf(0, (y === 'ust' ? k.u / k.n : 1 - k.u / k.n) * 100)} (${k.n} tahmin).` : ''; };
    const sut = y => `<div class="yon ${y === 'ust' ? 'y' : 'd'}"><h3 class="${y === 'ust' ? 'up' : 'dn'}">${ik(y === 'ust' ? YUK : DUS)}${y === 'ust' ? 'En çok yükseliş' : 'En çok düşüş'}</h3>${l[y].map(id => { const a = S.m.get(id), k = ton(a.e); return `<button class="t" data-v="${esc(id)}"><div><b class="ad">${esc(a.s)}</b><b class="${k}">${yuz(a.e, 2)}</b></div><div class="m">${fiyat(a.p, a.c)}</div><i class="${k}" style="width:${Math.round(Math.abs(a.e) / mx * 100)}%"></i></button>`; }).join('')}</div>`;
    return `<section class="c num"><h2>${G[g]}</h2><div class="iki">${sut('ust')}${sut('alt')}</div><p class="m">Geçmiş testte yükseliş listesinin %${nf(0, t.ust.u * 100)} kadarı yükseldi, düşüş listesinin %${nf(0, 100 - t.alt.u * 100)} kadarı düştü. Tüm varlıklarda bu oranlar %${nf(0, t.hep.u * 100)} ve %${nf(0, 100 - t.hep.u * 100)}.${canli('ust') && ` Yükseliş:${canli('ust')}`}${canli('alt') && ` Düşüş:${canli('alt')}`}</p></section>`;
  };
  return `${G2.map(kart).join('')}<p class="n">Yüzdeler 2 saatte beklenen ortalama harekettir. Çoğu %0,2 al-sat komisyonundan küçük, bu listeyle sürekli al-sat yapmak para kaybettirir.</p><details data-d="abd"><summary>ABD hisseleri neden yok?</summary><p>ABD hisselerinde 2 saatlik sıralama geçmiş testte işe yaramadı, bu yüzden listeye koymadım.</p></details>`;
}
function vForm() {
  const f = S.form;
  if (f === 'duzen') return `<section class="c"><h2>Cüzdanı düzenle</h2><div>${menu('ekle', 'Elle ekle', 'Yeni hisse veya coin gir')}${menu('sat', 'Satış yaz', 'Sattığını düş, kârını hesapla')}${menu('kod', 'Bilgisayardan yenile', 'Telefona aktar kodunu yapıştır')}${menu('sil', 'Varlık çıkar', 'Listeden bir varlığı sil')}${S.abone && S.gizle ? menu('goster', 'Bildirim kodu', 'Kodu yeniden kopyala') : ''}${S.tok ? menu('toksil', 'Okuma anahtarı', 'Analiz anahtarını değiştir') : ''}</div><button class="g" data-ac="vaz">Geri</button></section>`;
  if (f === 'kod') return `<section class="c f"><h2>Cüzdan kodunu yapıştır</h2><textarea id="kod" rows="4" aria-label="Cüzdan kodu"></textarea><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="kodtamam">Aktar</button><button class="g" data-ac="vaz">Vazgeç</button></div><p class="m">Bu işlem telefondaki listeyi değiştirir. Cüzdanın internete yüklenmez.</p></section>`;
  if (f === 'sil') return `<section class="c"><h2>Hangisi çıkarılsın?</h2>${S.c.map((h, i) => `<div class="bar"><span class="bar"><b>${esc(h.s)}</b></span><button class="ufak" data-cik="${i}">Çıkar</button></div>`).join('')}<button class="g" data-ac="vaz">Bitti</button></section>`;
  if (f === 'sat') return `<section class="c f"><h2>Satış yaz</h2><label>Hangisini sattın?<select id="satv">${S.c.map(h => `<option value="${esc(h.id)}">${esc(h.s)} (elinde ${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 8 }).format(h.q)})</option>`).join('')}</select></label><label>Sattığın adet<input id="ad" inputmode="decimal"></label><button class="ufak" data-ac="tumu" style="justify-self:start">Hepsini sattım</button><label>Eline geçen para (₺)<input id="od" inputmode="decimal"></label><p class="m" id="oto">Adedi yazınca şimdiki fiyattan kendisi hesaplanır. Üstüne yazabilirsin.</p><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="sattamam">Kaydet</button><button class="g" data-ac="vaz">Vazgeç</button></div></section>`;
  return `<section class="c f"><h2>Elle ekle</h2><label>Hisse veya coin<input id="ara" autocomplete="off" autocapitalize="off" autocorrect="off"></label><div id="on"></div><label>Adet<input id="ad" inputmode="decimal"></label><label>Toplam ödediğin para (₺)<input id="od" inputmode="decimal"></label><p class="m" id="oto">Adedi yazınca şimdiki fiyattan kendisi hesaplanır. Üstüne yazabilirsin.</p><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="ekletamam">Ekle</button><button class="g" data-ac="vaz">Vazgeç</button></div></section>`;
}
function vBildirim() {
  if (!uygulama) return `<section class="c"><h2>Önce ana ekrana ekle</h2><p>Safari'de Paylaş düğmesine bas, "Ana Ekrana Ekle"yi seç. Sonra yeni simgeden aç, bildirimleri oradan açacaksın.</p></section>`;
  if (!('PushManager' in window)) return '<p class="n">Bu iPhone sürümü bildirimleri desteklemiyor. iOS 16.4 veya üstü gerekir.</p>';
  if (!S.abone) return `<section class="c"><h2>Saatlik bildirimi aç</h2><p class="m">Her saat başı bir bildirim gelir.${Notification.permission === 'denied' ? ' İzin kapalı. Ayarlar, Bildirimler, Pusula yolundan aç.' : ''}</p><button class="b" data-ac="bildirim">Bildirimleri aç</button><p class="dn" id="hb" role="alert"></p></section>`;
  return S.gizle ? '' : `<section class="c"><h2>Son adım: bildirim kodu</h2><div class="ad1"><i>1</i><div><p>Kodu kopyala.</p><button class="b" data-ac="kopya">Kodu kopyala</button></div></div><div class="ad1"><i>2</i><div><p><a href="${GIZLI}" target="_blank" rel="noopener" style="color:var(--b)">GitHub sayfasını aç</a>. Name yerine <b>PUSULA</b> yaz, Secret yerine kodu yapıştır, "Add secret"a bas.</p><button class="g" data-ac="gizle">Yaptım</button></div></div><p class="m">Kodu başka yere yapıştırma. Kodu bilen sana bildirim gönderebilir.</p></section>`;
}
function ciz() {
  document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-selected', b.dataset.s === S.sek)); const v = S.v, acik = [...ana.querySelectorAll('details[open]')].map(d => d.dataset.d);
  const vr = S.varlik && !S.form, eski = v && Date.now() - v.at > 100 * 6e4, iki = S.sek === 'mevcut' || S.sek === 'tahmin'; document.querySelector('header').hidden = !!vr;
  $('#bas').textContent = { mevcut: 'Mevcut hisseler ve coinler', tahmin: 'Tahminler', analiz: 'Analiz', haber: 'Haberler' }[S.sek];
  $('#alt').textContent = S.sek === 'analiz' ? (S.L ? `Günlük analiz, ${new Date(S.L.at).toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}` : '') : !iki || !v ? '' : eski ? `Son analiz ${saat(v.at)}. Eski kaldı, yeni bildirim gelmedi.` : `${saat(v.at)} analizi, ${saat(v.bitis)} saatine kadar geçerli`;
  const ilk = () => `<section class="c"><h2>İlk analiz bekleniyor</h2><p class="m">Bildirimleri açtıktan sonra, saat başındaki ilk bildirimle birlikte gelir.</p>${S.sek === 'mevcut' ? '<div class="a"><button class="g" data-ac="kod">Cüzdan kodunu yapıştır</button></div>' : ''}</section>`;
  ana.innerHTML = (S.hata ? `<p class="n">${S.hata}</p>` : '') + (S.form ? vForm() : vr ? vVarlik() : S.sek === 'mevcut' ? vBildirim() + (v ? vMevcut() : ilk()) : S.sek === 'tahmin' ? (v ? vTahmin() : ilk()) : S.sek === 'analiz' ? vAnaliz() : vHaber()) + (v && !S.form && S.sek !== 'haber' ? '<p class="son">Yatırım tavsiyesi değildir.</p>' : '');
  acik.forEach(k => { const d = ana.querySelector(`[data-d="${k}"]`); if (d) d.open = true; });
  if (S.form === 'ekle' || S.form === 'sat') { S.elle = false; S.sec = null; $('#ad').oninput = otoTutar; $('#od').oninput = e => { S.elle = !!e.target.value.trim(); if (S.elle) $('#oto').textContent = 'Senin yazdığın tutar kullanılacak. Silersen yeniden hesaplanır.'; else otoTutar(); }; }
  if (S.form === 'sat') { const f = () => { S.sec = S.m.get($('#satv').value) || null; otoTutar(); if (S.sec) anlik(S.sec); }; $('#satv').onchange = f; f(); }
  if ($('#ara2')) { $('#ara2').oninput = e => { S.ara = e.target.value; S.adet = 40; $('#lis').innerHTML = satirlar(); }; $('#sirala').onchange = e => { S.sira = e.target.value; S.adet = 40; $('#lis').innerHTML = satirlar(); }; }
  if ($('#gr')) { const g = $('#gr'), f = e => { const q = S.gr, r = g.getBoundingClientRect(), i = Math.max(0, Math.min(q.c.length - 1, Math.round((e.clientX - r.left) / r.width * q.W / (q.X(1) - q.X(0))))), l = $('#gi'); l.style.display = ''; l.setAttribute('x1', q.X(i)); l.setAttribute('x2', q.X(i)); $('#go').textContent = `${gunT(q.t[i])}: ${fiyat(q.c[i], q.cur)}`; }; g.onpointerdown = f; g.onpointermove = f; }
  if (S.anim && S.sek === 'mevcut' && $('#top')) { S.anim = false; say($('#top')); }
  if (S.form === 'ekle') { $('#ara').oninput = e => { S.sec = null; otoTutar(); const q = fd(e.target.value.trim()); $('#on').innerHTML = !q ? '' : [...S.m.values()].filter(a => fd(a.s + ' ' + a.n).includes(q)).sort((x, y) => sira(y, q) - sira(x, q)).slice(0, 5).map(a => `<button class="lk" style="display:block;width:100%" data-sec="${esc(a.id)}"><b>${esc(a.s)}</b> ${esc(a.n)}</button>`).join('') || '<p class="m">Bulunamadı.</p>'; }; }
}
/* Toplam değer ilk açılışta sıfırdan sayarak gelir. */
function say(el) { const T = +el.dataset.t; if (!(T > 0) || matchMedia('(prefers-reduced-motion: reduce)').matches) return; const t0 = performance.now(), f = t => { const x = Math.min(1, (t - t0) / 900); if (!el.isConnected) return; el.textContent = tl(T * (1 - (1 - x) ** 3)); if (x < 1) requestAnimationFrame(f); }; requestAnimationFrame(f); }
/* Elle eklemede tutar: kullanıcı kendisi yazmadıysa şimdiki fiyattan doldurulur. */
function otoTutar() {
  const od = $('#od'), a = S.sec, q = sayi($('#ad')?.value || ''); if (!od || S.elle) return; const k = a && (a.c === 'TRY' ? 1 : S.v?.kur?.USD), t = a && a.p > 0 && k > 0 && q > 0 ? q * a.p * k : NaN;
  od.value = t > 0 ? nf(2, t) : ''; $('#oto').textContent = t > 0 ? `Şimdiki fiyattan hesaplandı: 1 ${a.s} = ${tl(a.p * k)}. Farklı fiyattan ${S.form === 'sat' ? 'sattıysan' : 'aldıysan'} üstüne yaz.` : a && !(a.p > 0 && k > 0) ? 'Bu varlığın fiyatı telefonda yok, tutarı kendin yaz.' : 'Adedi yazınca şimdiki fiyattan kendisi hesaplanır. Üstüne yazabilirsin.';
}
async function anlik(a) { if (!a.id.startsWith('K:')) return; try { const r = await (await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbol=' + encodeURIComponent(a.id.slice(2) + 'USDT'))).json(); if (+r.price > 0) { a.p = +r.price; if (S.sec === a) otoTutar(); } } catch { /* son fiyat kalır */ } }
const gir = () => { scrollTo(0, 0); ana.classList.remove('gir'); void ana.offsetWidth; ana.classList.add('gir'); };
const kaydet = async c => { await Depo.yaz('cuzdan', c); S.c = c; };
async function aboneOl() {
  const n = await Notification.requestPermission(); if (n !== 'granted') { ciz(); return; } const r = await navigator.serviceWorker.ready, eski = await r.pushManager.getSubscription(); let a = await Depo.oku('anahtar');
  if (!a || !eski) { // imza anahtarı bu telefonda üretilir, yalnızca GitHub'daki gizli değere girer
    if (eski) await eski.unsubscribe(); const c = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']), ham = new Uint8Array(await crypto.subtle.exportKey('raw', c.publicKey)), b64 = btoa(String.fromCharCode(...ham)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=/g, '');
    const s = await r.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: ham }); a = { acik: b64, gizli: (await crypto.subtle.exportKey('jwk', c.privateKey)).d }; await Depo.yaz('anahtar', a); S.abone = s;
  } else S.abone = eski; S.anahtar = a; S.gizle = false; await Depo.yaz('gonderdi', false); ciz();
}
document.addEventListener('click', async e => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset, he = t => { $('#he').textContent = t; };
  if (d.s) { S.sek = d.s; S.form = S.varlik = null; ciz(); gir(); }
  else if (d.sec) { S.sec = S.m.get(d.sec); $('#ara').value = S.sec.s + ' ' + S.sec.n; $('#on').innerHTML = ''; $('#ad').focus(); otoTutar(); anlik(S.sec); }
  else if (d.cik) { await kaydet(S.c.filter((_, i) => i !== +d.cik)); if (!S.c.length) S.form = null; ciz(); }
  else if (d.ac === 'bildirim') aboneOl().catch(x => { console.error(x); $('#hb').textContent = 'Bildirim açılamadı. Uygulamayı kapatıp yeniden dene.'; });
  else if (d.ac === 'kopya') { try { await navigator.clipboard.writeText(btoa(JSON.stringify({ ...S.anahtar, abone: S.abone }))); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı, yeniden dene'; } }
  else if (d.ac === 'gizle') { S.gizle = true; await Depo.yaz('gonderdi', true); ciz(); }
  else if (d.ac === 'goster') { S.gizle = false; S.form = null; ciz(); gir(); }
  else if (d.ac === 'vaz') { S.form = null; ciz(); gir(); }
  else if (d.ac === 'kodtamam') { try { const l = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#kod').value.trim().replace(/^.*#c=/s, '').replace(/\s/g, '')), c => c.charCodeAt(0)))); if (!Array.isArray(l) || !l.every(h => typeof h[0] === 'string' && h[2] > 0 && h[3] >= 0)) throw 0; await kaydet(l.map(([id, s, q, m]) => ({ id, s: String(s), q, m }))); S.form = null; ciz(); canli(); } catch { he('Kod okunamadı. Bilgisayardan yeniden kopyala.'); } }
  else if (d.ac === 'ekletamam') { const q = sayi($('#ad').value), m = sayi($('#od').value); if (!S.sec) return he('Listeden bir hisse veya coin seç.'); if (!(q > 0)) return he('Adedi yaz.'); if (!(m > 0)) return he('Ödediğin toplam parayı yaz.'); const i = S.c.findIndex(h => h.id === S.sec.id), c = [...S.c]; if (i >= 0) c[i] = { ...c[i], q: c[i].q + q, m: c[i].m + m }; else c.push({ id: S.sec.id, s: S.sec.s, q, m }); await kaydet(c); S.sec = S.form = S.varlik = null; S.sek = 'mevcut'; ciz(); gir(); canli(); }
  else if (d.v) { S.geri = scrollY; S.varlik = d.v; S.vade = null; S.uz.hata = ''; ciz(); gir(); canli(); }
  else if (d.ac === 'geri') { S.varlik = null; ciz(); scrollTo(0, S.geri || 0); }
  else if (d.vade) { S.vade = +d.vade; ciz(); }
  else if (d.ar) { S.ar = +d.ar; ciz(); }
  else if (d.grup) { S.grup = +d.grup; S.adet = 40; ciz(); }
  else if (d.konu) { S.konu = d.konu; ciz(); }
  else if (d.ac === 'daha') { S.adet += 40; $('#lis').innerHTML = satirlar(); }
  else if (d.ac === 'yeniden') { for (const k in S.uz) if (k.startsWith('son')) delete S.uz[k]; S.uz.hata = ''; ciz(); }
  else if (d.ac === 'toksil') { S.form = null; S.varlik = null; S.sek = 'analiz'; S.tok = null; S.uz = {}; await Depo.yaz('okuma', null); ciz(); gir(); }
  else if (d.ac === 'toktamam') { const t = $('#tok').value.trim(); if (!/^(github_pat_|ghp_)\w{20,}$/.test(t)) return he('Bu bir GitHub anahtarına benzemiyor. github_pat_ ile başlamalı.'); b.disabled = true; b.textContent = 'Deneniyor…'; S.tok = t; S.uz = {};
    try { S.L = await uzak('analiz', 'liste.json', 0); S.Lm = new Map(S.L.liste.map(x => [x[0], x])); await Depo.yaz('okuma', t); ciz(); gir(); } catch { S.tok = null; b.disabled = false; b.textContent = 'Kaydet'; he(S.uz.hata); } }
  else if (d.ac === 'tumu') { const h = S.c.find(x => x.id === $('#satv').value); if (h) { $('#ad').value = new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 12, useGrouping: false }).format(h.q); otoTutar(); } }
  else if (d.ac === 'sattamam') { const i = S.c.findIndex(x => x.id === $('#satv').value), h = S.c[i], q = sayi($('#ad').value), m = sayi($('#od').value); if (!h) return; if (!(q > 0)) return he('Adedi yaz.'); if (q > h.q * (1 + 1e-9)) return he('Elinde bu kadar yok.'); if (!(m >= 0)) return he('Eline geçen parayı yaz.');
    const pay = h.m * Math.min(1, q / h.q), kal = h.q - q, c = [...S.c]; if (kal > h.q * 1e-9) c[i] = { ...h, q: kal, m: h.m - pay }; else c.splice(i, 1); S.gercek += m - pay; await Depo.yaz('gercek', S.gercek); await kaydet(c); S.form = null; ciz(); gir(); }
  else if (d.ac === 'ekle' && S.varlik) { const a = S.m.get(S.varlik); S.form = 'ekle'; ciz(); gir(); S.sec = a; $('#ara').value = a.s + ' ' + a.n; otoTutar(); anlik(a); }
  else if (d.ac) { S.form = d.ac; ciz(); gir(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.form) yukle(); });
setInterval(canli, 15e3); 
if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', () => { S.form = null; yukle(); }); try { const r = await navigator.serviceWorker.register('sw.js'); S.abone = r.pushManager ? await r.pushManager.getSubscription() : null; S.gizle = await Depo.oku('gonderdi'); S.anahtar = await Depo.oku('anahtar'); if (!S.anahtar) S.abone = null; } catch (e) { console.error(e); } }
navigator.storage?.persist?.(); 
if (location.hash.startsWith('#c=')) { S.sek = 'mevcut'; if (!uygulama) { const kod = decodeURIComponent(location.hash.slice(3)); ana.innerHTML = '<section class="c"><h2>Cüzdan kodun hazır</h2><p>Kopyala, sonra ana ekrandaki Pusula uygulamasını açıp "Kodu yapıştır" de.</p><button class="b" id="kk">Kodu kopyala</button></section>'; $('#kk').onclick = async e => { await navigator.clipboard.writeText(kod); e.target.textContent = 'Kopyalandı'; }; return; } }
if (S.c.length) S.konu = 'benim';
ciz(); yukle();
})();
