// C-06: lõi game qua API của `game` (localStorage giả, setSeed, game.advance). Không sửa src/core/.
import { check } from './lib.js';
import { game } from '../src/core/game.js';
import { newState } from '../src/core/state.js';
import { setSeed } from '../src/core/rng.js';
import {
  SAVE_KEY, BELT_MAX, BELT_MS, SPAWN_MS, PITY_MS, PITY_MIN_TIER, STACK_MAX, BAG_SLOTS, STORAGE, FARM,
  OFFLINE_CAP_MS, CAT_AFFECTION, QUIZ, MERCHANT, DAY_MS, NIGHT_START, SHRINE,
} from '../src/core/config.js';
import { plantBasePrice, shrineCost } from '../src/core/economy.js';
import { pityMinTier } from '../src/core/odds.js';

// ---------- công cụ ----------

const store = new Map();
globalThis.localStorage = {
  getItem: (k) => (store.has(k) ? store.get(k) : null),
  setItem: (k, v) => store.set(k, String(v)),
  removeItem: (k) => store.delete(k),
};

/** Nạp một state qua bản lưu giả, giống như mở lại game. Không có thời tiết để đột biến không ngẫu nhiên. */
function loadWith(patch = {}, savedAgoMs = 0) {
  store.clear();
  const base = newState();
  const s = { ...base, day: { ...base.day, weather: null }, nextId: 1000, ...patch, savedAt: Date.now() - savedAgoMs };
  store.set(SAVE_KEY, JSON.stringify(s));
  return game.load();
}

/** Ghi lại dữ liệu của một sự kiện trong lúc chạy fn. */
function recording(event, fn) {
  const seen = [];
  const off = game.on(event, (d) => seen.push(d));
  fn();
  off();
  return seen;
}

const item = (id, kind, tier, count = 1, mutations = []) => ({ id, kind, tier, mutations, count });
// n ô đầy, mỗi ô một bộ đột biến giả khác nhau nên không chồng được với gì
const fullList = (n, startId) => Array.from({ length: n }, (_, i) => item(startId + i, 'produce', 20, STACK_MAX, [`x${i}`]));
const snapshot = () => JSON.stringify(game.state);
const total = (kind, tier) => [...game.state.bag, ...game.state.storage.items]
  .filter((x) => x.kind === kind && x.tier === tier).reduce((a, x) => a + x.count, 0);
const farmPlant = (id, tier, mutations = [], cycleMs = 0) => ({ id, tier, mutations, cycleMs });
const cat = (id, type, affection = 0) => ({ id, type, affection, cooldowns: { pet: 0, hug: 0, brush: 0 }, pickMs: 0 });
const beltOf = (...tiers) => tiers.map((tier, i) => ({ id: i + 1, tier, ageMs: 1000 * i }));
// spawnMs âm: cây đại thụ chưa thả hạt mới trong lúc thử mèo
const quietTree = { level: 1, spawnMs: -60_000, pityMs: 0 };

// ---------- băng chuyền ----------

setSeed(11);
loadWith();
{
  let maxLen = 0;
  let maxAge = 0;
  const expired = recording('seedExpired', () => {
    for (let t = 0; t < 120_000; t += 100) {
      game.advance(100);
      maxLen = Math.max(maxLen, game.state.belt.length);
      maxAge = Math.max(maxAge, ...game.state.belt.map((x) => x.ageMs));
    }
  });
  check('băng chuyền tối đa 10 hạt', maxLen === BELT_MAX, `tối đa ${maxLen}`);
  check('hạt rơi sau 30 giây', maxAge < BELT_MS && expired.length > 0 && expired.every((e) => e.seed.ageMs >= BELT_MS));
  check('2 phút ra 40 hạt, 30 hạt đã rơi', expired.length === 120_000 / SPAWN_MS - BELT_MAX, `rơi ${expired.length}`);
}

// ---------- bảo hiểm 12 phút ----------

setSeed(12);
loadWith();
{
  const hours = 30;
  let t = 0;
  let lastRare = 0;
  let maxGap = 0;
  const off = game.on('seedSpawned', ({ seed }) => {
    if (seed.tier < PITY_MIN_TIER) return;
    maxGap = Math.max(maxGap, t - lastRare);
    lastRare = t;
  });
  for (; t < hours * 3600_000; t += SPAWN_MS) game.advance(SPAWN_MS);
  off();
  check(`bảo hiểm: ${hours} giờ, hai hạt #${PITY_MIN_TIER}+ cách nhau không quá 12 phút + 3 giây`, maxGap <= PITY_MS + SPAWN_MS, `xa nhất ${maxGap / 1000}s`);
  check('bảo hiểm thực sự kích hoạt (có lần chờ đủ 12 phút)', maxGap >= PITY_MS, `xa nhất ${maxGap / 1000}s`);
}

