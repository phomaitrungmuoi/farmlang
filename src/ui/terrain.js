// Mặt đất tự nhiên (B-14): cỏ loang, đất trụi, lối đất mép cong, cụm cỏ hoa, ao, rừng viền map.
// Một lớp SVG tĩnh duy nhất. Nắng chiếu từ góc trái trên nên mọi bóng đổ lệch sang phải xuống dưới.
import { rng, tuft, flowers, pebble, mushroom } from './decor.js';

const L = '#4a2c17';
const SW = 'stroke="#4a2c17" stroke-width="2" stroke-linejoin="round" stroke-linecap="round"';
const f1 = (n) => n.toFixed(1);
const gx = (x, y, s, body, rot = 0) => `<g transform="translate(${f1(x)} ${f1(y)}) rotate(${f1(rot)}) scale(${s.toFixed(2)})">${body}</g>`;
const SUN = { dx: 5, dy: 4 }; // bóng đổ lệch theo nắng

/** Đường cong đi qua các điểm (Catmull-Rom → Bézier). */
function smooth(pts) {
  const n = pts.length;
  const at = (i) => pts[(i + n) % n];
  let d = `M${f1(pts[0][0])} ${f1(pts[0][1])}`;
  for (let i = 0; i < n; i++) {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    d += ` C${f1(p1[0] + (p2[0] - p0[0]) / 6)} ${f1(p1[1] + (p2[1] - p0[1]) / 6)} ${f1(p2[0] - (p3[0] - p1[0]) / 6)} ${f1(p2[1] - (p3[1] - p1[1]) / 6)} ${f1(p2[0])} ${f1(p2[1])}`;
  }
  return `${d}Z`;
}

/** Mảng hình elip méo, mép không đều. */
function blob(r, cx, cy, rx, ry, jitter = 0.18, n = 14) {
  return smooth(Array.from({ length: n }, (_, i) => {
    const a = (Math.PI * 2 * i) / n;
    const k = 1 + (r() - 0.5) * 2 * jitter;
    return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
  }));
}

/** Lối đi qua các điểm: bề rộng thay đổi, mép cong. Trả về path và các điểm mẫu [x, y, hướng x, hướng y]. */
function trail(r, pts, width) {
  const samples = [];
  for (let i = 0; i < pts.length - 1; i++) {
    const [a, b] = [pts[i], pts[i + 1]];
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    const steps = Math.max(2, Math.round(len / 40));
    const last = i === pts.length - 2;
    for (let k = 0; k <= (last ? steps : steps - 1); k++) {
      const t = k / steps;
      samples.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, (b[0] - a[0]) / len, (b[1] - a[1]) / len]);
    }
  }
  const left = []; const right = [];
  for (const [x, y, dx, dy] of samples) {
    const w1 = (width / 2) * (0.8 + r() * 0.4); const w2 = (width / 2) * (0.8 + r() * 0.4);
    left.push([x - dy * w1, y + dx * w1]);
    right.push([x + dy * w2, y - dx * w2]);
  }
  return { d: smooth([...left, ...right.reverse()]), samples };
}

