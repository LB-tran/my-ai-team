# Hướng dẫn tự thử bản dùng thử, đợt 3: báo cáo quý

Tài liệu này dành cho người thử. Mục đích là tự kiểm phần **báo cáo quý**: đơn vị nhập số, hệ thống kiểm tra, Phòng 2 xác nhận hoặc trả lại, quản trị mở và khóa kỳ, và quyền truy cập.

Hướng dẫn này dùng **ngày giả lập 15/07/2027**.

**Trước khi bắt đầu:** nếu vừa làm bản hướng dẫn kia (hoặc đã bấm thử lung tung): đăng nhập `quantri`, vào **Quản trị**, mục **Dữ liệu mẫu**, bấm **Xóa toàn bộ dữ liệu mẫu**, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp. Sau đó đóng cửa sổ **chay.bat**, bấm đúp **nap-du-lieu-mau.bat** (gõ **C**), rồi bấm đúp **chay.bat** để mở lại. Mật khẩu thử sẽ đổi, hãy ghi lại bảng mới. Tất cả các câu "sẽ thấy" bên dưới đã được chạy thật trên bản thử với ngày này.

**Lưu ý:**

- Chỉ thử trên **bản thử** (cổng 3005, địa chỉ `http://localhost:3005`), không thử trên bản chính.
- Dữ liệu mẫu chỉ có tên giả như "Phường Mẫu 01". Không nhập tên đơn vị thật, tên người thật, số liệu thật hay nội dung vụ việc.
- **Không nhập hoặc tải lên tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo, kể cả khi dùng thử.** Khi thử tải tệp, chỉ dùng tệp PDF nhỏ có sẵn trong thư mục `mocks`.
- Thử theo thứ tự các bài. Bài sau dùng kết quả của bài trước.
- Chưa thử trên máy Windows thật. Tệp `nap-du-lieu-mau.bat` chỉ chạy trên Windows, nên bước tự thêm dòng ngày giả lập chưa được thử trong lượt này. Xem Phần A.

---

## Phần A. Chuẩn bị

### A1. Nạp dữ liệu mẫu

1. Cài đặt và nạp dữ liệu mẫu theo [Hướng dẫn cài đặt và chạy hệ thống](HUONG-DAN-CAI-DAT.md), Phần 6. Nạp bằng **nap-du-lieu-mau.bat**, gõ **C**.
2. Khi nạp xong, máy in ra màn hình tài khoản thử và mật khẩu tạm. **Ghi lại ngay**, vì chỉ hiện một lần. Lần đăng nhập đầu phải đổi mật khẩu.
3. Mở trình duyệt, vào `http://localhost:3005`.

**Ngày giả lập.** Kỳ báo cáo đầu tiên là quý I/2027, nên để thấy đúng các trạng thái, bản thử phải giả như đang ở tháng 7/2027. Điều này do biến `NGAY_GIA_LAP=2027-07-15` trong tệp `.env` của bản thử đảm nhiệm:

- Khi nạp dữ liệu mẫu bằng **nap-du-lieu-mau.bat**, nếu tệp `.env` đã có nhưng chưa có dòng `NGAY_GIA_LAP=`, tệp lệnh tự thêm dòng `NGAY_GIA_LAP=2027-07-15` vào cuối `.env` và báo "đã thêm". Bạn không cần tự mở `.env`.
- Ngày giả lập chỉ có hiệu lực khi còn **dữ liệu mẫu**. Xóa dữ liệu mẫu thì hết hiệu lực, máy trở về ngày thật.
- Trên mọi trang có dải **"Số liệu minh họa. Ngày giả lập: 15/07/2027."** Nếu dải ghi ngày khác, dừng lại và báo người hỗ trợ.
- Ngày giả lập chạy tiếp theo đồng hồ thật. Nếu máy chạy qua nửa đêm, dải sẽ ghi **16/07/2027**. Khi đó đóng cửa sổ **chay.bat** rồi mở lại để về **15/07/2027**.

### A2. Tài khoản dùng trong hướng dẫn này

Tài khoản có mật khẩu in ra khi nạp: `phuong_mau01`, `so_maua`, `coquan_maud`, `coquan_maue`, `canbo_mau1` (Phòng 2), `lanhdao_mau1` (Lãnh đạo).

Tài khoản **không** có mật khẩu in ra (`xa_mau02`, `xa_mau07`, `coquan_maub`) cần đặt lại. Đăng nhập `quantri`, vào **Tài khoản**, gõ tên đăng nhập vào ô tìm, bấm **Đặt lại mật khẩu** ở dòng đó, rồi bấm **Đặt lại mật khẩu** trong hộp xác nhận. Ghi mật khẩu tạm ra giấy, rồi bấm **Đã ghi lại, ẩn mật khẩu**.

Tài khoản `quantri` có mật khẩu do người cài đặt đặt khi chạy `cai-dat.bat`.

### A3. Tình trạng ban đầu của báo cáo quý sau khi nạp

| Kỳ | Trạng thái | Hạn nộp |
|---|---|---|
| Quý I/2027 | Đã khóa | 10/04/2027 (đã qua 96 ngày) |
| Quý II/2027 | Đang mở | 10/07/2027 (đã qua 5 ngày) |
| Quý III/2027 | Chưa mở | 10/10/2027 |
| Quý IV/2027 | Chưa mở | 10/01/2028 |

Đơn vị mẫu và báo cáo đã có sẵn:

| Đơn vị | Tài khoản | Quý I/2027 | Quý II/2027 |
|---|---|---|---|
| Phường Mẫu 01 | `phuong_mau01` | Chưa có báo cáo. Chưa có số liệu nền. | Chưa có báo cáo |
| Xã Mẫu 02 | `xa_mau02` | Đã xác nhận | Đã gửi |
| Xã Mẫu 07 | `xa_mau07` | Đã xác nhận | Đã gửi, có cảnh báo số cao bất thường |
| Sở Mẫu A | `so_maua` | Đã xác nhận | Đã gửi, có cảnh báo tăng mạnh |
| Cơ quan Mẫu B | `coquan_maub` | Đã xác nhận | Đã gửi |
| Cơ quan Mẫu D | `coquan_maud` | Chưa có báo cáo | Chưa có báo cáo |
| Cơ quan Mẫu E (đơn vị của Ban) | `coquan_maue` | Chưa có báo cáo | Chưa có báo cáo |

Phường Mẫu 01 được chọn để thử từ đầu vì chưa có gì. Muốn nộp báo cáo quý I, đơn vị này phải có số liệu nền được xác nhận trước, và phải nhờ Quản trị mở lại quý I đã khóa. Hướng dẫn này làm đúng như vậy.

---

## Phần B. Các bài thử

### Bài 1. Ngày giả lập và các kỳ báo cáo

Đăng nhập `phuong_mau01`.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Báo cáo quý** trên thanh mục đầu trang | Dải trên cùng ghi **Số liệu minh họa. Ngày giả lập: 15/07/2027.** Có hai kỳ: **Quý II/2027** (Đang mở, Hạn nộp 10/07/2027, đã quá 5 ngày) và **Quý I/2027** (Đã khóa, Hạn nộp 10/04/2027, đã quá 96 ngày). Mỗi kỳ ghi **Chưa có báo cáo** |
| 2 | Bấm **Mở báo cáo** của Quý I/2027 | Trang có dòng **Kỳ này đã khóa.** |
| 3 | Bấm **Về danh sách kỳ**, rồi bấm **Mở báo cáo** của Quý II/2027 | Trang ghi **Báo cáo quý II/2027**, có khung **Kiểm tra trước khi gửi** |