// Q24: đồng hồ chỉ đặt lại khi ra hạt bảo hiểm, hạt hiếm cây tự thả không đặt lại
setSeed(13);
loadWith();
{
  const HOURS = 2;
  const pityAt = [];
  const pityTiers = [];
  let natural = 0;
  for (let t = SPAWN_MS; t <= HOURS * 3600_000; t += SPAWN_MS) {
    const before = game.state.tree.pityMs;
    const spawned = recording('seedSpawned', () => game.advance(SPAWN_MS));
    if (game.state.tree.pityMs < before + SPAWN_MS) {
      pityAt.push(t);
      pityTiers.push(spawned[0].seed.tier);
    } else if (spawned.some((e) => e.seed.tier >= pityMinTier(1))) natural++;
  }
  const gaps = pityAt.slice(1).map((t, i) => t - pityAt[i]);
  check(`đúng 1 hạt bảo hiểm mỗi 12 phút (${pityAt.length} hạt trong ${HOURS} giờ)`, pityAt.length === HOURS * 3600_000 / PITY_MS &&
    pityAt[0] === PITY_MS && gaps.every((g) => g === PITY_MS), gaps.join(','));
  check('có hạt hiếm cây tự thả mà đồng hồ vẫn không đặt lại', natural > 0, `${natural} hạt`);
  check(`hạt bảo hiểm cấp 1: từ #${pityMinTier(1)} trở lên`, pityTiers.every((t) => t >= pityMinTier(1)), pityTiers.join(','));
}
for (const level of [150, 500]) {
  const tiers = [];
  for (let k = 0; k < 40; k++) {
    setSeed(100 + k);
    loadWith({ tree: { level, spawnMs: 0, pityMs: PITY_MS } });
    const spawned = recording('seedSpawned', () => game.advance(SPAWN_MS));
    tiers.push(spawned[0].seed.tier);
  }
  check(`hạt bảo hiểm cấp ${level}: từ #${pityMinTier(level)} trở lên (40 lần)`, tiers.every((t) => t >= pityMinTier(level)), tiers.join(','));
}

// ---------- túi đồ: xếp chồng, tràn ----------

loadWith({ belt: [{ id: 1, tier: 1, ageMs: 0 }, { id: 2, tier: 1, ageMs: 0 }], bag: [item(10, 'seed', 1, 98)] });
{
  game.pickSeed(1);
  const r = game.pickSeed(2);
  const seeds = game.state.bag.filter((x) => x.kind === 'seed' && x.tier === 1);
  check('xếp chồng tối đa 99, món thứ 100 sang ô mới', r.ok && seeds.length === 2 && seeds[0].count === 99 && seeds[1].count === 1);
  check('id chồng giữ nguyên khi chồng còn', seeds[0].id === 10);
  check('nhặt hạt đã mất → seed-gone', game.pickSeed(1).error === 'seed-gone');
}

loadWith({ belt: [{ id: 1, tier: 3, ageMs: 0 }], bag: fullList(BAG_SLOTS, 100) });
{
  const r = game.pickSeed(1);
  check('túi đầy → hạt vào kho', r.to === 'storage' && game.state.storage.items.some((x) => x.kind === 'seed'));
}

loadWith({ belt: [{ id: 1, tier: 3, ageMs: 0 }], bag: fullList(BAG_SLOTS, 100), storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) } });
{
  const events = recording('seedPicked', () => game.pickSeed(1));
  check('túi và kho đầy → hạt vào thùng phân', events[0]?.to === 'compost' && game.state.compost.progress === 1);
}

// ---------- check không đổi state, chuỗi đúng và thưởng (Q3) ----------

loadWith({ bag: [item(10, 'seed', 1, 5)] });
{
  const before = snapshot();
  check('plant check: ok và không đổi state', game.plant(0, 10, { check: true }).ok && snapshot() === before);
  check('plant check vẫn báo lỗi', game.plant(0, 999, { check: true }).error === 'not-found');

  game.plant(0, 10, { firstTry: true });
  check('đúng ngay câu đầu → +3 xu, chuỗi 1', game.state.money === 3 && game.state.quizStreak === 1);
  game.plant(1, 10, { firstTry: true });
  check('câu đúng thứ hai → +4 xu', game.state.money === 7 && game.state.quizStreak === 2);
  game.plant(2, 10, { firstTry: false });
  check('trả lời sai → chuỗi về 0, không thưởng', game.state.money === 7 && game.state.quizStreak === 0);
  check('hành động thất bại → không thưởng', game.plant(0, 10, { firstTry: true }).error === 'plot-busy' && game.state.money === 7);
  game.plant(3, 10, { firstTry: true });
  check('sau khi sai, đúng lại → +3 xu', game.state.money === 10);

  check('harvestPlot khi chưa chín → not-ready', game.harvestPlot(0, { check: true }).error === 'not-ready');
  game.advance(40_000, true);
  const before2 = snapshot();
  check('harvestPlot check: ok và không đổi state', game.harvestPlot(0, { check: true }).ok && snapshot() === before2);
  const h = game.harvestPlot(0, { firstTry: true });
  check('thu hoạch → cây vào túi, ô trống', h.ok && h.item.kind === 'plant' && game.state.plots[0].crop === null &&
    game.state.bag.some((x) => x.kind === 'plant' && x.tier === 1));
}

loadWith({ bag: [item(10, 'seed', 1, 1)], quizStreak: 30 });
game.plant(0, 10, { firstTry: true });
check('thưởng tối đa 20 xu', game.state.money === QUIZ.maxReward);

loadWith({
  bag: fullList(BAG_SLOTS, 100),
  plots: newState().plots.map((p, i) => (i === 0 ? { ...p, crop: { tier: 2, grownMs: 60_000, growMs: 60_000, weather: null, mutations: [] } } : p)),
});
check('túi đầy → không cho thu hoạch (bag-full)', game.harvestPlot(0, { check: true }).error === 'bag-full');

// ---------- bán ----------

loadWith({ bag: [item(10, 'plant', 10, 2, ['gold', 'fire']), item(11, 'produce', 10, 5), item(12, 'seed', 3, 1)] });
check('bán cây Hoàng kim + Hỏa diễm = giá gốc × 8', game.sell(10).earned === 1984 * 8);
check('bán 5 nông sản Hạt sen = 165 xu', game.sell(11, 5).earned === 165 && !game.state.bag.some((x) => x.id === 11));
check('không bán được hạt (Q9)', game.sell(12).error === 'wrong-kind');

// ---------- thùng phân và phân bón ----------

