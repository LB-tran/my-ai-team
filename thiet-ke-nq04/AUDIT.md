# BÁO CÁO KIỂM TOÁN: NQ04, đợt 0 (bản vẽ giao diện tĩnh)

- **Trạng thái:** `PASSED`
- **Ngày kiểm:** 28/12/2026 (lần kiểm 4, phạm vi hẹp; ba lần kiểm trước cùng ngày)
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi kết quả dưới đây do người kiểm tự đo bằng script riêng, không dùng lại số đo hay lời báo cáo của bên dựng trang)
- **Phạm vi:** chỉ thư mục `thiet-ke-nq04/`: `index.html`, `PHUONG-AN.md`, và ba thư mục `phuong-an-1/`, `phuong-an-2/`, `phuong-an-3/` (mỗi thư mục có `tong-quan.html`, `bao-cao-quy.html`, `giao-dien.css`, `phong-chu/`). **Không** kiểm phần còn lại của kho mã (hệ thống cũ).
- **Lý do của trạng thái:** không có phát hiện nào ở mức Nghiêm trọng, Cao hay Trung bình, kể cả phát hiện mới. Ba việc sửa ở lượt này (D0-28, D0-29, chỗ lệch còn lại của D0-16) đều đo lại đạt ở mọi cỡ màn hình đã dùng ở lần ba. Kiểm hồi quy trên ba file CSS đã đổi và sáu trang dùng chúng: không rò rỉ dữ liệu thật, 0 yêu cầu ra ngoài, không có khóa bí mật; các ràng buộc đo được của mục 10.3 và mục 12 của đặc tả đều đạt.
- **`PASSED` ở đây chỉ có nghĩa là không còn phát hiện từ mức Trung bình trở lên.** Còn **5 phát hiện mức Thấp và 3 mức INFO đang mở**, trong đó có 1 phát hiện Thấp mới của lần bốn (D0-30: phần sót của D0-29 ở một khoảng bề rộng mà lần ba chưa đo). Danh sách ở mục 3 và mục 4. Còn 8 câu hỏi chờ người dùng quyết ở mục 7.

Tóm tắt lần kiểm 4:

| | Số lượng |
|---|---|
| Phát hiện được sửa ở lượt này, cần kiểm lại | 3 (D0-28, D0-29, phần còn lại của D0-16) |
| Đã sửa, đo lại đạt | 3 |
| Việc dọn dẹp kèm theo (hai ghi chú INFO của lần ba) | 2, đã làm cả 2 |
| Phát hiện mới ở lần bốn | 1, mức Thấp (D0-30); kèm 3 ghi chú INFO không đánh mã |
| Tổng số phát hiện qua bốn lần kiểm | 30: đã đóng 22, còn mở 8 (5 Thấp, 3 INFO) |

Ghi chú về chữ viết tắt: PA1, PA2, PA3 là ba phương án; TQ là trang Tổng quan; BCQ là trang Báo cáo quý. Số dòng là số dòng của file tại thời điểm kiểm lần bốn (bảng mã băm ở mục 6). Cỡ cửa sổ ghi theo dạng rộng × cao, đơn vị px.

Mức độ: Nghiêm trọng, Cao, Trung bình, Thấp, INFO. Chỉ ghi `PASSED` khi không còn phát hiện nào ở ba mức đầu.

Ký hiệu chứng cứ: **[Đo]** là số do script đo; **[Nhìn]** là xem ảnh chụp, ảnh trang in; **[Suy luận]** là nhận định chưa có số đo.

---

## 1. Cách kiểm (lần bốn)

- So mã băm với lần ba. Có 4 file đổi: ba file `giao-dien.css` và `PHUONG-AN.md`. Có 7 file không đổi: `index.html` và cả sáu trang HTML. Bên dựng báo có sửa hai trang HTML của PA3; theo mã băm hai trang này giống từng byte với lần ba (hai tên lớp mà CSS mới dựa vào đã có sẵn trên thẻ `body` từ trước). Điều này không ảnh hưởng kết quả: vì CSS của cả ba phương án đều đổi nên cả sáu trang phương án được đo lại.
- `PHUONG-AN.md` đổi một lần ngay sau khi lần kiểm bắt đầu, sau đó đứng yên tới hết lần kiểm; mục D được kiểm sau cùng, trên bản sau (mã băm ở mục 6). Mười file còn lại không đổi trong suốt lần kiểm.
- Đọc toàn bộ phần khác nhau giữa ba file CSS của lần ba và lần bốn. Phần đổi chỉ gồm: các dòng `scroll-padding` trên `html`; `scroll-margin-top` của thanh bước ở PA2; cách đặt nút và khung "Xuất báo cáo" ở PA3; một quy tắc thừa bị xóa ở PA1; hai dòng chú thích ở PA2.
- Chạy lại nguyên vẹn các phép đo của lần ba trên sáu trang phương án và `index.html` (tải trang và bấm, gõ khi bật và tắt JavaScript; cỡ chữ; chiều cao vùng bấm; tương phản; tràn ngang; che cuối trang; bản in PDF khổ A4; phím Tab; trích số liệu; so với đặc tả, với danh sách đơn vị và tên đăng nhập thật, với gói phông gốc), rồi so kết quả với kết quả của lần ba.
- Kiểm lại D0-28 và D0-29 bằng đúng phép đo của lần ba: quét khung "Xuất báo cáo" từng 1 px từ 320 đến 1920 px, hai lượt (phông kèm theo bình thường, và chặn không cho tải phông kèm theo); bấm Tab đi hết trang ở cùng bộ cỡ cửa sổ của lần ba (48 cỡ trên sáu trang).
- Phép đo thêm ở lần bốn:
  - Phím Tab chiều ngược (Shift và Tab) ở **toàn bộ** 48 cỡ đó; lần ba chỉ đo chiều ngược ở 1440 × 900.
  - Tách riêng "khuất hẳn" (cả 15 điểm lấy mẫu trong ô đều bị thanh dính phủ) và "khuất một phần"; với ô khuất một phần, đo số px còn nhìn thấy và đỉnh ô có nhìn thấy không.
  - Gõ thử 12 dòng vào 12 ô viết đang khuất một phần, xem dòng đang gõ có nhìn thấy không.
  - Quét từng 1 px từ 320 đến 1920 px: so độ dày của các thanh dính đầu trang, đáy trang với phần đệm cuộn (`scroll-padding`) của trang, hai lượt (phông bình thường và chặn phông). Sau đó bấm Tab hai chiều ở 58 cỡ nằm sát các mốc đổi bố cục (320, 355, 360, 720, 721, 768, 1009, 1010, 1023, 1024, 1200 px).
  - Vị trí nút "Xuất báo cáo" của PA3 và khung mở ra: quét từng 1 px, hai lượt.
  - Bấm từng liên kết neo trong trang (284 lần bấm ở 42 cỡ, kể cả khi tắt JavaScript), xem đích đến có bị thanh dính che hoặc nằm ngoài khung nhìn không.
  - PA2 BCQ: 384 lần chuyển bước (bấm "Tiếp theo", "Quay lại", bấm thẳng nút bước, phím Enter; 8 bề rộng, 2 chiều cao, có và không có cuộn mượt), xem thanh bước và tiêu đề bước có nằm dưới dải dính không.

