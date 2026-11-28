// Faculty directory, Results, Canteen.
import { COLLEGE } from '../config.js';
import { store } from '../store.js';
import { esc, icon, pageHeader } from '../ui.js';
import { calcGpa } from '../logic.js';

export function renderFaculty(root) {
  const all = store.data.faculty || [];
  root.innerHTML = `
  <section class="page">
    ${pageHeader('Faculty', { back: true })}
    <label class="search">${icon('search')}<input id="q" placeholder="Search name, department or room" autocomplete="off"></label>
    <div id="fl"></div>
  </section>`;
  const list = root.querySelector('#fl');
  const draw = (q = '') => {
    const t = q.toLowerCase();
    const rows = all.filter((f) => !t || [f.name, f.dept, f.room].join(' ').toLowerCase().includes(t))
      .sort((a, b) => a.name.replace(/^(Dr|Prof)\.\s*/, '').localeCompare(b.name.replace(/^(Dr|Prof)\.\s*/, '')));
    list.innerHTML = rows.map((f) => `
      <div class="card fac">
        <h3>${esc(f.name)}</h3>
        ${f.dept ? `<p>Department: ${esc(f.dept)}</p>` : ''}
        <p>Faculty Room: ${esc(f.room)}</p>
        <p>Email: <a href="mailto:${esc(f.email)}">${esc(f.email)}</a></p>
      </div>`).join('') || '<p class="empty">No match.</p>';
  };
  root.querySelector('#q').addEventListener('input', (e) => draw(e.target.value));
  draw();
}

export function renderResults(root) {
  const res = (store.data.results || []).slice().sort((a, b) => b.semester - a.semester);
  const published = res.filter((r) => r.published);
  const totalCr = published.reduce((a, r) => a + r.subjects.reduce((x, s) => x + s.credits, 0), 0);
  const cgpa = totalCr ? published.reduce((a, r) => a + calcGpa(r.subjects, COLLEGE.gradeScale) * r.subjects.reduce((x, s) => x + s.credits, 0), 0) / totalCr : 0;

  root.innerHTML = `
  <section class="page">
    ${pageHeader('My Results', { back: true })}
    ${published.length ? `<div class="hero res-hero"><div><small>CGPA</small><b>${cgpa.toFixed(2)}</b></div><div><small>Credits earned</small><b>${totalCr}</b></div></div>` : ''}
    ${res.map((r) => r.published ? `
      <div class="card res">
        <div class="res-top"><h3>Semester ${r.semester}</h3><span class="sg">SGPA <b>${calcGpa(r.subjects, COLLEGE.gradeScale).toFixed(2)}</b></span></div>
        ${r.subjects.map((s) => `
          <div class="res-row ${s.grade === 'F' ? 'fail' : ''}">
            <div><b>${esc(s.code)}</b><span>${esc(s.name)}</span></div>
            <small>${s.credits} cr</small><em class="grade">${esc(s.grade)}</em>
          </div>`).join('')}
      </div>` : `
      <div class="card empty-state">${icon('trophy')}<p>Semester ${r.semester} results aren't published yet.</p>
        <a class="btn outline sm" href="#/gpa">Predict with GPA Calc</a></div>`).join('') || '<p class="empty">No results yet.</p>'}
  </section>`;
}

export function renderCanteen(root) {
  const menu = store.data.canteen || [];
  let cat = 'All', vegOnly = false;
  const draw = () => {
    root.innerHTML = `
    <section class="page">
      ${pageHeader('Canteen', { back: true, action: `<button class="pill-btn sm ${vegOnly ? 'on' : ''}" id="veg"><i class="veg-dot"></i> Veg only</button>` })}
      <div class="tabs scroll">${['All', ...menu.map((m) => m.cat)].map((c) => `<button class="tab ${c === cat ? 'on' : ''}" data-c="${esc(c)}">${esc(c)}</button>`).join('')}</div>
      ${menu.filter((m) => cat === 'All' || m.cat === cat).map((m) => {
        const items = m.items.filter(([, , veg]) => !vegOnly || veg);
        if (!items.length) return '';
        return `<h2>${esc(m.cat)}</h2><div class="card menu">${items.map(([n, p, veg]) => `
          <div class="menu-row"><i class="${veg ? 'veg-dot' : 'nonveg-dot'}"></i><span>${esc(n)}</span><b>₹${p}</b></div>`).join('')}</div>`;
      }).join('')}
      <p class="hint">Prices as listed by the canteen. Ask at the counter for today's specials.</p>
    </section>`;
    root.querySelectorAll('[data-c]').forEach((b) => b.onclick = () => { cat = b.dataset.c; draw(); });
    root.querySelector('#veg').onclick = () => { vegOnly = !vegOnly; draw(); };
  };
  draw();
}
