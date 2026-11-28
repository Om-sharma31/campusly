import { COLLEGE } from '../config.js';
import { store, displayName } from '../store.js';
import { esc, icon, pageHeader, openSheet, closeSheet, toast } from '../ui.js';
import { openRequiredSheet } from './attendance.js';
import { enableReminders } from '../notify.js';

const row = (ic, label, value, { id, edit, toggle, on, href } = {}) => {
  const tag = href ? 'a' : 'button';
  return `<${tag} class="set-row" ${id ? `id="${id}"` : ''} ${href ? `href="${href}"` : ''}>
    ${icon(ic, 'set-ic')}
    <div><small>${esc(label)}</small><b>${esc(value)}</b></div>
    ${edit ? icon('edit', 'set-edit') : ''}
    ${toggle ? `<span class="switch ${on ? 'on' : ''}"><i></i></span>` : ''}
  </${tag}>`;
};

const TEXT = {
  privacy: `<h3>Privacy Policy</h3>
    <p>${esc(COLLEGE.appName)} is an unofficial student app. Your college password is used only once, to sign in to the college portal, and is <b>never stored</b> on this phone or on any server.</p>
    <p>Your timetable, attendance and results are cached <b>only on this device</b> so the app works offline. Logging out deletes them.</p>
    <p>We don't sell data, show third-party ads, or track you.</p>`,
  terms: `<h3>Terms of Service</h3>
    <p>${esc(COLLEGE.appName)} is not affiliated with or endorsed by ${esc(COLLEGE.collegeName)}. Data is shown as-is from the college portal and may be delayed or incorrect — the official portal is always the final word for attendance, results and exam schedules.</p>
    <p>Use the app responsibly and don't share your login with anyone.</p>`,
  about: `<h3>About ${esc(COLLEGE.appName)}</h3>
    <p>A faster, nicer way to see your schedule, attendance, calendar and grades at ${esc(COLLEGE.collegeName)}.</p>
    <p class="muted">Version 1.0 · Built by students, for students.</p>`,
};

export function render(root) {
  const p = store.data.profile;
  const s = store.settings;
  const term = s.termOverride || `${p.year || COLLEGE.currentTerm.year} · ${p.term || COLLEGE.currentTerm.name}`;
  const synced = store.lastSynced ? new Date(store.lastSynced).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }) : 'Never';

  root.innerHTML = `
  <section class="page">
    ${pageHeader('Settings')}
    <div class="set-list">
      ${row('user', 'Name', displayName(), { id: 's-name', edit: true })}
      ${row('id', 'Roll No', p.rollNo)}
      ${row('cap', 'Branch & Section', `${p.branch} · ${p.section}`)}
      ${row('calendar', 'Year & Term', term, { id: 's-term', edit: true })}
      ${row('scale', 'Required Attendance', `${s.requiredAttendance}%`, { id: 's-req', edit: true })}
      ${row('bell', 'Class Reminders', s.notifications ? `${COLLEGE.reminderMinutesBefore} min before class` : 'Disabled', { id: 's-notif', toggle: true, on: s.notifications })}
      ${row('refresh', 'Sync data', `Last synced: ${synced}`, { id: 's-sync' })}
      ${row('chat', 'FeedBack', 'Submit your feedback', { href: `mailto:${COLLEGE.supportEmail}?subject=${encodeURIComponent(COLLEGE.appName + ' feedback')}` })}
      ${row('shield', 'Privacy Policy', 'Read our privacy policy', { id: 's-privacy' })}
      ${row('doc', 'Terms Of Service', 'Read our terms of service', { id: 's-terms' })}
      ${row('info', 'About App', 'Know more about this app', { id: 's-about' })}
      ${row('logout', 'Log out', 'Remove your data from this phone', { id: 's-logout' })}
    </div>
  </section>`;

  const $ = (id) => root.querySelector(id);
  $('#s-name').onclick = () => openSheet(`
      <h3>Display name</h3>
      <input class="input" id="nm" value="${esc(displayName())}" maxlength="40">
      <button class="btn primary" id="nm-save">Save</button>`, {
    onMount: (sh) => {
      sh.querySelector('#nm').focus();
      sh.querySelector('#nm-save').onclick = () => {
        const v = sh.querySelector('#nm').value.trim();
        store.data.profile.customName = v || undefined; store.saveProfile(); closeSheet(); render(root);
      };
    },
  });
  $('#s-term').onclick = () => openSheet(`
      <h3>Year & Term</h3>
      <input class="input" id="tm" value="${esc(term)}" placeholder="2026 · Odd Sem">
      <button class="btn primary" id="tm-save">Save</button>`, {
    onMount: (sh) => {
      sh.querySelector('#tm-save').onclick = () => {
        s.termOverride = sh.querySelector('#tm').value.trim() || undefined; store.saveSettings(); closeSheet(); render(root);
      };
    },
  });
  $('#s-req').onclick = () => openRequiredSheet(() => render(root));
  $('#s-notif').onclick = async () => {
    if (!s.notifications) {
      const ok = await enableReminders();
      if (!ok) return toast('Notifications are blocked in your browser settings');
    }
    s.notifications = !s.notifications; store.saveSettings(); render(root);
    toast(s.notifications ? 'Class reminders on' : 'Class reminders off');
  };
  $('#s-sync').onclick = async () => {
    toast('Syncing…');
    try { await store.refresh(); render(root); toast('Up to date'); } catch (e) { toast(e.message); }
  };
  $('#s-privacy').onclick = () => openSheet(`${TEXT.privacy}<button class="btn" data-close>Close</button>`);
  $('#s-terms').onclick = () => openSheet(`${TEXT.terms}<button class="btn" data-close>Close</button>`);
  $('#s-about').onclick = () => openSheet(`${TEXT.about}<button class="btn" data-close>Close</button>`);
  $('#s-logout').onclick = () => openSheet(`
      <h3>Log out?</h3><p class="muted">Your cached timetable, attendance and friends list will be removed from this phone.</p>
      <button class="btn danger" id="lo">Log out</button><button class="btn" data-close>Cancel</button>`, {
    onMount: (sh) => { sh.querySelector('#lo').onclick = () => { store.logout(); closeSheet(); location.hash = '#/login'; }; },
  });
}
