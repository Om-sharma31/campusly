// App state + offline cache. Data is cached in localStorage so the app opens
// instantly (and works offline); a background refresh then updates it.
import { COLLEGE } from './config.js';
import { source } from './data/source.js';

const K = (k) => `campusly.${k}`;
const read = (k, fallback) => {
  try { const v = localStorage.getItem(K(k)); return v == null ? fallback : JSON.parse(v); }
  catch { return fallback; }
};
const write = (k, v) => { try { localStorage.setItem(K(k), JSON.stringify(v)); } catch { /* storage full / private mode */ } };

export const store = {
  data: read('data', null),          // { profile, subjects, timetable, attendance, calendar, events, faculty, results, canteen }
  settings: read('settings', {
    requiredAttendance: COLLEGE.defaultRequiredAttendance,
    notifications: false,
  }),
  friends: read('friends', []),      // [{ rollNo, name, section }]
  gpa: read('gpa', null),            // GPA calculator state
  lastSynced: read('lastSynced', null),

  get loggedIn() { return !!localStorage.getItem('campusly.token'); },

  saveSettings() { write('settings', this.settings); },
  saveFriends() { write('friends', this.friends); },
  saveGpa() { write('gpa', this.gpa); },
  saveProfile() { write('data', this.data); },

  async login(id, password) {
    const { token, profile } = await source.login(id, password);
    localStorage.setItem('campusly.token', token);
    this.data = { ...(this.data || {}), profile };
    await this.refresh();
  },

  logout() {
    ['token', 'data', 'lastSynced', 'friends', 'gpa'].forEach((k) => localStorage.removeItem(K(k)));
    this.data = null; this.friends = []; this.gpa = null; this.lastSynced = null;
  },

  async refresh() {
    const profile = await source.getProfile();
    const [subjects, timetable, attendance, calendar, events, faculty, results, canteen] = await Promise.all([
      source.getSubjects(),
      source.getTimetable(profile.section),
      source.getAttendance(),
      source.getCalendar(),
      source.getEvents(),
      source.getFaculty(),
      source.getResults(),
      source.getCanteen(),
    ]);
    // keep a name the user edited locally
    const localName = this.data?.profile?.customName;
    this.data = { profile: { ...profile, customName: localName }, subjects, timetable, attendance, calendar, events, faculty, results, canteen };
    this.lastSynced = Date.now();
    write('data', this.data);
    write('lastSynced', this.lastSynced);
  },
};

export const displayName = () => store.data?.profile?.customName || store.data?.profile?.name || 'Student';
