// Lõi game: state, vòng lặp, sự kiện và các hàm hành động. Hợp đồng: mục "Hợp đồng module" trong FarmLangJob.md.
// UI chỉ đọc game.state, không ghi.
import {
  AUTOSAVE_MS, OFFLINE_CAP_MS, TICK_MS, LIVE_GAP_MS, DAY_MS, NIGHT_START, MERCHANT, MAX_TREE_LEVEL,
  SPAWN_MS, BELT_MS, BELT_MAX, PITY_MS, RARE_NOTICE, COMPOST, FARM, SHRINE,
  CATS, CAT_BOX_PRICE, CAT_SELL_PRICE, CAT_INTERACTIONS, CAT_AFFECTION, BAG_SLOTS,
  CLOTHING_SLOTS, CLOTHING_PRICES,
} from './config.js';
import { rollTier, rollMutations, rollWeather, rollFertilizer, rollCat, tierOdds, pityOdds } from './odds.js';
import { random, pickWeighted } from './rng.js';
import { growMs, shrineCost, plantBasePrice, plantPrice, producePrice, upgradeCost, plotCost, storageUpgradeCost, quizReward } from './economy.js';
import { normMutations, storageCapacity, capacityOf, room, addTo, findStack, take } from './inventory.js';
import { newState, readSave, writeSave } from './state.js';

/** Thông báo tiếng Việt cho từng mã lỗi mà hàm hành động trả về trong `error`. */
export const ERROR_TEXT = {
  'no-money': 'Không đủ xu',
  'bag-full': 'Túi đồ đã đầy, hãy dọn bớt',
  'storage-full': 'Nhà kho đã đầy',
  'not-found': 'Không tìm thấy món này',
  'wrong-kind': 'Món này không dùng được ở đây',
  'bad-count': 'Số lượng không hợp lệ',
  'seed-gone': 'Hạt đã rơi mất',
  'plot-locked': 'Ô đất chưa mở',
  'plot-busy': 'Ô đất đang có cây',
  'plot-empty': 'Ô đất đang trống',
  'not-ready': 'Cây chưa lớn xong',
  'nothing-ready': 'Chưa có cây nào cho nông sản',
  'farm-full': `Vườn đã đủ ${FARM.maxPlants} cây`,
  'spot-busy': 'Chỗ này đã có cây',
  'bad-spot': 'Chỗ này không trồng được',
  'cat-farm-full': 'Trại đã đủ 4 con mèo',
  'max-level': 'Cây đại thụ đã đạt cấp tối đa',
  'shrine-max': 'Đền thờ đã đạt cấp tối đa',
  'max-plots': 'Đã mở hết ô đất',
  'has-mutation': 'Cây đã có đột biến này',
  'need-confirm': 'Có hạt từ #8 trở lên, cần xác nhận',
  'cooldown': 'Mèo cần nghỉ một chút',
  'owned': 'Bạn đã có món này',
  'not-owned': 'Bạn chưa có món này',
  'no-merchant': 'Thương nhân đã đi rồi',
  'deal-done': 'Món này đã đổi xong',
  'not-enough': 'Không đủ hạt để đổi',
  'save-failed': 'Không lưu được game trên trình duyệt này',
};

let state = newState();
let catsFull = false; // đã báo túi và kho đầy cho mèo chưa (không lưu)
const handlers = new Map();
let loopTimer = null;
let saveTimer = null;
let lastTick = 0;
let pageListeners = false;

const ok = (extra = {}) => ({ ok: true, ...extra });
const fail = (error) => ({ ok: false, error });
const validCount = (n) => Number.isInteger(n) && n > 0;

function on(event, handler) {
  if (!handlers.has(event)) handlers.set(event, new Set());
  handlers.get(event).add(handler);
  return () => handlers.get(event).delete(handler);
}

function emit(event, data = {}) {
  for (const h of handlers.get(event) ?? []) h(data);
}

// ---------- tiền, túi đồ, thùng phân ----------

function addMoney(delta) {
  state.money += delta;
  emit('moneyChanged', { money: state.money, delta });
}

// firstTry undefined = hành động không cần câu hỏi
function reward(firstTry) {
  if (firstTry === undefined) return;
  if (!firstTry) {
    state.quizStreak = 0;
    return;
  }
  state.quizStreak += 1;
  addMoney(quizReward(state.quizStreak));
}

