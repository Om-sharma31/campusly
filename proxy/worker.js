// ============================================================================
//  Campusly ERP proxy — Cloudflare Worker (free tier is plenty).
//
//  WHY a proxy?  The college portal (ERP) is a website, not an API:
//   • browsers block the app from calling it directly (CORS)
//   • it speaks cookies + HTML, the app wants clean JSON
//
//  HOW it works (stateless, nothing stored):
//   1. App POSTs {id, password} to /api/login
//   2. Worker logs in to the portal exactly like a browser would and receives
//      the portal's session cookie
//   3. Worker ENCRYPTS that cookie (AES-GCM, key = SECRET env var) and returns
//      it to the app as the "token". The password is dropped immediately.
//   4. Later calls send the token; the worker decrypts it, calls the portal
//      page/endpoint with that cookie, parses it, returns JSON.
//   5. When the portal session expires the worker returns 401 → app asks
//      the student to log in again.
//
//  ⚠️  Only point this at a portal you have PERMISSION to use this way
//      (ideally ask the college's IT cell for an official API — see README).
//
//  Deploy:   npm i -g wrangler  →  wrangler login  →  wrangler secret put SECRET
//            →  wrangler deploy
// ============================================================================

// ---- 1. Fill these in for YOUR college ------------------------------------
const PORTAL = 'https://erp.example-college.ac.in';       // portal base URL
const ALLOWED_ORIGINS = ['https://campusly.pages.dev', 'http://localhost:8765'];

// ---- 2. Portal adapter: the ONLY part that changes per college -------------
//  Open the portal in Chrome on YOUR OWN account → DevTools (F12) → Network
//  tab → log in / open the attendance page, and note:
//    • which request logs you in (URL, form field names, any hidden token)
//    • which request returns attendance / timetable / results
//  Then replace the placeholders below.
const adapter = {
  async login(id, password) {
    // Many portals need a hidden CSRF token from the login page first.
    const page = await fetch(`${PORTAL}/login`, { redirect: 'manual' });
    const cookie = collectCookies(page);
    const html = await page.text();
    const csrf = (html.match(/name="__RequestVerificationToken"[^>]*value="([^"]+)"/) || [])[1] || '';

    const res = await fetch(`${PORTAL}/login`, {                 // TODO: real login URL
      method: 'POST',
      redirect: 'manual',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded', Cookie: cookie },
      body: new URLSearchParams({ username: id, password, __RequestVerificationToken: csrf }), // TODO: real field names
    });
    const session = mergeCookies(cookie, collectCookies(res));
    // TODO: detect failure the way the portal shows it (status, redirect, error text)
    if (res.status === 200 && /invalid|incorrect/i.test(await res.text())) throw new HttpError(401, 'Wrong ID or password');
    return session;
  },

  async profile(s) {
    const html = await portalGet(s, '/student/profile');          // TODO
    return {
      name: pick(html, /Student Name\s*:?\s*<[^>]*>([^<]+)/i),
      rollNo: pick(html, /Roll No\.?\s*:?\s*<[^>]*>([^<]+)/i),
      email: pick(html, /Email\s*:?\s*<[^>]*>([^<]+)/i),
      branch: pick(html, /Branch\s*:?\s*<[^>]*>([^<]+)/i),
      semester: Number(pick(html, /Semester\s*:?\s*<[^>]*>(\d+)/i)) || 1,
      section: pick(html, /Section\s*:?\s*<[^>]*>([^<]+)/i),
      year: new Date().getFullYear(),
      term: 'Odd Sem',
    };
  },

  async attendance(s) {
    // If the portal has a JSON endpoint (check Network → Fetch/XHR) use it:
    //   const j = await portalJson(s, '/api/attendance'); return j.map(...)
    const html = await portalGet(s, '/student/attendance');       // TODO
    // Example: rows like <tr><td>PHY</td><td>Engineering Physics</td><td>33</td><td>36</td></tr>
    return [...html.matchAll(/<tr>\s*<td>([^<]+)<\/td>\s*<td>[^<]*<\/td>\s*<td>(\d+)<\/td>\s*<td>(\d+)<\/td>/g)]
      .map(([, code, attended, total]) => ({ code: code.trim(), attended: +attended, total: +total }));
  },

  async subjects(s) { /* code → { name, faculty, facultyId } */ return {}; },          // TODO
  async timetable(s, section) { /* { Mon:[{code,start,end,room}], … } */ return {}; }, // TODO
  async calendar(s) { /* [{ date:'YYYY-MM-DD', end?, name, type }] */ return []; },     // TODO
  async faculty(s) { /* [{ name, dept, room, email }] */ return []; },                  // TODO
  async results(s) { /* [{ semester, published, subjects:[{code,name,credits,grade}] }] */ return []; }, // TODO
  async student(s, roll) {
    // Friend lookup only needs NAME + SECTION — never return a friend's
    // attendance or marks.
    throw new HttpError(404, 'Friend lookup not set up yet');                           // TODO
  },
};

