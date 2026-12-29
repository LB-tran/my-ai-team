# KIẾN TRÚC: HỆ THỐNG THEO DÕI NQ 04 VÀ CTr 27 (thư mục `nq04/`)

**Đơn vị sử dụng:** Ban Nội chính Tỉnh ủy Thanh Hóa.
**Tài liệu này là nguồn sự thật duy nhất về kỹ thuật** cho mọi sub-agent. Chỉ Leader được sửa. Thấy mâu thuẫn hoặc thiếu thì **báo lại Leader**, không tự đổi thiết kế.
**Nguồn nghiệp vụ:** file đặc tả của Ban (bản cập nhật lần 3, ngày 28/12/2026). File đặc tả không nằm trong kho mã; Leader đưa đường dẫn khi giao việc. Đặc tả và tài liệu này lệch nhau thì báo Leader.
**Quy ước giao diện:** `nq04/GIAO-DIEN.md` (phương án "Trống đồng" người dùng đã chọn).

Bản này mô tả **đợt 1** theo mục 15 của đặc tả: cài đặt, đăng nhập, bốn quyền, nhập đơn vị từ Excel, nhật ký. Các đợt sau bổ sung vào chính file này.

---

## 1. Phạm vi

### 1.1. Đợt 1 làm gì

1. Cài đặt: tạo cơ sở dữ liệu, tạo đúng một tài khoản `quantri`, người cài gõ mật khẩu ngay trên máy (đặc tả 3.3.1).
2. Đăng nhập một cổng, hai ô; khóa 15 phút sau 5 lần sai; bắt buộc đổi mật khẩu lần đầu; tự hết phiên sau 30 phút không thao tác (đặc tả 3.2, 3.3).
3. Bốn quyền: Đơn vị, Thẩm định, Lãnh đạo, Quản trị (đặc tả 3.1). Mọi yêu cầu kiểm quyền ở máy chủ.
4. Quản trị: nhập danh sách đơn vị từ Excel có bước xem trước; cấp tài khoản của Ban; khóa, mở khóa; đặt lại mật khẩu; tải một lần danh sách giao tài khoản (đặc tả 3.3).
5. Nhật ký thao tác, không ai xóa hay sửa được (đặc tả mục 12).
6. Dữ liệu mẫu cho bản dùng thử và dải "Số liệu minh họa" (đặc tả mục 14).

**Đạt khi (đặc tả mục 15):** nhập được file 192 tài khoản; đơn vị A không mở được dữ liệu của đơn vị B kể cả khi gõ thẳng địa chỉ; sai 5 lần bị khóa 15 phút.

### 1.2. Chưa làm ở đợt 1

Nhiệm vụ, số liệu nền, báo cáo quý, dự án và nhà đất, tổng hợp, xuất Excel và Word, quản trị danh mục, lệnh sao lưu (các đợt 2 đến 6). Trang "Việc của đơn vị" và "Tổng quan" ở đợt 1 chỉ là trang chờ, ghi rõ phần nào sẽ có ở đợt nào. Không làm những thứ ở mục 16 của đặc tả.

### 1.3. Quyết định nền của Leader

| Quyết định | Lý do |
|---|---|
| Hệ thống NQ04 nằm riêng trong `nq04/`, là một gói Node độc lập. **Không sửa, không import** bất cứ thứ gì của hệ thống cũ ở gốc kho (`/src`, `/app`, `/prisma`, `/tests`, `/ARCHITECTURE.md`, `/AUDIT.md`...). | Hệ thống cũ là sản phẩm khác (báo cáo số liệu nội chính chung). Người dùng chưa quyết quan hệ giữa hai hệ thống; làm riêng thì không phá gì. |
| Công nghệ: Express 5 + React 19 (Vite) + Prisma 7 + **SQLite**, thay cho Next.js mà đặc tả mục 13 đề xuất. | Đặc tả cho phép chọn khác nếu nêu lý do: (1) phạm vi thư mục của các sub-agent khớp sẵn với bố cục này; (2) phần xác thực, phiên, CSRF, khóa tài khoản, xử lý lỗi của hệ thống cũ đã qua 7 lượt kiểm toán, được **chép sang và sửa cho hợp** thay vì viết lại; (3) vẫn đúng yêu cầu của mục 13: máy chủ và cơ sở dữ liệu thật, TypeScript, SQLite qua ORM, chuyển được sang PostgreSQL, một lệnh khởi động. |
| Được chép mã từ hệ thống cũ làm điểm xuất phát: `/src/auth/*`, `/src/core/errors.ts`, `/src/api/app.ts`, `/src/api/middleware/*`, `/src/models/env.ts`, `/src/models/schemas/validate.ts`, `/app/lib/api-client.ts`, `/app/lib/auth-context.tsx`, `/app/lib/safe-redirect.ts`, `/tests/helpers/*`. Chép xong phải đổi tên theo mục 2.2 và bỏ phần không dùng. | Giữ các tính chất bảo mật đã được kiểm chứng (mục 9). |
| Leader đã chạy thử ngoài kho mã: Prisma 7.10.1 + `@prisma/adapter-better-sqlite3` + `better-sqlite3` + `@node-rs/argon2` trên Node 22, ESM: tạo migration, enum, Json, khóa ngoại (`PRAGMA foreign_keys` = 1), `updateMany` có điều kiện đều chạy. `read-excel-file` 9.x đọc đúng tệp danh sách thật (196 dòng kể cả tiêu đề) bằng `readSheet(buffer, 'Danh sách đơn vị')`. | Căn cứ chọn thư viện. `prisma migrate dev` của Prisma 7 **không** tự chạy `prisma generate`; phải gọi riêng. |

---

## 2. Công nghệ và quy ước đặt tên

### 2.1. Công nghệ

| Lớp | Lựa chọn | Ghi chú |
|---|---|---|
| Runtime | Node.js 22 LTS, từ bản 22.16 trở lên (`engines` và bốn tệp `.bat` kiểm mức này; lớp canh bộ nhớ của bộ đọc Excel cần hàm có từ 22.16), TypeScript ~5.9 (strict), ESM (`"type": "module"`) | Một gói, một tiến trình |
| API | Express 5, zod 4, helmet, express-rate-limit, cookie-parser, pino + pino-http | REST JSON dưới `/api` |
| CSDL | SQLite qua Prisma ~7.10 (`prisma-client`, output `prisma/generated`) + `@prisma/adapter-better-sqlite3` + `better-sqlite3` | Không dùng tính năng riêng của SQLite trong mã ứng dụng, để sau chuyển PostgreSQL chỉ đổi `provider` và tạo lại migration. Ngoại lệ duy nhất: trigger bảo vệ nhật ký (mục 5.3) |
| Mật khẩu | `@node-rs/argon2` (argon2id) | |
| Đọc Excel | `read-excel-file` (bản `/node`) | **Không dùng** `xlsx`, `exceljs` |
| Ghi Word | `docx` | Phiếu giao tài khoản (mục 6.6). Đợt 5 dùng lại để xuất báo cáo |
| Giao diện | React 19, Vite, React Router, TanStack Query 5, react-hook-form + zod | SPA, Vite root = `nq04/app`. **CSS thuần** theo `GIAO-DIEN.md`, không Tailwind |
| Phông | Tệp `.woff2` chép từ `thiet-ke-nq04/phuong-an-1/phong-chu/` vào `nq04/src/styles/phong-chu/` | Cấm CDN ngoài |
| Kiểm thử | Vitest + Supertest; `write-excel-file` (chỉ dev) để sinh tệp Excel thử | Mỗi file test dùng một CSDL SQLite tạm riêng |

`prisma` (CLI) là **devDependency**. `npm audit --omit=dev` không được còn lỗ hổng mức high hoặc critical; cần `overrides` thì `backend` thêm và ghi lý do trong báo cáo.

### 2.2. Đặt tên

- **Khái niệm nghiệp vụ viết tiếng Việt không dấu**, đúng tên bảng ở mục 13 đặc tả: bảng `don_vi`, `tai_khoan`, `nhat_ky`; model Prisma `DonVi`, `TaiKhoan`, `NhatKy`; trường camelCase (`tenDangNhap`, `matKhauBam`); khóa JSON của API cũng camelCase tiếng Việt không dấu.
- **Hạ tầng kỹ thuật giữ tiếng Anh**: `createApp`, `errorHandler`, `requireAuth`, mã lỗi (`VALIDATION_ERROR`...), tên biến môi trường kỹ thuật (`PORT`, `DATABASE_URL`).
- Đường dẫn trang và API: tiếng Việt không dấu, nối bằng gạch ngang (`/quan-tri/tai-khoan`). Riêng nhóm `/api/auth/*` giữ tên tiếng Anh như hệ thống cũ.
- Mọi chữ người dùng nhìn thấy: tiếng Việt có dấu; ngày `dd/mm/yyyy`; số `1.234,5`.
- Tên tệp mã: chữ thường, nối gạch ngang (`nhap-danh-sach-service.ts`).

---

## 3. Thư mục và quyền sở hữu

Mọi đường dẫn dưới đây tính từ `nq04/`. Phạm vi ghi trong định nghĩa của từng sub-agent (`/src/api`, `/app`...) được hiểu là **bên trong `nq04/`**.

```
nq04/
├── ARCHITECTURE.md                         Leader
├── AUDIT.md                                security-qa
├── GIAO-DIEN.md                            ui-layout
├── README.md, docs/*.md, .env.example      ops-docs
├── cai-dat.bat, chay.bat, nap-du-lieu-mau.bat, dat-lai-quan-tri.bat   backend  (tệp chạy cho Windows, đi cùng `scripts/`)
├── mocks/                                  ops-docs   (mục 11)
├── package.json, package-lock.json, tsconfig.json, prisma.config.ts, .gitignore   backend
├── prisma/                                 backend    schema.prisma, migrations/, generated/ (không commit)
├── scripts/                                backend    lệnh chạy trên máy chủ (mục 10.2)
├── app/                                    frontend   Vite root: index.html, vite.config.ts, main.tsx, router.tsx, lib/
├── src/
│   ├── core/                               core-lead  logic thuần: không import node:*, không CSDL
│   ├── auth/                               core-lead  mật khẩu, phiên, CSRF, khóa, middleware
│   ├── services/                           core-lead  nhật ký, nhập danh sách, phiếu giao, dữ liệu mẫu
│   ├── models/                             backend    db.ts, env.ts, schemas/ (zod), repositories/
│   ├── controllers/                        backend
│   ├── api/                                backend    app.ts, server.ts, routes/, middleware/
│   ├── styles/                             ui-layout  CSS và phông
│   ├── components/ui/                      ui-layout  thành phần trình bày thuần
│   ├── components/<khác>/                  frontend   thành phần có logic
│   ├── pages/                              frontend
│   └── hooks/                              frontend
├── tests/                                  security-qa
└── du-lieu/                                (sinh khi chạy, không commit) nq04.db
```

### Quy tắc chung cho mọi sub-agent

