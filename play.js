/* Modals and mini-games: shop, hunting, river fording, map, journal, badges, roster. */
function openModal(html, o = {}) {
  const m = $(o.id || 'modal');
  m.innerHTML = html; m.classList.add('on'); m._lock = !!o.lock; m._acts = o.acts || {}; m._onClose = o.onClose || null;
  m.onclick = e => {
    const b = e.target.closest('[data-act]');
    if (b && m._acts[b.dataset.act]) { m._acts[b.dataset.act](b, e); return; }
    if (e.target === m && !m._lock) closeModal(o.id);
  };
  const f = m.querySelector('input,select,textarea') || m.querySelector('.btn.gold,.btn,.card'); if (f && !o.noFocus) setTimeout(() => f.focus({ preventScroll: true }), 30);
}
function closeModal(id = 'modal') {
  const m = $(id); m.classList.remove('on'); m.innerHTML = ''; const cb = m._onClose; m._onClose = null; m._acts = {}; sfx.click(); if (cb) cb();
}
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  for (const id of ['modal2', 'modal']) { const m = $(id); if (m.classList.contains('on') && !m._lock) { closeModal(id); return; } }
});
const sheet = (title, body, foot = '', cls = '', close = true) => `<div class="sheet ${cls}"><div class="sheet-h"><span>${title}</span>${close ? '<button data-act="x" aria-label="Close">✕</button>' : ''}</div><div class="sheet-b">${body}</div>${foot ? `<div class="sheet-f">${foot}</div>` : ''}</div>`;

