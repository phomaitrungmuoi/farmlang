// Xếp chồng đồ trong túi và nhà kho. Chỉ core gọi; các hàm sửa trực tiếp danh sách được truyền vào.
import { STACK_MAX, BAG_SLOTS, STORAGE, MUTATIONS } from './config.js';

const ORDER = MUTATIONS.map((m) => m.id);

/** Bỏ trùng và sắp đột biến theo thứ tự trong config, để so sánh chồng đồ. */
export const normMutations = (ms) => ORDER.filter((id) => ms.includes(id));

const sameStack = (it, kind, tier, ms) =>
  it.kind === kind && it.tier === tier && it.mutations.length === ms.length && it.mutations.every((m, i) => m === ms[i]);

/** Số ô kho còn dùng cho đồ: mỗi con mèo đang ở kho chiếm 1 ô (Câu hỏi mở Q4). */
export const storageCapacity = (s) =>
  STORAGE.slots + s.storage.upgrades * STORAGE.step - s.cats.filter((c) => !s.farm.cats.includes(c.id)).length;

/** Sức chứa của danh sách `list` (túi hoặc kho). */
export const capacityOf = (s, list) => (list === s.bag ? BAG_SLOTS : storageCapacity(s));

/** Còn chứa thêm được bao nhiêu món loại này. */
export function room(list, capacity, kind, tier, ms) {
  const inStacks = list.filter((it) => sameStack(it, kind, tier, ms)).reduce((a, it) => a + STACK_MAX - it.count, 0);
  return inStacks + Math.max(0, capacity - list.length) * STACK_MAX;
}

/** Thêm `count` món; trả về số món không chứa được. */
export function addTo(s, list, capacity, kind, tier, ms, count) {
  let left = count;
  for (const it of list) {
    if (left === 0) break;
    if (!sameStack(it, kind, tier, ms)) continue;
    const n = Math.min(left, STACK_MAX - it.count);
    it.count += n;
    left -= n;
  }
  while (left > 0 && list.length < capacity) {
    const n = Math.min(left, STACK_MAX);
    list.push({ id: s.nextId++, kind, tier, mutations: [...ms], count: n });
    left -= n;
  }
  return left;
}

/** @returns {{list: object[], item: object} | null} */
export function findStack(s, id) {
  for (const list of [s.bag, s.storage.items]) {
    const item = list.find((it) => it.id === id);
    if (item) return { list, item };
  }
  return null;
}

/** Lấy `n` món khỏi chồng, xóa ô khi hết. */
export function take({ list, item }, n) {
  item.count -= n;
  if (item.count <= 0) list.splice(list.indexOf(item), 1);
}
