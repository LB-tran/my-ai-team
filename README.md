# Hệ thống báo cáo & tổng hợp số liệu nội chính

Trang web nội bộ của **Ban Nội chính Tỉnh ủy Thanh Hóa** để:

- Đơn vị báo cáo số liệu công tác nội chính, phòng chống tham nhũng, tiêu cực, cải cách tư pháp và các lĩnh vực liên quan theo biểu mẫu và kỳ báo cáo (tháng, quý, 6 tháng, 9 tháng, năm).
- Ban Nội chính tiếp nhận, duyệt hoặc trả lại, tổng hợp số liệu toàn tỉnh theo khối và theo đơn vị, so sánh kỳ trước và cùng kỳ, lũy kế nhiều kỳ, xuất Excel.
- Theo dõi tiến độ nộp báo cáo và xem nhật ký hệ thống.

**Phạm vi và giới hạn**

- Hệ thống chỉ xử lý **số liệu thống kê không thuộc danh mục bí mật nhà nước**.
- Triển khai trên mạng nội bộ hoặc mạng truyền số liệu chuyên dùng, đặt sau reverse proxy HTTPS.
- Giao diện và thông báo lỗi bằng tiếng Việt.
- Danh mục đơn vị, lĩnh vực, chỉ tiêu, biểu mẫu là dữ liệu do quản trị viên quản lý. Dữ liệu trong `mocks/` chỉ là dữ liệu mẫu để chạy thử.

## Tài liệu

- [docs/HUONG_DAN_SU_DUNG.md](docs/HUONG_DAN_SU_DUNG.md): hướng dẫn cho cán bộ đơn vị, chuyên viên, lãnh đạo Ban và quản trị hệ thống.
- [docs/TRIEN_KHAI.md](docs/TRIEN_KHAI.md): triển khai bằng Docker Compose hoặc không dùng Docker, reverse proxy, sao lưu, vận hành.
- [docs/THU_NGHIEM_CODESPACES.md](docs/THU_NGHIEM_CODESPACES.md): chạy thử bằng Docker trên GitHub Codespaces, viết cho người không chuyên.
- [ARCHITECTURE.md](ARCHITECTURE.md): kiến trúc, mô hình dữ liệu, hợp đồng API, đặc tả bảo mật.
- [AUDIT.md](AUDIT.md): kết quả kiểm toán bảo mật và chất lượng.
- [mocks/README.md](mocks/README.md): mô tả dữ liệu mẫu.

## Tính năng chính theo vai trò

| Vai trò | Quyền chính |
|---|---|
| Quản trị hệ thống (`ADMIN`) | Quản lý tài khoản, loại đơn vị, đơn vị, danh mục, kỳ báo cáo; xem nhật ký hệ thống; duyệt, tổng hợp và xuất Excel. |
| Chuyên viên tổng hợp (`BNC_OFFICER`) | Quản lý lĩnh vực, chỉ tiêu, biểu mẫu, kỳ báo cáo; duyệt hoặc trả lại báo cáo; tổng hợp và xuất Excel. |
| Lãnh đạo Ban (`BNC_VIEWER`) | Chỉ xem báo cáo, tiến độ, tổng hợp và xuất Excel. |
| Cán bộ đơn vị (`UNIT_USER`) | Nhập, lưu nháp, gửi và rút lại báo cáo **của đơn vị mình**. |

Hệ thống kiểm tra quyền trên máy chủ. Mỗi tài khoản đơn vị chỉ thấy dữ liệu của đơn vị mình; báo cáo ngoài phạm vi trả về "không tìm thấy".

## Công nghệ

| Lớp | Công nghệ |
|---|---|
| Máy chủ | Node.js 22, TypeScript, Express 5, zod, helmet, pino |
| Cơ sở dữ liệu | PostgreSQL 16, Prisma 7 (driver `@prisma/adapter-pg`) |
| Giao diện | React 19, Vite, React Router, TanStack Query, Tailwind CSS 4, Recharts |
| Mật khẩu | argon2id (`@node-rs/argon2`) |
| Xuất Excel | `write-excel-file` |
| Kiểm thử | Vitest, Supertest |
| Đóng gói | Dockerfile nhiều tầng, Docker Compose |

## Cấu trúc thư mục