1. **Chỉ ghi trong phạm vi của mình** theo bảng trên, và chỉ bên trong `nq04/`. Không sửa gì ngoài `nq04/`. Được đọc mã hệ thống cũ ở gốc kho để tham khảo.
2. **Chỉ `backend` sửa `package.json`** và chạy `npm install <gói>` (đứng trong `nq04/`). Thiếu thư viện thì báo Leader.
3. **Không chạy `git add`, `git commit`, `git push`.** Leader quản lý git.
4. Không ghi mật khẩu, khóa bí mật vào mã nguồn, tệp cấu hình mẫu, tài liệu, dữ liệu mẫu, tệp test được theo dõi. Không in mật khẩu ra log.
5. **Không đưa dữ liệu thật vào kho mã**: không tên xã, phường, sở có thật; không tên đăng nhập thật; không chép file Excel của Ban. Ví dụ và dữ liệu thử chỉ dùng tên mẫu ("Xã Mẫu 01", `xa_mau01`).
6. Alias import: `@/*` → `src/*`, `@app/*` → `app/*`. Mã máy chủ không import từ `app/`, `src/components`, `src/pages`, `src/hooks`, `src/styles`. Mã trình duyệt không import từ `src/auth`, `src/services`, `src/models`, `src/controllers`, `src/api`; được import **kiểu và hằng thuần** từ `src/core`.
7. `tsconfig.json` bật `strict`, `isolatedModules`, `verbatimModuleSyntax`: dùng `import type` cho kiểu.
8. Trước khi báo xong: chạy `npm run typecheck`, sửa hết lỗi trong phạm vi của mình; lỗi ở phạm vi người khác thì liệt kê trong báo cáo.
9. Không thêm, bớt, đổi tên quyền, trạng thái, quy tắc của đặc tả. Chỗ đặc tả thiếu hoặc mâu thuẫn: nêu trong báo cáo, không tự đoán.

---

## 4. Vai trò và quyền

Bốn quyền (đặc tả 3.1), mã trong hệ thống: `DON_VI`, `THAM_DINH`, `LANH_DAO`, `QUAN_TRI`. Tên hiển thị: "Đơn vị", "Thẩm định", "Lãnh đạo", "Quản trị".

Ma trận quyền hạn của đợt 1 (`src/core/permissions.ts`):

| Quyền hạn | DON_VI | THAM_DINH | LANH_DAO | QUAN_TRI |
|---|---|---|---|---|
| `don_vi.xem_cua_minh`: xem hồ sơ đơn vị mình | có | – | – | – |
| `don_vi.xem_tat_ca`: xem danh sách và hồ sơ mọi đơn vị | không | có | có | có |
| `tai_khoan.quan_ly`: xem, cấp, khóa, mở khóa, đặt lại mật khẩu | không | không | không | có |
| `nhap_danh_sach.thuc_hien`: nhập danh sách từ Excel | không | không | không | có |
| `nhat_ky.xem` | không | không | không | có |
| `du_lieu_mau.xoa` | không | không | không | có |

- Tài khoản `DON_VI` gắn đúng một đơn vị; mỗi đơn vị đúng một tài khoản. Tài khoản của Ban (`THAM_DINH`, `LANH_DAO`, `QUAN_TRI`) không gắn đơn vị, bắt buộc có họ tên.
- Đơn vị gõ thẳng địa chỉ hồ sơ của đơn vị khác: máy chủ trả `404 NOT_FOUND` (không trả 403, để không lộ đơn vị đó có tồn tại).
- Không tin `quyen`, `donViId` gửi từ trình duyệt. Mỗi yêu cầu nạp lại tài khoản từ CSDL.
- Trang sau đăng nhập (đặc tả 3.2): `DON_VI` → `/viec-cua-don-vi`; `THAM_DINH`, `LANH_DAO` → `/tong-quan`; `QUAN_TRI` → `/quan-tri`.
- Ràng buộc an toàn: quản trị không tự khóa mình; không khóa được tài khoản `QUAN_TRI` đang hoạt động cuối cùng; không tự đặt lại mật khẩu của mình bằng chức năng quản trị (dùng "Đổi mật khẩu").

---

## 5. Mô hình dữ liệu (Prisma, SQLite)

### 5.1. Bảng của đợt 1

```prisma
generator client {
  provider = "prisma-client"
  output   = "./generated"
}
datasource db {
  provider = "sqlite"
}

enum LoaiDonVi   { XA_PHUONG  SO_NGANH  CO_QUAN_RIENG }
enum BieuSoRieng { CONG_AN  VIEN_KIEM_SAT  TOA_AN }
enum Quyen       { DON_VI  THAM_DINH  LANH_DAO  QUAN_TRI }

model DonVi {
  id           Int          @id @default(autoincrement())
  ten          String       @unique          // đã chuẩn hóa (mục 6.1)
  tenKhongDau  String                         // chữ thường, bỏ dấu; để tìm kiếm
  loai         LoaiDonVi
  mucViecRieng String?                        // "IV.7,IV.1"; null nếu không có
  bieuSoRieng  BieuSoRieng?
  laMau        Boolean      @default(false)
  taoLuc       DateTime     @default(now())
  capNhatLuc   DateTime     @updatedAt
  taiKhoan     TaiKhoan?
  @@index([loai, tenKhongDau])
  @@map("don_vi")
}

model TaiKhoan {
  id              Int       @id @default(autoincrement())
  tenDangNhap     String    @unique           // chữ thường (mục 6.1)
  matKhauBam      String
  quyen           Quyen
  donViId         Int?      @unique
  donVi           DonVi?    @relation(fields: [donViId], references: [id], onDelete: Restrict)
  hoTen           String?
  phaiDoiMatKhau  Boolean   @default(true)
  biKhoa          Boolean   @default(false)   // quản trị khóa
  soLanSai        Int       @default(0)
  khoaDen         DateTime?                   // tạm khóa do nhập sai
  dangNhapCuoiLuc DateTime?
  doiMatKhauLuc   DateTime?
  laMau           Boolean   @default(false)
  taoBoiId        Int?
  taoLuc          DateTime  @default(now())
  capNhatLuc      DateTime  @updatedAt
  phien           PhienDangNhap[]
  @@index([quyen])
  @@map("tai_khoan")
}

model PhienDangNhap {
  id              String   @id                // ngẫu nhiên
  taiKhoanId      Int
  taiKhoan        TaiKhoan @relation(fields: [taiKhoanId], references: [id], onDelete: Cascade)
  tokenBam        String   @unique            // SHA-256 của token; không lưu token
  csrfToken       String
  taoLuc          DateTime @default(now())
  hoatDongCuoiLuc DateTime
  hetHanLuc       DateTime                    // hết hạn tuyệt đối
  @@index([taiKhoanId])
  @@map("phien_dang_nhap")
}

model NhatKy {
  id          Int      @id @default(autoincrement())
  thoiDiem    DateTime @default(now())
  taiKhoanId  Int?                            // KHÔNG đặt khóa ngoại (mục 5.3)
  tenDangNhap String?                         // chụp lại lúc ghi
  quyen       Quyen?
  hanhDong    String
  doiTuong    String?                         // ví dụ "tai_khoan:12"
  chiTiet     Json?
  ip          String?
  @@index([thoiDiem])
  @@index([hanhDong])
  @@index([tenDangNhap])
  @@map("nhat_ky")
}

model LoNhap {
  id        String   @id                      // ngẫu nhiên
  taoBoiId  Int
  taoLuc    DateTime @default(now())
  hetHanLuc DateTime                          // 30 phút sau khi tạo
  tenTep    String
  bamTep    String                            // SHA-256 của tệp
  duLieu    Json                              // các dòng đã đọc (mục 6.5); không có mật khẩu
  trangThai String                            // CHO_XAC_NHAN | DA_THUC_HIEN | DA_HUY
  @@map("lo_nhap")
}
```

Ràng buộc kiểm ở tầng service (SQLite không có CHECK qua Prisma): `DON_VI` phải có `donViId`, không có `hoTen`; ba quyền còn lại không có `donViId`, phải có `hoTen`.

### 5.2. Bảng của các đợt sau

Theo mục 13 đặc tả, thêm dần: `ky_bao_cao`, `nhiem_vu`, `nhiem_vu_don_vi`, `bao_cao_ky`, `chi_tieu`, `so_lieu`, `ket_qua_viec`, `muc_tai_san`, `muc_tai_san_dia_ban`, `lich_su_tai_san`, `minh_chung`, `so_lieu_nen`. Đợt 1 **không** tạo trước các bảng này.

### 5.3. Nhật ký không sửa, không xóa được

- Không có API nào sửa hay xóa `nhat_ky`. Mã ứng dụng chỉ `create` và đọc.
- `backend` thêm tay vào file migration hai trigger SQLite: `BEFORE UPDATE ON nhat_ky` và `BEFORE DELETE ON nhat_ky`, đều `RAISE(ABORT, ...)`.
- Vì vậy `nhat_ky.taiKhoanId` không có khóa ngoại: xóa dữ liệu mẫu không được đụng tới nhật ký.

### 5.4. Kết nối

`src/models/db.ts` tạo một `PrismaClient` với `PrismaBetterSqlite3`. Khi khởi động đặt `PRAGMA journal_mode = WAL`, `PRAGMA busy_timeout = 5000`, và kiểm `PRAGMA foreign_keys` = 1 (không đúng thì dừng). Đường dẫn CSDL tương đối được tính từ thư mục `nq04/` (nơi có `package.json`), không phụ thuộc thư mục đang đứng. Kết nối đặt thêm `PRAGMA recursive_triggers = ON` (thiếu thì `INSERT OR REPLACE` ghi đè được nhật ký mà không qua trigger xóa).

**Mọi lệnh ghi đi qua `giaoDich(db, async (tx) => ...)`** (`src/services/giao-dich.ts`), kể cả khi chỉ có một lệnh. Lý do: bộ điều hợp better-sqlite3 chỉ có một kết nối; lệnh ghi chạy ngoài giao dịch mà rơi vào giữa giao dịch của yêu cầu khác sẽ nhập vào giao dịch đó và mất nếu giao dịch đó bị hủy. Vì vậy **repository chỉ đọc**; mọi thay đổi dữ liệu nằm trong `src/auth` và `src/services`.

---

## 6. Quy tắc nghiệp vụ

### 6.1. Chuẩn hóa chữ (`src/core/chuan-hoa.ts`)

- `chuanHoaTen(s)`: Unicode NFC, bỏ khoảng trắng đầu cuối, gộp nhiều khoảng trắng thành một. Dùng cho tên đơn vị, họ tên.
- `boDau(s)`: NFD, bỏ dấu, `đ` → `d`, chữ thường. Dùng cho `tenKhongDau` và tìm kiếm.
- So trùng tên đơn vị bằng `khoaTen()`: `chuanHoaTen()`, chữ thường, **có giữ dấu**, và quy hai kiểu đặt dấu thanh của vần `oa`, `oe`, `uy` về một ("hoà" và "hòa", "uỷ" và "ủy" là một). Không so theo `boDau`, vì hai đơn vị có thật có thể chỉ khác nhau ở dấu. Tên lưu trong CSDL giữ nguyên như trong tệp.
- `chuanHoaTenDangNhap(s)`: bỏ khoảng trắng đầu cuối, chữ thường. Hợp lệ khi khớp `^[a-z0-9][a-z0-9._-]{2,49}$` (`MAU_TEN_DANG_NHAP`). Đăng nhập không phân biệt hoa thường nhờ bước này.
- `taoTenDangNhapTuTen(tenDonVi)`: `boDau`, bỏ mọi ký tự ngoài `a-z0-9`, cắt còn tối đa 50 ký tự. Ngắn hơn 3 ký tự là lỗi. Không gắn tiền tố nào.
- Mọi chuỗi đầu vào chứa ký tự U+0000 → `400 VALIDATION_ERROR`, xử lý tập trung như hệ thống cũ.