/* ---------- shop ---------- */
const SHOP = [
  { id: 'oxen', name: 'Yoke of Oxen', icon: '🐂', price: 40, load: 0, max: 8, desc: 'Two sturdy oxen. Bigger teams pull farther and tire slower.', own: () => `${G.oxen} yokes`, add: n => G.oxen += n },
  { id: 'food', name: 'Flour & Salt Pork (100 lbs)', icon: '🌾', price: 25, load: 100, max: 20, desc: 'Five mouths eat about 10 lbs a day. Plan for the long haul.', own: () => `${G.food} lbs`, add: n => G.food += 100 * n },
  { id: 'ammo', name: 'Powder & Lead (5 boxes)', icon: '🎯', price: 10, load: 10, max: 20, desc: 'Every shot at the prairie larder costs a box.', own: () => `${G.ammo} boxes`, add: n => G.ammo += 5 * n },
  { id: 'parts', name: 'Spare Wagon Parts', icon: '🔧', price: 15, load: 25, max: 8, desc: 'A wheel, axle and tongue set for rough country.', own: () => `${G.parts} sets`, add: n => G.parts += n },
  { id: 'med', name: 'Laudanum & Quinine (2 vials)', icon: '💊', price: 12, load: 2, max: 10, desc: 'Against cholera, fever and the flux.', own: () => `${G.med} vials`, add: n => G.med += 2 * n }
];
let SH = null;
function openShop(ctx, back) {
  SH = { name: "Matt's Frontier Outfitters", mod: 1, hag: 1, haggled: false, cart: {}, greeting: '“Fair prices for honest folk, Captain. Mind the weight: a prairie schooner groans past 2,400 pounds.”', back, ...ctx };
  drawShop(); sfx.page();
}
const spr = i => Math.max(1, Math.round(i.price * SH.mod * SH.hag));
const cartTotal = () => SHOP.reduce((s, i) => s + (SH.cart[i.id] || 0) * spr(i), 0);
const cartLoad = () => SHOP.reduce((s, i) => s + (SH.cart[i.id] || 0) * i.load, 0);
const room = i => i.id === 'oxen' ? 8 - G.oxen : i.max;
function drawShop(msg) {
  const tot = cartTotal(), ld = load() + cartLoad(), pct = Math.min(100, ld / WAGON_CAP * 100);
  const rows = SHOP.map(i => {
    const q = SH.cart[i.id] || 0, p = spr(i), can = q < room(i) && tot + p <= G.cash && ld + i.load <= WAGON_CAP;
    return `<div class="shop-row ${q ? 'has' : ''}"><div class="ic">${i.icon}</div><div style="flex:1;min-width:0"><div style="font:700 12px var(--cin);color:var(--wood)">${i.name} <span style="color:var(--green)">· $${p}</span></div><div style="font:italic 12px var(--fell);color:#6b5a45">${i.desc}</div><div style="font:10px var(--cin);color:#78716c">You carry: ${i.own()}</div></div>
      <div style="display:flex;gap:7px;align-items:center"><button class="stp" data-act="dec" data-id="${i.id}" ${q ? '' : 'disabled'} aria-label="Remove one ${i.name}">−</button><b style="width:20px;text-align:center;font-family:var(--cin)">${q}</b><button class="stp" data-act="inc" data-id="${i.id}" ${can ? '' : 'disabled'} aria-label="Add one ${i.name}">+</button></div><div style="width:50px;text-align:right;font:700 12px var(--cin)">$${q * p}</div></div>`;
  }).join('');
  const body = `<div style="display:flex;gap:12px;align-items:center;margin-bottom:10px"><div class="portrait" style="width:52px;height:62px">${Art.portrait('merchant')}</div><p style="margin:0;font:italic 14px var(--fell)">${esc(msg || SH.greeting)}</p></div>${rows}
    <div style="margin-top:10px;font:11px var(--cin);display:flex;justify-content:space-between"><span>Wagon load</span><span>${ld.toLocaleString()} / ${WAGON_CAP.toLocaleString()} lbs</span></div><div class="bar"><i style="width:${pct}%;background:${pct > 90 ? 'var(--red)' : pct > 70 ? '#c29b38' : 'var(--green)'}"></i></div>`;
  const foot = `<span style="margin-right:auto;font:12px var(--cin)">Purse: <b>$${G.cash}</b> · Basket: <b>$${tot}</b> · After: <b>$${G.cash - tot}</b></span><button class="btn ghost" data-act="hag" ${SH.haggled ? 'disabled' : ''}>Haggle</button><button class="btn ghost" data-act="clr">Clear</button><button class="btn gold" data-act="buy" ${tot ? '' : 'disabled'}>Pay &amp; load wagon</button>`;
  const keep = $('modal').querySelector('.sheet-b'), top = keep ? keep.scrollTop : 0;
  openModal(sheet(esc(SH.name), body, foot, '', true), {
    lock: false, noFocus: true, onClose: () => { const b = SH.back; SH = null; refresh(); if (b) b(); }, acts: {
      x: () => closeModal(),
      inc: b => adj(b.dataset.id, 1), dec: b => adj(b.dataset.id, -1),
      clr: () => { SH.cart = {}; sfx.click(); drawShop(); },
      hag: () => {
        if (cartTotal() > 0) return toast('Haggle before you fill your basket, Captain.'); SH.haggled = true;
        if (Math.random() < (G.captain.job === 'Banker' ? .7 : .5)) { SH.hag = .9; sfx.good(); drawShop('“Hmph. You drive a hard bargain. Ten percent off, and not a penny more.”'); toast('10% off everything.', 'good'); }
        else { SH.hag = 1.1; sfx.bad(); drawShop('“Insulting! Prices are up a tenth for wasting my morning.”'); toast('Prices rise 10%.', 'bad'); }
      },
      buy: () => {
        const t = cartTotal(); if (!t || t > G.cash) return;
        SHOP.forEach(i => { const n = SH.cart[i.id] || 0; if (n) i.add(n); }); G.cash -= t; SH.cart = {}; sfx.fanfare(); toast(`Supplies loaded for $${t}.`, 'good'); persist(); refresh(); closeModal();
      }
    }
  });
  const nb = $('modal').querySelector('.sheet-b'); if (nb) nb.scrollTop = top;
}
function adj(id, d) {
  const i = SHOP.find(x => x.id === id), q = SH.cart[id] || 0;
  if (d > 0) {
    if (q >= room(i)) return toast('Matt has no more of those to spare.');
    if (cartTotal() + spr(i) > G.cash) { sfx.bad(); return toast('You lack the coin for that.', 'bad'); }
    if (load() + cartLoad() + i.load > WAGON_CAP) { sfx.bad(); return toast('Your wagon can bear no more weight.', 'bad'); }
    SH.cart[id] = q + 1;
  } else if (q > 0) SH.cart[id] = q - 1; else return;
  sfx.click(); drawShop();
}