```
ARCHITECTURE.md, AUDIT.md, README.md   tài liệu
docs/                                  hướng dẫn sử dụng, triển khai
mocks/                                 dữ liệu mẫu (JSON)
prisma/                                schema, migration, seed.ts
prisma.config.ts                       cấu hình Prisma (datasource, lệnh seed)
src/
  api/                                 máy chủ Express: app.ts, server.ts, routes, middleware
  auth/                                mật khẩu, phiên, CSRF, khóa tài khoản
  core/                                quy tắc nghiệp vụ thuần: quyền, kỳ, trạng thái báo cáo, kiểm tra số liệu
  services/                            nghiệp vụ: kỳ, báo cáo, tổng hợp, xuất Excel, nhật ký
  controllers/, models/                tầng điều khiển, schema zod, truy cập CSDL, đọc biến môi trường
app/                                   giao diện (Vite root): trang, lib, public
Dockerfile, docker-compose.yml         đóng gói
.env.example                           mẫu biến môi trường
```

## Chạy cục bộ để phát triển

### Yêu cầu

- Node.js 22 trở lên (`engines` trong `package.json`).
- PostgreSQL 16.

### Các bước

1. **Tạo CSDL.** Tạo người dùng và cơ sở dữ liệu khớp với `DATABASE_URL` và `TEST_DATABASE_URL` (ví dụ `bnc` và `bnc_test`). Ví dụ với `psql`:

   ```sql
   CREATE USER bnc WITH PASSWORD 'mat-khau-cuc-bo';
   CREATE DATABASE bnc OWNER bnc;
   CREATE DATABASE bnc_test OWNER bnc;
   ```

2. **Tạo tệp cấu hình.** Sao chép `.env.example` thành `.env` rồi điền giá trị. Với chạy cục bộ trên `http://localhost:5173`, đặt:

   ```dotenv
   NODE_ENV=development
   APP_ORIGIN=http://localhost:5173
   COOKIE_SECURE=false
   TRUST_PROXY=0
   DATABASE_URL=postgresql://bnc:mat-khau-cuc-bo@localhost:5432/bnc
   ```

   Mật khẩu có ký tự đặc biệt như `#` phải đặt trong nháy đơn, ví dụ `SEED_ADMIN_PASSWORD='mat-khau-co-dau-#'` (chỉ là ví dụ về cú pháp, hãy đặt mật khẩu thật của riêng bạn).

3. **Cài phụ thuộc:** `npm ci`

4. **Áp dụng migration:** `npm run db:migrate`

5. **Nạp dữ liệu ban đầu:** `npm run db:seed`
   - `SEED_ADMIN_USERNAME` và `SEED_ADMIN_PASSWORD` là **bắt buộc** khi chưa có tài khoản quản trị nào. Mật khẩu phải đạt chính sách: tối thiểu 12 ký tự, có chữ hoa, chữ thường, chữ số và ký tự đặc biệt, không chứa tên đăng nhập.
   - `SEED_DEMO_DATA=true` nạp danh mục từ `mocks/`, kỳ báo cáo và số liệu mẫu, tài khoản mẫu. Khi bật, `SEED_DEMO_PASSWORD` là **bắt buộc** và phải đạt cùng chính sách.
   - Khi `NODE_ENV=production`, seed **từ chối** `SEED_DEMO_DATA=true` trừ khi đặt thêm `SEED_DEMO_ALLOW_PRODUCTION=true`. Chỉ đặt cờ này cho bản trình diễn; không bao giờ dùng trên hệ thống thật.
   - Lệnh seed có thể chạy lại. Tài khoản quản trị chỉ được tạo khi chưa có ADMIN nào.

6. **Chạy môi trường phát triển:** `npm run dev`
   - Giao diện: http://localhost:5173
   - API: http://localhost:3000 (giao diện gọi `/api` qua proxy của Vite)

7. **Chạy bản build:**

   ```bash
   npm run build
   npm start
   ```

   `npm start` phục vụ cả API và giao diện đã build tại http://localhost:3000. Lệnh này đọc `dist/client` từ thư mục hiện tại, nên phải chạy từ thư mục gốc dự án.

## Chạy thử bằng Docker

