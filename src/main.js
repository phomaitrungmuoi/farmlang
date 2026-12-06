import { game } from './core/game.js';
import { mountUI } from './ui/app.js';
import { askQuiz } from './vocab/quiz.js';

const { offlineMs } = game.load();
mountUI(document.getElementById('app'), { game, askQuiz, offlineMs });
game.start();
