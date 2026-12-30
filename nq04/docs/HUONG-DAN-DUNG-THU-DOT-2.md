# Hướng dẫn tự thử bản dùng thử, đợt 2

Tài liệu này dành cho người thử. Mục đích là tự kiểm các chức năng của đợt 2 với **dữ liệu mẫu**: việc của đơn vị, số liệu nền, xác nhận của Phòng 2, tệp PDF và bản nháp.

**Ngày giả lập:** hướng dẫn này nay dùng **ngày giả lập 15/07/2027** (bản thử đặt `NGAY_GIA_LAP=2027-07-15`, xem [Hướng dẫn tự thử đợt 3](HUONG-DAN-DUNG-THU-DOT-3.md), Phần A). Các câu "sẽ thấy" dưới đây đã được đối chiếu với ngày này.

**Trước khi bắt đầu:** nếu vừa làm bản hướng dẫn kia (hoặc đã bấm thử lung tung): đăng nhập `quantri`, vào **Quản trị**, mục **Dữ liệu mẫu**, bấm **Xóa toàn bộ dữ liệu mẫu**, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp. Sau đó đóng cửa sổ **chay.bat**, bấm đúp **nap-du-lieu-mau.bat** (gõ **C**), rồi bấm đúp **chay.bat** để mở lại. Mật khẩu thử sẽ đổi, hãy ghi lại bảng mới. Ở ngày giả lập này, các việc hạn 31/12/2026 đã quá hạn. Chỉ trước 31/12/2026 (ngày thật) các việc đó mới còn hạn.

**Lưu ý:**

- Chỉ thử trên **bản thử** (cổng 3005, địa chỉ `http://localhost:3005`), không thử trên bản chính.
- Dữ liệu mẫu chỉ có tên giả như "Xã Mẫu 01". Không nhập tên đơn vị thật, tên người thật hay số liệu thật.
- **Không nhập hoặc tải lên tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo, kể cả khi dùng thử.** Khi thử tải tệp, chỉ dùng một tệp PDF nhỏ bất kỳ không có nội dung thật.
- Các bước dưới đây đã được đi lại trên máy chủ thử và trình duyệt, trừ những chỗ ghi rõ là chưa thử trong từng bài. Tuy vậy, **chưa thử trên máy Windows thật**. Phần cài đặt và chạy xem ở [Hướng dẫn cài đặt và chạy hệ thống](HUONG-DAN-CAI-DAT.md).
- Thử theo thứ tự các bài, từ đầu. Một số bài dùng cùng tài khoản và cùng việc; bảng dưới đây ghi rõ tình trạng ban đầu của từng việc.

---

## Phần A. Chuẩn bị

1. Cài đặt, nạp dữ liệu mẫu và khởi động bản thử theo [Hướng dẫn cài đặt và chạy hệ thống](HUONG-DAN-CAI-DAT.md), Phần 6. Nạp bằng `nap-du-lieu-mau.bat`, gõ C.
2. Khi nạp xong, máy in ra màn hình **sáu tài khoản đơn vị và hai tài khoản của Ban**, tổng cộng tám tài khoản. **Ghi lại mật khẩu ngay**, vì mật khẩu chỉ hiện một lần. Lần đăng nhập đầu của mỗi tài khoản phải đổi mật khẩu. Sau khi đổi, dùng mật khẩu mới.
3. Mở trình duyệt, vào `http://localhost:3005`.

**Đặt lại mật khẩu cho tài khoản không có mật khẩu in ra (nhóm 2).** Đăng nhập `quantri`, vào **Quản trị** → **Tài khoản**. Gõ tên đăng nhập vào ô **Tìm tên đăng nhập, đơn vị, họ tên**, bấm **Đặt lại mật khẩu** ở dòng đó, rồi bấm **Đặt lại mật khẩu** trong hộp xác nhận. Máy hiện **Mật khẩu tạm** một lần. Ghi lại, rồi bấm **Đã ghi lại, ẩn mật khẩu**.

### Bảng tài khoản thử và tình trạng ban đầu

Nhóm 1 có mật khẩu in ra. Nhóm 2 cần đặt lại như trên. Tình trạng dưới đây là tình trạng **sau khi nạp dữ liệu mẫu**, trước khi ai thao tác.

Quy tắc nhãn khi việc đã qua hạn mà chưa làm:

- Việc **chưa có bản ghi nào** (chưa ai khai tình trạng) và đã qua hạn: nhãn là **Chưa có số liệu, đã qua thời hạn**, nằm ở mục **Cần xử lý trước**.
- Việc **đã khai "Chưa làm"** và đã qua hạn: nhãn là **Quá hạn, chưa làm**, cũng ở mục **Cần xử lý trước**.

