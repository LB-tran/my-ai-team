# Hướng dẫn tự thử bản dùng thử, đợt 1

Tài liệu này là bảng kiểm để người dùng tự thử các chức năng của đợt 1 và kiểm ba điều kiện nghiệm thu của đặc tả (mục 15). Mỗi dòng có: việc phải làm, kết quả đúng phải thấy, và ô để đánh dấu.

- Đánh dấu **☑** khi kết quả đúng như mô tả. Nếu **không đúng**, để trống ô, ghi lại ở Phần C và chụp màn hình.
- Chỉ thử trên **bản thử** (cổng 3005, `http://localhost:3005`), không thử trên bản chính.
- Cần chuẩn bị: một máy chạy bản thử, một trình duyệt (Chrome hoặc Edge). Nên có thêm một máy khác cùng mạng nội bộ và một chiếc điện thoại để thử truy cập trên điện thoại.
- Để thử điều kiện 1, cần **file danh sách đơn vị do Ban cung cấp** (file Excel 192 đơn vị có cấp tài khoản).

**Lưu ý về dữ liệu:** file danh sách của Ban chứa tên đơn vị thật. Chỉ dùng file đó trên máy của cơ quan. Không gửi file đi nơi khác, không chép vào thư mục của phần mềm. Phiếu giao tài khoản (file Word) có mật khẩu tạm, cất như tài liệu nội bộ.

**Chuẩn bị trước:** làm theo Phần 6 của `docs/HUONG-DAN-CAI-DAT.md` để có bản thử ở thư mục `C:\nq04-thu`. Các bước theo đúng thứ tự: chép thư mục thành `nq04-thu`; chạy `cai-dat.bat`; chạy `nap-du-lieu-mau.bat` và gõ C; ghi lại mật khẩu tạm của 6 tài khoản thử hiện trên màn hình; chạy `chay.bat`; mở `http://localhost:3005`. Các tài khoản thử: `xa_mau01`, `phuong_mau01`, `so_maua`, `coquan_maua`, `canbo_mau1`, `lanhdao_mau1`. Đăng nhập `quantri` bằng mật khẩu đã đặt khi cài đặt bản thử.

---

## Phần A. Ba điều kiện nghiệm thu (đặc tả mục 15)

### A1. Nhập được file 192 tài khoản

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập bằng `quantri` | Vào trang có mục **Quản trị**, mở ra trang **Tài khoản** | ☐ |
| 2 | Bấm **Nhập danh sách từ Excel**, bấm **Chọn tệp Excel**, chọn file của Ban, bấm **Xem trước** | Bảng xem trước hiện các ô đếm **Sẽ tạo 192**, **Không cấp 3**, **Lỗi 0** | ☐ |
| 3 | Kiểm tra bảng xem trước | Không có dòng nào ghi **Lỗi**. Nút **Tạo 192 tài khoản** bật lên | ☐ |
| 4 | Bấm **Tạo 192 tài khoản** và đợi | Hiện dòng **Đã tạo 192 tài khoản.** trong khoảng dưới 1 phút. Không đóng trang trong lúc chờ | ☐ |
| 5 | Bấm **Tải danh sách giao tài khoản** | Máy tải về một file Word có tên dạng `phieu-giao-tai-khoan-...docx`. Nút đổi thành **Đã tải danh sách**, hiện dòng **Đã tải. Cất tệp ở nơi an toàn và giao đúng người.** | ☐ |
| 6 | Mở file Word, đếm số trang | Có **192 trang**, mỗi trang một phiếu. Mỗi phiếu có tên đơn vị, tên đăng nhập, mật khẩu tạm, ba câu hướng dẫn, dòng **Địa chỉ truy cập**, ngày lập phiếu | ☐ |
| 7 | Tải lại trang (F5), kiểm tra lại trang **Nhập danh sách từ Excel** | Không còn nút nào tải lại được danh sách vừa tạo. Đây là đúng, danh sách chỉ tải được một lần | ☐ |

Nếu ô **Lỗi** khác 0 ở bước 2, ghi số dòng và nội dung báo lỗi ở Phần C. Không tiếp tục bước 4.