Ghi chú: quý III và quý IV chưa mở nên không hiện trong danh sách của đơn vị. Chỉ quản trị thấy các kỳ này (Bài 11).

### Bài 2. Đơn vị nhập báo cáo quý

Bài này ghi nhận các điều kiện trước khi gửi, rồi làm đủ các bước để báo cáo quý I được gửi.

**2a. Thấy điều kiện chưa đạt.** Đăng nhập `phuong_mau01`, vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý II/2027**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khung **Kiểm tra trước khi gửi** | Mục **Lỗi chặn gửi (17)**, gồm dòng "S01 đang để trống..." đến "S12 đang để trống..." và các dòng "Chưa có tệp báo cáo đã ký số (PDF)", "Chưa ghi họ tên người lập", "Chưa ghi số điện thoại người lập", "Chưa ghi số báo cáo", "Chưa ghi ngày ký báo cáo" |
| 2 | Đọc mục **Chưa gửi được (2)** | Hai dòng: **Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.** và **Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận. Kỳ đó đã khóa: liên hệ Phòng 2 để được mở lại kỳ.** |
| 3 | Nhìn nút **Gửi Phòng 2 xác nhận** | Nút mờ, không bấm được. Ghi chữ **Còn 17 lỗi phải sửa** |

**2b. Khai hai việc còn thiếu và gửi số liệu nền.** Số liệu nền phải đã được gửi và Phòng 2 xác nhận. Hai việc có hạn năm 2026 còn thiếu là CHUNG-03 và CHUNG-05.

**Từ đợt 4, trước khi gửi phải khai phần 2 (dự án, nhà đất).** Trên thanh mục bấm **Dự án, nhà đất**. Ở khối **Nhà, đất dôi dư** tích **Đơn vị không có nhà, đất dôi dư**; ở khối **Dự án, công trình tồn đọng** tích **Đơn vị không có dự án, công trình tồn đọng**. Sẽ thấy dòng **Đơn vị đã khai: không có.** ở hai khối. Làm việc này trước hoặc sau khi khai hai việc ở bước 1 đều được, nhưng phải có trước bước 7. Có thể thay bằng cách thêm mục cho từng loại (Bài 4 của hướng dẫn đợt 4).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Vào **Số liệu nền**. Đọc khung kiểm tra | **Còn 2 việc năm 2026 chưa khai tình trạng: CHUNG-03, CHUNG-05.** Kèm hai dòng **Chưa nhập số tiền còn phải thu hồi...** và **Chưa nhập số đơn còn tồn...**. Kèm hai dòng **Chưa khai nhà, đất dôi dư: thêm mục hoặc đánh dấu Đơn vị không có.** và **Chưa khai dự án, công trình tồn đọng: thêm mục hoặc đánh dấu Đơn vị không có.** Khung ghi **Lỗi chặn gửi (5)** |
| 2 | Bấm **Việc của đơn vị**, bấm **CHUNG-03** | Trang chi tiết việc, có **Thời hạn gốc 30/09/2026** |
| 3 | Chọn **Chưa làm**. Ô **Lý do chậm (bắt buộc)** và **Ngày dự kiến hoàn thành (bắt buộc)** hiện ra. Gõ lý do "Chờ ý kiến cấp trên (mẫu)" và ngày **31/07/2027** | Ô lý do hiện đếm "/1.000 ký tự" |
| 4 | Bấm **Lưu** | Có dòng **Đã lưu tình trạng.** |
| 5 | Làm tương tự với **CHUNG-05** (thời hạn 31/12/2026) | Có dòng **Đã lưu tình trạng.** |
| 6 | Vào lại **Số liệu nền**. Gõ **0** vào ô **Số tiền còn phải thu hồi (triệu đồng)** và **2** vào ô **Số đơn còn tồn (đơn)**. Bấm **Lưu nháp** | Có dòng **Đã lưu nháp số liệu.** Khung kiểm tra ghi **Đã đủ điều kiện gửi.** |
| 7 | Bấm **Gửi số liệu nền**, rồi bấm nút **Gửi số liệu nền** trong hộp **Gửi số liệu nền?** | Hộp ghi "Sau khi gửi, không sửa được hai số cho tới khi Phòng 2 trả lại." Sau khi gửi: **Đã gửi số liệu nền.** |

Số 0 và ô trống khác nhau. Ô trống là "chưa có số liệu". Số 0 là số đã có.

**2c. Phòng 2 xác nhận số liệu nền.** Đăng nhập `canbo_mau1`, bấm **Chờ xác nhận**, bấm chip **Số liệu nền**. Tìm thẻ **Phường Mẫu 01**, bấm **Mở chi tiết**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp **Xác nhận?**. Sau đó có dòng **Đã xác nhận** và **Xác nhận lúc hh:mm 15/07/2027.**

**2d. Quản trị mở lại quý I.** Đăng nhập `quantri`, vào **Kỳ báo cáo** (xem Bài 11). Tìm thẻ **Quý I/2027**, bấm **Mở lại kỳ**. Trong hộp, gõ lý do "Bổ sung báo cáo quý I cho Phường Mẫu 01 (mẫu)" vào ô **Lý do mở lại (bắt buộc)**, rồi bấm **Mở lại kỳ**. Thẻ Quý I/2027 chuyển sang **Đang mở**. Đã đo: bấm **Mở lại kỳ** khi ô lý do trống thì hiện **Lỗi Ghi lý do mở lại.**, hộp vẫn mở và kỳ không mở lại.

