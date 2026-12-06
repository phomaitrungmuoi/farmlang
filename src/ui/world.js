// Thế giới cho nhân vật đi lại (B-06, B-13). Toạ độ thế giới tính bằng px ở zoom 1.
// Bố cục theo docs/layout-wireframe.png: thùng phân góc trái trên, dãy quầy trên cùng, vườn + kho bên trái,
// sân 12 ô đất ở giữa, băng chuyền dưới cùng, cây đại thụ góc phải dưới đè lên đầu băng chuyền.
import { stallSVG } from './sprites.js';
import {
  treeSVG, streamHTML, shedSVG, compostSVG, gardenSVG,
  tuft, flowers, hay, crate, sack, can, pot, lantern, bush, smallTree, scarecrow, barrel,
} from './decor.js';
import { MAX_PLOTS } from '../core/config.js';
import { terrainSVG } from './terrain.js';
import { bakeSVG } from './bake.js';

export const WORLD = { w: 1440, h: 960 };
export const PLAYER_START = { x: 790, y: 730 };

/** @typedef {{ x: number, y: number, w: number, h: number }} Rect */

// thùng ủ phân đứng trước lối đi từ suối lên cổng vườn, sát hàng rào dưới của vườn (B-25, Q24)
export const COMPOST = { x: 300, y: 700, w: 112, h: 112 };
// đền thờ ở góc trái trên, chỗ thùng ủ cũ (B-25); tên khác SHRINE của config.js
export const SHRINE_SPOT = { x: 60, y: 60, w: 112, h: 112 };
export const SHRINE_FOOT = { x: SHRINE_SPOT.x + 12, y: SHRINE_SPOT.y + 72, w: 88, h: 32 }; // va chạm: bệ đá
export const STALLS = [
  { id: 'sell', name: 'Quầy bán' },
  { id: 'upgrade', name: 'Nâng cấp cây' },
  { id: 'cat', name: 'Hộp mèo' },
  { id: 'clothes', name: 'Trang phục' },
].map((s, i) => ({ ...s, x: 420 + i * 186, y: 30, w: 160, h: 133 }));
export const GARDEN = { x: 136, y: 236, w: 284, h: 516 };
export const SHED = { x: 26, y: 380, w: 108, h: 210 };
export const YARD = { x: 520, y: 250, w: 520, h: 376 };
export const PLOT = { w: 80, h: 72, gapX: 40, gapY: 40 };
export const plotRect = (i) => ({ x: YARD.x + 40 + (i % 4) * (PLOT.w + PLOT.gapX), y: YARD.y + 40 + Math.floor(i / 4) * (PLOT.h + PLOT.gapY), w: PLOT.w, h: PLOT.h });
export const BELT = { x: 40, y: 840, w: 1150, h: 92 };
export const TREE = { x: 1090, y: 560, w: 350, h: 397 };
export const PITY_SIGN = { x: 1000, y: 742 };
const POND = { x: 1262, y: 268, rx: 92, ry: 46 }; // ao nhỏ góc phải trên (B-14)
const GATE = 60; // bề rộng cổng hàng rào

