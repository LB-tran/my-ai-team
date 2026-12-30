# Dữ liệu mẫu (mocks)

Thư mục này chứa dữ liệu mẫu cho **bản dùng thử** của hệ thống theo dõi NQ 04 và CTr 27.

- Toàn bộ tên đơn vị và tên đăng nhập ở đây là **tên mẫu** (ví dụ "Xã Mẫu 01", `xa_mau01`), **không phải** đơn vị thật. Số liệu, số văn bản và trích yếu đều là giả; trích yếu có chữ "(mẫu)".
- Không có mật khẩu trong các tệp này. Mật khẩu tạm của các tài khoản thử được in ra màn hình một lần khi nạp.

Tổng cộng: **23 đơn vị mẫu, 56 việc có thời hạn, 11 số liệu nền, 17 báo cáo quý, 24 mục dự án và nhà đất** (đợt 4) (hai kỳ: quý I đã khóa, quý II đang mở; xem mục "Báo cáo quý" bên dưới). Khi nạp, máy in mật khẩu tạm của sáu tài khoản đơn vị và hai tài khoản của Ban (tám tài khoản).

Các tệp:

- `don-vi-mau.json`: 23 đơn vị mẫu (12 xã, phường; 5 sở; 6 cơ quan có việc riêng). Sáu tài khoản đơn vị in mật khẩu tạm khi nạp: `xa_mau01`, `phuong_mau01`, `so_maua`, `coquan_maua`, `coquan_maud`, `coquan_maue`.
- `tai-khoan-ban-mau.json`: 2 tài khoản mẫu của Ban Nội chính: `canbo_mau1` (Thẩm định) và `lanhdao_mau1` (Lãnh đạo).
- `viec-mau.json`: 56 bản ghi việc có thời hạn (đợt 3 thêm 21 bản ghi cho bảy đơn vị có số liệu nền, xem mục "Đợt 3, sửa lần 2" bên dưới). Các việc có thời hạn của một số đơn vị mẫu, ở đủ các tình trạng: hoàn thành đúng hạn, hoàn thành chậm, không phát sinh, chờ xác nhận (có minh chứng, thiếu minh chứng, đề nghị không phát sinh), thiếu bản kế hoạch, quá hạn, còn hạn, bị trả lại. Có minh chứng văn bản kèm tệp, văn bản không tệp, chỉ tệp, và dấu "Gửi theo đường văn bản mật".
- `so-lieu-nen-mau.json`: số liệu nền của 11 đơn vị mẫu, ở các trạng thái nháp, đã gửi, trả lại, đã xác nhận. Bảy đơn vị được thêm ở đợt 3 để gửi được báo cáo quý (ở trạng thái đã xác nhận): Xã Mẫu 02, Xã Mẫu 03, Xã Mẫu 07, Phường Mẫu 02, Sở Mẫu A, Sở Mẫu C, Cơ quan Mẫu B. Đơn vị đã có trước: Xã Mẫu 01 (đã xác nhận), Xã Mẫu 04 (nháp), Xã Mẫu 05 (đã gửi), Xã Mẫu 06 (bị trả lại). Các đơn vị còn lại chưa có số liệu nền. Số tiền ở tệp này là **triệu đồng**, có thể có phần thập phân, như trước.
- `tep-minh-hoa.pdf`: tệp PDF một trang, dùng làm minh chứng mẫu cho mọi minh chứng có tệp. Nội dung: "TEP MINH HOA - KHONG PHAI VAN BAN THAT".
- `tep-minh-hoa-2.pdf` (đợt 3): tệp PDF một trang khác nội dung, dùng làm tệp báo cáo quý II. Nội dung: "TEP MINH HOA 2 - KHONG PHAI VAN BAN THAT".
- `bao-cao-mau.json` (đợt 3): kỳ báo cáo quý và báo cáo quý của các đơn vị mẫu. Mô tả ở mục "Báo cáo quý" bên dưới.
- `tai-san-mau.json` (đợt 4): mục nhà, đất dôi dư và dự án, công trình tồn đọng, và các dòng "Đơn vị không có". Mô tả ở mục "Dự án, nhà đất (đợt 4)" bên dưới.
- Tệp Excel để thử nhập hàng loạt (đợt 4): chưa có trong thư mục này. Quy tắc kho chỉ cho phép tệp PDF nhị phân, nên hai tệp `.xlsx` mô tả ở cuối tệp này do `backend` sinh khi cần thử nhập.