**2e. Nhập báo cáo quý I.** Đăng nhập `phuong_mau01`, vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý I/2027**. Nhập theo các bước dưới đây.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc phần **Số liệu trong quý**. Có 12 dòng S01 đến S12. Mỗi dòng ghi mã, tên, **Đơn vị tính**, **Căn cứ** và **Ai báo**, ví dụ dòng S01 ghi "Đơn vị tính: Cuộc · Căn cứ: Ý 6, 7, 10" | Mỗi dòng có ô **Số** ghi đơn vị tính trong ngoặc (ví dụ **Số (Cuộc)**), và hộp **Chưa có số liệu**. Dòng có chữ **Quý trước: chưa có số** |
| 2 | Nhập: S01 **2**, S02 **0**, S03 **1**, S04 **0**, S05 **0**, S06 **0**, S07 **0**, S08 **0**, S09 **11**, S10 **0**, S11 **1** | Khối **Số hệ thống tự tính** ghi: **Còn phải thu hồi đầu quý 0 triệu đồng**, **Còn phải thu hồi cuối quý 0 triệu đồng**, **Tỷ lệ thu hồi Không phát sinh**, **Đơn tồn đầu quý 2 đơn**, **Đơn tồn cuối quý 12 đơn**, **Tỷ lệ giải quyết đơn 7,7%** |
| 3 | Tích hộp **Chưa có số liệu** ở S12. Ô **Lý do chưa có số liệu (bắt buộc)** hiện ra. Gõ "Buổi tiếp dân chưa tổng hợp xong (mẫu)" | Ô **Số** của S12 trống, hộp **Chưa có số liệu** được tích. Hộp ghi "Chọn khi chưa có số và ghi lý do bên dưới. Số 0 là số đã có, không chọn ô này." |
| 4 | Ở mục **Kết quả việc thường xuyên**, gõ vào ô của **CHUNG-03**: "Đã rà soát quy chế nội bộ trong quý (mẫu)." | Dòng CHUNG-03 chuyển từ **Chưa báo cáo** sang **Đã báo cáo**. Các việc khác vẫn **Chưa báo cáo** |
| 5 | Gõ vào **Khó khăn, vướng mắc**: "Khó khăn chung về thời gian tổng hợp số liệu (mẫu)." Gõ vào **Đề xuất, kiến nghị**: "Đề nghị Ban hướng dẫn thêm cách ghi số liệu (mẫu)." | Mỗi ô ghi bộ đếm, ví dụ "0/1.000 ký tự" |
| 6 | Ở **Số báo cáo và ngày ký**: ô **Số báo cáo** gõ **09-BC/PM01**; ô **Ngày ký** gõ **05/04/2027** | Không có lỗi ở hai ô này |
| 7 | Ở **Người lập**: **Họ tên người lập** gõ "Người lập (mẫu)"; **Số điện thoại** gõ **0001234511** | Không có lỗi ở hai ô này |
| 8 | Ở **Tệp báo cáo đã ký số**, bấm **Chọn tệp PDF**, chọn tệp `tep-minh-hoa.pdf` trong thư mục `nq04/mocks` | Dòng hiện **tep-minh-hoa.pdf** kèm dung lượng, và các nút **Tải tệp về**, **Xóa tệp** |
| 9 | Bấm **Lưu nháp** | Có dòng **Đã lưu nháp báo cáo.** Khung kiểm tra ghi **0 lỗi** |

Chưa gửi ở bài này. Làm Bài 3 và Bài 4 trước, rồi gửi ở **Bài 4, bước 5**. Sau khi gửi, đơn vị không sửa được báo cáo này. Muốn sửa, phải chờ Phòng 2 trả lại (Bài 6).

Để thấy số tự tính đổi ngay khi gõ, cần một báo cáo có quý trước đã được xác nhận. Bài 8 làm việc đó với quý II.

### Bài 3. Các trường hợp bị chặn

Đây là bộ kiểm tra của hệ thống. Mỗi trường hợp là một bước: sửa một ô, bấm **Lưu nháp**, đọc câu báo, rồi trả ô về giá trị cũ. Làm lại Bước 2 đến 9 của bài 2e trước khi thử, để báo cáo quý I trở về trạng thái đúng.

Thử trên **báo cáo quý I** của Phường Mẫu 01 trước khi gửi. Mỗi bước dưới đây sẽ thấy đúng câu ghi trong cột cuối.

| Bước | Làm gì | Sẽ thấy đúng câu này |
|---|---|---|
| 1 | Ô S01 gõ **-1**, bấm **Lưu nháp** | **S01: Không nhận số âm.** Nội dung không được lưu |
| 2 | Ô S01 gõ **1,5**, bấm **Lưu nháp** | **S01: Ô này chỉ nhận số nguyên, không có phần thập phân.** |
| 3 | Ô S01 gõ **abc**, bấm **Lưu nháp** | **S01: Số chưa đúng dạng. Ví dụ đúng: 1.234** (ô đếm). Ô tiền như S07 gõ **abc** báo **S07: Số chưa đúng dạng. Ví dụ đúng: 1.234,5** |
| 4 | S03 gõ **1**, S04 gõ **3**, bấm **Lưu nháp** | **S04 (3 người) lớn hơn S03 (1 người).** |
| 5 | S03 gõ **1**, S05 gõ **2**, bấm **Lưu nháp** | **S05 (2 người) lớn hơn S03 (1 người).** |
| 6 | S09 gõ **2**, S10 gõ **3**, bấm **Lưu nháp** | **S10 (3 đơn) lớn hơn S09 (2 đơn).** |
| 7 | S07 gõ **0**, S08 gõ **5**, bấm **Lưu nháp** | **Còn phải thu hồi cuối quý nhỏ hơn 0: đầu quý 0 + S07 0 − S08 5 = −5 triệu đồng.** |
| 8 | S11 gõ **15**, bấm **Lưu nháp** | **Đơn tồn cuối quý nhỏ hơn 0: đầu quý 2 + S09 11 − S11 15 = −2.** Khung kiểm tra ghi **1 lỗi · 0 cảnh báo**. Đơn vị không thấy cảnh báo số cao bất thường ở S11 |
| 9 | Xóa chữ ở S06, không tích **Chưa có số liệu**, bấm **Lưu nháp** | **S06 đang để trống. Nhập số (kể cả 0) hoặc chọn 'Chưa có số liệu' và ghi lý do.** |
| 10 | Xóa **Họ tên người lập**, bấm **Lưu nháp** | **Chưa ghi họ tên người lập.** |
| 11 | Ô **Số báo cáo** gõ **31**, bấm **Lưu nháp** | **Số báo cáo phải ghi đủ ký hiệu, ví dụ "31-BC/ĐU".** |
| 12 | Ô **Ngày ký** gõ **20/12/2026**, bấm **Lưu nháp** | **Ngày ký 20/12/2026 trước ngày đầu kỳ 01/01/2027.** |
| 13 | Ô **Ngày ký** gõ **16/07/2027**, bấm **Lưu nháp** | **Ngày ký 16/07/2027 sau ngày gửi 15/07/2027.** |
| 14 | Bấm **Xóa tệp**, rồi bấm **Xóa tệp** trong hộp **Xóa tệp báo cáo?**, rồi bấm **Lưu nháp** | **Chưa có tệp báo cáo đã ký số (PDF).** |
| 15 | Ô S12: tích **Chưa có số liệu**, ô **Lý do chưa có số liệu** gõ một dấu cách, bấm **Lưu nháp** | **S12 đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do.** Câu này hiện trong khung **Kiểm tra trước khi gửi**. Xóa dấu cách, gõ lý do thật để trở lại (Bài 2e, bước 3) |

Trả lại các ô về giá trị của Bài 2e (kể cả gắn lại tệp `tep-minh-hoa.pdf`). Khung kiểm tra phải ghi **0 lỗi**.

Điều cần biết:

- Câu báo về ô số hiện **ngay dưới ô đó** và trong khung **Kiểm tra trước khi gửi**. Khi có ô sai dạng (bước 1 đến 3), dòng **Chưa lưu được: còn ô ghi chưa đúng. Sửa ô báo lỗi rồi lưu lại.** hiện ra. Nội dung đang gõ vẫn được giữ trong bản nháp.
- Trường hợp số báo cáo đã dùng ở kỳ trước và tệp PDF giống hệt tệp đã gửi ở kỳ trước sẽ được thử ở Bài 6c, bước 3, và ở Bài 8, bước 5.

### Bài 4. Các cảnh báo vẫn cho gửi

