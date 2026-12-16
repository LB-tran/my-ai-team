# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `PASSED`
- **Lần kiểm toán:** 5 (kiểm chứng độc lập bản sửa SEC-007 theo quyết định `ARCHITECTURE.md` mục 13.D. Lần 1 kết thúc ở commit `1aa16d8` với 4 phát hiện mức Thấp và 14 test đỏ; lần 2 ở `f9036ea` với 1 phát hiện Thấp (SEC-005) và 3 test đỏ; lần 3 ở `b26441d` với 1 phát hiện Thấp (SEC-006) và 1 test đỏ; lần 4 ở `92a0ffb` với 1 phát hiện Thấp (SEC-007) và 18 test đỏ)
- **Ngày kiểm toán:** 2026-12-16
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** (a) kiểm chứng độc lập bản sửa SEC-007 (quyết định 32) theo CẢ HAI chiều, không dựa vào việc 18 test đã xanh: (i) người chưa đăng nhập ngắt kết nối không sinh được log mức error — chú ý các ca mà điều kiện socket mới có thể làm lộ lại (half-close, keep-alive/pipelining, `HEAD`, `Range`, ngắt giữa lúc tải tệp lớn, ngắt khi đang gửi thân); (ii) lỗi máy chủ mang mã kết nối khi client còn kết nối → 500 + log error ở mọi tầng (repository, Prisma/pg thật, xác thực phiên, hệ tệp qua `sendFile` và qua `express.static`), không treo; cùng nhánh `res.headersSent` của callback `sendFile`, việc bỏ quy tắc `syscall === 'write'`, và đánh đổi nêu ở quyết định 32; (b) rà hồi quy phần thay đổi `e0897c0..a209340` và các quyết định liên quan (13.14, 27, 30, 32, 33); (c) chạy lại toàn bộ lệnh kiểm tra (ít nhất 2 lần chạy toàn bộ); (d) bổ sung chốt test cho quyết định 32; (e) đối chiếu lại mục 8 điểm 13 và OWASP A09.
- **Commit được kiểm toán:** `a209340` (nhánh `claude/epic-wozniak-lzdt8u`), HEAD khi kiểm toán. Mã tính năng thay đổi so với `e0897c0` chỉ gồm 2 tệp: `src/api/middleware/client-abort.ts` (viết lại `isClientAbort`) và `src/api/app.ts` (callback `sendFile`); `src/api/middleware/error-handler.ts`, test và tài liệu không đổi; `ARCHITECTURE.md` thêm mục 13.D. Cây làm việc khi kết thúc: chỉ có thay đổi trong `tests/` và chính `AUDIT.md`.
- **Lý do `PASSED`:** không còn phát hiện SEC nào mở — SEC-001 … SEC-007 đều ở tình trạng ĐÃ SỬA và được kiểm chứng; toàn bộ **2031 test đạt** (2 lần chạy toàn bộ), `npm run typecheck` và `npm run build` sạch, `npm audit` và `npm audit --omit=dev` đều 0 lỗ hổng. SEC-007 đã được sửa đúng ở cả hai chiều (đo độc lập, không chỉ dựa vào 18 test đã xanh). Có **một phát hiện mới không chặn, mức Thấp (phòng thủ theo chiều sâu): INFO-20** — rò mô tả tệp khi client nối ống nhiều yêu cầu tĩnh rồi ngắt; là lỗi CÓ TỪ TRƯỚC (đường `express.static`, không đụng mã đã sửa ở vòng này), KHÔNG phải hồi quy của SEC-007, và KHÔNG khai thác được trong tô-pô triển khai chuẩn (sau reverse proxy, cổng ứng dụng chỉ mở trên loopback). INFO-20 được nêu rõ dưới đây và đề nghị Leader ra quyết định; nó không hạ tiêu chuẩn `PASSED` theo đúng tiêu chí ("không nâng mức một điểm chỉ mang tính ghi nhận thành phát hiện chặn"). Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình.

---

## 1. Tóm tắt kết quả

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả lần 5 | Lần 4 | Lần 3 | Lần 2 | Lần 1 |
|---|---|---|---|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 36 tệp, **2031 test: 2031 đạt, 0 trượt**; hai lần chạy toàn bộ liên tiếp cho cùng kết quả (147,99 s và 152,53 s). Không có `skip`/`todo`/`only`. | 35 tệp, 1994 test: 1976 đạt, 18 trượt (gắn SEC-007) | 34 tệp, 1937 test: 1936 đạt, 1 trượt | 31 tệp, 1879 test: 1876 đạt, 3 trượt | 23 tệp, 1625 test: 1611 đạt, 14 trượt |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi. | Sạch | Sạch | Sạch | Sạch |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công; `dist/server/index.js` 283,9 kB. | Thành công; 283,9 kB | Thành công | Thành công | Thành công |
| `npm audit` | 0 lỗ hổng. | 0 | 0 | 0 | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 | 0 | 0 | 0 |

