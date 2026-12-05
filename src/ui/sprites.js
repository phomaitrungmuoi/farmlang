// Bộ hình SVG tự vẽ cho The FarmLang (Agent B). Mỗi hàm trả về chuỗi <svg> để gắn vào DOM.
// Góc nhìn 3/4 từ trên: thấy mặt trên và mặt trước, viền nâu đậm mềm, bóng đổ mềm phía dưới.
// Không dùng gradient/id để nhiều bản sao cùng nằm trong trang mà không đụng nhau.

const L = '#4a2c17'; // viền
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const svg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const shadow = (cx, cy, rx, ry, o = 0.28) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a200e" opacity="${o}"/>`;

/** Màu nhận diện của từng đột biến (chip trong túi đồ, bao phân bón). */
export const MUT_COLOR = {
  giant: '#7fae4a', frost: '#8fd8f2', gold: '#f2c94c', glow: '#c6f25c',
  fire: '#f07a3a', crystal: '#e4f4fb', nebula: '#8e5fd6',
};

// ---------- Cây: 20 bậc, chung một khung (gò đất + thân), khác màu và dáng ----------
// kind = dáng, leaf = lá, flower = màu chính của hoa/quả, center = nhụy/điểm nhấn
const PLANT_LOOK = [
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
export const plantColor = (tier) => PLANT_LOOK[tier].flower;

const stem = (top, c, w = 3, bend = 0) => {
  const d = `M50 88 Q${50 + bend} ${(88 + top) / 2} 50 ${top}`;
  return `<path d="${d}" fill="none" stroke="${L}" stroke-width="${w + 3}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`;
};
const leaf = (x, y, ang, len, w, c) =>
  `<path transform="translate(${x} ${y}) rotate(${ang})" d="M0 0 Q${len / 2} ${-w} ${len} 0 Q${len / 2} ${w} 0 0Z" fill="${c}" ${SW}/>` +
  `<path transform="translate(${x} ${y}) rotate(${ang})" d="M2 0 L${len - 4} 0" stroke="${L}" stroke-width="1" opacity=".35"/>`;
const petals = (cx, cy, n, rx, ry, dist, c, rot = 0) => {
  let s = '';
  for (let i = 0; i < n; i++) {
    s += `<ellipse transform="translate(${cx} ${cy}) rotate(${rot + (360 / n) * i}) translate(0 ${-dist})" rx="${rx}" ry="${ry}" fill="${c}" ${SW}/>`;
  }
  return s;
};
const dot = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${SW}/>`;
const shine = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity=".55"/>`;
const thinStem = (d, c) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;

const HEADS = {
  grass: (p) => [[-14, 34, -10], [-6, 46, -4], [2, 52, 6], [10, 40, 12], [16, 30, 16]]
    .map(([x, h, lean], i) => `<path d="M${46 + x} 88 Q${50 + x + lean * 0.3} ${88 - h * 0.6} ${50 + x + lean} ${88 - h} Q${52 + x + lean * 0.2} ${88 - h * 0.5} ${54 + x} 88Z" fill="${i % 2 ? p.leaf : p.flower}" ${SW}/>`).join(''),
  puff: (p) => stem(40, p.leaf) + leaf(50, 84, -150, 22, 6, p.leaf) + leaf(50, 84, -30, 22, 6, p.leaf) +
    dot(50, 34, 19, p.flower) + Array.from({ length: 12 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 12;
      return `<line x1="50" y1="34" x2="${50 + Math.cos(a) * 16}" y2="${34 + Math.sin(a) * 16}" stroke="#d8cfc0" stroke-width="1.5"/>`;
    }).join('') + dot(50, 34, 4, p.center),
  clover: (p) => stem(56, p.leaf, 2, -4) + stem(40, p.leaf, 2, 8) +
    [[-12, 54], [0, 46], [12, 54]].map(([x, y]) => dot(50 + x, y, 9, p.leaf)).join('') +
    `<path d="M50 52 l0 -5 M44 55 l-4 -2 M56 55 l4 -2" stroke="#fff" stroke-width="1.5" opacity=".6"/>` +
    petals(52, 30, 8, 3, 6, 5, p.flower) + dot(52, 30, 3, p.center),
  coins: (p) => [[-18, 66, -12], [16, 62, 10], [-4, 50, -2], [8, 76, 4], [-24, 80, -16]]
    .map(([x, y, b]) => `<path d="M50 88 Q${50 + b} ${(88 + y) / 2} ${50 + x} ${y}" stroke="${p.center}" stroke-width="2.5" fill="none"/>` +
      dot(50 + x, y - 6, 10, p.leaf) + `<path d="M${50 + x} ${y - 6} l0 -9" stroke="${p.center}" stroke-width="1.5"/>` + shine(46 + x, y - 10, 2.5)).join(''),
  fern: (p) => [-30, 0, 30].map((tx) => {
    const d = `M50 88 Q${50 + tx * 0.6} 50 ${50 + tx} 30`;
    let s = thinStem(d, p.center) + dot(50 + tx, 28, 3.5, p.flower);
    for (let k = 1; k <= 5; k++) {
      const t = k / 6;
      const x = 50 + tx * 0.6 * 2 * t * (1 - t) + tx * t * t;
      const y = 88 - 58 * t - (1 - t) * 0;
      s += leaf(x, y, -160 + tx * 0.6, 13 - k, 4, k % 2 ? p.leaf : p.flower) + leaf(x, y, -20 + tx * 0.6, 13 - k, 4, p.leaf);
    }
    return s;
  }).join(''),
  daisy: (p) => stem(38, p.leaf) + leaf(50, 70, -150, 20, 6, p.leaf) + leaf(50, 62, -30, 18, 5, p.leaf) +
    petals(50, 34, 12, 4, 10, 10, p.flower) + dot(50, 34, 7, p.center) + shine(48, 32, 2),
  sunflower: (p) => stem(30, p.leaf, 4) + leaf(50, 72, -160, 26, 9, p.leaf) + leaf(50, 58, -20, 24, 8, p.leaf) +
    petals(50, 28, 16, 5, 11, 14, p.flower) + dot(50, 28, 12, p.center) +
    [[-4, -4], [4, -3], [0, 3], [-5, 4], [5, 4]].map(([x, y]) => `<circle cx="${50 + x}" cy="${28 + y}" r="1.4" fill="${L}"/>`).join(''),
  cactus: (p) => `<path d="M38 66 h-8 a6 6 0 0 1 -6 -6 v-12 a5 5 0 0 1 10 0 v8 h4" fill="${p.leaf}" ${SW}/>` +
    `<path d="M62 58 h7 a6 6 0 0 0 6 -6 v-10 a5 5 0 0 0 -10 0 v6 h-3" fill="${p.leaf}" ${SW}/>` +
    `<rect x="38" y="36" width="24" height="54" rx="12" fill="${p.leaf}" ${SW}/>` +
    `<path d="M50 40 v46 M44 44 v40 M56 44 v40" stroke="${L}" stroke-width="1" opacity=".3"/>` +
    [[42, 50], [58, 60], [46, 72], [55, 80], [29, 52], [70, 46]].map(([x, y]) => `<path d="M${x - 2} ${y} h4 M${x} ${y - 2} v4" stroke="${p.center}" stroke-width="1.2"/>`).join('') +
    petals(50, 34, 6, 3.5, 6, 5, p.flower) + dot(50, 34, 3, p.center),
  bamboo: (p) => [[-12, 22, 0], [2, 12, 1], [14, 30, 2]].map(([x, top, i]) => {
    let s = `<rect x="${44 + x}" y="${top}" width="9" height="${88 - top}" rx="4" fill="${i === 1 ? p.flower : p.leaf}" ${SW}/>`;
    for (let y = top + 16; y < 84; y += 16) s += `<path d="M${44 + x} ${y} h9" stroke="${L}" stroke-width="2"/>`;
    return s + leaf(52 + x, top + 10, -30 - i * 20, 18, 4, p.center) + leaf(45 + x, top + 22, -150 + i * 10, 16, 4, p.leaf);
  }).join(''),
  lotus: (p) => `<ellipse cx="50" cy="80" rx="34" ry="10" fill="${p.leaf}" ${SW}/><path d="M50 80 L76 77" stroke="${L}" stroke-width="1.5" opacity=".4"/>` +
    stem(56, p.leaf, 3) +
    [-50, -25, 25, 50, 0].map((a) => `<path transform="translate(50 58) rotate(${a})" d="M0 0 C-9 -8 -7 -20 0 -28 C7 -20 9 -8 0 0Z" fill="${a === 0 ? '#fbd0e2' : p.flower}" ${SW}/>`).join('') +
    dot(50, 54, 4, p.center),
  fourleaf: (p) => stem(52, p.center, 2) + [0, 90, 180, 270].map((a) =>
    `<path transform="translate(50 46) rotate(${a + 45})" d="M0 0 C-14 -6 -12 -22 -3 -20 C-1 -19 0 -17 0 -15 C0 -17 1 -19 3 -20 C12 -22 14 -6 0 0Z" fill="${a % 180 ? p.leaf : p.flower}" ${SW}/>`).join('') +
    dot(50, 46, 3, p.center),
  orchid: (p) => leaf(50, 86, -170, 30, 9, p.leaf) + leaf(50, 86, -10, 30, 9, p.leaf) + thinStem('M50 84 Q46 30 76 26', '#6f9c42') +
    [[50, 46, 8], [60, 32, 7], [76, 30, 6]].map(([x, y, r]) => petals(x, y, 5, r * 0.55, r, r * 0.8, p.flower) + dot(x, y, r * 0.35, p.center)).join(''),
  pine: (p) => `<path d="M46 88 C38 72 58 64 50 54 C46 48 52 42 54 38 L58 40 C56 46 52 50 56 56 C62 66 52 74 58 88Z" fill="${p.center}" ${SW}/>` +
    [[50, 34, 24, 10], [28, 54, 16, 8], [72, 60, 16, 8]].map(([x, y, rx, ry]) =>
      `<ellipse cx="${x}" cy="${y + 3}" rx="${rx}" ry="${ry}" fill="#2f5e36" ${SW}/><ellipse cx="${x}" cy="${y}" rx="${rx - 2}" ry="${ry - 2}" fill="${p.leaf}"/><ellipse cx="${x - 4}" cy="${y - 2}" rx="${rx * 0.5}" ry="${ry * 0.4}" fill="${p.flower}"/>`).join(''),
  quynh: (p) => leaf(50, 86, -120, 34, 7, p.leaf) + leaf(50, 86, -60, 34, 7, p.leaf) + thinStem('M50 86 Q62 60 52 40', '#c9a3a3') +
    `<circle cx="52" cy="32" r="22" fill="#fffbe0" opacity=".35"/>` +
    petals(52, 32, 10, 4, 13, 10, p.flower) + petals(52, 32, 8, 3, 8, 6, p.center, 20) + dot(52, 32, 3, '#f2c94c'),
  ginseng: (p) => stem(40, p.leaf) + [-1, 1].map((s) =>
    [-40, -20, 0, 20, 40].map((a) => leaf(50, 44, -90 + s * 45 + a, 18 - Math.abs(a) / 8, 5, p.leaf)).join('')).join('') +
    [[46, 32], [54, 32], [50, 27], [44, 27], [56, 27], [50, 22]].map(([x, y]) => dot(x, y, 3.5, p.flower) + `<circle cx="${x - 1}" cy="${y - 1}" r="1" fill="#fff" opacity=".7"/>`).join(''),
  slipper: (p) => leaf(50, 86, -165, 28, 8, p.leaf) + leaf(50, 86, -15, 28, 8, p.leaf) + stem(34, '#6a7a3a') +
    `<path d="M50 34 C40 22 46 12 50 12 C54 12 60 22 50 34Z" fill="${p.center}" ${SW}/>` +
    leaf(50, 36, -160, 16, 4, '#a8333a') + leaf(50, 36, -20, 16, 4, '#a8333a') +
    `<ellipse cx="50" cy="44" rx="9" ry="11" fill="${p.flower}" ${SW}/>` + shine(47, 40, 2.5),
  rafflesia: (p) => leaf(50, 86, -175, 22, 5, p.leaf) + leaf(50, 86, -5, 22, 5, p.leaf) +
    petals(50, 66, 5, 14, 14, 15, p.flower) +
    Array.from({ length: 10 }, (_, i) => {
      const a = (Math.PI * 2 * i) / 10 + 0.3; const d = i % 2 ? 16 : 22;
      return `<circle cx="${50 + Math.cos(a) * d}" cy="${66 + Math.sin(a) * d * 0.9}" r="2" fill="#fbe6d6"/>`;
    }).join('') + dot(50, 66, 11, p.center) + `<ellipse cx="50" cy="64" rx="7" ry="4" fill="#2a0e0c"/>`,
  ghost: (p) => `<path d="M50 88 Q30 64 52 48 Q66 38 54 30" fill="none" stroke="${p.leaf}" stroke-width="2"/>` +
    `<circle cx="54" cy="30" r="16" fill="#e6f6ff" opacity=".35"/>` +
    leaf(54, 30, -150, 12, 3, p.flower) + leaf(54, 30, -30, 12, 3, p.flower) + leaf(54, 30, -90, 10, 3, p.flower) +
    thinStem('M54 32 C46 38 44 48 40 58 M54 32 C62 38 64 48 68 58', p.flower) +
    `<ellipse cx="54" cy="34" rx="7" ry="5" fill="${p.flower}" ${SW}/>` + dot(54, 30, 2.5, p.center),
  snowlotus: (p) => [-70, -40, 40, 70].map((a) => leaf(50, 84, -90 + a, 22, 6, p.leaf)).join('') +
    [-45, -22, 22, 45, 0].map((a) => `<path transform="translate(50 64) rotate(${a})" d="M0 0 C-11 -8 -9 -26 0 -32 C9 -26 11 -8 0 0Z" fill="${p.flower}" ${SW}/>`).join('') +
    `<path d="M44 46 Q50 38 56 46" fill="none" stroke="#bfe0c8" stroke-width="2"/>` + dot(50, 52, 5, p.center),
  udumbara: (p) => `<circle cx="50" cy="44" r="30" fill="#fff4c0" opacity=".35"/><circle cx="50" cy="44" r="20" fill="#fffbe6" opacity=".45"/>` +
    leaf(50, 86, -160, 22, 5, p.leaf) + leaf(50, 86, -20, 22, 5, p.leaf) +
    [[-22, 26], [-12, 18], [0, 14], [12, 18], [22, 26], [-6, 30], [8, 30]].map(([x, y]) =>
      `<path d="M50 86 Q${50 + x * 0.3} 60 ${50 + x} ${y}" fill="none" stroke="#c9bf9e" stroke-width="1.2"/>` +
      `<ellipse cx="${50 + x}" cy="${y}" rx="2.6" ry="3.6" fill="${p.flower}" stroke="${p.center}" stroke-width="1.2"/>`).join(''),
};

/** Phần thân của cây (không có thẻ <svg>), để ghép vào hình ô đất. */
function plantBody(tier, stage) {
  const p = PLANT_LOOK[tier];
  const mound = `${shadow(50, 90, 26, 6)}<ellipse cx="50" cy="88" rx="18" ry="5" fill="#6b4329" ${SW}/>`;
  let body;
  if (stage === 1) {
    body = stem(72, p.leaf, 2.5) + leaf(50, 74, -160, 12, 5, p.leaf) + leaf(50, 74, -20, 12, 5, p.leaf);
  } else if (stage === 2) {
    body = stem(58, p.leaf, 3) + leaf(50, 76, -165, 16, 6, p.leaf) + leaf(50, 70, -15, 16, 6, p.leaf) +
      leaf(50, 60, -140, 13, 5, p.leaf) + leaf(50, 60, -40, 13, 5, p.leaf) + dot(50, 56, 4, p.flower);
  } else {
    body = HEADS[p.kind](p);
    if (stage === 3) body = `<g transform="translate(14 25) scale(.72)">${body}</g>`;
  }
  return `${mound}<g class="plant">${body}</g>`;
}

/**
 * Cây bậc `tier`. stage 1–3 = đang lớn (mầm, cây non, gần lớn), 4 = chín.
 * @param {number} tier 1–20
 * @param {number} [stage=4]
 */
export const plantSVG = (tier, stage = 4) => svg('0 0 100 100', plantBody(tier, stage));

// ---------- Hạt: Thường (#1–5) là hạt tròn màu đất; Quý (#6–20) là viên ngọc có mặt cắt ----------
const COMMON_SEED = [null, '#b98a4e', '#d9c48a', '#8fae4a', '#6f9c42', '#5c7f3a'];
const star = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.28} ${y - r * 0.28} L${x + r} ${y} L${x + r * 0.28} ${y + r * 0.28} L${x} ${y + r} L${x - r * 0.28} ${y + r * 0.28} L${x - r} ${y} L${x - r * 0.28} ${y - r * 0.28}Z" fill="#fffbe0" stroke="#d9a520" stroke-width=".8"/>`;

