import { COLLEGE } from '../config.js';
import { store } from '../store.js';
import { esc, icon, pageHeader, openSheet, closeSheet, toast } from '../ui.js';
import { calcGpa } from '../logic.js';

const scale = [...COLLEGE.gradeScale].sort((a, b) => a.points - b.points); // F … O (left → right)
const DEFAULT_GRADE = (scale.find((g) => g.grade === 'A') || scale[Math.floor(scale.length / 2)]).grade;

function preset(branch, sem) {
  const list = COLLEGE.gpaPresets[`${branch}|${sem}`] || COLLEGE.gpaPresets[`default|${sem}`] || [];
  return list.map((s) => ({ name: s.short || s.name, credits: s.credits, grade: DEFAULT_GRADE }));
}

function state() {
  if (!store.gpa) {
    const p = store.data.profile;
    const sem = p.semester || 1;
    const branch = COLLEGE.branches.includes(p.branch) ? p.branch : COLLEGE.branches[0];
    store.gpa = { sem, branch, tab: 'sgpa', subjects: preset(branch, sem), cgpa: [] };
  }
  return store.gpa;
}

export function render(root) {
  const g = state();
  const save = () => store.saveGpa();

  const pickSheet = (title, opts, cur, onPick) => openSheet(`
    <h3>${esc(title)}</h3>
    <div class="pick">${opts.map((o) => `<button class="pick-i ${String(o) === String(cur) ? 'on' : ''}" data-v="${esc(o)}">${esc(o)}</button>`).join('')}</div>`, {
    onMount: (sh) => sh.querySelectorAll('.pick-i').forEach((b) => b.addEventListener('click', () => { onPick(b.dataset.v); closeSheet(); })),
  });

  const editSheet = (i) => {
    const s = i == null ? { name: '', credits: 3 } : g.subjects[i];
    openSheet(`
      <h3>${i == null ? 'Add subject' : 'Edit subject'}</h3>
      <label class="lbl">Subject</label><input class="input" id="sn" value="${esc(s.name)}" placeholder="e.g. DBMS" maxlength="30">
      <label class="lbl">Credits</label><input class="input" id="sc" type="number" min="0" max="10" step="0.5" value="${s.credits}">
      <button class="btn primary" id="ss">Save</button>`, {
      onMount: (sh) => {
        sh.querySelector('#sn').focus();
        sh.querySelector('#ss').onclick = () => {
          const name = sh.querySelector('#sn').value.trim() || 'Subject';
          const credits = Math.max(0, Number(sh.querySelector('#sc').value) || 0);
          if (i == null) g.subjects.push({ name, credits, grade: DEFAULT_GRADE });
          else Object.assign(g.subjects[i], { name, credits });
          save(); closeSheet(); draw();
        };
      },
    });
  };

  const sgpaView = () => {
    const sgpa = calcGpa(g.subjects, COLLEGE.gradeScale);
    return `
      <div class="card big-card"><small>SGPA</small><b>${sgpa.toFixed(2)}</b>
        <span>${g.subjects.reduce((a, s) => a + Number(s.credits || 0), 0)} credits</span></div>
      <div class="row-btns">
        <button class="btn primary sm" id="g-add">Add ${icon('plus')}</button>
        <button class="btn outline sm" id="g-reset">${icon('refresh')} Reset</button>
      </div>
      ${g.subjects.map((s, i) => {
        const idx = Math.max(0, scale.findIndex((x) => x.grade === s.grade));
        const pos = (idx / (scale.length - 1)) * 100;
        return `<div class="card gsub">
          <div class="gsub-top">
            <button class="icon-btn ghost accent-txt" data-edit="${i}" aria-label="Edit">${icon('edit')}</button>
            <b>${esc(s.name)}</b>
            <span class="muted">Credits: ${s.credits}</span>
            <button class="icon-btn ghost del" data-del="${i}" aria-label="Delete">${icon('trash')}</button>
          </div>
          <div class="gslider" style="--pos:${pos}%">
            <div class="gs-track">${scale.map((_, k) => `<i style="left:${(k / (scale.length - 1)) * 100}%"></i>`).join('')}<div class="gs-fill"></div></div>
            <div class="gs-thumb">${esc(s.grade)}</div>
            <input type="range" min="0" max="${scale.length - 1}" step="1" value="${idx}" data-grade="${i}" aria-label="Grade for ${esc(s.name)}">
          </div>
          <div class="gs-labels">${scale.map((x, k) => `<span style="left:${(k / (scale.length - 1)) * 100}%">${esc(x.grade)}</span>`).join('')}</div>
        </div>`;
      }).join('') || '<p class="empty">No subjects — tap Add.</p>'}`;
  };

  const cgpaView = () => {
    const rows = Array.from({ length: g.sem }, (_, k) => g.cgpa[k] || { sgpa: '', credits: '' });
    const valid = rows.filter((r) => r.sgpa !== '' && Number(r.credits) > 0);
    const totalCr = valid.reduce((a, r) => a + Number(r.credits), 0);
    const cgpa = totalCr ? valid.reduce((a, r) => a + Number(r.sgpa) * Number(r.credits), 0) / totalCr : 0;
    return `
      <div class="card big-card"><small>CGPA</small><b>${cgpa.toFixed(2)}</b><span>${totalCr} credits over ${valid.length} sem</span></div>
      <p class="hint">Enter each semester's SGPA and credits.</p>
      ${rows.map((r, k) => `
        <div class="card crow">
          <b>Sem ${k + 1}</b>
          <label>SGPA<input class="input sm" inputmode="decimal" data-c="${k}" data-f="sgpa" value="${esc(r.sgpa)}" placeholder="0.00"></label>
          <label>Credits<input class="input sm" inputmode="decimal" data-c="${k}" data-f="credits" value="${esc(r.credits)}" placeholder="20"></label>
        </div>`).join('')}
      <button class="btn outline" id="g-pull">Use SGPA from calculator for Sem ${g.sem}</button>`;
  };

  function draw() {
    root.innerHTML = `
    <section class="page">
      ${pageHeader('GPA Calc', { back: true, action: `<button class="icon-btn danger" id="g-info" aria-label="Grading info">${icon('info')}</button>` })}
      <div class="hero gpa-hero">
        <button id="g-sem"><span>Semester ${g.sem}</span>${icon('down')}</button>
        <button id="g-branch" class="sub"><span>Branch: ${esc(g.branch)}</span>${icon('down')}</button>
      </div>
      <div class="seg">
        <button class="${g.tab === 'sgpa' ? 'on' : ''}" data-tab="sgpa">SGPA</button>
        <button class="${g.tab === 'cgpa' ? 'on' : ''}" data-tab="cgpa">CGPA</button>
      </div>
      ${g.tab === 'sgpa' ? sgpaView() : cgpaView()}
    </section>`;

    const $ = (s) => root.querySelector(s);
    root.querySelectorAll('[data-tab]').forEach((b) => b.onclick = () => { g.tab = b.dataset.tab; save(); draw(); });
    $('#g-sem').onclick = () => pickSheet('Semester', Array.from({ length: COLLEGE.totalSemesters }, (_, i) => i + 1), g.sem, (v) => {
      g.sem = +v; g.subjects = preset(g.branch, g.sem); save(); draw();
    });
    $('#g-branch').onclick = () => pickSheet('Branch', COLLEGE.branches, g.branch, (v) => {
      g.branch = v; g.subjects = preset(g.branch, g.sem); save(); draw();
    });
    $('#g-info').onclick = () => openSheet(`
      <h3>How it's calculated</h3>
      <p class="muted">SGPA = Σ(credits × grade points) ÷ Σ credits</p>
      <div class="scale-tbl">${[...scale].reverse().map((x) => `<span>${esc(x.grade)}</span><b>${x.points}</b>`).join('')}</div>
      <p class="muted">Grade points follow your college's scale (edit in config.js).</p>
      <button class="btn" data-close>Got it</button>`);

    if (g.tab === 'sgpa') {
      $('#g-add').onclick = () => editSheet(null);
      $('#g-reset').onclick = () => { g.subjects = preset(g.branch, g.sem); save(); draw(); toast('Reset to semester subjects'); };
      root.querySelectorAll('[data-edit]').forEach((b) => b.onclick = () => editSheet(+b.dataset.edit));
      root.querySelectorAll('[data-del]').forEach((b) => b.onclick = () => { g.subjects.splice(+b.dataset.del, 1); save(); draw(); });
      root.querySelectorAll('[data-grade]').forEach((inp) => inp.addEventListener('input', () => {
        const i = +inp.dataset.grade;
        g.subjects[i].grade = scale[+inp.value].grade;
        const wrap = inp.closest('.gslider');
        wrap.style.setProperty('--pos', `${(+inp.value / (scale.length - 1)) * 100}%`);
        wrap.querySelector('.gs-thumb').textContent = g.subjects[i].grade;
        root.querySelector('.big-card b').textContent = calcGpa(g.subjects, COLLEGE.gradeScale).toFixed(2);
        save();
      }));
    } else {
      root.querySelectorAll('[data-c]').forEach((inp) => inp.addEventListener('change', () => {
        const k = +inp.dataset.c;
        g.cgpa[k] = { ...(g.cgpa[k] || { sgpa: '', credits: '' }), [inp.dataset.f]: inp.value.trim() };
        save(); draw();
      }));
      $('#g-pull').onclick = () => {
        g.cgpa[g.sem - 1] = {
          sgpa: calcGpa(g.subjects, COLLEGE.gradeScale).toFixed(2),
          credits: String(g.subjects.reduce((a, s) => a + Number(s.credits || 0), 0)),
        };
        save(); draw();
      };
    }
  }
  draw();
}
