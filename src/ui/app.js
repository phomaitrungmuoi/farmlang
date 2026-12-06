// Giao diện chính (Agent B). Chỉ đọc game.state; mọi thay đổi đi qua hàm hành động của game.
// Thế giới đi lại (B-06/B-13): nhân vật đi bằng phím/cần ảo, đến gần vật rồi bấm E/Space hoặc nút hành động.
import { buildWorld, WORLD, PLAYER_START, BELT, COMPOST, SHED, TREE, PITY_SIGN, STALLS, COLLIDERS, PLOT, plotRect } from './world.js';
import { characterSVG, createInput, step } from './player.js';
import { plotSVG, seedSVG } from './sprites.js';
import { bakeSVG } from './bake.js';
import { mountHud, openBag, openStorage, slotHTML, itemName, initLiteGraphics } from './hud.js';
import { mountRare } from './rare.js';
import { mountGarden } from './garden.js';
import { mountCompost } from './compost.js';
import { mountCats } from './catshop.js';
import { mountWeather } from './weather.js';
import { openWardrobe } from './wardrobe.js';
import { mountMerchant } from './merchant.js';
import { mountShrine } from './shrine.js';
import { toast, openPanel, mmss, fmt } from './widgets.js';
import { ERROR_TEXT } from '../core/game.js';
import { BELT_MS, PITY_MS, RARE_NOTICE, DAY_MS, NIGHT_START, MAX_TREE_LEVEL, OFFLINE_CAP_MS, FARM } from '../core/config.js';
import { plotCost, upgradeCost } from '../core/economy.js';
import { tierOdds, pityMinTier } from '../core/odds.js';
import { PLANTS } from '../data/plants.js';
import { RARITIES } from '../data/rarity.js';

const LEAVE_MS = 300;
const SINK_MS = 700; // hạt trôi hết suối thì chìm (B-22)
const CAT_PICK_MS = 900; // hạt mèo nhặt: chờ dấu chân hiện xong rồi mới gỡ
const LIVE_FX = /class="[^"]*\b(fx-|mut-|aura-pulse)/;
const SEED_PX = 48; // ≥ 28px trên màn 380px (camera thu còn 0,6)
const REACH = 46; // khoảng cách tối đa từ chân tới vật để tương tác
const FLY_DELAY_MS = 450; // chờ dấu chân hiện
const FLY_MS = 650;
const CAT_NOTE_MS = 60_000; // toast kho / hết chỗ của mèo tối đa 1 lần mỗi phút
// mèo bỏ vào thùng ủ cả khi hạt dưới ngưỡng ủ đã chọn, không chỉ khi túi và kho đầy
const CAT_PICK_TO = { storage: 'Túi đầy, hạt mèo nhặt đã vào nhà kho' };
const PICK_TO = { storage: 'Túi đầy, hạt đã vào nhà kho', compost: 'Túi và kho đầy, hạt đã vào thùng ủ phân' };

/** Hạt bay từ chỗ trên băng chuyền tới nút/vật nhận, rồi vật nhận nảy nhẹ. Chỉ dùng transform và opacity. */
function flySeed(tier, fromEl, toEl) {
  if (!fromEl?.isConnected || !toEl) return;
  const a = fromEl.getBoundingClientRect();
  const b = toEl.getBoundingClientRect();
  const fly = document.createElement('div');
  fly.className = 'seed-fly';
  fly.innerHTML = seedSVG(tier);
  Object.assign(fly.style, { left: `${a.x}px`, top: `${a.y}px`, width: `${a.width}px`, height: `${a.height}px` });
  document.body.append(fly);
  void fly.offsetWidth; // bắt đầu transition từ chỗ cũ
  fly.style.transform = `translate(${b.x + b.width / 2 - a.x - a.width / 2}px, ${b.y + b.height / 2 - a.y - a.height / 2}px) scale(.45)`;
  fly.style.opacity = '.3';
  setTimeout(() => {
    fly.remove();
    toEl.classList.remove('got');
    void toEl.offsetWidth;
    toEl.classList.add('got');
  }, FLY_MS);
}

/** Báo lỗi bằng toast; trả về true nếu lỗi. */
function failed(r) {
  if (r.ok) return false;
  toast(ERROR_TEXT[r.error] ?? r.error, 'error');
  return true;
}

