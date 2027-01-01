# Hướng dẫn tự thử bản dùng thử, đợt 6: thêm ô và việc, sửa đơn vị, ngưỡng, sao lưu và phục hồi

Tài liệu này dành cho người thử. Mục đích là tự kiểm các phần mới của đợt 6: cập nhật từ đợt 5 có tự sao lưu, thêm một ô số liệu và một việc mà không phải sửa mã, ẩn và hiện lại, sửa đơn vị, đổi ngưỡng cảnh báo, sao lưu và phục hồi, nhật ký và trang Hướng dẫn.

Hướng dẫn này dùng **ngày giả lập 15/07/2027**. Kỳ đang mở là **Quý II/2027**. Quý I/2027 đã khóa.

**Trước khi bắt đầu:** nạp lại dữ liệu mẫu như Phần A1 của hướng dẫn đợt 4. Mật khẩu tạm mới do lệnh nạp in ra; ghi lại bảng đó. Lần đăng nhập đầu phải đổi mật khẩu.

**Lưu ý:**

- Chỉ thử trên **bản thử** (cổng 3005, `http://localhost:3005`), không thử trên bản chính.
- Dữ liệu mẫu chỉ có tên giả như "Xã Mẫu 01", "Cơ quan Mẫu B". Không nhập tên đơn vị thật, số liệu thật.
- Làm theo thứ tự các bài. Bài sau dùng kết quả của bài trước.
- Các con số trong bài là số đo được trên dữ liệu mẫu mới nạp. Nếu máy bạn khác, số có thể lệch; khi lệch, ghi lại số của máy bạn.
- Chưa thử trên máy Windows thật. Các tệp `.bat` chưa chạy được ở môi trường đo; các bước dùng `.bat` ghi theo chữ của mã nguồn.

---

## Phần A. Chuẩn bị

### A1. Nạp dữ liệu mẫu

Làm như Phần A1 của hướng dẫn đợt 4. Khi nạp xong, ghi lại bảng mật khẩu tạm.

### A2. Tài khoản dùng trong hướng dẫn này

| Tài khoản | Dùng cho | Thanh mục chính |
|---|---|---|
| `quantri` | Bài 2 đến 9, 11 | Quản trị (Tài khoản, Nhập danh sách từ Excel, Kỳ báo cáo, Nhiệm vụ, Biểu số liệu, Ngưỡng cảnh báo, Sao lưu, Nhật ký, Dữ liệu mẫu), Hồ sơ đơn vị, Danh mục nhiệm vụ, Hướng dẫn. Không có Tổng quan và Số liệu |
| `canbo_mau1` (Phòng 2) | Bài 2, 3, 6, 12 | Tổng quan, Chờ xác nhận, Số liệu, Hồ sơ đơn vị, Dự án, nhà đất, Danh mục nhiệm vụ, Hướng dẫn |
| `phuong_mau01` (đơn vị, chưa nộp quý II) | Bài 2 | Việc của đơn vị, Số liệu nền, Dự án, nhà đất, Báo cáo quý, Hướng dẫn |
| `xa_mau01` (đơn vị, báo cáo quý II đã xác nhận) | Bài 2 | Như trên |
| `lanhdao_mau1` (Lãnh đạo Ban) | Bài 12 | Tổng quan, Số liệu, Hồ sơ đơn vị, Dự án, nhà đất, Danh mục nhiệm vụ, Hướng dẫn |

### A3. Số ban đầu (trước Bài 2)

| Chỉ tiêu | Số |
|---|---|
| Tổng quan, Quý II/2027: số liệu tổng hợp đang tính trên | 1 / 23 đơn vị đã xác nhận |
| Tổng quan, Quý I/2027: số liệu tổng hợp đang tính trên | 8 / 23 đơn vị đã xác nhận |
| Số liệu, Quý II/2027: tính trên | 1 / 22 đơn vị |
| Số liệu, Quý I/2027: tính trên | 8 / 22 đơn vị |
| Dòng "Chỉ tính các đơn vị phải nhập ... số chung" | 12 số chung |
| Việc chung trên Tổng quan | 10 việc chung |
| Cảnh báo "Số cao bất thường" trong Bảng từng đơn vị | 1 dòng (Xã Mẫu 07, Quý II/2027, S12 bằng 30) |

---

