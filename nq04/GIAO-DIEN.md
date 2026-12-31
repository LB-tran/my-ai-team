# Quy ước giao diện: Hệ thống theo dõi NQ 04 và CTr 27

Tài liệu này là quy ước giao diện đã chọn: **phương án 1, "Trống đồng"**. Mọi trang làm sau (12 màn hình ở mục 10.1 của đặc tả) phải theo file này. Khi xong mỗi đợt, rà trang mới so với file này (mục 19).

File này tự đủ để người viết trang khác làm theo, không cần xem cuộc trò chuyện nào. Giá trị lấy từ file mẫu, ghi tên biến CSS kèm giá trị. Dòng nào không có trong file mẫu và chỉ là đề xuất được đánh dấu **(đề xuất, bản mẫu chưa có)**.

## 1. Phạm vi và file mẫu

- Dùng cho mọi trang của hệ thống. Trang mới phải lấy CSS từ file mẫu, không viết lại màu, phông hay khoảng cách.
- File mẫu tham chiếu, đường dẫn tương đối trong kho:
  - `thiet-ke-nq04/phuong-an-1/giao-dien.css`: toàn bộ biến màu, phông, khoảng cách, nút, ô nhập, bảng, vòng, in ấn.
  - `thiet-ke-nq04/phuong-an-1/tong-quan.html`: mẫu khung trang Ban xem (đầu trang, vòng lớn, lưới 10 việc, bảng loại đơn vị, dự án và nhà đất, chân trang).
  - `thiet-ke-nq04/phuong-an-1/bao-cao-quy.html`: mẫu khung trang đơn vị nhập (ô số, ô tự tính, ô viết, tệp PDF, khối kiểm tra, dải dính đáy).
- Trang mẫu là bản vẽ tĩnh với số giả. Khi viết trang thật, thay số giả bằng dữ liệu thật, giữ nguyên cấu trúc và lớp CSS.
- Phông, hình, CSS đều nạp từ chỗ lưu tại chỗ. Trang không gọi địa chỉ ngoài nào.
- CSS của ứng dụng thật đặt tại `nq04/src/styles/`, chép từ file mẫu và giữ nguyên tên biến. Thành phần giao diện dùng chung đặt tại `nq04/src/components/ui/`.

## 2. Những điều phải giữ

Viết lại đủ ý của đặc tả mục 10.3:

1. Không thêm, bớt, đổi tên nhiệm vụ, số liệu, trường nhập, trạng thái, quyền và quy tắc kiểm tra của đặc tả. Tên nhiệm vụ CHUNG-01 đến CHUNG-10 và tên số liệu S01 đến S12 chép đúng từ đặc tả.
2. Đăng nhập một cổng, hai ô: "Tên đăng nhập" và "Mật khẩu". Chưa đăng nhập thì không hiện bất kỳ số liệu nào.
3. Không xếp hạng đơn vị dưới mọi hình thức, kể cả ghi "hạng 33/72" hay sắp bảng từ cao xuống thấp. Chỉ phân nhóm: đúng hạn, chậm, thiếu số liệu.
4. Không có trang xem công khai. Mọi trang và mọi tệp đều cần đăng nhập và đúng quyền.
5. Số `0` và "chưa có số liệu" phải nhìn khác nhau. Trạng thái luôn có chữ hoặc số đi kèm, không chỉ phân biệt bằng màu.
6. Đơn vị ở xã nhập được mà không cần tập huấn nhiều: chữ thường từ 16px, ô và nút cao từ 44px, chữ đủ tương phản với nền.
7. Dùng được trên điện thoại (390px, không kéo ngang cả trang), in được, chạy được khi không có Internet. Phông, thư viện, hình ảnh lưu tại chỗ.
8. Phông hiển thị đủ dấu tiếng Việt.
9. Không giống trang của Sơn La: menu dọc nền xanh đen bên trái, thẻ trắng, tông xanh dương, bản đồ các xã tô xanh lá.
10. Không tự vẽ cờ, huy hiệu, búa liềm, quốc huy, biểu trưng của tỉnh. Chỉ dùng cờ, huy hiệu theo mẫu Ban cung cấp, không tự vẽ. Chỗ cần huy hiệu để ô trống có chữ "Chỗ đặt huy hiệu (chờ Ban cung cấp)".
11. Số liệu trên trang mẫu là số giả, đơn vị tên "Xã Mẫu 01", "Phường Mẫu 01", "Sở Mẫu A", "Cơ quan Mẫu A". Không gán số giả cho đơn vị có thật.
12. Dữ liệu là số thật khi triển khai. Số giả và dòng "Số liệu minh họa" chỉ dùng cho bản dùng thử (mục 14 của đặc tả).

Thêm từ mục 16 (chưa làm trong bản này): không chia cụm địa bàn, không bản đồ, không xếp hạng đơn vị, không trang xem công khai, không biểu nhiệm vụ riêng theo KH 03, không nhắn tin nhắc tự động, không kết nối phần mềm khác, không đơn vị có hai cấp duyệt trên hệ thống. Không vẽ bản đồ, không có ô cụm địa bàn trên bất kỳ trang nào.

## 3. Màu

### 3.1. Bảng biến màu

Tên biến khai báo trong `:root` của `giao-dien.css`.

| Biến CSS | Mã | Dùng cho |
|---|---|---|
| `--nen` | `#231710` | Nền trang |
| `--nen-thanh` | `#2E1D13` | Thanh trên cùng, nền menu khi mở trên điện thoại |
| `--nhom` | `#2B1C13` | Nền nhóm nhập số (khối chứa nhiều ô) |
| `--khoi` | `#33231A` | Nền khối nội dung, nền ô nhập số (ô trên nền nhóm) |
| `--chu` | `#F4E9D8` | Chữ chính, tiêu đề, số lớn, chữ trên nút phụ |
| `--chu-phu` | `#C9B49A` | Chữ phụ, nhãn nhỏ, dòng công thức, gợi ý |
| `--nhan` | `#D08C3C` | Màu nhấn: đường viền nút chính, gạch chân số bấm được, đường kẻ thanh trên, mũi tên |
| `--duong` | `#5C4534` | Đường kẻ khối, viền nhạt |
| `--chim` | `#3F2E23` | Nền nút bị khóa, nền rãnh của vòng |
| `--o-nen` | `#FFF8EC` | Nền ô nhập, ô viết, ô chọn |
| `--o-chu` | `#1E1A14` | Chữ trong ô nhập |
| `--o-vien` | `#8A5A1F` | Viền ô nhập (2px) |
| `--o-goi` | `#6B5A48` | Chữ gợi ý (placeholder) trong ô nhập |
| `--ok` | `#8FD29A` | Hoàn thành, đã báo cáo, đạt, đã xác nhận, đã xử lý xong |
| `--dang` | `#F2DC8A` | Đang làm, còn hạn; đã gửi, chờ xác nhận |
| `--qua` | `#F39A8D` | Quá hạn |
| `--chua` | `#B9AB9A` | Chưa làm, nháp, chưa có số liệu, không phát sinh (đề xuất) |
| `--thieu` | `#D9822B` | Thiếu bản kế hoạch, chưa báo cáo, chưa nộp |
| `--loi` | `#FF8A7A` | Lỗi chặn gửi, trả lại, nút nguy hiểm |
| `--canh` | `#F2C14E` | Cảnh báo (vẫn gửi được), cao bất thường |

Các màu ngoài biến, dùng đúng một chỗ:

| Mã | Dùng cho |
|---|---|
| `#4A2E1C` | Nền dải "Số liệu minh họa" |
| `#1A110C` | Nền dải dính đáy |
| `#4A3327` | Nền số bấm được khi rê chuột |
| `#E0A05A` | Nút chính khi rê chuột |

### 3.2. Cặp chữ và nền đã tính

Tỷ lệ tương phản tính theo công thức WCAG (độ sáng tương đối), làm tròn hai chữ số. Chữ thường phải đạt từ 4,5:1.

| Chữ | Nền | Tỷ lệ | Dùng cho |
|---|---|---|---|
| `#F4E9D8` | `#231710` | 14,56:1 | Chữ chính trên nền trang |
| `#F4E9D8` | `#33231A` | 12,53:1 | Chữ chính trên khối |
| `#F4E9D8` | `#2B1C13` | 13,69:1 | Chữ chính trên nhóm nhập số |
| `#F4E9D8` | `#1A110C` | 15,49:1 | Chữ trên dải dính đáy |
| `#F4E9D8` | `#4A2E1C` | 10,30:1 | Chữ trên dải "Số liệu minh họa" |
| `#F4E9D8` | `#4A3327` | 9,75:1 | Số bấm được khi rê chuột |
| `#C9B49A` | `#231710` | 8,72:1 | Chữ phụ trên nền trang |
| `#C9B49A` | `#33231A` | 7,51:1 | Chữ phụ trên khối |
| `#C9B49A` | `#2B1C13` | 8,20:1 | Chữ phụ trên nhóm |
| `#C9B49A` | `#1A110C` | 9,28:1 | Chữ phụ trên dải dính đáy |
| `#C9B49A` | `#3F2E23` | 6,44:1 | Chữ trên nút bị khóa |
| `#D08C3C` | `#231710` | 6,24:1 | Liên kết và nhấn trên nền trang |
| `#D08C3C` | `#33231A` | 5,37:1 | Liên kết và nhấn trên khối |
| `#D08C3C` | `#2B1C13` | 5,87:1 | Liên kết và nhấn trên nhóm |
| `#D08C3C` | `#1A110C` | 6,64:1 | Liên kết và nhấn trên dải dính đáy |
| `#231710` | `#D08C3C` | 6,24:1 | Chữ trên nút chính |
| `#231710` | `#E0A05A` | 7,78:1 | Chữ trên nút chính khi rê chuột |
| `#8FD29A` | `#33231A` | 8,49:1 | Trạng thái "ok" dạng chữ trên khối |
| `#F2DC8A` | `#33231A` | 11,02:1 | Trạng thái "dang" dạng chữ trên khối |
| `#F39A8D` | `#33231A` | 7,03:1 | Trạng thái "qua" dạng chữ trên khối |
| `#B9AB9A` | `#33231A` | 6,70:1 | Trạng thái "chua" dạng chữ trên khối |
| `#D9822B` | `#33231A` | 5,14:1 | Trạng thái "thieu" dạng chữ trên khối |
| `#FF8A7A` | `#33231A` | 6,57:1 | Trạng thái "loi" dạng chữ trên khối |
| `#F2C14E` | `#33231A` | 8,96:1 | Trạng thái "canh" dạng chữ trên khối |
| `#231710` | `#8FD29A` | 9,87:1 | Nhãn đặc (nền màu, chữ tối): "Đạt", "Hoàn thành" |
| `#231710` | `#F2DC8A` | 12,80:1 | Nhãn đặc: "Đang làm, còn hạn" |
| `#231710` | `#F39A8D` | 8,17:1 | Nhãn đặc: "Quá hạn" |
| `#231710` | `#B9AB9A` | 7,79:1 | Nhãn đặc: "Chưa có số liệu" |
| `#231710` | `#D9822B` | 5,97:1 | Nhãn đặc: "Thiếu bản kế hoạch", "Chưa báo cáo" |
| `#231710` | `#FF8A7A` | 7,63:1 | Nhãn đặc: "Lỗi" |
| `#231710` | `#F2C14E` | 10,41:1 | Nhãn đặc: "Cảnh báo" |
| `#1E1A14` | `#FFF8EC` | 16,40:1 | Chữ trong ô nhập |
| `#6B5A48` | `#FFF8EC` | 6,25:1 | Chữ gợi ý trong ô nhập |
| `#FF8A7A` | `#231710` | 7,63:1 | Chữ lỗi trên nền trang |

Cặp không được dùng cho chữ thường:

- `#D08C3C` trên `#4A2E1C`: 4,41:1. Không đặt chữ liên kết hay chữ nhấn trên dải "Số liệu minh họa". Chữ đậm trên dải dùng `#F4E9D8`.
- `#D08C3C` trên `#F2C14E`: 1,67:1. Mũi tên và gạch chân trong ô cao bất thường không dùng màu này; dùng màu chữ của ô (`#231710`, 10,41:1).
- `#8A5A1F` trên `#231710`: 2,97:1. Viền này chỉ dùng trên nền sáng của ô nhập. Trên nền tối không dùng viền này làm cách nhận biết duy nhất.
- `#5C4534` trên `#231710`: 1,96:1. Chỉ dùng làm đường kẻ trang trí, không mang thông tin.
- Mọi chữ màu trạng thái đặt trên nền màu trạng thái khác. Chữ tối trên nhãn màu, không đặt chữ màu trên nền màu.

Dấu hiệu đi kèm màu trạng thái luôn là chữ. Ô màu chỉ là phần phụ.

### 3.3. Màu của ô nhập và trạng thái nhập

- Ô nhập bình thường: nền `--o-nen`, chữ `--o-chu`, viền 2px `--o-vien`.
- Ô có lỗi chặn gửi: viền 3px `--loi`. Thêm câu lỗi cạnh ô (mục 8).
- Ô có cảnh báo: viền 3px `--canh`. Thêm câu cảnh báo cạnh ô.
- Ô đang có tiêu điểm: viền ngoài 3px `--chu`, lệch ra 2px (theo bản mẫu, đo ở 1440px: 16 ô chữ và 10 ô viết đều hiện viền này, kể cả khi bấm chuột). Viền ngoài này là đường nhận biết, không chỉ đổi màu.

## 4. Phông chữ

### 4.1. Họ phông và tệp

| Họ | Độ đậm | Tệp tại chỗ (trong `thiet-ke-nq04/phuong-an-1/phong-chu/`) | Dùng cho |
|---|---|---|---|
| Noto Serif | 700 | `noto-serif-vietnamese-700-normal.woff2`, `noto-serif-latin-700-normal.woff2` | Tiêu đề trang, tiêu đề khối, số lớn, số trong vòng |
| Source Sans 3 | 400 | `source-sans-3-vietnamese-400-normal.woff2`, `source-sans-3-latin-400-normal.woff2` | Chữ thân, ghi chú, ô viết |
| Source Sans 3 | 600 | `source-sans-3-vietnamese-600-normal.woff2`, `source-sans-3-latin-600-normal.woff2` | Nhãn, nút, tên mục menu, mã việc |

- Mỗi họ có hai tệp (bản `vietnamese` và `latin`) và có dải `unicode-range` riêng. Khi viết `@font-face` mới, chép đúng `unicode-range` từ file mẫu.
- Giấy phép: `GIAY-PHEP-Noto-Serif.txt` và `GIAY-PHEP-Source-Sans-3.txt` nằm cùng thư mục phông.
- Phông dự phòng: `--serif` là `"Noto Serif", Georgia, "Times New Roman", serif`; `--sans` là `"Source Sans 3", "Segoe UI", Arial, sans-serif`.
- Giới hạn: mỗi phương án tối đa hai họ phông và năm tệp độ đậm. Mẫu dùng ba độ đậm.
- Độ đậm trong ứng dụng thật chỉ dùng các tổ hợp có tệp: Noto Serif 700; Source Sans 3 400 và 600. Chữ Source Sans 3 đậm dùng 600, không dùng 700: trình duyệt sẽ lấy tệp gần nhất, nên chữ không đúng độ đậm ghi trong bảng.

### 4.2. Cỡ chữ theo vai trò

Giá trị lấy từ file mẫu. Không dưới 16px cho bất kỳ chữ nào nhìn thấy được, kể cả chữ trong SVG (chữ SVG tính theo kích thước sau khi co giãn, nên đặt chữ bằng HTML phủ lên SVG).

| Vai trò | Font | Ghi chú |
|---|---|---|
| Tiêu đề trang (`h1`) | `700 clamp(34px, 4vw, 44px)/1.12 var(--serif)` | Một lần mỗi trang |
| Tiêu đề khối (`h2`) | `700 clamp(24px, 2.4vw, 28px)/1.25 var(--serif)` | |
| Tiêu đề nhóm nhỏ (`h3`) | `600 20px/1.35 var(--sans)` | |
| Câu bắt buộc (mục 8 của đặc tả; xem mục 10.5) | `700 clamp(22px, 2.4vw, 28px)/1.35 var(--serif)` | Noto Serif có tệp 700 |
| Số lớn ở giữa vòng lớn | `700 clamp(44px, 6vw, 56px)/1 var(--serif)` | Trên điện thoại 44px |
| Số trong vòng nhỏ | `700 30px/1 var(--serif)` | Kèm "/ 20" 16px |
| Số lớn trong ô tự tính và dự án | `700 26px/1.2 var(--serif)` đến `700 30px/1.1 var(--serif)` | |
| Chữ thân | `400 16px/1.5 var(--sans)` | Chữ thường tối thiểu 16px |
| Nhãn ô nhập | `600 16px/1.35 var(--sans)` | |
| Chữ trong ô nhập | `600 20px/1.3 var(--sans)` | |
| Chữ trong ô viết | `400 18px/1.5 var(--sans)` | |
| Nút | `600 18px/1.2 var(--sans)` | |
| Mã việc, mã số S01 | `600 16px/1.4 var(--sans)` (mã số) và `600 18px/1.2 var(--sans)` (mã việc) | |
| Tên thương hiệu trên thanh | `600 18px/1.25 var(--sans)` | Trên điện thoại 17px |

Ghi chú: một số chỗ dùng 17px hoặc 18px trên điện thoại. Không dùng cỡ dưới 16px.

### 4.3. Số, ngày, ký hiệu

- Số: dấu chấm ngăn nghìn, dấu phẩy thập phân: `1.250,5`, `320,0`, `480,5`. Số không có phần thập phân vẫn viết không phẩy: `11`, `1.090`. Tỷ lệ: `30,6%`.
- Ngày: `dd/mm/yyyy`, ngày và tháng luôn hai chữ số: `06/07/2027`, `10/07/2027`, `01/04/2027`, `08/04/2027`.
- Số 0 hiện là `0`. Ô số liệu trống hiện là dấu gạch ngang `–` đi kèm chữ "Chưa có số liệu" (xem mục 9).
- Ký hiệu: chỉ dùng ký tự có trong bộ phông đã nạp. Có sẵn: chữ Latin, dấu tiếng Việt, `›` (mũi tên đơn, dùng sau số bấm được), `·` (chấm giữa), `–` (gạch ngang), `×` và `!`. Không dùng `✓`, `▲`, `●`, `→` vì không nằm trong bộ phông đã nạp. Nếu cần dấu tích hoặc tam giác, vẽ bằng SVG nội tuyến có chữ đi kèm.

## 5. Khoảng cách, lưới, bo góc, viền

### 5.1. Thang khoảng cách (giá trị đang dùng)

| Vai trò | Giá trị | Nơi dùng |
|---|---|---|
| Khoảng giữa các khối trang | `gap: 24px` | `.trang` |
| Khoảng giữa các khối trên điện thoại | `gap: 18px` | `.trang` dưới 721px |
| Đệm trong khối | `clamp(18px, 2.4vw, 28px)` (điện thoại 16px) | `.khoi` |
| Đệm trong nhóm nhập số | `clamp(16px, 2vw, 22px)` (điện thoại 14px) | `.nhom` |
| Đệm trong ô nhập số | 14px (điện thoại 12px) | `.so-nhap` |
| Khoảng trong ô nhập số | 10px (điện thoại 8px) | `.so-nhap` |
| Khoảng giữa các lưới thẻ | 16px (điện thoại 12px) | `.luoi-vong` |
| Khoảng giữa các ô số | 14px ở mọi bề rộng (bản mẫu đo) | `.luoi-so` |
| Đệm mục menu | 10px ngang, 6px dọc | `.muc a` |
| Đệm dải dính đáy | 10px dọc, `clamp(16px, 3vw, 32px)` ngang | `.day-dinh` |

### 5.2. Bề rộng, mốc màn hình, cuộn

- Bề rộng tối đa của nội dung: 1240px, căn giữa. Đệm hai bên: `clamp(16px, 3vw, 32px)`.
- Mốc bề rộng đang dùng:
  - từ 1100px trở xuống: lưới 6 việc chung thành 3 cột; lưới 3 cột nhập số thành 2 cột;
  - từ 1023px trở xuống: menu chuyển thành nút "Mục" và lớp phủ;
  - từ 1024px: thanh mục hiện đầy đủ, ô đánh dấu của menu ẩn khỏi thứ tự Tab;
  - từ 721px đến 1023px: khung "Xuất báo cáo" neo về phía trái của khối tiêu đề;
  - 720px trở xuống: điện thoại (một cột, thẻ thời hạn bố cục ngang);
  - 400px trở xuống: nút không có chiều rộng tối thiểu.
- Đệm cuộn cho tiêu điểm (để ô đang chọn không khuất dưới dải dính): `html { scroll-padding-bottom: 104px }` từ 721px; `132px` dưới 721px. Đo: dải dính cao 85,4px từ 721px; 115,5px dưới 721px.
- Đệm đáy trang có dải dính: trang cần dải phải có `padding-bottom` bằng chiều cao dải cộng 24px. Đang dùng: 110px từ 721px, 140px dưới 721px. Đo lại khi đổi nội dung dải.

### 5.3. Bo góc, viền, bóng

- Bo góc: 3px cho nhãn và ô màu chú giải; 4px cho nút, ô nhập, khung nhỏ; 6px cho khối, thẻ, nhóm; 50% cho vòng tròn số; 999px cho chip số đếm.
- Viền: 1px `--duong` cho khối và thẻ; 2px cho ô nhập và nút; 3px cho tiêu điểm, lỗi và cảnh báo; viền nét đứt 1px `--chu-phu` cho khối tự tính; viền nét đứt 2px cho ô huy hiệu.
- Bóng: không dùng bóng đổ trên màn hình. Trong bản in không dùng bóng.
- Chuyển động: không có hiệu ứng chuyển động trong mẫu. Trang thật không thêm chuyển động; nếu thêm thì bọc trong `@media (prefers-reduced-motion: no-preference)`.

## 6. Khung trang dùng chung

Mọi trang có các phần sau, theo đúng thứ tự:

1. **Thanh trên cùng** (`.thanh`): nền `--nen-thanh`, đường kẻ dưới 3px `--nhan`, đệm `12px clamp(16px, 3vw, 40px)`, cao tối thiểu một dòng. Từ trái sang phải:
   - Tên hệ thống: "Hệ thống theo dõi NQ 04 / CTr 27" (18px, đậm) và dòng phụ "Ban Nội chính Tỉnh ủy Thanh Hóa" (16px, `--chu-phu`). Tên đầy đủ "Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU" đặt trong thuộc tính `title`.
   - Hoa văn trống đồng 44 × 44px màu `--nhan` cạnh tên hệ thống. Đây là **hình trang trí, không phải huy hiệu**. Đang chờ Ban quyết giữ hay bỏ (mục 18). Mặc định: giữ, không dùng làm biểu trưng chính thức.
   - Thanh mục chính (`nav aria-label="Mục chính"`) và khối người dùng.
   - Khối người dùng: tên người đăng nhập (16px, 600), "Đổi mật khẩu", "Đăng xuất" (cao 44px).
