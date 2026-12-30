# Hướng dẫn tự thử bản dùng thử, đợt 5: số liệu tổng hợp, bảng từng đơn vị, xuất tệp

Tài liệu này dành cho người thử. Mục đích là tự kiểm phần **Tổng quan, Số liệu, Bảng từng đơn vị, Khó khăn, đề xuất**, hồ sơ đơn vị của Ban, và các tệp xuất (Excel, Word). Phần này chỉ đọc số đã có, không nhập thêm; riêng Bài 4 có một bước xác nhận báo cáo để thử quy tắc "chưa xác nhận không được tính".

Hướng dẫn này dùng **ngày giả lập 15/07/2027**, và đọc số theo **kỳ quý II/2027** (đang mở). Quý I/2027 đã khóa.


**Trước khi bắt đầu:** nếu vừa làm bản hướng dẫn khác, làm như Phần A1 của hướng dẫn đợt 4 (xóa dữ liệu mẫu, nạp lại, mở lại `chay.bat`). Mật khẩu thử sẽ đổi, hãy ghi lại bảng mới.

**Lưu ý:**

- Chỉ thử trên **bản thử** (cổng 3005, địa chỉ `http://localhost:3005`), không thử trên bản chính.
- Dữ liệu mẫu chỉ có tên giả như "Xã Mẫu 01", "Cơ quan Mẫu B". Không nhập tên đơn vị thật, số liệu thật.
- Thử theo thứ tự các bài. Bài sau dùng số của bài trước: Bài 4 đổi số đã thấy ở Bài 1 và Bài 2.
- Chưa thử trên máy Windows thật.

---

## Phần A. Chuẩn bị

### A1. Nạp dữ liệu mẫu

Làm như Phần A1 của hướng dẫn đợt 4. Khi nạp xong, ghi lại bảng mật khẩu tạm. Lần đăng nhập đầu phải đổi mật khẩu.

### A2. Tài khoản dùng trong hướng dẫn này

| Tài khoản | Dùng cho | Thanh mục chính |
|---|---|---|
| `canbo_mau1` (Phòng 2) | Bài 1, 2, 3, 4, 5, 9 | Tổng quan, Chờ xác nhận, **Số liệu**, Hồ sơ đơn vị, Dự án, nhà đất, Danh mục nhiệm vụ |
| `lanhdao_mau1` (Lãnh đạo Ban) | Bài 3, 7, 8 | Tổng quan, **Số liệu**, Hồ sơ đơn vị, Dự án, nhà đất, Danh mục nhiệm vụ. Không có Chờ xác nhận |
| `xa_mau01` (đơn vị) | Bài 8 | Việc của đơn vị, Số liệu nền, Dự án, nhà đất, Báo cáo quý. **Không có Số liệu** |
| `quantri` | Bài 8 | Quản trị, Hồ sơ đơn vị, Danh mục nhiệm vụ. **Không có Tổng quan, không có Số liệu** |

### A3. Số ban đầu (trước Bài 4)

Số dưới đây có ngay sau khi nạp dữ liệu mẫu mới, kỳ quý II/2027.

| Chỉ tiêu | Số |
|---|---|
| Báo cáo quý II, toàn tỉnh (23 đơn vị): đã xác nhận / đã gửi / trả lại / chưa nộp | 1 / 6 / 1 / 15 |
| Số liệu tổng hợp quý II: tính trên | 1 / 22 đơn vị |
| Số liệu tổng hợp quý I: tính trên | 8 / 22 đơn vị |
| Sau Bài 4 (xác nhận Xã Mẫu 02): báo cáo quý II, toàn tỉnh: đã xác nhận / đã gửi / trả lại / chưa nộp | 2 / 5 / 1 / 15 |
| Sau Bài 4: số liệu tổng hợp quý II tính trên | 2 / 22 đơn vị |

---

## Phần B. Các bài thử

### Bài 1. Tổng quan (Phòng 2)

