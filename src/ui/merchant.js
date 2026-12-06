// Thương nhân ban đêm (B-22, Q20): xe hàng có đèn lồng đứng cạnh suối khi state.merchant khác null.
// Chỉ đọc game.state; mọi thay đổi qua game.merchantDeal. Tự vẽ, không dựa theo nhân vật có sẵn.
import { seedSVG } from './sprites.js';
import { bakeSVG } from './bake.js';
import { itemName } from './hud.js';
import { toast, openPanel, fmt } from './widgets.js';
import { PLANTS } from '../data/plants.js';
import { rarityOf } from '../data/rarity.js';

// Bãi cỏ dưới sân ô đất, giữa lối cạnh vườn và lối cổng sân, trên suối; không chắn lối đi (không thêm collider)
export const MERCHANT_SPOT = { x: 590, y: 650, w: 150, h: 120 };
const L = '#4a2c17';
const SW = `stroke="${L}" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"`;

/** Xe hàng có mái vải, bao hạt, đèn lồng treo trên cần; người bán đội nón rộng vành, khoác áo choàng. */
export const merchantSVG = () => `<svg viewBox="0 0 150 120" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
  <ellipse cx="74" cy="112" rx="70" ry="7" fill="#2a1608" opacity=".35"/>
  <path d="M30 40 V96 M112 40 V96" stroke="${L}" stroke-width="4"/>
  <rect x="22" y="70" width="98" height="26" rx="4" fill="#9a6a3a" ${SW}/>
  <path d="M26 80 H116 M26 88 H116" stroke="#6b4224" stroke-width="2"/>
  <path d="M34 70 q6 -16 14 0Z" fill="#d9c08a" ${SW}/><path d="M50 70 q7 -20 16 0Z" fill="#c9a86a" ${SW}/>
  <path d="M68 70 q6 -14 13 0Z" fill="#e0c890" ${SW}/><circle cx="92" cy="64" r="6" fill="#f2c94c" ${SW}/><circle cx="104" cy="66" r="5" fill="#c78ae8" ${SW}/>
  <path d="M16 42 L72 26 L128 42 L124 50 Q113 44 102 50 Q91 44 80 50 Q69 44 58 50 Q47 44 36 50 Q25 44 20 50Z" fill="#5a7fc0" ${SW}/>
  <path d="M38 36 L72 26 L90 31" stroke="#fff6dc" stroke-width="3" opacity=".5" fill="none"/>
  <circle cx="34" cy="100" r="11" fill="#7a4d2b" ${SW}/><circle cx="34" cy="100" r="3" fill="${L}"/>
  <circle cx="108" cy="100" r="11" fill="#7a4d2b" ${SW}/><circle cx="108" cy="100" r="3" fill="${L}"/>
  <path d="M128 42 V20 Q128 14 136 14 H140" fill="none" stroke="${L}" stroke-width="3"/>
  <circle class="merchant-glow" cx="140" cy="30" r="14" fill="#ffd36b" opacity=".45"/>
  <path d="M140 14 V20" stroke="${L}" stroke-width="2"/>
  <rect x="134" y="20" width="12" height="16" rx="3" fill="#f6b44a" ${SW}/><path d="M134 25 H146 M134 31 H146" stroke="#b5521f" stroke-width="1.5"/>
  <g class="merchant-man">
    <path d="M2 108 Q4 76 14 66 Q22 62 30 66 Q38 76 38 108Z" fill="#6b4c8c" ${SW}/>
    <path d="M14 70 L20 106 M26 70 L22 106" stroke="#4e3568" stroke-width="2"/>
    <circle cx="20" cy="56" r="10" fill="#f2c9a0" ${SW}/>
    <path d="M15 56 h2 M23 56 h2" stroke="${L}" stroke-width="2"/><path d="M17 61 q3 2 6 0" stroke="${L}" stroke-width="1.6" fill="none"/>
    <path d="M14 63 q6 8 12 0 q-2 6 -6 7 q-4 -1 -6 -7Z" fill="#e8e0d0" ${SW}/>
    <path d="M-2 50 Q20 40 42 50 Q34 52 20 52 Q6 52 -2 50Z" fill="#8a5a2b" ${SW}/>
    <path d="M8 49 Q10 34 20 33 Q30 34 32 49Z" fill="#a8703f" ${SW}/><path d="M9 45 H31" stroke="#f2c94c" stroke-width="2.5"/>
  </g></svg>`;

/**
 * @param {{ world: HTMLElement, game: *, failed: (r: *) => boolean }} deps
 * @returns {{ target: () => (null | { el: HTMLElement, rect: object, label: string, act: Function }) }}
 */
