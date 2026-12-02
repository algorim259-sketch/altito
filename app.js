{
const D = window.ALTITO, I = window.I18N;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];
const esc = v => String(v).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const money = n => `<bdi class="nowrap">₪${n}</bdi>`;
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;

let lang = "he";
try { lang = localStorage.getItem("altito-lang") || (navigator.language || "he").slice(0, 2); } catch (e) {}
if (!I[lang]) lang = "he";
const t = k => I[lang][k];

/* ---------- links ---------- */
$$(".js-order").forEach(a => { a.href = D.orderUrl; });
$$(".js-tel").forEach(a => { a.href = "tel:" + D.phoneIntl; a.textContent = D.phone; a.dir = "ltr"; });
$$(".js-maps").forEach(a => { a.href = D.maps; });
$(".js-insta").href = D.instagram; $(".js-ios").href = D.ios; $(".js-android").href = D.android; $(".js-review").href = D.review;

/* ---------- pizza roulette ---------- */
const wheel = $("#wheel"), box = $(".wheel-box"), N = D.pizzas.length, STEP = 360 / N;
let rot = 0, pizzaIdx = 0, busy = false;
wheel.innerHTML = D.pizzas.map((p, i) =>
  `<div class="slot" style="transform:rotate(${i * STEP}deg) translateY(-104%)"><img src="img/pizza-${p.id}.webp" alt="" draggable="false"></div>`).join("");
$("#bulbs").innerHTML = Array.from({ length: 24 }, (_, i) => {
  const a = i / 24 * Math.PI * 2;
  return `<i style="left:${50 + 50.5 * Math.sin(a)}%;top:${50 - 50.5 * Math.cos(a)}%"></i>`;
}).join("");
const slots = $$(".slot", wheel);
const norm = a => ((a % 360) + 360) % 360;
const idxAt = r => Math.round(norm(-r) / STEP) % N;

function setRot(r, ms, ease) {
  rot = r;
  wheel.style.transition = ms ? `transform ${ms}ms ${ease || "cubic-bezier(.12,.7,.15,1)"}` : "none";
  wheel.style.transform = `rotate(${r}deg)`;
}
function landed() {
  busy = false; box.classList.remove("spinning"); $("#spin").disabled = false;
  pickPizza(idxAt(rot));
}
wheel.addEventListener("transitionend", e => { if (e.target === wheel && busy) landed(); });

function goTo(target, turns, ms) {
  // rotate clockwise to put pizza `target` under the pointer
  const want = norm(-target * STEP);
  let end = rot + turns * 360 + norm(want - norm(rot));
  if (end === rot) { pickPizza(target); return; }
  busy = true; box.classList.toggle("spinning", turns > 0); $("#spin").disabled = true;
  if (reduced) { setRot(end, 0); landed(); return; }
  setRot(end, ms);
}
function spin() {
  if (busy) return;
  let target; do { target = Math.floor(Math.random() * N); } while (target === pizzaIdx);
  goTo(target, 4 + Math.floor(Math.random() * 2), 4200);
}
$("#spin").addEventListener("click", spin);