## Báo cáo quý (đợt 3)

Dựng theo đồng hồ giả lập **15/07/2027** (`ngayGiaLap` trong tệp). Ở ngày này, quý I/2027 đã khóa và quý II/2027 đang mở, đã qua hạn 10/07/2027.

**Kỳ** (mảng `ky`): bốn kỳ năm 2027.

| Kỳ | Trạng thái | Hạn nộp |
|---|---|---|
| Quý I/2027 | `DA_KHOA` | 10/04/2027 |
| Quý II/2027 | `DANG_MO` | 10/07/2027 (đã qua hạn) |
| Quý III/2027 | `CHUA_MO` | 10/10/2027 |
| Quý IV/2027 | `CHUA_MO` | 10/01/2028 |

**Báo cáo** (mảng `baoCao`, 17 bản ghi). Mỗi bản ghi có:

| Trường | Ý nghĩa |
|---|---|
| `donVi` | tên đơn vị mẫu (không phải đơn vị thật) |
| `nam`, `quy` | kỳ: năm 2027, quý 1 hoặc 2 |
| `trangThai` | `NHAP`, `DA_GUI`, `TRA_LAI`, `DA_XAC_NHAN` (trạng thái của báo cáo) |
| `soLieu` | các ô số, khóa là mã ô: `S01` đến `S12`, và `CA1`, `CA2` với Cơ quan Mẫu B. Giá trị `null` nghĩa là "chưa có số liệu", khi đó phải có lý do ở `lyDoTrong`. Ô không có khóa nào là ô trống. |
| `lyDoTrong` | lý do của ô "chưa có số liệu", khóa là mã ô |
| `ketQuaViec` | kết quả của việc thường xuyên: khóa là mã việc (ví dụ `CHUNG-03`), giá trị là nội dung. Việc không có khóa là "Chưa báo cáo". |
| `soBaoCao`, `ngayKy` | số báo cáo (có ký hiệu, ví dụ `12-BC/XM01`) và ngày ký `yyyy-mm-dd` |
| `guiLuc` | giờ gửi, dạng ISO có múi giờ Việt Nam (ví dụ `2027-04-06T10:00:00+07:00`) |
| `tep` | tên tệp báo cáo đã ký số: `tep-minh-hoa.pdf` (quý I) hoặc `tep-minh-hoa-2.pdf` (quý II) |
| `khoKhan`, `deXuat` | hai ô viết tự do (mẫu, câu chung chung) |
| `nguoiLap` | `hoTen` (luôn là "Người lập (mẫu)") và `sdt` (mười chữ số bắt đầu bằng `000`, ví dụ `0001234501`; mỗi đơn vị một số khác, không phải số điện thoại thật) |
| `xacNhanLuc`, `xacNhanBoi` | khi đã xác nhận: giờ và tài khoản thẩm định (`canbo_mau1`) |
| `traLaiLuc`, `traLaiBoi`, `yKienTraLai` | khi bị trả lại: giờ, tài khoản, ý kiến |

**Tiền.** Trong `bao-cao-mau.json`, ô tiền (`S07`, `S08`, và `TIEN` nói chung) ghi bằng **nghìn đồng, số nguyên**, đúng như cách lưu trong cơ sở dữ liệu và API (ví dụ 4 triệu đồng là `4000`). Số liệu nền trong `so-lieu-nen-mau.json` vẫn là **triệu đồng**, có thể có phần thập phân; khi nạp phải nhân 1.000 (ví dụ `125.5` là `125500`). Ô đếm (`DEM`) ghi là số nguyên.

**Ngày và giờ.** Ngày dạng `yyyy-mm-dd`. Giờ gửi dạng ISO kèm `+07:00`. Ngày hiển thị cho người dùng là `dd/mm/yyyy`.

**Tệp báo cáo.** Mỗi đơn vị có quý I dùng `tep-minh-hoa.pdf` và quý II dùng `tep-minh-hoa-2.pdf`. Làm vậy để không vi phạm điều chặn 7 (hai kỳ của cùng đơn vị không được dùng tệp giống hệt). Các đơn vị khác nhau được dùng chung một tệp.

**Số báo cáo.** Mỗi đơn vị có số riêng cho từng kỳ, ví dụ `12-BC/XM01` (quý I) và `27-BC/XM01` (quý II) của Xã Mẫu 01, nên không trùng số phần đầu trong cùng năm (điều chặn 7).

