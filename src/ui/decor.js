// Cảnh và đồ trang trí tự vẽ (Agent B): nền cỏ, cây đại thụ, nhà kho, thùng ủ phân, vườn, đồ lặt vặt.
// Trang trí tĩnh gom vào vài lớp SVG lớn. Animation chỉ dùng transform/opacity (xem styles/main.css).

import { RARITIES } from '../data/rarity.js';

const L = '#4a2c17';
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const g = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const sh = (rx, ry = rx * 0.28, o = 0.3) => `<ellipse cx="${rx * 0.18}" cy="${ry * 0.25}" rx="${rx}" ry="${ry}" fill="#3a200e" opacity="${o}"/>`;
const circ = (cx, cy, r, c) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${c}" ${SW}/>`;

/** Số ngẫu nhiên có hạt giống để cảnh lần nào cũng giống nhau. */
export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------- Đồ lặt vặt (gốc toạ độ ở chân vật) ----------
export const tuft = (c = '#4f7a32') => `<path d="M-9 0 q2 -12 5 -2 q1 -15 4 -1 q2 -13 4 0 q3 -10 5 1Z" fill="${c}" ${SW}/>`;
export const flowers = (cols) => cols.map((c, i) => {
  const x = (i - (cols.length - 1) / 2) * 7; const y = -6 - (i % 2) * 5;
  return `<path d="M${x} 0 V${y}" stroke="#3f6a2c" stroke-width="1.6"/><circle cx="${x}" cy="${y}" r="3.4" fill="${c}" stroke="${L}" stroke-width="1.2"/><circle cx="${x}" cy="${y}" r="1.2" fill="#f2c94c"/>`;
}).join('');
export const pebble = (r = 5) => `<ellipse cx="0" cy="${-r * 0.4}" rx="${r}" ry="${r * 0.7}" fill="#a39b8c" ${SW}/><ellipse cx="${-r * 0.3}" cy="${-r * 0.65}" rx="${r * 0.4}" ry="${r * 0.22}" fill="#fff" opacity=".4"/>`;
export const mushroom = () => `${sh(7)}<rect x="-2.5" y="-9" width="5" height="9" rx="2" fill="#f4e6cf" ${SW}/><path d="M-9 -8 q9 -12 18 0Z" fill="#d6463a" ${SW}/><circle cx="-3" cy="-12" r="1.4" fill="#fff"/><circle cx="3" cy="-11" r="1.2" fill="#fff"/>`;
export const hay = () => `${sh(26)}<path d="M-24 0 C-26 -26 26 -26 24 0Z" fill="#e8c46a" ${SW}/><path d="M-17 -10 q17 -8 34 0 M-12 -18 q12 -5 24 0" stroke="#b08a3a" stroke-width="1.6" fill="none"/><path d="M-6 0 l-3 -6 M10 0 l2 -5 M2 -22 l1 -5" stroke="#b08a3a" stroke-width="1.4"/>`;
export const crate = () => `${sh(20)}<rect x="-18" y="-26" width="36" height="26" rx="3" fill="#a8703f" ${SW}/><rect x="-18" y="-34" width="36" height="10" rx="3" fill="#c99057" ${SW}/><path d="M-18 -26 L18 0 M18 -26 L-18 0" stroke="${L}" stroke-width="1.6" opacity=".55"/><path d="M-12 -31 h24" stroke="#fff" stroke-width="1.5" opacity=".3"/>`;
export const sack = (c = '#7fae4a') => `${sh(16)}<path d="M-14 0 C-18 -18 -12 -26 -6 -28 L6 -28 C12 -26 18 -18 14 0Z" fill="#d9b98a" ${SW}/><path d="M-7 -28 q7 -6 14 0" fill="#c9a26a" ${SW}/><path d="M-8 -26 h16" stroke="${L}" stroke-width="2"/><circle cx="0" cy="-13" r="5" fill="${c}" stroke="${L}" stroke-width="1.4"/><circle cx="18" cy="-1" r="1.6" fill="#b98a4e"/><circle cx="22" cy="0" r="1.4" fill="#d9c48a"/>`;
export const can = () => `${sh(16)}<path d="M-10 0 L-12 -18 L8 -18 L6 0Z" fill="#5f9aa8" ${SW}/><path d="M-12 -18 q10 -5 20 0" fill="#7fb6c2" ${SW}/><path d="M6 -10 L18 -20 l3 1" fill="none" stroke="${L}" stroke-width="4" stroke-linecap="round"/><path d="M6 -10 L18 -20 l3 1" fill="none" stroke="#5f9aa8" stroke-width="2" stroke-linecap="round"/><path d="M-8 -22 q-2 -8 8 -8 q8 0 6 8" fill="none" stroke="${L}" stroke-width="2"/>`;
export const pot = (c = '#f49ac1') => `${sh(13)}<path d="M-11 -14 L-8 0 L8 0 L11 -14Z" fill="#c46a4a" ${SW}/><rect x="-13" y="-18" width="26" height="6" rx="2" fill="#d27c5a" ${SW}/>` +
  `${circ(-6, -24, 6, '#5e8a3a')}${circ(6, -25, 6, '#6f9c42')}${circ(0, -30, 6, '#5e8a3a')}` +
  [[-6, -27], [5, -29], [0, -34], [8, -22]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke="${L}" stroke-width="1"/>`).join('');
export const lantern = () => `${sh(12)}<rect x="-3" y="-62" width="6" height="62" rx="2" fill="#7a4d2b" ${SW}/><path d="M0 -60 h14 v6" fill="none" stroke="${L}" stroke-width="3"/>` +
  `<circle class="lamp-glow" cx="14" cy="-44" r="16" fill="#ffd27a" opacity=".35"/><rect x="8" y="-54" width="12" height="16" rx="3" fill="#ffe08a" ${SW}/><path d="M7 -54 h14 M7 -38 h14" stroke="${L}" stroke-width="2.5"/>`;
export const stump = () => `${sh(18)}<path d="M-14 0 L-13 -16 L13 -16 L14 0Z" fill="#7a4d2b" ${SW}/><ellipse cx="0" cy="-16" rx="13" ry="5" fill="#d9b98a" ${SW}/><ellipse cx="0" cy="-16" rx="7" ry="2.6" fill="none" stroke="#a8703f" stroke-width="1.4"/><path d="M-14 0 q-6 2 -8 4 M14 0 q6 1 8 4" stroke="${L}" stroke-width="2.5" fill="none"/>`;
export const bush = (berry = '#e8473f') => `${sh(30, 8)}${circ(-16, -12, 14, '#3f6a2c')}${circ(16, -12, 14, '#3f6a2c')}${circ(-6, -22, 16, '#4f7a32')}${circ(10, -24, 14, '#5e8a3a')}` +
  `<circle cx="-10" cy="-28" r="6" fill="#9cc85a" opacity=".45"/><circle cx="8" cy="-30" r="5" fill="#c9d86a" opacity=".45"/>` +
  [[-14, -14], [4, -18], [18, -10], [-2, -28]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${berry}" stroke="${L}" stroke-width="1"/>`).join('');
