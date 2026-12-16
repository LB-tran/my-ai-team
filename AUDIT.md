# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `FAILED`
- **Ngày kiểm toán:** 2026-12-16
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** toàn bộ mã nguồn dự án (máy chủ `src/api`, `src/auth`, `src/controllers`, `src/core`, `src/models`, `src/services`, `prisma/`; giao diện `app/`, `src/pages`, `src/components`, `src/hooks`; vận hành `Dockerfile`, `docker-compose.yml`, `.env.example`, `.dockerignore`, `.gitignore`; lịch sử git), đối chiếu với `ARCHITECTURE.md` mục 4, 6, 7, 8 và 13.
- **Commit được kiểm toán:** `ee2cd6d` (nhánh `claude/epic-wozniak-lzdt8u`). Mã tính năng trong commit này giống hệt `1697400`; `ee2cd6d` chỉ thêm tệp trong `tests/` (commit do bên khác tạo, không phải `security-qa`). Cây làm việc tại thời điểm kết thúc: tệp đang được theo dõi duy nhất bị thay đổi là chính `AUDIT.md`; ngoài ra còn một số tệp test mới chưa commit trong `tests/`.
- **Lý do `FAILED`:** còn **14 test trượt** (đều là test cố ý giữ đỏ, gắn với 3 phát hiện) và còn **4 phát hiện MỞ mức Thấp** (SEC-001 … SEC-004). Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình.

---

## 1. Tóm tắt kết quả

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả |
|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 23 tệp, **1625 test: 1611 đạt, 14 trượt**; chạy 2 lần liên tiếp cho kết quả giống hệt (khoảng 50 giây). Không có `skip`/`todo`/`only`. |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi. |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công, không cảnh báo lỗi; `dist/server/index.js` 277,1 kB. |
| `npm audit` | 0 lỗ hổng. |
| `npm audit --omit=dev` | 0 lỗ hổng. |

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt |
|---|---|---|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, chống open redirect) | `tests/unit/*.test.ts` (8 tệp) | 662 | 662 | 0 |
| 2 | Xác thực & phiên | `tests/integration/auth-session.test.ts`, `tests/integration/login-uniformity.test.ts` | 67 | 66 | 1 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `tests/security/authorization-matrix.test.ts` | 265 | 265 | 0 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `tests/security/password-change-enforcement.test.ts` | 113 | 113 | 0 |
| 5 | IDOR & mass assignment | `tests/security/idor-mass-assignment.test.ts` | 22 | 22 | 0 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `tests/integration/report-workflow.test.ts`, `tests/integration/period.test.ts` | 78 | 78 | 0 |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `tests/integration/aggregation.test.ts` | 41 | 41 | 0 |
| 8 | Xuất Excel | `tests/integration/export.test.ts` | 14 | 14 | 0 |
| 9 | Đầu vào độc hại | `tests/security/malicious-input.test.ts` | 141 | 128 | 13 |
| 10 | Header HTTP, lỗi, SPA tĩnh, giới hạn tần suất | `tests/security/http-headers.test.ts`, `tests/security/internal-error.test.ts` | 38 | 38 | 0 |
| 11 | Nhật ký hệ thống & log HTTP | `tests/integration/audit-log.test.ts` | 72 | 72 | 0 |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, Docker) | `tests/security/static-analysis.test.ts` | 19 | 19 | 0 |
| | **Tổng** | 23 tệp | **1625** | **1611** | **14** |

### 1.3. Các test đang trượt (cố ý giữ đỏ cho tới khi sửa)

| Phát hiện | Tệp test | Số test đỏ | Nội dung |
|---|---|---:|---|
| SEC-001 | `tests/security/malicious-input.test.ts` (nhóm `[SEC-001]`) | 5 | Ký tự NUL trong chuỗi đầu vào trả 500 thay vì 4xx |
| SEC-002 | `tests/security/malicious-input.test.ts` (2 nhóm `[SEC-002]`) | 8 | Phần trăm-mã-hóa hỏng trên đường dẫn (6) và thân nén gzip hỏng (2) trả 500 thay vì 4xx |
| SEC-003 | `tests/integration/auth-session.test.ts` (test `[SEC-003]`) | 1 | Tài khoản đã khóa vẫn đổi được mật khẩu qua `/auth/change-password` |

