/* Workspace: concept data, live prototype frames (store.html), shared cart and view routing. */
{
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CON = [
  { n: 'Modern Ramadan', ar: 'رمضان مودرن', c: '#0e4638', ct: '#fff', g: '#f8f4ea', k: '#14241f', h: '#0e4638', hb: '#fff', font: 'Alexandria', w: 300, wb: 300, body: 'Alexandria',
    idea: 'A calm gallery for homes that already have a style. One arch, thin gold lines and a lot of space, so each piece looks chosen.',
    pal: [['Emerald', '#0e4638', 'Buttons, footer'], ['Ivory', '#f8f4ea', 'Page'], ['Sand', '#efe8d8', 'Photo panels'], ['Antique gold', '#a9853f', 'Lines, badges'], ['Ink', '#14241f', 'Text']],
    type: 'Alexandria Light for headings, Regular for buttons. One family, few weights.',
    plus: ['Products are the only decoration, so new stock always fits', 'Clear category chapters with a fixed index on desktop', 'Quick to understand for first-time visitors'],
    minus: ['Needs excellent photography to feel premium', 'Less festive, so easier to scroll past in a feed'],
    exp: 'Slow, confident browsing by category. People come to pick one or two pieces, then see what goes with them.',
    btn: ['#0e4638', '#fff', 0], b2: ['transparent', '#0e4638', 0, '#a9853f'], prog: '#a9853f', step: ['transparent', '#14241f', 0, '#cfc4a9'], shape: 'Square corners, 1px gold lines, wide spacing. The arch appears once, in the hero.', add: 'ضيف للسلة',
    m: [1.43, 8, 7.8], s: [4, 4, 3, 3], d: ['Category chapters down one page', 'Image panel, thin text, outlined button', 'Tall gallery with a buy panel that stays in view', 'Light side drawer with matching pieces'] },
  { n: 'Authentic Egyptian Ramadan', ar: 'رمضان المصري الأصيل', c: '#a51d2a', ct: '#fff', g: '#fbf1dc', k: '#2a1a12', h: '#a51d2a', hb: '#fff', font: 'Cairo', w: 900, wb: 600, body: 'Cairo',
    idea: 'A walk through an old Cairo street on the first night. Khayamiya borders, paper bunting, shop doors as categories and a cart that is a paper receipt.',
    pal: [['Khayamiya red', '#a51d2a', 'Buttons, titles'], ['Night navy', '#15284f', 'Header, card buttons'], ['Fanous gold', '#e0a336', 'Accents, trust band'], ['Old paper', '#fbf1dc', 'Page'], ['Ink', '#2a1a12', 'Text']],
    type: 'Cairo Black for titles, SemiBold for text. Heavy, like painted shop signs. Prices use ٠١٢٣ numerals.',
    plus: ['Recognisably Egyptian before anyone reads a word', 'Patterns and signs give ads and packaging a ready identity', 'One dense product grid with a price tag on every card'],
    minus: ['Strong patterns need discipline when banners are added', 'The street photo pushes products lower on the phone'],
    exp: 'Like going down to the market: pick a door, fill the basket, read the receipt. Warm, quick and familiar.',
    btn: ['#a51d2a', '#fff', 0, '#e0a336'], b2: ['#15284f', '#fff', 0], prog: '#a51d2a', step: ['#e0a336', '#2a1a12', 0], shape: 'Square corners, double navy and gold frames, arched photo windows, flag-shaped price tags.', add: 'حطّها في السلة',
    m: [1.72, 8, 7.1], s: [5, 4, 4, 5], d: ['Shop doors, then one large grid', 'Framed arch, price tag, solid button', 'Three panels: story, framed photo, price ticket', 'Paper receipt with a torn edge'] },
  { n: 'Luxury Ramadan Nights', ar: 'ليالي رمضان الفاخرة', c: '#071d1b', ct: '#dcb871', g: '#071d1b', k: '#f3eadb', h: '#dcb871', hb: '#0b1f1c', font: 'Alexandria', w: 200, wb: 400, body: 'Cairo',
    idea: 'A night-time lookbook. Everything is dark except the brass, and each piece gets its own moment in the light.',
    pal: [['Night green', '#071d1b', 'Page'], ['Deep emerald', '#0d2b28', 'Panels'], ['Lit brass', '#dcb871', 'Buttons, prices'], ['Candle', '#f3eadb', 'Text']],
    type: 'Alexandria ExtraLight at large sizes for headings, Cairo for text and prices.',
    plus: ['The most memorable photography of the five', 'Makes brass and lighting products look expensive', 'Strong for gifts and premium boxes'],
    minus: ['Few products on screen, so it is slow to shop', 'Low-priced items feel out of place', 'Dark, thin type is harder to read outdoors'],
    exp: 'Closer to reading a magazine than shopping. People stay for the pictures, then use the index of all pieces to buy.',
    btn: ['#dcb871', '#0b1f1c', 0], b2: ['transparent', '#dcb871', 0, '#dcb871'], prog: '#dcb871', step: ['transparent', '#f3eadb', 0, '#7d7550'], shape: 'No boxes. Soft light behind each product, hairlines and full-width photos.', add: 'أضف للسلة',
    m: [2.16, 4, 11.1], s: [5, 2, 2, 3], d: ['Photo chapters, then an index of every piece', 'Lit product, small text link to add', 'Full-width stage with a buy bar beneath', 'Two-panel dark drawer'] },
  { n: 'Cozy Family Ramadan', ar: 'رمضان لمّة العيلة', c: '#a44e2d', ct: '#fff', g: '#f1dfc8', k: '#40261a', h: '#a44e2d', hb: '#fff', font: 'Tajawal', w: 900, wb: 500, body: 'Tajawal',
    idea: 'Decorating the house together. You shop by room, products sit on wooden shelves, and a checklist shows what each room still needs.',
    pal: [['Clay', '#a44e2d', 'Buttons, titles'], ['Oat', '#f1dfc8', 'Page'], ['Milk', '#fff7ea', 'Cards'], ['Olive', '#5c6335', 'In-cart state, progress'], ['Walnut', '#40261a', 'Text, footer']],
    type: 'Tajawal Black for titles, Medium for text. Rounded and friendly, slightly larger body text.',
    plus: ['Answers "what do I need?" for people without a plan', 'Room lists are a natural way to sell several items', 'The bottom tab bar feels like an app'],
    minus: ['The longest homepage, at about 13 phone screens', 'Room photos must be updated when stock changes', 'Rounded and soft, so less premium'],
    exp: 'Guided and unhurried. A parent picks the living room, ticks what is missing and adds it all at once.',
    btn: ['#a44e2d', '#fff', 27], b2: ['#fff7ea', '#a44e2d', 27], prog: '#5c6335', step: ['#5c6335', '#fff', 27], shape: 'Large round corners, milk-coloured cards, wooden shelf lines, dashed separators.', add: 'ضيف للبيت',
    m: [2.33, 7, 13.2], s: [4, 3, 4, 5], d: ['By room, with a list of what is missing', 'Product on a shelf, rounded button', 'Product shown in its room, with that room’s list', 'Bottom sheet, grouped by room'] },
  { n: 'Conversion-First Marketplace', ar: 'سوق طلباوي السريع', c: '#4d1a47', ct: '#fff', g: '#ffffff', k: '#231420', h: '#4d1a47', hb: '#fff', font: 'Alexandria', w: 700, wb: 500, body: 'Cairo',
    idea: 'The shortest path from an ad to an order. Search, chips, price first, and a cart total that is always on screen.',
    pal: [['Tangerine', '#ff8a1f', 'Main action only'], ['Plum', '#4d1a47', 'Header, in-cart state'], ['White', '#ffffff', 'Page'], ['Lilac tile', '#f5f0f5', 'Photo tiles'], ['Saving green', '#0d6b4f', 'Real discounts'], ['Ink', '#231420', 'Text']],
    type: 'Alexandria Bold for prices and titles, Cairo for text. The price is the largest text on a card.',
    plus: ['Products appear on the first phone screen', 'Free-shipping progress is always visible', 'Quantity choice shows the real saving before adding'],
    minus: ['Looks like a marketplace, so the brand is weaker', 'Invites price comparison', 'Least Ramadan feeling of the five'],
    exp: 'Fast and practical. People search or filter, tap add several times and check out without leaving the page.',
    btn: ['#ff8a1f', '#231420', 12], b2: ['#4d1a47', '#fff', 12], prog: '#ff8a1f', step: ['#4d1a47', '#fff', 10], shape: '10 to 12px corners, thin borders, tight 8px spacing. Orange is used only for the next step.', add: 'ضيف',
    m: [0.74, 14, 5.7], s: [3, 5, 5, 4], d: ['Search, category chips and sorting', 'Price first, wide one-tap button', 'Quantity offers and items to add together', 'Always open on desktop, sticky bar on phones'] },
];
const SCR = [['home', 'Home'], ['product', 'Product'], ['drawer', 'Cart drawer'], ['cart', 'Cart page'], ['checkout', 'Checkout'], ['done', 'Confirmation']];
const DEV = [[375, 812], [390, 844], [430, 932], [768, 1024], [1024, 768], [1440, 900]];
const START = () => [{ id: 'fanous', v: 0, q: 1 }, { id: 'curtain', v: 0, q: 1 }];
const st = { con: 2, dev: '390', scr: 'home', pid: 'fanous', cmp: [1, 2, 3, 4, 5], cdev: 390, cart: START() };
let frames = [];

/* ---------- live frames ---------- */
const vars = c => `--c:${c.c};--ct:${c.ct};--g:${c.g};--k:${c.k};--h:${c.h};--hb:${c.hb}`;
const seg = (id, items, on) => { const e = $(id), y = e.scrollLeft; e.innerHTML = items.map(([k, t, sw]) => `<button data-k="${k}" aria-pressed="${on(k)}">${sw ? `<i style="background:${sw}"></i>` : ''}${t}</button>`).join(''); e.scrollLeft = y; };
function addFrame(host, con, w, h, box, label) {
  const el = document.createElement('div'); el.className = 'fr';
  el.innerHTML = `<p>${label}</p><div><iframe title="${CON[con - 1].n}, ${w} pixels wide" src="store.html#${con}-${st.scr}-${st.pid}" width="${w}" height="${h}"></iframe></div>`;
  host.append(el);
  const f = { el, con, w, h, box, ifr: el.querySelector('iframe'), view: st.scr, pid: st.pid, ready: false };
  frames.push(f); fit(f); return f;
}
function fit(f) {
  const [bw, bh] = f.box(), k = Math.min(1, bw / f.w, bh / f.h);
  f.ifr.style.transform = `scale(${k})`;
  const d = f.ifr.parentElement; d.style.width = Math.floor(f.w * k) + 'px'; d.style.height = Math.floor(f.h * k) + 'px'; f.el.style.width = d.style.width;
}
const send = (f, m) => f.ifr.contentWindow && f.ifr.contentWindow.postMessage(m, '*');
function clear() { frames.forEach(f => f.el.remove()); frames = []; }
function moveTo(scr, pid) { st.scr = scr; if (pid) st.pid = pid; frames.forEach(f => { f.view = scr; f.pid = st.pid; send(f, { t: 'go', view: scr, pid: st.pid }); }); bars(); }
function setCart(cart, from) { st.cart = cart; frames.forEach(f => f !== from && send(f, { t: 'cart', cart })); bars(); }
addEventListener('message', e => {
  const f = frames.find(f => f.ifr.contentWindow === e.source), m = e.data;
  if (!f || !m) return;
  if (m.t === 'ready') { f.ready = true; send(f, { t: 'cart', cart: st.cart }); }
  if (m.t === 'cart' && Array.isArray(m.cart)) setCart(m.cart, f);
  if (m.t === 'nav' && f.ready && SCR.some(s => s[0] === m.view)) {
    if (f.view === m.view && f.pid === m.pid) return;
    f.view = st.scr = m.view; f.pid = st.pid = m.pid;
    frames.forEach(o => { if (o !== f && (o.view !== m.view || o.pid !== m.pid)) { o.view = m.view; o.pid = m.pid; send(o, { t: 'go', view: m.view, pid: m.pid }); } });
    bars();
  }
});
addEventListener('resize', () => frames.forEach(fit));

/* ---------- toolbars ---------- */
function bars() {
  seg('#p-con', CON.map((c, i) => [i + 1, c.n.replace(' Ramadan', '').replace(' Marketplace', ''), c.c]), k => k === st.con);
  seg('#p-dev', [...DEV.map(d => [d[0], d[0]]), ['both', 'Phone + desktop']], k => String(k) === st.dev);
  seg('#p-scr', SCR, k => k === st.scr); seg('#c-scr', SCR, k => k === st.scr);
  seg('#c-con', CON.map((c, i) => [i + 1, c.n.split(' ')[0], c.c]), k => st.cmp.includes(k));
  seg('#c-dev', [[390, 'Phone'], [768, 'Tablet'], [1440, 'Desktop']], k => k === st.cdev);
  $('#p-cart').textContent = st.cart.length ? 'Empty the cart' : 'Fill with samples';
}
const PAD = 28, CAP = 32;
function drawPrototype() {
  clear(); const s = $('#p-stage'), H = () => s.clientHeight - PAD - CAP, W = () => s.clientWidth - PAD;
  if (st.dev === 'both') {
    const pw = () => Math.min(390, H() / 844 * 390, W());
    addFrame(s, st.con, 390, 844, () => [pw(), H()], '<b>Phone</b> 390');
    addFrame(s, st.con, 1440, 900, () => [Math.max(300, W() - pw() - 22), H()], '<b>Desktop</b> 1440');
  } else { const [w, h] = DEV.find(d => String(d[0]) === st.dev); addFrame(s, st.con, w, h, () => [W(), H()], `${w} × ${h}`); }
}
function drawCompare() {
  clear(); const s = $('#c-stage'), [w, h] = DEV.find(d => d[0] === st.cdev), n = st.cmp.length, min = w > 1000 ? 460 : w > 700 ? 340 : 230;
  st.cmp.forEach(c => addFrame(s, c, w, h, () => [Math.max(Math.min(min, s.clientWidth - PAD), (s.clientWidth - PAD - 22 * (n - 1)) / n), s.clientHeight - PAD - CAP], `<b>${CON[c - 1].n}</b>`));
}
function drawCheckout() { clear(); st.scr = 'checkout'; const s = $('#k-stage'); if (!st.cart.length) st.cart = START(); addFrame(s, st.con, 390, 844, () => [s.clientWidth, 844], CON[st.con - 1].n); }

/* ---------- static views ---------- */
const lum = s => { const h = s.length === 4 ? '#' + [...s.slice(1)].map(x => x + x).join('') : s, v = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
const cr = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return ((x + .05) / (y + .05)).toFixed(1); };
const li = a => a.map(x => `<li>${x}</li>`).join('');
$('#five').innerHTML = CON.map((c, i) => `<button data-open="${i + 1}" style="${vars(c)}"><img src="img/w/c${i + 1}-strip.webp" alt="${c.n} homepage on a phone" width="585" height="2250"><span><i>${c.n}</i><strong lang="ar" style="font-family:${c.font};font-weight:${Math.max(300, c.w)}">${c.ar}</strong></span></button>`).join('');
$('#cons').innerHTML = CON.map((c, i) => `<section class="con" style="${vars(c)}"><div><div>
  <h2>${c.n}<span lang="ar" style="font-family:${c.font};font-weight:${c.w}">${c.ar}</span></h2><p class="ph">${c.idea}</p>
  <dl><div><dt>Palette</dt><dd><span class="sw">${c.pal.map(p => `<i style="background:${p[1]}" title="${p[0]} ${p[1]}"></i>`).join('')}</span>${c.pal.map(p => p[0]).join(', ')}</dd></div>
  <div><dt>Typography</dt><dd><span class="ty" lang="ar" style="font-family:${c.font};font-weight:${c.w}">زينة رمضان لبيتك</span>${c.type}</dd></div>
  <div><dt>Shopping experience</dt><dd>${c.exp}</dd></div>
  <div><dt>Strengths</dt><dd><ul>${li(c.plus)}</ul></dd></div><div><dt>Weaknesses</dt><dd><ul>${li(c.minus)}</ul></dd></div></dl>
  <div class="act"><button class="btn" data-open="${i + 1}">Open prototype</button><button class="btn o" data-sys="${i + 1}">See design system</button></div></div>
  <div class="shots"><img class="d" src="img/w/c${i + 1}-desk.webp" alt="${c.n} homepage on desktop" loading="lazy" width="1280" height="800"><img class="p" src="img/w/c${i + 1}-phone.webp" alt="${c.n} homepage on a phone" loading="lazy" width="585" height="1266"></div></div></section>`).join('');
const bars5 = (t, get, best, max, u = '') => { const v = CON.map(get), b = best(...v); return `<div><h3>${t}</h3>${CON.map((c, i) => `<div class="ro ${v[i] === b ? 'win' : ''}"><span>${c.n.split(/[ -]/)[0]}</span><u><i style="width:${v[i] / max * 100}%"></i></u><b>${v[i]}${u}</b></div>`).join('')}</div>`; };
$('#measured').innerHTML = bars5('Screens to scroll before the first add button', c => c.m[0], Math.min, 2.5) + bars5('Products you can add within three screens', c => c.m[1], Math.max, 14) + bars5('Homepage length, in screens', c => c.m[2], Math.min, 13.2);
$('#scores').innerHTML = ['Visual quality', 'Ease of use', 'Conversion potential', 'Fit for Egypt'].map((t, j) => bars5(t, c => c.s[j], Math.max, 5)).join('');
$('#differ').innerHTML = CON.map(c => `<tr><th scope="row">${c.n}</th>${['How people browse', 'Product card', 'Product page', 'Cart'].map((l, i) => `<td data-l="${l}">${c.d[i]}</td>`).join('')}</tr>`).join('');
const box = ([bg, fg, r, bd]) => `background:${bg};color:${fg};border-radius:${r}px;${bd ? `box-shadow:inset 0 0 0 1.5px ${bd};` : ''}`;
$('#jump').innerHTML = CON.map((c, i) => `<button data-to="s${i + 1}">${c.n}</button>`).join('') + '<button data-to="theme">Shopify sections</button>';
$('#sys').innerHTML = CON.map((c, i) => `<section class="pad sys" id="s${i + 1}" style="${vars(c)}"><div>
  <h2>${c.n} <span lang="ar" style="font-family:${c.font};font-weight:${c.w}">${c.ar}</span></h2>
  <div class="gr"><div class="two">
    <div><h3>Colour</h3><div class="pal">${c.pal.map(p => `<div><i style="background:${p[1]}"></i><b>${p[0]}</b><small>${p[1]}<br>${p[2]}</small></div>`).join('')}</div><p class="note">Text on page ${cr(c.k, c.g)}. Main button label ${cr(c.btn[1], c.btn[0])}.</p></div>
    <div><h3>Type</h3><div lang="ar" style="font-family:${c.font};font-weight:${c.w};font-size:40px;line-height:1.45;color:${c.h}">نوّر بيتك في رمضان</div><div lang="ar" style="font-family:${c.body};font-weight:${c.wb};font-size:17px;line-height:1.8">فانوس نحاس بتشطيب معتّق وزجاج ملوّن، بينوّر بشمعة ليد دافية من غير نار ولا دخان.</div><p class="note">${c.type}</p></div>
    <div><h3>Buttons, price and quantity</h3><div class="kit" lang="ar" style="font-family:${c.body}"><span class="k1" style="${box(c.btn)}font-weight:${Math.max(400, Math.min(800, c.wb + 200))}">${c.add}</span><span class="k2" style="${box(c.b2)}font-weight:600">شوف السلة</span><span class="k3" style="${box(c.step)}"><b>+</b><b>${i === 1 ? '٢' : 2}</b><b>−</b></span><span style="font-family:${c.font};font-weight:${i === 2 ? 500 : 700};font-size:22px">${i === 1 ? '٣٤٩' : 349} <small>جنيه</small><s>${i === 1 ? '٤٢٠' : 420}</s></span><span class="pg" style="background:color-mix(in srgb,${c.k} 16%,transparent);border-radius:${c.btn[2]}px"><i style="background:${c.prog}"></i></span></div><p class="note">${c.shape}</p></div></div>
    <div class="trio">${[['product', 'Product page'], ['drawer', 'Cart drawer'], ['cart', 'Cart page']].map(([k, t]) => `<figure><img src="img/w/c${i + 1}-${k}.webp" alt="${c.n}, ${t.toLowerCase()} on a phone" loading="lazy" width="585" height="1266"><figcaption>${t}</figcaption></figure>`).join('')}</div>
  </div></div></section>`).join('');
$('#map').innerHTML = [
  ['Announcement bar', 'Message', 'Text, link, colours, show or hide'],
  ['Header', 'Logo, menu, search, cart', 'Menu, logo width, sticky or not, which icons show'],
  ['Hero', 'Heading, text, button', 'Desktop and mobile photo, focal point, height, text position'],
  ['Category navigation', 'Category', 'Collection, picture, label, order; doors, tabs, rooms or chips by concept'],
  ['Product grid', 'None; follows a collection', 'Collection, columns on phone and desktop, sort, quick add, saving badge'],
  ['Shop the look', 'Product point', 'Photo, product, position of each point'],
  ['Room checklist', 'Room, product', 'Room photo, products in the room, button text'],
  ['Bundles', 'Bundle product', 'Which boxes, order, show contents and saving'],
  ['Banner and story', 'Heading, text, button', 'Photo or video, side, colours'],
  ['Product page', 'Title, price, options, quantity, buttons, delivery, details, app block', 'Order of blocks, sticky add bar, quantity offers, details text from metafields'],
  ['Bought together', 'None; uses metafields', 'Companion products for each product, title'],
  ['Cart drawer and page', 'Free-shipping bar, suggestions, note', 'Drawer or page, free-shipping amount, suggested products'],
  ['Questions and trust', 'Question, promise', 'Text, icon, order'],
  ['Theme settings', 'Applies everywhere', 'Colour schemes, fonts, corner radius, card style, and a seasonal layer for bunting, patterns and Ramadan or Eid colours'],
].map(r => `<tr><th scope="row">${r[0]}</th><td data-l="Blocks">${r[1]}</td><td data-l="You can change">${r[2]}</td></tr>`).join('');

/* ---------- routing and events ---------- */
const VIEWS = ['overview', 'prototype', 'compare', 'systems', 'checkout', 'recommendation'];
let now = '';
function show(v) {
  if (!VIEWS.includes(v)) v = 'overview';
  if (now === 'checkout' && v !== 'checkout') st.scr = 'home';
  now = v; clear();
  VIEWS.forEach(x => { $('#v-' + x).hidden = x !== v; });
  $$('.top nav button').forEach(b => { b.dataset.v === v ? b.setAttribute('aria-current', 'page') : b.removeAttribute('aria-current'); if (b.dataset.v === v) b.parentElement.scrollLeft = b.offsetLeft - 60; });
  if (v === 'prototype') drawPrototype(); if (v === 'compare') drawCompare(); if (v === 'checkout') drawCheckout();
  bars(); scrollTo(0, 0);
}
const nav = v => { if (location.hash.slice(1) === v) show(v); else location.hash = v; };
addEventListener('hashchange', () => show(location.hash.slice(1)));
document.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const d = b.dataset, p = b.parentElement.id;
  if (d.v) nav(d.v);
  if (d.open) { st.con = +d.open; st.scr = 'home'; nav('prototype'); }
  if (d.sys) { nav('systems'); setTimeout(() => $('#s' + d.sys).scrollIntoView(), 60); }
  if (d.to) $('#' + d.to).scrollIntoView();
  if (p === 'p-con') { st.con = +d.k; drawPrototype(); bars(); }
  if (p === 'p-dev') { st.dev = d.k; drawPrototype(); bars(); }
  if (p === 'p-scr' || p === 'c-scr') moveTo(d.k);
  if (p === 'c-con') { const k = +d.k, on = st.cmp.includes(k); if (on && st.cmp.length === 1) return; st.cmp = on ? st.cmp.filter(x => x !== k) : [...st.cmp, k].sort(); drawCompare(); bars(); }
  if (p === 'c-dev') { st.cdev = +d.k; drawCompare(); bars(); }
  if (b.id === 'p-cart') setCart(st.cart.length ? [] : START());
  if (b.id === 'r-cmp') { st.cmp = [2, 5]; st.scr = 'home'; nav('compare'); }
});
show(location.hash.slice(1));
}