export const smallTree = () => `${sh(36, 9)}<path d="M-6 0 C-4 -20 -7 -34 -4 -50 L5 -50 C7 -34 4 -20 7 0Z" fill="#7a4d2b" ${SW}/>` +
  `${circ(-20, -58, 20, '#3f6a2c')}${circ(20, -60, 20, '#3f6a2c')}${circ(0, -76, 24, '#4f7a32')}${circ(-12, -62, 16, '#5e8a3a')}${circ(12, -66, 16, '#5e8a3a')}` +
  `<circle cx="-6" cy="-88" r="10" fill="#c9d86a" opacity=".5"/><circle cx="14" cy="-80" r="6" fill="#e8d36a" opacity=".45"/>`;
export const scarecrow = () => `${sh(24)}<rect x="-3" y="-78" width="6" height="78" fill="#7a4d2b" ${SW}/><rect x="-30" y="-58" width="60" height="6" rx="2" fill="#7a4d2b" ${SW}/>` +
  `<path d="M-22 -60 L22 -60 L16 -26 L-16 -26Z" fill="#c46a4a" ${SW}/><path d="M-16 -50 h32 M-14 -40 h28" stroke="#8e3a2a" stroke-width="2"/>` +
  `<path d="M-30 -56 l-6 4 l4 2 M30 -56 l6 4 l-4 2" stroke="#e8c46a" stroke-width="2.5" fill="none"/>` +
  `${circ(0, -70, 10, '#e8d2a0')}<circle cx="-3.5" cy="-71" r="1.6" fill="${L}"/><circle cx="3.5" cy="-71" r="1.6" fill="${L}"/><path d="M-4 -66 q4 3 8 0" stroke="${L}" stroke-width="1.5" fill="none"/>` +
  `<ellipse cx="0" cy="-78" rx="18" ry="5" fill="#e8c46a" ${SW}/><path d="M-9 -79 q9 -16 18 0" fill="#e8c46a" ${SW}/><path d="M-9 -80 h18" stroke="#c46a4a" stroke-width="2.5"/>`;
