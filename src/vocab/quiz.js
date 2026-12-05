// Câu hỏi từ vựng (GDD: Học từ vựng). Đọc game.state.vocab, ghi bằng game.setVocabState.
import { game } from '../core/game.js';
import { QUIZ } from '../core/config.js';
import { newVocabState, pickWord, recordAnswer, makeChoices, vocabStats } from './leitner.js';

const deckCache = new Map(); // 'A1' → Word[]
let vocab = null; // VocabState, nạp từ game.state.vocab lần đầu dùng
let pending = null; // Promise của câu hỏi đang mở

/** State đã lưu có thể cũ hoặc hỏng: lấy phần dùng được, còn lại theo mặc định. */
function current() {
  if (vocab) return vocab;
  const saved = game.state.vocab;
  const base = newVocabState();
  const decks = Array.isArray(saved?.decks) ? saved.decks.filter((d) => QUIZ.decks.includes(d)) : [];
  vocab = {
    decks: decks.length ? decks : base.decks,
    boxes: saved?.boxes && typeof saved.boxes === 'object' ? saved.boxes : base.boxes,
    retry: Array.isArray(saved?.retry) ? saved.retry : base.retry,
    last: typeof saved?.last === 'string' ? saved.last : null,
  };
  return vocab;
}

function save(next) {
  vocab = next;
  game.setVocabState(next);
}

/** @returns {string[]} các bộ đang luyện */
export const getDecks = () => [...current().decks];

/** @param {string[]} decks tập con khác rỗng của QUIZ.decks; giá trị lạ bị bỏ qua */
export function setDecks(decks) {
  const valid = QUIZ.decks.filter((d) => decks.includes(d));
  if (valid.length) save({ ...current(), decks: valid });
}

async function loadDeck(deck) {
  if (!deckCache.has(deck)) {
    const res = await fetch(new URL(`../../data/vocab/${deck.toLowerCase()}.json`, import.meta.url));
    if (!res.ok) throw new Error(`Không tải được bộ từ ${deck} (${res.status})`);
    deckCache.set(deck, await res.json());
  }
  return deckCache.get(deck);
}

let cssAdded = false;
function addCss() {
  if (cssAdded) return;
  cssAdded = true;
  const link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = new URL('./quiz.css', import.meta.url).href;
  document.head.append(link);
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

/** Hiện câu hỏi, chỉ resolve khi trả lời đúng. @returns {Promise<{ firstTry: boolean }>} */
export function askQuiz() {
  pending ??= runQuiz().finally(() => { pending = null; });
  return pending;
}

async function runQuiz() {
  addCss();
  const words = (await Promise.all(current().decks.map(loadDeck))).flat();
  const all = [...deckCache.values()].flat();

  const overlay = el('div', 'fl-quiz');
  const card = el('div', 'fl-quiz__card');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'fl-quiz-hanzi');
  const label = el('p', 'fl-quiz__label', 'Chọn nghĩa đúng');
  const hanzi = el('p', 'fl-quiz__hanzi');
  hanzi.id = 'fl-quiz-hanzi';
  hanzi.lang = 'zh-Hant';
  const pinyin = el('p', 'fl-quiz__pinyin');
  const choices = el('div', 'fl-quiz__choices');
  const feedback = el('p', 'fl-quiz__feedback');
  feedback.setAttribute('aria-live', 'polite');
  card.append(label, hanzi, pinyin, choices, feedback);
  overlay.append(card);
  const prevFocus = document.activeElement;
  document.body.append(overlay);

  let firstTry = true;
  try {
    for (;;) {
      const word = pickWord(words, current());
      const right = await askOne(word, makeChoices(word, all), { hanzi, pinyin, choices, feedback });
      save(recordAnswer(current(), word.id, right));
      if (right) return { firstTry };
      firstTry = false;
    }
  } finally {
    overlay.remove();
    prevFocus?.focus?.();
  }
}

