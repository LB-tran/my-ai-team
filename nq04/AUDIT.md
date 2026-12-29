Trạng thái: `PASSED`

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 1 (cài đặt, đăng nhập, bốn quyền, nhập đơn vị từ Excel, nhật ký)

- **Trạng thái:** `PASSED` sau lượt kiểm bổ sung của lần 3. Không còn phát hiện mức Nghiêm trọng, Cao hay Trung bình chưa sửa. D3-01, INFO-21, INFO-23 (phần phiên bản Node) và INFO-24 đã được sửa và người kiểm đã đo lại. Lượt bổ sung ghi thêm **3 phát hiện mức Thấp** (D3-02, D3-03 về bố cục bảng với chuỗi dài không dấu cách; D3-04 về một câu báo của bộ đọc tệp) và **2 ghi chú INFO** (INFO-25, INFO-26); không mục nào chặn kết luận.
- **Ngày kiểm:** mọi lần kiểm cùng ngày 29/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại lời khai của agent khác).
- **Phạm vi:** toàn bộ thư mục `nq04/`. Hệ thống cũ ở gốc kho là sản phẩm khác: không kiểm, không sửa.
- **`npm test` hiện tại:** 22 tệp, **931 test, 931 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0.
- **Cách đọc báo cáo:** phần "Lần kiểm 3, bổ sung" ngay dưới đây là kết quả hiện hành. Các phần "Lần kiểm 3", "Lần kiểm 2" và "Hồ sơ lần kiểm 1" phía sau giữ nguyên văn để đối chiếu; chỗ nào khác nhau thì lấy theo phần mới hơn.

---

# LẦN KIỂM 3, BỔ SUNG

Lượt kiểm phạm vi hẹp sau lần 3: xác nhận các chỗ đã sửa theo D3-01, INFO-21, INFO-23, INFO-24 và rà hồi quy. Mã và tài liệu đóng băng trong lúc kiểm (mã băm ở mục LB.13). Mọi số dưới đây do người kiểm tự đo.

## LB.1. Kết luận lượt bổ sung

1. **Đạt.** Không có phát hiện mới từ mức Trung bình trở lên. `npm test`: 22 tệp, 931 test, 931 đạt, 0 hỏng, 0 bỏ qua.
2. **Đúng 14 tệp đổi và 1 tệp mới** so với bản được băm ở cuối lần 3, trùng với danh sách các agent đã khai; không tệp nào khác đổi (mục LB.4).
3. **D3-01 đã sửa và đã kiểm chứng.** 160 lần đo (16 trạng thái trang × 5 bề rộng, một lượt với dữ liệu mẫu thường và một lượt có chuỗi 47 đến 50 ký tự không dấu cách): **0 chữ ngắn bị ngắt giữa chữ** (lần 3: tới 37 chữ trong một bảng). Trang không tràn ngang ở cả năm bề rộng, tức D1-06 và D2-04 không hồi quy ở mức trang.
4. Cách sửa D3-01 kéo theo hai điểm mức Thấp, chỉ lộ ra với chuỗi dài không dấu cách: trên điện thoại, tên đơn vị rất dài trong danh sách đơn vị không còn được ngắt và bị cắt ở mép thẻ (**D3-02**, hồi quy một phần của D1-06); khung bảng cuộn ngang chưa theo quy tắc tiêu điểm của `GIAO-DIEN.md` mục 14 và có nút bị khuất một phần khi nhận tiêu điểm (**D3-03**).
5. **INFO-21 đã sửa và đã kiểm chứng.** 95 dạng thông điệp sai từ một luồng thật, cộng thông điệp tới 400 triệu ký tự và vùng nhớ 1 GB, đều thành `400 FILE_INVALID` với đúng một câu; tệp hợp lệ và các câu báo nghiệp vụ giữ nguyên, trừ một trường hợp hiếm mức Thấp (**D3-04**: câu báo "nhiều hơn một cột" dài quá 500 ký tự bị thay bằng câu chung).
6. **INFO-23 (phần phiên bản Node) đã sửa:** `engines.node` là `>=22.16`; bốn tệp `.bat` kiểm đúng ngưỡng 22.16. **INFO-24 đã sửa:** hai chỗ tài liệu nay khớp mã.
7. Hồi quy: `npx tsc --noEmit` và `npm run build` đạt; tệp thật của Ban qua giao diện trên bản gói vẫn ra 192 "Sẽ tạo", 3 "Không cấp", 0 "Lỗi"; lượt bốn quyền đạt; **0 vi phạm CSP** ở mọi lượt; quét bí mật và dữ liệu thật sạch (mục LB.9).
8. Việc còn lại, không chặn: `ui-layout` sửa D3-02 và cùng `frontend` sửa D3-03; `core-lead` sửa D3-04 và xem INFO-26; `backend` xem INFO-25. Những gì chưa kiểm chứng: mục LB.12.

## LB.2. Trạng thái các phát hiện của lần 3

| Mã | Mức | Trạng thái | Người kiểm tự đo |
|---|---|---|---|
| D3-01 | Thấp | **Đã sửa và đã kiểm chứng.** Cách sửa sinh D3-02 và D3-03 | Bảng Nhật ký ở 1440, 1024, 768 px: 0 chữ ngắn bị ngắt (lần 3: 4, 6, 37). Bảng Tài khoản ở 768 px: 0 (lần 3: 20). Có thêm tên đăng nhập 50 ký tự, tên tệp 49 ký tự, tên đơn vị 47 ký tự: vẫn 0 ở cả năm bề rộng. `GIAO-DIEN.md:398` đã sửa câu; câu về điện thoại chưa đúng với một trường hợp (D3-02) |
| INFO-21 | INFO | **Đã sửa và đã kiểm chứng.** Còn D3-04 và INFO-26 | `src/services/doc-tep-xlsx-thong-diep.ts` (hàm `kiemThongDiep`) được gọi ở `src/services/doc-tep-xlsx.ts:95` trước khi dùng kết quả. Chín trường hợp đã ghi ở bảng của INFO-21 nay đều ra `400 FILE_INVALID`, không còn phản hồi 401 giả, không còn lỗi 500 do sai kiểu. Chi tiết: mục LB.6 |
| INFO-22 | INFO | Leader chấp nhận là giới hạn đã biết; không sửa | Không đổi. Test giữ hành vi này (`tests/tep-doc-hai-3.test.ts`, nhóm "Lớp cô lập") vẫn đạt |
| INFO-23 | INFO | Điểm 1 (phiên bản Node) **đã sửa**. Điểm 2, 3, 4 Leader chấp nhận là giới hạn đã biết; không sửa | `package.json` và `package-lock.json` chỉ khác đúng dòng `engines`; bốn tệp `.bat` mỗi tệp khác đúng ba dòng. Chi tiết: mục LB.7. Xem thêm INFO-25 |
| INFO-24 | INFO | **Đã sửa, đã đối chiếu** | `docs/HUONG-DAN-CAI-DAT.md:263` nay bảo xem dòng hiện sau khi gõ C (khớp thứ tự trong `nap-du-lieu-mau.bat`: câu hỏi ở dòng 16, hai dòng nhận biết ở dòng 28 và 33); dòng 166 nay nêu cả trần 200.000 ô. Chi tiết: mục LB.8 |

## LB.3. Phát hiện mới ở lượt bổ sung

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D3-02 | Thấp | `src/styles/bang.css:24-32`, `:145-150`; `src/styles/nut.css:81-88`; `GIAO-DIEN.md:398`, `:576` | Trên điện thoại, tên đơn vị dài không dấu cách trong danh sách đơn vị không được ngắt, bị cắt ở mép thẻ, khung bảng cuộn ngang. Hồi quy một phần của D1-06 | `ui-layout` |
| D3-03 | Thấp | `src/components/ui/bang-du-lieu.tsx:63`; `src/styles/bang.css:5`; `GIAO-DIEN.md:601`, `:590` | Khung bảng cuộn ngang: viền tiêu điểm mặc định 1 px, không tên cho trình đọc màn hình; nút ở cột cuối bị khuất 7 đến 23 px khi nhận tiêu điểm; khi in ở tỷ lệ khác mặc định có thể bị cắt | `ui-layout`, `frontend` |
| D3-04 | Thấp | `src/services/doc-tep-xlsx-luong.ts:42`, `:77`; `src/services/doc-tep-xlsx-thong-diep.ts:11`, `:46` | Tiêu đề lặp một cột từ 27 lần: câu báo đúng nguyên nhân dài quá 500 ký tự nên bị thay bằng câu "Không đọc được tệp này..." | `core-lead` |
| INFO-25 | INFO | `package.json` (`engines`); dòng kiểm phiên bản của bốn tệp `.bat` | Node 23 qua được cả hai phép kiểm nhưng, theo tài liệu của Node, không có hàm mà lớp canh bộ nhớ cần | `backend` |
| INFO-26 | INFO | `src/services/doc-tep-xlsx.ts:83-87`, `:95`; `ARCHITECTURE.md:304` | Ba giới hạn còn lại của việc kiểm thông điệp; đều cần chạy được mã trong luồng phụ | `core-lead` |

### D3-02 (Thấp, `ui-layout`): trên điện thoại, tên đơn vị dài không dấu cách không còn được ngắt

- **Tệp, dòng:** `src/styles/bang.css:24-32` (ô bảng nay dùng `overflow-wrap: break-word`); `src/styles/bang.css:145-150` (ô ở bố cục điện thoại không đặt lại quy tắc ngắt); `src/styles/nut.css:81-88` (`.lien-ket-dong` là `inline-flex`); `src/pages/don-vi-danh-sach.tsx:89-93` (tên đơn vị là liên kết `.lien-ket-dong` ở cột đầu). Tài liệu: `GIAO-DIEN.md:398` ("Trên điện thoại, mỗi ô là một khối đủ bề rộng và chuỗi dài ngắt giữa chữ khi cần"; "Đã đo ở 320, 390, 768, 1024 và 1440px"), `GIAO-DIEN.md:576` ("Bảng: ... không cuộn ngang").
- **Nguyên nhân:** khác với `anywhere`, `break-word` không làm nhỏ bề rộng tối thiểu của hộp co theo nội dung. Liên kết `inline-flex` là hộp như vậy, nên giữ cả chuỗi trên một dòng dù ô đã là khối đủ bề rộng. Ô chỉ có chữ thường thì vẫn ngắt đúng trên điện thoại (đã đo: hai chuỗi dài trong bảng Nhật ký được ngắt ở 390 và 320 px).
- **Tái hiện** (Chromium): tạo một đơn vị tên 47 ký tự không dấu cách, mở danh sách đơn vị.
  - 390 px: khung bảng rộng 328 px, nội dung rộng 414 px; liên kết tên rộng 401 px nằm trên một dòng, bị cắt ở mép thẻ; khung cuộn ngang được 86 px.
  - 320 px: khung 258 px, nội dung 414 px; khung cuộn ngang được 156 px.
  - 600 và 720 px: vừa khung. Trang không tràn ngang ở mọi bề rộng.
- **Là hồi quy của lượt sửa D3-01:** trên cùng dữ liệu và cùng lần tải trang, mô phỏng quy tắc của lần 3 (`anywhere`) thì khung không cuộn ở 390 và 320 px. So với D1-06 gốc thì nhẹ hơn: trang không tràn, chỉ khung bảng cuộn.
- **Phạm vi:** chỉ thấy ở cột tên của danh sách đơn vị (chỗ duy nhất đặt `.lien-ket-dong` trong ô bảng). Bảng Tài khoản, Nhật ký, bước xem trước, hồ sơ đơn vị ở 390 và 320 px với cùng các chuỗi dài: không cuộn, không cắt.
- **Tác động:** phần cuối của tên bị khuất cho tới khi vuốt ngang trong thẻ; không mất dữ liệu, không ảnh hưởng bảo mật. Ước lượng từ chuỗi thử (trung bình 8,5 px mỗi ký tự; chưa đo từng độ dài): cần một từ không dấu cách dài hơn khoảng 27 ký tự ở 320 px hay 35 ký tự ở 390 px; tên đơn vị thông thường gồm các từ ngắn nên khó gặp.
- **Đề nghị sửa:** trong khối `@media (max-width: 720px)` đặt lại `overflow-wrap: anywhere` cho ô bảng; hoặc cho `.lien-ket-dong` nằm trong bảng co được (`min-width: 0`, `overflow-wrap: anywhere`). Sửa xong đo lại danh sách đơn vị ở 390 và 320 px với tên 47 ký tự, và đo lại D3-01 ở 768 đến 1440 px.
- **Test:** không có test tự động (bộ test của kho không có trình duyệt).

### D3-03 (Thấp, `ui-layout`, `frontend`): khung bảng cuộn ngang chưa theo quy tắc bàn phím và tiêu điểm

- **Tệp, dòng:** `src/components/ui/bang-du-lieu.tsx:63` (`<div className="bang-wrap">` không có `tabIndex`, `role`, nhãn); `src/styles/bang.css:5` (`overflow-x: auto`); `src/styles/nen.css:70-85` (quy tắc viền tiêu điểm không gồm khung bảng); `src/styles/dien-thoai-in.css` (khối in không đặt lại `overflow` của khung bảng). Tài liệu: `GIAO-DIEN.md:601` ("Mọi điểm dừng Tab có viền tiêu điểm nhìn thấy: viền ngoài 3px"), `GIAO-DIEN.md:590` (khi in giữ toàn bộ chữ và số).
- **Khi nào khung cuộn:** chỉ khi bảng có chuỗi dài không dấu cách và cửa sổ hẹp. Đo ở 768 px: bảng Tài khoản thừa 13 px (tên đăng nhập 50 ký tự) hoặc 29 px (tên đơn vị 47 ký tự); bảng Nhật ký thừa 203 px; bảng xem trước thừa 114 px. Ở 1024 và 1440 px không bảng nào cuộn; bảng Tài khoản ở 800 px không cuộn. Với dữ liệu mẫu thường, không bảng nào cuộn ở bất kỳ bề rộng nào. Khung không bao giờ cuộn dọc.
- **Điều dùng được** (Chromium 159): ở bảng không có nút trong dòng (Nhật ký, xem trước), trình duyệt tự đưa khung vào thứ tự Tab; phím mũi tên phải cuộn được tới cuối phần khuất (từ 0 tới 202 px trên 203 px; từ 0 tới 114 px). Ở bảng Tài khoản, khi tiêu điểm nằm trong khung, phím mũi tên phải cũng cuộn được khung (0 đến 12 px, 0 đến 29 px).
- **Điều chưa đúng quy tắc:**
  1. Khung là điểm dừng Tab nhưng viền tiêu điểm là viền mặc định của trình duyệt (1 px), không phải viền 3 px của mục 14; khung không có `role` và nhãn nên trình đọc màn hình gặp một điểm dừng không tên.
  2. Bảng Tài khoản ở 768 px có chuỗi dài: khung không phải điểm dừng Tab (vì trong khung có nút). Khi Tab tới nút "Khóa" hay "Đặt lại mật khẩu" ở cột cuối, nút bị khuất bên phải 7 px (trường hợp tên đăng nhập) hoặc 23 px (trường hợp tên đơn vị), viền tiêu điểm bị cắt phía phải, và trình duyệt không tự cuộn nút vào khung nhìn (đã chờ 350 ms và chụp ảnh để chắc). Nút vẫn bấm được.
  3. Chế độ in, bảng Nhật ký có chuỗi dài: ở bề rộng 688 px (A4 dọc, bố cục khối) và 1.017 px (A4 ngang) in đủ; ở 860 px (ví dụ in thu nhỏ còn 80%) bảng rộng 886 px trong khung 817 px có `overflow-x: auto`, phần thừa sẽ bị cắt trên giấy.
- **Tác động:** khó dùng bằng bàn phím và trình đọc màn hình trong một khoảng bề rộng hẹp (từ 721 px tới khoảng 800 px với bảng Tài khoản, tới khoảng 970 px với bảng Nhật ký; hai mốc trên suy ra từ số đo ở 768 px, không đo từng bề rộng) và chỉ khi có chuỗi dài không dấu cách. Không mất dữ liệu, không ảnh hưởng bảo mật.
- **Đề nghị sửa:** thêm `tabIndex={0}`, `role="region"` và nhãn (lấy từ chú thích bảng) cho khung khi bảng rộng hơn khung; thêm `.bang-wrap:focus-visible` với viền 3 px như các điểm dừng khác; chừa khoảng đệm phải bằng độ dày viền tiêu điểm hoặc gọi cuộn phần tử nhận tiêu điểm vào khung nhìn; trong khối in đặt `overflow: visible` cho khung.
- **Chưa đo:** Safari (khung cuộn không tự vào thứ tự Tab, nên bảng Nhật ký có thể không cuộn được bằng bàn phím) và Firefox.
- **Test:** không có test tự động.

### D3-04 (Thấp, `core-lead`): câu báo "nhiều hơn một cột" quá 500 ký tự bị thay bằng câu chung

- **Tệp, dòng:** `src/services/doc-tep-xlsx-luong.ts:42` (`lap.push(k)` thêm tên cột mỗi lần gặp lại, không bỏ trùng) và `:77` (câu "Có nhiều hơn một cột tên ... Chỉ để lại một cột." liệt kê cả danh sách đó); `src/services/doc-tep-xlsx-thong-diep.ts:11` và `:46` (câu dài quá 500 ký tự thì bỏ cả thông điệp).
- **Tái hiện:** tệp có dòng tiêu đề đủ sáu cột và thêm 27 cột cùng tên "Tên đăng nhập" (hoặc cả sáu tiêu đề được dán lặp sáu lần cạnh nhau). Kết quả: `400 FILE_INVALID` với câu "Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại." Với 26 cột lặp trở xuống: ra đúng câu "Có nhiều hơn một cột tên ...", trong đó tên cột bị nhắc lại nhiều lần.
- **Tác động:** người dùng nhận lời khuyên sai (lưu lại tệp không giải quyết được gì). Tệp vẫn bị từ chối đúng, không lỗi 500, không ảnh hưởng bảo mật. Tệp như vậy hiếm.
- **Đề nghị sửa:** bỏ trùng trong danh sách cột lặp (mỗi tên một lần) ở `doc-tep-xlsx-luong.ts:42`; khi đó câu dài nhất chỉ gồm sáu tên cột, dưới 500 ký tự.
- **Test:** `tests/thong-diep-luong.test.ts` giữ điều chắc chắn đúng ở cả hai phía ngưỡng (26 cột lặp ra đúng câu; 27, 30, 250 cột lặp vẫn là `400 FILE_INVALID` với một câu của hệ thống). Test không khẳng định câu chung là đúng, nên sửa xong không phải đổi test.

### INFO-25 (`backend`): Node 23 qua phép kiểm phiên bản nhưng thiếu hàm của lớp canh bộ nhớ

Tài liệu của Node ghi `worker.getHeapStatistics()` có từ bản 24.0.0 và 22.16.0, tức nhánh 23 không có. `engines.node ">=22.16"` và dòng kiểm trong bốn tệp `.bat` (so `số chính × 100 + số phụ` với 2216) đều nhận Node 23. Trên bản đó lớp canh bộ nhớ tự bỏ qua như đã tả ở INFO-23 điểm 1; trần 10 giây, trần bộ nhớ của luồng phụ và bộ quét vẫn còn. Người kiểm **chưa chạy được trên Node 23** (máy thử chỉ có 22.24.0 và 24.24.0; cả hai đều có hàm này). Tài liệu cài đặt và `README.md` đều bảo cài Node 22 LTS, và nhánh 23 đã hết hỗ trợ, nên khả năng gặp thấp. Nếu muốn chặt: `engines` thành `^22.16 || >=24` và thêm điều kiện loại số chính 23 trong dòng kiểm của `.bat`.

### INFO-26 (`core-lead`): ba giới hạn còn lại của việc kiểm thông điệp

Cả ba chỉ xảy ra khi có mã lạ chạy được trong luồng phụ, tức nằm trong giới hạn Leader đã chấp nhận ở INFO-23 điểm 4. Người kiểm không tìm ra tệp nào gây được.

1. **Đường giữ lại cho lỗi thiếu mô-đun.** `src/services/doc-tep-xlsx.ts:83-87`: luồng phụ ném lỗi mang mã `MODULE_NOT_FOUND` hoặc `ERR_MODULE_NOT_FOUND` thì ra `500 INTERNAL_ERROR` thay vì `400`. Đánh giá độc lập: **chấp nhận được.** Mục đích (bản cài thiếu tệp luồng phụ không bị báo nhầm là lỗi tệp Excel) là hợp lý. Tệp của người dùng không tạo được lỗi này: bản gói của luồng phụ chỉ có lệnh nhập tĩnh, thư viện đọc Excel và các gói nó dùng không nạp mô-đun theo nội dung tệp. Đã đo trên máy chủ của người kiểm (bản gói chép ra ngoài kho mã, tệp luồng phụ thay bằng luồng giả ném đúng hai mã đó): thân phản hồi chỉ là câu chung "Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.", không có chữ nào của luồng phụ; nhật ký máy chủ có một dòng mức lỗi, chữ của luồng phụ nằm trong chuỗi JSON đã thoát ký tự (không chèn được dòng nhật ký giả); cờ "đang đọc" được nhả, lượt đọc sau chạy bình thường (có test). Điểm cần sửa chỉ là chữ: `ARCHITECTURE.md:304` ghi "luồng phụ lỗi bất kỳ kiểu gì" đều ra `400`; nên thêm ngoại lệ này cho khớp mã.
2. **Thông điệp được chép sang luồng chính rồi mới kiểm.** Luồng giả gửi một câu báo 1, 20, 100, 400 triệu ký tự: người tải nhận `400` sau 50, 97, 245, 864 ms; luồng chính ngừng 1, 18, 73, 283 ms; bộ nhớ đỉnh 57, 95, 266, 914 MB. Gửi kèm vùng nhớ 64 MB, 256 MB, 1 GB: `400` sau 109, 209, 614 ms; luồng chính ngừng không quá 17 ms; bộ nhớ đỉnh tới 1.337 MB. Sau mỗi trường hợp, tệp tốt đọc bình thường. Phép đo chạy dưới giới hạn vùng địa chỉ 6 GB.
3. **Câu báo do luồng phụ chọn được chuyển nguyên văn** nếu mã là `FILE_INVALID` hoặc `PAYLOAD_TOO_LARGE` và câu không quá 500 ký tự. Đây là thiết kế (các câu báo nghiệp vụ sinh ra trong luồng phụ). Giao diện hiện câu dưới dạng chữ, không chạy mã; chỉ người tải tệp (Quản trị) thấy.

## LB.4. Các tệp đã đổi so với bản được băm ở cuối lần 3

So mã băm của toàn bộ tệp trong `nq04/` (không tính `node_modules`, `dist`, `du-lieu`) với bản ghi ở cuối lần 3: **14 tệp đổi, 1 tệp mới, không tệp nào mất**; đúng với danh sách được khai. Các tệp không đổi gồm cả `docs/HUONG-DAN-DUNG-THU-DOT-1.md`, `src/components/ui/bang-du-lieu.tsx`, `src/styles/nut.css`, toàn bộ `tests/` của lần 3. So lại lần nữa ở cuối lượt này: ngoài hai tệp test mới và báo cáo này, không tệp nào đổi trong lúc kiểm.

Với mã, cấu hình và bốn tệp `.bat`, người kiểm tự so khác biệt với bản cũ **khớp mã băm cũ** (dựng lại từ nội dung đã đọc ở lần 3, hoặc đổi ngược đúng các dòng đã khai rồi băm lại). Với bốn tệp tài liệu (`ARCHITECTURE.md`, `GIAO-DIEN.md`, `README.md`, `docs/HUONG-DAN-CAI-DAT.md`), người kiểm không dựng lại được bản cũ khớp mã băm, nên không khẳng định được danh sách đầy đủ các câu đã đổi; thay vào đó đã đối chiếu nội dung hiện tại với mã (mục LB.8).

| Tệp | Khác biệt thật |
|---|---|
| `src/styles/bang.css` | Hai chỗ: ô bảng từ `overflow-wrap: anywhere` cùng `min-width: 0` sang `overflow-wrap: break-word`; `.bang-wrap` từ `overflow-x: visible` sang `auto`; kèm hai dòng chú thích (đổi ngược hai chỗ đó thì ra mã băm cũ) |
| `src/services/doc-tep-xlsx-thong-diep.ts` | Tệp mới, 50 dòng, hàm `kiemThongDiep` |
| `src/services/doc-tep-xlsx.ts` | Chỉ thêm lệnh nhập và việc kiểm thông điệp (nhận kiểu `unknown`, gọi `kiemThongDiep`, sai dạng thì từ chối); so với bản cũ khớp mã băm |
| `src/services/doc-tep-xlsx-luong.ts`, `src/services/doc-tep-xlsx-quet.ts` | **Xác nhận lời khai của `core-lead`:** chỉ chuyển hai hằng dùng chung (trần 2.000 dòng, trần 1.000 ký tự mỗi ô) sang `doc-tep-xlsx-quet.ts` và xuất ra; không đổi logic; so với hai bản cũ khớp mã băm |
| `package.json` | Chỉ đổi đúng dòng `engines.node` (đổi lại dòng đó thì ra mã băm cũ) |
| `package-lock.json` | Chỉ khác dòng 52 (`"node": ">=22"` thành `">=22.16"`) |
| `cai-dat.bat`, `chay.bat`, `dat-lai-quan-tri.bat`, `nap-du-lieu-mau.bat` | Mỗi tệp khác đúng ba dòng: dòng kiểm phiên bản và hai câu báo ở `:thieu_node` (đổi lại ba dòng đó thì ra mã băm cũ) |
| `docs/HUONG-DAN-CAI-DAT.md`, `README.md` | Theo lời khai: câu về phiên bản Node và hai chỗ của INFO-24. Nội dung hiện tại đã đối chiếu với mã; không so được với bản cũ |
| `GIAO-DIEN.md` | Theo lời khai: mục 9.1 (dòng 398). Không so được với bản cũ |
| `ARCHITECTURE.md` | Theo lời khai: mục 2.1, dòng Runtime (dòng 46). Không so được với bản cũ |