const bagAdd = (kind, tier, ms, n) => addTo(state, state.bag, BAG_SLOTS, kind, tier, ms, n);
const storageAdd = (kind, tier, ms, n) => addTo(state, state.storage.items, storageCapacity(state), kind, tier, ms, n);
/** Vào túi, tràn sang kho; trả về số món không chứa được. */
const stash = (kind, tier, ms, n) => storageAdd(kind, tier, ms, bagAdd(kind, tier, ms, n));
const roomAnywhere = (kind, tier, ms) =>
  room(state.bag, BAG_SLOTS, kind, tier, ms) + room(state.storage.items, storageCapacity(state), kind, tier, ms);

/** @returns {number} số gói phân bón vừa ra */
function addCompost(value) {
  let made = 0;
  state.compost.progress += value;
  while (state.compost.progress >= COMPOST.seedsPerBag) {
    state.compost.progress -= COMPOST.seedsPerBag;
    const ms = [rollFertilizer()];
    // shortcut: túi và kho đều đầy thì gói vẫn vào túi, vượt sức chứa; xử lý kỹ hơn nếu playtest gặp
    if (stash('fertilizer', null, ms, 1) > 0) state.bag.push({ id: state.nextId++, kind: 'fertilizer', tier: null, mutations: ms, count: 1 });
    made += 1;
    emit('fertilizerMade', { item: { kind: 'fertilizer', tier: null, mutations: ms } });
  }
  return made;
}

/** Hạt người chơi hoặc mèo nhặt: túi, đầy thì kho, cả hai đầy thì thùng ủ (mèo không nhặt khi hết chỗ). @returns {'bag'|'storage'|'compost'} */
function storeSeed(tier) {
  if (bagAdd('seed', tier, [], 1) === 0) return 'bag';
  if (storageAdd('seed', tier, [], 1) === 0) return 'storage';
  addCompost(1);
  return 'compost';
}

// ---------- vòng lặp ----------

function noticeLevel(tier) {
  if (tier >= RARE_NOTICE.fullscreen) return 'fullscreen';
  if (tier >= RARE_NOTICE.toast) return 'toast';
  if (tier >= RARE_NOTICE.glow) return 'glow';
  return null;
}

function spawnSeed() {
  const { tree } = state;
  const pity = tree.pityMs >= PITY_MS;
  const tier = rollTier(tree.level, pity);
  if (pity) tree.pityMs = 0; // hạt hiếm cây tự thả không đặt lại đồng hồ: đủ 12 phút là có hạt bảo hiểm (Q24)
  if (state.belt.length >= BELT_MAX) emit('seedExpired', { seed: state.belt.shift() });
  const seed = { id: state.nextId++, tier, ageMs: 0 };
  state.belt.push(seed);
  emit('seedSpawned', { seed });
  const level = noticeLevel(tier);
  if (level) emit('rareSeed', { seed, tier, level });
}

function advanceTree(dt) {
  const { tree } = state;
  tree.pityMs += dt;
  tree.spawnMs += dt;
  while (tree.spawnMs >= SPAWN_MS) {
    tree.spawnMs -= SPAWN_MS;
    spawnSeed();
  }
}

function advanceBelt(dt) {
  for (const seed of state.belt) seed.ageMs += dt;
  while (state.belt.length && state.belt[0].ageMs >= BELT_MS) emit('seedExpired', { seed: state.belt.shift() });
}

function advanceDay(dt) {
  const { day } = state;
  const nightAt = NIGHT_START * DAY_MS;
  let left = dt;
  for (;;) {
    const before = day.elapsedMs;
    const step = Math.min(left, DAY_MS - before);
    day.elapsedMs += step;
    left -= step;
    if (before < nightAt && day.elapsedMs >= nightAt) merchantVisit();
    if (day.elapsedMs < DAY_MS) return;
    day.elapsedMs = 0;
    day.index += 1;
    merchantLeave();
    const prev = day.weather;
    day.weather = rollWeather(random, state.shrine.level);
    emit('dayChanged', { day: day.index, weather: day.weather });
    if (day.weather !== prev) emit('weatherChanged', { weather: day.weather });
  }
}

// ---------- thương nhân ban đêm (Q20) ----------

const upTo = (odds, maxTier) => odds.map((p, i) => (i + 1 <= maxTier ? p : 0));

