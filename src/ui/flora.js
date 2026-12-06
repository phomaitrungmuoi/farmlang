// Hình riêng cho 20 cây × 4 giai đoạn và 20 hạt (B-07). Mỗi giai đoạn là hình của đúng cây đó.
// Khung 100×100, gốc cây ở (50, 88). Không dùng gradient/id để nhiều bản sao cùng nằm trong trang.

import { RARITIES, rarityOf } from '../data/rarity.js';

const L = '#4a2c17'; // viền
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const svg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const shadow = (cx, cy, rx, ry, o = 0.28) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a200e" opacity="${o}"/>`;

// leaf = lá, flower = màu chính của hoa/quả, center = nhụy/điểm nhấn
const LOOK = [
  null,
  { kind: 'grass', leaf: '#7fae4a', flower: '#c9d86a', center: '#5e8a3a' },      // 1 Cỏ dại
  { kind: 'puff', leaf: '#6f9c42', flower: '#fffaf0', center: '#f2c94c' },       // 2 Bồ công anh
  { kind: 'clover', leaf: '#5e9a3a', flower: '#fbe6f0', center: '#e9a3c4' },     // 3 Cỏ ba lá
  { kind: 'coins', leaf: '#6fb04a', flower: '#9fd06a', center: '#4f8a32' },      // 4 Rau má
  { kind: 'fern', leaf: '#4f8f3e', flower: '#7dbb55', center: '#3d7030' },       // 5 Dương xỉ
  { kind: 'daisy', leaf: '#5e8a3a', flower: '#fff8ec', center: '#f2c94c' },      // 6 Hoa cúc dại
  { kind: 'sunflower', leaf: '#5e8a3a', flower: '#f6c33b', center: '#7a4d2b' },  // 7 Hướng dương
  { kind: 'cactus', leaf: '#5aa36a', flower: '#f27fa8', center: '#fff2c4' },     // 8 Xương rồng
  { kind: 'bamboo', leaf: '#8cc152', flower: '#b8d86a', center: '#5e8a3a' },     // 9 Tre trúc
  { kind: 'lotus', leaf: '#4f9a5a', flower: '#f49ac1', center: '#f2c94c' },      // 10 Hoa sen
  { kind: 'fourleaf', leaf: '#3fae5a', flower: '#5fd47a', center: '#f2c94c' },   // 11 Cỏ bốn lá
  { kind: 'orchid', leaf: '#4f8a3a', flower: '#c78ae8', center: '#fff2a8' },     // 12 Lan hồ điệp
  { kind: 'pine', leaf: '#3f7a46', flower: '#5e9a52', center: '#8a5a3b' },       // 13 Tùng La Hán
  { kind: 'quynh', leaf: '#5e9a42', flower: '#fffdf2', center: '#f6e7a6' },      // 14 Hoa quỳnh
  { kind: 'ginseng', leaf: '#4f9a3e', flower: '#e8473f', center: '#e8d2a0' },    // 15 Sâm Ngọc Linh
  { kind: 'slipper', leaf: '#3f8a4e', flower: '#d63c3c', center: '#f6d36a' },    // 16 Lan hài đỏ
  { kind: 'rafflesia', leaf: '#6a8a3a', flower: '#c8402e', center: '#5a1e1a' },  // 17 Hoa xác thối
  { kind: 'ghost', leaf: '#8fae7a', flower: '#f4fbff', center: '#cfe9f5' },      // 18 Lan ma
  { kind: 'snowlotus', leaf: '#a8cfa0', flower: '#eef8f0', center: '#b49be8' },  // 19 Tuyết liên
  { kind: 'udumbara', leaf: '#9cc48a', flower: '#ffffff', center: '#f2c94c' },   // 20 Hoa Ưu Đàm
];

/** Màu chính của cây bậc `tier` (dùng cho nông sản, thông báo). */
export const plantColor = (tier) => LOOK[tier].flower;