Để chạy thử toàn bộ hệ thống bằng Docker, không cần cài Node.js hay PostgreSQL:

- **GitHub Codespaces** (miễn phí trong hạn mức): xem [docs/THU_NGHIEM_CODESPACES.md](docs/THU_NGHIEM_CODESPACES.md).
- **Máy Linux có Docker và Docker Compose**: chạy `bash scripts/thu-nghiem-docker.sh` từ thư mục gốc dự án. Script tạo `.env` với mật khẩu ngẫu nhiên, dựng image, nạp dữ liệu mẫu và in địa chỉ truy cập. Script không ghi đè `.env` đã có. Chỉ dùng cho bản thử, không dùng cho hệ thống thật.

## Bảng lệnh (`package.json`)

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy đồng thời API (`dev:api`, `tsx watch`, cổng 3000) và giao diện (`dev:web`, Vite, cổng 5173). |
| `npm run dev:api` | Chỉ chạy API. |
| `npm run dev:web` | Chỉ chạy giao diện Vite. |
| `npm run build` | `prisma generate`, rồi `build:client` (ra `dist/client`), rồi `build:server` (ra `dist/server/index.js`). |
| `npm run build:client` | Build giao diện bằng Vite. |
| `npm run build:server` | Bundle máy chủ bằng esbuild. |
| `npm start` | Chạy `node dist/server/index.js`. |
| `npm run typecheck` | Kiểm tra kiểu TypeScript (`tsc --noEmit`). |
| `npm test` | Chạy bộ kiểm thử bằng Vitest (`tests/vitest.config.ts`). Xem mục Kiểm thử. |
| `npm run db:generate` | Sinh Prisma client vào `prisma/generated`. |
| `npm run db:migrate` | Áp dụng migration (`prisma migrate deploy`). Dùng cho môi trường thật. |
| `npm run db:migrate:dev` | Tạo và áp dụng migration mới khi phát triển (`prisma migrate dev`). |
| `npm run db:seed` | Nạp dữ liệu ban đầu (`prisma db seed`, chạy `prisma/seed.ts`). |
| `npm run db:reset` | **Xóa toàn bộ dữ liệu**, tạo lại CSDL, rồi chạy lại migration và seed (`prisma migrate reset`). |

## Biến môi trường

Máy chủ đọc và kiểm tra các biến bằng zod tại `src/models/env.ts`. Nếu giá trị sai, máy chủ dừng khi khởi động và báo lỗi cụ thể.

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `development` | `development`, `test` hoặc `production`. `production` bật header HSTS và mặc định bật cookie Secure. |
| `PORT` | `3000` | Cổng của API (1–65535). |
| `DATABASE_URL` | (bắt buộc) | Chuỗi kết nối PostgreSQL. Khi `NODE_ENV=production`, ứng dụng từ chối khởi động nếu chuỗi còn chứa giá trị giữ chỗ `DOI_MAT_KHAU`. |
| `TEST_DATABASE_URL` | (trống) | CSDL riêng cho `npm test`. |
| `APP_ORIGIN` | `http://localhost:5173` | Origin hợp lệ của trang web, dùng để kiểm tra header `Origin` và CSRF. Mỗi origin là `http://` hoặc `https://`, tên máy, cổng tùy chọn; không có đường dẫn và không có `/` cuối. Có thể là danh sách cách nhau bằng dấu phẩy. Triển khai thật dùng đúng một origin; danh sách nhiều origin chỉ dành cho bản thử Codespaces. |
| `TRUST_PROXY` | `0` | Số lớp reverse proxy tin cậy, dùng để lấy IP thật của client (0–10). Mã nguồn mặc định `0` cho chạy trực tiếp; `docker-compose.yml` và `.env.example` đặt `1` vì bản triển khai chuẩn đứng sau đúng một reverse proxy HTTPS. |
| `COOKIE_SECURE` | `true` nếu `NODE_ENV=production`, ngược lại `false` | Cookie phiên có cờ Secure. |
| `SESSION_IDLE_MINUTES` | `30` | Phiên hết hạn sau bấy nhiêu phút không hoạt động (1–1440). |
| `SESSION_ABSOLUTE_HOURS` | `8` | Phiên hết hạn tuyệt đối sau bấy nhiêu giờ (1–168). |
| `LOGIN_MAX_FAILURES` | `5` | Số lần đăng nhập sai liên tiếp trước khi khóa tài khoản (1–100). Mỗi chu kỳ chỉ xét tối đa số lần này, kể cả khi các lần thử đến đồng thời. |
| `LOGIN_LOCK_MINUTES` | `15` | Thời gian khóa tài khoản (1–1440 phút). |
| `LOG_LEVEL` | `info` | `fatal`, `error`, `warn`, `info`, `debug`, `trace` hoặc `silent`. |
| `SEED_ADMIN_USERNAME` | (trống) | Tên đăng nhập của quản trị viên đầu tiên khi seed. |
| `SEED_ADMIN_PASSWORD` | (trống) | Mật khẩu của quản trị viên đầu tiên. Không ghi vào tài liệu hay mã nguồn. |
| `SEED_DEMO_DATA` | `false` | `true` hoặc `false`. Có nạp dữ liệu mẫu hay không. |
| `SEED_DEMO_PASSWORD` | (trống) | Mật khẩu dùng chung cho tài khoản mẫu, bắt buộc khi `SEED_DEMO_DATA=true`. |
| `SEED_DEMO_ALLOW_PRODUCTION` | `false` | Cờ bắt buộc để nạp dữ liệu mẫu khi `NODE_ENV=production`. Chỉ dành cho bản trình diễn. Không đặt `true` trên hệ thống thật. |