Cảnh báo không chặn gửi. Hệ thống chỉ báo để Phòng 2 chú ý.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Trên báo cáo quý I, ô **Ngày ký** gõ **25/03/2027**, bấm **Lưu nháp** | Mục **Cảnh báo, vẫn gửi được (1)**, dòng **Báo cáo ký trước ngày cuối quý: số liệu có thể chưa đủ cả quý.** Khung ghi **0 lỗi · 1 cảnh báo**. Nút **Gửi Phòng 2 xác nhận** vẫn bấm được |
| 2 | Sửa **Ngày ký** lại **05/04/2027**, bấm **Lưu nháp** | Cảnh báo biến mất |
| 3 | Đăng nhập `xa_mau07`, vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý II/2027** | **Không** có dòng nào về số cao bất thường (S12). Cảnh báo này chỉ Phòng 2 và Lãnh đạo thấy (Bài 6, bước 2). Đơn vị không thấy số của đơn vị khác |
| 4 | Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, chip **Báo cáo quý**, chọn Kỳ **Quý II/2027**, mở thẻ **Sở Mẫu A** | Mục cảnh báo có dòng **S01 tăng mạnh so với quý trước: từ 2 cuộc thành 12 cuộc. Kiểm tra lại số này.** |
| 5 | Đăng nhập `phuong_mau01`, mở **Quý I/2027**, bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi Phòng 2 xác nhận** trong hộp | Hiện **Đã gửi Phòng 2. Chờ xác nhận.** Trạng thái **Đã gửi**. Từ đây quý I không sửa được cho tới khi Phòng 2 trả lại (Bài 6) |

Lưu ý về **giảm mạnh**: quý trước từ 10 trở lên mà quý này bằng 0 cũng tính là giảm mạnh. Đây là cách hệ thống hoạt động, không phải lỗi. Câu báo luôn ghi cả hai số.

Ghi chú: cảnh báo **Nộp sau hạn** không có chữ trong khung cảnh báo. Trên danh sách của Phòng 2, thẻ có dòng **Nộp sau hạn** (Bài 7).

Cảnh báo **thiếu minh chứng** (W3) xuất hiện khi có việc khai hoàn thành mà chưa có minh chứng. Cơ quan Mẫu D có việc UBND-04 như vậy. Đăng nhập `coquan_maud`, nộp báo cáo quý (Bài 13), khung kiểm tra ghi **Còn 1 việc khai hoàn thành nhưng thiếu minh chứng: UBND-04.**

### Bài 5. Điều kiện gửi

Một báo cáo quý chỉ gửi được khi:

1. Số liệu nền của đơn vị đã được Phòng 2 xác nhận (Bài 2b và 2c).
2. Báo cáo quý liền trước đã được Phòng 2 xác nhận.
3. Kỳ đang mở. Kỳ đã khóa thì không ai gửi, sửa hay xác nhận được gì thuộc kỳ đó.

Các câu báo khi chưa đạt:

| Tình huống | Sẽ thấy |
|---|---|
| Số liệu nền chưa được xác nhận | **Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.** |
| Báo cáo quý liền trước chưa được xác nhận, kỳ đó đã khóa | **Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận. Kỳ đó đã khóa: liên hệ Phòng 2 để được mở lại kỳ.** |
| Báo cáo quý liền trước chưa được xác nhận, kỳ đang mở | **Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận.** |
| Kỳ đã khóa, đơn vị mở báo cáo | Dòng **Kỳ này đã khóa.** Không có nút gửi |

Cách thử:

1. Đăng nhập `phuong_mau01` ngay sau khi nạp, mở **Quý II/2027**. Thấy dòng đầu tiên ở bảng trên (số liệu nền chưa xác nhận) và dòng thứ hai (quý I chưa xác nhận, kỳ đã khóa).
2. Sau khi Phòng 2 xác nhận số liệu nền (Bài 2c) và Quản trị mở lại quý I (Bài 2d), mở **Quý II/2027** lần nữa. Dòng số liệu nền biến mất. Dòng quý I là dòng thứ ba trong bảng.
3. Khi quý I đã được xác nhận (Bài 6, mục 6.0), dòng quý I biến mất, mục **Chưa gửi được** không còn. Nút **Gửi Phòng 2 xác nhận** vẫn mờ và ghi **Còn 17 lỗi phải sửa** cho tới khi nhập đủ báo cáo quý II (Bài 8).

Nếu gặp trường hợp kỳ trước đã khóa mà báo cáo chưa được xác nhận, liên hệ Quản trị để mở lại kỳ (Bài 2d và Bài 11).

### Bài 6. Phòng 2 xác nhận, trả lại và hủy xác nhận

Đăng nhập `canbo_mau1`. Thanh mục có **Chờ xác nhận** kèm số đếm. Bấm **Chờ xác nhận**, rồi bấm chip **Báo cáo quý**. Có các ô:

- **Kỳ báo cáo**: chọn quý I/2027 hoặc quý II/2027.
- **Trạng thái**: mặc định là **Đã gửi**. Chọn **Đã xác nhận** để xem báo cáo đã xác nhận.
- **Có dấu hiệu**: ô tích để chỉ hiện báo cáo có cảnh báo hoặc nộp sau hạn.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Chọn **Kỳ báo cáo**: **Quý II/2027**. Tích **Có dấu hiệu** | Chỉ còn các thẻ có dòng dấu hiệu: **Sở Mẫu A** (Tăng, giảm mạnh so với quý trước), **Xã Mẫu 07** (Số cao bất thường), **Phường Mẫu 02** (Ký trước ngày cuối quý), **Xã Mẫu 03** (Nộp sau hạn) |
| 2 | Bấm **Mở chi tiết** của **Xã Mẫu 07** | Trang có dòng **Đã gửi**, số báo cáo **24-BC/XM07**, và khối **Cảnh báo** ở cuối phần số, với dòng "S12: số 30 buổi cao bất thường so với các đơn vị cùng loại. Kiểm tra lại số này." |
| 3 | Đọc khối **Số hệ thống tự tính** | Các số tự tính của quý, ví dụ **Đơn tồn cuối quý 8 đơn** |
| 4 | Cuộn xuống khung **Thẩm định báo cáo quý**. Ô **Ý kiến trả lại (bắt buộc khi trả lại)** nằm ngay đó | Có hai nút: **Xác nhận** và **Trả lại** |

**6.0. Phòng 2 xác nhận quý I của Phường Mẫu 01 (cần cho Bài 8 và 9).** Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, bấm thẻ **Báo cáo quý**, mở **Phường Mẫu 01** ở **Quý I/2027**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp. Sẽ thấy **Đã xác nhận.**

**6a. Trả lại không có ý kiến.** Đăng nhập `canbo_mau1`, mở **Xã Mẫu 02**, quý II/2027 (đã gửi). Bấm **Trả lại** mà ô ý kiến để trống.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Trả lại** | Không có hộp hỏi. Dòng **Ghi ý kiến trả lại.** hiện ra. Báo cáo chưa bị trả lại |

**6b. Trả lại có ý kiến.** Gõ "Đề nghị ghi rõ số báo cáo và tệp đúng của kỳ này (mẫu)." vào ô ý kiến, rồi bấm **Trả lại**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Trả lại** | Hộp **Trả lại cho đơn vị?** ghi "Đơn vị sẽ thấy ý kiến và sửa rồi gửi lại." |
| 2 | Bấm **Trả lại** trong hộp | Dòng **Đã trả lại.** Báo cáo về trạng thái **Trả lại** |

