# Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU

Đây là phần mềm dùng để Ban Nội chính Tỉnh ủy Thanh Hóa theo dõi việc thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU. Các xã, phường, sở, ngành và cơ quan có việc riêng đăng nhập để khai và gửi việc, số liệu nền; Phòng 2 xác nhận; Ban theo dõi chung toàn tỉnh.

Hiện tại phần mềm đang ở **bản dùng thử nội bộ, đợt 7**, gồm mọi việc của đợt 6 cộng phần chuẩn bị đưa lên Internet. Đợt 6 đã qua kiểm toán nội bộ của nhóm làm phần mềm (xem dòng đầu tệp `AUDIT.md`). **Đợt 7 đã qua kiểm toán nội bộ, kết quả `PASSED` ghi ở dòng đầu tệp `AUDIT.md`, nhưng mới đo trên máy thử.** Đợt 7 **chưa đặt lên máy chủ thật**, chưa có tên miền thật, chưa có đường hầm thật nào. Cách A và cách B trong [docs/dua-len-internet](docs/dua-len-internet/00-chon-cach-nao.md) chỉ dùng với dữ liệu mẫu. Bản này **chưa được thử trên máy Windows thật** và **chưa phải bản chạy chính thức**.

## Đợt 7 có gì

- **Chế độ Internet** (`CHAY_TREN_INTERNET=1`, mặc định tắt): khi bật, phần mềm từ chối chạy nếu cấu hình thiếu và nói rõ thiếu gì. Trong mạng nội bộ không cần bật.
- **Giới hạn số lần gọi:** theo địa chỉ mạng, theo tài khoản, và đăng nhập sai theo địa chỉ mạng. Vượt mức thì trả câu báo "Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại."
- **Tải tệp PDF:** mỗi tài khoản một lượt tải cùng lúc, có thời hạn cho một lượt, và giới hạn số lượt cả hệ thống.
- **Không cho máy tìm kiếm ghi nhận** hệ thống: trang có thẻ `noindex`, `robots.txt` chặn, mọi phản hồi có `X-Robots-Tag`.
- **Tệp cài cho máy chủ Ubuntu 24.04** (`scripts/may-chu/`): cài, cập nhật, lệnh hằng ngày (sao lưu, phục hồi, đặt lại quản trị, dữ liệu mẫu), dịch vụ tự chạy và lớp HTTPS Caddy.
- **Tự mở trên Windows** khi đăng nhập Windows (`tu-khoi-dong.bat`, `go-tu-khoi-dong.bat`). Dùng khi đưa lên Internet.
- **Ba cách đặt máy** để đưa lên Internet, trong [docs/dua-len-internet/00-chon-cach-nao.md](docs/dua-len-internet/00-chon-cach-nao.md). Cách A (máy ảo Ubuntu miễn phí) và cách B (máy Windows của Ban qua đường hầm) chỉ dùng dữ liệu mẫu. Cách C (hạ tầng Văn phòng Tỉnh ủy) cần ý kiến của bộ phận công nghệ thông tin.
- Lượt sửa ngày 01/01/2027 (sau kiểm toán bản hướng dẫn cách B): các chỗ nhỏ của phần mềm (thông báo khi `ALLOWED_HOSTS` ghi sai dạng hoặc kèm `:443`; dòng địa chỉ in khi bật chế độ Internet; bổ sung phép kiểm lại ở bước nhập Excel nhà đất), hướng dẫn cách B sửa theo kiểm toán (dùng Command Prompt thay cho PowerShell), và giới hạn `LOGIN_RATE_LIMIT` được ghi vào các hướng dẫn. Kết quả kiểm toán của lượt này ghi ở dòng đầu `AUDIT.md`.
- Đợt 7 không đổi cấu trúc cơ sở dữ liệu. Các biến `.env` mới đều có giá trị mặc định.

## Đợt 6 có gì

