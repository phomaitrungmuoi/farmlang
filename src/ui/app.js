// KHUNG TẠM do A tạo để site chạy được. Agent B thay toàn bộ file này (B-03).
export function mountUI(root, { game }) {
  root.textContent = `The FarmLang — giao diện đang được làm. Xu: ${game.state.money}`;
}
