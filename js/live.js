/* Live motion for every section below the opening film.
   Each block is separate: delete one and the rest keeps working. */
(() => {
const calm = matchMedia("(prefers-reduced-motion:reduce)").matches; if (calm || !window.gsap || !window.ScrollTrigger) return;
const $ = q => document.querySelector(q), $$ = q => [...document.querySelectorAll(q)], phone = innerWidth < 761, mouse = matchMedia("(hover:hover)").matches;
document.documentElement.classList.add("live");

/* 1. embers drifting over the whole page */
const sky = document.createElement("canvas"); sky.className = "sky"; sky.setAttribute("aria-hidden", "true"); document.body.append(sky);
const sx = sky.getContext("2d"); let W, H; const fit = () => { W = sky.width = Math.round(innerWidth / 2); H = sky.height = Math.round(innerHeight / 2); }; fit(); addEventListener("resize", fit);
const em = Array.from({ length: phone ? 10 : 20 }, () => ({ x: Math.random(), y: Math.random(), k: Math.random() }));
let lag = 0, past = false; ScrollTrigger.create({ trigger: "#menu", start: "top 80%", onToggle: s => { past = s.isActive || s.progress === 1; }, end: "max" });
gsap.ticker.add((t, dt) => {
  lag += dt; if (lag < 40) return; const d = Math.min(lag, 60) / 1000, v = window.lenis ? window.lenis.velocity : 0; lag = 0;
  sky.style.opacity = past ? 1 : 0; if (!past) return; sx.clearRect(0, 0, W, H); sx.fillStyle = "#ff9a3d";
  for (const p of em) { p.y -= d * (.05 + p.k * .09) + v * .0004 * (.4 + p.k); if (p.y < -.03) { p.y = 1.03; p.x = Math.random(); } if (p.y > 1.04) p.y = -.02; const r = .8 + p.k * 1.6; sx.globalAlpha = .25 + .45 * Math.abs(Math.sin(t * (1 + p.k * 2) + p.k * 40)); sx.fillRect(W * p.x + Math.sin(t * .7 + p.k * 30) * 14, H * p.y, r, r * 1.5); }
});

/* 2. headings rise out of a mask, word by word */
$$("main section:not(.hero):not(.sig) h2").forEach(h => {
  const words = h.textContent.trim().split(/\s+/); h.setAttribute("aria-label", words.join(" "));
  h.innerHTML = words.map(w => `<span class="wm" aria-hidden="true"><span>${w.replace(/</g, "&lt;")}</span></span>`).join(" ");
  gsap.from(h.querySelectorAll(".wm>span"), { yPercent: 112, rotate: 5, duration: .95, ease: "power4.out", stagger: .06, scrollTrigger: { trigger: h, start: "top 88%", once: true } });
});

/* 3. running bands: speed and direction follow the scroll */
const bands = $$(".band>div").map((e, i) => { e.innerHTML += e.innerHTML; return { e, x: 0, dir: i % 2 ? 1 : -1, on: false }; });
bands.forEach(b => ScrollTrigger.create({ trigger: b.e, start: "top bottom", end: "bottom top", onToggle: s => b.on = s.isActive }));
gsap.ticker.add((t, dt) => { const v = window.lenis ? window.lenis.velocity : 0; for (const b of bands) if (b.on) { const w = b.e.scrollWidth / 2; b.x = (b.x + b.dir * Math.min(dt, 50) * .07 + b.dir * Math.abs(v) * .5) % w; b.e.style.transform = `translate3d(${b.x > 0 ? b.x - w : b.x}px,0,0)`; } });

/* 4. menu: steam over the hot dishes, dishes lean toward the pointer */
const hot = new Set(["chicken-wrap", "beef-wrap", "falafel-wrap", "plate", "box", "fries", "falafel", "tea"]);
const seen = new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("on", e.isIntersecting)), { rootMargin: "60px" });
const steam = () => { $$(".pic").forEach(p => { if (hot.has(p.dataset.item) && !p.querySelector(".steam")) p.insertAdjacentHTML("beforeend", '<span class="steam" aria-hidden="true"><i></i><i></i><i></i></span>'); seen.observe(p); }); };
steam(); document.addEventListener("menu:drawn", steam);
$$(".deal figure,.about,.why figure").forEach(e => { e.insertAdjacentHTML("beforeend", '<span class="steam wide" aria-hidden="true"><i></i><i></i><i></i></span>'); seen.observe(e); });
ScrollTrigger.batch(".dish", { start: "top 90%", once: true, onEnter: a => gsap.from(a.map(d => d.querySelector(".pic")), { clipPath: "inset(100% 0% 0% 0% round 18px)", duration: 1, stagger: .09, ease: "expo.out", clearProps: "clipPath" }) });
if (mouse) document.addEventListener("pointermove", e => { const p = e.target.closest?.(".pic"); if (!p) return; const r = p.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5; gsap.to(p, { rotateY: x * 9, rotateX: y * -9, transformPerspective: 900, duration: .5, ease: "power3.out" }); if (!p.dataset.t) { p.dataset.t = 1; p.addEventListener("pointerleave", () => gsap.to(p, { rotateX: 0, rotateY: 0, duration: .7, ease: "power3.out" })); } }, { passive: true });

