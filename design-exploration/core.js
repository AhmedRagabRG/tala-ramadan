/* Talabawy design exploration: shared prototype engine.
   Catalogue, cart maths, routing and checkout live here. Each concept (c1.js … c5.js)
   registers its own layouts in CONCEPTS[n]. This is a prototype, not Shopify theme code. */

const CONCEPTS = {};
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- sample catalogue (all prices are sample data, EGP) ---------- */
const CATS = [
  ['lanterns', 'فوانيس', 'فوانيس رمضان'],
  ['lighting', 'إضاءة', 'إضاءة رمضان'],
  ['home', 'ديكور البيت', 'ديكور البيت'],
  ['table', 'السفرة', 'سفرة رمضان'],
  ['textiles', 'خيامية', 'خيامية ومفروشات'],
  ['bundles', 'بوكسات', 'بوكسات رمضان'],
];
const cat = k => CATS.find(c => c[0] === k);

const SIZE_F = ['المقاس', [['وسط ٣٠ سم', 0], ['كبير ٤٥ سم', 160]]];
const PRODUCTS = [
  { id: 'fanous', c: 'lanterns', n: 'فانوس رمضان كلاسيك', p: 420, best: 1, v: SIZE_F, f: ['crescent', 'zeena', 'cannon'], life: ['table', 'modern'],
    d: 'فانوس نحاس بتشطيب معتّق وزجاج ملوّن، بينوّر بشمعة ليد دافية من غير نار ولا دخان. حطّه جنب الباب أو في نص السفرة.',
    s: [['الخامة', 'معدن مطلي نحاسي وزجاج ملوّن'], ['الإضاءة', 'شمعة ليد دافية'], ['التشغيل', '٣ بطاريات صغيرة، مش مرفقة'], ['الاستخدام', 'داخل البيت أو بلكونة مغطية']] },
  { id: 'kids', c: 'lanterns', n: 'فانوس رمضان للأطفال', p: 185, v: ['اللون', [['أحمر وأصفر', 0], ['أزرق وأصفر', 0]]], f: ['zeena', 'cannon', 'string'], life: ['kids', 'family'],
    d: 'فانوس خفيف بألوان مفرحة وإيد مريحة لإيد صغيرة. الإضاءة ليد، يعني يلعبوا بيه وإنت مطمّن.',
    s: [['الخامة', 'صاج ملوّن وبلاستيك شفاف'], ['الارتفاع', '٢٢ سم'], ['التشغيل', 'بطارية مرفقة'], ['مناسب لسن', '٣ سنين وأكبر']] },
  { id: 'curtain', c: 'lighting', n: 'ستارة الهلال والنجوم المضيئة', p: 349, was: 420, best: 1, v: ['لون الإضاءة', [['أبيض دافي', 0], ['ألوان', 0]]], f: ['string', 'crescent', 'fanous'], life: ['living', 'family'],
    d: 'أهلّة ونجوم بتنزل على الشباك أو الحيطة وتغيّر جو الأوضة في دقايق. ٨ أوضاع إضاءة، وبتتعلّق بخطاطيف لاصقة من غير تخريم.',
    s: [['العرض', '٢٫٥ متر'], ['عدد الأوضاع', '٨ أوضاع إضاءة'], ['التشغيل', 'فيشة كهربا ٢٢٠ فولت'], ['في العلبة', 'الستارة والمحوّل وخطاطيف لاصقة']] },
  { id: 'crescent', c: 'lighting', n: 'هلال رمضان المضيء', p: 295, f: ['fanous', 'wood', 'walllight'], life: ['modern', 'luxury'],
    d: 'هلال معدن دهبي ملفوف بلمبات دافية على قاعدة خشب طبيعي. شكله هادي وبيليق على أي كونسول أو رف.',
    s: [['الخامة', 'معدن دهبي وقاعدة خشب زان'], ['الارتفاع', '٣٥ سم'], ['التشغيل', 'وصلة يو إس بي'], ['لون الإضاءة', 'أبيض دافي']] },
  { id: 'string', c: 'lighting', n: 'فرع إضاءة رمضان', p: 165, best: 1, v: ['الطول', [['٣ متر', 0], ['٥ متر', 70]]], f: ['curtain', 'zeena', 'walllight'], life: ['balcony', 'street'],
    d: 'فرع فوانيس دهبي صغيرة للبلكونة أو حوالين المراية أو السلم. اشتري كذا فرع ووصّلهم ببعض.',
    s: [['عدد الفوانيس', '٢٠ فانوس صغير'], ['التشغيل', 'فيشة كهربا ٢٢٠ فولت'], ['قابل للتوصيل', 'لحد ٣ فروع'], ['الاستخدام', 'داخل البيت أو بلكونة مغطية']] },
  { id: 'walllight', c: 'lighting', n: 'إضاءة رمضان للحوائط', p: 340, f: ['crescent', 'khcurtain', 'curtain'], life: ['wall', 'luxury'],
    d: 'قرص أرابيسك دهبي بينوّر من وراه ويرمي ضل زخرفة على الحيطة. تركيبه بمسمار واحد.',
    s: [['القطر', '٤٠ سم'], ['الخامة', 'معدن مقصوص بالليزر'], ['التشغيل', 'فيشة كهربا أو يو إس بي'], ['التركيب', 'مسمار واحد مرفق']] },
  { id: 'zeena', c: 'home', n: 'زينة رمضان المعلقة', p: 95, best: 1, v: ['الطول', [['٥ متر', 0], ['١٠ متر', 75]]], f: ['string', 'kids', 'fanous'], life: ['street', 'family'],
    d: 'زينة الشارع اللي اتربّينا عليها، بخامة أمتن تعيش معاك أكتر من سنة. للصالة والسلم والبلكونة.',
    s: [['الخامة', 'ورق معدني وقماش'], ['التعليق', 'خيط متين وحلقات جاهزة'], ['الألوان', 'أحمر وأزرق ودهبي وأخضر'], ['إعادة الاستخدام', 'بتتطبّق وتتخزّن للسنة الجاية']] },
  { id: 'tv', c: 'home', n: 'تليفزيون رمضان المضيء', p: 390, was: 450, f: ['wood', 'cannon', 'crescent'], life: ['living', 'shelf'],
    d: 'تليفزيون خشب على شكل زمان، وجواه حارة مصرية منوّرة. تحفة صغيرة هتلاقي كل ضيف واقف قدامها.',
    s: [['المقاس', '٢٤ × ١٨ سم'], ['الخامة', 'خشب بلون الجوز'], ['الإضاءة', 'ليد دافي'], ['التشغيل', 'وصلة يو إس بي']] },
  { id: 'wood', c: 'home', n: 'ديكور رمضان خشبي', p: 230, f: ['cannon', 'crescent', 'tv'], life: ['shelf', 'modern'],
    d: 'مسجد وهلال مقصوصين بالليزر على طبقات خشب طبيعي. بيقف لوحده على المكتبة أو الكونسول.',
    s: [['المقاس', '٣٠ × ٢٨ سم'], ['الخامة', 'خشب زان وجوز'], ['التركيب', 'قطعتين بيركبوا في بعض'], ['التنضيف', 'فوطة ناشفة']] },
  { id: 'cannon', c: 'home', n: 'مجسم مدفع رمضان', p: 265, f: ['wood', 'tv', 'dates'], life: ['shelf', 'table'],
    d: 'مدفع الإفطار بتفاصيله: ماسورة سودا بحلقات نحاس وعجل خشب بيلف. مكانه الطبيعي جنب طبق البلح.',
    s: [['الطول', '٢٨ سم'], ['الخامة', 'معدن وخشب محفور'], ['العجل', 'بيلف'], ['الاستخدام', 'ديكور فقط']] },
  { id: 'runner', c: 'table', n: 'رانر سفرة رمضان', p: 240, best: 1, v: ['المقاس', [['١٥٠ سم', 0], ['٢٠٠ سم', 60]]], f: ['dates', 'nuts', 'cloth'], life: ['table'],
    d: 'رانر بنقوش خيامية وشراشيب دهبي يخلّي سفرة كل يوم شكلها سفرة عزومة. سهل في الغسيل.',
    s: [['العرض', '٣٥ سم'], ['الخامة', 'قطن مخلوط'], ['الغسيل', 'غسالة ٣٠ درجة'], ['التشطيب', 'شراشيب من الناحيتين']] },
  { id: 'cloth', c: 'table', n: 'مفرش سفرة رمضان', p: 380, v: ['المقاس', [['٦ أفراد', 0], ['٨ أفراد', 90]]], f: ['runner', 'dates', 'nuts'], life: ['table', 'family'],
    d: 'مفرش قطن بلون كريمي وبوردر مطرّز أهلّة ونجوم وفوانيس. هادي في النهار وفخم على الفطار.',
    s: [['الخامة', 'قطن'], ['التطريز', 'بوردر على الأطراف الأربعة'], ['الغسيل', 'غسالة ٣٠ درجة'], ['الكي', 'حرارة متوسطة']] },
  { id: 'dates', c: 'table', n: 'صينية تقديم التمر', p: 275, f: ['nuts', 'runner', 'cannon'], life: ['table', 'luxury'],
    d: 'صينية نحاسية مطروقة على قاعدة، بتشيل نص كيلو بلح وتتقدّم أول ما المدفع يضرب.',
    s: [['القطر', '٢٨ سم'], ['الخامة', 'معدن مطروق آمن للأكل'], ['التنضيف', 'غسيل يدوي'], ['البلح', 'للعرض في الصورة فقط']] },
  { id: 'nuts', c: 'table', n: 'طبق تقديم المكسرات', p: 210, f: ['dates', 'runner', 'cloth'], life: ['table'],
    d: 'طبق سيراميك أخضر بأربع تقسيمات وحرف دهبي، للمكسرات والياميش والقمر الدين.',
    s: [['القطر', '٢٦ سم'], ['الخامة', 'سيراميك مزجّج'], ['التقسيمات', '٤'], ['التنضيف', 'غسيل يدوي']] },
  { id: 'cushions', c: 'textiles', n: 'خداديات خيامية', p: 320, best: 1, v: ['الطقم', [['قطعتين', 0], ['٤ قطع', 280]]], f: ['khcurtain', 'runner', 'tv'], life: ['living', 'majlis'],
    d: 'خداديات بنقوش الخيامية المصري، ملمسها متين والكيس بسوستة يتغسل. بتغيّر الكنبة من غير ما تغيّر الكنبة.',
    s: [['المقاس', '٤٥ × ٤٥ سم'], ['الحشو', 'فايبر مرفق'], ['الغسيل', 'الكيس بيتشال ويتغسل'], ['النقشة', 'خيامية هندسي']] },
  { id: 'khcurtain', c: 'textiles', n: 'ستارة خيامية', p: 520, f: ['cushions', 'runner', 'walllight'], life: ['majlis', 'street'],
    d: 'ستارة بنجمة خيامية كبيرة، تعلّقها على باب أو ركن أو ورا القعدة وتبقى عندك خيمة رمضان في الصالة.',
    s: [['المقاس', '١٤٠ × ٢٢٠ سم'], ['الخامة', 'قطن تقيل'], ['التعليق', 'جيب للماسورة'], ['الماسورة', 'مش مرفقة']] },
  { id: 'boxeco', c: 'bundles', n: 'بوكس زينة رمضان الاقتصادي', short: 'البوكس الاقتصادي', p: 389, has: ['kids', 'string', 'zeena'], f: ['crescent', 'runner'], life: ['balcony', 'kids'],
    d: 'أول زينة للبيت بميزانية مريحة: فانوس للأولاد وفرع إضاءة وزينة معلقة.', s: [['مناسب لـ', 'أوضة أو بلكونة'], ['التغليف', 'بوكس كرتون هدايا']] },
  { id: 'boxfamily', c: 'bundles', n: 'بوكس زينة رمضان العائلي', short: 'البوكس العائلي', p: 949, best: 1, has: ['curtain', 'fanous', 'zeena', 'runner'], f: ['cushions', 'dates'], life: ['family', 'living'],
    d: 'الصالة والسفرة في طلب واحد: ستارة منوّرة وفانوس وزينة ورانر، ألوانهم ماشية مع بعض.', s: [['مناسب لـ', 'صالة وسفرة'], ['التغليف', 'بوكس كرتون هدايا']] },
  { id: 'boxpremium', c: 'bundles', n: 'بوكس رمضان المميز', short: 'البوكس المميز', p: 1450, has: ['fanous', 'cannon', 'tv', 'crescent', 'dates'], f: ['cushions', 'runner'], life: ['luxury', 'shelf'],
    d: 'هدية تملا العين: خمس قطع ديكور مختارة، كل واحدة ليها مكانها في البيت.', s: [['مناسب لـ', 'هدية أو بيت جديد'], ['التغليف', 'بوكس هدايا بشريطة']] },
  { id: 'boxfull', c: 'bundles', n: 'طقم زينة رمضان المتكامل', short: 'الطقم المتكامل', p: 1890, has: ['curtain', 'fanous', 'crescent', 'zeena', 'cushions', 'runner', 'string', 'wood'], f: ['tv', 'dates'], life: ['living', 'modern'],
    d: 'البيت كله في صندوق واحد: ٨ قطع للصالة والسفرة والبلكونة، من غير ما تحتار إيه يليق مع إيه.', s: [['مناسب لـ', 'البيت كله'], ['عدد القطع', '٨ قطع']] },
];
const BY = Object.fromEntries(PRODUCTS.map(p => [p.id, p]));
/* A bundle's "before" price is always the real sum of its parts. */
PRODUCTS.forEach(p => { if (p.has) p.was = p.has.reduce((t, i) => t + BY[i].p, 0); });