setSeed(13);
loadWith({ bag: [item(10, 'seed', 1, 99), item(11, 'seed', 2, 1), item(12, 'withered', 5, 10), item(13, 'seed', 8, 2)] });
{
  game.compost(10, 99);
  check('99 hạt → chưa ra gói', game.state.compost.progress === 99 && !game.state.bag.some((x) => x.kind === 'fertilizer'));
  const r = game.compost(11, 1);
  const fert = game.state.bag.find((x) => x.kind === 'fertilizer');
  check('hạt thứ 100 → ra 1 gói, thanh về 0', r.made === 1 && game.state.compost.progress === 0 && fert?.mutations.length === 1);
  check('10 cây tàn = 100 hạt → 1 gói', game.compost(12, 10).made === 1 && game.state.compost.progress === 0);
  check('hạt #8 chưa xác nhận → need-confirm', game.compost(13, 1).error === 'need-confirm' && game.state.bag.find((x) => x.id === 13).count === 2);
  check('hạt #8 đã xác nhận → vào thùng', game.compost(13, 1, { confirmed: true }).ok && game.state.compost.progress === 1);
}

loadWith({ bag: [item(10, 'plant', 5, 1, ['gold']), item(20, 'fertilizer', null, 1, ['gold']), item(21, 'fertilizer', null, 1, ['frost'])] });
{
  check('cây đã có đột biến của gói → has-mutation', game.applyFertilizer(20, { stackId: 10 }).error === 'has-mutation');
  check('gói bị từ chối vẫn còn', game.state.bag.some((x) => x.id === 20 && x.count === 1));
  const r = game.applyFertilizer(21, { stackId: 10 });
  const plant = game.state.bag.find((x) => x.kind === 'plant');
  check('bón Sương giá → cây có thêm frost, gói mất', r.ok && plant.mutations.join() === 'frost,gold' && !game.state.bag.some((x) => x.id === 21));
}

// ---------- trại ----------

loadWith({ farm: { plants: [farmPlant(1, 10), farmPlant(2, 10, ['giant'])], cats: [] } });
{
  check('chưa đủ 5 phút → nothing-ready', game.harvestFarmAll({ check: true }).error === 'nothing-ready');
  game.advance(FARM.cycleMs * 4, true); // 20 phút: nông sản không tích lũy
  const before = snapshot();
  check('harvestFarmAll check: ok và không đổi state', game.harvestFarmAll({ check: true }).ok && snapshot() === before);
  const r = game.harvestFarmAll({ firstTry: true });
  const counts = r.items.map((x) => x.count).sort();
  check('mỗi lượt 3 nông sản, Khổng lồ 4, không tích lũy', r.ok && counts.join() === '3,4');
  check('thu xong: đồng hồ về 0', game.state.farm.plants.every((p) => p.cycleMs === 0));
  check('Thu hoạch tất cả có thưởng câu hỏi', game.state.money === 3);
}

// Q18: cây trong vườn thu vô hạn. Thu quá 50 lượt cũ (60 lượt) mà cây vẫn còn
loadWith({ farm: { plants: [farmPlant(1, 4)], cats: [] } });
{
  let got = 0;
  for (let k = 0; k < 60; k++) {
    game.advance(FARM.cycleMs, true);
    got += game.harvestFarmAll({}).ok ? 1 : 0;
  }
  check('thu 60 lượt: lượt nào cũng được, cây không tàn', got === 60 && game.state.farm.plants.length === 1 &&
    !game.state.bag.some((x) => x.kind === 'withered'));
  check('thu 60 lượt: đủ 180 nông sản', total('produce', 4) === 180, total('produce', 4));
}
{
  const r = loadWith({ farm: { plants: [{ ...farmPlant(1, 4), harvestsLeft: 1 }], cats: [] } });
  check('save cũ còn harvestsLeft → load được, field bị bỏ', r.ok && game.state.farm.plants.length === 1 &&
    !('harvestsLeft' in game.state.farm.plants[0]));
  game.advance(FARM.cycleMs, true);
  game.harvestFarmAll({});
  check('save cũ harvestsLeft 1: thu xong cây vẫn còn', game.state.farm.plants.length === 1);
}

loadWith({ bag: [item(10, 'plant', 3, 1)], farm: { plants: Array.from({ length: FARM.maxPlants }, (_, i) => farmPlant(i + 1, 1)), cats: [] } });
check('trại tối đa 8 cây → farm-full', game.moveToFarm(10).error === 'farm-full');

// ---------- mèo ----------

loadWith({ tree: quietTree, belt: beltOf(2, 4, 6, 4), cats: [cat(50, 'calico')], farm: { plants: [], cats: [50] } });
{
  const none = recording('seedPicked', () => game.advance(9_900));
  const picked = recording('seedPicked', () => game.advance(100));
  check('mèo tam thể nhặt sau đúng 10 giây', none.length === 0 && picked.length === 1 && picked[0].by === 50);
  check('nhặt hạt bậc cao nhất được phép (#4, không lấy #6)', picked[0].seed.tier === 4 && game.state.belt.some((x) => x.tier === 6));
  check('cùng bậc thì nhặt hạt sắp rơi', picked[0].seed.id === 4);
  check('hạt mèo nhặt vào túi', picked[0].to === 'bag');
}

