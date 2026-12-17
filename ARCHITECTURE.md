# KIẾN TRÚC TỔNG THỂ — HỆ THỐNG BÁO CÁO & TỔNG HỢP SỐ LIỆU NỘI CHÍNH

**Đơn vị sử dụng:** Ban Nội chính Tỉnh ủy Thanh Hóa
**Tài liệu này là nguồn sự thật duy nhất** cho mọi sub-agent. Chỉ Leader được sửa. Nếu thấy mâu thuẫn hoặc thiếu sót, sub-agent **báo lại Leader**, không tự ý đổi thiết kế.

---

## 1. Mục tiêu & phạm vi

Trang web nội bộ để:

1. **Đăng nhập & phân quyền**: Ban Nội chính cấp tài khoản cho các đơn vị; mỗi tài khoản đơn vị chỉ thao tác trên dữ liệu của đơn vị mình.
2. **Đơn vị báo cáo số liệu** lĩnh vực nội chính theo biểu mẫu và kỳ báo cáo (tháng, quý, 6 tháng, 9 tháng, năm) do Ban Nội chính ban hành.
3. **Ban Nội chính tiếp nhận – duyệt/trả lại – tổng hợp** số liệu toàn tỉnh, theo khối đơn vị, theo đơn vị; so sánh kỳ trước/cùng kỳ; lũy kế nhiều kỳ; xuất Excel.
4. **Theo dõi tiến độ** nộp báo cáo (chưa nhập, đang nhập, đã gửi, trả lại, đã duyệt, nộp muộn) và **nhật ký hệ thống**.

### Giả định & giới hạn (quan trọng)
- Hệ thống chỉ xử lý **số liệu thống kê không thuộc danh mục bí mật nhà nước**. Triển khai trên mạng nội bộ / mạng truyền số liệu chuyên dùng, sau reverse proxy HTTPS.
- Toàn bộ giao diện và thông báo lỗi bằng **tiếng Việt**.
- Danh mục đơn vị, lĩnh vực, chỉ tiêu, biểu mẫu là **dữ liệu động** do quản trị viên quản lý; dữ liệu trong `/mocks` chỉ là dữ liệu mẫu ban đầu.
- Ngoài phạm vi đợt này (lộ trình sau): xác thực 2 lớp (TOTP), đính kèm tệp, ký số, thông báo email, quy trình duyệt 2 cấp trong nội bộ đơn vị.

---

## 2. Công nghệ

| Lớp | Lựa chọn | Ghi chú |
|---|---|---|
| Runtime | Node.js 22 LTS, TypeScript 5.9 (strict), ESM (`"type": "module"`) | Một package duy nhất, một tiến trình |
| API | Express 5, zod 4, helmet, express-rate-limit, cookie-parser, pino + pino-http | REST JSON dưới tiền tố `/api` |
| CSDL | PostgreSQL 16, **Prisma 7.10.x** + `@prisma/adapter-pg` + `pg` | Generator `prisma-client`, output `prisma/generated` |
| Mật khẩu | `@node-rs/argon2` (argon2id) | |
| Xuất Excel | `write-excel-file` | **Không dùng** `exceljs`/`xlsx` (có lỗ hổng đã biết) |
| Giao diện | React 19, Vite, React Router (data router), TanStack Query 5, react-hook-form + `@hookform/resolvers` + zod, Tailwind CSS 4 (`@tailwindcss/vite`), lucide-react, Recharts | SPA, Vite root = `/app` |
| Font | `@fontsource-variable/inter` (tự host, có subset tiếng Việt) | **Cấm CDN ngoài** (mạng nội bộ + CSP) |
| Kiểm thử | Vitest + Supertest, cấu hình tại `/tests/vitest.config.ts` | Chạy trên CSDL Postgres kiểm thử riêng |
| Đóng gói | Dockerfile nhiều tầng + docker-compose (app, db, migrate) | |

Cấu hình Prisma 7 đã được Leader kiểm chứng chạy được trong môi trường này:

```ts
// prisma.config.ts (gốc dự án)
import 'dotenv/config';
import { defineConfig } from 'prisma/config';
export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  datasource: { url: process.env.DATABASE_URL! },
});
```
```prisma
generator client {
  provider = "prisma-client"
  output   = "./generated"
}
datasource db {
  provider = "postgresql"
}
```
```ts
// src/models/db.ts
import { PrismaClient } from '../../prisma/generated/client';
import { PrismaPg } from '@prisma/adapter-pg';
export const prisma = new PrismaClient({ adapter: new PrismaPg({ connectionString: env.DATABASE_URL }) });
```

---

## 3. Cấu trúc thư mục & quyền sở hữu

```
/
├── ARCHITECTURE.md              Leader
├── AUDIT.md                     security-qa
├── README.md, docs/*.md         ops-docs
├── .env.example, Dockerfile, docker-compose.yml, .dockerignore     ops-docs
├── mocks/                       ops-docs   — dữ liệu mẫu JSON (mục 10)
├── package.json, package-lock.json, tsconfig.json, prisma.config.ts, .gitignore   backend (khung gốc)
├── prisma/                      backend
│   ├── schema.prisma
│   ├── migrations/
│   ├── seed.ts
│   └── generated/               (sinh tự động, không commit)
├── app/                         frontend   — Vite root
│   ├── index.html
│   ├── vite.config.ts
│   ├── main.tsx, App.tsx, router.tsx
│   ├── lib/                     api-client, api-types, query-client, auth-context, format
│   └── public/
├── src/
│   ├── core/                    core-lead  — logic miền THUẦN (không import node:*, không DB)
│   ├── auth/                    core-lead  — mật khẩu, phiên, CSRF, khóa tài khoản, middleware
│   ├── services/                core-lead  — quy trình báo cáo, kỳ báo cáo, tổng hợp, xuất Excel, nhật ký
│   ├── models/                  backend    — db.ts, env.ts, zod schemas, repositories CRUD
│   ├── controllers/             backend
│   ├── api/                     backend    — app.ts, server.ts, routes/, middleware/
│   ├── styles/                  ui-layout
│   ├── components/ui/           ui-layout  — component trình bày thuần
│   ├── components/<khác>/       frontend   — component có logic
│   ├── pages/                   frontend
│   └── hooks/                   frontend
└── tests/                       security-qa — vitest.config.ts, setup, unit/, integration/, security/
```

### Quy tắc chung cho mọi sub-agent
1. **Chỉ ghi trong phạm vi của mình** theo bảng trên. Các file gốc (`package.json`, `tsconfig.json`, `prisma.config.ts`, `.gitignore`) do Leader ủy quyền riêng cho `backend` vì không thuộc thư mục nào.
2. **Không ai ngoài `backend` sửa `package.json`** hay chạy `npm install <gói>`. Thiếu thư viện → báo Leader.
3. **Không chạy `git commit` / `git push`** — Leader quản lý git.
4. Không ghi bí mật (mật khẩu, khóa) vào mã nguồn; chỉ đọc qua biến môi trường.
5. Alias import: `@/*` → `src/*`, `@app/*` → `app/*`. Mã server **không** import từ `app/`, `src/components`, `src/pages`, `src/hooks`, `src/styles`. Mã client **không** import từ `src/auth`, `src/services`, `src/models`, `src/controllers`, `src/api`, `prisma/`.
6. `tsconfig.json` bật `strict`, `isolatedModules`, `verbatimModuleSyntax` → dùng `import type` cho kiểu.
7. Trước khi báo xong: chạy `npm run typecheck` và sửa hết lỗi **trong phạm vi của mình**; lỗi ở phạm vi người khác thì liệt kê trong báo cáo trả về.

### Scripts chuẩn (`package.json`)
| Script | Việc |
|---|---|
| `dev` | chạy đồng thời API (`tsx watch src/api/server.ts`, cổng 3000) và Vite (cổng 5173, proxy `/api` → 3000) |
| `build` | `prisma generate` → `vite build --config app/vite.config.ts` (ra `dist/client`) → bundle server bằng esbuild (ra `dist/server/index.js`, `--packages=external`) |
| `start` | `node dist/server/index.js` (phục vụ cả `/api` và SPA tĩnh từ `dist/client`) |
| `typecheck` | `tsc --noEmit` |
| `test` | `vitest run --config tests/vitest.config.ts` |
| `db:generate`, `db:migrate` (deploy), `db:migrate:dev`, `db:seed`, `db:reset` | Prisma |

### Biến môi trường (đọc & kiểm tra bằng zod tại `src/models/env.ts`)
| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `development` | `production` bật cookie Secure, HSTS |
| `PORT` | `3000` | |
| `DATABASE_URL` | — (bắt buộc) | Postgres |
| `TEST_DATABASE_URL` | — | chỉ dùng cho `npm test` |
| `APP_ORIGIN` | `http://localhost:5173` | origin hợp lệ để kiểm tra `Origin` |
| `TRUST_PROXY` | `0` | số lớp proxy tin cậy (lấy IP thật). Mặc định của mã nguồn là `0` (chạy trực tiếp khi phát triển); bản triển khai sau reverse proxy HTTPS (Compose, `.env.example`) đặt `1` — xem mục 13.19 |
| `COOKIE_SECURE` | `true` nếu production | |
| `SESSION_IDLE_MINUTES` | `30` | hết hạn do không hoạt động |
| `SESSION_ABSOLUTE_HOURS` | `8` | hết hạn tuyệt đối |
| `LOGIN_MAX_FAILURES` | `5` | |
| `LOGIN_LOCK_MINUTES` | `15` | |
| `LOG_LEVEL` | `info` | |
| `SEED_ADMIN_USERNAME`, `SEED_ADMIN_PASSWORD` | — | tài khoản quản trị đầu tiên (seed) |
| `SEED_DEMO_DATA`, `SEED_DEMO_PASSWORD` | `false`, — | nạp dữ liệu mẫu + tài khoản mẫu |
| `SEED_DEMO_ALLOW_PRODUCTION` | `false` | chỉ đọc bởi `prisma/seed.ts`: bắt buộc `true` thì mới nạp dữ liệu mẫu khi `NODE_ENV=production` (mục 13.18) |

Môi trường phát triển cục bộ (đã có sẵn Postgres 16; nếu chưa chạy: `pg_ctlcluster 16 main start`):
CSDL phát triển `bnc_dev` và CSDL kiểm thử `bnc_test` (role `bnc`). Chuỗi kết nối thật nằm trong file `.env` cục bộ (không commit) dưới biến `DATABASE_URL` và `TEST_DATABASE_URL`; mẫu: `postgresql://bnc:<mật khẩu>@localhost:5432/bnc_dev`.

---

## 4. Vai trò & quyền

| Vai trò | Mô tả | Gắn đơn vị |
|---|---|---|
| `ADMIN` | Quản trị hệ thống (Ban Nội chính) — toàn quyền | Không |
| `BNC_OFFICER` | Chuyên viên tổng hợp — quản lý danh mục, biểu mẫu, kỳ báo cáo; duyệt/trả lại; tổng hợp, xuất | Không |
| `BNC_VIEWER` | Lãnh đạo Ban — chỉ xem báo cáo, tiến độ, tổng hợp, xuất | Không |
| `UNIT_USER` | Cán bộ đơn vị — nhập, lưu nháp, gửi, rút báo cáo **của đơn vị mình** | **Bắt buộc** |

Ma trận quyền (đặt tại `src/core/permissions.ts`; API trả `user.permissions` để client hiển thị menu/nút):

| Mã quyền | ADMIN | BNC_OFFICER | BNC_VIEWER | UNIT_USER |
|---|:-:|:-:|:-:|:-:|
| `user.manage` | ✔ | | | |
| `unit.manage` | ✔ | | | |
| `unit.read` | ✔ | ✔ | ✔ | |
| `catalog.manage` (lĩnh vực, chỉ tiêu, biểu mẫu) | ✔ | ✔ | | |
| `catalog.read` | ✔ | ✔ | ✔ | |
| `period.manage` | ✔ | ✔ | | |
| `period.read` | ✔ | ✔ | ✔ | |
| `report.read.all` | ✔ | ✔ | ✔ | |
| `report.read.own` | | | | ✔ |
| `report.edit.own` | | | | ✔ |
| `report.review` | ✔ | ✔ | | |
| `aggregation.read` | ✔ | ✔ | ✔ | |
| `aggregation.export` | ✔ | ✔ | ✔ | |
| `audit.read` | ✔ | | | |

**Phân quyền mức đối tượng (chống IDOR):** với `UNIT_USER`, mọi truy cập báo cáo phải kiểm tra `report.unitId === user.unitId`; đối tượng ngoài phạm vi trả **404** (không lộ sự tồn tại). Kiểm tra đặt trong tầng service, không tin tham số từ client.

---

## 5. Mô hình dữ liệu (Prisma / PostgreSQL)

Khóa chính `String @id @default(cuid())`. Mọi bảng chính có `createdAt`, `updatedAt`. Không xóa cứng dữ liệu nghiệp vụ — dùng `isActive`.

