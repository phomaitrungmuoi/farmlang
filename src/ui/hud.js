// Thanh trên cùng (xu, ngày, đồng hồ, thời tiết), bảng túi đồ 30 ô, quầy bán và nhà kho.
import { ICON, itemSVG, MUT_COLOR } from './sprites.js';
import { toast, openPanel, fmt } from './widgets.js';
import { ERROR_TEXT } from '../core/game.js';
import { BAG_SLOTS, DAY_MS, NIGHT_START, STORAGE } from '../core/config.js';
import { plantPrice, producePrice, hasFrostFire, storageUpgradeCost } from '../core/economy.js';
import { catSVG } from './cats.js';
import { CAT_INFO } from '../data/cats.js';
import { PLANTS } from '../data/plants.js';
import { MUTATION_INFO, FROSTFIRE_LABEL } from '../data/mutations.js';
import { WEATHER_INFO } from '../data/weathers.js';

/** Tên hiển thị của một món. */
export function itemName(item) {
  const p = PLANTS[item.tier - 1];
  switch (item.kind) {
    case 'seed': return `Hạt ${p.name}`;
    case 'plant': return p.name;
    case 'produce': return p.produce;
    case 'withered': return `${p.name} (đã tàn)`;
    case 'fertilizer': return `Phân bón ${MUTATION_INFO[item.mutations[0]]?.name ?? ''}`.trim();
    default: return item.kind;
  }
}

/** Giá bán một món, hoặc null nếu không bán được. */
export function unitPrice(item) {
  if (item.kind === 'plant') return plantPrice(item.tier, item.mutations);
  if (item.kind === 'produce') return producePrice(item.tier, item.mutations);
  return null;
}

const KIND_LABEL = { seed: 'Hạt giống', plant: 'Cây', produce: 'Nông sản', withered: 'Cây tàn', fertilizer: 'Phân bón' };
const chip = (id) => `<i class="chip" style="background:${MUT_COLOR[id]}"></i>`;

/** Ô hiển thị một món (dùng cho túi đồ và bảng chọn hạt). */
export function slotHTML(item) {
  const chips = item.kind === 'fertilizer' ? '' : item.mutations.map(chip).join('');
  return `${itemSVG(item)}${chips ? `<span class="chips">${chips}</span>` : ''}${item.count > 1 ? `<span class="slot-count">${item.count}</span>` : ''}`;
}

function mutationTags(item) {
  if (item.kind === 'fertilizer' || !item.mutations.length) return '';
  const tags = item.mutations.map((m) => `<span class="mut-tag" title="${MUTATION_INFO[m].desc}">${chip(m)}${MUTATION_INFO[m].name}</span>`);
  if (hasFrostFire(item.mutations)) tags.push(`<span class="mut-tag">${chip('frost')}${chip('fire')}${FROSTFIRE_LABEL}</span>`);
  return `<div class="muts">${tags.join('')}</div>`;
}

/**
 * Bảng túi đồ. Ở chế độ quầy bán, món không bán được bị làm mờ và món bán được chọn sẵn.
 * @param {*} game
 * @param {{ sell?: boolean }} [opts]
 */
