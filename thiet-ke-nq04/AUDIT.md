# BÁO CÁO KIỂM TOÁN: NQ04, đợt 0 (bản vẽ giao diện tĩnh và file quy ước giao diện)

- **Trạng thái:** `PASSED`
- **Ngày kiểm:** 29/12/2026 (lần kiểm 5, phạm vi hẹp: file quy ước giao diện; bốn lần kiểm trước làm ngày 28/12/2026)
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi kết quả dưới đây do người kiểm tự đo bằng script riêng, không dùng lại số đo hay lời báo cáo của bên dựng trang)
- **Phạm vi:** thư mục `thiet-ke-nq04/` (`index.html`, `PHUONG-AN.md`, và ba thư mục `phuong-an-1/`, `phuong-an-2/`, `phuong-an-3/`, mỗi thư mục có `tong-quan.html`, `bao-cao-quy.html`, `giao-dien.css`, `phong-chu/`) và, từ lần năm, đúng một file `nq04/GIAO-DIEN.md`. **Không** kiểm các file khác trong `nq04/` và phần còn lại của kho mã (hệ thống cũ).
- **Lý do của trạng thái:** không có phát hiện nào ở mức Nghiêm trọng, Cao hay Trung bình, kể cả phát hiện mới. Ở lần năm: mười một file bản vẽ không đổi so với lần bốn; file `nq04/GIAO-DIEN.md` (đổi một lần trong lúc kiểm, phần đổi đã được kiểm) khớp bản mẫu của phương án 1 ở mọi mã màu, tên biến, tỷ lệ tương phản (82 dòng có tỷ lệ, tính lại lệch 0), tên tệp phông và mốc bề rộng; chép đúng nguyên văn câu cảnh báo mục 12 và tên đầy đủ của 10 việc chung; không dòng nào chỉ dẫn làm trái đặc tả; không có nội dung nào không nên công khai.
- **`PASSED` ở đây chỉ có nghĩa là không còn phát hiện từ mức Trung bình trở lên.** Còn **16 phát hiện mức Thấp và 3 mức INFO đang mở**. Trong đó 11 phát hiện Thấp là mới ở lần năm (D0-31 đến D0-41), đều nằm ở `nq04/GIAO-DIEN.md`; vì mọi trang làm sau sẽ theo file này, người kiểm đề nghị sửa cả 11 trước khi dùng file để rà trang của đợt sau. Việc xếp D0-32 và D0-35 ở mức Thấp là nhận định của người kiểm, lý do ghi tại từng phát hiện. Còn 8 câu hỏi chờ người dùng quyết ở mục 7.
- **Điều kiện "Đạt khi" của đợt 0 (đặc tả mục 15):** đã đủ, với một lưu ý; xem "Lần 5, phần 5".

Tóm tắt lần kiểm 5:

| | Số lượng |
|---|---|
| File được kiểm ở lần năm | 1 (`nq04/GIAO-DIEN.md`; 755 dòng lúc bắt đầu, 758 dòng ở bản cuối) |
| File bản vẽ đổi so với lần bốn | 0 trên 11 |
| Tỷ lệ tương phản trong file, tính lại | 82 dòng, lệch 0 |
| Phát hiện mới ở lần năm | 11, đều mức Thấp (D0-31 đến D0-41); kèm 6 ghi chú INFO không đánh mã |
| Tổng số phát hiện qua năm lần kiểm | 41: đã đóng 22, còn mở 19 (16 Thấp, 3 INFO) |

Ghi chú về chữ viết tắt: PA1, PA2, PA3 là ba phương án; TQ là trang Tổng quan; BCQ là trang Báo cáo quý. Số dòng của các file trong `thiet-ke-nq04/` là số dòng tại thời điểm kiểm lần bốn (các file này không đổi ở lần năm); số dòng của `nq04/GIAO-DIEN.md` là của bản cuối được kiểm ở lần năm (bảng mã băm ở mục 6). Cỡ cửa sổ ghi theo dạng rộng × cao, đơn vị px.

Mức độ: Nghiêm trọng, Cao, Trung bình, Thấp, INFO. Chỉ ghi `PASSED` khi không còn phát hiện nào ở ba mức đầu.

Ký hiệu chứng cứ: **[Đo]** là số do script đo hoặc tính; **[Nhìn]** là xem ảnh chụp, ảnh trang in; **[Đọc]** là đọc đối chiếu chữ của file với đặc tả hoặc với bản mẫu; **[Suy luận]** là nhận định chưa có số đo.

Cách đọc báo cáo: phần "Lần kiểm 5" ngay dưới đây là phần mới. Các mục 1, 2, 3 và 5 là nội dung của lần bốn, giữ nguyên vì 11 file bản vẽ không đổi. Các mục 4, 6, 7 và 8 đã cập nhật theo lần năm.

---

## Lần kiểm 5 (29/12/2026): file quy ước giao diện `nq04/GIAO-DIEN.md`

Lần này chỉ kiểm một file mới: `nq04/GIAO-DIEN.md`, do bên dựng viết sau khi phương án 1 "Trống đồng" được chọn. Mọi trang làm sau sẽ theo file này, nên chỗ sai ở đây sẽ lan ra mọi trang.

**File này đổi một lần trong lúc kiểm.** Bản lúc bắt đầu có 755 dòng; bản sau có 758 dòng, chỉ thêm ba dòng 711 đến 713 (mục 20.4 của file), mọi dòng khác giống từng byte. Người kiểm đã đọc hết bản đầu, rồi kiểm ba dòng thêm (D0-41). Mã băm của hai bản ghi tại mục 6.

Trong phần này, "dòng" là số dòng của `nq04/GIAO-DIEN.md` ở bản sau (với các dòng từ 714 trở đi, số dòng ở bản đầu nhỏ hơn 3); "bản mẫu" là ba file của `thiet-ke-nq04/phuong-an-1/` (hai trang HTML và file CSS).

Trong lúc kiểm, thư mục `nq04/` có thêm nhiều file khác (tài liệu kiến trúc, mã nguồn, cấu hình, thư viện). Các file đó **không thuộc lần kiểm này và chưa được kiểm**.

### Lần 5, phần 1: cách kiểm

- So mã băm 11 file của `thiet-ke-nq04/` và thư mục phông với lần bốn; ghi mã băm của `nq04/GIAO-DIEN.md` lúc bắt đầu và lúc kết thúc.
- Đọc hết 755 dòng của bản đầu và ba dòng thêm của bản sau, đối chiếu từng ý với đặc tả (mục 3, 5.3, 6.1, 7, 8, 9, 10.1, 10.3, 11, 12, 14, 15, 16, 17) và với bản mẫu.
- Bằng script: so tên và mã của các biến màu với khai báo trong CSS mẫu; tìm mọi mã màu của file trong CSS mẫu và ngược lại; tính lại toàn bộ tỷ lệ tương phản theo công thức WCAG; so từng ký tự tên đầy đủ của 10 việc chung và câu cảnh báo mục 12 với đặc tả; kiểm tên tệp phông, tệp giấy phép, đường dẫn file mẫu, tham chiếu chéo giữa các mục; đếm các nhãn trạng thái có trên hai trang mẫu.
- Đọc bảng ký tự của 6 tệp phông để kiểm những ký hiệu file nói là có và không có.
- Đo trên trình duyệt hai trang mẫu của phương án 1: viền tiêu điểm thật của từng loại ô, viền ô lỗi và ô cảnh báo, số cột của các lưới, khoảng cách, chiều cao dải dính đáy, đệm cuộn, đệm đáy trang ở 12 bề rộng (320 đến 1440 px). Dùng lại bản in PDF của lần bốn (hai trang mẫu không đổi).
- Quét an toàn khi công khai: đường dẫn nội bộ, địa chỉ mạng, chuỗi kiểu tên đăng nhập, từ ngữ nội bộ, khóa bí mật; đối chiếu với 199 tên đơn vị và 199 tên đăng nhập thật.

### Lần 5, phần 2: kết quả theo sáu việc cần kiểm

