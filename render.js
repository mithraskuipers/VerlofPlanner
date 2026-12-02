// ── RENDER ────────────────────────────────────────────────────────────────────
const $ = (id) => document.getElementById(id);
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

function renderCalendar() {
  const year = state.year;
  const p = getProfile();
  const free = allFreeDays();
  const planned = p.plannedDays || {};
  const now = new Date();
  const today = dateKey(now);
  const currentMonth = now.getFullYear() === year ? now.getMonth() : -1;

  let html = "";
  for (let m = 0; m < 12; m++) {
    const lastDate = new Date(year, m + 1, 0).getDate();
    const startDow = (new Date(year, m, 1).getDay() + 6) % 7;
    let cells = "";

    for (let e = 0; e < startDow; e++) cells += '<div class="day"></div>';

    for (let day = 1; day <= lastDate; day++) {
      const k = dateKey(new Date(year, m, day));
      const dow = (new Date(year, m, day).getDay() + 6) % 7;
      const weekday = dow < 5;
      const cls = ["day"];
      let title = "";
      let attr = "";

      if (k === today) cls.push("is-today");
      if (!weekday) cls.push("is-weekend");

      if (planned[k]) {
        cls.push("is-leave", "is-clickable");
        title = "Verlof (klik om te verwijderen)";
        attr = ` data-date="${k}"`;
      } else if (free[k]) {
        title = free[k].name;
        if (weekday) cls.push("is-holiday");
        else title += " (valt in het weekend)";
      } else if (weekday) {
        cls.push("is-clickable");
        attr = ` data-date="${k}"`;
      }

      cells += `<div class="${cls.join(" ")}"${attr}${title ? ` title="${esc(title)}"` : ""}><span>${day}</span></div>`;
    }

    html += `<section class="month">
      <h2 class="month-name${m === currentMonth ? " is-current" : ""}">${MONTHS_NL[m].toLowerCase()}</h2>
      <div class="month-grid">
        ${DAYS_NL.map((n) => `<div class="dow">${n[0]}</div>`).join("")}
        ${cells}
      </div>
    </section>`;
  }
  $("calendarGrid").innerHTML = html;
}

function renderHeader() {
  $("yearTitle").textContent = state.year;
  document.title = "Verlofplanner " + state.year;
  const planned = Object.keys(getProfile().plannedDays || {}).filter((k) => k.startsWith(state.year + "-")).length;
  $("leaveCount").textContent =
    planned === 0 ? "Geen verlof gepland" : planned + (planned === 1 ? " verlofdag" : " verlofdagen");
}

function renderAll() {
  renderHeader();
  renderCalendar();
}

// ── EVENTS ────────────────────────────────────────────────────────────────────
$("calendarGrid").onclick = (e) => {
  const cell = e.target.closest("[data-date]");
  if (cell) toggleLeaveDay(cell.dataset.date);
};
$("prevYear").onclick = () => { state.year--; save(); initYear(); };
$("nextYear").onclick = () => { state.year++; save(); initYear(); };
$("todayBtn").onclick = () => {
  const y = new Date().getFullYear();
  if (state.year !== y) { state.year = y; save(); initYear(); }
};

// ── BOOTSTRAP (after all functions are defined) ──────────────────────────────
load();
initYear();