/* ---------- hunting ---------- */
function startHunt(done) {
  if (G.ammo <= 0) { toast('You have no ammunition left to hunt with.', 'bad'); return done(0); }
  let meat = 0, time = 30, last = 0, over = false, raf, tick, spawn, prey = [];
  const arenaBg = `<svg class="bg" viewBox="0 0 600 300" preserveAspectRatio="none"><defs><linearGradient id="hs" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a7a9a"/><stop offset="1" stop-color="#e9c48a"/></linearGradient></defs><rect width="600" height="150" fill="url(#hs)"/><path d="M0,150 L110,86 L210,150 L330,70 L450,150 L540,96 L600,150 V300H0Z" fill="#5c7a68"/><rect y="150" width="600" height="150" fill="#547a33"/><rect y="230" width="600" height="70" fill="#466a29"/></svg>`;
  const stats = () => `Ammo <b>${G.ammo}</b> · Game <b>${meat} lbs</b> · Time <b>${Math.max(0, time)}s</b>`;
  const html = sheet('🎯 Hunting on the Plains', `<div id="hs" style="font:12px var(--cin);margin-bottom:8px">${stats()}</div><div class="arena" id="arena">${arenaBg}<div id="hfb" style="position:absolute;top:10px;left:50%;transform:translateX(-50%);background:rgba(0,0,0,.8);color:#fcd34d;padding:3px 14px;border-radius:4px;font:700 12px var(--cin);opacity:0;transition:opacity .2s;pointer-events:none;z-index:4"></div><div id="hfl" style="position:absolute;inset:0;background:#fff;opacity:0;pointer-events:none;transition:opacity .08s;z-index:3"></div></div><p style="font:italic 13px var(--fell);margin:8px 0 0">Click an animal to fire. Each shot costs one box of ammunition. Bison are slow and big, deer are fast, rabbits are tiny. You can carry up to 200 lbs home.</p>`, `<button class="btn gold" data-act="end">Return to the wagon</button>`, '', false);
  openModal(html, { lock: true, noFocus: true, acts: { end: () => finish() } });
  const arena = $('arena');
  const KINDS = [{ k: 'bison', w: 120, h: 74, v: 1.3, lbs: [90, 140] }, { k: 'deer', w: 96, h: 66, v: 3, lbs: [45, 75] }, { k: 'rabbit', w: 54, h: 36, v: 3.8, lbs: [6, 14] }];
  const doSpawn = () => {
    if (over || prey.length > 4) return; const t = KINDS[Math.random() < .35 ? 0 : Math.random() < .6 ? 1 : 2], dir = Math.random() < .5 ? 1 : -1;
    const el = document.createElement('div'); el.className = 'prey'; el.innerHTML = Art.prey[t.k]; el.style.width = t.w + 'px'; el.style.height = t.h + 'px';
    const y = 130 + Math.random() * (arena.clientHeight - 130 - t.h), x = dir > 0 ? -t.w : arena.clientWidth; el.style.top = y + 'px'; el.style.left = x + 'px'; if (dir > 0) el.firstChild.style.transform = 'scaleX(-1)';
    arena.appendChild(el); prey.push({ el, x, t, dir, hop: Math.random() * 6 });
  };
  const frame = () => { prey.forEach(p => { p.x += p.dir * p.t.v * (1 + (1 - time / 30) * .3); p.hop += .2; p.el.style.left = p.x + 'px'; if (p.t.k === 'rabbit') p.el.style.marginTop = (Math.sin(p.hop * 2) * -6) + 'px'; }); prey = prey.filter(p => { const gone = p.x < -140 || p.x > arena.clientWidth + 140; if (gone) p.el.remove(); return !gone; }); raf = requestAnimationFrame(frame); };
  const fb = t => { const f = $('hfb'); if (!f) return; f.textContent = t; f.style.opacity = 1; setTimeout(() => f && (f.style.opacity = 0), 900); };
  arena.addEventListener('pointerdown', e => {
    if (over) return; if (G.ammo <= 0) return fb('Out of ammunition!'); if (Date.now() - last < 420) return; last = Date.now();
    G.ammo--; sfx.shot(); const fl = $('hfl'); fl.style.opacity = .55; setTimeout(() => fl.style.opacity = 0, 80);
    const hit = e.target.closest('.prey'), p = prey.find(x => x.el === hit);
    if (p) { const lbs = Math.round(p.t.lbs[0] + Math.random() * (p.t.lbs[1] - p.t.lbs[0])); meat += lbs; p.el.remove(); prey = prey.filter(x => x !== p); fb(`Direct hit! +${lbs} lbs`); sfx.good(); } else fb('Missed!');
    $('hs').innerHTML = stats(); if (G.ammo <= 0) setTimeout(finish, 900);
  });
  const finish = () => {
    if (over) return; over = true; cancelAnimationFrame(raf); clearInterval(tick); clearInterval(spawn);
    const carried = Math.min(meat, 200, Math.max(0, WAGON_CAP - load())); G.food += carried; G.stats.hunted += carried; if (meat >= 150) unlock('sharpshooter');
    addDays(1); G.food = Math.max(0, G.food - 10); closeModal(); if (carried < meat) toast(`You can only carry ${carried} of the ${meat} lbs you took.`); refresh(); persist(); done(carried);
  };
  doSpawn(); frame(); spawn = setInterval(doSpawn, 1000);
  tick = setInterval(() => { time--; const h = $('hs'); if (h) h.innerHTML = stats(); if (time <= 0) finish(); }, 1000);
}
document.addEventListener('DOMContentLoaded', () => {
  $('b-hunt').onclick = () => { if (G.phase !== 'trail' || G.busy) return toast('Settle your current business first.'); G.busy = true; refresh(); startHunt(got => { G.busy = false; G.note = got ? `The hunt brought **${got} lbs** of meat.` : ''; trailScene(); }); };
});

