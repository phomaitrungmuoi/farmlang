// C-09: mô phỏng kinh tế qua API của game, để chỉnh cân bằng (M3).
// Chạy: node tests/sim.js --hours 50 [--seed 1] [--step 1000]
// Giả định người chơi hoạt động liên tục: nhặt mọi hạt, phản ứng mỗi `step` ms. Không nằm trong tests/run.js.
import { game } from '../src/core/game.js';
import { setSeed } from '../src/core/rng.js';
import { upgradeCost, plotCost, plantPrice } from '../src/core/economy.js';
import { CAT_BOX_PRICE, FARM, MAX_TREE_LEVEL, COMPOST, CAT_INTERACTIONS } from '../src/core/config.js';

const arg = (name, def) => {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? Number(process.argv[i + 1]) : def;
};
const HOURS = arg('hours', 50);
const SEED = arg('seed', 1);
const STEP_MS = arg('step', 1000);
const FIRST_TRY = 0.8; // tỉ lệ trả lời đúng ngay lần đầu
const LEVEL_MARKS = [100, 200, 500];

globalThis.localStorage = { getItem: () => null, setItem: () => {}, removeItem: () => {} };

/**
 * Chiến lược:
 * - farm: đưa cây vào vườn khi còn chỗ (bậc ≥ farmMinTier). Vườn đầy mà cây mới đáng giá hơn cây kém nhất
 *   thì nhổ cây kém nhất (bán đi) và đặt cây mới vào chỗ đó (Q18). Còn lại bán ngay.
 * - cats: mua hộp mèo tới khi vườn đủ 4 con, chăm mèo khi hết thời gian chờ.
 * - plotFirst: ưu tiên mở ô đất trước khi nâng cây đại thụ.
 */
const STRATEGIES = [
  { name: 'Bán ngay', farm: false, cats: false, plotFirst: true },
  { name: 'Vườn (#8+)', farm: true, farmMinTier: 8, cats: false, plotFirst: true },
  { name: 'Vườn (#8+) + mèo', farm: true, farmMinTier: 8, cats: true, plotFirst: true },
  { name: 'Chỉ nâng cây', farm: false, cats: false, plotFirst: false },
];

