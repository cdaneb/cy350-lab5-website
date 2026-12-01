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

  const midnight = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate());
  const daysBetween = (a, b) => Math.round((midnight(b) - midnight(a)) / DAY);
  const fmt = (n) => n.toLocaleString();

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
      el.textContent = fmt(v) + (el.dataset.suffix || "");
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
