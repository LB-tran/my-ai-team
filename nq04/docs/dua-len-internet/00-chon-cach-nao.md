# Đưa hệ thống NQ 04 lên Internet: chọn cách nào?

**Viết ngày 30/12/2026.** Bản nháp, chưa thử trên máy thật.

> Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm.

Trang này so ba cách đặt máy chủ cho hệ thống. Đọc xong, chọn một cách, rồi mở đúng hướng dẫn của cách đó.

Hệ thống hiện chạy trong mạng nội bộ của cơ quan. Muốn người ngoài cơ quan dùng được, hoặc muốn thử từ điện thoại ngoài mạng, phải đặt hệ thống lên một máy có địa chỉ Internet và có HTTPS (địa chỉ bắt đầu bằng `https://`, có ổ khóa trên trình duyệt).

---

## So ba cách

| | Cách A | Cách B | Cách C |
|---|---|---|---|
| **Máy đặt ở đâu** | Máy ảo Ubuntu thuê miễn phí của Oracle Cloud (máy ở nước ngoài) | Máy Windows của Ban, đặt tại cơ quan, đưa ra Internet qua Tailscale Funnel | Hạ tầng của Văn phòng Tỉnh ủy, tên miền do CNTT cấp (trong hướng dẫn, `nq04.vi-du.vn` chỉ là tên ví dụ; thay bằng tên miền thật của Ban) |
| **HTTPS và tên miền** | Tên miền miễn phí DuckDNS, HTTPS do Caddy tự lấy | Địa chỉ HTTPS do Tailscale cấp | Do bộ phận CNTT cấp |
| **Cần chuẩn bị gì** | Thư điện tử, số điện thoại, **thẻ ngân hàng quốc tế** (Visa hoặc Mastercard) để xác minh tài khoản (trang chính thức ghi cần số điện thoại và thẻ tín dụng; loại thẻ chưa xác minh, xem `nguon.md`) | Máy Windows 10 hoặc 11, cài bản thử trong `C:\nq04-thu` theo cách B Phần 1 và 2; một tài khoản Tailscale; máy phải bật và có mạng suốt thời gian thử | Văn bản đề nghị gửi bộ phận CNTT; máy chủ và tên miền do CNTT cấp; ý kiến đồng ý của CNTT |
| **Ai làm được** | Người dùng được máy tính, làm theo từng bước. Cần một người biết dùng dòng lệnh để chạy các lệnh đã ghi sẵn | Người đã cài được hệ thống theo hướng dẫn cài đặt | Bộ phận CNTT Văn phòng Tỉnh ủy làm phần lớn. Đội kỹ thuật hỗ trợ phần phần mềm |
| **Mất khoảng bao lâu** | Lần đầu khoảng nửa ngày đến một ngày (ước lượng, chưa thử) | Khoảng 1 đến 2 giờ cho phần đường hầm (ước lượng, chưa thử) | Chưa đoán được, tùy thủ tục nội bộ của CNTT |
| **Được đưa số liệu thật không** | **Không.** Chỉ dữ liệu mẫu | **Không.** Chỉ dữ liệu mẫu | **Có**, sau khi CNTT đồng ý và có HTTPS |
| **Điểm yếu** | Máy ở nước ngoài. Nhà cung cấp có thể thu hồi máy nếu thấy ít dùng. Máy miễn phí có lúc hết chỗ, không tạo được. Phải nhớ xóa máy sau khi thử | Máy của Ban phải bật suốt ngày. Máy tắt thì hệ thống tắt. Địa chỉ mạng thật của người dùng có thể không được giữ lại (chưa xác minh) | Chậm. Phụ thuộc quyết định của bộ phận khác |
| **Khi nào nên chọn** | Muốn cho lãnh đạo và CNTT xem hệ thống chạy trên Internet thật, trước khi bàn tiếp | Muốn thử nhanh có người ngoài cơ quan truy cập, không cần máy mới | Đây là đường đi chính thức cho bản chạy thật |

---

## Lời khuyên cho người không rành kỹ thuật

1. **Bắt đầu bằng cách C.** Gửi danh sách câu hỏi trong `cau-hoi-gui-bo-phan-cntt.md` cho bộ phận CNTT Văn phòng Tỉnh ủy. Đây là việc phải làm trước, không thể thay bằng cách khác.
2. **Song song, có thể thử cách A hoặc B với dữ liệu mẫu** để lãnh đạo Ban và CNTT xem trước hệ thống chạy thế nào. Chọn một trong hai, không cần làm cả hai.
3. **Không nhập số liệu thật, không tải tài liệu thật** lên cách A hoặc B. Máy thuê ở nước ngoài và đường hầm của bên thứ ba không phải nơi đặt số liệu của cơ quan Đảng.
4. Trước khi nhập số liệu thật, làm đủ mục trong `truoc-khi-chay-chinh-thuc.md`.

---

## Đọc tiếp

- Cách A: `A-may-chu-thue-mien-phi.md`
- Cách B: `B-may-cua-ban-qua-duong-ham.md`
- Cách C: `C-van-phong-tinh-uy.md`
- Câu hỏi gửi CNTT: `cau-hoi-gui-bo-phan-cntt.md`
- Danh sách kiểm trước khi chạy chính thức: `truoc-khi-chay-chinh-thuc.md`
- Nguồn và trạng thái kiểm chứng: `nguon.md`
