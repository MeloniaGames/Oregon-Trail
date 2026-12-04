/* Screens: log in / sign up, main menu, teacher dashboard, and app start-up. */
const Session = { user: null, guest: false, cls: null, serverSave: null };
function show(id) {
  ['title-screen', 'menu-screen', 'stage-wrap', 'dash-screen'].forEach(s => $(s).classList.toggle('on', s === id));
  document.body.style.overflow = id === 'stage-wrap' ? '' : '';
  if (id !== 'dash-screen') clearInterval(dashTimer);
  const b = $('banner');
  if (Api.mode === 'local' && id === 'menu-screen') { b.textContent = 'Classroom sync is unavailable here, so progress is saved on this device only.'; b.classList.remove('hidden'); } else b.classList.add('hidden');
}
const errBox = m => m ? `<div class="err" role="alert">${esc(m)}</div>` : '';
const logo = sub => `<div class="logo"><div class="y">1848</div><h2>The Oregon Trail</h2><p>${sub}</p></div>`;

/* ---------- auth ---------- */
function renderAuth(tab = 'login', err = '', vals = {}) {
  const su = tab === 'signup', role = vals.role || 'student';
  $('auth-panel').innerHTML = `${logo('Frontier Destiny · A journey west in 2,000 miles')}
  <div class="tabs" role="tablist"><button class="${su ? '' : 'on'}" data-act="tab" data-t="login" role="tab">Log in</button><button class="${su ? 'on' : ''}" data-act="tab" data-t="signup" role="tab">Sign up</button></div>
  <form id="af" novalidate autocomplete="on">
    ${su ? `<label class="f">I am a…</label><div class="seg"><label><input type="radio" name="role" value="student" ${role === 'student' ? 'checked' : ''}><span>🎒 Student</span></label><label><input type="radio" name="role" value="teacher" ${role === 'teacher' ? 'checked' : ''}><span>🍎 Teacher</span></label></div>
    <label class="f" for="a-dn">Your name</label><input class="t" id="a-dn" maxlength="40" autocomplete="name" value="${esc(vals.dn || '')}">` : ''}
    <label class="f" for="a-un">Username</label><input class="t" id="a-un" maxlength="24" autocomplete="username" autocapitalize="none" spellcheck="false" value="${esc(vals.un || '')}">
    <label class="f" for="a-pw">Password</label><input class="t" id="a-pw" type="password" maxlength="100" autocomplete="${su ? 'new-password' : 'current-password'}">
    ${su && role === 'student' ? `<label class="f" for="a-cc">Class code <span style="font-weight:400">(optional, from your teacher)</span></label><input class="t" id="a-cc" maxlength="12" autocapitalize="characters" style="text-transform:uppercase;letter-spacing:.2em" value="${esc(vals.cc || '')}">` : ''}
    ${su && role === 'teacher' ? `<label class="f" for="a-cn">Class name</label><input class="t" id="a-cn" maxlength="60" placeholder="e.g. Period 3 American History" value="${esc(vals.cn || '')}"><label class="f" for="a-tk">Teacher access code <span style="font-weight:400">(only if your school gave you one)</span></label><input class="t" id="a-tk" maxlength="80" autocomplete="off">` : ''}
    ${errBox(err)}
    <button class="btn gold" style="width:100%;margin-top:14px;padding:11px" type="submit" id="a-go">${su ? 'Create account' : 'Log in'}</button>
  </form>
  <div style="text-align:center;margin-top:12px"><button class="linkbtn" data-act="guest">Play as a guest (progress is not shared with a class)</button></div>`;
  const form = $('af');
  form.onsubmit = async e => {
    e.preventDefault();
    const g = id => (document.getElementById(id) || { value: '' }).value.trim();
    const body = { username: g('a-un'), password: $('a-pw').value };
    if (su) Object.assign(body, { role: form.role.value, displayName: g('a-dn'), classCode: g('a-cc'), className: g('a-cn'), teacherKey: g('a-tk') });
    if (!body.username || !body.password) return renderAuth(tab, 'Please enter your username and password.', { ...vals, un: body.username, dn: g('a-dn'), role: su ? body.role : undefined });
    if (su && !body.displayName) return renderAuth(tab, 'Please enter your name.', { un: body.username, role: body.role, cc: body.classCode, cn: body.className });
    const btn = $('a-go'); btn.disabled = true; btn.textContent = 'One moment…';
    try {
      const r = await Api.call('POST', su ? '/signup' : '/login', body);
      Api.setToken(r.token); await enter(r.user);
    } catch (x) { renderAuth(tab, x.message || 'Something went wrong.', { un: body.username, dn: body.displayName, role: body.role, cc: body.classCode, cn: body.className }); }
  };
  form.querySelectorAll('input[name=role]').forEach(r => r.onchange = () => renderAuth('signup', '', { role: r.value, un: $('a-un').value, dn: $('a-dn').value }));
  $('auth-panel').onclick = e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    if (b.dataset.act === 'tab') renderAuth(b.dataset.t);
    if (b.dataset.act === 'guest') { Session.user = { username: 'guest', displayName: 'Guest', role: 'student' }; Session.guest = true; Session.cls = null; showMenu(); }
  };
}
async function enter(user) {
  Session.user = user; Session.guest = false;
  try { const me = await Api.call('GET', '/me'); Session.user = me.user; Session.cls = me.class; Session.serverSave = me.progress; } catch { Session.cls = null; Session.serverSave = null; }
  showMenu();
}
function logout() { Api.setToken(null); Session.user = null; Session.guest = false; Session.cls = null; Session.serverSave = null; G = null; show('title-screen'); renderAuth('login'); }

