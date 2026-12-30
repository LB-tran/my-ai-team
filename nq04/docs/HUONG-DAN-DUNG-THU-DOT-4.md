# Hướng dẫn tự thử bản dùng thử, đợt 4: dự án, nhà đất

Tài liệu này dành cho người thử. Mục đích là tự kiểm phần **danh mục dự án tồn đọng và nhà, đất dôi dư**: đơn vị khai, nhập từ Excel, Ban xem số đếm, cảnh báo có thể trùng, gộp và giữ riêng, quyền truy cập và nhật ký.

Hướng dẫn này dùng **ngày giả lập 15/07/2027**.

**Trước khi bắt đầu:** nếu vừa làm bản hướng dẫn khác (hoặc đã bấm thử lung tung), làm như sau.

Đăng nhập `quantri`, vào **Quản trị**, mục **Dữ liệu mẫu**, bấm **Xóa toàn bộ dữ liệu mẫu**, gõ đúng cụm `XOA DU LIEU MAU`, rồi bấm **Xóa dữ liệu mẫu** trong hộp.

Sau đó đóng cửa sổ **chay.bat**, bấm đúp **nap-du-lieu-mau.bat** (gõ **C**), rồi bấm đúp **chay.bat** để mở lại. Mật khẩu thử sẽ đổi, hãy ghi lại bảng mới.

**Lưu ý:**

- Chỉ thử trên **bản thử** (cổng 3005, địa chỉ `http://localhost:3005`), không thử trên bản chính.
- Dữ liệu mẫu chỉ có tên giả như "Xã Mẫu 01", "Trụ sở cũ Mẫu 02". Không nhập tên đơn vị thật, tên người thật, số liệu thật hay nội dung vụ việc.
- **Không nhập hoặc tải lên tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo, kể cả khi dùng thử.** Khi thử tải tệp, chỉ dùng tệp PDF nhỏ có sẵn trong thư mục `mocks`.
- Thử theo thứ tự các bài. Bài sau dùng kết quả của bài trước. Làm đúng thứ tự từ đầu, từ dữ liệu mẫu mới nạp, thì mã mục sẽ là như sau: ND-0009 (Bài 1), DA-0017 (Bài 2), DA-0018 và ND-0010 (Bài 3), ND-0011 và DA-0019 (Bài 5). Nếu máy của bạn cho mã khác, hãy theo tên mục.
- Chưa thử trên máy Windows thật. Tệp `nap-du-lieu-mau.bat` chỉ chạy trên Windows.

---

## Phần A. Chuẩn bị

### A1. Nạp dữ liệu mẫu

1. Cài đặt và nạp dữ liệu mẫu theo [Hướng dẫn cài đặt và chạy hệ thống](HUONG-DAN-CAI-DAT.md), Phần 6. Nạp bằng **nap-du-lieu-mau.bat**, gõ **C**.
2. Khi nạp xong, máy in ra màn hình tài khoản thử và mật khẩu tạm. **Ghi lại ngay**, vì chỉ hiện một lần. Lần đăng nhập đầu phải đổi mật khẩu.
3. Mở trình duyệt, vào `http://localhost:3005`.

Lệnh nạp cũng thêm 24 mục dự án và nhà, đất của các đơn vị mẫu. Máy báo "Đã nạp 24 mục dự án, nhà đất mẫu."

**Ngày giả lập.** Biến `NGAY_GIA_LAP=2027-07-15` trong tệp `.env` của bản thử đảm nhiệm việc này. Trên mọi trang có dải **"Số liệu minh họa. Ngày giả lập: 15/07/2027."**. Nếu dải ghi ngày khác, dừng lại và báo người hỗ trợ. Ngày giả lập chạy tiếp theo đồng hồ thật. Nếu máy chạy qua nửa đêm, dải sẽ ghi 16/07/2027; khi đó đóng cửa sổ **chay.bat** rồi mở lại để về 15/07/2027.

### A2. Tài khoản dùng trong hướng dẫn này

| Tài khoản | Dùng cho | Mật khẩu |
|---|---|---|
| `xa_mau01` (Xã Mẫu 01) | Bài 1, 2, 7, 8, 10 | In ra khi nạp |
| `so_maua` (Sở Mẫu A) | Bài 3, 5, 8 | In ra khi nạp |
| `coquan_maud` (Cơ quan Mẫu D) | Bài 4 | In ra khi nạp |
| `canbo_mau1` (Cán bộ Phòng 2) | Bài 6, 7, 9 | In ra khi nạp |
| `lanhdao_mau1` (Lãnh đạo Ban) | Bài 8 | In ra khi nạp |
| `quantri` | Bài 8 (quyền và nhật ký) | Đặt khi cài đặt |

Mật khẩu được in ra khi nạp chỉ dùng cho lần đăng nhập đầu. Lần đầu máy hỏi mật khẩu mới, hãy đặt mật khẩu mới và ghi lại.

### A3. Tình trạng ban đầu sau khi nạp

Số dưới đây là số **trước khi làm bài nào**. Sau khi làm Bài 1 đến 5 số thay đổi, xem đầu Bài 6.

Ban xem toàn tỉnh:

| Loại | Tổng số | Chưa có phương án | Đã có phương án | Đã xử lý xong | Quá hạn xử lý | Đơn vị đã khai | Đơn vị chưa khai |
|---|---|---|---|---|---|---|---|
| Nhà, đất dôi dư | 8 | 4 | 3 | 1 | 1 mục | 14 | 9 |
| Dự án, công trình tồn đọng | 15 | 5 | 7 | 3 | 1 mục | 14 | 9 |

Mục đã bỏ: 1 (không được tính).

---

## Phần B. Các bài thử

