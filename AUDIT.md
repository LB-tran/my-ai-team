# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `FAILED`
- **Lần kiểm toán:** 2 (kiểm toán lại sau vòng sửa theo `ARCHITECTURE.md` mục 13.A; lần 1 kết thúc ở commit `1aa16d8` với 4 phát hiện mức Thấp và 14 test đỏ)
- **Ngày kiểm toán:** 2026-12-16
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** (a) kiểm chứng độc lập các bản sửa SEC-001 … SEC-004 và các mục "Thông tin"; (b) rà hồi quy toàn bộ phần mã thay đổi giữa `1aa16d8` và HEAD (22 tệp ngoài `tests/`, +330/−49 dòng: `src/models/schemas/validate.ts`, `src/api/middleware/error-handler.ts`, `src/api/app.ts`, `src/core/like.ts`, `src/models/repositories/helpers.ts`, `src/models/repositories/indicator-repository.ts`, `src/models/env.ts`, `src/auth/auth-service.ts`, `src/auth/session.ts`, `src/auth/account-service.ts`, `src/services/audit-service.ts`, `prisma/seed.ts`, 3 component giao diện, `Dockerfile`, `docker-compose.yml`, `.env.example`, tài liệu); (c) bổ sung test cho hành vi mới theo các quyết định 13.13 – 13.25; (d) chạy lại toàn bộ lệnh kiểm tra; (e) đối chiếu lại `ARCHITECTURE.md` mục 8 và OWASP Top 10.
- **Commit được kiểm toán:** `910f887` (nhánh `claude/epic-wozniak-lzdt8u`). Mã tính năng tại commit này giống hệt `8aa5fa0`; `dc2c18a` chỉ sửa tài liệu và `910f887` chỉ thêm tệp trong `tests/` (commit do bên khác tạo, không phải `security-qa`). Cây làm việc khi kết thúc: chỉ có thay đổi trong `tests/` và chính `AUDIT.md`.
- **Lý do `FAILED`:** còn **1 phát hiện MỞ mức Thấp** (SEC-005, mới phát hiện ở lần 2, thuộc `core-lead`) và còn **3 test trượt** (cố ý giữ đỏ, gắn với SEC-005). Bốn phát hiện của lần 1 (SEC-001 … SEC-004) đã được sửa đúng và đủ theo kiểm chứng độc lập. Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình.

---

## 1. Tóm tắt kết quả

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả lần 2 | Lần 1 (tham chiếu) |
|---|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 31 tệp, **1879 test: 1876 đạt, 3 trượt**; kết quả ổn định qua các lần chạy toàn bộ (khoảng 100 giây). Không có `skip`/`todo`/`only`. | 23 tệp, 1625 test: 1611 đạt, 14 trượt |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi. | Sạch |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công; `dist/server/index.js` 280,1 kB. | Thành công |
| `npm audit` | 0 lỗ hổng. | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 |

Trước khi sửa/thêm test, bộ test của lần 1 chạy trên mã đã sửa (`8aa5fa0`) cho 23 tệp, 1625/1625 đạt — khớp với số Leader báo.

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt | Lần 1 |
|---|---|---|---:|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, `escapeLike`, chống open redirect) | `tests/unit/*.test.ts` (9 tệp; mới: `like.test.ts`) | 738 | 738 | 0 | 662 |
| 2 | Xác thực, phiên, khóa tài khoản | `tests/integration/auth-session.test.ts` (59), `login-uniformity.test.ts` (12), `change-password-lockout.test.ts` (14, mới), `unit-inactive.test.ts` (11, mới); `tests/security/lockout-race.test.ts` (4, mới) | 100 | 97 | 3 | 67 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 | 93 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `tests/security/authorization-matrix.test.ts` | 265 | 265 | 0 | 265 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `tests/security/password-change-enforcement.test.ts` | 113 | 113 | 0 | 113 |
| 5 | IDOR & mass assignment | `tests/security/idor-mass-assignment.test.ts` | 22 | 22 | 0 | 22 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `tests/integration/report-workflow.test.ts` (44), `period.test.ts` (34) | 78 | 78 | 0 | 78 |
| 6b | Danh mục: chặn đổi kiểu giá trị (13.17), thông báo kiểm tra dữ liệu (INFO-03) | `tests/integration/indicator-value-type.test.ts` (10, mới), `validation-messages.test.ts` (9, mới) | 19 | 19 | 0 | — |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `tests/integration/aggregation.test.ts` | 41 | 41 | 0 | 41 |
| 8 | Xuất Excel | `tests/integration/export.test.ts` | 14 | 14 | 0 | 14 |
| 9 | Đầu vào độc hại, tìm kiếm theo nghĩa đen | `tests/security/malicious-input.test.ts` (180), `literal-search.test.ts` (8, mới) | 188 | 188 | 0 | 141 |
| 10 | Header HTTP, lỗi, SPA tĩnh, giới hạn tần suất | `tests/security/http-headers.test.ts` (47), `internal-error.test.ts` (34) | 81 | 81 | 0 | 38 |
| 11 | Nhật ký hệ thống & log HTTP | `tests/integration/audit-log.test.ts` | 90 | 90 | 0 | 72 |
| 12 | Seed: chặn dữ liệu mẫu ở production (13.18) | `tests/integration/seed-guard.test.ts` (mới; chạy `prisma/seed.ts` thật trong tiến trình con) | 8 | 8 | 0 | — |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, lịch sử git, Docker/Compose) | `tests/security/static-analysis.test.ts` | 29 | 29 | 0 | 19 |
| | **Tổng** | 31 tệp (unit 9, integration 12, security 10) | **1879** | **1876** | **3** | 1625 |

So với lần 1: thêm 8 tệp test và 254 test; không test nào bị xóa, bỏ qua hay hạ khẳng định. 14 test đỏ của lần 1 (SEC-001, SEC-002, SEC-003) nay đều xanh, được giữ lại làm test hồi quy và được mở rộng thêm biến thể; chú thích "giữ test ĐỎ" trong các test đó đã được sửa thành "đã sửa, hồi quy" cho đúng thực tế.

### 1.3. Các test đang trượt (cố ý giữ đỏ cho tới khi sửa)

| Phát hiện | Tệp test | Số test đỏ | Nội dung |
|---|---|---:|---|
| SEC-005 | `tests/security/lockout-race.test.ts` (nhóm `[SEC-005]`) | 3 | (1) Đăng nhập với giới hạn tần suất mặc định: lần đoán ĐÚNG gửi sau khi ≥ 10 lần đoán sai đang được xử lý vẫn tạo được phiên (mong đợi 401, thực tế 200). (2) Đổi mật khẩu với mật khẩu mới không đạt chính sách: lần đoán đúng thứ ≥ 11 bị lộ qua lỗi ở `newPassword`. (3) Đổi mật khẩu với mật khẩu mới hợp lệ: mật khẩu không đổi (đúng), nhưng lần đoán đúng nhận thông báo "tạm khóa" khác hẳn thông báo "không đúng" của các lần đoán sai. |

Test thứ tư trong tệp (đối chứng tuần tự: 5 lần sai rồi lần thứ 6 đúng bị từ chối) đạt. Ba test đỏ cho kết quả giống nhau ở mọi lần chạy riêng lẻ lẫn chạy toàn bộ.

