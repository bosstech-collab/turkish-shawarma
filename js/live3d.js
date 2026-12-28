/* The travelling shawarma. The real 3D model was filmed from 90 angles and while it comes
   together, so the browser only shows finished pictures. That keeps scrolling smooth on
   any laptop or phone. It lands on every element marked data-spot, comes apart and builds
   itself again. Between those places it waits, small, in the corner. */
(() => {
if (matchMedia("(prefers-reduced-motion:reduce)").matches || !window.gsap || !window.createImageBitmap) return;
const $ = q => document.querySelector(q), root = document.documentElement;
const phone = matchMedia("(max-width:760px),(max-aspect-ratio:12/10)").matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t);
const V = 1, TURNS = 90, BUILDS = 56;
/* both films share one camera; the turning one is a closer crop: x, y, width, height of the full picture */
const FULL = [0, 0, 1, 1], CROP = [.32, .32, 519 / 1440, 1044 / 1800];

/* a film: files stay compressed, a small copy of every picture is kept ready,
   and full size pictures are unpacked only around the one on show */
function reel(name, n, w, h, loop) {
  const blob = Array(n), low = Array(n), hi = new Map(), busy = new Set(), sw = Math.round(w * (phone ? .3 : .4)), sh = Math.round(h * (phone ? .3 : .4)); let left = n;
  const gap = (a, b) => { const d = Math.abs(a - b); return loop ? Math.min(d, n - d) : d; };
  return {
    w, h, sw, sh, get ready() { return left < n * .7; },
    async load() {
      const order = []; for (const s of [6, 3, 1]) for (let i = 0; i < n; i += s) if (!order.includes(i)) order.push(i); let at = 0;
      const one = async () => { while (at < order.length) { const i = order[at++]; try { const r = await fetch(`seq/${name}${String(i).padStart(3, "0")}.webp?v=${V}`); if (r.ok) { blob[i] = await r.blob(); low[i] = await createImageBitmap(blob[i], { resizeWidth: sw, resizeHeight: sh, resizeQuality: "high" }); } } catch {} left--; } };
      await Promise.all([one(), one()]);
    },
    get(i, big, dir) {
      if (big) {
        for (const [k, b] of hi) if (gap(k, i) > 9) { b.close(); hi.delete(k); }
        for (let d = 0; d < 6 && busy.size < 3; d++) { let k = i + d * (dir < 0 ? -1 : 1); if (loop) k = (k + n) % n; if (k < 0 || k >= n || !blob[k] || hi.has(k) || busy.has(k)) continue; busy.add(k); createImageBitmap(blob[k]).then(b => hi.set(k, b)).catch(() => {}).then(() => busy.delete(k)); }
        if (hi.has(i)) return hi.get(i);
      } else if (hi.size) { for (const b of hi.values()) b.close(); hi.clear(); }
      if (low[i]) return low[i]; for (let d = 1; d < 7; d++) { const a = low[loop ? (i + d) % n : Math.min(n - 1, i + d)], b = low[loop ? (i - d + n) % n : Math.max(0, i - d)]; if (a || b) return a || b; } return null;
    }
  };
}
const turn = reel("t", TURNS, 519, 1044, true), make = reel("b", BUILDS, 960, 1200, false);

function start() {
  const cv = document.createElement("canvas"); cv.id = "live3d"; cv.setAttribute("aria-hidden", "true"); const c = cv.getContext("2d"); document.body.append(cv); root.classList.add("gl"); window.ScrollTrigger?.refresh();
  const dpr = Math.min(devicePixelRatio || 1, 2);
  const spots = [...document.querySelectorAll("[data-spot]")].map(el => ({ el, id: el.dataset.spot })), dock = { id: "dock" };
  let W, Hh, cur = null, build = 1, seen = 1, job = null, a = 0, spin = 0, mx = 0, tx = 0, now = { x: 0, y: 0, s: 1 }, hold = null;
  const fit = () => { W = innerWidth; Hh = innerHeight; }; fit(); addEventListener("resize", fit); mx = W / 2;
  addEventListener("pointermove", e => { mx = e.clientX; }, { passive: true });
  const rebuild = (d = 0) => { job = { t: -d, b: build }; }; window.rebuildShawarma = rebuild;
  document.addEventListener("shawarma:add", () => { if (cur?.id !== "sig") rebuild(); });
  $("#faqlist")?.addEventListener("click", e => { if (e.target.closest("summary") && cur?.id === "faq") rebuild(); });
  addEventListener("click", e => { if (cur?.id !== "sig" && !e.target.closest("a,button,input,textarea,label,dialog,summary") && Math.hypot(e.clientX - now.x, e.clientY - now.y) < now.s * 1.9) rebuild(); });
  const off = { x: 0, y: 0, s: 0 }, vel = { x: 0, y: 0, s: 0 }; let aside = 0, dodge = 0, look = 0, tick = 0;
  const hero = $(".hero"), heroIn = $(".hero-in"), hspot = spots.find(s => s.id === "hero"), sigs = $(".sig"), buttons = ".add,.deal .btn,.arrows button,.about .btn";
  const rectOf = s => { if (s === dock) { const h = phone ? 96 : 150, bar = phone && !$("#mobar").hidden ? 66 : 0; return { x: W - h * .36 - (phone ? 6 : 16) - aside, y: Hh - h * .56 - 12 - bar, s: h / 4.3 }; } const r = s.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * (s.id === "sig" && !phone ? .535 : .5), s: Math.min(r.height, r.width * 1.9) / (s.id === "sig" ? (phone ? 5 : 6) : 4.5) }; };
  const choose = () => { const sr = sigs.getBoundingClientRect(); if (scrollY < Hh * .62) return hspot; if (hero.getBoundingClientRect().bottom > Hh * .35) return null; if (sr.bottom > Hh * .45) return spots.find(s => s.id === "sig"); let best = dock, bd = .46; for (const s of spots) { if (s.id === "sig" || s.id === "hero" || !s.el.offsetParent) continue; const r = rectOf(s), d = Math.abs(r.y - Hh * .5) / Hh - (s === cur ? .07 : 0); if (d < bd) { bd = d; best = s; } } return best; };

  let last = performance.now(), next = null, drawn = "";
  function frame(ts) {
    requestAnimationFrame(frame); if (document.hidden) { last = ts; return; }
    const dt = Math.min((ts - last) / 1000, .06), t = ts / 1000; last = ts;
    if (tick++ % 4 === 0) next = choose(); if (!next) { if (cur) cv.style.opacity = 0; cur = null; return; }
    if (next !== cur) { const first = !cur; cur = next; (cur === hspot ? heroIn : document.body).append(cv); if (first) { off.x = off.y = off.s = vel.x = vel.y = vel.s = 0; } else { const g = rectOf(cur); off.x = now.x - g.x; off.y = now.y - g.y; off.s = now.s - g.s; spin += 60; } if (cur !== dock && cur.id !== "sig" && cur.id !== "hero") rebuild(.45); cv.style.opacity = 1; }
    /* the small one steps aside when a button is underneath it */
    if (cur === dock) { if ((look += dt) > .25) { look = 0; const h = phone ? 96 : 150, l = W - h * .8 - 16, tp = Hh - h * 1.2; dodge = [...document.querySelectorAll(buttons)].some(b => { const r = b.getBoundingClientRect(); return r.right > l && r.left < W && r.bottom > tp && r.top < Hh; }) ? (phone ? W * .5 - 44 : 130) : 0; } aside += (dodge - aside) * Math.min(1, dt * 6); } const to = rectOf(cur);
    /* a critically damped spring closes the gap, so a new destination never makes it jump or restart */
    for (const k of ["x", "y", "s"]) { const h = dt / 3; for (let i = 0; i < 3; i++) { vel[k] += (-30 * off[k] - 10.95 * vel[k]) * h; off[k] += vel[k] * h; } }
    now = { x: to.x + off.x, y: to.y + off.y, s: Math.max(4, to.s + off.s) };
    /* build: scroll drives the signature scene, time drives the others */
    if (cur.id === "sig") { const r = sigs.getBoundingClientRect(); build = clamp(clamp(-r.top / (r.height - Hh)) / .84); job = null; }
    else if (job) { job.t += dt; if (job.t >= 0) { build = job.t < .5 ? mix(job.b, 0, ease(job.t / .5)) : clamp((job.t - .5) / 2.4); if (job.t > 2.9) { build = 1; job = null; } } }
    else {
      /* why section: each reason opens the wrap at the ingredient it talks about */
      if (cur.id !== "why") hold = null; else if (tick % 8 === 0) { const L = [...document.querySelectorAll(".why dl>div")], hov = L.findIndex(d => d.matches(":hover")), mid = L.map(d => { const r = d.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - Hh * .5); }), i = hov >= 0 ? hov : mid.indexOf(Math.min(...mid)); hold = [.16, .74, .45, null][i] ?? null; }
      const goal = hold ?? 1; build += clamp(goal - build, -dt * .8, dt * .8);
    }
    /* it turns all the time, faster with the scroll, and leans to the cursor */
    const v = window.lenis ? window.lenis.velocity : 0; spin = (spin + v * .5) * Math.exp(-dt * 2.2); spin = clamp(spin, -170, 170); tx += ((mx - now.x) / W - tx) * Math.min(1, dt * 4);
    let whole = seen >= .999;
    if (build < .999 && whole && a > .5 && a < TURNS - .5) { const s = a > TURNS / 2 ? 1 : -1, step = Math.min(dt * 260, s > 0 ? TURNS - a : a); a = (a + s * step + TURNS) % TURNS; }
    else if (build >= .999 && whole) a = (a + dt * (15 + spin) + TURNS * 4) % TURNS;
    else { a = 0; const gapB = build - seen; seen = Math.abs(gapB) < .004 ? build : seen + gapB * Math.min(1, dt * 13); whole = seen >= .999; if (whole) seen = 1; }
    const F = whole ? turn : make, box = whole ? CROP : FULL, idx = whole ? Math.floor(a) % TURNS : Math.round(seen * (BUILDS - 1));
    /* size: the finished wrap fills its place, the open one steps back so everything fits */
    const open = ease(clamp((1 - seen) * 1.6)), P = now.s * mix(10.6, cur.id === "sig" ? 7 : 6.2, open), cy = mix(.65, .45, open), w = box[2] * P * .8, h = box[3] * P;
    const pic = F.get(idx, h * dpr > F.sh * 1.15, spin + 15); if (!pic) return; if (cur === hspot && !root.classList.contains("wrapon")) root.classList.add("wrapon");
    const key = (whole ? "t" : "b") + idx + pic.width + (whole ? turn : make).w;
    if (key !== drawn) { drawn = key; if (cv.width !== pic.width || cv.height !== pic.height) { cv.width = pic.width; cv.height = pic.height; } else c.clearRect(0, 0, cv.width, cv.height); c.drawImage(pic, 0, 0); }
    if (cv._f !== F) { cv._f = F; cv.style.width = F.w + "px"; cv.style.height = F.h + "px"; }
    const ang = -.09 - clamp(vel.x / 2600, -.45, .45) + Math.sin(t * .9) * .03 + tx * .16, bob = Math.sin(t * 1.3) * now.s * .06;
    /* rotate about the middle of the wrap */
    const k = h / F.h, px = (.5 - box[0]) / box[2] * F.w, py = (cy - box[1]) / box[3] * F.h;
    cv.style.transformOrigin = "0 0"; cv.style.transform = `translate3d(${now.x.toFixed(1)}px,${(now.y + bob).toFixed(1)}px,0) rotate(${ang.toFixed(4)}rad) scale(${k.toFixed(4)}) translate(${(-px).toFixed(1)}px,${(-py).toFixed(1)}px)`;
  }
  requestAnimationFrame(frame);
}
const go = () => { start(); turn.load().then(() => make.load()); };
document.readyState === "complete" ? go() : addEventListener("load", go);
})();