export function mountMerchant({ world, game, failed }) {
  const node = document.createElement('div');
  node.className = 'prop merchant';
  node.innerHTML = bakeSVG(merchantSVG(), { anim: '.merchant-glow' });
  Object.assign(node.style, {
    left: `${MERCHANT_SPOT.x}px`, top: `${MERCHANT_SPOT.y}px`, width: `${MERCHANT_SPOT.w}px`, height: `${MERCHANT_SPOT.h}px`,
    zIndex: String(MERCHANT_SPOT.y + MERCHANT_SPOT.h),
  });
  // quầng đèn lồng nằm trên lớp tối ban đêm, như đèn cột trong sân
  const light = document.createElement('div');
  light.className = 'lamp-light';
  Object.assign(light.style, { left: `${MERCHANT_SPOT.x + 50}px`, top: `${MERCHANT_SPOT.y - 40}px`, width: '180px', height: '140px', zIndex: '3901' });
  const show = (on) => { node.hidden = !on; light.hidden = !on; };
  show(Boolean(game.state.merchant));
  world.append(node, light);

  let panel = null;
  game.on('merchantArrived', () => {
    show(true);
    toast('Thương nhân đã đến, xe hàng đậu cạnh suối. Có hàng đổi và bán hạt đến sáng!');
  });
  game.on('merchantLeft', () => {
    show(false);
    panel?.close();
    toast('Thương nhân đã rời đi');
  });

  const held = (tier) => [...game.state.bag, ...game.state.storage.items]
    .filter((it) => it.kind === 'seed' && it.tier === tier).reduce((s, it) => s + it.count, 0);
  const seedName = (tier) => `Hạt ${PLANTS[tier - 1].name}`;

  function dealHTML(d) {
    if (d.kind === 'trade') {
      const have = held(d.tier);
      const why = d.done ? '' : have < d.count ? `Còn thiếu ${d.count - have} hạt` : '';
      return `<div class="deal">
        <div class="deal-pics">${seedSVG(d.tier)}<span class="deal-n">×${d.count}</span><b aria-hidden="true">→</b>${seedSVG(d.tier + 1)}</div>
        <div class="deal-text"><b>Đưa ${d.count} ${seedName(d.tier)} → 1 ${seedName(d.tier + 1)}</b>
          <small>${rarityOf(d.tier + 1).name} · bạn có ${have} hạt (túi và kho)${why ? ` · ${why}` : ''}</small></div>
        <button class="btn" data-deal="${d.id}"${d.done || why ? ' disabled' : ''}>${d.done ? 'Đã đổi' : 'Đổi'}</button></div>`;
    }
    const why = d.done ? '' : game.state.money < d.price ? `Thiếu ${fmt(d.price - game.state.money)} xu` : '';
    return `<div class="deal">
      <div class="deal-pics">${seedSVG(d.tier)}</div>
      <div class="deal-text"><b>${itemName({ kind: 'seed', tier: d.tier, mutations: [] })}</b>
        <small>Giá ${fmt(d.price)} xu${why ? ` · ${why}` : ''}</small></div>
      <button class="btn" data-deal="${d.id}"${d.done || why ? ' disabled' : ''}>${d.done ? 'Đã mua' : `Mua · ${fmt(d.price)} xu`}</button></div>`;
  }

  function openShop() {
    if (!game.state.merchant) return;
    const offs = [game.on('inventoryChanged', render), game.on('moneyChanged', render)];
    panel = openPanel('Thương nhân ban đêm', () => { offs.forEach((off) => off()); panel = null; });
    panel.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-deal]');
      if (!b || b.disabled) return;
      const r = game.merchantDeal(Number(b.dataset.deal));
      if (failed(r)) return;
      toast(`Nhận 1 ${seedName(r.item.tier)} (${rarityOf(r.item.tier).name})`, 'info', seedSVG(r.item.tier));
      render();
    });
    render();
    function render() {
      const m = game.state.merchant;
      if (!m) { panel?.close(); return; }
      panel.body.innerHTML = `<p class="empty-note">Chỉ ghé ban đêm, trời sáng là đi. Đổi hạt không cần trả lời từ vựng.</p>
        <div class="deals">${m.deals.map(dealHTML).join('')}</div>`;
    }
  }

  const rect = { x: MERCHANT_SPOT.x + 4, y: MERCHANT_SPOT.y + 90, w: MERCHANT_SPOT.w - 8, h: 30 };
  return {
    target: () => (game.state.merchant ? { el: node, rect, label: 'Thương nhân · đổi và mua hạt', act: openShop } : null),
  };
}
