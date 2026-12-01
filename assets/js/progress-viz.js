// Four ways to show progress from R-Day to graduation: line, pie, weeks
// (one square per week), and a meter per class year. All of them draw from
// the same numbers, which also go into the table under the charts.
(function () {
  const root = document.querySelector(".progress-viz");
  if (!root) return;

  const DAY = 86400000, WEEK = 7 * DAY;
  const SVG = "http://www.w3.org/2000/svg";
  const start = new Date(root.dataset.start);
  const end = new Date(root.dataset.end);
  const total = end - start;

  // "Plebe|2024-07-01...;Yuk|2025-08-15..." -> [{name, from, to}]
  const years = root.dataset.years.split(";").map((s) => {
    const [name, from] = s.split("|");
    return { name, from: new Date(from) };
  });
  years.forEach((y, i) => { y.to = i + 1 < years.length ? years[i + 1].from : end; });

  const fmtDate = (d) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
  const pct = (x) => Math.round(x * 100) + "%";
  const clamp01 = (x) => Math.max(0, Math.min(1, x));
  const el = (tag, cls, text) => {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  };
  const svgEl = (tag, attrs) => {
    const e = document.createElementNS(SVG, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    return e;
  };

  // ---------- Tooltip (shared) ----------
  const tip = el("div", "viz-tip");
  tip.hidden = true;
  document.body.appendChild(tip);
  function showTip(target, x, y) {
    tip.replaceChildren(el("strong", null, target.dataset.tipValue), el("span", null, target.dataset.tipLabel));
    tip.hidden = false;
    const r = tip.getBoundingClientRect();
    const left = Math.min(window.innerWidth - r.width - 8, Math.max(8, x + 12));
    const top = y - r.height - 12 < 8 ? y + 16 : y - r.height - 12;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
  }
  root.addEventListener("pointermove", (e) => {
    const t = e.target.closest("[data-tip-value]");
    if (t) showTip(t, e.clientX, e.clientY); else tip.hidden = true;
  });
  root.addEventListener("pointerleave", () => { tip.hidden = true; });
  root.addEventListener("focusin", (e) => {
    const t = e.target.closest("[data-tip-value]");
    if (!t) return;
    const r = t.getBoundingClientRect();
    showTip(t, r.left + r.width / 2, r.top);
  });
  root.addEventListener("focusout", () => { tip.hidden = true; });

  function tipOn(node, value, label) {
    node.dataset.tipValue = value;
    node.dataset.tipLabel = label;
  }

  // ---------- Pie ----------
  // Elapsed time is a dark wedge clockwise from 12 o'clock. Thin surface-colored
  // spokes split the circle into the four class years.
  function drawPie(now) {
    const svg = root.querySelector("svg.pie");
    svg.replaceChildren();
    const R = 100;
    const frac = clamp01((now - start) / total);
    const ang = (f) => f * 2 * Math.PI - Math.PI / 2;
    const pt = (f, r = R) => [Math.cos(ang(f)) * r, Math.sin(ang(f)) * r];
    const wedge = (f0, f1) => {
      if (f1 - f0 >= 0.9999) return `M ${-R} 0 A ${R} ${R} 0 1 1 ${R} 0 A ${R} ${R} 0 1 1 ${-R} 0 Z`;
      const [x0, y0] = pt(f0), [x1, y1] = pt(f1);
      return `M 0 0 L ${x0} ${y0} A ${R} ${R} 0 ${f1 - f0 > 0.5 ? 1 : 0} 1 ${x1} ${y1} Z`;
    };

    svg.appendChild(svgEl("circle", { r: R, class: "pie-left" }));
    if (frac > 0) svg.appendChild(svgEl("path", { d: wedge(0, frac), class: "pie-done" }));

    years.forEach((y) => {
      const f0 = (y.from - start) / total, f1 = (y.to - start) / total;
      // spoke at the start of each year
      const [sx, sy] = pt(f0);
      svg.appendChild(svgEl("line", { x1: 0, y1: 0, x2: sx, y2: sy, class: "pie-spoke" }));
      // year name outside the rim
      const [lx, ly] = pt((f0 + f1) / 2, R + 18);
      const t = svgEl("text", { x: lx, y: ly, class: "pie-label", "text-anchor": lx > 5 ? "start" : lx < -5 ? "end" : "middle", "dominant-baseline": "middle" });
      t.textContent = y.name;
      svg.appendChild(t);
      // invisible hit area for the whole year slice
      const hit = svgEl("path", { d: wedge(f0, f1), class: "pie-hit", tabindex: 0 });
      const done = clamp01((now - y.from) / (y.to - y.from));
      tipOn(hit, `${pct(done)} done`, `${y.name} year · ${fmtDate(y.from)} – ${fmtDate(y.to)}`);
      svg.appendChild(hit);
    });

    // today marker on the rim
    if (frac > 0 && frac < 1) {
      const [tx, ty] = pt(frac);
      svg.appendChild(svgEl("line", { x1: 0, y1: 0, x2: tx, y2: ty, class: "pie-now-line" }));
      svg.appendChild(svgEl("circle", { cx: tx, cy: ty, r: 6, class: "pie-now" }));
    }
  }

  // ---------- Weeks (waffle) ----------
  function drawWeeks(now) {
    const box = root.querySelector(".waffle");
    box.replaceChildren();
    const nWeeks = Math.ceil(total / WEEK);
    const doneWeeks = Math.max(0, Math.min(nWeeks, Math.floor((now - start) / WEEK)));
    for (let i = 0; i < nWeeks; i++) {
      const from = new Date(start.getTime() + i * WEEK);
      const yr = years.filter((y) => y.from <= from).pop();
      const state = i < doneWeeks ? "done" : i === doneWeeks ? "now" : "left";
      const c = el("i", "cell " + state);
      tipOn(c, `Week ${i + 1} of ${nWeeks}`, `${yr.name} year · from ${fmtDate(from)}${state === "now" ? " · this week" : ""}`);
      box.appendChild(c);
    }
    root.querySelector("[data-weeks-done]").textContent = doneWeeks;
    root.querySelector("[data-weeks-left]").textContent = nWeeks - doneWeeks;
  }

  // ---------- By year (meter list) ----------
  function drawYears(now) {
    const box = root.querySelector(".meters");
    box.replaceChildren();
    years.forEach((y) => {
      const done = clamp01((now - y.from) / (y.to - y.from));
      const row = el("div", "meter-row" + (done > 0 && done < 1 ? " is-current" : ""));
      const name = el("div", "meter-name");
      name.append(el("span", null, y.name), el("span", "mono", `${fmtDate(y.from)} – ${fmtDate(y.to)}`));
      const track = el("div", "meter-track");
      const fill = el("div", "meter-fill");
      fill.style.width = done * 100 + "%";
      track.appendChild(fill);
      track.tabIndex = 0;
      tipOn(track, `${pct(done)} done`, `${y.name} year`);
      row.append(name, track, el("div", "meter-value", done >= 1 ? "Done" : pct(done)));
      box.appendChild(row);
    });
  }

  // ---------- Table view ----------
  function drawTable(now) {
    const tb = root.querySelector(".viz-table tbody");
    tb.replaceChildren();
    const rows = years.map((y) => [y.name, y.from, y.to]).concat([["All four years", start, end]]);
    rows.forEach(([name, from, to]) => {
      const tr = el("tr");
      tr.append(el("td", null, name), el("td", null, fmtDate(from)), el("td", null, fmtDate(to)),
        el("td", null, pct(clamp01((now - from) / (to - from)))));
      tb.appendChild(tr);
    });
  }

  // ---------- Tabs ----------
  const tabs = root.querySelectorAll("[data-view]");
  function select(view) {
    tabs.forEach((b) => b.setAttribute("aria-selected", String(b.dataset.view === view)));
    root.querySelectorAll("[data-panel]").forEach((p) => { p.hidden = p.dataset.panel !== view; });
    try { localStorage.setItem("progress-view", view); } catch (e) {}
  }
  tabs.forEach((b) => b.addEventListener("click", () => select(b.dataset.view)));
  root.querySelector(".viz-tabs").addEventListener("keydown", (e) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    const list = [...tabs], i = list.indexOf(document.activeElement);
    if (i < 0) return;
    const next = list[(i + (e.key === "ArrowRight" ? 1 : list.length - 1)) % list.length];
    next.focus();
    select(next.dataset.view);
  });
  let saved = null;
  try { saved = localStorage.getItem("progress-view"); } catch (e) {}
  // A link like index.html#view-pie opens that view directly.
  const fromHash = location.hash.startsWith("#view-") ? location.hash.slice(6) : null;
  const initial = [fromHash, saved].find((v) => [...tabs].some((b) => b.dataset.view === v));
  if (initial) select(initial);

  function draw() {
    const now = new Date();
    drawPie(now);
    drawWeeks(now);
    drawYears(now);
    drawTable(now);
  }
  draw();
  setInterval(draw, 60 * 60 * 1000);
})();