Hai lần chạy toàn bộ của lần 5 cho kết quả giống hệt (2031/2031). Không gặp đỏ giả. Phép đo thăm dò SEC-007 ở lần 5 (các chiều i/ii, đánh đổi, rò mô tả tệp) được làm bằng tệp test tạm trong `tests/security/` rồi xóa hết trước khi kết thúc; số liệu nêu ở mục 4 và mục 6.

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt | Lần 4 | Lần 3 | Lần 2 | Lần 1 |
|---|---|---|---:|---:|---:|---:|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, `escapeLike`, chống open redirect, **phân loại client hủy `isClientAbort`**) | `tests/unit/*.test.ts` (10 tệp) | 775 | 775 | 0 | 738 | 738 | 738 |
| 2 | Xác thực, phiên, khóa tài khoản | `tests/integration/auth-session.test.ts` (59), `login-uniformity.test.ts` (12), `change-password-lockout.test.ts` (14), `unit-inactive.test.ts` (11); `tests/security/lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36) | 136 | 136 | 0 | 136 | 136 | 100 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 | 93 | 93 | 93 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `tests/security/authorization-matrix.test.ts` | 265 | 265 | 0 | 265 | 265 | 265 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `tests/security/password-change-enforcement.test.ts` | 113 | 113 | 0 | 113 | 113 | 113 |
| 5 | IDOR & mass assignment | `tests/security/idor-mass-assignment.test.ts` | 22 | 22 | 0 | 22 | 22 | 22 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `tests/integration/report-workflow.test.ts` (44), `period.test.ts` (34) | 78 | 78 | 0 | 78 | 78 | 78 |
| 6b | Danh mục: chặn đổi kiểu giá trị (13.17), thông báo kiểm tra dữ liệu (INFO-03) | `tests/integration/indicator-value-type.test.ts` (10), `validation-messages.test.ts` (9) | 19 | 19 | 0 | 19 | 19 | 19 |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `tests/integration/aggregation.test.ts` | 41 | 41 | 0 | 41 | 41 | 41 |
| 8 | Xuất Excel | `tests/integration/export.test.ts` | 14 | 14 | 0 | 14 | 14 | 14 |
| 9 | Đầu vào độc hại, tìm kiếm theo nghĩa đen | `tests/security/malicious-input.test.ts` (180), `literal-search.test.ts` (8) | 188 | 188 | 0 | 188 | 188 | 188 |
| 10 | Header HTTP, lỗi, SPA tĩnh, ngắt kết nối, giới hạn tần suất | `tests/security/http-headers.test.ts` (52), `internal-error.test.ts` (34), `spa-abort-logging.test.ts` (25), `server-error-not-swallowed.test.ts` (30) | 141 | 141 | 0 | 123 | 88 | 81 |
| 11 | Nhật ký hệ thống & log HTTP | `tests/integration/audit-log.test.ts` | 90 | 90 | 0 | 90 | 90 | 90 |
| 12 | Seed và cấu hình môi trường ở production (13.18, 28) | `tests/integration/seed-guard.test.ts` (8), `tests/security/env-guard.test.ts` (12) | 20 | 20 | 0 | 20 | 20 | 8 |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, lịch sử git, Docker/Compose) | `tests/security/static-analysis.test.ts` | 36 | 36 | 0 | 36 | 32 | 29 |
| | **Tổng** | 36 tệp (unit 10, integration 12, security 14) | **2031** | **2031** | **0** | 1994 | 1937 | 1625 |

So với lần 4: thêm 1 tệp test và 37 test; 18 test đỏ của SEC-007 nay xanh. Thay đổi trên test ở lần 5:

- `tests/unit/client-abort.test.ts` (MỚI, 37 test): chốt đơn vị cho `isClientAbort` theo quyết định 32 — mã trong danh sách × socket đã hủy/còn sống; mã ngoài danh sách và lỗi không mã luôn `false` dù socket đã hủy; bỏ quy tắc `syscall === 'write'`; ngoại lệ `type === 'request.aborted'` luôn `true` và không cần socket; thiếu `req` → `false`; `req.destroyed` đúng nhưng socket còn sống → `false`; giá trị không phải đối tượng → `false`.
- `tests/security/server-error-not-swallowed.test.ts` (30 test, không đổi số lượng và khẳng định): 18 test của SEC-007 nay XANH; tiêu đề tệp và ba nhóm `(A)/(B)/(C)` được đổi tên thành `[SEC-007 — đã sửa, hồi quy 13.32]` (trước là `[SEC-007]`, cố ý đỏ). Không nới lỏng khẳng định nào.
- Không test nào bị bỏ qua, không `skip`/`only`/`todo`. Không khẳng định nào bị hạ.

### 1.3. Test đang trượt

Không có. Lần 5 không còn test nào cố ý giữ đỏ: SEC-007 đã sửa nên nhóm `[SEC-007 — đã sửa, hồi quy 13.32]` là chốt hồi quy (phải xanh). Phát hiện mới INFO-20 là mục ghi nhận không chặn, không reachable trong tô-pô chuẩn và chưa có quyết định chấp nhận, nên KHÔNG viết test đỏ cho nó (theo ràng buộc "không giữ test đỏ cho mục INFO; test đỏ chỉ dành cho phát hiện chặn còn mở"); hành vi được mô tả đầy đủ bằng số đo ở mục 4 để Leader quyết.

### 1.4. Kết quả kiểm chứng các bản sửa

| Phát hiện | Tình trạng | Tóm tắt kiểm chứng độc lập (chi tiết ở mục 4) |
|---|---|---|
| SEC-001 | ĐÃ SỬA (lần 2) | Test hồi quy vẫn xanh ở lần 5. |
| SEC-002 | ĐÃ SỬA (lần 2) | Lỗi 4xx của framework → `400` chung; lỗi 5xx của ma trận 13.14 vẫn là `500` kèm log. Vẫn xanh ở lần 5. |
| SEC-003 | ĐÃ SỬA (lần 2) | Test hồi quy vẫn xanh ở lần 5. |
| SEC-004 | ĐÃ SỬA (lần 2) | Giá trị trong lịch sử git vẫn hết hiệu lực; mật khẩu đang dùng không có trong commit nào. Quy tắc kiểm lịch sử vẫn ở mức 2 giá trị đã biết (mục 5.1). |
| SEC-005 | ĐÃ SỬA (lần 3) | Test hồi quy (40 test) vẫn xanh ở lần 5; lần 5 không đổi mã xác thực. |
| SEC-006 | ĐÃ SỬA (lần 4) | Chiều "client hủy không sinh log mức error" vẫn đúng; đo lại ở lần 5 cùng với SEC-007 (hơn 29 000 yêu cầu bị ngắt trong tiến trình và trên bản dựng → 0 dòng mức error, 0 byte stderr). |
| SEC-007 | **ĐÃ SỬA (lần 5 kiểm chứng; bản sửa ở `a209340`, quyết định 32)** | Đo độc lập cả hai chiều: (ii) lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log mức error ở repository, pg/Prisma thật, xác thực phiên, hệ tệp qua `sendFile` và `express.static`, không treo; mất kết nối THẬT tới PostgreSQL → `500` + log (`P1017`/`P1001`). (i) hơn 29 000 yêu cầu bị ngắt mọi kiểu (half-close theo nhiều nhịp FIN, keep-alive, pipelining, `HEAD`, `Range`, tệp lớn, thân gửi dở) → 0 dòng mức error; cửa sổ half-close KHÔNG làm lộ lại (mọi lỗi mang mã kết nối do client ngắt đều có `socket.destroyed === true` khi xử lý). |
| INFO-20 | MỚI, không chặn (Thấp / phòng thủ theo chiều sâu); ĐỀ NGHỊ LEADER QUYẾT | Rò mô tả tệp khi nối ống nhiều yêu cầu tĩnh rồi ngắt; có từ trước, không phải hồi quy SEC-007, không reachable sau reverse proxy. Chi tiết ở mục 4. |
| INFO-18 | CHẤP NHẬN (quyết định 31) | Test ghi nhận hành vi vẫn xanh. |
| INFO-19 | CHẤP NHẬN (quyết định 33) | Giá trị giả 1 ký tự trong lịch sử git, do test kiểm soát qua danh sách giá trị giả đã biết; không viết lại lịch sử. |

### 1.5. Kiểm chứng các quyết định trong `ARCHITECTURE.md`

**Mục 13.D (lần 5):**

| Quyết định | Nội dung | Kết quả | Test / Bằng chứng |
|---|---|---|---|
| 32 | Chỉ coi là "client hủy kết nối" khi mã lỗi thuộc danh sách tường minh VÀ socket của yêu cầu đã bị hủy thật (`req.socket.destroyed === true`); ngoại lệ `request.aborted` của bộ đọc thân; bỏ quy tắc `syscall === 'write'`; bất biến "không nhánh nào để yêu cầu treo"; đánh đổi được chấp nhận (lỗi máy chủ mang mã trong danh sách TRÙNG với lúc client đã ngắt thì không có log error, nhưng người ngoài không tự tạo được tình huống, và mất kết nối CSDL thật ánh xạ thành `P1001`/`P1017` nên vẫn được log) | **Đạt.** `isClientAbort` cài đúng (a)+(b) và ngoại lệ; mọi nhánh lỗi đều kết thúc (phản hồi, đóng kết nối, hoặc `next` sang handler chung) — không ca nào treo, kể cả callback `index.html` khi đã gửi header. Đánh đổi đúng như mô tả và được xác nhận bằng đo: lỗi mã-trong-danh-sách + client đã đi → không log error; lỗi ngoài danh sách (kể cả `P1001`/`P1017`) + client đã đi → vẫn log error. | `tests/unit/client-abort.test.ts` (37), `server-error-not-swallowed.test.ts` (30), `spa-abort-logging.test.ts` (25); phép đo thăm dò ở mục 4 |
| 33 | Chấp nhận INFO-19 (giá trị giả 1 ký tự trong lịch sử git ở `b26441d`, do test kiểm soát; không viết lại lịch sử) | Đạt: lịch sử không được viết lại; phép kiểm lịch sử nhận giá trị này qua danh sách giá trị giả đã biết, vẫn đòi nó khác mật khẩu đang dùng và không đăng nhập được CSDL (`28P01`); chốt chặn số lượng giữ ở 2. | `static-analysis.test.ts` (nhóm lịch sử), `env-guard.test.ts` |

**Mục 13.C (lần 4, giữ để tham chiếu; các test tương ứng vẫn xanh ở lần 5):**

| Quyết định | Nội dung | Kết quả | Test |
|---|---|---|---|
| 30 | Client hủy kết nối khi phục vụ tệp tĩnh và `index.html` không thành `500` và không ghi log từ mức error; chỉ lỗi hệ tệp thật mới là `500 INTERNAL_ERROR` kèm log error; lỗi tiền điều kiện/`Range` vẫn `400`; nguyên tắc chung: thứ người chưa đăng nhập tự gây ra được thì không sinh log mức error | Đạt trọn vẹn ở lần 5 (sau bản sửa SEC-007): client hủy → không log error; lỗi hệ tệp thật mang mã kết nối nay là `500` + log error, không còn treo | `spa-abort-logging.test.ts` (25), `http-headers.test.ts`, `server-error-not-swallowed.test.ts` (30, nhóm C) |
| 31 | Chấp nhận INFO-18; ghi vào tài liệu vận hành | Đã đối chiếu ở lần 4; test nhãn `[INFO-18]` vẫn xanh | `lockout-reservation.test.ts` (2 test `[INFO-18]`) |

**Mục 13.B (lần 3) và 13.A (lần 2), giữ để tham chiếu; các test tương ứng vẫn xanh ở lần 5:**

| Quyết định | Nội dung | Kết quả | Test |
|---|---|---|---|
| 26 | Giữ chỗ lượt thử trước khi xác minh (login và changePassword); bất biến "≤ `LOGIN_MAX_FAILURES` lần xác minh giữa hai lần mở khóa"; yêu cầu không giữ được chỗ không tiết lộ gì; tự phục hồi | Đạt | `lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36), `change-password-lockout.test.ts` (14), v.v. |
| 27 | Phản hồi lỗi gỡ header của tệp tĩnh, đặt `Cache-Control: no-store` và JSON; `Range`/tiền điều kiện → `400`; thiếu/không đọc được `index.html` → `500` kèm log error | Đạt trọn vẹn ở lần 5: lỗi đọc `index.html` mang mã kết nối nay cũng là `500` + log error (trước là SEC-007); phản hồi lỗi chỉ còn `ETag` của chính thân JSON lỗi và `Cache-Control: no-store`, không mang `public`/`Last-Modified`/`Content-Range`/`Accept-Ranges` của tệp | `http-headers.test.ts`, `server-error-not-swallowed.test.ts` (nhóm C), `spa-abort-logging.test.ts` |
| 28 | `NODE_ENV=production` mà chuỗi kết nối còn giá trị giữ chỗ thì từ chối khởi động, thông báo tiếng Việt, không in chuỗi kết nối | Đạt | `env-guard.test.ts` (12), `static-analysis.test.ts` |
| 29 | Chấp nhận phần còn lại của INFO-14, INFO-17 | Đã đối chiếu | `audit-log.test.ts` |
| 13.13 | NUL trong đầu vào → `400 VALIDATION_ERROR` | Đạt | `malicious-input.test.ts` |
| 13.14 | Lỗi 4xx của framework → `400` chung, không log error; mọi lỗi còn lại → `500` + log error | Đạt trọn vẹn ở lần 5 (vế "mọi lỗi còn lại → `500` + log error" nay đúng cả với lỗi mang mã kết nối khi client còn kết nối) | `internal-error.test.ts` (34), `malicious-input.test.ts`, `http-headers.test.ts`, `server-error-not-swallowed.test.ts` |
| 13.15–13.25 | Đã kiểm ở các lần trước | Đạt | (như lần 4) |

