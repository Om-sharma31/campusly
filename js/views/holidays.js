import { store } from '../store.js';
import { esc, pageHeader, MONTHS, DAY_LONG, parseYmd, ymd } from '../ui.js';
import { rangeDays } from '../logic.js';

// Each month gets its own painted-gradient banner (no image downloads needed).
const MONTH_ART = [
  ['#0f2747', '#5a9be0'], // Jan  winter sapphire
  ['#2a1d55', '#9a7fe8'], // Feb  amethyst
  ['#4a1238', '#e2589e'], // Mar  holi magenta
  ['#173f2c', '#6fcf86'], // Apr  new leaf
  ['#4d2f06', '#f0b23c'], // May  summer brass
  ['#0b3540', '#3dc2c9'], // Jun  monsoon teal
  ['#102f45', '#4fa3d9'], // Jul  rain blue
  ['#3d2a0a', '#e3b45a'], // Aug  independence gold
  ['#123a2f', '#45b58c'], // Sep  jade
  ['#4a1e0c', '#e8783a'], // Oct  festive saffron
  ['#2c1040', '#e0a841'], // Nov  diwali purple-gold
  ['#0d2236', '#9cc9f2'], // Dec  frost
];

export function render(root) {
  const list = (store.data.calendar || []).filter((e) => e.type === 'holiday').sort((a, b) => a.date.localeCompare(b.date));
  const groups = new Map();
  list.forEach((h) => {
    const d = parseYmd(h.date);
    const k = `${d.getFullYear()}-${d.getMonth()}`;
    if (!groups.has(k)) groups.set(k, { y: d.getFullYear(), m: d.getMonth(), items: [] });
    groups.get(k).items.push(h);
  });
  const todayK = ymd(new Date());
  const fmt = (s) => { const d = parseYmd(s); return `${d.getDate()} ${MONTHS[d.getMonth()].slice(0, 3)}, ${d.getFullYear()}`; };

  root.innerHTML = `
  <section class="page">
    ${pageHeader('Holiday List', { back: true })}
    ${[...groups.values()].map((g) => {
      const [c1, c2] = MONTH_ART[g.m];
      return `
      <div class="month-banner" id="m-${g.y}-${g.m}" style="--c1:${c1};--c2:${c2}">
        <svg viewBox="0 0 300 80" preserveAspectRatio="none" aria-hidden="true"><path d="M0 60 Q40 30 80 52 T160 44 T240 56 T300 40 V80 H0Z" fill="rgba(0,0,0,.25)"/><path d="M0 70 Q50 50 100 66 T200 60 T300 64 V80 H0Z" fill="rgba(0,0,0,.3)"/></svg>
        <b>${MONTHS[g.m]} ${g.y}</b>
      </div>
      ${g.items.map((h) => {
        const d = parseYmd(h.date);
        const past = (h.end || h.date) < todayK;
        const n = rangeDays(h);
        return `<div class="card hol ${past ? 'past' : ''}">
          <i class="cls-bar"></i>
          <div class="hol-date"><b>${String(d.getDate()).padStart(2, '0')}</b><span>${MONTHS[d.getMonth()].slice(0, 3).toUpperCase()}</span></div>
          <div class="hol-txt"><b>${esc(h.name)}</b>
            ${n > 1 ? `<span>${fmt(h.date)} - ${fmt(h.end)}</span><em>• ${n} Days</em>` : `<span>${DAY_LONG[d.getDay()]}</span>`}
          </div>
        </div>`;
      }).join('')}`;
    }).join('') || '<p class="empty">No holidays published yet.</p>'}
  </section>`;

  // jump to the current (or next) month
  const now = new Date();
  const target = [...groups.values()].find((g) => g.y > now.getFullYear() || (g.y === now.getFullYear() && g.m >= now.getMonth()));
  if (target) requestAnimationFrame(() => root.querySelector(`#m-${target.y}-${target.m}`)?.scrollIntoView({ block: 'start' }));
}