export function openBag(game, { sell = false } = {}) {
  let selected = null;
  const off = game.on('inventoryChanged', render);
  const panel = openPanel(sell ? 'Quầy bán' : 'Túi đồ', () => off());
  panel.body.addEventListener('click', onClick);
  render();

  function render() {
    const bag = game.state.bag;
    if (!bag.some((it) => it.id === selected)) selected = sell ? (bag.find((it) => unitPrice(it) !== null)?.id ?? null) : null;
    let html = `<p class="empty-note" style="margin:0 0 8px">${bag.length}/${BAG_SLOTS} ô${sell ? ' · chọn cây hoặc nông sản để bán' : ''}</p><div class="slots">`;
    for (let i = 0; i < BAG_SLOTS; i++) {
      const it = bag[i];
      if (!it) { html += '<div class="slot empty"></div>'; continue; }
      const dim = sell && unitPrice(it) === null ? ' dim' : '';
      html += `<button class="slot${it.id === selected ? ' selected' : ''}${dim}" data-id="${it.id}" aria-label="${itemName(it)} × ${it.count}">${slotHTML(it)}</button>`;
    }
    html += `</div><div class="detail">${detailHTML(bag.find((it) => it.id === selected))}</div>`;
    panel.body.innerHTML = html;
  }

  function detailHTML(it) {
    if (!it) return `<p class="empty-note" style="margin:0">${game.state.bag.length ? 'Chọn một món để xem.' : 'Túi đồ trống. Nhặt hạt trên băng chuyền nhé!'}</p>`;
    const tierText = it.tier ? ` · bậc #${it.tier}` : '';
    let html = `<h3>${itemName(it)}</h3><p>${KIND_LABEL[it.kind]}${tierText} · có ${it.count}</p>${mutationTags(it)}`;
    const price = unitPrice(it);
    if (price !== null) {
      html += `<div class="actions"><button class="btn" data-sell="1">Bán 1 · +${fmt(price)} xu</button>`;
      if (it.count > 1) html += `<button class="btn alt" data-sell="${it.count}">Bán hết ${it.count} · +${fmt(price * it.count)} xu</button>`;
      html += '</div>';
    } else if (it.kind === 'seed') {
      html += '<p class="empty-note" style="margin:0">Bấm một ô đất trống để trồng.</p>';
    }
    return html;
  }

  function onClick(e) {
    const sellBtn = e.target.closest('[data-sell]');
    if (sellBtn) {
      const r = game.sell(selected, Number(sellBtn.dataset.sell));
      if (r.ok) toast(`+${fmt(r.earned)} xu`);
      else toast(ERROR_TEXT[r.error] ?? r.error, 'error');
      return;
    }
    const slot = e.target.closest('.slot[data-id]');
    if (slot) { selected = Number(slot.dataset.id); render(); }
  }
}

/**
 * Nhà kho (B-17): hai cột Túi / Kho, chuyển đồ qua moveItem, nâng kho qua upgradeStorage.
 * Mèo đang ở kho hiện ở cột Kho và chiếm ô (chỉ xem; cất/thả mèo ở Hộp mèo).
 * @param {*} game
 */
export function openStorage(game) {
  let selected = null;
  const off = game.on('inventoryChanged', render);
  const panel = openPanel('Nhà kho', () => off());
  panel.body.addEventListener('click', onClick);
  render();

  function render() {
    const { bag, storage, cats, farm, money } = game.state;
    const all = [...bag, ...storage.items];
    if (!all.some((it) => it.id === selected)) selected = null;
    const storeCats = cats.filter((c) => !farm.cats.includes(c.id));
    const total = STORAGE.slots + storage.upgrades * STORAGE.step;
    const cell = (it) => `<button class="slot${it.id === selected ? ' selected' : ''}" data-id="${it.id}" aria-label="${itemName(it)} × ${it.count}" title="${itemName(it)}">${slotHTML(it)}</button>`;
    const catCell = (c) => `<div class="slot store-cat" title="${CAT_INFO[c.type]?.name ?? 'Mèo'} · chiếm 1 ô">${catSVG(c.type)}</div>`;
    const col = (title, used, cap, body, empty) => `<section class="store-col"><h3>${title} <small>${used}/${cap}</small></h3>
      ${body ? `<div class="slots">${body}</div>` : `<p class="empty-note">${empty}</p>`}</section>`;
    const cost = storageUpgradeCost(storage.upgrades);
    panel.body.innerHTML = `<div class="store-cols">
      ${col('Túi', bag.length, BAG_SLOTS, bag.map(cell).join(''), 'Túi trống.')}
      ${col('Kho', storage.items.length + storeCats.length, total, storage.items.map(cell).join('') + storeCats.map(catCell).join(''), 'Kho trống.')}
      </div><div class="detail">${detailHTML(all.find((it) => it.id === selected), bag)}</div>
      <div class="store-up"><span>Nâng kho thêm ${STORAGE.step} ô</span><button class="btn alt" data-up${money < cost ? ' disabled' : ''}>Nâng · ${fmt(cost)} xu</button></div>`;
  }

  function detailHTML(it, bag) {
    if (!it) return '<p class="empty-note" style="margin:0">Chọn một món ở Túi để cất, hoặc ở Kho để lấy.</p>';
    const inBag = bag.includes(it);
    const [to, one, all] = inBag ? ['storage', 'Cất 1', 'Cất hết'] : ['bag', 'Lấy 1', 'Lấy hết'];
    return `<h3>${itemName(it)}</h3><p>${KIND_LABEL[it.kind]} · có ${it.count} · đang ở ${inBag ? 'túi' : 'kho'}</p>${mutationTags(it)}
      <div class="actions"><button class="btn" data-to="${to}" data-n="1">${one}</button>${it.count > 1 ? `<button class="btn alt" data-to="${to}" data-n="${it.count}">${all} ${it.count}</button>` : ''}</div>`;
  }

  function onClick(e) {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.hasAttribute('data-up')) {
      const cost = storageUpgradeCost(game.state.storage.upgrades);
      const r = game.upgradeStorage();
      if (r.ok) toast(`Kho thêm ${STORAGE.step} ô · −${fmt(cost)} xu`);
      else toast(ERROR_TEXT[r.error] ?? r.error, 'error');
      return;
    }
    if (b.dataset.to) {
      const r = game.moveItem(selected, b.dataset.to, Number(b.dataset.n));
      if (!r.ok) toast(ERROR_TEXT[r.error] ?? r.error, 'error');
      return;
    }
    if (b.dataset.id) { selected = Number(b.dataset.id); render(); }
  }
}