### Bài 1. Đơn vị xã: khai một nhà, đất, thêm minh chứng, đánh dấu xong

Đăng nhập `xa_mau01`. Trên thanh mục, bấm **Dự án, nhà đất**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang | Tiêu đề **Dự án, nhà đất của đơn vị**, nút **Nhập từ Excel**. Khối **Nhà, đất dôi dư** ghi 1 **Tổng số**, 1 **Chưa có phương án**, 0 **Đã có phương án**, 0 **Đã xử lý xong**, có mục **ND-0001 TRU SO CU MAU 02**. Khối **Dự án, công trình tồn đọng** ghi 2 **Tổng số**, có hai mục **DA-0001** và **DA-0002**. Mỗi khối có nút **Thêm mục** |
| 2 | Bấm **Thêm mục** của khối **Nhà, đất dôi dư** | Trang biểu thêm mục. Có ô **Loại**, đã chọn sẵn **Nhà, đất dôi dư** (ô này có hai lựa chọn: Nhà, đất dôi dư; Dự án, công trình tồn đọng). Có **Tên**, **Hiện trạng, nguyên nhân**, **Phương án xử lý**, **Hạn xử lý xong**, **Ngày xử lý xong**, dòng **Địa bàn (xã, phường): Xã Mẫu 01**, dòng **Đơn vị phải xử lý: Xã Mẫu 01**, khối **Minh chứng** ghi "Lưu mục trước, sau đó thêm minh chứng.", và nút **Lưu** |
| 3 | Gõ **Tên**: "Nhà cũ thử đợt 4 (mẫu)". Gõ **Hiện trạng, nguyên nhân**: "Nhà làm việc cũ, thử nghiệm (mẫu)." Ở **Phương án xử lý** chọn **Điều chuyển**. Không gõ hạn. Bấm **Lưu** | Dòng **Đã có phương án thì phải ghi hạn xử lý xong.** hiện. Mục chưa được lưu |
| 4 | Gõ **Hạn xử lý xong**: 30/06/2027. Bấm **Lưu** | Trang chuyển sang **trang của mục**, tiêu đề **Mục ND-0009**, dòng **Đã lưu mục ND-0009.**, nhãn **Đã có phương án** và **Quá hạn xử lý**, dòng **Loại: Nhà, đất dôi dư**, liên kết **Về danh sách dự án, nhà đất** |
| 5 | Ngay trên trang đó, gõ **Ngày xử lý xong**: 10/07/2027. Bấm **Lưu** | Dòng **Mục đã xử lý xong phải có ít nhất một minh chứng.** Ngày xong không được lưu |
| 6 | Khối **Minh chứng** ghi **Chưa có minh chứng nào.** Gõ **Số văn bản**: 12/QĐ-MAU. Gõ **Ngày văn bản**: 10/07/2027. Bấm **Thêm văn bản** | Dòng **Văn bản số 12/QĐ-MAU, ngày 10/07/2027** và nút **Xóa minh chứng 1** |
| 7 | Bấm **Chọn tệp PDF**, chọn tệp `tep-minh-hoa.pdf` trong thư mục `mocks` | Dòng **Tệp PDF tep-minh-hoa.pdf · 1 KB**, nút **Tải tệp về (minh chứng 2)** và **Xóa minh chứng 2** |
| 8 | Xem ô **Ngày xử lý xong**. Nếu ô đã trống, gõ lại **10/07/2027**. Bấm **Lưu** | Dòng **Đã lưu.** Nhãn **Đã xử lý xong**. Nhãn **Quá hạn xử lý** không còn |
| 9 | Đọc khối **Lịch sử** (mới nhất ở trên) | Dòng **Đổi tình trạng**, nội dung **Từ "Đã có phương án" sang "Đã xử lý xong"**, hai dòng **Sửa nội dung** kèm **Thêm minh chứng**, và dòng **Thêm mục**. Mỗi dòng có giờ, ngày và **Xã Mẫu 01** |
| 10 | Bấm **Xóa minh chứng 1** (văn bản), rồi bấm **Xóa minh chứng** trong hộp **Xóa minh chứng?** | Hộp ghi "Minh chứng và tệp kèm theo (nếu có) sẽ bị xóa, không lấy lại được." Sau khi xóa, dòng văn bản biến mất, còn tệp PDF với nút **Xóa minh chứng 1** |
| 11 | Bấm **Xóa minh chứng 1** (tệp PDF còn lại), rồi bấm **Xóa minh chứng** trong hộp | Dòng **Mục đã xử lý xong phải còn ít nhất một minh chứng. Thêm minh chứng khác trước khi xóa, hoặc bỏ ngày xử lý xong.** hiện. Tệp vẫn còn |

Ghi chú: danh sách mục của đơn vị chỉ hiện các mục của chính đơn vị. Mục của Sở Mẫu A nằm trên địa bàn Xã Mẫu 01 không hiện ở đây (xem Bài 3 và Bài 6).

### Bài 2. Câu nhắc trùng, bỏ mục, xem mục đã bỏ, khôi phục, bản nháp

Vẫn đăng nhập `xa_mau01`.

**2a. Câu nhắc tên gần giống mục của chính mình.** Ở khối **Dự án, công trình tồn đọng**, bấm **Thêm mục**. Gõ **Tên**: "du an mau 01 (cai tao cho)" (không dấu). Gõ **Hiện trạng, nguyên nhân**: "Khai thử để xem câu nhắc (mẫu)." Để nguyên **Phương án xử lý** là **Chưa có phương án**. Bấm **Lưu**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang vừa lưu | Dòng **Đã lưu mục DA-0017.** Khung **Có thể trùng** ghi "Tên này gần giống mục DA-0001 đơn vị đã khai (Dự án Mẫu 01 (cải tạo chợ)). Kiểm tra để không khai hai lần." Mục vẫn được lưu |

