/* Concept 01, Modern Ramadan: a quiet catalogue. Desktop has a fixed side index, products run in chapters. */
{
  const card = (p, big = '') => `<article class="k ${big}">${link(p, `<span class="pn">${img(p.id)}</span>`, 'im')}<div class="kt">${link(p, `<h3>${p.n}</h3>`)}${price(p)}</div>${R('add', p.id, 'div', 'ka')}</article>`;
  const TX = {
    lanterns: 'نور هادي عند الباب وعلى السفرة.', lighting: 'فرع واحد كفاية يغيّر جو الأوضة.', home: 'قطع صغيرة، كل واحدة ليها مكان.',
    table: 'كل اللي السفرة محتاجاه قبل المدفع.', textiles: 'نقوش الخيامية بشكل يليق على بيت مودرن.', bundles: 'اختيارات جاهزة، أوفر من شرا القطع لوحدها.',
  };
  const chapter = ([k, , n]) => {
    const L = inCat(k);
    if (k === 'bundles') return `<section class="ch bun" id="${k}"><header><h2>${n}</h2><p>${TX[k]}</p></header>${L.map(p => `<article class="bn">${link(p, `<span class="pn">${img(p.id)}</span>`)}<div><h3>${link(p, p.n)}</h3><p>${p.has.map(i => BY[i].n).join('، ')}</p><div class="bp">${price(p)}<small>أوفر بـ ${num(saves(p))} جنيه</small></div>${R('add', p.id, 'div', 'wide')}</div></article>`).join('')}</section>`;
    return `<section class="ch" id="${k}"><header><h2>${n}</h2><p>${TX[k]}</p></header><div class="g ${L.length % 2 ? 'odd' : ''} n${L.length}">${L.map((p, i) => card(p, i === 0 ? 'big' : i === 3 ? 'wide4' : '')).join('')}</div></section>`;
  };
  const nav = () => CATS.map(c => `<a href="#" ${A('to', { to: c[0] })}>${c[1]}</a>`).join('');
  CONCEPTS[1] = {
    frame: x => `<div class="ann">الشحن علينا للطلبات من ${num(FREE_SHIP)} جنيه، والدفع عند الاستلام</div>
      <div class="shell"><aside class="side">${logo()}<nav aria-label="الأقسام">${nav()}</nav><button class="sb" ${A('open')}>${I.bag}<span>السلة</span>${R('count', '', 'b', 'ct')}</button></aside>
      <header class="top">${logo()}<button ${A('open')} aria-label="افتح السلة">${I.bag}${R('count', '', 'b', 'ct')}</button><nav class="rail" aria-label="الأقسام">${nav()}</nav></header>
      <main>${x}<footer><div>${logo()}<p>زينة رمضان للبيت المصري، بتوصلك لحد الباب.</p></div><nav><a href="#">الشحن والتوصيل</a><a href="#">الاستبدال</a><a href="#">كلّمنا</a></nav></footer></main></div>${R('bar')}`,
    add: (p, L) => L.length ? step(key(L[0]), L[0].q) : `<button class="ab" ${A('add', { id: p.id })} aria-label="ضيف ${p.n} للسلة">${I.plus}<span>ضيف للسلة</span></button>`,
    home: () => `<section class="hero"><div class="arch">${life('modern', 'صالة مودرن بفانوس نحاس وهلال منوّر', 'fetchpriority="high"')}</div><div class="ht"><h1>زينة هادية، ورمضان مالي البيت</h1><p>عشرين قطعة مختارة تليق على بيتك زي ما هو. اختار اللي يعجبك من هنا على طول.</p><a href="#" class="cta" ${A('to', { to: 'lanterns' })}>ابدأ بالفوانيس</a></div></section>
      ${CATS.slice(0, 3).map(chapter).join('')}
      <section class="ch lk"><header><h2>خد الركن كله</h2><p>دوس على أي قطعة في الصورة وضيفها.</p></header>${look('modern')}</section>
      ${CATS.slice(3).map(chapter).join('')}
      <section class="ch tr">${TRUST.map(([i, a, b]) => `<div>${I[i]}<h3>${a}</h3><p>${b}</p></div>`).join('')}</section>
      <section class="ch fq"><header><h2>أسئلة قبل ما تطلب</h2></header><div>${faq()}</div></section>`,
    product: p => `<nav class="cr"><a href="#" ${A('go', { view: 'home' })}>الرئيسية</a> / <a href="#" ${A('to', { to: p.c })}>${cat(p.c)[1]}</a></nav>
      <section class="pd"><div class="gal">${gallery(p).map(([t, h]) => `<figure class="${t}">${h}</figure>`).join('')}</div>
      <div class="inf"><h1>${p.n}</h1>${R('buy', p.id)}<p class="ds">${p.d}</p>${contents(p)}${specs(p)}<ul class="dl">${TRUST.map(([i, a, b]) => `<li>${I[i]}<span><b>${a}</b>${b}</span></li>`).join('')}</ul></div></section>
      <section class="ch"><header><h2>يليق معاه</h2><p>قطع اخترناها تكمّل نفس الركن.</p></header>${R('fbt', p.id)}</section>
      <section class="ch"><header><h2>من نفس القسم</h2></header><div class="g rel">${related(p, 4).map(p => card(p)).join('')}</div></section>${R('sticky', p.id)}`,
    buy: p => `<div class="pp">${money(pUnit(p))}${p.was ? `<s>${num(p.was + pUnit(p) - p.p)}</s><small>وفّرت ${num(saves(p))} جنيه</small>` : ''}</div>${variants(p)}<div class="br">${qtyPick()}<button class="cta" ${A('addp')}>ضيف للسلة، ${num(pTotal(p))} جنيه</button></div><button class="ghost" ${A('buyp')}>اشتري دلوقتي</button>${p.has ? '' : `<p class="hint">خد ٣ قطع من نفس المنتج والخصم ١٠٪ ينزل لوحده.</p>`}`,
    sticky: p => `<div class="stk"><span><b>${p.short || p.n}</b>${money(pTotal(p))}</span><button class="cta" ${A('addp')}>ضيف للسلة</button></div>`,
    fbt: p => `<div class="fb">${fbtSet(p).map(i => `<label class="${S.fbt[i] === false ? 'off' : ''}"><input type="checkbox" ${S.fbt[i] === false ? '' : 'checked'} ${A('fbt', { id: i })}>${img(i)}<span>${BY[i].n}</span>${money(i === p.id ? pUnit(p) : BY[i].p)}</label>`).join('')}<div class="fs"><p>${pcs(fbtOn(p).length)}</p><b>${money(fbtSum(p))}</b><button class="cta" ${A('many', { ids: fbtOn(p).join(',') })} ${fbtOn(p).length ? '' : 'disabled'}>ضيفهم للسلة</button></div></div>`,
    drawer: t => `<div class="dw"><header><h2>السلة</h2><button ${A('close')} aria-label="اقفل السلة">${I.x}</button></header>${t.count ? `<div class="sh"><p>${shipLine(t)}</p>${ratio(t)}</div><ul class="ln">${lines()}</ul>${xs(2)}<footer>${sums(t)}<button class="cta" ${A('go', { view: 'checkout' })}>كمّل الطلب</button><button class="ghost" ${A('go', { view: 'cart' })}>شوف السلة كاملة</button></footer>` : empty()}</div>`,
    cartPage: () => `<section class="cp"><h1>سلة المشتريات</h1>${R('cart')}</section>`,
    cart: t => t.count ? `<div class="cg"><div><div class="sh"><p>${shipLine(t)}</p>${ratio(t)}</div><ul class="ln">${lines()}</ul><a href="#" class="ghost" ${A('go', { view: 'home' })}>كمّل تسوّق</a></div><aside>${sums(t)}<button class="cta" ${A('go', { view: 'checkout' })}>كمّل الطلب</button><p class="hint">تقدر تدفع كاش عند الاستلام.</p></aside></div>${xs(3)}` : empty(),
    bar: t => t.count && S.view === 'home' ? `<button class="pill" ${A('open')}>${I.bag}<span>${num(t.count)} في السلة</span>${money(t.net)}</button>` : '',
  };
  const lines = () => S.cart.map(l => `<li>${link(BY[l.id], `<span class="pn">${img(l.id)}</span>`)}<div><h3>${link(BY[l.id], BY[l.id].n)}</h3><small>${vname(l)}</small>${step(key(l), l.q)}</div><div class="le">${money(unit(l) * l.q)}<button ${A('rem', { k: key(l) })} aria-label="شيل ${BY[l.id].n}">${I.x}</button></div></li>`).join('');
  const sums = t => `<dl class="sm"><div><dt>المجموع</dt><dd>${money(t.sub)}</dd></div>${t.off ? `<div><dt>خصم الـ ٣ قطع</dt><dd>− ${money(t.off)}</dd></div>` : ''}<div><dt>الشحن</dt><dd>${t.ship ? money(t.ship) : 'مجاني'}</dd></div><div class="tt"><dt>الإجمالي</dt><dd>${money(t.net + t.ship)}</dd></div></dl>`;
  const xs = n => `<section class="xs"><h3>يليق مع اللي اخترته</h3><div>${suggest(n).map(p => `<article>${link(p, `<span class="pn">${img(p.id)}</span>`)}<div>${link(p, p.n)}${price(p)}</div>${R0(p.id)}</article>`).join('')}</div></section>`;
  const R0 = id => `<button class="ab" ${A('add', { id })} aria-label="ضيف ${BY[id].n}">${I.plus}</button>`;
  const empty = () => `<div class="em"><p>السلة لسه فاضية.</p><button class="cta" ${A('go', { view: 'home' })}>شوف الزينة</button></div>`;
}