| Việc | Kết quả | Số đo và ghi chú |
|---|---|---|
| 1. Mã băm | Đạt | 11 file của `thiet-ke-nq04/` (7 HTML, 3 CSS, `PHUONG-AN.md`) giống từng byte với lần bốn; thư mục phông không đổi. `nq04/GIAO-DIEN.md` đổi một lần trong lúc kiểm (thêm ba dòng 711 đến 713, không sửa dòng nào khác); phần thêm đã được kiểm (D0-41). |
| 2. Đúng với bản mẫu | Đạt, có 6 chỗ lệch nhỏ (D0-38) | [Đo] 20 trên 20 biến màu đúng tên và đúng mã. 25 mã màu và 2 màu dạng `rgba` của file đều có trong CSS mẫu; CSS mẫu không có mã màu nào mà file bỏ sót. **Tỷ lệ tương phản: 82 dòng có ghi tỷ lệ, tính lại lệch 0** (42 dòng có đủ hai mã màu; 32 dòng là nhãn nền màu với chữ `#231710`; 8 dòng ghi theo tên biến). 6 tệp phông và 2 tệp giấy phép đúng tên. 14 dòng của bảng cỡ chữ đều có trong CSS mẫu. Mốc bề rộng 1100, 1023 và 1024, 721 đến 1023, 720 px khớp. Đệm cuộn 104 và 132 px, đệm đáy 110 và 140 px, dải dính đáy cao 85,4 và 115,5 px: khớp số đo. Hình trống đồng (ba vòng 40, 80, 112; mười hai tia từ 96 đến 112; sao tám cánh bán kính 14) và hai loại vòng (bán kính 60 nét 16; bán kính 40 nét 12; `pathLength="20"`) khớp SVG của trang mẫu. Ký hiệu: `›`, `·`, `–`, `×`, `!` có trong bộ phông kèm theo; dấu kiểm (U+2713), tam giác (U+25B2), chấm tròn (U+25CF), mũi tên phải (U+2192) và tam giác nhỏ (U+25BE) không có: đúng như file ghi. |
| 3. Đúng với đặc tả | Đạt: không dòng nào chỉ dẫn làm trái đặc tả. Có phát hiện Thấp: D0-31 đến D0-36 | Xem bảng chi tiết ngay dưới. |
| 4. Nhất quán trong file | Có phát hiện Thấp: D0-33, D0-37, D0-38, D0-40, D0-41 | Tham chiếu chéo: 16 mục được dẫn đều tồn tại. Ba chỗ tự mâu thuẫn (D0-37). Một số dòng chưa có trong bản mẫu nhưng không đánh dấu đề xuất (D0-33, D0-36). Sáu chỗ tả bản mẫu không đúng (D0-38). Các điểm còn tồn của phương án 1 ở lần bốn: D0-06, D0-07, phần còn lại của D0-14 và D0-15, D0-19, hai ghi chú về đệm cuộn dưới 360 px và khung "Xuất báo cáo" ở 746 đến 1023 px đều đã được ghi ở mục 17 hoặc 18 của file, hoặc thành quy ước (dòng 175, 293); còn sót D0-21 và một ghi chú về bản in (D0-40). |
| 5. An toàn khi công khai | Đạt | [Đo] 0 đường dẫn nội bộ, 0 địa chỉ mạng, 0 chuỗi kiểu tên đăng nhập, 0 từ ngữ nội bộ, 0 khóa bí mật. So với danh sách thật: không có tên đăng nhập thật; chuỗi trùng chỉ gồm tên cơ quan chủ quản (được phép) và vài từ thông thường trùng ngẫu nhiên. Không có tên hay mã việc riêng nào của đặc tả; không câu dài nào của mục 3, 9, 12, 13, 17 bị chép nguyên văn, trừ câu cảnh báo bắt buộc của mục 12. Tên đơn vị trong file chỉ là tên mẫu. Một ghi chú INFO ở phần 4. |
| 6. Bảng rà cuối đợt (mục 19 của file) | Có phát hiện Thấp: D0-39 | 20 câu, câu nào cũng kiểm được bằng đo hoặc đọc. Chưa có câu cho 5 trên 10 ý của mục 10.3, cho nửa sau của một ý nữa và cho mục 16; 4 câu cần viết lại cho rõ. |

Chi tiết việc 3 (đúng với đặc tả):

| Nội dung | Kết quả | Ghi chú |
|---|---|---|
| Mục 2 của file so với mục 10.3 và mục 16 | Đạt | Đủ 10 ý của mục 10.3 (dòng 22 đến 33) và 8 ý của mục 16 (dòng 35), đúng nghĩa. Một ý viết thiếu nửa câu: xem D0-40. |
| Nhãn trạng thái (mục 11 của file) | Đạt, có ghi chú | Đủ và đúng chữ: 5 trạng thái của báo cáo quý và số liệu nền (dòng 477 đến 481); 5 trạng thái của nhiệm vụ có thời hạn, kèm "Quá hạn", "Thiếu bản kế hoạch", hoàn thành đúng hạn và chậm (dòng 491 đến 499); 2 nhãn của nhiệm vụ mỗi quý (dòng 519, 520); 3 mức của danh mục dự án, nhà đất và dấu hiệu quá hạn xử lý (dòng 528 đến 531); 5 nhóm đếm của mục 5.3 (dòng 507 đến 511). **Hai bộ nhãn (trạng thái ở mục 8, nhóm đếm ở mục 5.3) được tách thành hai bảng, không trộn, không tự quy đổi** (dòng 503, 513, 630). Không thêm, bớt, đổi tên nhiệm vụ, số liệu, trường nhập, quyền. Ghi chú: D0-31 (một trạng thái có ba cách gọi), D0-33 (thiếu vài nhãn, đánh dấu chưa đủ). |
| Câu cảnh báo mục 12 và tên 10 việc chung | Đạt | [Đo] Câu cảnh báo đúng từng ký tự ở cả 2 lần xuất hiện (dòng 337, 717); đủ 3 vị trí của mục 12 (dòng 337, 628). 10 trên 10 tên đầy đủ đúng từng ký tự với mục 6.1 (dòng 606 đến 615); 10 tên rút gọn khớp trang mẫu. |
| Số 0 và "chưa có số liệu"; "Không phát sinh" | Đạt | Dòng 174, 407, 541 đến 549: số 0 hiện là 0, ô trống hiện dấu "–" kèm chữ. Dòng 417: mẫu số bằng 0 thì hiện "Không phát sinh", đúng mục 5.3. |
| Bảng từng đơn vị và biểu đồ (mục 11 đặc tả) | Đạt, có ghi chú | Dòng 404 đến 408: sắp theo loại rồi theo tên, không có nút sắp cao xuống thấp, bộ lọc và ô tìm đúng, dòng cộng chỉ tính báo cáo đã xác nhận. Dòng 444 đến 465: biểu đồ cột theo quý, mọi số bấm được, không bản đồ. Ghi chú: D0-34, D0-35. |
| Dải "Số liệu minh họa" (mục 14 đặc tả) | Đạt, có ghi chú | Dòng 226: hiện ở mọi trang khi còn dữ liệu mẫu, kể cả trang Đăng nhập. Ghi chú: D0-37 (vị trí ở trang Đăng nhập ghi hai kiểu). |
| Đăng nhập và mật khẩu (mục 3.2, 3.3 đặc tả) | Đạt | Dòng 682: đúng hai ô. Dòng 684: sai 5 lần tạm khóa 15 phút, thông báo không nói ô nào sai. Dòng 691, 693: bắt buộc đổi ở lần đăng nhập đầu, tối thiểu 10 ký tự. Dòng 720: danh sách giao tài khoản chỉ tải một lần. Dòng 749: tự hết phiên sau 30 phút, có lưu nháp. |
| Mục 20 của file (các trang chưa có trong bản mẫu) | Đạt, có ghi chú | Cả mục được đánh dấu là đề xuất; không cặp màu mới; không chỗ nào trái đặc tả. Ghi chú: D0-36 (ba quy tắc tự thêm, hai trong số đó ở mục 20), D0-41 (ba dòng thêm ở mục 20.4). |

