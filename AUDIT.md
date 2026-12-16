# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `PASSED`
- **Lần kiểm toán:** 6 (kiểm chứng độc lập bản sửa INFO-20 theo quyết định `ARCHITECTURE.md` mục 13.E — quyết định 34 và 35. Lần 1 kết thúc ở `1aa16d8` với 4 phát hiện Thấp và 14 test đỏ; lần 2 ở `f9036ea` (SEC-005); lần 3 ở `b26441d` (SEC-006); lần 4 ở `92a0ffb` (SEC-007, 18 test đỏ); lần 5 ở `a209340` — SEC-007 ĐÃ SỬA và phát hiện mới INFO-20, kết luận `PASSED`)
- **Ngày kiểm toán:** 2026-12-16
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** (a) kiểm chứng độc lập bản sửa INFO-20 (quyết định 34 — giới hạn hàng chờ yêu cầu nối ống) bằng phép đo của riêng `security-qa`, không dựa vào phép đo Leader đã báo: bất biến "không rò mô tả tệp" cho cả `express.static` và `sendFile`, ngưỡng hoãn 16, đóng kết nối khi vượt, nối ống có đọc nhận đủ đúng thứ tự, không rò bộ nhớ/mô tả tệp theo số yêu cầu dồn và theo số kết nối, không sinh log mức error, không in stderr (kể cả cảnh báo MaxListeners); tìm đường lách ngưỡng; (b) **sửa lại tiền đề về Cách B** (quyết định 35): ứng dụng lắng nghe trên MỌI giao diện mạng khi chạy không dùng Docker, không phải chỉ loopback; (c) hồi quy SEC-006/SEC-007 và header tệp tĩnh/SPA, `Cache-Control`, 404 cho tệp có đuôi không tồn tại — không đổi so với lần 5; (d) đối chiếu tài liệu (`docs/TRIEN_KHAI.md` mục 3.5.1, `README.md`, `.env.example`) với hành vi thật của mã; (e) thêm test hồi quy cho quyết định 34; (f) chạy lại toàn bộ lệnh (≥ 2 lần chạy test toàn bộ).
- **Commit được kiểm toán:** `be36e0b` (nhánh `claude/epic-wozniak-lzdt8u`), HEAD khi kiểm toán. Mã tính năng thay đổi so với `263fb74` (lần 5) chỉ gồm `src/api/app.ts` (+25 dòng: middleware mới trong `mountSpa`, đặt TRƯỚC `express.static`, với `MAX_DEFERRED_PER_CONNECTION = 16` và `WeakMap<Socket, number>`); `ARCHITECTURE.md` thêm mục 13.E; `docs/TRIEN_KHAI.md`, `README.md`, `.env.example` cập nhật tài liệu tường lửa/địa chỉ lắng nghe. `src/api/middleware/*`, prisma, schema, các test cũ không đổi. Cây làm việc khi kết thúc: chỉ có tệp mới `tests/security/spa-pipeline-fd.test.ts` và chính `AUDIT.md`.
- **Lý do `PASSED`:** không còn phát hiện SEC nào mở — SEC-001 … SEC-007 đều ĐÃ SỬA và được kiểm chứng. Toàn bộ **2035 test đạt** (2 lần chạy toàn bộ), `npm run typecheck` và `npm run build` sạch, `npm audit` và `npm audit --omit=dev` đều 0. **INFO-20 đã được sửa theo quyết định 34 cho MỌI đường dẫn tĩnh/SPA thông thường** (đo lại độc lập: 0 mô tả tệp bị giữ sau khi client ngắt, qua cả `express.static` và `sendFile`, mọi kiểu ngắt, `HEAD`/`Range`/tệp lớn; ngưỡng 16 đúng; không rò bộ nhớ theo số yêu cầu dồn hay số kết nối). **Còn một phần sót của INFO-20** (các đường dẫn bắt đầu bằng `/api/` nhưng phân giải qua `..`/`%2F` về một tệp tĩnh LỚN — ví dụ `/api/../assets/<tệp lớn>` — bỏ qua được bộ hoãn nên vẫn rò mô tả tệp khi nối ống + không đọc + ngắt): đây là phần CÒN LẠI của INFO-20, **cùng mức tiếp cận như INFO-20 gốc** (chỉ qua kết nối TCP trực tiếp tới tiến trình Node; reverse proxy không chuyển tiếp pipelining nên không tới được), và trong cấu hình triển khai có trong tài liệu được che chắn bằng tường lửa **bắt buộc** (quyết định 35). Vì không khai thác được bởi người chưa đăng nhập trong một cấu hình triển khai có trong tài liệu (có tường lửa), nó là mục INFO không chặn — nhưng được nêu nổi bật dưới đây để Leader cân nhắc khép kín bất biến của quyết định 34. Không có phát hiện mức Nghiêm trọng/Cao/Trung bình.

---

## 1. Tóm tắt kết quả

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả lần 6 | Lần 5 | Lần 4 | Lần 3 |
|---|---|---|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 37 tệp, **2035 test: 2035 đạt, 0 trượt**; hai lần chạy toàn bộ liên tiếp cùng kết quả (136,83 s và 146,82 s). Không có `skip`/`todo`/`only`. | 36 tệp, 2031 đạt | 35 tệp, 1976/1994 (18 đỏ của SEC-007) | 34 tệp, 1936/1937 |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi. | Sạch | Sạch | Sạch |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công; `dist/server/index.js` 284,6 kB; `dist/client/index.html` 749 byte; asset lớn nhất `AggregationPage-DdFISS-d.js` 445 793 byte. | Thành công; 283,9 kB | Thành công | Thành công |
| `npm audit` | 0 lỗ hổng. | 0 | 0 | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 | 0 | 0 |

