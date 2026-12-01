// Drives the cinematic milestones scroll:
//  - marks finished milestones (is-past) and the next one coming up (is-next)
//  - builds the side dot navigation
//  - reveals each scene's content and counts its number up as it scrolls in
//  - keeps the active dot in sync with the scene you're looking at
// The live day numbers themselves are filled in by countdown.js.
(function () {
  const seq = document.querySelector(".ms-sequence");
  if (!seq) return;

  const scenes = [...seq.querySelectorAll(".ms-scene")];
  const reduce = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  const DAY = 86400000;
  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const fmt = (n) => n.toLocaleString();

  // ---- finished vs. next-up ----
  const now = new Date();
  let nextFound = false;
  scenes.forEach((s) => {
    const t = new Date(s.dataset.date);
    const past = !isNaN(t) && (midnight(t) - midnight(now)) / DAY < 0;
    s.classList.toggle("is-past", past);
    if (!past && !nextFound) { s.classList.add("is-next"); nextFound = true; }
  });

  // ---- side dot navigation ----
  const nav = document.querySelector(".ms-nav");
  const dots = [];
  if (nav) {
    scenes.forEach((s) => {
      const a = document.createElement("a");
      a.href = "#" + s.id;
      a.setAttribute("aria-label", s.dataset.title || s.id);
      const label = document.createElement("span");
      label.className = "dot-label";
      label.textContent = s.dataset.title || s.id;
      a.appendChild(label);
      nav.appendChild(a);
      dots.push(a);
    });
  }

  // ---- count a milestone number up from zero, once ----
  function countUp(el) {
    if (reduce) return;
    const to = parseInt((el.textContent || "").replace(/,/g, ""), 10);
    if (!isFinite(to) || to <= 0) return; // "Done" / "Graduated" / 0 — leave as-is
    const dur = 1100, t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(Math.round(to * ease(p)));
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // ---- reveal on entry + track which scene is current ----
  const ratios = new Map();
  const io = new IntersectionObserver((entries) => {
    entries.forEach((e) => {
      ratios.set(e.target, e.isIntersecting ? e.intersectionRatio : 0);
      if (e.isIntersecting && e.intersectionRatio > 0.15 && !e.target.classList.contains("is-visible")) {
        e.target.classList.add("is-visible");
        const n = e.target.querySelector(".ms-n");
        if (n) countUp(n);
      }
    });
    let cur = null, max = 0;
    ratios.forEach((r, el) => { if (r > max) { max = r; cur = el; } });
    scenes.forEach((s, i) => {
      const on = s === cur;
      s.classList.toggle("is-current", on);
      if (dots[i]) dots[i].classList.toggle("is-active", on);
    });
  }, { threshold: [0, 0.15, 0.3, 0.5, 0.7, 0.9] });

  scenes.forEach((s) => io.observe(s));
})();