// Đồ trang trí đứng (có chiều cao), xếp lớp theo chân: [hình, x, y chân, tỉ lệ, va chạm [rộng, sâu]?]
const PROPS = [
  [scarecrow, 1100, 384, 1, [12, 8]], [hay, 1172, 364, 1, [48, 12]], [hay, 1222, 380, 0.8, [38, 10]],
  [smallTree, 1404, 318, 1, [20, 10]], [bush, 1404, 430, 0.9, [52, 14]], [lantern, 1066, 300, 1, [8, 6]],
  [crate, 1126, 446, 0.9, [32, 12]], [crate, 1118, 472, 1, [36, 14]], [sack, 1160, 478, 1, [28, 12]], [sack, 1196, 482, 0.9, [26, 10]],
  [can, 1084, 524, 1], [pot, 1240, 470, 0.9], [pot, 1270, 476, 1],
  [barrel, 1190, 150, 0.9, [24, 10]], [crate, 1228, 152, 0.8, [30, 12]], [lantern, 1272, 150, 1, [8, 6]],
  [pot, 1304, 158, 0.7], [smallTree, 1362, 164, 1, [20, 10]], [bush, 1418, 170, 0.8, [46, 12]],
  [sack, 214, 168, 1, [28, 12]], [hay, 270, 156, 0.9, [44, 12]], [smallTree, 34, 236, 0.9, [18, 10]],
  [lantern, 470, 770, 1, [8, 6]], [bush, 22, 690, 0.9, [50, 14]],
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
  // ao: ba khối chữ nhật ôm elip
  { x: POND.x - POND.rx, y: POND.y - POND.ry * 0.5, w: POND.rx * 2, h: POND.ry },
  { x: POND.x - POND.rx * 0.7, y: POND.y - POND.ry * 0.9, w: POND.rx * 1.4, h: POND.ry * 1.8 },
  ...PROPS.filter((p) => p[4]).map(([, x, y, s, [w, h]]) => ({ x: x - (w * s) / 2, y: y - h * s, w: w * s, h: h * s })),
  SHRINE_FOOT,
];

// ---------- Lớp nền tĩnh: đất, lối đi, ao, rừng (terrain.js) + vườn, hàng rào sau ----------
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