export const barrel = () => `${sh(16)}<path d="M-13 0 C-17 -14 -17 -22 -13 -34 L13 -34 C17 -22 17 -14 13 0Z" fill="#a8703f" ${SW}/><path d="M-15 -10 h30 M-15 -25 h30" stroke="#5c5c66" stroke-width="3"/><ellipse cx="0" cy="-34" rx="13" ry="4" fill="#7a4d2b" ${SW}/>`;

// ---------- Cây đại thụ: điểm nhấn của map ----------
// Các cụm lá vẽ từ sau ra trước: tối → sáng. [màu, [[cx, cy, r], ...]]
const CANOPY = [
  ['#355d26', [[58, 156, 44], [244, 152, 46], [108, 104, 50], [196, 100, 50], [150, 160, 56]]],
  ['#46702c', [[34, 124, 38], [268, 120, 36], [82, 74, 44], [224, 70, 44], [150, 54, 52]]],
  ['#5a8836', [[100, 134, 44], [204, 132, 44], [128, 84, 40], [178, 84, 40], [58, 110, 28], [248, 106, 28]]],
  ['#6f9c42', [[150, 104, 36], [112, 46, 30], [190, 42, 32], [76, 92, 24], [226, 88, 24]]],
];

export function treeSVG() {
  let canopy = '';
  let clips = '';
  let k = 0;
  CANOPY.forEach(([c, blobs], layer) => {
    for (const [x, y, r] of blobs) {
      const id = `tc${k++}`;
      clips += `<clipPath id="${id}"><circle cx="${x}" cy="${y}" r="${r}"/></clipPath>`;
      const sun = y < 90 ? `<circle cx="${x - r * 0.35}" cy="${y - r * 0.5}" r="${r * 0.62}" fill="#e8d36a" opacity="${0.35 + layer * 0.08}"/>` : '';
      canopy += `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="${L}" stroke-width="2.5"/>` +
        `<g clip-path="url(#${id})"><circle cx="${x + r * 0.2}" cy="${y + r * 0.75}" r="${r * 0.8}" fill="#1f3a16" opacity=".35"/>` +
        `<circle cx="${x - r * 0.25}" cy="${y - r * 0.3}" r="${r * 0.55}" fill="#9cc85a" opacity=".28"/>${sun}</g>` +
        [[-0.4, -0.1], [0.2, 0.25], [0.35, -0.35]].map(([dx, dy]) => `<path d="M${x + dx * r - 4} ${y + dy * r} q4 4 8 0" stroke="#22401a" stroke-width="1.5" fill="none" opacity=".45"/>`).join('');
    }
  });
  // hạt treo mang aura của 5 nhóm độ hiếm (Q18), từ Thường đến Thần thoại
  const hanging = [[74, 182, '#f2c94c', 0], [128, 196, '#f49ac1', 1], [206, 190, '#8fd8f2', 2], [246, 172, '#c78ae8', 3], [100, 160, '#f6c33b', 4], [176, 176, '#f2c94c', 1]]
    .map(([x, y, c, g], i) => `<path d="M${x} ${y - 16} V${y - 6}" stroke="${L}" stroke-width="1.5"/>` +
      `<circle class="hang-glow" style="animation-delay:${i * 0.5}s" cx="${x}" cy="${y}" r="${10 + g}" fill="${RARITIES[g].aura}" opacity=".6"/>` +
      `<path d="M${x} ${y - 7} L${x + 5} ${y} L${x} ${y + 7} L${x - 5} ${y}Z" fill="${c}" stroke="${L}" stroke-width="1.5"/><path d="M${x} ${y - 5} L${x + 3} ${y} L${x} ${y}Z" fill="#fff" opacity=".6"/>`).join('');
  const branch = 'M126 196 C108 176 88 166 62 158 M176 192 C196 174 218 164 242 156 M150 184 C150 160 150 140 152 116';
  return `<svg viewBox="0 0 300 340" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>${clips}
      <radialGradient id="t-hollow" cx="50%" cy="55%" r="60%"><stop offset="0" stop-color="#fff2b8"/><stop offset=".45" stop-color="#f6b44a"/><stop offset="1" stop-color="#5a2e10"/></radialGradient>
    </defs>
    <ellipse cx="150" cy="328" rx="148" ry="17" fill="#2a1608" opacity=".38"/>
    <path d="M116 300 C98 312 76 318 40 322 C62 330 98 326 124 314Z M182 300 C204 312 230 318 270 320 C248 330 208 326 178 314Z M146 312 C138 322 126 330 104 336 C128 338 146 330 156 318Z" fill="#6b4224" ${SW}/>
    <path d="M60 320 C84 318 100 312 112 306 M244 318 C220 316 202 310 190 304" stroke="#a8703f" stroke-width="2" fill="none" opacity=".5"/>
    <path d="M110 320 C122 290 116 262 124 236 C130 214 122 196 116 176 L184 176 C178 198 172 216 178 238 C186 264 180 292 192 320 C170 330 132 330 110 320Z" fill="#7a4d2b" ${SW}/>
    <path d="M122 306 C130 276 124 250 132 226 C136 210 130 196 128 182" stroke="#c9905a" stroke-width="6" fill="none" opacity=".35" stroke-linecap="round"/>
    <path d="M134 312 C140 280 130 256 142 226 C148 206 140 192 138 180 M164 314 C158 284 170 256 162 228 C158 208 166 194 168 180 M180 300 C174 280 180 262 172 246 M118 290 C124 276 120 264 126 252" stroke="${L}" stroke-width="2" fill="none" opacity=".5"/>
    <path d="${branch}" stroke="${L}" stroke-width="15" fill="none" stroke-linecap="round"/><path d="${branch}" stroke="#7a4d2b" stroke-width="10" fill="none" stroke-linecap="round"/>
    <ellipse class="hollow-glow" cx="152" cy="262" rx="28" ry="32" fill="#ffc861" opacity=".3"/>
    <ellipse cx="152" cy="262" rx="15" ry="20" fill="url(#t-hollow)" stroke="${L}" stroke-width="3"/>
    <g class="canopy">${canopy}
      <circle cx="96" cy="60" r="4" fill="#f4b6dc" ${SW}/><circle cx="214" cy="54" r="4" fill="#f4b6dc" ${SW}/><circle cx="160" cy="30" r="3.5" fill="#fff8ec" ${SW}/><circle cx="54" cy="128" r="3.5" fill="#f4b6dc" ${SW}/>
      ${hanging}</g>
    <path d="M140 266 L146 280 L58 304 L54 290Z" fill="#b07a43" ${SW}/>
    <path d="M140 273 L60 296" stroke="#5c3a20" stroke-width="4" stroke-linecap="round"/>
    <path d="M96 292 V326" stroke="${L}" stroke-width="6" stroke-linecap="round"/><path d="M96 292 V326" stroke="#7a4d2b" stroke-width="3" stroke-linecap="round"/>
  </svg>`;
}

