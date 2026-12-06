// 12 giống mèo, tư thế ngồi (B-07). Mỗi giống khác dáng người, tai, mặt, lông và hoa văn.
// Khung 100×100, chân chạm đất ở y ≈ 90. Không dùng gradient/id.

const L = '#4a2c17';
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';

/** Viền lông xù: elip có n bướu lồi ra ngoài. */
function fluff(cx, cy, rx, ry, n) {
  const pts = Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry];
  });
  const r = ((Math.PI * (rx + ry)) / n) * 0.62;
  return `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)} ` +
    pts.map((_, i) => { const [x, y] = pts[(i + 1) % n]; return `A${r.toFixed(1)} ${r.toFixed(1)} 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)}`; }).join(' ') + 'Z';
}

// Dáng người: thân, hông, chân trước, đầu [cx, cy, rx, ry]
const BUILD = {
  normal: { body: 'M30 90 C24 74 30 56 50 54 C70 56 76 74 70 90Z', hx: 18, hy: 82, legTop: 68, head: [50, 40, 20, 17] },
  chubby: { body: 'M25 90 C17 72 27 53 50 51 C73 53 83 72 75 90Z', hx: 22, hy: 82, legTop: 70, head: [50, 39, 23, 18.5] },
  slim: { body: 'M34 90 C30 74 36 58 50 56 C64 58 70 74 66 90Z', hx: 15, hy: 83, legTop: 68, head: [50, 42, 17, 16] },
  tall: { body: 'M35 80 C31 66 37 50 50 48 C63 50 69 66 65 80Z', hx: 15, hy: 74, legTop: 60, head: [50, 34, 17, 15.5] },
};

function ears(type, [cx, cy, rx, ry], fur, inner) {
  const top = cy - ry;
  const xs = [cx - rx * 0.62, cx + rx * 0.62];
  if (type === 'fold') {
    // tai cụp: vạt tai nhỏ gập về phía trước
    return xs.map((x, i) => { const s = i ? -1 : 1;
      return `<path d="M${x - s * 6} ${top + 7} Q${x - s * 4} ${top - 3} ${x + s * 6} ${top + 2} Q${x + s} ${top + 5} ${x - s * 6} ${top + 7}Z" fill="${fur}" ${SW}/>`; }).join('');
  }
  const h = { big: 26, small: 11, tuft: 20 }[type] ?? 16;
  const w = { big: 11, small: 7 }[type] ?? 9;
  return xs.map((x, i) => {
    const s = i ? 1 : -1;
    const tx = x + s * (type === 'big' ? 6 : 3);
    const ty = top - h + 8;
    const tuft = type === 'tuft' ? `<path d="M${tx} ${ty} l${s} -7 M${tx} ${ty} l${s * 4} -5 M${tx} ${ty} l${-s * 2} -6" stroke="${L}" stroke-width="1.6" stroke-linecap="round"/>` : '';
    return `<path d="M${x - w} ${top + 9} L${tx} ${ty} L${x + w} ${top + 6}Z" fill="${fur}" ${SW}/>` +
      `<path d="M${x - w * 0.5} ${top + 7} L${tx} ${ty + 5} L${x + w * 0.5} ${top + 5.5}Z" fill="${inner}"/>${tuft}`;
  }).join('');
}

