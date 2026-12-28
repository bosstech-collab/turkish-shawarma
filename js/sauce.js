/* The sauce picker on the first screen. One choice changes the colour of the page,
   the sauce that swirls round the wrap, and the sauce that new wraps are ordered with. */
(() => {
const $ = q => document.querySelector(q), root = document.documentElement, calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const WORLD = { garlic: "#ff5a17", chilli: "#ffb12e", tahini: "#a81f08" }, KEY = "ts-sauce";
const src = (k, s) => `img/ring/${k}-${s}.webp`;
/* loose pieces around the wrap: file, x %, y %, size in vmin, turn, layer */
const BITS = [["tomato", 23, 27, 11, -14, "far"], ["parsley", 36, 17, 8, 20, "far"], ["pickle", 78, 57, 10, 18, "far"], ["fry", 71, 22, 13, 10, "far"], ["meat", 29, 62, 9, 0, "far"], ["leaf", 89, 34, 15, 24, "near"], ["onion", 63, 80, 11, -20, "near"], ["meat2", 11, 47, 11, 30, "near"], ["fry", 43, 90, 12, 62, "near"], ["parsley", 66, 62, 8, 80, "near"]];
for (const [f, x, y, s, r, l] of BITS) $("#" + l).insertAdjacentHTML("beforeend", `<span style="left:${x}%;top:${y}%;--s:${s};--t:${r}deg;--d:${-(x % 7)}s"><img src="img/ring/${f}.webp" width="420" height="420" alt=""></span>`);
let now = "garlic", busy = false;
const mark = k => { root.dataset.sauce = k; window.sauceNow = k[0].toUpperCase() + k.slice(1); document.querySelectorAll("[data-sauce]").forEach(b => b !== root && b.setAttribute("aria-pressed", b.dataset.sauce === k)); $('meta[name="theme-color"]').content = WORLD[k]; try { sessionStorage.setItem(KEY, k); } catch {} };
const load = s => new Promise(r => { const i = new Image(); i.src = s; i.className = "rg"; i.alt = ""; i.width = 2200; i.height = 1240; (i.decode ? i.decode() : Promise.resolve()).then(() => r(i), () => r(i)); });
async function pick(k, from) {
  if (k === now || busy) return; busy = true; now = k;
  const old = document.querySelectorAll(".rg"), [b, f] = await Promise.all([load(src(k, "b")), load(src(k, "f"))]); b.classList.add("rgb"); f.classList.add("rgf");
  if (calm || !window.gsap || !from) { old.forEach(e => e.remove()); $("#orbit").append(b); $("#orbitf").append(f); mark(k); busy = false; return; }
  const r = from.getBoundingClientRect(), pour = document.createElement("i"), w = $("#world"); pour.style.background = WORLD[k]; w.append(pour); mark(k); window.rebuildShawarma?.();
  $("#orbit").append(b); $("#orbitf").append(f);
  gsap.timeline({ onComplete: () => { old.forEach(e => e.remove()); pour.remove(); busy = false; } })
    .fromTo(pour, { clipPath: `circle(0px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)` }, { clipPath: `circle(${Math.hypot(innerWidth, innerHeight)}px at ${r.left + r.width / 2}px ${r.top + r.height / 2}px)`, duration: .9, ease: "power2.inOut" }, 0)
    .to(old, { clipPath: "inset(0% 0% 0% 100%)", duration: .7, ease: "power2.inOut" }, 0)
    .fromTo([b, f], { clipPath: "inset(0% 100% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: .95, ease: "power2.inOut", clearProps: "clipPath" }, .3);
}
$("#dipper").addEventListener("click", e => { const b = e.target.closest("[data-sauce]"); if (b) pick(b.dataset.sauce, b); });
window.sauceNow = "Garlic"; try { const k = sessionStorage.getItem(KEY); if (WORLD[k]) pick(k); } catch {}
addEventListener("load", () => setTimeout(() => ["chilli", "tahini"].forEach(k => ["b", "f"].forEach(s => { new Image().src = src(k, s); })), 6000));
/* the loose pieces and the ring follow the pointer at different depths */
if (!calm && window.gsap && matchMedia("(hover:hover)").matches) {
  const L = [["#far", 16], ["#near", 46], ["#orbit", 10], ["#orbitf", 24]].map(([q, d]) => [gsap.quickTo(q, "x", { duration: 1, ease: "power3.out" }), gsap.quickTo(q, "y", { duration: 1, ease: "power3.out" }), d]);
  $(".hero-in").addEventListener("pointermove", e => { if (scrollY > innerHeight) return; const x = e.clientX / innerWidth - .5, y = e.clientY / innerHeight - .5; for (const [a, b, d] of L) { a(-x * d * 2); b(-y * d); } }, { passive: true });
}
})();