/** Bánh răng ở hai đầu băng chuyền. */
/**
 * Suối chảy thay cho băng chuyền (B-22): bờ cỏ trên, bờ đất và đá dưới; mặt nước có lớp gợn và bọt trôi sang trái (CSS).
 * @param {number} w bề rộng khung (px) — cao cố định 92px như băng chuyền cũ
 */
export function streamHTML(w) {
  const r = rng(11);
  const stone = (x, y, rx) => `<ellipse cx="${x}" cy="${y + 2}" rx="${rx}" ry="${rx * 0.55}" fill="#3a2a1a" opacity=".3"/><ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${rx * 0.55}" fill="#b9b1a1" ${SW}/><ellipse cx="${x - rx * 0.3}" cy="${y - rx * 0.2}" rx="${rx * 0.4}" ry="${rx * 0.15}" fill="#fff" opacity=".45"/>`;
  let top = '';
  let bot = '';
  let grass = '';
  for (let x = 10; x < w; x += 34 + r() * 40) top += stone(x, 9 + r() * 2, 5 + r() * 4);
  for (let x = 8; x < w; x += 22 + r() * 26) bot += stone(x, 79 + r() * 5, 7 + r() * 6);
  for (let x = 20; x < w; x += 46 + r() * 50) grass += g(x, 8, 0.6 + r() * 0.3, tuft(r() > 0.5 ? '#4f7a32' : '#3f6a2c'));
  let wave = 'M0 10';
  for (let x = 0; x < w; x += 40) wave += ` Q${x + 20} ${13 + r() * 4} ${x + 40} 10`;
  let shore = `M0 76`;
  for (let x = 0; x < w; x += 36) shore += ` Q${x + 18} ${71 + r() * 4} ${x + 36} 75`;
  return `<div class="stream-water"><div class="flow"></div><div class="flow flow-2"></div><div class="foam"></div></div>
    <svg class="stream-banks" viewBox="0 0 ${w} 92" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
      <path d="M0 0 L${wave.slice(1)} V0 Z" fill="#6f9c42"/><path d="${wave}" fill="none" ${SW}/>
      <path d="M0 92 L${shore.slice(1)} V92 Z" fill="#8a6a48"/><path d="${shore}" fill="none" ${SW}/>
      ${grass}${top}${bot}</svg>`;
}

