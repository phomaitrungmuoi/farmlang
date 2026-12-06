// C-01: công thức trong src/core/ so với từng bảng số của docs/GDD.md.
import { check, near, sum, parseVi, matchesShown } from './lib.js';
import { tierOdds, pityOdds, pityMinTier, fertilizerOdds, rollTier, rollMutations, rollWeather, weatherChance } from '../src/core/odds.js';
import {
  upgradeCost, plotCost, growMs, plantBasePrice, produceBasePrice, plantPrice, producePrice,
  priceMultiplier, hasFrostFire, storageUpgradeCost, quizReward, shrineCost,
} from '../src/core/economy.js';
import {
  MAX_TREE_LEVEL, MUTATIONS, FROSTFIRE_BONUS, WEATHERS, WEATHER_CHANCE, CATS, CAT_BOX_PRICE,
  CAT_SELL_PRICE, CAT_AFFECTION, CLOTHING_PRICES, BAG_SLOTS, STACK_MAX, STORAGE, START_PLOTS, MAX_PLOTS,
  SPAWN_MS, BELT_MS, BELT_MAX, PITY_MS, PITY_MIN_TIER, RARE_NOTICE, COMPOST, FARM, DAY_MS, QUIZ,
  OFFLINE_CAP_MS, AUTOSAVE_MS, SHRINE,
} from '../src/core/config.js';
import { setSeed, random } from '../src/core/rng.js';

const pct = (p) => p * 100;
const common = (odds) => sum(odds.slice(0, 5));

// --- Hạt giống và độ hiếm: bảng cấp 1 (tỉ lệ %, "1 trên") ---
const LEVEL1 = [
  ['50', '2'], ['25', '4'], ['12,5', '8'], ['6,25', '16'], ['3,125', '32'],
  ['1,5625', '64'], ['0,78125', '128'], ['0,390625', '256'], ['0,1953', '512'], ['0,0977', '1.024'],
  ['0,0488', '2.048'], ['0,0244', '4.096'], ['0,0122', '8.192'], ['0,0061', '16.384'], ['0,00305', '32.768'],
  ['0,00153', '65.536'], ['0,000763', '131.072'], ['0,000381', '262.144'], ['0,000191', '524.288'], ['0,000191', '524.288'],
];
{
  const odds = tierOdds(1);
  LEVEL1.forEach(([p, oneIn], i) => {
    check(`cấp 1: #${i + 1} = ${p}%`, matchesShown(pct(odds[i]), p), `thực tế ${pct(odds[i])}`);
    check(`cấp 1: #${i + 1} khoảng 1 trên ${oneIn}`, Math.round(1 / odds[i]) === parseVi(oneIn).value);
  });
}

// --- Tổng = 1, đầu mút cấp 500, không bậc Quý nào tụt ---
{
  let sumsOk = true;
  let monotonic = true;
  let prev = tierOdds(1);
  for (let lv = 1; lv <= MAX_TREE_LEVEL; lv++) {
    const odds = tierOdds(lv);
    if (!near(sum(odds), 1, 1e-12) || odds.some((p) => p < 0)) sumsOk = false;
    for (let i = 5; i < 20; i++) if (odds[i] < prev[i] - 1e-15) monotonic = false;
    prev = odds;
  }
  check('tổng xác suất mỗi cấp 1–500 bằng 1', sumsOk);
  check('mỗi bậc #6–20 không giảm qua từng cấp', monotonic);
  check('cấp 500: #20 = 0,1%', near(tierOdds(500)[19], 0.001, 1e-6));
  check('cấp 500: nhóm Thường = 1%', near(common(tierOdds(500)), 0.01, 1e-12));
  check('cấp ngoài khoảng bị kẹp về 1–500', tierOdds(0)[0] === tierOdds(1)[0] && tierOdds(9999)[19] === tierOdds(500)[19]);
}

// --- Bảng xác suất theo cấp (%) ---
// Chỉ cấp 1 và 500: các dòng giữa của GDD lập với L = cấp/500, lệch công thức (Q10, bỏ).
// Cột: Thường, Quý, #6, #8, #10, #12, #15, #18, #20, "#20: 1 trên"
const LEVEL_TABLE = {
  1: ['96,88', '3,13', '1,56', '0,391', '0,098', '0,024', '0,0031', '0,00038', '0,00019', '524.288'],
  500: ['1,00', '99,00', '38,51', '14,38', '5,37', '2,00', '0,457', '0,104', '0,100', '1.000'],
};
for (const [lvText, row] of Object.entries(LEVEL_TABLE)) {
  const lv = Number(lvText);
  const odds = tierOdds(lv);
  const actual = [common(odds), 1 - common(odds), ...[6, 8, 10, 12, 15, 18, 20].map((t) => odds[t - 1])].map(pct);
  actual.forEach((a, i) => check(`bảng cấp ${lv}, cột ${i + 1} = ${row[i]}`, matchesShown(a, row[i]), `thực tế ${a}`));
  check(`bảng cấp ${lv}: #20 khoảng 1 trên ${row[9]}`, Math.round(1 / odds[19]) === parseVi(row[9]).value);
}