// ---------- Nét vẽ dùng chung ----------
const stem = (top, c, w = 3, bend = 0) => {
  const d = `M50 88 Q${50 + bend} ${(88 + top) / 2} 50 ${top}`;
  return `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const thinStem = (d, c) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
const leafPath = (len, w) => `M0 0 Q${len / 2} ${-w} ${len} 0 Q${len / 2} ${w} 0 0Z`;
const leaf = (x, y, ang, len, w, c) =>
  `<path transform="translate(${x} ${y}) rotate(${ang})" d="${leafPath(len, w)}" fill="${c}" ${SW}/>` +
  `<path transform="translate(${x} ${y}) rotate(${ang})" d="M2 0 L${len - 4} 0" stroke="${L}" stroke-width="1" opacity=".35"/>`;
const petals = (cx, cy, n, rx, ry, dist, c, rot = 0) => {
  let s = '';
  for (let i = 0; i < n; i++) s += `<ellipse transform="translate(${cx} ${cy}) rotate(${rot + (360 / n) * i}) translate(0 ${-dist})" rx="${rx}" ry="${ry}" fill="${c}" ${SW}/>`;
  return s;
};
const dot = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${SW}/>`;
const shine = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity=".55"/>`;
const glow = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff4c0" opacity=".35"/><circle cx="${cx}" cy="${cy}" r="${r * 0.65}" fill="#fffbe6" opacity=".45"/>`;
const star = (x, y, r, c = '#fffbe0') => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z" fill="${c}" stroke="#d9a520" stroke-width=".8"/>`;
const bud = (x, y, rx, ry, c) => `<path d="M${x} ${y + ry} C${x - rx * 1.2} ${y + ry * 0.3} ${x - rx * 0.7} ${y - ry * 0.6} ${x} ${y - ry} C${x + rx * 0.7} ${y - ry * 0.6} ${x + rx * 1.2} ${y + ry * 0.3} ${x} ${y + ry}Z" fill="${c}" ${SW}/>`;
const blade = (x, h, lean, c, w = 4) => `<path d="M${50 + x - w} 88 Q${50 + x + lean * 0.3} ${88 - h * 0.6} ${50 + x + lean} ${88 - h} Q${50 + x + w / 2 + lean * 0.2} ${88 - h * 0.5} ${50 + x + w} 88Z" fill="${c}" ${SW}/>`;
const spike = (x, y, c, n = 4) => thinStem(`M50 88 Q${x} ${(88 + y) / 2 + 10} ${x} ${y + 3 * n}`, '#8a9a4a') +
  Array.from({ length: n }, (_, i) => `<ellipse cx="${x}" cy="${y + i * 3}" rx="${2.8 - i * 0.2}" ry="2.3" fill="${c}" stroke="${L}" stroke-width="1"/>`).join('');
const toothLeaf = (x, y, ang, l, w, c) => `<path transform="translate(${x} ${y}) rotate(${ang})" d="M0 0 L${l * 0.15} ${-w * 0.7} L${l * 0.28} ${-w * 0.25} L${l * 0.45} ${-w} L${l * 0.58} ${-w * 0.3} L${l * 0.75} ${-w * 0.8} L${l} 0 L${l * 0.75} ${w * 0.5} L${l * 0.45} ${w * 0.6} L${l * 0.15} ${w * 0.45}Z" fill="${c}" ${SW}/>`;
const trefoil = (x, y, r, c) => [[-r * 1.1, r * 0.4], [0, -r * 0.7], [r * 1.1, r * 0.4]].map(([dx, dy]) => dot(x + dx, y + dy, r, c)).join('') +
  `<path d="M${x} ${y} l0 ${-r * 0.6} M${x} ${y} l${-r * 0.6} ${r * 0.3} M${x} ${y} l${r * 0.6} ${r * 0.3}" stroke="#fff" stroke-width="1.3" opacity=".6"/>`;
const heartLeaf = (x, y, a, s, c) => `<path transform="translate(${x} ${y}) rotate(${a + 45}) scale(${s})" d="M0 0 C-14 -6 -12 -22 -3 -20 C-1 -19 0 -17 0 -15 C0 -17 1 -19 3 -20 C12 -22 14 -6 0 0Z" fill="${c}" ${SW}/>`;
const curl = (x, y, r, c) => {
  const d = `M${x} ${y + r} C${x - r * 1.3} ${y + r} ${x - r * 1.3} ${y - r} ${x} ${y - r} C${x + r} ${y - r} ${x + r} ${y + r * 0.4} ${x + r * 0.1} ${y + r * 0.3}`;
  return `<path d="${d}" fill="none" stroke="${L}" stroke-width="5" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="3" stroke-linecap="round"/>`;
};
const fiddle = (x, y, r, c) => thinStem(`M50 88 Q${50 + (x - 50) * 0.4} ${(88 + y) / 2} ${x} ${y + r}`, c) + curl(x, y, r, c);
const coinLeaf = (x, y, r, c, vein) => dot(x, y, r, c) +
  `<path d="M${x} ${y} L${x} ${y - r} M${x} ${y} L${x - r * 0.7} ${y - r * 0.6} M${x} ${y} L${x + r * 0.7} ${y - r * 0.6}" stroke="${vein}" stroke-width="1.2" opacity=".7"/>` + shine(x - r * 0.4, y - r * 0.4, r * 0.22);
const runner = (x, y, c) => `<path d="M50 88 Q${(50 + x) / 2} ${Math.max(y, 80) + 6} ${x} ${y}" stroke="${c}" stroke-width="2.5" fill="none" stroke-linecap="round"/>`;
const spines = (pts, c) => pts.map(([x, y]) => `<path d="M${x - 2} ${y} h4 M${x} ${y - 2} v4" stroke="${c}" stroke-width="1.2"/>`).join('');
const culm = (x, top, c, lc, i) => {
  let s = `<rect x="${44 + x}" y="${top}" width="9" height="${88 - top}" rx="4" fill="${c}" ${SW}/>`;
  for (let y = top + 16; y < 84; y += 16) s += `<path d="M${44 + x} ${y} h9" stroke="${L}" stroke-width="2"/>`;
  return s + leaf(52 + x, top + 10, -30 - i * 20, 18, 4, lc) + leaf(45 + x, top + 22, -150 + i * 10, 16, 4, c);
};
const pad = (x, y, rx, c) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.35}" fill="${c}" ${SW}/><path d="M${x} ${y} L${x + rx * 0.9} ${y - rx * 0.12}" stroke="${L}" stroke-width="1.5" opacity=".4"/>`;
const cloud = (x, y, rx, ry, p) => `<ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="${ry}" fill="#2f5e36" ${SW}/><ellipse cx="${x}" cy="${y}" rx="${rx - 2}" ry="${ry - 2}" fill="${p.leaf}"/><ellipse cx="${x - 4}" cy="${y - 2}" rx="${rx * 0.5}" ry="${ry * 0.4}" fill="${p.flower}"/>`;
const pineTrunk = (top, c) => `<path d="M46 88 C40 76 56 ${top + 12} 50 ${top} L54 ${top} C60 ${top + 12} 50 76 57 88Z" fill="${c}" ${SW}/>`;
const flatLeaf = (x, y, ang, l, w, c) => `<path transform="translate(${x} ${y}) rotate(${ang})" d="M0 0 Q${l * 0.15} ${-w} ${l * 0.3} ${-w * 0.6} Q${l * 0.45} ${-w * 1.1} ${l * 0.6} ${-w * 0.6} Q${l * 0.75} ${-w} ${l} 0 Q${l * 0.75} ${w} ${l * 0.6} ${w * 0.6} Q${l * 0.45} ${w * 1.1} ${l * 0.3} ${w * 0.6} Q${l * 0.15} ${w} 0 0Z" fill="${c}" ${SW}/><path transform="translate(${x} ${y}) rotate(${ang})" d="M2 0 L${l - 3} 0" stroke="${L}" stroke-width="1.2" opacity=".35"/>`;
const palm = (x, y, n, len, c) => Array.from({ length: n }, (_, i) => leaf(x, y, -150 + (120 / (n - 1)) * i, i === (n - 1) / 2 ? len : len * 0.82, len * 0.3, c)).join('');
const mottled = (x, y, a, l, w, c) => leaf(x, y, a, l, w, c) +
  `<g transform="translate(${x} ${y}) rotate(${a})">${[0.3, 0.5, 0.7].map((d) => `<ellipse cx="${l * d}" cy="${-w * 0.3}" rx="2" ry="1.2" fill="#cfe3a0" opacity=".75"/><ellipse cx="${l * d + 2}" cy="${w * 0.3}" rx="1.6" ry="1" fill="#cfe3a0" opacity=".75"/>`).join('')}</g>`;
const vine = `<path d="M14 86 Q34 78 50 84 Q66 90 86 82" fill="none" stroke="${L}" stroke-width="7" stroke-linecap="round"/><path d="M14 86 Q34 78 50 84 Q66 90 86 82" fill="none" stroke="#8a6a44" stroke-width="4" stroke-linecap="round"/>`;
const bulb = (x, y, r, c) => dot(x, y, r, c) +
  `<path d="M${x - r} ${y} Q${x} ${y - r * 0.4} ${x + r} ${y} M${x - r * 0.8} ${y - r * 0.5} Q${x} ${y - r * 0.9} ${x + r * 0.8} ${y - r * 0.5} M${x - r * 0.9} ${y + r * 0.45} Q${x} ${y + r * 0.1} ${x + r * 0.9} ${y + r * 0.45}" fill="none" stroke="${L}" stroke-width="1.5" opacity=".45"/>` + shine(x - r * 0.4, y - r * 0.4, r * 0.2);
const bark = `<rect x="38" y="72" width="24" height="12" rx="5" fill="#7a5a3a" ${SW}/><path d="M42 76 h8 M46 80 h10" stroke="${L}" stroke-width="1" opacity=".4"/>`;
const roots = (list, c) => list.map(([dx, dy]) => thinStem(`M50 78 Q${50 + dx * 0.5} ${78 + dy * 0.2 - 6} ${50 + dx} ${78 + dy}`, c)).join('');
const fuzzyLeaf = (x, y, a, l, w, c) => leaf(x, y, a, l, w, c) +
  `<path transform="translate(${x} ${y}) rotate(${a})" d="${leafPath(l, w)}" fill="none" stroke="#fff" stroke-width="1" stroke-dasharray="1.5 2" opacity=".85"/>`;
const thread = (x, y) => `<path d="M50 86 Q${50 + x * 0.3} 60 ${50 + x} ${y}" fill="none" stroke="#c9bf9e" stroke-width="1.2"/>`;
const UDU = [[-22, 26], [-12, 18], [0, 14], [12, 18], [22, 26], [-6, 30], [8, 30]];

// ---------- 20 cây × 4 giai đoạn: mầm → cây non → ra nụ → trưởng thành ----------
const PUFF_LEAVES = (p, n) => [-170, -135, -45, -10, -100].slice(0, n).map((a) => toothLeaf(50, 86, a, 24, 7, p.leaf)).join('');
const CLOVER2 = (p) => thinStem('M50 88 Q44 76 40 66', p.leaf) + thinStem('M50 88 Q58 74 60 62', p.leaf) +
  trefoil(40, 63, 7, p.leaf) + trefoil(60, 59, 7, p.leaf);