// Q22: mèo bỏ hạt thẳng vào túi, túi đầy thì vào kho; cả hai đầy thì ngừng nhặt và báo catsFull
const seedsOf = (tier) => total('seed', tier);
loadWith({ tree: quietTree, belt: beltOf(3), bag: fullList(BAG_SLOTS, 100), cats: [cat(50, 'calico')], farm: { plants: [], cats: [50] } });
{
  const picked = recording('seedPicked', () => game.advance(10_000));
  check('túi đầy → hạt mèo nhặt vào kho', picked.length === 1 && picked[0].to === 'storage' &&
    game.state.storage.items.some((x) => x.kind === 'seed' && x.tier === 3));
}
loadWith({ tree: quietTree, belt: beltOf(3, 4), bag: fullList(BAG_SLOTS, 100), storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) },
  cats: [cat(50, 'calico')], farm: { plants: [], cats: [50] } });
{
  const full = [];
  const off = game.on('catsFull', () => full.push(1));
  const picked = recording('seedPicked', () => {
    game.advance(10_000);
    for (let k = 0; k < 5; k++) game.advance(100);
  });
  check('túi và kho đầy → mèo không nhặt, hạt còn trên băng chuyền', picked.length === 0 && game.state.belt.length === 2);
  check('túi và kho đầy → thùng phân không tăng', game.state.compost.progress === 0);
  check('túi và kho đầy → catsFull đúng 1 lần', full.length === 1, `${full.length} lần`);
  game.sell(100, game.state.bag.find((x) => x.id === 100).count); // trống 1 ô túi
  const again = recording('seedPicked', () => game.advance(100));
  check('có chỗ lại → mèo nhặt ngay hạt cao nhất vào túi', again.length === 1 && again[0].seed.tier === 4 && again[0].to === 'bag');
  check('vừa nhặt được thì chưa báo catsFull thêm', full.length === 1);
  game.advance(10_000);
  check('nhặt xong rồi đầy lại → catsFull lần nữa', full.length === 2 && game.state.belt.some((x) => x.tier === 3), `${full.length} lần`);
  off();
}
loadWith({ tree: quietTree, belt: beltOf(3, 3), bag: [...fullList(BAG_SLOTS - 1, 100), item(10, 'seed', 3, STACK_MAX - 1)],
  storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) }, cats: [cat(50, 'calico')], farm: { plants: [], cats: [50] } });
{
  const full = [];
  const off = game.on('catsFull', () => full.push(1));
  const first = recording('seedPicked', () => game.advance(10_000));
  check('hết ô nhưng chồng cùng bậc chưa đủ 99 → mèo nhặt vào chồng đó', first.length === 1 && first[0].to === 'bag' &&
    game.state.bag.find((x) => x.id === 10).count === STACK_MAX && full.length === 0);
  const second = recording('seedPicked', () => game.advance(10_000));
  check('chồng đủ 99 → mèo ngừng nhặt, báo catsFull', second.length === 0 && full.length === 1 && seedsOf(3) === STACK_MAX);
  off();
}
{
  const r = loadWith({ catCompostThreshold: 5 });
  check('save cũ còn catCompostThreshold → load được, field bị bỏ', r.ok && !('catCompostThreshold' in game.state));
}

loadWith({ tree: quietTree, belt: beltOf(1, 1), cats: [cat(50, 'calico'), cat(51, 'calico', CAT_AFFECTION.max)], farm: { plants: [], cats: [50, 51] } });
{
  const picked = recording('seedPicked', () => game.advance(7_500));
  check('thân thiết 100 → nhặt nhanh 25% (7,5 giây thay vì 10)', picked.length === 1 && picked[0].by === 51);
}

loadWith({ tree: quietTree, belt: beltOf(1), cats: [cat(50, 'calico')], farm: { plants: [], cats: [] } });
{
  check('mèo trong kho không nhặt hạt', recording('seedPicked', () => game.advance(20_000)).length === 0);
  check('sờ mèo → +5 thân thiết', game.interactCat(50, 'pet').affection === 5);
  check('sờ lại ngay → cooldown', game.interactCat(50, 'pet').error === 'cooldown');
  check('kiểu tương tác khác vẫn được', game.interactCat(50, 'hug').ok);
  game.advance(10 * 60_000, true);
  check('sau 10 phút sờ lại được', game.interactCat(50, 'pet').affection === 15);
}

// ---------- lưu và offline ----------

const growing = (grownMs = 0) => newState().plots.map((p, i) =>
  (i === 0 ? { ...p, crop: { tier: 20, grownMs, growMs: 420_000, weather: null, mutations: [] } } : p));

{
  const r = loadWith({ plots: growing(), belt: [{ id: 1, tier: 1, ageMs: 0 }], tree: { level: 1, spawnMs: 1000, pityMs: 5000 } }, 60_000);
  check('offline 60 giây: cây trong ô lớn thêm', r.offlineMs >= 60_000 && game.state.plots[0].crop.grownMs >= 60_000);
  check('offline: băng chuyền, cây đại thụ, bảo hiểm đứng yên',
    game.state.belt[0].ageMs === 0 && game.state.tree.spawnMs === 1000 && game.state.tree.pityMs === 5000);
}
{
  const r = loadWith({ farm: { plants: [farmPlant(1, 5)], cats: [] } }, 20 * 3600_000);
  check('offline tối đa 12 giờ', r.offlineMs === OFFLINE_CAP_MS);
  check('trại tích tối đa 1 lượt khi offline', game.state.farm.plants[0].cycleMs === FARM.cycleMs);
}
{
  const r = loadWith({ plots: growing(1000) }, -3600_000);
  check('giờ máy bị lùi (savedAt ở tương lai) → offline = 0', r.offlineMs === 0 && game.state.plots[0].crop.grownMs === 1000);
}
{
  loadWith({ money: 4321, bag: [item(10, 'seed', 2, 7)] });
  game.save();
  const saved = store.get(SAVE_KEY);
  game.reset();
  check('reset → chơi lại từ đầu', game.state.money === 0 && game.state.bag.length === 0);
  store.set(SAVE_KEY, saved);
  game.load();
  check('lưu rồi nạp lại giữ nguyên state', game.state.money === 4321 && game.state.bag[0]?.count === 7);
}
{
  store.clear();
  store.set(SAVE_KEY, '{hỏng');
  const r = game.load();
  const backups = [...store.keys()].filter((k) => k.startsWith(`${SAVE_KEY}-backup-`));
  check('bản lưu hỏng → chơi mới, offline 0', r.ok && r.offlineMs === 0 && game.state.money === 0);
  check('bản lưu hỏng được sao lưu nguyên văn', backups.length === 1 && store.get(backups[0]) === '{hỏng');
}
{
  store.clear();
  store.set(SAVE_KEY, JSON.stringify({ v: 99, savedAt: Date.now(), money: 5 }));
  game.load();
  const backups = [...store.keys()].filter((k) => k.startsWith(`${SAVE_KEY}-backup-`));
  check('bản lưu khác phiên bản cũng được sao lưu', backups.length === 1 && game.state.money === 0);
}
// ---------- chỗ của cây trong vườn (spot) ----------