2. **Đường phụ trên thanh:** liên kết "← Về trang chọn phương án" (chỉ trong bản mẫu, không dùng ở trang thật) và liên kết sang trang đối ứng. Chữ 16px, `--chu-phu`, gạch chân, cao 44px.
3. **Nút "Mục" trên điện thoại:** nhãn `label` cao 44px, có ba vạch và chữ "Mục". Khi mở, lớp phủ toàn màn hình (xem mục 12).
4. **Dòng kỳ và hạn nộp** (dưới thanh, trên tiêu đề): "Kỳ quý II/2027 (01/04/2027 – 30/06/2027)" và "Hạn nộp 10/07/2027, còn 4 ngày" (chữ `--nhan`, đậm). Dòng kỳ và hạn nộp chỉ có ở trang gắn với một kỳ báo cáo; trang Đăng nhập, Đổi mật khẩu và Quản trị không có dòng này.
5. **Tiêu đề trang** (`h1`), và dòng người đang xem: "Đang xem: [tên người dùng], quyền [tên quyền]" (16px, `--chu-phu`). Tên quyền lấy từ mục 3.1 của đặc tả.
6. **Dải "Số liệu minh họa"**: chỉ hiện khi hệ thống còn dữ liệu mẫu, ở mọi trang kể cả trang Đăng nhập. Vị trí: trên trang đã đăng nhập, ở đầu phần nội dung và phía trên tiêu đề trang; trên trang Đăng nhập, ngay dưới khối đăng nhập (mục 20.1). Khung: nền `#4A2E1C`, viền 2px `--nhan`, bo góc 4px, đệm `10px 14px`, chữ `--chu` 16px. Chữ "Số liệu minh họa." đậm, phần còn lại thường: "Đây là dữ liệu mẫu của bản dùng thử, không phải số liệu thật." Dải này có cả ở chân trang. Khi hệ thống hết dữ liệu mẫu thì bỏ dải.
7. **Nội dung chính**, chia thành khối.
8. **Chân trang:** dòng "Số liệu minh họa." đậm ở chân trang (dòng thứ hai) và ô huy hiệu bên phải (xem mục 6.1 dưới đây). Viền trên 1px `--duong`.

### 6.1. Ô huy hiệu

- Kích thước: tối thiểu 240px rộng, 96px cao, bố cục nằm giữa.
- Viền nét đứt 2px `--chu-phu`, bo góc 6px, chữ `--chu-phu` 16px.
- Chữ đúng: "Chỗ đặt huy hiệu (chờ Ban cung cấp)".
- Không vẽ huy hiệu, cờ, búa liềm, quốc huy trên bất kỳ trang nào.

### 6.2. Hoa văn trống đồng

- Hình SVG 240 × 240, tâm (120, 120): ba vòng tròn bán kính 40, 80, 112, nét 1,5; mười hai tia từ bán kính 96 đến 112 cách đều 30 độ; một ngôi sao tám cánh bán kính 14 ở tâm; màu `--nhan`, không tô đầy.
- Vị trí và số lần: nền vòng lớn trên trang Tổng quan (một lần); góc thanh trên (một lần, 44px); trang Báo cáo quý có một hoa văn mờ 30% ở đầu trang: 150px trên máy tính, 110px khi thu hẹp (từ 1023px), 96px trên điện thoại (từ 720px).
- Trên trang Tổng quan, đĩa nền `#33231A` che ngôi sao và vòng bên trong để số giữa vòng đọc được. Trong bản in đĩa đổi sang trắng.

## 7. Điều hướng và tiêu đề

### 7.1. Thanh mục chính (màn hình từ 1024px)

- Các mục đặt ngang, `gap: 4px 6px`. Mỗi mục là liên kết cao 44px, đệm `6px 10px`, viền dưới 3px trong suốt.
- Mục đang mở: chữ `--nhan`, viền dưới 3px `--nhan`, đậm 600, có `aria-current="page"`.
- Rê chuột: viền dưới 3px `--nhan`.
- Mục có số đếm (ví dụ "Chờ xác nhận (4)"): chip `--nhan` nền, chữ `--nen`, đậm, bo 999px, tối thiểu 28px rộng.
- Tên mục của trang Tổng quan (Ban xem): Tổng quan; Chờ xác nhận; Dự án, nhà đất toàn tỉnh; Số liệu và biểu đồ; Bảng từng đơn vị; Hồ sơ đơn vị.
- Tên mục của trang đơn vị: Việc của đơn vị; Báo cáo quý; Dự án, nhà đất của đơn vị; Số liệu nền.
- Mục menu đặt trong `<nav aria-label="Mục chính">`.
- Mỗi quyền chỉ thấy mục của mình (mục 3.1 và 3.2 của đặc tả): đơn vị vào "Việc của đơn vị"; thẩm định và lãnh đạo vào "Tổng quan"; quản trị vào "Quản trị" (mục chính riêng, thêm vào menu cho quyền Quản trị).
- Mục "Chờ xác nhận" (trang Tổng quan) dành cho quyền Thẩm định: đặc tả mục 10.1 ghi Thẩm định là người dùng màn hình này; mục 3.1 không cho Lãnh đạo xác nhận. Lãnh đạo không có mục này (quyết định, câu hỏi số 11, mục 17).

### 7.2. Nút "Mục" và lớp phủ trên điện thoại (dưới 1024px)

- Nhãn "Mục" cao 44px, viền 2px `--nhan`, bo 4px, đệm `6px 14px`, ba vạch cao 2px rộng 20px.
- (Cách của bản mẫu tĩnh.) Nhãn là phần nhìn thấy. Ô đánh dấu thật nằm ngay trước thanh, ẩn bằng opacity 0. Tab tới được ô đánh dấu, phím cách mở menu.
- Trang thật (ứng dụng): nút "Mục" là nút thật có `aria-expanded`. Enter và phím cách đều mở; Esc đóng; khi mở, tiêu điểm chuyển vào lớp phủ và quay về nút "Mục" khi đóng.
- Lớp phủ: toàn màn hình, nền `--nen`, đệm `20px 16px 40px`, cuộn dọc được.
- Đầu lớp phủ: tên hệ thống 20px `--nhan`, đậm.
- Lưới 2 cột cho sáu mục; mỗi ô cao tối thiểu 88px, viền 2px `--duong`, nền `--khoi`, chữ 20px đậm, đệm 12px. Mục đang mở viền `--nhan`.
- Khối người dùng bên dưới lưới, mỗi liên kết cao 48px, chữ 18px.
- Nút "Đóng menu" dưới cùng bên phải, viền 2px `--chu-phu`, cao 44px.

### 7.3. Tiêu đề trang

- `h1` một lần mỗi trang. Tiêu đề đặt ngay dưới dòng kỳ và hạn nộp.
- Trang Báo cáo quý: "Báo cáo quý II/2027", dòng dưới có tên đơn vị "Đơn vị: Xã Mẫu 01, loại Xã, phường", chip trạng thái và dòng "Lưu nháp lần cuối lúc 09:15 ngày 06/07/2027".
- Thẻ `<title>` của mỗi trang: "<Tên trang> · Theo dõi NQ 04 / CTr 27" (ví dụ "Tổng quan · Theo dõi NQ 04 / CTr 27"); tên trang lấy từ tên mục menu của trang đó. Quy ước này là đề xuất.

### 7.4. Liên kết trong trang

- Liên kết bình thường: chữ `--nhan`, gạch chân 1px, khoảng cách gạch 3 đến 4px, cao 44px khi là khối bấm.
- Liên kết "Đi tới S05" (trong khối kiểm tra) đặt cao 44px, chữ `--chu`, gạch chân.
- Không dùng liên kết bọc cả một khối chứa nhiều liên kết khác.

## 8. Nút, liên kết, ô nhập và biểu mẫu

### 8.1. Nút

| Loại | Nền | Chữ | Viền | Tỷ lệ | Ghi chú |
|---|---|---|---|---|---|
| Chính (`.nut.chinh`) | `--nhan` | `--nen` | 2px `--nhan` | 6,24:1 | Hành động chính: "Xuất báo cáo" (dạng menu), "Lưu" |
| Chính khi rê chuột | `#E0A05A` | `--nen` | 2px `--nhan` | 7,78:1 | |
| Phụ (`.nut`) | trong suốt | `--chu` | 2px `--nhan` | 14,56:1 trên nền trang | "Lưu nháp", "Chọn tệp PDF" |
| Phụ khi rê chuột | `rgba(208, 140, 60, 0.18)` | `--chu` | 2px `--nhan` | | |
| Nguy hiểm (đề xuất, bản mẫu chưa có) | trong suốt | `--loi` | 2px `--loi` | 7,63:1 trên nền trang | Dùng cho "Xóa", "Khóa tài khoản". Chữ kèm chữ "Xóa" hoặc "Khóa", không chỉ màu |
| Bị khóa (`.nut:disabled`) | `--chim` | `--chu-phu` | 2px `--duong` | 6,44:1 | Lý do hiện trong nút, dưới chữ nhãn, chữ 16px |

- Chiều cao mọi nút tối thiểu 44px. Chiều rộng tối thiểu 150px trên máy tính; trên điện thoại chiều rộng bằng hai cột.
- Nút bị khóa phải nói lý do ngay trong nút (ví dụ "Gửi báo cáo" và dòng dưới "Còn 3 lỗi phải sửa"). Chữ nói lý do 16px.
- Nút "Xuất báo cáo" là dạng menu (`details` và `summary`): nền `--nhan`, chữ `--nen`, cao 44px. Mẫu có thêm mũi tên "▾" (U+25BE), ký tự nằm ngoài bộ phông đã nạp, nên trang thật bỏ mũi tên này (đề xuất). Menu mở ra gồm: chọn kỳ (`select`, 44px) với hai lựa chọn "Quý II/2027" và "Cả năm 2027"; bốn liên kết (Excel: bảng số liệu từng đơn vị; Excel: danh mục nhiệm vụ; Excel: danh mục dự án, nhà đất; Word: dự thảo báo cáo quý trình Ban Thường vụ Tỉnh ủy), mỗi liên kết cao 44px; dòng "Chọn được theo quý hoặc cả năm." (16px).

### 8.2. Số bấm được (mục 11 của đặc tả)

- Mọi con số trên trang tổng hợp đều bấm được. Số đứng một mình hoặc trong câu đều dùng cùng kiểu.
- Kiểu: chữ `--chu`, đậm 700, gạch chân 2px `--nhan`, khoảng cách gạch 4px, đệm ngang 2px, bo 3px.
- Mũi tên: `›` màu `--nhan` ngay sau số, cách một khoảng trắng. (Đề xuất.) Trong ô có nền màu (ô cao bất thường, ô đậm nhạt ở mục 9.3), số, gạch chân và mũi tên dùng chung màu chữ của ô: `--nen` trên `--canh` (10,41:1), `--chu` trên `#4A2E1C` (10,30:1).
- Rê chuột: nền `#4A3327`; mũi tên đổi sang `--chu` (9,75:1 trên nền này; `--nhan` chỉ đạt 4,18:1).
- Trong dòng chữ thường, số bấm được dùng `white-space: nowrap` để số và mũi tên không tách dòng.
- Vùng bấm: số bấm được thấp hơn 44px. Đây là điểm còn mở (mục 18). Mặc định của mẫu: giữ như hiện nay. Ô nhập, ô viết, nút và khối bấm khác đều đạt 44px.
- Số bấm được không dùng trong chữ mô tả quy tắc (ví dụ "Bấm vào con số để xem danh sách" là chữ thường, không có số).

### 8.3. Liên kết dạng khối

- Dòng việc cần xử lý trước: khối cao tối thiểu 44px, viền 1px `--duong`, nền `--nen`, bo 4px, đệm `12px 14px`. Rê chuột: viền `--nhan`, nền `#2E1F16`. Số thứ tự là vòng tròn 40px nền `--nhan`, chữ `--nen`, đậm.
- Thẻ liên kết không chứa số: viền 1px `--duong`, cao 44px.

### 8.4. Tiêu điểm bằng bàn phím

- Liên kết, nút và `summary` khi có tiêu điểm: viền ngoài 3px `--chu`, lệch 2px. Đây là viền `:focus-visible`.
- Ô nhập có tiêu điểm: viền ngoài 3px `--chu`, lệch 2px (như bản mẫu, mục 3.3).
- Ô đánh dấu "Chưa có số liệu": viền ngoài 3px `--chu` trên chính ô đánh dấu 24px (bản mẫu đo).
- Ô đánh dấu chọn dòng trong bảng: viền ngoài 3px `--chu`, lệch 2px quanh chính ô đánh dấu (cùng quy tắc mục 19, điểm 18).
- Ô đánh dấu ẩn của menu (điện thoại): viền ngoài 3px `--chu` trên nhãn "Mục".

### 8.5. Ô nhập số

Mỗi ô số có, theo thứ tự:

1. Mã và tên: mã "S01" trên nền `--nhan`, chữ `--nen`, cao 16px (đậm); tên 16px, 600, `--chu`.
2. Dòng thông tin 16px `--chu-phu`, một đoạn: "Đơn vị tính: Cuộc · Căn cứ: Ý 6, 7, 10 · Ai báo: Cơ quan chủ trì cuộc đó". Ghép một dòng để gọn trên điện thoại.
3. Nhãn ô: "Số (cuộc)" 16px 600, `--chu`, đặt trên ô.
4. Ô nhập: `<input type="text" inputmode="decimal">`, cao 44px, chữ 20px 600, nền `--o-nen`, chữ `--o-chu`, viền 2px `--o-vien`, bo 4px, đệm `8px 12px`. Gợi ý trong ô "Nhập số" bằng `--o-goi`.
5. Hộp "Chưa có số liệu": `label` cao 44px, ô đánh dấu 24px, màu nhấn `--nhan`, chữ 16px `--chu`. Khi chọn, hiện ô lý do.
6. Ô lý do (bắt buộc khi chọn "Chưa có số liệu"): nhãn "Lý do chưa có số liệu (bắt buộc)", textarea nền `--o-nen`, cao tối thiểu 96px, chữ 18px.
7. Thông báo lỗi hoặc cảnh báo ngay dưới ô (mục 8.7).

Quy tắc hiện ô lý do (cách của bản mẫu tĩnh): trên trình duyệt có `:has()`, ô lý do ẩn khi không chọn, hiện khi chọn; trình duyệt cũ không có `:has()` thì hiện sẵn. Trang thật: ô lý do hiện khi người dùng chọn "Chưa có số liệu", bằng trạng thái của ứng dụng.

Ô số không có ô lý do khi đã nhập số. Ô số để trống mà không chọn "Chưa có số liệu" là lỗi chặn gửi.

### 8.6. Ô viết, ô ngày, tệp PDF

- Ô viết kết quả, khó khăn, đề xuất: textarea nền `--o-nen`, viền 2px `--o-vien`, chữ 18px, cao tối thiểu 120px, `resize: vertical`, `maxlength="1000"`.
- Bộ đếm dưới ô viết: chữ 16px đậm, `--chu-phu`, căn phải, dạng "110/1.000 ký tự". Số dùng dấu chấm ngăn nghìn.
- Lời nhắc cạnh ô viết, cạnh nút tải tệp và cạnh ô khó khăn, đề xuất (bắt buộc, mục 12 của đặc tả). Chữ nguyên văn: "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo." Trình bày: chữ 16px, `--chu`, không khung, dấu "!" màu `--nhan` đậm đứng trước. Đặt ngay dưới ô hoặc nút.
- Lời nhắc mục 12 đặt cạnh bốn ô viết của đợt 2 ("Lý do chậm", "Lý do không phát sinh", "Ý kiến trả lại", "Lý do hủy xác nhận"), ngay dưới ô, dạng gọn (thành phần LoiNhacMat với gon): cùng chữ nguyên văn, khoảng cách hẹp, có ký hiệu "!" đứng trước. Trong khối hẹp (khối cập nhật việc, khối thẩm định) không rút chữ, chỉ rút khoảng cách. (INFO-28)
- Ô ngày: nhãn "Ngày ký", ô `type="text"` cao 44px, `inputmode="numeric"`, gợi ý "Định dạng dd/mm/yyyy" (16px).
- Tệp PDF: khối có tên tệp (16px, đậm), dòng "Đã tải lên · 1,8 MB · Chỉ nhận PDF, tối đa 20 MB." (16px); dòng "Bắt buộc khi gửi." chỉ hiện ở việc bắt buộc tệp (CHUNG-01, ARCHITECTURE.md 17.11 điểm 11), nút "Chọn tệp PDF" (phụ, 44px) là `label` chứa `input type="file" accept="application/pdf"` phủ kín nút, rồi lời nhắc mục 8.6.
- Ô số báo cáo: ô chữ, gợi ý "Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU." (16px).

### 8.7. Ba mức: lỗi chặn gửi, cảnh báo vẫn gửi được, đạt

Mỗi mức có màu, chữ và ký hiệu riêng, và luôn hiện ở ô liên quan lẫn khối kiểm tra.

| Mức | Nhãn (chữ) | Ký hiệu | Màu nhãn (nền) | Màu chữ nhãn | Viền ô | Màu viền khối thông báo | Tỷ lệ nhãn |
|---|---|---|---|---|---|---|---|
| Lỗi chặn gửi | "Lỗi" | × | `#FF8A7A` | `#231710` | 3px `--loi` | 4px trái `--loi` | 7,63:1 |
| Cảnh báo, vẫn gửi được | "Cảnh báo" | ! | `#F2C14E` | `#231710` | 3px `--canh` | 4px trái `--canh` | 10,41:1 |
| Đạt | "Đạt" | (không có) | `#8FD29A` | `#231710` | không | không | 9,87:1 |

- Nhãn là chữ 16px đậm, đệm `2px 10px`, bo 3px, nền theo bảng.
- Ký hiệu "×" hoặc "!" đặt trước nhãn trong cùng khung (đề xuất cho trang thật; mẫu chỉ có chữ).
- Thông báo lỗi nói rõ sai ở đâu. Ví dụ đúng: "Lỗi chặn gửi: S05 (3 người) lớn hơn S03 (2 người)." và "Lỗi chặn gửi: Số 31 đã dùng cho báo cáo quý I/2027, ký ngày 08/04/2027." Ví dụ sai: "Dữ liệu không hợp lệ".
- Ví dụ cảnh báo: "Cảnh báo: S09 tăng 5,5 lần so với quý trước (quý I/2027: 2 đơn; quý này: 11 đơn). Vẫn gửi được."
- Ô sai có `aria-invalid="true"` và `aria-describedby` trỏ tới id của câu thông báo (`err-S05`, `err-S06`, `err-bc`). Ô cảnh báo có `aria-describedby` trỏ tới `canh-S09`.

Khối kiểm tra trước khi gửi (đặt cuối trang, trước chân trang):

- Tiêu đề "Kiểm tra trước khi gửi" và dòng "Lỗi và cảnh báo cũng hiện ngay tại ô liên quan."
- Ba nhóm, mỗi nhóm có tiêu đề 20px: "Lỗi chặn gửi (3)", "Cảnh báo, vẫn gửi được (1)", "Các mục đã đạt (6)".
- Mỗi dòng: nhãn (mức) rồi câu thông báo. Dòng lỗi và cảnh báo có liên kết "Đi tới S05" (cao 44px, dưới câu, chữ `--chu`, gạch chân), trỏ tới neo của ô liên quan. Neo có `scroll-margin-block-start` đủ để không bị dải dính che.
- Mục đã đạt không có liên kết.

### 8.8. Thanh dính đáy (dải gửi báo cáo)

- Cố định dưới màn hình (`position: fixed`, `inset-inline: 0`, `bottom: 0`), `z-index: 60`.
- Nền `#1A110C`, viền trên 3px `--nhan`, đệm `10px clamp(16px, 3vw, 32px)`.
- Nội dung: tóm tắt "3 lỗi · 1 cảnh báo" (18px, đậm, "lỗi" màu `--loi`, "cảnh báo" màu `--canh`); nút "Lưu nháp" (phụ); nút "Gửi báo cáo" (bị khóa khi còn lỗi, dòng lý do "Còn 3 lỗi phải sửa").
- Chiều cao đo được: 85,4px từ 721px; 115,5px dưới 721px. Trên điện thoại hai nút nằm hai cột, tóm tắt một dòng riêng.
- Trang có dải dính phải đặt đệm đáy và `scroll-padding-bottom` theo mục 5.2.

### 8.9. Trợ năng cho biểu mẫu

- Nhãn (`label`) đặt trước mọi ô, không dùng gợi ý làm nhãn.
- Ô bắt buộc có chữ "(bắt buộc)" trong nhãn; không chỉ dùng dấu sao.
- Liên kết chỉ có số (ví dụ "11") trong bảng và dòng tổng hợp: thêm thuộc tính `aria-label` nêu rõ nghĩa (ví dụ "11 đơn vị đã xác nhận"). Đây là việc còn mở (mục 18).
- Vùng thông báo lỗi tự đọc (`aria-live="polite"`) cho khối kiểm tra: còn mở (mục 18).

## 9. Bảng

### 9.1. Bảng đơn vị theo loại (trang Tổng quan)

- Bảng có chú thích (`caption`) 16px `--chu-phu` ở trên: "Theo loại đơn vị (đơn vị mẫu)".
- Hàng tiêu đề: `th scope="col"`, chữ 16px 600 `--chu-phu`, căn phải với cột số, căn trái với cột tên.
- Cột đầu: `th scope="row"`, chữ 16px `--chu`, rộng 34% (điện thoại 30%).
- Cột số: căn phải, mỗi số là liên kết số bấm được (mục 8.2).
- Dòng cộng: đậm, viền trên 1px `--duong`. Không có dòng cộng trùng với tiêu đề.
- Đường kẻ dưới mỗi hàng 1px `--duong`.
- Tiêu đề cột theo bảng 11.1: "Đã xác nhận" và "Trả lại" là nhãn trên trang; "Đã gửi, chờ xác nhận" là cách hiện đề xuất, chờ Ban quyết (câu hỏi số 3, mục 17), còn đặc tả mục 8 gọi trạng thái này là "Đã gửi". "Chưa nộp" là nhóm đếm, không phải trạng thái.
- Trên điện thoại: bảng giữ năm cột, tiêu đề 16px, ô số căn phải, không cuộn ngang. Tiêu đề cột có thể xuống hai dòng.
- Chuỗi dài không có dấu cách (tên đăng nhập, tên tệp, tên đơn vị, tiêu đề) không làm cả trang tràn ngang. Ngoài bảng, chuỗi đó ngắt giữa chữ trong vùng nội dung của trang (lớp `.trang`, tiêu đề `h1` đến `h3`, khối mật khẩu tạm, tên tệp). Trong ô bảng trên máy tính, ô chỉ ngắt theo từ và không bị bóp hẹp: nếu chuỗi dài hơn bảng thì bảng cuộn ngang bên trong khung bảng (`.bang-wrap`), trang không cuộn. Bảng có số cột thay đổi (số ô do Quản trị thêm, 12 đến 24 ô hiện có): khung `.bang-tong-hop-wrap` cuộn ngang và có tên vùng, bấm được bằng Tab; cột tên đơn vị có bề rộng tối thiểu 160 px và đứng yên bên trái khi cuộn; cột số có bề rộng tối thiểu 72 px (đủ cho `1.234,5`); thứ tự dòng không đổi, không thêm sắp xếp, `0` và "chưa có số liệu" vẫn khác nhau. In: chữ số 10 pt, khung không cuộn; bảng 24 cột in trên khổ 800 px còn chật (ghi nhận, không cắt cột). Trên điện thoại, mỗi ô là một khối đủ bề rộng và chuỗi dài ngắt giữa chữ khi cần; liên kết trong ô co theo ô. Khung bảng có thanh cuộn là một điểm dừng Tab (role region, nhãn lấy từ chú thích bảng, viền 3px `--chu`). Ngày, giờ, số, địa chỉ mạng, tiêu đề cột, nhãn trạng thái và nút trong bảng không bao giờ ngắt giữa chữ ở mọi bề rộng từ 320 đến 1440px; chỉ ngắt giữa các từ. Tên đăng nhập và chữ ngắn thông thường không bị ngắt khi còn chỗ. Đã đo ở 320, 390, 768, 1024 và 1440px (đề xuất cho trang thật).
- Mã việc (CHUNG-03, VPTU-01, IV.3) giữ một dòng ở mọi bảng và danh sách; không ngắt sau dấu gạch ngang. Ô mã trong bảng có tên "mã" được bọc để không xuống dòng; ở 320px không tràn ngang. (INFO-30)