/** Hạt giống bậc `tier`. @param {number} tier 1–20 */
export function seedSVG(tier) {
  if (tier <= 5) {
    return svg('0 0 40 40', `${shadow(20, 33, 11, 3.5)}
      <path d="M20 8 C29 8 32 18 30 25 C28 31 12 31 10 25 C8 18 11 8 20 8Z" fill="${COMMON_SEED[tier]}" ${SW}/>
      <path d="M20 11 C18 17 18 23 20 28" stroke="${L}" stroke-width="1.2" fill="none" opacity=".4"/>
      <ellipse cx="15.5" cy="15" rx="2.5" ry="4" fill="#fff" opacity=".45"/>
      ${tier > 2 ? `<circle cx="25" cy="21" r="1.4" fill="${L}" opacity=".35"/>` : ''}`);
  }
  const p = PLANT_LOOK[tier];
  const gem = 'M20 5 L30 14 L27 29 L20 33 L13 29 L10 14Z';
  const halo = tier >= 15 ? `<circle cx="20" cy="19" r="18" fill="#fff6c0" opacity=".5"/><circle cx="20" cy="19" r="14" fill="#fff" opacity=".35"/>` : '';
  return svg('0 0 40 40', `${shadow(20, 34, 10, 3.2)}${halo}
    <path d="${gem}" fill="${p.flower}" stroke="${tier >= 9 ? '#7a4d00' : L}" stroke-width="2.5" stroke-linejoin="round"/>
    ${tier >= 9 ? `<path d="${gem}" fill="none" stroke="#f2c94c" stroke-width="1.2" stroke-linejoin="round"/>` : ''}
    <path d="M10 14 L20 18 L30 14 M20 18 L20 33" fill="none" stroke="${L}" stroke-width="1" opacity=".35"/>
    <path d="M20 6.5 L28 14 L20 17 L12 14Z" fill="#fff" opacity=".45"/>
    <path d="M13 28 L20 31.5 L20 19 Z" fill="#000" opacity=".12"/>
    ${tier >= 12 ? `<circle cx="20" cy="23" r="3" fill="${p.center}" stroke="${L}" stroke-width="1"/>` : ''}
    ${tier >= 15 ? star(32, 7, 5) + star(8, 26, 3.5) : ''}${tier === 20 ? star(31, 31, 3.5) : ''}`);
}