---

## 2. Lần kiểm 4: tình trạng các phát hiện được sửa ở lượt này

| Mã | Mức | Nội dung lần ba (rút gọn) | Tình trạng lần bốn | Số đo mới |
|---|---|---|---|---|
| D0-28 | Thấp | PA3 TQ: khung "Xuất báo cáo" neo theo ba mốc bề rộng viết cứng, dễ vỡ khi bề rộng chữ đổi | **Đã sửa** | Xem 2.1 |
| D0-29 | Thấp | Đi bằng phím Tab: ô đang chọn có lúc khuất hẳn dưới thanh dính | **Đã sửa** ở mọi cỡ đã đo lần ba, cả hai chiều. Phần sót ở một khoảng bề rộng lần ba chưa đo: ghi thành D0-30 | Xem 2.2 |
| D0-16 | Thấp | `PHUONG-AN.md`: còn 1 chỗ lệch ở PA1 mục 6 | **Đã sửa** | Xem mục 5, phần D |
| (INFO lần ba) | INFO | Quy tắc CSS thừa ở PA1 nhắc tới `#xuat-chon` | **Đã dọn** | [Đo] 0 lần xuất hiện `xuat-chon` trong cả thư mục |
| (INFO lần ba) | INFO | Hai chú thích trong CSS của PA2 có mã phát hiện | **Đã dọn** | [Đo] `phuong-an-2/giao-dien.css` dòng 652 và 690 nay chỉ ghi tên phần; 0 mã phát hiện, 0 từ ngữ nội bộ trong 11 file chữ của bản vẽ |

### 2.1. D0-28: khung và nút "Xuất báo cáo" của PA3

- Thay đổi: `phuong-an-3/giao-dien.css` dòng 231 (hàng "kỳ, hạn nộp" làm mốc neo), dòng 239 (nút tự dạt về cuối hàng bằng `margin-left: auto`), dòng 242 đến 253 (khung neo vào mép phải của hàng, rộng `min(360px, 100%)`), dòng 693 đến 694 (dưới 720 px nút rộng hết hàng). Ba mốc bề rộng viết cứng 448, 630, 810 px đã bỏ hẳn.
- [Đo, phép quét của lần ba: bấm thật để mở, từng 1 px từ 320 đến 1920 px, 1601 bề rộng] phông kèm theo bình thường: **0 bề rộng có lỗi**; chặn phông kèm theo: **0 bề rộng có lỗi** (lần ba: 8 bề rộng lỗi trong lượt chặn phông). Các điều kiện mỗi bề rộng như lần ba: khung nằm trọn trong màn hình, trang không tràn ngang, mục không lòi khỏi khung, khung không phải cuộn bên trong, khung không che nút mở, mỗi mục cao từ 44 px. PA1 và PA2 trong cùng hai lượt quét: 0 lỗi.
- [Đo, phép quét thêm về vị trí, 1601 bề rộng, hai lượt] cả hai lượt 0 lỗi:
  - Mép phải của nút trùng mép phải của hàng ở mọi bề rộng. Dưới 720 px nút rộng đúng bằng hàng (ví dụ ở 390 px: từ 16 đến 374 px). Nút cao 44 px ở mọi bề rộng, chữ trên nút không xuống dòng.
  - Từ 720 đến 810 px nút nằm riêng ở dòng thứ hai của hàng, sát phải; từ 811 px nút nằm cùng dòng với "Hạn nộp". Khi chặn phông, mốc chuyển này dời sang 814 px và không gây lỗi gì, vì khung không còn phụ thuộc mốc.
  - Khung mở ra luôn sát mép phải của hàng, ngay dưới nút (cách 6 px), rộng 360 px hoặc bằng hàng nếu hàng hẹp hơn (288 px ở 320 px).
- [Đo] chữ trong khung khi mở: từ 16 px, tương phản thấp nhất 6,85:1, mỗi mục cao từ 44 px (ở 1440, 900, 390 px). Mở, đóng bằng phím Enter và phím cách; dùng được khi tắt JavaScript; không in ra giấy.
- [Nhìn] ảnh khung đang mở ở 390, 449, 630, 720, 768, 811, 1024, 1440 px: khung nằm ngay dưới nút, không lòi khỏi màn hình. Như mọi khung thả xuống, khi đang mở khung che tạm một phần câu bắt buộc và dải "Số liệu minh họa" bên dưới; đóng lại là thấy đủ.

### 2.2. D0-29: ô đang chọn bị thanh dính che khi đi bằng phím Tab

- Thay đổi: `phuong-an-1/giao-dien.css` dòng 80 đến 83 (đệm cuộn đáy 104 px, tới 720 px là 132 px); `phuong-an-2/giao-dien.css` dòng 43 (đệm cuộn trên 65 px), dòng 340 (thanh bước không còn lề cuộn riêng), dòng 704 đến 706 (dưới 720 px khi bật JavaScript: đệm cuộn đáy 90 px); `phuong-an-3/giao-dien.css` dòng 76 đến 84 (đệm cuộn trên 16 px; đáy: BCQ dưới 720 px 206 px, BCQ từ 720 đến 1199 px 112 px, TQ dưới 720 px 80 px, còn lại 16 px).
- [Đo, đúng phép đo và bộ cỡ của lần ba: bấm Tab đi hết trang, tắt cuộn mượt; bề rộng dưới 720 px đo ở chiều cao 800 và 667 px, còn lại ở 900, 768 và 1080 px; tổng 48 cỡ, 3853 lượt dừng chiều xuôi và 3847 lượt dừng chiều ngược]

  | Trang | Bề rộng đã đo (số cỡ) | Lần ba: khuất hẳn | Lần bốn: khuất hẳn, Tab xuôi | Lần bốn: khuất hẳn, Shift và Tab | Lần bốn: khuất một phần, Tab xuôi |
  |---|---|---|---|---|---|
  | PA1 TQ | 1440, 390 (5 cỡ) | 0 | **0** trên 129 đến 137 | **0** | 0 |
  | PA1 BCQ | 1440, 1024, 768, 390 (11 cỡ) | 4 đến 10 trên 47 đến 53 | **0** | **0** | 0 đến 6 mỗi cỡ |
  | PA2 TQ | 1440, 390 (5 cỡ) | xuôi 0; ngược 5 trên 125 ở 1440 × 900 | **0** trên 119 đến 125 | **0** | 0 |
  | PA2 BCQ | 1440, 719, 390 (7 cỡ; cộng cả 4 bước) | 3 đến 7 trên 45 (dưới 720 px) | **0** | **0** | 0 đến 3 mỗi cỡ |
  | PA3 TQ | 1440, 719, 390 (7 cỡ) | 17 đến 24 trên 148 (dưới 720 px) | **0** | **0** | 0 |
  | PA3 BCQ | 1440, 1199, 768, 719, 390 (13 cỡ) | 4 đến 15 trên 46 đến 50 (dưới 1200 px) | **0** | **0** | 0 đến 3 mỗi cỡ |

  Chiều ngược (Shift và Tab): khuất một phần 0 ở cả 48 cỡ. Riêng PA2 BCQ được đo thêm một lượt chiều ngược đi vòng qua hết trang ở từng bước (69 đến 85 điểm dừng mỗi cỡ, 7 cỡ): khuất hẳn 0, khuất một phần 0.
