/* The turning shawarma. The 3D model was filmed from 90 angles and while it comes together.
   Every place marked data-spot has its own small canvas that scrolls with the page, so nothing
   chases the scroll. Only places on screen are drawn, and only when the picture changes. */
(() => {
if (matchMedia("(prefers-reduced-motion:reduce)").matches || !window.createImageBitmap) return;
const root = document.documentElement, TURNS = 90, BUILDS = 56, V = 1, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
/* both films share one camera; the turning one is a closer crop: x, y, width, height of the full picture */
const FULL = [0, 0, 1, 1], CROP = [.32, .32, 519 / 1440, 1044 / 1800];
function reel(name, n, loop) {
  const blob = Array(n), hi = new Map(), busy = new Set(); let have = 0, started = false;
  const gap = (a, b) => { const d = Math.abs(a - b); return loop ? Math.min(d, n - d) : d; };
  return {
    get ready() { return have >= n * .98; },
    load(done) { if (started) return; started = true; let at = 0; const one = async () => { while (at < n) { const i = at++; try { const r = await fetch(`seq/${name}${String(i).padStart(3, "0")}.webp?v=${V}`); if (r.ok) { blob[i] = await r.blob(); have++; } } catch {} } }; Promise.all([one(), one(), one()]).then(done); },
    get(i, dir = 1) {
      for (const [k, b] of hi) if (gap(k, i) > 8) { b.close(); hi.delete(k); }
      for (let d = 0; d < 6 && busy.size < 2; d++) { let k = i + d * dir; if (loop) k = (k + n) % n; if (k < 0 || k >= n || !blob[k] || hi.has(k) || busy.has(k)) continue; busy.add(k); createImageBitmap(blob[k]).then(b => hi.set(k, b)).catch(() => {}).then(() => busy.delete(k)); }
      if (hi.has(i)) return hi.get(i); let best = null, bd = 4; for (const [k, b] of hi) { const g = gap(k, i); if (g < bd) { bd = g; best = b; } } return best;
    }
  };
}
const turn = reel("r", TURNS, true), make = reel("w", BUILDS, false), sig = document.querySelector(".sig");
const spots = [...document.querySelectorAll("[data-spot]")].map(el => { const cv = document.createElement("canvas"); cv.setAttribute("aria-hidden", "true"); el.append(cv); return { el, cv, c: cv.getContext("2d"), id: el.dataset.spot, seen: 1, build: 1, job: null, on: false, done: false, key: "" }; });
root.classList.add("gl"); window.ScrollTrigger?.refresh();
const dpr = Math.min(devicePixelRatio || 1, 1.5);
function fit(s) { const w = s.el.clientWidth, h = s.el.clientHeight; if (!w || !h) return; s.m = s.id === "sig" ? h * (w < h * .7 ? .6 : .75) : Math.min(h, w * 1.9); s.w = s.m * 1.12; s.h = s.m * 1.24; s.cv.width = Math.round(s.w * dpr); s.cv.height = Math.round(s.h * dpr); Object.assign(s.cv.style, { width: s.w + "px", height: s.h + "px", left: (w - s.w) / 2 + "px", top: (h - s.h) / 2 + (s.id === "sig" ? h * .035 : 0) + "px" }); s.key = ""; }
const ro = new ResizeObserver(es => es.forEach(e => fit(spots.find(s => s.el === e.target)))); spots.forEach(s => ro.observe(s.el));
const rebuild = s => { if (!make.ready || s.job || s.id === "sig" || spots.some(q => q.job)) return; s.job = { t: 0 }; };
const io = new IntersectionObserver(es => es.forEach(e => { const s = spots.find(q => q.el === e.target); s.on = e.isIntersecting; if (e.intersectionRatio > .7 && !s.done && s.id !== "hero") { s.done = true; rebuild(s); } wake(); }), { threshold: [0, .75] }); spots.forEach(s => io.observe(s.el));
const near = new IntersectionObserver(es => { if (es.some(e => e.isIntersecting)) { near.disconnect(); make.load(); } }, { rootMargin: "250% 0px" }); near.observe(sig);
window.rebuildShawarma = () => { make.load(); const s = spots.find(q => q.on && q.id !== "sig"); if (s) rebuild(s); };
document.addEventListener("shawarma:add", window.rebuildShawarma);

let a = 0, last = 0, run = false;
function wake() { if (!run && turn.ready) { run = true; last = performance.now(); requestAnimationFrame(frame); } }
function frame(ts) {
  const live = spots.filter(s => s.on && s.m); if (!live.length || document.hidden) { run = false; return; } requestAnimationFrame(frame);
  const dt = Math.min((ts - last) / 1000, .06); last = ts; let rush = false;
  for (const s of live) {
    if (s.id === "sig") { const r = sig.getBoundingClientRect(); s.build = clamp(clamp(-r.top / (r.height - innerHeight)) / .84); }
    else if (s.job) { s.job.t += dt; const t = s.job.t; s.build = t < .5 ? 1 - ease(t / .5) : clamp((t - .5) / 2.4); if (t > 2.9) { s.build = 1; s.job = null; } }
    if (s.build < .999 && s.seen >= .999 && a > .5) rush = true; else if (s.build < .999 || s.seen < .999) { const g = s.build - s.seen; s.seen = Math.abs(g) < .004 ? s.build : s.seen + g * Math.min(1, dt * 13); if (s.seen >= .998) { s.seen = 1; a = 0; } }
  }
  if (rush) { const up = a > TURNS / 2, st = dt * 260; a = up ? (a + st >= TURNS ? 0 : a + st) : Math.max(0, a - st); } else a = (a + dt * 14) % TURNS;
  for (const s of live) {
    const whole = s.seen >= .999, box = whole ? CROP : FULL, F = whole ? turn : make, i = whole ? Math.floor(a) % TURNS : Math.round(s.seen * (BUILDS - 1)), pic = F.get(i, whole || s.build >= s.seen ? 1 : -1); if (!pic) continue;
    const key = (whole ? "t" : "b") + i; if (key === s.key) continue; s.key = key; if (s.id === "hero") root.classList.add("wrapon");
    const open = ease(clamp((1 - s.seen) * 1.6)), P = s.m / 4.5 * mix(10.6, 6.3, open), cy = mix(.65, .5, open), c = s.c, k = dpr;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, s.cv.width, s.cv.height); c.setTransform(k, 0, 0, k, s.w / 2 * k, s.h / 2 * k); c.rotate(-.09); c.drawImage(pic, (box[0] - .5) * P * .8, (box[1] - cy) * P, box[2] * P * .8, box[3] * P);
  }
}
document.addEventListener("visibilitychange", wake); addEventListener("scroll", wake, { passive: true });
const go = () => turn.load(wake); document.readyState === "complete" ? go() : addEventListener("load", go);
})();
