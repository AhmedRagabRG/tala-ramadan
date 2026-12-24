/* Talabawy: shop doors, quick add, take-the-set, cart suggestions and the phone cart bar. Uses window.tw from theme.js. */
(() => {
  "use strict";
  const { routes, strings, money, freeShipping } = window.vdTheme;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const same = (a, b) => String(a) === String(b); // Vondera ids are opaque strings
  let cart = null;

  const digits = (v) => (money.arabic ? String(v).replace(/\d/g, (d) => "٠١٢٣٤٥٦٧٨٩"[d]) : String(v));
  /* The same two formats as snippets/money.liquid. */
  function price(cents) {
    const n = (cents / 100).toLocaleString("en-US", { minimumFractionDigits: cents % 100 || !money.arabic ? 2 : 0, maximumFractionDigits: 2 });
    return money.arabic ? `${digits(n).replace(/,/g, "٬").replace(".", "٫")} جنيه` : money.zero.replace("0.00", n);
  }

  let toastTimer;
  function toast(text, url) {
    $("#Toast").classList.remove("err");
    const el = $("#Toast");
    const link = $("[data-toast-link]", el);
    $("[data-toast-text]", el).textContent = text;
    link.textContent = url ? strings.openProduct : strings.seeCart;
    link.href = url || routes.cart;
    link.toggleAttribute("data-open", !url);
    if (!url) link.setAttribute("data-open", "CartDrawer");
    el.classList.add("on");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("on"), 4500);
  }

  async function post(url, body) {
    const res = await fetch(url, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(body) });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.status >= 400) throw new Error(data.description || data.message || strings.error);
    return data;
  }

  function change(el, work, done, url) {
    el.classList.add("is-loading");
    return window.tw.inTurn(async () => { await work(); await window.tw.refresh(); }).then(() => done && done())
      .catch((err) => toast(err.message || strings.error, url))
      .finally(() => el.classList.remove("is-loading"));
  }
  const add = (el, items, title, url) => change(el, () => post(`${routes.cartAdd}.js`, { items }), () => title && toast(strings.addedNamed.replace("[title]", title)), url);

  /* ---------- Quick add ---------- */
  document.addEventListener("submit", (e) => {
    const form = e.target.closest("[data-quick-add]");
    if (!form) return;
    e.preventDefault();
    add(form, [{ id: form.elements.id.value, quantity: 1 }], form.dataset.title, form.dataset.url).then(() => {
      const step = $("[data-stepper]:not([hidden]) button", form);
      if (step && (document.activeElement === document.body || form.contains(document.activeElement))) step.focus();
    });
  });
  document.addEventListener("click", (e) => {
    const step = e.target.closest("[data-step]");
    if (step) {
      const form = step.closest("[data-quick-add]");
      const line = lineOf(form);
      if (line) change(form, () => post(`${routes.cartChange}.js`, { id: line.key, quantity: line.quantity + Number(step.dataset.step) }), null, form.dataset.url);
    }
    const plus = e.target.closest("[data-add-id]");
    if (plus) add(plus, [{ id: plus.dataset.addId, quantity: 1 }], plus.dataset.title, plus.dataset.url);
  });
  document.addEventListener("change", (e) => {
    const pick = e.target.closest(".qa__pick");
    if (!pick) return;
    const card = pick.closest("[data-card]");
    const label = $("[data-card-price]", card);
    if (label) label.innerHTML = pick.selectedOptions[0].dataset.price;
    const was = $("[data-card-was]", card); // the old price belongs to the first option
    if (was) was.hidden = !pick.selectedOptions[0].defaultSelected;
    const item = pick.closest("[data-set-item]");
    if (item) { item.dataset.id = pick.value; item.dataset.cents = pick.selectedOptions[0].dataset.cents; setTotals(); }
    syncCards();
  });
  const lineOf = (form) => cart && cart.items.find((i) => same(i.variant_id || i.id, form.elements.id.value));
  function syncCards() {
    if (!cart) return;
    $$("[data-quick-add]").forEach((form) => {
      const line = lineOf(form);
      const step = $("[data-stepper]", form);
      step.hidden = !line;
      $(".ab", form).hidden = !!line;
      if (line) $("b", step).textContent = digits(line.quantity);
    });
  }

  /* ---------- Sort and filter panels: one open at a time ---------- */
  const closePanels = (except) => $$(".toolbar details[open]").forEach((d) => { if (d !== except) d.open = false; });
  document.addEventListener("click", (e) => closePanels(e.target.closest(".toolbar details")));
  document.addEventListener("keydown", (e) => {
    const open = e.key === "Escape" && $(".toolbar details[open]");
    if (open) { open.open = false; $("summary", open).focus(); }
  });

  /* ---------- Shop doors ---------- */
  document.addEventListener("click", (e) => {
    const door = e.target.closest("[data-door]");
    if (!door || e.metaKey || e.ctrlKey) return;
    const market = door.closest("[data-market]");
    e.preventDefault();
    const open = door.dataset.door;
    $$("[data-panel]", market).forEach((p) => { p.hidden = p.dataset.panel !== open; });
    $$(".door", market).forEach((d) => (d.dataset.door === open ? d.setAttribute("aria-current", "true") : d.removeAttribute("aria-current")));
    const stall = $(".stall", market);
    stall.focus({ preventScroll: true });
    stall.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
  });

  /* ---------- Take the whole set ---------- */
  const chosen = (set) => $$("[data-set-item]", set).filter((i) => { const box = $("input[type=checkbox]", i); return !box || box.checked; });
  function setTotals() {
    $$("[data-set]").forEach((set) => {
      const button = $("[data-take-set]", set);
      if (!button) return;
      const items = chosen(set);
      $("[data-set-total]", button).textContent = price(items.reduce((t, i) => t + Number(i.dataset.cents), 0));
      button.disabled = !items.length;
      $$("[data-set-item]", set).forEach((i) => i.classList.toggle("off", !items.includes(i)));
    });
  }
  document.addEventListener("change", (e) => { if (e.target.closest("[data-set-item]")) setTotals(); });
  document.addEventListener("click", (e) => {
    const button = e.target.closest("[data-take-set]");
    if (!button) return;
    const items = chosen(button.closest("[data-set]")).map((i) => ({ id: i.dataset.id, quantity: 1 }));
    change(button, () => post(`${routes.cartAdd}.js`, { items }), () => window.tw.openCart(button));
  });

  /* ---------- Recommendations: the set and the related stall ---------- */
  $$("[data-companions]").forEach(async (el) => {
    // A kit or a personalised product can't be added without its choices, so it stays out of the set.
    if ($("#ProductForm .vd-kit, #ProductForm .vd-personalize")) $("[data-current]", el)?.remove();
    try {
      if (!$("[data-rec-set] label", el)) {
        const res = await fetch(el.dataset.url, { headers: { Accept: "text/html" } });
        if (!res.ok) return;
        const doc = new DOMParser().parseFromString(await res.text(), "text/html");
        for (const part of ["[data-rec-set]", "[data-rec-grid]"]) $(part, el).innerHTML = $(part, doc)?.innerHTML || "";
      }
      $("[data-rec-set]", el).closest("[data-rec-part]").hidden = !$("[data-rec-set] label", el);
      $("[data-rec-grid]", el).closest("[data-rec-part]").hidden = !$("[data-rec-grid] [data-card]", el);
      setTotals();
      syncCards();
    } catch (_) { /* the page works without them */ }
  });

  /* ---------- Cart suggestions ---------- */
  const suggested = new Map();
  async function suggest() {
    const boxes = $$("[data-suggest]");
    if (!boxes.length) return;
    const first = cart.items[0];
    if (!first) { boxes.forEach((b) => { b.hidden = true; }); return; }
    const id = String(first.product_id);
    if (!suggested.has(id)) {
      suggested.set(id, fetch(`${routes.recommendations}?section_id=tw-cart-suggestions&product_id=${encodeURIComponent(id)}&limit=8`)
        .then((r) => (r.ok ? r.text() : "")).catch(() => ""));
    }
    const doc = new DOMParser().parseFromString(await suggested.get(id), "text/html");
    const rows = $$("[data-suggestions] article", doc).filter((a) => !cart.items.some((i) => same(i.product_id, a.dataset.productId)));
    $$("[data-suggest]").forEach((box) => {
      const show = rows.slice(0, Number(box.dataset.suggest));
      $("[data-suggest-list]", box).replaceChildren(...show.map((a) => a.cloneNode(true)));
      box.hidden = !show.length;
    });
  }

  /* ---------- Everything that follows the cart ---------- */
  function bar() {
    const el = $("[data-cart-bar]");
    if (!el) return;
    el.hidden = !cart.item_count;
    $("[data-bar-count]", el).textContent = digits(cart.item_count);
    $("[data-bar-total]", el).textContent = price(cart.total_price);
    const left = freeShipping - cart.total_price;
    $("[data-bar-ship]", el).textContent = !freeShipping ? "" : left > 0 ? strings.shipLeft.replace("[amount]", price(left)) : strings.shipFree;
    $("[data-bar-fill]", el).style.width = freeShipping ? `${Math.min(100, (cart.total_price / freeShipping) * 100)}%` : 0;
  }
  document.addEventListener("tw:cart-error", () => { toast(strings.cartError); $("#Toast").classList.add("err"); });
  document.addEventListener("tw:cart", (e) => { cart = e.detail; syncCards(); bar(); suggest(); });
  if (window.tw.cart) { cart = window.tw.cart; syncCards(); bar(); suggest(); }

  /* ---------- Product page: the sticky bar and the set follow the chosen variant ---------- */
  const shown = $("[data-product] [data-price]");
  if (shown) {
    new MutationObserver(() => {
      const now = $(".pp", shown);
      const sticky = $("[data-sticky-price]");
      if (sticky && now) sticky.innerHTML = now.innerHTML;
      const id = $("#ProductForm input[name=id]")?.value;
      const own = $("[data-current]");
      const variants = JSON.parse($("script[data-variants]")?.textContent || "[]");
      const v = variants.find((x) => same(x.id, id));
      if (own && v) { own.dataset.id = v.id; own.dataset.cents = v.price; $("[data-set-price]", own).innerHTML = now.innerHTML; setTotals(); }
      $$("[data-sticky] button").forEach((b) => { b.disabled = $("[data-add-button]")?.disabled; });
    }).observe(shown, { childList: true });
  }
  setTotals();
})();
