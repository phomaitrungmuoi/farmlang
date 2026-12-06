// C-02: src/data/ khớp id và số lượng với config.js, đúng tên trong GDD.
import { readFileSync } from 'node:fs';
import { check } from './lib.js';
import { TIER_COUNT, COMMON_TIERS, MUTATIONS, WEATHERS, CATS, CLOTHING_SLOTS, CLOTHING_PRICES } from '../src/core/config.js';
import { PLANTS } from '../src/data/plants.js';
import { MUTATION_INFO, FROSTFIRE_LABEL } from '../src/data/mutations.js';
import { WEATHER_INFO } from '../src/data/weathers.js';
import { CAT_INFO } from '../src/data/cats.js';
import { CLOTHING } from '../src/data/clothing.js';
import { RARITIES, rarityOf } from '../src/data/rarity.js';

const sameKeys = (obj, ids) => Object.keys(obj).sort().join() === [...ids].sort().join();
const named = (obj) => Object.values(obj).every((v) => typeof v.name === 'string' && v.name.length > 0);

check('PLANTS có 20 cây, bậc 1–20 theo thứ tự', PLANTS.length === TIER_COUNT && PLANTS.every((p, i) => p.tier === i + 1));
check('PLANTS: #1–5 Thường, #6–20 Quý', PLANTS.every((p) => p.group === (p.tier <= COMMON_TIERS ? 'common' : 'rare')));
check('PLANTS: đủ tên cây và nông sản', PLANTS.every((p) => p.name && p.produce));
check('PLANTS: tên khớp GDD (#1, #10, #17, #20)', PLANTS[0].name === 'Cỏ dại' && PLANTS[9].name === 'Hoa sen' &&
  PLANTS[16].name === 'Hoa xác thối (Rafflesia)' && PLANTS[19].name === 'Hoa Ưu Đàm');
check('PLANTS: nông sản khớp GDD (#1, #11, #20)', PLANTS[0].produce === 'Bó cỏ khô' &&
  PLANTS[10].produce === 'Lá may mắn' && PLANTS[19].produce === 'Hoa Ưu Đàm');
check('PLANTS: không trùng tên cây', new Set(PLANTS.map((p) => p.name)).size === TIER_COUNT);

check('MUTATION_INFO khớp 7 id trong config', sameKeys(MUTATION_INFO, MUTATIONS.map((m) => m.id)));
check('MUTATION_INFO: đủ tên và mô tả', named(MUTATION_INFO) && Object.values(MUTATION_INFO).every((m) => m.desc));
check('MUTATION_INFO: tên khớp GDD', MUTATIONS.map((m) => MUTATION_INFO[m.id].name).join() ===
  'Khổng lồ,Sương giá,Hoàng kim,Huỳnh quang,Hỏa diễm,Pha lê,Tinh vân');
check('FROSTFIRE_LABEL = Băng Hỏa', FROSTFIRE_LABEL === 'Băng Hỏa');

check('WEATHER_INFO khớp 7 id trong config', sameKeys(WEATHER_INFO, WEATHERS.map((w) => w.id)) && named(WEATHER_INFO));
check('WEATHER_INFO: tên khớp GDD', WEATHERS.map((w) => WEATHER_INFO[w.id].name).join() ===
  'Mưa phù sa,Sương muối,Nắng vàng,Cực quang,Hạn hán,Mưa đá,Mưa sao băng');

check('CAT_INFO khớp 12 id trong config', sameKeys(CAT_INFO, CATS.map((c) => c.id)) && named(CAT_INFO));
check('CAT_INFO: tên khớp GDD (#1, #9, #12)', CAT_INFO.tabby.name === 'Mèo mướp' &&
  CAT_INFO.scottish.name === 'Mèo Scottish Fold' && CAT_INFO.savannah.name === 'Mèo Savannah');

check('CLOTHING có 125 món', CLOTHING.length === CLOTHING_SLOTS.length * CLOTHING_PRICES.length);
check('CLOTHING: id = slot-hàng, không trùng', new Set(CLOTHING.map((c) => c.id)).size === 125 &&
  CLOTHING.every((c) => c.id === `${c.slot}-${c.row}` && CLOTHING_SLOTS.includes(c.slot) && c.row >= 1 && c.row <= 25 && c.name));
