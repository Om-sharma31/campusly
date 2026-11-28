import { COLLEGE } from '../config.js';
import { store } from '../store.js';
import { source } from '../data/source.js';
import { esc, icon } from '../ui.js';

export function render(root) {
  const demo = source.kind === 'demo';
  root.innerHTML = `
  <section class="login">
    <div class="logo">${icon('cap')}</div>
    <h1>${esc(COLLEGE.appName)}</h1>
    <p class="muted">for ${esc(COLLEGE.collegeName)}</p>
    <form id="lf" class="card login-card" autocomplete="on">
      <label class="lbl" for="lid">${esc(COLLEGE.loginIdLabel)}</label>
      <input class="input" id="lid" name="username" autocomplete="username" placeholder="e.g. 2406123 or 2406123@${esc(COLLEGE.emailDomain)}" required>
      <label class="lbl" for="lpw">College portal password</label>
      <div class="pw"><input class="input" id="lpw" name="password" type="password" autocomplete="current-password" required>
        <button type="button" class="icon-btn ghost" id="eye" aria-label="Show password">${icon('eye')}</button></div>
      <p class="err" id="lerr" role="alert"></p>
      <button class="btn primary" id="lbtn" type="submit">Sign in</button>
      ${demo ? `<p class="demo-note">${icon('info')} Demo mode — any ID and password work.</p>` : ''}
    </form>
    <p class="fine">Unofficial student app — not affiliated with ${esc(COLLEGE.collegeName)}.<br>Your password goes straight to the college portal and is never saved.</p>
  </section>`;

  const pw = root.querySelector('#lpw');
  root.querySelector('#eye').onclick = () => { pw.type = pw.type === 'password' ? 'text' : 'password'; };
  root.querySelector('#lf').addEventListener('submit', async (e) => {
    e.preventDefault();
    const btn = root.querySelector('#lbtn');
    const err = root.querySelector('#lerr');
    err.textContent = ''; btn.disabled = true; btn.textContent = 'Signing in…';
    try {
      await store.login(root.querySelector('#lid').value.trim(), pw.value);
      pw.value = '';
      location.hash = '#/home';
    } catch (ex) {
      err.textContent = ex.message || 'Login failed';
      btn.disabled = false; btn.textContent = 'Sign in';
    }
  });
}
