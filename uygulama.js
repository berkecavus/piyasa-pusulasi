(async () => {
'use strict';
const $ = s => document.querySelector(s), ana = $('#ana'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (d, x) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x), CUR = { TRY: '₺', USD: '$' };
const fiyat = (x, c) => (CUR[c] || '') + (Math.abs(x) >= 1 ? nf(2, x) : new Intl.NumberFormat('tr-TR', { maximumSignificantDigits: 4 }).format(x)) + (CUR[c] ? '' : ' ' + c), tl = x => (x < 0 ? '−' : '') + '₺' + nf(Math.abs(x) >= 1000 ? 0 : 2, Math.abs(x)), arti = x => (x > 0 ? '+' : '') + tl(x);
const yuz = (x, d) => (x > 0 ? '+' : x < 0 ? '−' : '') + '%' + nf(d, Math.abs(x) * 100), saat = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), ton = x => x > 0 ? 'up' : x < 0 ? 'dn' : '';
const GIZLI = 'https://github.com/berkecavus/pusula-hesap/settings/secrets/actions/new'; // yalnızca sahibine açılır
const G = { kripto: 'Coinler', bist: 'Borsa İstanbul' }, uygulama = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const fd = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
const S = { sek: 'mevcut', v: null, m: new Map(), c: (await Depo.oku('cuzdan').catch(() => null)) || [], form: null, hata: '', abone: null };

const sayi = s => { s = String(s).replace(/[\s₺$]/g, ''); if (!s) return NaN; if (s.includes(',')) return +s.replace(/\./g, '').replace(',', '.'); return /^[1-9]\d{0,2}(\.\d{3})+$/.test(s) ? +s.replace(/\./g, '') : +s; };
/* Analiz yalnızca bildirimle gelir ve telefonda saklanır; ekran hiçbir sunucudan analiz istemez. */
async function yukle() {
  const z = await Depo.oku('son').catch(() => null); S.v = cozumle(z); S.m = new Map((S.v ? S.v.varlik : cozumle({ e: {} }).varlik).map(a => [a.id, a])); S.hata = z?.uyumsuz ? 'Uygulama eski kalmış. Kapatıp mobil veriyle yeniden aç.' : ''; if (!S.form) ciz(); canli();
}
/* Coin fiyatları doğrudan Binance'ten yenilenir. Yalnızca coin kodları istenir, adet gönderilmez. */
async function canli() {
  if (!S.v || document.hidden) return; const l = [...new Set([...S.c.map(h => h.id), ...['ust', 'alt'].flatMap(y => S.v.liste.kripto?.[y] || [])])].filter(id => id.startsWith('K:') && S.m.has(id)); if (!l.length) return;
  try { const r = await (await fetch('https://data-api.binance.vision/api/v3/ticker/price?symbols=' + encodeURIComponent(JSON.stringify(l.map(i => i.slice(2) + 'USDT'))))).json(); for (const x of r) { const a = S.m.get('K:' + x.symbol.slice(0, -4)); a.p = +x.price; } if (!S.form) ciz(); } catch { /* son fiyat kalır */ }
}
function vMevcut() {
  const v = S.v, r = S.c.map((h, i) => { const a = S.m.get(h.id), k = a ? (a.c === 'TRY' ? 1 : a.c === 'USD' ? v.kur.USD : NaN) : NaN, d = a && a.p > 0 ? h.q * a.p * k : NaN; return { h, i, a, d, kz: d - h.m, k: karar(a, v) }; }), ok = r.filter(x => x.d > 0), T = ok.reduce((s, x) => s + x.d, 0), M = ok.reduce((s, x) => s + x.h.m, 0), sat = r.filter(x => x.k.k === 'SAT').length;
  if (!r.length) return `<section class="c"><h2>Cüzdanın bu telefonda boş</h2><p class="m">Bilgisayardaki programda Cüzdanım ekranından "Telefona aktar" de, çıkan kodu buraya yapıştır. İstersen elle de ekleyebilirsin.</p><div class="a"><button class="b" data-ac="kod">Kodu yapıştır</button><button class="g" data-ac="ekle">Elle ekle</button></div></section>`;
  return `<section class="c"><div class="s num"><div><span class="m">Şimdiki değeri</span><b>${tl(T)}</b></div><div><span class="m">Kâr / zarar</span><b class="${ton(T - M)}">${arti(T - M)}</b></div></div><p>${sat ? `${sat} varlık için sat işareti var.` : 'Şu an sat işareti yok.'}</p></section>
  <section class="c"><h2>${saat(v.at)} ile ${saat(v.bitis)} arası</h2><div>${r.map(x => `<div class="r num"><b>${esc(x.h.s)}</b><span class="k ${x.k.k}">${{ kapali: 'Kapalı', yok: '–' }[x.k.k] || x.k.k}</span><span class="m">${esc(x.k.neden)}${x.a?.e != null && x.k.k !== 'kapali' ? `. Beklenen ${yuz(x.a.e, 2)}` : ''}</span><span>${x.d > 0 ? `${tl(x.d)}<br><span class="${ton(x.kz)}">${yuz(x.d / x.h.m - 1, 1)}</span>` : '–'}</span></div>`).join('')}</div></section>
  <p class="m">"Sat", beklenen düşüş %0,2 komisyondan büyükse çıkar. Geçmişte bu durumlar satanın lehine sonuçlandı, ama çok seyrektir. "Al" için 2 saatte işe yarayan bir işaret bulamadım, bu yüzden al yazmaz.</p>
  <div class="a">${S.abone && S.gizle ? '<button class="g" data-ac="goster">Bildirim kodu</button>' : ''}<button class="g" data-ac="kod">Cüzdanı yenile</button><button class="g" data-ac="ekle">Elle ekle</button><button class="g" data-ac="sil">Varlık çıkar</button></div>`;
}
function vTahmin() {
  const v = S.v, sat = (id, up) => { const a = S.m.get(id); return `<div class="r num"><b>${esc(a.s)}</b><b class="${up ? 'up' : 'dn'}">${yuz(a.e, 2)}</b><span class="m">${esc(a.n === a.s ? '' : a.n)}</span><span class="m">${fiyat(a.p, a.c)}</span></div>`; };
  const gec = (g, y) => { const t = v.test[g], c = v.canli[g]?.[y]; return `<p class="m">Geçmiş testte bu listenin ${y === 'ust' ? `%${nf(0, t.ust.u * 100)} kadarı yükseldi` : `%${nf(0, 100 - t.alt.u * 100)} kadarı düştü`}, hepsinde bu oran %${nf(0, y === 'ust' ? t.hep.u * 100 : 100 - t.hep.u * 100)}.${c && c.n >= 20 ? ` Uygulama kurulduğundan beri: %${nf(0, (y === 'ust' ? c.u / c.n : 1 - c.u / c.n) * 100)} (${c.n} tahmin).` : ''}</p>`; };
  const kart = y => `<section class="c"><h2>En çok ${y === 'ust' ? 'yükselmesi' : 'düşmesi'} beklenenler</h2>${['kripto', 'bist'].map(g => { const l = v.liste[g]; if (!l) return `<div><b>${G[g]}</b><p class="m">${{ kapali: 'Borsa kapalı. Fiyatlar açılışa kadar değişmez.', yakin: 'Kapanışa 2 saatten az kaldı, tahmin yapılmıyor.', yeni: 'Borsa yeni açıldı, ilk tahmin bir saat içinde gelir.' }[v.durum[g]] || 'Bu saat için veri alınamadı.'}</p></div>`; return `<div><b>${G[g]}</b>${l[y].map(id => sat(id, S.m.get(id).e > 0)).join('')}${gec(g, y)}</div>`; }).join('')}</section>`;
  return `<p>Tahminler ${saat(v.at)} ile ${saat(v.bitis)} arası içindir.</p>${kart('ust')}${kart('alt')}<p class="m">Yüzdeler 2 saatte beklenen ortalama harekettir. Çoğu %0,2 al-sat komisyonundan küçük olduğu için bu listeyle sürekli al-sat yapmak para kaybettirir. ABD hisselerinde 2 saatlik sıralama işe yaramadığı için listede yoklar.</p>`;
}
function vForm() {
  const f = S.form;
  if (f === 'kod') return `<section class="c f"><h2>Cüzdan kodunu yapıştır</h2><textarea id="kod" rows="4" aria-label="Cüzdan kodu"></textarea><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="kodtamam">Aktar</button><button class="g" data-ac="vaz">Vazgeç</button></div><p class="m">Bu işlem telefondaki listeyi değiştirir. Cüzdanın internete yüklenmez.</p></section>`;
  if (f === 'sil') return `<section class="c"><h2>Hangisi çıkarılsın?</h2>${S.c.map((h, i) => `<div class="bar"><b>${esc(h.s)}</b><button class="g" data-cik="${i}">Çıkar</button></div>`).join('')}<button class="g" data-ac="vaz">Bitti</button></section>`;
  return `<section class="c f"><h2>Elle ekle</h2><label>Hisse veya coin<input id="ara" autocomplete="off" autocapitalize="off" autocorrect="off"></label><div id="on"></div><label>Adet<input id="ad" inputmode="decimal"></label><label>Toplam ödediğin para (₺)<input id="od" inputmode="decimal"></label><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="ekletamam">Ekle</button><button class="g" data-ac="vaz">Vazgeç</button></div></section>`;
}
function vBildirim() {
  if (!uygulama) return `<section class="c"><h2>Önce ana ekrana ekle</h2><p>Safari'de Paylaş düğmesine bas, "Ana Ekrana Ekle"yi seç. Sonra yeni simgeden aç, bildirimleri oradan açacaksın.</p></section>`;
  if (!('PushManager' in window)) return '<p class="n">Bu iPhone sürümü bildirimleri desteklemiyor. iOS 16.4 veya üstü gerekir.</p>';
  if (!S.abone) return `<section class="c"><h2>Saatlik bildirimi aç</h2><p class="m">Her saat başı bir bildirim gelir.${Notification.permission === 'denied' ? ' İzin kapalı. Ayarlar, Bildirimler, Pusula yolundan aç.' : ''}</p><button class="b" data-ac="bildirim">Bildirimleri aç</button><p class="dn" id="hb" role="alert"></p></section>`;
  return S.gizle ? '' : `<section class="c"><h2>Son adım: bildirim kodu</h2><p>1. Kodu kopyala.</p><button class="b" data-ac="kopya">Kodu kopyala</button><p>2. <a href="${GIZLI}" target="_blank" rel="noopener" style="color:var(--b)">GitHub sayfasını aç</a>. Name yerine <b>PUSULA</b> yaz, Secret yerine kodu yapıştır, "Add secret"a bas.</p><p class="m">Kodu başka yere yapıştırma. Kodu bilen sana bildirim gönderebilir.</p><button class="g" data-ac="gizle">Yaptım</button></section>`;
}
function ciz() {
  document.querySelectorAll('[data-s]').forEach(b => b.setAttribute('aria-selected', b.dataset.s === S.sek)); const v = S.v;
  $('#bas').textContent = v ? `Saat ${saat(v.at)} analizi` : 'Piyasa Pusulası'; const eski = v && Date.now() - v.at > 100 * 6e4; $('#alt').textContent = !v ? '' : eski ? 'Bu analiz eski, yeni bildirim gelmedi.' : `${saat(v.bitis)}'e kadar geçerli. Yatırım tavsiyesi değildir.`.replace("'e kadar", ' saatine kadar');
  ana.innerHTML = (S.hata ? `<p class="n">${S.hata}</p>` : '') + (S.form ? vForm() : (S.sek === 'mevcut' ? vBildirim() : '') + (v ? (S.sek === 'mevcut' ? vMevcut() : vTahmin()) : S.form ? '' : `<section class="c"><h2>İlk analiz bekleniyor</h2><p class="m">Bildirimleri açtıktan sonra, saat başındaki ilk bildirimle birlikte gelir.</p>${S.sek === 'mevcut' ? '<div class="a"><button class="g" data-ac="kod">Cüzdan kodunu yapıştır</button></div>' : ''}</section>`));
  if (S.form === 'ekle') { let sec = null; $('#ara').oninput = e => { sec = S.sec = null; const q = fd(e.target.value.trim()); $('#on').innerHTML = !q ? '' : [...S.m.values()].filter(a => fd(a.s + ' ' + a.n).includes(q)).sort((x, y) => (fd(y.s).startsWith(q) || fd(y.n).startsWith(q)) - (fd(x.s).startsWith(q) || fd(x.n).startsWith(q))).slice(0, 5).map(a => `<button class="lk" style="display:block;width:100%" data-sec="${esc(a.id)}"><b>${esc(a.s)}</b> ${esc(a.n)}</button>`).join('') || '<p class="m">Bulunamadı.</p>'; }; }
}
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
  if (d.s) { S.sek = d.s; S.form = null; ciz(); scrollTo(0, 0); }
  else if (d.sec) { S.sec = S.m.get(d.sec); $('#ara').value = S.sec.s + ' ' + S.sec.n; $('#on').innerHTML = ''; $('#ad').focus(); }
  else if (d.cik) { await kaydet(S.c.filter((_, i) => i !== +d.cik)); if (!S.c.length) S.form = null; ciz(); }
  else if (d.ac === 'bildirim') aboneOl().catch(x => { console.error(x); $('#hb').textContent = 'Bildirim açılamadı. Uygulamayı kapatıp yeniden dene.'; });
  else if (d.ac === 'kopya') { try { await navigator.clipboard.writeText(btoa(JSON.stringify({ ...S.anahtar, abone: S.abone }))); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı, yeniden dene'; } }
  else if (d.ac === 'gizle') { S.gizle = true; await Depo.yaz('gonderdi', true); ciz(); }
  else if (d.ac === 'goster') { S.gizle = false; ciz(); scrollTo(0, 0); }
  else if (d.ac === 'vaz') { S.form = null; ciz(); }
  else if (d.ac === 'kodtamam') { try { const l = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#kod').value.trim().replace(/^.*#c=/s, '').replace(/\s/g, '')), c => c.charCodeAt(0)))); if (!Array.isArray(l) || !l.every(h => typeof h[0] === 'string' && h[2] > 0 && h[3] >= 0)) throw 0; await kaydet(l.map(([id, s, q, m]) => ({ id, s: String(s), q, m }))); S.form = null; ciz(); canli(); } catch { he('Kod okunamadı. Bilgisayardan yeniden kopyala.'); } }
  else if (d.ac === 'ekletamam') { const q = sayi($('#ad').value), m = sayi($('#od').value); if (!S.sec) return he('Listeden bir hisse veya coin seç.'); if (!(q > 0)) return he('Adedi yaz.'); if (!(m > 0)) return he('Ödediğin toplam parayı yaz.'); const i = S.c.findIndex(h => h.id === S.sec.id), c = [...S.c]; if (i >= 0) c[i] = { ...c[i], q: c[i].q + q, m: c[i].m + m }; else c.push({ id: S.sec.id, s: S.sec.s, q, m }); await kaydet(c); S.sec = null; S.form = null; ciz(); canli(); }
  else if (d.ac) { S.form = d.ac; ciz(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.form) yukle(); });
setInterval(canli, 15e3); 
if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', () => { S.form = null; yukle(); }); try { const r = await navigator.serviceWorker.register('sw.js'); S.abone = r.pushManager ? await r.pushManager.getSubscription() : null; S.gizle = await Depo.oku('gonderdi'); S.anahtar = await Depo.oku('anahtar'); if (!S.anahtar) S.abone = null; } catch (e) { console.error(e); } }
navigator.storage?.persist?.(); 
if (location.hash.startsWith('#c=')) { S.sek = 'mevcut'; if (!uygulama) { const kod = decodeURIComponent(location.hash.slice(3)); ana.innerHTML = '<section class="c"><h2>Cüzdan kodun hazır</h2><p>Kopyala, sonra ana ekrandaki Pusula uygulamasını açıp "Kodu yapıştır" de.</p><button class="b" id="kk">Kodu kopyala</button></section>'; $('#kk').onclick = async e => { await navigator.clipboard.writeText(kod); e.target.textContent = 'Kopyalandı'; }; return; } }
ciz(); yukle();
})();