- "Khuất một phần" ở chiều xuôi [Đo]: cả 43 trường hợp đều là **ô viết nhiều dòng** (ô kết quả, ô khó khăn, ô đề xuất); không có ô số, hộp chọn, nút hay liên kết nào. Ở cả 43 trường hợp đỉnh ô và dòng chữ đầu đều nhìn thấy.
  - PA1 BCQ: 18 trường hợp trên 11 cỡ (1440 × 1080: 6; 1024 × 900: 3; 1024 × 1080: 1; 768 × 768: 2; 768 × 1080: 5; 390 × 800: 1; năm cỡ còn lại: 0), ở 8 ô khác nhau; phần nhìn thấy ít nhất 54 px trên ô cao 128 đến 155 px.
  - PA2 BCQ: 11 trường hợp trên 7 cỡ. Do dải nút dính (dưới 720 px): 719 × 800: 1; 719 × 667: 2; 390 × 800: 2; phần nhìn thấy ít nhất 52 px trên ô cao 120 px. Ở 1440 × 900 và 1440 × 768, mỗi cỡ có 3 ô thò một phần xuống dưới mép cửa sổ (không có thanh dính nào ở bề rộng này), phần nhìn thấy ít nhất 34 px.
  - PA3 BCQ: 14 trường hợp trên 13 cỡ. Do dải dính: 1199 × 768: 3; 768 × 900: 3; 390 × 800: 1; phần nhìn thấy ít nhất 46 px trên ô cao 96 px. Ở 1440 px (không có thanh dính đáy): 2 đến 3 ô mỗi cỡ thò một phần xuống dưới mép cửa sổ.
  - Nguyên nhân [Đo và Suy luận]: với ô viết, trình duyệt chỉ cuộn sao cho dòng có con trỏ nằm trong vùng nhìn thấy, không cuộn để thấy cả ô. Gõ thử 12 dòng vào 12 ô đang khuất một phần (4 ô mỗi phương án): con trỏ nhìn thấy ngay khi Tab tới; **0 lần dòng đang gõ bị khuất**; trong lúc gõ trình duyệt tự cuộn trang thêm 49 đến 109 px, gõ xong 12 dòng thì ô hiện gần trọn (thiếu nhiều nhất 2 px). [Nhìn] ảnh ở 390 × 800 của ba trang BCQ.
  - So với lời khai của bên dựng (1 ô ở PA1, 2 ô ở PA2, 5 ô ở PA3): các con số đó khớp với số đo ở 390 × 800 của PA1 và PA2; ở các chiều cao cửa sổ khác số ô khuất một phần nhiều hơn hoặc ít hơn, như bảng trên. Số "khuất hẳn" khớp: 0.
- Kiểm thêm ngoài bộ cỡ của lần ba (58 cỡ sát các mốc đổi bố cục, hai chiều; 4417 lượt dừng xuôi, 4729 lượt dừng ngược) [Đo]: chiều xuôi khuất hẳn 0 ở cả 58 cỡ. Chiều ngược khuất hẳn 0, **trừ PA2 TQ từ 720 đến 1009 px**: xem D0-30 ở mục 3.
- Các chỗ lượt sửa này có thể làm vỡ, đều đạt [Đo]:
  - PA2 BCQ, cuộn tới thanh bước sau khi chuyển bước: 384 lần chuyển bước ở 320, 360, 390, 719, 720, 1024, 1440, 1920 px: **0 lỗi**. Thanh bước luôn nằm cách đáy dải mục dính đúng 16 px, không bị dải che; tiêu đề bước và nút bước hiện tại không bị che; tiêu điểm nằm ở tiêu đề bước mới.
  - Liên kết neo trong trang: 284 lần bấm ở 42 cỡ: **0 đích bị che, 0 đích nằm ngoài khung nhìn**. PA3, bốn liên kết "Trong trang này" ở TQ và ba ở BCQ: đầu chương hiện cách mép trên 32 px ở mọi cỡ (chương cuối ngắn thì hiện ở cuối trang). PA1, bốn liên kết "Đi tới ô lỗi": ba khối đích (S05, S06, S09) hiện cách mép trên 90 px, khối "số báo cáo" hiện sát mép trên; không ô nhập nào bị che. PA2, bốn liên kết tới ô lỗi và bốn liên kết bước: khi bật JavaScript ô lỗi hiện giữa khung nhìn, không bị che (ba trên bốn liên kết còn đưa tiêu điểm vào ô, xem ghi chú INFO ở mục 3); khi tắt JavaScript đích cách mép trên 165 px, không bị dải dính che. Khung kiểm tra của PA3 không có liên kết tới ô lỗi (không đổi so với lần ba).
  - Thanh dính không che nội dung cuối trang: kết quả giống hệt lần ba (0 đoạn chữ bị che).

---

## 3. Phát hiện mới ở lần bốn

Không có phát hiện mới nào ở mức Nghiêm trọng, Cao hay Trung bình.

### Mức Thấp

