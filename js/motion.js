/* Spinning spit, fire, wrap assembly and scroll choreography */
(() => {
const $ = q => document.querySelector(q), calm = matchMedia("(prefers-reduced-motion:reduce)").matches, phone = innerWidth < 761, port = matchMedia("(max-aspect-ratio:12/10)").matches;
const bar = $("#bar"); const onBar = () => { bar.classList.toggle("solid", scrollY > $(".hero").offsetHeight - 90); bar.classList.toggle("onhero", scrollY < innerHeight * .28); }; addEventListener("scroll", onBar, { passive: true }); onBar();
/* highlight the current nav link */
const io = new IntersectionObserver(es => es.forEach(e => { const a = $(`.links a[href="#${e.target.id}"]`); if (a) a.classList.toggle("on", e.isIntersecting); }), { rootMargin: "-45% 0px -50%" }); document.querySelectorAll("main section[id]").forEach(s => io.observe(s));
if (calm || !window.gsap || !window.ScrollTrigger) { if (!calm) document.documentElement.classList.remove("js"); return; }
gsap.registerPlugin(ScrollTrigger);
if (window.Lenis) { const l = window.lenis = new Lenis({ lerp: .13, wheelMultiplier: 1.1 }); l.on("scroll", ScrollTrigger.update); gsap.ticker.add(t => l.raf(t * 1000)); gsap.ticker.lagSmoothing(0); }

/* ---------- image sequences: coarse frames first, then the gaps */
function sequence(cv, name, n, loop, every = phone ? 2 : 1, cover) {
  const c = cv.getContext("2d"), im = Array(n), q = every; let last = "";
  const load = i => new Promise(r => { if (im[i]) return r(); const g = new Image(); g.onload = () => { im[i] = g; r(); }; g.onerror = r; g.src = `${name}${String(i).padStart(3, "0")}.webp?v=3`; });
  const near = i => { for (let d = 0; d < n; d++) for (const k of [i - d, i + d]) { const j = loop ? (k % n + n) % n : k; if (im[j]) return j; } return -1; };
  const put = g => { if (!cover) return c.drawImage(g, 0, 0, cv.width, cv.height); const k = Math.max(cv.width / g.naturalWidth, cv.height / g.naturalHeight), w = g.naturalWidth * k, h = g.naturalHeight * k; c.drawImage(g, (cv.width - w) / 2, (cv.height - h) * (typeof cover === "function" ? cover() : .5), w, h); };
  return {
    redraw() { last = ""; },
    async start(tick, first) { const order = []; for (const s of [8, 4, 2, 1]) if (s >= q) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i); if (!order.includes(n - 1)) order.unshift(n - 1); const head = Math.ceil(n / 8) + 1; for (let i = 0; i < order.length; i += 6) { await Promise.all(order.slice(i, i + 6).map(load)); if (tick) tick(Math.min(1, (i + 6) / head)); if (first && i + 6 >= head) { first(); first = null; } } },
    draw(f) {
      f = loop ? (f % n + n) % n : Math.max(0, Math.min(n - 1, f));
      const s = q, a0 = Math.floor(f / s) * s, a = near(a0), t = (f - a0) / s, b = near(loop ? (a0 + s) % n : Math.min(n - 1, a0 + s)); if (a < 0) return false;
      if (cover) { const k = near(Math.round(f)); if (last === "" + k) return true; last = "" + k; c.globalAlpha = 1; put(im[k]); return true; }
      const key = a + "," + b + "," + t.toFixed(2); if (key === last) return true; last = key;
      c.clearRect(0, 0, cv.width, cv.height); c.globalAlpha = 1; put(im[a]);
      if (b !== a && t > .04) { c.globalAlpha = t; put(im[b]); }
      return true;
    }
  };
}

/* The film keeps every frame as a small compressed file and unpacks, off the main thread,
   only the ones around the playhead. Scrolling never waits for a picture to decode. */
function filmstrip(cv, name, n, v) {
  const c = cv.getContext("2d"), blob = Array(n), bm = new Map(), busy = new Set(), keep = i => i % 9 === 0 || i === n - 1; let want = 0, last = -1, redo = null;
  const near = () => { let b = -1, d = 1e9; for (const k of bm.keys()) { const e = Math.abs(k - want); if (e < d) { d = e; b = k; } } return b; };
  const unpack = window.createImageBitmap ? b => createImageBitmap(b) : b => new Promise((r, j) => { const g = new Image(); g.onload = () => r(g); g.onerror = j; g.src = URL.createObjectURL(b); });
  function pump() {
    for (const [k, b] of bm) if (!keep(k) && Math.abs(k - want) > 12) { b.close?.(); bm.delete(k); }
    const todo = []; for (let d = 0; d <= 9; d++) for (const k of d ? [want + d, want - d] : [want]) if (k >= 0 && k < n && blob[k] && !bm.has(k) && !busy.has(k)) todo.push(k);
    if (busy.size < 3 && !todo.length) for (let k = 0; k < n; k++) if (keep(k) && blob[k] && !bm.has(k) && !busy.has(k)) { todo.push(k); break; }
    while (busy.size < 3 && todo.length) { const k = todo.shift(); busy.add(k); unpack(blob[k]).then(b => { bm.set(k, b); }).catch(() => {}).then(() => { busy.delete(k); pump(); if (redo) redo(); }); }
  }
  return {
    on(f) { redo = f; }, redraw() { last = -1; },
    async start(tick, first) {
      const order = []; for (let i = 0; i < n; i += 9) order.push(i); order.push(n - 1); const head = order.length; for (const s of [3, 1]) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i);
      let done = 0, at = 0; const one = async () => { while (at < order.length) { const i = order[at++]; try { const r = await fetch(`${name}${String(i).padStart(3, "0")}.webp?v=${v}`); if (r.ok) blob[i] = await r.blob(); } catch {} pump(); done++; if (tick && done <= head) tick(done / head); if (first && done >= head) { first(); first = null; } } };
      await Promise.all([one(), one(), one(), one(), one()]);
    },
    draw(f, hole = 0) {
      want = Math.max(0, Math.min(n - 1, Math.round(f))); pump(); const k = near(); if (k < 0) return false; if (k + hole * 1e3 === last) return true; last = k + hole * 1e3;
      const g = bm.get(k), gw = g.width, gh = g.height, s = Math.max(cv.width / gw, cv.height / gh), w = gw * s, h = gh * s, p = f / n, foc = port ? .5 : .5 + .5 * Math.max(0, Math.min(1, (p - .456) / .456));
      /* on phones the pictures sit under the header, except inside the sauce, which fills the screen */
      const sm = (a, b) => { const t = Math.max(0, Math.min(1, (p - a) / (b - a))); return t * t * (3 - 2 * t); }, dy = port ? .09 * cv.height * sm(.36, .5) : 0;
      if (dy) { c.fillStyle = "#080403"; c.fillRect(0, 0, cv.width, dy + 1); } c.drawImage(g, (cv.width - w) / 2, (cv.height - h) * foc + dy, w, h);
      /* the sauce closes in from the edges: a round window is cut out of the picture */
      if (hole > 0) { const R = hole * Math.max(cv.width, cv.height), x = cv.width / 2, y = cv.height / 2, q = c.createRadialGradient(x, y, R * .985, x, y, R + cv.width * .012); q.addColorStop(0, "#000"); q.addColorStop(1, "#0000"); c.globalCompositeOperation = "destination-out"; c.fillStyle = q; c.fillRect(0, 0, cv.width, cv.height); c.globalCompositeOperation = "source-over"; }
      return true;
    }
  };
}