const spots = () => game.state.farm.plants.map((p) => `${p.id}:${p.spot}`).join(' ');
const plantsInBag = (id) => game.state.bag.find((x) => x.id === id)?.count ?? 0;

loadWith({ farm: { plants: [farmPlant(1, 2), farmPlant(2, 3), farmPlant(3, 4)], cats: [] } });
check('save cũ thiếu spot → xếp chỗ 0, 1, 2 theo thứ tự', spots() === '1:0 2:1 3:2', spots());

loadWith({ farm: { plants: [farmPlant(1, 2), { ...farmPlant(2, 3), spot: 0 }, farmPlant(3, 4)], cats: [] } });
check('save lẫn cũ và mới → cây thiếu spot lấy chỗ trống, không đè chỗ đã có', spots() === '1:1 2:0 3:2', spots());

loadWith({ bag: [item(10, 'plant', 5, 4)], farm: { plants: [{ ...farmPlant(1, 2), spot: 0 }, { ...farmPlant(2, 2), spot: 3 }], cats: [] } });
{
  const r = game.moveToFarm(10, { spot: 5 });
  check('moveToFarm với spot → đặt đúng chỗ 5', r.ok && game.state.farm.plants.at(-1).spot === 5 && plantsInBag(10) === 3);
  const busy = game.moveToFarm(10, { spot: 3 });
  check('chỗ đã có cây → spot-busy, túi không bị trừ', busy.error === 'spot-busy' && plantsInBag(10) === 3);
  for (const bad of [-1, FARM.maxPlants, 1.5, '2', NaN]) {
    const res = game.moveToFarm(10, { spot: bad });
    check(`spot = ${String(bad)} → bad-spot, túi không bị trừ`, res.error === 'bad-spot' && plantsInBag(10) === 3, res.error);
  }
  check('số cây trong vườn không đổi sau các lần lỗi', game.state.farm.plants.length === 3);
}

loadWith({ bag: [item(10, 'plant', 5, 2)], farm: { plants: [0, 1, 3].map((sp, i) => ({ ...farmPlant(i + 1, 2), spot: sp })), cats: [] } });
game.moveToFarm(10);
check('bỏ spot → vào chỗ trống đầu tiên (2)', game.state.farm.plants.at(-1).spot === 2);
game.moveToFarm(10, {});
check('bỏ spot lần nữa → chỗ trống kế tiếp (4)', game.state.farm.plants.at(-1).spot === 4);

loadWith({ farm: { plants: [
  { ...farmPlant(1, 2), spot: 0 },
  { ...farmPlant(2, 3, ['frost', 'giant']), spot: 2 },
  { ...farmPlant(3, 4), spot: 6 },
], cats: [] } });
{
  const r = game.uprootFarm(2);
  check('nhổ cây rời vườn, cây khác giữ nguyên spot', r.ok && spots() === '1:0 3:6', spots());
  check('uprootFarm: trả đúng bậc và đột biến', r.item?.kind === 'plant' && r.item.tier === 3 &&
    [...r.item.mutations].sort().join() === 'frost,giant');
  check('uprootFarm: cây vào túi, giữ bậc và đột biến', game.state.bag.some((x) => x.kind === 'plant' && x.tier === 3 &&
    [...x.mutations].sort().join() === 'frost,giant' && x.count === 1));
  check('uprootFarm: id lạ → not-found, vườn không đổi', game.uprootFarm(999).error === 'not-found' && spots() === '1:0 3:6');
  check('uprootFarm: nhổ lại cây đã nhổ → not-found', game.uprootFarm(2).error === 'not-found');
}
{
  const res = loadWith({ bag: [item(10, 'plant', 5, 1)], farm: { plants: [{ ...farmPlant(1, 2), spot: 0 }, { ...farmPlant(3, 4), spot: 6 }], cats: [] } });
  game.moveToFarm(10);
  check('chỗ trống sau khi nhổ dùng lại được (vào chỗ 1)', res.ok && game.state.farm.plants.at(-1).spot === 1);
}
loadWith({ bag: [item(10, 'plant', 7, 1)], farm: { plants: [{ ...farmPlant(1, 2), spot: 0 }, { ...farmPlant(2, 4), spot: 1 }], cats: [] } });
{
  game.uprootFarm(1);
  const r = game.moveToFarm(10, { spot: 0 });
  check('nhổ cây rồi đặt cây khác đúng chỗ vừa nhổ', r.ok && game.state.farm.plants.find((p) => p.tier === 7)?.spot === 0);
}
loadWith({ bag: fullList(BAG_SLOTS, 100), farm: { plants: [{ ...farmPlant(1, 6, ['gold']), spot: 4 }], cats: [] } });
{
  const r = game.uprootFarm(1);
  check('uprootFarm: túi đầy → cây vào kho', r.ok && game.state.farm.plants.length === 0 &&
    game.state.storage.items.some((x) => x.kind === 'plant' && x.tier === 6 && x.mutations.join() === 'gold'));
}
loadWith({ bag: fullList(BAG_SLOTS, 100), storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) },
  farm: { plants: [{ ...farmPlant(1, 6), spot: 4 }], cats: [] } });
{
  const before = snapshot();
  const r = game.uprootFarm(1);
  check('uprootFarm: túi và kho đầy → bag-full, cây vẫn trong vườn, state không đổi', r.error === 'bag-full' && snapshot() === before);
}
// ---------- nhà kho (M3) ----------


