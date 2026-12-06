# FarmLangJob

Mốc hiện tại: **M3** (M1 xong 2026-12-06, M2 xong 2026-12-06) · Link chơi: https://phomaitrungmuoi.github.io/farmlang/ · Repo: https://github.com/phomaitrungmuoi/farmlang

Luật chơi và mọi con số: `docs/GDD.md` (chỉ đọc, không ai sửa). File này là nơi duy nhất ghi task, trạng thái và quyết định.

## Trạng thái
[ ] chưa làm · [~] đang làm · [r] chờ merge · [x] xong · [!] bị chặn (ghi lý do)

## Vùng sở hữu
| Đường dẫn | Phụ trách |
| --- | --- |
| index.html, src/main.js, src/core/, .nojekyll, .gitignore, README.md | A |
| src/ui/, assets/, styles/ | B |
| src/vocab/, src/data/, data/vocab/, tests/ | C |
| docs/ | Chỉ đọc, không ai sửa |
| FarmLangJob.md | Cả ba, theo Quy trình git |

`src/ui/app.js`, `src/vocab/quiz.js`, `styles/main.css` và `tests/run.js` hiện là khung tạm do A tạo để site chạy được. Chủ vùng cứ thay toàn bộ.

## Hướng đồ họa và bố cục

**Bố cục**: theo `docs/layout-wireframe.png` (bản vẽ của người dùng).
- Trên cùng: một dãy cửa hàng chạy ngang (quầy bán, nâng cấp cây đại thụ, hộp mèo, trang phục), vẽ như các quầy gỗ có mái hiên.
- Góc trái trên: thùng ủ phân.
- Bên trái: khu **vườn**, tức trại cá nhân, có 7 chỗ đặt cây và mèo đi lại. Mép trái của vườn là **nhà kho**.
- Giữa và bên phải: lưới **12 ô đất**, 4 cột × 3 hàng. Ô chưa mở hiện ổ khóa kèm giá mở.
- Dưới cùng: **băng chuyền** chạy ngang hết chiều rộng. Hạt chạy từ phải sang trái. **Cây đại thụ** ở góc phải dưới, đè lên đầu băng chuyền, cạnh cây có thanh bảo hiểm 12 phút và bảng xác suất.
- Màn hình hẹp (380px): giữ thứ tự từ trên xuống (cửa hàng → thùng phân và ô đất → vườn và kho → băng chuyền và cây đại thụ). B tự chọn cách thu gọn, ví dụ cảnh cuộn dọc với băng chuyền và cây đại thụ ghim ở đáy.

**Phong cách**: người dùng gửi 3 ảnh tham khảo, để ở `.refs/` (chỉ có trên máy, gitignore, không commit vì là ảnh có bản quyền). B mở bằng công cụ đọc ảnh.
- Góc nhìn 3/4 từ trên xuống (camera nghiêng khoảng 45–60°). Mặt đất nhìn từ trên. Vật thể (cây, thùng, quầy, hàng rào) thấy cả đỉnh lẫn mặt trước, bóng đổ mềm phía dưới. Lưới thẳng hàng với màn hình, không phải isometric xoay 45°.
- Ấm cúng, khối bo tròn mập mạp, màu ấm bão hòa vừa phải, ánh sáng chiều muộn. Viền tối mềm (nâu đậm, không đen tuyệt đối), chi tiết nhỏ rải rác (hoa dại, chậu cây, đống rơm, gốc cây làm ghế, lối lát gạch, hàng rào gỗ, luống đất có viền gỗ).
- Bảng màu gợi ý: đất #8a5a3b / #a8703f · cỏ #5e8a3a / #7fae4a · gạch lối đi #c46a4a · gỗ #b07a43 / #7a4d2b · nhấn tím #8e5fd6 · vàng #f2c94c · ngọc #3fb7a8.
- Chỉ lấy cảm giác chung (góc nhìn, độ ấm, độ mập). Tự vẽ toàn bộ bằng SVG/CSS. Không sao chép nhân vật, công trình hay chi tiết đặc trưng của game nào.

## Hợp đồng module

### Quy tắc chung
- UI (B) và từ vựng (C) **chỉ đọc** `game.state`, không bao giờ ghi. Mọi thay đổi đi qua hàm hành động.
- Mọi hàm hành động trả về `{ ok: true, ...kết quả }` hoặc `{ ok: false, error: '<mã>' }`. Thông báo tiếng Việt của từng mã có trong `ERROR_TEXT` (export từ `src/core/game.js`).
- Được import hàm thuần: `src/core/config.js` (hằng số), `src/core/odds.js` (`tierOdds`, `pityOdds`, `fertilizerOdds`), `src/core/economy.js` (`plantPrice`, `producePrice`, `upgradeCost`, `plotCost`, `growMs`, `storageUpgradeCost`, `priceMultiplier`, `hasFrostFire`, `quizReward`).
- Id dùng chung: đột biến `giant frost gold glow fire crystal nebula`; thời tiết `silt-rain hoarfrost golden-sun aurora drought hail meteor`; mèo `tabby black calico british persian siamese ragdoll mainecoon scottish bengal sphynx savannah`; ô trang phục `hair hat top bottom glasses`, món trang phục có id `${slot}-${hàng}` (ví dụ `hat-2` = Nón lá); cây và nông sản theo bậc 1–20. Thứ tự và số liệu xem `config.js`.

### Cấu trúc `game.state`
```js
{
  v: 1, savedAt: 1765000000000, nextId: 1,   // savedAt = epoch ms
  money: 0, quizStreak: 0,
  tree: { level: 1, spawnMs: 0, pityMs: 0 }, // pityMs: thời gian từ hạt bảo hiểm gần nhất (hạt hiếm cây tự thả không đặt lại, Q24); còn lại = PITY_MS - pityMs
  belt: [{ id, tier, ageMs }],               // vị trí trên băng chuyền = ageMs / BELT_MS (0 = ở cây, 1 = rơi)
  plots: [{ unlocked, crop: null | { tier, grownMs, growMs, weather, mutations } }],  // luôn 12 phần tử; chín khi grownMs >= growMs
  bag: [Item],                               // tối đa BAG_SLOTS ô
  storage: { upgrades: 0, items: [Item] },   // sức chứa = STORAGE.slots + upgrades·STORAGE.step, mỗi mèo trong kho chiếm 1 ô
  farm: { plants: [{ id, spot, tier, mutations, cycleMs }], cats: [catId] },  // đầy khi cycleMs >= FARM.cycleMs; spot 0..6 là chỗ trong vườn; cây thu vô hạn, rời vườn khi bị nhổ (Q18)
  cats: [{ id, type, affection, cooldowns: { pet, hug, brush }, pickMs }],  // mọi mèo đang có; con không nằm trong farm.cats là đang ở kho
  compost: { progress: 0 },                  // 0–99
  shrine: { level: 0 },                      // đền thờ (Q24): 0..SHRINE.maxLevel; tỉ lệ ngày có thời tiết = weatherChance(level)
  day: { index: 1, elapsedMs: 0, weather: null },  // đêm khi elapsedMs / DAY_MS >= NIGHT_START
  clothing: { owned: [], equipped: { hair: null, hat: null, top: null, bottom: null, glasses: null } },  // người chơi mới chưa có món nào (GDD không ghi đồ có sẵn)
  vocab: null,                               // của C, core chỉ lưu và nạp
  merchant: null,                            // thương nhân đang ở (Q20): { deals: [{ id, kind: 'trade', tier, count, done } | { id, kind: 'sell', tier, price, done }] }
}
// Item = { id, kind: 'seed'|'plant'|'produce'|'withered'|'fertilizer', tier (null với fertilizer), mutations: [id], count }
// Phân bón: mutations = [id đột biến của gói]. Món cùng kind + tier + bộ đột biến xếp chồng, tối đa STACK_MAX.
// Id của một chồng đồ giữ nguyên chừng nào chồng còn tồn tại.
```

### Hàm của `game` (`import { game, ERROR_TEXT } from './core/game.js'`)
| Hàm | Kết quả khi ok | Ghi chú |
| --- | --- | --- |
| `load()` | `{ offlineMs }` | Gọi một lần trong main.js trước khi mount UI |
| `start()` / `stop()` | | Chạy hoặc dừng vòng lặp |
| `save()` / `reset()` | | `reset` = chơi lại từ đầu (dùng trong cài đặt) |
| `on(event, handler)` | trả hàm hủy đăng ký | |
| `setVocabState(obj)` | | Đường ghi duy nhất của C vào `state.vocab` |
| `pickSeed(seedId)` | `{ to }` | Vào túi, túi đầy thì vào kho, kho đầy thì vào thùng phân |
| `plant(plotIndex, stackId, opts)` | | `opts = { check?, firstTry? }` |
| `harvestPlot(plotIndex, opts)` | `{ item }` | Túi đầy → `bag-full` |
| `sell(stackId, count = 1)` | `{ earned }` | Bán cây hoặc nông sản |
| `moveToFarm(stackId, { spot? })` | `spot-busy`, `bad-spot` | Đặt 1 cây từ túi vào chỗ `spot` (0..6) của vườn; bỏ `spot` thì vào chỗ trống đầu tiên |
| `uprootFarm(farmPlantId)` → `{ ok, item }` | `not-found`, `bag-full` | Nhổ cây trong vườn về túi (túi đầy thì vào kho), giữ bậc và đột biến; chỗ đó trống lại. Không hỏi từ vựng |
| `harvestFarmAll(opts)` | `{ items }` | Thu mọi cây đã đầy |
| `upgradeTree()` / `buyPlot()` | | `buyPlot` mở ô khóa đầu tiên |
| `compost(stackId, count, { confirmed })` | `{ made }` | Có hạt #8+ mà chưa `confirmed` → `need-confirm` |
| `applyFertilizer(fertStackId, target)` | | `target = { plot } \| { stackId } \| { farmPlantId }` |
| `buyCatBox()` | `{ cat }` | |
| `placeCat(catId, inFarm)` / `interactCat(catId, kind)` / `sellCat(catId)` | | `kind = 'pet' \| 'hug' \| 'brush'` |
| `buyClothing(itemId)` / `equip(slot, itemId \| null)` | | |
| `moveItem(stackId, to, count?)` / `upgradeStorage()` | | `to = 'bag' \| 'storage'` |
| `upgradeShrine()` → `{ ok, level }` | `shrine-max`, `no-money` | Trừ `shrineCost(level)` xu, đền thờ lên 1 cấp (Q24). Không hỏi từ vựng |
| `merchantDeal(dealId)` → `{ ok, item }` | `no-merchant`, `not-found`, `deal-done`, `not-enough`, `no-money`, `bag-full` | Món đổi: lấy `count` hạt bậc `tier` (túi trước, kho sau), cho 1 hạt bậc `tier + 1`. Món bán: trừ `price` xu, cho 1 hạt bậc `tier`. Không hỏi từ vựng (Q20) |

**Số tính sẵn cho UI** (Q24): `pityMinTier(level)` và `weatherChance(shrineLevel)` trong `src/core/odds.js`; `shrineCost(level)` trong `src/core/economy.js`; hằng số `SHRINE` trong config.js. Bậc bảo hiểm thấp nhất giờ là `pityMinTier(game.state.tree.level)`, đừng dùng `PITY_MIN_TIER` để hiển thị nữa (đó chỉ là bậc ở cấp 1–99).

**Câu hỏi từ vựng.** `plant`, `harvestPlot` và `harvestFarmAll` nhận `opts`:
1. UI gọi hàm với `{ check: true }`. Hàm chỉ kiểm tra, không làm gì cả, trả `{ ok }` hoặc lỗi.
2. Nếu ok, UI gọi `await askQuiz()`.
3. UI gọi lại hàm với `{ firstTry }`.

Core tính chuỗi đúng và cộng xu thưởng (`quizReward`), chỉ khi hành động thành công.

### Sự kiện (`game.on`)
| Sự kiện | Dữ liệu |
| --- | --- |
| `seedSpawned` | `{ seed }` |
| `seedExpired` | `{ seed }` |
| `seedPicked` | `{ seed, by: 'player' \| catId, to: 'bag' \| 'storage' \| 'compost' }` (mèo chỉ ra `bag` hoặc `storage`, Q22) |
| `catsFull` | `{}` (mèo có hạt để nhặt nhưng túi và kho đều hết chỗ; báo 1 lần cho tới khi mèo nhặt lại được) |
| `rareSeed` | `{ seed, tier, level: 'glow' \| 'toast' \| 'fullscreen' }` |
| `plotReady` | `{ plot }` (chỉ số ô) |
| `farmReady` | `{ plantId }` |
| `weatherChanged` | `{ weather }` (id hoặc null) |
| `dayChanged` | `{ day, weather }` |
| `moneyChanged` | `{ money, delta }` |
| `inventoryChanged` | `{}` (túi, kho, trại hoặc mèo đổi) |
| `fertilizerMade` | `{ item }` |
| `merchantArrived` | `{ merchant }` (lúc trời vừa tối, khoảng 1/6 số đêm) |
| `merchantLeft` | `{}` (lúc trời sáng, sang ngày mới) |

UI tự vẽ lại theo `requestAnimationFrame` từ `game.state`, ví dụ vị trí hạt trên băng chuyền. Sự kiện dùng cho thông báo và hiệu ứng.

### Từ vựng (`src/vocab/quiz.js`, của C)
- `askQuiz(): Promise<{ firstTry: boolean }>`: tự hiện câu hỏi, chỉ resolve khi trả lời đúng.
- `getDecks(): string[]`, `setDecks(decks: string[])`: B gọi từ bảng cài đặt. Giá trị thuộc `QUIZ.decks`, mặc định `['A1']`.
- `openVocabStats()`: mở màn hình thống kê do C làm.
- Đọc `game.state.vocab` lúc gọi `askQuiz` lần đầu, ghi bằng `game.setVocabState`.
- CSS của quiz nằm trong `src/vocab/`, dùng biến CSS do B định nghĩa ở `styles/main.css` (kèm giá trị dự phòng). Lưu ý: `--text-light` là chữ sáng dùng trên nền tối, không phải chữ nhạt.

### Dữ liệu tĩnh (`src/data/*.js`, của C)
Chỉ có tên và mô tả. Mọi con số nằm trong `config.js`, khớp với dữ liệu theo id.
- `plants.js`: `PLANTS = [{ tier, name, group: 'common' | 'rare', produce }]` (20 phần tử).
- `mutations.js`: `MUTATION_INFO = { giant: { name, desc }, … }` và `FROSTFIRE_LABEL = 'Băng Hỏa'`.
- `weathers.js`: `WEATHER_INFO = { 'silt-rain': { name }, … }`.
- `cats.js`: `CAT_INFO = { tabby: { name }, … }`.
- `clothing.js`: `CLOTHING = [{ id, slot, row, name }]` (125 phần tử).

## Quy trình git
- Repo git local ở `/home/phomaitrungmuoi/FarmLang`, nhánh `main`. A làm việc trực tiếp trên `main` và là người duy nhất merge. Remote `origin` = https://github.com/phomaitrungmuoi/farmlang. Chỉ A push `main`; GitHub Pages tự triển khai từ `main` (thư mục gốc). B và C không cần push: A thấy nhánh của họ ngay trong repo chung.
- B và C mỗi người một git worktree **bên trong** thư mục repo (sandbox chỉ cho ghi trong thư mục này). A đã tạo sẵn:
  - B: `/home/phomaitrungmuoi/FarmLang/.worktrees/agent-b` (nhánh `agent-b`).
  - C: `/home/phomaitrungmuoi/FarmLang/.worktrees/agent-c` (nhánh `agent-c`).
- Tên và email tác giả commit đã được cấu hình cho repo. Không chạy `git config` (sandbox chặn ghi `.git/config`).
- Commit nhỏ trên nhánh của mình, message dạng `[B] B-03: mô tả ngắn`. Các worktree dùng chung một repo, nên A thấy nhánh ngay, không cần push.
- Lấy code mới của main về: trong worktree của mình chạy `git merge main`.
- **Sửa FarmLangJob.md**: chỉ sửa bản ở thư mục main (`/home/phomaitrungmuoi/FarmLang/FarmLangJob.md`), không sửa bản trong worktree. Đọc lại file ngay trước khi sửa, sửa ngắn, rồi commit ngay chỉ file này:
  `git -C /home/phomaitrungmuoi/FarmLang commit -m "[B] FarmLangJob: B-03 [r]" -- FarmLangJob.md`
  Không đụng file nào khác trong thư mục main. Nếu gặp `index.lock`, chờ vài giây rồi thử lại.