## LB.5. Bố cục bảng (việc A)

Chromium 159, máy chủ thật của người kiểm, CSDL tạm ngoài kho mã. Phép đo "chữ ngắn bị ngắt giữa chữ" là đúng phép đo đã phát hiện D3-01 ở lần 3 (mỗi chữ không dấu cách dưới 25 ký tự nằm trên hơn một dòng thì tính là bị ngắt).

- **D3-01, dữ liệu mẫu thường** (vừa nạp dữ liệu mẫu, nhập tệp mẫu 195 dòng, bốn tài khoản mẫu đăng nhập một lần): 16 trạng thái trang × 5 bề rộng (1440, 1024, 768, 390, 320 px) = 80 lần đo, **0 chữ ngắn bị ngắt**; 89 phép kiểm, 89 đạt (lần 3: 85 đạt). Bảng Tài khoản và Nhật ký ở 1440, 1024, 768 px: 0.
- **D3-01, có chuỗi dài** (tên đăng nhập 50 ký tự, tên tệp 49 ký tự, tên đơn vị 47 ký tự cùng có mặt): 80 lần đo, **0 chữ ngắn bị ngắt**; 89 phép kiểm, 89 đạt. Ngày, địa chỉ mạng, tiêu đề cột, nút, nhãn trạng thái đều nguyên chữ ở cả năm bề rộng.
- **D1-06 và D2-04 (trang không tràn ngang với tên đăng nhập 50 ký tự, tên tệp 48 ký tự, tên đơn vị 47 ký tự, đều không dấu cách):** 131 phép kiểm, 129 đạt. 55 trên 55 phép đo "trang không tràn ngang" đạt ở 1440, 1024, 768, 390, 320 px (11 trạng thái trang: bảng Tài khoản với tên đăng nhập dài và với tên đơn vị dài, Nhật ký, bước xem trước, kết quả nhập, hồ sơ đơn vị, danh sách đơn vị, khối mật khẩu tạm, đổi mật khẩu bắt buộc, Tổng quan, Tài khoản của tôi). 16 trên 16 phép đo viền tiêu điểm của D1-05 đạt. Hai dòng không đạt là danh sách đơn vị ở 390 và 320 px: D3-02.
- **Khung bảng cuộn ngang và bàn phím:** 30 lần đo, 104 phép kiểm, 97 đạt. Bảy dòng không đạt là các điểm của D3-03 (hai dòng nút bị khuất ở bảng Tài khoản, bốn dòng viền tiêu điểm và tên của khung ở bảng Nhật ký và bảng xem trước, một dòng in ở 860 px). Trả lời câu hỏi "bảng cuộn ngang trong khung có dùng được bằng bàn phím không": trên Chromium thì cuộn được bằng phím mũi tên ở cả ba bảng, nhưng chưa đạt quy tắc viền tiêu điểm 3 px của `GIAO-DIEN.md` mục 14 và có nút bị khuất một phần; trên Safari và Firefox chưa đo.

## LB.6. Thông điệp của luồng phụ (việc B)

Mã đã đọc: `src/services/doc-tep-xlsx-thong-diep.ts` (cả tệp), `src/services/doc-tep-xlsx.ts:76-99`. Hàm kiểm chỉ nhận đúng hai dạng: `{dong: mảng}` với không quá 2.000 phần tử, mỗi phần tử có đúng bảy khóa riêng (`soDong` là số nguyên từ 1 đến 1.048.576; sáu cột là `null` hoặc chuỗi không quá 3.000 ký tự, tức trần 1.000 ký tự nhân ba vì chuẩn hóa NFC có thể làm chuỗi dài gấp ba); hoặc `{loi: {code, cau}}` với mã là `FILE_INVALID` hay `PAYLOAD_TOO_LARGE` và câu là chuỗi từ 1 đến 500 ký tự. Số khóa phải đúng bằng số khóa cho phép và mỗi khóa phải là khóa riêng (không tính nguyên mẫu); mảng được duyệt theo chỉ số nên chỗ trống của mảng thưa bị bắt; kết quả lỗi là một đối tượng mới chỉ gồm mã và câu. Người kiểm không tìm ra đường vòng.

**Thông điệp giả từ một luồng thật, qua hàm đọc thật** (`tests/thong-diep-luong-gia.test.ts`, 103 test; luồng phụ được thay bằng một luồng giả gửi đúng thứ test yêu cầu):

| Luồng giả gửi | Kết quả |
|---|---|
| 21 mã lỗi không được phép hoặc sai dạng (`UNAUTHENTICATED`, `FORBIDDEN`, `INTERNAL_ERROR`, `RATE_LIMITED`, chữ thường, có dấu cách, rỗng, số, mảng, ...) | `400 FILE_INVALID`, câu "Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại." |
| 74 dạng sai khác: sai kiểu ở gốc, ở danh sách, ở dòng, ở ô; thừa hay thiếu khóa; 2.001 và 50.000 dòng; ô 3.001 và 2 triệu ký tự; câu 501 và 5 triệu ký tự; mảng thưa; đối tượng giả mảng; khóa `__proto__` và `constructor`; thuộc tính chỉ có ở nguyên mẫu; `Map`, `Set`, ngày, biểu thức chính quy, mảng byte, số lớn, đối tượng lỗi; kèm cổng thông điệp hay vùng nhớ dùng chung; gửi thông điệp sai rồi thông điệp đúng; ném lỗi; thoát với mã 0 hoặc 1; lời hứa bị từ chối không ai bắt | Như trên. Thuộc tính lấy bằng getter thì khi chép sang luồng chính đã thành giá trị thường và được kiểm như mọi giá trị khác |
| Danh sách đúng dạng; lỗi đúng dạng với hai mã được phép; đúng biên (câu 500 ký tự, ô 3.000 ký tự, 2.000 dòng) | Được nhận nguyên |
| Lỗi mang mã `MODULE_NOT_FOUND`, `ERR_MODULE_NOT_FOUND` | Không bao giờ thành lỗi nghiệp vụ do luồng phụ chọn; cờ "đang đọc" được nhả (INFO-26 điểm 1) |
| 30 lượt sai liên tiếp rồi một lượt đúng; hai lượt đọc chồng nhau | Lượt đúng vẫn đọc được; lượt chồng nhận `429 RATE_LIMITED` |

**Trên máy chủ thật của người kiểm** (bản gói chép ra ngoài kho mã, tệp luồng phụ thay bằng luồng giả): mã lạ `UNAUTHENTICATED`, `INTERNAL_ERROR`, `RATE_LIMITED`, `FORBIDDEN`; thừa trường; khóa `__proto__`; 2.001 dòng; ô sai kiểu; luồng ném lỗi: cả chín đều `400 FILE_INVALID` đúng câu sau 40 đến 49 ms; máy chủ không ngừng trả lời quá 16 ms; bộ nhớ tiến trình không quá 143 MB; số luồng trở về 11; sau đó danh sách đúng dạng vẫn tạo được lô nhập (`201`). Thông điệp khổng lồ: INFO-26 điểm 2.

**Gọi thẳng hàm kiểm và đọc tệp qua luồng phụ thật** (`tests/thong-diep-luong.test.ts`, 134 test): 121 dạng sai đều trả `null`, không ném lỗi, không thêm gì vào nguyên mẫu chung; các biên được nhận. Với luồng phụ thật: ô 1.000 ký tự nở thành 3.000 ký tự sau NFC vẫn đọc được (kể cả 300 dòng × 6 ô như vậy); đúng 2.000 dòng đọc được, 2.001 dòng ra đúng câu "Tệp có hơn 2.000 dòng dữ liệu. Chia thành nhiều tệp."; câu thiếu cột, câu không có dòng dữ liệu, câu lặp một cột giữ nguyên từng chữ. Ngoại lệ duy nhất tìm được: D3-04.

**Test có bắt được lỗi không** (thử ngoài kho mã): chạy 103 test luồng giả trên mã bộ đọc của lần 3 (chưa có hàm kiểm): 89 test hỏng. Làm yếu hàm kiểm theo hai cách (chỉ đòi "có khóa" thay vì "đúng bằng các khóa riêng"; duyệt mảng bằng `every` và nhận mọi mã lỗi dạng chuỗi): 25 và 40 trong 237 test hỏng.

## LB.7. Bốn tệp `.bat`, `package.json`, `package-lock.json` (việc C; đọc mã, chưa chạy trên Windows)

- Cả bốn tệp: chỉ ký tự ASCII, không BOM, mọi dòng kết thúc CRLF, dòng 2 là `setlocal DisableDelayedExpansion`.
- Dòng kiểm phiên bản giống nhau ở cả bốn tệp. Dòng có đúng hai dấu nháy kép; các ký tự `>`, `(`, `)`, `?` đều nằm trong cặp nháy nên `cmd` không diễn giải; không có `%`, `!`, `^`, `&`, `|`.
- Tính biểu thức của dòng đó với từng chuỗi phiên bản (mã thoát 0 là được chạy tiếp):

| Phiên bản | Mã thoát | | Phiên bản | Mã thoát |
|---|---|---|---|---|
| 22.15.0, 22.15.1 | 1 | | 22.16.0, 22.16.0-rc.1 | 0 |
| 22.9.0 | 1 | | 22.24.0 | 0 |
| 20.19.5, 21.7.3 | 1 | | 23.0.0-nightly, 23.11.1 | 0 (xem INFO-25) |
| 18.20.4, 10.24.1 | 1 | | 24.0.0, 25.2.1 | 0 |

- Chạy thật chính dòng lệnh `node -e` đó bằng ba bản Node có trên máy thử (22.24.0, một bản 22.24.0 khác, 24.24.0): đều thoát 0, và cả ba đều có `worker.getHeapStatistics`.
- Hai câu báo mới ở `:thieu_node`: "LOI: Can Node.js tu ban 22.16 tro len." và "Cai Node.js 22 LTS ban moi nhat, khoi dong lai may roi chay lai tep nay."
- `package.json`: `engines.node` là `>=22.16`. `package-lock.json`: chỉ khác dòng 52.

## LB.8. Tài liệu (việc D)

- `docs/HUONG-DAN-CAI-DAT.md:263`: nay ghi hai dòng nhận biết chỉ hiện sau khi gõ C. Khớp `nap-du-lieu-mau.bat`: câu hỏi ở dòng 16; "Thu muc nay la BAN THU..." ở dòng 28 (trường hợp vừa tạo `.env`) và "Da co tep .env..." ở dòng 33 (trường hợp `.env` có từ trước), đều sau lệnh đọc câu trả lời.
- `docs/HUONG-DAN-CAI-DAT.md:166`: nay nêu đủ bốn trần, khớp hằng số của bộ quét (10.000 dòng, 256 cột, 20 trang tính, 200.000 ô).
- Câu về Node trong hướng dẫn cài đặt (dòng 14, 15, 68, 360) và trong `README.md` ("Node.js 22 LTS mới nhất (phiên bản 22.16 trở lên)") khớp từng chữ với hai câu báo của `.bat`.
- So có hệ thống: hướng dẫn cài đặt trích 75 câu thông báo và tên nút; 64 câu có đúng nguyên văn trong mã; 11 chỗ còn lại là mẫu có tham số (đã đối chiếu với mã) hoặc thông báo của Windows.
- `ARCHITECTURE.md:46` (Runtime từ 22.16) khớp `package.json` và `.bat`. `ARCHITECTURE.md:304` chưa nhắc ngoại lệ lỗi thiếu mô-đun (INFO-26 điểm 1).
- `GIAO-DIEN.md:398`: câu về máy tính khớp số đo; câu về điện thoại chưa đúng với liên kết tên đơn vị (D3-02); câu ở dòng 576 ("không cuộn ngang") cũng vậy.

## LB.9. Hồi quy (việc E)

| Việc | Kết quả |
|---|---|
| `npm test` (lần cuối, sau khi thêm test và ghi báo cáo này) | 22 tệp, 931 test, 931 đạt, mã thoát 0 |
| `npx tsc --noEmit` | Mã thoát 0 (gồm cả hai tệp test mới) |
| `npm run build` | Mã thoát 0; `dist/server/` có đủ `index.js` và `doc-tep-xlsx-luong.js`; mã băm bản dựng trong kho trùng với bản dựng riêng của người kiểm từ mã nguồn hiện tại ở ngoài kho |
| Bốn quyền trên trình duyệt | 115 phép kiểm, 113 đạt; 2 dòng còn lại vẫn là báo nhầm của kịch bản kiểm đã biết từ lần 1 (đã gọi lại API: trường `taiKhoan` là `null` ở mọi đơn vị với hai vai Lãnh đạo và Thẩm định) |
| Quản trị, XSS qua tệp Excel, "Đạt khi" 3 | 48 trên 48 |
| Giao diện theo `GIAO-DIEN.md` mục 19 | 134 trên 134 |
| Bàn phím, tiêu điểm, chế độ in | 52 trên 52 |
| Tệp thật của Ban qua giao diện, trên bản gói vừa cài; hết phiên 1 phút | 17 trên 17. Đọc 195 dòng: **192 "Sẽ tạo", 0 "Đã có", 3 "Không cấp", 0 "Lỗi"**; tạo 192 tài khoản và 192 phiếu; xem trước 352 ms, tạo 1.381 ms, tải phiếu 201 ms, tổng 1.950 ms (dưới 2 phút). Nhập lại cùng tệp: 0 tạo mới, 192 "Đã có". Đơn vị A không mở được hồ sơ của đơn vị B. Để yên 1 phút thì bị đăng xuất |
| CSP, lỗi trang, gọi ra ngoài | 0 vi phạm CSP, 0 lỗi trang, không gọi ra ngoài ở mọi lượt; nhật ký của mọi máy chủ thử: 0 dòng mức lỗi ngoài các dòng do phép thử cố ý gây ra |
| Quét bí mật và dữ liệu thật | Mọi tệp văn bản của `nq04/` (không tính `node_modules`, `dist`, mã Prisma sinh ra, `du-lieu`): không đường dẫn nội bộ của máy phát triển, không khóa bí mật hay mật khẩu gán sẵn, không có `.env`, không có tệp CSDL hay tệp Excel. So với 195 tên đơn vị, 381 tên đăng nhập và 17 phần tên riêng của tệp thật: vẫn chỉ 1 chỗ trùng đã biết ở `GIAO-DIEN.md:625` (cụm từ thông dụng, không phải tên đơn vị); `tests/` và báo cáo này: 0 |

## LB.10. Test tự động

- Thêm hai tệp, không sửa tệp test nào của các lần trước:

| Tệp | Số test | Nội dung |
|---|---|---|
| `tests/thong-diep-luong-gia.test.ts` | 103 | Thông điệp giả gửi từ một luồng thật qua hàm đọc thật (mục LB.6) |
| `tests/thong-diep-luong.test.ts` | 134 | Gọi thẳng `kiemThongDiep`; luồng phụ thật và hàm kiểm khớp nhau; D3-04 |

- Tổng: 20 tệp và 694 test của lần 3, cộng 2 tệp và 237 test, thành **22 tệp, 931 test**. Không test nào bị bỏ qua hay đánh dấu chờ.
- Bộ test không dùng `du-lieu/` (thư mục này rỗng trước và sau mỗi lần chạy), không cần tệp thật của Ban, không để lại tệp trong kho. Mật khẩu dùng trong test sinh ngẫu nhiên lúc chạy.
- D3-02 và D3-03 không có test tự động vì bộ test của kho không có trình duyệt; cách đo đã ghi ở từng phát hiện.

## LB.11. Ghi chú về tệp `du-lieu/nq04.db`

Các câu ở mục L3.10, L2.4 và mục 3 của hồ sơ lần 1 ghi rằng mã băm `du-lieu/nq04.db` không đổi trước và sau khi chạy bộ test. Các câu đó **đúng tại thời điểm đo** và chỉ nói về việc bộ test không đụng tới tệp. Sau lần 3, theo thông báo của Leader, một agent khác trong lúc đo đã lỡ khởi động máy chủ thiếu biến `DATABASE_URL` rồi chuyển tệp này ra ngoài kho; Leader cho biết tệp chỉ là CSDL phát triển trống (0 đơn vị, 0 tài khoản). Người kiểm không tự kiểm được nội dung tệp đã chuyển. Điều người kiểm tự xác nhận:

- Thư mục `du-lieu/` hiện rỗng, và rỗng trước và sau mỗi lần người kiểm chạy `npm test`, `npm run build`. Thư mục này nằm trong `.gitignore`, không thuộc bản giao.
- Trong `src/`, `scripts/`, cấu hình Prisma và bốn tệp `.bat` không có lệnh nào xóa hay chuyển tệp CSDL. Lệnh xóa duy nhất là `del ".env"` ở `nap-du-lieu-mau.bat:63`, chỉ xóa tệp `.env` do chính lượt chạy đó tạo. Mã chỉ tạo thư mục chứa CSDL khi chưa có (`src/models/duong-dan.ts:44`).
- Mọi máy chủ thử của người kiểm đều chạy với `DATABASE_URL` trỏ tới CSDL tạm ngoài kho mã.

## LB.12. Những gì chưa kiểm chứng (bổ sung cho L3.13)

1. **Windows:** bốn tệp `.bat` vẫn chỉ được đọc mã và tính tay; dòng kiểm phiên bản chưa chạy trong `cmd` thật.
2. **Node 23** (INFO-25) và **Node 22.0 đến 22.15**: máy thử không có; kết luận về Node 23 dựa trên tài liệu của Node.
3. **Safari và Firefox:** D3-01, D3-02, D3-03 chỉ đo trên Chromium 159. Việc khung cuộn tự vào thứ tự Tab là hành vi của Chromium.
4. **Tệp do chính Microsoft Excel lưu:** vẫn chưa thử (L3.13 điểm 1).
5. Hai mốc bề rộng "khoảng 800 px" và "khoảng 970 px" ở D3-03 suy ra từ số đo ở 768 px; chỉ đo trực tiếp ở 768, 800 (bảng Tài khoản), 1024, 1440 px.
6. Các phép đo thông điệp khổng lồ (INFO-26 điểm 2) chạy trên một bản dựng riêng chỉ gồm bộ đọc tệp, dưới giới hạn vùng địa chỉ, không phải trên máy chủ đầy đủ (máy chủ đầy đủ không khởi động được dưới giới hạn đó).
7. Các mục còn lại của L3.13, L2.7 và phần "Những gì CHƯA kiểm chứng" của lần 1 vẫn nguyên.

## LB.13. Mã băm các tệp đã đổi (SHA-256, 12 ký tự đầu)

| Tệp | Cuối lần 3 | Lượt bổ sung |
|---|---|---|
| `ARCHITECTURE.md` | `12159dc0bc62` | `b3299c642c76` |
| `GIAO-DIEN.md` | `bc84c5e5060a` | `0d1033a55c07` |
| `README.md` | `cf981fc8510f` | `a6d090ac6cf6` |
| `cai-dat.bat` | `9279991554d9` | `a208eb3ac1c6` |
| `chay.bat` | `71ba192bc849` | `6bd36bbd3a5c` |
| `dat-lai-quan-tri.bat` | `634b7d6bc95c` | `e457ca07c365` |
| `nap-du-lieu-mau.bat` | `2df0b1d56a01` | `74988edded05` |
| `docs/HUONG-DAN-CAI-DAT.md` | `c3055d6899b3` | `54c1e43918d3` |
| `package.json` | `73bb9b7a21b5` | `895bef5ae692` |
| `package-lock.json` | `79d96d33835f` | `830267c12b44` |
| `src/services/doc-tep-xlsx.ts` | `287e01a392f8` | `1cc335ced03d` |
| `src/services/doc-tep-xlsx-luong.ts` | `e6f643e520e0` | `4f6db2e86e90` |
| `src/services/doc-tep-xlsx-quet.ts` | `4de89e6e8b6c` | `78fff5122838` |
| `src/services/doc-tep-xlsx-thong-diep.ts` | (chưa có) | `950ebe2ec998` |
| `src/styles/bang.css` | `c543cdcdfd49` | `8ed93a812ef4` |
| `tests/thong-diep-luong-gia.test.ts` | (chưa có) | `7f4b01d1ae53` |
| `tests/thong-diep-luong.test.ts` | (chưa có) | `7b852a23d8ef` |

Bản dựng từ mã nguồn trên: `dist/server/index.js` `61223d5c3e68`, `dist/server/doc-tep-xlsx-luong.js` `867b047dcbfb`. Mọi tệp khác giữ mã băm ghi ở L3.14.

## LB.14. Phạm vi ghi và tiến trình của người kiểm ở lượt bổ sung

- Chỉ tạo hai tệp trong `nq04/tests/` và sửa tệp `nq04/AUDIT.md` này. Không sửa mã tính năng, tài liệu, cấu hình. Không dùng git. Không cài thêm gói.
- Có chạy `npm run build` một lần; lệnh này chỉ ghi lại `dist/` và mã Prisma sinh ra (đều nằm trong `.gitignore`) với nội dung trùng từng byte bản trước đó.
- Mọi CSDL thử, tệp thử, mật khẩu thử, bản sao bản gói, bản sao mã để thử đột biến nằm ngoài kho mã và đã xóa. Tệp thật của Ban không được chép vào kho; không tên đơn vị hay tên đăng nhập thật nào được ghi vào tệp test hay báo cáo.
- Các máy chủ thử do người kiểm bật (cổng 3106) đều đã tắt theo đúng mã tiến trình của chúng. Không đụng tới máy chủ thử của Leader ở cổng 3104; máy chủ đó vẫn trả lời khi lượt kiểm kết thúc.
- Các phép thử ngốn bộ nhớ (thông điệp khổng lồ) chạy dưới giới hạn vùng địa chỉ; không có sự cố bộ nhớ nào ở lượt này.

## LB.15. Phần đầu báo cáo tại lần kiểm 3 (giữ nguyên văn)

> - **Trạng thái:** `PASSED` sau lần kiểm 3. Không còn phát hiện mức Nghiêm trọng, Cao hay Trung bình chưa sửa. Ba phát hiện mức Trung bình của lần 2 (D2-01, D2-02, D2-03) và phát hiện mức Thấp D2-04 đã được sửa và người kiểm đã đo lại. Còn **1 phát hiện mức Thấp mới** (D3-01, chữ ngắn bị ngắt giữa chữ trong bảng) và **4 ghi chú INFO mới** (INFO-21 đến INFO-24); không mục nào chặn kết luận.
> - **Ngày kiểm:** cả ba lần cùng ngày 29/12/2026.
> - **`npm test` hiện tại:** 20 tệp, **694 test, 694 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0.
> - **Cách đọc báo cáo:** phần "Lần kiểm 3" ngay dưới đây là kết quả hiện hành. Phần "Lần kiểm 2" và "Hồ sơ lần kiểm 1" phía sau giữ nguyên văn để đối chiếu; chỗ nào khác nhau thì lấy theo lần kiểm mới hơn.

---

# LẦN KIỂM 3

## L3.1. Kết luận lần kiểm 3

1. **Đạt.** Bộ đọc tệp Excel nay có hai lớp chặn như `ARCHITECTURE.md` mục 6.5: bộ quét chỉ nhận dạng viết chắc chắn, và lớp cô lập (đọc tệp trong một luồng phụ có trần 10 giây, có canh bộ nhớ). Ba tệp chứng minh của D2-01, D2-02, D2-03 nay bị từ chối sau khoảng 0,1 giây trên máy chủ thật của người kiểm; máy chủ không ngừng trả lời quá 10 mili giây và không chết (mục L3.6).
2. **Lớp cô lập đã được kiểm độc lập với bộ quét** (mục L3.4): khi bộ quét bị vô hiệu, cả 11 tệp độc hại của lần 2 và ba tệp nén khổng lồ đi thẳng vào thư viện đều chỉ dẫn tới một lần từ chối; luồng chính không ngừng trả lời quá 25 mili giây; tiến trình không chết. Lớp này có giới hạn, ghi rõ ở INFO-23: nó không phải hộp cát bảo mật, và có hai kiểu tiêu tốn bộ nhớ nó không chặn được (người kiểm không tìm ra tệp nào gây được hai kiểu đó).
3. Không tìm thấy dạng viết nào mà bộ quét và thư viện hiểu khác nhau (đọc mã cạnh nhau, 62 test dạng viết lạ, 363.000 trang tính sinh ngẫu nhiên; mục L3.5). Đây là kết quả lấy mẫu, không phải chứng minh.
4. Tệp hợp lệ không bị hỏng: tệp thật của Ban qua giao diện vẫn ra 192 "Sẽ tạo", 3 "Không cấp", 0 "Lỗi"; tệp 2.000 dòng; tệp do `write-excel-file`, openpyxl, xlsxwriter, LibreOffice ghi đều đọc được (mục L3.7). **Chưa thử được tệp do chính Microsoft Excel lưu** (máy thử không có Excel): xem mục L3.13.
5. Ba điều kiện "Đạt khi" vẫn **đạt**, đo lại một lượt (mục L3.7).
6. D2-04 đã sửa. Rà bố cục sau khi đổi quy tắc ngắt chữ: nút, nhãn trạng thái không bị ngắt giữa chữ; độ rộng cột bảng Tài khoản và Nhật ký không đổi. Nhưng phép đo mới cho thấy một lỗi bố cục **có từ trước lượt 3**: trong bảng, chữ ngắn (ngày, địa chỉ mạng, tên đăng nhập, tiêu đề cột) bị ngắt giữa chữ ở 768 đến 1440 px. Ghi thành **D3-01 (Thấp)**.
7. Không thấy hồi quy ở phân quyền, phiên, CSRF, XSS, CSP: 694 test đạt; lượt bốn quyền trên trình duyệt đạt; **0 vi phạm CSP** ở mọi lượt.
8. Việc còn lại, không chặn: `ui-layout` sửa D3-01; `core-lead` xem INFO-21, INFO-22, INFO-23; `ops-docs` xem INFO-24; thử một tệp do Excel lưu trên bản thử trước khi dùng thật.

