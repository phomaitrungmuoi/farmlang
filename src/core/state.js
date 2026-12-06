// State khởi tạo và đọc/ghi bản lưu localStorage.
import { MAX_PLOTS, START_PLOTS, CLOTHING_SLOTS, SAVE_KEY } from './config.js';
import { rollWeather } from './odds.js';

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
    day: { index: 1, elapsedMs: 0, weather: rollWeather() },
    clothing: { owned: [], equipped: Object.fromEntries(CLOTHING_SLOTS.map((s) => [s, null])) },
    vocab: null,
    shrine: { level: 0 }, // đền thờ (Q24)
    merchant: null, // { deals: [{ id, kind: 'trade'|'sell', tier, count?, price?, done }] } khi thương nhân đang ở (Q20)
  };
}

/**
 * Đọc bản lưu. Bản hỏng hoặc khác phiên bản được sao sang key dự phòng rồi bỏ qua, không mất dữ liệu.
 * @returns {object|null}
 */
export function readSave(storage = globalThis.localStorage) {
  const raw = storage?.getItem(SAVE_KEY);
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    if (data && data.v === 1 && Number.isFinite(data.savedAt)) return { ...newState(), ...data };
  } catch {
    // rơi xuống phần sao lưu bên dưới
  }
  storage.setItem(`${SAVE_KEY}-backup-${Date.now()}`, raw);
  return null;
}

/** @returns {boolean} false nếu không ghi được (hết chỗ, chế độ riêng tư) */
export function writeSave(state, storage = globalThis.localStorage) {
  try {
    storage.setItem(SAVE_KEY, JSON.stringify({ ...state, savedAt: Date.now() }));
    return true;
  } catch {
    return false;
  }
}