**6c. Đơn vị thấy ý kiến và gửi lại.** Đăng nhập `xa_mau02` (mật khẩu đã đặt lại ở Phần A2). Vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý II/2027**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khối phía trên | Khối **Phòng 2 trả lại**, dòng **Ngày hh:mm dd/mm/yyyy.**, và ý kiến "Đề nghị ghi rõ số báo cáo và tệp đúng của kỳ này (mẫu)." |
| 2 | Đọc khối **Số hệ thống tự tính** | Các số tự tính hiện đầy đủ, ví dụ **Còn phải thu hồi đầu quý 40 triệu đồng**, vì quý I đã xác nhận |
| 3 | Ô **Số báo cáo** gõ **08-BC/XM02** (số của quý I), gắn tệp `tep-minh-hoa.pdf` (tệp này thay tệp đang có ở báo cáo), bấm **Lưu nháp** | **Số 8 đã dùng cho báo cáo quý I/2027, ký ngày 04/04/2027.** và **Tệp này giống hệt tệp đã gửi ở báo cáo quý I/2027. Chọn đúng tệp báo cáo của kỳ này.** Khung ghi **Lỗi chặn gửi (2)** |
| 4 | Gắn lại tệp `tep-minh-hoa.pdf`, sửa số báo cáo thành **21-BC/XM02** (số của chính kỳ này), bấm **Lưu nháp** | Chỉ còn lỗi tệp giống hệt: **Lỗi chặn gửi (1)**. Đổi tệp thành `tep-minh-hoa-2.pdf`, bấm **Lưu nháp** |
| 5 | Khung ghi **Lỗi chặn gửi (0)**. Bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi Phòng 2 xác nhận** trong hộp | **Đã gửi Phòng 2. Chờ xác nhận.** Số **21-BC/XM02** là số của chính kỳ này, nên không bị coi là trùng |

Ghi chú: sửa rồi gửi lại trong cùng một kỳ không bị coi là trùng số. Số báo cáo đã dùng ở **kỳ khác** của chính đơn vị thì bị chặn (bước 3).

**6d. Phòng 2 xác nhận lại rồi hủy xác nhận có lý do.** Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, bấm thẻ **Báo cáo quý**, mở **Xã Mẫu 02** ở **Quý II/2027**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp. Sau đó:

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Không điền lý do, bấm **Hủy xác nhận** | Ô **Lý do hủy xác nhận (bắt buộc)** đã hiện sẵn trên trang. Dòng **Ghi lý do hủy xác nhận.** hiện ra, báo cáo vẫn **Đã xác nhận** |
| 2 | Gõ "Cần kiểm lại tổng số trước khi xác nhận (mẫu)", bấm **Hủy xác nhận**, rồi bấm **Hủy xác nhận** trong hộp **Hủy xác nhận?** | Hộp ghi "Nội dung trở về trạng thái chờ xác nhận." Sau đó: **Chờ xác nhận**, trạng thái **Đã gửi**, và dòng **Phòng 2 đã hủy xác nhận ngày 15/07/2027. Lý do: Cần kiểm lại tổng số trước khi xác nhận (mẫu)** |

Đơn vị cũng thấy dòng lý do đó khi mở lại báo cáo (đăng nhập `xa_mau02`).

**6e. Không hủy được vì quý sau đã gửi.** Vẫn đăng nhập `canbo_mau1`, mở **Xã Mẫu 02** ở **Quý I/2027** (đã xác nhận, kỳ đang mở), điền lý do vào ô **Lý do hủy xác nhận (bắt buộc)** đã hiện sẵn trên trang, rồi bấm **Hủy xác nhận** và **Hủy xác nhận** trong hộp. Nếu ô lý do trống, máy hiện **Ghi lý do hủy xác nhận.**

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Làm các bước trên | Mục **Lỗi** có dòng **Không hủy xác nhận được vì đơn vị đã gửi báo cáo quý II/2027 dựa trên số này. Trả lại báo cáo đó trước.** Báo cáo quý I vẫn ở **Đã xác nhận** |

Câu này đúng với quy tắc số tồn: quý II đã gửi dựa trên số của quý I, nên không được hủy quý I trước. Muốn hủy, phải trả lại quý II trước (Bài 6a, 6b).

**6f. Hủy không được khi quý trước đã khóa.** Xem Bài 11 bước 6: kỳ đã khóa thì không còn nút **Hủy xác nhận** trên trang chi tiết.

Phòng 2 cũng có thể dùng ô **Có dấu hiệu** để tìm nhanh các báo cáo cần xem (bước 1 của bài này).

### Bài 7. Phòng 2 và đơn vị: nộp, nộp sau hạn, trả lại

Bài này cho thấy các dấu hiệu trên thẻ của Phòng 2.

| Thẻ | Dấu hiệu | Ý nghĩa |
|---|---|---|
| Xã Mẫu 07 (Quý II/2027) | **Số cao bất thường** | Một ô có số lớn hơn nhiều so với đơn vị cùng loại |
| Sở Mẫu A (Quý II/2027) | **Tăng, giảm mạnh so với quý trước** | Một ô thay đổi từ 5 lần trở lên so với quý I |
| Phường Mẫu 02 (Quý II/2027) | **Ký trước ngày cuối quý** | Ngày ký trước 30/06/2027 |
| Xã Mẫu 03 (Quý II/2027) | **Nộp sau hạn** | Gửi sau 10/07/2027 |
| Xã Mẫu 02, Phường Mẫu 01 (sau khi đã gửi lại) | **Nộp sau hạn** | Gửi sau 10/07/2027 |

Các dấu hiệu này không chặn gửi. Phòng 2 xem và quyết định.

### Bài 8. Báo cáo quý II: số tự tính đổi ngay khi gõ

Sau khi Phòng 2 xác nhận quý I của Phường Mẫu 01 (Bài 2e và Bài 6), đăng nhập `phuong_mau01`, vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý II/2027**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khối **Số hệ thống tự tính** ngay khi mở | **Còn phải thu hồi đầu quý 0 triệu đồng**, **Đơn tồn đầu quý 12 đơn** (lấy từ quý I đã xác nhận). Khối không còn ghi **Chưa tính được** |
| 2 | Nhập: S01 **3**, S02 **0**, S03 **1**, S04 **0**, S05 **0**, S06 **0**, S07 **2**, S08 **1**, S09 **0**, S10 **0**, S11 **2** | Khối tự tính đổi ngay: **Còn phải thu hồi cuối quý 1 triệu đồng**, **Tỷ lệ thu hồi 50,0%**, **Đơn tồn cuối quý 10 đơn**, **Tỷ lệ giải quyết đơn 16,7%** |
| 3 | Sửa S07 thành **5** | **Còn phải thu hồi cuối quý 4 triệu đồng**, **Tỷ lệ thu hồi 20,0%** |
| 4 | Sửa S07 lại thành **2**. Tích **Chưa có số liệu** ở S12, lý do "Buổi tiếp dân chưa tổng hợp xong (mẫu)" | S12 ghi **Chưa có số liệu.** |
| 5 | Điền người lập, số điện thoại, ngày ký **06/07/2027**, số báo cáo **09-BC/PM01** (đã dùng ở quý I), gắn tệp `tep-minh-hoa.pdf`, bấm **Lưu nháp** | Khung ghi: **Số 9 đã dùng cho báo cáo quý I/2027, ký ngày 05/04/2027.** và **Tệp này giống hệt tệp đã gửi ở báo cáo quý I/2027. Chọn đúng tệp báo cáo của kỳ này.** Nút gửi mờ |
| 6 | Sửa số báo cáo thành **10-BC/PM01**, bấm **Lưu nháp** | Chỉ còn lỗi tệp giống hệt: **Lỗi chặn gửi (1)** |
| 7 | Bấm **Xóa tệp**, rồi bấm **Xóa tệp** trong hộp **Xóa tệp báo cáo?**. Gắn tệp `tep-minh-hoa-2.pdf`, bấm **Lưu nháp** | Khung ghi **0 lỗi** và một cảnh báo **S09 giảm mạnh so với quý trước: từ 11 đơn thành 0 đơn. Kiểm tra lại số này.** |
| 8 | Bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi Phòng 2 xác nhận** trong hộp | Hộp ghi "Báo cáo có 1 cảnh báo, vẫn gửi được." Sau đó: **Đã gửi Phòng 2. Chờ xác nhận.** |

