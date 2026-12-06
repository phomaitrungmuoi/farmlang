// Bộ hình SVG tự vẽ cho The FarmLang (Agent B). Mỗi hàm trả về chuỗi <svg> để gắn vào DOM.
// Góc nhìn 3/4 từ trên: thấy mặt trên và mặt trước, viền nâu đậm mềm, bóng đổ mềm phía dưới.
// Không dùng gradient/id để nhiều bản sao cùng nằm trong trang mà không đụng nhau.
import { plantBody, plantSVG, seedSVG, plantColor } from './flora.js';

const L = '#4a2c17'; // viền
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const svg = (vb, body) => `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${body}</svg>`;
const shadow = (cx, cy, rx, ry, o = 0.28) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="#3a200e" opacity="${o}"/>`;

/** Màu nhận diện của từng đột biến (chip trong túi đồ, bao phân bón). */
export const MUT_COLOR = {
  giant: '#7fae4a', frost: '#8fd8f2', gold: '#f2c94c', glow: '#c6f25c',
  fire: '#f07a3a', crystal: '#e4f4fb', nebula: '#8e5fd6',
};

export { plantSVG, seedSVG, plantColor };

const dot = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${SW}/>`;
const shine = (cx, cy, r) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="#fff" opacity=".55"/>`;
const petals = (cx, cy, n, rx, ry, dist, c) => Array.from({ length: n }, (_, i) =>
  `<ellipse transform="translate(${cx} ${cy}) rotate(${(360 / n) * i}) translate(0 ${-dist})" rx="${rx}" ry="${ry}" fill="${c}" ${SW}/>`).join('');
const thinStem = (d, c) => `<path d="${d}" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;

// ---------- Ô đất: khóa, trống, đang lớn (3 giai đoạn), chín ----------
/** @param {{ state: 'locked'|'empty'|'growing'|'ripe', tier?: number, stage?: number }} o  stage 1–3 khi đang lớn */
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
    // luống đất gợn không đều và cục đất (B-14)
    inner = [[22, 2, -1], [34, -1, 2], [46, 3, 0], [58, 0, -2]].map(([y, a, b]) => `<path d="M16 ${y + a} Q33 ${y + 4} 50 ${y + b} T84 ${y - a}" stroke="#6b4329" stroke-width="3" fill="none" stroke-linecap="round"/>` +
      `<path d="M16 ${y + a + 2} Q33 ${y + 6} 50 ${y + b + 2} T84 ${y - a + 2}" stroke="#a8703f" stroke-width="1.5" fill="none" opacity=".6"/>`).join('') +
      [[24, 28, 2.4], [62, 30, 1.8], [40, 40, 2], [76, 41, 2.6], [28, 52, 1.7], [56, 53, 2.2], [70, 62, 1.8], [20, 63, 2]].map(([x, y, r]) =>
        `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.7}" fill="${r > 2 ? '#a8703f' : '#5a3620'}"/>`).join('');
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
    <path d="M36 7 q14 -1.5 26 0 t26 .5 M6 40 q-1 10 0 20 M94 22 q1 9 0 18" stroke="#7a4d2b" stroke-width="1" fill="none" opacity=".55"/>
    <ellipse cx="80" cy="7" rx="2.6" ry="1.4" fill="none" stroke="#7a4d2b" stroke-width="1"/><ellipse cx="7.5" cy="30" rx="1.2" ry="2.4" fill="none" stroke="#7a4d2b" stroke-width="1"/>
    ${inner}${crop}`);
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