/* ---------- menu ---------- */
function savedGame() {
  if (Session.serverSave && Session.serverSave.v) return Session.serverSave;
  try { const s = JSON.parse(localStorage.getItem(saveKey())); return s && s.v ? s : null; } catch { return null; }
}
function showMenu() {
  if (G) persist(true);
  const u = Session.user, sv = savedGame(), teacher = u.role === 'teacher';
  const sumLine = sv ? `${sv.phase === 'ended' ? 'Journey complete' : sv.phase === 'trail' ? `${Math.round(sv.miles)} of 2,000 miles · ${fmtDate(sv.dateMs)}` : 'Preparing in Independence'}` : '';
  $('menu-bg').innerHTML = Art.titleBg();
  $('menu-panel').innerHTML = `${logo(`Welcome back, ${esc(u.displayName)}`)}
    ${Session.cls ? `<div style="font:700 11px var(--cin);letter-spacing:.1em;text-align:center;color:#57534e">${teacher ? 'YOUR CLASS' : 'CLASS'}: ${esc(Session.cls.name)} · CODE <b>${esc(Session.cls.code)}</b></div>` : ''}
    ${Session.cls && Session.cls.announcement && !teacher ? `<div class="annc"><b>📣 From your teacher</b>${esc(Session.cls.announcement)}</div>` : ''}
    <div class="menu-actions">
      ${sv && sv.phase !== 'ended' ? `<button class="card gold" data-act="cont"><span class="ic">🛻</span><span>Continue your journey<small>${esc(sumLine)}</small></span></button>` : ''}
      <button class="card ${sv && sv.phase !== 'ended' ? '' : 'gold'}" data-act="new"><span class="ic">🌅</span><span>${sv ? 'Start a new journey' : 'Begin your journey'}<small>Independence, Missouri · April 1848</small></span></button>
      ${sv && sv.phase === 'ended' ? `<button class="card" data-act="cont"><span class="ic">📜</span><span>View your finished journey</span></button>` : ''}
      ${teacher ? `<button class="card dark" data-act="dash"><span class="ic">🍎</span><span>Teacher dashboard<small>Roster, progress and history results</small></span></button>` : ''}
      ${!teacher && !Session.guest && !Session.cls ? `<button class="card" data-act="join"><span class="ic">🏫</span><span>Join a class<small>Enter the code from your teacher</small></span></button>` : ''}
      <button class="card" data-act="out"><span class="ic">${Session.guest ? '🔑' : '🚪'}</span><span>${Session.guest ? 'Log in or sign up' : 'Log out'}</span></button>
    </div>`;
  $('menu-panel').onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act;
    if (a === 'cont') Game.resume(JSON.parse(JSON.stringify(sv)));
    if (a === 'new') { if (!sv || sv.phase === 'ended' || confirm('Start over? This replaces your saved journey.')) { Session.serverSave = null; Game.start(true); } }
    if (a === 'dash') openDash();
    if (a === 'out') logout();
    if (a === 'join') openModal(sheet('Join a class', `<label class="f" for="jc">Class code</label><input class="t" id="jc" maxlength="12" style="text-transform:uppercase;letter-spacing:.2em"><div id="je"></div>`, `<button class="btn gold" data-act="go">Join</button>`), {
      acts: { x: () => closeModal(), go: async () => { try { const r = await Api.call('POST', '/join', { classCode: $('jc').value }); Session.user = r.user; Session.cls = r.class; closeModal(); showMenu(); toast('Joined ' + r.class.name, 'good'); } catch (x) { $('je').innerHTML = errBox(x.message); } } }
    });
  };
  show('menu-screen');
}