// --- Bảo hiểm 12 phút ---
{
  const pity = pityOdds(1);
  check('pityOdds: tổng = 1', near(sum(pity), 1, 1e-12));
  check(`pityOdds: bậc dưới #${PITY_MIN_TIER} bằng 0`, pity.slice(0, PITY_MIN_TIER - 1).every((p) => p === 0));
  const base = tierOdds(250);
  const p250 = pityOdds(250);
  const lo = PITY_MIN_TIER - 1;
  const lo250 = pityMinTier(250) - 1; // Q24: cấp 250 bảo hiểm từ #11
  check(`pityOdds cấp 250: bậc dưới #${lo250 + 1} bằng 0`, p250.slice(0, lo250).every((p) => p === 0) && p250[lo250] > 0);
  check(`pityOdds cấp 250: giữ đúng tỉ lệ giữa các bậc #${lo250 + 1}–20`, near(p250[lo250 + 3] / p250[lo250], base[lo250 + 3] / base[lo250], 1e-12));
  check(`pityOdds cấp 1: #${PITY_MIN_TIER} chiếm một nửa`, near(pity[lo], 0.5, 1e-12));
  // 12 phút = 240 lượt; xác suất cả 240 hạt đều dưới bậc bảo hiểm
  const spawns = PITY_MS / SPAWN_MS;
  const needPity = (lv) => (1 - sum(tierOdds(lv).slice(PITY_MIN_TIER - 1))) ** spawns;
  // Q23: từ #9 thì khoảng 39% chu kỳ cần bảo hiểm (#8 là 15%). So công thức với quay thật bằng rollTier.
  setSeed(9);
  const CYCLES = 3000;
  let dry = 0;
  for (let c = 0; c < CYCLES; c++) {
    let hit = false;
    for (let k = 0; k < spawns && !hit; k++) hit = rollTier(1) >= PITY_MIN_TIER;
    if (!hit) dry++;
  }
  check(`cấp 1: tỉ lệ chu kỳ 12 phút cần bảo hiểm khớp công thức (${(needPity(1) * 100).toFixed(1)}%)`,
    near(dry / CYCLES, needPity(1), 0.03), `quay thật ${(dry / CYCLES * 100).toFixed(1)}%`);
  check('cấp 1: bảo hiểm từ #9 cần nhiều hơn từ #8', needPity(1) > (1 - sum(tierOdds(1).slice(7))) ** spawns);
  check('cấp càng cao càng ít cần bảo hiểm', needPity(100) < needPity(1));
  setSeed(42);
  let low = 0;
  for (let i = 0; i < 2000; i++) if (rollTier(1, true) < PITY_MIN_TIER) low++;
  check(`rollTier(pity) không bao giờ ra dưới #${PITY_MIN_TIER}`, low === 0);
  // Q24: mỗi 100 cấp cây, bảo hiểm lên 1 bậc
  check('pityMinTier: cấp 1, 99 → 9; 100, 199 → 10; 500 → 14',
    [[1, 9], [99, 9], [100, 10], [199, 10], [500, 14]].every(([lv, t]) => pityMinTier(lv) === t));
  for (const lv of [1, 150, 500]) {
    let below = 0;
    for (let i = 0; i < 2000; i++) if (rollTier(lv, true) < pityMinTier(lv)) below++;
    check(`rollTier(pity) cấp ${lv}: luôn từ #${pityMinTier(lv)} trở lên`, below === 0, `${below} lần`);
  }
}

// --- Cây đại thụ, băng chuyền, thông báo hạt hiếm ---
check('3 giây một hạt, băng chuyền 30 giây, tối đa 10 hạt',
  SPAWN_MS === 3_000 && BELT_MS === 30_000 && BELT_MAX === BELT_MS / SPAWN_MS);