function pickPizza(i) {
  pizzaIdx = i;
  slots.forEach((s, k) => s.classList.toggle("win", k === i));
  $$("#pizzaChips button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
  renderPizzaCard(true);
}
function renderPizzaCard(anim) {
  const p = D.pizzas[pizzaIdx], c = $("#pizzaCard");
  c.innerHTML = `<span class="label">${esc(t("tonight"))}</span>
    <h3>${esc(p.name[lang])}</h3><span class="price">${money(p.price)}</span>
    <ul class="tags">${p.desc[lang].split(" · ").map(x => `<li>${esc(x)}</li>`).join("")}</ul>
    <a class="btn btn-red" href="${esc(D.orderUrl)}">${esc(t("order"))}</a>`;
  if (anim) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
}

/* drag / flick the wheel */
let drag = null;
const angleOf = e => { const r = wheel.getBoundingClientRect(); return Math.atan2(e.clientY - (r.top + r.height / 2), e.clientX - (r.left + r.width / 2)) * 180 / Math.PI; };
wheel.addEventListener("pointerdown", e => {
  if (busy) return;
  wheel.setPointerCapture(e.pointerId);
  drag = { a: angleOf(e), r: rot, last: [{ t: e.timeStamp, r: rot }] };
  setRot(rot, 0);
});
wheel.addEventListener("pointermove", e => {
  if (!drag) return;
  let d = angleOf(e) - drag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
  drag.a = angleOf(e); setRot(rot + d, 0);
  drag.last.push({ t: e.timeStamp, r: rot }); if (drag.last.length > 6) drag.last.shift();
});
const endDrag = e => {
  if (!drag) return;
  const L = drag.last, a = L[0], b = L[L.length - 1];
  const v = (b.r - a.r) / Math.max(16, b.t - a.t); // deg per ms
  drag = null;
  if (Math.abs(v) > 0.45) {
    const end = STEP * Math.round((rot + v * 1600) / STEP);
    busy = true; box.classList.add("spinning"); $("#spin").disabled = true;
    setRot(end, Math.min(4200, 1400 + Math.abs(v) * 1400));
  } else {
    const end = STEP * Math.round(rot / STEP);
    if (end === rot) { pickPizza(idxAt(rot)); return; }
    busy = true; setRot(end, 350, "ease-out");
  }
};
wheel.addEventListener("pointerup", endDrag);
wheel.addEventListener("pointercancel", endDrag);
wheel.tabIndex = 0;
wheel.setAttribute("role", "listbox");
wheel.addEventListener("keydown", e => {
  if (busy) return;
  const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
  if (k) { e.preventDefault(); busy = true; setRot(rot - k * STEP, 400, "ease-out"); }
  if (e.key === " " || e.key === "Enter") { e.preventDefault(); spin(); }
});

/* ---------- pasta machine ---------- */
const crank = $("#crank"), plate = $("#pastaPlate"), noodles = $("#noodles");
let pastaIdx = 0, crankRot = 0, making = false;
noodles.innerHTML = Array.from({ length: 7 }, (_, i) => {
  const x = 14 + i * 22; let d = `M${x} 0`;
  for (let y = 20; y <= 160; y += 20) d += ` Q${x + (y / 20 % 2 ? 7 : -7)} ${y - 10} ${x} ${y}`;
  return `<path d="${d}" style="animation-delay:${i * 40}ms"/>`;
}).join("");
const npaths = $$("path", noodles);
npaths.forEach(p => { const l = Math.ceil(p.getTotalLength()); p.style.setProperty("--l", l); p.style.strokeDasharray = l; p.style.strokeDashoffset = l; });

function makePasta(i, turnCrank) {
  if (making && turnCrank) return;
  making = true;
  const p = D.pastas[i];
  if (turnCrank) {
    crankRot += 360;
    crank.style.transform = `rotate(${crankRot}deg)`;
    $("#rollerA").style.transform = `rotate(${crankRot}deg)`;
    $("#rollerB").style.transform = `rotate(${-crankRot}deg)`;
  }
  npaths.forEach(n => { n.style.stroke = p.noodle; });
  noodles.classList.remove("run"); void noodles.offsetWidth; noodles.classList.add("run");
  setTimeout(() => {
    pastaIdx = i;
    plate.src = `img/pasta-${p.id}.webp`;
    plate.classList.remove("in"); void plate.offsetWidth; plate.classList.add("in");
    $$("#pastaChips button").forEach((b, k) => b.setAttribute("aria-selected", k === i));
    renderPastaCard(true);
    making = false;
  }, reduced ? 0 : 650);
}
function renderPastaCard(anim) {
  const p = D.pastas[pastaIdx], c = $("#pastaCard");
  c.innerHTML = `<span class="label">${esc(t("navPasta"))}</span>
    <h3>${esc(p.name[lang])}${p.hot ? `<span class="hot"><svg width="20" height="20"><use href="#chili"/></svg>${esc(t("hot"))}</span>` : ""}</h3>
    <span class="price">${money(p.price)}</span><p>${esc(p.desc[lang])}</p>
    <a class="btn btn-red" href="${esc(D.orderUrl)}">${esc(t("order"))}</a>`;
  if (anim) { c.classList.remove("pop"); void c.offsetWidth; c.classList.add("pop"); }
}
$("#crankBtn").addEventListener("click", () => makePasta((pastaIdx + 1) % D.pastas.length, true));

/* drag the crank handle itself */
const svg = $("#mach");
let cdrag = null;
const svgAngle = e => {
  const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
  const q = pt.matrixTransform(svg.getScreenCTM().inverse());
  return Math.atan2(q.y - 150, q.x - 305) * 180 / Math.PI;
};
crank.style.cursor = "grab";
crank.addEventListener("pointerdown", e => {
  e.preventDefault(); crank.setPointerCapture(e.pointerId);
  cdrag = { a: svgAngle(e), acc: 0 }; crank.style.transition = "none";
});
crank.addEventListener("pointermove", e => {
  if (!cdrag) return;
  let d = svgAngle(e) - cdrag.a; if (d > 180) d -= 360; if (d < -180) d += 360;
  cdrag.a += d; cdrag.acc += Math.abs(d); crankRot += d;
  crank.style.transform = `rotate(${crankRot}deg)`;
  $("#rollerA").style.transform = `rotate(${crankRot}deg)`;
  $("#rollerB").style.transform = `rotate(${-crankRot}deg)`;
  if (cdrag.acc > 300 && !making) { cdrag.acc = 0; makePasta((pastaIdx + 1) % D.pastas.length, false); }
});
const endCrank = () => { cdrag = null; crank.style.transition = ""; };
crank.addEventListener("pointerup", endCrank);
crank.addEventListener("pointercancel", endCrank);

/* ---------- chips ---------- */
function renderChips() {
  $("#pizzaChips").innerHTML = D.pizzas.map((p, i) =>
    `<button role="tab" aria-selected="${i === pizzaIdx}" data-i="${i}"><img src="img/pizza-${p.id}.webp" alt="">${esc(p.name[lang])}</button>`).join("");
  $("#pastaChips").innerHTML = D.pastas.map((p, i) =>
    `<button role="tab" aria-selected="${i === pastaIdx}" data-i="${i}"><img src="img/pasta-${p.id}.webp" alt="">${esc(p.name[lang])}</button>`).join("");
}
$("#pizzaChips").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || busy) return;
  goTo(+b.dataset.i, 0, 900);
});
$("#pastaChips").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b || making) return;
  makePasta(+b.dataset.i, true);
});