const CACTUS_COL = (p, y) => `<rect x="38" y="${y}" width="24" height="${90 - y}" rx="12" fill="${p.leaf}" ${SW}/><path d="M50 ${y + 4} v${82 - y} M44 ${y + 8} v${76 - y} M56 ${y + 8} v${76 - y}" stroke="${L}" stroke-width="1" opacity=".3"/>`;
const LOTUS_FLOWER = (p) => stem(56, p.leaf, 3) +
  [-50, -25, 25, 50, 0].map((a) => `<path transform="translate(50 58) rotate(${a})" d="M0 0 C-9 -8 -7 -20 0 -28 C7 -20 9 -8 0 0Z" fill="${a === 0 ? '#fbd0e2' : p.flower}" ${SW}/>`).join('') + dot(50, 54, 4, p.center);
const ORCHID_LEAVES = (p) => leaf(50, 86, -170, 28, 9, p.leaf) + leaf(50, 86, -10, 28, 9, p.leaf) + leaf(50, 84, -145, 18, 7, '#5e9a42');
const QUYNH_LEAVES = (p) => flatLeaf(50, 88, -120, 32, 6, p.leaf) + flatLeaf(50, 88, -62, 34, 6, p.leaf) + flatLeaf(50, 88, -92, 26, 5, '#6faa4a');
const SLIPPER_LEAVES = (p) => [-172, -140, -40, -8].map((a) => mottled(50, 86, a, 24, 8, p.leaf)).join('');
const GHOST_ROOTS = (p) => bark + roots([[-30, 6], [-22, -8], [26, 8], [30, -6], [-12, 10], [14, 12]], p.leaf);
const SNOW_ROSETTE = (p, n, l) => Array.from({ length: n }, (_, i) => fuzzyLeaf(50, 84, -170 + (160 / (n - 1)) * i, l, l * 0.32, p.leaf)).join('');
const GINSENG_ROOT = '<path d="M45 85 C43 92 47 96 50 96 C53 96 57 92 55 85Z" fill="#e8d2a0" stroke="#4a2c17" stroke-width="1.6"/><path d="M47 90 h6" stroke="#4a2c17" stroke-width="1" opacity=".4"/>';

