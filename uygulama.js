(async () => {
'use strict';
const $ = s => document.querySelector(s), ana = $('#ana'), esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nf = (d, x) => new Intl.NumberFormat('tr-TR', { minimumFractionDigits: d, maximumFractionDigits: d }).format(x), CUR = { TRY: '₺', USD: '$' };
const fiyat = (x, c) => (CUR[c] || '') + (Math.abs(x) >= 1 ? nf(2, x) : new Intl.NumberFormat('tr-TR', { maximumSignificantDigits: 4 }).format(x)) + (CUR[c] ? '' : ' ' + c), tl = x => (x < 0 ? '−' : '') + '₺' + nf(Math.abs(x) >= 1000 ? 0 : 2, Math.abs(x)), arti = x => (x > 0 ? '+' : '') + tl(x);
const yuz = (x, d) => (x > 0 ? '+' : x < 0 ? '−' : '') + '%' + nf(d, Math.abs(x) * 100), saat = t => new Date(t).toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' }), ton = x => x > 0 ? 'up' : x < 0 ? 'dn' : '';
const GIZLI = 'https://github.com/berkecavus/pusula-hesap/settings/secrets/actions/new'; // yalnızca sahibine açılır
const G = { kripto: 'Coinler', bist: 'Borsa İstanbul' }, uygulama = navigator.standalone || matchMedia('(display-mode: standalone)').matches;
const fd = s => s.toLocaleLowerCase('tr').replace(/ı/g, 'i').normalize('NFD').replace(/\p{M}/gu, '');
const sira = (a, q) => { const s = fd(a.s), n = fd(a.n); return s === q || n === q ? 3 : s.startsWith(q) || n.startsWith(q) ? 2 : 1; };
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
const ik = d => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`, OK = 'M9 6l6 6-6 6', YUK = 'M7 17L17 7M9 7h8v8', DUS = 'M7 7l10 10M17 9v8H9';
const RENK = ['#2f6fd0', '#7a52c7', '#0f7f78', '#b4532a', '#a83a72', '#4a5f7d'], av = s => `<span class="av" aria-hidden="true" style="background:${RENK[[...s].reduce((t, c) => t * 31 + c.charCodeAt(0) >>> 0, 7) % RENK.length]}">${esc(s.slice(0, 2))}</span>`;
const menu = (ac, b, m) => `<button class="mn" data-ac="${ac}"><span><b>${b}</b><span class="m">${m}</span></span>${ik(OK)}</button>`;
function vMevcut() {
  const v = S.v, r = S.c.map(h => { const a = S.m.get(h.id), k = a ? (a.c === 'TRY' ? 1 : a.c === 'USD' ? v.kur.USD : NaN) : NaN, d = a && a.p > 0 ? h.q * a.p * k : NaN; return { h, a, d, kz: d - h.m, k: karar(a, v) }; }), ok = r.filter(x => x.d > 0), T = ok.reduce((s, x) => s + x.d, 0), M = ok.reduce((s, x) => s + x.h.m, 0), sat = r.filter(x => x.k.k === 'SAT').length;
  if (!r.length) return `<section class="c"><h2>Cüzdanını ekle</h2><p class="m">Bilgisayardaki programda Cüzdanım ekranından "Telefona aktar" de, çıkan kodu buraya yapıştır. İstersen elle de ekleyebilirsin.</p><div class="a"><button class="b" data-ac="kod">Kodu yapıştır</button><button class="g" data-ac="ekle">Elle ekle</button></div></section>`;
  r.sort((x, y) => (y.k.k === 'SAT') - (x.k.k === 'SAT') || (y.d || 0) - (x.d || 0));
  return `<section class="kasa num"><span>Şimdiki değeri</span><b>${tl(T)}</b><dl><div><dt>Yatırdığın</dt><dd>${tl(M)}</dd></div><div><dt>${T < M ? 'Zarar' : 'Kâr'}</dt><dd>${arti(T - M)} <small>${M ? yuz(T / M - 1, 1) : ''}</small></dd></div></dl></section>
  <section class="c"><div class="ust"><div><h2>2 saatlik karar</h2><p class="m">${sat ? `${sat} varlık için sat işareti var` : 'Şu an sat işareti yok'}</p></div><button class="ufak" data-ac="duzen">Düzenle</button></div><div>${r.map(x => `<div class="v num">${av(x.h.s)}<div><b>${esc(x.h.s)}</b><span class="m">${esc(x.a && x.a.n !== x.h.s ? x.a.n : '')}</span></div><div class="sag"><b>${x.d > 0 ? tl(x.d) : '–'}</b>${x.d > 0 && x.h.m > 0 ? `<span class="${ton(x.kz)}">${yuz(x.d / x.h.m - 1, 1)}</span>` : ''}</div><div class="kr"><span class="k ${x.k.k}">${{ kapali: 'Kapalı', yok: 'Veri yok' }[x.k.k] || x.k.k}</span><span>${esc(x.k.neden)}${x.a?.e != null && x.k.k !== 'kapali' ? ` (${yuz(x.a.e, 2)})` : ''}</span></div></div>`).join('')}</div></section>
  <details data-d="karar"><summary>Kararlar nasıl veriliyor?</summary><p>"Sat", beklenen düşüş %0,2 komisyondan büyükse çıkar. Geçmişte bu durumlar satanın lehine sonuçlandı, ama çok seyrektir.</p><p>"Al" için 2 saatte işe yarayan bir işaret bulamadım, bu yüzden al yazmaz.</p></details>`;
}
function vTahmin() {
  const v = S.v, G2 = ['kripto', 'bist'];
  const kart = g => {
    const l = v.liste[g]; if (!l) return `<section class="c"><h2>${G[g]}</h2><p class="m">${{ kapali: 'Borsa kapalı. Fiyatlar açılışa kadar değişmez.', yakin: 'Kapanışa 2 saatten az kaldı, tahmin yapılmıyor.', yeni: 'Borsa yeni açıldı, ilk tahmin bir saat içinde gelir.' }[v.durum[g]] || 'Bu saat için veri alınamadı.'}</p></section>`;
    const mx = Math.max(...l.ust.concat(l.alt).map(i => Math.abs(S.m.get(i).e))) || 1, t = v.test[g], c = y => v.canli[g]?.[y], canli = y => { const k = c(y); return k && k.n >= 20 ? ` Kurulumdan beri %${nf(0, (y === 'ust' ? k.u / k.n : 1 - k.u / k.n) * 100)} (${k.n} tahmin).` : ''; };
    const sut = y => `<div class="yon ${y === 'ust' ? 'y' : 'd'}"><h3 class="${y === 'ust' ? 'up' : 'dn'}">${ik(y === 'ust' ? YUK : DUS)}${y === 'ust' ? 'En çok yükseliş' : 'En çok düşüş'}</h3>${l[y].map(id => { const a = S.m.get(id), k = ton(a.e); return `<div class="t"><div><b class="ad">${esc(a.s)}</b><b class="${k}">${yuz(a.e, 2)}</b></div><div class="m">${fiyat(a.p, a.c)}</div><i class="${k}" style="width:${Math.round(Math.abs(a.e) / mx * 100)}%"></i></div>`; }).join('')}</div>`;
    return `<section class="c num"><h2>${G[g]}</h2><div class="iki">${sut('ust')}${sut('alt')}</div><p class="m">Geçmiş testte yükseliş listesinin %${nf(0, t.ust.u * 100)} kadarı yükseldi, düşüş listesinin %${nf(0, 100 - t.alt.u * 100)} kadarı düştü. Tüm varlıklarda bu oranlar %${nf(0, t.hep.u * 100)} ve %${nf(0, 100 - t.hep.u * 100)}.${canli('ust') && ` Yükseliş:${canli('ust')}`}${canli('alt') && ` Düşüş:${canli('alt')}`}</p></section>`;
  };
  return `${G2.map(kart).join('')}<p class="n">Yüzdeler 2 saatte beklenen ortalama harekettir. Çoğu %0,2 al-sat komisyonundan küçük, bu listeyle sürekli al-sat yapmak para kaybettirir.</p><details data-d="abd"><summary>ABD hisseleri neden yok?</summary><p>ABD hisselerinde 2 saatlik sıralama geçmiş testte işe yaramadı, bu yüzden listeye koymadım.</p></details>`;
}
function vForm() {
  const f = S.form;
  if (f === 'duzen') return `<section class="c"><h2>Cüzdanı düzenle</h2><div>${menu('ekle', 'Elle ekle', 'Yeni hisse veya coin gir')}${menu('kod', 'Bilgisayardan yenile', 'Telefona aktar kodunu yapıştır')}${menu('sil', 'Varlık çıkar', 'Listeden bir varlığı sil')}${S.abone && S.gizle ? menu('goster', 'Bildirim kodu', 'Kodu yeniden kopyala') : ''}</div><button class="g" data-ac="vaz">Geri</button></section>`;
  if (f === 'kod') return `<section class="c f"><h2>Cüzdan kodunu yapıştır</h2><textarea id="kod" rows="4" aria-label="Cüzdan kodu"></textarea><p class="dn" id="he" role="alert"></p><div class="a"><button class="b" data-ac="kodtamam">Aktar</button><button class="g" data-ac="vaz">Vazgeç</button></div><p class="m">Bu işlem telefondaki listeyi değiştirir. Cüzdanın internete yüklenmez.</p></section>`;
  if (f === 'sil') return `<section class="c"><h2>Hangisi çıkarılsın?</h2>${S.c.map((h, i) => `<div class="bar"><span class="bar">${av(h.s)}<b>${esc(h.s)}</b></span><button class="ufak" data-cik="${i}">Çıkar</button></div>`).join('')}<button class="g" data-ac="vaz">Bitti</button></section>`;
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
  $('#bas').textContent = S.sek === 'mevcut' ? 'Mevcut hisseler ve coinler' : 'Tahminler'; const eski = v && Date.now() - v.at > 100 * 6e4; $('#alt').textContent = !v ? '' : eski ? `Son analiz ${saat(v.at)}. Eski kaldı, yeni bildirim gelmedi.` : `${saat(v.at)} analizi, ${saat(v.bitis)} saatine kadar geçerli`;
  ana.innerHTML = (S.hata ? `<p class="n">${S.hata}</p>` : '') + (S.form ? vForm() : (S.sek === 'mevcut' ? vBildirim() : '') + (v ? (S.sek === 'mevcut' ? vMevcut() : vTahmin()) : S.form ? '' : `<section class="c"><h2>İlk analiz bekleniyor</h2><p class="m">Bildirimleri açtıktan sonra, saat başındaki ilk bildirimle birlikte gelir.</p>${S.sek === 'mevcut' ? '<div class="a"><button class="g" data-ac="kod">Cüzdan kodunu yapıştır</button></div>' : ''}</section>`)) + (v && !S.form ? '<p class="son">Yatırım tavsiyesi değildir.</p>' : '');
  acik.forEach(k => { const d = ana.querySelector(`[data-d="${k}"]`); if (d) d.open = true; });
  if (S.form === 'ekle') { S.elle = false; S.sec = null; $('#ad').oninput = otoTutar; $('#od').oninput = e => { S.elle = !!e.target.value.trim(); if (S.elle) $('#oto').textContent = 'Senin yazdığın tutar kullanılacak. Silersen yeniden hesaplanır.'; else otoTutar(); }; $('#ara').oninput = e => { S.sec = null; otoTutar(); const q = fd(e.target.value.trim()); $('#on').innerHTML = !q ? '' : [...S.m.values()].filter(a => fd(a.s + ' ' + a.n).includes(q)).sort((x, y) => sira(y, q) - sira(x, q)).slice(0, 5).map(a => `<button class="lk" style="display:block;width:100%" data-sec="${esc(a.id)}"><b>${esc(a.s)}</b> ${esc(a.n)}</button>`).join('') || '<p class="m">Bulunamadı.</p>'; }; }
}
/* Elle eklemede tutar: kullanıcı kendisi yazmadıysa şimdiki fiyattan doldurulur. */
function otoTutar() {
  const od = $('#od'), a = S.sec, q = sayi($('#ad')?.value || ''); if (!od || S.elle) return; const k = a && (a.c === 'TRY' ? 1 : S.v?.kur?.USD), t = a && a.p > 0 && k > 0 && q > 0 ? q * a.p * k : NaN;
  od.value = t > 0 ? nf(2, t) : ''; $('#oto').textContent = t > 0 ? `Şimdiki fiyattan hesaplandı: 1 ${a.s} = ${tl(a.p * k)}. Farklı fiyattan aldıysan üstüne yaz.` : a && !(a.p > 0 && k > 0) ? 'Bu varlığın fiyatı telefonda yok, tutarı kendin yaz.' : 'Adedi yazınca şimdiki fiyattan kendisi hesaplanır. Üstüne yazabilirsin.';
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
  if (d.s) { S.sek = d.s; S.form = null; ciz(); gir(); }
  else if (d.sec) { S.sec = S.m.get(d.sec); $('#ara').value = S.sec.s + ' ' + S.sec.n; $('#on').innerHTML = ''; $('#ad').focus(); otoTutar(); anlik(S.sec); }
  else if (d.cik) { await kaydet(S.c.filter((_, i) => i !== +d.cik)); if (!S.c.length) S.form = null; ciz(); }
  else if (d.ac === 'bildirim') aboneOl().catch(x => { console.error(x); $('#hb').textContent = 'Bildirim açılamadı. Uygulamayı kapatıp yeniden dene.'; });
  else if (d.ac === 'kopya') { try { await navigator.clipboard.writeText(btoa(JSON.stringify({ ...S.anahtar, abone: S.abone }))); b.textContent = 'Kopyalandı'; } catch { b.textContent = 'Kopyalanamadı, yeniden dene'; } }
  else if (d.ac === 'gizle') { S.gizle = true; await Depo.yaz('gonderdi', true); ciz(); }
  else if (d.ac === 'goster') { S.gizle = false; S.form = null; ciz(); gir(); }
  else if (d.ac === 'vaz') { S.form = null; ciz(); gir(); }
  else if (d.ac === 'kodtamam') { try { const l = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob($('#kod').value.trim().replace(/^.*#c=/s, '').replace(/\s/g, '')), c => c.charCodeAt(0)))); if (!Array.isArray(l) || !l.every(h => typeof h[0] === 'string' && h[2] > 0 && h[3] >= 0)) throw 0; await kaydet(l.map(([id, s, q, m]) => ({ id, s: String(s), q, m }))); S.form = null; ciz(); canli(); } catch { he('Kod okunamadı. Bilgisayardan yeniden kopyala.'); } }
  else if (d.ac === 'ekletamam') { const q = sayi($('#ad').value), m = sayi($('#od').value); if (!S.sec) return he('Listeden bir hisse veya coin seç.'); if (!(q > 0)) return he('Adedi yaz.'); if (!(m > 0)) return he('Ödediğin toplam parayı yaz.'); const i = S.c.findIndex(h => h.id === S.sec.id), c = [...S.c]; if (i >= 0) c[i] = { ...c[i], q: c[i].q + q, m: c[i].m + m }; else c.push({ id: S.sec.id, s: S.sec.s, q, m }); await kaydet(c); S.sec = null; S.form = null; ciz(); canli(); }
  else if (d.ac) { S.form = d.ac; ciz(); gir(); }
});
document.addEventListener('visibilitychange', () => { if (!document.hidden && !S.form) yukle(); });
setInterval(canli, 15e3); 
if ('serviceWorker' in navigator) { navigator.serviceWorker.addEventListener('message', () => { S.form = null; yukle(); }); try { const r = await navigator.serviceWorker.register('sw.js'); S.abone = r.pushManager ? await r.pushManager.getSubscription() : null; S.gizle = await Depo.oku('gonderdi'); S.anahtar = await Depo.oku('anahtar'); if (!S.anahtar) S.abone = null; } catch (e) { console.error(e); } }
navigator.storage?.persist?.(); 
if (location.hash.startsWith('#c=')) { S.sek = 'mevcut'; if (!uygulama) { const kod = decodeURIComponent(location.hash.slice(3)); ana.innerHTML = '<section class="c"><h2>Cüzdan kodun hazır</h2><p>Kopyala, sonra ana ekrandaki Pusula uygulamasını açıp "Kodu yapıştır" de.</p><button class="b" id="kk">Kodu kopyala</button></section>'; $('#kk').onclick = async e => { await navigator.clipboard.writeText(kod); e.target.textContent = 'Kopyalandı'; }; return; } }
ciz(); yukle();
})();
