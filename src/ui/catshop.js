// Hộp mèo và quản lý mèo (B-11). Chỉ đọc game.state; ghi qua buyCatBox, placeCat, sellCat, setCatCompostThreshold.
import { catSVG } from './cats.js';
import { seedSVG } from './sprites.js';
import { toast, openPanel, fmt } from './widgets.js';
import { CATS, CAT_BOX_PRICE, CAT_SELL_PRICE, CAT_AFFECTION, FARM, TIER_COUNT } from '../core/config.js';
import { CAT_INFO } from '../data/cats.js';
import { PLANTS } from '../data/plants.js';

const L = '#4a2c17';
const BOX = `<svg viewBox="0 0 100 90" aria-hidden="true">
  <ellipse cx="54" cy="84" rx="40" ry="5" fill="#3a200e" opacity=".25"/>
  <path d="M14 36 L86 36 L82 82 L18 82Z" fill="#c99057" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M30 50 q3 -4 6 0 q3 -4 6 0 M58 50 q3 -4 6 0 q3 -4 6 0" stroke="${L}" stroke-width="2" fill="none"/>
  <path d="M40 62 q10 8 20 0" stroke="${L}" stroke-width="2" fill="none"/>
  <g class="box-lid"><path d="M10 26 L90 26 L88 38 L12 38Z" fill="#e0a868" stroke="${L}" stroke-width="2.5" stroke-linejoin="round"/>
  <path d="M42 26 h16 v12 h-16Z" fill="#f2c94c" stroke="${L}" stroke-width="2"/></g></svg>`;
const PAW = `<svg viewBox="0 0 20 20" aria-hidden="true"><g fill="#fff8ec" stroke="${L}" stroke-width="1.2"><ellipse cx="10" cy="13" rx="5" ry="4"/>
  <circle cx="4.5" cy="7.5" r="2"/><circle cx="8.5" cy="4.5" r="2"/><circle cx="12.5" cy="4.5" r="2"/><circle cx="16" cy="7.5" r="2"/></g></svg>`;
const CATCH_MS = 1500;

const pctText = (p) => `${String(+(p * 100).toFixed(2)).replace('.', ',')}%`;

/**
 * @param {{ game: *, failed: (r: *) => boolean, seedEl: (seed: object) => HTMLElement|undefined, catNode: (id: number) => HTMLElement|undefined }} deps
 */
