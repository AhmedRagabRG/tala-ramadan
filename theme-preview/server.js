/* Local stand-in for Vondera's Liquid engine, for looking at ../vondera-theme without a developer account.
   It follows the rules in vondera-theme/AI_INSTRUCTIONS.md with sample products. It is NOT Vondera: always confirm on
   `vondera theme check` and `vondera theme dev`.   node server.js [port]
   ?lang=en switches language, ?store=empty shows a store with no products (both stick until changed). */
const http = require('http'), fs = require('fs'), path = require('path');
const { Liquid, Tag, Value, Hash, evalToken } = require('liquidjs');
const THEME = path.join(__dirname, '../vondera-theme'), IMG = path.join(__dirname, '../design-exploration/img');
const DATA = require('./catalogue.json');
const read = (f) => fs.readFileSync(path.join(THEME, f), 'utf8');
const json = (f) => JSON.parse(read(f));
const PORT = Number(process.argv[2] || 8098);
const GOAL = 1000;

/* ---------- store data ---------- */
const products = DATA.products.map((p, n) => {
  const vs = (p.variants || [{ title: 'Default Title', extra: 0 }]).map((v, i) => ({ id: `Variant_${p.handle}_${i}`, title: v.title, options: [v.title], price: (p.price + v.extra) * 100, compare_at_price: p.was && !i ? p.was * 100 : null, available: !(p.handle === 'wood'), image: null }));
  const media = p.images.map((src) => ({ alt: p.title, media_type: 'image', preview_image: { src: '/img/' + src, alt: p.title } }));
  return { id: 'Product_' + p.handle, handle: p.handle, title: p.title, url: '/products/' + p.handle, description: p.description, price: vs[0].price, price_min: vs[0].price, price_varies: vs.some((v) => v.price !== vs[0].price), compare_at_price: vs[0].compare_at_price, available: vs.some((v) => v.available), variants: vs, has_only_default_variant: !p.variants, options_with_values: p.variants ? [{ name: p.option, values: p.variants.map((v) => v.title), selected_value: p.variants[0].title }] : [], media, featured_media: media[0], featured_image: media[0].preview_image, selected_or_first_available_variant: vs[0], _c: p.collection, _up: p.upsell };
});
const coll = (handle, title, items) => ({ id: handle, handle, title, url: '/collections/' + handle, products: items, products_count: items.length, description: '', image: null, filters: [
  { label: 'التوفر', type: 'list', active_values: [], values: [{ label: 'متوفر', value: '1', param_name: 'filter.v.availability', count: items.length, active: false }] },
  { label: 'السعر', type: 'price_range', active_values: [], values: [], min_value: { param_name: 'filter.v.price.gte', value: null }, max_value: { param_name: 'filter.v.price.lte', value: null } }], sort_by: '', default_sort_by: 'manual', sort_options: [{ value: 'manual', name: 'ترتيبنا' }, { value: 'price-ascending', name: 'السعر: من الأقل' }, { value: 'price-descending', name: 'السعر: من الأعلى' }] });
const store = (empty) => {
  const items = empty ? [] : products, c = { all: coll('all', 'كل الزينة', items.filter((p) => p._c !== 'bundles').concat(items.filter((p) => p._c === 'bundles'))) };
  if (!empty) DATA.collections.forEach((x) => { c[x.handle] = coll(x.handle, x.title, items.filter((p) => p._c === x.handle)); });
  return { items, c };
};
/* What the merchant would pick in the theme editor. */
const EDITOR = { index: { market: { blocks: { d1: { collection: 'lanterns' }, d2: { collection: 'lighting' }, d3: { collection: 'home' }, d4: { collection: 'table' }, d5: { collection: 'textiles' }, d6: { collection: 'bundles' } } }, story: { settings: { products: ['khcurtain', 'cushions', 'runner'] } }, boxes: { settings: { collection: 'bundles' } } } };