```prisma
enum Role              { ADMIN BNC_OFFICER BNC_VIEWER UNIT_USER }
enum PeriodType        { MONTH QUARTER HALF_YEAR NINE_MONTHS YEAR }
enum PeriodStatus      { DRAFT OPEN CLOSED }
enum ReportStatus      { DRAFT SUBMITTED RETURNED APPROVED }
enum ValueType         { INTEGER DECIMAL }
enum AggregationMethod { SUM AVERAGE NONE }
enum ChildRule         { NONE EACH_LE_PARENT SUM_LE_PARENT SUM_EQ_PARENT }
enum ReportAction      { SUBMIT WITHDRAW RETURN APPROVE }

model UnitType {              // Loại / khối đơn vị
  id        String  @id @default(cuid())
  code      String  @unique @db.VarChar(32)
  name      String  @db.VarChar(200)
  sortOrder Int     @default(0)
  isActive  Boolean @default(true)
  // createdAt, updatedAt; units Unit[]; templates TemplateUnitType[]
}

model Unit {                  // Đơn vị báo cáo
  id         String  @id @default(cuid())
  code       String  @unique @db.VarChar(32)
  name       String  @db.VarChar(255)
  shortName  String? @db.VarChar(100)
  unitTypeId String                      // → UnitType (Restrict)
  email      String? @db.VarChar(255)
  phone      String? @db.VarChar(30)
  address    String? @db.VarChar(255)
  sortOrder  Int     @default(0)
  isActive   Boolean @default(true)
  // @@index([unitTypeId])
}

model User {
  id                 String    @id @default(cuid())
  username           String    @unique @db.VarChar(50)   // luôn lưu chữ thường
  passwordHash       String
  fullName           String    @db.VarChar(150)
  email              String?   @db.VarChar(255)
  phone              String?   @db.VarChar(30)
  position           String?   @db.VarChar(150)
  role               Role
  unitId             String?                              // → Unit (Restrict)
  isActive           Boolean   @default(true)
  mustChangePassword Boolean   @default(true)
  failedLoginCount   Int       @default(0)
  lockedUntil        DateTime?
  lastLoginAt        DateTime?
  passwordChangedAt  DateTime?
  // @@index([unitId]) @@index([role])
}

model Session {
  id         String    @id @default(cuid())
  tokenHash  String    @unique @db.Char(64)   // SHA-256 hex của token; KHÔNG lưu token gốc
  csrfToken  String    @db.VarChar(64)
  userId     String                            // → User (Cascade)
  ip         String?   @db.VarChar(64)
  userAgent  String?   @db.VarChar(400)
  createdAt  DateTime  @default(now())
  lastSeenAt DateTime  @default(now())
  expiresAt  DateTime                          // hạn tuyệt đối
  revokedAt  DateTime?
  // @@index([userId]) @@index([expiresAt])
}

model Field {                 // Lĩnh vực nội chính
  id String @id @default(cuid())
  code String @unique @db.VarChar(32)
  name String @db.VarChar(255)
  sortOrder Int @default(0)
  isActive Boolean @default(true)
}

model Indicator {             // Chỉ tiêu
  id          String  @id @default(cuid())
  code        String  @unique @db.VarChar(32)
  name        String  @db.VarChar(500)
  fieldId     String                             // → Field (Restrict)
  parentId    String?                            // → Indicator (tự tham chiếu, "trong đó"; Restrict)
  unitLabel   String  @db.VarChar(50)            // đơn vị tính: vụ, người, đơn, triệu đồng…
  valueType   ValueType         @default(INTEGER)
  aggregation AggregationMethod @default(SUM)
  childRule   ChildRule         @default(NONE)   // quy tắc ràng buộc các chỉ tiêu con của chỉ tiêu này
  cumulative  Boolean           @default(true)   // true = số phát sinh trong kỳ (cộng dồn qua các kỳ được);
                                                 // false = số tồn/thời điểm (vd "đang theo dõi") — KHÔNG cộng dồn qua các kỳ
  description String? @db.VarChar(1000)
  sortOrder   Int     @default(0)
  isActive    Boolean @default(true)
  // @@index([fieldId]) @@index([parentId])
}

model ReportTemplate {        // Biểu mẫu
  id String @id @default(cuid())
  code String @unique @db.VarChar(32)
  name String @db.VarChar(255)
  description String? @db.VarChar(1000)
  periodType PeriodType
  isActive Boolean @default(true)
}
model TemplateIndicator { templateId String; indicatorId String; sortOrder Int @default(0); isRequired Boolean @default(true); @@id([templateId, indicatorId]) }
model TemplateUnitType  { templateId String; unitTypeId String; @@id([templateId, unitTypeId]) }   // giao biểu mẫu cho cả khối
model TemplateUnit      { templateId String; unitId String;     @@id([templateId, unitId]) }       // giao riêng cho đơn vị

model ReportPeriod {          // Kỳ (đợt) báo cáo
  id          String  @id @default(cuid())
  templateId  String
  year        Int
  index       Int                               // MONTH 1..12, QUARTER 1..4, HALF_YEAR 1..2, NINE_MONTHS 1, YEAR 1
  name        String  @db.VarChar(100)          // vd "Tháng 11/2026", "Quý IV/2026"
  dataFrom    DateTime? @db.Date                // kỳ lấy số liệu (tùy chọn)
  dataTo      DateTime? @db.Date
  dueAt       DateTime                          // hạn nộp
  status      PeriodStatus @default(DRAFT)
  openedAt    DateTime?
  closedAt    DateTime?
  createdById String
  // @@unique([templateId, year, index]) @@index([status])
}
model PeriodIndicator {       // ẢNH CHỤP danh sách chỉ tiêu tại thời điểm mở kỳ
  periodId String; indicatorId String; sortOrder Int; isRequired Boolean
  // @@id([periodId, indicatorId])
}

model Report {                // Báo cáo của 1 đơn vị trong 1 kỳ
  id             String  @id @default(cuid())
  periodId       String
  unitId         String
  status         ReportStatus @default(DRAFT)
  version        Int     @default(1)            // khóa lạc quan
  note           String? @db.VarChar(4000)      // thuyết minh của đơn vị
  reviewNote     String? @db.VarChar(2000)      // ý kiến / lý do trả lại
  isLate         Boolean @default(false)
  firstEditedAt  DateTime?
  lastEditedAt   DateTime?
  lastEditedById String?
  submittedAt    DateTime?
  submittedById  String?
  reviewedAt     DateTime?
  reviewedById   String?
  // @@unique([periodId, unitId]) @@index([unitId]) @@index([status])
}
model ReportValue {
  reportId String; indicatorId String
  value Decimal? @db.Decimal(18, 2)
  note  String?  @db.VarChar(500)
  // @@id([reportId, indicatorId]) @@index([indicatorId])
}
model ReportHistory {         // lịch sử xử lý + ảnh chụp số liệu lúc gửi
  id String @id @default(cuid())
  reportId String
  action ReportAction
  fromStatus ReportStatus
  toStatus ReportStatus
  actorId String
  note String? @db.VarChar(2000)
  snapshot Json?
  createdAt DateTime @default(now())
  // @@index([reportId])
}

model AuditLog {              // Nhật ký hệ thống (chỉ ghi thêm)
  id String @id @default(cuid())
  createdAt DateTime @default(now())
  actorId String?                               // → User (SetNull)
  actorUsername String? @db.VarChar(50)
  action String @db.VarChar(64)
  entityType String? @db.VarChar(40)
  entityId String? @db.VarChar(40)
  detail Json?
  ip String? @db.VarChar(64)
  userAgent String? @db.VarChar(400)
  // @@index([createdAt]) @@index([actorId]) @@index([action])
}
```

**Ràng buộc CHECK bổ sung bằng SQL trong migration** (Prisma không khai báo được):
- `User`: `(role = 'UNIT_USER') = (unitId IS NOT NULL)`.
- `ReportValue`: `value IS NULL OR (value >= 0 AND value <= 999999999999.99)`.
- `ReportPeriod`: `year BETWEEN 2000 AND 2100 AND index >= 1 AND index <= 12`.

**Quy ước số liệu:** giá trị `0 ≤ v ≤ 999 999 999 999,99`; `INTEGER` phải là số nguyên; `DECIMAL` tối đa 2 chữ số thập phân. Tổng được tính chính xác trong PostgreSQL (`numeric`), truyền qua JSON dạng `number`.

---

## 6. Quy tắc nghiệp vụ

### 6.1. Biểu mẫu → đơn vị phải báo cáo
Đơn vị hiệu lực của một biểu mẫu = (đơn vị `isActive` thuộc các `UnitType` được giao) ∪ (đơn vị `isActive` được giao riêng).

### 6.2. Kỳ báo cáo
- Tạo kỳ ở trạng thái `DRAFT` (chưa mở). `name` sinh tự động theo loại kỳ: `Tháng 11/2026`, `Quý IV/2026`, `6 tháng đầu năm 2026` / `6 tháng cuối năm 2026`, `9 tháng năm 2026`, `Năm 2026`.
- **Mở kỳ** (`DRAFT → OPEN`), trong một transaction: chụp `TemplateIndicator` → `PeriodIndicator`; tạo `Report` (`DRAFT`) cho mọi đơn vị hiệu lực. Từ chối nếu biểu mẫu không có chỉ tiêu hoặc không có đơn vị.
- **Đồng bộ đơn vị**: thêm `Report` cho đơn vị mới được giao sau khi mở (không xóa báo cáo đã có).
- **Khóa sổ** (`OPEN → CLOSED`): đơn vị không sửa/gửi/rút được nữa. **Mở lại** (`CLOSED → OPEN`).
- Sửa biểu mẫu sau khi mở kỳ **không** ảnh hưởng các kỳ đã mở (nhờ `PeriodIndicator`).

### 6.3. Máy trạng thái báo cáo

| Hành động | Ai | Từ → Đến | Điều kiện |
|---|---|---|---|
| `SAVE` lưu nháp | `report.edit.own` (đúng đơn vị) | `DRAFT`/`RETURNED` → giữ nguyên | kỳ `OPEN`; `version` khớp |
| `SUBMIT` gửi | `report.edit.own` (đúng đơn vị) | `DRAFT`/`RETURNED` → `SUBMITTED` | kỳ `OPEN`; `version` khớp; số liệu hợp lệ; `isLate = now > dueAt` |
| `WITHDRAW` rút lại | `report.edit.own` (đúng đơn vị) | `SUBMITTED` → `DRAFT` | kỳ `OPEN` |
| `APPROVE` duyệt | `report.review` | `SUBMITTED` → `APPROVED` | kỳ `OPEN` hoặc `CLOSED` |
| `RETURN` trả lại | `report.review` | `SUBMITTED`/`APPROVED` → `RETURNED` | bắt buộc có lý do; kỳ `OPEN` |

- Mọi chuyển trạng thái chạy trong transaction với điều kiện so khớp trạng thái/`version` (compare-and-set) để an toàn khi thao tác đồng thời; sai `version` → `409 VERSION_CONFLICT`; sai trạng thái → `409 INVALID_STATE`.
- Mỗi lần `SAVE` tăng `version`. Mỗi `SUBMIT/WITHDRAW/RETURN/APPROVE` ghi `ReportHistory` (với `SUBMIT` kèm `snapshot` số liệu) và `AuditLog`.
- API trả `allowedActions` do server tính — client chỉ hiển thị nút theo đó.

### 6.4. Kiểm tra hợp lệ số liệu (khi `SUBMIT`; khi `SAVE` chỉ kiểm tra kiểu/khoảng giá trị)
1. Chỉ nhận `indicatorId` thuộc `PeriodIndicator` của kỳ.
2. Chỉ tiêu `isRequired` phải có giá trị (0 là hợp lệ).
3. Đúng kiểu (`INTEGER`/`DECIMAL` 2 số lẻ) và trong khoảng cho phép.
4. `childRule` của chỉ tiêu cha, chỉ xét các con có trong kỳ và khi cha lẫn con đều có giá trị: `EACH_LE_PARENT` (mỗi con ≤ cha), `SUM_LE_PARENT` (tổng con ≤ cha), `SUM_EQ_PARENT` (tổng con = cha). Nếu kỳ **không chứa đủ** mọi chỉ tiêu con đang hoạt động của cha, hoặc có con chưa nhập giá trị, thì `SUM_EQ_PARENT` được nới thành `SUM_LE_PARENT` (tránh báo lỗi sai khi biểu mẫu chỉ lấy một phần chỉ tiêu con).
Lỗi trả `422 REPORT_INVALID` với `details: [{ indicatorId, code, message }]`.