### A2. Đơn vị A không mở được dữ liệu của đơn vị B, kể cả khi gõ thẳng địa chỉ

Chuẩn bị: đơn vị A là **Xã Mẫu 01** (tài khoản `xa_mau01`). Đơn vị B là một đơn vị khác, ví dụ **Phường Mẫu 01**. Ghi lại số cuối địa chỉ của hai đơn vị, ví dụ `/don-vi/5` và `/don-vi/9`.

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, mở mục **Hồ sơ đơn vị**, bấm một đơn vị (đơn vị A). Đọc số cuối địa chỉ trên thanh địa chỉ | Trang hiện đúng hồ sơ đơn vị A. Ghi lại số | ☐ |
| 2 | Quay lại **Hồ sơ đơn vị**, bấm một đơn vị khác (đơn vị B). Ghi lại số | Trang hiện đúng hồ sơ đơn vị B. Ghi lại số | ☐ |
| 3 | Bấm **Đăng xuất** | Về trang **Đăng nhập** | ☐ |
| 4 | Đăng nhập bằng tài khoản của đơn vị A (mật khẩu tạm đã ghi khi nạp hoặc khi tạo) | Hiện trang **Đổi mật khẩu** (vì là lần đầu) | ☐ |
| 5 | Đổi mật khẩu mới (từ 10 ký tự trở lên) | Hiện **Đã đổi mật khẩu.** và vào trang của đơn vị | ☐ |
| 6 | Trên thanh địa chỉ, gõ `/don-vi/` cộng số của đơn vị B, rồi Enter | Hiện **Không tìm thấy trang** | ☐ |
| 7 | Gõ `/don-vi/` cộng số của đơn vị A, rồi Enter | Hiện đúng hồ sơ của đơn vị A | ☐ |
| 8 | Gõ `/don-vi`, rồi Enter | Hiện **Không có quyền** | ☐ |
| 9 | Gõ `/quan-tri`, rồi Enter | Hiện **Không có quyền** | ☐ |
| 10 | Gõ `/quan-tri/nhat-ky`, rồi Enter | Hiện **Không có quyền** | ☐ |

### A3. Sai 5 lần bị khóa 15 phút

Dùng tài khoản `phuong_mau01`. Ghi lại giờ của lần sai thứ 5.

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng xuất. Ở trang **Đăng nhập**, nhập `phuong_mau01` và mật khẩu **sai**. Làm lần 1 đến lần 4 | Mỗi lần hiện **Tên đăng nhập hoặc mật khẩu chưa đúng.** | ☐ |
| 2 | Lần thứ 5, vẫn nhập mật khẩu sai | Hiện **Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút.** | ☐ |
| 3 | Ngay sau đó, nhập **mật khẩu đúng** | Vẫn hiện thông báo tạm khóa. Không vào được | ☐ |
| 4 | Chờ đủ 15 phút kể từ lần sai thứ 5, rồi nhập mật khẩu đúng | Vào được hệ thống | ☐ |

Trong lúc `phuong_mau01` bị tạm khóa, quản trị đăng nhập `quantri`, vào **Tài khoản** sẽ thấy dòng `phuong_mau01` ghi **Tạm khóa đến HH:MM**.

---

## Phần B. Các chức năng khác của đợt 1

### B1. Buộc đổi mật khẩu lần đầu

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập bằng tài khoản vừa được cấp, bằng mật khẩu tạm | Hiện trang **Đổi mật khẩu** với dòng: **Đây là lần đăng nhập đầu hoặc mật khẩu vừa được cấp lại. Anh/chị đặt mật khẩu mới để tiếp tục.** | ☐ |
| 2 | Trên thanh địa chỉ, gõ `/viec-cua-don-vi`, rồi Enter | Vẫn ở trang **Đổi mật khẩu**, chưa vào được trang khác | ☐ |
| 3 | Nhập mật khẩu mới 8 ký tự | Hiện **Mật khẩu mới phải có tối thiểu 10 ký tự.** | ☐ |
| 4 | Nhập mật khẩu mới trùng mật khẩu đang dùng | Hiện **Mật khẩu mới phải khác mật khẩu đang dùng.** | ☐ |
| 5 | Nhập mật khẩu mới từ 10 ký tự, hai ô giống nhau | Hiện **Đã đổi mật khẩu.** và vào được trang chính | ☐ |