check('bảo hiểm 12 phút, từ #9 (Q23)', PITY_MS === 12 * 60_000 && PITY_MIN_TIER === 9);
check('thông báo: #6 viền sáng, #9 góc màn hình, #15 toàn màn hình',
  RARE_NOTICE.glow === 6 && RARE_NOTICE.toast === 9 && RARE_NOTICE.fullscreen === 15);
check('ngày game 15 phút', DAY_MS === 15 * 60_000);

// --- Giá nâng cấp ---
// growth 1,026 thay cho 1,018 của GDD: người dùng chọn cấp 500 sau khoảng 30–40 giờ (Q17, A-09)
const UPGRADE_TABLE = [[2, 51, 51], [51, 180, 5148], [101, 651, 23724], [201, 8481, 332699],
  [301, 110453, 4356687], [401, 1438515, 56764034], [500, 18260095, 720569466]];
{
  const spent = [0, 0];
  for (let n = 1; n < MAX_TREE_LEVEL; n++) spent[n + 1] = spent[n] + upgradeCost(n);
  for (const [to, price, total] of UPGRADE_TABLE) {
    check(`giá lên cấp ${to} = ${price}`, upgradeCost(to - 1) === price, `thực tế ${upgradeCost(to - 1)}`);
    // GDD cộng giá chưa làm tròn, game trừ giá đã làm tròn (Q11): chênh vài xu.
    check(`tổng đã tiêu tới cấp ${to} ≈ ${total}`, Math.abs(spent[to] - total) <= 5, `thực tế ${spent[to]}`);
  }
  check('1 → 500 gần bằng 1.017 cây Hoa Ưu Đàm', Math.round(spent[500] / plantBasePrice(20)) === 1017);
}

// --- Ô đất và thời gian lớn ---
const PLOT_TABLE = [500, 1100, 2420, 5324, 11713, 25768, 56690, 124718];
PLOT_TABLE.forEach((price, i) => check(`giá ô thứ ${i + 5} = ${price}`, plotCost(i + 5) === price, `thực tế ${plotCost(i + 5)}`));
check('bắt đầu 4 ô, tối đa 12', START_PLOTS === 4 && MAX_PLOTS === 12);
check('Cỏ dại lớn 40 giây', growMs(1) === 40_000);
check('Hoa sen lớn 3 phút 40 giây', growMs(10) === 220_000);
check('Hoa Ưu Đàm lớn 7 phút', growMs(20) === 420_000);

// --- Đột biến ---
const MUTATION_TABLE = [['giant', 0.05, 0.5], ['frost', 0.025, 1], ['gold', 0.0125, 2], ['glow', 0.00625, 3],
  ['fire', 0.003125, 5], ['crystal', 0.0015625, 8], ['nebula', 0.00078125, 15]];
check('7 đột biến đúng thứ tự, tỉ lệ gốc và phần cộng',
  MUTATIONS.length === 7 && MUTATION_TABLE.every(([id, rate, bonus], i) =>
    MUTATIONS[i].id === id && MUTATIONS[i].rate === rate && MUTATIONS[i].bonus === bonus));
check('priceMultiplier: không đột biến = ×1', priceMultiplier([]) === 1);
check('priceMultiplier: Hoàng kim + Hỏa diễm = ×8', priceMultiplier(['gold', 'fire']) === 8);
check('priceMultiplier: Khổng lồ = ×1,5', priceMultiplier(['giant']) === 1.5);
check('Băng Hỏa cộng thêm 5', FROSTFIRE_BONUS === 5 && priceMultiplier(['frost', 'fire']) === 1 + 1 + 5 + 5);
check('hasFrostFire chỉ khi có cả hai', hasFrostFire(['fire', 'frost']) && !hasFrostFire(['frost']) && !hasFrostFire(['fire']));
check('priceMultiplier: đủ 7 đột biến cộng dồn', priceMultiplier(MUTATIONS.map((m) => m.id)) === 1 + 34.5 + 5);
check('giá cây có đột biến: Hoa sen Hoàng kim + Hỏa diễm', plantPrice(10, ['gold', 'fire']) === 1984 * 8);
check('giá nông sản có đột biến: Hạt sen Khổng lồ', producePrice(10, ['giant']) === Math.round(33 * 1.5));
{
  const n = 200_000;
  setSeed(7);
  let giant = 0;
  for (let i = 0; i < n; i++) if (rollMutations(null).includes('giant')) giant++;
  check('rollMutations: Khổng lồ ra khoảng 5%', near(giant / n, 0.05, 0.003));
  setSeed(8);
  let rain = 0;
  for (let i = 0; i < n; i++) if (rollMutations('silt-rain').includes('giant')) rain++;
  check('rollMutations: Mưa phù sa cho Khổng lồ khoảng 25%', near(rain / n, 0.25, 0.005));
}