Ghi chú: ô trống ở khối tự tính được ghi là "tạm tính, vì S07 và S08 chưa có số liệu". Khi ô đã có số, dòng tạm tính biến mất.

Với mẫu số bằng 0 (ví dụ thu hồi đầu quý và thu hồi trong quý đều bằng 0), tỷ lệ ghi **Không phát sinh**, không hiện 0%.

### Bài 9. Bảo vệ chuỗi số tồn (quý I đã xác nhận, quý II đã gửi)

Đây là kiểm tra Phòng 2 không thể hủy quý I khi quý II đã gửi. Bài 6e đã thử việc này với Xã Mẫu 02. Với Phường Mẫu 01, đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, bấm thẻ **Báo cáo quý**, chọn **Kỳ báo cáo** là **Quý I/2027**, **Trạng thái** là **Đã xác nhận**, mở **Phường Mẫu 01**, điền lý do vào ô **Lý do hủy xác nhận (bắt buộc)** đã hiện sẵn trên trang, rồi bấm **Hủy xác nhận** và **Hủy xác nhận** trong hộp. Nếu ô lý do trống, máy hiện **Ghi lý do hủy xác nhận.**

Sẽ thấy: **Không hủy xác nhận được vì đơn vị đã gửi báo cáo quý II/2027 dựa trên số này. Trả lại báo cáo đó trước.**

### Bài 10. Hai báo cáo đã có sẵn của Cơ quan Mẫu B: Công an

Cơ quan Mẫu B có hai ô riêng của Công an. Đăng nhập `coquan_maub` (mật khẩu đã đặt lại ở Phần A2), vào **Báo cáo quý**, bấm **Mở báo cáo** của **Quý II/2027**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc dòng **CA1** | "CA1 Vụ án tham nhũng, lãng phí, tiêu cực khởi tố (Vụ án)" với giá trị **2 (quý trước: 1)** |
| 2 | Đọc dòng **CA2** | "CA2 Thông tin sai phạm của cán bộ, đảng viên chuyển Ủy ban Kiểm tra (Thông tin)" với giá trị **4** |

Hai ô này có đơn vị tính riêng: **Vụ án** và **Thông tin**. Không có ô nào trong hai ô này là tiền.

### Bài 11. Quản trị: kỳ báo cáo

Đăng nhập `quantri`. Trên thanh mục bấm **Quản trị**, rồi bấm **Kỳ báo cáo**. Trang có năm thẻ: thẻ **Số liệu nền đến 31/12/2026** và bốn thẻ quý. Mỗi thẻ ghi tên kỳ, hạn nộp, trạng thái và các nút.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc các thẻ (quý I đang mở vì đã mở lại ở Bài 2d) | Quý I/2027: **Đang mở**, nút **Sửa hạn nộp**, **Khóa kỳ**. Quý II/2027: **Đang mở**, nút **Sửa hạn nộp**, **Khóa kỳ**. Quý III và IV: **Chưa mở**, nút **Mở kỳ**. Thẻ **Số liệu nền đến 31/12/2026** nằm trên các thẻ quý |
| 2 | Ở thẻ **Quý II/2027**, bấm **Sửa hạn nộp**, gõ **30/06/2027**, bấm **Sửa hạn nộp** trong hộp | **Lỗi** và dòng **Hạn nộp phải sau ngày cuối kỳ 30/06/2027.** Hạn không đổi |
| 3 | Ở thẻ **Quý III/2027**, bấm **Mở kỳ**, đọc hộp, bấm **Hủy** | Hộp ghi **Mở kỳ: Quý III/2027** và "Đơn vị bắt đầu nhập và gửi báo cáo của kỳ này." Không có cảnh báo |
| 4 | Ở thẻ **Quý IV/2027**, bấm **Mở kỳ**, đọc hộp, bấm **Hủy** | Hộp có dòng **Cảnh báo**: "Quý III/2027 chưa mở. Mở quý IV/2027 trước thì số tồn đầu quý IV lấy từ quý gần nhất đã mở." Mở kỳ không bị chặn, chỉ có nhắc |
| 5 | Ở thẻ **Quý I/2027** (đang mở lại sau Bài 2d), bấm **Khóa kỳ** | Hộp ghi "Kỳ đã khóa thì không ai sửa, gửi hay xác nhận được gì thuộc kỳ này." Sau khi khóa: dòng **Đã khóa quý I/2027.** |
| 6 | Đăng nhập `xa_mau02`, mở **Quý I/2027**, rồi đăng nhập `canbo_mau1`, mở **Xã Mẫu 02** ở **Quý I/2027** | Đơn vị thấy **Kỳ này đã khóa.** Phòng 2 thấy chi tiết với nút **Tải tệp về** và không có nút **Hủy xác nhận** |
| 7 | Ở thẻ **Quý I/2027**, bấm **Mở lại kỳ**, để trống **Lý do mở lại (bắt buộc)**, bấm **Mở lại kỳ** trong hộp | Hiện **Lỗi** và dòng **Ghi lý do mở lại.** Hộp vẫn mở, kỳ không mở lại |
| 8 | Nhập lý do "Bổ sung báo cáo quý I (mẫu)", bấm **Mở lại kỳ** | Thẻ **Quý I/2027** về **Đang mở** |
| 9 | Bấm **Tạo kỳ quý**. Năm **2028**, Quý **Quý I**, Hạn nộp **10/04/2028**, bấm **Tạo kỳ quý** | Dòng **Đã tạo quý I/2028. Kỳ đang ở trạng thái chưa mở.** Có thẻ **Quý I/2028**. Nếu kỳ này đã được tạo ở một lần thử trước, máy báo **Quý I/2028 đã có trong danh sách.** Kỳ tự tạo không bị xóa theo dữ liệu mẫu, nên có thể bỏ qua bước này |
| 10 | Vào **Nhật ký** | Các dòng: **Khóa kỳ báo cáo**, **Tạo kỳ báo cáo**, **Gửi báo cáo quý**, **Xác nhận báo cáo quý**, **Trả lại báo cáo quý**, **Hủy xác nhận báo cáo quý**, **Mở lại kỳ báo cáo**. Trang đầu của nhật ký chỉ hiện 20 dòng: nếu chưa thấy đủ, lọc theo loại thao tác hoặc bấm **Sau** để sang trang. Nhật ký không ghi nội dung số liệu |

Ghi chú: sau bước 5, quý I đóng lại. Muốn Phường Mẫu 01 nộp quý I, cần mở lại (bước 7 và 8), như Bài 2d.

Quản trị **không** xem số liệu của đơn vị. Xem Bài 14.

### Bài 12. Đơn vị của Ban Nội chính: người nhập và người xác nhận phải khác nhau

