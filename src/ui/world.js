// Thế giới cho nhân vật đi lại (B-06, B-13). Toạ độ thế giới tính bằng px ở zoom 1.
// Bố cục theo docs/layout-wireframe.png: thùng phân góc trái trên, dãy quầy trên cùng, vườn + kho bên trái,
// sân 12 ô đất ở giữa, băng chuyền dưới cùng, cây đại thụ góc phải dưới đè lên đầu băng chuyền.
import { stallSVG } from './sprites.js';
import {
  treeSVG, gearSVG, shedSVG, compostSVG, gardenSVG,
  tuft, flowers, pebble, mushroom, hay, crate, sack, can, pot, lantern, stump, bush, smallTree, scarecrow, barrel,
} from './decor.js';
import { MAX_PLOTS } from '../core/config.js';

export const WORLD = { w: 1440, h: 960 };
export const PLAYER_START = { x: 790, y: 730 };

/** @typedef {{ x: number, y: number, w: number, h: number }} Rect */

export const COMPOST = { x: 60, y: 60, w: 112, h: 112 };
export const STALLS = [
  { id: 'sell', name: 'Quầy bán' },
  { id: 'upgrade', name: 'Nâng cấp cây', soon: true },
  { id: 'cat', name: 'Hộp mèo', soon: true },
  { id: 'clothes', name: 'Trang phục', soon: true },
].map((s, i) => ({ ...s, x: 420 + i * 186, y: 30, w: 160, h: 133 }));
export const GARDEN = { x: 136, y: 236, w: 284, h: 516 };
export const SHED = { x: 26, y: 380, w: 108, h: 210 };
export const YARD = { x: 520, y: 250, w: 520, h: 376 };
export const PLOT = { w: 80, h: 72, gapX: 40, gapY: 40 };
export const plotRect = (i) => ({ x: YARD.x + 40 + (i % 4) * (PLOT.w + PLOT.gapX), y: YARD.y + 40 + Math.floor(i / 4) * (PLOT.h + PLOT.gapY), w: PLOT.w, h: PLOT.h });
export const BELT = { x: 40, y: 840, w: 1150, h: 92 };
export const TREE = { x: 1090, y: 560, w: 350, h: 397 };
export const PITY_SIGN = { x: 1000, y: 742 };
const GATE = 60; // bề rộng cổng hàng rào

// Đồ trang trí đứng (có chiều cao), xếp lớp theo chân: [hình, x, y chân, tỉ lệ, va chạm [rộng, sâu]?]
const PROPS = [
  [scarecrow, 1100, 384, 1, [12, 8]], [hay, 1176, 330, 1, [48, 12]], [hay, 1226, 346, 0.8, [38, 10]],
  [smallTree, 1340, 300, 1, [20, 10]], [bush, 1404, 430, 0.9, [52, 14]], [lantern, 1066, 300, 1, [8, 6]],
  [crate, 1126, 446, 0.9, [32, 12]], [crate, 1118, 472, 1, [36, 14]], [sack, 1160, 478, 1, [28, 12]], [sack, 1196, 482, 0.9, [26, 10]],
  [can, 1084, 524, 1], [pot, 1240, 470, 0.9], [pot, 1270, 476, 1],
  [barrel, 1190, 150, 0.9, [24, 10]], [crate, 1228, 152, 0.8, [30, 12]], [lantern, 1272, 150, 1, [8, 6]],
  [pot, 1304, 158, 0.7], [smallTree, 1362, 164, 1, [20, 10]], [bush, 1418, 170, 0.8, [46, 12]],
  [sack, 214, 168, 1, [28, 12]], [hay, 270, 156, 0.9, [44, 12]], [smallTree, 34, 236, 0.9, [18, 10]],
  [lantern, 470, 770, 1, [8, 6]], [stump, 476, 560, 1, [28, 10]], [bush, 22, 690, 0.9, [50, 14]],
  [lantern, 1046, 640, 0.9, [8, 6]], [pot, 486, 230, 0.8], [smallTree, 1406, 640, 0.8, [18, 10]],
];

// ---------- Va chạm (theo mặt đất, quanh chân vật) ----------
function fenceH(x1, x2, y, gateAt) {
  if (gateAt == null) return [{ x: x1, y: y - 6, w: x2 - x1, h: 12 }];
  return [{ x: x1, y: y - 6, w: gateAt - GATE / 2 - x1, h: 12 }, { x: gateAt + GATE / 2, y: y - 6, w: x2 - gateAt - GATE / 2, h: 12 }];
}
function fenceV(x, y1, y2, gateAt) {
  if (gateAt == null) return [{ x: x - 6, y: y1, w: 12, h: y2 - y1 }];
  return [{ x: x - 6, y: y1, w: 12, h: gateAt - GATE / 2 - y1 }, { x: x - 6, y: gateAt + GATE / 2, w: 12, h: y2 - gateAt - GATE / 2 }];
}
const YARD_GATE_X = YARD.x + YARD.w / 2;
const YARD_GATE_Y = YARD.y + YARD.h / 2;
const GARDEN_GATE_Y = YARD_GATE_Y;