**D0-30. PA2 TQ, bề rộng 720 đến 1009 px: đi ngược bằng Shift và Tab, liên kết đang chọn có lúc khuất hẳn dưới dải mục dính đầu trang.** (phần sót của D0-29; khoảng bề rộng này lần ba chưa đo)
- File: `phuong-an-2/giao-dien.css` dòng 43 (`html { scroll-padding-top: 65px; }`, áp cho mọi bề rộng) và dòng 101 đến 102 (`.dai-muc`, dính đầu trang).
- Chứng cứ [Đo, quét từng 1 px]: ở trang TQ, từ 720 đến 1009 px sáu mục của dải mục xuống thành hai hàng, dải cao **97 px**, trong khi phần đệm cuộn phía trên chỉ 65 px, thiếu 32 px. Dưới 720 px và từ 1010 px dải cao 49 px, đệm dư 16 px. Trang BCQ của PA2 không bị (dải cao 49 px ở mọi bề rộng).
- Chứng cứ [Đo, Shift và Tab đi hết trang, 125 điểm dừng]: số điểm dừng khuất hẳn theo cỡ cửa sổ: 720 × 768: 5; 720 × 900: 4; 768 × 768: 5; 768 × 900: 4; 768 × 1024: 3; 810 × 1080: 1; 834 × 1112: 5; 900 × 700: 12; 1000 × 700: 12; 1009 × 768: 10; 1009 × 900: 4. Các số này tính theo 15 điểm lấy mẫu trong mỗi ô; nếu tính chặt hơn (đáy của liên kết nằm hẳn trên đáy dải mục) thì ở cả 11 cỡ đó vẫn còn từ 1 đến 12 điểm dừng, các điểm dừng còn lại hở 1 đến 5 px dưới đáy dải. Ở 720, 768, 1009 px cao 1080 px và ở 820 × 1180: khuất hẳn 0 nhưng có 7 đến 8 điểm dừng khuất một phần, có chỗ chỉ còn thấy 4 trên 20 px. Mọi phần tử bị khuất hẳn đều là con số bấm được, cao 20 hoặc 26 px, nằm trong các khối "Tình hình báo cáo quý", "Tiến độ 10 việc chung", "Việc cần xử lý trước", "Việc giao riêng" tùy cỡ cửa sổ. Chiều xuôi (Tab) ở 720, 768, 1009, 1010 px: 0. Chiều ngược ở 719, 1010, 1024, 1280, 1440 px: 0. [Nhìn] ảnh ở 768 × 900: dải mục hai hàng.
- Vì sao Thấp: cùng lý do với D0-29. Đặc tả mục 10.3 không có ràng buộc riêng về việc này; chỉ xảy ra khi đi ngược bằng bàn phím, trên trang Tổng quan của Ban, ở bề rộng cỡ máy tính bảng dựng dọc hoặc cửa sổ hẹp; liên kết vẫn đang được chọn, kéo trang là thấy lại; không mất dữ liệu, không sai số liệu.
- Cách sửa (chọn một): (a) trong khoảng dải mục xuống hai hàng, tăng `scroll-padding-top` lên ít nhất 113 px; nên lấy khoảng rộng hơn, ví dụ từ 720 đến 1100 px, vì mốc xuống hàng phụ thuộc bề rộng chữ (khi chặn phông kèm theo mốc là 986 px thay vì 1009 px), và đệm thừa không gây hại; (b) giữ dải mục một hàng ở khoảng này; (c) không cho dải mục dính ở khoảng này. Sửa xong cần đo lại Shift và Tab ở 720, 768, 1009, 1010 px.
- Câu mới ở `PHUONG-AN.md` dòng 40 ("trang tự chừa chỗ cho thanh dính đầu trang và đáy trang, để ô đang chọn không bị che hẳn") đúng ở mọi cỡ đã đo, trừ trường hợp này.

### Ghi chú mức INFO (không đánh mã)

- **PA1 BCQ, từ 320 đến 355 px:** dải dính đáy cao 136 px (chữ trong dải xuống thêm một dòng), phần đệm cuộn đáy 132 px, thiếu 4 px (`phuong-an-1/giao-dien.css` dòng 81 đến 83). [Đo ở 320 × 800, 320 × 667, 320 × 568, 355 × 800, 355 × 667, hai chiều] khuất hẳn 0; ở chiều xuôi, hộp chọn "Chưa có số liệu" cao 24 px có lúc chỉ thấy 18 px, và ô viết "Đề xuất, kiến nghị" cao 155 px có lúc chỉ thấy 44 px (đỉnh ô vẫn thấy). Từ 356 px dải cao 115 px, đệm dư 17 px. Riêng khi chặn phông kèm theo, ở 320 đến 324 px dải cao 158 px và có 3 trên 47 điểm dừng khuất hẳn ở chiều xuôi (đo ở 320 × 800 và 324 × 800); tình huống này người dùng khó gặp vì phông nằm sẵn trong thư mục. Nếu muốn chắc: dưới 360 px đặt đệm 176 px.
- **PA3: phần đệm cuộn được chọn theo trang bằng bộ chọn `:has()`** (`phuong-an-3/giao-dien.css` dòng 77 đến 83). Trình duyệt cũ chưa hỗ trợ `:has()` sẽ chỉ có đệm 16 px, khi đó D0-29 quay lại ở PA3 trên trình duyệt đó [Suy luận, chưa thử]. Có thể tránh bằng cách đặt lớp trên thẻ `html` của từng trang.
- **PA2 BCQ, liên kết tới ô "Số báo cáo" trong khung kiểm tra (có từ trước, trang này không đổi ở lượt này):** khi bật JavaScript, liên kết cuộn tới ô nhưng không đưa tiêu điểm vào ô; ba liên kết còn lại (S05, S06, S09) thì có. Lý do: đích của liên kết này là chính ô nhập, còn đoạn script chỉ tìm ô nhập nằm bên trong đích (`phuong-an-2/bao-cao-quy.html` dòng 465). [Đo ở 10 cỡ] Vô hại; nên sửa khi viết mã thật.
- **Còn nguyên từ lần ba (file liên quan không đổi ở phần này):** PA1 TQ từ 746 đến 1023 px, nút "Xuất báo cáo" nằm bên phải còn khung mở ra ở bên trái, dùng được nhưng không nằm ngay dưới nút. Bản in PA2 BCQ còn nhiều khoảng trống, tiêu đề "Bước 2 trên 4" và "Bước 3 trên 4" nằm cuối trang; bản in PA1 TQ có số "11/20" in đè lên vành màu của vòng lớn, vẫn đọc được.

---

## 4. Tình trạng toàn bộ phát hiện sau lần bốn

