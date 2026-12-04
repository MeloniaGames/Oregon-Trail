/* Illustrated vector art: portraits, animated landscapes, animals, endings. No images needed. */
const Art = (() => {
  let U = 0;
  const f = n => Math.round(n * 10) / 10;

  /* ---------- helpers ---------- */
  function ridge(seed, y, amp, fill, extra = '') {
    let d = `M0,${y}`;
    for (let x = 0; x <= 600; x += 15) {
      const v = Math.sin(x * 0.011 + seed) + 0.55 * Math.sin(x * 0.029 + seed * 2.3) + 0.25 * Math.sin(x * 0.07 + seed * 5);
      d += ` L${x},${f(y + amp * v)}`;
    }
    return `<path d="${d} L600,300 L0,300Z" fill="${fill}" ${extra}/>`;
  }
  const SKY = {
    dawn: ['#3b4f78', '#d98b6a', '#fbd08a'], day: ['#3c6f9a', '#8fc0dc', '#f6dfae'],
    dusk: ['#262c55', '#b5527a', '#f59e5b'], night: ['#060a18', '#111d3a', '#27375f'], storm: ['#262f3a', '#46535f', '#7a8794']
  };
  function sky(time = 'day') {
    const id = 's' + ++U, c = SKY[time] || SKY.day;
    let s = `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset=".6" stop-color="${c[1]}"/><stop offset="1" stop-color="${c[2]}"/></linearGradient></defs><rect width="600" height="300" fill="url(#${id})"/>`;
    if (time === 'night') {
      for (let i = 0; i < 46; i++) s += `<circle cx="${(i * 97) % 600}" cy="${(i * 53) % 150}" r="${i % 5 ? .7 : 1.4}" fill="#fff" opacity="${.4 + (i % 4) * .15}"/>`;
      s += `<circle cx="470" cy="55" r="20" fill="#f3efd9"/><circle cx="478" cy="50" r="18" fill="#111d3a" opacity=".12"/>`;
    } else if (time === 'day') s += `<circle cx="95" cy="52" r="26" fill="#fff6c9" opacity=".9"/><circle cx="95" cy="52" r="48" fill="#fff6c9" opacity=".18"/>`;
    else if (time === 'dawn') s += `<circle cx="120" cy="168" r="42" fill="#ffe7a6" opacity=".85"/><circle cx="120" cy="168" r="90" fill="#ffd68a" opacity=".2"/>`;
    else if (time === 'dusk') s += `<circle cx="480" cy="170" r="38" fill="#ffd28a" opacity=".9"/><circle cx="480" cy="170" r="85" fill="#ff9a62" opacity=".22"/>`;
    if (time !== 'night') {
      const cl = time === 'storm' ? '#3a4552' : '#fff';
      const op = time === 'storm' ? .9 : .55;
      s += `<g opacity="${op}" fill="${cl}"><g class="cloud"><ellipse cx="80" cy="60" rx="46" ry="11"/><ellipse cx="108" cy="52" rx="30" ry="12"/></g><g class="cloud" style="animation-delay:-40s;animation-duration:120s"><ellipse cx="60" cy="100" rx="55" ry="10"/><ellipse cx="90" cy="92" rx="32" ry="12"/></g><g class="cloud" style="animation-delay:-70s"><ellipse cx="40" cy="35" rx="38" ry="8"/></g></g>`;
    }
    return s;
  }
  function shade(time) {
    if (time === 'night') return '<rect width="600" height="300" fill="#060a1c" opacity=".45"/>';
    if (time === 'dusk') return '<rect width="600" height="300" fill="#7a2a4a" opacity=".13"/>';
    if (time === 'storm') return '<rect width="600" height="300" fill="#10161d" opacity=".25"/>';
    return '';
  }
  const tree = (x, y, s = 1, c = '#1f4a2c') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-2" y="-6" width="4" height="8" fill="#3a2410"/><polygon points="0,-48 -13,-22 13,-22" fill="${c}"/><polygon points="0,-36 -16,-8 16,-8" fill="${c}"/><polygon points="0,-22 -19,2 19,2" fill="${c}"/></g>`;
  const cotton = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-2" y="-14" width="4" height="16" fill="#4a3320"/><circle cx="0" cy="-22" r="13" fill="#5b7a3a"/><circle cx="-9" cy="-15" r="9" fill="#4d6b31"/><circle cx="9" cy="-16" r="9" fill="#668a40"/></g>`;
  const tipi = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><polygon points="0,-34 -17,0 17,0" fill="#e8d7b0" stroke="#6b4f2a" stroke-width="1.2"/><polygon points="0,-12 -5,0 5,0" fill="#2a1a0f"/><path d="M-5,-30 L-13,-40 M5,-30 L13,-40" stroke="#3a2410" stroke-width="1.5"/><path d="M-12,-8 H12" stroke="#a24b2a" stroke-width="2"/></g>`;
  const person = (x, y, c = '#6b3a2a', s = 1, hat = '#2a1a0f') => `<g transform="translate(${x},${y}) scale(${s})"><rect x="-4" y="-18" width="8" height="18" rx="2" fill="${c}"/><circle cx="0" cy="-22" r="4.2" fill="#e0b894"/><rect x="-6" y="-27" width="12" height="3" rx="1.5" fill="${hat}"/></g>`;
  const flag = (x, y, c = '#b3262e') => `<g transform="translate(${x},${y})"><rect width="1.8" height="46" x="0" y="-46" fill="#3a2a1a"/><path d="M1.8,-46 q12,-6 24,0 v14 q-12,-6 -24,0z" fill="${c}"><animate attributeName="d" dur="2.4s" repeatCount="indefinite" values="M1.8,-46 q12,-6 24,0 v14 q-12,-6 -24,0z;M1.8,-46 q12,6 24,0 v14 q-12,6 -24,0z;M1.8,-46 q12,-6 24,0 v14 q-12,-6 -24,0z"/></path></g>`;
  const grass = (n, y0, y1, c = '#3d5528') => { let s = ''; for (let i = 0; i < n; i++) { const x = (i * 83 + 17) % 600, y = y0 + ((i * 47) % (y1 - y0)); s += `<path d="M${x},${y} q-2,-8 -4,-10 M${x},${y} q0,-9 1,-12 M${x},${y} q3,-7 5,-9" stroke="${c}" stroke-width="1.2" fill="none"/>`; } return s; };
  const flowers = (n, y0, y1) => { let s = ''; const cs = ['#f2c14e', '#e76f51', '#e9d8f5', '#fff']; for (let i = 0; i < n; i++) s += `<circle cx="${(i * 71 + 40) % 600}" cy="${y0 + ((i * 29) % (y1 - y0))}" r="1.6" fill="${cs[i % 4]}"/>`; return s; };
  const bison = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})" fill="#2b1d12"><ellipse cx="0" cy="-8" rx="10" ry="6.5"/><ellipse cx="-9" cy="-9" rx="5" ry="5.5"/><rect x="-7" y="-4" width="2" height="6"/><rect x="6" y="-4" width="2" height="6"/></g>`;

  function ox(x, c, d) { return `<g transform="translate(${x},0)"><g fill="${c}"><rect x="9" y="-14" width="4" height="14"/><rect x="26" y="-14" width="4" height="14"/><rect x="${d ? 4 : 14}" y="-14" width="4" height="14"/><rect x="31" y="-14" width="4" height="14"/><ellipse cx="22" cy="-26" rx="18" ry="11"/><ellipse cx="9" cy="-33" rx="9" ry="9"/><ellipse cx="-3" cy="-26" rx="8" ry="5.5" transform="rotate(14 -3 -26)"/></g><path d="M-8,-31 q-5,-6 -1,-10 M2,-34 q2,-8 8,-8" stroke="#e8dcc0" stroke-width="2.2" fill="none"/><circle cx="-1" cy="-28" r="1.2" fill="#000"/></g>`; }
  function wagon(x, y, s = 1, o = {}) {
    const rw = o.broken ? `<g transform="translate(112,-4) rotate(18)"><circle r="12" fill="none" stroke="#3a2410" stroke-width="3" stroke-dasharray="40 10"/></g>` :
      `<g class="wheel"><circle cx="100" cy="-12" r="12" fill="none" stroke="#3a2410" stroke-width="3"/><path d="M100,-24V0M88,-12H112M91.5,-20.5L108.5,-3.5M108.5,-20.5L91.5,-3.5" stroke="#3a2410" stroke-width="1.4"/></g>`;
    return `<g class="${o.moving === false ? 'still' : ''}" transform="translate(${x},${y}) scale(${s})"><g class="${o.moving === false ? '' : 'wag'}">
      ${ox(8, '#4a2f1b', 1)}${ox(0, '#6d4629', 0)}
      <path d="M30,-24 L62,-22" stroke="#3b2a1a" stroke-width="2.4"/>
      <path d="M58,-22 L116,-22 L112,-7 L62,-7Z" fill="#8c5a2b" stroke="#3a2410" stroke-width="1.5"/>
      <path d="M58,-22 Q88,-70 118,-22Z" fill="#efe4c8" stroke="#8a7a55" stroke-width="1.5"/>
      <path d="M72,-23 Q76,-50 74,-58 M88,-22 Q90,-52 88,-64 M104,-22 Q104,-48 102,-56" stroke="#cdbf9a" stroke-width="1" fill="none"/>
      <path d="M62,-22 Q58,-34 64,-44" stroke="#6b5a3a" stroke-width="1" fill="none"/>
      <g class="wheel"><circle cx="72" cy="-9" r="9" fill="none" stroke="#3a2410" stroke-width="3"/><path d="M72,-18V0M63,-9H81M65.6,-15.4L78.4,-2.6M78.4,-15.4L65.6,-2.6" stroke="#3a2410" stroke-width="1.3"/></g>
      ${rw}</g></g>`;
  }
  const ground = (c1, c2, y = 205) => `<path d="M0,${y} Q150,${y - 20} 320,${y - 5} T600,${y - 12} V300 H0Z" fill="${c1}"/><path d="M0,${y + 38} Q300,${y + 15} 600,${y + 34} V300 H0Z" fill="${c2}"/>`;
  const trailPath = `<path d="M-10,262 Q200,236 330,246 T620,226" stroke="#a9825a" stroke-width="16" fill="none" opacity=".55" stroke-linecap="round"/><path d="M-10,262 Q200,236 330,246 T620,226" stroke="#7a5a3a" stroke-width="2.5" fill="none" stroke-dasharray="14 18" opacity=".6"/>`;
  function water(y, c1, c2, flow = 1) {
    let s = `<rect y="${y}" width="600" height="${300 - y}" fill="${c1}"/><rect y="${y + 38}" width="600" height="${262 - y - 38}" fill="${c2}" opacity=".7"/>`;
    for (let i = 0; i < 12; i++) s += `<path class="wv" style="animation-delay:${-i * .5}s;animation-duration:${(3 + i % 3) / flow}s" d="M${(i * 71) % 560},${y + 10 + (i * 19) % (270 - y)} q12,-5 24,0 t24,0" stroke="#d9efee" stroke-width="1.6" fill="none" opacity=".5"/>`;
    return s;
  }
  const bldg = (x, y, w, h, roof = '#6d301e', wall = '#6b4a2b') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${wall}" stroke="#1d1107" stroke-width="1.6"/><polygon points="${x - 5},${y} ${x + w / 2},${y - 20} ${x + w + 5},${y}" fill="${roof}" stroke="#1d1107" stroke-width="1.3"/><rect x="${x + w / 2 - 6}" y="${y + h - 22}" width="12" height="22" fill="#1d1107"/><rect x="${x + 6}" y="${y + 8}" width="10" height="10" fill="#f9d96a"/>`;
  const stockade = (x, y, w, h, c = '#7a5834') => { let s = ''; for (let i = 0; i < w; i += 7) s += `<path d="M${x + i},${y + h} V${y + 3} L${x + i + 3.5},${y - 2} L${x + i + 7},${y + 3} V${y + h}" fill="${c}" stroke="#2a1a0c" stroke-width=".9"/>`; return s; };
  const fire = (x, y, s = 1) => `<g transform="translate(${x},${y}) scale(${s})"><circle r="30" cy="-6" fill="#ff9a3c" opacity=".25"/><path d="M-9,0 L9,-3 M-9,-3 L9,0" stroke="#3a2410" stroke-width="3"/><path class="flame" d="M0,-4 Q-9,-12 -3,-26 Q2,-18 4,-22 Q10,-12 0,-4Z" fill="#ff8a1f"/><path class="flame" style="animation-delay:-.2s" d="M0,-4 Q-4,-10 0,-17 Q4,-10 0,-4Z" fill="#ffd45c"/></g>`;

  /* ---------- scenes ---------- */
  const SC = {
    independence: t => ridge(1, 168, 6, '#6e5a3c') + ground('#5a4630', '#473623', 200) + bldg(60, 150, 70, 52, '#6d301e') + bldg(160, 156, 56, 46, '#4a3a2a', '#7a5a3a') +
      `<rect x="240" y="120" width="190" height="82" fill="#3b2515" stroke="#1d1107" stroke-width="2.5"/><polygon points="226,120 335,76 444,120" fill="#6d301e" stroke="#1d1107" stroke-width="2"/><rect x="262" y="96" width="146" height="20" rx="2" fill="#2a1a0f" stroke="#c29b38" stroke-width="1.6"/><text x="335" y="110" text-anchor="middle" font-family="Cinzel,serif" font-size="11" font-weight="700" fill="#f5cb5c" letter-spacing="1.5">GENERAL OUTFITTERS</text><rect x="262" y="136" width="30" height="30" fill="#fde047" stroke="#1a110a" stroke-width="2"/><rect x="378" y="136" width="30" height="30" fill="#fde047" stroke="#1a110a" stroke-width="2"/><rect x="316" y="148" width="40" height="54" fill="#1a110a"/><rect x="226" y="198" width="218" height="8" fill="#2a1a0f"/>` +
      `<rect x="200" y="182" width="22" height="26" rx="5" fill="#6b4a2b" stroke="#1d1107" stroke-width="1.5"/><rect x="452" y="178" width="26" height="28" fill="#7b5a38" stroke="#1d1107" stroke-width="1.5"/>` + trailPath + person(228, 226, '#3a5a80') + person(460, 232, '#7a3a3a', 1.1) + wagon(470, 252, .62, { moving: false }) + flag(560, 200),
    prairie: t => ridge(2, 150, 14, t === 'night' ? '#26342f' : '#5c7a68') + ridge(4, 176, 12, '#4f6a3c') + ground('#556b33', '#3f5427', 208) + grass(40, 190, 290) + flowers(26, 215, 290) + bison(90, 188, .8) + bison(110, 192, .8) + bison(136, 186, .7) + bison(480, 182, .6) + trailPath,
    river: (t, o = {}) => ridge(3, 142, 10, '#4d6a56') + `<rect y="150" width="600" height="30" fill="#486a3c"/>` + [30, 90, 180, 260, 400, 500, 560].map((x, i) => cotton(x, 164 + (i % 3) * 3, .8 + (i % 2) * .15)).join('') + water(176, '#35677a', '#2a5262', o.flow || 1) + `<path d="M0,300 Q150,262 300,282 T600,270 V300Z" fill="#7a6240"/>` + (o.ferry ? `<g transform="translate(250,214)"><path d="M0,0 H110 L100,14 H10Z" fill="#7a5834" stroke="#2a1a0c" stroke-width="1.5"/><path d="M0,0 H110" stroke="#c9a56a" stroke-width="3"/></g><path d="M20,178 L40,270" stroke="#a9825a" stroke-width="1.4"/>` : '') + wagon(430, 262, .5, { moving: false }),
    kearny: t => ridge(5, 158, 8, '#7a8a5a') + ground('#6b7a3e', '#566429', 205) + stockade(190, 148, 170, 56) + `<rect x="190" y="160" width="170" height="2" fill="#2a1a0c"/>` + bldg(206, 156, 44, 36, '#5b4a35', '#8a6a44') + bldg(290, 160, 48, 34, '#5b4a35', '#8a6a44') + `<rect x="258" y="162" width="22" height="42" fill="#1a110a"/>` + flag(272, 150, '#b3262e') + person(165, 232, '#2f4a7a', 1.1, '#1a2a4a') + person(385, 236, '#2f4a7a', 1.1, '#1a2a4a') + trailPath + wagon(430, 258, .55),
    courthouse: t => ridge(6, 168, 6, '#8a7a50') + ground('#7d7a46', '#625f33', 212) + `<path d="M200,212 L214,92 Q250,76 300,80 L338,96 L356,212Z" fill="#c6a273" stroke="#6b4a2a" stroke-width="2"/><path d="M214,92 Q250,76 300,80 L338,96 Q300,104 250,98Z" fill="#e0c597"/><path d="M230,100 L228,212 M262,98 L264,212 M298,98 L306,212 M325,100 L336,212" stroke="#9c7a4c" stroke-width="2" opacity=".7"/><path d="M420,212 L430,150 Q452,142 474,152 L486,212Z" fill="#b99564" stroke="#6b4a2a" stroke-width="1.6"/>` + grass(26, 210, 290, '#6b6a38') + trailPath + wagon(70, 256, .6),
    chimney: t => ridge(7, 170, 5, '#8c7a56') + ground('#7a7a44', '#5e5d30', 214) + `<path d="M170,214 Q250,196 300,150 L322,150 Q350,196 440,214Z" fill="#c9a577" stroke="#6b4a2a" stroke-width="2"/><path d="M299,152 L304,36 L316,36 L322,152Z" fill="#dcc08f" stroke="#6b4a2a" stroke-width="1.8"/><path d="M308,40 L306,150 M313,40 L315,150" stroke="#b08c5b" stroke-width="1.5"/><path d="M304,36 Q310,28 316,36Z" fill="#e8d3a6"/>` + grass(26, 214, 290, '#6b6a38') + trailPath + wagon(60, 256, .6) + person(500, 238, '#6b3a2a', 1.1),
    laramie: t => ridge(8, 158, 10, '#6e7f58') + ground('#6a7a3c', '#54642a', 206) + `<rect x="210" y="128" width="190" height="78" fill="#c9ad7c" stroke="#5a4020" stroke-width="2.2"/><rect x="210" y="124" width="190" height="6" fill="#b09260"/><rect x="204" y="116" width="26" height="90" fill="#bfa271" stroke="#5a4020" stroke-width="2"/><rect x="384" y="116" width="26" height="90" fill="#bfa271" stroke="#5a4020" stroke-width="2"/><rect x="282" y="152" width="46" height="54" rx="22" fill="#2a1a0c"/><rect x="226" y="146" width="12" height="14" fill="#2a1a0c"/><rect x="372" y="146" width="12" height="14" fill="#2a1a0c"/>` + flag(307, 124, '#b3262e') + tipi(110, 230, 1.15) + tipi(150, 240, 1) + tipi(470, 234, 1.1) + tipi(515, 242, .95) + fire(130, 262, .5) + trailPath + wagon(300, 262, .5),
    indrock: t => ridge(9, 168, 6, '#8a7a5a') + ground('#8a7a48', '#6e6234', 216) + `<path d="M120,222 Q130,120 270,100 Q420,92 480,222Z" fill="#8f8a84" stroke="#4d4a46" stroke-width="2.2"/><path d="M150,200 Q200,150 270,140 Q380,132 440,200" fill="none" stroke="#a9a49d" stroke-width="4" opacity=".6"/>` + [[210, 170], [250, 160], [300, 150], [350, 168], [390, 180], [280, 190]].map(([x, y]) => `<path d="M${x},${y} h14 M${x + 2},${y + 5} h10" stroke="#3a3632" stroke-width="2" opacity=".75"/>`).join('') + `<g opacity=".95">${person(510, 240, '#8a3a3a')}${person(525, 242, '#3a5a80', .95)}${person(60, 246, '#5a3a6a')}</g>` + grass(24, 220, 290, '#6b6a38') + trailPath + wagon(50, 258, .6),
    southpass: t => `<path d="M0,170 L70,88 L110,128 L170,70 L240,150 L300,160 L370,140 L440,60 L510,120 L560,92 L600,150 V300 H0Z" fill="#7d8aa0"/><path d="M170,70 L190,96 L170,92 L150,100Z M440,60 L462,92 L440,86 L420,96Z M70,88 L88,108 L68,104 L52,110Z" fill="#fff" opacity=".9"/>` + ridge(10, 172, 7, '#7a8a62') + ground('#8a8450', '#6e6a3a', 214) + grass(34, 205, 290, '#7a7a44') + `<g fill="#6b7b5a">${[40, 140, 255, 360, 470, 540].map((x, i) => `<ellipse cx="${x}" cy="${222 + (i % 3) * 14}" rx="9" ry="5"/>`).join('')}</g>` + trailPath + wagon(300, 258, .66) + `<g transform="translate(470,200)"><rect x="0" y="-30" width="3" height="30" fill="#4a3a28"/><rect x="-14" y="-28" width="34" height="11" fill="#d9c9a0" stroke="#5a4020"/><text x="3" y="-20" text-anchor="middle" font-family="Cinzel,serif" font-size="5.5" font-weight="700" fill="#3a2410">CONT. DIVIDE</text></g>`,
    hall: t => ridge(11, 160, 12, '#6f7d66') + ground('#756f3c', '#5b5630', 208) + stockade(200, 138, 190, 70) + `<rect x="200" y="150" width="190" height="2" fill="#2a1a0c"/>` + bldg(216, 160, 52, 40, '#4a3a2a', '#8a6a44') + bldg(314, 164, 50, 36, '#4a3a2a', '#8a6a44') + `<rect x="272" y="160" width="30" height="48" fill="#1a110a"/>` + flag(296, 138, '#b3262e') + `<g transform="translate(300,100)"><rect width="22" height="4" fill="#fff" opacity="0"/></g>` + person(180, 232, '#a3262e', 1.1, '#1a1a1a') + trailPath + wagon(430, 258, .55) + grass(20, 214, 290, '#7a7a44'),
    snake: t => `<path d="M0,120 L0,300 H600 V120 L560,150 L520,108 L470,150 L420,100 L340,150 L260,98 L190,150 L120,104 L60,150Z" fill="#5a4a3e"/><path d="M0,150 H600 V300 H0Z" fill="#7a6a48"/><path d="M0,150 L40,130 L80,150 L130,126 L190,150 L260,124 L330,150 L420,128 L500,150 L560,130 L600,150" fill="#4a3c32"/>` + water(188, '#3a6b80', '#2c5668', 1.6) + `<ellipse cx="190" cy="236" rx="46" ry="9" fill="#8a7a50"/><ellipse cx="320" cy="250" rx="60" ry="10" fill="#8a7a50"/><ellipse cx="450" cy="232" rx="42" ry="8" fill="#8a7a50"/><g fill="#6b7b5a"><ellipse cx="180" cy="228" rx="10" ry="5"/><ellipse cx="330" cy="242" rx="12" ry="6"/></g>` + wagon(120, 262, .5, { moving: false }),
    dalles: t => `<path d="M0,150 L50,100 L110,140 L180,86 L260,138 L340,96 L420,140 L500,92 L600,140 V300H0Z" fill="#5d7867"/><path d="M270,70 L300,18 L330,70Z" fill="#c9d4e2"/><path d="M250,100 L300,18 L350,100 Q300,80 250,100Z" fill="#8795ab"/><path d="M300,18 L318,48 L300,42 L286,52Z" fill="#fff"/>` + [20, 70, 120, 480, 530, 580, 440].map((x, i) => tree(x, 168 + (i % 3) * 5, .8 + (i % 2) * .2)).join('') + water(180, '#2f6a86', '#27566d', 1.4) + `<g transform="translate(330,222)"><path d="M0,0 H92 L88,12 H4Z" fill="#8a6a40" stroke="#2a1a0c" stroke-width="1.5"/><path d="M16,0 V-30 M16,-28 H46 L40,-6 H16Z" stroke="#3a2410" stroke-width="1.5" fill="#efe4c8"/></g>` + `<path d="M0,300 Q150,258 300,276 T600,262 V300Z" fill="#6e5836"/>` + wagon(60, 264, .55, { moving: false }) + tree(520, 256, 1.2),
    willamette: t => `<path d="M0,170 L70,138 L150,164 L240,118 L330,160 L430,124 L520,158 L600,132 V300H0Z" fill="#5d8a76"/><path d="M215,128 L240,86 L262,128Z" fill="#dfe8f0"/>` + ridge(12, 178, 10, '#4d8a3c') + ground('#3f8a3a', '#2f6e2c', 212) + [60, 110, 160, 440, 500, 560].map((x, i) => `<g transform="translate(${x},${236 + (i % 2) * 14})"><rect x="-2" y="-12" width="4" height="12" fill="#4a3320"/><circle cy="-20" r="12" fill="#3f7a2c"/><circle cx="-4" cy="-22" r="2" fill="#e5484d"/><circle cx="5" cy="-18" r="2" fill="#e5484d"/><circle cx="2" cy="-26" r="2" fill="#e5484d"/></g>`).join('') + `<rect x="250" y="176" width="110" height="52" fill="#d8c8a2" stroke="#4a3320" stroke-width="2"/><polygon points="240,176 305,128 370,176" fill="#8c2d19" stroke="#2b1a0e" stroke-width="2"/><rect x="292" y="196" width="26" height="32" fill="#4a3320"/><rect x="262" y="190" width="18" height="16" fill="#f9d96a" stroke="#4a3320"/><rect x="330" y="190" width="18" height="16" fill="#f9d96a" stroke="#4a3320"/><rect x="340" y="140" width="10" height="26" fill="#6b5a4a"/><path d="M345,136 q-6,-10 2,-20 q-2,10 8,6" stroke="#fff" stroke-width="3" fill="none" opacity=".6"/>` + `<path d="M0,238 H600" stroke="#8a6a3a" stroke-width="3" stroke-dasharray="3 6" opacity=".7"/>` + person(220, 250, '#6b3a2a', 1.2) + person(236, 252, '#a33a5a', 1.05, '#d9c9a0') + wagon(470, 264, .55, { moving: false }),
    hills: t => `<path d="M0,170 L70,100 L120,140 L190,84 L260,150 L330,120 L420,76 L500,130 L560,104 L600,150 V300H0Z" fill="#7d8aa0"/>` + ridge(10, 176, 8, '#7a8a62') + ground('#8a8450', '#6e6a3a', 214) + grass(34, 205, 290, '#7a7a44') + `<g fill="#6b7b5a">${[40, 140, 255, 360, 470, 540].map((x, i) => `<ellipse cx="${x}" cy="${222 + (i % 3) * 14}" rx="9" ry="5"/>`).join('')}</g>` + trailPath,
    dry: t => `<path d="M0,130 L0,300 H600 V130 L540,160 L480,120 L400,164 L330,118 L250,160 L170,122 L90,160Z" fill="#9a6a44"/><path d="M0,170 H600 V300 H0Z" fill="#a78a58"/>` + ridge(14, 184, 6, '#8e7646') + ground('#a08a56', '#85703f', 220) + `<g fill="#7a8a62">${[30, 120, 210, 330, 440, 520, 580].map((x, i) => `<ellipse cx="${x}" cy="${226 + (i % 3) * 16}" rx="12" ry="6"/>`).join('')}</g>` + trailPath,
    forest: t => `<path d="M0,150 L50,100 L110,140 L180,90 L260,138 L340,96 L420,140 L500,92 L600,140 V300H0Z" fill="#4f6f60"/>` + ridge(15, 172, 9, '#3d6a3a') + ground('#3a6e32', '#2b5626', 214) + [20, 60, 110, 150, 470, 520, 560, 590].map((x, i) => tree(x, 190 + (i % 3) * 8, 1 + (i % 2) * .3)).join('') + trailPath,
    camp: t => ridge(13, 162, 12, '#1b2a2a') + ground('#222f22', '#18231a', 210) + fire(300, 262, 1.5) + wagon(70, 252, .8, { moving: false }) + [[210, 256], [390, 256], [255, 270], [345, 270]].map(([x, y]) => person(x, y, '#5a3a2a', 1.2)).join('') + `<path d="M0,285 Q300,270 600,285" stroke="#2a3a2a" fill="none"/>`
  };
  const SCENE_TIME = { independence: 'dawn', camp: 'night' };

  function scene(id, o = {}) {
    const kind = o.kind || id;
    const time = o.time || SCENE_TIME[kind] || 'day';
    const fn = SC[kind] || SC.prairie;
    let body = fn(time, o);
    if (o.broken) body += wagon(250, 258, .75, { broken: true, moving: false }) + `<text x="332" y="190" font-size="26">⚠️</text>`;
    else if (o.wagon) body += wagon(190, 252, .85, { moving: o.moving });
    return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="img" aria-label="${o.label || 'Illustrated scene'}">${sky(time)}${body}${shade(time)}</svg>`;
  }

  /* ---------- portraits ---------- */
  function face(o) {
    const sk = o.skin || '#dcb892', hr = o.hair || '#3a2517', cl = o.cloth || '#4d321d', kid = o.kid;
    const fw = kid ? 17 : 20, fh = kid ? 20 : 24, cy = kid ? 60 : 55;
    let s = `<defs><radialGradient id="pg${++U}" cx=".5" cy=".4" r=".8"><stop offset="0" stop-color="${o.bg || '#3a2c20'}"/><stop offset="1" stop-color="#120c07"/></radialGradient></defs><rect width="100" height="120" fill="url(#pg${U})"/>`;
    if (o.hairStyle === 'long' || o.hairStyle === 'braids') s += `<path d="M26,${cy - 12} Q50,${cy - 40} 74,${cy - 12} L${o.hairStyle === 'braids' ? 78 : 80},${cy + 42} L20,${cy + 42}Z" fill="${hr}"/>`;
    s += `<path d="M14,120 Q18,${cy + 32} 50,${cy + 28} Q82,${cy + 32} 86,120Z" fill="${cl}" stroke="rgba(0,0,0,.35)" stroke-width="1.5"/>`;
    if (o.collar) s += `<path d="M38,${cy + 30} L50,${cy + 46} L62,${cy + 30} L56,${cy + 28} L50,${cy + 36} L44,${cy + 28}Z" fill="${o.collar}"/>`;
    if (o.vest) s += `<path d="M30,120 L36,${cy + 34} L50,${cy + 50} L64,${cy + 34} L70,120Z" fill="${o.vest}"/>`;
    if (o.stripes) s += `<path d="M30,120 V${cy + 36} M42,120 V${cy + 32} M58,120 V${cy + 32} M70,120 V${cy + 36}" stroke="${o.stripes}" stroke-width="3"/>`;
    s += `<rect x="43" y="${cy + 14}" width="14" height="18" fill="${sk}"/><path d="M43,${cy + 24} Q50,${cy + 30} 57,${cy + 24} V${cy + 32} H43Z" fill="rgba(0,0,0,.14)"/>`;
    s += `<ellipse cx="${50 - fw}" cy="${cy + 2}" rx="3.5" ry="5" fill="${sk}"/><ellipse cx="${50 + fw}" cy="${cy + 2}" rx="3.5" ry="5" fill="${sk}"/>`;
    s += `<ellipse cx="50" cy="${cy}" rx="${fw}" ry="${fh}" fill="${sk}"/><ellipse cx="${50 + fw * .35}" cy="${cy + 4}" rx="${fw * .6}" ry="${fh * .85}" fill="rgba(0,0,0,.06)"/>`;
    const hs = o.hairStyle || 'short';
    if (hs !== 'bald') s += `<path d="M${50 - fw - 1},${cy - 6} Q${50 - fw},${cy - fh - 6} 50,${cy - fh - 4} Q${50 + fw},${cy - fh - 6} ${50 + fw + 1},${cy - 6} Q${50 + fw - 2},${cy - 16} 50,${cy - 15} Q${50 - fw + 2},${cy - 16} ${50 - fw - 1},${cy - 6}Z" fill="${hr}"/>`;
    if (hs === 'bun') s += `<circle cx="50" cy="${cy - fh - 6}" r="8" fill="${hr}"/>`;
    if (hs === 'braids') s += `<path d="M${50 - fw - 3},${cy + 4} q-4,20 -1,40 M${50 + fw + 3},${cy + 4} q4,20 1,40" stroke="${hr}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M${50 - fw - 4},${cy + 40} h6 M${50 + fw - 2},${cy + 44} h6" stroke="${o.tie || '#a23a2a'}" stroke-width="3"/>`;
    if (hs === 'pigtails') s += `<circle cx="${50 - fw - 5}" cy="${cy + 6}" r="6" fill="${hr}"/><circle cx="${50 + fw + 5}" cy="${cy + 6}" r="6" fill="${hr}"/><path d="M${50 - fw - 5},${cy + 10} q-2,12 0,18 M${50 + fw + 5},${cy + 10} q2,12 0,18" stroke="${hr}" stroke-width="5" fill="none" stroke-linecap="round"/>`;
    const ey = cy - 3, ex = kid ? 7 : 8;
    s += `<g fill="#1b120c"><ellipse cx="${50 - ex}" cy="${ey}" rx="2.4" ry="${o.calm ? 2 : 2.7}"/><ellipse cx="${50 + ex}" cy="${ey}" rx="2.4" ry="${o.calm ? 2 : 2.7}"/></g><g fill="#fff"><circle cx="${50 - ex + .8}" cy="${ey - .9}" r=".8"/><circle cx="${50 + ex + .8}" cy="${ey - .9}" r=".8"/></g>`;
    s += `<path d="M${50 - ex - 4},${ey - 6} q4,-3 8,-.5 M${50 + ex - 4},${ey - 6.5} q4,-2.5 8,.5" stroke="${hr}" stroke-width="1.8" fill="none" stroke-linecap="round"/>`;
    s += `<path d="M50,${cy - 1} q-3,7 0,9 q2,0 3,-1" stroke="rgba(90,50,30,.55)" stroke-width="1.3" fill="none"/>`;
    if (o.rosy || kid) s += `<circle cx="${50 - ex - 2}" cy="${cy + 6}" r="3.5" fill="#e07a6a" opacity=".3"/><circle cx="${50 + ex + 2}" cy="${cy + 6}" r="3.5" fill="#e07a6a" opacity=".3"/>`;
    if (o.beard) s += o.beard === 'full' ? `<path d="M${50 - fw},${cy + 4} Q${50 - fw + 2},${cy + fh + 10} 50,${cy + fh + 12} Q${50 + fw - 2},${cy + fh + 10} ${50 + fw},${cy + 4} Q${50 + 12},${cy + 8} 50,${cy + 6} Q${50 - 12},${cy + 8} ${50 - fw},${cy + 4}Z" fill="${o.beardColor || hr}"/><path d="M${50 - 6},${cy + 12} q6,3 12,0" stroke="#7a3b2b" stroke-width="1.5" fill="none"/>` :
      `<path d="M${50 - 9},${cy + 9} Q50,${cy + 4} ${50 + 9},${cy + 9} Q50,${cy + 13} ${50 - 9},${cy + 9}Z" fill="${o.beardColor || hr}"/>`;
    else s += `<path d="M${50 - 5},${cy + 12} q5,${o.calm ? 1.5 : 4} 10,0" stroke="#8a3b2b" stroke-width="1.6" fill="none" stroke-linecap="round"/>`;
    if (o.specs) s += `<g fill="none" stroke="#c29b38" stroke-width="1.4"><circle cx="${50 - ex}" cy="${ey}" r="5.5"/><circle cx="${50 + ex}" cy="${ey}" r="5.5"/><path d="M${50 - ex + 5.5},${ey} h${2 * ex - 11}"/></g>`;
    if (o.scar) s += `<path d="M${50 + 10},${cy - 12} l4,10" stroke="#a5604a" stroke-width="1.4"/>`;
    const h = o.hat;
    if (h === 'wide') s += `<ellipse cx="50" cy="${cy - fh + 4}" rx="42" ry="9" fill="#1b120c" stroke="#3a2717" stroke-width="1.2"/><path d="M28,${cy - fh + 3} Q50,${cy - fh - 22} 72,${cy - fh + 3}Z" fill="#2a1a0f"/><rect x="28" y="${cy - fh - 1}" width="44" height="4" fill="#7a5a2a"/>`;
    if (h === 'top') s += `<ellipse cx="50" cy="${cy - fh + 3}" rx="30" ry="6" fill="#171b1f"/><rect x="31" y="${cy - fh - 26}" width="38" height="29" fill="#14181c"/><rect x="31" y="${cy - fh - 2}" width="38" height="5" fill="#7a1f1d"/>`;
    if (h === 'straw') s += `<ellipse cx="50" cy="${cy - fh + 3}" rx="43" ry="11" fill="#c7a760" stroke="#7d632b" stroke-width="1.3"/><path d="M30,${cy - fh + 2} Q50,${cy - fh - 18} 70,${cy - fh + 2}Z" fill="#ad8e49"/><rect x="30" y="${cy - fh - 2}" width="40" height="3.5" fill="#8c3d2b"/>`;
    if (h === 'bonnet') s += `<path d="M24,${cy + 12} Q18,${cy - fh - 10} 50,${cy - fh - 12} Q82,${cy - fh - 10} 76,${cy + 12} Q70,${cy - 6} 50,${cy - 8} Q30,${cy - 6} 24,${cy + 12}Z" fill="${o.hatColor || '#e8dfc8'}" stroke="#a89a78" stroke-width="1.2"/><path d="M34,${cy + 20} q16,12 32,0" stroke="${o.hatColor || '#e8dfc8'}" stroke-width="2" fill="none"/>`;
    if (h === 'cap') s += `<path d="M${50 - fw - 2},${cy - 8} Q50,${cy - fh - 16} ${50 + fw + 2},${cy - 8}Z" fill="${o.hatColor || '#2a3a5a'}"/><path d="M${50 - fw - 2},${cy - 8} H${50 + fw + 12}" stroke="#14202f" stroke-width="3"/><circle cx="50" cy="${cy - fh - 3}" r="2" fill="#c29b38"/>`;
    if (h === 'band') s += `<path d="M${50 - fw},${cy - 12} Q50,${cy - 18} ${50 + fw},${cy - 12}" stroke="#7a1f1d" stroke-width="3.5" fill="none"/><path d="M${50 + fw - 4},${cy - 16} l8,-20" stroke="#e8dcc0" stroke-width="2.5"/><path d="M${50 + fw + 4},${cy - 36} l4,3 l-2,5Z" fill="#b5651d"/>`;
    return `<svg viewBox="0 0 100 120" role="img" aria-label="${o.label || 'Portrait'}">${s}</svg>`;
  }
  const P = {
    vance: { hat: 'wide', beard: 'full', hair: '#3a2517', cloth: '#4d321d', collar: '#c29b38', label: 'Captain' },
    sterling: { hair: '#4a2e1b', hairStyle: 'bun', cloth: '#2f4a3c', skin: '#edd0b2', collar: '#e8dfc8', rosy: 1, bg: '#223229', label: 'Doctor' },
    clark: { hat: 'straw', beard: 'mustache', hair: '#6a4a24', cloth: '#8c3d2b', stripes: '#282218', skin: '#d5aa81', bg: '#2b2a18', label: 'Farmer' },
    maeve: { hair: '#a8421e', hairStyle: 'braids', cloth: '#5a3a6a', skin: '#f0d3bb', rosy: 1, tie: '#e8dfc8', bg: '#2e2234', label: 'Maeve' },
    clara: { hair: '#7a5230', hairStyle: 'pigtails', cloth: '#a33a5a', skin: '#f0d3bb', kid: 1, bg: '#33222a', label: 'Clara' },
    agent: { hat: 'top', hair: '#cfcfcf', beard: 'mustache', beardColor: '#cfcfcf', cloth: '#2c3340', specs: 1, vest: '#6b2a2a', collar: '#f0e6d0', skin: '#e5c5a3', bg: '#1c242c', label: 'Agent' },
    merchant: { hat: 'cap', hatColor: '#4a3a2a', hair: '#5a3a22', beard: 'mustache', cloth: '#324555', vest: '#edd8be', skin: '#e5c5a3', rosy: 1, bg: '#1c242c', label: 'Merchant' },
    guide: { hat: 'band', hair: '#150f0c', hairStyle: 'braids', cloth: '#947348', skin: '#b07d57', calm: 1, tie: '#7a1f1d', collar: '#c9a56a', bg: '#291a18', label: 'Guide' },
    trader: { hair: '#150f0c', hairStyle: 'braids', cloth: '#7a4a2a', skin: '#a8714e', calm: 1, tie: '#2a6a7a', collar: '#e8dcc0', rosy: 1, bg: '#2a1c14', label: 'Trader' },
    holland: { hat: 'cap', hatColor: '#3a3a3a', hair: '#8a6a3a', beard: 'mustache', cloth: '#5a4a3a', vest: '#8a7a5a', skin: '#d9b48c', bg: '#26231a', label: 'Mr. Holland' },
    eliza: { hat: 'bonnet', hatColor: '#d9c9e8', hair: '#6a4a2a', cloth: '#3a5a80', kid: 1, skin: '#f0d3bb', bg: '#202a36', label: 'Eliza' },
    officer: { hat: 'cap', hatColor: '#1f2f55', hair: '#4a3a2a', beard: 'mustache', cloth: '#243558', collar: '#c29b38', vest: '#c29b38', skin: '#dcb892', bg: '#1a2335', label: 'Officer' },
    factor: { hat: 'top', hair: '#8a4a2a', beard: 'full', beardColor: '#8a4a2a', cloth: '#7a1f1d', vest: '#2a2a2a', collar: '#f0e6d0', skin: '#e8c6a6', bg: '#2a1a1a', label: 'Trader' },
    boatman: { hat: 'cap', hatColor: '#2a2a2a', hair: '#555', beard: 'full', beardColor: '#6a6a6a', cloth: '#3a5a6a', skin: '#c99a74', scar: 1, bg: '#1a2a30', label: 'Boatman' },
    narrator: { bald: 1, hairStyle: 'bald', cloth: '#3a2a1a', skin: '#00000000', label: 'Narrator' }
  };
  function portrait(key) {
    if (key === 'narrator') return `<svg viewBox="0 0 100 120" role="img" aria-label="Journal"><rect width="100" height="120" fill="#2a1d12"/><rect x="18" y="26" width="64" height="68" rx="4" fill="#efe0bd" stroke="#c29b38" stroke-width="3"/><path d="M50,30 V90" stroke="#b39b6a" stroke-width="1.5"/><path d="M26,44 h18 M26,52 h16 M26,60 h18 M26,68 h12 M56,44 h18 M56,52 h14 M56,60 h18 M56,68 h10" stroke="#5a4a30" stroke-width="2" stroke-linecap="round"/><path d="M70,98 L88,50 L94,52 L76,100Z" fill="#d9d2c0" stroke="#5a4a30"/></svg>`;
    return face(P[key] || P.vance);
  }

  /* ---------- hunting animals ---------- */
  const prey = {
    bison: `<svg viewBox="0 0 100 62"><g fill="#3a2616"><ellipse cx="55" cy="26" rx="34" ry="21"/><ellipse cx="22" cy="30" rx="16" ry="16" fill="#241508"/><rect x="30" y="40" width="8" height="20"/><rect x="48" y="42" width="8" height="19"/><rect x="66" y="42" width="8" height="19"/><rect x="82" y="40" width="8" height="19"/></g><path d="M10,18 q-8,-6 -4,-12 M18,14 q0,-9 8,-10" stroke="#e8dcc0" stroke-width="3" fill="none"/><circle cx="16" cy="28" r="1.8" fill="#fff"/></svg>`,
    deer: `<svg viewBox="0 0 100 70"><g fill="#a8743e"><ellipse cx="58" cy="34" rx="28" ry="13"/><rect x="36" y="40" width="4" height="26"/><rect x="46" y="42" width="4" height="24"/><rect x="72" y="42" width="4" height="24"/><rect x="82" y="40" width="4" height="26"/><path d="M34,32 L20,12 L28,10 L42,28Z"/><ellipse cx="22" cy="12" rx="8" ry="5"/></g><path d="M20,8 l-4,-8 m4,8 l4,-9 m-4,5 l-8,-4" stroke="#6b4a22" stroke-width="1.6" fill="none"/><ellipse cx="86" cy="30" rx="4" ry="6" fill="#f5ead0"/></svg>`,
    rabbit: `<svg viewBox="0 0 60 40"><g fill="#a89580"><ellipse cx="30" cy="26" rx="18" ry="11"/><circle cx="12" cy="22" r="8"/><ellipse cx="9" cy="8" rx="3" ry="9"/><ellipse cx="16" cy="9" rx="3" ry="8"/><circle cx="50" cy="28" r="4" fill="#f5f0e6"/></g><circle cx="9" cy="21" r="1.3" fill="#000"/></svg>`
  };

  /* ---------- title + endings ---------- */
  function titleBg() { return `<svg viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice">${sky('dusk')}${SC.prairie('dusk')}${wagon(140, 258, .9)}${shade('dusk')}<rect width="600" height="300" fill="#0b0704" opacity=".38"/></svg>`; }

  const ENDINGS = {
    1: { kind: 'willamette', time: 'day' }, 2: { kind: 'camp', time: 'dusk' }, 3: { kind: 'river', time: 'dawn', flow: .6 },
    4: { kind: 'willamette', time: 'dawn' }, 5: { kind: 'southpass', time: 'storm' }, 6: { kind: 'hall', time: 'day' },
    7: { kind: 'dalles', time: 'dusk' }, 8: { kind: 'prairie', time: 'dusk' }
  };
  const ending = id => scene(null, { ...(ENDINGS[id] || ENDINGS[1]), label: 'Ending scene' });

  return { scene, portrait, prey, titleBg, ending, wagon, SKY };
})();
