// Công thức giá và thời gian. Hàm thuần, UI và test được import.
import {
  UPGRADE, SHRINE, PLOT_COST, START_PLOTS, GROW, PLANT_PRICE, PRODUCE,
  MUTATIONS, FROSTFIRE_BONUS, STORAGE, QUIZ,
} from './config.js';

/** Giá lên từ cấp `level` sang `level + 1`. */
export const upgradeCost = (level) => Math.round(UPGRADE.base * UPGRADE.growth ** level);

/** Giá nâng đền thờ từ cấp `level` lên `level + 1` (Q24). */
export const shrineCost = (level) => Math.round(SHRINE.upgradeBase * SHRINE.growth ** level);

/** Giá mở ô đất thứ n (n từ 5 đến 12). */
export const plotCost = (n) => Math.round(PLOT_COST.base * PLOT_COST.growth ** (n - START_PLOTS - 1));

/** Thời gian lớn (ms) của cây bậc `tier`. */
export const growMs = (tier) => GROW.baseMs + tier * GROW.perTierMs;

const rawPlantPrice = (tier) => PLANT_PRICE.base * PLANT_PRICE.growth ** (tier - 1);

/** Giá gốc cây bậc `tier`, chưa tính đột biến. */
export const plantBasePrice = (tier) => Math.round(rawPlantPrice(tier));

/** Giá gốc một nông sản của cây bậc `tier`, chưa tính đột biến. */
export const produceBasePrice = (tier) => Math.max(PRODUCE.min, Math.round(rawPlantPrice(tier) * PRODUCE.ratio));

/** @param {string[]} mutations */
export const hasFrostFire = (mutations) => mutations.includes('frost') && mutations.includes('fire');

/** Hệ số giá = 1 + tổng phần cộng (cộng dồn, không nhân). @param {string[]} mutations */
export function priceMultiplier(mutations) {
  const bonus = MUTATIONS.filter((m) => mutations.includes(m.id)).reduce((a, m) => a + m.bonus, 0);
  return 1 + bonus + (hasFrostFire(mutations) ? FROSTFIRE_BONUS : 0);
}

/** Giá bán một cây. */
export const plantPrice = (tier, mutations = []) => Math.round(plantBasePrice(tier) * priceMultiplier(mutations));

/** Giá bán một nông sản. */
export const producePrice = (tier, mutations = []) => Math.round(produceBasePrice(tier) * priceMultiplier(mutations));

/** Giá nâng nhà kho lần thứ k + 1 (k = số lần đã nâng). */
export const storageUpgradeCost = (k) => STORAGE.upgradeBase * 2 ** k;

/** Xu thưởng khi trả lời đúng ngay lần đầu; `streak` đã tính cả câu này. */
export const quizReward = (streak) => Math.min(QUIZ.maxReward, QUIZ.baseReward + streak);