// --- Thời tiết ---
const WEATHER_TABLE = [['silt-rain', 'giant', 0.40, '8', 0.25], ['hoarfrost', 'frost', 0.25, '5', 0.22],
  ['golden-sun', 'gold', 0.15, '3', 0.18], ['aurora', 'glow', 0.10, '2', 0.15], ['drought', 'fire', 0.05, '1', 0.12],
  ['hail', 'crystal', 0.03, '0,6', 0.10], ['meteor', 'nebula', 0.02, '0,4', 0.08]];
check('20% ngày có thời tiết', WEATHER_CHANCE === 0.2);
WEATHER_TABLE.forEach(([id, mut, share, ofAll, rate], i) => {
  const w = WEATHERS[i];
  check(`thời tiết ${id}: đột biến, tỉ lệ ngày, tỉ lệ cây`, w?.id === id && w.mutation === mut && w.share === share && w.rate === rate);
  check(`thời tiết ${id}: ${ofAll}% trên tổng số ngày`, matchesShown(pct(share * WEATHER_CHANCE), ofAll));
});
check('khoảng 62 giờ chơi mới có một ngày Mưa sao băng',
  Math.floor(DAY_MS / (WEATHER_CHANCE * 0.02) / 3600_000) === 62);
{
  setSeed(9);
  let weatherDays = 0;
  for (let i = 0; i < 50_000; i++) if (rollWeather() !== null) weatherDays++;
  check('rollWeather: khoảng 20% ngày có thời tiết', near(weatherDays / 50_000, 0.2, 0.01));
  let shrineDays = 0;
  for (let i = 0; i < 50_000; i++) if (rollWeather(random, SHRINE.maxLevel) !== null) shrineDays++;
  check('rollWeather với đền thờ cấp 100: khoảng 60% ngày có thời tiết', near(shrineDays / 50_000, 0.6, 0.01), shrineDays / 50_000);
}

// --- Đền thờ (Q24) ---
check('weatherChance: cấp 0 → 20%, 50 → 40%, 100 → 60%, 150 vẫn 60%',
  [[0, 0.2], [50, 0.4], [100, 0.6], [150, 0.6]].every(([lv, p]) => near(weatherChance(lv), p, 1e-12)));
check('đền thờ tối đa cấp 100', SHRINE.maxLevel === 100);
check('shrineCost(0) = 2.000 xu', shrineCost(0) === 2000);
{
  const totalShrine = sum(Array.from({ length: SHRINE.maxLevel }, (_, i) => shrineCost(i)));
  check('đền thờ: tổng 100 cấp khoảng 96 triệu xu', near(totalShrine, 96e6, 1e6), totalShrine);
  check('đền thờ: giá tăng dần mỗi cấp', Array.from({ length: SHRINE.maxLevel - 1 }, (_, i) => shrineCost(i + 1) > shrineCost(i)).every(Boolean));
}

// --- Thùng ủ phân và phân bón ---
check('100 hạt một gói, cây tàn = 10 hạt, hỏi xác nhận từ #8',
  COMPOST.seedsPerBag === 100 && COMPOST.witheredValue === 10 && COMPOST.confirmMinTier === 8);
{
  const FERT_TABLE = ['50,39', '25,20', '12,60', '6,30', '3,15', '1,57', '0,79'];
  const fert = fertilizerOdds();
  check('phân bón: tổng = 1', near(sum(fert.map((f) => f.p)), 1, 1e-12));
  fert.forEach((f, i) => check(`phân bón ${f.id} = ${FERT_TABLE[i]}%`, matchesShown(pct(f.p), FERT_TABLE[i]), `thực tế ${pct(f.p)}`));
}

// --- Kinh tế: giá cây và nông sản ---
const PRICE_TABLE = [[10, 1], [18, 1], [32, 1], [58, 1], [105, 2], [189, 3], [340, 6], [612, 10], [1102, 18],
  [1984, 33], [3570, 60], [6427, 107], [11568, 193], [20823, 347], [37481, 625], [67466, 1124], [121440, 2024],
  [218591, 3643], [393464, 6558], [708235, 11804]];
