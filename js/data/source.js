// ============================================================================
//  Data sources. The UI only ever talks to `source` — it never knows whether
//  data came from demo JSON or from the college ERP via your proxy.
// ============================================================================
import { COLLEGE } from '../config.js';
import * as D from './demo-data.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Built-in sample data. Any ID + any password logs in. */
class DemoSource {
  kind = 'demo';
  async login(id, password) {
    await wait(500);
    if (!id || !password) throw new Error('Enter your ID and password');
    return { token: 'demo-token', profile: { ...D.DEMO_PROFILE } };
  }
  async getProfile() { return { ...D.DEMO_PROFILE }; }
  async getSubjects() { return D.DEMO_SUBJECTS; }
  async getTimetable(section) { return D.DEMO_TIMETABLES[section] || D.DEMO_TIMETABLES.B4; }
  async getAttendance() { return D.DEMO_ATTENDANCE; }
  async getCalendar() { return D.DEMO_CALENDAR; }
  async getEvents() { return D.DEMO_EVENTS; }
  async getFaculty() { return D.DEMO_FACULTY; }
  async getResults() { return D.DEMO_RESULTS; }
  async getCanteen() { return D.DEMO_CANTEEN; }
  async lookupStudent(roll) {
    await wait(300);
    const hit = D.DEMO_DIRECTORY[roll.trim().toUpperCase()];
    if (!hit) throw new Error('No student found with that roll no. (demo: try RU-26-02544)');
    return { rollNo: roll.trim().toUpperCase(), ...hit };
  }
}

/**
 * Real data via your proxy (see /proxy/worker.js).
 * The password goes to the proxy ONCE at login; the app only keeps the
 * short-lived session token the proxy returns.
 */
class ErpSource {
  kind = 'erp';
  constructor(base) { this.base = base.replace(/\/$/, ''); }
  get token() { return localStorage.getItem('campusly.token'); }

  async call(path, opts = {}) {
    const res = await fetch(this.base + path, {
      ...opts,
      headers: {
        'Content-Type': 'application/json',
        ...(this.token ? { Authorization: `Bearer ${this.token}` } : {}),
        ...(opts.headers || {}),
      },
    });
    if (res.status === 401) {
      const err = new Error('Session expired — please log in again');
      err.code = 'AUTH';
      throw err;
    }
    if (!res.ok) throw new Error((await res.text()) || `Request failed (${res.status})`);
    return res.json();
  }

  login(id, password) { return this.call('/api/login', { method: 'POST', body: JSON.stringify({ id, password }) }); }
  getProfile() { return this.call('/api/profile'); }
  getSubjects() { return this.call('/api/subjects'); }
  getTimetable(section) { return this.call(`/api/timetable?section=${encodeURIComponent(section || '')}`); }
  getAttendance() { return this.call('/api/attendance'); }
  getCalendar() { return this.call('/api/calendar'); }
  getEvents() { return this.call('/api/events').catch(() => D.DEMO_EVENTS); }
  getFaculty() { return this.call('/api/faculty'); }
  getResults() { return this.call('/api/results'); }
  getCanteen() { return this.call('/api/canteen').catch(() => D.DEMO_CANTEEN); }
  lookupStudent(roll) { return this.call(`/api/student?roll=${encodeURIComponent(roll)}`); }
}

export const source = COLLEGE.dataSource === 'erp' && COLLEGE.proxyUrl
  ? new ErpSource(COLLEGE.proxyUrl)
  : new DemoSource();
