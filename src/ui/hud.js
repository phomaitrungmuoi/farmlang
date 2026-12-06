// Thanh trên cùng (xu, ngày, đồng hồ, thời tiết), bảng túi đồ 30 ô, quầy bán và nhà kho.
import { ICON, itemSVG, MUT_COLOR } from './sprites.js';
import { toast, openPanel, fmt } from './widgets.js';
import { ERROR_TEXT } from '../core/game.js';
import { BAG_SLOTS, DAY_MS, NIGHT_START, STORAGE, QUIZ } from '../core/config.js';
import { plantPrice, producePrice, hasFrostFire, storageUpgradeCost } from '../core/economy.js';
import { catSVG } from './cats.js';
import { CAT_INFO } from '../data/cats.js';
import { PLANTS } from '../data/plants.js';
import { MUTATION_INFO, FROSTFIRE_LABEL } from '../data/mutations.js';
import { WEATHER_INFO } from '../data/weathers.js';
import { rarityOf } from '../data/rarity.js';
import { getDecks, setDecks, openVocabStats } from '../vocab/quiz.js';

const GEAR = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" fill-rule="evenodd" d="M10.3 2h3.4l.5 2.6 1.6.7 2.2-1.5 2.4 2.4-1.5 2.2.7 1.6 2.4.5v3.4l-2.6.5-.7 1.6 1.5 2.2-2.4 2.4-2.2-1.5-1.6.7-.5 2.6h-3.4l-.5-2.6-1.6-.7-2.2 1.5-2.4-2.4 1.5-2.2-.7-1.6L2 13.7v-3.4l2.6-.5.7-1.6-1.5-2.2 2.4-2.4 2.2 1.5 1.6-.7zM12 8.5a3.5 3.5 0 1 0 0 7 3.5 3.5 0 0 0 0-7z"/></svg>';