// ---------- Ô đất: khóa, trống, đang lớn (3 giai đoạn), chín ----------
/** @param {{ state: 'locked'|'empty'|'growing'|'ripe', tier?: number, stage?: number }} o */
export function plotSVG({ state, tier, stage }) {
  const locked = state === 'locked';
  let inner;
  if (locked) {
    inner = [[22, 30], [74, 26], [30, 54], [70, 56], [50, 20]].map(([x, y]) =>
      `<path d="M${x - 5} ${y} q2 -7 4 -1 q1 -8 3 0 q2 -6 3 1" fill="#6f9c42" ${SW}/>`).join('') +
      `<g transform="translate(50 36)"><path d="M-7 -2 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="${L}" stroke-width="5"/>
       <path d="M-7 -2 v-6 a7 7 0 0 1 14 0 v6" fill="none" stroke="#c9ccd6" stroke-width="2.5"/>
       <rect x="-11" y="-3" width="22" height="17" rx="4" fill="#f2c94c" ${SW}/><circle cx="0" cy="4" r="2.4" fill="${L}"/><path d="M0 5 v5" stroke="${L}" stroke-width="2"/></g>`;
  } else {
    inner = [22, 34, 46, 58].map((y) => `<path d="M16 ${y} Q50 ${y + 3} 84 ${y}" stroke="#6b4329" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M16 ${y + 2} Q50 ${y + 5} 84 ${y + 2}" stroke="#a8703f" stroke-width="1.5" fill="none" opacity=".6"/>`).join('');
  }
  let crop = '';
  if (state === 'growing' || state === 'ripe') {
    crop = `<g transform="translate(17 -12) scale(.66)">${plantBody(tier, state === 'ripe' ? 4 : stage)}</g>`;
    if (state === 'ripe') {
      crop += [[20, 14, 4], [82, 22, 3], [76, 6, 2.5]].map(([x, y, r]) =>
        `<path d="M${x} ${y - r * 2} Q${x} ${y} ${x + r * 2} ${y} Q${x} ${y} ${x} ${y + r * 2} Q${x} ${y} ${x - r * 2} ${y} Q${x} ${y} ${x} ${y - r * 2}Z" fill="#fff6b0" stroke="#d9a520" stroke-width="1"/>`).join('');
    }
  }
  return svg('0 0 100 90', `${shadow(50, 84, 48, 7)}
    <rect x="4" y="12" width="92" height="70" rx="11" fill="#7a4d2b" ${SW}/>
    <path d="M8 74 h84" stroke="${L}" stroke-width="1" opacity=".35"/>
    <path d="M30 70 v10 M70 70 v10" stroke="${L}" stroke-width="1.5" opacity=".4"/>
    <rect x="4" y="4" width="92" height="66" rx="11" fill="#b07a43" ${SW}/>
    <rect x="11" y="10" width="78" height="54" rx="7" fill="${locked ? '#7a6250' : '#8a5a3b'}" ${SW}/>
    <path d="M14 13 h72" stroke="#3a200e" stroke-width="3" opacity=".25"/>
    <path d="M10 7 h20" stroke="#fff" stroke-width="2" opacity=".3" stroke-linecap="round"/>
    ${inner}${crop}`);
}

