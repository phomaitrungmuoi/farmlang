# The FarmLang – Tài liệu thiết kế game

Dec 6, 2026 · @Clod

## Tổng quan

The FarmLang là game nông trại chơi đơn, không cần mạng. Người chơi nhặt hạt từ cây đại thụ, trồng ra cây có đột biến, rồi bán hoặc đặt vào trại để lấy nông sản. Mỗi lần trồng và thu hoạch kèm một câu hỏi từ vựng tiếng Trung phồn thể.

Vòng chơi chính:

1. Cây đại thụ thả hạt lên băng chuyền. Người chơi hoặc mèo nhặt hạt.
2. Hạt tốt đem trồng vào ô đất. Hạt thừa bỏ vào thùng ủ phân để đổi phân bón.
3. Cây lớn xong thì thu hoạch vào túi đồ, có thể kèm một hoặc nhiều đột biến.
4. Bán cây lấy tiền ngay, hoặc đặt vào trại để thu nông sản mỗi 5 phút.
5. Dùng tiền nâng cấp cây đại thụ, mở ô đất, mua hộp mèo và trang phục.

Một ngày trong game dài 15 phút thực, không cần ngủ. Đầu mỗi ngày game công bố thời tiết.

## Hạt giống và độ hiếm

Có 20 loại cây, chia làm hai nhóm: **nhóm Thường** gồm #1–5 và **nhóm Quý** gồm #6–20. Ở cấp 1, mỗi bậc hiếm gấp đôi bậc trước. Cây #20 nhận luôn phần dư để tổng đúng 100%, nên ở cấp 1 nó có tỉ lệ bằng cây #19.

| # | Tên cây | Nhóm | Tỉ lệ ở cấp 1 | Khoảng 1 trên |
| --- | --- | --- | --- | --- |
| 1 | Cỏ dại | Thường | 50% | 2 |
| 2 | Bồ công anh | Thường | 25% | 4 |
| 3 | Cỏ ba lá | Thường | 12,5% | 8 |
| 4 | Rau má | Thường | 6,25% | 16 |
| 5 | Dương xỉ | Thường | 3,125% | 32 |
| 6 | Hoa cúc dại | Quý | 1,5625% | 64 |
| 7 | Hoa hướng dương | Quý | 0,78125% | 128 |
| 8 | Xương rồng | Quý | 0,390625% | 256 |
| 9 | Tre trúc | Quý | 0,1953% | 512 |
| 10 | Hoa sen | Quý | 0,0977% | 1.024 |
| 11 | Cỏ bốn lá | Quý | 0,0488% | 2.048 |
| 12 | Lan hồ điệp | Quý | 0,0244% | 4.096 |
| 13 | Tùng La Hán | Quý | 0,0122% | 8.192 |
| 14 | Hoa quỳnh | Quý | 0,0061% | 16.384 |
| 15 | Sâm Ngọc Linh | Quý | 0,00305% | 32.768 |
| 16 | Lan hài đỏ | Quý | 0,00153% | 65.536 |
| 17 | Hoa xác thối (Rafflesia) | Quý | 0,000763% | 131.072 |
| 18 | Lan ma (Ghost Orchid) | Quý | 0,000381% | 262.144 |
| 19 | Tuyết liên Thiên Sơn | Quý | 0,000191% | 524.288 |
| 20 | Hoa Ưu Đàm | Quý | 0,000191% | 524.288 |

Tỉ lệ thay đổi theo cấp cây đại thụ, xem phần Nâng cấp cây đại thụ.

## Cây đại thụ và băng chuyền

Cứ 3 giây cây đại thụ tạo một hạt ngẫu nhiên theo bảng xác suất của cấp hiện tại. Hạt chạy trên băng chuyền 30 giây rồi rơi mất nếu không ai nhặt, nên trên băng chuyền có tối đa 10 hạt cùng lúc. Cây chỉ chạy khi game đang mở.

**Bảo hiểm 12 phút**