Ghi chú: câu nhắc này chỉ hiện với các mục của chính đơn vị, và hiện sau khi lưu.

**2b. Bỏ một mục có lý do.** Trên trang của mục **DA-0017**, bấm **Bỏ mục này**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Bỏ mục này**, không gõ lý do, rồi bấm **Bỏ mục này** trong hộp | Hộp **Bỏ mục này?** ghi "Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được.", ô **Lý do bỏ (bắt buộc)** ghi **0/500 ký tự**. Dòng **Ghi lý do bỏ.** hiện. Mục chưa bị bỏ |
| 2 | Gõ **Lý do bỏ (bắt buộc)**: "Khai hai lần (mẫu)". Bấm **Bỏ mục này** trong hộp | Dòng **Đã bỏ mục.** Nhãn **Đã bỏ** hiện trên mục. Trang vẫn là trang của mục. Không còn nút **Lưu**, chỉ còn nút **Khôi phục** |

**2c. Xem mục đã bỏ và khôi phục.**

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Về danh sách dự án, nhà đất**. Đọc đầu trang | Nút **Xem mục đã bỏ (1)**. Khối dự án ghi 2 **Tổng số** (mục đã bỏ không được tính) |
| 2 | Bấm **Xem mục đã bỏ (1)** | Dòng **Đang xem các mục đã bỏ.** và liên kết **Về danh sách đang khai**. Khối nhà, đất ghi **Không có mục đã bỏ.** Khối dự án có **DA-0017** với nhãn **Đã bỏ** |
| 3 | Mở mục **DA-0017**, bấm **Khôi phục** | Không có hộp hỏi lại. Dòng **Đã khôi phục mục.** Câu nhắc trùng hiện lại |
| 4 | Bấm **Về danh sách dự án, nhà đất** | Khối dự án ghi 3 **Tổng số**, 1 **Chưa có phương án**, 1 **Đã có phương án**, 1 **Đã xử lý xong**. Khối nhà, đất ghi 2 **Tổng số**, 1 **Chưa có phương án**, 0 **Đã có phương án**, 1 **Đã xử lý xong** |

**2d. Bản nháp tự lưu.** Bấm **Thêm mục** của khối **Nhà, đất dôi dư**. Gõ **Tên**: "Nháp thử đợt 4 (mẫu)". Gõ **Hiện trạng, nguyên nhân**: "Nhập dở để thử tự lưu (mẫu)." Ngừng gõ và đợi khoảng 20 giây, không bấm **Lưu**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc cạnh nút **Lưu** | Dòng **Đã lưu nháp lúc hh:mm.** Đợi tới khi thấy dòng này |
| 2 | Bấm **Việc của đơn vị** trên thanh mục, rồi bấm **Dự án, nhà đất**, rồi bấm **Thêm mục** của khối **Nhà, đất dôi dư** | Dòng **Đã khôi phục nội dung nhập dở, tự lưu lúc hh:mm dd/mm/yyyy.** Ô **Tên** còn chữ "Nháp thử đợt 4 (mẫu)". Có nút **Bỏ nội dung nhập dở** |
| 3 | Bấm **Bỏ nội dung nhập dở** | Các ô trở về trống. Dòng khôi phục biến mất |

Ghi chú: bản nháp được khôi phục cả khi rời trang bằng thanh mục rồi quay lại. Bấm F5 (tải lại trang) cũng cho kết quả như vậy.

---

### Bài 3. Đơn vị cấp tỉnh: chọn xã, phường, dự án trên hai xã

Đăng nhập `so_maua`. Bấm **Dự án, nhà đất**.

Danh sách lúc đầu có một nhà, đất **ND-0008 Trụ sở cũ Mẫu 02** (địa bàn Xã Mẫu 01, hạn 30/06/2027, nhãn **Đã có phương án** và **Quá hạn xử lý**) và một dự án **DA-0011 Dự án Mẫu 03** (địa bàn Xã Mẫu 01; Xã Mẫu 02). Có nút **Xem mục đã bỏ (1)**.

**3a. Dự án trên hai xã.** Bấm **Thêm mục** của khối **Dự án, công trình tồn đọng**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khối **Địa bàn (xã, phường), từ 1 đến 30** | Ô **Tìm xã, phường** với dòng "Gõ có dấu hoặc không dấu đều được.", và nút **Chọn xã, phường (0 đã chọn)** |
| 2 | Gõ **Tên**: "Dự án Mẫu 40 (thử hai xã)". Gõ **Hiện trạng, nguyên nhân**: "Dự án nằm trên hai xã, thử nghiệm (mẫu)." Bấm **Chọn xã, phường (0 đã chọn)**, rồi gõ trong **Tìm xã, phường**: xa mau 01 (không dấu) | Hiện danh sách xã, phường với nút **Ẩn danh sách**. Khi gõ "xa mau 01" chỉ còn **Xã Mẫu 01** |
| 3 | Tích **Xã Mẫu 01**. Gõ lại ô tìm: xa mau 02. Tích **Xã Mẫu 02** | Tên hai xã hiện trong khối, mỗi xã có nút **Gỡ**. Danh sách còn mở, nên nút ghi **Ẩn danh sách** |
| 4 | Gõ **Hạn xử lý xong**: 31/12/2027. Giữ **Phương án xử lý** là **Chưa có phương án**. Bấm **Lưu** | Dòng **Chưa có phương án thì không ghi hạn xử lý xong.** Mục chưa được lưu |
| 5 | Ở **Phương án xử lý**, chọn **Chuyển công năng**. Bấm **Lưu** | Trang của mục **DA-0018**, dòng **Đã lưu mục DA-0018.**, nhãn **Đã có phương án**, nút **Chọn xã, phường (2 đã chọn)** |