### 9.2. Việc giao riêng (trang Tổng quan)

- Khối dạng lưới (không dùng `table`), cột: tên cơ quan, số việc riêng, việc có thời hạn, việc mỗi quý, việc mỗi năm.
- Hàng tiêu đề chữ `--chu-phu` 600, viền dưới 2px `--duong`.
- Hàng cộng cuối, đậm, không viền dưới.
- Tên cơ quan dài tới khoảng 70 ký tự được xuống dòng, không cắt. Khối phải chịu được số nhóm việc riêng tăng thêm, không cố định ở một con số.
- Tiêu đề khối không ghi số nhóm hay số việc.
- Trên điện thoại: mỗi nhóm là một khối một cột, mỗi ô có nhãn 16px đứng trước (ví dụ "Việc mỗi quý: "), tiêu đề hàng ẩn.

### 9.3. Bảng từng đơn vị (đã chốt, đợt 5)

- Mỗi đơn vị một dòng. Sắp theo loại đơn vị rồi theo tên. Không có nút sắp từ cao xuống thấp.
- So sánh chỉ trong cùng loại đơn vị và cùng một số liệu (đặc tả mục 11). Khi so, bỏ qua các ô cao bất thường.
- Cột: tên đơn vị (liên kết mở hồ sơ), loại, đủ 12 số chung (S01 đến S12), tình trạng báo cáo (có ghi rõ, ví dụ "Đã xác nhận", "Đã gửi, chờ xác nhận" theo bảng 11.1).
- Bộ lọc: loại đơn vị; có số cao bất thường; còn ô chưa có số liệu; chưa nộp báo cáo. Ô tìm theo tên, gõ có dấu hoặc không dấu đều được.
- Ô số `0` hiện là `0`. Ô chưa có số liệu hiện dấu "–" kèm chữ "Chưa có số liệu" (đặt trong chú thích hàng hoặc tiêu đề phụ, không chỉ dấu gạch).
- Dòng cộng: chỉ tính báo cáo đã xác nhận. Ghi rõ dòng cộng là "Cộng (báo cáo đã xác nhận)".
- Ô cao bất thường (cảnh báo số cao, mục 9 của đặc tả): nền `--canh`, chữ `--nen` đậm (10,41:1), nhãn chữ "Cao bất thường" có vạch đứng bên trái (không dấu chấm than, đợt 6 INFO-95). Khác hẳn ô đậm nhạt thường; không đưa vào thang đậm nhạt của cột.
- Ô đậm nhạt (đề xuất, bản mẫu chưa có; chưa dựng): nền `--khoi` cho ô thấp, nền `#4A2E1C` cho ô cao bình thường, chữ `--chu` (12,53:1 trên `--khoi`, 10,30:1 trên `#4A2E1C`). Hai nền chỉ lệch nhau 1,22:1, nên hai mức này không đủ để nhìn ra ngay số lớn và số nhỏ. Đã chốt và đã dựng (mục 22): ba mức nền `--khoi` (mức 1), `#4A2E1C` (mức 2), `#4A3327` (mức 3); mức 0 không tô. Dấu hiệu ngoài màu là một, hai hoặc ba vạch đứng trong ô, vẽ bằng SVG màu `--nhan` (vạch trên `#4A3327` đạt 4,18:1, đồ họa cần 3:1). Chữ trong ô luôn `--chu` (12,53:1 trên `--khoi`, 10,30:1 trên `#4A2E1C`, 9,75:1 trên `#4A3327`). Chú giải bắt buộc nêu rõ ô đậm là số lớn.
- Cột toàn số nhỏ (lớn nhất dưới 4) không làm nổi bật số 1.
- Số có dấu chấm ngăn nghìn (mục 4.3): `tabular-nums` nếu phông hỗ trợ. Căn phải.
- Trên điện thoại: mỗi đơn vị là một khối, các số đặt thành lưới hai cột có nhãn 16px. Không có cột cuộn ngang.

### 9.4. Mẫu số bằng 0

- Tỷ lệ có mẫu số bằng 0 hiện "Không phát sinh", không hiện 0%. Áp dụng cho tỷ lệ thu hồi và tỷ lệ giải quyết đơn (mục 5.3 của đặc tả).

### 9.5. Số tự tính (khối không sửa)

- Khối nền `--nen`, viền nét đứt 1px `--chu-phu`, bo 6px, đệm 16px (điện thoại 12px).
- Tiêu đề khối: biểu tượng khóa vẽ bằng SVG (16 đến 20px) và chữ "Tự tính, không sửa" (16px, đậm, `--chu-phu`).
- Mỗi số: nhãn 600 `--chu`, số 26px serif đậm, đơn vị 16px `--chu-phu`, dòng "Cách tính: ..." 16px `--chu-phu`.
- Đường kẻ giữa các số 1px `--duong`.

## 10. Biểu đồ và thanh tiến độ

### 10.1. Vòng kiểu mặt trống (đã dùng)

- Vòng lớn: SVG 240 × 240 với đường tròn bán kính 60, nét 16, `pathLength="20"`. Mỗi đoạn là một `circle` với `stroke-dasharray="n 20"` và `stroke-dashoffset="-tổng trước"`. Mỗi trạng thái có một đoạn; đoạn 0 không vẽ. Tổng các đoạn phải bằng đúng mẫu số. Hệ thống kiểm tổng khi sinh trang.
- Vòng xoay -90° để bắt đầu từ 12 giờ. Mẫu của trang tổng quan dùng `transform="rotate(-90 120 120)"`.
- Vòng nhỏ: SVG 100 × 100, bán kính 40, nét 12, cùng cách vẽ.
- Số giữa vòng là HTML phủ lên SVG (không đặt chữ trong SVG).
- Mỗi vòng có chú giải bằng chữ và số đầy đủ mọi trạng thái, kể cả đoạn 0 ("0"). Không chỉ phân biệt bằng màu.
- Hoa văn trống đồng nằm sau vòng lớn cùng tâm (mục 6.2).

### 10.2. Thanh tiến độ (đã chốt, đợt 5)

- Thanh ngang, cao 16px, nền rãnh `--chim`, bo 3px. Đoạn màu theo bảng trạng thái (mục 11), đoạn đầu là trạng thái tốt nhất.
- Đã dựng (`ThanhTienDo`): một thanh SVG có đoạn theo nhóm (màu: hoàn thành `--ok`; đang làm còn hạn `--dang`; quá hạn `--qua`; chưa có số liệu `--chua`; thiếu bản kế hoạch `--thieu`; chờ xác nhận `--chu`; không phát sinh `--duong`); đoạn 0 không vẽ; chú giải dưới thanh có số của mọi nhóm, kể cả 0.
- Nhãn bên trái: tên việc (16px). Nhãn bên phải: "13/20" (số bấm được).
- Có chữ số của mỗi đoạn trong chú giải dưới thanh, 16px. Đoạn 0 ghi "0".
- Không dùng thanh để so sánh đơn vị với nhau.

### 10.3. Biểu đồ cột theo quý (đã chốt, đợt 5)

- Cột màu `--nhan` trên nền `--khoi`; độ tương phản của cột với nền 5,37:1 (đạt 3:1 cho đồ họa).
- Đã dựng (`BieuDoCotQuy`): cột SVG từ 720px; dưới 720px là thanh ngang `<meter>`, mỗi thanh có số và nhãn quý ngay trên. Quý chưa có số là "–", không vẽ cột. Câu so sánh do máy chủ viết, chỉ hiện.
- Số trên đầu mỗi cột là HTML 16px đậm, không chữ trong SVG.
- Dưới mỗi cột: nhãn quý (16px, `--chu-phu`).
- Mức tăng, giảm: ghi bằng chữ bên cạnh số của quý hiện tại, ví dụ "tăng 5,5 lần so với quý I/2027". Không ghi tỷ lệ phần trăm nếu quý trước bằng 0.
- Khi chưa có quý trước: ghi "Chưa có số để so sánh" (16px).
- Trục đứng không cần; số trên cột thay trục.
- Trên điện thoại: cột nằm ngang (thanh), mỗi thanh có số và nhãn quý ngay trên đầu thanh.

### 10.4. Biểu đồ theo loại đơn vị (đã chốt, đợt 5)

- Ba nhóm: xã, phường; sở, ngành; cơ quan có việc riêng (mục 11 của đặc tả). Mỗi nhóm một dải thanh ngang với số và nhãn.
- Đã dựng (`DaiLoaiDonVi`): ba thẻ theo loại, mỗi thẻ có số và "Tính trên N đơn vị đã khai; M đơn vị chưa khai."; từ 720px ba cột, dưới 720px xếp dọc.
- Màu thanh không phải là cách duy nhất phân biệt: nhãn nhóm đứng ngay bên trái.

### 10.5. Quy tắc chung của biểu đồ

- Mọi số trong biểu đồ bấm được (mục 11 của đặc tả). Bấm mở danh sách đơn vị tạo nên số đó.
- Màu luôn đi kèm chữ. Chú giải nằm cạnh biểu đồ.
- Vẽ bằng SVG nội tuyến hoặc HTML tại chỗ. Không gọi thư viện ngoài, không gọi địa chỉ ngoài.
- Chữ trong SVG tính theo kích thước sau khi co giãn: không đặt chữ SVG; đặt chữ bằng HTML.
- Không có bản đồ, không chia theo cụm địa bàn (mục 16 của đặc tả).
- Câu bắt buộc của đặc tả mục 8: "Màn hình tổng hợp luôn ghi rõ đang tính trên bao nhiêu đơn vị đã xác nhận." Mọi màn hình tổng hợp của Ban xem (Tổng quan, Dự án, nhà đất toàn tỉnh, Số liệu và biểu đồ, Bảng từng đơn vị) có câu này ở đầu phần số liệu, cỡ chữ theo mục 4.2. Mẫu của trang Tổng quan viết: "Số liệu tổng hợp đang tính trên 11/20 đơn vị đã xác nhận." (số giả). Trang của đơn vị không có câu này. Danh sách màn hình là đề xuất, chờ đối chiếu mục 10.1 của đặc tả.

## 11. Màu và nhãn trạng thái

Bảng này là một chỗ duy nhất cho mọi nhãn trạng thái. Nhãn chép đúng đặc tả mục 8 và mục 5.3 (có ghi chú khi đặc tả không ghi rõ). Dấu "(đề xuất, bản mẫu chưa có)" đánh dấu dòng chưa có trong bản mẫu.

Cột "Tỷ lệ" là tỷ lệ của nhãn đặc (chữ `#231710` trên nền màu) hoặc chữ dạng khối (chữ màu trên `#33231A`), tùy cách hiển thị ghi trong cột "Cách hiện".

### 11.1. Báo cáo quý và số liệu nền

| Nhãn (đặc tả mục 8) | Chữ hiện trên trang | Biến và mã | Cách hiện | Ký hiệu (đề xuất) | Tỷ lệ |
|---|---|---|---|---|---|
| Nháp | Nháp | `--chua` `#B9AB9A` | Nhãn đặc, chữ `#231710` | không | 7,79:1 |
| Đã gửi | Đã gửi, chờ xác nhận (chờ Ban quyết, câu hỏi số 3, mục 17) | `--dang` `#F2DC8A` | Nhãn đặc | không | 12,80:1 |
| Trả lại | Trả lại | `--loi` `#FF8A7A` | Nhãn đặc, kèm ý kiến trả lại | × | 7,63:1 |
| Đã xác nhận | Đã xác nhận | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| Khóa (trạng thái của kỳ, không lưu cho báo cáo; hiện qua prop `daKhoa`) | Khóa | `--chua` `#B9AB9A` có khóa SVG | Nhãn đặc, kèm chữ "Khóa" | biểu tượng khóa | 7,79:1 |

Ghi chú: "Chờ xác nhận" của mục menu Ban là tên trang, không phải trạng thái báo cáo. "Chưa nộp" là nhóm đếm trên trang tổng hợp, không phải trạng thái lưu của báo cáo; không tạo thêm trạng thái cho nó. Đặc tả mục 8 ghi trạng thái này là "Đã gửi"; cách gọi "Đã gửi, chờ xác nhận" trên trang là đề xuất, chờ Ban quyết. Trên trang mẫu chỉ "Lỗi", "Cảnh báo" và "Đạt" có nhãn đặc; các trạng thái khác hiện bằng ô màu kèm chữ, nên cột "Cách hiện" của các dòng khác là cách hiện đề xuất cho trang thật.

### 11.2. Trạng thái một nhiệm vụ có thời hạn (mục 8 của đặc tả)

Nhãn nguyên văn của mục 8: Chưa làm, Đang làm, Chờ xác nhận, Hoàn thành, Không phát sinh. Kèm dấu hiệu tự gắn "Quá hạn", nhãn "Thiếu bản kế hoạch" (chỉ CHUNG-01), và phân biệt "hoàn thành đúng hạn" với "hoàn thành chậm".

| Nhãn (đặc tả mục 8) | Biến và mã | Cách hiện | Ký hiệu | Tỷ lệ |
|---|---|---|---|---|
| Chưa làm (đề xuất, bản mẫu chưa có) | `--chua` `#B9AB9A` | Nhãn đặc | không | 7,79:1 |
| Đang làm (đề xuất, bản mẫu chưa có) | `--dang` `#F2DC8A` | Nhãn đặc | không | 12,80:1 |
| Chờ xác nhận (đề xuất, bản mẫu chưa có) | `--dang` `#F2DC8A`, viền nét đứt `--chu` | Nhãn đặc (phân biệt bằng chữ và viền) | không | 12,80:1 |
| Hoàn thành | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| Hoàn thành đúng hạn | `--ok` `#8FD29A` | Nhãn đặc, chữ "đúng hạn" | không | 9,87:1 |
| Hoàn thành chậm (đề xuất, bản mẫu chưa có) | `--ok` `#8FD29A` | Nhãn đặc, chữ "chậm" | không | 9,87:1 |
| Không phát sinh (đề xuất, bản mẫu chưa có) | `--chua` `#B9AB9A` | Nhãn đặc, kèm lý do và "Được Phòng 2 đồng ý" | không | 7,79:1 |
| Quá hạn (dấu hiệu tự gắn, không chọn tay) | `--qua` `#F39A8D` | Nhãn đặc | không | 8,17:1 |
| Thiếu bản kế hoạch (chỉ CHUNG-01) | `--thieu` `#D9822B` | Nhãn đặc | ! | 5,97:1 |
| Chưa có số liệu, đã qua thời hạn (việc chưa khai mà đã qua hạn; INFO-27) | `--chua` `#B9AB9A` | Nhãn đặc, chữ dài hơn; không đổi sang kiểu "quá hạn" | không | 7,79:1 |
| Xong sau thời hạn (dấu hiệu, chờ xác nhận: khai xong sau ngày hạn) | `--canh` `#F2C14E` | Nhãn đặc, kèm chữ "Xong sau thời hạn" (thay "! Hoàn thành chậm") | ! | 10,41:1 |

Ba mức tình trạng kế hoạch của CHUNG-01 (đặc tả mục 6.1) và dấu gửi theo đường văn bản mật (đặc tả mục 8 và 12). Bản mẫu chưa có các dòng này; màu là đề xuất, đặc tả không chọn màu.

| Nhãn (đặc tả, nguyên văn) | Biến và mã (đề xuất) | Cách hiện | Ký hiệu (đề xuất) | Tỷ lệ |
|---|---|---|---|---|
| đã có bản kế hoạch | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| đã nêu số, ngày nhưng chưa gửi bản | `--dang` `#F2DC8A` | Nhãn đặc | không | 12,80:1 |
| chưa có thông tin | `--thieu` `#D9822B` | Nhãn đặc | ! | 5,97:1 |
| Gửi theo đường văn bản mật | không màu, chữ đi kèm | Chữ trong khối trạng thái | không | theo nền khối |

### 11.2b Năm nhóm đếm trên trang tổng hợp (mục 5.3 của đặc tả)

Nhãn nguyên văn của mục 5.3: Hoàn thành; Đang làm, còn hạn; Quá hạn; Chưa có số liệu; Thiếu bản kế hoạch (chỉ có ở CHUNG-01). Đây là bộ nhãn đếm số đơn vị, không phải trạng thái của một đơn vị. Dòng "Đang làm, còn hạn" chỉ nằm ở bảng này.

| Nhãn (đặc tả mục 5.3) | Biến và mã | Cách hiện | Ký hiệu | Tỷ lệ |
|---|---|---|---|---|
| Hoàn thành | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| Đang làm, còn hạn | `--dang` `#F2DC8A` | Nhãn đặc | không | 12,80:1 |
| Quá hạn | `--qua` `#F39A8D` | Nhãn đặc | không | 8,17:1 |
| Chưa có số liệu | `--chua` `#B9AB9A` | Nhãn đặc | không | 7,79:1 |
| Thiếu bản kế hoạch (chỉ CHUNG-01) | `--thieu` `#D9822B` | Nhãn đặc | ! | 5,97:1 |

Ghi chú: đặc tả chưa nói một đơn vị ở trạng thái nào thì được đếm vào nhóm nào (mục 17). Không tự quy đổi giữa hai bộ nhãn.

### 11.3. Nhiệm vụ mỗi quý

| Nhãn | Biến và mã | Cách hiện | Ký hiệu | Tỷ lệ |
|---|---|---|---|---|
| Đã báo cáo | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| Chưa báo cáo | `--thieu` `#D9822B` | Nhãn đặc | ! | 5,97:1 |

Nhiệm vụ mỗi quý không có nhãn "Hoàn thành" (đặc tả mục 8).

### 11.4. Danh mục dự án, nhà đất

| Nhãn | Biến và mã | Cách hiện | Ký hiệu | Tỷ lệ |
|---|---|---|---|---|
| Chưa có phương án | `--chua` `#B9AB9A` | Nhãn đặc | không | 7,79:1 |
| Đã có phương án | `--dang` `#F2DC8A` | Nhãn đặc | không | 12,80:1 |
| Đã xử lý xong | `--ok` `#8FD29A` | Nhãn đặc | không | 9,87:1 |
| Quá hạn xử lý | `--qua` `#F39A8D` | Nhãn đặc, kèm chữ "quá hạn xử lý" | không | 8,17:1 |

Quá hạn xử lý là dấu hiệu tự tính (đặc tả mục 7). Không phải nhãn chọn tay.

### 11.5. Các dấu hiệu khác

| Nhãn | Biến và mã | Cách hiện | Ký hiệu | Tỷ lệ |
|---|---|---|---|---|
| Quá hạn (dấu hiệu nhiệm vụ) | `--qua` `#F39A8D` | Nhãn đặc | không | 8,17:1 |
| Chưa nộp (đơn vị) | `--thieu` `#D9822B` | Nhãn đặc | ! | 5,97:1 |
| Chưa có số liệu (ô số; ở mức một việc: việc chưa có bản khai) | dấu "–" kèm chữ, không màu | Chữ `--chu-phu` | – | 8,72:1 trên nền trang |
| Cao bất thường (đề xuất, bản mẫu chưa có) | `--canh` `#F2C14E` | Nhãn đặc, chữ "Cao bất thường" | vạch đứng | 10,41:1 |
| Lỗi chặn gửi | `--loi` `#FF8A7A` | Nhãn đặc "Lỗi" | × | 7,63:1 |
| Cảnh báo, vẫn gửi được | `--canh` `#F2C14E` | Nhãn đặc "Cảnh báo" | ! | 10,41:1 |
| Đạt | `--ok` `#8FD29A` | Nhãn đặc "Đạt" | không | 9,87:1 |
| Số 0 | chữ `--chu` đậm | Số "0" | không | 14,56:1 |

- "Chưa nộp" và "Chưa báo cáo" dùng cùng màu `--thieu`, khác chữ.
- Dấu "–" của ô số trống dùng chữ `--chu-phu` (8,72:1), không dùng màu.
- Mọi nhãn có chữ đi kèm. Không có trạng thái chỉ có màu.
- Cột ký hiệu (×, !) là đề xuất; bản mẫu chỉ có chữ.

Khi một đơn vị có nhiều dấu hiệu (lỗi chặn gửi, cảnh báo, quá hạn, chưa nộp), cách hiện trên danh sách của Ban chưa quy định; xem câu hỏi số 9, mục 17.

## 12. Điện thoại

- Tới 720px: một cột. Khối xếp dọc, khoảng cách 18px.
- Bảng: giữ cột số, nhãn không cắt; ở dạng khối không cuộn ngang. Trên máy tính, bảng rộng hơn khung thì khung cuộn ngang bên trong (mục 9.1).
- Thẻ việc thời hạn và việc mỗi quý: bố cục ngang, vòng 116px bên trái, chữ bên phải, mỗi thẻ một hàng (mẫu đã dùng cho cả hai nhóm).
- Lưới 2 cột cho số tổng hợp khi đủ rộng. Bản mẫu không có lưới nào đổi số cột ở mốc 400px (đo ở 720, 400, 399, 390, 360 và 320px); lưới ô số của khối Dự án, nhà đất giữ 2 cột tới 320px; lưới ô số của trang Báo cáo quý đã về 1 cột từ 720px. Mốc 400px chỉ bỏ bề rộng tối thiểu của nút (mục 5.2).
- Ô nhập: giữ cao 44px. Nhóm nhập số một cột; khối số tự tính đặt ngay dưới nhóm đó.
- Dải dính đáy: hai nút hai cột, tóm tắt một dòng, cao khoảng 115,5px. Đệm đáy trang 140px.
- Menu: nút "Mục" và lớp phủ (mục 7.2).
- Không có cuộn ngang trên toàn trang ở 320px trở lên.
- Chữ trên điện thoại không nhỏ hơn 16px; tiêu đề có thể rút 1 đến 2px.

## 13. In

