// Router + app shell.
import { COLLEGE } from './config.js';
import { store } from './store.js';
import { source } from './data/source.js';
import { icon, closeSheet, toast } from './ui.js';
import { startReminderLoop } from './notify.js';
import * as Home from './views/home.js';
import * as Attendance from './views/attendance.js';
import * as Calendar from './views/calendar.js';
import * as Settings from './views/settings.js';
import * as Timetable from './views/timetable.js';
import * as Gpa from './views/gpa.js';
import * as Friends from './views/friends.js';
import * as Holidays from './views/holidays.js';
import * as Login from './views/login.js';
import { renderFaculty, renderResults, renderCanteen } from './views/misc.js';

const TABS = [
  { route: 'home', icon: 'home', label: 'Home' },
  { route: 'attendance', icon: 'check', label: 'Attendance' },
  { route: 'calendar', icon: 'calendar', label: 'Calendar' },
  { route: 'settings', icon: 'settings', label: 'Settings' },
];

const ROUTES = {
  login: Login.render,
  home: Home.render,
  attendance: Attendance.render,
  subject: Attendance.renderSubject,
  calendar: Calendar.render,
  settings: Settings.render,
  timetable: Timetable.render,
  gpa: Gpa.render,
  friends: Friends.render,
  holidays: Holidays.render,
  faculty: renderFaculty,
  results: renderResults,
  canteen: renderCanteen,
};

const root = document.getElementById('view');
const nav = document.getElementById('nav');
let cleanup = null;

nav.innerHTML = TABS.map((t) => `<a href="#/${t.route}" data-r="${t.route}" aria-label="${t.label}">${icon(t.icon)}</a>`).join('');

async function route() {
  closeSheet();
  const [name = 'home', arg] = location.hash.replace(/^#\/?/, '').split('/');
  if (!store.loggedIn || !store.data) {
    if (name !== 'login') { location.replace('#/login'); return; }
  } else if (name === 'login') { location.replace('#/home'); return; }

  const fn = ROUTES[name] || ROUTES.home;
  const isTab = TABS.some((t) => t.route === name);
  document.body.classList.toggle('has-nav', isTab);
  nav.querySelectorAll('a').forEach((a) => a.classList.toggle('on', a.dataset.r === name));

  if (typeof cleanup === 'function') cleanup();
  root.scrollTop = 0; window.scrollTo(0, 0);
  root.classList.remove('enter'); void root.offsetWidth; root.classList.add('enter');
  cleanup = await fn(root, { code: arg && decodeURIComponent(arg) });
}

// Back buttons
document.addEventListener('click', (e) => {
  if (e.target.closest('[data-back]')) {
    if (history.length > 1) history.back(); else location.hash = '#/home';
  }
});

window.addEventListener('hashchange', route);

// Demo-mode ribbon
if (source.kind === 'demo') document.body.classList.add('demo');
document.title = COLLEGE.appName;

// Boot: show cached data immediately, refresh in background.
(async () => {
  await route();
  if (store.loggedIn && store.data) {
    const before = JSON.stringify(store.data);
    store.refresh().then(() => {
      if (JSON.stringify(store.data) === before) return;
      const name = location.hash.replace(/^#\/?/, '').split('/')[0];
      if (['home', 'attendance', 'calendar'].includes(name)) route();
    }).catch((e) => {
      if (e.code === 'AUTH') { store.logout(); location.hash = '#/login'; toast(e.message); }
      // offline: keep cached data silently
    });
  }
  startReminderLoop();
})();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