### B2. Tự đăng xuất sau 30 phút không thao tác

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập, không bấm gì trên trang trong 30 phút (dùng đồng hồ) | Về trang **Đăng nhập**, có dòng **Phiên làm việc đã hết vì không thao tác trong 30 phút.** | ☐ |
| 2 | Nhập lại tên đăng nhập và mật khẩu, bấm **Đăng nhập** | Vào lại được hệ thống | ☐ |

### B3. Quản trị đặt lại mật khẩu, không xem được mật khẩu cũ

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, vào **Tài khoản**, tìm `xa_mau01` | Thấy tài khoản trong danh sách | ☐ |
| 2 | Bấm **Đặt lại mật khẩu**, rồi bấm **Đặt lại mật khẩu** trong hộp xác nhận | Hiện **Mật khẩu tạm của ... (tên đăng nhập: xa_mau01)** với một mật khẩu mới. Không có chỗ nào hiện mật khẩu cũ | ☐ |
| 3 | Trước khi bấm **Đã ghi lại, ẩn mật khẩu** (mật khẩu tạm còn hiện), bấm mục **Nhật ký** trên thanh menu | Hiện hộp **Rời trang khi chưa ghi lại mật khẩu tạm?** có dòng "Mật khẩu tạm chỉ hiện một lần. Rời trang là mất và phải đặt lại mật khẩu." và có hai nút **Rời trang**, **Hủy**. Bấm **Hủy** thì ở lại trang, mật khẩu vẫn hiện | ☐ |
| 4 | Bấm **Đã ghi lại, ẩn mật khẩu** | Mật khẩu tạm biến mất khỏi màn hình, không còn hộp hỏi | ☐ |
| 5 | Đăng xuất, đăng nhập `xa_mau01` bằng mật khẩu cũ | Hiện **Tên đăng nhập hoặc mật khẩu chưa đúng.** | ☐ |

### B4. Khóa và mở khóa tài khoản

Nhãn trạng thái trên trang **Tài khoản**: **Bình thường**, **Chưa đăng nhập lần nào**, **Tạm khóa** (hoặc **Tạm khóa đến HH:MM**), **Đã khóa**.

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, vào **Tài khoản**, bấm **Khóa** ở dòng `so_maua`, rồi bấm **Khóa tài khoản** trong hộp xác nhận | Trạng thái của dòng đổi thành **Đã khóa** | ☐ |
| 2 | Đăng xuất, đăng nhập `so_maua` bằng **mật khẩu đúng** | Hiện **Tài khoản đã bị khóa. Liên hệ quản trị.** | ☐ |
| 3 | Đăng nhập `quantri`, vào **Tài khoản**, bấm **Mở khóa** ở dòng `so_maua`, rồi bấm **Mở khóa** trong hộp xác nhận | Trạng thái không còn **Đã khóa**. Vì `so_maua` chưa từng đăng nhập thành công nên hiện **Chưa đăng nhập lần nào**. (Nếu tài khoản đã từng đăng nhập thì hiện **Bình thường**) | ☐ |
| 4 | Đăng xuất, đăng nhập `so_maua` bằng mật khẩu đúng | Vào được hệ thống (nếu còn phải đổi mật khẩu thì làm theo B1) | ☐ |

### B5. Cấp tài khoản của Ban

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, vào **Tài khoản**, bấm **Cấp tài khoản của Ban** | Hiện phần **Cấp tài khoản của Ban** | ☐ |
| 2 | Điền một tên đăng nhập mới (ví dụ `thu_thamdinh`), họ tên, chọn **Quyền** là **Thẩm định**, bấm **Cấp tài khoản** | Hiện **Mật khẩu tạm** của tài khoản vừa tạo. Có dòng **Lưu ý: Mật khẩu tạm chỉ hiện một lần** | ☐ |
| 3 | Bấm **Đã ghi lại, ẩn mật khẩu**. Đăng xuất, đăng nhập bằng tài khoản vừa tạo | Hiện trang **Đổi mật khẩu** (lần đầu). Sau khi đổi, vào trang **Tổng quan**. Phòng 2 và Lãnh đạo thấy trang này có số liệu tổng hợp (bản đợt 5 trở lên); đơn vị và quản trị không vào được | ☐ |
| 4 | Thử gõ `/quan-tri` | Hiện **Không có quyền** | ☐ |