check('CLOTHING: mỗi ô 25 món', CLOTHING_SLOTS.every((s) => CLOTHING.filter((c) => c.slot === s).length === 25));
const byId = Object.fromEntries(CLOTHING.map((c) => [c.id, c.name]));
check('CLOTHING: hat-2 = Nón lá (mặc định)', byId['hat-2'] === 'Nón lá');
check('CLOTHING: tên khớp GDD (góc bảng)', byId['hair-1'] === 'Tóc ngắn gọn' && byId['glasses-1'] === 'Kính gọng tròn' &&
  byId['hair-25'] === 'Tóc tinh vân' && byId['glasses-25'] === 'Kính tinh vân' && byId['top-17'] === 'Áo dài' &&
  byId['bottom-14'] === 'Quần ủng làm vườn');

// Đối chiếu từng ô bảng "Shop trang phục" trong docs/GDD.md: 25 hàng × 5 ô tên, cùng giá theo hàng.
{
  const gdd = readFileSync(new URL('../docs/GDD.md', import.meta.url), 'utf8').split('\n');
  const head = gdd.findIndex((l) => l.startsWith('| # | Giá (xu) | Tóc'));
  const rows = [];
  for (let i = head + 2; gdd[i]?.startsWith('|'); i++) rows.push(gdd[i].split('|').slice(1, -1).map((c) => c.trim()));
  const wrong = [];
  rows.forEach((r, i) => CLOTHING_SLOTS.forEach((slot, k) => {
    if (byId[`${slot}-${i + 1}`] !== r[2 + k]) wrong.push(`${slot}-${i + 1}: "${byId[`${slot}-${i + 1}`]}" ≠ "${r[2 + k]}"`);
  }));
  check('bảng trang phục GDD có 25 hàng', rows.length === 25);
  check('CLOTHING: đủ 125 tên khớp từng ô bảng GDD', wrong.length === 0, wrong.join('; '));
  check('giá trang phục theo hàng khớp cột Giá của GDD',
    rows.every((r, i) => Number(r[1].replace(/\./g, '')) === CLOTHING_PRICES[i]));
}

// ---------- nhóm độ hiếm (Q18) ----------
{
  const tiers = Array.from({ length: TIER_COUNT }, (_, i) => i + 1);
  check('RARITIES: 5 nhóm đúng thứ tự id', RARITIES.map((r) => r.id).join() === 'common,rare,epic,legend,mythic');
  check('RARITIES: tên khớp Q18', RARITIES.map((r) => r.name).join() === 'Thường,Hiếm,Sử thi,Huyền thoại,Thần thoại');
  check('RARITIES: mỗi nhóm đúng 4 bậc', RARITIES.every((r) => r.to - r.from + 1 === 4));
  check('RARITIES: liền nhau, không chồng, phủ #1–20',
    RARITIES[0].from === 1 && RARITIES.at(-1).to === TIER_COUNT && RARITIES.every((r, i) => i === 0 || r.from === RARITIES[i - 1].to + 1));
  check('RARITIES: aura là màu hex, không trùng', RARITIES.every((r) => /^#[0-9a-f]{6}$/.test(r.aura)) && new Set(RARITIES.map((r) => r.aura)).size === 5);
  check('rarityOf: mọi bậc 1–20 có đúng 1 nhóm', tiers.every((t) => RARITIES.filter((r) => t >= r.from && t <= r.to).length === 1 && rarityOf(t)));
  check('rarityOf: biên #4/#5, #16/#17, #20', rarityOf(4).id === 'common' && rarityOf(5).id === 'rare' &&
    rarityOf(16).id === 'legend' && rarityOf(17).id === 'mythic' && rarityOf(20).id === 'mythic');
  check('rarityOf: bậc ngoài 1–20 không có nhóm', rarityOf(0) === undefined && rarityOf(21) === undefined);
}
