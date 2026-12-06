# Bộ từ vựng

Bốn bộ `a1.json`, `a2.json`, `b1.json`, `b2.json`, mỗi phần tử:

```json
{ "id": "a1-001", "hanzi": "我", "pinyin": "wǒ", "vi": "tôi", "pos": "Pron" }
```

- `hanzi`: chữ phồn thể theo cách viết ở Đài Loan.
- `pinyin`: pinyin có dấu thanh, viết theo thanh gốc từng chữ, riêng 一 và 不 viết theo biến điệu như TOCFL (一起 yìqǐ, 不過 búguò).
- `vi`: nghĩa tiếng Việt ngắn. Trong một bộ không có hai từ trùng nghĩa.
- `pos`: từ loại, dùng để lấy đáp án nhiễu cùng loại. `N` danh từ, `V` động từ, `Adj` tính từ, `Adv` phó từ, `Pron` đại từ, `Num` số từ, `M` lượng từ, `Prep` giới từ, `Conj` liên từ. Mỗi từ loại có ít nhất 4 từ trong bộ.
- Một chữ Hán chỉ xuất hiện ở một bộ.

## Số từ (Q19)

| Bộ | Số từ | Ghi chú |
|----|------|---------|
| `a1` | 499 | 238 từ đầu giữ nguyên, thêm 261 |
| `a2` | 503 | 229 từ đầu giữ nguyên, thêm 274 |
| `b1` | 500 | 188 từ đầu giữ nguyên, thêm 312 |
| `b2` | 502 | 157 từ đầu giữ nguyên, thêm 345 |

- Mục tiêu khoảng 500 từ mỗi bộ, cả bốn bộ đều đạt nên không phải dừng sớm. A1 dừng ở 499 vì các từ còn lại của cấp này đã có ở bộ khác hoặc trùng nghĩa.
- Từ cũ giữ nguyên `id`, chữ và thứ tự; từ mới đánh số tiếp (`a1-239`, ...), nên tiến độ học đã lưu theo `id` không bị ảnh hưởng.
- Từ mới được soát từng đợt khoảng 50 từ (chữ, pinyin, thanh, nghĩa). Từ nào không chắc cách đọc ở Đài Loan thì bỏ, không đoán. Thanh nhẹ (子, 們, 麼, từ láy như 叔叔) không bỏ dấu ở âm tiết đầu.

## Nguồn và giấy phép

- Danh sách do dự án tự soạn. Cách chia cấp tham khảo danh sách từ vựng TOCFL 華語八千詞 (國家華語測驗推動工作委員會): từ thông dụng của cấp đó, không sao chép tệp gốc. Cấp của từng từ là ước lượng, chưa đối chiếu từng dòng với bản TOCFL chính thức.
- Pinyin và nghĩa tiếng Việt do dự án viết.
- Giấy phép: bộ từ vựng trong `data/vocab/` phát hành theo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Mã nguồn và hình vẽ của dự án theo MIT (file `LICENSE` ở gốc repo).
- Ghi công khi dùng lại: "Bộ từ vựng The FarmLang (https://github.com/phomaitrungmuoi/farmlang), CC BY 4.0", kèm ghi chú nếu có chỉnh sửa.