### 6.2. Mật khẩu (`src/auth/password.ts`, `src/core/mat-khau.ts`)

- Băm argon2id: bộ nhớ ≥ 19 MiB, số vòng ≥ 2, song song 1.
- Chính sách mật khẩu mới (đặc tả 3.3.5): **tối thiểu 10 ký tự**, tối đa 128; khác mật khẩu đang dùng; không trùng tên đăng nhập (không phân biệt hoa thường). **Không** thêm yêu cầu chữ hoa, chữ số, ký tự đặc biệt.
- Mật khẩu tạm: 12 ký tự, sinh bằng CSPRNG từ bảng chữ không gây nhầm (bỏ `0 O o 1 l I`), có ít nhất một chữ và một số; đặt `phaiDoiMatKhau = true`. Mật khẩu tạm chỉ tồn tại ở dạng rõ trong phản hồi tạo ra nó và trong kho phiếu giao trong bộ nhớ (mục 6.6); CSDL chỉ có bản băm.
- Quản trị không xem được mật khẩu cũ; chỉ cấp mật khẩu tạm mới (đặc tả 3.3.6).

### 6.3. Đăng nhập và khóa (`src/auth/auth-service.ts`)

Giữ nguyên cơ chế đã kiểm chứng của hệ thống cũ (quyết định 26 trong `/ARCHITECTURE.md` gốc kho: giữ chỗ lượt thử bằng một lệnh ghi có điều kiện trước khi xác minh; đúng một lần xác minh mỗi nhánh; tài khoản không tồn tại vẫn chạy một lần xác minh giả; không có trạng thái kẹt). Khác biệt của NQ04:

1. Ngưỡng theo đặc tả 3.3.7: sai **5** lần thì tạm khóa **15** phút (`LOGIN_MAX_FAILURES`, `LOGIN_LOCK_MINUTES`). Lần sai thứ 5 đặt `khoaDen`, đưa `soLanSai` về 0. Trong lúc tạm khóa, mật khẩu đúng cũng bị từ chối và **không** xác minh mật khẩu.
2. Phản hồi:
   - Sai tên hoặc sai mật khẩu, tài khoản không tồn tại: `401 INVALID_CREDENTIALS`, câu chung "Tên đăng nhập hoặc mật khẩu chưa đúng."
   - Đang tạm khóa (kể cả yêu cầu vừa làm kích hoạt khóa): `401 ACCOUNT_TEMP_LOCKED`, `details: { conPhut }`, câu "Tài khoản tạm khóa vì nhập sai 5 lần. Thử lại sau khoảng N phút."
   - Bị quản trị khóa: `401 ACCOUNT_DISABLED`, câu "Tài khoản đã bị khóa. Liên hệ quản trị." **Chỉ trả mã này khi mật khẩu đúng**; mật khẩu sai thì vẫn là `INVALID_CREDENTIALS`.
   - **Đánh đổi Leader chấp nhận:** thông báo tạm khóa cho biết tên đăng nhập có tồn tại. Lý do: người dùng ở xã cần biết vì sao không vào được và phải chờ bao lâu; hệ thống chỉ chạy trong mạng nội bộ; khóa theo tài khoản và giới hạn theo IP vẫn có hiệu lực. Tên đăng nhập lại đặt theo quy ước ghi sẵn trong đặc tả 3.2 (suy ra được từ tên đơn vị), nên việc biết một tên có tồn tại hầu như không cho kẻ dò mật khẩu thêm điều gì.
3. Đăng nhập thành công: `soLanSai = 0`, ghi `dangNhapCuoiLuc`, tạo phiên mới (không dùng lại phiên cũ).
4. Giới hạn tần suất theo IP cho `/api/auth/login`: mặc định 300 yêu cầu mỗi 15 phút (`LOGIN_RATE_LIMIT`), vì nhiều đơn vị có thể đi chung một địa chỉ mạng.
5. `phaiDoiMatKhau = true`: mọi API trừ `GET /api/auth/me`, `POST /api/auth/logout`, `POST /api/auth/change-password`, `POST /api/auth/hoat-dong`, `GET /api/he-thong/trang-thai` trả `403 PASSWORD_CHANGE_REQUIRED`.
6. Đổi mật khẩu: sai mật khẩu hiện tại → `400 VALIDATION_ERROR` tại `matKhauHienTai` và tính vào bộ đếm khóa (như quyết định 13.8, 13.15, 26 của hệ thống cũ). Thành công: thu hồi mọi phiên của tài khoản, tạo phiên mới cho yêu cầu hiện tại, `phaiDoiMatKhau = false`, ghi `doiMatKhauLuc`.

### 6.4. Phiên và CSRF (`src/auth/session.ts`, `csrf.ts`, `middleware.ts`)

- Token phiên 32 byte ngẫu nhiên; CSDL chỉ lưu SHA-256. Cookie `nq04_sid`: `HttpOnly`, `SameSite=Strict`, `Path=/`, `Secure` theo `COOKIE_SECURE` (mục 10.1).
- Hết phiên do không thao tác: **30 phút** (`SESSION_IDLE_MINUTES`, đặc tả 3.3.7). Hết hạn tuyệt đối: 12 giờ (`SESSION_ABSOLUTE_HOURS`). Mỗi yêu cầu có phiên hợp lệ làm mới `hoatDongCuoiLuc` (ghi CSDL thưa lại cho một phiên: giãn cách là số nhỏ hơn giữa 1 phút và một phần ba thời gian hết phiên, để giá trị `SESSION_IDLE_MINUTES` nhỏ vẫn gia hạn được).
- Trình duyệt **không** gọi API ngầm theo chu kỳ. Khi người dùng có thao tác (bàn phím, chuột, chạm), trình duyệt gọi `POST /api/auth/hoat-dong` để phiên không hết giữa lúc đang gõ; nhịp gọi là số nhỏ hơn giữa 5 phút và một phần ba thời gian hết phiên (không dưới 15 giây). Không thao tác đủ 30 phút: trình duyệt gọi đăng xuất, chuyển về trang đăng nhập kèm câu "Phiên làm việc đã hết vì không thao tác trong 30 phút." (đợt 1 chưa có nội dung nháp nên không ghi câu về lưu nháp).
- Tài khoản bị khóa, đổi quyền, đặt lại mật khẩu, đổi mật khẩu: thu hồi phiên. Tài khoản `biKhoa` thì phiên đang mở mất hiệu lực ở yêu cầu kế tiếp.
- CSRF: token theo phiên, trả trong `PhienThongTin`; mọi `POST/PUT/PATCH/DELETE` phải có header `X-CSRF-Token` (trừ `POST /api/auth/login`), so sánh thời gian hằng.
- Kiểm cùng nguồn cho mọi yêu cầu thay đổi dữ liệu và cho đăng nhập: nếu có `Origin` thì phải bằng `<giao thức>://<Host của yêu cầu>`; nếu có `Sec-Fetch-Site` thì phải là `same-origin`. Sai → `403 CSRF_INVALID`. Lý do không dùng một `APP_ORIGIN` cố định: máy trong mạng nội bộ truy cập bằng nhiều địa chỉ (tên máy, địa chỉ IP). Nếu đặt `ALLOWED_HOSTS` (danh sách, cách nhau dấu phẩy) thì `Host` ngoài danh sách bị từ chối `400`.

### 6.5. Nhập danh sách từ Excel (đặc tả 3.3.2 đến 3.3.4)

**Tệp vào:** `.xlsx`, tối đa 2 MB, tối đa 2.000 dòng dữ liệu. Đọc trang tính tên "Danh sách đơn vị"; không có thì lấy trang tính đầu tiên có đủ cột. Dòng đầu là tiêu đề. Nhận cột theo **tên cột** (so sau `chuanHoaTen`, không phân biệt hoa thường), thứ tự cột tùy ý, cột thừa (STT, Ghi chú...) bỏ qua. Sáu cột bắt buộc: "Tên đơn vị", "Loại đơn vị", "Tên đăng nhập", "Mục việc riêng", "Biểu số riêng", "Cấp tài khoản". Thiếu cột, tệp không phải `.xlsx`, tệp hỏng, quá giới hạn → `400 FILE_INVALID` kèm câu nói rõ thiếu gì. Dòng trống hoàn toàn thì bỏ qua. Mọi ô đọc thành chuỗi (số thì đổi sang chuỗi), không tính công thức.

Trước khi giải nén, đọc mục lục ZIP: tổng kích thước sau giải nén khai báo ≤ 8 MB, mỗi mục ≤ 6 MB, ≤ 200 mục; cả tệp ≤ 200.000 ô; mỗi thẻ XML ≤ 64 KB; mỗi mã định dạng số ≤ 2.000 ký tự và ≤ 500 mã mỗi mục; vượt → `400 FILE_INVALID`. Mỗi lúc chỉ một lượt đọc tệp chạy trong tiến trình; lượt đến trong lúc đó nhận `429 RATE_LIMITED` ("Hệ thống đang đọc một tệp khác. Thử lại sau ít phút."). Khi một quản trị tạo lô xem trước mới, các lô đang chờ của chính người đó bị hủy.

**Hai lớp chặn tệp độc hại** (quyết định sau lần kiểm 2, phát hiện D2-01 đến D2-03; tệp nhập danh sách thường do người khác soạn rồi chuyển cho quản trị, nên phải coi là dữ liệu không tin được):

1. **Cô lập.** Toàn bộ việc đọc tệp (đọc mục lục ZIP, giải nén, quét XML, gọi thư viện đọc Excel) chạy trong **một luồng phụ** (`node:worker_threads`), không chạy trên luồng chính. Luồng phụ có trần bộ nhớ (`resourceLimits`, mặc định 256 MB vùng nhớ chính) và trần thời gian 10 giây. Quá bộ nhớ, quá thời gian, luồng phụ lỗi, hoặc luồng phụ gửi về thông điệp không đúng một trong hai dạng cho phép (kiểm ở `src/services/doc-tep-xlsx-thong-diep.ts`) → hủy luồng phụ, trả `400 FILE_INVALID` với câu "Không đọc được tệp này. Mở tệp bằng Excel, lưu thành tệp .xlsx mới rồi tải lên lại.". Ngoại lệ duy nhất: bản cài thiếu tệp mã của luồng phụ (lỗi `MODULE_NOT_FOUND`) là lỗi của hệ thống, trả `500 INTERNAL_ERROR` kèm dòng log, không đổ cho tệp của người dùng. Trong lúc đó luồng chính vẫn trả lời mọi yêu cầu khác; tiến trình máy chủ không được chết vì bất kỳ tệp nào. Luồng chính chỉ gửi vào các byte của tệp và nhận về các dòng dạng chuỗi (hoặc mã lỗi kèm câu báo); luồng phụ không được chạm CSDL, cấu hình, phiên.
   - Mã luồng phụ: `src/services/doc-tep-xlsx-luong.ts` (`core-lead`). `npm run build` gói thêm tệp này ra `dist/server/doc-tep-xlsx-luong.js`, nằm cạnh `dist/server/index.js` (`backend` sửa lệnh `build:server`). Hàm gọi ở luồng chính tìm tệp luồng phụ **cùng thư mục với chính nó**: đuôi `.ts` khi chạy từ mã nguồn (`npm run dev`, `npm test`), đuôi `.js` khi chạy bản đã gói (`npm start`). Phải chạy được ở cả ba cách.