Đăng nhập `canbo_mau1`. Trang đầu là **Tổng quan**. Kỳ mặc định là **Quý II/2027** (kỳ quý đang mở gần nhất).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc phần chọn kỳ | Kỳ **Quý II/2027**. Kỳ **Quý I/2027** chọn được, không sửa được. Dòng **Số liệu tổng hợp đang tính trên 1/23 đơn vị đã xác nhận.** (trang này đếm trên 23 đơn vị; trước Bài 4) |
| 2 | Đọc bảng tình hình báo cáo theo loại đơn vị | Dòng **Xã, phường**: 12 đơn vị, 1 đã xác nhận, 4 đã gửi, 0 trả lại, 7 chưa nộp, 1 nộp sau hạn. Dòng **Sở, ngành**: 5, 0, 1, 1, 3, 0. Dòng **Cơ quan có việc riêng**: 6, 0, 1, 0, 5, 0. Dòng **Cộng**: 23, 1, 6, 1, 15, 1 |
| 3 | Đọc khối **Việc cần xử lý trước** | **Đơn vị có việc quá hạn: 14. Đơn vị thiếu bản kế hoạch: 1. Đơn vị có việc chờ xác nhận: 7. Đơn vị có báo cáo quý chờ xác nhận: 6.** Dòng **Đơn vị chưa nộp báo cáo quý: 15**, ghi **Trong Quý II/2027: đã quá hạn nộp 5 ngày**. **Đơn vị chưa được xác nhận số liệu nền: 15 (Số liệu nền đến 31/12/2026). Đơn vị nêu khó khăn hoặc đề xuất: 5. Đơn vị có mục dự án, nhà đất quá hạn xử lý: 2** Ghi chú dưới dòng quá hạn: "Tính đến hôm nay. Chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn; các việc đó nằm ở nhóm **Chưa có số liệu**." |
| 4 | Đọc khối **Việc chung** (ở dòng **Đi tới phần:** đầu trang có chữ **10 việc chung**) | Chỉ 4 việc có hạn có số: **CHUNG-01, CHUNG-02, CHUNG-03, CHUNG-05**. CHUNG-01: 22 đơn vị phải làm: 8 hoàn thành, 0 đang làm còn hạn, 1 quá hạn, 10 chưa có số liệu, 1 thiếu bản kế hoạch, 2 chờ xác nhận, 0 không phát sinh. CHUNG-02: 4, 0, 5, 10, 0, 2, 1. CHUNG-03: 3, 0, 5, 12, 0, 2, 0. CHUNG-05: 2, 0, 6, 11, 0, 1, 2. Sáu việc mỗi quý (CHUNG-04, 06 đến 10) hiện **Đã báo cáo** và **Chưa báo cáo hoặc báo cáo chưa được xác nhận**. CHUNG-04: **Đã báo cáo 1**, **Chưa báo cáo hoặc báo cáo chưa được xác nhận 21**, dòng "Đã báo cáo 1/1 đơn vị đã xác nhận báo cáo; 22 đơn vị có việc này." CHUNG-06 đến CHUNG-10: 0 đã báo cáo |
| 5 | Đọc khối **Việc giao riêng** (bảng **Việc giao riêng theo nhóm**) | Mỗi nhóm một dòng. Dòng **Cộng theo danh mục**: 69 việc, 23 có thời hạn, 47 mỗi quý, 3 mỗi năm. Ví dụ dòng **IV.3. Đảng ủy UBND tỉnh**: 1 đơn vị, 10 việc, 4 có thời hạn, 8 mỗi quý, 1 mỗi năm, 1 hoàn thành, 1 quá hạn, 2 chờ xác nhận. Các số ở bốn cột **Số việc**, **Có thời hạn**, **Mỗi quý**, **Mỗi năm** bấm được và mở trang **Danh mục nhiệm vụ**. |
| 6 | Đọc khối **Dự án, nhà đất** | Bảng **Số mục phải xử lý**: nhà, đất dôi dư 8 (4 chưa có phương án, 3 đã có, 1 đã xử lý xong, 1 quá hạn); dự án, công trình tồn đọng 15 (5, 7, 3, 1 quá hạn). Bảng **Số đơn vị theo tình trạng khai**: nhà, đất 8 đã khai, 6 không có, 9 chưa khai |

Ghi chú: Tổng quan đếm báo cáo trên **23 đơn vị**, vì đó là số đơn vị phải nộp báo cáo quý. Phần số liệu ở Bài 2 đếm trên **22 đơn vị**, vì đó là số đơn vị phải nhập 12 số chung (Cơ quan Mẫu D không phải nhập số). Đây là hai mẫu số có chủ ý, không phải lỗi. Trang Số liệu và Bảng từng đơn vị có câu **Chỉ tính các đơn vị phải nhập 12 số chung.**

