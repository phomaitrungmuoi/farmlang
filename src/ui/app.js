// Giao diện chính (Agent B). Chỉ đọc game.state; mọi thay đổi đi qua hàm hành động của game.
import { buildScene } from './scene.js';
import { plotSVG, seedSVG } from './sprites.js';
import { mountHud, openBag, slotHTML, itemName } from './hud.js';
import { mountRare } from './rare.js';
import { toast, openPanel, mmss } from './widgets.js';
import { ERROR_TEXT } from '../core/game.js';
import { BELT_MS, PITY_MS, RARE_NOTICE } from '../core/config.js';
import { plotCost } from '../core/economy.js';
import { tierOdds } from '../core/odds.js';
import { PLANTS } from '../data/plants.js';

const LEAVE_MS = 300;
const PICK_TO = { storage: 'Túi đầy, hạt đã vào nhà kho', compost: 'Túi và kho đầy, hạt đã vào thùng ủ phân' };

/** Báo lỗi bằng toast; trả về true nếu lỗi. */
function failed(r) {
  if (r.ok) return false;
  toast(ERROR_TEXT[r.error] ?? r.error, 'error');
  return true;
}

/** Giai đoạn của cây trong ô: 1–3 đang lớn, 'ripe' khi chín. */
function cropStage(crop) {
  const f = crop.grownMs / crop.growMs;
  if (f >= 1) return 'ripe';
  return f < 1 / 3 ? 1 : f < 2 / 3 ? 2 : 3;
}

/**
 * @param {HTMLElement} root
 * @param {{ game: *, askQuiz: () => Promise<{ firstTry: boolean }> }} deps
 */