## Phần B. Các bài thử

### Bài 1. Cập nhật từ bản đợt 5 và thấy dòng tự sao lưu

Làm như Phần 5 của hướng dẫn cập nhật (`docs/HUONG-DAN-CAP-NHAT.md`). Bước quan trọng là Bước 4: chạy `cai-dat.bat`.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đóng chay.bat, chép cả thư mục du-lieu sang chỗ khác (Bước 2 của Phần 5) | Thư mục mới có đủ nội dung |
| 2 | Chép bản đợt 6 đè lên, giữ `du-lieu`, `.env` và `sao-luu` | Không có tệp dữ liệu nào bị ghi đè |
| 3 | Chạy `cai-dat.bat` | Cửa sổ in lần lượt: **Đã sao lưu dữ liệu trước khi cập nhật: bản lúc ... ngày ...** (giờ thật của máy); **Đã cập nhật cơ sở dữ liệu.**; **Cơ sở dữ liệu đã ở bản mới nhất.**; **Tài khoản quantri đã có, giữ nguyên.**; **Nếu quên mật khẩu, chạy: npm run dat-lai-quan-tri** |
| 4 | Mở chay.bat, đăng nhập `quantri`, mở mục **Sao lưu** | Bảng **Các bản sao lưu** có một dòng mới, kết quả **Xong** |

**Thấy gì là đúng:** đúng năm dòng trên, theo thứ tự đó, và dòng sao lưu có trong danh sách sao lưu của Bước 4 bên dưới. Nếu chạy lại `cai-dat.bat` lần thứ hai, cửa sổ in **Cơ sở dữ liệu đã đúng bản, không cần cập nhật.** rồi **Cơ sở dữ liệu đã ở bản mới nhất.**, **Tài khoản quantri đã có, giữ nguyên.** và dòng hướng dẫn đặt lại mật khẩu.

### Bài 2. Thêm ô số liệu S13 từ Quý II/2027

Đăng nhập `quantri`, mở **Biểu số liệu**, bấm **Thêm ô số liệu**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Ô **Mã ô**: gõ `S13`. Ô **Tên ô**: gõ "Số thử nghiệm đợt 6". **Đơn vị tính**: "Lần". **Căn cứ**: "Thử nghiệm". **Ai báo**: "Cơ quan chủ trì" | Máy gợi ý mã kế tiếp là S13 |
| 2 | Ô **Thuộc biểu**: để **Số chung** | Ô chọn có các biểu riêng bên dưới |
| 3 | Ô **Kỳ bắt đầu**: máy đặt sẵn kỳ quý sớm nhất chưa có báo cáo nào đã gửi (trên dữ liệu mẫu là **Quý III/2027**, vì Quý II đã có báo cáo gửi). Phải chọn **Quý II/2027** để ô hiện ngay từ quý II | Các lựa chọn là Quý II, Quý III và Quý IV/2027 |
| 4 | Bấm **Xem trước ảnh hưởng** | **22 đơn vị phải nhập ô này.** Có ghi chú về các đơn vị đã gửi báo cáo của kỳ đó |
| 5 | Bấm **Lưu** | Chữ **Đã thêm ô S13.** |

Kiểm tra:

| Chỗ xem | Làm gì | Sẽ thấy |
|---|---|---|
| Số liệu của Phòng 2 (`canbo_mau1`), Quý II/2027 | Mở **Số liệu** | Có S13, dòng **Số liệu tổng hợp đang tính trên 1 / 22 đơn vị đã xác nhận** và dòng **Chỉ tính các đơn vị phải nhập 13 số chung** |
| Số liệu của Phòng 2, Quý I/2027 | Chọn kỳ **Quý I/2027** | **Không** có S13. Dòng **Chỉ tính các đơn vị phải nhập 12 số chung**. Tổng hợp vẫn **8 / 22** |
| Báo cáo quý của `phuong_mau01` (chưa nộp quý II) | Mở **Báo cáo quý**, mở quý II/2027 | Ô **S13** có **Đơn vị tính: Lần · Căn cứ: Thử nghiệm · Ai báo: Cơ quan chủ trì**, ô trống để nhập |
| Báo cáo quý của `xa_mau01` (đã xác nhận quý II) | Mở quý II/2027 | Ô S13 có mặt, ghi "Chưa nhập" (số đo của đội kỹ thuật; chưa đối chiếu lại ở bản này) |

