// Offline app shell. Bump VERSION whenever you change any app file.
const VERSION = 'campusly-v2';
const SHELL = [
  './', 'index.html', 'manifest.webmanifest', 'css/styles.css', 'icons/icon.svg',
  'js/app.js', 'js/config.js', 'js/store.js', 'js/ui.js', 'js/logic.js', 'js/notify.js',
  'js/data/source.js', 'js/data/demo-data.js',
  'js/views/home.js', 'js/views/attendance.js', 'js/views/calendar.js', 'js/views/settings.js',
  'js/views/timetable.js', 'js/views/gpa.js', 'js/views/friends.js', 'js/views/holidays.js',
  'js/views/login.js', 'js/views/misc.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
    .then(() => self.clients.claim()));
});

// App files: cache-first. API calls (your proxy) are never cached here —
// the app keeps its own data cache in localStorage.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  e.respondWith(caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
    const copy = res.clone();
    caches.open(VERSION).then((c) => c.put(e.request, copy));
    return res;
  })));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil(self.clients.matchAll({ type: 'window' }).then((list) =>
    list.length ? list[0].focus() : self.clients.openWindow('./#/home')));
});