/* ---------- teacher dashboard ---------- */
let dashTimer, DASH = null, dSort = { k: 'name', d: 1 }, dQ = '';
const statusOf = s => !s ? ['new', 'Not started'] : s.phase === 'ended' ? (/Lost/.test(s.ending) ? ['lost', 'Lost on the trail'] : ['done', 'Completed']) : s.phase === 'trail' ? ['trail', 'On the trail'] : ['new', 'Preparing'];
const ago = ms => { if (!ms) return '—'; const m = Math.round((Date.now() - ms) / 60000); return m < 1 ? 'just now' : m < 60 ? m + ' min ago' : m < 1440 ? Math.round(m / 60) + ' h ago' : Math.round(m / 1440) + ' d ago'; };
async function openDash() {
  show('dash-screen'); $('dash-screen').innerHTML = `<div class="dash-h"><h2>🍎 Teacher Dashboard</h2></div><div class="dash-b"><p>Loading your class…</p></div>`;
  await loadDash(); clearInterval(dashTimer); dashTimer = setInterval(() => { if (!$('modal').classList.contains('on') && !$('drawer')) loadDash(true); }, 20000);
}
async function loadDash(quiet) {
  try { DASH = await Api.call('GET', '/teacher/overview'); Session.cls = DASH.class; drawDash(); }
  catch (e) { if (!quiet) $('dash-screen').innerHTML = `<div class="dash-h"><h2>🍎 Teacher Dashboard</h2><button class="btn" data-act="back">Back</button></div><div class="dash-b">${errBox(e.message)}</div>`, $('dash-screen').onclick = ev => ev.target.closest('[data-act=back]') && showMenu(); }
}
const QNAMES = { kansas: 'Spring departure', blue: 'Causes of death', kearny: 'Platte River Road', courthouse: 'Finding the way', chimney: 'Miles per day', laramie: 'Lightening the load', indrock: 'July 4 rule', southpass: 'South Pass', hall: 'Fort Hall', snake: 'Snake River', dalles: 'Barlow Road', willamette: 'Willamette' };
function drawDash() {
  const d = DASH, rows = d.students.map(s => ({ ...s, st: statusOf(s.summary), miles: s.summary ? s.summary.miles : 0, acc: s.summary && s.summary.quizDone ? s.summary.quizRight / s.summary.quizDone : -1 }));
  const started = rows.filter(r => r.summary && (r.summary.phase === 'trail' || r.summary.phase === 'ended')), done = rows.filter(r => r.st[0] === 'done'), withQ = rows.filter(r => r.acc >= 0);
  const avgM = started.length ? Math.round(started.reduce((a, r) => a + r.miles, 0) / started.length) : 0, avgA = withQ.length ? Math.round(withQ.reduce((a, r) => a + r.acc, 0) / withQ.length * 100) : 0;
  const per = {}; rows.forEach(r => (r.quiz || []).forEach(([id, ok]) => { (per[id] = per[id] || [0, 0]); per[id][0] += ok; per[id][1]++; }));
  const qrows = Object.keys(QNAMES).filter(k => per[k]).map(k => ({ k, pct: Math.round(per[k][0] / per[k][1] * 100), n: per[k][1] })).sort((a, b) => a.pct - b.pct);
  const f = rows.filter(r => !dQ || (r.displayName + ' ' + r.username).toLowerCase().includes(dQ));
  const val = { name: r => r.displayName.toLowerCase(), miles: r => r.miles, acc: r => r.acc, status: r => r.st[1], active: r => -(r.updatedAt || 0) };
  f.sort((a, b) => { const x = val[dSort.k](a), y = val[dSort.k](b); return (x > y ? 1 : x < y ? -1 : 0) * dSort.d; });
  const th = (k, l) => `<th data-act="sort" data-k="${k}">${l}${dSort.k === k ? (dSort.d > 0 ? ' ▲' : ' ▼') : ''}</th>`;
  $('dash-screen').innerHTML = `<div class="dash-h"><div><h2>🍎 ${esc(d.class.name)}</h2><small>Class code <span class="code" id="cc">${esc(d.class.code)}</span><button class="btn" data-act="copy">Copy</button> Share it so students can join when they sign up.</small></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn" data-act="rename">Rename class</button><button class="btn" data-act="csv">⬇ Export CSV</button><button class="btn" data-act="refresh">↻ Refresh</button><button class="btn gold" data-act="play">🛻 Play game</button><button class="btn red" data-act="out">Log out</button></div></div>
  <div class="dash-b"><div class="stats"><div class="stat"><b>${rows.length}</b><span>Students</span></div><div class="stat"><b>${started.length}</b><span>Started</span></div><div class="stat"><b>${done.length}</b><span>Completed</span></div><div class="stat"><b>${avgM.toLocaleString()}</b><span>Avg miles</span></div><div class="stat"><b>${withQ.length ? avgA + '%' : '—'}</b><span>History accuracy</span></div></div>
  <div class="dgrid"><div>
    <div class="dcard"><h3>Student progress <input class="t" style="width:200px;padding:5px 8px;font-size:12px" placeholder="Search students" id="dq" value="${esc(dQ)}"></h3>
    ${rows.length ? `<div style="overflow-x:auto"><table class="tb"><thead><tr>${th('name', 'Student')}${th('status', 'Status')}${th('miles', 'Progress')}${th('acc', 'History')}<th>Party</th>${th('active', 'Last active')}</tr></thead><tbody>${f.map(r => { const s = r.summary; return `<tr class="s" data-act="stu" data-u="${esc(r.username)}"><td><b>${esc(r.displayName)}</b><br><small style="color:#78716c">@${esc(r.username)}</small></td><td><span class="st ${r.st[0]}">${esc(r.st[1])}</span></td><td><div class="mini" title="${r.miles} miles"><i style="width:${r.miles / 20}%"></i></div><small>${s ? esc(s.place) : '—'}${s ? ' · ' + r.miles + ' mi' : ''}</small></td><td>${r.acc >= 0 ? `<b>${s.quizRight}/${s.quizDone}</b>` : '—'}</td><td>${s ? s.alive + '/5' : '—'}</td><td>${ago(r.updatedAt)}</td></tr>`; }).join('') || '<tr><td colspan="6" style="padding:14px">No matching students.</td></tr>'}</tbody></table></div>` : `<p style="margin:6px 0">No students yet. Ask students to choose <b>Sign up → Student</b> and enter class code <b>${esc(d.class.code)}</b>.</p>`}</div></div>
  <div><div class="dcard"><h3>📣 Class announcement</h3><textarea class="t" id="an" maxlength="500" placeholder="Shown to students on their menu, e.g. “Reach Fort Laramie by Friday.”">${esc(d.class.announcement)}</textarea><button class="btn gold" style="margin-top:8px" data-act="post">Post announcement</button></div>
  <div class="dcard"><h3>History challenge results</h3>${qrows.length ? qrows.map(q => `<div class="qrow"><span class="lbl">${esc(QNAMES[q.k])}</span><div class="mini"><i style="width:${q.pct}%;${q.pct < 50 ? 'background:var(--red)' : ''}"></i></div><span class="pc">${q.pct}%</span></div>`).join('') + '<small style="color:#78716c">Lowest scores first. Great topics to revisit in class.</small>' : '<small>Results appear as students answer history challenges.</small>'}</div>
  <div class="dcard"><h3>Class tools</h3><button class="btn ghost" data-act="newcode">Generate a new class code</button></div></div></div></div>`;
  $('dq') && ($('dq').oninput = e => { dQ = e.target.value.toLowerCase(); const p = e.target.selectionStart; drawDash(); $('dq').focus(); $('dq').setSelectionRange(p, p); });
  $('dash-screen').onclick = async e => {
    const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
    if (a === 'sort') { dSort = { k: b.dataset.k, d: dSort.k === b.dataset.k ? -dSort.d : 1 }; drawDash(); }
    if (a === 'stu') openStudent(b.dataset.u);
    if (a === 'refresh') { await loadDash(); toast('Updated'); }
    if (a === 'play') showMenu();
    if (a === 'out') logout();
    if (a === 'copy') { try { await navigator.clipboard.writeText(d.class.code); toast('Class code copied', 'good'); } catch { toast('Code: ' + d.class.code); } }
    if (a === 'csv') exportCsv(rows);
    if (a === 'post') { try { await Api.call('POST', '/teacher/announcement', { text: $('an').value }); toast('Announcement posted', 'good'); await loadDash(true); } catch (x) { toast(x.message, 'bad'); } }
    if (a === 'rename') { const n = prompt('Class name', d.class.name); if (n && n.trim()) { try { await Api.call('POST', '/teacher/rename', { name: n }); await loadDash(true); } catch (x) { toast(x.message, 'bad'); } } }
    if (a === 'newcode' && confirm('Make a new class code? The old code will stop working for new students. Current students stay in your class.')) { try { await Api.call('POST', '/teacher/newcode', {}); await loadDash(true); toast('New code created', 'good'); } catch (x) { toast(x.message, 'bad'); } }
  };
}
function exportCsv(rows) {
  const q = v => '"' + String(v ?? '').replace(/"/g, '""') + '"';
  const head = ['Name', 'Username', 'Status', 'Miles', 'Day', 'Location', 'Survivors', 'Quiz correct', 'Quiz answered', 'Badges', 'Decisions', 'Last active'];
  const lines = [head.map(q).join(',')].concat(rows.map(r => { const s = r.summary || {}; return [r.displayName, r.username, r.st[1], s.miles || 0, s.day || 0, s.place || '', s.alive ?? '', s.quizRight || 0, s.quizDone || 0, s.badges || 0, s.decisions || 0, r.updatedAt ? new Date(r.updatedAt).toLocaleString() : ''].map(q).join(','); }));
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([lines.join('\n')], { type: 'text/csv' })); a.download = 'oregon-trail-class.csv'; a.click(); URL.revokeObjectURL(a.href);
}
const plain = (t, st) => esc(String(t).replace(/\{(\w+)\}/g, (m, k) => ({ cap: st.captain.name, c0: st.comps[0].name, c1: st.comps[1].name, c2: st.comps[2].name, c3: st.comps[3].name })[k] ?? '')).replace(/\*+/g, '');
async function openStudent(u) {
  const dr = document.createElement('div'); dr.id = 'drawer'; dr.className = 'drawer'; dr.innerHTML = `<div class="sheet-h"><span>Loading…</span><button data-act="x">✕</button></div>`; document.body.appendChild(dr);
  dr.onclick = async e => { const b = e.target.closest('[data-act]'); if (!b) return; if (b.dataset.act === 'x') dr.remove(); };
  try {
    const r = await Api.call('GET', '/teacher/student', { u }), st = r.state, s = r.summary;
    let body;
    if (!st) body = `<p>${esc(r.displayName)} has not started a journey yet.</p>`;
    else {
      const hp = (n, h, dead) => `<div class="row ${dead ? 'dead' : ''}"><span class="nm">${esc(n)}</span><span>${dead ? 'Perished' : Math.round(h) + '%'}</span></div>`;
      body = `<div class="stats" style="grid-template-columns:repeat(2,1fr)"><div class="stat"><b>${Math.round(st.miles)}</b><span>Miles</span></div><div class="stat"><b>${s ? s.day : 0}</b><span>Days on trail</span></div><div class="stat"><b>${st.quiz.filter(q => q.correct).length}/${st.quiz.length}</b><span>History correct</span></div><div class="stat"><b>${st.badges.length}</b><span>Badges</span></div></div>
      <p><b>Trade:</b> ${esc(st.captain.job || '—')} · <b>Location:</b> ${esc(st.last)} · <b>Food:</b> ${st.food} lbs · <b>Cash:</b> $${st.cash}${st.ending ? ` · <b>Ending:</b> ${esc(Story.endings[st.ending].title)}` : ''}</p>
      <div class="dcard"><h3>Party</h3>${hp(st.captain.name + ' (captain)', st.captain.hp, st.captain.hp <= 0)}${st.comps.map(c => hp(c.name, c.hp, c.dead)).join('')}</div>
      <div class="dcard"><h3>History challenges</h3>${st.quiz.length ? st.quiz.map(q => `<div class="ent ${q.correct ? 'note2' : ''}" style="${q.correct ? '' : 'border-left-color:var(--red)'}"><small>${esc(q.place)} · ${q.correct ? '✔ Correct' : '✘ Missed'}</small>${esc(q.q)}<br><i>Answered: ${esc(q.pick)}</i>${q.correct ? '' : `<br><i>Correct: ${esc(q.right)}</i>`}</div>`).join('') : '<small>None yet.</small>'}</div>
      <div class="dcard"><h3>Choices made</h3>${st.decisions.length ? st.decisions.slice(-25).map(x => `<div style="font-size:12px;padding:3px 0;border-bottom:1px solid #e0d2b4"><b>${esc(x.place)}</b>: ${esc(x.choice)}</div>`).join('') : '<small>None yet.</small>'}</div>
      <div class="dcard"><h3>Letters &amp; journal</h3>${st.journal.filter(j => j.kind !== 'history').slice(-12).reverse().map(j => `<div class="ent"><small>${esc(j.day)} · ${esc(j.place)}</small>${plain(j.text, st)}</div>`).join('') || '<small>None yet.</small>'}</div>`;
    }
    dr.innerHTML = `<div class="sheet-h"><span>${esc(r.displayName)} <small style="color:var(--parch2)">@${esc(u)}</small></span><button data-act="x" aria-label="Close">✕</button></div><div class="sheet-b" style="background:var(--parch)">${body}</div>
      <div class="sheet-f"><button class="btn ghost" data-act="reset">Reset progress</button><button class="btn red" data-act="rm">Remove from class</button></div>`;
    dr.onclick = async e => {
      const b = e.target.closest('[data-act]'); if (!b) return; const a = b.dataset.act;
      if (a === 'x') dr.remove();
      if (a === 'reset' && confirm(`Reset ${r.displayName}'s journey? They will start over.`)) { await Api.call('POST', '/teacher/reset', { u }); dr.remove(); loadDash(true); toast('Progress reset', 'good'); }
      if (a === 'rm' && confirm(`Remove ${r.displayName} from your class?`)) { await Api.call('POST', '/teacher/remove', { u }); dr.remove(); loadDash(true); toast('Student removed', 'good'); }
    };
  } catch (x) { dr.innerHTML = `<div class="sheet-h"><span>Error</span><button data-act="x">✕</button></div><div class="sheet-b">${errBox(x.message)}</div>`; }
}

/* ---------- start-up ---------- */
document.addEventListener('DOMContentLoaded', () => {
  $('title-bg').innerHTML = Art.titleBg();
  $('b-sound').onclick = () => { $('b-sound').textContent = sfx.toggle() ? '🔇' : '🔊'; };
  $('b-sound').textContent = sfx.muted ? '🔇' : '🔊';
  $('b-map').onclick = () => G && openMap(); $('b-journal').onclick = () => G && openJournal(); $('b-badges').onclick = () => G && openBadges();
  $('b-roster').onclick = $('b-edit').onclick = () => G && openRoster();
  $('b-day').onclick = () => travel(1); $('b-week').onclick = () => travel(7); $('b-camp').onclick = promptCamp;
  $('b-menu').onclick = () => { if (G) { persist(true); showMenu(); } };
  window.addEventListener('pagehide', () => G && persist(true));
  loop();
  (async () => {
    if (Api.token) {
      try { const me = await Api.call('GET', '/me'); Session.user = me.user; Session.cls = me.class; Session.serverSave = me.progress; Session.guest = false; return showMenu(); }
      catch { Api.setToken(null); }
    }
    show('title-screen'); renderAuth('login');
  })();
});
