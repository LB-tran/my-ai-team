# Nguồn và trạng thái kiểm chứng

**Viết ngày 30/12/2026.** Bảng này ghi mọi điều các bản hướng dẫn nói về nhà cung cấp bên ngoài, kèm trang đã đọc và trạng thái kiểm chứng.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

## Tình trạng tra cứu (ghi cho người viết và người kiểm)

- Các trang chính thức (`docs.oracle.com`, `tailscale.com`, `www.duckdns.org`, `learn.microsoft.com`) **không mở được** từ phiên tra cứu này: tên miền không phân giải được, do máy không được cấp quyền truy cập.
- Vì vậy, các thông tin dưới đây lấy từ **tóm tắt của công cụ tìm kiếm** và từ tài liệu tra cứu ngày 29/12/2026 (chỉ là gợi ý, nguồn thứ cấp). **Không có mục nào được xác nhận bằng cách đọc trực tiếp trang chính thức.**
- Trạng thái dùng trong bảng:
  - **Đã đọc trên trang chính thức**: chưa có mục nào.
  - **Tóm tắt từ tìm kiếm, chưa mở trang**: thông tin được tóm tắt từ kết quả tìm kiếm có địa chỉ chính thức, nhưng chưa đối chiếu trực tiếp.
  - **Chưa xác minh được**: không tìm được nguồn đáng tin, hoặc nguồn mâu thuẫn.

Ngày đọc: 30/12/2026.

---

## Bảng nguồn

### Oracle Cloud (Cách A)

| Điều đã viết | Nơi đã đọc (địa chỉ) | Ngày đọc | Trạng thái |
|---|---|---|---|
| Kiểu máy `VM.Standard.E2.1.Micro` miễn phí, tối đa 2 máy, có CPU AMD và 1 GB RAM (mẫu) | `https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm` (qua tóm tắt tìm kiếm) | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang. Số 1 GB RAM lấy từ bài hướng dẫn cũ, chưa xác minh |
| Máy Arm `VM.Standard.A1.Flex`: 3.000 giờ OCPU và 18.000 giờ GB mỗi tháng | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang. Không dùng trong hướng dẫn, chỉ nhắc |
| Ảnh Ubuntu nằm trong danh mục miễn phí; có Ubuntu 24.04 | Không xác minh được | 30/12/2026 | **Chưa xác minh được.** Bài hướng dẫn cũ dùng Ubuntu 22.04 hoặc 18.04 |
| Đăng ký cần thẻ quốc tế để xác minh; có thể tạm giữ một khoản nhỏ | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Vùng chính không đổi được sau khi đăng ký | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Tên các nút và đường dẫn menu (Create instance, Change image, Change shape, Add Ingress Rules, Security List, Stop, Terminate, Generate a key pair...) | Không xác minh được | 30/12/2026 | **Chưa xác minh được.** Ghi theo kinh nghiệm, cần soát trên trang |
| Mở cổng ở danh sách bảo mật (Security List) của mạng ảo, và tường lửa trong máy Ubuntu | Tóm tắt từ bài hướng dẫn cũ (Ubuntu thường bật iptables chặn HTTP) | 30/12/2026 | Chưa xác minh được trên trang chính thức |
| Máy nhàn rỗi có thể bị thu hồi: xét trong 7 ngày, CPU phần trăm 95 dưới 20% | `https://docs.oracle.com/en-us/iaas/Content/FreeTier/resourceref.htm` (qua tóm tắt tìm kiếm) | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang. **Có mâu thuẫn**: một bài thảo luận ghi 10% |
| Cảnh báo trước khi dừng máy nhàn rỗi qua thư điện tử | Bài thảo luận cộng đồng | 30/12/2026 | Chưa xác minh được. Chỉ là kinh nghiệm người dùng |
| Chưa có cách chính thức để không bị thu hồi | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |

### DuckDNS (Cách A)

| Điều đã viết | Nơi đã đọc (địa chỉ) | Ngày đọc | Trạng thái |
|---|---|---|---|
| Trang chính: `https://www.duckdns.org` | Không mở được | 30/12/2026 | Chưa xác minh được |
| Đăng nhập bằng tài khoản bên thứ ba (không nêu tên cụ thể) | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Tên miền con dạng `<ten>.duckdns.org`; trường nhập IP ("current ip") và nút cập nhật | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Tự cập nhật IP khi máy đổi địa chỉ | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Tên miền dùng được cho chứng chỉ HTTPS của Caddy | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |

### Tailscale Funnel (Cách B)