// Món đổi lấy bậc theo bảng của cấp hiện tại (hạt người chơi hay có); món bán lấy theo bảng bảo hiểm (pityMinTier của cấp cây) để là hạt hiếm.
function newDeal() {
  const id = state.nextId++;
  const level = state.tree.level;
  if (random() < 0.5) {
    const tier = pickWeighted(upTo(tierOdds(level), MERCHANT.maxTier - 1)) + 1;
    const count = MERCHANT.tradeMin + Math.floor(random() * (MERCHANT.tradeMax - MERCHANT.tradeMin + 1));
    return { id, kind: 'trade', tier, count, done: false };
  }
  const tier = pickWeighted(upTo(pityOdds(level), MERCHANT.maxTier)) + 1;
  return { id, kind: 'sell', tier, price: MERCHANT.priceMult * plantBasePrice(tier), done: false };
}

function merchantVisit() {
  if (random() >= MERCHANT.chance) return;
  state.merchant = { deals: Array.from({ length: MERCHANT.deals }, newDeal) };
  emit('merchantArrived', { merchant: state.merchant });
}

function merchantLeave() {
  if (!state.merchant) return;
  state.merchant = null;
  emit('merchantLeft');
}

// Những thứ chạy theo giờ thực, kể cả khi tắt game: ô đất, trại, thời gian chờ của mèo.
function advanceRealTime(dt) {
  state.plots.forEach((plot, i) => {
    const crop = plot.crop;
    if (!crop || crop.grownMs >= crop.growMs) return;
    crop.grownMs = Math.min(crop.growMs, crop.grownMs + dt);
    if (crop.grownMs < crop.growMs) return;
    crop.mutations = normMutations([...crop.mutations, ...rollMutations(crop.weather)]);
    emit('plotReady', { plot: i });
  });
  for (const p of state.farm.plants) {
    if (p.cycleMs >= FARM.cycleMs) continue;
    p.cycleMs = Math.min(FARM.cycleMs, p.cycleMs + dt);
    if (p.cycleMs >= FARM.cycleMs) emit('farmReady', { plantId: p.id });
  }
  for (const cat of state.cats) {
    for (const k of CAT_INTERACTIONS) cat.cooldowns[k] = Math.max(0, cat.cooldowns[k] - dt);
  }
}

function advanceCats(dt) {
  for (const catId of state.farm.cats) {
    const cat = state.cats.find((c) => c.id === catId);
    const info = CATS.find((t) => t.id === cat.type);
    const speedup = cat.affection >= CAT_AFFECTION.max ? CAT_AFFECTION.maxedSpeedup : 0;
    const interval = info.pickMs * (1 - speedup);
    cat.pickMs = Math.min(interval, cat.pickMs + dt);
    if (cat.pickMs < interval) continue;
    // hạt bậc cao nhất được phép nhặt và còn chỗ cất; cùng bậc thì lấy hạt sắp rơi
    const allowed = state.belt.filter((s) => s.tier <= info.maxTier);
    const seed = allowed
      .filter((s) => roomAnywhere('seed', s.tier, []) >= 1)
      .reduce((best, s) => (!best || s.tier > best.tier || (s.tier === best.tier && s.ageMs > best.ageMs) ? s : best), null);
    if (!seed) {
      // túi và kho đều hết chỗ: mèo ngừng nhặt, báo một lần cho tới khi nhặt lại được (người dùng, Q22)
      if (allowed.length && !catsFull) { catsFull = true; emit('catsFull'); }
      continue; // chờ, nhặt ngay khi có hạt hợp lệ
    }
    catsFull = false;
    cat.pickMs = 0;
    state.belt.splice(state.belt.indexOf(seed), 1);
    const to = storeSeed(seed.tier); // 'bag' hoặc 'storage', vì đã lọc hạt còn chỗ
    emit('seedPicked', { seed, by: cat.id, to });
    emit('inventoryChanged');
  }
}

/** Chạy game thêm `ms`. offline: chỉ phần chạy theo giờ thực (tối đa 12 giờ). Cũng dùng trong test. */
function advance(ms, offline = false) {
  if (offline) {
    advanceRealTime(Math.min(ms, OFFLINE_CAP_MS));
    return;
  }
  advanceRealTime(ms);
  advanceDay(ms);
  advanceBelt(ms);
  advanceTree(ms);
  advanceCats(ms);
}