### Bài 2. Số liệu

Vẫn đăng nhập `canbo_mau1`. Trên thanh mục bấm **Số liệu**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc đầu trang | Dòng **Số liệu tổng hợp đang tính trên 1/22 đơn vị đã xác nhận** (kỳ quý II) |
| 2 | Chọn một chỉ tiêu, ví dụ **S01** | Ở đầu chỉ tiêu: **Quý I/2027 18**, **Quý II/2027 2**, **Quý III/2027 –**, **Quý IV/2027 –**. Dòng **Số đơn vị đã xác nhận của từng quý**: 8 và 1 |
| 3 | Đọc câu so với quý trước | "Chưa so sánh được: quý II/2027 tính trên 1 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: giảm 16." Câu không có phần trăm và không so hai quý khi số đơn vị khác nhau |
| 4 | Đọc hàng theo loại đơn vị | **Xã, phường**: quý II có số. **Sở, ngành** và **Cơ quan có việc riêng**: quý II ghi **Chưa có số liệu** |
| 5 | Mở hồ sơ **Cơ quan Mẫu B** bằng `canbo_mau1` (**Hồ sơ đơn vị**, rồi **Cơ quan Mẫu B**) | Phần số riêng có hai dòng mã **CA1** và **CA2**. Chữ **Công an** nằm ở khối thông tin đơn vị. Trang **Số liệu** không có CA1 trong danh sách chọn chỉ tiêu |
| 6 | Đọc khối **Số hệ thống tự tính** (kỳ quý II) | Cột **Tất cả đơn vị**: còn phải thu hồi đầu quý **125,5** triệu, cuối quý **124,5** triệu, tỷ lệ thu hồi **4,6%**; đơn tồn đầu quý **4**. Cột **Sở, ngành** và **Cơ quan có việc riêng**: "Chưa có số liệu" |
| 7 | Đọc dòng chú thích dưới tiêu đề | **Chỉ tính các đơn vị phải nhập 12 số chung.** |

Ghi chú: ô nào chưa có đơn vị được xác nhận có số thì ghi **Chưa có số liệu**, không ghi 0. Số 0 thật (đơn vị đã xác nhận và điền 0) vẫn ghi 0.

### Bài 3. Bảng từng đơn vị

Vẫn đăng nhập `canbo_mau1`. Trên trang **Số liệu** bấm nút sang **bảng từng đơn vị** (trang `/bang-don-vi`).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc đầu bảng | Mỗi đơn vị một dòng, sắp theo loại đơn vị rồi theo tên. **Không có nút sắp xếp theo số.** Dòng **Cộng (báo cáo đã xác nhận)** ở dưới cùng |
| 2 | Đọc một dòng đơn vị đã gửi, ví dụ **Xã Mẫu 02** | Các ô số hiện, cạnh tình trạng **Đã gửi, chờ xác nhận** |
| 2a | Đọc dòng **Xã Mẫu 07** ở kỳ quý II | Ô S12 ghi **30** và có chữ **Cao bất thường** |
| 3 | Đọc dòng **Phường Mẫu 01** | Không có số; cột tình trạng ghi **Chưa nộp**. Chữ **Chưa nộp báo cáo** nằm ở ô gộp của 12 số |
| 4 | Ở ô **Loại đơn vị** chọn **Sở, ngành**, rồi ở ô lọc thứ ba chọn **Chưa nộp báo cáo** | Có ba dòng Sở chưa nộp |
| 5 | Đưa hai ô lọc về **Tất cả đơn vị** và **Mọi đơn vị**, rồi gõ **co quan mau b** (không dấu) vào ô tìm | Một dòng: **Cơ quan Mẫu B**. Nếu để nguyên bộ lọc thì máy báo **Không có đơn vị nào.** |
| 6 | Đọc chữ dưới bảng | "1 đơn vị không phải nhập 12 số chung." |

Ghi chú: dòng **Cộng** luôn tính trên cả loại đang chọn, không đổi theo ô tìm hay bộ lọc.