// ---------- Cây đại thụ ----------
export function treeSVG() {
  const blob = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${SW}/>`;
  const fruit = (x, y) => `<circle cx="${x}" cy="${y}" r="6" fill="#f2c94c" ${SW}/><circle cx="${x - 2}" cy="${y - 2}" r="2" fill="#fff" opacity=".7"/>`;
  return svg('0 0 220 230', `${shadow(110, 218, 92, 12, 0.35)}
    <path d="M70 220 C82 206 88 190 88 160 L132 160 C132 190 138 206 152 220 C136 216 124 218 110 214 C96 218 84 216 70 220Z" fill="#7a4d2b" ${SW}/>
    <path d="M100 168 C98 186 96 200 92 212 M120 170 C122 190 126 202 132 214" stroke="${L}" stroke-width="2" fill="none" opacity=".4"/>
    <ellipse cx="110" cy="194" rx="9" ry="11" fill="#3a200e" ${SW}/>
    ${blob(60, 112, 46, '#4f7a32')}${blob(160, 110, 48, '#4f7a32')}${blob(110, 128, 54, '#4f7a32')}
    ${blob(78, 74, 48, '#5e8a3a')}${blob(146, 70, 50, '#5e8a3a')}${blob(112, 44, 44, '#6f9c42')}
    <circle cx="96" cy="30" r="20" fill="#9cc85a" opacity=".55"/><circle cx="140" cy="52" r="16" fill="#9cc85a" opacity=".45"/>
    <circle cx="62" cy="68" r="14" fill="#9cc85a" opacity=".4"/>
    <path d="M40 130 q20 12 40 4 M128 140 q22 8 44 -6" stroke="${L}" stroke-width="2" fill="none" opacity=".35"/>
    ${fruit(70, 100)}${fruit(150, 92)}${fruit(112, 120)}${fruit(178, 126)}${fruit(46, 128)}
    <circle cx="128" cy="30" r="5" fill="#e7a3d8" ${SW}/><circle cx="58" cy="44" r="4" fill="#e7a3d8" ${SW}/>`);
}

// ---------- Quầy cửa hàng (gỗ, mái hiên sọc) ----------
const STALL_LOOK = {
  sell: ['#c46a4a', `<rect x="32" y="62" width="32" height="16" rx="3" fill="#b07a43" ${SW}/>${dot(41, 60, 6, '#f2c94c')}${dot(54, 59, 6, '#e8473f')}${dot(48, 52, 5, '#7fae4a')}<rect x="82" y="60" width="34" height="18" rx="3" fill="#b07a43" ${SW}/>${dot(91, 58, 5, '#f49ac1')}${dot(102, 57, 5, '#fff8ec')}${dot(110, 59, 4, '#f6c33b')}`],
  upgrade: ['#3fb7a8', `${thinStem('M60 78 v-18', '#7a4d2b')}${dot(60, 50, 13, '#6f9c42')}${dot(55, 46, 5, '#9cc85a')}${thinStem('M92 76 v-18 l-7 7 M92 58 l7 7', '#f2c94c')}`],
  cat: ['#8e5fd6', `<path d="M58 56 l4 -9 l5 9 M80 56 l5 -9 l4 9" fill="#f2a65a" ${SW}/><rect x="50" y="56" width="46" height="24" rx="3" fill="#d9b98a" ${SW}/><path d="M50 62 h46 M73 56 v24" stroke="${L}" stroke-width="1.5" opacity=".5"/><circle cx="64" cy="70" r="2" fill="${L}"/><circle cx="82" cy="70" r="2" fill="${L}"/>`],
  clothes: ['#e6a23c', `<path d="M36 56 h40" stroke="${L}" stroke-width="2"/><path d="M48 58 l-8 6 l4 5 l4 -3 v13 h16 v-13 l4 3 l4 -5 l-8 -6 q-8 5 -16 0z" fill="#8fd8f2" ${SW}/><path d="M86 72 q0 -14 12 -14 q12 0 12 14" fill="#e8c46a" ${SW}/><ellipse cx="98" cy="72" rx="18" ry="5" fill="#e8c46a" ${SW}/><path d="M87 68 h22" stroke="#c46a4a" stroke-width="2.5"/>`],
};

/** @param {'sell'|'upgrade'|'cat'|'clothes'} kind */
export function stallSVG(kind) {
  const [awning, goods] = STALL_LOOK[kind];
  let stripes = '';
  for (let i = 0; i < 7; i++) {
    const x = 10 + i * 18.6;
    stripes += `<path d="M${x} 22 h18.6 v12 a9.3 7 0 0 1 -18.6 0Z" fill="${i % 2 ? '#fbefd5' : awning}" ${SW}/>`;
  }
  return svg('0 0 150 125', `${shadow(75, 118, 66, 6)}
    <rect x="16" y="30" width="7" height="60" rx="2" fill="#7a4d2b" ${SW}/><rect x="127" y="30" width="7" height="60" rx="2" fill="#7a4d2b" ${SW}/>
    <rect x="6" y="10" width="138" height="16" rx="6" fill="${awning}" ${SW}/>
    <path d="M12 14 h126" stroke="#fff" stroke-width="2" opacity=".35"/>${stripes}${goods}
    <rect x="10" y="78" width="130" height="14" rx="4" fill="#c99057" ${SW}/>
    <rect x="12" y="90" width="126" height="26" rx="4" fill="#7a4d2b" ${SW}/>
    <rect x="28" y="94" width="94" height="18" rx="5" fill="#5c3a20" ${SW}/>`);
}

// ---------- Thùng ủ phân, nhà kho, khung cảnh vườn ----------
export function compostSVG() {
  return svg('0 0 100 90', `${shadow(50, 84, 42, 6)}
    <path d="M14 30 L86 30 L82 80 L18 80Z" fill="#7a4d2b" ${SW}/>
    ${[44, 58, 70].map((y) => `<path d="M16 ${y} h68" stroke="${L}" stroke-width="2"/>`).join('')}
    <path d="M34 32 v46 M66 32 v46" stroke="${L}" stroke-width="1.5" opacity=".4"/>
    <ellipse cx="50" cy="30" rx="36" ry="9" fill="#5a3a22" ${SW}/>
    <ellipse cx="50" cy="31" rx="30" ry="6" fill="#3e2615"/>
    <circle cx="40" cy="30" r="2" fill="#a8703f"/><circle cx="62" cy="31" r="1.6" fill="#7fae4a"/>
    <path d="M52 30 q0 -9 6 -12 q-1 7 -6 12 q-1 -6 -6 -8 q3 5 6 8" fill="#7fae4a" ${SW}/>
    <path d="M12 26 L52 8 L60 20 L20 34Z" fill="#b07a43" ${SW}/>
    <path d="M18 28 L54 12" stroke="#fff" stroke-width="2" opacity=".3"/>`);
}

export function shedSVG() {
  return svg('0 0 72 160', `${shadow(40, 152, 34, 6)}
    <rect x="8" y="40" width="58" height="110" rx="4" fill="#b07a43" ${SW}/>
    ${[56, 72, 88, 104, 120, 136].map((y) => `<path d="M10 ${y} h54" stroke="${L}" stroke-width="1.2" opacity=".35"/>`).join('')}
    <path d="M2 46 L37 8 L72 46Z" fill="#c46a4a" ${SW}/>
    <path d="M12 40 L37 14 L62 40" fill="none" stroke="#fff" stroke-width="2" opacity=".25"/>
    <rect x="20" y="84" width="36" height="62" rx="3" fill="#7a4d2b" ${SW}/>
    <path d="M20 84 L56 146 M56 84 L20 146" stroke="${L}" stroke-width="2.5"/>
    <circle cx="51" cy="116" r="2.5" fill="#f2c94c" ${SW}/>
    <rect x="26" y="52" width="24" height="20" rx="3" fill="#ffe7a8" ${SW}/><path d="M38 52 v20 M26 62 h24" stroke="${L}" stroke-width="2"/>`);
}

/** Nền trang trí của vườn: hàng rào, lối lát gạch, hoa dại, gốc cây, đống rơm. */
export function gardenSVG() {
  const flower = (x, y, c) => petals(x, y, 5, 2.4, 3.6, 3.4, c) + `<circle cx="${x}" cy="${y}" r="2" fill="#f2c94c"/>`;
  let fence = '';
  for (let x = 8; x < 300; x += 22) fence += `<rect x="${x}" y="6" width="8" height="22" rx="3" fill="#b07a43" ${SW}/>`;
  let bricks = '';
  for (let i = 0; i < 9; i++) bricks += `<rect x="${136 + (i % 2) * 8}" y="${60 + i * 38}" width="26" height="14" rx="4" fill="#c46a4a" ${SW}/>`;
  return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0" y="14" width="300" height="6" fill="#7a4d2b" ${SW}/>${fence}${bricks}
    ${flower(30, 360, '#f49ac1')}${flower(46, 372, '#fff8ec')}${flower(262, 350, '#c78ae8')}${flower(276, 366, '#f2c94c')}${flower(250, 44, '#fff8ec')}
    <g transform="translate(250 300)"><ellipse cx="0" cy="12" rx="18" ry="5" fill="#3a200e" opacity=".3"/><rect x="-14" y="-6" width="28" height="18" rx="4" fill="#7a4d2b" ${SW}/><ellipse cx="0" cy="-6" rx="14" ry="6" fill="#d9b98a" ${SW}/><ellipse cx="0" cy="-6" rx="7" ry="3" fill="none" stroke="#a8703f" stroke-width="1.5"/></g>
    <g transform="translate(62 54)"><ellipse cx="0" cy="14" rx="22" ry="6" fill="#3a200e" opacity=".3"/><path d="M-20 12 C-20 -10 20 -10 20 12Z" fill="#e8c46a" ${SW}/><path d="M-14 4 q14 -6 28 0 M-10 -2 q10 -4 20 0" stroke="#b08a3a" stroke-width="1.5" fill="none"/></g>
  </svg>`;
}