// rng riêng cho câu hỏi, để không làm lệch dãy số của game
function quizRng(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

const items = () => [...game.state.bag, ...game.state.storage.items];
const ofKind = (kind) => items().filter((x) => x.kind === kind);

function run(strategy) {
  setSeed(SEED);
  game.load();
  const s = () => game.state;
  const quiz = quizRng(SEED + 7);
  const ask = () => ({ firstTry: quiz() < FIRST_TRY });
  const m = { income: 0, levelAt: {}, firstCatH: null, harvested: 0, mutated: 0, uprooted: 0 };
  const off = game.on('moneyChanged', ({ delta }) => { if (delta > 0) m.income += delta; });
  const totalSteps = (HOURS * 3600_000) / STEP_MS;

  for (let step = 0; step < totalSteps; step++) {
    game.advance(STEP_MS);
    const hours = ((step + 1) * STEP_MS) / 3600_000;

    for (const seed of [...s().belt]) game.pickSeed(seed.id);

    s().plots.forEach((plot, i) => {
      if (!plot.crop || plot.crop.grownMs < plot.crop.growMs) return;
      const r = game.harvestPlot(i, ask());
      if (!r.ok) return;
      m.harvested += 1;
      if (r.item.mutations.length) m.mutated += 1;
    });

    s().plots.forEach((plot, i) => {
      if (!plot.unlocked || plot.crop) return;
      const best = ofKind('seed').sort((a, b) => b.tier - a.tier)[0];
      if (best) game.plant(i, best.id, ask());
    });

    // phân bón: bón cho cây trong vườn trước, rồi cây trong túi
    for (const fert of ofKind('fertilizer')) {
      const mut = fert.mutations[0];
      const fp = s().farm.plants.find((p) => !p.mutations.includes(mut));
      const bp = ofKind('plant').find((p) => !p.mutations.includes(mut));
      if (fp) game.applyFertilizer(fert.id, { farmPlantId: fp.id });
      else if (bp) game.applyFertilizer(fert.id, { stackId: bp.id });
    }

    // cây kém nhất tính theo giá cây (gồm đột biến), vì nông sản tỉ lệ với giá cây
    const value = (p) => plantPrice(p.tier, p.mutations);
    for (const plant of ofKind('plant')) {
      for (let n = plant.count; n > 0 && strategy.farm && plant.tier >= strategy.farmMinTier; n--) {
        if (s().farm.plants.length < FARM.maxPlants) {
          if (!game.moveToFarm(plant.id).ok) break;
          continue;
        }
        const worst = s().farm.plants.reduce((a, b) => (value(b) < value(a) ? b : a));
        if (value(worst) >= value(plant)) break;
        if (!game.uprootFarm(worst.id).ok) break;
        m.uprooted += 1;
        if (!game.moveToFarm(plant.id, { spot: worst.spot }).ok) break;
      }
    }
    for (const plant of ofKind('plant')) game.sell(plant.id, plant.count);

    if (s().farm.plants.some((p) => p.cycleMs >= FARM.cycleMs)) game.harvestFarmAll(ask());
    for (const p of ofKind('produce')) game.sell(p.id, p.count);
    for (const w of ofKind('withered')) game.compost(w.id, w.count);

    // giữ 2 bậc hạt cao nhất để trồng, ủ phần còn lại (không ủ hạt #8+)
    const keep = [...new Set(ofKind('seed').map((x) => x.tier))].sort((a, b) => b - a).slice(0, 2);
    for (const seed of ofKind('seed')) {
      if (!keep.includes(seed.tier) && seed.tier < COMPOST.confirmMinTier) game.compost(seed.id, seed.count);
    }

    if (strategy.cats) {
      while (s().farm.cats.length < FARM.maxCats && s().money >= CAT_BOX_PRICE && game.buyCatBox().ok) {
        m.firstCatH ??= hours;
      }
      for (const cat of s().cats) for (const k of CAT_INTERACTIONS) game.interactCat(cat.id, k);
    }

    const buyPlot = () => {
      const i = s().plots.findIndex((p) => !p.unlocked);
      return i >= 0 && s().money >= plotCost(i + 1) && game.buyPlot().ok;
    };
    const buyLevel = () => s().tree.level < MAX_TREE_LEVEL && s().money >= upgradeCost(s().tree.level) && game.upgradeTree().ok;
    if (strategy.plotFirst) while (buyPlot());
    while (buyLevel());
    if (!strategy.plotFirst && s().tree.level >= MAX_TREE_LEVEL) while (buyPlot());

    for (const mark of LEVEL_MARKS) if (s().tree.level >= mark) m.levelAt[mark] ??= hours;
  }
  off();
  return {
    name: strategy.name,
    perHour: Math.round(m.income / HOURS),
    level: s().tree.level,
    plots: s().plots.filter((p) => p.unlocked).length,
    ...Object.fromEntries(LEVEL_MARKS.map((l) => [`lv${l}`, m.levelAt[l]])),
    firstCat: m.firstCatH,
    mutated: m.harvested ? m.mutated / m.harvested : 0,
    harvested: m.harvested,
    uprooted: m.uprooted,
  };
}

const fmtH = (h) => (h === undefined || h === null ? '—' : `${h.toFixed(1)} giờ`);
const rows = STRATEGIES.map(run);
console.log(`Mô phỏng ${HOURS} giờ chơi liên tục, seed ${SEED}, bước ${STEP_MS} ms, đúng ngay lần đầu ${FIRST_TRY * 100}%\n`);
console.table(rows.map((r) => ({
  'Chiến lược': r.name,
  'Xu/giờ': r.perHour,
  'Cấp cuối': r.level,
  'Ô đất': r.plots,
  'Cấp 100': fmtH(r.lv100),
  'Cấp 200': fmtH(r.lv200),
  'Cấp 500': fmtH(r.lv500),
  'Mèo đầu tiên': fmtH(r.firstCat),
  'Cây có đột biến': `${(r.mutated * 100).toFixed(1)}% (${r.harvested} cây)`,
  'Cây nhổ': r.uprooted,
})));
