/* The live 3D shawarma. One real model travels down the page with the visitor:
   it lands on every element marked data-spot, comes apart and builds itself again.
   Between those places it waits, small, in the corner. */
import * as T from "../lib/three.slim.js";
const $ = q => document.querySelector(q), root = document.documentElement;
const phone = matchMedia("(max-width:760px),(max-aspect-ratio:12/10)").matches;
const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), mix = (a, b, t) => a + (b - a) * t, ease = t => t * t * (3 - 2 * t), out = t => 1 - (1 - t) ** 4;
/* when each ingredient lands, on a 0 to 1 build */
const LAND = { strip: [.02, .36], leaf: [.12, .42], tomato: [.32, .58], pickle: [.36, .62], onion: [.46, .70], pars: [.54, .80], sauce: [.64, .88], paper: [.86, 1] };
const LIFT = { strip: 1.1, leaf: 2.1, tomato: 2.9, pickle: 2.9, onion: 3.6, pars: 4.1 }, WIDE = { strip: 1.9, leaf: 1.8, tomato: 1.6, pickle: 1.8, onion: 1.9, pars: 2.2 };

async function start() {
  const cv = document.createElement("canvas"); cv.id = "live3d"; cv.setAttribute("aria-hidden", "true");
  let R; try { R = new T.WebGLRenderer({ canvas: cv, alpha: true, antialias: true, powerPreference: "high-performance" }); } catch { return; }
  document.body.append(cv);
  R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12; let dpr = Math.min(devicePixelRatio || 1, 1.5);
  const S = new T.Scene(), cam = new T.PerspectiveCamera(24, 1, 10, 9000);

  /* studio: soft warm key, two ember rims, dark room, baked into reflections */
  const studio = new T.Scene(), panel = (x, y, z, w, h, c, i) => { const m = new T.Mesh(new T.BoxGeometry(w, h, .1), new T.MeshBasicMaterial({ color: new T.Color(c).multiplyScalar(i) })); m.position.set(x, y, z); m.lookAt(0, 0, 0); studio.add(m); };
  studio.background = new T.Color("#170a04"); panel(-5, 6, 6, 6, 6, "#ffe3c0", 7); panel(8, 1, -2, 2, 9, "#ff5a18", 16); panel(-8, 1, -4, 2, 8, "#ff8a30", 10); panel(0, 9, -3, 7, 4, "#ffc58a", 5); panel(3, -4, 7, 9, 2, "#ff9c58", 1.4);
  const pm = new T.PMREMGenerator(R); S.environment = pm.fromScene(studio, .035).texture; S.environmentIntensity = 1.05;
  const key = new T.DirectionalLight("#ffe2c0", 1.6); key.position.set(-3, 5, 6); S.add(key);
  const hand = new T.PointLight("#ff9a4a", 0, 0, 0); S.add(hand);

  /* unpack the model */
  const [buf, tex] = await Promise.all([fetch("img/shawarma.bin").then(r => { if (!r.ok) throw r; return r.arrayBuffer(); }), new T.TextureLoader().loadAsync("img/paper.webp")]);
  tex.wrapS = tex.wrapT = T.RepeatWrapping; tex.colorSpace = T.SRGBColorSpace; tex.anisotropy = 8;
  const hl = new DataView(buf).getUint32(0, true), H = JSON.parse(new TextDecoder().decode(new Uint8Array(buf, 4, hl))), base = 4 + hl;
  /* fine surface grain, computed in the shader so the file stays small */
  const grain = (m, f, k) => { m.onBeforeCompile = s => { s.vertexShader = s.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vG;").replace("#include <begin_vertex>", "#include <begin_vertex>\nvG=position;"); s.fragmentShader = s.fragmentShader.replace("#include <common>", `#include <common>\nvarying vec3 vG;float h3(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}float n3(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>\n{vec3 g=vG*${f.toFixed(1)};normal=normalize(normal+${k.toFixed(2)}*(vec3(n3(g),n3(g+7.3),n3(g+13.7))-.5)+${(k * .6).toFixed(2)}*(vec3(n3(g*2.7),n3(g*2.7+5.),n3(g*2.7+9.))-.5));}`).replace("#include <color_fragment>", `#include <color_fragment>\ndiffuseColor.rgb*=.78+.44*n3(vG*${(f * 1.6).toFixed(1)});`); }; return m; };
  const P = o => new T.MeshPhysicalMaterial({ side: T.DoubleSide, vertexColors: true, ...o });
  const mats = {
    meat: grain(P({ roughness: .42, clearcoat: .55, clearcoatRoughness: .3 }), 9, .75), leaf: P({ roughness: .36, clearcoat: .2, emissive: "#0c1a02", emissiveIntensity: .5 }), juicy: P({ roughness: .18, clearcoat: .9, clearcoatRoughness: .12 }),
    bread: grain(new T.MeshStandardMaterial({ side: T.DoubleSide, vertexColors: true, roughness: .68 }), 6, .5), paper: new T.MeshStandardMaterial({ side: T.DoubleSide, map: tex, roughness: .42 }), core: new T.MeshStandardMaterial({ color: "#2a0d04", roughness: .8 }),
    sauce: new T.MeshPhysicalMaterial({ color: "#f0dfc0", roughness: .16, clearcoat: 1, clearcoatRoughness: .1 })
  };
  const geos = H.meshes.map(m => {
    const [nu, nv] = m.n, n = nu * nv, q = new Uint16Array(buf, base + m.p, n * 3), p = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) p[i] = q[i] / 65535 * m.ex[i % 3] + m.lo[i % 3];
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(p, 3));
    if (m.c != null) { const c = new Uint8Array(buf, base + m.c, n * 3), f = new Float32Array(n * 3); for (let i = 0; i < n * 3; i++) f[i] = (c[i] / 255) ** 2; g.setAttribute("color", new T.BufferAttribute(f, 3)); }
    if (m.u != null) g.setAttribute("uv", new T.BufferAttribute(new Float32Array(buf, base + m.u, n * 2), 2));
    const ix = new Uint16Array((nu - 1) * (nv - 1) * 6); let k = 0; for (let a = 0; a < nu - 1; a++) for (let b = 0; b < nv - 1; b++) { const i = a * nv + b, j = i + nv; ix.set([i, j, j + 1, i, j + 1, i + 1], k); k += 6; }
    g.setIndex(new T.BufferAttribute(ix, 1)); g.computeVertexNormals(); return g;
  });
  const body = new T.Group(), tilt = new T.Group(), place = new T.Group(); body.rotation.x = -Math.PI / 2; body.position.y = -1.72; tilt.add(body); place.add(tilt); S.add(place);
  let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + (b - a) * rnd();
  const sets = new Map(), sauces = []; let paper, core;
  for (const it of H.inst) {
    if (it.k === "sauce") { const pts = it.p.map(p => new T.Vector3(p[0], p[1], p[2])), g = new T.TubeGeometry(new T.CatmullRomCurve3(pts), 90, it.r * 1.05, 8), m = new T.Mesh(g, mats.sauce); m.userData.n = g.index.count; body.add(m); sauces.push(m); continue; }
    const m = H.meshes[it.i], M = new T.Matrix4(); M.set(it.x[0], it.x[3], it.x[6], it.x[9], it.x[1], it.x[4], it.x[7], it.x[10], it.x[2], it.x[5], it.x[8], it.x[11], 0, 0, 0, 1);
    if (!LIFT[m.k]) { const o = new T.Mesh(geos[it.i], m.m === "paper" ? mats.paper : m.m === "bread" ? mats.bread : mats.core); o.applyMatrix4(M); body.add(o); if (m.m === "paper") paper = o; else if (m.m === "core") core = o; continue; }
    if (!sets.has(it.i)) sets.set(it.i, { k: m.k, list: [] });
    const p = new T.Vector3(), q = new T.Quaternion(), s = new T.Vector3(); M.decompose(p, q, s);
    const an = Math.atan2(p.y, p.x) + rr(-.6, .6), rad = Math.max(Math.hypot(p.x, p.y), .25) * WIDE[m.k] * rr(1, 1.8), [a, b] = LAND[m.k];
    sets.get(it.i).list.push({ p, q, s, e: new T.Vector3(Math.cos(an) * rad, Math.sin(an) * rad, p.z * .35 + 1.9 + LIFT[m.k] * .8 + rr(-.4, .4)), r: new T.Quaternion().setFromEuler(new T.Euler(rr(-2.4, 2.4), rr(-2.4, 2.4), rr(-2.4, 2.4))).multiply(q), a: a + rr(-.04, .04), b: b + rr(-.03, .03), w: rnd() * 9 });
  }
  const parts = [...sets].map(([i, v]) => { const mm = H.meshes[i].m, o = new T.InstancedMesh(geos[i], mats[mm] || mats.juicy, v.list.length); o.instanceMatrix.setUsage(T.DynamicDrawUsage); o.frustumCulled = false; body.add(o); return { ...v, o }; });

  /* pull[kind]: hold one ingredient outside the finished wrap */
  const pull = {}, want = {}; Object.keys(LIFT).concat("sauce", "paper").forEach(k => pull[k] = want[k] = 0);
  const p1 = new T.Vector3(), q1 = new T.Quaternion(), M1 = new T.Matrix4(); let lastB = -1, lastP = "";
  function pose(B, t) {
    const sig = Object.values(pull).map(v => v.toFixed(3)).join(); if (B === lastB && B === 1 && sig === lastP && !/0\.[0-9]*[1-9]/.test(sig)) return; lastB = B; lastP = sig;
    for (const { k, list, o } of parts) {
      list.forEach((d, i) => { let u = ease(clamp((B - d.a) / (d.b - d.a))); u = Math.min(u, 1 - pull[k] * .62); const f = 1 - u; p1.lerpVectors(d.e, d.p, u); p1.z += .5 * Math.sin(Math.PI * u) + f * .05 * Math.sin(t * 1.6 + d.w); q1.slerpQuaternions(d.r, d.q, u); o.setMatrixAt(i, M1.compose(p1, q1, d.s)); });
      o.instanceMatrix.needsUpdate = true;
    }
    const s = clamp((B - LAND.sauce[0]) / (LAND.sauce[1] - LAND.sauce[0])), pour = s * (1 - pull.sauce);
    sauces.forEach((m, i) => { const n = Math.floor(m.userData.n * clamp(pour * sauces.length * .6 - i * .4) / 48) * 48; m.geometry.setDrawRange(0, n); m.visible = n > 0; });
    const c = ease(clamp((B - .05) / .3)) * (1 - pull.strip * .9); if (core) { core.visible = c > .02; core.scale.setScalar(Math.max(.01, c)); core.position.z = (1 - c) * .4; }
    const w = out(clamp((B - LAND.paper[0]) / .14)) * (1 - pull.paper); paper.visible = w > .01; paper.position.z = -(1 - w) * 2.4;
  }

  /* places on the page */
  const spots = [...document.querySelectorAll("[data-spot]")].map(el => ({ el, id: el.dataset.spot })), dock = { id: "dock" };
  let W, Hh, cur = null, from = null, fly = 1, build = 1, job = null, spin = 0, yaw = 0, mx = 0, my = 0, tx = 0, ty = 0, now = { x: 0, y: 0, s: 1 };
  const fit = () => { W = innerWidth; Hh = innerHeight; R.setPixelRatio(dpr); R.setSize(W, Hh, false); cam.aspect = W / Hh; cam.position.z = Hh / 2 / Math.tan(12 * Math.PI / 180); cam.updateProjectionMatrix(); }; fit(); addEventListener("resize", fit);
  addEventListener("pointermove", e => { mx = e.clientX; my = e.clientY; hand.intensity = 1.5; }, { passive: true }); mx = W / 2; my = Hh / 2;
  const rebuild = (d = 0) => { job = { t: -d, b: build }; }; window.rebuildShawarma = rebuild;
  document.addEventListener("shawarma:add", () => { if (cur?.id !== "sig") { rebuild(); spin += 7; } });
  document.querySelector("#faqlist")?.addEventListener("click", e => { if (e.target.closest("summary") && cur?.id === "faq") rebuild(); });
  addEventListener("click", e => { if (cur?.id !== "sig" && !e.target.closest("a,button,input,textarea,label,dialog,summary") && Math.hypot(e.clientX - now.x, e.clientY - now.y) < now.s * 1.9) rebuild(); });
  let aside = 0, dodge = 0, look = 0;
  const hero = $(".hero"), sigs = $(".sig");
  const rectOf = s => { if (s === dock) { const h = phone ? 96 : 150, bar = phone && !$("#mobar").hidden ? 66 : 0; return { x: W - h * .36 - (phone ? 6 : 16) - aside, y: Hh - h * .56 - 12 - bar, s: h / 4.3 }; } const r = s.el.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height * (s.id === "sig" && !phone ? .535 : .5), s: Math.min(r.height, r.width * 1.9) / (s.id === "sig" ? (phone ? 5 : 6.7) : 4.5), top: r.top, h: r.height }; };
  const choose = () => { const sr = sigs.getBoundingClientRect(); if (hero.getBoundingClientRect().bottom > Hh * .35) return null; if (sr.bottom > Hh * .45) return spots.find(s => s.id === "sig"); let best = dock, bd = .46; for (const s of spots) { if (s.id === "sig" || !s.el.offsetParent) continue; const r = rectOf(s), d = Math.abs(r.y - Hh * .5) / Hh - (s === cur ? .07 : 0); if (d < bd) { bd = d; best = s; } } return best; };

  let last = performance.now(), slow = 0, shown = false;
  function frame(ts) {
    requestAnimationFrame(frame); const dt = Math.min((ts - last) / 1000, .06), t = ts / 1000; if (ts - last > 45) slow++; else slow = Math.max(0, slow - .2); last = ts;
    if (slow > 40 && dpr > .75) { dpr = Math.max(.75, dpr * .75); slow = 0; fit(); }
    const next = choose(); if (!next) { if (shown) { R.clear(); shown = false; } cv.style.opacity = 0; cur = null; return; }
    if (next !== cur) { const first = !cur; from = first ? null : { ...now }; cur = next; fly = first ? 1 : 0; if (cur.id !== "sig") rebuild(cur === dock ? .1 : .25); if (!first) spin += 5; }
    cv.style.opacity = 1; shown = true;
    /* the small one steps aside when a button is underneath it */
    if (cur === dock) { if ((look += dt) > .2) { look = 0; const h = phone ? 96 : 150, box = { l: W - h * .8 - 16, r: W, t: Hh - h * 1.2, b: Hh }; dodge = [...document.querySelectorAll(".add,.deal .btn,.arrows button,.about .btn")].some(b => { const r = b.getBoundingClientRect(); return r.right > box.l && r.left < box.r && r.bottom > box.t && r.top < box.b; }) ? (phone ? W * .5 - 44 : 130) : 0; } aside += (dodge - aside) * Math.min(1, dt * 6); } const to = rectOf(cur); fly = Math.min(1, fly + dt / .95); const f = ease(fly);
    if (from && fly < 1) { now = { x: mix(from.x, to.x, f), y: mix(from.y, to.y, f) - Math.sin(Math.PI * f) * Hh * .09, s: mix(from.s, to.s, f) }; } else now = to;
    /* build: scroll drives the signature scene, time drives the others */
    if (cur.id === "sig") { const r = sigs.getBoundingClientRect(); build = clamp(clamp(-r.top / (r.height - Hh)) / .84); job = null; }
    else if (job) { job.t += dt; if (job.t >= 0) { build = job.t < .5 ? mix(job.b, 0, ease(job.t / .5)) : clamp((job.t - .5) / 2.5); if (job.t > 3) { build = 1; job = null; } } }
    else if (build < 1) build = Math.min(1, build + dt * .5);
    /* why section: each reason pulls out the ingredient it talks about */
    for (const k in want) want[k] = 0; if (cur.id === "why") { const L = [...document.querySelectorAll(".why dl>div")], hov = L.findIndex(d => d.matches(":hover")), mid = L.map(d => { const r = d.getBoundingClientRect(); return Math.abs(r.top + r.height / 2 - Hh * .5); }), i = hov >= 0 ? hov : mid.indexOf(Math.min(...mid)); if (i === 0) want.strip = .8; if (i === 1) want.sauce = 1; if (i === 2) for (const k of ["leaf", "tomato", "pickle", "onion", "pars"]) want[k] = 1; if (i < 3) want.paper = 1; }
    for (const k in pull) { pull[k] += (want[k] - pull[k]) * Math.min(1, dt * 4.5); if (Math.abs(pull[k]) < .001) pull[k] = 0; }
    pose(build, t);
    const open = Math.max(1 - build, pull.strip * .5, pull.leaf * .6), k = now.s * mix(1, cur === dock ? .72 : .66, ease(clamp(open * 1.25)));
    place.position.set(now.x - W / 2, Hh / 2 - now.y - now.s * open * (cur === dock ? .5 : .95), 0); place.scale.setScalar(k);
    /* cursor turns it, scroll spins it */
    tx += ((mx - now.x) / W - tx) * Math.min(1, dt * 5); ty += ((my - now.y) / Hh - ty) * Math.min(1, dt * 5);
    const v = window.lenis ? window.lenis.velocity : 0; spin += v * .0022; spin *= Math.exp(-dt * 1.5); yaw += spin * dt * 1.4; if (Math.abs(spin) < .35) yaw += (Math.round(yaw / 6.2832) * 6.2832 - yaw) * dt * 1.6;
    tilt.rotation.y = yaw + tx * 1.7 + Math.sin(t * .7) * .24 + (cur.id === "sig" ? (1 - build) * -.7 : 0) - .15; tilt.rotation.x = .16 + ty * .55; tilt.rotation.z = -.09 + Math.sin(t * .9) * .03 - tx * .12; tilt.position.y = Math.sin(t * 1.3) * .05;
    hand.position.set(mx - W / 2, Hh / 2 - my, now.s * 3.2);
    R.render(S, cam);
  }
  pose(0, 0); R.compile(S, cam); root.classList.add("gl"); requestAnimationFrame(frame);
}
if (!matchMedia("(prefers-reduced-motion:reduce)").matches && window.gsap) start().catch(() => { $("#live3d")?.remove(); root.classList.remove("gl"); });