- Khổ A4. Lề 14mm (`@page { margin: 14mm }`).
- Chữ đen, nền trắng. Mọi `body *` có màu đen; nhãn đặc giữ màu nền khi in nhờ `print-color-adjust: exact`.
- Ẩn: thanh trên cùng, phần đường phụ, nút, menu xuất báo cáo, mục "Mục", ô đánh dấu, hoa văn trang trí, dải dính đáy.
- Giữ: toàn bộ chữ và số, vòng tình hình (đĩa giữa đổi sang trắng để số đọc được), chú giải, dòng "Số liệu minh họa", lời nhắc mật (mục 8.6), khối kiểm tra, nhãn Lỗi, Cảnh báo, Đạt và ô huy hiệu (bản mẫu in ô này).
- Ô màu chú giải và vòng: có viền đen 1px để nhìn thấy khi máy in không in nền.
- Ô lý do chưa có số liệu: chỉ in ô của những số có chọn "Chưa có số liệu". Các ô khác không in ô lý do trống.
- Khối không bị cắt đôi qua trang (`break-inside: avoid`). Khối cao hơn một trang (vòng lớn kèm chú giải trên trang tổng quan) được thu nhỏ khi in để vừa trang: vòng lớn 260px.
- Trang Tổng quan khi in có khối "Tên đầy đủ của 10 việc chung (mục 6.1)" hiện một lần, liệt kê mã và tên đầy đủ nguyên văn.
- Trang in đầu tiên có nội dung, không gần như trống.
- Khối số kiểm tra và nhãn "Nháp" in ra; nếu người dùng không muốn in hai phần đó thì sửa (câu hỏi số 5, mục 17).

## 14. Bàn phím và trợ năng

- Trang thật (ứng dụng): nút "Mục" là nút thật có `aria-expanded`; Enter và phím cách đều mở; Esc đóng; khi mở, tiêu điểm ở trong lớp phủ. Phần sau mô tả bản mẫu tĩnh.
- Mọi điểm dừng Tab có viền tiêu điểm nhìn thấy: viền ngoài 3px `--chu`, lệch 2px, kể cả ô nhập (mục 3.3 và 8.4).
- Thẻ chuyển nội dung: chỉ thẻ đang chọn có `aria-controls`, trỏ tới vùng nội dung đang hiện; thẻ chưa chọn không có thuộc tính này, vì vùng của nó không có trong trang. (INFO-30)
- Thứ tự Tab theo thứ tự đọc của trang. Ô đánh dấu ẩn không xuất hiện trên máy tính (menu hiện đầy đủ); trên điện thoại ô đánh dấu của "Mục" được Tab tới, phím cách mở menu.
- Đã kiểm: Tab tới được "Mục", phím cách mở; Tab đi hết trang cả hai chiều ở 1440, 1024 và 390px, không dừng trên phần tử không nhìn thấy. Dải dính đáy không che ô đang chọn, trừ một số ô viết trên điện thoại (đệm `scroll-padding-bottom`, mục 5.2). Trên điện thoại, một số ô viết có phần đáy bị dải che một phần khi lấy tiêu điểm (8 ô viết khác nhau, ở 6 trên 11 cỡ cửa sổ đã đo; mục 18).
- Phím Enter không bật ô đánh dấu (checkbox). Phím cách làm được. Trang thật dùng nút thật có `aria-expanded` cho "Mục": Enter và phím cách đều mở (mục 7.2).
- Liên kết "bỏ qua, tới nội dung chính" và vùng thông báo tự đọc: chưa có. Thêm khi viết trang thật (mục 18).
- Ô sai có `aria-invalid="true"`; mô tả lỗi qua `aria-describedby`.
- Hình trang trí SVG ẩn khỏi trình đọc màn hình (`aria-hidden="true"`).
- Bảng có `th scope`.
- Mục menu có `aria-current="page"` cho trang đang mở.
- Chuyển động: không có. Nếu thêm, phải nằm trong `prefers-reduced-motion: no-preference`.
- Không có bẫy tiêu điểm trong lớp phủ menu: nút "Đóng menu" nằm cuối lớp phủ; trang thật cần khóa tiêu điểm trong lớp phủ khi mở (đề xuất).

## 15. Chạy không cần Internet

- Phông, CSS, hình SVG đều nằm trong thư mục trang. Trang không gọi địa chỉ ngoài, không gọi CDN, không tải thư viện.
- Kiểm: không có địa chỉ mạng ra ngoài trong HTML hay CSS của thư mục mẫu.
- Ứng dụng có JavaScript. Thư viện JavaScript, phông và hình đều đóng gói cùng ứng dụng và phục vụ từ chính máy chủ của hệ thống; không nạp gì từ mạng ngoài.

## 16. Tên rút gọn của 10 việc chung

Tạm dùng, chờ Ban duyệt. Tên đầy đủ là nguyên văn mục 6.1 của đặc tả và không đổi. Mọi chỗ hiện tên rút gọn phải có cách xem tên đầy đủ: thuộc tính `title` và khối "Tên đầy đủ" mở ra được (hoặc dòng phụ "Tên đầy đủ: ..." như trang đơn vị).

| Mã | Tên rút gọn (tạm dùng) | Tên đầy đủ (mục 6.1, nguyên văn) |
|---|---|---|
| CHUNG-01 | Quán triệt, xây dựng kế hoạch thực hiện | Nghiên cứu, học tập, quán triệt; xây dựng chương trình hoặc kế hoạch thực hiện NQ 04 và CTr 27, triển khai đến chi bộ, cơ sở |
| CHUNG-02 | Xử lý dự án tồn đọng; nhà, đất dôi dư | Rà soát, xử lý công trình, dự án chậm tiến độ, tồn đọng, có nguy cơ thất thoát, lãng phí; hoàn thành xử lý cơ sở nhà, đất dôi dư sau sắp xếp |
| CHUNG-03 | Sửa đổi quy chế, quy định, định mức | Sửa đổi, hoàn thiện quy chế, quy định, quy trình, tiêu chuẩn, định mức, chế độ chi tiêu công; quy định về công khai, giải trình, chuyển đổi vị trí công tác |
| CHUNG-04 | Phát hiện, xử lý tham nhũng, lãng phí, tiêu cực | Phát hiện, xử lý nghiêm hành vi tham nhũng, lãng phí, tiêu cực; ưu tiên thu hồi tài sản, khắc phục hậu quả |
| CHUNG-05 | Rà soát, sửa đổi văn bản quy phạm pháp luật | Rà soát, sửa đổi hoặc kiến nghị sửa đổi văn bản quy phạm pháp luật |
| CHUNG-06 | Giám sát đội ngũ cán bộ cơ sở | Thường xuyên giám sát hoạt động của đội ngũ cán bộ cơ sở |
| CHUNG-07 | Kiểm soát quyền lực; xử lý nhũng nhiễu | Tăng cường kiểm soát quyền lực trong các lĩnh vực và trong vận hành chính quyền 2 cấp; xử lý tình trạng nhũng nhiễu, gây phiền hà |
| CHUNG-08 | Trách nhiệm cấp ủy, người đứng đầu | Nâng cao vai trò, trách nhiệm cấp ủy, người đứng đầu; xử lý người đứng đầu thiếu trách nhiệm; giáo dục liêm chính |
| CHUNG-09 | Giải quyết kiến nghị, khiếu nại; tiếp dân | Nắm bắt dư luận; giải quyết kiến nghị, phản ánh, khiếu nại, tố cáo; người đứng đầu tiếp dân, đối thoại |
| CHUNG-10 | Vai trò chi bộ; giám sát đảng viên | Nâng cao vai trò, sức chiến đấu của chi bộ; quản lý, giám sát đảng viên; kiểm tra khi có dấu hiệu vi phạm |

Ghi chú: đặc tả ghi "10 nhóm việc chung" ở bảng 10.1 (dòng 4), còn mục 6 gọi là "10 việc chung". Mẫu dùng "việc".

## 17. Điểm còn chờ người dùng quyết

Mặc định đang dùng cho đến khi có trả lời. Số thứ tự dùng để dẫn tới từng câu hỏi trong file.

| Số | Nội dung | Mặc định đang dùng |
|---|---|---|
| 1 | Hoa văn trống đồng 44 × 44px cạnh tên hệ thống: giữ như trang trí hay bỏ để dành chỗ huy hiệu | Giữ, là hình trang trí, không phải huy hiệu |
| 2 | Số bấm được có vùng bấm cao 44px hay không (hiện thấp hơn 44px) | Không yêu cầu; giữ như hiện nay, tổng quan xem chủ yếu trên máy tính |
| 3 | Nhãn trạng thái "Đã gửi, chờ xác nhận" trên trang, còn mục menu Ban giữ "Chờ xác nhận" | Dùng cách gọi này |
| 4 | Thêm câu cảnh báo mục 12 cạnh ô "Lý do chưa có số liệu" | Chưa thêm; đặc tả mục 12 chỉ nêu ba vị trí (tệp, ô kết quả, ô khó khăn và đề xuất) |
| 5 | Bản in có khối kiểm tra và nhãn "Nháp" | In cả hai |
| 6 | Đặc tả chưa nói một đơn vị ở trạng thái nào (ví dụ "Chưa làm", "Đang làm") thì được đếm vào nhóm nào (ví dụ "Chưa có số liệu") | Quyết định (ARCHITECTURE.md 17.3.2): quy đổi sang năm nhóm đếm; "Chờ xác nhận" và "Không phát sinh" đếm riêng, hiện riêng. Ban xác nhận |
| 7 | Ngưỡng cảnh báo số cao bất thường và tăng giảm 5 lần | Theo đặc tả mục 9; quản trị sửa được (chưa vẽ trang quản trị) |
| 8 | Hạn khai số liệu nền và hạn nộp báo cáo quý | Theo đặc tả mục 17: 15/3/2027 và ngày 10 tháng sau quý |
| 9 | Khi một đơn vị có nhiều dấu hiệu (lỗi chặn gửi, cảnh báo, quá hạn, chưa nộp), danh sách của Ban hiện dấu hiệu nào | Chưa quy định. Danh sách của Ban không được ẩn dấu hiệu cảnh báo và tình trạng nộp báo cáo; cách hiện cụ thể chờ Ban quyết |
| 10 | Khóa nút tạo tài khoản khi còn dòng lỗi (mục 20.5) | Giữ. Quyết định kỹ thuật theo ARCHITECTURE.md mục 6.5 (đặc tả mục 3.3 chỉ nói hiện bảng xem trước và báo dòng lỗi); Ban xác nhận |
| 11 | Lãnh đạo có thấy mục "Chờ xác nhận" trên menu hay không (mục 7.1; đặc tả mục 3.1 không cho Lãnh đạo xác nhận) | Quyết định: Lãnh đạo không có mục "Chờ xác nhận". Ban xác nhận |
| 12 | Cụm xác nhận xóa dữ liệu mẫu: cố định "XOA DU LIEU MAU" hay quản trị đặt (mục 20.6; đặc tả mục 14 chỉ nói "gõ lại một cụm từ") | Cố định "XOA DU LIEU MAU" theo ARCHITECTURE.md mục 6.8; Ban xác nhận |
| 13 | Chữ nút và mã trên giao diện (ARCHITECTURE.md 17.11 điểm 11) | Đã chốt: nút gửi số liệu nền "Gửi số liệu nền"; nút gắn tệp "Gắn tệp PDF"; ô số của số liệu nền có mã "nen-tien" và "nen-don"; trang không nhắc "đợt 3", "đợt 4", "đợt 5" (thay bằng "Phần này chưa có trong bản dùng thử này.") |

## 18. Điểm bản mẫu còn tồn, sửa khi viết trang thật

- Số bấm được có vùng bấm dưới 44px (đã chấp nhận ở bản mẫu; xem mục 17). Trang thật: quyết xong thì áp dụng.
- Liên kết chỉ có một con số thiếu tên đọc được (ví dụ "11"). Trang thật thêm `aria-label` nêu nghĩa, ví dụ "11 đơn vị đã xác nhận".
- Chưa có liên kết "bỏ qua, tới nội dung chính" đầu trang. Trang thật thêm.
- Chưa có vùng thông báo tự đọc cho khối kiểm tra. Trang thật thêm `aria-live`.
- Ô viết trên điện thoại cao hơn khoảng trống còn lại: 8 ô viết khác nhau, ở 6 trên 11 cỡ cửa sổ đã đo, có phần đáy bị dải dính đáy che một phần khi lấy tiêu điểm (đo lần bốn). Trang thật: giảm chiều cao ô trên điện thoại (đề xuất 96px) hoặc chấp nhận.
- Menu điện thoại của bản mẫu dùng ô đánh dấu nên Enter không mở. Trang thật dùng nút thật có `aria-expanded` (mục 7.2).
- Lớp phủ menu chưa khóa tiêu điểm trong lớp phủ.
- Ở bề rộng 746 đến 1023px, khung "Xuất báo cáo" của bản mẫu không nằm ngay dưới nút. Trang thật: khung luôn mở ngay dưới nút ở mọi bề rộng.
- Dưới 360px, dải dính đáy cao hơn khoảng đệm cuộn 132px. Trang thật: dưới 360px đặt khoảng đệm cuộn 176px, hoặc đo chiều cao dải rồi cộng 24px.
- Bản mẫu chưa có: nút nguy hiểm, nút khóa đầy đủ, trạng thái "Khóa", "Chưa làm", "Đang làm", "Chờ xác nhận" (trạng thái nhiệm vụ), "Không phát sinh", "Hoàn thành chậm", nhãn "Cao bất thường", ô đậm nhạt, biểu đồ cột, thanh tiến độ, bảng từng đơn vị, hồ sơ đơn vị, lọc bảng. Các dòng này trong mục 11 và 9 đánh dấu "(đề xuất, bản mẫu chưa có)".
- Độ đậm phông: bản mẫu chỉ có tệp Noto Serif 700 và Source Sans 3 400, 600. Trang thật chỉ dùng các tổ hợp này (mục 4.1); chữ Source Sans 3 đậm dùng 600.
- Bản in: số "11/20" trên vòng lớn của trang Tổng quan có thể in đè lên vành màu của vòng (đo lần bốn). Trang thật kiểm lại bản in.
- Trang thật hiện họ tên hoặc tên đơn vị của người đang đăng nhập, và tên quyền theo mục 3.1 của đặc tả. Dữ liệu mẫu của bản dùng thử chỉ dùng tên mẫu.

## 19. Bảng rà cuối mỗi đợt

Trả lời "có" hoặc "không". Mục kiểm bằng mắt hoặc bằng đo (Playwright hoặc tương đương).

1. Khi hệ thống còn dữ liệu mẫu: mọi trang có dải "Số liệu minh họa" (trên trang đã đăng nhập, ở đầu phần nội dung; trên trang Đăng nhập, ngay dưới khối đăng nhập) và dòng "Số liệu minh họa." ở chân trang?
2. Mọi chữ nhìn thấy có cỡ từ 16px, kể cả chữ trong ô nhập, nhãn và chú giải?
3. Mọi ô nhập, ô chọn và nút cao từ 44px (kể cả nhãn của ô đánh dấu)?
4. Đo `scrollWidth` của trang: không lớn hơn `clientWidth` ở 320px, 390px và 1440px?
5. Mọi màu chữ và nền dùng đúng biến và tỷ lệ ở mục 3.2, không có cặp dưới 4,5:1 cho chữ thường?
6. Không có địa chỉ mạng ra ngoài trong HTML và CSS?
7. Trang không có chữ hay bảng nào xếp hạng đơn vị (mục 2, điểm 3)?
8. Dữ liệu mẫu chỉ dùng tên mẫu ("Xã Mẫu 01", "Sở Mẫu A"...), không gán số giả cho đơn vị có thật?
9. Mọi ngày là dd/mm/yyyy, ngày và tháng hai chữ số?
10. Mọi số dùng dấu chấm ngăn nghìn và dấu phẩy thập phân?
11. Số 0 hiện là "0"; ô trống hiện "–" kèm chữ "Chưa có số liệu"?
12. Mọi trạng thái có chữ hoặc số đi kèm, không chỉ có màu?
13. Mọi số trên trang tổng hợp là liên kết bấm được?
14. Mọi chỗ hiện tên rút gọn có tên đầy đủ đọc được (`title` và khối mở ra)?
15. Câu cảnh báo mục 12 có đủ ở tệp, ô kết quả, ô khó khăn và đề xuất, bằng đúng nguyên văn?
16. Lỗi và cảnh báo có nhãn chữ, ký hiệu (× và !) và màu riêng; đạt có nhãn chữ và màu, không có ký hiệu (mục 8.7); lỗi và cảnh báo hiện cạnh ô liên quan?
17. Ô sai có `aria-invalid` và `aria-describedby` trỏ tới câu thông báo?
18. Bấm Tab đi hết trang theo hai chiều ở 390px, 1024px và 1440px: mọi điểm dừng có viền tiêu điểm 3px; không điểm nào bị dải dính đáy che hoàn toàn (che một phần chỉ được phép với ô viết trên điện thoại, mục 18)?
19. Trên điện thoại, Tab tới nút "Mục"; Enter và phím cách đều mở menu, Esc đóng và trả tiêu điểm về nút (mục 7.2 và 14)?
20. Khi in: chữ đen trên nền trắng, nhãn và ô màu vẫn in, không khối nào bị cắt đôi, ô lý do chỉ in khi có chọn "Chưa có số liệu"?
21. Có câu bắt buộc của đặc tả mục 8 ("Màn hình tổng hợp luôn ghi rõ đang tính trên bao nhiêu đơn vị đã xác nhận.") trên mọi màn hình tổng hợp (mục 10.5), với số đơn vị đã xác nhận đúng số thật?
22. Không có tên nhiệm vụ, số liệu, trường nhập, trạng thái, quyền hay quy tắc nào được thêm, bớt hoặc đổi tên so với đặc tả (mục 2, điểm 1)?
23. Trang Đăng nhập chỉ có một cổng với hai ô "Tên đăng nhập" và "Mật khẩu" (mục 2, điểm 2 và mục 20.1)?
24. Không có trang xem công khai: khi chưa đăng nhập, mọi địa chỉ đều chuyển về trang Đăng nhập (mục 2, điểm 4)?
25. Mọi chữ có dấu tiếng Việt hiện bằng phông đã nạp (Noto Serif hoặc Source Sans 3), không rơi về phông dự phòng (kiểm trong công cụ phát triển; mục 4.1 và 2, điểm 8)?
26. Trang không giống trang Sơn La (mục 2, điểm 9): không có menu dọc nền xanh đen bên trái, thẻ trắng, tông xanh dương, hay bản đồ xã tô xanh lá?
27. Không có cờ, huy hiệu, quốc huy hay biểu trưng tự vẽ; ô huy hiệu chỉ có chữ "Chỗ đặt huy hiệu (chờ Ban cung cấp)" (mục 2, điểm 10)?
28. Tỷ lệ có mẫu số bằng 0 hiện "Không phát sinh", không hiện 0% (mục 9.4)?
29. Không có bản đồ, và không có ô hay nhóm theo cụm địa bàn (đặc tả mục 16)?
30. Mọi nhãn trạng thái đúng bảng mục 11 và mọi trường nhập đúng đặc tả?
31. Sáu số tự tính có đủ, đúng tên ở 18.6.1 của ARCHITECTURE.md; tỷ lệ hiện một chữ số thập phân; mẫu số 0 hiện "Không phát sinh", không hiện 0%?
32. Ô số có "Chưa có số liệu" và số 0 nhìn khác nhau rõ (chữ và ô đánh dấu khác nhau), không chỉ dựa vào màu?
33. Số tự tính không đủ số đầu quý hiện "Chưa tính được" kèm lý do; số tạm tính hiện "tạm tính, vì S07 chưa có số liệu"?
34. Câu cảnh báo mục 12 (đúng nguyên văn) hiện cạnh ô lý do chưa có số liệu, ô kết quả việc, khó khăn, đề xuất, ý kiến trả lại, lý do hủy xác nhận?
35. Không có chữ "đợt N" trên giao diện báo cáo quý; ngày đủ hai chữ số (dd/mm/yyyy)?
36. Khi có ngày giả lập, dải dữ liệu mẫu ghi "Ngày giả lập: dd/mm/yyyy"; không có dữ liệu mẫu thì không ghi?
37. Bốn số (Tổng số; Chưa có phương án; Đã có phương án; Đã xử lý xong) hiện "–" khi đơn vị chưa khai, không hiện 0; số bấm được lọc, không có nút sắp theo số lượng?
38. Ô địa bàn dự án chọn nhiều xã, phường bằng bàn phím, tìm được cả khi gõ không dấu; các xã đã chọn là nhãn gỡ được; tối đa 30?
39. Trang so sánh: trường khác nhau có chữ "Khác" (không chỉ màu); ở 390px hai mục vẫn so được theo từng trường?
40. Nút "Gộp hai mục" mờ khi không đủ điều kiện, lý do ghi ngay trong nút; không có nút gộp ở trang của đơn vị?
41. Bảng từng đơn vị: ba mức đậm nhạt có vạch (1, 2, 3) ngoài màu; mức 0 không tô; ô cao bất thường có chữ "Cao bất thường" (không dấu chấm than; INFO-95); không có nút sắp theo số?
42. Số bấm được là nút; số null là "–" và không bấm; số 0 hiện "0" và vẫn bấm được (mở danh sách trống "Không có đơn vị nào.")?
43. Biểu đồ theo quý: quý chưa có số không vẽ cột và hiện "–"; trên điện thoại là thanh ngang có số và nhãn; câu so sánh có đủ chữ của máy chủ?
44. Không có chữ "hạng", "top", "cao nhất", "thấp nhất" trên trang tổng hợp và trong tệp xuất; không có nút sắp theo số?
45. Đợt 6, trang mới (nhiệm vụ, biểu số liệu, ngưỡng, sao lưu, sửa đơn vị, nhật ký, hướng dẫn, đơn vị, việc của đơn vị) ở 375, 768, 1024, 1280 px: không tràn ngang. Đạt (đo trên trang thật, 0 trang tràn).
46. Đợt 6, trang mới: chữ dưới 16 px. Đạt (0 chỗ ở cả bốn cỡ).
47. Đợt 6, trang mới: nút và liên kết dưới 44 px. Đạt; ô đánh dấu 24 px đạt nhờ nhãn bấm được cao 44 px (đo trên trang sửa đơn vị và trên mẫu).
48. Đợt 6, tương phản chữ trên trang mới: thấp nhất 5,37:1 (nhiệm vụ, hướng dẫn), 5,76:1 (biểu, ngưỡng, sao lưu, sửa đơn vị); không cặp nào dưới 4,5:1. Đạt. Còn chưa đo: trạng thái "Đã ẩn" và ô khóa khi có dữ liệu thật (trang thật chưa có dòng ẩn nào; mẫu có).
49. Đợt 6, trạng thái không chỉ bằng màu: "Đã ẩn từ dd/mm/yyyy", "Đang dùng", "Không ẩn được. <lý do>", ô khóa có câu lý do đọc được. Đạt (chữ có trong HTML).
50. Đợt 6, tiêu đề không lặp: trang nhiệm vụ, biểu, ngưỡng, sao lưu, sửa đơn vị không còn hai dòng cùng chữ trong thành phần. Đạt ở thành phần. Chưa đạt ở trang thật: dải "Chưa sao lưu" hiện hai lần trên trang Sao lưu (dải đầu khu Quản trị cộng với dải của khối); đề nghị frontend truyền dai={false} cho TinhTrangSaoLuu khi trang đã có dải.
51. Đợt 6, trang ngưỡng: sáu ô chia hai nhóm có tên, nút "Về mặc định" và "Lưu ngưỡng" cùng hàng. Đạt trên mẫu (320, 375, 1280 px; nhóm có tiêu đề, hai nút một hàng, 44 px). Chưa đạt trên trang thật: trang chưa truyền nhom và nutLuu; đề nghị frontend truyền.
52. Đợt 6, trang nhiệm vụ: 14 nhóm là khối thu gọn có số việc ở tiêu đề, neo nhom-<mã> ở mỗi nhóm, nhóm được neo tự mở. Đạt (14 khối, 79 dòng; trang 2.281 px ở 375 px với nhóm đóng).
53. Đợt 6, trang hướng dẫn: dấu đầu dòng và số thứ tự hiện; mục lục thu gọn ở 375 px (đóng) và hiện ở 1280 px; bảng không tràn ở 375 px; thanh mục ẩn khi in. Đạt (các tệp thật, 17 mục trong mục lục).
54. Đợt 6, kiểu in trang mới: nền trắng, chữ đen, không tràn ngang, thanh mục chính ẩn. Đạt ở 800 px giả lập; chưa đo việc cắt bảng dài trên giấy thật.
55. Đợt 6, ô bị khóa (đơn vị, biểu số riêng, mục việc riêng đã có kết quả, mã và kiểu khi ô đã có số liệu): khóa thật, có câu lý do nối bằng aria-describedby, không chỉ bằng màu. Đạt trên mẫu; chưa đo trên trang thật (cần dữ liệu có báo cáo đã gửi).
56. Đợt 6, thứ tự Tab ở biểu có ô gõ xác nhận: nhãn ô, ô gõ, nút khóa theo thứ tự đọc. Chưa đo bằng máy (ghi để Leader kiểm bằng bàn phím).
57. Đợt 6 lượt 4, D8-04 (bảng từng đơn vị khi thêm ô): trang không cuộn ngang ở 375, 768, 1024, 1280, 1440 px với 12, 13, 16, 18, 24 ô; khung bảng cuộn trong chính nó; cột tên 160 px, cột số 72 px; ở 375 px vẫn là danh sách thẻ. Đạt trên bản mẫu (năm bảng, số đo trong mục 23). Chưa đo trên trang thật (`/bang-don-vi` với ô S13 của Quý II, dữ liệu mẫu).
58. Đợt 6 lượt 4, D8-03 (trang nhiệm vụ với chuỗi liền không dấu cách): 60, 100, 130, 540 ký tự ở 768, 1024, 1280, 1440 px: không tràn trang. Đạt trên bản mẫu (khối nhóm có lưới co). Soát các trang Quản trị nhiệm vụ, biểu số liệu, việc của đơn vị, báo cáo quý: cùng khung `.bang-tong-hop-wrap` hoặc `.bang-wrap`, đạt theo quy tắc; chưa đo từng trang thật.
59. Đợt 6 lượt 4, in bảng từng đơn vị: 12 đến 24 ô in trên khổ 800 px không cắt cột của trang; với 24 ô các ô hẹp, cần rà bằng giấy thật. Đạt có ghi nhận.
60. Đợt 6 lượt 5, bảng từng đơn vị khi cuộn ngang (768 và 1024 px, 13 và 18 ô, có dòng không có số): ô tiêu đề "Đơn vị" và cột tên đứng yên ở mép trái; chữ "Chưa nộp báo cáo" / "Báo cáo đang bị trả lại" của dòng không có số đứng yên ngay sau cột tên (160 px), nên còn đọc được khi cuộn; đường kẻ ngang và vạch cột tên vẽ bằng bóng trong, không đứt. Đạt trên bản mẫu. Chưa đo trên trang thật.
61. Đợt 6 lượt 6 (D8-03, tên người dùng ở thanh trên cùng): tên liền 120, 150, 170, 190, 200 ký tự không làm trang tràn ở 320 đến 1920 px; tên đầy đủ có ở thuộc tính title (ngắt tối đa hai dòng, cắt bằng dấu ba chấm); nút "Đăng xuất" vẫn 44 px. Tên thường ("Xã Mẫu 01") không đổi chiều cao thanh (154 px ở 320 px, như trước). Đạt trên bản mẫu (xem mục 23 lượt 6). Chưa đo trên trang thật; chưa đo mục thanh mục dạng điện thoại và tiêu đề hồ sơ với tên dài.
62. Đợt 7, câu báo khi máy chủ giới hạn (429) ở trang đăng nhập (375 px): câu của máy chủ hiện đủ, không tràn. Chưa đạt về thành phần và màu: hiện trong `ThongBao` loại "loi" (nhãn "Lỗi", đỏ, `role="alert"`). Đề nghị frontend dùng `ThongBaoGioiHan` (loại cảnh báo vàng, nhãn "Chờ một lát", `role="status"`).
63. Đợt 7, trang Tổng quan khi bị giới hạn (375, 768, 1280 px): hiện `TrangLoiTai` với tiêu đề "Không tải được dữ liệu.", câu của máy chủ và nút "Thử lại". Không tràn ngang. Chưa đạt: tiêu đề và khung màu lỗi. Đề nghị frontend truyền `gioiHan` (tiêu đề "Chờ một lát.", khung vàng, `role="status"`) khi lỗi là 429. Nút "Thử lại" trong thành phần nay là nút phụ 44 px (theo bảng lỗi tải, mục 23 đợt 7); trước là nút chính.
64. Đợt 7, mẫu chờ (`ThongBaoGioiHan`, `TrangLoiTai gioiHan`): vùng báo là `status`, nút "Thử lại" 44 px, không có chữ dưới 16 px, tương phản tiêu đề 8,96:1; không tràn ở 375 và 1280 px. Đạt trên bản mẫu.
65. Đợt 7, chưa đo: lưu nháp ở biểu báo cáo quý khi bị giới hạn; nút tải tệp khi lượt thứ hai bị từ chối; tiêu điểm sau 429 ở sao lưu và sau 409 ở ngưỡng (INFO-117, phần của frontend); trang thật đầy đủ.
66. Đợt 7 lượt 2, khung bảng từng đơn vị là vùng có tên và điểm dừng Tab: `div.bang-tong-hop-wrap` (role "region", tên "Bảng từng đơn vị", tabIndex 0). Từ 720 px hiện và là điểm dừng Tab; dưới 720 px ẩn bằng CSS (`.bang-tong-hop-wrap:has(> .bang-tong-ban)`), không có điểm dừng thừa. Đo trên bản mẫu ở 720, 768, 1024, 1280 px: Tab tới được, viền tiêu điểm 3 px, mũi tên cuộn được (1024 px: 6 px mỗi lượt nhấn trên bảng 24 ô), cây trợ năng có vùng "Bảng từng đơn vị". Ở 375 px không có điểm dừng. Chưa đo trên trang thật `/bang-don-vi` (12 và 19 ô).
67. Đợt 7 lượt 4, chữ kiểu mã (`code`, `kbd`, `samp`, `pre`) vẽ bằng phông đã nạp (Source Sans 3), không bằng phông mono của máy; dấu tiếng Việt đúng. Thẻ có nền `--khoi`, viền mảnh `--duong`, đệm nhỏ; chữ 16 px; câu và lệnh dài ngắt dòng, không tràn ngang. Đo bằng `CSS.getPlatformFontsForNode` (CDP) trên `/huong-dan` của bốn vai trò (đơn vị, Phòng 2, lãnh đạo, quản trị), 375 và 1280 px: trước DejaVu Sans Mono (phông mono mặc định ở máy đo), sau Source Sans 3 ở mọi thẻ (60 lượt đo); không tràn ngang; chữ dưới 16 px: không. Đạt.