2. **Bộ quét chỉ nhận dạng viết mà nó và thư viện chắc chắn hiểu như nhau; gặp dạng lạ thì từ chối, không đoán.** Cụ thể, ở mọi mục XML được đọc:
   - Từ chối lệnh xử lý `<?...?>` (trừ dòng khai báo XML ở đầu mục), chú thích `<!-- -->`, `<![CDATA[`, `<!DOCTYPE`, `<!ENTITY`.
   - Thuộc tính của thẻ `row` và `c` phải đúng dạng `tên="giá trị"`: không khoảng trắng quanh dấu bằng, các thuộc tính cách nhau bằng khoảng trắng, không lặp tên thuộc tính; khác đi thì từ chối.
   - Mỗi trang tính chỉ được có một khối `<sheetData>`.
   - Kích thước bảng tính cả dòng trống (kể cả thẻ dòng tự đóng): số dòng lớn nhất ≤ 10.000, số cột lớn nhất ≤ 256, và tổng (dòng lớn nhất × cột lớn nhất) của mọi trang tính sẽ đọc ≤ 200.000. Trần này áp cho **mọi** trang tính trong tệp (trang nào cũng được quét), nên câu báo phải nhắc cả các trang tính khác. Vượt → "Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại." Ô chỉ có định dạng, không có nội dung (thẻ ô tự đóng) không tính vào số cột.
   - Tối đa 20 trang tính (đếm thẻ `<sheet` ở `xl/workbook.xml`) và tối đa 64 thẻ `<Relationship` ở tệp quan hệ của sổ. Vượt → "Tệp có quá nhiều trang tính (tối đa 20). Xóa các trang tính không cần rồi tải lên lại."
   - Các dạng lạ còn lại → câu "Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại." như đang dùng.

Tệp do Excel, LibreOffice hoặc thư viện `write-excel-file` ghi ra bình thường (kể cả tệp thật 195 dòng và tệp 2.000 dòng) vẫn phải đọc được như trước.

**Trạng thái mỗi dòng** (tính ở `src/core/nhap-danh-sach.ts`, hàm thuần, nhận các dòng thô và ảnh chụp tên đơn vị, tên đăng nhập đang có):

| Trạng thái | Khi nào |
|---|---|
| `KHONG_CAP` | "Cấp tài khoản" khác "Có" (so không phân biệt hoa thường). Không tạo đơn vị, không tạo tài khoản, không kiểm lỗi các cột khác |
| `DA_CO` | Đơn vị cùng tên đã có trong hệ thống **và** tài khoản của nó đúng bằng tên đăng nhập ở dòng này (hoặc ô tên đăng nhập trống). Bỏ qua, không phải lỗi. Nếu loại, mục việc riêng, biểu số riêng khác thông tin đang lưu thì thêm ghi chú "Khác thông tin đang lưu, hệ thống không tự sửa" |
| `LOI` | Có ít nhất một lỗi dưới đây |
| `SE_TAO` | Còn lại |

**Lỗi của dòng** (mỗi lỗi có `ma` và câu tiếng Việt nói rõ sai gì; đặc tả nêu ba lỗi đầu, các lỗi sau là kiểm dữ liệu vào cần có để không lặng lẽ bỏ mất thông tin):

| Mã | Điều kiện |
|---|---|
| `THIEU_TEN` | Ô "Tên đơn vị" trống |
| `TRUNG_TEN_DANG_NHAP` | Tên đăng nhập **ghi trong tệp** trùng với dòng khác trong tệp (nêu số dòng), hoặc đã thuộc tài khoản khác trong hệ thống |
| `SAI_LOAI_DON_VI` | "Loại đơn vị" không phải một trong: "Xã, phường", "Sở, ngành", "Cơ quan có việc riêng" |
| `TEN_DANG_NHAP_KHONG_HOP_LE` | Sau `chuanHoaTenDangNhap` không khớp `MAU_TEN_DANG_NHAP` (có dấu, có khoảng trắng, quá ngắn...) |
| `TRUNG_TEN_DON_VI` | Tên đơn vị trùng dòng khác trong tệp, hoặc đơn vị đã có trong hệ thống với tên đăng nhập khác |
| `TEN_QUA_DAI` | Tên đơn vị dài hơn 200 ký tự |
| `SAI_MUC_VIEC_RIENG` | Ô không trống nhưng không tách được thành các mục `IV.1` đến `IV.13` (ngăn bằng "và", dấu phẩy hoặc chấm phẩy); hoặc có mục việc riêng mà loại không phải "Cơ quan có việc riêng"; hoặc là "Cơ quan có việc riêng" mà ô trống |
| `SAI_BIEU_SO_RIENG` | Ô không trống nhưng không phải "Công an", "Viện Kiểm sát", "Tòa án"; hoặc có giá trị mà loại không phải "Cơ quan có việc riêng" |

**Tên đăng nhập để trống** (đặc tả 3.3.3): tự tạo bằng `taoTenDangNhapTuTen`; nếu trùng với tên đã có trong hệ thống hoặc với bất kỳ dòng nào trong tệp thì thêm số `2`, `3`... cho tới khi hết trùng. Xử lý các tên ghi sẵn trước, rồi mới tới các tên tự tạo, theo thứ tự dòng. Dòng có tên tự tạo đánh dấu `tenDangNhapTuTao = true`.

**Hai bước:**

1. **Xem trước** (`POST .../xem-truoc`): đọc tệp, tính trạng thái, lưu một `LoNhap` (`CHO_XAC_NHAN`, hết hạn sau 30 phút) chứa các dòng thô, trả `XemTruoc`. Chưa tạo gì.
2. **Thực hiện** (`POST .../:id/thuc-hien`): chỉ chủ lô, lô còn `CHO_XAC_NHAN` và chưa hết hạn. Tính lại trạng thái trên dữ liệu hiện tại; nếu khác kết quả lúc xem trước → `409 CONFLICT` "Danh sách đã thay đổi so với lúc xem trước. Tải tệp lên lại." **Còn dòng `LOI` thì từ chối** (`409 INVALID_STATE`): quản trị sửa tệp rồi tải lại. Không có dòng `SE_TAO` nào cũng từ chối. Hợp lệ thì: sinh mật khẩu tạm và băm **trước** (ngoài giao dịch, tối đa 4 việc băm cùng lúc), rồi **một giao dịch** tạo mọi `DonVi` và `TaiKhoan` (`DON_VI`, `phaiDoiMatKhau = true`), đổi lô sang `DA_THUC_HIEN`, ghi nhật ký. Lỗi giữa chừng thì không tạo gì. Xong thì đưa danh sách (tên đơn vị, tên đăng nhập, mật khẩu tạm) vào kho phiếu giao (mục 6.6) và trả `KetQuaNhap`.

Tệp 192 dòng phải xong trong dưới 60 giây trên máy văn phòng thông thường.

### 6.6. Danh sách giao tài khoản, tải một lần (đặc tả 3.3.4)

- `src/services/phieu-giao-service.ts` giữ một kho **trong bộ nhớ tiến trình** (không ghi đĩa, không ghi CSDL, không ghi log): `token` ngẫu nhiên 32 byte → `{ taoBoiId, hetHanLuc, phieu[] }`. Hết hạn sau 30 phút; tối đa 20 mục; mục hết hạn bị xóa và ghi đè nội dung.
- `POST /api/quan-tri/phieu-giao/:token/tai`: chỉ đúng tài khoản đã tạo; **lấy ra và xóa khỏi kho trước khi gửi**; trả tệp `.docx` (`Content-Disposition: attachment`, tên tệp do máy chủ đặt: `phieu-giao-tai-khoan-<yyyymmdd-hhmm>.docx`). Gọi lần hai, sai người, hết hạn, máy chủ đã khởi động lại → `410 GONE` "Danh sách này chỉ tải được một lần và không còn nữa. Dùng chức năng đặt lại mật khẩu nếu cần cấp lại."
- Tệp Word: **mỗi tài khoản một trang** (một phiếu). Nội dung phiếu: "PHIẾU GIAO TÀI KHOẢN"; tên đầy đủ của hệ thống; "Ban Nội chính Tỉnh ủy Thanh Hóa"; tên đơn vị hoặc họ tên; tên đăng nhập; mật khẩu tạm (phông đơn cách, cỡ lớn); ba câu: "Lần đăng nhập đầu tiên phải đổi mật khẩu. Mật khẩu mới tối thiểu 10 ký tự.", "Nhập sai 5 lần, tài khoản tạm khóa 15 phút.", "Quên mật khẩu: liên hệ quản trị để được cấp mật khẩu tạm mới."; dòng "Địa chỉ truy cập: ...................." để Ban tự điền; ngày lập phiếu `dd/mm/yyyy`. Không có số liệu nào khác.
- Dùng cho hai việc: sau khi nhập danh sách, và sau khi cấp lại mật khẩu hàng loạt.
- Cấp một tài khoản của Ban hoặc đặt lại mật khẩu một tài khoản: mật khẩu tạm trả thẳng trong phản hồi JSON đúng một lần; trình duyệt hiện một lần rồi bỏ, không lưu vào bộ nhớ lâu dài nào.

### 6.7. Tài khoản do quản trị cấp tay

- Chỉ cấp tay tài khoản của Ban: `tenDangNhap` (hợp lệ, chưa dùng), `hoTen` (bắt buộc, tối đa 100 ký tự), `quyen` ∈ `THAM_DINH`, `LANH_DAO`, `QUAN_TRI`. Tài khoản đơn vị chỉ tạo qua nhập danh sách.
- Khóa: `biKhoa = true`, thu hồi phiên. Mở khóa: `biKhoa = false`, đồng thời xóa tạm khóa (`khoaDen = null`, `soLanSai = 0`).
- Đặt lại mật khẩu: sinh mật khẩu tạm mới, `phaiDoiMatKhau = true`, xóa tạm khóa, thu hồi phiên. Không mở `biKhoa`.
- Cấp lại hàng loạt: nhận tối đa 500 `id`, đặt lại từng tài khoản như trên trong một giao dịch, trả token phiếu giao. Không gồm chính người đang thao tác.
- Không có chức năng xóa tài khoản hay xóa đơn vị (trừ xóa dữ liệu mẫu). Sửa tên, loại đơn vị: để đợt 6.

### 6.8. Dữ liệu mẫu (đặc tả mục 14)

- Đơn vị và tài khoản mẫu mang `laMau = true`. `coDuLieuMau` = còn ít nhất một `DonVi` hoặc `TaiKhoan` có `laMau`.
- Nạp bằng lệnh trên máy chủ `npm run du-lieu-mau` (mục 10.2), đọc `mocks/`. Mật khẩu tạm của các tài khoản thử **in ra màn hình một lần**, không ghi vào tệp nào. Chạy lại không tạo trùng. Nếu đã có đơn vị thật (không phải mẫu) thì từ chối, trừ khi thêm tham số `--van-nap`.
- Mọi trang hiện dải "Số liệu minh họa" khi `coDuLieuMau` (kể cả trang Đăng nhập), theo `GIAO-DIEN.md` mục 6.
- Quản trị xóa toàn bộ dữ liệu mẫu: phải gõ lại cụm `XOA DU LIEU MAU` (so sau khi bỏ khoảng trắng đầu cuối, không phân biệt hoa thường). Xóa trong một giao dịch: phiên, tài khoản mẫu, đơn vị mẫu. Không đụng nhật ký, không đụng dữ liệu thật.

