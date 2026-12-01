// Fills in all the live numbers on the site. Works in calendar days, so
// "days left" is the same number all day long, rather than ticking down
// by the hour.
//
//   [data-countdown]   data-target="ISO date"  data-unit="days|weeks|saturdays|armynavy"
//                      data-done="text shown once the date has arrived"
//                      data-suffix=" days to go" (optional, appended to the number)
//   [data-progress]    data-start / data-end; sets --p (0-100) on the element
//   [data-percent]     data-start / data-end; writes "68%"
//   [data-today]       writes today's date, e.g. "Tuesday, 1 December"
//   .timeline li[data-date]   gets is-past / is-next classes
(function () {
  const DAY = 86400000;
  const prefersReduced =
    window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysBetween = (a, b) => Math.round((midnight(b) - midnight(a)) / DAY);
  const fmt = (n) => n.toLocaleString();

  // Animate a number from 0 up to its real value, once, on first load.
  function countUp(el, to, suffix) {
    const dur = 1400, t0 = performance.now();
    const ease = (x) => 1 - Math.pow(1 - x, 3);
    (function step(t) {
      const p = Math.min(1, (t - t0) / dur);
      el.textContent = fmt(Math.round(to * ease(p))) + suffix;
      if (p < 1) requestAnimationFrame(step);
    })(performance.now());
  }

  // Saturdays strictly after `from` and strictly before `to`.
  function saturdaysBetween(from, to) {
    let n = 0;
    const d = midnight(from);
    d.setDate(d.getDate() + 1);
    for (; d < midnight(to); d.setDate(d.getDate() + 1)) if (d.getDay() === 6) n++;
    return n;
  }

  // Army-Navy is played on the second Saturday of December.
  function armyNavyGamesBetween(from, to) {
    let n = 0;
    for (let y = from.getFullYear(); y <= to.getFullYear(); y++) {
      const dec1 = new Date(y, 11, 1);
      const firstSat = 1 + ((6 - dec1.getDay() + 7) % 7);
      const game = new Date(y, 11, firstSat + 7);
      if (game >= midnight(from) && game < to) n++;
    }
    return n;
  }

  function percent(el, now) {
    const s = Date.parse(el.dataset.start), e = Date.parse(el.dataset.end);
    return Math.max(0, Math.min(100, ((now - s) / (e - s)) * 100));
  }

  function update() {
    const now = new Date();

    document.querySelectorAll("[data-countdown]").forEach((el) => {
      const target = new Date(el.dataset.target);
      if (isNaN(target)) { el.textContent = "TBD"; return; }
      const days = daysBetween(now, target);
      if (days <= 0) { el.textContent = el.dataset.done || "Done"; return; }
      const unit = el.dataset.unit || "days";
      let v = days;
      if (unit === "weeks") v = Math.floor(days / 7);
      if (unit === "saturdays") v = saturdaysBetween(now, target);
      if (unit === "armynavy") v = armyNavyGamesBetween(now, target);
      const suffix = el.dataset.suffix || "";
      if (el.hasAttribute("data-countup") && !el.dataset.counted && unit === "days" && !prefersReduced) {
        el.dataset.counted = "1";
        countUp(el, v, suffix);
      } else {
        el.textContent = fmt(v) + suffix;
      }
      const u = el.parentElement && el.parentElement.querySelector(".u");
      if (u && unit === "days") u.textContent = v === 1 ? "day to go" : "days to go";
    });

    document.querySelectorAll("[data-progress]").forEach((el) => {
      el.style.setProperty("--p", percent(el, now).toFixed(2));
    });
    document.querySelectorAll("[data-percent]").forEach((el) => {
      el.textContent = Math.floor(percent(el, now)) + "%";
    });
    document.querySelectorAll("[data-today]").forEach((el) => {
      el.textContent = now.toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" });
    });

    // Timeline: mark finished milestones and the next one coming up.
    let nextFound = false;
    document.querySelectorAll(".timeline li[data-date]").forEach((li) => {
      const past = daysBetween(now, new Date(li.dataset.date)) < 0;
      li.classList.toggle("is-past", past);
      li.classList.toggle("is-next", !past && !nextFound);
      if (!past) nextFound = true;
    });
  }

  update();
  setInterval(update, 60000);
})();

// Gentle entrance for the home hero, once it's painted.
(function () {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  requestAnimationFrame(() => requestAnimationFrame(() => hero.classList.add("is-ready")));
})();

// Parallax: nudge full-bleed photos as they pass through the viewport.
// Images are sized a little taller than their frame so the edges never show.
(function () {
  if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const nodes = [...document.querySelectorAll("[data-parallax]")];
  if (!nodes.length) return;
  let ticking = false;

  function apply() {
    ticking = false;
    const vh = window.innerHeight;
    const amp = vh * 0.06; // stays within the image's 8% vertical slack
    for (const n of nodes) {
      const r = n.getBoundingClientRect();
      if (r.bottom < -vh || r.top > vh * 2) continue; // offscreen, skip
      const center = r.top + r.height / 2;
      const rel = Math.max(-1, Math.min(1, (center - vh / 2) / vh));
      n.style.transform = "translate3d(0," + (-rel * amp).toFixed(1) + "px,0)";
    }
  }
  window.addEventListener("scroll", () => {
    if (!ticking) { ticking = true; requestAnimationFrame(apply); }
  }, { passive: true });
  window.addEventListener("resize", apply);
  apply();
})();