/** @type {Rect[]} */
export const COLLIDERS = [
  { x: COMPOST.x + 12, y: COMPOST.y + 54, w: 88, h: 52 },
  ...STALLS.map((s) => ({ x: s.x + 10, y: s.y + 84, w: s.w - 20, h: 46 })),
  ...fenceH(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y), ...fenceH(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y + GARDEN.h),
  ...fenceV(GARDEN.x, GARDEN.y, GARDEN.y + GARDEN.h), ...fenceV(GARDEN.x + GARDEN.w, GARDEN.y, GARDEN.y + GARDEN.h, GARDEN_GATE_Y),
  { x: SHED.x + 6, y: SHED.y + 108, w: SHED.w - 14, h: 96 },
  ...fenceH(YARD.x, YARD.x + YARD.w, YARD.y, YARD_GATE_X), ...fenceH(YARD.x, YARD.x + YARD.w, YARD.y + YARD.h, YARD_GATE_X),
  ...fenceV(YARD.x, YARD.y, YARD.y + YARD.h, YARD_GATE_Y), ...fenceV(YARD.x + YARD.w, YARD.y, YARD.y + YARD.h),
  ...Array.from({ length: MAX_PLOTS }, (_, i) => { const r = plotRect(i); return { x: r.x + 2, y: r.y + 14, w: r.w - 4, h: r.h - 18 }; }),
  { x: BELT.x, y: BELT.y + 8, w: BELT.w, h: BELT.h - 8 },
  { x: TREE.x + 118, y: TREE.y + 300, w: 112, h: 97 },
  { x: TREE.x + 50, y: TREE.y + 330, w: 70, h: 40 }, // máng hạt và chân máng
  ...PROPS.filter((p) => p[4]).map(([, x, y, s, [w, h]]) => ({ x: x - (w * s) / 2, y: y - h * s, w: w * s, h: h * s })),
];

// ---------- Lớp nền tĩnh: cỏ, lối gạch, sân, hàng rào, hoa ----------
function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const gx = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