**3b. Nhà, đất chỉ một xã.** Bấm **Thêm mục** của khối **Nhà, đất dôi dư**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Gõ **Tên**: "Nhà kho cũ thử đợt 4 (mẫu)". Gõ **Hiện trạng, nguyên nhân**: "Nhà kho không dùng, thử nghiệm (mẫu)." Không chọn xã, bấm **Lưu** | Dòng **Chọn xã, phường nơi có mục này.** hiện ở ô địa bàn. Mục chưa được lưu |
| 2 | Ở ô **Địa bàn (xã, phường)** (ô thả xuống, chỉ chọn được một xã) chọn **Xã Mẫu 03**. Bấm **Lưu** | Dòng **Đã lưu mục ND-0010.**, nhãn **Chưa có phương án** |

Ghi chú: dự án không chọn xã nào cũng báo **Chọn xã, phường nơi có mục này.**

---

### Bài 4. Đơn vị không có nhà, đất và dự án; gửi số liệu nền

Đăng nhập `coquan_maud`. Trên thanh mục, bấm **Dự án, nhà đất**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc khối **Nhà, đất dôi dư** | Dòng **Chưa khai. Thêm mục, hoặc đánh dấu ô dưới đây nếu đơn vị không có.** Ô đánh dấu **Đơn vị không có nhà, đất dôi dư** |
| 2 | Tích ô **Đơn vị không có nhà, đất dôi dư** | Dòng **Đơn vị đã khai: không có.** Ô đã tích |
| 3 | Tích ô **Đơn vị không có dự án, công trình tồn đọng** | Dòng **Đơn vị đã khai: không có.** ở khối dự án. Hai ô đều đã tích |
| 4 | Bấm **Số liệu nền** trên thanh mục, đọc khung **Kiểm tra trước khi gửi** | Mục **Phần 2. Danh mục dự án tồn đọng và nhà, đất dôi dư** ghi **Nhà, đất dôi dư: Đơn vị không có** và **Dự án, công trình tồn đọng: Đơn vị không có**. Mục **Lỗi chặn gửi (0)** |
| 5 | Bấm **Gửi số liệu nền**, rồi bấm **Gửi số liệu nền** trong hộp | Hộp **Gửi số liệu nền?** ghi "Sau khi gửi, không sửa được phần đã khai cho tới khi Phòng 2 trả lại." Sau đó có dòng **Đã gửi số liệu nền.** |

Ghi chú: trước khi tích, phần 2 ghi **Chưa khai** cho cả hai loại và khung kiểm tra ghi **Lỗi chặn gửi (2)**, với hai dòng "Chưa khai nhà, đất dôi dư: thêm mục hoặc đánh dấu Đơn vị không có." và "Chưa khai dự án, công trình tồn đọng: thêm mục hoặc đánh dấu Đơn vị không có.". Cách khác là thêm mục cho từng loại. Khi đã có mục thì không đánh dấu được.

Mọi đơn vị có số liệu nền (kể cả Phường Mẫu 01, Cơ quan Mẫu E, Cơ quan Mẫu D trong các hướng dẫn cũ) phải khai đủ hai loại trước khi gửi: bằng mục, hoặc bằng ô **Đơn vị không có**.

---

### Bài 5. Nhập từ Excel

Đăng nhập `so_maua`. Bấm **Dự án, nhà đất**, rồi bấm **Nhập từ Excel**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang | Ba bước: **Bước 1: Tải tệp mẫu**, **Bước 2: Chọn tệp**, **Bước 3: Xem trước**. Dòng **Ghi mỗi mục một dòng trong tệp mẫu. Mục đã xử lý xong không nhập được qua Excel: cập nhật từng mục sau.** Ô **Chọn tệp Excel**, dòng **Chưa chọn tệp.**, dòng **Tệp .xlsx, không quá 5 MB.** |
| 2 | Bấm **Tải tệp mẫu** | Máy tải tệp `mau-danh-muc-du-an-nha-dat.xlsx` |
| 3 | Mở tệp bằng Excel. Trang tính **Danh mục** có dòng 1 là tiêu đề, dòng 2 và dòng 3 là hai dòng ví dụ có chữ "(ví dụ, xóa dòng này)" ở cột **Tên**. Ở dòng 2 sửa **Tên** thành **Nhà kho thử Excel (mẫu)**. Ở dòng 3 sửa **Tên** thành **Dự án thử Excel (mẫu)**. Các cột khác giữ nguyên. Lưu tệp | Tệp vẫn có ba trang tính: **Danh mục**, **Hướng dẫn** và **Xã, phường** |
| 4 | Bấm **Chọn tệp Excel**, chọn tệp vừa lưu, rồi bấm **Xem trước** | Dòng **Xem trước tệp Excel**. Bảng có cột **Dòng**, **Loại**, **Tên**, **Địa bàn**, **Phương án**, **Hạn**, **Kết quả**. Dòng 2 và dòng 3 đều ghi **Sẽ thêm**. Có nút **Thêm 2 mục vào danh mục** và **Hủy, chọn tệp khác** |
| 5 | Bấm **Thêm 2 mục vào danh mục** | Dòng **Đã thêm 2 mục.** và hai nút **Xem danh sách** và **Nhập tệp khác**. Mục **ND-0011 Nhà kho thử Excel (mẫu)** (Phường Mẫu 01) và **DA-0019 Dự án thử Excel (mẫu)** (Phường Mẫu 01; Phường Mẫu 02) có trong danh sách |

