# BÁO CÁO KIỂM TOÁN BẢO MẬT & CHẤT LƯỢNG

- **Trạng thái:** `FAILED`
- **Lần kiểm toán:** 3 (kiểm toán lại sau vòng sửa theo `ARCHITECTURE.md` mục 13.B. Lần 1 kết thúc ở commit `1aa16d8` với 4 phát hiện mức Thấp và 14 test đỏ; lần 2 kết thúc ở commit `f9036ea` với 1 phát hiện mức Thấp (SEC-005) và 3 test đỏ)
- **Ngày kiểm toán:** 2026-12-16
- **Người thực hiện:** sub-agent `security-qa`
- **Phạm vi:** (a) kiểm chứng độc lập bản sửa SEC-005 (quyết định 26), INFO-16 (quyết định 27), quyết định 28 và 29; (b) rà hồi quy toàn bộ phần thay đổi giữa `f9036ea` và HEAD (10 tệp ngoài `tests/`, +213/−63 dòng; mã tính năng gồm 4 tệp: `src/auth/auth-service.ts` +141/−54, `src/api/app.ts` +6/−1, `src/api/middleware/error-handler.ts` +5, `src/models/env.ts` +5; còn lại là `ARCHITECTURE.md`, tài liệu và chú thích trong `.env.example`, `docker-compose.yml`; không có thay đổi trong `prisma/`); (c) bổ sung test cho các quyết định 26, 27, 28; (d) chạy lại toàn bộ lệnh kiểm tra; (e) đối chiếu lại `ARCHITECTURE.md` mục 8 và OWASP Top 10.
- **Commit được kiểm toán:** `c3ac238` (nhánh `claude/epic-wozniak-lzdt8u`). Mã tính năng tại commit này giống hệt `85cebf2`; `c3ac238` chỉ sửa tài liệu và chú thích, xuất hiện trong lúc đang kiểm toán và đã được rà. Cây làm việc khi kết thúc: chỉ có thay đổi trong `tests/` và chính `AUDIT.md`.
- **Lý do `FAILED`:** còn **1 phát hiện MỞ mức Thấp** (SEC-006, mới phát hiện ở lần 3, thuộc `backend`) và còn **1 test trượt** (cố ý giữ đỏ, gắn với SEC-006). SEC-005 đã được sửa đúng và đủ theo kiểm chứng độc lập; SEC-001 … SEC-004 vẫn ở tình trạng đã sửa. Không có phát hiện mức Nghiêm trọng, Cao hay Trung bình.

---

## 1. Tóm tắt kết quả

### 1.1. Kết quả các lệnh kiểm tra

| Lệnh | Kết quả lần 3 | Lần 2 | Lần 1 |
|---|---|---|---|
| `npm test` (Vitest 5 + Supertest, CSDL `bnc_test`, chạy tuần tự) | 34 tệp, **1937 test: 1936 đạt, 1 trượt**; ba lần chạy toàn bộ liên tiếp cho cùng kết quả (112 – 119 giây mỗi lần). Không có `skip`/`todo`/`only`. | 31 tệp, 1879 test: 1876 đạt, 3 trượt | 23 tệp, 1625 test: 1611 đạt, 14 trượt |
| `npm run typecheck` (`tsc --noEmit`, gồm cả `tests/`) | Sạch, 0 lỗi. | Sạch | Sạch |
| `npm run build` (`prisma generate` → `vite build` → `esbuild`) | Thành công; `dist/server/index.js` 282,9 kB. | Thành công | Thành công |
| `npm audit` | 0 lỗ hổng. | 0 | 0 |
| `npm audit --omit=dev` | 0 lỗ hổng. | 0 | 0 |

Trước khi sửa/thêm test, bộ test của lần 2 chạy trên mã đã sửa cho 31 tệp, 1879 test: 1878 đạt, 1 trượt — khớp với số Leader báo. Test trượt đó là test "ghi nhận hành vi hiện tại" của INFO-16 do chính `security-qa` viết ở lần 2; hành vi đã được quyết định sửa (27) nên test được thay bằng các test chặt hơn (mục 1.2).

### 1.2. Số test theo nhóm

| # | Nhóm | Tệp test | Số test | Đạt | Trượt | Lần 2 | Lần 1 |
|---|---|---|---:|---:|---:|---:|---:|
| 1 | Unit hàm thuần (`src/core`, `src/auth/password`, làm sạch Excel/nhật ký, `escapeLike`, chống open redirect) | `tests/unit/*.test.ts` (9 tệp) | 738 | 738 | 0 | 738 | 662 |
| 2 | Xác thực, phiên, khóa tài khoản | `tests/integration/auth-session.test.ts` (59), `login-uniformity.test.ts` (12), `change-password-lockout.test.ts` (14), `unit-inactive.test.ts` (11); `tests/security/lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36, mới) | 136 | 136 | 0 | 100 | 67 |
| 3 | CSRF | `tests/security/csrf.test.ts` | 93 | 93 | 0 | 93 | 93 |
| 4 | Ma trận phân quyền (mọi endpoint mục 7.3 × 4 vai trò + chưa đăng nhập) | `tests/security/authorization-matrix.test.ts` | 265 | 265 | 0 | 265 | 265 |
| 4b | Buộc đổi mật khẩu (mục 8.5) | `tests/security/password-change-enforcement.test.ts` | 113 | 113 | 0 | 113 | 113 |
| 5 | IDOR & mass assignment | `tests/security/idor-mass-assignment.test.ts` | 22 | 22 | 0 | 22 | 22 |
| 6 | Quy trình báo cáo, kỳ báo cáo, đồng thời | `tests/integration/report-workflow.test.ts` (44), `period.test.ts` (34) | 78 | 78 | 0 | 78 | 78 |
| 6b | Danh mục: chặn đổi kiểu giá trị (13.17), thông báo kiểm tra dữ liệu (INFO-03) | `tests/integration/indicator-value-type.test.ts` (10), `validation-messages.test.ts` (9) | 19 | 19 | 0 | 19 | — |
| 7 | Tổng hợp số liệu (bộ dữ liệu tính tay) | `tests/integration/aggregation.test.ts` | 41 | 41 | 0 | 41 | 41 |
| 8 | Xuất Excel | `tests/integration/export.test.ts` | 14 | 14 | 0 | 14 | 14 |
| 9 | Đầu vào độc hại, tìm kiếm theo nghĩa đen | `tests/security/malicious-input.test.ts` (180), `literal-search.test.ts` (8) | 188 | 188 | 0 | 188 | 141 |
| 10 | Header HTTP, lỗi, SPA tĩnh, giới hạn tần suất | `tests/security/http-headers.test.ts` (52), `internal-error.test.ts` (34), `spa-abort-logging.test.ts` (2, mới) | 88 | 87 | 1 | 81 | 38 |
| 11 | Nhật ký hệ thống & log HTTP | `tests/integration/audit-log.test.ts` | 90 | 90 | 0 | 90 | 72 |
| 12 | Seed và cấu hình môi trường ở production (13.18, 28) | `tests/integration/seed-guard.test.ts` (8), `tests/security/env-guard.test.ts` (12, mới; chạy `src/api/server.ts` và `prisma/seed.ts` thật trong tiến trình con) | 20 | 20 | 0 | 8 | — |
| — | Rà soát tĩnh tự động (SQL thô, sink XSS, bí mật, lịch sử git, Docker/Compose) | `tests/security/static-analysis.test.ts` | 32 | 32 | 0 | 29 | 19 |
| | **Tổng** | 34 tệp (unit 9, integration 12, security 13) | **1937** | **1936** | **1** | 1879 | 1625 |

So với lần 2: thêm 3 tệp test và 58 test. Thay đổi trên test cũ:

- `tests/security/lockout-race.test.ts`: 3 test đỏ của SEC-005 nay xanh, giữ nguyên mọi khẳng định và được siết thêm (bắt buộc đã có ít nhất `LOGIN_MAX_FAILURES` lần xác minh trên hash thật đang chạy trước khi gửi lần đoán đúng); nhóm được đổi tên thành `[SEC-005 — đã sửa, hồi quy 26]`.
- `tests/security/http-headers.test.ts`: 2 test mang nhãn `[INFO-16]` của lần 2 (một test ghi nhận hành vi cũ, một test chấp nhận mã `400` khi thiếu `index.html`) được thay bằng 6 test theo quyết định 27 với khẳng định chặt hơn; ma trận lỗi `Range`/tiền điều kiện của 13.14 thêm 1 biến thể và được siết khẳng định về header (47 → 52 test). Đây là cập nhật theo hành vi đã được quyết định sửa, không phải nới test.
- `tests/security/static-analysis.test.ts`: thêm 3 test (nhóm "Vận hành (lần 3)").
- `tests/integration/auth-session.test.ts`: chỉ sửa một dòng chú thích.
- Không test nào bị bỏ qua hay hạ khẳng định.

### 1.3. Các test đang trượt (cố ý giữ đỏ cho tới khi sửa)

| Phát hiện | Tệp test | Số test đỏ | Nội dung |
|---|---|---:|---|
| SEC-006 | `tests/security/spa-abort-logging.test.ts` (nhóm `[SEC-006]`) | 1 | Ứng dụng chạy với logger thật trên một cổng ngẫu nhiên của `127.0.0.1`; 25 yêu cầu `GET /` và 25 yêu cầu `GET /bao-cao/abc` bị client đóng kết nối ngay sau khi gửi. Mong đợi: không có dòng log nào từ mức error trở lên. Thực tế: mỗi yêu cầu bị hủy sinh một dòng log mức error "Lỗi không xác định" với nội dung "Không phục vụ được index.html (ECONNABORTED)". |

Test thứ hai trong tệp (đối chứng: hủy khi đang tải tệp trong `/assets`, hủy yêu cầu API, hủy sau khi đã nhận byte đầu tiên của trang đều không sinh log mức error; máy chủ vẫn phục vụ bình thường sau đó) đạt. Test đỏ cho cùng kết quả ở mọi lần chạy: 3 lần chạy riêng lẻ và 3 lần chạy toàn bộ.

### 1.4. Kết quả kiểm chứng các bản sửa

| Phát hiện | Tình trạng | Tóm tắt kiểm chứng độc lập (chi tiết ở mục 4) |
|---|---|---|
| SEC-001 | ĐÃ SỬA (lần 2) | Mọi biến thể NUL đã thử đều bị từ chối bằng 4xx trước khi chạm CSDL; không chặn nhầm dữ liệu hợp lệ. Test hồi quy vẫn xanh ở lần 3. |
| SEC-002 | ĐÃ SỬA (lần 2) | URI hỏng, thân nén hỏng, `Range`/điều kiện không thỏa trên tệp tĩnh → `400` chung; lỗi 5xx thật vẫn là `500` kèm log mức error. Test hồi quy vẫn xanh ở lần 3. |
| SEC-003 | ĐÃ SỬA (lần 2) | 5 lần sai rồi lần thứ 6 đúng ở đổi mật khẩu bị chặn; phần song song (SEC-005) nay cũng đã sửa. |
| SEC-004 | ĐÃ SỬA (lần 2) | Giá trị trong lịch sử git đã hết hiệu lực; giá trị hiện tại không có trong commit nào. Test hồi quy (kết nối PostgreSQL thật) vẫn xanh ở lần 3. |
| SEC-005 | **ĐÃ SỬA (lần 3)** | Giữ chỗ nguyên tử trước khi xác minh. Đo ở thời gian thực với loạt 6 – 600 yêu cầu đồng thời: mỗi chu kỳ khóa có đúng tối đa 5 lần xác minh trên hash thật ở cả đăng nhập lẫn đổi mật khẩu; yêu cầu không giữ được chỗ không được xác minh và nhận phản hồi giống hệt nhau; lần đúng tới sau khi khóa không tạo phiên và không xóa khóa. Không tìm được cách đan xen nào phá bất biến. |
| INFO-16 | **ĐÃ SỬA (lần 3)** | Phản hồi lỗi của tệp tĩnh và SPA là JSON, `no-store`, không còn header của tệp; thiếu `index.html` → `500` kèm log mức error. Cùng đoạn mã còn lỗi SEC-006. |
| SEC-006 | **MỞ (mới, Thấp)** | Client hủy kết nối khi tải trang SPA sinh log mức error giả "Không phục vụ được index.html". |

### 1.5. Kiểm chứng các quyết định trong `ARCHITECTURE.md`

**Mục 13.B (lần 3):**

| Quyết định | Nội dung | Kết quả | Test |
|---|---|---|---|
| 26 | Giữ chỗ lượt thử trước khi xác minh mật khẩu, cho cả `login` và `changePassword`; bất biến "không quá `LOGIN_MAX_FAILURES` lần xác minh mang kết quả giữa hai lần mở khóa"; yêu cầu không giữ được chỗ không tiết lộ gì; thứ tự xử lý của `changePassword`; tự phục hồi; giữ các tính chất cũ | Đạt | `lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36), `change-password-lockout.test.ts` (14), `auth-session.test.ts`, `login-uniformity.test.ts`, `unit-inactive.test.ts`, `static-analysis.test.ts` |
| 27 | Phản hồi lỗi đi qua `errorHandler` gỡ header của tệp tĩnh, đặt `Cache-Control: no-store` và `Content-Type` JSON; lỗi tiền điều kiện/`Range` vẫn `400`; thiếu `index.html` → `500 INTERNAL_ERROR` kèm log mức error | Đạt đúng theo chữ của quyết định. Bản cài đặt coi MỌI lỗi không phải 4xx của `sendFile` là lỗi máy chủ, kể cả việc client hủy kết nối → **SEC-006** | `http-headers.test.ts` (nhóm 13.14 + 27), `spa-abort-logging.test.ts` |
| 28 | `NODE_ENV=production` mà `DATABASE_URL` còn chứa `DOI_MAT_KHAU` thì từ chối khởi động, thông báo tiếng Việt, không in chuỗi kết nối; ghim digest giữ là khuyến nghị | Đạt (kiểm trong tiến trình, bằng tiến trình con chạy `src/api/server.ts` và `prisma/seed.ts`, và trên bản dựng `dist/server/index.js`) | `env-guard.test.ts` (12), `static-analysis.test.ts` (nhóm "Vận hành (lần 3)") |
| 29 | Chấp nhận phần còn lại của INFO-14 và INFO-17 | Đã đối chiếu: INFO-14 được nêu trong `README.md:194`, `docs/HUONG_DAN_SU_DUNG.md:13` và `docs/TRIEN_KHAI.md`; INFO-17 đo lại không xấu đi (mục 4) | `audit-log.test.ts` (2 test ghi nhận hành vi INFO-14) |