## L3.2. Trạng thái các phát hiện của lần 2

| Mã | Mức | Trạng thái | Người kiểm tự đo |
|---|---|---|---|
| D2-01 | Trung bình | **Đã sửa và đã kiểm chứng** | Tệp chứng minh 1.593 byte (lệnh xử lý che một ô ở dòng 1.048.576 cột XFD): máy chủ thật trả 400 sau 98 ms với câu "Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại." (lần 2: im lặng 36,6 giây rồi tiến trình chết). Biến thể `r ="A1"`: 400 sau 93 ms. Ba test "D2-01" nay đạt. Thêm 62 test dạng viết lạ ở tệp test mới |
| D2-02 | Trung bình | **Đã sửa và đã kiểm chứng** | Tệp chứng minh 1.623 byte (300 khối `<sheetData>`): 400 sau 97 ms với câu "Tệp có dòng hoặc cột nằm quá xa bảng danh sách. ..." (lần 2: im lặng 14,1 giây). Ba test "D2-02" nay đạt. Trần mới 10.000 dòng, 256 cột, một khối `<sheetData>` mỗi trang: có test ở đúng biên |
| D2-03 | Trung bình | **Đã sửa và đã kiểm chứng** | Tệp chứng minh 157.768 byte (12.000 trang tính): 400 sau 103 ms với câu "Tệp có quá nhiều trang tính (tối đa 20). ..." (lần 2: im lặng 32,6 giây). Test "D2-03" nay đạt. Biên 20 và 21 trang tính, 64 và 65 thẻ quan hệ: có test |
| D2-04 | Thấp | **Đã sửa và đã kiểm chứng** | Bước xem trước với tên tệp 49 ký tự không dấu cách và hồ sơ đơn vị có tên 47 ký tự: không tràn ngang ở 1440, 768, 390, 320 px. Lượt đo D1-05 và D1-06: 64 phép kiểm, 64 đạt (lần 2: 59 đạt). Xem thêm D3-01 |
| INFO-16 | INFO | Đã sửa (tài liệu), đã đối chiếu `nap-du-lieu-mau.bat` | `docs/HUONG-DAN-CAI-DAT.md:258-277` nay tách hai trường hợp: tệp `.env` vừa được tạo (cổng 3005, xóa `.env` sau khi dọn) và tệp `.env` có từ trước (cổng cũ, không xóa). Còn một chữ chưa chính xác: INFO-24 |
| INFO-17 | INFO | Đã sửa | Mục B4 của `docs/HUONG-DAN-DUNG-THU-DOT-1.md` không còn dòng tiêu đề bảng thừa |
| INFO-18 | INFO | Đã xử lý bằng lớp cô lập | Mọi lượt đọc chạy ngoài luồng chính; lượt nặng nhất còn được nhận không làm luồng chính ngừng trả lời quá 43 ms. Phần còn lại: INFO-22 |
| INFO-19 | INFO | Đã sửa, đã đọc lại (chưa chạy trên Windows) | Bốn tệp `.bat` mở đầu `setlocal DisableDelayedExpansion`; khối so chữ "C" vẫn bật chế độ trễ riêng trong ba dòng rồi trả kết quả ra bằng `endlocal & set` |
| INFO-20 | INFO | Đã ghi vào tài liệu | `docs/HUONG-DAN-CAI-DAT.md:106` dặn không tắt hệ thống khi đang nhập danh sách và nói rõ hậu quả; `ARCHITECTURE.md` mục 16 điểm 15 ghi là giả định |

## L3.3. Phát hiện mới ở lần kiểm 3

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D3-01 | Thấp | `src/styles/bang.css:23-32`; `GIAO-DIEN.md:398` | Trong bảng, chữ ngắn (ngày, địa chỉ mạng, tên đăng nhập, tiêu đề cột) bị ngắt giữa chữ ở 768 đến 1440 px; tài liệu giao diện ghi là không bị | `ui-layout` |
| INFO-21 | INFO | `src/services/doc-tep-xlsx.ts:95-97` | Thông điệp từ luồng phụ không được kiểm kiểu trước khi dùng | `core-lead` |
| INFO-22 | INFO | `src/services/doc-tep-xlsx-quet.ts` (các trần), `src/services/doc-tep-xlsx.ts:78` | Tệp 22 KB nằm trong mọi trần vẫn chiếm bộ đọc đủ 10 giây | `core-lead` |
| INFO-23 | INFO | `src/services/doc-tep-xlsx.ts:38-45`, `:52-67`, `:90-94`; `package.json` (`engines`) | Giới hạn của lớp cô lập | `core-lead`, `backend` |
| INFO-24 | INFO | `docs/HUONG-DAN-CAI-DAT.md:262`, `:165` | Hai chỗ tài liệu chưa chính xác | `ops-docs` |

### D3-01 (Thấp, `ui-layout`): trong bảng, chữ ngắn bị ngắt giữa chữ ở màn hình rộng

- **Tệp, dòng:** `src/styles/bang.css:23-32` (quy tắc `.bang-du-lieu th, .bang-du-lieu td` có `overflow-wrap: anywhere` và `min-width: 0`). Ô được dựng ở `src/components/ui/bang-du-lieu.tsx:115-119`; cột của hai bảng khai ở `src/pages/quan-tri/nhat-ky.tsx:138-144` và `src/pages/quan-tri/tai-khoan.tsx:266`. Tài liệu: `GIAO-DIEN.md:398`.
- **Không phải hồi quy của lượt 3.** `bang.css` không đổi từ bản được kiểm ở lần 2 (mã băm `c543cdcdfd49`). Người kiểm đo trên cùng một lần tải trang với quy tắc mới và với bản mô phỏng quy tắc cũ (trả `.trang`, `.nut`, `.nhan-trang-thai`, `h1` đến `h3` về như lần 2): số chữ bị ngắt bằng nhau, độ rộng cột bằng nhau. Lần 2 người kiểm chỉ đo tràn ngang, không đo vết ngắt, nên đã bỏ sót.
- **Nguyên nhân:** `overflow-wrap: anywhere` làm bề rộng tối thiểu của mọi ô chỉ còn một ký tự. Khi tổng bề rộng tự nhiên của các cột lớn hơn bảng, trình duyệt bóp mọi cột theo tỷ lệ, kể cả cột chỉ có chữ ngắn, rồi ngắt giữa chữ, trong khi cột "Chi tiết" còn thừa chỗ.
- **Tái hiện với dữ liệu mẫu thường** (bản vừa nạp dữ liệu mẫu, nhập tệp mẫu 195 dòng, bốn tài khoản mẫu đăng nhập một lần; Chromium):
  - Nhật ký, 1440 px: 4 tên đăng nhập mẫu (dài không quá 12 ký tự) bị ngắt (cột "Tên đăng nhập" rộng 101 px, cột "Chi tiết" rộng 390 px). 1024 px: 6 chữ. 768 px: 37 chữ, gồm tiêu đề cột "Quyền", ngày dạng `29/12/2026`, địa chỉ mạng `127.0.0.1`, tên đăng nhập.
  - Tài khoản, 768 px: 20 tên đăng nhập bị ngắt (cột rộng 95 px). 1440 và 1024 px: 0.
  - 390 và 320 px (bảng xếp thành thẻ): 0 ở cả hai bảng.
- **Tái hiện khi nhật ký có chuỗi dài hợp lệ** (một tên đăng nhập 50 ký tự, một tên tệp 49 ký tự): Nhật ký ở 1440 px hiện ngày thành `29/12/20` rồi `26 12:55` (cột 80 px), địa chỉ mạng thành `127.0.0.` rồi `1` (cột 65 px), tiêu đề cột thành `Quyề` rồi `n` (cột 56 px), trong khi cột "Chi tiết" rộng 475 px. Bảng Tài khoản ở 1024 px: tên đăng nhập 12 ký tự bị ngắt (cột 110 px).
- **Tác động:** khó đọc; không mất dữ liệu, không tràn ngang, không ảnh hưởng bảo mật. `GIAO-DIEN.md:398` ghi "Số, ngày, nhãn trạng thái và nút không bị ngắt giữa chữ": với nút và nhãn trạng thái thì đúng (đã đo), với ngày trong ô bảng thì chưa đúng.
- **Đề nghị sửa:** giữ `overflow-wrap: anywhere` chỉ ở các ô chứa chuỗi tự do (tên đăng nhập, đơn vị, đối tượng, chi tiết); với tiêu đề cột và các ô có dạng cố định (thời điểm, quyền, địa chỉ mạng) dùng `overflow-wrap: normal` hoặc `white-space: nowrap`; với ô tên đăng nhập đặt bề rộng tối thiểu khoảng 16 ký tự ở bố cục bảng. Sửa xong thì đo lại ở 1440, 1024, 768 px với cả dữ liệu thường và chuỗi 50 ký tự, và sửa câu ở `GIAO-DIEN.md:398` cho khớp.
- **Test:** không có test tự động (bộ test của kho không có trình duyệt). Cách đo: với mỗi chữ không có dấu cách dài dưới 25 ký tự trong vùng nội dung, lấy các khung chữ nhật của chữ đó; chữ nằm trên hơn một dòng là bị ngắt giữa chữ.

### INFO-21 (`core-lead`): thông điệp từ luồng phụ không được kiểm kiểu

`src/services/doc-tep-xlsx.ts:95-97` dùng thẳng thứ luồng phụ gửi về: `'loi' in ket`, `new AppError(ket.loi.code, ket.loi.cau)`, `return ket.dong`. Người kiểm thay luồng phụ bằng một luồng giả gửi thông điệp sai kiểu (ngoài kho mã):

| Luồng phụ gửi | Luồng chính làm gì |
|---|---|
| chuỗi, số | `TypeError` ở dòng 96, thành lỗi 500 |
| `null` | từ chối đúng câu "Không đọc được tệp này. ..." |
| `[]`, `{}` | trả `undefined` như danh sách dòng |
| `{dong: 'x'}`, `{dong: null}`, `{dong: [1,2,3]}` | trả nguyên cho lớp trên, không kiểm |
| `{loi: null}` | `TypeError` |
| `{loi: {}}`, mã lỗi lạ | `AppError` không có mã HTTP |
| `{loi: {code: 'UNAUTHENTICATED'}}` | phản hồi 401 giả |
| câu báo 50 MB | chuyển nguyên, luồng chính chậm 45 ms |
| 2 triệu dòng | luồng bị hủy, từ chối đúng câu (747 ms, 432 MB) |

Muốn gửi được thông điệp như vậy thì phải chạy được mã tùy ý trong luồng phụ; người kiểm không tìm ra tệp nào làm được việc đó, nên đây là phòng thủ nhiều lớp, không phải lỗ hổng đã khai thác được. Kiến trúc 6.5 ghi "luồng chính chỉ nhận về các dòng dạng chuỗi (hoặc mã lỗi kèm câu báo)": nên kiểm đúng như vậy. Đề nghị: chỉ nhận `{loi: {code: 'FILE_INVALID', cau: chuỗi ngắn}}` hoặc `{dong: mảng tối đa 2.000 phần tử, mỗi phần tử có soDong là số nguyên và sáu trường là chuỗi tối đa 1.000 ký tự hoặc null}`; mọi thứ khác coi như không đọc được tệp.

### INFO-22 (`core-lead`): tệp trong mọi trần vẫn chiếm bộ đọc đủ 10 giây

Tệp 22.503 byte: 199.000 ô cùng trỏ tới một chuỗi dùng chung dài 3 MB toàn dấu cách (thư viện cắt khoảng trắng lại từ đầu cho từng ô). Tệp qua mọi trần của bộ quét; luồng phụ bị hủy ở giây thứ 10; người tải nhận 400 "Không đọc được tệp này. ..." sau 10.022 ms. Trong 10 giây đó: máy chủ thật không ngừng trả lời quá 9 ms; lượt tải tệp khác nhận 429 sau 3 ms; bộ nhớ đỉnh 224 MB; sau đó tệp tốt đọc bình thường. Chỉ Quản trị tải được tệp. Hậu quả có trần và đúng thiết kế. Nếu muốn giảm: giới hạn độ dài một chuỗi dùng chung, hoặc tích (số ô × độ dài chuỗi dài nhất). Có test giữ hành vi này: `tests/tep-doc-hai-3.test.ts`, nhóm "Lớp cô lập".

### INFO-23 (`core-lead`, `backend`): giới hạn của lớp cô lập

1. **Lớp canh bộ nhớ cần Node 22.16 trở lên.** `src/services/doc-tep-xlsx.ts:56` bỏ qua việc canh khi `worker.getHeapStatistics` không có (Node 22.0 đến 22.15). `package.json` ghi `engines.node ">=22"` và bốn tệp `.bat` chỉ kiểm số phiên bản chính là 22. Trên bản Node cũ đó, nếu máy chủ lại chạy với `NODE_OPTIONS=--max-old-space-size`, chỉ còn trần 10 giây. Người kiểm chưa chạy trên Node cũ (máy thử có 22.24.0). Đề nghị nâng `engines` và phép kiểm trong `.bat` lên 22.16, hoặc ghi rõ trong hướng dẫn cài đặt.
2. **Bộ nhớ ngoài vùng nhớ chính của V8 không bị canh.** `resourceLimits` và lớp canh chỉ thấy vùng nhớ chính. Khi vô hiệu bộ quét, tệp nén khai 1.500 MB làm bộ nhớ tiến trình lên 1.685 MB trong 6,4 giây rồi mới bị từ chối (tiến trình vẫn sống). Với bộ quét thật, tệp này bị từ chối sau khoảng 70 ms vì kích thước khai trong mục lục ZIP, bộ nhớ 65 MB. Tức là ở điểm này lớp bộ quét mới là lớp chặn.
3. **Trần 10 giây không ngắt được một thao tác đơn rất dài trong mã gốc của Node.** Luồng giả cấp phát một mảng 120 triệu phần tử trong một lệnh: mất 31,4 giây mới bị hủy, bộ nhớ đỉnh 9,8 GB, tiến trình vẫn sống trên máy 16 GB. Luồng giả cấp phát `Buffer` liên tục: tiến trình thử bị hệ điều hành dừng. Cả hai cần chạy được mã tùy ý trong luồng phụ. Với tệp, người kiểm không gây được: chỗ thư viện cấp phát theo số lấy từ tệp là bảng đặc theo số dòng và số cột, và bảng này được dựng dần nên lớp canh bộ nhớ chặn được (đã đo với bộ quét bị vô hiệu, ô ở cột và dòng thứ 4 tỷ: từ chối sau dưới 1 giây ở khoảng 440 MB, mục L3.4); kích thước mục ZIP thì bộ quét đã ghi lại theo số thật, tối đa 6 MB mỗi mục.
4. **Luồng phụ không phải hộp cát.** Nó nhận `env: {}`, `execArgv: []`, chỉ nhận byte của tệp (đã đo: trong luồng phụ `process.env` rỗng dù tiến trình cha có biến giống bí mật). Nhưng nó vẫn ở cùng tiến trình: nếu có lỗi cho phép chạy mã tùy ý trong thư viện đọc Excel thì mã đó vẫn đọc được tệp trên đĩa. Lớp cô lập chống treo và hết bộ nhớ, không chống chiếm quyền.

### INFO-24 (`ops-docs`): hai chỗ tài liệu chưa chính xác

1. `docs/HUONG-DAN-CAI-DAT.md:262` bảo "xem dòng cuối cùng hiện **trước** câu "Go C roi nhan Enter..."". Theo `nap-du-lieu-mau.bat`, câu hỏi nằm ở dòng 16, còn hai dòng dùng để nhận biết ("Thu muc nay la BAN THU..." ở dòng 28, "Da co tep .env..." ở dòng 33) chỉ hiện **sau** khi đã gõ C. Nên sửa thành "xem dòng hiện ngay sau khi gõ C".
2. `docs/HUONG-DAN-CAI-DAT.md:165` nêu ba giới hạn (10.000 dòng, 256 cột, 20 trang tính) nhưng không nêu trần thứ tư: tổng của (dòng lớn nhất × cột lớn nhất) qua mọi trang tính không quá 200.000. Ví dụ tệp có thêm một trang 1.000 dòng × 250 cột vẫn bị từ chối dù nằm trong ba giới hạn đã nêu. Câu báo hiện ra khi đó đã chỉ đúng cách xử lý (xóa trang tính không cần), nên chỉ cần thêm nửa câu.

Phần còn lại của hai hướng dẫn: 53 câu thông báo và tên nút được trích, 44 câu có đúng nguyên văn trong mã, 7 câu khớp theo mẫu có tham số, 2 chỗ là thông báo của Windows (`Terminate batch job (Y/N)?`). Sáu câu báo mới của bộ đọc tệp và ba giới hạn trong tài liệu khớp từng chữ với `src/services/doc-tep-xlsx.ts`, `doc-tep-xlsx-luong.ts`, `doc-tep-xlsx-quet.ts`.

## L3.4. Lớp cô lập: kiểm độc lập với bộ quét

**Cách kiểm.** Ngoài kho mã, người kiểm gói mã luồng chính thật (`doc-tep-xlsx.ts`) và mã luồng phụ thật (`doc-tep-xlsx-luong.ts`) bằng esbuild, thay riêng bộ quét (`doc-tep-xlsx-quet.ts`) bằng một bản không làm gì, để mọi tệp đi thẳng vào thư viện đọc Excel. Mỗi lượt đo: thời gian tới lúc có kết quả, thời gian dài nhất luồng chính không chạy được việc khác (đo bằng một đồng hồ lặp trong luồng chính), bộ nhớ đỉnh của tiến trình (`VmHWM`), số luồng trước và sau, và đọc một tệp tốt sau cùng. Chạy hai lần: không có `NODE_OPTIONS`, và có `NODE_OPTIONS=--max-old-space-size=8192`. Máy thử: 4 nhân, 16 GB, Node 22.24.0, Linux.

**Bộ quét bị vô hiệu, tệp độc hại của lần 2 đi thẳng vào thư viện** (11 tệp):

| Tệp | Kết quả | Thời gian | Bộ nhớ đỉnh |
|---|---|---|---|
| D2-01 (ô che ở dòng 1.048.576, cột XFD) | từ chối, câu "Không đọc được tệp này" | 1.032 ms | 436 MB |
| D2-02 (300 khối `<sheetData>`) | từ chối, hết 10 giây | 10.063 ms | 396 MB |
| 40 trang tính có dòng ở xa | từ chối | 727 ms | 459 MB |
| D2-03 (12.000 trang tính) | từ chối, hết 10 giây | 10.010 ms | 204 MB |
| Mục khai 29 MB | từ chối | 1.641 ms | 491 MB |
| Cả 11 tệp | đều là một lần từ chối (400); tiến trình sống; tệp tốt đọc được ngay sau | nhiều nhất 10.063 ms | nhiều nhất 491 MB |

- Luồng chính không chạy được việc khác lâu nhất: **20 ms**. Số luồng sau lượt đầu và sau lượt cuối: 11 và 11.
- Có `NODE_OPTIONS=--max-old-space-size=8192`: cùng kết quả; nhiều nhất 10.026 ms; luồng chính im lâu nhất 19 ms; bộ nhớ đỉnh nhiều nhất 473 MB.
- **Tệp nén khổng lồ, bộ quét bị vô hiệu:** khai 30 MB: 746 ms, 413 MB. 400 MB: 2.436 ms, 932 MB. 1.500 MB: 6.406 ms, 1.685 MB. Cả ba bị từ chối, tiến trình sống, tệp tốt đọc được sau đó (xem INFO-23 điểm 2).
- **Một ô ở rất xa, bộ quét bị vô hiệu** (tệp 1,8 KB; tiến trình thử bị giới hạn vùng địa chỉ để phép đo không ảnh hưởng tiến trình khác): ô ở cột thứ 4 triệu: vẫn được đọc, 449 ms, 245 MB. Ô ở dòng thứ 4 triệu; ở cột và dòng thứ 20 triệu, 300 triệu, 4 tỷ: đều bị từ chối sau 0,7 đến 1,0 giây, bộ nhớ đỉnh 413 đến 464 MB, luồng chính im lâu nhất 25 ms, tệp tốt đọc được ngay sau; có `NODE_OPTIONS=--max-old-space-size=8192` cũng vậy (đo với 20 triệu và 4 tỷ). Bảng đặc của thư viện được dựng dần nên lớp canh bộ nhớ chặn được, số trong tệp lớn tới đâu cũng thế.
- **20 tệp độc hại liên tiếp rồi một tệp tốt** (bộ quét bị vô hiệu, cả hai chế độ bộ nhớ): 20 lần từ chối; tệp tốt đọc xong sau 75 đến 78 ms; số luồng không tăng; bộ nhớ đỉnh 425 đến 505 MB, không cộng dồn; cờ "đang bận" không kẹt.

**Luồng phụ bị thay bằng luồng giả chạy mã tùy ý** (mạnh hơn mọi thứ một tệp làm được; để đo riêng trần thời gian, lớp canh bộ nhớ và cách dọn luồng):

| Luồng giả làm gì | Kết quả ở luồng chính |
|---|---|
| Vòng lặp vô hạn | hủy sau 10.011 ms, từ chối đúng câu |
| Biểu thức chính quy treo | hủy sau 10.011 ms |
| Không bao giờ trả lời | hủy sau 10.006 ms |
| Vòng lặp nhồi mảng | hủy sau 527 ms ở 393 MB (có `NODE_OPTIONS`: 1.272 ms, 458 MB) |
| Vòng lặp nhồi chuỗi | hủy sau 1,0 đến 1,3 giây ở 417 đến 457 MB |
| Vòng lặp nhồi `Map` | hủy sau 1,5 giây ở 517 MB |
| Nối chuỗi gấp đôi | hủy sau 854 ms ở 1,1 GB |
| Ném lỗi, lời hứa bị từ chối không ai bắt, `process.exit(0)`, `process.exit(1)` | từ chối đúng câu sau khoảng 45 ms |
| Trả lời rồi lặp vô hạn | nhận kết quả, luồng bị hủy ngay |
| Gửi dồn rất nhiều thông điệp | chỉ thông điệp đầu được dùng |
| Lượt gọi thứ hai trong lúc luồng treo 10 giây | 429 sau 0 ms; sau đó cờ được nhả, lượt kế tiếp chạy bình thường |

Trong mọi dòng trên, luồng chính không im quá 19 ms và tiến trình còn sống. Hai trường hợp lớp cô lập **không** giữ được trần ghi ở INFO-23 điểm 3.

**Tệp nặng nằm trong mọi trần, qua bộ đọc thật (cả hai lớp):** 590.000 ô chỉ có định dạng: 937 ms. 200.000 ô số: 615 ms. 500 mã định dạng số: 2.450 ms; 500 mã × 199.000 ô: 3.367 ms. 1,15 triệu thẻ `<xf/>`: 873 ms, thêm 178 MB. 6 MB chữ viết bằng thực thể: thêm 315 MB. Chuỗi dùng chung toàn dấu cách × 20.000 đến 199.000 ô: bị hủy ở giây thứ 10 (INFO-22). Luồng chính im lâu nhất 17 ms trong mọi trường hợp.

**Kết luận về mức độ kiểm độc lập:** lớp cô lập đã được chứng minh là tự nó (không cần bộ quét) biến mọi tệp XML độc hại đã biết và tệp nén tới 1,5 GB thành một lần từ chối, không làm luồng chính ngừng trả lời và không làm chết tiến trình, ở cả hai chế độ bộ nhớ. Nó chưa được chứng minh, và theo đo đạc là không đủ, cho hai kiểu tiêu tốn chỉ mã tùy ý mới gây được (INFO-23).

## L3.5. Bộ quét so với thư viện đọc Excel