- Trang **Quản trị**: tài khoản (cấp tài khoản cho Ban, khóa, mở khóa, đặt lại mật khẩu, cấp lại mật khẩu hàng loạt), nhập danh sách đơn vị từ Excel có xem trước, kỳ báo cáo (tạo kỳ, sửa hạn nộp, mở, khóa, mở lại kỳ có lý do).
- Trang **Nhiệm vụ** (danh mục): thêm việc vào một trong 14 nhóm, sửa, ẩn và hiện lại việc; xem trước ảnh hưởng trước khi lưu. Ẩn không xóa, các quý đã kết thúc giữ nguyên.
- Trang **Biểu số liệu**: thêm ô số liệu từ một kỳ, sửa ô, ẩn ô thường. Tám ô dùng trong công thức không ẩn được.
- Trang **Ngưỡng cảnh báo**: sáu ngưỡng cho cảnh báo số cao bất thường và tăng giảm so với quý trước, có khoảng cho phép và mặc định.
- **Sửa đơn vị** (từ Hồ sơ đơn vị): tên, loại, mục việc riêng, biểu số riêng; xem trước ảnh hưởng.
- **Sao lưu và phục hồi**: sao lưu tự động mỗi ngày, nút "Sao lưu ngay", lệnh `sao-luu.bat` và `phuc-hoi.bat` trên máy chủ. Phục hồi giữ nguyên dữ liệu cũ bên cạnh.
- **Nhật ký** xem được thay đổi trước và sau của các mục sửa danh mục.
- **Dữ liệu mẫu**: xóa toàn bộ dữ liệu mẫu trước khi dùng thật.
- Trang **Hướng dẫn** trong hệ thống, hiện đúng bản hướng dẫn của quyền đang đăng nhập.
- Cập nhật từ đợt 5 tự sao lưu trước khi đổi cơ sở dữ liệu.

## Đợt 6 chưa có gì

- Phục hồi qua trang web: chỉ làm trên máy chủ, bằng `phuc-hoi.bat`.
- Xóa đơn vị, thêm hay đổi tên nhóm việc, đổi mã việc hay mã ô đã có số liệu.
- Ảnh chụp màn hình trong hướng dẫn sử dụng.
- Mẫu thể thức chính thức của Ban cho bản Word (bản hiện tại vẫn là dự thảo).

## Đợt 5 có gì

- Trang **Tổng quan** (Phòng 2 và Lãnh đạo): tình hình báo cáo quý theo loại đơn vị, việc cần xử lý trước, mười việc chung, việc giao riêng (một bảng, mỗi nhóm một dòng), dự án và nhà đất.
- Trang **Số liệu** (có biểu đồ theo quý, theo loại đơn vị, và sáu số tự tính): chọn một chỉ tiêu, xem số theo quý.
- Trang **Bảng từng đơn vị**: mỗi đơn vị một dòng, lọc theo loại và theo dấu hiệu, tìm tên không dấu; trên điện thoại mỗi đơn vị là một dòng thu gọn.
- Trang **Khó khăn, đề xuất**: danh sách theo kỳ và loại đơn vị.
- **Hồ sơ đơn vị** của Ban: số liệu các quý, cột "Từ đầu năm", "Mức giữa đơn vị cùng loại", liên kết sang danh sách dự án, nhà đất.
- Xuất Excel (số liệu từng đơn vị, danh mục nhiệm vụ, dự án và nhà đất) và Word (dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy), theo quý hoặc cả năm.
- Số liệu chỉ tính trên báo cáo đã xác nhận. Không có chỗ nào xếp hạng đơn vị.

## Đợt 5 chưa có gì

Các phần này sẽ làm ở các đợt sau:

- Mẫu thể thức của Ban cho bản Word (bản hiện tại là dự thảo, có chữ DỰ THẢO).
- Chạy chính thức: cần ý kiến của bộ phận công nghệ thông tin Tỉnh ủy trước khi đưa vào dùng chính thức.

## Đợt 4 có gì

- Trang **Dự án, nhà đất của đơn vị**: khai nhà, đất dôi dư và dự án, công trình tồn đọng; phương án xử lý, hạn, ngày xử lý xong, minh chứng (văn bản hoặc tệp PDF); bỏ mục khai nhầm có lý do và khôi phục; đánh dấu "Đơn vị không có" cho từng loại.
- Nhập hàng loạt từ tệp Excel (tệp mẫu, xem trước từng dòng, thêm một lần).
- Trang **Dự án, nhà đất** của Ban: số đếm tình trạng, số đơn vị đã khai và chưa khai, xem theo xã, phường hoặc theo đơn vị, lọc, tìm không dấu, xuất Excel.
- Cảnh báo có thể trùng; so sánh hai mục; gộp, hủy gộp; giữ riêng.
- Mục **Hồ sơ đơn vị** có khối số đếm dự án, nhà đất; phần 2 của **Số liệu nền** cho biết đơn vị đã khai hai loại nhà, đất và dự án chưa.