### Bài 4. Báo cáo chưa xác nhận không được tính

Ghi số đã thấy ở Bài 2 (quý II, S01 là **2**; tình trạng **1 / 22**).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Vẫn đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, chip **Báo cáo quý**, kỳ **Quý II/2027**, mở **Xã Mẫu 02** (báo cáo đã gửi, số **21-BC/XM02**) | Báo cáo ở trạng thái **Đã gửi** |
| 2 | Chưa bấm gì, mở **Số liệu**, chọn **S01** | Quý II vẫn **2**. Dòng **1/22** |
| 3 | Quay lại báo cáo của **Xã Mẫu 02**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp | Dòng **Đã xác nhận.** Báo cáo chuyển sang **Đã xác nhận** |
| 4 | Mở **Số liệu**, chọn **S01** | Quý II ghi **5** (tăng 3, đúng số S01 của báo cáo Xã Mẫu 02). Dòng **2/22** |
| 5 | Đọc câu so với quý trước | "Chưa so sánh được: quý II/2027 tính trên 2 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: giảm 13." |

Kết quả đúng: trước khi xác nhận, quý II ghi 1/22 và S01 là 2; sau khi xác nhận, quý II ghi 2/22 và S01 là 5 (tăng đúng 3, số của báo cáo Xã Mẫu 02).

### Bài 5. Hồ sơ đơn vị của Ban

Đăng nhập `canbo_mau1`, bấm **Hồ sơ đơn vị**, rồi bấm **Xã Mẫu 01**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc phần số liệu các quý | Cột đầu là **Số liệu**. Bảng có các cột **Quý I/2027**, **Quý II/2027**, cột **Từ đầu năm (tính đến quý II/2027)**, và cột **Mức giữa đơn vị cùng loại**. Cột "Từ đầu năm" chỉ cộng báo cáo đã xác nhận |
| 2 | Đọc hàng cuối bảng số liệu | Chữ **Mức giữa tính trên các đơn vị cùng loại đã có báo cáo được xác nhận trong năm; chỉ để tham khảo.** Không có thứ hạng, không có chữ "hạng" hay "cao hơn" |
| 3 | Đọc khối **Dự án, nhà đất** | Chỉ có số: bốn con số của từng loại và liên kết sang danh sách đã lọc theo đơn vị. **Không có danh sách từng mục** |
| 4 | Bấm **Đơn vị sau**, rồi **Đơn vị trước** | Từ **Xã Mẫu 01** bấm **Đơn vị sau** thì sang **Xã Mẫu 02**; bấm **Đơn vị trước** thì quay về **Xã Mẫu 01** |
| 5 | Ở **Báo cáo quý**, bấm **Mở báo cáo** của một quý đã xác nhận, ví dụ **Quý II/2027** của **Xã Mẫu 01** | Trang vẫn là **Xã Mẫu 01**, mở thêm phần báo cáo quý của kỳ đó (tiêu đề vẫn là **Xã Mẫu 01**) |

Ghi chú: **Cơ quan Mẫu D** không phải nhập số liệu, nên trên hồ sơ của đơn vị này khối số ghi **Đơn vị này không phải nhập số liệu.**

### Bài 6. Khó khăn, đề xuất

Đăng nhập `canbo_mau1`, vào trang **Khó khăn, đề xuất** (thẻ thứ ba của mục Số liệu).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc danh sách quý II (trang **Khó khăn, đề xuất**, kỳ mặc định **Quý II/2027**) | **5** đơn vị có dòng **Khó khăn, vướng mắc**: **Xã Mẫu 01, Xã Mẫu 02, Xã Mẫu 07, Sở Mẫu A, Cơ quan Mẫu B**. Chỉ **Xã Mẫu 01** có dòng **Đề xuất, kiến nghị** |
| 2 | Ở ô **Loại đơn vị** chọn **Sở, ngành** | Ô có các lựa chọn: **Tất cả đơn vị, Xã, phường, Sở, ngành, Cơ quan có việc riêng**. Chỉ còn **Sở Mẫu A** |

Ghi chú: danh sách này gồm báo cáo đã gửi và đã xác nhận, mỗi dòng ghi rõ tình trạng.

### Bài 7. Xuất tệp

