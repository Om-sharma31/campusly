# Campusly — student companion app for any college

Schedule, attendance, calendar, holidays, faculty, GPA calculator, friends' schedules,
results and canteen menu, in one installable phone app (PWA). Modelled on the KIIT
student app, but built so **one config file** adapts it to any college.

![screens](docs/screens.png)

## Run it (2 minutes)

```bash
cd campusly
python -m http.server 8765        # or: npx serve .
```
Open http://localhost:8765 → sign in with **any** ID/password (demo mode).

On your phone: deploy the folder to **Cloudflare Pages / GitHub Pages / Netlify**, open the
link in Chrome → ⋮ → **Add to Home screen**. It opens full-screen like a real app and works offline.

## Features

| Screen | What it does |
|---|---|
| **Login** | Roll no. or college email + portal password. Password is never saved. |
| **Home** | Welcome, today's classes (switches to *Tomorrow's/Monday's schedule* after the last class, marks the live class **NOW**), Utilities, Events carousel, liquid attendance bars (red if below target) |
| **Attendance** | Highest / Overall / Lowest badges, per-subject cards with faculty, and **"you can skip N" / "attend next N"** for each subject |
| **Bunk planner** | Tap a subject → "if I attend X and skip Y" → projected % |
| **Calendar** | Month grid with holidays/exams/events, today card with countdown to next holiday, tap any day to see that day's classes, upcoming list |
| **Holiday list** | Grouped by month with painted banners, multi-day breaks show the range + day count |
| **Timetable** | Full week, room + faculty for every class |
| **GPA Calc** | Semester + branch presets, grade slider per subject, SGPA and CGPA tabs |
| **Friend Schedule** | Add by roll no. → where they are right now, their week, and **when you're both free** |
| **Faculty** | Searchable directory with cabin + tap-to-email |
| **My Results** | Subject-wise grades, SGPA per semester, CGPA |
| **Canteen** | Menu by category with veg filter |
| **Settings** | Name, roll, term, required %, class reminders, sync, feedback, privacy, terms, about, log out |

## Adapting it to a new college

1. **`js/config.js`** — college name, email domain, required attendance, grade scale,
   branches, GPA presets, which utilities appear. That's all most changes need.
2. **Data** — while building, edit `js/data/demo-data.js` to match the college (subjects,
   rooms, holidays). The shapes in that file are the contract for real data too.
3. **Real data** — see below, then set `dataSource: 'erp'` and `proxyUrl` in `config.js`.
4. **Re-theme** — change `--accent` and `--hero` at the top of `css/styles.css`.

## How the original app gets your data (and how this one can)

Apps like this usually don't have a special deal with the college. They do what your browser does:

1. You type your roll no. + portal password into the app.
2. The app (or its server) **logs in to the official portal for you**, gets the same session
   cookie your browser would get.
3. It opens the attendance / timetable / result pages with that cookie and **reads ("scrapes")
   the numbers out of the HTML**, or calls the hidden JSON endpoints the portal's own pages use.
4. It shows that in a nicer UI and caches it on your phone.

Friend schedules work because **timetables are per section**: the app only needs your friend's
section, then shows that section's timetable. It never needs their password.

`proxy/worker.js` is a ready-made version of step 2–3 as a free Cloudflare Worker:
- Password is used once and dropped; the portal cookie is **encrypted** into a token the phone keeps.
- No database, nothing stored on the server.
- You only fill in `adapter` — the login URL/field names and the pages to read. Find them by
  opening the portal on **your own account** in Chrome → F12 → **Network** tab.

### ⚠️ Do this the right way
- **Get permission.** Scraping a college portal without approval can break its terms of use,
  and a student app that collects passwords looks like phishing if it's not clearly unofficial.
  Best path: show the demo to the college's IT/ERP cell and ask for an official API or approval.
  Many colleges say yes to a student app that takes load off their portal.
- Keep the "Unofficial app" line on the login screen and use **your own name/logo**,
  not the college's, unless they approve it.
- Never log or store passwords. Never return a friend's attendance or marks.
- Rate-limit: sync on open + pull-to-refresh is plenty; don't hammer the portal.

## Reminders when the app is closed
Class reminders currently fire while the app is open or backgrounded. For reminders with
the app fully closed, either add Web Push (server sends a push 10 min before class) or wrap
the PWA as an Android app with Capacitor/TWA and use local scheduled notifications.

## Project layout
```
index.html, manifest.webmanifest, sw.js   app shell, install + offline
css/styles.css                             all styling
js/config.js                               ← per-college settings
js/data/demo-data.js                       sample data / data contract
js/data/source.js                          demo vs ERP data source
js/store.js                                state + offline cache
js/logic.js                                attendance maths, schedule, GPA
js/views/*.js                              one file per screen
proxy/worker.js                            Cloudflare Worker that talks to the portal
```