## Đợt 3 có gì

- Báo cáo quý: đơn vị nhập 12 số và các ô riêng, hệ thống tự tính sáu số, kết quả việc thường xuyên, khó khăn, đề xuất, số báo cáo, ngày ký, người lập, tệp PDF đã ký số.
- Kiểm tra trước khi gửi: tám điều chặn và các cảnh báo; cảnh báo tăng giảm, ký trước ngày cuối quý và nộp sau hạn hiện cho đơn vị và Phòng 2, cảnh báo số cao bất thường chỉ Phòng 2 và Lãnh đạo thấy.
- Quản trị mở, khóa, mở lại kỳ báo cáo quý và sửa hạn nộp; Phòng 2 xác nhận, trả lại, hủy xác nhận báo cáo quý.

- Danh mục 79 nhiệm vụ, chia theo 14 nhóm, xem được ở mục **Danh mục nhiệm vụ**.
- Trang **Việc của đơn vị**: mỗi đơn vị thấy đúng việc của mình, khai tình trạng từng việc có thời hạn, gắn minh chứng (văn bản, tệp PDF hoặc dấu "Gửi theo đường văn bản mật"), và gửi Phòng 2 xác nhận. Việc quá hạn tự hiện.
- Trang **Số liệu nền** đến 31/12/2026: khai tình trạng các việc năm 2026, nhập hai số (số tiền còn phải thu hồi và số đơn còn tồn), gửi để Phòng 2 xác nhận hoặc trả lại.
- Trang **Chờ xác nhận** của Phòng 2: xác nhận, trả lại, hủy xác nhận việc và số liệu nền.
- Kho tệp PDF: tệp minh chứng tối đa 20 MB, chỉ nhận PDF.
- Bản nháp tự lưu khi ngừng gõ một lúc.
- Các chức năng của đợt 1 vẫn còn: đăng nhập, bốn quyền, nhập danh sách đơn vị từ Excel, quản trị tài khoản, nhật ký, dữ liệu mẫu.

Nhật ký các thao tác quan trọng. Phần mềm không có chức năng xóa hay sửa nhật ký. Người có quyền ghi tệp cơ sở dữ liệu trên máy chủ vẫn có thể can thiệp, nên máy chủ cần được đặt ở nơi chỉ người có trách nhiệm mới tiếp cận được.

## Cần gì để chạy

- Máy tính chạy Windows (64-bit).
- Node.js 22 LTS mới nhất (phiên bản 22.16 trở lên).
- Cần mạng Internet **mỗi lần chạy `cai-dat.bat`**, kể cả khi chỉ cập nhật phần mềm, vì máy tải lại các thư viện cần thiết. Lúc chạy `chay.bat` không cần Internet.

## Tài liệu hướng dẫn

Các tài liệu nằm trong thư mục `docs`:

