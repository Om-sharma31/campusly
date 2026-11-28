// Class reminders: "PHY in B-204 starts in 10 min".
// Works while the app is open or in the background on Android/Chrome.
// For reminders when the app is fully closed you need Web Push (server) or
// a native wrapper — see README → "Reminders when the app is closed".
import { COLLEGE } from './config.js';
import { store } from './store.js';
import { classesOn } from './logic.js';
import { toMin, fmtTime } from './ui.js';

export async function enableReminders() {
  if (!('Notification' in window)) return false;
  if (Notification.permission === 'granted') return true;
  return (await Notification.requestPermission()) === 'granted';
}

async function show(title, body, tag) {
  const reg = await navigator.serviceWorker?.getRegistration();
  if (reg) reg.showNotification(title, { body, tag, icon: 'icons/icon.svg', badge: 'icons/icon.svg' });
  else new Notification(title, { body, tag });
}

export function startReminderLoop() {
  const tick = () => {
    if (!store.settings.notifications || !store.data || Notification?.permission !== 'granted') return;
    const now = new Date();
    const nowMin = now.getHours() * 60 + now.getMinutes();
    const lead = COLLEGE.reminderMinutesBefore;
    classesOn(store.data, now).forEach((c) => {
      const diff = toMin(c.start) - nowMin;
      const key = `campusly.notified.${now.toDateString()}.${c.code}.${c.start}`;
      if (diff <= lead && diff >= 0 && !localStorage.getItem(key)) {
        localStorage.setItem(key, '1');
        const name = store.data.subjects?.[c.code]?.name || c.code;
        show(`${c.code} in ${c.room}`, `${name} starts at ${fmtTime(c.start)} (in ${diff} min)`, key);
      }
    });
  };
  tick();
  setInterval(tick, 30_000);
}
