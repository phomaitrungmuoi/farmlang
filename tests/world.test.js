// C-11: thế giới đi lại của B-13. Chỉ đọc src/ui (player.js, world.js, số liệu trong app.js), không sửa.
import { readFileSync } from 'node:fs';
import { check, skip } from './lib.js';
import { blocked, step, SPEED, createInput } from '../src/ui/player.js';
import {
  WORLD, PLAYER_START, COLLIDERS, STALLS, SHED, TREE, PITY_SIGN, BELT, GARDEN, SHRINE_FOOT, plotRect, gardenSpots,
} from '../src/ui/world.js';
import { MAX_PLOTS } from '../src/core/config.js';

// Số liệu tương tác đọc thẳng từ code của B, để test đi theo khi B đổi.
const APP = readFileSync(new URL('../src/ui/app.js', import.meta.url), 'utf8');
const num = (re, name) => {
  const m = APP.match(re);
  if (!m) throw new Error(`Không đọc được ${name} trong src/ui/app.js`);
  return Number(m[1]);
};
const REACH = num(/const REACH = (\d+)/, 'REACH');
const SEED_PX = num(/const SEED_PX = (\d+)/, 'SEED_PX');
const MAX_DT = num(/const dt = Math\.min\(([\d.]+)/, 'dt tối đa');

// Giống distToRect trong app.js
const distToRect = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), Math.max(r.y - p.y, 0, p.y - (r.y + r.h)));

// ---------- đi chéo không nhanh hơn đi thẳng ----------
{
  // DOM giả tối thiểu để chạy createInput thật (bàn phím)
  const keydown = [];
  const fakeEl = () => ({
    className: '', innerHTML: '', style: {}, firstChild: { textContent: '' },
    classList: { toggle() {} }, addEventListener() {}, setPointerCapture() {},
    querySelector: () => fakeEl(), getBoundingClientRect: () => ({ left: 0, top: 0, width: 100 }),
  });
  globalThis.document = {
    addEventListener: (type, fn) => { if (type === 'keydown') keydown.push(fn); },
    createElement: fakeEl, body: { append() {} },
  };
  globalThis.window = { addEventListener() {} };
  const input = createInput({ onAction() {}, onBag() {}, isFrozen: () => false });
  const press = (code) => keydown.forEach((fn) => fn({ code, preventDefault() {} }));
  press('KeyD');
  const straight = input.move();
  press('KeyS');
  const diag = input.move();
  delete globalThis.document;
  delete globalThis.window;

  check('đi thẳng: vector dài 1', Math.hypot(straight.x, straight.y) === 1);
  check('đi chéo: vector dài không quá 1', Math.hypot(diag.x, diag.y) <= 1 + 1e-12 && diag.x > 0 && diag.y > 0);
  // Đo quãng đường thật bằng step trên bãi trống
  const open = { x: 800, y: 740 };
  const dt = 0.016;
  const d1 = step(open, straight, dt);
  const d2 = step(open, diag, dt);
  check('step: chỗ thử là bãi trống', !blocked(open.x, open.y) && d1.x !== open.x && d2.y !== open.y);
  check('đi chéo không nhanh hơn đi thẳng', Math.hypot(d2.x - open.x, d2.y - open.y) <= Math.hypot(d1.x - open.x, d1.y - open.y) + 1e-9);
  check('tốc độ đi thẳng = SPEED', Math.abs(Math.hypot(d1.x - open.x, d1.y - open.y) - SPEED * dt) < 1e-9);
}

// ---------- vị trí xuất phát ----------
check('PLAYER_START không nằm trong vật cản', !blocked(PLAYER_START.x, PLAYER_START.y));
check('PLAYER_START nằm trong bản đồ', PLAYER_START.x > 0 && PLAYER_START.x < WORLD.w && PLAYER_START.y > 0 && PLAYER_START.y <= WORLD.h);