function tick() {
  const now = Date.now();
  const dt = now - lastTick;
  lastTick = now;
  if (dt <= 0) return; // giờ máy bị lùi: bỏ qua
  advance(dt, dt > LIVE_GAP_MS); // tab ẩn hoặc máy ngủ = offline (Câu hỏi mở Q7)
}

// ---------- vòng đời ----------

function save() {
  return writeSave(state) ? ok() : fail('save-failed');
}

function load() {
  const saved = readSave();
  if (!saved) {
    state = newState();
    catsFull = false;
    return ok({ offlineMs: 0 });
  }
  state = saved;
  catsFull = false;
  delete state.catCompostThreshold; // mèo không còn bỏ hạt vào thùng ủ (Q22)
  // save cũ chưa ghi chỗ của cây trong vườn → xếp vào chỗ trống theo thứ tự
  for (const p of state.farm.plants) if (!Number.isInteger(p.spot)) p.spot = freeSpot();
  for (const p of state.farm.plants) delete p.harvestsLeft; // cây trong vườn giờ thu vô hạn (Q18)
  // giờ máy bị lùi so với lần lưu → offline = 0
  const offlineMs = Math.min(OFFLINE_CAP_MS, Math.max(0, Date.now() - saved.savedAt));
  advance(offlineMs, true);
  return ok({ offlineMs });
}

function start() {
  if (loopTimer) return;
  lastTick = Date.now();
  loopTimer = setInterval(tick, TICK_MS);
  saveTimer = setInterval(save, AUTOSAVE_MS);
  if (pageListeners || typeof document === 'undefined') return;
  pageListeners = true;
  window.addEventListener('pagehide', save);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) save();
  });
}

function stop() {
  clearInterval(loopTimer);
  clearInterval(saveTimer);
  loopTimer = null;
  saveTimer = null;
}

function reset() {
  state = newState();
  catsFull = false;
  save();
  emit('moneyChanged', { money: state.money, delta: 0 });
  emit('inventoryChanged');
  return ok();
}

// ---------- hành động: băng chuyền, ô đất, bán ----------

function pickSeed(seedId) {
  const seed = state.belt.find((s) => s.id === seedId);
  if (!seed) return fail('seed-gone');
  state.belt.splice(state.belt.indexOf(seed), 1);
  const to = storeSeed(seed.tier);
  emit('seedPicked', { seed, by: 'player', to });
  emit('inventoryChanged');
  return ok({ to });
}

function plant(plotIndex, stackId, opts = {}) {
  const plot = state.plots[plotIndex];
  if (!plot) return fail('not-found');
  if (!plot.unlocked) return fail('plot-locked');
  if (plot.crop) return fail('plot-busy');
  const found = findStack(state, stackId);
  if (!found) return fail('not-found');
  if (found.item.kind !== 'seed') return fail('wrong-kind');
  if (opts.check) return ok();
  const { tier } = found.item;
  take(found, 1);
  plot.crop = { tier, grownMs: 0, growMs: growMs(tier), weather: state.day.weather, mutations: [] };
  reward(opts.firstTry);
  emit('inventoryChanged');
  return ok();
}

function harvestPlot(plotIndex, opts = {}) {
  const crop = state.plots[plotIndex]?.crop;
  if (!crop) return fail('plot-empty');
  if (crop.grownMs < crop.growMs) return fail('not-ready');
  if (room(state.bag, BAG_SLOTS, 'plant', crop.tier, crop.mutations) < 1) return fail('bag-full');
  if (opts.check) return ok();
  bagAdd('plant', crop.tier, crop.mutations, 1);
  state.plots[plotIndex].crop = null;
  reward(opts.firstTry);
  emit('inventoryChanged');
  return ok({ item: { kind: 'plant', tier: crop.tier, mutations: crop.mutations } });
}

function sell(stackId, count = 1) {
  const found = findStack(state, stackId);
  if (!found) return fail('not-found');
  const { item } = found;
  if (item.kind !== 'plant' && item.kind !== 'produce') return fail('wrong-kind');
  if (!validCount(count)) return fail('bad-count');
  const n = Math.min(count, item.count);
  const price = item.kind === 'plant' ? plantPrice(item.tier, item.mutations) : producePrice(item.tier, item.mutations);
  take(found, n);
  addMoney(price * n);
  emit('inventoryChanged');
  return ok({ earned: price * n });
}