| Tài khoản | Đơn vị | Nhóm | Tình trạng ban đầu của việc và số liệu | Dùng ở bài |
|---|---|---|---|---|
| `xa_mau01` | Xã Mẫu 01 | 1 | CHUNG-01, CHUNG-02 **Hoàn thành đúng hạn**; CHUNG-03 **Hoàn thành chậm**; CHUNG-05 **Quá hạn, đang làm** (có lý do chậm ghi sẵn). Số liệu nền **Đã xác nhận** | 2, 7, 11 |
| `phuong_mau01` | Phường Mẫu 01 | 1 | CHUNG-01, CHUNG-02 **Hoàn thành đúng hạn**. Số liệu nền **chưa lưu lần nào** | 6, 9 |
| `so_maua` | Sở Mẫu A | 1 | CHUNG-01 **Hoàn thành đúng hạn**; CHUNG-02 **Quá hạn, đang làm**; CHUNG-03 **Chờ xác nhận**, đề nghị "Không phát sinh"; CHUNG-05 **Hoàn thành đúng hạn** | 1, 2 |
| `coquan_maua` | Cơ quan Mẫu A | 1 | CHUNG-01 **Chờ xác nhận**, đề nghị hoàn thành, có tệp; CHUNG-02 **Hoàn thành đúng hạn**; BTC-01 **Hoàn thành chậm**; BTC-02 **Quá hạn, đang làm**; CHUNG-03, CHUNG-05, BTC-03, BTC-04 **Cần xử lý trước**, nhãn **Chưa có số liệu, đã qua thời hạn** | 2 |
| `coquan_maud` | Cơ quan Mẫu D | 1 | Chỉ có việc nhóm UBND. UBND-02 **Hoàn thành đúng hạn**; UBND-03 **Quá hạn, chưa làm**; UBND-04 **Chờ xác nhận**, đề nghị hoàn thành, **thiếu minh chứng**; UBND-08 **Chờ xác nhận**, đề nghị "Không phát sinh" | 2, 3, 5 |
| `coquan_maue` | Cơ quan Mẫu E | 1 | BCD-04 và BNC-01 **Hoàn thành đúng hạn**; BNC-02 **Quá hạn, đang làm**, bị Phòng 2 **trả lại** (nằm ở "Cần xử lý trước"); CHUNG-01, 02, 03, 05 **Cần xử lý trước**, nhãn **Chưa có số liệu, đã qua thời hạn** | 2, 8 |
| `canbo_mau1` | Cán bộ Phòng 2 | 1 | Thẩm định: mục **Chờ xác nhận**, **Số liệu**, **Hồ sơ đơn vị**, **Danh mục nhiệm vụ** (đợt 5 thêm **Số liệu**) | 1, 5, 8, 11, 13 |
| `lanhdao_mau1` | Lãnh đạo Ban | 1 | Chỉ xem: **Tổng quan**, **Số liệu**, **Hồ sơ đơn vị**, **Danh mục nhiệm vụ** (đợt 5 thêm **Số liệu**) | 1, 11 |
| `xa_mau02` | Xã Mẫu 02 | 2 | CHUNG-01 **Đang làm**, **thiếu bản kế hoạch** PDF; CHUNG-02 **Quá hạn, chưa làm**; CHUNG-03 **Hoàn thành đúng hạn**; CHUNG-05 **Quá hạn, chưa làm** (có lý do chậm ghi sẵn), chưa chọn tình trạng nào khác | 4, 13 |
| `xa_mau05` | Xã Mẫu 05 | 2 | CHUNG-01 **Hoàn thành**, bằng dấu "Gửi theo đường văn bản mật"; CHUNG-02 **Hoàn thành**, chỉ có tệp. Số liệu nền **Đã gửi** | 4 |
| `xa_mau06` | Xã Mẫu 06 | 2 | CHUNG-01 **Chờ xác nhận** có tệp; CHUNG-02 **Chờ xác nhận** thiếu minh chứng. Số liệu nền **bị trả lại** | (xem Phần C) |
| `xa_mau03` | Xã Mẫu 03 | 2 | CHUNG-01 **Hoàn thành đúng hạn**; CHUNG-02 **Không phát sinh** (đã xác nhận); CHUNG-03 **Quá hạn, chưa làm**; CHUNG-05 **Chờ xác nhận**, đề nghị hoàn thành | (xem Phần C) |
| `xa_mau04` | Xã Mẫu 04 | 2 | Số liệu nền ở trạng thái **nháp** | 9 |
| `xa_mau07` | Xã Mẫu 07 | 2 | CHUNG-01 **Hoàn thành đúng hạn**; CHUNG-02 **bị trả lại** và đang quá hạn; CHUNG-03 **Quá hạn, đang làm**; CHUNG-05 **Không phát sinh** | (xem Phần C) |
| `xa_mau08`, `xa_mau09`, `phuong_mau03` | Các đơn vị này | 2 | Có việc, nhưng chưa có số liệu nào và chưa có số liệu nền nào: để thấy "Chưa có số liệu" | (xem Phần C) |
| `coquan_mauf` | Cơ quan Mẫu F | 2 | MTTQ-02 **Đang làm**, hạn 31/12/2027 (việc còn hạn lâu dài) | (xem Phần C) |

Không ghi mật khẩu vào bất kỳ đâu.

---

## Phần B. Các bài thử