const ROOMS = {
  living: { n: 'الصالة', t: 'الصالة اللي الكل بيتلمّ فيها', items: ['curtain', 'cushions', 'tv', 'crescent'], more: ['khcurtain', 'walllight', 'wood'] },
  table: { n: 'السفرة', t: 'سفرة مستنية المدفع', items: ['runner', 'dates', 'nuts', 'cloth'], more: ['cannon', 'fanous'] },
  balcony: { n: 'البلكونة', t: 'بلكونة منوّرة للشارع كله', items: ['string', 'zeena', 'fanous'], more: ['khcurtain', 'walllight'] },
  kids: { n: 'أوضة الأولاد', t: 'فرحة الأولاد بأول فانوس', items: ['kids', 'zeena', 'string'], more: ['tv', 'curtain'] },
};

/* ---------- money and store rules ---------- */
const FREE_SHIP = 1000, SHIP = 60, QTY_MIN = 3, QTY_OFF = 0.1;
const ar = s => String(s).replace(/\d/g, d => '٠١٢٣٤٥٦٧٨٩'[d]).replace(/,/g, '٬');
const num = n => { const s = Math.round(n).toLocaleString('en-US'); return C.arabicDigits ? ar(s) : s; };
/* one numeral system per concept: 02 keeps Arabic-Indic digits, the others use 0-9 */
const DG = h => C.arabicDigits ? h : h.replace(/[٠-٩]/g, d => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/٪/g, '%').replace(/٫/g, '.');
/* Arabic counting: 1 قطعة، 2 قطعتين، 3-10 قطع، 11+ قطعة */
const pcs = n => n === 1 ? 'قطعة واحدة' : n === 2 ? 'قطعتين' : `${num(n)} ${n % 100 >= 3 && n % 100 <= 10 ? 'قطع' : 'قطعة'}`;
const money = n => `<span class="m"><b>${num(n)}</b> <i>جنيه</i></span>`;
const S = { c: 1, view: 'home', pid: 'fanous', cat: 'all', q: '', sort: 'pick', cart: [], v: 0, n: 1, fbt: {}, pay: 'cod', open: false };
let C = {};