// ---- 3. Router (no need to touch) -----------------------------------------
export default {
  async fetch(req, env) {
    const origin = req.headers.get('Origin') || '';
    const cors = {
      'Access-Control-Allow-Origin': ALLOWED_ORIGINS.includes(origin) ? origin : ALLOWED_ORIGINS[0],
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      Vary: 'Origin',
    };
    if (req.method === 'OPTIONS') return new Response(null, { headers: cors });

    const json = (data, status = 200) => new Response(JSON.stringify(data), { status, headers: { ...cors, 'Content-Type': 'application/json' } });
    const url = new URL(req.url);
    try {
      if (url.pathname === '/api/login' && req.method === 'POST') {
        const { id, password } = await req.json();
        if (!id || !password) throw new HttpError(400, 'Missing ID or password');
        const session = await adapter.login(String(id).trim(), String(password));
        const token = await encrypt(env.SECRET, JSON.stringify({ c: session, t: Date.now() }));
        return json({ token, profile: await adapter.profile(session) });
      }

      const session = await sessionFrom(req, env);
      switch (url.pathname) {
        case '/api/profile': return json(await adapter.profile(session));
        case '/api/subjects': return json(await adapter.subjects(session));
        case '/api/timetable': return json(await adapter.timetable(session, url.searchParams.get('section')));
        case '/api/attendance': return json(await adapter.attendance(session));
        case '/api/calendar': return json(await adapter.calendar(session));
        case '/api/faculty': return json(await adapter.faculty(session));
        case '/api/results': return json(await adapter.results(session));
        case '/api/student': return json(await adapter.student(session, url.searchParams.get('roll') || ''));
        default: throw new HttpError(404, 'Not found');
      }
    } catch (e) {
      // Never log request bodies — they contain passwords.
      return new Response(e.message || 'Error', { status: e.status || 500, headers: cors });
    }
  },
};

// ---- helpers ----------------------------------------------------------------
class HttpError extends Error { constructor(status, msg) { super(msg); this.status = status; } }

async function sessionFrom(req, env) {
  const auth = req.headers.get('Authorization') || '';
  if (!auth.startsWith('Bearer ')) throw new HttpError(401, 'Not logged in');
  try {
    const { c, t } = JSON.parse(await decrypt(env.SECRET, auth.slice(7)));
    if (Date.now() - t > 1000 * 60 * 60 * 24 * 7) throw new Error('old');
    return c;
  } catch { throw new HttpError(401, 'Session expired'); }
}

async function portalGet(session, path) {
  const res = await fetch(PORTAL + path, { headers: { Cookie: session }, redirect: 'manual' });
  // Portal redirecting to /login means the session died.
  if (res.status >= 300 && res.status < 400) throw new HttpError(401, 'Session expired');
  if (!res.ok) throw new HttpError(502, `Portal error ${res.status}`);
  return res.text();
}
async function portalJson(session, path) { return JSON.parse(await portalGet(session, path)); }

const pick = (html, re) => ((html.match(re) || [])[1] || '').trim();

function collectCookies(res) {
  const all = res.headers.getSetCookie ? res.headers.getSetCookie() : [res.headers.get('Set-Cookie') || ''];
  return all.filter(Boolean).map((c) => c.split(';')[0]).join('; ');
}
function mergeCookies(a, b) {
  const m = new Map();
  [a, b].join('; ').split(';').map((x) => x.trim()).filter(Boolean).forEach((kv) => {
    const i = kv.indexOf('='); m.set(kv.slice(0, i), kv.slice(i + 1));
  });
  return [...m].map(([k, v]) => `${k}=${v}`).join('; ');
}

// AES-GCM so the token is useless to anyone without your SECRET.
async function key(secret) {
  if (!secret) throw new HttpError(500, 'SECRET not configured');
  const raw = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(secret));
  return crypto.subtle.importKey('raw', raw, 'AES-GCM', false, ['encrypt', 'decrypt']);
}
const b64 = (buf) => btoa(String.fromCharCode(...new Uint8Array(buf))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = (s) => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
async function encrypt(secret, text) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await key(secret), new TextEncoder().encode(text));
  return `${b64(iv)}.${b64(ct)}`;
}
async function decrypt(secret, token) {
  const [iv, ct] = token.split('.');
  const pt = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await key(secret), unb64(ct));
  return new TextDecoder().decode(pt);
}