/** Hàng rào ngang nhìn từ phía trước; chừa cổng ở `gateAt` nếu có. */
function fenceSVG(x1, x2, y, gateAt) {
  const rail = (a, b) => `<rect x="${a}" y="${y - 18}" width="${b - a}" height="5" rx="2" fill="#9a6a3a" ${SW}/><rect x="${a}" y="${y - 8}" width="${b - a}" height="5" rx="2" fill="#9a6a3a" ${SW}/>`;
  let s = gateAt == null ? rail(x1, x2) : rail(x1, gateAt - GATE / 2) + rail(gateAt + GATE / 2, x2);
  for (let x = x1; x <= x2; x += 24) {
    if (gateAt != null && Math.abs(x - gateAt) < GATE / 2 + 4) continue;
    s += `<rect x="${x - 4}" y="${y - 26}" width="8" height="28" rx="3" fill="#b07a43" ${SW}/>`;
  }
  if (gateAt != null) {
    for (const px of [gateAt - GATE / 2, gateAt + GATE / 2]) s += `<rect x="${px - 6}" y="${y - 36}" width="12" height="38" rx="3" fill="#7a4d2b" ${SW}/><circle cx="${px}" cy="${y - 38}" r="5" fill="#c99057" ${SW}/>`;
  }
  return s;
}
/** Hàng rào dọc nhìn từ trên: chỉ thấy đầu cọc. */
function fenceVSVG(x, y1, y2, gateAt) {
  let s = `<rect x="${x - 2}" y="${y1}" width="4" height="${y2 - y1}" fill="#7a4d2b" opacity=".6"/>`;
  if (gateAt != null) s = `<rect x="${x - 2}" y="${y1}" width="4" height="${gateAt - GATE / 2 - y1}" fill="#7a4d2b" opacity=".6"/><rect x="${x - 2}" y="${gateAt + GATE / 2}" width="4" height="${y2 - gateAt - GATE / 2}" fill="#7a4d2b" opacity=".6"/>`;
  for (let y = y1; y <= y2; y += 22) {
    if (gateAt != null && Math.abs(y - gateAt) < GATE / 2 + 4) continue;
    s += `<rect x="${x - 5}" y="${y - 14}" width="10" height="16" rx="3" fill="#b07a43" ${SW}/>`;
  }
  if (gateAt != null) for (const py of [gateAt - GATE / 2, gateAt + GATE / 2]) s += `<rect x="${x - 7}" y="${py - 22}" width="14" height="24" rx="3" fill="#7a4d2b" ${SW}/>`;
  return s;
}
const brickPath = (x, y, w, h) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="url(#bricks)" stroke="#6b3a24" stroke-width="2.5"/>`;

function groundSVG() {
  const r = rng(11);
  const pick = (a) => a[Math.floor(r() * a.length)];
  const { w: W, h: H } = WORLD;
  let patches = '';
  for (let i = 0; i < 34; i++) {
    const light = i % 2 === 0;
    patches += `<ellipse cx="${r() * W}" cy="${r() * H}" rx="${60 + r() * 130}" ry="${30 + r() * 60}" fill="${light ? '#8bb854' : '#46702c'}" opacity="${light ? 0.38 : 0.32}"/>`;
  }
  let bits = '';
  const flowerCols = ['#f49ac1', '#fff8ec', '#c78ae8', '#f2c94c', '#8fd8f2', '#f07a3a'];
  for (let i = 0; i < 110; i++) bits += gx(r() * W, r() * H, 0.8 + r() * 0.6, tuft(pick(['#4f7a32', '#5e8a3a', '#3f6a2c'])));
  for (let i = 0; i < 60; i++) bits += gx(r() * W, r() * H, 0.9 + r() * 0.4, flowers([pick(flowerCols), pick(flowerCols), pick(flowerCols)]));
  for (let i = 0; i < 40; i++) bits += gx(r() * W, r() * H, 0.6 + r() * 0.8, pebble());
  for (let i = 0; i < 12; i++) bits += gx(r() * W, r() * H, 0.8 + r() * 0.4, mushroom());

  const paths = [
    `<rect x="${BELT.x - 10}" y="${BELT.y - 76}" width="${BELT.w + 40}" height="88" rx="30" fill="#b98a5a" stroke="#8a5a3b" stroke-width="3" opacity=".9"/>`, // lối đất trước băng chuyền
    brickPath(400, 170, 790, 44), // lối trước dãy quầy
    brickPath(YARD_GATE_X - 30, 200, 60, YARD.y - 190), // quầy → sân ô đất
    brickPath(YARD_GATE_X - 30, YARD.y + YARD.h - 10, 60, BELT.y - 70 - (YARD.y + YARD.h)), // sân → băng chuyền
    brickPath(GARDEN.x + GARDEN.w - 10, YARD_GATE_Y - 28, YARD.x - GARDEN.x - GARDEN.w + 30, 56), // vườn ↔ sân
    brickPath(170, 120, 250, 40), // thùng phân → quầy
    brickPath(440, 200, 50, 580), // dọc mép trái sân xuống băng chuyền
  ].join('');
  const yard = `<rect x="${YARD.x}" y="${YARD.y}" width="${YARD.w}" height="${YARD.h}" rx="14" fill="url(#bricks)" stroke="#6b3a24" stroke-width="3"/>` +
    `<rect x="${YARD.x + 8}" y="${YARD.y + 8}" width="${YARD.w - 16}" height="${YARD.h - 16}" rx="10" fill="none" stroke="#e8a27a" stroke-width="2" opacity=".35"/>`;
  const garden = `<rect x="${GARDEN.x}" y="${GARDEN.y}" width="${GARDEN.w}" height="${GARDEN.h}" rx="12" fill="#6f9c42" stroke="#3f6a2c" stroke-width="3"/>` +
    `<svg x="${GARDEN.x}" y="${GARDEN.y}" width="${GARDEN.w}" height="${GARDEN.h}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">${gardenSVG().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const spots = gardenSpots().map(({ x, y }) => `<ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#8a5a3b" ${SW}/><ellipse cx="${x}" cy="${y - 2}" rx="26" ry="13" fill="#6b4329" opacity=".6"/>`).join('');
  const fences = fenceSVG(YARD.x, YARD.x + YARD.w, YARD.y, YARD_GATE_X) + fenceVSVG(YARD.x, YARD.y, YARD.y + YARD.h, YARD_GATE_Y) + fenceVSVG(YARD.x + YARD.w, YARD.y, YARD.y + YARD.h) +
    fenceVSVG(GARDEN.x, GARDEN.y + 20, GARDEN.y + GARDEN.h) + fenceVSVG(GARDEN.x + GARDEN.w, GARDEN.y + 20, GARDEN.y + GARDEN.h, GARDEN_GATE_Y);
  return `<svg class="ground" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <filter id="g-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="20"/></filter>
      <pattern id="bricks" width="36" height="22" patternUnits="userSpaceOnUse">
        <rect width="36" height="22" fill="#a9563a"/>
        <rect x="1" y="1" width="16" height="9" rx="2" fill="#c96f4b"/><rect x="19" y="1" width="16" height="9" rx="2" fill="#bf6646"/>
        <rect x="-8" y="12" width="16" height="9" rx="2" fill="#c46a4a"/><rect x="10" y="12" width="16" height="9" rx="2" fill="#cc7651"/><rect x="28" y="12" width="16" height="9" rx="2" fill="#c46a4a"/>
      </pattern>
    </defs>
    <rect width="${W}" height="${H}" fill="#5e8a3a"/>
    <g filter="url(#g-soft)">${patches}</g>${bits}${paths}${yard}${garden}${spots}${fences}
  </svg>`;
}