const STAGES = {
  grass: [
    (p) => blade(-4, 14, -4, p.leaf, 3) + blade(4, 18, 5, p.flower, 3),
    (p) => [[-12, 24, -8], [-4, 32, -3], [4, 28, 5], [12, 20, 10]].map(([x, h, l], i) => blade(x, h, l, i % 2 ? p.flower : p.leaf)).join(''),
    (p) => [[-14, 34, -10], [-6, 44, -4], [2, 48, 6], [10, 38, 12]].map(([x, h, l], i) => blade(x, h, l, i % 2 ? p.flower : p.leaf)).join('') +
      spike(36, 34, '#9cbf5a') + spike(64, 30, '#9cbf5a'),
    (p) => [[-14, 34, -10], [-6, 46, -4], [2, 52, 6], [10, 40, 12], [16, 30, 16]].map(([x, h, l], i) => blade(x, h, l, i % 2 ? p.flower : p.leaf)).join('') +
      spike(34, 22, '#e8c46a', 5) + spike(66, 18, '#e8c46a', 5) + spike(50, 12, '#f2d58a', 5),
  ],
  puff: [
    (p) => toothLeaf(50, 86, -160, 14, 5, p.leaf) + toothLeaf(50, 86, -20, 14, 5, p.leaf),
    (p) => PUFF_LEAVES(p, 5),
    (p) => PUFF_LEAVES(p, 4) + stem(42, p.leaf) + petals(50, 40, 14, 2.6, 7, 6, '#f6c33b') + dot(50, 40, 4.5, '#e6a23c'),
    (p) => PUFF_LEAVES(p, 4) + stem(40, p.leaf) + dot(50, 34, 19, p.flower) + Array.from({ length: 14 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 14;
      return `<line x1="50" y1="34" x2="${50 + Math.cos(a) * 16}" y2="${34 + Math.sin(a) * 16}" stroke="#d8cfc0" stroke-width="1.5"/>`;
    }).join('') + dot(50, 34, 4, p.center) + `<path d="M74 22 l4 -4 M78 18 l-2 -3 M78 18 l3 -1" stroke="#d8cfc0" stroke-width="1.2"/>`,
  ],
  clover: [
    (p) => thinStem('M50 88 Q49 80 50 74', p.leaf) + trefoil(50, 70, 5, p.leaf),
    (p) => CLOVER2(p) + thinStem('M50 88 Q50 72 50 56', p.leaf) + trefoil(50, 53, 7, p.leaf),
    (p) => CLOVER2(p) + thinStem('M50 88 Q54 60 52 34', p.leaf) + dot(52, 32, 6, '#e3efc8') + dot(52, 29, 3, p.center),
    (p) => CLOVER2(p) + thinStem('M50 88 Q46 70 36 72', p.leaf) + trefoil(34, 70, 6, p.leaf) +
      thinStem('M50 88 Q54 60 52 30', p.leaf) + petals(52, 30, 8, 3, 6, 5, p.flower) + dot(52, 30, 3, p.center),
  ],
  coins: [
    (p) => runner(50, 76, p.center) + coinLeaf(50, 72, 7, p.leaf, p.center),
    (p) => [[38, 72, 8], [60, 68, 9], [50, 58, 8]].map(([x, y, r]) => runner(x, y + r * 0.3, p.center) + coinLeaf(x, y, r, p.leaf, p.center)).join(''),
    (p) => [[-18, 66, 10], [16, 62, 10], [-2, 50, 9], [26, 80, 7]].map(([x, y, r]) => runner(50 + x, y + r * 0.3, p.center) + coinLeaf(50 + x, y, r, p.leaf, p.center)).join('') +
      [[44, 82], [60, 84]].map(([x, y]) => dot(x, y, 2, '#e6f2c8')).join(''),
    (p) => [[-18, 62, 11], [18, 58, 11], [-4, 44, 10], [10, 76, 8], [-26, 80, 8], [30, 78, 7]].map(([x, y, r]) => runner(50 + x, y + r * 0.3, p.center) + coinLeaf(50 + x, y, r, p.leaf, p.center)).join('') +
      [[42, 84], [58, 86], [36, 74]].map(([x, y]) => dot(x, y, 2.2, '#f6d6e6') + dot(x + 3, y - 1, 2, '#fff')).join(''),
  ],
  fern: [
    (p) => fiddle(50, 66, 5, p.leaf),
    (p) => leaf(50, 86, -150, 12, 4, p.leaf) + leaf(50, 86, -30, 12, 4, p.leaf) + fiddle(40, 54, 6, p.leaf) + fiddle(60, 58, 5, p.flower),
    (p) => [-26, 0, 26].map((tx) => {
      let s = thinStem(`M50 88 Q${50 + tx * 0.6} 60 ${50 + tx} 46`, p.center) + curl(50 + tx, 42, 4, p.flower);
      for (let k = 1; k <= 3; k++) {
        const y = 88 - 12 * k;
        const x = 50 + tx * (k / 4);
        s += leaf(x, y, -160 + tx * 0.6, 11 - k, 4, p.leaf) + leaf(x, y, -20 + tx * 0.6, 11 - k, 4, p.leaf);
      }
      return s;
    }).join(''),
    (p) => [-30, 0, 30].map((tx) => {
      let s = thinStem(`M50 88 Q${50 + tx * 0.6} 50 ${50 + tx} 30`, p.center) + dot(50 + tx, 28, 3.5, p.flower);
      for (let k = 1; k <= 5; k++) {
        const t = k / 6;
        const x = 50 + tx * 0.6 * 2 * t * (1 - t) + tx * t * t;
        const y = 88 - 58 * t;
        s += leaf(x, y, -160 + tx * 0.6, 13 - k, 4, k % 2 ? p.leaf : p.flower) + leaf(x, y, -20 + tx * 0.6, 13 - k, 4, p.leaf);
      }
      return s;
    }).join(''),
  ],
  daisy: [
    (p) => stem(76, p.leaf, 2.5) + leaf(50, 78, -165, 11, 6, p.leaf) + leaf(50, 78, -15, 11, 6, p.leaf),
    (p) => stem(56, p.leaf, 2.5) + [[80, -160, 16], [72, -20, 15], [64, -150, 12], [60, -35, 11]].map(([y, a, l]) => leaf(50, y, a, l, 3.5, p.leaf)).join(''),
    (p) => stem(40, p.leaf) + leaf(50, 72, -150, 18, 4, p.leaf) + leaf(50, 64, -30, 16, 4, p.leaf) +
      leaf(50, 44, -130, 7, 3, p.leaf) + leaf(50, 44, -50, 7, 3, p.leaf) + bud(50, 36, 6, 8, '#9cc85a') + `<path d="M46.5 31 l3.5 -5 l3.5 5" fill="${p.flower}" ${SW}/>`,
    (p) => stem(38, p.leaf) + leaf(50, 70, -150, 20, 6, p.leaf) + leaf(50, 62, -30, 18, 5, p.leaf) +
      petals(50, 34, 12, 4, 10, 10, p.flower) + dot(50, 34, 7, p.center) + shine(48, 32, 2),
  ],
  sunflower: [
    (p) => stem(70, p.leaf, 3) + leaf(50, 72, -172, 14, 8, p.leaf) + leaf(50, 72, -8, 14, 8, p.leaf) +
      `<path d="M45.5 69 Q50 58 54.5 69Z" fill="#3a3030" ${SW}/><path d="M48 66 l2 -5 M52 66 l-1 -4" stroke="#fff" stroke-width="1"/>`,
    (p) => stem(46, p.leaf, 4) + leaf(50, 78, -165, 22, 10, p.leaf) + leaf(50, 66, -15, 22, 10, p.leaf) + leaf(50, 54, -158, 16, 8, p.leaf) + leaf(50, 50, -22, 14, 7, p.leaf),
    (p) => stem(32, p.leaf, 4) + leaf(50, 74, -165, 26, 10, p.leaf) + leaf(50, 60, -15, 24, 9, p.leaf) +
      petals(50, 30, 12, 3, 8, 8, '#7fae4a') + petals(50, 30, 12, 1.5, 3, 13, p.flower, 15) + dot(50, 30, 8, '#9cc85a'),
    (p) => stem(30, p.leaf, 4) + leaf(50, 72, -160, 26, 9, p.leaf) + leaf(50, 58, -20, 24, 8, p.leaf) +
      petals(50, 28, 16, 5, 11, 14, p.flower) + dot(50, 28, 12, p.center) +
      [[-4, -4], [4, -3], [0, 3], [-5, 4], [5, 4]].map(([x, y]) => `<circle cx="${50 + x}" cy="${28 + y}" r="1.4" fill="${L}"/>`).join(''),
  ],
  cactus: [
    (p) => `<ellipse cx="50" cy="80" rx="10" ry="9" fill="${p.leaf}" ${SW}/><path d="M50 72 v16 M45 74 v12 M55 74 v12" stroke="${L}" stroke-width="1" opacity=".3"/>` + spines([[44, 78], [56, 76], [50, 72]], p.center),
    (p) => `<rect x="40" y="54" width="20" height="36" rx="10" fill="${p.leaf}" ${SW}/><path d="M50 58 v28 M45 60 v24 M55 60 v24" stroke="${L}" stroke-width="1" opacity=".3"/>` + spines([[44, 64], [56, 70], [47, 80], [53, 58]], p.center),
    (p) => `<path d="M62 62 h7 a6 6 0 0 0 6 -6 v-8 a5 5 0 0 0 -10 0 v4 h-3" fill="${p.leaf}" ${SW}/>` + CACTUS_COL(p, 40) +
      spines([[42, 52], [58, 60], [46, 72], [55, 80], [70, 50]], p.center) + bud(50, 38, 4, 6, p.flower),
    (p) => `<path d="M38 66 h-8 a6 6 0 0 1 -6 -6 v-12 a5 5 0 0 1 10 0 v8 h4" fill="${p.leaf}" ${SW}/>` +
      `<path d="M62 58 h7 a6 6 0 0 0 6 -6 v-10 a5 5 0 0 0 -10 0 v6 h-3" fill="${p.leaf}" ${SW}/>` + CACTUS_COL(p, 36) +
      spines([[42, 50], [58, 60], [46, 72], [55, 80], [29, 52], [70, 46]], p.center) + petals(50, 34, 6, 3.5, 6, 5, p.flower) + dot(50, 34, 3, p.center),
  ],
  bamboo: [
    (p) => `<path d="M41 88 Q43 70 50 54 Q57 70 59 88Z" fill="#c9a26a" ${SW}/><path d="M43 80 Q50 73 57 80 M45 70 Q50 64 55 70" stroke="${L}" fill="none" stroke-width="1.5"/><path d="M50 54 l-3 -7 l5 3z" fill="${p.leaf}" ${SW}/>`,
    (p) => culm(2, 40, p.leaf, p.center, 0) + `<path d="M30 88 Q32 80 36 74 Q40 80 42 88Z" fill="#c9a26a" ${SW}/>`,
    (p) => culm(-10, 28, p.leaf, p.center, 0) + culm(10, 42, p.flower, p.center, 1),
    (p) => culm(-12, 22, p.leaf, p.center, 0) + culm(2, 12, p.flower, p.center, 1) + culm(14, 30, p.leaf, p.center, 2),
  ],
  lotus: [
    (p) => thinStem('M50 82 Q50 74 50 66', p.leaf) + `<path d="M50 50 C43 57 45 66 50 66 C55 66 57 57 50 50Z" fill="${p.leaf}" ${SW}/>`,
    (p) => pad(36, 80, 14, p.leaf) + thinStem('M58 82 Q60 68 60 56', p.leaf) + `<path d="M48 54 Q60 64 72 54 Q60 46 48 54Z" fill="${p.leaf}" ${SW}/>`,
    (p) => pad(32, 80, 14, p.leaf) + pad(68, 79, 11, p.leaf) + stem(46, p.leaf, 3) + bud(50, 36, 7, 11, p.flower) + shine(47, 32, 2),
    (p) => pad(28, 80, 12, p.leaf) + pad(72, 79, 10, p.leaf) + LOTUS_FLOWER(p),
  ],
  fourleaf: [
    (p) => thinStem('M50 88 Q50 80 50 76', p.center) + leaf(50, 76, -150, 9, 5, p.leaf) + leaf(50, 76, -30, 9, 5, p.leaf),
    (p) => thinStem('M50 88 Q50 72 50 62', p.center) + trefoil(50, 56, 8, p.leaf),
    (p) => thinStem('M50 88 Q50 66 50 50', p.center) + [0, 90, 180].map((a) => heartLeaf(50, 48, a, 0.85, a === 90 ? p.flower : p.leaf)).join('') +
      heartLeaf(50, 48, 270, 0.4, p.flower) + star(66, 34, 3),
    (p) => glow(50, 46, 26) + thinStem('M50 88 Q50 66 50 52', p.center) + [0, 90, 180, 270].map((a) => heartLeaf(50, 46, a, 1, a % 180 ? p.leaf : p.flower)).join('') +
      dot(50, 46, 3, p.center) + star(72, 28, 4) + star(28, 32, 3),
  ],
  orchid: [
    (p) => leaf(50, 86, -160, 16, 7, p.leaf) + leaf(50, 86, -20, 16, 7, p.leaf),
    (p) => ORCHID_LEAVES(p),
    (p) => ORCHID_LEAVES(p) + thinStem('M50 84 Q46 30 76 26', '#6f9c42') + dot(52, 46, 4, '#e2c8f4') + dot(60, 33, 4, '#d9b8f0') + dot(70, 27, 3.5, '#d9b8f0') + dot(78, 27, 3, '#cfe0a8'),
    (p) => ORCHID_LEAVES(p) + thinStem('M50 84 Q46 30 76 26', '#6f9c42') +
      [[50, 46, 8], [60, 32, 7], [76, 30, 6]].map(([x, y, r]) => petals(x, y, 5, r * 0.55, r, r * 0.8, p.flower) + dot(x, y, r * 0.35, p.center)).join(''),
  ],
  pine: [
    (p) => thinStem('M50 88 L50 74', p.center) + [-150, -120, -90, -60, -30].map((a) => `<path transform="translate(50 74) rotate(${a})" d="M0 0 L10 0" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path transform="translate(50 74) rotate(${a})" d="M0 0 L10 0" stroke="${p.leaf}" stroke-width="2" stroke-linecap="round"/>`).join(''),
    (p) => pineTrunk(62, p.center) + cloud(52, 56, 14, 7, p),
    (p) => pineTrunk(44, p.center) + cloud(50, 40, 20, 9, p) + cloud(32, 62, 12, 6, p) + dot(44, 48, 2.4, '#9cc85a') + dot(58, 47, 2.4, '#9cc85a'),
    (p) => pineTrunk(38, p.center) + [[50, 34, 24, 10], [28, 54, 16, 8], [72, 60, 16, 8]].map(([x, y, rx, ry]) => cloud(x, y, rx, ry, p)).join('') +
      [[40, 44], [60, 42], [72, 68], [26, 62]].map(([x, y]) => dot(x, y + 3, 3, '#a8333a') + dot(x, y, 2.4, '#7fae6a')).join(''),
  ],
  quynh: [
    (p) => flatLeaf(50, 88, -95, 22, 5, p.leaf),
    (p) => QUYNH_LEAVES(p),
    (p) => QUYNH_LEAVES(p) + thinStem('M66 62 Q80 52 78 68', '#c9a3a3') + `<g transform="rotate(175 78 74)">${bud(78, 74, 5, 9, '#f8e8e0')}</g>` +
      `<path d="M76 66 l-3 -4 M80 66 l3 -4" stroke="#c46a6a" stroke-width="1.4"/>`,
    (p) => QUYNH_LEAVES(p) + thinStem('M60 60 Q66 44 54 36', '#c9a3a3') + `<circle cx="52" cy="32" r="22" fill="#fffbe0" opacity=".35"/>` +
      petals(52, 32, 10, 4, 13, 10, p.flower) + petals(52, 32, 8, 3, 8, 6, p.center, 20) + dot(52, 32, 3, '#f2c94c'),
  ],
  ginseng: [
    (p) => thinStem('M50 88 L50 70', p.leaf) + palm(50, 70, 3, 12, p.leaf),
    (p) => stem(56, p.leaf) + palm(50, 56, 5, 18, p.leaf),
    (p) => GINSENG_ROOT + stem(38, p.leaf) + palm(50, 54, 5, 20, p.leaf) + [[46, 36], [54, 36], [50, 31]].map(([x, y]) => dot(x, y, 3.2, '#9cc85a')).join(''),
    (p) => GINSENG_ROOT + stem(36, p.leaf) + [-172, -146, -120, -60, -34, -8].map((a, i) => leaf(50, 54, a, i % 3 === 1 ? 26 : 21, 7, p.leaf)).join('') +
      [[46, 32], [54, 32], [50, 27], [44, 27], [56, 27], [50, 22]].map(([x, y]) => dot(x, y, 3.5, p.flower) + `<circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff" opacity=".7"/>`).join(''),
  ],
  slipper: [
    (p) => mottled(50, 86, -165, 14, 6, p.leaf) + mottled(50, 86, -15, 14, 6, p.leaf),
    (p) => SLIPPER_LEAVES(p),
    (p) => SLIPPER_LEAVES(p) + stem(36, '#6a7a3a') + bud(50, 30, 5, 8, '#8a5a3a') + `<path d="M47 28 q3 -5 6 0" stroke="${p.flower}" stroke-width="2" fill="none"/>`,
    (p) => SLIPPER_LEAVES(p) + stem(34, '#6a7a3a') + `<path d="M50 34 C40 22 46 12 50 12 C54 12 60 22 50 34Z" fill="${p.center}" ${SW}/>` +
      leaf(50, 36, -160, 16, 4, '#a8333a') + leaf(50, 36, -20, 16, 4, '#a8333a') + `<ellipse cx="50" cy="44" rx="9" ry="11" fill="${p.flower}" ${SW}/>` + shine(47, 40, 2.5),
  ],
  rafflesia: [
    () => vine + dot(50, 80, 5, '#8a4a32'),
    () => vine + bulb(50, 72, 11, '#7a3a2a'),
    (p) => vine + bulb(50, 66, 18, '#8a3226') + `<path d="M40 56 Q50 46 60 56 Q50 52 40 56Z" fill="${p.flower}" ${SW}/>`,
    (p) => vine + petals(50, 66, 5, 14, 14, 15, p.flower) + Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 10 + 0.3; const d = i % 2 ? 16 : 22;
      return `<circle cx="${50 + Math.cos(a) * d}" cy="${66 + Math.sin(a) * d * 0.9}" r="2" fill="#fbe6d6"/>`;
    }).join('') + dot(50, 66, 11, p.center) + `<ellipse cx="50" cy="64" rx="7" ry="4" fill="#2a0e0c"/>`,
  ],
  ghost: [
    (p) => bark + roots([[-20, 6], [18, 8], [-6, 10]], p.leaf),
    (p) => GHOST_ROOTS(p),
    (p) => GHOST_ROOTS(p) + `<path d="M50 72 Q44 52 54 36" fill="none" stroke="${p.leaf}" stroke-width="2"/>` + `<ellipse cx="54" cy="34" rx="3" ry="4.5" fill="${p.flower}" ${SW}/>`,
    (p) => GHOST_ROOTS(p) + `<path d="M50 72 Q38 52 54 30" fill="none" stroke="${p.leaf}" stroke-width="2"/>` + `<circle cx="54" cy="30" r="16" fill="#e6f6ff" opacity=".4"/>` +
      leaf(54, 30, -150, 12, 3, p.flower) + leaf(54, 30, -30, 12, 3, p.flower) + leaf(54, 30, -90, 10, 3, p.flower) +
      thinStem('M54 32 C46 38 44 48 40 58 M54 32 C62 38 64 48 68 58', p.flower) + `<ellipse cx="54" cy="34" rx="7" ry="5" fill="${p.flower}" ${SW}/>` + dot(54, 30, 2.5, p.center),
  ],
  snowlotus: [
    (p) => SNOW_ROSETTE(p, 3, 12),
    (p) => SNOW_ROSETTE(p, 6, 20),
    (p) => SNOW_ROSETTE(p, 6, 22) + bud(50, 60, 10, 14, '#dcefd8') + `<path d="M44 62 Q50 50 56 62 M46 70 Q50 60 54 70" fill="none" stroke="${L}" stroke-width="1.2" opacity=".4"/>` + star(66, 44, 3, '#fff'),
    (p) => SNOW_ROSETTE(p, 4, 22) + [-45, -22, 22, 45, 0].map((a) => `<path transform="translate(50 64) rotate(${a})" d="M0 0 C-11 -8 -9 -26 0 -32 C9 -26 11 -8 0 0Z" fill="${p.flower}" ${SW}/>`).join('') +
      `<path d="M44 46 Q50 38 56 46" fill="none" stroke="#bfe0c8" stroke-width="2"/>` + dot(50, 52, 5, p.center) + star(24, 40, 3, '#fff') + star(78, 34, 3.5, '#fff'),
  ],
  udumbara: [
    (p) => leaf(50, 86, -160, 14, 4, p.leaf) + leaf(50, 86, -20, 14, 4, p.leaf) + thread(0, 58) + `<circle cx="50" cy="58" r="1.6" fill="#fff"/>`,
    (p) => glow(50, 50, 14) + leaf(50, 86, -160, 18, 5, p.leaf) + leaf(50, 86, -20, 18, 5, p.leaf) +
      [[-10, 40], [0, 34], [10, 40]].map(([x, y]) => thread(x, y) + `<ellipse cx="${50 + x}" cy="${y}" rx="1.6" ry="2.2" fill="#eef6e0" stroke="${p.leaf}" stroke-width="1"/>`).join(''),
    (p) => glow(50, 44, 22) + leaf(50, 86, -160, 22, 5, p.leaf) + leaf(50, 86, -20, 22, 5, p.leaf) +
      UDU.map(([x, y]) => thread(x, y) + `<ellipse cx="${50 + x}" cy="${y}" rx="2" ry="3" fill="#f2f8e8" stroke="${p.leaf}" stroke-width="1.1"/>`).join(''),
    (p) => glow(50, 44, 32) + leaf(50, 86, -160, 22, 5, p.leaf) + leaf(50, 86, -20, 22, 5, p.leaf) +
      UDU.map(([x, y]) => thread(x, y) + petals(50 + x, y, 5, 1.4, 2.4, 2.2, p.flower) + `<circle cx="${50 + x}" cy="${y}" r="1" fill="${p.center}"/>`).join('') +
      star(24, 20, 3) + star(76, 22, 3.5) + star(70, 8, 2.5),
  ],
};

