/* Theme checks against the local preview.   node server.js &   then   node test.js [layout|journey|files]
   Needs playwright; set CHROME to a Chromium binary if it isn't installed the usual way. */
const { chromium } = require('playwright'), assert = require('assert'), fs = require('fs'), path = require('path');
const U = 'http://127.0.0.1:' + (process.env.PORT || 8098), T = path.join(__dirname, '../vondera-theme');
const PAGES = ['/', '/collections/lanterns', '/collections/all', '/collections', '/products/fanous', '/products/boxfull', '/products/wood', '/cart', '/search?q=%D8%B1%D9%85%D8%B6%D8%A7%D9%86', '/pages/contact', '/signin', '/signup', '/profile', '/nope', '/?store=empty', '/cart?store=empty', '/collections/all?store=empty', '/?lang=en', '/products/fanous?lang=en', '/cart?lang=en'];
const WIDTHS = [360, 375, 390, 430, 768, 1024, 1240, 1440];
let bad = 0, n = 0;
const fail = (m) => { bad++; console.log('FAIL', m); };

async function layout(b) {
  await Promise.all(WIDTHS.map(async (w) => {
    for (const p of PAGES) {
      const c = await b.newContext({ viewport: { width: w, height: 850 } }), g = await c.newPage(), er = [];
      g.on('pageerror', (e) => er.push(e.message)); g.on('response', (r) => r.status() >= 400 && !p.startsWith('/nope') && er.push(r.status() + ' ' + r.url()));
      if (p.startsWith('/cart') && !p.includes('empty')) await c.request.post(U + '/cart/add.js', { data: { items: [{ id: 'Variant_curtain_1', quantity: 2 }, { id: 'Variant_boxfull_0', quantity: 1 }] } });
      await g.goto(U + p, { waitUntil: 'networkidle' }); n++;
      er.push(...await g.evaluate(() => {
        const W = document.documentElement.clientWidth, out = [], vis = (e) => e.checkVisibility({ visibilityProperty: true, opacityProperty: true });
        if (document.documentElement.scrollWidth > W + 1) out.push('page is ' + document.documentElement.scrollWidth + 'px wide');
        for (const e of document.querySelectorAll('main *, header *, footer *, .bb, .stk *')) {
          if (!vis(e) || e.closest('.rail,.chips,.flags,.visually-hidden,.skip-link,.drawer:not(.is-open)')) continue;
          const r = e.getBoundingClientRect(), n = e.tagName + '.' + (e.className.baseVal ?? e.className) + ' "' + e.textContent.trim().slice(0, 25) + '"';
          if (r.width && (r.right > W + 1 || r.left < -1)) out.push('off screen ' + n);
          const text = [...e.childNodes].some((c) => c.nodeType === 3 && c.data.trim());
          if (text && parseFloat(getComputedStyle(e).fontSize) < 12.9) out.push('small text ' + n);
          if (text && e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== 'visible' && e.tagName !== 'SELECT') out.push('clipped ' + n);
          if (/^(BUTTON|SELECT)$/.test(e.tagName) && (r.height < 40 || r.width < 40)) out.push('small target ' + Math.round(r.width) + 'x' + Math.round(r.height) + ' ' + n);
        }
        const h1 = [...document.querySelectorAll('h1')].filter(vis).length; if (h1 !== 1) out.push(h1 + ' visible h1');
        const ids = [...document.querySelectorAll('[id]')].map((e) => e.id), twice = ids.find((x, i) => ids.indexOf(x) !== i); if (twice) out.push('duplicate id ' + twice);
        for (const i of document.querySelectorAll('img')) if (!i.hasAttribute('alt')) out.push('no alt ' + i.src);
        return [...new Set(out)].slice(0, 6);
      }));
      er.forEach((e) => fail(`${w} ${p}: ${e}`)); await c.close();
    }
  }));
}

