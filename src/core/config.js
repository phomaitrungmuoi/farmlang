// Mọi hằng số cân bằng của game. Nguồn: docs/GDD.md.
// Chỉ có số và id ở đây. Tên hiển thị nằm trong src/data/ (của C), khớp theo id.

export const SAVE_KEY = 'farmlang-save-v1';
export const AUTOSAVE_MS = 30_000;
export const OFFLINE_CAP_MS = 12 * 3600_000;
export const TICK_MS = 100;
// Khoảng lặng lớn hơn mức này (tab ẩn, máy ngủ) được tính như thời gian offline.
export const LIVE_GAP_MS = 2_000;

// Ngày game
export const DAY_MS = 15 * 60_000;
export const NIGHT_START = 0.75; // GDD không nói: 25% cuối mỗi ngày là đêm (Câu hỏi mở Q1)
// Thương nhân ban đêm (người dùng, Q20): khoảng 1/6 số đêm, ở tới sáng, mang 3 món.
// Món đổi: count (3–5) hạt bậc n lấy 1 hạt bậc n+1. Món bán: hạt bậc n giá priceMult × giá cây. Hạt nhận được tối đa maxTier.
export const MERCHANT = { chance: 1 / 6, deals: 3, tradeMin: 3, tradeMax: 5, maxTier: 17, priceMult: 3 };

// Hạt giống
export const TIER_COUNT = 20;
export const COMMON_TIERS = 5; // #1–5 nhóm Thường, #6–20 nhóm Quý
export const MAX_TREE_LEVEL = 500;
// P_Quý(L) = rareBase + rareGain·L²,  r(L) = rBase + rGain·L²,  L = (cấp − 1) / 499
export const ODDS = { rareBase: 0.03125, rareGain: 0.95875, rBase: 0.5, rGain: 0.111 };

// Cây đại thụ và băng chuyền
export const SPAWN_MS = 3_000;
export const BELT_MS = 30_000;
export const BELT_MAX = 10;
export const PITY_MS = 12 * 60_000;
export const PITY_MIN_TIER = 9; // bậc bảo hiểm ở cấp 1–99; GDD: #8, người dùng đổi thành #9+ (Q23), mỗi 100 cấp cây +1 bậc (Q24)
// Bậc thấp nhất của mỗi mức báo hạt hiếm
export const RARE_NOTICE = { glow: 6, toast: 9, fullscreen: 15 };

// Nâng cấp cây: giá từ cấp n lên n+1 = round(base · growth^n)
export const UPGRADE = { base: 50, growth: 1.026 }; // GDD: 1,018. Người dùng chọn cấp 500 sau khoảng 30–40 giờ (Q17); mô phỏng 4 seed: 25–43 giờ

// Ô đất: ô thứ n (n ≥ 5) giá round(base · growth^(n − 5))
export const START_PLOTS = 4;
export const MAX_PLOTS = 12;
export const PLOT_COST = { base: 500, growth: 2.2 };
// Thời gian lớn = baseMs + bậc · perTierMs
export const GROW = { baseMs: 20_000, perTierMs: 20_000 };

// Giá: cây bậc i = round(base · growth^(i − 1)); nông sản = max(min, round(giá cây · ratio))
export const PLANT_PRICE = { base: 10, growth: 1.8 };
export const PRODUCE = { ratio: 1 / 60, min: 1 };

// Đột biến: tỉ lệ gốc và phần cộng vào giá
export const MUTATIONS = [
  { id: 'giant', rate: 0.05, bonus: 0.5 },
  { id: 'frost', rate: 0.025, bonus: 1 },
  { id: 'gold', rate: 0.0125, bonus: 2 },
  { id: 'glow', rate: 0.00625, bonus: 3 },
  { id: 'fire', rate: 0.003125, bonus: 5 },
  { id: 'crystal', rate: 0.0015625, bonus: 8 },
  { id: 'nebula', rate: 0.00078125, bonus: 15 },
];
export const FROSTFIRE_BONUS = 5; // nhãn "Băng Hỏa" khi có cả frost và fire

