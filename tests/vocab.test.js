// C-03: data/vocab/*.json đủ trường, không trùng, pinyin có dấu thanh, không có chữ giản thể phổ biến.
import { readFileSync } from 'node:fs';
import { check } from './lib.js';

const LEVELS = ['a1', 'a2', 'b1', 'b2'];
const POS = ['N', 'V', 'Adj', 'Adv', 'Pron', 'Num', 'M', 'Prep', 'Conj'];
// Chữ giản thể thông dụng mà dạng phồn thể khác hẳn (không gồm chữ có ở cả hai bộ như 里, 干, 后, 几).
const SIMPLIFIED = '们这个来时会为说对国过还发经没现学问么点样长门开关见东车书买卖电话钱饭鸡鱼鸟马语读写听觉认识让请谢欢爱乐难从边头气热亲妈儿两万岁钟号师务员医药飞机场远银铁动运体视节张条块双无应该当实际结业产农华汉记忆报纸红绿蓝黄饺饮饿净脏旧级题练习复试错历数课词帮给专网络邮戏园脑闹们进还样贵颜笔视讲轻险环济论顾选举权义产质势设软据观价现录统检较';
const TONE = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/;
const PINYIN = /^[a-zāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜü ']+$/;

const decks = Object.fromEntries(LEVELS.map((lv) =>
  [lv, JSON.parse(readFileSync(new URL(`../data/vocab/${lv}.json`, import.meta.url), 'utf8'))]));
const all = Object.values(decks).flat();

for (const [lv, words] of Object.entries(decks)) {
  check(`${lv}: khoảng 500 từ (ít nhất 495, Q19)`, words.length >= 495, `có ${words.length}`);
  check(`${lv}: id dạng ${lv}-001 theo thứ tự`, words.every((w, i) => w.id === `${lv}-${String(i + 1).padStart(3, '0')}`));
  check(`${lv}: đủ trường, đúng kiểu`, words.every((w) =>
    ['id', 'hanzi', 'pinyin', 'vi', 'pos'].every((k) => typeof w[k] === 'string' && w[k].trim() === w[k] && w[k])));
  check(`${lv}: từ loại hợp lệ`, words.every((w) => POS.includes(w.pos)));
  const posCount = {};
  for (const w of words) posCount[w.pos] = (posCount[w.pos] ?? 0) + 1;
  check(`${lv}: mỗi từ loại có ít nhất 4 từ (đủ 3 đáp án nhiễu)`, Object.values(posCount).every((n) => n >= 4), JSON.stringify(posCount));
  check(`${lv}: không trùng nghĩa`, new Set(words.map((w) => w.vi)).size === words.length);
}

check('không trùng id giữa các bộ', new Set(all.map((w) => w.id)).size === all.length);
check('không trùng chữ Hán giữa các bộ', new Set(all.map((w) => w.hanzi)).size === all.length);
check('hanzi chỉ gồm chữ Hán', all.every((w) => /^\p{Script=Han}+$/u.test(w.hanzi)));
const bad = all.filter((w) => [...w.hanzi].some((ch) => SIMPLIFIED.includes(ch)));
check('không có chữ giản thể phổ biến', bad.length === 0, bad.map((w) => w.hanzi).join(' '));
const badPinyin = all.filter((w) => !PINYIN.test(w.pinyin) || !TONE.test(w.pinyin));
check('pinyin chữ thường, có dấu thanh, không dùng số', badPinyin.length === 0, badPinyin.map((w) => w.id).join(' '));
// Dấu cách đôi hay ở đầu/cuối, và dấu ' chỉ đứng trước âm tiết bắt đầu bằng a, e, o (xi'ān, dá'àn)
const badSep = all.filter((w) => /\s{2}|^\s|\s$|^'|'$|''/.test(w.pinyin) || /'(?![aeoāáǎàēéěèōóǒò])/.test(w.pinyin));
check("pinyin không có khoảng trắng thừa, dấu ' đúng chỗ", badSep.length === 0, badSep.map((w) => `${w.id}=${w.pinyin}`).join(' '));
// Mỗi chữ Hán ứng với một âm tiết: số âm tiết có dấu không vượt quá số chữ.
const SYLLABLE = /[bcdfghjklmnpqrstwxyz]*[aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]+(?:ng|n(?![aeiouüāáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ])|r(?![aeiou]))?/g;
const badCount = all.filter((w) => (w.pinyin.match(SYLLABLE) ?? []).length !== [...w.hanzi].length);
check('số âm tiết pinyin bằng số chữ Hán', badCount.length === 0, badCount.map((w) => `${w.hanzi}=${w.pinyin}`).join(' '));
// Mỗi âm tiết có nhiều nhất một dấu thanh
const SYL_MARKS = /[āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]/g;
const multiMark = all.filter((w) => (w.pinyin.match(SYLLABLE) ?? []).some((syl) => (syl.match(SYL_MARKS) ?? []).length > 1));
check('mỗi âm tiết pinyin có nhiều nhất một dấu thanh', multiMark.length === 0, multiMark.map((w) => `${w.id}=${w.pinyin}`).join(' '));
