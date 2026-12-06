// Nhân vật (B-13): hình vẽ theo lớp, 4 hướng, đi bằng bàn phím hoặc cần điều khiển ảo, va chạm theo chân.
import { COLLIDERS, WORLD } from './world.js';
import { headParts, ensureOutfitDefs } from './outfit-head.js';
import { bodyParts } from './outfit-body.js';

const L = '#4a2c17';
const SW = 'stroke="#4a2c17" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
export const SPEED = 320; // px/giây: đi hết bề ngang map 1440px trong khoảng 4,5 giây
const FOOT = { w: 22, h: 10 }; // hộp va chạm quanh chân
const MAX_SUBSTEP = 8; // px

const SKIN = '#f1c6a0';
const DEFAULT = { hair: '#6b3f22', shoes: '#5c3a20' };

/** Một chân: da, ống quần (nếu có), giày hoặc ủng; cả nhóm đung đưa khi đi. */
function legSVG(cls, x, shoeX, shoeW, leg) {
  const wide = leg.wide ? 1.6 : 0;
  const pant = leg.c && leg.to ? `<rect x="${x - wide}" y="44" width="${7 + wide * 2}" height="${leg.to - 44}" rx="2.5" fill="${leg.c}" ${SW}/>` : '';
  const shoe = leg.boot
    ? `<rect x="${shoeX}" y="50.5" width="${shoeW}" height="10.5" rx="2.5" fill="${leg.shoe}" ${SW}/>`
    : `<rect x="${shoeX}" y="56" width="${shoeW}" height="5" rx="2.5" fill="${leg.shoe ?? DEFAULT.shoes}" ${SW}/>`;
  return `<g class="leg ${cls}"><rect x="${x}" y="46" width="7" height="13" rx="3" fill="${SKIN}" ${SW}/>${pant}${shoe}${leg.x ? leg.x(x) : ''}</g>`;
}

/** Một tay: da, tay áo dài/ngắn/không có, bàn tay. */
function armSVG(cls, x, h, sl) {
  const len = sl.len === 'long' ? h : sl.len === 'short' ? 5.5 : 0;
  const w = sl.wide ? 2 : 0;
  const sleeve = len ? `<rect x="${x - w / 2}" y="31.5" width="${6 + w}" height="${len + 0.5}" rx="3" fill="${sl.c}" ${SW}/>` : '';
  return `<g class="arm ${cls}"><rect x="${x}" y="32" width="6" height="${h}" rx="3" fill="${SKIN}" ${SW}/>${sleeve}${sl.x ? sl.x(x) : ''}<circle cx="${x + 3}" cy="${32 + h}" r="2.8" fill="${SKIN}" ${SW}/></g>`;
}

/**
 * Hình nhân vật theo hướng, vẽ thành lớp: tóc sau, áo choàng sau, chân/quần, váy, áo, yếm, tay, áo choàng, đầu, tóc, kính, nón.
 * @param {'down'|'up'|'side'} dir side = nhìn sang trái (sang phải thì lật ngang bằng CSS)
 * @param {{ hair?: string|null, hat?: string|null, top?: string|null, bottom?: string|null, glasses?: string|null }} eq state.clothing.equipped
 * @param {{ viewBox?: string }} [opts] cắt khung (ô trong cửa hàng)
 */
export function characterSVG(dir, eq = {}, opts = {}) {
  ensureOutfitDefs();
  const side = dir === 'side';
  const back = dir === 'up';
  const head = headParts(dir, eq, DEFAULT.hair);
  const { top, bottom, topClass, bottomClass } = bodyParts(dir, eq);
  const leg = bottom.leg ?? {};

  const legs = side
    ? legSVG('leg-b', 22, 21, 10, leg) + legSVG('leg-f', 20, 17, 10, leg)
    : legSVG('leg-l', 16.5, 15.5, 9, leg) + legSVG('leg-r', 24.5, 23.5, 9, leg);
  const arms = side ? armSVG('arm-f', 21, 13, top.sleeve) : armSVG('arm-l', 10, 12, top.sleeve) + armSVG('arm-r', 32, 12, top.sleeve);

  let face = '';
  if (side) {
    face = `<circle cx="17" cy="21" r="1.8" fill="${L}"/><circle cx="16.5" cy="20.3" r=".6" fill="#fff"/><circle cx="19" cy="25" r="2" fill="#f2a0a0" opacity=".6"/><path d="M12 22 q-1.5 1.5 0 2.5" stroke="${L}" stroke-width="1.2" fill="none"/>`;
  } else if (!back) {
    face = `<circle cx="19.5" cy="21.5" r="1.9" fill="${L}"/><circle cx="28.5" cy="21.5" r="1.9" fill="${L}"/><circle cx="19" cy="20.8" r=".6" fill="#fff"/><circle cx="28" cy="20.8" r=".6" fill="#fff"/>` +
      `<circle cx="16.5" cy="25" r="2.2" fill="#f2a0a0" opacity=".6"/><circle cx="31.5" cy="25" r="2.2" fill="#f2a0a0" opacity=".6"/><path d="M22 26 q2 1.8 4 0" stroke="${L}" stroke-width="1.3" fill="none"/>`;
  }
  const headSVG = `<g data-slot="head"><ellipse cx="24" cy="21" rx="12" ry="11.5" fill="${SKIN}" ${SW}/>${face}</g>`;
  const g = (slot, cls, body) => (body ? `<g data-slot="${slot}"${cls ? ` class="${cls}"` : ''}>${body}</g>` : '');

  return `<svg viewBox="${opts.viewBox ?? '0 0 48 64'}" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    ${opts.viewBox ? '' : '<ellipse cx="24" cy="61" rx="13" ry="3.6" fill="#2a1608" opacity=".35"/>'}
    <g class="body">${head.hairBehind}${g('top', topClass, top.back)}${g('bottom', bottomClass, legs)}${g('bottom', bottomClass, bottom.hip)}${g('top', topClass, top.torso)}${g('bottom', bottomClass, bottom.bib)}${g('top', topClass, arms)}${g('top', topClass, top.over)}${headSVG}${head.hairFront}${head.glasses}${head.hat}</g></svg>`;
}