const unit = l => BY[l.id].p + (BY[l.id].v ? BY[l.id].v[1][l.v][1] : 0);
const key = l => l.id + '.' + l.v;
function totals(cart = S.cart) {
  let sub = 0, off = 0, count = 0;
  const per = {};
  cart.forEach(l => { per[l.id] = (per[l.id] || 0) + l.q; });
  cart.forEach(l => {
    const t = unit(l) * l.q;
    sub += t; count += l.q;
    if (per[l.id] >= QTY_MIN && !BY[l.id].has) off += Math.round(t * QTY_OFF);
  });
  const net = sub - off;
  return { sub, off, net, count, ship: !count || net >= FREE_SHIP ? 0 : SHIP, left: Math.max(0, FREE_SHIP - net), pct: Math.min(100, Math.round(net / FREE_SHIP * 100)) };
}
const inCart = id => S.cart.filter(l => l.id === id).reduce((t, l) => t + l.q, 0);
function put(id, v = 0, q = 1) {
  if (!BY[id]) return;
  const l = S.cart.find(l => l.id === id && l.v === v);
  if (l) l.q = Math.min(20, l.q + q); else S.cart.push({ id, v, q });
}
function setQ(k, q) {
  const l = S.cart.find(l => key(l) === k);
  if (!l) return;
  l.q = Math.min(20, q);
  if (l.q < 1) S.cart = S.cart.filter(x => x !== l);
}
const cleanCart = a => (Array.isArray(a) ? a : []).filter(l => l && BY[l.id] && Number.isInteger(l.q) && l.q > 0)
  .map(l => ({ id: l.id, v: BY[l.id].v && BY[l.id].v[1][l.v] ? l.v : 0, q: Math.min(20, l.q) }));
