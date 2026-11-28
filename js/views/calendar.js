import { store } from '../store.js';
import { esc, icon, MONTHS, DAY_LONG, ymd, parseYmd, daysBetween, fmtTime, openSheet } from '../ui.js';
import { entriesOn, classesOn, nextEntry } from '../logic.js';

let view = null; // { y, m } persists while app is open

const fmtShort = (s) => { const d = parseYmd(s); return `${DAY_LONG[d.getDay()].slice(0, 3)}, ${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}`; };
const typeLabel = { holiday: 'Holiday', exam: 'Exam', event: 'Event' };

function dayDetail(date) {
  const data = store.data;
  const ents = entriesOn(data.calendar, date);
  const cls = classesOn(data, date);
  openSheet(`
    <h3>${DAY_LONG[date.getDay()]}, ${date.getDate()} ${MONTHS[date.getMonth()]}</h3>
    ${ents.map((e) => `<div class="chip-row t-${e.type}"><span class="chip">${typeLabel[e.type]}</span>${esc(e.name)}</div>`).join('')}
    ${cls.length ? `<div class="sched-list sheet-list">${cls.map((c) => `
      <div class="cls"><i class="cls-bar"></i><div class="cls-main"><b>${esc(c.code)}</b>
      <span>${fmtTime(c.start)} - ${fmtTime(c.end)}</span></div><span class="cls-room">${esc(c.room)}</span></div>`).join('')}</div>`
      : `<p class="empty">${ents.some((e) => e.type === 'holiday') ? 'Holiday — no classes 🎉' : 'No classes this day.'}</p>`}
    <button class="btn" data-close>Close</button>`);
}

export function render(root) {
  const data = store.data;
  const today = new Date();
  if (!view) view = { y: today.getFullYear(), m: today.getMonth() };

  const draw = () => {
    const { y, m } = view;
    const first = new Date(y, m, 1);
    const start = new Date(first); start.setDate(1 - first.getDay());
    const cells = [];
    for (let i = 0; i < 42; i++) { const d = new Date(start); d.setDate(start.getDate() + i); cells.push(d); }
    // trim last row if it is entirely next month
    while (cells.length > 35 && cells.slice(-7).every((d) => d.getMonth() !== m)) cells.splice(-7);

    const todayCls = classesOn(data, today);
    const todayEnts = entriesOn(data.calendar, today);
    const nh = nextEntry(data.calendar, today, 'holiday');
    const upcoming = (data.calendar || []).filter((e) => (e.end || e.date) >= ymd(today)).sort((a, b) => a.date.localeCompare(b.date)).slice(0, 5);

    root.innerHTML = `
    <section class="page">
      <header class="phead cal-head">
        <h1>${MONTHS[m]} ${y}</h1>
        <div class="phead-act">
          <button class="icon-btn accent" id="c-today" aria-label="Go to today">${icon('calendar')}</button>
          <button class="icon-btn" id="c-prev" aria-label="Previous month">${icon('left')}</button>
          <button class="icon-btn" id="c-next" aria-label="Next month">${icon('right')}</button>
        </div>
      </header>

      <button class="hero today-card" id="c-tap">
        <small>TODAY</small>
        <b>${DAY_LONG[today.getDay()]}, ${today.getDate()} ${MONTHS[today.getMonth()]}</b>
        <span>${todayEnts.length ? esc(todayEnts.map((e) => e.name).join(' · ')) : todayCls.length ? `${todayCls.length} classes today` : 'Nothing on the calendar'} · tap for classes</span>
        ${nh ? `<em class="count">${icon('hourglass')} ${esc(nh.name)} in ${daysBetween(today, parseYmd(nh.date))} days</em>` : ''}
      </button>

      <div class="card cal">
        <div class="cal-grid cal-dow">${['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => `<span class="${i === 0 ? 'sun' : ''}">${d}</span>`).join('')}</div>
        <div class="cal-grid">
          ${cells.map((d) => {
            const ents = entriesOn(data.calendar, d);
            const out = d.getMonth() !== m;
            const isToday = ymd(d) === ymd(today);
            const hol = ents.some((e) => e.type === 'holiday');
            return `<button class="day ${out ? 'out' : ''} ${isToday ? 'today' : ''} ${hol && !out ? 'hol' : ''}" data-d="${ymd(d)}">
              <span class="dn">${d.getDate()}</span>
              ${!out ? ents.slice(0, 1).map((e) => `<span class="ev-chip t-${e.type}">${esc(e.name)}</span>`).join('') : ''}
            </button>`;
          }).join('')}
        </div>
        <div class="legend"><span class="t-holiday">Holiday</span><span class="t-exam">Exam</span><span class="t-event">Event</span></div>
      </div>

      <h2>Upcoming</h2>
      ${upcoming.map((e) => `
        <div class="card up t-${e.type}">
          <i class="cls-bar"></i>
          <div><small>${fmtShort(e.date)}${e.end ? ` – ${fmtShort(e.end)}` : ''} · ${typeLabel[e.type]}</small>
          <b>${esc(e.name)}</b><span>${e.end ? `${daysBetween(parseYmd(e.date), parseYmd(e.end)) + 1} days` : 'All day'}</span></div>
        </div>`).join('') || '<p class="empty">Nothing upcoming.</p>'}
      <a class="link-row" href="#/holidays">Full holiday list ${icon('right')}</a>
    </section>`;

    root.querySelector('#c-prev').onclick = () => { view.m--; if (view.m < 0) { view.m = 11; view.y--; } draw(); };
    root.querySelector('#c-next').onclick = () => { view.m++; if (view.m > 11) { view.m = 0; view.y++; } draw(); };
    root.querySelector('#c-today').onclick = () => { view = { y: today.getFullYear(), m: today.getMonth() }; draw(); };
    root.querySelector('#c-tap').onclick = () => dayDetail(today);
    root.querySelectorAll('.day').forEach((b) => b.addEventListener('click', () => dayDetail(parseYmd(b.dataset.d))));
  };
  draw();
}
