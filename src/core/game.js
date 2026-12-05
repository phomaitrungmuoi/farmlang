// BẢN TẠM (A-01): đủ hàm và sự kiện theo hợp đồng trong FarmLangJob.md, dữ liệu giả.
// A thay dần bằng logic thật ở A-03..A-05. UI chỉ đọc game.state, không ghi.
import { MAX_PLOTS, START_PLOTS, CLOTHING_SLOTS, SPAWN_MS, BELT_MS, TICK_MS } from './config.js';
import { growMs } from './economy.js';

/** Thông báo tiếng Việt cho từng mã lỗi mà hàm hành động trả về trong `error`. */
export const ERROR_TEXT = {
  'no-money': 'Không đủ xu',
  'bag-full': 'Túi đồ đã đầy, hãy dọn bớt',
  'storage-full': 'Nhà kho đã đầy',
  'not-found': 'Không tìm thấy món này',
  'wrong-kind': 'Món này không dùng được ở đây',
  'seed-gone': 'Hạt đã rơi mất',
  'plot-locked': 'Ô đất chưa mở',
  'plot-busy': 'Ô đất đang có cây',
  'plot-empty': 'Ô đất đang trống',
  'not-ready': 'Cây chưa lớn xong',
  'nothing-ready': 'Chưa có cây nào cho nông sản',
  'farm-full': 'Trại đã đủ 7 cây',
  'cat-farm-full': 'Trại đã đủ 4 con mèo',
  'max-level': 'Cây đại thụ đã đạt cấp tối đa',
  'max-plots': 'Đã mở hết ô đất',
  'has-mutation': 'Cây đã có đột biến này',
  'need-confirm': 'Có hạt từ #8 trở lên, cần xác nhận',
  'cooldown': 'Mèo cần nghỉ một chút',
  'owned': 'Bạn đã có món này',
  'not-owned': 'Bạn chưa có món này',
  'not-implemented': 'Tính năng đang làm',
};

export function newState() {
  return {
    v: 1,
    savedAt: Date.now(),
    nextId: 1,
    money: 0,
    quizStreak: 0,
    tree: { level: 1, spawnMs: 0, pityMs: 0 },
    belt: [],
    plots: Array.from({ length: MAX_PLOTS }, (_, i) => ({ unlocked: i < START_PLOTS, crop: null })),
    bag: [],
    storage: { upgrades: 0, items: [] },
    farm: { plants: [], cats: [] },
    cats: [],
    compost: { progress: 0 },
    catCompostThreshold: 1,
    day: { index: 1, elapsedMs: 0, weather: null },
    clothing: { owned: [], equipped: Object.fromEntries(CLOTHING_SLOTS.map((s) => [s, null])) },
    vocab: null,
  };
}

// Dữ liệu giả để B và C dựng giao diện trước khi có logic thật.
function fakeState() {
  const s = newState();
  s.money = 1234;
  s.bag = [
    { id: 1, kind: 'seed', tier: 1, mutations: [], count: 5 },
    { id: 2, kind: 'seed', tier: 7, mutations: [], count: 1 },
    { id: 3, kind: 'plant', tier: 3, mutations: ['gold'], count: 2 },
    { id: 4, kind: 'produce', tier: 6, mutations: [], count: 12 },
    { id: 5, kind: 'fertilizer', tier: null, mutations: ['frost'], count: 1 },
  ];
  s.plots[0].crop = { tier: 2, grownMs: 20_000, growMs: growMs(2), weather: null, mutations: [] };
  s.plots[1].crop = { tier: 10, grownMs: growMs(10), growMs: growMs(10), weather: null, mutations: ['fire', 'frost'] };
  s.nextId = 100;
  return s;
}

let state = fakeState();
const handlers = new Map();
let timer = null;

/** @returns {() => void} hàm hủy đăng ký */
function on(event, handler) {
  if (!handlers.has(event)) handlers.set(event, new Set());
  handlers.get(event).add(handler);
  return () => handlers.get(event).delete(handler);
}

function emit(event, data = {}) {
  for (const h of handlers.get(event) ?? []) h(data);
}

const ok = (extra = {}) => ({ ok: true, ...extra });
const stub = () => ok();

function fakeTick() {
  for (const seed of state.belt) seed.ageMs += TICK_MS;
  for (const seed of state.belt.filter((x) => x.ageMs >= BELT_MS)) emit('seedExpired', { seed });
  state.belt = state.belt.filter((x) => x.ageMs < BELT_MS);
  state.tree.spawnMs += TICK_MS;
  if (state.tree.spawnMs >= SPAWN_MS) {
    state.tree.spawnMs = 0;
    const seed = { id: state.nextId++, tier: 1 + Math.floor(Math.random() * 8), ageMs: 0 };
    state.belt.push(seed);
    emit('seedSpawned', { seed });
  }
  for (const p of state.plots) if (p.crop && p.crop.grownMs < p.crop.growMs) p.crop.grownMs += TICK_MS;
}

function pickSeed(seedId) {
  const seed = state.belt.find((x) => x.id === seedId);
  if (!seed) return { ok: false, error: 'seed-gone' };
  state.belt = state.belt.filter((x) => x !== seed);
  state.bag.push({ id: state.nextId++, kind: 'seed', tier: seed.tier, mutations: [], count: 1 });
  emit('seedPicked', { seed, by: 'player', to: 'bag' });
  emit('inventoryChanged');
  return ok();
}

export const game = {
  get state() { return state; },
  on,
  start() { if (!timer) timer = setInterval(fakeTick, TICK_MS); },
  stop() { clearInterval(timer); timer = null; },
  load() { return ok({ offlineMs: 0 }); },
  save: stub,
  reset() { state = newState(); emit('inventoryChanged'); return ok(); },
  setVocabState(data) { state.vocab = data; return ok(); },
  pickSeed,
  plant: stub,
  harvestPlot: stub,
  sell: stub,
  moveToFarm: stub,
  harvestFarmAll: stub,
  upgradeTree: stub,
  buyPlot: stub,
  compost: stub,
  applyFertilizer: stub,
  buyCatBox: stub,
  placeCat: stub,
  interactCat: stub,
  sellCat: stub,
  buyClothing: stub,
  equip: stub,
  setCatCompostThreshold: stub,
  moveItem: stub,
  upgradeStorage: stub,
};