**5b. Tệp có dòng sai.** Mở lại chính tệp đã sửa ở bước 3. Ở dòng 3, cột **Hạn xử lý xong**, sửa **31/12/2027** thành **31/02/2027**. Lưu tệp.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm **Nhập tệp khác**, chọn tệp vừa lưu, bấm **Xem trước** | Dòng 2 ghi **Có thể trùng với mục ND-0011** (chỉ là nhắc, dòng này vẫn được thêm). Dòng 3 ghi **Lỗi: Dòng 3, cột Hạn xử lý xong: ngày 31/02/2027 không có.** |
| 2 | Đọc nút thêm | Nút **Thêm 1 mục vào danh mục** bị mờ, và trong nút có chữ **Còn 1 dòng lỗi**. Không bấm được |
| 3 | Bấm **Hủy, chọn tệp khác** | Ô chọn tệp trở về **Chưa chọn tệp.** Bảng xem trước biến mất |

Ghi chú: nếu Excel tự đổi ô ngày thành kiểu ngày (gõ 31/12/2027), máy vẫn đọc đúng, cột **Hạn** hiện 31/12/2027.

---

### Bài 6. Ban xem toàn tỉnh: số đếm, theo xã, lọc, xuất Excel

Bài này làm sau khi đã làm Bài 1 đến 5. Các số dưới đây là số sau các bài đó. Đăng nhập `canbo_mau1`. Trên thanh mục, bấm **Dự án, nhà đất**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc đầu trang | Tiêu đề **Dự án, nhà đất toàn tỉnh**. Khối **Nhà, đất dôi dư** ghi 11 **Tổng số**, 6 **Chưa có phương án**, 3 **Đã có phương án**, 2 **Đã xử lý xong**. Khối **Dự án, công trình tồn đọng** ghi 18 **Tổng số**, 6, 9, 3. Mỗi khối ghi **Quá hạn xử lý: 1 mục (trong số đã có phương án).** và **Tính trên 15 đơn vị đã khai; 8 đơn vị chưa khai.** |
| 2 | Bấm nút ghi **8 đơn vị chưa khai** | Hiện tên các đơn vị chưa khai: **Phường Mẫu 01**, **Xã Mẫu 04**, **Xã Mẫu 09**, **Sở Mẫu B**, **Sở Mẫu E**, **Cơ quan Mẫu A**, **Cơ quan Mẫu C**, **Cơ quan Mẫu E** |
| 3 | Đọc các thẻ và nút | Thẻ **Danh sách** và **Có thể trùng (3)**. Hai nút **Theo xã, phường** và **Theo đơn vị phải xử lý**. Dòng "Dự án nằm trên nhiều xã hiện ở từng xã nhưng chỉ tính một lần trong tổng của tỉnh." Các ô lọc: **Tìm theo tên hoặc mã**, **Loại**, **Tình trạng**, **Quá hạn xử lý**, **Xã, phường**, **Đơn vị phải xử lý**, **Loại đơn vị**, **Mục đang tính / Đã bỏ / Đã gộp**. Nút **Xuất Excel**. Dòng **29 mục.** Mỗi nhóm có dòng như **Nhà, đất dôi dư: 3 · Dự án, công trình tồn đọng: 5** |
| 4 | Ở ô **Xã, phường** chọn **Xã Mẫu 01** | Dòng **8 mục.** Nhóm **Xã Mẫu 01** ghi **Nhà, đất dôi dư: 3 · Dự án, công trình tồn đọng: 5**. Trong nhóm có **DA-0011 Dự án Mẫu 03** và **DA-0018 Dự án Mẫu 40 (thử hai xã)**, cả hai ghi **Địa bàn: Xã Mẫu 01; Xã Mẫu 02** |
| 5 | Chọn **Xã, phường** là **Xã Mẫu 02** | Dòng **4 mục.** Nhóm **Xã Mẫu 02** ghi **Nhà, đất dôi dư: 0 · Dự án, công trình tồn đọng: 4**, gồm **DA-0003**, **DA-0004**, **DA-0011** và **DA-0018**. Hai dự án trên hai xã hiện ở cả hai xã |
| 6 | Ở ô **Xã, phường** chọn lại **Tất cả**. Bấm **Theo đơn vị phải xử lý**. Gõ trong **Tìm theo tên hoặc mã** cụm "tru so cu" (không dấu) | Dòng **2 mục.** Có **ND-0001 TRU SO CU MAU 02** (Xã Mẫu 01) và **ND-0008 Trụ sở cũ Mẫu 02** (Sở Mẫu A). Ô tìm không cần dấu |
| 7 | Xóa ô tìm. Ở **Quá hạn xử lý** chọn **Chỉ mục quá hạn** | Dòng **2 mục.** Có **DA-0005 Dự án Mẫu 06 (bãi tập kết tạm)** (Xã Mẫu 05) và **ND-0008 Trụ sở cũ Mẫu 02** (Sở Mẫu A) |
| 8 | Chọn **Quá hạn xử lý** là **Tất cả**, rồi ở **Tình trạng** chọn **Đã xử lý xong** | Dòng **5 mục.** Có ND-0009, DA-0002, ND-0004, DA-0008, DA-0016 |
| 9 | Bấm **Xuất Excel** khi đang lọc như trên | Máy tải tệp `danh-muc-du-an-nha-dat-2027-07-15.xlsx`. Trang tính **Danh mục**: dòng 1 ghi **Số liệu minh họa**, dòng 2 là tiêu đề, rồi 5 dòng dữ liệu. Số dòng dữ liệu bằng **5 mục.** trên trang |