// ---------- Món trong túi đồ và biểu tượng nhỏ ----------
/** Hình của một món trong túi/kho. @param {{ kind: string, tier: number|null, mutations: string[] }} item */
export function itemSVG(item) {
  if (item.kind === 'seed') return seedSVG(item.tier);
  if (item.kind === 'plant') return plantSVG(item.tier, 4);
  if (item.kind === 'withered') return plantSVG(item.tier, 4).replace('<g class="plant">', '<g class="plant" style="filter:grayscale(.85) sepia(.5) brightness(.8)">');
  if (item.kind === 'fertilizer') {
    const c = MUT_COLOR[item.mutations[0]] ?? '#d9b98a';
    return svg('0 0 40 40', `${shadow(20, 35, 12, 3)}<path d="M10 12 Q8 34 12 35 L28 35 Q32 34 30 12Z" fill="#d9b98a" ${SW}/>
      <path d="M10 12 Q20 6 30 12 L28 8 Q20 4 12 8Z" fill="#c9a26a" ${SW}/><path d="M14 10 l12 0" stroke="${L}" stroke-width="2"/>
      <circle cx="20" cy="23" r="6.5" fill="${c}" ${SW}/><path d="M20 19 v8 M16 23 h8" stroke="${L}" stroke-width="1.5" opacity=".5"/>`);
  }
  // produce: giỏ đan với ba quả màu của cây
  const c = plantColor(item.tier);
  return svg('0 0 40 40', `${shadow(20, 35, 13, 3)}${dot(14, 19, 5.5, c)}${dot(26, 19, 5.5, c)}${dot(20, 15, 5.5, c)}${shine(18, 13, 1.6)}
    <path d="M7 20 h26 l-3 14 h-20Z" fill="#c99057" ${SW}/><path d="M9 25 h22 M10 29 h20 M15 20 l-1 14 M20 20 v14 M25 20 l1 14" stroke="${L}" stroke-width="1" opacity=".4"/>`);
}