### 6.9. Nhật ký (`src/services/audit-service.ts`)

Ghi `NhatKy` cho các hành động sau; `chiTiet` không bao giờ chứa mật khẩu, token, cookie, bản băm (lọc theo tên khóa như hệ thống cũ):

| `hanhDong` | Tên hiển thị | Ghi chú |
|---|---|---|
| `dang_nhap.thanh_cong` | Đăng nhập | |
| `dang_nhap.that_bai` | Đăng nhập không thành công | `chiTiet.lyDo`: `SAI_MAT_KHAU`, `KHONG_TON_TAI`, `TAM_KHOA`, `BI_KHOA`. Chỉ lưu `tenDangNhap` khi **có tài khoản mang tên đó**; không có thì để trống, tránh lưu mật khẩu gõ nhầm ô |
| `dang_xuat` | Đăng xuất | |
| `mat_khau.doi` | Đổi mật khẩu | |
| `mat_khau.doi_that_bai` | Đổi mật khẩu không thành công | Sai mật khẩu hiện tại; `chiTiet.daKhoa` nếu lần sai này làm tạm khóa tài khoản |
| `tai_khoan.tao` | Cấp tài khoản | |
| `tai_khoan.khoa`, `tai_khoan.mo_khoa` | Khóa, mở khóa tài khoản | |
| `tai_khoan.dat_lai_mat_khau` | Đặt lại mật khẩu | |
| `tai_khoan.cap_lai_hang_loat` | Cấp lại mật khẩu hàng loạt | `chiTiet.soTaiKhoan` |
| `nhap_danh_sach.thuc_hien` | Nhập danh sách từ Excel | `chiTiet`: tên tệp, mã băm tệp, số đã tạo |
| `phieu_giao.tai` | Tải danh sách giao tài khoản | `chiTiet.soPhieu` |
| `du_lieu_mau.nap`, `du_lieu_mau.xoa` | Nạp, xóa dữ liệu mẫu | |
| `quan_tri.khoi_tao`, `quan_tri.dat_lai_tu_may_chu` | Tạo, đặt lại `quantri` trên máy chủ | Ghi từ lệnh ở mục 10.2 |

Các đợt sau thêm: gửi, xác nhận, trả lại, sửa danh mục, mở và khóa kỳ (đặc tả mục 12).

### 6.10. Thời gian

Mọi mã máy chủ lấy giờ hiện tại qua `bayGio()` trong `src/core/thoi-gian.ts` (có `datDongHo(fn)` để test thay đồng hồ). Không gọi `Date.now()` hay `new Date()` rải rác trong `src/auth`, `src/services`. API trả thời điểm dạng ISO 8601 (UTC); trình duyệt hiển thị theo múi giờ `Asia/Ho_Chi_Minh`, dạng `dd/mm/yyyy` và `HH:mm`.

---

## 7. Hợp đồng API (tiền tố `/api`)

### 7.1. Quy ước

- JSON UTF-8. Thành công: `{ "data": T }`; danh sách phân trang: `{ "data": T[], "meta": { page, pageSize, total } }`. Tạo mới → `201`; không nội dung → `204`.
- Lỗi: `{ "error": { "code", "message" (tiếng Việt, nói rõ sai gì), "details"? } }`.
- Phân trang: `page` (≥ 1, mặc định 1), `pageSize` (1 đến 100, mặc định 20).
- zod **strict** (từ chối khóa lạ), `trim`, giới hạn độ dài theo mục 5 và 6. Thân JSON tối đa 100 KB.
- `POST` không có dữ liệu: nhận thân rỗng hoặc `{}`.
- Mọi phản hồi `/api/*` có `Cache-Control: no-store`.
- Tìm kiếm (`tuKhoa`): so theo nghĩa đen trên `tenKhongDau`, `tenDangNhap` (và `boDau(hoTen)` với tài khoản của Ban) sau khi `boDau`; các ký tự `%`, `_`, `\` không có nghĩa đặc biệt. **Không dùng `contains` của Prisma cho `tuKhoa`**: trên SQLite nó không thoát `%` và `_` (đã chạy thử: `contains: '%'` khớp mọi dòng). Khi có `tuKhoa`: đọc các cột cần so của tập đã lọc theo điều kiện khác, lọc bằng `includes` trong bộ nhớ (chỉ vài trăm dòng), rồi phân trang trên danh sách `id` còn lại.

| Mã lỗi | HTTP | Khi nào |
|---|---|---|
| `VALIDATION_ERROR` | 400 | Dữ liệu vào sai; `details: [{ path, message }]` |
| `FILE_INVALID` | 400 | Tệp Excel không đọc được, thiếu cột, quá giới hạn dòng |
| `UNAUTHENTICATED` | 401 | Chưa đăng nhập hoặc phiên hết hạn |
| `INVALID_CREDENTIALS` | 401 | Mục 6.3 |
| `ACCOUNT_TEMP_LOCKED` | 401 | Mục 6.3; `details: { conPhut }` |
| `ACCOUNT_DISABLED` | 401 | Mục 6.3 |
| `PASSWORD_CHANGE_REQUIRED` | 403 | Phải đổi mật khẩu trước |
| `FORBIDDEN` | 403 | Thiếu quyền hạn |
| `CSRF_INVALID` | 403 | Thiếu hoặc sai CSRF token, sai nguồn |
| `NOT_FOUND` | 404 | Không tồn tại, hoặc ngoài phạm vi đơn vị |
| `CONFLICT` | 409 | Trùng tên đăng nhập; dữ liệu đã đổi |
| `INVALID_STATE` | 409 | Hành động không hợp lệ ở trạng thái hiện tại |
| `GONE` | 410 | Phiếu giao đã tải, hết hạn hoặc không còn |
| `PAYLOAD_TOO_LARGE` | 413 | Thân yêu cầu hoặc tệp vượt giới hạn |
| `RATE_LIMITED` | 429 | Vượt giới hạn tần suất; hoặc hệ thống đang đọc một tệp Excel khác (mục 6.5) |
| `INTERNAL_ERROR` | 500 | Lỗi hệ thống, không lộ chi tiết |

### 7.2. Kiểu dữ liệu (đặt tại `src/core/kieu.ts`, cả máy chủ và trình duyệt dùng chung)

```ts
type Quyen = 'DON_VI' | 'THAM_DINH' | 'LANH_DAO' | 'QUAN_TRI';
type LoaiDonVi = 'XA_PHUONG' | 'SO_NGANH' | 'CO_QUAN_RIENG';
type BieuSoRieng = 'CONG_AN' | 'VIEN_KIEM_SAT' | 'TOA_AN';
type TrangThaiTaiKhoan = 'BI_KHOA' | 'TAM_KHOA' | 'CHUA_DANG_NHAP' | 'BINH_THUONG'; // ưu tiên từ trái sang