function suggest(n = 3) {
  const seen = new Set(S.cart.map(l => l.id)), out = [];
  S.cart.forEach(l => (BY[l.id].f || []).forEach(i => { if (!seen.has(i)) { seen.add(i); out.push(i); } }));
  PRODUCTS.filter(p => p.best).forEach(p => { if (!seen.has(p.id)) { seen.add(p.id); out.push(p.id); } });
  return out.slice(0, n).map(i => BY[i]);
}
const inCat = k => PRODUCTS.filter(p => k === 'all' || p.c === k);

/* ---------- shared markup helpers ---------- */
const I = (() => {
  const w = (d, x = '') => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${x}>${d}</svg>`;
  return {
    bag: w('<path d="M5 8h14l1 12.5H4z"/><path d="M8.5 10V7a3.5 3.5 0 0 1 7 0v3"/>'),
    search: w('<circle cx="10.5" cy="10.5" r="6"/><path d="m15 15 5 5"/>'),
    menu: w('<path d="M4 7h16M4 12h16M4 17h16"/>'),
    x: w('<path d="M6 6l12 12M18 6 6 18"/>'),
    plus: w('<path d="M12 5v14M5 12h14"/>'),
    minus: w('<path d="M5 12h14"/>'),
    trash: w('<path d="M4 7h16M9 7V4.5h6V7M6.5 7l1 13h9l1-13"/>'),
    truck: w('<path d="M3 6h11v10H3zM14 9.5h4l3 3.5v3h-7z"/><circle cx="7.5" cy="17.5" r="2"/><circle cx="17" cy="17.5" r="2"/>'),
    cash: w('<rect x="3" y="6.5" width="18" height="11" rx="1.5"/><circle cx="12" cy="12" r="2.6"/><path d="M6 9.5v0M18 14.5v0"/>'),
    back: w('<path d="M12 4.5a7.5 7.5 0 1 1-7.2 5.4"/><path d="M4 5v5h5"/>'),
    chat: w('<path d="M4 5h16v11H10l-4.5 3.5V16H4z"/>'),
    end: w('<path d="m14.5 5.5-6.5 6.5 6.5 6.5"/>'),
    start: w('<path d="m9.5 5.5 6.5 6.5-6.5 6.5"/>'),
    down: w('<path d="m5.5 9 6.5 6.5L18.5 9"/>'),
    check: w('<path d="m5 12.5 4.5 4.5L19 7"/>'),
    play: `<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>`,
    home: w('<path d="M4 11.5 12 5l8 6.5V20h-5.5v-5h-5v5H4z"/>'),
    grid: w('<path d="M4 4h6.5v6.5H4zM13.5 4H20v6.5h-6.5zM4 13.5h6.5V20H4zM13.5 13.5H20V20h-6.5z"/>'),
    box: w('<path d="M4 8h16v12H4zM3 5h18v3H3zM12 5v15"/>'),
    lock: w('<rect x="5" y="10.5" width="14" height="9.5" rx="1.5"/><path d="M8 10.5V8a4 4 0 0 1 8 0v2.5"/>'),
    moon: `<svg class="i" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M15.5 3.5a9 9 0 1 0 5 14.3A8 8 0 0 1 15.5 3.5z"/></svg>`,
  };
})();
const img = (id, x = '') => `<img class="cut" src="img/p/${id}.webp" alt="${BY[id].n}" width="800" height="800" loading="lazy" decoding="async" ${x}>`;
const life = (k, alt = '', x = '') => `<img class="life" src="img/l/${k}.webp" alt="${alt}" loading="lazy" decoding="async" ${x}>`;
const A = (a, o = {}) => `data-a="${a}"` + Object.entries(o).map(([k, v]) => ` data-${k}="${v}"`).join('');
const link = (p, inner, cls = '') => `<a href="#" class="${cls}" ${A('go', { view: 'product', id: p.id })}>${inner}</a>`;
const R = (name, arg = '', tag = 'div', cls = '') => `<${tag} class="r ${cls}" data-r="${name}" data-arg="${arg}"></${tag}>`;
const price = p => `<span class="price">${money(p.p)}${p.was ? ` <s aria-label="السعر قبل الخصم">${num(p.was)}</s>` : ''}</span>`;
const saves = p => p.was ? p.was - p.p : 0;
const step = (k, q) => `<span class="step"><button ${A('inc', { k })} aria-label="زوّد واحدة">${I.plus}</button><b aria-live="polite">${num(q)}</b><button ${A('dec', { k })} aria-label="${q > 1 ? 'قلّل واحدة' : 'شيل المنتج'}">${q > 1 ? I.minus : I.trash}</button></span>`;
const ratio = (t = totals()) => `<div class="prog" role="progressbar" aria-valuenow="${t.pct}" aria-valuemin="0" aria-valuemax="100" aria-label="التقدّم للشحن المجاني"><span style="width:${t.pct}%"></span></div>`;
const shipLine = (t = totals()) => t.left ? `فاضلك <b>${num(t.left)} جنيه</b> والشحن يبقى علينا` : `<b>مبروك، الشحن علينا</b>`;
const vname = l => BY[l.id].v ? BY[l.id].v[1][l.v][0] : (BY[l.id].has ? `${pcs(BY[l.id].has.length)}` : '');
const FAQ = [
  ['بتوصّلوا فين وبياخد قد إيه؟', 'بنوصّل لكل محافظات مصر. القاهرة والجيزة من يومين لـ ٣ أيام شغل، وباقي المحافظات من ٣ لـ ٥ أيام.'],
  ['ينفع أدفع لما الطلب يوصل؟', 'أيوه. اختار «الدفع عند الاستلام» في صفحة إتمام الطلب، وادفع كاش للمندوب.'],
  ['لو المنتج وصل مكسور؟', 'صوّره وابعتلنا خلال ١٤ يوم من الاستلام، ونبدّلهولك أو نرجّعلك فلوسك.'],
  ['خصم الـ ٣ قطع بيتحسب إزاي؟', 'لما تاخد ٣ قطع أو أكتر من نفس المنتج بينزل ١٠٪ على المنتج ده لوحده في السلة، من غير كود. البوكسات سعرها مخفّض أصلاً.'],
];
const faq = () => FAQ.map(([q, a]) => `<details><summary>${q}${I.down}</summary><p>${a}</p></details>`).join('');
const TRUST = [['cash', 'الدفع عند الاستلام', 'ادفع كاش لما طلبك يوصل'], ['truck', 'توصيل لكل المحافظات', 'من يومين لـ ٥ أيام شغل'], ['back', 'استبدال خلال ١٤ يوم', 'لو في أي مشكلة في المنتج']];
const logo = (x = '') => `<a href="#" class="logo" ${A('go', { view: 'home' })} aria-label="طلباوي، الصفحة الرئيسية">${I.moon}<span>طلباوي</span>${x}</a>`;
const toastHTML = p => `<span>${I.check} اتضاف: ${p.short || p.n}</span><button ${A('open')}>شوف السلة</button>`;

