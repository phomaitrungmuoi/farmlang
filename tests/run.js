// Chạy toàn bộ test: node tests/run.js
import { summary } from './lib.js';

await import('./core.test.js');
await import('./data.test.js');
await import('./vocab.test.js');
await import('./leitner.test.js');
await import('./game.test.js');
await import('./world.test.js');

process.exit(summary() ? 1 : 0);