/* ---------- menu grid ---------- */
let group = "starters";
function renderDishes(anim) {
  $$("#menuTabs button").forEach(b => b.setAttribute("aria-selected", b.dataset.g === group));
  $("#dishGrid").innerHTML = D.dishes.filter(d => d.group === group).map((d, i) =>
    `<article class="dish${anim ? " in" : ""}" style="animation-delay:${i * 60}ms">
      <img src="img/dish-${d.id}.webp" alt="${esc(d.name[lang])}" loading="lazy" width="600" height="600">
      <span class="tagp">${money(d.price)}</span>
      <div><h3>${esc(d.name[lang])}</h3><p>${esc(d.desc[lang])}</p></div></article>`).join("");
}
$("#menuTabs").addEventListener("click", e => {
  const b = e.target.closest("button"); if (!b) return;
  group = b.dataset.g; renderDishes(true);
});

/* ---------- drinks ---------- */
function renderDrinks() {
  $("#wineRows").innerHTML = D.wines.map(([n, g, b]) =>
    `<tr><td>${esc(n)}</td><td>${money(g)}</td><td>${b ? money(b) : "–"}</td></tr>`).join("");
  const li = arr => arr.map(([n, p]) => `<li><span>${esc(n[lang])}</span><b>${money(p)}</b></li>`).join("");
  $("#coffeeList").innerHTML = li(D.coffee);
  $("#softList").innerHTML = li(D.soft);
}

/* ---------- hours (heure d'Israël) ---------- */
function nowInIsrael() {
  const parts = new Intl.DateTimeFormat("en-US", { timeZone: "Asia/Jerusalem", weekday: "short", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).formatToParts(new Date());
  const g = k => parts.find(p => p.type === k).value;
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
  n.style.setProperty("--c", open ? "#1F8A4C" : "#B3241A");
}

/* ---------- language ---------- */
function applyLang(l) {
  lang = l;
  try { localStorage.setItem("altito-lang", l); } catch (e) {}
  document.documentElement.lang = l;
  document.documentElement.dir = l === "he" ? "rtl" : "ltr";
  $$("[data-t]").forEach(el => { const v = t(el.dataset.t); if (typeof v === "string") el.textContent = v; });
  $$(".langs button").forEach(b => b.setAttribute("aria-pressed", b.dataset.lang === l));
  const words = t("marquee");
  $("#marquee").innerHTML = [...words, ...words, ...words, ...words].map(w => `<span>${esc(w)}</span>`).join("");
  wheel.setAttribute("aria-label", t("pizzaTitle"));
  renderChips(); renderPizzaCard(false); renderPastaCard(false); renderDishes(false); renderDrinks(); renderHours();
}
$(".langs").addEventListener("click", e => { const b = e.target.closest("button"); if (b) applyLang(b.dataset.lang); });

applyLang(lang);
pickPizza(0);
setInterval(renderHours, 60000);
}