/* ---------- hero film: scroll is the playhead */
const N = port ? 47 : 68, cv = $("#film"), film = filmstrip(cv, port ? "film/h" : "film/g", N, 6), at0 = { f: 0, r: .66 };
const fc = $("#fire"), fx = fc.getContext("2d"); let W, H, heroOn = true;
const asp = port ? 540 / 960 : 1120 / 630, foot = port ? .605 : .785, xs = port ? [.2, .5, .8] : [.174, .5, .826];
const size = () => {
  const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, port ? 1.8 : 1.25); cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d); W = fc.width = Math.round(r.width / 2); H = fc.height = Math.round(r.height / 2);
  /* keep the dish names under the dishes, whatever the screen shape */
  const vw = Math.max(r.width, r.height * asp), vh = vw / asp;
  [...$("#trio").children].forEach((e, i) => { const half = e.offsetWidth / 2 + 8; e.style.left = Math.max(half, Math.min(r.width - half, (r.width - vw) / 2 + xs[i] * vw)) + "px"; e.style.top = Math.min((port ? (r.height - vh) / 2 + r.height * .09 : r.height - vh) + foot * vh, r.height - e.offsetHeight - 14) + "px"; });
  film.redraw(); film.draw(at0.f);
};
size(); addEventListener("resize", size); document.fonts?.ready.then(size);
let intro, onFilm = false;
const show = () => { const want = at0.f > .01 && film.draw(at0.f, at0.r); if (want !== onFilm && want != null) { onFilm = want; cv.style.opacity = want ? 1 : 0; } };
/* loader: fills with the first frames of the film, never holds the page for long */
const load = $("#load"), t0 = performance.now(); let entered = false;
const enter = () => { if (entered) return; entered = true; load.style.setProperty("--p", 100); gsap.timeline({ delay: Math.max(.15, .9 - (performance.now() - t0) / 1000) }).to("#load div,#load p", { y: -26, opacity: 0, duration: .35, ease: "power2.in", stagger: .04 }).add(() => intro.play(), "-=.05").to(load, { clipPath: "inset(0% 0% 100% 0%)", duration: .8, ease: "expo.inOut", onComplete: () => load.remove() }, "<"); };
film.start(p => load.style.setProperty("--p", p * 100), enter).then(show); setTimeout(enter, 3200);
film.on(() => { if (heroOn) show(); });