### 1.4. Kết quả kiểm chứng các bản sửa của lần 1

| Phát hiện | Tình trạng | Tóm tắt kiểm chứng độc lập (chi tiết ở mục 4) |
|---|---|---|
| SEC-001 | ĐÃ SỬA | Mọi biến thể NUL đã thử (đường dẫn, query, thân, tên khóa, mảng lồng, lồng sâu 2000 tầng, cookie, byte NUL thô trên socket) đều bị từ chối bằng 4xx trước khi chạm CSDL; không chặn nhầm dữ liệu hợp lệ. |
| SEC-002 | ĐÃ SỬA | 10 dạng URI hỏng, 7 dạng thân nén hỏng (gzip/deflate/br, cắt cụt, rỗng) → `400` chung; lỗi 5xx thật vẫn là `500` kèm log mức error. Phát hiện thêm một biến thể mà lần 1 bỏ sót (Range/điều kiện không thỏa trên tệp tĩnh) cũng đã hết trả 500. |
| SEC-003 | ĐÃ SỬA | Kịch bản đã báo (5 lần sai rồi lần thứ 6 đúng) nay bị chặn: tài khoản khóa, mọi phiên bị thu hồi, mật khẩu không đổi. Phần còn hở khi các yêu cầu tới song song được tách thành SEC-005. |
| SEC-004 | ĐÃ SỬA | Giá trị trong lịch sử git khác giá trị hiện tại và không còn kết nối được vào PostgreSQL (lỗi xác thực `28P01`); giá trị hiện tại không có trong bất kỳ commit nào. Lịch sử chưa được viết lại (quyết định 13.25). |

### 1.5. Kiểm chứng hành vi mới theo `ARCHITECTURE.md` mục 13.A