- **Đọc mã cạnh nhau** (`src/services/doc-tep-xlsx-quet.ts` với mã `read-excel-file` 9.3.33 và bộ phân tích XML của nó trong `node_modules`): tìm cuối thẻ (cả hai cùng bỏ qua đoạn trong dấu nháy); lệnh xử lý; khoảng trắng giữa thuộc tính (thư viện nhận cả ký tự tab dọc và sang trang, bộ quét từ chối); tiền tố tên (thư viện cắt tới sau dấu hai chấm đầu, bộ quét từ chối tên có hai dấu hai chấm); số dòng (thư viện dùng `Number()` nên nhận `1e6`, `0x10`, bộ quét chỉ nhận số thập phân không có số 0 đứng đầu); thẻ ô tự đóng (thư viện không bao giờ lấy giá trị từ thẻ này); thẻ `<dimension>` (thư viện bỏ qua). Ở mọi điểm, bộ quét chặt hơn hoặc bằng thư viện. Không thấy chỗ nào thư viện dựng bảng theo số mà bộ quét không thấy.
- **Sinh ngẫu nhiên có đối chiếu:** 363.000 trang tính ghép từ các mảnh hợp lệ và mảnh lạ; khoảng 11.000 trang qua được bộ quét; **0 trang** làm thư viện dựng quá 10.000 dòng hoặc 256 cột, hay chạy quá 1,5 giây. Khoảng 2.750 trang qua bộ quét rồi bị thư viện báo lỗi: thành lần từ chối bình thường.
- **Hai quyết định `core-lead` tự đưa ra, người kiểm đánh giá độc lập:**
  1. *Mục thư viện không cần (docProps, theme, customXml...) bị bỏ, không quét.* Hợp lý: sau khi quét, tệp được đóng gói lại chỉ gồm các mục đã quét, nên thư viện không thể nhìn thấy các mục bị bỏ. Có test: các mục đó chứa `DOCTYPE`, chú thích, lệnh xử lý, ô ở rất xa thì tệp vẫn được nhận và đọc xong trong dưới 2 giây.
  2. *Ô chỉ có định dạng (thẻ tự đóng) không tính vào số cột.* Hợp lý: thư viện không lấy giá trị từ thẻ tự đóng nên bảng không rộng ra; bộ quét vẫn theo dõi vị trí của thẻ đó để tính cột cho ô đứng sau (có test: thẻ tự đóng ở cột `XFC` đẩy ô kế tiếp ra ngoài trần thì bị từ chối; ô `XFD` có thẻ đóng riêng thì bị từ chối; 2.000 dòng ô tự đóng ở cột `XFD` được nhận trong dưới 2 giây).
- **Các dạng `core-lead` chặn thêm ngoài danh sách của kiến trúc** (`row` lồng nhau, `c` ngoài `row`, `row` trong `mc:AlternateContent`, số dòng hay cột lùi hoặc lặp, số dòng ở ô khác số ở thẻ `row`, `x:r` trùng `r`, thực thể trong địa chỉ ô, thẻ đóng lệch, dấu `<` trong thẻ, tệp quan hệ trỏ tới mục không có): mỗi dạng có test khẳng định bị từ chối, và có test đối chứng rằng dạng viết thường của Excel (nhiều thuộc tính, tiền tố tên, dòng và ô không ghi địa chỉ, dấu `>` và dấu nháy trong chữ, có hoặc không có dòng khai báo, có BOM, trang tính rỗng, `mc:AlternateContent` sau bảng) vẫn được nhận.

## L3.6. Đầu cuối trên bản gói và đường biên giữa hai luồng

Máy chủ của người kiểm: `npm run build` rồi `node dist/server/index.js`, cổng 3106, CSDL tạm ngoài kho. Bản dựng lại có mã băm trùng bản Leader đã dựng (`dist/server/index.js` `24d00d0b72a1`, `dist/server/doc-tep-xlsx-luong.js` `d05578e0b0e5`). Đo qua HTTP: đăng nhập Quản trị, tải tệp, đồng thời hỏi `/api/he-thong/trang-thai` mỗi 50 ms và đọc bộ nhớ, số luồng của tiến trình máy chủ.

| Tệp tải lên | Phản hồi | Thời gian | Lần 2 |
|---|---|---|---|
| D2-01, 1.593 byte | 400, "Tệp Excel bị hỏng, không đọc được. ..." | 98 ms | im lặng 36,6 giây rồi tiến trình chết |
| D2-02, 1.623 byte | 400, "Tệp có dòng hoặc cột nằm quá xa bảng danh sách. ..." | 97 ms | im lặng 14,1 giây |
| D2-03, 157.768 byte | 400, "Tệp có quá nhiều trang tính (tối đa 20). ..." | 103 ms | im lặng 32,6 giây |
| 40 trang tính có dòng ở xa | 400, câu quá nhiều trang tính | 92 ms | |
| Mục khai 29 MB; tệp nén khai 400 MB | 400, "Nội dung tệp Excel quá lớn. ..." | khoảng 90 ms | |
| Tệp 22 KB trong mọi trần, thư viện đọc quá lâu | 400, "Không đọc được tệp này. ..." | 10.022 ms | |
| Tệp nặng còn được nhận | 201 | 2,9 giây | |

- Máy chủ im lâu nhất trong các lượt từ chối nhanh: 6 ms; trong lượt 10 giây: 9 ms; trong lượt nặng được nhận: 43 ms. Bộ nhớ đỉnh 148 MB (lượt 10 giây: 224 MB). Số luồng 11 trước và sau. Tệp tốt trước và sau đều 201.
- Lượt tải chồng lên lượt đang đọc: **429** `RATE_LIMITED`, "Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.", sau 3 ms.
- 20 tệp xấu liên tiếp rồi một tệp tốt: 20 lần 400 rồi 201; số luồng 11; bộ nhớ khoảng 160 MB; không lượt hỏi trạng thái nào hỏng.
- Máy chủ bật với `NODE_OPTIONS=--max-old-space-size=8192`: cùng kết quả (lượt chậm 10.018 ms rồi 400; 429 sau 5 ms; im lâu nhất 7 ms; bộ nhớ đỉnh 240 MB).
- Log máy chủ ở mọi lượt trên: không có dòng mức lỗi.
- **Thiếu tệp `doc-tep-xlsx-luong.js`** (bản sao bản gói ngoài kho, bỏ tệp này): tải tệp nhận **500** `INTERNAL_ERROR`, "Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị."; phản hồi không có đường dẫn; log máy chủ có một dòng mức lỗi "Lỗi không xác định" kèm mã `MODULE_NOT_FOUND` và đường dẫn tệp thiếu (chỉ trong log); lượt tải thứ hai cũng 500 (cờ không kẹt); máy chủ sống, số luồng 11. `chay.bat:9` nay không cho chạy khi thiếu tệp này.
- **Bản gói không cần gói phát triển:** bản sao ngoài kho với `node_modules` đã bỏ mọi gói trong `devDependencies` (gồm esbuild, tsx, vite, vitest, typescript): tệp tốt 201 (216 ms), tệp D2-01 400 (104 ms), tệp chậm 400 (10.022 ms), tệp tốt 201.
- **Chạy từ mã nguồn** (`tsx src/api/server.ts`, tức phần API của `npm run dev`, không bật chế độ theo dõi tệp): tệp mẫu 195 dòng 201 (275 ms, gồm cả lần gói luồng phụ đầu tiên), tệp D2-02 400 (75 ms), tệp 2.000 dòng 201 (296 ms). Ba cách chạy kiến trúc yêu cầu (dev, test, start) đều đã chạy.
- **Lỗi nghiệp vụ từ luồng phụ về đúng mã và câu:** thiếu cột, lặp cột, quá 2.000 dòng dữ liệu, không có dòng dữ liệu: các test có từ lần 1 (`nhap-danh-sach.test.ts`, so nguyên văn câu báo) vẫn đạt qua API; các câu từ chối của bộ quét được so nguyên văn ở ba tệp `tep-doc-hai*.test.ts`.
- **Không có dữ liệu ngoài tệp vào luồng phụ:** `new Worker` nhận `env: {}`, `execArgv: []`, `workerData` chỉ là byte của tệp (`src/services/doc-tep-xlsx.ts:38-45`); đo trong luồng giả: `process.env` không có khóa nào dù tiến trình cha có biến giống bí mật và `NODE_OPTIONS`. Mã luồng phụ và bộ quét chỉ nhập `node:worker_threads`, `node:util`, `node:zlib`, `read-excel-file/node` và bốn tệp thuần của `src/core` (có test tĩnh giữ danh sách này): không CSDL, không cấu hình, không phiên.
- **Thông điệp trả về có được kiểm kiểu không:** không (INFO-21).

## L3.7. Tệp hợp lệ và ba điều kiện "Đạt khi"

| Tệp | Ghi bằng | Kết quả xem trước (qua API thật) | Thời gian |
|---|---|---|---|
| Tệp thật của Ban, 195 dòng | openpyxl 3.1.5 (theo thông tin trong tệp), 4 trang tính | 192 "Sẽ tạo", 0 "Đã có", 3 "Không cấp", 0 "Lỗi" | 198 ms |
| Tệp thật của Ban, lưu lại bằng LibreOffice | LibreOffice 24.2.7.2 | 192, 0, 3, 0 | 171 ms |
| Tệp mẫu 195 dòng | `write-excel-file` | 192, 0, 3, 0 | 221 ms |
| Tệp mẫu 2.000 dòng | `write-excel-file` | 2.000 "Sẽ tạo" | 337 ms |
| Tệp mẫu có ô chỉ định dạng ngoài bảng, ô gộp, ngày, trang thứ hai có công thức | openpyxl 3.1.5 | 193, 0, 2, 0 | 185 ms |
| Tệp mẫu có kiểm dữ liệu nhập, chú thích ô, trang biểu đồ | xlsxwriter 3.3.5 | 193, 0, 2, 0 | 161 ms |
| Tệp mẫu 195 dòng, lưu lại bằng LibreOffice | LibreOffice 24.2.7.2 | 192, 0, 3, 0 | 172 ms |
| Tệp openpyxl ở trên, lưu lại bằng LibreOffice | LibreOffice 24.2.7.2 | 193, 0, 2, 0 | 184 ms |
| Tệp CSV 60 dòng đổi sang `.xlsx` | LibreOffice 24.2.7.2 | 52 "Sẽ tạo", 5 "Không cấp", 3 "Lỗi" | 146 ms |

Ba dòng "Lỗi" ở tệp cuối là đúng: dữ liệu thử của người kiểm dùng lại ba tên đơn vị mẫu đã có trong hệ thống với tên đăng nhập khác (lỗi `TRUNG_TEN_DON_VI`), không phải lỗi đọc tệp. Các công cụ trên là công cụ có sẵn của máy thử, không cài vào kho. Trong mọi lượt, máy chủ không im quá 61 ms.

**Ba điều kiện "Đạt khi", đo lại:**

| Điều kiện | Kết quả | Số đo lần 3 |
|---|---|---|
| 1. Nhập được file 192 tài khoản | **Đạt** | Tệp thật của Ban qua giao diện, CSDL tạm mới chỉ có `quantri`: đọc 195 dòng; "Sẽ tạo" 192, "Đã có" 0, "Không cấp" 3, "Lỗi" 0; hiện "Đã tạo 192 tài khoản."; tệp Word 192 phiếu, 192 tên đăng nhập khác nhau, 192 mật khẩu tạm khác nhau; hệ thống có 192 tài khoản đơn vị và 192 đơn vị. Xem trước 360 ms, tạo 1.381 ms, tải phiếu 216 ms; từ lúc chọn tệp đến lúc có tệp phiếu 2,0 giây. Nhập lại cùng tệp: 0 "Sẽ tạo", 192 "Đã có". `nghiem-thu-192.test.ts` 10 trên 10 |
| 2. Đơn vị A không mở được dữ liệu của đơn vị B | **Đạt** | Trên dữ liệu thật: A gõ thẳng địa chỉ hồ sơ của B thì không thấy dữ liệu của B; API hồ sơ của B trả 404 không kèm tên B; API danh sách trả 403; A chỉ nhận hồ sơ của chính mình. Lượt bốn quyền trên dữ liệu mẫu đạt. `phan-quyen.test.ts` 134 trên 134 |
| 3. Sai 5 lần bị khóa 15 phút | **Đạt** | Sau lần sai thứ 5: tạm khóa, còn 15,00 phút; gõ đúng mật khẩu vẫn không vào và không kéo dài thời gian khóa; câu báo "Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút."; nhật ký có 5 dòng sai mật khẩu và 1 dòng bị từ chối vì tạm khóa; quản trị mở khóa được. `khoa-dang-nhap.test.ts` 28 trên 28 |

CSDL tạm có dữ liệu thật, log máy chủ, tệp phiếu và bản lưu lại bằng LibreOffice của tệp thật đã xóa ngay sau khi đo. Báo cáo chỉ ghi số đếm.

## L3.8. Bố cục (D2-04 và rà hồi quy quy tắc ngắt chữ)

Mã đã đọc: `src/styles/khung.css:160-172` (`.trang` có `overflow-wrap: anywhere`; con trực tiếp co được tới 0), `src/styles/nen.css:35` (`h1` đến `h3`), `src/styles/nut.css:4` và `src/styles/trang-thai.css:5` (`overflow-wrap: normal` cho nút và nhãn trạng thái), `GIAO-DIEN.md:398`.

- **D2-04:** bước xem trước với tên tệp 49 ký tự và tên đơn vị 47 ký tự không dấu cách; trang kết quả nhập; hồ sơ đơn vị tên 47 ký tự; bảng Tài khoản, Nhật ký, khối mật khẩu tạm, đổi mật khẩu bắt buộc, Tổng quan, Tài khoản của tôi với tên đăng nhập 50 ký tự: không tràn ngang, không phần tử nào lòi ra ngoài khung, ở 1440, 768, 390, 320 px (44 phép đo, 44 đạt; cả lượt 64 trên 64 gồm viền tiêu điểm D1-05).
- **Chữ ngắn có bị ngắt giữa chữ không** (16 trạng thái trang × 5 bề rộng 1440, 1024, 768, 390, 320 = 80 lần đo; mỗi lần xét mọi chữ không dấu cách dưới 25 ký tự):
  - Nút (tới 48 nút mỗi trang) và nhãn trạng thái (tới 54 nhãn mỗi trang): **0 chữ bị ngắt** ở mọi bề rộng; không nút nào hẹp dưới 44 px hay cao bất thường.
  - Ngoài bảng (tiêu đề, khối thông tin, biểu mẫu, hộp xác nhận, trang chính của bốn vai, Tài khoản của tôi, bước chọn tệp, bước xem trước 195 dòng): **0 chữ bị ngắt** ở mọi bề rộng.
  - 390 và 320 px: **0 chữ bị ngắt** ở mọi trang, kể cả hai bảng.
  - Trong ô bảng Tài khoản và Nhật ký ở 768 đến 1440 px: **có chữ ngắn bị ngắt** (D3-01).
  - Ô số (`.o-so`) và số bấm được (`.so-bam`): các trang của đợt 1 chưa có phần tử nào thuộc hai loại này để đo.
- **Độ rộng cột bảng Tài khoản và Nhật ký**, so quy tắc mới với bản mô phỏng quy tắc cũ trên cùng một lần tải trang: 1440 và 1024 px lệch 0 px ở mọi cột của cả hai bảng; 768 px: bảng Nhật ký lệch 0 px, bảng Tài khoản lệch nhiều nhất 4 px (cột Trạng thái và cột Thao tác rộng thêm 2 đến 3 px, hai cột chữ hẹp đi 2 đến 4 px). Không có thay đổi bất thường.
- Lượt giao diện theo `GIAO-DIEN.md` mục 19: 134 trên 134. Bàn phím, tiêu điểm, in: 52 trên 52.

## L3.9. Bốn tệp `.bat` (đọc mã, chưa chạy trên Windows)

- Cả bốn tệp: chỉ ký tự ASCII, mọi dòng kết thúc CRLF, dòng 1 `@echo off`, dòng 2 `setlocal DisableDelayedExpansion`, dòng 3 `cd /d "%~dp0" || goto loi_thu_muc`.
- `chay.bat:8-10`: thiếu `dist\server\index.js`, thiếu `dist\server\doc-tep-xlsx-luong.js` hoặc thiếu `node_modules` thì báo chưa cài đặt và dừng với mã 1.
- `dat-lai-quan-tri.bat:13-20` và `nap-du-lieu-mau.bat:15-22`: xóa biến trả lời trước khi hỏi; bật `EnableDelayedExpansion` chỉ trong ba dòng để so bằng `!TRA_LOI!` (dấu nháy hay ký tự lạ gõ vào không làm hỏng lệnh); `endlocal & set "DONG_Y=%DONG_Y%"` đưa kết quả ra ngoài đúng cách; không dòng nào trong khối đó dùng đường dẫn.
- `nap-du-lieu-mau.bat:23-33` và `:59-70`: chỉ tạo `.env` khi chưa có; nạp hỏng thì chỉ xóa `.env` do chính lượt này tạo.
- Các dòng chữ của `.bat` được trích trong hướng dẫn cài đặt khớp nguyên văn (trừ điểm 1 của INFO-24 về thứ tự hiện).

## L3.10. Test tự động

- **Lệnh:** `npm test` (đứng trong `nq04/`). Kiểm kiểu: `npx tsc --noEmit` (thoát 0, gồm cả `tests/`). `npm run build`: thoát 0.
- **Trước khi người kiểm sửa test** (mã lượt 3 đã đóng băng): 603 test, 593 đạt, 10 hỏng, đúng 10 test `core-lead` đã nêu. Bảy test D2-01, D2-02, D2-03 hỏng có chủ ý ở lần 2 nay đạt mà không sửa gì.
- **Kết quả lần chạy cuối:** 20 tệp test, **694 test: 694 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0. Chạy hai lần, cùng kết quả: 147 và 152 giây; lần sau chạy khi phần "Lần kiểm 3" của báo cáo này đã có trong kho.
- Bộ test không dùng `du-lieu/`, không cần tệp thật của Ban, không để lại tệp trong kho (danh sách tệp của kho và mã băm `du-lieu/nq04.db` trước và sau lần chạy cuối: không đổi). Mật khẩu dùng trong test sinh ngẫu nhiên lúc chạy.

**Mười test đòi hành vi cũ: quyết định từng test** (đối chiếu `ARCHITECTURE.md` mục 6.5 bản mới; không test nào bị bỏ, không test nào bị nới để che lỗi):

| Test | Vì sao hỏng | Quyết định |
|---|---|---|
| `tep-doc-hai.test.ts`, nhóm "Ô nằm rất xa bảng", 4 test | So nguyên văn câu "quá xa" cũ | Đổi câu mong đợi sang câu mới của kiến trúc. Điều kiện từ chối giữ nguyên |
| `tep-doc-hai-2.test.ts`: "đúng 200.000 ô ... thêm một cột thì từ chối"; "đối chứng: tệp bị từ chối cũng trả lời bình thường" | So nguyên văn câu "quá xa" cũ | Đổi câu mong đợi sang câu mới |
| `tep-doc-hai-2.test.ts`: "một trang tính giải nén ra đúng 6 MB vẫn được đọc" (và test cặp "6 MB + 1 byte") | Test độn cho đủ 6 MB bằng chú thích XML; chú thích nay bị từ chối theo thiết kế | Độn bằng khoảng trắng. Vẫn kiểm đúng biên 6 MB: đúng 6 MB được đọc, thêm 1 byte bị từ chối |
| `tep-doc-hai-2.test.ts`: "trường hợp nặng nhất còn được nhận (gần 6 MB toàn dòng trống)" | 990.000 dòng trống vượt trần 10.000 dòng | Thay bằng hai test: tệp đó nay **bị từ chối** với câu "quá xa" trong dưới 3 giây; và trường hợp nặng nhất về kích thước còn được nhận (gần 6 MB, 590.000 ô chỉ có định dạng trên một dòng) đọc xong trong dưới 10 giây |
| `tep-doc-hai-2.test.ts`: "trang tính phụ 400 dòng × 400 cột" | 400 cột vượt trần 256 cột | Thay bằng 700 dòng × 250 cột (175.000 ô) được nhận; hai trang như vậy (350.000 ô) bị từ chối. Vẫn kiểm trần 200.000 ô tính chung cho mọi trang |
| `tep-doc-hai-2.test.ts`: "500 mã định dạng số ... dưới 15 giây" | 500 ô trên một dòng vượt trần 256 cột | Trải 500 ô ra hai dòng 250 ô; hạn rút từ 15 xuống 9 giây (dưới trần 10 giây của luồng phụ) |

**Tệp test mới `tests/tep-doc-hai-3.test.ts` (90 test):**

| Nhóm | Số test | Nội dung |
|---|---|---|
| Dạng viết lạ → từ chối, không đoán | 62 | 52 dạng trong trang tính (lệnh xử lý, chú thích, `CDATA`, `ENTITY`, khoảng trắng quanh dấu bằng, nháy đơn, thuộc tính dính nhau, không giá trị, không nháy, lặp tên, `x:r`, `xmlns:x:r`, tab dọc, sang trang, `row` và `c` lồng nhau hay đặt sai chỗ, số dòng và cột lùi hay lặp, số dòng ở ô khác thẻ `row`, thẻ đóng lệch, dấu `<` trong thẻ, tên hai tiền tố, số dòng `3.0`, `1e6`, `0x10`, có khoảng trắng, `03`, `0`, rỗng, thực thể; địa chỉ ô sai); 9 dạng ngoài bảng (hai khối `sheetData`, khối thứ hai tự đóng, `sheetData` sai chỗ, ô hay dòng sau khối dữ liệu, lệnh xử lý trước gốc, dòng khai báo sai chỗ, gốc không đóng, thẻ cuối bị cắt); dạng lạ trong sổ, tệp quan hệ, kiểu, chuỗi dùng chung |
| Dạng viết bình thường vẫn được nhận | 8 | Kể ở L3.5 |
| Các trần mới, ở đúng biên | 11 | Dòng 10.000 và 10.001; 9.998 và 9.999 dòng không ghi số; dòng không ghi số có ô đầu `A10001`; cột `IV` và `IW`; 256 và 257 ô liền nhau; thẻ tự đóng; 20 và 21 trang tính; 64 và 65 thẻ quan hệ; 20.000 trang tính khai báo bị từ chối trong dưới 2 giây |
| Trang tính ở đường dẫn khác thường | 3 | Đích tuyệt đối vẫn bị quét; đích viết bằng nháy đơn, thực thể, `../` trỏ tới trang có ô ở xa: từ chối trong dưới 2 giây; đích không có: từ chối |
| Lớp cô lập qua API thật | 3 | Tệp 22 KB chiếm đủ 10 giây: trong lúc đó 5 lượt `GET /api/auth/me` đều dưới 1 giây, lượt tải chồng nhận 429, vòng sự kiện không trễ quá 1 giây, không lô nào được tạo, sau đó tệp tốt 201; 20 tệp xấu rồi một tệp tốt; số luồng không tăng sau 30 lượt đọc (chỉ chạy trên Linux) |
| Đường biên, kiểm tĩnh | 3 | Tùy chọn của `new Worker` (`env: {}`, `execArgv: []`, `resourceLimits`, `workerData`), trần 10 giây, `terminate()` trong `finally`; danh sách nhập của mã luồng phụ và bộ quét; `build:server` có hai đầu ra; `chay.bat` kiểm tệp luồng phụ |

| Tệp test | Số test |
|---|---|
| `phan-quyen.test.ts` | 134 |
| `tep-doc-hai-3.test.ts` | 90 (mới) |
| `phien-csrf.test.ts` | 58 |
| `mat-khau.test.ts` | 46 |
| `core-chuan-hoa.test.ts` | 39 |
| `nhap-danh-sach.test.ts` | 39 |
| `tep-doc-hai.test.ts` | 37 (đổi câu mong đợi ở 4 test) |
| `quet-tinh.test.ts` | 34 |
| `tep-doc-hai-2.test.ts` | 30 (29 ở lần 2; sửa như bảng trên) |
| `khoa-dang-nhap.test.ts` | 28 |
| `quan-tri-tai-khoan.test.ts` | 28 |
| `nhat-ky.test.ts` | 25 |
| `du-lieu-vao.test.ts` | 20 |
| `du-lieu-mau.test.ts` | 17 |
| `header.test.ts` | 16 |
| `phieu-giao.test.ts` | 15 |
| `lenh-may-chu.test.ts` | 12 |
| `bi-mat.test.ts` | 11 |
| `nghiem-thu-192.test.ts` | 10 |
| `tat-may-chu.test.ts` | 5 |

Mười bảy tệp không nêu thay đổi là không đổi so với lần 2.

## L3.11. Trình duyệt (Chromium, máy chủ thật của người kiểm, CSDL tạm ngoài kho mã)

| Lượt | Số phép kiểm | Kết quả |
|---|---|---|
| Bốn quyền (hồi quy) | 115 | 113 đạt. 2 dòng còn lại là báo nhầm của kịch bản kiểm đã biết từ lần 1 (biểu thức so khớp bắt nhầm khóa `"taiKhoan":null`); đã gọi lại API bằng hai vai Lãnh đạo và Thẩm định: trường này là `null` ở cả 100 đơn vị. 0 vi phạm CSP, 0 lỗi trang, không gọi ra ngoài ở cả năm vai |
| Quản trị, XSS qua tệp Excel, "Đạt khi" 3 | 48 | 48 đạt. Tên có mã hiện nguyên dạng chữ ở mọi trang, không mã nào chạy; 0 vi phạm CSP |
| Giao diện theo `GIAO-DIEN.md` mục 19 | 134 | 134 đạt |
| Bàn phím, tiêu điểm, chế độ in | 52 | 52 đạt |
| D1-05 và D1-06 (gồm D2-04) ở 1440, 768, 390, 320 px | 64 | 64 đạt |
| Hộp hỏi khi rời trang còn mật khẩu tạm, câu báo 429 | 16 | 16 đạt |
| Tệp thật của Ban, hết phiên 1 phút | 17 | 17 đạt |
| Chữ ngắn bị ngắt giữa chữ, 5 bề rộng (mới) | 89 | 85 đạt; 4 dòng hỏng là D3-01 |
| So độ rộng cột và vết ngắt giữa quy tắc mới và cũ (mới) | 18 | 13 đạt; 4 dòng hỏng là D3-01, 1 dòng do ngưỡng 2 px của kịch bản (lệch 4 px, xem L3.8) |

## L3.12. Quét bí mật và dữ liệu thật trong kho