SEC-004 (bí mật trong lịch sử git) không có test đỏ vì không thể sửa bằng mã; bằng chứng nêu ở mục 4.

### 1.4. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền: 100% route trong `src/api/routes/index.ts` có trong bảng kiểm (test so khớp trực tiếp với router), đúng ma trận mục 4 cho cả 4 vai trò và khách; yêu cầu bị từ chối không làm thay đổi bất kỳ bảng nào.
- IDOR: đơn vị A đọc/ghi báo cáo của đơn vị B hoặc C nhận `404` giống hệt đối tượng không tồn tại; danh sách luôn bị ép theo đơn vị của phiên; khóa lạ trong thân (`role`, `unitId`, `status`, `version`...) bị từ chối `400`, CSDL không đổi.
- CSRF: mọi endpoint ghi từ chối khi thiếu/sai token (`403 CSRF_INVALID`), token gắn với phiên, kiểm tra `Origin` và `Sec-Fetch-Site`.
- Đăng nhập: phản hồi đồng nhất, đúng một lần `argon2.verify` ở mọi nhánh, khóa sau 5 lần sai (bộ đếm nguyên tử, không kéo dài khi đang khóa), không cố định phiên, cookie `HttpOnly`/`SameSite=Strict`/`Secure` (production).
- SQL injection: payload trơ ở mọi tham số kể cả tham số đi vào SQL thô; không có `$queryRawUnsafe`/`$executeRawUnsafe`.
- XSS: không có sink HTML nguy hiểm; payload trả về dạng JSON kèm `nosniff`; CSP đúng từng chỉ thị.
- Xuất Excel: không có công thức, không ô chữ nào bắt đầu bằng ký tự nguy hiểm (kể cả tab, CR, LF và ký tự toàn chiều rộng); tên tệp do máy chủ tạo, ASCII an toàn.
- Đồng thời: mọi cuộc đua đã thử (lưu×8, gửi+lưu, duyệt+trả, rút+duyệt, đóng kỳ+gửi...) cho đúng một bên thắng, `version` nhất quán.
- Tổng hợp: khớp chính xác với số tính tay (0,1+0,2=0,3; 1,505→1,51; số thập phân lớn).

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu: argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `src/auth/password.ts:13-18` (argon2id, 19456 KiB, t=2, p=1), `:58` chính sách, `:83-94` sinh bằng `randomInt`. Test: `tests/unit/password.test.ts` (41), `tests/integration/auth-session.test.ts` (đổi mật khẩu, mật khẩu tạm, `mustChangePassword`). |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `src/auth/session.ts:33` (`randomBytes(32)`), `:29` (SHA-256), `:144-150` (cờ cookie), `:84-100` (hết hạn, nạp lại người dùng). Test: `auth-session.test.ts` (cờ cookie, `Secure` + HSTS ở production, hết hạn nhàn rỗi/tuyệt đối, thu hồi khi đăng xuất/đổi mật khẩu/đặt lại/vô hiệu hóa/đổi vai trò, không cố định phiên). |
| 3 | CSRF: token theo phiên, so sánh thời gian hằng, quy tắc đăng nhập | Đạt | `src/auth/csrf.ts:16-20` (`timingSafeEqual`), `src/auth/middleware.ts:128-144`. Test: `tests/security/csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: khóa, giới hạn theo IP, phản hồi đồng nhất | **Không đạt (một phần)** | Đường đăng nhập đạt: `src/auth/auth-service.ts:52-64, 95-107`, `src/api/middleware/rate-limit.ts:8-24`; test `login-uniformity.test.ts` (8), `http-headers.test.ts` (rate limit, giả mạo `X-Forwarded-For` ở cả `TRUST_PROXY=0` và `1`). Chưa đạt: khóa tài khoản không có hiệu lực với `/auth/change-password` → **SEC-003**. |
| 5 | Buộc đổi mật khẩu | Đạt | `src/auth/middleware.ts:157-171`. Test: `password-change-enforcement.test.ts` (113, gồm các biến thể đường dẫn nhằm né). |
| 6 | Phân quyền ở middleware + phạm vi đơn vị ở service; không tin client | Đạt | `src/api/routes/index.ts` (mọi route có guard), `src/core/permissions.ts`, kiểm tra phạm vi trong `src/services/report-service.ts`. Test: `authorization-matrix.test.ts` (265), `idor-mass-assignment.test.ts` (22). |
| 7 | Dữ liệu vào: zod strict, giới hạn 200 KB, Prisma tham số hóa | **Không đạt (một phần)** | Đạt: zod `strictObject`, giới hạn 200 KB (kể cả bom gzip), không SQL thô không an toàn (`static-analysis.test.ts`). Chưa đạt: chuỗi chứa ký tự NUL không bị từ chối ở tầng kiểm tra dữ liệu → **SEC-001**. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `src/api/middleware/security.ts:8-22`. Test: `http-headers.test.ts` (từng chỉ thị CSP), `static-analysis.test.ts` (không sink HTML, không web storage, không tài nguyên ngoài, `index.html` không script nội tuyến). |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `src/api/middleware/security.ts:23-35`, `src/api/app.ts:55,60`. Test: `http-headers.test.ts` (trên 11 loại phản hồi kể cả lỗi và 429). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server tạo | Đạt | `src/services/export-service.ts:25-30, 52-63`. Test: `export.test.ts` (14), `tests/unit/sanitize.test.ts` (61). |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | 31 mã hành động khớp mục 8; mỗi hành động đúng một bản ghi; thao tác thất bại không ghi; không bí mật trong CSDL, qua API, hay trong log pino (`src/api/middleware/logger.ts:9-25, 45-52`). Test: `audit-log.test.ts` (72). Ghi chú: INFO-01. |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ; seed không có mật khẩu mặc định | **Không đạt (một phần)** | Đạt: `.env` không được theo dõi và chưa từng có trong lịch sử; `prisma/seed.ts:39-50, 203-206` lấy mật khẩu từ môi trường và từ chối mật khẩu yếu; `.env.example` chỉ có giá trị giữ chỗ. Chưa đạt: mật khẩu CSDL cục bộ nằm trong lịch sử git → **SEC-004**. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | Đạt (có ghi chú) | `src/api/middleware/error-handler.ts:28-43`. Test: `internal-error.test.ts` (5). Ghi chú: SEC-001 và SEC-002 làm lỗi phía client bị trả thành 500 (sai mã lỗi theo mục 7.1) nhưng không lộ thông tin. |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt | `src/services/report-service.ts:260` (khóa kỳ `FOR SHARE`) và CAS `updateMany`. Test: `report-workflow.test.ts` (các cuộc đua bằng `Promise.all`). |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `npm audit --omit=dev`: 0 lỗ hổng. Ghi chú: INFO-10 về khối `overrides`. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu đều có test và đạt. |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên chỉ lưu SHA-256; cookie `Secure` và HSTS ở production. TLS do reverse proxy đảm nhiệm, ngoài phạm vi mã nguồn. |
| A03 Injection | Đạt (có ghi chú) | SQLi, XSS, formula injection, chèn header qua tên tệp đều không khai thác được. SEC-001 là thiếu chuẩn hóa đầu vào (gây 500), không phải chèn lệnh. |
| A04 Insecure Design | Đạt (có ghi chú) | Máy trạng thái báo cáo và kỳ chặt chẽ. Khe hở thiết kế: SEC-003. |
| A05 Security Misconfiguration | Đạt (có ghi chú) | Header, CSP, không CORS, lỗi chung chung. SEC-002 (ánh xạ sai mã lỗi của framework). Lưu ý cấu hình `TRUST_PROXY`: INFO-05. |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0 lỗ hổng; `package-lock.json` có integrity, chỉ lấy từ registry npm. |
| A07 Identification and Authentication Failures | **Không đạt (một phần)** | Đăng nhập, khóa, phiên đạt. SEC-003 (khóa không chặn dò qua đổi mật khẩu); SEC-004 (thông tin đăng nhập CSDL cục bộ trong lịch sử git). |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; không giải tuần tự dữ liệu không tin cậy ngoài JSON có kiểm tra bằng zod. |
| A09 Security Logging and Monitoring Failures | Đạt | Nhật ký đủ hành động, không bí mật, chỉ ghi thêm (không có API sửa/xóa). |
| A10 Server-Side Request Forgery | Không áp dụng | Mã máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng (đã quét: không `fetch`/`http.request`/thư viện HTTP client). |

---

## 4. Danh sách phát hiện

### SEC-001 — Ký tự NUL (U+0000) trong chuỗi đầu vào gây lỗi 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí:** `src/models/schemas/common.ts:11` (`idSchema`), `:14-15` (`reqString`), `:18-22` (`optString`), `:53` (`searchQuery`); `src/models/schemas/auth.ts:5` (`loginBody.username`); `src/models/schemas/aggregation.ts:42` (`action`). Nơi sửa tập trung hợp lý: `src/models/schemas/validate.ts`.
- **Mô tả:** Các schema zod chấp nhận chuỗi chứa U+0000. PostgreSQL không lưu được byte 0x00 trong cột văn bản nên Prisma ném lỗi, `errorHandler` trả `500 INTERNAL_ERROR`. Đây là lỗi dữ liệu vào, theo mục 7.1 phải là `400 VALIDATION_ERROR` (hoặc `401`/`404` tùy ngữ cảnh). Điểm vào đầu tiên **không cần đăng nhập**. Không lộ thông tin (thông báo chung chung), không thay đổi dữ liệu; tác hại là sinh lỗi 500 và dòng log mức error theo ý kẻ tấn công (gây nhiễu giám sát, cảnh báo giả).
- **Tái hiện:**
  - Chưa đăng nhập: `POST /api/auth/login` với thân `{"username":"a\u0000b","password":"x"}` → `500`.
  - Đã đăng nhập: `GET /api/reports/%00`, `GET /api/users/a%00b`, `GET /api/users?search=%00`, `GET /api/units?search=a%00`, `GET /api/indicators?search=a%00`, `GET /api/reports?periodId=a%00`, `GET /api/periods?templateId=a%00`, `GET /api/audit-logs?action=%00`, `GET /api/aggregation/range?templateId=a%00&year=2026&fromIndex=1&toIndex=2` → `500`.
  - Thân JSON: `POST /api/fields` với `name` chứa `\u0000`; `POST /api/users` với `fullName` chứa `\u0000`; `PATCH /api/users/:id` với `position` chứa `\u0000`; `POST /api/reports/:id/return` với `reason` chứa `\u0000`; `PUT /api/reports/:id/values` với ghi chú chứa `\u0000` → `500`.
  - Test tự động: 5 test nhóm `[SEC-001]` trong `tests/security/malicious-input.test.ts`.
- **Đề xuất sửa:** Từ chối U+0000 ở tầng kiểm tra dữ liệu, tốt nhất là một chỗ dùng chung: trong `validate()` duyệt đệ quy `body`/`query`/`params` và trả `400 VALIDATION_ERROR` nếu có chuỗi chứa `\u0000`; hoặc thêm `.refine()` vào `idSchema`, `reqString`, `optString`, `searchQuery` và các `z.string()` dùng trực tiếp. Nên đồng thời cân nhắc từ chối các ký tự điều khiển C0 khác (trừ tab, xuống dòng) ở các trường tên/mã. Với đăng nhập, tên đăng nhập sai định dạng nên dẫn tới `400` hoặc `401 INVALID_CREDENTIALS`, không phải `500`.

### SEC-002 — Lỗi 4xx của framework bị ánh xạ thành 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí:** `src/api/middleware/error-handler.ts:6-23` (`fromBodyParser`) và `:28-43` (`errorHandler`).
- **Mô tả:** `errorHandler` chỉ nhận diện `AppError` và một số `type` của body-parser; mọi lỗi khác đều thành `500 INTERNAL_ERROR`, kể cả lỗi mà Express/body-parser đã gắn `status` 4xx. Hai trường hợp đã xác nhận: (a) tham số đường dẫn có phần trăm-mã-hóa hỏng (router ném `URIError` với `status = 400`); (b) thân gửi kèm `Content-Encoding: gzip` nhưng dữ liệu không phải gzip (lỗi giải nén với `status = 400`). Cả hai đều kích hoạt được **khi chưa đăng nhập**. Không lộ thông tin; tác hại giống SEC-001 (500 và log error theo ý kẻ tấn công, sai mã lỗi so với mục 7.1).
- **Tái hiện:**
  - `GET /api/reports/%E0%A4%A` (chưa đăng nhập hoặc đã đăng nhập), `GET /api/users/%`, `GET /api/periods/%zz/progress`, `GET /api/aggregation/periods/%C0%`, `GET /api/templates/%ff%` → `500`.
  - `POST /api/auth/login` (chưa đăng nhập) hoặc `POST /api/fields` (đã đăng nhập) với header `Content-Type: application/json`, `Content-Encoding: gzip` và thân là byte rác → `500`.
  - Test tự động: 8 test thuộc 2 nhóm `[SEC-002]` trong `tests/security/malicious-input.test.ts`.
- **Đề xuất sửa:** Trong `errorHandler`, với lỗi không phải `AppError`: nếu `err.status`/`err.statusCode` nằm trong 400–499 thì trả `400 VALIDATION_ERROR` với thông báo chung (ví dụ "Yêu cầu không hợp lệ."), không đưa `err.message` ra ngoài; bổ sung nhận diện `URIError` và các lỗi giải nén của body-parser. Chỉ lỗi còn lại mới thành `500` và ghi log.

### SEC-003 — Khóa tài khoản không chặn được việc dò mật khẩu qua endpoint đổi mật khẩu

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Vị trí:** `src/auth/auth-service.ts:157-185` (`changePassword`, đặc biệt dòng 165-166 và 180); liên quan `src/auth/auth-service.ts:52-64` (`registerFailure`) và `src/auth/session.ts:84-100` (`validateSession` không xét trạng thái khóa).
- **Mô tả:** Theo mục 13.8, lần nhập sai mật khẩu hiện tại ở `POST /api/auth/change-password` được tính vào bộ đếm khóa; chú thích trong mã nêu mục đích là chống dò mật khẩu bằng phiên bị đánh cắp. Thực tế sau 5 lần sai, `lockedUntil` được đặt nhưng `changePassword` không kiểm tra `lockedUntil`, phiên hiện tại vẫn hợp lệ, và lần thử kế tiếp với mật khẩu đúng vẫn thành công (đồng thời xóa luôn trạng thái khóa ở dòng 180). Hệ quả: (1) người nắm một phiên hợp lệ của nạn nhân có thể thử mật khẩu hiện tại không giới hạn số lần, chỉ bị chặn bởi giới hạn chung 600 yêu cầu/phút theo IP; biết được mật khẩu thì duy trì được quyền truy cập sau khi phiên hết hạn; (2) tác dụng phụ là người dùng thật bị khóa đăng nhập 15 phút trong khi phiên của kẻ tấn công vẫn dùng được. Mức Thấp vì cần điều kiện tiên quyết là đã chiếm được phiên, và chính sách mật khẩu 12 ký tự làm việc dò trực tuyến khó thành công. Đây không trái quyết định 13.8 mà là phần còn thiếu để quyết định đó đạt mục đích.
- **Tái hiện:** Đăng nhập, gọi `POST /api/auth/change-password` 5 lần với `currentPassword` sai (mỗi lần `400`); kiểm tra CSDL thấy `lockedUntil` ở tương lai; gọi lần thứ 6 với `currentPassword` đúng → `204`, mật khẩu đổi thành công. Test tự động: `[SEC-003]` trong `tests/integration/auth-session.test.ts`.
- **Đề xuất sửa:** Trong `changePassword`, trước khi `verifyPassword`, nếu `user.lockedUntil > now` thì từ chối (ví dụ `400 VALIDATION_ERROR` tại `currentPassword` với thông báo tài khoản tạm khóa, hoặc `429 RATE_LIMITED`) và không xác minh mật khẩu. Nên cân nhắc thêm: khi lần sai ở endpoint này làm kích hoạt khóa thì thu hồi mọi phiên của người dùng (`revokeUserSessions`), để phiên bị đánh cắp không còn dùng được.

### SEC-004 — Mật khẩu CSDL cục bộ nằm trong lịch sử git đã đẩy lên remote

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ
- **Sub-agent chịu trách nhiệm:** Leader (tệp `ARCHITECTURE.md` do Leader quản lý), phối hợp `ops-docs` nếu cần cập nhật hướng dẫn.
- **Vị trí:** `ARCHITECTURE.md:143` trong 13 commit từ `b85c73a` đến `1e994dd`; đã được gỡ khỏi tệp ở commit `6282482` nên bản hiện tại (HEAD) sạch. Các commit này đã có trên `origin/claude/epic-wozniak-lzdt8u`.
- **Mô tả:** Chuỗi kết nối PostgreSQL kèm mật khẩu thật của vai trò CSDL cục bộ từng được ghi trong tài liệu kiến trúc và vẫn đọc được qua `git log -p`. Tệp `.env` cục bộ hiện vẫn dùng đúng mật khẩu đó. Đây là CSDL phát triển chỉ nghe trên `localhost` nên rủi ro thực tế thấp, nhưng trái yêu cầu mục 8.12 (bí mật chỉ qua biến môi trường) và giá trị này sẽ theo kho mã tới bất kỳ ai được chia sẻ. Không tìm thấy bí mật nào khác: `.env` chưa từng được commit; giá trị `SEED_*` không xuất hiện trong lịch sử hay tệp được theo dõi; không có khóa API, khóa riêng, token hay hash argon2 thật trong kho.
- **Tái hiện:** `git show b85c73a:ARCHITECTURE.md | sed -n 143p`, hoặc `git log --all --oneline -S"<mật khẩu trong .env>"` trả về `b85c73a` và `6282482`.
- **Đề xuất sửa:** Đổi mật khẩu vai trò CSDL cục bộ (`ALTER ROLE ... PASSWORD ...`) và cập nhật `.env` (cả `DATABASE_URL` lẫn `TEST_DATABASE_URL`); sau khi đổi, giá trị trong lịch sử hết tác dụng và phát hiện có thể chuyển sang ĐÃ SỬA. Tuyệt đối không dùng lại mật khẩu này cho môi trường thật. Nếu kho mã sẽ được chia sẻ rộng hơn, cân nhắc viết lại lịch sử (cần người dùng đồng ý vì phải force-push).

### Mục "Thông tin" (khuyến nghị cải tiến, không chặn)

| Mã | Phụ trách | Vị trí | Nội dung |
|---|---|---|---|
| INFO-01 | `core-lead` | `src/services/audit-service.ts:30`; `src/auth/auth-service.ts:183`; `src/auth/account-service.ts:215, 236` | Biểu thức lọc khóa nhạy cảm có từ `session` nên loại luôn khóa `revokedSessions` (chỉ là số đếm) khỏi `detail`. Mất một thông tin điều tra hữu ích; nên đổi tên khóa (ví dụ `revokedCount`) hoặc thu hẹp biểu thức. |
| INFO-02 | `backend` | `src/models/repositories/helpers.ts:10`; `src/auth/account-service.ts:56-58`; `src/services/audit-service.ts:120` | Prisma `contains`/`startsWith` không escape `%` và `_`, nên từ khóa tìm kiếm và bộ lọc tiền tố `action` được hiểu như mẫu LIKE. Truy vấn vẫn tham số hóa, kết quả vẫn trong phạm vi quyền của người gọi; chỉ là sai lệch ngữ nghĩa tìm kiếm. Nên escape hai ký tự này. |
| INFO-03 | `backend` | `src/models/schemas/validate.ts:43-45` | Với zod 4, `issue.input` không có nên trường sai kiểu nhận thông báo "Trường này là bắt buộc." thay vì "Giá trị không đúng kiểu dữ liệu.". Chỉ ảnh hưởng thông báo. |
| INFO-04 | Leader | Mục 8.4 | Khóa tài khoản theo số lần sai cho phép người biết tên đăng nhập cố ý khóa tài khoản người khác 15 phút. Đây là đánh đổi cố hữu của yêu cầu 8.4; giới hạn tần suất theo IP đã giảm nhẹ. |
| INFO-05 | `ops-docs` | `docker-compose.yml:56`; `.env.example:20` | Giá trị mặc định `TRUST_PROXY` khác nhau (Compose: 0; mẫu: 1). Đặt 0 khi đứng sau reverse proxy làm mọi người dùng chung một IP với bộ đếm tần suất; đặt 1 khi không có proxy cho phép giả mạo `X-Forwarded-For`. Nên nhấn mạnh trong hướng dẫn triển khai và thống nhất mặc định. |
| INFO-06 | `backend` / `ops-docs` | `prisma/seed.ts:203-206, 417` | Seed không từ chối `SEED_DEMO_DATA=true` khi `NODE_ENV=production`; các tài khoản demo dùng chung một mật khẩu. Đã có cảnh báo trong `.env.example`; nên chặn hẳn ở production hoặc yêu cầu thêm cờ xác nhận. |
| INFO-07 | `backend` / `core-lead` | `src/models/repositories/unit-repository.ts:103`; `src/auth/session.ts:96` | Vô hiệu hóa một đơn vị không vô hiệu hóa tài khoản và phiên của đơn vị đó; người dùng vẫn đăng nhập và thao tác trên báo cáo đã có (phù hợp quyết định 13.5 về dữ liệu, nhưng chưa nêu rõ về tài khoản). Nên Leader quyết định rõ. |
| INFO-08 | `core-lead` | `src/auth/account-service.ts:104, 227` | Mật khẩu tạm không có thời hạn hiệu lực. Nên cân nhắc hết hạn sau một khoảng thời gian. |
| INFO-09 | `ops-docs` | `Dockerfile:23-25`; `docker-compose.yml:9, 45-69`; `.env.example:54` | Tầng `migrate` chạy bằng root (image runtime đã dùng `USER node`); image nền chưa ghim digest; service `app` chưa có `read_only`, `cap_drop`, `no-new-privileges`; Compose chỉ kiểm tra `POSTGRES_PASSWORD` khác rỗng nên vẫn chấp nhận giá trị giữ chỗ `DOI_MAT_KHAU`. |
| INFO-10 | Leader | `package.json` (khối `overrides`) | `effect ^3.22.6` (ghi đè bản 3.20.0 mà `@prisma/config` ghim; chỉ dùng cho công cụ dòng lệnh Prisma) và `minimatch ^11.0.13` (ghi đè `^10.2.2` của `archiver-node`/`readdir-glob` thuộc `write-excel-file`, là nâng phiên bản chính trên đường chạy thật). Cả hai nhằm giữ `npm audit` sạch và đã được kiểm chứng chức năng qua `prisma migrate deploy`, `prisma generate` và 14 test xuất Excel. Nên gỡ khi thư viện gốc phát hành bản vá. |
| INFO-11 | `backend` | `src/api/app.ts:46` | Khi có SPA, yêu cầu GET tới `/API/...` (chữ hoa) không khớp tiền tố `/api` ở bước fallback nên trả `index.html` thay vì 404 JSON. Không lộ dữ liệu. |
| INFO-12 | `backend` | `src/models/repositories/*.ts` (các hàm `update*`) | `PATCH` không có thay đổi thực tế vẫn ghi một bản ghi nhật ký; `valueType` của chỉ tiêu đổi được sau khi đã có số liệu. Nên cân nhắc. |
| INFO-13 | `backend` | `src/auth/session.ts:18` | Cookie phiên chưa dùng tiền tố `__Host-`. Tùy chọn tăng cường khi triển khai sau HTTPS. |
| INFO-14 | `backend` | `src/models/schemas/auth.ts:5`; `src/auth/auth-service.ts:79` | Nếu người dùng gõ nhầm mật khẩu vào ô tên đăng nhập, chuỗi đó (tối đa 50 ký tự) được lưu ở `actorUsername` của bản ghi `auth.login.failure`. Chỉ ADMIN xem được; có thể giảm bằng cách chỉ lưu khi khớp `USERNAME_PATTERN`. |
| INFO-15 | `backend` | `src/api/middleware/rate-limit.ts:11-21` | Bộ đếm tần suất lưu trong bộ nhớ tiến trình: mất khi khởi động lại và không dùng chung nếu chạy nhiều bản. Phù hợp triển khai một bản như Compose hiện tại. |

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử, được `.gitignore` và `.dockerignore` loại trừ. Quét mẫu khóa (PEM, AWS, GitHub, Slack, `sk-`, JWT, hash argon2, chuỗi kết nối có mật khẩu) trên tệp đang theo dõi: sạch. Lịch sử: chỉ có SEC-004. |
| SQL | 7 lời gọi `$queryRaw` (không có `$executeRaw`), tất cả là tagged template; không `Unsafe`, không `Prisma.raw`, không nối chuỗi SQL. |
| XSS / client | Không `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`; không dùng web storage hay `document.cookie`; CSRF token chỉ giữ trong bộ nhớ; không URL ngoài, không `target=_blank`; chuyển hướng sau đăng nhập đi qua `app/lib/safe-redirect.ts` (đã test 33 trường hợp). |
| Xác thực | Tham số argon2 đúng mục 8.1; token và mật khẩu tạm sinh bằng CSPRNG; so sánh CSRF thời gian hằng; không lộ sự tồn tại của tài khoản; `TRUST_PROXY` đã test ở cả 0 và 1. |
| Phân quyền theo route | 51 lời đăng ký route trong `src/api/routes/index.ts` đều có guard quyền; `GET /api/healthz` là route công khai duy nhất. |
| Lỗi & log | Lỗi lạ trả thông báo chung; log pino chỉ có method, đường dẫn không query, mã trạng thái; danh sách che `REDACT_PATHS` hoạt động trên logger thật. |
| Seed & vận hành | Seed lấy mật khẩu từ môi trường, kiểm tra chính sách; image runtime chạy bằng `node`, cài bằng `npm ci --omit=dev`; CSDL không publish cổng; ứng dụng mặc định bind `127.0.0.1`; service `app` không nhận biến `SEED_*`. |
| Phụ thuộc | `npm audit` 0 lỗ hổng (cả hai chế độ); lockfile có integrity, chỉ nguồn registry npm; không có script `postinstall`. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

---

## 6. Giới hạn của đợt kiểm toán

- **Không build/chạy được Docker:** Docker daemon không khả dụng trong môi trường kiểm toán, nên `Dockerfile` và `docker-compose.yml` chỉ được rà soát tĩnh; chưa kiểm chứng image thực tế, healthcheck hay luồng migrate trong container.
- **Không kiểm thử trên trình duyệt thật:** giao diện React chỉ được rà soát tĩnh và test hàm thuần; chưa chạy kiểm thử đầu-cuối, chưa xác nhận CSP không làm hỏng giao diện trên trình duyệt, chưa kiểm tra hành vi `SameSite`/`Secure` của trình duyệt.
- **Không kiểm thử qua HTTPS/reverse proxy thật:** HSTS, cookie `Secure` và `TRUST_PROXY` được kiểm bằng Supertest với biến môi trường giả lập, không phải hạ tầng thật.
- **Thời gian xử lý đăng nhập:** tính đồng nhất được kiểm bằng cách đếm số lần gọi `argon2.verify` ở mọi nhánh, không đo thống kê thời gian thực.
- **Tải và từ chối dịch vụ:** không thử tải lớn; giới hạn tần suất chỉ kiểm ở mức chức năng với ngưỡng thấp.
- **Dữ liệu:** mọi test chạy trên CSDL `bnc_test` với dữ liệu tự tạo; không đụng `bnc_dev`, không dùng seed demo. Chưa kiểm thử trên khối lượng dữ liệu lớn.
- **Tiến trình ở cổng 3000:** `security-qa` không dừng hay khởi động tiến trình nào. Đầu đợt kiểm toán `GET /api/healthz` ở cổng 3000 trả 200; tại thời điểm kết thúc cổng này không còn phản hồi (không rõ nguyên nhân, không do thao tác của `security-qa`).
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` đã sinh lại các sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa; `security-qa` không commit, không push.
- **Phạm vi phát hiện:** rà soát thủ công và test không thể chứng minh không còn lỗi; kết luận chỉ áp dụng cho commit nêu trên.