| Mã | Mức | Nội dung (rút gọn) | Tình trạng sau lần bốn |
|---|---|---|---|
| D0-01 | Trung bình | PA2 BCQ trên điện thoại: nút "Tiếp theo" chữ trắng trên nền gần trắng, nút "Quay lại" bị đè | Đã sửa (lần hai): hai nút nằm trong một dải dính đáy, không đè nhau, mỗi nút cao 44 px; "Tiếp theo" 10,20:1, "Quay lại" 9,96:1. Phần sót là D0-23, sửa ở lần ba |
| D0-02 | Trung bình | PA3 BCQ dưới 1200 px: dải dính đáy che khung "Kiểm tra trước khi gửi" | Đã sửa (lần hai): cuộn hết trang, 0 đoạn chữ bị che ở 9 bề rộng; lần ba và lần bốn đo lại vẫn 0 |
| D0-03 | Trung bình | PA2 TQ: sơ đồ quy trình trái mục 8 của đặc tả | Đã sửa (lần hai): sơ đồ còn 4 ô, nhánh "Trả lại, chờ đơn vị sửa" quay về "Đã gửi, chờ xác nhận". Trang này không đổi từ lần hai |
| D0-04 | Trung bình | PA1, PA2 BCQ: 7 việc thường xuyên chỉ có tên rút gọn | Đã sửa (lần hai): 7 việc ở cả ba phương án có dòng tên đầy đủ cỡ 16 px, đúng từng ký tự với mục 6.1; lần bốn đo lại vẫn đúng |
| D0-05 | Trung bình | PA1: dòng "Số liệu minh họa" chỉ ở cuối trang | Đã sửa (lần hai): dải "Số liệu minh họa" nằm ở đầu trang. Phần phát sinh là D0-22, sửa ở lần ba |
| D0-06 | Thấp | PA1: hoa văn trống đồng 44 × 44 px ở vị trí biểu trưng, cạnh tên hệ thống | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 2) |
| D0-07 | Thấp | Ba trang TQ: con số bấm được có vùng bấm thấp hơn 44 px | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 3). [Đo ở 1440 px] PA1 108, PA2 100, PA3 131 chỗ bấm thấp hơn 44 px, đều là liên kết số; ô nhập và nút: 0 |
| D0-08 | Thấp | PA2 TQ tràn ngang ở hai khoảng bề rộng | Đã sửa (lần hai): 0 bề rộng tràn từ 320 đến 1920 px; lần bốn đo lại vẫn 0 |
| D0-09 | Thấp | Bản in: thẻ mã, thẻ trạng thái chữ quá nhạt | Đã sửa (lần hai): giả lập in, 0 đoạn chữ dưới 4,5:1; lần bốn đo lại vẫn 0 |
| D0-10 | Thấp | Bản in: thiếu khung kiểm tra, thừa ô lý do trống, PA2 TQ rộng quá khổ, thiếu tên đầy đủ | Đã sửa (lần hai). Phần phát sinh là D0-25, sửa ở lần ba |
| D0-11 | Thấp | Còn một số con số trên TQ chưa bấm được | Đã sửa (lần hai): mọi số nêu ở lần một nay là liên kết, kể cả "11/20" trong câu bắt buộc. Phần phát sinh là D0-27, sửa ở lần ba |
| D0-12 | Thấp | Nhãn "Chờ xác nhận" và "Đã gửi, chờ xác nhận" dùng lẫn | Đã sửa (lần hai): bảng và chú giải dùng "Đã gửi, chờ xác nhận"; mục menu của Ban giữ "Chờ xác nhận" theo đặc tả |
| D0-13 | Thấp | PA1: không mở được "Mục" và "Xuất báo cáo" bằng bàn phím | Đã sửa (lần hai). Phần phát sinh là D0-26, sửa ở lần ba |
| D0-14 | Thấp | Các thiếu sót tiếp cận khác | **Còn mở một phần.** Chưa có: tên cho liên kết chỉ có một con số (PA1 108 trên 130, PA2 104 trên 118, PA3 202 trên 233 liên kết); liên kết "bỏ qua, tới nội dung chính" (0 trên 7 trang); vùng thông báo tự đọc (0). Bên dựng đề nghị để sang lúc viết mã thật |
| D0-15 | Thấp | Ký hiệu không có trong phông kèm theo | **Còn mở một phần.** Mũi tên và dấu mở, đóng (←, →, ↑, ↓, ▾, ▴) còn lấy từ phông của máy. Bên dựng đề nghị để sang lúc viết mã thật |
| D0-16 | Thấp | `PHUONG-AN.md` lệch so với trang | Đã sửa (lần bốn): chỗ lệch cuối cùng ở PA1 mục 6 đã khớp với trang (mục 5, phần D) |
| D0-17 | Thấp | Tên đăng nhập mẫu trên trang | Đã sửa (lần hai): tên mẫu cũ không còn ở file nào; tên mẫu mới không trùng tên đăng nhập thật nào |
| D0-18 | INFO | PA1 BCQ: ô viết không có `maxlength` | Đã sửa (lần hai): 9 trên 9 ô viết của PA1 có `maxlength="1000"` |
| D0-19 | INFO | Ô "Lý do chưa có số liệu" không có câu cảnh báo mục 12 | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 6). [Đo] PA1 12 ô, PA2 12 ô, PA3 1 ô |
| D0-20 | INFO | Khác biệt nhỏ giữa ba phương án | **Còn mở một phần.** PA3 chỉ vẽ ô lý do cho S12; dấu ngăn trong thẻ tiêu đề trang mỗi phương án một kiểu |
| D0-21 | INFO | Phông: chữ đậm 700 hiện bằng mặt chữ 600; `index.html` dùng phông của máy | **Còn mở.** Cố ý để lại |
| D0-22 | Trung bình | PA1: chữ "Số liệu minh họa." tương phản 4,41:1 | Đã sửa (lần ba): 10,30:1; cả 7 trang 0 cặp màu dưới 4,5:1. Lần bốn đo lại vẫn vậy |
| D0-23 | Thấp | PA2 BCQ trên điện thoại: dải nút che dòng chân trang | Đã sửa (lần ba): cuộn hết trang 0 đoạn chữ bị che, dư 22 đến 28 px. Lần bốn đo lại vẫn vậy |
| D0-24 | Thấp | Khung "Xuất báo cáo" lòi khỏi màn hình ở bề rộng trung gian | Đã sửa (lần ba): 0 bề rộng lỗi trên 1601 bề rộng ở cả ba phương án. Lần bốn quét lại vẫn 0, kể cả khi chặn phông |
| D0-25 | Thấp | Bản in: lỗi mới ở PA2 BCQ và vài điểm còn sót | Đã sửa (lần ba); còn ghi chú trình bày (mục 3). Bản in lần bốn giống bản in lần ba |
| D0-26 | Thấp | Điểm dừng Tab không nhìn thấy; mất tiêu điểm sau khi chuyển bước | Đã sửa (lần ba): 0 điểm dừng không có dấu hiệu nhìn thấy; tiêu điểm theo sang tiêu đề bước mới. Lần bốn đo lại vẫn vậy |
| D0-27 | Thấp | Dấu "›" giữa câu bắt buộc ở PA1, PA3 | Đã sửa (lần ba): câu hiện nguyên văn ở cả ba phương án |
| D0-28 | Thấp | PA3 TQ: cách neo khung "Xuất báo cáo" dễ vỡ khi bề rộng chữ đổi | Đã sửa (lần bốn): bỏ neo theo mốc bề rộng; 0 lỗi trên 1601 bề rộng, cả khi chặn phông |
| D0-29 | Thấp | Đi bằng phím Tab: ô đang chọn khuất dưới thanh dính | Đã sửa (lần bốn): khuất hẳn 0 ở cả 48 cỡ của lần ba, hai chiều. Phần sót là D0-30 |
| D0-30 | Thấp | PA2 TQ từ 720 đến 1009 px: đi ngược bằng Shift và Tab, liên kết đang chọn khuất dưới dải mục hai hàng | **Còn mở** (mới ở lần bốn) |

---

## 5. Kết quả kiểm hồi quy theo mục (lần bốn)

Sáu trang HTML và `index.html` không đổi so với lần ba; phần đổi nằm ở ba file CSS. Vì vậy mọi phép đo của lần ba được chạy lại trên bản hiện nay và so với kết quả lần ba. Chỗ nào ghi "giống lần ba" nghĩa là kết quả đo của hai lần giống nhau từng dòng.

### A. An toàn, riêng tư, rò rỉ