**Cập nhật đợt 5 (rà trên trang thật, mục 22):** các mục đã chốt: 2 (số lấy từ trang thật: đạt ở sáu trang), 5 (không dấu chấm than trong nhãn "Cao bất thường"; vạch đứng thay thế), 8 (vùng bấm: chiều cao 44px đạt ở sáu trang; chiều rộng số một chữ số còn mở, xem mục 22), 9 (kiểu in: nội dung khối thu gọn được in; thanh mục chính không in). Mục 13 và 14 đã đo; xem mục 22.

## 20. Mẫu cho các loại trang chưa có trong bản mẫu

Toàn bộ mục này là đề xuất (bản mẫu chưa có các trang này). Chỉ dùng biến màu, phông và khoảng cách đã có ở mục 3 đến mục 5. Không có cặp màu mới nào trong mục này; nếu thêm màu mới phải tính tương phản trước khi dùng.

### 20.1. Trang Đăng nhập (đặc tả mục 3.2)

- Khung: không có thanh mục và không có khối người dùng. Thanh trên chỉ có hai dòng: "Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU" (18px, đậm) và "Ban Nội chính Tỉnh ủy Thanh Hóa" (16px, `--chu-phu`).
- Hoa văn trống đồng trang trí: 150px, mờ 30%, đặt ở đầu khối đăng nhập. Không đặt ở ô nhập.
- Khối biểu mẫu một cột, bề rộng tối đa 420px, căn giữa. Nền `--khoi`, viền 1px `--duong`, bo 6px, đệm 24px.
- Đúng hai ô: "Tên đăng nhập" và "Mật khẩu". Nhãn 16px, 600, `--chu`, đặt trên ô. Ô cao 44px, chữ 20px 600, kiểu ô nhập ở mục 8.5. Ô mật khẩu có nút hiện hoặc ẩn bằng chữ "Hiện" và "Ẩn" (cao 44px).
- Nút chính "Đăng nhập", rộng đủ khối, cao 44px.
- Chỗ hiện lỗi: một khung ngay trên nút, nhãn "Lỗi" và một câu chung: "Tên đăng nhập hoặc mật khẩu chưa đúng." Sai 5 lần thì câu thay bằng "Tài khoản tạm khóa 15 phút. Thử lại sau 15 phút." Không nói rõ ô nào sai.
- Dưới nút, chữ 16px `--chu-phu`: "Quên mật khẩu? Liên hệ quản trị để được cấp mật khẩu tạm." (đề xuất).
- Không hiện số liệu nào. Dải "Số liệu minh họa" ở mục 6 khi còn dữ liệu mẫu, đặt ngay dưới khối đăng nhập.
- Chân trang có ô huy hiệu, đúng mục 6.1: "Chỗ đặt huy hiệu (chờ Ban cung cấp)".

### 20.2. Trang Đổi mật khẩu (đặc tả mục 3.3)

- Bắt buộc ở lần đăng nhập đầu. Khối cùng bề rộng như trang đăng nhập.
- Ba ô: "Mật khẩu hiện tại", "Mật khẩu mới", "Nhập lại mật khẩu mới". Mỗi ô cao 44px.
- Dòng yêu cầu "Tối thiểu 10 ký tự." hiện sẵn dưới ô "Mật khẩu mới", chữ 16px `--chu-phu`. Dòng này hiện cả khi chưa có lỗi.
- Lỗi cạnh ô: viền 3px `--loi`, nhãn "Lỗi" và câu nói rõ sai gì, ví dụ "Mật khẩu mới phải có ít nhất 10 ký tự." hoặc "Hai ô mật khẩu mới không giống nhau."
- Nút chính "Đổi mật khẩu", cao 44px. Không hiện cách băm hay thuật toán mật khẩu.

### 20.3. Trang Quản trị (đặc tả mục 10.1, dòng 6)

- Mục con dạng thanh ngang dưới tiêu đề, không dùng menu dọc. Các mục: "Tài khoản", "Đơn vị", "Nhập danh sách từ Excel", "Nhật ký", "Dữ liệu mẫu". Sau này thêm "Nhiệm vụ", "Biểu số liệu", "Kỳ báo cáo" (đặc tả mục 3.1 và 10.1).
- Trên điện thoại thanh xuống dòng, mỗi mục cao 44px, lưới hai cột, không cuộn ngang.
- Mục đang mở: chữ `--chu` 600, viền dưới 3px `--nhan`, có `aria-current="page"`.
- Chỉ người có quyền Quản trị thấy trang này (đặc tả mục 3.1).

### 20.4. Bảng danh sách dài (tài khoản, đơn vị, nhật ký)

- Trên đầu bảng: ô tìm cao 44px, gợi ý "Tìm theo tên, gõ có dấu hay không dấu đều được." (16px). Bên cạnh là ô lọc dạng `select` cao 44px.
- Phân trang dưới bảng: nút "Trước" và "Sau" (phụ, 44px), dòng ở giữa "Trang 2/10" (16px, `--chu-phu`). Mỗi trang 20 dòng (đề xuất).
- Bảng rỗng: một dòng chữ "Chưa có dòng nào" (16px, `--chu-phu`), không chỉ để trống.
- Tiêu đề cột `th scope="col"`, chữ 16px 600 `--chu-phu`. Cột đầu `th scope="row"` khi có.
- Trên điện thoại mỗi dòng thành một khối. Mỗi ô có nhãn 16px `--chu-phu` đứng trước giá trị, không có hàng tiêu đề.
- Bộ lọc trên đầu bảng dài (đề xuất, bản mẫu chưa có): các ô tìm và ô chọn xếp thành lưới bằng thành phần BoLoc. Các ô đều rộng bằng nhau, tối thiểu 200px mỗi ô; khi không đủ chỗ trên một hàng thì các ô tự xuống hàng (không ép một hàng, không có ô nào rộng gấp đôi). Từ 721 đến 1023px hai cột; điện thoại một cột. Nhãn luôn nằm trên ô, ô cao 44px ở mọi bề rộng.
- Cột "Thao tác" của bảng (đề xuất, bản mẫu chưa có): nhóm nút trong ô xếp ngang, tự xuống dòng, cách nhau 8px (lớp nhom-nut trong bảng). Nút trong ô co theo ô, không ép rộng tối thiểu lớn. Ở mọi bề rộng, mỗi nút cao từ 44px.
- Ô chọn của một dòng có thể bị khóa, kèm lý do bằng chữ trong ô (đề xuất, bản mẫu chưa có); lý do được đọc bằng trình đọc màn hình. Vùng bấm của ô chọn trong bảng tối thiểu 44 × 44px: ô đánh dấu 24px nằm trong nhãn 44px (đề xuất).

### 20.5. Nhập danh sách từ Excel (đặc tả mục 3.3)

- Bước 1, chọn tệp: nút "Chọn tệp Excel" (phụ, 44px) và lời nhắc mục 8.6 ngay dưới: "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo."
- Bước 2, xem trước: một dòng đếm, ba nhãn đặc: "Sẽ tạo N" (nhãn `--ok`), "Không cấp N" (nhãn `--chua`), "Lỗi N" (nhãn `--loi`). Bảng xem trước, mỗi dòng có cột "Trạng thái". Dòng lỗi ghi nhãn "Lỗi" và câu nói rõ sai gì: "Thiếu tên đơn vị", "Trùng tên đăng nhập với dòng 7", "Sai loại đơn vị".
- Nút chính ghi rõ số tài khoản sẽ tạo: "Tạo N tài khoản". Khi còn dòng lỗi, nút bị khóa và có dòng "Còn K dòng lỗi phải sửa" (16px) (đề xuất; quyết định kỹ thuật theo ARCHITECTURE.md mục 6.5; Ban xác nhận, câu hỏi số 10, mục 17).
- Bước 3, kết quả: thông báo "Đã tạo N tài khoản." (nhãn "Đạt"). Nút "Tải danh sách giao tài khoản" (chính, 44px). Ngay cạnh nút, một dòng 16px: "Chỉ tải được một lần. Mật khẩu tạm không hiện lại sau khi rời trang." Mỗi đơn vị một phiếu (đặc tả mục 3.3).

### 20.6. Hộp xác nhận cho thao tác khó hoàn lại

Dùng cho: khóa tài khoản, đặt lại mật khẩu, xóa toàn bộ dữ liệu mẫu (đặc tả mục 14).

- Khung: nền `--khoi`, viền 2px `--loi`, bo 6px, đệm 20px, bề rộng tối đa 520px, căn giữa trên lớp phủ `rgba(35, 23, 16, 0.72)` (màu đã có trong file mẫu).
- Tiêu đề 20px đậm, nêu thao tác. Nội dung 16px nêu hậu quả và việc không hoàn lại được.
- Hai nút: nút nguy hiểm (viền 2px `--loi`, chữ `--loi`, cao 44px, nhãn chữ như "Khóa tài khoản", "Đặt lại mật khẩu", "Xóa dữ liệu mẫu") và nút "Hủy" (phụ, 44px).
- Với xóa dữ liệu mẫu: ô nhập cụm từ xác nhận; nút nguy hiểm bị khóa cho đến khi gõ lại đúng cụm "XOA DU LIEU MAU" (đề xuất; đặc tả mục 14 chỉ nói "gõ lại một cụm từ"; cụm cố định theo ARCHITECTURE.md mục 6.8, không do quản trị đặt; câu hỏi số 12, mục 17).
- Tiêu điểm khi mở: nút "Hủy". Esc đóng và tương đương "Hủy". Không có hành động nào chạy khi chỉ bấm Enter lần đầu vào hộp (đề xuất).

### 20.7. Hiện mật khẩu tạm một lần

- Khối nổi bật: nền `--khoi`, viền 2px `--nhan`, bo 6px, đệm 20px. Tiêu đề "Mật khẩu tạm của tài khoản" (20px đậm).
- Mật khẩu hiện chữ 24px, 600, giãn chữ `letter-spacing: 0.12em` để đọc từng ký tự. Phông mono không có trong bộ phông, nên dùng Source Sans 3 (đề xuất).
- Câu nhắc, nhãn "Lưu ý" màu `--nhan` đậm, chữ 16px: "Mật khẩu tạm chỉ hiện một lần. Ghi lại hoặc tải phiếu ngay; sau khi rời trang không xem lại được."
- Không có nút sao chép tự động trong bản này (đề xuất).

### 20.8. Thông báo, trạng thái và trang lỗi

| Trường hợp | Cách hiện |
|---|---|
| Thành công | Khối có viền trái 4px `--ok`, nhãn "Đạt", câu "Đã lưu." (16px) |
| Lỗi thao tác | Khối có viền trái 4px `--loi`, nhãn "Lỗi", câu nói rõ sai gì |
| Đang tải | Dòng chữ "Đang tải dữ liệu..." 16px `--chu-phu`. Không dùng hình quay (không có chuyển động) |
| Lỗi tải | "Không tải được dữ liệu. Thử lại sau ít phút." và nút "Thử lại" (phụ, 44px) |
| Không tìm thấy trang | Tiêu đề "Không tìm thấy trang", dòng "Địa chỉ này không có trong hệ thống.", nút "Về trang chính" (chính, 44px) |
| Không có quyền | "Bạn không có quyền xem mục này." và nút "Về trang của bạn" (chính, 44px). Không hiện dữ liệu nào |
| Phiên hết hạn | Sau 30 phút không thao tác: hộp xác nhận, nội dung "Phiên làm việc đã hết vì không thao tác trong 30 phút." (số phút đổi theo cấu hình, mặc định 30). Câu "Nội dung đang nhập đã được lưu nháp." chỉ hiện ở trang có biểu nhập, từ đợt 2 (đợt 1 chưa có biểu nhập nên chưa có gì được lưu nháp), nút "Đăng nhập lại" (chính, 44px) |

Mỗi thông báo có chữ và nhãn, không chỉ có màu. Thông báo lỗi tự đọc cho trình đọc màn hình (đề xuất, xem mục 14).

### 20.9. Việc của đơn vị (`/viec-cua-don-vi`; ARCHITECTURE.md 17.6)

Toàn bộ mục này là đề xuất (bản mẫu chưa có). Mẫu nằm ở `src/components/ui/_mau/Dot2Mau.tsx`. Chữ không dưới 16px; ô và nút cao từ 44px.

- Danh sách việc chia theo ba nhóm theo ARCHITECTURE.md 17.3.2: "Cần xử lý trước", "Việc có thời hạn", "Đã hoàn thành". Tiêu đề nhóm có số việc trong ngoặc. Mỗi dòng việc là một nút cao từ 44px: mã (18px đậm), tên rút gọn hoặc nội dung, "Thời hạn: dd/mm/yyyy", nhãn tình trạng (mục 11.2), dấu hiệu "Phòng 2 trả lại", "Thiếu minh chứng", "Gửi theo đường văn bản mật"; thẻ "Việc chung" hoặc tên nhóm việc riêng. Việc đang chọn có viền 2px `--nhan` và `aria-current`.
- Lọc "Tất cả / Việc chung / Việc riêng" là thẻ chuyển nội dung (thành phần ThanhThe): mũi tên trái, phải, Home, End đổi thẻ và đưa tiêu điểm tới thẻ đó.
- Bố cục hai cột từ 1024px: danh sách bên trái, khối cập nhật bên phải. Dưới 1024px một cột; khi chọn việc thì khối cập nhật là một trang riêng có nút "Về danh sách việc" ở đầu.
- Khối cập nhật một việc: tiêu đề có mã (nền `--nhan`) và nội dung đầy đủ; "Thời hạn gốc" và "Cần nộp". Khối "Phòng 2 trả lại" (nhãn "Phòng 2 trả lại" và câu ý kiến, có ngày) hiện khi có ý kiến trả lại.
- Lựa chọn tình trạng là bốn nút chọn, mỗi nút cao từ 44px, nhãn theo đặc tả mục 8: "Chưa làm", "Đang làm", "Hoàn thành", "Không phát sinh". Chỉ một được chọn. Các ô theo từng lựa chọn hiện bên dưới: "Đang làm" có ngày dự kiến hoàn thành và lý do chậm (khi quá hạn, bắt buộc); "Hoàn thành" có ngày xong thực tế, khối thêm minh chứng và khối tệp PDF; "Không phát sinh" có lý do bắt buộc.
- Khi chờ xác nhận hoặc đã hoàn thành, khối chỉ xem: dòng "Tình trạng: ..." thay cho bốn nút chọn.
- Minh chứng: danh sách văn bản (số, ngày, trích yếu), tệp PDF (nút "Tải tệp về"), dấu "Gửi theo đường văn bản mật" (không có tệp). Dòng văn bản chưa có tệp (khi không chỉ xem) có nút "Gắn tệp PDF" (ARCHITECTURE.md 17.11 điểm 11); nút này dùng được bằng bàn phím và chỉ nhận PDF. Tệp đang gắn cho dòng đó hiện như dưới đây.
- Khối tệp PDF: nút "Chọn tệp PDF", tên tệp, dung lượng. Khi đang tải lên: tên tệp, dung lượng, câu "Đang tải lên. Xin chờ." (vùng đọc được cho trình đọc màn hình, `aria-live`), thanh tiến độ và phần trăm đã tải khi biết tiến độ (ARCHITECTURE.md 17.11 điểm 10), nút "Hủy". Không có tiến độ thì chỉ có câu chờ. Dòng văn bản đang gắn tệp có nút "Hủy tải lên" riêng (prop `onHuyGan`). Câu cảnh báo mục 12 đúng nguyên văn nằm ngay bên dưới.
- Nội dung người dùng viết (trích yếu, lý do, ý kiến, tên tệp) hiện như chữ thường, không chèn đoạn định dạng.
- Dòng "Kết quả từng quý ghi trong Báo cáo quý. Phần này chưa có trong bản dùng thử này." và "Việc mỗi năm nhắc ở quý IV." dùng cho hai danh sách chỉ xem của việc mỗi quý và mỗi năm (ARCHITECTURE.md 17.11 điểm 11: không nhắc "đợt N").
- Thời hạn hiện đủ hai chữ số trong chữ, ví dụ "30/06/2026" và "30/09/2026, sau đó mỗi quý" (ARCHITECTURE.md 17.11 điểm 13). Chữ gốc của đặc tả chỉ được giữ trong dữ liệu.
- Khoảng cách: giữa các khối đứng liền nhau trong khung cập nhật là 16px (khối tình trạng và khối minh chứng; nút và khối chọn tệp). Trên trang Số liệu nền, câu dẫn cách tiêu đề nhóm 16px. Các tiêu đề nhóm ("Cần xử lý trước", "Việc có thời hạn", "Đã hoàn thành", "Việc mỗi quý", "Việc mỗi năm") cùng cỡ 20px đậm, cách khối trước 24px.
- Nút đứng riêng ở đầu trang (ví dụ "Về danh sách chờ") rộng theo chữ từ 721px; dưới 721px rộng hết hàng như các nút khác.