// ---------- hành động: trại, nâng cấp, thùng phân ----------

/** Chỗ trống đầu tiên trong vườn (0..FARM.maxPlants-1), -1 nếu hết chỗ. */
function freeSpot() {
  const used = new Set(state.farm.plants.map((p) => p.spot));
  for (let i = 0; i < FARM.maxPlants; i++) if (!used.has(i)) return i;
  return -1;
}

/** @param {{ spot?: number }} opts chỗ trong vườn; bỏ trống thì lấy chỗ trống đầu tiên */
function moveToFarm(stackId, opts = {}) {
  const found = findStack(state, stackId);
  if (!found) return fail('not-found');
  if (found.item.kind !== 'plant') return fail('wrong-kind');
  if (state.farm.plants.length >= FARM.maxPlants) return fail('farm-full');
  const spot = opts.spot ?? freeSpot();
  if (!Number.isInteger(spot) || spot < 0 || spot >= FARM.maxPlants) return fail('bad-spot');
  if (state.farm.plants.some((p) => p.spot === spot)) return fail('spot-busy');
  const { tier, mutations } = found.item;
  take(found, 1);
  state.farm.plants.push({ id: state.nextId++, spot, tier, mutations: [...mutations], cycleMs: 0 });
  emit('inventoryChanged');
  return ok();
}

/** Nhổ cây trong vườn về túi (túi đầy thì vào kho), giữ nguyên bậc và đột biến; chỗ đó trống lại. */
function uprootFarm(farmPlantId) {
  const p = state.farm.plants.find((x) => x.id === farmPlantId);
  if (!p) return fail('not-found');
  if (roomAnywhere('plant', p.tier, p.mutations) < 1) return fail('bag-full');
  stash('plant', p.tier, p.mutations, 1);
  state.farm.plants = state.farm.plants.filter((x) => x !== p);
  emit('inventoryChanged');
  return ok({ item: { kind: 'plant', tier: p.tier, mutations: [...p.mutations] } });
}

const farmYield = (p) => (p.mutations.includes('giant') ? FARM.giantYield : FARM.yield);

function harvestFarmAll(opts = {}) {
  const ready = state.farm.plants.filter((p) => p.cycleMs >= FARM.cycleMs);
  if (!ready.length) return fail('nothing-ready');
  if (!ready.some((p) => roomAnywhere('produce', p.tier, p.mutations) >= farmYield(p))) return fail('bag-full');
  if (opts.check) return ok();
  const items = [];
  for (const p of ready) {
    const n = farmYield(p);
    if (roomAnywhere('produce', p.tier, p.mutations) < n) continue; // giữ nguyên trạng thái đầy (Q5)
    stash('produce', p.tier, p.mutations, n);
    items.push({ kind: 'produce', tier: p.tier, mutations: p.mutations, count: n });
    p.cycleMs = 0;
  }
  reward(opts.firstTry);
  emit('inventoryChanged');
  return ok({ items });
}

function upgradeTree() {
  const { tree } = state;
  if (tree.level >= MAX_TREE_LEVEL) return fail('max-level');
  const cost = upgradeCost(tree.level);
  if (state.money < cost) return fail('no-money');
  addMoney(-cost);
  tree.level += 1;
  return ok({ level: tree.level });
}

/** Nâng đền thờ 1 cấp: ngày có thời tiết nhiều hơn từ ngày mai (Q24). */
function upgradeShrine() {
  const { shrine } = state;
  if (shrine.level >= SHRINE.maxLevel) return fail('shrine-max');
  const cost = shrineCost(shrine.level);
  if (state.money < cost) return fail('no-money');
  addMoney(-cost);
  shrine.level += 1;
  return ok({ level: shrine.level });
}

function buyPlot() {
  const i = state.plots.findIndex((p) => !p.unlocked);
  if (i < 0) return fail('max-plots');
  const cost = plotCost(i + 1);
  if (state.money < cost) return fail('no-money');
  addMoney(-cost);
  state.plots[i].unlocked = true;
  return ok({ plot: i });
}