// ---------- Điều khiển ----------
const KEYS = {
  KeyW: [0, -1], ArrowUp: [0, -1], KeyS: [0, 1], ArrowDown: [0, 1],
  KeyA: [-1, 0], ArrowLeft: [-1, 0], KeyD: [1, 0], ArrowRight: [1, 0],
};

/**
 * Bàn phím + cần điều khiển ảo + nút hành động.
 * @param {{ onAction: () => void, onBag: () => void, isFrozen: () => boolean }} handlers
 */
export function createInput({ onAction, onBag, isFrozen }) {
  const held = new Set();
  const stick = { x: 0, y: 0 };

  document.addEventListener('keydown', (e) => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (KEYS[e.code]) {
      held.add(e.code);
      if (!isFrozen()) e.preventDefault();
      return;
    }
    if (isFrozen() || e.repeat) return;
    if (e.code === 'KeyE' || e.code === 'Space') { e.preventDefault(); onAction(); }
    if (e.code === 'KeyI') { e.preventDefault(); onBag(); }
  });
  document.addEventListener('keyup', (e) => held.delete(e.code));
  window.addEventListener('blur', () => held.clear());

  // Cần điều khiển ảo (góc dưới trái) và nút hành động (góc dưới phải)
  const pad = document.createElement('div');
  pad.className = 'touch-controls';
  pad.innerHTML = '<div class="stick" aria-label="Cần điều khiển"><i></i></div><button class="act-btn idle" aria-label="Hành động"><span>Hành động</span></button>';
  document.body.append(pad);
  const base = pad.querySelector('.stick');
  const knob = base.querySelector('i');
  let pointer = null;
  const moveStick = (e) => {
    const r = base.getBoundingClientRect();
    const max = r.width / 2;
    let dx = e.clientX - (r.left + max);
    let dy = e.clientY - (r.top + max);
    const len = Math.hypot(dx, dy);
    if (len > max) { dx = (dx / len) * max; dy = (dy / len) * max; }
    stick.x = dx / max;
    stick.y = dy / max;
    knob.style.transform = `translate(${dx}px, ${dy}px)`;
  };
  const release = () => { pointer = null; stick.x = 0; stick.y = 0; knob.style.transform = ''; };
  base.addEventListener('pointerdown', (e) => { pointer = e.pointerId; moveStick(e); base.setPointerCapture(e.pointerId); });
  base.addEventListener('pointermove', (e) => { if (e.pointerId === pointer) moveStick(e); });
  base.addEventListener('pointerup', release);
  base.addEventListener('pointercancel', release);
  const actBtn = pad.querySelector('.act-btn');
  actBtn.addEventListener('pointerdown', (e) => { e.preventDefault(); if (!isFrozen()) onAction(); });

  return {
    /** Vector đi, độ dài tối đa 1 (đi chéo không nhanh hơn đi thẳng). */
    move() {
      if (isFrozen()) return { x: 0, y: 0 };
      let x = stick.x; let y = stick.y;
      for (const k of held) { x += KEYS[k][0]; y += KEYS[k][1]; }
      const len = Math.hypot(x, y);
      return len > 1 ? { x: x / len, y: y / len } : { x, y };
    },
    /** Đổi nhãn nút hành động theo gợi ý hiện tại. */
    setActionLabel(text) {
      const span = actBtn.firstChild;
      const label = text || 'Hành động';
      if (span.textContent !== label) span.textContent = label;
      actBtn.classList.toggle('idle', !text);
    },
  };
}

// ---------- Di chuyển và va chạm ----------
export function blocked(x, y) {
  const fx = x - FOOT.w / 2; const fy = y - FOOT.h;
  if (fx < 0 || fy < 0 || fx + FOOT.w > WORLD.w || y > WORLD.h) return true;
  return COLLIDERS.some((c) => fx < c.x + c.w && fx + FOOT.w > c.x && fy < c.y + c.h && fy + FOOT.h > c.y);
}

/**
 * Đi theo từng trục để trượt dọc tường thay vì kẹt lại.
 * @param {{ x: number, y: number }} pos toạ độ chân
 */
export function step(pos, move, dt) {
  // Chia bước thành đoạn ≤ MAX_SUBSTEP để máy giật cũng không đi xuyên vật mỏng (đèn lồng 8×6)
  const dist = Math.hypot(move.x, move.y) * SPEED * dt;
  const n = Math.max(1, Math.ceil(dist / MAX_SUBSTEP));
  let { x, y } = pos;
  for (let i = 0; i < n; i++) {
    const tx = x + (move.x * SPEED * dt) / n;
    if (!blocked(tx, y)) x = tx;
    const ty = y + (move.y * SPEED * dt) / n;
    if (!blocked(x, ty)) y = ty;
  }
  return { x, y };
}