loadWith({
  bag: [item(10, 'seed', 3, 60), item(11, 'plant', 5, 2, ['gold'])],
  storage: { upgrades: 0, items: [item(20, 'seed', 3, 50), item(21, 'plant', 5, 1, ['frost'])] },
});
{
  const r = game.moveItem(10, 'storage');
  const seeds = game.state.storage.items.filter((x) => x.kind === 'seed' && x.tier === 3);
  check('moveItem túi → kho: dồn vào chồng cùng loại, tối đa 99 mỗi ô', r.ok && r.moved === 60 &&
    seeds.map((x) => x.count).join() === '99,11' && !game.state.bag.some((x) => x.id === 10));
  check('id chồng ở đích giữ nguyên', seeds[0].id === 20);
  const g = game.moveItem(11, 'storage', 1);
  const plants = game.state.storage.items.filter((x) => x.kind === 'plant');
  check('chuyển một phần (count = 1), còn lại ở túi', g.moved === 1 && game.state.bag.find((x) => x.id === 11)?.count === 1);
  check('khác bộ đột biến thì không chồng chung', plants.length === 2 && plants.every((x) => x.count === 1));
  const back = game.moveItem(20, 'bag', 30);
  check('moveItem kho → túi chạy chiều ngược lại', back.ok && back.moved === 30 && game.state.bag.some((x) => x.kind === 'seed' && x.count === 30));
  check('tổng số hạt không đổi sau các lần chuyển', total('seed', 3) === 110);
  check('chuyển sang chính chỗ đang đứng → moved 0', game.moveItem(20, 'storage').moved === 0);
  check('count không hợp lệ → bad-count', game.moveItem(20, 'bag', 0).error === 'bad-count' && game.moveItem(20, 'bag', 1.5).error === 'bad-count');
  check('đích lạ → wrong-kind', game.moveItem(20, 'farm').error === 'wrong-kind');
  check('id lạ → not-found', game.moveItem(999, 'bag').error === 'not-found');
}

loadWith({ bag: [item(10, 'seed', 3, 50)], storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) } });
{
  const r = game.moveItem(10, 'storage');
  check('kho đầy → storage-full, túi không mất đồ', r.error === 'storage-full' && game.state.bag[0].count === 50);
}
loadWith({ bag: fullList(BAG_SLOTS, 100), storage: { upgrades: 0, items: [item(10, 'seed', 3, 7)] } });
{
  const r = game.moveItem(10, 'bag');
  check('túi đầy → bag-full, kho không mất đồ', r.error === 'bag-full' && game.state.storage.items[0].count === 7);
}
loadWith({
  bag: fullList(BAG_SLOTS - 1, 100).concat([item(150, 'seed', 3, 90)]),
  storage: { upgrades: 0, items: [item(10, 'seed', 3, 40)] },
});
{
  // Túi đầy ô nhưng chồng hạt #3 còn 9 chỗ: chuyển được 9, 31 hạt ở lại kho
  const r = game.moveItem(10, 'bag');
  check('đích còn ít chỗ → chuyển phần vừa đủ, phần dư ở lại', r.moved === 9 && game.state.storage.items[0].count === 31 && total('seed', 3) === 130);
}

loadWith({
  cats: [cat(50, 'tabby'), cat(51, 'black')], farm: { plants: [], cats: [50] },
  storage: { upgrades: 0, items: fullList(STORAGE.slots - 1, 200) }, bag: [item(10, 'seed', 3, 5)],
});
{
  check('mèo trong kho chiếm 1 ô: 99 ô đồ + 1 mèo = đầy', game.moveItem(10, 'storage').error === 'storage-full');
  check('kho đầy → không cất thêm mèo được', game.placeCat(50, false).error === 'storage-full');
  game.placeCat(51, true);
  check('đưa mèo ra vườn → trả lại 1 ô kho', game.moveItem(10, 'storage').ok);
}

loadWith({ money: 5_000 + 10_000 + 3 });
{
  check('nâng kho lần 1: trừ 5.000 xu, +50 ô', game.upgradeStorage().ok && game.state.money === 10_003 && game.state.storage.upgrades === 1);
  check('nâng kho lần 2: trừ 10.000 xu', game.upgradeStorage().ok && game.state.money === 3 && game.state.storage.upgrades === 2);
  check('thiếu tiền (cần 20.000) → no-money, không đổi', game.upgradeStorage().error === 'no-money' && game.state.money === 3 && game.state.storage.upgrades === 2);
}
loadWith({ storage: { upgrades: 1, items: fullList(STORAGE.slots + STORAGE.step - 1, 200) }, bag: [item(10, 'seed', 3, 1), item(11, 'seed', 4, 1)] });
check('sau 1 lần nâng: chứa đúng 150 ô', game.moveItem(10, 'storage').ok && game.moveItem(11, 'storage').error === 'storage-full');

// ---------- trang phục (M3) ----------