Mỗi bài có: **đăng nhập bằng** tài khoản nào, **bấm gì**, và **kết quả đúng là gì**. Nhãn nút và nhãn ô nhập lấy đúng theo màn hình. Đánh dấu đạt hoặc chưa đạt ở Phần D.

### Bài 1. Danh mục đủ 79 nhiệm vụ

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `canbo_mau1`. Đổi mật khẩu lần đầu nếu được hỏi | Thanh mục có **Tổng quan**, **Chờ xác nhận**, **Số liệu** (từ đợt 5), **Hồ sơ đơn vị**, **Dự án, nhà đất**, **Danh mục nhiệm vụ** |
| 2 | Bấm **Danh mục nhiệm vụ** | Trang có dòng **Có 79 nhiệm vụ trong 14 nhóm.** Các nhóm nằm ngay trên trang, mỗi nhóm là một bảng. Không cần bấm để mở |
| 3 | Xem nhóm **Việc chung** | Bảng có các mã CHUNG-01 đến CHUNG-10. CHUNG-01 có thời hạn **30/06/2026** (hai chữ số, đúng dạng) |
| 4 | Tìm dòng CHUNG-02 | Cột **Cần nộp** ghi: "Danh mục từng mục (dự án tồn đọng và nhà, đất dôi dư)" |
| 5 | Bấm **Đăng xuất**. Đăng nhập `lanhdao_mau1`, bấm **Danh mục nhiệm vụ** | Trang có dòng **Có 79 nhiệm vụ trong 14 nhóm.** Không có nút sửa nào |
| 6 | Bấm **Đăng xuất**. Đăng nhập `xa_mau01` | Thanh mục chỉ có **Việc của đơn vị**, **Số liệu nền**, **Dự án, nhà đất** và **Báo cáo quý**. Không có **Danh mục nhiệm vụ**|

### Bài 2. Mỗi loại đơn vị chỉ thấy việc của mình

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `xa_mau01`, bấm **Việc của đơn vị** | Mục **Cần xử lý trước (1)** có CHUNG-05 (**Quá hạn, đang làm**). Mục **Đã hoàn thành (3)** có CHUNG-01, CHUNG-02, CHUNG-03. Không có việc của nhóm BCD, BNC hay UBND |
| 2 | Xem phần cuối trang | Có dòng **Việc mỗi quý** với **Việc mỗi quý: 7 việc, chỉ xem**, bảng CHUNG-03, CHUNG-04, CHUNG-06 đến CHUNG-10, và liên kết **Ghi kết quả trong Báo cáo quý**. Liên kết này dẫn tới báo cáo quý đang mở (bài thử đợt 3)|
| 3 | Bấm **Đăng xuất**. Đăng nhập `coquan_maud` | Chỉ có việc nhóm UBND: UBND-02, UBND-03, UBND-04, UBND-08 ở các mục có thời hạn, và các việc UBND khác ở **Việc mỗi quý** và **Việc mỗi năm**, chỉ xem. **Không có việc CHUNG** |
| 4 | Bấm **Đăng xuất**. Đăng nhập `coquan_maue` | Có CHUNG-01, CHUNG-02, CHUNG-03 (ở **Cần xử lý trước**), CHUNG-05, cùng BCD-04, BNC-01, BNC-02 |

Ghi chú: trang **Việc của đơn vị** có bộ lọc **Tất cả / Việc chung / Việc riêng** khi đơn vị có việc riêng (ví dụ Cơ quan Mẫu D, E). Xã và phường không có việc riêng nên không có bộ lọc này.

### Bài 3. Việc quá hạn tự hiện

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `coquan_maud`, bấm **Việc của đơn vị** | Việc **UBND-03** (hạn 30/09/2026) nằm ở mục **Cần xử lý trước**, với chữ **Quá hạn, chưa làm** (vì việc này đã được khai "Chưa làm") |
| 2 | Bấm vào UBND-03 | Trong khung cập nhật, ô **Lý do chậm (bắt buộc)** đã có sẵn chữ "Chờ kết quả họp (mẫu)". Ô **Ngày dự kiến hoàn thành (bắt buộc)** đã có ngày 14/08/2027, cách ngày nạp dữ liệu 30 ngày. Dưới các ô có dòng: "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo." |

Ghi chú: việc quá hạn không cần bấm gì để hiện. Máy tính lại mỗi lần mở trang. Nếu bạn sửa ngày dự kiến, phải nhập một ngày từ hôm nay trở đi.