| Mã kiểm | Nội dung | Đã đo gì (lần bốn) | Kết quả |
|---|---|---|---|
| A1 | Không gọi ra ngoài | Quét 11 file chữ: 0 địa chỉ `http://`, `https://`, `//`, `@import`, `<base>`, `<iframe>`, `<object>`, `<embed>`, `http-equiv`, `preconnect`, `ping`, `srcset`, `javascript:` (giống lần ba). `url()` trong CSS chỉ trỏ tới 18 file woff2 tại chỗ. Lúc chạy: 14 lượt bật JavaScript (41 đến 157 thao tác mỗi lượt trên sáu trang phương án) và 14 lượt tắt JavaScript, cộng 3 lượt chạy lại riêng cho PA3 TQ trên điện thoại (148 thao tác mỗi lượt): **0 yêu cầu ra ngoài**; mỗi trang phương án tải 8 file tại chỗ, `index.html` tải 1 file. | Đạt |
| A2 | JavaScript | Không đổi: chỉ `phuong-an-2/bao-cao-quy.html` có 2 đoạn script viết thẳng trong trang (dòng 8 và từ dòng 436). Không có `eval`, `fetch`, `XMLHttpRequest`, `WebSocket`, `sendBeacon`, `localStorage`, `cookie`, `innerHTML`, `document.write`, `window.open`; không có thuộc tính sự kiện nội tuyến. Gõ thẻ HTML vào các ô viết: không đoạn nào được chạy. Tắt JavaScript: kết quả giống lần ba (7 trang đọc được, không tràn ngang; PA2 BCQ hiện đủ 4 bước; nút "Gửi báo cáo" vẫn khóa ở cả ba). | Đạt |
| A3 | Biểu mẫu và ô nhập | 0 thẻ `<form>`. Gõ, bấm vào mọi ô và nút: không có yêu cầu mạng, không chuyển trang kèm dữ liệu. | Đạt |
| A4 | Không có dữ liệu thật | So với 199 tên đơn vị và 199 tên đăng nhập thật: **không có đơn vị thật nào bị gán số liệu giả; không có tên đăng nhập thật nào trên trang.** Kết quả quét trên sáu trang, `index.html` và ba file CSS giống lần ba. `PHUONG-AN.md` có thêm một lần nhắc nhãn vai trò có ghi "(mẫu)" trong sơ đồ mới, vô hại. Các chuỗi trùng còn lại vẫn thuộc các loại vô hại như lần ba: tên cơ quan chủ quản (được phép), nhãn vai trò có ghi "(mẫu)", vài từ thông thường, ba tên di sản, danh thắng dùng làm ý tưởng trang trí. | Đạt |
| A5 | Câu cảnh báo mục 12 | Giống lần ba: mỗi trang BCQ có đúng 10 lần câu nguyên văn, cạnh 10 ô khác nhau, cỡ 16 px; đủ 10 ở 1440 px, 390 px, khi tắt JavaScript và ở bản in. | Đạt (xem D0-19) |
| A6 | File và phông | Thư mục có 36 file, chỉ gồm html, css, md, woff2, txt giấy phép. 18 file woff2 và 6 file giấy phép giống từng byte với gói gốc; thư mục phông không đổi qua cả bốn lần. | Đạt |
| A7 | Soát trước khi công khai | Không có đường dẫn nội bộ của máy, khóa bí mật, địa chỉ thư; không có câu dài nào của đặc tả mục 3, 9, 12, 13, 17 bị chép nguyên văn, trừ câu cảnh báo bắt buộc của mục 12. Chú thích trong mã không còn mã phát hiện hay từ ngữ nội bộ. | Đạt |

### B. Đúng đặc tả

| Yêu cầu mục 10.3 | Kết quả lần bốn | Ghi chú |
|---|---|---|
| Không thêm, bớt, đổi tên nhiệm vụ, số liệu, trường nhập, trạng thái, quyền, quy tắc kiểm tra | Đạt | Bản trích chữ và số của ba trang TQ và ba trang BCQ giống từng byte với lần ba. 10 việc chung: mỗi việc cộng đủ 20 đơn vị ở cả ba phương án (30 trên 30 phép cộng khớp). 7 việc thường xuyên: tên đầy đủ đúng từng ký tự (42 trên 42 dòng). 3 lỗi chặn gửi, 1 cảnh báo; nút "Gửi báo cáo" khóa kèm "Còn 3 lỗi phải sửa". |
| Không xếp hạng đơn vị, không có trang xem công khai | Đạt | Không đổi so với lần ba. |
| Số `0` khác "chưa có số liệu"; trạng thái có chữ hoặc số đi kèm | Đạt | Không đổi so với lần ba. |
| Chữ từ 16 px, ô và nút cao từ 44 px, chữ đủ tương phản | Đạt | Giống lần ba: chữ dưới 16 px 0 đoạn trên 7 trang, 10 bề rộng; ô nhập và nút dưới 44 px 0; tương phản 0 cặp dưới 4,5:1 (thấp nhất PA1 5,37:1; PA2 5,60:1; PA3 5,17:1; `index.html` 8,08:1). Nút "Xuất báo cáo" của PA3 sau khi dời chỗ vẫn cao 44 px. Ghi chú: D0-07. |
| Dùng được trên điện thoại, in được, chạy không cần Internet | Đạt, có ghi chú | Tràn ngang: 0 bề rộng trên 7 trang, trong cả bốn tình huống của lần ba. Thanh dính không che nội dung cuối trang. In: 7 bản PDF có số trang như lần ba (PA1 TQ 7, PA1 BCQ 14, PA2 TQ 10, PA2 BCQ 12, PA3 TQ 9, PA3 BCQ 11, `index.html` 2); chữ trong 7 bản PDF giống từng ký tự với bản in lần ba, và ảnh từng trang của sáu bản in phương án giống từng điểm ảnh (so ở 40 điểm mỗi inch). Không Internet: đạt. Ghi chú: D0-30. |
| Phông đủ dấu tiếng Việt | Đạt | Ghi chú: D0-15. |
| Không giống trang của Sơn La | Đạt | Nhận định bằng mắt như lần một; bố cục và màu không đổi. |
| Chỉ dùng cờ, huy hiệu theo mẫu Ban cung cấp, không tự vẽ | Đạt, có ghi chú | 25 hình SVG trên 6 trang, không đổi. Ghi chú: D0-06. |
| Số giả, đơn vị tên mẫu | Đạt | Không số nào đổi so với lần ba. |

Các yêu cầu khác:

| Mã kiểm | Nội dung | Kết quả lần bốn |
|---|---|---|
| B-11 | Đặc tả mục 11: mọi con số trên trang tổng hợp bấm được; câu bắt buộc hiện nguyên văn | Đạt, giống lần ba |
| B-MH | Mọi trang có dòng "Số liệu minh họa" dễ thấy | Đạt trên cả 7 trang, vị trí như lần ba |
| B-TR | Tràn ngang 320 đến 1920 px | Đạt trong cả bốn tình huống (vừa mở; mở hết các phần mở ra; mở menu điện thoại; mở khung "Xuất báo cáo", tình huống cuối quét từng 1 px, hai lượt) |
| B-CH | Thanh dính che nội dung cuối trang | Đạt, giống lần ba. Che ô đang chọn khi đi bằng Tab: D0-29 đã sửa, còn D0-30 |
| B-ĐD | Định dạng ngày, số, tiếng Việt | Đạt, không đổi |

### C. Tiếp cận cơ bản