loadWith({ money: 100 + 150 + 250_000 });
{
  check('mua hair-1 (hàng 1) trừ 100 xu', game.buyClothing('hair-1').ok && game.state.money === 150 + 250_000);
  check('mua hat-2 (hàng 2) trừ 150 xu', game.buyClothing('hat-2').ok && game.state.money === 250_000);
  check('mua glasses-25 (hàng 25) trừ 250.000 xu', game.buyClothing('glasses-25').ok && game.state.money === 0);
  check('đã mua thì vào danh sách owned', ['hair-1', 'hat-2', 'glasses-25'].every((id) => game.state.clothing.owned.includes(id)));
  check('mua lại → owned', game.buyClothing('hair-1').error === 'owned');
  check('thiếu tiền → no-money, không thêm món', game.buyClothing('top-1').error === 'no-money' && !game.state.clothing.owned.includes('top-1'));
  for (const bad of ['hair-0', 'hair-26', 'hair-03', 'shoes-1', 'hair', '', 'hat-2-x']) {
    check(`id lạ "${bad}" → not-found`, game.buyClothing(bad).error === 'not-found');
  }

  check('equip món đã có', game.equip('hair', 'hair-1').ok && game.state.clothing.equipped.hair === 'hair-1');
  check('equip món chưa có → not-owned', game.equip('top', 'top-1').error === 'not-owned' && game.state.clothing.equipped.top === null);
  check('equip món sai ô → not-owned', game.equip('hat', 'hair-1').error === 'not-owned' && game.state.clothing.equipped.hat !== 'hair-1');
  check('equip(slot, null) tháo được', game.equip('hair', null).ok && game.state.clothing.equipped.hair === null);
  check('ô lạ → not-found', game.equip('shoes', null).error === 'not-found');
}
// ---------- thương nhân ban đêm (Q20) ----------

{
  // 600 đêm: đến lúc trời vừa tối khoảng 1/6 số đêm, ở suốt đêm, đi lúc trời sáng
  setSeed(5);
  loadWith({ tree: quietTree });
  const nightAt = NIGHT_START * DAY_MS;
  const NIGHTS = 600;
  let came = 0;
  let early = 0;
  let stayed = 0;
  let left = 0;
  let eventMatch = 0;
  const deals = [];
  for (let n = 0; n < NIGHTS; n++) {
    game.advance(nightAt - 1 - game.state.day.elapsedMs);
    if (game.state.merchant) early += 1;
    const arrived = recording('merchantArrived', () => game.advance(2));
    if (!game.state.merchant) {
      game.advance(DAY_MS - game.state.day.elapsedMs);
      continue;
    }
    came += 1;
    if (arrived.length === 1 && arrived[0].merchant === game.state.merchant) eventMatch += 1;
    deals.push(game.state.merchant.deals);
    game.advance((DAY_MS - nightAt) / 2);
    if (game.state.merchant) stayed += 1;
    const gone = recording('merchantLeft', () => game.advance(DAY_MS - game.state.day.elapsedMs));
    if (gone.length === 1 && game.state.merchant === null) left += 1;
  }
  // 1/6 của 600 = 100, độ lệch chuẩn khoảng 9
  check(`thương nhân đến khoảng 1/6 số đêm (${came}/${NIGHTS})`, came >= 70 && came <= 130);
  check('ban ngày không có thương nhân', early === 0, `${early} lần`);
  check('đến đúng lúc trời tối, có sự kiện merchantArrived', eventMatch === came, `${eventMatch}/${came}`);
  check('ở lại suốt đêm', stayed === came, `${stayed}/${came}`);
  check('đi lúc trời sáng, có sự kiện merchantLeft', left === came, `${left}/${came}`);
  const flat = deals.flat();
  check('mỗi lần đúng 3 món, chưa làm, id không trùng', deals.every((d) => d.length === MERCHANT.deals) &&
    flat.every((d) => d.done === false) && new Set(flat.map((d) => d.id)).size === flat.length);
  const trades = flat.filter((d) => d.kind === 'trade');
  const sells = flat.filter((d) => d.kind === 'sell');
  check('chỉ có món đổi và món bán, đủ cả hai loại', trades.length + sells.length === flat.length && trades.length > 0 && sells.length > 0);
  check('món đổi: count 3–5, bậc ≥ 1, bậc + 1 ≤ #17', trades.every((d) => Number.isInteger(d.count) && d.count >= 3 && d.count <= 5 &&
    d.tier >= 1 && d.tier + 1 <= MERCHANT.maxTier));
  check('món đổi: gặp đủ count 3, 4, 5', [3, 4, 5].every((c) => trades.some((d) => d.count === c)));
  check(`món bán: bậc ${pityMinTier(1)}–17 (theo bảng bảo hiểm của cấp cây)`, sells.every((d) => d.tier >= pityMinTier(1) && d.tier <= 17));
  check('món bán: giá = 3 × giá cây cùng bậc', sells.every((d) => d.price === 3 * plantBasePrice(d.tier)));
}
{
  const PRICE = 3 * plantBasePrice(9);
  const merchant = () => ({ deals: [
    { id: 500, kind: 'trade', tier: 3, count: 4, done: false },
    { id: 501, kind: 'sell', tier: 9, price: PRICE, done: false },
    { id: 502, kind: 'trade', tier: 2, count: 3, done: true },
  ] });
  const seeds = (tier) => total('seed', tier);

  loadWith();
  check('merchantDeal không có thương nhân → no-merchant', game.merchantDeal(500).error === 'no-merchant');

  loadWith({ merchant: merchant(), bag: [item(10, 'seed', 3, 2)], storage: { upgrades: 0, items: [item(20, 'seed', 3, 1)] } });
  {
    const before = snapshot();
    check('merchantDeal id lạ → not-found', game.merchantDeal(999).error === 'not-found');
    check('món đã làm → deal-done', game.merchantDeal(502).error === 'deal-done');
    check('thiếu hạt (3 < 4) → not-enough, state không đổi', game.merchantDeal(500).error === 'not-enough' && snapshot() === before);
  }

  loadWith({ merchant: merchant(), bag: [item(10, 'seed', 3, 2)], storage: { upgrades: 0, items: [item(20, 'seed', 3, 5)] } });
  {
    const r = game.merchantDeal(500);
    const inBag = game.state.bag.filter((x) => x.kind === 'seed' && x.tier === 3).reduce((a, x) => a + x.count, 0);
    check('món đổi: trả 1 hạt bậc + 1', r.ok && r.item.kind === 'seed' && r.item.tier === 4 && seeds(4) === 1);
    check('món đổi: lấy hạt trong túi trước rồi mới tới kho', inBag === 0 && seeds(3) === 3, `túi ${inBag}, tổng ${seeds(3)}`);
    check('món đổi làm rồi → deal-done, không lấy thêm hạt', game.merchantDeal(500).error === 'deal-done' && seeds(3) === 3 && seeds(4) === 1);
  }

  loadWith({ merchant: merchant(), money: PRICE - 1 });
  {
    const before = snapshot();
    check('món bán thiếu xu → no-money, state không đổi', game.merchantDeal(501).error === 'no-money' && snapshot() === before);
  }
  loadWith({ merchant: merchant(), money: PRICE + 10 });
  {
    const r = game.merchantDeal(501);
    check('món bán: trừ đúng giá, nhận 1 hạt đúng bậc', r.ok && game.state.money === 10 && r.item.tier === 9 && seeds(9) === 1);
    check('món bán làm rồi → deal-done, không trừ thêm xu', game.merchantDeal(501).error === 'deal-done' && game.state.money === 10);
  }

  loadWith({ merchant: merchant(), money: PRICE * 2, bag: fullList(BAG_SLOTS, 100), storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) } });
  {
    const before = snapshot();
    check('món bán, túi và kho đầy → bag-full, không mất xu', game.merchantDeal(501).error === 'bag-full' && snapshot() === before);
  }
  loadWith({ merchant: merchant(), bag: [...fullList(BAG_SLOTS - 1, 100), item(10, 'seed', 3, 4)],
    storage: { upgrades: 0, items: fullList(STORAGE.slots, 200) } });
  {
    const before = snapshot();
    check('món đổi, túi và kho đầy → bag-full, không mất hạt', game.merchantDeal(500).error === 'bag-full' && snapshot() === before);
  }

  // lưu và nạp lại
  loadWith({ merchant: merchant() });
  game.merchantDeal(502);
  game.save();
  game.load();
  check('save/load giữ thương nhân và các món', JSON.stringify(game.state.merchant) === JSON.stringify(merchant()));
  {
    store.clear();
    const old = { ...newState(), savedAt: Date.now() };
    delete old.merchant;
    store.set(SAVE_KEY, JSON.stringify(old));
    const r = game.load();
    check('save cũ không có merchant → nạp ra merchant: null', r.ok && game.state.merchant === null);
  }
}
// Món bán ở cấp cây cao theo pityMinTier của cấp đó (Q24)
{
  setSeed(21);
  loadWith({ tree: { ...quietTree, level: 450 } });
  const nightAt = NIGHT_START * DAY_MS;
  const sells = [];
  for (let n = 0; n < 300 && sells.length < 20; n++) {
    game.advance(nightAt + 1 - game.state.day.elapsedMs);
    if (game.state.merchant) sells.push(...game.state.merchant.deals.filter((d) => d.kind === 'sell'));
    game.advance(DAY_MS - game.state.day.elapsedMs);
  }
  check(`cấp cây 450: món bán từ #${pityMinTier(450)} đến #17 (${sells.length} món)`, sells.length >= 5 &&
    sells.every((d) => d.tier >= pityMinTier(450) && d.tier <= MERCHANT.maxTier));
}