**Thấy gì là đúng:** S13 chỉ hiện từ quý II trở đi, các số quý I không đổi. Nếu chọn Quý III ở bước 3, S13 sẽ không hiện ở Quý II.

### Bài 3. Thêm một việc CHUNG-11

Đăng nhập `quantri`, mở **Nhiệm vụ**. Bấm vào nhóm **Việc chung** để mở danh sách. Trang có câu "Bấm vào một nhóm để xem việc, thêm việc, sửa hoặc ẩn việc của nhóm đó." Các nhóm đóng sẵn, chỉ khi nhóm đã mở mới thấy nút **Thêm việc vào nhóm CHUNG**. Mã **CHUNG-11** do máy tự cấp và hiện trên tiêu đề phần thêm việc.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Bấm nút **Thêm việc vào nhóm CHUNG** | Phần **Thêm việc** mở ra, tiêu đề ghi **Thêm việc vào nhóm CHUNG (mã CHUNG-11)** |
| 2 | **Nội dung việc**: gõ "Việc thử nghiệm đợt 6 (chỉ để thử hướng dẫn)". **Tên rút gọn**: "Việc thử nghiệm đợt 6" (bắt buộc với việc chung) | Bộ đếm ký tự cập nhật |
| 3 | **Chu kỳ**: chọn **Mỗi quý**. **Cần nộp**: "Ghi kết quả thử". **Kỳ bắt đầu**: chọn **Quý II/2027** | Mục **Kỳ bắt đầu** xuất hiện khi chọn chu kỳ lặp lại |
| 4 | Bấm **Xem trước ảnh hưởng** | **Việc này sẽ hiện ở 22 đơn vị.** |
| 5 | Bấm **Lưu** | Chữ **Đã thêm việc CHUNG-11.** |

Kiểm tra: đăng nhập `canbo_mau1`, mở **Tổng quan**.

| Kỳ | Sẽ thấy |
|---|---|
| Quý I/2027 | Mục **Việc chung** vẫn là **10 việc chung**. Không có CHUNG-11 |
| Quý II/2027 | **11 việc chung**, có mục **CHUNG-11. Việc thử nghiệm đợt 6** |

Ghi chú: mã **CHUNG-11** được máy tự cấp theo số kế tiếp của nhóm. Mã không dùng lại số của việc đã ẩn.

### Bài 4. Sửa tên đơn vị, ẩn và hiện lại việc, và thử một trường hợp bị từ chối

**4a. Sửa tên đơn vị.** Đăng nhập `quantri`, mở **Hồ sơ đơn vị**, bấm **Xã Mẫu 01**, rồi bấm **Sửa đơn vị**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Ô **Tên đơn vị**: đổi thành "Xã Mẫu 01 (thử)" | Chưa lưu |
| 2 | Bấm **Xem trước ảnh hưởng** | Số việc sẽ thêm: 0. Số việc sẽ bớt: 0 |
| 3 | Bấm **Lưu** | Chữ **Đã lưu đơn vị.** Hồ sơ đơn vị hiện tên mới |

Ghi chú: tên đăng nhập của `xa_mau01` **không đổi**. Trang sửa đơn vị có dòng ghi điều này.

**4b. Ẩn việc CHUNG-11 rồi hiện lại.** Mở **Nhiệm vụ**, bấm nhóm **Việc chung**, rồi bấm **Ẩn** trên dòng CHUNG-11.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Hộp hỏi **Ẩn việc CHUNG-11?** | Có dòng **0 đơn vị đã khai việc này. Nội dung đã khai được giữ nguyên.** |
| 2 | Bấm **Ẩn việc** | Chữ **Đã ẩn việc CHUNG-11.** |
| 3 | Mở **Tổng quan** của `canbo_mau1`, Quý II/2027 | Vẫn có **CHUNG-11** và **11 việc chung**. Việc ẩn hôm nay không xóa các quý đã kết thúc |
| 4 | Quay về **Nhiệm vụ**, nhóm **Việc chung**, bấm **Hiện lại** trên dòng CHUNG-11, rồi bấm **Hiện lại** trong hộp | Chữ **Đã hiện lại việc CHUNG-11.** |