/* ---------- river fording mini-game ---------- */
function playFord(flow, helped, done) {
  const W = 480, H = 320; let hits = 0, p = 0, x = W / 2, tx = W / 2, dir = 0, over = false, last = performance.now(), cd = 0, obs = [], sp = 0, raf;
  const guideNote = helped ? `<p style="margin:6px 0 0;font:italic 13px var(--fell)">Your friends ease the way: the first ${helped > 1 ? 'two hits' : 'hit'} will be shrugged off.</p>` : '';
  openModal(sheet('🌊 Ford the River', `<p style="margin:0 0 8px">Steer the wagon with <b>← →</b> (or drag/tap) and dodge the drifting logs and rocks. Reach the far bank before the current beats you.</p><canvas class="cv" id="fcv" width="${W}" height="${H}" aria-label="River crossing game"></canvas><div style="display:flex;justify-content:space-between;font:12px var(--cin);margin-top:6px"><span id="fh">Hits: 0</span><span>Current: ${flow > 1.2 ? 'Fierce' : 'Strong'}</span></div>${guideNote}`, `<button class="btn ghost" data-act="skip">Skip (cross cautiously)</button>`, '', false), {
    lock: true, noFocus: true, acts: { skip: () => end(1) }
  });
  const cv = $('fcv'), c = cv.getContext('2d');
  const key = (e, v) => { if (['ArrowLeft', 'a', 'A'].includes(e.key)) dir = v ? -1 : (dir === -1 ? 0 : dir); if (['ArrowRight', 'd', 'D'].includes(e.key)) dir = v ? 1 : (dir === 1 ? 0 : dir); if (e.key.startsWith('Arrow')) e.preventDefault(); };
  const kd = e => key(e, 1), ku = e => key(e, 0); addEventListener('keydown', kd); addEventListener('keyup', ku);
  const pm = e => { const r = cv.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width * W; dir = 0; }; cv.addEventListener('pointerdown', pm); cv.addEventListener('pointermove', e => { if (e.buttons || e.pointerType === 'touch') pm(e); });
  function end(h) {
    if (over) return; over = true; cancelAnimationFrame(raf); removeEventListener('keydown', kd); removeEventListener('keyup', ku);
    const eff = Math.max(0, h - helped); closeModal(); done(eff);
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now; p += dt / (13 / 1); cd -= dt; sp -= dt;
    if (dir) tx = clamp(x + dir * 200, 20, W - 20); x += clamp(tx - x, -230 * dt, 230 * dt); x += 14 * flow * dt; x = clamp(x, 28, W - 28);
    if (sp <= 0 && p < .88) { sp = .75 / flow + Math.random() * .5; const log = Math.random() < .6; obs.push({ x: 30 + Math.random() * (W - 60), y: -30, w: log ? 70 + Math.random() * 40 : 28, h: log ? 14 : 28, log, v: 90 + 40 * flow + Math.random() * 40 }); }
    obs.forEach(o => { o.y += o.v * dt; o.x += 10 * flow * dt; });
    const wy = H - 52;
    obs = obs.filter(o => { if (o.y > H + 40) return false; if (cd <= 0 && Math.abs(o.x - x) < (o.w / 2 + 24) && Math.abs(o.y - wy) < o.h / 2 + 26) { hits++; cd = .9; $('fh').textContent = 'Hits: ' + hits; sfx.splash(); return false; } return true; });
    c.fillStyle = '#2f6277'; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(215,240,240,.25)'; c.lineWidth = 2;
    for (let i = 0; i < 16; i++) { const yy = ((i * 47 + now * .05 * flow) % (H + 20)) - 10, xx = (i * 83) % W; c.beginPath(); c.moveTo(xx, yy); c.quadraticCurveTo(xx + 12, yy - 5, xx + 24, yy); c.stroke(); }
    c.fillStyle = '#7a6240'; c.fillRect(0, H - 14, W, 14);
    if (p > .8) { const k = (p - .8) / .2; c.fillStyle = '#7a6240'; c.fillRect(0, 0, W, 30 + k * 60); c.fillStyle = '#4f7a33'; c.fillRect(0, 0, W, 14 + k * 50); }
    obs.forEach(o => { c.fillStyle = o.log ? '#5a3d22' : '#6e6a62'; if (o.log) { c.fillRect(o.x - o.w / 2, o.y - o.h / 2, o.w, o.h); c.fillStyle = '#7a5530'; c.fillRect(o.x - o.w / 2, o.y - o.h / 2, 6, o.h); } else { c.beginPath(); c.arc(o.x, o.y, o.w / 2, 0, 6.3); c.fill(); } });
    c.save(); c.translate(x, wy); if (cd > 0 && Math.floor(now / 90) % 2) c.globalAlpha = .45;
    c.fillStyle = '#8c5a2b'; c.fillRect(-22, -22, 44, 44); c.strokeStyle = '#3a2410'; c.lineWidth = 2; c.strokeRect(-22, -22, 44, 44);
    c.fillStyle = '#efe4c8'; c.beginPath(); c.moveTo(-18, 14); c.quadraticCurveTo(0, -34, 18, 14); c.fill(); c.stroke();
    c.fillStyle = '#6d4629'; c.fillRect(-12, -38, 8, 14); c.fillRect(4, -38, 8, 14); c.restore();
    c.fillStyle = 'rgba(0,0,0,.45)'; c.fillRect(10, 8, W - 20, 8); c.fillStyle = '#f5cb5c'; c.fillRect(10, 8, (W - 20) * Math.min(1, p), 8);
    if (p >= 1) return end(hits);
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);
}