Ghi chú: **Dự án Mẫu 40 (thử hai xã)** hiện ở cả Xã Mẫu 01 và Xã Mẫu 02 (bước 4 và 5), nhưng trong tổng của tỉnh chỉ tính một lần: tổng dự án từ 15 lên 18 là đúng ba mục đã thêm ở Bài 2, Bài 3 và Bài 5, dù hai trong ba mục đó nằm trên hai xã, phường.

Ghi chú: mục đã bỏ và mục đã gộp không được tính. Muốn xem chúng, chọn ô **Mục đang tính / Đã bỏ / Đã gộp**.

---

### Bài 7. Cảnh báo có thể trùng, so sánh, gộp, hủy gộp, giữ riêng

Vẫn đăng nhập `canbo_mau1`, ở trang **Dự án, nhà đất**.

**7a. Xem các cặp có thể trùng.** Bấm **Có thể trùng (3)**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc danh sách | Ba cặp, mỗi cặp có nút **So sánh**: (1) **ND-0001 TRU SO CU MAU 02** (Xã Mẫu 01) và **ND-0008 Trụ sở cũ Mẫu 02** (Sở Mẫu A); (2) **DA-0001 Dự án Mẫu 01 (cải tạo chợ)** và **DA-0017 du an mau 01 (cai tao cho)**, cùng Xã Mẫu 01, do bạn tạo ở Bài 2; (3) **DA-0003** và **DA-0004**, cùng tên **Dự án Mẫu 05 (chỉnh trang đường)** (Xã Mẫu 02) |
| 2 | Bấm **So sánh** của cặp (1) | Trang **So sánh hai mục**, liên kết **Về danh sách có thể trùng**. Hai cột **ND-0001** và **ND-0008**. Các hàng có chữ **Khác** gồm **Tên**, **Đơn vị phải xử lý**, **Hiện trạng, nguyên nhân**, **Phương án xử lý**, **Hạn xử lý xong**, **Tình trạng**. Hàng **Loại**, **Địa bàn** và **Ngày xử lý xong** không có chữ Khác. Khung **Lịch sử** của từng mục. Mục **Giữ mục nào?** có hai lựa chọn **ND-0001 · TRU SO CU MAU 02** và **ND-0008 · Trụ sở cũ Mẫu 02**. Nút **Gộp hai mục** mờ, ghi **Chọn mục giữ lại**. Có nút **Giữ riêng** |

**7b. Gộp hai mục.** Chọn **ND-0008 · Trụ sở cũ Mẫu 02**, bấm **Gộp hai mục**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc hộp **Gộp hai mục?** | Dòng "Mục ND-0001 sẽ gộp vào ND-0008. Không mục nào bị xóa; lịch sử của cả hai được giữ. Hủy gộp được." Nút **Gộp hai mục** và **Hủy** |
| 2 | Bấm **Gộp hai mục** trong hộp | Máy sang trang **Mục ND-0008**, dòng **Đã gộp ND-0001 vào ND-0008.** Khối **Lịch sử** có dòng **Gộp mục (mục ND-0001)** do **Cán bộ Phòng 2 (mẫu)** làm |
| 3 | Đọc cuối trang mục **ND-0008** | Khối **Mục đã gộp vào đây**: **ND-0001 TRU SO CU MAU 02**, **Đơn vị khai: Xã Mẫu 01**, nhãn **Đã gộp**, đủ nội dung và lịch sử của mục đó |
| 4 | Bấm **Dự án, nhà đất** trên thanh mục | Khối nhà, đất còn 10 **Tổng số**, 5 **Chưa có phương án**, 3 và 2. Thẻ ghi **Có thể trùng (2)** |
| 5 | Bấm **Đăng xuất**, đăng nhập `xa_mau01`, bấm **Dự án, nhà đất**. Đọc khối nhà, đất | Khối nhà, đất còn 1 **Tổng số** (0 chưa có phương án, 0 đã có phương án, 1 đã xử lý xong). **ND-0001** vẫn hiện trong danh sách với nhãn **Đã gộp** |
| 6 | Bấm **Mở mục** của **ND-0001** | Trang chỉ xem, có dòng **Phòng 2 đã gộp mục này vào ND-0008.** Không có nút **Lưu** và **Bỏ mục này** |

**7c. Hủy gộp.** Bấm **Đăng xuất**, đăng nhập `canbo_mau1`, ở **Dự án, nhà đất** chọn **Mục đang tính / Đã bỏ / Đã gộp** là **Đã gộp**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc danh sách | **1 mục.** **ND-0001** có nhãn **Đã gộp**, dòng **Đã gộp vào ND-0008.**, nút **Mở mục** |
| 2 | Bấm **Mở mục** của **ND-0001**, bấm **Hủy gộp**, không gõ lý do, rồi bấm **Hủy gộp** trong hộp | Hộp **Hủy gộp?** có ô **Lý do hủy gộp (bắt buộc)** ghi **0/500 ký tự**. Dòng **Ghi lý do hủy gộp.** hiện. Mục vẫn đang gộp |
| 3 | Gõ **Lý do hủy gộp (bắt buộc)**: "Gộp nhầm trong lúc thử (mẫu)". Bấm **Hủy gộp** trong hộp | Dòng **Đã hủy gộp.** Nhãn **Đã gộp** mất |
| 4 | Bấm **Dự án, nhà đất** trên thanh mục | Khối nhà, đất lại 11 **Tổng số**, 6, 3 và 2. Thẻ ghi **Có thể trùng (3)** |