### Lần 5, phần 3: phát hiện mới

Không có phát hiện mới nào ở mức Nghiêm trọng, Cao hay Trung bình. Cách xếp mức ở lần này: Trung bình trở lên nếu làm đúng theo file sẽ ra trang thật trái đặc tả, hoặc giá trị ghi sai làm trang thật không đạt tương phản, cỡ chữ, chiều cao ô; còn lại là Thấp hoặc INFO. Có 11 phát hiện mức Thấp.

**D0-31. Một trạng thái của báo cáo có ba cách gọi; chỗ ghi "đúng nhãn đặc tả" không đúng.**
- Dòng: 478 (bảng 11.1 ghi nhãn "Đã gửi"); 483 (ghi chú: trên trang dùng "Đã gửi, chờ xác nhận"); 390 ("Tiêu đề cột đúng nhãn đặc tả", trong đó có "Đã gửi, chờ xác nhận" và "Chưa nộp"); 405 (ví dụ tình trạng báo cáo ghi "Chờ xác nhận").
- Chứng cứ [Đọc]: đặc tả mục 8 gọi trạng thái này là "Đã gửi". "Chờ xác nhận" ở mục 8 là trạng thái của nhiệm vụ có thời hạn. "Chưa nộp" không phải trạng thái ở mục 8; đó là nhóm lọc ở mục 11 của đặc tả.
- Vì sao Thấp: file không thêm hay bỏ trạng thái nào; cách gọi "Đã gửi, chờ xác nhận" đang chờ người dùng quyết (mục 7, câu 4); chính mục 11 của đặc tả cũng viết "báo cáo chờ xác nhận"; cùng loại với D0-12 của lần một.
- Cách sửa: thêm vào bảng 11.1 một cột "nhãn hiện trên trang" và dùng một cách gọi duy nhất ở dòng 390, 405, 483; sửa câu ở dòng 390 thành "theo bảng 11.1"; ghi rõ "Chưa nộp" là nhóm đếm, không phải trạng thái của báo cáo.

**D0-32. Thiếu quy tắc của đặc tả mục 8: màn hình tổng hợp luôn ghi rõ đang tính trên bao nhiêu đơn vị đã xác nhận.**
- Dòng: 156 chỉ ghi cỡ chữ của câu này, gọi là "Câu bắt buộc (mục 8 của đặc tả)". Mục 6 (khung trang, dòng 213 đến 228), mục 9, mục 10 và bảng rà (dòng 652 đến 671) không có quy tắc nào nói trang nào phải có câu đó và câu viết thế nào.
- Chứng cứ [Đo]: trang Tổng quan mẫu có câu "Số liệu tổng hợp đang tính trên 11/20 đơn vị đã xác nhận."; trong file, cụm "Số liệu tổng hợp" chỉ xuất hiện một lần, ở dòng 156.
- Vì sao Thấp: file bỏ sót chứ không chỉ dẫn sai; dòng 156 vẫn gọi đây là câu bắt buộc và dẫn về mục 8; đặc tả vẫn là gốc. Nhưng dòng 5 nói file "tự đủ để người viết trang khác làm theo", nên người làm trang Số liệu và biểu đồ, Bảng từng đơn vị dễ bỏ câu này.
- Cách sửa: thêm quy tắc và mẫu câu vào mục 6 hoặc mục 10.5 của file, nêu rõ những trang phải có; thêm một câu vào bảng rà.

**D0-33. Bảng nhãn trạng thái (mục 11 của file): thiếu nhãn có trong đặc tả; dòng chưa có trong bản mẫu không được đánh dấu.**
- Thiếu [Đọc]: ba mức tình trạng kế hoạch của CHUNG-01 ở đặc tả mục 6.1 (đã có bản kế hoạch; đã nêu số, ngày nhưng chưa gửi bản; chưa có thông tin) và dấu "Gửi theo đường văn bản mật" (đặc tả mục 8, 12). Dòng 469 lại nói bảng này là "một chỗ duy nhất cho mọi nhãn trạng thái".
- Không đánh dấu "(đề xuất, bản mẫu chưa có)" dù bản mẫu không có [Đo trên hai trang mẫu]: dòng 491 "Chưa làm", 492 "Đang làm", 493 "Chờ xác nhận" kèm viền nét đứt, 542 "Cao bất thường"; dòng 645 cũng không kê bốn nhãn này. Cột "Cách hiện" ghi "Nhãn đặc" cho mọi trạng thái, nhưng bản mẫu chỉ có nhãn đặc cho "Lỗi", "Cảnh báo", "Đạt"; các trạng thái khác trên trang mẫu hiện bằng ô màu kèm chữ, và một khung viền ghi "Trạng thái: NHÁP". Cột "Ký hiệu" (×, !) cũng chưa có trong bản mẫu; chính dòng 353 nói đó là đề xuất.
- Vì sao Thấp: không nhãn nào sai chữ; mọi nhãn đều có chữ đi kèm màu; tỷ lệ tương phản đúng.
- Cách sửa: bổ sung các nhãn còn thiếu; đánh dấu đề xuất cho các dòng và cột chưa có trong bản mẫu; sửa dòng 645 cho khớp.

**D0-34. Bảng từng đơn vị (mục 9.3 của file, là đề xuất): thiếu hai điều kiện của đặc tả; một câu trái với quy ước viết số; hai mức đậm nhạt khó phân biệt.**
- Dòng 410, 411 [Đọc]: không nêu hai điều kiện của đặc tả mục 11: so với đơn vị cùng loại ở cùng số liệu; khi so thì bỏ qua các ô cao bất thường.
- Dòng 412: viết "Số có khoảng trắng hàng nghìn", trái với mục 4.3 của chính file (dòng 172: dấu chấm ngăn nghìn) và với đặc tả.
- Dòng 410 [Đo, tính lại]: nền ô thấp (`--khoi`) và nền ô cao (`#4A2E1C`) chỉ lệch nhau 1,22:1; khó đạt ý "nhìn vào thấy ngay số lớn, số nhỏ" của đặc tả; file chưa nói có mấy mức.
- Vì sao Thấp: mục này là đề xuất, chưa dựng, và đặc tả để bên dựng chọn cách thể hiện; quy ước viết số ở mục 4.3 và câu 10 của bảng rà vẫn đúng.
- Cách sửa: thêm hai điều kiện so sánh; sửa dòng 412 thành "số có dấu chấm ngăn nghìn"; chọn cách làm nổi rõ hơn (thêm mức, hoặc thêm một dấu hiệu ngoài màu nền) và dựng thử trước khi chốt.

**D0-35. Số bấm được đặt trong ô có nền màu: mũi tên và gạch chân không đủ tương phản.**
- Dòng: 297 đến 300 (mọi con số trên trang tổng hợp bấm được, cùng một kiểu: gạch chân và mũi tên "›" màu `--nhan`; nền khi rê chuột `#4A3327`); 409, 410 (ô nền `--canh`, ô nền `#4A2E1C`).
- Chứng cứ [Đo, tính lại]: `--nhan` trên `--canh` là 1,67:1 (mũi tên và gạch chân gần như không thấy trong ô cao bất thường); `--nhan` trên `#4A2E1C` là 4,41:1, chính là cặp mà dòng 118 của file cấm dùng cho chữ; `--nhan` trên nền rê chuột `#4A3327` là 4,18:1 (trường hợp cuối có sẵn ở bản mẫu; các lần trước không đo ký hiệu vẽ bằng CSS, xem mục 8).
- Vì sao Thấp: con số, là phần mang thông tin, vẫn đạt theo dòng 409, 410 (10,41:1 và 10,30:1); phần thiếu tương phản là dấu hiệu "bấm được" (mũi tên, nét gạch chân); mục 9.3 là đề xuất chưa dựng; quy tắc chung ở dòng 121 (không đặt chữ màu trên nền màu) và câu 5 của bảng rà sẽ bắt được nếu người làm áp dụng cho cả mũi tên. Đây là nhận định của người kiểm: nếu coi mũi tên là chữ thường thì chỗ 1,67:1 phải xếp Trung bình.
- Cách sửa: ghi rõ trong ô có nền màu thì số, gạch chân và mũi tên dùng chung màu chữ của ô; khi rê chuột đổi mũi tên sang `--chu`.