- [Hướng dẫn cài đặt và chạy hệ thống](docs/HUONG-DAN-CAI-DAT.md): dành cho người cài và người quản trị. Có cách sao lưu và cách dùng bản thử.
- [Hướng dẫn cập nhật phần mềm](docs/HUONG-DAN-CAP-NHAT.md): cập nhật từ bản đợt 6 lên bản đợt 7, từ bản đợt 5 lên bản đợt 6, từ bản đợt 4 lên bản đợt 5, từ bản đợt 3 lên bản đợt 4, từ bản đợt 2 lên bản đợt 3, và từ bản đợt 1 lên bản đợt 2. Cập nhật mà không mất dữ liệu thật, và cách quay về bản cũ.
- [Hướng dẫn tự thử bản dùng thử, đợt 1](docs/HUONG-DAN-DUNG-THU-DOT-1.md): bảng kiểm các điều kiện nghiệm thu của đợt 1.
- [Hướng dẫn tự thử bản dùng thử, đợt 2](docs/HUONG-DAN-DUNG-THU-DOT-2.md): mười ba bài thử với dữ liệu mẫu, có bảng ghi kết quả. Đã đổi sang ngày giả lập 15/07/2027.
- [Hướng dẫn tự thử bản dùng thử, đợt 3: báo cáo quý](docs/HUONG-DAN-DUNG-THU-DOT-3.md): mười bốn bài thử về báo cáo quý, dùng ngày giả lập 15/07/2027.
- [Hướng dẫn tự thử bản dùng thử, đợt 4: dự án, nhà đất](docs/HUONG-DAN-DUNG-THU-DOT-4.md): mười bài thử về danh mục dự án, nhà đất, dùng ngày giả lập 15/07/2027.
- [Hướng dẫn sử dụng theo từng quyền](docs/huong-dan/): năm bản cho Đơn vị (`don-vi.md`), Thẩm định Phòng 2 (`phong-2.md`), Lãnh đạo (`lanh-dao.md`), Quản trị (`quan-tri.md`), và sao lưu, phục hồi (`sao-luu-phuc-hoi.md`). Trang **Hướng dẫn** trong hệ thống hiện đúng bản của quyền đang đăng nhập.
- [Đưa hệ thống lên Internet](docs/dua-len-internet/00-chon-cach-nao.md): ba cách đặt máy, cách làm, câu hỏi gửi bộ phận công nghệ thông tin, danh sách kiểm trước khi chạy chính thức. Thư mục `docs/dua-len-internet/`.
- [Hướng dẫn tự thử bản dùng thử, đợt 6: ô và việc mới, sửa đơn vị, ngưỡng, sao lưu và phục hồi](docs/HUONG-DAN-DUNG-THU-DOT-6.md): mười hai bài thử, dùng ngày giả lập 15/07/2027.
- [Hướng dẫn tự thử bản dùng thử, đợt 5: số liệu tổng hợp](docs/HUONG-DAN-DUNG-THU-DOT-5.md): mười bài thử về tổng quan, số liệu, bảng từng đơn vị, hồ sơ Ban, xuất Excel và Word, quyền truy cập, dùng ngày giả lập 15/07/2027.

## Các tệp chạy trên Windows

| Tệp | Dùng để |
|---|---|
| `cai-dat.bat` | Cài đặt lần đầu, hoặc cập nhật cơ sở dữ liệu sau khi cập nhật phần mềm |
| `chay.bat` | Mở hệ thống để dùng |
| `nap-du-lieu-mau.bat` | Nạp dữ liệu mẫu, chỉ dùng ở bản thử |
| `dat-lai-quan-tri.bat` | Đặt lại mật khẩu tài khoản quản trị khi quên mật khẩu |
| `sao-luu.bat` | Sao lưu dữ liệu bằng tay trên máy chủ; có thể chạy khi hệ thống đang mở |
| `phuc-hoi.bat` | Phục hồi dữ liệu từ một bản sao lưu. Phải đóng `chay.bat` trước |
| `tu-khoi-dong.bat` | Tự mở `chay.bat` khi đăng nhập Windows. Chỉ dùng khi đưa lên Internet |
| `go-tu-khoi-dong.bat` | Tắt việc tự mở ở trên |

## Ai phụ trách

- Ban Nội chính Tỉnh ủy Thanh Hóa (đầu mối là Phòng 2) quyết định nội dung nghiệp vụ, danh mục nhiệm vụ và quyền của từng người.
- Phần kỹ thuật do đơn vị phát triển phụ trách. Trước khi đưa vào dùng chính thức, cần có ý kiến của bộ phận công nghệ thông tin Tỉnh ủy.

## Lưu ý

- Các tệp `.bat` và các bước trong hướng dẫn **chưa được thử trên máy Windows thật** trong quá trình phát triển.
- Tài liệu và dữ liệu mẫu không chứa mật khẩu. Mật khẩu do người cài đặt tự đặt khi chạy `cai-dat.bat`. Mật khẩu tạm của các tài khoản thử chỉ hiện một lần trên màn hình khi nạp dữ liệu mẫu.
- Không nhập hoặc tải lên tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo.
