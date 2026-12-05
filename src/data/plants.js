// Tên cây và nông sản theo bậc (GDD: Kinh tế). Số liệu nằm trong src/core/config.js.
/** @type {{ tier: number, name: string, group: 'common'|'rare', produce: string }[]} */
export const PLANTS = [
  ['Cỏ dại', 'Bó cỏ khô'],
  ['Bồ công anh', 'Bông bồ công anh'],
  ['Cỏ ba lá', 'Hoa cỏ ba lá'],
  ['Rau má', 'Bó rau má'],
  ['Dương xỉ', 'Đọt dương xỉ'],
  ['Hoa cúc dại', 'Bó hoa cúc'],
  ['Hoa hướng dương', 'Hạt hướng dương'],
  ['Xương rồng', 'Quả xương rồng'],
  ['Tre trúc', 'Măng tre'],
  ['Hoa sen', 'Hạt sen'],
  ['Cỏ bốn lá', 'Lá may mắn'],
  ['Lan hồ điệp', 'Cành lan hồ điệp'],
  ['Tùng La Hán', 'Quả tùng La Hán'],
  ['Hoa quỳnh', 'Đóa quỳnh'],
  ['Sâm Ngọc Linh', 'Củ sâm'],
  ['Lan hài đỏ', 'Đóa lan hài'],
  ['Hoa xác thối (Rafflesia)', 'Cánh hoa xác thối'],
  ['Lan ma (Ghost Orchid)', 'Đóa lan ma'],
  ['Tuyết liên Thiên Sơn', 'Hoa tuyết liên'],
  ['Hoa Ưu Đàm', 'Hoa Ưu Đàm'],
].map(([name, produce], i) => ({ tier: i + 1, name, group: i < 5 ? 'common' : 'rare', produce }));
