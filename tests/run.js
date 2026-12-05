// Chạy toàn bộ test: node tests/run.js
import { summary } from './lib.js';

await import('./core.test.js');

process.exit(summary() ? 1 : 0);