Biến dành riêng cho Docker Compose (`POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `APP_BIND_ADDRESS`, `APP_PORT`) được mô tả trong `.env.example` và [docs/TRIEN_KHAI.md](docs/TRIEN_KHAI.md). Khi đổi `APP_BIND_ADDRESS` khỏi `127.0.0.1` để reverse proxy ở máy khác kết nối, phải chặn cổng ứng dụng bằng quy tắc `DOCKER-USER` (xem `docs/TRIEN_KHAI.md`, mục 2.6). Quy tắc này không tự lưu qua khởi động lại; cần kiểm tra lại sau mỗi lần khởi động.

## Tài khoản

- **Quản trị viên đầu tiên.** Tên đăng nhập và mật khẩu lấy từ `SEED_ADMIN_USERNAME` và `SEED_ADMIN_PASSWORD`. Tài khoản này **bắt buộc đổi mật khẩu** ở lần đăng nhập đầu tiên.
- **Tài khoản mẫu** (chỉ khi `SEED_DEMO_DATA=true`):
  - `chuyenvien`: chuyên viên tổng hợp.
  - `lanhdao`: lãnh đạo Ban.
  - Mỗi đơn vị trong `mocks/units.json` có một tài khoản cán bộ đơn vị. Tên đăng nhập là mã đơn vị viết thường, ví dụ `cong_an_tinh`.
  - Các tài khoản mẫu dùng chung mật khẩu `SEED_DEMO_PASSWORD` và **không bắt buộc đổi mật khẩu**. Chỉ dùng để chạy thử. Không được dùng ở môi trường thật.

Chính sách mật khẩu: tối thiểu 12 ký tự, tối đa 128 ký tự; có chữ hoa, chữ thường, chữ số và ký tự đặc biệt; không chứa tên đăng nhập; không trùng mật khẩu cũ khi đổi.

## Kiểm thử

- Lệnh: `npm test` (cấu hình tại `tests/vitest.config.ts`).
- Bộ kiểm thử dùng Vitest và Supertest, chạy **tuần tự** trên CSDL `TEST_DATABASE_URL`. Tên CSDL phải kết thúc bằng `_test`; nếu không, bộ test từ chối chạy để không đụng CSDL thật.
- Trước khi chạy, bộ test tự áp dụng migration (`prisma migrate deploy`) lên CSDL kiểm thử. Không dùng `migrate reset`. Dữ liệu được làm sạch bằng TRUNCATE trong từng file test.
- Kết quả kiểm thử và trạng thái kiểm toán hiện hành xem trong [AUDIT.md](AUDIT.md). Chỉ coi hệ thống đã được kiểm toán khi AUDIT.md ghi `PASSED`.
- Kiểm tra kiểu: `npm run typecheck`.

## Lưu ý quan trọng

- **`npm run db:reset` xóa toàn bộ dữ liệu** của CSDL đang trỏ tới và tạo lại từ đầu. Chỉ dùng cho môi trường phát triển. Không chạy trên môi trường có dữ liệu thật. Lệnh này cũng chạy lại seed, nên cần cấu hình `SEED_*` đầy đủ. Khi công cụ AI thực hiện lệnh này, cần có xác nhận rõ ràng của người dùng.
- Khi triển khai bằng Docker, đặt `POSTGRES_PASSWORD` thật trước lần `docker compose up` đầu tiên. Nếu ứng dụng không khởi động, xem [docs/TRIEN_KHAI.md](docs/TRIEN_KHAI.md), mục 5.1.
- Không commit tệp `.env` và không ghi mật khẩu thật vào mã nguồn, tài liệu hay biến `.env.example`.
- Dữ liệu trong `mocks/` là dữ liệu mẫu. Danh sách đơn vị, lĩnh vực, chỉ tiêu, biểu mẫu cần Ban Nội chính rà soát trước khi dùng chính thức.

## Hạn chế đã biết và lộ trình

**Hạn chế đã biết (chấp nhận trong phiên bản này):**

- **Khóa tài khoản có thể bị lợi dụng.** Người biết tên đăng nhập có thể cố ý nhập sai để khóa tạm tài khoản của người khác trong `LOGIN_LOCK_MINUTES` phút (mặc định 15). Đây là đánh đổi của yêu cầu chống dò mật khẩu. Giới hạn tần suất theo IP chỉ giảm nhẹ điều này.
- **Đăng nhập đúng đồng thời có thể bị từ chối tạm thời.** Khi rất nhiều lần đăng nhập đúng của cùng một tài khoản tới cùng lúc (nhiều hơn `LOGIN_MAX_FAILURES`), hoặc hai lần đúng cùng lúc khi tài khoản vừa nhập sai gần chạm ngưỡng, các lần dư có thể bị từ chối với thông báo sai tên đăng nhập hoặc mật khẩu. Tài khoản **không** bị khóa; đăng nhập lại ngay là được. Nhật ký ghi các lần này với lý do `LOCKED`.
- **Nhật ký đăng nhập thất bại có thể lưu chuỗi gõ nhầm.** Nếu ai đó gõ mật khẩu vào ô tên đăng nhập và chuỗi đó có dạng tên đăng nhập, chuỗi này có thể được lưu trong nhật ký; chỉ quản trị viên xem được. Người dùng không nên gõ mật khẩu vào ô tên đăng nhập, và nếu lỡ gõ nhầm thì nên đổi mật khẩu.
- **Mật khẩu tạm chưa có thời hạn.** Mật khẩu tạm do quản trị viên cấp không tự hết hạn. Quản trị viên nên giao trực tiếp cho người dùng và yêu cầu đổi ngay lần đăng nhập đầu.
- **Bộ đếm tần suất lưu trong bộ nhớ tiến trình.** Bộ đếm mất khi khởi động lại và không dùng chung giữa nhiều bản. Vì vậy chỉ chạy **một bản** máy chủ ứng dụng (đúng với cấu hình Compose hiện tại).
- **Khối `overrides` trong `package.json`** (`effect`, `minimatch`) là biện pháp tạm để `npm audit` sạch. Mỗi lần nâng phiên bản phụ thuộc, chạy lại `npm audit` và gỡ hai ghi đè này khi thư viện gốc đã phát hành bản vá.
- **Cookie phiên chưa dùng tiền tố `__Host-`.** Đây là tùy chọn tăng cường, để vào lộ trình.

**Lộ trình (chưa có trong phiên bản này):**

- Xác thực hai lớp (TOTP).
- Đính kèm tệp.
- Ký số.
- Thông báo qua email.
- Quy trình duyệt hai cấp trong nội bộ đơn vị.
- Thời hạn cho mật khẩu tạm.
- Tùy chọn cấu hình địa chỉ lắng nghe của ứng dụng (hiện tại khi không dùng Docker, ứng dụng nghe trên mọi giao diện mạng; cần tường lửa chặn cổng, xem docs/TRIEN_KHAI.md mục 3.5.1).
- Tiền tố `__Host-` cho cookie phiên.