### Bài 4. Kế hoạch chỉ có số, ngày mà không có bản PDF thì không gửi được

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `xa_mau02` (đặt lại mật khẩu trước, xem Phần A). Bấm **Việc của đơn vị** | Mục **Cần xử lý trước** có CHUNG-01 với chữ **Thiếu bản kế hoạch** |
| 2 | Bấm CHUNG-01. Trong ô **Tình trạng**, chọn **Hoàn thành**. Nhập **Ngày xong thực tế** (ví dụ 20/12/2026). Ô **Lý do chậm (bắt buộc)** hiện ra vì việc xong sau hạn | Các ô hiện ra đúng như trên, gồm **Gắn tệp PDF** và **Lý do chậm (bắt buộc)** |
| 3 | Bấm **Gửi Phòng 2 xác nhận** | Máy **không** mở hộp hỏi. Ngay trên trang hiện câu: "Chưa có bản PDF của kế hoạch nên chưa gửi xác nhận được. Tải bản PDF lên, hoặc đánh dấu 'Gửi theo đường văn bản mật' nếu kế hoạch là văn bản mật." Việc vẫn ở trạng thái cũ |
| 4 | Bấm **Đăng xuất**. Đăng nhập `xa_mau05`, bấm **Việc của đơn vị**, mở CHUNG-01 | Việc **Hoàn thành** có minh chứng **Gửi theo đường văn bản mật**. Đây là cách hợp lệ để một kế hoạch mật được chấp nhận |

### Bài 5. Gửi, xác nhận, trả lại, hủy xác nhận

Bài này dùng hai người: một đơn vị và một cán bộ Phòng 2.

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `coquan_maud`, bấm **Việc của đơn vị**, mở **UBND-08** | Việc ở trạng thái **Chờ xác nhận**, có chữ "đề nghị: không phát sinh" và lý do đã ghi |
| 2 | Bấm **Đăng xuất**. Đăng nhập `canbo_mau1`, bấm **Chờ xác nhận** | Danh sách có thẻ UBND-08 của Cơ quan Mẫu D, nút **Mở chi tiết** |
| 3 | Bấm **Mở chi tiết** của UBND-08, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp hỏi "Xác nhận?" | Hiện **Xác nhận?** với dòng "Nội dung đơn vị gửi sẽ được ghi là đã xác nhận." Sau khi xác nhận, trạng thái chuyển thành **Không phát sinh**. Việc không còn ở danh sách chờ |
| 4 | Bấm **Đăng xuất**. Đăng nhập lại `canbo_mau1`, bấm **Hồ sơ đơn vị**. Trong ô **Tìm theo tên đơn vị**, gõ **Cơ quan Mẫu D** (danh sách có 23 đơn vị, mỗi trang 20 đơn vị, nên đơn vị này có thể nằm ở trang 2; dùng ô tìm cho nhanh), bấm vào tên đơn vị, rồi bấm UBND-08 | Trong chi tiết việc có nút **Hủy xác nhận**. Ô **Lý do hủy xác nhận (bắt buộc)** đã hiện sẵn ngay trên trang. Nếu bấm **Hủy xác nhận** khi ô còn trống, dưới ô hiện: "Ghi lý do hủy xác nhận." |
| 5 | Điền lý do, rồi bấm **Hủy xác nhận** lần nữa, và bấm **Hủy xác nhận** trong hộp "Hủy xác nhận?" | Trang báo **Đã hủy xác nhận.** Việc quay về **Chờ xác nhận**, kèm chữ "đề nghị: không phát sinh". Lý do vừa nhập được lưu: Phòng 2 và đơn vị đều thấy dòng **Phòng 2 đã hủy xác nhận ngày 15/07/2027. Lý do: ...** |
| 6 | Bấm **Đăng xuất**. Đăng nhập `coquan_maud`, mở **UBND-04** | Việc đang **Chờ xác nhận**, có chữ **Thiếu minh chứng** |
| 7 | Đăng nhập `canbo_mau1`, bấm **Chờ xác nhận**, mở UBND-04 (bấm **Mở chi tiết**), xem nút **Xác nhận** | Nút **Xác nhận** **mờ, không bấm được**: việc chưa có minh chứng. Phòng 2 không xác nhận được hoàn thành khi chưa có minh chứng |
| 8 | Vẫn ở UBND-04, để trống ô **Ý kiến trả lại (bắt buộc khi trả lại)**, bấm **Trả lại** | Không có hộp hỏi. Dưới ô hiện dòng **Ghi ý kiến trả lại.** Việc chưa bị trả lại |
| 9 | Gõ ý kiến vào ô ý kiến (ví dụ "Bổ sung minh chứng (thử)"), bấm **Trả lại**, rồi bấm **Trả lại** trong hộp "Trả lại cho đơn vị?" | Trang báo **Đã trả lại.** Việc về **Quá hạn, đang làm**, kèm mục **Ý kiến đã trả lại** |
| 10 | Đăng nhập `coquan_maud`, bấm **Việc của đơn vị** | UBND-04 nằm trong **Cần xử lý trước**, có chữ **Phòng 2 trả lại** và mục ý kiến |

Ghi chú: dưới các ô **Lý do chậm**, **Lý do không phát sinh**, **Ý kiến trả lại** và **Lý do hủy xác nhận** đều có dòng cảnh báo "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo." Đây là nhắc nhở, không phải lỗi.

### Bài 6. Số liệu nền: ô trống khác số 0, nhập số đúng dạng

