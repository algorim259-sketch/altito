{
const D = window.ALTITO, I = window.I18N;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => `<bdi class="nowrap">₪${n}</bdi>`;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
const mod = (a, n) => ((a % n) + n) % n;

// palette : bordeaux par défaut ; ?palette=noir ou ?palette=blanc pour les autres maquettes
{ const m = location.search.match(/palette=(bordeaux|blanc|noir)/); if (m) { const c = document.documentElement.classList; c.remove("bordeaux", "blanc"); if (m[1] !== "noir") c.add(m[1]); } }
let lang = "he";
try { lang = localStorage.getItem("altito-lang") || (navigator.language || "he").slice(0, 2); } catch (e) {}
if (!I[lang]) lang = "he";
const t = k => I[lang][k];
const rtl = () => lang === "he";
const parts = s => s.split(/ · |, /).map(x => x.trim()).filter(Boolean);

/* ---------- liens ---------- */
$$(".js-tel").forEach(a => { a.href = "tel:" + D.phoneIntl; a.textContent = D.phone; a.dir = "ltr"; });
$$(".js-tel-btn").forEach(a => { a.href = "tel:" + D.phoneIntl; });
$$(".js-maps").forEach(a => { a.href = D.maps; });
$$(".js-gmaps").forEach(a => { a.href = D.gmaps; });
$$(".js-insta").forEach(a => { a.href = D.instagram; });
$$(".js-ios").forEach(a => { a.href = D.ios; });
$$(".js-android").forEach(a => { a.href = D.android; });
$$(".js-review").forEach(a => { a.href = D.review; });

/* ---------- panier (commande envoyée au restaurant sur WhatsApp) ---------- */
// clé d'article -> { name: {he,en,fr}, price, img }
const WTYPE = { red: { he: "אדום", en: "Red", fr: "Rouge" }, white: { he: "לבן", en: "White", fr: "Blanc" }, rose: { he: "רוזה", en: "Rosé", fr: "Rosé" }, bubbly: { he: "מבעבע", en: "Sparkling", fr: "Effervescent" } };
const same = s => ({ he: s, en: s, fr: s });
function itemOf(key) {
  const [k, id, x] = key.split(":");
  if (k === "p") { const p = D.pizzas.find(o => o.id === id); return p && { name: p.name, price: p.price, img: `img/pizza-${p.id}.webp` }; }
  if (k === "pa") { const p = D.pastas.find(o => o.id === id); return p && { name: p.name, price: p.price, img: `img/pasta-${p.id}.webp` }; }
  if (k === "d") { const p = D.dishes.find(o => o.id === id); return p && { name: p.name, price: p.price, img: `img/dish-${p.id}.webp` }; }
  if (k === "w") {
    const w = D.wines.find(o => o[3] === id); if (!w) return null;
    return { name: { he: `${w[0]} (${I.he[x === "b" ? "bottleShort" : "glassShort"]})`, en: `${w[0]} (${I.en[x === "b" ? "bottleShort" : "glassShort"]})`, fr: `${w[0]} (${I.fr[x === "b" ? "bottleShort" : "glassShort"]})` },
      price: x === "b" ? w[2] : w[1], img: `img/drinks/wine-${w[3]}.webp` };
  }
  if (k === "s") { const s = D.soft.find(o => o[2] === id); return s && { name: s[0], price: s[1], img: `img/drinks/soft-${s[2]}.webp` }; }
  if (k === "c") { const c = D.coffee[+id]; return c && { name: c[0], price: c[1], img: null }; }
  return null;
}
let cart = {};
try { cart = JSON.parse(localStorage.getItem("altito-cart") || "{}") || {}; } catch (e) { cart = {}; }
for (const k of Object.keys(cart)) if (!itemOf(k) || !(cart[k] > 0)) delete cart[k];
const saveCart = () => { try { localStorage.setItem("altito-cart", JSON.stringify(cart)); } catch (e) {} };
const cartCount = () => Object.values(cart).reduce((a, b) => a + b, 0);
const cartTotal = () => Object.entries(cart).reduce((a, [k, q]) => a + itemOf(k).price * q, 0);

let toastT = null;
function toast(msg) {
  const el = $("#toast"); el.textContent = msg; el.classList.add("show");
  clearTimeout(toastT); toastT = setTimeout(() => el.classList.remove("show"), 1800);
}
function addToCart(key, btn) {
  const it = itemOf(key); if (!it) return;
  cart[key] = (cart[key] || 0) + 1; saveCart(); renderCart();
  toast(`${t("added")} ${it.name[lang]}`);
  if (btn && !reduced) { btn.classList.remove("pop"); void btn.offsetWidth; btn.classList.add("pop"); }
  $$(".badge").forEach(b => { b.classList.remove("bump"); void b.offsetWidth; b.classList.add("bump"); });
}
function setQty(key, q) { if (q <= 0) delete cart[key]; else cart[key] = q; saveCart(); renderCart(); }
const addBtn = (key, label) => `<button type="button" class="add" data-add="${esc(key)}" aria-label="${esc(t("add"))} ${esc(label)}"><span aria-hidden="true">+</span></button>`;

function renderCart() {
  const n = cartCount(), tot = cartTotal();
  $$(".badge").forEach(b => { b.hidden = !n; b.textContent = n; });
  $("#cbLabel").textContent = n ? `${t("viewCart")}` : t("orderNow");
  $("#cbTotal").innerHTML = n ? `${n} ${esc(t("items"))} · ${money(tot)}` : "";
  document.body.classList.toggle("has-cart", n > 0);
  $("#cartList").innerHTML = Object.entries(cart).map(([k, q]) => {
    const it = itemOf(k);
    return `<li>${it.img ? `<img src="${esc(it.img)}" alt="" width="48" height="48">` : `<span class="ph0"></span>`}
      <span class="nm">${esc(it.name[lang])}<small>${money(it.price)}</small></span>
      <span class="qty"><button type="button" data-q="${esc(k)}" data-d="-1" aria-label="${esc(t("less"))}">−</button><b>${q}</b><button type="button" data-q="${esc(k)}" data-d="1" aria-label="${esc(t("more"))}">+</button></span>
      <b class="lt">${money(it.price * q)}</b></li>`;
  }).join("");
  $("#cartEmpty").hidden = n > 0;
  $("#cartTotal").innerHTML = money(tot);
  $("#cartSend").disabled = !n;
}
const cartDlg = $("#cart");
function openCart() {
  if (!cartCount()) { document.getElementById("menu").scrollIntoView({ behavior: reduced ? "auto" : "smooth" }); return; }
  renderCart(); cartDlg.showModal ? cartDlg.showModal() : cartDlg.setAttribute("open", ""); stopAuto(); paStop();
}
$$(".cart-open").forEach(b => b.addEventListener("click", openCart));
$("#cartClose").addEventListener("click", () => cartDlg.close());
cartDlg.addEventListener("click", e => { if (e.target === cartDlg) cartDlg.close(); });
cartDlg.addEventListener("close", () => { startAuto(); paStart(); });
$("#cartList").addEventListener("click", e => { const b = e.target.closest("[data-q]"); if (b) setQty(b.dataset.q, (cart[b.dataset.q] || 0) + +b.dataset.d); });
$("#cartForm").addEventListener("submit", e => {
  e.preventDefault();
  if (!cartCount()) return;
  // message en hébreu pour la cuisine, avec la langue du client
  const L = I.he, lines = Object.entries(cart).map(([k, q]) => { const it = itemOf(k); return `${q} × ${it.name.he} – ₪${it.price * q}`; });
  const name = $("#cName").value.trim(), note = $("#cNote").value.trim();
  const msg = ["שלום ALTITO! הזמנה לאיסוף עצמי:", "", ...lines, "", `${L.total}: ₪${cartTotal()}`,
    name ? `שם: ${name}` : "", note ? `הערות: ${note}` : "", lang !== "he" ? `(Client language: ${lang.toUpperCase()})` : ""].filter((x, i, a) => x !== "" || (i > 0 && a[i - 1] !== "")).join("\n");
  const url = `https://wa.me/${D.whatsapp}?text=${encodeURIComponent(msg)}`;
  const w = window.open(url, "_blank", "noopener");
  if (!w) location.href = url;
});
// tous les boutons « + » du site
document.addEventListener("click", e => { const b = e.target.closest("[data-add]"); if (b) { e.stopPropagation(); addToCart(b.dataset.add, b); } }, true);

/* ---------- fiche détaillée ---------- */
const sheet = $("#sheet");
function openSheet(key) {
  const [k, id] = key.split(":");
  const src = k === "p" ? D.pizzas : k === "pa" ? D.pastas : D.dishes;
  const item = src.find(o => o.id === id), it = itemOf(key), round = k !== "d";
  $("#sheetBody").innerHTML = `
    <img class="im${round ? "" : " sq"}" src="${esc(it.img)}" alt="${esc(item.name[lang])}">
    <div><h2>${esc(item.name[lang])}${item.hot ? `<span class="hot">${esc(t("hot"))}</span>` : ""}</h2>
      <span class="pr">${money(item.price)}</span>
      <h4>${esc(t("toppings"))}</h4>
      <ul>${parts(item.desc[lang]).map(x => `<li>${esc(x)}</li>`).join("")}</ul>
      ${k === "p" ? `<p class="note">${esc(t("extras"))}</p>` : ""}
      <div class="cta"><button type="button" class="btn btn-wine" data-add="${esc(key)}"><span aria-hidden="true">+</span> ${esc(t("add"))}</button></div></div>`;
  if (sheet.showModal) sheet.showModal(); else sheet.setAttribute("open", "");
  stopAuto(); paStop();
}
$("#sheetClose").addEventListener("click", () => sheet.close());
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
sheet.addEventListener("close", () => { startAuto(); paStart(); });

/* ---------- HERO : planches qui tournent ---------- */
const stage = $("#stage"), ring = $("#ring"), topsBox = $("#tops");
const N = D.pizzas.length, STEP = 360 / N, AUTO = 6000;
let pos = 0, busy = false, timer = null, W = 0, R = 0;
const cur = () => mod(pos, N);

ring.innerHTML = D.pizzas.map((p, i) =>
  `<div class="slot" data-i="${i}"><div class="board"></div><img src="img/pizza-${p.id}.webp" alt="" width="640" height="640" draggable="false"></div>`).join("");
const slots = $$(".slot", ring);

const narrow = matchMedia("(max-width: 900px)");
let SG = -1;
function layout() {
  W = stage.clientWidth; R = W * 0.98;
  const s = W * 0.6;
  // grand écran : planche coupée par le bord, pizzas suivantes en diagonale
  // mobile : centre de la roue sous la pizza, les suivantes arrivent par les côtés
  let base, cx = 0, cy = 0;
  if (narrow.matches) { base = 270; SG = rtl() ? -1 : 1; cy = R; }
  else { base = rtl() ? 0 : 180; SG = rtl() ? 1 : -1; cx = rtl() ? -R : R; }
  ring.style.left = `calc(50% + ${cx}px)`;
  ring.style.top = `calc(50% + ${cy}px)`;
  slots.forEach((el, i) => {
    const a = (base + SG * i * STEP) * Math.PI / 180;
    el.style.setProperty("--s", s + "px");
    el.style.transform = `translate(${R * Math.cos(a)}px,${R * Math.sin(a)}px)`;
  });
  ring.style.transition = "none";
  ring.style.transform = `rotate(${-SG * pos * STEP}deg)`;
  void ring.offsetWidth; ring.style.transition = "";
  visibility();
}
// seule la pizza affichée est visible (plus les voisines sur grand écran)
function visibility() {
  slots.forEach((el, i) => {
    let d = Math.abs(mod(i - cur(), N)); d = Math.min(d, N - d);
    el.classList.toggle("off", narrow.matches ? d > 0 : d > 1);
  });
}
const roLayout = new ResizeObserver(layout); roLayout.observe(stage);

/* ingrédients : vraies photos détourées (img/ing) */
const SPOTS = [ // x, y (% du stage), largeur %, rotation
  [13, 19, 25, -20], [86, 15, 21, 25], [11, 76, 21, 10], [86, 82, 23, -30], [52, 4, 16, 40]];
const SCALE = { "basil-1": .95, "basil-2": .95, "basil-3": .9, cherry: .8, "cherry-vine": 1, "garlic-1": .8, "garlic-2": .75, "garlic-3": .75,
  mozzarella: .7, "mozzarella-2": .7, mushroom: 1.15, parmesan: .95, olives: 1, onion: 1.05, "onion-half": .9, anchovy: 1,
  chili: .85, chilis: 1.1, "dried-tomatoes": 1, "pine-nuts": .95, spaghetti: 1.05, "olive-oil": 1.35, "truffle-oil": 1.3 };
function showTops(p, first, box = topsBox, spots = SPOTS) {
  if (D.showTops === false) { box.innerHTML = ""; return; }
  $$(".top-i", box).forEach(el => { el.classList.remove("enter", "idle"); el.classList.add("leave"); setTimeout(() => el.remove(), 460); });
  (p.tops || []).forEach((k, i) => {
    if (!spots[i]) return;
    let [x, y, w, r] = spots[i]; w *= SCALE[k] || 1;
    if (rtl()) x = 100 - x;
    const el = document.createElement("div");
    el.className = "top-i enter";
    el.style.cssText = `--x:${x}%;--y:${y}%;--w:${w}%;--r:${r}deg;--fx:${(x - 50) * 9}px;--fy:${(y - 50) * 9}px;animation-delay:${first ? 200 + i * 90 : 380 + i * 90}ms`;
    el.innerHTML = `<img src="img/ing/${k}.webp" alt="" draggable="false">`;
    el.addEventListener("animationend", () => { if (el.classList.contains("enter")) { el.classList.remove("enter"); el.classList.add("idle"); } }, { once: true });
    box.appendChild(el);
  });
}
// autour de l'assiette de pâtes (le coin bas côté début reste libre pour la légende)
const PA_SPOTS = [[8, 11, 32, -20], [92, 9, 27, 25], [96, 52, 24, 10], [87, 91, 29, -30]];

function heroText(anim) {
  const p = D.pizzas[cur()];
  const set = () => {
    $("#pzName").textContent = p.name[lang];
    $("#pzDesc").textContent = p.desc[lang];
    $("#pzPrice").innerHTML = money(p.price);
    $("#pzNum").textContent = cur() + 1;
    slots.forEach((el, i) => { el.querySelector("img").alt = D.pizzas[i].name[lang]; });
  };
  const els = [$("#pzName"), $("#pzDesc"), $("#pzPrice")];
  if (!anim || reduced) { set(); return; }
  els.forEach(e => { e.classList.remove("swap-in"); e.classList.add("swap-out"); });
  setTimeout(() => {
    set();
    els.forEach((e, i) => { e.classList.remove("swap-out"); void e.offsetWidth; e.style.animationDelay = i * 70 + "ms"; e.classList.add("swap-in"); });
  }, 340);
}

function go(dir) {
  if (busy) return;
  busy = true; pos += dir;
  ring.style.transform = `rotate(${-SG * pos * STEP}deg)`;
  visibility();
  heroText(true); showTops(D.pizzas[cur()], false); restartBar();
  setTimeout(() => { busy = false; }, reduced ? 0 : 1100);
}
$("#next").addEventListener("click", () => { go(1); startAuto(); });
$("#prev").addEventListener("click", () => { go(-1); startAuto(); });
$("#pzDetails").addEventListener("click", () => openSheet("p:" + D.pizzas[cur()].id));
$("#pzAdd").addEventListener("click", e => addToCart("p:" + D.pizzas[cur()].id, e.currentTarget));
ring.addEventListener("click", e => {
  const s = e.target.closest(".slot"); if (!s) return;
  const i = +s.dataset.i;
  if (i === cur()) openSheet("p:" + D.pizzas[i].id);
  else { let d = mod(i - cur(), N); if (d > N / 2) d -= N; go(d > 0 ? 1 : -1); startAuto(); }
});

/* glisser au doigt */
let sx = null;
stage.addEventListener("pointerdown", e => { sx = e.clientX; });
stage.addEventListener("pointerup", e => {
  if (sx === null) return;
  const dx = e.clientX - sx; sx = null;
  if (Math.abs(dx) > 50) { dismissHint(); go((dx < 0) !== rtl() ? 1 : -1); startAuto(); }
});
document.addEventListener("keydown", e => {
  if (sheet.open || cartDlg.open || !/Arrow(Left|Right)/.test(e.key) || e.target.closest("input,textarea,[role=tablist]")) return;
  const r = $(".hero").getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
  const fwd = (e.key === "ArrowRight") !== rtl();
  go(fwd ? 1 : -1); startAuto();
});

/* téléphone : flèches sur les côtés + indice « glissez » + petite secousse de la planche */
const hint = $("#swipeHint");
let swiped = false;
try { swiped = localStorage.getItem("altito-swiped") === "1"; } catch (e) {}
function dismissHint() {
  if (swiped) return; swiped = true; hint.classList.add("gone");
  try { localStorage.setItem("altito-swiped", "1"); } catch (e) {}
}
if (swiped) hint.classList.add("gone");
// flèche gauche/droite : sens visuel (la pizza suivante arrive par la droite en LTR, par la gauche en hébreu)
$("#sideL").addEventListener("click", () => { dismissHint(); go(rtl() ? 1 : -1); startAuto(); });
$("#sideR").addEventListener("click", () => { dismissHint(); go(rtl() ? -1 : 1); startAuto(); });
function nudge() {
  if (swiped || busy || reduced || !narrow.matches || sheet.open || cartDlg.open) return;
  const base = -SG * pos * STEP;
  ring.classList.add("nudge");
  ring.style.transform = `rotate(${base + SG * 14}deg)`;
  setTimeout(() => { ring.style.transform = `rotate(${base - SG * 5}deg)`; }, 420);
  setTimeout(() => { ring.style.transform = `rotate(${base}deg)`; }, 760);
  setTimeout(() => ring.classList.remove("nudge"), 1250);
}
setTimeout(nudge, 1400);
setTimeout(nudge, 4200);

/* lecture automatique */
const bar = $("#bar");
function restartBar() { bar.classList.remove("run"); void bar.offsetWidth; if (timer) bar.classList.add("run"); }
function startAuto() {
  stopAuto(); if (reduced || sheet.open || cartDlg.open) return;
  bar.style.setProperty("--dur", AUTO + "ms");
  timer = setInterval(() => go(1), AUTO); restartBar();
}
function stopAuto() { clearInterval(timer); timer = null; bar.classList.remove("run"); }
const hero = $(".hero");
hero.addEventListener("mouseenter", stopAuto);
hero.addEventListener("mouseleave", startAuto);
document.addEventListener("visibilitychange", () => document.hidden ? stopAuto() : startAuto());

/* ---------- pâtes ---------- */
let pastaIdx = 0, plating = false;
const plate = $("#pastaPlate");
function renderPastaRows() {
  $("#pastaRows").innerHTML = D.pastas.map((p, i) =>
    `<li class="${i === pastaIdx ? "on" : ""}"><button type="button" class="pick" aria-pressed="${i === pastaIdx}" data-i="${i}"><img src="img/pasta-${p.id}.webp" alt="${esc(p.name[lang])}" width="56" height="56" loading="lazy"><span><b>${esc(p.name[lang])}${p.hot ? `<span class="hot">${esc(t("hot"))}</span>` : ""}</b><small>${esc(p.desc[lang])}</small></span><span class="p">${money(p.price)}</span></button>${addBtn("pa:" + p.id, p.name[lang])}</li>`).join("");
  pastaCaption();
}
function pastaCaption() {
  const p = D.pastas[pastaIdx];
  $("#paName").textContent = p.name[lang]; $("#paPrice").innerHTML = money(p.price);
  plate.alt = p.name[lang];
}
function serve(i, dir) {
  if (plating || i === pastaIdx) return;
  plating = true;
  if (!dir) { let d = mod(i - pastaIdx, D.pastas.length); dir = d <= D.pastas.length / 2 ? 1 : -1; }
  pastaIdx = i;
  plate.style.setProperty("--d", (rtl() ? -dir : dir));
  $$("#pastaRows li").forEach((li, k) => { li.classList.toggle("on", k === i); li.querySelector(".pick").setAttribute("aria-pressed", k === i); });
  $("#paNum").textContent = i + 1;
  plate.classList.remove("in", "idle"); plate.classList.add("out");
  setTimeout(() => {
    plate.src = `img/pasta-${D.pastas[i].id}.webp`; pastaCaption();
    plate.classList.remove("out"); void plate.offsetWidth; plate.classList.add("in");
    showTops(D.pastas[i], false, $("#paTops"), PA_SPOTS);
    plating = false;
  }, reduced ? 0 : 430);
  paRestartBar();
}
plate.addEventListener("animationend", e => { if (e.animationName === "plate-in") { plate.classList.remove("in"); plate.classList.add("idle"); } });
const paStep = dir => serve(mod(pastaIdx + dir, D.pastas.length), dir);
$("#paNext").addEventListener("click", () => { paStep(1); paStart(); });
$("#paPrev").addEventListener("click", () => { paStep(-1); paStart(); });

/* défilement automatique des pâtes quand la section est visible */
const paBar = $("#paBar"), paStage = $(".pa-stage");
let paTimer = null, paVisible = false, paHover = false;
function paRestartBar() { paBar.classList.remove("run"); void paBar.offsetWidth; if (paTimer) paBar.classList.add("run"); }
function paStop() { clearInterval(paTimer); paTimer = null; paBar.classList.remove("run"); }
function paStart() {
  paStop(); if (reduced || !paVisible || paHover || sheet.open || cartDlg.open || document.hidden) return;
  paBar.style.setProperty("--dur", AUTO + "ms");
  paTimer = setInterval(() => paStep(1), AUTO); paRestartBar();
}
const paIO = new IntersectionObserver(es => { paVisible = es[0].isIntersecting; paVisible ? paStart() : paStop(); }, { threshold: .35 });
paIO.observe($("#pastas"));
$("#pastas").addEventListener("mouseenter", () => { paHover = true; paStop(); });
$("#pastas").addEventListener("mouseleave", () => { paHover = false; paStart(); });
document.addEventListener("visibilitychange", () => document.hidden ? paStop() : paStart());

/* glisser au doigt sur l'assiette ; un simple appui ouvre la fiche */
let psx = null, pswiped = false;
paStage.addEventListener("pointerdown", e => { psx = e.clientX; pswiped = false; });
paStage.addEventListener("pointerup", e => {
  if (psx === null) return;
  const dx = e.clientX - psx; psx = null;
  if (Math.abs(dx) > 50) { pswiped = true; paStep((dx < 0) !== rtl() ? 1 : -1); paStart(); }
});
paStage.style.touchAction = "pan-y";
$("#pastaRows").addEventListener("click", e => { const b = e.target.closest(".pick"); if (b) { serve(+b.dataset.i); paStart(); } });
plate.addEventListener("click", () => { if (!pswiped) openSheet("pa:" + D.pastas[pastaIdx].id); });
plate.style.cursor = "pointer";

/* ---------- la carte (onglets) ---------- */
let group = "pizzas";
const card = (key, name, desc, price, img, round) =>
  `<article class="dish${round ? " round" : ""}">
    <button type="button" class="open" data-open="${esc(key)}"><span class="ph"><img src="${esc(img)}" alt="${esc(name)}" loading="lazy" width="600" height="600"></span>
    <span class="tx"><b class="h">${esc(name)}</b><span class="p">${money(price)}</span><span class="d">${esc(desc)}</span></span></button>
    ${addBtn(key, name)}</article>`;
function renderMenu(anim) {
  $$("#menuTabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.g === group));
  const P = $("#menuPanel"); let h = "";
  if (group === "pizzas") {
    h = `<div class="grid">${D.pizzas.map(p => card("p:" + p.id, p.name[lang], p.desc[lang], p.price, `img/pizza-${p.id}.webp`, true)).join("")}</div>
      <p class="note extras">${esc(t("extras"))}</p>`;
  } else if (["starters", "salads", "desserts"].includes(group)) {
    h = `<div class="grid">${D.dishes.filter(d => d.group === group).map(d => card("d:" + d.id, d.name[lang], d.desc[lang], d.price, `img/dish-${d.id}.webp`, false)).join("")}</div>`;
  } else if (group === "wines") {
    h = `<ul class="wl">${D.wines.map(([n, g, b, img, ty]) => `<li>
      <img src="img/drinks/wine-${img}.webp" alt="${esc(n)}" width="60" height="80" loading="lazy">
      <span class="nm"><small>${esc(WTYPE[ty][lang])}</small><b>${esc(n)}</b></span>
      <span class="opt"><span>${esc(t("glassShort"))} ${money(g)}</span>${addBtn(`w:${img}:g`, `${n} ${t("glassShort")}`)}</span>
      <span class="opt">${b ? `<span>${esc(t("bottleShort"))} ${money(b)}</span>${addBtn(`w:${img}:b`, `${n} ${t("bottleShort")}`)}` : ""}</span></li>`).join("")}</ul>`;
  } else {
    h = `<div class="drinks2"><div><h3>${esc(t("soft"))}</h3><ul class="sl">${D.soft.map(([n, p, img]) => `<li>
        <img src="img/drinks/soft-${img}.webp" alt="${esc(n[lang])}" loading="lazy"><span class="nm">${esc(n[lang])}</span><span class="pp">${money(p)}</span>${addBtn("s:" + img, n[lang])}</li>`).join("")}</ul></div>
      <div><h3>${esc(t("coffee"))}</h3><ul class="sl cof">${D.coffee.map(([n, p], i) => `<li><span class="nm">${esc(n[lang])}</span><span class="pp">${money(p)}</span>${addBtn("c:" + i, n[lang])}</li>`).join("")}</ul></div></div>`;
  }
  P.innerHTML = h;
  if (anim && !reduced) { P.classList.remove("in"); void P.offsetWidth; P.classList.add("in"); }
}
$("#menuTabs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) { group = b.dataset.g; renderMenu(true); } });
$("#menuTabs").addEventListener("keydown", e => {
  if (!/Arrow(Left|Right)/.test(e.key)) return;
  const bs = $$("#menuTabs button"), i = bs.findIndex(b => b.dataset.g === group);
  const n = bs[mod(i + ((e.key === "ArrowRight") !== rtl() ? 1 : -1), bs.length)];
  group = n.dataset.g; renderMenu(true); n.focus(); n.scrollIntoView({ block: "nearest", inline: "nearest" });
});
$("#menuPanel").addEventListener("click", e => { const b = e.target.closest("[data-open]"); if (b) openSheet(b.dataset.open); });

/* ---------- horaires (heure d'Israël) ---------- */
function nowInIsrael() {
  const ps = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = k => ps.find(p => p.type === k).value;
  return { day: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].indexOf(g("weekday")), time: g("hour") + ":" + g("minute") };
}
function renderHours() {
  const now = nowInIsrael();
  $("#hoursList").innerHTML = D.hours.map(([d, a, b]) =>
    `<li class="${d === now.day ? "now" : ""}"><span>${esc(t("days")[d])}${d === 6 ? ` <small>(${esc(t("sat"))})</small>` : ""}</span><span>${a ? `${a}–${b}` : esc(t("closed"))}</span></li>`).join("");
  const [, a, b] = D.hours[now.day];
  const open = a && now.time >= a && now.time < b;
  const n = $("#todayNote");
  n.textContent = open ? t("openNow") + b : t("closedNow");
  n.style.setProperty("--c", open ? "#9AA85A" : "#B3263A");
}

/* ---------- langue ---------- */
function applyLang(l) {
  lang = l;
  try { localStorage.setItem("altito-lang", l); } catch (e) {}
  document.documentElement.lang = l;
  document.documentElement.dir = rtl() ? "rtl" : "ltr";
  $$("[data-t]").forEach(el => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
  $$("[data-alt]").forEach(el => { el.alt = t(el.dataset.alt); });
  $("#sideL").setAttribute("aria-label", t(rtl() ? "nextPizza" : "prevPizza")); $("#sideR").setAttribute("aria-label", t(rtl() ? "prevPizza" : "nextPizza"));
  $$(".langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
  $("#pzTotal").textContent = N; $("#paTotal").textContent = D.pastas.length;
  layout(); heroText(false); showTops(D.pizzas[cur()], true); showTops(D.pastas[pastaIdx], true, $("#paTops"), PA_SPOTS);
  renderPastaRows(); renderMenu(false); renderHours(); renderCart();
}
$(".langs").addEventListener("click", e => { const b = e.target.closest("button"); if (b && b.dataset.lang !== lang) applyLang(b.dataset.lang); });

applyLang(lang);
startAuto();
setInterval(renderHours, 60000);
}
