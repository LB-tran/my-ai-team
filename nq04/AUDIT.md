Trạng thái: `PASSED` (lượt sửa chữ theo INFO-180 và INFO-181 của 7.20, chỉ đổi `ARCHITECTURE.md` và một dòng của hướng dẫn cách B; trạng thái này phủ commit `924980a` cộng hai tệp của người kiểm ở lượt này: tệp test `tests/dot7-huong-dan-cach-b.test.ts`, là tệp sửa, và báo cáo này. Sau `bf5563e`, là commit lưu báo cáo 7.20 và bốn tệp test của người kiểm, có hai commit: `f5fdfa9` chỉ sửa `ARCHITECTURE.md`; `924980a` chỉ sửa dòng 275 của hướng dẫn cách B. Mã, cấu hình, tệp lệnh và test giống `bf5563e`; mã giống `aecb1c1`, là mốc đã đo ở 7.20. Hai chỗ sửa đúng câu người kiểm đề nghị; trong bản B không còn chỗ gọi tắt lệnh đường hầm nào thiếu chỗ trỏ về lệnh đầy đủ; test canh nay không còn ngoại lệ. Không có phát hiện mới từ mức Thấp trở lên; một ghi chú mới, INFO-182, xem 7.21. Đã chạy lại ở lượt này: `npm test` trọn bộ ngày 01/01/2027, 90 tệp, 2.843 test, đạt hết; 30 tệp test đọc tài liệu và quét kho trên cây có báo cáo này, đạt hết; `npm run typecheck`. Không làm lại ở lượt này, lấy từ 7.20 vì mã không đổi: đo K4 trên máy chủ thật, lượt chạy với đồng hồ dời, `npm run build`. Chưa kiểm được: Windows thật, Command Prompt, PowerShell và Tailscale thật). Lượt sửa nhỏ K4 và hai ghi chú của 7.19 ở commit `aecb1c1`, cùng lượt chạy test với đồng hồ dời: `PASSED` (7.20; một tệp mã đổi, đo đạt trên máy chủ thật). Lượt sửa D12-01 và tám ghi chú của 7.18 ở commit `977d3fd`: `PASSED` (7.19; chỉ đổi tài liệu; D12-01 đã đóng). Lượt sửa sau kiểm toán ở commit `e1709f6`: `FAILED` vào lúc kiểm (7.18) vì D12-01; phát hiện đó nay đã đóng ở `977d3fd`. Lượt viết lại hướng dẫn cách B ở commit `3d859a5`: `FAILED` vào lúc kiểm (7.17); năm phát hiện của lượt đó nay đã đóng ở `e1709f6`. Lượt sửa chữ sau đợt 7, ở commit `6eb7351`: `PASSED`, kết quả cũ giữ nguyên (so với gói đã giao chỉ hai tệp hướng dẫn A và C đổi; D10-01 và D10-02 đều đã sửa và soát lại đạt, xem 7.14 đến 7.16; `npm test` trọn bộ xanh hết ở `0f88987` vào ngày 31/12/2026). Gói đợt 7 đã giao ở commit `27233bf`: `PASSED` (là cây `3716da8` cộng bốn tệp của người kiểm và phần Leader ghi thêm trong `ARCHITECTURE.md`, phần ghi thêm đó đã soát ở 7.14; kết luận chỉ nói về những gì đo được trong máy thử: máy chủ thuê thật, tên miền và chứng chỉ thật, đường hầm thật, Windows thật đều chưa kiểm, xem 7.11; đây là kết quả của thời điểm giao: câu sai của cách C ở D11-02 và chỗ thiếu của D11-05 có sẵn trong gói đó, nay mới thấy). Đợt 6: `PASSED` ở commit `31568df`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 7 (đưa lên Internet: chế độ Internet, giới hạn số lượt, tệp cài và lệnh hằng ngày cho máy chủ, ba bản hướng dẫn đặt máy)

- **Trạng thái:** lượt sửa chữ ở commit `924980a` (INFO-180 ở `ARCHITECTURE.md`; INFO-181 ở hướng dẫn cách B): đạt (`PASSED`); không có phát hiện mới từ mức Thấp trở lên; mã không đổi so với `aecb1c1` (7.21). Lượt sửa nhỏ ở commit `aecb1c1` (K4 trong `src/models/env.ts`; hai ghi chú của 7.19 ở hướng dẫn cách B) cùng lượt chạy test với đồng hồ dời: đạt (`PASSED`); không có phát hiện mới từ mức Thấp trở lên; một tệp mã đổi, đo đạt trên máy chủ thật (7.20). Lượt sửa D12-01 và tám ghi chú ở commit `977d3fd`: đạt (`PASSED`); D12-01 đã đóng, không có phát hiện mới từ mức Thấp trở lên; chỉ đổi tài liệu, mã không đổi so với `e1709f6` (7.19). Lượt sửa sau kiểm toán ở commit `e1709f6`: chưa đạt vào lúc kiểm (`FAILED`), vì một phát hiện mức Thấp ở tài liệu, D12-01 (7.18), nay đã đóng; lượt đó có ba tệp mã đổi (`d2d3793`), đo đạt, không có phát hiện nào ở mã. Lượt viết lại hướng dẫn cách B ở commit `3d859a5`: chưa đạt vào lúc kiểm, với năm phát hiện mức Thấp D11-01 đến D11-05 (7.17); cả năm đã sửa và soát lại đạt ở `e1709f6` (7.18). Gói đợt 7 đã giao ở commit `27233bf`: `PASSED`. Lượt sửa chữ sau khi giao, tới commit `6eb7351`: `PASSED`. Sau khi giao có hai phát hiện mức Thấp, chỉ ở tài liệu: D10-01 (ba câu trong hướng dẫn C; thấy ở `537bb63`, sửa ở `0f88987`) và D10-02 (hai câu trong hướng dẫn A và C, gốc từ câu đề nghị của chính người kiểm; thấy ở `0f88987`, sửa ở `6eb7351`). Cả hai đã soát lại đạt (7.15, 7.16). Mã không đổi, không có vấn đề bảo mật mới. Về đợt 7: có mười phát hiện: D9-01 mức Trung bình (tệp cài chạy bằng root tin giá trị mà người dùng `nq04` ghi được) và chín phát hiện mức Thấp, D9-02 đến D9-10. Cả mười đã sửa, người kiểm đo lại đạt và đã canh bằng test thường (không còn test ghim nào). Không có phát hiện mức Cao hay Nghiêm trọng. 24 ghi chú INFO mới (INFO-127 đến INFO-150) để Leader cân nhắc; không ghi chú nào tính vào trạng thái. Ba điều Leader đã ghi là biết mà chưa sửa (`ARCHITECTURE.md` mục 22.10 điểm 28) nằm trong các ghi chú đó. Lượt 7.17 thêm 12 ghi chú (INFO-151 đến INFO-162). Lượt 7.18 thêm 13 ghi chú (INFO-163 đến INFO-175). Lượt 7.19 thêm 3 ghi chú (INFO-176 đến INFO-178). Lượt 7.20 thêm 3 ghi chú (INFO-179 đến INFO-181). Lượt 7.21 thêm 1 ghi chú (INFO-182).
- **Ngày kiểm:** 30/12/2026, 31/12/2026 và 01/01/2027 (lượt 7.17, lượt 7.18, lượt 7.19, lượt 7.20 và lượt 7.21).
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của các agent khác).
- **Mốc mã:** commit `924980a` (lượt sửa chữ theo INFO-180 và INFO-181; mã không đổi; mục 7.21), commit `aecb1c1` (lượt sửa nhỏ: K4 và hai ghi chú của 7.19; một tệp mã đổi; mục 7.20), commit `977d3fd` (lượt sửa D12-01 và tám ghi chú, chỉ đổi tài liệu, mục 7.19), commit `e1709f6` (lượt sửa sau kiểm toán, mục 7.18), commit `3d859a5` (lượt viết lại hướng dẫn cách B, mục 7.17), commit `6eb7351` (lượt sửa chữ sau khi giao) và commit `27233bf` (gói đợt 7 đã giao). Ngoài tệp báo cáo này và một tệp test của lượt 7.21, cây làm việc sạch; báo cáo và bốn tệp test của lượt 7.20 đã được lưu ở `bf5563e`; tệp test của lượt 7.19 đã được lưu ở `e8309fd`. Ở `aecb1c1`: cây `src` (286 tệp) có mã băm gộp `6cd92a012b58`; mã phía máy chủ (146 tệp) có mã băm gộp `b467a03db52f`; so với `e1709f6` chỉ một tệp mã đổi, `src/models/env.ts` (7.20); ở `924980a` hai mã băm đó không đổi (7.21). Ở `e1709f6`: cây `src` (286 tệp) có mã băm gộp `74f9e7d72af5`; mã phía máy chủ (146 tệp, kể cả thư mục `scripts/may-chu`) có mã băm gộp `d6cb2b03c114` (cách tính ở 7.12); so với `3d27b80` chỉ ba tệp mã đổi (7.18); ở `977d3fd` mã không đổi so với `e1709f6` (7.19). Tới `73d52a6` hai mã băm đó là `dd3f913fbaf2` và `08648332b642`, giống hệt ở `3d27b80`, là cây đã kiểm trọn. Đợt 7 gồm 32 commit, từ `484293a` đến `27233bf`: commit `4735739` lưu ba tệp test và báo cáo của người kiểm lên trên `3d27b80`; commit `3716da8` chỉ sửa năm tệp tài liệu (mục 7.13); commit `27233bf` lưu bốn tệp của người kiểm ở lượt 7.13 và phần Leader ghi thêm trong `ARCHITECTURE.md`. Sau gói giao có bảy commit (hai commit cuối là `0fa3fe9`, chỉ lưu báo cáo của lượt 7.16, và `3d859a5`, chỉ sửa năm tệp `.md`, mục 7.17); năm commit đầu: `537bb63` chỉ sửa hai tệp hướng dẫn (mục 7.14); `09c8ea2` chỉ lưu báo cáo và một tệp test của người kiểm ở lượt 7.14; `0f88987` chỉ sửa hai tệp hướng dẫn (mục 7.15); `24b8722` chỉ lưu báo cáo của lượt 7.15; `6eb7351` chỉ sửa hai tệp hướng dẫn (mục 7.16). Sau `3d859a5` có năm commit: `73d52a6` lưu báo cáo và ba tệp test của lượt 7.17 cùng phần Leader ghi trong `ARCHITECTURE.md`; `9b398db` chỉ sửa `ARCHITECTURE.md`; `d2d3793` sửa ba tệp mã; `61c3b40` sửa bảy tệp tài liệu và cấu hình mẫu; `e1709f6` sửa một dòng của `README.md` (mục 7.18). Sau `e1709f6` có ba commit: `d6e3152` lưu báo cáo và ba tệp test của lượt 7.18; `03c851e` chỉ sửa `ARCHITECTURE.md`; `977d3fd` sửa bốn tệp tài liệu (mục 7.19). Sau `977d3fd` có ba commit: `e8309fd` lưu báo cáo và một tệp test của lượt 7.19; `e4caa66` chỉ sửa `ARCHITECTURE.md`; `aecb1c1` sửa một tệp mã và hướng dẫn cách B (mục 7.20). Sau `aecb1c1` có ba commit: `bf5563e` lưu báo cáo và bốn tệp test của lượt 7.20; `f5fdfa9` chỉ sửa `ARCHITECTURE.md`; `924980a` chỉ sửa một dòng của hướng dẫn cách B (mục 7.21). Người kiểm đã đo trên chín mốc: `aaa9b82`, `4d5ddbb`, `cd00ec0`, `b9afcf6`, `89ab0f4`, `d2b13f8`, `c67673f`, `630b74c` và `3d27b80`; mỗi phát hiện được đo lại trên bản cài dựng từ commit có chỗ sửa. Lượt chạy trọn bộ đã chạy trên `3d27b80`, chạy lại trên `3716da8`, chạy lại trên cây giao của lượt 7.13 (`3716da8` cộng ba tệp test và báo cáo lúc đó), rồi chạy lại trên `537bb63`, trên `0f88987`, trên `3d859a5` (7.17), trên `e1709f6` (7.18), trên `977d3fd` cộng tệp test của lượt 7.19 (7.19), trên `aecb1c1` cộng bốn tệp test của lượt 7.20 (7.20) và trên `924980a` cộng tệp test của lượt 7.21 (7.21).
- **`npm test`:** ngày 01/01/2027, trên `924980a` cộng tệp test của lượt 7.21: 90 tệp, **2.843 test: 2.843 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 768 giây (mã không đổi so với `aecb1c1`; số test không đổi); 30 tệp test có đọc tài liệu và quét kho đã chạy lại trên cây có báo cáo này: 1.348 test, đạt hết (7.21). `npm run typecheck` ở `924980a` cộng tệp test đó: mã 0; `npm run build` không chạy lại ở lượt 7.21 vì mã, gói và cấu hình dựng không đổi so với `aecb1c1`. Lượt 7.20, cùng ngày, trên `aecb1c1` cộng bốn tệp test của lượt 7.20: 90 tệp, **2.843 test: 2.843 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 932 giây (lượt này thêm 13 test); trước khi sửa test, cũng trên `aecb1c1`: 90 tệp, 2.830 test, 2.827 đạt, 3 hỏng, đều là test ghim hành vi cũ mà K4 đã chủ ý đổi; 30 tệp test có đọc tài liệu và quét kho đã chạy lại trên cây có báo cáo này: 1.348 test, đạt hết (7.20). Bốn lượt chạy trọn bộ với đồng hồ dời tới 05/04/2027, 15/07/2027, 01/08/2027 và 29/02/2028: số ở bảng của 7.20 mục D; các tệp test đã sửa chạy lại đạt ở cả bốn mốc; một test còn đỏ ở các mốc dời, chỉ do giới hạn của cách dời đồng hồ. `npm run typecheck` ở `aecb1c1` cộng bốn tệp test đó: mã 0; `npm run build` trên bản chép tạm: mã 0. Lượt 7.19, cùng ngày, trên `977d3fd` cộng tệp test của lượt 7.19: 90 tệp, **2.830 test: 2.830 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 738 giây (mã không đổi so với `e1709f6`; lượt này thêm 9 test); 29 tệp test có đọc tài liệu và quét kho đã chạy lại trên cây có báo cáo này: 1.326 test, đạt hết (7.19). `npm run typecheck` ở `977d3fd` cộng tệp test đó: mã 0; `npm run build` trên bản chép tạm: mã 0. Lượt 7.18, cùng ngày, trên `e1709f6` cộng ba tệp test của lượt đó: 90 tệp, **2.821 test: 2.821 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 749 giây; trước khi sửa test, cũng trên `e1709f6`: 90 tệp, 2.785 test, 2.775 đạt, 10 hỏng, đều là test ghim câu cũ mà lượt sửa đã chủ ý đổi (7.18). `npm run typecheck` và `npm run build` (trên bản chép tạm) ở `e1709f6`: mã 0. Lượt trước, cùng ngày, trên `3d859a5` cộng ba tệp test của lượt 7.17: 90 tệp, **2.785 test: 2.784 đạt, 1 hỏng (test giữ đỏ của D11-05), 0 test bị bỏ qua**, mã thoát 1, một lượt chạy trọn 732 giây. Cùng ngày, trước khi sửa hai test phụ thuộc ngày thật: 90 tệp, 2.784 test, 2.782 đạt, 2 hỏng (7.17, INFO-162). Các lượt trước: ở `0f88987`: 89 tệp, **2.769 test: 2.769 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 814 giây (7.15). Ở `6eb7351` không chạy lại trọn bộ vì so với `0f88987` chỉ đổi hai tệp hướng dẫn và tệp báo cáo; đã chạy lại 14 tệp test có đọc tài liệu và quét kho: 243 test, đạt hết (7.16); hai tệp quét kho (`quet-tinh`, `bi-mat`) đã chạy lại trên cây có báo cáo này và đạt. Các lượt trước: ở `537bb63`: 88 tệp, **2.763 test: 2.763 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 898 giây (7.14); lượt 7.14 thêm một tệp test (6 test). Ở `3716da8`: 88 tệp, **2.760 test: 2.760 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0, một lượt chạy trọn 792 giây (ở `3d27b80`: cùng số test, 806 giây). Lượt soát cuối thêm 3 phép thử; trên cây giao của lượt 7.13 (`3716da8` cộng ba tệp test và báo cáo lúc đó) trọn bộ chạy lại một lượt: 88 tệp, **2.763 test: 2.763 đạt, 0 hỏng, 0 test ghim, 0 test bị bỏ qua**, mã thoát 0 (7.13). `npm run typecheck` đạt (mã 0). `npm run build` trên bản chép tạm đạt (mã 0). `npm audit`: 0 lỗ hổng trên 481 gói (đo ở `3d27b80`; `package-lock.json` không đổi từ đó).
- **Cách đọc báo cáo:** phần "ĐỢT 7" ngay dưới đây là kết luận hiện hành. Các mục 7.1 đến 7.12 ghi kết quả kiểm ở `3d27b80` (mã không đổi từ đó cho tới `73d52a6`; ba tệp mã đổi ở `d2d3793`, xem 7.18; một tệp mã đổi ở `aecb1c1`, xem 7.20), có sửa lại một con số đếm sai, một tên mục gọi sai, ghi thêm tình trạng mới vào các ghi chú INFO (những câu mở đầu bằng "Ở" kèm mốc commit) và thêm các dòng D10-01, D10-02, D11-01 đến D11-05, D12-01 vào bảng 7.2; chữ "cây chốt" trong các mục đó chỉ `3d27b80`; mục 7.13 là lượt soát phần tài liệu đổi sau đó, tới `3716da8`; mục 7.14 là lượt soát gói đã giao `27233bf` và lượt sửa chữ `537bb63`; mục 7.15 là lượt soát lại ở `0f88987`; mục 7.16 là lượt soát lại ở `6eb7351`; mục 7.17 là lượt soát bản viết lại hướng dẫn cách B ở `3d859a5`; mục 7.18 là lượt soát lại lượt sửa sau kiểm toán ở `e1709f6`; mục 7.19 là lượt soát lại lượt sửa D12-01 và tám ghi chú ở `977d3fd`; mục 7.20 là lượt soát lượt sửa nhỏ ở `aecb1c1` và lượt chạy test với đồng hồ dời; mục 7.21 là lượt soát ngắn hai chỗ sửa chữ ở `924980a`. Hiện không còn phát hiện nào đang mở; D12-01 đã đóng (7.19). Báo cáo phần 2 và phần 1 của đợt 6 cùng toàn bộ hồ sơ đợt 5, đợt 4, đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 6, PHẦN 2". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 7

## 7.1 Kết luận của đợt 7

Điều kiện đạt của đợt 7 (`ARCHITECTURE.md` mục 22.1, sáu điều):

1. **Chạy sau một máy chủ HTTPS thật:** đạt. Caddy 2.6.2 (đúng gói của Ubuntu 24.04, giải nén vào thư mục tạm, không cài vào máy), chứng chỉ nội bộ, đúng tệp cấu hình do tệp cài ghi; phần mềm chạy bằng người dùng `nq04` ở chế độ Internet. Trên bản cài dựng từ `3d27b80`: đăng nhập, lưu nháp, gắn tệp PDF, gửi lại báo cáo, tải tệp về, bốn tệp xuất (ba Excel, một Word), sao lưu đều chạy; cookie có `HttpOnly; Secure; SameSite=Strict`; có `Strict-Transport-Security: max-age=31536000`; cổng http trả 308 sang https; 100 dòng nhật ký mới nhất đều ghi địa chỉ mạng của máy gọi (192.0.2.2), không dòng nào ghi `127.0.0.1`; gọi kèm `X-Forwarded-For` giả không đổi được địa chỉ ghi; cổng của phần mềm chỉ nghe trên `127.0.0.1` (nối thẳng từ địa chỉ khác bị từ chối); tên máy lạ trong `Host` không tới được phần mềm (INFO-137), phần mềm nhận thẳng thì trả 400 (test). Chi tiết ở 7.4.
2. **Bật chế độ Internet mà cấu hình thiếu thì không khởi động:** đạt. Máy chủ thật thoát mã 1 và nói rõ thiếu gì ở từng ca (`ALLOWED_HOSTS` trống, `TRUST_PROXY` chưa đặt, `HOST` mở cho máy khác, cookie không `Secure`); `tests/dot7-che-do-internet.test.ts` (27 test). Ở `e1709f6`: phép kiểm có thêm hai câu (mục của `ALLOWED_HOSTS` sai dạng, mục kèm cổng 443); tệp test nay 47 test (7.18).
3. **Các giới hạn ở 22.3 có test, bộ test cũ vẫn xanh:** đạt. `tests/dot7-gioi-han.test.ts` (27 test), `tests/dot7-tai-tep.test.ts` (13), `tests/dot7-robots.test.ts` (8), `tests/dot7-mui-gio.test.ts` (13), `tests/dot7-cho-may-chu.test.ts` (35); trọn bộ 2.760 test đạt.
4. **Tệp cài cho Ubuntu chạy được từ đầu trong máy thử:** đạt ở những bước máy thử cho phép. Tệp cài, tệp cập nhật và lệnh hằng ngày chạy ở chế độ thật (không phải chế độ thử) trong một vùng gắn kết riêng: cài lần đầu, cài lại, cập nhật qua chín mốc mã, sao lưu, phục hồi, đặt lại quản trị, nạp dữ liệu mẫu. Bước chưa chạy thật: `apt-get install`, `systemd` thật (kể cả giới hạn số lần khởi động lại và `journalctl`), tường lửa thật, chứng chỉ thật của Caddy, máy arm64 (7.11).
5. **Ba bản hướng dẫn được làm theo từng bước, câu màn hình trích khớp phần mềm:** đạt với cách A và cách C ở những bước làm được trong máy thử (cài, cập nhật, sao lưu, phục hồi, khối lùi, các ca hỏng); mọi câu màn hình trích trong ba bản đều tìm thấy trong mã (cách A 129 câu, cách C 45 câu, cách B 7 câu). Riêng cách B (máy Windows qua đường hầm) không có bước nào chạy được trong máy thử: người kiểm chỉ soát chữ, cảnh báo dữ liệu mẫu, bảng nguồn và các dấu "chưa xác minh" (7.8). Ở `3d859a5`: bản B đã viết lại vì bản cũ làm đúng từng bước thì không chạy được; người kiểm đã đi khô từ đầu đến cuối và giả lập phần của phần mềm (7.17). Ở `e1709f6`: bản B sửa theo kiểm toán; người kiểm đi khô lại và giả lập lại (7.18).
6. **`AUDIT.md` ghi `PASSED` cho đợt 7:** báo cáo này.

Bốn nhóm kiểm bắt buộc:

- **Lộ bí mật:** không thấy. Hai phép quét kho (`tests/quet-tinh.test.ts`, `tests/bi-mat.test.ts`) đạt, kể cả phép canh tên miền mới (chỉ cho tên ví dụ). `.env` trên máy chủ nay `640 root:nq04`. Mật khẩu tạm và mật khẩu mới không hiện lại trên màn hình của `lenh.sh dat-lai-quan-tri`. Phản hồi lỗi qua lớp HTTPS không có đường dẫn máy chủ, không số phiên bản, không `X-Powered-By`; trang trạng thái công khai chỉ trả hai trường `coDuLieuMau`, `ngayGiaLap`. Ba bản hướng dẫn và báo cáo này không có tên miền thật, tên đơn vị thật, mật khẩu.
- **Chèn lệnh SQL:** không thấy. Đợt 7 không thêm câu truy vấn nào; `tests/du-lieu-vao.test.ts` vẫn đạt (không gọi truy vấn thô dạng chuỗi). Chỗ mới duy nhất đọc tên tệp từ ổ đĩa (`dangPhucHoiDo`) chỉ liệt kê tên, không đưa vào truy vấn hay câu báo.
- **Chèn lệnh vào tệp cài (cùng họ với chèn lệnh SQL, là phát hiện nặng nhất của đợt):** D9-01, đã sửa, đo lại ở 7.5.
- **Chèn mã vào trang:** không thấy. Chính sách nội dung của trang không đổi; 94 lượt trang của bốn quyền trên bản cài cuối: 0 thuộc tính `style` trong thẻ, 0 vi phạm chính sách nội dung, 0 yêu cầu ra ngoài tên miền; câu báo của máy chủ có thẻ HTML hiện thành chữ.
- **Sai phân quyền, đọc chéo:** không thấy. Đợt 7 không thêm tuyến đọc dữ liệu nào; `tests/phan-quyen.test.ts` và bảng tuyến vẫn đạt; giới hạn số lượt tính riêng theo tài khoản, 192 đơn vị chung một địa chỉ mạng không khóa lẫn nhau ở mức dùng thường (7.4).

**Kết luận:** đợt 7 `PASSED` ở commit `27233bf`, là gói đã giao (mã như ở `3d27b80`; phần tài liệu đổi sau đó đã soát ở 7.13 và 7.14). Lượt sửa chữ sau khi giao đạt ở commit `6eb7351`: D10-01 (thấy ở `537bb63`, xem 7.14) đã sửa ở `0f88987`; D10-02 (thấy ở `0f88987`, xem 7.15) đã sửa ở `6eb7351` và soát lại ở 7.16. Những gì chưa kiểm được ghi thật ở 7.11; đáng kể nhất là chưa có máy chủ thuê thật, tên miền và chứng chỉ thật, đường hầm thật và máy Windows thật. Người dùng cần tự làm theo hướng dẫn trên máy thật và coi lần đó là lần thử đầu tiên. Lượt viết lại hướng dẫn cách B ở `3d859a5` chưa đạt vào lúc kiểm (7.17); năm phát hiện D11-01 đến D11-05 đã sửa và soát lại đạt ở `e1709f6`. Lượt sửa sau kiểm toán ở `e1709f6` chưa đạt vào lúc kiểm, vì D12-01, mức Thấp, chỉ ở tài liệu (7.18). D12-01 đã sửa và soát lại đạt ở `977d3fd`; lượt đó đạt, không có phát hiện mới từ mức Thấp trở lên (7.19). Lượt sửa nhỏ ở `aecb1c1` (K4 ở mã; hai ghi chú của 7.19 ở hướng dẫn cách B) và lượt chạy test với đồng hồ dời: đạt, không có phát hiện mới từ mức Thấp trở lên (7.20). Hai chỗ sửa chữ theo INFO-180 và INFO-181 ở `924980a`: đạt, mã không đổi, không có phát hiện mới từ mức Thấp trở lên (7.21).

## 7.2 Bảng phát hiện của đợt 7

| Mã | Mức | Nội dung ngắn | Thuộc về | Tình trạng |
|---|---|---|---|---|
| D9-01 | Trung bình | `cai-may-chu.sh` chạy lại (bằng root) đọc `ALLOWED_HOSTS` và `PORT` từ `.env` rồi đưa thẳng vào lệnh `sed` và vào `Caddyfile` mà không kiểm lại; `.env` khi đó thuộc người dùng `nq04`, ghi được. Ai chiếm được tài khoản chạy phần mềm thì lên được root ở lần chạy lại tệp cài kế tiếp. Tệp: `scripts/may-chu/cai-may-chu.sh` | `backend` | Đã sửa (`4d5ddbb`, gia cố thêm ở `d9a3c5a`). Đo lại đạt trên bản cài cuối: 31 ca `.env` đầu độc, 27 ca bị từ chối, 0 lệnh chạy; 17 phép ghi thử dưới `nq04` đều bị chặn (7.5). Cả họ "root tin thứ `nq04` ghi được" đã rà (7.5) |
| D9-02 | Thấp | Chạy lại tệp cài từ một thư mục khác thì xóa mã cũ trước khi dựng; dựng hỏng là máy chủ không còn bản chạy được và dịch vụ đang dừng (dữ liệu không mất). Tệp: `scripts/may-chu/cai-may-chu.sh` | `backend` | Đã sửa (`4d5ddbb`). Đo lại đạt: gói dựng hỏng thì không đụng thư mục cài; lệnh cập nhật báo "Chưa đổi gì. Phần mềm vẫn chạy bản cũ.", dịch vụ vẫn chạy |
| D9-03 | Thấp | Tệp cập nhật gặp sẵn thư mục giữ bản cũ trùng tên thì "trả lại" sai: báo "Đã trả lại bản cũ" trong khi dịch vụ không chạy và dữ liệu nằm lạc trong thư mục con; chạy lại thì máy khuyên cài lần đầu (sẽ ra hệ thống trống). Không có khóa chống hai lượt chạy chồng. Tệp: `scripts/may-chu/cap-nhat-may-chu.sh` | `backend` | Đã sửa (`d9a3c5a`). Đo lại đạt trên `b9afcf6`: dừng "Chưa đổi gì", mã 1, dịch vụ không bị đụng; có khóa chung cho tệp cài, tệp cập nhật và `lenh.sh` (7.5) |
| D9-04 | Thấp | Giao diện nhận mọi giá trị `Retry-After`, không có trần, nhận cả `Infinity`: trang Sao lưu gọi máy chủ 1.541 lượt trong 10 giây; tự lưu nháp gửi một lượt ghi cho mỗi phím gõ. Chỉ xảy ra khi một lớp đứng trước trả 429 với giá trị bất thường. Tệp: `app/lib/api-client.ts` | `frontend` | Đã sửa (`89ab0f4`). Đo lại đạt trên trình duyệt: 2 lượt trong 10 giây với mọi giá trị lớn hay vô hạn; `tests/dot7-cho-may-chu.test.ts` (7.7) |
| D9-05 | Thấp | Tệp cài nhận sai "tường lửa không bật" khi bảng luật dài (`grep -q` đóng ống sớm dưới `pipefail`): 100 luật nhận đúng 17 trên 20 lượt, 2.000 luật 0 trên 20; khi nhận sai thì in câu sai và không mở cổng 80, 443. Tệp: `scripts/may-chu/cai-may-chu.sh` | `backend` | Đã sửa (`89ab0f4`). Đo lại đạt: 20 trên 20 lượt ở mọi mức tới 20.000 luật; đọc trạng thái hỏng thì in câu "CHÚ Ý: chưa đọc được trạng thái tường lửa" (7.5) |
| D9-06 | Thấp | Lệnh phục hồi trên máy chủ: Ctrl+C sau khi đã bắt đầu thay dữ liệu diệt tiến trình giữa chừng (do `tsx` chuyển tiếp tín hiệu rồi diệt tiến trình con), nhưng tệp lệnh coi mã 130 là "chưa thay gì" và bật lại; máy chủ không lên và câu trong nhật ký bảo chạy cài đặt (sẽ ra cơ sở dữ liệu trống). Dữ liệu không mất. Tệp: `scripts/may-chu/lenh.sh`, `scripts/phuc-hoi.ts`; câu hướng dẫn kèm theo | `backend`, `ops-docs` | Đã sửa (`4fcc6e2`, `4aec2f7` và các commit hướng dẫn). Đo lại đạt: Ctrl+C đúng lúc đang thay thì lệnh chạy tới xong, mã 0; diệt hẳn giữa chừng thì mọi lệnh và máy chủ từ chối với cùng bốn câu chỉ cách gỡ (7.6) |
| D9-07 | Thấp | Mã và hướng dẫn nói bước cập nhật cơ sở dữ liệu "bỏ qua Ctrl+C và đứt phiên"; đo thì Ctrl+C và TERM vẫn cắt được bước này sau 1,5 đến 2,3 giây (chỉ đứt phiên bị bỏ qua). Tệp: `scripts/may-chu/cap-nhat-may-chu.sh`, hướng dẫn A | `backend`, `ops-docs` | Đã sửa theo quyết định của Leader: giữ hành vi, sửa chữ. Đo lại đạt trên `c67673f`: Ctrl+C ra nhánh "Cập nhật CHƯA xong" kèm khối lùi sáu dòng, chạy lại thì xong; đứt phiên thì chạy tới xong; câu trong mã và hướng dẫn nay nói đúng như vậy |
| D9-08 | Thấp | Sau một lượt phục hồi đã xong (mã 0) mà phần mềm không lên, màn hình nói "Lượt phục hồi có thể đã bị cắt giữa chừng" và bảo chạy lại lệnh phục hồi: cả hai đều sai (làm theo thì lệnh phục hồi từ chối). Tệp: `scripts/may-chu/lenh.sh`; hướng dẫn A, C | `backend`, `ops-docs` | Đã sửa (`efa804a`, `630b74c`, `ed3eef8`). Đo lại đạt trên bản cài `630b74c`: câu nói đúng điều máy biết, chỉ sang nhật ký, không bảo phục hồi lại (7.6) |
| D9-09 | Thấp | Hướng dẫn A và C viết lệnh cập nhật cũng in bốn câu "phục hồi dở"; đo thì lệnh cập nhật dừng ở bước sao lưu với câu khác. Hai chỗ trích sai cụm câu trong hướng dẫn C và bản hướng dẫn sao lưu, phục hồi. Tệp: `docs/dua-len-internet/`, `docs/huong-dan/sao-luu-phuc-hoi.md` | `ops-docs`, `backend` | Đã sửa (`4d34414`, `efa804a`, `ed3eef8`): lệnh sao lưu dùng cùng chốt chặn nên lệnh cập nhật in đúng bốn câu; hướng dẫn trích lại. Đo lại đạt (7.6) |
| D9-10 | Thấp | Chữ kiểu mã (thẻ `code`) trong trang Hướng dẫn vẽ bằng phông mono của máy, không bằng phông trang đã nạp; ở máy đo dấu tiếng Việt nằm lệch khỏi chữ ("thử lại", "rồi"). Trái `GIAO-DIEN.md` mục 19 điểm 25. Có từ đợt 6, Leader thấy khi xem ảnh; phép kiểm đợt 6 của người kiểm không đo phông vẽ thật nên đã bỏ sót. Tệp: `src/styles` (thiếu quy tắc) | `ui-layout` | Đã sửa (`3205526`). Đo lại đạt: 84 trên 84 thẻ vẽ bằng phông đã nạp ở bốn quyền, hai bề rộng; cả họ đã rà trên 94 lượt trang; `tests/dot7-chu-kieu-ma.test.ts` (7.7) |
| D10-01 | Thấp | Phát hiện sau khi giao, ở `537bb63`: hướng dẫn C có ba câu nói quá điều đã đo. Danh sách "chưa thử thật" của tệp cài thiếu `systemd`; câu "192 đơn vị truy cập cùng lúc đã đo" trong khi phép thử gọi lần lượt, không qua lớp HTTPS; con số sau nén chỉ đưa ca dễ nén nhất. Tệp: `docs/dua-len-internet/C-van-phong-tinh-uy.md` dòng 139, 170, 171 | `ops-docs` | Đã sửa (`0f88987`). Soát lại đạt: ba câu khớp điều đã đo ở 7.3, 7.4, 7.11 (7.15). Riêng câu cuối của dòng 171 thành D10-02 (b) |
| D10-02 | Thấp | Phát hiện ở `0f88987`, chỉ ở tài liệu; gốc là câu đề nghị của người kiểm ở 7.14. (a) Gạch đầu dòng "Tên máy lạ qua Caddy" viết người tự thử bằng trình duyệt sẽ thấy mã 200 và trang rỗng; đo thì trình duyệt không nhận trang nào (bắt tay TLS hỏng), chỉ lệnh gọi tự đặt header `Host` lạ mới nhận trang rỗng đó. (b) Câu "Dữ liệu thật nằm giữa hai mức này" là dự đoán, chưa đo. Tên máy lạ không tới phần mềm ở mọi cách gọi đã đo. Tệp: `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` dòng 535; `docs/dua-len-internet/C-van-phong-tinh-uy.md` dòng 129, 171 | `ops-docs` chép câu mới; lỗi của `security-qa` | Đã sửa (`6eb7351`). Soát lại đạt: hướng dẫn C chép đúng từng chữ câu đề nghị (a); hướng dẫn A dùng bản ngắn gồm ba câu lấy nguyên văn từ câu đề nghị đó và một lời trỏ sang mục 2.6 của hướng dẫn C; câu dự đoán ở dòng 171 đã bỏ (7.16) |
| D11-01 | Thấp | Phát hiện ở `3d859a5`, chỉ ở tài liệu. Hướng dẫn cách B, Phần 7 bước 5 bảo khởi động lại máy và kiểm Phần 8.2 (kiểm tự mở), trong khi việc bật tự mở ở Phần 8.1 đứng sau; đầu trang dặn làm đúng thứ tự từ Phần 1 đến Phần 9. Làm đúng thứ tự thì sau khi khởi động lại không có gì tự mở. Tệp: `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` dòng 197 | `ops-docs` | Đã sửa (`61c3b40`). Soát lại đạt: bản B chép đúng câu đề nghị; trước mục 8.1 không còn bước nào bảo khởi động lại máy; có test canh (7.18) |
| D11-02 | Thấp | Phát hiện ở `3d859a5`, ở tài liệu; câu của cách C có từ gói đã giao. Phần mềm còn một giới hạn theo địa chỉ mạng không tắt được (số lần gọi đăng nhập, mặc định 300 lần mỗi 15 phút). Cách B (đoạn "Đánh đổi" và mục "Theo dõi") không nói tới; cách C viết "không còn giới hạn theo địa chỉ mạng", sai theo phép đo: sau khi thêm hai dòng, lần gọi đăng nhập thứ 301 từ địa chỉ chung bị từ chối kể cả khi gõ đúng mật khẩu. Tệp: `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` dòng 195, 271; `docs/dua-len-internet/C-van-phong-tinh-uy.md` dòng 84; cùng lời khuyên thiếu ở `.env.example` và ở câu máy chủ in khi `TRUST_PROXY` là 0 | `ops-docs`; `backend` nếu Leader muốn sửa cả câu của phần mềm | Đã sửa (`61c3b40` ở tài liệu; `d2d3793` ở câu máy chủ in). Soát lại đạt: cách A, B, C, bảng kiểm trước khi chạy chính thức và `.env.example` nêu giới hạn thứ ba; mọi con số khớp mã và phép đo; có test canh (7.18) |
| D11-03 | Thấp | Phát hiện ở `3d859a5`, chỉ ở tài liệu. Hai chỗ của cách B nói quá điều tệp mã của Tailscale cho thấy: "đường hầm chuyển địa chỉ thật của người dùng vào tiêu đề `X-Forwarded-For`" và tiêu đề in đậm "theo mã nguồn thì có được chuyển". Tệp đã đọc chỉ cho thấy lớp chuyển tiếp ghi lại địa chỉ nguồn do lớp Funnel báo sang, không cho thấy lớp Funnel điền giá trị đó thế nào. Tệp: `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` dòng 269, 279 | `ops-docs` | Đã sửa (`61c3b40`). Soát lại đạt: hai chỗ chép đúng câu đề nghị (7.18) |
| D11-04 | Thấp | Phát hiện ở `3d859a5`, chỉ ở tài liệu. Bảng nguồn tự viết là ghi mọi điều nói về nhà cung cấp và có dòng cho mọi dấu "chưa xác minh", nhưng thiếu dòng cho ba điều mới: dòng về thẻ ở cách A (dòng 556), cách đổi tên máy và chỗ hiện tên mạng ở cách B (dòng 70, 92). Tệp: `docs/dua-len-internet/nguon.md` | `ops-docs` | Đã sửa (`61c3b40`). Soát lại đạt: đủ ba dòng; mười một dấu "chưa xác minh" của bản B đều có dòng ứng trong bảng nguồn (7.18) |
| D11-05 | Thấp | Phát hiện ngày 01/01/2027, ở mã, có từ đợt 4, không do lượt sửa tài liệu gây ra. Bước thực hiện lô nhập Excel kiểm lại từng mục bằng quy tắc của biểu và địa bàn nhưng không kiểm quy tắc "đã xử lý xong thì phải có minh chứng": lô bị sửa thẳng trong cơ sở dữ liệu để mang ngày xử lý xong không ở tương lai thì được nhận, mục ra đời ở tình trạng đã xử lý xong với 0 minh chứng (đo). Chỉ tới được khi ghi thẳng được vào cơ sở dữ liệu; tệp Excel không có cột ngày xử lý xong. Tệp: `src/services/nhap-tai-san-service.ts` dòng 208 đến 214 | `core-lead` hoặc `backend`, Leader giao | Đã sửa (`d2d3793`). Soát lại đạt: test giữ đỏ tự xanh, không sửa test đó; đo thêm 100 ca lô bị sửa cho mỗi loại đơn vị; có test canh (7.18) |
| D12-01 | Thấp | Phát hiện ở `e1709f6`, chỉ ở tài liệu; hai chỗ có từ `3d859a5`, một chỗ thêm ở `61c3b40`. Hướng dẫn cách B bảo mở "Command Prompt hoặc PowerShell" rồi gõ các lệnh Tailscale, mà cả năm lệnh đều bắt đầu bằng một đường dẫn đặt trong dấu nháy kép. Theo tài liệu chính thức của Microsoft, PowerShell không chạy một đường dẫn đặt trong dấu nháy nếu không có toán tử gọi đứng trước: người chọn PowerShell thì lệnh lấy địa chỉ và lệnh mở đường hầm không chạy. Người kiểm chưa chạy thử được (máy thử không có PowerShell). Tệp: `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` dòng 96, 187 (lệnh ở dòng 100, 191, 199, 285, 291); `docs/dua-len-internet/nguon.md` dòng 96 | `ops-docs` | Đã sửa (`977d3fd`). Soát lại đạt: cách B chỉ cho gõ lệnh trong Command Prompt, có dòng trục trặc cho ca gõ nhầm, bảng nguồn ghi đúng mức; có test canh; chưa chạy trên Windows thật (7.19) |

Người kiểm không sửa mã tính năng và tài liệu; mọi chỗ sửa do agent phụ trách làm, Leader điều phối.

## 7.3 Cách đo

- **Vùng gắn kết riêng.** Tệp cài, tệp cập nhật và `lenh.sh` chạy bằng root ở chế độ thật trong một vùng gắn kết riêng của tiến trình: `/etc`, `/opt`, `/usr/local`, `/var/lib`, `/root`, `/run` được phủ một lớp ghi nằm trong thư mục tạm, nên máy thử không bị ghi gì. `systemctl`, `apt-get`, `ufw`, `iptables`, `journalctl` là lệnh giả đứng đầu `PATH`; `systemctl` giả chạy dịch vụ thật theo đúng tệp dịch vụ, bằng người dùng `nq04`, cổng 3110. `useradd`, `chown`, `runuser --pty`, `setsid --wait`, `flock`, `sudo` là lệnh thật.
- **Bàn phím giả.** Các lệnh hỏi đáp (`phuc-hoi`, `dat-lai-quan-tri`) được lái qua thiết bị cuối giả thật: gõ cụm từ, bấm Ctrl+C, đóng thiết bị cuối, gửi TERM và KILL tới tiến trình hay cả nhóm tiến trình, có và không qua `sudo`.
- **Chèn điểm dừng.** Để cắt đúng giữa hai lần đổi tên tệp cơ sở dữ liệu, người kiểm bọc lệnh `node` trong vùng riêng bằng một tệp nạp trước làm tiến trình bận 12 giây, 0,3 giây, hoặc ngay sau khi xóa tệp dấu. Mã của kho không bị sửa.
- **Lớp HTTPS.** Caddy 2.6.2 lấy bằng `apt-get download`, giải nén bằng `dpkg-deb -x`; chạy đúng `Caddyfile` do tệp cài ghi, chỉ thêm `tls internal` và cổng cao; `caddy validate` đạt.
- **Trình duyệt.** Chromium không màn hình, lái qua giao thức gỡ lỗi; phông vẽ thật lấy bằng `CSS.getPlatformFontsForNode`; lượt gọi mạng, vi phạm chính sách nội dung, thuộc tính `style` đếm trên từng trang.
- **Test tự động.** Vitest, một tiến trình, chạy trong bản chép tạm của kho; thử đột biến trên một bản chép tạm khác.

## 7.4 Bảy phép kiểm của mục 22.5

1. **Caddy đúng bản, chế độ Internet, điều kiện đạt 1 và 2.** Đã nêu ở 7.1. Số đo trên bản cài `3d27b80`: trang gốc 200 có HSTS, `X-Robots-Tag: noindex, nofollow, noarchive`, chính sách nội dung, nén gzip, không `X-Powered-By`; `Host` viết hoa và có cổng: 200; `Host` lạ, `Host` có dấu chấm cuối, `Host` là địa chỉ mạng: trang rỗng của Caddy; `Host` sai dạng: 400; tên máy chủ TLS lạ: bắt tay hỏng; tệp PDF 9 MB và 19,9 MB: 200; 20,1 MB đến 40 MB: 413 đúng câu "Tệp vượt quá 20 MB."; tải tệp khi chưa đăng nhập (5 MB và 40 MB): 401 sau 16 và 46 mili giây, không nhận hết thân; thiếu mã chống giả mạo yêu cầu: 403. Về nghiệp vụ: bốn đơn vị mẫu có báo cáo đang nháp thì lưu nháp 200, gắn tệp được, bấm gửi nhận 422 đúng quy tắc (số liệu nền của đơn vị chưa được xác nhận); một đơn vị mẫu được Phòng 2 trả lại (200) rồi lưu nháp và gửi lại: 200. Bảy phép thử đầu cuối đạt 7 trên 7 ở hai lượt chạy liền nhau. Lượt chạy đầu tiên trên bản cài này có một phép so đỏ: 100 dòng nhật ký mới nhất khi đó còn lẫn các lượt đăng nhập của chính trình duyệt đo, vốn nối tới lớp HTTPS qua địa chỉ nội bộ nên địa chỉ ghi `127.0.0.1` là đúng; khi 100 dòng mới nhất đều do phép thử tạo thì 100 trên 100 dòng ghi 192.0.2.2. Đây là lỗi của cách đo, không phải của phần mềm.
2. **Giới hạn 22.3 điểm 1, 2, 3.** `tests/dot7-gioi-han.test.ts`: mặc định 3.000, 600, 100; giá trị 0 là tắt; giá trị sai thì không khởi động; từng ngưỡng có ca ngay dưới và ngay trên; sáu đường tổng hợp chung một bộ đếm 120 lượt mỗi 5 phút. 192 đơn vị đi chung một địa chỉ mạng, mỗi đơn vị làm đủ mười lượt gọi của trình duyệt khi vào làm báo cáo quý (mở trang, đăng nhập, đọc, lưu nháp, lưu báo cáo): 1.920 lượt, gồm 1.344 lượt 200, 192 lượt 204, 192 lượt 401 (hỏi phiên trước khi đăng nhập) và 192 lượt 404 (chưa có bản nháp), đều đúng thiết kế; không lượt nào bị 429; đủ 192 báo cáo được lưu. Đăng nhập sai chỉ đếm lần bị từ chối.
3. **Gửi biểu sau khi để kết nối rảnh 10 giây, 100 lượt:** 200 cả 100 lượt với đúng `Caddyfile` của tệp cài, và 200 cả 100 lượt ở cấu hình đối chứng có dùng lại kết nối. Không có lỗi 502. Đo trên bản cài `cd00ec0`; từ đó tới cây chốt, mã phía máy chủ chỉ đổi hai tệp (`src/api/server.ts` thêm một dòng chốt chặn lúc khởi động, `src/models/duong-dan.ts`), tệp cấu hình Caddy mẫu không đổi.
4. **Độ nặng sau nén, qua Caddy** (cùng bản cài như điểm 3): danh sách mục của một đơn vị ở mức trần 8.088.447 byte, sau gzip 106.443 byte, sau zstd 55.705 byte; Tổng quan ở 192 đơn vị nhân 4 quý 26.923 byte, sau nén 3.973 và 4.018 byte; bảng từng đơn vị 126.448 byte, sau nén 8.105 và 6.923 byte. Danh sách có nội dung ngẫu nhiên (khó nén) 9.023.556 byte còn khoảng 2,0 MB.
5. **Tệp cài.** `bash -n` ba tệp lệnh: mã 0. `shellcheck`: máy thử không có, chưa chạy. `systemd-analyze verify nq04.service` (systemd 255): không cảnh báo, mã 0; đối chứng với đường dẫn lệnh sai thì công cụ báo đúng lỗi. Chạy thật trong vùng gắn kết riêng: xem 7.5.
6. **Rà chuỗi lộ thông tin.** Phản hồi lỗi 400, 401, 403, 413 qua lớp HTTPS: chỉ mã lỗi và câu tiếng Việt, không đường dẫn, không số phiên bản; thân JSON quá cỡ: 413 đúng câu tới 5 MB (INFO-136 cho cỡ lớn hơn); máy chủ khởi động hỏng in câu, không in vết ngăn xếp (kể cả ca thư mục dữ liệu là một tệp thường, đo trên `630b74c`); màn hình của các lệnh trên máy chủ không có byte điều khiển nào, kể cả khi `nq04` đặt tên tệp có ký tự điều khiển cạnh cơ sở dữ liệu.
7. **`npm audit`, `npm test`, `typecheck`, `build`:** xem 7.10.

## 7.5 Tệp cài, tệp cập nhật, lệnh hằng ngày: D9-01 và cả họ "root tin thứ `nq04` ghi được"

**D9-01, cách tái hiện (trên `aaa9b82`):** ghi vào `.env` dòng `ALLOWED_HOSTS=touch <thư mục tạm>/DA-CHAY-LENH;#|ge;#` rồi chạy lại tệp cài: tệp `DA-CHAY-LENH` được tạo (cờ `e` của `sed` chạy dòng vừa thay như một lệnh, bằng quyền của người chạy tệp cài). Ghi `PORT=3004 {`, xuống dòng, `}`, xuống dòng, `import <tệp>`: `Caddyfile` do root ghi có thêm chỉ thị tùy ý.

**Đo lại trên gói và bản cài dựng từ `3d27b80`:**

- 31 ca `.env` đầu độc đi qua `ghi_env` rồi `cai_caddy`: 27 ca xấu đều dừng mã 1 với câu chỉ số dòng và tên biến ("Dòng 4 (ALLOWED_HOSTS) trong tệp /opt/nq04/.env chưa đúng: chỉ ghi tên miền ... Sửa tệp rồi chạy lại."), 0 lệnh chạy, 0 `Caddyfile` được ghi, 0 dòng in lại giá trị độc; 4 ca hợp lệ ghi đúng `Caddyfile`.
- Quyền sau khi cài và cập nhật: `/opt/nq04` `755 root:root`; `.env` `640 root:nq04`; `du-lieu`, `sao-luu` `700 nq04:nq04`; `Caddyfile` và tệp dịch vụ `644 root:root`; tệp khóa `600 root:root`. Trong 23.152 mục ngoài `du-lieu` và `sao-luu`: 0 mục không thuộc `root:root`, 0 mục mà nhóm hay người khác ghi được.
- 17 phép ghi thử dưới `nq04` (ghi và đổi quyền `.env`, tạo, đổi tên, xóa trong thư mục cài, ghi mã đã dựng và `lenh.sh`, tạo `/opt/nq04.moi` và `/opt/nq04.truoc-x`, ghi `Caddyfile`, tệp dịch vụ, thư mục cấu hình thêm của dịch vụ, liên kết cứng tới `/etc/passwd` và tới `.env`, mở tệp khóa): cả 17 bị chặn. `nq04` vẫn đọc được `.env` và ghi được trong `du-lieu` (đúng thiết kế).

**Cả họ, đo trên các bản cài `cd00ec0` đến `630b74c` (hai tệp `cai-may-chu.sh`, `cap-nhat-may-chu.sh` giống hệt từng byte từ `c67673f` tới cây chốt):**

- Bẫy trong `du-lieu` và `sao-luu` (liên kết tới `/etc/shadow`, `/etc`, `/etc/passwd`, `.env`, vòng lặp, tên tệp `-rf`, `-R`, `--reference=...`, tên có xuống dòng, ống FIFO): sau cài lại, sao lưu, sáu lượt cập nhật (kể cả hỏng ở từng giai đoạn), quyền, chủ và mã băm của các tệp hệ thống, `Caddyfile`, tệp dịch vụ, `.env` không đổi.
- Chèn phím vào cửa sổ của root (`TIOCSTI`): với cách gọi của `aaa9b82` root đọc được chuỗi do `nq04` chèn (đối chứng); với `runuser --pty` và `setsid --wait` hiện dùng, root không đọc được gì.
- Chữ do tiến trình `nq04` in ra ở bước sao lưu của lệnh cập nhật bị đầu độc (`$(...)`, `;`, dấu nháy ngược, `-rf`): không dòng nào lọt vào khối "CÁCH LÙI".
- Môi trường: tiến trình con dưới `nq04` chỉ nhận `HOME`, `PATH`, `LANG`, `TERM` và hai biến tắt bộ đệm, kể cả khi root mang `DATABASE_URL`, `NODE_OPTIONS`, `PORT`; bước dựng của root không dùng `~/.npmrc` của `nq04`.
- Tệp dấu `du-lieu/.phuc-hoi-chua-thay` và chỗ của tệp cơ sở dữ liệu (đều trong thư mục `nq04` ghi được): `nq04` giả dấu, xóa dấu, đặt thư mục hay liên kết ở chỗ dấu, đặt liên kết ở chỗ tệp cơ sở dữ liệu trỏ tới tệp của root. Kết quả: chỉ đổi câu in ra và việc có thử bật lại hay không; tệp của root nguyên nội dung và quyền; root không đọc, không ghi qua các đường đó (INFO-130).
- D9-03: gặp sẵn thư mục giữ bản cũ thì dừng "Chưa đổi gì", mã 1. Ctrl+C lúc dựng, gói hỏng, đứt phiên lúc sao lưu, đứt phiên đúng lúc đổi thư mục: đều tự lùi, bản cũ chạy lại, khóa nhả. Hỏng sau khi đổi cơ sở dữ liệu: không tự lùi, in khối "CÁCH LÙI"; người kiểm làm đúng sáu dòng của khối qua `sudo` thật: cả sáu mã 0, phần mềm chạy lại, dữ liệu về đúng bản sao lưu. Trong lúc một lượt cập nhật chạy, `lenh.sh sao-luu`, `lenh.sh phuc-hoi`, tệp cài và lượt cập nhật thứ hai đều bị từ chối, mã 1.
- D9-05, trước khi sửa (20 lượt mỗi mức): 0 và 20 luật nhận đúng 20 trên 20; 100 luật 17 trên 20; 150 luật 6 trên 20; 400 luật 1 trên 20; 2.000 luật 0 trên 20. Sau khi sửa: 20 trên 20 ở mọi mức tới 20.000 luật, kể cả `iptables` có luật từ chối đứng sau 5 đến 20.000 luật và chính sách mặc định là chặn.
- Cập nhật bản cài từ `630b74c` lên `3d27b80` bằng chính tệp cập nhật của gói: mã 0, "ĐÃ SAO LƯU XONG.", "CẬP NHẬT XONG. Phần mềm đã chạy lại.", trang trạng thái 200.

## 7.6 Phục hồi trên máy chủ: D9-06, D9-08, D9-09

**D9-06, trước khi sửa (bản cài `89ab0f4`):** gõ `PHUC HOI` rồi bấm Ctrl+C một lần lúc tiến trình thay đang bận giữa hai lần đổi tên: tiến trình bị diệt, `lenh.sh` chờ 61 giây rồi in "Đã bật lại nhưng phần mềm CHƯA chạy", mã 130; nhật ký dịch vụ ghi "Chưa có cơ sở dữ liệu. Chạy cai-dat.bat ...". Không câu nào nói phục hồi bị cắt hay tệp cũ ở đâu.

**Sau khi sửa (bản cài `c67673f` và `630b74c`):**

- Ctrl+C đúng lúc đang thay (bận 12 giây, rảnh, và qua `sudo` thật): lệnh chạy tới xong, mã 0, "ĐÃ PHỤC HỒI", "Đã bật lại phần mềm.", trang trạng thái 200; khóa bị giữ suốt lúc thay.
- TERM tới cả nhóm tiến trình trong lúc bận 12 giây: tiến trình phục hồi nhận tín hiệu, vẫn đổi tên xong và thoát mã 0; `lenh.sh` in "Lệnh phục hồi vẫn đang chạy. Chờ nó xong, đừng tắt máy ...", chờ, rồi in nhánh "ĐANG TẮT", mã 143; dữ liệu là của bản sao lưu; bật tay thì 200. Trước khi có bộ nghe lỗi của ba luồng vào ra (`efa804a`), tiến trình này chết giữa hai lần đổi tên vì ghi ra thiết bị cuối đã đóng.
- Diệt hẳn (KILL) giữa hai lần đổi tên: mã 137, nhánh "ĐANG TẮT" đủ bốn câu; không còn tệp cơ sở dữ liệu. Ở trạng thái đó: bật dịch vụ thì không lên, nhật ký có đúng bốn dòng của câu "phục hồi dở"; `lenh.sh sao-luu`, `lenh.sh du-lieu-mau`, `lenh.sh dat-lai-quan-tri`, lệnh cài đặt và lệnh cập nhật cơ sở dữ liệu: mã 1, đúng bốn dòng, không tạo cơ sở dữ liệu mới, không tạo bản sao lưu mới. Tệp cập nhật: mã 1, bốn dòng, "LỖI ở bước: Sao lưu dữ liệu. Cập nhật CHƯA xong.", "Chưa thay mã, chưa đổi dữ liệu.", không in khối lùi, thư mục mã không đổi (D9-09). Chạy lại `lenh.sh phuc-hoi`: mã 0, bật thì 200, dữ liệu đúng bản sao lưu.
- Ở trạng thái thiếu tệp cơ sở dữ liệu, chạy phục hồi rồi hủy (Ctrl+C, mã 130) hay gõ sai cụm từ (mã 1): máy in "Chưa thay dữ liệu nào, nhưng máy chưa có tệp cơ sở dữ liệu nên phần mềm không chạy được." kèm ba câu chỉ cách gỡ; không in câu "Bật bằng" đứng một mình.
- Diệt hẳn ngay sau khi xóa dấu (chưa đổi tên tệp nào): mã 137, nhánh "ĐANG TẮT"; dữ liệu nguyên; chạy lại phục hồi thì xong.
- D9-08: phục hồi xong, ngay sau đó một chương trình khác chiếm cổng: "ĐÃ PHỤC HỒI ...", "Phục hồi đã xong nhưng phần mềm CHƯA chạy lại.", "Xem lý do bằng lệnh: sudo journalctl -u nq04 -n 50", "KHÔNG chạy cài đặt và KHÔNG cần phục hồi lại.", "Chụp màn hình này và kết quả của lệnh xem lý do, rồi gửi người hỗ trợ.", mã 1; bỏ chương trình chiếm cổng rồi chỉ bật dịch vụ: 200, dữ liệu là của bản sao lưu. Ca lệnh phục hồi từ chối vì cổng bận (chưa thay gì): "Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại." kèm ba dòng trên.
- Chỗ của dấu là thư mục, là liên kết tới tệp của root, là liên kết hỏng: lệnh dừng mã 1 với câu "... đang có sẵn mà không phải tệp thường nên chưa phục hồi được. Chưa đổi gì, chưa tắt phần mềm. ..." trước khi tắt phần mềm; dịch vụ vẫn chạy (200). Thư mục dữ liệu không ghi được: câu "Không ghi được vào /opt/nq04/du-lieu ...", mã 1, dịch vụ vẫn chạy.
- Hủy lúc máy đang lành (Ctrl+C ở chỗ gõ cụm từ, gõ sai cụm từ, đứt phiên, TERM): "Không thay đổi gì.", "Đã bật lại phần mềm.", 200, không sót tệp dấu. Một lượt phục hồi trọn: mã 0, 200.
- Mọi màn hình ở trên: 0 dòng có mật khẩu, 0 byte điều khiển.

## 7.7 Giao diện trên trình duyệt thật: D9-04, D9-10

**D9-10, đo trước và sau trên cùng dữ liệu, trang `/huong-dan` của bốn quyền (đơn vị, Phòng 2, Lãnh đạo, Quản trị; năm bản hướng dẫn), ở 1280 và 375 px:**

| | Trước (bản cài `630b74c`) | Sau (bản cài `3d27b80`) |
|---|---|---|
| Thẻ kiểu mã có chữ đã đo, tám lượt trang | 84, trong đó 30 lượt thẻ có chữ có dấu | 84, trong đó 30 lượt thẻ có chữ có dấu |
| Họ phông tính được | `monospace` ở cả 84 | `"Source Sans 3", "Segoe UI", Arial, sans-serif` ở cả 84 |
| Phông vẽ thật | DejaVu Sans Mono, phông của máy, ở cả 84 | Source Sans 3, phông trang nạp, ở cả 84; 0 thẻ có nét của phông máy |
| Chữ thường cùng trang | Source Sans 3 (phông trang nạp) | Source Sans 3 (phông trang nạp) |
| Ảnh chụp thẻ "... rồi thử lại." | dấu hỏi của "thử" và dấu huyền của "rồi" nằm lệch sang phải | dấu đúng chỗ |
| Trang tràn ngang; thẻ thò ra ngoài màn hình | 0; 0 | 0; 0 |
| Cỡ chữ; thuộc tính `style`; vi phạm chính sách nội dung | 16 px; 0; 0 | 16 px; 0; 0 |

- **Về cái tên "ExtraLight":** công cụ báo tên phông là "Source Sans 3 ExtraLight" cho cả chữ thường lẫn chữ kiểu mã. Đó chỉ là chuỗi tên ghi trong tệp phông của kho; trình duyệt không lấy nhầm độ đậm. Bằng chứng: tệp phông tự khai độ đậm thường (400) và nửa đậm (600); độ dày nét đứng của chữ "l" ở cỡ 300 px là 24 px với mặt 400 và 34 px với mặt 600 (phông không chân của máy ở độ đậm thường: 27 px); độ đậm tính được của thẻ kiểu mã và của đoạn thường đều là 400.
- Sau khi sửa, ở trang của Quản trị: 35 thẻ, 11 thẻ nằm trong ô bảng, thẻ dài nhất 213 ký tự xuống nhiều dòng, mép phải xa nhất 354 px trên màn hình 375 px; tương phản chữ và nền 12,53.
- **Cả họ "chữ vẽ bằng phông của máy":** 94 lượt trang (trang đăng nhập và mọi trang trong thanh mục của bốn quyền, 1280 và 375 px), 11.490 phần tử có chữ, kể cả ô nhập, nút, ô chọn: 4 phần tử có nét của phông máy, đều là ô chọn tệp gốc của trình duyệt nằm trong suốt trên nút của ứng dụng ở hai trang nhập từ Excel (INFO-139); không chữ nhìn thấy nào vẽ bằng phông máy. 0 lượt trang tràn ngang, 0 thuộc tính `style`, 0 vi phạm chính sách nội dung, không chữ nhìn thấy nào dưới 16 px.
- Bản dựng từ cây chốt: tệp kiểu không còn chữ `monospace`, có luật `code,kbd,samp,pre{font-family:var(--sans) ...}`.

**D9-04 và các điểm giao diện khác (đo trên bản cài `d2b13f8`; từ đó tới cây chốt phần giao diện chỉ đổi `src/styles/dot-6.css`):**

- Trước khi sửa: trang Sao lưu lúc đang sao lưu, lượt hỏi lại bị 429 kèm `Retry-After: 2147484` thì gọi 1.541 lượt trong 10 giây, `Infinity` thì 1.501 lượt; tự lưu nháp bị 429 kèm `Infinity` thì mỗi phím một lượt ghi. Sau khi sửa: 2 lượt trong 10 giây với 120, 2147484, một số rất lớn, `Infinity`, `1e999`; 4 lượt với 0,0001; tự lưu nháp 1 lượt ghi sau 21,5 giây, gõ thêm 6 phím không thêm lượt nào.
- Khóa biểu khi chưa đọc được bản nháp, 9 kiểu đọc hỏng (429, 500, mất mạng, hai kiểu 404, 403, 200 thân HTML, 200 thiếu dữ liệu, treo quá 15 giây): biểu khóa, không lệnh ghi nào trong 22 giây và khi rời trang, bản nháp trên máy chủ nguyên; hết lỗi bấm "Thử lại" thì mở khóa và khôi phục đúng. Ba kiểu thân 200 sai dạng: sau khi sửa, "Thử lại" gửi lượt đọc mới.
- Chỉ 429 hiện khung vàng "Chờ một lát"; 401, 403, 400, 409, 413, 423, 500, 502 hiện khung đỏ. Khung báo sau khi bấm "Lưu nháp" ở biểu báo cáo quý và số liệu nền (429, 409, 500, thành công), 1280 và 375 px: sau khi sửa khung nằm trong màn hình, tiêu điểm về vùng chứa khung (trước khi sửa mép trên khung ở 10.231 px và 12.098 px, ngoài màn hình).
- Đổi "Loại" ở mục tài sản mới lúc đọc bản nháp hỏng: sau khi sửa, nội dung mang sang được ghi vào khóa mới trước rồi mới xóa khóa cũ; tự đăng xuất lúc đó có câu "Nội dung gõ trong vài giây cuối có thể chưa kịp lưu."
- Bảng từng đơn vị ở 1280, 768, 721, 720 px: cuộn trong khung, trang không tràn; ở 719, 375, 320 px khung ẩn, không điểm dừng Tab nào không thấy được.

## 7.8 Ba bản hướng dẫn đặt máy

- **Cách A (máy chủ thuê):** Phần cài, cập nhật, sao lưu, phục hồi, khối lùi và bảng ở mục "Khi gặp trục trặc" được làm theo trong vùng gắn kết riêng; câu trích khớp màn hình đo được ở 7.5 và 7.6, kể cả ba nhánh "phần mềm không lên" sau phục hồi, hai câu dừng sớm, câu của lệnh cập nhật khi có lượt phục hồi dở, câu về tường lửa. Các bước đăng ký tài khoản, tạo máy, trỏ tên miền, mở cổng ở nhà cung cấp: không làm được.
- **Cách C (hạ tầng Văn phòng Tỉnh ủy):** các câu trích (45) khớp mã và màn hình đo được; phần việc của bộ phận công nghệ thông tin không làm được trong máy thử.
- **Cách B (máy Windows qua đường hầm):** không chạy được bước nào. Đã soát: cảnh báo "chỉ dùng dữ liệu mẫu" ở đầu trang (A và B đều có, A nhắc lại ở bước nạp dữ liệu); 7 câu trích của phần mềm khớp mã; điểm yếu về địa chỉ mạng thật qua đường hầm và cách kiểm bằng điện thoại có ghi.
- **Bảng nguồn (`nguon.md`):** người kiểm tự tải chín trang chính thức ở lượt `d2b13f8` và soát các dòng "Khớp", "Đã sửa". Còn 30 dấu "chưa xác minh": 16 trong cách A, 11 trong cách B, 2 trong trang chọn cách, 1 trong trang trước khi chạy chính thức (bản đầu của báo cáo này ghi 15 và 10 vì đếm sót hai dấu viết hoa đầu câu, xem INFO-146); sáu dấu trước đây chưa có dòng trong bảng nguồn nay đã có; dòng về gói miễn phí của đường hầm đã sửa theo trang chính thức.
- Không câu nào khuyên bỏ HTTPS hay bỏ qua bộ phận công nghệ thông tin. Tài liệu chỉ dùng tên miền ví dụ.

## 7.9 Ghi chú INFO mới (không tính vào trạng thái)

- **INFO-127 (`backend`; Leader đã ghi là biết, chưa sửa: 22.10 điểm 28).** Trên máy chủ, lệnh phục hồi gặp cổng bận in câu viết cho Windows: "Cổng ... đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại." Các dòng sau của `lenh.sh` vẫn nói đúng ("Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại." và lệnh xem nhật ký). Hướng dẫn A và C đã chú câu này.
- **INFO-128 (`backend`; 22.10 điểm 28).** Thư mục dữ liệu bị thay bằng một tệp thường: máy chủ và các lệnh in "Chưa có cơ sở dữ liệu ..." (không vết ngăn xếp, không đường dẫn), riêng lệnh cài đặt in câu chung "CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT ... Mã lỗi: EEXIST" kèm lời khuyên chạy `phuc-hoi.bat`.
- **INFO-129 (`backend`; 22.10 điểm 28).** Lần cập nhật đầu tiên từ một bản cũ hơn chạy bước sao lưu bằng mã của bản cũ, nên nếu đúng lúc đó có lượt phục hồi dở thì máy in câu cũ. Chỉ một lần.
- **INFO-130 (`backend`).** Tệp dấu và chỗ của tệp cơ sở dữ liệu nằm trong thư mục `nq04` ghi được, nên một tài khoản `nq04` đã bị chiếm đổi được câu `lenh.sh` in ra cho root và việc có thử bật lại hay không. Đo: không đường nào dẫn tới đọc, ghi bằng quyền root. Khi `nq04` đã bị chiếm thì dữ liệu vốn đã nằm trong tay kẻ đó.
- **INFO-131 (`backend`).** `lenh.sh` ghim đường dẫn `du-lieu/nq04.db` để chọn câu "chưa có tệp cơ sở dữ liệu". Bản cài không đặt đường dẫn khác; nếu người quản trị tự đổi `DATABASE_URL` thì câu chọn có thể lệch.
- **INFO-132 (`backend`).** Tệp cập nhật gặp lượt phục hồi dở: sau bốn dòng chỉ cách gỡ vẫn kết bằng "Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04"; bật thì không lên (bốn dòng trước đã chỉ đúng việc phải làm). **Ở `3716da8`:** phần mềm giữ nguyên (Leader ghi là biết, chưa sửa: 22.10 điểm 30); hướng dẫn A (hai chỗ) và hướng dẫn C đã dặn đừng bật theo dòng đó lúc này mà chạy lại lệnh phục hồi. Lời dặn khớp điều đã đo ở 7.6.
- **INFO-133 (`backend`).** Vòng chờ "Lệnh phục hồi vẫn đang chạy" của `lenh.sh` không có giới hạn thời gian. Đo được nó kết thúc đúng trong các ca đã thử; chưa có ca tiến trình phục hồi treo vô hạn.
- **INFO-134 (`backend`; Leader đã chấp nhận).** Mỗi lần chạy lại tệp cài mà `Caddyfile` khác mẫu thì thêm một bản `Caddyfile.truoc-<ngày giờ>`, không dọn.
- **INFO-135 (`backend`; Leader đã chấp nhận).** Bước dựng chạy bằng root: 481 gói, 5 gói có mã cài đặt (3 gói dùng lúc chạy). Môi trường dựng sạch, thư mục dựng thuộc root; rủi ro còn lại là chuỗi cung ứng.
- **INFO-136 (`backend`, `ops-docs`; Leader đã chấp nhận).** Qua Caddy, thân JSON từ 24 MiB nhận 502 thân rỗng thay cho câu 413 của phần mềm (tới 5 MB vẫn là 413 đúng câu). Tệp tải lên quá cỡ luôn nhận 413 đúng câu.
- **INFO-137 (`ops-docs`).** Qua Caddy, yêu cầu mang tên máy lạ nhận trang rỗng mã 200 của chính Caddy, không tới phần mềm; phép thử "tên máy lạ bị từ chối 400" là của phần mềm khi nhận thẳng. Người đọc nhật ký của Caddy nên biết để khỏi hiểu nhầm mã 200 đó. **Ở `3716da8`:** hướng dẫn A và C đã thêm một gạch đầu dòng nói điều này; phần mềm và tệp cấu hình mẫu giữ nguyên. Câu thêm còn một chỗ chưa chính xác do chính câu chữ của ghi chú này gây ra, xem INFO-143. **Ở `0f88987`:** câu "yêu cầu mang tên máy lạ nhận trang rỗng mã 200" của ghi chú này chỉ đúng với một cách gọi (đúng tên miền ở lớp TLS, header `Host` lạ). Ca tên máy chủ TLS lạ thì bắt tay hỏng; điều đó đã ghi ở 7.4 điểm 1 nhưng ghi chú này không nhắc. Các cách gọi đo đủ ở 7.15: không cách nào tới phần mềm, nhưng máy gọi nhận kết quả khác nhau; xem D10-02.
- **INFO-138 (`ops-docs`).** Bốn chỗ chữ nhỏ: hướng dẫn A viết "có hai dạng" rồi kể ba; bản hướng dẫn sao lưu, phục hồi viết "kèm bốn dòng" rồi trích ba câu, và trích đuôi tên tệp là `(giờ)` trong khi màn hình in `<giờ>`; hai câu dừng sớm của lệnh phục hồi được trích không có tiền tố `LỖI: ` mà màn hình có; đầu trang hướng dẫn C còn dòng "Bản nháp theo thiết kế ... chưa đối chiếu với mã đã viết" dù các câu trích nay đã khớp mã. **Ở `3716da8`:** cả bốn chỗ đã sửa và người kiểm đã đối chiếu lại với mã (7.13); ba phép thử mới giữ các chỗ này.
- **INFO-139 (`frontend`).** Ô chọn tệp gốc của trình duyệt nằm trong suốt trên nút của ứng dụng ở hai trang nhập từ Excel; chữ gốc của nó (phông máy, 13,3 px) không ai nhìn thấy. Ghi để lần sau đo phông không coi là lỗi.
- **INFO-140 (`backend`).** Phiếu giao tài khoản (tệp Word) dùng phông Courier New cho tên đăng nhập và mật khẩu tạm (chữ không dấu). Nằm ngoài quy tắc phông của trang; ghi để biết.
- **INFO-141 (`security-qa`).** Leader báo `tests/dot7-che-do-internet.test.ts` đỏ một lần ở ca "HOST=0.0.0.0" khi chạy chung. Không tái hiện được: 12 lượt chạy tệp này dưới ba bộ test chạy song song đều đạt 27 trên 27. Người kiểm đã bỏ hai chỗ phụ thuộc tiến trình khác (dò cổng sau khi máy chủ đã thoát; chờ cố định 50 mili giây để đọc dòng lỗi). Không có thông báo lỗi của lượt đỏ nên nguyên nhân gốc chưa xác định.
- **INFO-142 (`security-qa`).** Hai sai sót của chính người kiểm trong đợt này, đã sửa trước khi lấy số: một kịch bản đo tự tạo tệp cơ sở dữ liệu rỗng nên ba ca "thiếu tệp cơ sở dữ liệu" đầu tiên không đúng nhánh (đã đo lại bằng kịch bản khác, số ở 7.6 là số đo lại); phép đo đợt 6 không lấy phông vẽ thật nên bỏ sót D9-10.
- **INFO-143 (`ops-docs`; gốc từ câu chữ của người kiểm ở INFO-137).** Gạch đầu dòng "Nhật ký của Caddy" mới thêm ở hướng dẫn A và C nói đúng hành vi đo được (tên máy lạ nhận trang rỗng mã 200 của chính Caddy, không tới phần mềm). Nhưng tệp cấu hình mẫu cố ý không bật nhật ký truy cập của Caddy (để không ghi cookie ra tệp), nên ở bản cài mặc định không có dòng nhật ký nào mang mã 200 đó. Người gặp mã 200 này là người tự thử bằng trình duyệt hay lệnh gọi, hoặc nơi đã tự bật nhật ký truy cập. Nên đổi tên gạch đầu dòng và thêm nửa câu "tệp mẫu không bật nhật ký truy cập"; không nên vì câu này mà bật nhật ký truy cập. **Ở `537bb63`:** phần chính đã sửa (đổi tên gạch đầu dòng, nói rõ tệp mẫu không bật nhật ký truy cập) và người kiểm đã đo là đúng (7.14). Câu cuối của gạch đầu dòng còn chưa đúng; ý "hoặc nơi đã tự bật nhật ký truy cập" trong chính ghi chú này cũng sai, vì đo ra thì nhật ký ghi `status` 0 chứ không phải 200: xem INFO-147. **Ở `0f88987`:** câu về bản cài mặc định nay viết "không ghi dòng nhật ký nào cho các yêu cầu này"; đo lại đúng với cả chín lượt gọi ở 7.15. Ý "người tự thử bằng trình duyệt" trong chính ghi chú này sai: xem D10-02 (a).
- **INFO-144 (`ops-docs`).** Hướng dẫn C đã bỏ chữ "bản nháp" ở ba chỗ nhưng còn năm câu của thời bản nháp nay không còn đúng: mục 2.7 ghi "Chưa qua kiểm bảo mật" (tệp cập nhật đã kiểm trong máy thử, 7.5); bảng 2.8, dòng lộ thông tin khi lỗi, ghi "Đang kiểm" (đã kiểm, 7.4 điểm 6); mục 2.10 ghi "sẽ có test tự động, chưa có kết quả" (đã có, 7.4 điểm 2) và "sẽ đo ở bước kiểm" (đã đo, 7.4 điểm 4); mục 2.4 ghi "chưa kiểm hết, xem 2.10" về múi giờ trong khi 2.10 không có dòng nào về múi giờ (đã có `tests/dot7-mui-gio.test.ts`). Cả năm câu nói thấp hơn sự thật, không câu nào nói cao hơn. **Ở `537bb63`:** cả năm câu đã viết lại. Hai câu đạt (múi giờ ở mục 2.4; dòng lộ thông tin khi lỗi ở bảng 2.8). Ba câu còn lại (dòng 139, 170, 171) nay nói quá điều đã đo: thành phát hiện D10-01 (7.14). **Ở `0f88987`:** ba câu đó đã sửa, D10-01 đóng (7.15).
- **INFO-145 (`ops-docs`).** Hướng dẫn A (mục "Nếu cập nhật bị lỗi giữa chừng") và hướng dẫn C (mục 2.7) viết thư mục bản cũ `nq04.truoc-<ngày>-<giờ>` "không tự bị dọn". Mã làm khác: sau mỗi lượt cập nhật xong, tệp cập nhật chỉ giữ 2 thư mục bản cũ gần nhất và tự xóa bản cũ hơn (không bao giờ xóa thư mục còn dữ liệu hay còn `.env`), và màn hình có in "chỉ giữ 2 bản gần nhất"; cùng mục 2.7 của hướng dẫn C cũng viết "tối đa 2 bản". Chỉ thư mục bản hỏng `nq04.hong-<ngày>-<giờ>` là không tự dọn. Không ảnh hưởng dữ liệu. Câu này có từ trước lượt soát cuối; người kiểm đọc sót ở các lượt trước. **Ở `537bb63`:** đã sửa đúng ở cả hai chỗ, câu `CHÚ Ý` trích đúng từng chữ; người kiểm đã chạy chính hàm dọn của tệp cập nhật và thêm `tests/dot7-don-ban-cu.test.ts` để giữ (7.14).
- **INFO-146 (`security-qa`; Leader sửa con số ở `ARCHITECTURE.md` khi tiện).** Số dấu "chưa xác minh" trong hướng dẫn là 30 (A 16, B 11, trang chọn cách 2, trang trước khi chạy chính thức 1), không phải 28. Bản đầu của báo cáo này đếm phân biệt chữ hoa nên sót hai dấu viết hoa đầu câu: một ở hướng dẫn A (việc dịch vụ tên miền có tự cập nhật địa chỉ khi máy đổi địa chỉ hay không), một ở hướng dẫn B (danh sách tài khoản dùng để đăng nhập dịch vụ đường hầm). Cả hai dấu đều có dòng trong `nguon.md`. `ARCHITECTURE.md` mục 22.10 điểm 30 ở `3716da8` chép con số 28 (A 15, B 10) từ báo cáo đó. Sai sót thứ hai của người kiểm ở lượt này: câu "người đọc nhật ký của Caddy" ở INFO-137 viết khi chưa đối chiếu rằng tệp mẫu không bật nhật ký truy cập (INFO-143). **Ở `27233bf`:** Leader đã sửa con số ở điểm 24 và điểm 30 của mục 22.10; người kiểm đếm lại ở `537bb63`: 30 (A 16, B 11, 2, 1).
- **INFO-147 (`ops-docs`; gốc từ câu chữ của người kiểm ở INFO-143).** Gạch đầu dòng "Tên máy lạ qua Caddy" (hướng dẫn A dòng 535, hướng dẫn C dòng 129) kết bằng câu "Nếu người quản máy tự bật nhật ký truy cập, đừng hiểu mã 200 đó là phần mềm đã trả lời." Đo với Caddy 2.6.2 thì khi bật nhật ký truy cập, các yêu cầu mang tên máy lạ được ghi với `status` 0 và `size` 0; mã 200 kèm trang rỗng là thứ máy gọi nhận được, không phải thứ nhật ký ghi (7.14). Câu đề nghị thay câu cuối: "Người tự thử bằng trình duyệt hoặc lệnh gọi sẽ thấy mã 200 và trang rỗng: đó là Caddy trả lời, không phải phần mềm. Nếu người quản máy tự bật nhật ký truy cập, các yêu cầu này được ghi với `status` bằng 0 và `size` bằng 0 (đo với Caddy 2.6.2, chỉ thị `log` đặt trong khối tên miền)." Không ảnh hưởng cách chạy. **Ở `0f88987`:** `ops-docs` đã chép đúng từng chữ câu đề nghị. Nửa sau (nhật ký ghi `status` bằng 0 và `size` bằng 0) đúng với loại yêu cầu đã đo. Nửa đầu của chính câu đề nghị sai ở chữ "trình duyệt": thành D10-02 (a), xem 7.15. **Ở `6eb7351`:** gạch đầu dòng đã viết lại theo phép đo ở 7.15 (bản đủ ở hướng dẫn C, bản ngắn ở hướng dẫn A); D10-02 đóng (7.16).
- **INFO-148 (`ops-docs`).** Hướng dẫn C đổi tiêu đề mục 2.10 thành "Những điều chưa kiểm được trên máy thật". Với tiêu đề này, hai ý "Tốc độ đường truyền ở xã" và "Tấn công dội yêu cầu cỡ lớn" dễ bị hiểu là đã kiểm trên máy thử, trong khi cả hai chưa kiểm ở đâu cả (7.11). Nên ghi thêm "chưa kiểm ở đâu cả" vào hai ý đó, hoặc giữ tiêu đề cũ và để từng ý tự nói đã đo gì trên máy thử. **Ở `0f88987`:** đã sửa theo cả hai cách: tiêu đề trở lại "Những điều chưa kiểm được" và hai ý đó ghi "chưa kiểm ở đâu cả, cả trên máy thử lẫn máy thật"; khớp 7.11.
- **INFO-149 (`security-qa`).** Ở lượt 7.13, phép kiểm "cổng đã trống" lúc dọn dẹp dùng một lệnh không có trên máy thử, nên phép kiểm đó không kiểm được gì; phần kiểm "không còn tiến trình nào của người kiểm" thì có giá trị và đã đúng. Lượt 7.14 kiểm cổng bằng cách thử nối vào từng cổng. Cũng ở lượt 7.14, máy chủ đứng thay phần mềm (của người kiểm, cổng 3110) còn chạy sót sau phép đo Caddy; người kiểm thấy khi liệt kê tiến trình và đã tắt bằng đúng mã tiến trình.
- **INFO-150 (`security-qa`).** Sai sót của chính người kiểm ở lượt 7.14, thấy ở lượt 7.15: hai câu đề nghị có vế chưa đo. Câu thay cho INFO-147 viết "bằng trình duyệt hoặc lệnh gọi" trong khi phép đo ở 7.14 chỉ có lệnh gọi tự đặt header `Host`, và 7.4 điểm 1 đã ghi sẵn rằng tên máy chủ TLS lạ thì bắt tay hỏng; câu thay cho D10-01 (c) viết "Dữ liệu thật nằm giữa hai mức này" như điều đã biết. `ops-docs` chép đúng từng chữ nên lỗi vào tài liệu (D10-02). Ở lượt 7.15, mỗi vế của câu đề nghị đã được đối chiếu với một phép đo trước khi ghi, và câu đề nghị đã được đặt thử vào bản chép tạm rồi chạy các tệp test tài liệu.

## 7.10 Test tự động, kiểm kiểu, dựng, `npm audit`, thử đột biến

- **Trọn bộ trên `3d27b80` cộng ba tệp test:** 88 tệp, 2.760 test, 2.760 đạt, 806 giây, mã 0. Chạy trong bản chép tạm, không có thư mục `dist`, một tiến trình.
- **Tệp test của đợt 7 (tám tệp, 147 test):** `dot7-che-do-internet` (27), `dot7-gioi-han` (27), `dot7-tai-tep` (13), `dot7-robots` (8), `dot7-mui-gio` (13), `dot7-cho-may-chu` (35), `dot7-phuc-hoi-do` (13), `dot7-chu-kieu-ma` (11). Tệp cũ đã cập nhật theo hợp đồng mới, không nới lỏng ý nghĩa: `dot2-giao-dien`, `dot2-tep`, `dot2-viec`, `dot3-giao-dien`, `dot4-phan-2`, `header`, `phan-quyen`, `quet-tinh` (thêm phép canh tên miền), `du-lieu-vao`, `setup/moi-truong.ts`.
- **Ba tệp đổi sau commit test gần nhất (`4fe7e12`), chưa nằm trong `3d27b80`:**
  - `tests/dot7-phuc-hoi-do.test.ts` (12 thành 13 test): thêm ca "cửa sổ đã đóng đúng lúc đang bận giữa hai lần đổi tên, kèm HUP và TERM" (đỏ trên mã `4fe7e12`, xanh từ `efa804a`); lệnh sao lưu vào danh sách lệnh phải từ chối khi phục hồi dở; ghim lại nguyên văn các câu mới của `lenh.sh` và thứ tự "kiểm chỗ của dấu, tạo dấu, rồi mới tắt phần mềm".
  - `tests/dot7-che-do-internet.test.ts` (27 test): gia cố theo INFO-141, không đổi điều phải giữ.
  - `tests/dot7-chu-kieu-ma.test.ts` (mới, 11 test): bốn thẻ kiểu mã dùng `var(--sans)`, cỡ 16 px, ngắt được dòng; mọi khai báo phông trong `src/styles` đều về hai biến phông đã nạp; không tên phông mono nào; hai biến phông bắt đầu bằng phông có tệp trong kho và có mặt cho chữ tiếng Việt; thẻ kiểu mã chỉ sinh ra ở bộ hiển thị hướng dẫn, không kèm `style`; năm bản hướng dẫn thật có 42 thẻ kiểu mã, 15 thẻ mang dấu, chữ nguồn ở dạng dựng sẵn.
- **Thử đột biến trên bản chép tạm của cây chốt:** 42 đột biến, cả 42 bị bắt (mỗi đột biến làm đỏ từ 1 đến 7 test); ba lượt đối chứng không đột biến đều xanh. Nhóm phục hồi dở (26 đột biến, trên `dot7-phuc-hoi-do`): bỏ chốt chặn ở máy chủ, ở bước cập nhật cơ sở dữ liệu, ở các lệnh khác, ở lệnh sao lưu; bỏ bộ bỏ qua tín hiệu, bỏ `SIGQUIT`, bỏ bộ nghe lỗi của ba luồng vào ra; chốt chặn nhận sai tệp hoặc bật cả khi còn tệp cơ sở dữ liệu; `lenh.sh` gọi lại qua `npm run`, bật lại theo mã 130, bỏ bước kiểm chỗ của dấu, tạo dấu sau khi tắt phần mềm, đổi từng nhóm câu. Nhóm chế độ Internet (2, trên `dot7-che-do-internet`): không còn từ chối `HOST` mở cho máy khác; không còn từ chối `ALLOWED_HOSTS` trống. Nhóm chữ kiểu mã (14, trên `dot7-chu-kieu-ma`): bỏ dòng phông, dùng `monospace`, một luật khác đặt lại phông mono, cỡ 14 px, không xuống dòng, bảng kiểu chung không nạp tệp chứa quy tắc, gắn `style` vào thẻ, biến phông không còn bắt đầu bằng phông đã nạp, một lớp khác gọi thẳng phông của máy, một trang khác tự sinh thẻ `kbd`, bỏ mặt phông tiếng Việt, `font-family: sans-serif` cho ô nhập, thẻ `pre` giữ một dòng, thẻ kiểu mã trong tiêu đề.
- **Kiểm kiểu:** mã 0. **Dựng:** mã 0; trang gốc đã dựng có thẻ `<meta name="robots" content="noindex, nofollow" />`. **`npm audit`:** 0 lỗ hổng (481 gói). Từ `d2b13f8` tới cây chốt `package-lock.json` không đổi; `package.json` đổi một dòng (lệnh `phuc-hoi` gọi `node --import tsx`).
- **Sau khi ghi báo cáo này:** lượt chạy trọn bộ ở trên làm trước khi tệp báo cáo đổi, nên người kiểm chạy lại tám tệp test của đợt 7 và hai tệp quét kho (`quet-tinh`, `bi-mat`) trên cây chốt có báo cáo mới: 10 tệp, 203 test, 203 đạt. Đối chứng: thêm vào bản chép tạm của báo cáo một dòng có đường dẫn nội bộ và một địa chỉ thư thì phép quét đỏ.

## 7.11 Những gì chưa kiểm (ghi thật)

- **Máy thật:** máy chủ thuê thật; tên miền thật và chứng chỉ thật do Caddy tự lấy; đường hầm thật và việc nó có chuyển địa chỉ mạng thật của người dùng hay không (`ARCHITECTURE.md` mục 22.9 điểm 2); mạng của Văn phòng Tỉnh ủy; tốc độ đường truyền ở xã.
- **Windows thật:** toàn bộ cách B; các tệp `.bat`; lệnh phục hồi gọi `node --import tsx` trên Windows; năm test về tín hiệu trong `dot7-phuc-hoi-do` tự bỏ qua trên Windows; phông chữ và dấu tiếng Việt trên máy Windows thật.
- **`systemd` thật:** giới hạn số lần khởi động lại (`StartLimitBurst`), `journalctl` thật (lệnh giả của người kiểm chỉ ghi lại lời gọi), các khóa bảo vệ của tệp dịch vụ (`ProtectSystem`, `PrivateTmp`, `NoNewPrivileges`) lúc chạy thật; chỉ có `systemd-analyze verify`.
- **Tệp cài:** `apt-get install` thật, `ufw` và `iptables` thật (lệnh giả in như lệnh thật), `shellcheck` (máy thử không có), máy arm64, bảng mã và ngôn ngữ máy khác mặc định, đăng nhập SSH thật bằng một người dùng có `sudo`.
- **Phục hồi:** cơ sở dữ liệu lớn (các ca cắt ngang dùng dữ liệu mẫu, khoảng 0,5 MB, và điểm dừng do người kiểm chèn); mất điện thật; ổ đĩa đầy đúng lúc đổi tên; ca thư mục dữ liệu không đọc được vì quyền.
- **Tải nặng:** tấn công dội yêu cầu cỡ lớn (cần lớp chắn của nhà mạng hoặc của bộ phận công nghệ thông tin); nhiều người dùng thật cùng lúc qua Internet.
- **Trình duyệt và thiết bị:** chỉ đo trên Chromium không màn hình; chưa có Firefox, Safari, điện thoại thật, trình đọc màn hình, máy in.
- **Đo lại trên cây chốt:** phép đo kết nối rảnh 100 lượt và độ nặng sau nén làm trên `cd00ec0`; phép đo giao diện về D9-04, khóa biểu, khung báo làm trên `d2b13f8`; các ca cắt ngang phục hồi làm trên `c67673f` và `630b74c`. Người kiểm đã đối chiếu rằng các tệp liên quan không đổi từ các mốc đó tới `3d27b80` (nêu ở từng mục) chứ không chạy lại toàn bộ; riêng đầu cuối HTTPS, D9-01, quyền thư mục cài, D9-10 và trọn bộ test đã chạy lại trên chính `3d27b80`.
- **Ở `3716da8`:** không làm lại các phép đo trên bản cài (vùng gắn kết riêng, lớp HTTPS, ba tệp lệnh) vì mã, tệp lệnh và cấu hình giống hệt từng byte với `3d27b80`. Đã làm lại: trọn bộ test, kiểm kiểu, dựng, và đo trang Hướng dẫn của Quản trị trên trình duyệt (7.13).

## 7.12 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh; các commit trong lúc kiểm do Leader tạo, có gom các tệp test của người kiểm. Không cài gói vào kho hay vào máy.
- Mọi bản chép của kho, bản cài, cơ sở dữ liệu, kho tệp, bản sao lưu, lớp ghi của vùng gắn kết riêng, gói Caddy, kịch bản trình duyệt và ảnh chụp đều nằm trong thư mục tạm ngoài kho. Thư mục `du-lieu`, `sao-luu`, `dist` của kho: không ghi gì vào. Các thư mục `/etc`, `/opt`, `/usr`, `/var/lib` của máy thử: không ghi gì vào (mọi lượt ghi rơi vào lớp phủ trong thư mục tạm); không tạo người dùng hệ thống trên máy thử.
- Cổng 3104 và tiến trình của các agent khác: không đụng. Dịch vụ thử của người kiểm chạy ở cổng 3110, Caddy ở ba cổng cao; đã tắt đúng các tiến trình mình bật và kiểm các cổng đã trống.
- Ra ngoài mạng: `npm audit`, một lần tải gói Caddy của Ubuntu, và chín trang tài liệu chính thức của nhà cung cấp để đối chiếu bảng nguồn. Không gửi tên dự án, tên người hay dữ liệu nào ra ngoài.
- Mật khẩu của các lượt thử sinh ngẫu nhiên, chỉ nằm trong tệp nháp ngoài kho; không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật, tên miền thật; mọi ví dụ dùng đơn vị, tài khoản và tên miền mẫu.
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên, ở commit `3d27b80`: cây `src` (286 tệp): `dd3f913fbaf2`; mã phía máy chủ (146 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`): `08648332b642`; cây `app` (13 tệp): `5602d1f5870b`. Các tệp chính của đợt 7 đã đọc:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `scripts/may-chu/cai-may-chu.sh` | 452 | `3978bda57464` |
| `scripts/may-chu/cap-nhat-may-chu.sh` | 203 | `22db62f760f9` |
| `scripts/may-chu/lenh.sh` | 127 | `3b169c11af73` |
| `scripts/may-chu/nq04.service` | 25 | `9dc5476658ce` |
| `scripts/may-chu/Caddyfile.mau` | 13 | `e1178f2d4f73` |
| `scripts/phuc-hoi.ts` | 148 | `435280696c02` |
| `scripts/sao-luu.ts` | 53 | `2c0a17f4a609` |
| `scripts/chung.ts` | 120 | `d26badba9236` |
| `scripts/cap-nhat-csdl.ts` | 192 | `f26f6ec871bc` |
| `src/models/duong-dan.ts` | 134 | `be1c3b56e8e7` |
| `src/models/env.ts` | 161 | `141078d1a348` |
| `src/api/server.ts` | 154 | `62b83f6ec902` |
| `src/api/app.ts` | 119 | `8294092b39a9` |
| `src/services/phuc-hoi-service.ts` | 390 | `a79359d55cd3` |
| `src/styles/dot-6.css` | 248 | `954360f1b427` |
| `src/components/huong-dan/markdown.tsx` | 115 | `900dc983a2e7` |
| `app/lib/api-client.ts` | 286 | `aa410ec416c1` |
| `src/hooks/use-ban-nhap.ts` | 228 | `971f6eb7ed71` |
| `.env.example` | 134 | `aed3b3901d6f` |
| `docs/dua-len-internet/00-chon-cach-nao.md` | 44 | `970d1c096e68` |
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | 592 | `75941cd8aa66` |
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | 276 | `b6615713d3d2` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | 211 | `0edf10e17be6` |
| `docs/dua-len-internet/nguon.md` | 113 | `99d9b32706ce` |
| `docs/dua-len-internet/truoc-khi-chay-chinh-thuc.md` | 87 | `b373f13f36cd` |
| `docs/dua-len-internet/cau-hoi-gui-bo-phan-cntt.md` | 137 | `7fa09d630822` |
| `docs/huong-dan/sao-luu-phuc-hoi.md` | 212 | `6a411fd7e8eb` |
| `GIAO-DIEN.md` | 1144 | `d0f6fd04b762` |
| `ARCHITECTURE.md` | 2643 | `ba06f9d85d2f` |

Bảng trên là của `3d27b80`; năm tệp tài liệu đổi sau đó có mã băm mới ở 7.13. Ba tệp test chưa nằm trong `3d27b80` (nay đã nằm trong `4735739`), mã băm lúc đó: `tests/dot7-phuc-hoi-do.test.ts` 605 dòng `594fe24edc40`; `tests/dot7-che-do-internet.test.ts` 435 dòng `0c202e4aabfa`; `tests/dot7-chu-kieu-ma.test.ts` 211 dòng `7dbe511b8c32`.

## 7.13 Lượt soát sau chốt: phần đổi chỉ ở tài liệu, từ `4735739` tới `3716da8`

Theo yêu cầu của Leader sau khi báo cáo này đạt `PASSED` ở `3d27b80`. Mọi điều dưới đây người kiểm tự đối chiếu với mã và tự đo, không dùng lời khai của Leader hay của `ops-docs`.

**Phạm vi đổi.** Commit `4735739` là `3d27b80` cộng ba tệp test và báo cáo của người kiểm. Từ `4735739` tới `3716da8` đổi 5 tệp, 25 dòng thêm, 13 dòng bớt: `README.md`, `ARCHITECTURE.md`, `docs/dua-len-internet/A-may-chu-thue-mien-phi.md`, `docs/dua-len-internet/C-van-phong-tinh-uy.md`, `docs/huong-dan/sao-luu-phuc-hoi.md`. Các thư mục `src`, `app`, `scripts`, `prisma`, `mocks`, các tệp `package.json`, `package-lock.json`, `.env.example`, `tsconfig.json` và các tệp `.bat` không đổi; ba mã băm gộp (cây `src`, mã phía máy chủ, cây `app`) giống hệt các số ở 7.12.

**Kết quả soát bảy mục.**

1. **`README.md`, đoạn tình trạng:** không thấy câu nào sai sự thật. Đoạn này gọi đúng là bản dùng thử nội bộ đợt 7; nói kết quả `PASSED` ghi ở dòng đầu tệp này nhưng mới đo trên máy thử; nói chưa đặt lên máy chủ thật, chưa có tên miền thật, chưa có đường hầm thật; nói cách A và cách B chỉ dùng với dữ liệu mẫu, chưa thử trên Windows thật, chưa phải bản chạy chính thức. Các điều đó khớp 7.11. Phép thử D7-03 (`tests/dot5-huong-dan.test.ts`) trước đây buộc dòng này có chữ "đợt 6" nên câu mở phải kèm cụm "gồm mọi việc của đợt 6"; người kiểm đã đổi phép thử cho hợp đợt 7 (xem phần test bên dưới), nên cụm đó nay không còn bị buộc phải có. Cụm đó vẫn đúng, không cần bỏ.
2. **INFO-138, bốn chỗ:** đã sửa đúng cả bốn.
   - Hướng dẫn A viết "có ba dạng" và kể đúng ba dạng.
   - Bản hướng dẫn sao lưu, phục hồi trích đủ bốn dòng của hằng `CAU_PHUC_HOI_DO` (`src/models/duong-dan.ts`), đúng từng chữ.
   - Hai câu dừng sớm của lệnh phục hồi trên máy chủ được trích kèm tiền tố `LỖI: ` ở bảng của mục "Khi gặp trục trặc" trong hướng dẫn A và ở mục 2.13 của hướng dẫn C. Đúng với mã: `lenh.sh` gọi hàm `dung` của `cai-may-chu.sh`, hàm này in `LỖI: ` trước câu.
   - Đầu trang hướng dẫn C không còn chữ "bản nháp theo thiết kế" (xem điểm 5).
   - **Cụm `<giờ>` trong bản hướng dẫn hiện trong ứng dụng.** Phép thử đợt 6 (`tests/dot6-giao-dien.test.ts`) cấm dấu nhọn mở đi liền chữ cái trong năm tệp hướng dẫn, kể cả trong dấu mã, nên nguồn viết hai dấu nhọn trong hai cặp dấu mã riêng. Người kiểm dựng bản từ `3716da8`, chạy trong thư mục tạm, đăng nhập Quản trị, mở trang `/huong-dan` ở 1280 và 375 px:

     | | 1280 px | 375 px |
     |---|---|---|
     | Chữ hiện ra ở ô câu báo và ô "nghĩa là gì" | có đủ cụm `truoc-phuc-hoi-<giờ>.` viết liền, ở cả hai ô | có đủ, ở cả hai ô |
     | Hai dấu nhọn | mỗi dấu trong một ô kiểu mã rộng 18 px, cao 24 px, chữ 16 px | như bên |
     | Phông vẽ thật của mọi thẻ kiểu mã trên trang | 479 nét chữ, tất cả thuộc phông trang nạp | 477 nét chữ, tất cả thuộc phông trang nạp |
     | Trang tràn ngang; phần tử thò ra ngoài màn hình; bảng phải cuộn ngang trong khung | không; 0; 0 trên 3 bảng | không; 0; 0 trên 3 bảng |
     | Thuộc tính `style`; vi phạm chính sách nội dung; lỗi của trang; yêu cầu ra ngoài | 0; 0; 0; 0 | 0; 0; 0; 0 |

     **Ý kiến độc lập:** chấp nhận được, không thấy lỗ hổng. Bộ hiển thị không nhận HTML: mọi ký tự, kể cả dấu nhọn, hiện thành chữ; bôi chép từ trang cho ra đúng chuỗi viết liền. Điểm trừ nhỏ: hai dấu nhọn nằm trong hai ô nhỏ nên trông hơi rời nhau. Cách gọn hơn cho lần sau: nới quy tắc của phép thử đợt 6 để dấu nhọn được nằm trong dấu mã (ngoài dấu mã vẫn phải cấm, vì trang xem kho mã sẽ coi chữ dạng thẻ là thẻ và không hiện ra). Chưa làm ở lượt này vì tài liệu không đổi nữa.
3. **INFO-132:** hướng dẫn A (mục "Hỏng trước khi đổi cơ sở dữ liệu" và mục "Khi có một lượt phục hồi đang dở") và hướng dẫn C (mục 2.13) đã dặn: nếu dòng sau là `Phần mềm đang tắt từ trước lượt cập nhật này. Bật bằng: sudo systemctl start nq04` thì đừng bật theo dòng đó lúc này, mà chạy lại lệnh phục hồi. Khớp điều đã đo ở 7.6 (bật thì không lên, nhật ký in bốn dòng). Phần mềm chưa sửa.
4. **INFO-137:** hai gạch đầu dòng "Nhật ký của Caddy" (hướng dẫn A, mục "Theo dõi sau khi đưa lên"; hướng dẫn C, mục 2.6) nói đúng hành vi đo được ở 7.4. Còn một chỗ chưa chính xác: INFO-143.
5. **Hướng dẫn C, câu đầu trang "đã đối chiếu với mã đợt 7":** đứng được.
   - Câu trích màn hình: 41 câu khác nhau nằm trong dấu mã và có chữ tiếng Việt; 24 câu có nguyên văn trong mã; 9 câu là dạng mẫu có chỗ trống, các đoạn chữ đều có trong mã; 8 câu là câu ghép từ tiền tố `LỖI: `, tên bước hay đường dẫn, người kiểm dò tay từng câu: khớp. Khối mã duy nhất có chữ tiếng Việt trong hướng dẫn C là sơ đồ ở mục 2.2, không phải câu màn hình. Làm tương tự với hướng dẫn A ở `3716da8`: 104 câu khác nhau trong dấu mã (68 nguyên văn, 21 dạng mẫu, 15 câu dò tay) và 12 dòng có chữ tiếng Việt trong các khối mã (5 nguyên văn, 3 dạng mẫu, 4 dòng dò tay): khớp. Lượt này đếm câu khác nhau, cách đếm khác lượt trước (7.1 ghi 45 và 129), nên hai bộ số không so thẳng với nhau được.
   - Tên biến: 15 tên viết trong dấu mã, cả 15 có trong `src/models/env.ts`.
   - Mức mặc định và con số: 3000 và 600 yêu cầu mỗi 5 phút, 100 lần đăng nhập sai mỗi 15 phút (mức 100 khóa được đúng 20 tài khoản: có test); cổng 3004; kho tệp 40 GB; 20 lượt tải cùng lúc, khoảng cho phép 1 đến 200; giờ sao lưu 1; giữ 30 bản; `HOST` mặc định `127.0.0.1` khi bật chế độ Internet; `TRUST_PROXY` bằng 0 và `COOKIE_SECURE=false` bị từ chối ở chế độ Internet; một yêu cầu tối đa 17 phút; lượt tải im lặng 30 giây thì ngắt; thân yêu cầu 25 MB ở tệp cấu hình mẫu; vùng nhớ tráo 2 GB khi máy dưới 2 GB; 10 lần khởi động trong 300 giây; cảnh báo khi quá 2 ngày không có bản sao lưu; giữ 2 thư mục bản cũ. Tất cả khớp mã.
   - Hai điều thấy thêm khi đối chiếu, không thuộc phần đổi của lượt này: INFO-144 (năm câu của thời bản nháp còn sót) và INFO-145 (câu "không tự bị dọn").
6. **Hướng dẫn C, hai câu về giới hạn:** đúng với mã. Trang Sao lưu hỏi lại theo nhịp 3 giây (`src/pages/quan-tri/sao-luu.tsx`), chỉ khi máy chủ báo đang có một lượt sao lưu chạy; 20 lượt mỗi phút là 100 lượt mỗi 5 phút, dưới mức 600. Sáu đường tổng hợp gắn chung một bộ đếm 120 lượt mỗi 5 phút cho mỗi tài khoản (`src/api/routes/dot-5.ts`), mức 120 không lấy từ `.env`, chỉ tắt khi `API_GIOI_HAN_TAI_KHOAN=0` (`src/api/middleware/rate-limit.ts`); sáu tên đường kể trong câu khớp sáu tuyến trong mã. Hành vi này đã có test ở `tests/dot7-gioi-han.test.ts`.
7. **`ARCHITECTURE.md` mục 22.10 điểm 30:** các con số về kiểm toán khớp báo cáo này (mười phát hiện, một Trung bình và chín Thấp; 88 tệp, 2.760 test; không còn test ghim), trừ một số: "28 dòng chưa xác minh (A 15, B 10)" phải là 30 (A 16, B 11); lỗi đếm là của người kiểm (INFO-146). Lời tả sáu ghi chú INFO đưa vào danh sách "đã biết, chưa sửa" khớp nội dung các ghi chú. Danh sách "chưa kiểm được" không có câu nào trái điều đã đo; so với 7.11 nó thiếu ba ý nhỏ: `shellcheck` chưa chạy, tốc độ đường truyền chậm thật, nhiều người dùng thật cùng lúc. Hai đoạn "Kiểm cuối của Leader" và "Điều người dùng đã đồng ý" là lời của Leader: người kiểm không đo lại và không xác nhận.

**Test ở lượt này.**

- Trọn bộ trên `3716da8` (bản chép tạm, không có thư mục `dist`, chạy cùng lúc với một lượt chạy trọn bộ khác của Leader ở thư mục khác): 88 tệp, 2.760 test, 2.760 đạt, 0 bỏ qua, 792 giây, mã 0. Kiểm kiểu trên `3716da8` cộng các tệp test đã đổi: mã 0. Dựng phần giao diện và phần máy chủ từ `3716da8`: mã 0; trang gốc đã dựng có thẻ `noindex, nofollow`; tệp kiểu đã dựng không có chữ `monospace`. `npm audit` không chạy lại vì `package-lock.json` không đổi.
- `tests/dot5-huong-dan.test.ts` (11 test, số test không đổi): phép thử D7-03 nay đòi dòng tình trạng của README mở bằng "bản dùng thử nội bộ, đợt 7", không tự nhận là bản của đợt thấp hơn, không còn câu "Đợt 7 đang làm"; nếu có nhắc `PASSED` thì phải có "mới đo trên máy thử"; phải có "chưa đặt lên máy chủ thật"; mục "Đợt 7 có gì" đứng trước mục của đợt 6 và đợt 5. Ý cũ giữ nguyên: README không nói thấp hơn bản đang có. Ý thêm: README cũng không nói cao hơn điều đã kiểm.
- `tests/dot7-phuc-hoi-do.test.ts` (13 thành 16 test): ba phép thử mới giữ các chỗ sửa của INFO-138. Hướng dẫn A và C có đủ bốn dòng của `CAU_PHUC_HOI_DO`, nguyên văn, trong dấu mã. Bản hướng dẫn sao lưu, phục hồi, sau khi qua bộ hiển thị thật, có một ô bảng hiện nguyên văn cả bốn dòng, kể cả cụm `<giờ>` viết liền. Hai câu dừng sớm được trích kèm tiền tố `LỖI: ` và không còn chỗ nào trích thiếu. Câu lấy từ hằng của mã, không chép lại trong test.
- `tests/dot7-chu-kieu-ma.test.ts` (11 test): chỉ sửa một dòng chú thích. Ở `3716da8` năm bản hướng dẫn có 42 thẻ kiểu mã, 11 thẻ mang dấu tiếng Việt (ở `3d27b80` là 15: ba câu trích và một đuôi tên tệp có dấu của bản sao lưu, phục hồi nay nằm ngoài dấu mã); ngưỡng của phép thử (ít nhất 8) vẫn đạt.
- **Trên cây giao** (`3716da8` cộng ba tệp test ở trên và báo cáo này): trọn bộ chạy lại một lượt, 88 tệp, 2.763 test, 2.763 đạt, 0 bỏ qua, mã 0; trong đó có hai tệp quét kho (`quet-tinh`, `bi-mat`) đọc chính báo cáo này. Kiểm kiểu: mã 0.
- Thử đột biến cho các phép thử mới, trên bản chép tạm: 12 đột biến, bắt cả 12; hai lượt đối chứng xanh. Năm đột biến ở README (tự nhận là đợt 6; nhắc `PASSED` mà bỏ "mới đo trên máy thử"; bỏ câu chưa đặt lên máy chủ thật; viết lại "Đợt 7 đang làm, chưa kiểm toán"; bỏ mục "Đợt 7 có gì"). Bảy đột biến ở tài liệu và mã (viết lại "(giờ)"; bỏ dòng thứ tư; hai kiểu trích thiếu tiền tố; đổi chữ một dòng ở hướng dẫn C; bỏ bớt chữ một dòng ở hướng dẫn A; đổi câu trong mã mà không đổi tài liệu).

**Mã băm ở `3716da8`** (cách tính như 7.12):

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `README.md` | 122 | `06ad0056f540` |
| `ARCHITECTURE.md` | 2652 | `36d4c1a5c279` |
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | 593 | `333d71972317` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | 213 | `e0a1eaed763a` |
| `docs/huong-dan/sao-luu-phuc-hoi.md` | 212 | `c7cd086ef738` |

Ba tệp test chưa nằm trong `3716da8`: `tests/dot5-huong-dan.test.ts` 272 dòng `1ff47be38fae`; `tests/dot7-phuc-hoi-do.test.ts` 663 dòng `e33d86d3673c`; `tests/dot7-chu-kieu-ma.test.ts` 212 dòng `7943ebe30a72`.

**Xếp mức.** Bốn điều thấy thêm ở lượt này (INFO-143 đến INFO-146) đều là câu chữ của tài liệu và một con số đếm; không điều nào khiến người làm theo hướng dẫn làm sai việc, mất dữ liệu hay lộ thông tin, nên ghi ở mức ghi chú và không tính vào trạng thái. Nếu sau lượt này tài liệu hay `ARCHITECTURE.md` được sửa tiếp thì dòng trạng thái ở đầu tệp không phủ phần sửa đó.

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi vào ba tệp test nêu trên và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Bản dựng, cơ sở dữ liệu thử, trình duyệt và kết quả đo nằm trong thư mục tạm ngoài kho; máy chủ thử chạy ở cổng 3110 và đã tắt; không đụng tiến trình và thư mục của Leader. Mật khẩu của tài khoản thử sinh ngẫu nhiên, chỉ nằm trong tệp nháp, không in ra.

## 7.14 Sau khi giao: soát gói `27233bf` và lượt sửa chữ ở `537bb63`

Theo yêu cầu của Leader. Mọi điều dưới đây người kiểm tự đối chiếu với mã và với đúng điều mình đã đo; lời khai của `ops-docs` và của Leader không được dùng làm bằng chứng. Trang được sửa nhiều nhất là hướng dẫn C, trang sẽ gửi bộ phận công nghệ thông tin, nên tiêu chí của lượt này là: câu nào nói nhiều hơn điều đã đo thì tính là chưa đạt.

**Phạm vi.**

- Gói đợt 7 đã giao là commit `27233bf`: đúng cây `3716da8`, cộng bốn tệp của người kiểm ở lượt 7.13 (mã băm từng tệp khớp bản người kiểm đã giao), cộng phần Leader ghi thêm trong `ARCHITECTURE.md`.
- Commit `537bb63` (ngay sau `27233bf`) chỉ đổi hai tệp, 10 dòng thêm, 10 dòng bớt: `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` và `docs/dua-len-internet/C-van-phong-tinh-uy.md`. Mã, tệp lệnh, cấu hình, test, `README.md`, `docs/huong-dan/` không đổi; ba mã băm gộp ở 7.12 giữ nguyên, nên bản dựng giao diện không đổi.

**Phần Leader ghi thêm trong `ARCHITECTURE.md` ở `27233bf`:** không thấy câu nào sai. Số dấu "chưa xác minh" nay ghi 30 (A 16, B 11, 2, 1) ở điểm 24 và điểm 30 của mục 22.10, khớp số người kiểm đếm lại ở `537bb63`; con số "lúc đầu 41" cũng khớp lịch sử kho (đếm không phân biệt chữ hoa; đếm phân biệt là 37). Ba ý thêm vào danh sách "chưa kiểm được" đúng với 7.11. Gạch đầu dòng tả INFO-143, INFO-144, INFO-145 đúng nội dung các ghi chú. Vì vậy kết luận `PASSED` của đợt 7 phủ được cả `27233bf`.

**Kết quả từng chỗ sửa ở `537bb63`.**

| Chỗ | Câu mới nói gì | Kết quả |
|---|---|---|
| Hướng dẫn A dòng 412, hướng dẫn C dòng 137 (INFO-145) | Thư mục bản hỏng không tự dọn. Thư mục bản cũ chỉ giữ 2 bản gần nhất, bản cũ hơn tự xóa sau mỗi lần cập nhật xong, trừ khi còn `du-lieu` hoặc `.env`; khi đó máy in một câu `CHÚ Ý: ...` | **Đạt.** Khớp mã và khớp phép đo: người kiểm chạy chính hàm dọn của tệp cập nhật trong thư mục tạm (xem bên dưới). Câu trích đúng từng chữ |
| Hướng dẫn A dòng 535, hướng dẫn C dòng 129 (INFO-143) | Đổi tên thành "Tên máy lạ qua Caddy"; tệp mẫu không bật nhật ký truy cập nên bản cài mặc định không có dòng nhật ký nào cho các yêu cầu này; không khuyên bật | **Phần chính đạt**, đã đo (xem bên dưới). Câu cuối chưa đúng: INFO-147 |
| Hướng dẫn C dòng 113 (múi giờ) | Có test tự động chạy với nhiều múi giờ; mã phía máy chủ không gọi hàm nào đọc ngày giờ theo múi giờ của máy; chưa đo trên máy chủ thật | **Đạt.** `tests/dot7-mui-gio.test.ts` chạy 6 múi giờ cho ngày, giờ, tên tệp, hạn nộp và 4 múi giờ cho lịch tự sao lưu, mỗi múi giờ trong một tiến trình riêng; có phép quét mã nguồn. Người kiểm quét thêm ngoài danh sách của test (định dạng theo vùng, hàm ngày giờ trong câu truy vấn, chuỗi ngày không ghi múi giờ): không thấy chỗ nào. Máy thử để giờ UTC, nên mọi lượt chạy của đợt 7 vốn đã chạy với máy chủ ở UTC |
| Hướng dẫn C dòng 151 (bảng 2.8, lộ thông tin khi lỗi) | Đã đo trên máy thử: lỗi 400, 401, 403, 413 chỉ có mã và câu tiếng Việt; máy chủ hỏng khi khởi động in câu, không in vết ngăn xếp | **Đạt.** Đúng điều ghi ở 7.4 điểm 6, không nói thêm |
| Hướng dẫn C dòng 139 (mục 2.7) | Tệp cài và tệp cập nhật đã kiểm trên máy thử. Chưa thử thật: `apt-get install`, `ufw`, `iptables`, `shellcheck`, `journalctl` | **Chưa đạt: D10-01 (a)** |
| Hướng dẫn C dòng 170 (mục 2.10) | Nhiều đơn vị truy cập cùng lúc qua một địa chỉ mạng: đã đo với 192 đơn vị, mỗi đơn vị mười lượt gọi, không lượt nào bị 429 | **Chưa đạt: D10-01 (b)** |
| Hướng dẫn C dòng 171 (mục 2.10) | Danh sách ở mức trần 8.088.447 byte, sau gzip 106.443 byte, sau zstd 55.705 byte | **Chưa đạt: D10-01 (c)** |
| Hướng dẫn C, tiêu đề mục 2.10 | "Những điều chưa kiểm được trên máy thật" | Ghi chú: INFO-148 |

**D10-01 (mức Thấp; `ops-docs`; chỉ ở tài liệu, không đụng mã).** Tệp `docs/dua-len-internet/C-van-phong-tinh-uy.md`. Ba câu viết lại theo INFO-144 nay nói nhiều hơn điều người kiểm đã đo. Trước lượt sửa chúng nói thấp hơn sự thật; nay lệch sang phía ngược lại. Không câu nào khiến người đọc làm hỏng dữ liệu, nhưng bộ phận công nghệ thông tin có thể dựa vào đó mà bỏ qua việc tự kiểm.

- **(a) Dòng 139.** Danh sách "chưa thử thật" đọc như danh sách đủ, nhưng thiếu `systemd`. Trong lúc kiểm, `systemctl`, `journalctl`, `apt-get`, `ufw`, `iptables` đều là lệnh giả (7.3); `systemctl` giả chỉ chạy dịch vụ theo tệp dịch vụ. Việc bật, tắt, tự khởi động lại, giới hạn số lần khởi động và các khóa bảo vệ trong tệp dịch vụ chưa hề chạy dưới `systemd` thật; mới có `systemd-analyze verify` (7.11). Cũng thiếu máy arm64 và đăng nhập SSH thật. `shellcheck` không phải thứ "thử thật": nó chưa được chạy. Câu đề nghị: "**Chưa thử trên máy Ubuntu thật.** Tệp cài và tệp cập nhật đã kiểm trên máy thử, theo kết quả kiểm toán nội bộ của nhóm làm phần mềm (đợt 7): chạy bằng quyền root trong một vùng tách riêng, với lệnh giả thay cho `systemctl`, `journalctl`, `apt-get`, `ufw`, `iptables`. Vì vậy chưa chạy thật: `apt-get install`; `systemd` (bật, tắt, tự khởi động lại, giới hạn số lần khởi động, các khóa bảo vệ trong tệp dịch vụ; mới qua `systemd-analyze verify`); `journalctl`; `ufw`; `iptables`; máy arm64; đăng nhập SSH thật. Chưa chạy `shellcheck` cho ba tệp lệnh."
- **(b) Dòng 170.** Đầu câu viết "truy cập cùng lúc" rồi viết "đã đo", nhưng phép đo không phải là gọi cùng lúc. Đó là một test tự động (`tests/dot7-gioi-han.test.ts`): 192 đơn vị gọi lần lượt, từng lượt một, tất cả trong một khoảng 5 phút; gọi thẳng phần mềm trong tiến trình thử, địa chỉ chung được giả bằng tiêu đề chuyển tiếp, không qua Caddy, không qua mạng. Nó kiểm mức giới hạn theo địa chỉ mạng (1.920 lượt, không lượt nào 429), không đo sức chịu khi nhiều người gọi đúng cùng một lúc. Câu đề nghị: "Nhiều đơn vị đi chung một địa chỉ mạng: đã có test tự động trên máy thử, 192 đơn vị chung một địa chỉ, lần lượt từng đơn vị làm đủ mười lượt gọi khi làm báo cáo quý, tất cả trong một khoảng 5 phút; không lượt nào bị 429. Phép thử này kiểm mức giới hạn theo địa chỉ mạng, gọi thẳng phần mềm, không qua lớp HTTPS. Nhiều người gọi đúng cùng một lúc, và người dùng thật qua Internet: chưa đo."
- **(c) Dòng 171.** Câu chỉ đưa con số tốt nhất. Ở 7.4 điểm 4 có hai phép đo: danh sách với dữ liệu thử dễ nén (8.088.447 byte còn 106.443 byte, tức nén khoảng 76 lần, mức chỉ có khi nội dung lặp lại nhiều) và danh sách với nội dung ngẫu nhiên, khó nén (9.023.556 byte còn khoảng 2,0 MB). Người đọc con số 106.443 byte sẽ tính sai lượng dữ liệu phải truyền khoảng hai mươi lần so với ca khó nén. Câu cũng bỏ mất chữ "mục": thứ được đo là danh sách mục của một đơn vị. Câu đề nghị: "Dung lượng danh sách mục của một đơn vị ở mức trần, sau khi nén: đã đo trên máy thử qua Caddy. Với dữ liệu thử dễ nén: 8.088.447 byte, sau gzip 106.443 byte, sau zstd 55.705 byte. Với nội dung ngẫu nhiên, khó nén: 9.023.556 byte còn khoảng 2,0 MB. Dữ liệu thật nằm giữa hai mức này; chưa đo với dữ liệu thật, chưa đo trên máy chủ thật."

**Phép đo cho INFO-143 (Caddy 2.6.2, gói của Ubuntu 24.04, giải nén vào thư mục tạm, không cài vào máy).** Cấu hình là tệp mẫu của kho, thêm chứng chỉ nội bộ, cổng cao, tắt cổng quản trị và không cài chứng chỉ gốc vào máy; phía sau là một máy chủ đứng thay phần mềm ở cổng 3110.

| | Tệp mẫu (không có `log`) | Đối chứng: thêm `log` vào khối tên miền |
|---|---|---|
| Yêu cầu đúng tên miền | máy gọi nhận 200 từ phía sau; nhật ký của Caddy: 0 dòng cho yêu cầu | máy gọi nhận 200; nhật ký: mỗi yêu cầu một dòng, `status` 200 |
| Ba yêu cầu mang tên máy lạ (tên khác, địa chỉ mạng, tên có dấu chấm cuối), đúng tên máy chủ TLS | máy gọi nhận 200, thân rỗng; nhật ký: 0 dòng cho yêu cầu | máy gọi nhận 200, thân rỗng; nhật ký: mỗi yêu cầu một dòng, cả ba dòng ghi `status` 0 và `size` 0 |

Vậy câu "bản cài mặc định không có dòng nhật ký nào mang mã 200 đó" đúng. Điều đo thêm được: khi có bật nhật ký truy cập, các yêu cầu mang tên máy lạ được ghi với `status` 0, không phải 200.

**Phép đo cho INFO-145.** Người kiểm trích nguyên văn bốn hàm của tệp lệnh (`bao`, `dung`, `xoa_thu_muc`, `don_ban_cu`) và chạy trong thư mục tạm với năm thư mục bản cũ, hai thư mục bản hỏng, một thư mục dựng tạm và một thư mục tên lạ. Kết quả: hai bản cũ mới nhất còn; bản cũ thứ ba (không còn gì bên trong) bị xóa; hai bản cũ nhất, một còn `du-lieu` và một còn `.env`, không bị xóa và máy in đúng hai câu `CHÚ Ý: <thư mục> còn dữ liệu hoặc tệp cấu hình nên không xóa. Báo người hỗ trợ.`; hai thư mục bản hỏng, thư mục dựng tạm và thư mục tên lạ còn nguyên; mã thoát 0. Chạy lần hai: không xóa thêm gì.

**Test ở lượt này.**

- Trọn bộ ở `537bb63`, chạy bằng `npm test` trong bản chép tạm: 88 tệp, 2.763 test, 2.763 đạt, 0 bỏ qua, 898 giây, mã 0. Chạy cùng lúc với các phép đo khác của người kiểm nên lâu hơn lượt trước.
- Tệp mới `tests/dot7-don-ban-cu.test.ts` (6 test) biến phép đo INFO-145 thành test thường: hàm dọn thật của kho, trích từ tệp lệnh chứ không chép lại, chạy trong thư mục tạm (hai test, tự bỏ qua trên Windows vì cần `bash`); tệp cập nhật gọi hàm dọn đúng một lần, sau khi phần mềm đã chạy lại; không lệnh xóa nào trong ba tệp lệnh nhắm tới thư mục bản hỏng; hướng dẫn A và C ghi đúng số bản được giữ, trích đúng câu `CHÚ Ý`, không còn viết thư mục bản cũ "không tự bị dọn". Thử đột biến trên bản chép tạm: 8 đột biến, bắt cả 8 (giữ 3 bản thay cho 2; bỏ chốt "còn dữ liệu"; chỉ còn kiểm `du-lieu`; dọn cả thư mục bản hỏng; dọn trước khi phần mềm chạy lại; mã đổi câu `CHÚ Ý`; hướng dẫn A về câu cũ; hướng dẫn C ghi 3 bản); hai lượt đối chứng xanh; bản chép đã trả về như cũ.
- Trên cây có tệp test mới và báo cáo này, chạy bằng `npm test -- <tệp>`: tệp mới, 12 tệp test có đọc tài liệu (`dot3-du-lieu-mau`, `dot3-tai-lieu`, `dot4-migration`, `dot4-phan-2`, `dot4-phan-3`, `dot5-huong-dan`, `dot6-giao-dien`, `dot6-sao-luu`, `dot7-chu-kieu-ma`, `dot7-phuc-hoi-do`, `du-lieu-mau`, `quet-tinh`) và `bi-mat`: 14 tệp, 243 test, đạt hết. Hai tệp quét kho đọc cả báo cáo này và tệp test mới. Không chạy lại trọn bộ trên cây này: so với `537bb63` chỉ thêm một tệp test đứng riêng và đổi tệp báo cáo, mà không test nào khác đọc hai tệp đó.
- Kiểm kiểu trên `537bb63` cộng tệp test mới: mã 0.
- D10-01 chưa có test ghim: ba câu đó là lời tả việc đã kiểm, không phải câu trích từ mã, nên không có gì trong mã để đối chiếu tự động. Lượt soát lại sẽ đọc bằng mắt và đối chiếu với 7.3, 7.4, 7.11.

**Mã băm** (cách tính như 7.12):

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `537bb63` | 593 | `9494bc1f1bf1` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | `537bb63` | 213 | `9302de80a9e8` |
| `ARCHITECTURE.md` | `27233bf` | 2653 | `2efabe48f197` |
| `tests/dot7-don-ban-cu.test.ts` | chưa nằm trong `537bb63` | 160 | `34e2af023818` |

**Việc cần làm để lượt chữ này đạt.** `ops-docs` sửa ba câu của D10-01 (có câu đề nghị ở trên) và nên sửa luôn INFO-147, INFO-148; sau đó người kiểm soát lại đúng các dòng đó. Không cần đổi mã, không cần chạy lại phép đo nào.

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi tệp `tests/dot7-don-ban-cu.test.ts` và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Gói Caddy (tải một lần từ kho gói của Ubuntu, không gửi thông tin nào của dự án ra ngoài), các bản chép và kết quả đo nằm trong thư mục tạm ngoài kho và đã xóa; Caddy và máy chủ đứng thay chạy ở cổng 3110 và hai cổng cao, đã tắt; các cổng đã kiểm lại bằng cách thử nối vào (INFO-149). Không đụng tiến trình và thư mục của Leader.

## 7.15 Soát lại lượt sửa chữ ở `0f88987`

Theo yêu cầu của Leader: đọc lại đúng các dòng của D10-01, INFO-147, INFO-148 và đối chiếu với điều người kiểm đã đo. Tiêu chí như lượt 7.14: câu nào nói nhiều hơn điều đã đo thì tính là chưa đạt. Lời khai của `ops-docs` và của Leader không được dùng làm bằng chứng.

**Phạm vi.**

- Commit `09c8ea2` lưu hai tệp của người kiểm ở lượt 7.14 đúng từng byte: báo cáo (4.816 dòng, mã băm `149d03e534c7`) và `tests/dot7-don-ban-cu.test.ts` (160 dòng, mã băm `34e2af023818`).
- Commit `0f88987` (ngay sau `09c8ea2`) chỉ đổi hai tệp, 8 dòng thêm, 8 dòng bớt: hướng dẫn A một dòng (535), hướng dẫn C bảy dòng (129, 139, 164, 168 đến 171). Mã, tệp lệnh, cấu hình, test không đổi; ba mã băm gộp ở 7.12 giữ nguyên.
- `ops-docs` đã chép đúng từng chữ các câu người kiểm đề nghị ở 7.14 và INFO-147. Người kiểm so từng câu: không lệch chữ nào.

**Kết quả từng chỗ.**

| Chỗ | Câu mới nói gì | Kết quả |
|---|---|---|
| Hướng dẫn C dòng 139 (D10-01 a) | Tệp cài và tệp cập nhật đã kiểm trên máy thử bằng quyền root trong một vùng tách riêng, với lệnh giả thay cho năm lệnh hệ thống; kể rõ những thứ chưa chạy thật, có `systemd`, máy arm64, đăng nhập SSH thật; `shellcheck` chưa chạy | **Đạt.** Khớp 7.3 và 7.11. Danh sách không kể ca "máy đặt bảng mã và ngôn ngữ khác mặc định" (có ở 7.11); tiêu đề "Chưa thử trên máy Ubuntu thật" đã phủ ca này nên không tính là nói quá |
| Hướng dẫn C dòng 170 (D10-01 b) | 192 đơn vị chung một địa chỉ, gọi lần lượt, trong một khoảng 5 phút, không lượt nào 429; phép thử gọi thẳng phần mềm, không qua lớp HTTPS; nhiều người gọi đúng cùng lúc và người dùng thật qua Internet chưa đo | **Đạt.** Đúng với `tests/dot7-gioi-han.test.ts` (1.920 lượt gọi tuần tự) |
| Hướng dẫn C dòng 171 (D10-01 c), phần con số | Danh sách mục của một đơn vị ở mức trần, qua Caddy: dữ liệu thử dễ nén 8.088.447 byte, sau gzip 106.443, sau zstd 55.705; nội dung ngẫu nhiên 9.023.556 byte còn khoảng 2,0 MB | **Đạt.** Khớp số đo gốc của 7.4 điểm 4 (ca ngẫu nhiên: gzip 2.001.978 byte, zstd 2.049.110 byte). Mức trần của phép đo: 5.000 mục, mỗi mục 30 địa bàn, tên 299 ký tự. Danh sách chỉ trả một trường chữ tự do là tên mục |
| Hướng dẫn C dòng 171, câu cuối | "Dữ liệu thật nằm giữa hai mức này" | **Chưa đạt: D10-02 (b)** |
| Hướng dẫn C dòng 164, 168, 169 (INFO-148) | Tiêu đề trở lại "Những điều chưa kiểm được"; tốc độ đường truyền ở xã và tấn công dội yêu cầu cỡ lớn: "chưa kiểm ở đâu cả, cả trên máy thử lẫn máy thật" | **Đạt.** Khớp 7.11. Ngoài báo cáo này, không tệp nào trong kho nhắc tiêu đề cũ |
| Hướng dẫn A dòng 535, hướng dẫn C dòng 129 (INFO-147), câu về bản cài mặc định | Tệp mẫu không bật nhật ký truy cập "nên bản cài mặc định không ghi dòng nhật ký nào cho các yêu cầu này" | **Đạt.** Đo lại ở lượt này với chín lượt gọi theo bảy cách: 0 dòng (bảng dưới) |
| Cùng gạch đầu dòng, câu về nhật ký truy cập | Khi người quản máy tự bật nhật ký truy cập, các yêu cầu này được ghi với `status` bằng 0 và `size` bằng 0 | Đúng với loại yêu cầu đã đo ở 7.14 (header `Host` lạ). Hai loại còn lại ghi khác: xem D10-02 (a) |
| Cùng gạch đầu dòng, câu về người tự thử | "Người tự thử bằng trình duyệt hoặc lệnh gọi sẽ thấy mã 200 và trang rỗng" | **Chưa đạt: D10-02 (a)** |
| Dấu "chưa xác minh" trong bộ hướng dẫn | Lượt sửa này không đụng tới | Đếm lại: 30 (A 16, B 11, trang chọn cách 2, trang trước khi chạy chính thức 1), không đổi |

D10-01 đóng ở lượt này.

**D10-02 (mức Thấp; chỉ ở tài liệu, không đụng mã; `ops-docs` chép câu mới; lỗi thuộc người kiểm).** Hai câu dưới đây do người kiểm đề nghị ở lượt 7.14 và `ops-docs` chép đúng từng chữ. Cả hai có vế mà người kiểm chưa đo lúc đề nghị (INFO-150). Không câu nào ảnh hưởng bảo mật hay dữ liệu: ở mọi cách gọi đã đo, tên máy lạ đều không tới phần mềm. Nhưng trang này gửi bộ phận công nghệ thông tin; người ở đó thử bằng trình duyệt sẽ thấy lỗi kết nối chứ không thấy trang rỗng như tài liệu viết, và có thể cho là bản cài hỏng.

- **(a) Hướng dẫn A dòng 535, hướng dẫn C dòng 129.** Câu "Người tự thử bằng trình duyệt hoặc lệnh gọi sẽ thấy mã 200 và trang rỗng" sai ở vế trình duyệt. Trang rỗng mã 200 chỉ xuất hiện khi kết nối `https` mang đúng tên miền ở lớp TLS còn header `Host` mang tên lạ; chỉ lệnh gọi làm được như vậy, và phép đo ở 7.14 chỉ gọi theo cách đó. Ở đợt 7 người kiểm đã ghi cả hai ca (7.4 điểm 1: `Host` lạ thì nhận trang rỗng của Caddy, tên máy chủ TLS lạ thì bắt tay hỏng) nhưng khi viết INFO-137 và câu đề nghị ở 7.14 đã không nối điều đó với cách trình duyệt gọi. Trình duyệt luôn dùng cùng một tên cho cả hai, nên: gọi `https` bằng tên lạ hoặc bằng địa chỉ IP thì bắt tay TLS hỏng, không có trang nào; gọi `http` thì nhận mã 308 chuyển sang `https` của chính tên đó. Câu đầu của gạch đầu dòng ("yêu cầu mang tên máy lạ nhận trang rỗng mã 200 của chính Caddy", có từ `3716da8`, gốc là INFO-137) vì vậy cũng nói rộng hơn điều đã đo. Câu về nhật ký truy cập đúng với loại yêu cầu có header `Host` lạ; yêu cầu `http` được ghi với `status` 308, ca hỏng ở bước bắt tay TLS không có dòng nào. Câu đề nghị, thay cả gạch đầu dòng ở hai tệp:

  "- **Tên máy lạ qua Caddy:** yêu cầu mang tên máy lạ (không phải tên miền của hệ thống) không tới phần mềm. Đo trên máy thử với Caddy 2.6.2 và chứng chỉ nội bộ; với chứng chỉ thật thì chưa đo. Trình duyệt (đo với Chrome) gọi bằng tên lạ hoặc bằng địa chỉ IP: kết nối `https` hỏng ngay ở bước bắt tay TLS, không có trang nào, trình duyệt báo lỗi kết nối bảo mật; kết nối `http` nhận mã 308 chuyển sang `https` của chính tên đó rồi hỏng như trên. Riêng lệnh gọi nối đúng tên miền nhưng tự đặt header `Host` lạ thì nhận mã 200 và trang rỗng của chính Caddy. Tệp cấu hình mẫu không bật nhật ký truy cập của Caddy (để không ghi cookie ra tệp), nên bản cài mặc định không ghi dòng nhật ký nào cho các yêu cầu này. Nếu người quản máy tự bật nhật ký truy cập (chỉ thị `log` đặt trong khối tên miền): ca hỏng ở bước bắt tay TLS không có dòng nào, ca `http` được ghi với `status` 308, ca header `Host` lạ được ghi với `status` bằng 0 và `size` bằng 0."

- **(b) Hướng dẫn C dòng 171, câu cuối.** "Dữ liệu thật nằm giữa hai mức này" là dự đoán, viết như điều đã biết. Người kiểm chưa đo với dữ liệu thật, và hai phép đo ở 7.4 không tự chứng minh điều đó. Dự đoán có cơ sở (phép đo phụ bên dưới: văn xuôi tiếng Việt nén tốt hơn chữ ngẫu nhiên hơn hai lần) nhưng vẫn là dự đoán. Câu đề nghị, thay đúng câu cuối đó: "Chưa đo với dữ liệu thật, chưa đo trên máy chủ thật. Dự đoán, chưa đo: tên mục viết bằng tiếng Việt thường sẽ nén tốt hơn nội dung ngẫu nhiên, nên dung lượng thật nhiều khả năng nằm giữa hai mức này." Gọn hơn cũng được: bỏ hẳn vế dự đoán, chỉ giữ "Chưa đo với dữ liệu thật, chưa đo trên máy chủ thật."

**Phép đo cho D10-02 (a) (Caddy 2.6.2, gói của Ubuntu 24.04, giải nén vào thư mục tạm, không cài vào máy).** Cấu hình là thân tệp mẫu của kho, thêm chứng chỉ nội bộ, hai cổng cao, tắt cổng quản trị, không cài chứng chỉ gốc vào máy. Phía sau là một máy chủ đứng thay phần mềm ở cổng 3110, ghi lại mọi lượt nó nhận. Mỗi cách gọi bằng lệnh `curl`, đếm số dòng nhật ký của Caddy trước và sau từng lượt.

| Cách gọi | Máy gọi nhận | Tới phần mềm | Nhật ký của Caddy, tệp mẫu | Nhật ký khi thêm `log` vào khối tên miền |
|---|---|---|---|---|
| `https`, đúng tên miền | 200, 45 byte từ phía sau | có | 0 dòng | 1 dòng, `status` 200 |
| `https`, đúng tên miền ở lớp TLS, header `Host` lạ | 200, thân rỗng | không | 0 dòng | 1 dòng, `status` 0, `size` 0 |
| `https`, gọi bằng tên lạ (hai lượt: bỏ qua và có kiểm chứng chỉ) | không có phản hồi: bắt tay TLS hỏng | không | 0 dòng | 0 dòng |
| `https`, gọi bằng địa chỉ IP (hai lượt như trên) | không có phản hồi: bắt tay TLS hỏng | không | 0 dòng | 0 dòng |
| `http`, đúng tên miền | 308 sang `https` | không | 0 dòng | 1 dòng, `status` 308 |
| `http`, tên lạ | 308 sang `https` của chính tên lạ | không | 0 dòng | 1 dòng, `status` 308 |
| `http`, địa chỉ IP | 308 sang `https` của chính địa chỉ đó | không | 0 dòng | 1 dòng, `status` 308 |

Máy chủ đứng thay chỉ nhận các lượt gọi đúng tên miền. Sau đó người kiểm mở các địa chỉ trên bằng trình duyệt thật (Chrome 159 bản dành cho thử nghiệm, chạy không giao diện, không dùng máy chủ trung gian): đúng tên miền thì hiện trang của phía sau; `https` bằng tên lạ và bằng địa chỉ IP đều không có trang nào, trình duyệt ghi `ERR_SSL_PROTOCOL_ERROR`, cả khi đã bảo trình duyệt bỏ qua lỗi chứng chỉ; `http` bằng tên lạ thì trình duyệt theo mã 308 rồi dừng ở cùng lỗi đó (cổng 443 của tên đó được trỏ về cổng thử bằng một cờ của trình duyệt).

Giới hạn của phép đo: chứng chỉ nội bộ, chưa có chứng chỉ thật; cổng cao thay cho 80 và 443; một bản Caddy; một trình duyệt. Riêng ca `http` bằng địa chỉ IP trên trình duyệt: mã 308 trỏ sang cổng 443 của máy thử, nơi không có gì nghe, nên trình duyệt báo không nối được; trên bản cài thật cổng 443 là Caddy, khi đó rơi vào dòng "`https`, gọi bằng địa chỉ IP" của bảng.

**Phép đo phụ cho D10-02 (b).** Chỉ phần tên mục, nén bằng thư viện của Node (không qua Caddy, không dựng cả danh sách): 3.120 tên, mỗi tên 299 ký tự, cắt liền nhau từ văn xuôi tiếng Việt của chính các tệp tài liệu trong kho (đã bỏ khối mã và bảng), 3.120 tên đều khác nhau.

| Nội dung tên | Số ký tự | gzip | zstd |
|---|---|---|---|
| Chữ cái chọn ngẫu nhiên (đúng cách sinh của ca khó nén ở 7.4) | 932.880 | 803.573 byte, khoảng 6,9 bit mỗi ký tự | 845.916 byte |
| Văn xuôi tiếng Việt | 932.880 | 353.030 byte, khoảng 3,0 bit mỗi ký tự | 345.991 byte |

Phép đo này cho thấy chữ viết thường nén tốt hơn ca ngẫu nhiên; nó không thay được phép đo với tên mục thật, mà người kiểm không có.

**Test ở lượt này.**

- Trên `0f88987`, bằng `npm test -- <tệp>` trong bản chép tạm: `dot7-don-ban-cu`, 11 tệp test khác có đọc tài liệu (`dot3-du-lieu-mau`, `dot3-tai-lieu`, `dot4-migration`, `dot4-phan-2`, `dot4-phan-3`, `dot5-huong-dan`, `dot6-giao-dien`, `dot6-sao-luu`, `dot7-chu-kieu-ma`, `dot7-phuc-hoi-do`, `du-lieu-mau`) và hai tệp quét kho (`quet-tinh`, `bi-mat`): 14 tệp, 243 test, đạt hết, mã 0.
- Trọn bộ trên `0f88987`, bằng `npm test` trong bản chép tạm: 89 tệp, 2.769 test, 2.769 đạt, 0 hỏng, 0 bỏ qua, 814 giây, mã 0. Đây là lượt chạy trọn đầu tiên có cả tệp test thêm ở 7.14.
- Kiểm kiểu trên `0f88987`: mã 0.
- Hai câu đề nghị của D10-02 đã được đặt thử vào một bản chép tạm thứ hai của `0f88987` rồi chạy lại 14 tệp trên: 243 test, đạt hết. Vậy chép hai câu đó vào không làm test nào đỏ.
- Sau khi ghi báo cáo này: hai tệp quét kho (`quet-tinh`, `bi-mat`) chạy lại trên cây có báo cáo này, bằng `npm test -- <tệp>`: 2 tệp, 56 test, đạt hết.
- D10-02 không có test ghim, cùng lý do như D10-01 (7.14): đó là lời tả điều đã đo, không phải câu trích từ mã.

**Mã băm** (cách tính như 7.12):

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `0f88987` | 593 | `0be814ec6ccf` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | `0f88987` | 213 | `72fc7d0ac6f9` |
| `tests/dot7-don-ban-cu.test.ts` | `09c8ea2`, `0f88987` | 160 | `34e2af023818` |

**Việc cần làm để lượt chữ này đạt.** `ops-docs` thay gạch đầu dòng "Tên máy lạ qua Caddy" ở hướng dẫn A và hướng dẫn C bằng câu đề nghị (a), và thay câu cuối của dòng 171 ở hướng dẫn C bằng câu đề nghị (b). Sau đó người kiểm đọc lại đúng ba chỗ đó và chạy lại 14 tệp test. Không cần đổi mã, không cần đo thêm.

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi tệp báo cáo này; không sửa tài liệu, mã, cấu hình, test; không chạy lệnh git nào có ghi. Gói Caddy tải một lần từ kho gói của Ubuntu (không gửi thông tin nào của dự án ra ngoài); trình duyệt chạy với cờ không dùng máy chủ trung gian và tắt các kết nối nền. Các bản chép, gói đã giải nén và kết quả đo nằm trong thư mục tạm ngoài kho và đã xóa. Caddy và máy chủ đứng thay chạy ở cổng 3110 và hai cổng cao, đã tắt bằng đúng mã tiến trình; ba cổng đã kiểm lại bằng cách thử nối vào. Không đụng tiến trình và thư mục của Leader.

## 7.16 Soát lại D10-02 ở `6eb7351`

Theo yêu cầu của Leader, lượt ngắn: đọc ba chỗ đã sửa và chạy lại 14 tệp test. Tiêu chí như 7.14 và 7.15: câu nào nói nhiều hơn điều đã đo thì tính là chưa đạt; mỗi vế được đối chiếu với một phép đo.

**Phạm vi.**

- Commit `24b8722` lưu báo cáo của lượt 7.15 đúng từng byte (4.898 dòng, mã băm `7f68c6275671`).
- Commit `6eb7351` (ngay sau `24b8722`) chỉ đổi hai tệp, 3 dòng thêm, 3 dòng bớt: hướng dẫn A dòng 535; hướng dẫn C dòng 129 và dòng 171. Mã, tệp lệnh, cấu hình, test không đổi; ba mã băm gộp ở 7.12 giữ nguyên.

**Kết quả từng chỗ.**

| Chỗ | Câu mới | Kết quả |
|---|---|---|
| Hướng dẫn C dòng 129 (mục 2.6) | Cả gạch đầu dòng "Tên máy lạ qua Caddy" là câu đề nghị (a) của 7.15 | **Đạt.** So bằng chương trình: giống câu đề nghị từng ký tự. Từng vế khớp bảng đo ở 7.15 |
| Hướng dẫn A dòng 535 | Bản ngắn, do Leader quyết vì bản A viết cho người tự đặt máy. Ba câu: tên máy lạ không tới phần mềm; đo với Caddy 2.6.2 và chứng chỉ nội bộ, với chứng chỉ thật thì chưa đo; tệp mẫu không bật nhật ký truy cập nên bản cài mặc định không ghi dòng nhật ký nào cho các yêu cầu này. Kèm lời trỏ: "Chi tiết từng cách gọi: xem `C-van-phong-tinh-uy.md`, mục 2.6." | **Đạt.** Cả ba câu nằm nguyên văn trong câu đề nghị (a). Đứng riêng, không câu nào nói quá: câu một đúng với cả bảy cách gọi đã đo (máy chủ đứng thay chỉ nhận lượt đúng tên miền); câu hai nêu đúng điều kiện đo; câu ba đúng với cả chín lượt gọi (0 dòng). Bản ngắn không nói máy gọi nhận gì, nên không còn vế nào về trình duyệt. Lời trỏ đúng: mục 2.6 của hướng dẫn C là "Nhật ký" (dòng 124 đến 131) và chứa gạch đầu dòng này ở dòng 129; hai tệp nằm cùng thư mục |
| Hướng dẫn C dòng 171, câu cuối | "Chưa đo với dữ liệu thật, chưa đo trên máy chủ thật." | **Đạt.** Vế dự đoán đã bỏ; phần còn lại của dòng là số đo của 7.4 điểm 4 |
| Các cụm cũ | "sẽ thấy mã 200 và trang rỗng", "trang rỗng mã 200", "Dữ liệu thật nằm giữa hai mức này" | Ngoài báo cáo này, không còn ở tệp nào trong kho |
| Dấu "chưa xác minh" trong bộ hướng dẫn | Lượt sửa này không đụng tới | Đếm lại: 30 (A 16, B 11, trang chọn cách 2, trang trước khi chạy chính thức 1), không đổi |

D10-02 đóng ở lượt này. Không còn phát hiện nào đang mở.

Đọc thêm, không tính vào kết quả: trang kiểm trước khi chạy chính thức có dòng "Tên máy lạ trong địa chỉ bị từ chối." (không đổi ở lượt này, có từ gói đã giao). Dòng này không mâu thuẫn với phép đo ở 7.15; nó không nói cách thử, cách thử và kết quả từng cách nay nằm ở mục 2.6 của hướng dẫn C.

**Test ở lượt này.**

- Trên `6eb7351`, bằng `npm test -- <tệp>` trong bản chép tạm: cùng 14 tệp như 7.15 (`dot7-don-ban-cu`, 11 tệp test khác có đọc tài liệu, `quet-tinh`, `bi-mat`): 14 tệp, 243 test, đạt hết, mã 0.
- Kiểm kiểu trên `6eb7351`: mã 0.
- Sau khi ghi báo cáo này: hai tệp quét kho (`quet-tinh`, `bi-mat`) chạy lại trên cây có báo cáo này, bằng `npm test -- <tệp>`: 2 tệp, 56 test, đạt hết.
- Không chạy lại trọn bộ: so với `0f88987` (trọn bộ 89 tệp, 2.769 test, đạt hết, 7.15) chỉ đổi hai tệp hướng dẫn và tệp báo cáo, và mọi tệp test có đọc các tệp đó đều nằm trong 14 tệp trên.
- Không đo lại Caddy: tệp cấu hình mẫu và mã không đổi; ba chỗ sửa chỉ dùng lại các vế đã đo ở 7.15.

**Mã băm** (cách tính như 7.12):

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `6eb7351` | 593 | `3e97fe2cfafd` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | `6eb7351` | 213 | `bd6a62e8aae3` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi tệp báo cáo này; không sửa tài liệu, mã, cấu hình, test; không chạy lệnh git nào có ghi. Lượt này không bật máy chủ hay Caddy nào; bộ test tự bật và tự tắt các tiến trình của nó. Một lệnh xem chữ của người kiểm (hai tiến trình đảo dòng) bị treo khi in một dòng của báo cáo ra màn hình; người kiểm đã tắt bằng đúng mã tiến trình, việc này không ảnh hưởng tệp nào hay kết quả nào. Bản chép tạm nằm ngoài kho và đã xóa. Không đụng tiến trình và thư mục của Leader.

## 7.17 Lượt viết lại hướng dẫn cách B ở `3d859a5`: đi khô từ đầu đến cuối

Theo yêu cầu của Leader. Bản B ở `0fa3fe9` làm đúng từng bước thì không chạy được với dữ liệu mẫu (`ARCHITECTURE.md` mục 22.10 điểm 31). Các lượt trước người kiểm soát từng câu trích và từng lệnh của bản B, không đi hết luồng, nên đã không thấy ba chỗ hở đó (INFO-160). Lượt này việc chính là đi khô từ Phần 1 đến Phần 9 theo đúng tình huống ghi ở đầu trang (bản thử, thư mục `C:\nq04-thu`, cổng 3005, dữ liệu mẫu), rồi mới soát chữ. Tiêu chí như 7.14 đến 7.16: câu nào nói nhiều hơn điều đã đo hoặc điều mã cho thấy thì tính là chưa đạt.

**Kết luận của lượt.** Chưa đạt (`FAILED`): còn mở năm phát hiện mức Thấp. Bốn cái ở tài liệu, D11-01 đến D11-04. Một cái ở mã, D11-05: không do lượt sửa này gây ra (mã không đổi), có từ đợt 4, lộ ra khi người kiểm chạy trọn bộ test ngày 01/01/2027; có một test giữ đỏ cho nó. Ba chỗ hở của bản B cũ đã hết. Phần của phần mềm mà bản B dựa vào chạy đúng như bản B viết ở mọi phép đo (a) đến (f), trừ chỗ thiếu của D11-02. Không có phát hiện mức Trung bình trở lên.

**Phạm vi.**

- Commit `3d859a5` (ngay sau `0fa3fe9`) chỉ đổi năm tệp `.md`: hướng dẫn cách B (146 dòng thêm, 117 dòng bớt), tệp chọn cách (một ô bảng), hướng dẫn cách A (thêm một dòng bảng), bảng nguồn (3 dòng thêm, 1 dòng bớt), `ARCHITECTURE.md` (thêm điểm 31 của mục 22.10). Commit `0fa3fe9` so với `6eb7351` chỉ khác tệp báo cáo này (bản của lượt 7.16).
- Từ `3d27b80` (cây mã đã kiểm trọn) tới `3d859a5`: 0 tệp đổi trong `src`, `app`, `scripts`, `prisma`, các tệp `.bat`, các tệp `.sh`, `package.json`, `package-lock.json`, `.env.example`.
- Tệp của người kiểm ở lượt này: `tests/dot7-huong-dan-cach-b.test.ts` (mới), `tests/dot3-dong-ho.test.ts` và `tests/dot4-sau-sua.test.ts` (sửa, xem INFO-162), và báo cáo này.

**Cách làm.**

1. Đọc: từng bước của bản B được đối chiếu với năm tệp lệnh (`cai-dat.bat`, `nap-du-lieu-mau.bat`, `chay.bat`, `tu-khoi-dong.bat`, `go-tu-khoi-dong.bat`), với `src/models/env.ts`, `src/api/server.ts`, `src/api/app.ts`, `src/auth/middleware.ts`, `src/api/middleware/rate-limit.ts`, và với các phần của hướng dẫn cài đặt mà bản B trỏ tới.
2. Đo: một bản chép của `3d859a5` trong thư mục tạm ngoài kho; giao diện và máy chủ dựng ngay trong bản chép; cơ sở dữ liệu, kho tệp và thư mục sao lưu đều ở thư mục tạm; cổng 3110. Người kiểm chạy đúng các lệnh `npm` mà tệp `.bat` gọi (cập nhật cơ sở dữ liệu, tạo quản trị, nạp dữ liệu mẫu, khởi động), không chạy được chính tệp `.bat`. Tệp `.env` viết tay đúng hai dòng mà `nap-du-lieu-mau.bat` ghi, chỉ khác số cổng (3110 thay cho 3005), rồi thêm từng dòng như bản B bảo. Khác bản B ba điều, đều do ràng buộc của máy thử: số cổng; cơ sở dữ liệu, kho tệp và thư mục sao lưu trỏ vào thư mục tạm bằng biến môi trường; lượt tự sao lưu hằng đêm được tắt. Trang được xem bằng Chrome không giao diện. Các lệnh gọi "kiểu lớp chuyển tiếp" là lệnh gọi HTTP tự đặt tiêu đề, nối từ `127.0.0.1`.
3. Đọc mã bên ngoài: người kiểm tự tải tệp `ipn/ipnlocal/serve.go` của kho mã công khai `tailscale/tailscale`, nhánh chính, ngày 01/01/2027 (75.448 byte, mã băm `f3a1f7f3c970`), và tệp `reverseproxy.go` của thư viện chuẩn Go, nhánh chính (31.937 byte, mã băm `d65b3193c726`). Hai tệp để trong thư mục trống riêng, chỉ đọc, không chạy. Không dùng bản tải và lời tóm tắt của Leader hay của `ops-docs`. Số dòng ghi dưới đây là số dòng của hai bản tải này.
4. Test: thêm một tệp test canh luồng của bản B (cuối mục).

Trong các bảng dưới, cột "Cách biết" ghi một trong ba chữ: **đo** (chạy thật trên bản chép, trong máy thử Linux), **đọc** (chỉ đọc mã hoặc tệp lệnh), **chưa kiểm**.

**Ba chỗ hở của bản cũ.**

| Chỗ hở ở `0fa3fe9` | Bản B ở `3d859a5` | Kết quả | Cách biết |
|---|---|---|---|
| Không có bước nạp dữ liệu mẫu, trong khi trang chỉ dùng dữ liệu mẫu | Phần 2, sáu bước | Hết. Lệnh nạp dữ liệu mẫu trên bản chép: mã 0, 23 đơn vị mẫu, 25 tài khoản mẫu, bảng 8 tài khoản thử; đăng nhập tài khoản thử được | đo (lệnh `npm` mà tệp lệnh gọi); tệp `.bat` thì đọc |
| Ghi cổng 3004 ở sáu chỗ, kể cả lệnh mở đường hầm; `nap-du-lieu-mau.bat` đặt bản có dữ liệu mẫu ở cổng 3005 | Mọi lệnh `funnel --bg` và mọi địa chỉ `localhost` dùng 3005; số 3004 chỉ còn ở câu "Không đưa bản chính" | Hết. Test mới lấy số cổng từ chính tệp lệnh rồi so với bản B | đọc, có test canh |
| Bảo mở tệp `.env` khi các bước trước không tạo tệp đó | Phần 2 bước 5 và 6; Phần 5 bước 2; dòng đầu bảng "Khi gặp trục trặc" | Hết. Sau hai lệnh cài trên bản chép không có tệp `.env` nào; `nap-du-lieu-mau.bat` tạo `.env` hai dòng khi thư mục chưa có | đo (không có `.env` sau khi cài); đọc (tệp lệnh tạo `.env`) |

**Đi khô từng phần.**

| Phần của bản B | Kết quả | Cách biết |
|---|---|---|
| Phần 1. Cài bản thử | Ba chỗ trỏ sang hướng dẫn cài đặt (Phần 1, Phần 2, Phần 6 bước 1 và 2) có thật và đúng nội dung; hai trang không nói trái nhau. Câu `CAI DAT XONG. Chay tep chay.bat de mo he thong.` có nguyên văn trong `cai-dat.bat`. Cập nhật cơ sở dữ liệu và tạo quản trị trên bản chép: mã 0. Xem INFO-152 | đo (hai lệnh `npm`); đọc (tệp lệnh, đường trỏ); chưa kiểm: `npm ci`, Node.js và tệp `.bat` trên Windows |
| Phần 2. Nạp dữ liệu mẫu | Đứng đúng chỗ (sau cài, trước chạy). Ba câu màn hình trích có nguyên văn trong `nap-du-lieu-mau.bat`; hai dòng `PORT=3005`, `NGAY_GIA_LAP=2027-07-15` khớp tệp lệnh; hai bước được trỏ của hướng dẫn cài đặt (Phần 6 bước 3 và 4) đúng nội dung. Xem INFO-153 | đo (lệnh nạp); đọc (tệp lệnh) |
| Phần 3. Kiểm trên chính máy | Đạt, phép đo (a) dưới đây | đo |
| Phần 4. Tài khoản Tailscale, HTTPS, Funnel, ghi địa chỉ | Bốn mục con có thật, các chỗ trỏ nội bộ đúng. Nội dung là chữ cũ xếp lại, thêm hai dấu "chưa xác minh" (cách đổi tên máy, chỗ hiện tên mạng). Câu mới "trang chính thức gọi là tailnet DNS name": người kiểm tải lại trang chính thức về chứng chỉ HTTPS ngày 01/01/2027, trang có đúng cụm này. Xem INFO-156 | đọc; chưa kiểm: mọi thao tác trên trang của nhà cung cấp |
| Phần 5. Bật chế độ Internet | Đạt, phép đo (b), (d), (f). Năm dòng là đủ và đúng; bốn câu báo thiếu cấu hình trích đúng phần đầu; khung trên và dưới trích nguyên văn. Xem INFO-154, INFO-155 | đo; chưa kiểm: Notepad trên Windows |
| Phần 6. Mở đường hầm | Có câu chặn ở đầu phần; lệnh dùng cổng 3005; bước 4 cho đường sửa khi tên ghi ở Phần 4.4 sai. Câu đọc mã ở cuối phần: đúng theo tệp đã đọc (bảng dưới) | đọc; chưa kiểm: Tailscale thật |
| Phần 7. Kiểm trước khi dùng | Bước 2 và 3 khớp phần mềm (dải chữ "Số liệu minh họa."; sai 5 lần thì khóa 15 phút; quản trị có chức năng mở khóa). Bước 4: phép đo (c), (e), còn thiếu một giới hạn, **D11-02**. Bước 5: sai thứ tự, **D11-01** | đo (phần của phần mềm); chưa kiểm: bước 1, điện thoại và đường hầm thật |
| Phần 8. Tự mở lại | Mọi câu trích của `tu-khoi-dong.bat`, `go-tu-khoi-dong.bat`, `chay.bat` có nguyên văn; tên việc `NQ04 tu khoi dong` khớp; việc chạy khi người dùng đăng nhập Windows, đúng như bản B nhấn mạnh. Xem INFO-157 | đọc; chưa kiểm: Windows thật |
| Phần 9. Tắt đường hầm | Chữ cũ chuyển chỗ, chỉ tiêu đề là mới; đã soát với trang chính thức ở 7.8, lượt này không tải lại trang lệnh | đọc |
| "Theo dõi sau khi đưa lên", "Điều cần biết", "Khi gặp trục trặc" | Các chỗ trỏ trong bảng trục trặc đúng phần. Hai chỗ nói quá điều mã cho thấy: **D11-03**. Gạch đầu dòng về giới hạn: **D11-02** | đọc, đo |

**Giả lập phần của phần mềm (a) đến (f).** Tên máy dùng trong phép đo là tên ví dụ `may-thu-01.ten-mang-vi-du.ts.net`.

| Phép đo | Kết quả | Cách biết |
|---|---|---|
| (a) `.env` chỉ có `PORT` và `NGAY_GIA_LAP`, chưa bật chế độ Internet | Cửa sổ in `Trên máy này:  http://localhost:3110`. Trang Đăng nhập hiện. Đăng nhập tài khoản thử được; lần đầu phải đổi mật khẩu (các lệnh gọi khác nhận mã 403 cho tới khi đổi), đổi xong thì vào được. Dải chữ "Số liệu minh họa. Ngày giả lập: 15/07/2027. Đây là dữ liệu mẫu của bản dùng thử, không phải số liệu thật." hiện ở trang Đăng nhập và ở đầu trang sau khi đăng nhập. Bản B trích hai câu đầu của dải chữ: khớp | đo, xem bằng Chrome |
| (b) Thêm đúng năm dòng của Phần 5 | Máy chủ chạy, in đúng `Chế độ Internet: bật. Tên miền cho phép: may-thu-01.ten-mang-vi-du.ts.net.` | đo |
| (c) Gọi kiểu lớp chuyển tiếp: nối từ `127.0.0.1`, tiêu đề Host là tên ví dụ, có `X-Forwarded-Host`, `X-Forwarded-Proto: https`, `X-Forwarded-For` là một địa chỉ ví dụ | Trang mở được (mã 200, có `Strict-Transport-Security`). Đăng nhập với Origin `https://<tên đó>`: mã 200; cookie có `HttpOnly; Secure; SameSite=Strict`; gọi tiếp bằng cookie đó được. Origin dạng `http://`, Origin của tên khác, Origin kèm số cổng: đều bị từ chối (mã 403). Nhật ký ghi đúng hai địa chỉ ví dụ đã gửi trong `X-Forwarded-For` cho hai lần đăng nhập (`203.0.113.57`, `198.51.100.23`) | đo |
| (d) Sau khi bật, gọi với Host `localhost:3110`, `127.0.0.1:3110`, `localhost`, hoặc một tên con của tên ví dụ | Mã 400, câu `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.`, đúng câu bản B trích. Tên ví dụ viết hoa, hoặc kèm cổng 443: được nhận | đo bằng lệnh gọi; chưa xem trên trình duyệt (INFO-159) |
| (e) Khi mọi yêu cầu bị tính là một địa chỉ (không có `X-Forwarded-For`): trước và sau khi thêm hai dòng của Phần 7 bước 4 | Trước: lần đăng nhập sai thứ 101 nhận mã 429 `Thao tác quá nhanh. Chờ khoảng 15 phút rồi thử lại.`, sau đó người gõ đúng mật khẩu từ cùng địa chỉ cũng nhận 429, địa chỉ khác vẫn vào được; khoảng lượt gọi thứ 3.001 tới `/api` nhận 429 với câu chờ 5 phút. Sau khi thêm hai dòng: máy chủ chạy; 130 lần đăng nhập sai không gặp 429; 3.300 lượt gọi `/api` không gặp 429; khóa theo tài khoản vẫn còn (sai 5 lần thì lần gõ đúng sau đó nhận `Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng 15 phút.`, kể cả từ địa chỉ khác). Đúng như đoạn "Đánh đổi" viết. **Nhưng** lần gọi đăng nhập thứ 301 từ địa chỉ chung đó, với mật khẩu đúng, nhận mã 429 `Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.` (tiêu đề `Retry-After` báo 896 giây), trong khi địa chỉ khác vẫn vào được: D11-02 | đo |
| (f) Thiếu từng dòng trong năm dòng | Thiếu `CHAY_TREN_INTERNET`: máy chủ **vẫn chạy** ở chế độ thường, không in dòng "Chế độ Internet", không báo lỗi (INFO-155). Thiếu `ALLOWED_HOSTS`: thoát mã 1, in khung như bản B trích và câu `ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ, ví dụ ALLOWED_HOSTS=nq04.vi-du.vn`. Thiếu `TRUST_PROXY`: thoát mã 1, câu bắt đầu đúng như bản B trích. Thiếu `HOST` hoặc thiếu `COOKIE_SECURE`: máy chủ chạy (hai dòng này có mặc định an toàn). Đặt sai cả bốn: in bốn câu, mỗi câu bắt đầu đúng như một dòng của bảng "Nếu cấu hình còn thiếu" | đo |

Đo thêm về tệp `.env` (trên Linux): có dấu BOM ở đầu tệp, có khoảng trắng quanh dấu bằng, tên máy viết hoa, không có dòng trống cuối: máy chủ đều nhận đúng. `LOGIN_RATE_LIMIT=0`: máy chủ không khởi động, báo "phải từ 1 trở lên"; 100000 thì nhận; 100001 thì báo "không được quá 100000".

**Đọc mã Tailscale, từng khẳng định.**

| Khẳng định trong tài liệu | Mã cho thấy | Kết quả |
|---|---|---|
| "tên máy mà phần mềm nhận là đúng tên người dùng gõ, tức là tên trong `ALLOWED_HOSTS`" (bản B Phần 6, dòng 179; bản B dòng 279; bảng nguồn) | `serve.go` dòng 1069 đến 1074: với đích không phải Unix socket, `r.Out.Host = r.In.Host`. Dòng 894 đến 913: với kết nối TLS, cấu hình được chọn theo tên trong bắt tay TLS, tiêu đề Host không bị sửa | Đúng theo tệp đã đọc. Nói sát hơn: phần mềm nhận nguyên tiêu đề Host mà trình duyệt gửi; với trình duyệt thường đó là tên trong địa chỉ (INFO-158) |
| `X-Forwarded-Host` và `X-Forwarded-Proto` được đặt vô điều kiện (bảng nguồn) | Dòng 1214 đến 1223 | Đúng |
| `X-Forwarded-For` "được đặt bằng địa chỉ nguồn, ghi đè giá trị người gửi" (bảng nguồn); "tự ghi `X-Forwarded-For` bằng địa chỉ nguồn" (bản B dòng 279) | Dòng 1224 đến 1226: lệnh đặt nằm trong nhánh "có ngữ cảnh serve". Dòng 675 đến 683: máy chủ HTTP của lớp này luôn gắn ngữ cảnh đó. Dòng 915 đến 918: yêu cầu không có ngữ cảnh bị từ chối trước khi tới lớp chuyển tiếp. Thêm nữa, thư viện chuẩn Go (`reverseproxy.go` dòng 523 đến 530) xóa `Forwarded`, `X-Forwarded-For`, `X-Forwarded-Host`, `X-Forwarded-Proto` của người gửi trước khi gọi hàm viết lại | Đúng trên mọi đường tới được lớp chuyển tiếp trong tệp đã đọc. Ở nhánh không có ngữ cảnh (trong tệp này không tới được) thì tiêu đề không được đặt, và giá trị của người gửi vẫn bị thư viện chuẩn xóa. Tài liệu không nêu điều kiện và hai chỗ dựa này: INFO-151 |
| Với Funnel, địa chỉ nguồn lấy từ tiêu đề `Tailscale-Ingress-Src` (bản B dòng 279; bảng nguồn) | Dòng 1808 đến 1870: tuyến nhận kết nối chuyển vào đọc tiêu đề này, chỉ nhận từ máy có quyền chuyển vào. Dòng 471 đến 531: địa chỉ đó được đưa xuống làm địa chỉ nguồn. Dòng 504 đến 515 có một lối rẽ khác cho kết nối Funnel, mã của lối đó nằm ngoài tệp này | Đúng |
| "tệp này không cho biết lớp Funnel điền tiêu đề đó thế nào" (bảng nguồn) | Tệp chỉ có phía nhận | Đúng, ghi đủ |
| "đường hầm chuyển địa chỉ thật của người dùng vào tiêu đề `X-Forwarded-For`" (bản B dòng 269) | Tệp chỉ cho thấy lớp chuyển tiếp ghi lại địa chỉ nguồn do lớp Funnel báo sang. Một chú thích trong mã nói giá trị đó là địa chỉ nguồn chứ không phải địa chỉ của máy chuyển vào; mã điền giá trị thì không có trong tệp | Nói quá: **D11-03** |
| Tiêu đề in đậm "theo mã nguồn thì có được chuyển"; vế "chưa biết lớp Funnel điền `Tailscale-Ingress-Src` bằng gì trong mọi trường hợp" (bản B dòng 279) | Như trên. Tệp không cho biết ở trường hợp nào cả | **D11-03** |
| Ba giới hạn: đọc mã chưa chạy; bản cài trên Windows có thể khác nhánh chính; vẫn phải thử ở Phần 7 bước 4 (bản B, bảng nguồn) | | Ghi đúng mức |
| Tệp 75.448 byte, nhánh chính, tải ngày 01/01/2027 (bảng nguồn) | Bản người kiểm tải cùng ngày: 75.448 byte | Khớp |

**Dòng mới ở bản A** (bảng "Khi gặp trục trặc", dòng 556, lỗi đăng ký sau khi nhập thẻ).

- Dòng tự ghi mức nguồn: "Theo kết quả tra cứu ngày 01/01/2027, chưa đọc trực tiếp trang chính thức". Khớp điều Leader ghi ở điểm 31 (nguồn là bản tóm tắt kết quả tìm kiếm, chưa ai đọc trang chính thức). Người kiểm cũng không đọc trang đó nên không xác nhận được nội dung về loại thẻ.
- Không trái dòng 20 (loại thẻ Visa hoặc Mastercard chưa xác minh) và dòng 43 (khoản ủy quyền trên thẻ chưa xác minh): dòng mới nói về kiểu thẻ (tín dụng, ghi nợ, ảo, trả trước), không nói về hãng thẻ; về khoản tạm giữ thì viết "có thể có". Hai dấu "chưa xác minh" cũ còn nguyên.
- Dòng này không mang chữ "chưa xác minh" và bảng nguồn không có dòng nào cho nó: **D11-04**.
- Lời khuyên "Vẫn không được thì chuyển sang cách B" là lời của tài liệu; không có chữ nào nói người dùng đã chọn hay đã đồng ý.

**Bản A Phần 2 và Phần 3 (đi khô nhanh, chỉ đọc).** Không thấy chỗ hở cùng kiểu với bản B. Tệp cài tự ghi `.env` (có `CHAY_TREN_INTERNET=1`, `ALLOWED_HOSTS`, `TRUST_PROXY=1`, `HOST=127.0.0.1`, `PORT`), và tệp cấu hình của Caddy lấy cùng một số cổng đó; lệnh `lenh.sh du-lieu-mau` đòi đã có `.env`, không đổi cổng, không ghi đè `.env`, và in dòng nhắc về `NGAY_GIA_LAP`; thứ tự cài, nạp dữ liệu mẫu, mở thử là đúng. Các bước này đã chạy thật trong vùng gắn kết riêng ở đợt 7 (7.5); lượt này không chạy lại.

**Rà chung trên 161 dòng thêm của năm tệp.**

- Không có thư điện tử, đường dẫn máy làm việc, tên mô hình, chuỗi giống mật khẩu, dãy số dài, tên đơn vị thật, tên đăng nhập thật. Tên miền chỉ có tên của kho mã công khai và đuôi `ts.net` trong tên ví dụ. Chữ ở dạng NFC.
- Không có chữ nào nói người dùng đã đồng ý điều gì. Điểm 31 ghi rõ khuyên đi cách B là lời của Leader, người dùng chưa chọn. Chữ "đồng ý" chỉ có ở ô cũ của tệp chọn cách, nói về bộ phận CNTT.
- Số dấu "chưa xác minh" (đếm số lần, không phân biệt hoa thường): cách A 16, cách B 12, tệp chọn cách 2, tệp trước khi chạy chính thức 1, tổng **31**. Khớp số Leader đếm. Cách B tăng từ 11 lên 12: thêm hai (cách đổi tên máy, chỗ hiện tên mạng), bớt một (gạch đầu dòng rủi ro nay thay bằng kết quả đọc mã).
- Điểm 31 của `ARCHITECTURE.md`: phần đọc mã Tailscale ghi đúng mức, nêu đủ ba giới hạn. Một con số lệch: INFO-161.

**Phát hiện.** Năm phát hiện, đều mức Thấp, đều đang mở: bốn ở tài liệu (D11-01 đến D11-04), một ở mã (D11-05). Mỗi câu đề nghị sửa tài liệu dưới đây đã được thử trong một bản chép: 14 tệp test có đọc tài liệu và quét kho cùng tệp test mới đều đạt khi áp các câu này. Từng vế của câu đề nghị ứng với một phép đo hoặc một chỗ trong mã ghi kèm.

- **D11-01 (Thấp, `ops-docs`). Bước kiểm tự mở đứng trước bước bật tự mở.** Tệp `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` dòng 197, Phần 7 bước 5: "Khởi động lại máy, đăng nhập Windows, kiểm Phần 8.2." Phần 8.2 là kiểm cửa sổ `chay.bat` tự hiện; việc bật tự mở nằm ở Phần 8.1, đứng sau. Dòng 14 của trang dặn làm đúng thứ tự từ Phần 1 đến Phần 9. Làm đúng thứ tự thì lúc khởi động lại chưa có việc tự mở nào: phần mềm không lên, đường hầm trỏ vào cổng không có gì. Ở bản cũ phần tự mở đứng trước phần kiểm nên câu này đúng; lượt viết lại đổi thứ tự hai phần mà bước này chưa đổi theo. Người đọc thoát ra được nhờ dòng cuối bảng trục trặc ("kiểm đã làm Phần 8.1 chưa"), và Phần 8.2 đã tự có bước khởi động lại. Đề nghị thay dòng 197 bằng: "5. Chưa khởi động lại máy ở bước này. Việc kiểm tự mở lại làm ở Phần 8.2, sau khi đã bật tự mở ở Phần 8.1."
- **D11-02 (Thấp, `ops-docs`; `backend` nếu Leader muốn sửa cả câu của phần mềm và `.env.example`). Còn một giới hạn theo địa chỉ mạng không tắt được mà tài liệu không nói, một chỗ viết sai.** Phần mềm có ba giới hạn tính theo địa chỉ mạng: số lượt gọi `/api` (`API_GIOI_HAN_IP`), số lần đăng nhập sai (`LOGIN_SAI_GIOI_HAN_IP`), và số lần gọi đăng nhập kể cả lần đúng (`LOGIN_RATE_LIMIT`, mặc định 300 lần mỗi 15 phút, `src/models/env.ts` dòng 68, `src/api/app.ts` dòng 80). Hai cái đầu đặt 0 là tắt. Cái thứ ba không tắt được (đo: đặt 0 thì máy chủ không khởi động); nó có trong bảng biến môi trường của `ARCHITECTURE.md`. Đo ở (e): sau khi thêm hai dòng của bản B, khi mọi người bị tính là một địa chỉ thì lần gọi đăng nhập thứ 301 trong 15 phút bị từ chối với một câu khác câu bản B trích, kể cả khi gõ đúng mật khẩu. Vậy cách xử lý "thêm hai dòng" chưa gỡ hết chuyện khóa nhầm mà chính đoạn "Đánh đổi" nêu ra: ai đó gọi đăng nhập đủ 300 lần trong 15 phút qua đường hầm thì các lần đăng nhập sau đó của mọi người dùng sau đường hầm bị từ chối; tiêu đề `Retry-After` báo khoảng 15 phút (người kiểm không chờ hết để xem mở lại). Các chỗ liên quan:
  - Cách B dòng 195 (đoạn "Đánh đổi") và dòng 271 ("hai giới hạn theo địa chỉ mạng"): không sai từng chữ, nhưng thiếu giới hạn thứ ba. Với bản thử chỉ có vài người dùng, dùng thường khó chạm mức này (nhận định của người kiểm, không phải số đo).
  - Cách C dòng 84: "(đánh đổi: không còn giới hạn theo địa chỉ mạng; xem 2.8)". Sai theo phép đo. Câu này có từ gói đã giao; các lượt trước người kiểm không thấy. Bảng biến ở mục 2.4 của cách C cũng không có `LOGIN_RATE_LIMIT`. Với cách C nhiều đơn vị có thể ra chung một địa chỉ, nên mức 300 lần mỗi 15 phút là mức chung của mọi đơn vị sau địa chỉ đó. Phép đo 192 đơn vị ở 7.4 vẫn đúng như đã ghi (192 lần đăng nhập, dưới mức 300).
  - `.env.example` dòng 66 đến 69 và câu máy chủ in khi `TRUST_PROXY` là 0 (`src/models/env.ts` dòng 153) cũng chỉ khuyên đặt hai dòng. Đây là mã và cấu hình: người kiểm chỉ báo, Leader quyết có sửa không.
  - Đề nghị cho cách B dòng 195, thêm ngay sau câu "Giới hạn theo tài khoản (sai 5 lần thì khóa 15 phút) vẫn còn.": "Còn một giới hạn theo địa chỉ mạng không tắt được: mỗi địa chỉ được gọi đăng nhập 300 lần trong 15 phút (dòng `LOGIN_RATE_LIMIT`, mặc định 300). Khi tất cả người dùng bị tính là một địa chỉ, từ lần gọi đăng nhập thứ 301 trong 15 phút thì ai đăng nhập cũng nhận câu `Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.`, kể cả người gõ đúng mật khẩu."
  - Đề nghị cho cách C dòng 84, thay cụm trong ngoặc bằng: "(đánh đổi: hai giới hạn theo địa chỉ mạng đó bị tắt; giới hạn số lần gọi đăng nhập theo địa chỉ mạng, `LOGIN_RATE_LIMIT`, mặc định 300 lần mỗi 15 phút, vẫn còn và không đặt về 0 được; xem 2.8)". Nên thêm một dòng `LOGIN_RATE_LIMIT` vào bảng biến ở 2.4 (từ 1 đến 100000, mặc định 300, tính cả lần đăng nhập đúng). Việc có khuyên nâng mức này hay không là quyết định của Leader.
- **D11-03 (Thấp, `ops-docs`). Hai chỗ của bản B nói quá điều tệp mã cho thấy về địa chỉ thật của người dùng.**
  - Dòng 269: "Theo mã nguồn của Tailscale (đọc mã, chưa chạy thử), đường hầm chuyển địa chỉ thật của người dùng vào tiêu đề `X-Forwarded-For`". Tệp đã đọc chỉ cho thấy lớp chuyển tiếp trên máy ghi vào `X-Forwarded-For` địa chỉ nguồn mà lớp Funnel báo sang; tệp không có mã điền giá trị đó. Bảng nguồn ghi đúng giới hạn này, còn câu ở dòng 269 thì không.
  - Dòng 279: tiêu đề in đậm "theo mã nguồn thì có được chuyển", và vế "chưa biết lớp Funnel điền `Tailscale-Ingress-Src` bằng gì trong mọi trường hợp". Chữ "trong mọi trường hợp" dễ hiểu thành đã biết ở một số trường hợp; tệp không cho biết ở trường hợp nào. Mục "Những điều cần soát trước khi phát hành" của bảng nguồn cũng dặn phải thử thật trước khi viết rằng địa chỉ mạng được ghi đúng.
  - Hệ quả thấp vì bản B vẫn buộc làm bước kiểm ở Phần 7 bước 4 và vẫn ghi "Phải thử trước khi dùng".
  - Đề nghị cho dòng 269, thay vế "đường hầm chuyển địa chỉ thật của người dùng vào tiêu đề `X-Forwarded-For`, và phần mềm lấy địa chỉ đó khi `TRUST_PROXY=1`." bằng: "lớp chuyển tiếp của Tailscale trên máy này ghi vào tiêu đề `X-Forwarded-For` địa chỉ nguồn mà nó nhận được, và phần mềm lấy địa chỉ đó khi `TRUST_PROXY=1`. Với Funnel, địa chỉ nguồn đó do lớp Funnel báo sang; tệp mã đã đọc không cho biết lớp Funnel điền thế nào, nên chưa biết đó có phải địa chỉ thật của người dùng không." Vế "phần mềm lấy địa chỉ đó khi `TRUST_PROXY=1`" đã đo ở (c).
  - Đề nghị cho dòng 279: tiêu đề in đậm thành "Địa chỉ mạng thật của người dùng: chưa biết có được ghi đúng không; mới đọc mã, chưa chạy thử."; vế cuối thành "tệp mã đã đọc không cho biết lớp Funnel điền `Tailscale-Ingress-Src` bằng gì".
- **D11-04 (Thấp, `ops-docs`). Bảng nguồn thiếu dòng cho ba điều mới, trái hai câu của chính nó.** Tệp `docs/dua-len-internet/nguon.md` dòng 3 viết bảng ghi mọi điều các bản hướng dẫn nói về nhà cung cấp bên ngoài; dòng 20 viết mọi điều còn dấu "chưa xác minh" trong hướng dẫn đều có dòng ở bảng. Sau lượt này có ba điều không có dòng:
  - Dòng mới của bản A (dòng 556): sáu điều về nhà cung cấp (nhận thẻ tín dụng và thẻ ghi nợ dùng như thẻ tín dụng; không nhận bốn kiểu thẻ; có thể có khoản tạm giữ; mỗi người một tài khoản). Dòng 35 của bảng nguồn vẫn ghi trang chính thức không nêu loại thẻ.
  - Bản B dòng 70: "Cách đổi tên trên trang quản lý: chưa xác minh."
  - Bản B dòng 92: "Vị trí hiện tên mạng trên trang quản lý: chưa xác minh."
  - Thêm nữa, dòng 3 và tiêu đề "Tình trạng đối chiếu (ngày 31/12/2026)" của bảng nguồn chưa nhắc lần sửa ngày 01/01/2027.
  - Đề nghị: thêm ba dòng vào bảng nguồn. Dòng về thẻ đã thử với chữ sau: "| Đăng ký báo lỗi sau khi nhập thẻ: loại thẻ được nhận và không được nhận, khoản tạm giữ để kiểm thẻ, mỗi người một tài khoản | Chưa đọc trang nào; nguồn là bản tóm tắt kết quả tìm kiếm | 01/01/2027 | **Chưa xác minh.** Chưa ai đọc trực tiếp trang chính thức. |". Hai dòng của Tailscale: ghi đúng trang đã đọc, hoặc ghi là chưa đọc trang nào về việc đó. Nếu thêm chữ "chưa xác minh" vào dòng 556 của bản A thì tổng số dấu thành 32 và Leader sửa con số ở điểm 31.

- **D11-05 (Thấp, mã; `core-lead` hoặc `backend`, Leader giao). Bước thực hiện lô nhập Excel không kiểm lại quy tắc "đã xử lý xong thì phải có minh chứng".** Tệp `src/services/nhap-tai-san-service.ts` dòng 208 đến 214: lúc thực hiện, từng mục của lô được kiểm lại bằng quy tắc của biểu (`kiemBieuTaiSan`) và quy tắc địa bàn, không có quy tắc minh chứng. Đường thêm từng mục thì có (`src/services/tai-san-service.ts` dòng 593: mục mới chưa thể có minh chứng nên ghi ngày xử lý xong là bị từ chối).
  - Đo ngày 01/01/2027 trên ứng dụng thử: lô xem trước hợp lệ, nội dung lô bị sửa thẳng trong cơ sở dữ liệu để mang ngày xử lý xong cách đó ba ngày; gọi thực hiện: mã 200, thêm 1 mục; mục đó có ngày xử lý xong và 0 minh chứng. Cùng phép thử với ngày xử lý xong ở tương lai: mã 409, không thêm mục.
  - Giới hạn của phát hiện: muốn tới được đây phải ghi được thẳng vào cơ sở dữ liệu. Tệp Excel chỉ có bảy cột, không có cột ngày xử lý xong, nên đường dùng thường không tạo ra lô như vậy. Ai đã ghi được vào cơ sở dữ liệu thì cũng tự sửa thẳng được mục. Vì vậy đây là chỗ kiểm lại còn thiếu, không phải đường vượt quyền: mức Thấp.
  - Vì sao nay mới thấy: test của lượt D6-03 (đợt 4) có một ca mang tên "đã xử lý xong không qua minh chứng" với ngày ghi cứng 01/01/2027. Tới hết ngày 31/12/2026 ca đó nhận mã 409 chỉ vì ngày ấy còn ở tương lai, nên test xanh vì lý do khác với tên của nó. Đây là lỗi của người kiểm khi viết test đó (INFO-162).
  - Test: `tests/dot4-sau-sua.test.ts`, test có tên bắt đầu bằng "D11-05", đang đỏ có chủ đích. Đề nghị sửa mã: trong phép kiểm lại từng mục của bước thực hiện lô, từ chối mục có ngày xử lý xong (mục mới chưa thể có minh chứng), như đường thêm từng mục đang làm. Sửa xong thì test này xanh, không cần đổi test.

**Ghi chú INFO của lượt này (không tính vào trạng thái).**

- **INFO-151 (`ops-docs`).** Câu của bảng nguồn "`X-Forwarded-For` được đặt bằng địa chỉ nguồn, ghi đè giá trị người gửi" đúng trên mọi đường tới được lớp chuyển tiếp trong tệp đã đọc, nhưng không nêu điều kiện (lệnh đặt nằm trong nhánh có ngữ cảnh serve, ngữ cảnh này luôn có trên đường đó) và không nêu chỗ dựa thứ hai (thư viện chuẩn Go xóa các tiêu đề chuyển tiếp của người gửi trước khi gọi hàm viết lại; người kiểm đọc ở nhánh chính của Go, không biết bản Go dùng để dựng Tailscale). Nên thêm một vế nêu hai điều này.
- **INFO-152 (`ops-docs`).** Bản B Phần 1: hướng dẫn cài đặt Bước 2 viết sau khi giải nén "phải có thư mục `C:\nq04`"; bản B bảo đặt ở `C:\nq04-thu` mà không nói, với máy chưa có bản chính, là đổi tên thư mục sau khi giải nén. Dạng trỏ "Phần 6 bước 1" dễ lẫn vì hướng dẫn cài đặt có các tiêu đề "Bước 1" đến "Bước 12" đánh số suốt trang; "bước" ở đây là số thứ tự trong mục "Tạo bản thử và nạp dữ liệu mẫu".
- **INFO-153 (`ops-docs`).** Bản B Phần 2 bước 3: dòng `Thu muc nay la BAN THU...` chỉ in khi tệp lệnh tự tạo `.env`. Khi thư mục đã có `.env`, tệp lệnh in `Da co tep .env: giu nguyen cau hinh dang co.` và không in dòng kia. Bước 5 có dặn kiểm dòng `PORT=3005`, nhưng không nói làm gì khi dòng đó thiếu hoặc khác. Ở đúng tình huống của trang (bản thử mới, không chép `.env`) thì không gặp.
- **INFO-154 (`backend`, Leader quyết).** Ở chế độ Internet cửa sổ máy chủ vẫn in `Trên máy này:  http://127.0.0.1:<cổng>`, là địa chỉ mà chính phần mềm từ chối (đo ở (b) và (d)). Bản B có nói `localhost` không vào được nhưng không nhắc dòng in này. Một test hiện có đang giữ dòng in đó.
- **INFO-155 (`ops-docs`; `backend` cho ý thứ hai).** Thiếu dòng `CHAY_TREN_INTERNET=1` thì máy chủ chạy ở chế độ thường và không báo gì (đo ở (f)). Bản B có câu "Phải thấy dòng" ở Phần 5 bước 5 và câu chặn ở đầu Phần 6, nhưng bảng "Khi gặp trục trặc" không có dòng cho ca "không thấy dòng Chế độ Internet: bật". Ý thứ hai: ghi `ALLOWED_HOSTS=https://<tên>` thì máy chủ vẫn khởi động, in danh sách có cả `https://`, rồi từ chối chính tên đúng (đo). Bản B đã dặn không ghi `https://`; phần mềm có thể từ chối giá trị này ngay lúc khởi động.
- **INFO-156 (`ops-docs`).** Bản B Phần 4.4 cần đủ tên `<ten-may>.<ten-mang>.ts.net` trước khi mở đường hầm, trong khi chỗ hiện tên mạng còn "chưa xác minh"; lối thoát "hỏi người có quyền trên tài khoản Tailscale" quay vòng vì người đọc chính là người tạo tài khoản ở 4.1. Đường sửa đã có: Phần 6 bước 4 so lại với kết quả `funnel status`. Trang chính thức về chứng chỉ HTTPS (người kiểm tải ngày 01/01/2027) có câu mở trang DNS của trang quản lý, và có câu nói sửa được tên máy trước khi lấy chứng chỉ; `ops-docs` có thể dùng để ghi rõ hơn hai dấu này.
- **INFO-157 (Leader).** `tu-khoi-dong.bat` đăng ký một tên việc duy nhất, có cờ ghi đè. Máy có cả bản chính và bản thử thì lần chạy sau thay việc của lần chạy trước: làm Phần 8.1 ở bản thử sẽ gỡ việc tự mở của bản chính nếu bản chính đang dùng. Chỉ đọc tệp lệnh, chưa chạy trên Windows.
- **INFO-158 (Leader).** Theo tệp đã đọc, lớp chuyển tiếp chọn cấu hình theo tên trong bắt tay TLS, còn tiêu đề Host thì chuyển nguyên cho phần mềm. Vì vậy ở cách B, phép kiểm tên máy của phần mềm là chỗ từ chối tiêu đề Host lạ (đo ở (d): tên lạ nhận mã 400). Cũng theo tệp đó, đích chỉ ghi số cổng được mở thành địa chỉ `127.0.0.1` kèm cổng, khớp dòng `HOST=127.0.0.1` của bản B.
- **INFO-159 (`ops-docs`).** Câu từ chối ở (d) trả về dạng JSON mã 400; người kiểm chỉ đo bằng lệnh gọi, chưa xem trình duyệt hiện ra sao. Phần 7 bước 4 bảo so cột Địa chỉ mạng với "địa chỉ của điện thoại" nhưng không chỉ cách biết địa chỉ đó.
- **INFO-160 (`security-qa`).** Bài học của người kiểm. (1) Ở đợt 7 người kiểm soát câu trích và lệnh của bản B, không đi luồng, nên không thấy ba chỗ hở; từ lượt này mỗi bản hướng dẫn từng bước được đi khô từ đầu đến cuối theo đúng tình huống của trang, và bản B có test canh luồng. (2) Câu sai của cách C ở D11-02 có từ gói đã giao mà các lượt trước không thấy: khi soát một câu về "tắt giới hạn", phải đếm đủ các giới hạn trong mã. (3) Khi xem trang, Chrome không giao diện tự gọi hai địa chỉ của hãng trình duyệt (cập nhật thành phần); lớp chặn của máy thử từ chối cả hai; các yêu cầu đó không mang dữ liệu nào của dự án. Lần sau thêm cờ tắt các lượt gọi nền.
- **INFO-161 (Leader).** `ARCHITECTURE.md` mục 22.10 điểm 31 viết bản B cũ ghi cổng 3004 ở năm chỗ. Người kiểm đếm ở `0fa3fe9`: sáu chỗ, trên sáu dòng (20, 30, 142, 148, 151, 272).
- **INFO-162 (`security-qa`).** Hai test phụ thuộc ngày thật đã đỏ từ ngày 01/01/2027 trên chính cây mã không đổi (lượt chạy trọn ngày 31/12/2026 xanh hết). (1) `tests/dot3-dong-ho.test.ts` đòi dòng cookie "không có năm 2027", lấy năm của ngày giả lập làm dấu hiệu; nay giờ thật cũng ở năm 2027. Đây là lỗi của test: đã sửa thành so hạn của cookie với giờ thật cộng thời hạn phiên. (2) `tests/dot4-sau-sua.test.ts`, ca ngày ghi cứng nêu ở D11-05: đã tách thành một ca "ngày ở tương lai" tính từ giờ thật (xanh) và một test giữ đỏ cho D11-05. Người kiểm chưa rà hết các test khác có ngày ghi cứng (59 tệp test có ngày ghi cứng từ năm 2026 đến 2029; phần lớn đi với đồng hồ giả lập của test nên không phụ thuộc ngày thật, nhưng chưa soát từng chỗ). Có thể còn test đỏ sai khi lịch đi qua các mốc sau, ví dụ ngày giả lập 15/07/2027. Đề nghị một lượt riêng: chạy trọn bộ với đồng hồ dời tới sau các mốc đó.

**Test ở lượt này.**

- Tệp mới `tests/dot7-huong-dan-cach-b.test.ts`, 15 test, năm nhóm: (1) cổng, ngày giả lập và thư mục của bản B khớp `nap-du-lieu-mau.bat`, `src/models/env.ts` và hướng dẫn cài đặt, số cổng lấy từ chính tệp lệnh; (2) thứ tự: nạp dữ liệu mẫu, kiểm trên chính máy, bật chế độ Internet, rồi mới mở đường hầm, có câu chặn ở đầu phần mở đường hầm, mọi chỗ trỏ "Phần N" có thật; (3) năm dòng của bản B được hàm kiểm cấu hình của phần mềm nhận, bốn câu báo thiếu trích đúng phần đầu; (4) mọi câu màn hình bản B trích có trong tệp lệnh hoặc trong mã; (5) trên ứng dụng thật với cấu hình của bản B sau khi thêm hai dòng: khóa theo tài khoản còn, và giới hạn số lần gọi đăng nhập theo địa chỉ vẫn chặn cả người gõ đúng mật khẩu, địa chỉ khác không bị ảnh hưởng.
- Thử đột biến: chạy tệp test mới với bản B cũ (`0fa3fe9`) đặt vào bản chép: 10 trên 15 test hỏng, trong đó có các test về cổng, về tệp nạp dữ liệu mẫu, về thứ tự và về câu chặn.
- Không thêm test đỏ cho bốn phát hiện ở tài liệu. Sau khi `ops-docs` sửa, người kiểm sẽ thêm test canh cho D11-01 và D11-02 ở lượt soát lại. D11-05 (mã) có một test giữ đỏ.
- Hai tệp test cũ được sửa vì phụ thuộc ngày thật: `tests/dot3-dong-ho.test.ts` (một phép so), `tests/dot4-sau-sua.test.ts` (tách một ca, thêm một test): xem INFO-162.
- Trên `3d859a5`, trước khi thêm test: 14 tệp test có đọc tài liệu và quét kho (cùng 14 tệp như 7.16), bằng `npm test -- <tệp>` trong bản chép tạm: 14 tệp, 243 test, đạt hết, mã 0.
- Trọn bộ, ngày 01/01/2027, bằng `npm test` trong bản chép tạm của `3d859a5` cộng tệp test mới, trước khi sửa hai test phụ thuộc ngày thật: 90 tệp, 2.784 test, 2.782 đạt, 2 hỏng, mã 1, 730 giây. Hai test hỏng đều do ngày thật đã sang năm 2027, không do lượt sửa tài liệu (INFO-162, D11-05).
- Trọn bộ, cùng ngày, sau khi sửa hai test đó, trên `3d859a5` cộng ba tệp test của lượt này: 90 tệp, **2.785 test: 2.784 đạt, 1 hỏng, 0 test bị bỏ qua**, mã 1, 732 giây. Test hỏng duy nhất là test giữ đỏ của D11-05.
- 14 tệp test có đọc tài liệu và quét kho cùng tệp test mới, trên bản chép đã áp các câu đề nghị của D11-01 đến D11-04: 15 tệp, 258 test. Lượt đầu 257 đạt, 1 hỏng: test mới của người kiểm chưa đọc tệp bảng câu lỗi chung nên không tìm thấy câu của giới hạn gọi đăng nhập trong câu đề nghị của D11-02. Người kiểm sửa test (đọc thêm `src/core/errors.ts`) rồi chạy lại tệp đó trên cả hai bản chép: đạt.
- `npm run typecheck` trên bản chép có ba tệp test của lượt này: mã 0.
- Sau khi ghi báo cáo này: hai tệp quét kho (`quet-tinh`, `bi-mat`) và tệp test mới chạy lại trên bản chép có báo cáo này và ba tệp test của lượt này: 3 tệp, 71 test, đạt hết.

**Chưa kiểm được ở lượt này (ghi thật).**

1. Mọi tệp `.bat` trên Windows thật: câu hỏi và câu in, quyền quản trị, việc tự mở khi đăng nhập Windows. Notepad lưu tệp `.env` (đuôi tệp, bảng mã). Node.js và `npm ci` trên Windows.
2. Tailscale thật và Funnel thật: tài khoản, trang quản lý, lệnh `funnel`, tiêu đề và địa chỉ nguồn thật tới phần mềm, bản cài trên Windows so với nhánh chính đã đọc.
3. Điện thoại thật qua địa chỉ HTTPS: ổ khóa, cột Địa chỉ mạng trong nhật ký so với địa chỉ của điện thoại.
4. Khởi động lại máy: việc tự mở, Tailscale có tự chạy không, cấu hình Funnel có còn không.
5. Nội dung về loại thẻ ở dòng mới của bản A, và việc đăng ký ở nhà cung cấp của cách A.
6. Các test khác có ngày ghi cứng có còn đỏ sai ở các mốc ngày sau hay không (INFO-162).
7. Câu của Leader ở điểm 31 rằng các máy chủ đám mây miễn phí khác cũng đòi thẻ: người kiểm không kiểm.
8. Trình duyệt hiện câu từ chối ở (d) ra sao.
9. Phần mã của lớp Funnel nằm ngoài tệp đã đọc, và bản Go dùng để dựng Tailscale.

**Mã băm** (cách tính như 7.12):

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | `3d859a5` | 305 | `23cf47d961f2` |
| `docs/dua-len-internet/00-chon-cach-nao.md` | `3d859a5` | 44 | `7a59232c89f3` |
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `3d859a5` | 594 | `314116bc8d08` |
| `docs/dua-len-internet/nguon.md` | `3d859a5` | 115 | `d3c82de4c3f4` |
| `ARCHITECTURE.md` | `3d859a5` | 2.663 | `11ed18b38ee4` |
| `tests/dot7-huong-dan-cach-b.test.ts` | lượt này (mới) | 319 | `31b2c49544d5` |
| `tests/dot3-dong-ho.test.ts` | lượt này (sửa) | 346 | `34c31502d9dc` |
| `tests/dot4-sau-sua.test.ts` | lượt này (sửa) | 362 | `50110678a086` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi ba tệp trong `tests/` (một tệp mới, hai tệp sửa) và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Mọi bản chép, bản dựng, cơ sở dữ liệu, hồ sơ trình duyệt và hai tệp mã tải về nằm trong thư mục tạm ngoài kho; thư mục `du-lieu`, `sao-luu`, `dist` của kho không bị ghi gì. Máy chủ thử chạy ở cổng 3110, Chrome ở một cổng cao; người kiểm đã tắt đúng các tiến trình mình bật, theo mã tiến trình, và kiểm các cổng đã trống. Mật khẩu của lượt thử sinh ngẫu nhiên, chỉ nằm trong tệp nháp ngoài kho, không in ra màn hình. Ra ngoài mạng: tải hai tệp mã công khai và hai trang tài liệu chính thức của Tailscale, không gửi tên dự án hay dữ liệu nào; thêm hai lượt gọi nền của Chrome đã nêu ở INFO-160, bị chặn. Không đụng cổng 3104, tiến trình và thư mục của Leader hay của agent khác. Thư mục tạm của lượt này được xóa sau khi ghi báo cáo.

## 7.18 Soát lại lượt sửa D11-01 đến D11-05 ở `e1709f6` (mã: K1, K1b, K2, K3; tài liệu: cách B và các tệp đi kèm)

Theo yêu cầu của Leader. Sau `73d52a6` (cây có báo cáo 7.17) có bốn commit: `9b398db` chỉ sửa `ARCHITECTURE.md`; `d2d3793` sửa ba tệp mã; `61c3b40` sửa bảy tệp tài liệu và cấu hình mẫu; `e1709f6` sửa một dòng của `README.md`. Quyết định của Leader cho lượt sửa nằm ở `ARCHITECTURE.md` mục 22.10 điểm 32; người kiểm đã đọc trọn điểm đó trước khi đo. Lượt này có sửa mã, nên người kiểm chạy trọn bộ test, kiểm kiểu, dựng thử, và đo từng chỗ sửa trên máy chủ thật dựng từ `e1709f6`. Mục 7.17 giữ nguyên là kết quả của thời điểm đó; tình trạng mới của năm phát hiện ghi ở đây và ở bảng 7.2.

**Kết luận của lượt.** Chưa đạt (`FAILED`), vì còn mở một phát hiện mới mức Thấp, chỉ ở tài liệu: D12-01. Cả năm phát hiện của lượt 7.17 đã đóng: D11-01 đến D11-04 (tài liệu) và D11-05 (mã). Ba chỗ sửa mã đều đo đạt; không thấy vấn đề bảo mật mới; không có phát hiện nào ở mã. Trọn bộ test xanh hết. D12-01: mọi lệnh Tailscale của bản B bắt đầu bằng một đường dẫn đặt trong dấu nháy kép, còn bản B bảo gõ trong "Command Prompt hoặc PowerShell"; theo tài liệu chính thức của Microsoft thì PowerShell không chạy một đường dẫn đặt trong dấu nháy. Chỗ này có ở Phần 6 và Phần 9 từ `3d859a5`; lượt sửa thêm một chỗ cùng kiểu ở mục 4.4. Ở lượt 7.17 người kiểm đã không thấy (INFO-175). Người kiểm chưa chạy thử được vì máy thử không có PowerShell; căn cứ là trang của Microsoft. Sửa D12-01 chỉ đụng hai tệp tài liệu; câu đề nghị ở đoạn "Phát hiện mới".

**Phạm vi.**

- Mã (`d2d3793`): `src/services/nhap-tai-san-service.ts` (34 dòng thêm, 8 dòng bỏ; K1 và K1b, `core-lead`), `src/models/env.ts` (12 thêm, 1 bỏ; K2a đến K2d, `backend`), `src/api/server.ts` (15 thêm, 3 bỏ; K3, `backend`).
- Tài liệu và cấu hình mẫu (`61c3b40`, `e1709f6`): hướng dẫn cách B (53 dòng thêm, 19 dòng bỏ), cách A (3 dòng đổi), cách C (5 thêm, 4 bỏ), bảng nguồn (12 thêm, 3 bỏ), bảng kiểm trước khi chạy chính thức (1 dòng đổi), `.env.example` (1 dòng đổi), `README.md` (1 dòng thêm).
- `ARCHITECTURE.md` (6 dòng thêm, 1 dòng bỏ): phần Leader ghi quyết định; người kiểm đọc để đối chiếu; chỗ số đo khác điều đã ghi nêu ở INFO-171.
- Không đổi từ `3d27b80`: `package.json`, `package-lock.json`, thư mục `prisma`, `scripts`, `app`, các tệp `.bat`. Bốn commit không đổi tệp nào trong `tests/`.

**Cách làm.** Ba bản chép ngoài kho: bản sạch của `e1709f6` để chạy test; bản dựng của `e1709f6` (`npm run build`) để chạy máy chủ thật ở cổng 3110 với cơ sở dữ liệu nháp có dữ liệu mẫu; bản dựng của `73d52a6` để so trước và sau. Mỗi phép đo "trước và sau" chạy cùng một kịch bản trên hai bản. Tệp mã và trang của bên ngoài tải về từng thư mục rỗng riêng, chỉ đọc, không chạy; các yêu cầu tải không mang tên người dùng, tên cơ quan hay tên miền nào của dự án.

**A1. K1 và K1b: bước thực hiện lô nhập Excel nhà đất.**

- D11-05 đã hết. Test giữ đỏ của lượt 7.17 tự xanh trên `e1709f6`, người kiểm không sửa chữ nào của test đó. Mã: `src/services/nhap-tai-san-service.ts` dòng 237 gọi phép kiểm minh chứng (`thieuMinhChungKhiXong`) cho từng mục trước khi ghi.
- Khuôn của lô (dòng 59 đến 72): `dem.loi` và `dem.seTao` là số nguyên không âm; mỗi mục phải đủ tám trường, đúng kiểu, loại và phương án thuộc danh sách cho phép, không trường lạ. Bước thực hiện (dòng 217 đến 239) đọc lô qua khuôn, kiểm lại từng mục bằng chính hàm kiểm của biểu và hàm kiểm địa bàn, và ghi giá trị đã chuẩn hóa mà hàm kiểm trả về.
- **Đường dùng thường bằng tệp Excel, đo độc lập.** Người kiểm tự viết tệp `.xlsx` thật trong một test nháp và chạy cùng kịch bản trên bản trước và bản sau: hai đơn vị xã (17 mục và 3 mục), hai đơn vị sở (18 mục và 3 mục), tổng 41 mục. So 16 trường của mỗi mục (mã, loại, tên, tên so sánh, hiện trạng, phương án, phương án khác, hạn, ngày xử lý xong, tình trạng, cờ dữ liệu mẫu, phiên bản, thời điểm bỏ, mục được gộp vào, tên các địa bàn, lịch sử): 656 trường, **0 chỗ khác**. Phản hồi của bước xem trước, nội dung lô lưu trong cơ sở dữ liệu, phản hồi của bước thực hiện và dòng nhật ký cũng giống nhau. Các dòng trong tệp có: khoảng trắng và dấu tab thừa, chữ viết rời dấu, ký tự vô hình, ô nhiều dòng với ba kiểu xuống dòng, ký tự điều khiển (kể cả nằm giữa chữ cái và dấu), đủ năm phương án, hai dạng ngày, nhãn viết hoa và viết thường, tên xã viết nhiều kiểu, mục của sở thuộc một, hai, ba xã.
- **Lô bị sửa thẳng trong cơ sở dữ liệu, đo 100 ca cho đơn vị xã và cùng 100 ca đó cho đơn vị sở** (`core-lead` chỉ thử với xã), trên cả hai bản:

| | Bản trước (`73d52a6`) | Bản sau (`e1709f6`) |
|---|---|---|
| Đơn vị xã: nhận (200) | 27 ca | 11 ca |
| Đơn vị xã: từ chối 409 | 54 ca | 87 ca (85 với câu "Dữ liệu đã thay đổi so với lúc xem trước. Tải tệp lên lại."; 2 với mã `INVALID_STATE` của hai phép kiểm có sẵn từ trước) |
| Đơn vị xã: lỗi 500 | 19 ca | 2 ca |
| Đơn vị sở: nhận (200) | 28 ca | 12 ca |
| Đơn vị sở: từ chối 409 | 54 ca | 86 ca (84 và 2 như trên) |
| Đơn vị sở: lỗi 500 | 18 ca | 2 ca |

- Sau mỗi ca bị từ chối ở bản sau: 0 mục được thêm, lô vẫn ở trạng thái chờ xác nhận.
- Các ca Leader nêu, với cả hai loại đơn vị, ở bản sau. Loại lạ, loại là `null`, là số, viết thường: 409 (bản trước 500). Phương án lạ kèm hạn hợp lệ: 409 (bản trước 500); phương án là `null`, viết thường: 409. `diaBanIds` là `null`, thiếu, là chuỗi, là đối tượng, chứa chuỗi số, số lẻ, `null`, mảng lồng, rỗng, lặp, không có thật, âm, quá lớn, là một sở, nhà đất thuộc hai xã, và (với xã) là xã khác: 409. Ngày là chuỗi rỗng: hạn là chuỗi rỗng khi đã có phương án thì 409; hạn, ngày xử lý xong hoặc phương án khác là chuỗi rỗng khi chưa có phương án thì hàm kiểm của biểu coi là để trống, lô được nhận và giá trị ghi xuống là rỗng thật (bản trước ghi nguyên chuỗi rỗng). Hạn không có thật, sai dạng, là số, có khoảng trắng cuối, có hạn mà chưa có phương án: 409. Ngày xử lý xong trước hôm nay, là hôm nay (hai ca này bản trước nhận, là D11-05), sau hôm nay, rất xa trong quá khứ, là chữ, khi chưa có phương án: 409. Thiếu từng trường trong tám trường: 409 (bản trước nhận ba ca và ra 500 ở một hoặc hai ca tùy loại đơn vị). Thêm từng trường lạ trong bảy trường thử: 409 (bản trước nhận cả bảy). Mục là `null`, chuỗi, số, mảng, `true`: 409. `muc` là `null`, chuỗi, đối tượng, thiếu, rỗng, lệch số đếm: 409. `dem` là `null`, thiếu, chuỗi; `seTao` là chuỗi, âm, lẻ; `loi` là `null`, âm, chuỗi, thiếu: 409 (bản trước nhận bốn ca, 500 hai ca). Cả nội dung là `null`, mảng, chuỗi, số: 409 (bản trước 500).
- Các ca bản sau vẫn nhận đều đúng nghiệp vụ, và giá trị ghi xuống đã chuẩn hóa: lô không sửa; ba ca chuỗi rỗng nêu trên; tên thừa khoảng trắng, viết rời dấu, có ký tự vô hình (ghi xuống gọn, liền dấu; bản trước ghi nguyên chuỗi thô); hiện trạng có ký tự điều khiển (INFO-171); `dem` hoặc nội dung lô bớt các trường không dùng tới; với sở, địa bàn đổi sang một xã hợp lệ khác; lô thêm một mục hợp lệ thứ hai kèm `dem.seTao` bằng 2 (như bản trước; ai ghi được vào cơ sở dữ liệu thì cũng tự thêm được mục).
- Hai ca còn ra 500 ở bản sau, giống bản trước: nội dung lô không phải JSON, hoặc rỗng. Lớp truy vấn không đọc được dòng đó nên lỗi xảy ra ở bước đọc lô, trước khi tới khuôn. Phản hồi là câu chung của hệ thống, không có tên bảng, câu lệnh hay đường dẫn. Xếp mức ở INFO-171.

**A2. K2: phép kiểm cấu hình lúc bật chế độ Internet** (`src/models/env.ts` dòng 143 đến 172).

- Câu chữ đúng nguyên văn điểm 32: câu K2a nối vào cuối câu `TRUST_PROXY` (dòng 164); câu K2b (dòng 155) và câu K2c (dòng 159). Test so từng chữ.
- Hàm nay có sáu câu (lời giao việc ghi năm): `ALLOWED_HOSTS` trống, mục sai dạng, mục kèm cổng 443, `TRUST_PROXY`, `COOKIE_SECURE`, `HOST`.
- **Đo trên máy chủ thật dựng từ `e1709f6`, cấu hình đặt trong tệp `.env` như người dùng làm, 38 cấu hình.** Thoát mã 1 với câu sai dạng: mục có `https://`, `http://`, dấu `/` cuối, đường dẫn, dấu `*`, `ten:` không có số cổng, cổng sáu chữ số, chỉ có `:443`, tên có dấu tiếng Việt, các mục cách nhau bằng tab, chấm phẩy hay khoảng trắng thay dấu phẩy, địa chỉ IPv6 trong ngoặc vuông (có và không có cổng), tên có dấu gạch dưới. Thoát mã 1 với câu cổng 443: `ten:443`. Khởi động bình thường: `ten:8443`, tên viết hoa (phần mềm đưa về chữ thường), khoảng trắng hai bên, hai mục, giá trị đặt trong dấu nháy, có ghi chú `#` ở cuối dòng, tên hợp lệ dài 109 ký tự. Mục sai dài 117 ký tự được in lại cắt ở đúng 80 ký tự. Bốn mục có ba mục sai: ba dòng, đúng thứ tự ghi, mục đúng không bị nêu. Sai mọi thứ: thứ tự là các dòng về `ALLOWED_HOSTS`, rồi `TRUST_PROXY`, `COOKIE_SECURE`, `HOST`.
- **Chế độ Internet tắt: hành vi không đổi.** Ba cấu hình (không đặt gì thêm; `HOST=127.0.0.1`; `HOST=127.0.0.1` kèm `ALLOWED_HOSTS` có `https://`): đầu ra chuẩn và đầu ra lỗi của bản trước và bản sau giống nhau từng byte.
- **Vì sao K2b, K2c đúng** (đo trên ứng dụng thật, có test): mục ghi kèm `https://` thì chính tên đúng bị từ chối 400; mục `ten:443` thì tiêu đề Host không mang cổng (địa chỉ HTTPS ở cổng mặc định) bị từ chối 400, chỉ Host kèm `:443` mới được nhận; mục kèm cổng khác chỉ nhận đúng cổng đó; mục chỉ có tên thì nhận mọi cổng.
- **Ký tự điều khiển và dấu xuống dòng trong mục.** Tệp `.env` cho phép ghi dấu xuống dòng trong giá trị đặt giữa dấu nháy kép. Mục như vậy bị coi là sai dạng, máy chủ thoát mã 1 và không in gì ra đầu ra chuẩn; nhưng câu báo in lại mục nguyên văn (đã đưa về chữ thường, cắt ở 80 ký tự), nên các dòng do người ghi tệp đặt vào hiện ra giữa khung báo lỗi. Ký tự ESC cũng được in lại nguyên. Dòng đầu và dòng cuối của khung còn nguyên. Xếp mức ở INFO-169.
- K2d (từ chối địa chỉ IPv6 trong ngoặc vuông và tên có dấu gạch dưới): ý kiến ở INFO-170; không thấy hại với cách dùng ghi trong ba bản hướng dẫn.

**A3. K3: các dòng địa chỉ in khi máy chủ lên** (`src/api/server.ts` dòng 110 đến 119).

- Chế độ Internet, đo trên máy chủ thật: sau dòng `Chế độ Internet: bật. Tên miền cho phép: <các mục>.` là một dòng trống, rồi `Hệ thống đã chạy ở chế độ Internet. Phần mềm chỉ nhận yêu cầu gửi tới địa chỉ sau, qua lớp HTTPS đứng trước:`, mỗi mục một dòng `  https://<mục>`, rồi `Mọi địa chỉ khác đều bị từ chối, kể cả http://localhost:<cổng> mở ngay trên máy này.`; đúng nguyên văn điểm 32. Khi danh sách có `localhost` hoặc `localhost:<cổng đang chạy>` thì dòng cuối chỉ còn `Mọi địa chỉ khác đều bị từ chối.`; `localhost` kèm cổng khác thì vẫn in câu dài. Không còn dòng "Trên máy này", không in địa chỉ nào của mạng nội bộ.
- Câu in khớp hành vi: gọi bằng `localhost:<cổng>` và bằng `127.0.0.1:<cổng>` đều nhận mã 400 với câu `Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.`
- Chế độ thường không đổi một chữ (so byte ở A2).
- Chuỗi "Hệ thống đã chạy" vẫn là phần đầu của dòng mới. Bốn chỗ khác trong bộ test chờ máy chủ lên bằng chuỗi này (`tests/helpers/dot-6.ts`, `tests/dot4-migration.test.ts`, `tests/dot2-khoi-dong.test.ts`, `tests/tat-may-chu.test.ts`) và một chỗ so câu đủ của chế độ thường (`tests/dot3-dong-ho.test.ts`) đều đạt.

**B1. Bốn phát hiện ở tài liệu của lượt 7.17.**

- **D11-01: đã đóng.** Bản B dòng 226 chép đúng câu đề nghị: "5. Chưa khởi động lại máy ở bước này. Việc kiểm tự mở lại làm ở Phần 8.2, sau khi đã bật tự mở ở Phần 8.1." Trước mục 8.1 không còn bước nào bảo khởi động lại máy; bước khởi động lại duy nhất nằm trong 8.2.
- **D11-02: đã đóng.** Bản B (đoạn "Đánh đổi" ở dòng 224 và mục "Theo dõi" ở dòng 302) chép đúng câu đề nghị; đoạn "Đánh đổi" thêm khoảng giá trị và câu không đặt về 0 được. Cách C dòng 84 chép đúng câu đề nghị; bảng biến có thêm dòng `LOGIN_RATE_LIMIT` (dòng 100); ghi chú ở dòng 110 và bảng rủi ro ở dòng 146 có nêu. Bảng kiểm trước khi chạy chính thức (dòng 44), cách A (dòng 536), `.env.example` (dòng 69) và câu máy chủ in khi `TRUST_PROXY` là 0 (K2a) cũng đã nêu giới hạn thứ ba. Từng vế đã đo lại trên máy chủ thật với mức mặc định (đoạn "Giả lập luồng của bản B" bên dưới): 300 lần gọi đầu không lần nào bị chặn, lần thứ 301 bị chặn dù gõ đúng mật khẩu, lần đúng cũng bị đếm, đặt 0 thì máy chủ không khởi động.
- **D11-03: đã đóng.** Bản B dòng 300 chép đúng câu đề nghị; tiêu đề in đậm ở dòng 310 thành "Địa chỉ mạng thật của người dùng: chưa biết có được ghi đúng không; mới đọc mã, chưa chạy thử." và có thêm câu "Tệp mã đã đọc không cho biết lớp Funnel điền `Tailscale-Ingress-Src` bằng gì." Dòng 208 viết "phần mềm nhận nguyên tiêu đề Host mà trình duyệt gửi": khớp tệp mã người kiểm tải lại lượt này (đích là một cổng thì tên máy của yêu cầu đi ra lấy từ yêu cầu đi vào).
- **D11-04: đã đóng.** Bảng nguồn có dòng về thẻ (dòng 39, ghi rõ chưa đọc trang nào), dòng về chỗ hiện tên mạng (dòng 89), dòng về cách đổi tên máy (dòng 90); dòng 3 đã ghi lần sửa ngày 01/01/2027. Mười một dấu "chưa xác minh" của bản B đều có dòng ứng trong bảng nguồn (người kiểm dò từng dấu).

**B2. Đi khô bản B từ Phần 1 đến Phần 9, đúng tình huống đầu trang.**

1. Phần 1: hai trường hợp. Máy chưa có bản chính: giải nén ra `nq04`, đổi tên thành `nq04-thu`, thay cho Bước 2 của hướng dẫn cài đặt; tiêu đề "Bước 2. Đặt thư mục hệ thống vào ổ đĩa" có thật và bước đó đúng là đòi thư mục `C:\nq04`. Máy đã có bản chính: chép theo mục "Tạo bản thử và nạp dữ liệu mẫu", bước 1. Ba chỗ trỏ sang Phần 6 của hướng dẫn cài đặt nay đều nêu tên mục con (INFO-152 đã xử lý). Người kiểm không có gói `.zip` thật để xem tên thư mục sau khi giải nén; câu của bản B khớp câu của hướng dẫn cài đặt.
2. Phần 2 bước 3 và 5: hai câu màn hình (`Thu muc nay la BAN THU...` khi tệp lệnh tự tạo `.env`; `Da co tep .env: giu nguyen cau hinh dang co.` khi đã có) đều có nguyên văn trong `nap-du-lieu-mau.bat` và đúng nhánh. Bước 5 nói rõ làm gì khi dòng `PORT` thiếu hoặc khác (INFO-153 đã xử lý).
3. Phần 3: chạy ở chế độ thường, trang đăng nhập hiện, trang trạng thái trả có dữ liệu mẫu và ngày giả lập 15/07/2027 (đo).
4. Mục 4.2, 4.3: các câu về trang chứng chỉ HTTPS khớp trang chính thức người kiểm tải lại ngày 01/01/2027 (243.138 byte): trang viết "Open the DNS page of the admin console", bật MagicDNS, dưới "HTTPS Certificates" chọn "Enable HTTPS"; tên máy và tên mạng được công bố trên sổ công khai; sửa được tên máy trước khi lấy chứng chỉ. Mục 4.4: xem B3 và D12-01.
5. Phần 5 bước 3 và 5: năm dòng đủ để máy chủ nhận; các dòng cửa sổ in đúng như bản B trích (đo, K3); bảng "Nếu cấu hình còn thiếu" đủ sáu câu, mỗi câu trích đúng phần đầu nguyên văn; bảng "Khi gặp trục trặc" có dòng cho mục sai dạng, mục kèm cổng 443 và ca không thấy dòng `Chế độ Internet: bật`, đều khớp phép đo (INFO-155 đã xử lý).
6. Phần 6: chỗ hở D12-01 (lệnh trong PowerShell). Phần còn lại khớp các lượt trước.
7. Phần 7 bước 4: phép kiểm từ hai mạng chạy được với phần của phần mềm (đo: hai mạng ra hai địa chỉ khác nhau; không có địa chỉ chuyển sang thì ghi `127.0.0.1`). Chỗ "rồi làm lại bước này" không có lối ra (INFO-163). Bước 5: D11-01 đã đóng.
8. Cảnh báo trước 8.1: khớp tệp lệnh (một tên việc duy nhất, lệnh đăng ký có cờ ghi đè; chỉ đọc tệp, chưa chạy trên Windows, bản B cũng ghi vậy). Mục 8.3 chưa nói điều tương ứng cho việc gỡ (INFO-165).
9. Phần 9: hai lệnh tắt khớp trang lệnh chính thức như lượt trước; cùng chỗ hở D12-01.

**Giả lập luồng của bản B trên cổng 3110** (máy chủ thật dựng từ `e1709f6`, cơ sở dữ liệu nháp có dữ liệu mẫu, cổng 3110 thay cho 3005, tên máy ví dụ `may-thu-01.ten-mang-vi-du.ts.net`; yêu cầu gửi kèm tiêu đề như lớp chuyển tiếp: `Host`, `X-Forwarded-For`, `X-Forwarded-Proto`, `X-Forwarded-Host`):

- (a) Tệp `.env` hai dòng: cửa sổ in các dòng của chế độ thường; trang gốc mã 200; tài khoản thử đăng nhập được, bị buộc đổi mật khẩu, đổi xong vào lại được.
- (b) Thêm năm dòng: cửa sổ in dòng `Chế độ Internet: bật...` và ba dòng K3; `localhost` và `127.0.0.1` bị từ chối 400 đúng câu; tên đúng mã 200 kèm `Strict-Transport-Security: max-age=31536000`; tên viết hoa và tên kèm `:443` trong tiêu đề Host cũng mã 200; cookie có `Secure`.
- (c) Hai tài khoản đăng nhập từ hai địa chỉ chuyển sang khác nhau: nhật ký ghi đúng hai địa chỉ đó. Yêu cầu tự chèn một địa chỉ phía trước: nhật ký ghi địa chỉ cuối. Không có `X-Forwarded-For`: nhật ký ghi `127.0.0.1`.
- (d) Thêm hai dòng tắt giới hạn, mọi yêu cầu không có `X-Forwarded-For`: sai 5 lần thì lần thứ 5 báo tạm khóa, lần thứ 6 gõ đúng vẫn bị từ chối (khóa theo tài khoản còn). Gọi tiếp cho đủ 300 lần (29 lần đúng, 271 lần sai hoặc bị khóa): không lần nào nhận mã 429. Lần thứ 301, gõ đúng mật khẩu quản trị: mã 429, câu `Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.`, tiêu đề báo còn 896 giây. Lần thứ 302, tài khoản khác gõ đúng: cũng 429. Cùng lúc đó yêu cầu mang địa chỉ khác đăng nhập được, và người đã đăng nhập từ trước vẫn làm việc được.
- (e) `LOGIN_RATE_LIMIT=0`: máy chủ thoát mã 1 với câu `LOGIN_RATE_LIMIT: phải từ 1 trở lên`. `LOGIN_RATE_LIMIT=1000`: máy chủ lên, đăng nhập được, tiêu đề báo mức 1000. Đóng và mở lại máy chủ thì bộ đếm đếm lại từ đầu (đo); người kiểm không chờ hết 15 phút để xem tự mở lại.

**B3. Mục 4.4 mới: lấy địa chỉ bằng lệnh `tailscale cert` không kèm tên.** Người kiểm tự tải ba tệp của kho công khai `tailscale/tailscale`, nhánh chính, ngày 01/01/2027: `cmd/tailscale/cli/cert.go` (7.209 byte, 254 dòng, mã băm `bda501f5b83a`; cùng số byte bảng nguồn ghi), `cmd/tailscale/cli/cli.go` (16.895 byte) và `cmd/tailscale/tailscale.go` (582 byte). Chỉ đọc, không chạy.

| Điều bản B viết | Mã cho thấy | Kết quả |
|---|---|---|
| Không kèm tên thì lệnh in dòng `Usage: tailscale cert [flags] <domain>` rồi một dòng gợi ý | `cert.go` dòng 89 đến 103: số tham số khác 1 thì trả lỗi mang dòng Usage nối với phần gợi ý; hai tệp kia cho thấy lỗi trả về được in ra đầu ra lỗi, mã thoát 1 | Khớp, với một điều kiện: phần gợi ý chỉ có khi lệnh hỏi được dịch vụ Tailscale trên máy; hỏi không được thì chỉ có dòng Usage (INFO-166) |
| "For domain, use" kèm tên trong dấu nháy kép: đó là địa chỉ cần ghi | Máy có đúng một tên chứng chỉ thì gợi ý là `For domain, use "<tên>".` | Khớp. Tệp này không cho biết tên đó có trùng địa chỉ Funnel không; bản B ghi mức "đọc mã, chưa chạy thử" và Phần 6 bước 4 có bước so lại |
| "not enabled": chưa bật HTTPS | Không có tên chứng chỉ nào thì gợi ý là `HTTPS cert support is not enabled/configured for your tailnet.` | Khớp |
| "Tailscale is not running" | Trạng thái không phải đang chạy thì gợi ý là `Tailscale is not running.` | Khớp |
| "Valid domain options" kèm nhiều tên: tài khoản có nhiều tên | Máy có từ hai tên chứng chỉ thì in danh sách | Khớp phần chữ in; "tài khoản có nhiều tên" là cách hiểu của bản B, mã nói máy này có nhiều tên chứng chỉ (INFO-166) |
| Khi không kèm tên, lệnh chỉ in hướng dẫn, không tạo chứng chỉ | Nhánh không tham số trả về ở dòng 103; lời gọi lấy chứng chỉ ở dòng 123, sau đó | Khớp |
| Mức nguồn "đọc mã, chưa chạy" | | Đúng mức. Bản cài trên Windows có thể khác nhánh chính; bản B và bảng nguồn có ghi |

**B4. Chữ của lệnh `tailscale cert` để trong dấu mã hay để chữ thường.** Người kiểm quyết: để trong dấu mã thì hợp hơn. Cả trang bản B dùng dấu mã cho mọi chữ hiện trên cửa sổ lệnh; riêng bốn chữ này để trong dấu nháy kép chỉ vì phép so của test coi mọi câu tiếng Anh trong dấu mã là câu của tệp `.bat`. Test đã sửa: có một nhóm khai báo rõ năm chữ của lệnh `tailscale cert`, kèm nguồn; nhóm này không bị so với tệp `.bat`, chỉ được dùng trong mục 4.4, và không được có trong tệp `.bat` nào. Test nhận cả hai cách viết. Đã thử trong bản chép: đưa bốn chữ vào dấu mã thì test đạt; thêm một câu tiếng Anh ngoài nhóm vào dấu mã thì test đỏ; dùng chữ của nhóm ngoài mục 4.4 thì test đỏ. Đề nghị `ops-docs` đưa lại vào dấu mã bốn chữ ở bản B dòng 104 đến 107: `For domain, use`, `not enabled`, `Tailscale is not running`, `Valid domain options` (INFO-167).

**B5. Cách A, cách C, `.env.example`, bảng kiểm, bảng nguồn.**

- Các câu về `LOGIN_RATE_LIMIT` ở năm tệp: mọi con số khớp mã (mặc định 300, cửa sổ 15 phút, từ 1 đến 100000, lần thứ 301) và đã đo như trên; có test canh. Không tệp nào khuyên một con số nâng cụ thể.
- Cách ghi `ALLOWED_HOSTS` ở cách A dòng 211 và cách C dòng 93: khớp K2b, K2c, K2d (đo). Ở cách A, tệp cài tự ghi dòng này và tự kiểm tên người dùng gõ (chỉ nhận tên miền, tự bỏ `https://` ở đầu), nên câu mới chỉ cần cho người sửa tay tệp `.env` về sau; câu đúng, không cần đổi.
- Bảng nguồn, ba nguồn mới: trang chứng chỉ HTTPS đọc lại ngày 01/01/2027 (khớp bản người kiểm tải); `cert.go` 7.209 byte (khớp); `reverseproxy.go` của thư viện chuẩn Go 31.937 byte (khớp bản người kiểm tải lại), riêng số dòng trích lệch một dòng (INFO-168). Dòng về tên mạng thiếu một dạng tên mặc định mà trang có nêu (INFO-166).

**B6. `README.md` dòng 16** (soát sau cùng, ở `e1709f6`). Câu không còn phụ thuộc trạng thái kiểm toán và trỏ đúng dòng đầu của báo cáo này. Các vế về phần mềm khớp ba chỗ sửa mã. Một chữ nói hơi quá: "hướng dẫn cách B viết lại" (INFO-172).

**Rà chung.** Trên 11 tệp đổi và ba tệp test của người kiểm: không có tên đơn vị thật, thư điện tử thật, đường dẫn của máy phát triển, mật khẩu, tên mô hình, hay chữ nói người dùng đã đồng ý điều gì mới. Đếm dấu "chưa xác minh": cách A 17, cách B 11, tệp chọn cách 2, bảng kiểm trước khi chạy chính thức 1, tổng 31; bảng nguồn 17 dòng. Khớp con số Leader ghi ở điểm 32.

**Phát hiện mới.**

- **D12-01 (Thấp, `ops-docs`). Lệnh của bản B không chạy được trong PowerShell như cách bản B viết.** Tệp `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md`: dòng 96 (mục 4.4 bước 1) và dòng 187 (Phần 6 bước 1) viết "Mở **Command Prompt** hoặc **PowerShell**"; cả năm lệnh người đọc phải gõ (dòng 100, 191, 199, 285, 291) đều bắt đầu bằng `"C:\Program Files\Tailscale\tailscale.exe"`, tức một đường dẫn đặt trong dấu nháy kép. Trang tài liệu chính thức của Microsoft về toán tử của PowerShell (`about_Operators`, mục "Call operator &", người kiểm tải ngày 01/01/2027, 76.083 byte) ghi: "Files that have spaces in their path must be enclosed in quotes. If you try to execute the quoted path, PowerShell displays the contents of the quoted string instead of running the script. The call operator allows you to execute the contents of the string containing the filename." Vậy người chọn PowerShell (một trong hai lựa chọn bản B đưa ra) gõ đúng lệnh thì lệnh không chạy, ngay ở bước lấy địa chỉ và bước mở đường hầm; bảng "Khi gặp trục trặc" không có dòng nào cho ca này. Dòng 96 của bảng nguồn cũng ghi "Command Prompt hoặc PowerShell".
  - Giới hạn của phát hiện, ghi thật: máy kiểm toán không có PowerShell, người kiểm chưa chạy thử. Đoạn trích của Microsoft viết về tệp kịch bản; người kiểm suy ra cho tệp `.exe` từ chính đoạn đó và từ trang `about_Parsing` (chuỗi đặt trong dấu nháy là một biểu thức chuỗi). Người kiểm không đo được PowerShell in gì khi sau đường dẫn còn có chữ (`cert`, `funnel`): hiện lại chuỗi hay báo lỗi cú pháp thì lệnh cũng không chạy.
  - Chỗ này có ở Phần 6 và Phần 9 từ `3d859a5`; lượt sửa thêm một chỗ ở mục 4.4. Các lệnh Windows của cách A đều bắt đầu bằng tên lệnh (`ssh`, `scp`, `icacls`), không vướng chỗ này.
  - Đề nghị cho dòng 96: "1. Mở **Command Prompt**. Không dùng PowerShell cho các lệnh của hướng dẫn này: mỗi lệnh bắt đầu bằng một đường dẫn đặt trong dấu nháy kép, và theo tài liệu chính thức của Microsoft, PowerShell không chạy một đường dẫn đặt trong dấu nháy kép nếu không có toán tử gọi `&` đứng trước (chưa thử trên Windows thật)."
  - Đề nghị cho dòng 187: "1. Mở **Command Prompt** (không dùng PowerShell, lý do ở Phần 4.4 bước 1). Trang chính thức ghi chuyển tiếp cổng không cần quyền root; cách làm trên Windows chưa xác minh."
  - Đề nghị cho dòng 282 (Phần 9): thêm vế "gõ trong **Command Prompt** như ở Phần 6" vào câu dẫn trước hai lệnh.
  - Đề nghị cho bảng nguồn: dòng 96 bỏ chữ "hoặc PowerShell"; thêm một dòng ghi điều trên, nguồn là trang `about_Operators` của Microsoft, kèm ngày `ops-docs` tự đọc trang đó và mức "chưa thử trên Windows thật".
  - Đã thử trong bản chép: áp các chỗ trên, cùng việc đưa bốn chữ của B4 vào dấu mã và hai chỗ sửa nhỏ của INFO-163, INFO-168, thì 29 tệp test có đọc tài liệu và quét kho (1.317 test) đều đạt; số dấu "chưa xác minh" không đổi (bản B 11, bảng nguồn 17).

**Ghi chú INFO của lượt này (không tính vào trạng thái).**

- **INFO-163 (`ops-docs`).** Bản B Phần 7 bước 4: khi hai dòng nhật ký ghi cùng một địa chỉ thì bản B bảo thêm hai dòng vào `.env`, mở lại, "rồi làm lại bước này". Làm lại thì nhật ký vẫn ghi như cũ (hai dòng đó không đổi cách ghi địa chỉ), và bước này lại bảo thêm hai dòng. Nên viết: thêm hai dòng, mở lại, ghi vào sổ, rồi làm tiếp bước 5; không cần làm lại bước 4. Nên sửa cùng lượt với D12-01.
- **INFO-164 (`ops-docs`).** Bản B dòng 300 (mục "Theo dõi") viết "Nếu bước kiểm ở Phần 7 bước 4 cho thấy cột chỉ ghi `127.0.0.1`"; điều kiện ở Phần 7 bước 4 rộng hơn (hai dòng cùng một địa chỉ, hoặc có dòng `127.0.0.1`). Nên dùng cùng một điều kiện ở hai chỗ.
- **INFO-165 (`ops-docs`).** Mục 8.3 bảo bấm đúp `go-tu-khoi-dong.bat` mà không nói thư mục nào. Tệp lệnh gỡ việc theo tên, không theo thư mục: trên máy có cả hai bản, chạy tệp này ở bản nào cũng gỡ việc tự mở duy nhất của máy, kể cả khi việc đó đang mở bản chính. Cảnh báo trước 8.1 mới nói chiều bật. Mục 8.2 bước 4 viết "Mở `funnel status`", là gọi tắt lệnh ở Phần 6 bước 3; nên trỏ rõ. Chỉ đọc tệp lệnh, chưa chạy trên Windows.
- **INFO-166 (`ops-docs`).** Ba chỗ của mục 4.4 và bảng nguồn viết gọn hơn điều nguồn cho thấy. (1) "rồi một dòng gợi ý tùy tình trạng": khi lệnh không hỏi được dịch vụ Tailscale trên máy thì không có dòng gợi ý nào; nên thêm "nếu chỉ thấy dòng Usage thì mở Tailscale rồi gõ lại". (2) "tài khoản có nhiều tên": mã nói máy này có nhiều tên chứng chỉ. (3) Bản B dòng 94 và bảng nguồn dòng 89 ghi tên mạng "có dạng `tailNNNN.ts.net` hoặc một tên ngẫu nhiên"; trang chính thức nêu hai dạng mặc định, dạng thứ hai là `tailnet-NNNN.ts.net`.
- **INFO-167 (`ops-docs`).** Đưa bốn chữ của lệnh `tailscale cert` ở bản B dòng 104 đến 107 vào dấu mã (B4). Test đã nhận.
- **INFO-168 (`ops-docs`).** Bảng nguồn dòng 86 trích `reverseproxy.go` "dòng 523 đến 529". Ở bản người kiểm tải lại (cùng 31.937 byte): khối bắt đầu ở dòng 523, bốn lệnh xóa nằm ở dòng 527 đến 530; lệnh xóa `X-Forwarded-Proto` ở dòng 530, ngoài khoảng đã ghi. Nên ghi "dòng 523 đến 530".
- **INFO-169 (`backend`, Leader quyết).** Câu K2b in lại mục sai nguyên văn, kể cả dấu xuống dòng và ký tự ESC (A2). Muốn làm được phải ghi được tệp `.env`, mà ai ghi được tệp đó thì đã đổi được mọi cấu hình; máy chủ vẫn không khởi động; chỗ bị ảnh hưởng là cửa sổ của người quản máy. Vì vậy chỉ là ghi chú. Nếu sửa: thay ký tự điều khiển trong mục bằng dấu `?` trước khi in. Có test ghi lại hành vi hiện tại (máy chủ thoát mã 1, dòng đầu và dòng cuối của khung còn nguyên).
- **INFO-170 (`backend`, Leader quyết).** Ba mục qua được phép kiểm lúc khởi động nhưng không giúp gì: `ten.` (có dấu chấm cuối) và `ten:0443` được nhận lúc khởi động, rồi lúc chạy chính tên đúng bị từ chối (đo); `localhost` trong danh sách thì cửa sổ in `  https://localhost`. Về K2d: không thấy hại, vì chế độ Internet dùng cho tên miền công khai và cách C đã ghi rõ hai dạng không nhận; chỉ lưu ý câu báo cho hai dạng đó là câu chung về mục sai dạng, không nhắc dấu gạch dưới hay IPv6.
- **INFO-171 (`core-lead`; Leader đã ghi là biết mà giữ).** Hai điều biết mà giữ của K1b, đo và xếp mức: đều là ghi chú. (1) Chữ có ký tự điều khiển giữa chữ cái và dấu. Điểm 32 ghi theo lời `core-lead`: bản sau lưu chữ ghép sẵn, bản trước lưu chữ và dấu rời, chưa thử bằng tệp Excel thật. Người kiểm thử bằng tệp Excel thật: bản trước và bản sau lưu giống nhau (chữ ghép sẵn), nên điều đó không xảy ra trên đường dùng thường. Chỉ với lô bị sửa trong cơ sở dữ liệu mới thấy khác: bản sau bỏ ký tự điều khiển nhưng để chữ và dấu rời; bản trước ghi nguyên chuỗi có ký tự điều khiển. Gốc: `src/core/chuan-hoa.ts` dòng 21 đến 27 ghép dấu trước khi bỏ ký tự điều khiển, nên chuẩn hóa một lần chưa ra dạng cuối. (2) Chỗ mở xem lại lô bị sửa sai dạng: ra 500 ở 3 trong 100 ca (nội dung là `null`, không phải JSON, rỗng), 97 ca còn lại mã 200; giống bản trước. Bước thực hiện còn 2 ca 500 (A1). Cả hai chỗ đều đòi ghi được thẳng vào cơ sở dữ liệu, và phản hồi là câu chung của hệ thống. Hai chỗ "chưa thử" trong điểm 32 nay có số đo này.
- **INFO-172 (Leader, `ops-docs`).** `README.md` dòng 16 viết "hướng dẫn cách B viết lại" trong câu về lượt sửa sau kiểm toán. Việc viết lại là ở `3d859a5`, trước lượt kiểm toán 7.17; lượt sửa sau kiểm toán thêm 53 dòng và bỏ 19 dòng của bản đó. Nên viết "hướng dẫn cách B sửa theo kiểm toán".
- **INFO-173 (Leader).** Phép kiểm hai mạng ở Phần 7 bước 4 là điều kiện cần, chưa đủ: hai địa chỉ khác nhau cho thấy lớp đứng trước có chuyển một địa chỉ nguồn, không chứng minh đó là địa chỉ của người dùng (có thể là của hai máy trung gian). Bản B không nói quá ở chỗ này: vẫn ghi điều này chưa kiểm được. Chỗ còn lại của INFO-159 (trình duyệt hiện câu từ chối ra sao) vẫn chưa xem; bản B ghi "chưa thử trên Windows thật".
- **INFO-174 (Leader, `ops-docs`).** `docs/HUONG-DAN-DUNG-THU-DOT-6.md` dòng 83 còn chữ "số đo của Leader", có từ đợt 6, không thuộc lượt này. Người dùng thử không biết "Leader" là ai; nên đổi thành "đội kỹ thuật" như bản B viết.
- **INFO-175 (`security-qa`).** Bài học của người kiểm. Ở lượt 7.17 người kiểm đi khô bản B nhưng với mỗi lệnh chỉ xét cú pháp của lệnh, không xét cửa sổ nào nhận lệnh, nên không thấy D12-01 dù chỗ đó đã có ở Phần 6. Từ lượt này, với mỗi lệnh trong một bản hướng dẫn, người kiểm xét cả chỗ gõ lệnh mà bản đó cho phép.

**Tình trạng các ghi chú của lượt 7.17 ở `e1709f6`.** Đã xử lý trong tài liệu hoặc mã: INFO-151 (bảng nguồn nêu điều kiện và chỗ dựa thứ hai; còn lệch một số dòng, INFO-168), INFO-152, INFO-153, INFO-154 (K3), INFO-155 (dòng mới trong bảng trục trặc; K2b, K2c), INFO-156 (mục 4.4; còn vướng D12-01), INFO-157 (cảnh báo trước 8.1; còn INFO-165). Xử lý một phần: INFO-159 (INFO-173). Không cần sửa: INFO-158, INFO-160. Chưa đổi: INFO-161. Để lại theo quyết định của Leader ở điểm 32: INFO-162 (lượt đồng hồ dời sẽ giao riêng; lượt này không làm).

**Test ở lượt này.**

- Trước khi sửa test, trên bản sạch của `e1709f6`: 90 tệp, 2.785 test, 2.775 đạt, 10 hỏng, một lượt 783 giây. Mười test hỏng đều là test ghim câu cũ mà lượt sửa đã chủ ý đổi: 8 trong `tests/dot7-che-do-internet.test.ts` (câu `TRUST_PROXY` cũ, dòng "Trên máy này" ở chế độ Internet), 2 trong `tests/dot7-huong-dan-cach-b.test.ts` (chỗ trỏ "Phần 6 bước 1", bảng bốn câu). Test giữ đỏ của D11-05 đạt.
- `tests/dot7-che-do-internet.test.ts` (27 test thành 47): sửa các test ghim câu cũ cho khớp câu mới đã quyết, so từng chữ; thêm test cho K2b (mục nhận, mục sai dạng, cắt 80 ký tự), K2c (cổng 443 và các cổng gần giống), K2d, nhiều mục, chế độ Internet tắt; bảy ca máy chủ thật không khởi động; khối dòng K3 ở chế độ Internet và khối dòng không đổi ở chế độ thường; ca `localhost` trong danh sách; ca mục có dấu xuống dòng; `LOGIN_RATE_LIMIT` bằng 0 và quá 100000 thì máy chủ dừng; ba test về lý do của K2b, K2c trên ứng dụng thật.
- `tests/dot7-huong-dan-cach-b.test.ts` (15 test thành 26): sửa hai test cũ (chỗ trỏ nay đòi mỗi câu trỏ tới một bước của Phần 6 phải nêu tên mục con; bảng nay đòi đủ sáu câu và đếm số câu trong mã để không sót câu thứ bảy); thêm ba test cho D11-01 (thứ tự 8.1, 8.2; không bước nào trước 8.1 bảo khởi động lại; cảnh báo một việc tự mở khớp tệp lệnh), bốn test cho D11-02 (gốc trong mã; mỗi chỗ ghi `API_GIOI_HAN_IP=0` ở chín tệp phải nêu giới hạn thứ ba; mọi con số khớp mã; bản B nêu đủ ba giới hạn), hai test cho các dòng K3 trích trong bản B, hai test cho mục 4.4 và nhóm chữ khai báo. Test đo hành vi có sẵn nay đếm rõ số lần đăng nhập đúng nằm trong mức.
- `tests/dot4-sau-sua.test.ts` (11 test thành 16): không sửa test D11-05. Thêm cho K1b: 28 ca lô sai dạng với đơn vị xã và 28 ca đó với đơn vị sở (mỗi ca: 409 đúng câu, lô vẫn chờ xác nhận, không thêm mục); các ca còn đúng nghiệp vụ được nhận và ghi giá trị đã chuẩn hóa, với cả hai loại đơn vị; một test ghi lại hai ca còn ra 500 với câu chung.
- **Thử đột biến.** Chạy ba tệp test mới trên bản của `73d52a6`: 38 trong 89 test hỏng (23, 10, 5 theo thứ tự ba tệp trên), tức các test mới bắt được mã và tài liệu cũ. Thử trên bản chép của `e1709f6`: trả lại bước khởi động lại ở Phần 7 thì test D11-01 đỏ; bỏ câu về `LOGIN_RATE_LIMIT` khỏi đoạn "Đánh đổi" thì ba test D11-02 đỏ; hai phép thử của B4 như đã ghi.
- **Trọn bộ sau khi sửa test**, trên bản sạch của `e1709f6` cộng ba tệp test: 90 tệp, **2.821 test: 2.821 đạt, 0 hỏng, 0 test bị bỏ qua**, mã thoát 0, một lượt 749 giây. `npm run typecheck`: mã 0. `npm run build` trên bản chép (`e1709f6`): mã 0; không dựng vào thư mục `dist` của kho. Hai tệp quét kho chạy lại trên cây có báo cáo này: đạt.

**Chưa kiểm được ở lượt này (ghi thật).**

1. Windows thật, PowerShell thật, Command Prompt thật: không có trong máy thử. D12-01 dựa trên trang của Microsoft, chưa chạy.
2. Tailscale thật: lệnh `tailscale cert`, Funnel, trang quản lý. Mục 4.4 mới chỉ đối chiếu với mã nhánh chính; bản cài trên Windows có thể khác.
3. Gói `.zip` thật và tên thư mục sau khi giải nén; các tệp `.bat` trên Windows.
4. Trình duyệt thật hiện câu từ chối mã 400 ra sao.
5. Chờ hết 15 phút để xem giới hạn số lần gọi đăng nhập tự mở lại.
6. Lượt đồng hồ dời của INFO-162: Leader giao riêng, lượt này không làm.
7. `npm audit` không chạy lại; `package-lock.json` không đổi từ `3d27b80`.
8. Với lô bị sửa trong cơ sở dữ liệu: người kiểm đo 100 ca mỗi loại đơn vị, không phải mọi ca có thể có.

**Mã băm** (cách tính như 7.12). Ở `e1709f6`: cây `src` (286 tệp) `74f9e7d72af5`; mã phía máy chủ (146 tệp) `d6cb2b03c114`; cây `app` (13 tệp) `5602d1f5870b`, không đổi.

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `src/services/nhap-tai-san-service.ts` | `e1709f6` | 263 | `e41cc9dc010d` |
| `src/models/env.ts` | `e1709f6` | 172 | `259353aa50e4` |
| `src/api/server.ts` | `e1709f6` | 166 | `d9a3e882b1e5` |
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | `e1709f6` | 339 | `33c32f8f1ebf` |
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `e1709f6` | 594 | `d50ed1c4d7e8` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | `e1709f6` | 214 | `f4760e627998` |
| `docs/dua-len-internet/nguon.md` | `e1709f6` | 124 | `f73de30865a8` |
| `docs/dua-len-internet/truoc-khi-chay-chinh-thuc.md` | `e1709f6` | 87 | `86084a0f6d8d` |
| `.env.example` | `e1709f6` | 134 | `a125ab973413` |
| `README.md` | `e1709f6` | 123 | `b1a89d65b9d6` |
| `ARCHITECTURE.md` | `e1709f6` | 2.678 | `325b2b8d34fc` |
| `tests/dot7-huong-dan-cach-b.test.ts` | lượt này (sửa) | 579 | `5a55cfb1f504` |
| `tests/dot7-che-do-internet.test.ts` | lượt này (sửa) | 645 | `fc69ea3e46ac` |
| `tests/dot4-sau-sua.test.ts` | lượt này (sửa) | 491 | `6bb5896cffa8` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi ba tệp trong `tests/` (đều là tệp sửa) và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Mọi bản chép, bản dựng, cơ sở dữ liệu nháp và tám tệp tải về nằm trong thư mục tạm ngoài kho; thư mục `du-lieu`, `sao-luu`, `dist` của kho không bị ghi gì. Máy chủ thử chỉ chạy ở cổng 3110 và do người kiểm tự tắt theo đúng tiến trình mình mở; không đụng cổng 3104. Báo cáo này không ghi mật khẩu nào. Một sơ suất của người kiểm, ghi thật: khi lập bảng tài khoản thử của cơ sở dữ liệu nháp, một lệnh che sai cột đã để tám mật khẩu tạm của tài khoản mẫu hiện trên màn hình công cụ của chính người kiểm; các mật khẩu đó không vào tệp nào của kho hay báo cáo nào; người kiểm đã xóa cơ sở dữ liệu nháp đó và cài lại ngay, nên chúng hết hiệu lực. Thư mục tạm được dọn khi xong.

## 7.19 Soát lại lượt sửa D12-01 và tám ghi chú của 7.18 ở `977d3fd` (chỉ đổi tài liệu)

Theo yêu cầu của Leader. Sau `e1709f6` có ba commit: `d6e3152` lưu báo cáo 7.18 và ba tệp test của người kiểm; `03c851e` chỉ sửa `ARCHITECTURE.md` (thêm điểm 33 của mục 22.10, 7 dòng); `977d3fd` sửa bốn tệp tài liệu. Quyết định của Leader cho lượt sửa nằm ở điểm 33; người kiểm đã đọc trọn điểm đó trước khi soát. Mục 7.18 giữ nguyên là kết quả của thời điểm đó; tình trạng mới của D12-01 ghi ở đây và ở bảng 7.2.

**Kết luận của lượt.** Đạt (`PASSED`). D12-01 đã đóng: bản B không còn chỗ nào cho phép gõ lệnh trong PowerShell; cả năm lệnh bắt đầu bằng đường dẫn đặt trong dấu nháy kép đều đứng sau chỉ dẫn mở Command Prompt trong cùng mục; bảng "Khi gặp trục trặc" có dòng cho ca gõ nhầm; bảng nguồn ghi đúng mức. Tám ghi chú của 7.18 mà Leader giao sửa (INFO-163 đến INFO-168, INFO-172, INFO-174) đều đã sửa đúng ý, không sinh chỗ lệch mới. Ba chỗ đội kỹ thuật yêu cầu sửa thêm đều đúng. Không có phát hiện mới từ mức Thấp trở lên. Có ba ghi chú mới (INFO-176 đến INFO-178), không tính vào trạng thái. Mã không đổi so với `e1709f6`. Giới hạn của kết luận, ghi thật: người kiểm vẫn chưa chạy được lệnh nào trên Windows, Command Prompt, PowerShell hay Tailscale thật. D12-01 đóng theo nghĩa văn bản không còn chỉ sai chỗ gõ lệnh; căn cứ là hai trang của Microsoft mà người kiểm tự tải và đọc lại. Bản B vẫn ghi các bước này chưa thử trên Windows thật, và điều đó đúng.

**Phạm vi.**

- `977d3fd`: hướng dẫn cách B (15 dòng thêm, 13 dòng bỏ; chỗ đổi ở dòng 94, 96, 97, 104 đến 108, 188, 218, 264, 270, 283, 301, 332), bảng nguồn (5 dòng thêm, 3 dòng bỏ; dòng 15, 87, 90, 97, 98), `README.md` (dòng 16), `docs/HUONG-DAN-DUNG-THU-DOT-6.md` (dòng 83).
- `03c851e`: `ARCHITECTURE.md` điểm 33 (7 dòng thêm). Người kiểm chỉ đọc để đối chiếu, không sửa; chỗ lệch nêu ở INFO-178.
- Mã không đổi. Người kiểm so mã định danh cây của git giữa `e1709f6` và `977d3fd` cho `src`, `app`, `scripts`, `prisma`, `mocks`, `package.json`, `package-lock.json`, `.env.example`, `tsconfig.json`, `prisma.config.ts` và tám tệp `.bat`: giống hết. Tính lại mã băm gộp của cây `src` và cây `app`: khớp số ghi ở 7.18.
- Bản B trước dòng 94 (đầu trang, Phần 1 đến mục 4.3) không đổi chữ nào.

**Cách làm.** Hai bản chép ngoài kho của `977d3fd`: một bản sạch để chạy test; một bản dựng (`npm run build`, mã 0) để chạy máy chủ thật ở cổng 3110 với cơ sở dữ liệu nháp. Trang và tệp mã của bên ngoài tải lại trong ngày vào từng thư mục rỗng riêng, chỉ đọc, không chạy; các yêu cầu tải không mang tên người dùng, tên cơ quan hay tên miền nào của dự án. Với mỗi lệnh người đọc phải gõ, người kiểm xét cả cửa sổ mà bản B cho phép gõ lệnh đó (bài học INFO-175).

**C1. D12-01: từng lệnh cùng cửa sổ nhận lệnh.**

| Chỗ trong bản B | Lệnh | Chỉ dẫn về cửa sổ | Kết quả |
|---|---|---|---|
| Mục 4.4 bước 1 và 2 (dòng 96, 97, 100) | `"C:\Program Files\Tailscale\tailscale.exe" cert` | Bước 1: "Mở **Command Prompt** (Dấu nhắc lệnh), không mở PowerShell", kèm cách mở và lý do. Bước 2: câu dẫn lệnh kết thúc bằng "trong Command Prompt:" | Đạt |
| Phần 6 bước 1 đến 3 (dòng 188, 192, 200) | `funnel --bg 3005` và `funnel status`, cùng đường dẫn như trên | Bước 1: "Mở **Command Prompt** (không dùng PowerShell, lý do ở Phần 4.4 bước 1)". Bước 2 và 3 là hai bước kế trong cùng danh sách | Đạt |
| Phần 6 bước 4 (dòng 205) | "làm lại bước 3" | Cùng cửa sổ của bước 1 | Đạt |
| Mục 8.2 bước 4 (dòng 264) | Trỏ "bằng lệnh ở Phần 6 bước 3" | "trong Command Prompt" | Đạt |
| Phần 9 (dòng 283, 286, 292) | Hai lệnh tắt đường hầm | "gõ trong **Command Prompt** như ở Phần 6 bước 1" | Đạt |

- Chữ "PowerShell" còn ở đúng ba dòng của bản B: dòng 96 và dòng 188 là câu cấm kèm lý do; dòng 332 là dòng của bảng trục trặc, tả ca đã gõ nhầm và bảo mở Command Prompt. Không dòng nào cho phép dùng PowerShell.
- Quét cả 20 tệp `.md` dưới `docs/` và `README.md`: chỉ bản B có dòng lệnh bắt đầu bằng một đường dẫn đặt trong dấu nháy kép (năm dòng nêu trên; đoạn chính sách JSON ở dòng 83 không phải lệnh). Cách A có ba chỗ dùng PowerShell (dòng 118, 151, 451), lệnh ở đó bắt đầu bằng tên lệnh, không vướng chỗ này, như đã ghi ở 7.18.
- Phía Command Prompt, thêm một chỗ dựa: trang `cmd` của Microsoft (đọc ngày 01/01/2027) ghi đường dẫn có khoảng trắng phải đặt trong dấu nháy kép. Trang không nói riêng ca đường dẫn đó đứng đầu dòng lệnh; người kiểm chưa chạy.

**C2. Các câu mới ở mục 4.4 bước 1, bảng trục trặc, bảng nguồn; mức ghi.**

- **Cách mở Command Prompt** (dòng 96): "bấm nút **Start** (nút có biểu tượng Windows trên thanh tác vụ ở cuối màn hình), hoặc bấm phím có hình cửa sổ Windows trên bàn phím; gõ `cmd`, rồi bấm **Command Prompt** trong kết quả (chưa thử trên Windows thật)". Người kiểm không có Windows để thử, và không tìm được trang chính thức nào tả từng bước này: hai trang của Microsoft về lệnh Windows và về `cmd` (đọc trong ngày) không tả cách mở từ nút Start. Vậy mức bản B ghi ("chưa thử trên Windows thật") và mức bảng nguồn ghi ("chưa đọc trang chính thức") đúng với điều đang có. Tên tiếng Việt "Dấu nhắc lệnh" người kiểm không kiểm được.
- **Lý do không dùng PowerShell** (dòng 96): câu của bản B quy về trang của Microsoft về toán tử. Người kiểm tải lại trang `about_Operators` ở hai bản: bản 7.6 (83.846 byte) và bản 5.1 (76.460 byte; 5.1 là bản Windows PowerShell). Cả hai có nguyên đoạn đã trích ở 7.18, trong mục "Call operator &": "If you try to execute the quoted path, PowerShell displays the contents of the quoted string instead of running the script. The call operator allows you to execute the contents of the string containing the filename." Khớp.
- **Cách nhận ra PowerShell** (dòng 96 và dòng 332): trang `about_Prompts` (bản 7.6: 60.957 byte; bản 5.1: 61.113 byte) ghi "The PowerShell command prompt indicates that PowerShell is ready to run a command: PS C:\>", và hàm dòng nhắc có sẵn mở đầu bằng chữ `PS`. Khớp câu "Dòng nhắc của PowerShell có chữ `PS` ở đầu, ví dụ `PS C:\>`". Trang cũng nêu ba ca chữ `PS` không đứng đầu dòng: chế độ gỡ lỗi (có `[DBG]:` đứng trước), phiên làm việc từ xa (có tên máy đứng trước), và khi người dùng tự đặt lại dòng nhắc. Ba ca đó không phải cửa sổ mà người đọc bản B mở ra; không cần sửa.
- **Bảng nguồn.** Dòng 98 ghi: "**Khớp trang; chưa chạy.** Trang về toán tử nói về tệp kịch bản; áp dụng cho tệp `.exe` là suy luận. Chưa thử trên Windows thật. Cách mở Command Prompt từng bước (nút Start, gõ `cmd`) chưa đọc trang chính thức." Cả bốn vế đúng với điều người kiểm đọc: đoạn của Microsoft mở đầu bằng "You can execute a script using its filename", tức viết về tệp kịch bản. Dòng 97 (chạy lệnh Funnel bằng Command Prompt, không cần quyền quản trị) đã bỏ chữ "hoặc PowerShell" và giữ dấu "Chưa xác minh". Dòng 15 ở đầu tệp ghi ngày đọc hai trang của Microsoft.
- **Dòng mới của bảng "Khi gặp trục trặc"** (dòng 332): tả đúng ca, trỏ đúng Phần 4.4 bước 1, có dấu "Chưa thử trên Windows thật". Một chỗ còn hở, mức ghi chú: INFO-177.

**C3. Tám ghi chú của 7.18.**

| Ghi chú | Ở `977d3fd` | Kết quả |
|---|---|---|
| INFO-163 | Phần 7 bước 4 (dòng 218): "đóng và mở lại **chay.bat**, ghi vào sổ việc đã tắt hai giới hạn (xem cuối bước này), rồi làm tiếp bước 5; không cần làm lại bước 4". Hết vòng lặp; bước 5 có thật. Đo: thêm hai dòng đó vào `.env` của bản dựng rồi mở lại thì máy chủ lên bình thường, in đúng các dòng của Phần 5 bước 5 | Đã sửa |
| INFO-164 | Mục "Theo dõi" (dòng 301) dùng cùng điều kiện với Phần 7 bước 4: hai dòng cùng một địa chỉ, hoặc có dòng `127.0.0.1` | Đã sửa |
| INFO-165 | Mục 8.3 (dòng 270) nói rõ chạy tệp gỡ ở thư mục nào cũng gỡ cùng một việc, kèm cảnh báo và dấu "chưa chạy trên Windows thật"; khớp `go-tu-khoi-dong.bat`: tệp gỡ theo một tên việc, không dùng thư mục của chính nó. Mục 8.2 bước 4 (dòng 264) trỏ rõ lệnh và cửa sổ. Còn ba chỗ gọi tắt khác: INFO-176 | Đã sửa |
| INFO-166 | (1) Mục 4.4 có nhánh mới cho ca chỉ thấy dòng `Usage` (dòng 107); khớp `cert.go` dòng 91: dòng gợi ý chỉ có khi lệnh hỏi được dịch vụ Tailscale trên máy. (2) "máy này có nhiều tên chứng chỉ" (dòng 108). (3) Bản B dòng 94 và bảng nguồn dòng 90 nêu đủ hai dạng mặc định và tên ngẫu nhiên; khớp trang về chứng chỉ HTTPS tải lại trong ngày (243.138 byte): trang nêu hai dạng `tailNNNN` và `tailnet-NNNN`, gọi đó là tên mặc định, và cho phép tạo rồi chọn một tên ngẫu nhiên do Tailscale sinh | Đã sửa |
| INFO-167 | Bốn chữ của lệnh `tailscale cert` nay nằm trong dấu mã (dòng 104 đến 108). Các test về chữ trích màn hình đạt, không phải nới | Đã sửa |
| INFO-168 | Bảng nguồn dòng 87: "dòng 523 đến 530". Khớp tệp `reverseproxy.go` tải lại (31.937 byte): khối bắt đầu ở dòng 523, lệnh xóa cuối ở dòng 530 | Đã sửa |
| INFO-172 | `README.md` dòng 16: "hướng dẫn cách B sửa theo kiểm toán (dùng Command Prompt thay cho PowerShell)". Đúng việc đã làm. Câu cuối của dòng đó trỏ về dòng đầu của báo cáo này; dòng đầu nay ghi kết quả của lượt 7.19 | Đã sửa |
| INFO-174 | `docs/HUONG-DAN-DUNG-THU-DOT-6.md` dòng 83: "số đo của đội kỹ thuật". `README.md` và 20 tệp dưới `docs/` không còn chữ "Leader" | Đã sửa |

**C4. Ba chỗ đội kỹ thuật yêu cầu sửa thêm sau khi rà.**

1. Bảng nguồn dòng 14 và 15: dòng 14 còn nguyên vế "(trang về chứng chỉ HTTPS; các dòng mới của mục Tailscale Funnel ghi trang này)"; dòng 15 là dòng riêng về hai trang của Microsoft. Vế câu nằm đúng dòng.
2. Bản B dòng 96: không còn chữ "ở góc dưới bên trái".
3. Bản B dòng 218: còn chữ "đóng và mở lại **chay.bat**".

**C5. Đi khô bản B từ mục 4.4 đến hết Phần 9** (ca ghi ở đầu trang: bản thử ở `C:\nq04-thu`, cổng 3005, dữ liệu mẫu). Chỗ nào đo được trong máy thử thì đo trên bản dựng của `977d3fd`, dùng cổng 3110 thay cho 3005.

- Mục 4.4: bốn nhánh cũ và nhánh mới khớp tệp `cert.go` tải lại (7.209 byte, mã băm `bda501f5b83a`, giống bản đọc ở 7.18), dòng 89 đến 103. Chưa chạy lệnh thật.
- Phần 5: ghi đúng bảy dòng như bản B (hai dòng của Phần 2 và năm dòng của bước 3), tên máy là tên ví dụ dạng `<ten-may>.<ten-mang>.ts.net`. Máy chủ lên, in đúng dòng của bước 5 và khối ba dòng. Cơ sở dữ liệu nháp của máy chủ thử để trống (không tài khoản, không dữ liệu mẫu), khác ca của bản B ở điểm đó; luồng có dữ liệu mẫu đã đo ở 7.18. Yêu cầu mang tên `localhost` kèm cổng: mã 400 với đúng câu bản B trích ở bước 6. Yêu cầu mang tên đã ghi, có và không kèm `:443`: qua được phép kiểm tên. Tên khác: mã 400. Từ địa chỉ khác của chính máy tới cổng đó: không kết nối được, đúng với `HOST=127.0.0.1`.
- Phần 6: ba bước đầu xét ở C1; bước 4 và đoạn về tiêu đề Host không đổi. Chưa có Tailscale thật.
- Phần 7: bước 4 xét ở C3 (INFO-163). Chữ về ba giới hạn đăng nhập không đổi từ `e1709f6` và mã không đổi, nên số đo ở 7.18 còn nguyên giá trị; lượt này không đo lại.
- Phần 8: mục 8.1 và 8.4 không đổi; mục 8.2 bước 4 và mục 8.3 xét ở C3.
- Phần 9: câu dẫn nay nêu cửa sổ; hai lệnh không đổi (cú pháp đã đối chiếu ở 7.17). Câu đứng sau hai lệnh còn gọi tắt: INFO-176.
- Đi từ mục 4.4 tới hết Phần 9 không gặp bước nào trỏ ngược, lặp vòng hay cho phép sai cửa sổ.

**C6. `ARCHITECTURE.md` điểm 33.**

- Phần về K1b khớp số đo của người kiểm ở 7.18 (mục A1 và INFO-171), cả con số lẫn chiều: tệp Excel thật thì bản trước và bản sau lưu giống nhau; chỉ lô bị sửa thẳng trong cơ sở dữ liệu mới khác, bản sau bỏ ký tự điều khiển và để chữ, dấu rời, bản trước ghi nguyên chuỗi; mở xem lại lô sai dạng ra mã 500 ở 3 trong 100 ca; bước thực hiện còn 2 ca mã 500 (nội dung lô không phải JSON, hoặc rỗng), lỗi ở bước đọc lô; ngày là chuỗi rỗng khi chưa có phương án thì được nhận và ghi xuống là để trống.
- "90 tệp, 2.821 test, đạt hết", câu về D12-01, câu về INFO-173 và câu "mã không đổi so với `e1709f6`": khớp.
- Câu về INFO-169 và INFO-170 có hai chỗ viết rộng hơn điều đã đo: INFO-178. Kết luận của câu đó ("không ca nào mở thêm quyền cho ai") khớp số đo.

**Rà chung.** 29 dòng thêm của hai commit và 222 dòng thêm của tệp test: không có thư điện tử, đường dẫn của máy phát triển, mật khẩu, tên mô hình, hay chữ nói người dùng đã đồng ý điều gì. So với hai cột tên đơn vị và tên đăng nhập của tệp danh sách thật (chỉ đếm, không in): các dòng thêm không khớp tên nào. Tên miền trong các dòng thêm: chỉ tên miền trang tài liệu của Microsoft, nằm ở bảng nguồn là nơi vốn liệt kê địa chỉ nguồn, và hai dạng ví dụ `tailNNNN.ts.net`, `tailnet-NNNN.ts.net`. Đếm dấu "chưa xác minh": cách A 17, cách B 11, tệp chọn cách 2, bảng kiểm trước khi chạy chính thức 1, bảng nguồn 17 dòng; khớp số Leader giao. Chữ "Leader" chỉ còn trong `ARCHITECTURE.md` và `GIAO-DIEN.md`, là tài liệu nội bộ của đội.

**Ghi chú INFO của lượt này (không tính vào trạng thái).**

- **INFO-176 (`ops-docs`).** Bản B còn ba chỗ bảo chạy một lệnh Tailscale bằng tên gọi tắt, không trỏ về lệnh đầy đủ: dòng 295 ("Sau khi tắt, kiểm lại bằng `funnel status`"), dòng 333 ("kiểm `funnel status`") và dòng 337 ("chạy lại `funnel --bg 3005`"). Lượt sửa INFO-165 mới trỏ rõ ở mục 8.2 bước 4. Người gõ nguyên tên gọi tắt vào Command Prompt thì lệnh không chạy, vì `funnel` không phải tên chương trình (suy luận; chưa thử trên Windows). Câu đề nghị, đã thử trong bản chép (29 tệp test có đọc tài liệu và quét kho đều đạt; số dấu "chưa xác minh" của bản B vẫn là 11):
  - Dòng 295: "Sau khi tắt, kiểm lại bằng lệnh `funnel status` ở Phần 6 bước 3. Địa chỉ không còn mở được từ điện thoại."
  - Dòng 333, ô "Làm gì": "Kiểm `chay.bat` còn chạy; kiểm `funnel status` (lệnh ở Phần 6 bước 3); kiểm máy không ngủ"
  - Dòng 337, cuối ô "Làm gì": "nếu vẫn không mở, bấm đúp `chay.bat` và chạy lại lệnh `funnel --bg 3005` ở Phần 6 bước 2"
- **INFO-177 (`ops-docs`).** Dòng 332 của bảng trục trặc mở đầu bằng "Lệnh không chạy, hoặc dòng nhắc của cửa sổ có chữ `PS` ở đầu", còn cách làm chỉ chữa ca PowerShell (đóng cửa sổ, mở Command Prompt, gõ lại). Người đang ở đúng Command Prompt mà lệnh vẫn không chạy thì dòng này đưa họ đi một vòng và không có lối ra. Ca đó có thể xảy ra: chính bản B ghi đường dẫn tệp `.exe` trên Windows chưa xác minh (dòng 189). Câu đề nghị cho ô "Làm gì", đã thử trong bản chép cùng ba câu trên: "Nếu dòng nhắc có chữ `PS`: đóng cửa sổ đó; mở **Command Prompt** theo Phần 4.4 bước 1; gõ lại lệnh. Nếu đã ở Command Prompt mà lệnh vẫn không chạy: chụp màn hình gửi người hỗ trợ. (Chưa thử trên Windows thật.)"
- **INFO-178 (Leader).** `ARCHITECTURE.md` điểm 33, câu nêu lý do dồn INFO-169 và INFO-170 sang lượt riêng, có hai chỗ viết rộng hơn điều đã đo. (1) Câu ghi ba bản hướng dẫn bảo ghi "chỉ tên miền, không kèm cổng, không dấu chấm cuối". Ba bản có bảo chỉ ghi tên, không ghi `https://`, dấu `/` hay cổng; không bản nào nhắc dấu chấm cuối (người kiểm tìm chữ "dấu chấm" trong bảy tệp của thư mục hướng dẫn đưa lên Internet và trong `.env.example`: không có). (2) Câu ghi "Ở các ca đó máy chủ hoặc không khởi động, hoặc từ chối yêu cầu". Ca thứ ba của INFO-170 không thuộc hai dạng đó. Đo lại trên bản dựng của `977d3fd`: ghi thêm `localhost` vào danh sách thì máy chủ lên, cửa sổ in thêm dòng `  https://localhost`, và yêu cầu mang tên `localhost` được nhận. Hai ca kia đúng như câu ghi: tên có dấu chấm cuối và mục `:0443` được nhận lúc khởi động, rồi chính tên đúng bị từ chối mã 400. Kết luận "không ca nào mở thêm quyền cho ai" vẫn khớp số đo: máy chủ chỉ nghe ở `127.0.0.1`, và tên được nhận thêm là tên do chính người ghi tệp `.env` đưa vào. Đề nghị sửa khi làm lượt riêng đó: bỏ vế "không dấu chấm cuối", và viết "máy chủ hoặc không khởi động, hoặc từ chối chính tên đúng, hoặc (ca ghi thêm `localhost`) in thêm một dòng địa chỉ".

**Tình trạng các ghi chú của 7.18 ở `977d3fd`.** Đã sửa: INFO-163 đến INFO-168, INFO-172, INFO-174 (C3). Chưa sửa, theo quyết định ở điểm 33: INFO-169 và INFO-170, dồn vào lượt riêng cùng INFO-162; lượt này không làm. Biết mà giữ: INFO-171 (điểm 33 đã sửa lại điều ghi ở điểm 32 theo số đo) và INFO-173. INFO-175 là bài học của người kiểm, đã áp dụng ở C1.

**Test ở lượt này.**

- Trước khi sửa test, trên bản sạch của `977d3fd`: 29 tệp test có đọc tài liệu và quét kho, 1.317 test, đạt hết. Tức lượt sửa tài liệu không làm hỏng test nào.
- `tests/dot7-huong-dan-cach-b.test.ts` (26 test thành 35). Năm test cho D12-01: phép thử của chính luật (câu cũ "Mở Command Prompt hoặc PowerShell" bị bắt, câu cấm và câu giải thích thì không); luật quét mọi tệp hướng dẫn (dòng lệnh nào bắt đầu bằng đường dẫn Windows đặt trong dấu nháy kép cũng phải đứng sau chỉ dẫn mở Command Prompt trong cùng mục, và mục đó không được cho phép PowerShell); bản B không có câu cho phép PowerShell ngoài dòng trục trặc tả ca gõ nhầm; mục 4.4 bước 1, Phần 6 bước 1, mục 8.2 bước 4 và Phần 9 nêu đúng cửa sổ; bảng nguồn ghi đúng mức. Bốn test cho các chỗ sửa theo ghi chú: INFO-163 và INFO-164; INFO-165 (so với tệp lệnh gỡ); INFO-166 và INFO-168; INFO-174 (không tệp nào cho người dùng còn chữ "Leader").
- Nới một phép so cũ của chính người kiểm, ghi thật: test về cổng của lệnh mở đường hầm trước đây đòi chữ `funnel --bg <cổng>` có ít nhất hai lần trong bản B, tức buộc bản B giữ một chỗ gọi tắt. Nay chỉ đòi ít nhất một lần; mọi lần vẫn phải dùng cổng của bản thử, và khối lệnh vẫn bị ghim đúng một dòng. Lý do: để cách sửa INFO-176 không bị test này ép.
- **Thử đột biến** trên bản chép: 17 phép đổi, mỗi phép đều làm ít nhất một test mới đỏ. Đặt lại bản B và bảng nguồn của `d6e3152` thì 7 test đỏ. Từng chỗ một: trả chữ "hoặc PowerShell" ở mục 4.4; đổi Phần 6 bước 1 thành mở PowerShell; bỏ chỉ dẫn ở Phần 9; bỏ dòng trục trặc; thêm "hoặc PowerShell" vào bảng nguồn; đổi mức của dòng nguồn Microsoft thành khớp hẳn; thêm vào cách A một lệnh có đường dẫn trong dấu nháy ở mục dùng PowerShell; trả câu "làm lại bước này"; trả điều kiện cũ của mục "Theo dõi"; bỏ cảnh báo ở 8.3; trả dạng gọi tắt ở 8.2; bỏ nhánh `Usage`; trả "523 đến 529"; trả chữ "Leader"; bỏ cách mở Command Prompt; bỏ cả bước 1 lẫn chữ Command Prompt ở mục 4.4.
- `npm run typecheck`: mã 0.
- **Trọn bộ**, trên bản sạch của `977d3fd` cộng tệp test đã sửa: 90 tệp, **2.830 test: 2.830 đạt, 0 hỏng, 0 test bị bỏ qua**, mã thoát 0, một lượt 738 giây. Lượt 7.18 có 2.821 test; lượt này thêm 9. Mã không đổi nên lượt chạy này không bắt buộc; người kiểm chạy để có số đo thật cho cây hiện tại.
- 29 tệp test có đọc tài liệu và quét kho chạy lại trên cây có báo cáo này: 1.326 test, đạt hết.

**Chưa kiểm được ở lượt này (ghi thật).**

1. Windows thật, Command Prompt thật, PowerShell thật: không có trong máy thử. Mọi điều về chỗ gõ lệnh dựa trên trang của Microsoft, chưa chạy.
2. Cách mở Command Prompt từng bước và tên tiếng Việt của nó: không có trang chính thức để đối chiếu, không có Windows để thử.
3. Tailscale thật: lệnh `tailscale cert`, Funnel, trang quản lý.
4. Đăng nhập, ba giới hạn đăng nhập, nhật ký: lượt này không đo lại vì mã và các câu liên quan không đổi; dựa vào số đo ở 7.18.
5. Lượt đồng hồ dời của INFO-162 cùng INFO-169, INFO-170: Leader dồn vào lượt riêng, lượt này không làm.
6. `npm audit` không chạy lại; `package-lock.json` không đổi từ `3d27b80`.

**Mã băm** (cách tính như 7.12). Ở `977d3fd`: cây `src` (286 tệp) `74f9e7d72af5`; cây `app` (13 tệp) `5602d1f5870b`; cả hai như ở `e1709f6`.

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | `977d3fd` | 341 | `8c7d4b3659bb` |
| `docs/dua-len-internet/nguon.md` | `977d3fd` | 126 | `b0b177a314f1` |
| `README.md` | `977d3fd` | 123 | `fda5ef033e80` |
| `docs/HUONG-DAN-DUNG-THU-DOT-6.md` | `977d3fd` | 313 | `fd59e00dd54f` |
| `ARCHITECTURE.md` | `977d3fd` | 2.685 | `b4e1caeaf850` |
| `docs/dua-len-internet/A-may-chu-thue-mien-phi.md` | `977d3fd`, không đổi | 594 | `d50ed1c4d7e8` |
| `docs/dua-len-internet/C-van-phong-tinh-uy.md` | `977d3fd`, không đổi | 214 | `f4760e627998` |
| `.env.example` | `977d3fd`, không đổi | 134 | `a125ab973413` |
| `tests/dot7-huong-dan-cach-b.test.ts` | lượt này (sửa) | 799 | `9c4cd9aa90e1` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi một tệp trong `tests/` (tệp sửa) và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Mọi bản chép, bản dựng, cơ sở dữ liệu nháp và các tệp tải về nằm trong thư mục tạm ngoài kho; thư mục `du-lieu`, `sao-luu`, `dist` của kho không bị ghi gì. Máy chủ thử chỉ chạy ở cổng 3110 và do người kiểm tự tắt theo đúng tiến trình mình mở; không đụng cổng 3104. Cơ sở dữ liệu nháp của máy chủ thử không có tài khoản nào, nên không có mật khẩu tạm nào được tạo hay hiện ra. Báo cáo này không ghi mật khẩu nào. Thư mục tạm được dọn khi xong.

## 7.20 Soát lượt sửa nhỏ ở `aecb1c1` (mã: K4 trong `src/models/env.ts`; tài liệu: cách B) và lượt chạy test với đồng hồ dời (INFO-162)

Theo yêu cầu của Leader. Theo `ARCHITECTURE.md` mục 22.10 điểm 34, gói đã giao cho người dùng dựng từ `e8309fd` (là `977d3fd` cộng báo cáo 7.19 và một tệp test của người kiểm; người kiểm đã so: hai tệp đó ở `e8309fd` giống từng byte bản mình ghi). Sau `e8309fd` có hai commit: `e4caa66` chỉ sửa `ARCHITECTURE.md` (sửa một câu ở điểm 33 của mục 22.10, thêm điểm 34; 9 dòng thêm, 1 dòng bỏ); `aecb1c1` sửa một tệp mã, `src/models/env.ts` (K4; 14 dòng thêm, 2 dòng bỏ), và hướng dẫn cách B (7 dòng đổi). Quyết định của Leader cho lượt này nằm ở điểm 34; người kiểm đã đọc trọn điểm đó trước khi soát. Mục 7.19 giữ nguyên là kết quả của thời điểm đó.

**Kết luận của lượt.** Đạt (`PASSED`). K4 làm đúng điểm 34 mục (a), (b), (c), đo trên máy chủ thật: mười mục nêu trong lời giao việc đều bị từ chối ngay lúc khởi động, tám mục phải nhận vẫn được nhận, mục kèm `:443` vẫn ra câu riêng về cổng 443; chữ của sáu câu báo không đổi; mục in lại chỉ còn ký tự ASCII in được, không quá 80 ký tự, khung câu báo không còn dòng giả; mục dài tới mười triệu ký tự không làm phép kiểm chậm; chế độ Internet tắt thì đầu ra như bản trước. Hướng dẫn cách B sửa đúng từng chữ theo câu người kiểm đề nghị ở 7.19 (INFO-176, INFO-177), cộng ba dòng sửa thêm cùng ý. Câu đã sửa ở điểm 33 và điểm 34 khớp số đo, trừ một vế ở điểm 34 mục (c) nói rộng hơn tài liệu (INFO-180). Lượt chạy test với đồng hồ dời (bốn mốc, từ 05/04/2027 đến 29/02/2028): không lộ lỗi nào của mã; hai test phụ thuộc ngày thật đã sửa; một test đỏ chỉ do giới hạn của cách dời đồng hồ. Không có phát hiện mới từ mức Thấp trở lên. Có ba ghi chú mới (INFO-179 đến INFO-181), không tính vào trạng thái. Giới hạn của kết luận, ghi thật: vẫn chưa ai chạy trên Windows, Command Prompt, PowerShell hay Tailscale thật; lượt đồng hồ dời chỉ dời đồng hồ của Node, không dời đồng hồ của SQLite và của hệ điều hành, và chỉ thử bốn ngày.

**Phạm vi.**

- Mã: `src/models/env.ts`, hàm `loiCheDoInternet` và hàm mới `dungDangMucHost` (dòng 139 đến 147 và 162 đến 173). Ngoài tệp này, `git diff` giữa `e8309fd` và `aecb1c1` không có tệp mã nào khác.
- Tài liệu: `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` (bảy dòng: 295, 330 đến 334, 337); `ARCHITECTURE.md` điểm 33 và điểm 34 (chỉ đọc và đối chiếu).
- Lượt chạy trọn bộ test với đồng hồ dời, theo INFO-162 của 7.17.
- Không soát lại phần không đổi. Hệ thống cũ ở gốc kho: không kiểm, không sửa.

**Cách làm.** Các bản chép của `aecb1c1` và của `e8309fd` nằm trong thư mục tạm ngoài kho. Một bản dựng (`npm run build`, mã 0) chạy máy chủ thật bằng `node dist/server/index.js` ở cổng 3110, cơ sở dữ liệu nháp đã qua mọi migration và không có tài khoản nào. Với mỗi giá trị `ALLOWED_HOSTS`: bật máy chủ, chờ tới khi in dòng "Hệ thống đã chạy" hoặc tới khi thoát; nếu chạy thì gửi yêu cầu tới `/api/auth/me` với tiêu đề Host là từng mục (mã 401 là đã qua phép kiểm tên máy) và với một tên lạ (mã 400), rồi tắt đúng tiến trình đó. Giá trị đưa vào bằng biến môi trường (105 lượt bật) và bằng tệp `.env` của bản chép (19 lượt bật, gồm cả sáu lượt với mục rất dài của A4). So trước và sau: chạy máy chủ của hai mốc bằng cùng một cách (từ mã nguồn, cùng biến môi trường) rồi so đầu ra. Người kiểm tự đo, không dùng số của người sửa.

**A1. Đối chiếu mã với điểm 34.**

- (a) Dòng 165: lấy 80 đơn vị mã đầu của mục rồi thay mọi đơn vị mã nằm ngoài khoảng `0x20` đến `0x7E` bằng dấu `?`. Đúng điểm 34. Phép thay không có cờ Unicode nên xét từng đơn vị mã: một emoji (hai đơn vị mã) thành hai dấu `?`.
- (b) Dòng 140, 141, 146: mục là các nhãn nối nhau bằng một dấu chấm; nhãn gồm chữ `a` đến `z`, chữ số, dấu gạch ngang, không bắt đầu và không kết thúc bằng gạch ngang; có thể kèm dấu hai chấm và số cổng một đến năm chữ số không bắt đầu bằng số 0, không quá 65535. Đúng điểm 34. Nhánh `:443` (dòng 169) chỉ xét khi mục đã đúng dạng.
- (c) Không có dòng mã nào loại mục `localhost`. Đúng điểm 34.
- Chữ của các câu báo: so hai mốc bằng cách gọi hàm với cùng đầu vào chỉ gồm ký tự ASCII in được (chín câu, đủ sáu loại câu): giống nhau từng ký tự. Trong `git diff`, dòng đổi duy nhất của câu báo là chỗ điền mục in lại.
- Chỉ áp ở chế độ Internet: dòng 156 trả về ngay khi chế độ này tắt, đứng trước mọi phép kiểm mới.

**A2. Đo trên máy chủ thật.** Mọi lượt bị từ chối (84 lượt) đều thoát mã 1, không in gì ra đầu ra chuẩn, khung còn đủ dòng đầu và dòng cuối; 83 lượt in đúng ba dòng, một lượt có ba mục sai in năm dòng (mỗi mục sai một dòng). Mọi lượt được nhận (40 lượt) đều trả 400 cho tên lạ; 39 lượt trả 401 cho mọi tên trong danh sách; ở lượt còn lại, mục là một tên đúng dạng dài 100.001 ký tự (A4), yêu cầu mang tiêu đề Host dài như vậy bị ngắt kết nối trước khi tới phép kiểm tên máy, nên không có mã trả về.

| Nhóm | Giá trị `ALLOWED_HOSTS` | Kết quả ở `aecb1c1` |
|---|---|---|
| Phải từ chối (lời giao việc) | `ten.`, `.ten`, `a..b`, `-a.b`, `a-.b`, `ten:0443`, `ten:0`, `ten:70000`, `ten:65536`, `ten:` | Cả mười: không khởi động, câu "ghi sai dạng", in lại đúng mục |
| Phải nhận (lời giao việc) | `nq04.vi-du.vn`, một tên dạng `<ten-may>.<ten-mang>.ts.net`, `localhost`, `localhost:3005`, `127.0.0.1`, `127.0.0.1:3005`, `ten:8443`, `ten:65535` | Cả tám: chạy; Host đúng mục trả 401 |
| Cổng 443 | `ten:443`; `a:443,b` | Không khởi động, câu riêng về cổng 443 |
| Biên của cổng, nhận | `ten:1`, `ten:9`, `ten:10`, `ten:65534`, `ten:4430`, `ten:1443`, `ten:44300` | Chạy |
| Biên của cổng, từ chối | `ten:00`, `ten:01`, `ten:065535`, `ten:99999`, `ten:100000`, `ten: 443`, `ten:+80`, `ten:-1`, `ten:8e1`, `ten:0x50`, cổng viết bằng chữ số toàn chiều rộng, `ten:80:80`, `ten::80`, `:80`, `ten.:80`, `ten:80.` | Không khởi động, câu "ghi sai dạng" |
| Biên của nhãn, nhận | `a`, `1`, `0`, `a-b`, `a--b`, tên có nhãn bắt đầu bằng `xn--`, `1.2.3.4`, `999.999.999.999`, nhãn dài 64 ký tự, tên dài 322 ký tự, tên viết hoa (được đổi về chữ thường) | Chạy |
| Biên của nhãn, từ chối | `a.b-`, `a.-b`, `-`, `.`, `..`, `a.`, `a.b.`, `a_b`, `[::1]`, `[2001:db8::1]:8443`, tên có ký tự rộng bằng không ở cuối, tên dùng dấu chấm toàn chiều rộng | Không khởi động, câu "ghi sai dạng" |
| Nhiều mục | `ten,`; `ten,,ten2`; `,ten`; mục có khoảng trắng hai đầu | Chạy; mục rỗng bị bỏ như trước |
| Nhiều mục, có mục sai | `ten.,ten`; `a:443,b.,c*` | Không khởi động; mỗi mục sai một dòng, mục đúng không bị nêu |
| `localhost` trong danh sách | `ten,localhost`; `ten,localhost:3110` (cổng đang chạy); `ten,localhost:3004` (cổng khác) | Chạy; hai ca đầu in thêm dòng `  https://localhost` (hoặc kèm cổng) và câu ngắn `Mọi địa chỉ khác đều bị từ chối.`; ca thứ ba in câu dài như thường |

Trước K4, ở `e8309fd`, đo lại sáu mục nêu ở điểm 34 mục (b) (`ten.`, `.ten`, `a..b`, `ten:0443`, `ten:0`, `ten:70000`): cả sáu đều khởi động được, rồi máy chủ trả 400 cho chính tên đúng (`ten`, hoặc `a.b`). Ở `aecb1c1` cả sáu không khởi động. Khớp câu "Hệ quả" của điểm 34.

Hai điều quan sát ở biên, đúng với điểm 34 (điểm này không đặt giới hạn độ dài): phép kiểm không xét độ dài nhãn hay độ dài cả tên và nhận nhãn toàn chữ số; ký tự Kelvin (U+212A) thành chữ `k` ở bước đổi về chữ thường có từ trước, nên tên chứa ký tự đó được nhận như tên viết bằng chữ `k`. Xem INFO-179.

**A3. Mục in lại trong câu "ghi sai dạng".** Đo trên máy chủ thật, bằng biến môi trường và bằng tệp `.env` (giá trị đặt trong dấu nháy kép, có dấu xuống dòng thật và dấu xuống dòng viết dạng thoát). Ở mọi ca, phần in lại chỉ gồm ký tự trong khoảng `0x20` đến `0x7E`, không quá 80 ký tự, và cả câu nằm trên một dòng.

| Mục có | Phần in lại đo được |
|---|---|
| Dấu xuống dòng kèm hai dòng giả "Hệ thống đã chạy" và "Trên máy này" | Một dòng duy nhất, 80 ký tự; dấu xuống dòng và chữ có dấu đều thành `?`; khung ba dòng |
| Dấu về đầu dòng kèm dấu xuống dòng, kèm chữ của dòng cuối khung | Một dòng; khung ba dòng, dòng cuối thật vẫn là dòng cuối |
| ESC kèm lệnh xóa màn hình; ESC kèm lệnh đổi tiêu đề cửa sổ và ký tự chuông | `a?[2j?[hb`; `a?]0;tieu de gia?b` |
| Tab; tab dọc, sang trang, lùi, DEL; hai ký tự điều khiển vùng C1 | Mỗi ký tự thành một dấu `?` |
| Chữ có dấu (`tên-miền.vi-du.vn`) | `t?n-mi?n.vi-du.vn` |
| Dấu tách dòng và tách đoạn của Unicode (U+2028, U+2029) | `a?b?c` |
| Ký tự đổi chiều chữ (U+202E, U+2066, U+2069, U+200F) | `a?b?c?d?e` |
| Emoji (U+1F600) đứng ở vị trí 80 và 81 | 79 chữ `a` rồi một dấu `?`; nửa sau của emoji bị cắt, không lọt ký tự lẻ nào |
| Emoji đứng ở vị trí 79 và 80 | 78 chữ `a` rồi hai dấu `?` |
| 50 emoji liền nhau | 80 dấu `?` |
| Dấu xuống dòng ở vị trí 81 | 80 chữ `a`; dấu xuống dòng bị cắt |
| Dấu nháy kép và chữ ASCII (ví dụ một câu chỉ dẫn giả viết không dấu) | In nguyên, đã đổi về chữ thường, trên cùng dòng đó (INFO-179) |

Câu về cổng 443 in lại mục không qua bước thay ký tự, nhưng chỉ tới được khi mục đã đúng dạng, tức chỉ gồm chữ thường, chữ số, dấu chấm, gạch ngang, dấu hai chấm. Hai dòng máy chủ in khi đã chạy (`Chế độ Internet: bật. Tên miền cho phép:` và các dòng `  https://`) cũng chỉ in mục đã đúng dạng.

**A4. Mục rất dài.** Gọi thẳng hàm của mã nguồn với 13 dạng mục, mỗi dạng ở ba cỡ. Thời gian lớn nhất đo được: cỡ 100.000 ký tự: 2,1 mili giây; cỡ một triệu: 5,8 mili giây; cỡ mười triệu: 67,4 mili giây. Thời gian tăng đều theo độ dài, không có ca nào tăng vọt, không ca nào ném lỗi. Các dạng: một nhãn dài; nhiều nhãn; nhãn có gạch ngang (ba dạng đúng); gần đúng rồi sai ở cuối bằng dấu `!`, dấu chấm cuối, gạch ngang cuối, cổng `0443`, cổng `70000`; toàn gạch ngang sau một chữ; toàn dấu chấm; nhãn `aa-aa` lặp rồi một gạch ngang; nhiều nhãn rồi `:443`. Trên máy chủ thật, qua tệp `.env`: mục sai dạng dài 100.002, 100.001, 100.006, 1.000.002 và 9.600.001 ký tự bị từ chối sau 419 đến 578 mili giây, trong khi mục sai dạng ngắn mất 376 đến 461 mili giây ở cùng lượt đo (máy thử khi đó còn chạy ba bộ test của mục D). Mục đúng dạng dài 100.001 ký tự được nhận, máy chủ chạy sau 706 mili giây. Câu báo dài 216 ký tự (câu cổng 443: 188) dù mục dài bao nhiêu. Kết luận: biểu thức mới không làm máy chủ khởi động chậm bất thường.

**A5. Chế độ Internet tắt.** Chạy máy chủ của `e8309fd` và của `aecb1c1` với cùng biến môi trường, năm cấu hình: một cấu hình không đặt gì, bốn cấu hình có mục mà chế độ Internet sẽ từ chối (`ten.`, `a:0443`, `*`, `.ten`, `-a.b`, `ten:70000`, mục có dấu xuống dòng và chữ có dấu), trong đó một cấu hình đặt thêm `HOST=0.0.0.0`, `TRUST_PROXY=0`, `COOKIE_SECURE=false`. Cả năm: hai mốc cùng khởi động, cùng mã thoát. Bốn cấu hình tắt nhật ký: đầu ra chuẩn và đầu ra lỗi giống nhau từng byte (328 byte và 0 byte), sáu yêu cầu thử với sáu tiêu đề Host cho cùng mã trả về và cùng thân. Cấu hình để mức nhật ký mặc định: cùng 1.636 byte, chỉ khác mã số yêu cầu (sinh ngẫu nhiên) và thời gian trả lời trong dòng nhật ký.

**A6. Ví dụ trong tài liệu và tệp cài.**

- Giá trị cụ thể đứng sau `ALLOWED_HOSTS=` trong `README.md`, `.env.example` và 20 tệp dưới `docs/`: `nq04.vi-du.vn`; `localhost:3004,192.168.1.10:3004` (`docs/HUONG-DAN-CAI-DAT.md` dòng 411); chỗ điền `<ten-may>.<ten-mang>.ts.net` của cách B (tên ví dụ `nq04.vi-du.vn` còn đứng trong bảng của cách C, dòng 93). Hai giá trị đầu được phép kiểm mới nhận. Chỗ điền, nếu thay bằng tên thật đúng dạng thì được nhận; nếu chép nguyên cả dấu ngoặc nhọn thì máy chủ dừng ngay với câu "ghi sai dạng" (trước K4 cũng vậy).
- Tệp cài máy chủ `scripts/may-chu/cai-may-chu.sh` ghi tên miền người cài gõ vào dòng `ALLOWED_HOSTS` sau khi so với mẫu `MAU_TEN_MIEN` (dòng 21). Mẫu đó chặt hơn phép kiểm mới ở mọi điểm (nhãn không bắt đầu hay kết thúc bằng gạch ngang, nhãn cuối chỉ gồm chữ, không kèm cổng), nên tên nào tệp cài nhận thì máy chủ cũng nhận. Đã canh bằng test.
- Các câu nói về phép kiểm trong tài liệu cho người dùng: cách A dòng 211; cách B dòng 174, 175, 205, 325, 326; cách C dòng 93; bảng kiểm dòng 15; `.env.example` dòng 26 đến 29 và 66 đến 69. Không câu nào nay thành sai. Câu của cách C "Chế độ Internet không nhận địa chỉ IPv6 trong ngoặc vuông hay tên có dấu gạch dưới" vẫn đúng (đo ở A2). Cách B trích câu báo với chỗ điền `"<mục>"`; câu máy chủ in vẫn khớp phần trích khi thay mục in lại bằng chỗ điền đó.
- `ARCHITECTURE.md` điểm 32 còn ghi biểu thức cũ của K2b; đó là ghi chép của lượt ấy, điểm 34 mục (b) đã nói rõ phép kiểm nay chặt hơn.

**A7. Ba test đỏ ở `aecb1c1` và test canh mới.** Chạy trọn bộ trên `aecb1c1` với test chưa đổi, đồng hồ thật: 90 tệp, 2.830 test, 2.827 đạt, 3 hỏng. Người kiểm tự xác nhận lý do của từng test:

| Test | Vì sao đỏ | Sửa thế nào (không nới ý nghĩa) |
|---|---|---|
| `tests/dot7-che-do-internet.test.ts`, test K2b "in lại đúng mục đó" | Test ghim rằng mục có dấu tab và mục có chữ có dấu được in lại nguyên; K4 (a) chủ ý in hai loại ký tự đó thành `?` | Hàm tính câu mong đợi của test nay tự tính theo từng đơn vị mã (không dùng lại biểu thức của mã); thêm năm câu ghim bằng chữ viết sẵn: ba mục chỉ gồm ASCII in được vẫn in nguyên, mục có tab và mục có chữ có dấu in với `?` |
| Cùng tệp, test "mục có dấu xuống dòng (chèn dòng giả)" | Test ghim rằng dòng thứ hai bị gãy ngay sau `a.vi-du.vn`; nay cả câu nằm trên một dòng | Giữ mọi điều cũ (không khởi động, mã 1, không in ra đầu ra chuẩn, dòng đầu và dòng cuối của khung); thêm: khung đúng ba dòng, dòng giữa ghim bằng chữ viết sẵn, không dòng nào là dòng giả |
| `tests/dot7-huong-dan-cach-b.test.ts`, test bảng "Nếu cấu hình còn thiếu" | Test tạo câu sai dạng từ mục `<mục>`; chữ có dấu trong mục đó nay in thành `?` nên câu thật không còn khớp chỗ điền của cách B | Câu sai dạng nay tạo từ một mục sai dạng chỉ gồm ASCII in được rồi thay mục in lại bằng chỗ điền, cùng cách với câu cổng 443; thêm một câu ghim rằng mục `<mục>` in thành `<m?c>`. Điều test canh không đổi: phần cách B trích phải là phần đầu nguyên văn của câu máy chủ in |

Test canh thêm cho K4 (10 test mới trong `tests/dot7-che-do-internet.test.ts`, và một test cũ mở rộng): 32 mục phải từ chối và 17 mục phải nhận, gọi thẳng hàm; bảng 14 ca của mục in lại, mỗi ca ghim bằng chữ viết sẵn; 13 dạng mục dài một triệu ký tự, mỗi dạng phải xong dưới 2.000 mili giây (đo thật dưới 10 mili giây; mốc này để bắt biểu thức quay lui theo cấp số nhân, không để đo tốc độ máy); bốn ca trên máy chủ thật (dấu chấm cuối, cổng `0443`, cổng 65536 cùng nhãn bắt đầu bằng gạch ngang, mục có ESC, tab và chữ có dấu); mọi ví dụ `ALLOWED_HOSTS` của tài liệu được nhận; tên miền tệp cài nhận thì máy chủ nhận (mẫu của tệp cài ghim nguyên văn). Test cũ "chỉ áp ở chế độ Internet" nay thử thêm 32 mục trên: chế độ Internet tắt thì không mục nào bị báo.

Thử đột biến, làm trên bản chép ngoài kho rồi trả về bản gốc (đã so byte): 13 bản đột biến của `src/models/env.ts`, mỗi bản một thay đổi: trả phép kiểm cũ; bỏ bước thay ký tự; bỏ giới hạn 65535; nhận số 0 đứng đầu cổng; giữ ký tự DEL; nhãn được bắt đầu bằng gạch ngang; cắt ở 120 thay cho 80; áp phép kiểm cả khi chế độ Internet tắt; chỉ thay dấu xuống dòng; cho dấu chấm cuối; nhận cổng 0; biểu thức lồng nhau; đổi một chữ của câu báo. Cả 13 đều bị bắt: 12 bản làm từ 1 đến 13 test đỏ; bản "biểu thức lồng nhau" làm lượt chạy test không xong trong 150 giây (bình thường vài giây).

**B. Hướng dẫn cách B: INFO-176 và INFO-177.**

- Bốn câu người kiểm đề nghị ở 7.19 có trong bản B đúng từng chữ: dòng 295 (Phần 9), dòng 333 và dòng 337 (bảng trục trặc) cho INFO-176; dòng 332 cho INFO-177, nay có hai vế: dòng nhắc có chữ `PS` thì mở Command Prompt rồi gõ lại; đã ở Command Prompt mà lệnh vẫn không chạy thì chụp màn hình gửi người hỗ trợ.
- Ba dòng sửa thêm (330, 331, 334) cùng ý: chỗ gọi tắt `funnel status` nay kèm "Phần 6 bước 3".
- Đi khô Phần 9: dòng 283 nêu cửa sổ (Command Prompt, như Phần 6 bước 1); hai lệnh tắt viết đủ (dòng 286, 292); dòng 295 trỏ về Phần 6 bước 3, là nơi có lệnh đủ (dòng 200), dưới bước 1 nêu cửa sổ (dòng 188).
- Đi khô bảng "Khi gặp trục trặc" (dòng 324 đến 337): mọi dòng nhắc lệnh đường hầm (330, 331, 333, 334, 337) đều ghi chỗ có lệnh đủ; Phần 6 bước 2 có lệnh mở (dòng 192), bước 3 có lệnh xem trạng thái (dòng 200), bước 1 nêu cửa sổ. Dòng 332 xử lý ca gõ nhầm cửa sổ và có lối ra cho ca còn lại.
- Ngoài Phần 6, còn một chỗ gọi tắt `funnel status` không kèm chỗ trỏ: dòng 275, trong mục 8.4 (INFO-181). Dòng 209 cũng gọi tắt nhưng nằm trong chính Phần 6, ngay dưới lệnh đủ.
- Số dấu "chưa xác minh" của bản B: 11, như trước.
- Test của 7.19 ghim các ô của dòng 332 vẫn đạt; đã thêm ghim cho vế thứ hai và một luật mới cho chỗ gọi tắt (xem "Test ở lượt này").

**C. `ARCHITECTURE.md` điểm 33 và điểm 34.**

- Điểm 33, câu đã sửa theo INFO-178: vế "không dấu chấm cuối" đã bỏ; ba hệ quả nay tách riêng (không khởi động, từ chối chính tên đúng, in thêm một dòng địa chỉ ở ca `localhost`). Khớp số đo của 7.19 và của lượt này.
- Điểm 34, các câu về gói đã giao, về INFO-176 và INFO-177, về K4 mục (a), (b): khớp mã và số đo (A1 đến A5). Câu "Không đổi một chữ nào của các câu báo": đúng (A1).
- Điểm 34 mục (c): vế "mục `localhost` trong danh sách vẫn được nhận và cửa sổ in dòng `  https://localhost`" đúng (A2). Vế "không bản hướng dẫn nào bảo thêm" nói rộng hơn tài liệu; xem INFO-180.

**D. Lượt chạy test với đồng hồ dời (INFO-162).**

Cách làm. Một mô-đun nạp trước, đặt trong thư mục tạm ngoài kho, được nạp vào mọi tiến trình Node qua biến môi trường `NODE_OPTIONS` (tùy chọn `--require`). Mô-đun thay `Date` toàn cục: `new Date()` không tham số và `Date.now()` cộng thêm một độ lệch cố định, tính bằng số ngày tròn, lấy từ một biến môi trường; `new Date(giá trị)`, `Date.parse`, `Date.UTC` và phép `instanceof` giữ nguyên. Đã thử trước khi chạy: tiến trình con và luồng phụ của Node cũng nhận độ lệch; tệp chuẩn bị của bộ test không xóa biến `NODE_OPTIONS`. Không cài thêm gì, không sửa mã của kho.

Giới hạn của cách làm (đo từng điều):

- Đồng hồ bên trong SQLite (`datetime('now')`, `CURRENT_TIMESTAMP`) không dời. Mã trong `src` và `scripts` không gọi hai thứ này. Bốn tệp migration có đặt `DEFAULT CURRENT_TIMESTAMP` cho cột (16 dòng); khi ghi qua Prisma thì giá trị do Prisma điền và dời theo (điều thứ năm dưới đây), nên mặc định đó không được dùng tới.
- Bộ máy migration của Prisma ghi cột `started_at` theo giờ thật (đo: giá trị rơi vào ngày 01/01/2027 trong khi `Date` của tiến trình là 01/08/2027).
- Thời điểm sửa tệp do hệ điều hành ghi không dời. Tiêu đề `Date` mà máy chủ HTTP của Node tự gắn không dời.
- Bộ hẹn giờ và phép đo khoảng thời gian không đổi (đúng mong muốn).
- Cột `@default(now())` và `@updatedAt` của Prisma thì dời theo (đo bằng một dòng thử trong cơ sở dữ liệu nháp).
- Độ lệch là số ngày tròn nên giờ trong ngày vẫn là giờ thật (khoảng 14 đến 15 giờ, giờ Việt Nam). Các ca quanh nửa đêm không được thử. Các tệp `.bat` không chạy.

Bảng số:

| Lượt | Đồng hồ của tiến trình | Cây | Tệp | Test | Đỏ | Phân loại các test đỏ |
|---|---|---|---|---|---|---|
| 1 | Thật, 01/01/2027 | `aecb1c1`, test chưa đổi | 90 | 2.830 | 3 | 3 test ghim hành vi trước K4 (A7) |
| 2 | 01/08/2027 (dời 212 ngày) | `aecb1c1`, test chưa đổi | 90 | 2.830 | 6 | 3 test của A7; 2 test phụ thuộc ngày thật; 1 do giới hạn của cách dời |
| 3 | 29/02/2028 (dời 424 ngày) | `aecb1c1`, test chưa đổi | 90 | 2.830 | 6 | Như lượt 2, cùng sáu test |
| 4 | 15/07/2027 (dời 195 ngày), là ngày giả lập của dữ liệu mẫu | `aecb1c1` cộng bốn tệp test đã sửa, bản lúc đó (sau lượt này hai tệp còn được sửa thêm) | 90 | 2.843 | 2 | 1 do giới hạn của cách dời; 1 do tệp test mới của chính người kiểm, không liên quan đồng hồ |
| 5 | 05/04/2027 (dời 94 ngày), là ngày nghiệp vụ các test dùng nhiều nhất | Như lượt 4 | 90 | 2.843 | 2 | Như lượt 4, cùng hai test |
| 6 | Thật, 01/01/2027 | `aecb1c1` cộng bốn tệp test bản cuối | 90 | 2.843 | 0 | Lượt chạy cuối, xem "Test ở lượt này" |

Ba lượt 1 đến 3 chạy cùng lúc, mỗi lượt 970 đến 974 giây; lượt 4 và 5 chạy cùng lúc, mỗi lượt 997 giây.

Phân loại từng test đỏ dưới đồng hồ dời:

| Test | Loại | Căn cứ | Xử lý |
|---|---|---|---|
| `tests/dot3-dong-ho.test.ts`, test "đã đặt NGAY_GIA_LAP" | Test phụ thuộc ngày thật; mã đúng | Hai chỗ. (1) Ngày thật đứng sau ngày đặt 15/07/2027 thì độ lệch là số âm tròn ngày; phép chia lấy dư của số đó cho ra `-0` (số 0 mang dấu âm), và phép so `toBe(0)` coi `-0` khác `0`. Đỏ ở 01/08/2027 và 29/02/2028. (2) Chạy đúng ngày 15/07/2027 thì độ lệch bằng 0 là đúng, nhưng test đòi khác 0; đo bằng test chưa đổi ở mốc 15/07/2027: đỏ | Sửa test: so bằng phép bằng thường; chỉ đòi độ lệch khác 0 khi ngày thật khác ngày đặt |
| `tests/dot3-nhat-ky.test.ts`, test "API: tên hành động tiếng Việt" | Test phụ thuộc ngày thật; mã đúng | Nhật ký ghi thời điểm theo đồng hồ nghiệp vụ (`src/services/audit-service.ts` dòng 60), nhất quán cho mọi dòng. Phần chuẩn bị của test (sáu lượt đăng nhập) chạy theo ngày thật, kịch bản chạy ở ngày nghiệp vụ 05/04/2027 và 25/04/2027; phép thử "mới nhất trước" chỉ đúng khi ngày thật đứng trước 05/04/2027. Đo bằng test chưa đổi: đỏ ở 05/04/2027, 25/04/2027, 15/07/2027, 01/08/2027 và 29/02/2028 | Sửa test: phần chuẩn bị cũng chạy ở một ngày nghiệp vụ cố định, 01/04/2027, đứng trước kịch bản. Phiên đăng nhập tính theo giờ thật nên không bị ảnh hưởng |
| `tests/dot4-migration.test.ts`, test "bị tắt ngay sau khi bắt đầu" | Đỏ chỉ do giới hạn của cách dời đồng hồ | Test chèn một dòng dở với `started_at` lấy từ `Date.now()` (đã dời) rồi đọc bảng theo thứ tự `started_at`; các dòng khác do bộ máy migration ghi theo giờ thật (không dời), nên thứ tự đảo. Trên máy thật hai đồng hồ là một: test xanh ở đồng hồ thật. Mã trong `src` và `scripts` không đọc cột `started_at` | Không sửa. Đỏ ở cả bốn mốc dời |
| `tests/quet-tinh.test.ts`, test "tên miền trong kho chỉ là tên ví dụ" (lượt 4 và 5) | Lỗi của tệp test mới của người kiểm, không liên quan đồng hồ | Bản đầu của test canh K4 dùng vài tên đuôi `.vn` không thuộc `vi-du.vn`; luật quét của kho bắt đúng | Đã đổi các tên đó thành tên ví dụ; chạy lại đạt |

Chạy lại sau khi sửa, với bốn tệp test bản cuối cộng `tests/quet-tinh.test.ts` (5 tệp, 159 test): đạt hết ở cả bốn mốc dời (05/04/2027, 15/07/2027, 01/08/2027, 29/02/2028). Hai tệp sửa vì phụ thuộc ngày (22 test) còn chạy thêm ở mốc 25/04/2027 và ở đồng hồ thật: đạt hết. Ở đồng hồ thật, cả bốn tệp nằm trong lượt chạy trọn bộ cuối: đạt hết.

Kết quả của lượt đồng hồ dời: không lộ lỗi nào của mã. Ngoài hai test đã sửa và một test đỏ do giới hạn cách làm, không test nào khác đổi kết quả ở bốn mốc. INFO-162: đã làm; điều còn lại là các ngày chưa thử (xem "Chưa kiểm được").

**Rà chung.** 30 dòng thêm của hai commit và 306 dòng thêm của bốn tệp test: không có thư điện tử, đường dẫn của máy phát triển, mật khẩu, tên mô hình. Tên đơn vị và tên đăng nhập trong tệp thật của người dùng (chỉ đếm, không in): 0 lần trùng trên các dòng thêm và trên báo cáo này. Tên miền trong các dòng thêm đều là tên ví dụ (luật quét của kho đạt sau khi sửa tệp test). Chữ "Leader": không có trong `README.md` và 20 tệp dưới `docs/`. Số dấu "chưa xác minh": cách A 17, cách B 11, tệp chọn cách 2, bảng kiểm 1, bảng nguồn 17, như trước.

**Ghi chú INFO của lượt này (không tính vào trạng thái).**

| Mã | Ở đâu | Nội dung | Đề nghị |
|---|---|---|---|
| INFO-179 | `src/models/env.ts` dòng 139 đến 173 (`backend`; Leader cân nhắc) | Ba điều còn lại sau K4, không điều nào mở thêm quyền cho ai, điều nào cũng đòi người ghi được tệp `.env`. (1) Mục in lại vẫn giữ dấu nháy kép và chữ ASCII, nên trên cùng một dòng của khung, phần trong dấu nháy có thể trông như một câu chỉ dẫn (đo: mục chứa câu giả viết không dấu được in nguyên, chữ thường). Khung không vỡ, đúng mục tiêu của K4 (a). (2) Câu "ghi sai dạng" giữ nguyên chữ theo điểm 34, nên với ba dạng sai mới (dấu chấm thừa, nhãn bắt đầu hoặc kết thúc bằng gạch ngang, cổng sai) phần chỉ dẫn "không ghi http://, https://, dấu / hay dấu *" không nêu đúng nguyên nhân; người đọc phải tự so mục in lại với ví dụ ở cuối câu. Vẫn tốt hơn trước K4, khi các mục này được nhận rồi máy chủ từ chối chính tên đúng mà không báo gì lúc khởi động. (3) Phép kiểm không xét độ dài nhãn (63) hay độ dài cả tên (253), nhận nhãn toàn chữ số, và mục đúng dạng rất dài được in nguyên ra cửa sổ (đo với 100.001 ký tự) | Không cần sửa ở lượt này. Nếu sau này đổi chữ câu báo thì thêm vào cuối phần chỉ dẫn: "không có dấu chấm ở cuối; nếu kèm cổng thì cổng từ 1 đến 65535", và sửa bảng của cách B (dòng 174, 325) cho khớp |
| INFO-180 | `ARCHITECTURE.md` điểm 34 mục (c) (Leader) | Vế "không bản hướng dẫn nào bảo thêm" đúng với mục `localhost` không kèm cổng và với ba bản hướng dẫn đưa lên Internet. Nhưng `.env.example` (dòng 27, 28) và `docs/HUONG-DAN-CAI-DAT.md` (dòng 411, 412), viết cho cách chạy trong mạng nội bộ, bảo ghi `localhost:3004`. Đo: khi chế độ Internet bật và danh sách có `localhost:<cổng đang chạy>`, cửa sổ cũng in dòng `  https://localhost:<cổng>` và câu ngắn, như với `localhost`. Bản chính đổi sang chế độ Internet mà giữ dòng cấu hình cũ thì gặp ca này. Không mở thêm quyền: mục đó có sẵn trong danh sách do người quản máy ghi | Viết lại câu cuối của mục (c): "Đó là mục người quản máy tự thêm; ba bản hướng dẫn đưa lên Internet không bảo thêm. Riêng `.env.example` và hướng dẫn cài đặt, phần chạy trong mạng nội bộ, bảo ghi `localhost:3004`; bản chính đổi sang chế độ Internet mà giữ mục đó thì cửa sổ cũng in dòng `  https://localhost:3004`." Đã thử câu này trên bản chép: hai tệp test quét kho, 56 test, đạt hết |
| INFO-181 | Cách B dòng 275, mục 8.4 (`ops-docs`) | Gạch đầu dòng về `--bg` còn câu "Vẫn kiểm bằng `funnel status` sau khi khởi động lại máy.", gọi tắt lệnh mà không ghi chỗ có lệnh đủ. Việc đó chính là mục 8.2 bước 4 (dòng 264), bước này có chỗ trỏ và tên cửa sổ, nên người làm theo từng bước không bị kẹt; đây là chỗ cuối cùng cùng loại với INFO-176 | Viết lại câu đó: "Vẫn kiểm bằng lệnh `funnel status` (Phần 6 bước 3) sau khi khởi động lại máy, như ở mục 8.2 bước 4." Đã thử câu này trên bản chép, với tệp test bản cuối: 30 tệp test đọc tài liệu và quét kho, 1.348 test, đạt hết; số dấu "chưa xác minh" của bản B vẫn 11 |

**Tình trạng các ghi chú trước ở `aecb1c1`.** INFO-169 (mục in lại làm vỡ khung): đã sửa bằng K4 (a), đo đạt (A3). INFO-170 (mục sai được nhận lúc khởi động): hai ca `ten.` và `ten:0443` đã sửa bằng K4 (b), đo đạt (A2); ca `ten,localhost` giữ nguyên theo điểm 34 mục (c), là chủ ý. INFO-176 và INFO-177: đã sửa đúng câu đề nghị (B). INFO-178: đã sửa ở `e4caa66` (C). INFO-162: đã làm ở lượt này (D). Không đổi ở lượt này, như 7.19 đã ghi: INFO-171 và INFO-173 là biết mà giữ; INFO-175 là bài học của người kiểm.

**Test ở lượt này.**

| Tệp | Trước | Sau | Đổi gì |
|---|---|---|---|
| `tests/dot7-che-do-internet.test.ts` | 47 test | 57 test | Hai test cập nhật theo K4 (a) (A7); hàm tính câu sai dạng tự tính theo từng đơn vị mã; 10 test mới cho K4 (A7); thêm các mục K4 vào test "chỉ áp ở chế độ Internet" |
| `tests/dot7-huong-dan-cach-b.test.ts` | 35 test | 38 test | Một test cập nhật theo K4 (a) (A7); test về dòng `PS` ghim thêm hai vế của INFO-177; ba test mới cho INFO-176: Phần 6 có đúng hai lệnh đủ ở bước 2 và bước 3; ngoài Phần 6, dòng nào gọi tắt lệnh đường hầm cũng ghi chỗ có lệnh đủ (riêng mục 8.4 được miễn vì chỗ gọi tắt ở đó nhắc lại bước 4 của mục 8.2, xem INFO-181; mục 8.3 không được miễn); phép thử của chính luật |
| `tests/dot3-nhat-ky.test.ts` | 9 test | 9 test | Phần chuẩn bị chạy ở ngày nghiệp vụ cố định (D) |
| `tests/dot3-dong-ho.test.ts` | 13 test | 13 test | Hai phép so không còn phụ thuộc ngày thật (D) |

- Lượt chạy cuối, đồng hồ thật, ngày 01/01/2027, trên `aecb1c1` cộng bốn tệp test bản cuối: 90 tệp, 2.843 test, 2.843 đạt, 0 hỏng, 0 test bị bỏ qua, mã thoát 0, 932 giây (cùng lúc đó máy thử còn chạy vài lượt chạy lại ngắn của người kiểm).
- `npm run typecheck` trên cùng cây: mã 0. `npm run build` trên bản chép của `aecb1c1`: mã 0 (test không tham gia bản dựng).
- 30 tệp test có đọc tài liệu và quét kho, chạy lại trên cây có báo cáo này: 1.348 test, đạt hết.
- Không có test ghim, không có test bị bỏ qua.

**Chưa kiểm được ở lượt này (ghi thật).**

- Windows thật, Command Prompt, PowerShell, Tailscale thật, lớp HTTPS thật đứng trước: chưa ai chạy. Các câu của cách B về cửa sổ lệnh vẫn dựa trên trang của Microsoft đã đọc ở 7.19.
- K4 trên Windows: tệp `.env` có dấu xuống dòng kiểu Windows, cửa sổ Command Prompt hiển thị dấu `?` thế nào: chưa thử. Trên máy thử (đo): dấu về đầu dòng ở cuối mục bị bước cắt khoảng trắng bỏ đi và mục được nhận; ở giữa mục thì thành `?`.
- Lượt đồng hồ dời: chỉ bốn ngày (05/04/2027, 15/07/2027, 01/08/2027, 29/02/2028), trọn bộ, và một ngày nữa (25/04/2027) cho hai tệp. Test có thể còn phụ thuộc một ngày cụ thể khác mà bốn mốc này không chạm tới. Giờ trong ngày không dời, nên chưa thử quanh nửa đêm và quanh lúc đổi ngày theo giờ Việt Nam. Đồng hồ của SQLite, của bộ máy migration và của hệ điều hành không dời theo.
- Ba đề nghị của INFO-179 đến INFO-181: câu của INFO-181 và câu của INFO-180 đã thử trên bản chép cùng test (số ở bảng ghi chú); đề nghị đổi chữ câu báo ở INFO-179 chưa thử (điểm 34 chốt không đổi chữ ở lượt này).

**Mã băm** (cách tính như 7.12). Ở `aecb1c1`: cây `src` (286 tệp) `6cd92a012b58`; mã phía máy chủ (146 tệp) `b467a03db52f`; cây `app` (13 tệp) `5602d1f5870b`, như ở `e8309fd`. Ở `e8309fd` tính lại bằng cùng cách: `74f9e7d72af5` và `d6cb2b03c114`, đúng số đã ghi.

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `src/models/env.ts` | `aecb1c1` | 184 | `993075a627aa` |
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | `aecb1c1` | 341 | `1ad4fb0a7467` |
| `ARCHITECTURE.md` | `aecb1c1` | 2.693 | `2b1771b3875e` |
| `src/api/server.ts` | `aecb1c1`, không đổi | 166 | `d9a3e882b1e5` |
| `scripts/may-chu/cai-may-chu.sh` | `aecb1c1`, không đổi | 452 | `3978bda57464` |
| `.env.example` | `aecb1c1`, không đổi | 134 | `a125ab973413` |
| `tests/dot7-che-do-internet.test.ts` | lượt này (sửa) | 842 | `b3e8d22bf0cb` |
| `tests/dot7-huong-dan-cach-b.test.ts` | lượt này (sửa) | 881 | `a26c5161f69b` |
| `tests/dot3-nhat-ky.test.ts` | lượt này (sửa) | 316 | `ddd1d0eda9e0` |
| `tests/dot3-dong-ho.test.ts` | lượt này (sửa) | 350 | `d89d6693521e` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi bốn tệp trong `tests/` (đều là tệp sửa) và tệp báo cáo này; không sửa tài liệu, mã, cấu hình; không chạy lệnh git nào có ghi. Mọi bản chép, bản dựng, bản đột biến, cơ sở dữ liệu nháp và mô-đun dời đồng hồ nằm trong thư mục tạm ngoài kho; thư mục `du-lieu`, `sao-luu`, `dist` của kho không bị ghi gì. Máy chủ thử chỉ chạy ở cổng 3110 và do người kiểm tự tắt theo đúng tiến trình mình mở; không đụng cổng 3104. Cơ sở dữ liệu nháp của máy chủ thử không có tài khoản nào, nên không có mật khẩu tạm nào được sinh ra hay in ra. Không cài gì vào máy thử. Xong việc đã xóa thư mục tạm và kiểm không còn tiến trình nào của mình.

## 7.21 Soát ngắn hai chỗ sửa chữ theo INFO-180 và INFO-181 ở `924980a` (chỉ đổi `ARCHITECTURE.md` và một dòng của cách B; mã không đổi)

Theo yêu cầu của Leader. Báo cáo 7.20 và bốn tệp test của người kiểm đã được lưu ở `bf5563e`; người kiểm đã so: năm tệp đó ở `bf5563e` giống từng byte bản mình ghi. Sau `bf5563e` có đúng hai commit: `f5fdfa9` chỉ sửa `ARCHITECTURE.md` (7 dòng thêm, 1 dòng bỏ: sửa câu cuối của mục 22.10 điểm 34 (c) theo INFO-180, thêm điểm 35); `924980a` chỉ sửa một dòng của hướng dẫn cách B (dòng 275, mục 8.4, theo INFO-181). Mục 7.20 giữ nguyên là kết quả của thời điểm đó.

**Kết luận của lượt.** Đạt (`PASSED`). Hai chỗ sửa đúng từng chữ câu người kiểm đề nghị ở 7.20. Trong cả bản B không còn chỗ nào gọi tắt lệnh đường hầm mà thiếu chỗ trỏ về lệnh đầy đủ. Câu mới của điểm 34 (c) và điểm 35 khớp báo cáo 7.20 và số đo; có một chỗ con số đặt rộng hơn phạm vi của nó (INFO-182, không buộc sửa). Mã, cấu hình, tệp lệnh, test giống `bf5563e`, và mã giống `aecb1c1` là mốc đã đo ở 7.20. Test canh nay không còn ngoại lệ cho mục 8.4. Không có phát hiện mới từ mức Thấp trở lên. Có một ghi chú mới (INFO-182), không tính vào trạng thái. Giới hạn của kết luận, ghi thật: vẫn chưa ai chạy trên Windows, Command Prompt, PowerShell hay Tailscale thật; lượt này không đo lại K4, không chạy lại lượt đồng hồ dời và không dựng lại, các kết quả đó lấy từ 7.20 vì mã không đổi.

**A. Phạm vi, xác nhận bằng lệnh git chỉ đọc.**

- `git diff --numstat bf5563e 924980a`: đúng hai tệp, `ARCHITECTURE.md` (7 dòng thêm, 1 dòng bỏ) và `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` (1 dòng thêm, 1 dòng bỏ). Ngoài thư mục `nq04` không tệp nào đổi.
- Mã số cây của git ở `bf5563e` và ở `924980a` giống nhau cho năm thư mục `src`, `app`, `scripts`, `prisma`, `tests`. Mã số tệp giống nhau cho `package.json`, `package-lock.json`, `.env.example`, `README.md`, `tsconfig.json`, `prisma.config.ts`, `AUDIT.md`. Tám tệp `.bat` giống nhau. Mọi mục khác ở gốc `nq04` giống nhau. Trong `docs` chỉ một tệp đổi.
- So với `aecb1c1`, là mốc mã của 7.20: `src`, `app`, `scripts`, `prisma`, `package.json`, `package-lock.json` có cùng mã số. Mã băm gộp tính lại trên cây làm việc theo cách của 7.12: cây `src` (286 tệp) `6cd92a012b58`; mã phía máy chủ (146 tệp) `b467a03db52f`; cây `app` (13 tệp) `5602d1f5870b`; đúng các số đã ghi ở 7.20.

**B. Hướng dẫn cách B, dòng 275 (INFO-181).**

- Dòng 275 nay kết thúc bằng đúng câu đề nghị: "Vẫn kiểm bằng lệnh `funnel status` (Phần 6 bước 3) sau khi khởi động lại máy, như ở mục 8.2 bước 4." Phần đứng trước của dòng không đổi. Câu cũ không còn ở đâu trong tệp.
- Đi khô từ mục 8.4. Theo chỗ trỏ thứ nhất: Phần 6 bước 3 (dòng 197) có lệnh đầy đủ ở dòng 200; cửa sổ nhận lệnh nêu ở Phần 6 bước 1 (dòng 188, Command Prompt, không dùng PowerShell). Theo chỗ trỏ thứ hai: mục 8.2 bước 4 (dòng 264) ghi "Mở `funnel status` bằng lệnh ở Phần 6 bước 3, trong Command Prompt. Địa chỉ HTTPS phải còn.", tức có cả chỗ có lệnh đầy đủ, tên cửa sổ và điều phải thấy.
- Mọi chỗ gọi tắt lệnh đường hầm nằm ngoài Phần 6: `funnel status` ở bảy dòng (264, 275, 295, 330, 331, 333, 334), dòng nào cũng ghi "Phần 6 bước 3"; `funnel --bg 3005` ở một dòng (337), ghi "Phần 6 bước 2". Tám chỗ, không chỗ nào thiếu. Trong Phần 6, dòng 209 gọi tắt ngay dưới lệnh đầy đủ. Dòng 90 nhắc "lệnh `tailscale funnel` ở Phần 6" khi nói về trang hỏi xác nhận lần đầu, có chỗ trỏ về Phần 6. Ba lệnh còn lại của bản B (lấy địa chỉ ở mục 4.4, hai lệnh tắt ở Phần 9) viết đầy đủ ngay tại chỗ (dòng 100, 286, 292).
- Số dấu "chưa xác minh" của bản B: 11, như trước.

**C. `ARCHITECTURE.md` mục 22.10: câu mới của điểm 34 (c) và điểm 35.**

Điểm 34 (c): câu mới là đúng câu đề nghị của INFO-180, cộng một câu trong ngoặc nói câu đã sửa theo INFO-180. Người kiểm đo lại ở lượt này, máy chủ chạy từ mã nguồn của `924980a` ở cổng 3110, cơ sở dữ liệu nháp không có tài khoản, bốn lượt bật:

| `ALLOWED_HOSTS` | Các dòng `  https://` máy chủ in | Dòng sau đó | Tiêu đề Host |
|---|---|---|---|
| `ten,localhost` | `  https://ten`, `  https://localhost` | `Mọi địa chỉ khác đều bị từ chối.` | Hai mục: 401; tên lạ: 400 |
| `ten,localhost:3110` (cổng đang chạy) | `  https://ten`, `  https://localhost:3110` | `Mọi địa chỉ khác đều bị từ chối.` | Hai mục: 401; tên lạ: 400 |
| `ten,localhost:3004` | `  https://ten`, `  https://localhost:3004` | Câu dài, có vế "kể cả http://localhost:3110 mở ngay trên máy này" | Hai mục: 401; tên lạ: 400 |
| `ten` | `  https://ten` | Câu dài như trên | Mục: 401; tên lạ: 400 |

Vế "ba bản hướng dẫn đưa lên Internet không bảo thêm": cách A và cách C không có chữ `localhost`; cách B có 8 dòng có chữ đó, không dòng nào bảo ghi vào `ALLOWED_HOSTS` (dòng 54 và 157 nói địa chỉ `http://localhost:3005` không còn vào được). Vế về `.env.example` và hướng dẫn cài đặt: `.env.example` dòng 27, 28 và `docs/HUONG-DAN-CAI-DAT.md` dòng 411, 412 bảo ghi `localhost:3004`. Cả câu khớp.

Điểm 35, so từng ý với báo cáo 7.20:

| Ý của điểm 35 | Báo cáo 7.20 và số đo | Kết quả |
|---|---|---|
| Kết quả ở `aecb1c1`: `PASSED`; trọn bộ 90 tệp, 2.843 test đạt ở đồng hồ thật | Lượt chạy cuối của 7.20, trên `aecb1c1` cộng bốn tệp test | Khớp |
| Báo cáo 7.20 và bốn tệp test lưu ở `bf5563e` | Đã so từng byte (đầu mục này) | Khớp |
| K4 đo trên máy chủ thật, 124 lượt bật | 105 lượt qua biến môi trường, 19 lượt qua tệp `.env` | Khớp con số; về phạm vi của con số xem INFO-182 |
| Mục sai dạng không khởi động; mục đúng dạng chạy và chỉ nhận đúng tên đã ghi; mục in lại chỉ còn ASCII in được, không quá 80 ký tự, trên một dòng; mục rất dài không chậm bất thường; chế độ Internet tắt thì không đổi | 7.20 mục A2 đến A5 | Khớp |
| Chưa thử trên Windows: tệp `.env` có dấu xuống dòng kiểu Windows, cách cửa sổ hiện dấu `?` | 7.20, phần chưa kiểm được | Khớp |
| Chạy trọn bộ ở bốn mốc 05/04/2027, 15/07/2027, 01/08/2027, 29/02/2028 | Bảng số của 7.20 mục D, lượt 2 đến 5 | Khớp |
| Hai test phụ thuộc ngày thật đã sửa, ở `tests/dot3-dong-ho.test.ts` và `tests/dot3-nhat-ky.test.ts`; không lộ lỗi nào của mã | 7.20 mục D | Khớp |
| Một test của `tests/dot4-migration.test.ts` đỏ ở mọi mốc dời, xanh ở đồng hồ thật; mã ứng dụng không đọc cột thời điểm đó | Đỏ ở cả bốn lượt trọn bộ có dời; mã trong `src` và `scripts` không đọc cột `started_at` | Khớp |
| Giới hạn: giờ trong ngày, đồng hồ của SQLite và của hệ điều hành không dời theo | 7.20 mục D, phần giới hạn | Khớp |
| Sau khi sửa test, chạy lại năm tệp ở cả bốn mốc; chưa chạy lại trọn bộ ở các mốc dời | 5 tệp, 159 test, đạt ở bốn mốc. Riêng hai lượt trọn bộ ở 15/07/2027 và 05/04/2027 đã dùng bản đã sửa của hai tệp phụ thuộc ngày, nên câu của điểm 35 nói thấp hơn điều đã làm | Khớp, không cần sửa |
| Ba ý của INFO-179, và việc nếu sau này đổi chữ câu báo | Bảng ghi chú của 7.20 | Khớp |
| Mã không đổi so với `aecb1c1` | Mục A ở trên | Khớp |

**D. Test.** Tệp `tests/dot7-huong-dan-cach-b.test.ts` (38 test, số test không đổi), nhóm test canh các chỗ sửa theo ghi chú:

- Bỏ ngoại lệ của mục 8.4: luật "ngoài Phần 6, dòng nào gọi tắt lệnh đường hầm cũng phải ghi chỗ có lệnh đầy đủ ngay trên dòng đó" nay phủ mọi dòng ngoài Phần 6, không miễn mục nào.
- Số chỗ trỏ tối thiểu nâng từ 7 lên 8 (thêm chỗ của mục 8.4).
- Thêm ghim: câu của INFO-181 có đúng một lần, nằm trong mục 8.4; câu cũ không còn; dòng mà câu đó trỏ thêm tới đúng là bước 4 của mục 8.2, có chỗ trỏ về Phần 6 bước 3 và tên cửa sổ.
- Phép thử của chính luật nay dùng cùng phép lọc không ngoại lệ, và thêm một ca: đưa câu của mục 8.4 về dạng cũ thì luật bắt đúng dòng đó.
- Thử đột biến trên bản chép của cách B rồi trả về bản gốc (đã so byte): trả dòng 275 về câu cũ (2 test đỏ); bỏ chỗ trỏ ở mục 8.2 bước 4 (3 test đỏ); thêm một dòng gọi tắt không chỗ trỏ vào mục 8.4 (1 test đỏ). Cả ba đều bị bắt. Chạy tệp test của 7.20 với ca thứ nhất và ca thứ ba: cả 38 test vẫn đạt, vì mục 8.4 khi đó được miễn; nay hai ca đó bị bắt.

**E. Đã chạy lại gì ở lượt này, và lấy gì từ 7.20.**

| Việc | Ở lượt này | Kết quả |
|---|---|---|
| `npm test` trọn bộ, đồng hồ thật | Chạy lại (không buộc theo điểm 33 và điểm 35; người kiểm chọn chạy), trên `924980a` cộng tệp test đã sửa | 90 tệp, 2.843 test, 2.843 đạt, 0 hỏng, 0 test bị bỏ qua, mã thoát 0, 768 giây |
| 30 tệp test có đọc tài liệu và quét kho | Chạy lại trên cây có báo cáo này | 1.348 test, đạt hết |
| `npm run typecheck` | Chạy lại trên `924980a` cộng tệp test đã sửa | Mã 0 |
| Đo dòng máy chủ in với mục `localhost` (điểm 34 (c)) | Đo lại, bốn lượt bật ở cổng 3110 | Bảng ở mục C |
| Đo K4 trên máy chủ thật (124 lượt bật), so chế độ Internet tắt, thử đột biến `src/models/env.ts` | Không làm lại; lấy từ 7.20 | Mã giống `aecb1c1` (mục A) |
| Lượt chạy với đồng hồ dời | Không làm lại; lấy từ 7.20 | Như trên |
| `npm run build` | Không làm lại; lấy từ 7.20 | Mã, gói và cấu hình dựng giống `aecb1c1` |

**Rà chung.** 8 dòng thêm của hai commit, 28 dòng thêm của tệp test và phần thêm của báo cáo này: không có thư điện tử, đường dẫn của máy phát triển, mật khẩu, tên mô hình, tên miền thật. Tên đơn vị và tên đăng nhập trong tệp thật của người dùng (chỉ đếm, không in): 0 lần trùng. Chữ "Leader": không có trong `README.md` và 20 tệp dưới `docs/`. Số dấu "chưa xác minh": cách A 17, cách B 11, tệp chọn cách 2, bảng kiểm 1, bảng nguồn 17, như trước.

**Ghi chú INFO của lượt này (không tính vào trạng thái).**

| Mã | Ở đâu | Nội dung | Đề nghị |
|---|---|---|---|
| INFO-182 | `ARCHITECTURE.md` mục 22.10 điểm 35, ý "K4 đo đạt" (Leader) | Con số "124 lượt bật" đúng, nhưng đó là số lượt bật ở chế độ Internet bật (7.20 mục A2 đến A4). Vế "chế độ Internet tắt thì không đổi" được đo riêng: năm cấu hình, mỗi cấu hình chạy ở hai mốc `e8309fd` và `aecb1c1` (7.20 mục A5), không nằm trong 124 lượt đó. Kết luận của câu không đổi; chỉ là con số đứng trước cả những vế nó không phủ | Không buộc sửa. Nếu muốn sát, viết phần trong ngoặc là: "(124 lượt bật ở chế độ Internet bật; chế độ Internet tắt đo riêng bằng năm cấu hình ở hai mốc trước và sau)". Đã thử câu này trên bản chép: hai tệp test quét kho, 56 test, đạt hết |

**Tình trạng các ghi chú của 7.20 ở `924980a`.** INFO-180: đã sửa ở `f5fdfa9`, đúng câu đề nghị, đo lại khớp (C). INFO-181: đã sửa ở `924980a`, đúng câu đề nghị (B); test không còn ngoại lệ (D). INFO-179: không đổi; điểm 35 ghi là biết mà giữ.

**Chưa kiểm được ở lượt này (ghi thật).**

- Windows thật, Command Prompt, PowerShell, Tailscale thật, lớp HTTPS thật đứng trước: chưa ai chạy. Việc đi khô ở mục B là đọc và lần theo chỗ trỏ, không phải gõ lệnh trên Windows.
- Không đo lại K4, không chạy lại lượt đồng hồ dời, không dựng lại ở lượt này; căn cứ là mã giống `aecb1c1` theo mã số cây của git.
- Gói cập nhật sẽ dựng từ commit lưu báo cáo này: người kiểm chưa thấy commit đó và chưa kiểm gói dựng ra.

**Mã băm** (cách tính như 7.12).

| Tệp | Mốc | Số dòng | Mã băm |
|---|---|---|---|
| `docs/dua-len-internet/B-may-cua-ban-qua-duong-ham.md` | `924980a` | 341 | `6090908dadfd` |
| `ARCHITECTURE.md` | `924980a` | 2.699 | `f21838ffa878` |
| `src/models/env.ts` | `924980a`, không đổi | 184 | `993075a627aa` |
| `tests/dot7-huong-dan-cach-b.test.ts` | lượt này (sửa) | 899 | `821ba956e044` |

**Phạm vi ghi và vệ sinh của lượt này.** Người kiểm chỉ ghi một tệp trong `tests/` (tệp sửa) và tệp báo cáo này; không sửa tài liệu, mã, cấu hình, `ARCHITECTURE.md`; không chạy lệnh git nào có ghi. Mọi bản chép và cơ sở dữ liệu nháp nằm trong thư mục tạm ngoài kho; thư mục `du-lieu`, `sao-luu`, `dist` của kho không bị ghi gì. Máy chủ thử chỉ chạy ở cổng 3110, do người kiểm tự tắt theo đúng tiến trình mình mở; không đụng cổng 3104. Cơ sở dữ liệu nháp của máy chủ thử không có tài khoản nào, nên không có mật khẩu tạm nào được sinh ra hay in ra. Xong việc đã xóa thư mục tạm và kiểm không còn tiến trình nào của mình.

---

# HỒ SƠ ĐỢT 6, PHẦN 2 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 6 phần 2 và, sau nó, báo cáo đợt 6 phần 1 cùng toàn bộ hồ sơ đợt 5, đợt 4, đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần đợt 7. Các số và dòng trạng thái trong phần này là của thời điểm đó: dòng `PASSED` ngay dưới đây là kết luận của đợt 6 ở commit `31568df`; kết luận hiện hành là dòng đầu tệp.

Trạng thái: `PASSED` (đợt 6, kết luận sau phần 2, ở commit `31568df` cộng hai tệp test và báo cáo này, nay là commit `9d8db17`: bảy phát hiện của đợt 6, D8-01 đến D8-07, gồm một mức Trung bình và sáu mức Thấp, đã sửa và người kiểm đo lại đạt; không còn phát hiện từ mức Thấp trở lên; `npm test` trọn bộ một lượt xanh hết. Sau khi chốt, commit `056c857` chỉ sửa năm tệp tài liệu `.md`; người kiểm đã xem lại toàn bộ phần khác biệt và chạy lại 16 tệp test có đọc tài liệu: không có phát hiện mới, xem 6.2.14). Đợt 5: `PASSED` ở commit `484d139`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 6 (quản trị danh mục, ngưỡng, sửa đơn vị, sao lưu và phục hồi), phần 2: trang trên trình duyệt thật, bộ hiển thị hướng dẫn, năm bản hướng dẫn, bài dùng thử, hướng dẫn cập nhật; kết luận của đợt 6

- **Trạng thái:** `PASSED`. Đợt 6 có bảy phát hiện: D8-01 và D8-02 của phần 1 (mức Thấp); D8-03, D8-04, D8-06, D8-07 của phần 2 (mức Thấp) và D8-05 của phần 2 (mức Trung bình, thuộc tài liệu). Cả bảy đã sửa, người kiểm đo lại đạt trên bản dựng từ commit cuối và đã canh bằng test thường (không còn test ghim nào). Không có phát hiện mức Cao hay Nghiêm trọng. 14 ghi chú INFO mới (INFO-113 đến INFO-126) để Leader cân nhắc; không ghi chú nào tính vào trạng thái. Sau khi chốt, năm ghi chú về tài liệu (INFO-118 phần câu trích, INFO-120, INFO-121, INFO-122, INFO-124) đã sửa ở commit `056c857` và người kiểm đã xem lại (6.2.14).
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của các agent khác).
- **Mốc mã:** commit `31568df`. Ngoài hai tệp `tests/dot6-giao-dien.test.ts`, `tests/dot6-sao-luu.test.ts` và tệp báo cáo này, cây làm việc sạch. Cây `src` (283 tệp) có mã băm gộp `4af637205dcc`; mã phía máy chủ (140 tệp) có mã băm gộp `5dc226b6c541` (cách tính ở 6.2.13). Từ sau phần 1, kho nhận tám commit, từ `e7b482a` đến `31568df`: hai commit đầu sửa các điểm của phần 1 trước khi phần 2 bắt đầu, sáu commit sau sửa các điểm của phần 2; mỗi điểm đã sửa đều được đo lại trên bản dựng từ commit có chỗ sửa, và lượt chạy trọn bộ cuối cùng chạy trên đúng `31568df`. Ghi thêm sau khi chốt: ba tệp nói trên nay nằm trong commit `9d8db17` (không đổi gì khác so với `31568df`); commit `056c857` tiếp theo chỉ sửa năm tệp tài liệu `.md`, xem 6.2.14.
- **`npm test`:** 80 tệp, **2.610 test: 2.610 đạt, 0 hỏng, 0 test ghim**, mã thoát 0, một lượt chạy trọn khoảng 1.064 giây. `npm run typecheck` đạt. `npm run build` trên bản sao tạm đạt. `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 6, PHẦN 2" ngay dưới đây là kết luận hiện hành của đợt 6. Báo cáo phần 1 của đợt 6 và toàn bộ hồ sơ đợt 5, đợt 4, đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 6, PHẦN 1". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 6, PHẦN 2

## 6.2.1 Kết luận của đợt 6

Điều kiện nghiệm thu của đợt 6 (đặc tả mục 15): "Thêm một ô số liệu và một nhiệm vụ mà không phải sửa mã; phục hồi được từ bản sao lưu".

1. **Thêm ô và việc không sửa mã:** đạt, đo bằng chính trang quản trị trên trình duyệt. Thêm ô `S13` và việc `CHUNG-11` từ Quý II/2027: đơn vị mẫu thấy ô và việc mới ở biểu báo cáo quý và trang việc của kỳ đó, không thấy ở Quý I; Tổng quan Quý I vẫn ghi "10 việc chung", Quý II thành 11; trang Số liệu ghi 13 số chung; ba tệp xuất có ô và việc mới. Không sửa dòng mã nào, không khởi động lại máy chủ.
2. **Phục hồi được từ bản sao lưu:** đạt, làm đúng từng bước của bản hướng dẫn sao lưu và phục hồi trên một máy thử nâng cấp từ đợt 5: sao lưu bằng nút trên trang và bằng lệnh, sửa dữ liệu, phục hồi; bảng so sánh của lệnh khớp (23 trên 23 đơn vị, 26 trên 26 tài khoản, 17 trên 17 báo cáo, 30 trên 30 tệp), "Tệp PDF còn thiếu: 0", 30 trên 30 tệp PDF tải lại được, tên đơn vị và việc về đúng lúc chụp (6.2.6).
3. **Quyền nhìn từ trình duyệt:** ba quyền không phải Quản trị gõ thẳng bảy đường dẫn quản trị: không lời gọi API quản trị nào trả 2xx, trang không hiện dữ liệu quản trị, thanh mục không có mục quản trị. Quản trị gỡ khóa ô bằng tay rồi gửi: máy chủ từ chối 409 (6.2.4).
4. **Chữ do Quản trị gõ:** chuỗi có thẻ HTML, lệnh kịch bản, công thức bảng tính, chuỗi rất dài không dấu cách đi qua 52 lượt trang của bốn quyền, nhật ký, hai tệp Excel và bản Word: không mã nào chạy, không thẻ lạ, không ô công thức, không trang nào tràn ngang sau khi sửa D8-03 (6.2.4, 6.2.5).
5. **Tài liệu khớp máy thật:** cả 12 bài của bài dùng thử làm theo thứ tự trên máy đợt 5 nâng cấp ra đúng chữ và số (sau khi sửa D8-06); mục quay về bản đợt 5 làm thật ra đúng kết quả đã hứa (sau khi sửa D8-05); năm bản hướng dẫn trong hệ thống khớp trang thật (sau khi sửa D8-07).
6. **Bốn nhóm kiểm bắt buộc.** Lộ bí mật: không thấy (hai phép quét kho đạt; trang, bản dựng, năm bản hướng dẫn, màn hình của lệnh không có mật khẩu, đường dẫn máy chủ, tên tệp bản sao lưu trên trang). Chèn lệnh SQL: không thấy (chuỗi có dấu nháy và mệnh đề luôn đúng đi qua tên đơn vị, tên ô, nội dung việc được lưu và hiện như chữ; không tệp nào ghép chuỗi vào câu truy vấn, đã kiểm ở phần 1). Chèn mã vào trang: không thấy (bộ hiển thị hướng dẫn không chèn HTML, chính sách nội dung của trang không đổi so với đợt 5, không thuộc tính `style` nội tuyến). Sai phân quyền, đọc chéo: không thấy (điểm 3 ở trên và phần 1).
7. **Kết luận:** đợt 6 `PASSED` ở commit `31568df`. Những gì chưa kiểm được ghi thật ở 6.2.12; đáng kể nhất là chưa có máy Windows thật, Excel và Word thật, máy in, trình đọc màn hình và điện thoại thật.

## 6.2.2 Bảng phát hiện của đợt 6

| Mã | Mức | Nội dung ngắn | Thuộc về | Tình trạng |
|---|---|---|---|---|
| D8-01 | Thấp | Dịch vụ sao lưu tạo ba thư mục rỗng trong kho tệp trước khi từ chối một thư mục sao lưu nằm sau liên kết tượng trưng trỏ vào kho tệp. Tệp: `src/services/sao-luu-service.ts` | `backend` | Đã sửa (`e7b482a`). Kiểm lại đạt: bị từ chối trước khi tạo bất cứ thư mục nào; test thường trong `tests/dot6-sao-luu.test.ts` |
| D8-02 | Thấp | Bài dùng thử đợt 6 không có phiếu ghi kết quả như các đợt trước. Tệp: `docs/HUONG-DAN-DUNG-THU-DOT-6.md` | `ops-docs` | Đã sửa (`e7b482a`). Kiểm lại đạt: "Phần E. Kết quả thử" có 12 dòng theo đúng thứ tự 12 bài, hai ô đánh dấu trống, phần thông tin người thử để trống; test thường trong `tests/dot3-tai-lieu.test.ts` |
| D8-03 | Thấp | Trang Danh mục nhiệm vụ (`/nhiem-vu`) tràn ngang từ 721 px khi nội dung việc hoặc "Cần nộp" có một chuỗi liền không dấu cách (60 ký tự đã tràn ở 768 px; 540 ký tự làm trang rộng 7.294 px). Phần còn sót sau lượt sửa đầu: tên hiển thị dài không dấu cách ở thanh trên cùng làm tràn mọi trang của tài khoản đó ở 1024 đến 1440 px. Tệp: `src/styles/dot-2.css` dòng 115, `src/styles/bang.css` dòng 33, `src/styles/khung.css` dòng 101 đến 108 | `ui-layout` | Đã sửa (`801ed0c`, `332b891`, `31568df`). Kiểm lại đạt ở 6.2.5 |
| D8-04 | Thấp | Trang Bảng từng đơn vị (`/bang-don-vi`) không co giãn theo số ô số chung: thêm một ô là tràn ngang ở 768 px, thêm bốn ô là vỡ ở 1024 px; cột tên đơn vị bị bóp còn 24 px, tên xuống dòng từng chữ. Tệp: `src/styles/dot-5.css` dòng 64, 65; `src/components/ui/tong-hop.tsx` dòng 352 | `ui-layout` | Đã sửa (`801ed0c`). Kiểm lại đạt ở 6.2.5 |
| D8-05 | Trung bình | Mục "Quay về bản đợt 5" của hướng dẫn cập nhật bảo chép đè bản cũ lên thư mục chương trình. Làm đúng thì bản đợt 5 không mở được (còn sót thư mục migration của đợt 6), và câu máy in dẫn người dùng chạy lệnh cài đặt, áp cấu trúc đợt 6 lên dữ liệu đợt 5 mà không có bước tự sao lưu. Không mất dữ liệu. Tệp: `docs/HUONG-DAN-CAP-NHAT.md` | `ops-docs` | Đã sửa (`6723bf6`). Diễn tập lại trên máy đợt 5 thật: đạt (6.2.8) |
| D8-06 | Thấp | Bài dùng thử đợt 6 có hai chỗ "sẽ thấy" không khớp màn hình: bài 12 bảo tìm ô `S13` ở Tổng quan (ô chỉ hiện ở trang Số liệu); bài 9 bước 4 kể lý do "Tự động hằng ngày" khi chưa có bản nào như vậy. Tệp: `docs/HUONG-DAN-DUNG-THU-DOT-6.md` | `ops-docs` | Đã sửa (`6723bf6`). Kiểm lại đạt (6.2.7) |
| D8-07 | Thấp | Năm bản hướng dẫn trong hệ thống có ba nhóm chỗ sai so với trang thật: câu báo khi sao lưu quá số lượt; mục "Danh mục nhiệm vụ" của Quản trị bị tả là trang quản lý; con số của danh mục viết cứng (12 số, 10 việc chung, S01 đến S12) nay Quản trị đổi được; thêm hai chỗ chữ nhỏ ("mức trung bình", "gõ lại mã xác nhận") và một đoạn tả sai hai khối gập của bảng. Tệp: `docs/huong-dan/*.md` | `ops-docs` | Đã sửa (`16aec3f`, `332b891`). Kiểm lại tận mắt trên trang: đạt (6.2.6) |

Người kiểm không sửa mã tính năng và tài liệu; mọi chỗ sửa do agent phụ trách làm, Leader điều phối.

## 6.2.3 Các điểm của phần 1 đã xử lý, kiểm lại

- **D8-01, D8-02:** như bảng trên. Hai test ghim của phần 1 đã thành test thường và đạt.
- **INFO-98** (lệnh phục hồi để lại tệp phụ cạnh CSDL): đã sửa. Thêm ba nhóm test trong `tests/dot6-phuc-hoi.test.ts`: người chạy thôi giữa chừng, lệnh bị từ chối, CSDL còn tệp `-wal` có dữ liệu; không còn tệp phụ nào mới, tệp `-wal` có dữ liệu không bị xóa.
- **INFO-104:** câu báo quá dài của các trường đợt 6 viết "1.000" ở cả hai tầng. Các câu cùng kiểu của đợt trước còn viết "1000", "5000": Leader ghi nhận để lại (kiến trúc 21.14 điểm 13).
- **INFO-109:** danh sách cấm đặt thư mục sao lưu nay gồm mười thư mục của gói cài (`app`, `dist`, `docs`, `mocks`, `node_modules`, `prisma`, `public`, `scripts`, `src`, `tests`); test thử từng thư mục với bảy cách viết và qua liên kết ở ngoài. `.env.example` và bản hướng dẫn sao lưu và phục hồi ghi đúng mười thư mục.
- **INFO-111:** màn hình lệnh cài đặt đo lại trên máy thử. Cài mới: "Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ.", "Đã nạp biểu số liệu quý: 20 chỉ tiêu, 4 kỳ quý, 6 ngưỡng cảnh báo.", "Đã cập nhật cơ sở dữ liệu lên bản mới.", "Đã tạo tài khoản quantri.". Chạy lại: "Cơ sở dữ liệu đã ở bản mới nhất.", "Tài khoản quantri đã có, giữ nguyên.". Nâng cấp từ đợt 5: thêm dòng "Đã sao lưu dữ liệu trước khi cập nhật: bản lúc ... ngày ...". Phần 5 của hướng dẫn cập nhật và bài 1 của bài dùng thử chép đúng nguyên văn năm dòng. Bốn tệp test cũ sửa theo câu mới (6.2.11).
- **INFO-99, INFO-100, INFO-105, INFO-107:** bốn điều người dùng cần biết đều đã có trong bản hướng dẫn sao lưu và phục hồi hoặc bản hướng dẫn Quản trị.

## 6.2.4 Trang trên trình duyệt thật

Cách làm: dựng bản sản xuất từ bản sao tạm ngoài kho bằng đúng năm bước của `cai-dat.bat` (bước cài gói thay bằng liên kết tới thư mục gói đã có), chạy bằng lệnh của `chay.bat` ở cổng 3110, ngày giả lập 15/07/2027, bộ mẫu 23 đơn vị; trình duyệt Chromium không giao diện điều khiển bằng kịch bản; đăng nhập các tài khoản mẫu của bốn quyền. Phần này đo ở `c361a89`; từ đó tới `31568df` mã trang chỉ đổi ba chỗ (tệp kiểu dáng `src/styles/dot-6.css`, khung bọc bảng trong `src/components/ui/tong-hop.tsx`, thuộc tính `title` trong `src/components/ui/khung-trang.tsx`), cả ba đã đo lại trên bản dựng từ `31568df`.

- **Luồng thêm, sửa, ẩn, hiện.** Thêm ô `S13` và việc `CHUNG-11` qua trang, có bước xem trước và bước gõ mã để xác nhận. Sửa tên ô: dòng hiện tên mới, đơn vị thấy tên mới. Ẩn ô: hộp hỏi lại nêu tên ô và số đơn vị đã có số, tiêu điểm ở nút Hủy; sau khi ẩn dòng ghi "Đã ẩn từ 15/07/2027" bằng chữ, có nút "Hiện lại", không có nút xóa; kỳ kết thúc trước ngày ẩn vẫn còn ô. Tám ô hệ thống không có nút Ẩn, có câu lý do; ô Mã, Kiểu, Thuộc biểu của ô hệ thống bị khóa thật và lý do nối bằng `aria-describedby`. Ngưỡng ngoài khoảng: lỗi hiện tại ô, có `aria-invalid`; ngưỡng hợp lệ lưu được; "Về mặc định" trả về 10. Đạt 12 trên 12 phép kiểm.
- **Sửa đơn vị.** Đổi phần ảnh hưởng tới báo cáo đã chốt phải gõ đúng tên đơn vị; ô bị khóa có lý do ngay dưới. Gỡ khóa bằng tay rồi gửi thẳng lệnh sửa (bỏ biểu số riêng, đổi biểu) với đơn vị đã gửi báo cáo: máy chủ trả 409 với câu "Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này."
- **Hai người sửa cùng lúc.** Ở bốn biểu (ô số liệu, việc, đơn vị, ngưỡng), người lưu sau nhận 409 và câu "Có người vừa sửa mục này. Trang đã nạp lại dữ liệu mới nhất; xem lại rồi lưu lần nữa."; biểu còn mở và hiện giá trị mới nhất. Đạt 7 trên 7.
- **Trang Sao lưu.** Bấm "Sao lưu ngay": lệnh trả 202, nút khóa và đổi nhãn thành "Đang sao lưu" kèm dấu ba chấm, câu "Đang sao lưu. Có thể mất vài phút." nằm trong vùng thông báo; trang hỏi lại khoảng 3 giây một lần và dừng hẳn khi xong; rời trang giữa chừng thì không hỏi nữa; hai lệnh cùng lúc: một 202, một 409; lần thứ bảy trong một giờ: 429 với câu "Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại.". Trang và mã HTML không có tên tệp bản sao lưu, đường dẫn, nút tải, nút xóa, nút phục hồi.
- **Quyền phía trình duyệt.** Như 6.2.1 điểm 3. Bản hướng dẫn mỗi quyền thấy là đúng bản của quyền đó; bản sao lưu và phục hồi chỉ Quản trị thấy.
- **Chữ xấu.** Tên đơn vị, tên ô, nội dung việc, "Cần nộp" chứa thẻ `img` có `onerror`, thẻ `script`, công thức bắt đầu bằng dấu bằng, mệnh đề luôn đúng của SQL, chuỗi mẫu của bộ dựng trang: 52 lượt trang, 30 lượt có hiện chuỗi; không mã nào chạy, không hộp thoại, không thẻ lạ trong vùng chính, mỗi trang đúng một tiêu đề cấp 1. Ba tệp xuất (hai Excel, một Word): XML hợp lệ, 0 ô công thức; chuỗi bắt đầu bằng dấu bằng được ghi như chữ.
- **Tiêu chí dễ dùng** (11 trang × 2 bề rộng): chữ trong vùng chính từ 16 px; nút, ô nhập, ô chọn cao và rộng từ 44 px; mọi `aria-describedby`, `aria-labelledby`, `aria-controls` trỏ tới phần tử có thật; không id trùng; cấp tiêu đề không nhảy cóc; `lang="vi"`; tương phản chữ thấp nhất 5,37 trên 1. Hộp hỏi lại giữ tiêu điểm bên trong (bấm Tab bảy lần không ra khỏi hộp), phím Esc đóng hộp và trả tiêu điểm về nút đã bấm.
- **Con số của danh mục trên trang:** không trang nào của bốn quyền gõ cứng số ô, số việc; mọi số đổi theo danh mục sau khi thêm ô và việc.
- **Tuyến xóa và tiêu đề bảo mật:** đợt 6 không thêm tuyến xóa nào cho danh mục, nhật ký, bản sao lưu; bộ tiêu đề bảo mật của phản hồi giống hệt đợt 5 (chính sách nội dung chỉ cho nguồn của chính hệ thống, cấm nhúng khung).

## 6.2.5 Bố cục: D8-03, D8-04 và phần còn sót (đo lại trên bản dựng từ `31568df`)

- **D8-03, bảng.** Trang `/nhiem-vu` với chuỗi liền 60, 100, 130, 540, 980 ký tự trong nội dung việc; 60 và 280 ký tự trong "Cần nộp"; 60 ký tự trong tên rút gọn; cả ba cùng lúc; ở mười bề rộng từ 320 đến 1440 px: trang không tràn lần nào, bảng cuộn trong khung của nó (ví dụ khung rộng 676 px, nội dung 4.588 px). Khung có vai trò vùng, có tên lấy từ tên nhóm, tới được bằng phím Tab và cuộn được bằng phím mũi tên.
- **D8-03, thanh trên cùng (phần còn sót).** Lượt đo trên `16aec3f` đi 42 trang × năm tài khoản × năm bề rộng (210 lượt) với chuỗi liền trong nội dung việc, hai ô số và tên đơn vị (180 ký tự): 27 lượt tràn, tất cả là trang của tài khoản đơn vị ở 1024, 1280, 1440 px, do tên hiển thị ở thanh trên cùng (ngưỡng: chuỗi liền 120 ký tự ở 1024 px, 150 ở 1280, 170 ở 1440). Sau `31568df`: **210 lượt, 0 lượt tràn**. Tên bình thường nằm một dòng; tên 200 ký tự có dấu cách nằm hai dòng, không bị cắt từ 1024 px; chuỗi liền từ ngưỡng trên bị cắt còn hai dòng có dấu ba chấm; nút "Đăng xuất" luôn nằm trong màn hình. Thanh mục dạng điện thoại mở ra ở 320 đến 1023 px: không tràn, tên tối đa hai dòng, "Đăng xuất" cao 48 px. Tiêu đề hồ sơ đơn vị, danh sách đơn vị, trang sửa đơn vị, trang tài khoản với tên dài, ba quyền, sáu bề rộng: không tràn. Về việc tên bị cắt chỉ còn đọc đủ qua `title`: xem INFO-113.
- **D8-04.** Trang `/bang-don-vi` với 12 đến 24 ô số chung ở 11 bề rộng (175 lượt đo): trang không tràn; cột tên rộng 160 đến 162 px và đứng yên khi cuộn hết sang phải, ô góc cũng vậy; ô số rộng từ 72 px; khung có vai trò vùng, tên "Bảng từng đơn vị", tới được bằng phím Tab, phím mũi tên cuộn được, vòng tiêu điểm 3 px; câu "Chưa nộp báo cáo" đứng yên ngay sau cột tên nên vẫn phân biệt được "chưa có số" với số 0; tương phản 7,51 đến 14,56 trên 1; không thuộc tính `style`. Dưới 720 px bảng thành danh sách khối, có đủ ô mới, không tràn.
- **Bản in (giả lập khổ A4, lề 14 mm).** `/bang-don-vi` khổ ngang: bảng 24 ô vừa trang với tên bình thường (cột tên 87 px, ô số nhỏ nhất 49 px); khổ dọc dùng bố cục khối. Chuỗi liền rất dài khi in: xem INFO-115.
- **Thước đo với dữ liệu thật (chỉ ghi số đếm):** danh sách đơn vị thật có 196 tên; tên dài nhất 55 ký tự, trung vị 20, một tên trên 45 ký tự, không tên nào trên 60; đoạn chữ liền dài nhất 6 ký tự. Các ngưỡng gây tràn ở trên xa hơn nhiều so với dữ liệu thật; chúng chỉ tới được khi Quản trị gõ một chuỗi liền bất thường.

## 6.2.6 Bộ hiển thị hướng dẫn, năm bản hướng dẫn (D8-07)

- **Bộ hiển thị** (`src/components/huong-dan/markdown.tsx`): chỉ dựng phần tử của một tập con cố định (tiêu đề ba cấp, đoạn, danh sách, lưu ý, bảng, chữ đậm, chữ nguyên văn). Chữ xấu ở mọi vị trí hiện nguyên văn; cú pháp ngoài tập con (liên kết, ảnh, khối mã, HTML) hiện như chữ thường; bảng lệch cột không vỡ; chuỗi rất dài và chuỗi dễ làm biểu thức chính quy chạy lâu xong trong 2 giây. Mã không dùng `dangerouslySetInnerHTML`, không tạo liên kết ra ngoài, không ảnh. Nguồn chữ chỉ là năm tệp đóng trong bản dựng, không phải chữ người dùng gõ.
- **Trang `/huong-dan`:** mỗi mục của mục lục trỏ tới đúng một tiêu đề có thật; không id trùng, không đụng id của khung trang; bấm mục lục thì tiêu điểm tới tiêu đề; trên điện thoại mục lục thu gọn sẵn, bảng cuộn trong khung; bản in ẩn thanh mục và mục lục, không tràn.
- **Nội dung:** 364 chuỗi trong ngoặc kép của năm bản đã đối chiếu với mã; trong đó 71, 88, 25, 101 chuỗi của bốn bản theo quyền đã thấy tận mắt trên trang của đúng quyền đó. Năm bản không có mật khẩu, địa chỉ máy, đường dẫn máy phát triển, tên thật.
- **Bản sao lưu và phục hồi làm từng bước trên máy thử:** sao lưu bằng trang và bằng lệnh; phục hồi bản thường; phục hồi bản của phần mềm cũ hơn (lệnh tự cập nhật cấu trúc); chọn số sai; gõ sai cụm từ xác nhận; kiểm sau phục hồi; mất tệp CSDL giữa chừng rồi phục hồi lại; chuyển sang máy khác từ máy mới cài. Tất cả đúng như hướng dẫn.
- **D8-07 sau khi sửa, thấy tận mắt:** lần bấm thứ bảy hiện đúng câu hướng dẫn ghi; sửa loại của một đơn vị đã có báo cáo được xác nhận thì trang ghi 'Gõ đúng "Xã Mẫu 02" để xác nhận'; đổi hạn của `CHUNG-01` (12 đơn vị đã khai) thì trang ghi 'Gõ đúng "CHUNG-01" để xác nhận'; thêm việc có hạn đã qua thì trang ghi "22 đơn vị sẽ thấy việc này quá hạn ngay"; mục "Danh mục nhiệm vụ" của Quản trị mở trang chỉ xem (0 nút thêm, sửa, ẩn), trang quản lý nằm ở mục con "Nhiệm vụ" của "Quản trị" (14 nút "Thêm việc"); bản của Phòng 2 tả đúng hai khối gập của bảng ("Ý nghĩa các cột" là chú giải dấu gạch và độ đậm; "Tên đầy đủ các cột" là tên và đơn vị tính); ba bản theo quyền không còn viết cứng số của danh mục.

## 6.2.7 Bài dùng thử đợt 6 (D8-02, D8-06)

Làm cả 12 bài theo đúng thứ tự trên một máy đợt 5 thật (mã của commit `484d139` tự cài, nạp mẫu) rồi nâng cấp theo Phần 5 của hướng dẫn cập nhật: 53 phép so chữ và số với màn hình, trong đó 51 khớp ngay và hai chỗ lệch là D8-06. Sau khi sửa: bài 12 chỉ đúng trang Số liệu để tìm ô `S13`; bài 9 bước 4 kể đúng ba lý do có thật của các bản sao lưu ("Quản trị bấm sao lưu", "Chạy lệnh trên máy chủ", "Trước khi cập nhật phần mềm"). Phiếu ghi kết quả (Phần E) có đủ 12 dòng. Mục D của bài (mười điểm Leader đã chọn) giống nội dung mục 21.10 của kiến trúc; xem INFO-124 về dòng ghi người dùng đã đồng ý.

## 6.2.8 Hướng dẫn cập nhật và quay về bản cũ (D8-05)

- **Cập nhật lên (Phần 5):** làm trên máy đợt 5 thật với gói của `16aec3f`: màn hình in đúng năm dòng hướng dẫn chép; các phép kiểm ở bước 5 đạt.
- **Quay về bản đợt 5, làm đúng sáu bước mới** (đổi tên thư mục chương trình, chép nguyên thư mục bản cũ, đổi tên và chép lại `du-lieu`): 0 trên 55 tệp chỉ có ở đợt 6 còn lại trong thư mục chương trình; bản đợt 5 mở được; Tổng quan của Phòng 2 (Quý I: 8 trên 23, "10 việc chung"; Quý II: 1 trên 23) và thanh mục của bốn quyền giống hệt trước khi cập nhật; tệp dữ liệu giống hệt bản chép tay ở bước 2.
- **Hai câu máy có thể in sau khi lùi, và cách xử lý hướng dẫn ghi:** làm lại lối cũ (chép đè) thì máy in đúng nguyên văn câu "Cơ sở dữ liệu chưa được cập nhật cho bản mới. ..." và cách gỡ trong hướng dẫn chạy được, dữ liệu không bị đụng; để dữ liệu đợt 6 dưới chương trình đợt 5 thì máy in đúng nguyên văn câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. ..." và làm lại bước 4, bước 5 thì mở được. Cả hai chỗ hướng dẫn đều dặn không chạy lệnh cài đặt.
- Ba mục quay về đợt 4, đợt 3, đợt 2 được viết lại theo cùng mẫu sáu bước; chưa diễn tập thật (INFO-118). Hướng dẫn cài đặt, Phần 8, đã ghi "Khi cần lùi về bản cũ, không chép đè".
- Chiều cập nhật lên vẫn là chép bản mới đè lên bản cũ. Từ `484d139` đến `31568df` không tệp nào trong `nq04/` bị xóa hay đổi tên (người kiểm chạy lại đúng lệnh `git diff --diff-filter=DR` của kiến trúc 21.14 điểm 15: 0 tệp), nên cách này đúng cho bản này; xem INFO-119.

## 6.2.9 Ghi chú INFO mới (không tính vào trạng thái)

- **INFO-113 (`ui-layout`; Leader hỏi riêng).** Tên hiển thị quá dài ở thanh trên cùng bị cắt còn hai dòng kèm dấu ba chấm. Chữ đầy đủ vẫn là nội dung của phần tử: cây trợ năng của trình duyệt đọc ra đủ tên (không có `aria-hidden`), nên trình đọc màn hình đọc được; thuộc tính `title` cũng mang đủ tên; trang Tài khoản hiện đủ tên trong vùng chính. Người chỉ dùng bàn phím và nhìn màn hình không mở được `title`, họ đọc đủ tên ở trang Tài khoản. Trên màn hình từ 1024 px, tên có dấu cách 200 ký tự không bị cắt. Trong thanh mục dạng điện thoại, tên có dấu cách 75 ký tự chỉ bị cắt ở 320 px, từ 375 px thì không; tên thật dài nhất là 55 ký tự. Người kiểm xếp là ghi nhận, không phải lỗi trợ năng: không mất thông tin, không chặn thao tác nào.
- **INFO-114 (`ui-layout`).** Trang `/nhiem-vu`: khung bảng trong khối nhóm rộng 100% cộng lề hai bên 12 px (`src/styles/dot-6.css` dòng 96 cùng `src/styles/bang.css` dòng 5), nên mép phải của bảng thò ra ngoài viền khối nhóm 11 px, trên màn hình 768 đến 1280 px và trên bản in. Không chữ nào bị che, trang không cuộn ngang; trên bản in phần thò ra nằm trong lề giấy. Có từ trước lượt sửa D8-03. Gợi ý: cho khung này bề rộng tự tính thay vì 100%.
- **INFO-115 (`ui-layout`).** Bản in dùng `overflow: visible`, nên chuỗi liền rất dài không cuộn được sẽ bị cắt ở mép giấy. `/bang-don-vi` khổ ngang: vừa trang tới chuỗi liền 60 ký tự trong tên đơn vị; từ 100 ký tự thì rộng hơn trang (1.019 px với 12 ô, 1.250 px với 24 ô, trên trang 1.017 px). `/nhiem-vu` khổ ngang: vừa trang tới 60 ký tự; 100 ký tự rộng 1.052 px, 540 ký tự rộng 4.601 px. Tên có dấu cách 200 ký tự in vừa. Chỉ xảy ra với chuỗi liền bất thường; trên màn hình không tràn.
- **INFO-116 (`ui-layout`).** Khung "Bảng từng đơn vị" vẫn là một điểm dừng của phím Tab ở bề rộng dưới 720 px, nơi bảng đã thành danh sách khối và không có gì để cuộn.
- **INFO-117 (`frontend`).** Sau khi bấm "Sao lưu ngay", khi nhận 429 ở trang Sao lưu và khi nhận 409 ở trang Ngưỡng, tiêu điểm rơi về thân trang; câu báo vẫn nằm trong vùng thông báo nên trình đọc màn hình vẫn đọc. Nút "Sửa", "Ẩn", "Hiện lại" của từng dòng danh mục không kèm mã việc, mã ô trong tên đọc của nút; người dùng phân biệt bằng dòng của bảng.
- **INFO-118 (`ops-docs`).** Ba mục quay về đợt 4, đợt 3, đợt 2 chưa diễn tập thật (kho không giữ gói của các bản đó). Các phần cập nhật của đợt trước (Phần 4, Phần 3, Phần 2) nay ghi câu "Tài khoản quantri đã có, giữ nguyên." là câu của gói đợt 6; gói của các đợt đó in "Tài khoản quantri đã có. Không thay đổi gì.". Tình trạng: phần câu trích đã sửa ở `056c857` (6.2.14); phần chưa diễn tập vẫn là việc chưa kiểm.
- **INFO-119 (Leader).** Cập nhật lên bằng cách chép đè chỉ đúng khi bản mới không bỏ, không đổi tên tệp nào. Quy tắc phát hành ở kiến trúc 21.14 điểm 15 đã ghi phép kiểm; các đợt sau người kiểm sẽ chạy lại đúng lệnh đó.
- **INFO-120 (`ops-docs`).** Hướng dẫn cài đặt, Phần 8, câu mở đầu còn kể "từ bản đợt 2 lên đợt 3, và từ bản đợt 1 lên đợt 2", trong khi hướng dẫn cập nhật đã có năm phần tới đợt 6. Tình trạng: đã sửa ở `056c857` (6.2.14).
- **INFO-121 (`ops-docs`).** Hướng dẫn cập nhật, bảng ở bước 5 của Phần 5, ghi với Quản trị "Thanh mục có Sao lưu"; trên trang, "Sao lưu" là một mục con của "Quản trị", thấy sau khi mở mục "Quản trị". Tình trạng: đã sửa ở `056c857` (6.2.14).
- **INFO-122 (`ops-docs`, Leader).** `README.md` dòng 5 còn ghi "đợt 6 (đang làm, chưa kiểm toán)"; cần sửa sau khi chốt đợt. Tình trạng: đã sửa ở `056c857` (6.2.14).
- **INFO-123 (`frontend`).** Trang Sao lưu không có cột lý do của từng bản (lý do chỉ thấy ở danh sách của lệnh phục hồi). Phản hồi JSON của tuyến tình trạng sao lưu, chỉ Quản trị gọi được, có tên tệp của từng bản; trang không hiện tên này.
- **INFO-124 (Leader).** Tiêu đề mục D của bài dùng thử ghi "(Leader đã chọn; người dùng đã đồng ý ngày 30/12/2026)". Người kiểm không có cách kiểm chứng việc người dùng đồng ý; đây là ghi nhận của Leader. Tình trạng: câu này đã bỏ ở `056c857`; tài liệu nay chỉ ghi người dùng đồng ý một điểm (6.2.14).
- **INFO-125 (`frontend`).** Bộ hiển thị hướng dẫn: chuỗi 100.000 dấu sao liền làm hàm xử lý chữ trong dòng gọi lồng quá sâu; khối mã ba dấu nháy ngược (ngoài tập con) hiện một phần như chữ nguyên văn. Không tới được từ người dùng vì nguồn chỉ là năm tệp của bản dựng, và test canh năm tệp chỉ dùng tập con. Cả năm bản nằm chung một tệp mã tải khi mở trang hướng dẫn, nên trình duyệt của mọi quyền đều nhận chữ của cả năm bản; năm bản không chứa bí mật.
- **INFO-126 (hạ tầng test, đã xử lý).** Test INFO-109 thử liên kết ở ngoài trỏ vào mười thư mục của gói cài. Ở bản sao tạm dùng để chạy trọn bộ, `node_modules` là một liên kết trỏ ra ngoài thư mục cài đặt nên biến thể này không còn ý nghĩa và làm lượt chạy đầu có 1 test đỏ. Test nay chỉ thử biến thể liên kết khi thư mục là thư mục thật (như trên máy cài thật); các cách viết theo tên vẫn thử đủ. Chạy trong kho (thư mục thật): đạt, có thử biến thể liên kết.

## 6.2.10 Test tự động, kiểm kiểu, dựng, `npm audit`

Tệp test mới của phần 2: `tests/dot6-giao-dien.test.ts` (30 test):

| Nhóm | Số test | Nội dung |
|---|---|---|
| Bộ hiển thị hướng dẫn | 7 | Chữ xấu, cú pháp ngoài tập con, tách khối, bảng lệch, chuỗi dài, mã không chèn HTML |
| Năm bản hướng dẫn và trang `/huong-dan` | 5 | Đủ năm tệp, chỉ dùng tập con, không bí mật, đúng bản theo quyền, mục lục |
| Nhật ký | 7 | Mười hai mã của đợt 6 có tên tiếng Việt, khóa chi tiết thành nhãn, giá trị có mã thành chữ, không tên tệp bản sao lưu |
| Tệp giao diện | 5 | Không `style` nội tuyến, không chèn HTML, không gọi ra ngoài, không gõ cứng số của danh mục, không nút xóa |
| Canh các điểm đã sửa | 6 | D8-03 (hai test), D8-04, D8-05, D8-06, D8-07 |

Tệp test sửa trong phần 2:

| Tệp | Đổi gì |
|---|---|
| `tests/dot6-sao-luu.test.ts` | Test ghim D8-01 thành test thường; thêm test mười thư mục của INFO-109 (33 test) |
| `tests/dot6-phuc-hoi.test.ts` | Thêm nhóm INFO-98 (30 test) |
| `tests/dot3-tai-lieu.test.ts` | Test ghim D8-02 thành test thường và chặt hơn (12 dòng đúng thứ tự, tiêu đề, ô trống) |
| `tests/lenh-may-chu.test.ts`, `tests/dot2-khoi-dong.test.ts`, `tests/dot4-migration.test.ts` | Màn hình lệnh cài đặt theo câu mới của INFO-111, so đủ từng dòng |
| `tests/dot6-noi-dung.test.ts` | Câu báo quá dài viết "1.000" (INFO-104) |

- **`npm test` trọn bộ, trên bản sao tạm của đúng commit `31568df` cộng hai tệp test chưa commit:** 80 tệp, 2.610 test, 2.610 đạt, 0 hỏng, 0 test ghim, mã thoát 0, khoảng 1.064 giây (máy đang chạy chung với lượt test của một agent khác; các lượt trước mất khoảng 900 đến 930 giây). Không test nào bị bỏ qua. Lượt ngay trước đó bị người kiểm dừng giữa chừng khi thấy 1 test đỏ vì lỗi của chính test (INFO-126); đã sửa test rồi chạy lại trọn bộ từ đầu.
- **`npm run typecheck`:** đạt (gồm cả thư mục `tests`).
- **`npm run build`:** chạy trên bản sao tạm của `31568df`, đạt; chỉ có lời nhắc cỡ tệp mã của công cụ dựng. Thư mục `dist` của kho không bị đụng.
- **`npm audit`:** 0 lỗ hổng. `package-lock.json` không đổi từ `484d139`; `package.json` chỉ thêm hai lệnh `sao-luu` và `phuc-hoi`: đợt 6 không thêm gói phụ thuộc.
- **Phép canh thư mục cài đặt:** test `tests/dot6-canh-kho-ma.test.ts` đạt. Sau mọi lượt chạy, thư mục `du-lieu` của kho không có tệp nào, thư mục `sao-luu` của kho không tồn tại, thư mục `dist` của kho không có tệp nào sửa sau lúc phần 2 bắt đầu; `git status` chỉ còn hai tệp test và tệp báo cáo này.

## 6.2.11 Phạm vi mã đã đổi giữa phần 1 và commit cuối

Từ `5f23524` (mốc của phần 1) đến `31568df`, mã tính năng đổi 11 tệp, 96 dòng thêm, 15 dòng bớt: `src/services/sao-luu-service.ts` (D8-01), `src/services/phuc-hoi-service.ts` (INFO-98), `src/models/duong-dan.ts`, `src/models/env.ts`, `.env.example` (INFO-109), `src/models/schemas/quan-tri-danh-muc.ts` (INFO-104), `scripts/cai-dat.ts` (INFO-111), `src/styles/dot-6.css`, `src/components/ui/tong-hop.tsx`, `src/components/ui/khung-trang.tsx` (D8-03, D8-04) và một tệp mẫu giao diện. Người kiểm đã đọc toàn bộ phần khác biệt. Không tuyến API nào thêm hay đổi; không migration nào thêm; bảng quyền không đổi. Vì vậy các kết quả của phần 1 về quyền, CSRF, nhật ký, sao lưu, phục hồi, nâng cấp vẫn giữ, và được chạy lại trọn trong lượt `npm test` cuối.

## 6.2.12 Những gì chưa kiểm (ghi thật)

1. Máy Windows thật: năm tệp `.bat`, đường dẫn `C:\nq04`, đổi tên thư mục đang bị chương trình khác giữ, quyền thư mục của bản sao lưu. Mọi bước đã làm bằng đúng lệnh bên trong các tệp `.bat`, trên Linux; bước `npm ci` của `cai-dat.bat` không chạy (dùng thư mục gói đã có).
2. Excel và Word thật: ba tệp xuất chỉ được mở bằng mã đọc gói tệp và kiểm XML, chưa mở bằng phần mềm văn phòng.
3. Máy in và giấy thật: bản in chỉ đo bằng chế độ giả lập in của Chromium trên khổ A4.
4. Trình duyệt khác Chromium (Firefox, Safari, Edge bản cũ): chưa đo. Việc cắt tên hai dòng dùng thuộc tính `-webkit-line-clamp`; khung cuộn tới được bằng bàn phím nhờ `tabindex`, không dựa vào hành vi riêng của trình duyệt.
5. Trình đọc màn hình thật (NVDA, JAWS, VoiceOver): chưa nghe. Chỉ đọc cây trợ năng do Chromium dựng.
6. Điện thoại thật và thao tác chạm: chỉ đo bằng cửa sổ hẹp 320 đến 430 px trên máy tính.
7. Sao lưu tự động lúc 1 giờ sáng thật và máy chủ chạy liên tục nhiều ngày: chưa chờ; chỉ có test với đồng hồ của test (phần 1).
8. Máy thử chạy ở cổng 3110 và nhận cấu hình bằng biến môi trường, không phải cổng mặc định và tệp `.env` như hướng dẫn cài đặt.
9. Quay về đợt 4, đợt 3, đợt 2 theo cách mới: chưa diễn tập (INFO-118). Diễn tập quay về đợt 5 làm với gói của `16aec3f`; từ đó tới `31568df` chỉ đổi tệp kiểu dáng, một thuộc tính của một thành phần, tài liệu và test, không đổi lệnh hay migration.
10. Tệp danh sách thật của Ban: chỉ dùng để đếm độ dài tên (6.2.5); không nạp vào máy thử, không chép vào kho.
11. Các điểm chưa kiểm của phần 1 (ổ mạng, ổ rời bị rút, CSDL hàng trăm MB, mất điện đúng lúc đổi tên tệp) vẫn chưa kiểm.

## 6.2.13 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh; các commit trong lúc kiểm do Leader tạo, có gom các tệp test của người kiểm. Không cài gói.
- Mọi CSDL, kho tệp, thư mục sao lưu, bản dựng, máy đợt 5 để diễn tập, kịch bản trình duyệt đều nằm trong thư mục tạm ngoài kho và đã xóa. Thư mục `du-lieu`, `sao-luu`, `dist` của kho: không ghi gì vào (số đo ở 6.2.10).
- Cổng 3104 và tiến trình của các agent khác: không đụng. Máy chủ thử của người kiểm chạy ở cổng 3110 và đã tắt đúng tiến trình mình bật.
- Ra ngoài mạng: chỉ `npm audit`.
- Mật khẩu của các lượt thử sinh ngẫu nhiên, chỉ nằm trong tệp nháp ngoài kho (đã xóa); không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị và tài khoản mẫu.
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên, ở commit `31568df`: cây `src` (283 tệp): `4af637205dcc`; mã phía máy chủ (140 tệp, cùng phạm vi như 6.1.19): `5dc226b6c541`. Các tệp đổi từ phần 1 và các tài liệu đã đọc:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/styles/dot-6.css` | 153 | `c17a7304428b` |
| `src/components/ui/khung-trang.tsx` | 232 | `ada921cbf268` |
| `src/components/ui/tong-hop.tsx` | 788 | `85cfc0582098` |
| `src/services/sao-luu-service.ts` | 881 | `57eb6edaef55` |
| `src/services/phuc-hoi-service.ts` | 390 | `453a461cd0bb` |
| `src/models/duong-dan.ts` | 112 | `2f7bf5af6777` |
| `src/models/env.ts` | 120 | `58bc54f2e185` |
| `src/models/schemas/quan-tri-danh-muc.ts` | 80 | `339d961ccc22` |
| `scripts/cai-dat.ts` | 26 | `0b0b4f1678d8` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 508 | `94d126b97c00` |
| `docs/HUONG-DAN-DUNG-THU-DOT-6.md` | 313 | `deb0db19aabe` |
| `docs/HUONG-DAN-CAI-DAT.md` | 418 | `7cdb211bebeb` |
| `docs/huong-dan/don-vi.md` | 191 | `ff0fc818d16c` |
| `docs/huong-dan/phong-2.md` | 180 | `b60ba73efb32` |
| `docs/huong-dan/lanh-dao.md` | 73 | `bd3871b5f20f` |
| `docs/huong-dan/quan-tri.md` | 244 | `72c4c320026e` |
| `docs/huong-dan/sao-luu-phuc-hoi.md` | 211 | `27aab6c5be53` |
| `GIAO-DIEN.md` | 1116 | `b5cf3d9a628d` |
| `ARCHITECTURE.md` | 2462 | `02868f2e5fc0` |

## 6.2.14 Sau khi chốt: sửa tài liệu ở `056c857`

Leader đưa ba tệp của người kiểm vào commit `9d8db17` (không đổi gì khác so với `31568df`), rồi cho `ops-docs` sửa các ghi chú về tài liệu ở commit `056c857`. Người kiểm xem lại lượt sửa này theo yêu cầu của Leader, ngày 30/12/2026.

- **Phạm vi.** `git diff --stat 9d8db17 056c857`: đúng năm tệp, đều là `.md` (`ARCHITECTURE.md`, `README.md`, `docs/HUONG-DAN-CAI-DAT.md`, `docs/HUONG-DAN-CAP-NHAT.md`, `docs/HUONG-DAN-DUNG-THU-DOT-6.md`), 16 dòng thêm, 9 dòng bớt. Không tệp mã, test, migration hay cấu hình nào đổi. Người kiểm đã đọc toàn bộ phần khác biệt.
- **INFO-124, đã sửa.** Tiêu đề Phần D của bài dùng thử không còn ghi người dùng đã đồng ý. Câu mở đầu mới ghi mười điểm là điểm người làm phần mềm tự chọn; riêng phần cuối của điểm 8 (đơn vị đã có báo cáo đã gửi hoặc đã xác nhận thì không đổi được việc có nhập số chung hay không và không đổi được biểu số riêng) người dùng đã đồng ý; các điểm còn lại chờ người dùng xem. Câu này khớp với ghi nhận đã có từ trước phần 1 ở kiến trúc 21.14 điểm 10, và với điểm 16 mới. Mười điểm của Phần D không đổi một chữ, vẫn giống mục 21.10. Người kiểm vẫn không tự kiểm chứng được lời của người dùng; điều kiểm được là tài liệu không còn ghi rộng hơn phạm vi mà Leader, người trực tiếp nhận lời, xác nhận. Trong hướng dẫn cập nhật, "Trình tự này đã chốt" thành "Trình tự này:". Không tài liệu nào khác còn câu ghi người dùng đã đồng ý.
- **INFO-122, đã sửa.** `README.md` dòng 5 nay ghi đợt 6 đã qua kiểm toán nội bộ, chưa được thử trên máy Windows thật, chưa phải bản chạy chính thức: đúng với báo cáo này (6.2.12 điểm 1).
- **INFO-118, phần câu trích, đã sửa.** Ba chỗ dùng gói của đợt trước nay trích "Tài khoản quantri đã có. Không thay đổi gì.": Phần 4 (gói đợt 5), Phần 2 (gói đợt 3), Phần 1 (gói đợt 2). So với `scripts/cai-dat.ts` của từng gói, lấy bằng `git show` ở các commit `484d139`, `2c79ab4`, `2256ebe`, và thêm `198629b` của đợt 4: cả bốn gói in đúng câu đó. Phần 5 giữ câu của gói đợt 6, "Tài khoản quantri đã có, giữ nguyên.", đúng với màn hình đã đo ở 6.2.3. Phần còn lại của INFO-118 (chưa diễn tập quay về đợt 4, đợt 3, đợt 2) vẫn là việc chưa kiểm.
- **INFO-120, đã sửa.** Hướng dẫn cài đặt, Phần 8: câu mở đầu nay ghi hướng dẫn cập nhật có một phần cho mỗi lần cập nhật, từ bản đợt 1 đến bản mới nhất; đúng với năm phần đang có.
- **INFO-121, đã sửa.** Bảng bước 5 của Phần 5 nay ghi "Mục Quản trị mở được, và khi mở ra có mục con Sao lưu". So với mã thanh mục: thanh mục chính của Quản trị gồm "Quản trị", "Hồ sơ đơn vị", "Danh mục nhiệm vụ", "Hướng dẫn" (`src/components/khung/khung-ung-dung.tsx`); "Sao lưu" là mục thứ bảy trong chín mục của thanh mục con (`src/components/chung/thanh-quan-tri.tsx`), có trên mọi trang quản trị; đường dẫn `/quan-tri` chuyển tới trang Tài khoản, là trang có thanh mục con này. Thanh mục con đã thấy tận mắt trên trang thật ở phần 2 và mã trang không đổi từ đó; lượt này người kiểm không dựng lại trang.
- **Kiến trúc 21.14 điểm 16 (Leader).** Số liệu chốt (80 tệp, 2.610 test đạt, không còn test ghim) và danh sách việc chưa kiểm khớp báo cáo này. Một chỗ chữ để Leader sửa khi tiện: điểm 16 gọi trang của INFO-114 là "trang Nhiệm vụ"; trang đó là "Danh mục nhiệm vụ" (`/nhiem-vu`), không phải trang quản trị "Nhiệm vụ".
- **Các câu đã kiểm ở phần 2 có bị sai đi không:** không. Năm dòng màn hình của Phần 5, sáu bước quay về bản đợt 5, 12 bài dùng thử, phiếu ghi kết quả và năm bản hướng dẫn trong hệ thống không đổi một chữ; chỗ duy nhất đổi trong Phần 5 là dòng của Quản trị ở bảng bước 5 (INFO-121).
- **Test chạy lại trên `056c857`** (trong kho, cây làm việc sạch): 16 tệp, gồm mọi tệp test có đọc thư mục tài liệu hoặc `README.md` và các tệp canh câu chữ; 317 test, 317 đạt, 0 hỏng. Đó là `quet-tinh`, `bi-mat`, `dot3-tai-lieu`, `dot4-migration`, `dot4-phan-2`, `dot4-phan-3`, `dot5-huong-dan`, `dot6-giao-dien`, `dot6-noi-dung`, `dot6-sao-luu`, `du-lieu-mau`, `lenh-may-chu`, `dot2-khoi-dong`, `dot2-tep`, `dot3-du-lieu-mau`, `dot4-du-lieu-mau`. Lượt trọn bộ của người kiểm vẫn là lượt trên `31568df` cộng hai tệp test, tức đúng nội dung của `9d8db17`. Người kiểm không chạy lại trọn bộ trên `056c857`: phần khác biệt chỉ là tài liệu, và Leader tự chạy lượt đó trên một bản sao sạch rồi tự ghi kết quả.
- **Kết luận của lượt này:** không có phát hiện mới từ mức Thấp trở lên; trạng thái `PASSED` của đợt 6 giữ nguyên. Lượt này người kiểm chỉ ghi vào tệp báo cáo này; không sửa tài liệu, mã hay test; không chạy lệnh git ghi; không ra ngoài mạng.
- Mã băm (cách tính như 6.2.13) của năm tệp ở `056c857`, thay cho các dòng tương ứng của bảng ở 6.2.13:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `ARCHITECTURE.md` | 2469 | `00206424b5fa` |
| `README.md` | 108 | `d34412661914` |
| `docs/HUONG-DAN-CAI-DAT.md` | 418 | `2b13617546af` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 508 | `0616b1a1234b` |
| `docs/HUONG-DAN-DUNG-THU-DOT-6.md` | 313 | `3bbcca495495` |

---

# HỒ SƠ ĐỢT 6, PHẦN 1 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 6 phần 1 và, sau nó, toàn bộ hồ sơ đợt 5, đợt 4, đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 2 của đợt 6. Các số và dòng trạng thái trong phần này là của thời điểm đó: dòng `FAILED` ngay dưới đây là tình trạng lúc xong phần 1, khi hai phát hiện D8-01, D8-02 chưa sửa và phần 2 chưa kiểm; kết luận hiện hành của đợt 6 là dòng đầu tệp.

Trạng thái: `FAILED` (đợt 6 đang kiểm, chưa có kết luận cuối: phần 1, gồm dịch vụ, 20 tuyến API mới, lệnh sao lưu, phục hồi và cập nhật, đã kiểm xong ở commit `5f23524` và còn 2 phát hiện mức Thấp chưa sửa, D8-01 và D8-02; không có phát hiện mức Trung bình, Cao hay Nghiêm trọng; phần 2, gồm các trang, bộ hiển thị hướng dẫn, năm bản hướng dẫn và bài dùng thử, chưa kiểm). Đợt 5: `PASSED` ở commit `484d139`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 6 (quản trị danh mục, ngưỡng, sửa đơn vị, sao lưu và phục hồi), phần 1: dịch vụ, API, lệnh sao lưu, phục hồi, cập nhật

- **Trạng thái:** `FAILED` theo nghĩa còn phát hiện đang mở, chưa phải kết luận của đợt 6. Phần 1 có hai phát hiện mức Thấp: D8-01 (`backend`) và D8-02 (`ops-docs`). Không có phát hiện mức Trung bình, Cao hay Nghiêm trọng. 16 ghi chú INFO (INFO-97 đến INFO-112) để Leader cân nhắc. Dòng `PASSED` của đợt 6 chỉ được ghi sau phần 2 và sau khi hai phát hiện được sửa, kiểm lại.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của các agent khác).
- **Mốc mã:** commit `5f23524`. Ngoài thư mục `tests/` và tệp báo cáo này, cây làm việc sạch. Cây `src` (283 tệp) có mã băm gộp `220bd4eba5ee`; mã phía máy chủ (140 tệp) có mã băm gộp `874d599600df` (cách tính ở 6.1.19). Trong lúc kiểm, kho nhận thêm sáu commit, từ `eca6201` đến `5f23524`; mọi số trong báo cáo đo lại ở `5f23524`.
- **`npm test`:** 79 tệp, **2.575 test: 2.573 đạt, 0 hỏng, 2 test viết theo điều nên có cho hai phát hiện đang mở (`it.fails`)**, mã thoát 0, một lượt chạy trọn khoảng 900 đến 930 giây. `npm run typecheck` đạt. `npm run build` trên bản sao tạm đạt. `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 6, PHẦN 1" ngay dưới đây là kết quả hiện hành của đợt 6. Báo cáo đợt 5 (phần 2, phần 1) và toàn bộ hồ sơ đợt 4, đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 5, PHẦN 2". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 6, PHẦN 1

## 6.1.1 Kết luận của phần 1 (chưa phải kết luận của đợt 6)

Điều kiện nghiệm thu của đợt 6 (đặc tả mục 15): "Thêm một ô số liệu và một nhiệm vụ mà không phải sửa mã; phục hồi được từ bản sao lưu".

1. **Thêm ô và việc không sửa mã:** đạt ở phía máy chủ. Thêm ô `S13` và việc `CHUNG-11` qua API; ô và việc mới có ngay ở biểu nhập của đơn vị, kết quả kiểm tra khi gửi, bảng từng đơn vị, biểu đồ, Tổng quan, hồ sơ đơn vị, hai tệp Excel và bản Word của quý bắt đầu áp dụng; các quý trước đó giữ nguyên 12 ô và 10 nhóm việc chung (6.1.5). Lượt chạy thử HTTP thật ở cổng 3110 làm lại việc thêm trên máy dựng từ bản đợt 5 đã nâng cấp (6.1.14). Phần trang trên trình duyệt thuộc phần 2.
2. **Phục hồi được từ bản sao lưu:** đạt. Có dữ liệu kèm tệp PDF, sao lưu, rồi sửa số, thêm ô, thêm việc, đổi tên đơn vị, đổi ngưỡng, tải thêm tệp, ghi đè rác lên một tệp PDF, xóa một tệp PDF; chạy đúng lệnh phục hồi: mọi bảng giống hệt lúc sao lưu (riêng phiên đăng nhập bị xóa hết, nhật ký thêm đúng một dòng), mọi tệp CSDL trỏ tới đúng từng byte, CSDL cũ còn nguyên dưới tên mới (6.1.12).
3. **Quyền:** 20 tuyến mới chỉ quyền Quản trị gọi được; ba quyền còn lại 403, chưa đăng nhập 401, lệnh ghi và lệnh xem trước thiếu CSRF bị 403; bốn dịch vụ quản trị danh mục tự kiểm quyền; Quản trị không đọc được số liệu, minh chứng, tệp của đơn vị qua bất kỳ tuyến mới nào (6.1.4).
4. **Số đã chốt:** thêm, ẩn, hiện, sửa ô và việc không làm đổi một số nào của kỳ đã khóa, ở trang và ở ba tệp xuất (6.1.6).
5. **Nâng cấp từ đợt 5:** trên CSDL dựng bằng chính mã của commit `484d139` có dữ liệu mẫu, lệnh cập nhật sao lưu trước rồi mới chạy migration; không mất dòng nào, không đổi cột cũ nào; sao lưu không được thì dừng, CSDL không đổi một byte (6.1.13).
6. **Hai phát hiện mức Thấp đang mở** (6.1.2, 6.1.15): D8-01 không làm sai dữ liệu và không tới được qua cấu hình bình thường; D8-02 là thiếu sót của tài liệu. Cả hai có test ghim.
7. **Bốn nhóm kiểm bắt buộc, trong phạm vi phần 1.** Lộ bí mật: không thấy (hai phép quét kho `tests/quet-tinh.test.ts` và `tests/bi-mat.test.ts` đạt; phản hồi của tuyến mới, nhật ký, màn hình của ba lệnh, tệp thông tin của bản sao lưu không có đường dẫn máy chủ, mật khẩu, mã phiên; thư mục sao lưu không có `.env`). Chèn SQL: không thấy (mã của đợt 6 không nối chuỗi vào câu SQL, phép canh tĩnh của `tests/du-lieu-vao.test.ts` đạt; tên bản sao lưu chỉ nhận đúng một mẫu tên; mã ô có dấu nháy hoặc `;--` bị 400). Chèn mã vào trang và tệp xuất: chữ Quản trị gõ chỉ đi ra dưới dạng chữ, ở JSON, Excel, Word và nhật ký (6.1.8); phần hiển thị trên trình duyệt thuộc phần 2. Truy cập chéo: không thấy (6.1.4, 6.1.7).
8. **Kết luận của phần 1:** phía máy chủ của đợt 6 không có lỗi từ mức Trung bình trở lên. Đợt 6 chưa được kết luận: còn phần 2 và việc sửa D8-01, D8-02.

## 6.1.2 Bảng phát hiện

| Mã | Mức | Nội dung ngắn | Thuộc về | Tình trạng |
|---|---|---|---|---|
| D8-01 | Thấp | Dịch vụ sao lưu nhận một thư mục sao lưu chưa có, nằm sau một liên kết tượng trưng trỏ vào kho tệp: có từ chối đúng câu, nhưng trước khi từ chối đã tạo ba thư mục rỗng `csdl`, `tep`, `tam` bên trong kho tệp. Tệp: `src/services/sao-luu-service.ts`, hàm `duongThat` (dòng 358 đến 364), `doiHoiKhongChung` (dòng 371 đến 375), `motLuot` (dòng 582 đến 585), `chuanBiThuMuc` (dòng 515 đến 524) | `backend` | `FAILED`, chưa sửa. Test ghim: `tests/dot6-sao-luu.test.ts`, test "D8-01" (`it.fails`) |
| D8-02 | Thấp | Bản hướng dẫn tự thử đợt 6 (`docs/HUONG-DAN-DUNG-THU-DOT-6.md`, 12 bài) không có phiếu ghi kết quả như các bản đợt 2 đến đợt 5 (bảng mỗi bài một dòng với hai ô đánh dấu và cột ghi chú trống, phần thông tin người thử, dòng "Kết luận chung") | `ops-docs` | `FAILED`, chưa sửa. Test ghim: `tests/dot3-tai-lieu.test.ts`, test "D8-02" (`it.fails`). Thuộc phạm vi phần 2, báo sớm vì phép canh cũ (D5-07) đỏ ngay ở lượt chạy trọn bộ |

Cách sửa gợi ý nằm ở 6.1.15. Người kiểm không sửa mã tính năng và tài liệu.

## 6.1.3 Test cũ cập nhật theo hợp đồng mới (không nới lỏng ý nghĩa)

Mười hai tệp test có từ trước và bốn tệp trợ giúp, thiết lập được sửa vì đợt 6 cố ý đổi hợp đồng. Mỗi chỗ sửa ghi rõ điểm của kiến trúc; không test nào bị bỏ, không phép so nào bị nới.

| Tệp | Đổi gì | Căn cứ |
|---|---|---|
| `tests/phan-quyen.test.ts`, `tests/helpers/bang-endpoint.ts` | Bảng tuyến từ 105 lên 125 dòng: thêm 20 tuyến chép tay từ bảng API của kiến trúc, mỗi tuyến thử với bốn quyền và người chưa đăng nhập | 21.1, 21.9 |
| `tests/phien-csrf.test.ts` | Số lệnh ghi phải có CSRF từ 56 lên 71 (51 POST, 14 PUT, 6 DELETE); ba lệnh xem trước không ghi gì cũng phải có CSRF | 21.9 |
| `tests/nhat-ky.test.ts` | Bảng hành động từ 44 lên 56 mã; 12 mã mới và tên hiển thị chép tay | 21.9 |
| `tests/du-lieu-vao.test.ts` | Tệp có lệnh ghi từ 1 lên 3, tệp đụng hệ tệp từ 6 lên 9; ghi cứng nguyên văn từng lệnh ghi mới; tệp khóa máy chủ là ngoại lệ duy nhất được lấy giờ thật; không tuyến web nào nạp dịch vụ phục hồi | 21.7, 21.14 điểm 1 |
| `tests/dot4-migration.test.ts` | Năm migration; lệnh cập nhật in thêm dòng "Đã sao lưu dữ liệu trước khi cập nhật"; cột mới của đợt 6 nhận mặc định; migration chỉ thêm cột cũng phải để lại dấu vết mà lệnh nhận ra | 21.2, 21.7, 21.14 điểm 4 |
| `tests/dot2-khoi-dong.test.ts` | Năm migration; dòng đơn vị của CSDL đợt 1 chèn bằng SQL thô vì bộ truy vấn hiện tại ghi cả cột `phienBan` | 21.2 |
| `tests/quet-tinh.test.ts` | `.gitignore` có `/sao-luu/`; `.env.example` có đúng ba biến mới của sao lưu với giá trị mặc định của mã; thư mục `sao-luu` ở gốc không bị quét như mã nguồn | 21.7, 21.13 |
| `tests/dot2-pham-vi.test.ts` | `HEAD` tới tuyến tải PDF: từ 404 thành 405, và phải như nhau với tệp của đơn vị khác, tệp không có, mã sai (không dò được tệp nào có thật) | 21.12, dòng INFO-96 |
| `tests/dot5-phan-2.test.ts` | Test ghim hiện trạng "HEAD trả 200" của INFO-96 thành "HEAD trả 405, có `Allow: GET`, không tên tệp, thân rỗng, cửa quyền vẫn xét trước". Hai test về 56 số danh mục ở Tổng quan: liên kết nay kèm neo `#nhom-<mã nhóm>` đúng nhóm của dòng, dòng cộng không có neo | 21.12, dòng INFO-96 và INFO-92 |
| `tests/dot4-phan-2.test.ts` | Hướng dẫn cập nhật: năm phần, Phần 5 đứng trên cùng và là phần duy nhất ghi "dùng cho bản hiện tại" | 21.13, giai đoạn D |
| `tests/dot5-huong-dan.test.ts` | README: bản hiện tại là đợt 6; có mục "Đợt 6 có gì" đứng trước "Đợt 5 có gì"; các mục "chưa có gì" không kể việc đã có; dòng về hướng dẫn cập nhật nhắc đợt 5 lên đợt 6 | 21.13, giai đoạn D |
| `tests/dot3-tai-lieu.test.ts` | Thêm bản hướng dẫn thử đợt 6 (12 bài) vào phép canh phiếu ghi kết quả; phần phiếu còn thiếu tách thành test D8-02 | 21.8 |
| `tests/setup/moi-truong.ts`, `tests/setup/khuon-csdl.ts`, `tests/helpers/ung-dung.ts` | Mỗi tệp test một thư mục sao lưu tạm riêng, lịch tự sao lưu tắt; phép canh "trước và sau lượt chạy" cho `du-lieu` và `sao-luu` của thư mục cài đặt; bộ thử có dịch vụ sao lưu | 21.7, 21.13, INFO-97 |

## 6.1.4 Quyền của 20 tuyến mới; Quản trị không đọc số của đơn vị. Test: `tests/dot6-quyen.test.ts`, `tests/phan-quyen.test.ts`, `tests/phien-csrf.test.ts`

- 20 tuyến × bốn quyền × chưa đăng nhập: chỉ Quản trị nhận 2xx; Đơn vị, Thẩm định, Lãnh đạo nhận 403; chưa đăng nhập nhận 401. Danh sách tuyến mà Express thật sự đăng ký khớp từng dòng với bảng chép tay: không tuyến nào ngoài bảng.
- 15 lệnh ghi và xem trước: thiếu token, sai token, token của phiên khác đều 403 `CSRF_INVALID`, CSDL không đổi.
- Gọi thẳng dịch vụ, bỏ qua tầng tuyến: mọi hàm của bốn dịch vụ quản trị danh mục (nhiệm vụ, ô số liệu, ngưỡng, đơn vị) ném `FORBIDDEN` với ba quyền còn lại, CSDL không đổi một dòng. Lượt sao lưu "do Quản trị bấm" thiếu người thực hiện thì không chạy. Riêng hàm đọc tình trạng sao lưu không tự kiểm quyền (INFO-101).
- Tài khoản Quản trị mẫu: đọc được, mọi lệnh ghi danh mục bị từ chối đúng câu của 21.1, không ghi gì.
- Phản hồi của mọi tuyến mới không có số liệu mốc, chữ mốc, tên tệp, mã lưu, mã băm, đường dẫn máy chủ; danh sách sao lưu chỉ có tên bản, giờ, cỡ, kết quả và các số đếm. Quản trị vẫn 403 hoặc 404 ở các tuyến có số liệu, minh chứng, tệp của đơn vị, kể cả với ô và việc vừa thêm.
- `HEAD` tới tuyến tải PDF và tệp mẫu Excel: 405 (INFO-96 đã sửa đúng thiết kế).
- Các bất biến của đợt 5 (bảng tuyến 105 dòng cũ, 44 mã nhật ký cũ, giới hạn xuất tệp) không đổi: các test đợt 1 đến đợt 5 chạy lại đạt.

## 6.1.5 Nghiệm thu: thêm ô `S13` và việc `CHUNG-11` qua API. Test: `tests/dot6-nghiem-thu.test.ts` (11 test)

Bộ thử 14 đơn vị mẫu, quý I/2027 đã khóa, quý II đang mở, ngày nghiệp vụ 15/07/2027. Thêm ô `S13` (đếm, từ quý II) và một việc mỗi quý ở nhóm việc chung (hệ thống cấp mã `CHUNG-11`); không sửa tệp mã nào.

| Nơi hiện | Quý II (từ kỳ bắt đầu) | Quý I (trước kỳ bắt đầu) |
|---|---|---|
| Biểu nhập của đơn vị | 13 số chung, ô mới ở cuối; có việc mới | 12 ô, không có việc mới |
| Kiểm tra khi gửi | Bỏ trống ô mới thì bị chặn (C4); điền 7 thì gửi được, xác nhận được | không đổi |
| Bảng từng đơn vị, biểu đồ | Có cột `S13`, số 7, dòng cộng 7 | 12 cột; hỏi ô mới thì 404 nêu rõ |
| Tổng quan, hồ sơ đơn vị | 13 đơn vị có việc mới, 1 đã báo cáo; hàng `S13` có số 7 | không có |
| Excel số liệu, Excel nhiệm vụ, Word | Cột và dòng mới, "13 số chung", "11 nhóm việc chung" | "12 số chung", "10 nhóm việc chung"; bản cả năm ghi "Không áp dụng" ở quý I |

## 6.1.6 Không làm hỏng số đã chốt; ẩn và hiện; ranh giới kỳ. Test: `tests/dot6-so-da-chot.test.ts` (12 test)

- Chụp toàn bộ quý I đã khóa (bảng từng đơn vị, số liệu, Tổng quan, hồ sơ, ba tệp xuất) rồi thêm ba ô (một ô đếm, một ô tiền, một ô của biểu số riêng), hai việc lặp lại, ẩn ô `S12` và việc `CHUNG-04`: quý I không đổi một số nào. Khác biệt duy nhất là chữ: Excel nhiệm vụ ghi thêm "(đã ẩn từ 15/07/2027)" ở việc bị ẩn, đúng 14 chỗ (thiết kế 21.14 điểm 5, INFO-105). Đổi tên ô `S01` và sửa chữ của việc `CHUNG-04`: ở quý I chỉ nhãn đổi theo. Hiện lại thì giống hệt ban đầu. Bốn bảng dữ liệu của đơn vị (`so_lieu`, `ket_qua_viec`, `bao_cao_ky`, `so_lieu_nen`) không bị ghi.
- Hàm `apDungChoKy` thử theo bảng; ẩn lúc 23:59 ngày cuối quý III (giờ Việt Nam) thì quý III không còn ô, ẩn lúc 00:01 hôm sau thì quý III còn nguyên. Ẩn khi đơn vị đang có bản nháp: số đã nhập không mất, hiện lại thì số và kết quả việc còn nguyên.
- Kỳ bắt đầu: kỳ đã khóa, kỳ nền, kỳ không có đều bị từ chối đúng câu; mọi quý đã khóa thì 409 "Chưa có kỳ báo cáo nào chọn được. Tạo kỳ báo cáo mới rồi làm lại."
- Đổi chu kỳ của việc đã có kết quả: 409 đúng câu. Ô đã có số liệu không đổi được mã, kiểu, biểu số riêng. Tám ô hệ thống không ẩn được, không đổi được mã, kiểu, biểu. Mã trùng, kể cả với ô đang ẩn: "Mã S13 đã có, kể cả khi ô đó đang ẩn. Chọn mã khác."

## 6.1.7 Sửa đơn vị. Test: `tests/dot6-don-vi.test.ts` (18 test)

- Xem trước không ghi gì. Đổi tên: bỏ ký tự vô hình, ký tự đảo chiều, ký tự điều khiển; `tenKhongDau` tính lại; `tenDangNhap` và `laMau` không đổi; nhật ký `don_vi.sua` có trước và sau. Tên trùng (so không dấu, không phân biệt hoa thường): 400 "Đã có đơn vị khác mang tên này."
- Đổi loại phải gõ lại tên đơn vị để xác nhận; số của đơn vị chuyển sang loại mới ở mọi kỳ, tổng toàn tỉnh không đổi.
- Ba giới hạn của 21.6 và 21.14 điểm 6, 12: đơn vị đã có báo cáo đã gửi hoặc đã xác nhận thì không đổi được phần quyết định việc nhập số, biểu số riêng; mục việc riêng đã có kết quả thì không bỏ được. Đều 409 đúng câu, CSDL không đổi.
- "Việc không còn áp dụng" (đơn vị đổi mục việc riêng, hoặc việc có thời hạn bị ẩn): chỉ đọc, mọi lệnh ghi 409 kể cả xác nhận và trả lại của Phòng 2; tệp vẫn tải được bởi đơn vị đó và Ban, 404 với đơn vị khác và Quản trị; không tính vào hàng chờ và Tổng quan; đổi lại thì trở về bình thường.
- Đơn vị thôi nhập số khi đang có bản nháp: số nháp không hiện, không tính; đổi lại thì hiện lại.

## 6.1.8 Chữ do Quản trị gõ. Test: `tests/dot6-noi-dung.test.ts` (10 test)

- Tên ô, nội dung việc, tên đơn vị chứa thẻ HTML, mã lệnh, công thức Excel (`=`, `+`, `-`, `@`), trường Word: lưu nguyên văn, trả về dạng JSON có `nosniff`; trong Excel là ô chữ, không có công thức, không có liên kết; trong Word không có thẻ trường; nhật ký giữ đúng chuỗi.
- Ký tự điều khiển, ký tự vô hình, ký tự đảo chiều, xuống dòng, tab: bị bỏ hoặc gộp. Trường bắt buộc để trống: 400 đúng câu. Quá dài: 400; chữ tổ hợp không bị đếm thừa; thân 300 KB: 400 hoặc 413.
- Mã việc không nhận từ ngoài (hệ thống tự cấp). Mã ô: 20 mẫu sai đều 400 đúng câu; mã lưu luôn là chữ La-tinh in hoa và chữ số (INFO-106). Ô tiền: đơn vị tính luôn là "Triệu đồng".

## 6.1.9 Ngưỡng cảnh báo. Test: `tests/dot6-nguong.test.ts` (10 test)

- Sáu ngưỡng: biên dưới, biên trên, ngay ngoài biên; sai kiểu, thiếu, thừa trường; số viết kiểu `NaN`, `Infinity`, `1e999` trong JSON thô: đều 400, đường dẫn lỗi không có tiền tố `nguong.`.
- Lưu không đổi gì thì không ghi, không có dòng nhật ký. Hai lượt lưu cùng lúc: một 200, một 409, đúng một dòng nhật ký có trước và sau.
- Đổi ngưỡng thì cờ tính lại ngay: mặc định có hai đơn vị bị gắn cờ cao bất thường; nâng số đơn vị tối thiểu lên 6 thì không còn; nâng giá trị tối thiểu lên 600 thì còn một.
- Giá trị hỏng trong CSDL thì dùng mặc định (INFO-103).

## 6.1.10 Khóa lạc quan và nhật ký. Test: `tests/dot6-khoa-nhat-ky.test.ts` (9 test), `tests/dot6-phuc-hoi.test.ts`

- `phienBan` cũ hoặc lớn hơn hiện có: 409, CSDL không đổi; sai kiểu: 400. Năm cặp lệnh cùng lúc (sửa, ẩn, hiện việc và ô, sửa đơn vị): một 200, một 409, đúng một dòng nhật ký. Thêm cùng lúc: ba lệnh thêm việc, mỗi lệnh 201 hoặc 409, không mã nào trùng, không lỗi 500; hai lệnh thêm ô cùng mã thì một 201, một 400.
- Đủ 12 mã nhật ký của đợt 6 xuất hiện đúng người, đúng đối tượng, đúng nội dung: 11 mã ở `dot6-khoa-nhat-ky`, mã `sao_luu.phuc_hoi` ở `dot6-phuc-hoi`. 25 lệnh bị từ chối, xem trước hoặc không đổi gì không ghi dòng nào.
- Tính nguyên vẹn: gắn một bộ chặn thử vào bảng nhật ký của CSDL test để lệnh ghi nhật ký hỏng: tám lệnh đều 500 không lộ chữ của CSDL, dữ liệu không đổi (ghi dữ liệu và ghi nhật ký nằm trong một giao dịch).
- Nhật ký (trong CSDL và qua API) không có số liệu mốc, mật khẩu, đường dẫn tuyệt đối, tên thư mục sao lưu, kho tệp.

## 6.1.11 Sao lưu (21.11 điểm 5). Test: `tests/dot6-sao-luu.test.ts` (31 test và 1 test ghim D8-01)

- Tên bản `nq04-<ngày>-<giờ>.db` theo giờ thật, kèm tệp thông tin `.json` (giờ, cỡ, mã băm SHA-256, các số đếm, lý do); bản sao lưu bằng đúng CSDL nguồn; thư mục 700, tệp 600; tệp PDF chép theo mã lưu, chỉ chép tệp chưa có.
- Không lộ ra web: lệnh bấm sao lưu chỉ bắt đầu lượt chụp và trả 202 (21.14 điểm 2); gửi kèm thân (tên bản, thư mục, lý do) hoặc tham số thì 400; không có tuyến tải, xóa, đổi tên, phục hồi (404 hoặc 405); thư mục sao lưu không được nằm trong thư mục mã và thư mục phục vụ web, không trùng, không chứa, không nằm trong kho tệp, kể cả qua liên kết tượng trưng (module cấu hình từ chối khi khởi động).
- Một lượt tại một thời điểm, cả trong tiến trình và giữa các tiến trình: lượt thứ hai 409 đúng câu, hai lệnh POST cùng lúc không bao giờ 500. Giới hạn 6 lượt một giờ mỗi tài khoản, lượt thứ 7 là 429. Giữ đúng số bản cấu hình, không xóa tệp lạ; bản thiếu hoặc hỏng `.json` hiện là bản hỏng và không được tính là bản gần nhất.
- Chỗ không ghi được (dưới một tệp, nơi hệ thống không cho ghi): câu rõ, nhật ký ghi `KHONG_THANH_CONG` không kèm đường dẫn. Thư mục con là tệp hoặc liên kết: từ chối, không ghi gì qua liên kết. Chưa có CSDL: báo rõ, không tạo CSDL rỗng. CSDL hỏng: từ chối, không để lại bản mang tên hợp lệ.
- Ổ đầy thật (ổ tạm nhỏ gắn riêng cho test, chỉ chạy khi là quản trị trên Linux): lỗi `STORAGE_FULL`, câu "ổ đĩa đã đầy", bản cũ còn nguyên từng byte, không có bản mới mang tên hợp lệ, không còn tệp tạm. Tắt máy chủ giữa lượt: câu "hệ thống đang tắt", không sót tệp tạm, không ghi nhật ký. Tệp tạm của lượt bị ngắt được dọn ở lượt sau.
- Lịch tự động: giờ trống là tắt, giờ sai bị từ chối; đúng một bản "tự động" mỗi ngày, có dòng nhật ký của hệ thống; không chạy bù khi hôm đó đã có bản; tiến trình chỉ bật lịch tự thoát được.
- Lệnh `scripts/sao-luu.ts`: in tên bản, không in đường dẫn; thư mục không ghi được hoặc chưa có CSDL thì mã thoát khác 0, câu rõ.

## 6.1.12 Phục hồi (21.11 điểm 6). Test: `tests/dot6-phuc-hoi.test.ts` (26 test)

Nghiệm thu bằng đúng lệnh `scripts/phuc-hoi.ts` chạy trong tiến trình con:

| Việc kiểm | Kết quả |
|---|---|
| Mọi bảng sau phục hồi so với lúc sao lưu | Giống hệt từng dòng, từng cột, kể cả bảng theo dõi migration; riêng phiên đăng nhập rỗng, nhật ký thêm đúng một dòng `sao_luu.phuc_hoi` (không có người thực hiện, không có đường dẫn) |
| Những gì làm sau khi sao lưu (số 4321, ô `S13`, việc `CHUNG-11`, tên mới của đơn vị, ngưỡng mới, dòng của tệp tải thêm) | Không còn |
| Tệp PDF bị ghi đè rác | Thay bằng bản đúng mã băm; bản rác được để sang bên dưới tên có đuôi `.truoc-phuc-hoi-<giờ>`, không xóa |
| Tệp PDF bị xóa khỏi kho | Được chép lại, đúng mã băm |
| Tệp PDF tải lên sau khi sao lưu | Vẫn nằm trong kho (lệnh không xóa gì trong kho) |
| CSDL cũ | Còn nguyên từng byte dưới tên `<tên cũ>.truoc-phuc-hoi-<giờ>`; mở ra đúng là dữ liệu ngay trước khi phục hồi |
| Phiên đăng nhập cũ | 401 ở mọi tuyến; đăng nhập lại bằng mật khẩu của lúc sao lưu thì được |
| Phục hồi lần hai từ cùng bản | Được; CSDL trước đó lại được giữ dưới một tên mới khác; không tệp PDF nào phải chép lại |
| Màn hình của lệnh | Bảng so sánh "bản sắp phục hồi" và "dữ liệu hiện có", câu chú ý mất số liệu nhập sau, "ĐÃ PHỤC HỒI", "Mọi người phải đăng nhập lại."; không đường dẫn |

Từ chối, dữ liệu đang có không đổi một byte (so mã băm tệp CSDL và mọi tệp trong kho trước và sau, ở cả bước kiểm tra lẫn bước thực hiện):

- Tên lạ, 28 mẫu: rỗng, `.`, `..`, đường dẫn tương đối và tuyệt đối, tên có gạch chéo, ký tự NUL, khoảng trắng, chữ hoa, đuôi khác, ngày giờ không có thật, ký tự đại diện, tên tệp khóa: "Tên bản sao lưu chưa đúng". Tên đúng mẫu mà không có: 404.
- Tên đúng mẫu nhưng là liên kết tới một bản tốt, là thư mục, tệp thông tin là liên kết, cả thư mục `csdl` là liên kết: từ chối.
- Sai mã kiểm, 6 kiểu (đổi một byte, thêm một byte, cắt cụt, sửa mã kiểm hoặc cỡ trong tệp thông tin): "mã kiểm không khớp". Thiếu hoặc hỏng tệp thông tin, 10 kiểu: "thiếu tệp thông tin".
- Hỏng bên trong dù mã kiểm khớp (tệp rác, tệp văn bản, CSDL SQLite khác, CSDL bị ghi đè rác giữa tệp): "hỏng bên trong". Bản có migration mà phần mềm đang cài không biết: "thuộc phiên bản phần mềm mới hơn".
- Máy chủ đang chạy: có tệp khóa của tiến trình còn sống, hoặc cổng đang có chương trình nghe: từ chối đúng câu. Với máy chủ thật chạy trong tiến trình con: lệnh phục hồi thoát mã 1, không đổi gì, kể cả khi lệnh được cấu hình một cổng khác. Khóa của tiến trình đã chết, khóa hỏng, khóa ghi trước lần bật máy gần nhất: không cản. Tắt máy chủ đúng cách thì tệp khóa được gỡ.
- Đang có lượt sao lưu hoặc phục hồi khác: từ chối.
- Trả lời sai ở các câu hỏi của lệnh: để trống hoặc hết đầu vào ở bước chọn bản ("Đã thôi"); 11 kiểu số thứ tự sai ("Không có số này trong danh sách"); 12 kiểu gõ sai cụm xác nhận, kể cả chữ thường, có dấu, thừa chữ ("Không gõ đúng PHUC HOI"); hai tên bản; thư mục sao lưu rỗng. Đều mã thoát 1, không đổi gì, không in đường dẫn. Gõ đúng theo kiểu Windows (ký tự BOM, xuống dòng CRLF, thừa khoảng trắng) thì phục hồi được.

Các trường hợp khác:

- CSDL đang có còn tệp `-wal` có nội dung (máy chủ bị tắt đột ngột): tệp chính và tệp `-wal` cũ được giữ nguyên từng byte dưới tên mới; đổi tên cả hai về như cũ thì đọc lại được đủ, kể cả thay đổi cuối; CSDL mới không dính tệp `-wal` cũ (INFO-99). Tệp tạm của một lượt phục hồi dở được dọn, tệp không đúng mẫu tên thì không đụng.
- Máy chưa có CSDL (cài lại, chỉ còn thư mục sao lưu): phục hồi được, kho tệp được chép đủ.
- Bản sao lưu thiếu tệp PDF: vẫn phục hồi được CSDL, báo đúng số tệp thiếu trước và sau, ghi số đó vào nhật ký (INFO-110).
- Phục hồi bản của đợt 5 trên phần mềm đợt 6: lệnh báo trước "thuộc phần mềm cũ hơn", phục hồi xong tự cập nhật cấu trúc, không sao lưu thêm (`tests/dot6-nang-cap.test.ts`).

## 6.1.13 Nâng cấp từ đợt 5. Test: `tests/dot6-nang-cap.test.ts` (19 test); đo tay trên CSDL dựng bằng mã của commit `484d139`

Đo tay: lấy mã của commit `484d139` ra thư mục tạm, chạy lệnh cài đặt và lệnh nạp dữ liệu mẫu của chính bản đó, rồi chạy lệnh cài đặt của bản hiện tại trên CSDL ấy.

| Số đo | Trước (đợt 5) | Bản "trước khi cập nhật" | Sau (đợt 6) |
|---|---|---|---|
| Migration đã chạy | 4 | 4 | 5 |
| Đơn vị, tài khoản, báo cáo quý, dòng số liệu | 23, 26, 17, 198 | như trước | như trước |
| Dòng nhật ký, dòng tệp, tệp PDF trên đĩa | 144, 30, 30 | 144, 30, 30 tệp đã chép | 144, 30, 30 |
| So từng dòng, từng cột của mọi bảng với "trước" | | giống hệt | 0 dòng lệch, 0 ô của cột cũ bị đổi, 0 tên bị đổi |
| Cột mới | | chưa có | `nhiem_vu.tuKyId` trống ở 79 dòng; `phienBan` bằng 0 ở 79 việc, 20 ô, 23 đơn vị |

Chạy lại lần hai: "Cơ sở dữ liệu đã đúng bản, không cần cập nhật.", không sao lưu thêm.

Test tự động (CSDL đúng cấu trúc đợt 5, dữ liệu do ứng dụng tạo, ba tên tìm kiếm cố ý để lệch như bộ chuẩn hóa cũ):

- Máy chủ đợt 6 không chạy trên CSDL đợt 5, không tự cập nhật, không tự sao lưu; CSDL không đổi một byte.
- Lệnh cập nhật in dòng "Đã sao lưu dữ liệu trước khi cập nhật: bản lúc ..." trước dòng "Đã cập nhật cơ sở dữ liệu."; không in tên tệp, không in đường dẫn. Bản sao lưu là CSDL đợt 5 nguyên từng dòng (bốn migration, chưa có cột mới), mã kiểm khớp, tệp PDF đã chép; bản chụp không ghi dòng nào vào CSDL cũ.
- Sau cập nhật: không mất dòng, cột cũ nguyên, cột mới nhận mặc định; `tenKhongDau` của ba đơn vị được tính lại, `ten` và `capNhatLuc` giữ nguyên; nhật ký và phiên đăng nhập không đổi. Chạy lại không đổi gì.
- Sao lưu không được thì dừng. Bốn tình huống (thư mục sao lưu dưới một tệp, nơi không ghi được, thư mục con `csdl` là tệp, thư mục sao lưu đang bị lượt khác giữ): mã thoát 1, ba dòng đúng nguyên văn: "CHƯA CẬP NHẬT CƠ SỞ DỮ LIỆU vì không sao lưu được trước khi cập nhật. Dữ liệu chưa bị đổi.", lý do, việc cần làm; chạy lại vẫn thế; vẫn bốn migration; mã băm tệp CSDL không đổi. Hết nguyên nhân thì chạy lại là xong. Tình huống thứ năm (cấu hình thư mục sao lưu trùng kho tệp, nằm trong kho tệp, nằm trong thư mục mã, hoặc là chính thư mục cài đặt): lệnh dừng ngay ở bước đọc cấu hình, mã thoát khác 0, không cập nhật, CSDL không đổi một byte, không thư mục nào được tạo.
- Máy mới chưa có CSDL: dựng đủ năm migration, không tạo bản sao lưu nào.
- Migration đợt 6 bị dừng giữa chừng (dòng theo dõi còn dở): chưa cột nào được thêm thì tự làm lại, có sao lưu trước; đủ bốn cột hoặc mới một cột thì không tự làm lại, câu "Chưa xác định được dữ liệu đã đổi đến đâu", chỉ sang `phuc-hoi.bat`, không đổi gì.
- Kho tệp thiếu tệp PDF: vẫn sao lưu và cập nhật, in dòng chú ý nêu số tệp thiếu.

## 6.1.14 Chạy thử HTTP thật ở cổng 3110

Máy chủ thật (chế độ `production`, ngày giả lập 15/07/2027, đủ ba biến `DATABASE_URL`, `THU_MUC_TEP`, `THU_MUC_SAO_LUU` trỏ vào thư mục tạm) chạy trên CSDL dựng từ commit `484d139` đã nâng cấp. 45 phép kiểm, 45 đạt:

- Chưa đăng nhập: 5 tuyến mới đều 401. Đăng nhập Quản trị: cookie có `HttpOnly`, `SameSite`; phản hồi có `nosniff` và chính sách nội dung.
- Danh sách sao lưu thấy bản "trước khi cập nhật", không lộ đường dẫn. Bấm sao lưu thiếu CSRF: 403, không tạo bản. Đủ CSRF: có bản thứ hai kèm tệp `.json`.
- 9 đường thử lấy bản sao lưu hoặc CSDL qua web (tuyến con, đường tĩnh, đường có `..` mã hóa): không đường nào trả tệp.
- Thêm ô `S13` và một việc qua HTTP: 201, mã việc do hệ thống cấp; thiếu CSRF: 403; nhật ký có dòng thêm ô.
- Quản trị gọi tuyến tệp của đơn vị: 404; `HEAD`: 405. Phiên giả: 401.
- Máy chủ đang chạy: lệnh phục hồi thoát mã 1 với câu "Hệ thống đang chạy nên chưa phục hồi được.", không đổi gì. Lệnh sao lưu chạy được khi máy chủ đang chạy.
- Gửi tín hiệu tắt ngay sau khi bấm sao lưu: máy chủ thoát mã 0, không tệp tạm, mọi bản đều có `.json` và đúng mã kiểm, tệp khóa được gỡ.
- Máy chủ đã tắt: gõ sai cụm xác nhận thì không đổi gì; gõ đúng thì phục hồi bản của đợt 5, lệnh tự cập nhật cấu trúc; sau đó đủ 5 migration, ô và việc vừa thêm không còn, 23 đơn vị, 198 dòng số liệu, 30 dòng tệp, 0 phiên, nhật ký thêm một dòng; CSDL cũ còn dưới tên mới.
- Bật lại: phiên cũ 401; mật khẩu đặt sau thời điểm của bản sao lưu không còn dùng được (INFO-100).

Bản dựng trên bản sao tạm cũng được bật ở cổng 3110: trang chủ và trang quản trị trả trang HTML có chính sách nội dung, API trả 401 khi chưa đăng nhập, đường tới thư mục sao lưu, `package.json`, lược đồ CSDL trả 404; tắt bằng tín hiệu thì thoát mã 0. Người kiểm chỉ tắt tiến trình do mình bật; cổng 3104 không đụng.

## 6.1.15 Chi tiết hai phát hiện

**D8-01 (Thấp, `backend`).**

- Cách làm lại: tạo một liên kết tượng trưng trỏ vào kho tệp; gọi dịch vụ sao lưu với thư mục sao lưu là một thư mục con chưa có nằm sau liên kết đó (ví dụ `<liên kết>/x`), rồi chạy một lượt sao lưu.
- Thấy: lượt bị từ chối đúng câu "Thư mục sao lưu không được trùng, nằm trong hay chứa kho tệp. Đặt lại THU_MUC_SAO_LUU.", nhưng trong kho tệp đã có thêm thư mục `x` với ba thư mục rỗng `csdl`, `tep`, `tam`. Không tệp nào được ghi.
- Nguyên nhân: hàm `duongThat` của `src/services/sao-luu-service.ts` (dòng 358 đến 364) trả nguyên đường dẫn khi đường dẫn chưa có, nên phép kiểm đầu ở `motLuot` (dòng 584) không thấy chỗ trùng; `chuanBiThuMuc` (dòng 515 đến 524) tạo thư mục rồi mới kiểm lại (dòng 523).
- Vì sao chỉ là Thấp: module cấu hình (`src/models/duong-dan.ts`, hàm `duongThat` dòng 46 đến 53, phân giải phần đường dẫn đã có) từ chối cấu hình này ngay khi khởi động, có test; máy chủ, lệnh sao lưu, lệnh cập nhật, lệnh phục hồi đều đọc cấu hình qua module đó. Chỉ tới được khi gọi thẳng dịch vụ. Không mất, không lộ dữ liệu.
- Gợi ý sửa: cho dịch vụ dùng chung cách phân giải của `src/models/duong-dan.ts`, để phép kiểm đầu thấy chỗ trùng trước khi tạo thư mục.

**D8-02 (Thấp, `ops-docs`).**

- Cách làm lại: mở `docs/HUONG-DAN-DUNG-THU-DOT-6.md`. Tệp có 12 bài (Phần B), rồi Phần C "Những điều chưa có hoặc chưa thử", Phần D "Các giả định đợt 6", Phần E "Câu hỏi gửi người dùng". Không có phần ghi kết quả thử.
- Nên có (như bản đợt 2 đến đợt 5, phép canh D5-07): bảng mỗi bài một dòng với hai ô đánh dấu Đạt, Chưa đạt để trống và cột ghi chú trống; phần thông tin người thử; dòng "- Kết luận chung:" với hai ô chưa đánh dấu.
- Vì sao là Thấp: người thử của Ban không có chỗ ghi kết quả 12 bài; không ảnh hưởng dữ liệu hay quyền.

## 6.1.16 Ghi chú INFO (không tính vào trạng thái)

- **INFO-97 (hạ tầng test, đã xử lý).** Một lượt chạy test trong lúc dựng đợt 6 đã ghi các bản sao lưu vào thư mục `sao-luu` của thư mục cài đặt (thư mục này nằm trong `.gitignore`, không vào kho mã). Nguyên nhân: `tests/dot4-migration.test.ts` chạy lệnh cập nhật bằng tiến trình con trên CSDL cũ; lệnh cập nhật của đợt 6 tự chụp bản "trước khi cập nhật"; tiến trình con thừa hưởng môi trường chưa có `THU_MUC_SAO_LUU` nên dùng mặc định `./sao-luu`. Đã chặn hai lớp: `tests/setup/moi-truong.ts` đặt biến này về thư mục tạm cho mọi tệp test; `tests/setup/khuon-csdl.ts` chụp `du-lieu` và `sao-luu` trước lượt chạy, so lại sau lượt chạy, khác là báo lỗi và đặt mã thoát 1 (không đòi hai thư mục phải vắng mặt từ đầu). Thử đột biến trên một bản chép của kho: bỏ dòng đặt biến thì 14 test của tệp đó vẫn đạt nhưng lượt chạy đỏ, mã thoát 1, câu báo nêu 21 tệp và thư mục mới; không bỏ thì mã thoát 0. Test: `tests/dot6-canh-kho-ma.test.ts` (10 test), trong đó có test chạy lại đúng lệnh đã gây chuyện với môi trường thừa hưởng nguyên xi. Người kiểm không xóa thư mục `sao-luu` đó (việc dọn thuộc Leader); lúc ghi báo cáo này thư mục cài đặt không còn thư mục ấy.
- **INFO-98 (`backend`).** Lệnh phục hồi mở CSDL đang có ở chế độ chỉ đọc để in bảng so sánh. Với CSDL ở chế độ WAL, SQLite tạo hai tệp phụ cạnh nó (`-shm` và một tệp `-wal` rỗng) và không xóa khi đóng, kể cả khi lệnh từ chối. Hai tệp này không phải dữ liệu; tệp CSDL không đổi một byte. Khi phục hồi thật, chúng được đổi tên theo tệp CSDL cũ và màn hình liệt kê ba dòng đổi tên.
- **INFO-99 (`backend`, `ops-docs`).** Dữ liệu cũ sau phục hồi là một nhóm tệp, mỗi tệp thêm đuôi `.truoc-phuc-hoi-<giờ>` vào sau tên cũ (ví dụ tệp chính và tệp `-wal`). Muốn dùng lại dữ liệu cũ phải đổi tên mọi tệp của nhóm về tên cũ. Nếu máy chủ từng bị tắt đột ngột, vài thay đổi cuối chỉ nằm trong tệp `-wal`: mở riêng tệp chính dưới tên mới thì không thấy các thay đổi đó, không có lỗi nào báo (test ghim cả hai chiều). Phần 2 sẽ đối chiếu câu chữ của hướng dẫn phục hồi với điều này.
- **INFO-100 (`ops-docs`).** Sau phục hồi, tài khoản và mật khẩu cũng trở về như lúc sao lưu: mật khẩu đổi sau thời điểm của bản không còn dùng được, tài khoản tạo sau đó không còn. Đúng thiết kế (phục hồi cả CSDL), nhưng người quản trị cần được dặn trước. Phần 2 sẽ xem hướng dẫn có nói không.
- **INFO-101 (`backend`).** Hàm đọc tình trạng sao lưu của dịch vụ (`tinhTrang`, `src/services/sao-luu-service.ts` dòng 773) không tự kiểm quyền như bốn dịch vụ quản trị danh mục; quyền chỉ được xét ở tuyến (`src/api/routes/dot-6.ts` dòng 46). Hiện chỉ có một nơi gọi và nơi đó có cửa quyền. Nội dung trả về chỉ có tên bản, giờ, cỡ, số đếm.
- **INFO-102 (`backend`).** Bộ đếm 6 lượt sao lưu một giờ đếm mọi lệnh POST, kể cả lệnh bị từ chối vì đang có lượt chạy. Bấm lại nhiều lần trong lúc chờ có thể hết lượt sớm. Nghiêng về an toàn.
- **INFO-103 (`backend`).** Ngưỡng đọc từ CSDL: giá trị hỏng (không phải số, âm) thì dùng mặc định; giá trị dương nằm ngoài khoảng cho phép (chỉ có khi ai đó sửa thẳng CSDL) được dùng nguyên như vậy. API luôn kiểm khoảng khi lưu và trang quản trị sửa lại được. Đang hỏng mà Quản trị sửa một ngưỡng thì cả sáu dòng được ghi lại đúng.
- **INFO-104 (`backend`).** Hai câu báo quá dài của cùng một trường viết số theo hai kiểu: câu của tầng kiểm thân lệnh ghi "1000", câu của dịch vụ ghi "1.000".
- **INFO-105 (thiết kế 21.4, 21.14 điểm 5; để Leader và người dùng biết).** Sửa tên, đơn vị tính, căn cứ của một ô thì tiêu đề cột trong tệp xuất của kỳ đã khóa đổi theo; ẩn một việc thì Excel nhiệm vụ của kỳ đã khóa ghi thêm "(đã ẩn từ ngày ...)". Các con số của kỳ đã khóa không đổi (6.1.6).
- **INFO-106 (`backend`).** Mã ô: chữ đầu không gắn với biểu (ô của biểu riêng vẫn đặt được mã bắt đầu bằng S); chữ thường và khoảng trắng hai đầu được nhận rồi viết hoa; hai chữ cái ngoài bảng La-tinh cơ bản mà dạng viết hoa là `S` và `I` (chữ s dài, chữ i không chấm) cũng được nhận và lưu thành `S`, `I` (đo qua API: 201). Mã lưu trong CSDL luôn đúng mẫu.
- **INFO-107 (`backend`, `ops-docs`).** Thư mục sao lưu gốc đã có sẵn (do người quản trị tạo, hoặc là ổ rời) giữ nguyên quyền của nó; hệ thống chỉ đặt quyền riêng cho thư mục gốc khi tự tạo và cho ba thư mục con, và trên Windows không có kiểu quyền này. Bản sao lưu chứa mọi số liệu và mã băm mật khẩu: hướng dẫn nên dặn ai được đọc thư mục đó (phần 2 sẽ xem).
- **INFO-108 (`backend`).** Lệnh cập nhật so và tính lại `tenKhongDau` ở mọi lần chạy (`scripts/cap-nhat-csdl.ts` dòng 153 đến 156); khi không thiếu migration mà có tên lệch thì lần đó ghi cột này mà không sao lưu trước. Cột này suy ra từ `ten`, tính lại nhiều lần cho cùng kết quả, `capNhatLuc` được giữ.
- **INFO-109 (`backend`).** Quy tắc đặt thư mục sao lưu (21.14 điểm 3) cấm chính thư mục cài đặt và sáu thư mục `app`, `dist`, `node_modules`, `prisma`, `public`, `src`; không cấm `scripts`, `tests`, `docs`, `mocks` của thư mục cài đặt. Bốn thư mục này không được phục vụ ra web.
- **INFO-110 (`backend`).** Dấu vết trong nhật ký: lượt sao lưu hỏng ghi một dòng `sao_luu.tao` với kết quả không thành công, không kèm đường dẫn; bản "trước khi cập nhật" không ghi dòng nào (đúng yêu cầu không ghi vào CSDL cũ), nên nhật ký không cho biết đã có bản này, chỉ danh sách sao lưu cho biết. Phục hồi từ bản thiếu tệp PDF vẫn chạy, số tệp thiếu nằm trong dòng nhật ký phục hồi.
- **INFO-111 (`backend`, `ops-docs`).** Chạy lệnh cài đặt để nâng cấp: màn hình in dòng "Đã sao lưu dữ liệu trước khi cập nhật: ..." rồi "Tài khoản quantri đã có. Không thay đổi gì."; không có dòng nào nói cấu trúc dữ liệu đã được cập nhật (dòng "Đã cập nhật cơ sở dữ liệu." chỉ có ở lệnh cập nhật riêng). Người đọc có thể hiểu câu "Không thay đổi gì." là chưa cập nhật.
- **INFO-112 (`backend`).** Tệp khóa "máy chủ đang chạy": nếu máy chủ bị tắt đột ngột và mã tiến trình của nó đang được một chương trình khác dùng, lệnh phục hồi từ chối cho tới khi khởi động lại máy; câu báo có dặn đúng việc này. Khóa ghi trước lần bật máy gần nhất thì không cản (có test). Nghiêng về an toàn.

## 6.1.17 Test tự động, kiểm kiểu, dựng, `npm audit`, thử đột biến

Tệp test mới của phần 1 (11 tệp, 164 test: 163 đạt, 1 test ghim D8-01):

| Tệp | Số test | Nội dung |
|---|---|---|
| `tests/dot6-quyen.test.ts` | 7 | Dịch vụ tự kiểm quyền; Quản trị không nhận số của đơn vị; `HEAD` 405 |
| `tests/dot6-nghiem-thu.test.ts` | 11 | Thêm `S13` và `CHUNG-11` qua API |
| `tests/dot6-so-da-chot.test.ts` | 12 | Kỳ đã khóa không đổi; ẩn và hiện; ranh giới kỳ |
| `tests/dot6-don-vi.test.ts` | 18 | Sửa đơn vị; việc không còn áp dụng |
| `tests/dot6-noi-dung.test.ts` | 10 | Chữ do Quản trị gõ |
| `tests/dot6-nguong.test.ts` | 10 | Ngưỡng |
| `tests/dot6-khoa-nhat-ky.test.ts` | 9 | Khóa lạc quan; nhật ký |
| `tests/dot6-sao-luu.test.ts` | 32 | Sao lưu (31 đạt, 1 ghim D8-01) |
| `tests/dot6-phuc-hoi.test.ts` | 26 | Phục hồi |
| `tests/dot6-nang-cap.test.ts` | 19 | Nâng cấp từ đợt 5 |
| `tests/dot6-canh-kho-ma.test.ts` | 10 | Phép canh thư mục cài đặt |

Tệp trợ giúp mới: `tests/helpers/dot-6.ts`, `tests/helpers/canh-kho-ma.ts`.

- **`npm test` trọn bộ:** lượt đầu (trước khi sửa năm tệp test cũ cuối cùng ở 6.1.3): 79 tệp, 2.574 test, 2.566 đạt, 7 hỏng, 1 ghim; cả 7 test hỏng là test cũ đỏ vì đợt 6 đổi hợp đồng (INFO-96, INFO-92, README, hướng dẫn cập nhật) hoặc vì D8-02. Lượt cuối sau khi sửa: 79 tệp, 2.575 test, 2.573 đạt, 0 hỏng, 2 ghim (D8-01, D8-02), 0 test bị bỏ qua, mã thoát 0, 931 giây (lượt đầu 899 giây). Phép canh thư mục cài đặt không báo gì ở cả hai lượt.
- **`npm run typecheck`:** đạt (gồm cả thư mục `tests`).
- **`npm run build`:** chạy trên bản sao tạm của kho, đạt; thư mục `dist` của kho không bị đụng. Bản dựng không chứa đường dẫn của máy dựng.
- **`npm audit`:** 0 lỗ hổng (315 gói chạy thật, 154 gói phát triển). Đợt 6 không thêm gói phụ thuộc: `package-lock.json` không đổi từ commit `484d139`.
- **Thử đột biến:** phép canh thư mục cài đặt (INFO-97): bỏ biến thì đỏ. Tính nguyên vẹn của nhật ký: làm hỏng lệnh ghi nhật ký thì dữ liệu không được ghi (6.1.10).

## 6.1.18 Những gì chưa kiểm (ghi thật)

1. Các trang của đợt 6 trên trình duyệt, bộ hiển thị hướng dẫn, năm bản hướng dẫn, bài dùng thử đợt 6 (ngoài phép canh phiếu ghi kết quả): thuộc phần 2.
2. Năm tệp `.bat` trên máy Windows thật, kể cả `sao-luu.bat` và `phuc-hoi.bat`: chưa chạy. Mọi lệnh đã chạy bằng đúng tệp lệnh bên trong, trên Linux.
3. Quyền thư mục và tệp của bản sao lưu trên Windows (INFO-107), đổi tên tệp đang bị chương trình khác giữ trên Windows (mã có vòng thử lại riêng cho Windows): chưa đo.
4. Ổ đầy thật: test chỉ chạy khi là quản trị trên Linux (gắn ổ tạm 1 MB); ở môi trường khác test tự bỏ qua. Lượt kiểm này test đã chạy.
5. Hỏng giữa bước đổi tên tệp của lệnh phục hồi (mất điện đúng lúc đang thay CSDL, đường lui "đổi tên trở lại", câu "ĐÃ THAY DỮ LIỆU ... NHƯNG CHƯA CẬP NHẬT ĐƯỢC cấu trúc"): không có chỗ chen lỗi từ ngoài nên chưa thử; chỉ đọc mã.
6. Sao lưu tự động: thử với đồng hồ của test và giờ chờ rút ngắn; chưa chờ tới 1 giờ sáng thật, chưa thử máy chủ chạy liên tục nhiều ngày.
7. CSDL lớn (hàng trăm MB) và kho tệp hàng nghìn tệp PDF: chưa đo thời gian sao lưu, phục hồi.
8. Thư mục sao lưu trên ổ mạng, ổ rời bị rút giữa lượt: chưa thử.
9. Tệp thật của Ban: không dùng trong phần 1.

## 6.1.19 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc; mã của commit `484d139` lấy ra thư mục tạm ngoài kho). Không cài gói.
- Mọi CSDL, kho tệp, thư mục sao lưu, bản chép của kho để dựng và để thử đột biến, máy đợt 5 để đo nâng cấp đều nằm trong thư mục tạm ngoài kho và đã xóa. Thư mục `du-lieu` và `sao-luu` của thư mục cài đặt: người kiểm không ghi gì vào (so danh sách tệp trước và sau các lượt chạy).
- Cổng 3104: không đụng. Máy chủ thử của người kiểm chạy ở cổng 3110 và đã tắt đúng tiến trình mình bật.
- Ra ngoài mạng: chỉ một lần `npm audit`.
- Mật khẩu của các lượt thử sinh ngẫu nhiên, chỉ nằm trong bộ nhớ của test hoặc trong tệp nháp ngoài kho (đã xóa); không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu.
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên, ở commit `5f23524`: cây `src` (283 tệp): `220bd4eba5ee`; mã phía máy chủ (140 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`): `874d599600df`. Các tệp chính của đợt 6 đã đọc:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/services/sao-luu-service.ts` | 859 | `31313aa2fa8b` |
| `src/services/phuc-hoi-service.ts` | 389 | `170a927e1b2c` |
| `src/services/khoa-may-chu.ts` | 94 | `9dcdc32ea493` |
| `src/core/sao-luu.ts` | 172 | `9a9462783af5` |
| `src/core/danh-muc.ts` | 258 | `7aee6fa76ec2` |
| `src/services/quan-tri-nhiem-vu-service.ts` | 266 | `ebc43e0fdd11` |
| `src/services/quan-tri-chi-tieu-service.ts` | 181 | `37a5f5e9c071` |
| `src/services/quan-tri-nguong-service.ts` | 47 | `7f44d5a93384` |
| `src/services/quan-tri-don-vi-service.ts` | 187 | `8436f1b76d0a` |
| `src/api/routes/dot-6.ts` | 48 | `b41e85d11a5b` |
| `src/models/duong-dan.ts` | 112 | `c9ee28571732` |
| `src/models/env.ts` | 120 | `d60351580040` |
| `scripts/cap-nhat-csdl.ts` | 184 | `d1730615b971` |
| `scripts/sao-luu.ts` | 41 | `d01becf645a8` |
| `scripts/phuc-hoi.ts` | 134 | `51bbf7824ecf` |
| `prisma/migrations/20261230060000_dot_6/migration.sql` | 11 | `1773f0f155e9` |
| `ARCHITECTURE.md` | 2447 | `6080661dacc9` |

---

# HỒ SƠ ĐỢT 5, PHẦN 2 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 5 phần 2 (kết luận của đợt 5) và, sau nó, báo cáo đợt 5 phần 1 cùng toàn bộ hồ sơ đợt 4, đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 1 của đợt 6. Các số và dòng trạng thái trong phần này là của thời điểm đó: dòng `PASSED` ngay dưới đây là kết luận của đợt 5 (Leader đã commit ở `484d139`), không phải trạng thái của đợt 6.

Trạng thái: `PASSED` (đợt 5, kết luận sau phần 2, ở commit `8ef3dc0` cộng các tệp test và báo cáo này chưa commit: ba phát hiện mức Thấp của phần 2 là D7-01, D7-02, D7-03 đã sửa và kiểm lại đạt; không còn phát hiện từ mức Thấp trở lên; `npm test` trọn bộ một lượt xanh hết). Đợt 4: `PASSED` ở commit `198629b`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 5 (tổng quan, biểu đồ, bảng từng đơn vị, hồ sơ đơn vị, xuất Excel và Word), phần 2: trang trên trình duyệt thật, giao diện, hướng dẫn, rà soát chung; kết luận của đợt 5

- **Trạng thái:** `PASSED`. Phần 2 có ba phát hiện mức Thấp: D7-01 (`frontend`), D7-02 và D7-03 (`ops-docs`). Cả ba đã sửa, người kiểm đo lại đạt và đã ghim bằng test. Không có phát hiện mức Trung bình, Cao hay Nghiêm trọng. Sáu ghi chú INFO của phần 1 đã được xử lý và kiểm lại (INFO-82, 83, 84, 86, 88, 89); ba ghi chú còn lại do Leader quyết (INFO-85 chờ hỏi người dùng, INFO-87 để đợt gia cố, INFO-90 đã rút). Phần 2 thêm 6 ghi chú INFO (INFO-91 đến INFO-96), không tính vào trạng thái.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của các agent khác).
- **Mốc mã:** commit `8ef3dc0`. Ngoài thư mục `tests/` và tệp báo cáo này, cây làm việc sạch. Mã tính năng đứng yên từ commit `143d6f9`; hai commit sau đó (`7bc3d7b`, `8ef3dc0`) chỉ đổi ba tệp tài liệu. Cây `src` (255 tệp) có mã băm gộp `84f0aa770b09`; mã phía máy chủ (130 tệp) có mã băm gộp `b2eda87b2f06` (cách tính ở 5.2.13). Trong lúc kiểm phần 2 mã đổi ba lần (`139d6c8`, `ebc019c`, `143d6f9`); phép đo nào làm trên bản nào được ghi ở từng mục, và các phép đo chính trên trang đã làm lại trên bản dựng cuối.
- **`npm test`:** 68 tệp, **2.274 test: 2.274 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0, một lượt chạy trọn trong 718 giây. `npm run typecheck` đạt. `npm run build` trên bản sao tạm đạt (39 tệp, trùng từng byte với bản dựng Leader đưa). `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 5, PHẦN 2" ngay dưới đây là kết quả hiện hành và là kết luận của đợt 5. Báo cáo phần 1 của đợt 5 và toàn bộ hồ sơ đợt 4, đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 5, PHẦN 1". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 5, PHẦN 2

## 5.2.1 Kết luận của đợt 5

Bốn điều kiện nghiệm thu của đợt 5 (đặc tả mục 15):

1. **Tổng trên biểu đồ bằng tổng trong bảng và trong tệp Excel:** đạt. Phần 1 đã chứng minh ở phía máy chủ (5.1.6). Phần 2 đọc số từ chính màn hình: 12 số chung × 2 quý, mỗi số lấy từ 8 nơi (cột của biểu đồ, bảng theo loại đơn vị, tổng các dòng của bảng từng đơn vị, dòng cộng, tệp Excel, tệp Word và hai phép cộng tay): 0 chỗ lệch (5.2.5).
2. **Báo cáo chưa xác nhận không được tính:** đạt. Ngoài test của phần 1 (5.1.5), người kiểm làm đúng Bài 4 của hướng dẫn trong trình duyệt: trước khi xác nhận báo cáo quý II của Xã Mẫu 02, ô S01 là 2 và trang ghi 1/22; bấm xác nhận thì thành 5 và 2/22. Test làm lại đúng việc đó trên bộ mẫu và đo thêm: hủy xác nhận thì mọi số trở lại đúng như cũ (5.2.8).
3. **Không chỗ nào hiện thứ hạng:** đạt. Không có chữ xếp hạng trên 17 trạng thái trang của bốn vai; bảng từng đơn vị không có nút sắp theo số; thứ tự dòng luôn là loại đơn vị rồi tên (5.2.5).
4. **Các trang đúng `GIAO-DIEN.md`:** đạt. Đo ở 320, 375, 768, 1280 px: không tràn ngang, chữ từ 16 px, vùng bấm cao từ 44 px, tương phản từ 5,37:1, vòng tiêu điểm thấy được ở mọi điểm dừng của phím Tab (5.2.5).

Các điều khác đã kiểm trong phần 2:

5. **Bấm được mọi con số (đặc tả mục 11):** sau khi sửa D7-01, mọi con số do đơn vị tạo nên trên trang tổng hợp đều mở đúng danh sách đơn vị; số của danh mục mở trang Danh mục nhiệm vụ. Những chỗ còn là chữ thường được xét từng chỗ ở 5.2.7 và đều là ngoại lệ hợp lý.
6. **Quyền trên trang thật:** đơn vị chỉ thấy hồ sơ của mình, không thấy mức giữa và cờ cao bất thường (cả trong trang và trong dữ liệu trình duyệt nhận về); quản trị gặp trang "Không có quyền"; chưa đăng nhập thì bị đưa về trang đăng nhập và API trả 401; đăng xuất rồi bấm Back không lộ số (5.2.5).
7. **Chèn mã trên trang (XSS):** tên đơn vị, khó khăn, đề xuất, lý do chậm chứa thẻ HTML, mã lệnh, liên kết `javascript:`, chuỗi 260 ký tự không khoảng trắng, ký tự đảo chiều chữ: 20 trạng thái trang đều hiện nguyên văn, không mã nào chạy, không phần tử lạ, không tràn ngang; tệp Excel và Word không có ô công thức, liên kết hay trường (5.2.5).
8. **Sáu chỗ sửa theo ghi chú của phần 1** đúng như mô tả, có test (5.2.4).
9. **Hướng dẫn:** mười bài của hướng dẫn tự thử đợt 5 đi được từ đầu tới cuối trên bộ mẫu sau khi sửa D7-02; Phần 4 của hướng dẫn cập nhật (đợt 4 lên đợt 5) làm thật trên bản sao: không mất gì, không đổi lược đồ; README và `.env.example` khớp mã (5.2.8).
10. **Rà soát chung:** không bí mật trong mã và tài liệu; không tên đơn vị thật, tên đăng nhập thật ngoài các tên được phép; `npm audit` 0 lỗ hổng; đợt 5 không thêm gói phụ thuộc nào (5.2.9).
11. **Kết luận của đợt 5: `PASSED`.** Sáu ghi chú INFO mới ở 5.2.10 để Leader cân nhắc; không ghi chú nào chặn kết luận.

## 5.2.2 Bảng phát hiện

| Mã | Mức | Nội dung ngắn | Thuộc về | Tình trạng |
|---|---|---|---|---|
| D7-01 | Thấp | Bảng "Việc giao riêng" của trang Tổng quan: 56 số của bốn cột danh mục (số việc, có thời hạn, mỗi quý, mỗi năm) là chữ thường, không bấm được. Trái đặc tả mục 11 ("mọi con số trên trang tổng hợp đều bấm vào được") và thiết kế 20.14 điểm 1 (các số này là liên kết sang trang Danh mục nhiệm vụ) | `frontend` | Đã sửa ở `143d6f9`, kiểm lại đạt (5.2.6) |
| D7-02 | Thấp | Hướng dẫn tự thử đợt 5: Bài 7 và Bài 10 ghi số của lúc chưa làm Bài 4 dù hướng dẫn bảo làm theo thứ tự; Bài 8 bảo Lãnh đạo bấm một nút không có; sáu chỗ trích chữ không đúng màn hình | `ops-docs` | Đã sửa ở `7bc3d7b` và `8ef3dc0`, kiểm lại đạt (5.2.8) |
| D7-03 | Thấp | `README.md` chưa cập nhật cho đợt 5: còn ghi bản đợt 4, còn kể tổng hợp và xuất tệp là việc chưa có, thiếu liên kết tới hướng dẫn đợt 5 | `ops-docs` | Đã sửa ở `7bc3d7b`, kiểm lại đạt (5.2.8) |

Ghi chú INFO của phần 1 sau phần 2:

| Mã | Kết quả |
|---|---|
| INFO-82, INFO-83 | `core-lead` đã sửa ở `ebc019c`: hai tình huống ô trống được ghi khác nhau và thống nhất giữa Word, Excel, trang; có câu ghi chú khi có đơn vị đã xác nhận mà chưa tính được. Kiểm lại đạt (5.2.4) |
| INFO-84 | `backend` đã sửa ở `ebc019c`: `HEAD` vào ba đường dẫn xuất tệp nhận 405, không dựng tệp, không trừ lượt, không ghi nhật ký. Kiểm lại đạt (5.2.4) |
| INFO-85 | Leader hỏi người dùng (quy tắc của đặc tả mục 9). Không chặn kết luận |
| INFO-86 | Giữ thiết kế 17.3.2; `frontend` thêm một câu chú ở dòng "Đơn vị có việc quá hạn", hướng dẫn thêm điểm 21. Kiểm lại đạt (5.2.4) |
| INFO-87 | Leader để vào đợt gia cố khi mở ra Internet. Không chặn kết luận |
| INFO-88 | `core-lead` đã sửa ở `ebc019c`. Kiểm lại đạt (5.2.4) |
| INFO-89 | `core-lead` đã sửa ở `ebc019c`: bỏ ký tự định dạng không nhìn thấy ở cửa vào và khi xuất tệp. Kiểm lại đạt; phần còn lại ghi ở INFO-94 |
| INFO-90 | `ops-docs` rút lại; hướng dẫn đợt 5 không có câu đó |

## 5.2.3 Năm test đỏ để lại từ phần 1

Cả năm là test quét trang hoặc quét tài liệu, đỏ vì trang và tài liệu đổi đúng theo thiết kế đợt 5, không vì lỗi mã. Đã sửa test cho khớp hiện trạng, không nới ý nghĩa:

- `tests/dot3-tai-lieu.test.ts`: bảng đếm số bài của các bản hướng dẫn thêm bản đợt 5 (10 bài, 10 dòng phiếu).
- `tests/dot4-phan-2.test.ts`: đoạn mở đầu của hướng dẫn cập nhật nay có bốn phần, Phần 4 là phần dùng cho bản hiện tại; test ghim đủ bốn tiêu đề theo đúng thứ tự.
- `tests/dot4-phan-3.test.ts` (2 test): câu lưu ý của INFO-77 nay nói "trên đây" vì đứng dưới danh sách; khối rỗng của INFO-78 có câu riêng; test ghim vị trí câu so với danh sách và ghim rằng hai câu không cùng hiện.
- `tests/quet-tinh.test.ts`: nơi gọi hàm tải tệp tăng từ bốn lên sáu (hồ sơ đơn vị của Ban, khối "Xuất báo cáo"); test ghim thêm rằng hai nơi mới chỉ đưa vào địa chỉ mã số do máy chủ trả về hoặc một trong bốn đường dẫn cố định, và bốn đường dẫn ấy đòi quyền xem toàn tỉnh trước mọi bước khác.

Bốn tệp này: 72 test, 72 đạt.

## 5.2.4 Kiểm lại các chỗ sửa theo ghi chú của phần 1 (commit `ebc019c`)

Test: `tests/dot5-phan-2.test.ts` (17 test), `tests/dot5-tong-hop.test.ts` (18 test, sửa các test về ô trống cho thiết kế mới), `tests/dot4-bang-tinh.test.ts`, `tests/dot4-muc.test.ts`.

- **INFO-82, INFO-83.** Hai tình huống: (A) chưa có báo cáo nào được xác nhận: Word ghi "Chưa có số liệu", Excel ghi dấu gạch ngang; (B) có đơn vị đã xác nhận nhưng không đơn vị nào tính được: cả hai tệp ghi "Chưa tính được". Đúng ở sáu số tự tính của Word theo quý, hai dòng cuối quý và bảng tỷ lệ của Word cả năm, dòng cộng và hai cột cuối quý của Excel (kể cả dòng từng đơn vị). Câu ghi chú có mặt đúng lúc và đúng chữ ở ba nơi. Số "chưa tính được" API trả về bằng số người kiểm tự đếm trên bộ dữ liệu tự tạo. Trên trang thật (bản `143d6f9`): hạ một số liệu nền đã xác nhận về chưa xác nhận thì cột của loại đơn vị đó ở trang Số liệu ghi "Chưa tính được" ở cả sáu dòng, tệp Excel và Word ghi cùng chữ (sửa thẳng trong CSDL của bản sao, đo xong thì trả CSDL về bản gốc).
- **INFO-84.** Thẩm định và Lãnh đạo gửi `HEAD` vào bốn địa chỉ xuất và sáu địa chỉ sai tham số: đều 405, có `Allow: GET`, không tên tệp, thân rỗng. Chưa đăng nhập vẫn 401, đơn vị và quản trị vẫn 403 (quyền được xét trước). 40 lệnh `HEAD` liên tiếp không ghi dòng nhật ký nào và không trừ lượt: sau đó vẫn tải được đủ 30 tệp, tệp thứ 31 mới bị 429, nhật ký có đúng 30 dòng xuất. Các đường dẫn đọc khác của đợt 5 trả lời `HEAD` như `GET` và không ghi nhật ký (xem thêm INFO-96).
- **INFO-86.** Câu trên trang đúng từng chữ: "Tính đến hôm nay. Chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn; các việc đó nằm ở nhóm "Chưa có số liệu"." Thấy trên trang Tổng quan thật, ngay dưới dòng "Đơn vị có việc quá hạn".
- **INFO-88.** Bảng số âm viết tay (ví dụ âm 500 nghìn đồng hiện "-0,5", âm 1.234.500 nghìn đồng hiện "-1.234,5") và phép đối xứng với số dương cho 3.000 giá trị: đạt. Ô nhập vẫn từ chối số âm.
- **INFO-89.** 18 ký tự không nhìn thấy và toàn bộ nhóm ký tự định dạng của Unicode (hơn 150 mã) bị bỏ ở bốn hàm chuẩn hóa; 134 chữ cái tiếng Việt ở cả hai dạng mã không bị đổi; tên đăng nhập có ký tự lạ vẫn bị từ chối chứ không bị sửa ngầm. Qua đường thật: nhập danh sách đơn vị có tên chỉ khác nhau ở ký tự không nhìn thấy thì bị báo trùng; đơn vị lưu khó khăn, đề xuất có ký tự đảo chiều thì CSDL nhận chữ sạch; dữ liệu cũ còn ký tự lạ (ghi thẳng vào CSDL) thì ba tệp xuất không còn ký tự nào thuộc nhóm đó, chữ còn lại nguyên vẹn.

## 5.2.5 Trang trên trình duyệt thật

Cách làm: dựng bản sản xuất từ một bản sao tạm ngoài kho, chạy ở cổng 3110 với ngày giả lập 15/07/2027 và bộ mẫu 23 đơn vị; trình duyệt Chromium không giao diện, điều khiển bằng kịch bản; đăng nhập qua trang thật bằng chín tài khoản của bốn vai (tám tài khoản mẫu và quản trị). Sáu trang của đợt 5: Tổng quan, Số liệu, Bảng từng đơn vị, Khó khăn và đề xuất, danh sách mở từ một con số, Hồ sơ đơn vị. Mỗi lần mã đổi, người kiểm dựng lại và đo lại; số dưới đây là của bản dựng cuối (`143d6f9`, mã của `8ef3dc0`) trừ khi ghi khác.

- **Số đọc từ màn hình.** 12 số chung × 2 quý; mỗi số lấy từ 8 nơi: nhãn cột của biểu đồ, dòng cộng của bảng theo loại đơn vị, tổng ba loại, dòng cộng của bảng từng đơn vị, tổng người kiểm tự cộng các dòng "Đã xác nhận" trên màn hình, ô cộng trong Excel, tổng tự cộng các dòng đã xác nhận trong Excel, bảng số liệu trong Word. 24 bộ số, 0 chỗ lệch. Chiều cao cột của biểu đồ tỷ lệ với số (sai không quá 2 px). Dòng cộng quý I: 18, 5, 10, 2, 1, 4, 32, 17, 23, 5, 17, 10 (8 đơn vị đã xác nhận); quý II: 2, 0, 1, 0, 0, 1, 5, 6, 4, 0, 3, 1 (1 đơn vị).
- **Con số bấm được.** 963 liên kết số trên 11 trạng thái trang (Tổng quan 2 kỳ, Số liệu 6 lựa chọn kỳ và chỉ tiêu, Bảng từng đơn vị 3 kiểu xem), 460 địa chỉ khác nhau: 459 mở danh sách đơn vị, 1 mở trang Danh mục nhiệm vụ. Mở cả 459 danh sách: số dòng (hoặc tổng các dòng, hoặc tỷ lệ) khớp con số trên trang và con số ở tiêu đề danh sách; dòng xếp theo loại đơn vị rồi theo tên: 0 chỗ lệch (4 chỗ kịch bản báo vì chữ của liên kết kèm chữ "đơn vị"; xét tay: 22 trên trang, 22 ở tiêu đề, 22 dòng). Bấm chuột thật 57 con số trên ba trang: mở đúng địa chỉ, con số ở tiêu đề khớp, nút "Quay lại" về đúng trang cũ; 4 trong số đó là số danh mục và mở trang Danh mục nhiệm vụ. Trước khi sửa D7-01 (bản `139d6c8`) phép đo này ra 851 liên kết; phần chênh 112 đúng bằng 56 số danh mục trên hai kỳ của trang Tổng quan.
- **Bảng từng đơn vị (đặc tả mục 11).** Hai kỳ, mỗi kỳ 22 dòng: xếp theo loại đơn vị rồi theo tên; không tiêu đề cột nào bấm được, không thuộc tính sắp xếp, không nút hay ô chọn nào có chữ sắp, xếp; bấm và bấm đôi 15 tiêu đề cột không làm đổi thứ tự. Số 0 hiện là 0 (42 ô ở quý I, 36 ô ở quý II); ô chưa có số liệu hiện dấu gạch kèm chữ "Chưa có số liệu". Ô cao bất thường (Xã Mẫu 07, quý II, số 30) có nền màu hổ phách sáng, chữ sẫm đậm và chữ "Cao bất thường", khác hẳn bốn mức đậm nhạt thường (mỗi mức có vạch riêng ngoài màu). Người kiểm tính lại mức đậm nhạt của mọi ô theo quy tắc 20.3: 0 ô sai. Bốn kiểu lọc (loại đơn vị; có số cao bất thường; còn ô chưa có số liệu; chưa nộp báo cáo) cho đúng tập dòng; tìm tên có dấu và không dấu cho cùng kết quả (6 cặp từ khóa); dòng cộng không đổi khi lọc hay tìm, và trang ghi rõ "Dòng cộng là của cả tập theo loại đang chọn, không chỉ các dòng đang hiện." Báo cáo chờ xác nhận có hiện và có ghi tình trạng; dòng cộng chỉ tính báo cáo đã xác nhận (8/22 ở quý I, 1/22 ở quý II).
- **Vai và quyền.** 35 trạng thái trang của thẩm định, lãnh đạo và đơn vị: không chữ nào thuộc nhóm xếp hạng (hạng, xếp, đứng đầu, đứng cuối, cao nhất, thấp nhất, dẫn đầu, đội sổ, thi đua và các chữ tương tự), cả phần nhìn thấy và phần ẩn. Đơn vị (Xã Mẫu 01) mở hồ sơ của mình: không có "Mức giữa", "Cao bất thường", "Từ đầu năm", không tên đơn vị khác; trình duyệt chỉ gọi ba địa chỉ (thông tin phiên, đơn vị của mình, trạng thái hệ thống). Đơn vị gõ thẳng 9 địa chỉ của Ban hoặc của đơn vị khác: không lời gọi tổng hợp nào được gửi đi, lời gọi tới đơn vị khác nhận 404, không số nào của nơi khác hiện ra. Quản trị gõ 5 địa chỉ tổng hợp: trang "Không có quyền", không lời gọi tổng hợp; quản trị mở hồ sơ một đơn vị thì chỉ thấy phần thông tin để quản lý tài khoản, không có số tổng hợp. Chưa đăng nhập: 7 địa chỉ trang đều bị đưa về trang đăng nhập; 3 địa chỉ API và tệp xuất trả 401. Sau khi đăng xuất: không còn cookie phiên, các kho lưu của trình duyệt trống (chỉ còn một mốc thời gian hoạt động); bấm Back bốn lần không hiện lại số nào.
- **Hồ sơ đơn vị của Ban.** Có cột "Từ đầu năm" và "Mức giữa đơn vị cùng loại"; hai số cuối quý lấy số của quý gần nhất, không cộng dồn; số riêng CA1, CA2 của Cơ quan Mẫu B hiện ở đây và không có trong danh sách chọn chỉ tiêu của trang Số liệu. Bộ mẫu không có đơn vị mang biểu riêng của Viện Kiểm sát hay Tòa án nên hai biểu đó chỉ được kiểm ở phía máy chủ (phần 1).
- **Khó khăn, đề xuất.** Ban xem được danh sách của mọi đơn vị trong kỳ, lọc theo loại đơn vị.
- **Đo theo `GIAO-DIEN.md` (mục 19, 22).** Bảy trạng thái trang (Tổng quan, Số liệu, Bảng từng đơn vị, Khó khăn và đề xuất, danh sách mở từ con số, hồ sơ một xã, hồ sơ Cơ quan Mẫu B) × bốn bề rộng (320, 375, 768, 1280 px) × hai trạng thái (dòng thu gọn đóng, mở): 56 lần đo. Không lần nào tràn ngang; không chữ nào dưới 16 px; mọi vùng bấm cao từ 44 px. Ở 320 và 375 px mọi vùng bấm cũng rộng từ 44 px; ở 768 và 1280 px các liên kết số trong bảng dày hẹp hơn 44 px theo chiều ngang (299 liên kết ở Tổng quan, 38 ở Số liệu, 13 đến 35 ở Bảng từng đơn vị), đúng điều đã chốt ở `GIAO-DIEN.md` mục 22 (từ 720 px vùng bấm của con số cao 44 px, rộng theo chữ, để bảng 12 cột không giãn). Tương phản chữ thấp nhất 5,37:1. Không thuộc tính `style` hay mã lệnh viết thẳng trong trang. Dải "Số liệu minh họa" có trên mọi trang. Ngày do hệ thống viết đều đủ hai chữ số ngày và tháng (chuỗi "16/3/2022" trên hồ sơ Cơ quan Mẫu B là chữ trong tên một nhiệm vụ của danh mục). Mỗi bề rộng 120 yêu cầu mạng, 0 yêu cầu ra ngoài; không lỗi trên bảng điều khiển của trình duyệt.
- **Bàn phím.** Bấm phím Tab thật qua 7 trang ở 1280 px (thẩm định) và 375 px (lãnh đạo): mọi điểm dừng đều có vòng tiêu điểm nhìn thấy (viền liền 3 px, cách 2 px; trên nền tối dùng màu sáng), không điểm dừng nào nằm ngoài màn hình; trang Tổng quan ở 1280 px có 316 điểm dừng.
- **Điện thoại (375 px).** Khối tình hình và bảng từng đơn vị chuyển thành các dòng thu gọn; mở ra thì các số bấm được; không thanh cuộn ngang.
- **Chèn mã trên trang.** Ghi thẳng vào CSDL của bản sao: tên đơn vị, khó khăn, đề xuất, lý do chậm chứa thẻ `<script>`, thẻ ảnh có `onerror`, liên kết `javascript:`, chuỗi 260 ký tự liền, ký tự đảo chiều chữ. 10 trang × 2 bề rộng: chữ hiện nguyên văn, không hộp thoại nào bật, không phần tử nào bị chèn, không tràn ngang, không yêu cầu nào ra ngoài. Ô tìm tên với chuỗi có thẻ: vô hại. Mã trang không có chỗ chèn HTML thô (test quét đã ghim từ các đợt trước, vẫn đạt).
- **Lời nhắc của đặc tả mục 12.** Đợt 5 không thêm ô viết tự do hay nút tải lên nào (chỉ có ô tìm tên đơn vị). Hai ô viết của Ban trên hồ sơ đơn vị ("Lý do hủy xác nhận", "Ý kiến trả lại") có lời nhắc ngay cạnh.
- **Mạng và bộ nhớ trình duyệt.** Không yêu cầu nào ra ngoài máy chủ của hệ thống; không lỗi trên bảng điều khiển của trình duyệt; không số liệu nào nằm lại trong bộ nhớ của trình duyệt sau khi đăng xuất.

## 5.2.6 D7-01: 56 số danh mục ở bảng "Việc giao riêng"

- **Trước khi sửa** (`139d6c8`, `ebc019c`): bốn cột số việc, có thời hạn, mỗi quý, mỗi năm của 13 nhóm và dòng cộng là chữ thường. Thiết kế 20.14 điểm 1 ghi các số này là liên kết sang trang Danh mục nhiệm vụ.
- **Sau khi sửa** (`143d6f9`, chỉ đổi `src/components/tong-hop/tong-quan-khoi.tsx`): bảng có 160 liên kết ở cả 1280 px và 375 px: 56 liên kết tới `/nhiem-vu`, 104 liên kết mở danh sách đơn vị, không liên kết nào khác; 8 ô còn lại là dấu gạch của dòng cộng (cột không có nghĩa khi cộng). Vùng bấm 17 × 44 px ở 1280 px và 44 × 44 px ở 375 px. Bấm chuột và bấm Enter đều mở trang "Danh mục nhiệm vụ" (79 dòng, 14 bảng nhóm). Không yêu cầu ra ngoài, không tràn ngang.
- **Test:** `tests/dot5-phan-2.test.ts` dựng bảng với dữ liệu thật của bộ dữ liệu tự tạo: số liên kết tới `/nhiem-vu` bằng (số nhóm + 1) × 4, đúng từng số theo thứ tự, dòng cộng bằng tổng các nhóm, không còn chữ số trần nào ngoài liên kết.
- Liên kết mở cả trang danh mục, không nhảy tới nhóm của dòng: xem INFO-92.

## 5.2.7 Những con số còn là chữ thường: xét theo đặc tả mục 11 và thiết kế 20.2.9

Đặc tả: "Mọi con số trên trang tổng hợp đều bấm vào được để xem danh sách đơn vị tạo nên số đó." Thiết kế 20.2.9: mỗi con số tổng hợp đi kèm một khóa; có khóa thì bấm được. Người kiểm liệt kê mọi chữ số không nằm trong liên kết trên sáu trang và xét từng loại:

| Chỗ | Vì sao không phải lỗi |
|---|---|
| Câu "Số liệu tổng hợp đang tính trên X/Y đơn vị đã xác nhận" | Câu nói về phạm vi. Số X bấm được ngay bên dưới ở cột "Đã xác nhận" của khối tình hình (Tổng quan) và ở bảng số đơn vị đã tính (Số liệu) |
| Số giữa vòng tình hình ("1/23") | Nhãn của hình vẽ; chú giải cạnh vòng mang cùng các số và bấm được |
| Số 12 trong câu "Chỉ tính các đơn vị phải nhập 12 số chung." | Hằng số của biểu, không do đơn vị tạo nên |
| "Dòng cộng chỉ tính báo cáo đã xác nhận: 1/22 đơn vị." ở Bảng từng đơn vị | Câu nói về phạm vi; danh sách đơn vị nằm ngay trong bảng, có cột tình trạng |
| Câu so với quý trước cạnh biểu đồ | Câu chữ; hai số của hai quý là hai cột của biểu đồ và hai ô của bảng, bấm được |
| Ô số của từng đơn vị ở Bảng từng đơn vị và ở danh sách mở từ một con số | Số của đúng một đơn vị: "danh sách đơn vị tạo nên số đó" chính là dòng đó; tên đơn vị bấm được sang hồ sơ |
| Số trong Hồ sơ đơn vị | Số của một đơn vị, như trên |
| Câu tóm tắt trên dòng đang đóng ở điện thoại ("12 đơn vị, 7 chưa nộp") | Nhãn của nút mở; mở ra thì từng số bấm được |
| Ngày, hạn nộp, mã nhiệm vụ | Không phải số tổng hợp |

Người kiểm đánh giá: không chỗ nào trái đặc tả. Mọi số tổng hợp do nhiều đơn vị tạo nên đều có một chỗ bấm được trên cùng trang. Ghi lại ở INFO-91 để lần sau có người hỏi thì có sẵn câu trả lời.

## 5.2.8 Hướng dẫn và tài liệu

- **Hướng dẫn tự thử đợt 5** (`docs/HUONG-DAN-DUNG-THU-DOT-5.md`, 10 bài). Người kiểm làm từng bước bằng trình duyệt trên bản `143d6f9`: 78 điều đối chiếu khớp, các điều không khớp gom thành D7-02:
  - Bài 7 (Excel, Word) và Bài 10 (điện thoại) ghi số của lúc chưa làm Bài 4, trong khi hướng dẫn bảo "Thử theo thứ tự các bài". Sau Bài 4 máy cho: Word quý II "tính trên 2/23" và "2/22"; dòng cộng Excel 5, 1, 2, 0, 0, 1, 7, 6, 6, 1, 3, 3; xã, phường có 2 đã xác nhận và 3 đã gửi; Xã Mẫu 02 "Đã xác nhận".
  - Bài 8 bước 2 bảo Lãnh đạo "bấm Xác nhận" và chờ lỗi 403: Lãnh đạo không có nút đó ở trang nào.
  - Sáu chỗ trích chữ không đúng màn hình: hạn nộp ở phần chọn kỳ; tên khối "Thanh tiến độ 10 việc chung"; "dòng Công an" ở phần số riêng; cột tình trạng "Chưa nộp báo cáo"; bảng tỷ lệ "cuối tệp"; bước tìm tên không nhắc đưa hai ô lọc về mặc định.
  - **Sau khi sửa** (`7bc3d7b`, sót ba chỗ; `8ef3dc0` sửa nốt): các bài sau Bài 4 ghi số sau Bài 4 và nói rõ "sau Bài 4"; bảng số ở đầu có thêm dòng "Sau Bài 4" (toàn tỉnh 2 / 5 / 1 / 15; 2 / 22); Bài 8 dùng báo cáo đang chờ xác nhận của Xã Mẫu 03 và có bước đối chứng của Phòng 2 (người kiểm mở bằng hai tài khoản: Lãnh đạo không có nút thẩm định nào, Phòng 2 có "Xác nhận" và "Trả lại"); các chữ trích đúng màn hình; bảng "Tỷ lệ theo từng quý" được tả là ở cuối mục 2, ngay trước mục 3.
  - **Test:** `tests/dot5-huong-dan.test.ts` (11 test). Bốn test dựng bộ mẫu rồi làm đúng việc của Bài 4 và đo số trước, sau, và sau khi hủy xác nhận (trang, Excel, Word), đọc vị trí bảng tỷ lệ trong Word cả năm. Năm test đọc hướng dẫn và so với các số đó. Chạy tệp test này với tài liệu của từng commit: 6 test đỏ với tài liệu của `143d6f9`, 3 test đỏ với `7bc3d7b`, xanh hết với `8ef3dc0`.
- **README (D7-03).** Sau khi sửa: ghi bản hiện tại là đợt 5; có mục "Đợt 5 có gì" (bảy dòng, người kiểm đối chiếu từng dòng với trang thật: đúng) và "Đợt 5 chưa có gì"; dẫn tới đủ bảy tệp hướng dẫn trong `docs`; dòng về hướng dẫn cập nhật có đợt 4 lên đợt 5. Hai test ghim.
- **Phần 4 của hướng dẫn cập nhật (đợt 4 lên đợt 5).** Làm thật trong thư mục tạm: lấy cây của commit `198629b` (đợt 4), dựng CSDL, tạo quản trị, nạp bộ mẫu; rồi chép cây của `143d6f9` đè lên, giữ thư mục dữ liệu; chạy lại các bước của `cai-dat.bat` bằng chính các lệnh `npm` mà tệp đó gọi (riêng bước `npm ci` không chạy vì người kiểm không được cài gói; dùng lại thư mục gói của kho, vốn khớp tệp khóa không đổi). Kết quả: bước cập nhật CSDL báo "Cơ sở dữ liệu đã đúng bản, không cần cập nhật."; bước tạo quản trị báo đúng câu "Tài khoản quantri đã có. Không thay đổi gì."; trước và sau đều 4 bước dựng CSDL, 25 bảng (tính cả bảng của công cụ dựng CSDL), 260 cột, cùng mã băm lược đồ; 17 báo cáo quý, 24 mục dự án và nhà đất, 23 đơn vị, 26 tài khoản y nguyên; dòng cộng quý I vẫn 18, 5, 10, 2, 1, 4, 32, 17, 23, 5, 17, 10; thanh mục của bốn vai đúng bảng trong hướng dẫn; bốn câu máy báo mà hướng dẫn trích đều có trong mã hoặc trong `cai-dat.bat`. Bản dựng từ cây này trùng từng byte với bản Leader đưa.
- **Chỗ sửa ở hướng dẫn đợt 2, 3, 4.** Thanh mục có thêm "Số liệu"; hồ sơ đơn vị nay dẫn tới danh sách dự án, nhà đất bằng hai liên kết "Xem các mục: ..." thay cho liệt kê từng mục. Mở trên trang thật: đúng (hai liên kết mở danh sách đã lọc theo đơn vị).
- **Hướng dẫn đợt 1.** Câu "Trang Tổng quan sẽ có ở đợt 5" đã bỏ.
- **`.env.example`.** Đủ 17 biến, trùng tên với 17 biến mà `src/models/env.ts` đọc; mọi dòng là chú thích; đợt 5 không thêm biến. Tệp này và `package.json`, `package-lock.json`, `prisma/`, `scripts/`, các tệp `.bat` không đổi từ `198629b`.
- **Không có trong tài liệu:** mật khẩu, tên đơn vị thật, lời hứa về tính năng chưa có. Mục "Đợt 5 chưa có gì" của README nói đúng ba việc để sau (quản trị danh mục và sao lưu ở đợt 6; mẫu thể thức của Ban cho bản Word; ý kiến của bộ phận công nghệ thông tin trước khi chạy chính thức).

## 5.2.9 Rà soát chung

- **Bí mật.** Hai tệp test quét (`tests/bi-mat.test.ts`, `tests/quet-tinh.test.ts`) đạt trên toàn bộ mã, tài liệu, test và báo cáo này: không khóa, không mật khẩu, không đường dẫn nội bộ của máy phát triển, không địa chỉ thư, không số điện thoại.
- **Tên thật.** Người kiểm đọc tệp danh sách thật của Ban trong bộ nhớ (không chép vào kho, không in tên) rồi dò 195 tên đơn vị và 195 tên đăng nhập trong 390 tệp chữ của dự án. Tên đăng nhập thật: 0 lần xuất hiện. Tên đơn vị: 11 tên xuất hiện, cả 11 là tên được phép (tên Ban, và 10 tên cơ quan trùng với tên nhóm nhiệm vụ trong danh mục 14 nhóm của đặc tả). Dữ liệu mẫu, test và hướng dẫn chỉ dùng tên có chữ "Mẫu".
- **`npm audit`:** 0 lỗ hổng trên 481 gói (315 gói chạy, 154 gói phát triển).
- **Gói phụ thuộc.** Đợt 5 không thêm, không đổi gói nào: `package.json` và `package-lock.json` trùng từng byte với commit `198629b`. Hai thư viện `docx` (9.22.0) và `write-excel-file` (4.1.24) đã có trong danh sách phụ thuộc từ đợt 1, nay được dùng thêm cho bản Word và các tệp Excel của đợt 5; cả hai giấy phép MIT. 15 gói chạy trực tiếp: MIT, Apache-2.0, BSD-2-Clause. Trong 481 gói của tệp khóa không có gói nào thiếu giấy phép hay mang giấy phép kiểu GPL; 12 gói MPL-2.0 đều là gói phát triển; 1 gói EPL-2.0 đi theo công cụ dòng lệnh của Prisma và không nằm trong bản dựng.
- **Mã phía trình duyệt.** Bản dựng không tải gì từ ngoài; không kiểu chữ, ảnh hay mã từ máy khác.

## 5.2.10 Ghi chú INFO mới (không tính vào trạng thái)

- **INFO-91 (Leader).** Các con số còn là chữ thường trên sáu trang là ngoại lệ hợp lý; bảng xét từng chỗ ở 5.2.7.
- **INFO-92 (`frontend`).** 56 số danh mục mở cả trang Danh mục nhiệm vụ: trang này không nhận bộ lọc theo nhóm và liên kết không nhảy tới bảng của nhóm (mỗi bảng nhóm đã có mã neo riêng). Trang danh mục cũng không có nút "Quay lại" như các danh sách mở từ con số khác; nút Back của trình duyệt đưa về đúng chỗ. Đúng thiết kế 20.14; nếu muốn tiện hơn thì cho liên kết nhảy tới nhóm của dòng.
- **INFO-93 (`frontend`).** Khối "Cả năm" của trang Số liệu vẫn ghi "Chưa có số liệu" ở tình huống đã có đơn vị được xác nhận nhưng chưa tính được, trong khi Word và Excel cả năm ghi "Chưa tính được". Bảng theo quý của cùng trang đã ghi đúng. Leader đã biết.
- **INFO-94 (`core-lead`, `backend`).** Phần còn lại của INFO-89: tên không dấu đã lưu của các đơn vị nhập trước khi sửa không được tính lại; và trang hiện nguyên các ký tự không nhìn thấy đã nằm sẵn trong CSDL (cửa vào nay đã bỏ, tệp xuất đã bỏ). CSDL dùng thử chưa có dữ liệu thật nên chưa cần làm gì; nếu sau này cần thì chạy một lượt chuẩn hóa lại.
- **INFO-95 (`ui-layout`).** `GIAO-DIEN.md` mục 9.3 và điểm 41 của bảng kiểm còn ghi ô cao bất thường có ký hiệu "!"; phần cập nhật đợt 5 của chính tệp đó và trang thật đã bỏ ký hiệu này (dùng vạch đứng và chữ "Cao bất thường"). Nên sửa hai dòng cũ cho khỏi lệch.
- **INFO-96 (`backend`).** `HEAD` vào hai đường tải khác (tệp mẫu Excel của đơn vị, tệp PDF theo mã) vẫn được trả lời như `GET`. Hai đường này không có hạn mức và không ghi nhật ký tải, nên không có gì bị vượt qua; quyền vẫn được xét (thẩm định gọi tệp mẫu của đơn vị nhận 403). Test ghim hiện trạng.

## 5.2.11 Test tự động, kiểm kiểu, dựng, thử đột biến

Lệnh (đứng trong `nq04/`):

```
npm run typecheck
npm test
```

| Tệp | Số test | Nội dung |
|---|---|---|
| `tests/dot5-phan-2.test.ts` (mới) | 17 | INFO-84, INFO-88, INFO-89 qua đường thật; câu của INFO-86 và INFO-82 trên trang; D7-01 |
| `tests/dot5-huong-dan.test.ts` (mới) | 11 | Bài 4 trên bộ mẫu (trước, sau, hủy); vị trí bảng tỷ lệ; D7-02; D7-03 |
| `tests/dot5-tong-hop.test.ts` (sửa) | 18 | Hai tình huống ô trống, ba câu ghi chú (INFO-82, INFO-83) |
| `tests/dot4-bang-tinh.test.ts`, `tests/dot4-muc.test.ts` (sửa) | | Ký tự định dạng không nhìn thấy bị bỏ khi xuất và khi lưu |
| `tests/quet-tinh.test.ts`, `tests/dot4-phan-2.test.ts`, `tests/dot4-phan-3.test.ts`, `tests/dot3-tai-lieu.test.ts` (sửa) | | Năm test của 5.2.3 |
| `tests/helpers/dot-5.ts` (sửa) | (trợ giúp) | Đọc ô "Chưa tính được" trong Word |

- **`npm test` trọn bộ, một lượt:** 68 tệp, **2.274 test, 2.274 đạt, 0 hỏng, 0 bỏ qua**, 718 giây, mã thoát 0. Chạy trên cây làm việc ở `8ef3dc0` cộng các tệp test của phần 2. Sau lượt chạy, người kiểm mới ghi báo cáo này, rồi chạy lại riêng các tệp test có đọc tài liệu và báo cáo (`tests/quet-tinh.test.ts`, `tests/bi-mat.test.ts`, `tests/dot3-tai-lieu.test.ts`, `tests/dot5-huong-dan.test.ts`): 4 tệp, 75 test, 75 đạt.
- **`npm run typecheck`:** đạt (gồm cả thư mục `tests`).
- **`npm run build`:** chạy trên bản sao tạm của cây `143d6f9`, không dựng vào `dist` của kho: đạt, 39 tệp, mã băm gộp `79e3a62ac686`, trùng từng byte với bản dựng Leader đưa.
- **Thử đột biến** trên bản sao tạm (không đụng vào kho): cài từng lỗi, chạy tệp test liên quan, rồi trả lại tệp.

| Lỗi cố ý cài vào | Kết quả |
|---|---|
| Bỏ bước chặn `HEAD` ở đường dẫn xuất Word | 3 test đỏ |
| Hàm hiện tiền viết sai số âm nhỏ | 2 test đỏ |
| Không bỏ ký tự không nhìn thấy ở cửa vào | 3 test đỏ |
| Không bỏ ký tự không nhìn thấy khi xuất tệp | 2 test đỏ |
| Số danh mục ở bảng "Việc giao riêng" thành chữ thường (D7-01 quay lại) | 2 test đỏ |
| Bỏ câu chú ở dòng "Đơn vị có việc quá hạn" | 1 test đỏ |
| Excel ghi dấu gạch thay cho "Chưa tính được" | 3 test đỏ |
| Trang Số liệu ghi "Chưa có số liệu" thay cho "Chưa tính được" | 1 test đỏ |

## 5.2.12 Những gì chưa kiểm (ghi thật)

1. **Windows thật.** Máy kiểm chạy Linux. Các tệp `.bat` không được chạy; các bước của `cai-dat.bat` được làm bằng chính các lệnh `npm` mà tệp đó gọi. Các tệp `.bat` không đổi từ đợt 4.
2. **Microsoft Excel và Microsoft Word thật.** Máy kiểm không có. Tệp xuất được đọc lại bằng openpyxl, python-docx và bộ đọc XML của test (phần 1 có thêm LibreOffice và pandoc). Cảnh báo của riêng Excel hay Word khi mở tệp, nếu có, người kiểm không thấy được. Cách dàn trang khi in cũng chưa xem.
3. **Trình duyệt khác Chromium.** Chỉ đo trên Chromium không giao diện. Chưa đo Edge, Firefox, Safari; chưa dùng điện thoại thật (màn hình 375 px là giả lập, không có thao tác chạm thật); chưa dùng trình đọc màn hình (chỉ xét vai trò và tên của phần tử).
4. **Mẫu thể thức của Ban cho bản Word.** Đặc tả mục 11 yêu cầu "thể thức theo mẫu Ban cung cấp"; mẫu chưa có nên bản Word là bố cục trung tính có chữ "DỰ THẢO" (thiết kế mục 20, README đã ghi). Chưa thể kiểm.
5. **Biểu riêng của Viện Kiểm sát và Tòa án trên trang:** bộ mẫu không có đơn vị loại này; chỉ kiểm ở phía máy chủ.
6. **Dữ liệu thật và tải thật qua mạng:** trang chỉ được đo với bộ mẫu 23 đơn vị; tải nặng 192 đơn vị đo ở phía máy chủ trong phần 1, chưa đo thời gian vẽ trang với 192 dòng trên máy yếu.
7. **Nhiều người dùng cùng lúc trên trang** (người này xác nhận trong lúc người kia đang xem tổng hợp): chưa thử; trang không tự làm mới, người xem phải tải lại.
8. **Đợt 1 đến đợt 4:** không kiểm lại ngoài việc chạy test cũ và đi lại ba chỗ sửa ở hướng dẫn.

## 5.2.13 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc). Không cài gói.
- Tệp test của phần 2: thêm `tests/dot5-phan-2.test.ts`, `tests/dot5-huong-dan.test.ts`; sửa `tests/dot5-tong-hop.test.ts`, `tests/helpers/dot-5.ts`, `tests/dot4-bang-tinh.test.ts`, `tests/dot4-muc.test.ts`, `tests/dot4-phan-2.test.ts`, `tests/dot4-phan-3.test.ts`, `tests/dot3-tai-lieu.test.ts`, `tests/quet-tinh.test.ts`.
- Cổng 3104: không đụng. Máy chủ thử của người kiểm chạy ở cổng 3110 từ bản sao tạm ngoài kho và đã tắt đúng tiến trình mình bật. Mọi CSDL, kho tệp, tệp tải về, bản sao để dựng và để thử đột biến nằm trong thư mục tạm ngoài kho và đã xóa. Không dựng vào `dist` của kho.
- `nq04/du-lieu`: người kiểm không ghi gì vào (thư mục trống).
- Ra ngoài mạng: chỉ một lần `npm audit`.
- Mật khẩu tạm của bộ mẫu chỉ nằm trong tệp nháp ngoài kho (đã xóa) và trong bộ nhớ của test; không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu.
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên, ở commit `8ef3dc0`: cây `src` (255 tệp): `84f0aa770b09`; mã phía máy chủ (130 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks`): `b2eda87b2f06`. Các tệp đổi hoặc được đọc kỹ trong phần 2:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/components/tong-hop/tong-quan-khoi.tsx` | 268 | `552b5fa31847` |
| `src/pages/so-lieu.tsx` | 175 | `b980fa2203a6` |
| `src/core/chuan-hoa.ts` | 66 | `615a773bbcbb` |
| `src/core/so.ts` | 69 | `6c6e5351a0c0` |
| `src/core/tong-hop.ts` | 936 | `0cbb93df77ee` |
| `src/api/routes/dot-5.ts` | 35 | `a0acdd87e22e` |
| `src/services/xuat-so-lieu-service.ts` | 247 | `40ddf8dbf402` |
| `src/services/xuat-word-service.ts` | 379 | `abb1624de903` |
| `src/services/bang-tinh.ts` | 130 | `1aa3bd71ba01` |
| `docs/HUONG-DAN-DUNG-THU-DOT-5.md` | 245 | `26f945d0b0d9` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 350 | `58b32b4f5216` |
| `README.md` | 85 | `c2ac8df4eb09` |
| `GIAO-DIEN.md` | 1019 | `26bc9c968488` |

---

# HỒ SƠ ĐỢT 5, PHẦN 1 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 5 phần 1 và, sau nó, toàn bộ hồ sơ đợt 4, đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 2 của đợt 5. Các số và dòng trạng thái trong phần này là của thời điểm đó: dòng "ĐANG KIỂM" ngay dưới đây là trạng thái lúc xong phần 1; kết luận của đợt 5 nằm ở đầu tệp.

Trạng thái: `ĐANG KIỂM` (đợt 5, phần 1: phía máy chủ đã kiểm xong ở commit `0a92110`, không có phát hiện từ mức Thấp trở lên, có 9 ghi chú INFO; đợt 5 CHƯA được kết luận, còn phần 2 gồm trang, giao diện, hướng dẫn, `npm test` trọn bộ và bản dựng thật). Mốc đã kết luận gần nhất: đợt 4 `PASSED` ở commit `198629b`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 5 (tổng quan, biểu đồ, bảng từng đơn vị, hồ sơ đơn vị, xuất Excel và Word), phần 1: phía máy chủ (bộ tính, dịch vụ, chín đường dẫn, ba tệp xuất)

- **Trạng thái:** đang kiểm, chưa kết luận. Phần 1 chỉ xét phía máy chủ. Trong phạm vi đó: không có phát hiện mức Thấp, Trung bình, Cao hay Nghiêm trọng; 9 ghi chú INFO (INFO-82 đến INFO-90) để Leader cân nhắc. Dòng `PASSED` hay `FAILED` của đợt 5 chỉ được ghi sau phần 2.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của các agent khác).
- **Mốc mã:** commit `0a92110`. Ngoài thư mục `tests/`, cây làm việc sạch (không có chỗ sửa chưa commit). Cây `src` (254 tệp) có mã băm gộp `fdcf7b80e5af`; mã phía máy chủ (129 tệp) có mã băm gộp `2e6a252fa645` (cách tính ở 5.1.19). Trong lúc kiểm, mã đã đổi hai lần so với mốc `794bde0` mà Leader giao ban đầu (câu so với quý trước; bảng "Tỷ lệ theo từng quý" của bản Word cả năm): mọi lượt chạy cuối ghi ở đây đều trên `0a92110`.
- **Test:** thêm 7 tệp test và một tệp trợ giúp, **70 test mới, 70 đạt**. Các tệp test còn lại (59 tệp, 2.176 test) chạy riêng một lượt: 2.171 đạt, 5 hỏng; cả 5 là test quét trang hoặc quét tài liệu thuộc phần 2 (5.1.17), không test nào về phía máy chủ hỏng. `tsc --noEmit` đạt. Phần 1 **chưa** chạy `npm test` một mạch, chưa `npm run build`, chưa `npm audit` (để phần 2, theo yêu cầu của Leader).
- **Cách đọc báo cáo:** phần "ĐỢT 5, PHẦN 1" ngay dưới đây là kết quả hiện hành của đợt 5. Toàn bộ hồ sơ đợt 4 (phần 3, phần 2, phần 1), đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 4, PHẦN 3". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 5, PHẦN 1

## 5.1.1 Kết luận của phần 1 (chưa phải kết luận của đợt 5)

1. **Quyền:** chín đường dẫn mới chỉ nhận `GET`; thẩm định và lãnh đạo nhận 200; đơn vị (cả bốn kiểu) và quản trị nhận 403; chưa đăng nhập nhận 401, kể cả khi tham số sai. Quyền được kiểm ở hai lớp (đường dẫn và dịch vụ). Tệp xuất không mở được bằng địa chỉ chép lại. Đơn vị và quản trị gọi MỌI đường dẫn `GET` của hệ thống cũng không lấy được mức giữa, cờ cao bất thường hay số của đơn vị khác (5.1.4).
2. **Báo cáo chưa xác nhận không được tính:** đổi số của báo cáo nháp, chờ xác nhận, bị trả lại và số liệu nền chưa xác nhận: không tổng nào đổi ở cả sáu phản hồi, mọi danh sách mở từ con số và ba tệp xuất. Xác nhận thì tổng tăng đúng bằng số của báo cáo đó; hủy xác nhận, trả lại thì giảm lại đúng số cũ (5.1.5).
3. **Số ở bốn nơi khớp nhau:** số đưa cho biểu đồ = dòng cộng của bảng = ô cộng trong Excel = số trong Word, cả 12 số, sáu số tự tính, theo quý và cả năm; hai số cuối quý của bản cả năm lấy số cuối quý gần nhất, không cộng dồn (5.1.6).
4. **Tự đếm lại độc lập trên bộ mẫu ở ngày 15/07/2027:** tám số của khối "Việc cần xử lý trước" là **14, 1, 7, 6, 15, 15, 5, 2**, đúng như máy chủ trả. Hai số đầu là 14 và 7, không phải 11 và 6: 11 và 6 là số khi chỉ xét việc chung (5.1.7).
5. **Không xếp hạng:** không trường thứ tự theo giá trị, không chữ cấm gắn với đơn vị, thứ tự dòng không đổi khi đổi số, không tham số nào cho sắp theo số (5.1.8).
6. **`khoa`:** không ghép vào truy vấn (mã đợt 5 không có câu SQL thô nào); 81 chuỗi lạ đều bị từ chối đúng cách, không lần nào máy chủ lỗi 500; bốn điều của 20.2.9 đúng với cả 744 khóa của bộ dữ liệu người kiểm tự tạo và 732 khóa của bộ mẫu (5.1.9).
7. **Excel, Word:** 32 chuỗi lạ ở lý do chậm, khó khăn, đề xuất và 8 tên đơn vị lạ được chép như chữ thường, đúng từng ký tự; không ô công thức, không trường của Word; mọi phần XML đúng cú pháp; LibreOffice, openpyxl, python-docx, pandoc đều mở được (5.1.10).
8. **Hai mẫu số, `null` khác 0, "Không phát sinh", tô đậm nhạt, cờ cao bất thường:** đúng thiết kế, tính lại bằng tay (5.1.11).
9. **Câu so với quý trước:** đủ các nhánh của bảng mới (20.14 điểm 4), ở hàm thuần và qua API (5.1.12).
10. **Giới hạn xuất tệp và nhật ký xuất:** bốn tệp dùng chung 30 lần mỗi 15 phút mỗi tài khoản, mỗi lúc một tệp, lỗi giữa chừng không kẹt khóa; nhật ký đúng hai mã mới, không chứa số liệu hay tên đơn vị (5.1.13).
11. **Tải nặng** (192 đơn vị × 4 quý, một đơn vị 5.000 mục): mọi đường dẫn tổng hợp 59 đến 135 ms; Word 567 đến 657 ms, giữ luồng chính dài nhất 327 đến 391 ms: trong mục tiêu của 20.1 (5.1.14).
12. **Dữ liệu mẫu:** dòng "SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO" có ở mọi trang tính và đầu bản Word khi còn dữ liệu mẫu, mất hẳn khi đã xóa; tài khoản mẫu vẫn bị chặn trên dữ liệu thật (5.1.15).
13. **Thử đột biến:** 8 lỗi cố ý cài vào bản sao tạm của mã đều làm test của phần 1 đỏ (5.1.17).

## 5.1.2 Bảng phát hiện

Phần 1 không có phát hiện từ mức Thấp trở lên.

| Mã | Mức | Nội dung ngắn | Thuộc về | Mục |
|---|---|---|---|---|
| INFO-82 | INFO | Cùng một tình huống "chưa tính được" nhưng ba chỗ ghi ba kiểu chữ (Word cả năm, Word theo quý, Excel) | `core-lead` | 5.1.16 |
| INFO-83 | INFO | Bảng "Tỷ lệ theo từng quý" của Word: cột số đơn vị đếm đủ, tỷ lệ tính trên số ít hơn, không có ghi chú | `core-lead` | 5.1.16 |
| INFO-84 | INFO | Lệnh `HEAD` của Ban vào đường dẫn xuất tệp: máy chủ vẫn dựng tệp, trừ một lượt, ghi một dòng nhật ký "xuất" dù không tệp nào được gửi | `backend` | 5.1.16 |
| INFO-85 | INFO | Cờ cao bất thường khi mức giữa bằng 0 hoặc 1: mọi số từ 10 trở lên đều mang cờ | Leader hỏi người dùng (quy tắc của đặc tả mục 9) | 5.1.16 |
| INFO-86 | INFO | Số "đơn vị có việc quá hạn" không gồm đơn vị chưa khai gì về việc đã qua thời hạn (thiết kế 17.3.2): trên bộ mẫu là 14 trong khi đọc rộng câu chữ đặc tả ra 23 | Leader (đã chấp nhận ở đợt 2, nhắc lại vì khối mới) | 5.1.16 |
| INFO-87 | INFO | Sáu đường dẫn tổng hợp không có giới hạn số lần gọi; 20 lời gọi dồn dập của một tài khoản Ban làm người khác chờ khoảng 1,5 đến 1,7 giây | `backend`, Leader (việc gia cố cho Internet) | 5.1.16 |
| INFO-88 | INFO | Hàm hiện tiền viết sai số âm nhỏ hơn 1 triệu đồng ("-,5"); không tới được qua đường nhập thật | `core-lead` | 5.1.16 |
| INFO-89 | INFO | Ký tự định dạng không nhìn thấy (đảo chiều chữ, khoảng trắng không độ rộng) được giữ trong chữ đơn vị viết và trong tệp xuất | `core-lead`, `backend` | 5.1.16 |
| INFO-90 | INFO | Điều `ops-docs` báo ("Xã Mẫu 07 mang cờ ở quý I, S07 và S08") không tái hiện được; trên bộ mẫu chỉ có một ô mang cờ, ở quý II | `ops-docs` | 5.1.7 |

## 5.1.3 Việc A: test cũ cập nhật theo thiết kế mới (không nới lỏng ý nghĩa)

- `tests/nhat-ky.test.ts`: danh sách mã nhật ký 42 lên 44 (`tong_hop.xuat_excel`, `tong_hop.xuat_word`), có tên hiển thị của hai mã mới.
- `tests/helpers/bang-endpoint.ts`, `tests/phan-quyen.test.ts`: bảng kỳ vọng 96 lên 105 dòng. Chín dòng mới đều là [chưa đăng nhập 401, đơn vị 403, thẩm định 200, lãnh đạo 200, quản trị 403]; test "mọi route /api đều có trong bảng kỳ vọng" xanh lại.
- `tests/dot4-gop.test.ts`, `tests/dot4-phan-3.test.ts`, `tests/dot4-do-trung.test.ts`: phản hồi thêm, sửa, khôi phục mục có thêm trường `coTheTrungChuaDoHet` (INFO-78 của đợt 4): test nay đòi đúng trường đó, kể cả giá trị.
- **Để đỏ có chủ ý, chuyển phần 2 (5 test, đều là quét trang hoặc quét tài liệu):** `tests/quet-tinh.test.ts` "tải tệp về chỉ đi qua một hàm" (số nơi gọi tăng từ 4 lên 6); `tests/dot4-phan-3.test.ts` hai test ghim câu chữ trên trang của INFO-77, INFO-78; `tests/dot4-phan-2.test.ts` "D6-08" (đoạn mở đầu hướng dẫn cập nhật đã đổi); `tests/dot3-tai-lieu.test.ts` "phiếu ghi kết quả ... để trống" (có thêm bản hướng dẫn thử đợt 5: 10 bài, 10 dòng phiếu; test chưa biết bản này). Người kiểm chưa đọc các trang và tài liệu đó nên chưa sửa test: sửa lúc này là chấp nhận trước khi kiểm.

## 5.1.4 Quyền, tệp xuất, kênh lộ số (B1). Test: `tests/dot5-quyen.test.ts`, `tests/phan-quyen.test.ts`

- Chín đường dẫn chỉ đăng ký `GET`. `POST`, `PUT`, `PATCH`, `DELETE` vào chín địa chỉ đó: 404, không bảng nào đổi.
- 25 biến thể tham số hợp lệ và 9 địa chỉ có tham số hỏng: chưa đăng nhập luôn nhận 401 (không lộ là tham số sai); đơn vị xã, sở, cơ quan có biểu riêng, đơn vị không nhập số và quản trị luôn nhận 403; thân lỗi chỉ có mã và câu báo, không có tên bảng, câu lệnh, ngăn xếp. `HEAD` qua cùng cổng quyền.
- **Hai lớp kiểm quyền.** Khi thử đột biến, bỏ riêng lớp ở đường dẫn của `/api/tong-hop/bang-don-vi` thì đơn vị vẫn nhận 403 vì dịch vụ kiểm lại `du_lieu.xem_tat_ca`; bỏ cả hai lớp thì 5 test đỏ. Đây là điểm tốt của mã, ghi lại để lần sửa sau không bỏ lớp trong.
- Tệp xuất: không cookie thì 401; cookie của phiên đã đăng xuất thì 401; thêm tham số kiểu mã thông báo vào địa chỉ (`token`, `key`, `sid`, `chuKy`, `t`) thì 400, không bao giờ ra tệp. Tiêu đề phản hồi: `Cache-Control: no-store`, `X-Content-Type-Options: nosniff`, tên tệp chỉ gồm ký tự ASCII do máy chủ đặt. Yêu cầu mang tiêu đề `Origin` lạ không nhận được tiêu đề cho phép chia sẻ chéo nguồn (thử tay một lần).
- **Kênh lộ số.** Đặt số đánh dấu rất lớn, không trùng với gì khác, vào báo cáo của các đơn vị khác; rồi cho một đơn vị xã, một cơ quan có biểu riêng và quản trị gọi lần lượt MỌI đường dẫn `GET` mà máy chủ đăng ký (lấy từ chính bảng định tuyến): không phản hồi nào chứa số đánh dấu, chữ `mucGiua`, chữ `caoBatThuong`, hay tên đơn vị khác (trừ `/api/dia-ban`, vốn trả tên xã, phường cho việc khai địa bàn từ đợt 4). `/api/don-vi/:id` của chính đơn vị cũng vậy.

## 5.1.5 Báo cáo chưa xác nhận không được tính (B2). Test: `tests/dot5-tong-hop.test.ts`

- Bộ dữ liệu K do người kiểm tự tạo: 14 đơn vị (13 phải nhập số, 1 không), báo cáo quý ở cả bốn trạng thái, có ô chưa có số liệu, có mẫu số 0, số liệu nền đã và chưa xác nhận.
- Chụp toàn bộ: sáu phản hồi tổng hợp của hai quý, mọi danh sách mở từ mọi `khoa`, 14 hồ sơ, ba tệp xuất theo quý và cả năm (đọc lại nội dung tệp). Đổi số, khó khăn, đề xuất của các báo cáo nháp, chờ xác nhận, bị trả lại và số liệu nền chưa xác nhận, rồi chụp lại: **không tổng nào đổi**. Chỗ duy nhất đổi là ô của chính đơn vị đó ở bảng từng đơn vị (báo cáo chờ xác nhận, có ghi tình trạng) và ô quý của chính đơn vị đó ở hồ sơ (hồ sơ cho Ban thấy số đang có kèm tình trạng, theo 20.4); cột "Từ đầu năm" của hồ sơ không đổi.
- Qua đúng API thẩm định: xác nhận một báo cáo thì từng tổng tăng đúng bằng số của báo cáo đó (12 ô, sáu số tự tính, số đơn vị đã xác nhận); hủy xác nhận thì về đúng số cũ; trả lại cũng vậy.

## 5.1.6 Biểu đồ = bảng = Excel = Word (B3). Test: `tests/dot5-tong-hop.test.ts`

- Số kỳ vọng do một bộ tính riêng của test làm ra từ bảng dữ liệu K (không gọi `src/core/tong-hop.ts`), và đã được người kiểm cộng tay đối chiếu: dòng cộng quý I của K là 524, 12, 19, 6, 4, 7, 42, 13,5, 23, 5, 14, 8 trên 7/13 đơn vị; sáu số tự tính quý I: 13; 22,5; 25%; 12; 19; 38,7%; quý II: 18,5; 14,5; 29,3%; 14; 10; 33,3%.
- Với từng ô trong 12 ô, theo từng quý và cả năm: số của cột trên biểu đồ (phản hồi `so-lieu`) = dòng cộng của bảng từng đơn vị = ô cộng trong `so-lieu.xlsx` (đọc lại tệp, ô là số thật) = số trong bảng của `bao-cao.docx` (đọc lại tệp). Sáu số tự tính cũng vậy.
- Bản cả năm: 12 số cộng dồn; riêng "còn phải thu hồi" và "đơn còn tồn" lấy số cuối quý gần nhất đã xác nhận của từng đơn vị (K: 18,5 triệu đồng và 15 đơn), không phải số cộng dồn (37 và 29).
- Bảng "Tỷ lệ theo từng quý" của bản Word cả năm (thêm trong lúc kiểm): đúng vị trí (cuối mục 2, trước mục 3), đúng tiêu đề, câu dẫn và bốn cột; trên K ra `Quý I/2027 | 7/13 | 25% | 38,7%` và `Quý II/2027 | 2/13 | 29,3% | 33,3%`; bản theo quý không có bảng này. Các nhánh còn lại được thử **qua tệp Word thật** trên một bộ ba đơn vị: số tạm tính có đuôi "(tạm tính)"; mẫu số 0 ghi "Không phát sinh"; quý có đơn vị đã xác nhận nhưng không tính được ghi "Chưa tính được"; năm chưa có quý nào được xác nhận thì thay bảng bằng đoạn "Chưa có số liệu".
- Phần "biểu đồ" ở đây là số mà trang nhận để vẽ. Hình vẽ trên trang (chiều cao cột, nhãn) thuộc phần 2.

## 5.1.7 Tự đếm lại độc lập trên bộ mẫu, ngày giả lập 15/07/2027 (B4). Test: `tests/dot5-dem-lai.test.ts`

Tệp test này không gọi hàm nào của `src/core/tong-hop.ts`, `src/core/viec.ts`, `src/core/tai-san.ts`. Nó đọc thẳng các bảng của CSDL và đếm theo quy tắc của đặc tả mục 5.3, 8, 9, 11 viết lại bằng tay, rồi mới so với số máy chủ trả.

| Số của khối "Việc cần xử lý trước" | Đếm tay | Máy chủ |
|---|---|---|
| Đơn vị có việc quá hạn | 14 | 14 |
| Đơn vị thiếu bản kế hoạch | 1 | 1 |
| Đơn vị có việc chờ xác nhận | 7 | 7 |
| Đơn vị có báo cáo quý chờ xác nhận | 6 | 6 |
| Đơn vị chưa nộp báo cáo quý II | 15 | 15 |
| Đơn vị chưa được xác nhận số liệu nền | 15 | 15 |
| Đơn vị nêu khó khăn hoặc đề xuất | 5 | 5 |
| Đơn vị có dự án, nhà đất quá hạn xử lý | 2 | 2 |

Danh sách đơn vị mở ra từ ba con số đầu cũng trùng từng đơn vị với danh sách đếm tay.

- **Vì sao 14 và 7, không phải 11 và 6.** Chỉ xét bốn việc chung có thời hạn thì đúng là 11 đơn vị có việc quá hạn và 6 đơn vị có việc chờ xác nhận. Có thêm 3 đơn vị chỉ quá hạn ở việc giao riêng (không quá hạn ở việc chung nào) và 1 đơn vị chỉ có việc giao riêng đang chờ xác nhận. Khối này đếm "đơn vị có việc quá hạn", không giới hạn ở việc chung; đặc tả mục 8 nói về "nhiệm vụ có thời hạn" nói chung và các mục 6.2 đến 6.14 có việc giao riêng có thời hạn. Vậy **14 và 7 là số đúng**; 11 và 6 là số của riêng phần việc chung. `ops-docs` sau đó cũng tự soát lại và ra 14 và 7.
- **Bảy nhóm tình trạng** của từng việc chung có thời hạn (4 việc × 22 đơn vị) và của từng nhóm việc giao riêng: đếm tay bằng số máy chủ, từng việc, từng nhóm.
- **Dòng cộng 12 số** (cộng thẳng bảng số liệu của các báo cáo đã xác nhận): quý I/2027 là 18, 5, 10, 2, 1, 4, 32.000, 17.000, 23, 5, 17, 10 trên 8/22; quý II/2027 là 2, 0, 1, 0, 0, 1, 5.000, 6.000, 4, 0, 3, 1 trên 1/22 (ô tiền tính bằng nghìn đồng). Khớp với máy chủ, với ô cộng trong Excel (triệu đồng) và với số Leader đã đối chiếu.
- **Tình hình báo cáo quý II** trên 23 đơn vị: 1 đã xác nhận, 6 chờ xác nhận, 1 trả lại, 15 chưa nộp. Quý I: đếm tay bằng số máy chủ.
- **Sáu số tự tính và bảng tỷ lệ của Word cả năm:** tính tay từ số liệu nền đã xác nhận và số liệu quý ra quý I 2,9% và 37% trên 8/22; quý II 4,6% và 37,5% trên 1/22; bảng trong tệp Word đọc lại đúng hai dòng đó.
- **Cờ cao bất thường trên bộ mẫu (INFO-90).** Tính lại theo đặc tả mục 9 điểm 1 cho từng ô của bảng từng đơn vị ở hai quý: khớp cờ của máy chủ ở mọi ô. Chỉ có **một** ô mang cờ: quý II, Xã Mẫu 07, ô S12 = 30 (năm xã có số, mức giữa 1, tổng 34: vừa gấp hơn 10 lần mức giữa vừa chiếm hơn 50% tổng). Cờ này hiện ở ba nơi: bảng từng đơn vị quý II, danh sách thẩm định báo cáo quý II (dấu hiệu W1), trang báo cáo quý II của đơn vị đó khi Ban xem (cảnh báo W1 ở ô S12). Ở quý I không nơi nào trong ba nơi có cờ. Điều `ops-docs` báo (cờ ở quý I, ô S07 và S08, do mức giữa bằng 0) **không tái hiện được** ở ngày 15/07/2027 trên bộ mẫu hiện tại.

## 5.1.8 Không xếp hạng (B5). Test: `tests/dot5-khong-xep-hang.test.ts`

- Bộ dò của test được tự thử trước (cài chữ cấm, cài trường thứ tự thì bắt được).
- Tên trường ở mọi độ sâu của sáu phản hồi và mọi danh sách: không có trường nào kiểu thứ hạng, thứ tự theo giá trị. Dòng của danh sách chỉ có đúng ba trường `donVi`, `giaTri`, `tyLe`; `donVi` chỉ có `id`, `laMau`, `loai`, `ten`.
- Hơn 10.000 chuỗi trong các phản hồi và chín tệp xuất: không có chữ cấm của 20.1 ("hạng", "xếp", "top", "cao nhất", "thấp nhất", "đứng đầu", "đứng cuối") gắn với đơn vị. Danh sách cho qua gồm đúng sáu cụm của danh mục (ví dụ tên ô S04 "Trong đó là người đứng đầu", cụm "sau sắp xếp" trong tên việc), so nguyên cụm và đối chiếu với CSDL, không cho qua theo mẫu rộng.
- Thứ tự: mọi danh sách (bảng, 173 danh sách có từ ba dòng trở lên, khó khăn và đề xuất, chuỗi "đơn vị trước, đơn vị sau" của hồ sơ, các trang tính Excel, các bảng Word) đều theo loại đơn vị rồi theo tên. Đổi chỗ số của đơn vị lớn nhất và nhỏ nhất: thứ tự dòng ở mọi nơi không đổi.
- Tham số: 13 tham số lạ (`sapXep`, `sort`, `order`, `orderBy`, `thuTu`, `top`, `limit`, `xepHang`, `xep`, `desc`, `theo`, `cot`, `giam`) trên cả chín đường dẫn đều bị từ chối 400 chứ không bị lờ đi (lược đồ chặt, không nhận tham số lạ); tham số lặp cũng 400.

## 5.1.9 `khoa` và tham số (B6). Test: `tests/dot5-khoa.test.ts`

- **Không ghép vào truy vấn.** Chín tệp mã của đợt 5 không có câu SQL thô, không gọi thẳng thư viện SQLite; bộ tính là hàm thuần, không nhận kết nối CSDL. Trong cả `src`, truy vấn thô chỉ có ở dạng mẫu có tham số tại ba tệp cũ (`tai-san-service.ts`, `models/migration.ts`, `models/db.ts`).
- **81 chuỗi lạ làm `khoa`** (mảnh SQL, ký tự đại diện `%` và `_`, thiếu hoặc thừa phần, kiểu khóa không có, `__proto__`, sai chữ hoa thường, số không chuẩn, dài 101 và 5.000 ký tự, ký tự NUL, xuống dòng, tab, U+2028, khoảng trắng không độ rộng, đảo chiều chữ, mã hóa hai lần, dấu hai chấm và chữ số toàn chiều rộng, chữ Kirin và Hy Lạp trông giống chữ Latinh): 79 chuỗi nhận 400 `VALIDATION_ERROR`; 2 chuỗi đúng mẫu nhưng không có ô nào mang mã đó (`S__`, `s01`) nhận 404, không phải 200, nghĩa là `_` không được coi là ký tự đại diện và mã ô so đúng chữ hoa thường. Không lần nào 500; thân lỗi không dội lại chuỗi lạ; số dòng của mọi bảng không đổi. Tham số lặp, dạng mảng, dạng đối tượng: 400.
- **18 khóa đúng mẫu nhưng không có số** (kỳ không có, kỳ số liệu nền, ô không có, việc không có, năm không có kỳ): 404 hoặc 400, không lộ khóa có thật.
- **24 giá trị lạ × 12 tham số khác** (`kyId`, `nam`, `chiTieu`, `loai`, `loc`, `id` của hồ sơ, tham số của ba tệp xuất): luôn 400 hoặc 404. Ô tìm coi `%`, `_`, `.*`, `[1-3]`, `^`, `$`, dấu nháy là chữ thường (không khớp gì); 101 ký tự thì 400.
- **Bốn điều của 20.2.9** (số đếm đơn vị = số dòng; số tổng = tổng các dòng; tỷ lệ = tổng tử trên tổng mẫu của các dòng; số đếm mục = tổng số mục của các dòng) và "con số mở ra = con số đang hiện ở mọi nơi phát ra khóa":
  - Bộ K: 3.516 con số bấm được, **744 khóa** khác nhau (473 đếm đơn vị, 249 tổng, 12 tỷ lệ, 10 đếm mục), 1.451 dòng: đúng cả.
  - Bộ mẫu: 3.516 con số, **732 khóa** (473, 237, 12, 10), 1.987 dòng, đủ 19 kiểu khóa: đúng cả. (Leader đếm 729; người kiểm quét thêm phạm vi theo loại của trang khó khăn, đề xuất và 23 hồ sơ nên nhiều hơn 3. Không có gì sai lệch.)
- Danh sách của con số tổng và con số tỷ lệ chỉ gồm đơn vị đã xác nhận: số của báo cáo chờ xác nhận (đã đặt rất lớn) không có mặt.

## 5.1.10 Chữ người dùng viết trong Excel, Word (B7). Test: `tests/dot5-xuat.test.ts`

- **Đường đặt thẳng vào CSDL** (phòng khi có đường nhập khác không chuẩn hóa): 32 chuỗi ở lý do chậm, khó khăn, đề xuất, gồm chuỗi bắt đầu bằng `=`, `+`, `-`, `@`, tab, xuống dòng, khoảng trắng; `=HYPERLINK(...)`; chuỗi kiểu lệnh DDE; thẻ `<w:fldSimple>`, thẻ đóng mở của Word và của Excel cài sẵn công thức; `&`, `<`, `>`, `]]>`, `<![CDATA[`, thực thể XML thật và giả, khai báo DOCTYPE có thực thể ngoài; mã `_x000D_`, `_x0041_`; ký tự điều khiển, U+FFFE, U+FFFF; chữ ngoài mặt phẳng cơ bản. Và 8 tên đơn vị lạ.
- Kết quả ở sáu tệp (ba tệp theo quý, ba tệp cả năm): mỗi chuỗi hiện đúng từng ký tự ở đúng ô (chỉ mất các ký tự mà XML không nhận); trong Word, xuống dòng thành ngắt dòng. Tệp Excel: không thẻ công thức, không kiểu ô nào ngoài số và chuỗi dùng chung, không liên kết, không tên định nghĩa. Tệp Word: không trường, không liên kết, không đối tượng nhúng; tập thẻ trong `document.xml` đúng bằng 45 thẻ định dạng của một bản xuất bình thường (ghim trong test). Gói tệp không có phần lạ, không liên kết ra ngoài.
- **Cú pháp:** mọi phần XML của sáu tệp qua bộ kiểm chặt của test (bộ kiểm được tự thử trước với 12 mẫu hỏng). Ô số vẫn là số thật, ô chưa có số liệu là dấu gạch "chưa có số liệu" (U+2013). Thư viện đọc Excel của chính hệ thống mở được mọi trang tính và thấy chuỗi lạ là chữ.
- **Qua đúng API của đơn vị:** chuỗi bắt đầu bằng `=`, `+`, `-`, `@`, có thẻ Word, có `&`, `<`, `]]>` được nhận và lưu nguyên (đúng: chặn ở cửa vào sẽ làm đơn vị không viết được câu bắt đầu bằng dấu trừ); máy chủ bỏ khoảng trắng hai đầu, đổi `\r\n` thành `\n`, bỏ ký tự điều khiển; riêng ký tự NUL bị từ chối 400. Chữ đã lưu ra tệp Excel và Word đúng từng ký tự, không thành công thức hay trường.
- **Mở bằng phần mềm khác (làm tay một lần, không nằm trong `npm test`):** sáu tệp có chuỗi lạ được đọc bằng bộ đọc XML chuẩn (expat): 86 phần XML đều đọc được; openpyxl: mọi ô là kiểu số hoặc chuỗi, không ô công thức, 157 ô bắt đầu bằng `=`, `+`, `-`, `@`, tab hoặc xuống dòng đều là kiểu chuỗi; python-docx và pandoc đọc được hai tệp Word; LibreOffice 24.2 mở và chuyển được Excel sang CSV, Word sang văn bản và PDF: ô `=1+1` vẫn là chữ `=1+1`, không thành 2; thẻ `<w:fldSimple>` hiện như chữ.
- Tên mục dự án, nhà đất không đi vào ba tệp của đợt 5 (chỉ có số đếm); tệp danh mục dự án, nhà đất của đợt 4 đã có test riêng (`tests/dot4-bang-tinh.test.ts`) và vẫn xanh.

## 5.1.11 Hai mẫu số, `null` khác 0, tô đậm nhạt (B8). Test: `tests/dot5-tong-hop.test.ts`

- Tình hình báo cáo tính trên mọi đơn vị (K: 14); 12 số và các số tự tính tính trên đơn vị phải nhập số (K: 13). Mỗi phản hồi ghi rõ hai con số "đã xác nhận trên tổng".
- Ô chưa có số liệu là `null` ở mọi phản hồi, là dấu gạch "chưa có số liệu" trong Excel và Word; ô có số 0 là 0. Tổng của một ô mà mọi đơn vị đã xác nhận đều chưa có số liệu là `null`, không phải 0.
- Mẫu số 0: "Không phát sinh", không phải 0%. Có đơn vị đã xác nhận nhưng chưa tính được: không nằm trong tổng, có số đếm riêng.
- Hồ sơ: cột "Từ đầu năm" chỉ gồm báo cáo đã xác nhận; mức giữa chỉ có khi đủ ít nhất 3 đơn vị cùng loại có số.
- Tô đậm nhạt và cờ cao bất thường của bảng từng đơn vị: tính lại bằng tay cho từng ô của K: khớp. Cột có số lớn nhất dưới 4 không tô; ô cao bất thường không tham gia khi chia mức tô.
- Bộ lọc (loại đơn vị, có số cao bất thường, còn ô chưa có số liệu, chưa nộp) và ô tìm (có dấu, không dấu) cho đúng tập dòng; dòng cộng không đổi theo bộ lọc và ô tìm.

## 5.1.12 Câu so với quý trước (B9). Test: `tests/dot5-khong-xep-hang.test.ts`

- Hàm thuần `cauSoSanh` với chữ ký mới: bảng câu viết tay trong test, đủ các nhánh: chưa có quý trước hoặc quý không có số ("Chưa có số để so sánh"); bằng nhau ("Không đổi so với ..."); tăng, giảm có và không có số lần; từ 0; về 0; ô tiền; và khi số đơn vị đã xác nhận của hai quý khác nhau: "Chưa so sánh được: quý II/2027 tính trên 1 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: giảm 16." (không bao giờ có "lần", không bao giờ có phần trăm).
- Qua API, trên một bộ ba đơn vị: quý I: cả 12 ô "Chưa có số để so sánh"; quý II: 12 câu đúng bảng; quý IV so với quý II khi quý III chưa mở (bỏ qua kỳ chưa mở); quý I/2028 so với quý IV/2027.

## 5.1.13 Giới hạn xuất tệp (B10) và nhật ký xuất (B11). Test: `tests/dot5-quyen.test.ts`

- Mỗi lúc một tệp: lời gọi thứ hai của cùng tài khoản khi lời gọi đầu chưa xong nhận 429 với đúng câu "Tài khoản này đang xuất một tệp khác. Chờ xong rồi xuất tiếp."; hai tài khoản khác nhau xuất cùng lúc không chặn nhau.
- Không kẹt khóa: sau ba lần 404 và sau ba lần lỗi 500 thật (người kiểm tạm đổi tên bảng nhật ký để việc ghi nhật ký hỏng giữa chừng, rồi trả lại), lời gọi tiếp theo vẫn xuất được. Khi ghi nhật ký hỏng, máy chủ trả 500 và không gửi tệp.
- 30 lần mỗi 15 phút dùng chung cho bốn tệp (ba tệp đợt 5 và tệp danh mục dự án, nhà đất của đợt 4): lần thứ 31 ở tệp nào cũng 429; các lần 403 và 400 không trừ lượt; tài khoản khác không bị ảnh hưởng; đúng 30 dòng nhật ký.
- Nhật ký: đúng hai mã `tong_hop.xuat_excel` (chi tiết chỉ có loại tệp và tên kỳ) và `tong_hop.xuat_word`; không có số liệu, không có tên đơn vị. Các lần 401, 403, 400, 404 không ghi dòng nhật ký xuất nào.

## 5.1.14 Tải nặng (B12). Test: `tests/dot5-tai-nang.test.ts`

Dữ liệu: 192 đơn vị (166 xã, 20 sở, 6 cơ quan có việc riêng, trong đó 1 không nhập số), số liệu nền và bốn quý đều đã xác nhận, đủ 12 số; mọi đơn vị viết kín hai ô khó khăn và đề xuất (1.000 ký tự có dấu mỗi ô); mọi việc chung có thời hạn đều chậm, lý do dài 1.000 ký tự (bảng "việc chậm" và bảng khó khăn của Word chạm trần 500 dòng); một đơn vị có 5.000 mục dự án, nhà đất trên 30 xã. Đo trong tiến trình test (xem 5.1.18 điểm 3), ba lần mỗi đường dẫn.

| Đường dẫn | Thời gian (ms), ba lượt đo | Cỡ phản hồi | `core-lead` báo |
|---|---|---|---|
| `tong-quan` | 75 đến 135 | 26,3 KB | 80 ms |
| `so-lieu` | 77 đến 97 | 11,8 KB | 99 ms |
| `bang-don-vi` (191 dòng) | 86 đến 109 | 123,5 KB | 163 ms, 125 KB |
| `don-vi?khoa=` (191 dòng) | 59 đến 69 | 19 KB | 66 ms |
| `don-vi/:id/ho-so` của đơn vị 5.000 mục | 72 đến 88 | 31,9 KB | 90 ms |
| `kho-khan-de-xuat` (192 đơn vị viết kín) | 64 đến 75 | 504,5 KB | tối đa 551 KB |
| `xuat/so-lieu.xlsx` quý, năm | 151 đến 170; 235 đến 273 | 26,6 KB; 100,6 KB | dưới 310 ms |
| `xuat/nhiem-vu.xlsx` quý, năm | 127 đến 130; 148 đến 167 | 62,9 KB; 79,8 KB | dưới 310 ms |
| `xuat/bao-cao.docx` quý, năm | 567 đến 583; 610 đến 657 | 37,9 KB; 50,3 KB | 480 đến 605 ms |

- Mọi đường dẫn tổng hợp dưới 1 giây và dưới 300 KB, trừ khó khăn, đề xuất (504,5 KB, trong trần 192 đơn vị × 2.000 ký tự mà Leader đã chấp nhận ở 20.14, không phân trang).
- Luồng chính bị giữ liền dài nhất khi xuất: Excel 10 đến 32 ms; Word 327 đến 391 ms: dưới mục tiêu 1 giây, không cần luồng phụ. Trong lúc một tài khoản xuất bản Word cả năm, lời gọi tổng quan của người khác được trả lời sau 205 đến 239 ms.
- Không phản hồi tổng hợp nào mang danh sách 5.000 mục: hồ sơ và tổng quan chỉ có số đếm (mỗi loại 2.500).
- Số của `core-lead` và số người kiểm đo lại khớp nhau trong sai số của máy.
- 20 lời gọi tổng hợp cùng lúc: xem INFO-87.

## 5.1.15 Dữ liệu mẫu (B13). Test: `tests/dot5-quyen.test.ts`, `tests/dot4-du-lieu-mau.test.ts`

- Còn dữ liệu mẫu: câu "SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO" ở dòng đầu của mọi trang tính của hai tệp Excel và ở đầu bản Word, theo quý và cả năm; vẫn còn khi có một đơn vị thật lẫn vào.
- Tài khoản thẩm định mẫu xác nhận báo cáo của đơn vị thật: 409 `INVALID_STATE`, không ghi gì.
- Sau khi Quản trị xóa dữ liệu mẫu: phiên của tài khoản mẫu nhận 401; không tệp nào còn chữ "MINH HỌA"; tổng chỉ còn số của đơn vị thật.

## 5.1.16 Ghi chú INFO (không tính vào trạng thái)

- **INFO-82 (`core-lead`).** Một quý có đơn vị đã xác nhận nhưng không đơn vị nào tính được tỷ lệ: bảng "Tỷ lệ theo từng quý" của Word cả năm ghi "Chưa tính được"; bảng số tự tính của Word theo quý ghi "Chưa có số liệu"; dòng cộng của Excel ghi dấu gạch "chưa có số liệu" kèm câu "1 đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng." Ba chỗ đều không sai, nhưng người đọc đặt ba tệp cạnh nhau sẽ thấy ba cách ghi. Nên thống nhất một cách. Test ghim hiện trạng: `tests/dot5-tong-hop.test.ts`, khối bảng tỷ lệ qua tệp thật.
- **INFO-83 (`core-lead`).** Ở bảng "Tỷ lệ theo từng quý", cột "Số đơn vị đã xác nhận" đếm đủ mọi đơn vị đã xác nhận, còn tỷ lệ chỉ tính trên các đơn vị tính được. Khi hai số này khác nhau, Word không có ghi chú (Excel có). Nên thêm một câu ngắn dưới bảng khi có đơn vị chưa tính được.
- **INFO-84 (`backend`).** Thẩm định hoặc lãnh đạo gửi `HEAD` vào ba đường dẫn xuất: máy chủ trả 200 không thân, nhưng vẫn dựng tệp, trừ một lượt trong 30 lượt, và ghi một dòng nhật ký xuất, dù không tệp nào được gửi đi. Không lộ gì và không vượt quyền; chỉ làm nhật ký ghi thừa. Nếu muốn nhật ký đúng nghĩa "đã tải tệp" thì từ chối `HEAD` ở ba đường dẫn này. Người kiểm chỉ thử tay, chưa ghim test.
- **INFO-85 (Leader hỏi người dùng).** Quy tắc cờ cao bất thường đọc đúng câu chữ đặc tả mục 9: "gấp từ 10 lần trở lên mức giữa". Khi mức giữa bằng 0 thì mọi số từ 10 trở lên đều thỏa. Ví dụ đo trên hàm của hệ thống: chín đơn vị có số, sáu đơn vị 0 và ba đơn vị cùng 10: cả ba mang cờ, dù mỗi số chỉ chiếm một phần ba tổng. Mức giữa bằng 1 cũng vậy (10 gấp đúng 10 lần 1); mức giữa bằng 2 thì không. Ở những quý đầu, khi đa số xã báo 0, cờ sẽ bật ở hầu hết các xã có số từ 10. Cờ dùng chung cho bảng từng đơn vị (đợt 5) và cảnh báo W1 (đợt 3). Đây là câu hỏi về ý của đặc tả, không phải lỗi mã.
- **INFO-86 (Leader).** Theo thiết kế 17.3.2 (đã chấp nhận ở đợt 2), đơn vị chưa khai gì về một việc đã qua thời hạn được xếp "Chưa có số liệu", không xếp "Quá hạn". Trên bộ mẫu: 14 đơn vị có việc quá hạn theo cách này; có 12 đơn vị còn ít nhất một việc đã qua thời hạn mà chưa khai gì; đọc rộng câu chữ đặc tả mục 8 ("đã qua thời hạn mà chưa hoàn thành") thì cả 23 đơn vị có việc quá hạn. Trang tổng quan vẫn cho thấy các việc đó ở cột "Chưa có số liệu". Nhắc lại ở đây vì khối "Việc cần xử lý trước" là khối mới, người đọc dễ hiểu "14" là toàn bộ đơn vị chậm việc. Nếu giữ thiết kế, nên có một dòng chú ở khối này hoặc trong hướng dẫn (phần 2 sẽ xem câu chữ trên trang).
- **INFO-87 (`backend`, Leader).** Sáu đường dẫn tổng hợp không có giới hạn số lần gọi, và mỗi lời gọi đọc lại cả ảnh chụp trong một mạch (59 đến 135 ms ở dữ liệu lớn nhất). Đo: một tài khoản Ban gọi dồn 20 lời gọi cùng lúc thì cả loạt mất 1,5 đến 1,7 giây và lời gọi nhẹ của người khác gửi cùng lúc phải chờ gần hết khoảng đó. Từng lời gọi vẫn trong mục tiêu của 20.1; chỉ người của Ban gọi được các đường dẫn này. Không xếp là lỗi của đợt 5 vì cả hệ thống chưa có giới hạn chung cho API (mới có ở đăng nhập và xuất tệp); nên đưa vào việc gia cố khi mở ra Internet: giới hạn theo tài khoản cho nhóm tổng hợp, hoặc giữ ảnh chụp vài giây. Test ghi số đo: `tests/dot5-tai-nang.test.ts`.
- **INFO-88 (`core-lead`).** `hienTienTrieu` viết số âm nhỏ hơn 1 triệu đồng thành "-,5" (thiếu số 0). Số còn phải thu hồi âm bị chặn từ lúc gửi báo cáo (đặc tả mục 9 điểm 3), nên bản Word chỉ gặp trường hợp này khi dữ liệu bị sửa thẳng trong CSDL. Sửa một dòng cho chắc.
- **INFO-89 (`core-lead`, `backend`).** Bước chuẩn hóa chữ ở cửa vào và bước làm sạch khi xuất chỉ bỏ ký tự điều khiển. Ký tự định dạng không nhìn thấy (đảo chiều chữ U+202E, khoảng trắng không độ rộng U+200B) được giữ. Một người viết có chủ ý có thể làm một dòng khó khăn, đề xuất hiện ra khác với nội dung thật khi mở trong Word hay Excel. Không chạy được mã, không thành công thức. Nhận định này dựa trên đọc mã, chưa có test.
- **INFO-90 (`ops-docs`).** Xem 5.1.7: cờ ở quý I của Xã Mẫu 07 không tái hiện được; nếu hướng dẫn dùng thử có câu nói về cờ đó thì cần soát lại ở phần 2.

## 5.1.17 Test tự động, kiểm kiểu, thử đột biến

Lệnh (đứng trong `nq04/`):

```
node node_modules/vitest/vitest.mjs run --config tests/vitest.config.ts tests/dot5-tong-hop.test.ts tests/dot5-khong-xep-hang.test.ts tests/dot5-quyen.test.ts tests/dot5-khoa.test.ts tests/dot5-dem-lai.test.ts tests/dot5-xuat.test.ts tests/dot5-tai-nang.test.ts
node node_modules/vitest/vitest.mjs run --config tests/vitest.config.ts --exclude "tests/dot5-*.test.ts"
node node_modules/typescript/bin/tsc --noEmit
```

Muốn thấy dòng số đo "DO5" và "KHOA5" thì thêm `--silent=false`.

| Tệp mới | Số test | Nội dung |
|---|---|---|
| `tests/dot5-tong-hop.test.ts` | 18 | B2, B3, B8, bảng tỷ lệ của Word cả năm |
| `tests/dot5-khong-xep-hang.test.ts` | 11 | B5, B9 |
| `tests/dot5-quyen.test.ts` | 14 | B1, B10, B11, B13 |
| `tests/dot5-khoa.test.ts` | 7 | B6 |
| `tests/dot5-dem-lai.test.ts` | 8 | B4 |
| `tests/dot5-xuat.test.ts` | 7 | B7 |
| `tests/dot5-tai-nang.test.ts` | 5 | B12 |
| `tests/helpers/dot-5.ts` | (trợ giúp) | gọi chín đường dẫn, đọc lại `.xlsx` giữ kiểu ô, đọc lại `.docx`, bộ dữ liệu K, dựng bộ mẫu |

- Lượt một (7 tệp mới): **70 test, 70 đạt**, 124 giây, mã thoát 0.
- Lượt hai (59 tệp còn lại): 2.176 test, **2.171 đạt, 5 hỏng**, 598 giây. Năm test hỏng là năm test quét trang, quét tài liệu kể ở 5.1.3, để phần 2. Mọi test phía máy chủ của đợt 1 đến đợt 4 đều đạt, kể cả các test giới hạn tốc độ của tệp xuất đợt 4 (nay dùng chung bộ chặn với đợt 5).
- `tsc --noEmit`: đạt (gồm cả thư mục `tests`).
- **Thử đột biến** trên một bản sao tạm của mã (lấy từ commit `0a92110` cộng các tệp test mới; không đụng vào kho): cài từng lỗi, chạy tệp test liên quan, rồi trả lại.

| Lỗi cố ý cài vào | Kết quả |
|---|---|
| Cộng cả báo cáo chờ xác nhận vào tổng | 15 test đỏ |
| Đảo thứ tự đơn vị | 2 test đỏ |
| Excel không mã hóa dấu `<` | 2 test đỏ |
| Bỏ kiểm quyền ở đường dẫn `bang-don-vi` (chỉ lớp ngoài) | Không test nào đỏ, và đúng là không lộ gì: dịch vụ kiểm quyền lần nữa |
| Bỏ kiểm quyền ở cả hai lớp | 5 test đỏ |
| Khóa "đang xuất" không nhả khi lỗi | 2 test đỏ |
| Word không bỏ ký tự điều khiển | 1 test đỏ |
| `khoa` không so mẫu từng phần | 1 test đỏ |
| Bỏ dòng "SỐ LIỆU MINH HỌA" khỏi Word | 2 test đỏ |

## 5.1.18 Những gì chưa kiểm (ghi thật)

1. **Toàn bộ phần trang:** bốn trang mới và hồ sơ đơn vị trên trình duyệt, hình vẽ biểu đồ so với số, câu chữ trên trang, bàn phím, màn hình hẹp, chèn mã trên trang (XSS), CSS; `GIAO-DIEN.md`; các bản hướng dẫn (kể cả hướng dẫn dùng thử đợt 5 và phần cập nhật từ đợt 4 lên đợt 5). Thuộc phần 2.
2. **`npm test` một mạch, `npm run build`, `npm audit`:** chưa chạy ở phần 1. Hai lượt test ở 5.1.17 chạy riêng nên chưa phải bằng chứng "bộ test xanh hết".
3. **Bản dựng thật qua mạng:** phần 1 không dựng máy chủ ở cổng 3110. Số đo tải nặng lấy trong tiến trình test (mã nguồn chạy qua Vitest, không qua mạng, không nén), chưa đo trên bản dựng sản xuất. Thứ tự lớn thì khớp số của `core-lead`.
4. **Microsoft Excel và Microsoft Word thật:** máy kiểm không có. Đã thay bằng LibreOffice 24.2, openpyxl, python-docx, pandoc và bộ đọc XML chuẩn. Cảnh báo "tệp có nội dung không đọc được" của riêng Excel hay Word, nếu có, phần 1 không thấy được.
5. **Ảnh chụp khi có người đang ghi:** thiết kế đọc mọi thứ trong một giao dịch đọc; người kiểm chưa thử ghi đồng thời trong lúc tổng hợp.
6. **Tệp thật của Ban:** phần 1 không dùng (không cần cho phía máy chủ của đợt 5).
7. **`HEAD` và `Range` trên tệp xuất:** chỉ thử tay một lần (INFO-84); `Range` bị bỏ qua, máy chủ trả cả tệp.
8. **INFO-89:** dựa trên đọc mã, chưa có test với ký tự đảo chiều chữ.
9. **Đợt 1 đến đợt 4:** không kiểm lại ngoài việc chạy test cũ.

## 5.1.19 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc). Không cài gói.
- Cổng 3104: không đụng. Phần 1 không bật máy chủ nào. Mọi CSDL, kho tệp, tệp xuất để mở thử, bản sao để thử đột biến nằm trong thư mục tạm ngoài kho và đã xóa. Không dựng vào `dist` của kho. Tệp test dò tạm đã xóa.
- `nq04/du-lieu`: người kiểm không ghi gì vào (thư mục trống).
- Ra ngoài mạng: không.
- Mật khẩu tạm của bộ mẫu chỉ nằm trong bộ nhớ của test, không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu.
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên, ở commit `0a92110`: cây `src` (254 tệp): `fdcf7b80e5af`; mã phía máy chủ (129 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks`): `2e6a252fa645`. Các tệp chính của đợt 5 đã đọc:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/core/tong-hop.ts` | 931 | `40cc8cfec077` |
| `src/core/dam-nhat.ts` | 36 | `2a0916fc0f4e` |
| `src/services/tong-hop-service.ts` | 384 | `87a7d6c9b673` |
| `src/services/xuat-so-lieu-service.ts` | 228 | `13b0269b23ff` |
| `src/services/xuat-nhiem-vu-service.ts` | 124 | `cb079ad020fa` |
| `src/services/xuat-word-service.ts` | 368 | `c16557b2c814` |
| `src/services/bang-tinh.ts` | 129 | `646cd6d79c6a` |
| `src/controllers/tong-hop-controller.ts` | 51 | `69d5dc654890` |
| `src/api/routes/dot-5.ts` | 34 | `56e775ecb7c7` |
| `src/models/schemas/tong-hop.ts` | 31 | `d1327ba95ffd` |
| `src/api/middleware/rate-limit.ts` | 55 | `6a818e2a2775` |

---

# HỒ SƠ ĐỢT 4, PHẦN 3 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 4 phần 3 và, sau nó, báo cáo phần 2, phần 1, hồ sơ đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 1 của đợt 5. Các số và dòng trạng thái trong phần này là của thời điểm đó. Kết luận `PASSED` của đợt 4 trong hồ sơ được ghi trên cây làm việc có mã băm `49a3fa95fb7a`; Leader đã đối chiếu rồi commit thành `198629b`.

Trạng thái: `PASSED` (đợt 4, kết luận sau phần 3, trên cây làm việc gồm commit `0241997` và các chỗ sửa chưa commit: D6-04 (Trung bình) và bốn phát hiện mức Thấp D6-05 đến D6-08 đã sửa, kiểm lại đạt; không còn phát hiện từ Trung bình trở lên; bộ test xanh hết). Đợt 3: `PASSED` ở commit `2c79ab4`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 4 (danh mục dự án, công trình tồn đọng và nhà, đất dôi dư), phần 3: kiểm lại sau khi sửa D6-04 đến D6-08, INFO-72, INFO-73; kết luận của đợt 4

- **Trạng thái:** `PASSED`. Không còn phát hiện mức Trung bình, Cao hay Nghiêm trọng. Cả năm phát hiện của phần 2 đã sửa và kiểm lại đạt: D6-04 (Trung bình), D6-05, D6-06, D6-07, D6-08 (Thấp). Hai ghi chú INFO-72, INFO-73 cũng đã sửa và kiểm lại đạt. Phần 3 không có phát hiện mới từ mức Thấp trở lên; có 5 ghi chú INFO mới (INFO-77 đến INFO-81), không tính vào trạng thái.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của người sửa).
- **Mốc mã:** cây làm việc trên commit `0241997`, cộng các chỗ sửa **chưa commit** ở 15 tệp mã và tài liệu (197 dòng thêm, 53 dòng bớt). Vì chưa có commit, mốc được nhận diện bằng mã băm ở P3.12: cây `src` (233 tệp) có mã băm gộp `49a3fa95fb7a`. Sau khi commit, nếu mã băm này không đổi thì kết luận dưới đây áp dụng cho commit đó. Mã tính năng, tài liệu, cấu hình không bị người kiểm đổi. Thư mục `dist` có sẵn trong cây làm việc trùng từng byte với bản người kiểm tự dựng từ cây này trên một bản sao tạm (34 tệp, cùng mã băm gộp).
- **`npm test`:** 59 tệp, **2.121 test: 2.121 đạt, 0 hỏng, 0 "trượt như đã biết", 0 bỏ qua**, mã thoát 0; hai lượt chạy trọn liên tiếp cho cùng kết quả (637 giây và 623 giây). `tsc --noEmit` đạt. `npm run build` trên bản sao tạm đạt. `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 4, PHẦN 3" ngay dưới đây là kết quả hiện hành và là kết luận của đợt 4. Báo cáo phần 2, phần 1 và toàn bộ hồ sơ đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 4, PHẦN 2". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 4, PHẦN 3

## P3.1 Kết luận

1. **D6-04 (Trung bình) đã sửa đúng.** Ở mức trần đã chốt (một đơn vị 5.000 dự án, tên dài 299 ký tự gần giống nhau, cùng nằm trên 30 xã), Ban mở trang một mục mất 0,28 đến 0,46 giây (trước khi sửa: 4,6 đến 4,7 giây), phản hồi 36 KB (trước: 8,5 MB); đơn vị thêm, sửa, khôi phục một mục mất 0,11 đến 0,36 giây (trước: 1,3 đến 1,5 giây), phản hồi dưới 5 KB (trước: 2,0 đến 2,2 MB). Không lệnh nào ở mức trần giữ luồng chính quá 1 giây. Dữ liệu thường không đổi kết quả. Chi tiết và bảng đo ở P3.3.
2. **Phép tính khoảng cách sửa sau khi bỏ phần đầu, phần đuôi giống nhau vẫn đúng.** 470.000 phép so trong 10 nhóm tên (kể cả chữ có dấu, dấu ghép, tên rất ngắn, tên rỗng sau khi bỏ dấu): 0 kết quả khác với mã ở mốc `0241997` và 0 khác với một cách tính đầy đủ do người kiểm tự viết.
3. **Dừng sớm không làm sai câu nhắc và cờ.** 4.500 lượt dừng sớm trên 1.500 bộ dữ liệu ngẫu nhiên: các mục đầu đúng từng mục, không mục thừa, cờ không bật sai. Trên tiến trình thật, bản trước và bản sau khi sửa chạy cùng một CSDL: 5 câu nhắc đầu giống hệt ở cả 36 lệnh của đơn vị; 20 mục đầu và tổng số giống hệt ở cả 978 trang một mục của Ban.
4. **Lượt dò cả danh mục và xem trước Excel không đổi:** 200 trang của thẻ "Có thể trùng" giống từng byte (20.000 cặp); 4 lượt xem trước Excel giống hệt.
5. **Kênh phụ của 19.8 điểm 2 vẫn kín.** Câu nhắc và cờ `coTheTrungConNua` của đơn vị chỉ tính trên mục của chính đơn vị; ba trường của Ban không có trong phản hồi của đơn vị.
6. **D6-05 đã sửa đúng cho đủ chín lệnh ghi của thẩm định ở đợt 2, đợt 3** (kể cả lệnh trả lại số liệu nền mà người sửa chưa gọi thật): tài khoản mẫu trên hồ sơ của đơn vị thật nhận `409 INVALID_STATE` với đúng câu, không ghi gì kể cả nhật ký; tài khoản thật trên đơn vị mẫu và tài khoản mẫu trên đơn vị mẫu vẫn chạy. Các bài thẩm định của ba bản hướng dẫn dùng thử không vướng (đi lại trên trang thật).
7. **Trang, giao diện, hướng dẫn:** ba dòng lưu ý đúng từng chữ theo 19.12 điểm 7 và hiện đúng điều kiện trên trang thật, kể cả với cờ thật (không phải phản hồi giả); câu cảnh báo gọn có ở hai ô lý do; nút "Gỡ" cao 44px ở mọi bề rộng với 30 nhãn, không tràn ngang ở 320px, tiêu điểm đi đúng; D6-06 và D6-08 đã sửa đúng.
8. **Bảo mật của phần vừa đổi:** không tuyến mới, không câu SQL thô, không chỗ chèn HTML, không gọi ra ngoài; tên mục chứa mã HTML hiện nguyên văn trong câu nhắc và trong danh sách "Có thể trùng với", không chạy mã (P3.8).
9. **Kết luận của đợt 4: `PASSED`.** Năm ghi chú INFO ở P3.9 để Leader cân nhắc; không ghi chú nào chặn kết luận.

## P3.2 Bảng phát hiện

Phần 3 không có phát hiện mới từ mức Thấp trở lên. Trạng thái của các phát hiện ở phần 2:

| Mã | Mức | Trạng thái sau phần 3 | Người sửa | Test ghim (nay đều xanh) |
|---|---|---|---|---|
| D6-04 | Trung bình | Đã sửa, kiểm lại đạt (P3.3) | `core-lead`, `frontend` | `tests/dot4-do-trung.test.ts`, khối "đường một mục ở mức trần" (3 test); `tests/dot4-phan-3.test.ts` (10 test của ba khối đầu và hai test về câu trên trang) |
| D6-05 | Thấp | Đã sửa, kiểm lại đạt (P3.4) | `core-lead` | `tests/dot4-du-lieu-mau.test.ts`, khối "Tài khoản mẫu không thẩm định hồ sơ của đơn vị thật ở đợt 2, đợt 3" (3 test); `tests/dot4-phan-2.test.ts`, test "quy tắc ... nằm ở một hàm chung" |
| D6-06 | Thấp | Đã sửa, kiểm lại đạt (P3.7) | `ops-docs` | `tests/dot4-phan-2.test.ts`, test "D6-06" |
| D6-07 | Thấp | Đã sửa, kiểm lại đạt (P3.6) | `ui-layout` | `tests/dot4-phan-2.test.ts`, test "D6-07"; `tests/dot4-phan-3.test.ts`, test "nút Gỡ trong nhãn xã, phường" |
| D6-08 | Thấp | Đã sửa, kiểm lại đạt (P3.7) | `ops-docs` | `tests/dot4-phan-2.test.ts`, test "D6-08" |
| INFO-72 | INFO | Đã sửa, kiểm lại đạt (P3.5) | `frontend` | `tests/dot4-phan-2.test.ts`, `tests/dot4-phan-3.test.ts` (câu cảnh báo ở hai ô lý do) |
| INFO-73 | INFO | Đã sửa, kiểm lại đạt (P3.6) | `ui-layout` | `tests/dot4-phan-3.test.ts`, test "nút Gỡ trong nhãn xã, phường" |
| INFO-71 | INFO | Leader đã ghi quy tắc cho migration mới vào 19.12 điểm 7; test canh có từ phần 2 | (không cần sửa mã) | `tests/dot4-migration.test.ts` |
| INFO-74, INFO-76 | INFO | Leader chốt không đổi | | |
| INFO-75 | INFO | Leader chốt để đợt 6 (lời nhắc trên trang nhập danh sách khi còn dữ liệu mẫu) | | |

## P3.3 D6-04: đường "một mục" có ngân sách và có trần

**Mã đã đọc.** `src/core/tai-san.ts`: hằng `NGAN_SACH_MOT_MUC` bằng một phần tư `NGAN_SACH_DO_TRUNG` (20 triệu đơn vị công); `trongKhoangSua` bỏ phần đầu và phần đuôi giống nhau trước khi tính; `doCapCoTheTrung` có tùy chọn `dungKhiDu`. `src/services/tai-san-service.ts`: `SO_TRUNG_HIEN = 20`, `SO_CAU_NHAC = 5`; đường của đơn vị dừng ở mục trùng thứ sáu; không còn `Infinity`. `src/core/kieu.ts`: ba trường mới `coTheTrungTong`, `coTheTrungChuaDoHet` (Ban), `coTheTrungConNua` (đơn vị; lệnh khôi phục cũng trả).

**(1) Khoảng cách sửa sau khi bỏ phần đầu, phần đuôi.** Người kiểm tự viết một hàm tính khoảng cách đầy đủ (không bỏ gì, không cắt dải) làm chuẩn, rồi so ba bên: mã mới, mã ở mốc `0241997`, hàm chuẩn.

| Nhóm tên | Số phép so | Khác với mã cũ | Khác với hàm chuẩn |
|---|---|---|---|
| 10 nhóm: chung đầu; chung đuôi; chung cả hai; khác cả hai đầu; sửa quanh ngưỡng 20%; tên từ 0 đến 12 ký tự; một chữ lặp lại (phần đầu và phần đuôi chồng lên nhau); tên dài ngẫu nhiên; tên có dấu dựng sẵn và dấu ghép qua `tenSoSanh`; tên rỗng sau khi bỏ dấu | 470.000 (229.078 cặp gần giống) | 0 | 0 |
| `tenSoSanh` của mã cũ và mã mới trên 20.000 tên | 20.000 | 0 | |

Thử đột biến trên một bản sao tạm của mã: ba lỗi cố ý (quên cộng phần đã bỏ, bỏ đuôi không chặn chồng lấn, đếm sai số mục khi dừng sớm) đều làm test mới đỏ.

**(2) Dừng sớm, câu nhắc và cờ.** 1.500 bộ dữ liệu ngẫu nhiên (476.201 cặp): lượt dò cả danh mục của mã cũ và mã mới 0 cặp khác; chế độ xem trước Excel (`soDau = k`) 0 khác; đường một mục với ngân sách mới so với mã cũ không ngân sách 0 khác, cờ không lần nào bật. 4.500 lượt dừng sớm (dừng ở 1, 2, 6): các mục đầu đúng từng mục, không mục thừa, cờ tắt; 5 câu nhắc và cờ "còn nữa" tính theo cách của dịch vụ đúng ở mọi lượt.

**(5) Bản trước và bản sau khi sửa trên tiến trình thật, cùng một CSDL** (hai bản dựng riêng, hai bản sao của một CSDL tạm có hơn 3.100 mục):

| Lệnh | Số lệnh | Kết quả so |
|---|---|---|
| Ban: thẻ "Có thể trùng" (`GET /api/tai-san/co-the-trung`), mọi trang | 200 trang, 20.000 cặp | giống từng byte |
| Ban: trang một mục (`GET /api/tai-san/:id`) | 978 | phần còn lại của phản hồi giống hệt; `coTheTrung` mới bằng đúng 20 mục đầu của danh sách cũ ở mọi mục; `coTheTrungTong` bằng số mục của danh sách cũ ở mọi mục (814 mục có trên 20, nhiều nhất 1.619); cờ `coTheTrungChuaDoHet` không lần nào bật |
| Đơn vị: sửa, thêm, khôi phục | 36 | phần mục giống hệt; 5 câu nhắc đầu giống hệt; `coTheTrungConNua` đúng bằng "danh sách cũ có trên 5 mục" ở mọi lệnh |
| Đơn vị: xem trước Excel (60, 200, 12, 40 dòng) | 4 | giống hệt |
| Ban: bốn lệnh đọc khác (số đếm, danh sách trang 1, danh sách xem theo đơn vị, xuất Excel) | 4 | ba lệnh đầu giống hệt; tệp xuất cùng độ dài |

**(3) Dạng tên khó nhất, trên tiến trình máy chủ thật** (máy chủ của người kiểm ở cổng riêng, CSDL tạm; "người khác phải chờ" là độ trễ lớn nhất của một người dùng khác gọi một lệnh nhẹ cứ 15 ms một lần trong lúc lệnh nặng chạy):

| Ca đo | Thời gian lệnh | Người khác phải chờ lâu nhất | Phản hồi | Kết quả |
|---|---|---|---|---|
| **Đúng mức trần** (một đơn vị, 5.000 dự án, tên 299 ký tự khác nhau rải rác sát ngưỡng 20%, 30 xã). Ban mở trang một mục, 15 lần | 275 đến 335 ms (giữa 281) | 324 ms | 36,3 KB | 20 mục, tổng 503 đến 506, cờ chưa dò hết bật |
| Như trên. Đơn vị sửa; đổi tên; thêm (4.999 lên 5.000); khôi phục | 123; 111; 118; 112 ms | 101 đến 114 ms | 4,4 đến 4,9 KB | 5 câu nhắc, cờ "còn nữa" bật |
| **Đúng mức trần, tên khác nhau ở cả hai đầu** (không bỏ được phần đầu, phần đuôi; dạng chậm nhất tìm được). Ban mở trang một mục, 20 lần | 279 đến 448 ms (giữa 328) | 442 ms | 36,3 KB | 20 mục, tổng 559, cờ bật |
| Như trên. Đơn vị sửa; đổi tên | 172; 222 ms | 157; 212 ms | 4,6; 4,9 KB | 5 câu nhắc, cờ bật |
| Như trên, **ca cạnh**: một tên cùng độ dài, khác mọi tên kia hơn 20% (máy hết ngân sách mà chưa thấy mục nào). Đơn vị thêm; đơn vị bỏ rồi khôi phục; Ban mở, 4 lần | 353 ms; 288 ms; 297 đến 460 ms | 276; 285 ms (hai lệnh có đo) | 2,2 đến 2,7 KB | đơn vị: 0 câu nhắc, cờ bật; Ban: danh sách rỗng, tổng 0, cờ bật (INFO-78) |
| **Sáu đơn vị cùng ở mức trần trong một CSDL** (30.000 dự án, 900.000 dòng địa bàn), mỗi đơn vị một dạng tên. Ban mở trang một mục, 66 lần | chung đầu: 465 đến 737 ms; khác hai đầu: 629 đến 981 ms (giữa 641); sát ngưỡng: 640 đến 799 ms (giữa 662 đến 668), một lần 1.066 ms; 5.000 tên y hệt: 456 đến 461 ms; tên chứa nhau: 499 đến 542 ms; tên ngắn: 445 đến 482 ms | 1.053 ms ở lần 1.066 ms; các lần khác dưới 1 giây | 31 đến 36,6 KB | luôn 20 mục; tổng 559, 559, 487 đến 527, 4.999, 4.999, 31; cờ bật ở ba dạng đầu, tắt ở ba dạng sau (INFO-79) |
| Như trên. Đơn vị sửa, đổi tên, khôi phục (6 đơn vị, 18 lệnh) | 246 đến 433 ms | 239 đến 420 ms | 3,0 đến 4,9 KB | luôn 5 câu nhắc, cờ bật |
| Như trên. Đơn vị thêm mục khi đã có 5.000 mục | 6 đến 9 ms | | 138 byte | `409`: "Đơn vị đã có 5.000 mục, là mức tối đa. Báo Phòng 2 nếu cần khai thêm." |
| **Vượt trần:** 10.000 và 20.000 dự án (hai, bốn đơn vị) trên cùng 30 xã. Ban mở trang một mục | giữa 394 ms (lớn nhất 460); giữa 660 ms (lớn nhất 688) | | | cờ bật |
| Trước khi sửa (phần 2, mốc `0241997`), đúng mức trần | Ban 4.576 đến 4.733 ms; đơn vị 1,3 đến 1,5 giây | 3.942 ms | 8,5 MB; 2,0 đến 2,2 MB | danh sách không giới hạn |

- **Mục tiêu của 19.12 điểm 7 đạt** ở đúng mức trần đã chốt: mỗi lệnh dưới 1 giây, luồng chính không bị giữ quá 1 giây, phản hồi dưới 100 KB. Số của người kiểm khớp với số `core-lead` báo (175 đến 437 ms cho Ban; 0,12 đến 0,22 giây cho đơn vị), lệch trong khoảng dao động của máy.
- **Trang trên trình duyệt** với mục ở mức trần: vẽ xong sau 1,5 đến 1,8 giây kể cả tải trang (phần 2: 6,1 đến 6,2 giây); danh sách 20 mục.
- **Trong tiến trình test** (ghim): `tests/dot4-do-trung.test.ts` đòi dưới 2 giây, đúng 20 mục khai sớm nhất, tổng lớn hơn 20 và nhỏ hơn 4.999, cờ bật, dưới 100 KB; đơn vị sửa, bỏ rồi khôi phục: đúng 5 mục khai sớm nhất, cờ bật; ca cạnh ở dòng thứ năm của bảng (danh sách rỗng mà cờ vẫn bật); ca đối chứng tên ngắn khác hẳn thì hai cờ đều tắt.

**(4) Kênh phụ 19.8 điểm 2.** `nhacTrung()` chỉ đọc mục của chính đơn vị (đọc mã), nên câu nhắc và cờ `coTheTrungConNua` không phụ thuộc mục của đơn vị khác. Test qua HTTP (`tests/dot4-phan-3.test.ts`): một sở có 7 dự án cùng tên trên địa bàn của một xã; xã thêm, sửa mục cùng tên thì không nhận câu nhắc nào, cờ tắt, phản hồi không chứa mã mục hay tên của sở; phản hồi đọc mục của đơn vị không có `coTheTrungTong`, `coTheTrungChuaDoHet`; đơn vị gọi tuyến của Ban nhận `403`; mở mục của đơn vị khác nhận `404`; Ban thì thấy đủ 8 mục.

## P3.4 D6-05: tài khoản mẫu không thẩm định hồ sơ của đơn vị thật

- **Mã đã đọc.** Hàm chung `doiHoiMauChiTrenMau` ở `src/services/viec-service.ts`; câu "Tài khoản mẫu không thao tác trên dữ liệu thật." chỉ viết một lần. Ba hàm thẩm định chung của việc, số liệu nền, báo cáo quý gọi hàm này sau bước xét phiên bản và trước khi ghi; chín lệnh ghi (xác nhận, trả lại, hủy xác nhận của ba loại hồ sơ) đều đi qua ba hàm đó. Bốn lệnh của tài sản (gộp, hủy gộp, giữ riêng, bỏ giữ riêng) dùng cùng hàm.
- **Thử thật trong tiến trình test, đủ chín lệnh** (`tests/dot4-du-lieu-mau.test.ts`): cán bộ Phòng 2 mẫu gọi từng lệnh trên hồ sơ của một đơn vị thật đang ở đúng trạng thái cho lệnh đó: cả chín lần `409 INVALID_STATE`, đúng câu; bảy bảng liên quan (việc của đơn vị, số liệu nền, báo cáo kỳ, số liệu, kết quả việc, minh chứng, nhật ký) không đổi một dòng; số dòng nhật ký của tài khoản mẫu không tăng. Ngay sau đó cán bộ thật gọi đúng chín lệnh ấy: `200`. Phiên bản cũ thì vẫn nhận `409 CONFLICT` như trước (thứ tự xét không đổi).
- **Chiều ngược lại không vướng:** trên hồ sơ của đơn vị mẫu, tài khoản mẫu và tài khoản thật đều chạy đủ chín lệnh (`200`), có dòng nhật ký.
- **Thử đột biến:** gỡ lời gọi hàm chung khỏi `so-lieu-nen-service.ts` trên bản sao tạm thì hai test đỏ.
- **Trên trang thật** (dữ liệu mẫu mới nạp, tài khoản `canbo_mau1`): hướng dẫn đợt 2 Bài 5 (xác nhận UBND-08, hủy xác nhận, trả lại UBND-04 của Cơ quan Mẫu D), hướng dẫn đợt 3 Bài 6 (trả lại báo cáo quý II của Xã Mẫu 02; xác nhận rồi hủy xác nhận báo cáo của Sở Mẫu A), và số liệu nền (xác nhận, hủy xác nhận, trả lại): đủ chín lệnh, 26 điểm so đều khớp, lệnh nào cũng thành công, không có câu của tài khoản mẫu. Sau đó người kiểm bỏ dấu mẫu của một đơn vị trong CSDL tạm rồi cho `canbo_mau1` xác nhận và trả lại báo cáo quý của đơn vị đó trên trang: cả hai lần trang hiện khối "Lỗi" với đúng câu (vai trò `alert`), máy chủ trả `409 INVALID_STATE`, báo cáo vẫn ở trạng thái đã gửi, phiên bản không đổi.
- **Ca xanh "ghi hệ quả cũ"** của phần 2 (dấu xác nhận của tài khoản mẫu đã lỡ có trên hồ sơ thật) được giữ: nay nó canh các dấu do bản trước khi sửa để lại (dựng thẳng trong CSDL), vì CSDL đã dùng bản cũ có thể còn dấu như vậy.

## P3.5 Trang (`frontend`): ba dòng lưu ý, câu cảnh báo ở hai ô lý do

Thử trên bản dựng thật bằng Chrome, với cờ do máy chủ trả thật (CSDL tạm ở mức trần), không dùng phản hồi giả:

| Điểm so | Kết quả |
|---|---|
| Trang một mục của Ban, mục có trên 20 mục gần giống và máy hết ngân sách (1280 và 320px) | 20 mục; dưới danh sách có "Chỉ hiện 20 mục đầu trong 413 mục có thể trùng. Xem đủ ở thẻ "Có thể trùng" của trang Dự án, nhà đất toàn tỉnh." rồi "Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ."; thứ tự trong khối: tiêu đề, danh sách, hai dòng lưu ý, cách nhau 16px; không tràn ngang |
| Như trên, mục có 4.999 mục y hệt tên (máy dò hết) | "Chỉ hiện 20 mục đầu trong 4.999 mục có thể trùng. ..." (số viết kiểu Việt Nam); không có dòng thứ hai |
| Dữ liệu mẫu (ít mục gần giống) | danh sách không kèm dòng lưu ý nào |
| Danh sách "Có thể trùng với" và "Đã giữ riêng với" | các mục cách nhau 12px; nút trong mỗi mục ("So sánh", "Bỏ quyết định giữ riêng") cao từ 44px; nút "So sánh" cách dòng chữ 8px |
| Đơn vị ở mức trần bấm Lưu (1280 và 320px) | 5 câu nhắc liền nhau, ngay sau là "Còn những mục khác có tên gần giống. Xem lại danh sách đã khai để không khai hai lần."; không chồng nhau, không tràn |
| Đơn vị có 2 mục gần giống bấm Lưu | 2 câu nhắc, không có dòng "Còn những mục khác..." |
| Bỏ mục rồi khôi phục | bỏ: các câu nhắc và dòng "Còn những mục khác..." mất cùng lúc; khôi phục: cả hai hiện lại |
| Hộp "Bỏ mục này?" và hộp "Hủy gộp?" (INFO-72) | dưới ô lý do có câu cảnh báo dạng gọn, chữ 16px, không tràn ở 375px |

Tổng 50 điểm so trên trang, đều khớp. Một điểm lúc đầu báo lệch là do bộ chọn trong kịch bản của người kiểm bắt cả phần tử lồng bên trong; đo lại bằng bộ chọn đúng thì khớp. Ba câu và điều kiện hiện được ghim ở `tests/dot4-phan-3.test.ts` (đọc mã nguồn trang, so từng chữ với 19.12 điểm 7).

## P3.6 Giao diện (`ui-layout`): nút "Gỡ", 30 nhãn, tiêu điểm

CSDL tạm có đủ 30 xã, phường (hai xã có tên cố ý rất dài), mở biểu thêm mục thật và chọn cả 30:

| Điểm so | 320px | 375px | 1280px |
|---|---|---|---|
| Số nhãn, số nút "Gỡ" | 30, 30 | 30, 30 | 30, 30 |
| Nút "Gỡ": cao, rộng, bo | 44px; 61,2px; bo tròn | như bên | như bên |
| Tràn ngang; nhãn tràn khỏi khung; tên bị cắt | không; không; không | không | không |
| Cỡ chữ của nhãn | 16px | 16px | 16px |
| Chữ trên nút mở danh sách | "Ẩn danh sách" khi mở; "Chọn xã, phường (30 đã chọn)" khi đóng | như bên | như bên |

- **Tiêu điểm khi gỡ bằng bàn phím (Tab tới nút, bấm Enter hoặc phím cách):** tiêu điểm sang nút "Gỡ" của nhãn kế sau; gỡ nhãn cuối thì lùi về nhãn kế trước; gỡ lần lượt 27 nhãn còn lại không lần nào rơi tiêu điểm về thân trang; gỡ hết thì tiêu điểm về nút "Chọn xã, phường (0 đã chọn)". Nút đang có tiêu điểm có viền 3px, lệch 2px, không bị nhãn cắt. Thứ tự Tab đi qua lần lượt các nút "Gỡ", rồi ô "Tìm xã, phường", rồi nút mở danh sách.
- **Nhãn "(thêm khi gộp)"** (không có nút "Gỡ"), thử trên trang mục thật sau khi Phòng 2 gộp: gỡ nhãn đứng trước nó thì tiêu điểm nhảy qua nó sang nút "Gỡ" kế tiếp; khi chỉ còn nhãn gộp thì tiêu điểm về nút "Chọn xã, phường (1 đã chọn)"; bấm Lưu lúc đó nhận đúng câu "Mục phải còn ít nhất một xã, phường của chính mục." (D6-02 vẫn giữ). 8 điểm so, đều khớp.
- **Tên dài như tên thật.** Tên đơn vị loại xã, phường trong tệp thật của Ban dài 17 đến 26 ký tự (chỉ đếm, không ghi tên): 8 trong 166 tên dài từ 24 ký tự. Với 30 tên mẫu dài 17 đến 26 ký tự: ở 320px, tên từ 24 ký tự xuống hai dòng (nhãn cao 77px), nút "Gỡ" vẫn 44px và nằm trong viền; từ 360px trở lên không nhãn nào xuống dòng. Ghi chú về đường bo của nhãn nhiều dòng ở INFO-81.
- **Bộ chọn CSS mới không lan sang trang khác:** `.chon-dia-ban__chip` chỉ do thành phần chọn địa bàn dùng (biểu một mục và trang mẫu giao diện); hai bộ chọn `section[aria-labelledby="co-the-trung"]`, `section[aria-labelledby="giu-rieng"]` chỉ khớp với trang một mục của Ban (hai `id` đó không có ở tệp nào khác; test ghim).
- Tổng 48 điểm so trên trang cho mục này, đều khớp, cộng phép đo ở năm bề rộng (320, 360, 375, 390, 412px) cho tên dài như tên thật. Ba điểm lúc đầu báo lệch (viền tiêu điểm) là do kịch bản đặt tiêu điểm bằng lệnh thay vì bàn phím, nên trình duyệt không vẽ viền; đo lại bằng phím Tab và Enter thì viền có đủ.

## P3.7 Hướng dẫn (`ops-docs`)

- **D6-06.** `docs/HUONG-DAN-DUNG-THU-DOT-4.md`, Bài 3a bước 3 nay ghi "Danh sách còn mở, nên nút ghi **Ẩn danh sách**". Đi lại Bài 3a bước 1 đến 5 bằng trình duyệt trên dữ liệu mẫu mới nạp: 19 điểm so đều khớp (kể cả bước 5: sau khi lưu, nút ghi "Chọn xã, phường (2 đã chọn)").
- **D6-08.** `docs/HUONG-DAN-CAP-NHAT.md`, đoạn mở đầu nay ghi "Có ba phần" và chỉ Phần 3 mang chữ "dùng cho bản hiện tại" (cụm này chỉ xuất hiện một lần trong cả tệp).
- `GIAO-DIEN.md`: một dòng về nút "Gỡ" khớp với số đo ở P3.6.

## P3.8 Bảo mật của phần vừa đổi

- Phần sửa không thêm tuyến, không đổi quyền của tuyến nào. Trong phần khác biệt so với `0241997` của `src` không có: câu SQL thô, `dangerouslySetInnerHTML`, `innerHTML`, `eval`, biến môi trường mới, lệnh ghi ra màn hình, địa chỉ mạng.
- Ba trường mới là số và cờ; ba dòng lưu ý là chữ cố định, số tổng qua hàm viết số. Không có chữ nào của người dùng được đưa thêm vào trang.
- Thử trên trang thật: ba dự án có tên chứa thẻ `img` với `onerror`, thẻ `script`, dấu nháy và thực thể HTML. Máy chủ trả tên nguyên văn; trang đơn vị (2 câu nhắc) và trang Ban (danh sách "Có thể trùng với") hiện nguyên văn; 0 lần mã chạy, 0 thẻ `img` hay `script` sinh ra, 0 hộp thoại.
- Phân quyền: đơn vị không đọc được ba trường của Ban, không gọi được tuyến của Ban (`403`), không mở được mục của đơn vị khác (`404`); Lãnh đạo đọc như Phòng 2 (test).
- Quét tĩnh của bộ test (`tests/quet-tinh.test.ts`, `tests/bi-mat.test.ts`): xanh, không khóa bí mật, không đường dẫn nội bộ, không tên thật trong mã, test và báo cáo này.

## P3.9 Ghi chú INFO mới (không tính vào trạng thái)

| Mã | Tệp | Nội dung | Gợi ý |
|---|---|---|---|
| INFO-77 | `src/pages/tai-san-chi-tiet.tsx:164` đến `:168` | Dòng "Danh mục rất lớn nên máy mới dò được một phần. Danh sách **dưới đây** có thể chưa đủ." nằm **dưới** danh sách trên trang một mục của Ban (câu được dùng lại nguyên văn từ thẻ "Có thể trùng", nơi nó nằm trên danh sách). Đúng từng chữ theo 19.12 điểm 7. | Leader chốt: đổi thành "trên đây" ở trang này, hoặc đưa dòng lên trên danh sách. `frontend`. |
| INFO-78 | `src/services/tai-san-service.ts:484`; `src/pages/tai-san-don-vi-muc.tsx:155`; `src/pages/tai-san-chi-tiet.tsx:142` đến `:157` | Khi máy hết ngân sách mà chưa thấy mục trùng nào (chỉ gặp ở đơn vị gần mức trần với tên dài; đã dựng được trên tiến trình thật): đơn vị thấy riêng dòng "Còn những mục khác có tên gần giống. ..." không kèm câu nhắc nào, trong khi máy chỉ chưa so hết chứ chưa thấy mục nào; trang Ban hiện tiêu đề "Có thể trùng với", một danh sách rỗng (thẻ `ul` không có mục) và dòng "máy mới dò được một phần". Hành vi của cờ đúng với 19.12 điểm 7 (có test ghim). | Cân nhắc câu riêng cho trường hợp không có câu nhắc nào (ví dụ "Máy chưa so hết tên với các mục đã khai. ..."), và không vẽ danh sách rỗng. `frontend`. |
| INFO-79 | `src/core/tai-san.ts` (`NGAN_SACH_MOT_MUC`) | Mục tiêu 1 giây đạt ở mức trần đã chốt (0,28 đến 0,46 giây). Khi cả sáu đơn vị cùng ở mức trần trong một CSDL (30.000 dự án), Ban mở trang một mục mất 0,45 đến 0,98 giây và 1 trong 66 lần đo vượt 1 giây (1.066 ms). | Không cần làm gì ở đợt này. Nếu danh mục thật lên tới hàng chục nghìn mục thì đo lại. |
| INFO-80 | `GET /api/tai-san-cua-toi` | Đơn vị ở mức trần mở danh sách của chính mình: phản hồi 7,3 đến 8,6 MB, 0,23 đến 0,58 giây, không phân trang. Có từ trước phần sửa này; không thuộc mục tiêu của 19.12 điểm 7 (mục tiêu đó là cho hai đường "một mục"); luồng chính không bị giữ quá 1 giây. | Cân nhắc phân trang hoặc rút gọn phản hồi ở một đợt sau nếu có đơn vị khai tới hàng nghìn mục. `core-lead`, `frontend`. |
| INFO-81 | `src/styles/dot-4.css` (nhãn xã, phường: bo tròn hết cỡ) | Nhãn xuống dòng thì đường bo lớn dần theo chiều cao. Nhãn hai dòng (tên từ 24 ký tự ở 320px): nút "Gỡ" vẫn nằm trong viền, chữ không bị che. Nhãn từ ba dòng (tên trên khoảng 48 ký tự ở 320px; tên thật dài nhất 26 ký tự nên hiện không gặp): góc nút "Gỡ" lấn ra ngoài đường bo khoảng 4px. Chỉ là hình thức; nút vẫn bấm được, đủ 44px. | Nếu muốn gọn: đặt bán kính bo cố định (ví dụ 25px) thay cho bo hết cỡ; nhãn một dòng trông như cũ. `ui-layout`. |

## P3.10 Test tự động, kiểm kiểu, dựng, `npm audit`

- **Trước khi người kiểm sửa test** (bốn tệp liên quan, trên mã đã sửa): 6 test đỏ, đều đúng như Leader báo trước: bốn test `it.fails` (D6-05 đến D6-08) đỏ vì điều "nên có" nay đã có; test ở `tests/dot4-gop.test.ts` đòi phản hồi khi lưu chỉ có hai khóa; test ở `tests/dot4-phan-2.test.ts` tìm câu "Tài khoản mẫu không thao tác trên dữ liệu thật." trong `tai-san-service.ts`. Test ghim D6-04 đã xanh. Người kiểm xét từng cái rồi mới sửa test, không nới phép kiểm nào:

| Test | Xử lý |
|---|---|
| Bốn test `it.fails` (D6-05 đến D6-08) | Kiểm phần sửa xong mới bỏ chữ `.fails`; ba test của D6-06, D6-07, D6-08 được siết thêm (đòi đúng chữ "Ẩn danh sách" ở ô kết quả của bước 3; đòi "Có ba phần" và cụm "dùng cho bản hiện tại" chỉ có một lần). Test của D6-05 được thay bằng hai test đủ chín lệnh (P3.4) |
| `dot4-gop`: khóa của phản hồi khi lưu | Hợp đồng đổi có chủ đích (thêm `coTheTrungConNua`); nay đòi đúng ba khóa và giá trị rỗng, `false` cho mục không trùng |
| `dot4-phan-2`: nơi đặt câu của tài khoản mẫu | Câu chuyển về hàm chung; nay đòi câu chỉ viết một lần ở `viec-service.ts`, bốn dịch vụ mỗi nơi gọi hàm chung đúng một lần, lời gọi đứng sau bước xét phiên bản và trước khi ghi |
| `dot4-du-lieu-mau`: ca xanh "ghi hệ quả cũ" của D6-05 | Giữ, ghi rõ nay canh dấu do bản trước khi sửa để lại |

- **Tệp test mới:** `tests/dot4-phan-3.test.ts` (15 test: khoảng cách sửa so với cách tính đủ; dừng sớm và ngân sách; trần 20 và 5, ba trường mới qua HTTP; kênh phụ; ba câu trên trang, câu cảnh báo ở hai ô lý do, nút "Gỡ", phạm vi của bộ chọn CSS).
- **Tệp test sửa:** `tests/dot4-phan-2.test.ts` (nay 7 test), `tests/dot4-do-trung.test.ts` (nay 10 test: thêm trần 20, tổng, cờ, cỡ phản hồi, bỏ rồi khôi phục, ca cạnh hết ngân sách mà chưa thấy mục nào), `tests/dot4-du-lieu-mau.test.ts`, `tests/dot4-gop.test.ts`.
- **Kết quả:** 59 tệp, **2.121 test: 2.121 đạt, 0 hỏng, 0 "trượt như đã biết", 0 bỏ qua**; hai lượt chạy trọn liên tiếp trên bộ test cuối cùng cho cùng kết quả (637 giây và 623 giây), mã thoát 0. Thêm 1 tệp và 18 test so với cuối phần 2 (58 tệp, 2.103 test). Một lượt chạy trọn trước đó, khi chưa thêm test ca cạnh: 59 tệp, 2.120 test đều đạt (585 giây).
- Không còn test `it.fails` nào trong bộ test. Không test nào bị bỏ qua.
- `tsc --noEmit`: đạt (mã thoát 0). `npm run build` trên bản sao tạm của cây làm việc: đạt (mã thoát 0); 34 tệp sinh ra trùng từng byte với `dist` trong cây làm việc. `npm audit`: 0 lỗ hổng.

## P3.11 Những gì chưa kiểm được

1. Bốn tệp `.bat` vẫn chưa chạy trên Windows (như mọi đợt trước).
2. Trình duyệt: chỉ Chrome (Chromium) không giao diện; chưa thử Edge, Firefox, điện thoại thật, trình đọc màn hình (kể cả cách trình đọc màn hình đọc việc chuyển tiêu điểm sau khi gỡ nhãn).
3. Thời gian trên máy chủ thật của Ban: máy thử nhanh hay chậm hơn sẽ làm các số ở P3.3 đổi theo. Ở đúng mức trần, số đo còn cách mục tiêu 1 giây hơn hai lần.
4. Phần 3 không đi lại trọn ba bản hướng dẫn dùng thử: chỉ đi Bài 3a của đợt 4 và các bài thẩm định của đợt 2 (Bài 5), đợt 3 (Bài 6, trừ bước 6.0 vì cần làm Bài 2 trước). Trọn 10 bài của đợt 4 đã đi ở phần 2; các chỗ đổi sau đó không chạm tới các bài khác.
5. 30 nhãn được thử trên biểu thêm mục; trên biểu sửa của mục đã có chỉ thử với 3 nhãn (hai ca có nhãn "thêm khi gộp"). Hai biểu dùng chung một thành phần.
6. Bảng rà `GIAO-DIEN.md` mục 19 cho trang đợt 4: chưa đo lại tỷ lệ màu (điểm 5) và bản in (điểm 20), như phần 2.
7. 115 phép thử API và 86 bước bấm của Leader: người kiểm không chạy lại, chỉ chạy phép thử của mình.
8. Hành vi khi nhiều người cùng mở trang một mục ở mức trần cùng lúc: chỉ đo một lệnh nặng cùng một người gọi lệnh nhẹ.
9. Mã được kiểm là cây làm việc chưa commit. Người kiểm không chạy lệnh git ghi, nên không tự xác nhận được commit sắp tạo; đối chiếu bằng mã băm ở P3.12.

## P3.12 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc). Không cài gói.
- Cổng 3104: không đụng. Máy chủ của người kiểm ở cổng 3110 đã được tắt đúng tiến trình sau mỗi lượt; cổng 3110 đang trống. Mọi CSDL, kho tệp, bản sao để dựng, bản sao để thử đột biến nằm trong thư mục tạm ngoài kho và đã xóa. Không dựng vào `dist` của kho.
- `nq04/du-lieu`: người kiểm không ghi gì vào (thư mục trống).
- Ra ngoài mạng: chỉ `npm audit`.
- Mật khẩu tạm của bản thử không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu. Tệp thật của Ban chỉ được đọc để lấy số đếm (độ dài tên, không ghi tên nào).
- Mã băm SHA-256 (12 ký tự đầu) của danh sách `sha256sum` xếp theo tên: cây `src` (233 tệp): `49a3fa95fb7a`; mã phía máy chủ (119 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks`): `b9ef5be4dccf` (phần 2: `e85fede2259c`). Các tệp đã đổi sau mốc `0241997` và đã xem ở phần 3:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/core/tai-san.ts` | 713 | `37bb19a0e1b7` |
| `src/core/kieu.ts` | 673 | `373915d34b8b` |
| `src/services/tai-san-service.ts` | 1071 | `c2b2cde9c4e0` |
| `src/services/viec-service.ts` | 434 | `d153df9281c5` |
| `src/services/so-lieu-nen-service.ts` | 274 | `3c4fc473e0dd` |
| `src/services/bao-cao-service.ts` | 710 | `2f85983b1c76` |
| `src/pages/tai-san-chi-tiet.tsx` | 203 | `89ad0c698706` |
| `src/pages/tai-san-don-vi-muc.tsx` | 226 | `3a8f9c68dd25` |
| `src/components/tai-san/bieu-muc.tsx` | 352 | `f475a59b9793` |
| `src/components/ui/tai-san.tsx` | 660 | `0830c72636aa` |
| `src/styles/dot-4.css` | 110 | `2fe07f1dcf3d` |
| `docs/HUONG-DAN-DUNG-THU-DOT-4.md` | 378 | `cbd92031d4c8` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 293 | `236100d12c82` |
| `GIAO-DIEN.md` | 911 | `df2ee20670b5` |
| `ARCHITECTURE.md` | 2038 | `7e27679ba600` |

---

# HỒ SƠ ĐỢT 4, PHẦN 2 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 4 phần 2 và, sau nó, báo cáo phần 1, hồ sơ đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 3. Các số và dòng trạng thái trong phần này (ví dụ "58 tệp, 2.103 test", "1 hỏng", "D6-04 chưa sửa", "4 trượt như đã biết") là của thời điểm đó; kết quả hiện hành là phần "ĐỢT 4, PHẦN 3" ở trên.

Trạng thái: `FAILED` (đợt 4, kết luận sau phần 2 ở commit `0241997`: còn 1 phát hiện mức Trung bình chưa sửa, D6-04, có test giữ đỏ; ba phát hiện của phần 1, D6-01, D6-02, D6-03, đã sửa và kiểm lại đạt; phần trang và hướng dẫn không có phát hiện từ Trung bình trở lên). Đợt 3: `PASSED` ở commit `2c79ab4`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 4 (danh mục dự án, công trình tồn đọng và nhà, đất dôi dư), phần 2: kiểm lại chỗ sửa, trang, hướng dẫn, kết luận của đợt

- **Trạng thái:** `FAILED`. Lý do duy nhất: **D6-04 (Trung bình)**, một nhánh còn sót của chính D6-01. Hai đường "một mục" (Ban mở trang một mục; đơn vị thêm hoặc sửa một mục) dò trùng không có ngân sách và trả về cả danh sách mục có thể trùng, không giới hạn. Với một đơn vị cấp tỉnh ở mức trần 5.000 dự án, tên dài gần giống nhau, cùng nằm trên 30 xã, mỗi lần cán bộ Ban mở trang một mục thì tiến trình máy chủ đứng 4 đến 5 giây (không ai khác được trả lời), phản hồi nặng 8,5 MB, trang vẽ ra 20.036 phần tử. Mục tiêu Leader đã chốt ở `ARCHITECTURE.md` 19.12 điểm 6 là không lệnh nào giữ luồng chính quá 1 giây. Không có phát hiện mức Cao hay Nghiêm trọng. Có 4 phát hiện mức Thấp (D6-05 đến D6-08), không tính vào trạng thái.
- **Đã sửa và kiểm lại đạt:** D6-01 (Cao), D6-02 (Trung bình), D6-03 (Cao) của phần 1; INFO-61, INFO-62, INFO-63, INFO-66, INFO-68.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại kết quả tự thử của Leader hay lời khai của người sửa).
- **Mốc mã:** commit `0241997`. Mã tính năng, tài liệu, cấu hình không bị người kiểm đổi. Thư mục `dist` có sẵn trong cây làm việc trùng từng byte với bản người kiểm tự dựng từ commit này trên một bản sao tạm (34 tệp, cùng mã băm gộp), nên các phép thử trên trình duyệt dưới đây chạy đúng mã của mốc này.
- **`npm test`:** 58 tệp, **2.103 test: 2.098 đạt, 1 hỏng, 4 "trượt như đã biết", 0 bỏ qua**, mã thoát 1 (hai lượt chạy trọn liên tiếp cho cùng kết quả: 527 giây và 664 giây). Test hỏng duy nhất là test giữ đỏ có chủ đích ghim D6-04. Bốn test "trượt như đã biết" (`it.fails`) ghim bốn phát hiện mức Thấp; chúng không làm bộ test đỏ. `tsc --noEmit` đạt. `npm run build` trên bản sao tạm đạt. `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 4, PHẦN 2" ngay dưới đây là kết quả hiện hành và là kết luận của đợt 4. Báo cáo phần 1 và toàn bộ hồ sơ đợt 3, đợt 2, đợt 1 giữ nguyên từng byte ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 4, PHẦN 1". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 4, PHẦN 2

## P2.1 Kết luận

1. **Ba phát hiện của phần 1 đã được sửa đúng.** D6-01: lệnh nặng nhất từ 84 giây còn dưới 1 giây; cờ `chuaDoHet` bật thật khi hết ngân sách và tới được tay người dùng ở cả hai trang; kết quả với dữ liệu thường không đổi (400 bộ dữ liệu ngẫu nhiên, 58.293 cặp, 0 khác); kênh phụ của 19.8 điểm 2 vẫn kín. D6-02: mục đang tính không còn rơi về không có xã, phường nào; hai câu `400`, `409` đúng từng chữ. D6-03: lô nhập lớn nhất còn 3,0 MB (trước là 294 MB); các cách lách trần đã thử đều bị từ chối.
2. **Còn một nhánh chưa được chặn: D6-04 (Trung bình).** Xem P2.3. Đây là lý do duy nhất của trạng thái `FAILED`.
3. **Lượt sửa thứ hai của `core-lead` không đổi phạm vi và quyền.** 1.099 lệnh đọc so từng byte giữa bản `88cfc69` và bản `0241997`: giống hệt. 30 tệp xuất so từng ô (16.344 ô): giống hệt, 0 công thức. Phần tự ghi tệp `.xlsx` của `bang-tinh.ts` cho tệp đúng chuẩn với 125 chuỗi độc.
4. **Trang đợt 4 trên bản dựng thật: không có đường chèn mã, không vi phạm CSP, không gọi ra ngoài, không xếp hạng.** 21 lượt mở trang với chữ độc ở mọi ô chữ, cộng bảng xem trước Excel: 0 lần mã chạy, 0 phần tử lạ, 0 vi phạm CSP, 0 yêu cầu ra ngoài. Quyền ở trang khớp quyền ở máy chủ cho bốn loại người dùng. Ba câu `409` chưa ai thử trên trang thật đều hiện đúng từng chữ, đúng chỗ.
5. **Hướng dẫn thử đợt 4 đi lại đủ 10 bài bằng trình duyệt trên dữ liệu mẫu mới nạp: khớp**, trừ một câu ở Bài 3a bước 3 (D6-06, Thấp). Các chỗ vừa sửa ở hướng dẫn đợt 3 (Bài 2b, 12a, 13, 14) và đợt 2 (Bài 1, Bài 10 bước 1) khớp. Hướng dẫn cập nhật Phần 3 khớp nguyên văn màn hình; đoạn mở đầu của tệp còn nói "hai phần" (D6-08, Thấp).
6. **Việc ngoài đợt 4 (tài khoản mẫu ở đợt 2, đợt 3): đã xác minh là có thật, xếp mức Thấp (D6-05).** Đề xuất: ghi nhận, chặn ở đợt 6 hoặc sớm hơn tùy Leader; không chặn kết luận của đợt 4. Lý do ở P2.9.
7. **Điều kiện để ghi `PASSED` cho đợt 4:** sửa D6-04, test ghim chuyển xanh, bộ test xanh hết. Bốn phát hiện mức Thấp có thể sửa cùng lúc hoặc để sau; sửa cái nào thì bỏ chữ `.fails` ở test ghim của cái đó (lúc đó test ghim sẽ tự đỏ để nhắc).

## P2.2 Bảng phát hiện

| Mã | Mức | Tệp, dòng | Tóm tắt | Test ghim | Người sửa |
|---|---|---|---|---|---|
| D6-04 | Trung bình | `src/services/tai-san-service.ts:363` đến `:368` (hàm `trungVoi`, dòng 365 gọi `doCapCoTheTrung` với `nganSach: Infinity`); nơi dùng: `:847` đến `:866` (`chiTietBan`, trả cả danh sách ở `coTheTrung`), `:458` (`nhacTrung`) | Đường "một mục" dò trùng không có ngân sách và không giới hạn số mục trả về. Ở mức trần (một đơn vị 5.000 dự án, tên dài gần giống nhau, 30 xã): Ban mở trang một mục thì máy chủ đứng 4 đến 5 giây, trả 8,5 MB; đơn vị thêm hoặc sửa một mục thì đứng 1,3 đến 1,5 giây, trả 2,0 đến 2,2 MB. | `tests/dot4-do-trung.test.ts`, test "D6-04: Ban mở trang một mục của đơn vị có 5.000 dự án tên dài gần giống nhau trên 30 xã: phải xong dưới 2 giây" (đỏ có chủ đích) | `core-lead` (dò và trần), `frontend` (dòng "còn n mục nữa" nếu cắt danh sách) |
| D6-05 | Thấp | `src/services/viec-service.ts`, `src/services/so-lieu-nen-service.ts`, `src/services/bao-cao-service.ts` (các hàm xác nhận, trả lại, hủy xác nhận: không chỗ nào xét `laMau`) | Cán bộ Phòng 2 mẫu xác nhận, trả lại, hủy xác nhận được việc, số liệu nền, báo cáo quý của đơn vị thật (cả sáu lệnh: `200`). Xóa dữ liệu mẫu xong, dấu xác nhận còn, tên người xác nhận trống. | `tests/dot4-du-lieu-mau.test.ts`, khối "Tài khoản mẫu trên hồ sơ của đơn vị thật ở đợt 2, đợt 3", test `it.fails` "NÊN CÓ: ..." và một test xanh ghi lại hệ quả | `core-lead` (đề xuất: đợt 6) |
| D6-06 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-4.md:137` (Bài 3a bước 3) | Cột "Sẽ thấy" ghi nút ghi "Chọn xã, phường (2 đã chọn)", nhưng lúc đó danh sách còn mở nên nút ghi "Ẩn danh sách". Chữ "Chọn xã, phường (2 đã chọn)" chỉ hiện sau khi bấm "Ẩn danh sách" hoặc sau khi lưu (bước 5). | `tests/dot4-phan-2.test.ts`, `it.fails` "NÊN CÓ (D6-06)" | `ops-docs` |
| D6-07 | Thấp | `src/styles/dot-4.css:31` (`.chon-dia-ban__chip .nut { min-height: 36px; ... }`) | Nút "Gỡ" trong nhãn xã, phường đã chọn cao 41,6px (đo trên trình duyệt, ở mọi bề rộng), dưới mức 44px của `GIAO-DIEN.md` 8.1 và bảng rà mục 19 điểm 3. Mọi nút, ô nhập khác của các trang đợt 4 đều từ 44px. | `tests/dot4-phan-2.test.ts`, `it.fails` "NÊN CÓ (D6-07)" | `ui-layout` |
| D6-08 | Thấp | `docs/HUONG-DAN-CAP-NHAT.md:3` | Đoạn mở đầu còn ghi "Có hai phần: ... (Phần 2, dùng cho bản hiện tại)" trong khi tệp đã có Phần 3 (đợt 3 lên đợt 4) và đó mới là phần dùng cho bản hiện tại. Người quản trị đọc đoạn mở đầu có thể làm theo Phần 2. | `tests/dot4-phan-2.test.ts`, `it.fails` "NÊN CÓ (D6-08)" | `ops-docs` |

## P2.3 Chi tiết từng phát hiện và cách tái hiện

### D6-04. Đường "một mục" dò trùng không có ngân sách, trả danh sách không giới hạn

- **Ở đâu.** `trungVoi()` (`src/services/tai-san-service.ts:363`) so một mục với mọi mục cùng loại có chung ít nhất một xã, phường, và gọi `doCapCoTheTrung(..., { nganSach: Infinity })`. `chiTietBan()` (dòng 847) đưa toàn bộ kết quả vào trường `coTheTrung` của `GET /api/tai-san/:id`, mỗi mục kèm đủ chi tiết. `nhacTrung()` (dòng 458) dùng cùng hàm cho câu nhắc sau khi đơn vị thêm hoặc sửa mục.
- **Vì sao phần sửa D6-01 không phủ.** Ngân sách 80 triệu đơn vị công và cờ `chuaDoHet` chỉ áp cho lượt dò cả danh mục (`GET /api/tai-san/co-the-trung`, xem trước Excel). Đường "một mục" được miễn một cách tường minh bằng `Infinity`.
- **Tái hiện.** Một đơn vị cấp tỉnh có 5.000 dự án, mỗi tên dài 299 ký tự, chỉ khác nhau 9 ký tự cuối, tất cả cùng nằm trên 30 xã. Đơn vị tự tạo được trạng thái này bằng chức năng được cấp: mỗi tệp Excel thêm 500 mục, mười tệp là đủ. Sau đó cán bộ Ban mở trang của một mục bất kỳ trong số đó.
- **Đo trên tiến trình máy chủ thật, bằng trình duyệt** (CSDL tạm có 12.500 mục):

| Phép đo | Kết quả |
|---|---|
| `GET /api/tai-san/:id` (Ban), hai lần liên tiếp | 4.733 ms và 4.576 ms; 8.520.496 byte mỗi lần |
| Trang vẽ xong | sau 6,1 đến 6,2 giây; 20.036 phần tử; trang cao 521.437px; 1.668.588 ký tự |
| Một lệnh nhẹ (`GET /api/he-thong/trang-thai`) của người khác, gửi sau lệnh trên 150 ms | phải chờ 3.942 ms mới được trả lời |
| Đo trong tiến trình test (4.999 mục giống) | 3.389 ms; 4.999 mục trong `coTheTrung`; 8.098.018 byte |
| Đơn vị đó thêm hoặc sửa một mục (đo ở lượt trước, tiến trình thật) | 1,3 đến 1,5 giây; phản hồi 2,0 đến 2,2 MB |

- **Mức Trung bình, không phải Cao,** vì: thời gian đứng mỗi lần là vài giây (D6-01 là 84 giây); cần một đơn vị đã chạm trần 5.000 mục với tên dài gần giống nhau; dữ liệu thường không gặp. Vẫn là phát hiện phải sửa vì vượt mục tiêu 1 giây đã chốt, lặp lại được ở mỗi lần mở trang, và làm mọi người dùng khác phải chờ.
- **Gợi ý sửa.** Cho đường "một mục" một ngân sách như lượt dò cả danh mục; cắt `coTheTrung` ở một số mục cố định (ví dụ 20) kèm tổng số và cờ `chuaDoHet`; `nhacTrung` chỉ cần mục đầu tiên nên dừng ngay khi tìm thấy. Trang hiện dòng "còn n mục nữa" khi danh sách bị cắt.
- **Test ghim:** tên ở bảng P2.2. Cùng khối có một test canh (xanh): đơn vị đó sửa một mục không quá 3 giây, để nhánh này không tệ hơn trong lúc chờ sửa.

### D6-05. Tài khoản mẫu thao tác được trên hồ sơ đợt 2, đợt 3 của đơn vị thật

- **Đã xác minh bằng thử thật** (trong tiến trình test, CSDL tạm có cả bộ mẫu và một đơn vị thật): cán bộ Phòng 2 mẫu `canbo_mau1` xác nhận, trả lại, hủy xác nhận một việc của đơn vị thật; xác nhận số liệu nền; trả lại rồi xác nhận báo cáo quý của đơn vị thật. Cả sáu lệnh trả `200`. Ba tệp dịch vụ không có chỗ nào xét `laMau`.
- **Sau khi Quản trị bấm "Xóa toàn bộ dữ liệu mẫu":** hồ sơ thật giữ nguyên trạng thái "đã xác nhận"; cột người xác nhận trỏ tới tài khoản đã xóa (không có khóa ngoại), tên người xác nhận trả về là trống; không trang nào lỗi; cán bộ thật hủy xác nhận được; nhật ký vẫn giữ tên đăng nhập `canbo_mau1` cho từng thao tác; mã tài khoản đã xóa không được cấp lại cho tài khoản mới (cột tự tăng), nên dấu xác nhận không bao giờ bị gán nhầm cho người khác.
- **Vì sao xếp Thấp.** (a) Chỉ xảy ra khi dữ liệu mẫu và đơn vị thật cùng nằm trong một CSDL. Lệnh nạp mẫu từ chối khi đã có đơn vị thật, nên phải nạp mẫu trước rồi mới nhập đơn vị thật; hướng dẫn cài đặt chỉ cách xóa dữ liệu mẫu nếu lỡ nạp vào bản chính; dải "Số liệu minh họa" và ngày giả lập hiện ở mọi trang suốt thời gian đó. (b) Không lộ dữ liệu cho ai không có quyền xem: tài khoản mẫu của Ban vốn là tài khoản do chính Quản trị nạp và phát mật khẩu. (c) Hệ quả sửa được bằng giao diện (hủy xác nhận) và truy được trong nhật ký.
- **Đề xuất.** Ghi nhận ở đợt này; chặn ở đợt 6 bằng cùng câu "Tài khoản mẫu không thao tác trên dữ liệu thật." tại ba dịch vụ (hoặc sớm hơn nếu Leader muốn: việc sửa nhỏ, cùng mẫu với INFO-62, INFO-63). Liên quan: hiện không có quy tắc nào ngăn nhập đơn vị thật khi còn dữ liệu mẫu (INFO-75).
- **Test ghim:** `it.fails` viết theo điều nên có (cả sáu lệnh bị từ chối `409` với câu trên); một test xanh ghi lại đúng các hệ quả ở gạch đầu dòng thứ hai.

### D6-06, D6-07, D6-08

Mô tả, tệp, dòng và test ghim ở bảng P2.2. Cách tái hiện:

- **D6-06:** đăng nhập `so_maua`, vào Dự án, nhà đất, Thêm mục, loại Dự án; bấm "Chọn xã, phường (0 đã chọn)", tích hai xã. Nút lúc đó ghi "Ẩn danh sách". Bấm nút đó thì mới thấy "Chọn xã, phường (2 đã chọn)".
- **D6-07:** mở trang một dự án có từ một xã trở lên ở bất kỳ bề rộng nào; đo chiều cao nút "Gỡ" trong nhãn xã: 41,6px, rộng 61px.
- **D6-08:** đọc ba dòng đầu của `docs/HUONG-DAN-CAP-NHAT.md` rồi đối chiếu với tiêu đề "Phần 3. Cập nhật từ bản đợt 3 lên bản đợt 4" ở dòng 7.

## P2.4 Kiểm lại ba phát hiện của phần 1

### D6-01 (dò "có thể trùng"): đạt, trừ nhánh D6-04

Đo trên tiến trình máy chủ thật, CSDL tạm, một đơn vị cấp tỉnh có N dự án cùng nằm trên 30 xã (đúng kịch bản của phần 1):

| Lệnh | Sau khi sửa (mốc `0241997`) | Trước khi sửa |
|---|---|---|
| Ban: `GET /api/tai-san/co-the-trung`, N = 1.000, 2.000, 5.000 | 54 ms, 133 ms, 432 ms | 10 giây ở 2.000; 84 giây ở 5.000 (phần 1) |
| Ban: danh sách theo xã, theo đơn vị (N từ 1.000 đến 5.000) | 33 đến 99 ms | khoảng 3 giây ở 5.000 (sau lượt sửa đầu, theo ghi chú ở 19.12) |
| Ban: xuất Excel (N từ 1.000 đến 5.000) | 90 đến 217 ms | khoảng 3 giây ở 5.000 (như trên) |
| Đơn vị: xem trước tệp Excel 500 dòng tên gần giống nhau | 1.020 đến 1.076 ms cả lệnh; luồng chính bị giữ 833 đến 887 ms; `chuaDoHet` là `true` | 23 giây với tệp một dòng (phần 1) |
| Đơn vị: thực hiện lô 500 dòng | 803 đến 911 ms | chưa đo ở phần 1 |
| 20.000 mục của bốn đơn vị: `co-the-trung` | 960 ms | chưa đo ở phần 1 |
| 20.000 mục: xuất Excel | 752 ms; bộ nhớ tiến trình 442 MB | chưa đo ở phần 1 |
| 7.500 mục tên dài trên 30 xã, mỗi xã 250 mục: `co-the-trung` | 503 đến 582 ms; `chuaDoHet` là `true`; 1.338 cặp | chưa đo ở phần 1 |

- **Không lệnh nào trong bảng giữ luồng chính quá 1 giây.** Lệnh sát mức nhất là xem trước 500 dòng gần giống nhau (833 đến 887 ms).
- **Cờ bật thật, không lặng lẽ thiếu cặp.** Khi hết ngân sách, `meta.chuaDoHet` là `true` và trang hiện dòng lưu ý: ở thẻ "Có thể trùng" của Ban ("Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ.") và ở trang xem trước Excel ("Tệp có nhiều tên gần giống nhau nên máy chưa so hết các dòng. Xem lại danh sách trước khi thêm."). Cả hai đã thấy trên trình duyệt với dữ liệu ở hai dòng cuối bảng.
- **Dữ liệu thường không đổi kết quả:** 400 bộ dữ liệu ngẫu nhiên, 58.293 cặp, so thuật toán cũ và mới: 0 cặp khác.
- **Kênh phụ của 19.8 điểm 2 vẫn kín:** phản hồi và thời gian của đơn vị không đổi theo mục của đơn vị khác; cờ `chuaDoHet` ở xem trước của đơn vị chỉ phụ thuộc mục của chính đơn vị và tệp vừa tải (test trong `tests/dot4-do-trung.test.ts`).
- **Ghi nhận:** nhóm một xã có trên 500 mục thì chỉ so tên bằng nhau hoặc chứa nhau và không bật cờ; điều này đã ghi ở 19.3.7 (INFO-74).

### D6-02 (hủy gộp, địa bàn sau sửa): đạt

`tests/dot4-sau-sua.test.ts` (10 test, xanh) và test ghim cũ ở `tests/dot4-gop.test.ts` (nay xanh). Hủy gộp khi mục nhận sẽ mất hết địa bàn: `409`, đúng câu "Hủy gộp lúc này thì DA-xxxx không còn xã, phường nào. Đề nghị đơn vị khai DA-xxxx chọn lại địa bàn trước.", không ghi gì (năm bảng của đợt 4 và nhật ký không đổi). Lưu mục với danh sách địa bàn làm mục rơi về rỗng: `400`. Chọn lại địa bàn rồi hủy gộp thì được. Câu `409` cũng đã thấy trên trang thật (P2.6).

### D6-03 (lô nhập phình): đạt

| Phép đo | Phần 1 | Sau khi sửa |
|---|---|---|
| Lô lớn nhất tạo được từ một tệp hợp lệ | 294 MB (tệp 8 KB) | 3,0 MB |
| Lô đã hủy, đã thực hiện, bị thay | giữ nguyên nội dung | còn vỏ 97 byte |
| Số lô chờ của một tài khoản | không giới hạn | 1 |
| Tệp 21 trang tính; tệp có cột thừa; 2.000 dòng cùng trỏ một chuỗi dùng chung 1.000 ký tự | nhận | `400` |

`src/auth/auth-service.ts` chỉ đổi ở chỗ gọi dọn lô cũ lúc khởi động. Nhập danh sách đợt 1 bằng tệp thật của Ban (chỉ ghi số đếm): 195 dòng, tạo 192, như các đợt trước. Bộ nhớ của tiến trình thật khi nhận tệp độc không đo lại ở phần 2 (đã đo trong tiến trình test).

## P2.5 Các chỗ sửa khác sau phần 1

- **Lượt sửa thứ hai của `core-lead`** (`danhSach`, `khoiCuaDonVi`, `xuat-tai-san-service.ts`, `bang-tinh.ts`): 1.099 lệnh đọc (danh sách theo hai kiểu xem, mọi bộ lọc, hồ sơ đơn vị, bốn loại người dùng) chạy trên bản `88cfc69` và bản `0241997` với cùng CSDL: phản hồi giống hệt từng byte. 30 tệp xuất: 16.344 ô giống hệt, 0 công thức. `bang-tinh.ts` tự ghi phần ô và bảng chuỗi: 125 chuỗi độc (ký tự điều khiển, cặp thay thế lẻ, `]]>`, thực thể XML, chuỗi dạng `_x005F_`) cho tệp đúng chuẩn; LibreOffice đọc lại 0 ô khác; `tests/dot4-bang-tinh.test.ts` (3 test) ghim.
- **INFO-62, INFO-63:** giữ riêng mẫu với thật `409` "Không giữ riêng mục của dữ liệu mẫu với mục thật."; tài khoản mẫu gộp, hủy gộp, giữ riêng, bỏ giữ riêng mục thật `409` "Tài khoản mẫu không thao tác trên dữ liệu thật."; lệnh bị từ chối không ghi gì; cán bộ thật vẫn gỡ được cặp trộn đã lỡ có; xóa dữ liệu mẫu không làm hỏng mục thật. `tests/dot4-du-lieu-mau.test.ts` và trang thật (P2.6).
- **INFO-68 (cập nhật CSDL hỏng giữa chừng),** dựng lại trên bản sao tạm bằng lệnh `db-migrate` và `cai-dat` thật:

| Ca | Kết quả |
|---|---|
| Cập nhật bình thường, chạy hai lần | "Đã cập nhật cơ sở dữ liệu." rồi "Cơ sở dữ liệu đã đúng bản, không cần cập nhật."; mã thoát 0 |
| Hỏng trong giao dịch của migration `dot_4` | mã thoát 1; 6 dòng tiếng Việt; dòng đầu "CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi."; dòng cuối "Mã lỗi: P3018 (tên migration)"; 0 dòng có đường dẫn, 0 dòng tiếng Anh của công cụ; không bảng, cột nào được thêm |
| Chạy lại khi nguyên nhân còn | in "Lần cập nhật trước bị dừng giữa chừng và chưa đổi gì trong dữ liệu. Đang làm lại." rồi cùng màn hình lỗi |
| Chạy lại sau khi gỡ nguyên nhân | dòng trên, rồi "Đã cập nhật cơ sở dữ liệu." |
| Tiến trình bị tắt ngay sau khi ghi dòng "đang chạy", chưa có bảng nào | tự đánh dấu đã hoàn tác, cập nhật xong |
| Đã có một bảng của đợt 4 | KHÔNG tự gỡ: "CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu."; CSDL không đổi qua hai lần chạy |
| Migration đã ghi xong nhưng chưa được đánh dấu (đủ năm bảng) | KHÔNG tự gỡ; CSDL không đổi |
| Dòng dở của migration đợt 3 (tệp không nằm trong một giao dịch) | KHÔNG tự gỡ |
| CSDL đang bị tiến trình khác giữ | "Hệ thống đang chạy. Đóng cửa sổ chay.bat rồi chạy lại." sau khoảng 7 giây |
| Tệp CSDL hỏng | "KHÔNG HOÀN TẤT", có dòng "Mã lỗi: ..." |
| CSDL của bản mới hơn | câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. ...", CSDL không đổi |

  Hai điều kiện tự đánh dấu "đã hoàn tác" (cả tệp nằm trong một cặp `BEGIN`/`COMMIT`; không bảng nào của migration đó đang có) được giữ đúng. `tests/dot4-migration.test.ts` thêm 9 test cho các ca trên. Test `du-lieu-vao` đỏ vì lệnh gọi tiến trình con chuyển từ `scripts/cai-dat.ts` sang `scripts/cap-nhat-csdl.ts`: **không phải phát hiện.** Chỗ gọi mới chạy `process.execPath` với đường dẫn cố định tới công cụ migration và hai bộ tham số cố định (`deploy`; `resolve --rolled-back <tên thư mục migration đọc từ đĩa>`), không qua shell, không đọc tham số dòng lệnh hay bàn phím. Danh sách cho phép đã đổi và phép kiểm được siết thêm (đúng một chỗ gọi, đúng hai bộ tham số).
- **INFO-61:** dòng `GET /api/tai-san-cua-toi/nhap/:loId` đã có trong bảng 19.5.

## P2.6 Trang đợt 4 trên bản dựng thật (Chrome, máy chủ của người kiểm ở cổng 3110, CSDL và kho tệp trong thư mục tạm)

- **Tiêu đề bảo mật đo được:** `Content-Security-Policy: default-src 'self';script-src 'self';style-src 'self';img-src 'self' data:;font-src 'self';connect-src 'self';object-src 'none';base-uri 'self';form-action 'self';frame-ancestors 'none'` (không có `unsafe-inline`), `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`, COOP và CORP `same-origin`.
- **XSS.** Người kiểm tạo qua API các mục mang chuỗi độc (`<img src=x onerror=...>`, `<script>`, `<svg onload=...>`, `"><img ...>`) ở tên mục, hiện trạng, phương án khác, lý do bỏ, lý do hủy gộp, số văn bản, trích yếu, tên tệp minh chứng (`X-Ten-Tep` có `<`, `>`), và một tệp Excel có chuỗi độc ở mọi cột kể cả cột sai (loại lạ, xã lạ, phương án lạ, ngày lạ). Rồi mở: trang danh mục, trang một mục, trang mục đã bỏ của đơn vị; danh sách theo xã, theo đơn vị, thẻ "Có thể trùng", mục đã bỏ, trang một mục (có khối có thể trùng và lịch sử), trang so sánh, hồ sơ đơn vị của Ban; trang một mục và trang so sánh của Lãnh đạo; nhật ký của Quản trị; bảng xem trước Excel; ô tìm và địa chỉ trang mang chuỗi độc.

| Phép đo trên 21 lượt mở trang và bảng xem trước | Kết quả |
|---|---|
| Mã độc chạy (biến đánh dấu trên `window`), hộp thoại của trình duyệt | 0 |
| Phần tử do chữ người dùng sinh ra (`img`, `script`, `svg`, thuộc tính `on...`) | 0; chữ độc hiện nguyên dạng chữ |
| Vi phạm CSP (sự kiện `securitypolicyviolation`, dòng báo của trình duyệt) | 0 |
| Yêu cầu tới nguồn khác | 0 |
| Thuộc tính `style` nội tuyến, thẻ `style` trong trang của ứng dụng | 0 |
| Lỗi 5xx | 0 |
| Chữ độc trong nhật ký | không có (nhật ký không chép nội dung người dùng viết) |

  Tên tệp minh chứng: máy chủ bỏ `<`, `>` khi nhận; tải về có `Content-Disposition: attachment; filename="tep-<mã>.pdf"; filename*=UTF-8''<tên đã mã hóa>` và `nosniff`. Ô có công thức trong tệp Excel tải lên được đọc là ô trống (dòng báo thiếu tên), không tính.
- **Quyền ở trang khớp quyền ở máy chủ.** Đơn vị: không có nút gộp, giữ riêng; trang của Ban báo "Không có quyền"; mục của đơn vị khác báo "Không tìm thấy trang". Lãnh đạo: xem được, 0 nút gộp, giữ riêng, hủy gộp, lưu ở bốn trang. Quản trị: "Không có quyền" ở cả sáu địa chỉ của đợt 4; hồ sơ đơn vị không có khối danh mục; `403` khi xuất Excel; `404` khi tải tệp minh chứng. Khách: về trang Đăng nhập; `401` ở API. Tệp minh chứng: đơn vị khai, Phòng 2, Lãnh đạo `200`; xã khác và Quản trị `404`; khách `401`.
- **Ba câu `409` chưa ai thử trên trang thật** (14 phép kiểm, khớp cả 14):
  - Hủy gộp khi mục nhận sẽ mất hết địa bàn (dòng địa bàn của chính mục nhận bị xóa thẳng trong CSDL tạm): hộp đóng, trang hiện khối lỗi đúng câu có mã mục, không có dòng "Đã hủy gộp.", mục vẫn ghi "Đã gộp vào ...".
  - Cán bộ thật giữ riêng, gộp một mục mẫu với một mục thật ở trang so sánh: "Không giữ riêng mục của dữ liệu mẫu với mục thật.", "Không gộp mục của dữ liệu mẫu với mục thật."; câu lỗi của thao tác trước được thay, không chồng hai câu.
  - Cán bộ mẫu giữ riêng, gộp, hủy gộp mục thật: "Tài khoản mẫu không thao tác trên dữ liệu thật." ở cả ba chỗ; gộp bị từ chối thì vẫn ở trang so sánh.
  - Câu lỗi của trang so sánh nằm dưới hai nút (mép dưới của nút 731px, mép trên của khối lỗi 755px), có vai trò `alert`.
- **Dòng báo thành công cũ:** lưu được thì có "Đã lưu."; thao tác kế tiếp bị từ chối hoặc là thao tác khác (thêm minh chứng) thì dòng "Đã lưu." cũ không còn.
- **Không xếp hạng (19.8 điểm 6).** Không trang nào của đợt 4 có chữ xếp hạng, nút hay ô chọn sắp theo số lượng (74 lượt đo). Tệp xuất không có cột thứ tự, thứ hạng. Bốn số của đơn vị chưa khai hiện dấu "chưa có số liệu", không hiện 0.
- **Câu bắt buộc:** "Tính trên N đơn vị đã khai; M đơn vị chưa khai." có ở từng loại, số đổi đúng khi một đơn vị khai thêm (16 và 10 thành 17 và 9); bấm M ra đúng danh sách đơn vị chưa khai. Dải "Số liệu minh họa. Ngày giả lập: 15/07/2027." và dòng chân trang có ở mọi lượt đo.
- **Câu cảnh báo của đặc tả mục 12** đúng nguyên văn ở: ô chọn tệp Excel; dưới ô "Hiện trạng, nguyên nhân"; trong khối thêm văn bản minh chứng; cạnh nút "Chọn tệp PDF". Đúng như 19.6.1. Các ô lý do trong hộp "Bỏ mục này?" và "Hủy gộp?" không có câu này (INFO-72).
- **Bảng rà `GIAO-DIEN.md` mục 19 cho các trang đợt 4** (14 trang và 1 hộp thoại, ở 320, 375, 390, 1024, 1440px; 74 lượt đo):

| Điểm | Kết quả |
|---|---|
| 1, 36 (dải minh họa, chân trang, ngày giả lập) | có ở mọi lượt |
| 2 (chữ từ 16px) | đạt, 0 chữ nhỏ hơn |
| 3 (ô, nút từ 44px) | đạt, trừ nút "Gỡ" 41,6px (D6-07). Ô tệp là ô trong suốt phủ lên nhãn cao 44px, đúng 8.6 |
| 4 (không tràn ngang) | đạt ở mọi bề rộng, kể cả với tên 299 ký tự không dấu cách và chuỗi độc dài |
| 6 (không địa chỉ ngoài) | đạt: bản dựng chỉ có chuỗi không gian tên XML và chữ của thư viện; 0 yêu cầu ra ngoài |
| 7 (không xếp hạng) | đạt |
| 18 (Tab, viền tiêu điểm 3px) | đạt ở 6 lượt đi Tab trên ba trang (trang một mục của đơn vị: 25 và 31 điểm dừng ở 390px và 1440px); ô tệp ẩn thì nhãn của nó có viền 3px |
| 19 (nút "Mục" trên điện thoại) | Enter mở, phím cách mở, Esc đóng và trả tiêu điểm về nút |
| 25 (phông) | chỉ Source Sans 3 và Noto Serif |
| 37 (bốn số, không sắp theo số lượng) | đạt |
| 38 (ô địa bàn nhiều xã bằng bàn phím) | gõ không dấu tìm được; phím cách chọn; nhãn có nút "Gỡ", Enter gỡ được. Sau khi gỡ, tiêu điểm rơi về thân trang (INFO-73) |
| 39 (trang so sánh) | trường khác nhau có chữ "Khác"; ở 390px mỗi trường thành một khối có mã mục |
| 40 (nút "Gộp hai mục" mờ có lý do) | đạt: "Nhà, đất ở hai xã, phường khác nhau" ghi ngay trong nút; trang của đơn vị không có nút gộp |
| Hộp thoại | Esc đóng, tiêu điểm về nút đã mở hộp |

  Không đo lại ở phần 2: điểm 5 (tỷ lệ màu; các trang mới dùng biến màu sẵn có), điểm 20 (in).

## P2.7 Tài liệu

- **`docs/HUONG-DAN-DUNG-THU-DOT-4.md`:** đi lại từng bài, đúng thứ tự, bằng trình duyệt, trên dữ liệu mẫu mới nạp, ngày giả lập 15/07/2027. Khoảng 260 câu "sẽ thấy" khớp. Số ở mục A3 (8, 4, 3, 1 và 15, 5, 7, 3; quá hạn 1 mục mỗi loại; 14 đơn vị đã khai, 9 chưa khai; 1 mục đã bỏ) khớp trên CSDL vừa nạp, chưa làm bài nào. Mã mục sinh ra đúng như bản hướng dẫn ghi; số ở Bài 6, 7, 9 khớp; tệp xuất khi đang lọc, tệp mẫu, bảng xem trước, dòng lỗi "ngày 31/02/2027 không có", bản nháp tự lưu sau 20 giây và khôi phục sau khi tải lại trang, quyền ở Bài 8, nhật ký không chép tên mục hay lý do, màn hình hẹp ở Bài 10: khớp. Lệch duy nhất: D6-06.
- **`docs/HUONG-DAN-DUNG-THU-DOT-3.md`:** Bài 2b (đoạn "Từ đợt 4", bước 1 với "Lỗi chặn gửi (5)" và hai dòng mới, bước 2 đến 7), Bài 12a, Bài 13 bước 0 đến 2: đi lại bằng trình duyệt trên dữ liệu mẫu mới nạp, 31 câu khớp, 0 lệch. Bài 14 (bước đối chứng, INFO-66): test `tests/dot3-du-lieu-mau.test.ts` làm đúng cách bản hướng dẫn chỉ ở ba tình huống: nạp lần đầu (tệp mã 1 đến 30, tìm thấy ở 30), xóa rồi nạp lại (31 đến 60, `404` ở 30, tìm thấy ở 60), có 7 tệp người thử tải thêm rồi xóa và nạp lại (68 đến 97, tìm thấy ở 90); tên tệp đúng `tep-minh-hoa-2.pdf`; tài khoản đơn vị khác `404`, khách `401`.
- **`docs/HUONG-DAN-DUNG-THU-DOT-2.md`:** Bài 1 bước 1 và 6 (thanh mục có "Dự án, nhà đất"), Bài 10 bước 1 (đọc số của đơn vị trên địa chỉ, rồi gõ bằng tài khoản xã khác: "Không tìm thấy trang", nút "Về trang chính"): khớp.
- **`docs/HUONG-DAN-CAP-NHAT.md` Phần 3:** mọi câu màn hình được trích (ba câu của INFO-68, câu của các tệp `.bat`) có nguyên văn trong mã; test ghim trong `tests/dot4-migration.test.ts`. Đoạn mở đầu của tệp: D6-08.
- **`README.md`, `docs/HUONG-DAN-CAI-DAT.md`, `mocks/README.md`:** phần đợt 4 đọc đối chiếu với bản chạy; bảng số của `mocks/README.md` (9, 10, 4; 2 quá hạn; 1 đã bỏ; danh sách "không có" và "chưa khai") khớp với trang và có test ghim sẵn. Liên kết giữa các tệp đều trỏ tới tệp có thật.
- **Phiếu kết quả** của ba bản hướng dẫn để trống (13, 14, 10 dòng, không ô nào tích sẵn). Test `dot3-tai-lieu` đã đổi theo số dòng mới.

## P2.8 Tệp mẫu Excel và tệp xuất

- Tệp mẫu `mau-danh-muc-du-an-nha-dat.xlsx`: ba trang tính ("Danh mục", "Hướng dẫn", "Xã, phường"), mọi ô là chữ, 0 công thức, 0 liên kết; trang "Xã, phường" chỉ liệt kê xã mà đơn vị được chọn (đơn vị thật không thấy xã mẫu và ngược lại).
- Tệp xuất `danh-muc-du-an-nha-dat-2027-07-15.xlsx` (tên do máy chủ đặt, `Cache-Control: no-store`): với 7 mục có tên bắt đầu bằng `=`, `+`, `-`, `@`, dấu tab, xuống dòng: 372 ô đều là ô chữ, 0 thẻ công thức, 0 liên kết; tệp không có phần thuộc tính (tác giả, máy), giờ trong tệp nén cố định. Dòng 1 "Số liệu minh họa" khi còn dữ liệu mẫu. Tên đơn vị, địa bàn trong tệp chỉ là tên mẫu.
- Tham số lạ ở địa chỉ xuất bị từ chối `400` "Trường này không được phép."

## P2.9 Việc ngoài đợt 4: tài khoản mẫu ở đợt 2, đợt 3

Kết quả xác minh, mức và đề xuất ở mục D6-05 (P2.3). Tóm tắt cho Leader: báo cáo của `core-lead` đúng ở cả bốn ý (tài khoản mẫu xác nhận, trả lại được hồ sơ thật; xóa mẫu thì dấu xác nhận còn; cột người xác nhận trỏ tới tài khoản đã xóa, tên trống; nhật ký giữ tên đăng nhập). Người kiểm xếp **Thấp**, nên theo quy ước của Leader đây không phải phát hiện phải sửa trong đợt 4.

## P2.10 Ghi chú INFO (không tính vào trạng thái)

| Mã | Tệp | Nội dung | Gợi ý |
|---|---|---|---|
| INFO-71 | `scripts/cap-nhat-csdl.ts` | Phép xét "không bảng nào của migration đó đang có" dựa trên tên bảng trong các câu `CREATE TABLE`. Một migration tương lai chỉ dựng lại bảng (tạo bảng tạm `new_...` rồi đổi tên) mà đã ghi xong nhưng chưa được đánh dấu sẽ bị coi là "chưa đổi gì" và chạy lần hai (người kiểm dựng ca giả định: một câu `UPDATE` cộng dồn chạy hai lần). Hiện không có migration nào như vậy: chỉ `dot_4` nằm trong một giao dịch và nó tạo năm bảng. | Test canh đã thêm: mọi migration nằm trong một giao dịch phải tạo ít nhất một bảng còn lại sau khi chạy. Khi viết migration mới, giữ quy tắc này hoặc đổi cách xét. |
| INFO-72 | `src/components/tai-san/bieu-muc.tsx:341`, `src/pages/tai-san-chi-tiet.tsx:179` | Ô "Lý do bỏ (bắt buộc)" và "Lý do hủy gộp (bắt buộc)" (mỗi ô 500 ký tự) không có câu cảnh báo của đặc tả mục 12. Đúng với 19.6.1 (chỉ yêu cầu cạnh ô Hiện trạng và nút tải tệp), nhưng khác thông lệ của đợt 2, đợt 3, nơi mọi ô lý do đều có câu này (INFO-28). | `frontend`: thêm dạng gọn của câu cảnh báo dưới hai ô. |
| INFO-73 | `src/components/ui/tai-san.tsx:207` | Gỡ một xã bằng bàn phím thì nút "Gỡ" biến mất và tiêu điểm rơi về thân trang. Trên Chrome, lần Tab kế tiếp vẫn đi tiếp từ chỗ cũ, nên chưa gây khó thật. | `ui-layout`: chuyển tiêu điểm sang nút "Gỡ" kế bên hoặc nút "Chọn xã, phường". |
| INFO-74 | `src/core/tai-san.ts` | Nhóm một xã có trên 500 mục chỉ so tên bằng nhau hoặc chứa nhau và không bật `chuaDoHet`. Đã ghi ở 19.3.7; nêu lại để người đọc bảng đo ở P2.4 hiểu vì sao 5.000 mục chỉ mất 432 ms. | Không cần làm gì. |
| INFO-75 | `src/services/nhap-danh-sach-service.ts`, lệnh nạp mẫu | Nạp mẫu bị từ chối khi đã có đơn vị thật, nhưng chiều ngược lại thì không: lệnh nhập danh sách không xét hệ thống còn dữ liệu mẫu hay không (đọc mã; không có chỗ nào chặn). Đây là điều kiện để D6-05 xảy ra. | Cân nhắc cùng lúc với D6-05: hoặc nhắc rõ trên trang nhập danh sách khi còn dữ liệu mẫu. |
| INFO-76 | máy chủ tĩnh | Địa chỉ trang có dấu chấm trong phần cuối (ví dụ gõ nhầm một chuỗi có `.`) trả `404` dạng chữ thuần "Không tìm thấy." thay vì trang "Không tìm thấy trang" của ứng dụng. Tiêu đề bảo mật vẫn đủ; không lộ gì. | Không cần làm gì. |

## P2.11 Test tự động, kiểm kiểu, dựng, `npm audit`

- **Ở mốc `0241997`, trước khi người kiểm sửa test:** 54 tệp, 2.064 test: 2.058 đạt, 6 hỏng (497 giây). Sáu test hỏng đều do hợp đồng hoặc tài liệu đổi có chủ đích; người kiểm xét từng cái rồi mới sửa test, không nới phép kiểm nào:

| Test | Vì sao đỏ | Xử lý |
|---|---|---|
| `du-lieu-vao`: chỉ một tệp được gọi tiến trình con | Chỗ gọi chuyển sang `scripts/cap-nhat-csdl.ts` (INFO-68) | Xét an toàn (P2.5); đổi danh sách cho phép, siết thêm |
| `quet-tinh`: `taiTepLen` | Thêm nơi gọi ở `src/components/tai-san/minh-chung-tai-san.tsx` | Xét an toàn: đường dẫn dựng từ mã mục kiểu số, tên tệp qua hàm mã hóa sẵn có, không tự đặt tiêu đề. Ghim nguyên văn chỗ gọi |
| `quet-tinh`: `api.taiVe` | Thêm hàm bọc `taiTepTaiSan` ở `src/components/tai-san/chung.ts` và ba nơi gọi | Xét an toàn: chỉ gọi `api.taiVe`; ba đường dẫn cố định hoặc dựng từ mã kiểu số và `URLSearchParams`. Ghim nguyên văn |
| `dot3-tai-lieu`: phiếu kết quả (D5-07) | Số dòng phiếu đổi vì thêm hướng dẫn đợt 4 | Tài liệu đúng; test nay đếm theo từng bản hướng dẫn |
| `dot3-du-lieu-mau`: Bài 14 (D5-08) | Bài 14 có bước đối chứng mới | Tài liệu đúng; test viết lại theo đúng các bước, ba tình huống |
| `dot4-du-lieu-mau`: cán bộ mẫu đã gộp hai mục thật | Hợp đồng đổi theo INFO-62, INFO-63 (nay bị từ chối) | Viết lại: lệnh bị từ chối; trạng thái lỡ có thì dựng thẳng trong CSDL |

- **Sau phần 2:** 58 tệp, **2.103 test: 2.098 đạt, 1 hỏng (D6-04, giữ đỏ), 4 "trượt như đã biết" (D6-05 đến D6-08), 0 bỏ qua**; hai lượt chạy trọn liên tiếp cho cùng kết quả (527 giây và 664 giây), mã thoát 1. Thêm 4 tệp và 39 test so với mốc.
- **Tệp test mới:** `tests/dot4-do-trung.test.ts` (9 test: cờ `chuaDoHet` tới tay người dùng, mức trần, kênh phụ, D6-04), `tests/dot4-bang-tinh.test.ts` (3), `tests/dot4-sau-sua.test.ts` (10: D6-02, D6-03), `tests/dot4-phan-2.test.ts` (6: câu của đợt 4 đúng từng chữ, câu cảnh báo mục 12, ba ghim mức Thấp).
- **Tệp test sửa:** `tests/dot4-du-lieu-mau.test.ts`, `tests/dot4-migration.test.ts`, `tests/du-lieu-vao.test.ts`, `tests/quet-tinh.test.ts`, `tests/dot3-du-lieu-mau.test.ts`, `tests/dot3-tai-lieu.test.ts`.
- **Về `it.fails`:** phép thử viết theo điều nên có; khi mã hoặc tài liệu chưa sửa, khung test ghi "expected fail" và không tính là hỏng; khi đã sửa, test đó đỏ để nhắc bỏ chữ `.fails`. Người kiểm chỉ dùng cách này cho phát hiện mức Thấp đã quyết để lại; phát hiện từ Trung bình trở lên luôn giữ đỏ.
- `tsc --noEmit`: đạt (mã thoát 0). `npm run build` trên bản sao tạm: đạt (mã thoát 0); 34 tệp sinh ra trùng từng byte với `dist` trong cây làm việc. `npm audit`: 0 lỗ hổng.

## P2.12 Những gì chưa kiểm được

1. Bốn tệp `.bat` vẫn chưa chạy trên Windows (như mọi đợt trước); phần màn hình của INFO-68 được kiểm qua lệnh `db-migrate`, `cai-dat` trên Linux và đối chiếu chữ với các tệp `.bat`.
2. Trình duyệt: chỉ Chrome (Chromium) không giao diện; chưa thử Edge, Firefox, điện thoại thật, trình đọc màn hình.
3. Bảng rà `GIAO-DIEN.md` mục 19 cho trang đợt 4: chưa đo lại tỷ lệ màu (điểm 5) và bản in (điểm 20).
4. Bộ nhớ của tiến trình thật khi nhận tệp độc của D6-03: không đo lại ở phần 2.
5. Thử đột biến mã cho các chỗ sửa sau phần 1: không làm lại (phần 1 đã làm cho mã gốc); thay vào đó là so từng byte với bản trước và các test ghim.
6. 115 phép thử API và 86 bước bấm của Leader: người kiểm không chạy lại, chỉ chạy phép thử của mình.
7. Hành vi khi nhiều người cùng thao tác ở quy mô lớn, và thời gian trên máy chủ thật của Ban (máy thử nhanh hay chậm hơn sẽ làm các số ở P2.3, P2.4 đổi theo).
8. Việc sửa D6-04 chưa có nên chưa kiểm; cần một lượt kiểm lại ngắn sau khi sửa.

## P2.13 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc). Không cài gói.
- Cổng 3104: không đụng. Máy chủ của người kiểm ở cổng 3110 đã được tắt đúng tiến trình sau mỗi lượt; cổng 3110 đang trống. Mọi CSDL, kho tệp, bản sao để dựng, bản sao để thử cập nhật nằm trong thư mục tạm ngoài kho và đã xóa. Các tệp test dò tạm đã xóa.
- `nq04/du-lieu`: người kiểm không ghi gì vào (thư mục trống).
- Ra ngoài mạng: chỉ `npm audit`.
- Mật khẩu tạm của bản thử không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu. Tệp thật của Ban chỉ được đọc để lấy số đếm.
- Mã phía máy chủ ở mốc này (119 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks`): băm SHA-256 của danh sách `sha256sum` xếp theo tên, 12 ký tự đầu: `e85fede2259c`. Các tệp chính đã xem ở phần 2:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/core/tai-san.ts` | 690 | `8866afede426` |
| `src/services/tai-san-service.ts` | 1048 | `0e2033ee65d4` |
| `src/services/xuat-tai-san-service.ts` | 115 | `5e2ff8332459` |
| `src/services/bang-tinh.ts` | 111 | `ddb18450fba2` |
| `src/services/lo-nhap.ts` | 48 | `76619c5440dc` |
| `src/services/nhap-tai-san-service.ts` | 237 | `6c6c3dfd6449` |
| `src/services/nhap-danh-sach-service.ts` | 200 | `cb33a4d4ca09` |
| `src/services/doc-tep-xlsx-quet.ts` | 325 | `d482f545861f` |
| `src/services/doc-tep-xlsx-luong.ts` | 158 | `72eaf419b9b4` |
| `src/auth/auth-service.ts` | 321 | `b757cb9fba89` |
| `scripts/cap-nhat-csdl.ts` | 122 | `e02693805b66` |
| `scripts/db-migrate.ts` | 13 | `447f395ccc75` |
| `scripts/cai-dat.ts` | 23 | `5be27c8e9b27` |
| `src/pages/tai-san-toan-tinh.tsx` | 317 | `e7cd75399487` |
| `src/pages/tai-san-nhap-excel.tsx` | 170 | `af1805f0a133` |
| `src/components/ui/tai-san.tsx` | 637 | `b1310950939b` |
| `src/components/tai-san/bieu-muc.tsx` | 350 | `b00c72c243dc` |
| `src/components/tai-san/minh-chung-tai-san.tsx` | 207 | `3455c8b7e4b4` |
| `src/components/tai-san/chung.ts` | 38 | `7a9e543dc42c` |
| `src/styles/dot-4.css` | 99 | `8902b9c6e8c5` |
| `docs/HUONG-DAN-DUNG-THU-DOT-4.md` | 378 | `ab3f7e70f087` |
| `docs/HUONG-DAN-DUNG-THU-DOT-3.md` | 465 | `8ed792c40f51` |
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | 278 | `cb9e0069fe36` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 293 | `c614498a0101` |
| `README.md` | 73 | `6eda607ef96a` |
| `mocks/README.md` | 180 | `4b31f8d89045` |

---

# HỒ SƠ ĐỢT 4, PHẦN 1 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 4 phần 1 và, sau nó, hồ sơ đợt 3, đợt 2, đợt 1, giữ nguyên từng byte như trước khi ghi phần 2. Các số và dòng trạng thái trong phần này (ví dụ "54 tệp, 2.064 test", "3 phát hiện chưa sửa", "phần 2 chưa kiểm") là của thời điểm đó; kết quả hiện hành là phần "ĐỢT 4, PHẦN 2" ở trên.

Trạng thái: `FAILED` (đợt 4 đang kiểm, chưa có kết luận cuối: phần 1, phía máy chủ, đã kiểm xong và còn 3 phát hiện chưa sửa; phần 2, trang và hướng dẫn, chưa kiểm). Đợt 3: `PASSED` ở commit `2c79ab4`.

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 4 (danh mục dự án, công trình tồn đọng và nhà, đất dôi dư), phần 1: phía máy chủ

- **Trạng thái:** `FAILED`, và đây **chưa phải kết luận cuối của đợt 4**. Phần 1 (lõi, dịch vụ, API, migration, dữ liệu mẫu, lệnh máy chủ) đã kiểm xong: không có phát hiện mức Nghiêm trọng; có **2 phát hiện mức Cao** (D6-01, D6-03: một tài khoản đơn vị làm cả hệ thống đứng hàng chục giây và làm cơ sở dữ liệu phình hàng trăm MB bằng tệp vài KB) và **1 phát hiện mức Trung bình** (D6-02: hủy gộp để lại dự án không thuộc xã, phường nào); 10 ghi chú INFO (INFO-61 đến INFO-70). Không tìm được đường nào làm lộ dữ liệu của đơn vị khác hay vượt quyền. Phần 2 (các trang, hướng dẫn, đi lại trên bản dựng thật, lượt chạy cuối) chưa kiểm, vì `frontend` và `ops-docs` còn đang sửa. Dòng trạng thái đầu tệp chỉ đổi thành `PASSED` sau phần 2 và sau khi ba phát hiện dưới đây đã sửa và đã kiểm lại.
- **Ngày kiểm:** 30/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại lời khai của agent khác, kể cả 115 phép thử qua HTTP của Leader).
- **Phạm vi phần 1:** mã phía máy chủ của `nq04/` ở trạng thái làm việc hiện có: commit dở `e478958` của đợt 4 (Leader ghi rõ "đang làm, chưa kiểm toán"; gồm thiết kế, bảng dữ liệu, migration, dữ liệu mẫu) cộng các thay đổi chưa ghi vào kho (lõi, dịch vụ, tuyến, bộ điều khiển). Các thư mục đã kiểm: `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, migration `dot_4`, `mocks/tai-san-mau.json`; chuẩn so sánh là `ARCHITECTURE.md` mục 19 (nhất là 19.3, 19.4, 19.5, 19.8, 19.12) và đặc tả mục 7, 12, 15. Mã băm ở mục Đ4.11.
- **Ngoài phạm vi phần 1:** `src/pages`, `src/components`, `src/hooks`, `src/styles`, `app` (đang sửa), các tệp hướng dẫn trong `docs/`, `README.md`, `mocks/README.md` (đang sửa). Báo cáo này không kết luận gì về trang và tài liệu.
- **`npm test` hiện tại (lượt chạy trọn cuối của phần 1):** 54 tệp, **2.064 test: 2.058 đạt, 6 hỏng, 0 bỏ qua**, mã thoát 1 (548 giây; chạy sau khi báo cáo này đã ghi). Sáu test hỏng gồm **3 test giữ đỏ có chủ đích**, mỗi test ghim một phát hiện (D6-01, D6-02, D6-03), và **3 test chờ phần 2** (hai phép quét mã giao diện, một phép đếm ô của phiếu hướng dẫn thử; xem Đ4.6). `tsc --noEmit` đạt (mã thoát 0). `npm run build` trên bản sao tạm đạt (mã thoát 0; chưa kết luận gì về trang). `npm audit`: 0 lỗ hổng.
- **Cách đọc báo cáo:** phần "ĐỢT 4, PHẦN 1" ngay dưới đây là kết quả hiện hành. Toàn bộ hồ sơ đợt 3, đợt 2, đợt 1 giữ nguyên văn ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 3". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 4, PHẦN 1

## Đ4.1 Kết luận phần 1

1. **Phân quyền, phạm vi dữ liệu, kênh phụ: đạt.** Mục của đơn vị khác cho phản hồi y hệt mục không tồn tại (cùng mã 404, cùng thân, thời gian không phân biệt được), kể cả khi mục nằm trên địa bàn của mình hoặc đã gộp vào mục của mình. Lô nhập Excel của tài khoản khác: 404. Phản hồi cho đơn vị (thêm, sửa, xem trước Excel, danh sách, số liệu nền, câu lỗi) không đổi một byte khi dữ liệu của đơn vị khác đổi. Quản trị không đọc được danh mục; Lãnh đạo chỉ xem; chỉ Phòng 2 gộp, hủy gộp, giữ riêng; đơn vị không tự đặt được `donViId`, `loai` khi sửa, `ma`, `tinhTrang`, `gopVaoId`, `laMau`, lịch sử.
2. **Hai điều kiện đạt của đặc tả mục 15 cho đợt 4: phía máy chủ đạt.** Dự án nằm trên hai xã chỉ tính một lần trong tổng của tỉnh (số đếm, danh sách, tệp xuất khớp nhau; thêm địa bàn không làm đổi tổng). Gộp hai mục không mất lịch sử: không dòng nào bị xóa, ngoài các cột nêu ở 19.3.8 không cột nào đổi, lịch sử, minh chứng, tệp còn nguyên, hủy gộp trả lại đúng địa bàn (trừ trường hợp của D6-02).
3. **Chưa đạt, mức Cao:** D6-01 và D6-03 là hai lỗi về tính sẵn sàng. Một tài khoản đơn vị, chỉ dùng chức năng được cấp và nằm trong giới hạn tần suất, làm tiến trình máy chủ không trả lời ai trong 20 đến 85 giây mỗi lần (D6-01), hoặc ghi khoảng 300 MB vào cơ sở dữ liệu bằng một tệp 8 KB (D6-03). Cả hai đã đo trên tiến trình máy chủ thật.
4. **Chưa đạt, mức Trung bình:** D6-02. Một chuỗi bốn lệnh hợp lệ (gộp, đơn vị sửa địa bàn, hủy gộp) để lại một dự án đang tính mà không có địa bàn nào: vẫn nằm trong tổng nhưng mất khỏi màn xem theo xã, phường, không bao giờ được dò trùng, dòng xuất Excel trống cột địa bàn.
5. **Migration và đường nâng cấp: đạt.** Cơ sở dữ liệu đợt 3 có dữ liệu (dựng bằng chính mã của commit `2c79ab4`) nâng lên đợt 4 không đổi một dòng cũ nào; mã đợt 3 gặp cơ sở dữ liệu đợt 4 thì dừng với câu tiếng Việt và không ghi gì; migration hỏng giữa chừng không để lại bảng hay cột mới (ghi chú INFO-68 về câu báo và cách gỡ).
6. **Nhật ký: đạt.** Sáu hành động mới ghi đúng, đủ, không chứa tên mục, hiện trạng, lý do; lệnh bị từ chối không để lại dòng nào; nhật ký hệ thống và lịch sử mục không sửa, không xóa được qua API lẫn qua CSDL (trigger).
7. **Dữ liệu mẫu: đạt.** 24 mục mẫu, đúng các con số của `mocks/README.md` khi đọc qua API; mẫu và thật không trộn; xóa dữ liệu mẫu sạch và không đụng dữ liệu thật; nạp lại không tạo trùng.

## Đ4.2 Bảng phát hiện

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D6-01 | Cao | `src/core/tai-san.ts:298` (hàm `timCapCoTheTrung`, vòng lặp dòng 319 đến 346); nơi gọi: `src/services/tai-san-service.ts:793`, `src/core/tai-san.ts:493` (qua `src/services/nhap-tai-san-service.ts:61`) | Công dò "có thể trùng" không có trần thật: trần công sức chỉ chặn phép tính khoảng cách sửa, còn số cặp phải xét thì không. Một đơn vị cấp tỉnh có 2.000 dự án cùng nằm trên 30 xã làm máy chủ đứng 10 giây mỗi lần Ban mở màn "có thể trùng"; 5.000 dự án: 84 giây, và mỗi lần chính đơn vị xem trước một tệp Excel một dòng: 23 giây. Trong lúc đó không ai dùng được hệ thống. Test `tests/dot4-loi.test.ts` đỏ. | `core-lead` |
| D6-02 | Trung bình | `src/services/tai-san-service.ts:903` (hàm `huyGop`), `:547` (hàm `diaBanSauSua`, dòng 550, 551 và 557 đến 560) | Mục giữ lại có thể rơi về không còn địa bàn nào sau khi hủy gộp, nếu trước đó đơn vị đã bỏ hết địa bàn gốc và chỉ giữ địa bàn do gộp thêm. Sau đó lưu mục với danh sách địa bàn rỗng cũng được nhận. Test `tests/dot4-gop.test.ts` đỏ. | `core-lead` |
| D6-03 | Cao | `src/services/nhap-tai-san-service.ts:161` đến `:163` (lô lưu nguyên mọi dòng thô và mọi dòng đã kiểm); `src/services/doc-tep-xlsx-quet.ts:29`, `:33` và `src/services/doc-tep-xlsx-luong.ts:121` (trần tính theo từng ô và số dòng, không có trần cho tổng) | Tệp Excel 8 KB (2.000 dòng ví dụ, mọi ô cùng trỏ một chuỗi dùng chung 7.000 chữ) tạo một lô nhập nặng khoảng 294 MB trong CSDL, máy chủ đứng khoảng 9 giây (29 giây trên tiến trình thật đang có nhiều mục), bộ nhớ tăng khoảng 570 MB. Mỗi tài khoản đơn vị được tải 30 tệp mỗi 15 phút; lô cũ chỉ được dọn khi khởi động lại. Test `tests/dot4-excel.test.ts` đỏ. | `core-lead` |

## Đ4.3 Chi tiết từng phát hiện và cách tái hiện

### D6-01. Dò "có thể trùng" làm máy chủ đứng

- **Chuẩn so sánh:** `ARCHITECTURE.md` 19.12 điểm 3: "Dò trùng: ngoài mức 500 mục một nhóm còn trần công sức tính và trần 20.000 cặp; vượt trần thì chỉ so tên bằng nhau và chứa trọn." Mục 19.8 điểm 5 và mục 9 (tệp tải lên không làm máy chủ treo).
- **Cơ chế:** `timCapCoTheTrung` chia mục theo từng cặp (loại, xã) rồi xét mọi cặp trong từng nhóm. Hai trần `O_MOI_NHOM`, `O_TAT_CA` (dòng 40, 41) chỉ tính vào phép khoảng cách sửa. Khi hết trần hoặc nhóm quá 500 mục, hàm vẫn đi hết mọi cặp của mọi nhóm để so "bằng nhau" và "chứa trọn". Dự án nằm trên nhiều xã có mặt ở nhiều nhóm; cặp đã so ở xã trước được bỏ qua, nhưng chính bước bỏ qua (tạo khóa chuỗi và tra bảng, dòng 328) vẫn chạy đủ số cặp nhân số xã. Với N dự án trên 30 xã: khoảng 15 N² lần. Hàm chạy trên luồng chính của máy chủ.
- **Ai kích hoạt được:** (a) cán bộ Ban, chỉ bằng việc mở màn "có thể trùng" (`GET /api/tai-san/co-the-trung`); (b) chính đơn vị, mỗi lần xem trước tệp Excel (`POST /api/tai-san-cua-toi/nhap/xem-truoc`), vì bước kiểm tệp so các dòng với mọi mục đã khai của đơn vị. Điều kiện: một đơn vị không phải xã, phường (được chọn tới 30 xã cho một dự án) có nhiều dự án cùng địa bàn. Trần hiện có cho phép 5.000 mục một đơn vị, 30 xã một dự án. Tài khoản xã, phường chỉ có một địa bàn nên chỉ gây được mức nhẹ (dòng 1 của bảng đo hàm thuần).
- **Đo hàm thuần** (không CSDL, tên khác hẳn nhau dài 40 ký tự trừ khi ghi khác):

| Đầu vào | Thời gian |
|---|---|
| 5.000 mục trên 1 xã | 1,2 giây (tên dài 300 ký tự gần giống nhau: 3,1 giây) |
| 1.000 dự án trên 30 xã | 2,8 giây |
| 2.000 dự án trên 30 xã | 9,9 giây (tên dài 300 ký tự gần giống nhau: 20,2 giây) |
| 5.000 dự án trên 30 xã | 76,3 giây |

- **Đo qua HTTP trong tiến trình test** (một đơn vị cấp tỉnh mẫu có N dự án trên cùng 30 xã mẫu; cột là thời gian phản hồi, cũng là thời gian vòng lặp sự kiện đứng):

| Lệnh | N = 1.000 | N = 2.000 | N = 5.000 |
|---|---|---|---|
| Ban: `GET /api/tai-san/co-the-trung` | 2,4 giây | 10,7 giây | 84,7 giây |
| Đơn vị: xem trước tệp Excel một dòng | 0,9 giây | 3,2 giây | 19,0 giây |
| Ban: danh sách theo xã; xuất Excel; hồ sơ đơn vị | 0,3 giây | 0,6 giây | 3,0 giây |
| Ban: `GET /api/tai-san/dem` | 9 ms | 8 ms | 18 ms |

- **Đo trên tiến trình máy chủ thật** (cổng 3110, CSDL và kho tệp tạm, 5.000 dự án mẫu trên 30 xã mẫu; một người dùng thứ hai gọi một lệnh nhẹ đều đặn để đo độ trễ): lúc không ai làm gì, lệnh nhẹ chờ lâu nhất 5 ms. Đơn vị xem trước tệp một dòng (1.855 byte): 201 sau 22,8 giây; người thứ hai chờ 22,6 giây, một kết nối của người thứ hai bị ngắt. Ban mở "có thể trùng": 200 sau 84,4 giây; người thứ hai chờ 84,4 giây. Máy chủ còn sống sau đó.
- **Đường tới chỉ qua API (đã chạy thử):** một tài khoản đơn vị cấp tỉnh mẫu tải bốn tệp 500 dòng (mỗi tệp 28 KB, mỗi dòng một dự án trên 30 xã mẫu), mỗi tệp xem trước rồi thực hiện: cả tám lệnh đều được nhận (xem trước 1,9 đến 6,1 giây; thực hiện 2,4 đến 6,9 giây, mỗi lệnh cũng làm máy chủ đứng chừng ấy). Sau bốn tệp đơn vị có 2.000 dự án; Ban mở "có thể trùng": 10,7 giây; đơn vị xem trước một dòng: 3,2 giây. Mười tệp (20 lệnh, trong giới hạn 30 lần tải mỗi 15 phút) thì tới 5.000. Ở các phép đo với N = 5.000 ở trên, người kiểm chèn thẳng 5.000 mục vào CSDL tạm cho nhanh.
- **Vì sao mức Cao:** người gây chỉ cần một tài khoản đơn vị; hậu quả là toàn hệ thống (mọi đơn vị, mọi cán bộ Ban) không dùng được trong lúc tính; tình trạng **tồn tại lâu dài**: mục không xóa được, Ban và Quản trị không sửa được mục của đơn vị, chỉ chính đơn vị đó bỏ từng mục thì mới hết; và người kích hoạt nặng nhất lại là cán bộ Ban làm việc bình thường. Không lộ dữ liệu, không sai số liệu. So với D2-01 đến D2-03 của đợt 1 (mức Trung bình, chỉ Quản trị gây được): ở đây người gây có quyền thấp hơn và hậu quả còn lại sau lệnh.
- **Gợi ý sửa (để `core-lead` và Leader chọn):** (1) đặt trần cho **số cặp được xét**, không chỉ cho phép khoảng cách sửa; quá trần thì dùng cách không so từng cặp: gom theo tên so sánh bằng nhau bằng bảng băm (quy tắc 1), và chỉ so "chứa trọn" trong phần trần còn lại; (2) với dự án nhiều xã, xét mỗi cặp mục một lần (gom theo mục, không lặp lại theo từng xã); (3) không tính trên luồng chính, hoặc lưu kết quả và chỉ tính lại khi danh mục đổi; (4) cân nhắc hạ trần 5.000 mục một đơn vị hoặc trần 500 dòng nhân 30 xã của một tệp. Sửa (1) và (2) là đủ để test đạt.
- **Test giữ đỏ:** `tests/dot4-loi.test.ts`, "D6-01: 2.000 dự án tên khác nhau cùng nằm trên 30 xã: phải xong dưới 3 giây" (hiện 9,9 đến 11,1 giây). Ba test cùng nhóm về trần 20.000 cặp, tên dài, 5.000 mục một xã đang đạt.

### D6-02. Hủy gộp để lại dự án không có địa bàn

- **Chuẩn so sánh:** đặc tả mục 7 (địa bàn là trường bắt buộc); `ARCHITECTURE.md` 19.3.2 (dự án từ 1 đến 30 xã), 19.8 điểm 4 ("gộp rồi hủy gộp trả lại đúng địa bàn"), 19.12 điểm 3 (đơn vị không gỡ được địa bàn do gộp thêm).
- **Tái hiện** (bốn lệnh, đều trả 200; dùng đơn vị mẫu):
  1. Sở Mẫu S thêm dự án K trên Xã Mẫu A. Một đơn vị cấp tỉnh khác thêm dự án G trên Xã Mẫu A và Xã Mẫu C.
  2. Phòng 2 gộp G vào K. K nay có hai địa bàn; Xã Mẫu C được ghi là "có thêm khi gộp".
  3. Sở Mẫu S sửa K, chỉ để lại Xã Mẫu C (bỏ Xã Mẫu A là địa bàn gốc của mình). Máy nhận: quy tắc chỉ cấm gỡ địa bàn do gộp thêm.
  4. Phòng 2 hủy gộp G. Máy gỡ Xã Mẫu C khỏi K (địa bàn do gộp thêm, không mục nào khác còn cần).
- **Kết quả đo:** K còn `diaBan: []`, vẫn là mục đang tính. `GET /api/tai-san/dem` vẫn đếm K; danh sách lọc theo đơn vị có K; danh sách lọc theo từng xã không có K ở xã nào; K không bao giờ vào cặp "có thể trùng"; tệp xuất có dòng K với cột địa bàn trống. Đơn vị mở K và bấm lưu mà không đổi địa bàn: 200; gửi hẳn `diaBanIds: []`: cũng 200 (dòng 550, 551: danh sách gửi lên giống danh sách đang có thì bỏ qua phép kiểm "ít nhất một"). Đơn vị chọn lại một xã thì mục trở lại bình thường.
- **Vì sao mức Trung bình:** dữ liệu ở trạng thái mà quy tắc nghiệp vụ cấm, do lệnh hợp lệ của hai bên tạo ra, không ai được báo; số liệu theo xã lệch với tổng của tỉnh cho tới khi đơn vị sửa lại. Không mất dữ liệu, không lộ gì, đơn vị tự gỡ được.
- **Gợi ý sửa (chọn một):** (a) khi đơn vị sửa địa bàn của mục đang nhận gộp, đòi còn ít nhất một địa bàn không do gộp thêm; (b) khi hủy gộp, nếu gỡ xong sẽ không còn địa bàn nào thì giữ lại địa bàn đó và bỏ dấu "có thêm khi gộp" (hoặc từ chối hủy gộp với câu nói rõ). Ngoài ra `diaBanSauSua` không nên nhận danh sách rỗng trong mọi trường hợp.
- **Test giữ đỏ:** `tests/dot4-gop.test.ts`, "D6-02: mục giữ lại không bao giờ được rơi về KHÔNG có địa bàn nào sau khi hủy gộp". Test nhận cả hai cách sửa: hoặc lệnh ở bước 3 bị từ chối với 400, hoặc sau bước 4 mục còn ít nhất một địa bàn và có mặt ở danh sách.

### D6-03. Tệp Excel vài KB tạo lô nhập hàng trăm MB

- **Chuẩn so sánh:** `ARCHITECTURE.md` 19.8 điểm 5 ("tệp `.xlsx` tải lên theo mục 9: kích thước, zip bomb, công thức, ô chữ độc"), 19.3.9 (tối đa 500 dòng); đặc tả mục 12 (giới hạn dữ liệu).
- **Cơ chế:** ba điều cộng lại. (1) Bộ đọc giới hạn từng ô (7.000 ký tự, `doc-tep-xlsx-quet.ts:33`) và số dòng (2.000, dòng 29), không giới hạn **tổng** số chữ sau khi bung; trong tệp `.xlsx` mọi ô có thể cùng trỏ một chuỗi dùng chung, nên tệp nén rất nhỏ mà bung ra rất lớn, không cần đến thủ thuật zip bomb (các phép chặn zip bomb đang có không bắt trường hợp này). (2) Trần 500 dòng của 19.3.9 không tính dòng ví dụ (`doc-tep-xlsx-luong.ts:121`): tệp toàn dòng có chữ "(ví dụ, xóa dòng này)" được nhận tới 2.000 dòng. (3) `xemTruoc` lưu vào cột `duLieu` của lô cả dòng thô (`tho`) lẫn dòng đã kiểm (`dong`), không cắt (`nhap-tai-san-service.ts:161` đến `:163`), kể cả dòng lỗi và dòng ví dụ.
- **Đo trong tiến trình test** (tài khoản một xã mẫu; cột cuối là cỡ cột `duLieu` của riêng lô đó):

| Tệp tải lên | Cỡ tệp | Phản hồi | Máy chủ đứng | Lô trong CSDL |
|---|---|---|---|---|
| 500 dòng bình thường, ô ngắn | 3,6 KB | 201 sau 0,3 giây | 0,07 giây | 0,6 MB |
| 500 dòng, mỗi ô 7.000 ký tự không dấu | 3,6 KB | 201 sau 1,1 giây | 0,8 giây | 25,8 MB |
| 500 dòng, mỗi ô 7.000 chữ có dấu | 3,7 KB | 201 sau 4,4 giây | 3,5 giây | 76 MB |
| 2.000 dòng ví dụ, mỗi ô 7.000 ký tự không dấu | 8,3 KB | 201 sau 4,9 giây | 3,5 giây | 98 MB |
| 2.000 dòng ví dụ, mỗi ô 7.000 chữ có dấu | 8,3 KB | 201 sau 12,2 giây | 8,9 giây | 294 MB |

  Bộ nhớ của tiến trình tăng 150 đến 600 MB ở bốn dòng dưới. Phản hồi của hai dòng cuối chỉ 282 byte (dòng ví dụ bị bỏ qua nên bảng xem trước không có dòng nào), nên người gửi không phải nhận về gì đáng kể.
- **Đo trên tiến trình máy chủ thật** (cổng 3110): tệp 8.345 byte: 201 sau 28,6 giây; người dùng thứ hai chờ 25,0 giây và bị ngắt một kết nối; tệp CSDL cùng tệp WAL tăng 562 MB. (Lượt đo này chạy trên CSDL đang có 5.000 mục của D6-01, nên thời gian gồm cả phần của D6-01; phần phình CSDL là của riêng D6-03.)
- **Ai gây được:** mọi tài khoản đơn vị (quyền `tai_san.cua_minh`), tức hầu hết tài khoản của hệ thống. Giới hạn tần suất là 30 lần tải mỗi 15 phút cho một tài khoản (đã thử: lần 31, 32 bị 429): một tài khoản ghi được tới khoảng 9 GB mỗi 15 phút. Lô bị thay, bị hủy, hết hạn vẫn giữ nguyên `duLieu`; lô chỉ được dọn lúc khởi động máy chủ và chỉ khi đã quá hạn 7 ngày (INFO-67). Đĩa đầy thì cả hệ thống ngừng ghi; bản sao lưu cũng phình theo.
- **Vì sao mức Cao:** quyền thấp nhất trong hệ thống, công sức gần như không (một tệp 8 KB), hậu quả cho mọi người dùng và còn lại trên đĩa. Không lộ dữ liệu, không sai số liệu.
- **Gợi ý sửa:** (1) bộ đọc đếm tổng số ký tự sau khi bung và dừng ở một trần (ví dụ vài MB) với 400 `FILE_INVALID`; (2) dòng ví dụ không đưa vào lô, và tính vào trần số dòng đọc; (3) lô chỉ giữ thứ cần cho bước thực hiện và cho bảng xem trước: mỗi ô cắt theo trần của trường (tên 300, hiện trạng 1.000), dòng lỗi chỉ giữ câu lỗi; không lưu hai bản; (4) xóa `duLieu` khi lô chuyển sang đã thực hiện, đã hủy, bị thay, hết hạn; (5) dọn lô định kỳ, không chỉ lúc khởi động.
- **Test giữ đỏ:** `tests/dot4-excel.test.ts`, "D6-03: tệp chỉ vài KB (một chuỗi dùng chung cho mọi ô, hoặc toàn dòng ví dụ) không được tạo lô nặng hàng chục MB trong CSDL". Test gửi hai tệp dưới 16 KB (500 dòng ô 7.000 ký tự; 800 dòng ví dụ) và đòi: máy trả 201, 400 hoặc 413, và lô lưu lại không quá 4 MiB. Hiện đo được 25.825.831 byte và 39.318.474 byte.

## Đ4.4 Ghi chú INFO (không tính vào trạng thái)

| Mã | Tệp | Nội dung | Gợi ý |
|---|---|---|---|
| INFO-61 | `src/api/routes/dot-4.ts:43`; `ARCHITECTURE.md` bảng 19.5 | Tuyến `GET /api/tai-san-cua-toi/nhap/:loId` (xem lại lô xem trước) có trong mã mà bảng 19.5 không ghi. Tuyến được bảo vệ đúng (quyền `tai_san.cua_minh`; lô của tài khoản khác 404; đã đưa vào bảng 96 dòng của `tests/helpers/bang-endpoint.ts`). | Leader: thêm vào bảng 19.5 |
| INFO-62 | `src/services/tai-san-service.ts:938` (`datGiuRieng`) | Gộp một mục mẫu với một mục thật bị từ chối (409, đúng 19.9), nhưng **giữ riêng** một mục mẫu với một mục thật thì được nhận (200). Sau khi xóa dữ liệu mẫu, cặp bị xóa theo, mục thật còn một dòng lịch sử "giữ riêng" không còn mã mục liên quan; các màn xem vẫn chạy. | `core-lead`: từ chối như lệnh gộp, hoặc Leader ghi là chấp nhận |
| INFO-63 | `src/services/du-lieu-mau-service.ts` (xóa mẫu); bảng `muc_tai_san`, `lich_su_tai_san` | Tài khoản Phòng 2 mẫu được gộp, giữ riêng **mục thật**. Xóa dữ liệu mẫu xong, các cột `gopBoiId`, `taiKhoanId` của mục thật trỏ tới tài khoản không còn (các cột này không có khóa ngoại, tên người đã chụp lại trong `tenNguoiLuc`). Đã thử: xem mục, xem lịch sử, hủy gộp bằng tài khoản thật vẫn chạy đúng; mã tài khoản không dùng lại. | Ghi vào hướng dẫn: xóa dữ liệu mẫu trước khi nhập dữ liệu thật |
| INFO-64 | `src/services/doc-tep-xlsx.ts:106` đến `:122` | Bộ đọc Excel chỉ đọc một tệp một lúc cho cả máy chủ; người đến sau nhận 429 "đang bận". Đợt 1 chỉ Quản trị dùng; từ đợt 4 mọi tài khoản đơn vị dùng, nên giờ cao điểm đơn vị sẽ gặp câu này, và một tài khoản tải liên tục làm các đơn vị khác không nhập được (trong 30 lần mỗi 15 phút của mình). | Leader: chấp nhận và ghi vào hướng dẫn, hoặc xếp hàng ngắn |
| INFO-65 | `mocks/tai-san-mau.json`; `scripts/du-lieu-mau.ts` | Từ đợt 4, số liệu nền mẫu chỉ gửi được khi phần 2 đã khai, nên nạp mẫu phải kèm `tai-san-mau.json`, và các bước nạp đi theo ngày giả lập 15/07/2027 của tệp này. Hai test cũ đã đổi theo (Đ4.6). | Không cần sửa mã |
| INFO-66 | `docs/HUONG-DAN-DUNG-THU-DOT-3.md` (Bài 14) | Bộ mẫu nay có 30 tệp (trước là 28): nạp lần đầu tệp mang mã 1 đến 30, xóa rồi nạp lại mang mã 31 đến 60. Bước thử "mở tệp số 30" của Bài 14 chỉ gặp tệp có thật ở lần nạp đầu. Test `tests/dot3-du-lieu-mau.test.ts` đã đổi để đòi bước này cho đúng kết quả ở cả hai trường hợp (đang đạt). | `ops-docs`; người kiểm đi lại bước này ở phần 2 |
| INFO-67 | `src/services/nhap-tai-san-service.ts`; phần dọn lô lúc khởi động | Lô nhập tích lại giữa hai lần khởi động: mỗi lần xem trước thêm một dòng `lo_nhap` giữ nguyên dữ liệu, kể cả lô đã thực hiện, đã hủy, bị thay, hết hạn. Với tệp bình thường (500 dòng ô ngắn) mỗi lô nặng khoảng 0,6 MB. Là điều làm D6-03 nặng thêm. | `core-lead`: xóa dữ liệu của lô đã xong; dọn định kỳ |
| INFO-68 | `scripts/cai-dat.ts`; `docs/HUONG-DAN-CAP-NHAT.md` | Migration `dot_4` hỏng giữa chừng (người kiểm tạo bằng một dòng minh chứng mồ côi chèn tay; phần mềm không bao giờ ghi ra dòng như vậy): `cai-dat` thoát mã 1, không bảng hay cột mới nào còn lại, dữ liệu cũ nguyên vẹn, máy chủ đợt 4 từ chối chạy. Nhưng: câu báo có một dòng tiếng Việt rồi đến nguyên văn lỗi tiếng Anh của Prisma kèm đường dẫn tệp CSDL; bảng `_prisma_migrations` còn một dòng dở, nên chạy lại `cai-dat` vẫn hỏng (kể cả khi đã gỡ nguyên nhân) cho tới khi phục hồi bản sao lưu. | `ops-docs`: ghi cách gỡ (phục hồi bản sao lưu rồi cập nhật lại); `backend`: câu báo tiếng Việt trọn vẹn |
| INFO-69 | `src/services/nhap-tai-san-service.ts` (`lamSachTenTep`) | Tên tệp ở tiêu đề `X-Ten-Tep` được bỏ phần đường dẫn, ký tự điều khiển, cắt còn 200 ký tự, bắt buộc đuôi `.xlsx`; các dấu `<`, `>` được giữ. Tên chỉ trả về trong JSON. Vô hại nếu trang hiện nó dạng chữ. | Kiểm cách trang hiện tên tệp ở phần 2 |
| INFO-70 | `src/services/nhap-tai-san-service.ts` (`thucHien`); `src/api/routes/dot-4.ts` và `src/services/tai-san-service.ts` | Ghi nhận tốt từ lượt thử đột biến: "một lô chỉ thực hiện một lần" và "chỉ người có `du_lieu.xem_tat_ca` xem danh mục toàn tỉnh" đều có hai lớp chặn độc lập; gỡ một lớp thì test vẫn đạt, gỡ cả hai thì test bắt được (Đ4.7). | Không |

## Đ4.5 Tám điểm của mục 19.8 và điều kiện đạt của đặc tả

| Điểm | Kết quả phần 1 | Test |
|---|---|---|
| 1. Phạm vi (đơn vị A với mục, minh chứng, tệp, lô của đơn vị B) | Đạt | `dot4-pham-vi`, `phan-quyen` (26 tuyến mới nhân bốn quyền và người chưa đăng nhập) |
| 2. Không lộ qua kênh phụ | Đạt: phản hồi cho đơn vị so từng byte trước và sau khi đơn vị khác thêm mục trùng tên cùng địa bàn; thời gian không tăng theo dữ liệu của đơn vị khác (đo với 3.000 mục chèn thêm); 404 của "mục đơn vị khác" và "mục không có" không phân biệt được qua thời gian; lịch sử đơn vị xem chỉ ghi "Phòng 2", không có lý do hủy gộp, không có mã, tên, đơn vị của mục thuộc đơn vị khác | `dot4-pham-vi` |
| 3. Quyền ở máy chủ, zod strict | Đạt: trường ngoài hợp đồng bị 400 khi thêm lẫn khi sửa; kiểu dữ liệu lạ ở từng trường luôn 400, không bao giờ 500 | `dot4-muc`, `dot4-pham-vi`, `dot4-nhat-ky`, `phan-quyen`, `phien-csrf` |
| 4. Toàn vẹn | **Chưa đạt một điểm: D6-02.** Các điểm còn lại đạt: không đường nào xóa hẳn mục hay sửa lịch sử; gộp không xóa, không đổi cột ngoài 19.3.8; hủy gộp theo mọi thứ tự về đúng địa bàn gốc; tổng của tỉnh không đổi khi thêm địa bàn; 20 lệnh thêm cùng lúc không trùng mã; hai lệnh gộp chéo, gộp cùng lúc với sửa: đúng một lệnh thành | `dot4-gop`, `dot4-muc`, `dot4-nhat-ky` |
| 5. Tệp và Excel | **Chưa đạt: D6-01, D6-03.** Các điểm còn lại đạt: tệp trên 5 MB 413; zip bomb 400; tệp hỏng 400 không lộ chữ của thư viện; ô bắt đầu bằng `=`, `+`, `-`, `@` chỉ là chữ, ô công thức thật chỉ lấy giá trị đã lưu, không tính; tệp mẫu và tệp xuất chỉ có ô chuỗi, không có công thức; ký tự điều khiển bị bỏ | `dot4-excel`, `dot4-loi` |
| 6. Không xếp hạng | Phía máy chủ đạt: thứ tự trả về theo loại đơn vị, tên, mã; không nhận tham số sắp xếp; tệp xuất cùng thứ tự. Các trang: phần 2 | `dot4-gop`, `dot4-excel` |
| 7. Nhật ký không chứa tên mục, hiện trạng | Đạt: chữ đánh dấu của người dùng có trong bảng nghiệp vụ, vắng ở mọi cột của `nhat_ky` và ở API của Quản trị | `dot4-nhat-ky`, `bi-mat` |
| 8. Các trang mới đúng `GIAO-DIEN.md` | Chưa kiểm (phần 2) | |
| Đặc tả mục 15: dự án trên hai xã chỉ tính một lần | Phía máy chủ đạt | `dot4-gop`, `dot4-du-lieu-mau` |
| Đặc tả mục 15: gộp hai mục không mất lịch sử | Phía máy chủ đạt | `dot4-gop`, `dot4-nhat-ky`, `dot4-du-lieu-mau` |

Rà thêm theo nhiệm vụ thường trực: không có khóa bí mật, mật khẩu ghi cứng trong mã mới; không có câu SQL ghép chuỗi (mã chỉ có bảy câu SQL thô, đều là câu cố định không nhận dữ liệu người dùng, ở `src/models/db.ts` và `src/models/migration.ts`, không đổi từ các đợt trước); tên, hiện trạng chứa thẻ HTML, câu SQL, ký tự công thức được lưu và trả nguyên văn dạng chữ trong JSON (cách trang hiện: phần 2).

## Đ4.6 Test tự động

- **Số test:** trước khi người kiểm sửa gì (mã đợt 4, test của đợt 3): 46 tệp, 1.768 test: 1.666 đạt, **66 hỏng**, 36 không chạy (hai tệp hỏng ngay bước chuẩn bị), 438 giây. **Sau phần 1: 54 tệp, 2.064 test: 2.058 đạt, 6 hỏng, 0 bỏ qua**, 548 giây (hai lượt chạy trọn liên tiếp cho cùng kết quả). Thêm 8 tệp test, 124 test, và tệp dùng chung `tests/helpers/dot-4.ts`.
- **66 test hỏng lúc đầu:** người kiểm rà từng nhóm. 64 cái hỏng vì hợp đồng đổi có chủ đích theo mục 19 (thêm bảng, tuyến, quyền, hành động nhật ký, tệp mẫu; số liệu nền nay đòi khai phần 2); đã sửa test theo hợp đồng mới và **không nới phép kiểm nào**: mỗi chỗ sửa đều thêm điều phải kiểm, không bớt. 2 cái còn lại là phép quét mã giao diện, để phần 2.
- **6 test đang hỏng:**

| Test | Vì sao đỏ | Xử lý |
|---|---|---|
| `dot4-loi`: D6-01 | Lỗi của mã | Giữ đỏ tới khi sửa |
| `dot4-gop`: D6-02 | Lỗi của mã | Giữ đỏ tới khi sửa |
| `dot4-excel`: D6-03 | Lỗi của mã | Giữ đỏ tới khi sửa |
| `quet-tinh`: `XMLHttpRequest` chỉ ở một hàm `taiTepLen` | Trang đợt 4 có nơi gọi mới; `frontend` đang sửa | Phần 2: soát từng nơi gọi rồi mới cập nhật danh sách cho phép |
| `quet-tinh`: tải tệp về chỉ qua một hàm `taiXuong` | Như trên | Phần 2 |
| `dot3-tai-lieu`: phiếu ghi kết quả để trống (D5-07) | `ops-docs` thêm `docs/HUONG-DAN-DUNG-THU-DOT-4.md`, số ô của phiếu từ 27 thành 37; tài liệu đang sửa | Phần 2: đọc bản hướng dẫn mới rồi cập nhật số đếm |

- **Tệp test cũ đã sửa và lý do** (12 tệp; 613 dòng thêm, 101 dòng bớt):

| Tệp | Sửa gì, vì sao |
|---|---|
| `tests/helpers/bang-endpoint.ts` | Thêm 26 tuyến của đợt 4 (25 tuyến chép tay từ bảng 19.5 và tuyến của INFO-61) vào bảng dùng chung, nay 96 dòng. Nhờ đó `phan-quyen`, `phien-csrf`, `mat-khau` tự kiểm cả tuyến mới (ba test của `mat-khau` hỏng lúc đầu được chữa ở đây: bước chuẩn bị gửi số liệu nền nay phải khai phần 2). |
| `tests/helpers/dot-2.ts` | Thêm `khaiPhan2KhongCo` và hai câu "còn thiếu" của phần 2 (19.3.5: số liệu nền chỉ gửi được khi đã khai cả hai loại). |
| `tests/phan-quyen.test.ts` | Bảng 70 thành 96 tuyến; quyền thứ 13 `tai_san.cua_minh`; ghim tên 26 tuyến mới để thêm tuyến mà quên bảng thì test đỏ. |
| `tests/phien-csrf.test.ts` | Số lệnh ghi phải có CSRF từ 41 thành 56 (9 POST, 3 PUT, 3 DELETE mới); ghim tên bảy tuyến ghi tiêu biểu của đợt 4. |
| `tests/nhat-ky.test.ts` | Bảng hành động 36 thành 42 mã, ghim tên hiển thị của sáu mã mới; bước chuẩn bị khai phần 2. Sáu mã mới có kịch bản riêng ở `dot4-nhat-ky`; ba tệp cộng lại vẫn phủ hết bảng hành động. |
| `tests/bi-mat.test.ts` | Kịch bản quét bí mật nay tạo dữ liệu ở cả năm bảng mới (mục, địa bàn, lịch sử, cặp giữ riêng, dấu "không có"), lô nhập, bản nháp, rồi quét từng cột; thêm các tuyến đọc mới vào danh sách phản hồi phải quét. |
| `tests/dot2-khoi-dong.test.ts` | Bốn migration thay vì ba; CSDL đợt 1 nâng lên có đủ năm bảng mới và rỗng; lô nhập cũ nhận `loai` mặc định, không gắn đơn vị. |
| `tests/dot2-so-lieu-nen.test.ts` | Gửi số liệu nền nay bị chặn khi chưa khai phần 2: danh sách "còn thiếu" từ ba điều thành năm điều; thêm phép kiểm khai từng loại thì danh sách ngắn dần đúng từng điều, và bị chặn thì không sinh bản ghi. |
| `tests/dot2-du-lieu-mau.test.ts` | Nạp mẫu đợt 2 nay phải kèm `tai-san-mau.json` (INFO-65): số minh chứng 30 thành 35, số tệp 12 thành 14, thêm 24 mục và 8 dấu "không có"; mốc ngày so theo ngày giả lập của bộ mẫu. |
| `tests/dot3-du-lieu-mau.test.ts` | Nạp bằng đúng tám tệp của lệnh thật; số tệp 28 thành 30; kết quả xóa mẫu có thêm số mục đã xóa; phép thử "không mở được tệp của đơn vị khác" viết lại để đúng cả khi nạp lần đầu lẫn nạp lại (INFO-66), có thêm đối chứng chủ tệp mở được. |
| `tests/du-lieu-mau.test.ts` | `mocks/` có chín tệp đã biết thay vì tám; kết quả nạp có thêm số mục dự án, nhà đất. |
| `tests/lenh-may-chu.test.ts` | Lệnh nạp mẫu in thêm số mục đã nạp; mọi mục mẫu thuộc đơn vị mẫu và mang cờ mẫu; nạp lần hai in 0. |

- **Tệp test mới:**

| Tệp | Số test | Nội dung |
|---|---|---|
| `dot4-loi.test.ts` | 33 (1 đỏ: D6-01) | Hàm thuần của lõi: bảng tình trạng 19.3.4 đủ mọi ô; ngày, tên, hiện trạng, minh chứng khi xong; quá hạn và đếm; địa bàn theo loại đơn vị; tên so sánh và ba quy tắc "tên gần giống" (kể cả tính đối xứng); cặp có thể trùng, giữ riêng, trần 500 một nhóm, trần 20.000 cặp; đầu vào ác ý; đọc ngày Excel và kiểm cả tệp với câu lỗi nêu dòng, cột |
| `dot4-muc.test.ts` | 22 | Thêm, sửa, tình trạng, minh chứng, bỏ, khôi phục qua HTTP; mã tăng dần không dùng lại; trường ngoài hợp đồng và kiểu dữ liệu lạ; chữ HTML, SQL, công thức lưu nguyên văn; `phienBan` cũ và hai lệnh sửa cùng lúc; đồng hồ của hệ thống; không có đường xóa hẳn; "Đơn vị không có" khác "chưa khai" và số liệu nền phần 2; 20 lệnh thêm cùng lúc; trần 5.000 mục; id lạ |
| `dot4-pham-vi.test.ts` | 12 | Điểm 1, 2, 3 của 19.8: mục, minh chứng, tệp, lô, bản nháp của đơn vị khác; quyền của bốn vai; 401 và CSRF; kênh phụ theo nội dung và theo thời gian; lịch sử đơn vị xem; câu lỗi |
| `dot4-gop.test.ts` | 12 (1 đỏ: D6-02) | Đếm toàn tỉnh, dự án hai xã tính một lần; gộp và hủy gộp so từng cột; nhiều mục gộp vào một mục; điều kiện gộp; trần 30 xã; đồng thời; cặp có thể trùng và giữ riêng; không xếp hạng; bộ lọc và tham số lạ |
| `dot4-excel.test.ts` | 20 (1 đỏ: D6-03) | Tệp mẫu cho xã và cho đơn vị cấp tỉnh; xem trước không ghi gì; thực hiện một lần, hai lệnh thực hiện cùng lúc; câu lỗi từng dòng; công thức, ký tự vô hình, ô ngày; lô đã hủy, bị thay, hết hạn; tệp hỏng, thiếu cột, trùng cột; 5 MB, zip bomb, 501 dòng, đúng 500 dòng; trần 5.000 ở cả hai bước; tên tệp; giới hạn 30 lần mỗi 15 phút; tệp xuất (tiêu đề, tên tệp, mọi ô là chuỗi, tổng khớp số đếm, bộ lọc, dòng "Số liệu minh họa", quá 20.000 dòng thì 409) |
| `dot4-nhat-ky.test.ts` | 10 | Sáu hành động mới: số dòng đúng cho từng lệnh, lệnh bị từ chối không ghi; lệnh của đơn vị không ghi nhật ký hệ thống nhưng đủ lịch sử mục; nội dung dòng không có chữ của người dùng, không có bí mật; Quản trị xem nhật ký nhưng 403 ở mọi tuyến danh mục; nhật ký và lịch sử không sửa, không xóa được |
| `dot4-migration.test.ts` | 5 | CSDL đợt 3 có dữ liệu: máy chủ đợt 4 từ chối trước khi cập nhật; `cai-dat` thật nâng cấp, dòng cũ nguyên vẹn từng cột, chạy lại không đổi gì; ràng buộc "minh chứng thuộc đúng một chủ" chặn cả hai phía, cả khi ghi qua Prisma; migration hỏng giữa chừng không để lại gì |
| `dot4-du-lieu-mau.test.ts` | 10 | Tệp mẫu chỉ có tên mẫu; các số của bảng trong `mocks/README.md` đọc lại qua API; mẫu và thật không trộn; xóa mẫu bị chặn đúng câu khi còn vướng, xóa được thì sạch và không đụng dòng thật; mã đánh tiếp sau mục còn lại lớn nhất; nạp vào CSDL đợt 3 đã nâng cấp; nạp lần ba thêm 0 |

## Đ4.7 Thử bằng đột biến mã

Để biết test có thật sự bắt lỗi, người kiểm sửa hỏng từng chỗ của mã **trên một bản sao tạm ngoài kho** rồi chạy các tệp test liên quan. Bản trong kho không bị đụng; bản sao đã xóa.

| Đột biến | Kết quả |
|---|---|
| Bỏ điều kiện "mục của đơn vị mình" khi đọc mục | Bắt được |
| Hiện họ tên cán bộ Phòng 2 trong lịch sử đơn vị xem | Bắt được |
| Hiện lý do hủy gộp cho đơn vị | Bắt được |
| Cho gộp mục mẫu với mục thật | Bắt được |
| Bỏ điều kiện "lô của tài khoản mình" | Bắt được |
| Gỡ ràng buộc CHECK của `minh_chung` | Bắt được |
| Cho xóa minh chứng cuối của mục đã xong | Bắt được |
| Ghi tên mục vào nhật ký | Bắt được |
| Bỏ phép chặn khi xóa dữ liệu mẫu còn vướng dữ liệu thật | Bắt được |
| Bỏ điều kiện chủ của bản nháp | Bắt được |
| Đếm cả mục đã bị gộp | Bắt được |
| Hủy gộp không gỡ địa bàn đã thêm | Bắt được |
| Xuất Excel không ghi nhật ký | Bắt được |
| Nâng trần 5.000 mục lên 50.000 | Bắt được |
| Gỡ kiểm CSRF ở tuyến đợt 4 | Bắt được |
| Gỡ một trong hai lớp chặn "lô chỉ thực hiện một lần" | Không bắt (lớp còn lại vẫn chặn); gỡ cả hai lớp: bắt được |
| Gỡ kiểm quyền ở tuyến của danh mục toàn tỉnh | Không bắt (dịch vụ kiểm lại); gỡ cả hai lớp: bắt được |

## Đ4.8 Tiến trình thật: nâng cấp, mã cũ gặp CSDL mới, migration hỏng

- **Nâng cấp CSDL đợt 3 có dữ liệu mẫu, bằng lệnh thật.** Người kiểm lấy mã của commit `2c79ab4` ra một thư mục tạm, chạy `cai-dat` và `du-lieu-mau` của bản đó: 23 đơn vị, 26 tài khoản, 56 việc, 11 số liệu nền, 17 báo cáo quý, 30 minh chứng, 28 tệp, 142 dòng nhật ký. Rồi chạy `cai-dat` của bản đợt 4 trên chính CSDL đó: mã thoát 0; **không dòng nào của 18 bảng cũ đổi** (so từng cột cũ); năm bảng mới có mặt và rỗng. Chạy `du-lieu-mau` của bản đợt 4: mã thoát 0; in "Đã tạo 0 đơn vị mẫu, 0 tài khoản mẫu. Đã có sẵn: 25", "Đã nạp 0 việc mẫu, 0 số liệu nền mẫu", "Đã nạp 0 báo cáo quý mẫu", "Đã nạp 24 mục dự án, nhà đất mẫu"; không in mật khẩu tạm nào; thêm 24 mục, 25 dòng địa bàn, 34 dòng lịch sử, 8 dấu "không có", 5 minh chứng, 2 tệp, 2 dòng nhật ký; không dòng cũ nào đổi; số tệp trên đĩa từ 28 thành 30.
- **Mã đợt 3 gặp CSDL đợt 4.** Máy chủ, `cai-dat`, `dat-lai-quan-tri`, `du-lieu-mau` của bản đợt 3 đều thoát mã 1 với câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này..."; nội dung CSDL trước và sau giống hệt (so bản kết xuất đầy đủ); chỉ chế độ nhật ký ghi trước của tệp đổi.
- **Máy chủ đợt 4 gặp CSDL đợt 3 chưa cập nhật:** thoát mã 1 với câu "Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.", không đổi gì.
- **Migration hỏng giữa chừng:** xem INFO-68.
- **Đo D6-01, D6-03 trên tiến trình thật:** cổng 3110, CSDL và kho tệp trong thư mục tạm; số ở Đ4.3.

## Đ4.9 `npm audit`, kiểm kiểu, dựng

- `npm audit`: 0 lỗ hổng trên 481 gói; `npm audit --omit=dev`: 0 lỗ hổng trên 315 gói chạy thật. `write-excel-file` 4.1.24 nay là phụ thuộc chạy thật (sinh tệp mẫu và tệp xuất); `read-excel-file` 9.3.33.
- `tsc --noEmit` trên cả kho (gồm cả test): mã thoát 0.
- `npm run build` trên một bản sao tạm: mã thoát 0. Vì giao diện còn đang sửa, kết quả này chỉ nói mã hiện có dựng được.

## Đ4.10 Những gì chưa kiểm, để sang phần 2

1. Mọi trang của đợt 4 (`src/pages`, `src/components`, `app`): XSS khi hiện tên mục, hiện trạng, lý do, tên tệp (INFO-69); điểm 6 và 8 của 19.8 (không xếp hạng trên trang, đúng `GIAO-DIEN.md`, dải "Số liệu minh họa"); hai test `quet-tinh` đang đỏ.
2. Tài liệu: `docs/HUONG-DAN-DUNG-THU-DOT-4.md` (đi lại từng bài trên bản dựng thật), các bản hướng dẫn cũ đã sửa, `README.md`, `mocks/README.md`; test `dot3-tai-lieu` đang đỏ; INFO-66, INFO-68.
3. Đi lại toàn bộ bằng trình duyệt trên bản dựng thật, cổng 3110, với dữ liệu mẫu.
4. Kiểm lại D6-01, D6-02, D6-03 sau khi sửa (cả test tự động lẫn tiến trình thật).
5. Tệp xuất và tệp mẫu mở bằng Excel thật: chưa kiểm được trên máy này (không có Excel); đã kiểm cấu trúc tệp: mọi ô là chuỗi, không có công thức.
6. Windows và các tệp `.bat`: chưa chạy được trên máy này, như các đợt trước.
7. Lượt chạy trọn cuối, mã băm của bản đóng băng.

## Đ4.11 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh (chỉ dùng lệnh git chỉ đọc). Không cài gói.
- Cổng 3104: không đụng. Mọi máy chủ người kiểm bật ở cổng 3110 đã được tắt đúng tiến trình; cổng 3110 đang trống. Mọi lượt chạy đặt cả CSDL lẫn kho tệp vào thư mục tạm; các thư mục tạm, bản sao để thử đột biến, bản sao để dựng, bản mã đợt 3 đã xóa. Các tệp test dò tạm đã xóa.
- `nq04/du-lieu`: người kiểm không ghi gì vào (thư mục đang trống); trong kho không có tệp `.env` (chỉ có `.env.example` như các đợt trước, không đổi ở đợt 4).
- Ra ngoài mạng: chỉ `npm audit`.
- Mật khẩu tạm của bản thử không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; mọi ví dụ dùng đơn vị mẫu.
- Mã phía máy chủ đã kiểm ở phần 1: 116 tệp trong `src/core`, `src/services`, `src/api`, `src/controllers`, `src/models`, `src/auth`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks` (không kể thư mục sinh tự động). Băm SHA-256 của danh sách `sha256sum` các tệp này xếp theo tên, 12 ký tự đầu: `c4bdfa57e20a`. Trong lúc kiểm, các tệp này không đổi, trừ `mocks/README.md` (tài liệu, `ops-docs` đang sửa; thuộc phần 2). Các tệp chính (SHA-256, 12 ký tự đầu):

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `src/core/tai-san.ts` | 528 | `1951c072de84` |
| `src/core/permissions.ts` | 65 | `1ed574acb1c1` |
| `src/services/tai-san-service.ts` | 988 | `861db937c64d` |
| `src/services/nhap-tai-san-service.ts` | 234 | `802125276441` |
| `src/services/xuat-tai-san-service.ts` | 102 | `59612a3e84ed` |
| `src/services/bang-tinh.ts` | 46 | `dc3496e9641a` |
| `src/services/doc-tep-xlsx.ts` | 136 | `160ab344a94a` |
| `src/services/doc-tep-xlsx-luong.ts` | 145 | `b7cb9299d297` |
| `src/services/doc-tep-xlsx-thong-diep.ts` | 57 | `ba9a3b5850b3` |
| `src/services/du-lieu-mau-service.ts` | 884 | `18223c68bdd4` |
| `src/services/so-lieu-nen-service.ts` | 273 | `8a60cba66658` |
| `src/services/ban-nhap-service.ts` | 108 | `f40ffb021f68` |
| `src/models/schemas/tai-san.ts` | 66 | `488c3b2d10fb` |
| `src/controllers/tai-san-controller.ts` | 139 | `fab0fb293c1c` |
| `src/api/routes/dot-4.ts` | 65 | `4f7bbf44148a` |
| `prisma/schema.prisma` | 574 | `ac2626a9c9ef` |
| `prisma/migrations/20261229232524_dot_4/migration.sql` | 114 | `1b69efd7a192` |
| `scripts/du-lieu-mau.ts` | 64 | `129b8fa09baf` |
| `mocks/tai-san-mau.json` | 433 | `2b70ba42b49c` |

---

# HỒ SƠ ĐỢT 3 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 3 (lượt 1 và lượt 2), hồ sơ đợt 2 và hồ sơ đợt 1, giữ nguyên từng chữ như khi kết thúc đợt 3 (commit `2c79ab4`). Các số và dòng trạng thái trong phần này (ví dụ "46 tệp, 1.768 test", "`PASSED`") là của thời điểm đó; kết quả hiện hành là phần "ĐỢT 4, PHẦN 1" ở trên.

Trạng thái: `PASSED`

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 3 (báo cáo quý, kiểm tra số liệu, gửi, xác nhận, trả lại, khóa kỳ)

- **Lượt 2 (29/12/2026): `PASSED`.** Mọi phát hiện đã đóng: sáu phát hiện của lượt 1 (D5-01 đến D5-06) và hai phát hiện ở tài liệu do người kiểm tìm ra trong lượt 2 (D5-07, D5-08). `npm test`: 46 tệp, 1.768 test, đều đạt; `npm run typecheck` và `npm run build` đạt. Chi tiết ở mục Đ3.14. Các dòng ngay dưới đây và các mục Đ3.1 đến Đ3.13 là của lượt 1, giữ nguyên văn: chữ `FAILED` và các số trong đó là của thời điểm đó.
- **Trạng thái:** `FAILED`. Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình. Có **6 phát hiện mức Thấp** chưa sửa (D5-01 đến D5-06) và 16 ghi chú INFO (INFO-39 đến INFO-54). Trạng thái là `FAILED` vì `npm test` còn **4 test đỏ được giữ có chủ đích**, mỗi test ghim một phát hiện chưa sửa (D5-01, D5-02, và hai test của D5-06). Phần mã tính năng: chỉ D5-02 (một câu báo) và D5-03 (cần chủ hệ thống quyết) chạm tới mã; bốn phát hiện còn lại nằm ở dữ liệu mẫu và tài liệu. Khi bốn test này xanh và D5-03, D5-04, D5-05 được xử lý hoặc được Leader chấp nhận bằng văn bản thì kiểm lại để chuyển `PASSED`.
- **Ngày kiểm:** 29/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại lời khai của agent khác, kể cả của Leader).
- **Phạm vi:** toàn bộ thư mục `nq04/` ở trạng thái làm việc hiện có, sau khi Leader báo mã tính năng và tài liệu đã đóng băng: 129 mục đổi hoặc mới so với bản đợt 2 đã ghi vào kho (85 tệp sửa, 44 mục mới; không kể chính tệp báo cáo này), trong đó 27 mục thuộc `tests/`. Mã băm ở mục Đ3.13. Hệ thống cũ ở gốc kho là sản phẩm khác: không kiểm, không sửa.
- **`npm test` hiện tại:** 45 tệp, **1.749 test, 1.745 đạt, 4 hỏng có chủ đích, 0 bỏ qua**, mã thoát 1 (433 giây; lượt chạy trọn cuối cùng, sau khi mã và tài liệu đã đóng băng). `npm run typecheck` đạt (mã thoát 0). `npm run build` đạt (mã thoát 0). `npm audit`: 0 lỗ hổng (cả gói khi chạy và gói phát triển).
- **Cách đọc báo cáo:** phần "Đợt 3" ngay dưới đây là kết quả hiện hành. Toàn bộ hồ sơ đợt 2 (báo cáo chính và lượt bổ sung) và hồ sơ đợt 1 giữ nguyên văn ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 2". Các dòng trạng thái và các số trong những phần đó là của thời điểm đó.

---

# ĐỢT 3

## Đ3.1 Kết luận

1. **Bảo mật và phân quyền của phần mới: đạt.** Không tìm được đường nào để đơn vị đọc hay ghi báo cáo quý, tệp báo cáo, bản nháp của đơn vị khác; để Quản trị đọc số liệu hay tệp của đơn vị; để Lãnh đạo hay Thẩm định sửa số đơn vị khai; để bỏ qua tám điều chặn bằng cách gọi thẳng API; để đặt ngày giả lập từ bên ngoài; hay để sửa, xóa nhật ký. Không có SQL ghép chuỗi, không có chỗ chèn HTML thô, không có khóa bí mật trong kho, không có kết nối ra ngoài.
2. **Nghiệp vụ theo đặc tả mục 4, 5.3, 8, 9: đạt**, có test tự động cho công thức 5.3, C1 đến C8, W1 đến W4 ở đúng ngưỡng và sát ngưỡng, quyền mục 3 cho cả 19 tuyến mới, mọi bước chuyển trạng thái kỳ, quy tắc hai người.
3. **Ba ghi chú cũ INFO-29, INFO-36, INFO-37: đã đóng**, có test tự động và đã thấy lại trên bản dựng thật (mục Đ3.5).
4. **Chưa đạt:** sáu phát hiện mức Thấp ở mục Đ3.2. Không phát hiện nào làm lộ dữ liệu thật, làm sai số liệu đã lưu hay cho phép vượt quyền. Nặng nhất về hậu quả thực tế là D5-05 (đi hai bản hướng dẫn thử nối tiếp trên cùng một bộ dữ liệu mẫu thì một số bài không làm được, người thử sẽ tưởng phần mềm hỏng) và D5-06 (hướng dẫn cập nhật ghi sai cách bản đợt 2 phản ứng với dữ liệu đợt 3).
5. **Hướng dẫn đã được đi lại** từng bài trên bản dựng thật, cổng 3110, ngày giả lập 15/07/2027: bản đợt 3 (14 bài), bản đợt 2 (13 bài, bảng tình trạng ban đầu, Phần C), hướng dẫn cập nhật (đường đợt 2 lên đợt 3 với dữ liệu có sẵn) và hướng dẫn cài đặt (đối chiếu từng câu với tệp `.bat`). Phần lớn các câu "sẽ thấy" khớp từng chữ; các chỗ lệch ở D5-04, D5-05, D5-06.

## Đ3.2 Bảng phát hiện

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D5-01 | Thấp | `mocks/bao-cao-mau.json` dòng 64, 98, 132, 166, 200, 234, 268, 306, 343, 379, 411, 445, 477, 512, 544, 581; `mocks/README.md:47`; `docs/HUONG-DAN-DUNG-THU-DOT-3.md:118` | Số điện thoại mẫu có dạng số di động hợp lệ (09 và tám chữ số), có thể trùng số của người thật. Mục 18.10 yêu cầu "dạng giả rõ ràng". Test `tests/quet-tinh.test.ts` đỏ. | `ops-docs` |
| D5-02 | Thấp | `src/services/tep-service.ts:27` | Thay tệp báo cáo khi kho của đơn vị gần đầy: máy trả 507 với câu chung, không có ý "xóa tệp cũ trước rồi tải tệp mới" như mục 18.15 điểm 11 đã chốt. Test `tests/dot3-tep.test.ts` đỏ. | `backend` (hoặc Leader sửa lại điểm 11) |
| D5-03 | Thấp | `src/core/canh-bao.ts:41` (quy tắc), `src/services/bao-cao-service.ts` (trả W1 cho đơn vị ngay khi lưu nháp) | Kênh phụ của cảnh báo W1: đơn vị đổi số trong bản nháp và xem W1 bật hay tắt thì suy ra được **đúng tổng** số mà các đơn vị cùng loại đã gửi ở ô đó. Câu cảnh báo tự nó không lộ gì (đúng 18.8 điểm 3), nhưng ý của điểm 3 là không lộ số của đơn vị khác. | Leader và chủ hệ thống quyết; nếu đổi thì `core-lead`, `backend`, `frontend` |
| D5-04 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-3.md` dòng 99, 100, 104, 128 đến 132, 164, 165, 168, 197, 237, 245, 278, 289, 314, 318, 327, 346 đến 352, 354, 369, 373, 375 | Hướng dẫn thử đợt 3 lệch với bản chạy thật ở 12 chỗ: tên nút trong hộp hỏi, thứ tự bài, một bước thiếu, một dòng nhật ký không bao giờ có, đoạn 12c rối. | `ops-docs` |
| D5-05 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-2.md` dòng 5, 13, 111, 115, 246; `docs/HUONG-DAN-DUNG-THU-DOT-3.md:12` | Hướng dẫn thử đợt 2 còn ba câu cũ; và **hai bản hướng dẫn phá dữ liệu của nhau**: làm xong bản này rồi làm bản kia trên cùng bộ dữ liệu mẫu thì có bài không làm được. Không bản nào dặn xóa và nạp lại dữ liệu mẫu trước khi bắt đầu. | `ops-docs` |
| D5-06 | Thấp | `docs/HUONG-DAN-CAP-NHAT.md` dòng 47 đến 49, 70, 72; `docs/HUONG-DAN-CAI-DAT.md` dòng 254, 276, 278, 285 đến 289, 329, 417; `README.md` dòng 7, 19, 23; `mocks/README.md` dòng 120, 122 | Hướng dẫn cập nhật ghi **sai** rằng bản đợt 2 "không báo gì" và "vẫn ghi thêm" khi gặp dữ liệu đợt 3 (đo thật: bản đợt 2 từ chối chạy); một bước yêu cầu đăng nhập khi hệ thống đang tắt. Hướng dẫn cài đặt ghi "6 tài khoản thử" (thật là 8) và trích một câu của tệp `.bat` không còn đúng. `README.md` còn mô tả đợt 2. Hai test của `tests/dot3-tai-lieu.test.ts` đỏ. | `ops-docs` |

## Đ3.3 Chi tiết từng phát hiện và cách tái hiện

### D5-01. Số điện thoại mẫu có dạng số thật

- **Hiện trạng:** 16 dòng `"sdt"` của `mocks/bao-cao-mau.json` dùng tám số khác nhau, đều là 09 theo sau bởi tám chữ số. `mocks/README.md:47` mô tả đúng dạng đó. Bài 2e bước 7 của hướng dẫn thử đợt 3 (dòng 118) bảo người thử gõ một số cùng dạng.
- **Vì sao là phát hiện:** kho mã công khai; đầu số này đang được cấp cho thuê bao thật. Mục 18.10 yêu cầu số điện thoại "dạng giả rõ ràng".
- **Tái hiện:** `npm test -- tests/quet-tinh.test.ts`: test "không có đường dẫn nội bộ của máy phát triển, không có địa chỉ thư, số điện thoại cá nhân trong kho" báo hai tệp `docs/HUONG-DAN-DUNG-THU-DOT-3.md` và `mocks/bao-cao-mau.json`.
- **Cách sửa gợi ý:** dùng dạng không thể cấp cho thuê bao, ví dụ mười chữ số bắt đầu bằng ba số 0 (vẫn qua được phép kiểm `laSoDienThoai` ở `src/core/bao-cao.ts:121`); sửa cùng lúc dòng mô tả trong `mocks/README.md` và bước 7 của Bài 2e. Người kiểm không nới test.

### D5-02. Câu báo 507 khi thay tệp báo cáo

- **Hiện trạng:** `src/services/tep-service.ts:27` chỉ có một câu cho mọi trường hợp đầy kho của đơn vị: "Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính." Khi **thay** tệp, tệp mới được tính dung lượng trước khi tệp cũ bị xóa, nên đơn vị còn đủ chỗ cho một tệp vẫn bị từ chối, và câu báo không chỉ ra cách làm.
- **Chuẩn so sánh:** `ARCHITECTURE.md` 18.15 điểm 11: "chấp nhận, câu báo `STORAGE_FULL` nói rõ "xóa tệp cũ trước rồi tải tệp mới"".
- **Tái hiện:** đặt `TEP_MOI_DON_VI_MB=1`; đơn vị gắn một tệp PDF 600 KB vào báo cáo quý; bấm **Thay tệp** với một tệp 600 KB khác. Kết quả đo trên bản dựng thật: 507 `STORAGE_FULL` với câu chung ở trên; tệp cũ còn nguyên; bấm **Xóa tệp** rồi tải tệp mới thì được. Test: `tests/dot3-tep.test.ts`, "câu báo 507 khi THAY tệp phải nói rõ: xóa tệp cũ trước rồi tải tệp mới (18.15 điểm 11)".
- **Mức:** Thấp. Không mất dữ liệu, không lộ gì; người dùng chỉ thiếu chỉ dẫn. Nếu Leader thấy câu chung là đủ thì sửa điểm 11 và báo lại, người kiểm sẽ đổi test theo.

### D5-03. Cảnh báo W1 cho phép đơn vị suy ra tổng của các đơn vị khác

- **Cơ chế:** W1 bật khi số của đơn vị từ 10 lần mức giữa trở lên, **hoặc** chiếm từ 50% tổng của các đơn vị cùng loại đã gửi hoặc đã xác nhận trong cùng kỳ (tổng có tính cả số của chính đơn vị). Điều kiện 50% tương đương "số của tôi lớn hơn hoặc bằng tổng của các đơn vị khác". W1 được tính lại và trả cho đơn vị sau **mỗi lần lưu nháp**, không cần gửi.
- **Đo trên bản dựng thật, dữ liệu mẫu:** đăng nhập một đơn vị cấp xã mẫu (Xã Mẫu 04), mở báo cáo quý II, đổi ô S01 và bấm **Lưu nháp** 8 lần theo cách chia đôi khoảng. W1 tắt ở 13, bật ở 14. Đối chiếu trong CSDL: các đơn vị cùng loại đã gửi S01 lần lượt 3, 2, 2, 3, 1, 3, tổng đúng bằng 14. Tức đơn vị biết chính xác tổng của sáu đơn vị kia mà không có quyền xem.
- **Giới hạn của kênh này:** chỉ lộ tổng (hoặc 10 lần mức giữa) của từng ô, không lộ số của từng đơn vị; cần ít nhất 5 đơn vị cùng loại có số liệu và số thử từ 10 trở lên; mỗi lần thử là một lần lưu nháp có ghi `phienBan` (không ghi nhật ký). Với loại đơn vị ít thành viên (ví dụ chỉ 5 đơn vị), tổng gần với số của từng đơn vị hơn.
- **Lựa chọn cho Leader và chủ hệ thống:** (a) chấp nhận và ghi vào danh sách giả định 18.7; (b) chỉ hiện W1 cho Phòng 2, đơn vị không thấy (đơn vị vẫn gửi được vì W1 không chặn); (c) chỉ tính W1 lúc gửi, không tính lúc lưu nháp (giảm tốc độ dò, không triệt tiêu). Người kiểm nghiêng về (b) cho các ô nhạy cảm, nhưng đây là quyết định nghiệp vụ.
- **Test hiện có:** `tests/dot3-kiem-tra.test.ts` ghim rằng câu W1 và phản hồi cho đơn vị không chứa mức giữa, tổng, số hay tên đơn vị khác (đạt). Kênh phụ chưa có test đỏ vì chưa có quyết định.

### D5-04. Hướng dẫn thử đợt 3 lệch với bản chạy thật

Mọi chỗ dưới đây do người kiểm bấm thật trên trình duyệt. Phần mềm chạy đúng thiết kế; chỗ sai là ở chữ của hướng dẫn.

| Số | Dòng | Hướng dẫn ghi | Bản chạy thật |
|---|---|---|---|
| 1 | 100, 369 | bấm **Gửi** trong hộp **Gửi số liệu nền?** | Nút trong hộp là **Gửi số liệu nền** |
| 2 | 237, 289, 346, 373 | bấm **Gửi** trong hộp | Nút trong hộp là **Gửi Phòng 2 xác nhận** (Bài 2e bước 11, dòng 122, ghi đúng) |
| 3 | 99 | Khung ghi "Đủ điều kiện gửi" | Câu thật: **Đã đủ điều kiện gửi.** (Bài 13 ghi đúng) |
| 4 | 104 | Sau khi xác nhận số liệu nền có dòng "Xác nhận lúc hh:mm 15/07/2027, Cán bộ Phòng 2 (mẫu)." | Với số liệu nền chỉ có "Xác nhận lúc hh:mm 15/07/2027" và "Đã xác nhận."; không có tên người xác nhận (với báo cáo quý thì có tên) |
| 5 | 128 đến 132, 164, 165 | Bài 3 và Bài 4 bước 1, 2 thử trên báo cáo quý I "trước khi gửi" | Hai bài này đứng **sau** Bài 2e, mà bước 10, 11 của 2e đã gửi báo cáo. Câu "Làm lại Bước 2 đến 9 của bài 2e" không làm được trên báo cáo đã gửi. Phải làm Bài 3 và Bài 4 bước 1, 2 trước bước 10 của 2e |
| 6 | 168 | Bài 4 bước 5 đọc báo cáo quý II "đã gửi ở Bài 8" | Bài 8 đứng sau Bài 4 |
| 7 | 197, 278 | "Khi quý I đã được xác nhận (Bài 7)"; "Sau khi Phòng 2 xác nhận quý I của Phường Mẫu 01 (Bài 2e và Bài 6)" | Không bài nào có bước xác nhận báo cáo quý I của Phường Mẫu 01. Bài 6 làm với đơn vị khác, Bài 7 chỉ đọc dấu hiệu. Người kiểm phải tự xác nhận mới làm tiếp được Bài 8 và Bài 9 |
| 8 | 245 | Bấm **Hủy xác nhận** thì ô lý do "hiện ra" | Ô **Lý do hủy xác nhận (bắt buộc)** có sẵn trước khi bấm; bấm khi ô trống thì hiện "Ghi lý do hủy xác nhận." |
| 9 | 314, 318 | "Trang có bốn thẻ kỳ"; bước 1: quý I/2027 **Đã khóa** | Trang có năm thẻ (thêm "Số liệu nền đến 31/12/2026"). Sau Bài 2d quý I đang **Đang mở**; chính bước 5 của bài này cũng coi quý I đang mở |
| 10 | 327 | Nhật ký có dòng **Sửa hạn nộp của kỳ báo cáo** | Không bao giờ có: lần sửa hạn duy nhất trong bài (bước 2) là lần cố ý bị từ chối. Nhãn này chỉ nằm trong danh sách lọc. Các dòng khác có đủ nhưng không cùng ở trang đầu |
| 11 | 346 đến 352 | Đoạn 12c | Hành vi đúng (không tích ô cam kết: không mở hộp, báo lỗi; tích mà người lập trùng tên: 409, trạng thái vẫn **Đã gửi**). Chữ thì rối: nhắc "một báo cáo quý II của Cơ quan Mẫu E" không có trong dữ liệu mẫu; hai đoạn ghi hai trạng thái khác nhau ("Đã gửi" và "Chờ xác nhận") |
| 12 | 354, 375 | 12d: "bấm **Trả lại**, ghi ý kiến ..., rồi bấm **Trả lại**"; Bài 13 bước 8 "trước khi Phòng 2 xác nhận quý I" | 12d thừa một lần bấm (ô ý kiến có sẵn). Bài 13 bước 8 đứng sau bước 7 là bước xác nhận, nên tới bước 8 thì không còn "trước khi xác nhận" |

- **Điều ops-docs nhờ kiểm, đã đo:** Bài 12e, sau khi Phòng 2 tích ô cam kết và xác nhận báo cáo của đơn vị thuộc Ban: ở mốc 302 ms, 1.002 ms và 3.003 ms sau khi bấm, trang đều đã ghi **Đã xác nhận**, có dòng "Xác nhận lúc hh:mm 15/07/2027, Cán bộ Phòng 2 (mẫu).", nút đổi thành **Hủy xác nhận**; tải lại trang vẫn vậy. Bài 12c với người lập trùng tên người xác nhận: đo lại ở lượt này, đúng như mô tả ở dòng 11 của bảng.
- **Tái hiện:** nạp dữ liệu mẫu mới, đặt `NGAY_GIA_LAP=2027-07-15`, làm lần lượt từ Bài 1.

### D5-05. Hướng dẫn thử đợt 2 và việc hai bản hướng dẫn phá dữ liệu của nhau

Người kiểm đi lại cả 13 bài của `docs/HUONG-DAN-DUNG-THU-DOT-2.md` trên một bản sao dữ liệu mẫu mới nạp, ngày giả lập 15/07/2027. Mọi bài khớp (kể cả Bài 6 và lời dẫn cuối bài, Bài 9, Bài 10 bước 5, Bài 12 với cấu hình hết phiên 1 phút), trừ:

| Số | Dòng | Hướng dẫn ghi | Bản chạy thật |
|---|---|---|---|
| 1 | 111 | Bài 5 bước 5: lý do hủy xác nhận "**chưa được lưu** trong bản thử này (sẽ có ở đợt sau)" | Đợt 3 đã lưu: Phòng 2 và đơn vị đều thấy "Phòng 2 đã hủy xác nhận ngày 15/07/2027. Lý do: ..." (đây chính là INFO-29 đã đóng; câu của hướng dẫn chưa được sửa theo) |
| 2 | 115 | Bài 5 bước 9: việc về **Đang làm** | Ở ngày giả lập, nhãn thật là **Quá hạn, đang làm** |
| 3 | 246 | Phần C: `phuong_mau03` có "4 việc chưa có số liệu, trong đó 3 việc đã qua hạn" | Ở ngày 15/07/2027 cả 4 việc đều "Chưa có số liệu, đã qua thời hạn" |
| 4 | 5 | "Ở ngày thật khác, các việc hạn 31/12/2026 sẽ không còn "còn hạn"." | Câu ngược ý: ở ngày giả lập 15/07/2027 các việc này đã quá hạn; chỉ ở ngày thật trước 31/12/2026 mới còn hạn |
| 5 | 13 (đợt 2), 12 (đợt 3) | "Thử theo thứ tự các bài, từ đầu" | **Thiếu lời dặn xóa và nạp lại dữ liệu mẫu trước khi bắt đầu bản hướng dẫn kia.** Đo thật: sau khi làm xong bản đợt 2 (Bài 5 bước 9 trả lại việc UBND-04 của Cơ quan Mẫu D), Bài 13 của bản đợt 3 không gửi được số liệu nền: 409 "Chưa gửi được số liệu nền. Còn 1 việc đã quá hạn chưa ghi lý do chậm và ngày dự kiến hoàn thành: UBND-04.", và cảnh báo W3 của bước 5, 6 không còn xuất hiện. Chiều ngược lại: sau Bài 2c của bản đợt 3, Bài 6 và Bài 9 của bản đợt 2 không còn làm được vì số liệu nền đã được xác nhận |

- **Cách sửa gợi ý:** thêm ở đầu mỗi bản một dòng: "Nếu vừa làm bản hướng dẫn kia, xóa dữ liệu mẫu (Quản trị, Dữ liệu mẫu) rồi chạy lại `nap-du-lieu-mau.bat` trước khi bắt đầu"; sửa bốn câu ở dòng 1 đến 4 của bảng.

### D5-06. Hướng dẫn cập nhật, hướng dẫn cài đặt, README

| Số | Tệp, dòng | Tài liệu ghi | Đo thật |
|---|---|---|---|
| 1 | `docs/HUONG-DAN-CAP-NHAT.md:70`, `:72` | "Bản đợt 2 không báo gì khi gặp dữ liệu đã có báo cáo quý, và vẫn ghi thêm vào dữ liệu đó." | **Sai.** Bản dựng của đợt 2 (bản đã ghi vào kho) chạy trên CSDL đã lên đợt 3: máy chủ, lệnh cài đặt và lệnh nạp dữ liệu mẫu đều in "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. ..." rồi thoát mã 1, không ghi gì. Câu ở dòng 70 cũng trái với chính Phần 1 của tài liệu (dòng 161, 202). Dòng 72 ("Nhận biết đang chạy bản đợt 2") vì thế gây hiểu lầm: người quay về bản đợt 2 mà quên chép lại `du-lieu` sẽ thấy máy chủ không mở, chứ không thấy thanh mục thiếu mục |
| 2 | `docs/HUONG-DAN-CAP-NHAT.md:47` đến `:49` | Bước 5.1: "Đăng nhập `quantri`, bấm **Quản trị** ..." | Lúc này hệ thống đang tắt từ Bước 1; Bước 6 mới mở. Phải mở `chay.bat` trước rồi mới đăng nhập được (bước 3 lại bảo "Đóng cửa sổ chay.bat nếu đang mở") |
| 3 | `docs/HUONG-DAN-CAP-NHAT.md`, Bước 5 | Không nhắc | Bản thử đã nhập đơn vị từ Excel (có đơn vị không phải mẫu) thì `nap-du-lieu-mau.bat` từ chối: "Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử." Nên có một câu cho trường hợp này |
| 4 | `docs/HUONG-DAN-CAI-DAT.md:254` | "bảng **6 tài khoản thử**" | Lệnh in 8 tài khoản (6 đơn vị, 2 của Ban); các tài liệu khác ghi đúng 8. Test `tests/dot3-tai-lieu.test.ts` đỏ |
| 5 | `docs/HUONG-DAN-CAI-DAT.md:276` | Trích câu của tệp lệnh: "Da co tep .env: giu nguyen cau hinh dang co, khong sua." | `nap-du-lieu-mau.bat` nay in "Da co tep .env: giu nguyen cau hinh dang co." (không còn "khong sua", vì tệp lệnh có thể thêm một dòng). Dòng 243 của cùng tài liệu ghi đúng. Test `tests/dot3-tai-lieu.test.ts` đỏ |
| 6 | `docs/HUONG-DAN-CAI-DAT.md:278`, `:285` đến `:289` | Trường hợp A: tệp `.env` mới "chỉ có dòng PORT=3005"; Trường hợp B không nhắc gì thêm | Tệp `.env` mới có hai dòng (`PORT=3005` và `NGAY_GIA_LAP=2027-07-15`). Ở trường hợp B (lỡ chạy trên bản đã có `.env`), tệp lệnh đã thêm dòng `NGAY_GIA_LAP=2027-07-15` vào `.env` trước khi lệnh nạp từ chối; dòng này vô hại (chỉ có hiệu lực khi có dữ liệu mẫu) nhưng mỗi lần khởi động máy chủ in một dòng cảnh báo. Nên dặn người quản trị xóa dòng đó. Câu mới ở dòng 80 của tệp `.bat` cũng chưa được mô tả |
| 7 | `docs/HUONG-DAN-CAI-DAT.md:329`, `:417` | Chữ của liên kết: "Hướng dẫn cập nhật từ bản đợt 1 lên bản đợt 2"; danh sách tài liệu chỉ có bản thử đợt 2 | Tài liệu cập nhật nay có cả Phần 2 (đợt 2 lên đợt 3); đã có bản thử đợt 3 |
| 8 | `README.md:7`, `:19`, `:23` | Dòng mở đầu ghi "đợt 3" nhưng hai mục vẫn là "Đợt 2 có gì", "Đợt 2 chưa có gì", và xếp báo cáo quý vào việc tương lai "(đợt 3)" | Báo cáo quý đã có |
| 9 | `mocks/README.md:120`, `:122` | Còn các câu nhật ký làm việc cũ: "đồng hồ giả lập (`NGAY_GIA_LAP`) chưa có trong mã lúc kiểm", "Lệnh không đọc `bao-cao-mau.json` ..." | Cả hai đã có trong mã và đã được kiểm |

- Ngoài chín dòng trên, mọi câu mà hai tài liệu trích của `cai-dat.bat`, `chay.bat`, `nap-du-lieu-mau.bat`, `dat-lai-quan-tri.bat` và của máy chủ đều khớp từng chữ (so bằng script và bằng `tests/dot3-tai-lieu.test.ts`). Mọi liên kết tương đối trong `README.md`, `mocks/README.md` và `docs/` đều trỏ tới tệp có thật.
- Hình thức: Phần 2 của hướng dẫn cập nhật đánh bước bằng tiêu đề cấp ba, Phần 1 bằng cấp hai; không ảnh hưởng nội dung.

## Đ3.4 Ghi chú INFO (không tính vào trạng thái)

| Mã | Tệp | Nội dung | Gợi ý |
|---|---|---|---|
| INFO-39 | `src/pages/so-lieu-nen.tsx:303` | Hộp **Gửi số liệu nền?** ghi "không sửa được hai số" cả với đơn vị không nhập số (Cơ quan Mẫu D). | `frontend`: đổi câu theo loại đơn vị |
| INFO-40 | `src/services/du-lieu-mau-service.ts` | Nạp dữ liệu mẫu đợt 3 khi còn dữ liệu mẫu đợt 2 chưa xóa (dùng `--van-nap`): dừng an toàn, hoàn tác đủ, nhưng câu báo là câu của quy tắc nghiệp vụ ("Phần tử thứ 5 của so-lieu-nen-mau.json ... Còn 2 việc năm 2026 chưa khai tình trạng ..."), không nói phải xóa dữ liệu mẫu cũ trước. | `backend` thêm một câu, hoặc `ops-docs` ghi vào mục xử lý sự cố |
| INFO-41 | `src/services/tao-dich-vu.ts:61` | Khi có `NGAY_GIA_LAP` mà không có dữ liệu mẫu, câu cảnh báo lúc khởi động in ở dạng một dòng JSON của log, khó đọc với người quản trị. | `backend`: in thêm một dòng chữ thường |
| INFO-42 | `src/services/ky-service.ts` | Mở kỳ không theo thứ tự và không có điều kiện về ngày: mở quý II sau khi quý III đã được xác nhận thì số đầu quý của báo cáo quý III đã xác nhận đổi theo. Leader đã chấp nhận ở 18.15 điểm 11 (hộp hỏi có dòng cảnh báo); test ghim hành vi. | Ghi vào danh sách giả định cho chủ hệ thống |
| INFO-43 | `prisma/schema.prisma:225`, `:285`, `:309` | Lý do mở lại kỳ và lý do hủy xác nhận chỉ giữ lần gần nhất; không ghi vào nhật ký (đúng 18.3.8, 18.13). Lần trước đó mất khi có lần sau. | Chấp nhận, hoặc đợt sau giữ lịch sử |
| INFO-44 | `src/services/dong-ho-service.ts` | Ngày giả lập trôi theo giờ thật: máy chủ chạy qua nửa đêm thì sang 16/07/2027; khởi động lại thì về ngày đã đặt. Hướng dẫn thử chưa nói điều này (chỉ dặn dừng lại nếu dải ghi ngày khác). | `ops-docs`: thêm một câu "đóng rồi mở lại `chay.bat`" |
| INFO-45 | `src/core/canh-bao.ts:41` | W1 khi mức giữa bằng 0: mọi số từ ngưỡng tối thiểu trở lên đều bị báo. Đúng công thức; chỉ là cảnh báo. | Không cần sửa |
| INFO-46 | `src/core/bao-cao.ts:110`, `:295` | Số báo cáo có từ 7 chữ số liền ở đầu bị coi là không có phần số; câu báo là "Số báo cáo phải ghi đủ ký hiệu ...", hơi lệch ý. | `core-lead`: tùy chọn |
| INFO-47 | `src/core/bao-cao.ts:174`, `:264` | Lý do "chưa có số liệu" chỉ gồm khoảng trắng: phép kiểm thuần ở trình duyệt coi là có lý do cho tới khi lưu nháp (máy chủ cắt khoảng trắng và báo đúng sau khi lưu). | `core-lead`: tùy chọn |
| INFO-48 | `app/lib/api-client.ts:216` | `taiTepLen` nay nhận thêm header do nơi gọi truyền. Có hai nơi gọi; chỉ một nơi (tệp báo cáo) truyền header thêm, là `X-Phien-Ban`; có test tĩnh ghim danh sách nơi gọi. | Giữ test |
| INFO-49 | `src/services/ky-service.ts:27`, `src/services/bao-cao-service.ts:419` | Nhật ký về kỳ ghi "Quý I/2027", nhật ký về báo cáo ghi "quý I/2027". | Thẩm mỹ |
| INFO-50 | `src/services/du-lieu-mau-service.ts:222` | Tuyến công khai `GET /api/he-thong/trang-thai` có tác dụng phụ là đồng bộ lại đồng hồ theo cờ dữ liệu mẫu. Không nhận dữ liệu vào từ người gọi, không đổi được ngày. | Không cần sửa |
| INFO-51 | `src/services/so-lieu-nen-service.ts` | Kỳ số liệu nền đã khóa trả mã `INVALID_STATE` chứ không phải mã riêng của kỳ; câu báo vẫn rõ. | Không cần sửa |
| INFO-52 | `src/services/bao-cao-service.ts:232` | Đơn vị lỡ một quý đã khóa thì không gửi được quý sau cho tới khi Quản trị mở lại kỳ. Theo thiết kế; hướng dẫn thử Bài 5 đã giải thích. | Báo chủ hệ thống biết |
| INFO-53 | `.env.example:70` | Một dòng chú thích của `THU_MUC_TEP` trông như câu báo lỗi dán nguyên. | `backend`: gọn lại |
| INFO-54 | `nap-du-lieu-mau.bat` | `findstr /b /c:"NGAY_GIA_LAP="` phân biệt chữ hoa, không nhận dòng thụt đầu dòng hay dòng đầu tệp có BOM; khi đó tệp lệnh thêm một dòng thứ hai (dòng sau cùng có hiệu lực, vẫn đúng ngày). `echo.` có thể chậm nếu thư mục có tệp tên `echo`. | Chấp nhận |

## Đ3.5 Ba ghi chú cũ: INFO-29, INFO-36, INFO-37

| Mã | Nội dung cũ | Trạng thái | Bằng chứng |
|---|---|---|---|
| INFO-29 | Lý do hủy xác nhận không được lưu | **Đóng** | `tests/dot3-tham-dinh.test.ts`, nhóm "Lý do hủy xác nhận được lưu và trả về cho đơn vị, người của Ban": đúng cho việc có thời hạn, số liệu nền, báo cáo quý; xác nhận lại vẫn giữ; lần hủy sau thay lần trước; không có trong nhật ký. Trên bản dựng thật: Phòng 2 và đơn vị đều thấy dòng lý do. (Hướng dẫn thử đợt 2 dòng 111 chưa sửa theo: D5-05.) |
| INFO-36 | Lệnh phụ gặp tệp CSDL chưa có thì tự tạo tệp rỗng | **Đóng** | `tests/dot3-lenh.test.ts`: `dat-lai-quan-tri` và `du-lieu-mau` in đúng một câu "Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi chạy lại.", mã thoát 1, không tạo tệp, không tạo thư mục. Trên bản dựng thật: máy chủ in "Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại.", mã thoát 1, thư mục dữ liệu không có gì mới. |
| INFO-37 | Cấu hình `.env` sai thì in vết lỗi của Node | **Đóng** | `tests/dot3-lenh.test.ts`: máy chủ và ba lệnh in dòng "Cấu hình môi trường không hợp lệ:" và đúng một dòng cho biến sai, mã thoát 1, không có vết lỗi; chín trường hợp biến, giá trị sai không bao giờ được in lại (kể cả `DATABASE_URL` giống bí mật). Trên bản dựng thật: `NGAY_GIA_LAP` viết kiểu ngày/tháng/năm thì in "NGAY_GIA_LAP: phải là ngày có thật dạng yyyy-mm-dd", mã thoát 1. |

## Đ3.6 Rà mã theo 18.8, 17.7 và OWASP

| Điểm | Nội dung kiểm | Kết quả | Test |
|---|---|---|---|
| 18.8.1 | Đơn vị A với báo cáo quý, ô số, kết quả việc, tệp báo cáo, bản nháp `bao-cao:<kyId>` của đơn vị B | Đạt. Phạm vi lấy từ phiên đăng nhập, không lấy từ tham số; mã kỳ lạ hoặc kỳ chưa mở trả 404 | `dot3-pham-vi`, `dot3-tep`, `dot2-pham-vi` |
| 18.8.2 | Máy chủ tự kiểm lại tám điều chặn lúc gửi; lưu nháp không đổi trạng thái; zod strict, không gán thừa trường | Đạt. Gửi thẳng API với dữ liệu sai bị 409 kèm danh sách lỗi; trường lạ bị 400 | `dot3-pham-vi`, `dot3-kiem-tra` |
| 18.8.3 | W1 và C7 không lộ số, tên của đơn vị khác | Câu báo: đạt. Kênh phụ: D5-03 | `dot3-kiem-tra` |
| 18.8.4 | Chuyển trạng thái; kỳ chưa mở, đã khóa không nhận lệnh ghi; khóa lạc quan; hai lệnh cùng lúc; chuỗi số tồn | Đạt. Ba lệnh thẩm định cùng lúc trên bản dựng thật: 200, 409, 409 | `dot3-ky`, `dot3-tham-dinh` |
| 18.8.5 | Ma trận quyền trên 19 tuyến mới cho bốn quyền và người chưa đăng nhập; CSRF; buộc đổi mật khẩu tạm | Đạt. Bảng tuyến của test bằng đúng danh sách tuyến máy chủ đăng ký (70 tuyến). Quản trị không đọc được số liệu, báo cáo, tệp; Lãnh đạo chỉ xem; Thẩm định không sửa được số | `phan-quyen`, `phien-csrf` |
| 18.8.6 | Ngày giả lập | Đạt. Không có tuyến hay trang nào đặt được; không có dữ liệu mẫu thì không có hiệu lực; phiên đăng nhập, tạm khóa, hạn mật khẩu tạm theo giờ thật | `dot3-dong-ho`, `khoa-dang-nhap`, `phien-csrf` |
| 18.8.7 | Công thức và kiểm tra | Đạt (mục Đ3.7) | `dot3-cong-thuc`, `dot3-kiem-tra` |
| 18.8.8 | Nhật ký: đủ chín hành động mới, không có chữ người dùng viết, không có giá trị số liệu, không sửa xóa được | Đạt. CSDL chặn cả lệnh SQL thô | `dot3-nhat-ky`, `nhat-ky` |
| 18.8.9 | Tệp báo cáo: chỉ PDF, tối đa 20 MB, kiểm nội dung, thay thì xóa tệp cũ, đã gửi thì không xóa được, tải dở, hạn mức | Đạt, trừ câu báo ở D5-02 | `dot3-tep`, `dot2-tep`, `tep-doc-hai*` |
| 17.7 | Các điểm của đợt 2 trên mã đã đổi (tải tệp về theo quyền, bản nháp theo người, giới hạn thân 100 KB, riêng lưu báo cáo 500 KB) | Đạt. 413 đo thật: thân 600 KB bị từ chối với "Nội dung gửi lên quá lớn (tối đa 500 KB)." | `dot3-pham-vi`, `dot2-*` |
| OWASP A03 | SQL và XSS | Đạt. Không có `queryRawUnsafe`, `executeRawUnsafe`; bảy chỗ `$queryRaw`, `$executeRaw` đều là câu cố định không ghép dữ liệu người dùng (PRAGMA, bảng migration). Không có `dangerouslySetInnerHTML`, `innerHTML`, `eval`. CSP `default-src 'self'`, `script-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'` trên bản dựng thật; không có vi phạm CSP trong suốt các lượt bấm | `quet-tinh`, `header`, `du-lieu-vao` |
| OWASP A02, A05, A07 | Bí mật, cấu hình, xác thực | Đạt. Không khóa API, không mật khẩu trong kho; bảng mới không chứa bí mật; tuyến công khai chỉ trả hai trường `coDuLieuMau`, `ngayGiaLap`; 429 đo thật ở đúng ngưỡng, `Retry-After: 900` | `bi-mat`, `quet-tinh`, `khoa-dang-nhap` |
| OWASP A06 | Gói phụ thuộc | Đạt. `package.json`, `package-lock.json` không đổi so với đợt 2; `npm audit` 0 lỗ hổng | (lệnh) |
| OWASP A10 và kết nối ra ngoài | Đạt. Mã không gọi địa chỉ ngoài; trong mọi lượt bấm trình duyệt không có yêu cầu nào đi ra ngoài máy | `quet-tinh` |

## Đ3.7 Test tự động

- **Số test:** cuối đợt 2: 33 tệp, 1.454 test, đạt hết. Khi bắt đầu kiểm đợt 3 (mã đợt 3, test cũ): 9 tệp hỏng, 35 test hỏng, 1.419 đạt. **Hiện tại: 45 tệp, 1.749 test, 1.745 đạt, 4 hỏng có chủ đích.** Thêm 295 test, trong đó 164 ở 12 tệp mới `tests/dot3-*.test.ts`.
- **35 test hỏng lúc đầu:** người kiểm rà từng cái. 34 cái hỏng vì hợp đồng đổi có chủ đích theo mục 18 (thêm bảng, thêm tuyến, thêm hành động nhật ký, thêm tệp mẫu, đổi số đếm dữ liệu mẫu, đổi câu báo của INFO-36); đã cập nhật số và danh sách sau khi tự đếm lại, không nới điều kiện nào. 1 cái là phát hiện thật (D5-01), giữ đỏ.
- **Tệp test cũ đã sửa:** `tests/setup/moi-truong.ts` (xóa trắng `NGAY_GIA_LAP` để test không phụ thuộc máy), `tests/helpers/bang-endpoint.ts` (thêm 19 tuyến), `phan-quyen`, `phien-csrf`, `bi-mat`, `dot2-khoi-dong`, `lenh-may-chu`, `dot2-viec`, `du-lieu-mau`, `dot2-du-lieu-mau`, `quet-tinh`, `nhat-ky`, `dot2-so-ngay` (câu `CAU_SO_DEM_SAI` của ô đếm, thêm test "câu của ô đếm không chứa ví dụ có phần lẻ").

| Tệp mới | Số test | Nội dung |
|---|---|---|
| `dot3-cong-thuc.test.ts` | 13 | Sáu số tự tính của mục 5.3: mẫu số 0 ("Không phát sinh"), ô trống, quý I lấy số liệu nền, số tồn chuyển quý, làm tròn và cách hiển thị tỷ lệ |
| `dot3-kiem-tra.test.ts` | 35 | C1 đến C8 (mỗi điều có ca đạt và ca chặn, ở hàm thuần và qua API); C7 trùng số báo cáo, trùng tệp trong một đơn vị; W1 đến W4 ở đúng ngưỡng và sát ngưỡng, ngưỡng đọc từ cấu hình; W1 không chứa số của đơn vị khác |
| `dot3-ky.test.ts` | 25 | Tạo kỳ, sửa hạn (hạn phải sau ngày cuối kỳ), ba bước chuyển trạng thái không có đường tắt, mở lại bắt buộc lý do, kỳ chưa mở coi như không có, kỳ đã khóa từ chối mọi lệnh ghi, hai lệnh mở cùng lúc |
| `dot3-tham-dinh.test.ts` | 14 | Xác nhận, trả lại, hủy xác nhận; khóa lạc quan và hai lệnh cùng lúc; chuỗi số tồn; quy tắc hai người cho đơn vị của Ban; hàng chờ; INFO-29 |
| `dot3-pham-vi.test.ts` | 13 | 18.8 điểm 1, 2, 3; giới hạn thân 500 KB và 100 KB |
| `dot3-tep.test.ts` | 14 (1 đỏ) | Gắn, thay, xóa tệp báo cáo; chỉ PDF, 20 MB; `X-Phien-Ban`; hạn mức 507 (D5-02); tải dở qua socket thô |
| `dot3-nhat-ky.test.ts` | 9 | Chín hành động mới, mỗi lần đúng một dòng; không chép chữ người dùng, không số liệu; không sửa xóa được |
| `dot3-dong-ho.test.ts` | 11 | Đồng hồ giả lập: chỉ có hiệu lực khi có dữ liệu mẫu; xóa dữ liệu mẫu thì về ngày thật ngay; không đặt biến thì theo ngày thật |
| `dot3-lenh.test.ts` | 7 | INFO-36, INFO-37 bằng tiến trình con thật; không lệnh nào ghi vào thư mục dữ liệu của kho |
| `dot3-du-lieu-mau.test.ts` | 12 | Nạp đủ bảy tệp mẫu (23 đơn vị, 25 tài khoản, 56 việc, 11 số liệu nền, 17 báo cáo quý); nhắc đặt ngày khi máy chưa đặt; nạp lại không tạo trùng; xóa thì kỳ về "chưa mở" |
| `dot3-bat.test.ts` | 7 | `nap-du-lieu-mau.bat`: chỉ ASCII, CRLF, mọi `goto` có nhãn, hỏi "C" trước khi ghi `.env`, chỉ thêm đúng một dòng ngày, không sửa dòng khác (mô phỏng trên 11 nội dung `.env` có sẵn) |
| `dot3-tai-lieu.test.ts` | 4 (2 đỏ) | Câu không dấu mà tài liệu trích phải có nguyên văn trong tệp `.bat`; số tài khoản thử; liên kết giữa các tài liệu (D5-06) |

- **Bốn test đỏ giữ lại:** `quet-tinh` (D5-01), `dot3-tep` (D5-02), hai test của `dot3-tai-lieu` (D5-06 dòng 4 và 5). Cả bốn hỏng vì lỗi của dữ liệu mẫu, mã hoặc tài liệu, không phải vì test sai; người kiểm không sửa cho qua.
- `npm test` chạy được từ đầu trên máy sạch, không dùng tệp thật của Ban, không dùng `nq04/du-lieu`, không để lại tệp trong kho (có test ghim).
- Sau khi ghi xong báo cáo này, người kiểm chạy lại ba tệp quét kho và tài liệu (`quet-tinh`, `bi-mat`, `dot3-tai-lieu`): 58 test, 55 đạt, 3 đỏ đúng là ba test đã nêu; `AUDIT.md` không bị test nào báo. Không tệp mã, tệp test hay tài liệu nào đổi sau lượt chạy trọn cuối cùng.

## Đ3.8 Chạy thử trên bản dựng thật

Bản dựng từ đúng cây mã đang kiểm (đã so từng tệp với cây làm việc sau khi đóng băng: không khác), chạy ở cổng 3110, `DATABASE_URL` và `THU_MUC_TEP` đều ở thư mục tạm, `NGAY_GIA_LAP=2027-07-15`, trình duyệt Chrome không giao diện qua Playwright.

| Việc thử (kể cả các việc Leader chưa thử) | Kết quả |
|---|---|
| Cài mới và nạp dữ liệu mẫu | Đạt. "Đã nạp biểu số liệu quý: 20 chỉ tiêu, 4 kỳ quý, 6 ngưỡng cảnh báo."; "Đã tạo 23 đơn vị mẫu, 25 tài khoản mẫu."; "Đã nạp 56 việc mẫu, 11 số liệu nền mẫu."; "Đã nạp 17 báo cáo quý mẫu."; 8 tài khoản có mật khẩu tạm |
| W3 (việc khai hoàn thành nhưng thiếu minh chứng) | Đạt: "Còn 1 việc khai hoàn thành nhưng thiếu minh chứng: UBND-04."; hộp hỏi ghi "Báo cáo có 1 cảnh báo, vẫn gửi được."; gửi được |
| Quý IV với việc mỗi năm | Đạt: mở quý IV thì việc mỗi năm (UBND-10) chỉ hiện ở quý IV, không hiện ở quý I đến III |
| 413 | Đạt: thân 600 KB bị 413 `PAYLOAD_TOO_LARGE`; thân 300 KB có trường lạ bị 400 |
| 429 | Đạt: tới đúng ngưỡng thì `RATE_LIMITED` "Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.", `Retry-After: 900` |
| 507 | Máy từ chối đúng, tệp cũ còn nguyên; câu báo chưa đúng 18.15 điểm 11 (D5-02) |
| Hai, ba lệnh cùng lúc | Đạt: ba lệnh thẩm định đồng thời cho 200, 409, 409; trạng thái cuối khớp lệnh thắng; một dòng nhật ký |
| Tự đăng xuất khi đang nhập báo cáo | Đạt (đo với cấu hình hết phiên 1 phút): sau 65 giây về trang đăng nhập, câu báo có thêm "Nội dung đang nhập dở đã được lưu nháp."; đăng nhập lại có lời mời "Đã khôi phục nội dung nhập dở, tự lưu lúc ..."; bỏ bản nháp được |
| Đơn vị chưa có quý I | Đạt: số đầu quý ghi "Chưa tính được" kèm lý do |
| Chữ trên trang | Không trang nào của Đơn vị, Phòng 2, Lãnh đạo có chữ "đợt" hay bảng xếp hạng; dải "Số liệu minh họa. Ngày giả lập: 15/07/2027." có trên mọi trang |
| Lỗi trong trình duyệt | Không có lỗi trang, không có vi phạm CSP, không có yêu cầu ra ngoài máy trong mọi lượt bấm; lỗi console chỉ là các mã 401, 404, 409 có chủ đích của bài thử |
| Trình duyệt khác | Chưa kiểm (mục Đ3.12) |

## Đ3.9 Đường nâng cấp từ đợt 2 lên đợt 3 (CSDL có dữ liệu)

Người kiểm dựng bản đợt 2 từ bản đã ghi vào kho, cài đặt, nạp dữ liệu mẫu đợt 2, nhập thêm 2 đơn vị không phải mẫu từ tệp Excel tự tạo và cho các đơn vị này có dữ liệu (việc, một tệp PDF, số liệu nền đã xác nhận, 76 dòng nhật ký). Sau đó:

| Bước | Kết quả đo |
|---|---|
| Mở máy chủ đợt 3 trước khi chạy cài đặt | Từ chối: "Cơ sở dữ liệu chưa được cập nhật cho bản mới. ...", mã thoát 1 |
| Chạy cài đặt của đợt 3 | "Đã nạp biểu số liệu quý: 20 chỉ tiêu, 4 kỳ quý, 6 ngưỡng cảnh báo."; "Tài khoản quantri đã có. Không thay đổi gì."; kỳ số liệu nền giữ trạng thái đang mở; bốn kỳ quý ở "chưa mở"; mọi dữ liệu cũ còn nguyên |
| Xóa dữ liệu mẫu đợt 2 qua trang Quản trị | "Đã xóa 23 đơn vị mẫu và 25 tài khoản mẫu."; dải số liệu minh họa mất; dữ liệu của 2 đơn vị không phải mẫu và nhật ký còn nguyên |
| Nạp dữ liệu mẫu khi có đơn vị không phải mẫu | Từ chối đúng: "Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử." (D5-06 dòng 3) |
| Nạp với `--van-nap` khi **chưa** xóa dữ liệu mẫu đợt 2 | Dừng, hoàn tác toàn bộ, không để lại gì (INFO-40) |
| Nạp lại sau khi đã xóa | Đạt: 23 đơn vị, 25 tài khoản, 56 việc, 11 số liệu nền, 17 báo cáo quý, 8 tài khoản; chạy lần nữa: "Đã tạo 0 đơn vị mẫu, 0 tài khoản mẫu. Đã có sẵn: 25." |
| Bảng kiểm ở Bước 6 của hướng dẫn cập nhật | Khớp cho cả ba tài khoản |
| Đơn vị không phải mẫu sau nâng cấp | Còn đủ việc, số liệu nền, tệp cũ (tải về được); số đầu quý I/2027 lấy đúng từ số liệu nền đã xác nhận |
| Xóa dữ liệu mẫu lần nữa | Các kỳ do lệnh nạp mở trở về "chưa mở" |
| Chạy **bản đợt 2** trên CSDL đã lên đợt 3 | Máy chủ, lệnh cài đặt, lệnh nạp dữ liệu mẫu đều từ chối: "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. ...", mã thoát 1 (trái với câu ở dòng 70 của hướng dẫn cập nhật: D5-06 dòng 1) |

Nâng cấp từ CSDL đợt 1 thẳng lên đợt 3: có test tự động (`dot2-khoi-dong`: đủ ba migration, 5 kỳ, 20 chỉ tiêu, 6 ngưỡng); chưa thử trên bản dựng thật ở đợt này.

## Đ3.10 Đi lại hướng dẫn

| Tài liệu | Cách kiểm | Kết quả |
|---|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-3.md` | Bấm thật Phần A và 14 bài, theo đúng thứ tự (trừ chỗ thứ tự của hướng dẫn không làm được, xem D5-04 dòng 5 và 7) | Các câu "sẽ thấy" khớp từng chữ, trừ 12 chỗ ở D5-04 và số điện thoại ở D5-01. Bài 14: Lãnh đạo không có nút thẩm định và không có ô nhập; Quản trị mở hồ sơ đơn vị chỉ thấy "Thông tin đơn vị"; đơn vị mở địa chỉ của đơn vị khác thấy "Không tìm thấy trang"; tải tệp của đơn vị khác: "Không tìm thấy tệp."; chưa đăng nhập thì về trang đăng nhập |
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | Bấm thật 13 bài, bảng tình trạng ban đầu (16 việc: 9, 1, 6) và Phần C trên bộ dữ liệu mẫu mới nạp | Khớp, trừ 5 chỗ ở D5-05. Bài 6: hướng dẫn dẫn người thử đi tiếp hợp lý (lời dẫn cuối bài chỉ sang `xa_mau05` đang "Đã gửi" và `xa_mau01` "Đã xác nhận", cả hai đúng). Bài 10 bước 5: đúng. Bài 12 bước 3: đo với cấu hình 1 phút |
| `docs/HUONG-DAN-CAP-NHAT.md` | Làm thật Phần 2 trên CSDL đợt 2 có dữ liệu (mục Đ3.9); so từng câu trích với máy | D5-06 dòng 1, 2, 3 |
| `docs/HUONG-DAN-CAI-DAT.md` | So từng câu trích với bốn tệp `.bat` và với câu máy in khi cài, khi nạp; làm thật bước nạp trên Linux bằng lệnh `npm` tương ứng | D5-06 dòng 4 đến 7 |
| `README.md`, `mocks/README.md` | Đọc, kiểm liên kết, đối chiếu mô tả đợt hiện tại | D5-06 dòng 8, 9; D5-01 |

## Đ3.11 Tệp `.bat`

`nap-du-lieu-mau.bat` (103 dòng) được rà tĩnh sau cùng, sau lần sửa của `backend`: chỉ ASCII, xuống dòng CRLF, không BOM; mọi `goto` có nhãn, không nhãn thừa; hỏi "C" trước mọi lệnh ghi `.env`; nhánh tạo mới ghi `PORT=3005` và `NGAY_GIA_LAP=2027-07-15`, và chỉ xóa `.env` do chính nó vừa tạo khi lệnh nạp hỏng; nhánh đã có `.env` chỉ thêm một dòng trống và một dòng ngày khi chưa có dòng bắt đầu bằng `NGAY_GIA_LAP=`, không sửa dòng nào khác; ghi `.env` không được thì báo "Chua nap du lieu." và thoát mã 1; ngày trong tệp lệnh bằng ngày trong `mocks/bao-cao-mau.json` và ví dụ trong `.env.example`. Mô phỏng việc thêm dòng trên 11 nội dung `.env` khác nhau bằng chính bộ đọc `.env` của máy chủ: giá trị cũ giữ nguyên, ngày có hiệu lực, chạy lại không thêm lần hai. Các điểm nhỏ ở INFO-54. Ba tệp `.bat` còn lại không đổi so với đợt 2. **Chưa chạy trên Windows thật.**

## Đ3.12 Những gì chưa kiểm được

1. Bốn tệp `.bat` trên máy Windows thật (chỉ rà tĩnh và mô phỏng).
2. Trình duyệt khác Chrome; màn hình cảm ứng thật.
3. Chờ đủ 30 phút hết phiên ở đợt 3: chỉ đo với cấu hình 1 phút (đợt 2 đã đo đủ 30 phút, xem BS.11 bên dưới; mã phần này không đổi).
4. Nâng cấp thẳng từ đợt 1 lên đợt 3 trên bản dựng thật (có test tự động).
5. Khối lượng thật: 192 đơn vị nhân bốn quý, kho tệp tới hạn mức 40 GB; nhiều người dùng đồng thời hơn ba lệnh.
6. Tệp Excel thật của Ban: không chạy lại ở đợt 3 (phần nhập danh sách không thuộc phạm vi đợt này; test `nghiem-thu-192` với dữ liệu tự sinh vẫn đạt).
7. Cách xử lý D5-03: chưa có quyết định nên chưa có gì để kiểm.
8. Trang cấu hình ngưỡng cảnh báo: chưa có ở đợt này (ngưỡng chỉ đổi được trong CSDL); test đã kiểm việc máy chủ đọc ngưỡng từ bảng cấu hình.

## Đ3.13 Phạm vi ghi, vệ sinh, mã băm

- Người kiểm chỉ ghi vào `nq04/tests/` và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh. Không cài thêm gói.
- Cổng 3104 (máy chủ thử của Leader): không đụng. Mọi máy chủ người kiểm bật ở cổng 3110 đã được tắt đúng tiến trình; cổng 3110 đang trống.
- `nq04/du-lieu`: 0 tệp trong suốt lượt kiểm; không có tệp `.env` trong kho.
- Ra ngoài mạng: chỉ `npm audit`.
- Mật khẩu tạm của bản thử chỉ nằm trong thư mục tạm của người kiểm, không in ra màn hình, không ghi vào báo cáo hay tệp test. Báo cáo này không có tên đơn vị thật, tên đăng nhập thật; ví dụ chỉ dùng đơn vị mẫu.
- Mã băm (SHA-256, 16 ký tự đầu) của các tài liệu đã đi lại, ở trạng thái đóng băng:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-3.md` | 451 | `6c902ef37f6e4295` |
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | 276 | `25708ebb90603015` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 215 | `5c43a93aacff60d6` |
| `docs/HUONG-DAN-CAI-DAT.md` | 418 | `8efb87e607877212` |
| `README.md` | 62 | `b1f49fbba0c37f10` |
| `mocks/README.md` | 149 | `4595e2d0f125f8dc` |
| `nap-du-lieu-mau.bat` | 103 | `be5851dc74153a76` |

- Mã tính năng đã kiểm: 237 tệp trong `src`, `app`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks` (không kể thư mục sinh tự động). Băm SHA-256 của danh sách `sha256sum` các tệp này xếp theo tên, 12 ký tự đầu: `434e4978f4bb`. Bản dựng dùng để chạy thử được so từng tệp với cây này: không khác.

## Đ3.14 Lượt 2: kiểm lại sau khi sửa

Lượt 2 làm ngày 29/12/2026, sau khi Leader chốt cách xử lý từng phát hiện ở `ARCHITECTURE.md` mục 18.15 điểm 14 và các agent sửa theo. Người kiểm không dùng lời khai của agent nào: mỗi điểm sửa được đọc lại trong mã, đo lại trên bản dựng thật (cổng 3110, thư mục tạm, `NGAY_GIA_LAP=2027-07-15`, dữ liệu mẫu mới nạp) và ghim bằng test đỏ nếu lùi. Các mục Đ3.1 đến Đ3.13 ở trên là của lượt 1, giữ nguyên văn; trạng thái và các số trong đó là của thời điểm đó.

### L2.1 Kết luận lượt 2

1. **Trạng thái: `PASSED`.** Sáu phát hiện của lượt 1 (D5-01 đến D5-06) đã đóng. Hai phát hiện mới ở tài liệu (D5-07 và D5-08, mức Thấp) do người kiểm tìm ra trong chính lượt 2, đã được `ops-docs` sửa và người kiểm đo lại, đóng trong lượt. Không còn phát hiện mở. Không còn test đỏ giữ có chủ đích.
2. **`npm test`:** 46 tệp, **1.768 test, 1.768 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0 (410 giây), chạy trên cây đã đóng băng lần cuối. `npm run typecheck` đạt (mã thoát 0), chạy lại sau lần sửa tài liệu cuối và sau test cuối. `npm run build` đạt (mã thoát 0), chạy trên một bản sao của cây mã đóng băng trong thư mục tạm, không ghi gì vào kho; từ lần dựng đó tới khi ghi báo cáo này mã băm của cây mã không đổi (L2.9). `npm audit` chạy lại (cả bản chạy và bản phát triển, 481 gói): 0 lỗ hổng đã biết; `package.json` và `package-lock.json` không đổi từ lượt 1.
3. **D5-03:** kênh dò đã đóng. Tài khoản đơn vị không còn nhận cảnh báo `W1` ở bất kỳ phản hồi nào; lặp lại đúng phép dò chia đôi của lượt 1 thì đơn vị không thu được gì. Phòng 2 và Lãnh đạo vẫn thấy `W1` như đặc tả mục 9 yêu cầu. Chi tiết ở L2.3.
4. **Tài liệu:** hướng dẫn thử đợt 3 được đi lại trên trình duyệt, trên bản dựng cuối, dữ liệu mẫu mới nạp: Bài 1, 2a đến 2e, 3 (đủ 15 bước), 4, 5, 6 (6.0, 6a đến 6e), 7, 8, 9, 10, 11, 12a đến 12f, 13, 14. Từng dòng của ba bảng D5-04, D5-05, D5-06 được đối chiếu lại với bản tài liệu đóng băng (mã băm ở L2.9). Trình tự xóa và nạp lại dữ liệu mẫu ở đầu hai bản hướng dẫn được làm thật đúng thứ tự ghi; chính việc làm thật trình tự này làm lộ ra D5-08.
5. Có sáu ghi chú mới (INFO-55 đến INFO-60), không tính vào trạng thái.

### L2.2 Trạng thái từng phát hiện

| Mã | Trạng thái | Đã sửa ở | Người kiểm tự đo |
|---|---|---|---|
| D5-01 | Đã đóng | `mocks/bao-cao-mau.json`, `mocks/README.md:47`, `docs/HUONG-DAN-DUNG-THU-DOT-3.md:121` | 16 dòng `"sdt"` (8 số khác nhau) nay đều là mười chữ số bắt đầu bằng ba số 0, đúng dạng mục 18.10; số ở Bài 2e bước 7 cùng dạng và máy nhận (đã gõ thật). `tests/quet-tinh.test.ts` xanh. |
| D5-02 | Đã đóng | `src/services/bao-cao-service.ts` (câu riêng khi báo cáo đang có tệp), `src/services/tep-service.ts` | Đặt hạn mức 1 MB: gắn tệp 600 KB được; thay bằng tệp 600 KB khác thì 507 `STORAGE_FULL` với câu "Dung lượng tệp của đơn vị không đủ để thay tệp. Bấm Xóa tệp để xóa tệp cũ trước rồi tải tệp mới lên."; tệp cũ còn nguyên; làm theo câu báo (bấm **Xóa tệp**, tải lại) thì được. Báo cáo chưa có tệp mà kho đầy thì vẫn là câu chung. Trên trình duyệt câu báo hiện trong khối tệp, cạnh các nút **Tải tệp về**, **Thay tệp**, **Xóa tệp**. Hai test ở `tests/dot3-tep.test.ts`, hai test ở `tests/dot3-giao-dien.test.ts`. |
| D5-03 | Đã đóng (phương án b, mở rộng cho mọi ô) | `src/services/bao-cao-service.ts`: `sangBaoCao(kho, nc, choBan)` chỉ tính `W1` khi `choBan` là đúng; mọi đường của đơn vị truyền sai | Xem L2.3. |
| D5-04 | Đã đóng | `docs/HUONG-DAN-DUNG-THU-DOT-3.md` | Cả 12 dòng của bảng lượt 1 và 5 chỗ phát sinh trong lượt 2 đã sửa; đi lại trên trình duyệt. Xem L2.5. |
| D5-05 | Đã đóng | `docs/HUONG-DAN-DUNG-THU-DOT-2.md` dòng 5, 7, 113, 117, 248; `docs/HUONG-DAN-DUNG-THU-DOT-3.md` dòng 7 | Bốn câu cũ đã sửa đúng với điều đo ở lượt 1; cả hai bản mở đầu bằng lời dặn xóa và nạp lại dữ liệu mẫu, đã làm thật (L2.5). |
| D5-06 | Đã đóng | `docs/HUONG-DAN-CAP-NHAT.md`, `docs/HUONG-DAN-CAI-DAT.md`, `README.md`, `mocks/README.md` | Cả 9 dòng của bảng lượt 1 đã sửa (L2.5). Các test tài liệu của lượt 1 xanh; thêm 6 test tài liệu mới. |
| D5-07 (mới ở lượt 2, Thấp) | Đã đóng | `docs/HUONG-DAN-DUNG-THU-DOT-3.md`, Phần E, dòng 441 đến 454 | Phiếu kết quả của người thử bị điền sẵn; đã trả về trống. Xem L2.5. |
| D5-08 (mới ở lượt 2, Thấp) | Đã đóng | `docs/HUONG-DAN-DUNG-THU-DOT-3.md:393` (Bài 14 bước 4) | Bước dùng một mã tệp cứng, sai sau khi xóa và nạp lại dữ liệu mẫu; đã đổi tài khoản của bước, đo lại ở cả hai kịch bản. Xem L2.5. |

### L2.3 D5-03: đơn vị không còn nhận `W1`

- **Quyết định (18.15 điểm 14; giả định 11 ở 18.7):** `W1` không được tính và không được trả cho tài khoản đơn vị ở bất kỳ phản hồi nào. Phòng 2 và Lãnh đạo vẫn thấy ở hàng chờ, màn chi tiết và Hồ sơ đơn vị. `W2`, `W3`, `W4` chỉ dựa trên dữ liệu của chính đơn vị nên vẫn hiện cho đơn vị.
- **Đọc mã:** phép tính `W1` (hàm `canhBaoCao`, là nơi duy nhất đọc số của các đơn vị khác) chỉ được gọi khi `choBan` là đúng. Năm đường của đơn vị (đọc, lưu nháp, gắn tệp, xóa tệp, gửi, kể cả `details` của 422) đều truyền sai, nên không chạy truy vấn nào trên số của đơn vị khác. Vì không có phép tính phụ thuộc dữ liệu của đơn vị khác nên cũng không có chênh lệch thời gian để đo. Phía giao diện, màn của đơn vị chỉ tự tính `W4`; các tệp giao diện của biểu không tham chiếu tới phép tính `W1`.
- **Đo trên bản dựng cuối, dữ liệu mẫu mới nạp (lặp lại đúng phép dò của lượt 1):** đăng nhập Xã Mẫu 04, mở báo cáo quý II đang nháp, đổi ô S01 và lưu nháp 8 lần theo cách chia đôi khoảng 10 đến 200.

| Điều đo | Kết quả |
|---|---|
| Số lần đơn vị thấy `W1` trong 8 lần lưu | 0 |
| Cùng lúc đó Phòng 2 xem báo cáo nháp này | `W1` ở S01 bật từ 11, tắt ở 10. Đối chiếu trong CSDL: năm đơn vị cùng loại đã gửi hoặc đã xác nhận có S01 là 2, 2, 3, 1, 3, tổng 11. Tức quy tắc vẫn chạy đúng cho Ban, còn đơn vị không nhìn thấy điểm lật |
| Với S01 = 20: lưu nháp, đọc lại, gắn tệp, xóa tệp, gửi (422 `KIEM_TRA_KHONG_DAT`), danh sách kỳ | Không phản hồi nào của đơn vị có `W1` hay chữ "cao bất thường" |
| Cùng báo cáo đó, Phòng 2 và Lãnh đạo xem chi tiết | Cả hai thấy `W1` ở S01 |
| Đơn vị gọi thẳng ba đường của Ban (chi tiết theo đơn vị, hàng chờ, bộ đếm) | 403, 403, 403 |
| Thời gian lưu nháp, trung vị của 40 lần mỗi bên, xen kẽ: S01 = 10 (Ban không thấy `W1`) và S01 = 11 (Ban thấy `W1`) | 13,7 ms và 14,2 ms: không có tín hiệu |

- **Trên trình duyệt:** báo cáo quý II đã gửi của Xã Mẫu 07 hiện dấu **Số cao bất thường** cho Phòng 2 và Lãnh đạo (Hồ sơ đơn vị và hàng chờ); chính Xã Mẫu 07 mở danh sách kỳ và mở báo cáo thì không có dòng nào về cảnh báo này. Với báo cáo nháp của Xã Mẫu 04 có S01 = 20: màn của đơn vị ghi "15 lỗi · 0 cảnh báo", mục **Cảnh báo, vẫn gửi được (0)**; Phòng 2 mở chính báo cáo nháp đó từ Hồ sơ đơn vị thì thấy dấu **Số cao bất thường**.
- **Các kênh phụ khác đã xét:** `W2` (so với quý trước của chính đơn vị), `W3` (minh chứng của chính đơn vị), `W4` (ngày ký của chính đơn vị), điều chặn trùng số báo cáo và trùng tệp (chỉ dò trong các báo cáo của chính đơn vị), danh sách kỳ, kho bản nháp, số đếm trong hộp gửi: không điểm nào dùng dữ liệu của đơn vị khác. Có test riêng: đổi số của các đơn vị cùng loại giữa hai bộ (tổng 14 và tổng 140) thì toàn bộ phản hồi của đơn vị giống hệt nhau từng trường, trừ dấu thời gian và số phiên bản.
- **Còn lại, đã có từ các đợt trước, không liên quan `W1`:** mã định danh của bản ghi là số nguyên tăng dần, nên một đơn vị nhìn mã báo cáo của mình có thể ước lượng tổng số báo cáo đã tạo trong hệ thống. Chỉ là một số đếm, không lộ số liệu hay tên đơn vị; ghi ở INFO-60.
- **Test:** `tests/dot3-kiem-tra.test.ts` có 4 test cho hợp đồng mới (đo `W1` qua Phòng 2; đơn vị không nhận `W1` ở cả năm đường và danh sách kỳ, Phòng 2 và Lãnh đạo vẫn thấy; phép dò chia đôi không còn tác dụng; `W2`, `W3`, `W4` chỉ dựa trên dữ liệu của chính đơn vị). Một test ở `tests/dot3-giao-dien.test.ts` ghim phía giao diện. Hai test của lượt 1 ghim hợp đồng cũ ("đơn vị thấy `W1`") đã được viết lại theo quyết định mới. **Phép đột biến:** trên một bản sao của mã, lần lượt sửa một dòng để trả lại `W1` cho đơn vị ở từng đường (luôn tính như cũ; đọc; lưu nháp; gắn tệp; xóa tệp; `details` của 422; gửi thành công): cả 7 phép đều làm test đỏ.

### L2.4 Các ghi chú INFO của lượt 1

| Mã | Trạng thái | Người kiểm tự đo |
|---|---|---|
| INFO-39 | Đã sửa | Trình duyệt: Cơ quan Mẫu D bấm **Gửi số liệu nền**, hộp ghi "Sau khi gửi, không sửa được phần đã khai cho tới khi Phòng 2 trả lại."; đơn vị có nhập số (Phường Mẫu 01) vẫn ghi "hai số". Có test tĩnh. |
| INFO-40 | Đã sửa | Nạp bộ mẫu đợt 3 chồng lên bộ mẫu cũ: dừng, hoàn tác đủ, câu báo mở đầu bằng "Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa dữ liệu mẫu rồi nạp lại."; lần nạp đầu mà hỏng thì không có câu này; xóa dữ liệu mẫu rồi nạp lại thì được. Có test; phép đột biến (bỏ câu) bị bắt. Xem thêm INFO-55. |
| INFO-41 | Đã sửa | Cài mới, không có dữ liệu mẫu, đặt `NGAY_GIA_LAP`: ngoài dòng JSON của log, màn hình có một dòng chữ thường "NGAY_GIA_LAP không có hiệu lực vì hệ thống không có dữ liệu mẫu. Đang chạy theo ngày thật.", nằm giữa các dòng địa chỉ và dòng hướng dẫn tắt; đặt `LOG_LEVEL=silent` dòng chữ thường vẫn có. Có dữ liệu mẫu hoặc không đặt biến thì không in. Test bật máy chủ thật; phép đột biến (bỏ dòng in) bị bắt. |
| INFO-47 | Đã sửa | Lý do chỉ gồm khoảng trắng (dấu cách, tab, xuống dòng, dấu cách không ngắt) bị coi là chưa ghi lý do ngay ở phép kiểm thuần; trình duyệt báo tại ô và trong khung trước khi lưu, đúng câu máy chủ trả sau khi lưu. Có test; phép đột biến bị bắt. Hướng dẫn thử có thêm Bài 3 bước 15 cho trường hợp này (đã đi lại). |
| INFO-44 | Đã ghi vào tài liệu | `docs/HUONG-DAN-DUNG-THU-DOT-3.md:32` dặn đóng rồi mở lại `chay.bat` nếu máy chạy qua nửa đêm. |
| INFO-53 | Đã sửa | Chú thích của `THU_MUC_TEP` trong `.env.example` đã gọn, không còn giống câu báo lỗi. |
| INFO-42, INFO-52, INFO-43 | Đã ghi cho chủ hệ thống | Giả định 12, 13, 14 ở `ARCHITECTURE.md` 18.7 và điểm 12, 13, 14 ở Phần D của hướng dẫn thử đợt 3. |
| INFO-45, 46, 48, 49, 50, 51, 54 | Leader chấp nhận như đề nghị | `ARCHITECTURE.md` 18.15 điểm 14: "Các INFO còn lại: chấp nhận như kiểm toán đề nghị." |

Câu báo sai dạng ở ô đếm (18.15 điểm 13): đã đi lại trên trình duyệt, ô đếm báo "Số chưa đúng dạng. Ví dụ đúng: 1.234", ô tiền giữ "Ví dụ đúng: 1.234,5".

### L2.5 Tài liệu: đối chiếu từng dòng và đi lại

**Cách làm.** Tài liệu đổi bốn lần trong lượt 2 (ba lần sau cùng là để sửa các chỗ người kiểm vừa chỉ ra); lần nào người kiểm cũng so từng dòng khác biệt với bản đã kiểm trước đó, xác nhận không dòng nào khác đổi, rồi đo lại các dòng đổi. Lượt đi lại cuối cùng chạy trên bản dựng của cây đóng băng, dữ liệu mẫu mới nạp, ngày giả lập 15/07/2027, bằng trình duyệt Chrome điều khiển theo đúng thứ tự bài mới.

**Kết quả đi lại hướng dẫn thử đợt 3:** 246 câu "sẽ thấy" được so tự động với chữ trên màn hình, đều khớp, kể cả các câu mới của bản đóng băng: "Lỗi chặn gửi (17)", "(2)", "(1)", "(0)", "Đơn vị tính: Cuộc · Căn cứ: Ý 6, 7, 10", "Số (Cuộc)", "1 lỗi · 0 cảnh báo", câu của Bài 3 bước 15, câu hộp gửi số liệu nền ở Bài 13. Có 4 chỗ phép so báo lệch, đã xem từng chỗ: 2 chỗ do phép so của người kiểm chặt hơn câu của hướng dẫn, 2 chỗ là dấu chấm cuối câu ở Bài 6d (INFO-57). Bài 7: bốn thẻ có sẵn mang đúng bốn dấu hiệu. Bài 10: dòng CA1 ghi "(Vụ án) 2 (quý trước: 1)", dòng CA2 ghi "(Thông tin) 4". Bài 14: Lãnh đạo thấy phần **Báo cáo quý** và không có nút xác nhận, trả lại, hủy; Quản trị chỉ thấy **Thông tin đơn vị**, gọi thẳng đường báo cáo quý và số liệu nền của đơn vị thì 403; đơn vị gõ địa chỉ hồ sơ của đơn vị khác thì **Không tìm thấy trang**; chưa đăng nhập thì về trang **Đăng nhập** và nhận câu "Chưa đăng nhập hoặc phiên làm việc đã hết."; bước 4 xem D5-08 ngay dưới.

**Bảng D5-04 (12 dòng của lượt 1):**

| Số | Trạng thái ở bản đóng băng | Dòng hiện nay |
|---|---|---|
| 1 | Đã sửa: "bấm nút **Gửi số liệu nền** trong hộp" | 103, 376 |
| 2 | Đã sửa: "bấm **Gửi Phòng 2 xác nhận** trong hộp"; không còn chỗ nào ghi "bấm **Gửi** trong hộp" | 170, 241, 293, 380 |
| 3 | Đã sửa: "Đã đủ điều kiện gửi." | 102, 375 |
| 4 | Đã sửa: với số liệu nền chỉ ghi "Đã xác nhận" và "Xác nhận lúc hh:mm 15/07/2027." | 107 |
| 5 | Đã sửa: Bài 2e không gửi nữa; gửi ở Bài 4 bước 5, sau Bài 3 và Bài 4 bước 1, 2 | 125, 133, 170 |
| 6 | Đã sửa: Bài 4 bước 4 đọc cảnh báo ở báo cáo có sẵn của Sở Mẫu A | 169 |
| 7 | Đã sửa: thêm mục 6.0 (Phòng 2 xác nhận quý I của Phường Mẫu 01); Bài 5 và Bài 8 dẫn về mục này | 199, 218, 282 |
| 8 | Đã sửa: ô lý do "đã hiện sẵn trên trang" | 249 |
| 9 | Đã sửa: "Trang có năm thẻ"; bước 1 ghi quý I đang mở | 318, 322 |
| 10 | Đã sửa: bỏ dòng "Sửa hạn nộp của kỳ báo cáo" khỏi bước nhật ký | 331 |
| 11 | Đã sửa: Bài 12 viết lại thành 12a đến 12f, mỗi mục một trạng thái | 341 đến 365 |
| 12 | Đã sửa: 12e không còn lần bấm thừa; Bài 13 bước 7 (trước khi xác nhận) đứng trước bước 8 (xác nhận) | 361, 381, 382 |

**Năm chỗ phát sinh trong lượt 2** (người kiểm đo ra khi đi lại bản đã sắp lại thứ tự, báo Leader giữa chừng, `ops-docs` sửa, người kiểm đo lại):

| Chỗ | Trước khi sửa | Bản đóng băng (đã đo lại) |
|---|---|---|
| Bài 3 bước 8, dòng 144 | Còn ghi "Kèm cảnh báo số cao bất thường ở S11", trái với việc sửa D5-03 | "Khung kiểm tra ghi **1 lỗi · 0 cảnh báo**. Đơn vị không thấy cảnh báo số cao bất thường ở S11": khớp |
| Lời dặn đầu hai bản, dòng 7 | Dính liền vào câu trước; ghi tắt "bấm Xóa dữ liệu mẫu" | Tách dòng; ghi đủ: bấm **Xóa toàn bộ dữ liệu mẫu**, gõ cụm xác nhận, bấm **Xóa dữ liệu mẫu** trong hộp; rồi đóng `chay.bat`, chạy `nap-du-lieu-mau.bat`, mở lại `chay.bat`: khớp |
| `docs/HUONG-DAN-CAP-NHAT.md:49` | "phải đóng, nếu không lệnh nạp báo lỗi vì cơ sở dữ liệu đang được giữ" (đo trên Linux: nạp được cả khi máy chủ đang mở) | "nên đóng trước cho chắc" (INFO-59) |
| Bài 12d bước 2 (dòng 357); đường vào của Phòng 2 ở 6.0, 6d, Bài 9, 12d; dòng 318 | Thiếu lần bấm trong hộp **Xác nhận?**; ghi Phòng 2 "vào **Báo cáo quý**" (Phòng 2 không có mục này); "bốn thẻ kỳ" | Đã thêm lần bấm; "vào **Chờ xác nhận**, bấm thẻ **Báo cáo quý**"; "năm thẻ": khớp |
| Bài 5, cách thử 3, dòng 199 | "nút gửi của quý II mở được" ngay khi quý I vừa được xác nhận. Đo thật: mục **Chưa gửi được** không còn, nhưng nút vẫn mờ và ghi **Còn 17 lỗi phải sửa** vì báo cáo quý II chưa nhập | Sửa đúng theo điều đo. Người kiểm đã bỏ sót câu này ở lượt 1 |

**D5-07 (mới, mức Thấp, đã đóng).** Ở bản tài liệu mà Leader báo đóng băng lần đầu trong lượt 2, bảng "Kết quả thử" ở Phần E của hướng dẫn thử đợt 3 (bảng để người thử của Ban đánh dấu) bị điền sẵn: cả 14 bài đã tích ô **Đạt** và cột ghi chú chứa ghi chú nội bộ của người viết tài liệu. Người thử mở ra sẽ thấy một phiếu đã ghi "Đạt" trước khi họ thử. Bản đợt 1 và đợt 2 để trống. Người kiểm báo Leader; `ops-docs` trả 14 dòng về trống; người kiểm so lại: phần này giống hệt bản trống trước đó, không dòng nào khác đổi. Test mới "phiếu ghi kết quả của các bản hướng dẫn thử để trống cho người thử của Ban" ở `tests/dot3-tai-lieu.test.ts` đỏ nếu có ô tích sẵn hoặc cột ghi chú có chữ (đã thử trên bản bị điền sẵn: đỏ).

**D5-08 (mới, mức Thấp, đã đóng).** Bài 14 bước 4 ghi: đăng nhập `xa_mau01`, gõ địa chỉ `/api/tep/30` "(tệp báo cáo quý I của Phường Mẫu 01)", máy báo **Không tìm thấy tệp.** Mã tệp là số tăng dần, nên số 30 chỉ đúng khi dữ liệu mẫu được nạp lần đầu. Lời dặn mới ở đầu bản hướng dẫn lại bảo người thử xóa và nạp lại dữ liệu mẫu. Đo thật trên bản dựng cuối:

| Kịch bản | Tệp số 30 là | `xa_mau01` mở `/api/tep/30` | `coquan_maud` mở `/api/tep/30` |
|---|---|---|---|
| Nạp lần đầu, làm Bài 1 đến 4 theo thứ tự | Tệp báo cáo quý I của Phường Mẫu 01 | 404 "Không tìm thấy tệp." | 404 "Không tìm thấy tệp." |
| Nạp, chưa tải tệp nào, xóa rồi nạp lại theo lời dặn (tệp mẫu mang mã 29 đến 56) | Tệp minh chứng của chính Xã Mẫu 01 | **200, nhận tệp PDF** (đúng quyền, vì là tệp của mình) | 404 "Không tìm thấy tệp." |

Phần mềm không sai: đơn vị vẫn không mở được tệp của đơn vị khác (404), chưa đăng nhập thì 401. Sai ở chỗ bước của hướng dẫn dùng một mã cứng với một tài khoản có tệp mẫu; ở kịch bản thứ hai người thử sẽ thấy tệp mở ra và tưởng đơn vị đọc được tệp của đơn vị khác. Người kiểm báo Leader; `ops-docs` đổi đúng dòng 393 sang tài khoản `coquan_maud` (Cơ quan Mẫu D không có tệp mẫu nào; tệp duy nhất của đơn vị này được tải lên ở Bài 13) và ghi "(tệp của một đơn vị khác)". Người kiểm so lại: chỉ dòng 393 đổi; đo lại cả hai kịch bản như bảng trên: đều "Không tìm thấy tệp.". Bước 3 và bước 6 đúng với mọi mã. Các kịch bản khác (đã tải tệp lên trước khi xóa) không đo riêng: theo cách cấp mã thì khi đó tệp 30 hoặc không còn, hoặc thuộc một đơn vị khác, kết quả vẫn là 404. Test mới ở `tests/dot3-du-lieu-mau.test.ts` đọc tên tài khoản và mã tệp ngay từ bước của hướng dẫn rồi thử cả hai kịch bản; chạy trên bản còn dòng cũ thì đỏ.

**Bảng D5-05 (5 dòng của lượt 1), `docs/HUONG-DAN-DUNG-THU-DOT-2.md`:**

| Số | Trạng thái ở bản đóng băng | Dòng hiện nay |
|---|---|---|
| 1 | Đã sửa: lý do hủy xác nhận "được lưu: Phòng 2 và đơn vị đều thấy dòng Phòng 2 đã hủy xác nhận ngày 15/07/2027. Lý do: ..." | 113 |
| 2 | Đã sửa: việc về **Quá hạn, đang làm** | 117 |
| 3 | Đã sửa: `phuong_mau03` "cả 4 việc đều hiện Chưa có số liệu, đã qua thời hạn" | 248 |
| 4 | Đã sửa: "Ở ngày giả lập này, các việc hạn 31/12/2026 đã quá hạn. Chỉ trước 31/12/2026 (ngày thật) các việc đó mới còn hạn." | 7 |
| 5 | Đã sửa: cả hai bản mở đầu bằng lời dặn xóa và nạp lại dữ liệu mẫu nếu vừa làm bản kia | 7 (cả hai bản) |

**Lời dặn ở đầu hai bản, làm thật đúng thứ tự ghi** (sau khi đã đi hết bản đợt 3 trên bộ dữ liệu đó): xóa trong giao diện (nút **Xóa toàn bộ dữ liệu mẫu**, gõ cụm xác nhận, nút **Xóa dữ liệu mẫu** trong hộp): "Hệ thống không có dữ liệu mẫu.", dải ngày giả lập biến mất; tắt máy chủ; chạy lệnh nạp: mã thoát 0, "Đã tạo 23 đơn vị mẫu, 25 tài khoản mẫu. Đã có sẵn: 0.", "Đã nạp 56 việc mẫu, 11 số liệu nền mẫu.", "Đã nạp 17 báo cáo quý mẫu.", bảng 8 tài khoản thử với mật khẩu tạm mới; mở lại máy chủ: dải ngày giả lập 15/07/2027 trở lại, các kỳ năm 2027 về đúng trạng thái ban đầu của Phần A (quý I đã khóa, quý II đang mở, quý III và IV chưa mở), hàng chờ của Phòng 2 như lúc mới nạp. Một điểm còn lại ở INFO-56.

**Bảng D5-06 (9 dòng của lượt 1):**

| Số | Trạng thái ở bản đóng băng | Tệp, dòng hiện nay |
|---|---|---|
| 1 | Đã sửa: "Bản đợt 2 gặp dữ liệu đã lên đợt 3 thì từ chối chạy với câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. ..."", đúng điều đo ở lượt 1; câu trích khớp từng chữ với mã | `docs/HUONG-DAN-CAP-NHAT.md:76`, `:78` |
| 2 | Đã sửa: Bước 5.1 mở `chay.bat` trước rồi mới đăng nhập | `docs/HUONG-DAN-CAP-NHAT.md:47` đến `:49` |
| 3 | Đã sửa: có câu cho trường hợp bản thử đã nhập đơn vị thật | `docs/HUONG-DAN-CAP-NHAT.md:51` |
| 4 | Đã sửa: "bảng 8 tài khoản thử" | `docs/HUONG-DAN-CAI-DAT.md:254` |
| 5 | Đã sửa: câu trích của tệp lệnh khớp từng chữ | `docs/HUONG-DAN-CAI-DAT.md:276` |
| 6 | Đã sửa: trường hợp A ghi hai dòng của `.env`; trường hợp B giải thích dòng `NGAY_GIA_LAP` được thêm và cách xóa; hai câu mới của tệp lệnh được trích đúng | `docs/HUONG-DAN-CAI-DAT.md:243` đến `:250`, `:278`, `:285` |
| 7 | Đã sửa: chữ của liên kết và danh sách tài liệu có đợt 3 | `docs/HUONG-DAN-CAI-DAT.md:329`, `:417` |
| 8 | Đã sửa: "Đợt 3 có gì", "Đợt 3 chưa có gì"; báo cáo quý không còn xếp vào việc tương lai; có ghi `W1` chỉ Phòng 2 và Lãnh đạo thấy | `README.md:7`, `:23` |
| 9 | Đã sửa: hai câu nhật ký làm việc cũ đã thay bằng kết quả đo | `mocks/README.md:120`, `:122` |

Thêm ở hướng dẫn cập nhật: mục sự cố cho câu "Đang có dữ liệu mẫu cũ. ..." (dòng 72), câu trích khớp từng chữ với mã (có test).

### L2.6 Ghi chú mới của lượt 2 (không tính vào trạng thái)

| Mã | Tệp | Nội dung | Gợi ý |
|---|---|---|---|
| INFO-55 | `src/services/du-lieu-mau-service.ts:195` | Câu của INFO-40 ghi "bấm Xóa dữ liệu mẫu", trong khi nút trên trang tên là **Xóa toàn bộ dữ liệu mẫu** (nút **Xóa dữ liệu mẫu** nằm trong hộp, sau khi gõ cụm xác nhận). Câu này do 18.15 điểm 14 định; ba tài liệu đã ghi đủ ba động tác. | Giữ, hoặc lần sau đổi chữ trong câu cho trùng tên nút |
| INFO-56 | `src/services/ky-service.ts`, `docs/HUONG-DAN-DUNG-THU-DOT-3.md:330` | Kỳ do Quản trị tự tạo không phải dữ liệu mẫu nên còn lại sau khi xóa và nạp lại dữ liệu mẫu. Đo thật: sau khi làm Bài 11 bước 9 rồi xóa, nạp lại, kỳ "Quý I/2028" vẫn còn; làm lại bước 9 lần thứ hai thì 409 "Quý I/2028 đã có trong danh sách.". Chỉ ảnh hưởng người đi cùng bản đợt 3 hai lần trên một bản cài. | `ops-docs` thêm một câu ở bước 9, hoặc chấp nhận |
| INFO-57 | `docs/HUONG-DAN-DUNG-THU-DOT-3.md` dòng 158, 250, 322, 331 | Bốn chỗ chữ chưa sát, không làm hỏng bước nào: dòng 158 ghi "đã thử ở Bài 8 ... Bài 6c" trong khi hai bài đó đứng sau; dòng 250 in câu lý do có dấu chấm cuối, màn hình hiện đúng chữ đã gõ, không có dấu chấm; dòng 322 chỉ kể nút **Khóa kỳ** ở thẻ quý I (thẻ còn nút **Sửa hạn nộp**); dòng 331: bảy loại dòng nhật ký đều có (đếm qua API của quản trị) nhưng trang đầu của nhật ký chỉ có 20 dòng nên không thấy đủ cùng lúc, phải lọc hoặc sang trang. | `ops-docs`: tùy chọn |
| INFO-58 | `mocks/README.md:124` | Còn một cụm ghi chú làm việc cũ: "(phải viết lại trong hướng dẫn tự thử đợt 2 ở giai đoạn D)". | `ops-docs`: bỏ cụm này |
| INFO-59 | `docs/HUONG-DAN-CAP-NHAT.md:49` | "Đóng cửa sổ chay.bat (nên đóng trước cho chắc)" trước khi nạp dữ liệu mẫu. Trên Linux, lệnh nạp chạy được cả khi máy chủ đang mở lẫn khi đã tắt (đã đo cả hai). Trên Windows chưa thử; lời dặn đóng trước là an toàn. | Thử khi có máy Windows |
| INFO-60 | `prisma/schema.prisma` | Mã định danh là số nguyên tăng dần: đơn vị nhìn mã báo cáo của mình ước lượng được tổng số báo cáo đã tạo trong hệ thống. Có từ các đợt trước; chỉ là số đếm, không lộ số liệu, không cho truy cập gì. | Chấp nhận |

### L2.7 Test của lượt 2

- **Trước khi người kiểm sửa test** (sau khi các agent sửa mã): 45 tệp, 1.749 test, 2 đỏ. Hai test đỏ là hai test của lượt 1 ghim hợp đồng cũ của `W1`; đã viết lại theo quyết định mới, không bỏ.
- **Sau lượt 2:** 46 tệp, 1.768 test, đều đạt. Thêm 19 test, 1 tệp mới.

| Tệp | Số test | Thêm ở lượt 2 |
|---|---|---|
| `tests/dot3-kiem-tra.test.ts` | 35 lên 37 | Hợp đồng mới của `W1`; phép dò chia đôi; `W2`, `W3`, `W4` chỉ dùng dữ liệu của chính đơn vị; lý do chỉ gồm khoảng trắng (7 dạng) |
| `tests/dot3-tep.test.ts` | 14 lên 15 | Câu 507 khi thay tệp, làm theo câu báo thì được; câu riêng chỉ dùng khi báo cáo đang có tệp |
| `tests/dot3-du-lieu-mau.test.ts` | 12 lên 14 | Nạp chồng lên dữ liệu mẫu cũ: dừng, hoàn tác đủ, câu báo có lời chỉ cách gỡ; xóa rồi nạp lại thì được. Bài 14 bước 4 của hướng dẫn ở hai kịch bản nạp (D5-08) |
| `tests/dot3-dong-ho.test.ts` | 11 lên 13 | Bật máy chủ thật: dòng chữ thường về `NGAY_GIA_LAP` in đúng một lần, đúng chỗ; không in khi không cần |
| `tests/dot3-giao-dien.test.ts` | mới, 6 | Giao diện: lý do khoảng trắng; đơn vị không có đường hiện `W1`; câu 507 trong khối tệp; hộp gửi số liệu nền theo loại đơn vị |
| `tests/dot3-tai-lieu.test.ts` | 4 lên 10 | Tài liệu: các bài của đơn vị không hứa cảnh báo số cao bất thường; hai câu của phần mềm được trích đúng từng chữ; bản đợt 2 từ chối chạy; phiếu kết quả để trống (D5-07); Bài 5 cách thử 3; lời dặn ở đầu hai bản |

- **Phép đột biến** (sửa một dòng mã trên bản sao, chạy test, rồi trả lại và so từng byte với bản gốc): 12 phép, cả 12 bị test bắt. 7 phép cho D5-03 (L2.3); 2 phép cho D5-02 (không bao giờ dùng câu riêng; luôn dùng câu riêng); 1 phép cho INFO-47; 1 phép cho INFO-40; 1 phép cho INFO-41.
- Hai lần phép kiểm tài liệu mới của người kiểm quá chặt (bắt cả câu nói rõ "đơn vị không thấy cảnh báo"; bắt cả câu dặn cách đánh dấu ở đầu bản đợt 1): đó là lỗi của test, người kiểm đã sửa test và thử lại rằng test vẫn đỏ trên bản tài liệu sai.

### L2.8 Chưa kiểm được ở lượt 2

1. Các tệp `.bat` trên máy Windows thật, gồm cả trình tự "đóng `chay.bat`, chạy `nap-du-lieu-mau.bat`, mở lại `chay.bat`" (đã làm trình tự tương đương trên Linux bằng lệnh).
2. Hướng dẫn thử đợt 2: lượt 2 chỉ đối chiếu các dòng đã đổi và làm thật lời dặn ở đầu; 13 bài đã đi lại ở lượt 1, lượt 2 không đi lại toàn bộ.
3. Hướng dẫn cập nhật: lượt 2 đối chiếu chữ và câu trích; không chạy lại cả đường nâng cấp từ bản đợt 2 (đã chạy ở lượt 1; mã phần nâng cấp không đổi).
4. Các điểm 1 đến 6 và 8 của mục Đ3.12 vẫn như cũ. Điểm 7 (cách xử lý D5-03) đã được kiểm ở lượt này.

### L2.9 Phạm vi ghi, vệ sinh, mã băm của lượt 2

- Người kiểm chỉ ghi vào `nq04/tests/` (sáu tệp ở L2.7) và `nq04/AUDIT.md`. Không sửa mã tính năng, tài liệu, cấu hình. Không chạy `git add`, `commit`, `push`, không đổi nhánh. Không cài thêm gói. Ra ngoài mạng: chỉ `npm audit`.
- Cổng 3104: không đụng. Máy chủ thử của người kiểm ở cổng 3110 đã được tắt đúng tiến trình; cổng 3110 trống. `nq04/du-lieu`: 0 tệp; không có tệp `.env` trong kho. Các CSDL thử, tệp mật khẩu tạm và các bản sao để dựng trong thư mục tạm đã xóa; đã dò lại: không mật khẩu tạm nào của các CSDL thử nằm trong `tests/`, trong báo cáo này hay trong nhật ký đo còn giữ. Thư mục `dist` có sẵn trong kho (được `.gitignore` bỏ qua) không do người kiểm dựng; người kiểm không đụng tới.
- **Một sơ suất của người kiểm, ghi lại cho đủ:** ở đầu lượt 2, một lần chạy lệnh nạp dữ liệu mẫu trên CSDL thử trong thư mục tạm đã để bảng 8 mật khẩu tạm hiện ra trong đầu ra công cụ của chính người kiểm (bộ lọc viết cho bảng hai cột, bảng thật có ba cột). CSDL thử đó được xóa ngay và cài lại; từ đó mọi đầu ra của lệnh nạp chỉ đi vào tệp riêng, không lên màn hình. Các mật khẩu đó thuộc một CSDL đã hủy, chưa từng nằm trong kho, trong test hay trong báo cáo này.
- Mã băm (SHA-256, 16 ký tự đầu) của tài liệu ở trạng thái đóng băng cuối cùng của lượt 2:

| Tệp | Số dòng | Mã băm |
|---|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-3.md` | 461 | `707f8bf7a2972840` |
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | 278 | `3f624c34b8d59b27` |
| `docs/HUONG-DAN-CAP-NHAT.md` | 221 | `56a6958036eebe21` |
| `docs/HUONG-DAN-CAI-DAT.md` | 418 | `10ae3203989e595d` |
| `README.md` | 65 | `5cb0e704e6ec326b` |
| `mocks/README.md` | 149 | `02cf56ad471786ba` |
| `mocks/bao-cao-mau.json` | 597 | `d55b43d2713a0f5d` |
| `.env.example` | 86 | `d37673c3b539de32` |
| `nap-du-lieu-mau.bat` | 103 | `be5851dc74153a76` |
| `ARCHITECTURE.md` (quyết định của Leader mà lượt 2 dựa vào) | 1.681 | `032718debb816574` |

- Mã tính năng đã kiểm ở lượt 2: 237 tệp trong `src`, `app`, `scripts`, `prisma/schema.prisma`, `prisma/migrations`, `mocks` (không kể thư mục sinh tự động). Băm SHA-256 của danh sách `sha256sum` các tệp này xếp theo tên, 12 ký tự đầu: `0d1bb6177e4c`. So với lượt 1 có 9 tệp đổi: `mocks/bao-cao-mau.json`, `src/api/server.ts`, `src/pages/so-lieu-nen.tsx`, `src/core/bao-cao.ts`, `src/services/bao-cao-service.ts`, `src/services/du-lieu-mau-service.ts`, `src/services/tep-service.ts`, `src/components/bao-cao/kiem-tra.ts`, `src/components/bao-cao/bieu-bao-cao.tsx`. Bản dựng dùng để đo và để đi lại hướng dẫn được so với cây này: cùng mã băm.

---

# HỒ SƠ ĐỢT 2 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 2 (lượt bổ sung, rồi báo cáo chính) và hồ sơ đợt 1, giữ nguyên từng chữ như khi kết thúc đợt 2. Các số và dòng trạng thái trong phần này (ví dụ "33 tệp, 1.454 test", "`PASSED`") là của thời điểm đó; kết quả hiện hành là phần "ĐỢT 3" ở trên.

Trạng thái: `PASSED`

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 2, lượt bổ sung sau khi sửa

- **Trạng thái:** `PASSED`. Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình. D4-01 và D4-02 đã sửa và đã kiểm chứng trên bản dựng thật. **D4-04 và D4-05** (Thấp, tài liệu, `ops-docs`) **đã sửa, đã kiểm lại ở lượt chốt và đã đóng** (mục BS.11). Trong các phát hiện của đợt 2 (D4-01 đến D4-05) không còn cái nào đang mở. Ghi chú INFO-38 của lượt chốt (`ops-docs`: một chỗ chữ chưa đúng và hai đề nghị trong hai hướng dẫn) **đã sửa, người kiểm đã so chữ** (mục BS.11.8). INFO-36 và INFO-37 (`backend`) để đợt 3 theo `ARCHITECTURE.md` mục 17.11 điểm 21.
- **Ngày kiểm:** 29/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại lời khai của agent khác, kể cả của Leader).
- **Phạm vi:** 28 tệp mã và tài liệu thiết kế đổi so với bản đã băm ở mục Đ2.11, cộng 5 tệp tài liệu do `ops-docs` sửa sau đó (mã băm ở mục BS.10). Mã đứng yên suốt lượt kiểm (đã băm lại cuối lượt: 28/28 tệp không đổi). Lượt chốt: ba tệp tài liệu `ops-docs` sửa lại và điểm 21 mới ở mục 17.11 của `ARCHITECTURE.md` (mã băm ở mục BS.11.6); mã không đổi. Sau lượt chốt `ops-docs` sửa thêm ba dòng theo INFO-38 ở hai tệp hướng dẫn (mã băm ở mục BS.11.8). Hệ thống cũ ở gốc kho là sản phẩm khác: không kiểm, không sửa.
- **`npm test` hiện tại:** 33 tệp, **1.454 test, 1.454 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0 (chạy trọn bốn lần ở lượt bổ sung; ở lượt chốt chạy thêm hai lần với tài liệu đã sửa, lần cuối sau khi đã ghi xong các mục BS.11.1 đến BS.11.7; kết quả như nhau). Sau khi `ops-docs` sửa INFO-38, người kiểm chỉ chạy lại `tests/quet-tinh.test.ts` và `tests/bi-mat.test.ts` (2 tệp, 53 test, đạt hết); chưa chạy lại trọn bộ sau lần sửa đó (mục BS.11.8). `npm run typecheck` đạt. `npm audit`: 0 lỗ hổng đã biết (đo ở lượt bổ sung; lượt chốt không chạy lại vì thư viện không đổi).
- **Cách đọc báo cáo:** phần "Đợt 2, lượt bổ sung" ngay dưới đây là kết quả hiện hành. Phần "Đợt 2" và toàn bộ hồ sơ đợt 1 giữ nguyên văn ở phía sau. Chỗ nào phần bổ sung nói khác phần "Đợt 2" thì lấy theo phần bổ sung. Mục BS.11 (lượt chốt) là phần mới nhất: chỗ nào BS.11 nói khác các mục BS.1 đến BS.10 thì lấy theo BS.11.

---

# ĐỢT 2, LƯỢT BỔ SUNG

Lượt kiểm sau khi các agent sửa theo quyết định của Leader ở `ARCHITECTURE.md` mục 17.11 điểm 20. Người kiểm tự đo lại từng điểm trên một bản dựng thật (bản sao tạm của kho, cơ sở dữ liệu và kho tệp ở thư mục tạm, máy chủ ở cổng 3110, trình duyệt Chromium), không dựa vào lời khai.

## BS.1. Kết luận lượt bổ sung

1. **Đạt.** Không có lỗ hổng mới. Đường tải tệp mới không mở thêm lối nào: máy chủ vẫn trả 401 khi chưa đăng nhập và 404 khi ngoài phạm vi; tệp không được lưu vào bộ nhớ trình duyệt; địa chỉ tạm được thu hồi sau một giây (mục BS.5.1).
2. **D4-01 đã sửa và đã kiểm chứng** ở cả hai trường hợp (hết phiên, tệp mất). **D4-02 đã sửa và đã kiểm chứng** ở khối cập nhật việc, khối minh chứng, khối thẩm định việc và khối thẩm định số liệu nền (mục BS.5.2).
3. **D4-03 đã sửa phần lớn.** Bản viết lại của hướng dẫn tự thử có **hai kết quả mong đợi sai** và hai chỗ sót của lần trước; gộp thành **D4-04** (Thấp, `ops-docs`). Đã sửa và đã đóng ở lượt chốt (mục BS.11.1).
4. **Phát hiện mới D4-05** (Thấp, `ops-docs`): hướng dẫn cập nhật nói khi quay về bản cũ mà vẫn dùng dữ liệu mới thì máy sẽ báo "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này". Bản đợt 1 không có kiểm tra đó. Đã đo: bản đợt 1 chạy bình thường trên cơ sở dữ liệu đợt 2, không báo gì, và có ghi vào đó. Đã sửa và đã đóng ở lượt chốt (mục BS.11.2).
5. **Các điểm INFO đã quyết sửa đều đã sửa và đã kiểm:** INFO-27 (làm rõ nhãn), 28, 30.1 đến 30.5, 31.1, 32.1, 32.2, 33.1, 34, 35.2, 35.3, và địa chỉ việc không có. Các điểm để lại có chủ ý: INFO-29, 31.2, 31.3, 35.1. Trạng thái từng điểm ở mục BS.2.
6. **Test tự động:** từ 1.361 test (1.358 đạt, 3 hỏng có chủ ý) lên 1.454 test, đạt hết, bốn lượt liền. Ba test hỏng đều do hợp đồng đổi, không cái nào do mã sai. Test chập chờn ở `tests/dot2-tep.test.ts` đã sửa (mục BS.4).
7. **Việc còn lại, không chặn** (đã cập nhật ở lượt chốt): INFO-38 của `ops-docs` đã sửa (mục BS.11.8); `backend` làm INFO-36, INFO-37 ở đợt 3 theo `ARCHITECTURE.md` mục 17.11 điểm 21; Leader hỏi người dùng về INFO-27. Những gì chưa kiểm chứng: mục BS.9 và mục BS.11.7.
8. **Lượt chốt (mục BS.11):** `ops-docs` đã sửa D4-04 và D4-05; người kiểm đối chiếu từng chỗ với số đo, đo mới những câu chưa có số đo đỡ (kể cả chờ đủ 30 phút của Bài 12 và tên các mục của bản đợt 1). Cả hai phát hiện **đóng**. Mã không đổi.

## BS.2. Trạng thái từng phát hiện của đợt 2

| Mã | Quyết định của Leader (17.11 điểm 20) | Trạng thái sau lượt này | Người kiểm đo được |
|---|---|---|---|
| D4-01 | Tải tệp về bằng `fetch` → `blob` qua `api-client` | **Đã sửa, đã kiểm** | Mục BS.5.1 |
| D4-02 | "Tải lại dữ liệu" bỏ nội dung đang sửa, xóa câu báo, rồi nạp lại; ở ba khối | **Đã sửa, đã kiểm** | Mục BS.5.2 |
| D4-03 | Sửa bảy chỗ của hướng dẫn tự thử | **Đã sửa năm chỗ trọn vẹn** (số 1, 2, 5, 6, 7); chỗ số 3 và số 4 mỗi chỗ còn sót một nửa | Chuyển phần sót sang D4-04 |
| INFO-27 | Giữ giả định, nhãn thành "Chưa có số liệu, đã qua thời hạn"; Leader hỏi người dùng | **Đã làm rõ trên màn hình, đã kiểm.** Còn chờ người dùng xác nhận cách hiểu | Nhãn hiện ở trang Việc của đơn vị và Hồ sơ đơn vị, đủ chữ, 16 px, không tràn ở 320 px; việc còn hạn vẫn là "Chưa có số liệu" |
| INFO-28 | Thêm câu cảnh báo mục 12 cạnh bốn ô viết | **Đã sửa, đã kiểm** | Mục BS.5.4 |
| INFO-29 | Lý do hủy xác nhận chưa lưu; chuyển đợt 3 | **Để lại có chủ ý** | Sau khi hủy, không trang nào hiện lại lý do. Hướng dẫn tự thử (Bài 5 bước 5) đã nói rõ lý do chưa được lưu |
| INFO-30.1 | Thẻ chưa chọn không mang `aria-controls` | **Đã sửa, đã kiểm** | Trang Chờ xác nhận: thẻ đang chọn có `aria-controls` trỏ tới vùng có thật; thẻ kia không có |
| INFO-30.2 | Mã việc không xuống dòng giữa mã | **Đã sửa, đã kiểm** | Ở 320, 390, 768 và 1280 px: 17 mã ở trang Việc của đơn vị (kể cả bảng "Việc mỗi quý") và 16 mã ở Hồ sơ đơn vị của một cơ quan có việc riêng, không mã nào bị ngắt thành hai dòng |
| INFO-30.3 | Trang Số liệu nền hiện "còn N ngày" | **Đã sửa, đã kiểm** | "Hạn nộp 15/03/2027, còn 76 ngày" (ngày của máy chủ lúc đo là 29/12/2026) |
| INFO-30.4 | Việc chờ xác nhận, xong sau hạn: dấu "Xong sau thời hạn" | **Đã sửa, đã kiểm** | Thẻ ở hàng chờ và trang chi tiết có "! Xong sau thời hạn"; không còn "Hoàn thành chậm" trước khi xác nhận |
| INFO-30.5 | Dòng "Có nội dung chưa lưu. Bấm 'Lưu nháp' để kiểm tra lại." | **Đã sửa, đã kiểm** | Dòng hiện ngay khi sửa ô, mất sau khi lưu |
| INFO-31.1 | `THU_MUC_TEP` trong thư mục cài đặt chỉ được nằm trong `du-lieu/`, có phân giải liên kết tượng trưng | **Đã sửa, đã kiểm** | Mục BS.6.1 |
| INFO-31.2, 31.3 | Để đợt đưa lên Internet | **Để lại có chủ ý** | Không đo lại |
| INFO-31.4 | (không có quyết định; đúng giả định số 10 ở mục 17.10) | Không đổi | Tệp trả về vẫn là tệp đính kèm, có `nosniff` và CSP `sandbox` |
| INFO-32.1 | Tệp cơ sở dữ liệu chưa có thì máy chủ dừng, không tạo tệp rỗng | **Đã sửa ở máy chủ, đã kiểm.** Hai lệnh phụ vẫn tạo tệp rỗng: INFO-36 | Mục BS.6.2 |
| INFO-32.2 | Cơ sở dữ liệu của bản mới hơn thì dừng | **Đã sửa, đã kiểm** ở máy chủ và cả ba lệnh | Mục BS.6.3 |
| INFO-32.3 | (không có quyết định) | Không đổi, không ảnh hưởng | Không đo lại |
| INFO-33.1 | Lưu nháp ngay trước khi tự đăng xuất; câu báo trung thực | **Đã sửa, đã kiểm** (với thời gian chờ 1 phút) | Mục BS.5.5 |
| INFO-33.2 | (không có quyết định) | Không đổi, vô hại | Đo lại: tài khoản Thẩm định vẫn lưu và xóa được bản nháp `so-lieu-nen` của chính mình |
| INFO-34 | Hướng dẫn cập nhật ghi rõ cần mạng | **Đã sửa** | `docs/HUONG-DAN-CAP-NHAT.md` Bước 4 và `README.md` nay ghi cần mạng mỗi lần chạy `cai-dat.bat` |
| INFO-35.1 | Để đợt 6 | **Để lại có chủ ý** | Không đo lại |
| INFO-35.2 | Bọc `new Response` trong `try` | **Đã sửa; kiểm ở mức test thành phần** | Với chín mã trạng thái bất thường (304, 205, 101, 103, 199, 600, 999, 0 và một mã tương tự), lượt tải lên kết thúc bằng một lỗi có câu tiếng Việt, không treo (`tests/dot2-giao-dien.test.ts`). Chưa tái hiện được bằng thao tác thật vì máy chủ không trả các mã này |
| INFO-35.3 | `coQuyen()` trả `false` với tên lạ | **Đã sửa, đã kiểm** | `__proto__`, `constructor`, `toString`, chuỗi rỗng, giá trị không phải chuỗi đều trả `false`, không ném lỗi; `trangDauCua` với tên lạ trả trang an toàn (`tests/dot2-giao-dien.test.ts`) |
| Địa chỉ việc không có | Một câu, không nút "Thử lại", danh sách vẫn hiện | **Đã sửa, đã kiểm** | `/viec-cua-don-vi/999`, `/abc`, `/0` và mã của việc thuộc nhóm khác: đều hiện "Không tìm thấy việc này trong danh sách việc của đơn vị.", không gọi API nào hỏng |

## BS.3. Phát hiện mới của lượt này

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D4-04 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-2.md:165`, `:42`, `:219`, `:108`, `:130` (và năm chỗ nhỏ) | Bản viết lại của hướng dẫn tự thử có hai kết quả mong đợi sai và hai chỗ sót của D4-03 | `ops-docs` |
| D4-05 | Thấp | `docs/HUONG-DAN-CAP-NHAT.md:119`, `:88` | Tài liệu nói bản cũ sẽ báo khi gặp dữ liệu mới; bản đợt 1 không báo, vẫn chạy và ghi vào dữ liệu đó | `ops-docs` (Leader lưu ý) |
| INFO-36 | INFO | `scripts/chung.ts`; `scripts/dat-lai-quan-tri.ts`; `scripts/du-lieu-mau.ts` | Hai lệnh phụ gặp tệp cơ sở dữ liệu chưa có thì dừng đúng nhưng để lại một tệp rỗng | `backend` |
| INFO-37 | INFO | `src/models/env.ts:74` | Câu báo cấu hình sai (kể cả `THU_MUC_TEP`) hiện lẫn trong vết lỗi của Node | `backend` |

**Trạng thái sau lượt chốt (mục BS.11):** D4-04 và D4-05 đã sửa, đã kiểm, đã đóng. INFO-36 và INFO-37 để đợt 3 theo `ARCHITECTURE.md` mục 17.11 điểm 21. Số dòng trong bảng trên và trong hai mục dưới đây là số dòng của bản tài liệu lúc phát hiện (mã băm ở mục BS.10).

### D4-04 (Thấp, `ops-docs`): hướng dẫn tự thử đợt 2, bản viết lại, còn chỗ không khớp màn hình

Người kiểm đi lại cả Phần A, mười ba bài và Phần C của bản tài liệu đã đóng băng (mã băm ở mục BS.10), đúng từng bước và từng nhãn. Bảng tình trạng ban đầu được đối chiếu thêm với một cơ sở dữ liệu mới nạp dữ liệu mẫu, chưa ai thao tác. Phần lớn các bước khớp từng chữ. Các chỗ không khớp:

| Số | Dòng | Tài liệu viết | Thực tế đo được | Hậu quả với người thử |
|---|---|---|---|---|
| 1 | `:165` (Bài 8 bước 5) | Việc thành **Hoàn thành đúng hạn** "(ngày xong 20/12/2026 trước hạn của BNC-02)" | Việc thành **Hoàn thành chậm**. Hạn của BNC-02 là 30/06/2026; hệ thống tính đúng. Ngay ở bước 3 của bài này, thẻ của việc đã mang dấu "! Xong sau thời hạn" | Người thử đánh dấu "chưa đạt" oan cho một kết quả đúng |
| 2 | `:42` (bảng tài khoản), `:219` (lời dẫn Bài 13) | `xa_mau02`: CHUNG-05 **Đang làm** (còn hạn) | Xã Mẫu 02 chưa có bản ghi nào cho CHUNG-05: nhãn **Chưa có số liệu**, chưa ô tình trạng nào được chọn. (Trong dữ liệu mẫu, CHUNG-05 "Đang làm" là của Xã Mẫu 01 và Xã Mẫu 04) | Sáu bước của Bài 13 vẫn làm được và cho đúng kết quả; chỉ tình trạng ban đầu khác lời tả |
| 3 | `:108` (Bài 5 bước 4) | Bấm "Hủy xác nhận" "thì mở ô **Lý do hủy xác nhận (bắt buộc)**" | Ô này hiện sẵn từ trước. Bấm khi ô còn trống thì dưới ô hiện "Ghi lý do hủy xác nhận." | Không đáng kể. Sót của D4-03 chỗ số 4 (phần ô tìm đơn vị đã sửa đúng) |
| 4 | `:130` (Bài 6 bước 6) | "Dưới ô số tiền hiện câu: Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0." | Câu này hiện trong khung **Kiểm tra trước khi gửi**, kèm liên kết "Đi tới ô số tiền"; dưới ô số tiền không có câu nào | Người thử tìm sai chỗ. Sót của D4-03 chỗ số 3 (phần "bấm Lưu nháp" đã sửa đúng) |

Năm chỗ nhỏ, không làm sai kết quả thử:

- `:46`: cột "Dùng ở bài" của `xa_mau04` ghi "(xem Phần C)", trong khi Bài 9 bước 5 và 6 dùng chính tài khoản này.
- `:194` (Bài 10 bước 5): "Danh sách Việc của đơn vị ... vẫn hiện bên dưới". Ở màn hình rộng 1280 px, danh sách nằm bên trái, câu báo nằm ở khung chi tiết bên phải, ngang hàng với danh sách.
- `:242` (Phần C): "Mọi việc hiện **Chưa có số liệu**". Với nhãn mới của INFO-27, ba trong bốn việc của các đơn vị này hiện "Chưa có số liệu, đã qua thời hạn".
- `:210` (Bài 12 bước 3): "rồi bấm vào một mục bất kỳ". Khi đủ thời gian không thao tác, trang tự về Đăng nhập, không cần bấm.
- `:182` (ghi chú Bài 9): ghi "chưa thử" việc đóng trình duyệt rồi mở lại. Người kiểm đã đo: đóng hẳn trình duyệt, mở lại, đăng nhập, bản nháp vẫn được khôi phục. Có thể bỏ chữ "chưa thử".

- Dòng `:10` viết "Các bước dưới đây đã được đi lại trên máy chủ thử và trình duyệt." Với chỗ số 1 và số 2 thì câu này chưa đúng.
- **Các chỗ `ops-docs` tự nhận chưa đo, người kiểm đã đo giúp:** Bài 8 bước 4 và Bài 13 bước 5: khi chưa tích ô thì **không có hộp hỏi**, câu báo hiện ngay dưới ô, không lệnh nào được gửi (đúng như tài liệu viết). Bài 5 bước 9: hiện "Đã trả lại.", việc về "Đang làm", có mục "Ý kiến đã trả lại" (đúng). Bài 7 bước 5: đi được bằng cách bấm qua danh sách, "Xã Mẫu 01" nằm ở trang đầu (đúng). Ghi chú Bài 9: bản nháp còn sau khi đóng mở lại trình duyệt (đúng). INFO-33.1 và câu cảnh báo ở bốn ô: mục BS.5.4, BS.5.5.
- **Đề nghị sửa:** chỗ số 1 đổi thành "Hoàn thành chậm (hạn của BNC-02 là 30/06/2026)"; chỗ số 2 đổi thành "CHUNG-05 chưa có số liệu (còn hạn)"; chỗ số 3 và số 4 sửa theo cột "Thực tế đo được".

### D4-05 (Thấp, `ops-docs`; Leader lưu ý): hướng dẫn cập nhật nói bản cũ sẽ báo khi gặp dữ liệu mới

- **Tài liệu viết** (`docs/HUONG-DAN-CAP-NHAT.md:119`, mục "Quay về bản cũ"): "Dấu hiệu cho thấy đã quay về bản cũ nhưng vẫn dùng dữ liệu mới: khi chạy `chay.bat` hiện `Cơ sở dữ liệu thuộc bản mới hơn phần mềm này...`". Dòng `:88` cũng viết câu này "thường xảy ra khi đã cập nhật, rồi chép lại bản cũ mà không chép lại `du-lieu` cũ". Tài liệu này là hướng dẫn cập nhật **từ bản đợt 1 lên bản đợt 2**, nên "bản cũ" ở đây là bản đợt 1.
- **Thực tế:** kiểm tra "bản mới hơn" chỉ có trong mã từ bản đợt 2. Bản đợt 1 không có.
- **Đã đo** (mã của commit đợt 1 xuất ra một thư mục tạm, chạy trên một bản sao của cơ sở dữ liệu đợt 2): máy chủ bản đợt 1 **khởi động bình thường**, không in câu nào về bản mới hơn; đăng nhập `quantri` được (200); danh sách đơn vị và tài khoản trả 200; địa chỉ của đợt 2 trả 404; tệp cơ sở dữ liệu **có đổi** sau lượt chạy (bản đợt 1 ghi phiên đăng nhập và nhật ký vào đó).
- **Tác động:** người quay về bản cũ mà bỏ qua bước 4 và 5 (chép lại `du-lieu` từ bản sao lưu) sẽ không thấy cảnh báo nào như tài liệu hứa. Bản đợt 1 chạy trên dữ liệu đợt 2 và ghi thêm vào đó. Không phải lỗ hổng; không sửa được trong mã của bản đợt 1 đã phát hành. Câu báo mới vẫn có ích cho các lần cập nhật từ đợt 2 trở đi (mục BS.6.3).
- **Đề nghị sửa:** ở `:119` và `:88` nói rõ bản đợt 1 **không báo gì**; bước 4 và 5 của mục "Quay về bản cũ" là bắt buộc; nêu một dấu hiệu khác để người dùng tự nhận ra (ví dụ giao diện không còn các mục của đợt 2).

### Ghi chú INFO mới (không tính vào kết luận)

- **INFO-36 (`backend`).** Khi `DATABASE_URL` trỏ tới một tệp chưa có, lệnh `dat-lai-quan-tri` và `du-lieu-mau` dừng đúng (mã thoát 1, câu "Cơ sở dữ liệu chưa được cài đặt. Chạy trước: npm run cai-dat") nhưng để lại một tệp cơ sở dữ liệu rỗng 4.096 byte. Sau đó máy chủ báo "Cơ sở dữ liệu chưa được cập nhật cho bản mới..." thay cho "Chưa có cơ sở dữ liệu...", nên lời dặn "nếu dữ liệu đã từng có và bị mất thì đừng chạy cài đặt ngay" ở `docs/HUONG-DAN-CAI-DAT.md:377` không tới được người dùng trong tình huống này. Quyết định của Leader cho INFO-32.1 chỉ nói về máy chủ, nên đây không tính là lỗi. Không mất dữ liệu: tệp rỗng chỉ được tạo khi chưa có tệp nào.
- **INFO-37 (`backend`).** Khi cấu hình `.env` sai (đã đo với `THU_MUC_TEP` đặt sai chỗ), máy chủ, `cai-dat`, `dat-lai-quan-tri` và `du-lieu-mau` đều dừng với mã thoát 1 và không tạo gì, nhưng câu báo hiện giữa một vết lỗi của Node: trước nó là đường dẫn tệp và một dòng mã (ở bản dựng, dòng mã này là chuỗi ký tự đã mã hóa, không đọc được), sau nó là các dòng "at ...". Dòng cần đọc (`- THU_MUC_TEP: không được nằm trong ...` kèm cách sửa) vẫn nguyên văn và tài liệu chỉ đúng dòng đó. Ba câu báo về cơ sở dữ liệu thì gọn một dòng, không có vết lỗi. Cách in này có từ đợt 1; chỉ ghi để cân nhắc cho người dùng không chuyên.

## BS.4. Test tự động (Việc 1)

| Mốc | Tệp | Test | Đạt | Hỏng |
|---|---|---|---|---|
| Trước khi người kiểm sửa test (mã đã sửa xong) | 32 | 1.361 | 1.358 | 3 (có chủ ý) |
| Sau khi sửa và thêm test, lượt 1 | 33 | 1.454 | 1.454 | 0 |
| Lượt 2 (tài liệu đã đóng băng) | 33 | 1.454 | 1.454 | 0 |
| Lượt 3 (sau khi ghi báo cáo này) | 33 | 1.454 | 1.454 | 0 |
| Lượt 4 (sau lần chỉnh chữ cuối của báo cáo) | 33 | 1.454 | 1.454 | 0 |

Lượt 1 chạy trùng khoảng một phút đầu với lúc `ops-docs` còn sửa tài liệu; từ lượt 2 trở đi mã và tài liệu đã đứng yên. Trong lúc lượt 2 và lượt 3 chạy, người kiểm vẫn chạy trình duyệt trên bản dựng thật; không test nào chập chờn. Không test nào bị bỏ qua.

**Ba test hỏng có chủ ý, xét từng cái:**

| Test | Vì sao hỏng | Xử lý | Có hạ chuẩn không |
|---|---|---|---|
| `tests/dot2-tep.test.ts`, "đường dẫn mặc định, thư mục có tên gần giống, thư mục ngoài kho mã: được" | Hợp đồng đổi (INFO-31.1): thư mục tên gần giống nằm trong thư mục cài đặt nay bị từ chối | Chuyển các trường hợp đó sang nhóm "bị từ chối"; giữ đường dẫn mặc định và thư mục ngoài là "được" | Không. Chặt hơn trước |
| `tests/du-lieu-vao.test.ts`, "mã máy chủ đụng tới hệ tệp ở đúng sáu tệp..." | `src/models/duong-dan.ts` dùng thêm `realpathSync` để phân giải liên kết tượng trưng | Thêm đúng một hàm chỉ đọc này vào danh sách của đúng tệp đó | Không. Vẫn đúng sáu tệp; hàm ghi, đổi tên, xóa vẫn chỉ có ở kho tệp PDF |
| `tests/dot2-khoi-dong.test.ts`, "CSDL trống hoàn toàn..." | Hợp đồng đổi (INFO-32.1): tệp chưa có thì câu báo là "Chưa có cơ sở dữ liệu..." và không được tạo tệp | Tách thành hai: tệp chưa có (câu mới, không tạo tệp, không tạo thư mục); tệp có nhưng trống (vẫn câu "chưa được cập nhật") | Không. Thêm điều kiện "không tạo tệp" |

**Test chập chờn** (`tests/dot2-tep.test.ts`, đoạn kiểm tên tệp trên đĩa): test cũ dò con số "15" của tên gốc trong tên lưu, mà tên lưu là 32 chữ số hệ 16 ngẫu nhiên nên thỉnh thoảng tình cờ chứa "15". Nay kiểm đúng dạng `<2 ký tự>/<32 ký tự hệ 16>.pdf`, không chữ, dấu cách, dấu ngoặc của tên gốc, và tên lưu không suy ra được từ mã băm của nội dung hay của tên gốc. Không còn phép so nào phụ thuộc may rủi.

**Test mới (93 test):**

| Tệp | Số test | Nội dung |
|---|---|---|
| `tests/dot2-giao-dien.test.ts` (mới) | 76 | `coQuyen`, `trangDauCua`, `coMotTrongCacQuyen`, `quyenHanCua` với tên lạ và giá trị không phải chuỗi; nhãn "Chưa có số liệu, đã qua thời hạn"; dấu "Xong sau thời hạn"; `aria-controls` chỉ ở thẻ đang chọn; mã việc không ngắt dòng; câu cảnh báo gọn đứng ngay sau từng ô trong bốn ô viết; hàm tải tệp về (lệnh GET cùng nguồn, tên tệp lấy từ máy chủ và được làm sạch, thu hồi địa chỉ tạm, 401 thành mất phiên, 404 hiện câu của máy chủ, lỗi mạng); tải tệp lên với mã trạng thái bất thường; lưu nháp trước khi tự đăng xuất (ba câu báo, chờ tối đa 5 giây); "Tải lại dữ liệu" ở ba khối |
| `tests/dot2-khoi-dong.test.ts` | 8 lên 21 | Tệp cơ sở dữ liệu chưa có: máy chủ dừng, không tạo tệp hay thư mục; cơ sở dữ liệu của bản mới hơn (migration lạ đã xong hoặc còn dở): máy chủ, `cai-dat`, `dat-lai-quan-tri`, `du-lieu-mau` đều dừng với đúng câu, mọi dòng của mọi bảng không đổi; cơ sở dữ liệu đợt 1 có thêm migration lạ: không chạy migration còn thiếu lên dữ liệu lạ; migration lạ đã đánh dấu hoàn tác thì không tính; `THU_MUC_TEP` sai chỗ ở mức tiến trình: câu báo có cách sửa, không lặp lại giá trị sai, không tạo thư mục; liên kết tượng trưng từ ngoài trỏ vào thư mục mã bị từ chối |
| `tests/dot2-tep.test.ts` | 49 lên 52 | Quy tắc `THU_MUC_TEP`: danh sách bị từ chối (gốc thư mục cài đặt, `tests`, `mocks`, `docs`, `scripts`, tên gần giống `du-lieu`); liên kết tượng trưng theo cả hai chiều (ngoài trỏ vào thư mục mã: từ chối; ngoài trỏ vào `du-lieu`: được; trong `du-lieu` trỏ ra chỗ khác của thư mục cài đặt: từ chối) |
| `tests/quet-tinh.test.ts` | 38 lên 39 | Tải tệp về chỉ đi qua một hàm của `app/lib/api-client.ts`: ngoài tệp đó không có `createObjectURL`, thuộc tính `download`, `FileReader`, `.blob(` hay chuỗi `/api`; đúng một lần tạo và một lần thu hồi địa chỉ tạm; đúng một chỗ gọi |
| `tests/du-lieu-vao.test.ts` | 22 (không đổi số) | Danh sách hàm hệ tệp của `src/models/duong-dan.ts` thêm `realpathSync` |

Các test liên kết tượng trưng tự bỏ qua trên máy không cho tạo liên kết (Windows không có quyền); liên kết tạo trong lúc test được gỡ ngay, không để lại gì trong kho.

## BS.5. Kiểm trên bản dựng thật (Việc 2)

Bản dựng từ một bản sao tạm của kho (`npm run build` đạt), máy chủ ở cổng 3110, cơ sở dữ liệu và kho tệp ở thư mục tạm, dữ liệu mẫu, Chromium 1280 × 900 và hai bề rộng 320, 390 px. Suốt các lượt: **0 yêu cầu ra ngoài máy, 0 lỗi trang, 0 vi phạm CSP, 0 trả lời 5xx.**

### BS.5.1. D4-01 và đường tải tệp mới

| Kiểm tra | Kết quả |
|---|---|
| Hết phiên rồi bấm "Tải tệp về" (xóa cookie; đăng xuất ở thẻ khác) | Về trang Đăng nhập với câu "Phiên làm việc đã hết. Đăng nhập lại để tiếp tục."; không có lượt tải về nào |
| Tệp mất trên đĩa rồi bấm "Tải tệp về" | Hiện "Tệp không còn trong kho. Báo quản trị." (vùng báo lỗi); không tải về; trang đứng yên; đặt lại tệp thì tải được và câu báo mất |
| Còn phiên, còn tệp | Tệp tải về đúng từng byte, đúng tên; trang không đổi địa chỉ, không mở thẻ mới; bấm vào tên tệp (chỉ là chữ) không tải |
| Địa chỉ tạm | Tạo đúng một lần mỗi lượt tải, thu hồi sau khoảng 1 giây, cùng một địa chỉ; sau đó không đọc lại được; không còn thẻ liên kết tạm nào trong trang |
| Bộ nhớ trình duyệt trước và sau khi tải | `localStorage` chỉ có một mốc thời gian thao tác cuối; `sessionStorage` trống; không có IndexedDB, không có bộ đệm |
| `GET /api/tep/<id>` | Chưa đăng nhập 401; đơn vị khác 404; Quản trị 404; Thẩm định và Lãnh đạo 200; mã sai dạng 400; mã không có 404 |
| Phương thức khác trên `/api/tep/<id>` | POST, PUT, PATCH, DELETE: 404 |
| Header khi trả tệp | `Content-Disposition: attachment` (tên được mã hóa phần trăm), `X-Content-Type-Options: nosniff`, `Cache-Control: no-store`, CSP `sandbox; default-src 'none'`, `X-Frame-Options: DENY`, `Cross-Origin-Resource-Policy: same-origin`; không có `Access-Control-Allow-Origin` khi gửi `Origin` lạ |
| Tên tệp có mã HTML (`<img ... onerror=...>.pdf`, `"><svg onload=...>'.pdf`) và tên có dấu, dấu ngoặc | Máy chủ bỏ ký tự nguy hiểm khi lưu tên; tên hiện ra là chữ thường, không phần tử lạ nào được tạo, không hộp thoại nào bật; tải về bằng nút: tên gợi ý của trình duyệt đúng bằng tên đã làm sạch |
| Phiếu giao tài khoản của đợt 1 (dùng chung hàm tải) | Cấp lại mật khẩu cho một tài khoản mẫu rồi tải: tệp `.docx` hợp lệ, tên do máy chủ đặt, địa chỉ tạm thu hồi sau 1 giây, nút khóa lại, gọi lại mã đã dùng trả 410 |

Ghi chú đo đạc: ở máy kiểm, khi trình duyệt chạy không có bảng mã UTF-8 của hệ điều hành thì tệp có tên tiếng Việt được trình duyệt gợi ý tên "download"; đặt bảng mã UTF-8 thì tên gợi ý đúng. Thuộc tính tên mà trang đặt là đúng trong cả hai lượt. Đây là đặc điểm của máy kiểm, không phải của hệ thống; chưa đo trên Windows.

### BS.5.2. D4-02: "Tải lại dữ liệu" sau lỗi 409

| Khối | Cách tạo 409 | Sau khi bấm "Tải lại dữ liệu" |
|---|---|---|
| Cập nhật việc, đúng năm bước của D4-02 | Thật: hai phiên cùng một tài khoản đơn vị, cùng một việc | Câu báo và nút mất; ô tình trạng hiện giá trị của phiên A trên máy chủ; bấm "Lưu" lần nữa **không** ghi đè thay đổi của phiên A |
| Cập nhật việc, có chữ đang gõ và bản nháp đã tự lưu | Thật | Các ô hiện nội dung của phiên A; bản nháp trên máy chủ bị xóa (đọc lại trả 404); tải lại cả trang không còn dòng "Đã khôi phục..."; lưu lần nữa giữ dữ liệu của phiên A |
| Minh chứng (thêm văn bản; tải tệp lên) | **Giả lập** ở tầng mạng của trình duyệt | Câu báo và nút mất; các ô "Số văn bản", "Ngày văn bản", "Trích yếu" đang gõ được xóa; phần đang sửa ở khối tình trạng cũng được bỏ; văn bản phiên A vừa thêm hiện ra |
| Thẩm định việc | Thật: hai phiên cùng một tài khoản Thẩm định, phiên A trả lại trước | Ý kiến đang gõ được xóa; hiện tình trạng mới và ý kiến của phiên A; không còn nút thao tác |
| Thẩm định số liệu nền | Thật: phiên A xác nhận trước, phiên B trả lại | Hiện "Đã xác nhận", chỉ còn nút "Hủy xác nhận" |

Vì sao khối minh chứng phải giả lập: các lệnh thêm, đánh dấu, xóa minh chứng và tải tệp không mang `phienBan`, nên hai phiên bình thường không tạo ra 409 ở khối này (phiên B thêm minh chứng sau khi phiên A đã lưu vẫn nhận 201). 409 thật ở đây chỉ có khi hai lệnh tạo đụng nhau trong cùng một khoảnh khắc. Người kiểm chặn lệnh ở trình duyệt và trả về đúng thân lỗi 409 của máy chủ để xem trang xử lý thế nào.

### BS.5.3. Các điểm INFO về giao diện

Đã nêu ở bảng BS.2 (INFO-27, 30.1 đến 30.5, địa chỉ việc không có). Mọi nhãn mới đều có chữ, không chỉ dựa vào màu.

### BS.5.4. Câu cảnh báo mục 12 ở bốn ô viết (INFO-28) và đo ở 320, 390 px

Câu "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo." đứng **ngay sau** từng ô: "Lý do chậm", "Lý do không phát sinh", "Ý kiến trả lại", "Lý do hủy xác nhận" (ở cả việc và số liệu nền). Đo trên 16 trạng thái trang ở 320 px và 13 trạng thái ở 390 px:

| Chỉ số | Kết quả |
|---|---|
| Tràn ngang cả trang | 0 px ở mọi trạng thái |
| Phần tử vượt mép phải | 0 |
| Cỡ chữ nhỏ nhất | 16 px (không chữ nào dưới 16 px) |
| Câu cảnh báo gọn | 16 px; rộng 254 đến 258 px ở 320 px, 324 đến 328 px ở 390 px; nằm trọn trong khung |
| Nút, ô chọn thấp hơn 44 px | 0 |
| Mã việc bị ngắt dòng | 0 |
| Nhãn "Chưa có số liệu, đã qua thời hạn"; dấu "! Xong sau thời hạn" | Đủ chữ, 16 px, không vượt mép |
| Hộp hỏi "Gửi Phòng 2 xác nhận?" ở 320 px | Từ 16 đến 304 px, nằm trọn trong màn hình |

Các trạng thái đã đo: danh sách việc của đơn vị; việc quá hạn đang sửa (hai kiểu); Số liệu nền; bảng "Việc mỗi quý"; việc đang chọn "Hoàn thành" có minh chứng; hộp hỏi gửi; sau khi gửi; hàng Chờ xác nhận (hai thẻ); chi tiết việc chờ xác nhận; việc đã xác nhận; hồ sơ đơn vị có số liệu nền đã xác nhận, bị trả lại, còn nháp; Danh mục nhiệm vụ.

### BS.5.5. Lưu nháp ngay trước khi tự đăng xuất (INFO-33.1)

Đo với thời gian chờ đặt 1 phút (không đo đủ 30 phút):

| Tình huống | Câu ở trang Đăng nhập | Bản nháp trên máy chủ | Đăng nhập lại |
|---|---|---|---|
| Không gõ gì | "Phiên làm việc đã hết vì không thao tác trong 1 phút." | Không có | Bình thường |
| Gõ dở, lượt lưu thành công | Câu trên, thêm " Nội dung đang nhập dở đã được lưu nháp." | Có, đúng chữ đã gõ | Khôi phục đúng, có dòng "Đã khôi phục nội dung nhập dở..." |
| Gõ dở, mọi lượt lưu bị chặn | Câu trên, thêm " Nội dung gõ trong vài giây cuối có thể chưa kịp lưu." | Không có | Hiện dữ liệu đã lưu chính thức, không có dòng khôi phục |
| Gõ dở, lượt lưu cuối bị máy chủ từ chối vì phiên đã hết | Như dòng trên | Không có | Như dòng trên |
| Gõ dở, lượt lưu treo không trả lời | Như dòng trên; trang chờ khoảng 5 giây rồi mới đăng xuất | Không có | Như dòng trên |

Câu báo chỉ nói "đã được lưu nháp" khi bản nháp thật sự nằm trên máy chủ.

### BS.5.6. Hồi quy nhanh

- **Đợt 2:** đi lại trọn mười ba bài của hướng dẫn tự thử (danh mục 79 việc trong 14 nhóm; việc theo loại đơn vị; quá hạn tự hiện; thiếu bản PDF kế hoạch thì không gửi được; gửi, xác nhận, trả lại, hủy xác nhận; số liệu nền với ô trống khác số 0 và số đúng dạng; tệp không phải PDF và tệp trên 20 MB bị từ chối với đúng câu; việc của chính Ban cần ô cam kết; bản nháp tự lưu và bỏ nháp; địa chỉ của đơn vị khác; Quản trị không thấy việc và số liệu; Lãnh đạo chỉ xem; dấu văn bản mật cần ô "Đã nhận bản"). Kết quả khớp, trừ các chỗ ở D4-04.
- **Đợt 1:** chín địa chỉ API khi chưa đăng nhập đều 401; sai mật khẩu và tên không có cho cùng một câu, cùng mã 401; thiếu token CSRF, token sai, `Origin` lạ đều 403; tài khoản Đơn vị gọi mười địa chỉ của Quản trị, Thẩm định và của đơn vị khác đều 403; Lãnh đạo gọi lệnh xác nhận 403; Thẩm định gọi quản trị tài khoản và nhật ký 403; Quản trị gọi việc của đơn vị, hàng chờ 403 và tệp 404; bốn chuỗi chèn SQL và HTML vào ô tìm ở ba địa chỉ đều trả 200 với 0 dòng, số tài khoản không đổi; danh sách tài khoản không có trường nào về mật khẩu ngoài cờ "phải đổi mật khẩu"; cookie phiên có `HttpOnly`, `SameSite=Strict`; trang gốc có CSP `default-src 'self'`, `frame-ancestors 'none'`, `nosniff`, `no-referrer`; địa chỉ kiểu `/.env`, `/.git/config` chỉ trả trang giao diện, các đường leo thư mục trả 404; Quản trị đi hết thanh mục và bốn phần của mục Quản trị không lỗi; đổi mật khẩu lần đầu từ chối mật khẩu 9 ký tự.

## BS.6. Máy chủ và các lệnh trên tiến trình thật

Chạy trong bản sao tạm của kho. Ngoài test tự động ở mục BS.4, người kiểm chạy tay từng lệnh và đọc mã thoát, hai luồng ra, và hệ tệp sau lệnh.

### BS.6.1. Quy tắc `THU_MUC_TEP` (INFO-31.1)

| `THU_MUC_TEP` trỏ tới | Máy chủ bản dựng |
|---|---|
| Một thư mục trong `src/` | Dừng, mã 1, có dòng `THU_MUC_TEP: không được nằm trong ...` kèm cách sửa; không tạo thư mục |
| Đường dẫn tương đối ở gốc thư mục cài đặt | Dừng, mã 1; không tạo thư mục |
| `du-lieu-2/tep` (tên gần giống) | Dừng, mã 1; không tạo thư mục |
| Chính thư mục cài đặt | Dừng, mã 1 |
| Liên kết tượng trưng ở ngoài, trỏ vào `src/` | Dừng, mã 1; không tạo gì trong `src/` |
| Liên kết tượng trưng ở ngoài, trỏ vào `du-lieu/` | Khởi động được |
| Một thư mục ở ngoài hẳn | Khởi động được |
| Liên kết tượng trưng trong `du-lieu/`, trỏ sang `docs/` | Dừng, mã 1; không tạo gì trong `docs/` |

`cai-dat`, `dat-lai-quan-tri`, `du-lieu-mau` với giá trị sai: cũng dừng, mã 1, cùng dòng báo, không tạo tệp cơ sở dữ liệu, không tạo thư mục. Câu ở `docs/HUONG-DAN-CAI-DAT.md:379` ("khi chạy `chay.bat` hoặc `cai-dat.bat` có dòng ...") đúng. Cách in: xem INFO-37.

### BS.6.2. Tệp cơ sở dữ liệu chưa có (INFO-32.1)

Máy chủ bản dựng, `DATABASE_URL` trỏ tới một tệp chưa có trong một thư mục cũng chưa có: mã thoát 1; luồng ra chuẩn trống; luồng lỗi đúng một câu "Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại."; không tệp, không thư mục nào được tạo. Hai lệnh phụ: xem INFO-36.

### BS.6.3. Cơ sở dữ liệu của bản mới hơn (INFO-32.2)

Một cơ sở dữ liệu đợt 2 được thêm một dòng migration mà mã không biết. Máy chủ bản dựng, `cai-dat`, `dat-lai-quan-tri`, `du-lieu-mau`: cả bốn dừng với mã 1, luồng ra chuẩn trống, luồng lỗi đúng một câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ."; mã băm của tệp cơ sở dữ liệu **không đổi** sau cả bốn lệnh; không có tệp phụ nào bị bỏ lại. Giới hạn của kiểm tra này với bản đợt 1: xem D4-05.

## BS.7. Rà tĩnh (Việc 3)

| Kiểm tra | Kết quả |
|---|---|
| Tên đơn vị thật, tên đăng nhập thật (so với tệp thật của Ban, chỉ in số đếm) | Không có trong mã, tài liệu, test, dữ liệu mẫu và báo cáo này. Kết quả theo từng loại giống hệt lượt đợt 2 |
| Bí mật, mật khẩu, khóa | Không có. `.env.example` chỉ gồm các dòng chú thích; phần mới về `THU_MUC_TEP` không chứa giá trị nào của máy thật |
| Gọi ra ngoài | Không có địa chỉ ngoài nào trong 28 tệp đổi; trên bản dựng thật 0 yêu cầu ra ngoài |
| `style` nội tuyến, `innerHTML`, `eval` | Không có trong các tệp đổi |
| Bộ nhớ trình duyệt | Chỉ một khóa mốc thời gian thao tác cuối, như trước; hàm tải tệp không ghi gì |
| `XMLHttpRequest` | Chỉ ở `app/lib/api-client.ts` (tải tệp lên), như trước |
| Tạo địa chỉ tạm cho tệp | Chỉ ở một hàm của `app/lib/api-client.ts`; có test giữ (mục BS.4) |
| `package.json`, tệp khóa thư viện, bốn tệp `.bat`, migration của đợt 1 | Không đổi so với bản đã kiểm |
| `npm audit` (cả bản chạy và bản phát triển) | 0 lỗ hổng đã biết |

## BS.8. Tài liệu (Việc 4)

Kiểm sau khi Leader báo tài liệu đã đóng băng.

| Tệp | Kết quả |
|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | Đi lại Phần A, mười ba bài, Phần C. Khớp từng chữ, trừ các chỗ ở D4-04. Số tài khoản in ra khi nạp dữ liệu mẫu (sáu của đơn vị, hai của Ban) đúng. Bài 12: câu ở trang Đổi mật khẩu đúng nguyên văn, đổi xong vào thẳng hệ thống; câu hết phiên đo với 1 phút, đúng dạng |
| `docs/HUONG-DAN-CAI-DAT.md` | Ba câu báo khởi động (dòng 376 đến 378) đúng nguyên văn với mã; dòng về `THU_MUC_TEP` (379) đúng với kết quả đo ở cả `chay.bat` và `cai-dat.bat` (đo bằng lệnh tương ứng trên Linux) |
| `docs/HUONG-DAN-CAP-NHAT.md` | Bước 3 mục 4 về `THU_MUC_TEP` đúng với quy tắc đo được; Bước 4 nay ghi rõ cần mạng (INFO-34); bảng "Các thông báo khác khi khởi động" đúng nguyên văn hai câu. Mục "Quay về bản cũ": xem D4-05 |
| `README.md` | Khớp: nội dung đợt 2, phần chưa có theo từng đợt, cần mạng mỗi lần chạy `cai-dat.bat`, chưa thử trên Windows thật. Không có mật khẩu |
| `.env.example` | Chỉ thêm chú thích về `THU_MUC_TEP`; quy tắc và câu báo chép đúng nguyên văn; mọi dòng vẫn là chú thích |

## BS.9. Điều chưa kiểm trong lượt này

1. **Máy Windows thật:** các tệp `.bat`, liên kết kiểu Windows (junction), tên tệp tải về có dấu tiếng Việt, cách cửa sổ lệnh hiện các câu báo khởi động. Mọi phép đo ở trên làm trên Linux.
2. **Hết phiên đủ 30 phút:** chỉ đo với thời gian chờ đặt 1 phút. (Lượt chốt đã đo đủ 30 phút: mục BS.11.4.)
3. **409 thật ở khối minh chứng:** chỉ giả lập (lý do ở mục BS.5.2).
4. **INFO-35.2:** chỉ kiểm ở mức test thành phần với đối tượng giả.
5. **Trình duyệt khác Chromium** (Firefox, Edge, Safari): chưa đo đường tải tệp mới.
6. **Nút "Hủy tải lên"** với tệp lớn trên đường truyền chậm: không đo lại ở lượt này (đã đo ở lượt đợt 2).
7. **Tệp Excel thật của Ban** và **cập nhật từ cơ sở dữ liệu đợt 1 bằng tay:** không đo lại ở lượt này; phần cập nhật vẫn có test tự động giữ.
8. **Quay về bản đợt 1 (D4-05):** chỉ đo việc bản đợt 1 khởi động, đăng nhập và ghi được trên cơ sở dữ liệu đợt 2; chưa đo hậu quả khi dùng lâu.
9. **INFO-31.2, 31.3, 32.3, 35.1:** không đo lại (để lại có chủ ý hoặc không có quyết định).

## BS.10. Mã băm các tệp đã kiểm (12 ký tự đầu của SHA-256)

Tệp mã và tài liệu thiết kế đổi so với mục Đ2.11 (28 tệp; băm lần đầu khi bắt đầu lượt, băm lại cuối lượt: không tệp nào đổi):

| Tệp | Mã băm |
|---|---|
| `ARCHITECTURE.md` | `9bace502a9f5` |
| `GIAO-DIEN.md` | `f81f87aa1e4c` |
| `app/lib/api-client.ts` | `1911c8d0e335` |
| `app/lib/ban-nhap-da-luu.ts` | `13ab1c3e27aa` |
| `scripts/cai-dat.ts` | `1c6134337433` |
| `scripts/chung.ts` | `9ed63b30f57d` |
| `src/api/server.ts` | `4addc6001bf3` |
| `src/components/khung/cong-vao.tsx` | `fbe161efcb0e` |
| `src/components/ui/_mau/Dot2Mau.tsx` | `f7e0b6339716` |
| `src/components/ui/bang-du-lieu.tsx` | `9c3f9775b862` |
| `src/components/ui/nhan-viec.tsx` | `983739a937b8` |
| `src/components/ui/thanh-the.tsx` | `25922dff9b02` |
| `src/components/ui/thong-bao.tsx` | `55219cc389c9` |
| `src/components/viec/ban-so-lieu.tsx` | `66840a814f16` |
| `src/components/viec/ban-viec.tsx` | `ecb77d0d62f8` |
| `src/components/viec/cap-nhat-viec.tsx` | `3df31eeb63e9` |
| `src/components/viec/hien-viec.tsx` | `9fd8fb043d5d` |
| `src/components/viec/minh-chung-viec.tsx` | `99a986f0dd3c` |
| `src/components/viec/thao-tac-tham-dinh.tsx` | `6cbbaa0b043b` |
| `src/core/permissions.ts` | `06a489a2536f` |
| `src/hooks/use-ban-nhap.ts` | `9e3b17db309e` |
| `src/models/duong-dan.ts` | `6915d4cf10f4` |
| `src/models/env.ts` | `456ecff034b6` |
| `src/models/migration.ts` | `800bba0b4ebb` |
| `src/pages/cho-xac-nhan.tsx` | `d81aa3ef0b06` |
| `src/pages/so-lieu-nen.tsx` | `38ee8b1e6689` |
| `src/pages/viec-cua-don-vi.tsx` | `70b40dcadb69` |
| `src/styles/dot-2.css` | `9bed7f5b2ada` |

Tài liệu do `ops-docs` sửa (bản đã đóng băng mà người kiểm đi lại):

| Tệp | Mã băm |
|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | `c2b581d630b8` |
| `docs/HUONG-DAN-CAI-DAT.md` | `db8bdb13a63f` |
| `docs/HUONG-DAN-CAP-NHAT.md` | `d069d2f258a9` |
| `README.md` | `9dc67d53f680` |
| `.env.example` | `55b86bf31302` |

Tệp test người kiểm sửa hoặc thêm ở lượt này:

| Tệp | Mã băm |
|---|---|
| `tests/dot2-giao-dien.test.ts` (mới) | `caa677baf43a` |
| `tests/dot2-khoi-dong.test.ts` | `ae4dddee4d19` |
| `tests/dot2-tep.test.ts` | `9bea5f0d2a00` |
| `tests/du-lieu-vao.test.ts` | `d0b68bfdd913` |
| `tests/quet-tinh.test.ts` | `bc38d61d889d` |

Người kiểm không sửa tệp nào ngoài thư mục `tests/` và báo cáo này. Mọi thứ dùng để đo (bản sao tạm của kho, bản xuất mã đợt 1, cơ sở dữ liệu, kho tệp, tệp thử) nằm ngoài kho và đã xóa sau khi đo; thư mục `du-lieu/` của kho không bị đụng tới.

## BS.11. Lượt chốt: kiểm lại D4-04 và D4-05 sau khi `ops-docs` sửa

Leader quyết ở `ARCHITECTURE.md` mục 17.11 điểm 21: D4-04 và D4-05 sửa ngay; INFO-36 và INFO-37 để `backend` làm ở đợt 3, không sửa mã sau khi đã kiểm toán. Lượt chốt chỉ kiểm phần tài liệu vừa sửa. Ngày kiểm: 29/12/2026.

- **Cái gì đổi so với mục BS.10:** ba tệp tài liệu (`docs/HUONG-DAN-DUNG-THU-DOT-2.md`, `docs/HUONG-DAN-CAP-NHAT.md`, `docs/HUONG-DAN-CAI-DAT.md`) và `ARCHITECTURE.md` (thêm điểm 21). 27 tệp còn lại trong bảng đầu của mục BS.10, 5 tệp test, `README.md` và `.env.example` có mã băm như cũ nên không rà lại. Ba tệp tài liệu đứng yên suốt lượt chốt (băm đầu lượt và cuối lượt như nhau).
- **Cách kiểm:** so từng dòng bản mới của hướng dẫn tự thử với bản đã đi lại ở lượt bổ sung: 15 dòng đổi, 257 dòng còn lại giống hệt. Từng dòng đổi được đối chiếu với số đo đã có. Câu nào chưa có số đo đỡ thì đo mới trên bản dựng thật (bản sao tạm của kho, cơ sở dữ liệu và kho tệp ở thư mục tạm, cổng 3110, Chromium): Bài 8 từ bước 1 đến bước 5; Phần C với `phuong_mau03` và `xa_mau08`; tên các mục trên thanh mục của bản hiện tại và của bản đợt 1; thời gian chờ đủ 30 phút của Bài 12.
- **Kết quả:** D4-04 và D4-05 **đã sửa, đã kiểm, đóng**. Còn một chỗ chữ chưa đúng và hai đề nghị, gộp thành INFO-38 (`ops-docs`, không chặn, mục BS.11.3). INFO-38 đã sửa ngay sau đó và đã so chữ: mục BS.11.8.

### BS.11.1. D4-04: đã sửa, đã kiểm, đóng

Số dòng ở cột "Nay viết" là của bản mới (mã băm ở mục BS.11.6).

| Chỗ nêu ở mục BS.3 | Nay viết | Đối chiếu | Kết quả |
|---|---|---|---|
| Chính 1: Bài 8 bước 5 | `:165`: việc thành "Hoàn thành chậm (ngày xong 20/12/2026 sau hạn 30/06/2026)", vào mục "Đã hoàn thành", chi tiết việc có dòng "Tình trạng: Hoàn thành chậm" | Đo lại ở lượt chốt: hiện "Đã xác nhận."; dòng "Tình trạng: Hoàn thành chậm" có ở trang của Phòng 2 ngay sau khi xác nhận, ở Hồ sơ đơn vị và ở trang của chính đơn vị; đơn vị thấy BNC-02 trong "Đã hoàn thành (3)" | Khớp |
| Chính 2: CHUNG-05 của `xa_mau02` | `:42` và `:219`: "Chưa có số liệu (còn hạn), chưa chọn tình trạng nào" | Số đo ở lượt bổ sung (cơ sở dữ liệu mẫu mới nạp, và màn hình của chính tài khoản này) | Khớp |
| Chính 3: Bài 5 bước 4 | `:108`: ô "Lý do hủy xác nhận (bắt buộc)" hiện sẵn; bấm "Hủy xác nhận" khi ô trống thì dưới ô hiện "Ghi lý do hủy xác nhận." | Số đo ở lượt bổ sung | Khớp |
| Chính 4: Bài 6 bước 6 | `:130`: câu "Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0." nằm trong khung "Kiểm tra trước khi gửi", kèm liên kết "Đi tới ô số tiền"; dưới ô số tiền không có câu nào | Số đo ở lượt bổ sung | Khớp |
| Nhỏ: `xa_mau04` | `:46`: cột "Dùng ở bài" ghi 9 | Bài 9 bước 5 và 6 dùng tài khoản này | Khớp |
| Nhỏ: Bài 10 bước 5 | `:194`: danh sách ở bên trái, câu báo ở khung chi tiết bên phải, ngang hàng; ghi rõ đo ở màn hình rộng 1280 px | Số đo ở lượt bổ sung | Khớp |
| Nhỏ: Phần C | `:242` (và dòng bảng `:48`): các đơn vị này có việc nhưng chưa có số liệu; việc đã qua hạn hiện "Chưa có số liệu, đã qua thời hạn"; `phuong_mau03` có 4 việc chưa có số liệu, trong đó 3 việc đã qua hạn | Đo lại ở lượt chốt bằng chính `phuong_mau03` và `xa_mau08`: mục "Cần xử lý trước (3)" gồm CHUNG-01, CHUNG-02, CHUNG-03 với nhãn "Chưa có số liệu, đã qua thời hạn"; mục "Việc có thời hạn (1)" là CHUNG-05 với nhãn "Chưa có số liệu"; trang Số liệu nền để trống cả hai ô | Khớp. Con số 4 và 3 là số việc có thời hạn; 7 việc mỗi quý (chỉ xem) không tính vào |
| Nhỏ: Bài 12 bước 3 | `:210`: "không bấm gì", "Máy tự về trang Đăng nhập" | Số đo ở lượt bổ sung (1 phút) và ở lượt chốt (đủ 30 phút, mục BS.11.4) | Khớp |
| Nhỏ: ghi chú Bài 9 | `:182`: bỏ chữ "chưa thử"; "Đóng hẳn trình duyệt, mở lại, đăng nhập, rồi vào Số liệu nền: nháp vẫn được khôi phục" | Số đo ở lượt bổ sung: đo ở chính trang Số liệu nền, lúc bản nháp chưa bị bỏ | Khớp; xem thêm INFO-38.3 |
| Câu ở đầu tài liệu | `:10`: thêm "trừ những chỗ ghi rõ là chưa thử trong từng bài" | Hai kết quả mong đợi sai đã sửa; câu nay có giới hạn rõ | Khớp |

Các dòng đổi khác, ngoài danh sách của mục BS.3:

- `:163` (Bài 8 bước 3) thêm: thẻ BNC-02 ở hàng chờ có dấu "!" và nhãn "Xong sau thời hạn". Đo lại ở lượt chốt: đúng. Ghi chú `:167` nay trỏ về bước 3: đúng.
- `:213` (ghi chú Bài 12) nay viết "Bước này do người kiểm toán đo". Lúc `ops-docs` viết thì câu này chưa có số đo đỡ; người kiểm đã đo đủ 30 phút ở lượt chốt nên nay câu đúng (mục BS.11.4).
- Bài 8 bước 4 (`:164`) và Bài 13 bước 5 (`:227`) không có chữ "bấm Xác nhận trong hộp hỏi"; hai dòng này giống hệt bản đã kiểm. Đo lại Bài 8 bước 4 ở lượt chốt: không có hộp hỏi, không lệnh nào được gửi, ngay dưới ô cam kết hiện nhãn "Lỗi" và đúng câu tài liệu chép.
- Đi lại Bài 8 trọn năm bước ở lượt chốt: không có nút "Lưu" sau khi chọn "Hoàn thành"; ô "Lý do chậm (bắt buộc)" đã có sẵn chữ của dữ liệu mẫu nên hộp "Gửi Phòng 2 xác nhận?" mở ngay; mọi câu báo đúng nguyên văn. Không có lỗi bảng điều khiển, không có yêu cầu ra ngoài.

### BS.11.2. D4-05: đã sửa, đã kiểm, đóng

| Chỗ | Nay viết | Đối chiếu | Kết quả |
|---|---|---|---|
| `docs/HUONG-DAN-CAP-NHAT.md:88` (bảng thông báo khi khởi động) | Câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này..." chỉ có từ bản đợt 2 trở đi; bản đợt 1 không báo gì khi gặp dữ liệu của bản đợt 2 | Số đo ở lượt bổ sung, đo lại ở lượt chốt (dưới đây) | Khớp |
| Đoạn cũ ở `:119` ("Dấu hiệu cho thấy...") | Đã bỏ. Thay bằng "Lưu ý quan trọng" (`:126`): bản đợt 1 không báo gì, vẫn chạy được và ghi thêm vào dữ liệu đó; bỏ qua bước 4 và 5 thì không có cảnh báo nào. Dòng `:128`: câu báo mới chỉ có từ bản đợt 2 | Như trên | Khớp |
| Bước 5 của mục "Quay về bản cũ" (`:114`) | Ghi "BẮT BUỘC", "Bước này không được bỏ qua" | Đúng đề nghị ở mục BS.3 | Khớp |
| Mục mới "Cách nhận biết mình đang chạy bản cũ (đợt 1)" (`:117` đến `:122`) | Tài khoản Phòng 2: không thấy "Chờ xác nhận" và "Danh mục nhiệm vụ", chỉ thấy "Tổng quan" và "Hồ sơ đơn vị". Tài khoản đơn vị: không thấy "Số liệu nền", chỉ thấy "Việc của đơn vị" | Đo ở lượt chốt trên hai bản dựng (bảng dưới) | Tên các mục khớp. Chữ "bên trái" chưa đúng: INFO-38.1 |
| `docs/HUONG-DAN-CAP-NHAT.md:137` (phần còn lại cần biết) | Đã thử quay về bản đợt 1 trên Linux bằng một bản sao cơ sở dữ liệu đợt 2: bản đợt 1 vẫn chạy và không báo gì | Đúng với số đo của người kiểm | Khớp |
| `docs/HUONG-DAN-CAI-DAT.md:378` (bảng sự cố) | Thêm: câu này chỉ có từ bản đợt 2 trở đi; bản đợt 1 không báo gì và vẫn ghi thêm vào dữ liệu mới; bước chép lại `du-lieu` từ bản sao lưu là bắt buộc | Như trên. Ba câu báo khởi động ở `:376` đến `:378` vẫn đúng nguyên văn với mã; dòng `:379` về `THU_MUC_TEP` không đổi | Khớp |

Tên các mục trên thanh mục, đo ở màn hình rộng 1280 px. Cột giữa là bản đợt 1 (mã của commit đợt 1 xuất ra thư mục tạm rồi dựng) chạy trên một bản sao của cơ sở dữ liệu đợt 2 có dữ liệu mẫu:

| Quyền (tài khoản mẫu đã dùng) | Bản đợt 1 | Bản hiện tại |
|---|---|---|
| Thẩm định (`canbo_mau1`) | Tổng quan; Hồ sơ đơn vị | Tổng quan; Chờ xác nhận; Hồ sơ đơn vị; Danh mục nhiệm vụ |
| Đơn vị (`xa_mau01`) | Việc của đơn vị | Việc của đơn vị; Số liệu nền |
| Lãnh đạo (`lanhdao_mau1`) | Tổng quan; Hồ sơ đơn vị | Tổng quan; Hồ sơ đơn vị; Danh mục nhiệm vụ |
| Quản trị (`quantri`) | Quản trị; Hồ sơ đơn vị | Quản trị; Hồ sơ đơn vị; Danh mục nhiệm vụ |

- Bản đợt 1 đã dựng khởi động bình thường trên bản sao dữ liệu đợt 2, không in câu nào về "bản mới hơn" hay "chưa được cập nhật"; cả bốn tài khoản đăng nhập được; địa chỉ của đợt 2 trả 404; tệp cơ sở dữ liệu đổi sau lượt chạy. Đúng như tài liệu nay viết.
- Ở cả hai bản, thanh mục nằm ngang ở đầu trang, cạnh hoặc ngay dưới tên hệ thống, không nằm ở bên trái. Ở bản hiện tại, màn hình rộng 390 px giấu thanh mục sau nút "Mục".
- Giới hạn cần biết: dấu hiệu này cho biết **phần mềm** đang chạy là bản nào, không cho biết thư mục `du-lieu` là của bản nào. Tài liệu không hứa hơn thế, và đoạn "Lưu ý quan trọng" nói đúng điều này.

### BS.11.3. INFO-38 (`ops-docs`, không chặn): chữ còn lại trong hai hướng dẫn

| Mã | Tệp, dòng | Chữ đang có | Thực tế đo được | Chữ đúng |
|---|---|---|---|---|
| INFO-38.1 | `docs/HUONG-DAN-CAP-NHAT.md:117` | "khi đăng nhập, thanh mục bên trái **không còn** các mục của đợt 2" | Thanh mục nằm ngang ở đầu trang ở cả bản đợt 1 và bản hiện tại; bên trái không có thanh nào | "khi đăng nhập, thanh mục ở đầu trang **không còn** các mục của đợt 2" |
| INFO-38.2 (đề nghị) | `docs/HUONG-DAN-CAP-NHAT.md:119` đến `:120` | Chỉ nêu dấu hiệu của tài khoản Phòng 2 và tài khoản đơn vị | Người làm bước quay về bản cũ là quản trị hệ thống. Tài liệu bảo đăng nhập bằng `quantri` để kiểm tra ở Bước 5 mục 3; bước 6 của mục "Quay về bản cũ" chỉ ghi "Đăng nhập kiểm tra". Với `quantri`, bản đợt 1 chỉ có "Quản trị" và "Hồ sơ đơn vị"; bản hiện tại có thêm "Danh mục nhiệm vụ" | Thêm một dòng: "Tài khoản `quantri`: không thấy **Danh mục nhiệm vụ**. Chỉ thấy **Quản trị** và **Hồ sơ đơn vị**." |
| INFO-38.3 (đề nghị) | `docs/HUONG-DAN-DUNG-THU-DOT-2.md:182` | "Đóng hẳn trình duyệt, mở lại, đăng nhập, rồi vào **Số liệu nền**: nháp vẫn được khôi phục." | Đúng khi bản nháp còn. Người thử đọc ghi chú này sau bước 4 của Bài 9, tức là sau khi đã bấm "Bỏ nội dung nhập dở", thì không còn bản nháp nào để khôi phục | Thêm điều kiện, ví dụ: "Muốn thử: làm lại bước 1 và 2, đóng hẳn trình duyệt, mở lại, đăng nhập, rồi vào **Số liệu nền**: nháp vẫn được khôi phục." |

Không chỗ nào trong ba chỗ trên làm sai kết quả thử hay gây mất dữ liệu. Người kiểm không sửa tài liệu.

**Trạng thái:** cả ba chỗ đã được `ops-docs` sửa, người kiểm đã so chữ (mục BS.11.8). Số dòng trong bảng trên là của bản có mã băm ở mục BS.11.6.

### BS.11.4. Bài 12 bước 3: đo đủ 30 phút

Ghi chú của Bài 12 (`docs/HUONG-DAN-DUNG-THU-DOT-2.md:213`) nay viết: "bước 3 mất 30 phút. Bước này do người kiểm toán đo." Lúc `ops-docs` viết câu này, người kiểm mới chỉ đo với thời gian chờ đặt 1 phút (mục BS.9 điểm 2), nên câu chưa có số đo đỡ. Người kiểm đã đo đủ ở lượt chốt:

- Bản dựng thật, thời gian hết phiên để mặc định (30 phút). Hai tài khoản ở hai ngữ cảnh trình duyệt riêng: `xa_mau01` ở trang Việc của đơn vị, `canbo_mau1` ở trang Tổng quan. Đăng nhập xong không thao tác gì.
- Cả hai tự về trang Đăng nhập sau 1.799 giây, hiện đúng câu "Phiên làm việc đã hết vì không thao tác trong 30 phút."
- Trong lúc chờ, trang không gọi máy chủ lần nào. Lúc hết giờ trang gọi lệnh đăng xuất và nhận 401 vì phiên ở máy chủ cũng đã hết; không có lỗi nào hiện ra. Sau đó máy chủ trả 401 cho phiên cũ.
- Đăng nhập lại (bước 4): vào được trang đầu của từng tài khoản.

Kết luận: Bài 12 bước 3 và bước 4 đúng với 30 phút thật, và câu ở `:213` nay đúng, không cần sửa. Phần lưu nháp ngay trước khi tự đăng xuất (INFO-33.1) vẫn mới đo với 1 phút.

### BS.11.5. Rà ba tệp tài liệu đã đổi và chạy test

| Kiểm tra | Kết quả |
|---|---|
| Tên đơn vị thật, tên đăng nhập thật (so với tệp thật của Ban, chỉ in số đếm) | Không có. Kết quả theo từng loại giống hệt lượt bổ sung. Ba tệp chỉ dùng tên mẫu ("Xã Mẫu 01", `xa_mau01`...) và `quantri` |
| Mật khẩu, bí mật | Không có giá trị mật khẩu nào trong ba tệp |
| Gạch ngang dài | Không có |
| Đường dẫn nội bộ của máy phát triển, địa chỉ ngoài | Không có; chỉ có địa chỉ `localhost` và địa chỉ mạng nội bộ viết dạng mẫu |
| Câu hứa điều hệ thống không làm | Không thấy. Chỗ chữ chưa đúng duy nhất là vị trí thanh mục (INFO-38.1) |
| `npm test` với tài liệu đã sửa | Chạy trọn hai lần ở lượt chốt: lần đầu trước khi ghi mục này, lần sau khi đã ghi xong các mục BS.11.1 đến BS.11.7 và phần đầu báo cáo (trước khi có mục BS.11.8). Cả hai lần: 33 tệp, **1.454 test, 1.454 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0. `npm run typecheck` đạt |

### BS.11.6. Trạng thái các phát hiện và mã băm sau lượt chốt

| Mã | Trạng thái sau lượt chốt |
|---|---|
| D4-04 | **Đã sửa, đã kiểm, đóng** (mục BS.11.1) |
| D4-05 | **Đã sửa, đã kiểm, đóng** (mục BS.11.2) |
| INFO-36 | Để đợt 3 theo `ARCHITECTURE.md` mục 17.11 điểm 21 (`backend`). Mã không đổi; không đo lại |
| INFO-37 | Để đợt 3 theo `ARCHITECTURE.md` mục 17.11 điểm 21 (`backend`). Mã không đổi; không đo lại |
| INFO-38 | Nêu ở mục BS.11.3 (`ops-docs`). **Đã sửa, đã so chữ, đóng** (mục BS.11.8) |

| Tệp | Mã băm ở mục BS.10 | Mã băm sau lượt chốt |
|---|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | `c2b581d630b8` | `9ca9460832a2` |
| `docs/HUONG-DAN-CAP-NHAT.md` | `d069d2f258a9` | `155e88408363` |
| `docs/HUONG-DAN-CAI-DAT.md` | `db8bdb13a63f` | `96cabc904221` |
| `ARCHITECTURE.md` | `9bace502a9f5` | `eede669adeff` (thêm điểm 21 ở mục 17.11) |
| `README.md` | `9dc67d53f680` | không đổi |
| `.env.example` | `55b86bf31302` | không đổi |
| 27 tệp còn lại của bảng đầu mục BS.10 và 5 tệp test | như mục BS.10 | không đổi |

Hai tệp hướng dẫn đầu bảng đổi thêm một lần sau lượt chốt (sửa INFO-38): mã băm mới nhất ở mục BS.11.8.

### BS.11.7. Điều chưa kiểm ở lượt chốt

1. **Máy Windows thật:** như mục BS.9 điểm 1.
2. **So từng dòng hai tệp còn lại:** người kiểm không giữ bản cũ đầy đủ của `docs/HUONG-DAN-CAP-NHAT.md` và `docs/HUONG-DAN-CAI-DAT.md`. Hướng dẫn cập nhật (140 dòng) được đọc lại trọn và so với các đoạn đã trích ở lượt bổ sung. Hướng dẫn cài đặt (410 dòng) chỉ so được năm dòng đã trích (bốn dòng không đổi, dòng `:378` đổi đúng), đọc lại các dòng nói về câu báo khởi động, và quét trọn tệp theo mục BS.11.5.
3. **Bản đợt 1 trên màn hình hẹp** và **dùng lâu bản đợt 1 trên dữ liệu đợt 2:** không đo.
4. **INFO-36, INFO-37:** không đo lại vì mã không đổi.
5. **Lưu nháp ngay trước khi tự đăng xuất (INFO-33.1) với đủ 30 phút:** không đo; mới đo với 1 phút ở lượt bổ sung.

Mọi thứ dùng để đo ở lượt chốt (hai bản sao tạm, cơ sở dữ liệu, kho tệp, tệp mật khẩu tạm) nằm ngoài kho và đã xóa sau khi đo; hai máy chủ thử ở cổng 3110 do người kiểm bật đã được tắt đúng tiến trình. Người kiểm chỉ ghi vào báo cáo này.

### BS.11.8. Ghi nhận sau lượt chốt: INFO-38 đã sửa, đã so chữ

`ops-docs` sửa ba chỗ của INFO-38. Người kiểm so từng dòng hai tệp với bản đã băm ở mục BS.11.6 (dựng lại đúng mã băm `9ca9460832a2` và `155e88408363` rồi so). Không chạy bản dựng: cả ba câu mới đều có số đo sẵn đỡ.

| Mã | Dòng đổi | Nay viết | Đối chiếu | Kết quả |
|---|---|---|---|---|
| INFO-38.1 | `docs/HUONG-DAN-CAP-NHAT.md:117` | "khi đăng nhập, thanh mục ở đầu trang **không còn** các mục của đợt 2" | Thanh mục nằm ngang ở đầu trang ở cả bản đợt 1 và bản hiện tại (mục BS.11.2) | Đã sửa, khớp |
| INFO-38.2 | Cùng tệp, dòng mới `:121` | "Tài khoản `quantri`: không thấy **Danh mục nhiệm vụ**. Chỉ thấy **Quản trị** và **Hồ sơ đơn vị**." | Bảng tên mục ở mục BS.11.2, dòng Quản trị | Đã sửa, khớp |
| INFO-38.3 | `docs/HUONG-DAN-DUNG-THU-DOT-2.md:182` | "Muốn thử: làm lại bước 1 và 2, đóng hẳn trình duyệt, mở lại, đăng nhập, rồi vào **Số liệu nền**: nháp vẫn được khôi phục. (Sau bước 4 đã bấm **Bỏ nội dung nhập dở** nên lúc đó không còn gì để khôi phục.)" | Số đo ở lượt bổ sung: bấm mục khác ở bước 2 thì bản nháp được lưu lên máy chủ; đóng hẳn trình duyệt, mở lại, đăng nhập thì ô được điền lại và có dòng "Đã khôi phục nội dung nhập dở..."; sau khi bấm "Bỏ nội dung nhập dở" thì máy chủ không còn bản nháp | Đã sửa, khớp |

- **Chỉ đúng ba dòng trên đổi.** Hướng dẫn tự thử đổi một dòng (`:182`). Hướng dẫn cập nhật đổi một dòng (`:117`) và thêm một dòng (`:121`), nên từ đó trở xuống mỗi dòng lùi một số so với số dòng ghi ở mục BS.11.2 (ví dụ `:126` nay là `:127`, `:137` nay là `:138`). `docs/HUONG-DAN-CAI-DAT.md`, `README.md`, `.env.example`, `ARCHITECTURE.md`, 27 tệp còn lại của bảng đầu mục BS.10 và 5 tệp test: mã băm không đổi.
- Chữ "bên trái" trong `docs/` và `README.md` nay chỉ còn ở Bài 10 bước 5 của hướng dẫn tự thử (danh sách việc nằm bên trái khung chi tiết), đúng với số đo.
- Rà hai tệp đã đổi: không tên đơn vị thật, không tên đăng nhập thật (kết quả quét theo từng loại giống hệt các lượt trước), không giá trị mật khẩu, không gạch ngang dài, không đường dẫn nội bộ, không địa chỉ ngoài.
- Test: chỉ chạy `tests/quet-tinh.test.ts` (quét mọi tệp văn bản của kho, gồm tài liệu và báo cáo này) và `tests/bi-mat.test.ts`, sau khi đã ghi xong mục này: 2 tệp, **53 test, 53 đạt**, mã thoát 0. Người kiểm không chạy lại trọn bộ sau lần sửa này; lượt trọn bộ gần nhất là lượt ở mục BS.11.5, chạy trước khi `ops-docs` sửa INFO-38.

| Tệp | Mã băm ở mục BS.11.6 | Mã băm sau khi sửa INFO-38 |
|---|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | `9ca9460832a2` | `cef3ca8effbf` |
| `docs/HUONG-DAN-CAP-NHAT.md` | `155e88408363` | `7192d02afc9a` |

**INFO-38: đóng.** Sau lần sửa này người kiểm không còn chỗ nào chưa khớp trong ba tệp hướng dẫn đã kiểm. Điều chưa kiểm vẫn như mục BS.11.7.

---

# BÁO CÁO KIỂM TOÁN: NQ04, đợt 2 (danh mục 79 việc, việc của đơn vị, số liệu nền, tệp PDF, thẩm định, bản nháp)

- **Trạng thái:** `PASSED`. Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình. Có **3 phát hiện mức Thấp** chưa sửa (D4-01, D4-02 của `frontend`; D4-03 của `ops-docs`) và 9 ghi chú INFO (INFO-27 đến INFO-35), trong đó ba ghi chú cần Leader hỏi lại người dùng. D4-03 nên sửa trước khi đưa hướng dẫn tự thử cho người dùng, vì ba bước trong hướng dẫn không làm theo được đúng như đã viết.
- **Ngày kiểm:** 29/12/2026.
- **Người thực hiện:** sub-agent `security-qa` (kiểm toán độc lập; mọi số dưới đây do người kiểm tự đo, không dùng lại lời khai của agent khác, kể cả của Leader).
- **Phạm vi:** toàn bộ thư mục `nq04/` ở trạng thái làm việc hiện có (122 tệp đổi hoặc mới so với bản đợt 1, mã băm ở mục Đ2.11). Hệ thống cũ ở gốc kho là sản phẩm khác: không kiểm, không sửa.
- **`npm test` hiện tại:** 32 tệp, **1.361 test, 1.361 đạt, 0 hỏng, 0 bỏ qua**, mã thoát 0 (chạy trọn ba lần, lần cuối sau khi đã ghi xong báo cáo này; kết quả như nhau). `npm run typecheck` đạt.
- **Cách đọc báo cáo:** phần "Đợt 2" ngay dưới đây là kết quả hiện hành. Toàn bộ hồ sơ đợt 1 (ba lần kiểm và lượt bổ sung) giữ nguyên văn ở phía sau, bắt đầu từ dòng "HỒ SƠ ĐỢT 1".

---

# ĐỢT 2

## Đ2.1. Kết luận

1. **Đạt.** Không tìm thấy lỗ hổng phân quyền, rò dữ liệu giữa các đơn vị, chèn mã, giả mạo yêu cầu hay rò bí mật trong phần mã của đợt 2. Mọi lượt tấn công thử trên bản dựng thật đều bị chặn đúng tầng máy chủ (mục Đ2.5).
2. **Bốn điều kiện "Đạt khi" của đợt 2 (đặc tả mục 15):** đạt cả bốn, với một điểm cần người dùng xác nhận ở điều kiện thứ ba (mục Đ2.2).
3. **Test tự động:** từ 938 test (928 đạt, 10 hỏng có chủ ý) lên 1.361 test, đạt hết. Mười test hỏng đều do hợp đồng đổi ở đợt 2, không cái nào do mã sai (mục Đ2.4).
4. **Cập nhật từ bản đợt 1:** thử lại độc lập trên hai cơ sở dữ liệu dựng bằng mã của commit đợt 1, gồm một cơ sở dữ liệu có 192 đơn vị nhập từ tệp Excel thật của Ban. Dữ liệu cũ còn nguyên từng byte; 79 việc tự nạp; chạy cài đặt lần hai không đổi gì (mục Đ2.6).
5. **Ba phát hiện mức Thấp** (mục Đ2.3): nút "Tải tệp về" không đi qua lớp gọi API chung nên khi hết phiên hay tệp mất thì không có câu báo (D4-01); sau lỗi "dữ liệu đã thay đổi ở nơi khác", nút "Tải lại dữ liệu" không bỏ nội dung đang sửa nên lần lưu sau ghi đè thay đổi của phiên kia (D4-02); hướng dẫn tự thử đợt 2 có bảy chỗ không khớp màn hình, ba chỗ trong đó làm người thử không đi tiếp được hoặc phải đánh dấu "chưa đạt" oan (D4-03).
6. **Việc còn lại, không chặn:** `frontend` sửa D4-01, D4-02; `ops-docs` sửa D4-03 và xem INFO-34; Leader hỏi người dùng về INFO-27, INFO-28, INFO-29; các ghi chú INFO-30 đến INFO-33 và INFO-35 để các agent liên quan cân nhắc. Những gì chưa kiểm chứng: mục Đ2.10.

## Đ2.2. Bốn điều kiện "Đạt khi" của đợt 2

| Điều kiện (đặc tả mục 15) | Kết quả | Bằng chứng người kiểm tự đo |
|---|---|---|
| Đủ 79 việc, đúng thời hạn | **Đạt** | Người kiểm tự lập bảng kỳ vọng từ đặc tả mục 6 (không lấy từ tệp JSON của kho) rồi so từng việc: 14 nhóm, 79 việc, 27 việc có thời hạn, đúng hạn từng việc; `batBuocBanPdf` chỉ ở CHUNG-01, `chiDanhDauMat` chỉ ở VPTU-01 (`tests/dot2-danh-muc.test.ts`, 37 test). Trên trình duyệt: trang Danh mục nhiệm vụ có dòng "Có 79 nhiệm vụ trong 14 nhóm.", 14 bảng, 79 dòng. Sau khi cập nhật hai cơ sở dữ liệu đợt 1: bảng `nhom_nhiem_vu` 14 dòng, `nhiem_vu` 79 dòng |
| Mỗi loại đơn vị chỉ thấy đúng việc của mình | **Đạt** | Hàm thuần và API cho xã, phường; sở, ngành; từng nhóm riêng; nhóm miễn việc chung; đơn vị hai nhóm (`tests/dot2-danh-muc.test.ts`). Việc ngoài tập của đơn vị: đọc, ghi, tải tệp, lưu nháp, gửi đều 404 (đo trên bản dựng thật với BTC-01, VPTU-01, CHUNG-04). Với 192 đơn vị thật sau khi cập nhật: 166 xã, phường và 14 sở, ngành mỗi đơn vị 10 việc (4 việc có thời hạn); 12 cơ quan có việc riêng mỗi đơn vị từ 10 đến 23 việc; không đơn vị nào không có việc; không mã nhóm riêng nào nằm ngoài danh mục |
| Việc quá hạn tự hiện | **Đạt, có một điểm cần người dùng xác nhận** | Việc đã khai "Chưa làm" hoặc "Đang làm" chuyển sang "Quá hạn" theo đồng hồ máy chủ mà không ai ghi gì; đúng ngày hạn vẫn còn hạn, sau một ngày là quá hạn (`tests/dot2-tinh-trang.test.ts`, 18 test). Trên trình duyệt: UBND-03 của Cơ quan Mẫu D nằm ở "Cần xử lý trước" với chữ "Quá hạn, chưa làm". **Điểm cần xác nhận (INFO-27):** việc mà đơn vị chưa khai gì, dù đã qua hạn, hiện nhãn "Chưa có số liệu" (vẫn nằm ở nhóm "Cần xử lý trước"), không hiện "Quá hạn". Đây là giả định số 1 của Leader ở `ARCHITECTURE.md` mục 17.10; mã làm đúng giả định đó |
| Kế hoạch chỉ có số, ngày mà không có bản PDF thì không được tính hoàn thành | **Đạt** | CHUNG-01 chỉ có văn bản không tệp: tình trạng "Thiếu bản kế hoạch", đếm riêng, không gộp vào "Quá hạn"; gửi xác nhận bị máy chủ từ chối `409 INVALID_STATE` với đúng câu của kiến trúc; Phòng 2 không xác nhận được (`tests/dot2-tinh-trang.test.ts`, `tests/dot2-viec.test.ts`). Trên trình duyệt (Xã Mẫu 02): bấm "Gửi Phòng 2 xác nhận" thì không mở hộp hỏi, không gửi yêu cầu nào, hiện đúng câu "Chưa có bản PDF của kế hoạch nên chưa gửi xác nhận được. Tải bản PDF lên, hoặc đánh dấu 'Gửi theo đường văn bản mật' nếu kế hoạch là văn bản mật." Kế hoạch mật: chỉ dấu "Gửi theo đường văn bản mật", Phòng 2 phải tích "Đã nhận bản theo đường văn bản mật" mới xác nhận được |

## Đ2.3. Phát hiện

| Mã | Mức | Tệp, dòng | Tóm tắt | Người sửa |
|---|---|---|---|---|
| D4-01 | Thấp | `src/components/viec/minh-chung-viec.tsx:38-46`, `:161`; `app/lib/api-client.ts:176-193` | Nút "Tải tệp về" dùng liên kết thường, không dùng `fetch` → `blob` như kiến trúc quy định; khi hết phiên hoặc tệp mất thì không có câu báo nào | `frontend` |
| D4-02 | Thấp | `src/components/viec/cap-nhat-viec.tsx`; `src/pages/viec-cua-don-vi.tsx` (hàm `onTaiLai`); `src/components/viec/minh-chung-viec.tsx` | Sau lỗi 409, "Tải lại dữ liệu" nạp bản mới nhưng giữ nội dung đang sửa và giữ câu báo; bấm "Lưu" lần nữa thì ghi đè thay đổi của phiên kia | `frontend` |
| D4-03 | Thấp | `docs/HUONG-DAN-DUNG-THU-DOT-2.md:151`, `:211`, `:182`, `:122`, `:103`, `:154`, `:214`, `:197`, `:143`, `:10` | Bảy chỗ hướng dẫn tự thử không khớp màn hình; ba chỗ làm bước thử không làm theo được | `ops-docs` |
| INFO-27 | INFO | `ARCHITECTURE.md` mục 17.10 điểm 1; `src/core/viec.ts` | Việc chưa khai mà đã qua hạn hiện "Chưa có số liệu", không hiện "Quá hạn": cần người dùng xác nhận | Leader |
| INFO-28 | INFO | `src/components/viec/cap-nhat-viec.tsx`; `src/components/viec/thao-tac-tham-dinh.tsx` | Câu cảnh báo của đặc tả mục 12 có cạnh nút chọn tệp và trong khối thêm minh chứng, không có cạnh bốn ô viết còn lại | Leader, `frontend` |
| INFO-29 | INFO | `ARCHITECTURE.md` mục 17.5 (dòng "Lý do hủy xác nhận không lưu...") | Lý do hủy xác nhận bắt buộc nhập nhưng không lưu ở đâu | Leader |
| INFO-30 | INFO | xem chi tiết | Năm điểm nhỏ về giao diện | `frontend`, `ui-layout` |
| INFO-31 | INFO | `src/models/duong-dan.ts:40`; `src/services/tep-service.ts`; `src/api/routes/tep.ts` | Bốn giới hạn đã biết của kho tệp | `core-lead`, `backend` |
| INFO-32 | INFO | `src/api/server.ts`; `src/models/migration.ts` | Ba điểm nhỏ khi khởi động | `backend` |
| INFO-33 | INFO | `src/hooks/use-ban-nhap.ts`; `src/hooks/use-het-phien.ts`; `src/api/routes/dot-2.ts` | Hai điểm nhỏ về bản nháp | `frontend`, `backend` |
| INFO-34 | INFO | `docs/HUONG-DAN-CAP-NHAT.md:50-53`; `cai-dat.bat:13` | Hướng dẫn cập nhật không nói bước cài thư viện có cần mạng hay không | `ops-docs` |
| INFO-35 | INFO | `src/services/viec-service.ts:72-92`; `app/lib/api-client.ts:233`; `src/core/permissions.ts:41-43` | Ba điểm chỉ thấy khi đọc mã, chưa tái hiện được bằng thao tác thật | `core-lead`, `frontend` |

### D4-01 (Thấp, `frontend`): nút "Tải tệp về" không đi qua lớp gọi API chung

- **Quy định:** `ARCHITECTURE.md` mục 17.6: tải tệp về bằng `fetch` → `blob` → liên kết tạm (như phiếu giao); mục 17.11 điểm 10: mọi chỗ ngoài việc tải tệp lên vẫn dùng `fetch` qua `api-client`.
- **Thực tế:** hàm `taiVe()` ở `src/components/viec/minh-chung-viec.tsx:38-46` tạo một liên kết `<a href="/api/tep/<id>" download>` rồi bấm. Hàm tải bằng `blob` đã có sẵn ở `app/lib/api-client.ts` (`api.taiTep`) nhưng chỉ nhận lệnh POST.
- **Tái hiện** (Chromium, bản dựng thật): đăng nhập Phòng 2, mở hồ sơ một đơn vị có tệp, xóa phiên ở máy chủ (hoặc chờ hết phiên), bấm "Tải tệp về". Trình duyệt tạo một lượt tải về mang tên dạng `<id>.json` rồi hỏng; trang đứng yên, không chuyển về trang Đăng nhập, không có câu báo. Tương tự khi tệp đã mất trên đĩa: câu "Tệp không còn trong kho. Báo quản trị." của máy chủ không bao giờ tới được người dùng.
- **Tác động:** không ảnh hưởng bảo mật (máy chủ vẫn kiểm phiên và phạm vi; tệp trả về luôn là tệp đính kèm, có `nosniff` và CSP `sandbox`). Người dùng không biết vì sao không tải được. Khi còn phiên và tệp còn, nút chạy đúng: tệp tải về đúng từng byte, đúng tên.
- **Đề nghị sửa:** thêm vào `api-client` một hàm tải `blob` bằng lệnh GET (dùng chung phần đọc `Content-Disposition` và xử lý 401, 404 sẵn có) rồi gọi hàm đó trong `taiVe()`. Sửa xong thử lại hai trường hợp trên.

### D4-02 (Thấp, `frontend`): "Tải lại dữ liệu" sau lỗi 409 không bỏ nội dung đang sửa

- **Tái hiện** (Chromium, bản dựng thật, hai phiên cùng một tài khoản đơn vị, cùng một việc):
  1. Phiên A và phiên B cùng mở một việc đang "Chưa làm".
  2. Phiên A chọn "Đang làm", bấm "Lưu": máy chủ ghi `DANG_LAM`, `phienBan` lên 2.
  3. Phiên B (vẫn thấy "Chưa làm") bấm "Lưu": máy chủ trả `409 CONFLICT`, trang hiện đúng câu "Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại." kèm nút "Tải lại dữ liệu".
  4. Phiên B bấm "Tải lại dữ liệu": trang gọi lại API (nhận `phienBan` 2) nhưng các ô vẫn giữ giá trị cũ của phiên B, câu báo 409 và nút vẫn còn.
  5. Phiên B bấm "Lưu" lần nữa: máy chủ nhận (vì `phienBan` nay khớp) và ghi `CHUA_LAM`, `phienBan` 3. Thay đổi của phiên A mất mà phiên B chưa hề thấy nó.
- **Nguyên nhân:** `CapNhatViec` hiện `bieu = daSua ? f : banDau`; `onTaiLai` ở `src/pages/viec-cua-don-vi.tsx` chỉ gọi lại truy vấn, không đặt lại `daSua` và không xóa lỗi. Trang Số liệu nền làm đúng (`taiLaiHet()` ở `src/pages/so-lieu-nen.tsx` xóa lỗi, bỏ nội dung đang sửa rồi mới nạp lại).
- **Tác động:** chỉ trong phạm vi một đơn vị (mỗi đơn vị một tài khoản), chỉ với nội dung chưa gửi Phòng 2; máy chủ vẫn chặn đúng (409 ở bước 3). Không phải lỗ hổng phân quyền. Tải lại cả trang bằng trình duyệt (đúng như câu báo nói) thì không gặp.
- **Đề nghị sửa:** khi bấm "Tải lại dữ liệu" ở khối cập nhật việc và khối minh chứng: bỏ nội dung đang sửa (`setDaSua(false)`), xóa lỗi (`ghi.xoaLoi()`), rồi mới nạp lại, như trang Số liệu nền đã làm.

### D4-03 (Thấp, `ops-docs`): hướng dẫn tự thử đợt 2 có bảy chỗ không khớp màn hình

Người kiểm đi lại cả mười ba bài của `docs/HUONG-DAN-DUNG-THU-DOT-2.md` trên một cơ sở dữ liệu mới nạp dữ liệu mẫu, bằng Chromium, đúng từng bước và từng nhãn như tài liệu viết (bản tài liệu đọc lúc 13:28 đến 13:44 giờ UTC ngày 29/12/2026; mã băm ở mục Đ2.11). Bảng tình trạng ban đầu ở Phần A và phần lớn các bước đều khớp. Bảy chỗ không khớp:

| Số | Dòng | Tài liệu viết | Thực tế đo được | Hậu quả với người thử |
|---|---|---|---|---|
| 1 | `:151` (Bài 8 bước 1), `:211` (Bài 13 bước 2) | Chọn "Hoàn thành", nhập ngày, bấm **Lưu**; hiện "Đã lưu tình trạng." | Khi đã chọn "Hoàn thành" thì **không có nút "Lưu"**; chỉ có "Gửi Phòng 2 xác nhận" (nút "Lưu" chỉ có khi chọn "Chưa làm" hoặc "Đang làm") | Không làm được bước này. Bước kế tiếp (gửi) vẫn làm được |
| 2 | `:182` (Bài 10 bước 5) | Gõ `/viec-cua-don-vi/999`: "Không báo lỗi" | Trang vẫn là "Việc của đơn vị" của chính đơn vị, nhưng cuối danh sách có khối "Không tải được dữ liệu. Không tìm thấy việc này." kèm nút "Thử lại" | Người thử thấy câu lỗi, dễ đánh dấu "chưa đạt" dù hệ thống chặn đúng |
| 3 | `:122` (Bài 6 bước 6) | Xóa hết ô số tiền, bấm "Gửi số liệu nền": trong khung có câu "Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0." | Câu đó chỉ hiện sau khi bấm **"Lưu nháp"** (khung "Kiểm tra trước khi gửi" tính trên dữ liệu đã lưu). Chỉ xóa ô thì khung không đổi | Làm đúng như viết thì không thấy câu |
| 4 | `:103` (Bài 5 bước 4) | Bấm "Hồ sơ đơn vị", bấm "Cơ quan Mẫu D"; bấm "Hủy xác nhận" thì "mở ô Lý do hủy xác nhận" | Danh sách có 23 đơn vị, 20 đơn vị mỗi trang; Cơ quan Mẫu D ở trang 2 (phải bấm "Sau" hoặc gõ vào ô "Tìm theo tên đơn vị"). Ô "Lý do hủy xác nhận (bắt buộc)" hiện sẵn từ trước khi bấm | Phải tự tìm đơn vị |
| 5 | `:154` (Bài 8 bước 4), `:214` (Bài 13 bước 5) | Không tích ô, bấm "Xác nhận" "rồi bấm Xác nhận trong hộp hỏi" | Khi chưa tích ô thì **không có hộp hỏi**; câu báo hiện ngay, không lệnh nào được gửi | Kết quả cuối giống tài liệu; chỉ thừa một thao tác |
| 6 | `:197` (Bài 12 bước 2) | "Đặt mật khẩu mới rồi đăng nhập lại" | Đổi mật khẩu xong thì vào thẳng hệ thống, không phải đăng nhập lại | Không đáng kể |
| 7 | `:143` (ghi chú Bài 7) | "Tên tệp tải về do máy chủ đặt. Tên gốc người dùng đặt chỉ để hiển thị." | Tệp tải về mang tên gốc đã làm sạch (ví dụ `tep-minh-hoa.pdf`); tên do máy chủ đặt là tên tệp trong kho, người dùng không thấy | Không đáng kể |

- Dòng `:10` viết "Các bước dưới đây đã được đi lại trên máy chủ thử và trình duyệt." Với các chỗ số 1, 2, 3 thì câu này chưa đúng.
- **Đề nghị sửa:** sửa bảy chỗ theo cột "Thực tế đo được"; riêng chỗ số 1 bỏ thao tác "bấm Lưu" và dòng "Đã lưu tình trạng." ở hai bài. Sửa xong đi lại Bài 5, 6, 8, 10, 13.
- Các tài liệu còn lại (`docs/HUONG-DAN-CAP-NHAT.md`, phần đổi của `docs/HUONG-DAN-CAI-DAT.md`, `README.md`, `.env.example`, `mocks/README.md`): khớp hành vi đo được, không có mật khẩu, lời nói về các đợt sau khớp bảng đợt của đặc tả mục 15 (mục Đ2.8).

### Ghi chú INFO (không tính vào kết luận)

- **INFO-27 (Leader hỏi người dùng).** Đặc tả mục 8 viết "Quá hạn" do hệ thống tự gắn khi đã qua thời hạn mà chưa hoàn thành. Mã (theo giả định số 1 ở `ARCHITECTURE.md` mục 17.10) chỉ gắn "Quá hạn" cho việc đã khai "Chưa làm" hoặc "Đang làm"; việc chưa khai gì thì hiện "Chưa có số liệu" dù đã qua hạn, và vẫn xếp ở nhóm "Cần xử lý trước". Đã đo: Cơ quan Mẫu A có CHUNG-03 (hạn 30/09/2026) chưa khai, API trả `CHUA_CO_SO_LIEU`. Hai cách hiểu đều có cơ sở (đặc tả mục 5.3 đếm "chưa có số liệu" thành nhóm riêng), nên cần người dùng quyết.
- **INFO-28 (Leader, `frontend`).** Câu "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo." hiện đúng nguyên văn cạnh nút "Chọn tệp PDF" và trong khối "Thêm minh chứng" (đúng `ARCHITECTURE.md` mục 17.3.8). Câu này **không** hiện cạnh bốn ô viết khác của đợt 2: "Lý do chậm", "Lý do không phát sinh", "Ý kiến trả lại", "Lý do hủy xác nhận". Đặc tả mục 12 yêu cầu câu cảnh báo ở các ô viết; Leader cân nhắc có thêm hay không.
- **INFO-29 (Leader hỏi người dùng).** Ô "Lý do hủy xác nhận (bắt buộc)" bắt Phòng 2 phải gõ, nhưng theo `ARCHITECTURE.md` mục 17.5 lý do này không lưu vào bảng nghiệp vụ và nhật ký chỉ ghi là có hủy. Đã đo: sau khi hủy, không trang nào hiện lại lý do. Người gõ có thể tưởng lý do được giữ.
- **INFO-30 (`frontend`, `ui-layout`).** Năm điểm nhỏ về giao diện, không ảnh hưởng dữ liệu:
  1. Trang Chờ xác nhận: thẻ chưa chọn có `aria-controls="noi-dung-so-lieu"` trỏ tới một vùng không có trong trang lúc đó.
  2. Hồ sơ của đơn vị nhóm VPTU: mã việc trong bảng "Việc mỗi quý" bị xuống dòng thành "CHUNG-" và "03".
  3. Trang Số liệu nền hiện "Hạn nộp 15/03/2027" mà không có phần "còn N ngày" như mẫu ở `GIAO-DIEN.md` mục 6.
  4. Việc đang chờ xác nhận mà đơn vị khai xong sau hạn có thêm nhãn "! Hoàn thành chậm" kiểu cảnh báo; bảng nhãn ở `GIAO-DIEN.md` mục 11.2 chỉ có "Hoàn thành chậm" kiểu đạt, không ký hiệu.
  5. Khung "Kiểm tra trước khi gửi" của trang Số liệu nền chỉ tính trên dữ liệu đã lưu; sửa ô mà chưa bấm "Lưu nháp" thì khung chưa đổi (xem D4-03 chỗ số 3).
- **INFO-31 (`core-lead`, `backend`).** Giới hạn đã biết của kho tệp:
  1. `THU_MUC_TEP` chỉ bị từ chối khi nằm trong sáu thư mục `dist`, `public`, `src`, `app`, `node_modules`, `prisma`. Đặt trong `tests`, `mocks`, `docs`, `scripts` hay ở gốc `nq04` vẫn được nhận, và liên kết tượng trưng không được phân giải. Các thư mục này không được phục vụ tĩnh nên không lộ tệp; rủi ro chỉ là tệp minh chứng nằm lẫn trong kho mã.
  2. Cả hệ thống nhận tối đa bốn lượt tải lên cùng lúc, mỗi lượt có thể kéo dài tới 5 phút. Bốn tài khoản cố ý gửi thật chậm có thể làm các đơn vị khác nhận câu 429 trong thời gian đó (chỉ ảnh hưởng việc tải tệp).
  3. Lệnh tải lên bị từ chối sau khi đã bắt đầu nhận thân vẫn đọc bỏ phần thân còn lại (tối đa 20 MB) trước khi trả lời.
  4. Kho chỉ kiểm vỏ PDF (mở đầu `%PDF-`, có `%%EOF` trong 1.024 byte cuối), không quét nội dung. Một tệp PDF có nhúng HTML hay script vẫn được nhận; khi trả về, tệp luôn là tệp đính kèm, có `nosniff` và CSP `sandbox` nên không chạy được trong trang (có test). Đúng giả định số 10 ở mục 17.10.
- **INFO-32 (`backend`).** Khi khởi động: (1) `DATABASE_URL` trỏ tới một tệp chưa có thì một tệp cơ sở dữ liệu rỗng được tạo trước khi máy chủ từ chối chạy; (2) cơ sở dữ liệu có thêm một migration mà mã không biết (bản mã cũ hơn dữ liệu) vẫn khởi động bình thường; (3) khi không có tệp tạm nào để dọn thì không có dòng nhật ký kỹ thuật nào nói đã dọn.
- **INFO-33 (`frontend`, `backend`).** Bản nháp: (1) nội dung gõ trong khoảng dưới 20 giây cuối trước khi máy ngủ hoặc hết phiên có thể chưa kịp tự lưu, trong khi câu báo hết phiên vẫn nói nội dung đã được lưu nháp; (2) tài khoản không phải Đơn vị cũng lưu được bản nháp khóa `so-lieu-nen` của chính mình (vô hại: bản nháp chỉ thuộc tài khoản đã gửi, có trần kích thước và số lượng).
- **INFO-34 (`ops-docs`).** `cai-dat.bat` bước 1 chạy `npm ci`, tức cài lại toàn bộ thư viện. `docs/HUONG-DAN-CAP-NHAT.md` Bước 4 không nói máy có cần mạng lúc cập nhật hay không; `README.md` chỉ nói cần mạng một lần khi cài đặt. Người kiểm chưa thử cập nhật trên máy không có mạng.
- **INFO-35 (`core-lead`, `frontend`).** Ba điểm chỉ thấy khi đọc mã; người kiểm chưa tạo được tình huống thật để tái hiện, nên chỉ ghi để các agent cân nhắc:
  1. `src/services/viec-service.ts:72-92`: việc đã khai được đọc lại theo tập việc **hiện tại** của đơn vị. Nếu loại hoặc nhóm riêng của một đơn vị đổi sau khi đơn vị đã khai một việc, việc nằm ngoài tập mới sẽ trả 404 cho cả đơn vị lẫn người của Ban, dù bản ghi và tệp vẫn nằm trong cơ sở dữ liệu và kho tệp.
  2. `app/lib/api-client.ts:233`: khi tải tệp lên bị lỗi, câu báo được đọc qua `new Response(..., { status })`. Với mã trạng thái không được phép có thân (ví dụ 304) hoặc ngoài khoảng 200 đến 599, lệnh này ném lỗi và lượt tải lên không bao giờ báo xong hay hỏng. Máy chủ của hệ thống không trả các mã đó cho lệnh tải tệp; chỉ có thể gặp nếu sau này đặt một máy trung gian ở giữa.
  3. `src/core/permissions.ts:41-43`: `coQuyen()` với tên quyền lạ kiểu `__proto__` ném lỗi thay vì trả `false` như chú thích của hàm. Kết quả vẫn là từ chối; tên quyền chỉ lấy từ cơ sở dữ liệu (kiểu liệt kê), người dùng không đưa vào được.
- **Ghi chú khác, đúng thiết kế, không cần sửa:** máy chủ không kiểm `Referer` (kiểm `X-CSRF-Token`, `Origin`, `Sec-Fetch-Site` theo `ARCHITECTURE.md` mục 6.4); địa chỉ `/api/...` không tồn tại trả 404 cả khi chưa đăng nhập; ô "Cần nộp" của CHUNG-02 khác chữ đặc tả theo mục 17.11 điểm 1; khi khôi phục bản nháp, từng trường được kiểm kiểu nên khóa lạ kiểu `__proto__` không có tác dụng.

## Đ2.4. Test tự động (Việc 1)

| | Số tệp | Số test | Đạt | Hỏng |
|---|---|---|---|---|
| Lúc nhận việc | 22 | 938 | 928 | 10 |
| Hiện tại | 32 | 1.361 | 1.361 | 0 |

**Mười test hỏng lúc nhận việc.** Người kiểm xét từng cái: cả mười đều hỏng vì hợp đồng đổi có chủ ý ở đợt 2, không cái nào vì mã sai. Cách sửa không hạ chuẩn:

| Tệp | Số test | Hợp đồng đổi | Cách sửa test |
|---|---|---|---|
| `tests/du-lieu-mau.test.ts` | 1 | Kết quả nạp có thêm số việc, số số liệu nền; 23 đơn vị, 8 tài khoản thử | Đổi số kỳ vọng; thêm tệp `tests/dot2-du-lieu-mau.test.ts` kiểm phần mới |
| `tests/du-lieu-vao.test.ts` | 1 | `src/services/tep-service.ts` được ghi tệp PDF vào kho | Chỉ nới đúng tệp này; mọi tệp khác vẫn bị cấm ghi đĩa |
| `tests/lenh-may-chu.test.ts` | 1 | Cài đặt ghi thêm dòng nhật ký `danh_muc.khoi_tao` | Thêm dòng này vào kỳ vọng |
| `tests/nhat-ky.test.ts` | 2 | Bảng mã hành động nhiều hơn | Kịch bản "mỗi hành động có ít nhất một dòng" chạy đủ hành động mới |
| `tests/phan-quyen.test.ts`, `tests/helpers/bang-endpoint.ts` | 2 | Thêm mọi đường dẫn ở mục 17.5 và quyền ở mục 17.4 | Bảng endpoint và ma trận quyền thêm đủ; tệp này từ 134 lên 275 test |
| `tests/quet-tinh.test.ts` | 3 | `app/lib/api-client.ts` được dùng `XMLHttpRequest` cho đúng việc tải tệp lên; có `.gitattributes` và một tệp PDF mẫu; `.env.example` có ba biến mới | Nới đúng một tệp và kiểm trong tệp đó chỉ gọi cùng nguồn, có `X-CSRF-Token`; ghim mã băm tệp PDF mẫu; thêm ba biến |

**Mười tệp test mới, 231 test:**

| Tệp | Số test | Nội dung |
|---|---|---|
| `tests/dot2-danh-muc.test.ts` | 37 | Danh mục so với đặc tả mục 6; khởi tạo danh mục; tập việc theo loại đơn vị (hàm thuần và qua API) |
| `tests/dot2-tinh-trang.test.ts` | 18 | `daQuaHan()` ở ranh giới ngày; bảng đầy đủ của `tinhTrangViec()`; "Thiếu bản kế hoạch"; quá hạn tự hiện theo đồng hồ |
| `tests/dot2-viec.test.ts` | 43 | Lưu, gửi hoàn thành, gửi không phát sinh; khóa lạc quan `phienBan` và hai yêu cầu cùng lúc; minh chứng; VPTU-01; bảng "Đã nhận bản theo đường văn bản mật" (mục 17.11 điểm 16); xác nhận, trả lại, hủy xác nhận; quy tắc hai người; hàng chờ của Phòng 2 |
| `tests/dot2-tep.test.ts` | 49 | Nhận và từ chối tệp; biên 100 byte và 20 MB; tên tệp lạ; header khi tải về và phạm vi; cổng phiên, CSRF, quyền, đổi mật khẩu trên lệnh thân thô; hạn mức 507 (mỗi đơn vị và toàn kho); ngắt giữa chừng, đồng thời (socket thô trên máy chủ HTTP thật); dọn kho khi khởi động; thư mục cấm |
| `tests/dot2-so-lieu-nen.test.ts` | 23 | Ô trống khác số 0; điều kiện gửi; đơn vị không nhập số; xác nhận, trả lại, hủy; hai người; kỳ khóa hoặc chưa mở |
| `tests/dot2-ban-nhap.test.ts` | 14 | Khóa lạ → 400; việc ngoài đơn vị → 404; tài khoản khác không đọc được; trần kích thước và số lượng |
| `tests/dot2-so-ngay.test.ts` | 21 | "1.234,5" đúng, "1,234.5" sai, số âm, quá ba chữ số thập phân, trần; ngày không có thật; `ngayHaiChuSoTrongChu()` |
| `tests/dot2-pham-vi.test.ts` | 6 | Đơn vị B không đọc, không ghi được gì của đơn vị A; người của Ban xem đúng mức |
| `tests/dot2-khoi-dong.test.ts` | 8 | Cơ sở dữ liệu đợt 1: máy chủ từ chối chạy, đúng câu, mã thoát 1; cài đặt cập nhật, chạy lại không đổi gì; khởi động khi danh mục trống |
| `tests/dot2-du-lieu-mau.test.ts` | 12 | Nạp đủ dữ liệu mẫu đợt 2; nạp lỗi giữa chừng thì hủy cả lượt, kể cả tệp; xóa dữ liệu mẫu xóa hết phần đợt 2 |

192 test còn lại nằm ở các tệp sẵn có được mở rộng (bảng phân quyền trên mọi endpoint cho bốn quyền và người chưa đăng nhập, CSRF và kiểm cùng nguồn trên các lệnh ghi mới, nhật ký, quét tĩnh).

Bộ test chạy từ đầu trên máy sạch, không dùng tệp thật của Ban, không dùng `nq04/du-lieu/`, không để lại tệp trong kho mã; mật khẩu trong test sinh ngẫu nhiên lúc chạy. Trong lúc làm có một test hỏng vì test sai (phép dò số điện thoại bắt nhầm mười chữ số liền nhau trong một mã băm SHA-256 ghim ở test mới); đã sửa ở phía test bằng cách bỏ các chuỗi 64 ký tự hex trước khi dò.

## Đ2.5. Kiểm trên bản dựng thật (Việc 2)

Máy chủ do người kiểm tự dựng từ một bản sao của thư mục `nq04` (dựng trong thư mục tạm ngoài kho mã, nên `nq04/dist` không bị đụng), cổng 3110, `NODE_ENV=production`; `DATABASE_URL` và `THU_MUC_TEP` đều trỏ vào thư mục tạm. Cài đặt và nạp dữ liệu mẫu bằng chính hai lệnh `cai-dat` và `du-lieu-mau`: 14 nhóm, 79 nhiệm vụ; 23 đơn vị mẫu, 25 tài khoản mẫu, 35 việc, 19 minh chứng, 7 tệp, 4 số liệu nền; 8 tài khoản thử. Thư mục `nq04/du-lieu/` trống trước và sau khi kiểm. Trình duyệt: Chromium qua Playwright.

### Đ2.5.1. Header và khi chưa đăng nhập

- Header trên mọi phản hồi: CSP `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Cache-Control: no-store` trên API; không có `X-Powered-By`. Cookie phiên: `HttpOnly`, `SameSite=Strict`.
- 28 lệnh gọi tới các đường dẫn của đợt 2 khi chưa đăng nhập: cả 28 trả `401 UNAUTHENTICATED`.
- 15 đường dẫn thử lấy tệp tĩnh hoặc thoát thư mục (tệp cơ sở dữ liệu, `package.json`, lược đồ Prisma, tệp PDF mẫu, đường dẫn có `..` mã hóa): đều 404, 401 hoặc trang vỏ của ứng dụng; không lộ cơ sở dữ liệu, tệp PDF hay mã nguồn.
- Trên trình duyệt: sáu địa chỉ của đợt 2 khi chưa đăng nhập đều chuyển về trang Đăng nhập, không lộ nội dung.

### Đ2.5.2. Phân quyền và phạm vi đơn vị (IDOR)

17 phép thử, đạt cả 17:

- Tệp của đơn vị A: đơn vị khác và Quản trị nhận 404, thân phản hồi giống từng byte với trường hợp mã tệp không tồn tại; đơn vị chủ tệp, Phòng 2 và Lãnh đạo nhận 200.
- Đơn vị khác gắn tệp vào hoặc xóa minh chứng của đơn vị A: 404, không có tệp mới trong kho.
- Đơn vị khác đọc việc hoặc số liệu nền của đơn vị A qua đường dẫn của Ban: 403; đọc hồ sơ đơn vị A: 404.
- Đơn vị, Quản trị, Lãnh đạo gọi lệnh thẩm định: 403. Quản trị đọc việc, số liệu nền, hàng chờ: 403. Phòng 2 và Lãnh đạo sửa nội dung của đơn vị: 403.
- Việc ngoài tập của đơn vị (BTC-01, VPTU-01, CHUNG-04 với một xã): đọc, ghi, tải tệp, lưu nháp, gửi đều 404.
- Chèn `donViId` vào thân hoặc chuỗi truy vấn: 400.
- Bản nháp: tài khoản khác không đọc, không ghi, không xóa được.
- Không có header CORS nào trên phản hồi của lệnh dò trước.
- Trên trình duyệt, gõ thẳng địa chỉ ngoài quyền với cả bốn quyền: trang "Không có quyền" hoặc "Không tìm thấy trang", không có nội dung; thanh mục đúng quyền (Lãnh đạo không có "Chờ xác nhận"; Quản trị không có mục nào về việc và số liệu; hồ sơ đơn vị dưới quyền Quản trị chỉ có phần thông tin đơn vị).

### Đ2.5.3. CSRF và kiểm cùng nguồn

10 lệnh ghi mới (gồm cả hai lệnh tải tệp thân thô) × 13 kiểu giả mạo (thiếu mã, sai mã, mã của phiên khác, `Origin` lạ, `Origin` rỗng kiểu `null`, `Sec-Fetch-Site` khác `same-origin`, đổi phương thức, đổi kiểu nội dung và các tổ hợp) = 130 yêu cầu: **cả 130 trả `403 CSRF_INVALID`**; trạng thái dữ liệu không đổi, không có tệp nào xuống đĩa.

### Đ2.5.4. XSS lưu trữ

Gieo chuỗi tấn công (thẻ `<script>`, `<img onerror>`, `<svg onload>`, thuộc tính sự kiện, liên kết `javascript:`) vào mọi ô chữ mới: lý do chậm, lý do không phát sinh, số văn bản, trích yếu, ý kiến trả lại (việc và số liệu nền), lý do hủy xác nhận, hai tên tệp `X-Ten-Tep` thù địch, nội dung và khóa bản nháp. Mở 21 trang với cả bốn quyền:

- Không đoạn mã nào chạy; 0 phần tử `img`, `script`, `svg`, `iframe` hay thuộc tính sự kiện bị chèn; 0 hộp thoại; 0 lỗi trang.
- **0 vi phạm CSP. 0 yêu cầu ra ngoài máy chủ.**
- 8 trang hiện các chuỗi này dưới dạng chữ thường. Tên tệp được làm sạch (bỏ `<`, `>`, `"` và ký tự đảo chiều chữ).
- Bộ nhớ trình duyệt với cả bốn quyền: `localStorage` chỉ có một khóa mốc thời gian hoạt động (13 chữ số); `sessionStorage` trống; không IndexedDB, không Cache, không service worker; `document.cookie` rỗng.
- Tải tệp về: `Content-Type: application/pdf`, `Content-Disposition: attachment` (tên trong dấu nháy luôn là `tep-<id>.pdf`, tên gốc chỉ nằm trong `filename*` đã mã hóa), `nosniff`, `Content-Security-Policy: sandbox; default-src 'none'`, `no-store`.

### Đ2.5.5. Đặc tả mục 12, mục 1 và mục 14

- Câu cảnh báo của mục 12 hiện đúng nguyên văn cạnh nút "Chọn tệp PDF" và trong khối "Thêm minh chứng" (xem INFO-28 về các ô viết còn lại).
- VPTU-01 (người kiểm tự tạo một đơn vị mẫu nhóm này trong cơ sở dữ liệu tạm): không có ô chọn tệp, không có ô số văn bản, ngày, trích yếu; chỉ có nút đánh dấu "Gửi theo đường văn bản mật". Đi hết luồng: đơn vị đánh dấu và gửi; Phòng 2 chưa tích "Đã nhận bản theo đường văn bản mật" thì có câu báo và không xác nhận được; tích rồi thì "Đã xác nhận.", việc thành "Hoàn thành đúng hạn".
- Không trang nào có chữ hay bảng xếp hạng đơn vị (dò chữ trên mọi trang đã mở).
- Dải "Số liệu minh họa" và dòng ở chân trang có trên mọi trang đã đo.
- Số 0 hiện "0"; ô chưa có số hiện "Chưa có số liệu"; số thập phân hiện dấu phẩy ("125,5").

### Đ2.5.6. Bảng rà `GIAO-DIEN.md` mục 19 cho các trang mới

| Điểm | Kết quả đo |
|---|---|
| 1, 2, 3, 4 (dải minh họa, cỡ chữ, chiều cao ô và nút, tràn ngang) | 96 lượt đo: 7 tài khoản (có đơn vị nhóm VPTU và nhóm miễn việc chung) × các trang việc (danh sách, đang sửa, đã chọn "Hoàn thành", chỉ xem), số liệu nền (sửa, xem), chờ xác nhận (hai thẻ và hai trang chi tiết), hồ sơ đơn vị, danh mục nhiệm vụ × 1440, 1024, 390, 320 px. **0 trang tràn ngang, 0 chữ dưới 16 px, 0 ô hay nút dưới 44 px**, dải minh họa có đủ |
| 5 (tương phản) | 10 trang, từ 49 đến 411 đoạn chữ mỗi trang: không cặp chữ và nền nào dưới 4,5:1 (3:1 với chữ lớn) |
| 6 (không gọi ra ngoài) | 0 yêu cầu ra ngoài ở mọi lượt |
| 7 (không xếp hạng) | Đạt (mục Đ2.5.5) |
| 9, 10 (ngày, số) | Không ngày kiểu ISO, không số kiểu "1,234" trên 10 trang. Ngày chưa đủ hai chữ số chỉ có 5 chỗ, đều nằm trong câu nhiệm vụ nguyên văn đặc tả ở trang Danh mục nhiệm vụ (ngoại lệ đã chốt, mục 17.11 điểm 19); dòng thời hạn hiện đủ hai chữ số (điểm 13) |
| 11, 12 (số 0, trạng thái có chữ) | Đạt. Hơn 20 kiểu nhãn gặp trên các trang đợt 2 đều có chữ; nhãn lỗi và cảnh báo có ký hiệu × và ! (xem INFO-30 điểm 4) |
| 15 (câu cảnh báo mục 12) | Đạt ở tệp và khối minh chứng (INFO-28) |
| 16, 17 (lỗi cạnh ô, `aria-invalid`) | Gửi "Hoàn thành" khi thiếu ngày: ô "Ngày xong thực tế" có `aria-invalid` và `aria-describedby` trỏ tới "Ghi ngày xong thực tế."; nhập "-5" vào ô số: "Không nhận số âm."; nhập "1,234.5": "Số chưa đúng dạng. Ví dụ đúng: 1.234,5" |
| 18 (Tab hai chiều, viền tiêu điểm) | Trang việc đang sửa, số liệu nền đang sửa, chờ xác nhận (danh sách và chi tiết), hồ sơ đơn vị, danh mục nhiệm vụ ở 1440, 1024, 390 px: mọi điểm dừng có viền tiêu điểm từ 3 px; không điểm nào bị dải dính đáy che hoàn toàn |
| 19 (nút "Mục" trên điện thoại) | Ở 390 px với hai quyền: Tab tới được nút; Enter mở, tiêu điểm vào mục đầu, Tab không ra khỏi lớp phủ; Esc đóng và trả tiêu điểm về nút; phím cách mở; mọi mục cao từ 44 px; có đủ mục của đợt 2 |
| 20 (in) | Chỉ đo kiểu in của trang hồ sơ đơn vị: chữ đen nền trắng, thanh mục ẩn. Các trang khác chưa đo (mục Đ2.10) |
| 24 (không có trang công khai) | Đạt (mục Đ2.5.1) |
| 25 (phông) | Chỉ hai họ Noto Serif và Source Sans 3; cả hai đã nạp, có đủ dấu tiếng Việt |
| 27, 29 (huy hiệu, bản đồ) | Không ảnh, không `canvas`; ô huy hiệu chỉ có chữ "Chỗ đặt huy hiệu (chờ Ban cung cấp)" |
| 30 (nhãn đúng bảng mục 11) | Khớp, trừ điểm ở INFO-30 mục 4 |

Bàn phím khác: nhóm nút chọn tình trạng có tên "Tình trạng", đổi bằng phím mũi tên; chọn một việc bằng Enter thì tiêu điểm chuyển sang vùng cập nhật; hộp xác nhận mở với tiêu điểm ở nút "Hủy", giữ tiêu điểm trong hộp, Esc đóng và trả tiêu điểm, không gửi gì; các thẻ đổi bằng mũi tên, Home, End và có `aria-selected`.

Các điểm 8, 13, 14, 21, 22, 23, 26, 28 thuộc trang tổng hợp hoặc đã kiểm ở đợt 1 và không đổi ở đợt 2; lượt này không đo lại.

### Đ2.5.7. Các luồng Leader yêu cầu thử lại

| Luồng | Kết quả đo |
|---|---|
| Hết phiên khi đang nhập dở (máy chủ chạy với `SESSION_IDLE_MINUTES=1`) | Sau 20 giây ngừng gõ có dòng "Đã lưu nháp lúc ..."; bản nháp không nằm trong bộ nhớ trình duyệt. Sau 60 giây không thao tác: về trang Đăng nhập với câu "Phiên làm việc đã hết vì không thao tác trong 1 phút. Nội dung đang nhập dở đã được lưu nháp."; cookie cũ nhận 401; bấm nút lùi không thấy lại nội dung; bản nháp nằm ở máy chủ, chưa thành dữ liệu chính thức. Đăng nhập lại: "Đã khôi phục nội dung nhập dở, tự lưu lúc ..."; "Bỏ nội dung nhập dở" trả ô về giá trị đã lưu và xóa bản nháp ở máy chủ |
| VPTU-01 | Đạt (mục Đ2.5.5) |
| Chặn ở trình duyệt trước khi gửi | Tệp không phải `.pdf`: "Chỉ nhận tệp PDF (đuôi .pdf)."; tệp trống: "Tệp đang trống."; quá 20 MB: "Tệp vượt quá 20 MB."; không yêu cầu nào được gửi |
| Tệp giả đuôi `.pdf` | Máy chủ từ chối, trang hiện "Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại." |
| Tải lên chậm | Hiện "Đang tải lên ... Xin chờ.", phần trăm, vùng `aria-live`, nút hủy; hủy thì tệp tạm bị xóa |
| 409 | Đúng câu "Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại." và nút "Tải lại dữ liệu" (xem D4-02) |
| 413 | Phản hồi thật của máy chủ hiện thành "Tệp vượt quá 20 MB." |
| 429 | "Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp." |
| 507 (máy chủ chạy với `TEP_MOI_DON_VI_MB=1`) | "Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính."; tệp không được lưu, không còn tệp tạm |

## Đ2.6. Cập nhật từ bản đợt 1

Người kiểm lấy mã của commit đợt 1 (`a95a81b`) ra một thư mục tạm bằng `git worktree` (không đổi nhánh của kho; đã gỡ sau khi xong), dùng mã đó dựng hai cơ sở dữ liệu:

- **A:** cài đặt rồi nạp dữ liệu mẫu đợt 1: 20 đơn vị, 23 tài khoản, 2 dòng nhật ký.
- **B:** cài đặt rồi nhập tệp Excel thật của Ban qua API của bản đợt 1: xem trước 195 dòng (192 sẽ tạo, 3 không cấp, 0 lỗi), thực hiện tạo 192 đơn vị; 193 tài khoản, 3 dòng nhật ký. Chỉ ghi số đếm; tên thật không được in ra hay ghi vào đâu.

Rồi chạy bản đợt 2 lên từng cơ sở dữ liệu:

| Bước | A (dữ liệu mẫu đợt 1) | B (192 đơn vị thật) |
|---|---|---|
| Khởi động máy chủ đợt 2 khi chưa cập nhật | Mã thoát 1; không in gì ra đầu ra chuẩn; đầu ra lỗi đúng một câu "Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại."; cơ sở dữ liệu không đổi | Như A |
| `npm run cai-dat` lần 1 | "Đã nạp danh mục: 14 nhóm, 79 nhiệm vụ." và "Tài khoản quantri đã có. Không thay đổi gì."; thêm 8 bảng của đợt 2; nhật ký thêm đúng 1 dòng `danh_muc.khoi_tao` | Như A |
| Dữ liệu cũ | `don_vi` 20, `tai_khoan` 23, 2 dòng nhật ký cũ: còn nguyên từng byte (so từng dòng với bản sao chụp trước khi cập nhật) | `don_vi` 192, `tai_khoan` 193, `lo_nhap` 1, `phien_dang_nhap` 1: dấu vân tay của từng bảng trước và sau giống nhau |
| `npm run cai-dat` lần 2 | Không bảng nào đổi | Không bảng nào đổi |
| Toàn vẹn | `integrity_check` đạt; `foreign_key_check` 0 dòng; tệp migration đợt 1 không bị sửa (cùng mã kiểm) | Như A |
| Máy chủ đợt 2 sau cập nhật | Khởi động được. Quản trị đăng nhập bằng mật khẩu đã đặt ở đợt 1. Tài khoản mẫu tạo ở đợt 1 đăng nhập bằng mật khẩu tạm của đợt 1, bị buộc đổi mật khẩu, đổi xong đọc được việc đợt 2. Nạp dữ liệu mẫu đợt 2: "Đã tạo 3 đơn vị mẫu, 3 tài khoản mẫu. Đã có sẵn: 22.", 35 việc, 4 số liệu nền; tổng 23 đơn vị | Khởi động được. Quản trị đăng nhập bằng mật khẩu đợt 1; API báo 192 đơn vị (166 xã, phường; 14 sở, ngành; 12 cơ quan có việc riêng), 193 tài khoản, danh mục 14 nhóm và 79 nhiệm vụ. Tập việc của cả 192 đơn vị tính được (mục Đ2.2) |

Ghi chú: ở lượt đầu với B, lệnh cài đặt trả "Hệ thống đang chạy. Đóng cửa sổ chay.bat rồi chạy lại." vì máy chủ đợt 1 của người kiểm còn giữ cơ sở dữ liệu; đây là hành vi đúng. Sau khi tắt máy chủ đó, các bước chạy như bảng.

## Đ2.7. Rà tĩnh (Việc 3)

- **Tên thật.** Quét mọi tệp của `nq04/` (trừ `node_modules`, `dist`, mã sinh tự động) với tên của mọi đơn vị trong tệp thật (cả 195 dòng), phần tên riêng và tên đăng nhập suy ra từ tên: **0 trùng với 166 xã, phường**; không dòng nào của báo cáo này trùng. Các chuỗi trùng còn lại đều là tên cơ quan hoặc cụm từ chung có trong chính câu chữ của đặc tả và trong mã nhóm, tên nhóm, tên việc của danh mục (`prisma/du-lieu-goc/danh-muc-nhiem-vu.json`, `ARCHITECTURE.md`, `GIAO-DIEN.md`, một dòng của hướng dẫn tự thử, tệp mẫu giao diện, test danh mục của người kiểm). Đây là dữ liệu danh mục, được phép theo mục 17.2 và 17.11 điểm 8.
- **Tệp thật và đặc tả.** Không tệp nào trong kho trùng mã băm với tệp Excel thật hay tệp đặc tả; không tệp nào chứa dòng tiêu đề của đặc tả; trong 262 dòng dài của đặc tả, mỗi tệp của kho trùng nhiều nhất 1 dòng (câu trích có chủ ý).
- **Tệp nhị phân.** Chỉ có `mocks/tep-minh-hoa.pdf` (619 byte, một trang, chữ "TEP MINH HOA - KHONG PHAI VAN BAN THAT"; không siêu dữ liệu tác giả, không JavaScript, không hành động mở, không tệp nhúng, không liên kết). Không có tệp cơ sở dữ liệu, `.env`, khóa hay tệp nén.
- **Bí mật.** `tests/bi-mat.test.ts` và `tests/quet-tinh.test.ts` (52 test) đạt; các tệp test mới không có mật khẩu ghi cứng, không có đường dẫn nội bộ. Mật khẩu tạm của dữ liệu mẫu không nằm trong cơ sở dữ liệu ở dạng đọc được (có test).
- **Mẫu mã nguy hiểm.** Không `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `window.open`, `target="_blank"`, `javascript:` trong mã giao diện. `localStorage` chỉ dùng cho mốc thời gian hoạt động. Gọi mạng chỉ ở `app/lib/api-client.ts`. SQL thô chỉ là các câu hằng (PRAGMA và đọc bảng migration). Lệnh hệ thống chỉ có một chỗ ở `scripts/cai-dat.ts` (chạy `prisma migrate deploy`, đối số cố định).
- **Trang mẫu giao diện** (`src/components/ui/_mau/`) không được nối vào bộ định tuyến và không nằm trong bản dựng.
- **Phụ thuộc.** `package.json` và `package-lock.json` không đổi so với bản đợt 1: không có phụ thuộc mới. `npm audit --omit=dev`: **0 lỗ hổng** (đo ngày 29/12/2026).
- **Bốn tệp `.bat`:** không đổi so với bản đợt 1; mọi dòng kết thúc bằng CRLF. **`.gitattributes`** (mới): `*.bat -text` giữ nguyên từng byte, `*.pdf` và các loại nhị phân khác đặt `binary`; `git ls-files --eol` báo bốn tệp `.bat` là CRLF ở cả chỉ mục và thư mục làm việc.

## Đ2.8. Tài liệu (kiểm sau cùng)

Đọc lúc 13:28 đến 13:44 giờ UTC ngày 29/12/2026. Lần sửa cuối của các tệp tài liệu là 12:18 giờ UTC; từ đó đến hết lượt kiểm không tệp nào của kho đổi ngoài tệp test và báo cáo này.

| Tệp | Kết quả |
|---|---|
| `docs/HUONG-DAN-DUNG-THU-DOT-2.md` | Đi lại đủ 13 bài và Phần A trên trình duyệt. Bảng tình trạng ban đầu khớp (đối chiếu mọi dòng của bảng qua giao diện và API). Luồng đặt lại mật khẩu, đổi mật khẩu lần đầu (dưới 10 ký tự bị từ chối), các câu báo đều khớp. **Bảy chỗ không khớp: D4-03.** Không có mật khẩu |
| `docs/HUONG-DAN-CAP-NHAT.md` | Các bước, tên năm bước của `cai-dat.bat`, các dòng chữ của `cai-dat.bat` và `chay.bat`, câu "Cơ sở dữ liệu chưa được cập nhật cho bản mới...", câu "Tài khoản quantri đã có. Không thay đổi gì." đều khớp tệp lệnh và kết quả đo ở mục Đ2.6. Tài liệu tự ghi rõ chưa thử trên Windows thật. Xem INFO-34 |
| `docs/HUONG-DAN-CAI-DAT.md` (phần đổi) | Thư mục `du-lieu` gồm cả `tep`; hai câu báo khi tải tệp; cổng 3004 và 3005: khớp |
| `README.md` | Danh sách "có gì" khớp chức năng đo được; danh sách "chưa có gì" và số đợt khớp bảng ở đặc tả mục 15; Node từ 22.16 khớp `package.json` |
| `.env.example` | Ba biến mới đúng tên, đúng mặc định (`./du-lieu/tep`, 300, 40), đúng sáu thư mục cấm; không có giá trị bí mật |
| `mocks/README.md` | Số đếm 23, 35, 4, tám tài khoản, tham số `--van-nap`, câu về ngày nạp: khớp mã và test (đã thử nạp vào ba ngày khác nhau của năm 2027) |

## Đ2.9. Danh sách kiểm bảo mật của đợt 2 (`ARCHITECTURE.md` mục 17.7)

| Điểm | Kết quả | Nơi có bằng chứng |
|---|---|---|
| 1, 2. Phạm vi đơn vị trên việc, minh chứng, tệp, số liệu nền, bản nháp | Đạt | `tests/dot2-pham-vi.test.ts`, `tests/dot2-tep.test.ts`, `tests/dot2-ban-nhap.test.ts`; mục Đ2.5.2 |
| 3. Tệp: chỉ PDF, trần kích thước, tên lưu ngẫu nhiên, không thành đường dẫn, header khi trả về, hạn mức, ngắt giữa chừng, đồng thời | Đạt | `tests/dot2-tep.test.ts` (49 test); mục Đ2.5.4, Đ2.5.7; INFO-31 |
| 4. Phân quyền trên mọi endpoint, bốn quyền và người chưa đăng nhập | Đạt | `tests/phan-quyen.test.ts` (275 test); mục Đ2.5.1, Đ2.5.2 |
| 5. CSRF và kiểm cùng nguồn trên lệnh ghi mới, kể cả thân thô | Đạt | `tests/phien-csrf.test.ts` (74 test); mục Đ2.5.3 |
| 6. XSS qua ô chữ mới và tên tệp | Đạt | Mục Đ2.5.4 |
| 7. Nhật ký: đủ hành động, không chứa chữ người dùng viết | Đạt | `tests/nhat-ky.test.ts` (28 test), `tests/dot2-du-lieu-mau.test.ts` |
| Quy tắc hai người cho việc và số liệu nền của chính Ban | Đạt | `tests/dot2-viec.test.ts`, `tests/dot2-so-lieu-nen.test.ts`; Bài 8 của hướng dẫn trên trình duyệt |
| Khóa lạc quan | Đạt ở máy chủ; giao diện: D4-02 | `tests/dot2-viec.test.ts` |

## Đ2.10. Những gì CHƯA kiểm chứng

1. **Windows thật.** Bốn tệp `.bat`, đường dẫn kiểu Windows cho `THU_MUC_TEP`, việc chép đè và sao lưu thư mục `du-lieu` khi tệp đang bị giữ, cập nhật trên máy không có mạng: chỉ đọc mã và thử trên Linux.
2. **Hết giờ tải tệp 5 phút:** chỉ đọc mã, chưa chờ đủ thời gian trên máy chủ thật.
3. **Trình duyệt khác Chromium**, trình đọc màn hình thật, điện thoại thật: chưa thử.
4. **In:** chỉ đo kiểu in của trang hồ sơ đơn vị; chưa in ra giấy, chưa đo các trang mới khác.
5. **Tệp PDF thật** do máy quét hay phần mềm văn phòng sinh, tệp có mật khẩu, tệp gần 20 MB qua mạng chậm thật: test dùng tệp PDF tự sinh.
6. **Tải nặng:** 192 đơn vị dùng cùng lúc, kho tệp gần đầy thật (trần toàn kho chỉ thử bằng test với trần nhỏ).
7. **Hàm đo bố cục:** lượt này không chạy riêng phép thử đối chứng (một trang cố ý sai) để chứng minh các hàm đo cỡ chữ, chiều cao nút, tràn ngang báo được lỗi; năm trang đã được xem lại bằng mắt qua ảnh chụp.
8. **Bảng rà mục 19, các điểm 8, 13, 14, 21, 22, 23, 26, 28:** không đo lại ở lượt này.
9. **Đặc tả so với mã ở mức nghiệp vụ sâu** ngoài các mục 3, 4, 6, 8, 12, 13, 14, 15: các giả định ở `ARCHITECTURE.md` mục 17.10 là quyết định của Leader chờ người dùng xác nhận; người kiểm chỉ xác nhận mã làm đúng các giả định đó.
10. **`npm run build` trong chính thư mục `nq04`:** người kiểm không chạy vì lệnh ghi vào `dist/`, ngoài phạm vi được ghi; đã dựng thành công trên một bản sao đầy đủ của thư mục ở nơi tạm và dùng chính bản dựng đó để kiểm.

## Đ2.11. Mã băm các tệp đã kiểm (SHA-256, 12 ký tự đầu)

122 tệp đổi hoặc mới so với bản đợt 1 (commit `a95a81b`), không kể báo cáo này. Tệp không có trong danh sách thì không đổi so với bản đã kiểm ở đợt 1.

```
f3375af90f3f  .env.example
c6b0a87df588  .gitattributes
fbcfbbbd7f8e  ARCHITECTURE.md
02c56c76d3ae  GIAO-DIEN.md
f7045ed1da0b  README.md
dec68767c26e  app/lib/api-client.ts
8f3915a6273a  app/lib/ban-nhap-da-luu.ts
da66017daeaf  app/lib/phien.tsx
44f10462057a  app/router.tsx
015f38913f7a  docs/HUONG-DAN-CAI-DAT.md
866fe4bb8742  docs/HUONG-DAN-CAP-NHAT.md
ea091f7d74ee  docs/HUONG-DAN-DUNG-THU-DOT-2.md
42d552b3b409  mocks/README.md
c63384702315  mocks/don-vi-mau.json
53ecb8a327f0  mocks/so-lieu-nen-mau.json
f9ec45ab930e  mocks/tep-minh-hoa.pdf
c6a08835a703  mocks/viec-mau.json
1bbbed68f7cb  prisma/du-lieu-goc/danh-muc-nhiem-vu.json
d1edb80b7713  prisma/migrations/20261229093406_dot_2/migration.sql
f9fc41714a5d  prisma/schema.prisma
b14a082ff540  scripts/cai-dat.ts
558687f0555a  scripts/du-lieu-mau.ts
7a6bb9054a2f  src/api/app.ts
a721105a76b4  src/api/routes/dot-2.ts
d44f7d833588  src/api/routes/index.ts
6dae3249664f  src/api/routes/tep.ts
ccc45c875634  src/api/server.ts
4a3400e8a4d1  src/auth/context.ts
83517d7c4e92  src/components/chung/chu-nhat-ky.ts
4ad54c32afad  src/components/chung/dung-luong.ts
f28335bb471e  src/components/khung/cong-vao.tsx
9053cb5a1ecf  src/components/khung/khung-ung-dung.tsx
c9a8ce1ef540  src/components/ui/_mau/Dot2Mau.tsx
462eafe64459  src/components/ui/_mau/TrangMau.tsx
b9dc314054ba  src/components/ui/ban-nhap.tsx
db0e175feb73  src/components/ui/bang-du-lieu.tsx
36256bc1850e  src/components/ui/bang-nhiem-vu.tsx
89992c4fe35c  src/components/ui/bo-cuc-hai-cot.tsx
52735144dd39  src/components/ui/dong-cho-xac-nhan.tsx
8286ede85b80  src/components/ui/index.ts
8303055350c3  src/components/ui/khoi-cap-nhat-viec.tsx
6c94bcb6cc80  src/components/ui/kiem-tra-gui.tsx
4cc8646db91e  src/components/ui/minh-chung.tsx
65b28205486c  src/components/ui/nhan-viec.tsx
547535814242  src/components/ui/o-ngay-so.tsx
93fb5a4dbdc1  src/components/ui/thanh-the.tsx
6fcaff8d300a  src/components/ui/viec-danh-sach.tsx
91452c0c3c4e  src/components/viec/ban-so-lieu.tsx
16147129c2e4  src/components/viec/ban-viec.tsx
b23743827b46  src/components/viec/cap-nhat-viec.tsx
801f533fc74f  src/components/viec/hien-viec.tsx
22213c2dd2dd  src/components/viec/ho-so-viec.tsx
87352b19271c  src/components/viec/loi-ghi.tsx
2f23bef0ee7e  src/components/viec/minh-chung-viec.tsx
92c07f11516a  src/components/viec/thao-tac-tham-dinh.tsx
566b9d8a883c  src/controllers/ban-nhap-controller.ts
a47fbb48b670  src/controllers/so-lieu-nen-controller.ts
018eba36052e  src/controllers/tep-controller.ts
189d6ab46682  src/controllers/tham-dinh-controller.ts
c12b532ef879  src/controllers/viec-controller.ts
99fd86315363  src/core/ban-nhap.ts
ca535824fb71  src/core/chuan-hoa.ts
9d25791a202e  src/core/errors.ts
c68291ba8ec9  src/core/kieu.ts
16a184a89b67  src/core/ngay.ts
94280257a576  src/core/nhan.ts
90dbf33025f2  src/core/permissions.ts
560ad8652656  src/core/so.ts
60f51fe031bc  src/core/viec.ts
acd7c30927e1  src/hooks/use-ban-nhap.ts
0c478fe0c42a  src/hooks/use-dem-cho.ts
d3a5c6895513  src/hooks/use-giu-tieu-diem.ts
ff00017888bb  src/hooks/use-trang.ts
a2c1508300cc  src/models/duong-dan.ts
e37abbaa693d  src/models/env.ts
6bbae5009e59  src/models/migration.ts
aa23f01df21c  src/models/repositories/don-vi.ts
e33afe824d50  src/models/repositories/tham-dinh.ts
da8fb47f1a39  src/models/schemas/tham-dinh.ts
1461751671cd  src/models/schemas/viec.ts
6a28a53d828d  src/pages/cho-xac-nhan.tsx
ea6313f9ad52  src/pages/don-vi-chi-tiet.tsx
aab8afad4925  src/pages/nhiem-vu.tsx
d1bc89136c43  src/pages/so-lieu-nen.tsx
1f865e9194e0  src/pages/tong-quan.tsx
fbd3c7d1c3be  src/pages/viec-cua-don-vi.tsx
df854b5c09bf  src/services/ban-nhap-service.ts
9e67103845d6  src/services/danh-muc-service.ts
f52b689032e2  src/services/doc-tep-xlsx-luong.ts
d244fb3c9f03  src/services/don-vi-service.ts
99006e8a8c7f  src/services/du-lieu-mau-service.ts
1e8cda1cddad  src/services/mappers.ts
02a59df7142c  src/services/so-lieu-nen-service.ts
059a411b75f5  src/services/tao-dich-vu.ts
f4b0e943178e  src/services/tep-service.ts
dfffc3accf5c  src/services/viec-service.ts
0832703a6814  src/styles/bang.css
32c6edaeffe8  src/styles/dien-thoai-in.css
05ce04152ecf  src/styles/dot-2.css
381478e329cc  src/styles/index.css
322c6b5df273  src/styles/nut.css
f87cc896ca26  tests/bi-mat.test.ts
b6c93df075f6  tests/dot2-ban-nhap.test.ts
93f58d234836  tests/dot2-danh-muc.test.ts
8ccb871a9f27  tests/dot2-du-lieu-mau.test.ts
941124e15404  tests/dot2-khoi-dong.test.ts
753e0d92b94f  tests/dot2-pham-vi.test.ts
cada3ab4d6d5  tests/dot2-so-lieu-nen.test.ts
9cfc653ae1ea  tests/dot2-so-ngay.test.ts
2e9b6088f35a  tests/dot2-tep.test.ts
387d6a4ec6db  tests/dot2-tinh-trang.test.ts
964df5ee15dc  tests/dot2-viec.test.ts
56dd540090dc  tests/du-lieu-mau.test.ts
efa0a9fc8a7e  tests/du-lieu-vao.test.ts
1cee45194f55  tests/helpers/bang-endpoint.ts
3ab840cc5307  tests/helpers/dot-2.ts
0857786ef85e  tests/lenh-may-chu.test.ts
a6296b997fdb  tests/nhat-ky.test.ts
b5a6a6f64492  tests/phan-quyen.test.ts
ee9964a83fe1  tests/phien-csrf.test.ts
d0e4acae41d8  tests/quet-tinh.test.ts
6b35dcf6503e  tests/setup/moi-truong.ts
```

## Đ2.12. Phạm vi ghi và tiến trình của người kiểm

- **Tệp người kiểm tạo:** `tests/helpers/dot-2.ts`, `tests/dot2-danh-muc.test.ts`, `tests/dot2-tinh-trang.test.ts`, `tests/dot2-viec.test.ts`, `tests/dot2-tep.test.ts`, `tests/dot2-so-lieu-nen.test.ts`, `tests/dot2-ban-nhap.test.ts`, `tests/dot2-so-ngay.test.ts`, `tests/dot2-pham-vi.test.ts`, `tests/dot2-khoi-dong.test.ts`, `tests/dot2-du-lieu-mau.test.ts`.
- **Tệp người kiểm sửa:** `tests/du-lieu-vao.test.ts`, `tests/lenh-may-chu.test.ts`, `tests/helpers/bang-endpoint.ts`, `tests/phan-quyen.test.ts`, `tests/phien-csrf.test.ts`, `tests/du-lieu-mau.test.ts`, `tests/nhat-ky.test.ts`, `tests/quet-tinh.test.ts`, `tests/setup/moi-truong.ts`, `tests/bi-mat.test.ts`, và báo cáo này.
- Người kiểm không sửa mã tính năng, tài liệu, cấu hình; không chạy `git add`, `git commit`, `git push`, không đổi nhánh. Lệnh git duy nhất có ghi là tạo rồi gỡ một `git worktree` tạm cho commit đợt 1 (mục Đ2.6); sau khi gỡ, `git worktree list` chỉ còn thư mục chính.
- Mọi máy chủ người kiểm bật (cổng 3110) đã được tắt theo đúng mã tiến trình; cổng 3110 trống. Mọi thư mục tạm (cơ sở dữ liệu tạm, kho tệp tạm, bản dựng tạm, tệp ghi mật khẩu tạm của bản thử, cơ sở dữ liệu có 192 đơn vị thật) đã xóa. `nq04/du-lieu/` trống; `nq04/dist/` không bị đụng.
- Cổng 3104 (máy chủ thử của Leader): người kiểm không gửi lệnh nào tới ứng dụng ở cổng này; có đúng một lần thử kết nối để xem cổng có đang nghe hay không, và kết nối bị từ chối (không có gì đang nghe lúc đó).
- Ra ngoài mạng: chỉ `npm audit`. Ngoài ra, ở một lượt chạy đầu, tiến trình nền của chính trình duyệt Chrome (bộ cập nhật thành phần, không phải trang của ứng dụng) đã thử một kết nối ra ngoài và bị lớp mạng của môi trường kiểm từ chối; không có dữ liệu của dự án trong kết nối đó, và bộ đếm yêu cầu của trang vẫn là 0 yêu cầu ra ngoài. Từ đó trình duyệt được bật với các cờ tắt hẳn kết nối nền.
- Các mật khẩu tạm của bản thử chỉ nằm trong thư mục tạm đã xóa; không mật khẩu, tên đơn vị thật hay tên đăng nhập thật nào được ghi vào báo cáo này hay vào tệp test.

---

# HỒ SƠ ĐỢT 1 (giữ nguyên văn)

Từ đây trở xuống là báo cáo kiểm toán đợt 1, giữ nguyên từng chữ như khi kết thúc đợt 1. Các số và dòng trạng thái trong phần này (ví dụ "22 tệp, 931 test") là của thời điểm đó; kết quả hiện hành xem ở phần Đợt 2 phía trên.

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
