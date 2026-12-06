// Nhóm độ hiếm chỉ để hiển thị (Q18): 5 nhóm, mỗi nhóm 4 bậc. Tỉ lệ ra hạt vẫn theo GDD (config.js, odds.js).
export const RARITIES = [
  { id: 'common', name: 'Thường', from: 1, to: 4, aura: '#ffffff' },
  { id: 'rare', name: 'Hiếm', from: 5, to: 8, aura: '#3fd0e0' },
  { id: 'epic', name: 'Sử thi', from: 9, to: 12, aura: '#a05ee8' },
  { id: 'legend', name: 'Huyền thoại', from: 13, to: 16, aura: '#ffc23a' },
  { id: 'mythic', name: 'Thần thoại', from: 17, to: 20, aura: '#e8403a' },
];

export const rarityOf = (tier) => RARITIES.find((r) => tier >= r.from && tier <= r.to);
