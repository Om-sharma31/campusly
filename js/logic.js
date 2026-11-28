// Pure logic (no DOM): attendance maths, schedule lookups, GPA.
import { DAYS, DAY_LONG, ymd, parseYmd, toMin } from './ui.js';

export function attendanceRows(data) {
  return (data.attendance || []).map((a) => {
    const s = data.subjects?.[a.code] || {};
    const pct = a.total ? (a.attended / a.total) * 100 : 100;
    return { ...a, name: s.name || a.code, faculty: s.faculty || '', facultyId: s.facultyId || '', pct };
  });
}

export function overallPct(rows) {
  const att = rows.reduce((s, r) => s + r.attended, 0);
  const tot = rows.reduce((s, r) => s + r.total, 0);
  return tot ? (att / tot) * 100 : 100;
}

/**
 * How many classes can you skip and still stay ≥ required %, or how many
 * classes in a row you must attend to get back to it.
 */
export function bunkInfo(attended, total, requiredPct) {
  const r = requiredPct / 100;
  if (total === 0) return { safe: true, n: 0 };
  if (attended / total >= r) {
    const n = r === 0 ? Infinity : Math.floor((attended - r * total) / r);
    return { safe: true, n: Math.max(0, n) };
  }
  if (r >= 1) return { safe: false, n: Infinity };
  return { safe: false, n: Math.ceil((r * total - attended) / (1 - r)) };
}

/** Calendar entries that cover a given date (handles multi-day ranges). */
export function entriesOn(calendar, date) {
  const k = ymd(date);
  return (calendar || []).filter((e) => k >= e.date && k <= (e.end || e.date));
}
export const holidayOn = (calendar, date) => entriesOn(calendar, date).find((e) => e.type === 'holiday');

export function classesOn(data, date, timetable = data.timetable) {
  if (holidayOn(data.calendar, date)) return [];
  return (timetable?.[DAYS[date.getDay()]] || []).slice().sort((a, b) => toMin(a.start) - toMin(b.start));
}

/**
 * What the Home "Schedule" card should show: today's remaining classes, or —
 * once today's last class is over — the next day that has classes.
 */
export function homeSchedule(data, now = new Date()) {
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const today = classesOn(data, now);
  if (today.length && nowMin < toMin(today[today.length - 1].end)) {
    return { label: "Today's Schedule", isToday: true, classes: today, nowMin };
  }
  for (let i = 1; i <= 10; i++) {
    const d = new Date(now); d.setDate(d.getDate() + i);
    const cls = classesOn(data, d);
    if (cls.length) {
      return { label: i === 1 ? "Tomorrow's Schedule" : `${DAY_LONG[d.getDay()]}'s Schedule`, isToday: false, classes: cls, date: d };
    }
  }
  return { label: 'No upcoming classes', isToday: false, classes: [] };
}

export function nextEntry(calendar, from = new Date(), type) {
  const k = ymd(from);
  return (calendar || [])
    .filter((e) => (!type || e.type === type) && e.date > k)
    .sort((a, b) => a.date.localeCompare(b.date))[0];
}

export const rangeDays = (e) => e.end ? Math.round((parseYmd(e.end) - parseYmd(e.date)) / 86400000) + 1 : 1;

/** Free 1-hour gaps common to two timetables on one day (08:00–17:00). */
export function commonFree(a, b, dayStart = 8 * 60, dayEnd = 17 * 60) {
  const busy = [...a, ...b].map((c) => [toMin(c.start), toMin(c.end)]);
  const slots = [];
  for (let t = dayStart; t < dayEnd; t += 60) {
    if (!busy.some(([s, e]) => t < e && t + 60 > s)) slots.push(t);
  }
  // merge consecutive hours
  const merged = [];
  slots.forEach((t) => {
    const last = merged[merged.length - 1];
    if (last && last[1] === t) last[1] = t + 60; else merged.push([t, t + 60]);
  });
  return merged;
}

export function calcGpa(subjects, scale) {
  let cr = 0, pts = 0;
  subjects.forEach((s) => {
    const g = scale.find((x) => x.grade === s.grade);
    if (!g || !s.credits) return;
    cr += Number(s.credits); pts += Number(s.credits) * g.points;
  });
  return cr ? pts / cr : 0;
}