| Quyết định | Nội dung | Kết quả | Test |
|---|---|---|---|
| 13.13 | NUL trong đầu vào → `400 VALIDATION_ERROR` | Đạt | `malicious-input.test.ts`, nhóm `[SEC-001 — đã sửa, hồi quy 13.13]` |
| 13.14 | Lỗi 4xx của framework → `400` chung, không ghi log mức error | Đạt | `malicious-input.test.ts` (2 nhóm `[SEC-002 — đã sửa, hồi quy 13.14]`), `internal-error.test.ts` (ma trận 8 trường hợp 4xx + 19 trường hợp 5xx/không có mã, kiểm cả logger thật), `http-headers.test.ts` (tệp tĩnh) |
| 13.15 | Đổi mật khẩu khi đang khóa bị từ chối, không xác minh; lần sai kích hoạt khóa thì thu hồi mọi phiên; bước ghi là compare-and-set | Đạt ở kịch bản tuần tự; **chưa đạt mục đích khi song song → SEC-005** | `change-password-lockout.test.ts` (14), `auth-session.test.ts` (`[SEC-003 — đã sửa, hồi quy 13.15]`), `lockout-race.test.ts` |
| 13.16 | Đơn vị ngừng hoạt động: tài khoản không đăng nhập được, phiên bị thu hồi ở yêu cầu kế tiếp | Đạt | `unit-inactive.test.ts` (11), `login-uniformity.test.ts` |
| 13.17 | Chặn đổi `valueType` khi đã có số liệu hoặc đã chụp vào kỳ (`409 CONFLICT`) | Đạt | `indicator-value-type.test.ts` (10) |
| 13.18 | Seed từ chối dữ liệu mẫu khi `NODE_ENV=production` nếu thiếu `SEED_DEMO_ALLOW_PRODUCTION=true` | Đạt (tự chạy seed thật trên `bnc_test`, không cần `migrate reset`) | `seed-guard.test.ts` (8), `static-analysis.test.ts` |
| 13.19 | Thống nhất mặc định `TRUST_PROXY` | Đạt (rà tĩnh có test) | `static-analysis.test.ts` (nhóm "Vận hành (lần 2)") |
| 13.20 | Tìm kiếm theo nghĩa đen (`%`, `_`, `\`) | Đạt trên PostgreSQL thật | `tests/unit/like.test.ts` (20), `literal-search.test.ts` (8) |
| 13.21 | `actorUsername` chỉ lưu khi khớp dạng tên đăng nhập | Đạt đúng theo chữ của quyết định; còn giới hạn cố hữu, xem INFO-14 | `audit-log.test.ts` (nhóm 13.21) |
| 13.22 | Giữ khóa đếm (`revokedSessions`…) trong `detail`, vẫn loại bí mật | Đạt | `tests/unit/sanitize.test.ts`, `audit-log.test.ts` (nhóm 13.22) |
| 13.23 | `/API/...` không khớp route → `404` JSON | Đạt | `http-headers.test.ts` |
| 13.24 | Chấp nhận INFO-04, 08, 10, 13, 15 | Đã đối chiếu: các mục này được ghi trong `README.md`, `docs/TRIEN_KHAI.md`, `docs/HUONG_DAN_SU_DUNG.md` | — |
| 13.25 | SEC-004: đổi mật khẩu CSDL, chưa viết lại lịch sử | Đạt | `static-analysis.test.ts` (nhóm `[SEC-004 — đã sửa, hồi quy 13.25]`) |
| INFO-03 | Thông báo "bắt buộc" chỉ khi thiếu trường; sai kiểu → "không đúng kiểu dữ liệu" | Đạt | `validation-messages.test.ts` (9) |

### 1.6. Rà hồi quy phần mã thay đổi

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Ngoại lệ "khóa đếm" trong bộ lọc nhật ký có để lọt bí mật? | Không. Ngoại lệ chỉ áp dụng cho đúng 3 tên khóa cố định và chỉ khi giá trị là số nguyên không âm (`src/services/audit-service.ts:39-43, 74`). 14 kiểu giá trị khác (chuỗi, số âm, số thực, mảng, đối tượng…) đều bị loại; 40 tên khóa nhạy cảm vẫn bị loại; mọi khóa `detail` mà mã nguồn thật sự dùng vẫn được giữ. | `tests/unit/sanitize.test.ts`, `audit-log.test.ts` |
| `escapeLike` có đúng với `ILIKE` của PostgreSQL qua Prisma? | Đúng. `%`, `_`, `\` khớp theo nghĩa đen ở tìm kiếm đơn vị, chỉ tiêu, người dùng và bộ lọc tiền tố `action`; không còn ký tự thoát lẻ ở cuối; vẫn không phân biệt hoa thường; kết hợp với payload SQLi vẫn trơ. 3000 phép so ngẫu nhiên với `includes`/`startsWith` khớp. | `tests/unit/like.test.ts`, `literal-search.test.ts` |
| Nhánh `UNIT_INACTIVE` có làm lệch tính đồng nhất của đăng nhập? | Không thấy khác biệt: cùng thân phản hồi và cùng bộ header với mọi nhánh thất bại khác, đúng một lần `argon2.verify`, không cộng bộ đếm, không sửa dữ liệu tài khoản; đo thời gian tham khảo không thấy chênh so với các nhánh `INACTIVE`/`LOCKED` (xem INFO-17 và mục 6). | `unit-inactive.test.ts`, `login-uniformity.test.ts` |
| Thu hồi mọi phiên khi khóa có thành kênh từ chối dịch vụ mới? | Không. Việc thu hồi chỉ xảy ra trong `changePassword` (cần một phiên hợp lệ của chính nạn nhân); đăng nhập sai từ bên ngoài không thu hồi phiên nào. Người ngoài chỉ có khả năng khóa đăng nhập 15 phút như trước (INFO-04, đã chấp nhận). | `change-password-lockout.test.ts`, `auth-session.test.ts` |
| `validate()` có chặn nhầm dữ liệu hợp lệ? | Không. Tiếng Việt có dấu, xuống dòng, tab, emoji và chuỗi sáu ký tự `\u0000` (dạng văn bản, không phải NUL thật) đều được chấp nhận và lưu đúng. Duyệt không đệ quy nên thân lồng 2000 tầng không gây tràn ngăn xếp. | `malicious-input.test.ts` |
| `errorHandler` có nuốt lỗi 5xx thật? | Không. Chỉ lỗi không phải `AppError` có `status`/`statusCode` là số trong 400–499 mới thành `400` chung. Lỗi 5xx, lỗi không có mã, mã dạng chuỗi, giá trị ném không phải `Error`, lỗi kiểu Prisma/pg đều vẫn là `500 INTERNAL_ERROR` kèm một dòng log mức error. Ghi chú vận hành: INFO-16. | `internal-error.test.ts` |
| Có lách được việc chặn đổi `valueType`? | Không tìm thấy. `PUT`/`DELETE` không tồn tại (404), tạo trùng mã bị `409`, endpoint mẫu biểu từ chối khóa `valueType`, yêu cầu bị chặn không đổi trường nào khác và không ghi nhật ký; `PeriodIndicator` không có bản sao `valueType` riêng nên không có đường lệch dữ liệu. Chỉ còn cuộc đua vô hại với `openPeriod` chạy đồng thời (kết quả tương đương đổi kiểu ngay trước khi mở kỳ, vốn được phép). | `indicator-value-type.test.ts` |
| Thay đổi giao diện (3 component) | Chỉ thêm hộp xác nhận, cảnh báo và gắn lỗi `409` vào đúng ô; nội dung hiển thị qua React (không có sink HTML). | Rà tĩnh + `static-analysis.test.ts` |
| Khóa tài khoản dưới tải song song | **Không đạt → SEC-005** (gồm cả phần đăng nhập đã có từ trước lần 1). | `lockout-race.test.ts` |

### 1.7. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền: 100% route trong `src/api/routes/index.ts` có trong bảng kiểm (test so khớp trực tiếp với router), đúng ma trận mục 4 cho cả 4 vai trò và khách; yêu cầu bị từ chối không làm thay đổi bất kỳ bảng nào.
- IDOR: đơn vị A đọc/ghi báo cáo của đơn vị B hoặc C nhận `404` giống hệt đối tượng không tồn tại; danh sách luôn bị ép theo đơn vị của phiên; khóa lạ trong thân bị từ chối `400`, CSDL không đổi.
- CSRF: mọi endpoint ghi từ chối khi thiếu/sai token (`403 CSRF_INVALID`), token gắn với phiên, kiểm tra `Origin` và `Sec-Fetch-Site`.
- Đăng nhập: phản hồi đồng nhất ở mọi nhánh thất bại (kể cả nhánh đơn vị ngừng hoạt động), đúng một lần `argon2.verify`, không cố định phiên, cookie `HttpOnly`/`SameSite=Strict`/`Secure` (production). Khóa sau 5 lần sai hoạt động đúng khi các yêu cầu tới lần lượt; ngoại lệ khi tới song song: SEC-005.
- SQL injection: payload trơ ở mọi tham số kể cả tham số đi vào SQL thô và tìm kiếm `ILIKE`; không có `$queryRawUnsafe`/`$executeRawUnsafe`.
- XSS: không có sink HTML nguy hiểm; payload trả về dạng JSON kèm `nosniff`; CSP đúng từng chỉ thị.
- Xuất Excel: không có công thức, không ô chữ nào bắt đầu bằng ký tự nguy hiểm; tên tệp do máy chủ tạo, ASCII an toàn.
- Đồng thời trên báo cáo/kỳ: mọi cuộc đua đã thử cho đúng một bên thắng, `version` nhất quán.
- Tổng hợp: khớp chính xác với số tính tay.
- Bí mật: không có bí mật còn hiệu lực trong tệp được theo dõi hay trong lịch sử git.

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu: argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `src/auth/password.ts:13-18` (argon2id, 19456 KiB, t=2, p=1), `:58-73` chính sách, `:83-94` sinh bằng `randomInt`. Test: `tests/unit/password.test.ts` (41), `auth-session.test.ts`. |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `src/auth/session.ts:33` (`randomBytes(32)`), `:29` (SHA-256), `:147-149` (cờ cookie), `:84-100` (hết hạn, nạp lại người dùng, thu hồi khi tài khoản hoặc đơn vị ngừng hoạt động). Test: `auth-session.test.ts`, `unit-inactive.test.ts`. |
| 3 | CSRF: token theo phiên, so sánh thời gian hằng, quy tắc đăng nhập | Đạt | `src/auth/csrf.ts:20` (`timingSafeEqual`), `src/auth/middleware.ts:128-144`. Test: `tests/security/csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: sai `LOGIN_MAX_FAILURES` lần → khóa; giới hạn theo IP; phản hồi và thời gian xử lý đồng nhất | **Không đạt (một phần)** | Đạt: khóa ở kịch bản tuần tự cho cả đăng nhập và đổi mật khẩu (SEC-003 đã sửa); giới hạn theo IP (`src/api/middleware/rate-limit.ts:8-9`); phản hồi đồng nhất (`login-uniformity.test.ts`, 12). Chưa đạt: ngưỡng khóa bị vượt bằng loạt yêu cầu song song ở cả `login` và `changePassword` → **SEC-005**. Ghi chú về thời gian xử lý: INFO-17. |
| 5 | Buộc đổi mật khẩu | Đạt | `src/auth/middleware.ts:164`. Test: `password-change-enforcement.test.ts` (113). |
| 6 | Phân quyền ở middleware + phạm vi đơn vị ở service; không tin client | Đạt | `src/api/routes/index.ts`, `src/core/permissions.ts`, `src/services/report-service.ts`. Test: `authorization-matrix.test.ts` (265), `idor-mass-assignment.test.ts` (22). |
| 7 | Dữ liệu vào: zod strict, giới hạn 200 KB, Prisma tham số hóa | Đạt (lần 1: không đạt một phần vì SEC-001) | zod `strictObject`, giới hạn 200 KB (kể cả bom gzip), không SQL thô không an toàn; NUL bị từ chối tập trung ở `src/models/schemas/validate.ts:74-98`; từ khóa tìm kiếm được escape (`src/core/like.ts:6`). Test: `malicious-input.test.ts` (180), `literal-search.test.ts`, `static-analysis.test.ts`. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `src/api/middleware/security.ts:8-22`. Test: `http-headers.test.ts`, `static-analysis.test.ts`. Leader báo đã chạy trình duyệt thật trên bản build với CSP, 0 vi phạm (không do `security-qa` kiểm, xem mục 6). |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `src/api/middleware/security.ts:23`, `src/api/app.ts:55, 60`. Test: `http-headers.test.ts` (47). Ghi chú: INFO-16 (phản hồi lỗi của tệp tĩnh). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server tạo | Đạt | `src/services/export-service.ts:28, 52`. Test: `export.test.ts` (14), `tests/unit/sanitize.test.ts` (117). |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | Danh sách mã hành động không đổi; mỗi hành động đúng một bản ghi; thao tác thất bại không ghi; không bí mật trong CSDL, qua API hay trong log pino (`src/api/middleware/logger.ts:9, 30`); số phiên bị thu hồi nay được giữ lại (13.22). Test: `audit-log.test.ts` (90). Ghi chú: INFO-14. |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ; seed không có mật khẩu mặc định | Đạt (lần 1: không đạt một phần vì SEC-004) | `.env` không được theo dõi và chưa từng có trong lịch sử; seed lấy mật khẩu từ môi trường, từ chối mật khẩu yếu và từ chối dữ liệu mẫu ở production (`prisma/seed.ts:417-418`); giá trị từng lộ trong lịch sử đã bị vô hiệu bằng cách đổi mật khẩu. Test: `static-analysis.test.ts`, `seed-guard.test.ts`. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | Đạt | `src/api/middleware/error-handler.ts:28-47`. Test: `internal-error.test.ts` (34). Lỗi phía client của framework nay là `400` chung; lỗi lạ vẫn là `500` kèm log. |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt (phạm vi điểm 14 là báo cáo/kỳ) | `src/services/report-service.ts:260-261` (`FOR SHARE`) và CAS `updateMany`. Test: `report-workflow.test.ts`. Tranh chấp ở bộ đếm khóa tài khoản thuộc điểm 4 (SEC-005). |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `npm audit --omit=dev`: 0 lỗ hổng. Ghi chú: INFO-10. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu đều đạt. Bổ sung lần 2: tài khoản của đơn vị ngừng hoạt động mất quyền truy cập ngay ở yêu cầu kế tiếp. |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên chỉ lưu SHA-256; cookie `Secure` và HSTS ở production. TLS do reverse proxy đảm nhiệm, ngoài phạm vi mã nguồn. |
| A03 Injection | Đạt | SQLi, XSS, formula injection, chèn header qua tên tệp, ký tự đại diện LIKE đều không khai thác được. NUL bị từ chối ở tầng kiểm tra dữ liệu (SEC-001 đã sửa). |
| A04 Insecure Design | Đạt (có ghi chú) | Máy trạng thái báo cáo và kỳ chặt chẽ; chặn đổi kiểu giá trị khi đã có số liệu. Ghi chú: cơ chế khóa tài khoản kiểm tra–rồi–ghi không nguyên tử (SEC-005, tính ở A07). |
| A05 Security Misconfiguration | Đạt | Header, CSP, không CORS, lỗi chung chung; SEC-002 đã sửa; mặc định `TRUST_PROXY` đã thống nhất; seed chặn dữ liệu mẫu ở production. Ghi chú: INFO-09 (phần còn lại), INFO-16. |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0 lỗ hổng; `package-lock.json` có integrity, chỉ lấy từ registry npm. |
| A07 Identification and Authentication Failures | **Không đạt (một phần)** | Phiên, đăng nhập đồng nhất, khóa tuần tự đạt; SEC-003 và SEC-004 đã sửa. Còn **SEC-005**: ngưỡng khóa tài khoản bị vượt bằng yêu cầu song song. |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; không giải tuần tự dữ liệu không tin cậy ngoài JSON có kiểm tra bằng zod. |
| A09 Security Logging and Monitoring Failures | Đạt | Nhật ký đủ hành động, không bí mật, chỉ ghi thêm. Lỗi 4xx của framework không còn sinh log mức error theo ý kẻ tấn công. |
| A10 Server-Side Request Forgery | Không áp dụng | Mã máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng. |

---

## 4. Danh sách phát hiện

### SEC-005 — Ngưỡng khóa tài khoản bị vượt bằng loạt yêu cầu song song (kiểm tra–rồi–ghi không nguyên tử)

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ (phát hiện mới ở lần 2)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Vị trí:** `src/auth/auth-service.ts`
  - `login` (dòng 71-138): đọc trạng thái tài khoản (93-96) → xác minh argon2 (99) → kiểm tra khóa trên dữ liệu đã đọc từ trước (106-109) → `registerFailure` (111); giao dịch thành công (117-121) đặt lại `failedLoginCount: 0, lockedUntil: null` mà không có điều kiện "chưa bị khóa".
  - `changePassword` (dòng 173-207): kiểm tra khóa (179) → xác minh (184) → `registerFailure` + thu hồi phiên (185-186); kiểm tra chính sách mật khẩu mới (190-194) chỉ chạy khi mật khẩu hiện tại ĐÚNG nên lỗi ở `newPassword` là dấu hiệu nhận biết; compare-and-set (199-203) trả thông báo "tạm khóa" khác với thông báo "không đúng".
  - `registerFailure` (dòng 52-64): bản thân bộ đếm là nguyên tử, nhưng chỉ được cộng SAU khi xác minh xong.
- **Mô tả:** Cả hai hàm đều (1) đọc trạng thái khóa, (2) xác minh mật khẩu (chậm, khoảng 20 ms), (3) rồi mới cộng bộ đếm và khóa. Mọi yêu cầu tới trong khoảng từ (1) đến (3) của các yêu cầu khác đều thấy "chưa khóa" và đều được xác minh. Ngưỡng "sai 5 lần → khóa 15 phút" của mục 8.4 vì vậy chỉ đúng khi các yêu cầu tới lần lượt; khi tới cùng lúc, số lần đoán được xác minh trong một loạt bằng kích thước của loạt.
  - **Đăng nhập (không cần đăng nhập trước; lỗi đã tồn tại từ trước lần 1, lần 1 chưa phát hiện):** lần đoán đúng nằm ở bất kỳ vị trí nào trong loạt đều tạo được phiên, đồng thời xóa luôn trạng thái khóa mà các yêu cầu sai cùng loạt vừa đặt. Giới hạn còn lại chỉ là bộ giới hạn theo IP (20 lần thất bại/15 phút/IP): một tài khoản bị thử tối đa 20 × (số địa chỉ IP) mật khẩu mỗi 15 phút thay vì 5.
  - **Đổi mật khẩu (cần một phiên hợp lệ của nạn nhân, đúng kịch bản mà quyết định 13.15 muốn chặn):** compare-and-set giữ cho mật khẩu không bị đổi, nhưng phản hồi của lần đoán đúng khác phản hồi của lần đoán sai, nên người nắm phiên bị đánh cắp dò ra mật khẩu hiện tại bằng một loạt duy nhất; kích thước loạt chỉ bị chặn bởi giới hạn chung 600 yêu cầu/phút/IP. Sau loạt đó tài khoản bị khóa và mọi phiên bị thu hồi, nhưng mật khẩu đã lộ dùng được để đăng nhập khi hết khóa.
- **Vì sao mức Thấp:** không dẫn thẳng tới chiếm quyền; kẻ tấn công vẫn phải đoán trúng mật khẩu đạt chính sách (tối thiểu 12 ký tự, đủ 4 loại ký tự) trong một số lần thử hữu hạn; nhánh đăng nhập còn bị chặn bởi giới hạn theo IP; nhánh đổi mật khẩu cần điều kiện tiên quyết là đã chiếm được phiên. Tuy vậy đây là sai lệch rõ so với mục 8.4 và làm quyết định 13.15 không đạt mục đích, nên không xếp vào mục "Thông tin".
- **Tái hiện (đo ở thời gian thực, không làm chậm nhân tạo, trên `bnc_test`):**
  - Đăng nhập, ứng dụng với giới hạn tần suất mặc định: gửi đồng thời 20 `POST /api/auth/login` cho cùng một tài khoản, 19 mật khẩu sai và 1 mật khẩu đúng đặt ở vị trí bất kỳ → yêu cầu đúng nhận `200` kèm cookie phiên trong 10/10 lần thử. Đối chứng tuần tự (5 lần sai rồi lần thứ 6 đúng) → `401` như thiết kế.
  - Đổi mật khẩu, `newPassword` cố ý không đạt chính sách: gửi đồng thời N ứng viên cho `currentPassword` (N = 20, 60, 200, 600; 600 yêu cầu hoàn tất trong khoảng 2,5 giây) → mọi ứng viên sai nhận lỗi tại `currentPassword` ("Mật khẩu hiện tại không đúng."), ứng viên đúng duy nhất nhận lỗi tại `newPassword` trong 7/7 lần thử. Mật khẩu không đổi, không có bản ghi nhật ký.
  - Đổi mật khẩu, `newPassword` hợp lệ: ứng viên đúng nhận thông báo "Tài khoản đang tạm khóa…" còn mọi ứng viên sai nhận "Mật khẩu hiện tại không đúng." trong 9/9 lần thử; không lần nào trả `204` (compare-and-set hoạt động).
  - Test tự động: 3 test đỏ trong `tests/security/lockout-race.test.ts`. Để tất định trên mọi máy, test làm chậm đều mọi lần `argon2.verify` (đúng lẫn sai như nhau) thêm 300 ms và chỉ gửi lần đoán đúng sau khi đã có ít nhất 10 lần đoán sai đi vào bước xác minh; test không giả định cách sửa cụ thể.
- **Đề xuất sửa:**
  1. "Giữ chỗ" lượt thử một cách nguyên tử TRƯỚC khi xác minh: một lệnh `updateMany` có điều kiện (tài khoản chưa khóa và `failedLoginCount` nhỏ hơn ngưỡng) cộng bộ đếm; không giữ được chỗ thì coi như đang khóa (ở `login` vẫn chạy một lần xác minh để giữ thời gian đồng nhất rồi trả `INVALID_CREDENTIALS`; ở `changePassword` từ chối mà không xác minh). Xác minh đúng thì đặt lại bộ đếm; xác minh sai mà bộ đếm đã tới ngưỡng thì đặt `lockedUntil` như hiện nay. Cách này bảo đảm không quá `LOGIN_MAX_FAILURES` lần xác minh cho mỗi chu kỳ khóa dù yêu cầu tới song song.
  2. Ở `login`, bước ghi khi thành công phải có điều kiện (không xóa một trạng thái khóa vừa được đặt bởi yêu cầu khác).
  3. Ở `changePassword`, không để phản hồi phân biệt "mật khẩu hiện tại đúng nhưng bị từ chối" với "mật khẩu hiện tại sai": đánh giá chính sách của `newPassword` độc lập với (hoặc trước) kết quả xác minh, và khi compare-and-set thất bại vì khóa thì trả cùng phản hồi với lần đoán sai (hoặc `401` do phiên đã bị thu hồi).
  4. Khi sửa, giữ nguyên các tính chất đã có test: đúng một lần `argon2.verify` ở mọi nhánh đăng nhập, phản hồi đồng nhất, không kéo dài khóa khi đang khóa, danh sách mã hành động nhật ký không đổi.

### SEC-001 — Ký tự NUL (U+0000) trong chuỗi đầu vào gây lỗi 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng ở lần 2)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí (lần 1):** các schema chuỗi trong `src/models/schemas/common.ts`, `auth.ts`, `aggregation.ts`. **Bản sửa:** `src/models/schemas/validate.ts:74-98` (`findNul` duyệt `params`, `query`, `body`, cả giá trị chuỗi lẫn tên khóa, không đệ quy).
- **Mô tả (lần 1):** schema zod chấp nhận chuỗi chứa U+0000; PostgreSQL không lưu được nên Prisma ném lỗi và máy chủ trả `500 INTERNAL_ERROR` thay vì `400`. Điểm vào đầu tiên không cần đăng nhập. Không lộ thông tin; tác hại là sinh lỗi 500 và log mức error theo ý kẻ tấn công.
- **Kiểm chứng lần 2:**
  - Toàn bộ các điểm tái hiện của lần 1 nay trả `400 VALIDATION_ERROR` với thông báo "Giá trị chứa ký tự không hợp lệ." và `details[].path` chỉ đúng vị trí; CSDL không đổi, không có bản ghi nhật ký.
  - Biến thể tự thử thêm: NUL trong tên đăng nhập và mật khẩu ở `POST /api/auth/login` (bộ đếm sai của tài khoản không tăng); 11 biến thể trên đường dẫn và query; NUL trong tên khóa của thân (path trỏ về đối tượng cha), trong mảng lồng, trong giá trị và ghi chú của `PUT /api/reports/:id/values`, ở các endpoint ghi khác; thân lồng sâu 2000 tầng (không tràn ngăn xếp); `%00` trong cookie phiên → `401`; byte NUL thô trong header và dòng yêu cầu gửi qua socket → bị bộ phân tích HTTP của Node từ chối `400` trước khi tới ứng dụng.
  - Không chặn nhầm: tiếng Việt có dấu, xuống dòng, tab, emoji, chuỗi văn bản `\u0000` (sáu ký tự) đều được chấp nhận.
  - Test hồi quy: nhóm `[SEC-001 — đã sửa, hồi quy 13.13]` trong `tests/security/malicious-input.test.ts`.

### SEC-002 — Lỗi 4xx của framework bị ánh xạ thành 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng ở lần 2)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí (lần 1):** `src/api/middleware/error-handler.ts`. **Bản sửa:** `src/api/middleware/error-handler.ts:35-39` (lỗi không phải `AppError` có `status`/`statusCode` là số trong 400–499 → `400 VALIDATION_ERROR` "Yêu cầu không hợp lệ.", `details` rỗng, không ghi log mức error); `src/api/app.ts:48` (lỗi của `sendFile` được chuyển cho `errorHandler`).
- **Mô tả (lần 1):** phần trăm-mã-hóa hỏng trên đường dẫn và thân nén hỏng (đều kích hoạt được khi chưa đăng nhập) trả `500` thay vì 4xx.
- **Kiểm chứng lần 2:**
  - 10 dạng URI hỏng trên các route khác nhau → thân phản hồi chính xác `{"error":{"code":"VALIDATION_ERROR","message":"Yêu cầu không hợp lệ.","details":[]}}`; với phương thức ghi cũng vậy; khách chưa đăng nhập nhận `400` chung ở GET (bước giải mã tham số chạy trước guard) và `401` ở phương thức ghi; các mã hóa lạ nhưng hợp lệ → `404`.
  - 7 dạng thân nén hỏng (gzip rác, `GZIP` viết hoa kèm dữ liệu rác, gzip cắt cụt ở cuối, gzip chỉ còn phần đầu, gzip thân rỗng, deflate rác, br rác), có và không có phiên → `400` chung, không bản ghi nhật ký, dịch vụ vẫn hoạt động sau đó; `Content-Encoding` không được hỗ trợ → `400`; thân nén hợp lệ vẫn đi qua đủ kiểm tra CSRF và schema.
  - Biến thể lần 1 bỏ sót: `Range` không thỏa, `If-Match`, `If-Unmodified-Since` trên `/`, route phía client, tệp trong `/assets`, favicon — trước đây cũng rơi vào `500`, nay là 4xx; `Range` hợp lệ vẫn trả `206`. Ghi chú còn lại: INFO-16.
  - Không nuốt lỗi thật: 19 trường hợp (5xx, không có mã, mã dạng chuỗi, giá trị ném không phải `Error`, lỗi kiểu Prisma/pg) vẫn `500 INTERNAL_ERROR` kèm đúng một dòng log mức error; 8 trường hợp 4xx không sinh log mức error nhưng vẫn có dòng log truy cập. Không thông điệp nội bộ nào lọt ra phản hồi.
  - Test hồi quy: 2 nhóm `[SEC-002 — đã sửa, hồi quy 13.14]` trong `malicious-input.test.ts`; ma trận 13.14 trong `tests/security/internal-error.test.ts`; phần tệp tĩnh trong `tests/security/http-headers.test.ts`.

### SEC-003 — Khóa tài khoản không chặn được việc dò mật khẩu qua endpoint đổi mật khẩu

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA đối với lỗi đã báo (kiểm chứng ở lần 2); phần còn hở khi yêu cầu tới song song được theo dõi riêng ở SEC-005
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Vị trí (lần 1):** `changePassword` trong `src/auth/auth-service.ts`. **Bản sửa:** `src/auth/auth-service.ts:179` (từ chối khi đang khóa, trước khi xác minh), `:185-186` (lần sai kích hoạt khóa thì thu hồi mọi phiên), `:199-203` (bước ghi là compare-and-set "chưa bị khóa").
- **Mô tả (lần 1):** sau 5 lần nhập sai mật khẩu hiện tại, `lockedUntil` được đặt nhưng `changePassword` không kiểm tra, phiên vẫn hợp lệ, lần thử kế tiếp với mật khẩu đúng vẫn thành công và xóa luôn trạng thái khóa.
- **Kiểm chứng lần 2:**
  - Kịch bản đã báo: 4 lần sai → `400`; lần thứ 5 → tài khoản khóa và MỌI phiên của người dùng bị thu hồi; yêu cầu thứ 6 (mật khẩu đúng) → `401 UNAUTHENTICATED`, cookie bị xóa; hash mật khẩu không đổi; người dùng khác không bị ảnh hưởng.
  - Tài khoản đang khóa (do đăng nhập sai từ nơi khác) mà còn phiên: `POST /api/auth/change-password` → `400` tại `currentPassword` với thông báo tạm khóa, 0 lần gọi `argon2.verify`; mật khẩu đúng, sai hay mật khẩu mới yếu đều cho cùng phản hồi; bộ đếm, hạn khóa, hash và nhật ký không đổi; hết hạn khóa thì đổi được bình thường.
  - Bộ đếm dùng chung với đăng nhập; đổi thành công đặt lại bộ đếm; mật khẩu mới yếu không bị tính là lần sai; ADMIN đặt lại mật khẩu hoặc mở khóa thì dùng lại được, phiên đã thu hồi không sống lại; người dùng không tự mở khóa được (`403`); danh sách mã hành động `auth.*` không đổi.
  - Bất biến compare-and-set dưới tranh chấp (4 sai + 1 đúng song song; 2 đúng song song): mật khẩu không bao giờ bị đổi sau khi khóa đã được đặt.
  - Test hồi quy: `[SEC-003 — đã sửa, hồi quy 13.15]` trong `tests/integration/auth-session.test.ts`; `tests/integration/change-password-lockout.test.ts` (14 test).

### SEC-004 — Mật khẩu CSDL cục bộ nằm trong lịch sử git đã đẩy lên remote

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA bằng cách vô hiệu giá trị đã lộ (kiểm chứng ở lần 2); lịch sử git chưa được viết lại theo quyết định 13.25 (cần người dùng đồng ý vì phải force-push)
- **Sub-agent chịu trách nhiệm:** Leader
- **Vị trí:** `ARCHITECTURE.md:143` trong 13 commit từ `b85c73a` đến `1e994dd` (đã gỡ khỏi tệp từ `6282482`).
- **Mô tả (lần 1):** chuỗi kết nối PostgreSQL kèm mật khẩu thật của vai trò CSDL cục bộ từng nằm trong tài liệu kiến trúc, vẫn đọc được qua `git log -p`, và `.env` cục bộ khi đó vẫn dùng đúng mật khẩu ấy.
- **Kiểm chứng lần 2 (không in hay ghi giá trị mật khẩu nào):**
  - Test tự trích mọi mật khẩu không phải giá trị giữ chỗ từ các chuỗi kết nối trong toàn bộ lịch sử (`git log --all -p`): có đúng 1 giá trị. Giá trị đó khác giá trị hiện tại trong `.env`, và kết nối tới PostgreSQL bằng giá trị đó thất bại với mã lỗi xác thực `28P01`.
  - Đối chứng để loại kết quả giả: mật khẩu hiện tại kết nối được; một mật khẩu ngẫu nhiên cũng thất bại với `28P01`.
  - Mật khẩu hiện tại không xuất hiện trong bất kỳ commit nào (`git grep` trên mọi commit, mẫu truyền qua stdin) và đạt độ dài tối thiểu mà test đặt ra (24 ký tự); không tệp được theo dõi nào chứa chuỗi kết nối có mật khẩu thật.
  - Test hồi quy: nhóm `[SEC-004 — đã sửa, hồi quy 13.25]` trong `tests/security/static-analysis.test.ts`.
- **Còn lại (không chặn):** chuỗi cũ vẫn đọc được trong lịch sử nhưng đã hết tác dụng. Nếu kho mã được chia sẻ rộng hơn, nên viết lại lịch sử khi người dùng đồng ý; không dùng lại giá trị cũ ở bất kỳ môi trường nào.

### Mục "Thông tin" (khuyến nghị cải tiến, không chặn)

| Mã | Phụ trách | Vị trí | Nội dung | Tình trạng ở lần 2 |
|---|---|---|---|---|
| INFO-01 | `core-lead` | `src/services/audit-service.ts:39-43` | Bộ lọc khóa nhạy cảm loại luôn khóa đếm `revokedSessions`. | ĐÃ SỬA (13.22): giữ 3 khóa đếm cố định khi giá trị là số nguyên không âm; đã kiểm không lọt bí mật. |
| INFO-02 | `backend` | `src/core/like.ts:6`; `src/models/repositories/helpers.ts:11`; `src/auth/account-service.ts:51`; `src/services/audit-service.ts:134` | `%` và `_` trong từ khóa tìm kiếm được hiểu như mẫu LIKE. | ĐÃ SỬA (13.20): kiểm trên PostgreSQL thật. |
| INFO-03 | `backend` | `src/models/schemas/validate.ts` | Trường sai kiểu nhận thông báo "bắt buộc". | ĐÃ SỬA. |
| INFO-04 | Leader | Mục 8.4 | Người biết tên đăng nhập có thể cố ý khóa tài khoản người khác 15 phút. | CHẤP NHẬN (13.24), đã ghi trong tài liệu. Ghi chú lần 2: trong thời gian bị khóa kiểu này, người dùng cũng không đổi được mật khẩu (hệ quả của 13.15); phiên đang mở vẫn dùng được. |
| INFO-05 | `ops-docs` | `docker-compose.yml:76`; `.env.example:21` | Mặc định `TRUST_PROXY` khác nhau giữa Compose và tệp mẫu. | ĐÃ SỬA (13.19): cả hai mặc định 1, mã mặc định 0 khi chạy trực tiếp; tài liệu giải thích. |
| INFO-06 | `backend` / `ops-docs` | `prisma/seed.ts:417-418`; `src/models/env.ts:33`; `docker-compose.yml:50` | Seed không từ chối dữ liệu mẫu ở production. | ĐÃ SỬA (13.18): tự chạy seed thật để kiểm; giá trị cờ không hợp lệ cũng bị từ chối, không ghi dòng nào. |
| INFO-07 | `backend` / `core-lead` | `src/auth/auth-service.ts:105`; `src/auth/session.ts:98` | Vô hiệu hóa đơn vị không ảnh hưởng tài khoản và phiên của đơn vị. | ĐÃ SỬA (13.16). Theo đúng đặc tả, phiên bị thu hồi "ở yêu cầu kế tiếp": phiên không được dùng lần nào trong lúc đơn vị ngừng hoạt động sẽ dùng lại được sau khi đơn vị được kích hoạt lại. |
| INFO-08 | `core-lead` | `src/auth/account-service.ts` | Mật khẩu tạm không có thời hạn hiệu lực. | CHẤP NHẬN (13.24), đã ghi trong tài liệu. |
| INFO-09 | `ops-docs` | `Dockerfile:6, 27, 34, 45`; `docker-compose.yml:13, 35-38, 63-69` | Tầng `migrate` chạy root; image nền chưa ghim digest; `app` thiếu `read_only`/`cap_drop`/`no-new-privileges`; Compose chấp nhận giá trị giữ chỗ `DOI_MAT_KHAU`. | SỬA MỘT PHẦN: đã có `USER node` ở tầng `migrate`, `read_only` + `tmpfs`, `cap_drop: ALL`, `no-new-privileges` (mới rà tĩnh, chưa chạy trên Docker thật — chính `docker-compose.yml:4` cũng ghi rõ). CÒN MỞ: image nền chưa ghim digest; Compose vẫn chấp nhận giá trị giữ chỗ; cả hai đã được nêu thành khuyến nghị trong `docs/TRIEN_KHAI.md`. |
| INFO-10 | Leader | `package.json` (khối `overrides`) | Ghi đè phiên bản `effect` và `minimatch` để `npm audit` sạch. | CHẤP NHẬN (13.24). `npm audit` vẫn 0; xuất Excel và seed/migrate vẫn chạy đúng. |
| INFO-11 | `backend` | `src/api/app.ts:46` | `/API/...` (chữ hoa) không khớp route trả `index.html`. | ĐÃ SỬA (13.23): `404` JSON `no-store` (cả `HEAD`); `/apix`, `/api-docs`, `/apis/x` vẫn về SPA. |
| INFO-12 | `backend` | `src/models/repositories/indicator-repository.ts:118` | `PATCH` không đổi gì vẫn ghi nhật ký; `valueType` đổi được sau khi có số liệu. | Phần `valueType`: ĐÃ SỬA (13.17). Phần `PATCH` không đổi gì vẫn ghi nhật ký: CHẤP NHẬN (13.17), có test ghi nhận hành vi. |
| INFO-13 | `backend` | `src/auth/session.ts:18` | Cookie phiên chưa dùng tiền tố `__Host-`. | CHẤP NHẬN (13.24), đã ghi vào lộ trình trong tài liệu. |
| INFO-14 | `backend` / `core-lead` | `src/auth/auth-service.ts:73-77` | Mật khẩu gõ nhầm vào ô tên đăng nhập được lưu ở `actorUsername`. | ĐÃ SỬA theo 13.21 (chỉ lưu khi khớp `USERNAME_PATTERN`). GIỚI HẠN CÒN LẠI: vì chuỗi được hạ về chữ thường trước khi so mẫu, một mật khẩu chỉ gồm chữ cái không dấu (hoa hay thường), chữ số và các ký tự `.` `_` `-` (kể cả mật khẩu đạt chính sách) vẫn khớp dạng tên đăng nhập và được lưu ở dạng chữ thường. Chỉ ADMIN xem được; có 2 test ghi nhận hành vi này trong `audit-log.test.ts`. Muốn loại hẳn thì chỉ lưu `actorUsername` khi tên đó thật sự tồn tại — đánh đổi là mất dấu vết các tên bị dò. |
| INFO-15 | `backend` | `src/api/middleware/rate-limit.ts:8-17` | Bộ đếm tần suất lưu trong bộ nhớ tiến trình. | CHẤP NHẬN (13.24), tài liệu ghi rõ chỉ phù hợp một bản chạy. |
| INFO-16 (mới) | `backend` | `src/api/app.ts:33-49`; `src/api/middleware/error-handler.ts:37-39` | Phản hồi lỗi cho tệp tĩnh và SPA (`Range` không thỏa, điều kiện `If-Match`/`If-Unmodified-Since` không đạt) là `400` với thân JSON chung nhưng vẫn mang `Content-Type` và `Cache-Control` của tệp (với `/assets`: `public, max-age=31536000, immutable`), thay cho `416`/`412` chuẩn. Ngoài ra nếu `index.html` biến mất sau khi khởi động, lỗi `404` của `sendFile` thành `400` "Yêu cầu không hợp lệ." và không có dòng log mức error — sự cố triển khai khó thấy hơn. Không khai thác được trong mô hình triển khai hiện tại: không có nội dung do người dùng kiểm soát trong phản hồi, có `nosniff` và CSP; việc đầu độc bộ đệm chỉ khả thi nếu đặt trước ứng dụng một proxy có lưu đệm và chuyển nguyên header `Range`/điều kiện lên máy chủ. Khuyến nghị: với lỗi phát sinh từ phần tĩnh, đặt lại `Cache-Control: no-store` và `Content-Type` JSON (hoặc giữ nguyên mã `416`/`412`), và ghi log khi `index.html` không đọc được. | MỞ (không chặn). Có test ghi nhận hành vi trong `http-headers.test.ts`. |
| INFO-17 (mới) | `core-lead` | `src/auth/auth-service.ts:110-113` | Nhánh sai mật khẩu của đăng nhập có thêm một lệnh `UPDATE` (cộng bộ đếm) so với các nhánh thất bại khác. Đo tham khảo trên máy cục bộ (55 mẫu mỗi nhánh, trung vị): tài khoản không tồn tại ≈ 20,9 ms; sai mật khẩu ≈ 23,2 ms; các nhánh vô hiệu/khóa/đơn vị ngừng hoạt động ≈ 21,9 ms; nhiễu giữa hai phép đo cùng một nhánh khoảng 1 ms. Chênh lệch khoảng 2 ms này về lý thuyết cho phép suy đoán tên đăng nhập có tồn tại; thực tế mỗi tài khoản chỉ cho tối đa 5 mẫu mỗi 15 phút trước khi rơi sang nhánh khóa, và giới hạn theo IP hạn chế số mẫu. Phép đo chưa đủ chặt để coi là phát hiện; nêu để `core-lead` lưu ý khi sửa SEC-005 (không làm khoảng chênh lớn hơn). | MỞ (không chặn). |

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử, được `.gitignore` và `.dockerignore` loại trừ. Quét mẫu khóa (PEM, AWS, GitHub, Slack, `sk-`, JWT, hash argon2, chuỗi kết nối có mật khẩu) trên tệp đang theo dõi: sạch. Lịch sử: chỉ còn giá trị đã bị vô hiệu của SEC-004. |
| SQL | 7 lời gọi `$queryRaw` (không có `$executeRaw`), tất cả là tagged template; không `Unsafe`, không `Prisma.raw`, không nối chuỗi SQL. Lần 2 không thêm SQL thô; tìm kiếm `contains`/`startsWith` đi qua `escapeLike`. |
| XSS / client | Không `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`; không dùng web storage hay `document.cookie`; CSRF token chỉ giữ trong bộ nhớ; không URL ngoài; chuyển hướng sau đăng nhập đi qua `app/lib/safe-redirect.ts`. Ba component sửa ở lần 2 không thêm sink nào. |
| Xác thực | Tham số argon2 đúng mục 8.1; token và mật khẩu tạm sinh bằng CSPRNG; so sánh CSRF thời gian hằng; phản hồi đăng nhập không lộ sự tồn tại của tài khoản. Điểm yếu: SEC-005. |
| Phân quyền theo route | 51 lời đăng ký route trong `src/api/routes/index.ts` đều có guard quyền; `GET /api/healthz` là route công khai duy nhất. Lần 2 không thêm route. |
| Lỗi & log | Lỗi lạ trả thông báo chung; lỗi 4xx của framework trả `400` chung và không sinh log mức error; log pino chỉ có method, đường dẫn không query, mã trạng thái; danh sách che `REDACT_PATHS` hoạt động trên logger thật. |
| Seed & vận hành | Seed lấy mật khẩu từ môi trường, kiểm tra chính sách, chặn dữ liệu mẫu ở production trước khi ghi bất kỳ dòng nào; image runtime và tầng `migrate` chạy bằng `node`; `app` có `read_only`, `tmpfs /tmp`, `cap_drop: ALL`, `no-new-privileges`; không `privileged`, `cap_add`, mạng host hay `docker.sock`; CSDL không publish cổng; chỉ một khối `ports`; `app` không nhận biến `SEED_*`. Tất cả là rà tĩnh có test, chưa chạy trên Docker thật. |
| Cơ sở dữ liệu | Không có migration mới ở lần 2 (vẫn 2 migration); ràng buộc CHECK bảo đảm `UNIT_USER` luôn có đơn vị nên nhánh `NO_UNIT` chỉ mang tính phòng thủ. |
| Phụ thuộc | `npm audit` 0 lỗ hổng (cả hai chế độ); lockfile có integrity, chỉ nguồn registry npm; không có script `postinstall`. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

---

## 6. Giới hạn của đợt kiểm toán

- **Docker thật vẫn chưa được dựng:** Docker daemon không khả dụng. `Dockerfile` và `docker-compose.yml` (kể cả các tùy chọn tăng cường mới `read_only`, `tmpfs`, `cap_drop`, `no-new-privileges`, `USER node` ở tầng `migrate`) chỉ được `security-qa` rà tĩnh bằng test đọc tệp; chưa kiểm chứng image thực tế, healthcheck, quyền ghi của tiến trình không đặc quyền hay luồng migrate trong container.
- **Phần do Leader thực hiện, `security-qa` không kiểm chứng lại:** (a) mô phỏng ngoài Docker luồng migrate → seed → ứng dụng bằng người dùng không đặc quyền, không có `.env`, `NODE_ENV=production`; (b) chạy trình duyệt thật trên bản build có CSP (mọi trang × 4 vai trò, luồng nghiệp vụ, 0 vi phạm CSP). Hai kết quả này là báo cáo của Leader, được ghi lại ở đây để phân biệt, không phải bằng chứng của đợt kiểm toán.
- **Phần `security-qa` tự kiểm:** toàn bộ test trong `tests/` trên CSDL `bnc_test`; chạy `prisma/seed.ts` thật trong tiến trình con với môi trường tối thiểu (kiểm quyết định 13.18, không dùng `migrate reset`); kết nối PostgreSQL thật để kiểm SEC-004 và tìm kiếm `ILIKE`; gửi byte thô qua socket tới một máy chủ tạm ở cổng ngẫu nhiên trên `127.0.0.1` (tự đóng sau mỗi test); các phép thử đua tranh ở thời gian thực nêu ở SEC-005.
- **Không kiểm thử qua HTTPS/reverse proxy thật:** HSTS, cookie `Secure` và `TRUST_PROXY` được kiểm bằng Supertest với biến môi trường giả lập.
- **Thời gian xử lý:** các số đo ở INFO-17 và SEC-005 lấy trên máy cục bộ với cỡ mẫu nhỏ, chỉ mang tính tham khảo; không có phép đo qua mạng thật. Ba test đỏ của SEC-005 dùng độ trễ nhân tạo đồng đều để tất định; kết quả ở thời gian thực được đo riêng và nêu trong mục 4.
- **Tải và từ chối dịch vụ:** không thử tải lớn; loạt lớn nhất là 600 yêu cầu đồng thời trên một tài khoản thử.
- **Thiếu sót của lần 1 được phát hiện ở lần 2:** nhánh đăng nhập của SEC-005 và lỗi `500` khi `Range` không thỏa trên tệp tĩnh đã tồn tại ở commit lần 1 nhưng khi đó chưa bị phát hiện (lần 1 chỉ thử các yêu cầu sai song song để kiểm bộ đếm, không đặt một lần đoán đúng vào giữa loạt). Rà soát thủ công và test không thể chứng minh không còn lỗi; kết luận chỉ áp dụng cho commit nêu trên.
- **Dữ liệu:** mọi test chạy trên `bnc_test` với dữ liệu tự tạo và chỉ dọn bằng `TRUNCATE … RESTART IDENTITY CASCADE`. Không đụng `bnc_dev` (đã đếm chỉ-đọc để xác nhận không có dữ liệu test lọt sang); không dùng `prisma migrate reset`/`db:reset`.
- **Tiến trình ở cổng 3000:** `security-qa` không dừng hay khởi động tiến trình nào ở cổng này. Đầu lần 2 `GET /api/healthz` ở cổng 3000 trả 200; khi kết thúc không còn tiến trình nào nghe cổng 3000 (không rõ nguyên nhân, không do thao tác của `security-qa`; hiện tượng tương tự đã ghi ở cuối lần 1).
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` đã sinh lại các sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa. `security-qa` không commit, không push; các thay đổi của lần 2 trong `tests/` và `AUDIT.md` đang ở cây làm việc (một phần tệp test đã nằm trong commit `910f887` do bên khác tạo).
