# The FarmLang

Game nông trại chơi đơn kết hợp học từ vựng tiếng Trung phồn thể. Web tĩnh, chạy trên GitHub Pages, không có bước build.

- Luật chơi và mọi con số: [docs/GDD.md](docs/GDD.md)
- Task, trạng thái, hợp đồng module: [FarmLangJob.md](FarmLangJob.md)

## Chạy trên máy

ES modules không chạy qua `file://`, nên cần một web server tĩnh:

```bash
python3 -m http.server 8000
```

Rồi mở http://localhost:8000/

## Chạy test

```bash
node tests/run.js
```

## Giấy phép

- Mã nguồn và hình vẽ: [MIT](LICENSE).
- Bộ từ vựng trong `data/vocab/`: [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Nguồn và cách soạn: [data/vocab/README.md](data/vocab/README.md).
