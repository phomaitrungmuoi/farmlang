// Chọn từ theo 5 hộp Leitner và tạo đáp án nhiễu (GDD: Học từ vựng). Logic thuần, không đụng DOM.
import { QUIZ } from '../core/config.js';
import { random, pickWeighted } from '../core/rng.js';

const MAX_BOX = QUIZ.boxWeights.length;
const RETRY_AFTER = 2; // từ vừa sai quay lại sau 2 câu khác
const CHOICES = 4;

/**
 * @typedef {{ id: string, hanzi: string, pinyin: string, vi: string, pos: string }} Word
 * @typedef {{ decks: string[], boxes: Record<string, number>, retry: { id: string, wait: number }[], last: string|null }} VocabState
 */

/** @returns {VocabState} */
export const newVocabState = () => ({ decks: ['A1'], boxes: {}, retry: [], last: null });

/** Bộ của một từ, lấy từ id: 'a2-015' → 'A2'. */
export const deckOf = (word) => word.id.split('-')[0].toUpperCase();

/**
 * Chọn từ cho câu hỏi kế tiếp.
 * @param {Word[]} words các từ của những bộ đang luyện
 * @param {VocabState} state
 * @returns {Word}
 */
export function pickWord(words, state, rnd = random) {
  const retry = state.retry.find((r) => r.wait <= 0 && words.some((w) => w.id === r.id));
  if (retry) return words.find((w) => w.id === retry.id);

  const notLast = (w) => w.id !== state.last || words.length === 1;
  const seen = words.filter((w) => state.boxes[w.id] && notLast(w));
  const unseen = words.filter((w) => !state.boxes[w.id]);
  const seenTotal = words.filter((w) => state.boxes[w.id]).length;
  const wantReview = seenTotal >= QUIZ.minSeenForReview && rnd() < QUIZ.reviewShare;

  if (unseen.length && (!wantReview || !seen.length)) return unseen[Math.floor(rnd() * unseen.length)];
  const pool = seen.length ? seen : words;
  return pool[pickWeighted(pool.map((w) => QUIZ.boxWeights[(state.boxes[w.id] ?? 1) - 1]), rnd)];
}

/**
 * Ghi kết quả một lần trả lời. Đúng lên một hộp (tối đa 5), sai về hộp 1 và quay lại sớm.
 * @returns {VocabState} state mới
 */
export function recordAnswer(state, wordId, correct) {
  const box = correct ? Math.min(MAX_BOX, (state.boxes[wordId] ?? 1) + 1) : 1;
  const retry = state.retry
    .filter((r) => r.id !== wordId)
    .map((r) => ({ ...r, wait: r.wait - 1 }));
  return {
    ...state,
    boxes: { ...state.boxes, [wordId]: box },
    retry: correct ? retry : [...retry, { id: wordId, wait: RETRY_AFTER }],
    last: wordId,
  };
}

// Hai nghĩa "gần nhau" nếu các tiếng của một nghĩa (bỏ phần trong ngoặc) nằm trọn trong nghĩa kia:
// "biết (kỹ năng)" / "quen biết", "hai" / "hai (trước lượng từ)".
const senses = (vi) => vi.replace(/\s*\(.*?\)/g, '').split(',').map((s) => s.trim().split(/\s+/));
const within = (a, b) => a.every((t) => b.includes(t));
const close = (a, b) => senses(a).some((x) => senses(b).some((y) => within(x, y) || within(y, x)));

/**
 * 4 đáp án đã xáo: nghĩa đúng và 3 nghĩa nhiễu cùng bộ, cùng từ loại, không gần nghĩa.
 * @param {Word} word
 * @param {Word[]} allWords mọi từ (mọi bộ)
 * @returns {string[]}
 */
export function makeChoices(word, allWords, rnd = random) {
  const deck = deckOf(word);
  const pool = allWords.filter((w) => w.pos === word.pos && deckOf(w) === deck && !close(w.vi, word.vi));
  const picked = [];
  while (picked.length < CHOICES - 1 && pool.length) {
    const [w] = pool.splice(Math.floor(rnd() * pool.length), 1);
    if (!picked.some((vi) => close(vi, w.vi))) picked.push(w.vi);
  }
  const options = [word.vi, ...picked];
  for (let i = options.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [options[i], options[j]] = [options[j], options[i]];
  }
  return options;
}

/** Số từ đã thuộc (hộp 5) trong danh sách. */
export const masteredCount = (words, state) => words.filter((w) => state.boxes[w.id] === MAX_BOX).length;

/**
 * Số liệu cho màn hình thống kê.
 * @param {Record<string, Word[]>} wordsByDeck { A1: [...], ... }
 * @param {VocabState} state
 * @returns {{ decks: { deck: string, total: number, seen: number, mastered: number }[], boxes: number[], total: number, mastered: number }}
 */
export function vocabStats(wordsByDeck, state) {
  const boxes = Array(MAX_BOX).fill(0);
  const decks = Object.entries(wordsByDeck).map(([deck, words]) => {
    let seen = 0;
    for (const w of words) {
      const box = state.boxes[w.id];
      if (!box) continue;
      seen += 1;
      boxes[box - 1] += 1;
    }
    return { deck, total: words.length, seen, mastered: masteredCount(words, state) };
  });
  return {
    decks,
    boxes,
    total: decks.reduce((a, d) => a + d.total, 0),
    mastered: decks.reduce((a, d) => a + d.mastered, 0),
  };
}