**D0-36. Quy tắc tự thêm, đặc tả không có.**
- Dòng 552: thứ tự ưu tiên "lỗi chặn gửi, cảnh báo, quá hạn, chưa nộp", chỉ hiện nhãn cao nhất. Không đánh dấu đề xuất; gộp chung dấu hiệu của ba loại khác nhau (kiểm tra số liệu, thời hạn nhiệm vụ, tình trạng nộp báo cáo); không nói "Thiếu bản kế hoạch" xếp ở đâu. Nếu làm theo, một danh sách có thể không hiện "chưa nộp" khi đơn vị đó có việc quá hạn.
- Dòng 719: khóa nút tạo tài khoản khi còn dòng lỗi (có đánh dấu đề xuất). Đặc tả mục 3.3 chỉ nói hiện bảng xem trước và báo dòng lỗi.
- Dòng 729: "cụm từ do quản trị đặt". Đặc tả mục 14 chỉ nói "gõ lại một cụm từ".
- Vì sao Thấp [Đọc]: chưa thấy chỗ nào trái đặc tả. Nhưng đây là quy tắc nghiệp vụ chứ không phải quy ước trình bày, và đặc tả yêu cầu chỗ thiếu thì hỏi, không tự đoán.
- Cách sửa: chuyển ba điểm này sang mục 17 của file (chờ quyết) hoặc bỏ; riêng dòng 552, ghi rõ danh sách của Ban không ẩn dấu hiệu cảnh báo và tình trạng nộp báo cáo.

**D0-37. File tự mâu thuẫn ở ba chỗ.**
- Vị trí dải "Số liệu minh họa" ở trang Đăng nhập: dòng 686 đặt "ngay dưới khối đăng nhập"; dòng 226 và câu 1 của bảng rà (dòng 652) đặt "ngay dưới tiêu đề", kể cả trang Đăng nhập.
- Menu "Mục" ở trang thật: dòng 260 và 581 quy định nút thật có `aria-expanded`, Enter và phím cách mở, Esc đóng; dòng 585 và 641 lại bảo dùng `details` và `summary`; câu 19 của bảng rà (dòng 670) chỉ hỏi phím cách.
- Tham chiếu: dòng 483 và 577 dẫn "câu hỏi mở số 4", "số 7" của mục 17, nhưng bảng ở mục 17 (dòng 623 đến 632) không đánh số, và dòng thứ 4, thứ 7 của bảng là nội dung khác (hai nội dung được dẫn nằm ở dòng thứ 3 và thứ 5). Dòng 33 ghi "(mục 14)" mà không nói là của đặc tả, trong khi mục 14 của file là "Bàn phím và trợ năng". Dòng 289 ghi lý do khóa nút "bên dưới nút", dòng 292 ghi "ngay trong nút" (bản mẫu: trong nút).
- Vì sao Thấp: cách nào trong mỗi cặp cũng không trái đặc tả; nhưng hai người làm hai trang có thể chọn hai cách.
- Cách sửa: mỗi chỗ chọn một cách và sửa các dòng còn lại; đánh số các dòng của mục 17.

**D0-38. Sáu chỗ file tả bản mẫu không đúng với bản mẫu.**
- Viền tiêu điểm của ô nhập: file ghi màu `--nhan` (dòng 130, 313, 582). [Đo ở 1440 px] cả 16 ô chữ và 10 ô viết đều hiện viền 3 px màu `--chu`, lệch 2 px, kể cả khi bấm chuột; quy tắc ở dòng 1113 đến 1118 của CSS mẫu đè lên quy tắc ở dòng 687 đến 694.
- Khoảng giữa các ô số (`.luoi-so`): file ghi 16 px, điện thoại 12 px (dòng 189). [Đo] 14 px ở mọi bề rộng.
- Dòng 559: "dưới 400px thì 1 cột". [Đo ở 720, 400, 399, 390, 360, 320 px] không lưới nào đổi số cột ở mốc 400 px: lưới số của khối dự án, nhà đất giữ 2 cột tới 320 px; các lưới ô số của trang Báo cáo quý đã về 1 cột từ 720 px. CSS mẫu ở mốc 400 px chỉ bỏ bề rộng tối thiểu của nút.
- Bản in: dòng 570 ghi ẩn ô huy hiệu. [Đo trên bản in PDF] trang Tổng quan mẫu có in ô "Chỗ đặt huy hiệu (chờ Ban cung cấp)" (CSS mẫu dòng 1195).
- Thứ tự khung trang: mục 6 (dòng 217, 218) xếp "đường phụ" trước "thanh trên cùng"; ở bản mẫu đường phụ nằm ngay dưới thanh. Dòng 12 ghi trang Tổng quan mẫu có "dải dính": trang này không có dải dính nào.
- Viền tiêu điểm của hộp chọn "Chưa có số liệu": dòng 314 ghi vẽ trên nhãn chứa nó. [Đo] viền vẽ trên chính ô 24 px (CSS mẫu dòng 1112).
- Vì sao Thấp: ở cả sáu chỗ, giá trị trong file và giá trị trong bản mẫu đều đạt yêu cầu (viền tiêu điểm đều rõ, không cỡ chữ hay chiều cao ô nào bị ảnh hưởng). Nhưng câu tự kiểm ở dòng 757 (mọi giá trị px ghi là "đang dùng" đều có trong CSS mẫu) vì vậy không đúng hẳn.
- Cách sửa: sửa file theo bản mẫu, hoặc ghi rõ là đổi so với bản mẫu và đánh dấu đề xuất.

**D0-39. Bảng rà cuối đợt (mục 19 của file) thiếu ý bắt buộc; bốn câu chưa rõ.**
- Dòng 652 đến 671. [Đọc] Chưa có câu nào cho 5 trên 10 ý của mục 10.3 và cho nửa sau của một ý nữa: tên nhiệm vụ, số liệu, nhãn trạng thái, trường nhập đúng đặc tả và đúng bảng mục 11 của file; trang Đăng nhập đúng hai ô; không có trang xem công khai (chưa đăng nhập thì không trang nào mở được); chữ có dấu hiện bằng phông kèm theo và không dùng ký hiệu ngoài phông; không giống trang Sơn La; không có cờ, huy hiệu tự vẽ. Cũng chưa có câu cho mục 16 (không bản đồ, không cụm địa bàn), cho câu bắt buộc của mục 8 (D0-32) và cho "Không phát sinh" khi mẫu số bằng 0.
- Câu chưa rõ: câu 4 chỉ hỏi 390 và 1440 px, trong khi dòng 563 cam kết từ 320 px; câu 16 đòi "ký hiệu" cho cả ba mức, nhưng bảng ở dòng 350 ghi "Đạt" không có ký hiệu; câu 18 hỏi "không bị dải dính che" mà chưa nói che hẳn hay che một phần (bản mẫu còn ô viết bị che một phần); câu 19 chỉ hỏi phím cách (xem D0-37).
- Vì sao Thấp: các ý này vẫn có ở mục 2 của file; bảng rà thiếu thì dễ sót khi rà, chứ không làm trang sai.
- Cách sửa: thêm các câu còn thiếu; viết lại bốn câu trên để trả lời được bằng "có" hoặc "không" sau khi đo.

