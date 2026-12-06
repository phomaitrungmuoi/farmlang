// Nhân vật (B-13): hình vẽ theo lớp, 4 hướng, đi bằng bàn phím hoặc cần điều khiển ảo, va chạm theo chân.
import { COLLIDERS, WORLD } from './world.js';

const L = '#4a2c17';
const SW = 'stroke="#4a2c17" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round"';
export const SPEED = 320; // px/giây: đi hết bề ngang map 1440px trong khoảng 4,5 giây
const FOOT = { w: 22, h: 10 }; // hộp va chạm quanh chân
const MAX_SUBSTEP = 8; // px

const SKIN = '#f1c6a0';
const DEFAULT = { hair: '#6b3f22', top: '#f5f1e8', bottom: '#c9a26a', shoes: '#5c3a20' };
// Màu tạm cho món trang phục theo hàng (M3 sẽ vẽ riêng từng món); hàng 21–25 theo màu đột biến.
const ROW_COLORS = ['#e8473f', '#3fb7a8', '#f2c94c', '#8e5fd6', '#f49ac1', '#5e8a3a', '#c46a4a', '#5f9aa8', '#d27c5a', '#9a6a3a',
  '#7fae4a', '#e6a23c', '#b85a3e', '#4f7a32', '#f6c33b', '#3a3360', '#c78ae8', '#f07a3a', '#2f5e36', '#a8333a',
  '#8fd8f2', '#f2c94c', '#f07a3a', '#e4f4fb', '#8e5fd6'];
const itemColor = (id) => (id ? ROW_COLORS[Number(id.split('-')[1]) - 1] : null);

/**
 * Hình nhân vật theo hướng, vẽ thành lớp: chân/quần, thân/áo, tay, đầu, tóc, kính, nón.
 * @param {'down'|'up'|'side'} dir side = nhìn sang trái (sang phải thì lật ngang bằng CSS)
 * @param {{ hair?: string|null, hat?: string|null, top?: string|null, bottom?: string|null, glasses?: string|null }} eq state.clothing.equipped
 */