- 191 tệp văn bản của `nq04/` (không tính `node_modules`, `dist`, mã Prisma sinh ra, `du-lieu`): không có đường dẫn nội bộ của máy phát triển; không có khóa bí mật, mã truy cập hay mật khẩu gán sẵn; `.env` không tồn tại trong kho và có trong `.gitignore`.
- So với 195 tên đơn vị, 381 tên đăng nhập (ghi sẵn và tự tạo) và 17 phần tên riêng từ hai từ trở lên của tệp thật: ngoài tên cơ quan chủ quản được phép ghi ("Ban Nội chính Tỉnh ủy Thanh Hóa"), chỉ có **1 chỗ trùng**, ở `GIAO-DIEN.md:625`, là một cụm từ thông dụng nằm trong mô tả một đầu việc, không phải tên đơn vị. `tests/` và báo cáo này: 0 chỗ trùng.
- `tests/bi-mat.test.ts` (11) và `tests/quet-tinh.test.ts` (34) đạt.

## L3.13. Những gì chưa kiểm chứng (bổ sung cho danh sách của lần 1 và lần 2)

1. **Tệp do chính Microsoft Excel lưu.** Máy thử không có Excel. Tệp thật của Ban, theo thông tin ghi trong tệp, do openpyxl ghi. Bộ quét nay chặt (từ chối chú thích, lệnh xử lý, dạng thuộc tính lạ); theo hiểu biết của người kiểm, Excel không ghi các dạng đó, và các dạng Excel thường ghi đã có test giả lập, nhưng **chưa có phép thử nào trên tệp do Excel thật lưu**. Đề nghị: trước khi dùng thật, mở tệp danh sách bằng Excel, lưu lại, rồi nhập thử trên bản thử.
2. **Windows:** bốn tệp `.bat` (chỉ đọc mã); luồng phụ trên Windows khi thư mục cài có dấu cách hay chữ có dấu; phần mềm diệt virus làm luồng phụ khởi động chậm so với trần 10 giây. Test đếm số luồng chỉ chạy trên Linux.
3. **Node 22.0 đến 22.15** (không có `worker.getHeapStatistics`): chưa chạy (INFO-23 điểm 1).
4. **Máy văn phòng chậm:** thời gian đọc tệp hợp lệ so với trần 10 giây. Trên máy thử, tệp 2.000 dòng mất khoảng 0,3 giây; còn dư khoảng 30 lần.
5. Các số bộ nhớ đo trên máy 16 GB. Hai trường hợp lớp cô lập không giữ được trần (INFO-23 điểm 3) chưa thử trên máy ít bộ nhớ, và người kiểm cố ý không chạy lại.
6. Việc so bộ quét với thư viện là đọc mã và lấy mẫu (363.000 trang tính sinh ngẫu nhiên), không phải chứng minh hai bên luôn hiểu như nhau. Lớp cô lập là để chặn phần còn sót.
7. D3-01 chỉ đo trên Chromium.
8. Các mục ở L2.7 và phần "Những gì CHƯA kiểm chứng" của lần 1 vẫn nguyên.

## L3.14. Mã băm các tệp đã kiểm ở lần 3 (SHA-256, 12 ký tự đầu)

- Toàn bộ `src/`, `prisma/` (không tính `prisma/generated/`) và `mocks/`, 134 tệp: mã băm gộp `c21261630f4b`.
- `app/` và `scripts/`, 14 tệp: mã băm gộp `5ea70cb12fcf` (không đổi so với lần 2).
- Cách tính (đứng trong `nq04/`): `LC_ALL=C find <các thư mục> -type f | LC_ALL=C sort | xargs sha256sum | sha256sum`.
- 160 tệp mã, tài liệu và cấu hình được chụp mã băm lúc bắt đầu lần kiểm 3 và chụp lại sau phép đo cuối: không tệp nào đổi.

```
cf981fc8510f  README.md
12159dc0bc62  ARCHITECTURE.md
bc84c5e5060a  GIAO-DIEN.md
d181c017bc85  .env.example
73bb9b7a21b5  package.json
79d96d33835f  package-lock.json
9279991554d9  cai-dat.bat
71ba192bc849  chay.bat
634b7d6bc95c  dat-lai-quan-tri.bat
2df0b1d56a01  nap-du-lieu-mau.bat
c3055d6899b3  docs/HUONG-DAN-CAI-DAT.md
413c8981ea9c  docs/HUONG-DAN-DUNG-THU-DOT-1.md
287e01a392f8  src/services/doc-tep-xlsx.ts
e6f643e520e0  src/services/doc-tep-xlsx-luong.ts
4de89e6e8b6c  src/services/doc-tep-xlsx-quet.ts
e49e2079795d  src/services/nhap-danh-sach-service.ts
bef1ff6e82de  src/core/errors.ts
f79074adf552  src/api/middleware/error-handler.ts
68627264aea7  src/api/server.ts
648c6c2d3e7c  src/styles/nen.css
8530847f6589  src/styles/khung.css
a51606a80507  src/styles/nut.css
6b3215ddf63d  src/styles/trang-thai.css
c543cdcdfd49  src/styles/bang.css
582af45d5643  src/components/ui/bang-du-lieu.tsx
428fb90c18c9  src/pages/quan-tri/nhat-ky.tsx
693f55449a46  src/pages/quan-tri/tai-khoan.tsx
d25c2aa8b8a0  src/components/nhap/bang-xem-truoc.tsx
24d00d0b72a1  dist/server/index.js (bản dựng được đo)
d05578e0b0e5  dist/server/doc-tep-xlsx-luong.js (bản dựng được đo)
c49a27912b5a  dist/client/ (15 tệp, gộp, cùng cách tính)
24cc782bb72f  tests/tep-doc-hai.test.ts
365709a81044  tests/tep-doc-hai-2.test.ts
b70ebf6a8296  tests/tep-doc-hai-3.test.ts
14822b200de8  tests/ (33 tệp, gộp, cùng cách tính)
```

## L3.15. Phạm vi ghi và tiến trình của người kiểm ở lần 3

- Chỉ tạo và sửa tệp trong `nq04/tests/` (sửa `tep-doc-hai.test.ts`, `tep-doc-hai-2.test.ts`; thêm `tep-doc-hai-3.test.ts`) và tệp `nq04/AUDIT.md` này. Không sửa mã tính năng, tài liệu, cấu hình. Không dùng git. Không cài thêm gói.
- Có chạy `npm run build`; lệnh này chỉ tạo lại `dist/` và mã Prisma sinh ra, đều nằm trong `.gitignore`; mã băm bản dựng trước và sau trùng nhau.
- Mọi CSDL thử, tệp thử, mật khẩu thử, bản sao bản gói nằm ngoài kho mã và đã xóa. Tệp thật của Ban không được chép vào kho; không tên đơn vị hay tên đăng nhập thật nào được ghi vào tệp test hay báo cáo.
- Các máy chủ thử do người kiểm bật (cổng 3106) đều đã tắt theo đúng mã tiến trình của chúng. Không đụng tới máy chủ thử của agent khác.
- **Sự cố khi đo:** một phép thử luồng giả cấp phát `Buffer` liên tục (INFO-23 điểm 3) làm tiến trình thử của chính người kiểm bị hệ điều hành dừng vì hết bộ nhớ. Ngay sau đó người kiểm đã kiểm máy chủ thử của Leader ở cổng 3104: vẫn chạy và trả lời 200. Phép thử này không được chạy lại.

## L3.16. Phần đầu báo cáo tại lần kiểm 2 (giữ nguyên văn)

> - **Trạng thái:** `FAILED` sau lần kiểm 2. Còn **3 phát hiện mức Trung bình chưa sửa**, cùng nằm ở bộ đọc tệp Excel (`src/services/doc-tep-xlsx.ts`): D2-01, D2-02, D2-03. Còn 1 phát hiện mức Thấp (D2-04). Không có phát hiện mức Nghiêm trọng hay Cao.
> - **Ngày kiểm:** lần 1 và lần 2 cùng ngày 29/12/2026.
> - **`npm test` hiện tại:** 19 tệp, **603 test, 596 đạt, 7 hỏng**, mã thoát khác 0. Bảy test hỏng đều do lỗi của mã (D2-01, D2-02, D2-03) và được **giữ nguyên có chủ ý**; sửa xong ba phát hiện này thì bộ test xanh hoàn toàn.
> - **Cách đọc báo cáo:** phần "Lần kiểm 2" ngay dưới đây là kết quả hiện hành. Phần "Hồ sơ lần kiểm 1" phía sau giữ nguyên văn để đối chiếu; chỗ nào hai phần khác nhau thì lấy theo Lần kiểm 2.

---

# LẦN KIỂM 2

## L2.1. Kết luận lần kiểm 2

1. **Chưa đạt.** Bộ đọc tệp Excel đã được siết sau lần 1, nhưng vẫn còn ba đường để một tệp `.xlsx` rất nhỏ (từ 1,6 KB) làm máy chủ **ngừng trả lời mọi người dùng hàng chục giây (đã đo; ước tính tới hàng giờ với tệp lớn hơn nhưng vẫn trong trần), hoặc làm tiến trình máy chủ chết hẳn** vì hết bộ nhớ (đã đo). Người tải tệp phải có quyền Quản trị, nhưng tệp có thể do người khác soạn rồi chuyển cho Quản trị. Đã chứng minh đầu cuối trên máy chủ thật (mục L2.3). Dữ liệu không lộ và CSDL không hỏng.
2. Tám phát hiện mức Thấp của lần 1 và các ghi chú INFO-04, 06, 07, 08, 15 **đã được sửa và người kiểm đã đo lại** (mục L2.2). Riêng D1-06 còn sót hai chỗ cùng loại, ghi thành D2-04.
3. Ba điều kiện "Đạt khi" vẫn **đạt**, đo lại một lượt bằng tệp thật của Ban trên giao diện (mục L2.5).
4. Không thấy hồi quy ở phân quyền, phiên, CSRF, XSS, CSP: bộ test 596 đạt; lượt bốn quyền trên trình duyệt đạt; **0 vi phạm CSP** ở mọi lượt.
5. Việc cần làm để đạt `PASSED`: `core-lead` sửa D2-01, D2-02, D2-03 (cùng một tệp), rồi chạy lại `npm test` cho xanh hoàn toàn. D2-04 và các ghi chú INFO mới không chặn kết luận.

## L2.2. Trạng thái các phát hiện của lần 1

| Mã | Mức | Trạng thái | Người kiểm tự đo |
|---|---|---|---|
| D1-01 | Thấp | Đã sửa và đã kiểm chứng | `app/lib/zod-cau-hinh.ts` chỉ import `zod` và bật `jitless`; là lệnh import đầu tiên của `app/main.tsx`. Trình duyệt: 0 vi phạm CSP, 0 lỗi trang ở cả năm vai (chưa đăng nhập, Đơn vị, Thẩm định, Lãnh đạo, Quản trị) và ở mọi lượt khác của lần 2. Test quét tĩnh "jitless được bật TRƯỚC..." nay đạt. |
| D1-02 | Thấp | Đã sửa và đã kiểm chứng | Chuỗi minh họa đã đổi sang dạng có chữ `vi-du`. Test "không gán sẵn mật khẩu, khóa bí mật bằng chuỗi cố định" nay đạt. |
| D1-03 | Thấp | Đã sửa phần đã nêu, đã kiểm chứng; **phát sinh D2-01, D2-02, D2-03** ở cùng tệp | Trần mới: tổng giải nén 8 MB, mỗi mục 6 MB, 200.000 ô, thẻ XML 64 KB; mỗi lúc chỉ một lượt đọc, lượt đến sau nhận 429. Ba kiểu tệp giải nén 29 MB bị từ chối sau 0 đến 1 ms. Trường hợp xấu nhất **còn được nhận** trong các trần: 1,3 giây (gần 6 MB toàn thẻ dòng trống), 2,1 giây (500 mã định dạng số, mỗi mã 1.960 ký tự, có ô dùng tới); bộ nhớ tăng nhiều nhất khoảng 290 MB. Lần 1: khoảng 10 giây và 0,5 đến 0,8 GB. Phần còn lại ghi ở INFO-18. |
| D1-04 | Thấp | Đã sửa và đã kiểm chứng | `src/auth/auth-service.ts:142`: chỉ ghi tên đăng nhập khi có tài khoản mang tên đó. Test mới: chuỗi gõ vào ô tên đăng nhập của tài khoản không tồn tại không nằm ở cột nào của bảng nhật ký (đọc qua Prisma và bằng SQL thô), không có trong phản hồi API nhật ký; tài khoản có thật vẫn ghi đủ tên. |
| D1-05 | Thấp | Đã sửa và đã kiểm chứng | Đo ở 1440, 768, 390, 320 px trên trang Quản trị → Tài khoản: 74 đến 78 điểm dừng Tab mỗi bề rộng, trong đó 20 ô đánh dấu, tất cả có viền 3px lệch 2px. Năm trang khác (Nhập danh sách, Nhật ký, Dữ liệu mẫu, Hồ sơ đơn vị, Tài khoản của tôi) ở 1440 và 320 px: không điểm dừng nào có viền dưới 3px. |
| D1-06 | Thấp | Ba trường hợp đã nêu: đã sửa và đã kiểm chứng. **Còn hai chỗ khác: D2-04** | Tên đăng nhập 50 ký tự: bảng Tài khoản, khối mật khẩu tạm, Nhật ký, trang đổi mật khẩu, Tổng quan, Tài khoản của tôi đều không tràn ở 1440, 768, 390, 320 px. Tên tệp 49 ký tự không dấu cách ở Nhật ký: không tràn. Tên đơn vị 47 ký tự không dấu cách ở danh sách đơn vị và bảng Tài khoản: không tràn. |
| D1-07 | Thấp | Đã sửa và đã kiểm chứng | Một bảng nhãn duy nhất ở `src/core/nhan.ts` ("Đã khóa", "Tạm khóa", "Chưa đăng nhập lần nào", "Bình thường"), dùng chung cho trang Tài khoản và Nhật ký. Hướng dẫn tự thử (`docs/HUONG-DAN-DUNG-THU-DOT-1.md:97`, `:101`, `:103`) khớp giao diện, có bước bấm "Mở khóa" trong hộp xác nhận. Ba test quét tĩnh mới. |
| D1-08 | Thấp | Đã sửa và đã kiểm chứng | Trình duyệt (`src/hooks/use-het-phien.ts:42`): nhịp báo bằng số nhỏ hơn giữa 5 phút và 1/3 thời gian hết phiên, không dưới 15 giây. Máy chủ (`src/auth/session.ts:110`): chỉ ghi mốc khi đã qua số nhỏ hơn giữa 1 phút và 1/3 thời gian hết phiên. 15 test đồng hồ giả cho các giá trị 1, 2, 30 phút. Trình duyệt với `SESSION_IDLE_MINUTES=1`: di chuột 100 giây rồi chỉ gõ phím 100 giây, không gọi API nào khác; trình duyệt báo hoạt động 9 lần, cách nhau 20 giây, đều nhận 204; sau 200 giây phiên vẫn còn. Ngừng thao tác: trang về Đăng nhập sau 56 giây, API trả 401. |
| INFO-04 | INFO | Đã sửa (tài liệu), đã đối chiếu mã | `.env.example:26-32` và `docs/HUONG-DAN-CAI-DAT.md:365-369` hướng dẫn đặt `ALLOWED_HOSTS`; các câu mô tả (kèm cổng thì khớp đúng cổng, không kèm cổng thì nhận mọi cổng, để trống thì nhận mọi địa chỉ, câu từ chối) khớp `src/auth/middleware.ts:92-100` và nhóm test `ALLOWED_HOSTS`. Xem thêm INFO-16. |
| INFO-06 | INFO | (a), (b), (c): đã sửa, kiểm bằng đọc từng dòng. (d): đã sửa ở máy chủ, đo trên Linux; **trên Windows chưa kiểm chứng** | Mục L2.6. |
| INFO-07 | INFO | Đã sửa | `README.md:13` viết đúng phạm vi: phần mềm không có chức năng xóa hay sửa nhật ký; người có quyền ghi tệp CSDL vẫn can thiệp được. |
| INFO-08 | INFO | Đã sửa và đã kiểm chứng | `src/services/nhap-danh-sach-service.ts:104-109`: tải tệp mới thì các lô chờ cũ của chính người đó bị hủy trong cùng giao dịch; lô của quản trị khác giữ nguyên; tệp bị từ chối không hủy lô đang chờ. `src/auth/auth-service.ts:113-117`: lúc khởi động dọn lô đã hết hạn quá 7 ngày. Ba test mới, một test sửa theo hành vi mới. |
| INFO-15 | INFO | Đã sửa và đã kiểm chứng | Khi mật khẩu tạm của một tài khoản còn hiện: bấm sang trang khác thì có hộp "Rời trang khi chưa ghi lại mật khẩu tạm?", tiêu điểm ban đầu ở nút "Hủy"; Esc và "Hủy" giữ nguyên trang và mật khẩu; "Rời trang" thì mật khẩu không còn ở đâu. Bấm Đăng xuất có hộp "Đăng xuất khi chưa ghi lại mật khẩu?". Tải lại hoặc đóng thẻ thì trình duyệt hỏi lại. Đã bấm "Đã ghi lại, ẩn mật khẩu" thì không hỏi nữa. 11 phép kiểm trên trình duyệt, đều đạt. |
| INFO-01, 02, 03, 05, 09 đến 14 | INFO | Không đổi | Theo thiết kế hoặc đã ghi trong tài liệu; đánh giá như lần 1. |

**Hai lỗi do `core-lead` tự tìm và đã vá trước lần kiểm 2** (người kiểm tái hiện trên bản đã vá):

- Thẻ XML rất dài làm bộ quét chạy theo bậc hai (tệp 3 KB có một thẻ 1 MB). Bản hiện tại từ chối sau 24 ms (trần 64 KB mỗi thẻ, khớp nối tiếp). Nếu chưa vá thì thuộc mức Trung bình. Có test: thẻ 1 MB, thẻ hơn 64 KB ở trang tính, ở phần cột, ở chuỗi dùng chung; 90 thẻ sát trần trả lời dưới 5 giây.
- Mã định dạng số (`numFmt`) rất dài. Bản hiện tại: mã dài hơn 2.000 ký tự hoặc quá 500 mã mỗi mục thì từ chối; mã 60.000 ký tự bị từ chối sau 12 ms; dạng viết bằng thực thể (`&#91;`) cũng bị chặn. Phần còn lọt trong trần: 2,1 giây (INFO-18).

## L2.3. Phát hiện mới ở lần kiểm 2

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D2-01 | **Trung bình** | `src/services/doc-tep-xlsx.ts:135-145`, `:151-166`, `:185-187` | Bộ quét ô và thư viện đọc Excel hiểu khác nhau cùng một đoạn XML; tệp 1,6 KB qua được bộ quét rồi làm máy chủ hết bộ nhớ và chết | `core-lead` |
| D2-02 | **Trung bình** | `src/services/doc-tep-xlsx.ts:190-197`, `:207-214`, `:258` | Dòng trống ở rất xa, nhiều khối `<sheetData>`, nhiều trang tính không được tính vào trần; tệp 1,6 KB làm máy chủ treo hàng chục giây (đã đo), ước tính tới hàng giờ với tệp trong trần, hoặc hết bộ nhớ | `core-lead` |
| D2-03 | **Trung bình** | `src/services/doc-tep-xlsx.ts:258` (và hàm gom tệp trang tính của thư viện `read-excel-file`) | Số trang tính không có trần; thời gian tăng theo bình phương số trang; tệp 158 KB làm máy chủ treo hơn 30 giây, tệp trong trần treo nhiều phút | `core-lead` |
| D2-04 | Thấp | `src/components/nhap/bang-xem-truoc.tsx:42-44`; `src/styles/nen.css:32`, `src/styles/khung.css:187-195` | Còn hai chỗ chuỗi dài không dấu cách làm trang tràn ngang | `ui-layout` |

**Vì sao xếp mức Trung bình:** chỉ tài khoản Quản trị đã đăng nhập mới gọi được đường tải tệp (có kiểm CSRF và cùng nguồn; quyền Đơn vị nhận 403, đã có test), và hậu quả chỉ là mất khả năng phục vụ, không lộ và không hỏng dữ liệu. Nhưng khác với D1-03 (nghẽn có giới hạn vài giây), ở đây một lần tải tệp làm **cả hệ thống ngừng với mọi người dùng mà không có giới hạn thời gian**, hoặc tiến trình chết và phải có người chạy lại `chay.bat`. Tệp nhập danh sách thường do bộ phận khác soạn rồi chuyển cho Quản trị, nên người soạn tệp không cần có tài khoản.

**Ghi chú trung thực:** biến thể đầu của D2-01 (lệnh xử lý có dấu nháy lẻ) theo đối chiếu của người kiểm đã có từ bản được kiểm ở lần 1; lần 1 người kiểm đã bỏ sót.

### D2-01 (Trung bình, `core-lead`): bộ quét và thư viện hiểu khác nhau cùng một tệp

- **Tệp:** `src/services/doc-tep-xlsx.ts`. Hàm `cuoiThe` (dòng 135-145) tìm dấu `>` đóng thẻ và bỏ qua dấu `>` nằm trong dấu nháy; hàm `demO` (dòng 185-187) dùng nó cho mọi thẻ, kể cả lệnh xử lý `<?...?>`. Hàm `thuocTinhR` (dòng 151-166, biểu thức ở dòng 152) nhận khoảng trắng quanh dấu bằng và nhận hai thuộc tính viết dính nhau.
- **Ba biến thể đã đo** (gọi thẳng hàm đọc, mỗi trường hợp một tiến trình riêng):
  1. **Lệnh xử lý có một dấu nháy lẻ** đặt trước và sau khối dữ liệu. Bộ quét coi cả đoạn giữa là một thẻ nên không thấy ô nào; thư viện kết thúc lệnh xử lý ở `?>` đầu tiên và đọc các ô bên trong. Một ô ở cột XFD, dòng 2.000: 1,0 giây, bộ nhớ tăng 415 MB. Dòng 10.000: 5,1 giây, tăng 1,9 GB. Dòng 1.048.576: tiến trình **chết** sau khoảng 37 giây với lỗi hết bộ nhớ (`JavaScript heap out of memory`). Tệp chỉ 1,6 KB.
  2. **`r ="A1"` (có khoảng trắng trước dấu bằng).** Bộ quét đọc được `A1` cho mọi ô nên tưởng bảng chỉ có một ô; thư viện bỏ qua thuộc tính này và xếp ô nối tiếp. 10.000 dòng, dòng đầu 5.000 ô (tệp 3 KB): 2,0 giây, tăng 584 MB; tăng số dòng và số ô thì tới mức hết bộ nhớ.
  3. **`r="A1"x=""` (hai thuộc tính dính nhau).** Tương tự: 2.000 dòng × 5.000 ô: 0,5 giây, tăng 140 MB; tăng lên thì hết bộ nhớ.
- **Chứng minh đầu cuối** (máy chủ thật của người kiểm, CSDL tạm, tài khoản Quản trị, tải tệp qua `POST /api/quan-tri/nhap-danh-sach/xem-truoc`): tệp 1.593 byte của biến thể 1. Máy chủ không trả lời bất kỳ yêu cầu nào trong 36,6 giây rồi **tiến trình chết** (tín hiệu `SIGABRT`, log ghi `FATAL ERROR: Reached heap limit`). Sau đó: CSDL nguyên vẹn (`PRAGMA integrity_check` trả `ok`), phiên đăng nhập còn trong CSDL, các danh sách giao tài khoản đang giữ trong bộ nhớ thì mất; phải có người chạy lại `chay.bat`.
- **Đề nghị sửa** (nên làm cả hai lớp):
  1. **Cô lập việc đọc tệp:** chạy bộ đọc trong một luồng phụ (`node:worker_threads`) có giới hạn bộ nhớ (`resourceLimits`, ví dụ 256 MB) và giới hạn thời gian (ví dụ 10 giây); quá giới hạn thì hủy luồng và trả 400 "tệp không đọc được". Khi đó mọi kiểu tệp xấu, kể cả kiểu chưa ai nghĩ ra, chỉ còn là một lần từ chối có giới hạn, máy chủ vẫn trả lời người khác.
  2. **Làm bộ quét khớp đúng thư viện:** lệnh xử lý `<?` kết thúc ở `?>` đầu tiên, hoặc từ chối mọi `<?` ngoài dòng khai báo XML ở đầu tệp; với thẻ `row` và `c`, chỉ nhận thuộc tính viết đúng dạng `tên="giá trị"`, không khoảng trắng quanh dấu bằng, có khoảng trắng giữa các thuộc tính, còn lại từ chối.
- **Test (đang hỏng có chủ ý):** `tests/tep-doc-hai-2.test.ts`, ba test tên bắt đầu bằng "D2-01". Mỗi test chạy bộ đọc trong tiến trình con giới hạn 256 MB và 20 giây; đòi hỏi bộ đọc trả lời trong dưới 5 giây.

### D2-02 (Trung bình, `core-lead`): dòng trống ở xa, nhiều khối `<sheetData>`, nhiều trang tính không được tính