PRICE_TABLE.forEach(([plant, produce], i) => {
  check(`giá cây #${i + 1} = ${plant}`, plantBasePrice(i + 1) === plant, `thực tế ${plantBasePrice(i + 1)}`);
  check(`giá nông sản #${i + 1} = ${produce}`, produceBasePrice(i + 1) === produce, `thực tế ${produceBasePrice(i + 1)}`);
});
check('plantPrice/producePrice không đột biến = giá gốc', plantPrice(7) === 340 && producePrice(7) === 6);

// --- Trại cá nhân ---
check('trại: 8 cây, 4 mèo, 5 phút, 3 nông sản (Khổng lồ 4)',
  FARM.maxPlants === 8 && FARM.maxCats === 4 && FARM.cycleMs === 5 * 60_000 &&
  FARM.yield === 3 && FARM.giantYield === 4);
check('trại: hòa vốn sau 20 lượt (1/60 giá cây)', near(20 * FARM.yield / 60, 1));
check('trại: thu vô hạn, không còn FARM.harvests (Q18)', !('harvests' in FARM));

// --- Mèo ---
const CAT_TABLE = [['tabby', 0.30, 2, 12], ['black', 0.20, 3, 12], ['calico', 0.15, 4, 10], ['british', 0.10, 5, 10],
  ['persian', 0.08, 6, 9], ['siamese', 0.06, 7, 8], ['ragdoll', 0.045, 8, 7], ['mainecoon', 0.03, 10, 6],
  ['scottish', 0.02, 12, 5], ['bengal', 0.01, 14, 4], ['sphynx', 0.004, 17, 3], ['savannah', 0.001, 20, 3]];
check('12 loại mèo', CATS.length === 12);
CAT_TABLE.forEach(([id, chance, maxTier, sec], i) => check(`mèo ${id}: tỉ lệ, bậc, giây`,
  CATS[i]?.id === id && CATS[i].chance === chance && CATS[i].maxTier === maxTier && CATS[i].pickMs === sec * 1000));
check('tỉ lệ hộp mèo tổng = 1', near(sum(CATS.map((c) => c.chance)), 1, 1e-12));
check('hộp 2.000 xu, bán lại 600 xu (30%)', CAT_BOX_PRICE === 2000 && CAT_SELL_PRICE === 600 && CAT_SELL_PRICE === 0.3 * CAT_BOX_PRICE);
check('thân thiết: +5, tối đa 100, chờ 10 phút, giảm 25%',
  CAT_AFFECTION.perInteract === 5 && CAT_AFFECTION.max === 100 &&
  CAT_AFFECTION.cooldownMs === 10 * 60_000 && CAT_AFFECTION.maxedSpeedup === 0.25);

// --- Túi đồ và nhà kho ---
check('túi 30 ô, xếp chồng 99', BAG_SLOTS === 30 && STACK_MAX === 99);
check('kho 100 ô, +50 mỗi lần', STORAGE.slots === 100 && STORAGE.step === 50);
check('giá nâng kho 5.000 × 2^k', storageUpgradeCost(0) === 5000 && storageUpgradeCost(1) === 10000 && storageUpgradeCost(3) === 40000);

// --- Shop trang phục ---
const CLOTHING_TABLE = [100, 150, 200, 300, 400, 500, 700, 900, 1200, 1500, 2000, 2500, 3000,
  4000, 5000, 6500, 8000, 10000, 15000, 20000, 30000, 45000, 70000, 120000, 250000];
check('giá trang phục 25 hàng khớp GDD',
  CLOTHING_PRICES.length === 25 && CLOTHING_TABLE.every((p, i) => CLOTHING_PRICES[i] === p));

// --- Từ vựng: thưởng ---
check('quizReward: câu đúng đầu tiên = 3 xu', quizReward(1) === 3);
check('quizReward: chuỗi 10 = 12 xu', quizReward(10) === 12);
check('quizReward: tối đa 20 xu', quizReward(18) === 20 && quizReward(100) === 20);
check('Leitner: 70% từ cũ, đủ 10 từ, trọng số 5:4:3:2:1, hiện đáp án 2 giây',
  QUIZ.reviewShare === 0.7 && QUIZ.minSeenForReview === 10 &&
  QUIZ.boxWeights.join() === '5,4,3,2,1' && QUIZ.revealMs === 2000);

// --- Offline và lưu game ---
check('lưu mỗi 30 giây, offline tối đa 12 giờ', AUTOSAVE_MS === 30_000 && OFFLINE_CAP_MS === 12 * 3600_000);

// --- rng gieo hạt lặp lại được ---
setSeed(123);
const first = [random(), random()];
setSeed(123);
check('setSeed cho cùng dãy số', first[0] === random() && first[1] === random());