Dùng `phuong_mau01`. Trang là **Số liệu nền**. Phần 3 "Hai số đến 31/12/2026" có hai ô: **Số tiền còn phải thu hồi (triệu đồng)** và **Số đơn còn tồn (đơn)**.

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 0 | Mở **Số liệu nền** | Đầu trang có dòng **Hạn nộp 15/03/2027, đã quá 122 ngày** (số ngày tính theo ngày mở trang, ngày 15/07/2027) |
| 1 | Để trống cả hai ô, bấm **Lưu nháp** | Hiện **Đã lưu nháp số liệu.** Hai ô vẫn trống. Trống khác với số 0: trống nghĩa là chưa có số liệu |
| 2 | Nhập **1.234,5** vào ô số tiền và **12** vào ô số đơn, bấm **Lưu nháp** | Hiện **Đã lưu nháp số liệu.** Số giữ đúng **1.234,5** |
| 3 | Sửa ô số tiền thành **1,234.5** (kiểu viết sai). Trước khi bấm gì, dòng **Có nội dung chưa lưu. Bấm 'Lưu nháp' để kiểm tra lại.** hiện ra. Bấm **Lưu nháp** | Dưới ô hiện câu: "Số chưa đúng dạng. Ví dụ đúng: 1.234,5" |
| 4 | Sửa lại thành **1.234,5** và bấm **Lưu nháp** | Lỗi ở ô biến mất. Hiện **Đã lưu nháp số liệu.** |
| 5 | Xem khung **Kiểm tra trước khi gửi** | Có dòng **Lỗi chặn gửi** và chữ liệt kê lỗi, ví dụ "Còn 2 việc năm 2026 chưa khai tình trạng: CHUNG-03, CHUNG-05." Nút **Gửi số liệu nền** **mờ**, dưới chữ có dòng **Còn mục chưa đạt** |
| 6 | Xóa hết ô số tiền, bấm **Lưu nháp** | Không gửi được (nút **Gửi số liệu nền** mờ). Trong khung **Kiểm tra trước khi gửi** hiện câu: "Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0." kèm liên kết **Đi tới ô số tiền**. Dưới chính ô số tiền không có câu nào |

Ghi chú: `phuong_mau01` chưa khai CHUNG-03 và CHUNG-05 nên nút **Gửi số liệu nền** không bấm được cho đến khi khai xong. Từ đợt 4, để gửi được còn phải khai phần 2 (dự án, nhà đất): tích **Đơn vị không có** cho từng loại, hoặc thêm mục (Bài 4 của hướng dẫn đợt 4). Muốn thấy gửi thành công, dùng `xa_mau05` (số liệu đã gửi) hoặc `xa_mau01` (đã được xác nhận). Hai đơn vị này đã khai phần 2 trong dữ liệu mẫu đợt 4, nên không cần khai lại.

### Bài 7. Tải tệp PDF

Chuẩn bị: một tệp PDF nhỏ bất kỳ không có nội dung thật, và một tệp không phải PDF (ví dụ tệp `.txt` đổi đuôi thành `.pdf`).

Chỉ thêm hoặc sửa minh chứng khi việc đang **Chưa làm** hoặc **Đang làm**. Dùng `xa_mau01`, việc **CHUNG-05**.

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `xa_mau01`, bấm **Việc của đơn vị**, mở **CHUNG-05**. Điền **Số văn bản** và **Ngày văn bản** (dd/mm/yyyy), bấm **Thêm văn bản** | Có dòng "Văn bản số ..., ngày ..." kèm nhãn **Gắn tệp PDF** |
| 2 | Bấm nhãn **Gắn tệp PDF** (đây là ô chọn tệp của dòng đó) và chọn tệp PDF | Hộp chọn tệp mở. Sau khi chọn, dòng hiện tên tệp và dung lượng, và nút **Tải tệp về** |
| 3 | Thử gắn một tệp không phải PDF (tệp `.txt` đổi đuôi) qua ô **Chọn tệp PDF** ở cuối khối minh chứng | Máy báo: "Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại." |
| 4 | Thử gắn tệp lớn hơn 20 MB (nếu có) | Máy báo: "Tệp vượt quá 20 MB." |
| 5 | Đăng nhập `canbo_mau1`, bấm **Hồ sơ đơn vị**, bấm **Xã Mẫu 01**, bấm **CHUNG-01** | Dòng minh chứng có tên `tep-minh-hoa.pdf` và nút **Tải tệp về** |
| 6 | Bấm nút **Tải tệp về** | Máy **tải tệp về** và không mở ngay trong trang. Mở tệp đã tải bằng trình đọc PDF |
| 7 | Bấm vào **tên tệp** (không phải nút) | Không tải về. Đây là đúng: chỉ nút **Tải tệp về** mới tải |
| 8 | Đăng nhập `quantri`, bấm **Hồ sơ đơn vị**, bấm **Xã Mẫu 01** | Quản trị chỉ thấy thông tin đơn vị. **Không thấy** việc, minh chứng, tệp hay số liệu nền |
| 9 | Đăng nhập `canbo_mau1`, vào lại **CHUNG-01** của Xã Mẫu 01. Xóa cookie của trình duyệt hoặc đăng xuất ở tab khác để phiên hết, rồi bấm **Tải tệp về** | Máy về trang **Đăng nhập**, có dòng "Phiên làm việc đã hết. Đăng nhập lại để tiếp tục.". Không tải tệp |
| 10 | Chỉ trên bản thử, sau khi báo quản trị hoặc khi đã xóa tệp trong thư mục tệp: đăng nhập `canbo_mau1`, bấm **Tải tệp về** ở CHUNG-01 | Máy báo: "Tệp không còn trong kho. Báo quản trị." Bước này không làm trên bản chính |

