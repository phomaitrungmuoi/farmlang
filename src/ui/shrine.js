// Đền thờ (B-25, Q24): nâng cấp để có nhiều ngày có thời tiết hơn. Chỉ đọc game.state; ghi qua game.upgradeShrine.
// Hình tự vẽ (miếu nhỏ trên bệ đá, đèn đá hai bên, lư hương), vẽ sẵn thành ảnh bằng bakeSVG; sáng dần theo cấp.
import { bakeSVG } from './bake.js';
import { toast, openPanel, fmt } from './widgets.js';
import { SHRINE_SPOT, SHRINE_FOOT } from './world.js';
import { SHRINE } from '../core/config.js';
import { weatherChance } from '../core/odds.js';
import { shrineCost } from '../core/economy.js';

const GLOW_STEP = 25; // cứ 25 cấp đền sáng thêm một nấc (0–4)
const L = '#4a2c17';
const SW = `stroke="${L}" stroke-width="2.2" stroke-linejoin="round" stroke-linecap="round"`;
const pct = (x) => `${(x * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;

const stoneLantern = (x) => `<rect x="${x - 5}" y="78" width="10" height="10" fill="#a39b8c" ${SW}/>` +
  `<rect x="${x - 7}" y="66" width="14" height="13" rx="2" fill="#c9c2b2" ${SW}/><rect x="${x - 3.5}" y="69" width="7" height="7" fill="#ffd36b"/>` +
  `<path d="M${x - 10} 66 L${x} 58 L${x + 10} 66Z" fill="#8a8478" ${SW}/>`;
const spark = (x, y, r) => `<path d="M${x} ${y - r} L${x + r * 0.3} ${y} L${x} ${y + r} L${x - r * 0.3} ${y}Z M${x - r} ${y} L${x} ${y - r * 0.3} L${x + r} ${y} L${x} ${y + r * 0.3}Z" fill="#fff6b0"/>`;

/** @param {number} glow nấc sáng 0–4 theo cấp */
export function shrineSVG(glow) {
  const sparks = [[18, 40, 4], [102, 36, 4], [60, 14, 5], [30, 22, 3], [92, 20, 3]].slice(0, glow + (glow >= 4 ? 1 : 0)).map((s) => spark(...s)).join('');
  return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <ellipse cx="60" cy="110" rx="54" ry="7" fill="#2a1608" opacity=".3"/>
    <ellipse class="shrine-glow" cx="60" cy="64" rx="${40 + glow * 3}" ry="${34 + glow * 3}" fill="#ffd36b" opacity="${(0.1 + glow * 0.09).toFixed(2)}"/>
    <rect x="12" y="92" width="96" height="16" rx="3" fill="#a39b8c" ${SW}/><path d="M20 100 h20 M52 98 h14 M80 101 h18" stroke="#7e7768" stroke-width="1.4"/>
    <rect x="22" y="82" width="76" height="12" rx="2" fill="#bdb6a6" ${SW}/>
    ${stoneLantern(18)}${stoneLantern(102)}
    <rect x="36" y="52" width="48" height="32" fill="#c0503c" ${SW}/>
    <rect x="48" y="58" width="24" height="26" rx="2" fill="#3a200e" ${SW}/>
    <rect x="50" y="60" width="20" height="24" fill="#ffc861" opacity="${(0.25 + glow * 0.15).toFixed(2)}"/>
    <path d="M60 64 l4 6 l-4 6 l-4 -6Z" fill="#f2c94c" ${SW}/>
    <rect x="34" y="50" width="6" height="34" fill="#8a3226" ${SW}/><rect x="80" y="50" width="6" height="34" fill="#8a3226" ${SW}/>
    <path d="M22 54 Q34 50 40 42 L80 42 Q86 50 98 54 L96 47 Q88 46 84 36 L36 36 Q32 46 24 47Z" fill="#3f6a6a" ${SW}/>
    <path d="M40 42 H80 M38 39 H82" stroke="#2c4f4f" stroke-width="1.6"/><path d="M42 37 Q60 30 78 37" stroke="#6f9c9c" stroke-width="2" fill="none" opacity=".7"/>
    <rect x="34" y="31" width="52" height="6" rx="2" fill="#2f5454" ${SW}/>
    <circle cx="60" cy="27" r="${4 + (glow >= 4 ? 1.5 : 0)}" fill="#f2c94c" ${SW}/>
    <path d="M52 96 Q52 88 60 88 Q68 88 68 96Z" fill="#b5893a" ${SW}/><rect x="50" y="95" width="20" height="4" rx="1.5" fill="#8a6428" ${SW}/>
    <path d="M57 88 V78 M60 88 V76 M63 88 V79" stroke="#7a4d2b" stroke-width="1.4"/><circle cx="57" cy="78" r="1.2" fill="#e8473f"/><circle cx="60" cy="76" r="1.2" fill="#e8473f"/><circle cx="63" cy="79" r="1.2" fill="#e8473f"/>
    <g class="smoke"><path d="M60 74 q-4 -6 0 -11 q4 -5 0 -10" fill="none" stroke="#f4efe6" stroke-width="2.5" stroke-linecap="round" opacity=".6"/></g>
    ${sparks}
  </svg>`;
}

