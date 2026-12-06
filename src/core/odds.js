// Các bảng xác suất và lượt tung ngẫu nhiên. Hàm thuần, UI và test được import.
import {
  ODDS, TIER_COUNT, COMMON_TIERS, MAX_TREE_LEVEL, PITY_MIN_TIER,
  MUTATIONS, WEATHERS, WEATHER_CHANCE, SHRINE, CATS,
} from './config.js';
import { random, pickWeighted } from './rng.js';

/**
 * Tỉ lệ ra từng bậc hạt ở một cấp cây đại thụ (GDD: Nâng cấp cây đại thụ).
 * @param {number} level 1–500
 * @returns {number[]} 20 phần tử, [0] là bậc #1, tổng = 1
 */
export function tierOdds(level) {
  const lv = Math.min(MAX_TREE_LEVEL, Math.max(1, level));
  const x = ((lv - 1) / (MAX_TREE_LEVEL - 1)) ** 2;
  const rare = ODDS.rareBase + ODDS.rareGain * x;
  const r = ODDS.rBase + ODDS.rGain * x;
  const commonParts = 2 ** COMMON_TIERS - 1; // 31
  const odds = [];
  for (let i = 1; i <= COMMON_TIERS; i++) odds.push((1 - rare) * 2 ** (COMMON_TIERS - i) / commonParts);
  for (let i = COMMON_TIERS + 1; i < TIER_COUNT; i++) odds.push(rare * (1 - r) * r ** (i - COMMON_TIERS - 1));
  odds.push(rare * r ** (TIER_COUNT - COMMON_TIERS - 1)); // #20 gom phần đuôi
  return odds;
}

/**
 * Bảng của hạt bảo hiểm: chỉ các bậc ≥ #8, chuẩn hóa lại.
 * @param {number} level
 * @returns {number[]}
 */
/** Bậc thấp nhất của hạt bảo hiểm: #9 ở cấp 1–99, mỗi mốc 100 cấp cây +1 bậc, cấp 500 là #14 (Q24). */
export const pityMinTier = (level) => PITY_MIN_TIER + Math.floor(Math.min(MAX_TREE_LEVEL, level) / 100);

export function pityOdds(level) {
  const min = pityMinTier(level);
  const odds = tierOdds(level).map((p, i) => (i + 1 >= min ? p : 0));
  const sum = odds.reduce((a, b) => a + b, 0);
  return odds.map((p) => p / sum);
}

/** @returns {number} bậc 1–20 */
export function rollTier(level, pity = false, rnd = random) {
  return pickWeighted(pity ? pityOdds(level) : tierOdds(level), rnd) + 1;
}

/**
 * Tung riêng từng đột biến. Thời tiết lúc trồng thay tỉ lệ của đột biến tương ứng.
 * @param {string|null} weatherId
 * @returns {string[]} id đột biến theo thứ tự trong config
 */
export function rollMutations(weatherId, rnd = random) {
  const weather = WEATHERS.find((w) => w.id === weatherId);
  return MUTATIONS
    .filter((m) => rnd() < (weather && weather.mutation === m.id ? weather.rate : m.rate))
    .map((m) => m.id);
}

/** @returns {string|null} id thời tiết của ngày mới, null nếu không có */
/** Tỉ lệ một ngày có thời tiết theo cấp đền thờ (Q24). */
export const weatherChance = (shrineLevel = 0) =>
  WEATHER_CHANCE + (SHRINE.maxWeatherChance - WEATHER_CHANCE) * Math.min(SHRINE.maxLevel, shrineLevel) / SHRINE.maxLevel;

export function rollWeather(rnd = random, shrineLevel = 0) {
  if (rnd() >= weatherChance(shrineLevel)) return null;
  return WEATHERS[pickWeighted(WEATHERS.map((w) => w.share), rnd)].id;
}

/** Tỉ lệ đột biến trong gói phân bón: tỉ lệ gốc chuẩn hóa. @returns {{id: string, p: number}[]} */
export function fertilizerOdds() {
  const sum = MUTATIONS.reduce((a, m) => a + m.rate, 0);
  return MUTATIONS.map((m) => ({ id: m.id, p: m.rate / sum }));
}

/** @returns {string} id đột biến của gói phân bón mới */
export function rollFertilizer(rnd = random) {
  return MUTATIONS[pickWeighted(MUTATIONS.map((m) => m.rate), rnd)].id;
}

/** @returns {string} id loại mèo trong hộp */
export function rollCat(rnd = random) {
  return CATS[pickWeighted(CATS.map((c) => c.chance), rnd)].id;
}
