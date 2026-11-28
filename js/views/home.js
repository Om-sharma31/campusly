import { COLLEGE } from '../config.js';
import { store, displayName } from '../store.js';
import { esc, icon, fmtTime, toMin, liquidBar } from '../ui.js';
import { homeSchedule, attendanceRows } from '../logic.js';

const UTIL_ICON = { canteen: 'food', gpa: 'calc', friends: 'people', faculty: 'teacher', results: 'trophy', holidays: 'beach' };

export function render(root) {
  const data = store.data;
  const sched = homeSchedule(data);
  const rows = attendanceRows(data);
  const req = store.settings.requiredAttendance;
  const first = displayName().split(' ')[0];

  const classItem = (c) => {
    let state = '';
    if (sched.isToday) {
      if (sched.nowMin >= toMin(c.end)) state = 'done';
      else if (sched.nowMin >= toMin(c.start)) state = 'now';
    }
    return `<div class="cls ${state}">
      <i class="cls-bar"></i>
      <div class="cls-main">
        <b>${esc(c.code)}${state === 'now' ? ' <em class="tag">NOW</em>' : ''}</b>
        <span>${fmtTime(c.start)} - ${fmtTime(c.end)}</span>
      </div>
      <span class="cls-room">${esc(c.room)}</span>
    </div>`;
  };

  root.innerHTML = `
  <section class="page home">
    <div class="welcome"><span>Welcome</span><h1>${esc(first)}</h1></div>

    <div class="row-head">
      <h2>Schedule</h2>
      <a class="pill-btn" href="#/timetable">Timetable <span class="coin">${icon('calendar')}</span></a>
    </div>
    <div class="card sched-card">
      <div class="sched-title">${esc(sched.label)}</div>
      <div class="sched-list">
        ${sched.classes.length ? sched.classes.map(classItem).join('') : `<p class="empty">Enjoy the break — no classes coming up.</p>`}
      </div>
    </div>

    <h2>Utilities</h2>
    <div class="util-wrap"><div class="util-scroll">
      ${COLLEGE.utilities.map((u) => `
        <a class="util util-${u.color}" href="${u.route}">
          <b>${esc(u.title)}</b><span>${esc(u.sub)}</span>
          ${icon(UTIL_ICON[u.id] || 'spark', 'util-ic')}
        </a>`).join('')}
    </div></div>

    <h2>Events</h2>
    <div class="events">
      <div class="ev-track">
        ${(data.events || []).map((e) => `
          <div class="ev ev-${esc(e.theme)}">
            <div><small>${esc(COLLEGE.collegeShort)} · ${esc(e.date)}</small><b>${esc(e.title)}</b><span>${esc(e.sub)}</span></div>
            ${icon('spark', 'ev-ic')}
          </div>`).join('')}
      </div>
      <div class="dots">${(data.events || []).map((_, i) => `<i class="${i ? '' : 'on'}"></i>`).join('')}</div>
    </div>

    <div class="row-head">
      <h2>Attendance</h2>
      <a class="icon-btn ghost" href="#/attendance" aria-label="Open attendance">${icon('right')}</a>
    </div>
    <a class="bars-card" href="#/attendance">
      <div class="bars">${rows.map((r) => liquidBar(r.pct, r.code, r.pct < req)).join('')}</div>
    </a>
  </section>`;

  // Events carousel: dots follow scroll + gentle autoplay
  const track = root.querySelector('.ev-track');
  const dots = [...root.querySelectorAll('.dots i')];
  if (track && dots.length) {
    const idx = () => Math.round(track.scrollLeft / track.clientWidth);
    track.addEventListener('scroll', () => dots.forEach((d, i) => d.classList.toggle('on', i === idx())), { passive: true });
    const timer = setInterval(() => {
      if (!document.body.contains(track)) return clearInterval(timer);
      const next = (idx() + 1) % dots.length;
      track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' });
    }, 4500);
    return () => clearInterval(timer);
  }
}