/**
 * Dựng thanh trên cùng. Trả về hàm cập nhật gọi mỗi khung hình.
 * @param {HTMLElement} el
 * @param {*} game
 */
export function mountHud(el, game) {
  el.innerHTML = `
    <span class="hud-chip hud-money" title="Xu">${ICON.coin}<b>0</b></span>
    <span class="hud-chip hud-day"><span class="hud-ico"></span><b></b></span>
    <span class="hud-chip hud-weather" title="Thời tiết hôm nay">${ICON.cloud}<b></b></span>
    <span class="hud-spacer"></span>
    <button class="btn hud-bag">Túi đồ <b></b></button>`;
  const money = el.querySelector('.hud-money');
  const moneyText = money.querySelector('b');
  const day = el.querySelector('.hud-day');
  const dayIco = day.querySelector('.hud-ico');
  const dayText = day.querySelector('b');
  const weatherText = el.querySelector('.hud-weather b');
  const bagText = el.querySelector('.hud-bag b');
  el.querySelector('.hud-bag').addEventListener('click', () => openBag(game));
  game.on('moneyChanged', ({ delta }) => {
    if (!delta) return;
    money.classList.remove('bump');
    void money.offsetWidth; // chạy lại hiệu ứng
    money.classList.add('bump');
  });

  const set = (node, text) => { if (node.textContent !== text) node.textContent = text; };
  let night = null;
  return function update() {
    const s = game.state;
    set(moneyText, fmt(s.money));
    const t = s.day.elapsedMs / DAY_MS;
    const mins = Math.floor((6 * 60 + t * 24 * 60) % (24 * 60)); // ngày game bắt đầu 6:00, NIGHT_START 0,75 ứng với 0:00
    set(dayText, `Ngày ${s.day.index} · ${String(Math.floor(mins / 60)).padStart(2, '0')}:${String(mins % 60).padStart(2, '0')}`);
    const isNight = t >= NIGHT_START;
    if (isNight !== night) {
      night = isNight;
      dayIco.innerHTML = isNight ? ICON.moon : ICON.sun;
      day.classList.toggle('hud-night', isNight);
    }
    set(weatherText, s.day.weather ? WEATHER_INFO[s.day.weather].name : 'Trời quang');
    set(bagText, `${s.bag.length}/${BAG_SLOTS}`);
  };
}