**Số tồn chuyển quý** (đã kiểm, để người viết test đối chiếu; con số tính bằng nghìn đồng và đơn):

| Đơn vị | Quý I: thu hồi đầu → cuối | Quý I: đơn đầu → cuối | Quý II: thu hồi đầu → cuối | Quý II: đơn đầu → cuối |
|---|---|---|---|---|
| Xã Mẫu 01 | 125.500 → 125.500 | 3 → 4 | 125.500 → 124.500 | 4 → 5 |
| Xã Mẫu 02 | 40.000 → 40.000 | 1 → 1 | 40.000 → 42.000 | 1 → 3 |
| Xã Mẫu 03 | 0 → 0 | 0 → 0 | 0 → 0 | 0 → 0 |
| Xã Mẫu 07 | 15.000 → 17.000 | 4 → 6 | 17.000 → 20.000 | 6 → 8 |
| Phường Mẫu 02 | 5.000 → 5.000 | 1 → 2 | 5.000 → 5.000 | 2 → 3 |
| Sở Mẫu A | 300.000 → 310.000 | 12 → 13 | 310.000 → 307.000 | 13 → 14 |
| Sở Mẫu C | 1.000 → 1.000 | 0 → 0 | 1.000 → 1.000 | 0 → 1 |
| Cơ quan Mẫu B | 60.000 → 63.000 | 2 → 3 | 63.000 → 60.000 | 3 → 4 |

**Trạng thái và dấu hiệu của từng đơn vị mẫu:**

| Đơn vị | Loại | Số liệu nền | Quý I/2027 (đã khóa) | Quý II/2027 (đang mở) | Dấu hiệu |
|---|---|---|---|---|---|
| Xã Mẫu 01 | Xã, phường | Đã xác nhận (có sẵn) | Đã xác nhận; có số 0 thật (S05, S06); ô S12 "chưa có số liệu" kèm lý do | Đã xác nhận | không |
| Xã Mẫu 02 | Xã, phường | Đã xác nhận (mới) | Đã xác nhận | Đã gửi | không |
| Xã Mẫu 03 | Xã, phường | Đã xác nhận (mới, 0 và 0) | Đã xác nhận; nhiều số 0 thật | Đã gửi, gửi 12/07/2027 (sau hạn) | nộp sau hạn |
| Xã Mẫu 04 | Xã, phường | Nháp (có sẵn) | chưa có báo cáo | Nháp (chỉ có S01, S02) | không gửi được (số liệu nền chưa xác nhận) |
| Xã Mẫu 07 | Xã, phường | Đã xác nhận (mới) | Đã xác nhận | Đã gửi; S12 = 30 | W1 (số cao bất thường ở S12) |
| Phường Mẫu 02 | Xã, phường | Đã xác nhận (mới) | Đã xác nhận | Đã gửi; ký 25/06/2027 | W4 (ký trước ngày cuối quý) |
| Sở Mẫu A | Sở, ngành | Đã xác nhận (mới) | Đã xác nhận | Đã gửi; S01 từ 2 lên 12 | W2 (tăng 6 lần so với quý I) |
| Sở Mẫu C | Sở, ngành | Đã xác nhận (mới) | Đã xác nhận | Bị trả lại, có ý kiến | trả lại |
| Cơ quan Mẫu B | Cơ quan có việc riêng | Đã xác nhận (mới) | Đã xác nhận; CA2 "chưa có số liệu" kèm lý do | Đã gửi; CA1 = 2, CA2 = 4 | thử ô CA1, CA2 |
| Phường Mẫu 01 | Xã, phường | Chưa có (không sửa) | chưa có báo cáo | chưa có báo cáo | chưa có gì |
| Cơ quan Mẫu D | Cơ quan có việc riêng | không nhập số | chưa có báo cáo số | chưa có báo cáo số | không nhập số (chỉ kết quả việc, tệp) |

Ghi chú:

