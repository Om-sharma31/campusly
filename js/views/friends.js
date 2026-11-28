import { store } from '../store.js';
import { source } from '../data/source.js';
import { esc, icon, pageHeader, openSheet, closeSheet, toast, fmtTime, toMin, DAYS } from '../ui.js';
import { classesOn, commonFree } from '../logic.js';
import { WEEK, dayList } from './timetable.js';

// Friend timetables are per SECTION, so we cache one timetable per section.
const ttCache = {};
async function sectionTT(section) {
  if (!ttCache[section]) ttCache[section] = await source.getTimetable(section);
  return ttCache[section];
}

function nowStatus(tt) {
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  const today = classesOn(store.data, now, tt);
  const cur = today.find((c) => m >= toMin(c.start) && m < toMin(c.end));
  if (cur) return { busy: true, text: `In ${cur.code} · ${cur.room} till ${fmtTime(cur.end)}` };
  const next = today.find((c) => toMin(c.start) > m);
  if (next) return { busy: false, text: `Free now · next ${next.code} at ${fmtTime(next.start)}` };
  return { busy: false, text: today.length ? 'Done for today' : 'No classes today' };
}

async function friendSheet(f) {
  const tt = await sectionTT(f.section);
  const jsDay = new Date().getDay();
  let day = WEEK[jsDay === 0 ? 0 : jsDay - 1];
  const sheet = openSheet('<div id="fs"></div>');
  const box = sheet.querySelector('#fs');
  const draw = () => {
    const target = new Date();
    target.setDate(target.getDate() + ((DAYS.indexOf(day) - target.getDay() + 7) % 7));
    const mine = classesOn(store.data, target);
    const theirs = classesOn(store.data, target, tt);
    const free = (mine.length || theirs.length) ? commonFree(mine, theirs) : [];
    box.innerHTML = `
      <h3>${esc(f.name)}</h3>
      <p class="muted">${esc(f.rollNo)} · Section ${esc(f.section)}</p>
      <div class="tabs">${WEEK.map((d) => `<button class="tab ${d === day ? 'on' : ''}" data-d="${d}">${d}</button>`).join('')}</div>
      ${free.length ? `<div class="free">${icon('people')} <span>Free together: ${free.map(([s, e]) => `<b>${fmtTime(`${Math.floor(s / 60)}:${s % 60}`)}–${fmtTime(`${Math.floor(e / 60)}:${e % 60}`)}</b>`).join(', ')}</span></div>` : ''}
      ${dayList(tt, store.data.subjects, day)}
      <button class="btn danger" id="rm">Remove friend</button>`;
    box.querySelectorAll('.tab').forEach((b) => b.onclick = () => { day = b.dataset.d; draw(); });
    box.querySelector('#rm').onclick = () => {
      store.friends = store.friends.filter((x) => x.rollNo !== f.rollNo); store.saveFriends(); closeSheet();
      location.hash = '#/friends'; window.dispatchEvent(new HashChangeEvent('hashchange'));
    };
  };
  draw();
}

export async function render(root) {
  const draw = async () => {
    const statuses = await Promise.all(store.friends.map(async (f) => nowStatus(await sectionTT(f.section))));
    root.innerHTML = `
    <section class="page">
      ${pageHeader('Friend Schedule', { back: true })}
      <form class="card add-friend" id="af">
        <input class="input" id="roll" placeholder="Friend's roll no." autocomplete="off" required>
        <button class="btn primary sm" type="submit">${icon('plus')} Add</button>
      </form>
      <p class="hint">Demo roll nos: RU-26-02544 · RU-26-02571 · RU-26-01102 · RU-26-03380</p>
      ${store.friends.map((f, i) => `
        <button class="card friend" data-i="${i}">
          <span class="avatar">${esc(f.name.split(' ').map((w) => w[0]).join('').slice(0, 2))}</span>
          <div><b>${esc(f.name)}</b><small>${esc(f.rollNo)} · ${esc(f.section)}</small>
          <span class="fstat ${statuses[i].busy ? 'f-busy' : 'f-free'}">${esc(statuses[i].text)}</span></div>
          ${icon('right')}
        </button>`).join('') || `<div class="empty-state">${icon('people')}<p>Add friends by roll number to see where they are and when you're both free.</p></div>`}
    </section>`;

    root.querySelector('#af').addEventListener('submit', async (e) => {
      e.preventDefault();
      const roll = root.querySelector('#roll').value.trim();
      if (!roll) return;
      if (store.friends.some((f) => f.rollNo.toUpperCase() === roll.toUpperCase())) return toast('Already in your list');
      try {
        const f = await source.lookupStudent(roll);
        store.friends.push({ rollNo: f.rollNo, name: f.name, section: f.section });
        store.saveFriends(); toast(`Added ${f.name}`); draw();
      } catch (err) { toast(err.message); }
    });
    root.querySelectorAll('.friend').forEach((b) => b.onclick = () => friendSheet(store.friends[+b.dataset.i]));
  };
  await draw();
}