### 20.10. Số liệu nền (`/so-lieu-nen`)

- Ba phần theo ARCHITECTURE.md 17.3.6: việc có thời hạn trong năm (dẫn tới từng việc, không lưu riêng); khối chữ "Phần này chưa có trong bản dùng thử này."; hai số (chỉ khi đơn vị nhập số).
- Hai số của số liệu nền (ARCHITECTURE.md 17.11 điểm 14) dùng ô số của mục 8.5 nhưng không có hộp "Chưa có số liệu", không có mã, "Căn cứ" và "Ai báo". Mỗi ô chỉ có tên và dòng "Đơn vị tính: Triệu đồng" hoặc "Đơn vị tính: Đơn" đứng trên ô. Ô trống là "chưa có số liệu", khác số 0. Hai ô có `id` "nen-tien" và "nen-don" (không dùng S01, S02 vì trùng mã của báo cáo quý; điểm 11).
- Ngày gõ theo dd/mm/yyyy, ô có gợi ý "Định dạng dd/mm/yyyy". Số gõ theo dấu chấm ngăn nghìn và dấu phẩy thập phân (ví dụ "1.234,5").
- Khối "Kiểm tra trước khi gửi" (mục 8.7) và dải gửi dính đáy (mục 8.8) theo mục này; nút "Gửi số liệu nền" (không dùng "Gửi báo cáo"; điểm 11) bị khóa kèm lý do trong nút khi còn thiếu.
- Dòng "Đã lưu nháp lúc 09:15." sau nút "Lưu nháp". Khi mở lại biểu có bản nháp mới hơn, dòng "Đã khôi phục nội dung nhập dở, tự lưu lúc 09:15 06/07/2027." kèm nút "Bỏ nội dung nhập dở" (ARCHITECTURE.md 17.3.10).

### 20.11. Chờ xác nhận (`/cho-xac-nhan`, Thẩm định)

- Hai thẻ chuyển nội dung: "Việc có thời hạn", "Số liệu nền", kèm số đang chờ trong thẻ.
- Mỗi dòng: tên đơn vị và loại, nội dung, "Gửi lúc hh:mm dd/mm/yyyy", các dấu hiệu (thiếu minh chứng, hoàn thành chậm, gửi theo đường văn bản mật, nộp sau hạn), nút "Mở chi tiết".
- Chi tiết có minh chứng, tải tệp về, nút "Xác nhận", "Trả lại" (ô ý kiến bắt buộc) và, khi đơn vị là đơn vị của Ban, hộp cam kết "Tôi không phải là người đã nhập nội dung này".

### 20.12. Danh mục nhiệm vụ (`/nhiem-vu`)

- Nhóm theo mục 6.1 của đặc tả; mỗi nhóm là một đề mục và một bảng: mã, nội dung, thời hạn (chữ nguyên văn), cần nộp. Tên nhóm dài tới khoảng 70 ký tự, xuống dòng, không cắt.
- Dòng tóm tắt "Có N nhiệm vụ trong M nhóm." tính từ dữ liệu, không viết cứng; câu "Nội dung đã rút gọn; khi dùng chính thức, Ban đối chiếu lại với bản gốc." hiện dưới dòng tóm tắt.

### 20.13. Hồ sơ đơn vị (phần thêm của đợt 2)

- Thêm sau phần đợt 1: danh sách việc của đơn vị với tình trạng và minh chứng; số liệu nền. Thẩm định có nút "Xác nhận", "Trả lại", "Hủy xác nhận" ngay tại đây; Quản trị chỉ thấy phần đợt 1.

### 20.14. Báo cáo quý: chọn kỳ và biểu nhập (`/bao-cao-quy`, `/bao-cao-quy/:kyId`; ARCHITECTURE.md mục 18.6)

Toàn bộ mục này là đề xuất đợt 3 (bản mẫu chưa có). Mẫu nằm ở `src/components/ui/_mau/Dot3Mau.tsx`. Chữ bắt buộc theo ARCHITECTURE.md 18.6.1; chữ không có trong bảng đó đánh dấu "(đề xuất)".

- Chọn kỳ: mỗi kỳ quý một dòng: tên kỳ ("Quý II/2027"), hạn nộp "Hạn nộp 10/07/2027, còn 4 ngày" hoặc "Hạn nộp 10/07/2027, đã quá 2 ngày", nhãn trạng thái kỳ ("Chưa mở", "Đang mở", "Đã khóa"), nhãn trạng thái báo cáo (mục 11.1) hoặc "Chưa có báo cáo" (đề xuất), nút "Mở báo cáo" (44px).
- Biểu nhập theo phương án "Trống đồng" (mục 8 và 9.5). Tiêu đề trang "Báo cáo quý I/2027"; dòng hạn theo 18.6.1; các phần theo đúng thứ tự: "Số liệu trong quý", "Số hệ thống tự tính", "Kết quả việc thường xuyên", "Khó khăn, vướng mắc", "Đề xuất, kiến nghị", "Số báo cáo và ngày ký", "Người lập", "Tệp báo cáo đã ký số", "Kiểm tra trước khi gửi".
- Ô số (mục 8.5 nhưng không có mã "Căn cứ" và "Ai báo" bắt buộc): mã và tên trên một dòng (mã nền `--nhan`, không xuống dòng); dòng "Đơn vị tính: Triệu đồng · Căn cứ: Ý 6 · Ai báo: Đơn vị"; dòng "Quý trước: 1.200,0" hoặc "Quý trước: chưa có số" (đề xuất); nhãn "Số (Triệu đồng)" trên ô; ô nhập 44px, số kiểu 1.250,5 (tiền triệu đồng, tối đa 3 chữ số thập phân) hoặc số đếm (chỉ số nguyên).
- Hộp chọn "Chưa có số liệu" (mục 8.5): khi chọn, ô nhập mờ đi và hiện ô "Lý do chưa có số liệu (bắt buộc)" với câu cảnh báo mục 12 dạng gọn ngay dưới. Ô lý do tối đa 500 ký tự, có bộ đếm (khớp máy chủ; ARCHITECTURE.md 18.15 điểm 7). Số 0 là số đã có, không dùng hộp này. Ô trống mà không chọn hộp là lỗi chặn gửi (C4).
- Khối "Số hệ thống tự tính" (mục 9.5, tiêu đề theo 18.6.1): tiêu đề "Số hệ thống tự tính"; dòng nhỏ "Tự tính, không sửa" dưới tiêu đề; sáu dòng, mỗi dòng có nhãn và giá trị. Ba trạng thái: giá trị; "Không phát sinh" (mẫu số 0); "Chưa tính được" kèm lý do (đề xuất đặt ngay dưới nhãn). Dòng "tạm tính, vì S07 chưa có số liệu" đặt dưới giá trị khi có ô chưa có số liệu (nhiều ô: "vì S07 và S08 chưa có số liệu"). Tỷ lệ hiện một chữ số thập phân: "30,6%".
- Kết quả việc thường xuyên: mỗi việc có tiêu đề (mã, tên) và nhãn "Đã báo cáo" (nền `--ok`) hoặc "Chưa báo cáo" (nền `--chua`), ô viết tối đa 1.000 ký tự có bộ đếm, và câu cảnh báo mục 12 dạng gọn bên dưới. Việc mỗi năm chỉ có ở quý IV.
- Khó khăn, vướng mắc và Đề xuất, kiến nghị: mỗi ô viết tối đa 1.000 ký tự, bộ đếm, câu cảnh báo mục 12 dạng gọn.
- Số báo cáo và ngày ký (mục 8.6): ô chữ "Số báo cáo" có gợi ý "Ghi đủ ký hiệu, ví dụ: 31-BC/ĐU."; ô ngày "Ngày ký" dd/mm/yyyy.
- Người lập: "Họ tên người lập", "Số điện thoại" (ô chữ thường).
- Tệp báo cáo đã ký số: khi chưa có tệp, nút "Chọn tệp PDF" và dòng "Chưa có tệp." Khi có tệp: dòng "Đã tải lên tenTep · 1,8 MB", nút "Tải tệp về", nút "Thay tệp", nút nguy hiểm "Xóa tệp" (đề xuất). Khi đang tải lên: dòng "Đang tải lên ... Xin chờ.", thanh tiến độ kèm phần trăm, nút "Hủy". Dòng "Chỉ nhận PDF, tối đa 20 MB. Bắt buộc khi gửi." và câu cảnh báo mục 12.
- Kiểm tra trước khi gửi (mục 8.7): ba nhóm "Lỗi chặn gửi (n)", "Cảnh báo, vẫn gửi được (n)", "Các mục đã đạt (n)" và thêm nhóm "Chưa gửi được (n)" cho các điều kiện ngoài 8 điều chặn (ARCHITECTURE.md 18.3.4). Khi còn nội dung đang sửa chưa lưu, dòng "Có nội dung chưa lưu. Bấm "Lưu nháp" để kiểm tra lại." hiện đầu khung.
- Dải gửi dính đáy (mục 8.8): tóm tắt "1 lỗi · 1 cảnh báo", nút "Lưu nháp" (phụ), nút "Gửi Phòng 2 xác nhận" (chính; bị khóa kèm lý do trong nút khi còn lỗi).
- Sau khi gửi: "Đã gửi Phòng 2. Chờ xác nhận." (18.6.1).
- Dải "Số liệu minh họa" hiện "Ngày giả lập" ở mọi chỗ dải đang hiện (đầu trang, trang đăng nhập, chân trang), đúng chữ của 18.6.1: "Số liệu minh họa. Ngày giả lập: 15/07/2027." Khi không có dữ liệu mẫu hoặc không có ngày giả lập thì không ghi (ARCHITECTURE.md 18.15 điểm 8).

### 20.15. Kỳ báo cáo của Quản trị (`/quan-tri/ky-bao-cao`; ARCHITECTURE.md 18.3.1)

- Danh sách kỳ, cũ trước mới sau. Mỗi kỳ: tên, "Hạn nộp dd/mm/yyyy", nhãn "Chưa mở", "Đang mở" hoặc "Đã khóa".
- Nút theo trạng thái: "Chưa mở": "Mở kỳ". "Đang mở": "Sửa hạn nộp", "Khóa kỳ" (nguy hiểm). "Đã khóa": "Mở lại kỳ". Nút "Tạo kỳ quý" ở đầu danh sách (18.6.1).
- Hộp "Tạo kỳ quý": năm (2027 đến 2100), quý (I đến IV), hạn nộp mặc định ngày 10 tháng sau quý; hạn phải sau ngày cuối quý. Hộp "Sửa hạn nộp": một ô hạn. Hộp "Mở lại kỳ": ô "Lý do mở lại (bắt buộc)", 1 đến 500 ký tự. Các hộp dùng khung xác nhận chung (mục 20.6) với nút xác nhận "chính", không phải nguy hiểm, trừ "Khóa kỳ" (nguy hiểm: khóa kỳ không hoàn lại dễ dàng).
- Nhãn "Đã khóa" của kỳ dùng kiểu trung tính như nhãn "Khóa" của báo cáo (mục 11.1), không dùng màu xanh "đạt" (ARCHITECTURE.md 18.15 điểm 7).

### 20.16. Hàng chờ báo cáo quý và phần báo cáo quý ở hồ sơ đơn vị

- Trang "Chờ xác nhận" (Thẩm định) có thêm thẻ "Báo cáo quý" (18.6): chọn kỳ; mỗi dòng có tên đơn vị và loại, "Số báo cáo: 31-BC/ĐU · Ngày ký: 08/07/2027", "Gửi lúc hh:mm dd/mm/yyyy", các dấu hiệu "Số cao bất thường", "Tăng, giảm mạnh so với quý trước", "Ký trước ngày cuối quý", "Nộp sau hạn" (bốn dấu hiệu ở 18.6.1; cảnh báo kiểu canh, nộp sau hạn kiểu qua), "Có khó khăn, vướng mắc" và "Có đề xuất, kiến nghị" (đề xuất), nút "Mở chi tiết".
- Khung chi tiết chỉ xem (dùng cho Thẩm định, Lãnh đạo, Hồ sơ đơn vị): tiêu đề "Báo cáo quý" có nhãn trạng thái báo cáo; các dòng "Số báo cáo", "Ngày ký", "Người lập", "Tệp đã ký số" (dòng "chưa có tệp" nếu thiếu); khối "Khó khăn, vướng mắc", "Đề xuất, kiến nghị" giữ nguyên xuống dòng; khi Phòng 2 trả lại hoặc đã hủy xác nhận, dòng ở 18.13 (mục 20.13) hiện dưới khối. Thẩm định thêm nút "Xác nhận", "Trả lại" (ô "Ý kiến trả lại (bắt buộc)"), "Hủy xác nhận" (ô "Lý do hủy xác nhận (bắt buộc)") ngay bên dưới.
- Dòng "Phòng 2 đã hủy xác nhận ngày dd/mm/yyyy. Lý do: …" dùng chung cho việc, số liệu nền và báo cáo quý (ARCHITECTURE.md 18.13).
- Hồ sơ đơn vị (`/don-vi/:id`): thêm phần "Báo cáo quý" từng kỳ, chỉ xem; Thẩm định có nút theo 20.16 trên dòng báo cáo đang chờ. Quản trị thấy phần đợt 1 như cũ.
- Khối "Ý kiến đã trả lại" (kiểu lỗi, nhãn "Ý kiến đã trả lại", có "Ngày dd/mm/yyyy." trước ý kiến) hiện khi báo cáo bị trả lại, trong khung chi tiết chỉ xem. Dòng "Phòng 2 đã hủy xác nhận ngày dd/mm/yyyy. Lý do: …" là dòng riêng, không lẫn với ý kiến trả lại (18.13).
- Nhãn ô ý kiến trả lại ở mọi nơi (việc, số liệu nền, báo cáo quý) thống nhất: "Ý kiến trả lại (bắt buộc khi trả lại)".
- Nút "Tải tệp về" cách dòng dung lượng tệp 12px (thang mục 5.1).


## 21. Thành phần của dự án, nhà đất (đợt 4; ARCHITECTURE.md mục 19)

Mẫu nằm ở `src/components/ui/_mau/Dot4Mau.tsx`. Mọi chữ có trong 19.6.1 dùng đúng từng chữ; chữ không có trong đó đánh dấu "(đề xuất)".

- **BonSoTaiSan** (tieu, tong, chuaCoPhuongAn, daCoPhuongAn, xongXuLy, dangLoc, onLoc). Không truyền `onLoc` thì bốn số là phần tử chỉ đọc (không phải nút, không nhận tiêu điểm, không có `aria-pressed`); có `onLoc` thì là nút lọc như trên. bốn số của một loại, mỗi số là nút lọc. "–" khi đơn vị chưa khai (null), khác số 0. Lưới hai cột trên điện thoại, bốn cột từ 720px. Nút đang lọc có `aria-pressed`.
- **DongTaiSan** (ma, ten, diaBan, donViPhaiXuLy?, tinhTrang, quaHan?, han?, daGop?, daBo?, gopVaoMa?, onMo?): một mục. Dòng "Địa bàn: …" (một hoặc nhiều xã, phường nối bằng "; "), "Đơn vị phải xử lý: …" chỉ ở trang của Ban, "Hạn xử lý xong: dd/mm/yyyy" hoặc "Chưa có hạn xử lý" (đề xuất). Nhãn tình trạng ba mức: "Chưa có phương án", "Đã có phương án", "Đã xử lý xong" (19.3.4); "Quá hạn xử lý" là dấu hiệu tự tính (đề xuất: kiểu qua); "Đã gộp" và "Đã bỏ" là biến thể (đề xuất: kiểu chua). Dòng "Đã gộp vào DA-0002." khi gộp. Câu riêng của mục đã gộp (`ghiChuGop`, ví dụ "Phòng 2 đã gộp mục này vào DA-0002.") thay cho dòng "Đã gộp vào …" (đề xuất). Các thẻ mục đứng liền nhau cách nhau 12px (thang 5.1), làm bằng CSS của thành phần, không cần lớp bao.
- **ChonDiaBan** (nhieu, tuyChon, chon, onDoi, tenTim, onTim, toiDa=30): nhieu false là một ô chọn "Địa bàn (xã, phường)" (nhà, đất đúng một). nhieu true là ô chọn nhiều: các xã đã chọn là nhãn có nút "Gỡ"; ô "Tìm xã, phường" tìm không phân biệt dấu (hàm `boDau`); danh sách mở bằng nút "Chọn xã, phường (n đã chọn)" (đề xuất) và ẩn bằng "Ẩn danh sách" (đề xuất); không chọn quá toiDa. Ô hộp chọn từng xã dùng được bằng bàn phím. Địa bàn thêm khi gộp (`diaBanDoGop`, các mã xã) hiện "(thêm khi gộp)" và không có nút "Gỡ"; khi có, dưới khối hiện "Địa bàn thêm khi gộp chỉ bỏ được khi Phòng 2 hủy gộp." (đề xuất). Nút "Gỡ" cao từ 44px và chữ tên xã xuống dòng khi dài. Sau khi gỡ một xã (bằng bàn phím hoặc chuột), tiêu điểm chuyển sang nút "Gỡ" của nhãn kế bên (nhãn đứng sau, không có thì nhãn đứng trước); hết nhãn có nút "Gỡ" thì về nút "Chọn xã, phường" (hoặc "Ẩn danh sách" khi danh sách đang mở) (INFO-73).
- **BieuMotMucTaiSan** (loaiMuc, choLoai?, ten, diaBan, donViPhaiXuLy, hienTrang, phuongAn, phuongAnKhac, hanXuLy, ngayXuLyXong, minhChung, loi, onLuu, onBoMuc?, onKhoiPhuc?, daBo?, daGop?, lichSu?): các ô theo tên trường của đặc tả mục 7: "Loại" (chỉ khi thêm), "Tên", "Địa bàn (xã, phường)", "Đơn vị phải xử lý: …" (chỉ đọc), "Hiện trạng, nguyên nhân" (đếm 0/1.000), câu cảnh báo mục 12 gọn ngay dưới ô này, "Phương án xử lý" (Chưa có phương án, Chuyển công năng, Điều chuyển, Đấu giá, thanh lý, Phương án khác), "Phương án khác (ghi rõ)" khi chọn khác, "Hạn xử lý xong", "Ngày xử lý xong" (định dạng dd/mm/yyyy), khối "Minh chứng" (dùng lại thành phần minh chứng của đợt 2; câu cảnh báo mục 12 nguyên văn cạnh nút tải tệp là `LoiNhacMat` ở khối đó). Nút "Lưu"; nút "Bỏ mục này" (nguy hiểm; hộp xác nhận do người gọi) hoặc "Khôi phục" khi đã bỏ, kèm dòng "Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được.". Lịch sử ở cuối biểu.
- **KhoiDonViKhongCo** (loai, trangThai, onDoi): khi chưa khai, "Chưa khai. Thêm mục, hoặc đánh dấu ô dưới đây nếu đơn vị không có."; ô chọn "Đơn vị không có nhà, đất dôi dư" hoặc "Đơn vị không có dự án, công trình tồn đọng"; khi đánh dấu, dòng "Đơn vị đã khai: không có." Khi có mục thì không hiện gì.
- **LichSuTaiSan** (dong): ngày giờ, người, việc đã làm, và "Từ "…" sang "…"" khi tình trạng đổi, ghi chú. Chưa có lịch sử: "Chưa có lịch sử." (đề xuất). Nhận `tienTo` (tiền tố id, không trùng khi một trang có nhiều khối lịch sử) và `capTieuDe` (2, 3 hoặc 4; mặc định 2) để giữ thứ bậc tiêu đề.
- **BangXemTruocTaiSan** (dong, tomTat, coLoi, onThem, nhanNut, lyDoKhoa?): bảng xem trước Excel theo `BangDuLieu` (cột Dòng, Loại, Tên, Địa bàn, Phương án, Hạn, Kết quả). Kết quả là nhãn: "Sẽ thêm" (ok), "Lỗi: …" (loi), "Có thể trùng với …" (canh). Nút "Thêm n mục vào danh mục" bị khóa khi còn lỗi, lý do ngay trong nút (20.14). Khi đang thêm (`dangThem`), nút mờ và chữ "Đang thêm…" như các nút đang xử lý (đề xuất).
- **ChuyenCheDoTaiSan** (che, onDoi): hai nút "Theo xã, phường" và "Theo đơn vị phải xử lý", nút đang chọn là nút chính.
- **ThongBaoTrungTaiSan** (ten, maTrung): "Tên này gần giống mục ND-0003 đơn vị đã khai (tên mục). Kiểm tra để không khai hai lần." (19.3.7; chỉ nhắc trong các mục của chính đơn vị).
- **DongCoTheTrung** (a, b, onSoSanh): một cặp có thể trùng, nút "So sánh". Thẻ "Có thể trùng (n)" là khối của trang, do người gọi đặt.
- **DongDemPhan2** (loai, onMo?): Phần 2 của số liệu nền (19.6.2): tiêu đề "Phần 2. Danh mục dự án tồn đọng và nhà, đất dôi dư"; mỗi loại một dòng: "Nhà, đất dôi dư: 3 mục", "Đơn vị không có", "Chưa khai"; nút "Mở Dự án, nhà đất của đơn vị".
- **SoSanhTaiSan** (tieuA, tieuB, truong, chonGiu?, coGop?, onGop?, onGiuRieng?, lyDoKhongGop?): hai cột cạnh nhau từ 720px (nhãn trường bên trái); dưới 720px mỗi trường thành một khối có nhãn cột ("DA-0002: …") để vẫn so được. Trường khác nhau có nhãn "Khác". Nhóm "Giữ mục nào?" (hai lựa chọn ghi mã và tên). Nút "Gộp hai mục" (chính; mờ kèm lý do ngay trong nút khi không đủ điều kiện) và "Giữ riêng". Trang đã có tiêu đề "So sánh hai mục" thì truyền `anTieuDe` để không lặp chữ; `capTieuDe` (2 hoặc 3) đặt cấp tiêu đề trong thành phần.
- **KhoiMucDaGop** (dong): khối "Mục đã gộp vào đây": mã, tên, đơn vị khai, nội dung, minh chứng, lịch sử của mục đã gộp. Nhận `tienTo` và `capTieuDe` (2 hoặc 3) giống LichSuTaiSan.
- **DongDaGopVao** (maGiu, onHuyGop?): "Đã gộp vào DA-0002." và nút nguy hiểm "Hủy gộp" (hộp "Hủy gộp?" do người gọi; ô "Lý do hủy gộp (bắt buộc)").
- Việc tồn 19.11 điểm 5: nhãn trạng thái ở thẻ kỳ không còn giãn ngang (thêm quy tắc `justify-self: start` cho `.ky-qt__noi-dung > .nhan-trang-thai`).

