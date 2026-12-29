/* Motion for the sections below the opening. Everything here plays once, when a section arrives,
   and only moves or fades things, so the page stays light. */
(() => {
if (matchMedia("(prefers-reduced-motion:reduce)").matches || !window.gsap || !window.ScrollTrigger) return;
const $$ = q => [...document.querySelectorAll(q)]; document.documentElement.classList.add("live");
$$(".band>div").forEach(e => e.innerHTML += e.innerHTML);
const up = (q, trigger, o = {}) => gsap.from(q, { y: 26, opacity: 0, duration: .8, ease: "power3.out", stagger: .07, ...o, scrollTrigger: { trigger: trigger || q, start: "top 86%", once: true } });
$$("main section:not(.hero):not(.sig) h2").forEach(h => up(h));
ScrollTrigger.batch(".dish", { start: "top 92%", once: true, onEnter: a => gsap.from(a, { y: 34, opacity: 0, duration: .8, stagger: .07, ease: "power3.out", clearProps: "transform,opacity" }) });
$$(".why dl div").forEach(e => ScrollTrigger.create({ trigger: e, start: "top 72%", end: "bottom 42%", toggleClass: "lit" }));
up(".hours div", ".hours", { y: 0, x: 24 }); up(".contact dl div", ".contact dl"); up(".order ol li", ".order ol"); up("#ticket", ".serve", { y: 60 }); up(".faq details", "#faqlist", { stagger: .05 });
document.addEventListener("toggle", e => { if (e.target.matches?.(".faq details[open]")) gsap.from(e.target.querySelector("p"), { y: -8, opacity: 0, duration: .3, ease: "power2.out", clearProps: "all" }); }, true);
addEventListener("load", () => ScrollTrigger.refresh());
})();
