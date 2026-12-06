// Hiệu ứng thời tiết và thông báo đầu ngày (B-12). Chỉ đọc game.state; không ghi gì.
// Hạt mưa, mưa đá, bụi, sao băng là các span tĩnh chạy bằng CSS (chỉ transform/opacity).
import { WEATHERS } from '../core/config.js';
import { WEATHER_INFO } from '../data/weathers.js';
import { MUTATION_INFO } from '../data/mutations.js';

const BANNER_MS = 4000;
// [số hạt, thời gian một vòng tối thiểu (s), khoảng thêm (s)]; hạt từ thứ 21 trở đi ẩn ở màn hẹp
const PARTICLES = {
  'silt-rain': [44, 0.7, 0.5], hail: [34, 0.55, 0.3], drought: [18, 6, 5], hoarfrost: [6, 14, 8],
  aurora: [3, 9, 4], 'golden-sun': [5, 6, 3], meteor: [4, 7, 6],
};

/** Lớp thời tiết dạng HTML để ghép vào bất kỳ khung nào (viewport của game hoặc ô xem trước). */
export function weatherLayerHTML(id) {
  if (!id || !PARTICLES[id]) return '';
  const [n, base, spread] = PARTICLES[id];
  let seed = 7;
  const r = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }; // giả ngẫu nhiên cố định
  const parts = Array.from({ length: n }, (_, i) =>
    `<span class="p${i >= 20 ? ' lite' : ''}" style="--x:${(r() * 100).toFixed(1)}%;--y:${(r() * 100).toFixed(1)}%;--t:${(base + r() * spread).toFixed(2)}s;--d:${(-r() * (base + spread)).toFixed(2)}s;--s:${(0.6 + r() * 0.8).toFixed(2)}"></span>`).join('');
  return `<div class="wx wx-${id}" aria-hidden="true"><div class="wx-tint"></div>${parts}</div>`;
}

/** Câu mô tả thời tiết kèm đột biến được tăng tỉ lệ. */
export function weatherText(id) {
  if (!id) return 'Trời quang';
  const w = WEATHERS.find((x) => x.id === id);
  return `${WEATHER_INFO[id].name} · cây trồng hôm nay dễ ra ${MUTATION_INFO[w.mutation].name}`;
}

/**
 * Gắn lớp thời tiết vào viewport và hiện thông báo khi sang ngày mới.
 * @param {HTMLElement} viewport
 * @param {*} game
 */
export function mountWeather(viewport, game) {
  const layer = document.createElement('div');
  layer.className = 'weather-layer';
  const banner = document.createElement('div');
  banner.className = 'weather-banner';
  banner.setAttribute('role', 'status');
  banner.hidden = true;
  viewport.append(layer, banner);

  let shown;
  const draw = () => {
    const id = game.state.day.weather ?? null;
    if (id === shown) return;
    shown = id;
    layer.innerHTML = weatherLayerHTML(id);
  };
  let hideTimer = 0;
  game.on('dayChanged', ({ day, weather }) => {
    draw();
    banner.innerHTML = `<b>Ngày ${day}</b><span>${weatherText(weather)}</span>`;
    banner.hidden = false;
    banner.classList.remove('show');
    void banner.offsetWidth; // chạy lại animation
    banner.classList.add('show');
    clearTimeout(hideTimer);
    hideTimer = setTimeout(() => { banner.hidden = true; }, BANNER_MS);
  });
  game.on('weatherChanged', draw);
  draw();
}