/* product gallery: cut-out, lifestyle, detail crop, sample video */
const VIDEO = { table: 'table', luxury: 'luxury', living: 'living' };
const gallery = p => [
  ['cut', img(p.id, 'fetchpriority="high"')],
  ...(p.life || []).map(k => ['life', life(k, p.n + ' في البيت')]),
  ['zoom', `<span class="zoomer">${img(p.id)}</span>`],
  ['video', `<video src="img/v/${(p.life || []).find(k => VIDEO[k]) || 'living'}.mp4" poster="img/l/${(p.life || []).find(k => VIDEO[k]) || 'living'}.webp" muted loop playsinline controls preload="none" aria-label="فيديو ${p.n}"></video>`],
];
const variants = p => p.v ? `<fieldset class="vars"><legend>${p.v[0]}: <b>${p.v[1][S.v][0]}</b></legend>${p.v[1].map(([n, x], i) => `<label><input type="radio" name="variant" value="${i}" ${i === S.v ? 'checked' : ''} data-c="var"><span>${n}${x ? ` <small>+${num(x)}</small>` : ''}</span></label>`).join('')}</fieldset>` : '';
const qtyPick = () => `<span class="step big"><button ${A('nq', { d: 1 })} aria-label="زوّد واحدة">${I.plus}</button><b>${num(S.n)}</b><button ${A('nq', { d: -1 })} aria-label="قلّل واحدة" ${S.n < 2 ? 'disabled' : ''}>${I.minus}</button></span>`;
const pUnit = p => p.p + (p.v ? p.v[1][S.v][1] : 0);
const pTotal = p => { const t = pUnit(p) * S.n; return S.n >= QTY_MIN && !p.has ? t - Math.round(t * QTY_OFF) : t; };
const specs = p => `<dl class="specs">${p.s.map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('')}</dl>`;
const contents = p => p.has ? `<ul class="contents">${p.has.map(i => `<li>${link(BY[i], img(i) + `<span>${BY[i].n}</span>`)}</li>`).join('')}</ul>` : '';
const related = (p, n = 4) => [...inCat(p.c), ...PRODUCTS.filter(x => x.best)].filter((x, i, a) => x.id !== p.id && a.indexOf(x) === i).slice(0, n);
const fbtSet = p => [p.id, ...(p.f || [])].slice(0, 4);
const fbtOn = p => fbtSet(p).filter(i => S.fbt[i] !== false);
const fbtSum = p => fbtOn(p).reduce((t, i) => t + (i === p.id ? pUnit(p) : BY[i].p), 0);

