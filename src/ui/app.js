// Giao diện chính (Agent B). B-01: khung cảnh 6 khu.
import { buildScene } from './scene.js';
import { plotSVG } from './sprites.js';

export function mountUI(root, { game }) {
  const ui = buildScene(root);
  game.state.plots.forEach((p, i) => { ui.plotEls[i].innerHTML = plotSVG({ state: p.unlocked ? 'empty' : 'locked' }); });
}
