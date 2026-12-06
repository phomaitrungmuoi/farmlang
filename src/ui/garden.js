// Vườn — trại cá nhân (B-08): 8 chỗ cây trưởng thành cho nông sản mỗi 5 phút, tối đa 4 mèo đi lại.
// Cây thu vô hạn, nhổ được về túi (Q18). Chỉ đọc game.state; mọi thay đổi qua moveToFarm, harvestFarmAll, uprootFarm, interactCat. Cây vẽ theo p.spot (B-15).
import { gardenSpots, GARDEN } from './world.js';
import { plantSVG } from './sprites.js';
import { catSVG } from './cats.js';
import { slotHTML, itemName } from './hud.js';
import { toast, openPanel, mmss } from './widgets.js';
import { FARM, CAT_INTERACTIONS, CAT_AFFECTION } from '../core/config.js';
import { PLANTS } from '../data/plants.js';
import { CAT_INFO } from '../data/cats.js';

const SPOT_PX = 76;
const CAT_PX = 56;
const CAT_SPEED = 28; // px/s
const CAT_AREA = { x: GARDEN.x + 26, y: GARDEN.y + 50, w: GARDEN.w - 52, h: GARDEN.h - 80 };
const SIGN = { x: 446, y: 404 }; // biển ngoài cổng vườn
const ACT_NAME = { pet: 'Sờ', hug: 'Ôm', brush: 'Chải' };

const el = (cls, html = '') => {
  const e = document.createElement('div');
  e.className = cls;
  e.innerHTML = html;
  return e;
};
const randIn = (a) => ({ x: a.x + Math.random() * a.w, y: a.y + Math.random() * a.h });

/**
 * @param {{ world: HTMLElement, game: *, withQuiz: Function, failed: Function, openFertilize: Function }} deps
 */