Ghi chú: Quý II/2027 đã kết thúc ngày 30/06/2027, nên việc ẩn hôm nay vẫn áp dụng cho quý đó. Việc ẩn chỉ bỏ khỏi các quý từ quý đang diễn ra trở đi.

**4c. Thử một trường hợp bị từ chối.** Mở **Hồ sơ đơn vị**, bấm **Cơ quan Mẫu B**, bấm **Sửa đơn vị**. Bỏ đánh dấu **IV.4. Đảng ủy Công an tỉnh** (mục việc riêng duy nhất của đơn vị này), rồi bấm **Xem trước ảnh hưởng**.

| Sẽ thấy |
|---|
| Dòng lỗi: **Cơ quan có việc riêng phải chọn ít nhất một mục việc riêng.** Không lưu được |

Ghi chú: đơn vị này đã có báo cáo đã gửi hoặc đã xác nhận, nên dưới ô **Biểu số riêng** có dòng ghi không đổi được biểu số riêng. Thử đổi biểu sẽ không làm thay đổi biểu đã lưu.

### Bài 5. Ô hệ thống không ẩn được

Mở **Biểu số liệu**, tìm dòng **S03 Cá nhân bị xử lý**.

| Sẽ thấy |
|---|
| Dòng S03 không có nút **Ẩn**. Dòng ghi: "Không ẩn được. Ô này dùng trong công thức và quy tắc kiểm tra nên không ẩn được và không đổi được mã, kiểu, biểu." |

Các ô S03, S04, S05, S07 đến S11 đều như vậy. S01, S02, S06 và S12 có nút **Ẩn**. Nếu bạn thấy khác, ghi lại dòng đó.

### Bài 6. Đổi ngưỡng cảnh báo và thấy cờ thay đổi

Trên dữ liệu mẫu chỉ có **một cờ "Cao bất thường"**: quý II/2027, Xã Mẫu 07, ô S12 bằng 30. Thấy cờ này ở **Bảng từng đơn vị** của `canbo_mau1`, dòng Xã Mẫu 07, tình trạng ghi "Cao bất thường".

Đăng nhập `quantri`, mở **Ngưỡng cảnh báo**.

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Ô **Số từ bao nhiêu trở lên mới xét**: đổi từ 10 thành 50. Bấm **Lưu ngưỡng** | Chữ **Đã lưu ngưỡng cảnh báo.** |
| 2 | Mở **Bảng từng đơn vị** của `canbo_mau1` | Không còn dòng **Cao bất thường** nào. Cờ đã mất vì S12 bằng 30 nhỏ hơn 50 |
| 3 | Quay lại **Ngưỡng cảnh báo**, đặt lại ô đó về **10**, rồi bấm **Lưu ngưỡng** | Chữ **Đã lưu ngưỡng cảnh báo.** |
| 4 | Mở lại **Bảng từng đơn vị** | Cờ **Cao bất thường** trở về, một dòng |

Ghi chú: bấm **Về mặc định** mở hộp hỏi "đưa cả sáu ngưỡng về mặc định". Bấm nút xác nhận trong hộp mới đưa cả sáu ô về mặc định. Ở bài này, sửa tay từng ô để thấy rõ kết quả. Cảnh báo được tính lại mỗi lần mở trang.

### Bài 7. Hồ sơ đơn vị và các phần đã khóa

Vẫn đăng nhập `quantri`. Mở **Hồ sơ đơn vị**, bấm **Xã Mẫu 01 (thử)** (tên đã đổi ở bài 4), rồi bấm **Sửa đơn vị**.

| Sẽ thấy |
|---|
| Dưới ô **Biểu số riêng** và dưới mục quyết định việc nhập số chung có dòng ghi lý do không đổi được, vì đơn vị đã có báo cáo đã gửi hoặc đã xác nhận |
| Ô **Biểu số riêng** là **Không có** |

Trả tên về **Xã Mẫu 01** và lưu lại để chuẩn bị cho bài 9, hoặc để nguyên nếu muốn giữ tên mới.

### Bài 8. Sao lưu ngay trên trang, rồi sao lưu bằng dòng lệnh

**8a. Trên trang.** Đăng nhập `quantri`, mở **Sao lưu**, bấm **Sao lưu ngay**.