/* ---------- native checkout (same Shopify layout for every concept) ---------- */
const GOV = ['القاهرة', 'الجيزة', 'الإسكندرية', 'القليوبية', 'الدقهلية', 'الشرقية', 'الغربية', 'المنوفية', 'البحيرة', 'كفر الشيخ', 'دمياط', 'بورسعيد', 'الإسماعيلية', 'السويس', 'الفيوم', 'بني سويف', 'المنيا', 'أسيوط', 'سوهاج', 'قنا', 'الأقصر', 'أسوان', 'البحر الأحمر', 'مطروح', 'الوادي الجديد', 'شمال سيناء', 'جنوب سيناء'];
const field = (id, label, val, x = '', cls = '') => `<label class="f ${cls}"><span>${label}</span><input id="${id}" value="${val}" ${x}></label>`;
const summary = () => {
  const t = totals();
  return `<ul class="cks">${S.cart.map(l => `<li><span class="th">${img(l.id)}<em>${num(l.q)}</em></span><span><b>${BY[l.id].n}</b><small>${vname(l)}</small></span>${money(unit(l) * l.q)}</li>`).join('')}</ul>
  <div class="disc"><input id="ck-code" placeholder="كود الخصم" aria-label="كود الخصم"><button type="button" disabled>تطبيق</button></div>
  <dl class="ckt"><div><dt>المجموع الفرعي</dt><dd>${money(t.sub)}</dd></div>${t.off ? `<div><dt>خصم ٣ قطع أو أكتر</dt><dd>− ${money(t.off)}</dd></div>` : ''}<div><dt>الشحن</dt><dd>${t.ship ? money(t.ship) : 'مجاني'}</dd></div><div class="tt"><dt>الإجمالي</dt><dd><small>EGP</small> ${money(t.net + t.ship)}</dd></div></dl>`;
};
const PAY = [
  ['cod', 'الدفع عند الاستلام', 'ادفع كاش لمندوب الشحن لما يوصلك الطلب. جهّز المبلغ المظبوط لو تقدر.'],
  ['card', 'كارت بنكي أو محفظة إلكترونية', 'بعد ما تضغط «إتمام الطلب» هتتحوّل لصفحة شركة الدفع الآمنة عشان تكمّل، وبعدين ترجع للمتجر.'],
];
function checkoutView() {
  const t = totals();
  if (!t.count) return `<div class="ck"><header class="ckh">${logo()}</header><div class="ckempty"><h1>السلة فاضية</h1><p>ضيف منتج الأول وبعدين كمّل الطلب.</p><button class="ckb" ${A('go', { view: 'home' })}>ارجع للمتجر</button></div></div>`;
  return `<div class="ck">
  <header class="ckh">${logo()}<a href="#" ${A('go', { view: 'cart' })} aria-label="ارجع للسلة">${I.bag}</a></header>
  <details class="cksum"><summary><span>ملخّص الطلب ${I.down}</span>${money(t.net + t.ship)}</summary>${summary()}</details>
  <div class="ckg"><form class="ckf" data-form="checkout" novalidate>
    <section><h2>بيانات التواصل</h2>${field('ck-mail', 'رقم الموبايل أو الإيميل', '01005550123', 'required inputmode="email" autocomplete="email"')}<label class="cb"><input type="checkbox" id="ck-news"> ابعتولي العروض الجديدة</label></section>
    <section><h2>التوصيل</h2>
      <label class="f"><span>البلد / المنطقة</span><select id="ck-country"><option>مصر</option></select></label>
      <div class="two">${field('ck-first', 'الاسم الأول', 'سلمى', 'required autocomplete="given-name"')}${field('ck-last', 'اسم العيلة', 'عبد الرحمن', 'required autocomplete="family-name"')}</div>
      ${field('ck-addr', 'العنوان (رقم العمارة والشارع)', '١٢ شارع النصر', 'required autocomplete="street-address"')}
      ${field('ck-apt', 'الشقة أو الدور أو علامة مميزة (اختياري)', 'الدور الرابع، شقة ٨')}
      <div class="three">${field('ck-city', 'المدينة أو الحي', 'المعادي', 'required')}<label class="f"><span>المحافظة</span><select id="ck-gov">${GOV.map(g => `<option>${g}</option>`).join('')}</select></label>${field('ck-zip', 'الرمز البريدي (اختياري)', '', 'inputmode="numeric"')}</div>
      ${field('ck-phone', 'رقم الموبايل للمندوب', '01005550123', 'required inputmode="tel" pattern="01[0125][0-9]{8}" autocomplete="tel"')}
    </section>
    <section><h2>طريقة الشحن</h2><div class="opt"><label class="on"><input type="radio" name="ship" checked><span><b>شحن للبيت</b><small>من يومين لـ ٥ أيام شغل</small></span>${t.ship ? money(t.ship) : '<b>مجاني</b>'}</label></div></section>
    <section><h2>الدفع</h2><p class="sec">كل المعاملات آمنة ومشفّرة.</p><div class="opt">${PAY.map(([k, n, d]) => `<label class="${S.pay === k ? 'on' : ''}"><input type="radio" name="pay" value="${k}" data-c="pay" ${S.pay === k ? 'checked' : ''}><span><b>${n}</b></span>${k === 'card' ? I.lock : I.cash}</label>${S.pay === k ? `<p class="od">${d}</p>` : ''}`).join('')}</div></section>
    <section><h2>عنوان الفاتورة</h2><div class="opt"><label class="on"><input type="radio" name="bill" checked><span>نفس عنوان الشحن</span></label><label><input type="radio" name="bill"><span>عنوان فاتورة تاني</span></label></div></section>
    <p class="err" role="alert"></p>
    <button class="ckb">إتمام الطلب</button>
    <nav class="ckl"><a href="#">سياسة الاستبدال</a><a href="#">الشحن</a><a href="#">الخصوصية</a></nav>
  </form><aside class="cka">${summary()}</aside></div></div>`;
}
function doneView() {
  const t = S.last || totals(), items = S.lastCart || S.cart, w = S.who || { f: 'سلمى', l: 'عبد الرحمن', a: '١٢ شارع النصر، الدور الرابع', c: 'المعادي', g: 'القاهرة' };
  return `<div class="ck"><header class="ckh">${logo()}</header><div class="ckg"><div class="ckf">
    <div class="ty"><span class="tick">${I.check}</span><div><small>رقم التأكيد: عيّنة تجريبية</small><h1>شكراً يا ${w.f}، طلبك اتسجّل</h1></div></div>
    <section class="card"><h2>طلبك اتأكد</h2><p>هتوصلك رسالة تأكيد، والمندوب هيكلّمك قبل ما ييجي.</p>${S.pay === 'cod' ? `<p class="codbox">${I.cash}<span>جهّز <b>${num(t.net + t.ship)} جنيه</b> كاش وقت الاستلام</span></p>` : `<p class="codbox">${I.lock}<span>الدفع تم من خلال شركة الدفع</span></p>`}</section>
    <section class="card"><h2>بيانات الطلب</h2><div class="two"><div><b>عنوان الشحن</b><p>${w.f} ${w.l}<br>${w.a}<br>${w.c}، ${w.g}<br>مصر</p></div><div><b>طريقة الدفع</b><p>${PAY.find(p => p[0] === S.pay)[1]}</p><b>طريقة الشحن</b><p>شحن للبيت</p></div></div></section>
    <button class="ckb" ${A('go', { view: 'home' })}>كمّل تسوّق</button>
  </div><aside class="cka"><ul class="cks">${items.map(l => `<li><span class="th">${img(l.id)}<em>${num(l.q)}</em></span><span><b>${BY[l.id].n}</b><small>${vname(l)}</small></span>${money(unit(l) * l.q)}</li>`).join('')}</ul><dl class="ckt">${t.off ? `<div><dt>خصم ٣ قطع أو أكتر</dt><dd>− ${money(t.off)}</dd></div>` : ''}<div><dt>الشحن</dt><dd>${t.ship ? money(t.ship) : 'مجاني'}</dd></div><div class="tt"><dt>الإجمالي</dt><dd>${money(t.net + t.ship)}</dd></div></dl></aside></div></div>`;
}