Ghi chú: nút **Hủy tải lên** chỉ hiện trong lúc tệp đang tải lên. Với tệp nhỏ trên máy thử thì không kịp quan sát. Nếu bạn có tệp lớn và thấy nút này, thử bấm và ghi lại ở Phần D. Tên tệp tải về là tên gốc của tệp, đã bỏ các ký tự không an toàn. Không phải tên do máy chủ đặt.

### Bài 8. Việc của chính Ban Nội chính cần hai người

Việc nhóm BNC là việc của chính Ban. Người nhập và người xác nhận phải là hai cán bộ khác nhau.

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `coquan_maue`, bấm **Việc của đơn vị**, mở **BNC-02** (đang bị trả lại). Chọn **Hoàn thành**, nhập **Ngày xong thực tế** (ví dụ 20/12/2026). **Không có nút Lưu riêng** trong trường hợp này: việc được lưu cùng lúc khi gửi ở bước 2 | Không có nút **Lưu**. Không có thông báo lưu ở bước này |
| 2 | Bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi** trong hộp "Gửi Phòng 2 xác nhận?" | Hiện **Đã gửi Phòng 2 xác nhận.** Việc chuyển thành **Chờ xác nhận (đề nghị: hoàn thành)** |
| 3 | Bấm **Đăng xuất**. Đăng nhập `canbo_mau1`, bấm **Chờ xác nhận**, xem thẻ BNC-02 của Cơ quan Mẫu E, rồi bấm **Mở chi tiết** | Thẻ BNC-02 có dấu **!** và nhãn **Xong sau thời hạn**. Trong chi tiết có một ô: **Tôi không phải là người đã nhập nội dung này**. Đây là ô cam kết của việc chính Ban |
| 4 | Không tích ô cam kết, bấm **Xác nhận** | Máy **không xác nhận**. Ngay dưới ô cam kết hiện nhãn **Lỗi** và dòng: "Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau." |
| 5 | Tích ô **Tôi không phải là người đã nhập nội dung này**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp hỏi | Hiện **Đã xác nhận.** Việc thành **Hoàn thành chậm** (ngày xong 20/12/2026 sau hạn 30/06/2026). Việc vào mục **Đã hoàn thành**, và trong chi tiết việc có dòng **Tình trạng: Hoàn thành chậm** |

Ghi chú: BNC-02 có đề nghị hoàn thành và minh chứng là văn bản không tệp. Việc này không phải CHUNG-01 nên gửi được không cần tệp. Khi việc khai xong sau hạn, thẻ ở **Chờ xác nhận** có dấu **!** và nhãn **Xong sau thời hạn**, như ở bước 3.

### Bài 9. Bản nháp tự lưu và hai phiên cùng sửa

Dùng `phuong_mau01`.

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Bấm **Số liệu nền**, gõ một số vào ô **Số đơn còn tồn (đơn)**, **không** bấm **Lưu nháp** | Chưa có gì xảy ra |
| 2 | Không gõ gì trong khoảng 25 giây, rồi bấm mục khác trên thanh mục (ví dụ **Việc của đơn vị**) | Hệ thống tự lưu nháp. Không cần bấm nút |
| 3 | Bấm lại **Số liệu nền** | Ô được điền lại và có dòng: "Đã khôi phục nội dung nhập dở, tự lưu lúc HH:mm dd/mm/yyyy." kèm nút **Bỏ nội dung nhập dở** |
| 4 | Bấm **Bỏ nội dung nhập dở** | Ô trở về số đã lưu chính thức. Nháp bị bỏ |
| 5 | Mở hai trình duyệt, cùng đăng nhập `xa_mau04`, cùng mở một việc (ví dụ CHUNG-05). Ở trình duyệt thứ nhất, chọn **Chưa làm** và bấm **Lưu**. Ở trình duyệt thứ hai, vẫn đang chọn **Đang làm**, bấm **Lưu** | Trình duyệt thứ hai báo: "Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại." và có nút **Tải lại dữ liệu** |
| 6 | Ở trình duyệt thứ hai, bấm **Tải lại dữ liệu** | Câu báo biến mất. Ô tình trạng hiện đúng giá trị trên máy chủ (**Chưa làm**). Nội dung đang sửa dở ở trình duyệt thứ hai **bị bỏ**, không được giữ lại |

Ghi chú: bản nháp được lưu trên máy chủ, không ghi trong trình duyệt. Muốn thử: làm lại bước 1 và 2, đóng hẳn trình duyệt, mở lại, đăng nhập, rồi vào **Số liệu nền**: nháp vẫn được khôi phục. (Sau bước 4 đã bấm **Bỏ nội dung nhập dở** nên lúc đó không còn gì để khôi phục.)

