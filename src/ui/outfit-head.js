// Trang phục phần đầu (B-18): 25 kiểu tóc, 25 nón, 25 kính, vẽ riêng từng món theo tên GDD.
// Mỗi món là hàm (v) với v = 'down' | 'up' | 'side' (nhìn sang trái). Hàng 21–25: sương, vàng, lửa, pha lê, sao.
// Đầu nhân vật: ellipse tâm (24, 21), bán kính 12 × 11,5; mắt ở (19,5; 21,5) và (28,5; 21,5); nhìn nghiêng mắt ở (17, 21).

export const L = '#4a2c17';
export const SW = 'stroke="#4a2c17" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
export const THIN = 'stroke="#4a2c17" stroke-width="1" stroke-linejoin="round" stroke-linecap="round"';

// ---------- Màu chuyển (gắn một lần vào trang, dùng chung cho mọi hình nhân vật) ----------
const stops = (list) => list.map(([o, c]) => `<stop offset="${o}" stop-color="${c}"/>`).join('');
const lin = (id, list, [x1, y1, x2, y2] = [0, 0, 0, 1]) =>
  `<linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops(list)}</linearGradient>`;
const DEFS = `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>
  ${lin('ofg-frost', [[0, '#ffffff'], [0.55, '#c7ecfa'], [1, '#7cc8ea']])}
  ${lin('ofg-gold', [[0, '#fff3a6'], [0.45, '#f2c437'], [1, '#b07a12']])}
  ${lin('ofg-fire', [[0, '#d6332a'], [0.5, '#ff8a2a'], [1, '#ffe066']], [0, 0, 0, 1])}
  ${lin('ofg-flame', [[0, '#ffe066'], [0.45, '#ff8a2a'], [1, '#d6332a']], [0, 1, 0, 0])}
  ${lin('ofg-crystal', [[0, '#ffffff'], [0.5, '#cdeeff'], [1, '#e2d2ff']], [0, 0, 1, 1])}
  ${lin('ofg-nebula', [[0, '#2c2266'], [0.5, '#7a4fc9'], [1, '#e07ac8']], [0, 0, 1, 1])}
  ${lin('ofg-rainbow', [[0, '#e8473f'], [0.2, '#f59a3a'], [0.4, '#f2d24c'], [0.6, '#5cb85c'], [0.8, '#4a8fe0'], [1, '#8e5fd6']], [0, 0, 1, 0])}
  ${lin('ofg-ombre', [[0, '#5a3a8a'], [0.5, '#e0607a'], [1, '#f7a14a']])}
  ${lin('ofg-smoke', [[0, '#55555f'], [1, '#c4c4cc']])}
  ${lin('ofg-mirror', [[0, '#7aa8e0'], [0.5, '#ffffff'], [1, '#9fd8ff']], [0, 0, 1, 1])}
  ${lin('ofg-silk', [[0, '#f6ecff'], [0.5, '#d9c0f0'], [1, '#bfa0e6']], [0, 0, 1, 0])}
  ${lin('ofg-velvet', [[0, '#a3264a'], [1, '#5a1028']], [0, 0, 1, 1])}
  ${lin('ofg-lens', [[0, '#7a4a20'], [1, '#e0a050']])}
  ${lin('ofg-sport', [[0, '#4a8fe0'], [1, '#c060d0']], [0, 0, 1, 0])}
</defs></svg>`;

/** Gắn bộ màu chuyển vào trang một lần (không ẩn bằng display:none để trình duyệt vẫn dùng được). */
export function ensureOutfitDefs() {
  if (typeof document === 'undefined' || document.getElementById('ofg-frost')) return;
  document.body.insertAdjacentHTML('afterbegin', DEFS);
}

// ---------- Hiệu ứng dùng chung ----------
/** Ngôi sao lấp lánh 4 cánh (nhấp nháy bằng CSS .fx-tw). */
export const sparkle = (pts, col = '#fff') => pts.map(([x, y, r = 1.6], i) =>
  `<path class="fx-tw" style="animation-delay:${(-i * 0.43).toFixed(2)}s" d="M${x} ${y - r * 1.7}Q${x + r * 0.3} ${y - r * 0.3} ${x + r * 1.7} ${y}Q${x + r * 0.3} ${y + r * 0.3} ${x} ${y + r * 1.7}Q${x - r * 0.3} ${y + r * 0.3} ${x - r * 1.7} ${y}Q${x - r * 0.3} ${y - r * 0.3} ${x} ${y - r * 1.7}Z" fill="${col}"/>`).join('');
/** Bông tuyết nhỏ. */
export const snow = (pts) => pts.map(([x, y, r = 1.8], i) =>
  `<path class="fx-tw" style="animation-delay:${(-i * 0.5).toFixed(2)}s" d="M${x} ${y - r}V${y + r}M${x - r * 0.87} ${y - r / 2}L${x + r * 0.87} ${y + r / 2}M${x - r * 0.87} ${y + r / 2}L${x + r * 0.87} ${y - r / 2}" stroke="#fff" stroke-width=".9" stroke-linecap="round"/>`).join('');
/** Ngọn lửa đứng tại (x, y) cao h, lắc bằng CSS .fx-fl. */
export const flame = (x, y, h, w, i = 0) =>
  `<path class="fx-fl" style="animation-delay:${(-i * 0.17).toFixed(2)}s" d="M${x - w} ${y}C${x - w} ${y - h * 0.5} ${x - w * 0.2} ${y - h * 0.6} ${x} ${y - h}C${x + w * 0.3} ${y - h * 0.6} ${x + w} ${y - h * 0.5} ${x + w} ${y}Q${x} ${y + w * 0.5} ${x - w} ${y}Z" fill="url(#ofg-flame)" stroke="#b8321e" stroke-width=".8"/>`;
/** Chấm sao nhỏ. */
export const stars = (pts) => pts.map(([x, y, r = 0.7], i) =>
  `<circle class="fx-tw" style="animation-delay:${(-i * 0.31).toFixed(2)}s" cx="${x}" cy="${y}" r="${r}" fill="#fff"/>`).join('');