/** 7 chỗ đặt cây trong vườn (trại cá nhân, M2). */
export function gardenSpots() {
  const cx = GARDEN.x + GARDEN.w / 2;
  return [
    [cx - 66, 320], [cx + 66, 320], [cx - 66, 430], [cx + 66, 430], [cx - 66, 540], [cx + 66, 540], [cx, 650],
  ].map(([x, y]) => ({ x, y }));
}

// ---------- Dựng DOM ----------
const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};
/** Đặt một vật vào thế giới; z theo chân vật để vật ở dưới vẽ đè lên vật ở trên. */
function place(node, { x, y, w, h }, z = y + h) {
  Object.assign(node.style, { left: `${x}px`, top: `${y}px`, width: `${w}px`, height: `${h}px`, zIndex: String(Math.round(z)) });
  return node;
}
const LEAF = '<svg viewBox="0 0 20 14" aria-hidden="true"><path d="M1 7 Q10 -2 19 7 Q10 16 1 7Z" fill="#6f9c42" stroke="#4a2c17" stroke-width="1.5"/><path d="M3 7 H16" stroke="#4a2c17" stroke-width="1" opacity=".4"/></svg>';

/**
 * Dựng thế giới vào `root`. Trả về các nút cần cập nhật.
 * @param {HTMLElement} root
 */
export function buildWorld(root) {
  root.textContent = '';
  const viewport = el('main', 'viewport');
  viewport.setAttribute('aria-label', 'Nông trại');
  const world = el('div', 'world', groundSVG());
  world.style.width = `${WORLD.w}px`;
  world.style.height = `${WORLD.h}px`;

  const compost = place(el('div', 'prop compost', `${compostSVG()}<div class="compost-meter"><i></i></div>`), COMPOST);
  const stalls = STALLS.map((s) => place(el('div', `prop stall${s.soon ? ' soon' : ''}`, `${stallSVG(s.id)}<span class="stall-name">${s.name}</span>${s.soon ? '<span class="stall-soon">Sắp có</span>' : ''}`), s));
  const shed = place(el('div', 'prop shed', shedSVG()), SHED);
  const plots = Array.from({ length: MAX_PLOTS }, (_, i) => place(el('div', 'prop plot'), plotRect(i)));
  const fenceFront = (x1, x2, y, gate) => place(el('div', 'prop fence', `<svg viewBox="${x1 - 10} ${y - 44} ${x2 - x1 + 20} 50" aria-hidden="true">${fenceSVG(x1, x2, y, gate)}</svg>`), { x: x1 - 10, y: y - 44, w: x2 - x1 + 20, h: 50 }, y);
  const fences = [
    fenceFront(YARD.x, YARD.x + YARD.w, YARD.y + YARD.h, YARD_GATE_X),
    fenceFront(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y + 12),
    fenceFront(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y + GARDEN.h),
  ];
  const props = PROPS.map(([fn, x, y, s]) => {
    const w = 110 * s; const h = 110 * s;
    return place(el('div', 'prop deco', `<svg viewBox="-55 -100 110 110" aria-hidden="true">${fn()}</svg>`), { x: x - w / 2, y: y - (h * 100) / 110, w, h }, y);
  });

  const belt = place(el('div', 'prop belt', `<div class="belt-surface"></div><div class="belt-front"></div><span class="gear gear-l">${gearSVG()}</span><span class="gear gear-r">${gearSVG()}</span>`), BELT);
  const seeds = el('div', 'belt-seeds');
  belt.append(seeds);
  const tree = place(el('div', 'prop tree', `${treeSVG()}${[0, 1, 2].map((i) => `<span class="leaf-fall leaf-${i}">${LEAF}</span>`).join('')}`), TREE);
  const pity = place(el('div', 'prop pity-sign', '<b>Bảo hiểm</b><span class="meter"><i></i></span><span class="pity-time"></span>'), { x: PITY_SIGN.x - 60, y: PITY_SIGN.y - 64, w: 120, h: 64 }, PITY_SIGN.y);

  const prompt = el('div', 'prompt');
  prompt.hidden = true;
  const player = el('div', 'player');

  world.append(compost, ...stalls, shed, ...plots, ...fences, ...props, belt, tree, pity, player, prompt);
  viewport.append(world);
  root.append(viewport);
  return { viewport, world, compost, stalls, shed, plots, belt, seeds, tree, pity, prompt, player };
}
