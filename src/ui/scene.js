// Khung cảnh tĩnh theo docs/layout-wireframe.png: HUD, thùng phân, cửa hàng, vườn + kho, 12 ô đất, băng chuyền + cây đại thụ.
import { stallSVG, compostSVG, shedSVG, gardenSVG, treeSVG } from './sprites.js';
import { MAX_PLOTS } from '../core/config.js';

export const STALLS = [
  { id: 'sell', name: 'Quầy bán' },
  { id: 'upgrade', name: 'Nâng cấp cây', soon: true },
  { id: 'cat', name: 'Hộp mèo', soon: true },
  { id: 'clothes', name: 'Trang phục', soon: true },
];

const el = (tag, cls, html = '') => {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html) e.innerHTML = html;
  return e;
};

/**
 * Dựng khung cảnh vào `root`, trả về các nút cần cập nhật.
 * @param {HTMLElement} root
 */
export function buildScene(root) {
  root.textContent = '';
  const scene = el('main', 'scene');
  scene.setAttribute('aria-label', 'Nông trại');

  const hud = el('header', 'zone hud');

  const compost = el('section', 'zone compost');
  compost.setAttribute('aria-label', 'Thùng ủ phân');
  compost.innerHTML = `${compostSVG()}<div class="compost-info">Thùng ủ phân<div class="meter"><i></i></div><small class="compost-num">0/100</small></div>`;

  const shops = el('nav', 'zone shops');
  shops.setAttribute('aria-label', 'Cửa hàng');
  for (const s of STALLS) {
    const b = el('button', `stall${s.soon ? ' soon' : ''}`, `${stallSVG(s.id)}<span class="stall-name">${s.name}</span>${s.soon ? '<span class="stall-soon">Sắp có</span>' : ''}`);
    b.dataset.stall = s.id;
    b.setAttribute('aria-label', s.name);
    shops.append(b);
  }

  const garden = el('section', 'zone garden');
  garden.setAttribute('aria-label', 'Vườn');
  const shed = el('button', 'garden-shed', shedSVG());
  shed.setAttribute('aria-label', 'Nhà kho');
  const field = el('div', 'garden-field', `${gardenSVG()}<span class="zone-tag">Vườn</span>`);
  const spots = el('div', 'garden-spots');
  for (let i = 0; i < 7; i++) spots.append(el('div', 'garden-spot'));
  field.append(spots);
  garden.append(shed, field);

  const plots = el('section', 'zone plots');
  plots.setAttribute('aria-label', 'Ô đất');
  const plotEls = Array.from({ length: MAX_PLOTS }, (_, i) => {
    const b = el('button', 'plot');
    b.dataset.plot = i;
    plots.append(b);
    return b;
  });

  const beltZone = el('section', 'zone belt-zone');
  beltZone.setAttribute('aria-label', 'Băng chuyền và cây đại thụ');
  const belt = el('div', 'belt', '<div class="belt-surface"></div><div class="belt-front"></div>');
  const seeds = el('div', 'belt-seeds');
  belt.append(seeds);
  const treePanel = el('div', 'tree-panel');
  beltZone.append(belt, el('div', 'tree', treeSVG()), treePanel);

  scene.append(hud, compost, shops, garden, plots, beltZone);
  root.append(scene);
  return { scene, hud, compost, shops, shed, plotEls, seeds, treePanel };
}