/** Giai đoạn của cây trong ô: 1 (<25%), 2 (<60%), 3 (<100%), 'ripe' khi chín. */
function cropStage(crop) {
  const f = crop.grownMs / crop.growMs;
  if (f >= 1) return 'ripe';
  return f < 0.25 ? 1 : f < 0.6 ? 2 : 3;
}

/** Khoảng cách từ điểm tới hình chữ nhật (0 nếu nằm trong). */
const distToRect = (p, r) => Math.hypot(Math.max(r.x - p.x, 0, p.x - (r.x + r.w)), Math.max(r.y - p.y, 0, p.y - (r.y + r.h)));
const seedX = (seed) => BELT.x + (1 - seed.ageMs / BELT_MS) * (BELT.w - SEED_PX);
/** Phần trăm kiểu Việt: 2 chữ số thập phân, số rất nhỏ giữ 3 chữ số có nghĩa. */
const pct = (p) => (p * 100 >= 1 ? (p * 100).toFixed(2) : (p * 100).toPrecision(3)).replace('.', ',');
/** "2 giờ 15 phút" từ mili giây (làm tròn xuống theo phút). */
const awayText = (ms) => {
  const m = Math.floor(ms / 60_000);
  const h = Math.floor(m / 60);
  return [h && `${h} giờ`, (m % 60 || !h) && `${m % 60} phút`].filter(Boolean).join(' ');
};
const AWAY_MIN_MS = 60_000;

/** Bảng tóm tắt khi quay lại sau từ 1 phút (B-19). Thời gian vắng đã được game.load giới hạn 12 giờ. */
function showAwaySummary(game, offlineMs) {
  if (offlineMs < AWAY_MIN_MS) return;
  const ripe = game.state.plots.filter((p) => p.crop && cropStage(p.crop) === 'ripe').length;
  const ready = game.state.farm.plants.filter((p) => p.cycleMs >= FARM.cycleMs).length;
  const capped = offlineMs >= OFFLINE_CAP_MS;
  const panel = openPanel('Chào mừng trở lại!');
  panel.body.innerHTML = `<p class="away-line">Bạn vắng <b>${capped ? 'hơn ' : ''}${awayText(offlineMs)}</b> · <b>${ripe}</b> ô đất đã chín · vườn có <b>${ready}</b> cây cho nông sản</p>
    ${capped ? '<p class="empty-note">Nông trại chỉ tính tối đa 12 giờ khi bạn vắng, phần thời gian dài hơn không được cộng thêm.</p>' : ''}
    <div class="actions"><button class="btn" data-ok>Vào vườn</button></div>`;
  panel.body.querySelector('[data-ok]').addEventListener('click', panel.close);
}

/**
 * Dòng bảng tỉ lệ chia 5 nhóm độ hiếm (Q18), mỗi nhóm có dòng tổng ở đầu. Chỉ là cách hiển thị.
 * @param {number[][]} cols các cột tỉ lệ 20 bậc @param {(i: number) => string} [lastCls] class ô cột cuối của bậc i
 */
function oddsRows(cols, lastCls = () => '') {
  return RARITIES.map((r) => {
    const tiers = Array.from({ length: r.to - r.from + 1 }, (_, k) => r.from + k);
    const sums = cols.map((c) => tiers.reduce((s, t) => s + c[t - 1], 0));
    const head = `<tr class="odds-group" style="--aura:${r.aura}"><td><i class="aura-dot"></i>${r.name} · #${r.from}–${r.to}</td>${sums.map((p) => `<td>${pct(p)}%</td>`).join('')}</tr>`;
    return head + tiers.map((t) => `<tr><td>#${t} ${PLANTS[t - 1].name}</td>${cols.map((c, k) =>
      `<td class="${k === cols.length - 1 ? lastCls(t - 1) : ''}">${pct(c[t - 1])}%</td>`).join('')}</tr>`).join('');
  }).join('');
}

const isFrozen = () => Boolean(document.querySelector('[aria-modal="true"], .rare-full'));

/**
 * @param {HTMLElement} root
 * @param {{ game: *, askQuiz: () => Promise<{ firstTry: boolean }>, offlineMs?: number }} deps
 */
