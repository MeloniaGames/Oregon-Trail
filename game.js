/* Core game engine: state, panels, travel loop, events, chapters, endings. */
const $ = id => document.getElementById(id);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const pick = a => a[Math.floor(Math.random() * a.length)];
const WAGON_CAP = 2400;

/* ---------- audio ---------- */
const sfx = (() => {
  let ctx = null, muted = false;
  try { muted = localStorage.getItem('ot_muted') === '1'; } catch { }
  const ac = () => { if (!ctx) { const A = window.AudioContext || window.webkitAudioContext; if (!A) return null; ctx = new A(); } if (ctx.state === 'suspended') ctx.resume(); return ctx; };
  function tone(f, d, type = 'sine', vol = .12, at = 0, f2) {
    if (muted) return; try { const c = ac(); if (!c) return; const o = c.createOscillator(), g = c.createGain(), t = c.currentTime + at; o.type = type; o.frequency.setValueAtTime(f, t); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t + d); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(.001, t + d); o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + d); } catch { }
  }
  function noise(d, freq, type = 'lowpass', vol = .3) {
    if (muted) return; try { const c = ac(); if (!c) return; const n = c.sampleRate * d, b = c.createBuffer(1, n, c.sampleRate), x = b.getChannelData(0); for (let i = 0; i < n; i++) x[i] = (Math.random() * 2 - 1) * Math.exp(-i / (n * .25)) * vol; const s = c.createBufferSource(), f = c.createBiquadFilter(); s.buffer = b; f.type = type; f.frequency.value = freq; s.connect(f); f.connect(c.destination); s.start(); } catch { }
  }
  return {
    get muted() { return muted; }, toggle() { muted = !muted; try { localStorage.setItem('ot_muted', muted ? '1' : '0'); } catch { } if (!muted) this.click(); return muted; },
    click: () => tone(320, .08, 'triangle', .1), page: () => noise(.12, 1100), creak: () => tone(90, .22, 'sawtooth', .07, 0, 140),
    shot: () => noise(.4, 750, 'bandpass', .8), splash: () => noise(.3, 1800, 'lowpass', .5),
    fanfare() { [261.6, 329.6, 392, 523.25].forEach((f, i) => tone(f, .35, 'sine', .16, i * .12)); },
    dirge() { [196, 185, 174.6, 164.8].forEach((f, i) => tone(f, .45, 'sawtooth', .1, i * .2)); },
    good: () => { tone(523, .14, 'sine', .14); tone(784, .22, 'sine', .14, .1); }, bad: () => { tone(220, .2, 'square', .06); tone(165, .3, 'square', .06, .12); }
  };
})();

let toastT;
function toast(msg, kind = '') { const e = $('toast'); e.textContent = msg; e.className = 'show ' + kind; clearTimeout(toastT); toastT = setTimeout(() => e.className = '', 3400); }

