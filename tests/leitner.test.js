// C-04: logic Leitner, kiểm thống kê với rng gieo hạt.
import { readFileSync } from 'node:fs';
import { check, near } from './lib.js';
import { setSeed } from '../src/core/rng.js';
import { newVocabState, pickWord, recordAnswer, makeChoices, deckOf, masteredCount, vocabStats } from '../src/vocab/leitner.js';

const load = (lv) => JSON.parse(readFileSync(new URL(`../data/vocab/${lv}.json`, import.meta.url), 'utf8'));
const all = ['a1', 'a2', 'b1', 'b2'].flatMap(load);
const a1 = all.filter((w) => deckOf(w) === 'A1');

// Trạng thái có các từ đầu tiên đã gặp, từ thứ i ở hộp boxOf(i).
const withSeen = (n, boxOf = () => 1) => ({
  ...newVocabState(),
  boxes: Object.fromEntries(a1.slice(0, n).map((w, i) => [w.id, boxOf(i)])),
});
const share = (state, trials, isHit) => {
  let hit = 0;
  for (let i = 0; i < trials; i++) if (isHit(pickWord(a1, state))) hit++;
  return hit / trials;
};

setSeed(1);
check('chưa gặp từ nào → từ mới', share(newVocabState(), 500, (w) => !w.id.startsWith('x')) === 1);
const nine = withSeen(9);
check('mới gặp 9 từ → 100% từ mới', share(nine, 2000, (w) => !nine.boxes[w.id]) === 1);

setSeed(2);
const twenty = withSeen(20);
const review = share(twenty, 20_000, (w) => twenty.boxes[w.id]);
check('đủ 10 từ → khoảng 70% từ cũ', near(review, 0.7, 0.015), `thực tế ${review}`);

setSeed(3);
{
  // 10 từ, mỗi hộp 2 từ → tỉ lệ chọn mỗi hộp = trọng số / 15
  const st = withSeen(10, (i) => (i % 5) + 1);
  const all5 = a1.slice(0, 10);
  const counts = [0, 0, 0, 0, 0];
  let reviews = 0;
  for (let i = 0; i < 30_000; i++) {
    const w = pickWord(all5, st);
    counts[st.boxes[w.id] - 1]++;
    reviews++;
  }
  const ok = [5, 4, 3, 2, 1].every((wt, b) => near(counts[b] / reviews, wt / 15, 0.012));
  check('từ cũ chọn theo trọng số 5:4:3:2:1', ok, counts.join(','));
}

{
  let st = newVocabState();
  const id = a1[0].id;
  st = recordAnswer(st, id, true);
  check('đúng lần đầu → hộp 2', st.boxes[id] === 2);
  for (let i = 0; i < 10; i++) st = recordAnswer(st, id, true);
  check('đúng nhiều lần → tối đa hộp 5', st.boxes[id] === 5);
  check('masteredCount đếm từ hộp 5', masteredCount(a1, st) === 1);
  const before = st;
  st = recordAnswer(st, id, false);
  check('sai → về hộp 1', st.boxes[id] === 1);
  check('recordAnswer không sửa state cũ', before.boxes[id] === 5 && before.retry.length === 0);
}

setSeed(4);
{
  // Từ vừa sai quay lại sau đúng 2 câu khác
  let st = withSeen(30, () => 3);
  const wrong = a1[5].id;
  st = recordAnswer(st, wrong, false);
  const order = [];
  for (let i = 0; i < 3; i++) {
    const w = pickWord(a1, st);
    order.push(w.id);
    st = recordAnswer(st, w.id, true);
  }
  check('từ vừa sai quay lại ở câu thứ 3', order[2] === wrong && !order.slice(0, 2).includes(wrong), order.join(' '));
  check('không hỏi lại ngay từ vừa hỏi', (() => {
    let s = withSeen(20);
    for (let i = 0; i < 500; i++) {
      const w = pickWord(a1, s);
      if (w.id === s.last) return false;
      s = recordAnswer(s, w.id, true);
    }
    return true;
  })());
}

setSeed(5);
{
  const deckMap = Object.fromEntries(all.map((w) => [w.vi + deckOf(w) + w.pos, w]));
  let allOk = true;
  for (const word of all) {
    const opts = makeChoices(word, all);
    const others = opts.filter((o) => o !== word.vi);
    const good = opts.length === 4 && new Set(opts).size === 4 && opts.includes(word.vi) && others.length === 3 &&
      others.every((vi) => deckMap[vi + deckOf(word) + word.pos]);
    if (!good) { allOk = false; console.log('  lỗi đáp án:', word.id, opts); break; }
  }
  check('mọi từ có 4 đáp án: đúng + 3 nhiễu cùng bộ, cùng từ loại', allOk);
  const word = a1.find((w) => w.vi === 'biết (thông tin)');
  let leak = false;
  for (let i = 0; i < 300; i++) if (makeChoices(word, all).some((o) => o === 'biết (kỹ năng)' || o === 'quen biết')) leak = true;
  check('không lấy nghĩa gần ("biết" / "quen biết") làm đáp án nhiễu', !leak);
  let firstPos = [0, 0, 0, 0];
  for (let i = 0; i < 8000; i++) firstPos[makeChoices(a1[0], all).indexOf(a1[0].vi)]++;
  check('vị trí đáp án đúng phân bố đều', firstPos.every((n) => near(n / 8000, 0.25, 0.02)), firstPos.join(','));
}

{
  const byDeck = { A1: a1.slice(0, 3), A2: all.filter((w) => deckOf(w) === 'A2').slice(0, 2) };
  const st = { ...newVocabState(), boxes: { [a1[0].id]: 5, [a1[1].id]: 2, [byDeck.A2[0].id]: 5, 'b1-001': 3 } };
  const s = vocabStats(byDeck, st);
  check('vocabStats: đã thuộc theo bộ và tổng', s.decks[0].mastered === 1 && s.decks[1].mastered === 1 && s.mastered === 2 && s.total === 5);
  check('vocabStats: số từ đã gặp theo bộ', s.decks[0].seen === 2 && s.decks[1].seen === 1);
  check('vocabStats: phân bố 5 hộp chỉ tính từ trong các bộ được truyền', s.boxes.join() === '0,1,0,0,2');
}