/* embers over the film */
const sparks = Array.from({ length: phone ? 22 : 40 }, () => ({ l: Math.random(), x: Math.random(), k: Math.random() }));
let pt = 0, clean = true;
gsap.ticker.add((t, dt) => {
  if (!heroOn || (pt += Math.min(dt, 50) / 1000) < .03) return; const s = pt; pt = 0; if (!onFilm) { if (!clean) { fx.clearRect(0, 0, W, H); clean = true; } return; } clean = false; fx.clearRect(0, 0, W, H);
  fx.fillStyle = "#ff9a3d"; for (const p of sparks) { p.l += s * (.09 + p.k * .17); if (p.l > 1) { p.l = 0; p.x = Math.random(); } const x = W * p.x + Math.sin(t * (1 + p.k) + p.k * 40) * 18, y = H * (1.02 - p.l * 1.05), r = .7 + p.k * 1.5; fx.globalAlpha = (1 - p.l) * (.55 + .45 * Math.sin(t * 9 + p.k * 50)); fx.fillRect(x, y, r, r * 1.6); }
  fx.globalAlpha = 1;
});
ScrollTrigger.create({ trigger: ".hero", start: "top bottom", end: "bottom top", onToggle: s => heroOn = s.isActive });

/* entrance, played when the loader lifts: the word lands, the wrap drops in, sauce whips round it */
document.querySelectorAll("#word span").forEach(e => { e.innerHTML = [...e.textContent].map(l => `<b>${l}</b>`).join(""); e.setAttribute("aria-hidden", "true"); }); $("#word").setAttribute("aria-label", "Turkish Shawarma");
intro = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } }).from("#word b", { yPercent: 115, duration: 1, stagger: .035 }, 0).from("#herospot", { y: () => -innerHeight * .9, duration: 1.15, ease: "power3.out" }, .1)
  .from(".rg", { clipPath: "inset(0% 100% 0% 0%)", duration: 1.15, ease: "power2.inOut", clearProps: "clipPath" }, .35).from("#far img,#near img", { scale: 0, duration: .8, stagger: .04 }, .6).from(".say,.dipper", { y: 30, opacity: 0, duration: .8, stagger: .1 }, .8);

/* flight: the camera dives through the sauce ring, down the golden tunnel, out to three dishes */
const ft = gsap.timeline({ scrollTrigger: { trigger: ".hero", start: "top top", end: "bottom bottom", scrub: .5 }, defaults: { ease: "none" } });
ft.to("#herocopy", { autoAlpha: 0, y: 40, duration: .04 }, 0).to("#word", { scale: 1.35, duration: .15, ease: "power1.in" }, 0).to("#orbit,#orbitf", { scale: 1.75, rotate: -14, duration: .15, ease: "power2.in" }, 0).to("#herospot", { scale: 1.6, duration: .15, ease: "power2.in" }, 0).to("#far", { scale: 1.7, duration: .15, ease: "power2.in" }, 0).to("#near", { scale: 1.9, duration: .15, ease: "power2.in" }, 0)
  .to(at0, { r: 0, duration: .115 }, .03).to(at0, { f: N - 1, duration: .77, onUpdate: show }, .03);
[[".c1", .15, .23, -40], [".c2", .22, .30, 40], [".c3", .29, .37, -40]].forEach(([e, i, o, x]) => ft.fromTo(e, { autoAlpha: 0, x }, { autoAlpha: 1, x: 0, duration: .03, ease: "power2.out" }, i).to(e, { autoAlpha: 0, duration: .03 }, o));
ft.fromTo("#pick", { autoAlpha: 0 }, { autoAlpha: 1, duration: .03 }, .77).from(".pick h2", { yPercent: 40, duration: .05, ease: "power2.out" }, .77).from("#trio>div", { y: 36, opacity: 0, stagger: .015, duration: .05, ease: "power2.out" }, .79).to({}, { duration: .1 }, .90);