Cơ quan Mẫu E là đơn vị của Ban. Khi Phòng 2 xác nhận báo cáo của chính Ban, phải có ô cam kết, và người lập không được trùng người xác nhận.

**12a. Khai việc và gửi số liệu nền.** Đăng nhập `coquan_maue`, vào **Việc của đơn vị**. Khai **CHUNG-01**, **CHUNG-02**, **CHUNG-03**, **CHUNG-05** theo cách Bài 2b bước 2 đến 5 (Chưa làm, lý do, ngày dự kiến). Trước đó, trên thanh mục bấm **Dự án, nhà đất**, tích **Đơn vị không có nhà, đất dôi dư** và **Đơn vị không có dự án, công trình tồn đọng** (Bài 4 của hướng dẫn đợt 4). Vào **Số liệu nền**, nhập **0** cho tiền và **3** cho đơn, bấm **Lưu nháp**, rồi **Gửi số liệu nền**.

**12b. Phòng 2 xác nhận số liệu nền với ô cam kết.** Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, chip **Số liệu nền**, mở **Cơ quan Mẫu E**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Xác nhận** mà không tích ô | Dòng **Lỗi** và dòng **Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau.** Ô cam kết có tên **Tôi không phải là người đã nhập nội dung này** |
| 2 | Tích ô cam kết, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp | **Đã xác nhận.** |

**12c. Ban gửi báo cáo quý I.** Quản trị mở lại quý I nếu đang khóa (Bài 11 bước 7 và 8). Đăng nhập `coquan_maue`, vào **Báo cáo quý**, mở **Quý I/2027**. Nhập giống Bài 2e (12 số; người lập **Cán bộ Phòng 2 (mẫu)**; số báo cáo **04-BC/CQE**; ngày ký **05/04/2027**; tệp `tep-minh-hoa.pdf`), bấm **Lưu nháp**, rồi bấm **Gửi Phòng 2 xác nhận** và **Gửi Phòng 2 xác nhận** trong hộp. Sẽ thấy **Đã gửi Phòng 2. Chờ xác nhận.**

**12d. Phòng 2 xác nhận không được.** Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, bấm thẻ **Báo cáo quý**, mở **Cơ quan Mẫu E** ở **Quý I/2027**. Người lập là người xác nhận nên không được xác nhận.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Xác nhận** mà không tích ô cam kết | Dòng **Lỗi** và dòng **Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau.** Trạng thái vẫn **Đã gửi** |
| 2 | Tích ô cam kết **Tôi không phải là người đã nhập nội dung này**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp **Xác nhận?** | Cùng dòng **Lỗi** như bước 1. Trạng thái vẫn **Đã gửi** |

Ghi chú: ô cam kết có ở mọi báo cáo quý của Ban Nội chính. Khi cả hai điều kiện đều thiếu, máy báo cùng một câu.

**12e. Phòng 2 trả lại, đơn vị đổi người lập, gửi lại.** Vẫn đăng nhập `canbo_mau1`, ghi ý kiến "Đề nghị ghi đúng họ tên người lập của báo cáo (mẫu)", bấm **Trả lại**, rồi bấm **Trả lại** trong hộp. Sẽ thấy **Đã trả lại.**

Đăng nhập `coquan_maue`, mở báo cáo quý I, đổi **Họ tên người lập** thành "Người lập (mẫu)", bấm **Lưu nháp** (khung ghi **0 lỗi**), rồi bấm **Gửi Phòng 2 xác nhận** và **Gửi Phòng 2 xác nhận** trong hộp. Sẽ thấy **Đã gửi Phòng 2. Chờ xác nhận.**

**12f. Phòng 2 xác nhận lại.** Đăng nhập `canbo_mau1`, mở báo cáo, tích ô cam kết, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp. Sẽ thấy **Đã xác nhận.** và **Xác nhận lúc hh:mm 15/07/2027, Cán bộ Phòng 2 (mẫu).** Đã đo: ngay sau khi bấm (300 ms, 1 giây, 3 giây) trạng thái vẫn là **Đã xác nhận**.

Ghi chú: báo cáo của đơn vị khác không có ô cam kết này. Ô cam kết chỉ có ở đơn vị của Ban.

### Bài 13. Đơn vị không nhập số (Cơ quan Mẫu D)

Cơ quan Mẫu D không có phần số. Đơn vị này vẫn có số báo cáo, người lập và tệp.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 0 | Đăng nhập `coquan_maud`, trên thanh mục bấm **Dự án, nhà đất**, tích **Đơn vị không có nhà, đất dôi dư** và **Đơn vị không có dự án, công trình tồn đọng** | Hai khối có dòng **Đơn vị đã khai: không có.** (Bài 4 của hướng dẫn đợt 4) |
| 1 | Đăng nhập `coquan_maud`, vào **Số liệu nền** | Phần 1 có bốn việc UBND. Khung ghi **Đã đủ điều kiện gửi.** |
| 2 | Bấm **Gửi số liệu nền**. Hộp ghi "Sau khi gửi, không sửa được phần đã khai cho tới khi Phòng 2 trả lại." Bấm **Gửi số liệu nền** trong hộp | **Đã gửi số liệu nền.** |
| 3 | Đăng nhập `canbo_mau1`, vào **Chờ xác nhận**, chip **Số liệu nền**, mở **Cơ quan Mẫu D**, bấm **Xác nhận**, rồi **Xác nhận** trong hộp | **Đã xác nhận.** |
| 4 | Đăng nhập `coquan_maud`, vào **Báo cáo quý**, mở **Quý I/2027** | Trang **không có** phần **Số liệu trong quý** và **Số hệ thống tự tính**. Có phần **Kết quả việc thường xuyên** với UBND-01, UBND-03, UBND-04, UBND-05, UBND-06, UBND-07, UBND-08, UBND-09 |
| 5 | Ở **Kết quả việc thường xuyên**, gõ vào ô UBND-01 "Đã triển khai đủ các nội dung trong quý (mẫu)." Điền **Số báo cáo** **11-BC/CQD**, **Ngày ký** **05/04/2027**, **Họ tên người lập**, **Số điện thoại**, gắn `tep-minh-hoa.pdf`, bấm **Lưu nháp** | Khung ghi **0 lỗi · 1 cảnh báo**, cảnh báo **Còn 1 việc khai hoàn thành nhưng thiếu minh chứng: UBND-04.** |
| 6 | Bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi Phòng 2 xác nhận** trong hộp | **Báo cáo có 1 cảnh báo, vẫn gửi được.** Sau đó: **Đã gửi Phòng 2. Chờ xác nhận.** |
| 7 | Đăng nhập `coquan_maud`, mở **Quý II/2027** trước khi Phòng 2 xác nhận quý I | Khung kiểm tra ghi **Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận.** |
| 8 | Đăng nhập `canbo_mau1`, xác nhận báo cáo quý I của Cơ quan Mẫu D, rồi mở lại **Quý II/2027** của đơn vị | **Đã xác nhận.** Dòng chưa gửi được ở bước 7 không còn |

Bước 1 đến 3 là số liệu nền của đơn vị không nhập số. Đơn vị này vẫn cần số liệu nền đã xác nhận để gửi báo cáo quý.

### Bài 14. Quyền truy cập và nhật ký