const MOUND = `${shadow(50, 90, 26, 6)}<ellipse cx="50" cy="88" rx="18" ry="5" fill="#6b4329" ${SW}/>`;
const POND = `${shadow(50, 91, 40, 6)}<ellipse cx="50" cy="85" rx="40" ry="10" fill="#8a5a3b" ${SW}/><ellipse cx="50" cy="82" rx="35" ry="7.5" fill="#6fb8c8" ${SW}/><path d="M30 82 q6 -2 12 0 M60 84 q5 -2 10 0" stroke="#fff" stroke-width="1.3" fill="none" opacity=".6"/>`;

// ---------- Đột biến lên hình cây (B-12) ----------
// Lọc màu đặt lên nhóm .plant; hình phủ (bông tuyết, lửa, lấp lánh...) vẽ theo các điểm cố định quanh thân cây.
const MUT_FILTER = {
  frost: 'saturate(.5) brightness(1.15)',
  gold: 'sepia(1) saturate(3.4) hue-rotate(-8deg) brightness(1.15)',
  crystal: 'saturate(.25) brightness(1.35)',
  nebula: 'hue-rotate(200deg) saturate(1.3) brightness(.95)',
  fire: 'saturate(1.35) brightness(1.05)',
};
const MUT_SPOTS = [[36, 42], [63, 34], [50, 60], [30, 68], [70, 62], [47, 26], [66, 50]];
const snowflake = (x, y) => `<path d="M${x} ${y - 4}v8M${x - 3.5} ${y - 2}l7 4M${x - 3.5} ${y + 2}l7 -4" stroke="#e8fbff" stroke-width="1.8" stroke-linecap="round"/>`;
const twinkle = (x, y, r, c) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="${c}"/>`;
const flame = (x, y) => `<path d="M${x} ${y}q-5 -6 0 -13q5 7 0 13Z" fill="#f07a3a" stroke="#c4471f" stroke-width="1"/><path d="M${x} ${y - 1}q-2 -3 0 -6q2 3 0 6Z" fill="#ffd27a"/>`;
const facet = (x, y) => `<path d="M${x} ${y - 7}l5 7l-5 7l-5 -7Z" fill="#fff" opacity=".6" stroke="#9fd8ea" stroke-width="1"/>`;
const MUT_OVER = {
  frost: () => MUT_SPOTS.slice(0, 5).map(([x, y]) => snowflake(x, y)).join('') + '<path d="M26 86q24 -5 48 0" stroke="#e8fbff" stroke-width="3" fill="none" stroke-linecap="round" opacity=".85"/>',
  gold: () => `<g class="mut-twinkle">${MUT_SPOTS.slice(0, 4).map(([x, y], i) => twinkle(x, y, 4 + (i % 2) * 2, '#fff6b0')).join('')}</g>`,
  fire: () => `<g class="mut-flicker">${MUT_SPOTS.slice(0, 3).map(([x, y]) => flame(x, y + 6)).join('')}</g>`,
  crystal: () => MUT_SPOTS.slice(1, 5).map(([x, y]) => facet(x, y)).join(''),
  nebula: () => `<ellipse cx="50" cy="50" rx="26" ry="32" fill="#8e5fd6" opacity=".18"/><g class="mut-twinkle">${MUT_SPOTS.map(([x, y], i) =>
    (i % 2 ? twinkle(x, y, 3, '#fff') : `<circle cx="${x}" cy="${y}" r="1.6" fill="#f4c6ff"/>`)).join('')}</g>`,
};
const GLOW_AURA = '<ellipse class="mut-glow-aura" cx="50" cy="52" rx="38" ry="40" fill="#c6f25c"/>';
const FROSTFIRE_RING = '<path d="M14 54a36 38 0 0 1 72 0" fill="none" stroke="#8fd8f2" stroke-width="4" opacity=".7"/><path d="M86 54a36 38 0 0 1 -72 0" fill="none" stroke="#f07a3a" stroke-width="4" opacity=".7"/>';

/**
 * Phần thân cây (không có thẻ <svg>), để ghép vào hình ô đất.
 * @param {number} tier 1–20
 * @param {number} stage 1 mầm · 2 cây non · 3 ra nụ · 4 trưởng thành
 * @param {string[]} [mutations] đột biến hiện lên hình
 * @param {string} [extraFilter] lọc thêm (ví dụ cây tàn)
 */
export function plantBody(tier, stage, mutations = [], extraFilter = '') {
  const p = LOOK[tier];
  const ground = p.kind === 'lotus' ? POND : MOUND;
  const body = STAGES[p.kind][Math.min(4, Math.max(1, stage)) - 1](p);
  const filter = [...mutations.map((m) => MUT_FILTER[m]), extraFilter].filter(Boolean).join(' ');
  const plant = `<g class="plant"${filter ? ` style="filter:${filter}"` : ''}>${body}</g>`;
  if (!mutations.length) return `${ground}${plant}`;
  const giant = mutations.includes('giant') ? ' transform="translate(50 90) scale(1.28) translate(-50 -90)"' : '';
  const under = (mutations.includes('glow') ? GLOW_AURA : '') + (mutations.includes('frost') && mutations.includes('fire') ? FROSTFIRE_RING : '');
  const over = mutations.map((m) => MUT_OVER[m]?.() ?? '').join('');
  return `${ground}<g${giant}>${under}${plant}${over}</g>`;
}

/**
 * Cây bậc `tier` ở giai đoạn `stage`; giai đoạn 4 (trưởng thành) dùng cho túi đồ và trại.
 * @param {number} tier 1–20
 * @param {number} [stage=4]
 * @param {string[]} [mutations]
 * @param {string} [extraFilter]
 */
export const plantSVG = (tier, stage = 4, mutations = [], extraFilter = '') => {
  const out = svg('0 0 100 100', plantBody(tier, stage, mutations, extraFilter));
  return mutations.includes('giant') ? out.replace('<svg ', '<svg style="overflow:visible" ') : out; // cây khổng lồ được vượt khung
};

// ---------- 20 hạt: mỗi hạt gắn với cây của nó; bậc càng hiếm càng cầu kỳ và sáng ----------
const S = 'stroke="#4a2c17" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
const SEEDS = [
  null,
  // 1 Cỏ dại: ba hạt thóc nhỏ có vỏ trấu
  () => [[14, 25, -25], [20, 21, 0], [26, 26, 25]].map(([x, y, a]) => `<g transform="translate(${x} ${y}) rotate(${a})"><ellipse rx="3.4" ry="7" fill="#c9a86a" ${S}/><path d="M0 -6 v12" stroke="${L}" stroke-width=".9" opacity=".45"/><path d="M0 -7 l0 -3" stroke="#a8884a" stroke-width="1.2"/></g>`).join(''),
  // 2 Bồ công anh: quả nhỏ có chùm lông như cái dù
  () => `<path d="M20 30 v-14" stroke="#b8a888" stroke-width="1.2"/>` + Array.from({ length: 9 }, (_, i) => {
    const a = Math.PI + (Math.PI * i) / 8;
    return `<path d="M20 14 L${20 + Math.cos(a) * 11} ${14 + Math.sin(a) * 9}" stroke="#e8e2d6" stroke-width="1.1"/><circle cx="${20 + Math.cos(a) * 11}" cy="${14 + Math.sin(a) * 9}" r="1.1" fill="#fff"/>`;
  }).join('') + `<path d="M20 26 C17 28 17 32 20 34 C23 32 23 28 20 26Z" fill="#a0703a" ${S}/><circle cx="20" cy="14" r="1.5" fill="#d8cfc0"/>`,
  // 3 Cỏ ba lá: hạt hình quả thận có dấu lá ba
  () => `<path d="M10 22 C10 14 20 12 24 16 C29 12 32 22 28 27 C24 32 10 30 10 22Z" fill="#d9b84a" ${S}/>` +
    [[-2.6, 1], [0, -2], [2.6, 1]].map(([x, y]) => `<circle cx="${20 + x}" cy="${22 + y}" r="2.1" fill="#6fae4a"/>`).join('') + `<ellipse cx="15" cy="18" rx="2" ry="1.2" fill="#fff" opacity=".5"/>`,
  // 4 Rau má: hạt dẹt tròn có gân
  () => `<ellipse cx="20" cy="21" rx="11" ry="9" fill="#9a8a4a" ${S}/><ellipse cx="20" cy="21" rx="8" ry="6.4" fill="#b8a85a"/>` +
    `<path d="M12 21 Q20 15 28 21 M13 24 Q20 19 27 24 M14 18 Q20 13 26 18" fill="none" stroke="${L}" stroke-width="1" opacity=".45"/><path d="M9 21 h2 M29 21 h2" stroke="#6fae4a" stroke-width="2"/>`,
  // 5 Dương xỉ: mảnh lá có ổ bào tử và bụi bào tử bay quanh
  () => `<path transform="translate(8 28) rotate(-30)" d="M0 0 Q14 -10 28 0 Q14 10 0 0Z" fill="#6f9c42" ${S}/>` +
    [[13, 23], [17, 20], [21, 17], [25, 14], [16, 26], [20, 23], [24, 20]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.5" fill="#8a5a2b" stroke="${L}" stroke-width=".6"/>`).join('') +
    [[30, 26], [32, 30], [8, 14], [12, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="#a0703a"/>`).join(''),
  // 6 Cúc dại: hạt thon màu kem đội vòng cánh trắng tí hon
  () => `<path d="M20 34 C16 28 16 20 20 14 C24 20 24 28 20 34Z" fill="#e8d9b0" ${S}/><path d="M20 16 v16" stroke="${L}" stroke-width=".8" opacity=".4"/>` +
    Array.from({ length: 7 }, (_, i) => `<ellipse transform="translate(20 12) rotate(${-180 + 30 * i}) translate(0 -4)" rx="1.4" ry="3.2" fill="#fff" stroke="${L}" stroke-width=".8"/>`).join('') + `<circle cx="20" cy="12" r="2" fill="#f2c94c" stroke="${L}" stroke-width=".8"/>`,
  // 7 Hướng dương: hạt giọt nước sọc đen trắng
  () => `<path d="M20 6 C28 12 29 24 20 34 C11 24 12 12 20 6Z" fill="#2f2a2e" ${S}/><path d="M17 10 C15 18 16 26 19 32 M23 10 C25 18 24 26 21 32" stroke="#f4efe6" stroke-width="2.2" fill="none"/><path d="M20 8 v24" stroke="#5a5058" stroke-width="1"/>`,
  // 8 Xương rồng: trái hồng nhỏ có vảy xanh, ruột trắng hạt đen
  () => `<ellipse cx="20" cy="21" rx="10" ry="12" fill="#f27fa8" ${S}/><path d="M12 14 l-3 -3 M28 14 l3 -3 M11 24 l-3 1 M29 24 l3 1 M20 9 l0 -4" stroke="#7fae4a" stroke-width="2.4" stroke-linecap="round"/>` +
    `<ellipse cx="20" cy="22" rx="6" ry="7" fill="#fff8f4"/>` + [[18, 19], [22, 20], [19, 24], [23, 25], [17, 27], [21, 28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".9" fill="${L}"/>`).join(''),
  // 9 Tre: một khúc tre xanh có mắt và lá non
  () => `<rect x="14" y="8" width="12" height="26" rx="5" fill="#8cc152" ${S}/><path d="M14 20 h12" stroke="${L}" stroke-width="2"/><path d="M17 11 v6 M17 23 v8" stroke="#fff" stroke-width="1.4" opacity=".5"/>` +
    `<path transform="translate(26 18) rotate(-35)" d="M0 0 Q6 -3 12 0 Q6 3 0 0Z" fill="#b8d86a" ${S}/>`,
  // 10 Sen: đài sen có lỗ chứa hạt
  () => `<path d="M8 15 Q20 9 32 15 L26 31 Q20 35 14 31Z" fill="#9cbf5a" ${S}/><ellipse cx="20" cy="15" rx="12" ry="5" fill="#c9d86a" ${S}/>` +
    [[15, 14], [20, 13], [25, 14], [17.5, 16.5], [22.5, 16.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.6" fill="#5e6a2a"/>`).join('') + `<path d="M14 22 Q20 26 26 22" stroke="${L}" stroke-width="1" fill="none" opacity=".35"/>`,
  // 11 Cỏ bốn lá: bùa bốn lá xanh ngọc viền vàng
  () => [0, 90, 180, 270].map((a) => `<path transform="translate(20 20) rotate(${a + 45}) scale(.62)" d="M0 0 C-14 -6 -12 -22 -3 -20 C-1 -19 0 -17 0 -15 C0 -17 1 -19 3 -20 C12 -22 14 -6 0 0Z" fill="${a % 180 ? '#3fae5a' : '#5fd47a'}" stroke="#c9961a" stroke-width="2.4"/>`).join('') +
    `<circle cx="20" cy="20" r="2.4" fill="#f2c94c" stroke="${L}" stroke-width="1"/><path d="M20 22 q2 8 6 12" stroke="#c9961a" stroke-width="1.6" fill="none"/>`,
  // 12 Lan hồ điệp: quả nang tím có gân, bụi hạt lấp lánh
  () => `<ellipse cx="20" cy="22" rx="7" ry="12" fill="#c78ae8" ${S}/><path d="M20 10 v24 M16 12 Q14 22 16 32 M24 12 Q26 22 24 32" stroke="#7a4aa8" stroke-width="1.2" fill="none"/>` +
    `<path d="M20 10 l-4 -4 M20 10 l4 -4 M20 10 v-5" stroke="#6f9c42" stroke-width="1.8" stroke-linecap="round"/>` + [[30, 14], [32, 20], [8, 24], [10, 30], [30, 30]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1" fill="#f4e6ff"/>`).join(''),
  // 13 Tùng La Hán: hạt xanh ngồi trên đế quả đỏ tím
  () => `<ellipse cx="20" cy="27" rx="9" ry="7" fill="#a8333a" ${S}/><ellipse cx="17" cy="25" rx="3" ry="2" fill="#fff" opacity=".35"/>` +
    `<ellipse cx="20" cy="14" rx="7" ry="7.5" fill="#7fae6a" ${S}/><ellipse cx="17.5" cy="11.5" rx="2" ry="1.5" fill="#fff" opacity=".5"/><path d="M20 6 v-3" stroke="#5e8a3a" stroke-width="2" stroke-linecap="round"/>`,
  // 14 Quỳnh: nụ quỳnh trắng ngà khép kín, có râu đài hồng
  () => `<path d="M20 4 C30 12 28 26 20 34 C12 26 10 12 20 4Z" fill="#fffaf0" ${S}/><path d="M20 8 C24 16 23 26 20 32 M20 8 C16 16 17 26 20 32" stroke="#e8d8c0" stroke-width="1.2" fill="none"/>` +
    `<path d="M14 30 l-4 4 M26 30 l4 4 M20 34 v3" stroke="#d27c8a" stroke-width="1.8" stroke-linecap="round"/>`,
  // 15 Sâm Ngọc Linh: củ sâm tí hon có tay chân, đội lá và quả đỏ
  () => `<path d="M20 12 C26 12 26 20 25 24 L28 33 M25 24 L22 34 M15 24 L18 34 M15 24 L12 33 M15 24 C14 20 14 12 20 12Z" fill="#e8d2a0" stroke="#4a2c17" stroke-width="1.6" stroke-linejoin="round"/>` +
    `<path d="M16 17 L10 21 M24 17 L30 21" stroke="#c9a86a" stroke-width="2.4" stroke-linecap="round"/><path d="M16 19 h8 M17 22 h6" stroke="${L}" stroke-width=".9" opacity=".4"/>` +
    `<path d="M20 12 v-4" stroke="#4f9a3e" stroke-width="1.8"/><path transform="translate(20 8) rotate(-150)" d="M0 0 Q4 -2 8 0 Q4 2 0 0Z" fill="#4f9a3e"/><path transform="translate(20 8) rotate(-30)" d="M0 0 Q4 -2 8 0 Q4 2 0 0Z" fill="#4f9a3e"/><circle cx="20" cy="5" r="2.4" fill="#e8473f" stroke="${L}" stroke-width="1"/>`,
  // 16 Lan hài đỏ: túi hoa đỏ bóng, cánh vàng phía trên
  () => `<path d="M20 16 C14 8 17 2 20 2 C23 2 26 8 20 16Z" fill="#f6d36a" ${S}/><path d="M20 18 l-10 -3 M20 18 l10 -3" stroke="#a8333a" stroke-width="2.6" stroke-linecap="round"/>` +
    `<ellipse cx="20" cy="25" rx="8.5" ry="9" fill="#d63c3c" ${S}/><ellipse cx="17" cy="22" rx="2.6" ry="3.4" fill="#fff" opacity=".5"/><path d="M14 20 Q20 17 26 20" stroke="#8a1e1e" stroke-width="1.4" fill="none"/>`,
  // 17 Hoa xác thối: củ hoa đỏ sẫm có đốm trắng
  () => `<path d="M8 26 Q14 22 20 24 Q28 26 32 22" stroke="#8a6a44" stroke-width="3" fill="none" stroke-linecap="round"/>` +
    `<circle cx="20" cy="18" r="11" fill="#a8302a" ${S}/>` + [[15, 14], [24, 13], [20, 20], [13, 21], [27, 20], [19, 10]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.7" fill="#fbe6d6"/>`).join('') +
    `<path d="M11 17 Q20 12 29 17" stroke="#5a1e1a" stroke-width="1.2" fill="none" opacity=".6"/>`,
  // 18 Lan ma: hạt trắng trong như sương, đuôi khói mảnh
  () => `<circle cx="20" cy="18" r="13" fill="#e6f6ff" opacity=".55"/><path d="M20 30 C14 34 12 30 10 36 M20 30 C26 34 28 30 30 36" stroke="#cfe9f5" stroke-width="1.6" fill="none"/>` +
    `<ellipse cx="20" cy="18" rx="7" ry="10" fill="#f4fbff" stroke="#9ab8c8" stroke-width="1.6"/><ellipse cx="20" cy="18" rx="3.5" ry="6" fill="#cfe9f5" opacity=".8"/><ellipse cx="17.5" cy="13" rx="1.6" ry="2.4" fill="#fff"/>`,
  // 19 Tuyết liên: tinh thể bông tuyết xanh băng
  () => `<path d="M20 4 L32 11 L32 27 L20 34 L8 27 L8 11Z" fill="#cfefff" stroke="#5f9aa8" stroke-width="1.8" stroke-linejoin="round"/>` +
    [0, 60, 120].map((a) => `<path transform="rotate(${a} 20 19)" d="M20 8 V30 M17 11 L20 14 L23 11 M17 27 L20 24 L23 27" stroke="#fff" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join('') +
    `<circle cx="20" cy="19" r="2.6" fill="#b49be8" stroke="#5f9aa8" stroke-width="1"/>`,
  // 20 Ưu Đàm: viên ngọc vàng có đóa hoa trắng li ti, toả hào quang
  () => Array.from({ length: 12 }, (_, i) => `<path transform="rotate(${i * 30} 20 21)" d="M20 21 L19 3 L21 3Z" fill="#fff2a0" opacity=".7"/>`).join('') +
    `<circle cx="20" cy="22" r="10" fill="#f6c33b" stroke="#a8761a" stroke-width="1.8"/><circle cx="20" cy="22" r="6.5" fill="#ffe27a"/><ellipse cx="16.5" cy="18.5" rx="2.6" ry="1.8" fill="#fff" opacity=".8"/>` +
    `<path d="M20 12 v-4" stroke="#c9bf9e" stroke-width="1.2"/>` + Array.from({ length: 5 }, (_, i) => `<ellipse transform="translate(20 6) rotate(${i * 72}) translate(0 -2.4)" rx="1.5" ry="2.4" fill="#fff" stroke="#c9961a" stroke-width=".7"/>`).join('') + `<circle cx="20" cy="6" r="1.1" fill="#f2c94c"/>`,
];

/** Aura theo nhóm độ hiếm (Q18): quầng mờ sau hạt, nhóm càng cao càng đậm và rộng; Huyền thoại, Thần thoại có nhịp sáng. */
function rarityDeco(tier) {
  const r = rarityOf(tier);
  const g = RARITIES.indexOf(r); // 0 Thường … 4 Thần thoại
  const R = 18 + g * 2.5; // vượt khung 40×40: svg của hạt để overflow visible
  const o = 0.24 + g * 0.06;
  const rings = [1, 0.74, 0.5].map((k) => `<circle cx="20" cy="21" r="${R * k}" fill="${r.aura}" opacity="${o.toFixed(2)}"/>`).join('');
  const back = `<g class="aura${g >= 3 ? ' aura-pulse' : ''}">${rings}</g>`;
  let front = '';
  if (g >= 1) front += star(34, 7, 2.6);
  if (g >= 2) front += star(6, 9, 2);
  if (g >= 4) front += star(6, 31, 3) + star(34, 32, 2.4);
  return [back, front];
}

/** Hạt giống bậc `tier`. @param {number} tier 1–20 */
export function seedSVG(tier) {
  const [back, front] = rarityDeco(tier);
  return svg('0 0 40 40', `${back}${shadow(20, 36, 11, 3)}${SEEDS[tier]()}${front}`).replace('<svg ', '<svg overflow="visible" ');
}
