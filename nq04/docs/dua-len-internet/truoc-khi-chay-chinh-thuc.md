# Danh sách kiểm trước khi chạy chính thức

**Viết ngày 30/12/2026.** Bản nháp. Chỉ đánh dấu khi đã làm và đã kiểm. Chưa làm xong mục nào thì không nhập số liệu thật.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

> **Điều kiện chung:** không nhập số liệu thật vào cách A hoặc cách B, bất kể đã làm xong các mục dưới đây.

---

## 1. Kết nối an toàn

- [ ] Hệ thống chạy sau một lớp HTTPS thật, có ổ khóa trên trình duyệt. Địa chỉ bắt đầu bằng `https://`.
- [ ] Chế độ Internet đã bật (`CHAY_TREN_INTERNET=1`). Phần mềm không khởi động nếu thiếu cấu hình.
- [ ] `ALLOWED_HOSTS` ghi đúng tên miền, không ghi cổng.
- [ ] `TRUST_PROXY` đúng số lớp chuyển tiếp thực tế.
- [ ] `COOKIE_SECURE` là `true`.
- [ ] `HOST` là `127.0.0.1`. Không ai vào được thẳng cổng của phần mềm từ ngoài.
- [ ] Tên máy lạ trong địa chỉ bị từ chối.
- [ ] Nhật ký ghi đúng địa chỉ mạng của người dùng, không phải `127.0.0.1`. (Với cách B, đây là điều chưa xác minh.)

## 2. Ý kiến bộ phận CNTT

- [ ] Có văn bản ý kiến của bộ phận CNTT Văn phòng Tỉnh ủy đồng ý đưa hệ thống lên mạng.
- [ ] Có văn bản ý kiến đồng ý đưa số liệu thật vào.
- [ ] Đã trả lời đủ các câu trong `cau-hoi-gui-bo-phan-cntt.md`.
- [ ] Người phê duyệt, ngày phê duyệt đã ghi vào hồ sơ.

## 3. Dữ liệu

- [ ] Đã xóa toàn bộ dữ liệu mẫu (Quản trị → Dữ liệu mẫu → Xóa toàn bộ dữ liệu mẫu). Dòng "Số liệu minh họa." đã biến mất.
- [ ] `NGAY_GIA_LAP` không có trong `.env` của bản chính.
- [ ] Bản chính **không chạy lệnh nạp dữ liệu mẫu** (`du-lieu-mau`). Nếu trang nào còn hiện dòng "Số liệu minh họa.", đó chưa phải bản chính. Mã có câu từ chối khi máy đã có đơn vị thật (`Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử.`), nhưng máy mới còn trống thì câu này không chặn được, nên chỉ chạy lệnh đó ở bản thử.
- [ ] Danh sách đơn vị thật đã được nhập theo đúng quy trình (xem trước, sửa dòng lỗi, tạo tài khoản).
- [ ] Danh sách giao tài khoản đã tải một lần, đã phát cho đúng đơn vị, file đã cất an toàn.

## 4. Tài khoản và mật khẩu

- [ ] Đã đổi mật khẩu tài khoản `quantri` của bản chính, khác mật khẩu bản thử.
- [ ] Mật khẩu ghi trên giấy, cất nơi an toàn. Không ghi trong tệp chung hay thư điện tử.
- [ ] Có ít nhất hai người quản trị.
- [ ] Mọi tài khoản thử đã khóa hoặc xóa.
- [ ] Thử đăng nhập sai để kiểm tạm khóa hoạt động đúng.
- [ ] Đã xem mức giới hạn theo địa chỉ mạng (`API_GIOI_HAN_IP`, mặc định 3000 mỗi 5 phút). Nếu nhiều đơn vị ra Internet chung một địa chỉ, đặc biệt ngày gần hạn nộp, đã quyết có nâng mức này trong `.env` hay không. Một người làm việc bình thường không chạm giới hạn theo tài khoản (600 mỗi 5 phút, mặc định). Giới hạn số lần gọi đăng nhập theo địa chỉ mạng (`LOGIN_RATE_LIMIT`, mặc định 300 mỗi 15 phút) vẫn còn, kể cả khi đã tắt hai giới hạn kia; khi nhiều đơn vị đi chung một địa chỉ, đã hỏi bộ phận công nghệ thông tin có nâng mức này không.

## 5. Sao lưu và phục hồi

- [ ] Sao lưu tự động đã chạy ít nhất một lần, trang Quản trị hiện bản mới nhất.
- [ ] Có bản sao lưu được chép ra một nơi thứ hai ngoài máy chủ (ổ ngoài, hoặc máy của CNTT).
- [ ] Thư mục sao lưu không nằm trên ổ chứa chương trình và số liệu.
- [ ] Đã **thử phục hồi** một bản trên máy thử, mở được số liệu và tệp PDF.
- [ ] Người được giao làm phục hồi đã biết quy trình (`docs/huong-dan/sao-luu-phuc-hoi.md`).

## 6. Múi giờ và ngày

- [ ] Đã kiểm ngày hôm nay, hạn nộp, giờ sao lưu tự động, và giờ ghi trong tên tệp sao lưu.
- [ ] Máy chủ đặt múi giờ UTC hoặc bất kỳ múi giờ nào cho kết quả đúng (phần mềm tính UTC+7 cố định).

## 7. Người trực và liên lạc

- [ ] Có tên và số điện thoại người trực khi hệ thống hỏng.
- [ ] Giờ trực đã ghi rõ trong hướng dẫn cho người dùng.
- [ ] Biết ai là người gọi CNTT khi máy ngừng.
- [ ] Đã có danh sách người dùng đầu tiên và người được báo khi có sự cố.

## 8. Đường truyền và truy cập

- [ ] Đã thử từ điện thoại dùng dữ liệu di động, từ ngoài mạng cơ quan.
- [ ] Đã thử từ một máy ở xã (đường truyền thật, không phải máy trong cơ quan), nếu có thể.
- [ ] Đã thử tải một tệp PDF gần 20 MB và tải xong không bị ngắt.
- [ ] Đã thử để trang rảnh 10 giây rồi gửi biểu, không báo lỗi lạ.

## 9. Tệp cài và lưu trữ

- [ ] Đã chạy được tệp cài trên máy thử (cách A hoặc B) hoặc máy thật, và ghi các bước chưa chạy.
- [ ] Đã kiểm tự khởi động lại sau khi khởi động máy (cách B: `tu-khoi-dong.bat`).
- [ ] Đã lưu cấu hình `.env` (không có mật khẩu) vào hồ sơ.

## 10. Hồ sơ và trách nhiệm

- [ ] Đã ghi ngày chạy chính thức và người chịu trách nhiệm.
- [ ] Lãnh đạo Ban đã đọc và đồng ý với danh sách này.
- [ ] Các điểm chưa kiểm được (xem `nguon.md` và phần "Điều cần biết" trong từng cách) đã được báo lãnh đạo.

---

*Chỉ khi các mục 1 đến 7 đã đánh dấu đủ, mới nhập số liệu thật.*