/* ---------- map ---------- */
function openMap() {
  const path = 'M560,225 C510,215 480,175 430,182 S345,150 300,128 S205,122 168,86 S92,74 44,100';
  const html = sheet('🗺️ The Oregon Trail', `<svg viewBox="0 0 600 270" style="width:100%;border:2px solid #8e6c46;border-radius:5px;background:#e8d5aa"><defs><pattern id="mp" width="8" height="8" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".6" fill="#b79b66" opacity=".5"/></pattern></defs><rect width="600" height="270" fill="url(#mp)"/>
    <path d="M0,60 L60,35 L120,70 L180,30 L240,65 L300,40 L360,80 L360,0 L0,0Z" fill="#c9b387" opacity=".6"/>
    <g fill="#9a8458" opacity=".7"><path d="M250,150 l16,-30 l16,30z M285,160 l14,-26 l14,26z M215,140 l12,-22 l12,22z M320,150 l12,-20 l12,20z"/></g>
    <path d="M590,150 Q500,170 450,150 T330,200 T180,180" stroke="#6f9fb0" stroke-width="5" fill="none" opacity=".55"/><path d="M40,200 Q100,170 170,200" stroke="#6f9fb0" stroke-width="7" fill="none" opacity=".5"/>
    <path id="tp" d="${path}" fill="none" stroke="#7a1f1d" stroke-width="3" stroke-dasharray="7 6"/><g id="mk"></g>
    <text x="22" y="258" font-family="Cinzel,serif" font-size="11" fill="#5a4020">← WEST · Oregon</text><text x="578" y="258" text-anchor="end" font-family="Cinzel,serif" font-size="11" fill="#5a4020">Missouri · EAST →</text></svg>
    <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px">${Story.milestones.map(m => `<span class="chip ${G.passed.includes(m.id) ? 'up' : ''}">${G.passed.includes(m.id) ? '✔' : '○'} ${esc(m.name)} · ${m.at} mi</span>`).join('')}</div>`, '', 'wide');
  openModal(html, { acts: { x: () => closeModal() } });
  const tp = $('tp'), len = tp.getTotalLength(), mk = $('mk');
  Story.milestones.forEach(m => { const pt = tp.getPointAtLength(len * m.at / 2000), done = G.passed.includes(m.id); mk.innerHTML += `<circle cx="${pt.x}" cy="${pt.y}" r="5" fill="${done ? '#2a4d32' : '#f5ebd7'}" stroke="#3a2410" stroke-width="1.5"/><text x="${pt.x}" y="${pt.y - 9}" text-anchor="middle" font-family="Cinzel,serif" font-size="8.5" font-weight="700" fill="#3a2410">${esc(m.name.split(',')[0])}</text>`; });
  const w = tp.getPointAtLength(len * clamp(G.miles / 2000, 0, 1)); mk.innerHTML += `<text x="${w.x}" y="${w.y + 6}" text-anchor="middle" font-size="22">🛻</text>`;
}