### Bài 10. Đơn vị không xem được việc của đơn vị khác

Dùng `xa_mau01`. Gõ từng địa chỉ vào thanh địa chỉ trình duyệt, rồi nhấn Enter.

| Bước | Địa chỉ | Kết quả đúng là |
|---|---|---|
| 1 | `/don-vi/` cộng số của **Xã Mẫu 03** (đơn vị khác; số này đổi mỗi lần nạp lại dữ liệu mẫu, nên đọc số trên địa chỉ khi đăng nhập `canbo_mau1`, vào **Hồ sơ đơn vị**, mở **Xã Mẫu 03**) | Hiện **Không tìm thấy trang** và nút **Về trang chính**. Hồ sơ Xã Mẫu 03 không hiện ra |
| 2 | `/don-vi` | Hiện **Không có quyền** và dòng "Bạn không có quyền xem mục này." |
| 3 | `/nhiem-vu` | Hiện **Không có quyền** |
| 4 | `/cho-xac-nhan` | Hiện **Không có quyền** |
| 5 | `/viec-cua-don-vi/999` | Khung chi tiết hiện một câu: **Không tìm thấy việc này trong danh sách việc của đơn vị.** Không có nút **Thử lại**. Danh sách **Việc của đơn vị** của chính đơn vị vẫn hiện bên trái. Câu báo nằm ở khung chi tiết bên phải, ngang hàng với danh sách (đo ở màn hình rộng 1280 px) |

### Bài 11. Quản trị không xem số liệu; lãnh đạo chỉ xem; Thẩm định xác nhận

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `quantri`, bấm **Hồ sơ đơn vị**, bấm **Xã Mẫu 01** | Chỉ thấy **Thông tin đơn vị** (tên, loại, mục việc riêng, tên đăng nhập, trạng thái tài khoản). **Không thấy** việc, minh chứng hay số liệu nền |
| 2 | Đăng nhập `lanhdao_mau1`, bấm **Hồ sơ đơn vị**, bấm **Xã Mẫu 01**, bấm CHUNG-01 | Thấy việc và tình trạng. **Không có** nút **Xác nhận**, **Trả lại** hay **Hủy xác nhận** |
| 3 | Đăng nhập `canbo_mau1`, bấm **Hồ sơ đơn vị**, bấm **Xã Mẫu 01** | Có khung **Thẩm định số liệu nền** kèm nút **Hủy xác nhận** (số liệu đã xác nhận) |

Ghi chú: trên thanh mục của Phòng 2, mục **Chờ xác nhận** có số đếm tổng (16 khi đo), và trên trang Chờ xác nhận các chip ghi số riêng: **Việc có thời hạn** (9), **Số liệu nền** (1), **Báo cáo quý** (6). Các số này thay đổi theo số việc đang chờ, không phải số cố định.

### Bài 12. Đổi mật khẩu và hết phiên

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập lần đầu bằng mật khẩu in ra (ví dụ `so_maua`) | Hiện trang **Đổi mật khẩu**, có dòng: "Đây là lần đăng nhập đầu hoặc mật khẩu vừa được cấp lại. Anh/chị đặt mật khẩu mới để tiếp tục." Mật khẩu mới phải có **tối thiểu 10 ký tự** |
| 2 | Đặt mật khẩu mới | Máy vào **thẳng hệ thống** (trang **Việc của đơn vị** hoặc trang chính của tài khoản). Không cần đăng nhập lại |
| 3 | Để yên không thao tác đủ **30 phút**, không bấm gì | Máy tự về trang **Đăng nhập**, có dòng: "Phiên làm việc đã hết vì không thao tác trong 30 phút." |
| 4 | Đăng nhập lại | Vào được hệ thống |

Ghi chú: bước 3 mất 30 phút. Bước này do người kiểm toán đo. Trong lượt sửa này, người sửa chỉ đo lại được bằng thời gian chờ 1 phút trên một bản thử đặt riêng: dòng thông báo đúng là "trong 1 phút", cùng cách hiện.

### Bài 13. Việc chỉ có dấu "Gửi theo đường văn bản mật"

Việc chỉ có dấu văn bản mật (không có văn bản hay tệp nào) thì Phòng 2 phải tích ô **Đã nhận bản theo đường văn bản mật** mới xác nhận được.

Dùng `xa_mau02` (đặt lại mật khẩu trước). Việc **CHUNG-05** đang ở nhãn **Quá hạn, chưa làm**, có lý do chậm ghi sẵn; chưa chọn tình trạng nào khác. Sau bài này, việc được hoàn thành đúng hạn (ngày xong 20/12/2026 trước hạn 31/12/2026).