/* the edge of a card lights up under the pointer */
if (mouse) document.addEventListener("pointermove", e => { const c = e.target.closest?.(".dish,.contact dl div,.panel"); if (!c) return; const r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }, { passive: true });

seen2(); function seen2() { new IntersectionObserver(es => es.forEach(e => e.target.classList.toggle("seen", e.isIntersecting))).observe($(".order")); }

/* 5. combos: the camera keeps pushing in */
$$(".deal img").forEach((e, i) => gsap.fromTo(e, { scale: 1.02, xPercent: i % 2 ? 1 : -1 }, { scale: 1.12, xPercent: i % 2 ? -1.5 : 1.5, duration: 9, ease: "sine.inOut", yoyo: true, repeat: -1, scrollTrigger: { trigger: e, start: "top bottom", end: "bottom top", toggleActions: "play pause resume pause" } }));

/* 6. gallery drifts by itself until someone touches it */
const strip = $("#strip"); let drift = false, held = false, back = 1, pos = 0; ScrollTrigger.create({ trigger: strip, start: "top 85%", end: "bottom 15%", onToggle: s => { drift = s.isActive; pos = strip.scrollLeft; } });
const hold = () => { if (!held) { held = true; strip.classList.remove("drift"); } }; strip.classList.add("drift");
for (const k of ["pointerdown", "wheel", "touchstart", "keydown", "focusin"]) strip.addEventListener(k, hold, { passive: true }); $(".arrows").addEventListener("click", hold, true); strip.addEventListener("pointerenter", e => { if (e.pointerType === "mouse") hold(); });
gsap.ticker.add((t, dt) => { if (!drift || held) return; pos += back * Math.min(dt, 50) * .035; const m = strip.scrollWidth - strip.clientWidth; if (pos >= m) back = -1; if (pos <= 0) back = 1; strip.scrollLeft = pos; });

/* 7. why: the point being read lights up */
$$(".why dl div").forEach(e => ScrollTrigger.create({ trigger: e, start: "top 72%", end: "bottom 42%", toggleClass: "lit" }));
gsap.fromTo(".why img", { yPercent: -4, scale: 1.1 }, { yPercent: 4, scale: 1.1, ease: "none", scrollTrigger: { trigger: ".why", scrub: true } });

/* 8. story: the fire behind the spit breathes */
gsap.to(".stage", { "--f": 1, duration: .9, repeat: -1, yoyo: true, ease: "rough" in (gsap.parseEase || {}) ? "rough" : "sine.inOut", scrollTrigger: { trigger: ".stage", toggleActions: "play pause resume pause" } });

/* 9. location: traffic moves, the pin calls */
const map = $(".map>svg"); if (map) { const g = map.querySelectorAll("g")[1].querySelectorAll("path"); g.forEach((p, i) => { p.getAttribute("d").split(/(?=M)/).forEach((d, j) => { for (let k = 0; k < 3; k++) map.insertAdjacentHTML("beforeend", `<circle r="5" fill="${k % 2 ? "#ffb45a" : "#ff5b1a"}"><animateMotion dur="${7 + j * 2 + k}s" begin="-${k * 2.7 + i}s" repeatCount="indefinite" keyPoints="${k % 2 ? "1;0" : "0;1"}" keyTimes="0;1" calcMode="linear" path="${d}"/></circle>`); }); }); $(".pin").insertAdjacentHTML("beforebegin", '<span class="ping"></span>'); }
gsap.from(".hours div", { x: 50, opacity: 0, duration: .6, stagger: .06, ease: "power3.out", scrollTrigger: { trigger: ".hours", start: "top 88%", once: true } });

/* 10. contact lines draw themselves */
gsap.from(".contact dl div", { clipPath: "inset(0% 100% 0% 0%)", duration: .9, stagger: .12, ease: "power3.out", scrollTrigger: { trigger: ".contact dl", start: "top 90%", once: true } });

/* 11. order: the ticket prints out */
gsap.from("#ticket", { yPercent: -28, clipPath: "inset(0% 0% 100% 0%)", duration: 1.5, ease: "steps(14)", clearProps: "all", scrollTrigger: { trigger: "#ticket", start: "top 80%", once: true } });
gsap.from(".order ol li", { x: -50, opacity: 0, duration: .7, stagger: .14, ease: "power3.out", scrollTrigger: { trigger: ".order ol", start: "top 88%", once: true } });

/* 12. questions slide in from the side */
gsap.from(".faq details", { x: 70, opacity: 0, duration: .7, stagger: .07, ease: "power3.out", scrollTrigger: { trigger: "#faqlist", start: "top 88%", once: true } });
document.addEventListener("toggle", e => { if (e.target.matches?.(".faq details[open]")) gsap.from(e.target.querySelector("p"), { height: 0, opacity: 0, paddingBottom: 0, duration: .4, ease: "power3.out", clearProps: "all" }); }, true);

/* 13. footer: the name rises like a flame */
gsap.fromTo(".bigfoot", { yPercent: 46 }, { yPercent: 0, ease: "none", scrollTrigger: { trigger: ".foot", start: "top bottom", end: "bottom bottom", scrub: .4 } });
addEventListener("load", () => ScrollTrigger.refresh());
})();