### 6.5. Tổng hợp
- Tham số `include`: `APPROVED` (mặc định) hoặc `SUBMITTED_AND_APPROVED`.
- `groupBy`: `NONE` | `UNIT_TYPE` | `UNIT`.
- Theo phương thức chỉ tiêu: `SUM` → cộng; `AVERAGE` → trung bình các báo cáo có giá trị; `NONE` → không tính tổng (`total = null`, vẫn có số theo đơn vị khi `groupBy = UNIT`).
- **Theo kỳ**: kèm `previous` (kỳ liền trước cùng biểu mẫu; tháng 1 → tháng 12 năm trước, tương tự quý/6 tháng; 9 tháng và năm → năm trước) và `samePeriodLastYear`. Không có kỳ tương ứng → `null`.
- **Lũy kế (nhiều kỳ)**: cùng biểu mẫu, cùng năm, `fromIndex..toIndex`; `SUM` cộng dồn qua các kỳ, `AVERAGE` trung bình trên mọi giá trị, `NONE` → `null`. Danh sách chỉ tiêu = hợp các `PeriodIndicator` của các kỳ trong khoảng.
  - Chỉ tiêu `cumulative = false` (số tồn/thời điểm): **không cộng dồn** — lấy kết quả tổng hợp của **kỳ muộn nhất trong khoảng có ít nhất một báo cáo được tính** cho chỉ tiêu đó (áp dụng cho cả `total` và `byGroup`). Giao diện đánh dấu các dòng này là "số tại kỳ cuối".
- **Xu hướng**: tổng của 1 chỉ tiêu qua N kỳ gần nhất của 1 biểu mẫu.
- **Tiến độ**: số báo cáo theo trạng thái, số nộp muộn, danh sách đơn vị chưa gửi. "Chưa nhập" = `DRAFT` và `firstEditedAt` rỗng.
- **Xuất Excel**: sheet `Tổng hợp`, `Chi tiết theo đơn vị`, `Tiến độ`. Mọi ô chữ bắt đầu bằng `=`, `+`, `-`, `@`, tab, CR phải được thêm tiền tố `'` (chống formula injection).

---

## 7. Hợp đồng API (REST, tiền tố `/api`)

### 7.1. Quy ước
- JSON UTF-8. Thành công: `{ "data": T }` hoặc danh sách phân trang `{ "data": T[], "meta": { page, pageSize, total } }`. Tạo mới → `201`; không nội dung → `204`.
- Lỗi: `{ "error": { "code": string, "message": string (tiếng Việt), "details"?: unknown } }`.
- Phân trang: `page` (≥1, mặc định 1), `pageSize` (1..100, mặc định 20).
- Mọi yêu cầu thay đổi dữ liệu (`POST/PUT/PATCH/DELETE`) phải có header `X-CSRF-Token` (trừ `POST /auth/login`) và `Content-Type: application/json`.
- Mọi phản hồi `/api/*` có `Cache-Control: no-store`.
- zod: object **strict** (từ chối khóa lạ), giới hạn độ dài chuỗi theo cột CSDL, `trim`.
- Các `POST` không có dữ liệu (logout, open/close/reopen/sync-units, withdraw, reset-password, unlock): client gửi `{}`; server chấp nhận body rỗng **hoặc** `{}`.
- `VALIDATION_ERROR.details[].path` là chuỗi nối bằng dấu chấm (vd `values.3.value`).
- Mọi `Period` trả về (kể cả trong danh sách) đều kèm `progress`.
- Trường tùy chọn kiểu chuỗi: client gửi `null` hoặc bỏ trống để xóa giá trị; server coi chuỗi rỗng sau `trim` là `null`.

| Mã lỗi | HTTP | Khi nào |
|---|---|---|
| `VALIDATION_ERROR` | 400 | sai dữ liệu vào; `details: [{ path, message }]` |
| `UNAUTHENTICATED` | 401 | chưa đăng nhập / phiên hết hạn |
| `INVALID_CREDENTIALS` | 401 | sai tài khoản/mật khẩu **hoặc** tài khoản bị khóa/vô hiệu (thông báo chung, không phân biệt) |
| `PASSWORD_CHANGE_REQUIRED` | 403 | phải đổi mật khẩu trước khi dùng chức năng khác |
| `FORBIDDEN` | 403 | thiếu quyền |
| `CSRF_INVALID` | 403 | thiếu/sai CSRF token hoặc sai Origin |
| `NOT_FOUND` | 404 | không tồn tại hoặc ngoài phạm vi đơn vị |
| `CONFLICT` | 409 | trùng mã, vi phạm ràng buộc |
| `VERSION_CONFLICT` | 409 | báo cáo đã bị sửa ở nơi khác |
| `INVALID_STATE` | 409 | hành động không hợp lệ ở trạng thái hiện tại |
| `REPORT_INVALID` | 422 | số liệu không đạt kiểm tra; `details: [{ indicatorId, code, message }]` |
| `RATE_LIMITED` | 429 | vượt giới hạn tần suất |
| `INTERNAL_ERROR` | 500 | lỗi hệ thống (không lộ chi tiết) |

### 7.2. Kiểu dữ liệu (TypeScript)

```ts
type ID = string; type ISODate = string;
type Ref = { id: ID; code: string; name: string };
type Role = 'ADMIN' | 'BNC_OFFICER' | 'BNC_VIEWER' | 'UNIT_USER';
type PeriodType = 'MONTH' | 'QUARTER' | 'HALF_YEAR' | 'NINE_MONTHS' | 'YEAR';
type PeriodStatus = 'DRAFT' | 'OPEN' | 'CLOSED';
type ReportStatus = 'DRAFT' | 'SUBMITTED' | 'RETURNED' | 'APPROVED';
type ValueType = 'INTEGER' | 'DECIMAL';
type AggregationMethod = 'SUM' | 'AVERAGE' | 'NONE';
type ChildRule = 'NONE' | 'EACH_LE_PARENT' | 'SUM_LE_PARENT' | 'SUM_EQ_PARENT';

type SessionUser = {
  id: ID; username: string; fullName: string; role: Role;
  unit: Ref | null; mustChangePassword: boolean; permissions: string[];
};
type AuthPayload = { user: SessionUser; csrfToken: string };

type UnitType = { id: ID; code: string; name: string; sortOrder: number; isActive: boolean; unitCount: number };
type Unit = { id: ID; code: string; name: string; shortName: string | null; unitType: Ref;
  email: string | null; phone: string | null; address: string | null;
  sortOrder: number; isActive: boolean; userCount: number };
type User = { id: ID; username: string; fullName: string; email: string | null; phone: string | null;
  position: string | null; role: Role; unit: Ref | null; isActive: boolean; mustChangePassword: boolean;
  isLocked: boolean; lastLoginAt: ISODate | null; createdAt: ISODate };

type Field = { id: ID; code: string; name: string; sortOrder: number; isActive: boolean; indicatorCount: number };
type Indicator = { id: ID; code: string; name: string; field: Ref; parentId: ID | null; unitLabel: string;
  valueType: ValueType; aggregation: AggregationMethod; childRule: ChildRule; cumulative: boolean;
  description: string | null; sortOrder: number; isActive: boolean };

type TemplateSummary = { id: ID; code: string; name: string; description: string | null;
  periodType: PeriodType; isActive: boolean; indicatorCount: number; unitCount: number };
type TemplateDetail = TemplateSummary & {
  indicators: Array<{ indicator: Indicator; sortOrder: number; isRequired: boolean }>;
  assignments: { unitTypes: Ref[]; units: Ref[] };
};

type PeriodProgress = { total: number; notStarted: number; draft: number; submitted: number;
  returned: number; approved: number; late: number };   // draft = DRAFT đã bắt đầu nhập
type Period = { id: ID; template: Ref & { periodType: PeriodType }; year: number; index: number; name: string;
  dataFrom: string | null; dataTo: string | null;     // 'YYYY-MM-DD'
  dueAt: ISODate; status: PeriodStatus; openedAt: ISODate | null; closedAt: ISODate | null;
  progress: PeriodProgress };

type ReportSummary = { id: ID;
  period: { id: ID; name: string; dueAt: ISODate; status: PeriodStatus; template: Ref };
  unit: Ref; status: ReportStatus; started: boolean; isLate: boolean; version: number;
  submittedAt: ISODate | null; reviewedAt: ISODate | null; updatedAt: ISODate };
type ReportIndicator = { indicatorId: ID; code: string; name: string; field: Ref; parentId: ID | null;
  unitLabel: string; valueType: ValueType; childRule: ChildRule; description: string | null;
  isRequired: boolean; sortOrder: number;
  value: number | null; note: string | null;
  previousValue: number | null };                     // số của chính đơn vị ở kỳ liền trước (đã gửi/duyệt)
type ReportAllowedAction = 'SAVE' | 'SUBMIT' | 'WITHDRAW' | 'APPROVE' | 'RETURN';
type ReportDetail = ReportSummary & {
  note: string | null; reviewNote: string | null;
  submittedBy: { id: ID; fullName: string } | null; reviewedBy: { id: ID; fullName: string } | null;
  indicators: ReportIndicator[];                      // đã sắp theo sortOrder
  history: Array<{ id: ID; action: 'SUBMIT' | 'WITHDRAW' | 'RETURN' | 'APPROVE';
    fromStatus: ReportStatus; toStatus: ReportStatus; note: string | null;
    actor: { id: ID; fullName: string }; createdAt: ISODate }>;
  allowedActions: ReportAllowedAction[];
};

type AggregationInclude = 'APPROVED' | 'SUBMITTED_AND_APPROVED';
type AggregationGroupBy = 'NONE' | 'UNIT_TYPE' | 'UNIT';
type AggregationRow = { indicatorId: ID; code: string; name: string; field: Ref; parentId: ID | null;
  unitLabel: string; valueType: ValueType; aggregation: AggregationMethod; cumulative: boolean;
  total: number | null; reportCount: number;
  byGroup: Record<ID, number | null>;                 // khóa = groups[].id
  previous: number | null; samePeriodLastYear: number | null };   // luôn null với phạm vi RANGE
type AggregationResult = {
  scope: { kind: 'PERIOD'; period: Period }
       | { kind: 'RANGE'; template: Ref & { periodType: PeriodType }; year: number;
           fromIndex: number; toIndex: number; periods: Array<{ id: ID; name: string }> };
  include: AggregationInclude; groupBy: AggregationGroupBy;
  groups: Ref[];                                      // rỗng khi groupBy = NONE
  rows: AggregationRow[];
  coverage: { expected: number; included: number };   // số báo cáo phải có / số được đưa vào tổng hợp
};
type Trend = { indicator: Ref & { unitLabel: string };
  points: Array<{ periodId: ID; name: string; year: number; index: number; total: number | null }> };

type Dashboard =
  | { kind: 'BNC';
      stats: { activeUnits: number; openPeriods: number; pendingReview: number; lateReports: number };
      openPeriods: Period[];                          // tối đa 10, hạn gần nhất trước
      pendingReview: ReportSummary[] }                // tối đa 10
  | { kind: 'UNIT';
      stats: { todo: number; returned: number; submitted: number; approved: number };
      todo: ReportSummary[];                          // DRAFT/RETURNED thuộc kỳ OPEN, hạn gần nhất trước
      recent: ReportSummary[] };                      // tối đa 10 báo cáo cập nhật gần nhất

type AuditLog = { id: ID; createdAt: ISODate; actor: { id: ID; username: string; fullName: string } | null;
  actorUsername: string | null; action: string; entityType: string | null; entityId: string | null;
  detail: unknown; ip: string | null };
```

### 7.3. Danh sách endpoint

**Xác thực** (không cần quyền riêng)
| Method & path | Body / query | Trả về |
|---|---|---|
| `POST /auth/login` | `{ username, password }` | `200 { data: AuthPayload }` + cookie phiên |
| `POST /auth/logout` | — | `204` |
| `GET /auth/me` | — | `200 { data: AuthPayload }` / `401` |
| `POST /auth/change-password` | `{ currentPassword, newPassword }` | `204` (thu hồi các phiên khác) |

**Người dùng** — `user.manage`
| | | |
|---|---|---|
| `GET /users` | `search, role, unitId, isActive, page, pageSize` | `Paginated<User>` |
| `POST /users` | `{ username, fullName, email?, phone?, position?, role, unitId? }` | `201 { data: { user: User, temporaryPassword: string } }` |
| `GET /users/:id` | | `{ data: User }` |
| `PATCH /users/:id` | `{ fullName?, email?, phone?, position?, role?, unitId?, isActive? }` | `{ data: User }` |
| `POST /users/:id/reset-password` | — | `{ data: { temporaryPassword } }` (thu hồi mọi phiên, buộc đổi mật khẩu) |
| `POST /users/:id/unlock` | — | `{ data: User }` |

Quy tắc: không tự vô hiệu hóa/hạ quyền chính mình; không vô hiệu hóa `ADMIN` hoạt động cuối cùng; đổi vai trò/đơn vị/vô hiệu hóa → thu hồi mọi phiên của người đó. Mật khẩu tạm do server sinh ngẫu nhiên, chỉ trả **một lần**.

