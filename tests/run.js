// KHUNG TẠM do A tạo. Agent C mở rộng thành bộ test đầy đủ (C-01).
import { tierOdds } from '../src/core/odds.js';
import { upgradeCost, plotCost, plantBasePrice, produceBasePrice } from '../src/core/economy.js';

let failed = 0;
function check(name, cond) {
  if (!cond) failed++;
  console.log(`${cond ? 'ok  ' : 'FAIL'} ${name}`);
}
const near = (a, b, eps = 1e-9) => Math.abs(a - b) < eps;

check('tổng xác suất cấp 1 = 1', near(tierOdds(1).reduce((a, b) => a + b), 1));
check('tổng xác suất cấp 500 = 1', near(tierOdds(500).reduce((a, b) => a + b), 1));
check('cấp 1: #1 = 50%', near(tierOdds(1)[0], 0.5));
check('cấp 500: #20 ≈ 0,1%', near(tierOdds(500)[19], 0.001, 1e-5));
check('giá lên cấp 500 = 367.376', upgradeCost(499) === 367376);
check('giá ô thứ 12 = 124.718', plotCost(12) === 124718);
check('giá Hoa Ưu Đàm = 708.235', plantBasePrice(20) === 708235);
check('nông sản Dương xỉ = 2', produceBasePrice(5) === 2);

console.log(failed ? `\n${failed} test hỏng` : '\nTất cả test qua');
process.exit(failed ? 1 : 0);