function face(type, [cx, cy], eye, nose) {
  const flat = type === 'flat';
  const ey = cy + (flat ? 3 : 0);
  const dx = flat ? 7.5 : 8;
  const er = type === 'round' ? 4.6 : flat ? 4.4 : 3.8;
  const eyes = [cx - dx, cx + dx].map((x) => `<ellipse cx="${x}" cy="${ey}" rx="${er}" ry="${er * 1.1}" fill="${eye}" ${SW}/>` +
    `<ellipse cx="${x}" cy="${ey + 0.4}" rx="${er * 0.38}" ry="${er * 0.8}" fill="#1a1010"/><circle cx="${x - er * 0.35}" cy="${ey - er * 0.45}" r="${er * 0.3}" fill="#fff"/>`).join('');
  const ny = flat ? ey + 4.5 : cy + 7; // mặt tịt: mũi nằm sát mắt
  const muzzle = flat ? `<ellipse cx="${cx}" cy="${ny + 2}" rx="6" ry="3.5" fill="#fff" opacity=".35"/>` : '';
  const whisk = [-1, 1].map((s) => `<path d="M${cx + s * 6} ${ny + 2} l${s * 13} -2 M${cx + s * 6} ${ny + 3.5} l${s * 13} 1.5" stroke="${L}" stroke-width=".9" opacity=".55"/>`).join('');
  return `${muzzle}${eyes}<path d="M${cx - 2.2} ${ny - 1} h4.4 l-2.2 2.6Z" fill="${nose}" stroke="${L}" stroke-width="1"/>` +
    `<path d="M${cx} ${ny + 1.6} q-2 3 -4.5 1.6 M${cx} ${ny + 1.6} q2 3 4.5 1.6" fill="none" stroke="${L}" stroke-width="1.2"/>${whisk}`;
}

// ---------- Hoa văn từng giống ----------
const tabbyMarks = (c, [cx, cy]) => `<path d="M${cx - 6} ${cy - 12} L${cx - 3} ${cy - 7} L${cx} ${cy - 11} L${cx + 3} ${cy - 7} L${cx + 6} ${cy - 12}" fill="none" stroke="${c}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>` +
  `<path d="M${cx - 18} ${cy + 1} h5 M${cx - 18} ${cy + 5} h5 M${cx + 13} ${cy + 1} h5 M${cx + 13} ${cy + 5} h5" stroke="${c}" stroke-width="2" stroke-linecap="round"/>`;
const bodyStripes = (c, y0) => `<path d="M32 ${y0} q4 3 8 1 M31 ${y0 + 8} q5 3 9 1 M60 ${y0 + 1} q4 2 8 -1 M60 ${y0 + 9} q5 2 9 -1" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/>`;
const spots = (pts, c, ring) => pts.map(([x, y, r]) => (ring
  ? `<circle cx="${x}" cy="${y}" r="${r}" fill="#b8742e" stroke="${c}" stroke-width="1.6"/>`
  : `<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * 0.8}" fill="${c}"/>`)).join('');
const wrinkles = (cx, cy) => `<path d="M${cx - 6} ${cy - 10} q6 -2 12 0 M${cx - 5} ${cy - 7} q5 -1.6 10 0 M40 64 q5 2 10 0 M41 68 q4 2 8 0" fill="none" stroke="#b97a6a" stroke-width="1.3" stroke-linecap="round"/>`;

/**
 * fur lông chính · inner trong tai · coat smooth|fluffy|bare · ears normal|big|small|tuft|fold ·
 * faceType normal|round|flat · build · scale (to hơn) · points màu mặt/tai/chân/đuôi sẫm · bib yếm trắng
 */