const P = (d, fill, a = SW) => `<path d="${d}" fill="${fill}" ${a}/>`;
const line = (d, col = L, w = 1, op = 0.45) => `<path d="${d}" stroke="${col}" stroke-width="${w}" fill="none" opacity="${op}" stroke-linecap="round" stroke-linejoin="round"/>`;
const shine = (d) => line(d, '#fff', 1.2, 0.4);
const flower = (x, y, r, petal, mid) => {
  const ps = Array.from({ length: 6 }, (_, k) => {
    const a = (k * Math.PI) / 3;
    return `<circle cx="${(x + Math.cos(a) * r).toFixed(2)}" cy="${(y + Math.sin(a) * r).toFixed(2)}" r="${(r * 0.62).toFixed(2)}" fill="${petal}"/>`;
  }).join('');
  return `<g>${ps}<circle cx="${x}" cy="${y}" r="${(r * 0.7).toFixed(2)}" fill="${mid}" stroke="${L}" stroke-width=".5"/></g>`;
};
export { flower, line, P };

// ================= TÓC =================
// Kết quả: { behind: vẽ sau đầu, front: vẽ trên đầu, top: phần nhô lên (ẩn khi đội nón kín) }
const CAP = {
  down: 'M12 19C11 8 37 7 36 19C33 15 29 13 25 13C23 16 18 17 12 19Z',
  up: 'M12 21C12 8 36 8 36 21C36 28 32 30 24 30C16 30 12 28 12 21Z',
  side: 'M13 17C13 8 36 7 36 18C36 24 34 27 33 28L30 22C24 21 20 18 18 15C16 16 14 17 13 17Z',
};
const PART = 'M12 21C10 8 38 8 36 21C35 16 31 12 24 12.5C17 12 13 16 12 21Z';
const LONG = {
  down: 'M11 18C9 30 11 42 13 44L35 44C37 42 39 30 37 18Z',
  up: 'M12 20C12 8 36 8 36 20C37 30 37 40 35 44L13 44C11 40 11 30 12 20Z',
  side: 'M29 12C38 14 38 24 37 34C36 40 35 44 33 44L27 44C29 36 30 28 28 22Z',
};
const braid = (x, y0, y1, c, tie = '#e8473f') => {
  let s = '';
  for (let y = y0; y < y1; y += 3.4) s += `<ellipse cx="${x}" cy="${y}" rx="2.7" ry="2.2" fill="${c}" ${THIN}/>`;
  return `${s}<rect x="${x - 2}" y="${y1 - 1}" width="4" height="2.4" rx="1" fill="${tie}" ${THIN}/>${P(`M${x - 1.6} ${y1 + 1.4}L${x} ${y1 + 4.5}L${x + 1.6} ${y1 + 1.4}Z`, c, THIN)}`;
};