/* ---------- state ---------- */
let G = null;
const PORTRAITS = ['sterling', 'clark', 'maeve', 'clara'];
function newGame() {
  return {
    v: 2, phase: 'job', miles: 0, dateMs: Date.UTC(1848, 3, 12, 12), weather: 'Fair & Mild', pace: 'Steady', rations: 'Normal',
    cash: 0, food: 0, ammo: 0, parts: 0, med: 3, oxen: 4, stamina: 100,
    captain: { name: 'Silas Vance', job: '', portrait: 'vance', hp: 100 },
    comps: ['Abigail', 'Jebediah', 'Maeve', 'Clara'].map((n, i) => ({ name: n, hp: 100, aff: null, dead: false, portrait: PORTRAITS[i] })),
    flags: {}, passed: ['start'], badges: [], journal: [], quiz: [], decisions: [], stats: { days: 0, hunted: 0, cleanRivers: 0, deaths: 0, talks: 0 },
    ending: 0, last: 'Independence, Missouri', note: ''
  };
}
const fmtDate = (ms = G.dateMs) => new Date(ms).toLocaleDateString('en-US', { timeZone: 'UTC', month: 'short', day: 'numeric', year: 'numeric' });
const addDays = n => { G.dateMs += n * 864e5; };
const alive = () => G.comps.filter(c => !c.dead);
const living = () => alive().length + (G.captain.hp > 0 ? 1 : 0);
const avgHp = () => { const a = [G.captain.hp, ...alive().map(c => c.hp)]; return a.reduce((x, y) => x + y, 0) / a.length; };
const load = () => G.food + G.ammo * 2 + G.parts * 25 + G.med;
const names = () => ({ cap: G.captain.name, c0: G.comps[0].name, c1: G.comps[1].name, c2: G.comps[2].name, c3: G.comps[3].name, sick: G._sickName || 'a companion', job: G.captain.job });
const tokens = t => String(t).replace(/\{(\w+)\}/g, (m, k) => { const n = names(); return k in n ? esc(n[k]).replace(/\*/g, '&#42;') : m; });
const markup = h => h.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/\*(.+?)\*/g, '<em>$1</em>');
function fmt(t, animate = true) {
  const html = markup(tokens(t).replace(/(^|[^\\])'/g, "$1’"));
  if (!animate) return html;
  const total = html.replace(/<[^>]+>/g, ' ').split(/\s+/).filter(Boolean).length, step = Math.min(24, 1700 / Math.max(total, 1));
  let i = 0;
  return html.replace(/(<[^>]+>)|([^<\s]+)/g, (m, tag, w) => tag ? tag : `<span class="w" style="animation-delay:${Math.round(i++ * step)}ms">${w}</span>`);
}
const typeMs = t => Math.min(1700, t.split(/\s+/).length * 24) + 250;

/* ---------- speaker + panel ---------- */
function speaker(p) {
  const w = p.who || 'narrator';
  if (w === 'cap') return { portrait: G.captain.portrait, name: G.captain.name, role: 'Captain of the wagon' };
  if (/^c[0-3]$/.test(w)) { const c = G.comps[+w[1]]; return { portrait: c.portrait, name: c.name, role: 'Your party' }; }
  const x = Story.WHO[w] || ['', ''];
  return { portrait: p.portrait || w, name: p.name || x[0], role: p.role || x[1] };
}
let panelTimer;
function panel({ who, page, text, chips, choices = [], scene }) {
  const p = page || { who: who || 'cap', text };
  const sp = speaker(p);
  if (scene) setScene(scene);
  $('portrait').innerHTML = Art.portrait(sp.portrait);
  $('role').textContent = sp.role; $('who').textContent = sp.name;
  const body = $('text'); body.classList.remove('instant');
  body.innerHTML = String(p.text).split('\n\n').map(t => `<p>${fmt(t)}</p>`).join('');
  body.onclick = () => { body.classList.add('instant'); showChoices(); };
  const ch = $('chips'); ch.innerHTML = (chips || []).map(c => `<span class="chip ${c.up ? 'up' : 'dn'}">${esc(c.t)}</span>`).join('');
  const box = $('choices'); box.classList.remove('show'); box.innerHTML = '';
  choices.forEach(c => {
    const b = document.createElement('button');
    b.className = 'card ' + (c.cls || ''); b.disabled = !!c.disabled;
    b.innerHTML = `${c.icon ? `<span class="ic">${c.icon}</span>` : ''}<span>${esc(c.label)}${c.sub ? `<small>${esc(c.sub)}</small>` : ''}</span>`;
    b.onclick = () => { sfx.click(); c.fn && c.fn(); };
    box.appendChild(b);
  });
  clearTimeout(panelTimer);
  const showChoices = () => { clearTimeout(panelTimer); box.classList.add('show'); };
  panelTimer = setTimeout(showChoices, typeMs(String(p.text)));
  $('dialogue').scrollTop = 0;
}
const cont = (fn, label = 'Continue ▶') => [{ label, cls: 'gold full', fn }];

/* ---------- scene ---------- */
let sceneKey = '';
function setScene(o) {
  const key = JSON.stringify(o);
  if (key === sceneKey) return;
  sceneKey = key;
  const art = $('scene-art'), fade = $('fade');
  fade.classList.add('on');
  setTimeout(() => {
    art.innerHTML = Art.scene(o.kind, o);
    if (o.tag) $('tag').textContent = o.tag;
    fade.classList.remove('on');
  }, 230);
  if (o.tag) $('tag').textContent = o.tag;
  setParticles(o.time === 'storm' || /Rain|Thunder/.test(G ? G.weather : '') ? 'rain' : (o.time === 'night' ? 'embers' : 'dust'));
}
function regionKind() {
  const m = G.miles;
  return m < 640 ? 'prairie' : m < 1288 ? 'hills' : m < 1760 ? 'dry' : 'forest';
}
function trailSceneOpts(extra = {}) {
  const wet = /Rain|Thunder/.test(G.weather);
  return { kind: regionKind(), time: wet ? 'storm' : 'day', wagon: true, tag: `En route · ${nextMs().name} ahead`, ...extra };
}

/* ---------- ambient particles ---------- */
const cv = $('ambient'), cx = cv.getContext('2d');
let parts = [], pMode = '';
function sizeCv() { cv.width = cv.clientWidth || 600; cv.height = cv.clientHeight || 300; }
window.addEventListener('resize', sizeCv);
function setParticles(mode) {
  if (mode === pMode) return; pMode = mode; sizeCv(); parts = [];
  const n = mode === 'rain' ? 90 : 16;
  for (let i = 0; i < n; i++) parts.push({ x: Math.random() * cv.width, y: Math.random() * cv.height, s: mode === 'rain' ? 1 : Math.random() * 2 + .8, vx: mode === 'rain' ? 3 : Math.random() - .5, vy: mode === 'rain' ? 8 + Math.random() * 6 : mode === 'embers' ? -(.3 + Math.random() * .6) : .2 + Math.random() * .5, a: mode === 'rain' ? Math.random() * .4 + .15 : Math.random() * .16 + .06 });
}
let lightning = 0;
function loop() {
  cx.clearRect(0, 0, cv.width, cv.height);
  const rain = pMode === 'rain';
  parts.forEach(p => {
    p.x += p.vx; p.y += p.vy;
    if (p.y > cv.height) { p.y = 0; p.x = Math.random() * cv.width; } if (p.y < 0) p.y = cv.height; if (p.x > cv.width) p.x = 0; if (p.x < 0) p.x = cv.width;
    cx.fillStyle = pMode === 'embers' ? `rgba(255,170,70,${p.a})` : `rgba(245,235,215,${p.a})`;
    if (rain) { cx.strokeStyle = 'rgba(210,225,240,.45)'; cx.beginPath(); cx.moveTo(p.x, p.y); cx.lineTo(p.x - 2, p.y - 9); cx.stroke(); } else { cx.beginPath(); cx.arc(p.x, p.y, p.s, 0, 6.3); cx.fill(); }
  });
  if (rain && G && /Thunder/.test(G.weather) && Math.random() < .004 && !matchMedia('(prefers-reduced-motion:reduce)').matches) { const f = $('flash'); f.classList.remove('go'); void f.offsetWidth; f.classList.add('go'); }
  requestAnimationFrame(loop);
}

/* ---------- HUD ---------- */
function nextMs() { return Story.milestones.find(m => !G.passed.includes(m.id)) || Story.milestones[Story.milestones.length - 1]; }
function refresh() {
  if (!G) return;
  const c = G.captain, st = G.stamina;
  $('ui-miles').textContent = Math.round(G.miles).toLocaleString(); $('ui-date').textContent = fmtDate(); $('ui-weather').textContent = G.weather;
  const oc = st >= 75 ? 'Robust' : st >= 45 ? 'Tiring' : 'Exhausted'; $('ui-oxen').textContent = oc;
  $('cap-name').textContent = '★ ' + c.name; $('cap-job').textContent = c.job || 'Pioneer';
  const row = (n, hp, dead, aff) => { const s = dead ? 'Perished' : aff || (hp >= 75 ? 'Healthy' : hp >= 40 ? 'Weary' : 'Gravely ill'); return `<div class="row ${dead ? 'dead' : ''}"><div style="flex:1"><div style="display:flex;justify-content:space-between"><span class="nm">${esc(n)}</span><span style="font-size:10px;font-weight:700;color:${dead ? '#78716c' : hp >= 75 ? 'var(--green)' : 'var(--red)'}">${s}${dead ? '' : ' · ' + Math.round(hp) + '%'}</span></div>${dead ? '' : `<div class="hp"><i class="${hp < 40 ? 'low' : hp < 75 ? 'mid' : ''}" style="width:${hp}%"></i></div>`}</div></div>`; };
  $('party').innerHTML = row(c.name + ' (you)', c.hp, c.hp <= 0) + G.comps.map(x => row(x.name, x.hp, x.dead, x.aff)).join('');
  $('oxen-count').textContent = `${G.oxen} yokes (${G.oxen * 2} oxen)`; $('stam-val').textContent = Math.round(st) + '%'; $('stam-bar').style.width = st + '%';
  const ld = load(); $('load-val').textContent = `${ld.toLocaleString()} / ${WAGON_CAP.toLocaleString()} lbs`; $('load-bar').style.width = Math.min(100, ld / WAGON_CAP * 100) + '%';
  $('cash').textContent = '$' + G.cash; $('i-food').textContent = G.food + ' lbs'; $('i-ammo').textContent = G.ammo; $('i-parts').textContent = G.parts; $('i-med').textContent = G.med;
  $('ui-badges').textContent = G.badges.length;
  $('pace').textContent = `Pace: ${G.pace} | Rations: ${G.rations}`;
  const pct = clamp(G.miles / 2000 * 100, 0, 100);
  $('trail-fill').style.width = pct + '%'; $('trail-wg').style.left = pct + '%';
  const n = nextMs(); $('next-lm').textContent = G.phase === 'ended' ? 'Journey complete' : `Next: ${n.name} (${Math.max(0, n.at - Math.round(G.miles))} mi)`;
  document.querySelectorAll('#trail .dot').forEach((d, i) => d.classList.toggle('pass', G.passed.includes(Story.milestones[i + 1]?.id)));
  const hz = $('hazard'); let h = '';
  const sick = alive().find(x => x.aff);
  if (G.food <= 0 && G.phase === 'trail') h = '⚠ Out of food!'; else if (sick) h = `⚠ ${sick.name} is ill`; else if (st < 30) h = '⚠ Oxen exhausted'; else if (G.food > 0 && G.food < 60 && G.phase === 'trail') h = '⚠ Food running low';
  hz.textContent = h; hz.classList.toggle('hidden', !h);
  const can = G.phase === 'trail' && !G.busy;
  ['b-day', 'b-week', 'b-hunt', 'b-camp'].forEach(id => $(id).disabled = !can);
}
function buildTrailDots() {
  $('trail').querySelectorAll('.dot').forEach(d => d.remove());
  Story.milestones.slice(1, -1).forEach(m => { const d = document.createElement('div'); d.className = 'dot'; d.style.left = (m.at / 2000 * 100) + '%'; d.title = m.name; $('trail').appendChild(d); });
}

/* ---------- save / sync ---------- */
function saveKey() { return 'ot_save_' + (Session.user && !Session.guest ? Session.user.username : 'guest'); }
const clean = () => JSON.stringify(G, (k, v) => k.startsWith('_') ? undefined : v);
function summary() {
  const done = G.quiz.length, right = G.quiz.filter(q => q.correct).length;
  return {
    phase: G.phase, miles: Math.round(G.miles), day: G.stats.days, place: G.last, alive: alive().length + (G.captain.hp > 0 ? 1 : 0), party: 5,
    cash: G.cash, food: G.food, quizDone: done, quizRight: right, badges: G.badges.length, job: G.captain.job || '', ending: G.ending ? Story.endings[G.ending].title : '',
    decisions: G.decisions.length, journal: G.journal.length
  };
}
let upT, upFail = 0;
function persist(now) {
  if (!G) return;
  try { localStorage.setItem(saveKey(), clean()); } catch { }
  if (!Session.user || Session.guest) return;
  clearTimeout(upT);
  const go = async () => { try { await Api.call('PUT', '/progress', { state: JSON.parse(clean()), summary: summary() }); upFail = 0; } catch (e) { if (++upFail === 3) toast('Could not sync progress to your class. Will keep trying.', 'bad'); } };
  now ? go() : upT = setTimeout(go, 1800);
}
function addJournal(kind, text) { G.journal.push({ kind, day: fmtDate(), place: G.last, text }); }

/* ---------- effects ---------- */
const COSTS = { cash: '$', parts: ' spare part', ammo: ' ammo', med: ' medicine', food: ' lbs food' };
const canPay = cost => !cost || Object.entries(cost).every(([k, v]) => G[k] >= v);
const snap = () => ({ cash: G.cash, food: G.food, ammo: G.ammo, parts: G.parts, med: G.med, oxen: G.oxen, stamina: G.stamina, hp: avgHp(), t: G.dateMs });
function chipsFor(a, b) {
  const o = [], s = d => d > 0 ? '+' : '−', add = (d, txt, good = true) => { if (d) o.push({ t: txt, up: (d > 0) === good }); };
  let d;
  if (d = b.cash - a.cash) add(d, `${s(d)}$${Math.abs(d)}`); if (d = b.food - a.food) add(d, `${s(d)}${Math.abs(d)} lbs food`);
  if (d = b.ammo - a.ammo) add(d, `${s(d)}${Math.abs(d)} ammo`); if (d = b.parts - a.parts) add(d, `${s(d)}${Math.abs(d)} part${Math.abs(d) > 1 ? 's' : ''}`);
  if (d = b.med - a.med) add(d, `${s(d)}${Math.abs(d)} medicine`); if (d = b.oxen - a.oxen) add(d, `${s(d)}${Math.abs(d)} yoke${Math.abs(d) > 1 ? 's' : ''}`);
  if (d = Math.round(b.stamina - a.stamina)) add(d, `${s(d)}${Math.abs(d)}% stamina`); if (d = Math.round(b.hp - a.hp)) add(d, `Party health ${s(d)}${Math.abs(d)}`);
  if (d = Math.round((b.t - a.t) / 864e5)) add(d, `${s(d)}${Math.abs(d)} day${Math.abs(d) > 1 ? 's' : ''}`, d < 0);
  return o;
}
function applyFx(fx = {}) {
  const g = G;
  if (fx.cash) g.cash = Math.max(0, g.cash + fx.cash); if (fx.food) g.food = Math.max(0, g.food + fx.food);
  if (fx.ammo) g.ammo = Math.max(0, g.ammo + fx.ammo); if (fx.parts) g.parts = Math.max(0, g.parts + fx.parts); if (fx.med) g.med = Math.max(0, g.med + fx.med);
  if (fx.oxen) g.oxen = clamp(g.oxen + fx.oxen, 1, 8); if (fx.stamina) g.stamina = clamp(g.stamina + fx.stamina, 0, 100);
  if (fx.days) addDays(fx.days);
  if (fx.hp) { g.captain.hp = clamp(g.captain.hp + fx.hp, 0, 100); alive().forEach(c => c.hp = clamp(c.hp + fx.hp, 0, 100)); }
  if (fx.hurt) { const a = alive(); if (a.length) { const c = pick(a); c.hp = clamp(c.hp - fx.hurt, 0, 100); G._sickName = c.name; } }
  const sick = G._sick;
  if (fx.hurtSick && sick) sick.hp = clamp(sick.hp - fx.hurtSick, 0, 100);
  if (fx.cure && sick) { sick.hp = clamp(sick.hp + 20, 0, 100); sick.aff = null; }
  if (fx.badge) unlock(fx.badge);
  collectDeaths();
}
function unlock(id) {
  if (G.badges.includes(id)) return; G.badges.push(id); sfx.good();
  const b = Story.badges.find(x => x.id === id); if (b) toast(`🏅 Badge earned: ${b.title}`, 'good');
}
function collectDeaths() {
  G._dead = G._dead || [];
  G.comps.forEach(c => {
    if (!c.dead && c.hp <= 0) {
      c.dead = true; c.aff = null; G.stats.deaths++;
      const cause = G.food <= 0 ? 'hunger' : G._sick === c ? 'fever' : 'illness and exhaustion';
      G._dead.push({ name: c.name, cause });
      addJournal('note', `We buried ${c.name} today. ${pick(['The prairie wind sang over the grave.', 'A wooden cross marks the spot.', 'No one slept that night.'])}`);
    }
  });
  if (G.captain.hp <= 0 && !G.comps.every(c => c.dead) && false) { }
}
function flushDeaths(next) {
  if (G.captain.hp <= 0) { G._dead = []; return conclude(true); }
  const q = (G._dead || []).splice(0);
  if (!q.length) return next();
  sfx.dirge(); refresh();
  const step = i => {
    if (i >= q.length) return next();
    const d = q[i];
    openModal(`<div class="sheet" style="max-width:460px;text-align:center"><div class="sheet-h"><span>Frontier Memorial</span></div><div class="sheet-b"><div style="font-size:34px">✝️</div><h3 style="font:700 18px var(--cin);margin:6px 0">${esc(d.name)}</h3><p style="font:italic 15px var(--fell)">“Here lies a beloved traveler of the Oregon Trail, taken by ${d.cause}. A cross of two sticks marks the place.”</p></div><div class="sheet-f"><button class="btn gold" data-act="go">Bow heads &amp; press on</button></div></div>`, { lock: true, acts: { go: () => { closeModal(); step(i + 1); } }, onClose: null });
  };
  step(0);
}

/* ---------- choices ---------- */
function choiceBtns(list, ctx, done) {
  return list.filter(c => !c.if || G.flags[c.if]).map(c => {
    const poor = !canPay(c.cost);
    const need = poor ? ' (can’t afford)' : '';
    return { label: c.label, sub: (c.sub || '') + need, icon: c.icon, disabled: poor, fn: () => resolve(c, ctx, done) };
  });
}
function result(text, before, done, again) {
  refresh(); persist();
  panel({ who: 'narrator', text, chips: chipsFor(before, snap()), choices: cont(() => flushDeaths(done)), scene: null });
}
function resolve(c, ctx, done) {
  G.busy = true; refresh();
  const before = snap();
  if (c.cost) Object.entries(c.cost).forEach(([k, v]) => { /* paid via fx */ });
  G.decisions.push({ place: ctx.name || ctx.id || 'Trail', choice: c.label, day: fmtDate() });
  const finish = (fx, text) => { applyFx(fx); if (c.flag) G.flags[c.flag] = 1; if (c.badge) unlock(c.badge); if (c.journal) addJournal('note', c.journal); if (c.clean) { G.stats.cleanRivers++; if (G.stats.cleanRivers >= 3) unlock('river_master'); } result(text, before, c.then === 'repeat' ? () => ctx.again && ctx.again() : done); };
  if (c.minigame === 'ford') {
    return playFord(c.flow || 1, c.helpers === 'snake' ? ((G.flags.guided ? 1 : 0) + (G.flags.helped ? 1 : 0)) : 0, hits => {
      const o = [
        { fx: {}, clean: 1, t: `You wrestle the team across without a scratch. Not a barrel lost. Rivers don’t get easier than that.` },
        { fx: { food: -25, stamina: -5 }, t: `A log clips the wagon and a barrel of meal washes away, but you reach the far bank.` },
        { fx: { food: -60, stamina: -15, hurt: 10 }, t: `The river battles you the whole way. Supplies drift away, and someone is bruised and badly shaken.` },
        { fx: { food: -120, parts: -1, stamina: -25, hurt: 20 }, t: `The wagon is nearly swamped! You lose a lot of flour and a spare part before the oxen drag you out.` }
      ][Math.min(hits, 3)];
      if (o.clean) { G.stats.cleanRivers++; if (G.stats.cleanRivers >= 3) unlock('river_master'); }
      finish(o.fx, o.t);
    });
  }
  if (c.minigame === 'hunt') {
    return startHunt(got => { refresh(); persist(); panel({ who: 'narrator', text: got > 0 ? `You return to the wagon with **${got} lbs** of fresh meat. Tonight the camp eats well.` : `You return with an empty bag and a lighter powder horn. Tomorrow’s luck will be better.`, choices: cont(done) }); });
  }
  let fx = c.fx, text = c.text;
  if (c.roll) { const ok = Math.random() < c.roll.chance; fx = ok ? c.roll.ok.fx : c.roll.bad.fx; text = ok ? c.roll.ok.text : c.roll.bad.text; if (!ok && !G._sick) { } }
  if (c.cost && !c.fx && !c.roll) fx = Object.fromEntries(Object.entries(c.cost).map(([k, v]) => [k, -v]));
  finish(fx, text);
}

/* ---------- chapter / landmark flow ---------- */
function runBeat(b, m) {
  G.busy = true; G.last = m.name; refresh();
  $('chapter-title').textContent = b.chapter || m.name;
  const sceneOpts = { ...b.scene, tag: m.name };
  if (m.id === 'willamette') return conclude(false);
  let pages = b.pages.filter(p => (!p.if || G.flags[p.if]) && !( /^c[0-3]$/.test(p.who) && G.comps[+p.who[1]].dead));
  if (b.dateCheck) {
    const late = G.dateMs > Date.UTC(1848, 6, 5);
    G.flags[late ? 'late' : 'early'] = 1;
    pages = [...pages, late ? { who: 'cap', text: `It is **${fmtDate()}**, past the traditional July 4 deadline. We are late. The mountain snows may arrive before we do.`, fx: { stamina: -8 } } : { who: 'cap', text: `It is **${fmtDate()}**, ahead of the July 4 deadline. We are right on schedule. The mountains should be clear when we reach them.`, fx: { hp: 4 } }];
  }
  const afterChoices = () => {
    const wrap = () => showNote(b, m, () => { if (b.letter) { addJournal('letter', b.letter); } G.busy = false; persist(true); trailScene(); });
    if (b.fort) fortMenu(m, b.fort, wrap); else wrap();
  };
  const showChoices = () => {
    if (!b.choices || !b.choices.length) return afterChoices();
    const ctx = { name: m.name, id: m.id, again: () => showChoices() };
    panel({ who: 'cap', text: b.river ? `The decision is yours, Captain. What will you do at the river?` : `What will you do, Captain?`, choices: choiceBtns(b.choices, ctx, afterChoices) });
  };
  const run = i => {
    if (i >= pages.length) return showChoices();
    const p = pages[i]; let chips;
    if (p.fx) { const a = snap(); applyFx(p.fx); chips = chipsFor(a, snap()); refresh(); }
    panel({ page: p, chips, choices: cont(() => flushDeaths(() => run(i + 1))), scene: i === 0 ? sceneOpts : undefined });
    sfx.page();
  };
  sfx.fanfare(); run(0);
}
function fortMenu(m, fort, done) {
  const ctx = { name: m.name, id: m.id };
  const again = () => fortMenu(m, fort, done);
  panel({
    who: 'narrator', text: `You are at **${m.name}**. Prices at the store are **${Math.round((fort.mod - 1) * 100)}% higher** than in Missouri. What would you like to do?`, choices: [
      { label: 'Browse the store', sub: 'Resupply', icon: '🏪', fn: () => openShop({ name: `${m.name} Store`, mod: fort.mod, greeting: '“Nearest rival is a hundred miles off, friend. Pay the price or go without.”' }, again) },
      { label: 'Rest a day within the walls', sub: '+15% stamina · −10 food', icon: '⛺', fn: () => resolve({ label: 'Rest a day at the fort', fx: { days: 1, stamina: 15, food: -10, hp: 3 }, text: `A day of safe sleep behind stout walls does the whole party good.` }, ctx, again) },
      { label: 'Press on', icon: '➡️', cls: 'gold', fn: done }
    ]
  });
}

/* ---------- trail ---------- */
function trailScene() {
  if (G.phase === 'ended') return;
  G.busy = false; G.phase = 'trail';
  const last = Story.milestones.filter(m => G.passed.includes(m.id)).pop();
  const mood = Story.mood[last.id] || Story.mood.start;
  $('chapter-title').textContent = `The Great Emigration · ${last.name}`;
  $('mood').textContent = mood[0];
  const sick = alive().find(c => c.aff);
  const txt = `${G.note ? G.note + ' ' : ''}${mood[1]} Your party travels at a **${G.pace}** pace under **${G.weather}** skies.${sick ? ` **${sick.name}** is still unwell, so consider a rest.` : ''}`;
  G.note = '';
  panel({
    who: 'cap', text: txt, scene: trailSceneOpts(), choices: [
      { label: 'Travel on', sub: 'Up to a week', icon: '🧭', cls: 'gold', fn: () => travel(7) },
      { label: `Pace: ${G.pace}`, sub: 'Faster is harder on everyone', icon: '⚙️', fn: cyclePace },
      { label: `Rations: ${G.rations}`, sub: 'Bigger meals, better health', icon: '🍲', fn: cycleRations },
      { label: 'Camp & rest', icon: '⛺', fn: promptCamp }
    ]
  });
  refresh();
}
const cyclePace = () => { G.pace = { Steady: 'Strenuous', Strenuous: 'Grueling', Grueling: 'Steady' }[G.pace]; trailScene(); };
const cycleRations = () => { G.rations = { Plentiful: 'Normal', Normal: 'Barebones', Barebones: 'Plentiful' }[G.rations]; trailScene(); };

let traveling = false;
function travel(maxDays) {
  if (G.phase !== 'trail' || G.busy || traveling) return;
  traveling = true; G.busy = true; refresh();
  const start = G.miles, startDay = G.stats.days;
  $('choices').classList.remove('show');
  panel({ who: 'cap', text: `The wagons creak west. The wheels hum over the rutted earth…`, scene: trailSceneOpts(), choices: [] });
  const step = () => {
    const r = tickDay(); refresh();
    const n = G.stats.days - startDay;
    if (r.stop) { traveling = false; return; }
    if (n >= maxDays || G.phase !== 'trail') {
      traveling = false;
      G.note = `You covered **${Math.round(G.miles - start)} miles** in ${n} day${n > 1 ? 's' : ''}.`;
      persist(); trailScene(); return;
    }
    setTimeout(step, 190);
  };
  setTimeout(step, 250);
}
function tickDay() {
  const g = G; sfx.creak(); addDays(1); g.stats.days++;
  if (Math.random() < .3) {
    const w = pick(['Fair & Mild', 'Fair & Mild', 'Hot & Dry', 'Overcast', 'Cool Breeze', 'Rain', 'Thunderstorm']);
    if (w !== g.weather) { g.weather = w; setParticles(/Rain|Thunder/.test(w) ? 'rain' : 'dust'); sceneKey = ''; $('scene-art').innerHTML = Art.scene(regionKind(), trailSceneOpts()); }
  }
  const wet = /Rain|Thunder/.test(g.weather);
  const base = { Steady: 15, Strenuous: 21, Grueling: 28 }[g.pace];
  let eff = Math.max(.3, g.stamina / 100) * Math.min(1.15, .7 + g.oxen * .075);
  if (wet) eff *= .8; if (g.flags.lightened) eff *= 1.05;
  g.miles = Math.min(2000, g.miles + Math.max(3, Math.round(base * eff)));
  g.stamina = clamp(g.stamina - { Steady: -1, Strenuous: 3, Grueling: 6 }[g.pace], 0, 100);
  const per = { Plentiful: 3, Normal: 2, Barebones: 1 }[g.rations];
  g.food = Math.max(0, g.food - per * living());
  const d = { Plentiful: 2, Normal: 1, Barebones: -2 }[g.rations] + { Steady: 0, Strenuous: -1, Grueling: -3 }[g.pace];
  const adj = (h, x = 0) => clamp(h + d + x, 0, 100);
  g.captain.hp = adj(g.captain.hp);
  g.comps.forEach(c => { if (!c.dead) c.hp = adj(c.hp, c.aff ? -4 : 0); });
  if (g.food === 0) { g.captain.hp = Math.max(0, g.captain.hp - 12); alive().forEach(c => c.hp = Math.max(0, c.hp - 16)); }
  if (g.miles >= 1000 && g.oxen >= 3) unlock('iron_yoke');
  collectDeaths();
  if (g.captain.hp <= 0 || (G._dead && G._dead.length)) { flushDeaths(() => { g.busy = false; trailScene(); }); return { stop: true }; }
  const nx = nextMs();
  if (nx && g.miles >= nx.at) { g.passed.push(nx.id); if (nx.id === 'chimney') unlock('pathfinder'); if (Story.milestones.slice(1).every(m => g.passed.includes(m.id) || m.id === 'willamette')) unlock('historian'); persist(true); traveling = false; runBeat(Story.beats[nx.id], nx); return { stop: true }; }
  if (Math.random() < .2) { traveling = false; triggerEvent(); return { stop: true }; }
  return { stop: false };
}

function triggerEvent() {
  G.busy = true; refresh();
  const pool = Story.events.filter(e => !e.when || e.when(G));
  let t = pool.reduce((s, e) => s + e.w, 0), e = pool[0];
  for (const x of pool) { t -= x.w; if (t <= 0) { e = x; break; } }
  G._sick = null; G._sickName = null;
  if (e.id === 'sick') { const s = pick(alive()); s.aff = 'Fever'; s.hp = clamp(s.hp - 15, 0, 100); G._sick = s; G._sickName = s.name; }
  const ctx = { name: 'Trail event: ' + e.id, id: e.id };
  const next = () => { G.busy = false; trailScene(); };
  panel({ page: e, scene: trailSceneOpts({ ...(e.scene || {}) }), choices: choiceBtns(e.choices, ctx, next) });
  if (e.id === 'storm') G.weather = 'Thunderstorm';
}

function promptCamp() {
  if (G.phase !== 'trail' || G.busy) return;
  G.busy = true; refresh();
  const ctx = { name: 'Camp' }, back = () => { G.busy = false; trailScene(); };
  const talkable = alive();
  panel({
    who: 'narrator', text: `The wagons pull into a ring and fires crackle against the dark. Rest restores your oxen and weak travelers, but costs food.`, scene: { kind: 'camp', time: 'night', tag: 'Camp on the trail' }, choices: [
      { label: 'Rest 1 day', sub: '+15% stamina · −10 food', icon: '😴', fn: () => resolve({ label: 'Rest one day', fx: { days: 1, stamina: 15, food: -10, hp: 3 }, text: `A quiet day beside the fire. The oxen graze and the family catches its breath.` }, ctx, back) },
      { label: 'Rest 3 days', sub: '+45% stamina · heals sickness · −30 food', icon: '🛌', fn: () => { G.comps.forEach(c => { if (!c.dead) c.aff = null; }); resolve({ label: 'Rest three days', fx: { days: 3, stamina: 45, food: -30, hp: 25 }, text: `Three days of rest do wonders. Fevers break, blisters heal, and the oxen are fat and frisky.` }, ctx, back); } },
      { label: 'Sit by the fire and talk', sub: 'Get to know your party', icon: '🔥', disabled: !talkable.length, fn: () => campTalk(back) },
      { label: 'Break camp', icon: '➡️', fn: back }
    ]
  });
}
function campTalk(back) {
  const a = alive(); if (!a.length) return back();
  const c = pick(a), i = G.comps.indexOf(c), n = (G.flags['talk' + i] || 0); G.flags['talk' + i] = n + 1; G.stats.talks++;
  const lines = Story.camp[i], line = lines[n % lines.length];
  const before = snap(); applyFx({ hp: 4 });
  addJournal('note', `By the fire tonight, ${c.name} told me something I want to remember.`);
  panel({ who: 'c' + i, text: `*“${line}”*`, chips: chipsFor(before, snap()), choices: cont(back) });
  refresh(); persist();
}

/* ---------- note + quiz ---------- */
function showNote(b, m, done) {
  if (!b.note) return done();
  const opts = b.quiz.opts.map((o, i) => `<button class="card" style="margin-bottom:7px;width:100%" data-act="ans" data-i="${i}"><span class="ic">${'ABC'[i]}</span><span>${esc(o)}</span></button>`).join('');
  openModal(`<div class="sheet"><div class="sheet-h"><span>${esc(m.name)}</span></div><div class="sheet-b">
    <div class="note"><h4>${esc(b.note.title)}</h4>${markup(esc(b.note.text))}</div>
    <h3 style="font:700 13px var(--cin);letter-spacing:.1em;text-transform:uppercase;color:var(--red);margin:16px 0 6px">🎓 History Challenge</h3>
    <p style="font:700 15px var(--bask);margin:0 0 10px">${esc(b.quiz.q)}</p><div id="qopts">${opts}</div><div id="qfb"></div>
  </div><div class="sheet-f"><button class="btn gold" id="qgo" data-act="go" disabled>Continue to the trail ▶</button></div></div>`, {
    lock: true, acts: {
      ans: btn => {
        if (btn.disabled) return; const i = +btn.dataset.i, ok = i === b.quiz.a;
        document.querySelectorAll('#qopts .card').forEach((x, j) => { x.disabled = true; if (j === b.quiz.a) x.style.borderColor = 'var(--green)', x.style.background = '#dcf0df'; else if (j === i) x.style.borderColor = 'var(--red)', x.style.background = '#f8dcda'; });
        $('qfb').innerHTML = `<div class="${ok ? 'ok' : 'err'}"><b>${ok ? 'Correct! +10% oxen stamina.' : 'Not quite.'}</b> ${esc(b.quiz.why)}</div>`;
        ok ? sfx.good() : sfx.bad();
        G.quiz.push({ id: m.id, place: m.name, q: b.quiz.q, pick: b.quiz.opts[i], right: b.quiz.opts[b.quiz.a], correct: ok });
        if (ok) G.stamina = clamp(G.stamina + 10, 0, 100);
        addJournal('history', `**${b.note.title}.** ${b.note.text}`);
        if (G.quiz.filter(q => q.correct).length >= 9) unlock('scholar');
        $('qgo').disabled = false; $('qgo').focus(); refresh(); persist();
      },
      go: () => { closeModal(); done(); }
    }
  });
}

/* ---------- ending ---------- */
function conclude(captainDied) {
  sfx.fanfare(); traveling = false;
  const g = G, a = alive().length;
  g.phase = 'ended'; g.busy = false;
  if (!captainDied && g.food > 400) unlock('bountiful');
  if (!captainDied && a === 0 && g.captain.hp > 0) unlock('sole_survivor');
  if (Story.milestones.slice(1, -1).every(m => g.passed.includes(m.id))) unlock('historian');
  let id;
  if (captainDied) id = 5; else if (a === 0) id = 2; else if (g.oxen <= 1 && g.food < 50) id = 7; else if (a === 4 && g.food > 350) id = 1;
  else if (['physician', 'carpenter', 'blacksmith'].includes(g.captain.job)) id = 4; else if (g.cash >= 400) id = 6; else if (g.captain.job === 'trapper') id = 8; else id = 3;
  g.ending = id; g.last = captainDied ? 'The trail' : 'Willamette Valley, Oregon';
  const e = Story.endings[id];
  addJournal('letter', captainDied ? `*Dear Rebecca,* if you read this, know that we never stopped believing in the road.` : `*Dear Rebecca,* we are here. The valley is as green as the letters promised. Come as soon as you can, and I will tell you everything.`);
  persist(true); refresh();
  const right = g.quiz.filter(q => q.correct).length, days = g.stats.days;
  $('chapter-title').textContent = `Ending ${id} of 8: ${e.title}`;
  const stats = `You traveled **${Math.round(g.miles).toLocaleString()} miles** in **${days} days**. Survivors: **${a + (g.captain.hp > 0 ? 1 : 0)} of 5**. History challenges: **${right} of ${g.quiz.length}**. Badges: **${g.badges.length} of ${Story.badges.length}**.`;
  panel({
    page: { who: 'narrator', name: e.title, role: `Ending ${id} of 8`, text: `${e.text}\n\n${stats}` }, scene: { kind: null, ...(id === 5 ? { kind: 'southpass', time: 'storm' } : { kind: ({ 1: 'willamette', 2: 'camp', 3: 'river', 4: 'willamette', 6: 'hall', 7: 'dalles', 8: 'prairie' })[id] || 'willamette', time: id === 2 ? 'dusk' : id === 8 ? 'dusk' : 'day' }), tag: e.title }, choices: [
      { label: 'Read the epilogue', icon: '📜', fn: () => openModal(`<div class="sheet"><div class="sheet-h"><span>Epilogue</span><button data-act="x" aria-label="Close">✕</button></div><div class="sheet-b"><div class="note"><h4>${esc(e.title)}</h4>${markup(esc(Story.epilogue))}</div></div></div>`, { acts: { x: closeModal } }) },
      { label: 'View badges', icon: '🏅', fn: openBadges },
      { label: 'Read your journal', icon: '📖', fn: openJournal },
      { label: 'Start a new journey', icon: '🛻', cls: 'gold', fn: () => { if (confirm('Start a brand-new journey? Your finished journey stays in your teacher’s records until you save over it.')) Game.start(true); } }
    ]
  });
}

/* ---------- public ---------- */
const Game = {
  start(fresh) {
    if (fresh) { try { localStorage.removeItem(saveKey()); } catch { } }
    G = newGame(); G._dead = []; sceneKey = ''; show('stage-wrap'); buildTrailDots(); sizeCv(); refresh();
    flowIntro();
  },
  resume(state) {
    G = state; G._dead = []; G.busy = false; sceneKey = ''; show('stage-wrap'); buildTrailDots(); sizeCv(); refresh();
    if (G.phase === 'job') return flowIntro();
    if (G.phase === 'shop') return flowShop();
    if (G.phase === 'ended') return conclude(G.ending === 5);
    trailScene();
  },
  get state() { return G; }
};

function flowIntro() {
  G.phase = 'job'; $('chapter-title').textContent = 'Chapter I: Independence, Missouri'; refresh();
  const run = i => {
    if (i >= Story.intro.length) return flowJobs();
    panel({ page: Story.intro[i], scene: { kind: 'independence', tag: 'Independence, Missouri · Spring 1848' }, choices: cont(() => run(i + 1)) });
  };
  run(0);
}
function flowJobs() {
  panel({
    who: 'agent', text: `Choose your trade, Captain. Every trade brings a different purse, tools and supplies. You won’t be told exactly how, so choose by instinct, as folk did in 1848.`, choices: Story.jobs.map(j => ({
      label: j.title, sub: Story.jobBlurb[j.id], icon: j.icon, fn: () => {
        G.captain.job = j.title; G.cash = j.cash; G.parts = j.parts; G.ammo = j.ammo; G.food = j.food; G.captain.jobId = j.id;
        refresh(); persist(); openRoster(() => flowShop(true));
      }
    }))
  });
}
function flowShop(intro) {
  G.phase = 'shop'; G.busy = false; refresh();
  const menu = () => panel({
    who: 'merchant', text: `You hold **$${G.cash}** and your wagon carries **${load().toLocaleString()}** of ${WAGON_CAP.toLocaleString()} pounds. Buy your flour, powder and spare parts here, because the next store is hundreds of miles off, and dearer.`, scene: { kind: 'independence', tag: 'Matt’s Frontier Outfitters' }, choices: [
      { label: 'Browse Matt’s shelves', icon: '🏪', fn: () => openShop({}, menu) },
      { label: 'Embark on the Oregon Trail ▶', icon: '🛻', cls: 'gold', fn: finishOutfitting }
    ]
  });
  if (intro) { const run = i => { if (i >= Story.preShop.length) return menu(); panel({ page: Story.preShop[i], scene: { kind: 'independence', tag: 'Matt’s Frontier Outfitters' }, choices: cont(() => run(i + 1)) }); }; run(0); } else menu();
}
function finishOutfitting() {
  if (G.oxen < 2) { sfx.bad(); return toast('You need at least 2 yokes of oxen to pull a loaded wagon!', 'bad'); }
  if (G.food < 150) { sfx.bad(); return toast('You will starve within two weeks! Buy at least 150 lbs of food.', 'bad'); }
  G.phase = 'trail'; addJournal('letter', Story.depart[0].text); persist(true);
  panel({ page: Story.depart[0], scene: { kind: 'independence', time: 'dawn', tag: 'Departure · April 13, 1848' }, choices: cont(() => { G.busy = false; trailScene(); }, 'Roll out ▶') });
}