/* ---------- journal, badges, roster ---------- */
function openJournal() {
  const e = G.journal.slice().reverse().map(j => `<div class="ent ${j.kind !== 'letter' ? 'note2' : ''}"><small>${j.kind === 'letter' ? '✉️ Letter to Rebecca' : j.kind === 'history' ? '📚 History note' : '📝 Field note'} · ${esc(j.day)} · ${esc(j.place)}</small>${fmt(j.text, false)}</div>`).join('') || '<p><i>Your journal is empty. Letters to Rebecca and history notes will appear here as you travel.</i></p>';
  openModal(sheet('📖 Journal & Letters', e, `<button class="btn gold" data-act="x">Close</button>`), { acts: { x: () => closeModal() } });
}
function openBadges() {
  openModal(sheet('🏅 Frontier Badges', `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:10px">${Story.badges.map(b => { const u = G.badges.includes(b.id); return `<div class="badge ${u ? '' : 'lock'}"><div class="ci">${b.icon}</div><div><h4>${b.title}</h4><p>${b.desc}</p><small style="font:700 9px var(--cin);color:${u ? 'var(--green)' : '#78716c'}">${u ? '★ EARNED' : '🔒 LOCKED'}</small></div></div>`; }).join('')}</div>`, `<button class="btn gold" data-act="x">Close</button>`), { acts: { x: () => closeModal() } });
}
const PRESETS = { vance: { cap: 'Silas Vance', portrait: 'vance', comps: ['Abigail', 'Jebediah', 'Maeve', 'Clara'] }, sterling: { cap: 'Abigail Sterling', portrait: 'sterling', comps: ['Prudence', 'Samuel', 'Constance', 'Thomas'] }, clark: { cap: 'Jebediah Clark', portrait: 'clark', comps: ['Martha', 'Ezra', 'Hannah', 'Gideon'] } };
function openRoster(after) {
  const inp = (id, v, l) => `<div><label class="f" for="${id}">${l}</label><input class="t" id="${id}" maxlength="24" value="${esc(v)}"></div>`;
  const body = `<p style="margin:0 0 8px;font-style:italic">Name your wagon party, or choose a historic pioneer family:</p><div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:8px"><button class="btn" data-act="p" data-k="vance">The Vance Party</button><button class="btn" data-act="p" data-k="sterling">The Sterling Clan</button><button class="btn" data-act="p" data-k="clark">The Clark Homesteaders</button></div>
    <div style="display:flex;gap:12px;align-items:center"><div class="portrait" id="rp">${Art.portrait(G.captain.portrait)}</div>${inp('r-cap', G.captain.name, 'Wagon captain (you)').replace('<div>', '<div style="flex:1">')}</div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:0 10px">${G.comps.map((c, i) => inp('r-c' + i, c.name, ['Companion 1 (healer)', 'Companion 2', 'Companion 3', 'Companion 4 (child)'][i])).join('')}</div>`;
  let portrait = G.captain.portrait;
  openModal(sheet('🪶 Expedition Register', body, `<button class="btn gold" data-act="save">Save register</button>`, '', !!after === false), {
    lock: !!after, acts: {
      x: () => closeModal(), p: b => { const p = PRESETS[b.dataset.k]; $('r-cap').value = p.cap; portrait = p.portrait; $('rp').innerHTML = Art.portrait(portrait); p.comps.forEach((n, i) => $('r-c' + i).value = n); sfx.click(); },
      save: () => { const v = $('r-cap').value.trim(); if (v) G.captain.name = v; G.captain.portrait = portrait; G.comps.forEach((c, i) => { const n = $('r-c' + i).value.trim(); if (n) c.name = n; }); closeModal(); refresh(); persist(); if (after) after(); else if (G.phase === 'trail' && !G.busy) trailScene(); }
    }
  });
}