// ---------- đền thờ (Q24) ----------

loadWith({ money: shrineCost(0) + shrineCost(1) - 1 });
{
  const r = game.upgradeShrine();
  check('upgradeShrine: trừ đúng giá, lên cấp 1', r.ok && r.level === 1 && game.state.shrine.level === 1 && game.state.money === shrineCost(1) - 1);
  const before = snapshot();
  check('upgradeShrine thiếu xu → no-money, không đổi gì', game.upgradeShrine().error === 'no-money' && snapshot() === before);
}
loadWith({ shrine: { level: SHRINE.maxLevel }, money: 1e12 });
{
  const before = snapshot();
  check('đền thờ cấp 100 → shrine-max, không trừ xu', game.upgradeShrine().error === 'shrine-max' && snapshot() === before);
}
{
  // đền thờ cấp 100: đếm số ngày có thời tiết khi game chạy
  setSeed(17);
  loadWith({ shrine: { level: SHRINE.maxLevel }, tree: quietTree });
  let days = 0;
  let wet = 0;
  const off = game.on('dayChanged', ({ weather }) => { days++; if (weather) wet++; });
  for (let n = 0; n < 1500; n++) game.advance(DAY_MS);
  off();
  // 1.500 ngày, độ lệch chuẩn khoảng 1,3%
  check(`đền thờ cấp 100: khoảng 60% ngày có thời tiết (${(wet / days * 100).toFixed(1)}%)`, days === 1500 && Math.abs(wet / days - 0.6) < 0.05);
}
{
  store.clear();
  const old = { ...newState(), savedAt: Date.now() };
  delete old.shrine;
  store.set(SAVE_KEY, JSON.stringify(old));
  const r = game.load();
  check('save cũ không có shrine → nạp ra shrine.level 0', r.ok && game.state.shrine?.level === 0);
}
store.clear();