/**
 * @param {{ world: HTMLElement, game: *, failed: (r: *) => boolean }} deps
 * @returns {{ target: () => { el: HTMLElement, rect: object, label: string, act: Function } }}
 */
export function mountShrine({ world, game, failed }) {
  const node = document.createElement('div');
  node.className = 'prop shrine';
  Object.assign(node.style, {
    left: `${SHRINE_SPOT.x}px`, top: `${SHRINE_SPOT.y}px`, width: `${SHRINE_SPOT.w}px`, height: `${SHRINE_SPOT.h}px`,
    zIndex: String(SHRINE_SPOT.y + SHRINE_SPOT.h),
  });
  let glow = -1;
  const draw = () => {
    const g = Math.floor(game.state.shrine.level / GLOW_STEP);
    if (g === glow) return;
    glow = g;
    node.innerHTML = bakeSVG(shrineSVG(g), { shadow: [4, 5, 3], box: SHRINE_SPOT.w, anim: '.smoke, .shrine-glow' });
  };
  draw();
  world.append(node);

  function openShrine() {
    const off = game.on('moneyChanged', render);
    const panel = openPanel('Đền thờ', () => off());
    const title = panel.body.closest('.panel').querySelector('h2');
    panel.body.addEventListener('click', (e) => {
      if (!e.target.closest('[data-up]')) return;
      const r = game.upgradeShrine();
      if (failed(r)) return;
      toast(`Đền thờ lên cấp ${r.level} · ngày có thời tiết ${pct(weatherChance(r.level))}`);
      draw();
      render();
    });
    render();
    function render() {
      const { level } = game.state.shrine;
      const max = level >= SHRINE.maxLevel;
      title.textContent = `Đền thờ · cấp ${level}/${SHRINE.maxLevel}`;
      panel.body.innerHTML = `<p>Tỉ lệ ngày có thời tiết: <b>${pct(weatherChance(level))}</b>${max ? '' : ` → <b>${pct(weatherChance(level + 1))}</b> ở cấp ${level + 1}`}</p>
        <p class="empty-note">Ngày có thời tiết, cây trồng dễ ra đột biến theo thời tiết hôm đó.</p>
        ${max ? '<p><b>Đã tối đa</b></p>' : `<div class="actions"><button class="btn" data-up>Nâng cấp · ${fmt(shrineCost(level))} xu</button></div>`}`;
    }
  }

  return { target: () => ({ el: node, rect: SHRINE_FOOT, label: 'Đền thờ · nâng cấp thời tiết', act: openShrine }) };
}