gsap.to("#prog", { scaleX: 1, ease: "none", scrollTrigger: { start: 0, end: "max", scrub: .3 } });
/* the sauce runs longer the further you scroll past it */
gsap.utils.toArray(".drip").forEach(d => gsap.fromTo(d, { scaleY: .12 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: d, start: "top 96%", end: "top 12%", scrub: .5 } }));

/* ---------- the turning spit in Our story */
const box = $("#spit"), spit = sequence($("#spitc"), "seq/spit", 60, true, 2); let ang = 0, vel = 0, drag = null, spinOn = false, got = false;
ScrollTrigger.create({ trigger: ".stage", start: "top 200%", once: true, onEnter: () => spit.start().then(() => { got = true; box.firstElementChild.style.visibility = "hidden"; }) });
ScrollTrigger.create({ trigger: ".stage", start: "top bottom", end: "bottom top", onToggle: s => spinOn = s.isActive });
box.addEventListener("pointerdown", e => { drag = e.clientX; box.setPointerCapture(e.pointerId); gsap.to("#hint", { opacity: 0 }); });
box.addEventListener("pointermove", e => { if (drag == null) return; vel = (e.clientX - drag) * .09; ang += vel; drag = e.clientX; });
for (const k of ["pointerup", "pointercancel"]) box.addEventListener(k, () => drag = null);
gsap.ticker.add((t, dt) => { if (!spinOn || !got) return; if (drag == null) { vel *= .94; ang += vel + Math.min(dt, 50) / 1000 * 3.6 + (window.lenis ? window.lenis.velocity : 0) * .012; } spit.draw(ang); });

/* ---------- signature: one wrap builds itself */
const li = gsap.utils.toArray("#steps li"), at = [.03, .19, .35, .50, .65];
const tl = gsap.timeline({ scrollTrigger: { trigger: ".sig", start: "top top", end: "bottom bottom", scrub: .5 }, defaults: { ease: "none" } });
tl.fromTo(".glow", { scale: .8, opacity: .55 }, { scale: 1.15, opacity: 1, duration: .84 }, 0);
li.forEach((e, i) => { const s = i % 2 ? 1 : -1; tl.fromTo(e, { autoAlpha: 0, x: port ? 0 : 60 * s, y: port ? 30 : 0 }, { autoAlpha: 1, x: 0, y: 0, duration: .035, ease: "power2.out" }, at[i]).to(e, { autoAlpha: 0, duration: .025 }, at[i] + .125); });
if (!port) tl.to(".buildbox", { x: () => innerWidth * .19, duration: .1, ease: "power2.inOut" }, .77).to(".glow", { x: () => innerWidth * .19, duration: .1 }, .77);
if (port) tl.to(".buildbox", { scale: innerHeight < 780 ? .72 : .84, yPercent: innerHeight < 780 ? -14 : -9, duration: .08, ease: "power2.inOut" }, .77);
tl.fromTo("#sigend", { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .05, ease: "power2.out" }, .84).to({}, { duration: .11 }, .89);

/* ---------- lower sections: images open like a shutter, one parallax */
const shut = (q, from) => gsap.utils.toArray(q).forEach(e => gsap.fromTo(e, { clipPath: from }, { clipPath: "inset(0% 0% 0% 0% round 28px)", duration: 1.2, ease: "expo.out", scrollTrigger: { trigger: e, start: "top 82%", once: true } }));
shut(".why figure", "inset(0% 100% 0% 0% round 28px)"); shut(".map", "inset(100% 0% 0% 0% round 28px)");
if (!phone) gsap.fromTo(".about>img", { yPercent: -4 }, { yPercent: 4, ease: "none", scrollTrigger: { trigger: ".about", scrub: true } });
gsap.from(".pin", { y: -120, opacity: 0, duration: .7, ease: "power3.in", scrollTrigger: { trigger: ".map", start: "top 55%", once: true } });
gsap.from(".strip button", { x: 260, duration: 1.3, ease: "expo.out", stagger: .05, scrollTrigger: { trigger: ".strip", start: "top 85%", once: true } });
gsap.utils.toArray(".deal").slice(0, -1).forEach(d => gsap.to(d, { scale: .94, ease: "none", scrollTrigger: { trigger: d.nextElementSibling, start: "top bottom", end: "top 110px", scrub: true } }));
/* fresh dishes sweep in when a category is chosen */
document.addEventListener("menu:drawn", () => { gsap.from(".dish", { opacity: 0, scale: .94, duration: .5, stagger: .04, ease: "power3.out" }); ScrollTrigger.refresh(); });
addEventListener("load", () => ScrollTrigger.refresh()); document.fonts?.ready.then(() => ScrollTrigger.refresh());
})();