// ---------- Chi tiết nhỏ ----------
const clover = (c) => [[-3, 0], [0, -3], [3, 0]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.6" fill="${c}" stroke="#2f5426" stroke-width=".8"/>`).join('');
const twig = '<path d="M-12 0 L12 -3 M2 -1.5 l5 -5 M-4 -1 l-3 -5" stroke="#6b4a2a" stroke-width="2" stroke-linecap="round" fill="none"/>';
const fallenLeaf = (c) => `<path d="M-5 0 Q0 -4 5 0 Q0 4 -5 0Z" fill="${c}" stroke="${L}" stroke-width=".8"/><path d="M-4 0 H4" stroke="${L}" stroke-width=".6" opacity=".5"/>`;
const clod = (r, x, y) => `<ellipse cx="${f1(x)}" cy="${f1(y)}" rx="${f1(2 + r() * 3)}" ry="${f1(1.4 + r() * 2)}" fill="${r() < 0.5 ? '#8a5f3a' : '#c9a070'}" opacity=".8"/>`;
const reed = (h, lean) => `<path d="M0 0 Q${lean * 0.4} ${-h * 0.5} ${lean} ${-h}" stroke="#4f7a32" stroke-width="2.4" fill="none" stroke-linecap="round"/>` +
  `<path d="M0 0 Q${-lean * 0.3} ${-h * 0.4} ${-lean * 0.6} ${-h * 0.7}" stroke="#6f9c42" stroke-width="2" fill="none" stroke-linecap="round"/>` +
  `<ellipse cx="${lean}" cy="${-h + 4}" rx="2.6" ry="6" fill="#8a5a2b" stroke="${L}" stroke-width="1"/>`;
const stone = (r, x, y, s) => `<ellipse cx="${f1(x + SUN.dx * s * 0.5)}" cy="${f1(y + SUN.dy * s * 0.5)}" rx="${f1(10 * s)}" ry="${f1(6 * s)}" fill="#3a3020" opacity=".25"/>` +
  `<path d="${blob(r, x, y, 10 * s, 6.5 * s, 0.2, 9)}" fill="#a8a090" ${SW}/><ellipse cx="${f1(x - 3 * s)}" cy="${f1(y - 2.5 * s)}" rx="${f1(4 * s)}" ry="${f1(1.6 * s)}" fill="#fff" opacity=".35"/>`;

const GREENS = ['#4f7a32', '#5e8a3a', '#3f6a2c', '#6f9c42'];
const FLOWER_COLS = ['#f49ac1', '#fff8ec', '#c78ae8', '#f2c94c', '#8fd8f2', '#f07a3a'];

/** Rải cỏ, hoa, cỏ ba lá, sỏi quanh một đoạn thẳng; dày sát đoạn, thưa dần ra xa. */
function clusterAlong(r, x1, y1, x2, y2, n, spread = 22) {
  const pick = (a) => a[Math.floor(r() * a.length)];
  const len = Math.hypot(x2 - x1, y2 - y1) || 1;
  let s = '';
  for (let i = 0; i < n; i++) {
    const t = r();
    const off = (r() - 0.5) * (r() - 0.5) * 4 * spread; // tích hai số ngẫu nhiên → dồn về 0
    const x = x1 + (x2 - x1) * t - ((y2 - y1) / len) * off;
    const y = y1 + (y2 - y1) * t + ((x2 - x1) / len) * off;
    const k = r(); const sc = 0.7 + r() * 0.6; const rot = (r() - 0.5) * 16;
    if (k < 0.55) s += gx(x, y, sc, tuft(pick(GREENS)), rot);
    else if (k < 0.75) s += gx(x, y, sc, flowers([pick(FLOWER_COLS), pick(FLOWER_COLS), pick(FLOWER_COLS)]), rot);
    else if (k < 0.88) s += gx(x, y, sc, clover(pick(['#6fae4a', '#5e9a3a'])), rot);
    else s += gx(x, y, 0.5 + r() * 0.7, pebble());
  }
  return s;
}

/** Rừng viền map: lớp sáng nằm trong, lớp tối nhất sát mép; vẽ sáng trước, tối đè sau. */
function forest(r, W, H) {
  const LAYERS = [['#4a7a30', 40, 42], ['#2f5426', 6, 54], ['#1c3318', -30, 68]]; // [màu, tâm cách mép, bán kính]
  let s = '';
  for (const [col, at, size] of LAYERS) {
    const step = size * 0.85;
    const pts = [];
    for (let x = -30; x <= W + 30; x += step) pts.push([x, at], [x, H - at]);
    for (let y = 0; y <= H; y += step) pts.push([at, y], [W - at, y]);
    for (const [x, y] of pts) s += `<circle cx="${f1(x + (r() - 0.5) * 22)}" cy="${f1(y + (r() - 0.5) * 18)}" r="${f1(size * (0.7 + r() * 0.5))}" fill="${col}"/>`;
    if (at > 0) for (const [x, y] of pts) if (r() < 0.5) s += `<circle cx="${f1(x - 8)}" cy="${f1(y - 8)}" r="${f1(size * 0.35)}" fill="#6f9c42" opacity=".45"/>`;
  }
  return s;
}

/**
 * Lớp đất tĩnh của thế giới. `extra` là phần vẽ thêm (vườn, hàng rào sau) nằm dưới rừng viền.
 * @param {{ W: number, H: number, yard: object, garden: object, belt: object, stalls: object[], compost: object, tree: object,
 *   pond: { x: number, y: number, rx: number, ry: number }, gateX: number, gateY: number, extra: string }} z
 */
export function terrainSVG(z) {
  const r = rng(23);
  const { W, H, yard: Y, garden: G, belt: B, pond: P } = z;
  const pick = (a) => a[Math.floor(r() * a.length)];

  // Cỏ loang nhiều sắc, có chỗ trụi lộ đất
  let patches = '';
  for (let i = 0; i < 46; i++) {
    const col = ['#8bb854', '#46702c', '#729a40'][i % 3];
    patches += `<path d="${blob(r, r() * W, r() * H, 50 + r() * 140, 30 + r() * 70, 0.3)}" fill="${col}" opacity="${(0.3 + r() * 0.2).toFixed(2)}"/>`;
  }
  let bare = '';
  for (let i = 0; i < 12; i++) bare += `<path d="${blob(r, 80 + r() * (W - 160), 80 + r() * (H - 160), 20 + r() * 40, 12 + r() * 22, 0.35)}" fill="#a07a4a" opacity=".5"/>`;

  // Sân ô đất: nền đất trồng mép mềm, lổn nhổn cục đất
  const yardD = blob(r, Y.x + Y.w / 2, Y.y + Y.h / 2, Y.w / 2 + 8, Y.h / 2 + 6, 0.04, 24);
  let clods = '';
  for (let i = 0; i < 170; i++) clods += clod(r, Y.x + 10 + r() * (Y.w - 20), Y.y + 10 + r() * (Y.h - 20));

  // Lối đất mép cong, giữ đúng tuyến lối của B-06
  const TRAILS = [
    [[[20, B.y - 34], [300, B.y - 42], [620, B.y - 30], [900, B.y - 40], [B.x + B.w + 20, B.y - 32]], 80], // trước băng chuyền
    [[[380, 196], [600, 188], [820, 198], [1020, 186], [1210, 194]], 44], // trước dãy quầy
    [[[z.gateX, 190], [z.gateX + 6, 222], [z.gateX, Y.y + 6]], 52], // quầy → sân
    [[[z.gateX, Y.y + Y.h - 6], [z.gateX - 8, Y.y + Y.h + 60], [z.gateX + 4, B.y - 44]], 54], // sân → băng chuyền
    [[[170, 140], [260, 164], [340, 178], [400, 192]], 34], // thùng phân → quầy
    [[[466, 196], [458, 360], [470, 520], [460, 660], [470, B.y - 44]], 40], // dọc mép trái sân
  ];
  let paths = ''; let edges = '';
  for (const [pts, w] of TRAILS) {
    const { d, samples } = trail(r, pts, w);
    paths += `<path d="${d}" fill="#3a2a14" opacity=".16" transform="translate(${SUN.dx * 0.5} ${SUN.dy * 0.5})"/><path d="${d}" fill="#b98c5c"/>` +
      `<path d="${d}" fill="none" stroke="#8a6440" stroke-width="2.5" opacity=".45"/>`;
    for (const [x, y, dx, dy] of samples) {
      if (r() < 0.7) paths += clod(r, x + (r() - 0.5) * w * 0.6, y + (r() - 0.5) * w * 0.4);
      if (r() < 0.25) paths += gx(x + (r() - 0.5) * w * 0.5, y + (r() - 0.5) * w * 0.3, 0.4 + r() * 0.4, pebble());
      for (const side of [-1, 1]) if (r() < 0.8) edges += gx(x - dy * side * (w / 2 + 1), y + dx * side * (w / 2 + 1), 0.55 + r() * 0.5, tuft(pick(GREENS)), (r() - 0.5) * 24);
    }
  }
  // Gạch rời chỉ còn một khoảnh ngắn trước quầy bán, đá lát qua cổng vườn
  let bricks = '';
  for (let i = 0; i < 20; i++) {
    const x = 436 + (i % 5) * 22 + (r() - 0.5) * 5; const y = 176 + Math.floor(i / 5) * 12 + (r() - 0.5) * 4;
    if (r() < 0.15) continue;
    bricks += `<rect x="${f1(x)}" y="${f1(y)}" width="19" height="10" rx="2.5" fill="${pick(['#c46a4a', '#b85e40', '#cc7651'])}" stroke="#6b3a24" stroke-width="1.5" transform="rotate(${f1((r() - 0.5) * 10)} ${f1(x + 9)} ${f1(y + 5)})"/>`;
  }
  let steps = '';
  for (let i = 0; i < 4; i++) steps += stone(r, G.x + G.w + 20 + i * 22, z.gateY + (i % 2 ? 7 : -5), 1.15 + r() * 0.2);

  // Vườn: cỏ non, mép mềm
  const gardenD = blob(r, G.x + G.w / 2, G.y + G.h / 2, G.w / 2 + 6, G.h / 2 + 4, 0.03, 22);

  // Ao: bờ đất, nước sâu dần vào giữa, bèo, đá, lau sậy
  let pond = `<path d="${blob(r, P.x, P.y, P.rx + 12, P.ry + 9, 0.08, 16)}" fill="#7a5a3a"/><path d="${blob(r, P.x, P.y, P.rx, P.ry, 0.08, 16)}" fill="#3f7f90" ${SW}/>` +
    `<ellipse cx="${P.x + 8}" cy="${P.y + 5}" rx="${P.rx * 0.68}" ry="${P.ry * 0.58}" fill="#4f8fa2"/>` +
    `<ellipse cx="${P.x - P.rx * 0.35}" cy="${P.y - P.ry * 0.4}" rx="${P.rx * 0.3}" ry="${P.ry * 0.12}" fill="#fff" opacity=".3"/>`;
  for (let i = 0; i < 8; i++) {
    const a = r() * Math.PI * 2; const d = 0.3 + r() * 0.5;
    const x = P.x + Math.cos(a) * P.rx * d; const y = P.y + Math.sin(a) * P.ry * d;
    pond += `<path transform="translate(${f1(x)} ${f1(y)}) rotate(${Math.round(r() * 360)})" d="M0 0 L8 -2 A8 5 0 1 1 8 2Z" fill="${pick(['#5e9a3a', '#6fae4a'])}" stroke="#2f5426" stroke-width="1"/>`;
    if (i === 2 || i === 6) pond += `<circle cx="${f1(x + 2)}" cy="${f1(y - 2)}" r="3" fill="#f49ac1" stroke="${L}" stroke-width="1"/>`;
  }
  for (let i = 0; i < 14; i++) {
    const a = (Math.PI * 2 * i) / 14 + r() * 0.3;
    pond += stone(r, P.x + Math.cos(a) * (P.rx + 9), P.y + Math.sin(a) * (P.ry + 7), 0.6 + r() * 0.6);
  }
  let reeds = '';
  for (let i = 0; i < 10; i++) {
    const a = (i < 5 ? Math.PI * 0.85 : -Math.PI * 0.15) + r() * Math.PI * 0.35;
    reeds += gx(P.x + Math.cos(a) * (P.rx - 2), P.y + Math.sin(a) * (P.ry - 2), 0.8 + r() * 0.4, reed(24 + r() * 14, (r() - 0.5) * 10));
  }

  // Cụm cỏ hoa dày ở chân hàng rào, gốc cây, mép quầy; thưa ra giữa bãi
  const T = z.tree;
  let clusters = [
    [Y.x, Y.y + Y.h + 8, Y.x + Y.w, Y.y + Y.h + 8, 70, 20], [Y.x - 10, Y.y, Y.x - 10, Y.y + Y.h, 40, 14],
    [Y.x + Y.w + 10, Y.y, Y.x + Y.w + 10, Y.y + Y.h, 50, 16], [Y.x, Y.y - 6, Y.x + Y.w, Y.y - 6, 36, 12],
    [G.x - 8, G.y, G.x - 8, G.y + G.h, 40, 12], [G.x, G.y + G.h + 8, G.x + G.w, G.y + G.h + 8, 36, 14],
    [T.x + 60, T.y + 345, T.x + 320, T.y + 335, 50, 26],
    [z.compost.x, z.compost.y + z.compost.h, z.compost.x + z.compost.w, z.compost.y + z.compost.h, 14, 10],
    [P.x - P.rx, P.y + P.ry + 14, P.x + P.rx, P.y + P.ry + 14, 24, 12],
    ...z.stalls.map((s) => [s.x, s.y + s.h + 2, s.x + s.w, s.y + s.h + 2, 12, 8]),
  ].map((a) => clusterAlong(r, ...a)).join('');
  for (let i = 0; i < 60; i++) clusters += gx(r() * W, r() * H, 0.6 + r() * 0.5, r() < 0.75 ? tuft(pick(GREENS)) : pebble(), (r() - 0.5) * 20);

  // Chi tiết nhỏ: cành khô, lá rụng dưới cây đại thụ, nấm cạnh gốc, vũng nước
  let small = '';
  for (let i = 0; i < 12; i++) small += gx(60 + r() * (W - 120), 60 + r() * (H - 120), 0.8 + r() * 0.5, twig, r() * 360);
  for (let i = 0; i < 28; i++) small += gx(T.x + 40 + r() * 300, T.y + 300 + r() * 80, 0.9 + r() * 0.5, fallenLeaf(pick(['#e6a23c', '#d9a520', '#c46a4a', '#7fae4a'])), r() * 360);
  for (const [x, y] of [[492, 572], [503, 566], [150, 768], [1062, 516], [76, 214], [1360, 330]]) small += gx(x, y, 0.75 + r() * 0.3, mushroom());
  for (const [x, y, rx] of [[360, B.y - 26, 26], [985, 214, 18]]) {
    small += `<path d="${blob(r, x, y, rx, rx * 0.35, 0.25, 10)}" fill="#7f9aa0" opacity=".75"/><ellipse cx="${x - 7}" cy="${y - 2}" rx="${rx * 0.35}" ry="2" fill="#fff" opacity=".4"/>`;
  }

  return `<svg class="ground" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs><filter id="g-soft" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="18"/></filter></defs>
    <rect width="${W}" height="${H}" fill="#5f8c3a"/>
    <g filter="url(#g-soft)">${patches}${bare}</g>
    <path d="${gardenD}" fill="#6f9c42"/>
    <path d="${yardD}" fill="#3a2a14" opacity=".2" transform="translate(${SUN.dx} ${SUN.dy})"/><path d="${yardD}" fill="#a87a4c"/><path d="${yardD}" fill="none" stroke="#7a5432" stroke-width="3" opacity=".5"/>${clods}
    ${paths}${bricks}${steps}${pond}${small}${edges}${clusters}${reeds}${z.extra}
    ${forest(r, W, H)}
  </svg>`;
}
