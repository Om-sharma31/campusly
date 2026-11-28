import { store } from '../store.js';
import { esc, icon, pageHeader, fmtTime, toMin } from '../ui.js';

export const WEEK = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function dayList(timetable, subjects, day) {
  const cls = (timetable?.[day] || []).slice().sort((a, b) => toMin(a.start) - toMin(b.start));
  if (!cls.length) return `<p class="empty">No classes on ${day}.</p>`;
  return cls.map((c) => {
    const s = subjects?.[c.code] || {};
    return `<div class="card tt">
      <div class="tt-time"><b>${fmtTime(c.start).replace(' ', '<br>')}</b><span>${toMin(c.end) - toMin(c.start)} min</span></div>
      <div class="tt-body"><b>${esc(c.code)}</b><span>${esc(s.name || '')}</span>
        <small>${icon('pin')} ${esc(c.room)}${s.faculty ? ` · ${esc(s.faculty)}` : ''}</small></div>
    </div>`;
  }).join('');
}

export function render(root) {
  const { timetable, subjects, profile } = store.data;
  const jsDay = new Date().getDay();
  let day = WEEK[jsDay === 0 ? 0 : jsDay - 1];

  const draw = () => {
    root.innerHTML = `
    <section class="page">
      ${pageHeader('Timetable', { back: true })}
      <p class="hint">Section ${esc(profile.section)} · ${esc(profile.branch)}</p>
      <div class="tabs">${WEEK.map((d) => `<button class="tab ${d === day ? 'on' : ''}" data-d="${d}">${d}</button>`).join('')}</div>
      ${dayList(timetable, subjects, day)}
    </section>`;
    root.querySelectorAll('.tab').forEach((b) => b.addEventListener('click', () => { day = b.dataset.d; draw(); }));
  };
  draw();
}
