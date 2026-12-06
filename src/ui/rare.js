// Thông báo hạt hiếm 3 mức theo sự kiện `rareSeed` (GDD: Thông báo khi có hạt hiếm).
// glow: viền sáng trên băng chuyền · toast: thông báo góc · fullscreen: hiệu ứng toàn màn hình + âm thanh.
import { seedSVG } from './sprites.js';
import { toast, fmt } from './widgets.js';
import { tierOdds } from '../core/odds.js';
import { rarityOf } from '../data/rarity.js';
import { PLANTS } from '../data/plants.js';

const FULLSCREEN_MS = 4500;
let audio = null;

// Trình duyệt chỉ cho phát âm thanh sau một lần người chơi chạm/bấm: tạo AudioContext ở lần chạm đầu.
function unlockAudio() {
  if (!audio) {
    const Ctx = window.AudioContext || window.webkitAudioContext;
    if (!Ctx) return;
    audio = new Ctx();
  }
  if (audio.state === 'suspended') audio.resume();
}

/** Chuông lấp lánh tự tổng hợp: rải hợp âm Đô trưởng đi lên rồi một nốt cao ngân dài. */
function playChime() {
  if (!audio || audio.state !== 'running') return;
  const t0 = audio.currentTime;
  const master = audio.createGain();
  master.gain.value = 0.18;
  master.connect(audio.destination);
  const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98, 2093];
  notes.forEach((f, i) => {
    const t = t0 + i * 0.09;
    const last = i === notes.length - 1;
    for (const [type, mul, vol] of [['triangle', 1, 1], ['sine', 2, 0.35]]) {
      const osc = audio.createOscillator();
      const g = audio.createGain();
      osc.type = type;
      osc.frequency.value = f * mul;
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.015);
      g.gain.exponentialRampToValueAtTime(0.001, t + (last ? 1.6 : 0.5));
      osc.connect(g).connect(master);
      osc.start(t);
      osc.stop(t + (last ? 1.7 : 0.6));
    }
  });
}

function showFullscreen(tier, level) {
  document.querySelector('.rare-full')?.remove();
  const odds = tierOdds(level)[tier - 1];
  const el = document.createElement('button');
  el.className = 'rare-full';
  el.setAttribute('aria-label', 'Đóng thông báo');
  el.innerHTML = `<div class="burst"></div><div class="big-seed">${seedSVG(tier)}</div><h2></h2><p></p><p><small>Bấm để đóng</small></p>`;
  el.querySelector('h2').textContent = `Hạt giống ${PLANTS[tier - 1].name}!`;
  el.querySelector('p').textContent = `${rarityOf(tier).name} · bậc #${tier} · khoảng 1 trên ${fmt(1 / odds)} hạt ở cấp ${level}`;
  const close = () => { el.classList.add('out'); setTimeout(() => el.remove(), 400); };
  el.addEventListener('click', close);
  setTimeout(close, FULLSCREEN_MS);
  document.body.append(el);
}

/**
 * Lắng nghe `rareSeed` và hiện thông báo đúng mức.
 * @param {{ on: Function, state: { tree: { level: number } } }} game
 * @param {{ seedEl?: (seedId: number) => HTMLElement | undefined }} [opts] tìm nút hạt trên băng chuyền
 * @returns {() => void} hủy đăng ký
 */
export function mountRare(game, { seedEl } = {}) {
  document.addEventListener('pointerdown', unlockAudio);
  document.addEventListener('keydown', unlockAudio);
  return game.on('rareSeed', ({ seed, tier, level }) => {
    seedEl?.(seed.id)?.classList.add('glow');
    if (level === 'glow') return;
    toast(`Hạt giống ${PLANTS[tier - 1].name} (${rarityOf(tier).name}) đã xuất hiện`, 'rare', seedSVG(tier));
    if (level === 'fullscreen') {
      showFullscreen(tier, game.state.tree.level);
      playChime();
    }
  });
}