Đăng nhập `lanhdao_mau1`, vào **Tổng quan**, xuống khối **Xuất báo cáo**. Chọn **Quý II/2027**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khối | Bốn nút: **Bảng số liệu từng đơn vị (Excel)**, **Danh mục nhiệm vụ (Excel)**, **Danh mục dự án, nhà đất (Excel)**, **Dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy (Word)** |
| 2 | Bấm **Bảng số liệu từng đơn vị (Excel)** | Máy tải tệp **so-lieu-tung-don-vi-quy-2-2027.xlsx** |
| 3 | Mở tệp, đọc dòng đầu | **SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO** |
| 4 | Bấm **Dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy (Word)** | Máy tải tệp **du-thao-bao-cao-quy-2-2027.docx**. Mở tệp: có chữ **DỰ THẢO**; mục 1 ghi **Báo cáo quý II/2027 ... tính trên 2/23 đơn vị đã xác nhận (sau Bài 4)**; mục 2 ghi số liệu **tính trên 2/22 đơn vị đã xác nhận**; bảng loại đơn vị khớp Tổng quan |
| 5 | Chọn **Cả năm 2027** rồi bấm **Bảng số liệu từng đơn vị (Excel)** | Máy tải **so-lieu-tung-don-vi-nam-2027.xlsx** |
| 6 | Vẫn **Cả năm 2027**, bấm **Dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy (Word)** | Máy tải **du-thao-bao-cao-nam-2027.docx**. Trong tệp có bảng **Tỷ lệ theo từng quý**, nằm ở cuối mục 2 (Kết quả 10 nhóm việc chung), ngay trước mục 3 (Việc giao riêng). Dưới tiêu đề có câu: Cả năm không có tỷ lệ chung; dưới đây là tỷ lệ của từng quý |

Ghi chú: tên tệp do máy chủ đặt, máy sẽ dùng tên đó. Dòng **Cộng (báo cáo đã xác nhận)** trong bảng quý II (sau Bài 4) ghi: 5, 1, 2, 0, 0, 1, 7, 6, 6, 1, 3, 3, giống trang **Số liệu**. Tệp có hai mẫu số, và đây là đúng: **23** là số đơn vị phải nộp báo cáo quý; **22** là số đơn vị phải nhập 12 số chung (xem Bài 1). Tệp Word ghi cả hai: mục 1 (báo cáo quý) tính trên 2/23 đơn vị, mục 2 (số liệu) tính trên 2/22 đơn vị, sau Bài 4. Tệp Excel quý II ghi **Dòng cộng tính trên 2/22 đơn vị đã xác nhận**, vì đó là bảng số liệu. Bản Word cả năm ghi 8/23 cho báo cáo và 8/22 cho số liệu.

### Bài 8. Quyền truy cập

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đăng nhập `lanhdao_mau1`, đọc thanh mục | Không có mục **Chờ xác nhận**. Có **Tổng quan** và **Số liệu** |
| 2 | Vẫn `lanhdao_mau1`, mở **Hồ sơ đơn vị**, rồi **Xã Mẫu 03**, rồi **Mở báo cáo** của quý II (báo cáo đã gửi) | Không có nút **Xác nhận** và không có nút **Trả lại**. Lãnh đạo chỉ xem |
| 2a | Đăng xuất, đăng nhập `canbo_mau1`, làm như bước 2 | Có nút **Xác nhận** và **Trả lại**. Phòng 2 xác nhận và trả lại được |
| 3 | Đăng nhập `xa_mau01`, đọc thanh mục | Không có mục **Số liệu** |
| 4 | Đăng nhập `xa_mau01`, gõ `/tong-quan` trên thanh địa chỉ | Trang **Không có quyền** |
| 5 | Đăng nhập `quantri`, gõ `/so-lieu` trên thanh địa chỉ | Trang **Không có quyền**. Quản trị không xem được số liệu |
| 6 | Đăng xuất. Mở một cửa sổ ẩn danh (cửa sổ mới, chưa đăng nhập), gõ `http://localhost:3005/tong-quan` rồi Enter. Sau đó gõ `http://localhost:3005/api/xuat/so-lieu.xlsx?kyId=3` rồi Enter | Trang **Tổng quan** đưa về trang **Đăng nhập**. Địa chỉ tệp xuất chỉ hiện một dòng chữ "Chưa đăng nhập hoặc phiên làm việc đã hết." và không tải được tệp (đo: mã 401) |