export function characterSVG(dir, eq = {}) {
  const top = itemColor(eq.top) ?? DEFAULT.top;
  const bottom = itemColor(eq.bottom) ?? DEFAULT.bottom;
  const hair = itemColor(eq.hair) ?? DEFAULT.hair;
  const side = dir === 'side';
  const back = dir === 'up';

  const legs = side
    ? `<g class="leg leg-b"><rect x="22" y="46" width="7" height="13" rx="3" fill="${SKIN}" ${SW}/><rect x="21" y="56" width="10" height="5" rx="2.5" fill="${DEFAULT.shoes}" ${SW}/></g>
       <g class="leg leg-f"><rect x="20" y="46" width="7" height="13" rx="3" fill="${SKIN}" ${SW}/><rect x="17" y="56" width="10" height="5" rx="2.5" fill="${DEFAULT.shoes}" ${SW}/></g>`
    : `<g class="leg leg-l"><rect x="16.5" y="46" width="7" height="13" rx="3" fill="${SKIN}" ${SW}/><rect x="15.5" y="56" width="9" height="5" rx="2.5" fill="${DEFAULT.shoes}" ${SW}/></g>
       <g class="leg leg-r"><rect x="24.5" y="46" width="7" height="13" rx="3" fill="${SKIN}" ${SW}/><rect x="23.5" y="56" width="9" height="5" rx="2.5" fill="${DEFAULT.shoes}" ${SW}/></g>`;
  const bottomLayer = `<g data-slot="bottom"><path d="M15 43 h18 l1 8 h-8 l-2 -3 l-2 3 h-8z" fill="${bottom}" ${SW}/></g>`;
  const topLayer = `<g data-slot="top"><rect x="14" y="30" width="20" height="16" rx="6" fill="${top}" ${SW}/>${back || side ? '' : '<path d="M20 31 q4 4 8 0" fill="none" stroke="#4a2c17" stroke-width="1.2" opacity=".5"/>'}</g>`;
  const arms = side
    ? `<g class="arm arm-f"><rect x="21" y="32" width="6" height="13" rx="3" fill="${top}" ${SW}/><circle cx="24" cy="45" r="2.8" fill="${SKIN}" ${SW}/></g>`
    : `<g class="arm arm-l"><rect x="10" y="32" width="6" height="12" rx="3" fill="${top}" ${SW}/><circle cx="13" cy="44" r="2.8" fill="${SKIN}" ${SW}/></g>
       <g class="arm arm-r"><rect x="32" y="32" width="6" height="12" rx="3" fill="${top}" ${SW}/><circle cx="35" cy="44" r="2.8" fill="${SKIN}" ${SW}/></g>`;

  let face = '';
  let hairLayer;
  if (back) {
    hairLayer = `<path d="M12 21 C12 8 36 8 36 21 C36 28 32 30 24 30 C16 30 12 28 12 21Z" fill="${hair}" ${SW}/><path d="M18 14 q6 -3 12 0" stroke="#fff" stroke-width="1.2" opacity=".25" fill="none"/>`;
  } else if (side) {
    face = `<circle cx="17" cy="21" r="1.8" fill="${L}"/><circle cx="16.5" cy="20.3" r=".6" fill="#fff"/><circle cx="19" cy="25" r="2" fill="#f2a0a0" opacity=".6"/><path d="M12 22 q-1.5 1.5 0 2.5" stroke="${L}" stroke-width="1.2" fill="none"/>`;
    hairLayer = `<path d="M13 17 C13 8 36 7 36 18 C36 24 34 27 33 28 L30 22 C24 21 20 18 18 15 C16 16 14 17 13 17Z" fill="${hair}" ${SW}/>`;
  } else {
    face = `<circle cx="19.5" cy="21.5" r="1.9" fill="${L}"/><circle cx="28.5" cy="21.5" r="1.9" fill="${L}"/><circle cx="19" cy="20.8" r=".6" fill="#fff"/><circle cx="28" cy="20.8" r=".6" fill="#fff"/>` +
      `<circle cx="16.5" cy="25" r="2.2" fill="#f2a0a0" opacity=".6"/><circle cx="31.5" cy="25" r="2.2" fill="#f2a0a0" opacity=".6"/><path d="M22 26 q2 1.8 4 0" stroke="${L}" stroke-width="1.3" fill="none"/>`;
    hairLayer = `<path d="M12 19 C11 8 37 7 36 19 C33 15 29 13 25 13 C23 16 18 17 12 19Z" fill="${hair}" ${SW}/>`;
  }
  const head = `<g data-slot="head"><ellipse cx="24" cy="21" rx="12" ry="11.5" fill="${SKIN}" ${SW}/>${face}</g>`;
  const gc = itemColor(eq.glasses);
  const glasses = gc && !back
    ? `<g data-slot="glasses">${side ? `<circle cx="17" cy="21" r="3.6" fill="none" stroke="${gc}" stroke-width="1.6"/>` : `<circle cx="19.5" cy="21.5" r="3.6" fill="none" stroke="${gc}" stroke-width="1.6"/><circle cx="28.5" cy="21.5" r="3.6" fill="none" stroke="${gc}" stroke-width="1.6"/><path d="M23 21.5 h2" stroke="${gc}" stroke-width="1.4"/>`}</g>`
    : '';
  let hat = '';
  if (eq.hat === 'hat-2') {
    // Nón lá: chóp nón có vành rộng và các vòng nan
    hat = `<g data-slot="hat"><path d="M5 17 L24 1 L43 17 Q24 22 5 17Z" fill="#e8c46a" ${SW}/><path d="M11 13 Q24 16 37 13 M16 9 Q24 11 32 9" stroke="#b08a3a" stroke-width="1.2" fill="none"/></g>`;
  } else if (eq.hat) {
    const hc = itemColor(eq.hat);
    hat = `<g data-slot="hat"><path d="M11 14 C11 4 37 4 37 14Z" fill="${hc}" ${SW}/><rect x="9" y="12" width="30" height="5" rx="2.5" fill="${hc}" ${SW}/></g>`;
  }

  return `<svg viewBox="0 0 48 64" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="24" cy="61" rx="13" ry="3.6" fill="#2a1608" opacity=".35"/>
    <g class="body">${legs}${bottomLayer}${topLayer}${arms}${head}<g data-slot="hair">${hairLayer}</g>${glasses}${hat}</g></svg>`;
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
