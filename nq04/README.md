# Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU

Đây là phần mềm dùng để Ban Nội chính Tỉnh ủy Thanh Hóa theo dõi việc thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU. Các xã, phường, sở, ngành và cơ quan có việc riêng đăng nhập để báo cáo; Ban theo dõi và tổng hợp chung toàn tỉnh.

Hiện tại phần mềm đang ở **bản dùng thử nội bộ, đợt 1**.

## Đợt 1 có gì

- Cài đặt và tạo tài khoản quản trị đầu tiên trên chính máy chạy phần mềm.
- Đăng nhập bằng tên đăng nhập và mật khẩu. Sai 5 lần thì tài khoản bị tạm khóa 15 phút. Lần đăng nhập đầu phải đổi mật khẩu. Hết 30 phút không thao tác thì tự đăng xuất.
- Bốn quyền: Đơn vị, Thẩm định, Lãnh đạo, Quản trị. Mỗi người chỉ xem được phần việc của quyền mình.
- Quản trị nhập danh sách đơn vị từ file Excel, có bước xem trước; cấp, khóa, mở khóa và đặt lại mật khẩu tài khoản.
- Nhật ký các thao tác quan trọng. Phần mềm không có chức năng xóa hay sửa nhật ký. Người có quyền ghi tệp cơ sở dữ liệu trên máy chủ vẫn có thể can thiệp, nên máy chủ cần được đặt ở nơi chỉ người có trách nhiệm mới tiếp cận được.
- Dữ liệu mẫu để thử. Dữ liệu mẫu chỉ là tên giả như "Xã Mẫu 01", không phải đơn vị thật.

## Đợt 1 chưa có gì

Nhiệm vụ và số liệu của từng đơn vị, báo cáo quý, dự án và nhà đất, tổng hợp và biểu đồ, xuất Excel và Word, quản trị danh mục, sao lưu và phục hồi tự động. Các phần này sẽ làm ở các đợt sau.

## Cần gì để chạy

- Máy tính chạy Windows (64-bit).
- Node.js 22 LTS mới nhất (phiên bản 22.16 trở lên).
- Có mạng Internet **một lần** khi cài đặt, để tải các thư viện cần thiết. Khi đã cài xong, lúc chạy không cần Internet.

## Tài liệu hướng dẫn

- [Hướng dẫn cài đặt và chạy hệ thống](docs/HUONG-DAN-CAI-DAT.md): dành cho người cài và người quản trị.
- [Hướng dẫn tự thử bản dùng thử, đợt 1](docs/HUONG-DAN-DUNG-THU-DOT-1.md): bảng kiểm để người dùng tự kiểm các điều kiện nghiệm thu.

## Các tệp chạy trên Windows

| Tệp | Dùng để |
|---|---|
| `cai-dat.bat` | Cài đặt lần đầu, hoặc cài lại sau khi cập nhật phần mềm |
| `chay.bat` | Mở hệ thống để dùng |
| `nap-du-lieu-mau.bat` | Nạp dữ liệu mẫu, chỉ dùng ở bản thử |
| `dat-lai-quan-tri.bat` | Đặt lại mật khẩu tài khoản quản trị khi quên mật khẩu |

## Ai phụ trách

- Ban Nội chính Tỉnh ủy Thanh Hóa (đầu mối là Phòng 2) quyết định nội dung nghiệp vụ, danh mục nhiệm vụ và quyền của từng người.
- Phần kỹ thuật do đơn vị phát triển phụ trách. Trước khi đưa vào dùng chính thức, cần có ý kiến của bộ phận công nghệ thông tin Tỉnh ủy.

## Lưu ý

Tệp này và các hướng dẫn không chứa mật khẩu. Mật khẩu do người cài đặt tự đặt khi chạy `cai-dat.bat`, và mật khẩu tạm của các tài khoản thử chỉ hiện một lần trên màn hình khi nạp dữ liệu mẫu.