**Mục 13.A (lần 2, giữ để tham chiếu; các test tương ứng vẫn xanh ở lần 3):**

| Quyết định | Nội dung | Kết quả | Test |
|---|---|---|---|
| 13.13 | NUL trong đầu vào → `400 VALIDATION_ERROR` | Đạt | `malicious-input.test.ts`, nhóm `[SEC-001 — đã sửa, hồi quy 13.13]` |
| 13.14 | Lỗi 4xx của framework → `400` chung, không ghi log mức error | Đạt với các lỗi 4xx; tình huống client hủy kết nối trên SPA chưa được xử lý theo cùng nguyên tắc → SEC-006 | `malicious-input.test.ts`, `internal-error.test.ts`, `http-headers.test.ts` |
| 13.15 | Đổi mật khẩu khi đang khóa bị từ chối, không xác minh; lần sai kích hoạt khóa thì thu hồi mọi phiên; bước ghi là compare-and-set | Đạt, kể cả khi yêu cầu tới song song (lần 2: chưa đạt khi song song) | `change-password-lockout.test.ts`, `auth-session.test.ts`, `lockout-race.test.ts`, `lockout-reservation.test.ts` |
| 13.16 | Đơn vị ngừng hoạt động: tài khoản không đăng nhập được, phiên bị thu hồi ở yêu cầu kế tiếp | Đạt | `unit-inactive.test.ts` (11), `login-uniformity.test.ts` |
| 13.17 | Chặn đổi `valueType` khi đã có số liệu hoặc đã chụp vào kỳ (`409 CONFLICT`) | Đạt | `indicator-value-type.test.ts` (10) |
| 13.18 | Seed từ chối dữ liệu mẫu khi `NODE_ENV=production` nếu thiếu `SEED_DEMO_ALLOW_PRODUCTION=true` | Đạt | `seed-guard.test.ts` (8), `static-analysis.test.ts` |
| 13.19 | Thống nhất mặc định `TRUST_PROXY` | Đạt (rà tĩnh có test) | `static-analysis.test.ts` (nhóm "Vận hành (lần 2)") |
| 13.20 | Tìm kiếm theo nghĩa đen (`%`, `_`, `\`) | Đạt trên PostgreSQL thật | `tests/unit/like.test.ts` (20), `literal-search.test.ts` (8) |
| 13.21 | `actorUsername` chỉ lưu khi khớp dạng tên đăng nhập | Đạt đúng theo chữ của quyết định; giới hạn còn lại đã được chấp nhận (29) | `audit-log.test.ts` (nhóm 13.21) |
| 13.22 | Giữ khóa đếm (`revokedSessions`…) trong `detail`, vẫn loại bí mật | Đạt | `tests/unit/sanitize.test.ts`, `audit-log.test.ts` (nhóm 13.22) |
| 13.23 | `/API/...` không khớp route → `404` JSON | Đạt | `http-headers.test.ts` |
| 13.24 | Chấp nhận INFO-04, 08, 10, 13, 15 | Đã đối chiếu với tài liệu | — |
| 13.25 | SEC-004: đổi mật khẩu CSDL, chưa viết lại lịch sử | Đạt | `static-analysis.test.ts` (nhóm `[SEC-004 — đã sửa, hồi quy 13.25]`) |
| INFO-03 | Thông báo "bắt buộc" chỉ khi thiếu trường; sai kiểu → "không đúng kiểu dữ liệu" | Đạt | `validation-messages.test.ts` (9) |

### 1.6. Rà hồi quy phần mã thay đổi

**Lần 3 (diff `f9036ea..c3ac238`):**

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Có cách đan xen nào quanh lượt thứ `MAX` làm số lần xác minh mang kết quả vượt ngưỡng? | Không tìm thấy. Bộ đếm chỉ tăng qua lệnh giữ chỗ (R), mà (R) đòi bộ đếm nhỏ hơn ngưỡng; bộ đếm chỉ về 0 khi đồng thời đặt khóa (L, H) hoặc sau một lần xác minh ĐÚNG. Đo thật: mọi loạt đều dừng ở đúng 5 lần xác minh trên hash thật. | `lockout-reservation.test.ts` (nhóm B1, B2/B3), `lockout-race.test.ts`; số đo ở mục 4 (SEC-005) |
| Đua giữa bước ghi nhận thành công (S) và bước khóa (L)? | An toàn theo cả hai thứ tự. Lần đúng xong SAU khi khóa đã đặt: không tạo phiên, không xóa khóa, phản hồi `401` như mọi thất bại (ở đổi mật khẩu: thông báo "tạm khóa", mật khẩu không đổi). Lần đúng xong TRƯỚC: bộ đếm về 0, lần sai giữ lượt thứ `MAX` sau đó không khóa (không khóa oan). | `lockout-reservation.test.ts` (đan xen tất định, điều khiển thứ tự hoàn tất của từng lần `argon2.verify`) |
| Nhánh tự phục hồi (H) có bị lợi dụng để khóa sai hoặc tạo trạng thái kẹt? | Không. (H) chỉ chạy khi bộ đếm đã chạm ngưỡng, không có khóa và `updatedAt` cũ hơn 2 phút; không đụng tới tài khoản bình thường hay tài khoản đang khóa. Các lần thử bị từ chối (đăng nhập, đổi mật khẩu, `GET /api/auth/me`) không làm mới `updatedAt`, nên người ngoài không trì hoãn được (H). Chỉ thao tác quản trị trên chính tài khoản mới làm mới `updatedAt` (lùi thêm tối đa 2 phút mỗi lần); ADMIN mở khóa thì xóa ngay trạng thái kẹt. Trạng thái kẹt chỉ sinh ra khi tiến trình dừng đúng lúc lượt thứ `MAX` đang xác minh; khi đó tài khoản bị từ chối tối đa 2 phút rồi nhận khóa 15 phút ở lần thử kế tiếp (đúng chữ "đặt khóa có thời hạn như bình thường" của quyết định 26). | `lockout-reservation.test.ts` (nhóm "tự phục hồi": kẹt cũ, kẹt mới, qua đổi mật khẩu, 20 yêu cầu đồng thời, bộ đếm lớn hơn ngưỡng, ADMIN mở khóa) |
| Câu SQL thô và `noopWrite` có an toàn trước tiêm SQL, có đúng về múi giờ? | An toàn. `reserveAttempt` (`src/auth/auth-service.ts:89-107`) là tagged template; 4 tham số chỉ ở vị trí giá trị và được ép kiểu (`::timestamp(3)`, `::int`); không dùng `now()` của CSDL hay `AT TIME ZONE`. `noopWrite` (`:123-125`) là `updateMany` với `id` rỗng, không khớp dòng nào. Payload SQLi ở tên đăng nhập và mật khẩu đều trơ. Đặt múi giờ phiên CSDL là `Asia/Ho_Chi_Minh` và `America/Los_Angeles` (qua `PGOPTIONS`): khóa, hết hạn khóa, ngưỡng 2 phút của (H) và `updatedAt` đều đúng theo UTC. | `lockout-reservation.test.ts` (nhóm múi giờ, nhánh không giữ chỗ), `static-analysis.test.ts` |
| Bộ đếm có bị cộng sai, hoặc không bao giờ được đặt lại? | Không. Tên đăng nhập không tồn tại, tài khoản vô hiệu, đơn vị ngừng hoạt động: bộ đếm, hạn khóa và `updatedAt` không đổi, đúng một lần xác minh giả, `reason` đúng (`UNKNOWN_USER`, `INACTIVE`, `UNIT_INACTIVE`). Bộ đếm được đặt lại khi đăng nhập đúng, khi nhập đúng mật khẩu hiện tại ở đổi mật khẩu, khi khóa được đặt, khi ADMIN mở khóa hoặc đặt lại mật khẩu. | `lockout-reservation.test.ts`, `unit-inactive.test.ts`, `change-password-lockout.test.ts` |
| Người dùng hợp lệ có bị khóa oan trong tình huống thường gặp? | Không. 12 lần nhập mật khẩu mới chưa đạt chính sách (lần lượt và đồng thời) không khóa; hai thiết bị đăng nhập đúng đồng thời (5 vòng) đều `200`; 5 lần đúng đồng thời đều `200`; 4 lần sai rồi 1 lần đúng lặp 3 vòng không khóa. Trường hợp biên: INFO-18. | `lockout-reservation.test.ts` (nhóm "không khóa oan") |
| Tính đồng nhất phản hồi và thời gian giữa các nhánh thất bại (INFO-17) có xấu đi? | Không. Thân phản hồi của mọi nhánh `401` giống hệt nhau. Đo tham khảo trên máy cục bộ (150 mẫu mỗi nhánh, trung vị): không tồn tại 20,1 ms; vô hiệu 20,5 ms; đang khóa 20,9 – 21,0 ms; sai mật khẩu 21,2 ms. Khoảng chênh lớn nhất khoảng 1 ms (lần 2: khoảng 2,3 ms). | `login-uniformity.test.ts`, `lockout-reservation.test.ts`; số đo: mục 6 |
| Nhật ký `auth.login.failure` còn đúng một bản ghi mỗi lần, `detail.reason` đúng? | Đúng. Loạt N lần sai đồng thời ghi đúng N bản ghi: 4 `BAD_PASSWORD`, 1 `BAD_PASSWORD` kèm `locked: true`, N − 5 `LOCKED`. Đổi mật khẩu thất bại không ghi nhật ký; danh sách mã hành động không đổi. Ghi chú: INFO-18 (`LOCKED` cũng được ghi cho yêu cầu hết lượt khi tài khoản chưa thật sự khóa). | `lockout-reservation.test.ts`, `audit-log.test.ts` |
| Việc gỡ header trong `errorHandler` có ảnh hưởng phản hồi thành công hay header cần giữ? | Không. Phản hồi `200`/`206`/`304` của tệp tĩnh giữ nguyên `Cache-Control`, `ETag`, `Last-Modified`; `Retry-After` của `429` và `Set-Cookie` xóa cookie ở `401` vẫn còn; mọi phản hồi lỗi có đủ header bảo mật. | `http-headers.test.ts`, `auth-session.test.ts`, `csrf.test.ts` |
| Lỗi 4xx thật của client có thành `500`, và lỗi máy chủ có thành 4xx? | Không ở mức phản hồi: `Range`/`If-Match`/`If-Unmodified-Since` không thỏa → `400` (cả `GET` lẫn `HEAD`, không có log mức error); thiếu `index.html` → `500` chung (kèm `Range`/`If-Match` vẫn `500`), không lộ đường dẫn tệp, mỗi yêu cầu một dòng chẩn đoán mức error; tệp xuất hiện lại thì phục vụ lại bình thường. **Ngoại lệ ở mức log: client hủy kết nối bị ghi như lỗi máy chủ → SEC-006.** | `http-headers.test.ts`, `spa-abort-logging.test.ts` |
| Chặn giá trị giữ chỗ (28) có in bí mật, có chặn nhầm? | Không. Thông báo là chuỗi tĩnh, không chứa phần nào của chuỗi kết nối (kiểm với 4 dạng chuỗi kết nối chứa giá trị giữ chỗ); `development`, `test` và khi không đặt `NODE_ENV` không bị chặn; production với chuỗi không chứa giá trị giữ chỗ nạp bình thường; lỗi cấu hình khác không in giá trị biến. Điểm vào thật (`server.ts`, `seed.ts`, bản dựng) thoát với mã khác 0 và không mở cổng. | `env-guard.test.ts` |
| Thay đổi tài liệu (`c3ac238`) | Không có bí mật; mô tả khớp hành vi đã kiểm (ngưỡng khóa áp dụng cho yêu cầu đồng thời, từ chối khởi động khi còn giá trị giữ chỗ, ghim digest là khuyến nghị). Một điểm liên quan SEC-006: `docs/TRIEN_KHAI.md:329` hướng dẫn coi dòng log "Không phục vụ được index.html" là dấu hiệu thiếu tệp giao diện. | Rà tĩnh, `static-analysis.test.ts` |

**Lần 2 (diff `1aa16d8..910f887`, giữ để tham chiếu):**

| Câu hỏi rà soát | Kết luận | Bằng chứng |
|---|---|---|
| Ngoại lệ "khóa đếm" trong bộ lọc nhật ký có để lọt bí mật? | Không. Ngoại lệ chỉ áp dụng cho đúng 3 tên khóa cố định và chỉ khi giá trị là số nguyên không âm (`src/services/audit-service.ts:39-43, 74`). | `tests/unit/sanitize.test.ts`, `audit-log.test.ts` |
| `escapeLike` có đúng với `ILIKE` của PostgreSQL qua Prisma? | Đúng. `%`, `_`, `\` khớp theo nghĩa đen; kết hợp với payload SQLi vẫn trơ. | `tests/unit/like.test.ts`, `literal-search.test.ts` |
| Nhánh `UNIT_INACTIVE` có làm lệch tính đồng nhất của đăng nhập? | Không thấy khác biệt. | `unit-inactive.test.ts`, `login-uniformity.test.ts` |
| Thu hồi mọi phiên khi khóa có thành kênh từ chối dịch vụ mới? | Không. Việc thu hồi chỉ xảy ra trong `changePassword` (cần một phiên hợp lệ của chính nạn nhân). | `change-password-lockout.test.ts`, `auth-session.test.ts` |
| `validate()` có chặn nhầm dữ liệu hợp lệ? | Không. | `malicious-input.test.ts` |
| `errorHandler` có nuốt lỗi 5xx thật? | Không. | `internal-error.test.ts` |
| Có lách được việc chặn đổi `valueType`? | Không tìm thấy. | `indicator-value-type.test.ts` |
| Thay đổi giao diện (3 component) | Không thêm sink HTML. | Rà tĩnh + `static-analysis.test.ts` |
| Khóa tài khoản dưới tải song song | Lần 2: không đạt → SEC-005. **Lần 3: đạt.** | `lockout-race.test.ts`, `lockout-reservation.test.ts` |

### 1.7. Những điểm đã xác nhận an toàn (tóm lược)

- Phân quyền: 100% route trong `src/api/routes/index.ts` có trong bảng kiểm (test so khớp trực tiếp với router), đúng ma trận mục 4 cho cả 4 vai trò và khách; yêu cầu bị từ chối không làm thay đổi bất kỳ bảng nào.
- IDOR: đơn vị A đọc/ghi báo cáo của đơn vị B hoặc C nhận `404` giống hệt đối tượng không tồn tại; danh sách luôn bị ép theo đơn vị của phiên; khóa lạ trong thân bị từ chối `400`, CSDL không đổi.
- CSRF: mọi endpoint ghi từ chối khi thiếu/sai token (`403 CSRF_INVALID`), token gắn với phiên, kiểm tra `Origin` và `Sec-Fetch-Site`.
- Đăng nhập và khóa tài khoản: phản hồi đồng nhất ở mọi nhánh thất bại, đúng một lần `argon2.verify`, không cố định phiên, cookie `HttpOnly`/`SameSite=Strict`/`Secure` (production). Khóa sau 5 lần sai đúng cả khi các yêu cầu tới lần lượt lẫn song song, ở cả đăng nhập và đổi mật khẩu.
- SQL injection: payload trơ ở mọi tham số kể cả tham số đi vào SQL thô và tìm kiếm `ILIKE`; không có `$queryRawUnsafe`/`$executeRawUnsafe`.
- XSS: không có sink HTML nguy hiểm; payload trả về dạng JSON kèm `nosniff`; CSP đúng từng chỉ thị.
- Xuất Excel: không có công thức, không ô chữ nào bắt đầu bằng ký tự nguy hiểm; tên tệp do máy chủ tạo, ASCII an toàn.
- Đồng thời trên báo cáo/kỳ: mọi cuộc đua đã thử cho đúng một bên thắng, `version` nhất quán.
- Tổng hợp: khớp chính xác với số tính tay.
- Bí mật: không có bí mật còn hiệu lực trong tệp được theo dõi hay trong lịch sử git; production từ chối khởi động với giá trị giữ chỗ.

---

## 2. Đối chiếu 15 điểm của `ARCHITECTURE.md` mục 8

| # | Yêu cầu | Kết quả | Bằng chứng |
|---|---|---|---|
| 1 | Mật khẩu: argon2id, chính sách, mật khẩu tạm CSPRNG | Đạt | `src/auth/password.ts:13-18` (argon2id, 19456 KiB, t=2, p=1), `:58-73` chính sách, `:83-94` sinh bằng `randomInt`. Test: `tests/unit/password.test.ts` (41), `auth-session.test.ts`. |
| 2 | Phiên: token 32 byte, lưu SHA-256, cờ cookie, hết hạn, thu hồi | Đạt | `src/auth/session.ts:33` (`randomBytes(32)`), `:29` (SHA-256), `:147-149` (cờ cookie), `:84-100` (hết hạn, nạp lại người dùng, thu hồi khi tài khoản hoặc đơn vị ngừng hoạt động). Test: `auth-session.test.ts`, `unit-inactive.test.ts`. |
| 3 | CSRF: token theo phiên, so sánh thời gian hằng, quy tắc đăng nhập | Đạt | `src/auth/csrf.ts:20` (`timingSafeEqual`), `src/auth/middleware.ts:128-144`. Test: `tests/security/csrf.test.ts` (93). |
| 4 | Chống dò mật khẩu: sai `LOGIN_MAX_FAILURES` lần → khóa; giới hạn theo IP; phản hồi và thời gian xử lý đồng nhất | Đạt (lần 2: không đạt một phần vì SEC-005) | Giữ chỗ nguyên tử trước khi xác minh: `src/auth/auth-service.ts:84-110` (`reserveAttempt`), `:113-120` (khóa khi chạm ngưỡng), `:176-186` và `:261-267` (dùng ở `login`, `changePassword`), `:194-198` và `:271-275` (ghi nhận thành công có điều kiện "hiện không bị khóa"). Giới hạn theo IP: `src/api/middleware/rate-limit.ts:8-9`. Test: `lockout-race.test.ts` (4), `lockout-reservation.test.ts` (36), `login-uniformity.test.ts` (12), `change-password-lockout.test.ts` (14). Ghi chú về thời gian xử lý: INFO-17 (đã chấp nhận, 29). |
| 5 | Buộc đổi mật khẩu | Đạt | `src/auth/middleware.ts:164`. Test: `password-change-enforcement.test.ts` (113). |
| 6 | Phân quyền ở middleware + phạm vi đơn vị ở service; không tin client | Đạt | `src/api/routes/index.ts`, `src/core/permissions.ts`, `src/services/report-service.ts`. Test: `authorization-matrix.test.ts` (265), `idor-mass-assignment.test.ts` (22). |
| 7 | Dữ liệu vào: zod strict, giới hạn 200 KB, Prisma tham số hóa | Đạt | zod `strictObject`, giới hạn 200 KB (kể cả bom gzip), không SQL thô không an toàn; NUL bị từ chối tập trung ở `src/models/schemas/validate.ts:74-98`; từ khóa tìm kiếm được escape (`src/core/like.ts:6`). Câu SQL thô mới của lần 3 là tagged template có ép kiểu. Test: `malicious-input.test.ts` (180), `literal-search.test.ts`, `static-analysis.test.ts`. |
| 8 | Dữ liệu ra / XSS, CSP, không CDN | Đạt | `src/api/middleware/security.ts:8-22`. Test: `http-headers.test.ts`, `static-analysis.test.ts`. Leader báo đã chạy trình duyệt thật trên bản build với CSP (không do `security-qa` kiểm, xem mục 6). |
| 9 | Header: HSTS (production), nosniff, Referrer-Policy, tắt X-Powered-By, no-store | Đạt | `src/api/middleware/security.ts:23`, `src/api/app.ts:60, 65`; phản hồi lỗi được đặt lại `no-store` ở `src/api/middleware/error-handler.ts:49-51` (INFO-16 đã sửa). Test: `http-headers.test.ts` (52). |
| 10 | Xuất tệp: chống formula injection, tên tệp do server tạo | Đạt | `src/services/export-service.ts:28, 52`. Test: `export.test.ts` (14), `tests/unit/sanitize.test.ts` (117). |
| 11 | Nhật ký đầy đủ, không ghi bí mật | Đạt | Danh sách mã hành động không đổi; mỗi hành động đúng một bản ghi; thao tác thất bại không ghi; không bí mật trong CSDL, qua API hay trong log pino (`src/api/middleware/logger.ts:9, 30`). Test: `audit-log.test.ts` (90). Ghi chú: INFO-14 (đã chấp nhận, 29), INFO-18. |
| 12 | Bí mật chỉ qua biến môi trường; `.env` bị loại trừ; seed không có mật khẩu mặc định | Đạt | `.env` không được theo dõi và chưa từng có trong lịch sử; seed lấy mật khẩu từ môi trường, từ chối mật khẩu yếu và từ chối dữ liệu mẫu ở production (`prisma/seed.ts:417-418`); production từ chối khởi động khi chuỗi kết nối còn giá trị giữ chỗ (`src/models/env.ts:44-47`). Test: `static-analysis.test.ts`, `seed-guard.test.ts`, `env-guard.test.ts`. |
| 13 | Lỗi: không lộ stack/thông điệp nội bộ; lỗi lạ → 500 | Đạt (có ghi chú) | `src/api/middleware/error-handler.ts:31-52`. Test: `internal-error.test.ts` (34), `http-headers.test.ts`. Phản hồi tới client đúng yêu cầu ở mọi trường hợp đã thử. Ghi chú: ở mức log, client hủy kết nối trên SPA bị ghi như lỗi máy chủ (**SEC-006**). |
| 14 | Đồng thời: khóa lạc quan + compare-and-set | Đạt | `src/services/report-service.ts:260-261` (`FOR SHARE`) và CAS `updateMany`. Test: `report-workflow.test.ts`. Bộ đếm khóa tài khoản nay cũng dùng lệnh ghi có điều kiện (điểm 4). |
| 15 | Phụ thuộc: không còn lỗ hổng high/critical | Đạt | `npm audit` và `npm audit --omit=dev`: 0 lỗ hổng. Ghi chú: INFO-10. |

---

## 3. Đối chiếu OWASP Top 10 (2021)

| Mục | Kết quả | Nhận xét |
|---|---|---|
| A01 Broken Access Control | Đạt | Ma trận phân quyền, IDOR, CSRF, ép phạm vi đơn vị, buộc đổi mật khẩu đều đạt. |
| A02 Cryptographic Failures | Đạt | argon2id; token phiên chỉ lưu SHA-256; cookie `Secure` và HSTS ở production. TLS do reverse proxy đảm nhiệm, ngoài phạm vi mã nguồn. |
| A03 Injection | Đạt | SQLi, XSS, formula injection, chèn header qua tên tệp, ký tự đại diện LIKE đều không khai thác được. Câu SQL thô mới (`reserveAttempt`) được tham số hóa. |
| A04 Insecure Design | Đạt | Máy trạng thái báo cáo và kỳ chặt chẽ; cơ chế khóa tài khoản nay giữ chỗ nguyên tử trước khi xác minh (SEC-005 đã sửa). |
| A05 Security Misconfiguration | Đạt | Header, CSP, không CORS, lỗi chung chung; phản hồi lỗi của tệp tĩnh không còn mang header lưu đệm của tệp; production từ chối giá trị giữ chỗ. Ghi chú: INFO-09 (ghim digest, khuyến nghị). |
| A06 Vulnerable and Outdated Components | Đạt | `npm audit` 0 lỗ hổng; `package-lock.json` có integrity, chỉ lấy từ registry npm. |
| A07 Identification and Authentication Failures | Đạt (lần 2: không đạt một phần) | Phiên, đăng nhập đồng nhất, khóa tài khoản đúng cả khi song song. SEC-003, SEC-004, SEC-005 đã sửa. |
| A08 Software and Data Integrity Failures | Đạt | `npm ci` trong Docker; không CDN; không giải tuần tự dữ liệu không tin cậy ngoài JSON có kiểm tra bằng zod. |
| A09 Security Logging and Monitoring Failures | **Không đạt (một phần)** | Nhật ký nghiệp vụ đủ hành động, không bí mật, chỉ ghi thêm. Còn **SEC-006**: người chưa đăng nhập (và cả thao tác vô hại của người dùng) sinh được dòng log mức error giả trùng với dấu hiệu của một sự cố triển khai thật, làm giảm độ tin cậy của kênh giám sát lỗi. |
| A10 Server-Side Request Forgery | Không áp dụng | Mã máy chủ không gửi yêu cầu ra ngoài theo đầu vào người dùng. |

---

## 4. Danh sách phát hiện

### SEC-006 — Client hủy kết nối khi tải trang SPA sinh log mức error giả "Không phục vụ được index.html"

- **Mức độ:** Thấp
- **Tình trạng xử lý:** MỞ (phát hiện mới ở lần 3)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí:** `src/api/app.ts:48-53` (callback của `res.sendFile` trong `mountSpa`), kết hợp với nhánh ghi log của `src/api/middleware/error-handler.ts:44-46`.
- **Mô tả:** Khi truyền callback cho `res.sendFile`, Express chuyển cho callback MỌI lỗi, kể cả lỗi `ECONNABORTED` ("Request aborted", phát sinh khi client đóng kết nối trước khi máy chủ bắt đầu gửi tệp) và lỗi ghi socket. Khi không có callback, chính Express bỏ qua hai loại lỗi này. Đoạn mã hiện tại coi mọi lỗi không mang mã 4xx là lỗi phía máy chủ: gọi `next(new Error('Không phục vụ được index.html (ECONNABORTED)'))`, `errorHandler` ghi một dòng log mức error "Lỗi không xác định" kèm stack rồi cố trả `500` cho một kết nối đã đóng.
  - Bất kỳ ai, không cần đăng nhập, đều tạo được dòng log mức error theo ý muốn: mở kết nối, gửi `GET /` (hoặc bất kỳ đường dẫn nào của SPA) rồi đóng ngay. Phần tệp tĩnh và SPA được gắn trước bộ giới hạn tần suất của `/api` (`src/api/app.ts:72` so với `:74`) nên không bị giới hạn số lần.
  - Hiện tượng cũng xảy ra trong vận hành bình thường: người dùng đóng thẻ, bấm tải lại liên tiếp, trình duyệt hủy điều hướng, thiết bị cân bằng tải ngắt kết nối thăm dò.
  - Thông điệp trùng với dấu hiệu sự cố thật mà quyết định 27 vừa thiết lập và `docs/TRIEN_KHAI.md:329` hướng dẫn xử lý bằng cách dựng lại image: người vận hành bị dẫn sai, còn cảnh báo thật (thiếu `index.html`) dễ bị chìm trong cảnh báo giả.
  - Trái nguyên tắc của quyết định 13.14 (tình huống do client gây ra không ghi log mức error) và vượt quá phạm vi quyết định 27 (chỉ việc thiếu/không đọc được `index.html` mới là lỗi máy chủ).
  - Không lộ thông tin, không ảnh hưởng dữ liệu, không có phản hồi `500` nào tới người dùng (kết nối đã đóng).
- **Lịch sử:** lỗi gốc có từ commit `168d113`, trước lần kiểm toán 1 (khi đó callback là `err ? next(err) : undefined`, cũng ghi log mức error với thông điệp "Request aborted"); **lần 1 và lần 2 đã bỏ sót**. Bản sửa của quyết định 27 không tạo ra lỗi nhưng đổi thông điệp thành "Không phục vụ được index.html", khiến nó dễ gây hiểu nhầm hơn.
- **Vì sao mức Thấp:** cùng loại tác hại với SEC-001 và SEC-002 (log mức error theo ý người chưa đăng nhập), vốn đã được xếp Thấp và được quyết định sửa. So với hai lỗi đó, ở đây nhẹ hơn vì không có phản hồi `500`, nhưng không bị giới hạn tần suất và xảy ra cả với hành vi vô hại. Không xếp vào mục "Thông tin" vì nó làm sai lệch đúng kênh cảnh báo mà quyết định 27 dựa vào; không xếp cao hơn vì không có tác động tới tính bí mật hay toàn vẹn dữ liệu.
- **Tái hiện (đo thật, không làm chậm nhân tạo):**
  - Ứng dụng chạy trong tiến trình test với logger thật, cổng ngẫu nhiên trên `127.0.0.1`: mở socket, gửi `GET / HTTP/1.1` rồi đóng ngay → 200/200 lần sinh dòng log `level: 50`, `msg: "Lỗi không xác định"`, `err.message: "Không phục vụ được index.html (ECONNABORTED)"`. Đường dẫn của SPA (`GET /bao-cao/abc`) cho kết quả tương tự; `HEAD /` 1/200 lần.
  - Bản dựng (`node dist/server/index.js`, `NODE_ENV=production`, cổng riêng, CSDL `bnc_test`): 20 yêu cầu `GET /` và 20 yêu cầu `GET /dang-nhap` bị hủy → 40 dòng log mức error cùng nội dung trên. Đối chứng: 20 yêu cầu `GET /api/healthz` bị hủy → 0 dòng.
  - Đối chứng khác (test xanh): hủy khi đang tải tệp trong `/assets`, hủy yêu cầu API, hủy sau khi đã nhận byte đầu tiên của trang → không có dòng log mức error.
  - Test tự động: `tests/security/spa-abort-logging.test.ts` (1 test đỏ, 1 test đối chứng xanh).
- **Đề xuất sửa:** trong callback của `sendFile`, không gọi `next` khi `err.code === 'ECONNABORTED'` hoặc `err.syscall === 'write'` (đúng hành vi mặc định của Express), hoặc khi kết nối đã bị hủy; chỉ lỗi hệ tệp thật (`ENOENT`, `EACCES`, `EISDIR`, …) mới thành `500` kèm log. Giữ nguyên: lỗi tiền điều kiện/`Range` của client vẫn là `400`; thiếu `index.html` vẫn là `500` kèm log mức error (các test của quyết định 27 trong `http-headers.test.ts` bảo vệ hai tính chất này).

### SEC-005 — Ngưỡng khóa tài khoản bị vượt bằng loạt yêu cầu song song (kiểm tra–rồi–ghi không nguyên tử)

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (phát hiện ở lần 2, kiểm chứng ở lần 3)
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Vị trí (lần 2, số dòng tại commit `f9036ea`):** `src/auth/auth-service.ts` — `login` (71-138), `changePassword` (173-207), `registerFailure` (52-64).
- **Mô tả (lần 2):** Cả hai hàm đều (1) đọc trạng thái khóa, (2) xác minh mật khẩu (chậm, khoảng 20 ms), (3) rồi mới cộng bộ đếm và khóa. Mọi yêu cầu tới trong khoảng từ (1) đến (3) của các yêu cầu khác đều thấy "chưa khóa" và đều được xác minh, nên số lần đoán được xác minh trong một loạt bằng kích thước của loạt.
  - Đăng nhập (không cần đăng nhập trước; lỗi đã có từ trước lần 1): lần đoán đúng nằm ở bất kỳ vị trí nào trong loạt đều tạo được phiên và xóa luôn trạng thái khóa mà các yêu cầu sai cùng loạt vừa đặt. Đo ở lần 2: 20 yêu cầu đồng thời (19 sai, 1 đúng) → lần đúng thành công 10/10 lần thử.
  - Đổi mật khẩu (cần một phiên hợp lệ của nạn nhân): phản hồi của lần đoán đúng khác phản hồi của lần đoán sai, nên người nắm phiên bị đánh cắp dò ra mật khẩu hiện tại bằng một loạt duy nhất tới 600 ứng viên.
- **Bản sửa (commit `85cebf2`, theo quyết định 26), `src/auth/auth-service.ts`:**
  - `reserveAttempt` (84-110): một câu lệnh duy nhất gồm (R) cộng bộ đếm với điều kiện "chưa khóa và bộ đếm nhỏ hơn ngưỡng", và (H) tự phục hồi khi bộ đếm đã chạm ngưỡng, không có khóa và lần ghi cuối đã quá 2 phút.
  - `lockIfThresholdReached` (113-120): (L) lệnh ghi có điều kiện "bộ đếm đã chạm ngưỡng và chưa khóa" → đặt `lockedUntil`, đưa bộ đếm về 0.
  - `login` (136-219): nhánh không đủ điều kiện (168-174) không giữ chỗ; không giữ được chỗ (176-181) → xác minh giả một lần rồi `401` với lý do `LOCKED`; sai (183-186) → chỉ yêu cầu giữ lượt thứ `MAX` mới chạy (L); đúng (189-211) → (S) ghi nhận thành công với điều kiện "hiện không bị khóa", không thỏa thì `401`, không tạo phiên, không xóa khóa.
  - `changePassword` (252-294): giữ chỗ (261-262; không được thì lỗi "tạm khóa", không xác minh) → xác minh (264-267; lần sai chạm ngưỡng thì khóa và thu hồi mọi phiên) → đặt lại bộ đếm có điều kiện (271-275) → kiểm chính sách mật khẩu mới (277-281) → ghi compare-and-set (283-293).
- **Kiểm chứng lần 3:**
  - *Lập luận từ mã:* bộ đếm chỉ tăng qua (R), mà (R) đòi bộ đếm nhỏ hơn ngưỡng, nên giữa hai lần bộ đếm về 0 có tối đa `LOGIN_MAX_FAILURES` lượt giữ chỗ. Bộ đếm chỉ về 0 qua (L)/(H) — đồng thời đặt khóa — hoặc sau một lần xác minh ĐÚNG (người gọi đã biết mật khẩu). Yêu cầu không giữ được chỗ không bao giờ được xác minh trên hash thật, nên phản hồi của nó không thể phụ thuộc vào mật khẩu. Kết quả của cả loạt chỉ phụ thuộc vào tối đa `MAX` lượt giữ chỗ.
  - *Đăng nhập, toàn mật khẩu sai, ở thời gian thực* (N = 6 … 200 yêu cầu đồng thời, 18 lần thử): luôn đúng 5 lần xác minh trên hash thật và N − 5 lần xác minh giả; N phản hồi `401` giống hệt nhau; tài khoản khóa khoảng 15 phút, bộ đếm về 0; N bản ghi nhật ký (4 `BAD_PASSWORD`, 1 `BAD_PASSWORD` kèm `locked: true`, N − 5 `LOCKED`).
  - *Đăng nhập, 1 mật khẩu đúng ở vị trí ngẫu nhiên* (12 lần thử mỗi cỡ): lần đúng thành công 8/12 với N = 6; 1/12 với N = 20; 0/12 với N = 60; 0/12 với N = 200 — phù hợp với xác suất rơi vào 5 lượt giữ chỗ đầu tiên (5/N) — và chỉ thành công khi nó là một trong 5 lượt được xác minh. Với bộ giới hạn tần suất mặc định, 19 sai + 1 đúng: 4/10 (lần 2: 10/10). Trên bản dựng (`node dist/server/index.js`, `NODE_ENV=production`, `TRUST_PROXY=1`, mỗi loạt một địa chỉ IP): 2/10 loạt; trong 8 loạt còn lại tài khoản bị khóa, không có phiên nào, mọi thân `401` giống hệt nhau. Tuần tự 5 sai rồi lần thứ 6 đúng → `401`.
  - *Đổi mật khẩu, ở thời gian thực* (N = 6 … 600, mật khẩu mới hợp lệ và không hợp lệ; 600 yêu cầu hoàn tất trong 1,4 – 2,1 giây): số lần xác minh trên hash thật không bao giờ quá 5; đúng tối đa 5 phản hồi "Mật khẩu hiện tại không đúng.", phần còn lại là "tạm khóa" hoặc `401` (phiên đã bị thu hồi); lần đoán đúng chỉ được nhận biết (lỗi ở `newPassword` hoặc `204`) khi nó là một lượt giữ chỗ, nếu không thì nhận đúng thông báo "tạm khóa" như các lần sai không giữ được chỗ; khi lần sai giữ lượt thứ `MAX` là yêu cầu đổi mật khẩu thì mọi phiên bị thu hồi; không có bản ghi nhật ký cho các lần thất bại.
  - *Đan xen tất định quanh lượt thứ `MAX`* (test điều khiển thứ tự hoàn tất của từng lần xác minh): lượt thứ `MAX` đang xác minh thì mật khẩu đúng gửi thêm nhận `401` mà không được xác minh trên hash thật; lượt đúng hoàn tất sau khi khóa đã đặt không tạo phiên và không xóa khóa; lượt đúng hoàn tất trước lượt sai thứ `MAX` thì không có khóa oan; các biến thể tương ứng ở đổi mật khẩu; trộn đăng nhập và đổi mật khẩu trên cùng tài khoản.
  - *Tự phục hồi:* trạng thái kẹt (bộ đếm chạm ngưỡng, không khóa) cũ hơn 2 phút → lần thử kế tiếp đặt khóa 15 phút, không xác minh trên hash thật; kẹt mới (chưa quá 2 phút) → bị từ chối, chưa khóa, `updatedAt` không bị các lần thử làm mới; qua đổi mật khẩu cũng vậy; 20 yêu cầu đồng thời vào trạng thái kẹt chỉ đặt khóa một lần; ADMIN mở khóa xóa ngay trạng thái kẹt.
  - *Không khóa oan, nhánh không giữ chỗ, SQL, múi giờ, thời gian xử lý, nhật ký:* xem bảng rà hồi quy ở mục 1.6.
  - Test hồi quy: `tests/security/lockout-race.test.ts` (4 test, trong đó 3 test từng đỏ ở lần 2), `tests/security/lockout-reservation.test.ts` (36 test, chạy ở thời gian thực và với thứ tự tất định), `tests/security/static-analysis.test.ts`.
- **Ghi chú không chặn (hành vi đúng theo đặc tả, nêu để biết):**
  1. Khóa do một lần ĐĂNG NHẬP sai kích hoạt không thu hồi phiên đang mở (quyết định 13.15 chỉ yêu cầu thu hồi khi lần sai kích hoạt khóa là yêu cầu đổi mật khẩu). Người nắm phiên bị đánh cắp vẫn chỉ có tối đa 5 lần thử mỗi chu kỳ 15 phút.
  2. Khi khóa được đặt bởi nhánh tự phục hồi thông qua yêu cầu đổi mật khẩu, phiên không bị thu hồi.
  3. Sau một lần xác minh đúng (ví dụ người dùng thật đăng nhập thành công), bộ đếm về 0, nên kẻ tấn công xen kẽ có thêm 5 lượt. Đây là ngữ nghĩa "sai liên tiếp" vốn có, giống hệt kịch bản tuần tự.
  4. Ở đổi mật khẩu, một lượt giữ chỗ có mật khẩu ĐÚNG nhưng hoàn tất sau khi khóa đã đặt nhận thông báo "tạm khóa"; về lý thuyết nó vẫn có thể bị phân biệt với các yêu cầu không giữ được chỗ qua thời gian xử lý (nó có xác minh, các yêu cầu kia thì không) hoặc qua việc chỉ còn 4 phản hồi "không đúng". Lượt này nằm trong giới hạn `MAX` lượt mang kết quả nên không vi phạm bất biến.
  5. Trường hợp biên với người dùng hợp lệ: INFO-18.

### SEC-001 — Ký tự NUL (U+0000) trong chuỗi đầu vào gây lỗi 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng ở lần 2; test hồi quy vẫn xanh ở lần 3)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí (lần 1):** các schema chuỗi trong `src/models/schemas/common.ts`, `auth.ts`, `aggregation.ts`. **Bản sửa:** `src/models/schemas/validate.ts:74-98` (`findNul` duyệt `params`, `query`, `body`, cả giá trị chuỗi lẫn tên khóa, không đệ quy).
- **Mô tả (lần 1):** schema zod chấp nhận chuỗi chứa U+0000; PostgreSQL không lưu được nên Prisma ném lỗi và máy chủ trả `500 INTERNAL_ERROR` thay vì `400`. Điểm vào đầu tiên không cần đăng nhập. Không lộ thông tin; tác hại là sinh lỗi 500 và log mức error theo ý kẻ tấn công.
- **Kiểm chứng lần 2:**
  - Toàn bộ các điểm tái hiện của lần 1 nay trả `400 VALIDATION_ERROR` với thông báo "Giá trị chứa ký tự không hợp lệ." và `details[].path` chỉ đúng vị trí; CSDL không đổi, không có bản ghi nhật ký.
  - Biến thể tự thử thêm: NUL trong tên đăng nhập và mật khẩu ở `POST /api/auth/login` (bộ đếm sai của tài khoản không tăng); 11 biến thể trên đường dẫn và query; NUL trong tên khóa của thân, trong mảng lồng, trong giá trị và ghi chú của `PUT /api/reports/:id/values`, ở các endpoint ghi khác; thân lồng sâu 2000 tầng (không tràn ngăn xếp); `%00` trong cookie phiên → `401`; byte NUL thô trong header và dòng yêu cầu gửi qua socket → bị bộ phân tích HTTP của Node từ chối `400` trước khi tới ứng dụng.
  - Không chặn nhầm: tiếng Việt có dấu, xuống dòng, tab, emoji, chuỗi văn bản `\u0000` (sáu ký tự) đều được chấp nhận.
  - Test hồi quy: nhóm `[SEC-001 — đã sửa, hồi quy 13.13]` trong `tests/security/malicious-input.test.ts`.

### SEC-002 — Lỗi 4xx của framework bị ánh xạ thành 500

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng ở lần 2; test hồi quy vẫn xanh ở lần 3)
- **Sub-agent chịu trách nhiệm:** `backend`
- **Vị trí (lần 1):** `src/api/middleware/error-handler.ts`. **Bản sửa:** `src/api/middleware/error-handler.ts:38-42` (lỗi không phải `AppError` có `status`/`statusCode` là số trong 400–499 → `400 VALIDATION_ERROR` "Yêu cầu không hợp lệ.", `details` rỗng, không ghi log mức error); `src/api/app.ts:48-53` (lỗi của `sendFile` được chuyển cho `errorHandler`).
- **Mô tả (lần 1):** phần trăm-mã-hóa hỏng trên đường dẫn và thân nén hỏng (đều kích hoạt được khi chưa đăng nhập) trả `500` thay vì 4xx.
- **Kiểm chứng lần 2:**
  - 10 dạng URI hỏng trên các route khác nhau → thân phản hồi chính xác `{"error":{"code":"VALIDATION_ERROR","message":"Yêu cầu không hợp lệ.","details":[]}}`; với phương thức ghi cũng vậy; khách chưa đăng nhập nhận `400` chung ở GET và `401` ở phương thức ghi; các mã hóa lạ nhưng hợp lệ → `404`.
  - 7 dạng thân nén hỏng (gzip/deflate/br, cắt cụt, rỗng), có và không có phiên → `400` chung, không bản ghi nhật ký, dịch vụ vẫn hoạt động sau đó; `Content-Encoding` không được hỗ trợ → `400`; thân nén hợp lệ vẫn đi qua đủ kiểm tra CSRF và schema.
  - Biến thể lần 1 bỏ sót: `Range` không thỏa, `If-Match`, `If-Unmodified-Since` trên `/`, route phía client, tệp trong `/assets`, favicon — trước đây cũng rơi vào `500`, nay là `400`; `Range` hợp lệ vẫn trả `206`.
  - Không nuốt lỗi thật: 19 trường hợp (5xx, không có mã, mã dạng chuỗi, giá trị ném không phải `Error`, lỗi kiểu Prisma/pg) vẫn `500 INTERNAL_ERROR` kèm đúng một dòng log mức error; 8 trường hợp 4xx không sinh log mức error nhưng vẫn có dòng log truy cập.
  - Test hồi quy: 2 nhóm `[SEC-002 — đã sửa, hồi quy 13.14]` trong `malicious-input.test.ts`; ma trận 13.14 trong `tests/security/internal-error.test.ts`; phần tệp tĩnh trong `tests/security/http-headers.test.ts`.
- **Ghi chú lần 3:** một tình huống cùng họ (client hủy kết nối trên SPA bị ghi log mức error) được theo dõi riêng ở SEC-006.

### SEC-003 — Khóa tài khoản không chặn được việc dò mật khẩu qua endpoint đổi mật khẩu

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA (kiểm chứng ở lần 2); phần còn hở khi yêu cầu tới song song (SEC-005) đã sửa ở lần 3
- **Sub-agent chịu trách nhiệm:** `core-lead`
- **Vị trí (lần 1):** `changePassword` trong `src/auth/auth-service.ts`. **Bản sửa hiện tại:** `src/auth/auth-service.ts:261-262` (không giữ được chỗ thì từ chối, không xác minh), `:264-267` (lần sai kích hoạt khóa thì thu hồi mọi phiên), `:283-293` (bước ghi là compare-and-set "chưa bị khóa").
- **Mô tả (lần 1):** sau 5 lần nhập sai mật khẩu hiện tại, `lockedUntil` được đặt nhưng `changePassword` không kiểm tra, phiên vẫn hợp lệ, lần thử kế tiếp với mật khẩu đúng vẫn thành công và xóa luôn trạng thái khóa.
- **Kiểm chứng lần 2 (các test vẫn xanh trên mã lần 3):**
  - Kịch bản đã báo: 4 lần sai → `400`; lần thứ 5 → tài khoản khóa và MỌI phiên của người dùng bị thu hồi; yêu cầu thứ 6 (mật khẩu đúng) → `401 UNAUTHENTICATED`, cookie bị xóa; hash mật khẩu không đổi; người dùng khác không bị ảnh hưởng.
  - Tài khoản đang khóa (do đăng nhập sai từ nơi khác) mà còn phiên: `POST /api/auth/change-password` → `400` tại `currentPassword` với thông báo tạm khóa, 0 lần gọi `argon2.verify`; mật khẩu đúng, sai hay mật khẩu mới yếu đều cho cùng phản hồi; bộ đếm, hạn khóa, hash và nhật ký không đổi; hết hạn khóa thì đổi được bình thường.
  - Bộ đếm dùng chung với đăng nhập; đổi thành công đặt lại bộ đếm; mật khẩu mới yếu không bị tính là lần sai; ADMIN đặt lại mật khẩu hoặc mở khóa thì dùng lại được, phiên đã thu hồi không sống lại; người dùng không tự mở khóa được (`403`); danh sách mã hành động `auth.*` không đổi.
  - Test hồi quy: `[SEC-003 — đã sửa, hồi quy 13.15]` trong `tests/integration/auth-session.test.ts`; `tests/integration/change-password-lockout.test.ts` (14 test).

### SEC-004 — Mật khẩu CSDL cục bộ nằm trong lịch sử git đã đẩy lên remote

- **Mức độ:** Thấp
- **Tình trạng xử lý:** ĐÃ SỬA bằng cách vô hiệu giá trị đã lộ (kiểm chứng ở lần 2; test hồi quy vẫn xanh ở lần 3); lịch sử git chưa được viết lại theo quyết định 13.25 (cần người dùng đồng ý vì phải force-push)
- **Sub-agent chịu trách nhiệm:** Leader
- **Vị trí:** `ARCHITECTURE.md:143` trong 13 commit từ `b85c73a` đến `1e994dd` (đã gỡ khỏi tệp từ `6282482`).
- **Mô tả (lần 1):** chuỗi kết nối PostgreSQL kèm mật khẩu thật của vai trò CSDL cục bộ từng nằm trong tài liệu kiến trúc, vẫn đọc được qua `git log -p`, và `.env` cục bộ khi đó vẫn dùng đúng mật khẩu ấy.
- **Kiểm chứng lần 2 (không in hay ghi giá trị mật khẩu nào):**
  - Test tự trích mọi mật khẩu không phải giá trị giữ chỗ từ các chuỗi kết nối trong toàn bộ lịch sử (`git log --all -p`): có đúng 1 giá trị. Giá trị đó khác giá trị hiện tại trong `.env`, và kết nối tới PostgreSQL bằng giá trị đó thất bại với mã lỗi xác thực `28P01`.
  - Đối chứng để loại kết quả giả: mật khẩu hiện tại kết nối được; một mật khẩu ngẫu nhiên cũng thất bại với `28P01`.
  - Mật khẩu hiện tại không xuất hiện trong bất kỳ commit nào và đạt độ dài tối thiểu mà test đặt ra (24 ký tự); không tệp được theo dõi nào chứa chuỗi kết nối có mật khẩu thật.
  - Test hồi quy: nhóm `[SEC-004 — đã sửa, hồi quy 13.25]` trong `tests/security/static-analysis.test.ts`.
- **Còn lại (không chặn):** chuỗi cũ vẫn đọc được trong lịch sử nhưng đã hết tác dụng. Nếu kho mã được chia sẻ rộng hơn, nên viết lại lịch sử khi người dùng đồng ý; không dùng lại giá trị cũ ở bất kỳ môi trường nào.

### Mục "Thông tin" (khuyến nghị cải tiến, không chặn)

| Mã | Phụ trách | Vị trí | Nội dung | Tình trạng ở lần 3 |
|---|---|---|---|---|
| INFO-01 | `core-lead` | `src/services/audit-service.ts:39-43` | Bộ lọc khóa nhạy cảm loại luôn khóa đếm `revokedSessions`. | ĐÃ SỬA (13.22, lần 2). |
| INFO-02 | `backend` | `src/core/like.ts:6`; `src/models/repositories/helpers.ts:11`; `src/auth/account-service.ts:51`; `src/services/audit-service.ts:134` | `%` và `_` trong từ khóa tìm kiếm được hiểu như mẫu LIKE. | ĐÃ SỬA (13.20, lần 2). |
| INFO-03 | `backend` | `src/models/schemas/validate.ts` | Trường sai kiểu nhận thông báo "bắt buộc". | ĐÃ SỬA (lần 2). |
| INFO-04 | Leader | Mục 8.4 | Người biết tên đăng nhập có thể cố ý khóa tài khoản người khác 15 phút. | CHẤP NHẬN (13.24), đã ghi trong tài liệu. Ghi chú: trong thời gian bị khóa kiểu này, người dùng cũng không đổi được mật khẩu; phiên đang mở vẫn dùng được. Sau bản sửa SEC-005, 5 yêu cầu sai là đủ để khóa dù gửi lần lượt hay đồng thời (như thiết kế). |
| INFO-05 | `ops-docs` | `docker-compose.yml:77`; `.env.example:22` | Mặc định `TRUST_PROXY` khác nhau giữa Compose và tệp mẫu. | ĐÃ SỬA (13.19, lần 2). |
| INFO-06 | `backend` / `ops-docs` | `prisma/seed.ts:417-418`; `src/models/env.ts:33`; `docker-compose.yml:51` | Seed không từ chối dữ liệu mẫu ở production. | ĐÃ SỬA (13.18, lần 2). |
| INFO-07 | `backend` / `core-lead` | `src/auth/auth-service.ts:168`; `src/auth/session.ts:98` | Vô hiệu hóa đơn vị không ảnh hưởng tài khoản và phiên của đơn vị. | ĐÃ SỬA (13.16, lần 2). Theo đúng đặc tả, phiên bị thu hồi "ở yêu cầu kế tiếp". |
| INFO-08 | `core-lead` | `src/auth/account-service.ts` | Mật khẩu tạm không có thời hạn hiệu lực. | CHẤP NHẬN (13.24), đã ghi trong tài liệu. |
| INFO-09 | `ops-docs` | `Dockerfile:6, 27, 34, 45`; `docker-compose.yml:13, 36-39, 64-70`; `src/models/env.ts:44-47` | Tầng `migrate` chạy root; image nền chưa ghim digest; `app` thiếu `read_only`/`cap_drop`/`no-new-privileges`; Compose chấp nhận giá trị giữ chỗ `DOI_MAT_KHAU`. | Phần tăng cường container: ĐÃ SỬA ở lần 2 (mới rà tĩnh, chưa chạy trên Docker thật). Phần giá trị giữ chỗ: ĐÃ SỬA ở lần 3 (quyết định 28) — Compose vẫn không tự kiểm giá trị, nhưng cả dịch vụ `migrate` lẫn `app` chạy với `NODE_ENV=production` và từ chối khởi động khi chuỗi kết nối còn giá trị giữ chỗ. CÒN LẠI (khuyến nghị, đã được quyết định giữ nguyên): image nền chưa ghim digest, hướng dẫn ở `docs/TRIEN_KHAI.md` mục 9.4. |
| INFO-10 | Leader | `package.json` (khối `overrides`) | Ghi đè phiên bản `effect` và `minimatch` để `npm audit` sạch. | CHẤP NHẬN (13.24). `npm audit` vẫn 0. |
| INFO-11 | `backend` | `src/api/app.ts:46` | `/API/...` (chữ hoa) không khớp route trả `index.html`. | ĐÃ SỬA (13.23, lần 2). |
| INFO-12 | `backend` | `src/models/repositories/indicator-repository.ts:118` | `PATCH` không đổi gì vẫn ghi nhật ký; `valueType` đổi được sau khi có số liệu. | Phần `valueType`: ĐÃ SỬA (13.17). Phần `PATCH` không đổi gì vẫn ghi nhật ký: CHẤP NHẬN (13.17), có test ghi nhận hành vi. |
| INFO-13 | `backend` | `src/auth/session.ts:18` | Cookie phiên chưa dùng tiền tố `__Host-`. | CHẤP NHẬN (13.24), đã ghi vào lộ trình trong tài liệu. |
| INFO-14 | `backend` / `core-lead` | `src/auth/auth-service.ts:140-142` | Mật khẩu gõ nhầm vào ô tên đăng nhập được lưu ở `actorUsername`. | ĐÃ SỬA theo 13.21 (lần 2). Giới hạn còn lại (mật khẩu chỉ gồm chữ cái không dấu, chữ số và `.` `_` `-` vẫn khớp dạng tên đăng nhập và được lưu ở dạng chữ thường; chỉ ADMIN xem được): CHẤP NHẬN theo quyết định 29, đã ghi trong `README.md:194`, `docs/HUONG_DAN_SU_DUNG.md:13` và `docs/TRIEN_KHAI.md`. Có 2 test ghi nhận hành vi trong `audit-log.test.ts`. |
| INFO-15 | `backend` | `src/api/middleware/rate-limit.ts:8-17` | Bộ đếm tần suất lưu trong bộ nhớ tiến trình. | CHẤP NHẬN (13.24), tài liệu ghi rõ chỉ phù hợp một bản chạy. |
| INFO-16 | `backend` | `src/api/app.ts:45-54`; `src/api/middleware/error-handler.ts:28-29, 49-51` | Phản hồi lỗi cho tệp tĩnh và SPA mang `Content-Type` và `Cache-Control` của tệp (với `/assets`: `public, max-age=31536000, immutable`); `index.html` biến mất sau khi khởi động thì trả `400` và không có log mức error. | ĐÃ SỬA ở lần 3 (quyết định 27). Kiểm với 4 dạng lỗi `Range`/tiền điều kiện × 4 đường dẫn, `GET` và `HEAD`: `400` với thân chung, `Content-Type` JSON, `Cache-Control: no-store`, không còn `Last-Modified`/`Content-Range`/`Accept-Ranges`/`Content-Encoding`/`Content-Disposition`, `ETag` không phải của tệp; phản hồi thành công giữ nguyên header lưu đệm. Thiếu `index.html` → `500` chung kèm một dòng chẩn đoán mức error mỗi yêu cầu, không lộ đường dẫn tệp. Đã kiểm lại trên bản dựng. Lỗi còn lại trong cùng đoạn mã được nâng thành SEC-006. |
| INFO-17 | `core-lead` | `src/auth/auth-service.ts:123-125, 169, 176` | Chênh lệch thời gian xử lý giữa các nhánh thất bại của đăng nhập. | CHẤP NHẬN theo quyết định 29. Bản sửa SEC-005 thêm một lệnh ghi rỗng ở các nhánh không giữ chỗ để số vòng CSDL bằng nhau. Đo lại ở lần 3 (150 mẫu mỗi nhánh, trung vị, máy cục bộ): không tồn tại 20,1 ms; vô hiệu 20,5 ms; đang khóa 20,9 – 21,0 ms; sai mật khẩu 21,2 ms; chênh lớn nhất khoảng 1 ms (lần 2: khoảng 2,3 ms) — không xấu đi. |
| INFO-18 (mới) | `core-lead` | `src/auth/auth-service.ts:176-181` | Hệ quả của cơ chế giữ chỗ với người dùng hợp lệ trong trường hợp biên: khi hơn `LOGIN_MAX_FAILURES` lần đăng nhập ĐÚNG cho cùng một tài khoản tới cùng lúc (đo: 6, 10, 20 yêu cầu đồng thời → đúng 5 thành công), hoặc 2 lần đúng cùng lúc khi bộ đếm đã là 4 (đo: 1 thành công và 1 `401` trong 5/5 lần thử), yêu cầu không giữ được chỗ nhận `401` dù mật khẩu đúng. Tài khoản KHÔNG bị khóa và thử lại ngay thì được. Nhật ký ghi các lần này với `reason: LOCKED` dù tài khoản không thật sự bị khóa, nên người xem nhật ký (và mục xử lý sự cố ở `docs/TRIEN_KHAI.md` 5.1) không phân biệt được "hết lượt trong chu kỳ" với "đang khóa". Hai hoặc năm lần đúng đồng thời từ bộ đếm 0 đều thành công. Khuyến nghị (không bắt buộc): dùng một giá trị `reason` riêng cho trường hợp hết lượt, hoặc ghi chú trong tài liệu. | MỞ (không chặn). Có 2 test ghi nhận hành vi (nhãn `[INFO-18]`) trong `lockout-reservation.test.ts`. |

---

## 5. Rà soát tĩnh (tóm lược theo hạng mục)

| Hạng mục | Kết quả |
|---|---|
| Bí mật trong kho mã | `.env` không được theo dõi, chưa từng có trong lịch sử, được `.gitignore` và `.dockerignore` loại trừ. Quét mẫu khóa (PEM, AWS, GitHub, Slack, `sk-`, JWT, hash argon2, chuỗi kết nối có mật khẩu) trên tệp đang theo dõi: sạch. Lịch sử: chỉ còn giá trị đã bị vô hiệu của SEC-004. |
| SQL | 8 lời gọi `$queryRaw` (không có `$executeRaw`), tất cả là tagged template; không `Unsafe`, không `Prisma.raw`, không nối chuỗi SQL. Lần 3 thêm đúng 1 câu SQL thô (`reserveAttempt`, `src/auth/auth-service.ts:89-107`): tham số chỉ ở vị trí giá trị, có ép kiểu, không dùng đồng hồ của CSDL. |
| XSS / client | Không `dangerouslySetInnerHTML`, `innerHTML`, `eval`, `new Function`, `document.write`; không dùng web storage hay `document.cookie`; CSRF token chỉ giữ trong bộ nhớ; không URL ngoài; chuyển hướng sau đăng nhập đi qua `app/lib/safe-redirect.ts`. Lần 3 không đổi mã giao diện. |
| Xác thực | Tham số argon2 đúng mục 8.1; token và mật khẩu tạm sinh bằng CSPRNG; so sánh CSRF thời gian hằng; phản hồi đăng nhập không lộ sự tồn tại của tài khoản; ngưỡng khóa được thực thi bằng lệnh ghi có điều kiện trước khi xác minh. |
| Phân quyền theo route | 51 lời đăng ký route trong `src/api/routes/index.ts` đều có guard quyền; `GET /api/healthz` là route công khai duy nhất. Lần 3 không thêm route. |
| Lỗi & log | Lỗi lạ trả thông báo chung; lỗi 4xx của framework trả `400` chung và không sinh log mức error; phản hồi lỗi không mang header của tệp tĩnh; log pino chỉ có method, đường dẫn không query, mã trạng thái; danh sách che `REDACT_PATHS` hoạt động trên logger thật. Điểm yếu: SEC-006 (log mức error giả khi client hủy kết nối trên SPA). |
| Seed & vận hành | Seed lấy mật khẩu từ môi trường, kiểm tra chính sách, chặn dữ liệu mẫu ở production; `src/models/env.ts:44-47` chặn giá trị giữ chỗ ở production cho mọi điểm vào dùng chung tệp này (máy chủ, seed); image runtime và tầng `migrate` chạy bằng `node`; `app` có `read_only`, `tmpfs /tmp`, `cap_drop: ALL`, `no-new-privileges`; không `privileged`, `cap_add`, mạng host hay `docker.sock`; CSDL không publish cổng; `app` không nhận biến `SEED_*`. Phần Docker là rà tĩnh có test, chưa chạy trên Docker thật. |
| Cơ sở dữ liệu | Không có migration mới ở lần 3 (vẫn 2 migration); không đổi schema. |
| Phụ thuộc | `npm audit` 0 lỗ hổng (cả hai chế độ); lockfile có integrity, chỉ nguồn registry npm; không có script `postinstall`. Lần 3 không đổi phụ thuộc. |
| Chất lượng | `npm run typecheck` và `npm run build` sạch. |

---

## 6. Giới hạn của đợt kiểm toán

- **Docker thật vẫn chưa được dựng:** Docker daemon không khả dụng. `Dockerfile` và `docker-compose.yml` chỉ được `security-qa` rà tĩnh bằng test đọc tệp; chưa kiểm chứng image thực tế, healthcheck, quyền ghi của tiến trình không đặc quyền hay luồng migrate trong container. Việc dịch vụ `migrate`/`app` từ chối khởi động khi còn giá trị giữ chỗ được kiểm bằng cách chạy điểm vào thật ngoài Docker.
- **Phần do Leader thực hiện, `security-qa` không kiểm chứng lại:** chạy trình duyệt thật trên bản build (Leader báo luồng nghiệp vụ 19/19 đạt). Kết quả này là báo cáo của Leader, được ghi lại ở đây để phân biệt, không phải bằng chứng của đợt kiểm toán. Phép thử HTTP thật cho SEC-005 trên bản dựng thì `security-qa` đã tự làm lại độc lập (mục 4).
- **Phần `security-qa` tự kiểm:** toàn bộ test trong `tests/` trên CSDL `bnc_test`; các phép đo đua tranh ở thời gian thực cho đăng nhập và đổi mật khẩu (loạt 6 – 600 yêu cầu); chạy `src/api/server.ts` và `prisma/seed.ts` thật trong tiến trình con với chuỗi kết nối giả; gửi byte thô và hủy kết nối qua socket tới máy chủ tạm ở cổng ngẫu nhiên trên `127.0.0.1` (tự đóng sau mỗi test); một lần chạy bản dựng `dist/server/index.js` ở chế độ production trên cổng riêng với `bnc_test` để kiểm lại SEC-005, SEC-006, INFO-16 và quyết định 28 (tiến trình do `security-qa` khởi động và đã tự dừng).
- **Không kiểm thử qua HTTPS/reverse proxy thật:** HSTS, cookie `Secure` và `TRUST_PROXY` được kiểm bằng Supertest với biến môi trường giả lập; phép thử trên bản dựng dùng HTTP thuần và header `X-Forwarded-For` giả lập. Hành vi của SEC-006 khi có reverse proxy đứng trước (proxy có thể giữ kết nối lên máy chủ khác với client) chưa được đo.
- **Thời gian xử lý:** các số đo ở INFO-17 lấy trên máy cục bộ (150 mẫu mỗi nhánh), chỉ mang tính tham khảo; không có phép đo qua mạng thật. Các tỉ lệ thành công của lần đoán đúng ở SEC-005 là kết quả của số lần thử nhỏ (10 – 12 lần mỗi cỡ loạt), nêu để minh họa; bất biến "tối đa 5 lần xác minh trên hash thật" thì được khẳng định ở mọi lần thử.
- **Test phụ thuộc thời điểm:** test đỏ của SEC-006 và các test thời gian thực của SEC-005 dựa vào việc yêu cầu thật sự chồng lên nhau hoặc bị hủy đủ sớm. Trên máy này chúng cho kết quả giống nhau ở mọi lần chạy (3 lần chạy toàn bộ, 3 – 4 lần chạy riêng); các tính chất quan trọng nhất còn được kiểm bằng test có thứ tự tất định, không phụ thuộc tốc độ máy.
- **Tải và từ chối dịch vụ:** không thử tải lớn; loạt lớn nhất là 600 yêu cầu đồng thời trên một tài khoản thử.
- **Thiếu sót của các lần trước:** SEC-006 đã tồn tại từ trước lần 1 nhưng lần 1 và lần 2 không phát hiện (chưa lần nào thử hủy kết nối giữa chừng trên phần tĩnh). Nhánh đăng nhập của SEC-005 và lỗi `500` khi `Range` không thỏa cũng từng bị lần 1 bỏ sót. Rà soát thủ công và test không thể chứng minh không còn lỗi; kết luận chỉ áp dụng cho commit nêu trên.
- **Dữ liệu:** mọi test chạy trên `bnc_test` với dữ liệu tự tạo và chỉ dọn bằng `TRUNCATE … RESTART IDENTITY CASCADE`. Phép thử trên bản dựng tạo 11 tài khoản thử trong `bnc_test`, đã được dọn bởi lần chạy test kế tiếp. Không đụng `bnc_dev`; không dùng `prisma migrate reset`/`db:reset`.
- **Tiến trình ở cổng 3000:** máy chủ chạy thử của Leader (CSDL `bnc_dev`) vẫn đang chạy khi lần 3 kết thúc và trả `200` cho `GET /api/healthz` và `GET /`. `security-qa` không dừng, không khởi động lại và không gửi phép thử nào tới nó ngoài hai yêu cầu chỉ-đọc vừa nêu; mọi phép thử khác dùng máy chủ riêng ở cổng khác do `security-qa` tự khởi động và tự dừng.
- **Tác động ngoài `tests/` và `AUDIT.md`:** `npm run build` (theo yêu cầu của Leader) đã sinh lại các sản phẩm build không được theo dõi (`dist/`, `prisma/generated/`). Lệnh này chạy trong lúc máy chủ thử của Leader đang phục vụ từ chính thư mục `dist/`: trong vài giây dựng lại, máy chủ đó có thể đã trả lỗi cho yêu cầu tới trang tĩnh; sau khi dựng xong nó phục vụ lại bình thường (mã nguồn không đổi nên nội dung như cũ). Không tệp mã tính năng, cấu hình hay tài liệu nào bị sửa. `security-qa` không commit, không push; các thay đổi của lần 3 trong `tests/` và `AUDIT.md` đang ở cây làm việc.