### 1.6. Rà hồi quy phần mã thay đổi

**Lần 5 (diff `e0897c0..a209340`; mã tính năng chỉ gồm `src/api/middleware/client-abort.ts` và `src/api/app.ts`):**

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Chiều (ii): lỗi máy chủ mang mã kết nối khi client CÒN kết nối có thành `500` + log error ở mọi tầng, không treo? | Có. Repository (10 mã), pg/Prisma+adapter THẬT ở login/`auth/me`/`unit-types`, hệ tệp qua `sendFile` và `express.static` (stat/read: `EIO`, `ETIMEDOUT`, `ECONNRESET`, `ECONNABORTED`, `EPIPE`, `ERR_STREAM_PREMATURE_CLOSE`, `ENOENT`, `EACCES`): tất cả → `500` thân chung + đúng một dòng log mức error mang chi tiết; không byte nào bị treo (callback `sendFile` không còn `return` trần). Giá trị ném không phải `Error` nhưng mang mã kết nối (object thường, chuỗi, `AggregateError`) cũng → `500` + log. | `server-error-not-swallowed.test.ts` (30, xanh); phép thăm dò S1/S5/S6 (mục 4) |
| Mất kết nối THẬT tới PostgreSQL có bị nuốt không? | Không. Qua proxy TCP cục bộ trên bản dựng (`NODE_ENV=production`): RST/FIN kết nối CSDL giữa truy vấn, và tắt hẳn proxy → mọi yêu cầu nhận `500` kèm log mức error (`P1017`, `P1001`); 0 yêu cầu bị đóng im lặng. Adapter ánh xạ các mã mạng thành mã Prisma (ngoài danh sách client-abort) nên luôn được log. | Bản dựng Phần B (mục 4) |
| Nhánh `res.headersSent` của callback `sendFile` (khi header đã gửi mà không phải client hủy) | Đúng như mô tả: lỗi hệ tệp GIỮA lúc truyền (đã gửi 64 KB, client đang chờ) → `next(err)` → `errorHandler` ghi "Lỗi sau khi đã gửi header" (mức error) rồi đóng kết nối; client thấy thân bị cắt; 0 byte stderr; không lộ chi tiết. Nếu client RST ngay lúc đó → lỗi mang `ECONNABORTED` + `socket.destroyed` → coi là client hủy → không log error. | Phép thăm dò S4 (mục 4) |
| Bỏ quy tắc `syscall === 'write'` có làm ca ngắt kết nối thật nào quay lại thành log error? | Không. Việc bỏ chỉ RE-PHÂN-LOẠI các lỗi ghi mang mã NGOÀI danh sách (`ENOTCONN`, `EHOSTUNREACH`, `ECANCELED`…) từ "bị nuốt" sang "lỗi máy chủ → `500` + log" — cải thiện. Ngắt kết nối thật của client luôn nổi lên dưới dạng `ECONNABORTED`/`ECONNRESET`/`EPIPE` (trong danh sách) kèm `socket.destroyed`. Hơn 29 000 yêu cầu bị ngắt → 0 dòng mức error. | Chiến dịch A+B, bản dựng Phần A (mục 4) |
| Chiều (i): còn cách nào để người chưa đăng nhập sinh log mức error bằng việc ngắt kết nối (chú ý half-close, keep-alive/pipelining, `HEAD`, `Range`, tải tệp lớn, thân gửi dở)? | Không tìm thấy. Trong tiến trình: 18 305 + 4 776 = 23 081 yêu cầu bị ngắt (19/8 đường × 27 kiểu, gồm FIN cùng lần ghi và FIN trễ 0/1/2/5/10/25 ms, keep-alive, pipelining ×3, `HEAD`, `Range`, `If-Match`, không đọc rồi RST, `index.html` 1,5 KB và 8 MB để ngắt GIỮA lúc `sendFile` truyền) → 0 dòng mức error, 0 byte stderr, 0 "lọt". Trên bản dựng: 6 272 yêu cầu × 16 đường × 17 kiểu → 0 dòng mức error, 0 stderr, 0 dòng stdout không phải JSON. | `spa-abort-logging.test.ts` (25); chiến dịch A+B; bản dựng Phần A (mục 4) |
| Cửa sổ half-close ("đã FIN nhưng socket chưa bị hủy") có làm lộ lại SEC-006/007 không? | Không. Máy chủ Node (mặc định `httpAllowHalfOpen = false`) khi nhận FIN sẽ `socket.end()` và `abortIncoming` hủy yêu cầu đang xử lý, nên tới lúc `errorHandler`/callback chạy thì `req.socket.destroyed === true`. Thống kê mọi lần gọi `isClientAbort` dưới các ca ngắt: mọi lỗi mang mã kết nối đều có `socket.destroyed === true` → coi là client hủy (không log error); các lần `socket.destroyed === false` đều là lỗi nghiệp vụ (`UNAUTHENTICATED`, `INVALID_CREDENTIALS`) không mang mã kết nối → đúng là không phải client hủy, trả `401`/`400`. Lỗi máy chủ KHÔNG mã (lỗi thường) khi client đã FIN vẫn được log error (đúng: lỗi không mã không bao giờ là client hủy). | Thống kê `isClientAbort` trong chiến dịch A/B; S3 (mục 4) |
| Đánh đổi của quyết định 32 có đúng mô tả, người ngoài lợi dụng được không? | Đúng như mô tả; chấp nhận được. Để rơi vào đánh đổi cần (a) lỗi máy chủ mang mã trong danh sách VÀ (b) client đã ngắt. Người ngoài điều khiển được (b) nhưng KHÔNG tạo được (a) theo ý muốn (mã này sinh từ sự cố hạ tầng phía máy chủ, không lấy từ đầu vào); lỗi do chính việc họ ngắt gây ra thì đúng là client hủy và nên im lặng. Biểu hiện thực tế duy nhất: trong một sự cố hạ tầng phát mã-trong-danh-sách, yêu cầu của client đã bỏ đi sẽ không được log, nhưng yêu cầu của client còn chờ VẪN được log → sự cố vẫn hiện trên giám sát. Mất kết nối CSDL thật → `P1001`/`P1017` (ngoài danh sách) → luôn được log kể cả khi client đã đi (đo trên bản dựng Phần B2). | S3; bản dựng Phần B2 (mục 4) |
| Thay đổi `ARCHITECTURE.md` (mục 13.D) | Không có bí mật; mô tả quyết định 32/33 khớp hành vi đã đo. | Rà tĩnh |