**Loại đơn vị & đơn vị** — đọc: `unit.read`; ghi: `unit.manage`
| | | |
|---|---|---|
| `GET /unit-types` | `isActive?` | `{ data: UnitType[] }` |
| `POST /unit-types` · `PATCH /unit-types/:id` | `{ code, name, sortOrder?, isActive? }` | `{ data: UnitType }` |
| `GET /units` | `search, unitTypeId, isActive, page, pageSize` | `Paginated<Unit>` |
| `POST /units` · `GET /units/:id` · `PATCH /units/:id` | `{ code, name, shortName?, unitTypeId, email?, phone?, address?, sortOrder?, isActive? }` | `{ data: Unit }` |

**Danh mục** — đọc: `catalog.read`; ghi: `catalog.manage`
| | | |
|---|---|---|
| `GET /fields` | `isActive?` | `{ data: Field[] }` |
| `POST /fields` · `PATCH /fields/:id` | `{ code, name, sortOrder?, isActive? }` | `{ data: Field }` |
| `GET /indicators` | `fieldId?, search?, isActive?` | `{ data: Indicator[] }` (không phân trang, sắp theo lĩnh vực + sortOrder) |
| `POST /indicators` · `PATCH /indicators/:id` | `{ code, name, fieldId, parentId?, unitLabel, valueType, aggregation, childRule, cumulative?, description?, sortOrder?, isActive? }` | `{ data: Indicator }` |
| `GET /templates` | `isActive?` | `{ data: TemplateSummary[] }` |
| `POST /templates` | `{ code, name, description?, periodType }` | `201 { data: TemplateDetail }` |
| `GET /templates/:id` · `PATCH /templates/:id` | `{ name?, description?, isActive? }` | `{ data: TemplateDetail }` |
| `PUT /templates/:id/indicators` | `{ items: [{ indicatorId, sortOrder, isRequired }] }` | `{ data: TemplateDetail }` |
| `PUT /templates/:id/assignments` | `{ unitTypeIds: ID[], unitIds: ID[] }` | `{ data: TemplateDetail }` |

Quy tắc chỉ tiêu: cha phải cùng lĩnh vực, không tạo vòng, sâu tối đa 3 cấp. `periodType` của biểu mẫu không đổi được sau khi tạo.

**Kỳ báo cáo** — đọc: `period.read`; ghi: `period.manage`
| | | |
|---|---|---|
| `GET /periods` | `templateId?, year?, status?, page, pageSize` | `Paginated<Period>` |
| `POST /periods` | `{ templateId, year, index, dueAt, dataFrom?, dataTo? }` | `201 { data: Period }` (trạng thái `DRAFT`) |
| `GET /periods/:id` · `PATCH /periods/:id` | `{ dueAt?, dataFrom?, dataTo? }` | `{ data: Period }` |
| `POST /periods/:id/open` · `/close` · `/reopen` · `/sync-units` | — | `{ data: Period }` |

**Báo cáo**
| | Quyền | | |
|---|---|---|---|
| `GET /reports` | `report.read.all` hoặc `report.read.own` | `periodId?, unitId?, status?, year?, page, pageSize` — với `UNIT_USER` server **ép** `unitId` = đơn vị mình | `Paginated<ReportSummary>` |
| `GET /reports/:id` | như trên + kiểm tra đơn vị | | `{ data: ReportDetail }` |
| `PUT /reports/:id/values` | `report.edit.own` | `{ version, note?, values: [{ indicatorId, value: number\|null, note? }] }` (ghi đè toàn bộ) | `{ data: ReportDetail }` |
| `POST /reports/:id/submit` | `report.edit.own` | `{ version }` | `{ data: ReportDetail }` |
| `POST /reports/:id/withdraw` | `report.edit.own` | — | `{ data: ReportDetail }` |
| `POST /reports/:id/approve` | `report.review` | `{ note? }` | `{ data: ReportDetail }` |
| `POST /reports/:id/return` | `report.review` | `{ reason }` (bắt buộc, 5..2000 ký tự) | `{ data: ReportDetail }` |

**Tổng hợp** — `aggregation.read` (xuất: `aggregation.export`)
| | | |
|---|---|---|
| `GET /aggregation/periods/:periodId` | `include?, groupBy?, unitTypeId?` | `{ data: AggregationResult }` |
| `GET /aggregation/range` | `templateId, year, fromIndex, toIndex, include?, groupBy?, unitTypeId?` | `{ data: AggregationResult }` |
| `GET /aggregation/trend` | `templateId, indicatorId, limit? (≤24, mặc định 12), include?` | `{ data: Trend }` |
| `GET /aggregation/periods/:periodId/export` | `include?` | tệp `.xlsx` (`Content-Disposition: attachment`) |
| `GET /aggregation/range/export` | như `/range` | tệp `.xlsx` |
| `GET /periods/:id/progress` | (`period.read`) | `{ data: { summary: PeriodProgress, reports: ReportSummary[] } }` |

**Khác**
| | | |
|---|---|---|
| `GET /dashboard` | đã đăng nhập | `{ data: Dashboard }` (theo vai trò) |
| `GET /audit-logs` (`audit.read`) | `actorId?, action?, from?, to?, page, pageSize` | `Paginated<AuditLog>` |
| `GET /healthz` | công khai | `{ status: 'ok' }` |

---

## 8. Đặc tả bảo mật (bắt buộc — `security-qa` kiểm toán theo danh sách này)