export function mountGarden({ world, game, withQuiz, failed, openFertilize }) {
  const spots = gardenSpots();
  const spotEls = spots.map(({ x, y }) => {
    const n = el('prop farm-spot');
    Object.assign(n.style, { left: `${x - SPOT_PX / 2}px`, top: `${y - SPOT_PX + 8}px`, width: `${SPOT_PX}px`, height: `${SPOT_PX}px`, zIndex: String(y) });
    return n;
  });
  const sign = el('prop farm-sign', '<b>Vườn</b><span class="farm-sign-info"></span>');
  Object.assign(sign.style, { left: `${SIGN.x - 52}px`, top: `${SIGN.y - 56}px`, width: '104px', height: '56px', zIndex: String(SIGN.y) });
  world.append(...spotEls, sign);

  /** @type {Map<number, { node: HTMLElement, x: number, y: number, tx: number, ty: number, wait: number }>} */
  const catEls = new Map();
  const plantAt = (i) => game.state.farm.plants.find((p) => p.spot === i);
  const readyCount = () => game.state.farm.plants.filter((p) => p.cycleMs >= FARM.cycleMs).length;

  // ---------- Hành động ----------
  async function harvestAll() {
    const r = await withQuiz((opts) => game.harvestFarmAll(opts));
    if (!r) return;
    const total = r.items.reduce((s, it) => s + it.count, 0);
    toast(`Đã thu ${total} nông sản từ ${r.items.length} cây`);
  }

  /** @param {number} [spot] chỗ người chơi đang đứng; bỏ trống thì core chọn chỗ trống đầu tiên */
  function choosePlant(spot) {
    const plants = game.state.bag.filter((it) => it.kind === 'plant');
    if (!plants.length) { toast('Túi chưa có cây. Thu hoạch ở ô đất rồi đem vào vườn nhé!', 'error'); return; }
    const pick = (id) => { panel.close(); if (!failed(game.moveToFarm(id, spot == null ? {} : { spot }))) toast('Đã đặt cây vào vườn'); };
    const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= plants.length) pick(plants[n - 1].id); };
    const panel = openPanel(`Đặt cây vào vườn (${game.state.farm.plants.length}/${FARM.maxPlants})`, () => document.removeEventListener('keydown', onKey));
    document.addEventListener('keydown', onKey);
    panel.body.innerHTML = `<p>Cây trong vườn cho ${FARM.yield} nông sản mỗi ${FARM.cycleMs / 60_000} phút.</p><div class="slots">${plants.map((it, i) =>
      `<button class="slot" data-id="${it.id}" aria-label="${i < 9 ? `Phím ${i + 1}: ` : ''}${itemName(it)} × ${it.count}" title="${itemName(it)}">${slotHTML(it)}${i < 9 ? `<kbd class="slot-key">${i + 1}</kbd>` : ''}</button>`).join('')}</div>`;
    panel.body.addEventListener('click', (e) => {
      const slot = e.target.closest('.slot[data-id]');
      if (slot) pick(Number(slot.dataset.id));
    });
  }

  /** Menu nhỏ khi bấm E gần một cây: thu hoạch (nếu có cây chín), nhổ cây, đóng. */
  function openPlantMenu(p) {
    const name = PLANTS[p.tier - 1].name;
    const ready = readyCount();
    const ripe = p.cycleMs >= FARM.cycleMs;
    const panel = openPanel(name);
    panel.body.innerHTML = `<p>${ripe ? 'Cây này đã có nông sản.' : `Cho nông sản sau ${mmss(FARM.cycleMs - p.cycleMs)}.`} Cây trong vườn thu hoạch mãi không tàn.</p>
      <div class="actions">${ready ? `<button class="btn" data-harvest>Thu hoạch tất cả (${ready} cây)</button>` : ''}
      <button class="btn alt" data-fert>Bón phân</button><button class="btn alt" data-uproot>Nhổ cây</button><button class="btn alt" data-close>Đóng</button></div>`;
    panel.body.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if (!b) return;
      panel.close();
      if (b.hasAttribute('data-harvest')) harvestAll();
      else if (b.hasAttribute('data-fert')) openFertilize({ farmPlantId: p.id }, name);
      else if (b.hasAttribute('data-uproot')) {
        const r = game.uprootFarm(p.id);
        if (!failed(r)) toast(`Đã nhổ ${itemName(r.item)} về túi`);
      }
    });
  }

  function openCat(catId) {
    const cat0 = game.state.cats.find((c) => c.id === catId);
    if (!cat0) return;
    let timer = 0;
    const panel = openPanel(CAT_INFO[cat0.type]?.name ?? 'Mèo', () => clearInterval(timer));
    const draw = () => {
      const cat = game.state.cats.find((c) => c.id === catId);
      if (!cat) { panel.close(); return; }
      const maxed = cat.affection >= CAT_AFFECTION.max;
      const html = `<div class="cat-card"><div class="cat-pic">${catSVG(cat.type)}</div><div class="cat-info">
        <p>Thân thiết <b>${cat.affection}/${CAT_AFFECTION.max}</b>${maxed ? ' · nhặt hạt nhanh hơn' : ''}</p>
        <span class="meter"><i style="transform:scaleX(${cat.affection / CAT_AFFECTION.max})"></i></span></div></div>
        <div class="actions">${CAT_INTERACTIONS.map((k) => {
          const wait = cat.cooldowns[k];
          return `<button class="btn" data-act="${k}"${wait > 0 ? ' disabled' : ''}>${ACT_NAME[k]}${wait > 0 ? ` · ${mmss(wait)}` : ''}</button>`;
        }).join('')}</div>`;
      if (panel.body.dataset.html !== html) { panel.body.dataset.html = html; panel.body.innerHTML = html; }
    };
    panel.body.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (!b || b.disabled) return;
      if (failed(game.interactCat(catId, b.dataset.act))) return;
      const node = catEls.get(catId)?.node;
      node?.classList.add('purr');
      setTimeout(() => node?.classList.remove('purr'), 900);
      draw();
    });
    draw();
    timer = setInterval(draw, 1000);
  }

  // ---------- Vật tương tác (app.js chọn vật gần nhất) ----------
  function spotTarget(i) {
    const { x, y } = spots[i];
    const base = { el: spotEls[i], rect: { x: x - 34, y: y - 20, w: 68, h: 40 } };
    const p = plantAt(i);
    if (!p) return { ...base, label: 'Đặt cây vào chỗ này', act: () => choosePlant(i) };
    const name = PLANTS[p.tier - 1].name;
    const label = p.cycleMs >= FARM.cycleMs ? `${name} · đã chín` : `${name} · còn ${mmss(FARM.cycleMs - p.cycleMs)}`;
    return { ...base, label: `${label} · bón phân, nhổ cây`, act: () => openPlantMenu(p) };
  }
  function signTarget() {
    const n = readyCount();
    return {
      el: sign, rect: { x: SIGN.x - 50, y: SIGN.y - 14, w: 100, h: 14 },
      label: n ? `Thu hoạch tất cả (${n} cây)` : 'Đặt cây vào vườn',
      act: n ? harvestAll : () => choosePlant(),
    };
  }

  /** Các cặp [tạo vật, vùng] để app.js so khoảng cách. */
  function targets() {
    const list = spots.map(({ x, y }, i) => [() => spotTarget(i), { x: x - 34, y: y - 20, w: 68, h: 40 }]);
    list.push([signTarget, { x: SIGN.x - 50, y: SIGN.y - 14, w: 100, h: 14 }]);
    for (const [id, c] of catEls) {
      const rect = { x: c.x - 18, y: c.y - 14, w: 36, h: 16 };
      const name = CAT_INFO[game.state.cats.find((k) => k.id === id)?.type]?.name ?? 'Mèo';
      list.push([() => ({ el: c.node, rect, label: `${name} · sờ, ôm, chải`, act: () => openCat(id) }), rect]);
    }
    return list;
  }

  // ---------- Vẽ lại mỗi khung hình ----------
  const spotKeys = [];
  function renderSpots() {
    spots.forEach((_, i) => {
      const p = plantAt(i);
      const n = spotEls[i];
      const ready = Boolean(p && p.cycleMs >= FARM.cycleMs);
      const key = p ? `${p.id}:${ready}:${p.mutations.join(',')}` : '';
      if (spotKeys[i] !== key) {
        spotKeys[i] = key;
        n.classList.toggle('empty', !p);
        n.classList.toggle('ready', ready);
        n.innerHTML = p ? `${plantSVG(p.tier, 4, p.mutations)}<span class="plot-bar"><i></i></span>` : '<span class="farm-plus">+</span>';
      }
      if (!p) return;
      n.querySelector('.plot-bar > i').style.transform = `scaleX(${Math.min(1, p.cycleMs / FARM.cycleMs)})`;
    });
    const n = readyCount();
    const info = `${game.state.farm.plants.length}/${FARM.maxPlants} cây${n ? ` · ${n} chín` : ''}`;
    const span = sign.querySelector('.farm-sign-info');
    if (span.textContent !== info) span.textContent = info;
    sign.classList.toggle('ready', n > 0);
  }

  function renderCats(dt, targetEl) {
    const here = new Set(game.state.farm.cats);
    for (const [id, c] of catEls) if (!here.has(id)) { c.node.remove(); catEls.delete(id); }
    for (const id of here) {
      let c = catEls.get(id);
      if (!c) {
        const cat = game.state.cats.find((k) => k.id === id);
        if (!cat) continue;
        const p = randIn(CAT_AREA);
        c = { node: el('prop farm-cat', catSVG(cat.type)), x: p.x, y: p.y, tx: p.x, ty: p.y, wait: Math.random() * 3 };
        catEls.set(id, c);
        world.append(c.node);
      }
      const held = c.node === targetEl; // đứng yên khi người chơi đang nhắm vào
      if (!held && c.wait > 0) c.wait -= dt;
      else if (!held) {
        const dx = c.tx - c.x; const dy = c.ty - c.y; const d = Math.hypot(dx, dy);
        if (d < 2) {
          const t = randIn(CAT_AREA);
          Object.assign(c, { tx: t.x, ty: t.y, wait: 2 + Math.random() * 5 });
        } else {
          const s = Math.min(d, CAT_SPEED * dt);
          c.x += (dx / d) * s; c.y += (dy / d) * s;
          c.node.classList.toggle('flip', dx > 0);
        }
      }
      c.node.classList.toggle('walking', !held && c.wait <= 0);
      Object.assign(c.node.style, { transform: `translate(${c.x - CAT_PX / 2}px, ${c.y - CAT_PX + 4}px)`, zIndex: String(Math.round(c.y)) });
    }
  }

  return {
    targets,
    /** Nút DOM của mèo đang ở vườn (để catshop.js gắn hiệu ứng nhặt hạt). */
    catNode: (id) => catEls.get(id)?.node,
    /** @param {number} dt giây @param {HTMLElement|undefined} targetEl vật đang được nhắm */
    render(dt, targetEl) { renderSpots(); renderCats(dt, targetEl); },
  };
}