### B6. Nhật ký ghi lại thao tác và không sửa, xóa được

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, vào **Nhật ký** | Thấy các dòng mới nhất, gồm các thao tác vừa làm ở A2, A3, B3, B4, B5 | ☐ |
| 2 | Lọc **Hành động** là **Đăng nhập không thành công** | Thấy các lần sai mật khẩu ở A3 | ☐ |
| 3 | Lọc **Hành động** là **Nhập danh sách từ Excel**, và **Tải danh sách giao tài khoản** | Thấy đúng các thao tác ở A1 | ☐ |
| 4 | Xem các dòng nhật ký | Không có chỗ nào hiện mật khẩu, mật khẩu tạm, token hay cookie. Không có nút **Sửa** hay **Xóa** | ☐ |

### B7. Dải "Số liệu minh họa"

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Mở trang **Đăng nhập** khi chưa đăng nhập | Có dòng **Số liệu minh họa.** nhắc đây là dữ liệu mẫu | ☐ |
| 2 | Mở một vài trang sau khi đăng nhập | Các trang đều có dòng **Số liệu minh họa.** | ☐ |

Dải này chỉ hiện khi còn dữ liệu mẫu. Kiểm lại sau bước xóa dữ liệu mẫu ở B9.

### B8. Đăng nhập sai với tài khoản không tồn tại

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập với tên đăng nhập `khong_co_ai`, mật khẩu bất kỳ | Hiện **Tên đăng nhập hoặc mật khẩu chưa đúng.** | ☐ |

### B9. Xóa dữ liệu mẫu (làm cuối cùng)

Làm bước này **sau khi đã ghi xong mọi kết quả khác**. Sau khi xóa, các tài khoản thử không còn dùng được.

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Đăng nhập `quantri`, vào **Dữ liệu mẫu**, bấm **Xóa toàn bộ dữ liệu mẫu** | Hiện hộp xác nhận **Xóa toàn bộ dữ liệu mẫu?** có ô gõ cụm từ | ☐ |
| 2 | Gõ sai cụm từ (ví dụ `XOA DU LIEU`) | Nút **Xóa dữ liệu mẫu** không bật được | ☐ |
| 3 | Gõ đúng cụm từ **XOA DU LIEU MAU** rồi bấm **Xóa dữ liệu mẫu** | Hiện **Đã xóa ... đơn vị mẫu và ... tài khoản mẫu.** | ☐ |
| 4 | Kiểm tra trang **Nhật ký** và trang **Tài khoản** | Nhật ký vẫn còn. Tài khoản thật (nếu có) vẫn còn. Dải **Số liệu minh họa** không còn | ☐ |

### B10. Thử trên điện thoại

| Bước | Làm gì | Kết quả đúng là | Đạt |
|---|---|---|---|
| 1 | Trên điện thoại cùng mạng nội bộ, mở trình duyệt, gõ `http://<địa chỉ IP>:3005` | Hiện trang **Đăng nhập**, đọc được và bấm được các ô | ☐ |
| 2 | Đăng nhập `quantri`, bấm nút **Mục** | Hiện danh sách các mục để chọn. Bấm một mục thì vào trang đó | ☐ |
| 3 | Mở trang **Tài khoản** | Bảng hiện thành từng khối dễ đọc, không bị tràn ngang | ☐ |

---

## Phần C. Ghi nhận xét gửi lại

Ghi rõ những chỗ không đúng như mô tả, kèm ảnh chụp màn hình nếu có.

| Mục | Mô tả: làm gì, thấy gì, mong đợi gì | Ảnh chụp (tên tệp) |
|---|---|---|
| | | |
| | | |
| | | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả ba điều kiện A1, A2, A3   ☐ Chưa đạt (ghi ở trên)

Sau khi thử xong, nếu không cần giữ bản thử, xóa thư mục `du-lieu` của bản thử để không còn dữ liệu thật trên máy.