**Lần 4 (diff `b26441d..92a0ffb`), lần 3 (`f9036ea..c3ac238`), lần 2 (`1aa16d8..910f887`): giữ để tham chiếu — kết luận không đổi.** Các bảng chi tiết của những lần đó đã được ghi ở báo cáo trước; điểm cốt lõi: không tìm thấy cách để người chưa đăng nhập sinh log mức error (SEC-006 đã sửa ở lần 4 và vẫn đúng ở lần 5); `isClientAbort` ở lần 4 chỉ xét mã lỗi → SEC-007, nay đã sửa bằng điều kiện socket; mất kết nối PostgreSQL thật không bị nuốt; nhánh `res.headersSent` của `errorHandler` hoạt động đúng; khóa tài khoản an toàn dưới tải song song (SEC-005); bộ rà tĩnh SQL/XSS/bí mật sạch.

### 1.7. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền: 100% route có trong bảng kiểm, đúng ma trận mục 4 cho cả 4 vai trò và khách; yêu cầu bị từ chối không thay đổi bảng nào.
- IDOR: đơn vị A đọc/ghi báo cáo của đơn vị khác nhận `404` như đối tượng không tồn tại; danh sách bị ép theo đơn vị của phiên; khóa lạ trong thân → `400`, CSDL không đổi.
- CSRF: mọi endpoint ghi từ chối khi thiếu/sai token; token gắn với phiên; kiểm `Origin` và `Sec-Fetch-Site`.
- Đăng nhập và khóa tài khoản: phản hồi đồng nhất mọi nhánh thất bại; đúng một `argon2.verify`; không cố định phiên; cookie `HttpOnly`/`SameSite=Strict`/`Secure` (production); khóa sau 5 lần sai đúng cả khi lần lượt lẫn song song.
- SQL injection: payload trơ ở mọi tham số kể cả SQL thô và `ILIKE`; không có `$queryRawUnsafe`/`$executeRawUnsafe`.
- XSS: không có sink HTML; payload trả JSON kèm `nosniff`; CSP đúng từng chỉ thị.
- Xuất Excel: không công thức, không ô bắt đầu bằng ký tự nguy hiểm; tên tệp do máy chủ tạo.
- Đồng thời báo cáo/kỳ: mọi cuộc đua cho đúng một bên thắng; `version` nhất quán.
- Bí mật: không có bí mật còn hiệu lực trong tệp được theo dõi hay lịch sử git; production từ chối khởi động với giá trị giữ chỗ.
- Lỗi & log: lỗi lạ → `500` + log error; lỗi 4xx của framework → `400` chung không log error; **lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log error (SEC-007 đã sửa)**; lỗi sau khi đã gửi header được log rồi đóng kết nối; phản hồi lỗi không mang header lưu đệm của tệp; stderr rỗng trên bản dựng.
- Ngắt kết nối: người chưa đăng nhập không sinh được log mức error bằng bất kỳ kiểu ngắt nào đã thử (half-close theo nhiều nhịp, keep-alive, pipelining, `HEAD`, `Range`, tệp lớn, thân gửi dở), trên phần tĩnh, SPA và API, cả trong tiến trình lẫn trên bản dựng.
- Giải phóng tài nguyên: yêu cầu đơn lẻ (kể cả ngắt giữa lúc tải tệp lớn) và yêu cầu nối ống mà client ĐỌC bình thường đều giải phóng luồng đọc tệp. **Ngoại lệ: nối ống nhiều yêu cầu tĩnh mà client KHÔNG đọc rồi ngắt → rò luồng đọc tệp, xem INFO-20.**

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