async function journey(b) {
  await Promise.all([390, 1440].map(async (w) => {
    const c = await b.newContext({ viewport: { width: w, height: 850 } }), g = await c.newPage(), er = []; g.on('pageerror', (e) => er.push(e.message));
    const cart = async () => (await c.request.get(U + '/cart.js')).json(), ok = (m) => { n++; console.log(`ok ${w} ${m}`); };
    const card = (h) => g.locator(`#market [data-panel]:not([hidden]) [data-product-id="Product_${h}"][data-quick-add]`);
    await g.goto(U + '/', { waitUntil: 'networkidle' });
    const foot = await g.evaluate(() => { const f = document.querySelector('footer'), wa = f.querySelector('.ft__wa'); return { h: f.offsetHeight, links: [...f.querySelectorAll('a')].map((x) => x.href).join(' '), pay: [...f.querySelectorAll('.pay img')].map((x) => x.alt).join(), readable: getComputedStyle(wa).color !== getComputedStyle(wa).backgroundColor }; });
    assert.match(foot.links, /wa\.me\/201299982648/); assert.match(foot.links, /mailto:talabawystore@gmail\.com/); assert.match(foot.links, /facebook\.com\/talabawy/); assert.match(foot.links, /instagram\.com\/talabawystore/); assert.equal(foot.pay, 'Visa,Mastercard'); assert(foot.readable); assert(foot.h < (w < 700 ? 480 : 260), 'footer height ' + foot.h); ok('footer: contact, social, payment logos, compact');
    const visible = await g.locator('#market [data-panel=all] [data-quick-add]').count(); assert.equal(visible, 20); ok('all 20 products can be bought from the homepage');
    await card('crescent').locator('.ab').click(); await g.waitForSelector('#Toast.on'); assert.equal((await cart()).items[0].quantity, 1);
    await card('crescent').locator('[data-step="1"]').click(); await g.waitForFunction(() => document.querySelector('#market [data-panel=all] [data-product-id=Product_crescent][data-quick-add] [data-stepper] b').textContent === '٢'); assert.equal((await cart()).total_price, 59000); ok('quick add, then the stepper');
    await card('fanous').locator('select').selectOption('Variant_fanous_1'); assert.match(await g.locator('#market [data-panel=all] [data-card]').first().locator('[data-card-price]').innerText(), /٥٨٠/);
    await card('fanous').locator('.ab').click(); await g.waitForFunction(() => document.querySelector('[data-bar-count]').textContent === '٣'); assert.equal((await cart()).items[1].id, 'Variant_fanous_1'); ok('a chosen size changes the price and is what lands in the cart');
    assert.equal(await g.locator('[data-cart-bar]').isVisible(), w < 1000); if (w < 1000) assert.match(await g.locator('[data-cart-bar]').innerText(), /١٬١٧٠[\s\S]*|مبروك/);
    await g.locator('.door').nth(3).click(); await g.waitForTimeout(600); assert.equal(await g.locator('[data-panel]:not([hidden]) [data-card]').count(), 4); assert.equal(new URL(g.url()).pathname, '/'); await g.locator('[data-panel]:not([hidden]) [data-door=all]').click(); ok('doors filter without leaving the page');
    await g.locator('.bk').click(); await g.waitForSelector('#CartDrawer.is-open [data-suggest-list] article'); const s = await g.locator('#CartDrawer').innerText(); assert.match(s, /١٬١٧٠/); assert.match(s, /مبروك/); assert.match(s, /علينا/);
    const sug = g.locator('#CartDrawer [data-suggest-list] button').first(), sid = await sug.getAttribute('data-add-id'); await sug.click(); await g.waitForFunction((n) => document.querySelectorAll('#CartDrawer .rc li').length === n, 3); assert((await cart()).items.some((i) => i.id === sid)); ok('drawer: total, free delivery and a suggested product');
    await g.locator('#CartDrawer .rm').first().click(); await g.waitForFunction(() => document.querySelectorAll('#CartDrawer .rc li').length === 2); ok('drawer: remove'); await g.keyboard.press('Escape'); assert.equal(await g.locator('#CartDrawer.is-open').count(), 0);
    await c.request.post(U + '/cart/change.js', { data: { id: sid, quantity: 0 } }); await g.goto(U + '/', { waitUntil: 'networkidle' });
    await g.locator('.story [data-take-set]').click(); await g.waitForSelector('#CartDrawer.is-open'); assert.equal((await cart()).items.length, 4); ok('take the whole story set');
    await g.goto(U + '/products/fanous', { waitUntil: 'networkidle' }); await g.locator('.option__value', { hasText: 'كبير' }).click(); await g.waitForFunction(() => /٥٨٠/.test(document.querySelector('[data-sticky-price]').textContent)); assert.match(await g.locator('.tk').innerText(), /٥٨٠/); assert.match(await g.locator('.fbs [data-set-total]').innerText(), /١٬٢٣٥/); ok('product: size updates the price, the sticky bar and the set');
    await g.locator('.p3 [data-qty-step="1"]').click(); const before = (await cart()).items.find((i) => i.id === 'Variant_fanous_1').quantity; await g.locator(w < 700 ? '.stk .cta' : '[data-add-button]').click(); await g.waitForSelector('#CartDrawer.is-open'); assert.equal((await cart()).items.find((i) => i.id === 'Variant_fanous_1').quantity, before + 2); ok('product: add two'); await g.keyboard.press('Escape');
    await g.locator('.fbs input').nth(1).uncheck(); assert.match(await g.locator('.fbs [data-set-total]').innerText(), /٩٤٠/); ok('product: untick part of the set');
    await g.goto(U + '/cart', { waitUntil: 'networkidle' }); const lines = await g.locator('.cp .rc li').count(); await g.locator('.cp .r2 [data-line-change]').first().click(); await g.locator('.cp .rm').first().click(); await g.waitForFunction((n) => document.querySelectorAll('.cp .rc li').length === n, lines - 1); const t = await cart(); const shown = (await g.locator('.cp .tt dd').innerText()).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d)).replace(/\D/g, ''); assert.equal(Number(shown), t.total_price / 100); ok('cart page: change, remove, total matches');
    const plus = () => g.evaluate(() => { const x = document.querySelectorAll('.cp .rc li'); x[0].querySelector('[data-line-change]').click(); x[x.length - 1].querySelector('.rm').click(); });
    if (lines > 2) { const had = await cart(); await plus(); await g.waitForFunction((n) => document.querySelectorAll('.cp .rc li').length === n && !document.querySelector('.cp .is-loading'), lines - 2); await g.waitForTimeout(300); assert.equal((await cart()).items[0].quantity, had.items[0].quantity + 1); assert.equal(await g.locator('.cp .rc li').count(), lines - 2); ok('cart page: two taps at once both count'); }
    await g.locator('.cp .rc .cta').click(); await g.waitForSelector('#vondera-checkout'); ok('goes to checkout');
    await g.goto(U + '/products/kids'); await g.locator('.shopify-payment-button__button').click(); await g.waitForSelector('#vondera-checkout'); ok('buy now goes to checkout');
    await g.goto(U + '/collections/all', { waitUntil: 'networkidle' }); assert.equal(await g.locator('.toolbar select').count(), 0); assert.equal(await g.locator('.chips').isVisible(), w < 1240); assert.equal(await g.locator('.header__end a[href*=profile]').count(), 0);
    const side = await g.evaluate(() => { const x = (q) => document.querySelector(q).getBoundingClientRect(); return x('.sort').right - x('.toolbar').right; }); assert(Math.abs(side) < 2, 'sort is at the start'); await g.locator('.sort summary').click(); const box = await g.locator('.sort .filters__panel').boundingBox(); assert(box.x >= 0 && box.x + box.width <= w);
    await g.keyboard.press('Escape'); assert.equal(await g.locator('.sort[open]').count(), 0); await g.locator('.sort summary').click(); await g.locator('.toolbar details:not(.sort) summary').first().click(); assert.equal(await g.locator('.toolbar details[open]').count(), 1); await g.locator('.sort summary').click(); await g.locator('.sort button').nth(1).click(); await g.waitForURL(/sort_by=/); assert.equal(await g.locator('.sort button[aria-current]').count(), 1); ok('collection: one nav, custom sort menu at the start, no profile icon');
    await g.goto(U + '/products/wood'); assert(await g.locator('[data-add-button]').isDisabled()); assert.equal(await g.locator('.stk').count(), 0); ok('sold out cannot be added');
    await g.goto(U + '/'); await g.locator('[data-open=SearchModal]').click(); await g.locator('#SearchModalInput').fill('فانوس'); await g.waitForSelector('.predictive a'); ok('search suggests products');
    if (w < 1000) { await g.keyboard.press('Escape'); await g.locator('[data-open=MenuDrawer]').click(); await g.locator('#MenuDrawer .mobile-nav a').first().click(); await g.waitForURL('**/collections/lanterns'); ok('phone menu'); }
    er.forEach((e) => fail(`${w} ${e}`)); await c.close();
  }));
}

