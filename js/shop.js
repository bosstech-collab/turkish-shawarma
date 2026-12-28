/* Menu, order basket, dialogs and all the business details from data.js */
(() => {
const S = window.SHOP, $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)];
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
const tbd = t => `<span class="tbd">${t}</span>`;
const money = n => S.currency + Number(n).toLocaleString("en-PK", { maximumFractionDigits: 2 });
const price = p => p == null ? tbd("Price to be added") : `<span>${esc(money(p))}</span>`;
const icon = n => `<svg aria-hidden="true"><use href="#${n}"/></svg>`;
const all = [...S.menu, ...S.deals], find = id => all.find(x => x.id === id);
document.documentElement.classList.add("js");

/* ---------- basket (kept in this browser only) */
const KEY = "ts-order-v1";
let st = { lines: [], type: S.orderTypes[0], name: "", note: "" };
try { const o = JSON.parse(localStorage.getItem(KEY)); if (o && Array.isArray(o.lines)) st = { ...st, ...o, lines: o.lines.filter(l => find(l.id) && l.qty > 0) }; } catch {}
if (!S.orderTypes.includes(st.type)) st.type = S.orderTypes[0];
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch {} };
const count = () => st.lines.reduce((n, l) => n + l.qty, 0);
const total = () => st.lines.some(l => find(l.id).price == null) ? null : st.lines.reduce((n, l) => n + l.qty * find(l.id).price, 0);
const opts = l => [l.sauce && (l.sauce === "No sauce" ? l.sauce : l.sauce + " sauce"), l.heat].filter(Boolean).join(", ");