- Nếu 12 phút liền không có hạt nào từ #8 trở lên, hạt kế tiếp chắc chắn thuộc #8–20.
- Hạt bảo hiểm thay cho hạt thường của lượt 3 giây đó, không tặng thêm.
- Bậc của hạt bảo hiểm được quay theo bảng xác suất của cấp hiện tại, chỉ xét các bậc #8–20 rồi chuẩn hóa lại.
- Đồng hồ reset mỗi khi có hạt từ #8 trở lên xuất hiện, dù là hạt tự nhiên hay hạt bảo hiểm.
- Ở cấp 1, khoảng 15% chu kỳ 12 phút cần đến bảo hiểm. Cấp càng cao thì càng ít khi kích hoạt.
- Một thanh nhỏ cạnh cây cho thấy thời gian còn lại đến lần bảo hiểm.

**Thông báo khi có hạt hiếm**

| Bậc hạt | Cách báo |
| --- | --- |
| #6–8 | Hạt có viền sáng nhẹ trên băng chuyền, không hiện thông báo |
| #9–14 | Hiện thông báo "Hạt giống (tên) đã xuất hiện" ở góc màn hình |
| #15–20 | Hiệu ứng toàn màn hình, âm thanh riêng, kèm thông báo lớn |

Bảng xác suất của cấp hiện tại luôn hiển thị cạnh cây đại thụ.

## Nâng cấp cây đại thụ