Chữ bất tiện (để báo người dùng, không đổi trong đợt này): "Đơn vị không có nhà, đất dôi dư" và "Đơn vị không có dự án, công trình tồn đọng" dài, xuống hai dòng trên điện thoại; "Chưa có phương án" dùng cho cả tình trạng mục và lựa chọn phương án (cùng một chữ, hai nghĩa).


## 22. Thành phần của tổng hợp (đợt 5; ARCHITECTURE.md mục 20)

Mẫu nằm ở `src/components/ui/_mau/Dot5Mau.tsx`. Chỉ hiển thị: nhận giá trị đã định dạng (1.250,5; 30,6%; "–" khi chưa có số). Không có dấu hiệu xếp hạng: không sắp theo số, không chữ "hạng", "top", "cao nhất", "thấp nhất".

- **ThanhTienDo** (tieu, nhom[{ma, nhan, so}], tong): thanh tiến độ một việc theo bảy nhóm đếm (`CAC_NHOM_DEM`, mục 10.2). Chú giải có số của mọi nhóm, kể cả 0. Đoạn vẽ bằng SVG có lớp theo nhóm (`thanh-tien-do__doan--…`).
- **BieuDoCotQuy** (quy[{nhan, gia, chu}], cauSoSanh?): cột theo quý (mục 10.3). `gia` là số để vẽ, `chu` là chữ đã định dạng; `gia` null thì không vẽ cột và hiện "–".
- **DaiLoaiDonVi** (loai[{ten, chu, khai, chuaKhai}]): ba thẻ theo loại (mục 10.4).
- **SoBam** (chu, khoa?, onBam?): số bấm được là nút (lớp `so-bam`, có "›"); `chu` null thì hiện "–", không bấm; không có `khoa` thì là chữ thường.
- **BangTungDonVi** (cot[], dong[{id, ten, loai, o[{chu, muc, cao}], tinhTrang}], cong[], ghiChuCong?, ghiChu?, onBamTen?): bảng từng đơn vị (mục 9.3). `muc` 0 đến 3 là mức đậm nhạt; `cao` là ô cao bất thường. Trên điện thoại mỗi đơn vị là một khối, ô có nhãn cột (`data-nhan`), không cuộn ngang.
- **ChuThichDamNhat**: chú giải ba mức và mức 0 cho bảng từng đơn vị.
- **KhoiDanhSachDonVi** (tieu, dong[{id, ten, loai, phan?}], rong?, quayLai?): danh sách đơn vị của một con số (mục 20.2.9); rỗng hiện "Không có đơn vị nào.".
- **KhoiXuatBaoCao** (ky[{id, nhan}], kyChon, onDoiKy, onXuat(loai), dangXuat?): chọn kỳ và bốn nút: "Bảng số liệu từng đơn vị (Excel)", "Danh mục nhiệm vụ (Excel)", "Danh mục dự án, nhà đất (Excel)", "Dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy (Word)". Đang xuất: nút mờ theo `dangXuLy` của nút.
- **BangSoLieuCacQuy** (quy[], hang[{nhan, cac[], tuDauNam, mucGiua}], ghiChu?): hồ sơ đơn vị, cột các quý, "Từ đầu năm" và "Mức giữa đơn vị cùng loại" (mục 20.4).
- **DieuHuongDonVi** (ten, onTruoc?, onSau?): nút "Đơn vị trước", "Đơn vị sau".
- Lớp CSS: `dot-5.css` (đã nạp trong `index.css`). Không dùng thuộc tính `style`.

Chữ đã dùng: "Bảng từng đơn vị", "Cộng (báo cáo đã xác nhận)", "Số liệu các quý", "Từ đầu năm", "Mức giữa đơn vị cùng loại", "Không có đơn vị nào.", "Xuất báo cáo", "Đơn vị trước", "Đơn vị sau", "Cao bất thường", "Chưa có số để so sánh" (câu máy chủ). Chữ đề xuất (chưa có trong mục 20.8): tiêu đề các phần trang của frontend.

**Rà lượt 2 (đã làm):**
- Số bấm được là liên kết, không phải nút: mọi con số của trang tổng hợp (chú giải `ThanhTienDo`, nhãn "11/20", từng cột của `BieuDoCotQuy`, số của `DaiLoaiDonVi`, từng ô và dòng cộng của `BangTungDonVi`/`BangSoTongHop`, "Quay lại", tên đơn vị) nhận `renderLienKet(khoa, chu)` để trả về liên kết của frontend (Link của React Router mang lớp `so-bam`). Số là null thì hiện chữ ("–", "Chưa có số liệu", "Không phát sinh") và không bấm. Vùng bấm 44px là quy tắc chung trong `dot-5.css` (không định nghĩa lại `.so-bam`, đã bỏ bản trùng).
- `ThanhTienDo` có ba kiểu: `NHIEU` (bảy nhóm đếm, mục 10.2), `HAI_DOAN` (việc mỗi quý: "Đã báo cáo" và "Chưa báo cáo hoặc báo cáo chưa được xác nhận", kèm câu `cau` của máy chủ) và `NHAC_QUY_IV` (việc mỗi năm ở quý khác IV: không vẽ thanh, chữ "Nhắc ở quý IV.").
- `DaiLoaiDonVi`: tên loại; số (`chu`) là liên kết; loại chưa có số hiện "Chưa có số liệu" và không vẽ thanh; `dongPhu` là dòng phụ do người gọi truyền ("Tính trên 5/12 đơn vị đã xác nhận"). Thanh là `<meter>` theo nhóm.
- `VongTinhHinhBaoCao` (mục 10.1): vòng bốn đoạn, số giữa vòng là HTML, chú giải có số của mọi đoạn kể cả 0.
- `BangSoTongHop` cho mục 9.1 (đếm theo loại) và 9.2 (việc giao riêng); `KhoiViecCanXuLyTruoc` cho tám dòng ở 20.2.7; `KhoiKhoKhanDeXuat` cho mục 20.5 (tên, loại, tình trạng báo cáo, hai đoạn chữ giữ xuống dòng); `CauSoLieuTongHop` cho câu "Số liệu tổng hợp đang tính trên X/Y đơn vị đã xác nhận."; `ChonKyTongHop` cho ô chọn kỳ.
- `KhoiDanhSachDonVi`: tiêu đề và con số ở đầu; `cot` nhiều cột đóng góp, mỗi dòng `phan: (string | null)[]` (kiểu tỷ lệ là hai cột tử số và mẫu số); `cong` là dòng cộng; `tenLienKet` và `lienKetPhu` là `ReactNode` (liên kết "Xem các mục" ở kiểu đếm mục); `quayLai` là `ReactNode`.
- Hồ sơ đơn vị: `BangSoLieuCacQuy` có `tinhDen` ("tính đến quý II/2027") ở cột "Từ đầu năm". Khối sáu số tự tính dùng lại `KhoiSoTuTinh` (đợt 3). Bốn số dự án, nhà đất dùng lại `BonSoTaiSan` (đợt 4) chỉ đọc; chưa có liên kết danh sách mục (cần frontend hoặc lượt sau).
- Đo trên trang mẫu ở 320, 390, 1024, 1440 px: không tràn ngang; không chữ dưới 16px; không nút, liên kết hay ô dưới 44px, trừ số "11/20" của mẫu đợt 1 (đã chấp nhận) và số bấm được trong bảng/biểu đều 44px; vòng có ba đoạn (đoạn 0 không vẽ); không có chữ "hạng", "top", "cao nhất", "thấp nhất" trong giao diện mẫu.
- INFO-81 (nhãn xã ba dòng ở 320 px): nhãn "Phường Mẫu 02 với tên xã rất dài…" xuống ba dòng; nút "Gỡ" cao 44 px nằm hoàn toàn trong viền nhãn (không lấn ra ngoài đường bo); không tràn ngang.
- Chưa làm: đo thanh mục chính ở 1024 px (sáu mục của Thẩm định) trên trang thật; in; bàn phím qua các liên kết số và bảng (viền tiêu điểm đã có, chưa đo đủ); tương phản bằng máy (chỉ tính tay).