Hai lần chạy toàn bộ của lần 6 cho kết quả giống hệt (2035/2035). Không gặp đỏ giả. Phép đo thăm dò INFO-20 ở lần 6 (ma trận mô tả tệp, ngưỡng, bộ nhớ, lách ngưỡng) được làm bằng tệp test tạm trong `tests/security/` (`zz-probe-r6`) rồi XÓA trước khi kết thúc, và bằng các lần chạy bản dựng trên cổng riêng; số liệu nêu ở mục 4 và mục 6. `npm run build` được chạy lúc 11:47 UTC khi cổng 3000 KHÔNG còn phản hồi (máy chủ hồi quy trình duyệt của Leader đã dừng) — đã kiểm bằng `curl` trước khi build.

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt | Lần 5 |
|---|---|---|---:|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, `escapeLike`, chống open redirect, phân loại client hủy `isClientAbort`) | `tests/unit/*.test.ts` (10 tệp) | 775 | 775 | 0 | 775 |
| 2 | Xác thực, phiên, khóa tài khoản | `auth-session` (59), `login-uniformity` (12), `change-password-lockout` (14), `unit-inactive` (11); `lockout-race` (4), `lockout-reservation` (36) | 136 | 136 | 0 | 136 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 | 93 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `authorization-matrix.test.ts` | 265 | 265 | 0 | 265 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `password-change-enforcement.test.ts` | 113 | 113 | 0 | 113 |
| 5 | IDOR & mass assignment | `idor-mass-assignment.test.ts` | 22 | 22 | 0 | 22 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `report-workflow` (44), `period` (34) | 78 | 78 | 0 | 78 |
| 6b | Danh mục: chặn đổi kiểu giá trị (13.17), thông báo kiểm tra dữ liệu (INFO-03) | `indicator-value-type` (10), `validation-messages` (9) | 19 | 19 | 0 | 19 |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `aggregation.test.ts` | 41 | 41 | 0 | 41 |
| 8 | Xuất Excel | `export.test.ts` | 14 | 14 | 0 | 14 |
| 9 | Đầu vào độc hại, tìm kiếm theo nghĩa đen | `malicious-input` (180), `literal-search` (8) | 188 | 188 | 0 | 188 |
| 10 | Header HTTP, lỗi, SPA tĩnh, ngắt kết nối, **nối ống/rò mô tả tệp** | `http-headers` (52), `internal-error` (34), `spa-abort-logging` (25), `server-error-not-swallowed` (30), **`spa-pipeline-fd` (4, MỚI)** | 145 | 145 | 0 | 141 |
| 11 | Nhật ký hệ thống & log HTTP | `audit-log.test.ts` | 90 | 90 | 0 | 90 |
| 12 | Seed và cấu hình môi trường ở production (13.18, 28) | `seed-guard` (8), `env-guard` (12) | 20 | 20 | 0 | 20 |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, lịch sử git, Docker/Compose) | `static-analysis.test.ts` | 36 | 36 | 0 | 36 |
| | **Tổng** | 37 tệp (unit 10, integration 12, security 15) | **2035** | **2035** | **0** | 2031 |

So với lần 5: thêm 1 tệp test và 4 test; không test nào bị xóa, không `skip`/`only`/`todo`, không khẳng định nào bị hạ. Thay đổi trên test ở lần 6:

- `tests/security/spa-pipeline-fd.test.ts` (MỚI, 4 test): chốt HỒI QUY cho quyết định 34 (INFO-20). (A) nối ống 10 yêu cầu + KHÔNG đọc + ngắt (đóng/RST) cho cả `express.static` (`/assets/f0.js`), SPA index (`GET /`) và route SPA `sendFile` → 0 mô tả tệp của thư mục tĩnh bị giữ sau khi ngắt; (B) trong ngưỡng (1/16/17 yêu cầu) nhận ĐỦ phản hồi `200` đúng thứ tự, từ 18/30 yêu cầu máy chủ đóng kết nối không trả phản hồi; (C) 20 đợt × 16 yêu cầu nối ống trên CÙNG một kết nối vẫn chạy (bộ đếm giảm về 0 sau mỗi đợt) → đủ 320 phản hồi, kết nối không bị đóng; (D) một kết nối còn mở chỉ giữ tối đa một mô tả tệp (phản hồi đang tới lượt), khi bắt đầu đọc nhận đủ 16 đúng thứ tự, đóng xong 0 mô tả tệp; tất cả: 0 log mức error, stderr rỗng. Chạy lặp 3 lần đều xanh. Đo mô tả tệp bằng cách đếm liên kết `/proc/self/fd` trỏ vào thư mục tĩnh tạm; tải vừa phải.

### 1.3. Test đang trượt

Không có. Lần 6 không có test cố ý giữ đỏ: INFO-20 đã được sửa theo quyết định 34 cho các đường tĩnh/SPA thông thường nên `spa-pipeline-fd.test.ts` là chốt hồi quy (phải xanh). **Phần sót của INFO-20** (nhánh `/api/..` → tệp tĩnh lớn) là mục INFO không chặn — cùng mức tiếp cận với INFO-20 gốc, được tường lửa bắt buộc che chắn trong cấu hình có trong tài liệu — nên theo ràng buộc "không giữ test đỏ cho mục INFO; test đỏ chỉ dành cho phát hiện chặn còn mở", KHÔNG viết test đỏ cho nó; hành vi được mô tả đầy đủ bằng số đo ở mục 4 để Leader quyết.

### 1.4. Kết quả kiểm chứng các bản sửa

| Phát hiện | Tình trạng | Tóm tắt kiểm chứng độc lập (chi tiết ở mục 4) |
|---|---|---|
| SEC-001 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 6. |
| SEC-002 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 6. |
| SEC-003 | ĐÃ SỬA (lần 2) | Hồi quy vẫn xanh ở lần 6. |
| SEC-004 | ĐÃ SỬA (lần 2) | Giá trị trong lịch sử git vẫn hết hiệu lực; chốt chặn lịch sử giữ ở 2 giá trị đã biết (mục 5.1). |
| SEC-005 | ĐÃ SỬA (lần 3) | Hồi quy (40 test) vẫn xanh; lần 6 không đổi mã xác thực. |
| SEC-006 | ĐÃ SỬA (lần 4) | Chiều "client hủy không sinh log mức error" vẫn đúng; đo lại ở lần 6 cùng INFO-20 (trong tiến trình và trên bản dựng: hơn 17 000 yêu cầu bị ngắt → 0 dòng mức error, 0 byte stderr). |
| SEC-007 | ĐÃ SỬA (lần 5 kiểm chứng; `a209340`, quyết định 32) | Hồi quy vẫn xanh. Đo lại trên bản dựng ở lần 6: mất kết nối THẬT tới PostgreSQL khi client CÒN kết nối → `500` + log mức error (`P1001`); client ngắt kết nối → 0 dòng mức error. |
| **INFO-20** | **ĐÃ SỬA theo quyết định 34 cho đường tĩnh/SPA thông thường; CÒN phần sót (không chặn)** | Đường tĩnh/SPA thông thường: bất biến "không rò mô tả tệp" đạt (đo độc lập, xem mục 4). Phần sót: `/api/..` → tệp tĩnh lớn bỏ qua được bộ hoãn → vẫn rò; cùng mức tiếp cận với INFO-20 gốc (chỉ TCP trực tiếp), tường lửa bắt buộc che chắn. Đề nghị Leader khép kín. |
| INFO-18 | CHẤP NHẬN (31) | Test ghi nhận hành vi vẫn xanh. |
| INFO-19 | CHẤP NHẬN (33) | Giá trị giả 1 ký tự trong lịch sử git, do test kiểm soát; không viết lại lịch sử. |