(Các điểm 1–12, 14, 15 giữ kết luận "Đạt" như lần 4; chỉ điểm 13 đổi.)

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu: argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `src/auth/password.ts`; `tests/unit/password.test.ts` (41). |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `src/auth/session.ts`; `auth-session.test.ts`, `unit-inactive.test.ts`. |
| 3 | CSRF: token theo phiên, so sánh thời gian hằng, quy tắc đăng nhập | Đạt | `src/auth/csrf.ts`, `src/auth/middleware.ts`; `csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: khóa, giới hạn theo IP, đồng nhất | Đạt | `src/auth/auth-service.ts`, `src/api/middleware/rate-limit.ts`; `lockout-*`, `login-uniformity`, `change-password-lockout`. INFO-17 (chấp nhận). |
| 5 | Buộc đổi mật khẩu | Đạt | `src/auth/middleware.ts`; `password-change-enforcement.test.ts` (113). |
| 6 | Phân quyền middleware + phạm vi đơn vị; không tin client | Đạt | `authorization-matrix.test.ts` (265), `idor-mass-assignment.test.ts` (22). |
| 7 | Dữ liệu vào: zod strict, 200 KB, Prisma tham số hóa | Đạt | `src/models/schemas/validate.ts`, `src/core/like.ts`; `malicious-input.test.ts` (180), `static-analysis.test.ts`. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `src/api/middleware/security.ts`; `http-headers.test.ts`. Trình duyệt thật do Leader kiểm (mục 6). |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `src/api/middleware/security.ts`, `error-handler.ts`; `http-headers.test.ts` (52). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server | Đạt | `src/services/export-service.ts`; `export.test.ts` (14), `tests/unit/sanitize.test.ts`. |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | `audit-log.test.ts` (90). INFO-14, INFO-18 (chấp nhận). |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ; seed không mật khẩu mặc định | Đạt | `static-analysis.test.ts`, `seed-guard.test.ts`, `env-guard.test.ts`. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | **Đạt** (lần 4 "không đạt một phần" do SEC-007; nay đã sửa) | `src/api/middleware/error-handler.ts`, `client-abort.ts`. "Không lộ stack/thông điệp nội bộ": đạt mọi trường hợp, kể cả lỗi sau khi đã gửi header; stderr rỗng trên bản dựng. "Lỗi lạ → 500": đạt với lỗi thường (ma trận 13.14, `internal-error.test.ts` 34 xanh) VÀ với lỗi máy chủ mang mã kết nối khi client còn kết nối (`server-error-not-swallowed.test.ts` 30 xanh, gồm 18 test của SEC-007 nay xanh). Đánh đổi của quyết định 32 (lỗi mã-trong-danh-sách TRÙNG lúc client đã ngắt thì không log) được nêu rõ ở mục 1.6 và mục 4, và không reachable từ người ngoài. |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt | `src/services/report-service.ts`; `report-workflow.test.ts`. |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `--omit=dev`: 0. INFO-10. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu đều đạt. |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên lưu SHA-256; cookie `Secure` và HSTS ở production. TLS do reverse proxy. |
| A03 Injection | Đạt | SQLi, XSS, formula injection, chèn header qua tên tệp, ký tự LIKE đều không khai thác được. |
| A04 Insecure Design | Đạt | Máy trạng thái báo cáo/kỳ chặt; khóa tài khoản giữ chỗ nguyên tử (SEC-005). |
| A05 Security Misconfiguration | Đạt | Header, CSP, không CORS, lỗi chung chung; phản hồi lỗi không mang header lưu đệm; production từ chối giá trị giữ chỗ. INFO-09 (ghim digest, khuyến nghị). |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0; lockfile có integrity, chỉ registry npm. |
| A07 Identification and Authentication Failures | Đạt | Phiên, đăng nhập đồng nhất, khóa đúng cả khi song song. SEC-003/004/005 đã sửa. |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; chỉ giải tuần tự JSON có zod. |
| A09 Security Logging and Monitoring Failures | **Đạt** (lần 4 "không đạt một phần" do SEC-007; nay đã sửa) | Nhật ký nghiệp vụ đủ hành động, không bí mật, chỉ ghi thêm. SEC-006 và SEC-007 đã sửa: lỗi hạ tầng phía máy chủ (mang mã kết nối) khi client còn kết nối nay để lại dòng log mức error và trả `500`; client hủy không sinh log error giả. Đánh đổi của quyết định 32 (mục 1.6) là hẹp và không do người ngoài kích hoạt. Ghi chú vận hành về giám sát khả dụng: INFO-20 (rò mô tả tệp khi bị nối ống trực tiếp, đã giảm thiểu bằng reverse proxy). |
| A10 Server-Side Request Forgery | Không áp dụng | Máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng. |

---

## 4. Danh sách phát hiện

### SEC-007 — Bộ phân loại "client hủy kết nối" nuốt im lặng lỗi phía máy chủ mang mã lỗi kết nối

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện ở lần 4; bản sửa ở commit `a209340` theo quyết định 32; kiểm chứng độc lập ở lần 5)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Bản sửa (diff `e0897c0..a209340`):**
  - `src/api/middleware/client-abort.ts` — viết lại `isClientAbort`: chỉ trả `true` khi `code` thuộc danh sách tường minh (`ECONNABORTED`, `ECONNRESET`, `EPIPE`, `ETIMEDOUT`, `ERR_STREAM_PREMATURE_CLOSE`, `ERR_STREAM_DESTROYED`, `ERR_STREAM_WRITE_AFTER_END`, `ERR_HTTP_REQUEST_TIMEOUT`) VÀ `req.socket?.destroyed === true`; ngoại lệ duy nhất không cần điều kiện mã: `type === 'request.aborted'` (lỗi bộ đọc thân); thiếu `req` → `false`. Quy tắc cũ `syscall === 'write'` đã bỏ.
  - `src/api/app.ts` — callback `sendFile`: bỏ `if (res.headersSent) return;` bỏ lửng; thứ tự nhánh: không lỗi → thoát; client hủy thật → thoát; header đã gửi mà không phải client hủy → `next(err)`; 4xx của client → `next(err)`; còn lại → `next(new Error('Không phục vụ được index.html (...)'))`.
  - `src/api/middleware/error-handler.ts` — không đổi; vẫn gọi `isClientAbort` đầu tiên, rồi nhánh `res.headersSent`, rồi ánh xạ 4xx/`500`.
- **Kiểm chứng lần 5 — chiều (ii): lỗi máy chủ mang mã kết nối khi client CÒN kết nối → `500` + log error, không treo:**
  - *Repository (`GET /api/unit-types`):* 10 mã lỗi (gồm `ENOSPC`/`EIO` với `syscall: 'write'`, `ERR_STREAM_*`) → `500` thân chung + đúng một dòng log mức error mang chi tiết; dịch vụ phục vụ bình thường ngay sau. Giá trị ném không phải `Error` nhưng mang mã kết nối (object thường `{code:ECONNRESET}`, `{code:EPIPE,syscall:write}`, chuỗi, `AggregateError{code:ETIMEDOUT}`) cũng → `500` + log. Object mang `{code:ECONNRESET, status:400}` → `400` (đúng theo 13.14, không phải lỗi 5xx).
  - *pg/Prisma + adapter THẬT:* cho `pg.Client.prototype.query` thất bại với `write EPIPE`/`read ECONNRESET`/`connect ETIMEDOUT`/`write ECONNABORTED`/`ERR_STREAM_DESTROYED` ở truy vấn `"User"` (login), `"Session"` (xác thực phiên của `/api/auth/me`), `"UnitType"` (`/api/unit-types`) → tất cả `500` thân chung + log mức error; đoạn adapter/Prisma/errorHandler là mã thật.
  - *Keep-alive:* trên CÙNG một socket, yêu cầu 1 `200` → yêu cầu 2 (lỗi `ECONNRESET`/`EPIPE`) `500` + log error → yêu cầu 3 `200`. Lỗi của một yêu cầu không ảnh hưởng yêu cầu khác trên cùng kết nối.
  - *Hệ tệp qua `sendFile` và `express.static`:* lỗi `stat`/`read` (`EIO`, `ETIMEDOUT`, `ECONNRESET`, `ECONNABORTED`, `EPIPE`, `ERR_STREAM_PREMATURE_CLOSE`) trên `/`, route SPA, `/assets`, kèm `HEAD` và `Range` → `500` chung + log error; KHÔNG treo (trước đây `sendFile` treo). Thiếu `index.html` lúc chạy (`stat ENOENT`) và `EACCES` → `500` + log "Không phục vụ được index.html (...)". Phản hồi `500` chỉ mang `ETag` của chính thân JSON lỗi (tất định) và `Cache-Control: no-store`, không mang `public`/`Last-Modified`/`Content-Range`/`Accept-Ranges` của tệp.
  - *Nhánh `res.headersSent` của callback `sendFile`:* lỗi hệ tệp GIỮA lúc truyền (đã gửi 64 KB, client đang chờ) → `next(err)` → `errorHandler` ghi "Lỗi sau khi đã gửi header" (mức error) rồi đóng kết nối; client thấy `200` rồi thân bị cắt; 0 byte stderr; không lộ chi tiết. Nếu client RST đúng lúc đó → lỗi `ECONNABORTED` + `socket.destroyed` → coi là client hủy → không log error. Đúng như yêu cầu.
  - *Mất kết nối THẬT tới PostgreSQL (bản dựng `NODE_ENV=production`, proxy TCP cục bộ):* RST/FIN kết nối CSDL giữa truy vấn, tắt hẳn proxy → `500` + log mức error (`P1017`, `P1001`); 0 yêu cầu bị đóng im lặng.
- **Kiểm chứng lần 5 — chiều (i): người chưa đăng nhập ngắt kết nối không sinh được log mức error:**
  - *Trong tiến trình (logger thật):* 18 305 + 4 776 = 23 081 yêu cầu bị ngắt. Chiến dịch A (`index.html` 1,5 KB, 19 đường × 27 kiểu) và B (`index.html` 8 MB để ngắt GIỮA lúc `sendFile` truyền, 8 đường × 27 kiểu). Kiểu ngắt: FIN cùng lần ghi; FIN trễ 0/1/2/5/10/25 ms; đóng/RST ngay, sau byte đầu, sau 64 KB; không đọc rồi RST; keep-alive (healthz xong rồi yêu cầu + đóng/RST/FIN); pipelining ×3. Đường: `/`, route SPA, `HEAD`, `Range` (0-10 và không thỏa), `If-Match` sai, `/assets/a.js`, tệp 6 MB (có/không `Range`), asset không tồn tại, `/api/healthz`, `/api/auth/me`, `POST /api/auth/login` (đủ thân và thân gửi dở), `PUT /api/reports/x/values` chunked gửi dở. **Kết quả: 0 dòng mức error, 0 byte stderr, 0 "lọt" (không lỗi mã-kết-nối nào tới handler khi socket còn sống).** Máy chủ vẫn trả `200` sau cùng.
  - *Thống kê mọi lần gọi `isClientAbort`:* mọi lỗi mang mã kết nối (`ECONNABORTED`, `EPIPE`) dưới các ca ngắt đều có `socket.destroyed === true` → `true`. Các lần `socket.destroyed === false` đều là lỗi nghiệp vụ (`UNAUTHENTICATED`, `INVALID_CREDENTIALS`) không mang mã kết nối → `false` (trả `401`/`400`, đúng). Cửa sổ half-close KHÔNG làm lộ lại: khi client chỉ gửi FIN, tới lúc xử lý lỗi thì socket đã bị `abortIncoming` hủy nên `destroyed === true`.
  - *Bản dựng (`NODE_ENV=production`, cổng 39484):* Phần A — 6 272 yêu cầu bị ngắt (16 đường × 17 kiểu, gồm half-close nhiều nhịp, keep-alive, pipelining, `HEAD`, `Range`, URI hỏng, thân gửi dở) → **0 dòng mức error, 0 byte stderr, 0 dòng stdout không phải JSON** (Express không in stack). Các dòng mức warn đều là log truy cập `400`/`401`/`404` bình thường. Sau loạt ngắt: `GET /`, `/api/healthz`, `/api/auth/me` đều phản hồi đúng.
- **Kiểm chứng lần 5 — đánh đổi của quyết định 32 (đo thật):**
  - Lỗi máy chủ TRỄ 150 ms (sau khi client đã ngắt) mang mã TRONG danh sách (`ECONNRESET`, `EPIPE`, `ETIMEDOUT`, `ERR_STREAM_PREMATURE_CLOSE`) → `socket.destroyed === true` → coi là client hủy → KHÔNG log error (chỉ còn info "request aborted"). Đây đúng là đánh đổi được quyết định 32 chấp nhận.
  - Cùng tình huống nhưng mã NGOÀI danh sách (lỗi thường không mã, `P1001`, `P1017`, `ENOSPC`, `EIO`, `ENOTCONN`, `EHOSTUNREACH`, `ECONNREFUSED`) → VẪN log mức error. Trên bản dựng Phần B2: client bỏ đi sau 50 ms + mất kết nối CSDL thật (RST/FIN) → `P1017`/`P1001` vẫn được log error (10/10 mỗi kiểu); chỉ ca RST kết nối CSDL lúc rảnh (không sinh lỗi truy vấn) là không có log, đúng vì không có lỗi nào xảy ra.
  - Người ngoài không tự tạo được vế (a) "lỗi máy chủ mang mã trong danh sách"; mã lỗi sinh từ hạ tầng phía máy chủ, không lấy từ đầu vào. Kết luận: đánh đổi đúng như mô tả và chấp nhận được.
- **Yêu cầu trước đây bị vi phạm, nay thỏa:** mục 8.13; quyết định 13.14; quyết định 27 và câu thứ hai của quyết định 30.
- **Tái hiện / chốt test:** `tests/security/server-error-not-swallowed.test.ts` (30 test, 18 test của SEC-007 nay xanh), `tests/unit/client-abort.test.ts` (37 test đơn vị cho quyết định 32), `tests/security/spa-abort-logging.test.ts` (25). Phép đo thăm dò trên bản dựng và qua proxy do `security-qa` tự chạy rồi xóa (mục 6).

### INFO-20 (mới) — Rò mô tả tệp khi client nối ống nhiều yêu cầu tĩnh rồi ngắt (không chặn; đề nghị Leader quyết)

- **Mức độ:** Thấp (phòng thủ theo chiều sâu / khả dụng)
- **Tình trạng xử lý:** MỚI, CHƯA CÓ QUYẾT ĐỊNH — không chặn `PASSED` vì không reachable trong tô-pô triển khai chuẩn và là lỗi có từ trước, không phải hồi quy của SEC-007. Đề nghị Leader ra quyết định và cân nhắc giao `backend` tăng cường.
- **Sub-agent liên quan:** `backend` (nếu quyết định sửa)
- **Vị trí:** đường phục vụ tệp tĩnh/SPA — thư viện `send`/`serve-static` + cách máy chủ HTTP của Node xử lý yêu cầu nối ống (pipelining); `src/api/app.ts` (gắn `express.static` và `mountSpa` TRƯỚC bộ giới hạn tần suất của `/api`, nên tệp tĩnh không bị giới hạn tần suất).
- **Mô tả (đã đo):** khi một client mở kết nối, gửi NHIỀU yêu cầu GET tệp tĩnh nối tiếp nhau (pipelining) trên cùng socket, KHÔNG đọc phản hồi, rồi ngắt kết nối, các luồng đọc tệp (`fs` read stream) mà máy chủ mở cho những phản hồi còn xếp hàng KHÔNG được giải phóng. Đo bằng cách đếm riêng mô tả tệp trỏ tới thư mục tĩnh (qua `/proc/<pid>/fd`), theo dõi tới 60 giây:
  - Yêu cầu đơn lẻ (không nối ống), kể cả ngắt giữa lúc tải tệp lớn: 0 rò.
  - Nối ống nhưng client ĐỌC bình thường: 0 rò.
  - Nối ống + KHÔNG đọc + ngắt (`express.static`, 20 kết nối × 10 yêu cầu): đỉnh ~43 luồng, còn ~22 sau 60 giây; biến thể `destroy`: còn ~129; qua `sendFile` (route SPA): còn ~186. Không tự giải phóng trong suốt 60 giây.
  - Trên bản dựng (đếm mô tả tệp của tiến trình máy chủ): nối ống 10 kết nối × 100 yêu cầu → fd tiến trình tăng tới ~1458 và giữ nguyên sau 20 giây; RSS tăng; máy chủ vẫn trả `200` sau đó. Không có dòng log mức error nào (0), 0 byte stderr — tức đây là vấn đề KHẢ DỤNG (cạn mô tả tệp/bộ nhớ), không phải vấn đề log.
- **Vì sao KHÔNG phải hồi quy của SEC-007:** đường `express.static` rò y hệt, mà đường này KHÔNG gọi `isClientAbort` cũng không đi qua callback `sendFile` của ứng dụng (ứng dụng chỉ nhận lỗi ≥ 500 từ static qua `next`, và yêu cầu nối ống bị ngắt không sinh lỗi ≥ 500 — đo được 0 dòng mức error). Cơ chế nằm trong thư viện `send` + Node, độc lập với mã thay đổi ở `e0897c0..a209340`. Đây là hành vi có từ trước.
- **Vì sao KHÔNG chặn `PASSED`:** tô-pô triển khai chuẩn (bắt buộc theo `ARCHITECTURE.md`, `docs/TRIEN_KHAI.md`, `docker-compose.yml`) đặt ứng dụng SAU một reverse proxy HTTPS (ví dụ nginx) và chỉ mở cổng ứng dụng trên loopback (`APP_BIND_ADDRESS=127.0.0.1`). nginx kết thúc kết nối của client và KHÔNG chuyển tiếp pipelining tới upstream (gửi tuần tự từng yêu cầu, chờ phản hồi), nên kịch bản tấn công không tới được ứng dụng. Chỉ reachable khi vận hành SAI tô-pô (mở thẳng cổng ứng dụng, `TRUST_PROXY=0` mà không có proxy — tài liệu ghi rõ "không khuyến nghị"). Theo tiêu chí, không nâng một điểm phòng thủ-theo-chiều-sâu, có từ trước, đã được tô-pô giảm thiểu, thành phát hiện chặn.
- **Tác hại khi reachable:** người ngoài, không cần đăng nhập, có thể làm cạn mô tả tệp (và tăng bộ nhớ) của tiến trình máy chủ bằng loạt yêu cầu tệp tĩnh nối ống không đọc rồi ngắt → từ chối dịch vụ. Không lộ thông tin, không ảnh hưởng toàn vẹn dữ liệu.
- **Khuyến nghị (để Leader cân nhắc giao `backend`):**
  1. Đặt các ngưỡng thời gian/giới hạn của máy chủ HTTP Node: `server.requestTimeout`, `server.headersTimeout`, `server.keepAliveTimeout`, và `server.maxRequestsPerSocket` (giới hạn số yêu cầu mỗi kết nối) để đóng sớm kết nối lạm dụng và giải phóng luồng.
  2. Cân nhắc đặt phần phục vụ tệp tĩnh SAU một bộ giới hạn tần suất chung (hiện chỉ `/api` bị giới hạn).
  3. Nếu chấp nhận dựa vào reverse proxy: ghi rõ trong `docs/TRIEN_KHAI.md` rằng ứng dụng PHẢI đứng sau reverse proxy không chuyển tiếp pipelining và chỉ mở cổng trên loopback (phần lớn đã có; bổ sung lý do khả dụng).
- **Chưa kiểm được:** chưa đo qua reverse proxy thật (nginx) để xác nhận proxy hấp thụ; chưa đo với giới hạn mô tả tệp mặc định của production để xác định ngưỡng cạn thực tế (không thực hiện phép tấn công cạn tài nguyên có chủ đích trong môi trường này).

### SEC-006 — Client hủy kết nối khi tải trang SPA sinh log mức error giả "Không phục vụ được index.html"

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện ở lần 3, kiểm chứng ở lần 4; bản sửa đưa vào SEC-007 đã được sửa ở lần 5). Vẫn đúng ở lần 5.
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** bản sửa SEC-006 (quyết định 30) làm callback `sendFile` và `errorHandler` coi lỗi `ECONNABORTED`/ghi socket khi client hủy là lỗi máy chủ → log mức error giả; đã sửa ở lần 4. Chiều "người chưa đăng nhập không sinh được log mức error" được kiểm lại ở lần 5 (hơn 29 000 yêu cầu bị ngắt trong tiến trình và trên bản dựng → 0 dòng mức error, 0 byte stderr). Bản sửa SEC-006 từng đưa vào SEC-007 theo chiều ngược lại; SEC-007 nay đã sửa.
- **Chi tiết đầy đủ:** xem báo cáo lần 3 và lần 4 (lịch sử lỗi từ `168d113`; đo trên bản dựng; test `spa-abort-logging.test.ts`).

### SEC-005 — Ngưỡng khóa tài khoản bị vượt bằng loạt yêu cầu song song

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện lần 2, kiểm chứng lần 3; test hồi quy 40 test vẫn xanh ở lần 5)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Tóm tắt:** `login` và `changePassword` xưa đọc-xác minh-rồi-ghi không nguyên tử; bản sửa (quyết định 26) giữ chỗ lượt thử nguyên tử trước khi xác minh (`reserveAttempt`), khóa có điều kiện, ghi nhận thành công có điều kiện "hiện không bị khóa". Kiểm chứng đầy đủ ở báo cáo lần 3 (`lockout-race.test.ts` 4, `lockout-reservation.test.ts` 36). Trường hợp biên người dùng hợp lệ: INFO-18 (chấp nhận, quyết định 31).

### SEC-001 — Ký tự NUL trong chuỗi đầu vào gây lỗi 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 5)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** `findNul` ở `src/models/schemas/validate.ts` từ chối NUL ở `params`/`query`/`body` → `400 VALIDATION_ERROR`. Nhóm `[SEC-001 — đã sửa, hồi quy 13.13]` trong `malicious-input.test.ts`.

### SEC-002 — Lỗi 4xx của framework bị ánh xạ thành 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 5)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Tóm tắt:** `errorHandler` ánh xạ lỗi không-`AppError` có `status` 400–499 → `400` chung, không log error; lỗi của `sendFile` được chuyển cho `errorHandler`. Nhóm `[SEC-002 — đã sửa, hồi quy 13.14]` trong `malicious-input.test.ts`, ma trận 13.14 trong `internal-error.test.ts`. Vế "không nuốt lỗi thật" nay đúng trọn vẹn: lớp lỗi mang mã kết nối từng bị nuốt (SEC-007) đã được sửa ở lần 5.

### SEC-003 — Khóa tài khoản không chặn dò mật khẩu qua đổi mật khẩu

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng lần 2; phần song song SEC-005 đã sửa lần 3; hồi quy vẫn xanh ở lần 5)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Tóm tắt:** `changePassword` kiểm khóa trước khi xác minh, thu hồi mọi phiên khi lần sai kích hoạt khóa, ghi compare-and-set. `change-password-lockout.test.ts` (14), `[SEC-003 — đã sửa, hồi quy 13.15]` trong `auth-session.test.ts`.

### SEC-004 — Mật khẩu CSDL cục bộ nằm trong lịch sử git đã đẩy lên remote

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA bằng cách vô hiệu giá trị đã lộ (kiểm chứng lần 2; hồi quy vẫn xanh ở lần 5); lịch sử git chưa viết lại theo quyết định 13.25 (cần người dùng đồng ý vì phải force-push)
- **Sub-agent chịu trách nhiệm:** Leader
- **Tóm tắt:** giá trị đã lộ trong lịch sử khác mật khẩu đang dùng và bị PostgreSQL từ chối (`28P01`); mật khẩu đang dùng không có trong commit nào. Phép quét lịch sử thấy 2 giá trị không phải giữ chỗ: giá trị của SEC-004 và một giá trị giả 1 ký tự (INFO-19, quyết định 33). Nhóm `[SEC-004 — đã sửa, hồi quy 13.25]` trong `static-analysis.test.ts` (6 test). Quy tắc kiểm lịch sử: mục 5.1.

### Mục "Thông tin" (khuyến nghị cải tiến, không chặn)

| Mã | Phụ trách | Vị trí | Nội dung | Tình trạng ở lần 5 |
|---|---|---|---|---|
| INFO-01 | `core-lead` | `src/services/audit-service.ts` | Bộ lọc khóa nhạy cảm loại luôn khóa đếm `revokedSessions`. | ĐÃ SỬA (13.22, lần 2). |
| INFO-02 | `backend` | `src/core/like.ts` v.v. | `%`, `_` trong từ khóa hiểu như mẫu LIKE. | ĐÃ SỬA (13.20, lần 2). |
| INFO-03 | `backend` | `src/models/schemas/validate.ts` | Trường sai kiểu nhận thông báo "bắt buộc". | ĐÃ SỬA (lần 2). |
| INFO-04 | Leader | Mục 8.4 | Người biết tên đăng nhập có thể cố ý khóa tài khoản người khác 15 phút. | CHẤP NHẬN (13.24), đã ghi trong tài liệu. |
| INFO-05 | `ops-docs` | `docker-compose.yml`, `.env.example` | Mặc định `TRUST_PROXY` khác nhau. | ĐÃ SỬA (13.19, lần 2). |
| INFO-06 | `backend`/`ops-docs` | `prisma/seed.ts` v.v. | Seed không từ chối dữ liệu mẫu ở production. | ĐÃ SỬA (13.18, lần 2). |
| INFO-07 | `backend`/`core-lead` | `src/auth/*` | Vô hiệu đơn vị không ảnh hưởng tài khoản/phiên. | ĐÃ SỬA (13.16, lần 2). |
| INFO-08 | `core-lead` | `src/auth/account-service.ts` | Mật khẩu tạm không có thời hạn. | CHẤP NHẬN (13.24). |
| INFO-09 | `ops-docs` | `Dockerfile`, `docker-compose.yml` | Tăng cường container; image nền chưa ghim digest. | Phần tăng cường + giá trị giữ chỗ: ĐÃ SỬA (lần 2, 3). Ghim digest: CÒN LẠI (khuyến nghị, đã quyết định giữ). Chưa chạy trên Docker thật. |
| INFO-10 | Leader | `package.json` (`overrides`) | Ghi đè `effect`, `minimatch`. | CHẤP NHẬN (13.24). `npm audit` vẫn 0. |
| INFO-11 | `backend` | `src/api/app.ts` | `/API/...` không khớp route. | ĐÃ SỬA (13.23, lần 2). |
| INFO-12 | `backend` | `src/models/repositories/indicator-repository.ts` | `PATCH` không đổi vẫn ghi nhật ký; `valueType`. | `valueType`: ĐÃ SỬA (13.17). `PATCH`: CHẤP NHẬN (13.17). |
| INFO-13 | `backend` | `src/auth/session.ts` | Cookie chưa dùng `__Host-`. | CHẤP NHẬN (13.24). |
| INFO-14 | `backend`/`core-lead` | `src/auth/auth-service.ts` | Mật khẩu gõ nhầm vào ô tên đăng nhập lưu ở `actorUsername`. | ĐÃ SỬA (13.21, lần 2); giới hạn còn lại CHẤP NHẬN (29). |
| INFO-15 | `backend` | `src/api/middleware/rate-limit.ts` | Bộ đếm tần suất trong bộ nhớ tiến trình. | CHẤP NHẬN (13.24), tài liệu ghi rõ chỉ phù hợp một bản chạy. |
| INFO-16 | `backend` | `src/api/app.ts`, `error-handler.ts` | Phản hồi lỗi tệp tĩnh mang header lưu đệm; `index.html` biến mất → `400` không log. | ĐÃ SỬA (13.27, lần 3). Lỗi cùng đoạn (SEC-006/007) đã sửa ở lần 4/5. |
| INFO-17 | `core-lead` | `src/auth/auth-service.ts` | Chênh lệch thời gian xử lý giữa các nhánh thất bại đăng nhập. | CHẤP NHẬN (29). Đo lại không xấu đi. |
| INFO-18 | `core-lead` | `src/auth/auth-service.ts` | Trường hợp biên của giữ chỗ với người dùng hợp lệ; nhật ký ghi `reason: LOCKED` khi chưa thật khóa. | CHẤP NHẬN (31). Test nhãn `[INFO-18]` vẫn xanh. |
| INFO-19 | `security-qa` (nguyên nhân); Leader (nếu viết lại lịch sử) | `tests/security/env-guard.test.ts` tại `b26441d` | Lịch sử git có một giá trị GIẢ 1 ký tự ở vị trí mật khẩu của một chuỗi kết nối giả trong dữ liệu test. Không phải bí mật, không dùng được. | CHẤP NHẬN (quyết định 33). Xử lý ở mức test (mục 5.1): HEAD không còn chuỗi đó; phép kiểm lịch sử nhận qua danh sách giá trị giả đã biết, vẫn đòi khác mật khẩu đang dùng và `28P01`. |
| INFO-20 | `backend` (nếu sửa) | Đường phục vụ tệp tĩnh/SPA; `src/api/app.ts` | Rò mô tả tệp khi nối ống nhiều yêu cầu tĩnh không đọc rồi ngắt (xem khối riêng ở trên). | MỚI, CHƯA CÓ QUYẾT ĐỊNH — không chặn (có từ trước, không phải hồi quy SEC-007, không reachable sau reverse proxy). Đề nghị Leader quyết. |

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử, được `.gitignore`/`.dockerignore` loại trừ. Quét mẫu khóa trên tệp đang theo dõi VÀ tệp chưa theo dõi không bị loại trừ: sạch (gồm tệp mới `tests/unit/client-abort.test.ts`, không chứa chuỗi kết nối). Lịch sử: 2 giá trị không phải giữ chỗ — giá trị đã vô hiệu của SEC-004 và một giá trị giả 1 ký tự (INFO-19); cả hai khác mật khẩu đang dùng và bị PostgreSQL từ chối (`28P01`). Lần 5 không thêm chuỗi kết nối nào vào tệp hay lịch sử (chốt chặn số lượng vẫn 2). Chi tiết: mục 5.1. |
| SQL | 8 lời gọi `$queryRaw` (không `$executeRaw`), tất cả tagged template; không `Unsafe`, không `Prisma.raw`, không nối chuỗi SQL. Lần 5 không thêm câu SQL nào. |
| XSS / client | Không `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`; không web storage; CSRF token chỉ trong bộ nhớ; không URL ngoài. Lần 5 không đổi mã giao diện. |
| Xác thực | Tham số argon2 đúng; token/mật khẩu tạm CSPRNG; so sánh CSRF thời gian hằng; ngưỡng khóa bằng lệnh ghi có điều kiện trước khi xác minh. Lần 5 không đổi mã xác thực. |
| Phân quyền theo route | Mọi lời đăng ký route có guard quyền; `GET /api/healthz` là route công khai duy nhất. Lần 5 không thêm route. |
| Lỗi & log | Lỗi lạ → `500` + log error; lỗi 4xx của framework → `400` chung không log error; client ngắt kết nối không sinh log error; **lỗi máy chủ mang mã kết nối khi client còn kết nối → `500` + log error (SEC-007 đã sửa, kiểm chứng lần 5)**; lỗi sau khi đã gửi header được log rồi đóng kết nối; phản hồi lỗi không mang header lưu đệm của tệp; log pino chỉ method/đường dẫn không query/mã trạng thái; `REDACT_PATHS` hoạt động. Ghi chú khả dụng (không phải log): INFO-20. |
| Seed & vận hành | Không đổi `Dockerfile`, `docker-compose.yml`, `.env.example`, `prisma/seed.ts`, `src/models/env.ts`. Phần Docker là rà tĩnh có test, chưa chạy trên Docker thật. |
| Cơ sở dữ liệu | Không migration mới (2 migration); không đổi schema. |
| Phụ thuộc | `npm audit` 0 (cả hai chế độ); lockfile có integrity, chỉ registry npm; không `postinstall`. Lần 5 không đổi phụ thuộc. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

### 5.1. Bộ rà bí mật: quy tắc của phép kiểm lịch sử (giữ từ lần 4)

Nguyên nhân 3 test đỏ sau lần 3 (chuỗi kết nối giả viết liền trong tệp test của `security-qa`) và cách xử lý đã được ghi đầy đủ ở báo cáo lần 4; tóm tắt quy tắc còn hiệu lực:

1. Dữ liệu test KHÔNG viết liền chuỗi kết nối có mật khẩu cụ thể, kể cả giả (ghép lúc chạy từ hằng có tên). Tệp mới lần 5 (`tests/unit/client-abort.test.ts`) tuân thủ: không chứa chuỗi kết nối nào.
2. Phạm vi rà gồm cả tệp CHƯA theo dõi không bị `.gitignore` loại trừ, và tính cả thay đổi chưa commit như lịch sử tương lai — nên lỗi kiểu lần 3 bị bắt TRƯỚC khi commit.
3. Với mỗi giá trị không phải giữ chỗ từng ở vị trí mật khẩu: phải KHÁC mật khẩu đang dùng và KHÔNG đăng nhập được CSDL (`28P01`); phép so "là một phần của nhau" chỉ áp dụng cho giá trị dài ≥ 4 ký tự; giá trị ngắn hơn phải thuộc danh sách giá trị giả đã biết (hiện chỉ chữ `x`); chốt chặn số lượng giữ ở 2 (giá trị SEC-004 và INFO-19). Bất kỳ giá trị mới nào lọt vào đều làm test đỏ.

**Tự kiểm lần 5 (trạng thái "như đã commit"):** stage tệp mới bằng `git add -N` rồi chạy `static-analysis.test.ts` + `env-guard.test.ts` → 48/48; sau đó `git reset` trả chỉ mục về cũ. Không thêm giá trị nào vào lịch sử; chốt chặn số lượng vẫn 2. Đối chứng âm của bộ rà (thêm/bớt giá trị mới làm test đỏ/xanh đúng) đã xác lập ở lần 4, không lặp lại ở lần 5 vì quy tắc và mã test không đổi.

---

## 6. Giới hạn của đợt kiểm toán

- **Docker thật vẫn chưa được dựng:** Docker daemon không khả dụng; `Dockerfile`/`docker-compose.yml` chỉ rà tĩnh.
- **Không kiểm thử qua HTTPS/reverse proxy thật:** phép thử trên bản dựng dùng HTTP thuần tới thẳng tiến trình Node. Kết luận về INFO-20 (reverse proxy hấp thụ pipelining) dựa trên hành vi mặc định của nginx (không chuyển tiếp pipelining tới upstream, chỉ mở cổng trên loopback theo tài liệu), CHƯA đo qua nginx thật. Kiểu ngắt kết nối mà ứng dụng nhìn thấy khi có proxy đứng trước cũng chưa được đo.
- **SEC-007 — phần chưa kiểm được:** biểu hiện (ii) ở tầng pg dùng lỗi tiêm ở `pg.Client.prototype.query`; hệ tệp dùng lỗi tiêm ở `fs.stat`/`fs.createReadStream`; phần từ điểm tiêm trở đi (adapter, Prisma, Express, `errorHandler`, logger) là mã thật. Mất kết nối PostgreSQL THẬT qua proxy TCP cục bộ đã đo được `500` + log; chưa thử với PostgreSQL ở máy khác qua mạng thật, kết nối TLS tới CSDL, PgBouncer, hay khởi động lại chính tiến trình PostgreSQL.
- **INFO-20 — phần chưa kiểm được:** chưa xác định ngưỡng cạn mô tả tệp thực tế với giới hạn mặc định của production (không thực hiện phép tấn công cạn tài nguyên có chủ đích); chưa đo qua reverse proxy thật; chưa thử mitigation (`server.requestTimeout`/`maxRequestsPerSocket`) vì không sửa mã tính năng.
- **Phép đo ngắt kết nối phụ thuộc thời điểm:** các ca half-close/pipelining dựa vào việc yêu cầu bị ngắt đúng thời điểm. Trên máy này kết quả giống nhau ở các lần chạy; kết luận "không tìm thấy cách sinh log mức error" chỉ áp dụng cho các kiểu ngắt đã liệt kê.
- **Phần do Leader thực hiện, `security-qa` không dựa vào:** kết quả Leader báo (typecheck/build/test, 980 yêu cầu ngắt trên bản dựng, 1994/1994 ở lần 4) chỉ để đối chiếu; số liệu trong báo cáo này là của `security-qa` tự đo. Phép thử trình duyệt thật của Leader không được lặp lại.
- **Phần `security-qa` tự kiểm:** toàn bộ test trong `tests/` trên CSDL `bnc_test` (2 lần chạy toàn bộ: 2031/2031); các phép đo thăm dò bằng tệp test tạm trong `tests/security/` (`zz-probe-r5-i`, `zz-probe-r5-ii`, `zz-probe-r5-fd`, `zz-probe-r5-fd2` — đã xóa hết); các lần chạy bản dựng `dist/server/index.js` ở chế độ production trên cổng riêng (39484) với `bnc_test` qua proxy TCP cục bộ (39485) — tiến trình do `security-qa` khởi động, đã tự dừng và đã kiểm lại là không còn (cổng 39484/39485 không còn phản hồi, không còn tiến trình `dist/server/index.js`). Phép thử không tạo tài khoản/dữ liệu (chỉ dùng cookie phiên không tồn tại; dữ liệu seed qua `seedWorld`/`resetDb`).
- **Tránh cổng 3000/3001:** `security-qa` không khởi động gì ở các cổng này; chỉ dùng cổng 39484/39485; chỉ dừng tiến trình do chính mình khởi động.
- **Bản sao tạm / commit:** lần 5 KHÔNG tạo commit trong kho dự án và không `git clone`; trạng thái "như đã commit" được kiểm bằng `git add -N` rồi `git reset`. Không để lại thay đổi trong chỉ mục git.
- **Thiếu sót của các lần trước (giữ để ghi nhớ):** (1) lần 3 không rà tệp chưa theo dõi → INFO-19; (2) đề xuất sửa SEC-006 của lần 3 diễn đạt theo mã lỗi mà không nêu điều kiện "kết nối của client đã đóng" — góp phần dẫn tới SEC-007; (3) lần 3 dùng `ss` (không in gì trong môi trường này) để kiểm cổng 3000 — nay dùng `curl`/`pgrep`. Rà soát và test không chứng minh được "không còn lỗi"; kết luận chỉ áp dụng cho commit `a209340`.
- **Dữ liệu:** mọi test chạy trên `bnc_test` với dữ liệu tự tạo, chỉ dọn bằng `TRUNCATE … RESTART IDENTITY CASCADE`; không đụng `bnc_dev`; không `prisma migrate reset`/`db:reset`; không đặt `PRISMA_USER_CONSENT_FOR_DANGEROUS_AI_ACTION`.
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` sinh lại sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa. `security-qa` không commit, không push; thay đổi của lần 5 trong `tests/` (`tests/unit/client-abort.test.ts` mới; `tests/security/server-error-not-swallowed.test.ts` đổi tiêu đề/tên nhóm) và `AUDIT.md` đang ở cây làm việc.