interface DonViTomTat { id: number; ten: string; loai: LoaiDonVi; laMau: boolean }
interface DonVi extends DonViTomTat {
  mucViecRieng: string[];              // ["IV.7", "IV.1"]
  bieuSoRieng: BieuSoRieng | null;
  taoLuc: string;
  // chỉ có khi người xem là QUAN_TRI hoặc chính đơn vị đó; các quyền khác nhận null
  taiKhoan: { id: number; tenDangNhap: string; trangThai: TrangThaiTaiKhoan; dangNhapCuoiLuc: string | null } | null;
}
interface TaiKhoan {
  id: number; tenDangNhap: string; quyen: Quyen; hoTen: string | null;
  donVi: DonViTomTat | null; trangThai: TrangThaiTaiKhoan; phaiDoiMatKhau: boolean;
  khoaDen: string | null; dangNhapCuoiLuc: string | null; laMau: boolean; taoLuc: string;
}
interface Toi {
  id: number; tenDangNhap: string; quyen: Quyen;
  tenHienThi: string;                  // họ tên, hoặc tên đơn vị
  donVi: DonViTomTat | null; phaiDoiMatKhau: boolean;
  quyenHan: string[];                  // các mã ở mục 4
  trangDau: string;                    // đường dẫn trang sau đăng nhập
  phutNhanRoi: number;                 // SESSION_IDLE_MINUTES
}
interface PhienThongTin { toi: Toi; csrfToken: string }
interface TrangThaiHeThong { coDuLieuMau: boolean }
interface MucNhatKy {
  id: number; thoiDiem: string; tenDangNhap: string | null; quyen: Quyen | null;
  hanhDong: string; hanhDongTen: string; doiTuong: string | null;
  chiTiet: Record<string, unknown> | null; ip: string | null;
}
type TrangThaiDong = 'SE_TAO' | 'DA_CO' | 'KHONG_CAP' | 'LOI';
interface DongXemTruoc {
  soDong: number;                      // số dòng trong tệp Excel (dòng tiêu đề là 1)
  tenDonVi: string | null; loaiDonVi: string | null;     // chữ gốc trong tệp, đã chuẩn hóa khoảng trắng
  tenDangNhap: string | null; tenDangNhapTuTao: boolean;
  mucViecRieng: string | null; bieuSoRieng: string | null; capTaiKhoan: string | null;
  trangThai: TrangThaiDong; loi: { ma: string; thongBao: string }[]; ghiChu: string[];
}
interface XemTruoc {
  id: string; tenTep: string; taoLuc: string; hetHanLuc: string;
  trangThai: 'CHO_XAC_NHAN' | 'DA_THUC_HIEN' | 'DA_HUY' | 'HET_HAN';
  dem: { tongDong: number; seTao: number; daCo: number; khongCap: number; loi: number };
  dong: DongXemTruoc[];
}
interface PhieuGiao { token: string; soPhieu: number; hetHanLuc: string }
interface KetQuaNhap { daTao: number; phieu: PhieuGiao }
interface TinhTrangDuLieuMau { coDuLieuMau: boolean; soDonVi: number; soTaiKhoan: number }
```

### 7.3. Danh sách endpoint

| Phương thức và đường dẫn | Quyền | Vào | Ra |
|---|---|---|---|
| `GET /api/he-thong/trang-thai` | không cần đăng nhập | – | `TrangThaiHeThong`. Không trả gì khác |
| `POST /api/auth/login` | không cần đăng nhập | `{ tenDangNhap, matKhau }` | `PhienThongTin` |
| `GET /api/auth/me` | đã đăng nhập | – | `PhienThongTin` |
| `POST /api/auth/logout` | đã đăng nhập | – | `204` |
| `POST /api/auth/change-password` | đã đăng nhập | `{ matKhauHienTai, matKhauMoi }` | `PhienThongTin` (phiên mới) |
| `POST /api/auth/hoat-dong` | đã đăng nhập | – | `204` |
| `GET /api/don-vi` | `don_vi.xem_tat_ca` | `page, pageSize, loai?, tuKhoa?` | `DonVi[]` phân trang; sắp theo loại rồi `tenKhongDau` |
| `GET /api/don-vi/cua-toi` | `don_vi.xem_cua_minh` | – | `DonVi` |
| `GET /api/don-vi/:id` | `don_vi.xem_tat_ca`, hoặc `don_vi.xem_cua_minh` khi `:id` là đơn vị mình | – | `DonVi`; ngoài phạm vi → `404` |
| `GET /api/quan-tri/tai-khoan` | `tai_khoan.quan_ly` | `page, pageSize, quyen?, loaiDonVi?, trangThai?, tuKhoa?` | `TaiKhoan[]` phân trang; sắp theo quyền, loại đơn vị, tên |
| `POST /api/quan-tri/tai-khoan` | `tai_khoan.quan_ly` | `{ tenDangNhap, hoTen, quyen }` | `201 { taiKhoan: TaiKhoan, matKhauTam: string }` |
| `POST /api/quan-tri/tai-khoan/:id/khoa` | `tai_khoan.quan_ly` | – | `TaiKhoan` |
| `POST /api/quan-tri/tai-khoan/:id/mo-khoa` | `tai_khoan.quan_ly` | – | `TaiKhoan` |
| `POST /api/quan-tri/tai-khoan/:id/dat-lai-mat-khau` | `tai_khoan.quan_ly` | – | `{ taiKhoan: TaiKhoan, matKhauTam: string }` |
| `POST /api/quan-tri/tai-khoan/cap-lai-hang-loat` | `tai_khoan.quan_ly` | `{ ids: number[] }` (1 đến 500) | `{ soTaiKhoan: number, phieu: PhieuGiao }` |
| `POST /api/quan-tri/nhap-danh-sach/xem-truoc` | `nhap_danh_sach.thuc_hien` | thân là **tệp thô**, `Content-Type: application/vnd.openxmlformats-officedocument.spreadsheetml.sheet`; header `X-Ten-Tep` (tên tệp, mã hóa URL, tối đa 200 ký tự) | `201 XemTruoc` |
| `GET /api/quan-tri/nhap-danh-sach/:id` | `nhap_danh_sach.thuc_hien`, chỉ chủ lô | – | `XemTruoc` |
| `POST /api/quan-tri/nhap-danh-sach/:id/thuc-hien` | như trên | – | `KetQuaNhap` |
| `POST /api/quan-tri/nhap-danh-sach/:id/huy` | như trên | – | `204` |
| `POST /api/quan-tri/phieu-giao/:token/tai` | `tai_khoan.quan_ly`, chỉ người tạo | – | tệp `.docx` (mục 6.6) |
| `GET /api/quan-tri/nhat-ky` | `nhat_ky.xem` | `page, pageSize, hanhDong?, tenDangNhap?, tuNgay?, denNgay?` (`yyyy-mm-dd`, theo giờ Việt Nam) | `MucNhatKy[]` phân trang, mới nhất trước |
| `GET /api/quan-tri/du-lieu-mau` | `du_lieu_mau.xoa` | – | `TinhTrangDuLieuMau` |
| `POST /api/quan-tri/du-lieu-mau/xoa` | `du_lieu_mau.xoa` | `{ xacNhan: string }` | `{ soDonViDaXoa, soTaiKhoanDaXoa }` |

Không có endpoint nào khác. Đường dẫn `/api/...` không khớp → `404` JSON, không rơi về `index.html`.

---

## 8. Giao diện

Mọi trang theo `GIAO-DIEN.md` (mục 6: khung trang; mục 20: các loại trang của đợt 1). Chỗ nào `GIAO-DIEN.md` và mục này lệch nhau về **hành vi** thì theo mục này và báo Leader; về **hình thức** thì theo `GIAO-DIEN.md`.

### 8.1. Trang

| Đường dẫn | Trang | Ai vào được |
|---|---|---|
| `/dang-nhap` | Đăng nhập (đúng hai ô) | chưa đăng nhập |
| `/doi-mat-khau` | Đổi mật khẩu; bắt buộc khi `phaiDoiMatKhau` | đã đăng nhập |
| `/` | Chuyển tới `toi.trangDau` | đã đăng nhập |
| `/viec-cua-don-vi` | Trang chờ của đợt 2: hiện tên đơn vị, loại, mục việc riêng (từ `GET /api/don-vi/cua-toi`) và câu "Danh sách việc sẽ có ở đợt 2." | `DON_VI` |
| `/tong-quan` | Trang chờ của đợt 5: câu "Trang Tổng quan sẽ có ở đợt 5." và liên kết sang "Hồ sơ đơn vị" | `THAM_DINH`, `LANH_DAO` |
| `/don-vi` | Hồ sơ đơn vị: danh sách, lọc theo loại, tìm theo tên có dấu hoặc không dấu | `don_vi.xem_tat_ca` |
| `/don-vi/:id` | Hồ sơ một đơn vị (đợt 1: tên, loại, mục việc riêng, biểu số riêng) | `don_vi.xem_tat_ca`; `DON_VI` chỉ với đơn vị mình |
| `/quan-tri` | Chuyển tới `/quan-tri/tai-khoan` | `QUAN_TRI` |
| `/quan-tri/tai-khoan` | Danh sách tài khoản; cấp tài khoản của Ban; khóa, mở khóa; đặt lại mật khẩu; chọn nhiều để cấp lại hàng loạt | `QUAN_TRI` |
| `/quan-tri/nhap-danh-sach` | Chọn tệp → xem trước → tạo → tải danh sách giao tài khoản | `QUAN_TRI` |
| `/quan-tri/nhat-ky` | Nhật ký, lọc theo hành động, tên đăng nhập, khoảng ngày | `QUAN_TRI` |
| `/quan-tri/du-lieu-mau` | Tình trạng dữ liệu mẫu; xóa toàn bộ (gõ lại cụm từ) | `QUAN_TRI` |
| `/tai-khoan` | Thông tin tài khoản của mình, liên kết đổi mật khẩu | đã đăng nhập |
| mọi đường dẫn khác | "Không tìm thấy trang" | – |

Mục chính theo quyền (chỉ hiện mục **đã làm**, không có liên kết chết): `DON_VI`: "Việc của đơn vị". `THAM_DINH`, `LANH_DAO`: "Tổng quan", "Hồ sơ đơn vị". `QUAN_TRI`: "Quản trị", "Hồ sơ đơn vị". Trang Quản trị có thanh mục con: "Tài khoản", "Nhập danh sách từ Excel", "Nhật ký", "Dữ liệu mẫu".

### 8.2. Quy tắc cho mã trình duyệt

- `fetch` cùng nguồn, kèm cookie; tự gắn `X-CSRF-Token`. `401 UNAUTHENTICATED` → về `/dang-nhap`. `PASSWORD_CHANGE_REQUIRED` → `/doi-mat-khau`. Vào trang không đúng quyền → trang "Không có quyền" (máy chủ vẫn là nơi quyết định).
- Chưa đăng nhập thì không tải và không hiện bất kỳ số liệu nào; chỉ được gọi `GET /api/he-thong/trang-thai` và `GET /api/auth/me`.
- Mọi lời gọi có trạng thái đang tải, lỗi (hiện `error.message`), rỗng. Kiểm dữ liệu biểu mẫu ở trình duyệt bằng zod trước khi gửi.
- **Cấm** `dangerouslySetInnerHTML`, `innerHTML`, `eval`. **Cấm thuộc tính `style` nội tuyến** (CSP `style-src 'self'`); kích thước động của hình vẽ dùng thuộc tính SVG.
- Mật khẩu, mật khẩu tạm, token phiếu giao: chỉ giữ trong trạng thái của trang đang mở; không ghi `localStorage`, `sessionStorage`, không đưa vào địa chỉ trang, không ghi `console`.
- Tải phiếu giao: gọi `POST` bằng `fetch`, nhận `blob`, tạo liên kết tải tạm rồi hủy ngay.
- Không gọi API theo chu kỳ (mục 6.4). TanStack Query: tắt `refetchInterval`.
- Đăng nhập xong chỉ chuyển tới đường dẫn nội bộ an toàn (chép `safe-redirect.ts` của hệ thống cũ).
- Không nạp gì từ mạng ngoài: không CDN, không phông ngoài, không dịch vụ đo lường.

### 8.3. `ui-layout` bàn giao

- `src/styles/`: `index.css` là điểm vào duy nhất (import các tệp còn lại); biến màu, phông, khoảng cách **chép từ** `thiet-ke-nq04/phuong-an-1/giao-dien.css`, giữ nguyên tên biến; `@font-face` trỏ tới `src/styles/phong-chu/*.woff2` (chép 6 tệp phông và 2 tệp giấy phép). Có kiểu in và kiểu điện thoại theo `GIAO-DIEN.md`.
- `src/components/ui/`: thành phần React **trình bày thuần** (không gọi API, không router, điều khiển qua props), xuất tập trung ở `index.ts`, đủ cho các trang ở mục 8.1: khung trang đã đăng nhập (thanh trên, mục chính, khối người dùng, nút "Mục" trên điện thoại, dải "Số liệu minh họa", chân trang), khung trang đăng nhập, tiêu đề trang, thanh mục con, nút (chính, phụ, nguy hiểm, bị khóa kèm lý do), ô chữ, ô mật khẩu có "Hiện"/"Ẩn", ô chọn, hộp chọn, nút chọn tệp, nhãn trạng thái, khối thông báo (đạt, lỗi, cảnh báo), bảng (tự thành khối trên điện thoại), phân trang, hộp xác nhận (giữ tiêu điểm, Esc đóng), khối mật khẩu tạm, trạng thái tải / rỗng / lỗi tải, hoa văn trống đồng (SVG), liên kết "Bỏ qua, tới nội dung chính". Mỗi thành phần có chú thích props ngay đầu tệp để `frontend` đọc.
- Trang mẫu tự kiểm: `src/components/ui/_mau/` có một trang HTML tĩnh hoặc một thành phần gom đủ các thành phần để chụp ảnh đối chiếu với `GIAO-DIEN.md` (không đưa vào bản dựng chính).

---

## 9. Đặc tả bảo mật (`security-qa` kiểm theo danh sách này)

1. **Mật khẩu:** mục 6.2. Không ghi mật khẩu (kể cả mật khẩu tạm) vào log, nhật ký, CSDL dạng rõ, tệp trên đĩa.
2. **Phiên, CSRF, cùng nguồn:** mục 6.4.
3. **Chống dò mật khẩu:** mục 6.3; bất biến: trên một tài khoản, kể từ lần gần nhất bộ đếm về 0 (đăng nhập đúng, hết thời gian tạm khóa, quản trị mở khóa hoặc đặt lại), số lượt thử **được giữ chỗ** (mỗi lượt giữ chỗ ứng với đúng một lần xác minh mật khẩu) không quá `LOGIN_MAX_FAILURES`, với mọi cách đan xen yêu cầu. Trong lúc tạm khóa không có lần xác minh nào. Hệ quả đã biết, chấp nhận như hệ thống cũ: quanh một lần đăng nhập đúng (bộ đếm về 0) có thể có tối đa `LOGIN_MAX_FAILURES - 1` lượt sai đã giữ chỗ từ trước cộng `LOGIN_MAX_FAILURES` lượt mới.
4. **Buộc đổi mật khẩu lần đầu:** mục 6.3 điểm 5.
5. **Phân quyền:** kiểm quyền hạn ở middleware theo mục 4 **và** kiểm phạm vi đơn vị ở tầng service. Mọi endpoint ở mục 7.3 có test cho đủ bốn quyền và cho người chưa đăng nhập.
6. **Dữ liệu vào:** zod strict cho thân, query, tham số; chỉ dùng Prisma tham số hóa; cấm `$queryRawUnsafe`, `$executeRawUnsafe`, nối chuỗi SQL. Tệp tải lên: chỉ nhận ở đúng một endpoint, đúng `Content-Type`, đúng chữ ký ZIP, giới hạn kích thước trước và sau giải nén (mục 6.5); không ghi tệp ra đĩa; lỗi của thư viện đọc Excel không lộ ra ngoài.
7. **Dữ liệu ra, XSS:** mục 8.2. CSP qua helmet: `default-src 'self'`; `script-src 'self'`; `style-src 'self'`; `img-src 'self' data:`; `font-src 'self'`; `connect-src 'self'`; `object-src 'none'`; `base-uri 'self'`; `form-action 'self'`; `frame-ancestors 'none'`. Nội dung từ tệp Excel (tên đơn vị...) luôn hiển thị như chữ thường.
8. **Header:** `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, tắt `X-Powered-By`, `Cache-Control: no-store` cho `/api/*`; HSTS chỉ khi chạy sau HTTPS.
9. **Tệp tải về:** tên tệp do máy chủ đặt; phiếu giao theo mục 6.6 (một lần, đúng người, không lưu đĩa).
10. **Nhật ký:** mục 5.3 và 6.9. Không có đường nào sửa, xóa từ giao diện hay API.
11. **Bí mật:** không có mật khẩu mặc định ở bất cứ đâu; `quantri` chỉ tạo bằng lệnh trên máy chủ, mật khẩu do người cài gõ; `.env` và `du-lieu/` nằm trong `.gitignore`.
12. **Lỗi:** không trả stack trace hay thông điệp nội bộ; lỗi lạ → `500 INTERNAL_ERROR`. Giữ các quyết định 13, 14, 27, 30, 32, 34 của hệ thống cũ (ký tự NUL; lỗi 4xx của framework; header của phản hồi lỗi; client hủy kết nối; hàng chờ nối ống; `/api` không bao giờ là tệp tĩnh) vì mã được chép sang.
13. **Phụ thuộc:** `npm audit --omit=dev` không còn high hoặc critical.
14. **Dữ liệu thật:** kho mã không chứa tên đơn vị thật, tên đăng nhập thật, file Excel của Ban (quy tắc 5 ở mục 3).
15. **Giới hạn đã biết của bản nội bộ** (ghi trong tài liệu, không tính là lỗi): chạy HTTP trong mạng nội bộ nên mật khẩu đi trên mạng chưa mã hóa; đặc tả mục 13 yêu cầu HTTPS và ý kiến bộ phận công nghệ thông tin Tỉnh ủy trước khi chạy chính thức. Kho phiếu giao nằm trong bộ nhớ nên mất khi khởi động lại.

---

## 10. Cấu hình và lệnh

### 10.1. Biến môi trường (đọc và kiểm bằng zod tại `src/models/env.ts`)

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NODE_ENV` | `development` | |
| `HOST` | `0.0.0.0` | Để máy khác trong mạng nội bộ truy cập được |
| `PORT` | `3004` | |
| `DATABASE_URL` | `file:./du-lieu/nq04.db` | Đường dẫn tương đối tính từ `nq04/` |
| `ALLOWED_HOSTS` | (trống) | Mục 6.4 |
| `TRUST_PROXY` | `0` | Số lớp proxy tin cậy |
| `COOKIE_SECURE` | `auto` | `auto`: gắn `Secure` khi yêu cầu đi qua HTTPS; `true`; `false` |
| `SESSION_IDLE_MINUTES` | `30` | |
| `SESSION_ABSOLUTE_HOURS` | `12` | |
| `LOGIN_MAX_FAILURES` | `5` | |
| `LOGIN_LOCK_MINUTES` | `15` | |
| `LOGIN_RATE_LIMIT` | `300` | Số lần gọi đăng nhập mỗi 15 phút cho một IP |
| `LOG_LEVEL` | `info` | |

Không có biến nào chứa mật khẩu. Ứng dụng chạy được khi **không có** tệp `.env`.

### 10.2. Lệnh (`package.json`, do `backend` viết; mã lệnh ở `scripts/`)

| Lệnh | Việc |
|---|---|
| `npm run dev` | Chạy đồng thời API (`tsx watch`, cổng 3004) và Vite (cổng 5173, chuyển `/api` về 3004) |
| `npm run build` | `prisma generate` → dựng giao diện ra `dist/client` → gói máy chủ bằng esbuild ra `dist/server/index.js` và luồng phụ đọc Excel ra `dist/server/doc-tep-xlsx-luong.js` (`--packages=external`, mục 6.5) |
| `npm start` | `node dist/server/index.js`: phục vụ `/api` và giao diện; in ra địa chỉ truy cập |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | `vitest run --config tests/vitest.config.ts` |
| `npm run db:generate`, `npm run db:migrate` | `prisma generate`; `prisma migrate deploy` |
| `npm run cai-dat` | `scripts/cai-dat.ts`: chạy `db:migrate` nếu cần; nếu chưa có `quantri` thì hỏi mật khẩu hai lần (không hiện chữ khi gõ), kiểm chính sách mục 6.2, tạo `quantri` (`QUAN_TRI`, họ tên "Quản trị hệ thống", `phaiDoiMatKhau = false`). Đã có `quantri` thì báo và dừng, không đổi gì. Khi đầu vào không phải bàn phím (chạy tự động), đọc mật khẩu từ dòng đầu của stdin |
| `npm run dat-lai-quan-tri` | Đặt lại mật khẩu `quantri` trên máy chủ (hỏi mật khẩu như trên), mở khóa, thu hồi phiên. Có tệp `dat-lai-quan-tri.bat` để người dùng Windows bấm đúp |
| `npm run du-lieu-mau` | Mục 6.8. Đã có đơn vị thật thì in "Hệ thống đã có đơn vị thật. Không nạp dữ liệu mẫu vào bản chính. Chỉ nạp ở bản thử." và thoát với mã khác 0, không đổi gì. Buộc nạp: `npm run du-lieu-mau -- --van-nap` |

Các lệnh trong `scripts/` gọi hàm của `src/auth` và `src/services`, không tự viết lại nghiệp vụ. Thông báo của lệnh bằng tiếng Việt.

---

## 11. Dữ liệu mẫu `mocks/` (`ops-docs` tạo, `scripts/du-lieu-mau.ts` đọc)

| Tệp | Cấu trúc mỗi phần tử |
|---|---|
| `mocks/don-vi-mau.json` | `{ ten, loai: "Xã, phường" \| "Sở, ngành" \| "Cơ quan có việc riêng", mucViecRieng: string \| null, bieuSoRieng: string \| null, tenDangNhap, inMatKhau: boolean }` |
| `mocks/tai-khoan-ban-mau.json` | `{ tenDangNhap, hoTen, quyen: "THAM_DINH" \| "LANH_DAO" }` |

- Đúng 20 đơn vị: "Xã Mẫu 01" đến "Xã Mẫu 09", "Phường Mẫu 01" đến "Phường Mẫu 03" (12 xã, phường); "Sở Mẫu A" đến "Sở Mẫu E" (5); "Cơ quan Mẫu A", "Cơ quan Mẫu B", "Cơ quan Mẫu C" (3; mục việc riêng lần lượt "IV.8", "IV.4", "IV.13"; riêng "Cơ quan Mẫu B" có biểu số riêng "Công an").
- Tên đăng nhập mẫu: `xa_mau01`..., `phuong_mau01`..., `so_maua`..., `coquan_maua`... `inMatKhau = true` cho đúng bốn tài khoản: `xa_mau01`, `phuong_mau01`, `so_maua`, `coquan_maua`.
- Hai tài khoản của Ban: `canbo_mau1` ("Cán bộ Phòng 2 (mẫu)", `THAM_DINH`), `lanhdao_mau1` ("Lãnh đạo Ban (mẫu)", `LANH_DAO`).
- Như vậy có 6 tài khoản thử đúng mục 14 đặc tả (một xã, một phường, một sở, một cơ quan có việc riêng, một cán bộ Phòng 2, một lãnh đạo). 16 tài khoản đơn vị mẫu còn lại vẫn được tạo với mật khẩu tạm ngẫu nhiên không in ra; cần dùng thì quản trị đặt lại.
- Không có mật khẩu trong `mocks/`.

---

## 12. Tài liệu và tệp chạy (`ops-docs`)

- `README.md`: hệ thống là gì, đợt 1 có gì, liên kết tới các hướng dẫn. Ngắn.
- `docs/HUONG-DAN-CAI-DAT.md`: tiếng Việt, từng bước, cho người không rành kỹ thuật, trên Windows: cài Node.js 22 LTS; giải nén; chạy `cai-dat.bat` (gõ mật khẩu `quantri`); chạy `chay.bat`; mở trình duyệt; cho máy khác trong mạng truy cập (địa chỉ IP, tường lửa Windows hỏi thì chọn cho phép mạng riêng); tách bản thử và bản chính (hai thư mục riêng, hai cổng khác nhau, bản thử nạp dữ liệu mẫu bằng `nap-du-lieu-mau.bat`); sao lưu tạm thời ở đợt 1 (tắt chương trình rồi chép thư mục `du-lieu/`; lệnh sao lưu, phục hồi có ở đợt 6); quên mật khẩu `quantri`; các giới hạn ở mục 9.15.
- `docs/HUONG-DAN-DUNG-THU-DOT-1.md`: các bước để người dùng tự kiểm ba điều kiện "Đạt khi" ở mục 1.1 và các chức năng của đợt 1.
- Bốn tệp chạy cho Windows (do `backend` viết, vì định nghĩa của `ops-docs` không gồm tệp `.bat`): `dat-lai-quan-tri.bat`: `npm run dat-lai-quan-tri` (nhắc tắt cửa sổ `chay.bat` trước). `cai-dat.bat`: `npm ci` → `npm run db:generate` → `npm run db:migrate` → `npm run build` → `npm run cai-dat`. `chay.bat`: `npm start`. `nap-du-lieu-mau.bat`: hỏi lại trước khi làm; nếu thư mục chưa có tệp `.env` thì tự tạo `.env` một dòng `PORT=3005` (đặt thư mục này làm bản thử), đã có thì giữ nguyên; rồi `npm run du-lieu-mau`. Tệp `.bat` dùng chữ **không dấu** trong thông báo (tránh lỗi bảng mã), kết thúc dòng CRLF, dùng `call npm ...`, tự chuyển về thư mục chứa nó, kiểm có `node` chưa, dừng lại và báo rõ khi một bước lỗi, `pause` trước khi đóng. Ghi rõ trong hướng dẫn: các tệp `.bat` **chưa được chạy thử trên Windows** trong môi trường phát triển.
- **Bản thử và bản chính:** hai thư mục riêng, đề nghị tên `nq04` (bản chính, cổng mặc định 3004) và `nq04-thu` (bản thử). Thư mục bản thử có tệp `.env` một dòng `PORT=3005`; tệp này do `nap-du-lieu-mau.bat` tự tạo ở lần chạy đầu, người dùng không phải tạo bằng tay. Cơ sở dữ liệu nằm trong `du-lieu/` của từng thư mục nên hai bản không dùng chung dữ liệu. Chỉ bản thử chạy `nap-du-lieu-mau.bat`. Hệ thống chỉ chặn được việc nạp dữ liệu mẫu khi đã có đơn vị thật; bản chính còn trống thì lệnh vẫn nạp được, khi đó mọi trang hiện dòng "Số liệu minh họa" và quản trị xóa được ở Quản trị → Dữ liệu mẫu (mục 6.8). Đây là giới hạn đã biết, ghi trong hướng dẫn.
- Câu về tự đăng xuất: đợt 1 chưa có biểu nhập nên chưa có gì để lưu nháp; việc lưu nháp khi hết phiên (đặc tả 3.3.7) làm cùng biểu nhập ở đợt 2 và 3. Hướng dẫn ghi đúng như vậy.
- `.env.example`: các biến ở mục 10.1 kèm giải thích tiếng Việt; không có giá trị bí mật.

---

## 13. Phân tầng mã máy chủ và bàn giao

```
HTTP → src/api (routes, middleware) → src/controllers (zod, gọi service/repository, định dạng phản hồi)
                                         ├→ src/services, src/auth      nghiệp vụ, giao dịch, bảo mật   core-lead
                                         └→ src/models/repositories     đọc danh sách, CRUD chuẩn      backend
                                    src/core (thuần): lỗi, quyền, chuẩn hóa, kiểm danh sách nhập, kiểu   core-lead
```

**`core-lead` bàn giao:**
- `src/core/`: `errors.ts` (`AppError` + hàm tạo lỗi theo bảng 7.1), `kieu.ts` (mục 7.2), `permissions.ts` (mục 4: `quyenHanCua(quyen)`, `coQuyen()`, `trangDauCua(quyen)`), `chuan-hoa.ts` (6.1), `mat-khau.ts` (chính sách 6.2, dùng chung với trình duyệt), `nhap-danh-sach.ts` (6.5, hàm thuần `kiemTraDanhSach`), `thoi-gian.ts` (6.10), `nhan.ts` (tên hiển thị của quyền, loại đơn vị, hành động nhật ký).
- `src/auth/`: `password.ts`, `session.ts`, `csrf.ts`, `auth-service.ts` (đăng nhập, đăng xuất, đổi mật khẩu, khóa), `account-service.ts` (tạo `quantri` ban đầu, đặt lại `quantri` từ máy chủ, cấp tài khoản của Ban, khóa, mở khóa, đặt lại, cấp lại hàng loạt, tạo hàng loạt tài khoản đơn vị cho nhập danh sách), `middleware.ts` (`authenticate`, `requireAuth`, `requirePermission`, `csrfProtection`, `enforcePasswordChange`), kiểu `req.auth`.
- `src/services/`: `audit-service.ts`, `nhap-danh-sach-service.ts` (đọc tệp, xem trước, thực hiện, hủy), `phieu-giao-service.ts` (kho bộ nhớ + sinh `.docx`), `du-lieu-mau-service.ts` (nạp, đếm, xóa), `don-vi-service.ts` (đọc một đơn vị có kiểm phạm vi), `mappers.ts`.
- Thêm: `tao-dich-vu.ts` (`taoDichVu(db, env)` dựng mọi service, gọi **một lần** cho mỗi tiến trình vì kho phiếu giao nằm trong đối tượng này), `giao-dich.ts` (mục 5.4), `doc-tep-xlsx.ts` (tự giải nén có trần, chặn ô ở quá xa, rồi mới đưa cho thư viện đọc Excel) và `doc-tep-xlsx-luong.ts` (luồng phụ có trần bộ nhớ và thời gian; mọi việc đọc tệp chạy trong đó, mục 6.5).
- `dv.xacThuc.khoiDong()` gọi lúc khởi động: dọn phiên đã hết hạn và các `lo_nhap` đã hết hạn quá 7 ngày.
- Service trả dữ liệu **đúng kiểu mục 7.2** để controller chỉ bọc `{ data }`. Service nhận `PrismaClient` qua tham số hoặc qua một điểm khởi tạo để test thay được CSDL.

**`backend` bàn giao:**
- Giai đoạn A: khung dự án (`package.json` với đủ thư viện mục 2.1 và lệnh mục 10.2, `tsconfig.json`, `prisma.config.ts`, `.gitignore`), `prisma/schema.prisma` + migration đầu (kèm trigger 5.3), `src/models/db.ts`, `src/models/env.ts`. Chạy được: `npm ci`, `npm run db:generate`, `npm run db:migrate`, `npm run typecheck`.
- Giai đoạn C: `src/models/schemas/*`, `src/models/repositories/*` (danh sách đơn vị, tài khoản, nhật ký có lọc, tìm, phân trang), `src/controllers/*`, `src/api/app.ts` (xuất `createApp(deps)` cho Supertest), `src/api/server.ts`, `src/api/routes/*`, `src/api/middleware/*`, phục vụ giao diện tĩnh + fallback SPA, `scripts/*`.

---

## 14. Kiểm thử và nghiệm thu đợt 1 (`security-qa`)

- `tests/` dùng Vitest + Supertest trên `createApp()`; mỗi file test một CSDL SQLite tạm (tạo từ migration), xóa sau khi chạy. Không dùng CSDL trong `du-lieu/`.
- Bắt buộc có test tự động cho: phân quyền mục 4 trên **mọi** endpoint mục 7.3 (đặc tả mục 13 yêu cầu test phân quyền); đơn vị A không đọc được đơn vị B; khóa sau 5 lần sai và mở lại sau 15 phút (thay đồng hồ); khóa trong tình huống chạy đua; buộc đổi mật khẩu; CSRF và cùng nguồn; hết phiên 30 phút; nhập danh sách (đủ các trạng thái và mã lỗi mục 6.5, tên tự tạo, trùng thì thêm số, tệp hỏng, tệp quá lớn); phiếu giao chỉ tải một lần và đúng người; nhật ký không sửa, không xóa được (kể cả bằng SQL qua Prisma); mật khẩu không xuất hiện trong log, nhật ký, CSDL; header bảo mật.
- Nghiệm thu "nhập được file 192 tài khoản": test dùng **tệp tự sinh** 195 dòng với tên mẫu (192 dòng "Có", 3 dòng "Cần xác nhận") có cùng cấu trúc cột với tệp của Ban. Ngoài ra `security-qa` chạy thử với tệp thật do Leader đưa đường dẫn (tệp nằm ngoài kho mã, không chép vào kho) và ghi kết quả vào `AUDIT.md` mà **không ghi tên đơn vị hay tên đăng nhập thật**.
- Chạy thử trên trình duyệt (Playwright có sẵn trong môi trường): đăng nhập từng quyền, gõ thẳng địa chỉ ngoài quyền, luồng nhập danh sách, giao diện đối chiếu `GIAO-DIEN.md` mục 19.
- Ghi kết quả vào `nq04/AUDIT.md`. Chỉ ghi `PASSED` khi không còn phát hiện mức Nghiêm trọng, Cao, Trung bình.

---

## 15. Kế hoạch điều phối đợt 1

| Giai đoạn | Sub-agent | Gói việc | Phụ thuộc |
|---|---|---|---|
| A | `backend` | Khung dự án, schema, migration, `db.ts`, `env.ts` | – |
| B | `core-lead` | `src/core`, `src/auth`, `src/services` | A |
| B | `ui-layout` | `src/styles`, `src/components/ui` | A |
| B | `ops-docs` | `mocks/`, `.env.example` | – |
| C | `backend` | schemas, repositories, controllers, routes, app, server, scripts, ba tệp `.bat` | B (`core-lead`, `mocks`) |
| C | `frontend` | `app/` (api-client, phiên, router) rồi các trang mục 8.1 | B (`ui-layout`, `core-lead`) |
| D | Leader + `ops-docs` | Dựng, chạy thử từ đầu đến cuối, sửa lỗi tích hợp; hoàn thiện hướng dẫn | C |
| E | `security-qa` | Kiểm toán theo mục 9 và 14, viết và chạy test, ghi `AUDIT.md` | D |
| F | Leader | Lặp sửa lỗi tới khi `PASSED`; báo cáo; dừng cho người dùng chạy thử (đặc tả mục 0.2) | E |

---

## 16. Giả định và điểm chờ người dùng

Không điểm nào chặn đợt 1. Leader báo người dùng khi tổng kết.

1. Hệ thống NQ04 làm riêng trong `nq04/`, không đụng hệ thống cũ (mục 1.3).
2. Công nghệ khác đề xuất của đặc tả (mục 1.3).
3. Thông báo tạm khóa hiện rõ ở trang đăng nhập (mục 6.3).
4. Chính sách mật khẩu thêm một ý ngoài đặc tả: không trùng tên đăng nhập (mục 6.2).
5. Khi tệp Excel còn dòng lỗi thì chưa tạo tài khoản nào; dòng "Cấp tài khoản" khác "Có" thì không tạo cả đơn vị (mục 6.5).
6. Tên đăng nhập tự tạo không gắn tiền tố (mục 6.1).
7. Danh sách giao tài khoản là tệp Word, mỗi tài khoản một trang, chưa theo thể thức nào của Ban (mục 6.6).
8. Quản trị là người duy nhất xem nhật ký (mục 4); đặc tả chưa nói ai được xem.
9. Bản nội bộ chạy HTTP trong mạng nội bộ (mục 9.15).
10. Các tệp `.bat` chưa chạy thử trên Windows (mục 12).
11. Tệp `.bat` giao cho `backend` (định nghĩa của `ops-docs` không gồm tệp `.bat`) (mục 3, 12).
12. Hai kiểu đặt dấu thanh của cùng một tên ("Hoà" và "Hòa", "uỷ" và "ủy") được coi là một tên đơn vị khi dò trùng (mục 6.1).
13. Bản chính còn trống vẫn nạp được dữ liệu mẫu nếu chạy nhầm `nap-du-lieu-mau.bat`; xóa lại được, có dòng "Số liệu minh họa" báo (mục 12).
14. Tệp Excel có ô, dòng nằm rất xa bảng (quá dòng 10.000 hoặc quá cột 256), có hơn 20 trang tính, hoặc có dạng viết lạ mà Excel không tự ghi ra thì bị từ chối kèm câu hướng dẫn lưu lại; đây là cái giá để một tệp cố tình làm hỏng không làm treo hay tắt hệ thống (mục 6.5).
15. Tắt hệ thống khi đang có lượt nhập danh sách chạy dở (quá 3 giây) thì lượt đó không tạo tài khoản nào, quản trị làm lại sau khi mở lại (mục 12; ghi trong hướng dẫn).
16. Việc còn lại sau kiểm toán đợt 1 (`AUDIT.md`, phần "LẦN KIỂM 3, BỔ SUNG"), chuyển sang đầu đợt 2, không chặn dùng thử: D3-02 (tên đơn vị rất dài không dấu cách bị cắt ở danh sách đơn vị trên điện thoại), D3-03 (khung cuộn ngang của bảng chưa có viền tiêu điểm 3px, nút cột cuối có thể khuất khi bảng có chuỗi rất dài), D3-04 (tiêu đề cột lặp từ 27 lần thì câu báo lỗi chưa đúng lời khuyên), INFO-22, INFO-23, INFO-25, INFO-26 (các giới hạn đã biết của lớp cô lập bộ đọc Excel; Node 23 không được hỗ trợ, dùng bản 22 LTS).
17. Chưa thử tệp do chính Microsoft Excel lưu (máy thử không có Excel; đã thử tệp do LibreOffice, openpyxl, xlsxwriter, write-excel-file ghi). Cần thử trên bản thử trước khi dùng thật.