### 1.5. Kiểm chứng các quyết định trong `ARCHITECTURE.md`

**Mục 13.E (lần 6) — đọc nguyên văn quyết định 34 và 35:**

| Quyết định | Nội dung (tóm) | Kết quả | Test / Bằng chứng |
|---|---|---|---|
| 34 | Sửa tận gốc INFO-20: với GET/HEAD ngoài `/api`, nếu phản hồi còn xếp hàng (`res.socket` null) thì CHƯA mở tệp; chỉ cho đi tiếp khi phản hồi của chính nó tới lượt giữ socket. **Bất biến:** sau khi client ngắt, không mô tả tệp nào của thư mục tĩnh còn bị giữ, kể cả khi nối ống + không đọc + ngắt. **Ràng buộc:** không gắn listener lên socket (tránh cảnh báo MaxListeners ra stderr); không log từ mức error; `/api` không đổi. **Giới hạn hàng chờ:** ≤ 16 yêu cầu hoãn/kết nối, vượt thì đóng kết nối (không phản hồi, không mở tệp, không log error); bộ đếm không giữ tham chiếu mạnh tới socket. | **Đạt một phần — phần lớn đạt; còn sót một nhánh.** Với MỌI đường dẫn tĩnh/SPA thông thường (`/assets/...`, `/`, route SPA, kể cả `HEAD`/`Range`/tệp 6 MB): bất biến đạt — 0 mô tả tệp bị giữ sau ngắt; ngưỡng 16 đúng (17 nhận đủ, 18/30 đóng kết nối 0 phản hồi); bộ đếm WeakMap giảm về 0 sau mỗi đợt (20 đợt × 16 trên một kết nối chạy tốt), không rò theo số kết nối; không log mức error; **0 byte stderr (không có cảnh báo MaxListeners)**; `/api` không đổi. **Phần SÓT:** đường dẫn khớp `/^\/api(?:\/\|$)/i` nhưng phân giải qua `..`/`%2F` về TỆP TĨNH LỚN (ví dụ `/api/../assets/<lớn>`, `/api/..%2Fassets/<lớn>`) bị bộ hoãn bỏ qua (coi là `/api`) nhưng `express.static` vẫn phục vụ → nối ống + không đọc + ngắt vẫn rò mô tả tệp. Xem mục 4 (INFO-20). | `tests/security/spa-pipeline-fd.test.ts` (4); phép đo thăm dò + bản dựng (mục 4) |
| 35 | Tài liệu Cách B (systemd, không Docker) phải nêu rõ: ứng dụng lắng nghe trên MỌI giao diện mạng; chặn cổng ứng dụng bằng tường lửa là **bắt buộc**; lý do: truy cập thẳng bỏ qua HTTPS và (khi `TRUST_PROXY` ≥ 1) cho phép tự đặt `X-Forwarded-For` né giới hạn theo IP (khóa tài khoản vẫn hiệu lực); tùy chọn địa chỉ lắng nghe đưa vào lộ trình. | **Đạt.** Đối chiếu mã: `src/api/server.ts` gọi `app.listen(env.PORT, …)` KHÔNG kèm địa chỉ → Node lắng nghe trên mọi giao diện (IPv4; cả IPv6 khi máy có — môi trường này không có IPv6, đã ghi ở mục 6). `APP_BIND_ADDRESS` chỉ là địa chỉ publish cổng của Docker Compose (`docker-compose.yml`), không tác động khi chạy bằng systemd. `TRUST_PROXY` nạp từ `src/models/env.ts` và áp bằng `app.set('trust proxy', …)`. Tài liệu (`docs/TRIEN_KHAI.md` mục 3.5.1, `README.md`, `.env.example`) mô tả khớp hành vi này. | Đối chiếu tĩnh + đo G0 trên bản dựng (mục 4, mục 5) |

**Mục 13.D (lần 5) / 13.C (lần 4) / 13.B (lần 3) / 13.A (lần 2): giữ để tham chiếu — các test tương ứng vẫn xanh ở lần 6.** Điểm cốt lõi: quyết định 32 (phân loại `isClientAbort` theo mã-trong-danh-sách VÀ `socket.destroyed`, bỏ `syscall === 'write'`, bất biến không treo, đánh đổi được chấp nhận) đã kiểm chứng đầy đủ ở lần 5 — `tests/unit/client-abort.test.ts` (37), `server-error-not-swallowed.test.ts` (30), `spa-abort-logging.test.ts` (25) vẫn xanh; quyết định 30/27/13.14 (client hủy không log error; lỗi hệ tệp thật → `500` + log; phản hồi lỗi gỡ header lưu đệm) vẫn đạt; quyết định 26 (giữ chỗ lượt thử nguyên tử), 28 (từ chối khởi động với giá trị giữ chỗ), 29/31/33 (chấp nhận INFO-14/17/18/19) không đổi.

### 1.6. Rà hồi quy phần mã thay đổi (diff `263fb74..be36e0b`)

