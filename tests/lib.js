// Bộ test tối giản, không dùng thư viện.
let failed = 0;
let passed = 0;
let skipped = 0;

export function check(name, cond, detail = '') {
  if (cond) passed++;
  else failed++;
  if (!cond) console.log(`FAIL ${name}${detail ? ` — ${detail}` : ''}`);
}

/** Test bị hoãn vì đang chờ trả lời một câu hỏi mở. */
export function skip(name, reason) {
  skipped++;
  console.log(`SKIP ${name} — ${reason}`);
}

export const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;
export const sum = (arr) => arr.reduce((a, b) => a + b, 0);

/**
 * Số viết kiểu Việt trong GDD ("96,88", "524.288") → số.
 * @returns {{ value: number, decimals: number }}
 */
export function parseVi(text) {
  const [int, frac = ''] = text.replace(/\./g, '').split(',');
  return { value: Number(`${int}.${frac}`), decimals: frac.length };
}

/** `actual` làm tròn tới số chữ số thập phân của `shown` thì ra đúng `shown`. */
export function matchesShown(actual, shown) {
  const { value, decimals } = parseVi(shown);
  return Math.abs(actual - value) <= 0.5 * 10 ** -decimals + 1e-12;
}

export function summary() {
  console.log(`\n${passed} qua, ${failed} hỏng, ${skipped} hoãn`);
  return failed;
}