- Phường Mẫu 01 được giữ nguyên chưa có số liệu nền, để hướng dẫn tự thử (Bài 6, Bài 9) vẫn đúng.
- Các đơn vị không có trong bảng (Xã Mẫu 05, 06, 08, 09; Phường Mẫu 03; Sở Mẫu B, D, E; Cơ quan Mẫu A, C, E, F) không có báo cáo quý, để không đổi kết quả của hướng dẫn đợt 2.
- Không có mẫu cho dấu hiệu W3 (việc hoàn thành thiếu minh chứng): dấu hiệu này nằm ở việc, không ở báo cáo quý, và đã có ở đợt 2.
- Không có mẫu cho các ô KS1 đến KS3 và TA1 đến TA3: không có đơn vị Viện Kiểm sát hay Tòa án trong dữ liệu mẫu; kiểm thử tự động bảo đảm.
- Các báo cáo đã gửi (kể cả đã trả lại) đều đã đúng 8 điều chặn: đã kiểm bằng một bộ kiểm riêng, với các lỗi cố ý gài vào để chắc bộ kiểm bắt được lỗi.
- Ngưỡng cảnh báo là mặc định (10 lần mức giữa, 50% tổng, tối thiểu 5 đơn vị, tối thiểu 10; tăng giảm 5 lần, tối thiểu 10). Cảnh báo W1 chỉ đếm đơn vị có số ở ô đó: đơn vị để trống không được tính (vì vậy Xã Mẫu 03 có số 0 ở S12 quý II).

## Đợt 3, sửa lần 2: việc của bảy đơn vị có số liệu nền

Lệnh `npm run du-lieu-mau` từng dừng với lỗi "Chưa gửi được số liệu nền. Còn 2 việc năm 2026 chưa khai tình trạng". Nguyên nhân: đơn vị gửi số liệu nền phải đã khai **mọi việc có hạn trong năm 2026** (điều kiện (a) của 17.3.6). Việc "Chưa làm" hoặc "Đang làm" đã qua hạn phải có lý do chậm và ngày dự kiến (điều kiện (b)).

Đã thêm 21 bản ghi vào `viec-mau.json` cho bảy đơn vị. Mỗi đơn vị giờ khai đủ bốn việc có hạn 2026 (CHUNG-01, CHUNG-02, CHUNG-03, CHUNG-05), và Cơ quan Mẫu B thêm CA-01. Việc đã có trước giữ nguyên.

Trạng thái sau khi sửa:

| Đơn vị | CHUNG-01 | CHUNG-02 | CHUNG-03 | CHUNG-05 | Việc riêng |
|---|---|---|---|---|---|
| Xã Mẫu 02 | Đang làm, thiếu bản kế hoạch (có sẵn) | Chưa làm (có sẵn) | Hoàn thành (09/2026, đúng hạn) | Chưa làm, có lý do chậm | - |
| Xã Mẫu 03 | Hoàn thành (06/2026) | Không phát sinh (có sẵn) | Chưa làm, có lý do chậm | Chờ xác nhận, đề nghị hoàn thành | - |
| Xã Mẫu 07 | Hoàn thành (06/2026) | Bị trả lại (có sẵn) | Đang làm, có lý do chậm | Không phát sinh | - |
| Phường Mẫu 02 | Hoàn thành (06/2026) | Chờ xác nhận, đề nghị hoàn thành (có sẵn) | Hoàn thành **chậm** (11/2026, có lý do) | Chưa làm, có lý do chậm | - |
| Sở Mẫu A | Hoàn thành (06/2026) | Đang làm, có lý do chậm | Chờ xác nhận, đề nghị không phát sinh (có sẵn) | Hoàn thành (12/2026) | - |
| Sở Mẫu C | Chưa làm, có lý do chậm | Đang làm, có lý do chậm (có sẵn) | Chờ xác nhận, đề nghị hoàn thành (09/2026) | Không phát sinh | - |
| Cơ quan Mẫu B | Hoàn thành (06/2026) | Chưa làm, có lý do chậm | Đang làm, có lý do chậm | Hoàn thành (12/2026) | CA-01 hoàn thành (12/2026, có sẵn) |

Ghi chú chung:

- "Có lý do chậm" nghĩa là việc đang chưa làm hoặc đang làm và có lý do chậm, ngày dự kiến ghi sẵn. Chúng chỉ được dùng khi việc đã qua hạn lúc nạp. Nạp trong năm 2026 thì việc chưa tới hạn, lý do không được dùng.
- Các lý do chậm và ngày dự kiến được ghi bằng số ngày tương đối (`ngayDuKienSauNgay`), không ghi ngày cứng.
- Việc "Hoàn thành" của đơn vị đều có minh chứng: văn bản kèm tệp PDF (cho CHUNG-01, vì bắt buộc có bản kế hoạch) hoặc văn bản không tệp.
- Đồng hồ giả lập (`NGAY_GIA_LAP`) đã có trong mã. Lần nạp đo được trong lượt kiểm toán đợt 3 chạy với `NGAY_GIA_LAP=2027-07-15`. Các nhánh "đã qua hạn lúc nạp" được kiểm tĩnh (mọi việc chưa làm hoặc đang làm đều có lý do và ngày dự kiến).