function compost(stackId, count = 1, { confirmed = false } = {}) {
  const found = findStack(state, stackId);
  if (!found) return fail('not-found');
  const { item } = found;
  if (item.kind !== 'seed' && item.kind !== 'withered') return fail('wrong-kind');
  if (!validCount(count)) return fail('bad-count');
  if (item.kind === 'seed' && item.tier >= COMPOST.confirmMinTier && !confirmed) return fail('need-confirm');
  const n = Math.min(count, item.count);
  const value = item.kind === 'withered' ? COMPOST.witheredValue : 1;
  take(found, n);
  const made = addCompost(n * value);
  emit('inventoryChanged');
  return ok({ made });
}

function fertilizeStack(stackId, mutation) {
  const target = findStack(state, stackId);
  if (!target) return fail('not-found');
  const { list, item } = target;
  if (item.kind !== 'plant') return fail('wrong-kind');
  if (item.mutations.includes(mutation)) return fail('has-mutation');
  const ms = normMutations([...item.mutations, mutation]);
  // tách 1 cây khỏi chồng; nếu chồng chỉ có 1 cây thì ô của nó được giải phóng trước
  if (item.count > 1 && room(list, capacityOf(state, list), 'plant', item.tier, ms) < 1) {
    return fail(list === state.bag ? 'bag-full' : 'storage-full');
  }
  take(target, 1);
  addTo(state, list, capacityOf(state, list), 'plant', item.tier, ms, 1);
  return ok();
}

function applyFertilizer(fertStackId, target = {}) {
  const fert = findStack(state, fertStackId);
  if (!fert) return fail('not-found');
  if (fert.item.kind !== 'fertilizer') return fail('wrong-kind');
  const m = fert.item.mutations[0];
  let living = null; // cây trong ô đất hoặc trong trại
  if (target.plot !== undefined) {
    living = state.plots[target.plot]?.crop;
    if (!living) return fail('plot-empty');
  } else if (target.farmPlantId !== undefined) {
    living = state.farm.plants.find((p) => p.id === target.farmPlantId);
    if (!living) return fail('not-found');
  }
  if (living) {
    if (living.mutations.includes(m)) return fail('has-mutation');
    living.mutations = normMutations([...living.mutations, m]);
  } else {
    const res = fertilizeStack(target.stackId, m);
    if (!res.ok) return res;
  }
  take(findStack(state, fertStackId), 1); // tìm lại: thêm/bớt ở trên có thể đã đổi vị trí
  emit('inventoryChanged');
  return ok();
}

// ---------- hành động: thương nhân ----------

const seedStacks = (tier) => [state.bag, state.storage.items]
  .flatMap((list) => list.filter((it) => it.kind === 'seed' && it.tier === tier).map((item) => ({ list, item })));

/** Làm một món của thương nhân: món đổi lấy `count` hạt bậc `tier` (túi trước, kho sau), món bán trừ xu. Không hỏi từ vựng. */
function merchantDeal(dealId) {
  if (!state.merchant) return fail('no-merchant');
  const deal = state.merchant.deals.find((d) => d.id === dealId);
  if (!deal) return fail('not-found');
  if (deal.done) return fail('deal-done');
  const tier = deal.kind === 'trade' ? deal.tier + 1 : deal.tier;
  if (deal.kind === 'trade' && seedStacks(deal.tier).reduce((a, s) => a + s.item.count, 0) < deal.count) return fail('not-enough');
  if (deal.kind === 'sell' && state.money < deal.price) return fail('no-money');
  // shortcut: không tính ô sẽ trống sau khi đưa hạt đổi; chỉ vướng khi túi và kho cùng chật, gặp thì tính lại
  if (roomAnywhere('seed', tier, []) < 1) return fail('bag-full');
  if (deal.kind === 'trade') {
    let left = deal.count;
    for (const s of seedStacks(deal.tier)) {
      const n = Math.min(left, s.item.count);
      take(s, n);
      left -= n;
      if (!left) break;
    }
  } else {
    addMoney(-deal.price);
  }
  stash('seed', tier, [], 1);
  deal.done = true;
  emit('inventoryChanged');
  return ok({ item: { kind: 'seed', tier, mutations: [] } });
}

// ---------- hành động: mèo ----------

const findCat = (id) => state.cats.find((c) => c.id === id);
const storageFree = () => storageCapacity(state) - state.storage.items.length;

