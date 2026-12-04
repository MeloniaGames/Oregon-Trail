/* API client. Uses the Netlify function when available; otherwise falls back to a
   device-only classroom stored in localStorage so the game always works. */
const Local = (() => {
  const KEY = 'ot_local_db';
  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || { users: {}, classes: {}, progress: {} }; } catch { return { users: {}, classes: {}, progress: {} }; } };
  const save = d => localStorage.setItem(KEY, JSON.stringify(d));
  const err = (status, error) => Object.assign(new Error(error), { status });
  const clean = (s, n) => String(s ?? '').replace(/[\u0000-\u001f<>]/g, '').trim().slice(0, n);
  const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
  async function hash(pw, salt) {
    if (!crypto.subtle) return btoa(salt + pw);
    return hex(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(salt + ':' + pw)));
  }
  const CH = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789';
  const code = d => { let c; do { c = Array.from({ length: 6 }, () => CH[Math.floor(Math.random() * CH.length)]).join(''); } while (d.classes[c]); return c; };
  const pub = u => ({ username: u.username, displayName: u.displayName, role: u.role, classCode: u.classCode || null });
  const clsPub = c => c ? { code: c.code, name: c.name, announcement: c.announcement || '' } : null;
  const summarize = (s = {}) => ({ ...s, updated: Date.now() });

  async function handle(method, path, body = {}, token) {
    const d = load();
    const me = token && token.startsWith('local.') ? d.users[token.slice(6)] : null;
    if (method === 'POST' && path === '/signup') {
      const username = clean(body.username, 24).toLowerCase();
      if (!/^[a-z0-9_]{3,24}$/.test(username)) throw err(400, 'Username must be 3-24 letters, numbers or underscores.');
      if (String(body.password || '').length < 6) throw err(400, 'Password must be at least 6 characters.');
      if (d.users[username]) throw err(409, 'That username is taken. Try another.');
      const role = body.role === 'teacher' ? 'teacher' : 'student';
      const u = { username, displayName: clean(body.displayName, 40) || username, role, salt: Math.random().toString(36).slice(2) };
      u.hash = await hash(body.password, u.salt);
      if (role === 'teacher') {
        const c = code(d);
        d.classes[c] = { code: c, teacher: username, name: clean(body.className, 60) || `${u.displayName}'s Class`, students: [], announcement: '' };
        u.classCode = c;
      } else if (body.classCode) {
        const c = clean(body.classCode, 12).toUpperCase();
        if (!d.classes[c]) throw err(404, 'We could not find that class code on this device. Your teacher’s class lives on the school server.');
        d.classes[c].students.push(username); u.classCode = c;
      }
      d.users[username] = u; save(d);
      return { token: 'local.' + username, user: pub(u) };
    }
    if (method === 'POST' && path === '/login') {
      const u = d.users[clean(body.username, 24).toLowerCase()];
      if (!u || (await hash(String(body.password || ''), u.salt)) !== u.hash) throw err(401, 'Wrong username or password.');
      return { token: 'local.' + u.username, user: pub(u) };
    }
    if (!me) throw err(401, 'Please log in.');
    const cls = me.classCode ? d.classes[me.classCode] : null;
    if (method === 'GET' && path === '/me') return { user: pub(me), class: clsPub(cls), progress: d.progress[me.username]?.state || null };
    if (method === 'PUT' && path === '/progress') { d.progress[me.username] = { state: body.state, summary: summarize(body.summary), updatedAt: Date.now() }; save(d); return { ok: true }; }
    if (method === 'DELETE' && path === '/progress') { delete d.progress[me.username]; save(d); return { ok: true }; }
    if (method === 'POST' && path === '/join') {
      const c = clean(body.classCode, 12).toUpperCase();
      if (!d.classes[c]) throw err(404, 'We could not find that class code.');
      if (!d.classes[c].students.includes(me.username)) d.classes[c].students.push(me.username);
      me.classCode = c; save(d);
      return { user: pub(me), class: clsPub(d.classes[c]) };
    }
    if (path.startsWith('/teacher')) {
      if (me.role !== 'teacher' || !cls) throw err(403, 'Teachers only.');
      const mine = u => cls.students.includes(u);
      if (path === '/teacher/overview') return { class: clsPub(cls), students: cls.students.map(u => ({ username: u, displayName: d.users[u]?.displayName || u, summary: d.progress[u]?.summary || null, updatedAt: d.progress[u]?.updatedAt || null, quiz: (d.progress[u]?.state?.quiz || []).map(q => [q.id, q.correct ? 1 : 0]) })) };
      if (path === '/teacher/student') { const u = clean(body.u, 24).toLowerCase(); if (!mine(u)) throw err(404, 'Student not in your class.'); return { username: u, displayName: d.users[u]?.displayName, summary: d.progress[u]?.summary || null, state: d.progress[u]?.state || null }; }
      if (path === '/teacher/announcement') { cls.announcement = clean(body.text, 500); save(d); return { ok: true, announcement: cls.announcement }; }
      if (path === '/teacher/rename') { cls.name = clean(body.name, 60) || cls.name; save(d); return { ok: true, name: cls.name }; }
      if (path === '/teacher/reset') { delete d.progress[clean(body.u, 24).toLowerCase()]; save(d); return { ok: true }; }
      if (path === '/teacher/remove') { const u = clean(body.u, 24).toLowerCase(); cls.students = cls.students.filter(s => s !== u); if (d.users[u]) delete d.users[u].classCode; save(d); return { ok: true }; }
      if (path === '/teacher/newcode') { const c = code(d); const old = cls.code; d.classes[c] = { ...cls, code: c }; delete d.classes[old]; cls.students.forEach(s => { if (d.users[s]) d.users[s].classCode = c; }); me.classCode = c; save(d); return { ok: true, code: c }; }
    }
    throw err(404, 'Not found');
  }
  return { handle };
})();

const Api = {
  mode: 'unknown',
  token: (() => { try { return localStorage.getItem('ot_token'); } catch { return null; } })(),
  setToken(t) { this.token = t; try { t ? localStorage.setItem('ot_token', t) : localStorage.removeItem('ot_token'); } catch { } },
  async call(method, path, body) {
    if (this.mode !== 'local') {
      try {
        let url = '/api' + path, init = { method, headers: { 'content-type': 'application/json' } };
        if (this.token) init.headers.authorization = 'Bearer ' + this.token;
        if (method === 'GET' && body) url += '?' + new URLSearchParams(body);
        else if (body) init.body = JSON.stringify(body);
        const r = await fetch(url, init);
        if ((r.headers.get('content-type') || '').includes('application/json')) {
          this.mode = 'remote';
          const data = await r.json();
          if (!r.ok) throw Object.assign(new Error(data.error || 'Request failed'), { status: r.status });
          return data;
        }
      } catch (e) { if (e.status) throw e; }
      if (this.mode !== 'remote') this.mode = 'local';
      else throw Object.assign(new Error('Could not reach the server. Check your connection.'), { status: 0 });
    }
    // local mode: GET params travel in body
    const res = await Local.handle(method, path, body, this.token);
    return res;
  }
};
