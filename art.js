/* Original illustrations, drawn as SVG in the logo colours. */
(() => {
const B = '#0062fa', G = '#3eb84b', N = '#0a2150', Y = '#ffc94a', C = '#ff8a65', W = '#fff', S = '#cfe0ff', M = '#c9ecce';
const R = (x, y, w, h, f, r = 0, x2 = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${f}" ${x2}/>`;
const O = (x, y, r, f, x2 = '') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" ${x2}/>`;
const P = (d, f = 'none', s = '', w = 0, x2 = '') => `<path d="${d}" fill="${f}"${s ? ` stroke="${s}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"` : ''} ${x2}/>`;
const T = (x, y, t, size, f = N, x2 = '') => `<text x="${x}" y="${y}" font-family="Outfit,sans-serif" font-weight="800" font-size="${size}" fill="${f}" text-anchor="middle" ${x2}>${t}</text>`;
const move = (cls, inner, delay = 0) => `<g class="${cls}" style="animation-delay:${delay}s">${inner}</g>`;
const at = (x, y, s, inner) => `<g transform="translate(${x} ${y}) scale(${s})">${inner}</g>`;
const leaf = (x, y, s, f, a = 0) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${s})">${P('M0 0C4 -18 24 -22 34 -14C30 4 12 10 0 0Z', f)}</g>`;
const cloud = (x, y, s) => at(x, y, s, `<g fill="${W}">${O(0, 0, 14, W)}${O(18, -8, 18, W)}${O(38, 0, 13, W)}${R(0, 0, 38, 14, W)}</g>`);

/* A student. Feet at (0,0), about 150 tall. */
function kid({ skin = '#b9744a', hair = N, shirt = B, pants = N, long = false, wave = false } = {}) {
  const limb = (d, c, w) => P(d, 'none', c, w);
  const back = long ? P('M-21 -122C-27 -150 27 -150 21 -122L25 -88Q0 -78 -25 -88Z', hair) : '';
  const arm = wave
    ? move('wave', limb('M14 -90Q36 -92 40 -122', shirt, 12) + O(41, -127, 7, skin))
    : limb('M15 -90Q30 -76 30 -56', shirt, 12) + O(30, -51, 7, skin);
  return back + limb('M-9 -50L-12 -5', pants, 14) + limb('M9 -50L12 -5', pants, 14)
    + P('M-22 -4h18v7h-20z', N) + P('M4 -4h18l2 7h-20z', N)
    + P('M-18 -92Q0 -102 18 -92L15 -46Q0 -40 -15 -46Z', shirt)
    + limb('M-15 -90Q-30 -76 -30 -56', shirt, 12) + O(-30, -51, 7, skin) + arm
    + R(-5, -104, 10, 12, skin) + O(0, -119, 19, skin)
    + P('M-20 -119C-24 -148 22 -148 20 -119C10 -130 -4 -132 -10 -130C-12 -124 -17 -120 -20 -119Z', hair)
    + O(-7, -117, 2.2, N, 'class="blink"') + O(7, -117, 2.2, N, 'class="blink"')
    + P('M-6 -109Q0 -104 6 -109', 'none', N, 2);
}
const robot = `${R(-20, -46, 40, 34, B, 10)}${R(-16, -74, 32, 26, S, 9)}${O(-7, -61, 4, N, 'class="blink"')}${O(7, -61, 4, N, 'class="blink"')}${P('M0 -74v-12', 'none', N, 3)}${move('glow', O(0, -89, 5, C))}${R(-16, -12, 11, 12, N, 3)}${R(5, -12, 11, 12, N, 3)}`;
const plant = `${P('M0 0V-44', 'none', G, 5)}${leaf(0, -26, 1, G, -8)}<g transform="scale(-1 1)">${leaf(0, -36, .9, G, -8)}</g>${P('M-18 0h36l-6 26h-24z', C)}`;
const svg = (w, h, inner, label) => `<svg viewBox="0 0 ${w} ${h}" ${label ? `role="img" aria-label="${label}"` : 'aria-hidden="true"'}>${inner}</svg>`;

const scenes = {
  hero: () => svg(520, 440,
    P('M62 96C130 6 330 -8 428 62S540 280 446 368S180 452 88 372S-6 184 62 96Z', '#e3eeff')
    + move('drift', cloud(96, 90, 1.1)) + move('drift', cloud(340, 62, .85), -7)
    + move('float', O(420, 130, 34, Y) + O(410, 122, 7, '#f0b429') + O(432, 140, 5, '#f0b429'))
    + move('float', at(120, 180, 1, P('M0 -34C18 -20 18 12 10 28H-10C-18 12 -18 -20 0 -34Z', W) + O(0, -8, 8, B) + P('M-10 14L-22 34L-10 28ZM10 14L22 34L10 28Z', G) + move('glow', P('M-7 30Q0 52 7 30Z', C))), -2)
    + P('M20 392Q160 342 290 376T508 370V440H20Z', G) + P('M20 410Q190 378 340 404T508 398V440H20Z', '#35a142')
    + at(168, 396, 1.45, kid({ shirt: B, long: true, wave: true, skin: '#a8663f' }))
    + at(316, 394, 1.55, kid({ shirt: G, pants: B, skin: '#d1915f' }))
    + at(420, 392, 1.1, move('float', robot, -1))
    + at(70, 372, 1.1, move('sway', plant))
    + move('float', T(238, 108, 'π', 46, B), -3) + move('float', T(300, 160, '+', 40, G), -1.5) + move('float', T(462, 236, 'x²', 34, N), -4)
    + move('float', leaf(195, 52, .8, G, 20), -2) + move('float', leaf(305, 34, .6, B, -30), -4),
    'Two students outdoors with a small robot, a plant, a rocket and the moon'),
  puzzle: () => svg(240, 240, O(120, 120, 112, '#e3eeff') + move('float', T(52, 66, '?', 48, B)) + move('float', T(196, 84, '?', 34, G), -2) + at(120, 222, 1.3, kid({ shirt: B, skin: '#c58558' }))),
  parents: () => svg(420, 210,
    O(70, 46, 24, Y, 'class="glow"') + P('M0 190Q210 160 420 190V210H0Z', M)
    + at(150, 190, 1.15, kid({ shirt: G, long: true, skin: '#a8663f' })) + at(236, 190, .9, kid({ shirt: B, wave: true, skin: '#b9744a' }))
    + at(330, 164, 1, move('sway', plant)) + move('float', P('M188 40c-10-16-36-2 0 22c36-24 10-38 0-22z', C)),
    'A parent and child talking outside'),
  booking: () => svg(360, 300,
    O(180, 150, 140, W, 'opacity=".14"')
    + R(60, 60, 170, 140, W, 16) + R(60, 60, 170, 34, G, 16) + [0, 1, 2].map(r => [0, 1, 2, 3].map(c => R(76 + c * 36, 108 + r * 28, 24, 18, r === 1 && c === 2 ? B : S, 5)).join('')).join('')
    + at(276, 286, 1.45, kid({ shirt: G, pants: W, wave: true, skin: '#c58558', long: true }))
    + move('float', O(70, 240, 26, Y) + P('M58 240l9 9l16-18', 'none', N, 5)),
    'A student waving beside a calendar'),
  grow: () => svg(120, 90, P('M6 80h108', 'none', G, 5) + at(38, 56, .85, move('sway', plant)) + at(84, 64, .55, plant) + O(100, 18, 11, Y, 'class="glow"')),
  bag: () => svg(120, 90, O(100, 16, 11, Y, 'class="glow"') + R(24, 12, 62, 70, S, 8) + P('M24 58q16-8 31 0t31 0v16q0 8-8 8H32q-8 0-8-8Z', B) + R(20, 8, 70, 9, G, 4) + move('rise', O(42, 46, 3, B) + O(58, 36, 4, B) + O(72, 48, 3, B))),
  shadow: () => svg(120, 90, P('M6 76h108', 'none', N, 4) + P('M26 40L74 14V76Z', Y, '', 0, 'class="glow" opacity=".6"') + R(8, 30, 24, 16, B, 4) + R(70, 24, 9, 52, G, 2) + P('M79 76h34v6H79z', N, '', 0, 'opacity=".35"')),
  birds: () => svg(120, 90, R(10, 6, 100, 76, S, 8) + P('M60 6v76M10 44h100', 'none', W, 6) + move('float', at(40, 30, 1, O(0, 0, 11, B) + P('M9 -2l10 3-10 4z', Y) + O(3, -3, 2, W) + P('M-10 0l-10-6v12z', B))) + P('M58 70h48', 'none', N, 3) + at(86, 60, 1, O(0, 0, 9, C) + P('M7 -2l9 3-9 3z', Y) + O(2, -2, 1.8, N)))
};

/* One small scene for each game card. */
const card = inner => svg(240, 120, R(0, 0, 240, 120, '#e3eeff', 18) + inner);
const hill = P('M0 96Q70 76 130 94T240 90v12q0 18-18 18H18q-18 0-18-18Z', M);
const games = {
  robot: card(hill + [0, 1, 2, 3].map(i => R(30 + i * 40, 96, 34, 12, W, 4)).join('') + at(66, 100, 1, move('float', robot)) + O(186, 66, 17, Y) + leaf(184, 48, .6, G, -20)),
  maze: card(P('M40 20h160v80H40zM72 20v48M104 52v48M104 52h40M168 20v52M136 100V80', 'none', N, 6) + O(56, 84, 9, B) + move('glow', O(184, 40, 9, G)) + P('M56 84V84H88V36H152V88H184V44', 'none', C, 3, 'class="dash" stroke-dasharray="6 9"')),
  cipher: card(at(78, 62, 1, O(0, 0, 40, B) + O(0, 0, 24, W) + T(0, 9, 'K', 26) + move('spin', ['A', 'D', 'G', 'J'].map((l, i) => `<g transform="rotate(${i * 90})">${T(0, -27, l, 12, W)}</g>`).join(''))) + R(134, 46, 78, 34, W, 9) + T(173, 70, 'KHOOR', 20, B) + move('float', P('M160 30l10-14 10 14z', G))),
  pattern: card(hill + [[36, 80, 10], [78, 74, 15], [126, 66, 21], [186, 56, 29]].map(([x, y, r], i) => move('float', O(x, y, r, [B, G, B, G][i]) + T(x, y + r / 3, [1, 4, 9, 16][i], r, W), -i)).join('')),
  balance: card(move('tilt', P('M46 44h148', 'none', N, 6) + P('M46 44l-22 34h44zM194 44l-22 34h44z', 'none', N, 2) + P('M20 78h52q-6 14-26 14T20 78zM168 78h52q-6 14-26 14t-26-14z', B) + R(34, 60, 24, 18, G, 4) + T(46, 74, 'x', 17, W) + O(186, 70, 8, Y) + O(204, 70, 8, Y)) + P('M120 44l-20 66h40z', C) + O(120, 44, 7, N)),
  bazaar: card(P('M20 34h116l-8-22H28z', B) + [0, 1, 2, 3].map(i => O(34 + i * 29, 36, 14, i % 2 ? W : G)).join('') + R(32, 70, 92, 34, C, 6) + O(50, 68, 12, '#e5484d') + O(74, 66, 13, G) + O(100, 68, 12, '#8e4ec6') + at(178, 112, .66, kid({ shirt: G, wave: true })) + T(216, 40, '₹', 28, N)),
  colour: card(`<g style="mix-blend-mode:multiply">${move('float', O(98, 52, 34, '#ff5c5c', 'opacity=".75"'))}${move('float', O(142, 52, 34, '#4ade5a', 'opacity=".75"'), -1.5)}${move('float', O(120, 82, 34, '#4d7cff', 'opacity=".75"'), -3)}</g>`),
  water: card(O(36, 30, 16, Y, 'class="glow"') + move('drift', cloud(130, 36, .9)) + P('M0 92q30-12 60 0t60 0t60 0t60 0v10q0 18-18 18H18q-18 0-18-18Z', B) + move('fall-s', P('M144 58q7 12 0 14q-7-2 0-14zM166 66q7 12 0 14q-7-2 0-14z', B)) + move('rise', P('M50 82q-8-12 0-22M68 82q-8-12 0-22', 'none', S === '' ? B : '#7aa7ff', 4))),
  moon: card(R(0, 0, 240, 120, N, 18) + [[20, 24], [96, 16], [140, 102], [222, 30], [60, 100]].map(([x, y], i) => move('glow', O(x, y, 2, W), -i)).join('') + [40, 92, 148, 204].map((x, i) => O(x, 58, 20, Y) + (i < 3 ? O(x - [6, 20, 30][i], 58, 20, N) : '')).join('')),
  thali: card(O(120, 62, 52, '#b9c9e4') + O(120, 62, 44, W) + O(98, 46, 15, Y) + O(140, 46, 15, G) + O(146, 76, 13, C) + P('M82 74q20-20 40 0q0 16-20 16t-20-16z', '#f6ecd2') + move('float', leaf(190, 40, 1, G, -10))),
  train: card(move('drift', cloud(40, 30, .7)) + P('M0 96h240', 'none', N, 4) + P('M12 104h216', 'none', N, 3, 'class="dash" stroke-dasharray="8 10"') + move('chug', R(34, 56, 58, 34, G, 8) + R(98, 56, 58, 34, G, 8) + R(162, 44, 44, 46, B, 12) + [44, 68, 108, 132].map(x => R(x, 64, 16, 14, W, 4)).join('') + R(172, 54, 24, 18, W, 5) + [48, 78, 112, 142, 174, 196].map(x => O(x, 92, 7, N)).join(''))),
  festival: card(R(0, 0, 240, 120, N, 18) + [50, 120, 190].map((x, i) => at(x, 80, i === 1 ? 1.25 : 1, P('M-24 0q24 26 48 0z', C) + move('glow', P('M0 -30Q14 -8 0 0Q-14 -8 0 -30Z', Y), -i))).join('') + [[40, 26], [92, 18], [160, 30], [210, 20]].map(([x, y], i) => move('float', O(x, y, 5, [G, B, Y, C][i]), -i)).join(''))
};
window.ART = games;
document.querySelectorAll('[data-art]').forEach(n => { n.innerHTML = scenes[n.dataset.art](); });
})();