/* ---------- rendering ---------- */
const PARTS = {
  count: () => { const n = totals().count; return n ? num(n) : ''; },
  add: id => C.add(BY[id], S.cart.filter(l => l.id === id)),
  drawer: () => C.drawer(totals()),
  cart: () => C.cart(totals()),
  bar: () => C.bar ? C.bar(totals()) : '',
  buy: id => C.buy(BY[id]),
  sticky: id => C.sticky(BY[id]),
  fbt: id => C.fbt(BY[id]),
  shop: () => C.shop(),
  room: k => C.room(k),
};
function refresh(only) {
  const f = document.activeElement, mark = f && f.dataset && f.dataset.a ? [f.dataset.a, f.dataset.k || f.dataset.id || f.dataset.d || '', f.closest('[data-r]')?.dataset.r] : null;
  $$('[data-r]').forEach(e => { if (!only || only.includes(e.dataset.r)) e.innerHTML = DG(String(PARTS[e.dataset.r](e.dataset.arg))); });
  if (mark && !document.contains(f)) {
    const scope = mark[2] ? $$(`[data-r="${mark[2]}"]`) : [document];
    for (const s of scope) {
      const e = $$('[data-a]', s).find(e => e.dataset.a === mark[0] && (e.dataset.k || e.dataset.id || e.dataset.d || '') === mark[1]) || $$('[data-a="inc"]', s).find(e => (e.dataset.k || '').startsWith(mark[1] + '.'));
      if (e) { e.focus({ preventScroll: true }); break; }
    }
  }
}
function render(top = true) {
  document.body.className = `c${S.c} v-${S.view}`;
  const v = { home: () => C.home(), product: () => C.product(BY[S.pid]), cart: () => C.cartPage(), checkout: checkoutView, done: doneView }[S.view];
  $('#app').innerHTML = DG(S.view === 'checkout' || S.view === 'done' ? v() : C.frame(v()));
  $('#drawer').innerHTML = `<div class="r" data-r="drawer" data-arg=""></div>`;
  refresh();
  if (C.after) C.after();
  placeHots();
  if (top) scrollTo(0, 0);
}
function go(view, id) {
  if (!['home', 'product', 'cart', 'checkout', 'done'].includes(view)) view = 'home';
  if (id && BY[id]) S.pid = id;
  S.v = 0; S.n = 1; S.fbt = {};
  S.view = view;
  closeAll();
  render();
  tell({ t: 'nav', view: S.view, pid: S.pid });
}
const dlg = id => $('#' + id);
function openD(id) { const d = dlg(id); if (!d.open) d.showModal(); document.documentElement.classList.add('lock'); tell({ t: 'nav', view: id === 'drawer' ? 'drawer' : S.view, pid: S.pid }); }
function closeAll() { ['drawer', 'menu'].forEach(i => dlg(i).open && dlg(i).close()); }
let toastT;
function toast(p) {
  const t = $('#toast');
  t.innerHTML = toastHTML(p); t.classList.add('on');
  clearTimeout(toastT); toastT = setTimeout(() => t.classList.remove('on'), 2600);
}
const FRAMED = window.parent !== window;
const tell = m => { if (FRAMED) parent.postMessage(m, '*'); };
function changed() { refresh(['count', 'add', 'drawer', 'cart', 'bar', 'fbt', 'room']); tell({ t: 'cart', cart: S.cart }); }
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const slide = (el, d) => el.scrollBy({ left: d * el.clientWidth * .8, behavior: calm ? 'auto' : 'smooth' });