**Kết quả lệnh nạp** (CSDL tạm, nạp với `NGAY_GIA_LAP=2027-07-15`, lượt kiểm toán đợt 3): "Đã nạp 56 việc mẫu, 11 số liệu nền mẫu." và "Đã nạp 17 báo cáo quý mẫu." Không có lỗi.

**Đơn vị mẫu đổi so với bản đợt 2:**

- Xã Mẫu 02: CHUNG-03 và CHUNG-05 được khai. CHUNG-05 trước đây là "Chưa có số liệu", nay là "Chưa làm, có lý do chậm". Bài 13 dùng việc này nên lời dẫn phải đổi. Phần A của hướng dẫn đợt 2 cũng phải đổi.
- Xã Mẫu 03, Xã Mẫu 07: có thêm CHUNG-01, CHUNG-03, CHUNG-05. Phần A và Phần C ghi "Mọi việc" phải đổi.
- Phường Mẫu 02 (không có trong hướng dẫn đợt 2): có thêm việc và số liệu nền.
- Sở Mẫu A (`so_maua`): có thêm CHUNG-01, CHUNG-02, CHUNG-05. Hàng "CHUNG-03 Chờ xác nhận" trong Phần A phải thêm các việc mới.
- Sở Mẫu C, Cơ quan Mẫu B: có thêm việc và số liệu nền (không có trong hướng dẫn đợt 2).
- Phường Mẫu 01 (`phuong_mau01`), Xã Mẫu 01, Xã Mẫu 04, Xã Mẫu 05, Xã Mẫu 06, Cơ quan Mẫu D, E, F: **không đổi**. Bài 6 và Bài 9 dùng Phường Mẫu 01 nên vẫn đúng.

## Nạp dữ liệu mẫu

**Ngày nạp.** Dữ liệu được thiết kế để nạp vào bất kỳ ngày nào từ 29/12/2026 trở đi (hướng dẫn tự thử đợt 3 dùng ngày 15/07/2027; xem [Hướng dẫn tự thử đợt 3](../docs/HUONG-DAN-DUNG-THU-DOT-3.md)), kể cả tháng 01/2027 hoặc muộn hơn. Riêng báo cáo quý được dựng theo ngày giả lập 15/07/2027. Để thấy đúng trạng thái như mô tả, đặt `NGAY_GIA_LAP=2027-07-15` trong tệp `.env` của bản thử (xem `.env.example`). Tính đến đợt 3 giai đoạn A, biến này chưa được nối vào đồng hồ trong mã, nên lệnh nạp vẫn chạy theo ngày thật. Các việc hạn trong năm 2026 đang làm đều có sẵn lý do chậm và ngày dự kiến, và lệnh nạp chỉ dùng hai trường đó khi việc đã qua hạn vào hôm nạp. Vì từ 01/01/2027 mọi việc hạn 31/12/2026 đã quá hạn, việc **còn hạn bền** duy nhất là MTTQ-02 của Cơ quan Mẫu F (hạn 31/12/2027).

Cách nạp (chạy trong thư mục `nq04/`, trên máy chủ):

```
npm run du-lieu-mau
```

Nếu trong hệ thống đã có đơn vị thật, lệnh sẽ từ chối. Chỉ thêm tham số `--van-nap` khi thật sự muốn nạp dữ liệu mẫu cùng lúc:

```
npm run du-lieu-mau -- --van-nap
```

Xóa dữ liệu mẫu: quản trị vào mục "Dữ liệu mẫu" trên giao diện và gõ lại đúng cụm từ xác nhận.

## Dự án, nhà đất (đợt 4)

**`tai-san-mau.json`**: 24 mục của các đơn vị mẫu (mục `muc`) và các dòng "Đơn vị không có" (mục `khongCo`). Dựng theo đồng hồ giả lập `ngayGiaLap` 15/07/2027. Tên mục đều là tên mẫu ("Trụ sở cũ Mẫu 02", "Dự án Mẫu 03"); hiện trạng là văn bản chung có chữ "(mẫu)". Không có tên công trình, địa danh hay người thật.