**D0-40. Điểm còn tồn của phương án 1 chưa chuyển đủ, hoặc ghi nhẹ hơn số đo.**
- D0-21 chưa được ghi: bảng 4.2 (dòng 164 và hai dòng kế tiếp) vẫn ghi chữ đậm 700 cho phông không chân, trong khi bảng 4.1 (dòng 139, 140) chỉ có tệp 400 và 600; câu bắt buộc ghi đậm 600 cho phông có chân (dòng 156) trong khi chỉ có tệp 700 (dòng 138). Trình duyệt sẽ lấy tệp gần nhất, nên chữ hiện ra không đúng độ đậm ghi trong bảng.
- Dòng 584 và 640 chỉ nêu một ô "Đề xuất, kiến nghị" trên điện thoại bị dải dính che một phần. Số đo lần bốn: 8 ô viết khác nhau, ở 6 trên 11 cỡ cửa sổ đã đo, kể cả cỡ máy tính (mục 2.2).
- Dòng 31 (mục 2, điểm 10): giữ ý "không tự vẽ" nhưng bỏ nửa câu "chỉ dùng cờ, huy hiệu theo mẫu Ban cung cấp" của đặc tả.
- Ghi chú bản in của lần bốn (số "11/20" in đè lên vành màu của vòng lớn) chưa có ở mục 18 của file.
- Vì sao Thấp: không điểm nào làm trang trái đặc tả.
- Cách sửa: ghi thêm bốn điểm này vào mục 2, 4.1, 14 và 18 của file.

**D0-41. Ba dòng thêm vào trong lúc kiểm (mục 20.4 của file): một quy ước tự mâu thuẫn, một câu dễ hiểu sai.**
- Dòng 711 (bộ lọc trên đầu bảng dài, có đánh dấu đề xuất): "từ 1024px một hàng, ô đầu rộng gấp đôi, các ô còn lại đều nhau, tối thiểu 200px mỗi ô". Ba điều kiện này không cùng đúng được khi có từ 4 ô. [Đo trên trang mẫu] vùng nội dung rộng 962,6 px ở 1024 px và nhiều nhất 1176 px (từ 1280 px). Một hàng 4 ô cần ít nhất 1000 px cộng ba khoảng cách, nên không vừa ở 1024 px; một hàng 5 ô cần ít nhất 1200 px cộng bốn khoảng cách, nên không vừa ở bề rộng nào. Bảng từng đơn vị có 4 bộ lọc và 1 ô tìm (dòng 406). Nếu dựng đúng từng chữ thì tràn ngang, hoặc ô hẹp hơn 200 px.
- Dòng 712 (cột "Thao tác"): "Trên điện thoại mỗi nút vẫn cao 44px" dễ bị hiểu là ở màn hình rộng nút trong bảng được thấp hơn 44 px, trái mục 10.3 của đặc tả và bảng nút ở mục 8.1 của file.
- Dòng 713 (ô chọn bị khóa kèm lý do bằng chữ): không có gì trái.
- Ba dòng đều có đánh dấu đề xuất; không có màu hay tỷ lệ mới; không có nội dung không nên công khai (có nêu tên một thành phần và một lớp CSS của mã nguồn, vô hại).
- Vì sao Thấp: là đề xuất, chưa đo được trên trang nào; câu 3 và câu 4 của bảng rà sẽ bắt được khi rà trang.
- Cách sửa: dòng 711 ghi rõ khi không đủ chỗ thì các ô tự xuống hàng (không ép một hàng), hoặc giảm bề rộng tối thiểu; dòng 712 viết "ở mọi bề rộng, mỗi nút cao từ 44px".

### Lần 5, phần 4: ghi chú mức INFO (không đánh mã)

- **Thông báo tạm khóa ở trang Đăng nhập (dòng 684).** Nếu chỉ tài khoản có thật mới bị khóa, câu "Tài khoản tạm khóa 15 phút" cho người ngoài biết tên đăng nhập đó có tồn tại. Khi viết mã thật: đếm số lần sai theo tên đã gõ, kể cả tên không tồn tại, và trả cùng một câu. [Suy luận]
- **Mục "Chờ xác nhận" trong menu (dòng 251, 254).** File liệt kê sáu mục cho "Ban xem" mà không nói riêng quyền Lãnh đạo. Bảng mục 10.1 của đặc tả ghi người dùng màn hình này là Thẩm định; mục 3.1 ghi Lãnh đạo không được xác nhận. Nên ghi rõ Lãnh đạo có thấy mục này không, và nếu thấy thì không có nút xác nhận, trả lại.
- **Khác bản mẫu nhưng vô hại:** lời của dải "Số liệu minh họa" (dòng 226) là câu mới, bản mẫu ghi câu khác; nút tệp ở bản mẫu ghi "Thay tệp PDF", file ghi "Chọn tệp PDF" (dòng 339); bảng "màu ngoài biến" của mục 3.1 chưa kê `#2E1F16` và hai màu `rgba` mà file dùng ở dòng 287, 307, 726; chiều cao dòng của nhãn ô nhập trên trang mẫu là 1,5 chứ không phải 1,35 (dòng 161).
- **Còn thiếu quy ước:** cách đặt thẻ tiêu đề trang (`<title>`); chỗ sửa ngưỡng cảnh báo trong các mục con của trang Quản trị (dòng 699; dòng 631 đã ghi là chưa vẽ).
- **"Chưa nộp" (dòng 540)** là nhóm đếm trên trang tổng hợp, không phải trạng thái lưu của báo cáo; nên ghi rõ để người viết mã không tạo thêm trạng thái.
- **Dòng 398, 399** nêu con số nhóm việc riêng của bản thật, như lời dặn cho người dựng, và chính dòng 399 dặn không ghi con số này lên trang. Không trái yêu cầu nào; nếu không muốn con số này nằm trong kho công khai thì thay bằng "nhiều nhóm".

### Lần 5, phần 5: điều kiện "Đạt khi" của đợt 0 (đặc tả mục 15)

Đặc tả ghi đợt 0 đạt khi: người dùng đã chọn một phương án; có file `GIAO-DIEN.md`.

| Điều kiện | Kết quả | Ghi chú |
|---|---|---|
| Người dùng đã chọn một phương án | Đủ, theo lời người điều phối chuyển lại | Người điều phối báo người dùng đã chọn phương án 1 "Trống đồng". Người kiểm không thấy được trao đổi với người dùng nên không tự kiểm chứng được điều này; ghi nhận theo lời chuyển lại. |
| Có file `GIAO-DIEN.md` | Đủ | File có tại `nq04/GIAO-DIEN.md`, 758 dòng, ghi đúng phương án 1, và có đủ bảy nội dung mà mục 10.4 bước 3 của đặc tả nêu: màu (mục 3 của file), phông (mục 4), khoảng cách (mục 5), nút (mục 8), bảng (mục 9), biểu đồ (mục 10), màu trạng thái (mục 11). |

Kết luận: **hai điều kiện "Đạt khi" của đợt 0 đã đủ**, với lưu ý ở dòng đầu của bảng. File `GIAO-DIEN.md` không có phát hiện từ mức Trung bình trở lên, nhưng còn 11 phát hiện mức Thấp. Vì mọi trang sau sẽ theo file này, người kiểm đề nghị sửa D0-31 đến D0-41 trước khi dùng file để rà trang của đợt sau (trước hết là D0-31, D0-32, D0-34, D0-35, D0-36, D0-37); sửa xong thì kiểm lại file. File này đang được sửa tiếp trong lúc các trang khác được dựng; mỗi lần file đổi thì phần đổi phải được kiểm lại. Việc chọn phương án không trả lời các câu hỏi ở mục 7; riêng câu 5 và các điểm chỉ có ở phương án 2, phương án 3 (D0-30, một phần D0-20) không còn ảnh hưởng tới các trang làm sau.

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

## 4. Tình trạng toàn bộ phát hiện sau lần năm

Mười một file bản vẽ không đổi ở lần năm, nên tình trạng của D0-01 đến D0-30 giữ như sau lần bốn; chỗ nào đã được đưa vào `nq04/GIAO-DIEN.md` (gọi tắt là file quy ước) thì có ghi thêm. D0-31 đến D0-41 là phát hiện của lần năm, đều ở file quy ước; số dòng ghi trong các dòng đó là số dòng của file quy ước (bản cuối).