export function mountUI(root, { game, askQuiz, offlineMs = 0 }) {
  initLiteGraphics();
  const ui = buildWorld(root);
  const hud = document.createElement('header');
  hud.className = 'hud';
  root.append(hud);
  const updateHud = mountHud(hud, game);
  mountWeather(ui.viewport, game);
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

  const { openCompost, openFertilize } = mountCompost({ game, failed, binEl: ui.compost });
  const garden = mountGarden({ world: ui.world, game, withQuiz, failed, openFertilize });
  // Mèo đang chờ có thể nhặt hạt ngay khi hạt vừa ra, trước khi kịp vẽ: dựng hạt tạm ở đúng chỗ để hiện dấu chân
  const seedElFor = (seed) => seedEls.get(seed.id) ?? (() => {
    const el = document.createElement('div');
    el.className = 'seed';
    el.innerHTML = seedSVG(seed.tier);
    el.style.transform = `translateX(${seedX(seed) - BELT.x}px)`;
    ui.seeds.append(el);
    requestAnimationFrame(() => el.classList.add('picked'));
    setTimeout(() => el.remove(), CAT_PICK_MS);
    return el;
  })();
  const { openCatShop } = mountCats({ game, failed, seedEl: seedElFor, catNode: garden.catNode });
  const merchant = mountMerchant({ world: ui.world, game, failed });
  const shrine = mountShrine({ world: ui.world, game, failed });

  // ---------- Mèo nhặt hạt (B-21): sau dấu chân, hạt bay tới chỗ nó vào; chỗ nhận nảy nhẹ ----------
  let catNoteAt = -Infinity;
  game.on('seedPicked', ({ seed, by, to }) => {
    if (by === 'player') return;
    const from = seedEls.get(seed.id) ?? ui.seeds.lastElementChild; // mountCats vừa dựng hạt tạm nếu hạt chưa kịp vẽ
    const dest = to === 'storage' ? ui.shed : hud.querySelector('.hud-bag');
    setTimeout(() => flySeed(seed.tier, from, dest), FLY_DELAY_MS);
    if (CAT_PICK_TO[to] && performance.now() - catNoteAt >= CAT_NOTE_MS) {
      catNoteAt = performance.now();
      toast(CAT_PICK_TO[to]);
    }
  });
  game.on('catsFull', () => {
    if (performance.now() - catNoteAt < CAT_NOTE_MS) return;
    catNoteAt = performance.now();
    toast('Túi và kho đầy, mèo tạm nghỉ nhặt');
  });

  // ---------- Bảng chọn hạt (phím 1–9 chọn nhanh) ----------
  function choosePlantSeed(plotIndex) {
    const seeds = game.state.bag.filter((it) => it.kind === 'seed');
    if (!seeds.length) { toast('Túi chưa có hạt. Ra suối nhặt hạt nhé!', 'error'); return; }
    const pick = async (id) => { panel.close(); await withQuiz((opts) => game.plant(plotIndex, id, opts)); };
    const onKey = (e) => { const n = Number(e.key); if (n >= 1 && n <= seeds.length) pick(seeds[n - 1].id); };
    const panel = openPanel('Chọn hạt để trồng', () => document.removeEventListener('keydown', onKey));
    document.addEventListener('keydown', onKey);
    panel.body.innerHTML = `<div class="slots">${seeds.map((it, i) =>
      `<button class="slot" data-id="${it.id}" aria-label="${i < 9 ? `Phím ${i + 1}: ` : ''}${itemName(it)} × ${it.count}" title="${itemName(it)}">${slotHTML(it)}${i < 9 ? `<kbd class="slot-key">${i + 1}</kbd>` : ''}</button>`).join('')}</div>`;
    panel.body.addEventListener('click', (e) => {
      const slot = e.target.closest('.slot[data-id]');
      if (slot) pick(Number(slot.dataset.id));
    });
  }

  function confirmBuyPlot(i) {
    const cost = plotCost(i + 1);
    const panel = openPanel(`Mở ô đất ${i + 1}`);
    panel.body.innerHTML = `<p>Mở thêm ô này với giá <b>${fmt(cost)} xu</b>?</p><div class="actions"><button class="btn" data-buy>Mở ô · ${fmt(cost)} xu</button></div>`;
    panel.body.querySelector('[data-buy]').addEventListener('click', () => {
      panel.close();
      if (!failed(game.buyPlot())) toast('Đã mở thêm một ô đất');
    });
  }

  function openTreePanel() {
    const { level, pityMs } = game.state.tree;
    const rows = oddsRows([tierOdds(level)]);
    const panel = openPanel(`Cây đại thụ · cấp ${level}`);
    panel.body.innerHTML = `<p>Bảo hiểm: còn ${mmss(PITY_MS - pityMs)} đến hạt #${pityMinTier(level)} trở lên.</p><table class="odds-table">${rows}</table>`;
  }

  // ---------- Quầy nâng cấp cây (B-09): cấp, giá, nút nâng, xác suất cấp này cạnh cấp sau ----------
  function openUpgradePanel() {
    const panel = openPanel('Nâng cấp cây đại thụ');
    const draw = () => {
      const { level } = game.state.tree;
      const maxed = level >= MAX_TREE_LEVEL;
      const cost = maxed ? 0 : upgradeCost(level);
      const now = tierOdds(level);
      const next = maxed ? now : tierOdds(level + 1);
      // chỉ đánh dấu khi số hiện ra đổi
      const rows = oddsRows([now, next], (i) => (pct(next[i]) === pct(now[i]) ? '' : next[i] > now[i] ? 'up' : 'down'));
      panel.body.innerHTML = `<p>Cấp hiện tại <b>${level}</b>${maxed ? ' · đã tối đa' : ` → <b>${level + 1}</b> · giá <b>${fmt(cost)} xu</b> (bạn có ${fmt(game.state.money)} xu)`}</p>
        <div class="actions"><button class="btn" data-up${maxed || game.state.money < cost ? ' disabled' : ''}>${maxed ? 'Đã tối đa' : `Nâng lên cấp ${level + 1} · ${fmt(cost)} xu`}</button></div>
        <table class="odds-table odds-compare"><thead><tr><th>Hạt</th><th>Cấp ${level}</th><th>Cấp ${maxed ? level : level + 1}</th></tr></thead><tbody>${rows}</tbody></table>`;
      panel.body.querySelector('[data-up]').addEventListener('click', () => {
        const r = game.upgradeTree();
        if (failed(r)) return;
        toast(`Cây đại thụ lên cấp ${r.level}!`);
        draw();
      });
    };
    draw();
  }

  // ---------- Các vật tương tác: mỗi vật cho nhãn gợi ý và hành động ----------
  function plotTarget(i) {
    const plot = game.state.plots[i];
    const base = { el: ui.plots[i], rect: plotRect(i) };
    if (!plot.unlocked) {
      const first = game.state.plots.findIndex((p) => !p.unlocked);
      return i === first
        ? { ...base, label: `Mở ô · ${fmt(plotCost(i + 1))} xu`, act: () => confirmBuyPlot(i) }
        : { ...base, label: 'Mở các ô phía trước trước', act: () => toast('Hãy mở các ô phía trước trước', 'error') };
    }
    if (!plot.crop) return { ...base, label: 'Trồng hạt', act: () => choosePlantSeed(i) };
    const name = PLANTS[plot.crop.tier - 1].name;
    if (cropStage(plot.crop) !== 'ripe') {
      const left = mmss(plot.crop.growMs - plot.crop.grownMs);
      return { ...base, label: `${name} · còn ${left} · bón phân`, act: () => openFertilize({ plot: i }, `Ô ${i + 1} · ${name}`, `${name} chưa lớn xong, còn ${left}.`) };
    }
    return {
      ...base,
      label: `Thu hoạch ${name}`,
      act: async () => {
        const r = await withQuiz((opts) => game.harvestPlot(i, opts));
        if (r) toast(`Đã thu hoạch ${PLANTS[r.item.tier - 1].name}${r.item.mutations.length ? ' có đột biến!' : ''}`);
      },
    };
  }

  const fixedTargets = [
    ...STALLS.map((s, i) => ({
      el: ui.stalls[i], rect: COLLIDERS[1 + i], label: s.soon ? `${s.name} · sắp có` : s.name,
      act: () => (s.id === 'sell' ? openBag(game, { sell: true }) : s.id === 'upgrade' ? openUpgradePanel() : s.id === 'cat' ? openCatShop() : s.id === 'clothes' ? openWardrobe(game) : toast(ERROR_TEXT['not-implemented'])),
    })),
    { el: ui.compost, rect: COLLIDERS[0], label: 'Thùng ủ phân · ủ và bón phân', act: openCompost },
    shrine.target(),
    { el: ui.shed, rect: { x: SHED.x + 6, y: SHED.y + 108, w: SHED.w - 14, h: 96 }, label: 'Nhà kho · cất và lấy đồ', act: () => openStorage(game) },
    { el: ui.tree, rect: { x: TREE.x + 118, y: TREE.y + 300, w: 112, h: 97 }, label: 'Cây đại thụ', act: openTreePanel },
    { el: ui.pity, rect: { x: PITY_SIGN.x - 50, y: PITY_SIGN.y - 14, w: 100, h: 14 }, label: 'Cây đại thụ', act: openTreePanel },
  ];

  function nearestTarget(p) {
    let best = null;
    let bestD = REACH;
    const consider = (make, rect, reach = REACH) => {
      const d = distToRect(p, rect);
      if (d < bestD && d <= reach) { bestD = d; best = make; }
    };
    for (const seed of game.state.belt) {
      const el = seedEls.get(seed.id);
      if (!el || el.classList.contains('picked')) continue;
      consider(() => ({
        el, rect: { x: seedX(seed), y: BELT.y, w: SEED_PX, h: 40 }, label: `Nhặt hạt ${PLANTS[seed.tier - 1].name}`,
        act: () => {
          const r = game.pickSeed(seed.id);
          if (failed(r)) return;
          el.classList.add('picked');
          el.style.transform += ' translateY(-60px) scale(1.3)';
          if (PICK_TO[r.to]) toast(PICK_TO[r.to]);
        },
      }), { x: seedX(seed), y: BELT.y, w: SEED_PX, h: 40 }, REACH + 10);
    }
    game.state.plots.forEach((_, i) => consider(() => plotTarget(i), plotRect(i)));
    for (const t of fixedTargets) consider(() => t, t.rect);
    for (const [make, rect] of garden.targets()) consider(make, rect);
    const m = merchant.target();
    if (m) consider(() => m, m.rect);
    return best && best();
  }

  // ---------- Nhân vật, điều khiển, camera ----------
  let pos = { ...PLAYER_START };
  let facing = 'down';
  let flip = false;
  let lookKey = '';
  let target = null;
  const input = createInput({
    isFrozen: () => busy || isFrozen(),
    onAction: () => target?.act(),
    onBag: () => openBag(game),
  });

  function renderPlayer(move) {
    if (move.x || move.y) {
      if (Math.abs(move.x) > Math.abs(move.y)) { facing = 'side'; flip = move.x > 0; } else facing = move.y < 0 ? 'up' : 'down';
    }
    const eq = game.state.clothing.equipped;
    const key = `${facing}|${Object.values(eq).join(',')}`;
    if (key !== lookKey) { lookKey = key; ui.player.innerHTML = characterSVG(facing, eq); }
    ui.player.classList.toggle('flip', facing === 'side' && flip);
    ui.player.classList.toggle('walking', Boolean(move.x || move.y));
    Object.assign(ui.player.style, { transform: `translate(${pos.x - 24}px, ${pos.y - 62}px)`, zIndex: String(Math.round(pos.y)) });
    // Đứng sau tán cây thì tán mờ đi để thấy nhân vật
    ui.tree.classList.toggle('behind', pos.x > TREE.x + 40 && pos.x < TREE.x + TREE.w - 20 && pos.y < TREE.y + 300);
  }

  function renderCamera() {
    const z = Math.min(1, Math.max(0.6, Math.min(innerWidth / 760, innerHeight / 620)));
    const vw = innerWidth / z;
    const vh = innerHeight / z;
    const cam = (p, view, size) => (view >= size ? (size - view) / 2 : Math.min(size - view, Math.max(0, p - view / 2)));
    ui.world.style.transform = `scale(${z}) translate(${-cam(pos.x, vw, WORLD.w)}px, ${-cam(pos.y - 30, vh, WORLD.h)}px)`;
  }

  function renderTarget(next) {
    if (target?.el !== next?.el) target?.el.classList.remove('is-target');
    target = next;
    input.setActionLabel(target?.label ?? '');
    if (!target || isFrozen()) { ui.prompt.hidden = true; return; }
    target.el.classList.add('is-target');
    const html = `<kbd>E</kbd> ${target.label}`;
    if (ui.prompt.innerHTML !== html) ui.prompt.innerHTML = html;
    ui.prompt.hidden = false;
    ui.prompt.style.transform = `translate(${target.rect.x + target.rect.w / 2}px, ${target.rect.y - 8}px) translate(-50%, -100%)`;
  }

  // ---------- Ô đất ----------
  const plotKeys = [];
  function renderPlots() {
    game.state.plots.forEach((p, i) => {
      const b = ui.plots[i];
      const stage = p.crop ? cropStage(p.crop) : null;
      const key = !p.unlocked ? 'locked' : !p.crop ? 'empty' : `${p.crop.tier}:${stage}:${p.crop.mutations.join(',')}`;
      if (plotKeys[i] !== key) {
        plotKeys[i] = key;
        const state = !p.unlocked ? 'locked' : !p.crop ? 'empty' : stage === 'ripe' ? 'ripe' : 'growing';
        b.className = `prop plot ${state}${b.classList.contains('is-target') ? ' is-target' : ''}`;
        const art = plotSVG({ state, tier: p.crop?.tier, stage, mutations: p.crop?.mutations });
        const live = LIVE_FX.test(art); // hiệu ứng đột biến co giãn quanh tâm từng chi tiết nên giữ SVG sống
        b.classList.toggle('live', live);
        b.innerHTML = (live ? art : bakeSVG(art, { shadow: [4, 5, 3], box: PLOT.w, anim: '.plant' })) +
          (state === 'locked' ? `<span class="plot-price">${fmt(plotCost(i + 1))} xu</span>` : '') +
          (p.crop ? '<span class="plot-bar"><i></i></span>' : '');
      }
      if (p.crop) b.querySelector('.plot-bar > i').style.transform = `scaleX(${Math.min(1, p.crop.grownMs / p.crop.growMs)})`;
    });
  }

  // ---------- Băng chuyền: hạt chạy từ cây (phải) sang trái ----------
  game.on('seedExpired', ({ seed }) => seedEls.get(seed.id)?.classList.add('sink'));
  function renderBelt() {
    const alive = new Set();
    for (const seed of game.state.belt) {
      alive.add(seed.id);
      let el = seedEls.get(seed.id);
      if (!el) {
        el = document.createElement('div');
        el.className = `seed${seed.tier >= RARE_NOTICE.glow ? ' glow' : ''}`;
        el.innerHTML = seedSVG(seed.tier);
        seedEls.set(seed.id, el);
        ui.seeds.append(el);
      }
      if (!el.classList.contains('picked')) el.style.transform = `translateX(${seedX(seed) - BELT.x}px)`;
    }
    for (const [id, el] of seedEls) {
      if (alive.has(id)) continue;
      seedEls.delete(id);
      el.classList.add('picked'); // hạt rơi hoặc đã nhặt: mờ dần rồi gỡ
      setTimeout(() => el.remove(), el.classList.contains('cat-picked') ? CAT_PICK_MS : el.classList.contains('sink') ? SINK_MS : LEAVE_MS);
    }
  }

  // ---------- Biển bảo hiểm, thùng ủ phân ----------
  const pityFill = ui.pity.querySelector('.meter > i');
  const pityTime = ui.pity.querySelector('.pity-time');
  const compostFill = ui.compost.querySelector('.compost-meter > i');
  function renderSigns() {
    const { tree, compost } = game.state;
    pityFill.style.transform = `scaleX(${Math.min(1, tree.pityMs / PITY_MS)})`;
    const left = mmss(PITY_MS - tree.pityMs);
    if (pityTime.textContent !== left) pityTime.textContent = left;
    compostFill.style.transform = `scaleX(${compost.progress / 100})`;
  }

  // ---------- Vẽ lại theo requestAnimationFrame ----------
  let last = performance.now();
  (function frame(now) {
    const dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    const move = input.move();
    if (move.x || move.y) pos = step(pos, move, dt);
    updateHud();
    ui.viewport.classList.toggle('night', game.state.day.elapsedMs / DAY_MS >= NIGHT_START);
    renderBelt();
    renderPlots();
    renderSigns();
    garden.render(dt, target?.el);
    renderPlayer(move);
    renderCamera();
    renderTarget(nearestTarget(pos));
    requestAnimationFrame(frame);
  })(last);
  showAwaySummary(game, offlineMs);
}
