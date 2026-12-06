// Quầy trang phục (B-18): 5 thẻ × 25 món, mặc thử trước khi mua. Chỉ đọc game.state; ghi qua buyClothing và equip.
import { characterSVG } from './player.js';
import { toast, openPanel, fmt } from './widgets.js';
import { ERROR_TEXT } from '../core/game.js';
import { CLOTHING_SLOTS, CLOTHING_PRICES } from '../core/config.js';
import { CLOTHING } from '../data/clothing.js';

const TAB_NAME = { hair: 'Tóc', hat: 'Nón', top: 'Áo', bottom: 'Quần/váy', glasses: 'Kính' };
// Khung cắt hình trong ô: phần đầu, mắt, thân trên, chân
const CROP = { hair: '2 -12 44 46', hat: '2 -12 44 46', glasses: '8 6 32 30', top: '4 24 40 30', bottom: '4 38 40 26' };
const priceOf = (item) => CLOTHING_PRICES[item.row - 1];

/** @param {*} game */
export function openWardrobe(game) {
  let tab = 'hair';
  let selected = game.state.clothing.equipped.hair ?? 'hair-1';
  const panel = openPanel('Trang phục');
  panel.body.addEventListener('click', onClick);
  render();

  function render() {
    const { owned, equipped } = game.state.clothing;
    const item = CLOTHING.find((c) => c.id === selected);
    const tryOn = { ...equipped, [item.slot]: item.id };
    const tabs = CLOTHING_SLOTS.map((s) => `<button class="tab${tab === s ? ' on' : ''}" role="tab" aria-selected="${tab === s}" data-tab="${s}">${TAB_NAME[s]}</button>`).join('');
    const cards = CLOTHING.filter((c) => c.slot === tab).map((c) => {
      const state = equipped[c.slot] === c.id ? 'Đang mặc' : owned.includes(c.id) ? 'Đã có' : `${fmt(priceOf(c))} xu`;
      return `<button class="cloth-card${c.id === selected ? ' selected' : ''}${owned.includes(c.id) ? ' owned' : ''}${c.row > 20 ? ' rare' : ''}" data-id="${c.id}" aria-label="${c.name} · ${state}">
        ${characterSVG('down', { [c.slot]: c.id }, { viewBox: CROP[c.slot] })}<b>${c.name}</b><small>${state}</small></button>`;
    }).join('');
    panel.body.innerHTML = `<div class="wardrobe-top">
        <div class="wardrobe-model"><div class="model-main">${characterSVG('down', tryOn)}</div>
          <div class="model-dirs"><span>${characterSVG('side', tryOn)}</span><span>${characterSVG('up', tryOn)}</span></div></div>
        <div class="wardrobe-detail">${detailHTML(item, owned, equipped)}</div></div>
      <div class="tabs tabs-tight" role="tablist">${tabs}</div><div class="cloth-grid">${cards}</div>`;
  }

  function detailHTML(item, owned, equipped) {
    const has = owned.includes(item.id);
    const price = priceOf(item);
    let btns;
    if (!has) btns = `<button class="btn" data-buy${game.state.money < price ? ' disabled' : ''}>Mua · ${fmt(price)} xu</button>`;
    else if (equipped[item.slot] === item.id) btns = '<button class="btn" disabled>Đang mặc</button>';
    else btns = '<button class="btn" data-wear>Mặc</button>';
    if (equipped[item.slot]) btns += `<button class="btn alt" data-off>Bỏ ${TAB_NAME[item.slot].toLowerCase()}</button>`;
    return `<h3>${item.name}</h3><p>${TAB_NAME[item.slot]} · hàng ${item.row}${item.row > 20 ? ' · hiếm' : ''}</p>
      <p class="empty-note">${has ? 'Đã có trong tủ đồ.' : 'Đang mặc thử. Mua để giữ lại.'}</p><div class="actions">${btns}</div>`;
  }

  function onClick(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    const item = CLOTHING.find((c) => c.id === selected);
    let r = { ok: true };
    if (b.dataset.tab) {
      tab = b.dataset.tab;
      selected = game.state.clothing.equipped[tab] ?? `${tab}-1`;
    } else if (b.dataset.id) {
      selected = b.dataset.id;
    } else if (b.hasAttribute('data-buy')) {
      r = game.buyClothing(item.id);
      if (r.ok) toast(`Đã mua ${item.name} · −${fmt(priceOf(item))} xu`);
    } else if (b.hasAttribute('data-wear') || b.hasAttribute('data-off')) {
      r = game.equip(item.slot, b.hasAttribute('data-wear') ? item.id : null);
    } else return;
    if (!r.ok) { toast(ERROR_TEXT[r.error] ?? r.error, 'error'); return; }
    render();
  }
}