**7d. Giữ riêng.** Ở thẻ **Có thể trùng**, bấm **So sánh** của cặp **DA-0003** và **DA-0004**. Bấm **Giữ riêng**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc hộp **Giữ riêng hai mục?** | Dòng "Hai mục sẽ không còn bị cảnh báo có thể trùng." Nút **Giữ riêng** và **Hủy** |
| 2 | Bấm **Giữ riêng** trong hộp | Dòng **Đã giữ riêng DA-0003 và DA-0004.** Mục **DA-0003** có dòng **Giữ riêng (mục DA-0004)** trong lịch sử. Thẻ ghi **Có thể trùng (2)**, còn cặp (1) và cặp (2) |

---

### Bài 8. Quyền truy cập và nhật ký

**8a. Lãnh đạo xem, không gộp.** Đăng nhập `lanhdao_mau1`.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc thanh mục | **Tổng quan**, **Số liệu** (từ đợt 5), **Hồ sơ đơn vị**, **Dự án, nhà đất**, **Danh mục nhiệm vụ** |
| 2 | Bấm **Dự án, nhà đất** | Trang **Dự án, nhà đất toàn tỉnh**, giống trang của Phòng 2, có nút **Xuất Excel** và thẻ **Có thể trùng (2)** |
| 3 | Bấm **Có thể trùng (2)**, rồi **So sánh** của một cặp | Hai mục cạnh nhau, chỉ có liên kết **Về danh sách có thể trùng**. Không có **Giữ mục nào?**, **Gộp hai mục** hay **Giữ riêng** |

**8b. Quản trị không xem được danh mục.** Đăng nhập `quantri`.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc thanh mục | Có các mục **Quản trị**, **Hồ sơ đơn vị**, **Danh mục nhiệm vụ**, **Tài khoản**, **Nhập danh sách từ Excel**, **Kỳ báo cáo**, **Nhật ký**, **Dữ liệu mẫu**. Không có **Dự án, nhà đất** |
| 2 | Gõ địa chỉ `http://localhost:3005/du-an-nha-dat` trên thanh địa chỉ | Trang **Không có quyền**, dòng **Bạn không có quyền xem mục này.**, nút **Về trang của bạn** |

**8c. Đơn vị không xem được trang toàn tỉnh.** Đăng nhập `xa_mau01`, gõ địa chỉ `http://localhost:3005/du-an-nha-dat` trên thanh địa chỉ.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang | Trang **Không có quyền**, dòng **Bạn không có quyền xem mục này.**, nút **Về trang của bạn** |

**8d. Đơn vị không mở được mục của đơn vị khác.** Đăng nhập `xa_mau01`, bấm **Dự án, nhà đất**, mở mục **Nhà cũ thử đợt 4 (mẫu)**. Đọc địa chỉ trên thanh địa chỉ: dạng `http://localhost:3005/du-an-nha-dat-cua-don-vi/` kèm một số. Chép địa chỉ đó. Bấm **Đăng xuất**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đăng nhập `so_maua`. Dán địa chỉ đã chép vào thanh địa chỉ và bấm Enter | Trang **Không tìm thấy trang**, dòng **Địa chỉ này không có trong hệ thống.**, nút **Về trang chính**. Không thấy mục của Xã Mẫu 01 |

**8e. Chưa đăng nhập.** Mở một cửa sổ ẩn danh, gõ `http://localhost:3005/du-an-nha-dat`, hoặc dán địa chỉ mục ở 8d.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc trang | Máy đưa về trang **Đăng nhập** |

**8f. Nhật ký.** Đăng nhập `quantri`, vào **Quản trị**, mục **Nhật ký**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc đầu bảng | Các ô lọc **Tên đăng nhập**, **Hành động**, **Từ ngày**, **Đến ngày**, nút **Lọc** và **Bỏ lọc**. Cột **Thời điểm**, **Tên đăng nhập**, **Quyền**, **Hành động**, **Đối tượng**, **Chi tiết**, **Địa chỉ mạng** |
| 2 | Ở **Hành động** chọn **Gộp hai mục dự án, nhà đất**, bấm **Lọc** | Dòng do **canbo_mau1** làm, quyền **Thẩm định**, chi tiết **Mã mục: ND-0008; Mã mục kia: ND-0001; Đơn vị số: …** |
| 3 | Lọc lần lượt **Hủy gộp mục dự án, nhà đất**, **Giữ riêng hai mục dự án, nhà đất**, **Xuất Excel danh mục dự án, nhà đất** | Hủy gộp có chi tiết **Mã mục: ND-0008; Mã mục kia: ND-0001; …**. Giữ riêng có **Mã mục: DA-0003; Mã mục kia: DA-0004; …**. Xuất Excel có **Số mục: 5** |

Ghi chú: không dòng nào trong nhật ký ghi tên mục, hiện trạng hay lý do.

---

### Bài 9. Hồ sơ đơn vị có khối dự án, nhà đất

Đăng nhập `canbo_mau1`. Bấm **Hồ sơ đơn vị**, rồi bấm tên **Xã Mẫu 01**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đọc phần **Phần 2. Danh mục dự án tồn đọng và nhà, đất dôi dư** trong khối **Số liệu nền** | Dòng **Nhà, đất dôi dư: 2 mục** và **Dự án, công trình tồn đọng: 3 mục** |
| 2 | Kéo xuống cuối trang, đọc khối **Dự án, nhà đất** | Khối nhà, đất: 2 **Tổng số**, 1 **Chưa có phương án**, 0 **Đã có phương án**, 1 **Đã xử lý xong**, dòng **Nhà, đất dôi dư: Đã khai**, và dưới mỗi loại có liên kết **Xem các mục: nhà, đất dôi dư** và **Xem các mục: dự án, công trình tồn đọng** (từ đợt 5, trang này không liệt kê từng mục; bấm liên kết để mở danh sách đã lọc theo đơn vị). Khối dự án: 3 **Tổng số**, 1, 1, 1, dòng **Dự án, công trình tồn đọng: Đã khai**. Bấm **Xem các mục: dự án, công trình tồn đọng** thì thấy ba mục **DA-0001**, **DA-0002**, **DA-0017** |
| 3 | Bấm **Hồ sơ đơn vị**, rồi bấm tên **Phường Mẫu 01**. Đọc phần **Phần 2** và khối **Dự án, nhà đất** cuối trang | Phần 2 ghi **Nhà, đất dôi dư: Chưa khai** và **Dự án, công trình tồn đọng: Chưa khai**. Khối cuối trang ghi các số là dấu **–**, và **Nhà, đất dôi dư: Chưa khai**, **Dự án, công trình tồn đọng: Chưa khai** |