- **Tệp:** `src/services/doc-tep-xlsx.ts:207-214` (chỉ ô có nội dung mới được tính vào kích thước bảng; dòng không có ô thì không tính), `:190` (cờ `trongBang` không phân biệt khối `<sheetData>` thứ hai), `:258` (khi không có trang tính tên "Danh sách đơn vị" thì đọc **mọi** trang tính). Thư viện thì cấp một mảng cho mỗi dòng bị bỏ trống trước dòng có số lớn, và làm lại từ đầu ở mỗi khối `<sheetData>`.
- **Ba biến thể đã đo:**
  1. **Lặp khối `<sheetData><row r="1048576"/></sheetData>`** trong một trang tính. 10 khối: 1,3 giây. 100 khối: 12,4 giây. 500 khối (tệp 1,7 KB): 31,7 giây. Thời gian tăng đều theo số khối (45 đến 125 ms mỗi khối); trần 6 MB mỗi mục chứa được khoảng 146.000 khối, **ước tính hàng giờ** (suy từ mức tăng đều đã đo, người kiểm không chạy tới cùng). Trong suốt thời gian đó máy chủ không trả lời ai.
  2. **Một dòng trống số 1.048.576, rồi một khối `<sheetData>` thứ hai có ô ở cột 100** (tệp 1,7 KB): 3,8 giây, bộ nhớ tăng 1,3 GB; tăng số cột hoặc số khối thì hết bộ nhớ.
  3. **Nhiều trang tính, mỗi trang một dòng trống số 1.048.576, không trang nào mang tên cần tìm.** 20 trang: 1,6 giây, tăng 1,2 GB. 40 trang: 3,5 giây, tăng 2,3 GB (khoảng 57 MB mỗi trang, giữ cùng lúc); khoảng 150 đến 200 trang (tệp cỡ 40 KB) là hết bộ nhớ.
- **Chứng minh đầu cuối:** tệp 1.623 byte (biến thể 1, 300 khối), Quản trị tải lên: đường `GET /api/he-thong/trang-thai` do một máy khác gọi liên tục **không được trả lời trong 14,1 giây**; sau đó người tải nhận 400.
- **Đề nghị sửa:** lớp cô lập như ở D2-01. Ở bộ quét: mỗi mục trang tính chỉ được có một khối `<sheetData>`; tính cả dòng trống vào trần (lấy số dòng lớn nhất, kể cả thẻ dòng tự đóng) và cộng dồn qua mọi trang tính sẽ bị đọc; đặt trần số trang tính (xem D2-03).
- **Test (đang hỏng có chủ ý):** `tests/tep-doc-hai-2.test.ts`, ba test tên bắt đầu bằng "D2-02".

### D2-03 (Trung bình, `core-lead`): số trang tính không có trần, thời gian tăng theo bình phương

- **Tệp:** `src/services/doc-tep-xlsx.ts:258` gọi thư viện đọc mọi trang tính khi không thấy trang có tên cần tìm. Thư viện gom danh sách tệp trang tính bằng cách chép lại cả đối tượng ở mỗi bước, nên N trang tính trỏ tới N tệp khác nhau tốn thời gian cỡ N². Các tệp được trỏ tới không cần có thật trong tệp nén, nên trần 200 mục của ZIP không chặn được.
- **Đã đo:** 5.000 trang: 6,5 giây. 10.000 trang: 21,6 giây. 20.000 trang (tệp 262 KB): 82 giây. Trần hiện tại chứa được khoảng 50.000 trang, ước tính 8 đến 9 phút (suy từ ba số đo trên).
- **Chứng minh đầu cuối:** tệp 158 KB khai 12.000 trang tính: máy chủ **không trả lời ai trong 32,6 giây**, rồi người tải nhận 400.
- **Đề nghị sửa:** lớp cô lập như ở D2-01. Ở bộ quét: đếm thẻ `<sheet` trong `xl/workbook.xml` và thẻ `<Relationship` trong tệp quan hệ, quá một trần nhỏ (ví dụ 20) thì từ chối trước khi gọi thư viện.
- **Test (đang hỏng có chủ ý):** `tests/tep-doc-hai-2.test.ts`, test tên bắt đầu bằng "D2-03".

### D2-04 (Thấp, `ui-layout`): còn hai chỗ chuỗi dài không dấu cách làm trang tràn ngang

- **Chỗ 1:** `src/components/nhap/bang-xem-truoc.tsx:42-44`, dòng "Tệp: **tên tệp**. Đọc được N dòng." ở bước xem trước. Tái hiện: tải một tệp có tên 49 ký tự không dấu cách (tên tệp dạng nối bằng gạch dưới là thường gặp). Ở 390 px và 320 px trang rộng 445 px. Ở 768 và 1440 px không tràn.
- **Chỗ 2:** tiêu đề trang hồ sơ đơn vị (`src/components/ui/tieu-de-trang.tsx:25-29`; luật `h1` ở `src/styles/nen.css:32` và `.tieu-de-trang` ở `src/styles/khung.css:187-195` không có `overflow-wrap`). Tái hiện: đơn vị có tên là một chuỗi 47 ký tự không dấu cách. Trang rộng 1.031 px ở 768 px, 1.022 px ở 390 và 320 px. Tên đơn vị thật luôn có dấu cách nên trường hợp này khó gặp.
- **Ảnh hưởng:** chỉ là hiển thị ở trang của Quản trị (chỗ 1) và trang hồ sơ (chỗ 2); không mất dữ liệu.
- **Đề nghị sửa:** đặt `overflow-wrap: anywhere` cho `h1` và cho đoạn văn trong vùng nội dung chính (hoặc đặt một lần ở `main`).
- **Test:** không có test tự động (cần trình duyệt); đo bằng Chromium, mục L2.5.

### Ghi chú INFO mới (không tính vào kết luận)

- **INFO-16 (`ops-docs`).** `docs/HUONG-DAN-CAI-DAT.md:254-261` ("Nếu lỡ chạy nap-du-lieu-mau.bat ở bản chính") giả định bản chính chưa có tệp `.env`: bảo mở cổng 3005 và **xóa tệp `.env`**. Nhưng dòng 365-369 của chính tài liệu này nay khuyên đặt `ALLOWED_HOSTS` trong `.env` của bản chính. Khi `.env` đã có sẵn, `nap-du-lieu-mau.bat` giữ nguyên tệp (cổng vẫn 3004), nên bước 1 sai cổng và bước 3 làm mất cấu hình `ALLOWED_HOSTS`. Nên thêm nhánh: "nếu trước đó bản chính đã có tệp `.env` thì vẫn vào cổng 3004 và không xóa tệp `.env`".
- **INFO-17 (`ops-docs`).** `docs/HUONG-DAN-DUNG-THU-DOT-1.md:95-96`: mục B4 có một dòng tiêu đề bảng thừa (bảng rỗng) đứng trước câu liệt kê nhãn trạng thái.
- **INFO-18 (`core-lead`).** Phần nghẽn còn lại trong các trần hiện tại của bộ đọc tệp: nhiều nhất 2,1 giây mỗi tệp và khoảng 290 MB bộ nhớ, mỗi lúc một tệp, chỉ Quản trị làm được. Chấp nhận được cho bản dùng thử; lớp cô lập đề nghị ở D2-01 xử lý luôn phần này.
- **INFO-19 (`backend`).** Bốn tệp `.bat` mở đầu bằng `setlocal` mà không ghi `DisableDelayedExpansion`. Mặc định Windows tắt chế độ này nên đường dẫn có dấu `!` không bị hỏng. Chỉ trên máy bật sẵn chế độ đó (cấu hình riêng của máy) thì thư mục có dấu `!` trong tên làm `cd /d "%~dp0"` thất bại; khi đó tệp dừng an toàn ở câu báo "Khong vao duoc thu muc chua tep nay". Có thể ghi rõ `setlocal DisableDelayedExpansion` cho chắc.
- **INFO-20 (`backend`).** Khi tắt máy chủ, yêu cầu đang chạy được chờ 3 giây rồi bị cắt. Lượt nhập kéo dài hơn 3 giây (ví dụ 2.000 dòng) bị cắt giữa chừng thì **không tài khoản nào được tạo** (đã đo, mục L2.6), Quản trị phải làm lại sau khi mở lại hệ thống. Danh sách giao tài khoản chưa tải thì mất khi tắt (đã ghi ở `docs/HUONG-DAN-CAI-DAT.md:193` và `:363`). Đúng thiết kế; ghi lại để người vận hành biết không nên tắt hệ thống khi có người đang nhập danh sách.

## L2.4. Test tự động

- **Lệnh:** `npm test` (đứng trong `nq04/`). Kiểm kiểu: `npx tsc --noEmit` (thoát 0, gồm cả `tests/`).
- **Kết quả lần chạy cuối:** 19 tệp test, **603 test: 596 đạt, 7 hỏng**, khoảng 115 giây, mã thoát 1.
- Bộ test không dùng `du-lieu/`, không cần tệp thật của Ban, không để lại tệp trong kho (mã băm `du-lieu/nq04.db` trước và sau lần chạy cuối: không đổi). Mật khẩu dùng trong test sinh ngẫu nhiên lúc chạy. Các tiến trình con do test bật đều do test tự dừng.

| Tệp test | Số test | Thay đổi ở lần 2 |
|---|---|---|
| `phan-quyen.test.ts` | 134 | Không đổi |
| `phien-csrf.test.ts` | 58 | Thêm 15 test đồng hồ giả cho D1-08 (hết phiên 1, 2, 30 phút: nhịp trình duyệt, mốc ghi của máy chủ, thao tác liên tục giữ phiên, ngừng thì hết đúng hạn) |
| `mat-khau.test.ts` | 46 | Không đổi |
| `core-chuan-hoa.test.ts` | 39 | Không đổi |
| `nhap-danh-sach.test.ts` | 39 | Sửa test về hai quản trị cho đúng hành vi mới; thêm 3 test INFO-08 (hủy lô chờ cũ của chính mình, tệp hỏng không hủy lô chờ, dọn lô quá 7 ngày lúc khởi động) |
| `tep-doc-hai.test.ts` | 37 | Viết lại nhóm "tệp nén bom" theo trần mới (6 MB mỗi mục, 8 MB tổng) |
| `quet-tinh.test.ts` | 34 | Thêm 4 test (bảng nhãn dùng chung D1-07, nhịp báo D1-08). Hai test hỏng của lần 1 nay đạt |
| `tep-doc-hai-2.test.ts` | 29 (22 đạt, **7 hỏng**) | **Mới.** Trần 6 MB và 8 MB, 200.000 ô, thẻ dài, mã định dạng số, một lượt đọc mỗi lúc và mã 429 (gọi hàm và qua API), quyền Đơn vị bị 403; bảy test D2-01, D2-02, D2-03 |
| `khoa-dang-nhap.test.ts` | 28 | Không đổi |
| `quan-tri-tai-khoan.test.ts` | 28 | Không đổi |
| `nhat-ky.test.ts` | 25 | Sửa test đăng nhập sai theo D1-04; thêm 2 test (chuỗi gõ nhầm không nằm trong nhật ký) |
| `du-lieu-vao.test.ts` | 20 | Không đổi |
| `du-lieu-mau.test.ts` | 17 | Không đổi |
| `header.test.ts` | 16 | Không đổi |
| `phieu-giao.test.ts` | 15 | Không đổi |
| `lenh-may-chu.test.ts` | 12 | Không đổi |
| `bi-mat.test.ts` | 11 | Không đổi |
| `nghiem-thu-192.test.ts` | 10 | Không đổi |
| `tat-may-chu.test.ts` | 5 | **Mới.** Chạy tệp máy chủ thật trong tiến trình con: SIGINT, SIGTERM, SIGHUP thoát mã 0, đoạn tắt chạy một lần, không để lại tệp WAL; kết nối dở bị cắt sau khoảng 3 giây; cổng bận thì thoát mã 1 kèm câu báo. Chỉ chạy trên hệ khác Windows |

**Bảy test hỏng, giữ nguyên vì là lỗi của mã** (đều trong `tests/tep-doc-hai-2.test.ts`, nhóm "Tệp nhỏ làm treo hoặc hết bộ nhớ"): ba test "D2-01", ba test "D2-02", một test "D2-03". Hai test đối chứng cùng nhóm (tệp hợp lệ, tệp bị từ chối đúng) đạt.

## L2.5. Trình duyệt (Chromium, máy chủ thật của người kiểm, CSDL tạm ngoài kho mã)

Bản dựng lấy sau khi mọi agent ngừng sửa; mã băm nguồn chụp ngay sau lúc dựng và chụp lại sau lượt trình duyệt cuối trùng nhau.

| Lượt | Số phép kiểm | Kết quả |
|---|---|---|
| Bốn quyền (hồi quy) | 115 | 113 đạt. 2 dòng còn lại là **báo nhầm của kịch bản kiểm** đã biết từ lần 1 (biểu thức so khớp bắt nhầm khóa `"taiKhoan":null`), không phải lỗi phần mềm. 0 vi phạm CSP, 0 lỗi trang, không gọi ra ngoài ở cả năm vai |
| Quản trị, XSS, "Đạt khi" 3 | 48 | 47 đạt. 1 dòng hỏng do kịch bản dùng bộ chọn cũ để lấy mật khẩu tạm; chạy lại với bộ chọn đúng thì đạt |
| Giao diện theo `GIAO-DIEN.md` mục 19 | 134 | 134 đạt |
| Bàn phím, tiêu điểm, chế độ in | 52 | 52 đạt |
| D1-05 và D1-06 ở 1440, 768, 390, 320 px | 64 | 59 đạt; 5 hỏng là D2-04 |
| INFO-15 và câu báo 429 | 16 | 16 đạt |
| Tệp thật của Ban, hết phiên 1 phút | 17 | 17 đạt |
| D1-08, thao tác liên tục với hết phiên 1 phút | 8 | 6 đạt. 2 dòng hỏng do kịch bản (đọc sai tên trường, cắt câu thông báo quá ngắn); các số cần đo đều đạt, ghi ở dòng D1-08 của mục L2.2 |

**Câu báo 429 trên trang Nhập danh sách:** khi máy chủ trả 429, trang hiện đúng câu "Hệ thống đang đọc một tệp khác. Thử lại sau ít phút.", vẫn ở bước chọn tệp, không hiện mã lỗi hay chữ tiếng Anh; bấm "Xem trước" lại thì dùng được ngay, không phải chọn lại tệp. Đo cả hai cách: chặn yêu cầu trong trình duyệt để trả 429, và 429 thật (sáu lượt xem trước gửi cùng lúc: một lượt 201, năm lượt 429 kèm đúng câu).

**Ba điều kiện "Đạt khi", đo lại:**

| Điều kiện | Kết quả | Số đo lần 2 |
|---|---|---|
| 1. Nhập được file 192 tài khoản | **Đạt** | Tệp thật của Ban qua giao diện, CSDL tạm mới: đọc 195 dòng; "Sẽ tạo" 192, "Đã có" 0, "Không cấp" 3, "Lỗi" 0; hiện "Đã tạo 192 tài khoản."; tệp Word 192 phiếu, 192 tên đăng nhập khác nhau, 192 mật khẩu tạm khác nhau; hệ thống có 192 tài khoản đơn vị và 192 đơn vị. Từ lúc chọn tệp đến lúc có tệp phiếu: 1,9 giây. Nhập lại cùng tệp: 0 "Sẽ tạo", 192 "Đã có". Test `nghiem-thu-192.test.ts` 10 trên 10 |
| 2. Đơn vị A không mở được dữ liệu của đơn vị B | **Đạt** | Trên dữ liệu thật: A gõ thẳng địa chỉ hồ sơ của B thì không thấy dữ liệu của B; API hồ sơ của B trả 404 không kèm tên B; API danh sách trả 403; A chỉ nhận hồ sơ của chính mình. Trên dữ liệu mẫu: lượt bốn quyền đạt. `phan-quyen.test.ts` 134 trên 134 |
| 3. Sai 5 lần bị khóa 15 phút | **Đạt** | Sau lần sai thứ 5: trạng thái tạm khóa, còn 15,00 phút; gõ đúng mật khẩu vẫn không vào và không kéo dài thời gian khóa; câu báo đúng; nhật ký có 5 dòng sai mật khẩu và 1 dòng bị từ chối vì tạm khóa; quản trị mở khóa được. `khoa-dang-nhap.test.ts` 28 trên 28 |

CSDL tạm có dữ liệu thật, log máy chủ và tệp phiếu của lượt này đã xóa ngay sau khi đo. Báo cáo chỉ ghi số đếm.

## L2.6. Tắt máy chủ, bốn tệp `.bat`, tài liệu (kiểm sau cùng, ở bản có mã băm ghi tại L2.8)

**Tắt máy chủ (`src/api/server.ts`, đo trên Linux bằng tiến trình con của người kiểm):**

| Tình huống | Kết quả đo |
|---|---|
| Máy chủ rỗi, gửi SIGINT, SIGTERM, SIGHUP (mỗi tín hiệu gửi hai lần liền) | Thoát mã 0 sau 11 đến 14 ms; dòng "Đang tắt hệ thống..." in đúng một lần; không còn tệp `-wal`, `-shm` |
| Đang tạo 192 tài khoản, tín hiệu đến sau 0,4 giây (SIGTERM, SIGINT, SIGHUP) | Yêu cầu vẫn hoàn tất (200 sau 1,2 đến 1,6 giây): 193 tài khoản, lô ở trạng thái đã thực hiện, 1 dòng nhật ký. Máy chủ thoát mã 0 sau 3,0 giây. `integrity_check` trả `ok`, `foreign_key_check` không có dòng nào |
| Đang tạo 2.000 tài khoản (lâu hơn 3 giây), tín hiệu đến sau 0,4, 3 và 6 giây | Kết nối bị cắt đúng 3,0 giây sau tín hiệu, thoát mã 0. **Không có gì được ghi dở:** vẫn 1 tài khoản, 0 đơn vị, lô vẫn ở trạng thái chờ, 0 dòng nhật ký nhập; `integrity_check` trả `ok` |

Kết luận: đoạn tắt không làm hỏng CSDL và không để giao dịch dở; việc nhập hoặc xong trọn vẹn hoặc không ghi gì. Trên Windows, đóng cửa sổ thì hệ điều hành chỉ cho tiến trình một khoảng ngắn rồi kết thúc hẳn; nếu bị kết thúc đột ngột thì tính nguyên vẹn vẫn dựa vào cơ chế ghi của SQLite. **Phần này trên Windows chưa kiểm chứng.**

**Bốn tệp `.bat` (đọc từng dòng; chưa chạy trên Windows):**

- INFO-06 (a): sau mỗi bước đều so `if not "%errorlevel%"=="0"`, bắt được cả mã âm. Các phép so nằm ở dòng riêng, không nằm trong khối ngoặc, nên `%errorlevel%` được lấy đúng lúc.
- INFO-06 (b): dòng 3 của cả bốn tệp là `cd /d "%~dp0" || goto loi_thu_muc`, có câu báo riêng và tài liệu có dòng xử lý tương ứng (`docs/HUONG-DAN-CAI-DAT.md:355`).
- INFO-06 (c): câu hỏi "Go C" đọc bằng `set /p`, rồi so bằng `!TRA_LOI!` trong một đoạn `setlocal EnableDelayedExpansion` ngắn và đưa kết quả ra bằng `endlocal & set "DONG_Y=%DONG_Y%"`. Chuỗi gõ vào có dấu nháy kép, `&`, `|`, `%`, `!` không làm hỏng câu lệnh; để trống thì coi là thôi.
- Chế độ `EnableDelayedExpansion` chỉ bật trong ba dòng đó, không dòng nào dùng đường dẫn, nên **đường dẫn có dấu `!` không bị hỏng** (xem thêm INFO-19).
- INFO-06 (d): `chay.bat:13` coi mã `-1073741510` (Windows kết thúc tiến trình vì Ctrl+C) là tắt bình thường; máy chủ nay tự thoát mã 0 khi nhận tín hiệu tắt. Mã mà `npm` trả về cho `chay.bat` sau Ctrl+C trên Windows thì người kiểm không đo được.
- `nap-du-lieu-mau.bat:25` ghi tệp bằng `>.env echo PORT=3005` (đúng cách, không bị hiểu nhầm chữ số cuối là số luồng); chỉ xóa `.env` khi chính lượt chạy đó tạo ra.
- Cả bốn tệp chỉ có ký tự ASCII, xuống dòng kiểu Windows.

**Tài liệu (`README.md`, `.env.example`, `docs/`):** đã đọc lại toàn bộ. Đối chiếu 50 câu thông báo và tên nút được trích trong hai hướng dẫn: 48 câu có đúng nguyên văn trong mã, 2 câu được ghép từ mẫu có tham số (số ký tự tối thiểu, giờ hết tạm khóa) và đã thấy đúng trên giao diện. Các dòng chữ của tệp `.bat` được trích trong hướng dẫn khớp nguyên văn với bốn tệp `.bat`. Đoạn "Bước 9. Tắt hệ thống" (`docs/HUONG-DAN-CAI-DAT.md:102-108`) khớp hành vi đã đo và nói rõ chưa thử trên Windows. Câu 429 và câu "đã bị hủy" (dòng 178, 179, 353, 354) khớp nguyên văn với máy chủ. Hai chỗ cần sửa nhỏ: INFO-16, INFO-17.

## L2.7. Những gì chưa kiểm chứng (bổ sung cho danh sách của lần 1)

1. Mọi hành vi trên Windows: bốn tệp `.bat`, đóng cửa sổ, Ctrl+C, mã thoát mà `npm` trả về, thời gian hệ điều hành cho phép khi đóng cửa sổ. Nhóm test `tat-may-chu.test.ts` tự bỏ qua trên Windows.
2. Các số đo thời gian và bộ nhớ của D2-01 đến D2-03 lấy trên máy thử (4 nhân, 16 GB); trên máy ít bộ nhớ hơn thì tiến trình chết sớm hơn.
3. Người kiểm không có mã băm riêng từng tệp của lần 1 cho phần lớn mã máy chủ (lần 1 chỉ ghi mã băm gộp), nên không so được từng tệp xem còn tệp nào đổi ngoài danh sách được báo. Bù lại: toàn bộ 603 test và lượt bốn quyền trên trình duyệt đều chạy trên bản hiện tại.
4. Các mục 1 đến 12 ở phần "Những gì CHƯA kiểm chứng" của lần 1 vẫn nguyên.

## L2.8. Mã băm các tệp đã kiểm ở lần 2 (SHA-256, 12 ký tự đầu)

- Toàn bộ `src/`, `prisma/` (không tính `prisma/generated/`) và `mocks/`, 132 tệp: mã băm gộp `ea390edf7d07`.
- `app/` và `scripts/`, 14 tệp: mã băm gộp `5ea70cb12fcf`.
- Cách tính (đứng trong `nq04/`): `LC_ALL=C find <các thư mục> -type f | LC_ALL=C sort | xargs sha256sum | sha256sum`.
- Thư mục `tests/` tại lần chạy cuối: xem dòng cuối của khối dưới.

```
cf981fc8510f  README.md
0d495218cb33  ARCHITECTURE.md
4b61a082f39b  GIAO-DIEN.md
d181c017bc85  .env.example
384102d89437  package.json
79d96d33835f  package-lock.json
813955bdb82c  cai-dat.bat
0ca33e08cda5  chay.bat
95f5383b988b  dat-lai-quan-tri.bat
c0eb97d1ea76  nap-du-lieu-mau.bat
5213eecee63d  docs/HUONG-DAN-CAI-DAT.md
d7740ccdf567  docs/HUONG-DAN-DUNG-THU-DOT-1.md
76103da32231  app/main.tsx
3c3a511a970a  app/lib/zod-cau-hinh.ts
68627264aea7  src/api/server.ts
af6ddf21801b  src/services/doc-tep-xlsx.ts
e49e2079795d  src/services/nhap-danh-sach-service.ts
26e34612695b  src/auth/auth-service.ts
e890b7a42eec  src/auth/session.ts
7545c5aa0c27  src/auth/middleware.ts
43f9c702607a  src/core/nhan.ts
64069ee3c732  src/hooks/use-het-phien.ts
b9f3711df113  src/hooks/use-chan-roi-trang.ts
a38f1da4605e  src/components/chung/nhan-tai-khoan.tsx
1001b29650be  src/components/khung/nut-dang-xuat.tsx
b25bcc1bbe70  src/components/phieu/hop-roi-trang.tsx
d25c2aa8b8a0  src/components/nhap/bang-xem-truoc.tsx
50c22bfb1530  src/components/ui/_mau/TrangMau.tsx
06da3ec99bf1  src/components/ui/tieu-de-trang.tsx
693f55449a46  src/pages/quan-tri/tai-khoan.tsx
99fba45c728d  src/pages/quan-tri/nhap-danh-sach.tsx
c543cdcdfd49  src/styles/bang.css
f8173bc142b6  src/styles/bieu-mau.css
e50ccc95cb33  src/styles/mo-rong.css
abd964704f5a  src/styles/nen.css
48c09244a338  src/styles/khung.css
87eff2bf2265  tests/ (32 tệp, gộp, cùng cách tính)
```

## L2.9. Phạm vi ghi và tiến trình của người kiểm ở lần 2

- Chỉ tạo và sửa tệp trong `nq04/tests/` và tệp `nq04/AUDIT.md` này. Không sửa mã tính năng, tài liệu, cấu hình. Không dùng git. Không cài thêm gói.
- Có chạy `npm run build` theo yêu cầu; lệnh này chỉ tạo lại `dist/` và mã Prisma sinh ra, đều nằm trong `.gitignore`.
- Mọi CSDL thử, tệp thử, mật khẩu thử nằm ngoài kho mã. Tệp thật của Ban không được chép vào kho; không tên đơn vị hay tên đăng nhập thật nào được ghi vào tệp test hay báo cáo.
- Các máy chủ thử do người kiểm bật (cổng 3106) đều đã tắt theo đúng mã tiến trình của chúng. Không đụng tới máy chủ thử của agent khác.

---

# HỒ SƠ LẦN KIỂM 1 (giữ nguyên văn)

Kết quả của lần 1: trạng thái `PASSED`; 545 test, 543 đạt, 2 hỏng (do D1-01 và D1-02, nay đã sửa). Các số, mã băm và kết luận từ đây trở xuống là của lần 1.