function add(id, o = {}, qty = 1) {
  const d = find(id); if (d.options) o = { sauce: window.sauceNow || S.sauces[0], heat: S.heat[0], ...o };
  const same = st.lines.find(l => l.id === id && l.sauce === o.sauce && l.heat === o.heat);
  same ? same.qty += qty : st.lines.push({ id, qty, ...o });
  sync(); toast(`${d.name} added to your order`); document.dispatchEvent(new Event("shawarma:add"));
}
function text() {
  return [`New order for ${S.name}`, `${st.type}${st.name ? " for " + st.name : ""}`, "",
    ...st.lines.map(l => `${l.qty} x ${find(l.id).name}${opts(l) ? ` (${opts(l)})` : ""}`),
    ...(st.note ? ["", "Note: " + st.note] : []), ...(total() != null ? ["", "Total: " + money(total())] : [])].join("\n");
}
function sync() {
  save(); const n = count();
  $$("[data-count]").forEach(b => { b.textContent = n; if (b.closest(".bagbtn")) b.hidden = !n; });
  $("#mobar").hidden = !n; ticket(); if ($("#cart").open) cart();
}
function ticket() {
  $("#ticket").innerHTML = st.lines.length
    ? `<h3>Your order so far</h3><ul>${st.lines.map(l => `<li><span>${l.qty} x ${esc(find(l.id).name)}</span><span>${find(l.id).price == null ? "Price to be added" : esc(money(find(l.id).price * l.qty))}</span></li>`).join("")}</ul><button class="btn" data-open-cart>Review and send</button>`
    : `<h3>Nothing here yet</h3><p>Your dishes will be listed on this ticket as you add them.</p><button class="btn" data-add="chicken-wrap">Add the signature wrap</button>`;
}
let sending = false;
function cart() {
  const b = $("#cartbody"), top = b.scrollTop;
  if (!st.lines.length) { sending = false; b.innerHTML = `<div class="empty"><img src="img/mac_wrap.jpg" width="1000" height="1200" style="width:200px" alt=""><b>Your order is empty</b><p>Start with a wrap, then add fries and a cold ayran.</p><button class="btn" data-goto="#menu">Browse the menu</button></div>`; return; }
  const t = total();
  b.innerHTML = `<div>${st.lines.map((l, i) => { const d = find(l.id); return `<div class="line"><img src="img/${esc(d.img)}" alt="" width="74" height="74"><div><b>${esc(d.name)}</b>${opts(l) ? `<small>${esc(opts(l))}</small>` : ""}<small>${d.price == null ? "Price to be added" : esc(money(d.price * l.qty))}</small></div><div class="qty"><button data-q="${i},-1" aria-label="One less ${esc(d.name)}">${icon("minus")}</button><output>${l.qty}</output><button data-q="${i},1" aria-label="One more ${esc(d.name)}">${icon("plus")}</button></div></div>`; }).join("")}</div>
  <fieldset class="field"><legend>How do you want it?</legend><div class="chips">${S.orderTypes.map(o => `<label><input type="radio" name="otype" value="${esc(o)}" ${o === st.type ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div></fieldset>
  <label class="field"><span>Your name</span><input type="text" id="oname" autocomplete="name" value="${esc(st.name)}"></label>
  <label class="field"><span>Notes or allergies</span><textarea id="onote">${esc(st.note)}</textarea></label>
  <div class="tot"><span>Total</span>${t == null ? tbd("Prices to be added") : esc(money(t))}</div>
  ${S.whatsapp ? `<a class="btn" id="wa" href="#">Send on WhatsApp</a><p class="note">WhatsApp opens with your order written out. Press send there to place it.</p>`
    : `<button class="btn" id="review">Review order</button><div id="rev" ${sending ? "" : "hidden"}><pre class="sum" id="sum"></pre><p class="note" style="margin:12px 0">This order has not been sent. Sending on WhatsApp turns on when the restaurant adds its number.</p><button class="btn ghost" id="copy">Copy order</button></div>`}`;
  refresh(); b.scrollTop = top;
}
function refresh() { const w = $("#wa"), s = $("#sum"); if (w) w.href = `https://wa.me/${String(S.whatsapp).replace(/\D/g, "")}?text=${encodeURIComponent(text())}`; if (s) s.textContent = text(); }

/* ---------- toast and dialogs */
let tt; function toast(m) { const t = $("#toast"); t.textContent = m; t.classList.add("on"); clearTimeout(tt); tt = setTimeout(() => t.classList.remove("on"), 2200); }
const open = d => { if (!d.open) { d.showModal(); window.lenis?.stop(); document.documentElement.style.overflow = "hidden"; } };
$$("dialog").forEach(d => { d.addEventListener("close", () => { window.lenis?.start(); document.documentElement.style.overflow = ""; }); d.addEventListener("click", e => { if (e.target === d || e.target.closest("[data-close]")) d.close(); }); d.setAttribute("data-lenis-prevent", ""); });
function item(id) {
  const d = find(id), group = (n, t, a) => `<fieldset class="field"><legend>${t}</legend><div class="chips">${a.map((o, i) => `<label><input type="radio" name="${n}" value="${esc(o)}" ${o === (n === "sauce" && window.sauceNow || a[0]) ? "checked" : ""}><span>${esc(o)}</span></label>`).join("")}</div></fieldset>`;
  $("#itembody").innerHTML = `<button class="ic" data-close aria-label="Close">${icon("x")}</button><form class="it" data-id="${esc(id)}"><img src="img/${esc(d.img)}" alt="${esc(d.name)}" width="900" height="900"><div class="it-t"><h2 id="itemh">${esc(d.name)}</h2><p>${esc(d.desc)}</p><p class="price">${price(d.price)}</p>${d.options ? group("sauce", "Sauce", S.sauces) + group("heat", "Heat", S.heat) : ""}<button class="btn">Add to order</button></div></form>`;
  open($("#item"));
}
function fly(from) {
  if (!from || matchMedia("(prefers-reduced-motion:reduce)").matches || !window.gsap) return;
  const a = from.getBoundingClientRect(), z = $(".bagbtn").getBoundingClientRect(), i = document.createElement("img"), s = 110;
  i.src = from.currentSrc || from.src; i.alt = ""; i.className = "fly"; i.style.cssText = `width:${s}px;height:${s}px;left:${a.left + a.width / 2 - s / 2}px;top:${a.top + a.height / 2 - s / 2}px`; document.body.append(i);
  gsap.timeline({ onComplete: () => i.remove() }).to(i, { x: z.left + z.width / 2 - (a.left + a.width / 2), duration: .75, ease: "power1.in" }, 0).to(i, { y: z.top + z.height / 2 - (a.top + a.height / 2), duration: .75, ease: "power3.out" }, 0).to(i, { scale: .18, rotate: 200, duration: .75, ease: "power2.in" }, 0).fromTo(".bagbtn", { scale: 1.35 }, { scale: 1, duration: .4, ease: "power3.out" });
}

/* ---------- fill the page */
$("#trio").innerHTML = ["chicken-wrap", "fries", "box"].map(find).filter(Boolean).map(d => `<div><b>${esc(d.name.replace("Chicken shawarma wrap", "Shawarma wrap"))}</b><small>${esc({ wraps: "Meat, salad and garlic sauce", sides: "Golden, in a cup", plates: "Meat, fries and salad" }[d.cat] || "")}</small><span class="price">${price(d.price)}</span><button class="add" data-add="${d.id}" aria-label="Add ${esc(d.name)} to order">${icon("plus")}<svg class="ok-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg></button></div>`).join("");
$("#sigprice").innerHTML = price(find("chicken-wrap").price);
$("#tabs").innerHTML = [{ id: "all", name: "Everything" }, ...S.categories].map((c, i) => `<button data-cat="${c.id}" aria-pressed="${!i}">${esc(c.name)}</button>`).join("");
function menu(cat) {
  const L = S.menu.filter(d => cat === "all" || d.cat === cat), big = i => cat === "all" ? i < 2 || i === 5 || i === 6 : L.length === 2 || (L.length === 5 && i < 2);
  $("#grid").innerHTML = L.map((d, i) => `<article class="dish${big(i) ? " big" : ""}"><button class="pic" data-item="${d.id}" aria-label="See ${esc(d.name)}"><img src="img/${esc(d.img)}" alt="${esc(d.name)}" width="900" height="900" loading="lazy">${d.signature ? '<span class="tag">Signature</span>' : d.meatFree ? '<span class="tag green">Meat free</span>' : ""}</button><div class="dish-t"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><div class="price">${price(d.price)}</div><button class="add" data-add="${d.id}" aria-label="Add ${esc(d.name)} to order">${icon("plus")}<svg class="ok-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg><span>Add</span></button></div></article>`).join("");
  document.dispatchEvent(new Event("menu:drawn"));
}
menu("all");
$("#deallist").innerHTML = S.deals.map(d => `<article class="deal"><figure><img src="img/${esc(d.img)}" alt="${esc(d.desc)}" width="1200" height="900" loading="lazy"></figure><div class="deal-t"><h3>${esc(d.name)}</h3><p>${esc(d.desc)}</p><div class="price">${price(d.price)}</div><button class="btn" data-add="${d.id}">Add combo</button></div></article>`).join("");
const G = [["mac_wrap", "Top of a packed shawarma wrap", 1000, 1200], ["mac_plate", "Carved meat with onion and sauce", 1500, 1000], ["mac_bak", "Pistachio baklava, stacked", 1000, 1200], ["combo3", "Two shawarma boxes with sauces", 1200, 900], ["tea", "Two glasses of Turkish tea", 900, 900], ["hummus", "Hummus with olive oil and paprika", 900, 900], ["mac_spit", "Meat browning on the spit", 1000, 1200], ["falafel", "Falafel, one broken open", 900, 900], ["ayran", "Ayran in copper cups", 900, 900]];
$("#strip").innerHTML = G.map(([f, a, w, h]) => `<button data-photo="${f}" aria-label="Open photo: ${a}" style="aspect-ratio:${w}/${h}"><img src="img/${f}.jpg" alt="${a}" width="${w}" height="${h}" loading="lazy"></button>`).join("");
$("#ownstory").innerHTML = S.story ? `<p>${esc(S.story)}</p>` : `<p class="own">Your restaurant’s own story goes here: how it started, who cooks, and what you are proud of.</p>`;
$("#addr").innerHTML = S.address ? esc(S.address) + (S.mapLink ? `<br><a href="${esc(S.mapLink)}">Open in Google Maps</a>` : "") : tbd("Address to be added");
$("#hours").innerHTML = Object.entries(S.hours).map(([d, h]) => `<div><dt>${d}</dt><dd>${h ? esc(h) : tbd("To be added")}</dd></div>`).join("");
$("#revlist").innerHTML = S.reviews.length ? `<div class="revs">${S.reviews.map(r => `<blockquote>${esc(r.text)}<cite>${esc(r.name)}${r.source ? ", " + esc(r.source) : ""}</cite></blockquote>`).join("")}</div>` : `<div class="norev"><b>Real reviews will appear here</b><p>This space stays empty until real customers have written something. Nothing here is made up.</p></div>`;
const link = (v, h) => v ? `<a href="${esc(h)}">${esc(v)}</a>` : tbd("To be added");
$("#contacts").innerHTML = [["Phone", link(S.phone, "tel:" + String(S.phone).replace(/[^+\d]/g, ""))], ["WhatsApp", link(S.whatsapp && "+" + S.whatsapp, "https://wa.me/" + S.whatsapp)], ["Email", link(S.email, "mailto:" + S.email)]].map(([a, b]) => `<div><dt>${a}</dt><dd>${b}</dd></div>`).join("");
const soc = [["Instagram", S.instagram], ["Facebook", S.facebook], ["TikTok", S.tiktok]].filter(x => x[1]);
$("#social").innerHTML = soc.length ? soc.map(([n, u]) => `<a href="${esc(u)}">${n}</a>`).join("") : tbd("Social links to be added");
$("#faqlist").innerHTML = S.faq.map(f => `<details><summary>${esc(f.q)}${icon("plus")}</summary><p>${f.a ? esc(f.a) : tbd("Answer to be confirmed by the restaurant")}</p></details>`).join("");
$("#year").textContent = new Date().getFullYear();

/* ---------- events */
const go = h => { const t = $(h); if (!t) return; window.lenis ? window.lenis.scrollTo(t, { duration: 1.4 }) : t.scrollIntoView(); };
const burger = $("#burger"), sheet = $("#sheet");
const nav = on => { sheet.hidden = !on; burger.setAttribute("aria-expanded", on); burger.setAttribute("aria-label", on ? "Close menu" : "Open menu"); on ? window.lenis?.stop() : window.lenis?.start(); document.documentElement.style.overflow = on ? "hidden" : ""; if (on && window.gsap && !matchMedia("(prefers-reduced-motion:reduce)").matches) gsap.from(".sheet nav a", { yPercent: 60, opacity: 0, stagger: .035, duration: .5, ease: "power3.out" }); };
burger.onclick = () => nav(sheet.hidden);
document.addEventListener("click", e => {
  const t = e.target, q = s => t.closest(s); let m;
  if (m = q('a[href^="#"]')) { const h = m.getAttribute("href"); if (h.length > 1) { e.preventDefault(); if (!sheet.hidden) nav(false); go(h); try { history.replaceState(null, "", h); } catch {} } }
  else if (m = q("[data-open-cart]")) { sending = false; cart(); open($("#cart")); }
  else if (m = q("[data-goto]")) { $("#cart").close(); go(m.dataset.goto); }
  else if (m = q("[data-add]")) { add(m.dataset.add); fly(m.closest(".dish,.deal")?.querySelector("img") || (m.closest(".sig") && $("#buildimg"))); if (m.classList.contains("add")) { m.classList.add("ok"); setTimeout(() => m.classList.remove("ok"), 900); } }
  else if (m = q("[data-item]")) item(m.dataset.item);
  else if (m = q("[data-cat]")) { $$("[data-cat]").forEach(b => b.setAttribute("aria-pressed", b === m)); menu(m.dataset.cat); }
  else if (m = q("[data-photo]")) { const i = m.querySelector("img"); $("#lightimg").src = i.src; $("#lightimg").alt = i.alt; open($("#light")); }
  else if (m = q("[data-q]")) { const [i, n] = m.dataset.q.split(",").map(Number); st.lines[i].qty += n; if (st.lines[i].qty < 1) st.lines.splice(i, 1); sync(); ($(`[data-q="${i},${n}"]`) || $("#cart [data-close]")).focus(); }
  else if (q("#review")) { sending = true; $("#rev").hidden = false; refresh(); $("#rev").scrollIntoView({ block: "nearest" }); }
  else if (q("#copy")) { navigator.clipboard?.writeText(text()).then(() => toast("Order copied"), () => toast("Select the text above to copy it")); }
});
document.addEventListener("input", e => { const v = e.target.value; if (e.target.id === "oname") st.name = v; else if (e.target.id === "onote") st.note = v; else if (e.target.name === "otype") st.type = v; else return; save(); refresh(); });
document.addEventListener("submit", e => { e.preventDefault(); const f = e.target; if (!f.dataset.id) return; const o = Object.fromEntries(new FormData(f)); $("#item").close(); add(f.dataset.id, o); });
addEventListener("keydown", e => { if (e.key === "Escape" && !sheet.hidden) { nav(false); burger.focus(); } });
const strip = $("#strip"), step = d => strip.scrollBy({ left: d * strip.clientWidth * .7, behavior: "smooth" });
$("#gprev").onclick = () => step(-1); $("#gnext").onclick = () => step(1);
strip.addEventListener("keydown", e => { if (e.key === "ArrowRight" || e.key === "ArrowLeft") { e.preventDefault(); step(e.key === "ArrowRight" ? 1 : -1); } });
sync();
})();