const ACT = {
  go: d => go(d.view, d.id),
  add: d => { put(d.id, +(d.v || 0), +(d.q || 1)); changed(); C.onAdd ? C.onAdd(BY[d.id]) : toast(BY[d.id]); },
  addp: () => { put(S.pid, S.v, S.n); changed(); C.onAdd ? C.onAdd(BY[S.pid]) : toast(BY[S.pid]); },
  buyp: () => { put(S.pid, S.v, S.n); changed(); go('checkout'); },
  many: d => { d.ids.split(',').forEach(i => { if (!inCart(i)) put(i, i === S.pid && S.view === 'product' ? S.v : 0, 1); }); changed(); openD('drawer'); },
  inc: d => { const l = S.cart.find(l => key(l) === d.k); setQ(d.k, (l ? l.q : 0) + 1); changed(); },
  dec: d => { const l = S.cart.find(l => key(l) === d.k); setQ(d.k, (l ? l.q : 0) - 1); changed(); },
  rem: d => { setQ(d.k, 0); changed(); },
  open: () => openD('drawer'),
  menu: () => { $('#menu').innerHTML = DG(C.menu ? C.menu() : ''); openD('menu'); },
  close: () => closeAll(),
  cat: d => { S.cat = d.cat; S.q = ''; if (S.view !== 'home') go('home'); closeAll(); refresh(['shop']); const s = $('[data-shop]'); if (s && d.stay === undefined) s.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); if (C.after) C.after(); },
  to: d => { closeAll(); if (S.view !== 'home') go('home'); const e = document.getElementById(d.to); if (e) e.scrollIntoView({ block: 'start', behavior: calm ? 'auto' : 'smooth' }); },
  nq: d => { S.n = Math.max(1, Math.min(20, S.n + +d.d)); refresh(['buy', 'sticky']); },
  setn: d => { S.n = +d.n; refresh(['buy', 'sticky']); },
  fbt: d => { S.fbt[d.id] = S.fbt[d.id] === false; refresh(['fbt']); },
  shot: d => { const g = $('.gal'); $$('.gal>*').forEach((e, i) => e.classList.toggle('on', i === +d.i)); $$('.ths button').forEach((e, i) => e.setAttribute('aria-pressed', i === +d.i)); if (g && g.scrollWidth > g.clientWidth + 4) g.children[+d.i].scrollIntoView({ block: 'nearest', inline: 'center', behavior: calm ? 'auto' : 'smooth' }); },
  slide: (d, el) => slide($(d.on), +d.d),
  hot: (d, el) => { const w = el.closest('[data-look]'); $$('.hot', w).forEach(h => h.setAttribute('aria-expanded', h === el && h.getAttribute('aria-expanded') !== 'true')); },
};
document.addEventListener('click', e => {
  const el = e.target.closest('[data-a]');
  if (!el) { if (e.target.closest('a[href="#"]')) e.preventDefault(); if (e.target.tagName === 'DIALOG') closeAll(); return; }
  if (el.tagName === 'A') e.preventDefault();
  const f = ACT[el.dataset.a];
  if (f) f(el.dataset, el);
});
document.addEventListener('change', e => {
  const c = e.target.dataset.c;
  if (c === 'var') { S.v = +e.target.value; refresh(['buy', 'sticky', 'fbt']); $(`input[name=variant][value="${S.v}"]`)?.focus({ preventScroll: true }); }
  if (c === 'pay') { S.pay = e.target.value; const y = scrollY, typed = $$('.ckf input[id], .ckf select').map(i => [i.id, i.type === 'checkbox' ? i.checked : i.value]); render(false); typed.forEach(([i, v]) => { const e = document.getElementById(i); if (e) e[e.type === 'checkbox' ? 'checked' : 'value'] = v; }); scrollTo(0, y); $(`input[value=${S.pay}]`)?.focus({ preventScroll: true }); }
  if (c === 'sort') { S.sort = e.target.value; refresh(['shop']); }
});
document.addEventListener('input', e => { if (e.target.dataset.c === 'q') { S.q = e.target.value.trim(); if (S.view !== 'home') return; refresh(['shop']); } });
document.addEventListener('submit', e => {
  e.preventDefault();
  if (e.target.dataset.form !== 'checkout') return;
  const bad = $$('input[required]', e.target).find(i => !i.value.trim() || !i.checkValidity());
  $$('.f', e.target).forEach(f => f.classList.toggle('bad', !!bad && f.contains(bad)));
  if (bad) { $('.err').textContent = bad.id === 'ck-phone' ? 'اكتب رقم موبايل مصري صحيح من ١١ رقم' : 'كمّل الخانة دي عشان نقدر نوصّلك'; bad.focus(); return; }
  const T = i => document.getElementById(i).value.trim().replace(/[&<>"]/g, m => '&#' + m.charCodeAt() + ';');
  S.who = { f: T('ck-first'), l: T('ck-last'), a: [T('ck-addr'), T('ck-apt')].filter(Boolean).join('، '), c: T('ck-city'), g: T('ck-gov') };
  S.last = totals(); S.lastCart = S.cart; S.cart = [];
  tell({ t: 'cart', cart: [] });
  go('done');
});
addEventListener('message', e => {
  if (!FRAMED || e.source !== parent || !e.data) return;
  const m = e.data;
  if (m.t === 'cart') { S.cart = cleanCart(m.cart); if (S.view === 'checkout') render(false); else refresh(['count', 'add', 'drawer', 'cart', 'bar', 'fbt', 'room']); }
  if (m.t === 'go') { const same = m.view === S.view && (!m.pid || m.pid === S.pid); if (same) closeAll(); else if (m.view === 'drawer') { if (['checkout', 'done'].includes(S.view)) go('home'); openD('drawer'); } else go(m.view, m.pid); }
});

function boot() {
  const [c, view, pid] = location.hash.slice(1).split('-');
  S.c = CONCEPTS[c] ? +c : 1;
  C = CONCEPTS[S.c];
  document.documentElement.dataset.c = S.c;
  ['drawer', 'menu'].forEach(i => dlg(i).addEventListener('close', () => { if (!dlg('drawer').open && !dlg('menu').open) document.documentElement.classList.remove('lock'); if (i === 'drawer') tell({ t: 'nav', view: S.view, pid: S.pid }); }));
  if (!FRAMED) S.cart = [{ id: 'fanous', v: 0, q: 1 }, { id: 'curtain', v: 0, q: 1 }];
  if (pid && BY[pid]) S.pid = pid;
  S.view = ['product', 'cart', 'checkout', 'done'].includes(view) ? view : 'home';
  render();
  if (view === 'drawer') openD('drawer');
  tell({ t: 'ready' });
}

/* ---------- shop-the-look: photo with tappable products (positions in % from the left/top) ---------- */
const LOOKS = {
  modern: [['crescent', 36.5, 50], ['fanous', 50, 40], ['wood', 60.5, 55]],
  table: [['dates', 48.5, 60], ['nuts', 71, 47], ['cannon', 33, 41], ['fanous', 51, 28], ['runner', 80, 68], ['cloth', 30, 80]],
  balcony: [['string', 12, 66], ['zeena', 37, 20], ['fanous', 51, 67]],
  kids: [['kids', 50, 54]],
  living: [['curtain', 25, 30], ['cushions', 28, 65], ['tv', 72, 49], ['crescent', 86, 50], ['cannon', 92, 55], ['fanous', 80, 53]],
};
const look = k => `<div class="look" data-look>${life(k, 'ركن متزيّن بمنتجات طلباوي')}${(LOOKS[k] || []).map(([id, x, y]) => `<button class="hot" ${A('hot', { x, y })} aria-expanded="false" aria-label="${BY[id].n}"><i></i></button><div class="pop">${link(BY[id], `<b>${BY[id].n}</b>${price(BY[id])}`)}${R('add', id)}</div>`).join('')}</div>`;

/* keep hotspots on their product however the photo is cropped */
function placeHots() {
  $$('[data-look]').forEach(w => {
    const im = $('.life', w), W = w.clientWidth, H = w.clientHeight, iw = im.naturalWidth, ih = im.naturalHeight;
    if (!iw || !W) { im.onload = placeHots; return; }
    const k = Math.max(W / iw, H / ih), [px, py] = getComputedStyle(im).objectPosition.split(' ').map(v => parseFloat(v) / 100);
    $$('.hot', w).forEach(h => {
      const x = h.dataset.x / 100 * iw * k + (W - iw * k) * px, y = h.dataset.y / 100 * ih * k + (H - ih * k) * py, pop = h.nextElementSibling;
      h.hidden = x < 14 || x > W - 14 || y < 14 || y > H - 14;
      h.style.left = x + 'px'; h.style.top = y + 'px';
      pop.style.left = Math.max(8, Math.min(W - 218, x > W / 2 ? x - 210 : x)) + 'px'; pop.style.top = y + 'px';
      pop.classList.toggle('u', y > H * .55);
    });
  });
}
addEventListener('resize', placeHots);
