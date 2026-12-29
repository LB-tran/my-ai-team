# Dữ liệu mẫu (mocks)

Thư mục này chứa dữ liệu mẫu cho **bản dùng thử** của hệ thống theo dõi NQ 04 và CTr 27.

- Toàn bộ tên đơn vị và tên đăng nhập ở đây là **tên mẫu** (ví dụ "Xã Mẫu 01", `xa_mau01`), **không phải** đơn vị thật. Số liệu, số văn bản và trích yếu đều là giả; trích yếu có chữ "(mẫu)".
- Không có mật khẩu trong các tệp này. Mật khẩu tạm của các tài khoản thử được in ra màn hình một lần khi nạp.

Tổng cộng: **23 đơn vị mẫu, 35 việc có thời hạn, 4 số liệu nền**. Khi nạp, máy in mật khẩu tạm của sáu tài khoản đơn vị và hai tài khoản của Ban (tám tài khoản).

Các tệp:

- `don-vi-mau.json`: 23 đơn vị mẫu (12 xã, phường; 5 sở; 6 cơ quan có việc riêng). Sáu tài khoản đơn vị in mật khẩu tạm khi nạp: `xa_mau01`, `phuong_mau01`, `so_maua`, `coquan_maua`, `coquan_maud`, `coquan_maue`.
- `tai-khoan-ban-mau.json`: 2 tài khoản mẫu của Ban Nội chính: `canbo_mau1` (Thẩm định) và `lanhdao_mau1` (Lãnh đạo).
- `viec-mau.json`: các việc có thời hạn của một số đơn vị mẫu, ở đủ các tình trạng: hoàn thành đúng hạn, hoàn thành chậm, không phát sinh, chờ xác nhận (có minh chứng, thiếu minh chứng, đề nghị không phát sinh), thiếu bản kế hoạch, quá hạn, còn hạn, bị trả lại. Có minh chứng văn bản kèm tệp, văn bản không tệp, chỉ tệp, và dấu "Gửi theo đường văn bản mật".
- `so-lieu-nen-mau.json`: số liệu nền của bốn đơn vị mẫu, ở các trạng thái nháp, đã gửi, trả lại, đã xác nhận. Các đơn vị còn lại chưa có số liệu nền.
- `tep-minh-hoa.pdf`: tệp PDF một trang, dùng làm minh chứng mẫu cho mọi minh chứng có tệp. Nội dung: "TEP MINH HOA - KHONG PHAI VAN BAN THAT".

**Ngày nạp.** Dữ liệu được thiết kế để nạp vào bất kỳ ngày nào từ 29/12/2026 trở đi, kể cả tháng 01/2027 hoặc muộn hơn. Các việc hạn trong năm 2026 đang làm đều có sẵn lý do chậm và ngày dự kiến, và lệnh nạp chỉ dùng hai trường đó khi việc đã qua hạn vào hôm nạp. Vì từ 01/01/2027 mọi việc hạn 31/12/2026 đã quá hạn, việc **còn hạn bền** duy nhất là MTTQ-02 của Cơ quan Mẫu F (hạn 31/12/2027).

Cách nạp (chạy trong thư mục `nq04/`, trên máy chủ):

```
npm run du-lieu-mau
```

Nếu trong hệ thống đã có đơn vị thật, lệnh sẽ từ chối. Chỉ thêm tham số `--van-nap` khi thật sự muốn nạp dữ liệu mẫu cùng lúc:

```
npm run du-lieu-mau -- --van-nap
```

Xóa dữ liệu mẫu: quản trị vào mục "Dữ liệu mẫu" trên giao diện và gõ lại đúng cụm từ xác nhận.