| Sẽ thấy |
|---|
| Dòng **Đang sao lưu. Có thể mất vài phút.** Khi xong: **Đã sao lưu xong. Bản mới nằm đầu bảng.** Bảng **Các bản sao lưu** có dòng mới, cột **Kết quả** là **Xong**, cột **Tệp PDF thiếu** là **Không** |

Nếu bấm lại quá nhanh, máy báo chờ rồi thử lại. Nếu lượt trước chưa xong, máy báo **Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại.**

**8b. Bằng dòng lệnh.** Trên máy chủ, bấm đúp **sao-luu.bat** (đóng chay.bat trước nếu muốn; có thể sao lưu khi hệ thống đang chạy).

| Sẽ thấy |
|---|
| Dòng **ĐÃ SAO LƯU XONG.** cùng các dòng **Thời điểm**, **Tên bản**, **Cỡ dữ liệu**, **Tệp PDF mới chép thêm**, **Nơi lưu** |

Trang **Sao lưu** nay có thêm bản vừa làm bằng dòng lệnh.

### Bài 9. Phục hồi: sửa vài thứ, phục hồi, thấy dữ liệu về như cũ

Đây là bài kiểm **phục hồi từ bản sao lưu**. Trước khi làm, ghi lại các số ở bảng so sánh (bước 2).

| Bước | Làm gì | Sẽ thấy |
|---|---|---|
| 1 | Đăng nhập `quantri`, mở **Sao lưu**, bấm **Sao lưu ngay**. Chờ đến khi có chữ **Đã sao lưu xong** | Bản mới đứng đầu bảng. Đây là bản để phục hồi về |
| 2 | Sửa vài thứ: đổi tên đơn vị thử (bài 4a) về **Xã Mẫu 01**, và ẩn việc CHUNG-11 (bài 4b) | Hai thay đổi được lưu |
| 3 | Đóng **chay.bat** và đợi cửa sổ đóng hẳn | Hệ thống dừng |
| 4 | Bấm đúp **phuc-hoi.bat**. Máy liệt kê các bản, mỗi bản kèm lý do: **Trước khi cập nhật phần mềm** (bản của bài 1), **Quản trị bấm sao lưu** (bản bạn bấm ở bài 8a và ở bước 1 của bài này), **Chạy lệnh trên máy chủ** (bản ở bài 8b). Bản chụp tự động chỉ xuất hiện sau 1 giờ sáng hôm sau. Gõ số của bản **Quản trị bấm sao lưu** mới nhất | Bảng hai cột **BẢN SẮP PHỤC HỒI** và **DỮ LIỆU HIỆN CÓ**. Với dữ liệu mẫu, các dòng là: **Đơn vị 23 / 23**, **Tài khoản 26 / 26**, **Báo cáo quý 17 / 17**, **Tệp PDF 30 / 30** |
| 5 | Gõ **PHUC HOI** rồi bấm Enter | Chờ đến khi có **ĐÃ PHỤC HỒI bản chụp lúc ...**, dòng **Tệp PDF còn thiếu: 0**, và **Mọi người phải đăng nhập lại.** |
| 6 | Mở chay.bat, đăng nhập `quantri`, mở **Hồ sơ đơn vị**, bấm **Xã Mẫu 01 (thử)**, rồi mở **Nhiệm vụ** nhóm **Việc chung** | Tên đơn vị về **Xã Mẫu 01 (thử)**. CHUNG-11 hiện lại, không bị ẩn |
| 7 | Mở **Dữ liệu mẫu** | Số đơn vị mẫu và tài khoản mẫu như trước khi phục hồi |

Ghi chú: bản đã chọn là bản được chụp ở bước 1, nên dữ liệu về đúng thời điểm đó. Các thay đổi làm sau bước 1 sẽ mất. Khi phục hồi, dữ liệu cũ không bị xóa: tệp cơ sở dữ liệu hiện có được đổi tên thành dạng `...truoc-phuc-hoi-...` trong thư mục dữ liệu. Muốn xem lại, đọc hướng dẫn sao lưu và phục hồi.

Ghi chú về bản dòng lệnh: nếu chọn bản vừa được chụp bằng dòng lệnh ở bài 8b (bản mới nhất), dữ liệu về đúng trạng thái lúc đó, kể cả các thay đổi làm trước đó.

### Bài 10. Trang Hướng dẫn của bốn quyền