---

## 1. Kết luận

1. Ba điều kiện "Đạt khi" của đợt 1 đều **đạt**, đo cả bằng test tự động, bằng API thật và trên giao diện thật trong trình duyệt (mục 2).
2. Không tìm thấy lỗ hổng rò rỉ khóa bí mật, chèn SQL, XSS, CSRF hay vượt quyền (IDOR). Đơn vị A không đọc được dữ liệu đơn vị B bằng trang lẫn bằng API; người chưa đăng nhập không thấy số liệu nào.
3. Kho mã không chứa mật khẩu thật, khóa bí mật, tên đơn vị thật, tên đăng nhập thật, bản sao tệp Excel hay tệp đặc tả của Ban.
4. `npm audit --omit=dev`: 0 lỗ hổng (275 gói chạy thật). `npm audit` đầy đủ: 0 lỗ hổng.
5. Còn 8 phát hiện mức Thấp (mục 7): một vi phạm CSP bị chặn đúng nhưng lặp lại ở mỗi lần nạp trang; một chuỗi mật khẩu minh họa ghi cứng trong trang tự kiểm của bản thiết kế; trần giải nén tệp Excel còn rộng; mật khẩu gõ nhầm vào ô tên đăng nhập bị lưu vào nhật ký; ba lỗi nhỏ về giao diện và tài liệu; một trường hợp biên của cấu hình hết phiên.
6. Điều kiện bắt buộc trước khi chạy chính thức (không tính là lỗi của đợt 1, đã ghi trong tài liệu): HTTPS và ý kiến của bộ phận công nghệ thông tin Tỉnh ủy; chạy thử bốn tệp `.bat` trên máy Windows thật.

---

## 2. Ba điều kiện "Đạt khi" của đợt 1

| Điều kiện | Kết quả | Bằng chứng (tự đo) |
|---|---|---|
| 1. Nhập được file 192 tài khoản | **Đạt** | Test tự động `tests/nghiem-thu-192.test.ts` (10 test, tệp 195 dòng tự sinh bằng tên mẫu). Tệp thật của Ban qua API: đọc 195 dòng, xem trước 192 "Sẽ tạo", 0 "Đã có", 3 "Không cấp", 0 "Lỗi"; tạo 192 tài khoản; tệp Word có 192 phiếu; tổng 1,64 giây. Tệp thật qua giao diện (Chromium): cùng số đếm, hiện "Đã tạo 192 tài khoản.", tải được tệp Word 192 phiếu với 192 tên đăng nhập và 192 mật khẩu tạm khác nhau; từ lúc chọn tệp đến lúc có tệp phiếu 1,8 giây (yêu cầu dưới 60 giây). Nhập lại cùng tệp: 0 "Sẽ tạo", 192 "Đã có", không tạo thêm. |
| 2. Đơn vị A không mở được dữ liệu của đơn vị B, kể cả khi gõ thẳng địa chỉ | **Đạt** | `tests/phan-quyen.test.ts` (134 test: mọi endpoint, đủ bốn quyền và người chưa đăng nhập). Trên giao diện với dữ liệu mẫu: đơn vị A gọi API hồ sơ của 24 đơn vị khác đều nhận 404; gõ thẳng `/don-vi/<số của B>` hiện "Không tìm thấy trang", tiêu đề thẻ không lộ tên B; `/don-vi` và mọi trang quản trị hiện "Không có quyền", API trả 403. Lặp lại trên dữ liệu thật (192 đơn vị, A là phiếu đầu, B là phiếu cuối): trang không có dữ liệu của B, API trả 404 không kèm tên B, API danh sách trả 403, `/api/don-vi/cua-toi` chỉ trả hồ sơ của A. |
| 3. Sai 5 lần bị khóa 15 phút | **Đạt** | `tests/khoa-dang-nhap.test.ts` (28 test, gồm bất biến số lượt thử khi nhiều yêu cầu đến cùng lúc và đồng hồ giả chạy đủ 15 phút). Trên giao diện: bốn lần sai đầu hiện câu chung "Tên đăng nhập hoặc mật khẩu chưa đúng."; lần thứ 5 hiện "Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút."; thời điểm hết khóa do máy chủ trả cách hiện tại 15,00 phút; trong lúc khóa gõ đúng mật khẩu vẫn không vào được và không kéo dài thời gian khóa; quản trị thấy nhãn "Tạm khóa đến HH:MM" (giờ Việt Nam) và mở khóa được; nhật ký ghi 5 dòng sai mật khẩu và 1 dòng bị từ chối vì tạm khóa. Tự hết khóa theo đồng hồ thật: đo trên máy chủ riêng đặt thời gian khóa 1 phút (30 giây vẫn khóa, 62 giây vào được). |

---

## 3. Test tự động (Việc 1)

- **Lệnh:** `npm test` (đứng trong `nq04/`; chạy Vitest với `tests/vitest.config.ts`). Kiểm kiểu: `npx tsc --noEmit` (thoát 0, gồm cả thư mục `tests/`).
- **Kết quả lần chạy cuối:** 17 tệp test, **545 test: 543 đạt, 2 hỏng**, khoảng 75 giây.
- Bộ test tự tạo CSDL tạm từ các tệp migration ở thư mục tạm của hệ điều hành, không dùng `du-lieu/`, không cần tệp thật của Ban, không để lại tệp trong kho (đã so mã băm `du-lieu/nq04.db` trước và sau: không đổi). Mật khẩu dùng trong test sinh ngẫu nhiên lúc chạy.

| Tệp test | Số test | Nội dung chính |
|---|---|---|
| `phan-quyen.test.ts` | 134 | Bảng mọi endpoint × bốn quyền × chưa đăng nhập; IDOR; gán hàng loạt trường lạ bị từ chối |
| `khoa-dang-nhap.test.ts` | 28 | Sai 5 lần khóa 15 phút; bất biến khi gửi đồng thời; hết khóa; mở khóa; giới hạn theo IP |
| `mat-khau.test.ts` | 46 | Chính sách mật khẩu; buộc đổi lần đầu; băm argon2id; đổi và đặt lại thu hồi phiên |
| `phien-csrf.test.ts` | 43 | Cookie HttpOnly, SameSite=Strict; hết phiên do không thao tác và hết hạn tuyệt đối; CSRF; kiểm cùng nguồn; `ALLOWED_HOSTS` |
| `core-chuan-hoa.test.ts` | 39 | Chuẩn hóa tên, bỏ dấu, tạo tên đăng nhập, hai kiểu đặt dấu thanh |
| `nhap-danh-sach.test.ts` | 36 | Xem trước, tạo, hủy, nhập lại; dòng lỗi chặn cả lô |
| `tep-doc-hai.test.ts` | 37 | Tệp không phải ZIP, ZIP hỏng, bom nén, đường dẫn lạ trong ZIP, XML độc hại, quá kích thước, quá số dòng |
| `nghiem-thu-192.test.ts` | 10 | Tệp 195 dòng (tên mẫu): 192 tạo, 3 không cấp, 192 phiếu, dưới 60 giây |
| `phieu-giao.test.ts` | 15 | Tải một lần, đúng người, hết hạn, không lưu đĩa |
| `quan-tri-tai-khoan.test.ts` | 28 | Cấp, khóa, mở khóa, đặt lại, cấp lại hàng loạt; không tự khóa mình |
| `nhat-ky.test.ts` | 23 | Ghi đủ hành động; không có đường sửa, xóa; trigger CSDL chặn UPDATE, DELETE |
| `bi-mat.test.ts` | 11 | Không có mật khẩu dạng rõ trong CSDL, tệp WAL, log, phản hồi |
| `header.test.ts` | 16 | CSP đủ 10 chỉ thị; nosniff; no-referrer; `no-store` cho `/api`; lỗi 500 không lộ nội bộ; tệp tĩnh không thoát thư mục |
| `du-lieu-mau.test.ts` | 17 | Nạp, từ chối khi có đơn vị thật, xóa bằng cụm từ, không đụng dữ liệu thật và nhật ký |
| `du-lieu-vao.test.ts` | 20 | zod strict; chuỗi SQL chỉ là chữ; quét tĩnh không có SQL thô nối chuỗi, không eval, không shell |
| `lenh-may-chu.test.ts` | 12 | Chạy thật `cai-dat`, `dat-lai-quan-tri`, `du-lieu-mau` trên CSDL tạm |
| `quet-tinh.test.ts` | 30 (28 đạt, **2 hỏng**) | Quét mã trình duyệt (innerHTML, eval, địa chỉ ngoài), bộ nhớ trình duyệt, ranh giới import, không xếp hạng, vệ sinh kho mã |

**Hai test hỏng, giữ nguyên vì là lỗi của mã:**

1. `quet-tinh.test.ts` › "jitless được bật TRƯỚC khi bất kỳ lược đồ zod nào được tạo" → phát hiện **D1-01**.
2. `quet-tinh.test.ts` › "không gán sẵn mật khẩu, khóa bí mật bằng chuỗi cố định trong mã, cấu hình, tài liệu, tệp chạy" → phát hiện **D1-02**.

---

## 4. Chạy với tệp thật của Ban qua API (Việc 2)

Chạy trên máy chủ riêng của người kiểm, CSDL tạm nằm ngoài kho mã. Tệp thật không được chép vào kho; báo cáo này chỉ ghi số đếm.

| Số đo | Giá trị |
|---|---|
| Tệp | 19.415 byte, 4 trang tính, 195 dòng dữ liệu, 8 cột |
| Xem trước | 195 dòng: 192 "Sẽ tạo", 0 "Đã có", 3 "Không cấp", 0 "Lỗi" |
| Thực hiện | 192 tài khoản quyền Đơn vị, 192 đơn vị (166 xã, phường; 14 sở, ngành; 12 cơ quan có việc riêng); 3 dòng "Không cấp" không tạo gì |
| Phiếu giao | Tệp Word 19.373 byte, `Cache-Control: no-store`, 192 phiếu, 191 ngắt trang, 192 tên đăng nhập khác nhau, 192 mật khẩu tạm khác nhau (12 ký tự, bộ 56 ký tự dễ đọc) |
| Tải lần hai | 410 (đã tải rồi) |
| Nhập lại cùng tệp | 192 "Đã có"; gọi thực hiện trả 409 |
| Thời gian | Đăng nhập 84 ms; xem trước 125 ms; tạo 1.275 ms; tải phiếu 189 ms; **tổng 1,64 giây** |
| Log máy chủ | Không có mật khẩu quản trị, không có mật khẩu tạm; token phiếu bị che; không có cookie hay token CSRF |
| CSDL và tệp WAL | Không có mật khẩu dạng rõ (dò cả UTF-8 và UTF-16) |

---

## 5. Chạy trên trình duyệt (Việc 3)

Cách làm: `npm run build`; hai CSDL tạm ngoài kho; mật khẩu `quantri` sinh ngẫu nhiên, đưa vào `npm run cai-dat` qua đầu vào chuẩn; máy chủ `node dist/server/index.js` ở `127.0.0.1:3106`; Chromium không giao diện điều khiển bằng Playwright. Mã nguồn không đổi từ lúc dựng đến lúc đo xong (mục 11).

### 5.1. Tóm tắt các lượt

| Lượt | Nội dung | Số điểm kiểm | Kết quả |
|---|---|---|---|
| 1 | Bốn quyền: trang vào đầu tiên, mục menu, gõ thẳng địa chỉ ngoài quyền (trang và API), chưa đăng nhập | 115 | 108 đạt; 5 là D1-01; 2 là lỗi của kịch bản đo (đã xác minh không phải lỗi phần mềm) |
| 2 | Khóa sau 5 lần sai trên giao diện; hộp xác nhận bằng bàn phím; cấp, đặt lại, khóa tài khoản; XSS qua tệp Excel và tên tệp; rời trang khi chưa tải phiếu | 49 + 11 đo bổ sung | 48 đạt; 1 là lỗi của kịch bản đo (chọn nhầm phần tử chứa mật khẩu tạm). Ba điểm liên quan đã đo lại bằng đúng phần tử ở dòng "Bổ sung": đạt |
| 3 | Bảng rà `GIAO-DIEN.md` mục 19 ở 1440, 1024, 768, 390, 320 px, 26 trạng thái trang | 134 | 132 đạt; 2 là D1-06 |
| 4 | Bàn phím: Tab hai chiều, viền tiêu điểm, menu "Mục" trên điện thoại, bản in, không xếp hạng, định dạng ngày | 52 | 49 đạt; 3 là D1-05 |
| 5 | Xóa dữ liệu mẫu qua giao diện; dải "Số liệu minh họa" | 14 | Mọi điểm đạt (1 lỗi của kịch bản đo, đã xác minh lại) |
| 6 | Máy chủ riêng thứ hai (hết phiên sau 1 phút): tệp thật trên giao diện, đơn vị A và B thật, hết phiên | 17 | 17 đạt |
| Bổ sung | Đăng xuất và đóng thẻ khi chưa tải phiếu; mật khẩu tạm chỉ hiện một lần; tên đăng nhập 50 ký tự; dữ liệu thật ở 390 và 320 px; tự hết tạm khóa theo đồng hồ thật; người đang thao tác với thời gian hết phiên 1 phút | 38 | 24 đạt; 14 là D1-06; riêng phép đo hết phiên dẫn tới D1-08 |

### 5.2. Bốn quyền

| Quyền | Trang vào đầu tiên | Mục trên thanh | Ngoài quyền |
|---|---|---|---|
| Đơn vị | `/viec-cua-don-vi` (lần đầu bị buộc sang `/doi-mat-khau`; trong lúc đó mọi trang khác chuyển về trang đổi mật khẩu, API trả 403) | "Việc của đơn vị" | `/don-vi`, `/tong-quan`, mọi trang quản trị: "Không có quyền"; API: 403; hồ sơ đơn vị khác: "Không tìm thấy trang", API 404 |
| Thẩm định | `/tong-quan` | "Tổng quan", "Hồ sơ đơn vị" | Trang và API quản trị bị từ chối; danh sách đơn vị không có tên đăng nhập |
| Lãnh đạo | `/tong-quan` | "Tổng quan", "Hồ sơ đơn vị" | Như Thẩm định |
| Quản trị | `/quan-tri/tai-khoan` (không bị buộc đổi mật khẩu) | "Quản trị", "Hồ sơ đơn vị" | `/viec-cua-don-vi`, `/tong-quan`: bị từ chối |

Chưa đăng nhập: 13 địa chỉ thử đều chuyển về `/dang-nhap`; mọi API dữ liệu trả 401; trang Đăng nhập chỉ có hai ô; không có trang xem công khai. Sau khi đăng xuất hoặc hết phiên, bấm "Quay lại" không mở lại được dữ liệu.

### 5.3. Phiên làm việc

- Cookie phiên: `HttpOnly`, `SameSite=Strict`, `Path=/`. Token CSRF chỉ nằm trong bộ nhớ của trang. `localStorage` chỉ có một mốc thời gian; không dùng `sessionStorage`.
- Không thao tác đủ thời gian cấu hình (đo với 1 phút): trang tự về Đăng nhập sau 60 giây, có câu "Phiên làm việc đã hết vì không thao tác trong 1 phút.", API trả 401.
- Quản trị đặt lại mật khẩu hoặc khóa tài khoản: phiên đang mở của người đó chết ở thao tác kế tiếp, mật khẩu cũ không dùng được.
- Mật khẩu tạm: 12 ký tự, chỉ nằm trong đúng một phản hồi API (lệnh cấp hoặc đặt lại) và một chỗ trên trang. Sau khi bấm "Đã ghi lại, ẩn mật khẩu", tải lại trang hoặc rời trang rồi quay lại: không còn trong trang, `localStorage`, `sessionStorage`, cookie đọc được, `history.state`; không phản hồi API nào trả lại; nhật ký có dòng đặt lại nhưng không có mật khẩu.
- Khi còn danh sách giao tài khoản chưa tải: chuyển trang, bấm "Đăng xuất" đều có hộp hỏi lại; đóng thẻ hoặc tải lại trang thì trình duyệt hỏi lại.

### 5.4. XSS và CSP

- Nhập tệp Excel có tên đơn vị chứa thẻ `<img onerror>`, `<script>`, `<svg onload>`, biểu thức `{{...}}`, thẻ định dạng; tên tệp tải lên cũng chứa thẻ HTML. Ở bước xem trước, danh sách tài khoản, hộp xác nhận, danh sách và hồ sơ đơn vị, tiêu đề thẻ trình duyệt, nhật ký: tất cả hiện nguyên dạng chữ; không phần tử nào bị chèn; không đoạn mã nào chạy. Trong tệp Word, tên đơn vị cũng là chữ thường.
- Không có yêu cầu mạng nào ra ngoài máy chủ ở mọi lượt. Không có lỗi trang.
- Vi phạm CSP ghi nhận được: chỉ một loại, xem D1-01.

### 5.5. Bảng rà `GIAO-DIEN.md` mục 19

| Điểm | Kết quả |
|---|---|
| 1. Dải và dòng chân "Số liệu minh họa" khi còn dữ liệu mẫu | Đạt ở mọi trang đo; xóa dữ liệu mẫu thì mất ngay, không cần tải lại; bản vừa cài không có dải |
| 2. Chữ từ 16px | Đạt (đã tự kiểm công cụ đo bằng phần tử vi phạm chèn thử) |
| 3. Ô nhập, ô chọn, nút cao từ 44px | Đạt |
| 4. Không tràn ngang ở 320, 390, 1440 px | Đạt với dữ liệu mẫu ở cả năm bề rộng và với dữ liệu thật ở 390 px. **Chưa đạt** khi có chuỗi dài không dấu cách: D1-06 |
| 5. Tương phản từ 4,5:1 | Đạt |
| 6. Không có địa chỉ mạng ra ngoài | Đạt (quét tĩnh và theo dõi mạng) |
| 7. Không xếp hạng đơn vị | Đạt (danh sách chỉ có các cột Tên đơn vị, Loại, Mục việc riêng, Biểu số riêng) |
| 8. Dữ liệu mẫu chỉ dùng tên mẫu | Đạt |
| 9. Ngày dạng dd/mm/yyyy | Đạt; không có ngày dạng máy trên trang |
| 12, 16. Trạng thái có chữ; lỗi có nhãn và ký hiệu | Đạt |
| 17. Ô sai có `aria-invalid` và `aria-describedby` | Đạt |
| 18. Tab hai chiều ở 390, 1024, 1440 px, viền tiêu điểm 3px | Đạt, **trừ** ô đánh dấu chọn dòng: D1-05 |
| 19. Nút "Mục" trên điện thoại | Đạt: Enter và phím cách mở, Esc đóng và trả tiêu điểm, chọn mục xong tự đóng |
| 20. Bản in | Đạt ở một trang (hồ sơ đơn vị): nền trắng, chữ tối, ẩn thanh điều hướng, còn dòng "Số liệu minh họa", tạo được bản A4. Chưa in ra máy in thật |
| 23. Một cổng đăng nhập, hai ô | Đạt |
| 24. Không có trang công khai | Đạt |
| 25. Phông đã nạp | Đạt (Noto Serif, Source Sans 3; không chữ nào rơi về phông dự phòng) |
| 10, 11, 13, 14, 15, 21, 28, 29 | Chưa áp dụng ở đợt 1 (chưa có trang số liệu, tổng hợp, tệp đính kèm) |
| 22, 26, 27, 30 | Xem bằng mắt qua ảnh chụp: không có menu dọc bên trái, không có cờ hay huy hiệu tự vẽ, ô huy hiệu ghi "Chỗ đặt huy hiệu (chờ Ban cung cấp)". Không đo tự động được toàn bộ |

Hộp xác nhận: `role="dialog"`, `aria-modal`, có tiêu đề và mô tả; khi mở tiêu điểm nằm ở nút "Hủy"; Tab chỉ đi vòng trong hộp; Esc đóng, không thực hiện thao tác, tiêu điểm về nút đã bấm. Xóa dữ liệu mẫu đòi gõ đúng cụm từ.

---

## 6. Rà tĩnh, tài liệu, tệp `.bat` (Việc 4)

### 6.1. Kho mã không chứa bí mật và dữ liệu thật

Quét 188 tệp (không tính `node_modules`, `dist`, `du-lieu`, mã Prisma sinh ra):

- Tên đầy đủ của đơn vị trong tệp thật: 1 lần trùng, là chính tên Ban Nội chính Tỉnh ủy (được phép).
- Tên đăng nhập trong tệp thật: 0 lần trùng (so theo từ và theo chuỗi con).
- Phần tên riêng của các xã, phường (đã bỏ dấu): 5 cụm trùng ngẫu nhiên, gồm 4 từ thường khác dấu và 1 tên nền văn hóa trong một chú thích mã về hoa văn trang trí; không cụm nào chỉ một đơn vị.
- Bản sao tệp Excel hoặc tệp đặc tả: không có (so mã băm và tên tệp); 0 trong 217 dòng dài của đặc tả xuất hiện nguyên văn.
- Mật khẩu, khóa riêng, token, chuỗi băm: không có, trừ D1-02 (chuỗi minh họa). `.env.example` chỉ có dòng chú thích. `.gitignore` có `.env`, `du-lieu/`, `dist/`, `node_modules/`.

### 6.2. Phụ thuộc

`npm audit --omit=dev`: 0 lỗ hổng mọi mức. `npm audit`: 0 lỗ hổng.

### 6.3. Bốn tệp `.bat` (đọc từng dòng; **chưa chạy trên Windows**)

Đều dùng xuống dòng CRLF, chỉ có ký tự ASCII, không BOM. Đều có `cd /d "%~dp0"` (đường dẫn có khoảng trắng dùng được), kiểm Node.js từ 22, gọi `npm` bằng `call`, kiểm lỗi sau từng bước, `pause` trước khi thoát. `nap-du-lieu-mau.bat` tạo `.env` bằng `>.env echo PORT=3005` (không dính dấu cách thừa; giá trị được cắt khoảng trắng khi đọc), không ghi đè `.env` đã có, tự bỏ `.env` vừa tạo nếu nạp lỗi. Không thấy lỗi chặn. Ghi chú nhỏ ở INFO-06.

### 6.4. Tài liệu (`README.md`, `docs/`)

Đã đối chiếu 40 câu và nhãn được tài liệu trích dẫn với mã (tên nút, câu thông báo, cổng 3004 và 3005, tên tệp phiếu, giới hạn 2 MB và 2.000 dòng, quy tắc tên đăng nhập 3 đến 50 ký tự, sáu tên cột, 6 tài khoản thử). Tài liệu không hướng dẫn thao tác kém an toàn (không bảo truyền mật khẩu qua dòng lệnh, chỉ mở tường lửa cho mạng riêng), không hứa tính năng chưa có, có ghi rõ tệp `.bat` chưa chạy thử trên Windows và đường truyền chưa mã hóa. Chỗ chưa khớp: D1-07. Đề nghị bổ sung: INFO-04.

---