| Bước | Đăng nhập hoặc làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đăng nhập `lanhdao_mau1`, vào **Hồ sơ đơn vị**, mở **Phường Mẫu 01** | Có phần **Báo cáo quý**. **Không có** nút **Xác nhận**, **Trả lại**, **Hủy xác nhận** |
| 2 | Đăng nhập `quantri`, vào **Hồ sơ đơn vị**, mở **Phường Mẫu 01**. Đọc số cuối địa chỉ trên thanh địa chỉ và ghi lại (số này đổi mỗi lần nạp lại dữ liệu mẫu) | Chỉ thấy **Thông tin đơn vị**: tên, loại, mục việc riêng, biểu số riêng. **Không thấy** phần báo cáo quý, số liệu hay tệp |
| 3 | Đăng nhập `xa_mau01`, gõ địa chỉ `/don-vi/` cộng số đã ghi ở bước 2 (số của **Phường Mẫu 01**) trên thanh địa chỉ | Trang **Không tìm thấy trang**. Không thấy hồ sơ đơn vị khác |
| 4 | Đăng nhập `canbo_mau1` (Phòng 2 xem được mọi tệp), gõ địa chỉ `/api/tep/30` trên thanh địa chỉ, rồi Enter | Máy tải về một tệp PDF (tên **tep-minh-hoa-2.pdf**). Nếu máy báo **Không tìm thấy tệp.**, gõ `/api/tep/60`, rồi `/api/tep/90`, cho đến khi tải được tệp. Mỗi lần xóa dữ liệu mẫu và nạp lại, số tăng thêm 30. Ghi lại số tải được và dùng số đó ở bước 5 và 7 |
| 5 | Đăng nhập `coquan_maud`, gõ địa chỉ `/api/tep/` cộng số ghi ở bước 4 (tệp của một đơn vị khác) | Máy báo **Không tìm thấy tệp.** Không mở được tệp của đơn vị khác |
| 6 | Không đăng nhập. Gõ địa chỉ `http://localhost:3005/bao-cao-quy` | Máy chuyển về trang **Đăng nhập** |
| 7 | Không đăng nhập. Gõ địa chỉ `/api/tep/` cộng số ghi ở bước 4 | Trang trả về chữ "Chưa đăng nhập hoặc phiên làm việc đã hết." Không tải được tệp |
| 8 | Đăng nhập `quantri`, vào **Kỳ báo cáo**, bấm **Nhật ký** | Có các dòng **Gửi báo cáo quý**, **Xác nhận báo cáo quý**, **Trả lại báo cáo quý**, **Hủy xác nhận báo cáo quý**, **Mở lại kỳ báo cáo**, **Khóa kỳ báo cáo**, **Tạo kỳ báo cáo** |

Ghi chú: bước 5 và 7 dùng địa chỉ kiểu `/api/tep/...`, số lấy ở bước 4. Địa chỉ này trả về lỗi khi không có quyền, không trả tệp. Người có quyền (đơn vị chủ, Phòng 2, Lãnh đạo) tải được tệp bằng nút **Tải tệp về** trên giao diện. Quản trị không xem được tệp.

---

## Phần C. Chưa có ở đợt này

- Tổng hợp và biểu đồ báo cáo quý, xuất Excel và Word báo cáo quý: có từ bản đợt 5, xem Hướng dẫn đợt 5. Bản đợt 3 không có.
- Sao lưu và phục hồi tự động (đợt 6).
- Trang sửa ngưỡng cảnh báo (đợt 6). Hiện ngưỡng là ngưỡng mặc định.
- Kiểm tra chữ ký số trong tệp PDF. Hệ thống không kiểm chữ ký số, chỉ kiểm tệp và số báo cáo.
- Đơn vị VPTU-01 (Văn phòng Tỉnh ủy). Dữ liệu mẫu không có đơn vị này.
- Thử trên máy Windows thật.

---

## Phần D. Những điều đã tự chọn ở đợt này, cần anh chị quyết

Các điểm dưới đây kiến trúc chưa nói rõ, người viết đã chọn cách làm và đang chờ anh chị xác nhận.

1. Muốn gửi báo cáo quý thì báo cáo quý liền trước phải đã được xác nhận, ngoài điều kiện số liệu nền đã xác nhận.
2. Ô đang "chưa có số liệu" được coi là 0 khi tính số tồn, kết quả ghi "tạm tính".
3. Đơn vị tính của 8 số riêng do Ban đặt: vụ án, thông tin, triệu đồng.
4. Cảnh báo tăng giảm 5 lần chỉ xét khi số lớn hơn trong hai quý từ 10 trở lên. Quý trước từ 10 trở lên mà quý này bằng 0 là giảm mạnh.
5. Tệp PDF trùng chỉ dò trong phạm vi một đơn vị.
6. Kết quả việc thường xuyên không bắt buộc. Việc không ghi kết quả là "Chưa báo cáo".
7. Hệ thống không kiểm chữ ký số trong tệp PDF.
8. Ngày giả lập 15/07/2027 chỉ có hiệu lực khi còn dữ liệu mẫu.
9. Việc "mỗi năm" xuất hiện trong báo cáo quý IV.
10. Bốn kỳ quý năm 2027 được tạo sẵn ở trạng thái chưa mở. Quản trị mở từng kỳ.
11. Cảnh báo "Số cao bất thường" chỉ Phòng 2 và Lãnh đạo thấy; đơn vị không thấy (Bài 4 bước 3).
12. Mở kỳ không theo thứ tự chỉ được nhắc, không bị chặn. Mở một quý cũ sau khi quý sau đã xác nhận thì số đầu quý của quý sau đổi theo (Bài 11 bước 4).
13. Đơn vị lỡ một quý đã khóa thì không gửi được quý sau cho tới khi Quản trị mở lại kỳ đó để nộp bù (Bài 2d, Bài 11 bước 7).
14. Lý do mở lại kỳ và lý do hủy xác nhận chỉ giữ lần gần nhất.

---

## Phần E. Kết quả thử

Đánh dấu **Đạt** hoặc **Chưa đạt**. Nếu chưa đạt, ghi bước nào và thấy gì.

| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú |
|---|---|---|---|---|
| 1 | Ngày giả lập và các kỳ | ☐ | ☐ | |
| 2 | Đơn vị nhập báo cáo quý | ☐ | ☐ | |
| 3 | Các trường hợp bị chặn | ☐ | ☐ | |
| 4 | Các cảnh báo vẫn cho gửi | ☐ | ☐ | |
| 5 | Điều kiện gửi | ☐ | ☐ | |
| 6 | Phòng 2 xác nhận, trả lại, hủy | ☐ | ☐ | |
| 7 | Dấu hiệu trên thẻ của Phòng 2 | ☐ | ☐ | |
| 8 | Số tự tính đổi ngay khi gõ | ☐ | ☐ | |
| 9 | Chuỗi số tồn không cho hủy | ☐ | ☐ | |
| 10 | Cơ quan Mẫu B: ô CA1, CA2 | ☐ | ☐ | |
| 11 | Quản trị: kỳ báo cáo | ☐ | ☐ | |
| 12 | Đơn vị của Ban: cam kết và người lập | ☐ | ☐ | |
| 13 | Đơn vị không nhập số (Cơ quan Mẫu D) | ☐ | ☐ | |
| 14 | Quyền truy cập và nhật ký | ☐ | ☐ | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả mười bốn bài   ☐ Chưa đạt (ghi ở trên)