Cây đại thụ nâng được từ cấp 1 đến cấp 500. Ở cấp 500, nhóm Thường chỉ còn 1%, nhóm Quý chiếm 99%, và Hoa Ưu Đàm (#20) xuất hiện đúng 0,1%, tức khoảng 1 trên 1.000 hạt.

**Công thức.** Gọi L là tiến độ, với L = 0 ở cấp 1 và L = 1 ở cấp 500, tính bằng L = (cấp − 1) / 499. Mỗi cấp có hai thông số:

```latex
P_{Quy}(L) = 0{,}03125 + 0{,}95875 \cdot L^2 \qquad r(L) = 0{,}5 + 0{,}111 \cdot L^2
```

- **Nhóm Thường (#1–5)** chiếm 1 − P\_Quý. Bên trong nhóm vẫn giữ tỉ lệ giảm một nửa mỗi bậc: #1 chiếm 16/31 phần của nhóm, #2 chiếm 8/31, #3 4/31, #4 2/31, #5 1/31.
- **Nhóm Quý (#6–19)**: bậc i có tỉ lệ P\_Quý × (1 − r) × r^(i−6).
- **Hoa Ưu Đàm (#20)** có tỉ lệ P\_Quý × r^14, tức gom toàn bộ phần đuôi còn lại để tổng luôn đúng 100%.
- Ở cấp 1, r = 0,5 cho ra đúng bảng gốc. Ở cấp 500, r ≈ 0,611 cho #20 đạt đúng 0,1%.
- Đường cong L² giúp các cấp đầu tăng chậm, càng về cuối càng thấy rõ. Mọi bậc từ #6 trở lên đều tăng đều qua từng cấp, không bậc nào bị tụt.

**Bảng xác suất theo cấp (%)**

| Cấp | Thường | Quý | #6 | #8 | #10 | #12 | #15 | #18 | #20 | #20: 1 trên |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | 96,88 | 3,13 | 1,56 | 0,391 | 0,098 | 0,024 | 0,0031 | 0,00038 | 0,00019 | 524.288 |
| 50 | 95,92 | 4,08 | 2,04 | 0,512 | 0,129 | 0,032 | 0,0041 | 0,00051 | 0,00026 | 388.936 |
| 100 | 93,04 | 6,96 | 3,45 | 0,878 | 0,223 | 0,057 | 0,0073 | 0,00094 | 0,00048 | 207.997 |
| 150 | 88,25 | 11,75 | 5,76 | 1,50 | 0,390 | 0,101 | 0,0134 | 0,0018 | 0,00095 | 105.672 |
| 200 | 81,54 | 18,47 | 8,91 | 2,39 | 0,640 | 0,172 | 0,0238 | 0,0033 | 0,0018 | 54.432 |
| 250 | 72,91 | 27,09 | 12,80 | 3,56 | 0,993 | 0,276 | 0,0406 | 0,0060 | 0,0035 | 28.388 |
| 300 | 62,36 | 37,64 | 17,32 | 5,05 | 1,47 | 0,429 | 0,0676 | 0,0106 | 0,0067 | 14.835 |
| 350 | 49,90 | 50,10 | 22,33 | 6,86 | 2,11 | 0,648 | 0,110 | 0,0188 | 0,0130 | 7.704 |
| 400 | 35,52 | 64,49 | 27,66 | 9,02 | 2,94 | 0,959 | 0,179 | 0,0333 | 0,0253 | 3.956 |
| 450 | 19,22 | 80,78 | 33,13 | 11,53 | 4,01 | 1,40 | 0,287 | 0,0588 | 0,0499 | 2.003 |
| 500 | 1,00 | 99,00 | 38,51 | 14,38 | 5,37 | 2,00 | 0,457 | 0,104 | 0,100 | 1.000 |

Các số trong bảng đã làm tròn. Khi lập trình, tính trực tiếp bằng công thức thay vì tra bảng.

**Giá nâng cấp.** Giá lên từ cấp n sang cấp n+1 là 50 × 1,018^n xu (làm tròn).

| Lên cấp | 2 | 51 | 101 | 201 | 301 | 401 | 500 |
| --- | --- | --- | --- | --- | --- | --- | --- |
| Giá cấp đó (xu) | 51 | 122 | 298 | 1.772 | 10.551 | 62.818 | 367.376 |
| Tổng đã tiêu (xu) | 51 | 4.072 | 14.008 | 97.403 | 593.903 | 3.549.855 | 20.774.347 |

Từ cấp 1 lên cấp 500 tốn khoảng 20,8 triệu xu, gần bằng 29 cây Hoa Ưu Đàm không có đột biến.

## Ô đất và thời gian lớn

Người chơi bắt đầu với 4 ô đất và mở được tối đa 12 ô. Mỗi ô trồng một hạt. Thời gian từ lúc trồng đến lúc thu hoạch được tính theo bậc của cây:

```latex
T_{lon} = 20s + bac \times 20s
```

Ví dụ: Cỏ dại (#1) mất 40 giây, Hoa sen (#10) mất 3 phút 40 giây, Hoa Ưu Đàm (#20) mất 7 phút. Cây tiếp tục lớn cả khi tắt game.

| Ô thứ | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Giá mở (xu) | 500 | 1.100 | 2.420 | 5.324 | 11.713 | 25.768 | 56.690 | 124.718 |

Công thức giá: ô thứ n có giá 500 × 2,2^(n − 5) xu.

## Đột biến và thời tiết

Khi cây lớn xong, game tung riêng từng loại trong 7 đột biến. Mỗi lần tung độc lập với nhau, nên một cây có thể nhận nhiều đột biến cùng lúc, kể cả hai đột biến trái ngược nhau. Nông sản luôn mang đủ các đột biến của cây sinh ra nó.

| # | Đột biến | Mô tả | Tỉ lệ gốc | Cộng thêm vào giá |
| --- | --- | --- | --- | --- |
| 1 | Khổng lồ | Cây to gấp 3 lần. Trong trại cho 4 nông sản mỗi lượt thay vì 3 | 5% | +0,5 |
| 2 | Sương giá | Lá phủ băng, phát ánh xanh lạnh | 2,5% | +1 |
| 3 | Hoàng kim | Toàn thân ánh vàng kim loại | 1,25% | +2 |
| 4 | Huỳnh quang | Phát sáng trong bóng tối, chỉ thấy rõ vào ban đêm trong game | 0,625% | +3 |
| 5 | Hỏa diễm | Cánh hoặc lá cháy âm ỉ, không bao giờ tàn | 0,3125% | +5 |
| 6 | Pha lê | Trong suốt như thủy tinh | 0,15625% | +8 |
| 7 | Tinh vân | Bên trong lấp lánh như dải ngân hà | 0,078125% | +15 |

**Tổ hợp Băng Hỏa.** Một cây có cả Sương giá và Hỏa diễm được gắn thêm nhãn "Băng Hỏa": nửa cây phủ băng, nửa cây cháy. Nhãn này cộng thêm +5 vào giá, ngoài phần cộng của hai đột biến.

**Cách tính giá.** Các phần cộng được cộng dồn, không nhân với nhau:

```latex
Gia = Gia_{goc} \times (1 + \textstyle\sum \text{phan cong})
```

Ví dụ: một cây có Hoàng kim và Hỏa diễm bán được giá gốc × (1 + 2 + 5) = giá gốc × 8.

**Thời tiết.** Mỗi ngày game có 20% khả năng có thời tiết. Thời tiết hiếm theo đúng độ hiếm của đột biến mà nó gắn với. Thời tiết được công bố từ đầu ngày, nên người chơi có thể giữ hạt hiếm trong kho chờ ngày đẹp.

| Thời tiết | Đột biến tương ứng | Tỉ lệ trong các ngày có thời tiết | Tỉ lệ trên tổng số ngày | Tỉ lệ cây nhận đột biến |
| --- | --- | --- | --- | --- |
| Mưa phù sa | Khổng lồ | 40% | 8% | 25% |
| Sương muối | Sương giá | 25% | 5% | 22% |
| Nắng vàng | Hoàng kim | 15% | 3% | 18% |
| Cực quang | Huỳnh quang | 10% | 2% | 15% |
| Hạn hán | Hỏa diễm | 5% | 1% | 12% |
| Mưa đá | Pha lê | 3% | 0,6% | 10% |
| Mưa sao băng | Tinh vân | 2% | 0,4% | 8% |

- Thời tiết chỉ xét đúng thời điểm trồng. Cây trồng trong ngày có thời tiết được tung đột biến tương ứng với tỉ lệ ở cột cuối, thay cho tỉ lệ gốc của loại đó. Các đột biến khác vẫn tung theo tỉ lệ gốc.
- Với tỉ lệ này, trung bình khoảng 62 giờ chơi mới có một ngày Mưa sao băng.

## Thùng ủ phân và phân bón

Thùng ủ phân là nơi dùng hạt thừa: cứ 100 hạt bỏ vào sẽ đổi được 1 gói phân bón. Mỗi gói phân bón mang sẵn một đột biến, và bón cho cây nào thì cây đó nhận đột biến ấy.

- Hạt bậc nào cũng tính là 1 hạt. Nếu người chơi bỏ hạt từ #8 trở lên vào thùng, game hỏi xác nhận trước.
- Thùng có thanh tiến độ 0/100. Đủ 100 thì ra ngay một gói và thanh quay về 0.
- Cây trong trại hết tuổi thọ cũng bỏ vào thùng được, mỗi cây tính bằng 10 hạt.
- Đột biến của gói được quay ngay lúc gói ra đời và ghi trên bao bì, ví dụ "Phân bón Hoàng kim".
- Có thể bón cho cây đang lớn trong ô đất, cây trong túi đồ hoặc cây trong trại.
- Nếu cây đã có sẵn đột biến của gói thì không bón được. Gói vẫn giữ lại để dùng cho cây khác.
- Bón phân không cần trả lời câu hỏi từ vựng.

Đột biến trong gói vẫn theo độ hiếm gốc: 7 tỉ lệ gốc được chuẩn hóa lại cho tổng bằng 100%.

| Đột biến trong gói | Tỉ lệ |
| --- | --- |
| Khổng lồ | 50,39% |
| Sương giá | 25,20% |
| Hoàng kim | 12,60% |
| Huỳnh quang | 6,30% |
| Hỏa diễm | 3,15% |
| Pha lê | 1,57% |
| Tinh vân | 0,79% |

Ở cấp 1, cây đại thụ ra khoảng 1.200 hạt mỗi giờ, nên chơi một giờ có thể đổi được khoảng 10 gói nếu đem hết hạt đi ủ.

## Kinh tế: giá cây, nông sản và trại cá nhân

Giá cây bậc i là 10 × 1,8^(i−1) xu. Giá một nông sản bằng 1/60 giá cây cùng loại, thấp nhất là 1 xu. Đột biến làm tăng giá cả cây lẫn nông sản theo công thức ở phần Đột biến. Hệ số 1,8, thấp hơn 2, giúp cây hiếm là phần thưởng lớn mà không chiếm hết giá trị của mỗi hạt.

| # | Cây | Giá cây (xu) | Nông sản | Giá nông sản (xu) |
| --- | --- | --- | --- | --- |
| 1 | Cỏ dại | 10 | Bó cỏ khô | 1 |
| 2 | Bồ công anh | 18 | Bông bồ công anh | 1 |
| 3 | Cỏ ba lá | 32 | Hoa cỏ ba lá | 1 |
| 4 | Rau má | 58 | Bó rau má | 1 |
| 5 | Dương xỉ | 105 | Đọt dương xỉ | 2 |
| 6 | Hoa cúc dại | 189 | Bó hoa cúc | 3 |
| 7 | Hoa hướng dương | 340 | Hạt hướng dương | 6 |
| 8 | Xương rồng | 612 | Quả xương rồng | 10 |
| 9 | Tre trúc | 1.102 | Măng tre | 18 |
| 10 | Hoa sen | 1.984 | Hạt sen | 33 |
| 11 | Cỏ bốn lá | 3.570 | Lá may mắn | 60 |
| 12 | Lan hồ điệp | 6.427 | Cành lan hồ điệp | 107 |
| 13 | Tùng La Hán | 11.568 | Quả tùng La Hán | 193 |
| 14 | Hoa quỳnh | 20.823 | Đóa quỳnh | 347 |
| 15 | Sâm Ngọc Linh | 37.481 | Củ sâm | 625 |
| 16 | Lan hài đỏ | 67.466 | Đóa lan hài | 1.124 |
| 17 | Hoa xác thối (Rafflesia) | 121.440 | Cánh hoa xác thối | 2.024 |
| 18 | Lan ma (Ghost Orchid) | 218.591 | Đóa lan ma | 3.643 |
| 19 | Tuyết liên Thiên Sơn | 393.464 | Hoa tuyết liên | 6.558 |
| 20 | Hoa Ưu Đàm | 708.235 | Hoa Ưu Đàm | 11.804 |

**Trại cá nhân**

- Trại chứa tối đa 7 cây và 4 con mèo.
- Mỗi cây cho 3 nông sản sau mỗi 5 phút, tính từ lần thu trước. Cây Khổng lồ cho 4 nông sản. Nông sản không tích lũy: chưa thu thì đồng hồ dừng ở mức đầy.
- Mỗi cây cho được 50 lượt thu rồi tàn. Cây tàn bỏ vào thùng ủ phân được, tính bằng 10 hạt.
- Nút "Thu hoạch tất cả" thu mọi cây đã đầy bằng một câu hỏi từ vựng.

**Bán ngay hay đặt vào trại.** Mỗi lượt thu được 3/60 giá cây, nên sau 20 lượt (khoảng 1 giờ 40 phút chơi) tiền nông sản bằng tiền bán cây ngay. Hết 50 lượt, cây trong trại mang về khoảng 2,5 lần giá bán ngay. Đây là thông số quan trọng nhất cần chỉnh khi playtest.

**Chỗ tiêu tiền:** nâng cấp cây đại thụ, mở ô đất, hộp mèo, trang phục.

## Mèo

Mèo trong trại tự nhặt hạt trên băng chuyền. Mèo càng hiếm thì nhặt được hạt càng cao và nhặt càng nhanh. Mỗi hộp mèo giá 2.000 xu và cho một con theo bảng dưới.

| # | Loại mèo | Tỉ lệ hộp | Nhặt hạt đến bậc | Mỗi lần nhặt cách (giây) |
| --- | --- | --- | --- | --- |
| 1 | Mèo mướp | 30% | #2 | 12 |
| 2 | Mèo mun | 20% | #3 | 12 |
| 3 | Mèo tam thể | 15% | #4 | 10 |
| 4 | Mèo Anh lông ngắn | 10% | #5 | 10 |
| 5 | Mèo Ba Tư | 8% | #6 | 9 |
| 6 | Mèo Xiêm | 6% | #7 | 8 |
| 7 | Mèo Ragdoll | 4,5% | #8 | 7 |
| 8 | Mèo Maine Coon | 3% | #10 | 6 |
| 9 | Mèo Scottish Fold | 2% | #12 | 5 |
| 10 | Mèo Bengal | 1% | #14 | 4 |
| 11 | Mèo Sphynx | 0,4% | #17 | 3 |
| 12 | Mèo Savannah | 0,1% | Mọi bậc | 3 |

**Cách mèo nhặt hạt**

- Chỉ mèo đang ở trại mới nhặt, tối đa 4 con. Mèo trong kho không làm gì.
- Mỗi lượt, mèo nhặt hạt có bậc cao nhất trên băng chuyền mà nó được phép nhặt.
- Người chơi đặt được một ngưỡng: hạt mèo nhặt dưới ngưỡng này sẽ đi thẳng vào thùng ủ phân thay vì vào túi đồ.
- Mèo chỉ làm việc khi game đang mở, giống cây đại thụ.

**Thân thiết.** Mỗi con mèo có điểm thân thiết từ 0 đến 100. Mỗi lần sờ, ôm hoặc chải lông được +5 điểm. Mỗi kiểu tương tác có thời gian chờ 10 phút cho từng con. Đủ 100 điểm thì khoảng cách giữa các lần nhặt giảm 25%.

**Mèo trùng.** Có thể bán lại mèo với giá 600 xu, bằng 30% giá hộp.

## Túi đồ và nhà kho

Túi đồ chứa những thứ đang dùng, nhà kho chứa đồ cất lâu dài. Cả hai đều giữ được hạt, cây đã lớn, nông sản và gói phân bón. Mèo chỉ cất được trong kho.

|  | Túi đồ | Nhà kho |
| --- | --- | --- |
| Sức chứa ban đầu | 30 ô | 100 ô |
| Nâng cấp | Không | +50 ô mỗi lần, giá 5.000 × 2^k xu (k = số lần đã nâng) |
| Cất mèo | Không | Có |

- Đồ cùng loại, cùng bậc và cùng bộ đột biến xếp chồng vào một ô, tối đa 99 món mỗi ô.
- Túi đầy thì hạt nhặt được tự chuyển vào kho. Kho cũng đầy thì hạt đi vào thùng ủ phân, không bị mất.
- Cây vừa thu hoạch luôn vào túi đồ trước. Túi đầy thì game không cho thu hoạch, và hiện nhắc người chơi dọn túi.

## Shop trang phục

Nhân vật có 5 ô trang phục: tóc, nón, áo, quần hoặc váy, và kính. Tóc và nón tách riêng để người chơi đội nón mà vẫn đổi được kiểu tóc. Mỗi ô có 25 món, tổng cộng 125 món. Trang phục chỉ để trang trí, không có chỉ số.

Món cùng hàng trong bảng có cùng giá. Năm hàng cuối mang chủ đề đột biến và là các món hiếm nhất.

| # | Giá (xu) | Tóc | Nón | Áo | Quần / váy | Kính |
| --- | --- | --- | --- | --- | --- | --- |
| 1 | 100 | Tóc ngắn gọn | Mũ lưỡi trai | Áo thun trắng | Quần short kaki | Kính gọng tròn |
| 2 | 150 | Tóc đuôi ngựa | Nón lá | Áo sơ mi caro | Quần jean | Kính râm đen |
| 3 | 200 | Tóc mái bằng | Mũ len | Áo hoodie xám | Quần jogger | Kính gọng vuông |
| 4 | 300 | Tóc xoăn nhẹ | Mũ rơm | Áo ba lỗ | Váy xếp ly | Kính hình tim |
| 5 | 400 | Tóc hai bím | Băng đô | Áo len cổ lọ | Quần yếm làm vườn | Kính bảo hộ làm vườn |
| 6 | 500 | Tóc búi cao | Mũ bucket | Áo khoác jean | Váy hoa nhí | Kính gọng mảnh |
| 7 | 700 | Tóc undercut | Mũ nồi | Áo bà ba | Quần ống rộng | Kính phi công |
| 8 | 900 | Tóc dài thẳng | Mũ cao bồi | Áo polo | Quần túi hộp | Kính mắt mèo |
| 9 | 1.200 | Tóc xoăn afro | Mũ tai mèo | Áo thun hình mèo | Váy jean | Kính 3D |
| 10 | 1.500 | Tóc bob | Vòng hoa cúc | Áo cardigan | Quần lửng | Kính một tròng |
| 11 | 2.000 | Tóc tết xương cá | Mũ phớt | Áo khoác gió | Váy maxi | Kính hoa cúc |
| 12 | 2.500 | Tóc mohican | Mũ thợ làm vườn | Áo sơ mi hoa | Quần tây | Kính ngôi sao |
| 13 | 3.000 | Tóc hai búi tròn | Mũ nấm | Tạp dề làm vườn | Váy công chúa | Kính lặn |
| 14 | 4.000 | Tóc lượn sóng | Mũ ếch | Áo varsity | Quần ủng làm vườn | Kính thể thao |
| 15 | 5.000 | Tóc highlight hồng | Vương miện lá | Áo len hoa cúc | Váy tutu | Kính hướng dương |
| 16 | 6.500 | Tóc nhuộm khói | Mũ phù thủy | Áo khoác da | Quần caro | Kính tráng gương |
| 17 | 8.000 | Tóc bạch kim | Mũ hướng dương | Áo dài | Váy lá sen | Kính steampunk |
| 18 | 10.000 | Tóc ombre hoàng hôn | Mũ tai thỏ | Áo kimono ngắn | Quần da | Kính cỏ bốn lá |
| 19 | 15.000 | Tóc xanh rêu | Mũ phi công | Áo choàng lá | Váy hướng dương | Kính ngọc trai |
| 20 | 20.000 | Tóc cầu vồng | Vương miện hoa sen | Áo vest nhung | Quần lụa | Kính hoa sen |
| 21 | 30.000 | Tóc sương giá | Mũ băng giá | Áo choàng sương giá | Váy sương giá | Kính băng |
| 22 | 45.000 | Tóc hoàng kim | Vương miện vàng | Áo giáp hoàng kim | Váy hoàng kim | Kính vàng |
| 23 | 70.000 | Tóc lửa | Mũ hỏa diễm | Áo huỳnh quang | Quần lửa | Kính lửa |
| 24 | 120.000 | Tóc pha lê | Vương miện pha lê | Áo pha lê | Váy pha lê | Kính pha lê |
| 25 | 250.000 | Tóc tinh vân | Vương miện tinh vân | Áo choàng tinh vân | Váy tinh vân | Kính tinh vân |

## Học từ vựng tiếng Trung

Mỗi lần trồng cây, thu cây từ ô đất, hoặc bấm "Thu hoạch tất cả" trong trại, game hỏi một từ tiếng Trung phồn thể, có pinyin bên dưới. Người chơi chọn nghĩa tiếng Việt đúng trong 4 đáp án. Trả lời đúng thì hành động mới được thực hiện.

**Bộ từ.** Có 4 bộ theo cấp A1, A2, B1, B2, lấy từ danh sách từ vựng TOCFL (華語八千詞). Người chơi chọn trong phần cài đặt một hoặc nhiều bộ để luyện.

**Khi trả lời**

- Đúng ngay lần đầu: được thưởng xu bằng 2 + số câu đúng liên tiếp, tối đa 20 xu mỗi câu.
- Sai: game hiện đáp án đúng trong 2 giây, chuỗi đúng về 0, rồi hỏi một từ khác. Từ vừa sai sẽ quay lại sớm hơn.
- 3 đáp án sai được lấy từ cùng bộ và cùng từ loại với đáp án đúng, và không được gần nghĩa với nó.

**Chọn từ để hỏi.** Game dùng 5 hộp ôn tập theo kiểu Leitner:

1. Từ mới hoặc từ vừa trả lời sai nằm ở hộp 1.
2. Trả lời đúng thì từ lên một hộp, tối đa hộp 5. Từ ở hộp 5 được tính là đã thuộc.
3. Mỗi câu hỏi có 70% là từ đã gặp và 30% là từ mới.
4. Khi chọn từ đã gặp, hộp càng thấp càng dễ được chọn, với trọng số 5 : 4 : 3 : 2 : 1 cho hộp 1 đến hộp 5.
5. Khi người chơi chưa gặp đủ 10 từ, mọi câu hỏi đều là từ mới.

Màn hình thống kê hiện số từ đã thuộc theo từng bộ.

## Chơi offline và lưu game

Game chơi đơn, không cần mạng, dữ liệu lưu trên máy. Game tự lưu mỗi 30 giây và khi thoát.

| Khi tắt game | Hoạt động |
| --- | --- |
| Cây đại thụ, băng chuyền, mèo nhặt hạt | Dừng |
| Đồng hồ bảo hiểm 12 phút | Dừng, giữ nguyên thời gian còn lại |
| Ngày game và thời tiết | Dừng, mở lại thì tiếp tục ngày đang dở |
| Cây trong ô đất | Tiếp tục lớn theo giờ thực |
| Cây trong trại | Tích tối đa 1 lượt nông sản |

**Chống chỉnh giờ máy.** Thời gian offline được tính tối đa 12 giờ. Nếu giờ máy bị lùi so với lần lưu trước, thời gian offline của lần đó tính là 0.

## Thông số cần chỉnh khi playtest

Các con số trong tài liệu là điểm khởi đầu. Bảng dưới gom những thông số nên chỉnh trước, theo thứ tự ảnh hưởng.

| Thông số | Giá trị hiện tại | Ảnh hưởng |
| --- | --- | --- |
| Giá nông sản / giá cây | 1/60 | Thời gian hòa vốn khi đặt cây vào trại (đang là 20 lượt) |
| Tuổi thọ cây trong trại | 50 lượt | Tổng thu của một cây trong trại, lượng tiền vào cuối game |
| Hệ số giá cây theo bậc | 1,8 | Độ chênh giữa cây thường và cây hiếm |
| Giá nâng cấp | 50 × 1,018^n | Thời gian lên cấp 500 (tổng khoảng 20,8 triệu xu) |
| Đường cong nâng cấp | L² | Tốc độ cải thiện ở các cấp đầu và cuối |
| Số hạt đổi 1 gói phân bón | 100 | Lượng đột biến người chơi tự tạo được |
| Tỉ lệ đột biến khi có thời tiết | 25% → 8% | Giá trị của ngày có thời tiết |
| Giá hộp mèo | 2.000 xu | Thời điểm người chơi có con mèo đầu tiên |
| Giá mở ô đất | 500 × 2,2^(n−5) | Tốc độ mở rộng nông trại |
| Thưởng trả lời đúng | 2 + chuỗi, tối đa 20 xu | Động lực trả lời cẩn thận |
