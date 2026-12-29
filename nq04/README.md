# Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU

Đây là phần mềm dùng để Ban Nội chính Tỉnh ủy Thanh Hóa theo dõi việc thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU. Các xã, phường, sở, ngành và cơ quan có việc riêng đăng nhập để khai và gửi việc, số liệu nền; Phòng 2 xác nhận; Ban theo dõi chung toàn tỉnh.

Hiện tại phần mềm đang ở **bản dùng thử nội bộ, đợt 2**.

## Đợt 2 có gì

- Danh mục 79 nhiệm vụ, chia theo 14 nhóm, xem được ở mục **Danh mục nhiệm vụ**.
- Trang **Việc của đơn vị**: mỗi đơn vị thấy đúng việc của mình, khai tình trạng từng việc có thời hạn, gắn minh chứng (văn bản, tệp PDF hoặc dấu "Gửi theo đường văn bản mật"), và gửi Phòng 2 xác nhận. Việc quá hạn tự hiện.
- Trang **Số liệu nền** đến 31/12/2026: khai tình trạng các việc năm 2026, nhập hai số (số tiền còn phải thu hồi và số đơn còn tồn), gửi để Phòng 2 xác nhận hoặc trả lại.
- Trang **Chờ xác nhận** của Phòng 2: xác nhận, trả lại, hủy xác nhận việc và số liệu nền.
- Kho tệp PDF: tệp minh chứng tối đa 20 MB, chỉ nhận PDF.
- Bản nháp tự lưu khi ngừng gõ một lúc.
- Các chức năng của đợt 1 vẫn còn: đăng nhập, bốn quyền, nhập danh sách đơn vị từ Excel, quản trị tài khoản, nhật ký, dữ liệu mẫu.

Nhật ký các thao tác quan trọng. Phần mềm không có chức năng xóa hay sửa nhật ký. Người có quyền ghi tệp cơ sở dữ liệu trên máy chủ vẫn có thể can thiệp, nên máy chủ cần được đặt ở nơi chỉ người có trách nhiệm mới tiếp cận được.

## Đợt 2 chưa có gì

Các phần này sẽ làm ở các đợt sau:

- Kết quả từng quý của việc thường xuyên, báo cáo quý, quản lý kỳ báo cáo (đợt 3).
- Danh mục dự án, nhà đất dôi dư (đợt 4).
- Tổng hợp, biểu đồ, xuất Excel và Word (đợt 5).
- Quản trị danh mục từ giao diện, sao lưu và phục hồi tự động (đợt 6).

## Cần gì để chạy

- Máy tính chạy Windows (64-bit).
- Node.js 22 LTS mới nhất (phiên bản 22.16 trở lên).
- Cần mạng Internet **mỗi lần chạy `cai-dat.bat`**, kể cả khi chỉ cập nhật phần mềm, vì máy tải lại các thư viện cần thiết. Lúc chạy `chay.bat` không cần Internet.

## Tài liệu hướng dẫn

Các tài liệu nằm trong thư mục `docs`:

- [Hướng dẫn cài đặt và chạy hệ thống](docs/HUONG-DAN-CAI-DAT.md): dành cho người cài và người quản trị. Có cách sao lưu và cách dùng bản thử.
- [Hướng dẫn cập nhật từ bản đợt 1 lên bản đợt 2](docs/HUONG-DAN-CAP-NHAT.md): cập nhật mà không mất dữ liệu, và cách quay về bản cũ.
- [Hướng dẫn tự thử bản dùng thử, đợt 1](docs/HUONG-DAN-DUNG-THU-DOT-1.md): bảng kiểm các điều kiện nghiệm thu của đợt 1.
- [Hướng dẫn tự thử bản dùng thử, đợt 2](docs/HUONG-DAN-DUNG-THU-DOT-2.md): mười ba bài thử với dữ liệu mẫu, có bảng ghi kết quả.

## Các tệp chạy trên Windows

| Tệp | Dùng để |
|---|---|
| `cai-dat.bat` | Cài đặt lần đầu, hoặc cập nhật cơ sở dữ liệu sau khi cập nhật phần mềm |
| `chay.bat` | Mở hệ thống để dùng |
| `nap-du-lieu-mau.bat` | Nạp dữ liệu mẫu, chỉ dùng ở bản thử |
| `dat-lai-quan-tri.bat` | Đặt lại mật khẩu tài khoản quản trị khi quên mật khẩu |

## Ai phụ trách

- Ban Nội chính Tỉnh ủy Thanh Hóa (đầu mối là Phòng 2) quyết định nội dung nghiệp vụ, danh mục nhiệm vụ và quyền của từng người.
- Phần kỹ thuật do đơn vị phát triển phụ trách. Trước khi đưa vào dùng chính thức, cần có ý kiến của bộ phận công nghệ thông tin Tỉnh ủy.

## Lưu ý

- Các tệp `.bat` và các bước trong hướng dẫn **chưa được thử trên máy Windows thật** trong quá trình phát triển.
- Tài liệu và dữ liệu mẫu không chứa mật khẩu. Mật khẩu do người cài đặt tự đặt khi chạy `cai-dat.bat`. Mật khẩu tạm của các tài khoản thử chỉ hiện một lần trên màn hình khi nạp dữ liệu mẫu.
- Không nhập hoặc tải lên tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo.