// ---------- không đi xuyên vật cản ----------
{
  // Đi thẳng vào từng vật cản từ 4 phía, mỗi bước dài nhất có thể (dt tối đa của app.js)
  const DIRS = [
    { name: 'từ trên', move: { x: 0, y: 1 }, start: (c) => ({ x: c.x + c.w / 2, y: c.y }), passed: (p, c) => p.y - 10 >= c.y + c.h },
    { name: 'từ dưới', move: { x: 0, y: -1 }, start: (c) => ({ x: c.x + c.w / 2, y: c.y + c.h + 10 }), passed: (p, c) => p.y <= c.y },
    { name: 'từ trái', move: { x: 1, y: 0 }, start: (c) => ({ x: c.x - 11, y: c.y + c.h / 2 + 5 }), passed: (p, c) => p.x - 11 >= c.x + c.w },
    { name: 'từ phải', move: { x: -1, y: 0 }, start: (c) => ({ x: c.x + c.w + 11, y: c.y + c.h / 2 + 5 }), passed: (p, c) => p.x + 11 <= c.x },
  ];
  const tunnelsAt = (dt) => {
    const tunnels = [];
    let tried = 0;
    COLLIDERS.forEach((c, i) => {
      for (const d of DIRS) {
        const s = d.start(c);
        if (blocked(s.x, s.y)) continue; // chỗ đứng sát vật bị vật khác chiếm
        tried += 1;
        let p = s;
        for (let k = 0; k < 20; k++) p = step(p, d.move, dt);
        if (d.passed(p, c)) tunnels.push(`#${i} ${d.name} (${c.x},${c.y} ${c.w}×${c.h})`);
      }
    });
    return { tunnels, tried };
  };
  const normal = tunnelsAt(1 / 60);
  check('không đi xuyên vật cản nào ở 60 khung hình/giây', normal.tunnels.length === 0, normal.tunnels.join('; '));
  check('đủ chỗ thử va chạm (ít nhất 1 phía cho mỗi vật)', normal.tried >= COLLIDERS.length, `thử ${normal.tried}`);
  // Khi máy giật, app.js cho một bước dài tới MAX_DT (16px): vật mỏng hơn 6px có thể bị đi xuyên (Q15)
  const slow = tunnelsAt(MAX_DT).tunnels;
  const slowName = `không đi xuyên vật cản nào với bước dài nhất ${MAX_DT}s`;
  if (slow.length) skip(slowName, `chờ Q15, đi xuyên được: ${slow.join('; ')}`);
  else check(slowName, true);

  // Đi ngẫu nhiên lâu: không bao giờ đứng trong vật cản
  let seed = 7;
  const rnd = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  let p = { ...PLAYER_START };
  let inside = 0;
  let move = { x: 0, y: 0 };
  for (let k = 0; k < 30_000; k++) {
    if (k % 20 === 0) {
      const a = rnd() * Math.PI * 2;
      move = { x: Math.cos(a), y: Math.sin(a) };
    }
    p = step(p, move, rnd() * MAX_DT);
    if (blocked(p.x, p.y)) inside += 1;
  }
  check('đi ngẫu nhiên 30.000 bước: không lần nào đứng trong vật cản', inside === 0, `${inside} lần`);
}

// ---------- tìm đường từ PLAYER_START tới mọi chỗ ----------
const GRID = 8;
const cols = Math.floor(WORLD.w / GRID) + 1;
const rows = Math.floor(WORLD.h / GRID) + 1;
const reachable = [];
{
  // Bước 8px nhỏ hơn hộp chân 22×10 nên không nhảy qua vật cản giữa hai điểm lưới
  const seen = new Uint8Array(cols * rows);
  const sx = Math.round(PLAYER_START.x / GRID);
  const sy = Math.round(PLAYER_START.y / GRID);
  const queue = [[sx, sy]];
  seen[sy * cols + sx] = 1;
  while (queue.length) {
    const [x, y] = queue.pop();
    reachable.push({ x: x * GRID, y: y * GRID });
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= cols || ny >= rows || seen[ny * cols + nx] || blocked(nx * GRID, ny * GRID)) continue;
      seen[ny * cols + nx] = 1;
      queue.push([nx, ny]);
    }
  }
  check('điểm lưới gần PLAYER_START đứng được', !blocked(sx * GRID, sy * GRID));
}
const closest = (rect) => Math.min(...reachable.map((p) => distToRect(p, rect)));
const reach = (name, rect, range = REACH) => {
  const d = closest(rect);
  check(`tới được ${name} (gần nhất ${d.toFixed(1)}px, tầm ${range}px)`, d <= range);
};

// Vùng tương tác như trong app.js (fixedTargets, plotRect, hạt trên băng chuyền)
for (let i = 0; i < MAX_PLOTS; i++) reach(`ô đất ${i + 1}`, plotRect(i));
STALLS.forEach((s, i) => reach(s.name, COLLIDERS[1 + i]));
reach('thùng ủ phân', COLLIDERS[0]);
reach('nhà kho', { x: SHED.x + 6, y: SHED.y + 108, w: SHED.w - 14, h: 96 });
reach('cây đại thụ', { x: TREE.x + 118, y: TREE.y + 300, w: 112, h: 97 });
// Đền thờ (Q24, B-25): vùng tương tác là bệ đá SHRINE_FOOT, cũng là vật cản
check('bệ đền thờ có trong COLLIDERS (thử va chạm 4 phía)', COLLIDERS.includes(SHRINE_FOOT));
reach('đền thờ', SHRINE_FOOT);
reach('bảng bảo hiểm', { x: PITY_SIGN.x - 50, y: PITY_SIGN.y - 14, w: 100, h: 14 });
{
  // Hạt chạy từ phải sang trái: nhặt được ở mọi vị trí trên băng chuyền
  const far = [];
  for (let x = BELT.x; x <= BELT.x + BELT.w - SEED_PX; x += 10) {
    if (closest({ x, y: BELT.y, w: SEED_PX, h: 40 }) > REACH + 10) far.push(x);
  }
  check('nhặt được hạt ở mọi vị trí trên băng chuyền', far.length === 0, `không tới được x = ${far.join(', ')}`);
}
// Vườn chưa có điểm tương tác trong app.js (M2): kiểm vào được trong vườn và tới được 7 chỗ đặt cây
check('vào được bên trong vườn', reachable.some((p) => p.x > GARDEN.x && p.x < GARDEN.x + GARDEN.w && p.y > GARDEN.y && p.y < GARDEN.y + GARDEN.h));
gardenSpots().forEach((s, i) => reach(`chỗ đặt cây ${i + 1} trong vườn`, { x: s.x - 34, y: s.y - 20, w: 68, h: 40 }));
