// Số ngẫu nhiên có thể gieo hạt (mulberry32), để test lặp lại được.
let seed = (Date.now() ^ 0x9e3779b9) >>> 0;

/** @returns {number} số trong [0, 1) */
export function random() {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}

/** @param {number} n */
export function setSeed(n) {
  seed = n >>> 0;
}

/**
 * Chọn một chỉ số theo trọng số (không cần tổng bằng 1).
 * @param {number[]} weights
 * @param {() => number} [rnd]
 * @returns {number}
 */
export function pickWeighted(weights, rnd = random) {
  const total = weights.reduce((a, b) => a + b, 0);
  let x = rnd() * total;
  for (let i = 0; i < weights.length; i++) {
    x -= weights[i];
    if (x < 0) return i;
  }
  return weights.length - 1;
}