**Rà lượt 3 (đã làm, sau khi trang thật ghép xong):**
- `.chong-khoi` có CSS: lưới một cột, khoảng cách 16px, co được (`min-width: 0`). Áp cho các khối của trang Tổng quan, Số liệu và hồ sơ đơn vị.
- Vòng tình hình (`VongTinhHinhBaoCao`): bán kính nét 86, độ dày 18 trong khung 240; chữ giữa vòng 28px, không xuống dòng. Đo: "192/192" rộng 92px, lòng vòng rộng 154px ở 320 và 1440 px. Đã bỏ một vòng tròn thừa không có nét.
- `<meter>` (`DaiLoaiDonVi`, cột điện thoại của `BieuDoCotQuy`): tắt giao diện mặc định, thanh tô `--nhan` trên nền `--chim` (cả WebKit và Firefox). Tương phản tính bằng máy: thanh trên nền chim 4,61:1; chữ phụ trên khối 7,51:1; chữ phụ trên nền đậm nhất (#4A2E1C) 6,17:1; chữ đen trên ô cao bất thường 10,41:1; vòng nền (chim trên khối) 1,16:1 là nét trang trí, phần có số đã tô đè lên.
- `BangTungDonVi`:
  - Đơn vị chưa nộp hoặc đang bị trả lại: truyền `khongSo: "Chưa nộp báo cáo"` (hoặc "Báo cáo đang bị trả lại") trong dòng; các ô gộp thành một ô, chữ `--chu-phu`. Khi có `khongSo`, `o` bị bỏ qua (truyền `[]`).
  - Ô chưa có số của báo cáo đã nộp: "–" hiện, chữ "Chưa có số liệu" đặt ẩn cho trình đọc màn hình. Chú giải `ChuThichDamNhat` có thêm mục `"–": chưa có số liệu.`
  - Nhãn cột đầy đủ: prop mới `cotDayDu` (ví dụ "S01. Cuộc kiểm tra, giám sát"); điện thoại dùng nhãn này, bảng màn hình vẫn dùng `cot` (mã).
  - Dòng cộng: `nhanCong` (mặc định "Cộng"); ô cộng chưa có số hiện "Chưa có số liệu".
  - Điện thoại (dưới 720 px): bảng ẩn, thay bằng danh sách; mỗi đơn vị là một `details` (tóm tắt: tên, loại, tình trạng, dấu "Cao bất thường"; mở ra: các ô có nhãn cột). Tên đơn vị là liên kết trong phần mở ra (liên kết không đặt trong `summary` vì không được lồng tương tác trong `summary`).
- `ChuThichDamNhat({ gon })`: `gon` đặt chú giải trong khối thu gọn "Ý nghĩa các cột" (mặc định đóng ở mọi màn hình). Trang dùng `gon` thì bỏ tiêu đề riêng của trang cho mục này.
- `BangSoTongHop`: `nhanCong` (mặc định "Cộng") thay cho chữ cứng.
- `ThanhTienDo`: `tieu` không bắt buộc. Thanh không có `tieu` nằm dưới tiêu đề của thanh trước (dùng cho việc vừa có thời hạn vừa mỗi quý); `nhanPhu` là nhãn nhỏ phía trên thanh ("Việc có thời hạn", "Việc mỗi quý"). Chú giải nhiều nhóm xếp theo lưới tự co (điện thoại không còn xếp từng dòng).
- `BieuDoCotQuy` (màn hình từ 720 px): mỗi quý là một cột 64px cùng cấu trúc (hình 120px, số có chiều cao 44px, nhãn); bốn cột chia đều. Đo ở 768, 1024, 1440 px: chân cột và nhãn quý thẳng hàng.
- Bố cục hai cột (`bo-cuc-hai-cot`, danh sách việc): lưới con co được; sửa tràn ngang 7px ở 320 px do cột tự động của `nhom-viec`.
- Đo trên bộ mẫu (cổng tạm, bản dựng trong thư mục nháp) ở 320, 390, 768, 1024, 1440 px: không tràn ngang; không chữ dưới 16px; không vùng bấm dưới 44px, trừ "11/20" (20px, đợt 1, đã chấp nhận).
- Chưa làm trong lượt này: đo trang thật (`/tong-quan`, `/so-lieu`, `/bang-don-vi`, hồ sơ đơn vị) ở sáu chiều rộng; in; bàn phím qua các liên kết số; chỉnh các trang để dùng `gon`, `tieu` bỏ trống, `khongSo`, `cotDayDu`, `nhanCong`. Đây là việc của frontend khi nối lại.

**Rà lượt 4 (đã làm):**
- Bảng số tổng hợp (`BangSoTongHop`, lớp `bang-so-tong-hop`) dưới 720 px: nhãn và số cùng một ô, số là vùng bấm từ 44 px; hai cột khi nhãn vừa (ô tối thiểu 110 px, đo hai cột ở 320 px).
- Chú giải nhiều nhóm của `ThanhTienDo`: lưới tự co, ô tối thiểu 140 px; hai cột ở 375 px, nhãn dài xuống dòng trong ô.
- Hàng "Đi tới" dùng lớp riêng: `nav.di-toi` (vùng), `span.di-toi__nhan` (nhãn), `a.di-toi__muc` (liên kết: màu `--nhan`, gạch chân, cao từ 44 px). Dưới 720 px nhãn ở dòng riêng và liên kết xếp lưới; từ 720 px là một dòng. Lớp `.di-toi` trong `nut.css` giữ nguyên cho chỗ đang dùng.
- Khối thu gọn (`.chu-thich-gon`, và `.bang-tong-dt__dv` trên điện thoại): dấu "+" khi đóng, "−" khi mở (bằng `::after`, không ảnh ngoài); tiêu điểm có viền `--nhan` 3 px.
- Vòng tình hình: từ 720 px vòng bên trái, chú giải một cột bên phải; dưới 720 px chú giải hai cột.
- Việc cần xử lý trước: từ 1024 px hai cột; nhãn, số và câu gọn hơn (mỗi việc một dòng khi câu ngắn; 46 px thay cho 82 px).
- Đo trên bản mẫu tĩnh ở 320, 375, 768, 1024, 1280 px: không tràn ngang; không chữ dưới 16 px; mọi vùng bấm từ 44 px, trừ "11/20" của bản mẫu đợt 1 (đã chấp nhận); hàng "Đi tới" 44 px.

**Rà lượt 5 (đã làm):**
- `BangSoTongHop` dưới 720 px (lớp `bang-so-tong-hop`): mỗi dòng một cặp nhãn–số, lưới `1fr auto`, cao 44 px; số luôn ở cột phải, nhãn dài xuống dòng trong cột của nó. Đo ở 320 và 375 px: số thẳng cột, ô cao 44 px.
- Thuộc tính mới `gonTrenDienThoai?: boolean` cho `BangSoTongHop`: dưới 720 px mỗi dòng là `details.bang-so-dt__dv` đóng sẵn; `summary` gồm nhãn dòng (`span.bang-so-dt__nhan`) và câu tóm tắt (`span.bang-so-dt__tom`). Câu tóm tắt là thuộc tính mới `tomTat?: string` của mỗi dòng. Mở ra thấy các cặp nhãn–số (`dl.bang-so-dt__cap`). Dòng cộng là `div.bang-so-dt__cong` với `nhanCong`. Không đặt liên kết trong `summary`. Từ 720 px vẫn là bảng. Đo: khối đóng, `summary` cao 44 px trở lên, có dấu "+" bằng CSS, khối mở bằng "−".
- Chú giải của `ThanhTienDo`: mỗi mục là một hàng flex (`nowrap`), nhãn co và xuống dòng trong mục, số và ô màu giữ nguyên; nbsp và U+2060 sau dấu hai chấm giữ số với chữ cuối của nhãn. Đo ở 320, 375, 768 px: số cùng hàng với nhãn; không chữ dưới 16 px.
- `BangSoLieuCacQuy`: tiêu đề cột đầu "Số liệu" (trước "Ô số"); thuộc tính mới `nhanTuDauNam?: string` (mặc định "Từ đầu năm") cho tiêu đề cột và `data-nhan`.
- Lớp `.di-toi` trùng tên: `nav.di-toi` ghi đè chiều cao tối thiểu, gạch chân, màu, để không nhận kiểu liên kết cũ. Kiểm bằng cách tiêm vào bản mẫu một `a.di-toi` cũ: vẫn là `inline-flex`, cao 44 px, gạch chân như trước; `kiem-tra-gui.tsx` và `bieu-bao-cao.tsx` dùng `a.di-toi` không bị ảnh hưởng (chỉ bộ chọn `nav.di-toi` và `.di-toi__muc` được thêm).
- Đo ở bản mẫu tĩnh 320, 375, 768 px: không tràn ngang; không chữ dưới 16 px; vùng bấm từ 44 px, trừ "11/20" đợt 1 (đã chấp nhận).
- Chưa đo trên trang thật (`/tong-quan`, `/so-lieu`, `/bang-don-vi`) sau khi frontend nối `gonTrenDienThoai` và `nhanCong`; cần Leader chụp lại.


Nhãn xã dài (INFO-81): nhãn xã có nút "Gỡ" bo 22px, tên xuống dòng khi dài, nút "Gỡ" nằm trong nhãn và không lấn ra ngoài viền.

## Kiểm tra của người viết (ghi lại khi viết file này)

- Mọi mã màu ghi trong file, trừ các dòng đánh dấu "(đề xuất, bản mẫu chưa có)", đều có trong `giao-dien.css`.
- Mọi tỷ lệ tương phản tính theo công thức WCAG. Cặp chữ thường thấp nhất đạt: `#D9822B` trên `#33231A` 5,14:1; `#4A2E1C` dưới chữ nhấn 4,41:1 không dùng.
- Mọi giá trị px ghi là "đang dùng" đều có trong `giao-dien.css`; khoảng giữa ô số 14px và viền tiêu điểm `--chu` đã đối chiếu với bản mẫu.
- Tỷ lệ tính theo WCAG: `#231710` trên `#F2C14E` 10,41:1; `#F4E9D8` trên `#4A2E1C` 10,30:1; `#F4E9D8` trên `#4A3327` 9,75:1; `#D08C3C` trên `#F2C14E` 1,67:1 (không dùng); `#33231A` trên `#4A2E1C` 1,22:1 (mục 9.3).
- Không có chữ cấm, không có địa chỉ đường dẫn nội bộ, không có nháy cong.

**Rà cuối đợt 5 trên trang thật (đã làm):** bản dựng của Leader, máy chủ thử ở cổng 3108 trên bản sao tạm có bộ mẫu, tài khoản thẩm định mẫu, ngày giả lập 15/07/2027. Trang: `/tong-quan`, `/so-lieu`, `/bang-don-vi`, `/kho-khan-de-xuat`, `/tong-hop/danh-sach` (mở bằng một con số), `/don-vi/10`. Chiều rộng: 320, 375, 768, 1024, 1280, 1440 px.
- Tràn ngang: không trang nào, ở mọi chiều rộng.
- Chữ nhỏ (dưới 16 px): không có, ở mọi trang và chiều rộng.
- Vùng bấm cao dưới 44 px: không có (sau khi áp `min-height: 44px` cho mọi `.so-bam`, sửa ở đợt này).
- Vùng bấm rộng dưới 44 px: còn 243 (Tổng quan), 38 (Số liệu), 13 (Bảng đơn vị); gần như toàn là số một chữ số (rộng 17 đến 25 px, cao 44 px). Chưa sửa: ép rộng 44 px sẽ đổi bố cục bảng. Quyết định cho Leader (xem danh sách dưới).
- Tương phản chữ (tính bằng máy trên màu thực, từng cặp chữ và nền khối): thấp nhất 5,37:1 (Tổng quan, Số liệu, Đơn vị), 5,76:1 (Bảng đơn vị). Không có cặp dưới 4,5:1.
- Tương phản đồ họa (thanh tiến độ, vòng, cột, vạch, meter, so với nền khối): đoạn "Không phát sinh" (`--duong`) 1,69:1 (dưới 3:1; chữ kèm theo ở chú giải nên không phải tín hiệu duy nhất); đoạn khác 4,18:1 trở lên; cột biểu đồ 5,37:1; meter 5,37:1; vạch của bảng 4,18 đến 5,37:1.
- Tiêu điểm bàn phím: mọi điểm dừng Tab có viền tiêu điểm (trang Tổng quan 23 điểm, Bảng đơn vị 47, Số liệu 36, Đơn vị 21). Thứ tự theo thứ tự đọc.
- Kiểu in (giả lập `print`, 800 px): nền trắng, chữ đen, không tràn ngang. Khối thu gọn (`details`) đóng trên màn hình nay được in đầy đủ nội dung (CSS `::details-content`; trình duyệt không hỗ trợ thì in như đang mở). Thanh mục chính không in. Dòng "Số liệu minh họa" có ở mọi trang.
- Chữ: không dấu chấm than (đã bỏ trong "Cao bất thường"); không có thuật ngữ kỹ thuật; viết hoa chỉ ở mã (CHUNG-03) và viết tắt (HĐND, UBND).
- Chú giải vòng ở 375 px: số cùng hàng với nhãn ("Đã gửi, chờ xác nhận: 6").
- Chưa đo: in trên giấy thật; tương phản đồ họa của `meter` theo từng trình duyệt; trang Tổng quan có khối "Việc giao riêng" ở 375 px (đo chiều cao trang qua đợt trước); bàn phím qua bảng hàng dài (chỉ kiểm 90 lần Tab đầu).

**Việc cho frontend (không sửa tệp của frontend):**
- Nối `gonTrenDienThoai`, `tomTat`, `tomTatCong`, `nhanCong` của `BangSoTongHop` và `nhanTuDauNam` của `BangSoLieuCacQuy` nếu muốn dùng khối thu gọn (trang hiện chưa dùng).
- Chú giải "Ý nghĩa các cột" và "Tên đầy đủ các cột" đã thu gọn (dùng `gon`); trang có thể bỏ tiêu đề riêng.

**Quyết định cho Leader:**
- Số một chữ số (17 đến 25 px rộng): ép min-width 44 px để đạt 44 × 44 (WCAG 2.5.5), hay giữ 44 px chiều cao. Đề nghị: ép 44 px ở điện thoại (dưới 720 px) và giữ ở màn hình rộng.
- Đoạn "Không phát sinh" (1,69:1): đổi màu thành token sáng hơn (ví dụ `--chu-phu`) hoặc thêm họa tiết; đề nghị đổi màu, vì đoạn này cần tách khỏi nền.

**Quyết định của Leader sau rà cuối đợt 5 (đã làm):**
- Vùng bấm của số một chữ số: dưới 720 px mọi `.so-bam` rộng tối thiểu 44 px, chữ số căn phải (`justify-content: flex-end`); cao 44 px như trước. Từ 720 px giữ như cũ (cao 44 px, rộng theo chữ) để bảng 12 cột không giãn. Đo trên bản mẫu tĩnh: ở 320 px và 375 px, 34 số bấm đều 44 × 44 px, không tràn ngang, không ô nào tràn; ở 768 px và 1280 px số bấm rộng 17 px như trước, cao 44 px.
- Đoạn "Không phát sinh": giữ màu tô `--duong`, thêm viền 1 px bằng `--chu-phu` (`stroke`, không làm đổi bề rộng đoạn); ô chú giải có viền trong (`inset` 1 px) cùng màu. Tỷ lệ tương phản đo bằng công thức WCAG: viền so với đường ray `--chim` 6,44:1; viền so với nền khối `--khoi` 7,51:1; tô đoạn so với đường ray 1,45:1 (đoạn vẫn có viền và chữ kèm theo ở chú giải). In đen trắng: độ sáng tương đối của đoạn 0,068, của "Chưa có số liệu" (`--chua`) 0,418, tỷ lệ 3,97:1; hai đoạn khác nhau khi in đen trắng, nên không thêm họa tiết gạch chéo.
- Việc cần frontend: không có.

**Tiêu đề bảng trên điện thoại (đã làm):** dưới 720 px, bảng thật có `caption` bị ẩn khi có bản thu gọn, nên bản thu gọn có tiêu đề riêng: `BangSoTongHop` với `gonTrenDienThoai` hiện `tieu` trong `p.bang-so-dt__tieu`; `BangTungDonVi` hiện "Bảng từng đơn vị" trong `p.bang-tong-dt__ten-bang`. Từ 720 px tiêu đề ẩn và caption hiện (không hiện hai lần). `BangSoLieuCacQuy` và bảng trong `KhoiDanhSachDonVi` giữ `caption` hiển thị trên điện thoại nên không cần tiêu đề riêng. Đo trên bản mẫu tĩnh: ở 320 px và 375 px tiêu đề hiện, caption của bảng gọn ẩn, không tràn ngang; ở 720 px và 1280 px ngược lại. Khoảng cách 16 px dưới mỗi khối gọn để hai bảng liền nhau tách nhóm rõ. Không đổi tên thuộc tính.

**Việc cần xử lý trước (đã làm):** các ô trong cùng hàng canh đỉnh (`align-items: start`, `align-content: flex-start`): nhãn và câu của hai ô thẳng hàng dù một câu dài hai, ba dòng. Đo trên bản mẫu với một câu dài: 1024 px và 1280 px nhãn và câu cùng hàng (chênh 0 px); 320 px và 375 px một cột, không tràn ngang.

## 23. Thành phần của đợt 6 (quản trị danh mục, ngưỡng, sao lưu, hướng dẫn; ARCHITECTURE.md mục 21)

Mã nguồn: `src/components/ui/quan-tri.tsx`, `src/styles/dot-6.css` (đã nạp trong `index.css`). Mẫu: `src/components/ui/_mau/Dot6Mau.tsx` (cuối trang mẫu, số giả "Xã Mẫu 01", "Sở Mẫu A", mã "CHUNG-03", "S13"). Chỉ trình bày: trạng thái và gọi API ở frontend; không đọc số liệu đơn vị; không dangerouslySetInnerHTML; không thuộc tính style.

Thành phần (tên và props để frontend nối):
- **BangDanhMuc** (tieu, cot[], dong[{id, ma, nhan, phu?, o[], anTuLuc?, khongAnDuoc?, onSua?, onAn?, onHien?}], rong?): bảng danh mục cho nhiệm vụ và biểu số liệu. Dòng đã ẩn có nhãn chữ "Đã ẩn từ dd/mm/yyyy" và nút "Hiện lại"; dòng không ẩn được (`khongAnDuoc`) ghi "Không ẩn được. <lý do>" thay cho nút Ẩn. Trên điện thoại mỗi dòng là một khối (cùng quy tắc bảng ở mục 9.3).
- **KhoiNhomDanhMuc** (ma, ten, soViec, mo?, children): khối thu gọn một nhóm (14 nhóm); tiêu đề có mã nhóm, tên và "N việc"; dấu +/− bằng CSS.
- **KhoiAnhHuong** (dong[], canhBao[]): khối "Ảnh hưởng" hiện trước khi lưu; cảnh báo quá hạn là dải "Lưu ý".
- **KhoiGoXacNhan** (maCan, value, onDoi, nhanNut, onXacNhan, dangXuLy?): ô gõ lại mã; nút khóa tới khi gõ đúng, lý do khóa đọc được.
- **ThongBaoCoNguoiSua()**: thông báo 409 "Có người vừa sửa".
- **BieuViecQuanTri** (gia: GiaTriViec, loi?, kyChon[], onDoi, laThem, thoiHanGhi?): việc; nội dung có đếm ký tự đến 1.000; tên rút gọn; thời hạn; chu kỳ; kỳ bắt đầu (chỉ việc lặp lại); cần nộp; hai ô đánh dấu.
- **BieuOSoLieuQuanTri** (gia: GiaTriOSo, loi?, kyChon[], onDoi, laThem, maGoiY?, canhBaoKy?): ô số liệu; mã và kiểu, thuộc biểu chỉ sửa được khi thêm (theo 21.4); cảnh báo kỳ đã có báo cáo đã gửi.
- **BieuNguongCanhBao** (nguong[{ma, nhan, giaiThich, khoang, macDinh, gia, loi?}], onDoi, onVeMacDinh): sáu ô; mỗi ô có câu lời thường, khoảng cho phép, mặc định; câu "Cảnh báo tính lại theo ngưỡng mới mỗi lần mở trang."
- **BieuDonViQuanTri** (ten, loai, cacLoai[], nhomRieng[13], chonNhom[], bieu, cacBieu[], loi?, onDoiTen, onDoiLoai, onDoiNhom, onDoiBieu): sửa đơn vị; mục việc riêng là hộp chọn nhiều. Đi kèm KhoiAnhHuong, KhoiGoXacNhan và ThongBaoTuChoiDonVi.
- **ThongBaoTuChoiDonVi()** và hằng **CAU_TU_CHOI_DON_VI**: "Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ."
- **TinhTrangSaoLuu** (lanGanNhat, canhBao, dangChay, onSaoLuuNgay, ban[{gio, co, ketQua, pdfThieu?}]): tình trạng, nút "Sao lưu ngay" (đổi thành "Đang sao lưu…" khi chạy), bảng các bản, câu "Phục hồi chỉ làm trên máy chủ, theo hướng dẫn sao lưu và phục hồi." Không có nút tải, xóa, phục hồi.
- **DaiCanhBaoSaoLuu** (soNgay): dải cảnh báo đầu khu Quản trị khi chưa có bản nào trong hai ngày.
- **HuongDanTrang** (mucLuc[{id, nhan}], children): mục lục đầu trang và vùng chữ. Frontend dựng children từ tập con Markdown bằng các phần tử có sẵn trong `.huong-dan`: h2, h3, h4, p, ol, ul, strong, table (không HTML, không ảnh). Mục lục ẩn khi in.
- **KhoiViecKhongConApDung** (dong[{id, ma, ten, lyDo, xem?}]): khối thu gọn chỉ đọc cuối trang Việc và cuối hồ sơ (không hiện khi rỗng). **DaiChiXemViec()**: "Việc này không còn áp dụng cho đơn vị. Chỉ xem được." cho trang một việc.

Quyết định của ui-layout (đợt 6):
- Thanh mục con của Quản trị (chín mục) xuống nhiều hàng khi không vừa; không cuộn ngang. Thanh mục chính (bảy mục của Thẩm định) đặt trên một hàng từ 1024 px; dưới 720 px thanh thu vào như đợt trước.
- Việc lặp lại: kỳ bắt đầu là bắt buộc khi thêm (chọn ở trang, không mặc định trong thành phần).
- Hộp chọn "Mục việc riêng" dùng nhãn 44 px (ô đánh dấu 24 px nằm trong nhãn đó).

Số đo (bản mẫu tĩnh, cổng tạm, Playwright):
- Tràn ngang: không ở 320, 375, 768, 1024, 1280 px.
- Chữ dưới 16 px: không.
- Nút và liên kết cao dưới 44 px: không trong thành phần mới. Ô nhập dưới 44 px còn lại là ô chọn tệp và ô đánh dấu của mẫu đợt 2 đến 4 (nhãn bấm được 44 px).
- Thanh mục chính (bảy mục): một hàng ở 1024 px (mép phải 882 px) và 1280 px (890 px); ở 375 px và 768 px thanh thu vào (đúng thiết kế điện thoại).
- Thanh mục con (chín mục): 320 px cao 289 px (bốn đến năm hàng); 375 px cao 241 px; 1024 px cao 97 px; 1280 px cao 49 px (một hàng). Không mục nào vượt mép phải.
- Nút xác nhận gõ: khóa khi gõ sai, mở khi gõ đúng (đo).

Chưa làm và điều còn ngờ:
- Đo độ tương phản và kiểu in của các trạng thái mới (nhãn "Đã ẩn", dải "Lưu ý", bảng sao lưu) chưa đo bằng máy; kiểu in của bảng danh mục chưa đo.
- Trang thật (quyền quản trị, nhiệm vụ 14 nhóm, sao lưu thật) chưa dựng; mẫu chỉ có một nhóm mở và hai nhóm thu gọn.
- Nhãn trạng thái "Cảnh báo" có ký hiệu "!" (dòng 360, đề xuất cũ về nhãn trạng thái); không thuộc INFO-95 (nhãn "Cao bất thường") nên để nguyên.
- Kiểm tra tĩnh (`quet-tinh`): một test đỏ về `.env.example` (kho mã, đợt 6 của backend), không thuộc tệp ui.

**Lượt 2 (đợt 6) — thuộc tính mới:**
- `BieuOSoLieuQuanTri`: `suaDuocMaKieuBieu?: boolean` (mở mã, kiểu, thuộc biểu khi ô chưa có số liệu); `lyDoKhoaMaKieuBieu?: string` (câu lý do khi khóa; có mặc định); `khoaDonViTinh?: string` (lý do khóa ô đơn vị tính; kiểu tiền luôn khóa ở "Triệu đồng" với lý do sẵn); lỗi cho kiểu, thuộc biểu, kỳ bắt đầu qua `loi`.
- `BieuDonViQuanTri`: `khoaNhom?: Record<string, string>` (mã nhóm việc riêng → lý do; ô vẫn hiện, bị khóa, đọc được); `khoaBieu?: string` (lý do khóa biểu số riêng); `loi?: {ten, loai, nhom, bieu}` (lỗi ngay tại ô; mục việc riêng có khối lỗi có `aria-describedby`).
- `BieuViecQuanTri`: lỗi ngay tại ô cho "Kỳ bắt đầu" (`loi.kyBatDau`), "Phải có bản PDF" (`loi.coPdf`), "Chỉ đánh dấu gửi theo đường văn bản mật" (`loi.vanBanMat`). Gợi ý ô Thời hạn ghi dạng dd/mm/yyyy.
- `HopChon`: thêm `loi?: string` (lỗi ngay tại ô đánh dấu, cùng kiểu với ô chữ; dùng chung với mọi biểu).
- `ThongBaoCoNguoiSua()`: câu mới "Có người vừa sửa mục này. Trang đã nạp lại dữ liệu mới nhất; xem lại rồi lưu lần nữa."
- `DaiCanhBaoSaoLuu({ soNgay?, chuaCoBan? })`: `chuaCoBan` hiện "Chưa có bản sao lưu nào. Vào Sao lưu để sao lưu ngay."; `TinhTrangSaoLuu`: `lanGanNhat` rỗng (null) thì hiện dải "Chưa có bản" và dòng "Chưa có bản nào"; `dai?: boolean` (đặt false khi trang đã có dải cảnh báo ở đầu khu Quản trị).
- `KhoiNhomDanhMuc`: `id?` (mặc định `nhom-<ma>`); mở khối khi địa chỉ có neo tới nhóm.
- `BangNhiemVu`: `NhomNhiemVu.ma?` (neo `nhom-<mã>`), `thuGon?: boolean` (mỗi nhóm là khối thu gọn có số việc; nhóm được neo tới thì tự mở). Lớp `[id^="nhom-"]` có `scroll-margin-top: 88px`.
- `HuongDanTrang`: mục lục là khối thu gọn (`details.huong-dan__muc-luc`); từ 768 px hiện luôn (trình duyệt hỗ trợ `::details-content`).
- `BieuNguongCanhBao`: `NguongMuc.nhom?` (nhóm có tiêu đề; các ngưỡng cùng nhóm liền nhau); `nutLuu?: ReactNode` (nút "Lưu ngưỡng" đặt cùng hàng với "Về mặc định").
- Danh sách hướng dẫn: `ul` có dấu đầu dòng, `ol` có số thứ tự (không còn bố cục lưới).
- Tiêu đề lặp: `BieuNguongCanhBao` và `TinhTrangSaoLuu` không in tiêu đề khối nữa (dùng nhãn trình đọc màn hình); `legend` của ba biểu là chữ chỉ đọc.

**Lượt 3 (đợt 6) — kỳ báo cáo và loại đơn vị:**
- `BangKyQuanTri`: mỗi nút có tên đọc được gắn tên kỳ: "Mở kỳ <tên kỳ>", "Sửa hạn nộp kỳ <tên kỳ>", "Khóa kỳ <tên kỳ>", "Mở lại kỳ <tên kỳ>". Chữ nhìn thấy giữ nguyên. Đo bằng cây trợ năng ở 375 và 1280 px: sáu nút của mẫu có sáu tên khác nhau.
- Dòng "Số liệu nền" (kỳ có tên bắt đầu bằng "Số liệu nền", hoặc có `laNen: true` ở `KyQuanTri`, tùy chọn): có nhãn chữ "Số liệu nền" màu nhấn và đường kẻ trên 3 px màu nhấn. Cấu trúc dữ liệu không đổi.
- `BieuDonViQuanTri`: thuộc tính mới `khoaLoai?: string` (lý do khóa ô Loại đơn vị). Ô bị khóa kèm lý do đọc được (`aria-describedby`), như các ô khóa khác. Không còn cần dải "Lưu ý" riêng. Đo ở bản mẫu: ô khóa có `disabled` và lý do.
- Kiểm: `npm run typecheck` (src/) không lỗi; trang mẫu ở 375 px và 1280 px không tràn ngang.

**Lượt 4 (đợt 6) — bố cục bảng (D8-03, D8-04):**
- Nguyên nhân: khung bảng không có cuộn riêng ở một số bảng; cột tên không có bề rộng tối thiểu và bị bóp theo số cột; khối nhóm nhiệm vụ là lưới cột tự giãn theo bảng.
- Sửa: `.bang-nhiem-vu__nhom` là lưới `minmax(0, 1fr)`; `.bang-tong-hop-wrap` có `overflow-x: auto` và (trên `BangTungDonVi`) `role="region"`, `aria-label="Bảng từng đơn vị"`, `tabIndex=0`; cột tên `.bang-tong-ban th[scope="row"]` min-width 160 px, sticky bên trái; ô số min-width 72 px; in: bảng 10 pt.
- Số đo trước (do Leader đo trên bản thật, kiểm toán D8-04): 768 px trang 818 px với 13 ô, cột tên 24 px; 1024 px cột tên 69 px. Sau (bản mẫu): không tràn ở mọi chiều rộng; cột tên 160 px; khung bảng cuộn: 12 ô khung 683 px cuộn tới 1.168 px ở 768 px; 24 ô cuộn tới 2.032 px ở 768 px; từ 1024 px khung 911 px hoặc 1.118 px.
- Chuỗi liền 60, 100, 130, 540 ký tự ở nhiệm vụ: không tràn trang ở 768 đến 1440 px (trước: 777 px ở 60 ký tự; 7.294 px ở 540 ký tự).
- Lượt 5: ô chữ của dòng không có số là `span.bang-tong-hop__khong-so-chu` trong `td.bang-tong-hop__khong-so` (sticky, lề 160 px); ô tiêu đề đầu và cột tên sticky, nền đặc; đường kẻ bằng bóng trong.
- Hai bài test `D8-03` và `D8-04` (`it.fails`) nay đạt điều kiện CSS; `security-qa` đổi sang `it`.
- Chưa đo trên trang thật ở đợt này (cần dựng bản sao có ô S13 từ Quý II).

**Lượt 6 (đợt 6) — tên người dùng ở thanh trên cùng (D8-03, việc nhỏ cuối):**
- Nguyên nhân: `span.nguoi__ten` là mục flex có `min-width: auto`, chuỗi liền không dấu cách đẩy `div.nguoi`, `div.menu-chinh` và `header.thanh` rộng ra.
- Sửa: `.nguoi` có `max-width: 100%`; `.nguoi__ten` co được, ngắt chuỗi liền (`overflow-wrap: anywhere`), tối đa hai dòng (`line-clamp`, cắt bằng dấu ba chấm); `KhungTrang` thêm `title={hoTen}` trên `span.nguoi__ten` để đọc được tên đầy đủ khi rê chuột; trình đọc màn hình đọc đủ tên vì cắt chỉ là hiển thị.
- Đo (bản mẫu, tên đặt bằng chuỗi liền; "trước" là mô phỏng bằng cách bỏ quy tắc mới, khớp số của kiểm toán):
  - 1024 px: 120 ký tự trước tràn 9 px, sau không tràn; 150 trước tràn 257, sau không; 190 trước tràn 587, sau không; 200 trước tràn 670, sau không.
  - 1280 px: 120 trước không, sau không; 150 trước tràn 9, sau không; 190 trước tràn 339, sau không; 200 trước tràn 422, sau không.
  - 1440 px: 150 trước không, 170 trước tràn 16, 190 trước tràn 181, 200 trước tràn 263; sau không ở mọi trường hợp.
  - 320, 768, 1920 px: không tràn ở mọi trường hợp (trước và sau).
  - Chiều cao thanh trên cùng: tên thường ở 320 px 154 px (như trước); tên dài tối đa 242 px (hai dòng).
  - Nút "Đăng xuất" 44 px ở mọi trường hợp.
- Chưa đo: trang thật; mục thanh mục dạng điện thoại (nút "Mục") và tiêu đề hồ sơ đơn vị với tên dài (không đổi CSS của các chỗ này).

**Đợt 7 — câu chờ khi máy chủ giới hạn (429):**
- Thành phần: `ThongBaoGioiHan({ cau, onThuLai?, khoaThuLai?, dangThuLai? })` (cảnh báo vàng, nhãn "Chờ một lát", `role="status"`, nút "Thử lại" 44 px có lý do khóa); `TrangLoiTai({ gioiHan? })` (tiêu đề "Chờ một lát.", khung vàng, `role="status"`; mặc định vẫn là lỗi tải, `role="alert"`).
- Đặt ở đâu: trên nút hoặc biểu đang gửi, trong khung thông báo của trang; khung trang thay thế cả nội dung khi dữ liệu trang không tải được (`TrangLoiTai gioiHan`).
- Nút "Thử lại": nút phụ 44 px, bấm lại gọi lại lệnh; khi chưa tới lúc máy chủ cho phép thì khóa (`khoaThuLai`) và ghi lý do bằng chữ.
- INFO-116 (đã sửa lượt 7): khung bảng từng đơn vị không còn là điểm dừng Tab dưới 720 px (khung nằm trong `.bang-tong-khung`, ẩn bằng CSS); trên 720 px khung cuộn bằng phím mũi tên.
- INFO-114 (đã sửa): khung bảng trong khối nhóm thu gọn có chiều rộng tự tính, không thò ra khỏi viền (0 px ở 768, 1024, 1280).
- INFO-115 (đã sửa, bản in): chuỗi liền 130 ký tự trong tên dòng không làm tràn trang in ở 1000 px; chữ ngắt được trong ô; ô số không ngắt.
- INFO-117 (phần của thành phần, đã sửa): nút "Sửa", "Ẩn", "Hiện lại" của dòng danh mục có tên đọc kèm mã ("Ẩn CHUNG-03").

**Đợt 7 lượt 2 — khung bảng, nút tạm, biểu tạm khóa:**
- Khung bảng từng đơn vị: `div.bang-tong-hop-wrap` mang `role="region"`, `aria-label="Bảng từng đơn vị"`, `tabIndex={0}`; bảng nằm trong khung, danh sách thẻ điện thoại nằm ngoài khung. Dưới 720 px khung ẩn bằng CSS (không còn điểm dừng Tab thừa). Chuỗi kiểm `security-qa` (`role="region" aria-label="Bảng từng đơn vị" tabIndex={0}`) nay có đúng trên khung.
- `ThongBaoGioiHan`: chỉ truyền lý do khóa khi nút "Thử lại" đang khóa. `TrangLoiTai gioiHan`: không truyền lý do (đã đúng).
- Biểu tạm khóa (`[inert]`): ô nhập, ô chọn, ô văn bản có nền `--chim`, viền nét đứt, con trỏ mặc định (không phải dạng nhập), chữ phụ `--chu-phu` (6,44:1 trên nền). Nhãn và hộp đánh dấu cũng mặc định con trỏ. Câu báo và nút trong vùng không bị làm mờ (nút "Thử lại" vẫn 100% độ đậm, chữ giữ nguyên). Dấu hiệu không dựa vào màu: viền nét đứt và câu báo ở đầu biểu. Bản in: ô không tô nền, viền nét liền, chữ theo màu in.
- Vị trí câu báo 429 trên biểu tải tệp: quy tắc hiện có của GIAO-DIEN (mục 20.8 "Chỗ hiện lỗi", và dòng "Chỗ hiện lỗi" của đăng nhập) đặt khung lỗi ngay trên nút liên quan, nên câu vàng nằm cạnh nút vừa bấm là đúng quy tắc; câu không nên nằm trên đầu khối tệp cách ô chọn tệp hàng trăm px.
- **Lượt 3 (đợt 7):** nút trong vùng `[inert]` (nút chính, phụ, nguy, chọn tệp, liên kết dạng nút, gập mở) mang đúng kiểu nút khóa `:disabled`: nền `--chim`, viền `--duong`, chữ `--chu-phu` (6,44:1), con trỏ `not-allowed`; chỉ áp trên màn hình (`@media screen`), bản in không đổi. Đo bản mẫu nút "Lưu nháp": 375 và 1280 px trước nền `#D08C3C`, chữ `#231710` (6,24:1), con trỏ pointer; sau nền `#3F2E23`, viền `#5C4534`, chữ `#C9B49A` (6,44:1), con trỏ not-allowed.

**Đợt 7 lượt 4 — chữ kiểu mã trong trang hướng dẫn:**
- Quy tắc: `code`, `kbd`, `samp`, `pre` dùng `var(--sans)` (phông đã nạp), chữ 16 px, không rơi về phông mono của máy. Phân biệt với chữ thường bằng nền `--khoi` và viền mảnh `--duong` (`code` nội dòng) hoặc khối có đệm và viền (`pre`); chữ `--chu` (12,53:1 trên nền). Câu dài và lệnh dài ngắt dòng (`overflow-wrap: anywhere`).
- Nơi có thẻ kiểu mã: chỉ `src/components/huong-dan/markdown.tsx` (tập con Markdown của trang hướng dẫn); không có `pre`, `kbd`, `samp` trong `src/components`, `src/pages`, `app`. Frontend không đặt phông riêng cho các thẻ này.
- Đo: `/huong-dan` của đơn vị, Phòng 2, lãnh đạo, quản trị ở 375 và 1280 px. Phông vẽ thật (CDP): trước DejaVu Sans Mono; sau Source Sans 3. Tràn ngang: không ở mọi lượt. Ảnh bảng "Câu máy báo" (mục "Khi thấy câu báo chờ"): trước và sau ở 1280 px và 375 px (tệp tạm, xem báo cáo).