const BREEDS = {
  tabby: { fur: '#b09070', inner: '#f2b8b0', eye: '#9cc85a', nose: '#d98a8a', coat: 'smooth', ears: 'normal', faceType: 'normal', build: 'normal',
    marks: (h, b) => tabbyMarks('#6b4a30', h) + bodyStripes('#6b4a30', b.legTop - 6), tailMarks: '#6b4a30' },
  black: { fur: '#2c2630', inner: '#7a4a5a', eye: '#f2c94c', nose: '#5a4048', coat: 'smooth', ears: 'normal', faceType: 'normal', build: 'normal',
    marks: () => '<path d="M36 62 q3 -3 6 -1" stroke="#5a5260" stroke-width="1.6" fill="none"/>' },
  calico: { fur: '#fbf6ec', inner: '#f2b8b0', eye: '#e6a23c', nose: '#e89a9a', coat: 'smooth', ears: 'normal', faceType: 'normal', build: 'normal',
    marks: ([cx, cy]) => `<ellipse cx="${cx - 11}" cy="${cy - 9}" rx="9" ry="6.5" fill="#e68a3a"/><ellipse cx="${cx + 12}" cy="${cy - 7}" rx="7" ry="6" fill="#2c2630"/>` +
      '<ellipse cx="37" cy="76" rx="7" ry="8" fill="#e68a3a"/><ellipse cx="63" cy="70" rx="6" ry="7" fill="#2c2630"/><ellipse cx="61" cy="83" rx="5" ry="4" fill="#e68a3a"/>',
    tailColor: '#e68a3a' },
  british: { fur: '#8a95a8', inner: '#c8a8b0', eye: '#e6a23c', nose: '#6a7080', coat: 'smooth', ears: 'small', faceType: 'round', build: 'chubby',
    marks: ([cx, cy]) => `<ellipse cx="${cx - 12}" cy="${cy + 7}" rx="5" ry="3.5" fill="#a0aabb" opacity=".8"/><ellipse cx="${cx + 12}" cy="${cy + 7}" rx="5" ry="3.5" fill="#a0aabb" opacity=".8"/>` },
  persian: { fur: '#f3e6d0', inner: '#f2b8b0', eye: '#e68a2a', nose: '#e8a0a0', coat: 'fluffy', ears: 'small', faceType: 'flat', build: 'chubby' },
  siamese: { fur: '#f1e3c8', inner: '#8a6a5a', eye: '#5fa8e8', nose: '#4a3028', coat: 'smooth', ears: 'big', faceType: 'normal', build: 'slim', points: '#6b4a3a' },
  ragdoll: { fur: '#f6eee0', inner: '#c8a090', eye: '#5fa8e8', nose: '#c88a8a', coat: 'fluffy', ears: 'normal', faceType: 'normal', build: 'normal', points: '#a08070', bib: true },
  mainecoon: { fur: '#9a6e48', inner: '#e8b0a0', eye: '#c9c040', nose: '#c87a6a', coat: 'fluffy', ears: 'tuft', faceType: 'normal', build: 'normal', scale: 1.1, bib: true,
    marks: (h, b) => tabbyMarks('#4e3420', h) + bodyStripes('#4e3420', b.legTop - 4), tailMarks: '#4e3420' },
  scottish: { fur: '#bcc0c8', inner: '#d8b8c0', eye: '#e6a23c', nose: '#8a8a98', coat: 'smooth', ears: 'fold', faceType: 'round', build: 'chubby',
    marks: (h) => tabbyMarks('#9098a6', h) },
  bengal: { fur: '#e3a857', inner: '#f2b8a0', eye: '#7fbf4a', nose: '#c87a5a', coat: 'smooth', ears: 'normal', faceType: 'normal', build: 'normal',
    marks: ([cx, cy]) => spots([[cx - 9, cy - 10, 2], [cx + 9, cy - 10, 2], [cx, cy - 13, 1.8], [cx - 15, cy + 2, 1.8], [cx + 15, cy + 2, 1.8]], '#5a3418') +
      spots([[34, 66, 3.6], [44, 62, 3], [60, 64, 3.4], [66, 74, 3.6], [33, 78, 3.4], [56, 72, 3]], '#5a3418', true), tailMarks: '#5a3418' },
  sphynx: { fur: '#eab9a6', inner: '#d88e80', eye: '#8fc04a', nose: '#c87a6a', coat: 'bare', ears: 'big', faceType: 'normal', build: 'slim',
    marks: (h) => wrinkles(h[0], h[1]) },
  savannah: { fur: '#dcb46a', inner: '#e8b090', eye: '#d9a520', nose: '#a8603a', coat: 'smooth', ears: 'big', faceType: 'normal', build: 'tall',
    marks: ([cx, cy]) => spots([[cx - 8, cy - 9, 1.8], [cx + 8, cy - 9, 1.8], [cx, cy - 12, 1.6]], '#2c2630') +
      spots([[40, 58, 3], [58, 60, 3.2], [37, 70, 3], [63, 70, 3], [50, 66, 2.6]], '#2c2630') +
      `<path d="M${cx - 4} ${cy + 2} l-5 7 M${cx + 4} ${cy + 2} l5 7" stroke="#2c2630" stroke-width="1.2" opacity=".5"/>`, tailMarks: '#2c2630' },
};