## 7. Phát hiện

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D1-01 | Thấp | `app/main.tsx:12` | `jitless` của zod bật quá muộn, mỗi lần nạp trang sinh một vi phạm CSP (bị chặn) | `frontend` |
| D1-02 | Thấp | `src/components/ui/_mau/TrangMau.tsx:228` | Chuỗi mật khẩu minh họa ghi cứng trong mã | `ui-layout` |
| D1-03 | Thấp | `src/services/doc-tep-xlsx.ts:21` | Trần giải nén 30 MB cho phép quản trị làm nghẽn máy chủ khoảng 10 giây | `backend` |
| D1-04 | Thấp | `src/auth/auth-service.ts:125` | Mật khẩu gõ nhầm vào ô tên đăng nhập bị lưu vào nhật ký | `backend` |
| D1-05 | Thấp | `src/styles/bang.css:81`, `src/styles/nen.css:69` | Ô đánh dấu chọn dòng không có viền tiêu điểm 3px | `ui-layout` |
| D1-06 | Thấp | `src/styles/bang.css:27`, `src/styles/mo-rong.css:13` | Chuỗi dài không dấu cách làm cả trang tràn ngang trên điện thoại | `ui-layout` |
| D1-07 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-1.md:94`, `:96`; `src/core/nhan.ts:26-28` | Nhãn trạng thái trong hướng dẫn không khớp giao diện; hai cách gọi cho cùng một trạng thái | `ops-docs`, `frontend` |
| D1-08 | Thấp | `src/hooks/use-het-phien.ts:6` | Nhịp báo hoạt động cố định 5 phút, lệch khi đặt thời gian hết phiên dưới 5 phút | `frontend` |

### D1-01 (Thấp, `frontend`): vi phạm CSP ở mỗi lần nạp trang

- **Tệp:** `app/main.tsx:12` (lệnh `z.config({ jitless: true })`), đứng sau các lệnh import ở dòng 7 đến 9.
- **Tái hiện:** `npm run build`, chạy máy chủ, mở bất kỳ trang nào bằng Chromium và nghe sự kiện `securitypolicyviolation` (hoặc xem bảng Console). Mỗi lần nạp trang có đúng một vi phạm `script-src` loại `eval` tại tệp `assets/index-*.js`. Đo: 5 trên 5 lần nạp trang ở lượt 1.
- **Nguyên nhân:** các lệnh import chạy trước thân mô-đun. `./lib/phien` và `./router` kéo theo các trang tạo lược đồ zod ngay khi nạp (ví dụ `src/pages/dang-nhap.tsx:16`); zod thử `new Function` trước khi `jitless` được bật.
- **Ảnh hưởng:** CSP chặn đúng và zod tự chuyển sang cách không dùng eval, nên chức năng và độ an toàn không đổi. Nhưng yêu cầu "dùng bình thường không vi phạm CSP" chưa đạt, và dòng lỗi lặp lại làm khó nhận ra một vi phạm thật.
- **Đề nghị sửa:** đưa `z.config({ jitless: true })` vào một mô-đun riêng chỉ import `zod`, rồi import mô-đun đó trước mọi mô-đun ứng dụng trong `app/main.tsx`.
- **Test:** `tests/quet-tinh.test.ts` (đang hỏng có chủ ý).

### D1-02 (Thấp, `ui-layout`): chuỗi mật khẩu minh họa ghi cứng

- **Tệp:** `src/components/ui/_mau/TrangMau.tsx:228` (thuộc tính `matKhau` của thành phần mẫu).
- **Tái hiện:** `npm test`, test "không gán sẵn mật khẩu, khóa bí mật bằng chuỗi cố định" báo đúng dòng này.
- **Ảnh hưởng:** chuỗi này không phải mật khẩu của tài khoản nào và trang tự kiểm không nằm trong bản dựng (đã có test). Đây là vi phạm hình thức quy tắc 4 của `ARCHITECTURE.md` mục 3 và làm công cụ quét bí mật báo động.
- **Đề nghị sửa:** thay bằng chuỗi nhìn là biết minh họa, có chữ `vi-du` hoặc `mau` (bộ quét chấp nhận các chuỗi này).

### D1-03 (Thấp, `backend`): trần giải nén tệp Excel còn rộng

- **Tệp:** `src/services/doc-tep-xlsx.ts:21` (`GIAI_NEN_TOI_DA` 30 MB), `:23` (trần 2.000.000 ô).
- **Tái hiện:** tài khoản Quản trị tải lên một tệp `.xlsx` khoảng 30 KB mà phần XML sau giải nén khoảng 29 MB. Tiến trình máy chủ bận khoảng 10 giây và bộ nhớ tăng 0,5 đến 0,8 GB (đo trên máy thử); trong lúc đó mọi người dùng khác phải chờ.
- **Ảnh hưởng:** chỉ người có quyền Quản trị đã đăng nhập làm được (có kiểm CSRF và cùng nguồn). Không lộ dữ liệu. Trên máy ít bộ nhớ có thể làm hệ thống chậm rõ.
- **Đề nghị sửa:** hạ trần tổng (ví dụ 8 MB), thêm trần cho từng mục trong ZIP, và chỉ cho một lượt đọc tệp chạy tại một thời điểm.

### D1-04 (Thấp, `backend`): mật khẩu gõ nhầm vào ô tên đăng nhập bị lưu vào nhật ký

- **Tệp:** `src/auth/auth-service.ts:125` (`tenGhi`), dùng ở dòng 143.
- **Tái hiện:** ở trang Đăng nhập, gõ một chuỗi hợp mẫu tên đăng nhập (chữ, số, dấu chấm, gạch dưới, gạch ngang, 3 đến 50 ký tự) vào ô "Tên đăng nhập" rồi bấm Đăng nhập. Nhật ký có dòng "Đăng nhập không thành công" mang chuỗi đó (đã đổi về chữ thường) ở cột tên đăng nhập; Quản trị đọc được ở trang Nhật ký.
- **Ảnh hưởng:** người dùng gõ nhầm mật khẩu vào ô tên đăng nhập (lỗi hay gặp) thì mật khẩu, ở dạng chữ thường, nằm lại trong nhật ký không xóa được.
- **Đề nghị sửa:** chỉ ghi tên đăng nhập vào nhật ký khi có tài khoản mang tên đó; trường hợp còn lại để trống.

### D1-05 (Thấp, `ui-layout`): ô đánh dấu chọn dòng không có viền tiêu điểm 3px

- **Tệp:** `src/styles/bang.css:81-86` (ô đánh dấu trong bảng, không có luật `:focus-visible`); `src/styles/nen.css:69-75` (luật viền 3px chỉ áp cho liên kết, nút, `summary`); `src/styles/bieu-mau.css:52-57` (chỉ áp cho ô trong `.truong`).
- **Tái hiện:** trang Quản trị → Tài khoản, bấm Tab tới ô "Chọn tài khoản ...". Viền tiêu điểm là viền mặc định của trình duyệt (`outline: auto 1px`). Đo ở 1440, 1024, 390 px: cả 9 ô đánh dấu trên trang.
- **Ảnh hưởng:** chưa đạt `GIAO-DIEN.md` mục 19 điểm 18; người dùng bàn phím khó thấy vị trí hơn các điều khiển khác.
- **Đề nghị sửa:** thêm luật `:focus-visible` (viền 3px màu `--chu`, lệch 2px) cho ô đánh dấu trong bảng, hoặc mở rộng luật chung ở `nen.css` cho `input`, `select`, `textarea`.

### D1-06 (Thấp, `ui-layout`): chuỗi dài không dấu cách làm cả trang tràn ngang

- **Tệp:** `src/styles/bang.css:27` (`overflow-wrap: break-word` không thu được bề rộng tối thiểu của ô); `src/styles/bang.css:123-144` (bảng dạng khối trên điện thoại); `src/styles/mo-rong.css:13` (tiêu đề khối mật khẩu tạm).
- **Tái hiện 1 (dữ liệu hợp lệ):** cấp một tài khoản có tên đăng nhập 50 ký tự (hợp lệ theo `src/core/chuan-hoa.ts:3-4`). Ở bề rộng 390 px: trang Quản trị → Tài khoản rộng 465 px, Nhật ký 459 px, khối mật khẩu tạm 591 px. Ở 768 px: khối mật khẩu tạm 1.009 px, Nhật ký 912 px.
- **Tái hiện 2 (đã gặp với thao tác thật):** sau khi nhập một tệp Excel có tên tệp 48 ký tự không dấu cách, trang Nhật ký ở 320 px rộng 342 px (cột "Chi tiết" hiện tên tệp).
- **Tái hiện 3:** tên đơn vị là một chuỗi 47 ký tự không dấu cách: danh sách đơn vị ở 320 px rộng 354 px.
- **Không tràn:** dữ liệu mẫu ở cả năm bề rộng; dữ liệu thật (tên đăng nhập dài nhất 21 ký tự) ở 390 px qua 10 trang danh sách tài khoản và 10 trang danh sách đơn vị; trang "Tài khoản của tôi" với tên 50 ký tự.
- **Ảnh hưởng:** chưa đạt `GIAO-DIEN.md` mục 19 điểm 4 và mục 2 điểm 7 trong các trường hợp trên; chỉ ảnh hưởng trang của Quản trị, không mất dữ liệu.
- **Đề nghị sửa:** dùng `overflow-wrap: anywhere` cho ô bảng và cho tiêu đề khối mật khẩu tạm (hoặc `min-width: 0` kèm `grid-template-columns: minmax(0, 1fr)` cho khối dòng trên điện thoại).

### D1-07 (Thấp, `ops-docs` và `frontend`): nhãn trạng thái tài khoản không khớp

- **Tệp:** `docs/HUONG-DAN-DUNG-THU-DOT-1.md:94` ghi trạng thái "Bị khóa", giao diện hiện "Đã khóa" (`src/components/chung/nhan-tai-khoan.tsx:9`, `src/pages/quan-tri/tai-khoan.tsx:42`). Dòng 96 ghi sau khi mở khóa trạng thái trở về "Bình thường", nhưng tài khoản `so_maua` trong kịch bản chưa từng đăng nhập thành công nên giao diện hiện "Chưa đăng nhập lần nào"; dòng này cũng bỏ sót bước bấm "Mở khóa" trong hộp xác nhận.
- **Trong mã:** `src/core/nhan.ts:26-28` gọi là "Bị khóa", "Chưa đăng nhập" (dùng khi hiện chi tiết nhật ký), còn trang Tài khoản gọi là "Đã khóa", "Chưa đăng nhập lần nào".
- **Ảnh hưởng:** người tự thử theo bảng kiểm sẽ đánh dấu "không đạt" ở hai dòng dù phần mềm chạy đúng.
- **Đề nghị sửa:** `ops-docs` sửa hai dòng của hướng dẫn theo giao diện; `frontend` dùng một bảng nhãn duy nhất từ `src/core/nhan.ts` cho cả trang Tài khoản và Nhật ký.

### D1-08 (Thấp, `frontend`): nhịp báo hoạt động cố định 5 phút

- **Tệp:** `src/hooks/use-het-phien.ts:6` (`NHIP_BAO`), dùng ở dòng 74.
- **Tái hiện:** đặt `SESSION_IDLE_MINUTES=1` (giá trị hợp lệ từ 1 đến 1.440). Đăng nhập, di chuột và gõ phím liên tục 80 giây nhưng không làm gì gọi API. Trang vẫn mở, nhưng máy chủ đã hết phiên (API trả 401), vì trình duyệt chỉ báo hoạt động mỗi 5 phút.
- **Ảnh hưởng:** với mặc định 30 phút thì không xảy ra. Khi đặt dưới khoảng 6 phút, người đang gõ một biểu mẫu dài bị mất phiên dù vẫn thao tác. Hệ thống nghiêng về phía an toàn (đóng phiên), không mở thêm quyền.
- **Đề nghị sửa:** lấy nhịp báo bằng số nhỏ hơn giữa 5 phút và một phần ba thời gian hết phiên; hoặc ghi giới hạn này vào `.env.example`.

---

## 8. Ghi chú INFO (không tính vào kết luận)

- **INFO-01. Khóa tài khoản người khác.** Ai vào được trang Đăng nhập cũng có thể gõ sai 5 lần để khóa một tài khoản 15 phút, kể cả `quantri` (đã đo). Đây là hệ quả trực tiếp của đặc tả mục 3.3.7. Cách đỡ đã có: quản trị thứ hai, nút "Mở khóa", `dat-lai-quan-tri.bat`.
- **INFO-02. Thông báo tạm khóa cho biết tên đăng nhập có tồn tại** (đánh đổi 3 của Leader): xem mục 9.
- **INFO-03. Chính sách mật khẩu** chỉ xét độ dài từ 10 ký tự và khác tên đăng nhập, đúng đặc tả; không chặn mật khẩu phổ biến.
- **INFO-04. `ALLOWED_HOSTS`.** Khi để trống, máy chủ nhận mọi giá trị `Host`. Một trang web bên ngoài dùng kỹ thuật đổi DNS có thể đặt mình vào vị thế tương đương một máy trong mạng nội bộ chưa đăng nhập (thử đăng nhập, gây khóa tài khoản); không lấy được phiên của người dùng. Đề nghị `ops-docs` thêm vào hướng dẫn cài đặt: khi dùng thật, đặt `ALLOWED_HOSTS` bằng đúng địa chỉ và cổng của máy chủ.
- **INFO-05. HTTP trong mạng nội bộ** (đánh đổi 9): xem mục 9.
- **INFO-06. Tệp `.bat`.** (a) `if errorlevel 1` không bắt mã thoát âm (tiến trình sập hẳn); nên so `%errorlevel%` khác 0. (b) Không kiểm kết quả của `cd /d "%~dp0"`; chạy từ ổ mạng dạng `\\may\thu-muc` thì lệnh này thất bại, các bước sau dừng nhờ các kiểm tra khác nhưng câu báo lỗi khó hiểu. (c) Ở câu hỏi "Go C", nếu gõ chuỗi có dấu nháy kép thì lệnh `if` sai cú pháp, cửa sổ đóng mà không làm gì. (d) Khi tắt bằng Ctrl+C mà còn kết nối đang mở, máy chủ thoát sau tối đa 10 giây với mã 1, `chay.bat` sẽ in câu báo lỗi khởi động dù người dùng chủ động tắt.
- **INFO-07. `README.md:13`** viết "Không ai xóa hay sửa được nhật ký". Đúng với giao diện, API và lệnh SQL qua ứng dụng (có trigger chặn), nhưng người có quyền ghi tệp CSDL trên máy chủ vẫn can thiệp được. Nên viết "phần mềm không có chức năng xóa hay sửa nhật ký".
- **INFO-08. Lô xem trước** (`LoNhap`) không giới hạn số lượng và chưa có việc dọn định kỳ. Phiếu giao bị hủy nếu việc tạo tệp Word lỗi giữa chừng (đúng thiết kế "một lần", khi đó phải đặt lại mật khẩu).
- **INFO-09. Ô Excel bắt đầu bằng `=`, `+`, `-`, `@`** được lưu nguyên văn. Hiện không có chức năng xuất Excel; khi làm chức năng xuất ở đợt sau phải vô hiệu hóa công thức.
- **INFO-10. `npm run du-lieu-mau -- --van-nap`** bỏ qua bước từ chối khi đã có đơn vị thật; chỉ gọi được từ dòng lệnh trên máy chủ.
- **INFO-11. Bộ đếm lần sai** không tự giảm theo thời gian (4 lần sai hôm nay cộng 1 lần sai tuần sau vẫn khóa) cho đến khi đăng nhập đúng. Theo thiết kế.
- **INFO-12. Token CSRF** lưu dạng rõ trong bảng phiên. Theo thiết kế; ai đọc được CSDL thì đã có toàn quyền.
- **INFO-13. Quyền Quản trị** xem được hồ sơ mọi đơn vị (`don_vi.xem_tat_ca`). Theo ma trận quyền.
- **INFO-14. Gói JavaScript chính** 512 kB chưa nén. Ghi chú hiệu năng cho mạng chậm, không phải vấn đề bảo mật.
- **INFO-15. Mật khẩu tạm của một tài khoản** (cấp lẻ hoặc đặt lại): nếu quản trị chuyển sang trang khác khi mật khẩu còn hiện thì không có hộp hỏi lại (khác với danh sách giao tài khoản) và mật khẩu mất; phải đặt lại lần nữa. Đúng nguyên tắc "chỉ hiện một lần", trên khối có sẵn lời nhắc; có thể thêm hộp hỏi lại cho tiện.

---

## 9. Đánh giá độc lập các đánh đổi ở `ARCHITECTURE.md` mục 16

Không điểm nào đạt mức Trung bình trở lên trong phạm vi bản dùng thử nội bộ.

| Điểm | Đánh giá |
|---|---|
| 1, 2, 6, 7, 11 (thư mục riêng, công nghệ, tên đăng nhập tự tạo, phiếu Word, người làm `.bat`) | Không có hệ quả bảo mật |
| 3. Thông báo tạm khóa hiện rõ | Thấp, chấp nhận được. Câu báo xác nhận tên đăng nhập có tồn tại, nhưng tên đăng nhập suy ra được từ tên đơn vị, và khóa theo tài khoản cùng giới hạn theo IP vẫn có hiệu lực. Lợi ích cho người dùng ở xã lớn hơn rủi ro |
| 4. Thêm quy tắc mật khẩu không trùng tên đăng nhập | Tăng an toàn, không mâu thuẫn đặc tả |
| 5. Còn dòng lỗi thì không tạo tài khoản nào | An toàn hơn tạo một phần; đã đo trên giao diện |
| 8. Chỉ Quản trị xem nhật ký | Đúng nguyên tắc quyền tối thiểu |
| 9. Chạy HTTP trong mạng nội bộ | Chấp nhận cho bản dùng thử, đã ghi trong hướng dẫn. **Phải có HTTPS trước khi chạy chính thức**; nếu chạy chính thức mà vẫn HTTP thì là mức Cao (mật khẩu đi trên mạng dạng rõ) |
| 10. `.bat` chưa chạy trên Windows | Đúng, người kiểm cũng chỉ đọc mã (mục 6.3, INFO-06). Phải chạy thử trước khi giao |
| 12. Hai kiểu đặt dấu thanh coi là một tên | Giảm trùng đơn vị; có test |
| 13. Bản chính còn trống vẫn nạp được dữ liệu mẫu nếu chạy nhầm | Thấp, chấp nhận được: tệp `.bat` có lời cảnh báo và bước gõ "C", dải "Số liệu minh họa" hiện ngay, xóa lại được, dữ liệu thật và nhật ký không bị đụng (đã đo) |

---

## 10. Những gì CHƯA kiểm chứng

1. Bốn tệp `.bat` chưa chạy trên Windows; chưa thấy chữ tiếng Việt, ô gõ mật khẩu ẩn, Ctrl+C, hộp hỏi tường lửa trên Windows thật.
2. Chưa thử trên điện thoại thật và màn hình cảm ứng; chỉ đo bằng Chromium ở các bề rộng 1440, 1024, 768, 390, 320 px. Chưa thử Edge, Firefox, Safari.
3. Chưa in ra máy in thật; chỉ giả lập chế độ in và tạo bản A4 cho một trang.
4. Chưa mở tệp phiếu bằng Microsoft Word; chỉ đọc cấu trúc tệp và đếm ngắt trang.
5. Chưa chờ đủ 15 phút và 30 phút theo đồng hồ thật trên trình duyệt; đã đo bằng đồng hồ giả trong test, bằng thời điểm hết khóa do máy chủ trả (15,00 phút), và bằng cấu hình 1 phút trên đồng hồ thật.
6. Chưa thử từ một máy khác trong mạng nội bộ; chỉ thử trên chính máy chạy.
7. Chưa thử triển khai sau HTTPS hay máy chủ trung gian (`TRUST_PROXY`, `COOKIE_SECURE=true`) trên trình duyệt.
8. Chưa thử trình đọc màn hình; chỉ kiểm thuộc tính ARIA, thứ tự Tab và tiêu điểm.
9. Chưa thử tải nhiều người dùng cùng lúc ngoài các test đồng thời về đăng nhập; chưa thử chạy dài ngày.
10. Chưa làm thử quy trình sao lưu, phục hồi và cập nhật bằng tay ghi trong hướng dẫn.
11. Chưa cài lại thư viện từ đầu (`npm ci`) vì nhiệm vụ không cho cài; bộ test chạy trên `node_modules` đang có.
12. Hệ thống cũ ở gốc kho: ngoài phạm vi.

---

## 11. Mã băm các tệp đã kiểm (SHA-256, 12 ký tự đầu)

Mã nguồn không đổi từ trước lúc dựng bản chạy trình duyệt cho đến khi viết báo cáo này. Các tệp chốt muộn đã được đọc lại ở phiên bản dưới đây.

- Toàn bộ `src/`, `prisma/` (không tính mã sinh ra) và `mocks/`: mã băm gộp `a9ba3d9f4c50` (cách tính: liệt kê tệp, sắp theo `LC_ALL=C`, chạy `sha256sum` cho từng tệp, rồi `sha256sum` của danh sách đó).
- Thư mục `tests/` (28 tệp) tại thời điểm chạy lần cuối: mã băm gộp `a523615f2536` (cùng cách tính).

```
c014cc7e8046  README.md
305796118e04  GIAO-DIEN.md
f9515e8e6373  ARCHITECTURE.md
eacd130cbb7f  .env.example
b76fdcdc9198  cai-dat.bat
765b22d7bd75  chay.bat
09f666a3860b  dat-lai-quan-tri.bat
dc1e2a336957  nap-du-lieu-mau.bat
4a955da02e1c  src/api/server.ts
57cd586b8e0c  docs/HUONG-DAN-CAI-DAT.md
fbbc761cd226  docs/HUONG-DAN-DUNG-THU-DOT-1.md
8d77b3c46167  scripts/cai-dat.ts
2806962a3469  scripts/chung.ts
13ec195b0ed6  scripts/dat-lai-quan-tri.ts
4f1e1b3a9e50  scripts/du-lieu-mau.ts
a41b089e61c7  app/index.html
25d7a584927a  app/lib/api-client.ts
3b183bc64484  app/lib/chuyen-huong.ts
36c6ba74a951  app/lib/dinh-dang.ts
e7395d9e896e  app/lib/phien.tsx
b3e23e6ad005  app/lib/query-client.ts
5162475be903  app/main.tsx
15c78f2dd870  app/router.tsx
8ce57d96a629  app/vite.config.ts
b9f3711df113  src/hooks/use-chan-roi-trang.ts
a7876365e155  src/hooks/use-gui.ts
eb98cd1cd504  src/hooks/use-het-phien.ts
adf13de27133  src/hooks/use-trang-thai-he-thong.ts
b7b468777c8b  src/hooks/use-trang.ts
859e21a6226f  src/hooks/use-tre.ts
366593f24931  src/pages/dang-nhap.tsx
a4871b1f7d86  src/pages/doi-mat-khau.tsx
0c4faf09a34d  src/pages/don-vi-chi-tiet.tsx
f326685c0441  src/pages/don-vi-danh-sach.tsx
ea9aa9787851  src/pages/quan-tri/du-lieu-mau.tsx
99fba45c728d  src/pages/quan-tri/nhap-danh-sach.tsx
428fb90c18c9  src/pages/quan-tri/nhat-ky.tsx
e0626d8e41d1  src/pages/quan-tri/tai-khoan.tsx
642fa9e74901  src/pages/tai-khoan-cua-toi.tsx
e275d5483aca  src/pages/tong-quan.tsx
0419be63c927  src/pages/trang-loi.tsx
a9d6a6b33dd3  src/pages/viec-cua-don-vi.tsx
e60fbc062d61  src/components/chung/chu-nhat-ky.ts
685e3413a8ff  src/components/chung/nhan-tai-khoan.tsx
3da68c317195  src/components/chung/tai-du-lieu.tsx
5a59410b5460  src/components/chung/thanh-quan-tri.tsx
d46d3978c032  src/components/khung/cong-vao.tsx
a480718b9835  src/components/khung/khung-ung-dung.tsx
2b7226362b62  src/components/khung/nut-dang-xuat.tsx
d25c2aa8b8a0  src/components/nhap/bang-xem-truoc.tsx
de9691dce6ba  src/components/nhap/buoc-chon-tep.tsx
642ba41a99a0  src/components/nhap/ten-tep.ts
fc7443776971  src/components/phieu/hop-roi-trang.tsx
fc6be3743e6d  src/components/phieu/khoi-tai-phieu.tsx
b76967002b0b  src/components/tai-khoan/form-cap-tai-khoan.tsx
0007da5fcfe5  src/components/ui/_mau/TrangMau.tsx
5c093dabfa9f  src/components/ui/_mau/index.html
c664647a1db5  src/components/ui/_mau/main.tsx
582af45d5643  src/components/ui/bang-du-lieu.tsx
b0f62223cc75  src/components/ui/bieu-mau.tsx
5d7f44b85524  src/components/ui/bo-loc.tsx
af031fc16cd7  src/components/ui/dai-minh-hoa.tsx
5cbf8a37f224  src/components/ui/ghep-lop.ts
09d1240c7561  src/components/ui/hoa-van-trong.tsx
ac2570414e57  src/components/ui/hop-xac-nhan.tsx
be03a46f8f54  src/components/ui/index.ts
1fa50d894811  src/components/ui/khung-dang-nhap.tsx
d9e307fc2b98  src/components/ui/khung-trang.tsx
56c603c659de  src/components/ui/mat-khau-tam.tsx
d80f626a6da1  src/components/ui/nhan-trang-thai.tsx
704398926deb  src/components/ui/nut.tsx
a3828b04582b  src/components/ui/thong-bao.tsx
c4e5b4abadf8  src/components/ui/thong-tin.tsx
06da3ec99bf1  src/components/ui/tieu-de-trang.tsx
b62a4e6804b9  src/components/ui/trang-trang-thai.tsx
4b5215132f66  src/styles/bang.css
0025a2865b96  src/styles/bien.css
bbc4e94f012a  src/styles/bieu-mau.css
e8cce9b84d8d  src/styles/dien-thoai-in.css
af4fa7a3da8f  src/styles/fonts.css
d6fb10ac5ef9  src/styles/hop-xac-nhan.css
ce73d5c71d9f  src/styles/index.css
27467d24a91a  src/styles/khoang-cach.css
48c09244a338  src/styles/khung.css
7d053dfb27c6  src/styles/mo-rong.css
835919cb6ddc  src/styles/nen.css
af237407fca9  src/styles/nut.css
cee9892f9f0c  src/styles/phong-chu/GIAY-PHEP-Noto-Serif.txt
ed86f375d70b  src/styles/phong-chu/GIAY-PHEP-Source-Sans-3.txt
cc11d231a3a7  src/styles/phong-chu/noto-serif-latin-700-normal.woff2
973b4f1920cb  src/styles/phong-chu/noto-serif-vietnamese-700-normal.woff2
3f3480a99e8a  src/styles/phong-chu/source-sans-3-latin-400-normal.woff2
b74476d8fc0c  src/styles/phong-chu/source-sans-3-latin-600-normal.woff2
895d53ad0ef3  src/styles/phong-chu/source-sans-3-vietnamese-400-normal.woff2
ca84daf87eb8  src/styles/phong-chu/source-sans-3-vietnamese-600-normal.woff2
1afd6ca2cc9c  src/styles/thong-bao.css
88efff4ffa40  src/styles/trang-thai.css
```

---

## 12. Phạm vi ghi và tiến trình của người kiểm

- Chỉ tạo và sửa tệp trong `nq04/tests/` và tệp `nq04/AUDIT.md` này. Không sửa mã tính năng, tài liệu, cấu hình. Không dùng git. Không cài thêm gói.
- Có chạy `npm run build` theo yêu cầu của nhiệm vụ; lệnh này chỉ tạo lại `dist/` và mã Prisma sinh ra, đều nằm trong `.gitignore`.
- Mọi CSDL thử, tệp phiếu, mật khẩu thử và ảnh chụp nằm ngoài kho mã. Tệp thật của Ban không được chép vào kho; không tên đơn vị hay tên đăng nhập thật nào được ghi vào tệp test hay báo cáo.
- Các máy chủ thử do người kiểm bật (cổng 3106) đều đã tắt theo đúng mã tiến trình của chúng. Không đụng tới máy chủ thử của agent khác.