### Bài 9. Không xếp hạng

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang **Bảng từng đơn vị**, trang **Số liệu**, trang **Hồ sơ đơn vị** | Không có chữ "hạng", "xếp", "top", "cao nhất", "thấp nhất", "đứng đầu", "đứng cuối" gắn với đơn vị |
| 2 | Đọc các ô của trang **Bảng từng đơn vị** | Không có nút sắp xếp theo số |

---

### Bài 10. Xem trên điện thoại (màn hình 375 px)

Đăng nhập `canbo_mau1` trên điện thoại, hoặc trên máy tính thu hẹp cửa sổ trình duyệt xuống 375 px (rộng bằng điện thoại).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Mở **Tổng quan**, kéo xuống khối **Tình hình báo cáo** | Không có thanh cuộn ngang. Có chữ **Đi tới phần:**. Khối có các dòng thu gọn, mỗi dòng là một tóm tắt: **Xã, phường 12 đơn vị, 7 chưa nộp**; **Sở, ngành 5 đơn vị, 3 chưa nộp**; **Cơ quan có việc riêng 6 đơn vị, 5 chưa nộp**; **Cộng 23 đơn vị, 15 chưa nộp** |
| 2 | Bấm dòng **Xã, phường 12 đơn vị, 7 chưa nộp** | Dòng mở ra các cặp nhãn và số: **Đã xác nhận 2**, **Đã gửi, chờ xác nhận 3**, **Trả lại 0**, **Chưa nộp 7**, **Nộp sau hạn 1**, **Số đơn vị 12** (số sau Bài 4) |
| 3 | Bấm số **7** ở dòng **Chưa nộp** | Mở danh sách **Đơn vị chưa nộp · Báo cáo quý II/2027 · Xã, phường (7 đơn vị)**, có **Xã Mẫu 04** |
| 4 | Ở **Bảng từng đơn vị**, bấm dòng **Xã Mẫu 02** | Dòng mở ra và hiện **Đã xác nhận** cùng các số của đơn vị (sau Bài 4) |
| 5 | Mở **Bảng từng đơn vị** (từ **Số liệu**) | Không có thanh cuộn ngang. Mỗi đơn vị là một dòng thu gọn |

Ghi chú: trên màn hình 375 px, trang không tràn ngang; các dòng tóm tắt bấm mở được, và bấm một số sẽ mở danh sách đơn vị.

---

## Phần C. Chưa có ở đợt này

- Quản trị danh mục từ giao diện, lệnh sao lưu và phục hồi, hướng dẫn sử dụng (đợt 6).
- Đưa bản thử lên Internet (đợt sau).
- Thử trên máy Windows thật (chưa đo).

---

## Phần D. Những điểm nhóm làm đã tự chọn, cần anh chị xem

Các điểm dưới đây nhóm làm đã chọn cách làm và đưa vào phần mềm. Anh chị xem có cần đổi không.

