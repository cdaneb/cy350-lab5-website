// Drives every element with [data-countdown] on the page.
//   data-target  ISO 8601 datetime to count down to
//   data-mode    "full" (days + h/m/s clock) or "days" (days only, default)
//   data-done    text to show once the target has passed
(function () {
  const DAY = 86400000;
  const pad = (n) => String(n).padStart(2, "0");

  function render(el) {
    const target = Date.parse(el.dataset.target);
    if (isNaN(target)) { el.textContent = "Date TBD"; return; }
    const diff = target - Date.now();
    const card = el.closest(".milestone-card");

    if (diff <= 0) {
      el.innerHTML = `<span class="countdown-done">${el.dataset.done || "Complete"}</span>`;
      if (card) card.classList.add("is-past");
      return false;
    }

    const days = Math.floor(diff / DAY);
    if (el.dataset.mode === "full") {
      const h = Math.floor((diff % DAY) / 3600000);
      const m = Math.floor((diff % 3600000) / 60000);
      const s = Math.floor((diff % 60000) / 1000);
      el.innerHTML =
        `<div class="countdown-days">${days.toLocaleString()}</div>` +
        `<div class="countdown-label">${days === 1 ? "Day" : "Days"} until graduation</div>` +
        `<div class="countdown-clock">` +
        `<div class="unit"><span class="num">${pad(h)}</span><span class="lbl">Hours</span></div>` +
        `<div class="unit"><span class="num">${pad(m)}</span><span class="lbl">Minutes</span></div>` +
        `<div class="unit"><span class="num">${pad(s)}</span><span class="lbl">Seconds</span></div>` +
        `</div>`;
    } else {
      el.textContent = `${days.toLocaleString()} ${days === 1 ? "day" : "days"}`;
    }
    return true;
  }

  const els = Array.from(document.querySelectorAll("[data-countdown]"));
  if (!els.length) return;
  const tick = () => els.forEach(render);
  tick();
  setInterval(tick, 1000);
})();