| Điều đã viết | Nơi đã đọc (địa chỉ) | Ngày đọc | Trạng thái |
|---|---|---|---|
| Funnel cần MagicDNS, HTTPS certificates, thuộc tính `funnel` trong chính sách (nodeAttrs) | `https://tailscale.com/docs/features/tailscale-funnel` (qua tóm tắt tìm kiếm) | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Bật HTTPS ở mục DNS, "Enable HTTPS" trong "HTTPS Certificates" | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Thêm Funnel vào chính sách bằng "Add Funnel to policy" ở "Access controls" | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Chứng chỉ được ghi vào sổ công khai nên tên máy có thể bị lộ | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Cổng cho phép 443, 8443, 10000 | Trang thứ cấp (SSD Nodes), không phải trang chính thức | 30/12/2026 | **Chưa xác minh được** trên trang chính thức |
| Cú pháp hiện hành `tailscale funnel --bg 3004`, `funnel status`, tắt bằng `funnel --https=443 off` hoặc `funnel reset` | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Đường dẫn `C:\Program Files\Tailscale\tailscale.exe` | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Funnel có gửi kèm `X-Forwarded-For`, `X-Forwarded-Proto` không; có giữ địa chỉ mạng thật không | Không tìm được trang nào xác nhận | 30/12/2026 | **Chưa xác minh được.** Bài thứ cấp gợi ý địa chỉ có thể là địa chỉ của nút trung gian, không phải người dùng thật. **Phải thử trước khi dùng** |
| Có chạy nền và tự chạy lại sau khởi động; cấu hình Funnel có được giữ không | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Gói miễn phí có dùng được Funnel không | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |
| Giới hạn băng thông | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |

### Windows (Cách A và B)

| Điều đã viết | Nơi đã đọc (địa chỉ) | Ngày đọc | Trạng thái |
|---|---|---|---|
| Windows 10 và 11 có sẵn `ssh`, `scp` nếu cài tính năng OpenSSH Client | `https://learn.microsoft.com/en-us/windows-server/administration/openssh/openssh_install_firstuse` (qua tóm tắt tìm kiếm) | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang. OpenSSH Client là tính năng tùy chọn, không luôn có sẵn |
| Cài qua Cài đặt → Hệ thống → Tính năng tùy chọn → "Thêm tính năng tùy chọn", tìm OpenSSH Client | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Lệnh `Add-WindowsCapability -Online -Name OpenSSH.Client~~~~0.0.1.0` (PowerShell có quyền quản trị) | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa thử |
| `ssh` và `scp` nằm trong `C:\Windows\System32\OpenSSH\` | Như trên | 30/12/2026 | Tóm tắt từ tìm kiếm, chưa mở trang |
| Lệnh `icacls` để sửa quyền tệp khóa | Không có nguồn chính thức trong phiên này | 30/12/2026 | Chưa xác minh được, chưa thử |
| Cài Tailscale trên Windows bằng tệp `.exe`; chạy khi đăng nhập | Không xác minh được | 30/12/2026 | **Chưa xác minh được** |

### Caddy (dùng cho Cách A và cách C)

| Điều đã viết | Nơi đã đọc (địa chỉ) | Ngày đọc | Trạng thái |
|---|---|---|---|
| Caddy tự lấy chứng chỉ HTTPS (automatic HTTPS) | Tài liệu tra cứu ngày 29/12/2026 có trích `https://caddyserver.com/docs/automatic-https` (không mở trang) | 30/12/2026 | Chưa xác minh được |
| Gói `caddy` có trong kho Ubuntu 24.04 (phiên bản 2.6.2) | Thiết kế đợt 7, mục 22.4 (Leader tự thử tải gói) | 30/12/2026 | Chưa đối chiếu trên trang chính thức. Ghi theo thiết kế |
| Caddy 2.6.2 ghi đúng địa chỉ nguồn trong nhật ký; `X-Forwarded-For` do người ngoài gửi bị bỏ qua | Thử trong máy thử của đợt 7 (backend), không phải trang chính thức | 30/12/2026 | Đã thử trong máy thử với Caddy 2.6.2. Trên máy chủ thật vẫn kiểm lại bằng điện thoại (cột Địa chỉ mạng) |

---

## Những điều cần soát trước khi phát hành

1. Mở từng trang chính thức khi có quyền truy cập, và đổi trạng thái các dòng trên.
2. Riêng với Funnel: thử thật để biết header và địa chỉ mạng gửi đến phần mềm, trước khi viết "Địa chỉ mạng được ghi đúng".
3. Riêng với Oracle: kiểm mục miễn phí và ngưỡng nhàn rỗi, vì hai nguồn đang mâu thuẫn.
4. Ghi ngày mở trang và tên người kiểm vào cột "Ngày đọc".