1. Tổng quan đếm trên 23 đơn vị phải nộp báo cáo. Trang Số liệu và Bảng từng đơn vị đếm trên 22 đơn vị phải nhập 12 số chung. Vì vậy hai nơi ghi 1/23 và 1/22 trước Bài 4, và 2/23 và 2/22 sau Bài 4.
2. Ô chưa có đơn vị nào được xác nhận có số thì ghi **Chưa có số liệu**, không ghi 0.
3. Chỉ báo cáo đã xác nhận được cộng vào số tổng. Báo cáo đã gửi, đã trả lại không vào số tổng.
4. Ở **Bảng từng đơn vị**, ô số được tô đậm nhạt theo ba mức, chia theo một phần ba và hai phần ba của số lớn nhất trong cùng loại đơn vị; ô cao bất thường không tính vào mức. Cột toàn số nhỏ (số lớn nhất dưới 4) thì không tô.
5. "Mức giữa đơn vị cùng loại" cần ít nhất 3 đơn vị có số trong năm; dưới 3 thì ghi "–".
6. Bản Word có khổ giấy A4 ngang, có chữ DỰ THẢO và bố cục trung tính, chờ mẫu thể thức của Ban.
7. Trong tệp Excel, ô chưa có số liệu ghi "–".
8. Lãnh đạo và Phòng 2 xuất được Excel và Word. Quản trị và đơn vị không xuất được.
9. Câu so với quý trước ghi mức tăng, giảm bằng số (và số lần khi gấp từ 2 lần), không ghi phần trăm. Khi hai quý tính trên số đơn vị khác nhau thì ghi "Chưa so sánh được", kèm số đơn vị của từng quý và "Chênh lệch tạm tính", không ghi số lần.
10. Trang Tổng quan không hiện số cặp dự án, nhà đất có thể trùng; xem ở trang Dự án, nhà đất.
11. Còn dữ liệu mẫu thì số tổng cộng cả đơn vị mẫu, và mọi trang, mọi tệp xuất có dòng "Số liệu minh họa".
12. Không có chỗ nào xếp hạng hay sắp đơn vị theo số. Danh sách đơn vị sắp theo loại rồi theo tên.
13. Hồ sơ đơn vị của Ban chỉ hiện số của dự án, nhà đất và liên kết sang danh sách; không liệt kê từng mục.
14. Hồ sơ đơn vị hiện cả số của báo cáo chưa xác nhận, có ghi rõ tình trạng. Các số đó không vào số tổng.
15. Việc giao riêng trên Tổng quan là một bảng, mỗi nhóm một dòng.
16. Bốn loại tệp xuất (Excel số liệu, Excel nhiệm vụ, Excel dự án nhà đất, Word) dùng chung giới hạn: mỗi tài khoản 30 lượt trong 15 phút, và mỗi lúc chỉ một lượt.
17. Số cao bất thường tính đúng theo đặc tả: gấp từ 10 lần mức giữa của đơn vị cùng loại, hoặc chiếm từ 50% tổng của loại, khi có ít nhất 5 đơn vị có số và số đó từ 10 trở lên.
18. Bản Word và Excel cả năm không có tỷ lệ thu hồi và tỷ lệ giải quyết đơn chung cho cả năm. Bản Word cả năm có bảng tỷ lệ của từng quý. Số còn phải thu hồi và đơn còn tồn của cả năm lấy số cuối của quý gần nhất, không cộng dồn.
19. Mục khó khăn, đề xuất trong bản Word chỉ lấy từ báo cáo đã xác nhận. Trang Khó khăn, đề xuất thì hiện của mọi báo cáo đã gửi và đã xác nhận, có ghi tình trạng.
20. Đơn vị xem hồ sơ của mình nhưng không xem được số tổng hợp toàn tỉnh và không thấy cảnh báo về số của đơn vị khác.
21. Đơn vị chưa khai gì về việc đã qua thời hạn không được tính là "Quá hạn". Việc đó nằm ở nhóm **Chưa có số liệu**. Vì vậy số đơn vị có việc quá hạn (14) không gồm các đơn vị đó.
22. Ô số tự tính ghi **Chưa tính được** khi đã có đơn vị được xác nhận nhưng thiếu số liệu nền nên không tính được. Ghi **Chưa có số liệu** khi chưa có báo cáo nào được xác nhận. Trong tệp Excel, khi chưa có báo cáo nào được xác nhận thì ô ghi dấu gạch ngang "–", không ghi "Chưa có số liệu".

## Phần E. Kết quả thử

Đánh dấu **Đạt** hoặc **Chưa đạt**. Nếu chưa đạt, ghi bước nào và thấy gì.

| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú |
|---|---|---|---|---|
| 1 | Tổng quan | ☐ | ☐ | |
| 2 | Số liệu | ☐ | ☐ | |
| 3 | Bảng từng đơn vị | ☐ | ☐ | |
| 4 | Báo cáo chưa xác nhận không được tính | ☐ | ☐ | |
| 5 | Hồ sơ đơn vị của Ban | ☐ | ☐ | |
| 6 | Khó khăn, đề xuất | ☐ | ☐ | |
| 7 | Xuất tệp | ☐ | ☐ | |
| 8 | Quyền truy cập | ☐ | ☐ | |
| 9 | Không xếp hạng | ☐ | ☐ | |
| 10 | Xem trên điện thoại | ☐ | ☐ | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả mười bài   ☐ Chưa đạt (ghi ở trên)