Mã tính năng chỉ đổi ở `src/api/app.ts` (middleware hoãn trong `mountSpa`). Câu hỏi rà soát và kết luận:

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Bất biến quyết định 34 (không rò mô tả tệp) có đạt cho đường tĩnh/SPA thông thường, mọi kiểu ngắt? | Có. Ma trận 4 đích × 3 biến thể (GET/HEAD/Range) × 6 kiểu ngắt (đóng/RST/FIN, giữ 150 ms, đọc dở + đóng/RST), mỗi ô 12 kết nối × 10 nối ống (tổng 10 800 yêu cầu, trong tiến trình) → **0 mô tả tệp bị giữ sau 3 s ở MỌI ô**. Trên bản dựng: ma trận tương tự 7 200 yêu cầu → 0 mô tả tệp bị giữ. `HEAD` không mở tệp (0). | mục 4 (INFO-20) |
| Ngưỡng 16 có đúng, có đóng kết nối khi vượt không? | Có. 1/16/17 yêu cầu nối ống (client đọc) → nhận đủ phản hồi `200` đúng thứ tự; 18/30/100 → máy chủ đóng kết nối sau 3–15 ms, 0 phản hồi, chỉ mở 1 tệp (yêu cầu đầu). "Đầu hàng" là tệp lớn không đọc + 16 yêu cầu nữa (tổng hoãn 16) → không bị đóng; +17 → bị đóng. | mục 4 |
| Có đường nào lách ngưỡng/lọt bộ hoãn không? | Có MỘT: đường `/api/..` → tệp tĩnh lớn (phần sót INFO-20, xem khối riêng). Các đường thử khác KHÔNG lách: POST/PUT/OPTIONS tệp tĩnh, `/API/x`, `/Api/../assets` (phân giải về `/assets` rồi được phục vụ như thường — không rò vì đi qua bộ hoãn), đường có thân, HTTP/1.0, tệp không tồn tại, `/api/healthz`, `/api/reports` đều không tạo rò; xen POST và GET tệp cũng bị ngưỡng chặn. | mục 4 |
| Bộ nhớ có phình theo số yêu cầu dồn hay số kết nối không? | Không (xác nhận nhận định của Leader: mức RSS đứng là rác/retained, không phải rò). Ép `global.gc`: dồn 60 kết nối × 2 000 yêu cầu nối ống không đọc trong 20 vòng → heapUsed sau gc đứng ~29–30 MB (trong tiến trình) / ~48 MB (bản dựng), KHÔNG tăng theo vòng; thêm 1 000–2 000 kết nối (1 + 10 hoãn, RST) → heapUsed sau gc vẫn ~30 MB; mô tả tệp = 0. RSS đạt mức bình nguyên (~321 MB trong tiến trình, ~397 MB bản dựng) rồi đứng, không tăng tuyến tính — là bộ nhớ chưa trả HĐH, không phải rò. Máy chủ tự đóng kết nối dồn sau ~0,2–0,6 s. | mục 4 (phần D/G7) |
| Việc đóng do vượt ngưỡng và yêu cầu bị bỏ có sinh log mức error / stderr không? | Không. Trong mọi phép đo (ma trận, ngưỡng, bộ nhớ, bản dựng): 0 dòng log mức ≥ 50, 0 byte stderr, 0 cảnh báo `process.on('warning')` (gồm MaxListeners). Chỉ có log truy cập mức info/warn bình thường. | mục 4 |
| Nối ống có đọc trong ngưỡng, xen kẽ `/api` và tệp tĩnh, có đúng thứ tự không? | Có. Nối ống 14 yêu cầu xen `/assets`, `/api/healthz`, `/`, `HEAD`, `/api/reports` (401), tệp không tồn tại (404), `Range` (206), POST 404, route SPA, `/API/healthz`, `If-None-Match`, tệp 6 MB — nhận đủ 14 phản hồi ĐÚNG THỨ TỰ với đúng mã/`Content-Type`/`Cache-Control`; keep-alive tuần tự 40/40; tệp 6 MB nối ống ×3 nhận đủ 3 × 6 291 456 byte. | mục 4 (phần C/G3) |
| Thay đổi `ARCHITECTURE.md` (13.E) và tài liệu | Không có bí mật; mô tả quyết định 34/35 khớp hành vi đã đo; tài liệu tường lửa/địa chỉ lắng nghe khớp mã. | Rà tĩnh, mục 5 |

### 1.7. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền, IDOR, CSRF, đăng nhập/khóa tài khoản, SQLi, XSS, xuất Excel, đồng thời báo cáo/kỳ, bí mật: giữ nguyên kết luận "an toàn" như lần 5 (các test tương ứng vẫn xanh; lần 6 không đổi mã các vùng này).
- Lỗi & log: lỗi lạ → `500` + log error; 4xx framework → `400` chung không log error; lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log error (SEC-007); client hủy → không log error giả.
- Ngắt kết nối: người chưa đăng nhập không sinh được log mức error bằng kiểu ngắt nào đã thử (đóng/RST/FIN, nối ống trong và vượt ngưỡng), trên tĩnh/SPA/API, trong tiến trình và bản dựng.
- Giải phóng tài nguyên (quyết định 34): yêu cầu đơn lẻ, nối ống có đọc, và **nối ống tệp tĩnh/SPA KHÔNG đọc rồi ngắt (đường thông thường)** đều giải phóng mô tả tệp — INFO-20 đã sửa cho các đường này. **Ngoại lệ còn sót:** nối ống `/api/..` → tệp tĩnh LỚN không đọc rồi ngắt vẫn giữ mô tả tệp — xem INFO-20.

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