- A merge nhánh `agent-x` vào main khi: `node tests/run.js` qua, `index.html` chạy không lỗi console, và chỉ có file trong vùng của người đó thay đổi.
- Server local để thử: A dùng cổng 8000 (thư mục main), B dùng 8001 (`.worktrees/agent-b`), C dùng 8002 (`.worktrees/agent-c`).
- Báo cáo cho A: gửi tin cho session tên **A**.

## Task

### Agent A
- [x] A-01 Khung repo, config.js, odds.js, economy.js, game.js tạm · Phụ thuộc: — · Xong khi: `node tests/run.js` qua, index.html chạy không lỗi console
- [x] A-02 Viết FarmLangJob.md và giao việc cho B, C · Phụ thuộc: A-01 · Xong khi: B và C nhận tin
- [x] A-03 Lưu game: localStorage `farmlang-save-v1`, tự lưu mỗi 30 giây và khi đóng hoặc ẩn tab, offline tối đa 12 giờ, chống lùi giờ máy · Phụ thuộc: A-01 · Xong khi: reload giữ nguyên state; `savedAt` ở tương lai → offline = 0
- [x] A-04 Vòng lặp game: cây đại thụ 3 giây theo cấp, băng chuyền 30 giây và tối đa 10 hạt, bảo hiểm 12 phút, `rareSeed`, ngày 15 phút và thời tiết, tách tick trực tiếp với tick offline · Phụ thuộc: A-03 · Xong khi: các sự kiện bắn đúng; tab ẩn thì băng chuyền dừng còn ô đất vẫn lớn
- [x] A-05 Túi đồ (xếp chồng 99, tràn sang kho rồi thùng phân), `pickSeed`, `plant`/`harvestPlot` kèm `check`, tung đột biến khi cây lớn xong, `sell`, thưởng câu hỏi · Phụ thuộc: A-04 · Xong khi: chơi được vòng nhặt → trồng → thu → bán với UI tạm
- [x] A-06 Ghép UI của B và quiz của C vào main, triển khai GitHub Pages · Phụ thuộc: A-05, B-04, C-05, Q0 · Xong khi: link chơi chạy được vòng M1
- [x] A-07 Logic lõi M2 và M3 làm sớm: nâng cấp cây, mở ô, trại, thùng phân và phân bón, mèo, trang phục, nhà kho · Phụ thuộc: A-05 · Xong khi: mọi hàm trong hợp đồng chạy thật (A tự kiểm 30 trường hợp)
- [x] A-09 Chỉnh giá nâng cấp (`UPGRADE` trong config.js) để cây đại thụ đạt cấp 500 sau khoảng 30–40 giờ chơi liên tục, theo chiến lược tốt nhất của `tests/sim.js` (người dùng chọn, Q17) · Phụ thuộc: C-14

**Ghi chú cho B và C:** `game.js` giờ là bản thật, không còn dữ liệu giả (game mới có 0 xu, túi rỗng). Để thử nhanh trong console trình duyệt: `const { game } = await import('./src/core/game.js')`, rồi `game.advance(60_000)` chạy thêm 60 giây (thêm `true` để chạy kiểu offline). Mã lỗi mới: `bad-count`, `save-failed`.