// Thời tiết: share = tỉ lệ trong các ngày có thời tiết, rate = tỉ lệ cây nhận đột biến tương ứng
export const WEATHER_CHANCE = 0.2;
// Đền thờ (người dùng, Q24): cấp 0–100, mỗi cấp tăng đều tỉ lệ ngày có thời tiết từ WEATHER_CHANCE lên maxWeatherChance.
// Giá từ cấp k lên k+1 = round(upgradeBase · growth^k): 2.000 xu ở cấp đầu, khoảng 7,7 triệu ở cấp cuối, tổng khoảng 96 triệu.
export const SHRINE = { maxLevel: 100, maxWeatherChance: 0.6, upgradeBase: 2_000, growth: 1.087 };
export const WEATHERS = [
  { id: 'silt-rain', mutation: 'giant', share: 0.40, rate: 0.25 },
  { id: 'hoarfrost', mutation: 'frost', share: 0.25, rate: 0.22 },
  { id: 'golden-sun', mutation: 'gold', share: 0.15, rate: 0.18 },
  { id: 'aurora', mutation: 'glow', share: 0.10, rate: 0.15 },
  { id: 'drought', mutation: 'fire', share: 0.05, rate: 0.12 },
  { id: 'hail', mutation: 'crystal', share: 0.03, rate: 0.10 },
  { id: 'meteor', mutation: 'nebula', share: 0.02, rate: 0.08 },
];

// Thùng ủ phân
export const COMPOST = { seedsPerBag: 100, witheredValue: 10, confirmMinTier: 8 };

// Trại cá nhân
export const FARM = { maxPlants: 8, maxCats: 4, cycleMs: 5 * 60_000, yield: 3, giantYield: 4 }; // người dùng đổi GDD: thu vô hạn (Q18), 8 chỗ (Q21)

// Mèo: chance = tỉ lệ trong hộp, maxTier = nhặt hạt đến bậc, pickMs = khoảng cách mỗi lần nhặt
export const CAT_BOX_PRICE = 2_000;
export const CAT_SELL_PRICE = 600;
export const CATS = [
  { id: 'tabby', chance: 0.30, maxTier: 2, pickMs: 12_000 },
  { id: 'black', chance: 0.20, maxTier: 3, pickMs: 12_000 },
  { id: 'calico', chance: 0.15, maxTier: 4, pickMs: 10_000 },
  { id: 'british', chance: 0.10, maxTier: 5, pickMs: 10_000 },
  { id: 'persian', chance: 0.08, maxTier: 6, pickMs: 9_000 },
  { id: 'siamese', chance: 0.06, maxTier: 7, pickMs: 8_000 },
  { id: 'ragdoll', chance: 0.045, maxTier: 8, pickMs: 7_000 },
  { id: 'mainecoon', chance: 0.03, maxTier: 10, pickMs: 6_000 },
  { id: 'scottish', chance: 0.02, maxTier: 12, pickMs: 5_000 },
  { id: 'bengal', chance: 0.01, maxTier: 14, pickMs: 4_000 },
  { id: 'sphynx', chance: 0.004, maxTier: 17, pickMs: 3_000 },
  { id: 'savannah', chance: 0.001, maxTier: 20, pickMs: 3_000 },
];
export const CAT_INTERACTIONS = ['pet', 'hug', 'brush'];
export const CAT_AFFECTION = { perInteract: 5, max: 100, cooldownMs: 10 * 60_000, maxedSpeedup: 0.25 };

// Túi đồ và nhà kho
export const BAG_SLOTS = 30;
export const STACK_MAX = 99;
export const STORAGE = { slots: 100, step: 50, upgradeBase: 5_000 }; // giá nâng lần k = upgradeBase · 2^k

// Trang phục: món hàng r (1–25) của mọi ô có giá CLOTHING_PRICES[r − 1]. Id món: `${slot}-${r}`
export const CLOTHING_SLOTS = ['hair', 'hat', 'top', 'bottom', 'glasses'];
export const CLOTHING_PRICES = [
  100, 150, 200, 300, 400, 500, 700, 900, 1_200, 1_500, 2_000, 2_500, 3_000,
  4_000, 5_000, 6_500, 8_000, 10_000, 15_000, 20_000, 30_000, 45_000, 70_000, 120_000, 250_000,
];

// Câu hỏi từ vựng
export const QUIZ = {
  baseReward: 2, maxReward: 20, revealMs: 2_000,
  reviewShare: 0.7, minSeenForReview: 10, boxWeights: [5, 4, 3, 2, 1],
  decks: ['A1', 'A2', 'B1', 'B2'],
};