(Giữ kết luận "Đạt" cho cả 15 điểm như lần 5 — lần 6 không đổi mã các vùng tương ứng. Điểm 13 "Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500" vẫn Đạt: `error-handler.ts`/`client-abort.ts` không đổi; `internal-error.test.ts` (34), `server-error-not-swallowed.test.ts` (30) vẫn xanh.)

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `tests/unit/password.test.ts` (41). |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `auth-session`, `unit-inactive`. |
| 3 | CSRF theo phiên, so sánh thời gian hằng | Đạt | `csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: khóa, giới hạn theo IP, đồng nhất | Đạt | `lockout-*`, `login-uniformity`, `change-password-lockout`. |
| 5 | Buộc đổi mật khẩu | Đạt | `password-change-enforcement.test.ts` (113). |
| 6 | Phân quyền middleware + phạm vi đơn vị | Đạt | `authorization-matrix.test.ts` (265), `idor-mass-assignment` (22). |
| 7 | Dữ liệu vào: zod strict, 200 KB, Prisma tham số hóa | Đạt | `malicious-input.test.ts` (180), `static-analysis`. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `http-headers.test.ts`. Trình duyệt thật do Leader kiểm. |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `http-headers.test.ts` (52). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server | Đạt | `export.test.ts` (14), `tests/unit/sanitize.test.ts`. |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | `audit-log.test.ts` (90). |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ | Đạt | `static-analysis`, `seed-guard`, `env-guard`. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | Đạt | `error-handler.ts`, `client-abort.ts` (không đổi ở lần 6); `internal-error` (34), `server-error-not-swallowed` (30). |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt | `report-workflow.test.ts`. |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `--omit=dev`: 0. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

Giữ kết luận như lần 5 (SEC-006/SEC-007 đã sửa). Lưu ý cập nhật:

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu. |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên SHA-256; cookie `Secure` + HSTS ở production. TLS do reverse proxy. **Lưu ý triển khai (quyết định 35):** khi chạy không dùng Docker, ứng dụng nghe mọi giao diện; truy cập thẳng cổng ứng dụng bỏ qua HTTPS → tường lửa bắt buộc. |
| A03 Injection | Đạt | SQLi, XSS, formula injection, LIKE đều không khai thác được. |
| A04 Insecure Design | Đạt | Máy trạng thái báo cáo/kỳ chặt; khóa tài khoản nguyên tử. |
| A05 Security Misconfiguration | Đạt | Header, CSP, không CORS, lỗi chung; production từ chối giá trị giữ chỗ. INFO-09 (ghim digest, khuyến nghị). **Địa chỉ lắng nghe/tường lửa:** xem quyết định 35; tài liệu đã cập nhật (mục 3.5.1). |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0; lockfile integrity, chỉ registry npm. |
| A07 Identification and Authentication Failures | Đạt | Phiên, đăng nhập đồng nhất, khóa đúng cả khi song song. |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; chỉ giải tuần tự JSON có zod. |
| A09 Security Logging and Monitoring Failures | Đạt | SEC-006/SEC-007 đã sửa: lỗi hạ tầng (mang mã kết nối) khi client còn kết nối → log mức error + `500`; client hủy không sinh log error giả. Việc đóng kết nối do vượt ngưỡng (quyết định 34) không sinh log error và không in stderr — không làm ồn giám sát. Ghi chú khả dụng: INFO-20 (phần sót, đã giảm thiểu bằng tường lửa + reverse proxy). |
| A10 Server-Side Request Forgery | Không áp dụng | Máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng. |

---

## 4. Danh sách phát hiện

### INFO-20 — Rò mô tả tệp khi client nối ống nhiều yêu cầu tĩnh rồi ngắt (ĐÃ SỬA theo quyết định 34 cho đường thông thường; còn phần sót không chặn)

- **Mức độ:** Thấp (phòng thủ theo chiều sâu / khả dụng)
- **Tình trạng xử lý:** **ĐÃ SỬA theo quyết định 34** cho mọi đường dẫn tĩnh/SPA thông thường (kiểm chứng độc lập, đạt bất biến). **CÒN phần sót** (nhánh `/api/..` → tệp tĩnh lớn) — KHÔNG chặn `PASSED` vì cùng mức tiếp cận với INFO-20 gốc (chỉ qua kết nối TCP trực tiếp tới tiến trình Node, không qua reverse proxy) và trong cấu hình triển khai có trong tài liệu được tường lửa **bắt buộc** che chắn (quyết định 35). Đề nghị Leader khép kín bất biến của quyết định 34.
- **Sub-agent liên quan:** `backend` (nếu quyết định sửa phần sót)
- **Bản sửa đã kiểm (diff `263fb74..be36e0b`, `src/api/app.ts`):** middleware mới trong `mountSpa`, đặt TRƯỚC `express.static`: với GET/HEAD ngoài `/api`, nếu `res.socket` còn null (phản hồi đang xếp hàng) thì tăng bộ đếm `deferredPerConnection` (WeakMap theo socket); nếu > 16 → `sock.destroy()`; ngược lại chờ `res.once('socket')` rồi mới `next()` (lúc đó mới mở tệp) và giảm bộ đếm. Không gắn listener lên socket; dùng WeakMap nên không giữ tham chiếu mạnh.
- **Kiểm chứng — đường tĩnh/SPA thông thường (ĐẠT bất biến), đo độc lập:**
  - *Ma trận mô tả tệp (trong tiến trình, logger thật):* 5 đích (`/assets/a.js` 140 KB, `GET /`, route SPA, `/assets/lon.js` 6 MB, tệp nhỏ) × 3 biến thể (GET, HEAD, GET+Range) × 6 kiểu ngắt (đóng/RST/FIN, giữ 150 ms rồi đóng, đọc dở rồi đóng/RST), mỗi ô 12 kết nối × 10 nối ống = 10 800 yêu cầu → **0 mô tả tệp của thư mục tĩnh bị giữ sau 3 s ở MỌI ô** (xấu nhất sau mỗi ô = 0). `HEAD` mở 0 tệp. Log: chỉ info "request aborted"; **0 dòng mức error, 0 byte stderr, 0 cảnh báo** (`process.on('warning')` rỗng).
  - *Ngưỡng 16 (client đọc):* n = 1/16/17 → nhận đủ n phản hồi `200` ĐÚNG THỨ TỰ, kết nối không bị đóng; n = 18/19/30/100 → máy chủ đóng kết nối sau 3–15 ms, **0 phản hồi**, chỉ mở 1 tệp (yêu cầu đầu không bị hoãn). "Đầu hàng" tệp 6 MB không đọc + (16−5) yêu cầu nữa (tổng hoãn 16) → không bị đóng, khi đọc nhận đủ 17; + đủ 17 → bị đóng, 0 phản hồi.
  - *Bộ đếm giảm lại (không rò theo kết nối):* 20 đợt × 16 yêu cầu nối ống trên CÙNG một kết nối (đọc hết mỗi đợt) → đủ 320 phản hồi `200`, kết nối KHÔNG bị đóng (bộ đếm trở về 0 sau mỗi đợt). 500–2 000 kết nối, mỗi kết nối 5 yêu cầu nối ống đọc hết → 0 mô tả tệp còn giữ.
  - *Tính đúng/thứ tự:* nối ống 14 yêu cầu xen kẽ `/api` và tệp tĩnh trên một kết nối (một lần ghi và ghi cách 2 ms) → đủ 14 phản hồi đúng thứ tự: `/assets` `200`/immutable, `/api/healthz` `200`/no-store, `/` `200`/no-cache, `HEAD` `200` len 0, `/api/reports` `401`, tệp không tồn tại `404` text/plain, `Range` `206` `Content-Range`, POST route lạ `404`, route SPA `200`, `/API/healthz` `200`, `If-None-Match` không khớp `200`, tệp 6 MB đủ 6 291 456 byte; keep-alive tuần tự 40/40 `200`; tệp 6 MB nối ống ×3 đủ 3 bản toàn byte `a`.
  - *Một kết nối còn mở:* 20 kết nối × 10 nối ống tệp 6 MB không đọc → giữ đúng 20 mô tả tệp (mỗi kết nối một — phản hồi đang tới lượt); kết nối KHÁC vẫn được phục vụ `200` trong ~12 ms (không bị treo); kết nối đầu đọc lại → nhận đủ 10 phản hồi; đóng hết → 0 mô tả tệp.
  - *Bộ nhớ (ép `global.gc`):* dồn 60 kết nối × 2 000 yêu cầu nối ống không đọc, 20 vòng → heapUsed sau gc đứng ~29–30 MB (tiến trình) / ~48 MB (bản dựng), KHÔNG tăng theo vòng; máy chủ tự đóng kết nối dồn sau ~0,2–0,6 s; thêm 1 000–2 000 kết nối (1 + 10 hoãn, RST) → heapUsed sau gc vẫn ~30–31 MB, 0 mô tả tệp. RSS đạt bình nguyên rồi đứng (không tuyến tính). **Xác nhận nhận định của Leader: mức RSS đứng là bộ nhớ chưa trả HĐH + rác chờ thu gom, KHÔNG phải rò** (heapUsed sau gc phẳng và thấp; mô tả tệp = 0).
  - *Bản dựng (`NODE_ENV=production`, cổng riêng 39484, CSDL `bnc_test` qua proxy TCP 39485):* ma trận 7 200 yêu cầu → 0 mô tả tệp của `dist/client` bị giữ; ngưỡng 17/18 đúng; nối ống xen kẽ `/api`+tĩnh 9/9 đúng; keep-alive 12/12; 252 kết nối ngắt đủ kiểu (gồm nối ống 6 và 20 vượt ngưỡng) → 0 dòng mức error, 0 stderr, `GET /api/healthz` vẫn `200`.
- **Phần SÓT (chưa đạt bất biến quyết định 34) — đo được, không chặn:**
  - *Hiện tượng:* đường dẫn khớp biểu thức `/^\/api(?:\/|$)/i` trong middleware hoãn (nên bị coi là `/api` và CHO ĐI TIẾP ngay, bỏ qua bộ hoãn) nhưng phân giải qua `..` hoặc `%2F` về một TỆP TĨNH LỚN mà `express.static`/`send` tự chuẩn hóa và phục vụ. Khi nối ống nhiều yêu cầu như vậy + không đọc + ngắt → mô tả tệp vẫn bị giữ (như INFO-20 gốc).
  - *Số đo (trong tiến trình, 10 kết nối × 10 nối ống, không đọc, đóng):* `/api/../assets/lon.js` (6 MB) → 90 mô tả tệp còn giữ sau 3 s và vẫn giữ sau +10 s; `/api/..%2Fassets/lon.js` → 90; `/api/x/../../assets/lon.js` → 90; vượt ngưỡng `/api/../assets/lon.js` (5 × 30) → 145. **Tệp NHỎ không rò** (`/api/../index.html` 749 byte, `/API/../assets/a.js` 140 KB → 0: luồng đọc kết thúc ngay nên mô tả tệp đóng). Yêu cầu ĐƠN (không nối ống) `GET /api/../assets/<tệp>` → `200` + nội dung tệp, `Cache-Control: public, max-age=31536000, immutable` (nghĩa là serve-static THẬT phục vụ, không phải 404).
  - *Bản dựng (10 × 10, tệp lớn nhất 445 KB):* `/api/../assets/<lớn>` đóng ngay → 90; giữ 300 ms rồi đóng → 9; `/API/..%2Fassets/<lớn>` RST → 90; `/api/../index.html` → 0; tổng 189 mô tả tệp sau 15 s. 0 dòng mức error, 0 stderr.
  - *Vì sao chỉ TỆP LỚN:* phản hồi tệp nhỏ gửi xong (luồng đọc `end`) trước khi socket cần backpressure nên mô tả tệp đóng dù phản hồi còn xếp hàng; tệp lớn giữ luồng đọc (chờ socket nhận thêm) → khi kết nối chết, phản hồi xếp hàng không nhận 'close' → mô tả tệp treo. SPA `sendFile` KHÔNG bị (đường `/api/..` không có đuôi vẫn bị chặn bởi cùng biểu thức `/api` ở middleware fallback → trả 404, không mở `index.html`).
- **Mức tiếp cận (vì sao không chặn `PASSED`):** giống hệt INFO-20 gốc — tấn công cần client TỰ nối ống nhiều yêu cầu, KHÔNG đọc, rồi ngắt, gửi THẲNG tới tiến trình Node. Reverse proxy (nginx theo `docs/TRIEN_KHAI.md` mục 4) không chuyển tiếp pipelining tới upstream và ĐỌC trọn phản hồi (giải phóng mô tả tệp), nên dù `%2F` có được proxy chuyển nguyên trạng thì trạng thái "nhiều phản hồi xếp hàng chưa đọc" cũng không xảy ra trên backend. Chỉ reachable khi có kết nối TCP TRỰC TIẾP tới cổng ứng dụng. Trong cấu hình triển khai có trong tài liệu, cổng ứng dụng được che: với Docker, publish trên loopback (`APP_BIND_ADDRESS`); với systemd (Cách B), ứng dụng nghe mọi giao diện nên tường lửa **bắt buộc** chặn cổng (quyết định 35, mục 3.5.1). Do đó người chưa đăng nhập KHÔNG khai thác được trong một cấu hình triển khai có trong tài liệu (có tường lửa) → mục INFO không chặn.
- **Tác hại khi reachable (truy cập thẳng, không có tường lửa — là sai lệch so với tài liệu):** người chưa đăng nhập có thể làm cạn mô tả tệp của tiến trình bằng loạt `/api/../assets/<tệp lớn>` nối ống không đọc rồi ngắt → từ chối dịch vụ. Không lộ thông tin, không ảnh hưởng toàn vẹn dữ liệu.
- **Khuyến nghị để Leader khép kín bất biến quyết định 34 (không bắt buộc cho `PASSED`):**
  1. Trong middleware hoãn, QUYẾT ĐỊNH bỏ qua `/api` theo ĐƯỜNG DẪN ĐÃ CHUẨN HÓA (sau khi phân giải `..`/giải mã `%2F`), hoặc áp bộ hoãn cho MỌI GET/HEAD rồi để `express.static`/fallback tự trả 404 cho đường không phải tệp — khi đó `/api/../assets/<tệp>` cũng đi qua bộ hoãn và không rò. Cần giữ `/api` thật (API router) không bị hoãn.
  2. Hoặc đặt một lớp chặn chung ở tầng máy chủ HTTP (ví dụ `server.maxRequestsPerSocket`, `server.requestTimeout`, `server.headersTimeout`, `server.keepAliveTimeout`) để đóng sớm kết nối lạm dụng — bảo vệ mọi đường, không phụ thuộc biểu thức đường dẫn.
  3. Ghi chú: `express.static`/`mountSpa` được gắn TRƯỚC bộ giới hạn tần suất của `/api`, nên tệp tĩnh không bị giới hạn tần suất; các yêu cầu `/api/..` → tệp tĩnh cũng vậy.
- **Chưa kiểm được:** chưa đo qua reverse proxy thật (nginx) để xác nhận proxy hấp thụ pipelining và xử lý `%2F`; chưa xác định ngưỡng cạn mô tả tệp thực tế với giới hạn mặc định của production (không thực hiện phép tấn công cạn tài nguyên có chủ đích); chưa thử các mitigation ở khuyến nghị (không sửa mã tính năng).

### SEC-007 — Bộ phân loại "client hủy kết nối" nuốt im lặng lỗi phía máy chủ mang mã lỗi kết nối

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 4; bản sửa `a209340`, quyết định 32; kiểm chứng lần 5). Lần 6 không đổi `client-abort.ts`/`error-handler.ts`; hồi quy vẫn xanh.
- **Sub-agent chịu trách nhiệm:** `backend`
- **Đo lại ở lần 6 (bản dựng, proxy TCP cục bộ):** đăng nhập sai khi CSDL bình thường → `401`; khi mất kết nối CSDL THẬT (đóng proxy + RST, client CÒN kết nối) → `500` + log mức error (`P1001` → "Lỗi không xác định"; `request errored` statusCode 500) 2/2; nối lại proxy → `401`. Client ngắt kết nối (252 kết nối đủ kiểu) → 0 dòng mức error, 0 stderr. Khớp kết luận lần 5.
- **Chi tiết đầy đủ:** xem báo cáo lần 5 (chiều i/ii, đánh đổi quyết định 32, `tests/unit/client-abort.test.ts` 37, `server-error-not-swallowed.test.ts` 30, `spa-abort-logging.test.ts` 25).

### SEC-006 — Client hủy kết nối khi tải trang SPA sinh log mức error giả

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 3, kiểm chứng lần 4; đưa vào bản sửa SEC-007 ở lần 5). Vẫn đúng ở lần 6 (hơn 17 000 yêu cầu bị ngắt trong tiến trình + bản dựng → 0 dòng mức error, 0 stderr).
- **Chi tiết:** xem báo cáo lần 3/4/5; test `spa-abort-logging.test.ts`.

### SEC-005 / SEC-004 / SEC-003 / SEC-002 / SEC-001 — đều ĐÃ SỬA

Tình trạng và tóm tắt giữ như báo cáo lần 5 (hồi quy vẫn xanh ở lần 6; lần 6 không đụng các vùng mã tương ứng):

- **SEC-005** (ngưỡng khóa bị vượt bằng loạt song song) — ĐÃ SỬA (quyết định 26; `lockout-race` 4, `lockout-reservation` 36). Trách nhiệm `core-lead`.
- **SEC-004** (mật khẩu CSDL trong lịch sử git) — ĐÃ SỬA bằng vô hiệu giá trị; lịch sử chưa viết lại (cần người dùng đồng ý, force-push). Chốt chặn lịch sử: 2 giá trị đã biết (mục 5.1). Trách nhiệm Leader.
- **SEC-003** (khóa không chặn dò qua đổi mật khẩu) — ĐÃ SỬA (`change-password-lockout` 14). Trách nhiệm `core-lead`.
- **SEC-002** (4xx framework → 500) — ĐÃ SỬA; vế "không nuốt lỗi thật" đã trọn vẹn sau khi sửa SEC-007. Trách nhiệm `backend`.
- **SEC-001** (NUL → 500) — ĐÃ SỬA (13.13; `malicious-input`). Trách nhiệm `backend`.

### Mục "Thông tin" (khuyến nghị cải tiến, không chặn)

Giữ như lần 5; chỉ cập nhật INFO-20. INFO-01…03, 05, 06, 07, 11, 12 (`valueType`), 14, 16 ĐÃ SỬA; INFO-04, 08, 10, 12 (`PATCH`), 13, 15, 17, 18, 19 CHẤP NHẬN; INFO-09 phần ghim digest CÒN LẠI (khuyến nghị).

| Mã | Phụ trách | Vị trí | Nội dung | Tình trạng ở lần 6 |
|---|---|---|---|---|
| INFO-20 | `backend` (nếu sửa phần sót) | Đường phục vụ tệp tĩnh/SPA; `src/api/app.ts` | Rò mô tả tệp khi nối ống nhiều yêu cầu tĩnh không đọc rồi ngắt. | **ĐÃ SỬA theo quyết định 34** cho đường tĩnh/SPA thông thường (đạt bất biến). **CÒN phần sót:** `/api/..` → tệp tĩnh lớn bỏ qua được bộ hoãn (xem khối riêng ở trên). Phần sót không chặn (cùng mức tiếp cận với INFO-20 gốc; tường lửa bắt buộc che chắn trong cấu hình có trong tài liệu). |
| INFO-04/08/10/13/15/17/18 | — | — | (như lần 5) | CHẤP NHẬN. |
| INFO-09 | `ops-docs` | `Dockerfile`, `docker-compose.yml` | Ghim digest image nền. | CÒN LẠI (khuyến nghị; đã quyết định giữ). Phần tăng cường container ĐÃ SỬA. |
| INFO-19 | `security-qa`/Leader | lịch sử git tại `b26441d` | Giá trị giả 1 ký tự ở vị trí mật khẩu trong dữ liệu test. | CHẤP NHẬN (33). HEAD không còn chuỗi đó; chốt chặn lịch sử giữ ở 2. |

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử, bị `.gitignore`/`.dockerignore` loại trừ. Quét mẫu khóa trên tệp đang theo dõi VÀ tệp chưa theo dõi không bị loại trừ: sạch (gồm tệp mới `tests/security/spa-pipeline-fd.test.ts`, không chứa chuỗi kết nối). Lịch sử: 2 giá trị không phải giữ chỗ (SEC-004 đã vô hiệu + giá trị giả INFO-19), cả hai khác mật khẩu đang dùng và bị PostgreSQL từ chối (`28P01`). Lần 6 không thêm chuỗi kết nối nào vào tệp hay lịch sử (chốt chặn số lượng vẫn 2). Tự kiểm "như đã commit": `git add -N` tệp mới → `static-analysis.test.ts` + `env-guard.test.ts` 48/48 → `git reset`. |
| SQL | 8 `$queryRaw` tagged template; không `Unsafe`/`Prisma.raw`/nối chuỗi. Lần 6 không thêm SQL. |
| XSS / client | Không `dangerouslySetInnerHTML`/`innerHTML`/`eval`/`document.write`; không web storage. Lần 6 không đổi mã giao diện. |
| Xác thực | Tham số argon2 đúng; token/mật khẩu tạm CSPRNG; so sánh CSRF thời gian hằng; khóa bằng lệnh ghi có điều kiện. Lần 6 không đổi mã xác thực. |
| Phân quyền theo route | Mọi route có guard quyền; `GET /api/healthz` là route công khai duy nhất. Lần 6 không thêm route. **Lưu ý:** `mountSpa` (gồm nhánh `/api/..` → tệp tĩnh ở INFO-20) đứng TRƯỚC bộ giới hạn tần suất `/api`; phần phục vụ tệp tĩnh không bị giới hạn tần suất. |
| Lỗi & log | Như lần 5 (SEC-006/007 đã sửa). Việc đóng kết nối do vượt ngưỡng quyết định 34 không sinh log mức error, không in stderr, không cảnh báo MaxListeners. Ghi chú khả dụng: INFO-20 (phần sót). |
| Địa chỉ lắng nghe / tường lửa (quyết định 35) | `src/api/server.ts`: `app.listen(env.PORT, …)` KHÔNG kèm địa chỉ → nghe mọi giao diện. `APP_BIND_ADDRESS` chỉ của Docker Compose (`docker-compose.yml` publish `"${APP_BIND_ADDRESS:-127.0.0.1}:${APP_PORT:-3000}:3000"`). `docs/TRIEN_KHAI.md` mục 3.5.1 (tường lửa bắt buộc ở Cách B, ví dụ ufw/iptables/ip6tables ghi rõ CHƯA chạy thử), mục 2.1/4/8/9.2/10, `README.md` (lộ trình), `.env.example` (chú thích `APP_BIND_ADDRESS`): **khớp hành vi mã**; không thấy sai lệch. |
| Seed & vận hành | Không đổi `Dockerfile`, `docker-compose.yml`, `prisma/seed.ts`, `src/models/env.ts`. Phần Docker là rà tĩnh có test, chưa chạy trên Docker thật. |
| Cơ sở dữ liệu | Không migration mới; không đổi schema. |
| Phụ thuộc | `npm audit` 0 (cả hai chế độ); lockfile integrity, chỉ registry npm; không `postinstall`. Lần 6 không đổi phụ thuộc. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

### 5.1. Bộ rà bí mật: quy tắc của phép kiểm lịch sử (giữ từ lần 4/5)

1. Dữ liệu test KHÔNG viết liền chuỗi kết nối có mật khẩu cụ thể, kể cả giả (ghép lúc chạy từ hằng có tên). Tệp mới lần 6 (`spa-pipeline-fd.test.ts`) tuân thủ: không chứa chuỗi kết nối.
2. Phạm vi rà gồm cả tệp CHƯA theo dõi không bị `.gitignore` loại trừ, và tính cả thay đổi chưa commit như lịch sử tương lai.
3. Mỗi giá trị không phải giữ chỗ từng ở vị trí mật khẩu phải KHÁC mật khẩu đang dùng và KHÔNG đăng nhập được CSDL (`28P01`); so "là một phần của nhau" chỉ với giá trị ≥ 4 ký tự; ngắn hơn phải thuộc danh sách giá trị giả đã biết (chữ `x`); chốt chặn số lượng giữ ở 2. Giá trị mới lọt vào làm test đỏ.

**Tự kiểm lần 6 ("như đã commit"):** `git add -N tests/security/spa-pipeline-fd.test.ts` → `static-analysis.test.ts` + `env-guard.test.ts` 48/48 → `git reset`. Không thêm giá trị nào vào lịch sử; chốt chặn vẫn 2.

---

## 6. Giới hạn của đợt kiểm toán

- **Docker thật vẫn chưa được dựng:** Docker daemon không khả dụng; `Dockerfile`/`docker-compose.yml` chỉ rà tĩnh.
- **Không kiểm thử qua HTTPS/reverse proxy thật:** phép thử trên bản dựng dùng HTTP thuần tới thẳng tiến trình Node. Kết luận về mức tiếp cận của INFO-20 (reverse proxy hấp thụ pipelining; xử lý `%2F`) dựa trên hành vi mặc định của nginx (không chuyển tiếp pipelining tới upstream, đọc trọn phản hồi), CHƯA đo qua nginx thật.
- **IPv6:** môi trường kiểm toán KHÔNG có IPv6 — đo G0 cho thấy kết nối tới `[::1]:39484` trả `EAFNOSUPPORT`; kết nối tới `127.0.0.1` và địa chỉ không-loopback của máy đều `200` (xác nhận ứng dụng nghe mọi giao diện IPv4). Vì vậy KHÔNG kiểm chứng được thực tế việc ứng dụng nghe trên IPv6 và các ví dụ `ip6tables` trong tài liệu (bản thân tài liệu cũng ghi "chưa chạy thử").
- **INFO-20 — phần chưa kiểm được:** chưa xác định ngưỡng cạn mô tả tệp thực tế với giới hạn mặc định của production (không thực hiện phép tấn công cạn tài nguyên có chủ đích; tải đo ở mức vừa phải); chưa đo qua reverse proxy thật; chưa thử mitigation (vá biểu thức `/api`, `server.maxRequestsPerSocket`…) vì không sửa mã tính năng.
- **Phép đo bộ nhớ:** dùng `--expose-gc`/`global.gc` để ép thu gom rồi đọc `heapUsed`/RSS; kết luận "không rò" dựa trên heapUsed sau gc phẳng và mô tả tệp = 0 qua nhiều vòng tải vừa phải, không phải phân tích heap-snapshot đầy đủ.
- **Phần do Leader thực hiện, `security-qa` không dựa vào:** số liệu Leader báo (typecheck/build/test 2031/2031 ở lần 5, các phép đo pipelining/bộ nhớ, 980 yêu cầu ngắt) chỉ để đối chiếu; số liệu trong báo cáo này là của `security-qa` tự đo. Phép thử trình duyệt thật của Leader không được lặp lại.
- **Phần `security-qa` tự kiểm:** toàn bộ test trong `tests/` trên `bnc_test` (2 lần chạy toàn bộ: 2035/2035); các phép đo thăm dò bằng tệp test tạm `tests/security/zz-probe-r6.test.ts` (đã XÓA); các lần chạy bản dựng `dist/server/index.js` ở production trên cổng riêng (39484) với `bnc_test` qua proxy TCP cục bộ (39485), có một tiến trình bọc `--expose-gc` chỉ thêm bộ xử lý `SIGUSR2` để ép gc và đọc bộ nhớ (không đổi hành vi ứng dụng) — mọi tiến trình do `security-qa` khởi động đã tự dừng và đã kiểm lại không còn (`pgrep` rỗng). Phép thử không tạo tài khoản/dữ liệu (chỉ cookie phiên không tồn tại; dữ liệu qua `seedWorld`/`resetDb`).
- **Tránh cổng 3000/3001:** `security-qa` không khởi động gì ở các cổng này; chỉ dùng 39484/39485; chỉ dừng tiến trình do chính mình khởi động. `npm run build` chạy lúc 11:47 UTC sau khi `curl` xác nhận cổng 3000 không còn phản hồi (máy chủ hồi quy của Leader đã dừng).
- **Bản sao tạm / commit:** lần 6 KHÔNG tạo commit trong kho dự án, không `git clone`; trạng thái "như đã commit" kiểm bằng `git add -N` rồi `git reset`. Không để lại thay đổi trong chỉ mục git.
- **Dữ liệu:** mọi test chạy trên `bnc_test` với dữ liệu tự tạo, dọn bằng `TRUNCATE … RESTART IDENTITY CASCADE`; không đụng `bnc_dev`; không `prisma migrate reset`/`db:reset`; không đặt `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`.
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` sinh lại sản phẩm không được theo dõi (`dist/`, `prisma/generated/`). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa. `security-qa` không commit, không push; thay đổi của lần 6 trong `tests/` (tệp mới `tests/security/spa-pipeline-fd.test.ts`) và `AUDIT.md` đang ở cây làm việc.
- **Rà soát và test không chứng minh "không còn lỗi":** kết luận chỉ áp dụng cho commit `be36e0b`.