### Agent B — đợt 1 (M1)
- [x] B-01 Khung cảnh theo wireframe: bố cục 6 khu, bảng màu và biến CSS (`--soil --grass --wood --wood-dark --path --accent --gold --text --radius --font`), font, responsive · Phụ thuộc: — · Xong khi: ở 1280×800 thấy đủ 6 khu đúng vị trí; ở 380px không tràn ngang; không lỗi console
- [x] B-02 Bộ hình SVG cho M1: cây đại thụ, băng chuyền có chuyển động, hạt 20 bậc (nhóm Thường và Quý khác nhau rõ; #6–8 có viền sáng), ô đất 4 trạng thái (khóa kèm giá, trống, đang lớn 3 giai đoạn, chín), 20 cây (dùng chung khung, khác màu và dáng) · Phụ thuộc: B-01 · Xong khi: `assets/preview.html` hiện đủ mọi hình
- [x] B-03 `src/ui/app.js` với `mountUI(root, { game, askQuiz })`:
  - Băng chuyền chạy theo `state.belt`. Bấm hạt → `pickSeed`.
  - Bấm ô trống → chọn hạt trong túi → `check` → `askQuiz` → `plant`.
  - Bấm ô chín → `check` → `askQuiz` → `harvestPlot`.
  - Thanh tiến độ lớn của từng ô.

  Phụ thuộc: B-02 · Xong khi: với game.js tạm, hạt chạy trên băng chuyền và nhặt được; luồng trồng gọi đúng thứ tự
- [x] B-04 Thanh trên cùng (xu, ngày, đồng hồ ngày, thời tiết), bảng túi đồ 30 ô (chip đột biến), quầy bán hiện giá theo `plantPrice`/`producePrice`, toast lỗi từ `ERROR_TEXT` · Phụ thuộc: B-03 · Xong khi: bán được với game.js thật (A-05) và dùng được ở 380px
- [x] B-05 Thông báo hạt hiếm 3 mức theo sự kiện `rareSeed` (viền sáng / thông báo góc / toàn màn hình kèm âm thanh tự tổng hợp bằng Web Audio) · Phụ thuộc: B-03 · Xong khi: cả 3 mức hiện đúng khi bắn sự kiện giả
- [x] B-06 **Ưu tiên, làm ngay sau task đang dở.** Làm lại cảnh theo phản hồi của người dùng. Người dùng xem ảnh chụp B-01 (`.refs/feedback-1.png`) và nhận xét: "ô trồng hơi to, cây đại thụ nhìn chán quá, map nhìn đơn giản quá, thêm chi tiết đi". Mức chi tiết cần đạt: như 3 ảnh tham khảo `.refs/ref-*.webp`. Cụ thể:
  - **Ô đất** nhỏ lại khoảng 30% (ở 1280×800 mỗi ô rộng không quá 80px), khoảng cách giữa các ô rộng hơn, có lối gạch chạy giữa các hàng. Nhìn theo góc 3/4: mặt đất có rãnh luống, mặt trước viền gỗ dày. Ô khóa tối hơn, có cỏ dại mọc lởm chởm và biển giá treo.
  - **Cây đại thụ** là điểm nhấn của cả map:
    - Cao khoảng 40% chiều cao màn hình, tràn ra ngoài khung.
    - Tán gồm nhiều cụm lá chồng nhau: ít nhất 3 sắc xanh, rìa trên có mảng nắng vàng, phía dưới tối hơn.
    - Thân to, hơi xoắn, có vân vỏ, rễ trồi bò ra mặt đất. Hốc cây phát sáng ấm.
    - Hạt phát sáng treo trên cành. Lá đung đưa nhẹ, thỉnh thoảng rơi một chiếc lá.
    - Bóng đổ lớn dưới gốc. Một máng gỗ nối từ cây xuống đầu băng chuyền để hạt rơi ra đó.
    - Thanh bảo hiểm là một tấm bảng gỗ treo cạnh cây.
  - **Nền map**:
    - Cỏ không phẳng: có mảng sáng tối, bụi cỏ cao, cụm hoa dại nhiều màu, đá cuội, nấm.
    - Lối lát gạch nối các khu: cửa hàng ↔ ô đất ↔ vườn ↔ băng chuyền. Hàng rào gỗ có cổng bao quanh khu ô đất.
    - Đồ trang trí rải rác: đống rơm, thùng gỗ, bao tải hạt, xô tưới, gốc cây, chậu hoa, đèn lồng, bù nhìn.
    - Cây bụi và cây nhỏ ở viền map để đóng khung.
  - **Các khu**:
    - Vườn: bên trong có lối đá, hoa, mép cỏ.
    - Nhà kho: to hơn, mái ngói, cửa sổ, ống khói.
    - Băng chuyền: khung gỗ, con lăn có rãnh chuyển động, bánh răng ở hai đầu, đinh tán.
    - Thùng ủ phân: có nắp, hơi bốc nhẹ.
  - **Ánh sáng và chiều sâu**: mọi vật có bóng đổ mềm. Có lớp nắng chiều ấm phủ toàn cảnh và viền tối nhẹ ở mép màn hình. Vật ở phía dưới vẽ đè lên vật ở phía trên.
  - **Hiệu năng**: gom trang trí tĩnh vào một lớp SVG nền. Animation chỉ dùng `transform` và `opacity`. Ở 380px được ẩn bớt trang trí, nhưng vẫn phải dùng được.

  - **Bổ sung theo Q14:** cảnh là một thế giới cho nhân vật đi lại (xem B-13). Mỗi vật có vùng va chạm, camera đi theo nhân vật.

  Phụ thuộc: B-02 · Xong khi: chụp cảnh ở 1280×800 và 380px, lưu vào `.refs/b06-1280.png` và `.refs/b06-380.png`, rồi báo A; A chuyển cho người dùng duyệt
- [x] B-13 **Ưu tiên, làm ngay sau B-06, trước B-07.** Nhân vật di chuyển và tương tác thay cho bấm chuột. Người dùng yêu cầu: "game dạng có nhân vật di chuyển tương tác, chứ k phải click" (Q14).
  - **Nhân vật**: góc nhìn 3/4, dáng đứng và dáng đi theo 4 hướng, bóng đổ dưới chân. Vẽ theo lớp (thân, tóc, nón, áo, quần/váy, kính) để M3 mặc được 5 ô trang phục.
  - **Điều khiển**: máy tính dùng WASD hoặc phím mũi tên để đi, E hoặc Space để tương tác. Điện thoại có điều khiển ảo ở góc dưới trái và nút hành động ở góc dưới phải. Đi chéo không nhanh hơn đi thẳng. Đi hết bề ngang map mất khoảng 4–5 giây.
  - **Thế giới**: bố cục theo wireframe. Có va chạm với quầy, ô đất, hàng rào, thùng phân, nhà kho, cây đại thụ, băng chuyền. Camera đi theo nhân vật. Vật ở dưới vẽ đè lên vật ở trên, kể cả nhân vật khi đi ra sau quầy hoặc cây.
  - **Tương tác theo khoảng cách**: đối tượng gần nhất trong tầm với được làm nổi và có gợi ý nổi; trên điện thoại, nhãn nút hành động đổi theo gợi ý đó. Nhấn hành động thì gọi đúng hàm core như hiện nay, vẫn theo thứ tự `check` → `askQuiz` → làm thật.
    - Băng chuyền: nhặt hạt gần nhất trong tầm với (`pickSeed`).
    - Ô đất: trống thì mở bảng chọn hạt; đang lớn thì hiện thời gian còn lại; chín thì thu hoạch; khóa thì hỏi mở ô (`buyPlot`).
    - Quầy hàng, thùng ủ phân, nhà kho, cây đại thụ: mở bảng tương ứng.
    - Vườn: đặt cây vào chỗ trống, thu tất cả. Mèo: menu sờ/ôm/chải (M2).
  - **Không còn bấm chuột vào vật trong thế giới.** Các bảng (túi đồ, cửa hàng, câu hỏi) vẫn bấm hoặc chạm được và có phím tắt: I mở túi, Esc đóng bảng. Khi bảng hoặc câu hỏi đang mở thì nhân vật đứng yên.
  - Core không đổi. Vị trí nhân vật là state riêng của UI, không lưu vào bản lưu.

  Phụ thuộc: B-06 · Xong khi: chơi trọn vòng M1 chỉ bằng bàn phím trên máy tính, và chỉ bằng điều khiển ảo cùng nút hành động ở 380px; không lỗi console
- [x] B-07 **Ưu tiên, làm sau B-06.** Người dùng yêu cầu: "nhớ làm hình ảnh riêng cho từng hạt, từng cây khi lớn, từng con mèo nhé". Không dùng chung một khung rồi chỉ đổi màu. Mỗi hình phải nhận ra được là loại nào:
  - **20 hạt**, mỗi bậc một hình gắn với cây của nó: hạt hướng dương có sọc, đài sen có lỗ, bào tử dương xỉ, củ sâm tí hon, nụ quỳnh, v.v. Bậc càng hiếm thì hình càng cầu kỳ và sáng hơn.
  - **20 cây × 4 giai đoạn** (mầm → cây non → ra nụ → trưởng thành), mỗi giai đoạn là hình riêng của đúng cây đó: dáng lá, màu, hoa, quả. Ví dụ: tre vươn đốt, sen nổi trên chậu nước, xương rồng mọc tay, lan hài có túi hoa, hoa xác thối nở to đỏ đốm trắng, Ưu Đàm là chùm hoa trắng li ti phát sáng. Ô đất chọn giai đoạn theo `grownMs / growMs` (dưới 25%, dưới 60%, dưới 100%, chín). Hình trưởng thành dùng lại trong túi đồ và trong trại.
  - **12 mèo**, mỗi giống một hình riêng đúng đặc điểm:
    - Mướp: sọc vằn. Mun: đen tuyền, mắt vàng. Tam thể: ba màu loang.
    - Anh lông ngắn: xám xanh, mặt tròn. Ba Tư: lông xù, mặt tịt. Xiêm: thân kem, mặt và tai sẫm.
    - Ragdoll: lông dài, mắt xanh. Maine Coon: to, tai có chỏm lông. Scottish Fold: tai cụp.
    - Bengal: đốm báo. Sphynx: không lông, da nhăn. Savannah: chân dài, tai to, đốm.

    Bản này là tư thế ngồi. Dáng đi, ngủ và được vuốt ve làm ở M2.

  Phụ thuộc: B-06 · Xong khi: `assets/preview.html` hiện đủ 20 hạt, 80 hình cây, 12 mèo, mỗi hình có nhãn tên
  - **Bổ sung 2026-12-06:** người dùng nhắc lại: "render từng hình ảnh riêng cho từng loại hạt". Làm 20 hạt trước. Xong phần hạt thì chụp `.refs/b07-seeds.png` (preview, có nhãn tên) và báo A để chuyển người dùng duyệt, rồi mới làm cây và mèo. Ở 380px, hạt trên băng chuyền và trong túi to tối thiểu 28px để nhận ra loại. Hiệu ứng đột biến chồng lên trên (ánh màu, hạt sáng), không che mất hình hạt.

- [x] B-14 **Ưu tiên, làm ngay sau B-07, trước B-08.** Người dùng xem ảnh B-06 và yêu cầu: "làm cho các chi tiết tự nhiên hơn, game làm chi tiết hơn". Cảnh hiện còn nhiều đường thẳng, hình chữ nhật và mảng màu phẳng, nhìn giống sân gạch hơn nông trại. Mức cần đạt như 3 ảnh `.refs/ref-*.webp`. Cụ thể:
  - **Bớt gạch, bớt đường thẳng:**
    - Khu ô đất bỏ nền gạch đỏ kín, thay bằng nền đất và cỏ. Gạch chỉ dùng cho vài lối ngắn.
    - Lối chính là đường đất hoặc đá lát rời, mép cong và không đều, cỏ lấn ra mép lối.
    - Không còn đường thẳng dài cắt ngang map.
  - **Mặt đất có chất liệu:**
    - Cỏ có nhiều sắc xanh loang, có chỗ trụi lộ đất.
    - Đất ô trồng có hòn đất, rãnh luống không đều.
    - Gỗ hàng rào, quầy và viền ô có vân và mấu.
    - Chân mọi vật có bóng tối mềm.
  - **Sắp đặt tự nhiên:**
    - Đồ trang trí không xếp thẳng hàng. Mỗi món lệch vị trí, to nhỏ và nghiêng khác nhau một chút.
    - Cỏ, hoa, đá mọc thành cụm dày ở chân hàng rào, gốc cây, mép lối, thưa dần ra giữa bãi.
  - **Thêm chi tiết nhỏ:**
    - Cỏ ba lá, sỏi, vũng nước, cành khô, lá rụng, nấm, tổ chim, dây leo trên hàng rào, bướm đêm quanh đèn.
    - Một ao nhỏ hoặc con suối có bèo, đá và lau sậy.
  - **Viền map:** rừng cây dày, nhiều lớp đậm dần vào trong, không có mép cắt cứng.
  - **Có sự sống:**
    - Cỏ và hoa đung đưa lệch nhịp nhau. Bướm bay, chim sà xuống rồi bay đi, lá rơi từ cây đại thụ, mặt nước gợn.
    - Chỉ thỉnh thoảng mới có, không lấp lánh liên tục.
  - **Ánh sáng:**
    - Nắng chiếu từ một hướng cố định, mọi bóng đổ cùng hướng.
    - Ban ngày ấm. Ban đêm xanh tối, đèn lồng sáng. Ngày/đêm đầy đủ vẫn làm ở B-12.
  - **Giữ bố cục:** giữ nguyên lối đi, va chạm và vị trí các khu. Nếu buộc phải dời, nhân vật vẫn phải tới được mọi chỗ (test C-11 phải qua).
  - **Hiệu năng như B-06:** trang trí tĩnh gom vào lớp nền, animation chỉ dùng transform và opacity, 380px vẫn mượt.

  Phụ thuộc: B-07 · Xong khi: chụp `.refs/b14-1280.png` và `.refs/b14-380.png`, báo A để chuyển người dùng duyệt

### Agent B — đợt 2 (M2), làm sau B-07 và B-14
Mọi hàm core đã chạy thật. Hình cây và mèo dùng bộ hình của B-07.
- [x] B-08 Vườn (trại cá nhân) · Phụ thuộc: B-07 · Xong khi: với game thật, đặt cây, thu tất cả và tương tác mèo đều chạy đúng; dùng được ở 380px
  - 7 chỗ hiện cây trưởng thành, mỗi chỗ có thanh chu kỳ 5 phút và số lượt còn lại.
  - Đặt cây từ túi vào vườn bằng `moveToFarm`. Nút "Thu hoạch tất cả": `check` → `askQuiz` → `harvestFarmAll`.
  - Tối đa 4 mèo đi lại trong vườn. Bấm mèo mở menu sờ/ôm/chải (`interactCat`, hiện thời gian chờ) kèm thanh thân thiết.
- [x] B-15 **Làm ngay, trước B-09.** Theo lưu ý của B ở B-08, core đã thêm `spot` cho cây trong vườn (xem Hợp đồng module). Việc cần làm:
  - Đứng gần chỗ trống rồi bấm E: gọi `moveToFarm(id, { spot })` để cây vào đúng chỗ đó. Đặt từ biển "Vườn" thì bỏ `spot`.
  - Vẽ cây theo `p.spot` thay cho thứ tự trong mảng, để cây tàn rời vườn thì các cây khác không bị dồn chỗ.

  Xong khi: đặt cây vào chỗ thứ 5 thì cây hiện ở chỗ thứ 5; một cây tàn thì các cây còn lại đứng yên.
- [x] B-09 Quầy bán và Nâng cấp cây: bỏ nhãn "Sắp có". Bảng nâng cấp hiện cấp, giá (`upgradeCost`), nút nâng, và bảng xác suất của cấp hiện tại cạnh cấp kế tiếp (`tierOdds`) · Phụ thuộc: B-07 · Xong khi: nâng cấp trừ đúng tiền, bảng xác suất đổi theo cấp
- [x] B-10 Thùng ủ phân và phân bón · Phụ thuộc: B-07 · Xong khi: ủ đủ 100 hạt ra gói, bón được cho cả 3 loại mục tiêu
  - Bấm thùng mở bảng chọn hạt hoặc cây tàn để ủ (`compost`; gặp `need-confirm` thì hỏi xác nhận).
  - Hiệu ứng khi có sự kiện `fertilizerMade`.
  - Dùng phân bón: chọn gói, rồi chọn mục tiêu (ô đất / cây trong túi / cây trong vườn) → `applyFertilizer`.
- [x] B-11 Hộp mèo và quản lý mèo · Phụ thuộc: B-08 · Xong khi: mua, đặt, bán mèo chạy đúng; mèo nhặt hạt có hiệu ứng
  - Quầy Hộp mèo: `buyCatBox`, hiệu ứng mở hộp hiện con mèo.
  - Danh sách mèo (ở vườn / ở kho): `placeCat`, `sellCat` (600 xu), thanh thân thiết. Ô chỉnh ngưỡng thùng phân cho mèo (`setCatCompostThreshold`).
  - Hiệu ứng mèo nhặt hạt trên băng chuyền (sự kiện `seedPicked` có `by` là id mèo).
- [x] B-12 Hiệu ứng đột biến, ngày/đêm, thời tiết · Phụ thuộc: B-07 · Xong khi: `assets/preview.html` hiện đủ 7 đột biến, Băng Hỏa và 7 thời tiết; ngày/đêm đổi theo đồng hồ
  - 7 đột biến và Băng Hỏa lên hình cây (ở ô đất, túi, vườn). Huỳnh quang chỉ sáng rõ ban đêm.
  - Đêm khi `elapsedMs / DAY_MS >= NIGHT_START`: phủ lớp tối, đèn lồng sáng.
  - 7 hiệu ứng thời tiết, kèm thông báo thời tiết đầu ngày (`dayChanged`).
- [x] B-16 **Sửa ngay, chặn việc đóng M2.** `.weather-banner` có `display: flex` nên thuộc tính `hidden` không ẩn được nó. Ngoài lúc thông báo đầu ngày, khung vẫn hiện thành một ô trắng rỗng khoảng 41×25px ở trên các ô đất (A thấy trên Pages ở 380px). Sửa sao cho `[hidden]` ẩn được khung, ví dụ thêm `.weather-banner[hidden] { display: none }`. Kiểm tra luôn các phần tử khác dùng `hidden` mà có đặt `display` trong CSS.

  Xong khi: ngoài 4 giây thông báo đầu ngày thì không thấy khung; trong 4 giây đó khung vẫn hiện đúng.

### Agent B — đợt 3 (M3)
Core đã có đủ hàm (xem Hợp đồng module). Làm theo thứ tự B-17 → B-18 → B-19.

- [x] B-17 Nhà kho · GDD: "Túi đồ và nhà kho"
  - Đứng gần nhà kho bấm E, mở bảng hai cột: Túi (n/30) và Kho (n/sức chứa). Mèo trong kho hiện ở cột Kho và chiếm ô.
  - Chọn một ô rồi bấm Cất 1 / Cất hết (túi → kho) hoặc Lấy 1 / Lấy hết (kho → túi), gọi `moveItem(stackId, 'storage' | 'bag', count)`. Đồ cùng loại tự xếp chồng. Túi hoặc kho đầy thì hiện lỗi theo `ERROR_TEXT`.
  - Nút nâng cấp kho: +50 ô, giá `storageUpgradeCost(k)` (5.000, 10.000, 20.000…), gọi `upgradeStorage`.

  Xong khi: với game thật, chuyển đồ được cả hai chiều và xếp chồng đúng; nâng kho trừ 5.000 rồi 10.000; mèo trong kho chiếm ô; ở 380px vẫn dùng được.

- [x] B-18 Trang phục · GDD: "Shop trang phục" · Phụ thuộc: B-17
  - Quầy Trang phục bỏ nhãn "Sắp có". Bảng có 5 thẻ: Tóc, Nón, Áo, Quần/váy, Kính. Mỗi thẻ 25 món theo `CLOTHING` (src/data/clothing.js) và `CLOTHING_PRICES`.
  - Món chưa có hiện giá, mua bằng `buyClothing(id)` với id dạng `hair-3`. Món đã có hiện "Mặc" hoặc "Đang mặc", gọi `equip(slot, id)`. Có nút "Bỏ" để tháo, gọi `equip(slot, null)`.
  - Trong bảng có hình nhân vật lớn mặc thử món đang chọn trước khi mua.
  - Nhân vật ngoài map vẽ theo lớp đủ 5 ô ở cả 4 hướng. Mỗi món một hình riêng, nhận ra được theo tên trong GDD, ví dụ nón lá, mũ tai mèo, áo bà ba, áo dài, kính 3D, quần yếm làm vườn. Hướng nghiêng và hướng sau được vẽ đơn giản hơn nhưng phải cùng màu và dáng.
  - Đội nón vẫn thấy tóc lộ ra.
  - Hàng 21–25 mang chủ đề đột biến, có hiệu ứng riêng: sương, ánh vàng, lửa, pha lê, sao.

  Xong khi: `assets/preview.html` hiện đủ 125 món mặc trên nhân vật (hướng trước, có nhãn tên); mua, mặc, tháo chạy đúng với game thật. Chụp `.refs/b18-clothes.png` (preview) và `.refs/b18-game.png` (nhân vật mặc đồ ngoài map), báo A để chuyển người dùng duyệt.

- [x] B-19 Cài đặt, thống kê, quay lại sau khi vắng · Phụ thuộc: B-18
  - Nút bánh răng trên HUD mở bảng cài đặt:
    - Chọn bộ từ A1, A2, B1, B2 (`getDecks` / `setDecks`), luôn còn ít nhất 1 bộ.
    - Nút "Thống kê từ vựng" gọi `openVocabStats()`.
    - Nút "Chơi lại từ đầu" gọi `game.reset()`. Phải hỏi lại 2 lần và nói rõ là mất hết tiến độ.
  - Quay lại sau khi vắng: `mountUI` nhận thêm `offlineMs` (A đã truyền từ main.js). Nếu vắng từ 1 phút trở lên thì hiện bảng tóm tắt, ví dụ "Bạn vắng 2 giờ 15 phút · 3 ô đất đã chín · vườn có 2 cây cho nông sản". Ghi rõ khi bị giới hạn 12 giờ.

  Xong khi: đổi bộ từ thì câu hỏi sau dùng bộ mới; chơi lại về save mới; đóng tab hơn 1 phút rồi mở lại thì thấy bảng tóm tắt.

### Agent B — đợt 4 (M3, theo phản hồi người dùng 2026-12-06)
- [x] B-20 Phản hồi của người dùng: "bỏ khúc cây giữa lối đi, phân loại hạt giống cứ 4 hạt gom thành 1 loại độ hiếm cho dễ nhìn (common aura trắng, rare aura xanh nước, epic aura tím, legend aura vàng, mythical aura đỏ), cây giờ cho số lần thu hoạch là vô hạn, có thể nhổ cây để bán và trồng cây mới". Xem Q18. · Phụ thuộc: C-14 (file `src/data/rarity.js`)
  - **Bỏ khúc cây** (gốc cây) nằm giữa lối đất bên phải vườn. Chạy lại test C-11 để chắc lối đi vẫn thông.
  - **Aura theo nhóm độ hiếm**, dùng `RARITIES` và `rarityOf(tier)` trong `src/data/rarity.js`:
    - Có ở mọi chỗ hiện hạt: băng chuyền, túi, kho, bảng chọn hạt để trồng, thùng ủ phân, hạt treo trên cây đại thụ, thông báo hạt hiếm.
    - Aura là quầng mờ sau hạt. Nhóm càng cao thì quầng càng đậm và rộng, Huyền thoại và Thần thoại có nhịp sáng nhẹ (chỉ dùng transform và opacity). Nhóm Thường dùng trắng nhạt để không rối mắt.
  - **Tên nhóm** (Thường, Hiếm, Sử thi, Huyền thoại, Thần thoại):
    - Hiện cạnh tên hạt trong túi và trong các bảng.
    - Bảng tỉ lệ ở quầy nâng cấp chia theo 5 nhóm, thay cho cách chia "Thường #1–5 · Quý #6–20" đang hiện. Có dòng tổng của từng nhóm.
    - Chỉ đổi phần hiển thị. Công thức tỉ lệ và các ngưỡng (bảo hiểm #8+, hỏi lại khi ủ #8+, thông báo #6/#9/#15) giữ nguyên.
  - **Vườn thu vô hạn và nhổ cây:**
    - Bỏ nhãn số lượt và chữ "được 50 lượt".
    - Đứng gần một cây bấm E, mở menu nhỏ gồm: "Thu hoạch tất cả" (chỉ hiện khi có cây chín), "Nhổ cây" (gọi `uprootFarm`, báo tên cây vừa về túi), "Đóng".
    - Chỗ vừa nhổ trống lại để đặt cây mới.
  - Lưu ý: trước khi C-14 xong, main có 5 test cũ hỏng (luật 50 lượt đã bỏ). Ngoài 5 test đó không được thêm test hỏng nào.

  Xong khi: với game thật, aura đúng màu ở băng chuyền, túi và bảng tỉ lệ; nhổ cây về túi rồi đặt cây khác vào đúng chỗ đó. Chụp `.refs/b20-belt.png`, `.refs/b20-odds-380.png`, `.refs/b20-garden.png`, báo A.

- [x] B-21 Phản hồi của người dùng: "lỗi: mèo nhặt hạt xong mất, không về túi đồ, thêm khi cây đang lớn có thể bấm e vào cây để bón phân đang có". Làm ngay sau B-20, vì cùng sửa menu E.
  - **Mèo nhặt hạt phải thấy hạt đi đâu.**
    - A đã thử: trong game, hạt mèo nhặt vẫn vào túi (hoặc vào kho khi túi đầy, vào thùng ủ khi kho cũng đầy hoặc dưới ngưỡng ủ). Lỗi nằm ở chỗ người chơi không thấy gì:
      - hạt chỉ in dấu chân rồi mờ đi;
      - số "Túi đồ x/30" đếm ô chứ không đếm hạt, nên hạt chồng vào chồng có sẵn thì số không đổi;
      - người chơi tự nhặt thì có toast `PICK_TO` khi túi đầy, mèo nhặt thì không có.
    - Cần làm:
      - Sau dấu chân, hạt bay tới đúng chỗ nó vào, theo `to` của sự kiện `seedPicked`: nút Túi đồ, nhà kho, hoặc thùng ủ. Chỗ nhận nảy nhẹ.
      - Vào kho hoặc thùng ủ thì có toast như khi người chơi tự nhặt. Toast tối đa 1 lần mỗi 60 giây để không spam.
      - Chỉ dùng transform và opacity.
  - **Bấm E vào cây đang lớn để bón phân.** Core đã có sẵn `applyFertilizer(fertStackId, { plot })` và `{ farmPlantId }`, không cần sửa core.
    - Ô đất có cây chưa chín: menu E thêm mục "Bón phân".
      - Mở bảng nhỏ chỉ liệt kê các gói phân đang có, trong cả túi và kho.
      - Gói có đột biến mà cây đã có sẵn thì làm mờ, ghi "đã có".
      - Chọn một gói thì bón cho ô đó và báo toast.
      - Chưa có gói nào thì ghi "Chưa có phân bón, ủ hạt ở thùng ủ phân".
    - Cây trong vườn: menu E của B-20 thêm mục "Bón phân", dùng chung bảng đó.
    - Bảng bón ở thùng ủ phân giữ nguyên.

  Xong khi: với game thật, cho mèo nhặt hạt thì thấy hạt bay vào nút Túi đồ; túi đầy thì có 1 toast kho; đứng cạnh ô đang lớn bấm E → Bón phân → cây có thêm đột biến. Chụp `.refs/b21-cat.png`, `.refs/b21-fert.png`, báo A.

- [x] B-22 Người dùng: "sửa hình ảnh băng chuyền như dòng suối chảy, thêm buổi đêm thỉnh thoảng thương nhân đến offer đổi 3 - 5 hạt cấp n lấy 1 hạt cấp n+1, hoặc bán hạt vs giá cao (hạt cao nhất được bán là hạt #17)" và "thêm 1 ô trồng cây trong vườn nữa, tổng 8 ô". Xem Q20, Q21. Core đã xong (`FARM.maxPlants = 8`, `state.merchant`, `merchantDeal`, sự kiện `merchantArrived` / `merchantLeft`).
  - **Làm trước: chỗ thứ 8 trong vườn.**
    - `gardenSpots()` trong world.js mới có 7 chỗ, core giờ cho tới spot 7. Thêm chỗ thứ 8, xếp lại cho cân, ví dụ 4 hàng × 2.
    - Không đè lối đá, hàng rào hay cổng vườn. Mèo trong vườn vẫn đi lại được.
    - Chạy lại test lối đi C-11.
    - Xong phần này thì báo A ngay, để A push sớm.
  - **Băng chuyền thành dòng suối.**
    - Giữ nguyên chỗ, hướng chảy (từ cây đại thụ sang trái), tốc độ hạt và collider.
    - Nước chảy có gợn, bọt, hai bờ đá và cỏ. Hạt nổi bập bềnh trên mặt nước.
    - Hạt rơi mất ở cuối thì chìm hoặc trôi đi.
    - Chỉ dùng transform và opacity, có prefers-reduced-motion. Hiện ổn ở 380px và vào ban đêm.
  - **Thương nhân ban đêm.** Tự vẽ, không dựa theo nhân vật có bản quyền.
    - Khi `state.merchant` khác null: thương nhân và xe hàng có đèn lồng xuất hiện ở một chỗ trống trong sân, không chắn lối đi. Có toast khi `merchantArrived`, và khi `merchantLeft` ("Thương nhân đã rời đi").
    - Bấm E mở bảng 3 món:
      - Món đổi: "Đưa 4 Hạt Dương xỉ → 1 Hạt Hoa cúc dại", kèm số hạt đang có trong túi và kho.
      - Món bán: hình hạt, tên kèm nhóm độ hiếm, giá.
      - Nút gọi `merchantDeal(id)`.
      - Món đã làm ghi "Đã đổi" / "Đã mua".
      - Thiếu hạt hoặc thiếu xu thì nút mờ, có lý do.
    - Thương nhân chỉ có vào ban đêm và đi lúc trời sáng. Bảng đang mở mà thương nhân đi thì đóng bảng.

  Xong khi: với game thật, vườn đặt đủ 8 cây; suối chảy, hạt nổi; dùng `game.advance` tới đêm có thương nhân, đổi 1 món và mua 1 món. Chụp `.refs/b22-garden8.png`, `.refs/b22-stream.png`, `.refs/b22-stream-380.png`, `.refs/b22-merchant.png`, báo A.

- [x] B-23 Người dùng: "sửa, mèo lấy đồ bỏ vào thẳng túi ng chơi, k có chỗ thì bỏ vào kho". Xem Q22. Core đã xong: bỏ `setCatCompostThreshold` và `state.catCompostThreshold`; mèo chỉ cất vào `bag` hoặc `storage`; có sự kiện mới `catsFull`.
  - catshop.js:
    - Bỏ ô chọn "Hạt mèo nhặt đi thẳng vào thùng ủ phân" (đang gọi hàm đã bỏ, sẽ lỗi).
    - Sửa chú thích đầu file.
  - app.js:
    - Bỏ nhánh `compost` trong `CAT_PICK_TO` và trong đích bay của hạt mèo nhặt.
    - Nghe `catsFull` thì toast "Túi và kho đầy, mèo tạm nghỉ nhặt". Toast tối đa 1 lần mỗi 60 giây, có thể dùng chung bộ đếm với toast kho.

  Xong khi: không còn chỗ nào trong src/ui gọi `setCatCompostThreshold` hay đọc `catCompostThreshold`; với game thật, túi và kho đầy thì mèo ngừng nhặt và có toast. Báo A.

- [x] B-24 **Làm ngay.** Người dùng: "game chạy trên đt hơi lag". Kèm theo Q23: sửa chữ "#8" trong bảng cây đại thụ (app.js, dòng có "đến hạt #8 trở lên") thành dùng `PITY_MIN_TIER`, vì bảo hiểm giờ là #9+.
  - **A đã đo** ở 375×812, trên máy bàn, bằng `/tmp/claude-1000/s/870798730297/scratchpad/perf-probe.js`. Số là thời gian main-thread mỗi khung hình (script + style + layout + paint):

    | Trường hợp | ms mỗi khung hình |
    | --- | --- |
    | Đứng yên gần cây đại thụ, trời Nắng vàng | 16 |
    | Đứng yên, vùng ruộng | 7,7 |
    | Dừng hết animation CSS, đứng yên | 1,3 |
    | Dừng hết animation, đang đi (camera chạy) | 16,2 |
    | Dừng hết animation và bỏ mọi filter, đang đi | 6,6 |

    Script của game chỉ khoảng 1,3–1,6 ms. Phần còn lại là vẽ lại (paint): thế giới có khoảng 5.100 nút SVG và 61 phần tử dùng CSS `filter: drop-shadow(...)` (cộng 1 `url(#g-soft)`). Mỗi lần animation trang trí chạy hay nhân vật/hạt di chuyển, vùng đó của lớp thế giới bị vẽ lại kèm filter. Điện thoại chậm hơn máy bàn 4–10 lần, nên 16 ms ở đây thành khoảng 60–150 ms, tức là giật.
  - **Hướng sửa** (B chọn cách làm, giữ nguyên hình như cũ):
    1. **Cảnh tĩnh thành ảnh.** Nền đất, cỏ, hàng rào, nhà, các vật không chuyển động: vẽ một lần thành ảnh, ví dụ SVG tuần tự hóa thành `<img src="data:image/svg+xml,...">` hoặc vẽ vào `<canvas>`, thay cho hàng nghìn nút SVG sống. Bóng đổ vẽ sẵn vào hình, không dùng CSS filter.
    2. **Tách vật chuyển động khỏi lớp tĩnh.** Nhân vật, hạt trên suối, mèo, thương nhân và các animation trang trí nằm trên lớp compositor riêng (`will-change: transform`), để chúng di chuyển mà lớp tĩnh không phải vẽ lại. Đừng tạo quá nhiều lớp, vì điện thoại ít bộ nhớ.
    3. **Bỏ CSS `drop-shadow` và `url(#g-soft)`** trên các hình lớn, thay bằng bóng vẽ sẵn.
    4. **Đồ họa nhẹ trên điện thoại:**
       - Tự bật khi `(pointer: coarse)` hoặc khi đo thấy khung hình chậm trong vài giây đầu.
       - Bớt animation trang trí: cỏ lay, bướm đêm, lá rơi, chim, bướm.
       - Lớp thời tiết nhẹ hơn. `wx-ray` đang là 5 lớp cao toàn màn hình, giảm còn 1–2.
       - Thêm công tắc "Đồ họa nhẹ" trong ⚙, lưu ở key riêng của UI, ví dụ `farmlang-ui`, không ghi vào save game.
  - **Mục tiêu** (đo bằng script trên, 375×812, ban ngày, trời Nắng vàng, đứng gần cây đại thụ):
    - Đứng yên: p50 ≤ 3 ms.
    - Đang đi: p50 ≤ 5 ms.
    - Báo số trước/sau ở 4 chỗ: vườn, ruộng, cây đại thụ, ban đêm có thương nhân.

  Xong khi: đạt mục tiêu; hình nhìn như cũ ở 1280×800 và 380px; test qua. Chụp `.refs/b24-before-after.png` (cùng một khung, trước và sau), báo A kèm bảng số.

- [x] B-25 **Làm ngay.** Theo Q24 (người dùng 2026-12-07). Core đã có ở main (47702fe): `state.shrine.level`, `game.upgradeShrine()`, `shrineCost`, `weatherChance`, `pityMinTier`, `SHRINE` (xem Hợp đồng).
  - **Đền thờ** (vật mới, hình tự vẽ bằng SVG, không lấy hình có bản quyền):
    - Đặt ở chỗ thùng ủ phân cũ (góc trái trên, `{ x: 60, y: 60, w: 112, h: 112 }`) vì thùng ủ sẽ dời đi; B được chọn chỗ khác nếu đẹp hơn.
    - Export vị trí, ví dụ `SHRINE_SPOT` trong world.js (đặt tên khác `SHRINE` của config.js để khỏi trùng khi import), thêm va chạm vào `COLLIDERS` sau các mục hiện có. Đừng đổi thứ tự `COLLIDERS[0]` (thùng ủ) và `COLLIDERS[1..4]` (quầy), vì tests/world.test.js đang dùng chỉ số đó.
    - Vẽ sẵn thành ảnh như các cảnh tĩnh khác (`bakeSVG`), không dùng CSS filter. Có thể sáng hơn một chút theo cấp, ví dụ vài mốc 25/50/75/100.
    - Đứng gần bấm E mở bảng: "Đền thờ · cấp x/100", tỉ lệ ngày có thời tiết hiện tại → cấp sau (`weatherChance(level)` và `weatherChance(level + 1)`, hiện dạng phần trăm), giá `shrineCost(level)`, nút nâng cấp gọi `game.upgradeShrine()`, lỗi hiện bằng `ERROR_TEXT`. Ở cấp 100 hiện "Đã tối đa" và ẩn nút.
  - **Dời thùng ủ phân** tới trước lối đi từ suối vào vườn. Hiện lối đi là dải đất giữa vườn (x ≤ 420) và ruộng (x ≥ 520), chạy từ bờ suối (y ≈ 840) lên cổng vườn (cạnh phải, y ≈ 438). Gợi ý: đặt sát mép lối đi, khoảng giữa hàng rào dưới của vườn (y = 752) và suối, để đi từ suối lên là thấy ngay. Không được chặn lối: chạy lại test lối đi C-11 (`tests/world.test.js`).
    - `COMPOST` (world.js) đổi tọa độ; va chạm vẫn ở `COLLIDERS[0]`. Đèn lồng ở (470, 770) có thể dời nếu vướng.
  - **Bảng cây đại thụ** (app.js dòng "Bảo hiểm: còn ... đến hạt #..."): dùng `pityMinTier(game.state.tree.level)` thay cho `PITY_MIN_TIER`, để cấp 100 hiện #10, cấp 500 hiện #14. Bỏ import `PITY_MIN_TIER` nếu không còn dùng. Kiểm tra cả bảng bảo hiểm cạnh băng chuyền nếu có ghi bậc.

  Xong khi: chơi được đền thờ (nâng cấp, hết tiền, tối đa); thùng ủ ở chỗ mới, mở được bằng E; test qua (trừ test của C-19 nếu C chưa xong). Chụp `.refs/b25-shrine.png` (bảng mở), `.refs/b25-compost.png` (chỗ mới) ở 1280×800 và 380px, báo A.

- [ ] B-26 **Làm sau B-25.** Theo Q25. Chỉ là trang trí: không bấm được, không vào `game.state`, không lưu save, không cần core.
  - **Người qua đường và thú vật:**
    - Thỉnh thoảng (ngẫu nhiên, khoảng 20–40 giây một lượt) một nhân vật đi từ mép này sang mép kia thế giới rồi biến mất. Cùng lúc tối đa 2–3 nhân vật.
    - Người dân: 3–4 kiểu tự vẽ, ví dụ bác nông dân gánh rổ, em bé chạy, bà cụ chống gậy, người đẩy xe. Không lấy nhân vật có bản quyền.
    - Thú vật: 3–4 kiểu, ví dụ gà mẹ dắt gà con, đàn vịt, chó, thỏ. Đừng dùng mèo, để khỏi lẫn với mèo của người chơi.
    - Đi theo vài tuyến cố định trên lối đất trống. Không xuyên hàng rào, nhà, quầy (theo `COLLIDERS`); không đi qua ruộng và vườn. Đi xuyên qua người chơi được (không va chạm). Tránh chỗ xe thương nhân (`MERCHANT_SPOT`).
    - Ban đêm ít hơn hẳn, ví dụ chỉ thỉnh thoảng một người cầm đèn lồng.
    - Tab ẩn thì không sinh thêm (lấy thời gian theo vòng vẽ), để khi quay lại không ùa ra một đám.
  - **Dòng suối sinh động hơn** (`streamHTML`, lớp `.belt.stream`):
    - Gợn nước chảy liên tục theo hướng dòng (phải sang trái, cùng hướng hạt).
    - Thỉnh thoảng: cá nhảy lên rồi lặn, lá hoặc cánh hoa trôi, vòng sóng loang, lấp lánh nắng ban ngày, ánh trăng ban đêm.
    - Hạt đang trôi có gợn nước nhẹ quanh.
    - Hạt vẫn nổi rõ và nhặt dễ như cũ; hiệu ứng không che hạt.
  - **Giữ không lag (B-24):**
    - Hình vẽ sẵn bằng `bakeSVG`; chuyển động bằng CSS `transform`/`opacity` trên lớp compositor; không dùng CSS filter. Gỡ phần tử khỏi DOM khi đi khỏi màn.
    - Đồ họa nhẹ: tối đa 1 nhân vật cùng lúc; tắt hiệu ứng phụ của suối (cá, lá, lấp lánh), giữ gợn nước chính.
    - Đo bằng `/tmp/claude-1000/s/870798730297/scratchpad/perf-probe.js` ở 375×812, ở bờ suối và lúc có người đi qua, cả đồ họa thường và nhẹ: đứng yên p50 ≤ 3 ms, đang đi p50 ≤ 5 ms. Báo số trước/sau.

  Xong khi: thấy người và thú đi qua lại, suối động hơn; đạt mục tiêu đo; test qua. Chụp `.refs/b26-walkers.png` và `.refs/b26-stream.png` (1280×800 và 380px), báo A kèm bảng số.

### Agent C — đợt 1 (M1)
- [x] C-01 Bộ test đầy đủ trong `tests/run.js` (không dùng thư viện), gồm:
  - Tổng xác suất mỗi cấp 1–500 bằng 1. Cấp 500 cho #20 = 0,1% và nhóm Thường = 1%. Mỗi bậc từ #6 trở lên không giảm qua từng cấp.
  - Bảng xác suất theo cấp trong GDD khớp sau làm tròn.
  - Giá nâng cấp và tổng đã tiêu, giá ô đất, giá cây, giá nông sản: khớp bảng GDD.
  - `priceMultiplier`: Hoàng kim + Hỏa diễm = ×8; Băng Hỏa cộng thêm 5.
  - `pityOdds`, tỉ lệ gói phân bón, `quizReward`.

  Phụ thuộc: — · Xong khi: `node tests/run.js` qua, mỗi bảng số trong GDD có ít nhất một test
- [x] C-02 `src/data/` theo hợp đồng (20 cây và nông sản, 7 đột biến, 7 thời tiết, 12 mèo, 125 món trang phục), đúng tên trong GDD, kèm test khớp id và số lượng với config.js · Phụ thuộc: — · Xong khi: test qua
- [x] C-03 `data/vocab/{a1,a2,b1,b2}.json`, mỗi cấp ít nhất 150 từ, dạng `[{ "id": "a1-001", "hanzi": "學生", "pinyin": "xuéshēng", "vi": "học sinh", "pos": "N" }]`, kèm `data/vocab/README.md` ghi nguồn và giấy phép. Test kiểm: đủ trường, không trùng id, pinyin có dấu thanh, không có chữ giản thể phổ biến · Phụ thuộc: — · Xong khi: test qua
- [x] C-04 `src/vocab/leitner.js` (logic thuần): 5 hộp, 70% từ cũ / 30% từ mới, trọng số 5:4:3:2:1, chưa gặp đủ 10 từ thì toàn từ mới, đúng lên một hộp, sai về hộp 1 và quay lại sớm, đáp án nhiễu cùng bộ và cùng từ loại · Phụ thuộc: C-03 · Xong khi: test thống kê qua với rng gieo hạt
- [x] C-05 `src/vocab/quiz.js`: giao diện câu hỏi (chữ phồn thể to, pinyin bên dưới, 4 đáp án; sai thì hiện đáp án đúng 2 giây rồi đổi từ khác), `getDecks`/`setDecks`, lưu bằng `game.setVocabState`, dùng được ở 380px · Phụ thuộc: C-04 · Xong khi: `askQuiz()` trong trình duyệt chạy đúng luồng và resolve `{ firstTry }`
- [x] C-06 Test lõi game qua API của `game` (localStorage giả, `setSeed`, `game.advance`), gồm:
  - Băng chuyền: tối đa 10 hạt, hạt rơi sau 30 giây. Bảo hiểm: mô phỏng nhiều giờ, khoảng cách giữa hai hạt #8+ không quá 12 phút + 3 giây.
  - Xếp chồng 99, túi đầy thì tràn sang kho rồi thùng phân. `check` không đổi state. Chuỗi đúng và thưởng (Q3).
  - Thùng phân: 100 hạt ra 1 gói, cây tàn tính 10 hạt, hạt #8+ cần `confirmed`. Bón phân: không bón được khi đã có đột biến đó.
  - Trại: 3 nông sản (Khổng lồ 4) mỗi 5 phút, không tích lũy, tàn sau 50 lượt. Mèo: nhặt hạt bậc cao nhất được phép, ngưỡng thùng phân, thân thiết 100 thì nhanh 25%.
  - Lưu và offline: tối đa 12 giờ, lùi giờ máy → 0, bản lưu hỏng được sao lưu.

  Phụ thuộc: — · Xong khi: test qua. Test nào thấy core sai GDD thì ghi Câu hỏi mở, không sửa `src/core/`

### Agent C — đợt 2
- [x] C-07 **Sửa ngay.** Nhãn "Chọn nghĩa đúng" và pinyin trong quiz gần như không đọc được: `quiz.css` dùng `var(--text-light)`, nhưng B định nghĩa biến này là chữ sáng #fff6e6 cho nền tối, trùng gần hết với nền `--paper`. Dùng màu nâu trầm riêng, ví dụ `var(--wood-dark, #7a4d2b)` · Phụ thuộc: — · Xong khi: độ tương phản của nhãn và pinyin với nền ≥ 4,5:1
- [x] C-08 Màn hình thống kê từ vựng `openVocabStats()` (M3 làm sớm): số từ đã thuộc (hộp 5) theo từng bộ và tổng, phân bố 5 hộp, chuỗi đúng hiện tại; dùng được ở 380px · Phụ thuộc: — · Xong khi: mở được từ console và hiện đúng số liệu
- [x] C-09 Công cụ mô phỏng kinh tế `tests/sim.js` để A chỉnh cân bằng ở M3 · Phụ thuộc: — · Xong khi: chạy được và in bảng kết quả cho ít nhất 2 chiến lược
  - Chạy game qua API với chiến lược có tham số: nhặt hạt, trồng, bán hoặc đưa vào vườn, nâng cấp khi đủ tiền, mua mèo. Giả định trả lời đúng ngay lần đầu 80%.
  - In ra: xu mỗi giờ, thời gian đạt cấp 100/200/500, thời điểm có con mèo đầu tiên, tỉ lệ cây có đột biến.
  - Chạy riêng (`node tests/sim.js --hours 50`), không nằm trong `node tests/run.js`.
- [x] C-10 Dòng giấy phép trong `data/vocab/README.md`: bộ từ vựng theo CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/), ghi rõ cách ghi công (tên dự án The FarmLang, link repo). Q12 đã được trả lời · Phụ thuộc: — · Xong khi: README không còn ghi "chưa chọn"
- [x] C-11 Test cho thế giới đi lại của B-13. Import `blocked`, `step`, `SPEED` từ `src/ui/player.js` và vị trí các khu từ `src/ui/world.js`; chỉ đọc, không sửa file của B. Cần test:
  - Đi chéo không nhanh hơn đi thẳng.
  - Không đi xuyên hàng rào, ô đất hay đồ vật có va chạm.
  - `PLAYER_START` không nằm trong vật cản.
  - Tìm đường (BFS trên lưới khoảng 8px, dùng `blocked`) từ `PLAYER_START` tới vùng tương tác của mọi chỗ: 12 ô đất, các quầy, băng chuyền, thùng ủ, kho, cây đại thụ, vườn. Khoảng cách tương tác lấy theo code của B trong `src/ui/app.js`.

  Nếu module UI cần DOM khi import thì báo A, không sửa `src/ui`. Test này giúp B-14 sửa bản đồ mà không chặn mất lối.

  Xong khi: test chạy trong `node tests/run.js`, báo A số test
- [x] C-12 Test cho `spot` của cây trong vườn, viết trong tests/game.test.js:
  - Save cũ thiếu `spot` được xếp chỗ 0, 1, 2… theo thứ tự.
  - `moveToFarm(id, { spot })` đặt đúng chỗ. Chỗ đã có cây trả `spot-busy`; chỗ ngoài 0..6 hoặc không phải số nguyên trả `bad-spot`, và không trừ cây trong túi.
  - Bỏ `spot` thì cây vào chỗ trống đầu tiên.
  - Cây tàn rời vườn thì các cây khác giữ nguyên `spot`.

  Xong khi: test chạy trong `node tests/run.js`, báo A số test
- [x] C-13 Test lõi cho nhà kho và trang phục (M3), viết trong tests/game.test.js:
  - Nhà kho:
    - `moveItem` chạy cả hai chiều, xếp chồng đúng loại + bậc + bộ đột biến, tối đa 99 mỗi ô.
    - Chuyển một phần (`count`). Đích đầy thì trả `storage-full` hoặc `bag-full` và không mất đồ.
    - Mèo trong kho chiếm ô.
    - `upgradeStorage` trừ 5.000 × 2^k và thêm 50 ô; thiếu tiền trả `no-money`.
  - Trang phục:
    - `buyClothing` trừ đúng giá theo hàng; mua lại trả `owned`; thiếu tiền trả `no-money`; id lạ trả lỗi.
    - `equip` món đã có; món chưa có trả `not-owned`; `equip(slot, null)` tháo được; món sai ô bị từ chối.
  - Kiểm tra lại `src/data/clothing.js` đủ 125 tên khớp GDD.

  Xong khi: test chạy trong `node tests/run.js`, báo A số test và lỗi core nếu có (không sửa src/core).
- [x] C-14 **Làm ngay.** Dữ liệu nhóm độ hiếm và test theo Q18:
  - **Tạo `src/data/rarity.js`:**
    - `RARITIES`: 5 nhóm, mỗi nhóm có `id`, `name`, `from`, `to`, `aura`:
      - `common` Thường #1–4, trắng.
      - `rare` Hiếm #5–8, xanh nước.
      - `epic` Sử thi #9–12, tím.
      - `legend` Huyền thoại #13–16, vàng.
      - `mythic` Thần thoại #17–20, đỏ.
    - `rarityOf(tier)` trả nhóm của bậc đó.
    - Test: đủ 20 bậc, mỗi nhóm 4 bậc, các nhóm không chồng nhau.
  - **Sửa test theo luật mới:** cây trong vườn thu vô hạn, `FARM.harvests` đã bỏ, cây có thêm `uprootFarm`.
    - Bỏ các test 50 lượt và cây tàn: core.test.js quanh dòng 185–187; game.test.js gồm helper `farmPlant` và các test cây tàn. Test spot "cây tàn rời vườn" đổi thành "nhổ cây rời vườn, cây khác giữ spot".
    - Thêm test `uprootFarm`: trả đúng bậc và đột biến; vào túi trước rồi mới vào kho; túi và kho đầy trả `bag-full` mà không mất cây; id lạ trả `not-found`; chỗ vừa nhổ dùng lại được.
    - Thêm test: thu nhiều lần cây không tàn; save cũ còn `harvestsLeft` vẫn load được và field bị bỏ.
  - **Sửa `tests/sim.js`:** vườn đầy mà nhặt được cây bậc cao hơn cây kém nhất trong vườn thì nhổ cây kém nhất, bán đi, đặt cây mới vào chỗ đó.

  Xong khi: `node tests/run.js` qua hết, 0 hỏng. Báo A số test và bảng `node tests/sim.js --hours 80` mới, để A chỉnh giá nâng cấp (A-09).
- [r] C-19 **Làm ngay.** Test theo Q24. Core ở main (47702fe). A đã tự kiểm 12 điểm bằng `/tmp/claude-1000/s/870798730297/scratchpad/q24-check.mjs`, C đọc để tham khảo.
  - **Sửa test đang hỏng:** "pityOdds: giữ đúng tỉ lệ giữa các bậc #9–20" (core.test.js dòng 75) hỏng vì ở cấp 250 bậc thấp nhất giờ là #11. Lấy bậc từ `pityMinTier(level)`, không từ `PITY_MIN_TIER`. Rà các test khác dùng `PITY_MIN_TIER` ở cấp ≥ 100.
  - **Thêm:**
    - `pityMinTier`: cấp 1 và 99 → 9, 100 → 10, 199 → 10, 500 → 14.
    - Đồng hồ bảo hiểm chỉ đặt lại khi ra hạt bảo hiểm: hạt hiếm cây tự thả không đặt lại. Chạy vài giờ, có đúng 1 hạt bảo hiểm mỗi 12 phút (A đo: 10 hạt trong 2 giờ, cách nhau 720 giây).
    - Hạt bảo hiểm có bậc ≥ `pityMinTier(level)` ở vài cấp, ví dụ 1, 150, 500.
    - Món bán của thương nhân có bậc từ `pityMinTier(level)` đến 17.
    - `shrineCost(0) === 2000`; tổng 100 cấp khoảng 96 triệu.
    - `weatherChance`: 0 → 20%, 50 → 40%, 100 → 60%, quá 100 vẫn 60%.
    - Đền thờ cấp 100: khoảng 60% số ngày có thời tiết (đếm nhiều ngày, dung sai hợp lý).
    - `upgradeShrine`: trừ đúng giá, lên 1 cấp; thiếu tiền → `no-money`, không đổi gì; cấp 100 → `shrine-max`.
    - Save cũ không có `shrine` → nạp ra `shrine.level === 0`.
  - **Sau khi B-25 ghép:** thêm `reach('đền thờ', ...)` trong tests/world.test.js với va chạm B export.

  Xong khi: `node tests/run.js` qua hết, 0 hỏng. Báo A số test.
- [x] C-18 **Làm ngay.** Test theo Q23: bảo hiểm giờ là #9+ (`PITY_MIN_TIER = 9`). Bậc hỏi lại khi ủ phân vẫn là #8 (`COMPOST.confirmMinTier`), không đổi.
  - Sửa 4 test đang hỏng:
    - `pityOdds` giữ đúng tỉ lệ giữa các bậc #9–20.
    - `pityOdds` cấp 1: #9 chiếm khoảng một nửa.
    - Ở cấp 1, khoảng 39% chu kỳ 12 phút cần bảo hiểm (trước là 15%). Lấy số từ công thức, không gõ tay.
    - `PITY_MIN_TIER === 9`.
  - Test món bán của thương nhân đổi thành bậc 9–17, vì món bán lấy theo bảng bảo hiểm.
  - Đổi tên test "hai hạt #8+" thành "#9+" cho khớp.

  Xong khi: `node tests/run.js` qua hết, 0 hỏng. Báo A.
- [x] C-17 **Làm ngay** (main đang lỗi: `tests/game.test.js:231` gọi `setCatCompostThreshold` đã bỏ). Test theo Q22:
  - **Bỏ:** test "hạt dưới ngưỡng đi thẳng vào thùng phân" và mọi chỗ gọi `setCatCompostThreshold`.
  - **Thêm:**
    - Hạt mèo nhặt vào túi; túi đầy thì vào kho.
    - Túi và kho đều đầy: mèo không nhặt, hạt còn trên suối, thùng ủ không tăng. `catsFull` phát đúng 1 lần, và phát lại sau khi mèo nhặt được rồi lại đầy.
    - Ô đã đầy nhưng còn chồng cùng bậc chưa đủ 99 thì mèo vẫn nhặt vào chồng đó.
    - Save cũ có `catCompostThreshold` nạp vào thì field bị bỏ.
  - **Giữ nguyên:** test người chơi tự nhặt khi túi và kho đầy thì hạt vào thùng ủ. Luật của người chơi không đổi.
  - Script nháp của A để tham khảo: `/tmp/claude-1000/s/870798730297/scratchpad/catfull-check.mjs` (9 điểm, tất cả qua).

  Xong khi: `node tests/run.js` qua hết, 0 hỏng. Báo A.
- [x] C-16 **Làm trước C-15** (vì main đang có 6 test hỏng). Test theo Q20 và Q21:
  - **Vườn 8 chỗ:** sửa các test còn giả định 7 chỗ.
    - core.test.js: `FARM.maxPlants === 7`.
    - game.test.js: "trại tối đa 7 cây", và các test `bad-spot` dùng spot 7 (giờ phải là 8).
  - **Thương nhân:**
    - Đến khi trời vừa tối, khoảng 1/6 số đêm. Đi lúc trời sáng. Có sự kiện `merchantArrived` / `merchantLeft`.
    - Mỗi lần có 3 món, mỗi món làm được 1 lần.
    - Món đổi: `count` từ 3 đến 5, `tier + 1` không quá #17.
    - Món bán: bậc từ 8 đến 17, `price` = 3 × `plantBasePrice(tier)`.
    - `merchantDeal`:
      - Đổi lấy hạt từ túi trước rồi mới tới kho.
      - Trả các lỗi `not-enough`, `no-money`, `deal-done`, `not-found`, `no-merchant`.
      - Túi và kho đầy thì trả `bag-full`, không mất xu, không mất hạt.
    - Save/load giữ thương nhân. Save cũ không có field này thì nạp ra `merchant: null`.
    - A đã tự kiểm tra bằng script nháp (15 điểm, tất cả qua). C viết test chính thức.

  Xong khi: `node tests/run.js` qua hết, 0 hỏng. Báo A rồi quay lại C-15.
- [x] C-15 **Làm ngay.** Người dùng: "thêm số từ mỗi cấp khoảng 500 từ, nếu cấp đó k có đủ thì thôi tự căn chỉnh hợp lý". Xem Q19.
  - **Mục tiêu:** mỗi bộ `a1`, `a2`, `b1`, `b2` khoảng 500 từ. Hiện có 238 / 229 / 188 / 157.
    - Chỉ thêm từ thật sự thuộc cấp đó theo cách chia của TOCFL 華語八千詞.
    - Nếu một cấp không đủ từ hợp lệ, chẳng hạn vì luật "một chữ Hán chỉ ở một bộ" hay "không trùng nghĩa", thì dừng ở số hợp lý. Không nhét từ cấp khác vào cho đủ.
    - Ghi số cuối cùng và lý do vào README.
  - **Giữ save cũ:**
    - Không đổi `id`, `hanzi` hay thứ tự của từ đang có. Từ mới đánh số tiếp, ví dụ `a1-239`.
    - Tiến độ học (Leitner) của người chơi đang lưu theo id, phải còn nguyên.
  - **Giữ đúng luật trong `data/vocab/README.md`:**
    - Phồn thể theo cách viết ở Đài Loan.
    - Pinyin có dấu theo thanh gốc, riêng 一 và 不 theo biến điệu.
    - Nghĩa tiếng Việt ngắn, không trùng nghĩa trong một bộ. Nghĩa gần nhau thì thêm chữ phân biệt trong ngoặc.
    - Có `pos` đúng.
    - Mỗi từ loại có ít nhất 4 từ.
  - **Nguồn:** tự soạn như các bộ hiện có, không sao chép tệp gốc. Cập nhật mục "Nguồn và giấy phép" nếu cách soạn đổi.
  - **Chất lượng:**
    - Soát từng đợt khoảng 50 từ: chữ, pinyin, thanh, nghĩa.
    - Từ nào không chắc thì bỏ, đừng đoán.
    - Thêm vào `tests/vocab.test.js` một kiểm tra pinyin hợp lệ nếu chưa có: có dấu thanh, không dùng số thanh, không có ký tự lạ.
  - **Test:** nâng ngưỡng "ít nhất 150 từ" theo số mới.

  Xong khi: `node tests/run.js` qua hết. Báo A số từ từng bộ, và với bộ nào dưới 500 thì nói vì sao.

## Câu hỏi mở
- [A] Q0 Chưa có quyền GitHub (token `gh` hết hạn, repo `farmlang` chưa có) · Trả lời: xong. Người dùng đã đăng nhập lại; A tạo repo public, push main, bật Pages (build ok, HTTP 200).
- [A] Q1 GDD không nói lúc nào là đêm (Huỳnh quang chỉ thấy rõ vào ban đêm) · Trả lời: 25% cuối mỗi ngày game là đêm (`NIGHT_START = 0.75`).
- [A] Q2 Tiền ban đầu? · Trả lời: 0 xu. Hạt đầu tiên lấy từ băng chuyền.
- [A] Q3 "2 + số câu đúng liên tiếp" có tính câu hiện tại không? · Trả lời: có. Câu đúng ngay đầu tiên được 3 xu, tối đa 20. `firstTry = false` → chuỗi về 0, không thưởng.
- [A] Q4 Mèo trong kho có chiếm chỗ không? · Trả lời: mỗi con chiếm 1 ô kho.
- [A] Q5 "Thu hoạch tất cả" khi túi đầy? · Trả lời: nông sản vào túi, tràn sang kho. Nếu cả hai đầy thì cây đó giữ nguyên trạng thái đầy.
- [A] Q6 Cây tàn trong trại đi đâu? · Trả lời: thành món `withered` vào túi (tràn sang kho, rồi vào thùng phân), giải phóng chỗ trong trại.
- [A] Q7 Tab ẩn có tính là "game đang mở" không? · Trả lời: không. Hơn 2 giây không tick thì tính như offline: cây đại thụ, băng chuyền, mèo và ngày dừng; ô đất và trại vẫn tính thời gian.
- [A] Q8 Đột biến tung lúc nào? · Trả lời: lúc cây lớn xong, dùng thời tiết lúc trồng. Đột biến từ phân bón bón trong lúc cây đang lớn được giữ lại.
- [A] Q9 Hạt có bán được không? · Trả lời: không. GDD chỉ nói bán cây và nông sản.
- [C] Q10 Bảng "xác suất theo cấp" trong GDD lệch công thức ở các cấp 50–450 (khớp ở cấp 1 và 500). Bảng được lập với L = cấp/500, còn công thức trong GDD và odds.js dùng L = (cấp − 1)/499. Ví dụ cấp 50: GDD Quý 4,08%, #20 1 trên 388.936; odds.js 4,05%, 1 trên 392.663. GDD bảo tính bằng công thức nên C giữ odds.js, hoãn test 9 dòng giữa. A chọn: giữ (cần sửa bảng GDD) hay đổi L? · Trả lời: giữ công thức L = (cấp − 1)/499 như GDD định nghĩa và dặn "tính trực tiếp bằng công thức". 9 dòng giữa của bảng chỉ là minh họa lệch: bỏ hẳn 9 test đó (không để SKIP). GDD chỉ đọc nên không sửa bảng; A báo người dùng.
- [C] Q11 Dòng "Tổng đã tiêu" trong bảng giá nâng cấp GDD cộng giá chưa làm tròn, game trừ giá đã làm tròn, nên lệch vài xu (cấp 500: GDD 20.774.347, thực tế 20.774.345). C test với sai số ±5 xu. · Trả lời: đồng ý. Xu là số nguyên nên game đúng khi trừ giá đã làm tròn. Giữ sai số ±5 xu.
- [C] Q12 Bộ từ vựng do C tự soạn, chia cấp tham khảo TOCFL 華語八千詞 nhưng chưa đối chiếu từng dòng với tệp TOCFL chính thức (không tải được trong sandbox). Dự án chưa có giấy phép, data/vocab/README.md đang ghi "theo giấy phép chung của dự án". Người dùng chọn giấy phép (ví dụ MIT cho code, CC BY 4.0 cho dữ liệu)? · Trả lời: người dùng chọn MIT cho mã nguồn và hình vẽ (file LICENSE ở gốc repo), CC BY 4.0 cho bộ từ vựng trong data/vocab/. C ghi dòng giấy phép ở C-10.
- [Người dùng] Q13 Xếp chồng hạt và cây? · Trả lời: người dùng xác nhận "hạt giống cùng loại cùng mutation hoặc không mutation có thể stack chung với nhau". Core đã làm vậy: cùng loại + bậc + bộ đột biến (không phân biệt thứ tự) thì chung một ô, tối đa 99. Theo GDD, hạt chưa có đột biến (đột biến tung khi cây lớn xong), nên mọi hạt cùng bậc đều chung ô.
- [Người dùng] Q14 Điều khiển bằng bấm chuột hay nhân vật đi lại? · Trả lời: người dùng yêu cầu "game dạng có nhân vật di chuyển tương tác, chứ k phải click". A chọn điều khiển: máy tính dùng WASD/mũi tên + E/Space; điện thoại dùng điều khiển ảo + nút hành động. Các bảng vẫn bấm được. Task B-13.
- [C] Q15 Đi xuyên đèn lồng khi máy giật: `step` trong src/ui/player.js nhảy thẳng tới vị trí mới, mà app.js cho một bước dài tới 0,05 giây (16px). Hộp chân cao 10px, nên vật mỏng hơn 6px bị đi xuyên theo chiều dọc: 3 đèn lồng (va chạm 8×6) ở (1062,294), (1268,144), (466,764). Ở 60 khung hình/giây thì không xuyên. Gợi ý cho B: chia bước trong `step` thành các đoạn ≤ 8px, hoặc cho va chạm đèn lồng sâu ít nhất 8px. Test C-11 đang hoãn đúng trường hợp này; B sửa xong test tự chuyển sang qua. · Trả lời:  · Trả lời (A): lỗi thật, B sửa trong lúc làm B-14 (chia nhỏ bước trong `step`, mỗi đoạn ≤ 8px). Sửa xong thì test hoãn trong tests/world.test.js phải tự chuyển sang qua. · Đã sửa (B, 2026-12-06): `step` chia đoạn ≤ 8px, test hết hoãn.
- [B] Q16 Ở cấp 201, #20 Hoa Ưu Đàm (0,00185%) dễ ra hơn #19 Tuyết liên (0,00172%), có phải lỗi? · Trả lời (A): không phải lỗi, đúng GDD. #20 = P_Quý·r^14 gom cả phần đuôi, #19 = P_Quý·(1−r)·r^13, nên #20 ≥ #19 khi r ≥ 0,5. GDD ghi rõ: ở cấp 1 hai bậc bằng nhau, ở cấp 500 #20 đạt 0,1% (khi đó #19 là 0,064%). Giữ nguyên, đã báo người dùng.
- [A] Q17 Nhịp lên cấp cây đại thụ (A-08 cân bằng). Mô phỏng C-09 (`node tests/sim.js --hours 80`, người chơi nhặt mọi hạt liên tục): với giá nâng hiện tại 50 × 1,018^n, cây đạt cấp 500 sau khoảng 12–16 giờ, thu 600–700 nghìn xu/giờ. Thử các giá khác: tăng hệ số lên 1,019 thì mất 17–21 giờ; lên 1,02 thì sau 80 giờ mới cấp 497; base 150 thì sau 80 giờ mới cấp khoảng 487. Thời gian nhạy với giá vì thu nhập tăng theo cấp. · Trả lời: người dùng chọn khoảng 30–40 giờ → A-09.
- [Người dùng] Q18 Đổi luật so với GDD (GDD chỉ đọc nên ghi ở đây, phần này thắng GDD): (1) cây trong vườn thu hoạch vô hạn, không tàn; đứng gần cây có thể nhổ về túi để bán hoặc đặt cây khác. 12 ô đất giữ như cũ. (2) Hạt chia 5 nhóm độ hiếm, mỗi nhóm 4 bậc: Thường #1–4 (aura trắng), Hiếm #5–8 (xanh nước), Sử thi #9–12 (tím), Huyền thoại #13–16 (vàng), Thần thoại #17–20 (đỏ). Chỉ đổi phần hiển thị; công thức tỉ lệ và các ngưỡng giữ như GDD. (3) Bỏ khúc cây giữa lối đi. · Đã giao: A sửa core (bỏ `FARM.harvests`, thêm `uprootFarm`), B-20, C-14, A-09.
- [Người dùng] Q19 Bộ từ vựng: mỗi cấp (A1, A2, B1, B2) khoảng 500 từ. Cấp nào không đủ từ hợp lệ thì tự căn chỉnh số hợp lý. · Đã giao: C-15.
- [Người dùng] Q20 Thương nhân ban đêm (thêm mới, GDD không có): đến khoảng 1/6 số đêm, ở tới sáng, mỗi lần mang 3 món. Món đổi: 3–5 hạt bậc n lấy 1 hạt bậc n+1, hạt nhận được tối đa #17. Món bán: thương nhân bán hạt cho người chơi, tối đa #17, giá gấp 3 giá cây cùng bậc. A chọn thêm: không hỏi từ vựng (như bón phân); món đổi lấy bậc theo bảng tỉ lệ của cấp hiện tại; món bán lấy theo bảng #8+. Hằng số ở `MERCHANT` trong config.js. · Đã giao: A làm core, B-22, C-16.
- [Người dùng] Q21 Vườn có 8 chỗ thay vì 7 (`FARM.maxPlants = 8`). · Đã giao: A làm core, B-22, C-16.
- [Người dùng] Q22 Mèo nhặt hạt thì bỏ thẳng vào túi, túi đầy thì vào kho. Bỏ hẳn ngưỡng ủ phân của mèo (GDD có, người dùng bỏ). Túi và kho đều đầy thì mèo ngừng nhặt và báo cho người chơi. Người chơi tự nhặt vẫn theo GDD: túi, rồi kho, rồi thùng ủ. · Đã giao: A làm core, B-23, C-17.
- [Người dùng] Q23 Bảo hiểm 12 phút cho hạt #9 trở lên (GDD: #8+). Hỏi lại khi ủ phân vẫn từ #8. Món bán của thương nhân theo bảng bảo hiểm nên giờ là #9–17. Mô phỏng 2 seed: cấp 500 sau 35–40 giờ, vẫn trong mục tiêu Q17. · Đã giao: A làm core, C-18, B-24 (sửa chữ #8).
- [Người dùng] Q24 (2026-12-07, thêm mới, GDD không có): (1) Bậc bảo hiểm thấp nhất tăng 1 sau mỗi 100 cấp cây đại thụ: cấp 1–99 #9, 100–199 #10, …, cấp 500 #14 (`pityMinTier`). (2) Hạt hiếm cây tự thả trước khi tới hạn không đặt lại đồng hồ bảo hiểm, nên cứ đủ 12 phút là có 1 hạt bảo hiểm. (3) Đền thờ, tối đa 100 cấp: tỉ lệ ngày có thời tiết tăng đều từ 20% (cấp 0) lên 60% (cấp 100). Giá 2.000 × 1,087^cấp, tổng khoảng 96 triệu xu (người dùng chọn khoảng 100 triệu). (4) Dời thùng ủ phân tới trước lối đi từ suối vào vườn. Mô phỏng 60 giờ, 2 seed: cấp 500 sau 24–32 giờ (vườn) và 37–38 giờ (vườn + mèo). · Đã giao: A làm core, B-25, C-19.
- [Người dùng] Q25 (2026-12-07, thêm mới): thỉnh thoảng có thú vật và người dân đi qua đi lại cho sinh động; dòng suối sinh động hơn. A chọn thêm: chỉ trang trí, không tương tác, không lưu; không dùng mèo (khỏi lẫn mèo người chơi); ban đêm ít hơn; đồ họa nhẹ thì bớt; giữ mục tiêu khung hình của B-24. · Đã giao: B-26.

## Nhật ký
- 2026-12-06 [A] A-01, A-02: dựng repo local (main), config.js, odds.js, economy.js, game.js tạm, FarmLangJob.md. Chuyển tài liệu thiết kế cũ sang docs/GDD.md. Giao đợt 1 cho B và C.
- 2026-12-06 [C] C-01: tests/core.test.js, 210 test qua, 9 dòng bảng xác suất theo cấp hoãn chờ Q10.
- 2026-12-06 [C] C-02: src/data/ (20 cây, 7 đột biến, 7 thời tiết, 12 mèo, 125 trang phục), tên đối chiếu từng ô với bảng GDD, test qua.
- 2026-12-06 [A] A-03, A-04, A-05, A-07: lõi game thật (lưu, vòng lặp, túi đồ, ô đất, trại, thùng phân, mèo, nâng cấp, trang phục, kho), tự kiểm 30 trường hợp qua. Merge agent-c (C-01, C-02) vào main. Trả lời Q10, Q11. Giao thêm C-06.
- 2026-12-06 [C] C-03: data/vocab a1 238, a2 229, b1 188, b2 157 từ; test trường, id, pinyin, chữ giản thể qua. Bỏ 9 test dòng giữa theo Q10. Hỏi Q12 về giấy phép.
- 2026-12-06 [A] Tạo repo public github.com/phomaitrungmuoi/farmlang, push main, bật GitHub Pages. Merge agent-c (C-03). Q0 xong, Q12 chờ người dùng.
- 2026-12-06 [C] C-04: src/vocab/leitner.js (pickWord, recordAnswer, makeChoices, masteredCount); test thống kê 70/30, trọng số 5:4:3:2:1, từ sai quay lại sau 2 câu, đáp án nhiễu cho cả 812 từ qua.
- 2026-12-06 [C] C-05: src/vocab/quiz.js + quiz.css. Thử trên trình duyệt (8002): sai → hiện đáp án 2 giây rồi đổi từ, đúng → resolve { firstTry }, phím 1–4, setDecks lọc giá trị lạ, 380px không tràn, không lỗi console. Chưa làm openVocabStats (M3).
- 2026-12-06 [A] Thêm B-06 (làm lại cảnh theo phản hồi người dùng: ô nhỏ lại, cây đại thụ, thêm chi tiết map) và B-07 (hình riêng cho 20 hạt, 20 cây × 4 giai đoạn, 12 mèo).
- 2026-12-06 [B] B-01..B-05 (nhánh agent-b): khung cảnh 6 khu + biến CSS, bộ hình SVG + assets/preview.html, mountUI (băng chuyền, nhặt, trồng/thu qua check → askQuiz, thanh tiến độ), HUD + túi đồ + quầy bán + toast, thông báo hạt hiếm 3 mức + Web Audio. Đã thử với game.js thật: nhặt → trồng → thu → bán (+32 xu Cỏ ba lá), 380px không tràn, không lỗi console, tests qua.
- 2026-12-06 [C] C-06: tests/game.test.js, 61 test qua API game (localStorage giả, setSeed, advance). 30 giờ mô phỏng: khoảng cách lớn nhất giữa hai hạt #8+ đúng 12 phút. Không thấy core lệch GDD. Tổng 334 test qua.
- 2026-12-06 [A] Merge agent-b (B-01..B-05) và agent-c (C-04..C-06), 334 test qua. A tự chơi thử trên localhost: nhặt → trồng (câu hỏi) → lớn → thu (sai 1 lần: hiện đáp án, đổi từ, chuỗi về 0) → bán +10 xu; 380px không tràn; không lỗi console. Push, Pages build ok. **M1 xong.** Lỗi tìm thấy: chữ nhãn và pinyin trong quiz gần trùng màu nền → C-07. Giao đợt 2: B-08..B-12 (sau B-06, B-07), C-07..C-09. Ghi Q13.
- 2026-12-06 [C] C-07: nhãn, pinyin, lời giải dùng var(--wood-dark) #7a4d2b trên #fbefd5 = 6,3:1 (đo bằng computed style trên trình duyệt). Sửa luôn nút đáp án đúng/sai: chữ trắng trên #7fae4a chỉ 2,6:1, đổi sang #4a7a2c (5,1:1) và #b23f2f (5,8:1).
- 2026-12-06 [C] C-08: openVocabStats() trong quiz.js (bảng đã gặp/đã thuộc theo bộ và tổng, biểu đồ 5 hộp, chuỗi đúng), đóng bằng nút, Esc hoặc bấm nền. vocabStats() thuần trong leitner.js có test. Thử ở 380px: số liệu đúng, không lỗi console. Ghi chú cho B: ở 380px trang rộng 394px, phần tràn là dãy quầy `.stall` (không phải quiz).
- 2026-12-06 [A] Người dùng chọn giấy phép: thêm LICENSE (MIT, ngoại lệ CC BY 4.0 cho data/vocab/), mục Giấy phép trong README, giao C-10. Người dùng đổi sang nhân vật di chuyển: thêm B-13 (ưu tiên sau B-06), ghi Q14.
- 2026-12-06 [C] C-09: tests/sim.js (`node tests/sim.js --hours 50 [--seed N] [--step ms]`), 4 chiến lược: Bán ngay, Vườn (#8+), Vườn (#8+) + mèo, Chỉ nâng cây. 50 giờ chạy ~5 giây. Kết quả seed 1 và 2 (người chơi nhặt mọi hạt liên tục, đúng 80%): cấp 100 sau 0,3–0,7 giờ, cấp 200 sau 1,1–1,6 giờ, cấp 500 sau 12–16 giờ; 610–690 nghìn xu/giờ (trung bình 50 giờ); mèo đầu tiên ~0,5 giờ; 11–14% cây có đột biến. Vườn chỉ hơn bán ngay ~5–10%; đưa cây #1 vào vườn làm chậm hẳn (chiếm chỗ 50 lượt). Cho A cân nhắc ở M3: các cấp đầu rất rẻ so với thu nhập.
- 2026-12-06 [A] Gộp agent-c (C-07, C-08, C-09), 337 test qua. Đã xem quiz trên trình duyệt: nhãn và pinyin đọc rõ. Số liệu C-09 (cấp đầu quá rẻ) để A xem khi cân bằng ở M3.
- 2026-12-06 [C] C-10: data/vocab/README.md ghi CC BY 4.0 kèm link giấy phép, cách ghi công "Bộ từ vựng The FarmLang (link repo), CC BY 4.0", và chỉ sang LICENSE (MIT) cho mã nguồn.
- 2026-12-06 [A] Gộp agent-c (C-10): data/vocab/README.md ghi CC BY 4.0 và cách ghi công.
- 2026-12-06 [B] B-06 + B-13: cảnh thành thế giới 1440×960 có va chạm, camera theo nhân vật, cây đại thụ/băng chuyền/kho/thùng ủ chi tiết. Nhân vật 4 hướng vẽ theo lớp (5 ô trang phục), WASD/mũi tên + E/Space, I mở túi, Esc đóng, phím 1–9 chọn hạt; 380px có cần ảo + nút hành động đổi nhãn. Đã chơi trọn vòng M1 bằng bàn phím (nhặt → trồng → thu → bán → mở ô) và nhặt hạt bằng cần ảo ở 380px. Ảnh: `.refs/b06-1280.png`, `.refs/b06-380.png`.
- 2026-12-06 [A] Gộp agent-b (B-06, B-13), 337 test qua. A tự chơi thử: bàn phím đi lại, va chạm ô đất và hàng rào, camera theo, nhặt hạt bằng E, mở bảng mua ô, Esc đóng, trồng hạt qua quiz, gợi ý thời gian còn lại; ở 380px cần ảo đi được, nút hành động nhặt hạt, không tràn ngang; không lỗi console. Ảnh gửi người dùng duyệt.
- 2026-12-06 [A] Người dùng duyệt ảnh B-06, yêu cầu "làm cho các chi tiết tự nhiên hơn, game làm chi tiết hơn, render từng hình ảnh riêng cho từng loại hạt". B-07: làm 20 hạt trước, gửi ảnh duyệt. Thêm B-14 (cảnh tự nhiên hơn, trước M2) và C-11 (test đi tới được mọi chỗ).
- 2026-12-06 [C] C-11: tests/world.test.js, 40 test qua + 1 hoãn: đi chéo (chạy createInput thật với DOM giả), PLAYER_START, đi thẳng vào 56 vật cản từ 4 phía, đi ngẫu nhiên 30.000 bước, BFS lưới 8px tới 12 ô đất, 4 quầy, thùng ủ, kho, cây đại thụ, bảng bảo hiểm, mọi vị trí hạt trên băng chuyền, trong vườn và 7 chỗ đặt cây. REACH, SEED_PX, dt tối đa đọc thẳng từ src/ui/app.js. 1 test hoãn chờ Q15 (đi xuyên đèn lồng khi bước dài). Tổng 377 qua.
- 2026-12-06 [A] Gộp agent-c (C-11), 377 test qua, 1 hoãn chờ Q15. Giao B sửa Q15 trong B-14.
- 2026-12-06 [A] Gộp agent-b: 20 hạt hình riêng (B-07 phần hạt), bản nháp 80 hình cây, sửa Q15. 378 test qua, 0 hoãn. Gửi người dùng duyệt `.refs/b07-seeds.png`. B-07 còn hoàn thiện cây và 12 mèo.
- 2026-12-06 [B] B-07: 20 hạt riêng (gắn với cây, càng hiếm càng lấp lánh), 20 cây × 4 giai đoạn riêng (ô đất chọn theo 25/60/100%, sen nằm trong chậu nước), 12 mèo ngồi khác dáng, tai, mặt, lông, hoa văn. `assets/preview.html` có đủ nhãn. Ảnh: `.refs/b07-seeds.png`, `.refs/b07-plants.png`, `.refs/b07-cats.png`. Sửa luôn Q15 (step() chia đoạn ≤ 8px).
- 2026-12-06 [A] Gộp agent-b: B-07 xong (80 hình cây, 12 mèo trong src/ui/cats.js), 378 test qua. Gửi người dùng duyệt `.refs/b07-plants.png`, `.refs/b07-cats.png`. B làm tiếp B-14.
- 2026-12-06 [B] B-14: nền đất mới trong src/ui/terrain.js. Gồm cỏ loang nhiều sắc có chỗ trụi, sân đất có cục đất, 6 lối đất mép cong cỏ lấn (gạch chỉ còn một khoảnh trước quầy bán), cụm cỏ hoa và cỏ ba lá dày ở chân rào, gốc cây, mép quầy, cành khô, lá rụng, nấm, vũng nước, ao (1262,268) có bèo, đá, lau sậy, va chạm riêng, rừng 3 lớp viền map. Thêm vân gỗ, mắt gỗ, dây leo trên rào, luống đất gợn và vân gỗ khung ô đất, bóng đổ cùng lệch phải xuống. Sự sống: cỏ hoa đung đưa lệch nhịp, bướm, chim sà, gợn nước, lá rơi thưa. Đêm (t ≥ NIGHT_START): phủ xanh đậm, quầng đèn lồng, bướm đêm. Dời 2 đống rơm và 1 cây nhỏ cạnh ao. Tên export không đổi, 378 test qua. Ảnh: `.refs/b14-1280.png`, `.refs/b14-380.png`.
- 2026-12-06 [A] Gộp agent-b (B-14), 378 test qua. A chơi thử bản mới (mở qua 127.0.0.1 vì trình duyệt giữ bản cũ trong bộ nhớ đệm): đi lại, ao chặn đúng, nhặt hạt, bảng cây đại thụ mở/đóng; không lỗi console. Gửi người dùng duyệt `.refs/b14-*.png`. B làm tiếp B-08.
- 2026-12-06 [B] B-08: vườn trong src/ui/garden.js. 7 chỗ hiện cây trưởng thành, mỗi chỗ có thanh chu kỳ 5 phút, số lượt còn lại, và nhún nhảy khi chín. Đứng gần chỗ trống hoặc biển "Vườn" ngoài cổng (446,404) để đặt cây từ túi (moveToFarm, phím 1–9). Đứng gần cây chín hoặc biển để "Thu hoạch tất cả" (check → askQuiz → harvestFarmAll). Tối đa 4 mèo đi lang thang trong vườn, đứng yên khi được nhắm. Bấm E mở menu Sờ/Ôm/Chải (interactCat), hiện thời gian chờ đếm ngược và thanh thân thiết. Đã thử với game thật: mua 4 hộp mèo, đặt cây, sờ mèo, thu hoạch qua câu hỏi (+3 nông sản, còn 49 lượt). 378 test qua. Ảnh: `.refs/b08-1280.png`, `.refs/b08-380.png`. Lưu ý: core không lưu vị trí chỗ, nên cây mới luôn vào chỗ trống đầu tiên theo thứ tự.
- 2026-12-06 [A] Gộp agent-b (B-08 vườn), 378 test qua. A chơi thử: đi tới biển Vườn, đặt cây qua bảng (phím 1), thu hoạch tất cả qua câu hỏi (cây khổng lồ cho 4), không lỗi console. Core thêm `spot` cho cây trong vườn (`moveToFarm(id, { spot })`, lỗi `spot-busy`/`bad-spot`, save cũ tự xếp chỗ). Giao B-15 (UI dùng spot) và C-12 (test).
- 2026-12-06 [B] B-15: garden.js vẽ cây theo p.spot. Đứng gần chỗ trống bấm E ("Đặt cây vào chỗ này") gọi moveToFarm(id, { spot }); đặt từ biển Vườn thì bỏ spot. Đã thử với game thật: đặt cây ở chỗ thứ 5 (spot 4) thì cây hiện đúng chỗ đó. Cho cây ở chỗ 0 tàn thì cây ở chỗ 1 và chỗ 4 đứng yên (vẽ ra -P--P--). 378 test qua.
- 2026-12-06 [C] C-12: 14 test spot trong tests/game.test.js: save cũ thiếu spot xếp 0,1,2; save lẫn cũ/mới không đè chỗ; đặt đúng chỗ; spot-busy; bad-spot với -1, 7, 1.5, "2", NaN và túi không bị trừ; bỏ spot vào chỗ trống đầu tiên; cây tàn rời vườn, cây khác giữ spot, chỗ trống dùng lại được. Ghi chú: `spot: null` được coi như bỏ spot (do `??`). Test Q15 (đèn lồng) giờ đã qua sau khi gộp main. Tổng 392 qua, 0 hoãn.
- 2026-12-06 [A] Gộp B-15 (vườn vẽ và đặt theo spot) và C-12 (14 test spot), 392 test qua. `{ spot: null }` được coi như không truyền spot, giữ nguyên.
- 2026-12-06 [B] B-09: quầy Nâng cấp cây bỏ nhãn "Sắp có" (quầy bán vốn đã mở), bấm E mở bảng nâng cấp. Bảng hiện cấp hiện tại → cấp sau, giá (upgradeCost), số xu đang có, nút nâng (mờ khi thiếu tiền hoặc đã cấp 500), và bảng xác suất 20 hạt của cấp này cạnh cấp sau (tierOdds), có ▲/▼ khi số hiện ra đổi. Nâng xong bảng tự vẽ lại. Đã thử với game thật: cấp 1→2 trừ 51 xu, cấp 201→202 trừ 1.772 xu, bảng đổi theo cấp. 392 test qua. Ảnh: `.refs/b09-380.png`.
- 2026-12-06 [A] Gộp agent-b (B-09 quầy nâng cấp cây), 392 test qua. Trả lời Q16: #20 ≥ #19 là đúng GDD.
- 2026-12-06 [B] B-10: src/ui/compost.js. Bấm E ở thùng ủ phân mở bảng có 2 thẻ. "Ủ phân": thanh điểm p/100, chọn hạt hoặc cây tàn trong túi và kho, nút Ủ 1 hoặc Ủ hết (compost). Hạt #8+ trả need-confirm thì hỏi "Ủ thật không?" rồi gọi lại với confirmed. "Bón phân": chọn gói, rồi chọn mục tiêu theo 3 nhóm Ô đất / Cây trong túi và kho / Cây trong vườn (applyFertilizer với plot, stackId, farmPlantId); cây đã có đột biến đó thì nút mờ. Sự kiện fertilizerMade: gói phân bay lên khỏi thùng, thùng nảy, kèm toast. Đã thử với game thật: hạt #9 bị hỏi lại, cây tàn +10, vượt 100 ra 1 gói Sương giá có hiệu ứng, bón được cho cả 3 loại mục tiêu. 392 test qua. Ảnh: `.refs/b10-380.png`. Đột biến chưa lên hình cây (thuộc B-12).
- 2026-12-06 [A] Gộp agent-b (B-10 thùng ủ phân, bón phân 3 loại mục tiêu), 392 test qua.
- 2026-12-06 [B] B-11: src/ui/catshop.js. Quầy Hộp mèo bỏ nhãn Sắp có. Bấm E mở bảng: nút mua hộp (buyCatBox) với hiệu ứng hộp lắc, nắp bật, mèo nhảy ra, kèm báo mèo vào vườn hay vào kho; có tỉ lệ ra mèo. Danh sách mèo Trong vườn (n/4) và Trong kho: hình, tên, nhặt đến #, chu kỳ, thanh thân thiết, nút Ra vườn / Cất vào kho (placeCat), nút Bán 600 xu bấm 2 lần mới bán (sellCat). Ô chọn ngưỡng ủ phân cho mèo (setCatCompostThreshold, từ "Không ủ hạt nào" đến #1–#20). Sự kiện seedPicked của mèo: dấu chân trên hạt ở băng chuyền, bong bóng hạt trên đầu mèo trong vườn. Nếu mèo nhặt hạt ngay lúc hạt vừa ra, chưa kịp vẽ, thì dựng hạt tạm ở đúng chỗ. Đã thử với game thật: mua hộp (-2.000, vườn đủ nên vào kho), đổi chỗ 2 con, bán (+600 sau khi hỏi lại), đổi ngưỡng 4, mèo nhặt hạt có cả 2 hiệu ứng. 392 test qua. Ảnh: `.refs/b11-shop.png`.
- 2026-12-06 [A] Gộp agent-b (B-11 hộp mèo: mua, đặt, cất, bán, ngưỡng ủ, hiệu ứng mèo nhặt hạt), 392 test qua.
- 2026-12-06 [B] B-12: plantBody/plantSVG(tier, stage, mutations, extraFilter) trong flora.js vẽ đột biến lên hình cây ở ô đất, túi, kho, vườn và bảng bón phân. Khổng lồ: cây to 1,28 lần, được vượt khung. Sương giá: bông tuyết và viền băng. Hoàng kim: ánh vàng kèm lấp lánh. Huỳnh quang: quầng xanh vàng, mờ ban ngày, sáng và nhấp nháy khi .night. Hỏa diễm: lửa lay động. Pha lê: trong và có mặt cắt. Tinh vân: tím kèm sao. Băng Hỏa: vòng nửa xanh nửa cam. Cây tàn vẫn xám. Thời tiết trong src/ui/weather.js: 7 lớp phủ CSS (mưa phù sa, sương muối, nắng vàng, cực quang, hạn hán, mưa đá, mưa sao băng), ẩn bớt hạt ở 380px. Sự kiện dayChanged hiện bảng "Ngày N · thời tiết · dễ ra đột biến gì" trong 4 giây. Ngày/đêm theo đồng hồ đã có từ B-14. preview.html có thêm 2 cây × 7 đột biến + Băng Hỏa, một hàng ban đêm, và 7 ô thời tiết. Đã thử với game thật: sang ngày ra Sương muối thì có bảng và lớp sương; ô có cây frost hiện bông tuyết; cây gold trong vườn lấp lánh; không lỗi console. 392 test qua. Ảnh: `.refs/b12-mutations.png`, `.refs/b12-weather.png`, `.refs/b12-game.png`.
- 2026-12-06 [A] Gộp agent-b (B-12), 392 test qua, Pages build 197f676. A chơi thử M2 trên Pages, bắt đầu từ save mới: nhặt hạt bằng E, trồng qua câu hỏi (+3 xu), thu hoạch, bán (+18 xu), nâng cây 1→2 (−51), mua hộp mèo (−2.000, mèo vào vườn), đặt cây vào vườn, vuốt ve mèo (5/100, chờ 10:00), ủ phân ra gói Hoàng kim, bón cho cây trong vườn, mở ô 5 (−500), sang ngày 3 trời Hạn hán. Ở 380px không tràn, save giữ sau khi tải lại, không lỗi console. Lỗi tìm thấy: khung thông báo thời tiết không ẩn được (B-16).
- 2026-12-06 [B] B-16: thêm luật chung `[hidden] { display: none !important; }` ở đầu styles/main.css, nên mọi phần tử dùng hidden đều ẩn được dù CSS đặt display. Rà các chỗ dùng hidden: chỉ có .weather-banner (display:flex, là lỗi này) và .prompt (không đặt display). Đã thử: lúc thường khung thông báo 0×0 (display none); sang ngày mới hiện 127×70; hết 4 giây ẩn lại 0×0. 392 test qua.
- 2026-12-06 [A] Gộp B-16 ([hidden] luôn ẩn), Pages build ec4d40f. Kiểm tra trên Pages: khung thời tiết ẩn đúng, đầu ngày hiện 4 giây rồi ẩn. **M2 xong.** Mở M3: B-17 nhà kho, B-18 trang phục, B-19 cài đặt và tóm tắt khi quay lại (main.js truyền `offlineMs` vào mountUI), C-13 test nhà kho và trang phục. A-08 cân bằng làm sau playtest M3.
- 2026-12-06 [C] C-13: 41 test mới. tests/game.test.js 38 test: moveItem hai chiều, dồn chồng tối đa 99, chuyển một phần, khác đột biến không chồng, đích đầy trả storage-full/bag-full không mất đồ, đích còn ít chỗ thì chuyển phần vừa đủ, mèo trong kho chiếm ô, upgradeStorage 5.000 rồi 10.000 và +50 ô, no-money; buyClothing đúng giá hàng 1/2/25, owned, no-money, 7 id lạ, equip/tháo/sai ô/chưa có. tests/data.test.js 3 test đọc bảng trang phục trong docs/GDD.md, so đủ 125 tên và 25 giá. Không thấy core lệch GDD. Lưu ý: hợp đồng ghi state ban đầu `clothing.owned = ["hat-2"]` (Nón lá đang đội) nhưng state.js khởi tạo `owned: []`, không đội gì. Tổng 433 qua.
- 2026-12-06 [A] Gộp agent-c (C-13, 41 test), 433 test qua. Hợp đồng sửa theo state.js: người chơi mới chưa có trang phục nào (trước ghi nhầm là có sẵn Nón lá; GDD không ghi đồ có sẵn).
- 2026-12-06 [B] B-17: nhà kho (E ở nhà kho) hai cột Túi/Kho, Cất/Lấy 1 và hết qua moveItem, mèo trong kho chiếm ô, nâng kho 5.000→10.000→20.000; thử với game thật và 380px.
- 2026-12-06 [A] Gộp agent-b (B-17 nhà kho), 433 test qua sau khi gộp.
- 2026-12-06 [B] B-18: trang phục 125 món (5 lớp, 3 hướng, hàng 21–25 có hiệu ứng), quầy mặc thử/mua/mặc/bỏ; ảnh .refs/b18-clothes.png, .refs/b18-game.png, .refs/b18-shop-380.png chờ người dùng duyệt (commit d278a25).
- 2026-12-06 [A] Gộp agent-b (B-18 trang phục: 125 món vẽ theo lớp, quầy mặc thử/mua/mặc/bỏ), 433 test qua. Gửi người dùng duyệt `.refs/b18-*.png`.
- 2026-12-06 [B] B-19: bánh răng trên HUD mở cài đặt (chọn bộ A1–B2, luôn giữ 1; Thống kê từ vựng; Chơi lại từ đầu hỏi 2 lần rồi nạp save mới), bảng tóm tắt khi vắng ≥ 1 phút có ghi chú giới hạn 12 giờ; ảnh .refs/b19-settings-380.png, .refs/b19-away.png (commit 0885fff).
- 2026-12-06 [A] Gộp agent-b (B-19 cài đặt, thống kê, tóm tắt khi vắng), 433 test qua. Ghi nhận: quiz.js giữ `vocab` trong module, nên sau `game.reset()` phải tải lại trang (B đã làm vậy).
- 2026-12-06 [A] B xong cả 3 task M3. A chạy mô phỏng cân bằng (Q17), hỏi người dùng mục tiêu nhịp lên cấp 500.
- 2026-12-06 [A] Người dùng đổi luật (Q18): vườn thu vô hạn và nhổ được cây, 5 nhóm độ hiếm chỉ để hiển thị, bỏ khúc cây; chọn nhịp cấp 500 khoảng 30–40 giờ (Q17). Core: bỏ `FARM.harvests` và luật cây tàn, thêm `uprootFarm`, save cũ tự bỏ `harvestsLeft`. Commit ở main local, chưa push cho tới khi C-14 sửa 5 test cũ. Giao B-20, C-14, A-09.
- 2026-12-06 [C] C-14 xong (branch agent-c): `src/data/rarity.js` (RARITIES, rarityOf) và 8 test; bỏ test 50 lượt và cây tàn, thêm test thu vô hạn, save cũ có `harvestsLeft`, `uprootFarm` (bậc, đột biến, túi rồi kho, bag-full, not-found, dùng lại chỗ); sim.js nhổ cây kém nhất khi vườn đầy. 451 test qua. Sim 80 giờ: Vườn (#8+) đạt cấp 500 sau 9,0 giờ, 6,35 triệu xu/giờ.
- 2026-12-06 [A] Người dùng báo mèo nhặt hạt bị mất. A thử trong node và trình duyệt: hạt vẫn vào túi; lỗi là không có phản hồi nào cho người chơi → B-21. Người dùng muốn bấm E vào cây đang lớn để bón phân → B-21. Đã ghép C-14: 451 qua, 0 hỏng.
- 2026-12-06 [A] Người dùng muốn mỗi cấp từ vựng khoảng 500 từ (Q19) → C-15.
- 2026-12-06 [A] A-09: `UPGRADE.growth` 1,018 → 1,026. Mô phỏng 60 giờ, 4 seed: chiến lược nhanh nhất lên cấp 500 sau 25–35 giờ, vườn + mèo 31–43 giờ. Từ cấp 1 lên 500 giờ tốn khoảng 720 triệu xu. A sửa bảng giá trong tests/core.test.js cho khớp (ngoại lệ vùng của C, chỉ đổi số).
- 2026-12-06 [B] B-20: bỏ khúc cây ở lối bên phải vườn; aura 5 nhóm độ hiếm trên mọi hạt (băng chuyền, túi, kho, bảng chọn, thùng ủ, cây đại thụ, thông báo hiếm), tên nhóm cạnh tên hạt, bảng tỉ lệ chia 5 nhóm có dòng tổng; vườn bỏ nhãn lượt, E mở menu Thu hoạch tất cả / Nhổ cây / Đóng. Ảnh .refs/b20-belt.png, .refs/b20-odds-380.png, .refs/b20-garden.png (commit 07931eb).
- 2026-12-06 [A] Đã ghép B-20: bỏ khúc cây trên lối đất (A so ảnh trước/sau), aura 5 nhóm, bảng tỉ lệ 5 nhóm, menu E vườn có Nhổ cây. 451 qua, 0 hỏng. Push lên Pages.
- 2026-12-06 [B] B-21: hạt mèo nhặt bay từ băng chuyền tới nút Túi đồ / nhà kho / thùng ủ (theo `to`), chỗ nhận nảy nhẹ, toast kho/thùng ủ tối đa 1 lần mỗi 60 giây; E ở ô đang lớn mở bảng bón phân (gói trong túi và kho, gói trùng đột biến mờ "đã có"), menu cây trong vườn thêm "Bón phân". Ảnh .refs/b21-cat.png, .refs/b21-fert.png (commit ea6115a).
- 2026-12-06 [A] Core: thương nhân ban đêm (Q20: `MERCHANT`, `state.merchant`, `merchantDeal`, 2 sự kiện mới) và vườn 8 chỗ (Q21). Ghép B-21. Main có 6 test hỏng (giả định vườn 7 chỗ) cho tới khi C-16 xong. Chưa push cho tới khi B-22 thêm chỗ thứ 8. Giao B-22, C-16.
- 2026-12-06 [C] C-16 xong (branch agent-c): sửa test vườn 7 → 8 chỗ; 25 test thương nhân (600 đêm: đến khoảng 1/6 đêm lúc trời tối, ở suốt đêm, đi lúc sáng, 2 sự kiện; 3 món; món đổi count 3–5, bậc + 1 ≤ #17; món bán #8–17, giá 3 × giá cây; merchantDeal túi trước kho sau, đủ 5 lỗi, túi và kho đầy → bag-full không mất xu và hạt; save/load giữ thương nhân, save cũ → null). 476 test qua.
- 2026-12-06 [A] Ghép B-22 phần 1 (vườn 8 chỗ) và C-16 (25 test thương nhân), cùng phần C-15 đã làm (a1 499, a2 503, b1 500, b2 352). A soát ngẫu nhiên 72 từ mới, không thấy lỗi. 476 qua, 0 hỏng. Push.
- 2026-12-06 [C] C-15 xong (branch agent-c): a1 499, a2 503, b1 500, b2 502 từ; từ cũ giữ id, chữ, thứ tự. Thêm test pinyin (khoảng trắng thừa, dấu ' đúng chỗ, mỗi âm tiết nhiều nhất một dấu), nâng ngưỡng lên 495 từ. README ghi số từ và cách soát. 479 test qua.
- 2026-12-06 [A] Ghép C-15: 4 bộ từ có 499 / 503 / 500 / 502 từ. A soát 40 từ B2 mới và 5 từ C nhờ xem kỹ (逮捕, 不禁, 珍惜, 累積, 質疑), không thấy lỗi. Push.
- 2026-12-06 [B] B-22: suối chảy thay băng chuyền (gợn sóng, bọt, bờ cỏ và đá, hạt nổi bập bềnh, hạt hết hạn chìm, có reduced-motion); thương nhân ban đêm (xe đèn lồng ở (590,650), không thêm collider; toast đến/đi; bảng 3 món đổi/mua, nút mờ ghi lý do; tự đóng khi thương nhân đi); sửa cỡ icon toast chung. Đã thử 1 lần đổi, 1 lần mua và 380px. 479 qua. Branch agent-b.
- 2026-12-06 [A] Ghép B-22: dòng suối thay băng chuyền, thương nhân ban đêm. A thử trong trình duyệt: tới đêm thứ 3 thì gặp thương nhân, mua Hạt Hoa sen (−5.952 xu), đổi 5 Bồ công anh lấy 1 Cỏ ba lá, trời sáng thì xe ẩn, bảng đóng, có toast, không lỗi console. 479 qua, 0 hỏng. Push.
- 2026-12-06 [A] Core theo Q22: mèo chỉ cất hạt vào túi rồi kho, hết chỗ thì ngừng nhặt (sự kiện `catsFull`); bỏ `setCatCompostThreshold` và `catCompostThreshold`. Main có test lỗi cho tới khi C-17 xong. Chưa push cho tới khi B-23 và C-17 xong. Giao B-23, C-17.
- 2026-12-06 [C] C-17 xong (branch agent-c): bỏ test ngưỡng ủ của mèo; thêm 10 test Q22 (túi đầy → kho; túi và kho đầy → không nhặt, hạt còn trên băng chuyền, thùng phân không tăng, catsFull đúng 1 lần và báo lại sau khi nhặt rồi đầy lại; chồng cùng bậc dưới 99 vẫn nhặt được; save cũ bỏ catCompostThreshold). 488 test qua. src/ui/catshop.js (của B) vẫn gọi setCatCompostThreshold, đã báo A.
- 2026-12-06 [B] B-23: catshop.js bỏ ô chọn ngưỡng ủ phân (và CSS .cat-threshold, import thừa); app.js bỏ nhánh compost của mèo (toast, đích bay); sự kiện catsFull hiện toast "Túi và kho đầy, mèo tạm nghỉ nhặt", tối đa 1 lần mỗi 60 giây, dùng chung bộ đếm với toast kho. Đã thử trong game: túi và kho đầy thì mèo ngừng nhặt, toast hiện 1 lần. src/ui không còn catCompostThreshold. tests/run.js còn lỗi ở game.test.js:231 cho tới khi C-17 xong. Branch agent-b.
- 2026-12-06 [A] Ghép B-23. A mở Hộp mèo trong trình duyệt: không còn ô ngưỡng, không lỗi console. 488 qua, 0 hỏng. Push các thay đổi theo Q22.
- 2026-12-06 [A] Ghép B: chữ "băng chuyền" ở giao diện đổi thành "suối" (4 chỗ). 488 qua. Push.
- 2026-12-06 [A] Người dùng báo game lag trên điện thoại. A đo ở 375×812: 16 ms mỗi khung hình đứng yên gần cây đại thụ, 1,3 ms khi dừng animation; chủ yếu là vẽ lại SVG kèm drop-shadow → B-24. Core theo Q23: `PITY_MIN_TIER` 8 → 9 → C-18. Chưa push cho tới khi C-18 xong.
- 2026-12-06 [C] C-18 xong (branch agent-c): test bảo hiểm theo `PITY_MIN_TIER` (#9): tỉ lệ giữa các bậc, #9 chiếm một nửa ở cấp 1, tỉ lệ chu kỳ cần bảo hiểm so công thức với 3.000 chu kỳ quay thật (khoảng 39%), món bán của thương nhân từ #9. Bậc hỏi lại khi ủ vẫn #8. 489 test qua.
- 2026-12-06 [A] Ghép chữ bảo hiểm #9+ của B (ab02f86). 489 qua, 0 hỏng. Push Q23.
- 2026-12-06 [B] B-24: cảnh tĩnh (nền, hàng rào, đồ trang trí, quầy, kho, thùng ủ, cây đại thụ, xe thương nhân, bờ suối, ô đất không có hiệu ứng đột biến) vẽ sẵn thành <img> qua src/ui/bake.js, bóng đổ nằm trong ảnh. Phần động (tán cây, quầng sáng, khói, hơi, đèn) tách thành lớp ảnh riêng chạy bằng CSS animation trên compositor. Bỏ 60+ CSS drop-shadow; người chơi, hạt, mèo, thanh tiến độ có lớp riêng (will-change). Đồ họa nhẹ: tự bật trên màn cảm ứng hoặc khi khung hình chậm, có công tắc trong ⚙ (key farmlang-ui). Bảng cây đại thụ dùng PITY_MIN_TIER. Đo bằng chromium headless 375×812 trước/sau cùng công cụ: đứng yên 7,7–11 → 1,0–1,6 ms, đang đi 8,4–21,5 → 1,3–2,5 ms; CPU chậm 4 lần: khoảng 33 → 6 ms. 489 qua. Branch agent-b.
- 2026-12-06 [A] Ghép B-24. A đo lại ở 375×812 gần cây đại thụ, trời Nắng vàng, đồ họa thường: đứng yên 16 → 1,3 ms, đang đi 16,7 → 1,9 ms. Đồ họa nhẹ tự bật khi màn cảm ứng: 1,0 / 1,2 ms. Số nút SVG 5.104 → 252, filter trong khung nhìn 61 → 0. 489 qua. Push.
- 2026-12-07 [A] Người dùng thêm Q24: bảo hiểm +1 bậc mỗi 100 cấp, hạt hiếm tự ra không đặt lại đồng hồ, đền thờ tăng tỉ lệ thời tiết (tối đa 100 cấp, tổng khoảng 96 triệu xu), dời thùng ủ phân. Core (47702fe): `pityMinTier`, `weatherChance`, `shrineCost`, `SHRINE`, `state.shrine`, `upgradeShrine`, lỗi `shrine-max`. A tự kiểm 12 điểm qua. Test: 488 qua, 1 hỏng (tỉ lệ pityOdds, C-19 sửa). Chưa push. Giao B-25, C-19.
- 2026-12-07 [A] Người dùng thêm Q25: người dân và thú vật thỉnh thoảng đi qua, suối sinh động hơn. Chỉ trang trí, không đụng core. Giao B-26, làm sau B-25.
- 2026-12-07 [C] C-19 xong (branch agent-c), trừ phần chờ B-25: sửa test tỉ lệ bảo hiểm ở cấp 250 theo `pityMinTier`; thêm 22 test Q24 (pityMinTier 1/99/100/199/500; rollTier bảo hiểm và hạt bảo hiểm thật ở cấp 1, 150, 500 từ pityMinTier trở lên; 2 giờ ra đúng 10 hạt bảo hiểm cách nhau 720 giây, hạt hiếm tự thả không đặt lại đồng hồ; món bán cấp 1 và cấp 450 từ pityMinTier; shrineCost(0) = 2.000, tổng 100 cấp 96.463.200; weatherChance 20/40/60/60%; đền thờ cấp 100 khoảng 60% ngày có thời tiết trong 1.500 ngày; upgradeShrine trừ đúng giá, no-money, shrine-max; save cũ → shrine.level 0). 511 test qua. `reach('đền thờ')` trong world.test.js thêm khi B-25 ghép.
- 2026-12-07 [B] B-25: đền thờ (src/ui/shrine.js) ở chỗ thùng ủ cũ, SHRINE_SPOT {60,60,112,112}, va chạm SHRINE_FOOT {72,132,88,32} ở cuối COLLIDERS. Hình miếu nhỏ tự vẽ, vẽ sẵn bằng bakeSVG, sáng thêm mỗi 25 cấp (quầng và lấp lánh), khói nhang chạy bằng transform. Bảng "Đền thờ · cấp x/100": tỉ lệ ngày có thời tiết hiện tại → cấp sau, nút nâng cấp, lỗi qua ERROR_TEXT, cấp 100 hiện "Đã tối đa". Thùng ủ dời tới COMPOST {300,700,112,112}, trước lối suối lên cổng vườn, va chạm vẫn ở COLLIDERS[0]. Bảng cây đại thụ dùng pityMinTier(level). Thử trong game (chromium headless, 1280×800 và 380px): mở thùng ủ ở chỗ mới, nâng cấp đền 0→1, hết tiền báo lỗi, cấp 100 tối đa, không lỗi console. 488 qua, 1 hỏng (pityOdds, của C-19). Branch agent-b.
- 2026-12-07 [A] Ghép C-19 (c6bf94e) và B-25 (e0f870b): 511 qua, 0 hỏng. A thử trong trình duyệt: đền thờ ở góc trái trên, thùng ủ ở chỗ mới, upgradeShrine chạy, không lỗi console. Push Q24. Còn reach('đền thờ') của C-19 và B-26.
- 2026-12-07 [C] C-19 phần cuối: world.test.js thêm `reach('đền thờ', SHRINE_FOOT)` và kiểm bệ đá nằm trong COLLIDERS. 513 test qua.
