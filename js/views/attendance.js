import { store } from '../store.js';
import { esc, icon, pageHeader, wavyLine, wavyBadge, openSheet, closeSheet, toast } from '../ui.js';
import { attendanceRows, overallPct, bunkInfo } from '../logic.js';

const statusLine = (r, req) => {
  const b = bunkInfo(r.attended, r.total, req);
  if (b.safe) return b.n > 0
    ? `<p class="status ok">${icon('check')}<span>You can skip <b>${b.n}</b> class${b.n === 1 ? '' : 'es'} and stay ≥ ${req}%</span></p>`
    : `<p class="status warn">${icon('info')}<span>On the edge — don't skip the next class</span></p>`;
  return `<p class="status bad">${icon('info')}<span>Attend the next <b>${b.n}</b> class${b.n === 1 ? '' : 'es'} to reach ${req}%</span></p>`;
};

export function openRequiredSheet(onSave) {
  let v = store.settings.requiredAttendance;
  openSheet(`
    <h3>Required attendance</h3>
    <p class="muted">Classes-to-skip and warnings are calculated against this.</p>
    <div class="big-num"><b id="ra-val">${v}</b>%</div>
    <input id="ra" type="range" min="50" max="100" step="5" value="${v}" class="range">
    <button class="btn primary" id="ra-save">Save</button>`, {
    onMount: (s) => {
      s.querySelector('#ra').addEventListener('input', (e) => { v = +e.target.value; s.querySelector('#ra-val').textContent = v; });
      s.querySelector('#ra-save').addEventListener('click', () => {
        store.settings.requiredAttendance = v; store.saveSettings(); closeSheet(); toast(`Required attendance set to ${v}%`); onSave?.();
      });
    },
  });
}

export function render(root) {
  const req = store.settings.requiredAttendance;
  const rows = attendanceRows(store.data);
  const pcts = rows.map((r) => r.pct);
  const hi = pcts.length ? Math.max(...pcts) : 0;
  const lo = pcts.length ? Math.min(...pcts) : 0;

  root.innerHTML = `
  <section class="page">
    ${pageHeader('Attendance', { action: `<button class="icon-btn accent" id="att-set" aria-label="Attendance settings">${icon('settings')}</button>` })}
    <div class="hero badges">
      ${wavyBadge(hi, 'Highest')}${wavyBadge(overallPct(rows), 'Overall')}${wavyBadge(lo, 'Lowest')}
    </div>
    <p class="hint">Target: ${req}% · tap a subject for the bunk planner</p>
    ${rows.map((r) => `
      <a class="card sub-card ${r.pct < req ? 'below' : ''}" href="#/subject/${encodeURIComponent(r.code)}">
        <div class="sub-top"><h3>${esc(r.name)}</h3>${icon('right')}</div>
        <p>Attendance: ${r.attended}/${r.total}</p>
        ${wavyLine(r.pct)}
        <p>Percentage: ${r.pct.toFixed(2)}%</p>
        <p>Faculty: ${esc(r.faculty)}${r.facultyId ? `(${esc(r.facultyId)})` : ''}</p>
        ${statusLine(r, req)}
      </a>`).join('')}
  </section>`;
  root.querySelector('#att-set').addEventListener('click', () => openRequiredSheet(() => render(root)));
}

export function renderSubject(root, { code }) {
  const req = store.settings.requiredAttendance;
  const r = attendanceRows(store.data).find((x) => x.code === code);
  if (!r) { root.innerHTML = `${pageHeader('Subject', { back: true })}<p class="empty">Subject not found.</p>`; return; }
  let skip = 0, attend = 0;

  const draw = () => {
    const a = r.attended + attend, t = r.total + attend + skip;
    const pct = t ? (a / t) * 100 : 100;
    root.querySelector('#proj').innerHTML = `
      ${wavyBadge(pct, 'Projected')}
      <p class="proj-line">${a}/${t} classes → <b class="${pct < req ? 'bad' : 'ok'}">${pct.toFixed(2)}%</b></p>
      ${statusLine({ attended: a, total: t }, req)}`;
    root.querySelector('#skip-n').textContent = skip;
    root.querySelector('#att-n').textContent = attend;
  };

  root.innerHTML = `
  <section class="page">
    ${pageHeader(r.code, { back: true })}
    <div class="card subj-card">
      <h3>${esc(r.name)}</h3>
      <p class="muted">${esc(r.faculty)}${r.facultyId ? ` · ${esc(r.facultyId)}` : ''}</p>
      <p>Right now: ${r.attended}/${r.total} · <b>${r.pct.toFixed(2)}%</b></p>
      ${wavyLine(r.pct)}
    </div>
    <h2>Bunk planner</h2>
    <div class="card planner">
      <div class="stepper"><span>If I <b>attend</b></span>
        <button data-d="attend" data-v="-1" aria-label="fewer">−</button><b id="att-n">0</b><button data-d="attend" data-v="1" aria-label="more">+</button></div>
      <div class="stepper"><span>…and <b>skip</b></span>
        <button data-d="skip" data-v="-1" aria-label="fewer">−</button><b id="skip-n">0</b><button data-d="skip" data-v="1" aria-label="more">+</button></div>
      <div id="proj" class="proj"></div>
    </div>
  </section>`;
  root.querySelectorAll('.stepper button').forEach((b) => b.addEventListener('click', () => {
    const v = +b.dataset.v;
    if (b.dataset.d === 'skip') skip = Math.max(0, skip + v); else attend = Math.max(0, attend + v);
    draw();
  }));
  draw();
}