| Mã | Mức | Nội dung (rút gọn) | Tình trạng sau lần năm |
|---|---|---|---|
| D0-01 | Trung bình | PA2 BCQ trên điện thoại: nút "Tiếp theo" chữ trắng trên nền gần trắng, nút "Quay lại" bị đè | Đã sửa (lần hai): hai nút nằm trong một dải dính đáy, không đè nhau, mỗi nút cao 44 px; "Tiếp theo" 10,20:1, "Quay lại" 9,96:1. Phần sót là D0-23, sửa ở lần ba |
| D0-02 | Trung bình | PA3 BCQ dưới 1200 px: dải dính đáy che khung "Kiểm tra trước khi gửi" | Đã sửa (lần hai): cuộn hết trang, 0 đoạn chữ bị che ở 9 bề rộng; lần ba và lần bốn đo lại vẫn 0 |
| D0-03 | Trung bình | PA2 TQ: sơ đồ quy trình trái mục 8 của đặc tả | Đã sửa (lần hai): sơ đồ còn 4 ô, nhánh "Trả lại, chờ đơn vị sửa" quay về "Đã gửi, chờ xác nhận". Trang này không đổi từ lần hai |
| D0-04 | Trung bình | PA1, PA2 BCQ: 7 việc thường xuyên chỉ có tên rút gọn | Đã sửa (lần hai): 7 việc ở cả ba phương án có dòng tên đầy đủ cỡ 16 px, đúng từng ký tự với mục 6.1; lần bốn đo lại vẫn đúng |
| D0-05 | Trung bình | PA1: dòng "Số liệu minh họa" chỉ ở cuối trang | Đã sửa (lần hai): dải "Số liệu minh họa" nằm ở đầu trang. Phần phát sinh là D0-22, sửa ở lần ba |
| D0-06 | Thấp | PA1: hoa văn trống đồng 44 × 44 px ở vị trí biểu trưng, cạnh tên hệ thống | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 2). Đã ghi ở mục 17 của file quy ước (dòng 625) |
| D0-07 | Thấp | Ba trang TQ: con số bấm được có vùng bấm thấp hơn 44 px | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 3). [Đo ở 1440 px] PA1 108, PA2 100, PA3 131 chỗ bấm thấp hơn 44 px, đều là liên kết số; ô nhập và nút: 0. Đã ghi ở mục 17 và 18 của file quy ước (dòng 626, 636) |
| D0-08 | Thấp | PA2 TQ tràn ngang ở hai khoảng bề rộng | Đã sửa (lần hai): 0 bề rộng tràn từ 320 đến 1920 px; lần bốn đo lại vẫn 0 |
| D0-09 | Thấp | Bản in: thẻ mã, thẻ trạng thái chữ quá nhạt | Đã sửa (lần hai): giả lập in, 0 đoạn chữ dưới 4,5:1; lần bốn đo lại vẫn 0 |
| D0-10 | Thấp | Bản in: thiếu khung kiểm tra, thừa ô lý do trống, PA2 TQ rộng quá khổ, thiếu tên đầy đủ | Đã sửa (lần hai). Phần phát sinh là D0-25, sửa ở lần ba |
| D0-11 | Thấp | Còn một số con số trên TQ chưa bấm được | Đã sửa (lần hai): mọi số nêu ở lần một nay là liên kết, kể cả "11/20" trong câu bắt buộc. Phần phát sinh là D0-27, sửa ở lần ba |
| D0-12 | Thấp | Nhãn "Chờ xác nhận" và "Đã gửi, chờ xác nhận" dùng lẫn | Đã sửa (lần hai): bảng và chú giải dùng "Đã gửi, chờ xác nhận"; mục menu của Ban giữ "Chờ xác nhận" theo đặc tả |
| D0-13 | Thấp | PA1: không mở được "Mục" và "Xuất báo cáo" bằng bàn phím | Đã sửa (lần hai). Phần phát sinh là D0-26, sửa ở lần ba |
| D0-14 | Thấp | Các thiếu sót tiếp cận khác | **Còn mở một phần.** Chưa có: tên cho liên kết chỉ có một con số (PA1 108 trên 130, PA2 104 trên 118, PA3 202 trên 233 liên kết); liên kết "bỏ qua, tới nội dung chính" (0 trên 7 trang); vùng thông báo tự đọc (0). Bên dựng đề nghị để sang lúc viết mã thật; file quy ước đã ghi ba việc này là việc phải làm ở trang thật (dòng 637 đến 639) |
| D0-15 | Thấp | Ký hiệu không có trong phông kèm theo | **Còn mở một phần.** Mũi tên và dấu mở, đóng (←, →, ↑, ↓, ▾, ▴) còn lấy từ phông của máy. Bên dựng đề nghị để sang lúc viết mã thật; file quy ước đã quy định trang thật chỉ dùng ký tự có trong bộ phông kèm theo (dòng 175, 293) |
| D0-16 | Thấp | `PHUONG-AN.md` lệch so với trang | Đã sửa (lần bốn): chỗ lệch cuối cùng ở PA1 mục 6 đã khớp với trang (mục 5, phần D) |
| D0-17 | Thấp | Tên đăng nhập mẫu trên trang | Đã sửa (lần hai): tên mẫu cũ không còn ở file nào; tên mẫu mới không trùng tên đăng nhập thật nào |
| D0-18 | INFO | PA1 BCQ: ô viết không có `maxlength` | Đã sửa (lần hai): 9 trên 9 ô viết của PA1 có `maxlength="1000"` |
| D0-19 | INFO | Ô "Lý do chưa có số liệu" không có câu cảnh báo mục 12 | **Còn mở.** Cố ý để lại, chờ người dùng quyết (mục 7, câu 6). [Đo] PA1 12 ô, PA2 12 ô, PA3 1 ô. Đã ghi ở mục 17 của file quy ước (dòng 628) |
| D0-20 | INFO | Khác biệt nhỏ giữa ba phương án | **Còn mở một phần.** PA3 chỉ vẽ ô lý do cho S12; dấu ngăn trong thẻ tiêu đề trang mỗi phương án một kiểu. Sau khi phương án 1 được chọn, phần về PA3 không còn ảnh hưởng tới trang làm sau; file quy ước chưa có quy ước cho thẻ tiêu đề trang (ghi chú INFO của lần năm) |
| D0-21 | INFO | Phông: chữ đậm 700 hiện bằng mặt chữ 600; `index.html` dùng phông của máy | **Còn mở.** Cố ý để lại. Chưa được ghi vào file quy ước: xem D0-40 |
| D0-22 | Trung bình | PA1: chữ "Số liệu minh họa." tương phản 4,41:1 | Đã sửa (lần ba): 10,30:1; cả 7 trang 0 cặp màu dưới 4,5:1. Lần bốn đo lại vẫn vậy |
| D0-23 | Thấp | PA2 BCQ trên điện thoại: dải nút che dòng chân trang | Đã sửa (lần ba): cuộn hết trang 0 đoạn chữ bị che, dư 22 đến 28 px. Lần bốn đo lại vẫn vậy |
| D0-24 | Thấp | Khung "Xuất báo cáo" lòi khỏi màn hình ở bề rộng trung gian | Đã sửa (lần ba): 0 bề rộng lỗi trên 1601 bề rộng ở cả ba phương án. Lần bốn quét lại vẫn 0, kể cả khi chặn phông |
| D0-25 | Thấp | Bản in: lỗi mới ở PA2 BCQ và vài điểm còn sót | Đã sửa (lần ba); còn ghi chú trình bày (mục 3). Bản in lần bốn giống bản in lần ba |
| D0-26 | Thấp | Điểm dừng Tab không nhìn thấy; mất tiêu điểm sau khi chuyển bước | Đã sửa (lần ba): 0 điểm dừng không có dấu hiệu nhìn thấy; tiêu điểm theo sang tiêu đề bước mới. Lần bốn đo lại vẫn vậy |
| D0-27 | Thấp | Dấu "›" giữa câu bắt buộc ở PA1, PA3 | Đã sửa (lần ba): câu hiện nguyên văn ở cả ba phương án |
| D0-28 | Thấp | PA3 TQ: cách neo khung "Xuất báo cáo" dễ vỡ khi bề rộng chữ đổi | Đã sửa (lần bốn): bỏ neo theo mốc bề rộng; 0 lỗi trên 1601 bề rộng, cả khi chặn phông |
| D0-29 | Thấp | Đi bằng phím Tab: ô đang chọn khuất dưới thanh dính | Đã sửa (lần bốn): khuất hẳn 0 ở cả 48 cỡ của lần ba, hai chiều. Phần sót là D0-30 |
| D0-30 | Thấp | PA2 TQ từ 720 đến 1009 px: đi ngược bằng Shift và Tab, liên kết đang chọn khuất dưới dải mục hai hàng | **Còn mở** (mới ở lần bốn). Thuộc PA2; sau khi phương án 1 được chọn thì không còn ảnh hưởng tới trang làm sau |
| D0-31 | Thấp | File quy ước: trạng thái "Đã gửi" của báo cáo có ba cách gọi; chỗ ghi "đúng nhãn đặc tả" không đúng (dòng 390, 405, 478, 483) | **Còn mở** (mới ở lần năm) |
| D0-32 | Thấp | File quy ước: thiếu quy tắc của đặc tả mục 8 về câu "đang tính trên bao nhiêu đơn vị đã xác nhận" (chỉ có dòng 156 ghi cỡ chữ) | **Còn mở** (mới ở lần năm) |
| D0-33 | Thấp | File quy ước: bảng nhãn trạng thái thiếu ba mức tình trạng kế hoạch và dấu "Gửi theo đường văn bản mật"; bốn dòng chưa có trong bản mẫu không được đánh dấu đề xuất (dòng 469, 491 đến 493, 542) | **Còn mở** (mới ở lần năm) |
| D0-34 | Thấp | File quy ước: bảng từng đơn vị thiếu hai điều kiện so sánh của đặc tả mục 11; "khoảng trắng hàng nghìn" trái quy ước viết số; hai mức đậm nhạt chỉ lệch 1,22:1 (dòng 410 đến 412) | **Còn mở** (mới ở lần năm) |
| D0-35 | Thấp | File quy ước: số bấm được trong ô nền màu có mũi tên và gạch chân từ 1,67:1 đến 4,41:1 (dòng 297 đến 300, 409, 410) | **Còn mở** (mới ở lần năm) |
| D0-36 | Thấp | File quy ước: ba quy tắc tự thêm, đặc tả không có (dòng 552, 719, 729) | **Còn mở** (mới ở lần năm) |
| D0-37 | Thấp | File quy ước: tự mâu thuẫn ở ba chỗ (dòng 226 và 686; dòng 260, 581 và 585, 641; dòng 483, 577 và 623 đến 632) | **Còn mở** (mới ở lần năm) |
| D0-38 | Thấp | File quy ước: sáu chỗ tả bản mẫu không đúng (dòng 12, 130, 189, 217, 313, 314, 559, 570, 582) | **Còn mở** (mới ở lần năm) |
| D0-39 | Thấp | File quy ước: bảng rà cuối đợt thiếu câu cho 5 ý của mục 10.3 và cho mục 16; bốn câu chưa rõ (dòng 652 đến 671) | **Còn mở** (mới ở lần năm) |
| D0-40 | Thấp | File quy ước: điểm còn tồn của PA1 chưa chuyển đủ (D0-21, ghi chú bản in) hoặc ghi nhẹ hơn số đo (dòng 31, 156, 164, 584, 640) | **Còn mở** (mới ở lần năm) |
| D0-41 | Thấp | File quy ước, ba dòng thêm trong lúc kiểm: quy ước bộ lọc một hàng tự mâu thuẫn khi có từ 4 ô; câu về chiều cao nút trong bảng dễ hiểu sai (dòng 711, 712) | **Còn mở** (mới ở lần năm) |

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