/** Hàng rào ngang nhìn từ phía trước; chừa cổng ở `gateAt` nếu có. */
function fenceSVG(x1, x2, y, gateAt) {
  const rail = (a, b) => [y - 18, y - 8].map((ry) => `<rect x="${a}" y="${ry}" width="${b - a}" height="5" rx="2" fill="#9a6a3a" ${SW}/><path d="M${a + 6} ${ry + 2.5} h${(b - a) * 0.3} m8 0 h${(b - a) * 0.4}" stroke="#6b4329" stroke-width=".8" opacity=".6"/>`).join('');
  let s = gateAt == null ? rail(x1, x2) : rail(x1, gateAt - GATE / 2) + rail(gateAt + GATE / 2, x2);
  for (let x = x1; x <= x2; x += 24) {
    if (gateAt != null && Math.abs(x - gateAt) < GATE / 2 + 4) continue;
    const k = Math.round(x / 24);
    s += `<rect x="${x - 4}" y="${y - 26 + (k % 3)}" width="8" height="${28 - (k % 3)}" rx="3" fill="#b07a43" ${SW}/><path d="M${x - 1} ${y - 22} v${14 + (k % 4)}" stroke="#7a4d2b" stroke-width="1" opacity=".6"/>`;
    if (k % 4 === 1) s += `<ellipse cx="${x + 1}" cy="${y - 12}" rx="1.4" ry="2.2" fill="#7a4d2b"/>`;
    if (k % 7 === 3) s += `<path d="M${x - 4} ${y} q-6 -10 2 -14 q8 -4 3 -12" stroke="#3f6a2c" stroke-width="2" fill="none"/>` + [[-6, -6], [4, -16], [-1, -25]].map(([dx, dy]) => `<ellipse cx="${x + dx}" cy="${y + dy}" rx="4" ry="2.4" fill="#5e9a3a" stroke="#2f5426" stroke-width="1" transform="rotate(-30 ${x + dx} ${y + dy})"/>`).join('');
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
function groundSVG() {
  const garden = `<svg x="${GARDEN.x}" y="${GARDEN.y}" width="${GARDEN.w}" height="${GARDEN.h}" viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice">${gardenSVG().replace(/^<svg[^>]*>|<\/svg>$/g, '')}</svg>`;
  const spots = gardenSpots().map(({ x, y }) => `<ellipse cx="${x + 4}" cy="${y + 4}" rx="34" ry="18" fill="#3a200e" opacity=".22"/><ellipse cx="${x}" cy="${y}" rx="34" ry="20" fill="#8a5a3b" ${SW}/><ellipse cx="${x}" cy="${y - 2}" rx="26" ry="13" fill="#6b4329" opacity=".6"/>`).join('');
  const fences = fenceSVG(YARD.x, YARD.x + YARD.w, YARD.y, YARD_GATE_X) + fenceVSVG(YARD.x, YARD.y, YARD.y + YARD.h, YARD_GATE_Y) + fenceVSVG(YARD.x + YARD.w, YARD.y, YARD.y + YARD.h) +
    fenceVSVG(GARDEN.x, GARDEN.y + 20, GARDEN.y + GARDEN.h) + fenceVSVG(GARDEN.x + GARDEN.w, GARDEN.y + 20, GARDEN.y + GARDEN.h, GARDEN_GATE_Y);
  return terrainSVG({
    W: WORLD.w, H: WORLD.h, yard: YARD, garden: GARDEN, belt: BELT, stalls: STALLS, compost: COMPOST, tree: TREE, pond: POND,
    gateX: YARD_GATE_X, gateY: GARDEN_GATE_Y, extra: garden + spots + fences,
  });
}

/** 8 chỗ đặt cây trong vườn (Q21): 4 hàng × 2, hai bên lối đá ở giữa. */
export function gardenSpots() {
  const cx = GARDEN.x + GARDEN.w / 2;
  return [320, 425, 530, 635].flatMap((y) => [{ x: cx - 66, y }, { x: cx + 66, y }]);
}

// ---------- Sự sống (B-14): chỉ transform/opacity, phần lớn thời gian ẩn để không lấp lánh liên tục ----------
const SWAY = [[548, 642, 0], [700, 646, 1], [912, 640, 0], [1056, 334, 1], [1064, 604, 0], [432, 604, 1], [124, 300, 0], [126, 708, 1],
  [1176, 624, 0], [1350, 340, 1], [300, 790, 0], [1010, 205, 1]];
const BUTTERFLY = '<svg viewBox="-10 -8 20 16" aria-hidden="true"><g class="wings"><path d="M0 0 C-4 -9 -11 -6 -8 0 C-10 5 -4 7 0 1Z" fill="#f2c94c" stroke="#4a2c17" stroke-width="1"/><path d="M0 0 C4 -9 11 -6 8 0 C10 5 4 7 0 1Z" fill="#f2c94c" stroke="#4a2c17" stroke-width="1"/></g><path d="M0 -4 V4" stroke="#4a2c17" stroke-width="1.6"/></svg>';
const BIRD = '<svg viewBox="-14 -6 28 12" aria-hidden="true"><path class="wings" d="M-13 -2 Q-6 -7 0 0 Q6 -7 13 -2" fill="none" stroke="#3a2a20" stroke-width="2.4" stroke-linecap="round"/></svg>';

function lifeNodes() {
  const sway = SWAY.map(([x, y, flower], i) => place(el('div', `prop sway${i % 3 === 2 ? ' lite' : ''}`,
    `<svg viewBox="-14 -26 28 28" aria-hidden="true">${flower ? flowers(['#f49ac1', '#fff8ec', '#c78ae8']) : tuft('#5e8a3a')}</svg>`), { x: x - 14, y: y - 26, w: 28, h: 28 }, y));
  sway.forEach((n, i) => { n.style.animationDelay = `${(-i * 0.73) % 4}s`; n.style.animationDuration = `${3 + (i % 4) * 0.6}s`; });
  const flies = [[600, 520, 0], [300, 300, 1], [1250, 420, 2]].map(([x, y, k]) => place(el('div', `butterfly bf-${k}${k === 2 ? ' lite' : ''}`, BUTTERFLY), { x, y, w: 18, h: 14 }, 2000));
  const bird = place(el('div', 'bird', BIRD), { x: -40, y: 120, w: 28, h: 12 }, 3000);
  const ripples = [0, 1].map((i) => place(el('div', `ripple rp-${i}`), { x: POND.x - 26 + i * 30, y: POND.y - 8 - i * 10, w: 40, h: 16 }, 1));
  const lamps = PROPS.filter(([fn]) => fn === lantern).map(([, x, y, s]) => ({ x: x + 14 * s, y: y - 44 * s }));
  const shade = place(el('div', 'night-shade'), { x: 0, y: 0, w: WORLD.w, h: WORLD.h }, 3900);
  const lights = lamps.map(({ x, y }) => place(el('div', 'lamp-light'), { x: x - 90, y: y - 70, w: 180, h: 140 }, 3901));
  const moths = lamps.flatMap(({ x, y }, i) => [0, 1].map((k) => place(el('div', `moth mo-${k}`, '<i></i>'), { x: x - 2, y: y - 2, w: 4, h: 4 }, 3902)).map((n) => { n.style.animationDelay = `${-i * 0.9}s`; return n; }));
  return [...sway, ...flies, bird, ...ripples, shade, ...lights, ...moths];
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
  const world = el('div', 'world', bakeSVG(groundSVG(), { cls: 'ground' })); // nền tĩnh vẽ sẵn một lần (B-24)
  world.style.width = `${WORLD.w}px`;
  world.style.height = `${WORLD.h}px`;

  const compost = place(el('div', 'prop compost', `${bakeSVG(compostSVG(), { shadow: [4, 5, 3], box: COMPOST.w, anim: '.steam' })}<div class="compost-meter"><i></i></div>`), COMPOST);
  const stalls = STALLS.map((s) => place(el('div', `prop stall${s.soon ? ' soon' : ''}`, `${bakeSVG(stallSVG(s.id), { shadow: [5, 7, 4], box: s.w })}<span class="stall-name">${s.name}</span>${s.soon ? '<span class="stall-soon">Sắp có</span>' : ''}`), s));
  const shed = place(el('div', 'prop shed', bakeSVG(shedSVG(), { shadow: [4, 5, 3], box: SHED.w, anim: '.smoke' })), SHED);
  const plots = Array.from({ length: MAX_PLOTS }, (_, i) => place(el('div', 'prop plot'), plotRect(i)));
  const fenceFront = (x1, x2, y, gate) => place(el('div', 'prop fence', bakeSVG(`<svg viewBox="${x1 - 10} ${y - 44} ${x2 - x1 + 20} 50">${fenceSVG(x1, x2, y, gate)}</svg>`, { shadow: [3, 4, 2], box: x2 - x1 + 20 })), { x: x1 - 10, y: y - 44, w: x2 - x1 + 20, h: 50 }, y);
  const fences = [
    fenceFront(YARD.x, YARD.x + YARD.w, YARD.y + YARD.h, YARD_GATE_X),
    fenceFront(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y + 12),
    fenceFront(GARDEN.x, GARDEN.x + GARDEN.w, GARDEN.y + GARDEN.h),
  ];
  const props = PROPS.map(([fn, x, y, s]) => {
    const w = 110 * s; const h = 110 * s;
    return place(el('div', 'prop deco', bakeSVG(`<svg viewBox="-55 -100 110 110">${fn()}</svg>`, { shadow: [3, 4, 2], box: w, anim: '.lamp-glow' })), { x: x - w / 2, y: y - (h * 100) / 110, w, h }, y);
  });

  const belt = place(el('div', 'prop belt stream', streamHTML(BELT.w)), BELT); // suối (B-22), giữ chỗ và collider của băng chuyền
  const seeds = el('div', 'belt-seeds');
  belt.append(seeds);
  const tree = place(el('div', 'prop tree', `${bakeSVG(treeSVG(), { shadow: [9, 12, 8], box: TREE.w, anim: '.canopy, .hollow-glow, .hang-glow' })}${[0, 1, 2].map((i) => `<span class="leaf-fall leaf-${i}">${LEAF}</span>`).join('')}`), TREE);
  const pity = place(el('div', 'prop pity-sign', '<b>Bảo hiểm</b><span class="meter"><i></i></span><span class="pity-time"></span>'), { x: PITY_SIGN.x - 60, y: PITY_SIGN.y - 64, w: 120, h: 64 }, PITY_SIGN.y);

  const life = lifeNodes();

  const prompt = el('div', 'prompt');
  prompt.hidden = true;
  const player = el('div', 'player');

  world.append(compost, ...stalls, shed, ...plots, ...fences, ...props, belt, tree, pity, ...life, player, prompt);
  viewport.append(world);
  root.append(viewport);
  return { viewport, world, compost, stalls, shed, plots, belt, seeds, tree, pity, prompt, player };
}
