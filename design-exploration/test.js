/* Prototype check. Serve this folder on :8099, then: node test.js layout|journey|frames [concept]
   Needs playwright; set CHROME to a browser binary if the default one is missing. */
const { chromium } = require('playwright'), assert = require('assert');
const [mode, only] = process.argv.slice(2), U = 'http://127.0.0.1:8099/', C = only ? [+only] : [1, 2, 3, 4, 5];
(async () => {
  const b = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {}); let bad = 0;
  const ctx = await b.newContext({ reducedMotion: 'reduce' });
  const open = async (path, w, h) => { const p = await ctx.newPage(); await p.setViewportSize({ width: w, height: h }); p.errs = []; p.on('pageerror', e => p.errs.push(e.message)); p.on('response', r => r.status() > 399 && p.errs.push(r.url())); await p.goto(U + path); await p.evaluate(() => document.fonts.ready); return p; };
  const fail = m => { bad++; console.log('FAIL', m); };
  if (mode === 'layout') for (const c of C) for (const v of ['home', 'product-boxfull', 'drawer', 'cart', 'checkout', 'done']) for (const w of [375, 390, 430, 768, 1024, 1440]) {
    const p = await open(`store.html#${c}-${v}`, w, w < 700 ? 844 : 900);
    const r = await p.evaluate(() => {
      const W = innerWidth, scope = document.querySelector('dialog[open]') || document.body, scrolls = e => { for (e = e.parentElement; e; e = e.parentElement) if (/auto|scroll|hidden|clip/.test(getComputedStyle(e).overflowX)) return true; };
      const seen = e => { const q = e.getBoundingClientRect(); return q.width > 1 && q.height > 1 && getComputedStyle(e).visibility !== 'hidden'; };
      const btn = [...scope.querySelectorAll('button:not(.hot),input:not([type=radio]):not([type=checkbox]),select')].filter(seen);
      return { over: document.documentElement.scrollWidth - W,
        off: [...scope.querySelectorAll('button,h1,h2,h3,p,b')].filter(e => seen(e) && !scrolls(e)).filter(e => { const q = e.getBoundingClientRect(); return q.left < -1 || q.right > W + 1; }).length,
        small: [...new Set(btn.filter(e => e.getBoundingClientRect().height < 40).map(e => (e.className || e.id || e.dataset.a) + ' ' + Math.round(e.getBoundingClientRect().height)))],
        clip: [...new Set([...scope.querySelectorAll('button,.cta')].filter(e => seen(e) && e.scrollWidth > e.clientWidth + 3).map(e => e.className + ':' + e.textContent.trim().slice(0, 20)))],
        tiny: [...new Set([...scope.querySelectorAll('*')].filter(e => seen(e) && [...e.childNodes].some(n => n.nodeType === 3 && n.data.trim()) && parseFloat(getComputedStyle(e).fontSize) < 13).map(e => e.tagName + '.' + e.className + ' ' + getComputedStyle(e).fontSize))] };
    });
    if (r.over > 0 || r.off || r.small.length || r.clip.length || r.tiny.length || p.errs.length) fail(`${c} ${v} ${w} ${JSON.stringify(r)} ${p.errs.slice(0, 2)}`);
    await p.close();
  }
  if (mode === 'journey') for (const c of C) for (const w of [390, 1440]) try {
    const p = await open(`store.html#${c}-home`, w, w < 700 ? 844 : 900), T = () => p.evaluate(() => totals()), step = s => { p.at = s; };
    const click = async s => { const l = p.locator(s).filter({ visible: true }).first(); await l.click({ timeout: 4000 }); }, shut = () => p.evaluate(() => closeAll());
    step('seed'); assert.deepEqual((({ sub, off, net, ship, left }) => ({ sub, off, net, ship, left }))(await T()), { sub: 769, off: 0, net: 769, ship: 60, left: 231 });
    step('quick add'); await click('#app [data-a=add][data-id=string]'); assert.equal((await T()).net, 934); await shut();
    step('free shipping'); await click('#app [data-a=add][data-id=zeena]'); let t = await T(); assert.equal(t.net, 1029); assert.equal(t.ship, 0); await shut();
    step('drawer'); if (await p.locator('#app [data-a=open]').filter({ visible: true }).count()) await click('#app [data-a=open]'); else await p.evaluate(() => openD('drawer'));
    step('three of one'); for (let i = 0; i < 2; i++) await click('#drawer [data-a=inc][data-k="string.0"]'); t = await T(); assert.equal(t.off, 50); assert.equal(t.net, 1029 + 330 - 50);
    step('remove'); await click('#drawer [data-a=rem][data-k="string.0"]'); assert.equal((await T()).net, 864);
    step('cart page'); await p.evaluate(() => go('cart')); await click('#app [data-a=dec][data-k="zeena.0"]'); assert.equal((await T()).count, 2);
    step('variant'); await p.evaluate(() => go('product', 'fanous')); await p.locator('.vars label').filter({ visible: true }).nth(1).click(); await click('[data-a=buyp]'); t = await T(); assert.equal(t.net, 769 + 580); assert.equal(await p.evaluate(() => S.view), 'checkout');
    step('form'); await p.fill('#ck-first', 'منى'); await p.fill('#ck-phone', '123'); await p.locator('input[name=pay][value=card]').check(); assert.equal(await p.inputValue('#ck-first'), 'منى');
    await click('.ckf .ckb'); assert.equal(await p.evaluate(() => S.view), 'checkout'); assert.ok((await p.textContent('.err')).length > 5);
    step('order'); await p.fill('#ck-phone', '01112345678'); await click('.ckf .ckb'); assert.equal(await p.evaluate(() => S.view), 'done'); assert.ok((await p.textContent('.ty h1')).includes('منى')); assert.equal((await T()).count, 0);
    assert.deepEqual(p.errs, []); console.log('ok journey', c, w); await p.close();
  } catch (e) { fail(`journey ${c} ${w} ${e.message.slice(0, 260)}`); }
  if (mode === 'frames') {
    const p = await open('index.html#compare', 1440, 900); await p.waitForTimeout(900);
    const F = p.frames().filter(f => f.url().includes('store.html')); assert.equal(F.length, 5);
    const all = fn => Promise.all(F.map(f => f.evaluate(fn)));
    assert.deepEqual(await all(() => totals().net), [769, 769, 769, 769, 769]);
    await F[4].evaluate(() => { put('tv', 0, 1); changed(); }); await p.waitForTimeout(300); assert.deepEqual(await all(() => totals().net), Array(5).fill(1159));
    await F[1].evaluate(() => go('product', 'tv')); await p.waitForTimeout(400); assert.deepEqual(await all(() => S.view + S.pid), Array(5).fill('producttv'));
    for (const k of ['drawer', 'cart', 'checkout', 'done', 'home']) { await p.click(`#c-scr [data-k=${k}]`); await p.waitForTimeout(350); assert.deepEqual(await all(() => dlg('drawer').open ? 'drawer' : S.view), Array(5).fill(k)); assert.equal(await p.getAttribute(`#c-scr [data-k=${k}]`, 'aria-pressed'), 'true'); }
    await p.click('.top [data-v=prototype]'); for (const d of ['375', '768', '1024', '1440', 'both']) { await p.click(`#p-dev [data-k="${d}"]`); await p.waitForTimeout(350); const g = p.frames().filter(f => f.url().includes('store.html')); assert.equal(g.length, d === 'both' ? 2 : 1); if (d !== 'both') assert.equal(await g[0].evaluate(() => innerWidth), +d); assert.equal(await g[0].evaluate(() => totals().net), 1159); }
    await p.click('#p-cart'); await p.waitForTimeout(200); assert.equal(await p.frames().find(f => f.url().includes('store.html')).evaluate(() => totals().count), 0);
    for (const w of [360, 400, 720, 1024]) for (const v of ['overview', 'prototype', 'compare', 'systems', 'checkout', 'recommendation']) { const q = await open('index.html#' + v, w, 800); const o = await q.evaluate(() => document.documentElement.scrollWidth - innerWidth); if (o > 0 || q.errs.length) fail(`${v} ${w} overflow ${o} ${q.errs}`); await q.close(); }
    assert.deepEqual(p.errs, []); console.log('ok frames');
  }
  await b.close(); console.log(mode, C.join(), bad ? bad + ' failed' : 'all passed'); process.exit(bad ? 1 : 0);
})().catch(e => { console.log('FAIL', e.message); process.exit(1); });
