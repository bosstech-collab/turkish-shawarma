/* Pointer ring: one small element moved with a transform. Nothing is drawn, and it sleeps when the mouse rests. */
(() => {
if (matchMedia("(prefers-reduced-motion:reduce)").matches || !matchMedia("(hover:hover) and (pointer:fine)").matches) return;
const root = document.documentElement, el = document.createElement("div"); el.id = "halo"; el.setAttribute("aria-hidden", "true"); el.innerHTML = "<i></i><b></b>"; document.body.append(el);
const word = el.lastChild; let x = 0, y = 0, rx = 0, ry = 0, on = false, run = false, last = 0;
const step = t => { const k = 1 - Math.exp(-Math.min(t - last, 60) * .02); last = t; rx += (x - rx) * k; ry += (y - ry) * k; el.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`; if (Math.abs(x - rx) + Math.abs(y - ry) > .3) requestAnimationFrame(step); else run = false; };
addEventListener("pointermove", e => { if (e.pointerType !== "mouse") return; x = e.clientX; y = e.clientY; if (!on) { on = true; rx = x; ry = y; root.classList.add("haloon"); } if (!run) { run = true; last = performance.now(); requestAnimationFrame(step); } }, { passive: true });
document.addEventListener("pointerover", e => { const t = e.target.closest?.("a,button,summary,label,.spit"), w = !t ? "" : t.matches(".spit") ? "Turn" : t.matches(".pic") ? "Open" : t.matches(".strip button") ? "View" : ""; el.className = !t || e.target.closest("dialog") ? "" : w ? "big" : "hot"; if (w) word.textContent = w; }, { passive: true });
addEventListener("pointerdown", () => el.classList.add("down"), { passive: true }); addEventListener("pointerup", () => el.classList.remove("down"), { passive: true });
root.addEventListener("pointerleave", () => { on = false; root.classList.remove("haloon"); });
})();