export function mountUI(root, { game, askQuiz }) {
  const ui = buildScene(root);
  const updateHud = mountHud(ui.hud, game);
  const seedEls = new Map();
  mountRare(game, { seedEl: (id) => seedEls.get(id) });

  // ---------- Câu hỏi từ vựng: check → askQuiz → làm thật ----------
  let busy = false;
  async function withQuiz(action) {
    if (busy || failed(action({ check: true }))) return null;
    busy = true;
    try {
      const { firstTry } = await askQuiz();
      const r = action({ firstTry });
      return failed(r) ? null : r;
    } catch (err) {
      console.error(err);
      toast('Không mở được câu hỏi từ vựng', 'error');
      return null;
    } finally {
      busy = false;
    }
  }

  // ---------- Ô đất ----------
  function choosePlantSeed(plotIndex) {
    const seeds = game.state.bag.filter((it) => it.kind === 'seed');
    if (!seeds.length) { toast('Túi chưa có hạt. Bấm hạt trên băng chuyền để nhặt nhé!', 'error'); return; }
    const panel = openPanel('Chọn hạt để trồng');
    panel.body.innerHTML = `<div class="slots">${seeds.map((it) =>
      `<button class="slot" data-id="${it.id}" aria-label="${itemName(it)} × ${it.count}" title="${itemName(it)}">${slotHTML(it)}</button>`).join('')}</div>`;
    panel.body.addEventListener('click', async (e) => {
      const slot = e.target.closest('.slot[data-id]');
      if (!slot) return;
      panel.close();
      const id = Number(slot.dataset.id);
      await withQuiz((opts) => game.plant(plotIndex, id, opts));
    });
  }

  async function onPlot(i) {
    const { plots } = game.state;
    const plot = plots[i];
    if (!plot.unlocked) {
      if (i !== plots.findIndex((p) => !p.unlocked)) { toast('Hãy mở các ô phía trước trước', 'error'); return; }
      if (!failed(game.buyPlot())) toast('Đã mở thêm một ô đất');
      return;
    }
    if (!plot.crop) { choosePlantSeed(i); return; }
    if (cropStage(plot.crop) !== 'ripe') { toast(`Cây chưa lớn xong, còn ${mmss(plot.crop.growMs - plot.crop.grownMs)}`); return; }
    const r = await withQuiz((opts) => game.harvestPlot(i, opts));
    if (r) toast(`Đã thu hoạch ${PLANTS[r.item.tier - 1].name}${r.item.mutations.length ? ' có đột biến!' : ''}`);
  }
  ui.plotEls.forEach((b, i) => b.addEventListener('click', () => onPlot(i)));

  const plotKeys = [];
  function renderPlots() {
    game.state.plots.forEach((p, i) => {
      const b = ui.plotEls[i];
      const stage = p.crop ? cropStage(p.crop) : null;
      const key = !p.unlocked ? 'locked' : !p.crop ? 'empty' : `${p.crop.tier}:${stage}`;
      if (plotKeys[i] !== key) {
        plotKeys[i] = key;
        const state = !p.unlocked ? 'locked' : !p.crop ? 'empty' : stage === 'ripe' ? 'ripe' : 'growing';
        b.className = `plot ${state}`;
        b.innerHTML = plotSVG({ state, tier: p.crop?.tier, stage }) +
          (state === 'locked' ? `<span class="plot-price">${plotCost(i + 1).toLocaleString('vi-VN')} xu</span>` : '') +
          (p.crop ? '<span class="plot-bar"><i></i></span>' : '');
        const name = p.crop ? PLANTS[p.crop.tier - 1].name : '';
        b.setAttribute('aria-label', `Ô ${i + 1}: ${{ locked: 'chưa mở', empty: 'trống, bấm để trồng', ripe: `${name} đã chín, bấm để thu`, growing: `${name} đang lớn` }[state]}`);
      }
      if (p.crop) b.querySelector('.plot-bar > i').style.transform = `scaleX(${Math.min(1, p.crop.grownMs / p.crop.growMs)})`;
    });
  }

  // ---------- Băng chuyền: hạt chạy từ cây (phải) sang trái ----------
  let beltWidth = ui.seeds.clientWidth;
  new ResizeObserver(() => { beltWidth = ui.seeds.clientWidth; }).observe(ui.seeds);

  ui.seeds.addEventListener('click', (e) => {
    const el = e.target.closest('.seed');
    if (!el || el.classList.contains('picked')) return;
    const r = game.pickSeed(Number(el.dataset.id));
    if (failed(r)) return;
    el.classList.add('picked');
    el.style.transform += ' translateY(-60px) scale(1.3)';
    if (PICK_TO[r.to]) toast(PICK_TO[r.to]);
  });

  function renderBelt() {
    const alive = new Set();
    for (const seed of game.state.belt) {
      alive.add(seed.id);
      let el = seedEls.get(seed.id);
      if (!el) {
        el = document.createElement('button');
        el.className = `seed${seed.tier >= RARE_NOTICE.glow ? ' glow' : ''}`;
        el.dataset.id = seed.id;
        el.setAttribute('aria-label', `Nhặt hạt ${PLANTS[seed.tier - 1].name}`);
        el.innerHTML = seedSVG(seed.tier);
        seedEls.set(seed.id, el);
        ui.seeds.append(el);
      }
      if (!el.classList.contains('picked')) el.style.transform = `translateX(${(1 - seed.ageMs / BELT_MS) * beltWidth}px)`;
    }
    for (const [id, el] of seedEls) {
      if (alive.has(id)) continue;
      seedEls.delete(id);
      el.classList.add('picked'); // hạt rơi hoặc đã nhặt: mờ dần rồi gỡ
      setTimeout(() => el.remove(), LEAVE_MS);
    }
  }

  // ---------- Cây đại thụ: thanh bảo hiểm 12 phút và bảng xác suất ----------
  ui.treePanel.innerHTML = `<div class="pity" title="Thời gian còn lại đến hạt bảo hiểm (#8 trở lên)">Bảo hiểm <span class="meter"><i></i></span><span class="pity-time"></span></div>
    <div class="odds-wrap"><button class="btn odds-btn" aria-expanded="false"></button></div>`;
  const pityFill = ui.treePanel.querySelector('.pity .meter > i');
  const pityTime = ui.treePanel.querySelector('.pity-time');
  const oddsBtn = ui.treePanel.querySelector('.odds-btn');
  oddsBtn.addEventListener('click', () => {
    const wrap = oddsBtn.parentElement;
    const open = wrap.querySelector('.odds-pop');
    oddsBtn.setAttribute('aria-expanded', String(!open));
    if (open) { open.remove(); return; }
    const { level } = game.state.tree;
    const pct = (p) => (p * 100 >= 1 ? (p * 100).toFixed(2) : (p * 100).toPrecision(3)).replace('.', ',');
    const rows = tierOdds(level).map((p, i) => `<tr class="${i >= 5 ? 'rare' : ''}"><td>#${i + 1} ${PLANTS[i].name}</td><td>${pct(p)}%</td></tr>`).join('');
    wrap.insertAdjacentHTML('beforeend', `<div class="odds-pop"><h4>Xác suất ở cấp ${level}</h4><table>${rows}</table></div>`);
  });

  function renderTree() {
    const { tree } = game.state;
    pityFill.style.transform = `scaleX(${Math.min(1, tree.pityMs / PITY_MS)})`;
    const left = mmss(PITY_MS - tree.pityMs);
    if (pityTime.textContent !== left) pityTime.textContent = left;
    const label = `Cấp ${tree.level} · Xác suất`;
    if (oddsBtn.textContent !== label) oddsBtn.textContent = label;
  }

  // ---------- Thùng ủ phân, cửa hàng, nhà kho ----------
  const compostFill = ui.compost.querySelector('.meter > i');
  const compostNum = ui.compost.querySelector('.compost-num');
  function renderCompost() {
    const p = game.state.compost.progress;
    compostFill.style.transform = `scaleX(${p / 100})`;
    if (compostNum.textContent !== `${p}/100`) compostNum.textContent = `${p}/100`;
  }
  ui.shops.addEventListener('click', (e) => {
    const stall = e.target.closest('.stall');
    if (!stall) return;
    if (stall.dataset.stall === 'sell') openBag(game, { sell: true });
    else toast(ERROR_TEXT['not-implemented']);
  });
  ui.shed.addEventListener('click', () => toast(ERROR_TEXT['not-implemented']));

  // ---------- Vẽ lại theo requestAnimationFrame ----------
  (function frame() {
    updateHud();
    renderBelt();
    renderPlots();
    renderTree();
    renderCompost();
    requestAnimationFrame(frame);
  })();
}