| Nội dung | Đã đo gì (lần bốn) | Kết quả |
|---|---|---|
| Tiêu đề | Mỗi trang đúng một `h1`, không nhảy cấp (giống lần ba). | Đạt |
| Nhãn ô nhập | 0 ô nhập thiếu nhãn; 0 nút, liên kết không có tên (giống lần ba). | Đạt |
| Bàn phím | Đi hết bằng phím Tab ở 1440, 1024, 390 px: mọi điểm dừng đều có dấu hiệu nhìn thấy (giống lần ba). PA1 mở được "Mục" và "Xuất báo cáo"; PA3 mở, đóng được "Xuất báo cáo" bằng Enter và phím cách ở vị trí mới; PA2 chuyển bước được, tiêu điểm theo sang bước mới. Ô đang chọn không còn khuất hẳn dưới thanh dính ở 48 cỡ của lần ba, cả hai chiều. | Đạt, trừ D0-30 |
| Hình trang trí | 25 trên 25 hình SVG ẩn khỏi trình đọc màn hình. | Đạt |
| Các điểm khác | Xem D0-14. | Còn thiếu sót nhỏ |

### D. `index.html` và `PHUONG-AN.md` (kiểm sau cùng)

| Nội dung | Đã đo gì (lần bốn) | Kết quả |
|---|---|---|
| `index.html` | Mã băm không đổi so với lần một. Trang không có câu nào nói về nút xuất hay phím Tab, nên lượt sửa này không làm câu nào sai. Không tràn ngang; chữ từ 16 px; nút từ 44 px; tương phản thấp nhất 8,08:1; không script, không yêu cầu ra ngoài. | Đạt |
| `PHUONG-AN.md`: chỗ lệch còn lại của D0-16 (PA1 mục 6) | **Đã sửa.** [Đo ở 1440, 1024, 768, 390, 360 px] Sơ đồ màn hình rộng (dòng 116 đến 120) nay khớp với trang: dòng kỳ, hạn nộp, hôm nay nằm trên tiêu đề "Tổng quan"; chỉ một nút "Xuất báo cáo", bên phải khối tiêu đề (ở 1440 px nút nằm từ 1152 đến 1308 px); tiếp theo là dòng "Đang xem", dải "Số liệu minh họa", rồi câu bắt buộc. Lời tả khối (a), (g), (h) ở dòng 140, 150, 151 khớp. Thứ tự trên điện thoại (dòng 154) khớp với số đo ở 390 và 360 px: tên hệ thống và nút "Mục"; hai liên kết đầu trang; kỳ, hạn nộp, hôm nay; tiêu đề; dòng "Đang xem"; dải "Số liệu minh họa"; nút "Xuất báo cáo" rộng hết hàng; câu bắt buộc. | Đạt |
| `PHUONG-AN.md`: các câu mới khác | Dòng 92, chữ trên dải "Số liệu minh họa" của PA1 đạt 10,3:1: người kiểm tính lại ra 10,30:1. Dòng 494, nút "Xuất báo cáo" của PA3 ở cuối dòng kỳ và hạn nộp, sát mép phải, trên điện thoại rộng hết hàng, khung mở ngay dưới nút: khớp với phép quét ở 2.1 (từ 720 đến 810 px nút xuống dòng thứ hai của hàng, vẫn sát phải). Dòng 40, câu về phím Tab: đúng ở mọi cỡ đã đo, trừ trường hợp D0-30. | Đạt, có ghi chú (D0-30) |
| `PHUONG-AN.md`: từ ngữ nội bộ, an toàn khi công khai | 0 từ ngữ nội bộ, 0 mã phát hiện, 0 đường dẫn nội bộ, 0 tên đăng nhập, 0 tên đơn vị thật ngoài tên cơ quan chủ quản. | Đạt |

---

## 6. Lịch sử ba lần kiểm trước (28/12/2026, rút gọn)

- **Lần một:** `FAILED`. Có 5 phát hiện mức Trung bình (D0-01 đến D0-05), 12 mức Thấp (D0-06 đến D0-17), 4 mức INFO (D0-18 đến D0-21). Không có phát hiện mức Nghiêm trọng hay Cao.
- **Lần hai:** `FAILED`. Trong 21 phát hiện của lần một: 11 đã sửa, 6 sửa một phần, 4 cố ý để lại chờ người dùng quyết. Cả 5 phát hiện Trung bình của lần một đã sửa phần chính, nhưng lượt sửa làm phát sinh 1 phát hiện Trung bình mới (D0-22) và 5 phát hiện Thấp mới (D0-23 đến D0-27).
- **Lần ba:** `PASSED`. Sáu phát hiện của lần hai đã sửa; `PHUONG-AN.md` sửa 4 trên 5 chỗ lệch; thêm 2 phát hiện Thấp (D0-28, D0-29). Còn mở 7 Thấp, 3 INFO.
- **Lần bốn (lần này):** `PASSED`. D0-28, D0-29 và chỗ lệch còn lại của D0-16 đã sửa; thêm 1 phát hiện Thấp (D0-30). Còn mở 5 Thấp, 3 INFO.
- Những chỗ các lần trước đo chưa đủ, về sau đã bổ sung: lần một chỉ quét tràn ngang ở trạng thái vừa mở trang (nên tới lần hai mới thấy D0-24); lần một và lần hai chưa đo ô đang chọn bị thanh dính che khi đi bằng Tab (nên tới lần ba mới thấy D0-29); lần ba chỉ đo chiều Shift và Tab ở một cỡ cửa sổ và không so độ dày thanh dính với phần đệm ở từng bề rộng (nên tới lần bốn mới thấy D0-30).
- Nội dung rút gọn, số đo chính và tình trạng hiện nay của từng phát hiện: bảng ở mục 4. Báo cáo này thay cho bản của lần ba; chứng cứ chi tiết của ba lần trước chỉ còn ở dạng rút gọn trong bảng đó.

Mã băm của bản đã kiểm ở mỗi lần (12 ký tự đầu của SHA-256):

| File | Lần một | Lần hai | Lần ba | Lần bốn |
|---|---|---|---|---|
| `index.html` | `3189fd5e924a` | `3189fd5e924a` | `3189fd5e924a` | `3189fd5e924a` (không đổi) |
| `PHUONG-AN.md` | `e4458f85320b` | `6494133c4b0f` | `503636f3dc7a` | `2218a5233a8f` |
| `phuong-an-1/tong-quan.html` | `e3db6e88cc23` | `9c2d4842f191` | `6dc89c5e8281` | `6dc89c5e8281` (không đổi) |
| `phuong-an-1/bao-cao-quy.html` | `8092fbd668f8` | `fc1e52381697` | `fc1e52381697` | `fc1e52381697` (không đổi) |
| `phuong-an-1/giao-dien.css` | `fa8a0f763e80` | `6f91c4aa5240` | `6ba0be88b050` | `ac3a45bd1141` |
| `phuong-an-2/tong-quan.html` | `7a446407ba22` | `0c0ed1137192` | `0c0ed1137192` | `0c0ed1137192` (không đổi) |
| `phuong-an-2/bao-cao-quy.html` | `a03e7b9ae71a` | `6a454f66baaa` | `ac8d60b7fd7d` | `ac8d60b7fd7d` (không đổi) |
| `phuong-an-2/giao-dien.css` | `7fe3b6c6448a` | `da9c5321ecea` | `3cb18cdb756c` | `4017c24f88fc` |
| `phuong-an-3/tong-quan.html` | `d65b1f431348` | `ba50b2bef7c5` | `16985617da08` | `16985617da08` (không đổi) |
| `phuong-an-3/bao-cao-quy.html` | `60e7bb0fc72b` | `01885f87ffc7` | `01885f87ffc7` | `01885f87ffc7` (không đổi) |
| `phuong-an-3/giao-dien.css` | `e882ee683b20` | `c331764aed57` | `ce244b1fb29c` | `5002bdff7335` |

