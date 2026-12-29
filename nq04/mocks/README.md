# Dữ liệu mẫu (mocks)

Thư mục này chứa dữ liệu mẫu cho **bản dùng thử** của hệ thống theo dõi NQ 04 và CTr 27.

- Toàn bộ tên đơn vị và tên đăng nhập ở đây là **tên mẫu** (ví dụ "Xã Mẫu 01", `xa_mau01`), **không phải** đơn vị thật.
- Không có mật khẩu trong các tệp này. Mật khẩu tạm của các tài khoản thử được in ra màn hình một lần khi nạp.

Các tệp:

- `don-vi-mau.json`: 20 đơn vị mẫu.
- `tai-khoan-ban-mau.json`: 2 tài khoản mẫu của Ban Nội chính.

Cách nạp (chạy trong thư mục `nq04/`, trên máy chủ):

```
npm run du-lieu-mau
```

Nếu trong hệ thống đã có đơn vị thật, lệnh sẽ từ chối. Chỉ thêm tham số `--van-nap` khi thật sự muốn nạp dữ liệu mẫu cùng lúc:

```
npm run du-lieu-mau -- --van-nap
```

Xóa dữ liệu mẫu: quản trị vào mục "Dữ liệu mẫu" trên giao diện và gõ lại đúng cụm từ xác nhận.