/* ---------- engine ---------- */
const engine = new Liquid({ root: [path.join(THEME, 'snippets')], extname: '.liquid', cache: false, strictFilters: true });
const fmt = (c) => (Number(c || 0) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
const args = (a) => Object.fromEntries(a.filter(Array.isArray));
const F = {
  asset_url: (f) => '/assets/' + f, image_url: (i) => (i && i.src) || i || '', money: (c) => fmt(c) + ' EGP', json: (v) => JSON.stringify(v === undefined ? null : v).replace(/</g, '\\u003c'),
  handleize: (s) => String(s).toLowerCase().replace(/\W+/g, '-'), payment_button: () => '',
  t(k, ...a) {
    const g = this.context.globals, find = (o) => String(k).split('.').reduce((x, y) => (x == null ? x : x[y]), o), p = args(a);
    let s = find(g._locale); if (s === undefined) { g._missing.add(k); return String(k); }
    if (typeof s === 'object') s = (p.count === 0 && s.zero) || (p.count === 1 && s.one) || s.other;
    return s.replace(/\{\{\s*(\w+)\s*\}\}/g, (_, n) => (p[n] ?? ''));
  },
};
for (const [n, f] of Object.entries(F)) engine.registerFilter(n, f);
for (const n of ['schema', 'stylesheet', 'javascript']) engine.registerTag(n, class extends Tag { constructor(t, r, l) { super(t, r, l); while (r.length) { const x = r.shift(); if (x.name === 'end' + n) return; } throw new Error('unclosed ' + n); } render() {} });
const block = (name, open, close) => engine.registerTag(name, class extends Tag {
  constructor(t, r, l, parser) { super(t, r, l); this.args = t.args; this.tpl = []; while (r.length) { const x = r.shift(); if (x.name === 'end' + name) return; this.tpl.push(parser.parseToken(x, r)); } throw new Error('unclosed ' + name); }
  * render(ctx, em) { const s = yield open(this.args, ctx, this.liquid); ctx.push(s.scope || {}); em.write(s.html || ''); yield this.liquid.renderer.renderTemplates(this.tpl, ctx, em); ctx.pop(); em.write(close); }
});
const val = (liquid, e, ctx) => liquid.evalValueSync(e, ctx);
block('form', (a, ctx, l) => { const type = a.match(/'([^']+)'/)[1], h = Object.fromEntries([...a.matchAll(/(\w+):\s*([^,]+)/g)].map((m) => [m[1], val(l, m[2].trim(), ctx)])); const act = { product: '/cart/add' }[type] || '#'; return { html: `<form method="post" action="${act}"${h.id ? ` id="${h.id}"` : ''}${h.class ? ` class="${h.class}"` : ''}>`, scope: { form: {} } }; }, '</form>');
block('paginate', (a, ctx, l) => { const m = a.match(/^(\S+)\s+by\s+(\S+)/); return { scope: { paginate: { pages: 1, current_page: 1, parts: [] } } }; }, '');
engine.registerTag('section', class extends Tag { constructor(t, r, l) { super(t, r, l); this.n = t.args.match(/'([^']+)'/)[1]; } * render(ctx, em) { em.write(yield section(this.n, { type: this.n }, this.n, ctx.globals)); } });
engine.registerTag('sections', class extends Tag { constructor(t, r, l) { super(t, r, l); this.n = t.args.match(/'([^']+)'/)[1]; } * render(ctx, em) { em.write(yield group(json(`sections/${this.n}.json`), ctx.globals)); } });

const schemaOf = (type) => { const m = read(`sections/${type}.liquid`).match(/\{%-? schema -?%\}([\s\S]*?)\{%-? endschema/); return m ? JSON.parse(m[1]) : {}; };
function fill(defs, given = {}, g) {
  const o = {};
  for (const d of defs || []) if (d.id) { let v = given[d.id] ?? d.default; if (d.type === 'collection') v = g.collections[v]; if (d.type === 'product_list') v = (v || []).map((h) => g.all_products[h]).filter(Boolean); o[d.id] = v; }
  return o;
}
async function section(id, data, key, g, extra = {}) {
  const sc = schemaOf(data.type), given = data.blocks || {};
  const blocks = (data.block_order || Object.keys(given)).map((k) => { const d = (sc.blocks || []).find((b) => b.type === given[k].type); if (!d) throw new Error(`unknown block ${given[k].type} in ${data.type}`); return { id: k, type: given[k].type, settings: fill(d.settings, given[k].settings, g), shopify_attributes: '' }; });
  const html = await engine.parseAndRender(read(`sections/${data.type}.liquid`), { section: { id, settings: fill(sc.settings, data.settings, g), blocks }, ...extra }, { globals: g });
  return `<div id="shopify-section-${id}" class="shopify-section"><div class="${sc.class || ''}">${html}</div></div>`;
}
const group = async (t, g, ov = {}) => { let out = ''; for (const id of t.order) { const s = structuredClone(t.sections[id]), o = ov[id] || {}; Object.assign(s.settings, o.settings); for (const b in o.blocks || {}) Object.assign(s.blocks[b].settings, o.blocks[b]); out += await section(id, s, id, g); } return out; };

/* ---------- sessions and cart ---------- */
const sessions = new Map();
const variant = (id) => { for (const p of products) for (const v of p.variants) if (v.id === id) return [p, v]; };
function cartOf(s) {
  const items = s.lines.map((l) => { const [p, v] = variant(l.id); return { key: l.id + ':1', id: v.id, variant_id: v.id, product_id: p.id, quantity: l.q, product_title: p.title, title: p.title, variant_title: v.title, product_has_only_default_variant: p.has_only_default_variant, url: p.url, image: p.featured_image, final_price: v.price, final_line_price: v.price * l.q, properties: [] }; });
  const total = items.reduce((t, i) => t + i.final_line_price, 0);
  return { items, item_count: items.reduce((t, i) => t + i.quantity, 0), total_price: total, original_total_price: total, total_discount: 0, note: s.note, currency: 'EGP' };
}
function add(s, id, q) { const hit = variant(id); if (!hit || !hit[1].available) return false; const l = s.lines.find((x) => x.id === id); if (l) l.q += q; else s.lines.push({ id, q }); return true; }
const change = (s, key, q) => { const id = String(key).split(':')[0]; s.lines = s.lines.map((l) => (l.id === id ? { ...l, q } : l)).filter((l) => l.q > 0); };

function globals(s, url, tpl) {
  const { items, c } = store(s.empty), lang = s.lang, sc = json('config/settings_data.json').current, en = lang === 'en';
  const link = (title, u) => ({ title, url: u, links: [], active: url.pathname === u });
  return { _locale: json(en ? 'locales/en.default.json' : 'locales/ar.json'), _missing: new Set(), settings: { ...Object.fromEntries(json('config/settings_schema.json').flatMap((g) => g.settings || []).filter((x) => x.id && x.default !== undefined).map((x) => [x.id, x.default])), ...sc, heading_font: { family: 'Cairo', fallback_families: 'sans-serif' }, body_font: { family: 'Cairo', fallback_families: 'sans-serif' } },
    shop: { name: 'Talabawy', customer_accounts_enabled: true, brand: {}, vondera: { cart: { free_shipping_goal: GOAL, notes: true }, social: { facebook: 'https://facebook.com', instagram: 'https://instagram.com' } } },
    routes: { root_url: '/', cart_url: '/cart', cart_add_url: '/cart/add', cart_change_url: '/cart/change', search_url: '/search', predictive_search_url: '/search/suggest', product_recommendations_url: '/recommendations/products', all_products_collection_url: '/collections/all', account_url: '/profile', account_login_url: '/signin', account_register_url: '/signup', account_logout_url: '/logout', collections_url: '/collections' },
    request: { path: url.pathname }, localization: { language: { iso_code: lang }, available_languages: [{ iso_code: 'ar', endonym_name: 'العربية' }] }, cart: cartOf(s), customer: null,
    linklists: { 'main-menu': { links: s.empty ? [] : ['فوانيس', 'إضاءة', 'ديكور البيت', 'السفرة', 'خيامية', 'بوكسات'].map((t, i) => [t, DATA.collections[i]]).map(([t, x]) => link(t, '/collections/' + x.handle)) }, footer: { links: [link('الشحن والتوصيل', '/pages/shipping'), link('الاستبدال والاسترجاع', '/pages/returns'), link('كلّمنا', '/pages/contact')] } },
    collections: Object.assign(Object.values(c), c), all_products: Object.fromEntries(items.map((p) => [p.handle, p])), template: { name: tpl, toString: () => tpl }, theme: { id: 1 }, content_for_header: '<!-- content_for_header -->', canonical_url: '', page_title: 'طلباوي', page_description: '' };
}
async function page(s, url, tpl, extra = {}, file = tpl) {
  const g = { ...globals(s, url, tpl), ...extra };
  const body = await group(json(`templates/${file}.json`), g, s.empty ? {} : EDITOR[tpl]);
  const html = await engine.parseAndRender(read('layout/theme.liquid'), { content_for_layout: body }, { globals: g });
  if (g._missing.size) console.error('missing translations:', [...g._missing].join(', '));
  return html;
}
const recs = (p, n) => { const up = p._up.map((h) => products.find((x) => x.handle === h)); return [...new Set([...up, ...products.filter((x) => x._c === p._c), ...products])].filter((x) => x !== p).slice(0, n); };

const TYPES = { css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', webp: 'image/webp', woff2: 'font/woff2' };
http.createServer(async (req, res) => {
  const url = new URL(req.url, 'http://x'), P = decodeURIComponent(url.pathname), send = (c, b, t = 'text/html; charset=utf-8', h = {}) => { res.writeHead(c, { 'content-type': t, 'cache-control': 'no-store', ...h }); res.end(b); }, J = (o, c = 200) => send(c, JSON.stringify(o), 'application/json');
  try {
    const file = P.startsWith('/assets/') ? path.join(THEME, 'assets', path.basename(P)) : P.startsWith('/img/') ? path.join(IMG, path.basename(path.dirname(P)), path.basename(P)) : null;
    if (file) return fs.existsSync(file) ? send(200, fs.readFileSync(file), TYPES[path.extname(file).slice(1)]) : send(404, '');
    let sid = (req.headers.cookie || '').match(/sid=(\w+)/)?.[1]; if (!sid || !sessions.has(sid)) { sid = sid || Math.random().toString(36).slice(2); sessions.set(sid, { lines: [], note: '', lang: 'ar', empty: false }); res.setHeader('set-cookie', `sid=${sid}; Path=/`); }
    const s = sessions.get(sid);
    if (url.searchParams.has('lang')) s.lang = url.searchParams.get('lang') === 'en' ? 'en' : 'ar';
    if (url.searchParams.has('store')) s.empty = url.searchParams.get('store') === 'empty';
    let body = {};
    if (req.method === 'POST') {
      let raw = ''; for await (const c of req) raw += c;
      const ct = req.headers['content-type'] || '';
      if (ct.includes('json')) body = JSON.parse(raw || '{}');
      else if (ct.includes('multipart')) for (const m of raw.matchAll(/name="([^"]+)"\r\n\r\n([\s\S]*?)\r\n--/g)) body[m[1]] = m[2];
      else body = Object.fromEntries(new URLSearchParams(raw));
    }
    if (P.startsWith('/cart') && process.env.SLOW) await new Promise((r) => setTimeout(r, Math.random() * Number(process.env.SLOW))); // SLOW=600: uneven mobile connection
    if (P === '/cart.js' && req.headers['sec-fetch-mode']) return J({ status: 404, message: 'Cart unavailable' }, 404); // as an offline Vondera store answers; only test.js may read it
    if (P === '/cart.js') return J(cartOf(s));
    if (P === '/cart/add.js' || P === '/cart/add') { const items = body.items || [{ id: body.id, quantity: body.quantity }]; const ok = items.every((i) => add(s, i.id, Number(i.quantity || 1))); return P.endsWith('.js') ? J(ok ? { items } : { status: 422, description: 'المنتج ده خلص' }, ok ? 200 : 422) : send(302, '', 'text/plain', { location: '/cart' }); }
    if (P === '/cart/change.js') { change(s, body.id, Number(body.quantity)); return J(cartOf(s)); }
    if (P === '/cart/change') { const l = s.lines[Number(url.searchParams.get('line')) - 1]; if (l) change(s, l.id, Number(url.searchParams.get('quantity'))); return send(302, '', 'text/plain', { location: '/cart' }); }
    if (P === '/cart/update.js') { s.note = body.note || ''; return J(cartOf(s)); }
    if (P === '/checkout' || (P === '/cart' && 'checkout' in body)) return send(200, '<!doctype html><html lang="ar" dir="rtl"><meta name="viewport" content="width=device-width"><h1 id="vondera-checkout">هنا صفحة الدفع بتاعة Vondera</h1><a href="/">ارجع</a>');
    if (P === '/search/suggest.json') { const q = url.searchParams.get('q'); return J({ resources: { results: { products: products.filter((p) => p.title.includes(q)).slice(0, 6).map((p) => ({ title: p.title, url: p.url, image: p.featured_image.src })) } } }); }
    const sec = url.searchParams.get('section_id');
    if (P === '/recommendations/products') { const p = products.find((x) => x.id === url.searchParams.get('product_id')), list = p ? recs(p, Number(url.searchParams.get('limit'))) : []; const g = { ...globals(s, url, 'product'), recommendations: { performed: true, products: list, products_count: list.length } }; return send(200, await section(sec, { type: sec }, sec, g)); }
    if (sec) return send(200, await section(sec, { type: sec }, sec, globals(s, url, 'cart')));
    const { items, c } = store(s.empty), [, a, h] = P.split('/');
    if (P === '/') return send(200, await page(s, url, 'index'));
    if (P === '/cart') return send(200, await page(s, url, 'cart'));
    if (P === '/collections') return send(200, await page(s, url, 'list-collections'));
    if (a === 'collections' && c[h]) { const o = { ...c[h] }, by = url.searchParams.get('sort_by'); if (by && by !== 'manual') { o.sort_by = by; o.products = [...o.products].sort((x, y) => (x.price - y.price) * (by.endsWith('desc') || by.endsWith('descending') ? -1 : 1)); } return send(200, await page(s, url, 'collection', { collection: o })); }
    if (a === 'products') { const p = items.find((x) => x.handle === h); if (p) { const v = p.variants.find((x) => x.id === url.searchParams.get('variant')) || p.variants[0]; return send(200, await page(s, url, 'product', { product: { ...p, selected_or_first_available_variant: v, options_with_values: p.options_with_values.map((o) => ({ ...o, selected_value: v.title })) } })); } }
    if (P === '/search') { const q = url.searchParams.get('q') || '', r = q ? items.filter((p) => p.title.includes(q)) : []; return send(200, await page(s, url, 'search', { search: { performed: !!q, terms: q, results: r, results_count: r.length } })); }
    if (a === 'pages') return send(200, await page(s, url, 'page', { page: { title: 'الشحن والتوصيل', content: '<p>هنا نص الصفحة اللي هتكتبه في Vondera.</p><h2>عنوان</h2><ul><li>نقطة أولى</li><li>نقطة تانية</li></ul>' } }, h === 'contact' ? 'page.contact' : 'page'));
    const acc = { '/signin': 'login', '/signup': 'register', '/reset-password': 'reset_password', '/profile': 'account' }[P];
    if (acc) return send(200, await page(s, url, 'customers/' + acc, acc === 'account' ? { customer: { first_name: 'سارة', name: 'سارة', email: 'sara@example.com', phone: '01000000000', orders: [], wishlist: [], new_address: {} } } : {}));
    return send(404, await page(s, url, '404'));
  } catch (e) { console.error(P, e.message); send(500, '<pre>' + e.message.replace(/</g, '&lt;')); }
}).listen(PORT, '127.0.0.1', () => console.log(`Theme preview: http://127.0.0.1:${PORT}/`));