// ---------- Nhà kho: mái ngói, cửa sổ sáng, ống khói ----------
export function shedSVG() {
  let tiles = '';
  for (let row = 0; row < 4; row++) {
    const y = 40 + row * 11; const half = 18 + row * 10;
    for (let x = 50 - half; x < 50 + half; x += 9) tiles += `<path d="M${x} ${y} a4.5 4.5 0 0 0 9 0" fill="${row % 2 ? '#b85a3e' : '#c46a4a'}" stroke="${L}" stroke-width="1.4"/>`;
  }
  return `<svg viewBox="0 -14 100 194" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="54" cy="172" rx="48" ry="8" fill="#2a1608" opacity=".35"/>
    <rect x="62" y="10" width="14" height="30" rx="2" fill="#a39b8c" ${SW}/><rect x="60" y="6" width="18" height="7" rx="2" fill="#8a8274" ${SW}/>
    <g class="smoke"><circle cx="70" cy="-1" r="5" fill="#eee" opacity=".7"/><circle cx="76" cy="-8" r="6" fill="#eee" opacity=".5"/></g>
    <rect x="10" y="78" width="80" height="92" rx="4" fill="#b07a43" ${SW}/>
    ${[92, 106, 120, 134, 148, 162].map((y) => `<path d="M12 ${y} h76" stroke="${L}" stroke-width="1.2" opacity=".35"/>`).join('')}
    <path d="M2 82 L50 26 L98 82Z" fill="#9a4a32" ${SW}/>${tiles}
    <path d="M2 82 L50 26 L98 82" fill="none" stroke="${L}" stroke-width="3" stroke-linejoin="round"/>
    <rect x="34" y="62" width="32" height="14" rx="3" fill="#7a4d2b" ${SW}/>
    <rect x="36" y="112" width="30" height="56" rx="3" fill="#7a4d2b" ${SW}/><path d="M36 112 L66 168 M66 112 L36 168" stroke="${L}" stroke-width="2.5"/>
    <circle cx="61" cy="141" r="2.5" fill="#f2c94c" ${SW}/>
    <rect x="16" y="90" width="18" height="18" rx="3" fill="#ffd77a" ${SW}/><path d="M25 90 v18 M16 99 h18" stroke="${L}" stroke-width="2"/>
    <rect x="68" y="90" width="18" height="18" rx="3" fill="#ffd77a" ${SW}/><path d="M77 90 v18 M68 99 h18" stroke="${L}" stroke-width="2"/>
    <rect x="66" y="108" width="22" height="7" rx="2" fill="#7a4d2b" ${SW}/>
    <circle cx="71" cy="106" r="3" fill="#f49ac1" ${SW}/><circle cx="78" cy="105" r="3" fill="#f2c94c" ${SW}/><circle cx="84" cy="106" r="3" fill="#fff8ec" ${SW}/>
  </svg>`;
}