export const ICON = {
  coin: svg('0 0 24 24', `<circle cx="12" cy="13" r="9" fill="#c99a1e" ${SW}/><circle cx="12" cy="11" r="9" fill="#f2c94c" ${SW}/><path d="M12 6 v10 M14.5 8 h-3.5 a2 2 0 0 0 0 4 h2 a2 2 0 0 1 0 4 h-3.5" fill="none" stroke="#7a4d00" stroke-width="1.6"/>`),
  sun: svg('0 0 24 24', `${petals(12, 12, 8, 1.6, 3, 8, '#f2c94c')}<circle cx="12" cy="12" r="5.5" fill="#f6d36a" ${SW}/>`),
  moon: svg('0 0 24 24', `<path d="M15 3 a9 9 0 1 0 6 13 a7 7 0 1 1 -6 -13Z" fill="#f6e7a6" ${SW}/>`),
  cloud: svg('0 0 24 24', `<path d="M6 18 a4 4 0 0 1 0 -8 a6 6 0 0 1 11 -1 a4.5 4.5 0 0 1 1 9Z" fill="#e8f2f8" ${SW}/>`),
  bag: svg('0 0 24 24', `<path d="M5 9 h14 l-1 11 h-12Z" fill="#c99057" ${SW}/><path d="M8 9 a4 4 0 0 1 8 0" fill="none" ${SW}/>`),
};