/**
 * Mèo giống `breed`, tư thế ngồi.
 * @param {string} breed khoá trong CAT_INFO (src/data/cats.js)
 */
export function catSVG(breed) {
  const c = BREEDS[breed];
  const b = BUILD[c.build];
  const [cx, cy, rx, ry] = b.head;
  const fluffy = c.coat === 'fluffy';
  const bare = c.coat === 'bare';
  const pt = c.points ?? c.fur;
  const ground = 90;

  // Đuôi vòng sang phải; lông xù thì đuôi bông, không lông thì đuôi mảnh
  const tailD = `M64 ${ground - 2} Q92 ${ground} 86 ${ground - 26}`;
  let tail = `<path d="${tailD}" fill="none" stroke="${L}" stroke-width="${fluffy ? 15 : bare ? 7 : 10}" stroke-linecap="round"/>` +
    `<path d="${tailD}" fill="none" stroke="${c.tailColor ?? pt}" stroke-width="${fluffy ? 11 : bare ? 3.5 : 6.5}" stroke-linecap="round"/>`;
  if (c.tailMarks) tail += `<path d="M80 ${ground - 4} l3 -4 M86 ${ground - 12} l4 -2 M87 ${ground - 20} l4 0" stroke="${c.tailMarks}" stroke-width="2.4" stroke-linecap="round"/>`;

  const body = fluffy ? `<path d="${fluff(50, b.hy - 8, 24, 20, 14)}" fill="${c.fur}" ${SW}/>` : `<path d="${b.body}" fill="${c.fur}" ${SW}/>`;
  const haunch = [50 - b.hx, 50 + b.hx].map((x) => `<ellipse cx="${x}" cy="${b.hy}" rx="${fluffy ? 11 : 10}" ry="8" fill="${c.fur}" ${SW}/>`).join('');
  const paw = c.bib ? '#fffaf2' : pt;
  const legs = [42, 58].map((x) => `<rect x="${x - 4}" y="${b.legTop}" width="8" height="${ground - b.legTop}" rx="4" fill="${c.points ? paw : c.fur}" ${SW}/>` +
    `<ellipse cx="${x}" cy="${ground - 1}" rx="5" ry="3" fill="${paw}" ${SW}/><path d="M${x - 1.5} ${ground - 2} v2 M${x + 1.5} ${ground - 2} v2" stroke="${L}" stroke-width=".9"/>`).join('');
  const bib = c.bib ? `<path d="${fluff(50, b.legTop - 6, 9, 9, 8)}" fill="#fffaf2"/>` : '';

  const head = fluffy
    ? `<path d="${fluff(cx, cy + 1, rx + 5, ry + 4, 16)}" fill="${c.fur}" ${SW}/>`
    : `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${c.fur}" ${SW}/>`;
  const mask = c.points ? `<ellipse cx="${cx}" cy="${cy + 5}" rx="${rx * 0.55}" ry="${ry * 0.55}" fill="${c.points}" opacity="${c.bib ? 0.55 : 0.9}"/>` : '';

  let cat = `<ellipse cx="50" cy="${ground + 2}" rx="30" ry="5" fill="#3a200e" opacity=".28"/>${tail}${body}${haunch}${legs}${bib}` +
    `${ears(c.ears, fluffy ? [cx, cy, rx + 3, ry + 6] : b.head, pt, c.inner)}${head}${c.marks ? c.marks([cx, cy], b) : ''}${mask}${face(c.faceType, [cx, cy], c.eye, c.nose)}`;
  if (c.scale) cat = `<g transform="translate(${50 - 50 * c.scale} ${ground - ground * c.scale}) scale(${c.scale})">${cat}</g>`;
  return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">${cat}</svg>`;
}