| Nội dung | Số lượng hoặc tên mục |
|---|---|
| Tình trạng (mục chưa bỏ) | 9 chưa có phương án; 10 đã có phương án; 4 đã xử lý xong |
| Quá hạn xử lý ở 15/07/2027 | 2: "Dự án Mẫu 06 (bãi tập kết tạm)", "Trụ sở cũ Mẫu 02" (Sở Mẫu A) |
| Mục đã bỏ | 1: "Dự án Mẫu 11 (khai nhầm)" (Sở Mẫu A), lý do ghi sẵn |
| Dự án trên hai xã mẫu (chỉ tính một lần) | "Dự án Mẫu 03" của Sở Mẫu A, nằm trên Xã Mẫu 01 và Xã Mẫu 02 |
| Cặp có thể trùng, khác đơn vị | "Trụ sở cũ Mẫu 02" (Sở Mẫu A) và bản viết hoa, không dấu của cùng tên ở Xã Mẫu 01, cùng địa bàn Xã Mẫu 01, cùng nhà, đất |
| Cặp có thể trùng, cùng đơn vị | hai mục "Dự án Mẫu 05 (chỉnh trang đường)" của Xã Mẫu 02 |
| Đã xử lý xong, có minh chứng | "Dự án Mẫu 02 (sửa đường nội bộ)" (tệp PDF mẫu), "Đất hoang Mẫu 07" (văn bản), "Dự án Mẫu 19 (đường giao thông cũ)" (tệp PDF mẫu), "Dự án Mẫu 13 (cải tạo phòng làm việc)" của Cơ quan Mẫu B (văn bản) |
| Phương án "Phương án khác" có ghi rõ | "Nhà văn hóa cũ Mẫu 03" (Xã Mẫu 03) |

**Đơn vị không có** (`khongCo`): Xã Mẫu 02 và Xã Mẫu 06 (nhà, đất); Xã Mẫu 03 (dự án); Cơ quan Mẫu B, Sở Mẫu C, Sở Mẫu D (nhà, đất); Cơ quan Mẫu F (cả hai loại).

**Chưa khai** (không có mục, không có dòng "không có"; hệ thống coi là chưa có số liệu, khác với 0):
- Nhà, đất: Xã Mẫu 04, Xã Mẫu 09, Phường Mẫu 01, Sở Mẫu B, Sở Mẫu E, Cơ quan Mẫu A, Cơ quan Mẫu C, Cơ quan Mẫu D, Cơ quan Mẫu E.
- Dự án: Xã Mẫu 04, Xã Mẫu 09, Phường Mẫu 01, Phường Mẫu 03, Sở Mẫu B, Sở Mẫu E, Cơ quan Mẫu C, Cơ quan Mẫu D, Cơ quan Mẫu E.

Mọi đơn vị có số liệu nền đã gửi hoặc đã xác nhận trong `so-lieu-nen-mau.json` (Xã Mẫu 01, 02, 03, 05, 06, 07; Phường Mẫu 02; Sở Mẫu A, C; Cơ quan Mẫu B) đều đã khai đủ cả hai loại, bằng mục hoặc bằng dấu "không có". Riêng Xã Mẫu 04 đang nháp nên chưa khai.

Ba đơn vị dùng cho bài "gửi số liệu nền" trong hướng dẫn (Phường Mẫu 01, Cơ quan Mẫu E, Cơ quan Mẫu D) được để **chưa khai**. Vì vậy các bước gửi số liệu nền của hai hướng dẫn cần thêm bước khai trước khi gửi.

**Tệp Excel để thử nhập** (cột theo đặc tả 19.3.9, đúng thứ tự, đúng tên cột; thuộc Sở Mẫu B, chưa có mục nào). Chưa nằm trong kho; nội dung cần sinh là:
- Bộ đúng: 8 dòng (Nhà, đất và Dự án, có địa bàn một xã hoặc nhiều xã ngăn bằng dấu chấm phẩy, có phương án và hạn).
- Bộ lỗi: 7 dòng, trong đó có: hạn "31/02/2027" (sai ngày); phương án "Đem bán" (không có trong danh sách); địa bàn "Xã Mẫu 99" (không có); dòng thiếu tên; ô hiện trạng bắt đầu bằng `=` (chỉ là chữ, không tính công thức); hai dòng đúng để đối chiếu.