| Bước | Làm gì | Kết quả đúng là |
|---|---|---|
| 1 | Đăng nhập `xa_mau02`, bấm **Việc của đơn vị**, mở **CHUNG-05**. Bấm **Đánh dấu "Gửi theo đường văn bản mật"** | Trong mục **Minh chứng** có dòng **Gửi theo đường văn bản mật**, kèm nút **Xóa** |
| 2 | Chọn **Hoàn thành**, nhập **Ngày xong thực tế** (ví dụ 20/12/2026). **Không có nút Lưu riêng**: việc được lưu khi gửi ở bước 3 | Không có nút **Lưu**. Không có thông báo lưu ở bước này |
| 3 | Bấm **Gửi Phòng 2 xác nhận**, rồi bấm **Gửi** trong hộp hỏi | Hiện **Đã gửi Phòng 2 xác nhận.** |
| 4 | Bấm **Đăng xuất**. Đăng nhập `canbo_mau1`, bấm **Chờ xác nhận**, bấm **Mở chi tiết** của CHUNG-05 của Xã Mẫu 02 | Có ô **Đã nhận bản theo đường văn bản mật** |
| 5 | Không tích ô đó, bấm **Xác nhận** | Máy **không xác nhận**. Báo: "Văn bản gửi theo đường văn bản mật: đánh dấu 'Đã nhận bản theo đường văn bản mật' rồi mới xác nhận." |
| 6 | Tích ô **Đã nhận bản theo đường văn bản mật**, bấm **Xác nhận**, rồi bấm **Xác nhận** trong hộp hỏi | Hiện **Đã xác nhận.** Với ngày xong 20/12/2026 (trước hạn 31/12/2026), việc thành **Hoàn thành đúng hạn**. Nếu nhập ngày sau hạn, việc thành **Hoàn thành chậm** |

Ghi chú: VPTU-01 (Văn phòng Tỉnh ủy, chỉ báo tình trạng, không tải văn bản) **không thử được** trên dữ liệu mẫu vì không có đơn vị nhóm VPTU trong bản dùng thử. Điều này sẽ kiểm ở đợt sau.

---

## Phần C. Các đơn vị mẫu còn lại (không có bài thử riêng)

Các đơn vị này có để kiểm tình trạng hiển thị khi cần. Mô tả dưới đây là tình trạng theo dữ liệu mẫu. Đăng nhập bằng tài khoản sau khi đặt lại mật khẩu để xem.

- `xa_mau06`: CHUNG-01 chờ xác nhận có tệp, CHUNG-02 chờ xác nhận thiếu minh chứng, số liệu nền bị trả lại (có ý kiến).
- `xa_mau03`: CHUNG-02 đã xác nhận "Không phát sinh", có lý do không phát sinh. CHUNG-01 hoàn thành đúng hạn, CHUNG-03 quá hạn chưa làm, CHUNG-05 chờ xác nhận.
- `xa_mau04`: số liệu nền ở trạng thái nháp.
- `xa_mau07`: CHUNG-02 bị trả lại và đã quá hạn. Có chữ **Phòng 2 trả lại** và ý kiến. CHUNG-01 hoàn thành đúng hạn, CHUNG-03 đang làm (quá hạn), CHUNG-05 không phát sinh.
- `xa_mau08`, `xa_mau09`, `phuong_mau03`: có việc nhưng chưa có số liệu nào và chưa có số liệu nền nào. Các việc chưa có số liệu hiện **Chưa có số liệu**; việc đã qua hạn hiện **Chưa có số liệu, đã qua thời hạn**. Với `phuong_mau03`: cả 4 việc đều hiện **Chưa có số liệu, đã qua thời hạn**.
- `coquan_mauf`: MTTQ-02 đang làm, hạn 31/12/2027. Việc này còn hạn lâu dài.

---

## Phần D. Bảng ghi kết quả

Đánh dấu **Đạt** hoặc **Chưa đạt**. Nếu chưa đạt, ghi bước nào và thấy gì.

| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú (bước, điều thấy, ảnh chụp) |
|---|---|---|---|---|
| 1 | Danh mục đủ 79 nhiệm vụ | ☐ | ☐ | |
| 2 | Mỗi loại đơn vị chỉ thấy việc của mình | ☐ | ☐ | |
| 3 | Việc quá hạn tự hiện | ☐ | ☐ | |
| 4 | Thiếu PDF kế hoạch thì không gửi được | ☐ | ☐ | |
| 5 | Gửi, xác nhận, trả lại, hủy xác nhận | ☐ | ☐ | |
| 6 | Số liệu nền: ô trống, số đúng dạng, gửi có điều kiện | ☐ | ☐ | |
| 7 | Tải tệp: chỉ PDF, tối đa 20 MB, tải về, quản trị không xem | ☐ | ☐ | |
| 8 | Việc của chính Ban: hai người | ☐ | ☐ | |
| 9 | Bản nháp tự lưu, bỏ nháp, hai phiên cùng sửa | ☐ | ☐ | |
| 10 | Đơn vị không xem việc đơn vị khác | ☐ | ☐ | |
| 11 | Quản trị không xem số liệu; lãnh đạo chỉ xem | ☐ | ☐ | |
| 12 | Đổi mật khẩu và hết phiên | ☐ | ☐ | |
| 13 | Việc chỉ có dấu văn bản mật: Thẩm định phải tích ô | ☐ | ☐ | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả mười ba bài   ☐ Chưa đạt (ghi ở trên)