Đăng nhập lần lượt `canbo_mau1`, `lanhdao_mau1`, `xa_mau01` và `quantri`. Bấm **Hướng dẫn** trên thanh mục.

| Tài khoản | Sẽ thấy |
|---|---|
| `canbo_mau1` | Hướng dẫn cho Thẩm định (Phòng 2) |
| `lanhdao_mau1` | Hướng dẫn cho Lãnh đạo |
| `xa_mau01` | Hướng dẫn cho đơn vị |
| `quantri` | Hướng dẫn cho Quản trị, và thêm phần Sao lưu và phục hồi |

Mỗi quyền thấy đúng bản hướng dẫn của quyền mình. Ghi lại nếu thấy nội dung của quyền khác.

### Bài 11. Nhật ký các việc vừa làm

Đăng nhập `quantri`, mở **Nhật ký**. Bộ lọc theo ngày, theo hành động, theo tên đăng nhập.

| Sẽ thấy |
|---|
| Các dòng cho các việc đã làm trong bài 2 đến 9, ví dụ **Thêm ô số liệu**, **Thêm nhiệm vụ**, **Ẩn nhiệm vụ**, **Hiện lại nhiệm vụ**, **Sửa đơn vị**, **Sửa ngưỡng cảnh báo**, **Sao lưu dữ liệu**, **Phục hồi dữ liệu từ bản sao lưu** |
| Dòng sửa danh mục có nút **Xem thay đổi**. Bấm để xem phần **Trước** và phần **Sau** |
| Không có nút xóa dòng nào |

Ghi chú: dòng ngưỡng có "Xem thay đổi (2 mục)" khi bạn sửa hai ô cùng lúc.

### Bài 12. Các kết quả đợt 5 không đổi

Sau khi làm các bài trên, kiểm lại các số đã biết của đợt 5. Đăng nhập `canbo_mau1`.

| Chỗ xem | Sẽ thấy |
|---|---|
| **Tổng quan**, Quý I/2027 | Số liệu tổng hợp đang tính trên **8 / 23** đơn vị đã xác nhận, và **10 việc chung** |
| **Số liệu**, Quý I/2027 | Tính trên **8 / 22**, dòng **Chỉ tính các đơn vị phải nhập 12 số chung** |
| **Tổng quan**, Quý II/2027 | Vẫn **1 / 23** đã xác nhận. Có thêm việc CHUNG-11 từ bài 3 (**11 việc chung**) |
| **Số liệu**, Quý II/2027 | Có ô **S13** (từ bài 2) và dòng **Chỉ tính các đơn vị phải nhập 13 số chung** |

Đăng nhập `lanhdao_mau1` và mở **Tổng quan**. Lãnh đạo không thấy mục **Chờ xác nhận**.

Ghi chú: nếu quý I/2027 thay đổi số, đó là lỗi cần báo.

---

## Phần C. Những điều chưa có hoặc chưa thử

- Các tệp `.bat` (`sao-luu.bat`, `phuc-hoi.bat`, `cai-dat.bat`) chưa chạy trên máy Windows thật. Các lệnh bên trong đã chạy được.
- Sao lưu tự động lúc 1 giờ sáng chưa thử đợi tới giờ.
- Các câu báo khi phục hồi có "PHỤC HỒI KHÔNG THÀNH CÔNG" hoặc "ĐÃ THAY DỮ LIỆU ... NHƯNG CHƯA CẬP NHẬT ĐƯỢC" chưa gặp.
- Xóa dữ liệu mẫu (mục **Dữ liệu mẫu**) chưa thử trên bản này. Thử xóa sẽ mất dữ liệu mẫu, nên chỉ làm trên bản đã sao lưu.
- Ô tiền (Kiểu đếm "Tiền") chưa thử.
- Nhập một tệp Excel thật có dòng lỗi chưa thử.
- Hộp "Về mặc định" chưa xác nhận trên bản đo, chỉ mở hộp hỏi.

## Phần D. Những điểm đã tự chọn, cần anh chị xem (các giả định đợt 6)

Đây là các điểm người làm phần mềm đã tự chọn khi chưa hỏi được ý anh chị. Riêng phần cuối của điểm 8 (đơn vị đã có báo cáo đã gửi hoặc đã xác nhận thì không đổi được việc có nhập số chung hay không và không đổi được biểu số riêng), anh chị đã đồng ý. Các điểm còn lại chờ anh chị xem; chưa đúng ý thì báo để sửa.

