// Tên trang phục (GDD: Shop trang phục). Giá theo hàng nằm trong config.js (CLOTHING_PRICES).
// Mỗi hàng: tóc, nón, áo, quần/váy, kính — cùng thứ tự với CLOTHING_SLOTS.
const SLOTS = ['hair', 'hat', 'top', 'bottom', 'glasses'];
const ROWS = [
  ['Tóc ngắn gọn', 'Mũ lưỡi trai', 'Áo thun trắng', 'Quần short kaki', 'Kính gọng tròn'],
  ['Tóc đuôi ngựa', 'Nón lá', 'Áo sơ mi caro', 'Quần jean', 'Kính râm đen'],
  ['Tóc mái bằng', 'Mũ len', 'Áo hoodie xám', 'Quần jogger', 'Kính gọng vuông'],
  ['Tóc xoăn nhẹ', 'Mũ rơm', 'Áo ba lỗ', 'Váy xếp ly', 'Kính hình tim'],
  ['Tóc hai bím', 'Băng đô', 'Áo len cổ lọ', 'Quần yếm làm vườn', 'Kính bảo hộ làm vườn'],
  ['Tóc búi cao', 'Mũ bucket', 'Áo khoác jean', 'Váy hoa nhí', 'Kính gọng mảnh'],
  ['Tóc undercut', 'Mũ nồi', 'Áo bà ba', 'Quần ống rộng', 'Kính phi công'],
  ['Tóc dài thẳng', 'Mũ cao bồi', 'Áo polo', 'Quần túi hộp', 'Kính mắt mèo'],
  ['Tóc xoăn afro', 'Mũ tai mèo', 'Áo thun hình mèo', 'Váy jean', 'Kính 3D'],
  ['Tóc bob', 'Vòng hoa cúc', 'Áo cardigan', 'Quần lửng', 'Kính một tròng'],
  ['Tóc tết xương cá', 'Mũ phớt', 'Áo khoác gió', 'Váy maxi', 'Kính hoa cúc'],
  ['Tóc mohican', 'Mũ thợ làm vườn', 'Áo sơ mi hoa', 'Quần tây', 'Kính ngôi sao'],
  ['Tóc hai búi tròn', 'Mũ nấm', 'Tạp dề làm vườn', 'Váy công chúa', 'Kính lặn'],
  ['Tóc lượn sóng', 'Mũ ếch', 'Áo varsity', 'Quần ủng làm vườn', 'Kính thể thao'],
  ['Tóc highlight hồng', 'Vương miện lá', 'Áo len hoa cúc', 'Váy tutu', 'Kính hướng dương'],
  ['Tóc nhuộm khói', 'Mũ phù thủy', 'Áo khoác da', 'Quần caro', 'Kính tráng gương'],
  ['Tóc bạch kim', 'Mũ hướng dương', 'Áo dài', 'Váy lá sen', 'Kính steampunk'],
  ['Tóc ombre hoàng hôn', 'Mũ tai thỏ', 'Áo kimono ngắn', 'Quần da', 'Kính cỏ bốn lá'],
  ['Tóc xanh rêu', 'Mũ phi công', 'Áo choàng lá', 'Váy hướng dương', 'Kính ngọc trai'],
  ['Tóc cầu vồng', 'Vương miện hoa sen', 'Áo vest nhung', 'Quần lụa', 'Kính hoa sen'],
  ['Tóc sương giá', 'Mũ băng giá', 'Áo choàng sương giá', 'Váy sương giá', 'Kính băng'],
  ['Tóc hoàng kim', 'Vương miện vàng', 'Áo giáp hoàng kim', 'Váy hoàng kim', 'Kính vàng'],
  ['Tóc lửa', 'Mũ hỏa diễm', 'Áo huỳnh quang', 'Quần lửa', 'Kính lửa'],
  ['Tóc pha lê', 'Vương miện pha lê', 'Áo pha lê', 'Váy pha lê', 'Kính pha lê'],
  ['Tóc tinh vân', 'Vương miện tinh vân', 'Áo choàng tinh vân', 'Váy tinh vân', 'Kính tinh vân'],
];

/** @type {{ id: string, slot: string, row: number, name: string }[]} id = `${slot}-${row}`, row 1–25 */
export const CLOTHING = SLOTS.flatMap((slot, s) =>
  ROWS.map((names, r) => ({ id: `${slot}-${r + 1}`, slot, row: r + 1, name: names[s] })));