export function mountCats({ game, failed, seedEl, catNode }) {
  // Mèo nhặt hạt: hạt trên băng chuyền in dấu chân rồi bay đi; mèo trong vườn ôm hạt một lúc
  game.on('seedPicked', ({ seed, by }) => {
    if (by === 'player') return;
    const el = seedEl(seed);
    if (el) { el.classList.add('cat-picked'); el.insertAdjacentHTML('beforeend', `<span class="paw">${PAW}</span>`); }
    const node = catNode(by);
    if (!node) return;
    node.querySelector('.cat-catch')?.remove();
    const bubble = document.createElement('span');
    bubble.className = 'cat-catch';
    bubble.innerHTML = seedSVG(seed.tier);
    node.append(bubble);
    setTimeout(() => bubble.remove(), CATCH_MS);
  });

  const typeOf = (cat) => CATS.find((t) => t.id === cat.type);
  const catName = (cat) => CAT_INFO[cat.type]?.name ?? 'Mèo';

  function openCatShop() {
    let opening = null; // mèo vừa mở hộp
    let sellAsk = null; // id mèo đang hỏi lại trước khi bán
    const off = game.on('inventoryChanged', render);
    const panel = openPanel('Hộp mèo', () => off());
    panel.body.addEventListener('click', onClick);
    panel.body.addEventListener('change', onChange);
    render();

    function render() {
      const { money, cats, farm, catCompostThreshold } = game.state;
      if (opening && !cats.some((c) => c.id === opening.id)) opening = null;
      const inFarm = cats.filter((c) => farm.cats.includes(c.id));
      const inStore = cats.filter((c) => !farm.cats.includes(c.id));
      const row = (cat, here) => {
        const t = typeOf(cat);
        const asking = sellAsk === cat.id;
        return `<div class="cat-row"><div class="cat-pic">${catSVG(cat.type)}</div><div class="cat-info">
          <b>${catName(cat)}</b><small>Nhặt hạt đến #${t.maxTier} · mỗi ${t.pickMs / 1000} giây</small>
          <span class="meter" title="Thân thiết ${cat.affection}/${CAT_AFFECTION.max}"><i style="transform:scaleX(${cat.affection / CAT_AFFECTION.max})"></i></span></div>
          <div class="cat-acts"><button class="btn alt" data-place="${cat.id}" data-to="${here ? 0 : 1}"${!here && farm.cats.length >= FARM.maxCats ? ' disabled' : ''}>${here ? 'Cất vào kho' : 'Ra vườn'}</button>
          <button class="btn${asking ? ' danger' : ''}" data-sell="${cat.id}">${asking ? 'Bán thật?' : `Bán · ${fmt(CAT_SELL_PRICE)} xu`}</button></div></div>`;
      };
      const odds = CATS.map((t) => `<li>${CAT_INFO[t.id].name} <span>${pctText(t.chance)}</span></li>`).join('');
      const thrOpts = Array.from({ length: TIER_COUNT + 1 }, (_, i) => i + 1).map((k) =>
        `<option value="${k}"${k === catCompostThreshold ? ' selected' : ''}>${k === 1 ? 'Không ủ hạt nào' : `Hạt #1–#${k - 1} (đến ${PLANTS[k - 2].name})`}</option>`).join('');
      const intro = opening
        ? `<p class="catbox-new">Bạn nhận được <b>${catName(opening)}</b>! ${farm.cats.includes(opening.id) ? 'Mèo đã vào vườn.' : 'Vườn đủ 4 con, mèo vào kho.'}</p>`
        : '<p>Mỗi hộp có 1 con mèo ngẫu nhiên. Mèo trong vườn tự nhặt hạt trên băng chuyền.</p>';
      panel.body.innerHTML = `<div class="catbox-buy"><div class="catbox${opening ? ' open' : ''}">${BOX}${opening ? `<div class="catbox-cat">${catSVG(opening.type)}</div>` : ''}</div>
        <div>${intro}<div class="actions"><button class="btn" data-buy${money < CAT_BOX_PRICE ? ' disabled' : ''}>Mua hộp · ${fmt(CAT_BOX_PRICE)} xu</button></div>
        <details class="cat-odds"><summary>Tỉ lệ ra mèo</summary><ul>${odds}</ul></details></div></div>
        <h3>Trong vườn (${inFarm.length}/${FARM.maxCats})</h3>${inFarm.map((c) => row(c, true)).join('') || '<p class="empty-note">Chưa có mèo trong vườn.</p>'}
        <h3>Trong kho (${inStore.length})</h3>${inStore.map((c) => row(c, false)).join('') || '<p class="empty-note">Kho chưa có mèo.</p>'}
        <label class="cat-threshold"><span>Hạt mèo nhặt đi thẳng vào thùng ủ phân</span><select data-threshold>${thrOpts}</select></label>`;
    }

    function onClick(e) {
      const b = e.target.closest('button');
      if (!b || b.disabled) return;
      if (b.hasAttribute('data-buy')) {
        const r = game.buyCatBox(); // inventoryChanged vẽ lại trước khi opening được gán, nên vẽ lần nữa
        if (failed(r)) return;
        opening = r.cat; sellAsk = null; render();
        return;
      }
      if (b.dataset.place) {
        if (failed(game.placeCat(Number(b.dataset.place), b.dataset.to === '1'))) return;
        opening = null; sellAsk = null; render();
        return;
      }
      if (b.dataset.sell) {
        const id = Number(b.dataset.sell);
        if (sellAsk !== id) { sellAsk = id; render(); return; }
        const cat = game.state.cats.find((c) => c.id === id);
        if (failed(game.sellCat(id))) return;
        toast(`Đã bán ${cat ? catName(cat) : 'mèo'} · +${fmt(CAT_SELL_PRICE)} xu`);
        sellAsk = null; render();
      }
    }

    function onChange(e) {
      if (!e.target.matches('[data-threshold]')) return;
      if (!failed(game.setCatCompostThreshold(Number(e.target.value)))) toast('Đã đổi ngưỡng ủ phân cho mèo');
    }
  }

  return { openCatShop };
}