---

### Bài 10. Màn hình hẹp

Đăng nhập `xa_mau01` trên điện thoại, hoặc thu nhỏ cửa sổ trình duyệt xuống khoảng 390 pixel.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Mở **Dự án, nhà đất** | Không có thanh cuộn ngang. Có nút **Mục** mở thanh mục và các nút **Thêm mục** |
| 2 | Bấm **Mục**, rồi bấm **Dự án, nhà đất** trong thanh mở ra | Thanh mục mở ra, trang hiện đầy đủ |

---

## Phần C. Chưa có ở đợt này

- Đợt 5 (tổng quan, số liệu, bảng từng đơn vị, xuất Excel và Word): có từ bản đợt 5, xem Hướng dẫn đợt 5. Bản đợt 4 không có.
- Đợt 6: quản trị danh mục từ giao diện, lệnh sao lưu và phục hồi, hướng dẫn sử dụng.
- Không có trong bản này: chia cụm địa bàn, bản đồ.

---

## Phần D. Những điểm đặc tả chưa nói rõ, nhóm làm đã tự chọn

Anh chị xem có cần đổi không. Các điểm dưới đây nhóm làm đã chọn cách làm và đã đưa vào phần mềm.

1. Danh mục là sổ sống: đơn vị khai là được tính ngay, không qua bước Phòng 2 xác nhận từng mục. Phòng 2 chỉ gộp mục trùng.
2. Đơn vị không có dự án, nhà đất thì phải đánh dấu "Đơn vị không có" cho từng loại; không đánh dấu là chưa có số liệu. Thiếu thì chưa gửi được số liệu nền.
3. Đơn vị không thấy mục của đơn vị khác, kể cả mục nằm trên địa bàn mình. Cảnh báo trùng giữa hai đơn vị chỉ Ban thấy.
4. Khi gộp: giữ nguyên mục được chọn, mục kia chuyển thành "đã gộp" (không xóa, không sửa). Địa bàn lấy hợp của hai mục. Hủy gộp được. Mục đã nhận gộp thì không gộp tiếp vào mục khác.
5. Nhà, đất thuộc đúng một xã, phường. Dự án từ 1 đến 30 xã, phường.
6. Không nhập được mục "đã xử lý xong" qua Excel. Tệp Excel mẫu không có sẵn trong gói: người dùng tải tệp mẫu từ chính hệ thống.
7. Mục khai nhầm thì "bỏ" (ẩn, có lý do, khôi phục được), không xóa hẳn.
8. Quy tắc "tên gần giống" chỉ là cảnh báo; người quyết định là Phòng 2.
9. Mã mục đánh số chung toàn tỉnh theo từng loại, nên đơn vị nhìn mã có thể ước lượng tổng số mục đã khai trong tỉnh. Chấp nhận: chỉ là số đếm.
10. Mọi đơn vị có tài khoản đều khai phần này, kể cả đơn vị không nhập 12 số chung.
11. Số liệu nền đã gửi hoặc đã xác nhận trước khi có phần 2 thì không phải gửi lại.
12. Mỗi đơn vị tối đa 5.000 mục, tính cả mục đã bỏ và đã gộp.
13. Biểu một mục có lưu nháp tự động. Bản nháp được giữ cho tới khi lưu mục hoặc bấm bỏ nội dung nhập dở.
14. Đơn vị xem lịch sử mục của mình chỉ thấy người làm là "Phòng 2", không thấy tên cán bộ và không thấy lý do hủy gộp.
15. Dữ liệu mẫu và dữ liệu thật không trộn: đơn vị mẫu chỉ thấy xã, phường mẫu để chọn địa bàn.

---

## Phần E. Kết quả thử

Đánh dấu **Đạt** hoặc **Chưa đạt**. Nếu chưa đạt, ghi bước nào và thấy gì.

| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú |
|---|---|---|---|---|
| 1 | Đơn vị xã: khai một nhà, đất, thêm minh chứng, đánh dấu xong | ☐ | ☐ | |
| 2 | Câu nhắc trùng, bỏ mục, xem mục đã bỏ, khôi phục, bản nháp | ☐ | ☐ | |
| 3 | Đơn vị cấp tỉnh: chọn xã, phường và dự án trên hai xã | ☐ | ☐ | |
| 4 | Đơn vị không có nhà, đất và dự án; gửi số liệu nền | ☐ | ☐ | |
| 5 | Nhập từ Excel | ☐ | ☐ | |
| 6 | Ban xem toàn tỉnh: số đếm, theo xã, lọc, xuất Excel | ☐ | ☐ | |
| 7 | Cảnh báo có thể trùng, so sánh, gộp, hủy gộp, giữ riêng | ☐ | ☐ | |
| 8 | Quyền truy cập và nhật ký | ☐ | ☐ | |
| 9 | Hồ sơ đơn vị có khối dự án, nhà đất | ☐ | ☐ | |
| 10 | Màn hình hẹp | ☐ | ☐ | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả mười bài   ☐ Chưa đạt (ghi ở trên)