Ở lần bốn: mười file ngoài `PHUONG-AN.md` không đổi từ lúc bắt đầu tới lúc kết thúc lần kiểm. `PHUONG-AN.md` lúc bắt đầu còn là bản của lần ba, đổi sang bản `2218a5233a8f` ngay sau đó và đứng yên tới hết; mục D kiểm trên bản này. Thư mục `phong-chu/` của ba phương án không đổi qua cả bốn lần.

---

## 7. Câu hỏi cần người dùng quyết

Tám câu hỏi của lần ba vẫn còn nguyên; lượt sửa này không làm câu nào thừa.

1. **Tên rút gọn của 10 việc chung.** Mười tên rút gọn trong `PHUONG-AN.md` có được dùng làm nhãn ở chỗ hẹp không? Hiện nay mọi chỗ dùng tên rút gọn đều đã có tên đầy đủ đi kèm.
2. **Hoa văn trống đồng cạnh tên hệ thống (PA1).** Chấp nhận như một hoa văn trang trí, hay bỏ khỏi vị trí này và để dành chỗ cho huy hiệu do Ban cung cấp? (D0-06)
3. **Con số bấm được trên trang Tổng quan.** Có yêu cầu vùng bấm cao 44 px như ô và nút không? Nếu Tổng quan chủ yếu xem trên máy tính thì có thể giữ như hiện nay. (D0-07)
4. **Nhãn trạng thái.** Bên dựng đã thống nhất dùng "Đã gửi, chờ xác nhận" trên trang, riêng mục menu của Ban giữ "Chờ xác nhận". Đề nghị người dùng xác nhận cách gọi này.
5. **Sơ đồ quy trình ở PA2.** Sơ đồ đã đúng mục 8 của đặc tả. Giữ sơ đồ hay chỉ giữ bốn con số?
6. **Ô "Lý do chưa có số liệu".** Có cần thêm câu cảnh báo mục 12 cạnh ô này không? (D0-19)
7. **Bản in của trang Báo cáo quý.** Bản in có khung "Kiểm tra trước khi gửi" và nhãn trạng thái "Nháp". Nếu không muốn in hai phần này thì cần báo lại.
8. **Công khai thư mục này.** Các trang ghi tên cơ quan chủ quản và tên một phòng thuộc Ban. Nếu thư mục được đẩy lên kho công khai, đề nghị người dùng xác nhận là chấp nhận điều đó.

Việc do người điều phối quyết, không cần hỏi người dùng: sửa D0-30 ngay trong đợt 0 (một quy tắc CSS ở PA2), hay ghi thành việc bắt buộc khi viết mã thật cùng với phần còn lại của D0-14, D0-15 và các ghi chú INFO ở mục 3. Sửa file nào thì phải kiểm lại file đó.

---

## 8. Giới hạn của lần kiểm này

- Lần bốn là lần kiểm phạm vi hẹp: nhằm vào ba file CSS đã đổi, sáu trang dùng chúng và `PHUONG-AN.md`. Các nhận định bằng mắt của những lần trước (bố cục, màu, hình trang trí) không làm lại, vì các trang HTML không đổi.
- Chỉ chạy trên Chromium không giao diện, hệ Linux. **Chưa thử** Firefox, Safari, Edge, Chrome trên Windows, Android, iOS. Cách trình duyệt cuộn tới ô được chọn và cách tính phần đệm cuộn có thể khác giữa các trình duyệt, nên kết quả của D0-29 và D0-30 có thể nặng hơn hoặc nhẹ hơn ở trình duyệt khác.
- Không có điện thoại hay máy tính bảng thật; các cỡ cửa sổ là giả lập. Chưa thử xoay ngang (cửa sổ thấp hơn 568 px), chưa thử phóng chữ của hệ điều hành, chưa thử bàn phím ảo của điện thoại.
- Số điểm dừng khuất hẳn hay khuất một phần thay đổi theo chiều cao cửa sổ. Các con số nêu là kết quả ở 2 đến 3 chiều cao cho mỗi bề rộng (48 cỡ của lần ba, cộng 58 cỡ sát các mốc đổi bố cục và 9 cỡ đo thêm cho D0-30, gồm 6 cỡ trong khoảng 720 đến 1009 px và 3 cỡ đối chứng ngoài khoảng đó), không phải mọi kích thước. Phép quét từng 1 px so độ dày thanh dính với phần đệm chỉ làm ở chiều cao 800 px.
- "Khuất hẳn" được xác định bằng 15 điểm lấy mẫu trong mỗi ô; một ô còn hở vài px ở mép vẫn có thể bị tính là khuất hẳn. Phép gõ thử chỉ làm với 12 ô viết.
- Phép thử "chặn phông kèm theo" là cách giả lập bề rộng chữ khác đi, không phải tình huống người dùng thường gặp, vì phông nằm sẵn trong thư mục.
- Không có máy in thật; "bản in" là PDF khổ A4 do Chromium xuất, lề 12 mm. Trình duyệt và lề khác có thể cho số trang và chỗ ngắt trang khác.
- Chưa thử với trình đọc màn hình; phần tiếp cận chỉ kiểm cấu trúc trang và bàn phím.
- Tương phản đo theo màu chữ và màu nền gần nhất tính được của từng đoạn chữ; không đo ký hiệu vẽ bằng CSS và các nét của hình SVG.
- Ảnh chụp chỉ xem ở những chỗ vừa sửa và những chỗ có số đo đáng ngờ; các chỗ khác chỉ có số đo.
- "Không giống trang Sơn La" và "ba bố cục khác hẳn nhau" là nhận định bằng mắt theo mô tả trong đặc tả; người kiểm không có ảnh trang Sơn La để so.
- Nhận định ở D0-06 về khả năng liên tưởng tới biểu trưng của tỉnh **chưa được kiểm chứng**: không có mẫu chính thức, không tra cứu bên ngoài.
- `PHUONG-AN.md` được đối chiếu ở các câu mới sửa và các câu mô tả về bố cục, thứ tự khối, điều hướng, bản in, phông và các tỷ lệ tương phản đã nêu; bảng màu không đối chiếu từng ô.
- Không kiểm trang đăng nhập và các màn hình khác vì đợt 0 chưa có. Các hạng mục SQLi, phân quyền, lộ khóa phía máy chủ không áp dụng cho trang tĩnh; phải kiểm khi có mã thật.
- Kết quả chỉ đúng cho bản có mã băm ở cột "Lần bốn" của bảng trong mục 6. Sửa file nào thì phải kiểm lại file đó.