## 6. Lịch sử các lần kiểm (rút gọn)

Bốn lần đầu làm ngày 28/12/2026; lần năm làm ngày 29/12/2026.

- **Lần một:** `FAILED`. Có 5 phát hiện mức Trung bình (D0-01 đến D0-05), 12 mức Thấp (D0-06 đến D0-17), 4 mức INFO (D0-18 đến D0-21). Không có phát hiện mức Nghiêm trọng hay Cao.
- **Lần hai:** `FAILED`. Trong 21 phát hiện của lần một: 11 đã sửa, 6 sửa một phần, 4 cố ý để lại chờ người dùng quyết. Cả 5 phát hiện Trung bình của lần một đã sửa phần chính, nhưng lượt sửa làm phát sinh 1 phát hiện Trung bình mới (D0-22) và 5 phát hiện Thấp mới (D0-23 đến D0-27).
- **Lần ba:** `PASSED`. Sáu phát hiện của lần hai đã sửa; `PHUONG-AN.md` sửa 4 trên 5 chỗ lệch; thêm 2 phát hiện Thấp (D0-28, D0-29). Còn mở 7 Thấp, 3 INFO.
- **Lần bốn:** `PASSED`. D0-28, D0-29 và chỗ lệch còn lại của D0-16 đã sửa; thêm 1 phát hiện Thấp (D0-30). Còn mở 5 Thấp, 3 INFO.
- **Lần năm (lần này):** `PASSED`. Chỉ kiểm file mới `nq04/GIAO-DIEN.md`; 11 file bản vẽ không đổi. Thêm 11 phát hiện Thấp (D0-31 đến D0-41), đều ở file mới. Còn mở 16 Thấp, 3 INFO.
- Những chỗ các lần trước đo chưa đủ, về sau đã bổ sung: lần một chỉ quét tràn ngang ở trạng thái vừa mở trang (nên tới lần hai mới thấy D0-24); lần một và lần hai chưa đo ô đang chọn bị thanh dính che khi đi bằng Tab (nên tới lần ba mới thấy D0-29); lần ba chỉ đo chiều Shift và Tab ở một cỡ cửa sổ và không so độ dày thanh dính với phần đệm ở từng bề rộng (nên tới lần bốn mới thấy D0-30).
- Nội dung rút gọn, số đo chính và tình trạng hiện nay của từng phát hiện: bảng ở mục 4. Báo cáo này là bản của lần bốn có thêm phần của lần năm; chứng cứ chi tiết của ba lần đầu chỉ còn ở dạng rút gọn trong bảng đó.

Mã băm của bản đã kiểm ở mỗi lần (12 ký tự đầu của SHA-256):

| File | Lần một | Lần hai | Lần ba | Lần bốn | Lần năm |
|---|---|---|---|---|---|
| `index.html` | `3189fd5e924a` | `3189fd5e924a` | `3189fd5e924a` | `3189fd5e924a` (không đổi) | không đổi |
| `PHUONG-AN.md` | `e4458f85320b` | `6494133c4b0f` | `503636f3dc7a` | `2218a5233a8f` | không đổi |
| `phuong-an-1/tong-quan.html` | `e3db6e88cc23` | `9c2d4842f191` | `6dc89c5e8281` | `6dc89c5e8281` (không đổi) | không đổi |
| `phuong-an-1/bao-cao-quy.html` | `8092fbd668f8` | `fc1e52381697` | `fc1e52381697` | `fc1e52381697` (không đổi) | không đổi |
| `phuong-an-1/giao-dien.css` | `fa8a0f763e80` | `6f91c4aa5240` | `6ba0be88b050` | `ac3a45bd1141` | không đổi |
| `phuong-an-2/tong-quan.html` | `7a446407ba22` | `0c0ed1137192` | `0c0ed1137192` | `0c0ed1137192` (không đổi) | không đổi |
| `phuong-an-2/bao-cao-quy.html` | `a03e7b9ae71a` | `6a454f66baaa` | `ac8d60b7fd7d` | `ac8d60b7fd7d` (không đổi) | không đổi |
| `phuong-an-2/giao-dien.css` | `7fe3b6c6448a` | `da9c5321ecea` | `3cb18cdb756c` | `4017c24f88fc` | không đổi |
| `phuong-an-3/tong-quan.html` | `d65b1f431348` | `ba50b2bef7c5` | `16985617da08` | `16985617da08` (không đổi) | không đổi |
| `phuong-an-3/bao-cao-quy.html` | `60e7bb0fc72b` | `01885f87ffc7` | `01885f87ffc7` | `01885f87ffc7` (không đổi) | không đổi |
| `phuong-an-3/giao-dien.css` | `e882ee683b20` | `c331764aed57` | `ce244b1fb29c` | `5002bdff7335` | không đổi |
| `nq04/GIAO-DIEN.md` | chưa có | chưa có | chưa có | chưa có | `56588d8b6aa7` lúc bắt đầu (755 dòng); `c619f9149951` ở bản cuối (758 dòng) |