/* The written rules in AI_INSTRUCTIONS.md that can be checked without Vondera. */
function files() {
  const all = fs.readdirSync(T, { recursive: true }).map(String).filter((f) => /^(layout|templates|sections|snippets|assets|config|locales)\//.test(f) && fs.statSync(path.join(T, f)).isFile());
  const doc = fs.readFileSync(path.join(T, 'AI_INSTRUCTIONS.md'), 'utf8'), rd = (f) => fs.readFileSync(path.join(T, f), 'utf8');
  const list = (s) => doc.slice(doc.indexOf(s)).match(/`([^`]+)`/)[1].split(/\s+/);
  const yes = new Set([...list('Supported Shopify filters:'), ...'abs append at_least at_most capitalize ceil compact concat date default divided_by downcase escape escape_once first floor join last lstrip map minus modulo newline_to_br plus prepend remove remove_first replace replace_first reverse round rstrip size slice sort sort_natural split strip strip_html strip_newlines sum times truncate truncatewords uniq upcase url_decode url_encode where'.split(' ')]);
  const tags = new Set('assign capture case when else elsif endcase if endif unless endunless for endfor break continue cycle comment endcomment raw endraw liquid echo increment decrement tablerow endtablerow endcapture form endform paginate endpaginate style endstyle section sections render layout schema endschema stylesheet endstylesheet javascript endjavascript'.split(' '));
  let bytes = 0; const keys = (o, p = '') => Object.entries(o).flatMap(([k, v]) => (typeof v === 'object' ? keys(v, p + k + '.') : [p + k]));
  const ar = keys(JSON.parse(rd('locales/ar.json'))), en = keys(JSON.parse(rd('locales/en.default.json'))), group = (k) => k.replace(/\.(zero|one|two|few|many|other)$/, '');
  const A = new Set(ar.map(group)), E = new Set(en.map(group)); A.forEach((k) => E.has(k) || fail('only in ar.json: ' + k)); E.forEach((k) => A.has(k) || fail('only in en.default.json: ' + k));
  for (const f of all) {
    n++; const size = fs.statSync(path.join(T, f)).size; bytes += size;
    if (!/^[\w.\-/]+$/.test(f)) fail('file name ' + f);
    if (size > (f.startsWith('assets/') ? 5e6 : 256e3)) fail('too big ' + f);
    if (f.endsWith('.json')) { const j = JSON.parse(rd(f)); if (j.sections && !f.startsWith('locales/')) { for (const [id, s] of Object.entries(j.sections)) { if (!fs.existsSync(path.join(T, `sections/${s.type}.liquid`))) fail(`${f}: no section ${s.type}`); const sc = JSON.parse(rd(`sections/${s.type}.liquid`).match(/schema -?%\}([\s\S]*?)\{%/)[1]); const known = (d, o, w) => Object.keys(o || {}).forEach((k) => (d || []).some((x) => x.id === k) || fail(`${f}: ${w} has no setting ${k}`)); known(sc.settings, s.settings, s.type); Object.values(s.blocks || {}).forEach((b) => known((sc.blocks || []).find((x) => x.type === b.type)?.settings, b.settings, `${s.type}/${b.type}`)); } if (j.order.some((o) => !j.sections[o])) fail(f + ' order'); } continue; }
    if (!f.endsWith('.liquid')) continue;
    const s = rd(f).replace(/\{%-?\s*comment[\s\S]*?endcomment\s*-?%\}/g, ''), body = s.replace(/\{%-? schema[\s\S]*$/, '');
    for (const m of body.matchAll(/\{%-?\s*(\w+)/g)) if (!tags.has(m[1])) fail(`${f}: tag ${m[1]}`);
    for (const m of body.matchAll(/\{[{%]([\s\S]*?)[}%]\}/g)) for (const x of m[1].replace(/'[^']*'|"[^"]*"/g, "''").matchAll(/\|\s*(\w+)/g)) if (!yes.has(x[1])) fail(`${f}: filter ${x[1]} is not supported on Vondera`);
    for (const m of body.matchAll(/'([a-z_]+\.[a-z_.0-9]+)'\s*\|\s*t\b/g)) if (!A.has(m[1])) fail(`${f}: no translation ${m[1]}`);
    for (const m of body.matchAll(/render '([\w-]+)'/g)) if (!all.includes(`snippets/${m[1]}.liquid`)) fail(`${f}: no snippet ${m[1]}`);
    for (const m of body.matchAll(/'([\w.-]+\.(?:css|js|svg|webp|woff2))' \| asset_url/g)) if (!all.includes('assets/' + m[1])) fail(`${f}: no asset ${m[1]}`);
    if (!/video|line-properties/.test(f) && /https?:\/\/(?!vondera|wa\.me)/.test(body)) fail(f + ': loads from another host');
    if (f.startsWith('sections/')) { const sc = JSON.parse(s.match(/schema -?%\}([\s\S]*?)\{%-? endschema/)[1]); for (const g of [sc.settings, ...(sc.blocks || []).map((b) => b.settings)]) { const ids = (g || []).filter((x) => !['header', 'paragraph'].includes(x.type)).map((x) => x.id); if (ids.some((x) => !x) || new Set(ids).size !== ids.length) fail(f + ': setting ids'); } const used = [...body.matchAll(/section\.settings\.(\w+)/g)].map((m) => m[1]); used.forEach((k) => (sc.settings || []).some((x) => x.id === k) || fail(`${f}: section.settings.${k} isn't in the schema`)); }
  }
  console.log(`${all.length} files, ${Math.round(bytes / 1024)} KB`);
}
(async () => {
  const only = process.argv[2]; if (!only || only === 'files') files();
  if (only !== 'files') { const b = await chromium.launch({ executablePath: process.env.CHROME }); if (!only || only === 'layout') await layout(b); if (!only || only === 'journey') await journey(b).catch((e) => fail(e.stack.split('\n').slice(0, 12).join('\n'))); await b.close(); }
  console.log(bad ? `${bad} problems in ${n} checks` : `All ${n} checks passed`); process.exit(bad ? 1 : 0);
})();