const short = (c) => (v) => ({ front: P(CAP[v], c) + (v === 'down' ? shine('M17 12Q22 9 28 10') : '') });
const ponytail = (c) => (v) => {
  if (v === 'up') return { front: P(CAP.up, c) + P('M21 14C19 22 20 32 24 38C28 32 29 22 27 14Z', c) + `<rect x="21" y="13" width="6" height="3" rx="1.5" fill="#e8473f" ${THIN}/>` };
  if (v === 'side') return { behind: P('M33 12C43 12 44 24 41 33C39 26 37 21 32 18Z', c), front: P(CAP.side, c) + `<circle cx="34" cy="13.5" r="2" fill="#e8473f" ${THIN}/>` };
  return { behind: P('M33 12C42 12 43 24 40 32C39 27 37 22 33 19Z', c), front: P('M12 19C11 8 37 7 36 19C34 14 28 12 22 13C19 15 15 17 12 19Z', c) };
};
const bangs = (c) => (v) => {
  if (v === 'up') return { front: P('M12 20C12 8 36 8 36 20C37 26 37 31 35 32L13 32C11 31 11 26 12 20Z', c) };
  if (v === 'side') return { front: P('M12.5 18C12 8 36 7 36.5 18C37 25 36 31 34 32L26 32C29 27 29 22 27 20L20 18Z', c) };
  return { behind: P('M11 18C10 28 12 32 15 32L33 32C36 32 38 28 37 18Z', c), front: P('M12 20C10 7 38 7 36 20L35.5 17.5L12.5 17.5Z', c) + line('M17 17.5v-3M22 17.5v-3.5M27 17.5v-3.5M32 17.5v-3') };
};
const CURLY_FRONT = 'M12 20q-2-4 0-7q1-5 6-5q3-3 7-1q4-2 7 1q5 1 4 6q2 3 0 6q-2-3-5-3q-2 2-5 0q-2 2-5 0q-3 1-5 3q-2-1-4 0Z';
const curly = (c) => (v) => {
  if (v === 'up') return { front: P('M12 22q-3-4 0-8q0-6 6-6q3-3 6-1q3-2 6 1q6 0 6 6q3 4 0 8q2 5-2 8q-2 3-6 2q-2 2-4 0q-2 2-4 0q-4 1-6-2q-4-3-2-8Z', c) + line('M18 15q2 2 0 4M28 14q2 2 0 4M23 22q2 2 0 4') };
  if (v === 'side') return { front: P(CAP.side, c) + P('M28 20q5-4 8 0q3 3 1 7q1 4-3 5q-3 1-5-2Z', c) + line('M31 23q2 2 0 4') };
  return { behind: P('M11 20q-3 4-1 8q1 4 5 4q2 2 5 0h8q3 2 5 0q4 0 5-4q2-4-1-8Z', c), front: P(CURLY_FRONT, c) + line('M19 12q2 2 0 3M27 11q2 2 0 3') };
};
const braids = (c) => (v) => {
  if (v === 'up') return { front: P(CAP.up, c) + line('M24 10V29') + braid(18, 29, 42, c) + braid(30, 29, 42, c) };
  if (v === 'side') return { front: P(CAP.side, c) + braid(33, 27, 41, c) };
  return { front: P('M12 20C11 8 37 8 36 20C34 15 29 12 24 13C19 12 14 15 12 20Z', c) + line('M24 10V13') + braid(12, 25, 40, c) + braid(36, 25, 40, c) };
};
const bun = (x, y, r, c) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${SW}/>` + line(`M${x - r * 0.5} ${y - r * 0.3}q${r * 0.5} ${r * 0.6} ${r} 0`);
const highBun = (c) => (v) => {
  if (v === 'up') return { front: P(CAP.up, c) + line('M18 12q6 6 12 0'), top: bun(24, 7, 5.2, c) };
  if (v === 'side') return { front: P(CAP.side, c), top: bun(29, 7, 5, c) };
  return { front: P('M12 19C11 9 37 9 36 19C32 14 16 14 12 19Z', c) + line('M18 12q6 3 12 0'), top: bun(24, 7, 5.2, c) + `<rect x="20.5" y="10.5" width="7" height="2.2" rx="1" fill="#f2c94c" ${THIN}/>` };
};
const undercut = (c) => (v) => {
  const fade = (d) => `<path d="${d}" fill="${c}" opacity=".35"/>`;
  if (v === 'up') return { front: fade(CAP.up) + P('M13 15C13 6 35 6 35 15C30 13 18 13 13 15Z', c) };
  if (v === 'side') return { front: fade(CAP.side) + P('M13 15C12 5 36 4 36 14C30 12 22 13 17 16Z', c) };
  return { front: fade('M12 22C11 14 14 11 16 11L32 11C34 11 37 14 36 22L34.5 21L34 14L14 14L13.5 21Z') + P('M13 15C12 4 38 3 37 14C33 11 27 13 22 17C19 15 16 15 13 15Z', c) + shine('M20 8Q26 6 32 8') };
};
const longStraight = (c, extra = {}) => (v) => {
  if (v === 'up') return { front: P(LONG.up, c) + (extra.up ?? line('M24 10V43')) };
  if (v === 'side') return { front: P(CAP.side, c) + P(LONG.side, c) + (extra.side ?? '') };
  return { behind: P(LONG.down, c) + (extra.behind ?? ''), front: P(PART, c) + P('M12 18C11 26 12 30 14 32L15 23Z', c) + P('M36 18C37 26 36 30 34 32L33 23Z', c) + (extra.front ?? '') };
};
const AFRO = 'M24-1q5-3 9 1q5 0 6 5q5 3 3 8q4 4 1 9q2 5-3 7q-1 3-5 2L12 31q-4 1-5-2q-5-2-3-7q-3-5 1-9q-2-5 3-8q1-5 6-5q4-4 9-1Z';
const afro = (c) => (v) => {
  const dots = line('M14 8q1 1 0 2M30 4q1 1 0 2M38 14q1 1 0 2M9 18q1 1 0 2M22 2q1 1 0 2');
  if (v === 'up') return { front: P(AFRO, c) + dots };
  if (v === 'side') return { behind: `<g transform="translate(4 0)">${P(AFRO, c)}</g>`, front: P('M13 17q2-8 11-8q-4 4-6 8Z', c) };
  return { behind: P(AFRO, c) + dots, front: P(CURLY_FRONT, c) + line('M19 12q2 2 0 3M27 11q2 2 0 3', '#fff', 0.8, 0.25) };
};
const bob = (c, extra = '') => (v) => {
  if (v === 'up') return { front: P('M11 19C11 7 37 7 37 19L37.5 29C37 31 36 31 34 31L14 31C12 31 11 31 10.5 29Z', c) + extra };
  if (v === 'side') return { front: P('M12.5 17C12 8 36 6 37 17L37.5 29C37 31 35 31 33 31L26 31C28 26 28 21 26 18C21 18 16 17 12.5 17Z', c) + extra };
  return { behind: P('M10.5 17C10 27 11 31 14 31L34 31C37 31 38 27 37.5 17Z', c), front: P('M12 20C10 7 38 7 36 20C34 15 30 13 26 13C22 17 17 19 12 20Z', c) + extra };
};
const fishtail = (c) => (v) => {
  const herring = (x0, y0, n) => Array.from({ length: n }, (_, k) => line(`M${x0 - 1.6} ${y0 + k * 3}l1.6 1.6l1.6-1.6`)).join('');
  if (v === 'up') return { front: P(CAP.up, c) + P('M22 26h4L27 44L24 47L21 44Z', c) + herring(24, 28, 6) };
  if (v === 'side') return { front: P(CAP.side, c) + P('M32 24C36 30 35 38 33 44L30 44C31 38 31 30 29 26Z', c) + herring(32, 28, 5) };
  return { front: P(PART, c) + P('M33 22C38 30 37 38 34 44L31 44C33 38 33 30 30 24Z', c) + herring(33.5, 27, 6) + `<circle cx="32.5" cy="44.5" r="1.6" fill="#e8473f" ${THIN}/>` };
};
const mohican = (c) => (v) => {
  const shaved = (d) => `<path d="${d}" fill="#4a3020" opacity=".3"/>`;
  if (v === 'up') return { front: shaved(CAP.up), top: P('M21 30L20 4L24-1L28 4L27 30Z', c) };
  if (v === 'side') return { front: shaved(CAP.side), top: P('M14 13L12 4L18 8L20 0L24 7L28-1L30 7L36 3L35 14Z', c) };
  return { front: shaved(CAP.down), top: P('M20.5 14L19 3L22.5 7L24-1L25.5 7L29 3L27.5 14Z', c) };
};
const twinBuns = (c) => (v) => {
  if (v === 'up') return { front: P(CAP.up, c) + line('M24 10V29'), top: bun(13, 9, 5, c) + bun(35, 9, 5, c) };
  if (v === 'side') return { front: P(CAP.side, c), top: bun(30, 8, 5, c) };
  return { front: P(PART, c), top: bun(13, 9, 5, c) + bun(35, 9, 5, c) };
};
const wavy = (c, extra = '') => (v) => {
  if (v === 'up') return { front: P('M12 20C12 8 36 8 36 20q3 6 0 11q-3 5 0 10q1 3-2 4L14 45q-3-1-2-4q3-5 0-10q-3-5 0-11Z', c) + line('M20 22q-3 5 0 10q3 5 0 10M28 22q3 5 0 10q-3 5 0 10') + extra };
  if (v === 'side') return { front: P(CAP.side, c) + P('M30 13q8 3 7 10q-3 5 0 10q2 5-1 10L28 44q3-6 0-11q-2-6 0-11Z', c) + extra };
  return { behind: P('M11 18q-3 6 0 11q3 5 0 10q-1 4 3 5L34 44q4-1 3-5q-3-5 0-10q3-5 0-11Z', c), front: P('M12 21q-1-13 12-13q13 0 12 13q-2-6-6-8q-3 3-6 0q-3 3-6 0q-4 2-6 8Z', c) + extra };
};
// Hàng đột biến
const frostHair = (v) => {
  const c = 'url(#ofg-frost)'; const a = 'stroke="#5aa8d0" stroke-width="1.4" stroke-linejoin="round"';
  const fx = snow([[10, 14], [38, 12], [24, 4]]) + sparkle([[33, 7, 1.2], [14, 28, 1.1]], '#e8fbff');
  if (v === 'up') return { front: P('M12 20C12 8 36 8 36 20L37 30L34 27L31 33L28 29L24 33L20 29L17 33L14 27L11 30Z', c, a) + fx };
  if (v === 'side') return { front: P('M12.5 18C12 8 36 7 36.5 18L37 30L34 27L32 33L29 28L27 31C28 26 28 21 26 18L20 17L17 19L13 18Z', c, a) + fx };
  return { behind: P('M11 18L10 30L13 27L15 33L18 29L21 33L24 29L27 33L30 29L33 33L35 27L38 30L37 18Z', c, a), front: P('M12 20C10 7 38 7 36 20L34 16L31 19L28 15L25 19L22 15L19 19L16 15L14 19Z', c, a) + fx };
};
const fireHair = (v) => {
  const c = 'url(#ofg-fire)'; const a = 'stroke="#b8321e" stroke-width="1.4" stroke-linejoin="round"';
  const flames = flame(15, 13, 10, 3.6, 0) + flame(24, 10, 15, 4.4, 1) + flame(33, 13, 10, 3.6, 2) + flame(19.5, 11, 9, 2.6, 3) + flame(28.5, 11, 9, 2.6, 4);
  if (v === 'side') return { behind: flame(26, 11, 12, 4, 0) + flame(33, 13, 13, 4, 1) + flame(38, 18, 10, 3, 2), front: P(CAP.side, c, a) };
  return { behind: flames, front: P(v === 'up' ? CAP.up : CAP.down, c, a) };
};
const crystalHair = (v) => {
  const c = 'url(#ofg-crystal)'; const a = 'stroke="#6f9fd0" stroke-width="1.3" stroke-linejoin="round"';
  const facets = line('M19 7L20 14M29 7L26 17M13 11L19 7', '#6f9fd0', 0.8, 0.8);
  const glint = sparkle([[16, 10, 1.3], [32, 12, 1.5], [36, 26, 1.1]], '#ffffff');
  if (v === 'up') return { front: P('M11 19L13 10L19 7L29 7L35 10L37 19L38 30L32 32L24 30L16 32L10 30Z', c, a) + line('M24 7V30M16 12L18 31M32 12L30 31', '#6f9fd0', 0.8, 0.8) + glint };
  if (v === 'side') return { front: P('M12.5 17L14 10L20 7L30 7L36 11L37 18L38 30L33 32L26 31L27 20L20 17Z', c, a) + line('M30 7L30 31M22 9L27 19', '#6f9fd0', 0.8, 0.8) + glint };
  return { behind: P('M10.5 17L10 30L16 32L24 30L32 32L38 30L37.5 17Z', c, a), front: P('M12 20L13 11L19 7L29 7L35 11L36 20L32 15L26 17L20 14L15 17Z', c, a) + facets + glint };
};

const HAIR = [
  short('#6b3f22'), ponytail('#8a4b2a'), bangs('#3a2418'), curly('#7a4a2a'), braids('#5a3420'),
  highBun('#2e2a28'), undercut('#4a3020'), longStraight('#3a2418'), afro('#2a1a10'), bob('#5a3420'),
  fishtail('#9a6436'), mohican('#d6402e'), twinBuns('#3a2418'), wavy('#8a5a30'),
  longStraight('#3a2418', {
    front: line('M16 13C14 18 13 24 13 30M31 12C34 16 35 21 35 28', '#f49ac1', 1.8, 1),
    behind: line('M12 30L13 43M36 30L35 43', '#f49ac1', 1.8, 1),
    up: line('M18 12L17 43M24 10V43M30 12L31 43', '#f49ac1', 1.8, 1),
    side: line('M33 16L34 42', '#f49ac1', 1.8, 1),
  }),
  wavy('url(#ofg-smoke)'), bob('#efe9dc', shine('M16 12Q22 9 30 11M13 22L13 28')), longStraight('url(#ofg-ombre)'), curly('#4f7a32'),
  wavy('url(#ofg-rainbow)'),
  frostHair, wavy('url(#ofg-gold)', sparkle([[15, 11, 1.3], [33, 9, 1.6], [37, 30, 1.2]], '#fff8d0')), fireHair, crystalHair,
  longStraight('url(#ofg-nebula)', {
    front: stars([[17, 12], [30, 11], [34, 19, 0.6]]) + sparkle([[22, 9, 1.1]]),
    behind: stars([[12, 34], [36, 38], [13, 41, 0.6]]),
    up: stars([[18, 16], [28, 24], [22, 36], [31, 40], [16, 40, 0.6]]) + sparkle([[26, 14, 1.2]]),
    side: stars([[32, 22], [34, 36]]) + sparkle([[30, 14, 1.1]]),
  }),
];

// ================= NÓN =================
// Nón dạng băng/vòng không che đỉnh đầu: vẫn để búi, mohican nhô lên.
const OPEN_HATS = new Set([5, 9, 10, 15, 18, 20]);
const band = (c, y = 14.5) => line(`M12 ${y + 1}Q24 ${y - 9} 36 ${y + 1}`, c, 3.4, 1);
const crownShape = 'M13 15L12 5L17 10L20.5 2.5L24 9L27.5 2.5L31 10L36 5L35 15Z';
const HATS = [
  (v) => (v === 'side'
    ? P('M14 15C14 5 36 5 36 15Z', '#e8473f') + P('M15 15L4 16Q5 13 15 12.5Z', '#b8302a')
    : P('M12 15C12 5 36 5 36 15Z', '#e8473f') + (v === 'down' ? P('M13 15Q24 20 35 15L35 14L13 14Z', '#b8302a') + `<circle cx="24" cy="6" r="1.4" fill="#b8302a"/>` : `<rect x="20" y="12" width="8" height="3" rx="1" fill="#fff" ${THIN}/>`)),
  () => P('M5 17L24 1L43 17Q24 22 5 17Z', '#e8c46a') + line('M11 13Q24 16 37 13M16 9Q24 11 32 9', '#b08a3a', 1.2, 1) + line('M10 17Q8 22 13 26', '#8a6a3a', 0.9, 0.8),
  (v) => P('M11.5 16C11 4 37 4 36.5 16Z', '#3fb7a8') + `<rect x="10.5" y="12.5" width="27" height="5" rx="2.5" fill="#2f8f84" ${SW}/>` + line('M14 13v4M18 13v4M22 13v4M26 13v4M30 13v4M34 13v4', '#1f6a62', 0.8, 0.8) + `<circle cx="24" cy="4" r="3" fill="#f5f1e8" ${SW}/>` + (v === 'down' ? line('M16 8q8-3 16 0', '#fff', 1, 0.3) : ''),
  (v) => `<ellipse cx="24" cy="15" rx="19" ry="${v === 'side' ? 3.6 : 4.6}" fill="#e8c770" ${SW}/>` + P('M15 15C15 5 33 5 33 15Z', '#f0d488') + `<rect x="15" y="11.5" width="18" height="3" fill="#e8473f" ${THIN}/>` + line('M9 15q15 4 30 0M18 8q6-2 12 0', '#b08a3a', 0.8, 0.8),
  (v) => band('#f49ac1') + (v === 'down' ? P('M30 7l4-3l1 4l-1 4l-4-3Z', '#f49ac1', THIN) + `<circle cx="30" cy="8" r="1.4" fill="#e0609a"/>` : ''),
  () => P('M13 13C13 4 35 4 35 13Z', '#7a8a4a') + P('M8 18L13 12L35 12L40 18Q24 21 8 18Z', '#6a7a3a') + line('M10 17q14 3 28 0M15 9q9-2 18 0', '#3a4a1a', 0.8, 0.7),
  (v) => P(v === 'side' ? 'M10 13Q10 3 26 4Q40 6 38 13Q24 15 10 13Z' : 'M10 13Q12 3 28 4Q40 6 37 13Q24 15 10 13Z', '#8a2f3a') + `<path d="M25 4l1-3" stroke="${L}" stroke-width="2" stroke-linecap="round"/>` + line('M13 12q11 2 22 0', '#5a1828', 1, 0.8),
  (v) => P('M15 13L16 3Q20 5 24 3Q28 5 32 3L33 13Z', '#9a6a3a') + `<rect x="15" y="10" width="18" height="3" fill="#4a2c17"/>` + P(v === 'side' ? 'M3 13Q8 17 24 17Q40 17 45 13Q40 15.5 24 14.5Q8 15.5 3 13Z' : 'M4 11Q8 17 24 17Q40 17 44 11Q40 15 24 14Q8 15 4 11Z', '#8a5a2e'),
  () => band('#5b4636') + P('M12 13L13 2L20 9Z', '#5b4636') + P('M36 13L35 2L28 9Z', '#5b4636') + P('M14 10.5L14.5 5L18 8.5Z', '#f49ac1', 'stroke="none"') + P('M34 10.5L33.5 5L30 8.5Z', '#f49ac1', 'stroke="none"'),
  () => line('M11 16Q24 6 37 16', '#5e8a3a', 2, 1) + [[12, 15], [16.5, 11.5], [21.5, 10], [26.5, 10], [31.5, 11.5], [36, 15]].map(([x, y]) => flower(x, y, 1.9, '#fff', '#f2c94c')).join(''),
  () => P('M14 13L16 4Q24 1 32 4L34 13Z', '#6b6f78') + line('M24 2V7', '#3a3d44', 1.4, 0.8) + `<rect x="14" y="10" width="20" height="3" fill="#2a2a30"/>` + `<ellipse cx="24" cy="13.5" rx="16" ry="3" fill="#5b5f68" ${SW}/>`,
  (v) => P('M15 13C15 4 33 4 33 13Z', '#c9b27a') + P('M5 17Q8 12 15 12L33 12Q40 12 43 17Q24 22 5 17Z', '#bda46a') + `<rect x="15" y="10" width="18" height="2.6" fill="#5e8a3a"/>` + (v !== 'up' ? P('M30 9q2-5 6-5q-1 4-6 5Z', '#7fae4a', THIN) + line('M30 9l1 2', L, 0.8, 0.8) : ''),
  () => P('M7 16C6 0 42 0 41 16Q24 19 7 16Z', '#e0443a') + [[14, 9, 2.4], [24, 5, 3], [33, 9, 2.4], [19, 13, 1.6], [30, 13.5, 1.5], [10, 14, 1.2], [38, 14, 1.2]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff8ec"/>`).join(''),
  (v) => P('M11 17C10 5 38 5 37 17Z', '#6fbf4a') + `<circle cx="17" cy="6" r="4.2" fill="#6fbf4a" ${SW}/><circle cx="31" cy="6" r="4.2" fill="#6fbf4a" ${SW}/>`
    + (v === 'up' ? '' : `<circle cx="17" cy="6" r="2.6" fill="#fff"/><circle cx="31" cy="6" r="2.6" fill="#fff"/><circle cx="17.4" cy="6.3" r="1.3" fill="${L}"/><circle cx="31.4" cy="6.3" r="1.3" fill="${L}"/>`) + line('M14 14q10 2 20 0', '#3f7a2a', 1, 0.7),
  () => line('M11 16Q24 6 37 16', '#4f7a32', 2, 1) + [[12, 15, -50], [16, 11.5, -30], [20.5, 10, -12], [24, 9.5, 0], [27.5, 10, 12], [32, 11.5, 30], [36, 15, 50]].map(([x, y, r]) =>
    `<path transform="rotate(${r} ${x} ${y})" d="M${x} ${y}q-2.8-3.5 0-7.5q2.8 4 0 7.5Z" fill="#7fae4a" ${THIN}/>`).join(''),
  (v) => P(v === 'side' ? 'M11 14L22-6Q27-9 30-4L27-2L37 14Z' : 'M10 14L26-6Q30-8 31-4L28-2L38 14Z', '#4a3070') + `<ellipse cx="24" cy="14.5" rx="18" ry="3.6" fill="#3a2460" ${SW}/>` + `<rect x="15" y="10" width="18" height="3" fill="#8e5fd6"/>` + `<rect x="22" y="9.5" width="4" height="4" fill="none" stroke="#f2c94c" stroke-width="1.2"/>`,
  () => Array.from({ length: 14 }, (_, k) => {
    const a = (k / 14) * Math.PI * 2; const x = 24 + Math.cos(a) * 15; const y = 13 + Math.sin(a) * 4.2;
    return `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="3.4" ry="1.8" transform="rotate(${((a * 180) / Math.PI).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})" fill="#f6c33b" ${THIN}/>`;
  }).join('') + P('M15 13C15 5 33 5 33 13Z', '#7a4a20') + [[19, 9], [24, 8], [29, 9], [21.5, 11.5], [26.5, 11.5]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r=".8" fill="#3a200e"/>`).join(''),
  () => band('#f5f1e8') + P('M15 12C11 2 13-10 17-10C21-10 21 2 19 11Z', '#fff8ec') + P('M33 12C37 2 35-10 31-10C27-10 27 2 29 11Z', '#fff8ec') + P('M16 9C14 2 15-6 17-6C19-6 19 2 18 9Z', '#f6b3c8', 'stroke="none"') + P('M32 9C34 2 33-6 31-6C29-6 29 2 30 9Z', '#f6b3c8', 'stroke="none"'),
  (v) => P('M11 18C10 5 38 5 37 18L37 27Q34 28 33 24L33 17L15 17L15 24Q14 28 11 27Z', '#8a5a32') + line('M24 5V16', '#5a3418', 1, 0.6)
    + (v === 'up' ? `<path d="M11 12Q24 8 37 12" stroke="#5a3a20" stroke-width="1.6" fill="none"/>` : `<circle cx="19" cy="11" r="3.2" fill="#9fd8ff" stroke="#c9a04a" stroke-width="1.6"/><circle cx="29" cy="11" r="3.2" fill="#9fd8ff" stroke="#c9a04a" stroke-width="1.6"/>`),
  () => line('M12 16Q24 7 36 16', '#3f8f6a', 2, 1) + [[16, -35], [20, -15], [24, 0], [28, 15], [32, 35]].map(([x, r], k) =>
    `<path transform="rotate(${r} ${x} 12)" d="M${x} 13q-3.5-4 0-9q3.5 5 0 9Z" fill="${k % 2 ? '#f9c0d4' : '#f49ac1'}" ${THIN}/>`).join('') + `<circle cx="24" cy="11" r="1.6" fill="#f2c94c"/>`,
  // 21–25
  () => P('M11.5 16C11 4 37 4 36.5 16Z', 'url(#ofg-frost)', 'stroke="#5aa8d0" stroke-width="1.4" stroke-linejoin="round"') + `<rect x="10.5" y="12.5" width="27" height="4.5" rx="2" fill="#e8fbff" stroke="#5aa8d0" stroke-width="1.2"/>`
    + P('M14 17l1 4l1-4M20 17l1.2 5l1.2-5M27 17l1 3.6l1-3.6M33 17l1 4.4l1-4.4', '#cdeeff', 'stroke="#5aa8d0" stroke-width=".8"') + snow([[24, 7, 2.6], [16, 10, 1.4], [32, 10, 1.4]]) + sparkle([[38, 6, 1.3], [9, 9, 1.1]], '#e8fbff'),
  () => P(crownShape, 'url(#ofg-gold)', 'stroke="#8a5a10" stroke-width="1.4" stroke-linejoin="round"') + `<rect x="12.5" y="12.5" width="23" height="3" fill="#d9a020" stroke="#8a5a10" stroke-width="1"/>`
    + `<circle cx="24" cy="12" r="1.6" fill="#e8473f"/><circle cx="17" cy="13" r="1.1" fill="#3fb7a8"/><circle cx="31" cy="13" r="1.1" fill="#3fb7a8"/>` + sparkle([[20.5, 2, 1.3], [36, 4, 1.5], [10, 10, 1.1]], '#fff8d0'),
  () => flame(15, 11, 9, 3, 0) + flame(24, 8, 14, 4, 1) + flame(33, 11, 9, 3, 2) + flame(19.5, 9.5, 9, 2.4, 3) + flame(28.5, 9.5, 9, 2.4, 4) + P('M12 16C12 7 36 7 36 16Z', '#a8231e') + `<rect x="11" y="13" width="26" height="3.6" rx="1.8" fill="#ff8a2a" stroke="#8a1a12" stroke-width="1.2"/>`,
  () => P('M13 15L12 6L16 10L19 0L22 9L24-3L26 9L29 0L32 10L36 6L35 15Z', 'url(#ofg-crystal)', 'stroke="#6f9fd0" stroke-width="1.3" stroke-linejoin="round"') + line('M19 0L20 14M24-3V14M29 0L28 14', '#6f9fd0', 0.8, 0.8) + `<rect x="12.5" y="12.5" width="23" height="3" fill="#e2f4ff" stroke="#6f9fd0" stroke-width="1"/>`
    + sparkle([[24, 2, 1.6], [16, 6, 1.1], [33, 5, 1.3], [38, 12, 1]], '#ffffff'),
  () => `<rect x="12" y="11.5" width="24" height="4.5" rx="2" fill="url(#ofg-nebula)" stroke="#2c2266" stroke-width="1.3"/>`
    + P('M16 12L17 5L19 12ZM29 12L31 5L32 12Z', '#7a4fc9', 'stroke="#2c2266" stroke-width="1"') + P('M24 0L25.6 4.4L30 4.6L26.5 7.4L27.8 11.6L24 9.2L20.2 11.6L21.5 7.4L18 4.6L22.4 4.4Z', '#f2d8ff', 'stroke="#7a4fc9" stroke-width="1"')
    + P('M33 3a3.2 3.2 0 1 0 2.6 5.4a2.6 2.6 0 1 1-2.6-5.4Z', '#fff2a8', 'stroke="none"') + stars([[15, 13.8], [21, 13.8], [28, 13.8], [33, 13.8]]) + sparkle([[24, 4.8, 1], [11, 6, 1.2], [38, 10, 1]]),
];

// ================= KÍNH =================
// Mỗi món: lens(x, y) vẽ một tròng; bridge: cầu nối hai tròng; nhìn sau chỉ thấy dây đeo (strap) nếu có.
const frame = (c, w = 1.6) => `fill="none" stroke="${c}" stroke-width="${w}"`;
const ring = (r, c, fill = 'none', w = 1.6) => (x, y) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${c}" stroke-width="${w}"/>`;
const heart = (x, y) => `<path d="M${x} ${y + 3.4}C${x - 5} ${y} ${x - 4.4} ${y - 4} ${x - 1.8} ${y - 3.4}Q${x - 0.6} ${y - 3} ${x} ${y - 1.6}Q${x + 0.6} ${y - 3} ${x + 1.8} ${y - 3.4}C${x + 4.4} ${y - 4} ${x + 5} ${y} ${x} ${y + 3.4}Z" fill="#f05a8a" fill-opacity=".75" stroke="#c02a5a" stroke-width="1.2"/>`;
const starPath = (x, y, r) => Array.from({ length: 10 }, (_, k) => {
  const a = -Math.PI / 2 + (k * Math.PI) / 5; const rr = k % 2 ? r * 0.45 : r;
  return `${k ? 'L' : 'M'}${(x + Math.cos(a) * rr).toFixed(2)} ${(y + Math.sin(a) * rr).toFixed(2)}`;
}).join('') + 'Z';
const petals = (n, r, len, fill) => (x, y) => Array.from({ length: n }, (_, k) => {
  const a = (k / n) * 360;
  return `<ellipse cx="${x}" cy="${y - r - len / 2}" rx="${(len / 3).toFixed(2)}" ry="${(len / 2).toFixed(2)}" transform="rotate(${a.toFixed(0)} ${x} ${y})" fill="${fill}" stroke="${L}" stroke-width=".5"/>`;
}).join('');
const hexPath = (x, y, r) => Array.from({ length: 6 }, (_, k) => {
  const a = (k * Math.PI) / 3; return `${k ? 'L' : 'M'}${(x + Math.cos(a) * r).toFixed(2)} ${(y + Math.sin(a) * r).toFixed(2)}`;
}).join('') + 'Z';

const G = [
  { lens: ring(3.6, '#3a2a1a') },
  { lens: (x, y) => `<rect x="${x - 4}" y="${y - 3}" width="8" height="6" rx="2.6" fill="#1e1e24" stroke="#111" stroke-width="1.2"/><path d="M${x - 2.4} ${y - 1.4}l1.6-.8" stroke="#fff" stroke-width=".9" opacity=".7"/>`, bridge: '#111' },
  { lens: (x, y) => `<rect x="${x - 3.8}" y="${y - 3.2}" width="7.6" height="6.4" rx="1" ${frame('#2a4a8a')}/>`, bridge: '#2a4a8a' },
  { lens: heart, bridge: '#c02a5a' },
  { lens: () => '', one: (v) => (v === 'side' ? `<rect x="11" y="17.5" width="11" height="7.5" rx="3" fill="#bfe6ff" fill-opacity=".6" stroke="#4f7a32" stroke-width="2"/>` : `<rect x="14" y="17.5" width="20" height="8" rx="3.5" fill="#bfe6ff" fill-opacity=".6" stroke="#4f7a32" stroke-width="2"/>${line('M17 19.5l3-1', '#fff', 1, 0.8)}`), strap: '#4f7a32' },
  { lens: ring(3.2, '#c9a04a', 'none', 0.8), bridge: '#c9a04a', thin: true },
  { lens: (x, y) => `<path d="M${x - 4} ${y - 2.6}H${x + 4}Q${x + 4} ${y + 3.8} ${x} ${y + 3.6}Q${x - 4} ${y + 3.8} ${x - 4} ${y - 2.6}Z" fill="url(#ofg-lens)" fill-opacity=".85" stroke="#c9a04a" stroke-width="1"/>`, bridge: '#c9a04a', double: true },
  { lens: (x, y) => `<path d="M${x - 4} ${y - 1}Q${x - 5} ${y - 4.4} ${x - 2} ${y - 2.6}H${x + 2}Q${x + 5} ${y - 4.4} ${x + 4} ${y - 1}Q${x + 3.4} ${y + 3.2} ${x} ${y + 3}Q${x - 3.4} ${y + 3.2} ${x - 4} ${y - 1}Z" ${frame('#c8323c', 1.5)}/>`, bridge: '#c8323c' },
  { lens: (x, y, k) => `<rect x="${x - 3.8}" y="${y - 2.8}" width="7.6" height="5.6" rx=".8" fill="${k ? '#3fc8e8' : '#e8473f'}" fill-opacity=".8" stroke="#f5f1e8" stroke-width="1.6"/>`, bridge: '#f5f1e8', frameOut: true },
  { lens: () => '', one: (v) => (v === 'up' ? '' : `<circle cx="${v === 'side' ? 17 : 28.5}" cy="21.5" r="3.6" fill="#e8f6ff" fill-opacity=".4" stroke="#c9a04a" stroke-width="1.4"/><path d="M${v === 'side' ? 20 : 31.5} 23Q${v === 'side' ? 24 : 33} 28 ${v === 'side' ? 22 : 31} 33" stroke="#c9a04a" stroke-width=".8" fill="none"/>`) },
  { lens: (x, y) => petals(8, 3.4, 2.8, '#fff')(x, y) + `<circle cx="${x}" cy="${y}" r="3.4" fill="#f2c94c" fill-opacity=".35" stroke="#e0a520" stroke-width="1.3"/>`, bridge: '#e0a520' },
  { lens: (x, y) => `<path d="${starPath(x, y, 4.6)}" fill="#f6d34a" fill-opacity=".55" stroke="#d6941a" stroke-width="1.3" stroke-linejoin="round"/>`, bridge: '#d6941a' },
  { lens: () => '', one: (v) => (v === 'side' ? `<rect x="10.5" y="15.5" width="11" height="10" rx="4" fill="#9fe0f2" fill-opacity=".55" stroke="#2a6fb0" stroke-width="2.2"/><path d="M10 22v-12q0-3 3-3" stroke="#f2c94c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
    : `<path d="M13.5 18Q13.5 15.5 16 15.5H32Q34.5 15.5 34.5 18V23Q34.5 26.5 31 26.5H27L24 24L21 26.5H17Q13.5 26.5 13.5 23Z" fill="#9fe0f2" fill-opacity=".55" stroke="#2a6fb0" stroke-width="2.2"/><path d="M36 24V9q0-3-3-3" stroke="#f2c94c" stroke-width="2.2" fill="none" stroke-linecap="round"/>`), strap: '#2a6fb0' },
  { lens: () => '', one: (v) => (v === 'side' ? `<path d="M11 19Q16 17 30 19L29 23Q16 25 11.5 23Z" fill="url(#ofg-sport)" stroke="#2a2a30" stroke-width="1.3"/>` : `<path d="M12 19Q24 15 36 19L35 23Q30 25.5 26 23.5L24 22.5L22 23.5Q18 25.5 13 23Z" fill="url(#ofg-sport)" stroke="#2a2a30" stroke-width="1.3"/>${line('M15 19.5l4-1', '#fff', 1, 0.8)}`) },
  { lens: (x, y) => petals(10, 3.2, 3, '#f6c33b')(x, y) + `<circle cx="${x}" cy="${y}" r="3.2" fill="#5a3418" fill-opacity=".8" stroke="#3a200e" stroke-width="1"/>`, bridge: '#e0a520' },
  { lens: ring(3.7, '#8a8f98', 'url(#ofg-mirror)', 1.3), bridge: '#8a8f98' },
  { lens: (x, y) => `<circle cx="${x}" cy="${y}" r="3.9" fill="#f2c060" fill-opacity=".35" stroke="#a8742a" stroke-width="2"/><circle cx="${x}" cy="${y}" r="2.7" fill="none" stroke="#5a3418" stroke-width=".7"/>` + [0, 90, 180, 270].map((a) => `<circle cx="${x}" cy="${y - 3.9}" r=".6" fill="#5a3418" transform="rotate(${a} ${x} ${y})"/>`).join(''), bridge: '#a8742a', gear: true },
  { lens: (x, y) => [0, 90, 180, 270].map((a) => `<circle cx="${x}" cy="${y - 2}" r="2.1" transform="rotate(${a} ${x} ${y})" fill="#7fc04a" fill-opacity=".7" stroke="#3f7a2a" stroke-width=".9"/>`).join(''), bridge: '#3f7a2a' },
  { lens: (x, y) => ring(3.5, '#d8d0c0', 'none', 0.9)(x, y) + Array.from({ length: 8 }, (_, k) => `<circle cx="${x}" cy="${y - 3.6}" r=".95" transform="rotate(${k * 45} ${x} ${y})" fill="#fffaf0" stroke="#b8b0a0" stroke-width=".4"/>`).join(''), bridge: '#d8d0c0' },
  { lens: (x, y) => petals(6, 2.2, 3.4, '#f49ac1')(x, y) + `<circle cx="${x}" cy="${y}" r="2.8" fill="#ffe4ee" fill-opacity=".55" stroke="#d0608a" stroke-width="1.1"/>`, bridge: '#d0608a' },
  // 21–25
  { lens: (x, y) => `<path d="M${x - 4.2} ${y - 2}L${x - 1} ${y - 3.6}L${x + 4} ${y - 2.6}L${x + 3.4} ${y + 2.4}L${x - 0.6} ${y + 3.6}L${x - 4} ${y + 1.6}Z" fill="url(#ofg-frost)" fill-opacity=".85" stroke="#5aa8d0" stroke-width="1.3" stroke-linejoin="round"/>`, bridge: '#5aa8d0', fx: (v) => (v === 'up' ? '' : snow([[v === 'side' ? 12 : 14, 16, 1.5], [v === 'side' ? 21 : 34, 16, 1.5]]) + sparkle([[v === 'side' ? 20 : 31, 25, 1]], '#e8fbff')) },
  { lens: ring(3.8, '#b07a12', 'url(#ofg-gold)', 2.2), bridge: '#d9a020', fx: (v) => (v === 'up' ? '' : sparkle([[v === 'side' ? 13 : 16, 17, 1.2], [v === 'side' ? 21 : 33, 25, 1.4]], '#fff8d0')) },
  { lens: (x, y, k) => flame(x - 2, y - 2.6, 4.6, 1.6, k * 2) + flame(x + 1.6, y - 2.6, 5.6, 1.8, k * 2 + 1) + `<circle cx="${x}" cy="${y}" r="3.6" fill="#ff8a2a" fill-opacity=".7" stroke="#b8321e" stroke-width="1.4"/>`, bridge: '#b8321e' },
  { lens: (x, y) => `<path d="${hexPath(x, y, 4)}" fill="url(#ofg-crystal)" fill-opacity=".8" stroke="#6f9fd0" stroke-width="1.2" stroke-linejoin="round"/><path d="M${x - 2} ${y - 3.4}L${x + 1} ${y}L${x - 2} ${y + 3.4}" stroke="#6f9fd0" stroke-width=".6" fill="none"/>`, bridge: '#6f9fd0', fx: (v) => (v === 'up' ? '' : sparkle([[v === 'side' ? 14 : 17, 18, 1.2], [v === 'side' ? 20 : 31, 18.5, 1.4]], '#fff')) },
  { lens: (x, y) => `<circle cx="${x}" cy="${y}" r="3.8" fill="url(#ofg-nebula)" stroke="#2c2266" stroke-width="1.4"/>` + stars([[x - 1.4, y - 1, 0.55], [x + 1.2, y + 1.2, 0.5], [x + 0.6, y - 2, 0.4]]), bridge: '#2c2266', fx: (v) => (v === 'up' ? '' : sparkle([[v === 'side' ? 21 : 33.5, 17, 1.1]])) },
];

function glassesSVG(item, v) {
  let s = '';
  if (v === 'up') {
    if (item.strap) s = `<path d="M12 21Q24 24 36 21" stroke="${item.strap}" stroke-width="2.2" fill="none"/>`;
  } else if (item.one) {
    s = item.one(v);
  } else if (v === 'side') {
    s = item.lens(17, 21, 0) + `<path d="M${item.frameOut ? 21 : 20.5} 20.5L31 19.5" stroke="${item.bridge ?? '#3a2a1a'}" stroke-width="${item.thin ? 0.8 : 1.3}"/>` + (item.gear ? `<circle cx="27" cy="19.8" r="1.7" fill="#c99a4a" stroke="#5a3418" stroke-width=".6"/>` : '');
  } else {
    const b = item.bridge ?? '#3a2a1a';
    s = `<path d="M22.8 ${item.double ? 19.6 : 21.3}h2.4" stroke="${b}" stroke-width="${item.thin ? 0.8 : 1.4}"/>` + (item.double ? `<path d="M22.8 21.6h2.4" stroke="${b}" stroke-width="1"/>` : '')
      + item.lens(19.5, 21.5, 0) + item.lens(28.5, 21.5, 1) + (item.gear ? `<circle cx="35" cy="19" r="1.8" fill="#c99a4a" stroke="#5a3418" stroke-width=".6"/>` : '');
    if (item.strap) s = `<path d="M12 21h2M34 21h2" stroke="${item.strap}" stroke-width="2.2"/>` + s;
  }
  return s + (item.fx ? item.fx(v) : '');
}

const row = (id) => (id ? Number(id.split('-')[1]) - 1 : -1);

/**
 * Các lớp phần đầu theo hướng nhìn.
 * @param {'down'|'up'|'side'} v
 * @param {{ hair?: string|null, hat?: string|null, glasses?: string|null }} eq
 * @param {string} defaultHair màu tóc khi chưa chọn kiểu tóc
 */
export function headParts(v, eq, defaultHair) {
  const h = row(eq.hair);
  const hairFn = h >= 0 ? HAIR[h] : short(defaultHair);
  const hair = hairFn(v);
  const hr = row(eq.hat);
  const coversTop = hr >= 0 && !OPEN_HATS.has(hr + 1);
  const gr = row(eq.glasses);
  const fx = (r) => (r >= 20 ? ` fx-row${r + 1}` : '');
  return {
    hairBehind: hair.behind ? `<g data-slot="hair" class="hair-back${fx(h)}">${hair.behind}</g>` : '',
    hairFront: `<g data-slot="hair" class="${fx(h).trim()}">${hair.front}${hair.top && !coversTop ? hair.top : ''}</g>`,
    glasses: gr >= 0 ? `<g data-slot="glasses" class="${fx(gr).trim()}">${glassesSVG(G[gr], v)}</g>` : '',
    hat: hr >= 0 ? `<g data-slot="hat" class="${fx(hr).trim()}">${HATS[hr](v)}</g>` : '',
  };
}
