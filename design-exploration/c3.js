/* Concept 03, Luxury Ramadan Nights: a dark editorial lookbook with sticky photography, a spotlight piece and a typographic index. */
{
  const card = p => `<article class="k">${link(p, `<span class="stg">${img(p.id)}</span>`)}<div class="kt"><h3>${link(p, p.n)}</h3>${price(p)}</div>${R('add', p.id, 'div', 'ka')}</article>`;
  const CH = [
    ['noor', 'النور', 'wall', 'ضيّ خفيف على النحاس، والأوضة كلها تهدى.', ['fanous', 'crescent', 'walllight', 'curtain']],
    ['rokn', 'الركن', 'shelf', 'قطع تتحط لوحدها ومش محتاجة حاجة جنبها.', ['tv', 'cannon', 'wood', 'cushions']],
    ['maeda', 'المائدة', 'table', 'أول بلحة ليها طقوسها.', ['dates', 'nuts', 'runner', 'cloth']],
  ];
  const rows = (t) => S.cart.map(l => `<li>${link(BY[l.id], `<span class="stg">${img(l.id)}</span>`)}<div><h3>${link(BY[l.id], BY[l.id].n)}</h3><small>${vname(l)}</small><div class="lr">${step(key(l), l.q)}<button ${A('rem', { k: key(l) })}>إزالة</button></div></div>${money(unit(l) * l.q)}</li>`).join('');
  const sums = t => `<dl class="sm"><div><dt>المجموع</dt><dd>${money(t.sub)}</dd></div>${t.off ? `<div><dt>خصم الثلاث قطع</dt><dd>− ${money(t.off)}</dd></div>` : ''}<div><dt>التوصيل</dt><dd>${t.ship ? money(t.ship) : 'مجاني'}</dd></div><div class="tt"><dt>الإجمالي</dt><dd>${money(t.net + t.ship)}</dd></div></dl>`;
  const sug = n => `<div class="sg"><h3>يكتمل بها المشهد</h3><div>${suggest(n).map(p => `<article>${link(p, `<span class="stg">${img(p.id)}</span>`)}<p>${link(p, p.n)}</p>${money(p.p)}<button ${A('add', { id: p.id })} aria-label="أضف ${p.n}">أضف</button></article>`).join('')}</div></div>`;
  const empty = () => `<div class="em"><h2>السلة في انتظارك</h2><button class="cta" ${A('go', { view: 'home' })}>شوف المجموعة</button></div>`;
  CONCEPTS[3] = {
    frame: x => `<header class="hd"><button ${A('menu')}>${I.menu}<span>القائمة</span></button>${logo()}<button ${A('open')}><span>السلة</span>${I.bag}${R('count', '', 'b', 'ct')}</button></header><main>${x}</main>
      <footer class="ft">${logo()}<p>الدفع عند الاستلام. توصيل لكل المحافظات. استبدال خلال ١٤ يوم.</p><nav><a href="#">التوصيل</a><a href="#">الاستبدال</a><a href="#">تواصل معنا</a></nav></footer>${R('bar')}`,
    menu: () => `<div class="mn"><button ${A('close')} aria-label="اقفل">${I.x}</button><nav>${CH.map(c => `<a href="#" ${A('to', { to: c[0] })}>${c[1]}</a>`).join('')}<a href="#" ${A('to', { to: 'gifts' })}>الهدايا</a><a href="#" ${A('to', { to: 'index' })}>كل القطع</a></nav><p>التوصيل علينا للطلبات من ${num(FREE_SHIP)} جنيه</p></div>`,
    add: (p, L) => L.length ? step(key(L[0]), L[0].q) : `<button class="ab" ${A('add', { id: p.id })} aria-label="أضف ${p.n} للسلة">${I.plus}<span>أضف للسلة</span></button>`,
    onAdd: () => { if (innerWidth >= 900) openD('drawer'); else toast(BY[S.view === 'product' ? S.pid : S.cart[S.cart.length - 1].id]); },
    home: () => `<section class="hero">${life('luxury', 'فوانيس نحاس منوّرة في أوضة غامقة', 'fetchpriority="high"')}<div><h1>ليالي رمضان، على ضيّ النحاس</h1><a href="#" class="cta" ${A('to', { to: 'noor' })}>ادخل المجموعة</a></div></section>
      <p class="intro">عشرون قطعة لبيت بيستقبل ضيوفه بهدوء. نحاس مطروق، خشب محفور، وخيامية مصرية، كلها بضيّ دافي واحد.</p>
      ${CH.map(([id, n, ph, t, L], i) => `<section class="ch ${i % 2 ? 'alt' : ''}" id="${id}"><div class="ph">${life(ph, n)}<div><h2>${n}</h2><p>${t}</p></div></div><div class="cl">${L.map(i => card(BY[i])).join('')}</div></section>`).join(`
      `).replace('<section class="ch " id="maeda"', `<section class="spot"><div class="stg">${img('fanous')}</div><div><h2>الفانوس الكلاسيك</h2><p>${BY.fanous.d}</p><dl>${BY.fanous.s.slice(0, 3).map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join('')}</dl><div class="sb">${money(BY.fanous.p)}${R('add', 'fanous')}</div></div></section><section class="ch " id="maeda"`)}
      <section class="gf" id="gifts"><h2>هدايا تتفتح على مهل</h2><div class="rail">${inCat('bundles').map(p => `<article>${link(p, `<span class="stg">${img(p.id)}</span>`)}<h3>${link(p, p.n)}</h3><p>${p.has.map(i => BY[i].n).join('، ')}</p>${price(p)}${R('add', p.id)}</article>`).join('')}</div></section>
      <section class="ix" id="index"><header><h2>كل القطع</h2><p>اضغط على الاسم للتفاصيل، أو أضف على طول.</p></header><div class="ig"><ul>${CATS.map(([k, , n]) => `<li class="hh">${n}</li>` + inCat(k).map(p => `<li data-pv="${p.id}">${link(p, `${img(p.id)}<span>${p.n}</span>`)}${price(p)}${R('add', p.id)}</li>`).join('')).join('')}</ul><div class="pv" aria-hidden="true"><span class="stg">${img('fanous')}</span></div></div></section>
      <section class="fq"><h2>قبل الطلب</h2><div>${faq()}</div></section>`,
    after: () => { const pv = $('.pv img'); if (pv) $$('[data-pv]').forEach(li => li.addEventListener('pointerenter', () => { pv.src = `img/p/${li.dataset.pv}.webp`; })); },
    product: p => `<section class="sg1"><div class="stg">${img(p.id, 'fetchpriority="high"')}</div><div class="nm"><a href="#" ${A('go', { view: 'home' })}>${cat(p.c)[2]}</a><h1>${p.n}</h1><p>${p.d}</p></div></section><div class="dock">${R('buy', p.id)}</div>
      <section class="film rail" aria-label="صور وفيديو المنتج" tabindex="0">${gallery(p).slice(1).map(([t, h]) => `<figure class="${t}">${h}</figure>`).join('')}</section>
      ${p.has ? `<section class="inside"><h2>جوّه البوكس</h2>${contents(p)}</section>` : ''}
      <section class="two2"><div><h2>التفاصيل</h2>${specs(p)}</div><div><h2>التوصيل والدفع</h2><ul>${TRUST.map(([i, a, b]) => `<li>${I[i]}<span><b>${a}</b>${b}</span></li>`).join('')}</ul></div></section>
      <section class="fbs"><h2>المشهد كامل</h2>${R('fbt', p.id)}</section>
      <section class="rl"><h2>من نفس المجموعة</h2><div>${related(p, 4).map(card).join('')}</div></section>`,
    buy: p => `<div class="dk"><div class="pp">${money(pTotal(p))}${p.was && S.n === 1 ? `<s>${num(p.was)}</s>` : ''}${S.n >= 3 && !p.has ? '<small>بعد خصم ١٠٪</small>' : ''}</div>${variants(p)}${qtyPick()}<button class="cta" ${A('addp')}>أضف للسلة</button><button class="ln2" ${A('buyp')}>اشترِ الآن</button></div>`,
    sticky: () => '',
    fbt: p => `<div class="fb"><div class="stg gr">${fbtSet(p).map(i => `<span class="${S.fbt[i] === false ? 'off' : ''}">${img(i)}</span>`).join('')}</div><div>${fbtSet(p).map(i => `<label><input type="checkbox" ${S.fbt[i] === false ? '' : 'checked'} ${A('fbt', { id: i })}><span>${BY[i].n}</span>${money(i === p.id ? pUnit(p) : BY[i].p)}</label>`).join('')}<div class="ff">${money(fbtSum(p))}<button class="cta" ${A('many', { ids: fbtOn(p).join(',') })} ${fbtOn(p).length ? '' : 'disabled'}>أضف القطع المختارة</button></div></div></div>`,
    drawer: t => `<div class="dw"><header><h2>السلة</h2><button ${A('close')} aria-label="اقفل السلة">${I.x}</button></header>${t.count ? `<div class="d2"><div class="d3"><ul class="ln">${rows(t)}</ul><div class="sh">${ratio(t)}<p>${shipLine(t)}</p></div>${sums(t)}<button class="cta" ${A('go', { view: 'checkout' })}>إتمام الطلب</button><button class="ln2" ${A('go', { view: 'cart' })}>عرض السلة كاملة</button></div>${sug(4)}</div>` : empty()}</div>`,
    cartPage: () => `<section class="cp">${R('cart')}</section>`,
    cart: t => t.count ? `<header><h1>اختياراتك الليلة</h1><p>${pcs(t.count)}</p></header><div class="cg"><ul class="ln">${rows(t)}</ul><aside><div class="sh">${ratio(t)}<p>${shipLine(t)}</p></div>${sums(t)}<button class="cta" ${A('go', { view: 'checkout' })}>إتمام الطلب</button><button class="ln2" ${A('go', { view: 'home' })}>كمّل تسوّق</button><small>الدفع عند الاستلام متاح</small></aside></div>${sug(4)}` : empty(),
    bar: t => S.view === 'home' ? `<div class="fl"><button ${A('to', { to: 'index' })}>كل القطع</button><button ${A('open')}>السلة${t.count ? `، ${num(t.net)} جنيه` : ''}</button></div>` : '',
  };
}