Ở lần bốn: mười file ngoài `PHUONG-AN.md` không đổi từ lúc bắt đầu tới lúc kết thúc lần kiểm. `PHUONG-AN.md` lúc bắt đầu còn là bản của lần ba, đổi sang bản `2218a5233a8f` ngay sau đó và đứng yên tới hết; mục D kiểm trên bản này. Thư mục `phong-chu/` của ba phương án không đổi qua cả bốn lần.

Ở lần năm: cả 11 file bản vẽ giống từng byte với lần bốn (cột "Lần năm" ghi "không đổi" nghĩa là mã băm bằng cột "Lần bốn"); thư mục `phong-chu/` của ba phương án cũng không đổi. `nq04/GIAO-DIEN.md` là file mới và đổi một lần trong lúc kiểm: bản `56588d8b6aa7` (755 dòng) được đọc hết; bản `c619f9149951` (758 dòng) chỉ khác ở ba dòng thêm 711 đến 713, đã được kiểm (D0-41). Kết quả của lần năm áp dụng cho bản `c619f9149951`.

---

## 7. Câu hỏi cần người dùng quyết

Tám câu hỏi của lần ba chưa có câu trả lời nào được ghi lại. Sau khi phương án 1 được chọn: câu 5 chỉ còn liên quan tới bản vẽ của PA2, không ảnh hưởng tới trang làm sau; các câu 1, 2, 3, 4, 6, 7 đã được `nq04/GIAO-DIEN.md` ghi lại kèm cách làm tạm (mục 16 và 17 của file đó) và vẫn cần người dùng xác nhận.

1. **Tên rút gọn của 10 việc chung.** Mười tên rút gọn trong `PHUONG-AN.md` có được dùng làm nhãn ở chỗ hẹp không? Hiện nay mọi chỗ dùng tên rút gọn đều đã có tên đầy đủ đi kèm.
2. **Hoa văn trống đồng cạnh tên hệ thống (PA1).** Chấp nhận như một hoa văn trang trí, hay bỏ khỏi vị trí này và để dành chỗ cho huy hiệu do Ban cung cấp? (D0-06)
3. **Con số bấm được trên trang Tổng quan.** Có yêu cầu vùng bấm cao 44 px như ô và nút không? Nếu Tổng quan chủ yếu xem trên máy tính thì có thể giữ như hiện nay. (D0-07)
4. **Nhãn trạng thái.** Bên dựng đã thống nhất dùng "Đã gửi, chờ xác nhận" trên trang, riêng mục menu của Ban giữ "Chờ xác nhận". Đề nghị người dùng xác nhận cách gọi này.
5. **Sơ đồ quy trình ở PA2.** Sơ đồ đã đúng mục 8 của đặc tả. Giữ sơ đồ hay chỉ giữ bốn con số?
6. **Ô "Lý do chưa có số liệu".** Có cần thêm câu cảnh báo mục 12 cạnh ô này không? (D0-19)
7. **Bản in của trang Báo cáo quý.** Bản in có khung "Kiểm tra trước khi gửi" và nhãn trạng thái "Nháp". Nếu không muốn in hai phần này thì cần báo lại.
8. **Công khai thư mục này.** Các trang ghi tên cơ quan chủ quản và tên một phòng thuộc Ban. Nếu thư mục được đẩy lên kho công khai, đề nghị người dùng xác nhận là chấp nhận điều đó.

Câu hỏi phát sinh ở lần năm (từ D0-36), nên hỏi khi làm tới trang liên quan:

9. **Nhiều dấu hiệu trên một đơn vị.** Trong danh sách, một đơn vị vừa có cảnh báo, vừa có việc quá hạn, vừa chưa nộp báo cáo thì hiện đủ các dấu hiệu, hay chỉ hiện một dấu hiệu?
10. **Nhập danh sách từ Excel.** Khi tệp còn dòng lỗi, có cho tạo trước tài khoản của các dòng đúng không, hay phải sửa hết lỗi mới được tạo?
11. **Xóa dữ liệu mẫu.** Cụm từ phải gõ lại để xác nhận do ai đặt, và là cụm từ nào?

Việc do người điều phối quyết, không cần hỏi người dùng: (a) sửa D0-31 đến D0-41 trong `nq04/GIAO-DIEN.md` trước khi bắt đầu đợt sau (người kiểm đề nghị làm vậy); (b) D0-30 thuộc PA2 nên có thể để nguyên sau khi phương án 1 được chọn; (c) phần còn lại của D0-14, D0-15 và các ghi chú INFO ở mục 3 có liên quan tới PA1 là việc bắt buộc khi viết trang thật. Sửa file nào thì phải kiểm lại file đó.

---

## 8. Giới hạn

Của lần năm:

- Lần năm chỉ kiểm một file chữ, `nq04/GIAO-DIEN.md`. Các file khác có trong `nq04/` (tài liệu kiến trúc, mã nguồn, cấu hình, thư viện) **chưa được kiểm**; chúng phải được kiểm ở đợt của chúng. Mười một file bản vẽ chỉ được so mã băm, không đo lại.
- Kiểm file quy ước là đọc đối chiếu và tính lại. Các quy ước đánh dấu "đề xuất" (bảng từng đơn vị, biểu đồ cột, thanh tiến độ, các trang ở mục 20 của file) chưa có trang nào dựng, nên chưa đo được trên trình duyệt. Khi các trang đó được dựng thì phải đo lại cỡ chữ, chiều cao ô, tương phản, tràn ngang.
- Phần đo trên trình duyệt ở lần năm chỉ làm trên hai trang mẫu của phương án 1, bằng Chromium không giao diện.
- Việc đối chiếu với đặc tả là đọc đối chiếu: các mục 0 đến 6.1 và 7 đến 17 được đọc lại ở lần này; các mục 6.2 đến 6.14 (việc giao riêng) không đọc lại, vì file quy ước không nêu tên hay mã việc riêng nào (đã quét bằng script). Ý nào của đặc tả mà file quy ước không nhắc tới thì chỉ được nêu khi người kiểm thấy thiếu (D0-32, D0-33, D0-34); không bảo đảm đã liệt kê hết.
- `nq04/GIAO-DIEN.md` đang được sửa tiếp trong lúc kiểm (đổi một lần, thêm ba dòng). Nếu file còn đổi sau thời điểm ghi mã băm ở mục 6 thì phần đổi đó chưa được kiểm.
- Việc người dùng đã chọn phương án 1 được ghi theo lời người điều phối chuyển lại; người kiểm không thấy được trao đổi đó.
- Việc xếp mức D0-32 và D0-35 là nhận định; lý do và điều kiện để xếp cao hơn ghi tại từng phát hiện.

Của lần bốn (vẫn đúng cho 11 file bản vẽ):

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
- Kết quả chỉ đúng cho bản có mã băm ghi trong bảng ở mục 6 (11 file bản vẽ: cột "Lần bốn", không đổi ở lần năm; `nq04/GIAO-DIEN.md`: bản cuối ở cột "Lần năm"). Sửa file nào thì phải kiểm lại file đó.