/** Một từ: chờ người chơi chọn. Sai thì hiện đáp án đúng QUIZ.revealMs rồi trả false. */
function askOne(word, options, { hanzi, pinyin, choices, feedback }) {
  hanzi.textContent = word.hanzi;
  pinyin.textContent = word.pinyin;
  feedback.textContent = '';
  const buttons = options.map((vi, i) => {
    const b = el('button', 'fl-quiz__choice', vi);
    b.type = 'button';
    b.setAttribute('aria-keyshortcuts', String(i + 1));
    return b;
  });
  choices.replaceChildren(...buttons);
  buttons[0].focus();

  return new Promise((resolve) => {
    const onKey = (e) => {
      const b = buttons[Number(e.key) - 1];
      if (b && !b.disabled) b.click();
    };
    document.addEventListener('keydown', onKey);
    buttons.forEach((b) => b.addEventListener('click', () => {
      document.removeEventListener('keydown', onKey);
      buttons.forEach((x) => { x.disabled = true; });
      const right = b.textContent === word.vi;
      buttons.find((x) => x.textContent === word.vi).classList.add('is-right');
      if (right) return resolve(true);
      b.classList.add('is-wrong');
      feedback.textContent = `${word.hanzi} (${word.pinyin}) nghĩa là “${word.vi}”`;
      setTimeout(() => resolve(false), QUIZ.revealMs);
    }));
  });
}

let statsOpen = null; // Promise của màn hình thống kê đang mở

/** Mở màn hình thống kê từ vựng. @returns {Promise<void>} resolve khi đóng */
export function openVocabStats() {
  statsOpen ??= runStats().finally(() => { statsOpen = null; });
  return statsOpen;
}

async function runStats() {
  addCss();
  const byDeck = Object.fromEntries(await Promise.all(QUIZ.decks.map(async (d) => [d, await loadDeck(d)])));
  const stats = vocabStats(byDeck, current());
  const active = current().decks;

  const overlay = el('div', 'fl-quiz');
  const card = el('div', 'fl-quiz__card fl-stats');
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-modal', 'true');
  card.setAttribute('aria-labelledby', 'fl-stats-title');
  const title = el('h2', 'fl-stats__title', 'Thống kê từ vựng');
  title.id = 'fl-stats-title';

  const table = el('table', 'fl-stats__table');
  const head = el('tr');
  ['Bộ', 'Đã gặp', 'Đã thuộc'].forEach((t) => head.append(el('th', '', t)));
  const rows = stats.decks.map((d) => {
    const tr = el('tr', active.includes(d.deck) ? 'is-active' : '');
    tr.append(el('td', '', active.includes(d.deck) ? `${d.deck} •` : d.deck), el('td', '', String(d.seen)), el('td', '', `${d.mastered}/${d.total}`));
    return tr;
  });
  const foot = el('tr', 'fl-stats__total');
  foot.append(el('td', '', 'Tổng'), el('td', '', String(stats.decks.reduce((a, d) => a + d.seen, 0))), el('td', '', `${stats.mastered}/${stats.total}`));
  table.append(head, ...rows, foot);

  const boxTitle = el('p', 'fl-quiz__label', 'Số từ trong 5 hộp ôn tập (hộp 5 = đã thuộc)');
  const boxes = el('div', 'fl-stats__boxes');
  const most = Math.max(1, ...stats.boxes);
  stats.boxes.forEach((n, i) => {
    const col = el('div', 'fl-stats__box');
    const bar = el('div', 'fl-stats__bar');
    bar.style.height = `${Math.round((n / most) * 100)}%`;
    col.append(el('span', 'fl-stats__count', String(n)), bar, el('span', 'fl-stats__boxname', `Hộp ${i + 1}`));
    col.setAttribute('aria-label', `Hộp ${i + 1}: ${n} từ`);
    boxes.append(col);
  });

  const streak = el('p', 'fl-stats__streak', `Chuỗi đúng hiện tại: ${game.state.quizStreak}`);
  const note = el('p', 'fl-quiz__label', '• bộ đang luyện');
  const close = el('button', 'fl-quiz__choice fl-stats__close', 'Đóng');
  close.type = 'button';
  card.append(title, table, note, boxTitle, boxes, streak, close);
  overlay.append(card);
  const prevFocus = document.activeElement;
  document.body.append(overlay);
  close.focus();

  let onKey;
  await new Promise((resolve) => {
    onKey = (e) => { if (e.key === 'Escape') resolve(); };
    document.addEventListener('keydown', onKey);
    close.addEventListener('click', resolve);
    overlay.addEventListener('click', (e) => { if (e.target === overlay) resolve(); });
  });
  document.removeEventListener('keydown', onKey);
  overlay.remove();
  prevFocus?.focus?.();
}