// ---------- Thùng ủ phân: có nắp, hơi bốc nhẹ ----------
export function compostSVG() {
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="50" cy="94" rx="44" ry="7" fill="#2a1608" opacity=".35"/>
    <g class="steam"><path d="M38 34 q-6 -8 0 -14 q6 -6 0 -14" fill="none" stroke="#f4efe6" stroke-width="4" stroke-linecap="round" opacity=".7"/>
      <path d="M58 32 q-5 -7 0 -12 q5 -6 0 -12" fill="none" stroke="#f4efe6" stroke-width="3.5" stroke-linecap="round" opacity=".6"/></g>
    <path d="M14 40 L86 40 L82 90 L18 90Z" fill="#7a4d2b" ${SW}/>
    ${[54, 68, 80].map((y) => `<path d="M16 ${y} h68" stroke="${L}" stroke-width="2"/>`).join('')}
    <path d="M34 42 v46 M66 42 v46" stroke="${L}" stroke-width="1.5" opacity=".4"/>
    <ellipse cx="50" cy="40" rx="36" ry="9" fill="#5a3a22" ${SW}/><ellipse cx="50" cy="41" rx="30" ry="6" fill="#3e2615"/>
    <circle cx="40" cy="40" r="2" fill="#a8703f"/><circle cx="62" cy="41" r="1.6" fill="#7fae4a"/>
    <path d="M12 36 L52 18 L60 30 L20 44Z" fill="#b07a43" ${SW}/><path d="M18 38 L54 22" stroke="#fff" stroke-width="2" opacity=".3"/>
    <rect x="30" y="58" width="40" height="12" rx="3" fill="#d9b98a" ${SW}/><path d="M36 64 h28" stroke="${L}" stroke-width="1.4" opacity=".5"/>
  </svg>`;
}

// ---------- Vườn: lối đá, hoa, mép cỏ, hàng rào ----------
export function gardenSVG() {
  const r = rng(3);
  let fence = '';
  for (let x = 8; x < 300; x += 22) fence += `<rect x="${x}" y="6" width="8" height="22" rx="3" fill="#b07a43" ${SW}/>`;
  let stones = '';
  for (let i = 0; i < 11; i++) {
    const t = i / 10; const x = 150 + Math.sin(t * 6) * 26; const y = 50 + t * 330;
    stones += `<ellipse cx="${x}" cy="${y + 3}" rx="16" ry="9" fill="#5e5648" opacity=".35"/><ellipse cx="${x}" cy="${y}" rx="15" ry="9" fill="#bdb5a5" ${SW}/><ellipse cx="${x - 4}" cy="${y - 3}" rx="6" ry="2.5" fill="#fff" opacity=".4"/>`;
  }
  let edge = '';
  for (let i = 0; i < 24; i++) edge += g(i % 2 ? 292 - r() * 8 : 8 + r() * 8, 40 + r() * 350, 0.8 + r() * 0.4, tuft(i % 3 ? '#3f6a2c' : '#4f7a32'));
  const cols = ['#f49ac1', '#fff8ec', '#c78ae8', '#f2c94c'];
  let fl = '';
  for (let i = 0; i < 10; i++) fl += g(20 + r() * 260, 60 + r() * 330, 1, flowers([cols[i % 4], cols[(i + 1) % 4], cols[(i + 2) % 4]]));
  return `<svg viewBox="0 0 300 400" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <rect x="0" y="14" width="300" height="6" fill="#7a4d2b" ${SW}/>${fence}${stones}${edge}${fl}
    ${g(250, 320, 1, stump())}${g(62, 66, 0.9, hay())}${g(258, 70, 0.8, pot('#c78ae8'))}${g(40, 380, 1, mushroom())}</svg>`;
}