1. Không thêm, xóa hay đổi tên 14 nhóm việc. Chỉ thêm, sửa và ẩn việc trong từng nhóm.
2. Ẩn một ô số liệu hay một việc lặp lại: các quý đã kết thúc vẫn giữ nguyên. Từ quý đang diễn ra trở đi thì không còn.
3. Tám ô dùng trong công thức và quy tắc kiểm tra không ẩn được.
4. Việc mới có ngay ở mọi đơn vị thuộc nhóm. Việc lặp lại mới chỉ tính từ kỳ được thêm.
5. Sao lưu tự động mỗi ngày lúc 1 giờ sáng, giữ 30 bản gần nhất. Phục hồi chỉ làm trên máy chủ, không làm qua trang web.
6. Hướng dẫn trong hệ thống không có ảnh.
7. Quản trị sửa được tên, loại và nhóm việc riêng của đơn vị. Không xóa đơn vị.
8. Đổi loại đơn vị thì số của đơn vị ở mọi kỳ chuyển sang loại mới. Tổng toàn tỉnh không đổi. Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận không đổi được việc có nhập số chung hay không, và không đổi được biểu số riêng.
9. Thêm một ô số chung thì các chữ "12 số chung" tự thành "13 số chung" ở những kỳ ô mới áp dụng.
10. Phục hồi không xóa gì. Tệp dữ liệu cũ được đổi tên và để lại bên cạnh. Người quản trị tự xóa khi đã chắc.

### Câu hỏi cần trả lời

Trả lời các câu này trước khi đưa bản đợt 6 vào dùng thật:

1. Việc ẩn hôm nay có cần áp dụng ngay cho quý đang diễn ra không, hay chỉ từ quý sau? Hiện tại, quý đã kết thúc vẫn giữ việc đó.
2. Ô mới có mặc định kỳ bắt đầu là kỳ quý sớm nhất chưa có báo cáo nào đã gửi có đúng ý không? Nếu đơn vị đang nhập quý II thì ô mới không hiện ngay, trừ khi người thêm chọn Quý II.
3. Sáu ngưỡng cảnh báo có mặc định như bảng trên trang đã ghi (10, 50, 5, 10, 5, 10) có đúng không?
4. Khi sửa một việc đã có đơn vị khai, có cần gõ lại mã xác nhận mỗi lần, hay chỉ khi thay đổi lớn?
5. Lượng sao lưu giữ 30 bản có đủ không, hay cần nhiều hơn?
6. Ai được phép mở lại một kỳ đã khóa? Hiện tại đơn vị báo Phòng 2, Phòng 2 báo Quản trị, và chỉ Quản trị mở lại được.

## Phần E. Kết quả thử

Đánh dấu **Đạt** hoặc **Chưa đạt**. Nếu chưa đạt, ghi bước nào và thấy gì.

| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú |
|---|---|---|---|---|
| 1 | Cập nhật từ đợt 5, dòng tự sao lưu | ☐ | ☐ | |
| 2 | Thêm ô S13 từ Quý II | ☐ | ☐ | |
| 3 | Thêm việc CHUNG-11 | ☐ | ☐ | |
| 4 | Sửa tên, ẩn, hiện lại, từ chối | ☐ | ☐ | |
| 5 | Ô hệ thống không ẩn được | ☐ | ☐ | |
| 6 | Ngưỡng cảnh báo và cờ | ☐ | ☐ | |
| 7 | Hồ sơ đơn vị và các phần đã khóa | ☐ | ☐ | |
| 8 | Sao lưu ngay và sao lưu bằng dòng lệnh | ☐ | ☐ | |
| 9 | Phục hồi | ☐ | ☐ | |
| 10 | Trang Hướng dẫn của bốn quyền | ☐ | ☐ | |
| 11 | Nhật ký | ☐ | ☐ | |
| 12 | Các kết quả đợt 5 không đổi | ☐ | ☐ | |

Thông tin người thử:

- Họ tên: ...............................................
- Ngày thử: ...... / ...... / ............
- Trình duyệt và máy đã dùng: ...............................................
- Kết luận chung: ☐ Đạt cả mười hai bài   ☐ Chưa đạt (ghi ở trên)
