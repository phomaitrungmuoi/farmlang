// Trang phục phần thân (B-18): 25 áo, 25 quần/váy, vẽ riêng từng món theo tên GDD.
// Thân: hình chữ nhật (14, 30)–(34, 46); tay trái x 10–16, tay phải x 32–38, y 32–44; chân y 46–59.
// Mỗi món là hàm (v) với v = 'down' | 'up' | 'side'. player.js ghép các phần theo thứ tự lớp.
import { L, SW, THIN, P, line, flower, sparkle, snow, flame, stars } from './outfit-head.js';

const T = (c, a = SW) => `<rect x="14" y="30" width="20" height="16" rx="6" fill="${c}" ${a}/>`;
const NECK = '<path d="M20 31q4 4 8 0" fill="none" stroke="#4a2c17" stroke-width="1.2" opacity=".5"/>';
const dots = (pts, r, c) => pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`).join('');
const buttons = (x, ys, c = '#f5f1e8') => ys.map((y) => `<circle cx="${x}" cy="${y}" r=".9" fill="${c}" stroke="${L}" stroke-width=".5"/>`).join('');
const front = (v) => v === 'down';

// ---------- Áo choàng (lá, sương giá, tinh vân) ----------
function cape(v, fill, a, deco = {}) {
  if (v === 'up') return { over: P('M10 30Q24 26 38 30L40 50Q24 53 8 50Z', fill, a) + (deco.up ?? '') };
  if (v === 'side') return { back: P('M21 30Q30 27 36 31L39 50Q30 52 22 49Z', fill, a) + (deco.side ?? '') };
  return {
    over: P('M8 31Q12 28.5 17 30L18.5 47Q12 49.5 7 47Z', fill, a) + P('M40 31Q36 28.5 31 30L29.5 47Q36 49.5 41 47Z', fill, a) + (deco.down ?? ''),
  };
}

// ================= ÁO =================
// Kết quả: { torso, sleeve: { c, len: 'long'|'short'|'none', wide?, x?(ax) }, over?, back? }
const TOPS = [
  (v) => ({ torso: T('#f5f1e8') + (front(v) ? NECK + `<rect x="27" y="35" width="4" height="4" rx="1" fill="none" ${THIN} opacity=".6"/>` : ''), sleeve: { c: '#f5f1e8', len: 'short' } }),
  (v) => {
    const plaid = line('M14.5 35H33.5M14.5 40H33.5M19 30.5V45.5M24 30.5V45.5M29 30.5V45.5', '#6a1a14', 1.2, 0.55) + line('M14.5 37.5H33.5M21.5 30.5V45.5M26.5 30.5V45.5', '#f5c0a0', 0.6, 0.6);
    return {
      torso: T('#c8453c') + plaid + (front(v) ? P('M19 30L22 34.5L24 31.5L26 34.5L29 30Z', '#a8302a', THIN) + buttons(24, [36, 39.5, 43]) : ''),
      sleeve: { c: '#c8453c', len: 'long', x: (ax) => line(`M${ax + 0.5} 36H${ax + 5.5}M${ax + 0.5} 40H${ax + 5.5}`, '#6a1a14', 1, 0.55) },
    };
  },
  (v) => ({
    torso: T('#9aa0a6') + (v === 'up' ? P('M16 30.5Q24 28 32 30.5L30 38Q24 40.5 18 38Z', '#868c92', THIN)
      : front(v) ? `<path d="M16 31Q24 37.5 32 31" stroke="#7a8086" stroke-width="2.4" fill="none"/>` + P('M18 39.5H30L28.5 45H19.5Z', '#868c92', THIN) + line('M22 34v4M26 34v4', '#f5f1e8', 0.9, 1)
        : P('M28 30.5Q34 31 33 37L29 36Z', '#868c92', THIN)),
    sleeve: { c: '#9aa0a6', len: 'long', x: (ax) => `<rect x="${ax}" y="41.5" width="6" height="2.5" rx="1.2" fill="#868c92"/>` },
  }),
  (v) => ({
    torso: `<rect x="14" y="30" width="20" height="8" rx="5" fill="#f1c6a0" ${SW}/>` + P(v === 'side' ? 'M17 46V33Q17 30.5 20 30.5H28Q31 30.5 31 33V46Z' : 'M16.5 46V34Q16.5 30.5 19 30.5H20.5Q24 35.5 27.5 30.5H29Q31.5 30.5 31.5 34V46Z', '#fbfbf7') + line('M17 44.5H31', '#3a8fd0', 1.4, 0.9),
    sleeve: { c: '#f1c6a0', len: 'none' },
  }),
  () => ({
    torso: T('#d9a441') + line('M18 36V45M22 36V45M26 36V45M30 36V45', '#a8741e', 0.8, 0.6) + `<rect x="18.5" y="29.5" width="11" height="5.4" rx="2.6" fill="#c08e2e" ${SW}/>` + line('M21 31V34.5M24 31V34.5M27 31V34.5', '#8a5e18', 0.7, 0.7),
    sleeve: { c: '#d9a441', len: 'long', x: (ax) => `<rect x="${ax}" y="41" width="6" height="3" rx="1.2" fill="#c08e2e"/>` },
  }),
  (v) => ({
    torso: T('#5f84b5') + (front(v) ? P('M21.5 30.5H26.5V45.5H21.5Z', '#f5f1e8', THIN) + P('M21.5 30.5L18.5 35.5L21.5 37Z', '#4a6fa0', THIN) + P('M26.5 30.5L29.5 35.5L26.5 37Z', '#4a6fa0', THIN)
      + `<rect x="16" y="36" width="4.5" height="3.5" rx=".6" fill="none" stroke="#f5f1e8" stroke-width=".7" stroke-dasharray="1 .8"/><rect x="27.5" y="36" width="4.5" height="3.5" rx=".6" fill="none" stroke="#f5f1e8" stroke-width=".7" stroke-dasharray="1 .8"/>`
      : line('M15 40H33M24 31V40', '#f5f1e8', 0.7, 0.7)),
    sleeve: { c: '#5f84b5', len: 'long', x: (ax) => line(`M${ax + 0.5} 41.5H${ax + 5.5}`, '#f5f1e8', 0.7, 0.8) },
  }),
  (v) => ({
    torso: P('M14 36Q14 30 20 30H28Q34 30 34 36V48.5H14Z', '#7a4a32') + (front(v) ? NECK + line('M24 32.5V48', '#3a200e', 0.8, 0.6) + buttons(24, [34.5, 37.5, 40.5, 43.5], '#e8d8b8')
      + line('M16 43.5h5v4M27 43.5h5v4', '#3a200e', 0.8, 0.6) : '') + line('M14.5 45.5V48.5M33.5 45.5V48.5', '#3a200e', 0.9, 0.7),
    sleeve: { c: '#7a4a32', len: 'long', wide: true },
  }),
  (v) => ({
    torso: T('#3fa87a') + (front(v) ? P('M19 30L21.5 34.5L24 31.5Z', '#2f8a62', THIN) + P('M29 30L26.5 34.5L24 31.5Z', '#2f8a62', THIN) + line('M24 31.5V37', L, 0.8, 0.6) + buttons(24, [33.5, 35.8], '#fff') + dots([[29.5, 37]], 0.9, '#f2c94c') : ''),
    sleeve: { c: '#3fa87a', len: 'short', x: (ax) => `<rect x="${ax}" y="35.6" width="6" height="1.4" fill="#2f8a62"/>` },
  }),
  (v) => ({
    torso: T('#b9a3e0') + (front(v) ? NECK + P('M19.5 36.5L20.5 33L22.5 35ZM28.5 36.5L27.5 33L25.5 35Z', '#fff8ec', THIN) + `<ellipse cx="24" cy="39" rx="5" ry="4" fill="#fff8ec" ${THIN}/>`
      + dots([[22, 38.6], [26, 38.6]], 0.7, L) + P('M23.3 40.2h1.4l-.7.8Z', '#f49ac1', 'stroke="none"') + line('M18 39.5h3M18 41l3-.5M27 39.5h3M27 40.5l3 .5', L, 0.5, 0.7) : ''),
    sleeve: { c: '#b9a3e0', len: 'short' },
  }),
  (v) => ({
    torso: T('#f5f1e8') + (v === 'up' ? T('#d27c8a') + line('M15 42H33', '#a85a68', 0.8, 0.8)
      : P(v === 'side' ? 'M14 36Q14 30 20 30H30V46H14Z' : 'M14 36Q14 30 20 30H22L22.5 46H14Z', '#d27c8a') + (front(v) ? P('M34 36Q34 30 28 30H26L25.5 46H34Z', '#d27c8a') + buttons(22.2, [35, 38.5, 42], '#f5f1e8') : '')
        + line('M16 43H22M26 43H32', '#a85a68', 0.8, 0.8)),
    sleeve: { c: '#d27c8a', len: 'long', x: (ax) => line(`M${ax + 0.5} 41.5H${ax + 5.5}`, '#a85a68', 0.8, 0.8) },
  }),
  (v) => ({
    torso: T('#2fa3b8') + P('M14.2 37L24 41L33.8 37V40.5L24 44.5L14.2 40.5Z', '#f5f1e8', 'stroke="none"') + (front(v) ? line('M24 31V46', '#1a6a7a', 1, 0.8) + `<path d="M19 30.5Q24 33.5 29 30.5" stroke="#1f8090" stroke-width="2.2" fill="none"/>` : ''),
    sleeve: { c: '#2fa3b8', len: 'long', x: (ax) => `<rect x="${ax}" y="37" width="6" height="2.2" fill="#f5f1e8"/>` },
  }),
  (v) => ({
    torso: T('#f08a4a') + [[17.5, 34], [30, 36], [21, 41.5], [28, 42.5], [24, 37]].map(([x, y]) => flower(x, y, 1.2, '#fff8ec', '#f2c94c')).join('')
      + (front(v) ? P('M19 30L21.5 34L24 31.5Z', '#d8703a', THIN) + P('M29 30L26.5 34L24 31.5Z', '#d8703a', THIN) : ''),
    sleeve: { c: '#f08a4a', len: 'short', x: (ax) => flower(ax + 3, 34.5, 0.9, '#fff8ec', '#f2c94c') },
  }),
  (v) => ({
    torso: T('#f5f1e8') + (v === 'up' ? line('M16 31L31 45M32 31L17 45', '#5e8a3a', 1.6, 1) + P('M21 40h6l-3 2.5Z', '#5e8a3a', THIN)
      : v === 'side' ? P('M14 33H22V51H14Z', '#5e8a3a') + line('M22 33L26 30', '#5e8a3a', 1.4, 1)
        : P('M17.5 32.5H30.5V51H17.5Z', '#5e8a3a') + line('M18 32.5L20 30M30 32.5L28 30', '#5e8a3a', 1.4, 1) + `<rect x="26.5" y="38" width="1.8" height="5" rx=".8" fill="#9a6a3a" ${THIN}/>` + P('M19 42H29V47.5H19Z', '#4f7a32', THIN) + line('M14.5 41.5L17.5 41.5M30.5 41.5H33.5', '#5e8a3a', 1.4, 1)),
    sleeve: { c: '#f5f1e8', len: 'short' },
  }),
  (v) => ({
    torso: T('#2d3a6b') + `<rect x="14.5" y="43" width="19" height="3" fill="#f1e6c8"/>` + line('M14.5 44.5H33.5', '#c8323c', 0.8, 1)
      + (front(v) ? `<rect x="16.5" y="33.5" width="5" height="6" rx="1" fill="#f1e6c8" ${THIN}/><path d="M18 38.5V35H20.5M18 36.8H20" stroke="#c8323c" stroke-width="1.1" fill="none"/>` + buttons(24, [33, 36.5, 40], '#f1e6c8')
        : v === 'up' ? `<path d="M20 34H28V36H25.5V40H22.5V36H20Z" fill="#f1e6c8"/>` : ''),
    sleeve: { c: '#f1e6c8', len: 'long', x: (ax) => `<rect x="${ax}" y="40" width="6" height="1" fill="#2d3a6b"/><rect x="${ax}" y="42" width="6" height="1" fill="#c8323c"/>` },
  }),
  () => ({
    torso: T('#9cc8e8') + [[18, 35], [29, 34], [24, 40.5], [17.5, 42.5], [30.5, 42]].map(([x, y]) => flower(x, y, 1.3, '#fff', '#f2c94c')).join('') + line('M15 44.5H33', '#6a98b8', 0.8, 0.8),
    sleeve: { c: '#9cc8e8', len: 'long', x: (ax) => flower(ax + 3, 37, 1, '#fff', '#f2c94c') },
  }),
  (v) => ({
    torso: T('#2a2a30') + (front(v) ? P('M21.5 30.5H25.5L24.5 38H22Z', '#f5f1e8', THIN) + line('M21.5 30.5L17.5 35.5L21 37.5L22 46', '#55555f', 1.2, 1) + line('M27 30.5L30.5 35.5L27 37.5L26 46', '#55555f', 1.2, 1) + line('M28 32L25 46', '#d8d8de', 1, 1) + dots([[18.5, 34.5], [29.5, 34.5]], 0.6, '#d8d8de')
      : line('M14.5 37H33.5', '#55555f', 1, 0.9)),
    sleeve: { c: '#2a2a30', len: 'long', x: (ax) => line(`M${ax + 3} 39V43.5`, '#d8d8de', 0.8, 1) },
  }),
  (v) => ({
    torso: P(v === 'side' ? 'M14 36Q14 30 20 30H28Q34 30 34 36V44L35 58H24.5V46H23.5V58H13L14 44Z' : 'M14 36Q14 30 20 30H28Q34 30 34 36V44L32 58H16L14 44Z', '#c8323c')
      + [[18, 36], [29, 39], [21, 49], [27, 53], [24, 42]].map(([x, y]) => flower(x, y, 0.9, '#f2c94c', '#fff3a6')).join('') + `<rect x="20" y="29.5" width="8" height="3.6" rx="1" fill="#a8232c" ${THIN}/>`
      + (front(v) ? line('M24 32.5Q28 34 30 32', '#f2c94c', 0.8, 1) : ''),
    sleeve: { c: '#c8323c', len: 'long' },
  }),
  (v) => ({
    torso: T('#f4ede0') + line('M15 35q2-2 4 0q2-2 4 0M25 42q2-2 4 0q2-2 4 0M16 44q2-2 4 0', '#3a6fb0', 0.9, 0.9)
      + (front(v) ? line('M20 30.5L26 39.5M28 30.5L23.5 37', '#3a6fb0', 1.4, 1) : '') + `<rect x="14.2" y="39" width="19.6" height="4" fill="#c8323c" ${THIN}/>` + (v !== 'side' ? `<rect x="22" y="38.4" width="4" height="5.2" rx="1" fill="#a8232c" ${THIN}/>` : ''),
    sleeve: { c: '#f4ede0', len: 'long', wide: true, x: (ax) => line(`M${ax - 0.5} 42.5H${ax + 6.5}`, '#3a6fb0', 1.2, 1) },
  }),
  (v) => {
    const leaves = (pts) => pts.map(([x, y]) => `<path d="M${x - 2.4} ${y}q2.4-2.6 4.8 0q-2.4 2.6-4.8 0Z" fill="#7fae4a" stroke="#3f6a2a" stroke-width=".5"/>`).join('');
    return {
      torso: T('#e6dcc0') + (front(v) ? `<path d="M24 30q-3 2 0 4q3-2 0-4Z" fill="#7fae4a" ${THIN}/>` : ''),
      sleeve: { c: '#e6dcc0', len: 'long' },
      ...cape(v, '#5e8a3a', 'stroke="#3f6a2a" stroke-width="1.4" stroke-linejoin="round"', {
        down: leaves([[12, 34], [12.5, 40], [13, 45], [36, 34], [35.5, 40], [35, 45]]),
        up: leaves([[16, 34], [24, 33], [32, 34], [14, 41], [20, 40], [28, 40], [34, 41], [17, 47], [24, 47], [31, 47]]),
        side: leaves([[29, 34], [33, 40], [30, 46]]),
      }),
    };
  },
  (v) => ({
    torso: T('#f5f1e8') + (v === 'up' ? T('url(#ofg-velvet)') + line('M18 33h12', '#d9a020', 0.8, 0.8)
      : P(v === 'side' ? 'M14 36Q14 30 20 30H30V46H14Z' : 'M14 36Q14 30 19 30L24 40L29 30Q34 30 34 36V46H14Z', 'url(#ofg-velvet)') + (front(v) ? buttons(24, [41.5, 44], '#f2c94c') + P('M21 33l3 1.2l3-1.2v2.6l-3-1.2l-3 1.2Z', '#2a2a30', THIN) : '')),
    sleeve: { c: '#f5f1e8', len: 'long' },
  }),
  // 21–25
  (v) => ({
    torso: T('#dff3fb') + (front(v) ? snow([[24, 39, 2.2]]) : ''),
    sleeve: { c: '#dff3fb', len: 'long' },
    ...cape(v, 'url(#ofg-frost)', 'stroke="#5aa8d0" stroke-width="1.4" stroke-linejoin="round"', {
      down: P('M15 30q2-2 4 0q2-2 4 0q2-2 4 0q2-2 4 0q2-2 2 1q-9 3-18 0q0-3 2-1Z', '#fff', 'stroke="#9ccfe6" stroke-width=".8"') + snow([[11.5, 40, 1.6], [36.5, 38, 1.6]]) + sparkle([[9, 33, 1.2], [39, 45, 1.1]], '#e8fbff'),
      up: snow([[17, 37], [30, 41], [23, 47, 1.5]]) + sparkle([[33, 33, 1.2], [13, 46, 1.1]], '#e8fbff'),
      side: snow([[32, 40, 1.6]]) + sparkle([[36, 46, 1.1]], '#e8fbff'),
    }),
  }),
  (v) => ({
    torso: T('url(#ofg-gold)', 'stroke="#8a5a10" stroke-width="1.5" stroke-linejoin="round"') + line('M15 38H33M15 42H33', '#8a5a10', 0.9, 0.8) + (front(v) ? P('M24 32L27 35L24 38L21 35Z', '#e8473f', 'stroke="#8a5a10" stroke-width=".8"') : '')
      + sparkle([[17, 33, 1.2], [31, 41, 1.3]], '#fff8d0'),
    sleeve: { c: '#c9a040', len: 'long', x: (ax) => line(`M${ax + 0.5} 37H${ax + 5.5}M${ax + 0.5} 40H${ax + 5.5}`, '#8a5a10', 0.7, 0.8) },
    over: v === 'side' ? '<ellipse cx="24" cy="32.5" rx="5" ry="3.4" fill="url(#ofg-gold)" stroke="#8a5a10" stroke-width="1.3"/>'
      : '<ellipse cx="13" cy="32.5" rx="5" ry="3.4" fill="url(#ofg-gold)" stroke="#8a5a10" stroke-width="1.3"/><ellipse cx="35" cy="32.5" rx="5" ry="3.4" fill="url(#ofg-gold)" stroke="#8a5a10" stroke-width="1.3"/>',
  }),
  (v) => ({
    back: '<rect class="fx-pulse" x="11" y="27.5" width="26" height="21" rx="9" fill="#9dff7a" opacity=".35"/>',
    torso: T('#2e3440') + '<path d="M15 35.5H33M15 41H33" stroke="#9dff7a" stroke-width="1.8"/><path class="fx-pulse" d="M15 35.5H33M15 41H33" stroke="#e6ffd8" stroke-width=".7"/>' + (front(v) ? '<path d="M24 31V46" stroke="#5ef0ff" stroke-width="1.2"/>' : ''),
    sleeve: { c: '#2e3440', len: 'long', x: (ax) => `<path d="M${ax + 3} 33V43" stroke="#9dff7a" stroke-width="1.4"/>` },
  }),
  () => ({
    torso: T('url(#ofg-crystal)', 'stroke="#6f9fd0" stroke-width="1.4" stroke-linejoin="round"') + line('M14.5 36L20 31L24 38L28 31L33.5 36M14.5 36L24 46L33.5 36M20 31L19 46M28 31L29 46', '#6f9fd0', 0.7, 0.8)
      + sparkle([[18, 35, 1.2], [29, 41, 1.4], [24, 33, 0.9]], '#fff'),
    sleeve: { c: 'url(#ofg-crystal)', len: 'long', x: (ax) => line(`M${ax + 0.5} 35L${ax + 5.5} 39`, '#6f9fd0', 0.6, 0.8) },
  }),
  (v) => ({
    torso: T('#2c2266') + stars([[19, 36], [28, 40], [24, 44, 0.6]]),
    sleeve: { c: '#2c2266', len: 'long' },
    ...cape(v, 'url(#ofg-nebula)', 'stroke="#1c1450" stroke-width="1.4" stroke-linejoin="round"', {
      down: P('M16 31Q24 26 32 31L30 28Q24 25 18 28Z', '#7a4fc9', 'stroke="#1c1450" stroke-width="1"') + stars([[11, 36], [13, 43], [36, 34], [35, 42], [10, 46, 0.5]]) + sparkle([[12, 39, 1.1], [37, 46, 1]]),
      up: stars([[15, 35], [22, 40], [31, 36], [27, 46], [17, 47], [34, 44, 0.5]]) + sparkle([[24, 34, 1.3], [12, 44, 1]]),
      side: stars([[30, 37], [35, 44], [27, 46]]) + sparkle([[33, 34, 1.1]]),
    }),
  }),
];

// ================= QUẦN / VÁY =================
// Kết quả: { leg: { c, to, wide?, shoe?, boot?, x?(lx) }, hip, bib? }; leg.to là đáy ống quần.
const WX = (v) => (v === 'side' ? [18, 30] : [15, 33]);
const waist = (v, c, extra = '') => { const [a, b] = WX(v); return P(`M${a} 43H${b}L${b + 0.6} 47.6H${a - 0.6}Z`, c) + extra; };
const skirt = (v, c, y, flare, a = SW) => { const [l, r] = WX(v); const f = v === 'side' ? flare * 0.6 : flare; return P(`M${l} 43H${r}L${r + f} ${y}H${l - f}Z`, c, a); };
const SHORTS = { down: 'M15 43H33L34.5 50H25.5L24 47.5L22.5 50H13.5Z', up: 'M15 43H33L34.5 50H25.5L24 47.5L22.5 50H13.5Z', side: 'M18 43H30L31.5 50H16.5Z' };
const pleats = (v, y) => (v === 'side' ? line(`M21 44L20.5 ${y}M24 44V${y}M27 44L27.5 ${y}`) : line(`M18 44L17 ${y}M21 44L20.5 ${y}M24 44V${y}M27 44L27.5 ${y}M30 44L31 ${y}`));
const belt = (v, c, buckle) => { const [a, b] = WX(v); return `<rect x="${a}" y="43" width="${b - a}" height="2" fill="${c}"/>` + (buckle && v !== 'up' ? `<rect x="${v === 'side' ? a + 1 : 22.6}" y="42.6" width="2.8" height="2.8" fill="none" stroke="${buckle}" stroke-width=".9"/>` : ''); };
const band = (v, c, h = 1.8) => { const [a, b] = WX(v); return `<rect x="${a}" y="43" width="${b - a}" height="${h}" fill="${c}"/>`; };

const BOTTOMS = [
  (v) => ({ leg: { c: '#c9a26a', to: 50 }, hip: P(SHORTS[v], '#c9a26a') + (front(v) ? line('M16.5 44.5l2.5 2.5M31.5 44.5l-2.5 2.5') : '') + line(v === 'side' ? 'M17 48.6H31' : 'M14 48.6H22.8M25.2 48.6H34', '#8a6a3a', 0.8, 0.8) }),
  (v) => ({ leg: { c: '#4a6fa5', to: 57.5, x: (lx) => line(`M${lx + 1.3} 48V56.5`, '#cfe0f5', 0.6, 0.7) + line(`M${lx} 55.5H${lx + 7}`, '#2f4f80', 0.8, 0.8) }, hip: waist(v, '#4a6fa5', front(v) ? line('M17 44.5q2 2.5 4 0M27 44.5q2 2.5 4 0', '#cfe0f5', 0.6, 0.8) + line('M24 43V47.5', '#2f4f80', 0.8, 0.8) : '') }),
  (v) => ({ leg: { c: '#6d7178', to: 57.5, x: (lx) => `<rect x="${lx}" y="54.5" width="7" height="3" rx="1" fill="#4d5056"/>` }, hip: waist(v, '#6d7178', front(v) ? line('M23 44v3.5M25 44v3.5', '#f5f1e8', 0.8, 1) : '') }),
  (v) => ({ hip: skirt(v, '#3a4a8a', 53, 3) + pleats(v, 53) + line(v === 'side' ? 'M18 44.6H30' : 'M15 44.6H33', '#f2c94c', 0.8, 0.8) }),
  (v) => ({
    leg: { c: '#5a86b8', to: 57.5, x: (lx) => `<rect x="${lx}" y="54.5" width="7" height="3" rx="1" fill="#82a8d0"/>` }, hip: waist(v, '#5a86b8'),
    bib: v === 'up' ? line('M17.5 30.5L30.5 44M30.5 30.5L17.5 44', '#5a86b8', 2.2, 1)
      : v === 'side' ? P('M18 35H26V44H18Z', '#5a86b8') + line('M22 35L25 30.5', '#5a86b8', 2, 1)
        : P('M18 34H30V44H18Z', '#5a86b8') + line('M19 34L17.5 30.5M29 34L30.5 30.5', '#5a86b8', 2, 1) + buttons(19, [34.6]) + buttons(29, [34.6]) + P('M21 37H27V41.5H21Z', '#4a76a8', THIN),
  }),
  (v) => ({ hip: skirt(v, '#f6c6d0', 54, 3.5) + dots([[17, 46], [21, 50], [25, 46.5], [29, 50.5], [31, 46], [19, 52.5], [27, 53]].filter(([x]) => v !== 'side' || (x > 18 && x < 30)), 0.7, '#e0607a') + dots([[19, 47.5], [23, 52], [28, 48]], 0.6, '#fff') }),
  (v) => ({ leg: { c: '#d8c6a6', to: 58.5, wide: true, x: (lx) => line(`M${lx + 3.5} 49V58`, '#a8946e', 0.6, 0.8) }, hip: waist(v, '#d8c6a6') }),
  (v) => ({ leg: { c: '#6b7a45', to: 57.5, x: (lx) => `<rect x="${lx + 0.6}" y="49.5" width="4" height="3.6" rx=".6" fill="#5a6a38" ${THIN}/>` }, hip: waist(v, '#6b7a45', belt(v, '#3a3a2a')) }),
  (v) => ({ hip: skirt(v, '#4a6fa5', 51.5, 1.6) + line(v === 'side' ? 'M18 50.5H31' : 'M14 50.5H34M24 43V51', '#cfe0f5', 0.6, 0.8) + (front(v) ? buttons(24, [44.5], '#d9a020') : '') }),
  (v) => ({ leg: { c: '#e08a6a', to: 53.5, x: (lx) => line(`M${lx} 52H${lx + 7}`, '#b8654a', 0.8, 0.8) }, hip: waist(v, '#e08a6a') }),
  (v) => ({ hip: skirt(v, '#3f8f8a', 60, 4.5) + (v === 'side' ? line('M22 46Q21 53 20 59M27 46Q28 53 29 59', '#2a6a66', 0.8, 0.8) : line('M19 46Q18 53 16 59M24 46V59M29 46Q30 53 32 59', '#2a6a66', 0.8, 0.8)) }),
  (v) => ({ leg: { c: '#3d4250', to: 58, x: (lx) => line(`M${lx + 3.5} 48V57.5`, '#6a7080', 0.7, 0.9) }, hip: waist(v, '#3d4250', belt(v, '#1e1e24', '#d9d0b0')) }),
  (v) => ({
    hip: P(v === 'side' ? 'M18 43H30Q34 47 34 51Q34 55 30 55Q24 57 18 55Q14 55 14 51Q14 47 18 43Z' : 'M15 43H33Q38 47 38.5 51Q38.5 55 33 55Q28 57 24 55Q20 57 15 55Q9.5 55 9.5 51Q10 47 15 43Z', '#f7a8c8')
      + line(v === 'side' ? 'M15 50q4 2 9 0q5 2 9 0' : 'M11 50q4 2.5 9 0q4 2.5 8 0q4 2.5 9 0', '#e078a8', 0.9, 0.9) + (v !== 'up' ? P('M21 44l3 1.5l3-1.5v3l-3-1.5l-3 1.5Z', '#e078a8', THIN) : ''),
  }),
  (v) => ({ leg: { c: '#8a7a5a', to: 52, shoe: '#3f7a3a', boot: true, x: (lx) => line(`M${lx - 0.4} 51.3H${lx + 7.4}`, '#2a5a2a', 1.4, 1) }, hip: waist(v, '#8a7a5a') }),
  (v) => ({
    hip: P(v === 'side' ? 'M18 43H30L35 49.5L32.5 50.5H15.5L13 49.5Z' : 'M16 43H32L40 49L36.5 50L38 51.5H10L11.5 50L8 49Z', '#ffd0e2', 'stroke="#e090b0" stroke-width="1.2" stroke-linejoin="round"')
      + P(v === 'side' ? 'M18 43H30L33 47.5H15Z' : 'M16 43H32L37 47.5H11Z', '#fbb6d2', 'stroke="#e090b0" stroke-width="1" stroke-linejoin="round"') + band(v, '#f49ac1', 2),
  }),
  (v) => ({ leg: { c: '#b8453c', to: 57.5, x: (lx) => line(`M${lx} 50H${lx + 7}M${lx} 54H${lx + 7}M${lx + 3.5} 46V57`, '#3a1410', 0.9, 0.7) }, hip: waist(v, '#b8453c', line(v === 'side' ? 'M24 43V47.5' : 'M19 43V47.5M29 43V47.5', '#3a1410', 0.9, 0.7)) }),
  (v) => {
    const leaf = (x, y, r) => `<path d="M${x - r} ${y}A${r} ${r * 0.8} 0 0 0 ${x + r} ${y}Z" fill="#6fae5a" stroke="#3f6a2a" stroke-width="1"/>` + line(`M${x} ${y}V${y + r * 0.7}M${x} ${y}l${-r * 0.6} ${r * 0.5}M${x} ${y}l${r * 0.6} ${r * 0.5}`, '#3f6a2a', 0.5, 0.8);
    const xs = v === 'side' ? [19, 24, 29] : [14, 19, 24, 29, 34];
    return { hip: skirt(v, '#7fbe6a', 50, 2.5) + xs.map((x) => leaf(x, 49.5, 3.4)).join('') + xs.slice(1).map((x) => leaf(x - 2.5, 46, 2.6)).join('') };
  },
  (v) => ({ leg: { c: '#26262c', to: 58, x: (lx) => line(`M${lx + 1.6} 48V56`, '#fff', 0.8, 0.35) }, hip: waist(v, '#26262c', belt(v, '#3a3a40', '#d8d8de')) }),
  (v) => {
    const [l, r] = WX(v); const n = v === 'side' ? 6 : 9;
    const petal = Array.from({ length: n }, (_, k) => { const x = l - 2 + (k * (r - l + 4)) / (n - 1); return `<path d="M${(x - 2).toFixed(1)} 45Q${x.toFixed(1)} 57 ${(x + 2).toFixed(1)} 45Z" fill="#f6c33b" ${THIN}/>`; }).join('');
    return { hip: petal + `<rect x="${l}" y="42.5" width="${r - l}" height="4" rx="1.2" fill="#7a4a20" ${THIN}/>` + dots([[l + 3, 44.5], [l + 6, 44.5], [r - 3, 44.5], [r - 6, 44.5]], 0.5, '#3a200e') };
  },
  (v) => ({ leg: { c: 'url(#ofg-silk)', to: 58.5, wide: true, x: (lx) => line(`M${lx + 1.5} 48Q${lx + 2.5} 53 ${lx + 1.5} 57`, '#fff', 0.8, 0.6) }, hip: waist(v, 'url(#ofg-silk)', band(v, '#8e5fd6')) }),
  // 21–25
  (v) => {
    const [l, r] = WX(v); const f = v === 'side' ? 2 : 3.5; const n = v === 'side' ? 6 : 8;
    const hem = Array.from({ length: n + 1 }, (_, i) => { const k = n - i; const x = l - f + (k * (r - l + 2 * f)) / n; return `L${x.toFixed(1)} ${k % 2 ? 56.5 : 53}`; }).join('');
    return { hip: P(`M${l} 43H${r}${hem}Z`, 'url(#ofg-frost)', 'stroke="#5aa8d0" stroke-width="1.3" stroke-linejoin="round"') + snow([[v === 'side' ? 22 : 20, 48, 1.6], [v === 'side' ? 27 : 29, 51, 1.3]]) + sparkle([[r + 1, 46, 1.1]], '#e8fbff') };
  },
  (v) => {
    const [l, r] = WX(v); const xs = v === 'side' ? [20, 24, 28] : [17, 21, 25, 29, 33];
    return { hip: skirt(v, 'url(#ofg-gold)', 54, 3, 'stroke="#8a5a10" stroke-width="1.4" stroke-linejoin="round"') + xs.map((x) => line(`M${x - 2} 48q2 2 4 0M${x - 2} 52q2 2 4 0`, '#8a5a10', 0.7, 0.8)).join('') + `<rect x="${l}" y="42.5" width="${r - l}" height="2.4" fill="#d9a020" stroke="#8a5a10" stroke-width=".8"/>` + sparkle([[l + 1, 50, 1.3], [r - 2, 47, 1.1]], '#fff8d0') };
  },
  (v) => ({ leg: { c: '#7a1a14', to: 57.5, x: (lx) => flame(lx + 2, 57, 6, 1.6, 0) + flame(lx + 5, 57, 8, 1.8, 1) }, hip: waist(v, '#7a1a14', band(v, '#ff8a2a', 1.6)) }),
  (v) => {
    const [l, r] = WX(v); const f = v === 'side' ? 2 : 3.5;
    return { hip: P(`M${l} 43H${r}L${r + f} 52L${r - 2} 55L24 53L${l + 2} 55L${l - f} 52Z`, 'url(#ofg-crystal)', 'stroke="#6f9fd0" stroke-width="1.3" stroke-linejoin="round"') + line(`M${l + 3} 43L${l + 2} 55M24 43V53M${r - 3} 43L${r - 2} 55M${l - f} 52L24 47L${r + f} 52`, '#6f9fd0', 0.7, 0.8) + sparkle([[l + 4, 48, 1.2], [r - 3, 50, 1.3]], '#fff') };
  },
  (v) => ({ hip: skirt(v, 'url(#ofg-nebula)', 56, 4, 'stroke="#1c1450" stroke-width="1.4" stroke-linejoin="round"') + stars(v === 'side' ? [[21, 48], [26, 52], [23, 54, 0.5]] : [[18, 47], [27, 49], [22, 53], [31, 54, 0.5], [15, 54, 0.5]]) + sparkle([[v === 'side' ? 28 : 30, 46, 1.1]]) }),
];

const row = (id) => (id ? Number(id.split('-')[1]) - 1 : -1);
const DEFAULT_TOP = () => ({ torso: T('#f5f1e8'), sleeve: { c: '#f5f1e8', len: 'long' } });
const DEFAULT_BOTTOM = (v) => ({ hip: P(v === 'side' ? SHORTS.side : 'M15 43h18l1 8h-8l-2-3l-2 3h-8z', '#c9a26a') });

/**
 * Các phần thân theo hướng nhìn.
 * @param {'down'|'up'|'side'} v
 * @param {{ top?: string|null, bottom?: string|null }} eq
 */
export function bodyParts(v, eq) {
  const t = row(eq.top); const b = row(eq.bottom);
  const fx = (r) => (r >= 20 ? `fx-row${r + 1}` : '');
  return {
    top: (t >= 0 ? TOPS[t] : DEFAULT_TOP)(v),
    bottom: (b >= 0 ? BOTTOMS[b] : DEFAULT_BOTTOM)(v),
    topClass: fx(t), bottomClass: fx(b),
  };
}