/** Tên hiển thị của một món. */
export function itemName(item) {
  const p = PLANTS[item.tier - 1];
  switch (item.kind) {
    case 'seed': return `Hạt ${p.name} · ${rarityOf(item.tier).name}`;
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
    if (!it) return `<p class="empty-note" style="margin:0">${game.state.bag.length ? 'Chọn một món để xem.' : 'Túi đồ trống. Nhặt hạt trên suối nhé!'}</p>`;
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
    <button class="btn hud-bag">Túi đồ <b></b></button>
    <button class="btn hud-gear" aria-label="Cài đặt" title="Cài đặt">${GEAR}</button>`;
  const money = el.querySelector('.hud-money');
  const moneyText = money.querySelector('b');
  const day = el.querySelector('.hud-day');
  const dayIco = day.querySelector('.hud-ico');
  const dayText = day.querySelector('b');
  const weatherText = el.querySelector('.hud-weather b');
  const bagText = el.querySelector('.hud-bag b');
  el.querySelector('.hud-bag').addEventListener('click', () => openBag(game));
  el.querySelector('.hud-gear').addEventListener('click', () => openSettings(game));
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

// ---------- Đồ họa nhẹ (B-24): lưu ở key riêng của giao diện, không vào save game ----------
const UI_KEY = 'farmlang-ui';
const uiPrefs = () => { try { return JSON.parse(localStorage.getItem(UI_KEY)) ?? {}; } catch { return {}; } };
const SLOW_FRAME_MS = 24; // khung hình trung vị chậm hơn mức này (dưới ~40 khung/giây) thì tự bật đồ họa nhẹ

/** Bật/tắt đồ họa nhẹ; `remember` ghi lựa chọn của người chơi (lần sau không tự quyết nữa). */
export function setLiteGraphics(on, remember = false) {
  document.documentElement.classList.toggle('gfx-lite', on);
  if (!remember) return;
  try { localStorage.setItem(UI_KEY, JSON.stringify({ ...uiPrefs(), lite: on })); } catch { /* trình duyệt chặn lưu: chỉ áp dụng lần này */ }
}

/** Lúc vào game: theo lựa chọn đã lưu; chưa chọn thì bật trên màn cảm ứng, hoặc khi vài giây đầu khung hình chậm. */
export function initLiteGraphics() {
  const saved = uiPrefs().lite;
  if (typeof saved === 'boolean') { setLiteGraphics(saved); return; }
  if (matchMedia('(pointer: coarse)').matches) { setLiteGraphics(true); return; }
  const gaps = [];
  let last = 0;
  const tick = (now) => {
    if (document.visibilityState !== 'visible') return; // tab ẩn: không đo được
    if (last) gaps.push(now - last);
    last = now;
    if (gaps.length < 120) { requestAnimationFrame(tick); return; }
    gaps.sort((x, y) => x - y);
    if (gaps[gaps.length >> 1] > SLOW_FRAME_MS && typeof uiPrefs().lite !== 'boolean') setLiteGraphics(true);
  };
  setTimeout(() => requestAnimationFrame(tick), 1500); // bỏ qua lúc trang mới tải
}

/** Bảng cài đặt (B-19): bộ từ, thống kê từ vựng, chơi lại từ đầu (hỏi 2 lần); đồ họa nhẹ (B-24). */
export function openSettings(game) {
  let step = 0; // 0: bình thường, 1–2: đang hỏi lại trước khi chơi lại
  const panel = openPanel('Cài đặt');
  render();

  function render() {
    const decks = getDecks();
    const deckBoxes = QUIZ.decks.map((d) => {
      const on = decks.includes(d);
      const last = on && decks.length === 1;
      return `<label class="deck-opt${last ? ' last' : ''}" title="${last ? 'Cần giữ ít nhất 1 bộ' : ''}"><input type="checkbox" data-deck="${d}"${on ? ' checked' : ''}${last ? ' disabled' : ''}> ${d}</label>`;
    }).join('');
    const resetHTML = [
      '<button class="btn alt" data-reset>Chơi lại từ đầu</button>',
      `<p class="danger-note">Chơi lại sẽ <b>mất hết tiến độ</b>: xu, hạt, cây, ô đất, mèo, kho, trang phục và từ vựng đã học. Không lấy lại được.</p>
        <div class="actions"><button class="btn danger" data-reset>Tôi hiểu, xóa hết</button><button class="btn alt" data-cancel>Thôi</button></div>`,
      `<p class="danger-note"><b>Hỏi lần cuối:</b> xóa toàn bộ tiến độ và bắt đầu save mới?</p>
        <div class="actions"><button class="btn danger" data-reset>Xóa và chơi lại</button><button class="btn alt" data-cancel>Thôi, giữ lại</button></div>`,
    ][step];
    panel.body.innerHTML = `<h3>Bộ từ vựng</h3><p class="empty-note">Câu hỏi lấy từ các bộ được chọn. Luôn giữ ít nhất 1 bộ.</p>
      <div class="deck-opts">${deckBoxes}</div>
      <div class="actions"><button class="btn" data-stats>Thống kê từ vựng</button></div>
      <h3>Đồ họa</h3><label class="deck-opt"><input type="checkbox" data-lite${document.documentElement.classList.contains('gfx-lite') ? ' checked' : ''}> Đồ họa nhẹ</label>
      <p class="empty-note">Bớt hiệu ứng trang trí cho game mượt hơn trên điện thoại.</p>
      <h3>Chơi lại</h3>${resetHTML}`;
  }

  panel.body.addEventListener('change', (e) => {
    if (e.target.matches('[data-lite]')) { setLiteGraphics(e.target.checked, true); return; }
    const box = e.target.closest('[data-deck]');
    if (!box) return;
    const next = QUIZ.decks.filter((d) => (d === box.dataset.deck ? box.checked : getDecks().includes(d)));
    setDecks(next); // bỏ qua nếu rỗng
    render();
  });
  panel.body.addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.hasAttribute('data-stats')) { panel.close(); openVocabStats(); return; }
    if (b.hasAttribute('data-cancel')) step = 0;
    else if (b.hasAttribute('data-reset') && step < 2) step++;
    else if (b.hasAttribute('data-reset')) {
      game.reset();
      location.reload(); // nạp lại để mọi phần UI và bộ nhớ tạm của câu hỏi bắt đầu từ save mới
      return;
    } else return;
    render();
  });
}