1. **Mật khẩu**: argon2id (memory ≥ 19 MiB, time ≥ 2, parallelism 1). Chính sách: ≥ 12 ký tự, có chữ hoa, chữ thường, chữ số và ký tự đặc biệt; không chứa tên đăng nhập; khác mật khẩu cũ; ≤ 128 ký tự. Mật khẩu tạm sinh ngẫu nhiên bằng CSPRNG, `mustChangePassword = true`.
2. **Phiên**: token ngẫu nhiên 32 byte (CSPRNG); CSDL chỉ lưu SHA-256. Cookie `bnc_sid`: `HttpOnly`, `Secure` (production), `SameSite=Strict`, `Path=/`. Hết hạn do nhàn rỗi (`SESSION_IDLE_MINUTES`) và tuyệt đối (`SESSION_ABSOLUTE_HOURS`). Đăng nhập luôn tạo phiên mới; đăng xuất/đổi mật khẩu/đặt lại/vô hiệu hóa/đổi vai trò → thu hồi phiên.
3. **CSRF**: token theo phiên, bắt buộc header `X-CSRF-Token` cho mọi method thay đổi dữ liệu, so sánh thời gian hằng. `POST /auth/login`: bắt buộc `Content-Type: application/json` và nếu có `Origin` thì phải khớp `APP_ORIGIN`.
4. **Chống dò mật khẩu**: sai `LOGIN_MAX_FAILURES` lần → khóa `LOGIN_LOCK_MINUTES` phút; giới hạn tần suất theo IP cho `/auth/login`; phản hồi và thời gian xử lý đồng nhất dù tài khoản có tồn tại hay không (luôn chạy verify giả).
5. **Buộc đổi mật khẩu**: khi `mustChangePassword`, mọi API trừ `/auth/me`, `/auth/logout`, `/auth/change-password` trả `403 PASSWORD_CHANGE_REQUIRED`.
6. **Phân quyền**: kiểm tra quyền ở middleware theo ma trận mục 4 **và** kiểm tra phạm vi đơn vị ở tầng service. Không tin `role`/`unitId` từ client. Mỗi request nạp lại người dùng từ CSDL (tài khoản bị vô hiệu → phiên vô hiệu ngay).
7. **Dữ liệu vào**: zod strict cho body/query/params; giới hạn body JSON 200 KB; chỉ dùng Prisma tham số hóa — cấm `$queryRawUnsafe`/`$executeRawUnsafe` và nối chuỗi SQL.
8. **Dữ liệu ra / XSS**: cấm `dangerouslySetInnerHTML`, `innerHTML`, `eval`. CSP qua helmet: `default-src 'self'`; `script-src 'self'`; `style-src 'self'` (chỉ thêm `'unsafe-inline'` cho style nếu thực sự cần, tuyệt đối không cho script); `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. Không tải tài nguyên từ CDN ngoài.
9. **Header**: HSTS (production), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, tắt `X-Powered-By`, `Cache-Control: no-store` cho `/api/*`.
10. **Xuất tệp**: chống formula injection (mục 6.5); tên tệp do server tạo, không lấy từ đầu vào.
11. **Nhật ký**: ghi `AuditLog` cho đăng nhập (thành công/thất bại), đăng xuất, đổi/đặt lại mật khẩu, mọi thay đổi người dùng/đơn vị/danh mục/biểu mẫu/kỳ, gửi/rút/duyệt/trả báo cáo, xuất tệp. **Không** ghi mật khẩu, token, cookie vào log (pino redact).
12. **Bí mật**: chỉ qua biến môi trường; `.env` nằm trong `.gitignore`; seed không tạo mật khẩu mặc định cố định — lấy từ biến môi trường và từ chối mật khẩu không đạt chính sách.
13. **Lỗi**: không trả stack trace hay thông điệp nội bộ; lỗi lạ → `500 INTERNAL_ERROR`.
14. **Đồng thời**: khóa lạc quan `version` + compare-and-set trong transaction (mục 6.3).
15. **Phụ thuộc**: `npm audit --omit=dev` không còn lỗ hổng mức high/critical.

Mã hành động nhật ký: `auth.login.success`, `auth.login.failure`, `auth.logout`, `auth.password.change`, `user.create`, `user.update`, `user.reset_password`, `user.unlock`, `unit_type.create|update`, `unit.create|update`, `field.create|update`, `indicator.create|update`, `template.create|update|set_indicators|set_assignments`, `period.create|update|open|close|reopen|sync_units`, `report.submit|withdraw|approve|return`, `aggregation.export`.

---

## 9. Phân tầng mã nguồn server

```
HTTP → src/api (routes, middleware) → src/controllers (zod validate, gọi service/repository, định dạng phản hồi)
                                         ├→ src/services, src/auth   (nghiệp vụ phức tạp, giao dịch, bảo mật)   — core-lead
                                         └→ src/models/repositories  (CRUD chuẩn)                               — backend
                                    src/core (thuần): quyền, kỳ báo cáo, máy trạng thái, kiểm tra số liệu, lỗi  — core-lead
```

**`core-lead` bàn giao** (backend gọi dùng):
- `src/core/errors.ts` — `AppError` (code, httpStatus, message, details) + các hàm tạo lỗi theo bảng mục 7.1.
- `src/core/domain.ts` — hằng & kiểu dùng chung. `src/core/permissions.ts` — ma trận quyền, `can()`, `permissionsOf(role)`.
- `src/core/period.ts` — hợp lệ `index` theo loại kỳ, sinh tên kỳ, tính kỳ liền trước / cùng kỳ năm trước.
- `src/core/report-state.ts` — máy trạng thái, `allowedActions()`. `src/core/report-validation.ts` — kiểm tra số liệu (mục 6.4).
- `src/auth/` — `password.ts`, `session.ts`, `csrf.ts`, `auth-service.ts` (login/logout/changePassword, khóa tài khoản), `account-service.ts` (tạo người dùng kèm mật khẩu tạm, đặt lại mật khẩu, mở khóa, thu hồi phiên), `middleware.ts` (`authenticate`, `requireAuth`, `requirePermission`, `csrfProtection`, `enforcePasswordChange`), khai báo kiểu `req.auth`.
- `src/services/` — `audit-service.ts`, `period-service.ts` (mở/khóa/mở lại/đồng bộ), `report-service.ts` (đọc chi tiết có kiểm tra phạm vi, lưu, gửi, rút, duyệt, trả), `aggregation-service.ts` (theo kỳ, lũy kế, xu hướng, tiến độ, dashboard), `export-service.ts` (xlsx).
- Service trả dữ liệu **đúng kiểu mục 7.2** để controller chỉ việc bọc `{ data }`.

**`backend` bàn giao:**
- Giai đoạn A: khung dự án, `prisma/schema.prisma` + migration (kèm CHECK), `src/models/db.ts`, `src/models/env.ts`.
- Giai đoạn C: `src/models/schemas/*` (zod), `src/models/repositories/*`, `src/controllers/*`, `src/api/app.ts` (export `createApp()` cho Supertest), `src/api/server.ts`, `src/api/routes/*`, `src/api/middleware/*` (xử lý lỗi, helmet/CSP, rate limit, log, `no-store`), phục vụ SPA tĩnh + fallback, `prisma/seed.ts` (đọc `/mocks`).

---

## 10. Dữ liệu mẫu `/mocks` (ops-docs tạo, `prisma/seed.ts` đọc)

| File | Cấu trúc mỗi phần tử |
|---|---|
| `mocks/unit-types.json` | `{ code, name, sortOrder }` |
| `mocks/units.json` | `{ code, name, shortName, unitTypeCode, sortOrder }` |
| `mocks/fields.json` | `{ code, name, sortOrder }` |
| `mocks/indicators.json` | `{ code, name, fieldCode, parentCode: string\|null, unitLabel, valueType, aggregation, childRule, cumulative: boolean, description: string\|null, sortOrder }` |
| `mocks/templates.json` | `{ code, name, description, periodType, indicators: [{ code, isRequired }], unitTypeCodes: string[], unitCodes: string[] }` |

`code`: chữ hoa, số, gạch nối/gạch dưới, ≤ 32 ký tự, duy nhất trong file. Seed phải **idempotent** (upsert theo `code`).

---

## 11. Giao diện

- Phong cách: trang trọng, rõ ràng, phù hợp cơ quan Đảng. Màu chủ đạo đỏ trầm + điểm nhấn vàng, nền xám rất nhạt, độ tương phản đạt WCAG AA. Responsive (desktop ưu tiên, dùng được trên tablet/mobile). Bảng số liệu rộng cuộn ngang, cột đầu cố định.
- `ui-layout` cung cấp trong `src/components/ui/` (trình bày thuần, điều khiển qua props, export tập trung ở `index.ts`): `Button`, `Input`, `Textarea`, `Select`, `Checkbox`, `FormField`, `Card`, `Badge`, `Alert`, `Spinner`, `EmptyState`, `Table` (+ phần tử con), `Pagination`, `Modal`, `ConfirmDialog`, `Tabs`, `PageHeader`, `StatCard`, `ProgressBar`, `AppShell` (sidebar + topbar nhận danh mục menu qua props), `AuthLayout`. Theme Tailwind 4 tại `src/styles/index.css`.

| Đường dẫn | Trang | Quyền |
|---|---|---|
| `/dang-nhap` | Đăng nhập | công khai |
| `/doi-mat-khau` | Đổi mật khẩu (bắt buộc lần đầu) | đã đăng nhập |
| `/` | Bảng điều khiển (theo vai trò) | đã đăng nhập |
| `/bao-cao` | Danh sách báo cáo | `report.read.all` / `report.read.own` |
| `/bao-cao/:id` | Nhập liệu (đơn vị) / xem & duyệt (Ban) | như trên |
| `/ky-bao-cao`, `/ky-bao-cao/:id` | Quản lý kỳ, tiến độ nộp | `period.read` (ghi: `period.manage`) |
| `/tong-hop` | Tổng hợp theo kỳ + lũy kế + biểu đồ + xuất Excel | `aggregation.read` |
| `/danh-muc/linh-vuc`, `/danh-muc/chi-tieu`, `/danh-muc/bieu-mau`, `/danh-muc/bieu-mau/:id` | Danh mục | `catalog.read` (ghi: `catalog.manage`) |
| `/quan-tri/loai-don-vi`, `/quan-tri/don-vi` | Đơn vị | `unit.read` (ghi: `unit.manage`) |
| `/quan-tri/nguoi-dung` | Tài khoản | `user.manage` |
| `/quan-tri/nhat-ky` | Nhật ký hệ thống | `audit.read` |
| `/tai-khoan` | Thông tin cá nhân, đổi mật khẩu | đã đăng nhập |

Client: `fetch` cùng origin kèm cookie; tự gắn `X-CSRF-Token`; `401` → về `/dang-nhap`; `PASSWORD_CHANGE_REQUIRED` → `/doi-mat-khau`; mọi lời gọi có trạng thái tải, lỗi (hiện `error.message`), rỗng; form validate phía client bằng zod; ẩn menu/nút theo `permissions` và `allowedActions` (server vẫn là nơi quyết định).

---

## 12. Kế hoạch điều phối

| Giai đoạn | Sub-agent | Gói việc | Phụ thuộc |
|---|---|---|---|
| A | `backend` | Khung dự án, schema, migration, `db.ts`, `env.ts` | — |
| B | `core-lead` | `src/core`, `src/auth`, `src/services` | A |
| B | `ui-layout` | `src/styles`, `src/components/ui` | A |
| B | `ops-docs` | `/mocks`, `.env.example`, Dockerfile, docker-compose | A |
| C | `backend` | models, controllers, routes, app, seed | B (`core-lead`, mocks) |
| C | `frontend` | nền tảng (`/app`, api-client, auth, router) → các trang nghiệp vụ | B (`ui-layout`) |
| D | Leader + `ops-docs` | build, chạy thử end-to-end, sửa lỗi tích hợp; README, hướng dẫn | C |
| E | `security-qa` | kiểm toán theo mục 8, viết & chạy test, ghi `AUDIT.md` | D |
| F | Leader | lặp sửa lỗi đến khi `PASSED`, báo cáo tổng kết | E |

---

## 13. Quyết định bổ sung trong quá trình thực thi (Leader đã duyệt)

Các điểm dưới đây làm rõ những chỗ thiết kế ban đầu chưa nêu; mọi sub-agent tuân theo.

1. **`version` của báo cáo tăng sau MỌI thay đổi** (lưu, gửi, rút, duyệt, trả). Client luôn dùng `version` trong `ReportDetail` vừa nhận.
2. Khi **gửi**: xóa `reviewedAt/reviewedById/reviewNote` (lý do trả lại vẫn nằm trong `history`). Khi **rút**: xóa `submittedAt/submittedById`, đặt `isLate = false`.
3. `PeriodProgress.late` đếm báo cáo `SUBMITTED/APPROVED` có `isLate`. `Dashboard.stats.lateReports` = báo cáo `DRAFT/RETURNED` thuộc kỳ `OPEN` đã quá hạn. Dashboard đơn vị chỉ tính trên kỳ `OPEN`.
4. **Mở kỳ** chỉ chụp chỉ tiêu `isActive`; từ chối bằng `409 CONFLICT` khi biểu mẫu ngừng hoạt động, không có chỉ tiêu hoặc không có đơn vị. Đồng bộ đơn vị chỉ khi kỳ `OPEN`. Không sửa được kỳ `CLOSED` (`INVALID_STATE`). Đổi hạn nộp không tính lại `isLate`.
5. Đơn vị bị vô hiệu hóa **sau khi** mở kỳ: báo cáo đã tạo vẫn giữ, vẫn tính trong tiến độ và tổng hợp.
6. **Tổng hợp**: `SUM` khi không có giá trị nào → `null` (không phải 0); `AVERAGE` làm tròn 2 chữ số; phương thức tổng hợp và `cumulative` lấy theo danh mục hiện tại; lũy kế và xu hướng chỉ gồm kỳ `OPEN/CLOSED`; khối đơn vị lấy theo khối hiện tại của đơn vị.
7. **Xuất Excel**: sheet chi tiết luôn theo đơn vị (bỏ qua `groupBy`).
8. **Đổi mật khẩu sai mật khẩu hiện tại** → `400 VALIDATION_ERROR` với `details[{ path: 'currentPassword' }]` (không trả 401 để client không bị đẩy về trang đăng nhập); lần sai được tính vào bộ đếm khóa tài khoản.
9. `csrfProtection` kiểm tra thêm `Origin`/`Sec-Fetch-Site` cho mọi request thay đổi dữ liệu. Sai `Content-Type` ở đăng nhập → `403 CSRF_INVALID`.
10. `resetPassword` đồng thời mở khóa tài khoản. Không tạo được người dùng gắn với đơn vị đã ngừng hoạt động.
11. **Tên đăng nhập** theo mẫu `^[a-z0-9][a-z0-9._-]{2,49}$` (`USERNAME_PATTERN` trong `src/core/domain.ts`).
12. Danh sách phân trang: service trả sẵn `{ data, meta }` — controller trả nguyên, không bọc thêm.

### 13.A. Quyết định sau đợt kiểm toán lần 1 (xử lý `AUDIT.md` SEC-001..004 và các mục INFO)

13. **Ký tự NUL (SEC-001):** mọi chuỗi đầu vào (thân JSON, query, tham số đường dẫn — kể cả lồng trong mảng/đối tượng) chứa U+0000 → `400 VALIDATION_ERROR`, xử lý tập trung ở tầng kiểm tra dữ liệu (`src/models/schemas/validate.ts`), trước khi chạm CSDL. Áp dụng cả cho đăng nhập (trả `400`, không phải `500`).
14. **Lỗi 4xx của framework (SEC-002):** trong `errorHandler`, lỗi không phải `AppError` nhưng mang `status`/`statusCode` trong khoảng 400–499 (URI hỏng, thân không giải nén được, …) → `400 VALIDATION_ERROR` với thông báo chung "Yêu cầu không hợp lệ."; không đưa `err.message` ra ngoài, không ghi log mức `error`. Chỉ lỗi còn lại mới là `500 INTERNAL_ERROR`.
15. **Khóa tài khoản áp dụng cho cả đổi mật khẩu (SEC-003):** `changePassword` từ chối ngay khi `lockedUntil > now` — **không** xác minh mật khẩu, **không** đổi bộ đếm — trả `400 VALIDATION_ERROR` tại `currentPassword` với thông báo tài khoản đang tạm khóa. Khi lần nhập sai ở endpoint này làm **kích hoạt** khóa: thu hồi **mọi** phiên của người dùng (kể cả phiên hiện tại); lần đó vẫn trả `400`, các request sau nhận `401` và `authenticate` xóa cookie. Không thêm mã hành động nhật ký mới (thao tác thất bại không ghi nhật ký, giữ nguyên danh sách ở mục 8). Chỉ hết thời gian khóa hoặc quản trị viên đặt lại mật khẩu mới mở khóa.
16. **Đơn vị bị vô hiệu hóa (INFO-07):** tài khoản `UNIT_USER` thuộc đơn vị `isActive = false` **không đăng nhập được** (cùng `401 INVALID_CREDENTIALS` như các nhánh thất bại khác, vẫn đúng một lần xác minh mật khẩu; lý do thật `UNIT_INACTIVE` chỉ ghi ở `detail.reason` của nhật ký) và phiên đang mở **mất hiệu lực ở request kế tiếp** (`validateSession` nạp lại người dùng kèm đơn vị, thu hồi phiên). Dữ liệu tài khoản không bị sửa: kích hoạt lại đơn vị thì tài khoản dùng lại được. Báo cáo đã có giữ nguyên theo 13.5. Tài khoản của Ban (không gắn đơn vị) không bị ảnh hưởng.
17. **Đổi kiểu giá trị chỉ tiêu (INFO-12):** không đổi được `valueType` của chỉ tiêu đã có số liệu (`ReportValue`) hoặc đã nằm trong ảnh chụp của một kỳ (`PeriodIndicator`) → `409 CONFLICT`. `PATCH` không tạo thay đổi vẫn ghi nhật ký (giữ nguyên, chấp nhận).
18. **Dữ liệu mẫu ở môi trường thật (INFO-06):** `prisma/seed.ts` **từ chối** (thoát mã khác 0, không ghi gì) khi `SEED_DEMO_DATA=true` và `NODE_ENV=production`, trừ khi có thêm `SEED_DEMO_ALLOW_PRODUCTION=true`. Tài khoản quản trị ban đầu không bị ảnh hưởng bởi quy tắc này.
19. **`TRUST_PROXY` (INFO-05):** mã nguồn mặc định `0`. Bản triển khai chuẩn đứng sau đúng một reverse proxy HTTPS và chỉ mở cổng ứng dụng trên loopback, nên `docker-compose.yml` và `.env.example` cùng mặc định `1`. Chỉ đặt `0` khi cho client truy cập thẳng vào ứng dụng (không khuyến nghị).
20. **Tìm kiếm (INFO-02):** từ khóa tìm kiếm và bộ lọc tiền tố được so khớp **theo nghĩa đen** — escape `\`, `%`, `_` trước khi đưa vào `contains`/`startsWith`.
21. **Tên đăng nhập trong nhật ký đăng nhập thất bại (INFO-14):** chỉ lưu `actorUsername` khi chuỗi (sau chuẩn hóa) khớp `USERNAME_PATTERN`; ngược lại lưu `null` (giữ nguyên `detail.reason` hiện có) — tránh lưu mật khẩu gõ nhầm vào ô tên đăng nhập.
22. **Bộ lọc khóa nhạy cảm của nhật ký (INFO-01):** không được loại các khóa chỉ là số đếm như `revokedSessions`; vẫn phải loại mọi khóa chứa mật khẩu, token, hash, cookie, mã phiên.
23. **Đường dẫn `/api` không phân biệt hoa thường (INFO-11):** yêu cầu tới `/API/...` không khớp route nào → `404` JSON, không rơi về `index.html`.
24. **Chấp nhận, không sửa trong phiên bản này** (ghi vào tài liệu vận hành): INFO-04 (người biết tên đăng nhập có thể làm khóa tài khoản 15 phút — đánh đổi của 8.4, đã có giới hạn theo IP); INFO-08 (mật khẩu tạm chưa có thời hạn — đưa vào lộ trình); INFO-13 (tiền tố cookie `__Host-` — lộ trình); INFO-15 (bộ đếm tần suất trong bộ nhớ — phù hợp triển khai một bản); INFO-10 (khối `overrides` trong `package.json` — gỡ khi thư viện gốc cập nhật, kiểm tra bằng `npm audit` mỗi lần nâng phiên bản).
25. **Mật khẩu CSDL cục bộ từng lọt vào lịch sử git (SEC-004):** đã đổi mật khẩu vai trò CSDL cục bộ và cập nhật `.env` (không được theo dõi); giá trị trong lịch sử hết hiệu lực. Không viết lại lịch sử git khi chưa có sự đồng ý của người dùng. Quy tắc: không ghi bất kỳ mật khẩu nào (kể cả mật khẩu phát triển) vào tệp được theo dõi.

### 13.B. Quyết định sau đợt kiểm toán lần 2 (xử lý `AUDIT.md` SEC-005 và các mục INFO còn lại)

26. **Giữ chỗ lượt thử trước khi xác minh mật khẩu (SEC-005)** — áp dụng cho cả `login` và `changePassword`:
    - Trước mọi lần xác minh mật khẩu mà kết quả được dùng, phải **giữ chỗ nguyên tử** một lượt thử bằng đúng một lệnh ghi có điều kiện (tài khoản chưa bị khóa **và** bộ đếm còn dưới `LOGIN_MAX_FAILURES`) làm tăng bộ đếm. Không giữ chỗ được ⇒ coi như đang khóa: không có lần xác minh nào mang kết quả. `login` vẫn chạy đúng một lần xác minh giả để giữ thời gian đồng nhất và trả `401 INVALID_CREDENTIALS` như mọi nhánh thất bại; `changePassword` trả lỗi "tạm khóa" tại `currentPassword` (13.15).
    - Mật khẩu sai: khi bộ đếm đã chạm ngưỡng thì đặt `lockedUntil` và đưa bộ đếm về 0 (nguyên tử); ở `changePassword` đồng thời thu hồi mọi phiên (13.15).
    - Mật khẩu đúng: chỉ đặt lại bộ đếm/ghi nhận thành công bằng lệnh ghi có điều kiện "hiện không bị khóa". Nếu điều kiện không còn đúng (các yêu cầu sai song song vừa khóa tài khoản) ⇒ xử lý như thất bại: `login` trả cùng `401`, không tạo phiên, **không** xóa trạng thái khóa; `changePassword` không đổi mật khẩu.
    - **Bất biến phải đạt:** với mọi cách đan xen yêu cầu, trên một tài khoản, số lần xác minh mật khẩu mang kết quả giữa hai lần mở khóa không vượt quá `LOGIN_MAX_FAILURES`; và phản hồi của một yêu cầu không được tiết lộ `currentPassword`/mật khẩu là đúng hay sai nếu yêu cầu đó không giữ được chỗ.
    - `changePassword`: thứ tự là giữ chỗ → xác minh `currentPassword` → (đúng) đặt lại bộ đếm bằng lệnh ghi có điều kiện "hiện không bị khóa" → kiểm chính sách `newPassword` → ghi mật khẩu mới. Nhờ vậy lỗi ở `newPassword` chỉ xuất hiện với yêu cầu đã giữ được chỗ (nằm trong ngưỡng), còn người dùng hợp lệ gõ mật khẩu mới chưa đạt chính sách nhiều lần không bị khóa. Yêu cầu không giữ được chỗ luôn nhận lỗi "tạm khóa" bất kể `currentPassword` đúng hay sai.
    - **Tự phục hồi:** không được tồn tại trạng thái kẹt (bộ đếm đã chạm ngưỡng nhưng không có `lockedUntil`, ví dụ do tiến trình dừng giữa chừng) khiến tài khoản không bao giờ đăng nhập lại được — gặp trạng thái đó thì đặt khóa có thời hạn như bình thường.
    - Giữ nguyên các tính chất đã có test: đúng một lần xác minh mỗi nhánh đăng nhập, thân phản hồi đồng nhất, thao tác thất bại không ghi nhật ký ngoài `auth.login.failure`, không thêm mã hành động mới. Không làm chênh lệch thời gian giữa các nhánh thất bại lớn hơn hiện tại (INFO-17).
27. **Phản hồi lỗi không mang header của tệp tĩnh (INFO-16):** mọi phản hồi lỗi đi qua `errorHandler` phải gỡ các header do bước phục vụ tệp tĩnh đã đặt (`Cache-Control`, `ETag`, `Last-Modified`, `Content-Range`, `Accept-Ranges`, `Content-Encoding`, `Content-Length` cũ) và đặt `Cache-Control: no-store` cùng `Content-Type` JSON. Lỗi tiền điều kiện/`Range` của tệp tĩnh vẫn là `400 VALIDATION_ERROR` chung (13.14). Thiếu `index.html` khi phục vụ SPA là lỗi phía máy chủ ⇒ `500 INTERNAL_ERROR` kèm log mức error.
28. **Giá trị giữ chỗ trong cấu hình thật (phần còn lại của INFO-09):** khi `NODE_ENV=production`, `src/models/env.ts` từ chối khởi động nếu `DATABASE_URL` còn chứa chuỗi giữ chỗ `DOI_MAT_KHAU` (thông báo tiếng Việt, không in chuỗi kết nối). Ghim digest image nền: giữ là khuyến nghị trong tài liệu triển khai.
29. **Chấp nhận, không sửa thêm:** giới hạn còn lại của INFO-14 (mật khẩu chỉ gồm chữ, số và `.` `_` `-` gõ nhầm vào ô tên đăng nhập vẫn có thể được lưu ở dạng chữ thường trong nhật ký — chỉ ADMIN xem được; đổi lại giữ được dấu vết các tên đăng nhập bị dò) và INFO-17 (chênh lệch thời gian khoảng vài mili-giây giữa các nhánh thất bại, đã bị giới hạn bởi ngưỡng khóa và giới hạn theo IP).

### 13.C. Quyết định sau đợt kiểm toán lần 3 (xử lý `AUDIT.md` SEC-006 và INFO-18)

30. **Client hủy kết nối không phải lỗi máy chủ (SEC-006):** khi phục vụ tệp tĩnh và `index.html` của SPA, việc client ngắt kết nối giữa chừng (`ECONNABORTED`, lỗi ghi socket như `EPIPE`/`ECONNRESET`, yêu cầu đã bị hủy) **không** được chuyển thành lỗi 500 và **không** được ghi log từ mức error trở lên. Chỉ lỗi hệ tệp thật (thiếu/không đọc được `index.html`) mới là `500 INTERNAL_ERROR` kèm log error (quyết định 27); lỗi tiền điều kiện/`Range` của client vẫn là `400` (13.14). Nguyên tắc chung cho mọi đường xử lý: thứ người chưa đăng nhập tự gây ra được thì không được sinh log mức error.
31. **Chấp nhận INFO-18:** do cơ chế giữ chỗ (quyết định 26), khi hơn `LOGIN_MAX_FAILURES` lần đăng nhập đúng của cùng một tài khoản tới cùng lúc, hoặc hai lần đúng cùng lúc khi bộ đếm đã sát ngưỡng, yêu cầu không giữ được chỗ nhận `401` tạm thời (tài khoản không bị khóa, thử lại là được) và nhật ký ghi `reason: LOCKED`. Đây là đánh đổi có chủ đích để giữ bất biến của quyết định 26; ghi vào tài liệu vận hành.

### 13.D. Quyết định sau đợt kiểm toán lần 4 (xử lý `AUDIT.md` SEC-007 và INFO-19)

32. **Chỉ coi là "client hủy kết nối" khi kết nối của client đã đóng thật (SEC-007):** quyết định 30 không được làm mất lỗi máy chủ. Bộ phân loại dùng chung phải thỏa **đồng thời** hai điều kiện thì mới coi một lỗi là do client hủy:
    - (a) lỗi thuộc **danh sách tường minh các mã lỗi kết nối/luồng** (`ECONNABORTED`, `ECONNRESET`, `EPIPE`, `ETIMEDOUT`, `ERR_STREAM_PREMATURE_CLOSE`, `ERR_STREAM_DESTROYED`, `ERR_STREAM_WRITE_AFTER_END`, `ERR_HTTP_REQUEST_TIMEOUT`); bỏ quy tắc chung "mọi lỗi có `syscall` là `write`". Mã lỗi hệ tệp/tài nguyên (`ENOSPC`, `EIO`, `EACCES`, `EMFILE`, `ENOENT`, `EISDIR`…) và lỗi không có mã **không bao giờ** là client hủy, kể cả khi client đã rời đi;
    - (b) **socket của yêu cầu đã bị hủy** tại thời điểm xử lý lỗi (trạng thái của socket TCP, không phải `req.destroyed` — cờ này đã bật sau khi đọc xong thân yêu cầu).

    Ngoại lệ duy nhất không cần điều kiện (a): lỗi `request.aborted` của bộ đọc thân yêu cầu (client ngắt khi đang gửi thân). Mọi lỗi còn lại đi đúng đường đã quy định: `AppError` giữ mã của nó, lỗi 4xx của framework là `400` (13.14), phần còn lại là `500 INTERNAL_ERROR` kèm log mức error (mục 8.13, quyết định 27) — **bất kể lỗi sinh ra ở tầng nào** (repository, Prisma/`pg`, hệ tệp, tệp tĩnh). Khi đã coi là client hủy: không gửi phản hồi, không ghi log từ mức warn trở lên (dòng `request aborted` mức info của bộ ghi log yêu cầu là đủ).
    **Bất biến kèm theo:** không nhánh xử lý lỗi nào được để yêu cầu treo. Mỗi nhánh phải kết thúc bằng một trong ba: phản hồi đã gửi xong, kết nối bị đóng, hoặc chuyển lỗi cho bộ xử lý lỗi chung. Áp dụng cả cho callback phục vụ `index.html`, kể cả khi header đã được gửi.
    **Đánh đổi được chấp nhận:** một lỗi máy chủ mang đúng mã kết nối ở (a) xảy ra trùng thời điểm client đã ngắt sẽ không có log mức error. Không gửi được phản hồi cho ai trong trường hợp này, người ngoài không tự tạo được tình huống, và theo đo đạc của `security-qa` thì mất kết nối thật tới PostgreSQL được bộ điều hợp chuyển thành mã Prisma (`P1001`, `P1017`) — không thuộc danh sách (a) nên vẫn được ghi log.
33. **Chấp nhận INFO-19:** một giá trị giả dài 1 ký tự từ dữ liệu thử của `security-qa` còn nằm trong lịch sử git (commit `b26441d`). Nó không phải bí mật và không xác thực được vào đâu; được kiểm soát ở mức test (danh sách giá trị giả đã biết + chốt chặn số lượng giá trị lịch sử). Không viết lại lịch sử git vì việc này, cùng nguyên tắc với quyết định 25.

### 13.E. Quyết định sau đợt kiểm toán lần 5 (`AUDIT.md` đạt `PASSED`; xử lý INFO-20)

34. **Sửa tận gốc INFO-20 thay vì chỉ dựa vào reverse proxy:** ở cách triển khai không dùng Docker, ứng dụng lắng nghe trên mọi giao diện mạng, nên việc "cổng ứng dụng chỉ mở trên loopback" chỉ đúng với Docker; không thể coi INFO-20 là không chạm tới được trong mọi cấu hình có trong tài liệu. Quy tắc: với đường phục vụ tệp tĩnh và `index.html` của SPA, một yêu cầu nối ống (pipelining) chỉ được bắt đầu xử lý — tức mở tệp — **khi phản hồi của chính nó đã tới lượt giữ kết nối**; nếu kết nối đóng trước lượt đó thì không mở tệp nào.
    - **Bất biến:** sau khi client ngắt kết nối, không còn mô tả tệp nào của thư mục tĩnh bị giữ lại, kể cả khi client nối ống nhiều yêu cầu, không đọc phản hồi rồi ngắt.
    - **Ràng buộc cài đặt:** không gắn thêm bộ lắng nghe lên socket theo từng yêu cầu (tránh cảnh báo vượt số bộ lắng nghe in ra stderr — thứ người chưa đăng nhập tự gây ra được); không sinh log từ mức error; không đổi hành vi của các route `/api`.
    - **Giới hạn hàng chờ (bổ sung sau khi Leader đo bản sửa đầu tiên):** số yêu cầu đang bị hoãn trên **một kết nối** không vượt một ngưỡng nhỏ cố định (16). Vượt ngưỡng thì **đóng kết nối**: không gửi phản hồi, không mở tệp, không log từ mức error. Lý do: yêu cầu bị hoãn không sinh dữ liệu trả về, nên cơ chế tự tạm dừng đọc của máy chủ HTTP (dựa trên lượng dữ liệu trả về đang chờ) không còn kích hoạt; nếu chỉ hoãn mà không giới hạn thì một kết nối duy nhất dồn được hàng trăm nghìn yêu cầu vào bộ nhớ. Số đo của Leader ngoài kho mã (một kết nối, 300.000 yêu cầu nối ống, không đọc, 4 giây): chỉ hoãn → máy chủ nhận hơn 100.000 yêu cầu, heap khoảng 630 MB; hoãn có ngưỡng 16 → heap khoảng 26 MB và kết nối bị đóng; sau khi ngắt, bộ nhớ trở về mức ban đầu ở cả hai trường hợp. Bộ đếm theo kết nối không được giữ tham chiếu mạnh tới socket (để không tự gây rò bộ nhớ).
    - **Không có lối đi vòng qua bộ hoãn (bổ sung sau kiểm toán lần 6):** đường dẫn bắt đầu bằng `/api` **không bao giờ** được phục vụ như tệp tĩnh, kể cả khi nó chứa `..` hoặc ký tự mã hóa (`%2F`…) mà thư viện phục vụ tệp sẽ phân giải về một tệp có thật (ví dụ `/api/../assets/<tệp>`); các yêu cầu này đi thẳng tới phần xử lý `/api` và nhận lỗi như mọi đường dẫn `/api` không tồn tại. Bộ hoãn, phần phục vụ tệp tĩnh và fallback SPA dùng **chung một phép thử tiền tố `/api`** (một hàm duy nhất), để theo cấu trúc mã thì mọi yêu cầu có thể mở tệp đều đã đi qua bộ hoãn. Trình duyệt tự chuẩn hóa `..` trước khi gửi nên không client hợp lệ nào bị ảnh hưởng.
    - **Không ảnh hưởng client hợp lệ:** trình duyệt và reverse proxy không dùng pipelining; client nối ống có đọc phản hồi vẫn nhận đủ, đúng thứ tự, miễn là không dồn quá ngưỡng trên.
    - Leader đã thử thiết kế này ngoài kho mã (20 kết nối × 10 yêu cầu nối ống cho mỗi đường `express.static` và `sendFile`, không đọc rồi ngắt): số mô tả tệp bị giữ từ 180 xuống 0; nối ống có đọc vẫn nhận đủ 5/5 phản hồi. Đây là căn cứ chọn hướng, không thay cho kiểm chứng của `security-qa` trên mã thật.
35. **Tài liệu triển khai không dùng Docker phải nói rõ ứng dụng lắng nghe trên mọi giao diện mạng:** chặn cổng ứng dụng bằng tường lửa (chỉ cho reverse proxy kết nối) là bước **bắt buộc**, không chỉ là một dòng trong danh sách kiểm tra. Lý do phải nêu: truy cập thẳng bỏ qua HTTPS, và khi `TRUST_PROXY` ≥ 1 thì client truy cập thẳng tự đặt được `X-Forwarded-For` để né giới hạn tần suất theo IP (khóa theo tài khoản vẫn có hiệu lực). Tùy chọn cấu hình địa chỉ lắng nghe cho ứng dụng (để mặc định chỉ nghe loopback khi không dùng Docker) đưa vào lộ trình, chưa làm ở bản này.
    - **Áp dụng cả cho Docker khi `APP_BIND_ADDRESS` không phải loopback (bổ sung sau kiểm toán lần 7, INFO-21):** khi reverse proxy nằm trên máy khác và cổng ứng dụng được công bố trên địa chỉ nội bộ, tài liệu phải yêu cầu tường lửa chỉ cho IP của reverse proxy kết nối tới cổng đó, với cùng hai lý do nêu trên. Tài liệu phải lưu ý rằng cổng do Docker công bố thường không chịu các quy tắc tường lửa thông thường của máy chủ (cần quy tắc dành riêng cho Docker hoặc tường lửa bên ngoài máy chủ), và ghi rõ phần này chưa được chạy thử vì môi trường phát triển không có Docker.
36. **Xử lý 5 điểm tinh chỉnh của lượt chốt kiểm toán cho mục tường lửa Docker (`docs/TRIEN_KHAI.md` mục 2.6):** vì đây là lớp bảo vệ bắt buộc khi cổng ứng dụng được công bố ngoài loopback, tài liệu phải đủ để người vận hành không mất lớp này mà không biết.
    - **Sửa trong tài liệu:** (a) nêu rõ các quy tắc ví dụ **không tự lưu qua khởi động lại** — phải có cách khôi phục sau khi máy khởi động lại (hoặc dùng tường lửa bên ngoài máy chủ) và phải kiểm tra lại sau mỗi lần khởi động lại; (b) giao diện mạng cần lọc là giao diện **nhận kết nối tới địa chỉ đã đặt ở `APP_BIND_ADDRESS`** (mạng nội bộ), không phải giao diện hướng Internet; quy tắc có chỉ định giao diện chỉ che đúng giao diện đó; (c) bước kiểm tra phải có cả hai chiều: máy không phải reverse proxy không kết nối được, máy reverse proxy vẫn kết nối được; dòng tương ứng trong danh sách kiểm tra mục 8 phải nói đúng điều này và trỏ tới mục 2.6.
    - **Chỉ ghi chú thận trọng, không khẳng định điều chưa kiểm chứng:** ví dụ giả định Docker chạy với quyền root và cơ chế lọc iptables mặc định; cấu hình khác thì phải tự đối chiếu với tài liệu của Docker. Khuyến nghị kiểm tra từ một máy khác rằng cổng ứng dụng không truy cập được **ngay cả khi để mặc định loopback**. Không đưa vào tài liệu dự án các nhận định về phiên bản Docker cụ thể khi chưa đối chiếu được với tài liệu của Docker (môi trường phát triển không có Docker và không truy cập được trang tài liệu đó).

## 14. Thử nghiệm bằng Docker trên GitHub Codespaces (sau khi PR đầu tiên đã gộp)

Người dùng muốn chạy thử hệ thống trước khi triển khai thật. Hướng Vercel đã bị loại: Vercel không chạy tiến trình Express thường trực, phải sửa kiến trúc và kiểm toán lại, mà lại không kiểm tra được phần Docker. Người dùng chọn **GitHub Codespaces** vì chạy đúng `docker compose` như máy chủ thật và miễn phí trong hạn mức.

37. **Bản thử dùng nguyên gói Docker hiện có; mã ứng dụng chỉ đổi đúng một điểm nêu ở quyết định 43.** `Dockerfile` và `docker-compose.yml` là thứ được thử; mọi lỗi lộ ra khi build/chạy thật được sửa tại chính các tệp đó (để bản triển khai thật hưởng cùng bản sửa), không vá riêng cho bản thử.
38. **Một script duy nhất dựng bản thử:** `scripts/thu-nghiem-docker.sh` (bash, chạy lại nhiều lần an toàn).
    - **Tạo `.env` khi chưa có; không bao giờ ghi đè `.env` đang có.** Giá trị bí mật (mật khẩu PostgreSQL, mật khẩu quản trị, mật khẩu tài khoản mẫu) sinh ngẫu nhiên từ nguồn ngẫu nhiên của hệ điều hành, đạt chính sách mật khẩu (mục 8), không chứa tên đăng nhập; mật khẩu PostgreSQL chỉ gồm chữ và số (an toàn trong chuỗi kết nối). Tệp `.env` đặt quyền `600`, không bao giờ được commit (đã có trong `.gitignore`).
    - **Nhận biết môi trường:** trong Codespaces (`CODESPACE_NAME` và `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` có giá trị) → `APP_ORIGIN` là danh sách ba origin theo quyết định 43 (địa chỉ chuyển tiếp `https://<CODESPACE_NAME>-<cổng>.<miền chuyển tiếp>` đứng đầu), `TRUST_PROXY=1`, `COOKIE_SECURE=true`. Ngoài Codespaces (máy Linux có Docker, truy cập thẳng trên chính máy đó) → `APP_ORIGIN=http://localhost:<cổng>`, `TRUST_PROXY=0`, `COOKIE_SECURE=false`. Cổng lấy từ `APP_PORT` (mặc định 3000). `APP_BIND_ADDRESS` luôn để mặc định loopback.
    - **Trình tự:** kiểm tra có `docker` và `docker compose` → tạo `.env` (nếu cần) → `docker compose up -d --build` → chờ ứng dụng trả lời `/api/healthz` (có giới hạn thời gian, hết giờ thì in hướng dẫn xem log và thoát mã lỗi) → nạp dữ liệu ban đầu bằng `docker compose run --rm migrate npm run db:seed` → in địa chỉ truy cập và tài khoản.
    - **Dữ liệu mẫu:** bản thử bật `SEED_DEMO_DATA=true` và `SEED_DEMO_ALLOW_PRODUCTION=true` (ứng dụng trong Compose chạy `NODE_ENV=production`). Hai cờ này chỉ được đặt trong `.env` do script sinh, kèm chú thích "chỉ dùng cho bản thử"; tài liệu phải cảnh báo không dùng lại `.env` của bản thử cho hệ thống thật.
    - **Hiển thị mật khẩu:** script in tên đăng nhập và mật khẩu **một lần**, chỉ khi chính lượt chạy đó vừa sinh `.env` **và** đầu ra là terminal (không in khi đầu ra bị chuyển hướng vào tệp/ống). Các lượt chạy sau chỉ nhắc xem trong `.env`. Tài khoản quản trị buộc đổi mật khẩu ở lần đăng nhập đầu (cơ chế sẵn có).
    - **Không được làm:** không in chuỗi kết nối CSDL; không `set -x`; không ghi bí mật vào tệp nào khác ngoài `.env`; không xóa volume dữ liệu; không tự đổi chế độ hiển thị cổng sang công khai.
39. **Không thêm `.devcontainer/` ở bản này.** Codespaces dùng image mặc định (đã có Docker). Thêm cấu hình dev container là thêm một phần không kiểm chứng được từ môi trường phát triển; chỉ bổ sung khi lần thử thật cho thấy cần.
40. **Cổng ứng dụng giữ trên loopback, truy cập qua chuyển tiếp cổng của Codespaces (mặc định riêng tư — chỉ tài khoản GitHub của người tạo).** Tài liệu phải nói: để riêng tư là mặc định nên giữ; nếu đổi sang công khai cho người khác xem thì bất kỳ ai có đường link đều tới được trang đăng nhập, nên chỉ dùng dữ liệu mẫu và đổi lại riêng tư khi xong. Không nhập số liệu thật vào bản thử.
41. **Phạm vi thư mục:** `scripts/` thuộc `ops-docs`. Hướng dẫn nằm ở `docs/THU_NGHIEM_CODESPACES.md` (ops-docs), viết cho người không chuyên: bấm gì, gõ lệnh nào, thấy gì là đúng, lỗi thường gặp, cách dừng/xóa Codespace để không hao hạn mức. Sửa `Dockerfile`/`docker-compose.yml`/`.dockerignore` (nếu cần) do `ops-docs`; sửa `package.json` hay mã máy chủ (nếu cần) do `backend`.
42. **Kiểm chứng:** môi trường phát triển nay đã có Docker, nên Leader build và chạy thật gói Docker cùng script ở chế độ "ngoài Codespaces" trước khi bàn giao. Những gì **không** kiểm chứng được từ đây phải ghi rõ trong tài liệu và báo cáo: bản thân lớp chuyển tiếp cổng của Codespaces (header `Origin`/`X-Forwarded-*` mà nó gửi tới ứng dụng, việc tự phát hiện cổng), và hạn mức miễn phí thực tế của tài khoản.
    - **Kết quả kiểm chứng của Leader (17/12/2026, Docker 29, Compose v5, mã ở `03a4006`):** dùng `Dockerfile`/`docker-compose.yml` nguyên bản, chỉ thêm một lớp phụ trợ nằm ngoài kho mã để đi qua proxy mạng của môi trường phát triển. Hai image build được (không dùng cache: 67 giây trên máy 4 lõi); `db` healthy → `migrate` thoát 0 → `app` healthy; container `app` chạy user `node`, hệ tệp gốc chỉ đọc, không còn capability, cổng chỉ mở ở `127.0.0.1`; dữ liệu còn nguyên sau `down`/`up`. Script chạy trên bản sao sạch của nhánh ở cả hai chế độ (ngoài Codespaces và giả lập biến môi trường của Codespaces) đều thoát 0, `.env` quyền 600, chạy lại không đổi `.env`, mật khẩu chỉ in ở lần đầu khi có terminal. Đăng nhập bằng trình duyệt qua một proxy TLS giả lập lớp chuyển tiếp ở ba khả năng về `Origin` (giữ nguyên; đổi thành `https://localhost:<cổng>`; đổi thành `http://localhost:<cổng>`): mỗi khả năng đạt 5/5 bước (đăng nhập, cờ cookie, thao tác ghi có CSRF, đổi mật khẩu bắt buộc, chặn yêu cầu `cross-site`). Quy trình chẩn đoán của quyết định 44 được làm thử đúng theo tài liệu: `Origin` ngoài danh sách → 403 và có dòng log nêu giá trị; thêm giá trị đó vào `APP_ORIGIN` → hết 403; phần tử sai định dạng → ứng dụng từ chối khởi động và nêu vị trí phần tử. **Vẫn chưa kiểm chứng:** chạy trên GitHub Codespaces thật.
43. **`APP_ORIGIN` nhận một danh sách origin (bổ sung sau khi Leader tra cứu hành vi của Codespaces).** Nhiều báo cáo công khai mô tả lớp chuyển tiếp cổng của Codespaces **viết lại header `Origin`** của yêu cầu thành dạng `localhost:<cổng>` trước khi tới ứng dụng (một báo cáo ghi rõ giá trị `https://localhost:3000`); GitHub không có tài liệu chính thức về việc này. Với phép kiểm tra hiện có (`Origin` phải bằng đúng `APP_ORIGIN`), đăng nhập trong Codespaces sẽ bị từ chối. Giá trị chính xác không kiểm chứng được từ môi trường phát triển, nên chấp nhận cả ba khả năng thay vì đoán một:
    - **Cấu hình:** `APP_ORIGIN` là danh sách origin phân tách bằng dấu phẩy (cho phép khoảng trắng quanh dấu phẩy). Mỗi phần tử phải là origin chính xác: `http://` hoặc `https://`, tên máy, cổng tùy chọn; **không** đường dẫn, không dấu `/` cuối, không truy vấn, không thông tin đăng nhập, không ký tự đại diện. Tối đa 5 phần tử, loại trùng. Sai định dạng → ứng dụng **từ chối khởi động** với thông báo nêu **vị trí** phần tử sai và dạng đúng, nhưng không in lại giá trị (giữ nguyên tắc sẵn có: thông báo lỗi cấu hình không lặp lại giá trị của biến). Nhờ vậy không còn tình trạng cấu hình sai mà chỉ lộ ra bằng lỗi 403 lúc đăng nhập. Một giá trị đơn như trước vẫn hợp lệ, nên triển khai thật không đổi.
    - **Giao kèo trong mã:** `env.APP_ORIGINS: readonly string[]` (danh sách đã kiểm tra); `env.APP_ORIGIN` giữ lại và bằng phần tử đầu tiên (origin chính).
    - **Kiểm tra:** header `Origin` (nếu có) phải **bằng đúng một phần tử** của danh sách (so sánh chuỗi chính xác, không chuẩn hóa, không khớp tiền tố). Quy tắc `Sec-Fetch-Site` giữ nguyên; ngoại lệ `same-site` cũng dùng phép "thuộc danh sách".
    - **Cảnh báo vận hành:** khi danh sách có hơn một phần tử, ghi một dòng log mức warn lúc khởi động (nêu số lượng và các origin; origin không phải bí mật). Triển khai thật dùng đúng một origin — `.env.example` và `docs/TRIEN_KHAI.md` phải nói rõ.
    - **Bản thử Codespaces đặt ba origin:** địa chỉ chuyển tiếp công khai, `https://localhost:<cổng>`, `http://localhost:<cổng>`.
    - **Đánh đổi được chấp nhận, chỉ cho bản thử với dữ liệu mẫu:** nếu lớp chuyển tiếp viết lại `Origin` cho mọi yêu cầu thì phép kiểm tra `Origin` không còn phân biệt được trang lạ. Các lớp còn lại vẫn có hiệu lực: `Sec-Fetch-Site` (trình duyệt hiện đại tự gửi; ứng dụng chặn `cross-site`), cookie phiên `SameSite=Strict`, CSRF token theo phiên cho mọi thao tác thay đổi dữ liệu, và bắt buộc `Content-Type: application/json` cho đăng nhập (trang lạ không gửi được nếu không qua preflight CORS, mà ứng dụng không cấp CORS).
    - **Phân công:** `src/models/env.ts` và dòng cảnh báo trong `src/api/server.ts` do `backend`; `src/auth/middleware.ts` do `core-lead`; script và tài liệu do `ops-docs`; test do `security-qa`.
    - Nguồn tra cứu: https://github.com/vercel/next.js/issues/58019 , https://discuss.rubyonrails.org/t/project-doesnt-run-in-github-codespaces/84046 , https://community.n8n.io/t/origin-header-mismatch-in-github-codespaces-docker-in-docker-with-up-to-now-n8n-latest-version-1-104-2/161212
44. **Ghi log chẩn đoán khi yêu cầu bị từ chối do kiểm tra nguồn gốc.** Log yêu cầu hiện chỉ có method, đường dẫn và mã trạng thái (mục 8.11), nên khi đăng nhập bị 403 vì `Origin` lạ thì không biết ứng dụng đã nhận giá trị nào — trong Codespaces đây chính là điều chưa kiểm chứng được (quyết định 43). Quy tắc:
    - Khi phép kiểm tra nguồn gốc (hàm dùng chung cho đăng nhập và mọi thao tác thay đổi dữ liệu) từ chối một yêu cầu, ghi **một** dòng log mức warn qua bộ ghi log của chính yêu cầu đó, thông điệp cố định `Từ chối yêu cầu: không qua kiểm tra nguồn gốc`, kèm đúng ba trường: `origin` (giá trị header `Origin` nhận được, cắt còn tối đa 200 ký tự; `null` nếu không có), `secFetchSite` (giá trị header `Sec-Fetch-Site`, cắt còn tối đa 40 ký tự; `null` nếu không có), `reason` (`origin-not-allowed` hoặc `cross-site`). "Đúng ba trường" là phần middleware tự thêm; dòng log vẫn mang ngữ cảnh mà bộ ghi log của yêu cầu vốn gắn sẵn theo mục 8.11 (mã yêu cầu, method, đường dẫn, địa chỉ nguồn).
    - **Không** ghi cookie, token, thân yêu cầu hay header nào khác. Giá trị do client gửi nên chỉ được đưa vào dưới dạng trường có cấu trúc (bộ ghi log tự thoát ký tự), không nối vào thông điệp. Không có bộ ghi log trên yêu cầu (ví dụ gọi middleware trực tiếp trong test) thì bỏ qua, không lỗi.
    - Không đổi mã lỗi, mã trạng thái hay nội dung phản hồi (vẫn `403 CSRF_INVALID`, không tiết lộ lý do cho client). Lượng log tăng thêm bị chặn bởi giới hạn tần suất chung của `/api`.
    - Tài liệu thử nghiệm dùng dòng log này làm bước chẩn đoán: nếu đăng nhập vẫn 403, xem trường `origin` trong log rồi thêm đúng giá trị đó vào `APP_ORIGIN`.
    - **Phân công:** `src/auth/middleware.ts` do `core-lead`; tài liệu do `ops-docs`; test do `security-qa`.
45. **Xử lý kết quả kiểm toán lần 8 (`AUDIT.md` mục 0: SEC-008, INFO-22, INFO-23, INFO-24 và điểm cần kiểm chứng).** Các điều dưới đây bổ sung và, ở chỗ khác nhau, thay cho câu chữ của quyết định 38, 43, 44.
    - **(a) SEC-008 — siết định dạng phần tử `APP_ORIGIN` (`backend`, `src/models/env.ts`).** Ngoài các điều kiện của quyết định 43, **tên máy** của mỗi phần tử phải là một trong hai dạng: (i) tên DNS viết thường gồm các nhãn `a-z`, `0-9`, `-` cách nhau bằng dấu chấm, mỗi nhãn 1–63 ký tự, không bắt đầu hay kết thúc bằng `-`, không nhãn rỗng (dạng này bao gồm cả IPv4 và nhãn punycode `xn--`); hoặc (ii) địa chỉ IPv6 trong ngoặc vuông mà bộ phân tích URL chấp nhận. Mọi dạng khác (`*`, `{`, `}`, `_`, nhãn rỗng `a..b`, nhãn bắt đầu bằng `-`, …) → từ chối khởi động với cùng dạng thông báo "phần tử thứ N", không in lại giá trị.
    - **(b) INFO-24 — bỏ ngoại lệ `same-site` khi có hơn một origin (`core-lead`, `src/auth/middleware.ts`).** Lý do: `app.github.dev` không nằm trong danh sách hậu tố công khai, nên trang ở một Codespace khác là *cùng site* với bản thử; nếu lớp chuyển tiếp viết lại `Origin` thành `localhost` (giả thuyết của quyết định 43) thì tổ hợp "`same-site` + `Origin` thuộc danh sách" lọt qua phép kiểm tra nguồn gốc. Yêu cầu hợp lệ của chính ứng dụng luôn mang `same-origin` nên không cần ngoại lệ này. Quy tắc mới: khi `env.APP_ORIGINS` có **hơn một** phần tử, `Sec-Fetch-Site: same-site` luôn bị từ chối (`reason: cross-site`), bất kể `Origin`. Khi danh sách có **đúng một** phần tử (cấu hình triển khai thật), hành vi giữ nguyên như trước, không đổi. Phần còn lại của đánh đổi (yêu cầu không có `Sec-Fetch-Site` mà `Origin` đã bị viết lại) vẫn được chấp nhận cho bản thử như quyết định 43; tài liệu phải nói đúng điều này, không viết rằng `SameSite=Strict` hay `Sec-Fetch-Site` bảo vệ được trước trang cùng site.
    - **(c) INFO-22 — script kiểm tra biến môi trường trước khi dùng (`ops-docs`, `scripts/thu-nghiem-docker.sh`).** Ngay đầu script, trước mọi bước khác: `THU_NGHIEM_HEALTH_TIMEOUT` (nếu đặt) phải khớp `^[1-9][0-9]{0,3}$`; `APP_PORT` (nếu đặt) phải khớp `^[1-9][0-9]{0,4}$` và nằm trong khoảng script đang cho phép; ở chế độ Codespaces, `CODESPACE_NAME` phải khớp `^[a-z0-9][a-z0-9-]{0,99}$` và `GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN` phải khớp `^[a-z0-9]([a-z0-9.-]{0,251}[a-z0-9])?$`. Sai → dừng với mã 1, nêu **tên biến**, không in lại giá trị; không giá trị nào chưa kiểm tra được đi vào biểu thức số học hay được ghi vào `.env`. Kèm theo: nếu `.env` có sẵn đang ở quyền rộng hơn 600 thì script đặt lại 600 (không đổi nội dung) và báo một dòng.
    - **(d) INFO-23 — điều kiện khi thêm origin lấy từ log (`ops-docs`, tài liệu).** Chỉ thêm giá trị `origin` đọc được từ log vào `APP_ORIGIN` khi nó là địa chỉ của chính bản thử (địa chỉ đang mở trên trình duyệt) hoặc có dạng `http(s)://localhost:<cổng>`. Tên miền lạ thì **không** thêm: khi cổng ở chế độ công khai, người ngoài gửi `Origin` tùy ý cũng tạo ra dòng log như vậy.
    - **(e) Lệnh xóa dữ liệu thử khi không còn `.env` (`ops-docs`, script và tài liệu).** Leader đã thử bằng Docker thật: `docker compose down -v` trong thư mục kho mã **thất bại** khi không có `.env` (Compose dừng vì thiếu biến bắt buộc, không xóa gì). Lệnh chạy được là gọi theo tên project từ ngoài thư mục kho mã: `(cd / && docker compose -p bnc down -v)` — đã thử: gỡ container, volume `bnc_db_data` và mạng, thoát mã 0. Script và tài liệu phải dùng lệnh này cho đúng tình huống "còn dữ liệu cũ mà không có `.env`" (script dùng tên project thực tế của nó); các chỗ khác (`.env` còn) giữ `docker compose down -v`.
    - **(f) Khuyến nghị nhỏ của lần 8 (`ops-docs`):** sửa câu "Phải là URL đầy đủ" trong `README.md`; ghi ngày tra cứu cho các thông tin lấy từ tài liệu GitHub (cổng công khai, hạn mức); cảnh báo SC2207 xử lý nếu gọn.
    - **Sau khi sửa:** Leader chạy lại toàn bộ lệnh kiểm tra và Docker thật; `security-qa` cập nhật test theo (b), (c) và kiểm toán lại.
    - **Bổ sung khi cài đặt (Leader chấp nhận):** script cũng kiểm tra `COMPOSE_PROJECT_NAME` (nếu đặt) trước khi dùng, vì giá trị này được in thành lệnh trong thông báo ở (e).
    - **Kết quả kiểm chứng của Leader bằng Docker thật sau khi sửa (17/12/2026, mã ở `537e317`, bản sao sạch của nhánh, chế độ giả lập Codespaces với ba origin):** (a) thêm phần tử `https://*.app.github.dev` vào `APP_ORIGIN` → container `app` từ chối khởi động, log nêu "phần tử thứ 4", không in giá trị; (b) `same-site` + `Origin` thuộc danh sách → 403, log `reason: cross-site`; `same-origin` + `Origin` thuộc danh sách → qua lớp nguồn gốc; đăng nhập bằng trình duyệt qua lớp chuyển tiếp giả lập ở ba khả năng `Origin` vẫn đạt 5/5 mỗi khả năng; (c) `THU_NGHIEM_HEALTH_TIMEOUT=abc`, `APP_PORT=08`, `CODESPACE_NAME` có chữ hoa → script dừng mã 1 trước mọi bước, không tạo `.env`; `.env` quyền 644 có sẵn → 600, nội dung không đổi, không in mật khẩu; (e) mất `.env` còn volume → script dừng và in đúng lệnh `(cd / && docker compose -p bnc down -v)`; chạy nguyên lệnh đó thoát 0, gỡ sạch container/volume/mạng; chạy lại script từ đầu thành công (27 giây, có cache).
