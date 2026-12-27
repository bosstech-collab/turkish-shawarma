/* Pointer: a ribbon of golden sauce with sparks. On touch, a burst of embers where the finger lands. */
(() => {
if (matchMedia("(prefers-reduced-motion:reduce)").matches) return;
const fine = matchMedia("(hover:hover) and (pointer:fine)").matches, root = document.documentElement;
const cv = document.createElement("canvas"); cv.id = "curc"; cv.setAttribute("aria-hidden", "true"); document.body.append(cv); const c = cv.getContext("2d");
let W, H; const d = Math.min(devicePixelRatio || 1, 1.5), fit = () => { W = innerWidth; H = innerHeight; cv.width = W * d; cv.height = H * d; }; fit(); addEventListener("resize", fit);
const N = 20, tail = Array.from({ length: N }, () => ({ x: -99, y: -99 })), sparks = []; let x = -99, y = -99, on = false, run = false, idle = 0, ring;
const burst = (n, px, py, p = 1) => { for (let i = 0; i < n && sparks.length < 160; i++) { const a = Math.random() * 6.283, v = (40 + Math.random() * 190) * p; sparks.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 60 * p, l: 1, k: .8 + Math.random() * 1.6, r: 1 + Math.random() * 2.2 }); } wake(); };
if (fine) {
  root.classList.add("cur"); ring = document.createElement("div"); ring.id = "ring"; ring.setAttribute("aria-hidden", "true"); ring.innerHTML = "<b></b>"; document.body.append(ring);
  let lx = 0, ly = 0;
  addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!on) { on = true; lx = x; ly = y; tail.forEach(p => { p.x = x; p.y = y; }); } const m = Math.hypot(x - lx, y - ly); if (m > 34) { burst(1, x, y, .3); lx = x; ly = y; } idle = 0; root.classList.add("curon"); wake(); }, { passive: true });
  document.addEventListener("pointerover", e => { const t = e.target.closest?.("a,button,summary,label,.spit,[data-photo]"), l = !t ? "" : t.matches(".spit") ? "Turn" : t.matches(".pic") ? "Choose" : t.matches("[data-photo]") ? "View" : t.matches("[data-add]") ? "Add" : ""; ring.className = t ? (l ? "big" : "hot") : ""; if (l) ring.firstChild.textContent = l; });
  root.addEventListener("pointerleave", () => { on = false; root.classList.remove("curon"); });
}
addEventListener("pointerdown", e => burst(fine ? 16 : 22, e.clientX, e.clientY, 1), { passive: true });
function wake() { if (!run) { run = true; last = performance.now(); requestAnimationFrame(tick); } }
let last = 0, rx = 0, ry = 0;
function tick(t) {
  const s = Math.min((t - last) / 1000, .05); last = t; c.setTransform(d, 0, 0, d, 0, 0); c.clearRect(0, 0, W, H);
  if (on) {
    tail[0].x = x; tail[0].y = y; let len = 0; for (let i = 1; i < N; i++) { const a = tail[i - 1], b = tail[i], k = 1 - Math.pow(.0000001, s * 2.6); b.x += (a.x - b.x) * Math.min(.72, k); b.y += (a.y - b.y) * Math.min(.72, k); len += Math.hypot(a.x - b.x, a.y - b.y); }
    if (len > 3) for (const [w, col] of [[13, "#8f3a06"], [9.5, "#e88a1c"], [4, "#ffd98a"]]) { c.strokeStyle = col; c.lineCap = "round"; for (let i = 1; i < N - 1; i++) { const p = tail[i - 1], q = tail[i], n = tail[i + 1], f = 1 - i / N; c.globalAlpha = Math.min(1, len / 60) * f ** .7; c.lineWidth = w * f + .4; const o = col === "#ffd98a" ? -1.6 * f : 0; c.beginPath(); c.moveTo((p.x + q.x) / 2 + o, (p.y + q.y) / 2 + o); c.quadraticCurveTo(q.x + o, q.y + o, (q.x + n.x) / 2 + o, (q.y + n.y) / 2 + o); c.stroke(); } }
    rx += (x - rx) * Math.min(1, s * 16); ry += (y - ry) * Math.min(1, s * 16); ring.style.transform = `translate(${rx}px,${ry}px)`; idle = len < 1 && Math.hypot(rx - x, ry - y) < .3 ? idle + 1 : 0;
  }
  c.globalCompositeOperation = "lighter"; for (let i = sparks.length; i--;) { const p = sparks[i]; p.l -= s * p.k; if (p.l <= 0) { sparks.splice(i, 1); continue; } p.vy += 190 * s; p.vx *= .985; p.x += p.vx * s; p.y += p.vy * s; c.globalAlpha = p.l; c.fillStyle = p.l > .6 ? "#ffd27a" : "#ff6a1f"; c.beginPath(); c.arc(p.x, p.y, p.r * p.l + .3, 0, 6.3); c.fill(); }
  c.globalCompositeOperation = "source-over"; c.globalAlpha = 1;
  if (sparks.length || (on && idle < 8)) requestAnimationFrame(tick); else run = false;
}
})();