function buyCatBox() {
  if (state.money < CAT_BOX_PRICE) return fail('no-money');
  const toFarm = state.farm.cats.length < FARM.maxCats;
  if (!toFarm && storageFree() < 1) return fail('storage-full');
  addMoney(-CAT_BOX_PRICE);
  const cat = { id: state.nextId++, type: rollCat(), affection: 0, cooldowns: { pet: 0, hug: 0, brush: 0 }, pickMs: 0 };
  state.cats.push(cat);
  if (toFarm) state.farm.cats.push(cat.id);
  emit('inventoryChanged');
  return ok({ cat });
}

function placeCat(catId, inFarm) {
  if (!findCat(catId)) return fail('not-found');
  const here = state.farm.cats.includes(catId);
  if (inFarm && !here) {
    if (state.farm.cats.length >= FARM.maxCats) return fail('cat-farm-full');
    state.farm.cats.push(catId);
  } else if (!inFarm && here) {
    if (storageFree() < 1) return fail('storage-full');
    state.farm.cats = state.farm.cats.filter((id) => id !== catId);
  }
  emit('inventoryChanged');
  return ok();
}

function interactCat(catId, kind) {
  const cat = findCat(catId);
  if (!cat) return fail('not-found');
  if (!CAT_INTERACTIONS.includes(kind)) return fail('wrong-kind');
  if (cat.cooldowns[kind] > 0) return fail('cooldown');
  cat.affection = Math.min(CAT_AFFECTION.max, cat.affection + CAT_AFFECTION.perInteract);
  cat.cooldowns[kind] = CAT_AFFECTION.cooldownMs;
  return ok({ affection: cat.affection });
}

function sellCat(catId) {
  if (!findCat(catId)) return fail('not-found');
  state.cats = state.cats.filter((c) => c.id !== catId);
  state.farm.cats = state.farm.cats.filter((id) => id !== catId);
  addMoney(CAT_SELL_PRICE);
  emit('inventoryChanged');
  return ok();
}

// ---------- hành động: trang phục, nhà kho ----------

function buyClothing(itemId) {
  const [slot, row] = String(itemId).split('-');
  const price = CLOTHING_PRICES[Number(row) - 1];
  if (!CLOTHING_SLOTS.includes(slot) || !price || itemId !== `${slot}-${Number(row)}`) return fail('not-found');
  if (state.clothing.owned.includes(itemId)) return fail('owned');
  if (state.money < price) return fail('no-money');
  addMoney(-price);
  state.clothing.owned.push(itemId);
  return ok();
}

function equip(slot, itemId) {
  if (!CLOTHING_SLOTS.includes(slot)) return fail('not-found');
  if (itemId !== null && (!state.clothing.owned.includes(itemId) || !itemId.startsWith(`${slot}-`))) return fail('not-owned');
  state.clothing.equipped[slot] = itemId;
  return ok();
}

function moveItem(stackId, to, count) {
  const found = findStack(state, stackId);
  if (!found) return fail('not-found');
  const dest = to === 'bag' ? state.bag : to === 'storage' ? state.storage.items : null;
  if (!dest) return fail('wrong-kind');
  if (found.list === dest) return ok({ moved: 0 });
  const { item } = found;
  const n = count === undefined ? item.count : count;
  if (!validCount(n)) return fail('bad-count');
  const left = addTo(state, dest, capacityOf(state, dest), item.kind, item.tier, item.mutations, Math.min(n, item.count));
  const moved = Math.min(n, item.count) - left;
  if (moved === 0) return fail(to === 'bag' ? 'bag-full' : 'storage-full');
  take(found, moved);
  emit('inventoryChanged');
  return ok({ moved });
}

function upgradeStorage() {
  const cost = storageUpgradeCost(state.storage.upgrades);
  if (state.money < cost) return fail('no-money');
  addMoney(-cost);
  state.storage.upgrades += 1;
  emit('inventoryChanged');
  return ok();
}

function setVocabState(data) {
  state.vocab = data;
  return ok();
}

export const game = {
  get state() { return state; },
  on, load, save, start, stop, reset, advance, setVocabState,
  pickSeed, plant, harvestPlot, sell,
  moveToFarm, harvestFarmAll, uprootFarm, upgradeTree, upgradeShrine, buyPlot, compost, applyFertilizer,
  buyCatBox, placeCat, interactCat, sellCat,
  buyClothing, equip, moveItem, upgradeStorage, merchantDeal,
};
