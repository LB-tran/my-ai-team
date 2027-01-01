# KIẾN TRÚC: HỆ THỐNG THEO DÕI NQ 04 VÀ CTr 27 (thư mục `nq04/`)

**Đơn vị sử dụng:** Ban Nội chính Tỉnh ủy Thanh Hóa.
**Tài liệu này là nguồn sự thật duy nhất về kỹ thuật** cho mọi sub-agent. Chỉ Leader được sửa. Thấy mâu thuẫn hoặc thiếu thì **báo lại Leader**, không tự đổi thiết kế.
**Nguồn nghiệp vụ:** file đặc tả của Ban (bản cập nhật lần 3, ngày 28/12/2026). File đặc tả không nằm trong kho mã; Leader đưa đường dẫn khi giao việc. Đặc tả và tài liệu này lệch nhau thì báo Leader.
**Quy ước giao diện:** `nq04/GIAO-DIEN.md` (phương án "Trống đồng" người dùng đã chọn).

Mục 1 đến 16 mô tả **đợt 1** theo mục 15 của đặc tả: cài đặt, đăng nhập, bốn quyền, nhập đơn vị từ Excel, nhật ký. **Đợt 2** (danh mục nhiệm vụ, số liệu nền, trang "Việc của đơn vị") nằm ở **mục 17**. Mỗi đợt sau thêm một mục mới ở cuối file. Mục của đợt sau được phép sửa quy định của đợt trước; khi đó nó ghi rõ sửa điểm nào.

**Thay đổi về nơi chạy (người dùng quyết ngày 29/12/2026):** hệ thống sẽ được 192 đơn vị truy cập **qua Internet** (dự kiến địa chỉ dạng tên miền con, sau HTTPS), không chỉ trong mạng nội bộ. Mọi thiết kế từ đợt 2 phải coi mạng là không tin cậy. Việc gia cố riêng cho Internet (mục 16, điểm 18) làm ở một đợt riêng sau đợt 6.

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
| `METHOD_NOT_ALLOWED` | 405 | Lệnh `HEAD` vào đường dẫn xuất tệp (đợt 5, mục 20.14 điểm 6); kèm tiêu đề `Allow: GET` |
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
| `/tong-quan` | Trang chờ của đợt 5: câu "Trang Tổng quan chưa có trong bản dùng thử này." (chữ theo 17.11 điểm 11) và liên kết sang "Hồ sơ đơn vị" | `THAM_DINH`, `LANH_DAO` |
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
| `npm run db:generate`, `npm run db:migrate` | `prisma generate`; `scripts/db-migrate.ts` (bên trong chạy `prisma migrate deploy`; báo lỗi bằng tiếng Việt, xem 19.12 điểm 6) |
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
- **Từ đợt 2** có thêm ba đơn vị mẫu và hai tệp mẫu về việc, số liệu nền; số đơn vị là 23, số tài khoản đơn vị in mật khẩu là 6. Xem 17.3.13.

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
18. **Việc để dành cho đợt "đưa lên Internet"** (sau đợt 6): xem lại đánh đổi ở mục 6.3 điểm 2 (thông báo tạm khóa cho biết tên đăng nhập có tồn tại; quy tắc "sai 5 lần khóa 15 phút" cho phép người ngoài cố tình làm khóa tạm tài khoản của một đơn vị); giới hạn tần suất chung cho mọi API; HSTS; chạy như dịch vụ tự khởi động; hướng dẫn đặt sau máy chủ HTTPS; quét mã độc cho tệp tải lên; hai bản hướng dẫn cho hai hướng đặt máy (máy chủ thuê, máy chủ Văn phòng Tỉnh ủy).

---

## 17. ĐỢT 2: danh mục nhiệm vụ, số liệu nền, trang "Việc của đơn vị"

Mọi quy định ở mục 2, 3, 5.3, 5.4, 6.1, 6.9, 6.10, 7.1, 8.2, 9 vẫn có hiệu lực cho mã mới. Mục này chỉ ghi phần thêm và phần sửa.

### 17.1. Phạm vi

1. **Danh mục nhiệm vụ** trong cơ sở dữ liệu: 14 nhóm, 79 nhiệm vụ, chép đúng mục 6 của đặc tả. Trang xem danh mục cho Ban.
2. **Trang "Việc của đơn vị"**: mỗi đơn vị thấy đúng việc của mình; khai tình trạng từng việc có thời hạn; minh chứng (văn bản, tệp PDF, hoặc dấu "Gửi theo đường văn bản mật"); gửi Phòng 2 xác nhận.
3. **Số liệu nền** đến 31/12/2026: ba phần theo mục 4 của đặc tả (phần danh mục dự án, nhà đất chỉ có chỗ chờ, làm ở đợt 4); gửi, xác nhận, trả lại.
4. **Trang "Chờ xác nhận"** của Thẩm định, phần việc có thời hạn và số liệu nền (phần báo cáo quý thêm ở đợt 3).
5. **Hồ sơ đơn vị** (Ban xem): thêm tình trạng việc và số liệu nền của đơn vị.
6. **Kho tệp PDF** (đặc tả mục 12) và **bản nháp tự lưu** (đặc tả 3.3.7).
7. Sửa ba việc còn lại của đợt 1: D3-02, D3-03, D3-04 (`AUDIT.md`).

**Đạt khi (đặc tả mục 15):** đủ 79 việc, đúng thời hạn; mỗi loại đơn vị chỉ thấy đúng việc của mình; việc quá hạn tự hiện; kế hoạch chỉ có số, ngày mà không có bản PDF thì không được tính hoàn thành.

**Chưa làm ở đợt 2:** kết quả từng quý của việc thường xuyên, 12 số, báo cáo quý, quản lý kỳ (đợt 3); danh mục dự án, nhà đất (đợt 4); tổng hợp, biểu đồ, xuất tệp (đợt 5); sửa danh mục từ giao diện (đợt 6).

### 17.2. Mô hình dữ liệu thêm (migration mới `dot_2`, không sửa migration cũ)

**Ngày lịch** (thời hạn, ngày xong, ngày văn bản) lưu dạng chuỗi `yyyy-mm-dd`, không dùng `DateTime`, để không lệch múi giờ. **Tiền** lưu số nguyên **nghìn đồng** kiểu `BigInt` (người dùng nhập và xem theo **triệu đồng**, tối đa 3 chữ số thập phân). Lý do: cộng số nguyên thì tổng ở mọi nơi luôn bằng nhau (điều kiện nghiệm thu đợt 5).

```prisma
enum ChuKy            { KHONG  MOI_QUY  MOI_NAM }
enum TrangThaiViec    { CHUA_LAM  DANG_LAM  CHO_XAC_NHAN  HOAN_THANH  KHONG_PHAT_SINH }   // đúng 5 trạng thái của đặc tả mục 8
enum DeNghiViec       { HOAN_THANH  KHONG_PHAT_SINH }
enum LoaiMinhChung    { VAN_BAN  TEP  VAN_BAN_MAT }
enum LoaiKy           { SO_LIEU_NEN  QUY }
enum TrangThaiKy      { CHUA_MO  DANG_MO  DA_KHOA }
enum TrangThaiBaoCao  { NHAP  DA_GUI  TRA_LAI  DA_XAC_NHAN }   // "Khóa" = kỳ DA_KHOA, không lưu riêng

model NhomNhiemVu {
  id            Int      @id @default(autoincrement())
  ma            String   @unique      // "CHUNG", "BCD", "HDND"...
  muc           String   @unique      // "IV.14", "IV.1"... khớp DonVi.mucViecRieng
  ten           String                // tiêu đề nhóm ở mục 6 đặc tả
  ghiChu        String?               // "Ban Nội chính nhập thay"
  laViecChung   Boolean  @default(false)   // nhóm CHUNG
  mienViecChung Boolean  @default(false)   // đơn vị được giao nhóm này KHÔNG làm việc chung và KHÔNG nhập số (nhóm UBND)
  laCuaBan      Boolean  @default(false)   // nhóm của chính Ban Nội chính (BNC): áp quy tắc hai người (17.3.9)
  thuTu         Int
  nhiemVu       NhiemVu[]
  @@map("nhom_nhiem_vu")
}

model NhiemVu {
  id            Int      @id @default(autoincrement())
  ma            String   @unique      // "CHUNG-01"
  nhomId        Int
  nhom          NhomNhiemVu @relation(fields: [nhomId], references: [id], onDelete: Restrict)
  noiDung       String                // cột "Nhiệm vụ", nguyên văn đặc tả
  tenRutGon     String?               // GIAO-DIEN.md mục 16; chỉ 10 việc chung có
  hanNgay       String?               // "2026-06-30"; null nếu không có thời hạn
  chuKy         ChuKy                 // phần lặp lại
  thoiHanGhi    String                // cột "Thời hạn", nguyên văn: "30/9/2026, sau đó mỗi quý"
  canNop        String                // cột "Cần nộp", nguyên văn
  batBuocBanPdf Boolean  @default(false)   // CHUNG-01: phải có bản PDF mới tính hoàn thành
  chiDanhDauMat Boolean  @default(false)   // VPTU-01: "Chỉ báo tình trạng, không tải văn bản"
  anTuLuc       DateTime?             // đợt 6: ẩn, không xóa
  thuTu         Int
  taoLuc        DateTime @default(now())
  capNhatLuc    DateTime @updatedAt
  viecDonVi     ViecDonVi[]
  @@index([nhomId, thuTu])
  @@map("nhiem_vu")
}

model ViecDonVi {                     // bảng nhiem_vu_don_vi: CHỈ cho việc có thời hạn (hanNgay khác null)
  id                Int      @id @default(autoincrement())
  nhiemVuId         Int
  nhiemVu           NhiemVu  @relation(fields: [nhiemVuId], references: [id], onDelete: Restrict)
  donViId           Int
  donVi             DonVi    @relation(fields: [donViId], references: [id], onDelete: Restrict)
  trangThai         TrangThaiViec
  deNghi            DeNghiViec?       // có khi CHO_XAC_NHAN; giữ lại sau khi xác nhận
  ngayXongThucTe    String?
  lyDoCham          String?           // ≤ 1.000
  ngayDuKien        String?
  lyDoKhongPhatSinh String?           // ≤ 1.000
  guiLuc            DateTime?
  guiBoiId          Int?
  xacNhanLuc        DateTime?
  xacNhanBoiId      Int?
  daNhanBanMat      Boolean  @default(false)
  yKienTraLai       String?           // ≤ 1.000; xóa khi đơn vị gửi lại
  traLaiLuc         DateTime?
  traLaiBoiId       Int?
  phienBan          Int      @default(0)   // tăng 1 mỗi lần ghi (khóa lạc quan)
  taoLuc            DateTime @default(now())
  capNhatLuc        DateTime @updatedAt
  minhChung         MinhChung[]
  @@unique([nhiemVuId, donViId])
  @@index([donViId])
  @@index([trangThai])
  @@map("nhiem_vu_don_vi")
}

model MinhChung {
  id          Int       @id @default(autoincrement())
  viecDonViId Int?                    // đợt 4 thêm mucTaiSanId
  viecDonVi   ViecDonVi? @relation(fields: [viecDonViId], references: [id], onDelete: Restrict)
  loai        LoaiMinhChung
  soVanBan    String?                 // ≤ 50
  ngayVanBan  String?
  trichYeu    String?                 // ≤ 300
  tepId       Int?      @unique
  tep         Tep?      @relation(fields: [tepId], references: [id], onDelete: Restrict)
  taoBoiId    Int
  taoLuc      DateTime  @default(now())
  @@index([viecDonViId])
  @@map("minh_chung")
}

model Tep {                           // mọi tệp PDF đã nhận (minh chứng; đợt 3: báo cáo ký số)
  id          Int      @id @default(autoincrement())
  maLuu       String   @unique        // 32 ký tự hex ngẫu nhiên: tên tệp trên đĩa, KHÔNG lấy từ người dùng
  tenGoc      String                  // tên người dùng đặt, đã làm sạch; chỉ để hiển thị
  kichThuoc   Int
  bam         String                  // SHA-256 (hex)
  donViId     Int                     // đơn vị sở hữu, để kiểm phạm vi
  taiLenBoiId Int
  taoLuc      DateTime @default(now())
  minhChung   MinhChung?
  @@index([donViId])
  @@index([bam])
  @@map("tep")
}

model KyBaoCao {
  id        Int         @id @default(autoincrement())
  loai      LoaiKy
  nam       Int                       // số liệu nền: 2026 (đến 31/12/2026)
  quy       Int         @default(0)   // 1..4; 0 với số liệu nền
  tuNgay    String?                   // null với số liệu nền
  denNgay   String                    // "2026-12-31"
  hanNop    String                    // "2027-03-15"
  trangThai TrangThaiKy
  taoLuc    DateTime    @default(now())
  capNhatLuc DateTime   @updatedAt
  soLieuNen SoLieuNen[]
  @@unique([loai, nam, quy])
  @@map("ky_bao_cao")
}

model SoLieuNen {
  id            Int      @id @default(autoincrement())
  donViId       Int      @unique
  donVi         DonVi    @relation(fields: [donViId], references: [id], onDelete: Restrict)
  kyId          Int
  ky            KyBaoCao @relation(fields: [kyId], references: [id], onDelete: Restrict)
  trangThai     TrangThaiBaoCao
  conPhaiThuHoi BigInt?               // nghìn đồng; null = chưa có số liệu (khác 0)
  donTon        Int?                  // null = chưa có số liệu
  guiLuc        DateTime?
  guiBoiId      Int?
  xacNhanLuc    DateTime?
  xacNhanBoiId  Int?
  yKienTraLai   String?
  traLaiLuc     DateTime?
  traLaiBoiId   Int?
  phienBan      Int      @default(0)
  taoLuc        DateTime @default(now())
  capNhatLuc    DateTime @updatedAt
  @@map("so_lieu_nen")
}

model BanNhap {                       // nội dung đang nhập dở, tự lưu (17.3.10)
  id         Int      @id @default(autoincrement())
  taiKhoanId Int
  taiKhoan   TaiKhoan @relation(fields: [taiKhoanId], references: [id], onDelete: Cascade)
  khoa       String                   // "viec:12", "so-lieu-nen"
  duLieu     Json
  capNhatLuc DateTime
  @@unique([taiKhoanId, khoa])
  @@map("ban_nhap")
}
```

`BigInt` không đi qua JSON được: mapper đổi sang `number` (trần nhập 999.999.999.999 nghìn đồng, nhỏ hơn 2^53). Không endpoint nào được trả `bigint` thô.

**Dữ liệu gốc của danh mục** nằm ở `prisma/du-lieu-goc/danh-muc-nhiem-vu.json` (`backend` tạo, chép **máy móc** từ các bảng mục 6 của đặc tả, không gõ lại bằng tay):

```json
{ "nhom": [ { "ma": "CHUNG", "muc": "IV.14", "ten": "Việc chung", "ghiChu": null,
              "laViecChung": true, "mienViecChung": false, "laCuaBan": false,
              "nhiemVu": [ { "ma": "CHUNG-01", "noiDung": "...", "tenRutGon": "...", "hanNgay": "2026-06-30",
                             "chuKy": "KHONG", "thoiHanGhi": "30/6/2026", "canNop": "...",
                             "batBuocBanPdf": true, "chiDanhDauMat": false } ] } ] }
```

- Thứ tự nhóm như mục 6 đặc tả: CHUNG (IV.14), BCD (IV.1, ghi chú "Ban Nội chính nhập thay"), HDND (IV.2), UBND (IV.3, `mienViecChung`), CA (IV.4), VKS (IV.5), TA (IV.6), BNC (IV.7, `laCuaBan`), BTC (IV.8), UBKT (IV.9), TGDV (IV.10), VPTU (IV.11), MTTQ (IV.12), TCT (IV.13). Tên nhóm là tiêu đề mục 6.x của đặc tả, bỏ phần trong ngoặc. Tên nhóm là dữ liệu danh mục, được phép có trong kho mã (không thuộc điều cấm ở quy tắc 5 mục 3; điều cấm đó nói về danh sách 192 đơn vị và tên đăng nhập).
- Quy đổi cột "Thời hạn": chỉ có ngày → `hanNgay`, `KHONG`; "Mỗi quý" và "Không ghi hạn, theo dõi mỗi quý" → `MOI_QUY`; "Mỗi năm" → `MOI_NAM`; "ngày, sau đó mỗi quý" → `hanNgay` + `MOI_QUY`.
- `batBuocBanPdf` chỉ CHUNG-01. `chiDanhDauMat` chỉ VPTU-01. `tenRutGon`: 10 việc chung, theo `GIAO-DIEN.md` mục 16.
- **Số để tự kiểm:** 14 nhóm; 79 nhiệm vụ (10 việc chung, 69 việc riêng: 6, 3, 10, 5, 6, 6, 7, 6, 5, 6, 3, 3, 3 theo thứ tự nhóm trên); 27 việc có `hanNgay` (7 việc hạn 30/6/2026; 4 việc hạn 30/9/2026; 14 việc hạn 31/12/2026; 2 việc hạn 31/12/2027 là VKS-01 và MTTQ-02); `chuKy`: 22 `KHONG`, 54 `MOI_QUY` (trong đó 5 việc có cả `hanNgay`: CHUNG-03, UBND-03, UBND-04, UBND-08, TGDV-01), 3 `MOI_NAM` (UBND-10, VPTU-03, TCT-01).
- **Khởi tạo:** `danhMuc.khoiTao()` đọc tệp này và chỉ nạp khi bảng `nhom_nhiem_vu` **đang trống** (sau này quản trị sửa trong CSDL, không bao giờ bị ghi đè). Cùng lúc tạo kỳ số liệu nền nếu chưa có: `SO_LIEU_NEN`, `nam` 2026, `quy` 0, `denNgay` 2026-12-31, `hanNop` 2027-03-15, `DANG_MO` (đợt 3 mới có trang quản lý kỳ). Gọi ở `npm run cai-dat` và mỗi lần máy chủ khởi động (để bản đã cài đợt 1 tự có danh mục sau khi cập nhật). Ghi nhật ký `danh_muc.khoi_tao`.

### 17.3. Quy tắc nghiệp vụ

**17.3.1. Việc của một đơn vị** (`src/core/viec.ts`, hàm thuần):

- Nhóm riêng của đơn vị: các nhóm có `muc` nằm trong `DonVi.mucViecRieng`.
- Đơn vị làm 10 việc chung và nhập số (`nhapSo = true`) **trừ khi** có một nhóm riêng mang `mienViecChung`.
- Việc của đơn vị = việc chung (nếu `nhapSo`) + việc của các nhóm riêng, bỏ việc đã ẩn. Đơn vị không bao giờ nhận được việc ngoài tập này, kể cả khi gõ thẳng mã việc (`404`).
- `laDonViCuaBan` = đơn vị có nhóm riêng mang `laCuaBan`.

**17.3.2. Tình trạng hiển thị của một việc có thời hạn** (một hàm duy nhất `tinhTrangViec()`, dùng cho cả trang đơn vị lẫn trang của Ban). `homNay` là ngày theo giờ Việt Nam lấy từ `bayGio()`. `daQuaHan` = `homNay > hanNgay`.

| `TinhTrangViec` | Điều kiện (xét từ trên xuống) | Chữ hiện (`GIAO-DIEN.md` 11.2) |
|---|---|---|
| `HOAN_THANH_DUNG_HAN` | `HOAN_THANH`, `ngayXongThucTe ≤ hanNgay` | Hoàn thành đúng hạn |
| `HOAN_THANH_CHAM` | `HOAN_THANH`, `ngayXongThucTe > hanNgay` | Hoàn thành chậm |
| `KHONG_PHAT_SINH` | `KHONG_PHAT_SINH` (Phòng 2 đã đồng ý) | Không phát sinh |
| `CHO_XAC_NHAN` | `CHO_XAC_NHAN` | Chờ xác nhận (kèm "đề nghị: hoàn thành" hoặc "đề nghị: không phát sinh") |
| `CHUA_CO_SO_LIEU` | chưa có bản ghi `ViecDonVi` | Chưa có số liệu |
| `THIEU_BAN_KE_HOACH` | việc `batBuocBanPdf`; có minh chứng `VAN_BAN`; không có minh chứng nào kèm tệp; không có `VAN_BAN_MAT` | Thiếu bản kế hoạch |
| `QUA_HAN` | `CHUA_LAM` hoặc `DANG_LAM`, `daQuaHan` | Quá hạn (kèm chữ trạng thái đã khai) |
| `CON_HAN` | `CHUA_LAM` hoặc `DANG_LAM`, chưa qua hạn | Chưa làm / Đang làm |

- "Quá hạn" không lưu, không chọn tay; tính lại mỗi lần đọc.
- "Thiếu bản kế hoạch" đứng trước "Quá hạn" (đặc tả mục 8: đếm riêng, không gộp vào quá hạn).
- **Quy đổi sang năm nhóm đếm của đặc tả 5.3** (`nhomDem()`; đây là mặc định của Leader cho câu hỏi số 6 ở `GIAO-DIEN.md` mục 17): Hoàn thành ← hai mức hoàn thành; Đang làm, còn hạn ← `CON_HAN`; Quá hạn ← `QUA_HAN`; Chưa có số liệu ← `CHUA_CO_SO_LIEU`; Thiếu bản kế hoạch ← `THIEU_BAN_KE_HOACH`. Hai tình trạng còn lại (`CHO_XAC_NHAN`, `KHONG_PHAT_SINH`) **đếm riêng, hiện riêng**, không nhét vào năm nhóm. Đơn vị chưa khai gì thì là "Chưa có số liệu" dù đã qua hạn (không coi là "Quá hạn" khi chưa biết gì).
- Dấu hiệu kèm theo: `thieuMinhChung` (đang `CHO_XAC_NHAN` đề nghị hoàn thành mà không có minh chứng nào); `biTraLai` (`yKienTraLai` khác null).
- **Nhóm trên trang đơn vị** (`nhomHienThi`): `CAN_XU_LY` "Cần xử lý trước" = `QUA_HAN`, `THIEU_BAN_KE_HOACH`, `CHUA_CO_SO_LIEU` mà `daQuaHan`, hoặc `biTraLai`; `DA_HOAN_THANH` "Đã hoàn thành" = hai mức hoàn thành và `KHONG_PHAT_SINH`; còn lại là `CO_THOI_HAN` "Việc có thời hạn". Việc `MOI_QUY` và `MOI_NAM` hiện ở hai danh sách riêng (một việc vừa có hạn vừa mỗi quý thì có mặt ở cả hai nơi).

**17.3.3. Đơn vị khai một việc có thời hạn.** Đơn vị chỉ thao tác được khi chưa có bản ghi hoặc đang `CHUA_LAM`, `DANG_LAM` (`duocSua`).

- **Lưu tình trạng** (`CHUA_LAM` hoặc `DANG_LAM`): nếu `daQuaHan` thì bắt buộc `lyDoCham` (1 đến 1.000 ký tự) và `ngayDuKien` (từ `homNay` trở đi). Điều kiện xét theo **ngày**, không theo nhãn: việc đang hiện "Thiếu bản kế hoạch" mà đã qua hạn cũng phải ghi. Thời hạn gốc không bao giờ đổi.
- Bản ghi `DANG_LAM` đã qua hạn mà chưa có `lyDoCham`, `ngayDuKien` vẫn có thể tồn tại (vừa thêm minh chứng đầu tiên, hoặc vừa bị Phòng 2 trả lại). Hệ thống không tự chặn ở các bước đó; lần "Lưu tình trạng" kế tiếp mới đòi. **Trả lại** giữ nguyên `ngayXongThucTe`, `lyDoCham`, `ngayDuKien`, minh chứng mà đơn vị đã khai để đơn vị sửa rồi gửi lại, không phải gõ lại.
- **Gửi Phòng 2 xác nhận hoàn thành**: bắt buộc `ngayXongThucTe` (ngày thật, không sau `homNay`); nếu `ngayXongThucTe > hanNgay` thì bắt buộc `lyDoCham`. Việc `batBuocBanPdf` phải có ít nhất một minh chứng kèm tệp PDF hoặc một `VAN_BAN_MAT`; thiếu thì **từ chối gửi** với câu "Chưa có bản PDF của kế hoạch nên chưa gửi xác nhận được. Tải bản PDF lên, hoặc đánh dấu 'Gửi theo đường văn bản mật' nếu kế hoạch là văn bản mật." (số, ngày đã nhập vẫn được giữ vì minh chứng lưu riêng; việc hiện "Thiếu bản kế hoạch"). Việc khác: không có minh chứng nào **vẫn gửi được**, kèm cảnh báo và dấu `thieuMinhChung` cho Phòng 2 (đặc tả mục 9, cảnh báo 3). Gửi xong: `CHO_XAC_NHAN`, `deNghi = HOAN_THANH`, xóa `yKienTraLai`.
- **Gửi đề nghị "Không phát sinh"**: bắt buộc `lyDoKhongPhatSinh` (1 đến 1.000 ký tự). Gửi xong: `CHO_XAC_NHAN`, `deNghi = KHONG_PHAT_SINH`.
- Khi `CHO_XAC_NHAN`, `HOAN_THANH`, `KHONG_PHAT_SINH`: đơn vị chỉ xem. Không có nút rút lại.
- Mọi lệnh ghi kèm `phienBan` đã đọc (chưa có bản ghi thì gửi 0); lệch → `409 CONFLICT` "Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại."

**17.3.4. Minh chứng.** Tối đa 10 minh chứng cho một việc của một đơn vị. Chỉ thêm, xóa được khi `duocSua`. Thêm minh chứng đầu tiên khi chưa có bản ghi thì tạo bản ghi `DANG_LAM`. Mỗi lần thêm, xóa tăng `phienBan` của việc.

| Loại | Trường | Ghi chú |
|---|---|---|
| `VAN_BAN` | `soVanBan` (1 đến 50), `ngayVanBan` (ngày thật, không sau `homNay`), `trichYeu` (0 đến 300); tệp PDF tùy chọn, gắn sau bằng lệnh riêng | "số, ngày, trích yếu văn bản" |
| `TEP` | chỉ tệp PDF | tạo bằng chính lệnh tải tệp |
| `VAN_BAN_MAT` | không có trường nào, không có tệp | đặc tả mục 12; mỗi việc tối đa một dấu này |

- Việc `chiDanhDauMat` chỉ nhận loại `VAN_BAN_MAT`.
- "Có minh chứng" = có ít nhất một dòng bất kỳ. Phòng 2 **không xác nhận hoàn thành được** khi việc không có minh chứng nào (đặc tả mục 8); phải trả lại.
- Xóa minh chứng có tệp: xóa dòng trong giao dịch, xóa tệp trên đĩa sau khi giao dịch xong.

**17.3.5. Phòng 2 (quyền `tham_dinh.thuc_hien`) với một việc `CHO_XAC_NHAN`:**

- **Xác nhận**: `deNghi = HOAN_THANH` → `HOAN_THANH`; `deNghi = KHONG_PHAT_SINH` → `KHONG_PHAT_SINH`. Từ chối khi đề nghị hoàn thành mà không có minh chứng. Việc `batBuocBanPdf` chỉ có `VAN_BAN_MAT` (không có tệp): bắt buộc gửi `daNhanBanMat = true` ("Đã nhận bản theo đường văn bản mật"), lưu lại. **Bổ sung (17.11 điểm 16):** mọi việc mà minh chứng **chỉ gồm** dấu `VAN_BAN_MAT` (không có `VAN_BAN`, không có tệp), trong đó có VPTU-01, cũng bắt buộc `daNhanBanMat = true`. Đơn vị `laDonViCuaBan`: bắt buộc `camKetKhacNguoiNhap = true` (17.3.9).
- **Trả lại**: bắt buộc `yKien` (1 đến 1.000 ký tự) → `DANG_LAM`, lưu ý kiến, thời điểm, người trả.
- **Hủy xác nhận** (sửa khi xác nhận nhầm), từ `HOAN_THANH` hoặc `KHONG_PHAT_SINH`: bắt buộc `lyDo` → trở về `CHO_XAC_NHAN`, giữ `deNghi`, xóa `daNhanBanMat`.
- Thẩm định không sửa nội dung đơn vị đã khai (đặc tả 3.1): không có endpoint nào cho việc đó.

**17.3.6. Số liệu nền** (một bản ghi cho mỗi đơn vị, tạo khi đơn vị lưu lần đầu):

- **Phần 1, việc có thời hạn trong năm 2026:** các việc của đơn vị có `hanNgay ≤ ky.denNgay`. Không lưu riêng: chính là các `ViecDonVi`. Trang số liệu nền liệt kê và dẫn tới chỗ cập nhật từng việc.
- **Phần 2, danh mục dự án, nhà đất:** đợt 2 chỉ có khối chữ "Phần này chưa có trong bản dùng thử này." (chữ theo 17.11 điểm 11) Không chặn gửi.
- **Phần 3, hai số** (chỉ khi `nhapSo`): số tiền còn phải thu hồi (triệu đồng, tối đa 3 chữ số thập phân, từ 0 đến 999.999.999) và số đơn còn tồn (số nguyên từ 0 đến 9.999.999). Ô trống là "chưa có số liệu", khác số 0.
- **Lưu nháp** được khi `NHAP` hoặc `TRA_LAI` và kỳ `DANG_MO`; nhận ô trống.
- **Gửi**: kỳ `DANG_MO`; trạng thái `NHAP` hoặc `TRA_LAI`; (a) mọi việc phần 1 đã khai (không còn `CHUA_CO_SO_LIEU`); (b) mọi việc phần 1 đang `CHUA_LAM` hoặc `DANG_LAM` mà `daQuaHan` (hiện "Quá hạn" hoặc "Thiếu bản kế hoạch") đã có `lyDoCham` và `ngayDuKien` (ngày dự kiến đã trôi qua vẫn tính là có); (c) nếu `nhapSo` thì hai số đã nhập. Thiếu → `409 INVALID_STATE` kèm danh sách `thieu` nói rõ thiếu gì ("Còn 2 việc năm 2026 chưa khai tình trạng: CHUNG-03, CHUNG-05."; "Chưa nhập số tiền còn phải thu hồi. Không còn khoản nào thì nhập 0."). Gửi sau `hanNop` vẫn nhận, đánh dấu `nopSauHan`.
- Phòng 2: **Xác nhận** → `DA_XAC_NHAN`; **Trả lại** (ý kiến bắt buộc) → `TRA_LAI`; **Hủy xác nhận** (lý do bắt buộc) → `DA_GUI`. Kỳ `DA_KHOA` thì không ai đổi được gì, hiện "Khóa". Xác nhận số liệu nền **không** tự xác nhận các việc ở phần 1; mỗi việc xác nhận riêng.
- Sau khi gửi, đơn vị vẫn cập nhật tiếp được từng việc (việc có vòng đời riêng); chỉ hai số là bị khóa.

**17.3.7. Kho tệp PDF** (`src/services/tep-service.ts`; đặc tả mục 12):

- Thư mục `THU_MUC_TEP` (mặc định `./du-lieu/tep`, tính từ `nq04/`), nằm ngoài mọi thư mục phục vụ tĩnh. Tệp lưu tại `<THU_MUC_TEP>/<2 ký tự đầu của maLuu>/<maLuu>.pdf`. Đường dẫn **chỉ** dựng từ `maLuu` sau khi kiểm `^[0-9a-f]{32}$`; tên người dùng đặt không bao giờ đi vào đường dẫn.
- Nhận tệp dạng **thân thô** `Content-Type: application/pdf` (không dùng multipart), tên trong header `X-Ten-Tep` (mã hóa URL, tối đa 200 ký tự sau giải mã). Ghi **theo luồng** vào tệp tạm `<THU_MUC_TEP>/tam/<ngẫu nhiên>.tai`, vừa ghi vừa đếm byte và tính SHA-256. Quá **20 MB** → dừng đọc, xóa tệp tạm, `413 PAYLOAD_TOO_LARGE` "Tệp vượt quá 20 MB." Quá 5 phút chưa xong → hủy.
- Kiểm nội dung trước khi nhận: 5 byte đầu là `%PDF-`; có `%%EOF` trong 1.024 byte cuối; kích thước từ 100 byte. Sai → `400 FILE_INVALID` "Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại." **Không phân tích sâu nội dung PDF** trên máy chủ (không thư viện đọc PDF).
- Đạt thì đổi tên tệp tạm sang chỗ chính thức, rồi tạo `Tep` và minh chứng trong một giao dịch; giao dịch lỗi thì xóa tệp. Khi khởi động: xóa tệp tạm còn sót; tệp chính thức không có dòng `Tep` thì chỉ ghi log, không tự xóa.
- `tenGoc`: lấy phần tên cuối (bỏ đường dẫn), bỏ ký tự điều khiển và `\ / : * ? " < > |`, chuẩn hóa NFC, cắt 150 ký tự, bảo đảm đuôi `.pdf`. Chỉ dùng để hiển thị như chữ thường.
- Hạn mức: mỗi đơn vị tối đa `TEP_MOI_DON_VI_MB` (mặc định 300 MB) tổng dung lượng; cả hệ thống tối đa `TEP_TONG_GB` (mặc định 40 GB). Vượt → `507 STORAGE_FULL` (mã lỗi mới) "Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính." / "Kho tệp của hệ thống đã đầy. Báo quản trị." Mỗi tài khoản một lượt tải lên tại một thời điểm; cả hệ thống tối đa 4 lượt; quá → `429 RATE_LIMITED`.
- **Tải về** `GET /api/tep/:id`: đơn vị chỉ lấy được tệp của đơn vị mình; `du_lieu.xem_tat_ca` lấy được mọi tệp; còn lại `404`. Chưa đăng nhập → `401`. Header: `Content-Type: application/pdf`; `Content-Disposition: attachment; filename="tep-<id>.pdf"; filename*=UTF-8''<tenGoc mã hóa>`; `X-Content-Type-Options: nosniff`; `Content-Security-Policy: sandbox; default-src 'none'`; `Cache-Control: no-store`. Luôn là tải xuống, không mở trong trang.
- Giới hạn đã biết, ghi trong hướng dẫn: hệ thống không quét mã độc; tệp do đơn vị tải lên, người của Ban mở bằng trình đọc PDF đã cập nhật.

**17.3.8. Câu cảnh báo mục 12 đặc tả** hiện ngay cạnh nút chọn tệp PDF và trong khối nhập minh chứng, đúng nguyên văn: "Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo."

**17.3.9. Quy tắc hai người cho báo cáo của chính Ban Nội chính** (đặc tả 3.1). Hệ thống không biết ai ngồi sau tài khoản đơn vị của Ban, nên ở đợt 2 dùng **lời cam kết của người xác nhận**: khi xác nhận việc hoặc số liệu nền của đơn vị `laDonViCuaBan`, Thẩm định phải đánh dấu "Tôi không phải là người đã nhập nội dung này"; thiếu → `400 VALIDATION_ERROR` "Báo cáo của chính Ban Nội chính: người nhập và người xác nhận phải là hai cán bộ khác nhau." Nhật ký ghi `camKetKhacNguoiNhap: true`. Đợt 3 thêm bước so họ tên người lập báo cáo quý với họ tên người xác nhận.

**17.3.10. Bản nháp tự lưu** (đặc tả 3.3.7 "có lưu nháp"): kho chung, mỗi tài khoản tự giữ nội dung đang nhập dở của từng biểu.

- `khoa` khớp `^[a-z0-9][a-z0-9:_-]{0,59}$`. Đợt 2 dùng: `viec:<nhiemVuId>`, `so-lieu-nen`.
- `duLieu` là một đối tượng JSON, tối đa 64 KB, sâu tối đa 5 tầng, không có ký tự U+0000. Máy chủ **không hiểu nội dung**, chỉ cất và trả lại cho đúng tài khoản đó. Mỗi tài khoản tối đa 30 bản nháp; thêm bản thứ 31 thì xóa bản cũ nhất.
- Trình duyệt: biểu đang có thay đổi chưa lưu mà **ngừng gõ 20 giây** thì gửi bản nháp một lần (không lặp theo chu kỳ; quy tắc mục 6.4 vẫn giữ). Mở lại biểu mà có bản nháp mới hơn dữ liệu đã lưu: điền bản nháp vào biểu và hiện dòng "Đã khôi phục nội dung nhập dở, tự lưu lúc HH:mm dd/mm/yyyy." kèm nút "Bỏ nội dung nhập dở". Lưu chính thức thành công thì xóa bản nháp. Tệp không nằm trong bản nháp.
- Hết phiên do không thao tác: câu báo ở trang đăng nhập thành "Phiên làm việc đã hết vì không thao tác trong 30 phút. Nội dung đang nhập dở đã được lưu nháp." khi trong phiên đó có bản nháp đã lưu; không có thì giữ câu cũ.
- Bản nháp không ghi vào `localStorage`, `sessionStorage`.

**17.3.11. Số và ngày do người dùng gõ** (`src/core/so.ts`, `src/core/ngay.ts`, dùng chung máy chủ và trình duyệt):

- Ngày: người dùng gõ `dd/mm/yyyy` (nhận cả `d/m/yyyy`); API nhận và trả `yyyy-mm-dd`; phải là ngày có thật, năm từ 2000 đến 2100.
- Số: dấu chấm chỉ là dấu ngăn nghìn và phải đúng nhóm ba chữ số; dấu phẩy là dấu thập phân. "1.234,5" và "1234,5" hợp lệ; "1,234.5", "1234.5", "12a" bị từ chối với câu "Số chưa đúng dạng. Ví dụ đúng: 1.234,5" ở ô tiền và "Số chưa đúng dạng. Ví dụ đúng: 1.234" ở ô đếm (sửa ở đợt 3, xem 18.15 điểm 13). Không đoán. Ô đếm không nhận phần thập phân. Không nhận số âm.
- API nhận và trả tiền bằng **số nguyên nghìn đồng** (khóa có đuôi `Nghin`); trình duyệt đổi sang triệu đồng khi hiện và khi gửi.

**17.3.12. Nhật ký thêm** (đặc tả mục 12: gửi, xác nhận, trả lại). `chiTiet` chỉ gồm mã việc, mã và tên đơn vị, mã định danh, kích thước và mã băm tệp, các cờ; **không chép nội dung người dùng viết** (lý do, ý kiến, trích yếu), vì người xem nhật ký là quản trị, không có quyền xem số liệu đơn vị.

| `hanhDong` | Tên hiển thị |
|---|---|
| `danh_muc.khoi_tao` | Khởi tạo danh mục nhiệm vụ |
| `viec.gui` | Gửi việc chờ xác nhận |
| `viec.xac_nhan`, `viec.tra_lai`, `viec.huy_xac_nhan` | Xác nhận, trả lại, hủy xác nhận việc |
| `so_lieu_nen.gui` | Gửi số liệu nền |
| `so_lieu_nen.xac_nhan`, `so_lieu_nen.tra_lai`, `so_lieu_nen.huy_xac_nhan` | Xác nhận, trả lại, hủy xác nhận số liệu nền |
| `tep.tai_len`, `tep.xoa` | Tải tệp lên, xóa tệp |

**17.3.13. Dữ liệu mẫu** (bổ sung mục 6.8 và 11): thêm các đơn vị mẫu "Cơ quan Mẫu D" (`coquan_maud`, mục việc riêng "IV.3", in mật khẩu), "Cơ quan Mẫu E" (`coquan_maue`, "IV.7 và IV.1", in mật khẩu) và "Cơ quan Mẫu F" (xem phần bổ sung cuối mục này), để bản thử có đủ kiểu đơn vị. `mocks/viec-mau.json` và `mocks/so-lieu-nen-mau.json` (`ops-docs`) mô tả tình trạng mẫu; lệnh nạp dựng bằng **chính các hàm nghiệp vụ** (khai, gửi, xác nhận bằng `canbo_mau1`), không ghi thẳng bảng, để dữ liệu mẫu không vi phạm quy tắc. Phải có ít nhất một ví dụ cho mỗi `TinhTrangViec` và mỗi `TrangThaiBaoCao`. Tệp minh họa: `mocks/tep-minh-hoa.pdf` (một trang, chữ "TEP MINH HOA - KHONG PHAI VAN BAN THAT"). Xóa dữ liệu mẫu phải xóa cả việc, minh chứng, tệp trên đĩa, số liệu nền, bản nháp của đơn vị và tài khoản mẫu; danh mục nhiệm vụ và kỳ không phải dữ liệu mẫu.

Cấu trúc hai tệp mẫu (mỗi tệp là một mảng; lệnh nạp chạy lần lượt từng phần tử, gặp phần tử không hợp quy tắc thì dừng và báo rõ phần tử nào):

```jsonc
// mocks/viec-mau.json: mỗi phần tử là một việc có thời hạn của một đơn vị mẫu
{ "donVi": "Xã Mẫu 01", "maViec": "CHUNG-01",
  "buoc": "HOAN_THANH",            // CHUA_LAM | DANG_LAM | GUI_HOAN_THANH | GUI_KHONG_PHAT_SINH | HOAN_THANH | KHONG_PHAT_SINH | TRA_LAI
  "ngayXongThucTe": "2026-06-25",  // cho GUI_HOAN_THANH, HOAN_THANH, TRA_LAI; còn lại null
  "lyDoCham": null,                // bắt buộc khi quy tắc 17.3.3 đòi
  "ngayDuKienSauNgay": null,       // số ngày tính từ hôm nạp (ví dụ 30); dùng khi việc quá hạn mà chưa xong
  "lyDoKhongPhatSinh": null, "yKienTraLai": null,
  "minhChung": [ { "loai": "VAN_BAN", "soVanBan": "15-KH/ĐU", "ngayVanBan": "2026-06-20",
                   "trichYeu": "Kế hoạch thực hiện (mẫu)", "kemTepMinhHoa": true } ] }   // loai: VAN_BAN | TEP | VAN_BAN_MAT
// mocks/so-lieu-nen-mau.json
{ "donVi": "Xã Mẫu 01", "buoc": "XAC_NHAN",   // NHAP | GUI | XAC_NHAN | TRA_LAI
  "conPhaiThuHoiTrieu": 125.5, "donTon": 3, "yKienTraLai": null }
```

`buoc` là bước cuối cùng lệnh nạp thực hiện: `HOAN_THANH` = khai, gửi rồi `canbo_mau1` xác nhận; `TRA_LAI` = gửi rồi bị trả lại. Đơn vị mẫu có số liệu nền ở bước `GUI`, `XAC_NHAN`, `TRA_LAI` thì mọi việc năm 2026 của nó phải có mặt trong `viec-mau.json`.

**Bổ sung sau khi `ops-docs` làm xong lượt đầu (Leader quyết):**

- Thêm đơn vị mẫu thứ ba **"Cơ quan Mẫu F"** (`coquan_mauf`, mục việc riêng "IV.12", không in mật khẩu), để bản thử có một việc **còn hạn dài** (MTTQ-02, hạn 31/12/2027). Tổng cộng 23 đơn vị mẫu; sáu tài khoản đơn vị in mật khẩu: `xa_mau01`, `phuong_mau01`, `so_maua`, `coquan_maua`, `coquan_maud`, `coquan_maue`.
- Cột `mucViecRieng` trong `don-vi-mau.json` ghi như trong tệp Excel ("IV.7 và IV.1"); lệnh nạp đi qua cùng bộ kiểm với phần nhập Excel nên dạng "IV.7,IV.1" cũng được nhận.
- **Dữ liệu mẫu phải nạp được vào bất kỳ ngày nào từ 29/12/2026 trở đi.** Vì vậy: mọi ngày cố định trong tệp mẫu không sau 29/12/2026; mọi phần tử `CHUA_LAM`, `DANG_LAM` của việc có hạn trong năm 2026 đều ghi sẵn `lyDoCham` và `ngayDuKienSauNgay`. Lệnh nạp chỉ dùng hai trường này khi việc **đã qua hạn vào hôm nạp**; chưa qua hạn thì bỏ qua. Đã qua hạn mà thiếu thì lệnh nạp dừng, báo rõ phần tử nào.
- Bước `TRA_LAI`: gửi đề nghị hoàn thành (dùng `ngayXongThucTe`, `lyDoCham` nếu xong chậm) → `canbo_mau1` trả lại với `yKienTraLai` → nếu việc đã qua hạn vào hôm nạp và phần tử có `ngayDuKienSauNgay` thì đơn vị lưu lại tình trạng `DANG_LAM` kèm lý do chậm và ngày dự kiến.
- Minh chứng có `kemTepMinhHoa: true` và mọi minh chứng loại `TEP` đều dùng chung `mocks/tep-minh-hoa.pdf` (mỗi minh chứng một bản chép riêng trong kho tệp).
- Thứ tự nạp: đơn vị và tài khoản → việc (`viec-mau.json`, theo thứ tự trong tệp) → số liệu nền. Chạy lại không tạo trùng: đơn vị mẫu đã có bản ghi việc hoặc số liệu nền thì bỏ qua phần của đơn vị đó.

### 17.4. Quyền hạn thêm (bổ sung bảng mục 4)

| Quyền hạn | DON_VI | THAM_DINH | LANH_DAO | QUAN_TRI |
|---|---|---|---|---|
| `viec.cua_minh`: xem, khai việc, minh chứng, số liệu nền của đơn vị mình | có | – | – | – |
| `du_lieu.xem_tat_ca`: xem việc, minh chứng, tệp, số liệu nền của mọi đơn vị | không | có | có | **không** |
| `tham_dinh.thuc_hien`: xác nhận, trả lại, hủy xác nhận | không | có | không | không |
| `danh_muc.xem`: xem danh mục 79 nhiệm vụ | không | có | có | có |

- **Quản trị không xem được số liệu, minh chứng, tệp của đơn vị** (đặc tả 3.1 không giao; nguyên tắc quyền tối thiểu). Quản trị vẫn xem danh sách đơn vị như đợt 1.
- Bản nháp: mọi tài khoản đã đăng nhập, chỉ của chính mình.
- Mọi kiểm tra phạm vi đơn vị làm ở tầng service; ngoài phạm vi trả `404`.

### 17.5. API thêm

Kiểu dữ liệu (thêm vào `src/core/kieu.ts`):

```ts
type Ngay = string;                                   // 'yyyy-mm-dd'
type ChuKy = 'KHONG' | 'MOI_QUY' | 'MOI_NAM';
type TrangThaiViec = 'CHUA_LAM' | 'DANG_LAM' | 'CHO_XAC_NHAN' | 'HOAN_THANH' | 'KHONG_PHAT_SINH';
type DeNghiViec = 'HOAN_THANH' | 'KHONG_PHAT_SINH';
type TinhTrangViec = 'CHUA_CO_SO_LIEU' | 'CON_HAN' | 'QUA_HAN' | 'THIEU_BAN_KE_HOACH' | 'CHO_XAC_NHAN'
                   | 'HOAN_THANH_DUNG_HAN' | 'HOAN_THANH_CHAM' | 'KHONG_PHAT_SINH';
type NhomHienThi = 'CAN_XU_LY' | 'CO_THOI_HAN' | 'DA_HOAN_THANH';
type TrangThaiBaoCao = 'NHAP' | 'DA_GUI' | 'TRA_LAI' | 'DA_XAC_NHAN';

interface NhomNhiemVu { id: number; ma: string; muc: string; ten: string; ghiChu: string | null;
                        laViecChung: boolean; mienViecChung: boolean; laCuaBan: boolean }
interface NhiemVu { id: number; ma: string; nhomMa: string; nhomTen: string; laViecChung: boolean;
                    noiDung: string; tenRutGon: string | null; hanNgay: Ngay | null; chuKy: ChuKy;
                    thoiHanGhi: string; canNop: string; batBuocBanPdf: boolean; chiDanhDauMat: boolean }
interface DanhMucNhiemVu { nhom: (NhomNhiemVu & { nhiemVu: NhiemVu[] })[];
                           dem: { tong: number; viecChung: number; viecRieng: number; coThoiHan: number; moiQuy: number; moiNam: number } }

interface TepTomTat { id: number; tenGoc: string; kichThuoc: number }
interface MinhChung { id: number; loai: 'VAN_BAN' | 'TEP' | 'VAN_BAN_MAT'; soVanBan: string | null;
                      ngayVanBan: Ngay | null; trichYeu: string | null; tep: TepTomTat | null; taoLuc: string }
interface ViecHienThi {                               // một việc có thời hạn của một đơn vị
  id: number | null;                                  // id ViecDonVi; null khi chưa khai
  nhiemVu: NhiemVu; tinhTrang: TinhTrangViec; nhomHienThi: NhomHienThi;
  trangThai: TrangThaiViec | null; deNghi: DeNghiViec | null;
  daQuaHan: boolean; thieuMinhChung: boolean; biTraLai: boolean;
  ngayXongThucTe: Ngay | null; lyDoCham: string | null; ngayDuKien: Ngay | null;
  lyDoKhongPhatSinh: string | null; yKienTraLai: string | null; traLaiLuc: string | null;
  guiLuc: string | null; xacNhanLuc: string | null; daNhanBanMat: boolean;
  soMinhChung: number; phienBan: number;
}
interface ViecChiTiet extends ViecHienThi { donVi: DonViTomTat; minhChung: MinhChung[]; duocSua: boolean;
                                            laDonViCuaBan: boolean; xacNhanBoiTen: string | null /* chỉ Ban thấy */ }
interface ViecCuaDonVi { donVi: DonViTomTat; homNay: Ngay; nhapSo: boolean; laDonViCuaBan: boolean;
                         coThoiHan: ViecHienThi[]; moiQuy: NhiemVu[]; moiNam: NhiemVu[] }
interface KyBaoCao { id: number; loai: 'SO_LIEU_NEN' | 'QUY'; nam: number; quy: number; ten: string;
                     tuNgay: Ngay | null; denNgay: Ngay; hanNop: Ngay; trangThai: 'CHUA_MO' | 'DANG_MO' | 'DA_KHOA' }
interface SoLieuNen {
  id: number | null; donVi: DonViTomTat; ky: KyBaoCao; trangThai: TrangThaiBaoCao | null;   // null: chưa lưu lần nào
  daKhoa: boolean; nhapSo: boolean; laDonViCuaBan: boolean; duocSua: boolean;
  conPhaiThuHoiNghin: number | null; donTon: number | null;
  viecNam2026: ViecHienThi[]; thieu: { ma: string; thongBao: string }[];                    // điều kiện gửi chưa đạt
  nopSauHan: boolean; yKienTraLai: string | null; traLaiLuc: string | null;
  guiLuc: string | null; xacNhanLuc: string | null; phienBan: number;
}
interface ViecChoXacNhan { donVi: DonViTomTat & { laDonViCuaBan: boolean }; viec: ViecHienThi }
interface SoLieuNenTomTat { id: number; donVi: DonViTomTat; trangThai: TrangThaiBaoCao; guiLuc: string | null; nopSauHan: boolean }
interface BanNhap { khoa: string; duLieu: Record<string, unknown>; capNhatLuc: string }
```

`Toi` (mục 7.2) không đổi cấu trúc; `quyenHan` có thêm các mã ở 17.4. `DonVi` thêm `nhapSo: boolean`, `laDonViCuaBan: boolean`.

| Phương thức và đường dẫn | Quyền | Vào | Ra |
|---|---|---|---|
| `GET /api/nhiem-vu` | `danh_muc.xem` | – | `DanhMucNhiemVu` (bỏ việc đã ẩn) |
| `GET /api/viec-cua-toi` | `viec.cua_minh` | – | `ViecCuaDonVi` |
| `GET /api/viec-cua-toi/:nhiemVuId` | `viec.cua_minh` | – | `ViecChiTiet`; việc không thuộc đơn vị, việc không có thời hạn → `404` |
| `PUT /api/viec-cua-toi/:nhiemVuId` | `viec.cua_minh` | `{ phienBan, trangThai: 'CHUA_LAM' \| 'DANG_LAM', lyDoCham: string \| null, ngayDuKien: Ngay \| null }` | `ViecChiTiet` |
| `POST /api/viec-cua-toi/:nhiemVuId/gui` | `viec.cua_minh` | `{ phienBan, deNghi: 'HOAN_THANH', ngayXongThucTe, lyDoCham: string \| null }` hoặc `{ phienBan, deNghi: 'KHONG_PHAT_SINH', lyDoKhongPhatSinh }` | `ViecChiTiet` |
| `POST /api/viec-cua-toi/:nhiemVuId/minh-chung` | `viec.cua_minh` | `{ loai: 'VAN_BAN', soVanBan, ngayVanBan, trichYeu: string \| null }` hoặc `{ loai: 'VAN_BAN_MAT' }` | `201 ViecChiTiet` |
| `POST /api/viec-cua-toi/:nhiemVuId/minh-chung/tep` | `viec.cua_minh` | thân thô PDF, header `X-Ten-Tep` | `201 ViecChiTiet` (minh chứng loại `TEP`) |
| `PUT /api/minh-chung/:id/tep` | `viec.cua_minh`, minh chứng của đơn vị mình, loại `VAN_BAN`, chưa có tệp | thân thô PDF, header `X-Ten-Tep` | `ViecChiTiet` |
| `DELETE /api/minh-chung/:id` | `viec.cua_minh`, của đơn vị mình | – | `ViecChiTiet` |
| `GET /api/tep/:id` | 17.3.7 | – | tệp PDF |
| `GET /api/so-lieu-nen/cua-toi` | `viec.cua_minh` | – | `SoLieuNen` |
| `PUT /api/so-lieu-nen/cua-toi` | `viec.cua_minh` | `{ phienBan, conPhaiThuHoiNghin: number \| null, donTon: number \| null }` | `SoLieuNen` |
| `POST /api/so-lieu-nen/cua-toi/gui` | `viec.cua_minh` | `{ phienBan }` | `SoLieuNen` |
| `GET /api/don-vi/:id/viec` | `du_lieu.xem_tat_ca` | – | `ViecCuaDonVi` |
| `GET /api/don-vi/:id/viec/:nhiemVuId` | `du_lieu.xem_tat_ca` | – | `ViecChiTiet` |
| `GET /api/don-vi/:id/so-lieu-nen` | `du_lieu.xem_tat_ca` | – | `SoLieuNen` |
| `GET /api/tham-dinh/dem` | `du_lieu.xem_tat_ca` | – | `{ viec: number, soLieuNen: number }` (số mục đang chờ) |
| `GET /api/tham-dinh/viec` | `du_lieu.xem_tat_ca` | `page, pageSize, loai?, tuKhoa?` | `ViecChoXacNhan[]` phân trang; gửi trước đứng trước |
| `GET /api/tham-dinh/so-lieu-nen` | `du_lieu.xem_tat_ca` | `page, pageSize, loai?, tuKhoa?, trangThai?` (mặc định `DA_GUI`) | `SoLieuNenTomTat[]` phân trang; gửi trước đứng trước |
| `POST /api/tham-dinh/viec/:id/xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, daNhanBanMat?: boolean, camKetKhacNguoiNhap?: boolean }` | `ViecChiTiet` |
| `POST /api/tham-dinh/viec/:id/tra-lai` | `tham_dinh.thuc_hien` | `{ phienBan, yKien }` | `ViecChiTiet` |
| `POST /api/tham-dinh/viec/:id/huy-xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, lyDo }` | `ViecChiTiet` |
| `POST /api/tham-dinh/so-lieu-nen/:id/xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, camKetKhacNguoiNhap?: boolean }` | `SoLieuNen` |
| `POST /api/tham-dinh/so-lieu-nen/:id/tra-lai` | `tham_dinh.thuc_hien` | `{ phienBan, yKien }` | `SoLieuNen` |
| `POST /api/tham-dinh/so-lieu-nen/:id/huy-xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, lyDo }` | `SoLieuNen` |
| `GET /api/ban-nhap/:khoa` | đã đăng nhập | – | `BanNhap`; không có → `404` |
| `PUT /api/ban-nhap/:khoa` | đã đăng nhập | `{ duLieu }` | `BanNhap` |
| `DELETE /api/ban-nhap/:khoa` | đã đăng nhập | – | `204` |

- `:id` ở nhóm `/api/tham-dinh/viec/` là `ViecDonVi.id`; ở `/so-lieu-nen/` là `SoLieuNen.id`.
- Lý do hủy xác nhận không lưu vào bảng nghiệp vụ; nhật ký chỉ ghi là có hủy.
- Sắp danh sách chờ theo thời điểm gửi là hàng chờ công việc, không phải xếp hạng đơn vị.
- Hai tuyến nhận PDF phải đăng ký **trước** bộ đọc JSON, kiểm phiên, CSRF, quyền và trạng thái việc **trước khi đọc thân**.
- Mã lỗi thêm: `STORAGE_FULL` (507).

### 17.6. Trang (bổ sung mục 8.1)

| Đường dẫn | Trang | Ai vào được |
|---|---|---|
| `/viec-cua-don-vi` | Danh sách việc theo ba nhóm ở 17.3.2 và hai danh sách "Việc mỗi quý", "Việc mỗi năm". Chọn một việc thì mở phần cập nhật **bên cạnh** trên màn hình rộng, thành trang riêng trên điện thoại. Việc mỗi quý, mỗi năm chỉ xem, kèm câu "Kết quả từng quý ghi trong Báo cáo quý. Phần này chưa có trong bản dùng thử này." (chữ theo 17.11 điểm 11) và "Việc mỗi năm nhắc ở quý IV." Đơn vị có việc riêng có bộ lọc "Tất cả / Việc chung / Việc riêng". | `DON_VI` |
| `/viec-cua-don-vi/:nhiemVuId` | Cùng trang, mở sẵn việc đó | `DON_VI` |
| `/so-lieu-nen` | Ba phần ở 17.3.6; khối "Kiểm tra trước khi gửi" theo `GIAO-DIEN.md` 8.7; hạn nộp; trạng thái; ý kiến trả lại | `DON_VI` |
| `/cho-xac-nhan` | Hai thẻ: "Việc có thời hạn", "Số liệu nền". Mỗi dòng có tên đơn vị, nội dung, dấu hiệu (thiếu minh chứng, hoàn thành chậm, văn bản mật, nộp sau hạn), nút mở chi tiết; trong chi tiết có minh chứng, tải tệp, "Xác nhận", "Trả lại" (ô ý kiến bắt buộc) | `THAM_DINH` |
| `/nhiem-vu` | Danh mục 79 nhiệm vụ theo nhóm: mã, nội dung, thời hạn (chữ nguyên văn), cần nộp. Các số đếm lấy từ API, không viết cứng. Có câu "Nội dung đã rút gọn; khi dùng chính thức, Ban đối chiếu lại với bản gốc." | `danh_muc.xem` |
| `/don-vi/:id` | Thêm: việc của đơn vị kèm tình trạng, minh chứng; số liệu nền. `THAM_DINH` có nút xác nhận, trả lại, hủy xác nhận ngay tại đây. `QUAN_TRI` chỉ thấy phần thông tin của đợt 1 | `du_lieu.xem_tat_ca`; `QUAN_TRI` (phần đợt 1) |

Mục chính: `DON_VI`: "Việc của đơn vị", "Số liệu nền". `THAM_DINH`: "Tổng quan", "Chờ xác nhận" (kèm số đang chờ), "Hồ sơ đơn vị", "Danh mục nhiệm vụ". `LANH_DAO`: "Tổng quan", "Hồ sơ đơn vị", "Danh mục nhiệm vụ". `QUAN_TRI`: "Quản trị", "Hồ sơ đơn vị", "Danh mục nhiệm vụ".

Quy tắc thêm cho mã trình duyệt: tải tệp về bằng `fetch` → `blob` → liên kết tạm (như phiếu giao); tải tệp lên bằng `fetch` với thân là chính `File`, có trạng thái đang tải và nút hủy; kiểm đuôi và 20 MB ở trình duyệt trước khi gửi (máy chủ vẫn kiểm lại). Nội dung người dùng viết (lý do, trích yếu, ý kiến, tên tệp) luôn hiện như chữ thường.

### 17.7. Bảo mật thêm (`security-qa` kiểm thêm, ngoài mục 9)

1. **Phạm vi đơn vị:** đơn vị A không đọc, sửa, gửi được việc, minh chứng, tệp, số liệu nền, bản nháp của đơn vị B bằng bất kỳ mã định danh nào; phản hồi là `404`, không phân biệt "không có" với "của đơn vị khác".
2. **Đúng việc của mình:** đơn vị không khai được việc ngoài tập ở 17.3.1 dù gõ thẳng mã.
3. **Tệp:** 17.3.7 đủ từng điểm: không ghi ra ngoài `THU_MUC_TEP`; tên người dùng không vào đường dẫn; tệp không phải PDF, quá 20 MB, thân rỗng, sai `Content-Type` bị từ chối và không để lại rác; tải về khi chưa đăng nhập, sai đơn vị, bằng tài khoản quản trị đều không được; header tải về đúng; hạn mức; tệp tạm được dọn khi lỗi và khi khách ngắt kết nối giữa chừng.
4. **Quyền:** ma trận 17.4 trên mọi endpoint ở 17.5, cho đủ bốn quyền và người chưa đăng nhập. Lãnh đạo, Quản trị không xác nhận được. Thẩm định không sửa được nội dung đơn vị khai.
5. **Chuyển trạng thái:** chỉ các bước ở 17.3.3, 17.3.5, 17.3.6; hai yêu cầu cùng lúc không tạo trạng thái lạ (khóa lạc quan `phienBan`, lệnh ghi có điều kiện).
6. **Bản nháp:** chỉ đúng tài khoản; giới hạn kích thước, số lượng; nội dung trả lại không được diễn giải như mã.
7. **Nhật ký:** đủ các hành động ở 17.3.12; không chứa nội dung người dùng viết.
8. **Dữ liệu thật:** như mục 9.14. Tên nhóm nhiệm vụ không tính.

### 17.8. Biến môi trường thêm

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `THU_MUC_TEP` | `./du-lieu/tep` | Nơi lưu tệp PDF; tương đối thì tính từ `nq04/` |
| `TEP_MOI_DON_VI_MB` | `300` | Tổng dung lượng tệp của một đơn vị |
| `TEP_TONG_GB` | `40` | Tổng dung lượng kho tệp |

### 17.9. Phân công

| Giai đoạn | Sub-agent | Gói việc |
|---|---|---|
| A | `backend` | `prisma/schema.prisma` + migration `dot_2` (17.2); `prisma/du-lieu-goc/danh-muc-nhiem-vu.json`; biến môi trường 17.8 trong `src/models/env.ts`; `.gitignore` không đổi (`du-lieu/` đã có) |
| A | `ui-layout` | Thành phần trình bày cho các trang 17.6 (danh sách việc, dòng việc, khối cập nhật bên cạnh, khối minh chứng, ô ngày, ô số, ô viết có bộ đếm, khối tệp PDF kèm câu 17.3.8, nhãn tình trạng theo `GIAO-DIEN.md` mục 11, thẻ, khối kiểm tra trước khi gửi, hộp nhập ý kiến); sửa D3-02, D3-03; bổ sung `GIAO-DIEN.md` mục 20 cho các loại trang mới |
| A | `ops-docs` | `mocks/` theo 17.3.13 |
| B | `core-lead` | `src/core/ngay.ts`, `so.ts`, `viec.ts`, bổ sung `kieu.ts`, `permissions.ts`, `nhan.ts`, `errors.ts`; `src/services/`: `danh-muc-service.ts`, `viec-service.ts`, `tep-service.ts`, `so-lieu-nen-service.ts`, `ban-nhap-service.ts`, bổ sung `du-lieu-mau-service.ts`, `audit-service.ts`, `mappers.ts`, `tao-dich-vu.ts`; gọi `danhMuc.khoiTao()` và dọn tệp tạm trong bước khởi động; sửa D3-04 |
| C | `backend` | zod schemas, repositories (danh sách chờ có lọc, tìm, phân trang), controllers, routes theo 17.5; tuyến nhận PDF theo luồng; `scripts/` (cài đặt gọi khởi tạo danh mục; nạp dữ liệu mẫu mới) |
| C | `frontend` | Các trang 17.6, `useBanNhap`, nối với hết phiên, mục chính mới |
| D | Leader + `ops-docs` | Dựng, chạy thử từ đầu đến cuối; `docs/HUONG-DAN-DUNG-THU-DOT-2.md`, `docs/HUONG-DAN-CAP-NHAT.md` (cập nhật từ đợt trước: sao lưu `du-lieu/`, chép mã mới đè lên, giữ `du-lieu/` và `.env`, chạy `cai-dat.bat`), bổ sung hướng dẫn cài đặt (thư mục tệp, sao lưu cả `du-lieu/`) |
| E | `security-qa` | Kiểm toán theo 17.7 và mục 9; test tự động cho: danh mục đúng các số tự kiểm ở 17.2, bảng tình trạng 17.3.2 (thay đồng hồ), quy tắc CHUNG-01, phân quyền 17.4, tệp, số liệu nền, bản nháp; rà giao diện theo `GIAO-DIEN.md` mục 19; cập nhật `AUDIT.md` |

### 17.10. Giả định của đợt 2 (Leader báo người dùng khi tổng kết)

1. Đơn vị chưa khai gì về một việc thì hiện "Chưa có số liệu", kể cả khi việc đã qua thời hạn; chỉ việc đã khai "Chưa làm" hoặc "Đang làm" mà qua hạn mới hiện "Quá hạn" (17.3.2).
2. "Chờ xác nhận" và "Không phát sinh" được đếm riêng, không gộp vào năm nhóm của đặc tả 5.3 (17.3.2).
3. Phòng 2 trả lại một việc thì việc về "Đang làm" kèm ý kiến; có thêm thao tác "Hủy xác nhận" để sửa khi xác nhận nhầm. Không thêm trạng thái mới (17.3.5).
4. Việc thường không có minh chứng vẫn gửi được (có cảnh báo), nhưng Phòng 2 không xác nhận hoàn thành được cho tới khi có minh chứng (17.3.3, 17.3.4).
5. VPTU-01 chỉ nhận dấu "Gửi theo đường văn bản mật" làm minh chứng (17.3.4).
6. Tiền nhập theo triệu đồng, tối đa 3 chữ số thập phân (17.2).
7. Số liệu nền: phải nhập đủ hai số (nhập 0 nếu không có) và khai đủ tình trạng các việc năm 2026 mới gửi được; phần dự án, nhà đất chờ đợt 4 (17.3.6).
8. Quản trị không xem được số liệu, minh chứng, tệp của đơn vị (17.4).
9. Quy tắc hai người cho báo cáo của chính Ban: đợt 2 dùng lời cam kết của người xác nhận, có ghi nhật ký (17.3.9).
10. Tệp PDF luôn tải về máy rồi mới mở, không mở ngay trong trang; hệ thống không quét mã độc (17.3.7).
11. Mỗi đơn vị được lưu tối đa 300 MB tệp; mỗi việc tối đa 10 minh chứng (17.3.4, 17.3.7).
12. Bản nháp tự lưu sau 20 giây ngừng gõ, cất trên máy chủ, không cất trong trình duyệt (17.3.10).
13. Bản thử có thêm ba đơn vị mẫu và hai tài khoản thử (17.3.13).
14. Lãnh đạo không có mục "Chờ xác nhận" trên thanh mục; xem qua "Hồ sơ đơn vị" (17.6).
15. Kỳ số liệu nền được mở sẵn với hạn 15/3/2027; trang quản lý kỳ có ở đợt 3 (17.2).
16. Ô "Cần nộp" của CHUNG-02 trong đặc tả ghi "Danh mục từng mục (mục 7)"; "mục 7" là số mục của file đặc tả, người dùng không hiểu. Trên hệ thống ghi "Danh mục từng mục (dự án tồn đọng và nhà, đất dôi dư)" (17.11).
17. Việc mà minh chứng chỉ là dấu "Gửi theo đường văn bản mật": Phòng 2 phải tích "Đã nhận bản theo đường văn bản mật" mới xác nhận được (17.11 điểm 16).
18. Khi tải tệp lên, trang hiện phần trăm đã tải và có nút "Hủy" (17.11 điểm 10).
19. Ngày trong dòng thời hạn hiện đủ hai chữ số ("30/06/2026") dù đặc tả viết "30/6/2026" (17.11 điểm 13).

### 17.11. Bổ sung của Leader trong lúc thực thi

1. **Chữ "Cần nộp" của CHUNG-02** (`backend`, tệp dữ liệu gốc): thay "(mục 7)" bằng "(dự án tồn đọng và nhà, đất dôi dư)", đúng tên mục 7 của đặc tả. Nội dung nhiệm vụ không đổi.
2. **Máy chủ không chạy khi CSDL chưa cập nhật** (`backend`, giai đoạn C): lúc khởi động, so tên các thư mục trong `prisma/migrations/` với bảng `_prisma_migrations`; còn migration chưa áp dụng thì in "Cơ sở dữ liệu chưa được cập nhật cho bản mới. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại." và thoát mã 1. Không tự chạy migration khi khởi động. `npm run cai-dat` chạy lại nhiều lần được: áp dụng migration còn thiếu, gọi `danhMuc.khoiTao()`, không tạo lại `quantri` đã có, không in lại mật khẩu.
3. **Kho tệp không nằm trong thư mục phục vụ tĩnh** (`backend`, `src/models/env.ts`): lúc khởi động, từ chối `THU_MUC_TEP` nằm trong (hoặc trùng với) `dist/`, `public/`, `src/`, `app/`, `node_modules/`, `prisma/` của `nq04/`, kèm câu báo nói rõ.
4. **Bảng mới không có khóa ngoại tới tài khoản** (`guiBoiId`, `xacNhanBoiId`, `Tep.donViId`...): lệnh xóa dữ liệu mẫu tự xóa các dòng liên quan theo `donViId` (`core-lead`).
5. **Các điểm `core-lead` tự quyết khi viết, Leader chấp nhận:** gửi CHUNG-01 khi thiếu bản kế hoạch trả `409 INVALID_STATE` với đúng câu ở 17.3.3; tải tệp quá 5 phút thì hủy kết nối (mã `FILE_INVALID`); "Trả lại" xóa `deNghi`; số tiền tối đa 999.999.999,999 triệu đồng; `nopSauHan` tính theo lần gửi gần nhất; đơn vị không nhập số (nhóm UBND) gửi số liệu nền được mà không cần lưu nháp trước; nạp dữ liệu mẫu lỗi giữa chừng thì hủy toàn bộ lượt nạp.
6. **Khởi động máy chủ** (`backend`): gọi `dv.khoiDong()` (nạp danh mục nếu trống, dọn tệp tạm) và ghi log số tệp tạm đã xóa, tệp mồ côi. Lệnh `cai-dat` chỉ gọi `dv.danhMuc.khoiTao()`, không gọi `dv.khoiDong()` (để không xóa nhầm tệp đang tải lên của máy chủ đang chạy).
7. **Khóa bản nháp chỉ nhận dạng đã biết** (`core-lead`, sau góp ý của `security-qa`): ngoài mẫu chung ở 17.3.10, máy chủ chỉ nhận `viec:<số, 1 đến 9 chữ số>` và `so-lieu-nen`; khóa khác → `400 VALIDATION_ERROR`. Mỗi đợt sau thêm khóa mới vào danh sách này. Không biểu nào có ô mật khẩu được lưu nháp.
8. **Mã nhóm nhiệm vụ** (CHUNG, BCD, HDND...) là phần đầu của mã việc ghi trong đặc tả mục 6, là dữ liệu danh mục, được phép có trong kho mã (cùng lý do với tên nhóm ở 17.2), kể cả khi một mã tình cờ trùng một chữ viết tắt được dùng làm tên đăng nhập.
9. **`.gitattributes`** (Leader): tệp PDF, Excel, Word, phông chữ là nhị phân; `.bat` giữ nguyên từng byte.
10. **Tiến độ tải tệp** (Leader, sau lượt chạy thử): tệp PDF tới 20 MB đi qua đường Internet ở xã có thể mất vài phút, nên giao diện phải hiện phần trăm đã tải. Riêng việc tải tệp lên được dùng `XMLHttpRequest`, **chỉ trong `app/lib/api-client.ts`** (một hàm `taiTepLen`), vẫn gắn `X-CSRF-Token`, vẫn cùng nguồn, có nút "Hủy". Mọi chỗ khác vẫn dùng `fetch` qua `api-client`. Kiểm thử quét tĩnh nới đúng một tệp này.
11. **Chữ trên giao diện, chốt để hướng dẫn và mã khớp nhau** (Leader):
    - Nút gửi ở trang Số liệu nền: "Gửi số liệu nền" (không dùng "Gửi báo cáo").
    - Nút gắn tệp vào một dòng minh chứng đã có số, ngày: "Gắn tệp PDF". Bỏ ô chọn "Tệp PDF dùng cho".
    - Dòng "Bắt buộc khi gửi." cạnh nút chọn tệp chỉ hiện ở việc `batBuocBanPdf` (CHUNG-01).
    - Giao diện không nhắc "đợt 3", "đợt 4", "đợt 5" (từ của người làm phần mềm). Thay bằng: "Phần này chưa có trong bản dùng thử này."
    - `id` hai ô số ở trang Số liệu nền: `nen-tien`, `nen-don` (không dùng `S01`, `S02` vì trùng mã ô số liệu của báo cáo quý).
12. **Kết quả chạy thử của Leader** (29/12/2026, máy chủ thật, dữ liệu mẫu, trình duyệt): 60/61 mục đạt; mục còn lại là điểm 7 ở trên (khóa bản nháp), đã giao sửa. Chưa thử bằng tay: tự đăng xuất sau 30 phút có lưu nháp, việc chỉ đánh dấu mật (VPTU-01), bàn phím, in. Các mục này giao `frontend` thử và `security-qa` kiểm.
13. **Ngày trong chữ thời hạn** (Leader, sau lượt rà của `ui-layout`): `thoiHanGhi` giữ nguyên văn đặc tả trong CSDL ("30/6/2026", "30/9/2026, sau đó mỗi quý"). Khi **hiển thị**, mọi ngày trong chuỗi này được viết lại đủ hai chữ số ("30/06/2026") để đúng quy định ngày `dd/mm/yyyy` của đặc tả. Một hàm thuần `ngayHaiChuSoTrongChu(chu: string): string` trong `src/core/ngay.ts` (`core-lead`); mọi nơi hiện `thoiHanGhi` gọi hàm này (`frontend`; đợt 5 dùng lại khi xuất Excel). Không sửa dữ liệu gốc.
14. **Hai số của số liệu nền** không phải ô số của biểu 5.1 nên **không ghi "Căn cứ", "Ai báo"** (đặc tả không nêu). Chỉ ghi tên số và đơn vị tính.
15. **Bản nháp cũ mang khóa lạ** (nếu có trong CSDL đã chạy thử trước điểm 7) không đọc, không xóa được qua API; chấp nhận, vì chỉ có ở bản thử và tự mất khi vượt giới hạn 30 bản hoặc khi xóa tài khoản.
16. **Xác nhận việc chỉ có dấu "Gửi theo đường văn bản mật"** (Leader, sau lượt thử của `frontend`): việc nào mà toàn bộ minh chứng chỉ là dấu `VAN_BAN_MAT` thì khi xác nhận hoàn thành, Thẩm định phải tích "Đã nhận bản theo đường văn bản mật" (trước đây chỉ áp cho CHUNG-01). Lý do: dấu này không kèm số, ngày, tệp nào để đối chiếu; không tích thì hệ thống không có căn cứ nào cho việc xác nhận. Sửa một chỗ: hàm thuần `canNhanBanMat()` trong `src/core/viec.ts` (máy chủ và trang cùng dùng). Đặc tả không nêu điểm này: ghi vào danh sách Leader tự chọn để báo người dùng.
17. **Dữ liệu mẫu không có đơn vị nhóm VPTU (IV.11)** nên người thử không thử được biểu chỉ-đánh-dấu-mật của VPTU-01 bằng dữ liệu mẫu; dấu "Gửi theo đường văn bản mật" vẫn thử được ở các việc khác (Xã Mẫu 05, CHUNG-01). Trường hợp VPTU-01 do kiểm thử tự động bảo đảm.
18. **Thử cập nhật từ bản đợt 1** (Leader, 29/12/2026, CSDL dựng bằng mã đợt 1 ở commit `a95a81b`, 20 đơn vị mẫu): khởi động bản đợt 2 khi chưa cập nhật thì dừng với đúng câu ở điểm 2, mã thoát 1; `npm run cai-dat` thêm bảng, nạp 79 việc, giữ nguyên đơn vị, tài khoản, nhật ký; chạy lần hai không đổi gì; nạp dữ liệu mẫu đợt 2 lên dữ liệu mẫu đợt 1 ra 23 đơn vị. Chưa thử trên Windows thật.
19. **Ngày nằm trong nội dung nhiệm vụ** (ví dụ ngày ban hành của một văn bản được dẫn trong câu nhiệm vụ) là chữ nguyên văn của đặc tả mục 6: **giữ nguyên, không viết lại**. Quy định ngày hai chữ số (`GIAO-DIEN.md` mục 4.3) áp cho ngày do hệ thống sinh ra và cho dòng thời hạn (điểm 13), không áp cho câu chữ dẫn nguyên văn.
20. **Sau kiểm toán đợt 2** (`AUDIT.md` mục Đ2.3, trạng thái `PASSED`; Leader quyết từng điểm, 29/12/2026):
    - **D4-01** (`frontend`): tải tệp về bằng `fetch` → `blob` qua `app/lib/api-client.ts` (thêm hàm tải bằng lệnh GET). Hết phiên thì về trang Đăng nhập như mọi lệnh khác; tệp mất thì hiện câu của máy chủ.
    - **D4-02** (`frontend`): bấm "Tải lại dữ liệu" sau lỗi 409 thì bỏ nội dung đang sửa, xóa câu báo, rồi mới nạp lại (như trang Số liệu nền). Áp cho khối cập nhật việc, khối minh chứng và khối thẩm định.
    - **D4-03** (`ops-docs`): sửa bảy chỗ của hướng dẫn tự thử, đi lại các bài đã sửa.
    - **INFO-27** (giữ giả định 1 ở 17.10, làm rõ trên màn hình): việc chưa khai mà đã qua hạn vẫn thuộc nhóm đếm "Chưa có số liệu" (đặc tả mục 1: "đúng hạn, chậm, thiếu số liệu" là ba nhóm khác nhau; hệ thống chưa biết đơn vị đã làm hay chưa nên không gắn "Quá hạn"). Nhãn hiện thành **"Chưa có số liệu, đã qua thời hạn"** để việc qua hạn tự hiện. `NhanTinhTrangViec` nhận thêm `daQuaHan?: boolean` (`ui-layout`); `frontend` truyền `daQuaHan` của API. Leader hỏi lại người dùng khi tổng kết.
    - **INFO-28**: câu cảnh báo của đặc tả mục 12 hiện thêm cạnh bốn ô viết: "Lý do chậm", "Lý do không phát sinh", "Ý kiến trả lại", "Lý do hủy xác nhận" (`frontend`, dùng thành phần cảnh báo sẵn có của `ui-layout`).
    - **INFO-29**: lý do hủy xác nhận ở đợt 2 chưa được lưu. Đợt 3 thêm cột lưu lý do, người hủy, lúc hủy cho việc, số liệu nền và báo cáo quý, và hiện lại cho đơn vị và người của Ban (ghi vào mục 18). Báo người dùng là điểm chưa xong.
    - **INFO-30**: (1) thẻ chưa chọn không mang `aria-controls` (`ui-layout`, `ThanhThe`); (2) mã việc không xuống dòng giữa mã (`ui-layout`); (3) trang Số liệu nền hiện "còn N ngày" hoặc "đã quá N ngày" cạnh hạn nộp, tính theo ngày của máy chủ (`frontend`); (4) việc chờ xác nhận mà ngày xong sau thời hạn: dấu hiệu **"Xong sau thời hạn"** kiểu cảnh báo, `DauHieuViec` nhận thêm `xongSauHan?: boolean` (`ui-layout`), bỏ nhãn "! Hoàn thành chậm" ở chỗ này (`frontend`); (5) khung "Kiểm tra trước khi gửi" khi còn nội dung chưa lưu thì có dòng "Có nội dung chưa lưu. Bấm 'Lưu nháp' để kiểm tra lại." (`frontend`).
    - **INFO-31.1** (`backend`): `THU_MUC_TEP` nằm trong thư mục `nq04/` thì chỉ được nằm trong `nq04/du-lieu/`; phân giải liên kết tượng trưng trước khi xét. Sai thì dừng với câu tiếng Việt.
    - **INFO-31.2, 31.3**: để đợt "đưa lên Internet" (giới hạn tải lên theo tài khoản, ngắt khi đứng im).
    - **INFO-32** (`backend`): (1) `DATABASE_URL` trỏ tới tệp chưa có thì máy chủ dừng, **không tạo tệp rỗng**; (2) CSDL có migration mà mã không biết (dữ liệu của bản mới hơn) thì máy chủ dừng với câu: "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng đúng bản phần mềm đã tạo dữ liệu, hoặc phục hồi bản sao lưu của bản cũ."
    - **INFO-33.1** (`frontend`): ngay trước khi tự đăng xuất, lưu nháp ngay nội dung đang gõ; câu báo hết phiên chỉ nói "đã lưu nháp" khi lượt lưu cuối thành công.
    - **INFO-34** (`ops-docs`): hướng dẫn cập nhật ghi rõ máy cần mạng khi chạy `cai-dat.bat`.
    - **INFO-35**: (1) để đợt 6 (đổi loại đơn vị khi đã có việc); (2) `frontend` bọc `new Response` trong `try`; (3) `core-lead` sửa `coQuyen()` trả `false` với tên lạ.
    - **Địa chỉ việc không có** (`/viec-cua-don-vi/<số lạ>`): hiện một câu "Không tìm thấy việc này trong danh sách việc của đơn vị." ở khung chi tiết, không có nút "Thử lại", danh sách việc vẫn hiện (`frontend`).
21. **Sau lượt kiểm toán bổ sung của đợt 2** (`AUDIT.md` mục BS.3, trạng thái `PASSED`; Leader quyết, 29/12/2026):
    - **D4-04** (`ops-docs`): sửa hướng dẫn tự thử đợt 2 theo cột "Thực tế đo được" của `AUDIT.md` mục BS.3: bốn chỗ chính (Bài 8 bước 5 là "Hoàn thành chậm"; tình trạng ban đầu CHUNG-05 của `xa_mau02` là "Chưa có số liệu"; ô "Lý do hủy xác nhận" hiện sẵn; câu "Chưa nhập số tiền..." nằm trong khung "Kiểm tra trước khi gửi"), năm chỗ nhỏ, và câu ở đầu tài liệu về việc đã đi lại các bước.
    - **D4-05** (`ops-docs`): hướng dẫn cập nhật nói đúng sự thật: bản đợt 1 **không báo gì** khi chạy trên dữ liệu của bản đợt 2 và có ghi thêm vào dữ liệu đó; bước chép lại `du-lieu` từ bản sao lưu khi quay về bản cũ là **bắt buộc**; dấu hiệu tự nhận ra là giao diện không còn các mục của đợt 2. Câu "Cơ sở dữ liệu thuộc bản mới hơn phần mềm này" chỉ có từ bản đợt 2 trở đi.
    - **INFO-36** (`backend`, **để đợt 3**): lệnh `dat-lai-quan-tri` và `du-lieu-mau` gặp tệp cơ sở dữ liệu chưa có thì dừng mà **không để lại tệp rỗng**, cùng cách với máy chủ (điểm 20, INFO-32). Không mất dữ liệu ở bản đợt 2 nên không sửa mã sau khi đã kiểm toán.
    - **INFO-37** (`backend`, **để đợt 3**): cấu hình `.env` sai thì in đúng các dòng báo bằng tiếng Việt rồi dừng, không kèm vết lỗi của Node. Có từ đợt 1; dòng cần đọc hiện vẫn nguyên văn và khớp tài liệu.

## 18. ĐỢT 3: báo cáo quý, kiểm tra số liệu, gửi, xác nhận, trả lại, khóa kỳ

Mọi quy định ở mục 2, 3, 5.3, 5.4, 6.1, 6.9, 6.10, 7.1, 8.2, 9 và mục 17 vẫn có hiệu lực.

### 18.1. Phạm vi

1. **Biểu số liệu** trong CSDL: 12 số chung (đặc tả 5.1) và 8 số riêng (5.2).
2. **Kỳ báo cáo**: quản trị tạo kỳ quý, mở, đặt hạn, khóa, mở lại có lý do (đặc tả mục 4).
3. **Trang "Báo cáo quý"** của đơn vị: nhập số; 6 số tự tính; kết quả từng việc thường xuyên; khó khăn, đề xuất; số báo cáo, ngày ký; người lập; tệp báo cáo đã ký số; khung kiểm tra trước khi gửi; lưu nháp; gửi.
4. **Kiểm tra tự động** theo mục 9 đặc tả: 8 điều chặn gửi, 4 cảnh báo; ngưỡng nằm trong CSDL.
5. **Thẩm định**: thẻ "Báo cáo quý" ở trang "Chờ xác nhận" kèm dấu hiệu; xác nhận, trả lại, hủy xác nhận.
6. **Hồ sơ đơn vị**: thêm các báo cáo quý.
7. **Ngày giả lập** cho bản thử (để thử được báo cáo quý trước khi quý I/2027 kết thúc).

**Đạt khi (đặc tả mục 15):** công thức mục 5.3 đúng; số tồn tự chuyển sang quý sau; các trường hợp ở mục 9 bị chặn hoặc cảnh báo đúng, trong đó có báo cáo dùng lại số của kỳ trước và báo cáo ký trước ngày đầu kỳ.

### 18.2. Mô hình dữ liệu thêm (migration `dot_3`)

```prisma
enum KieuChiTieu { DEM  TIEN }

model ChiTieu {                        // bảng chi_tieu
  id          Int       @id @default(autoincrement())
  ma          String    @unique        // S01..S12, CA1, CA2, KS1..KS3, TA1..TA3
  ten         String                   // cột "Số liệu", nguyên văn
  donViTinh   String                   // "Cuộc", "Vụ việc", "Người", "Lượt", "Triệu đồng", "Đơn", "Buổi", "Vụ án", "Thông tin"
  kieu        KieuChiTieu              // TIEN: S07, S08, KS2, TA2; còn lại DEM
  bieuSoRieng BieuSoRieng?             // null = số chung
  canCu       String
  aiBao       String?                  // cột "Ai báo"; số riêng không có
  tuKyId      Int?                     // đợt 6: ô mới chỉ tính từ kỳ được thêm; null = từ đầu
  anTuLuc     DateTime?
  thuTu       Int
  @@map("chi_tieu")
}

model BaoCaoKy {                       // bảng bao_cao_ky
  id            Int      @id @default(autoincrement())
  donViId       Int
  kyId          Int
  trangThai     TrangThaiBaoCao
  soBaoCao      String?                // ≤ 50
  ngayKy        String?
  khoaSoBaoCao  String?                // "<phần số>/<năm ký>"; đặt khi gửi, dùng dò trùng
  khoKhan       String?                // ≤ 1.000
  deXuat        String?                // ≤ 1.000
  nguoiLapHoTen String?                // ≤ 100
  nguoiLapSdt   String?                // ≤ 20
  tepId         Int?     @unique       // tệp báo cáo đã ký số; mã băm nằm ở Tep.bam
  guiLuc DateTime?  guiBoiId Int?  xacNhanLuc DateTime?  xacNhanBoiId Int?
  yKienTraLai String?  traLaiLuc DateTime?  traLaiBoiId Int?
  phienBan      Int      @default(0)
  taoLuc, capNhatLuc
  soLieu        SoLieu[]
  ketQuaViec    KetQuaViec[]
  @@unique([donViId, kyId])
  @@index([kyId, trangThai])
  @@map("bao_cao_ky")
}

model SoLieu {                         // bảng so_lieu
  id         Int     @id @default(autoincrement())
  baoCaoKyId Int
  chiTieuId  Int
  giaTri     BigInt?                   // DEM: số đếm; TIEN: nghìn đồng. null = chưa có số liệu
  lyDoTrong  String?                   // ≤ 500; lý do "chưa có số liệu"
  @@unique([baoCaoKyId, chiTieuId])
  @@map("so_lieu")
}

model KetQuaViec {                     // bảng ket_qua_viec: kết quả trong quý của việc thường xuyên
  id         Int    @id @default(autoincrement())
  baoCaoKyId Int
  nhiemVuId  Int
  noiDung    String                    // 1 đến 1.000
  @@unique([baoCaoKyId, nhiemVuId])
  @@map("ket_qua_viec")
}

model CauHinh {                        // ngưỡng cảnh báo và cấu hình sửa được từ giao diện (đợt 6 có trang sửa)
  khoa         String   @id
  giaTri       Json
  capNhatLuc   DateTime @updatedAt
  capNhatBoiId Int?
  @@map("cau_hinh")
}
```

`KyBaoCao` thêm `lyDoMoLai String?` (lý do lần mở lại gần nhất). `Tep` thêm quan hệ ngược tới `BaoCaoKy`.

**Dữ liệu gốc:** `prisma/du-lieu-goc/chi-tieu.json` (`backend` chép máy móc từ bảng 5.1 và 5.2 của đặc tả). Đơn vị tính của số riêng đặc tả không ghi: Leader đặt "Vụ án" cho CA1, KS1, TA1; "Thông tin" cho CA2, KS3, TA3; "Triệu đồng" cho KS2, TA2. Khởi tạo (chỉ khi bảng trống): 20 chỉ tiêu; bốn kỳ quý năm 2027 ở `CHUA_MO` (quý n: từ ngày đầu quý đến ngày cuối quý; `hanNop` = ngày 10 tháng sau quý); `CauHinh` ngưỡng mặc định:

| `khoa` | Mặc định | Nghĩa (đặc tả mục 9) |
|---|---|---|
| `nguong.cao.boi_so` | 10 | gấp từ N lần mức giữa của đơn vị cùng loại |
| `nguong.cao.ty_trong` | 0,5 | hoặc chiếm từ tỷ lệ này trong tổng của loại đơn vị |
| `nguong.cao.so_don_vi_toi_thieu` | 5 | chỉ xét khi có ít nhất N đơn vị có số liệu |
| `nguong.cao.gia_tri_toi_thieu` | 10 | và số đó từ N trở lên (tiền: N triệu đồng) |
| `nguong.tang_giam.boi_so` | 5 | tăng hoặc giảm từ N lần so với quý trước |
| `nguong.tang_giam.gia_tri_toi_thieu` | 10 | chỉ xét khi số lớn hơn trong hai quý từ N trở lên |

### 18.3. Quy tắc nghiệp vụ

**18.3.1. Kỳ.** Quyền `ky.quan_ly` (chỉ `QUAN_TRI`). Tạo kỳ quý: `nam` 2027 đến 2100, `quy` 1 đến 4, chưa có; ngày đầu, cuối quý tự tính; `hanNop` mặc định ngày 10 tháng sau quý, sửa được nhưng **phải sau `denNgay`** (đặc tả mục 4). Mở: `CHUA_MO → DANG_MO`. Khóa: `DANG_MO → DA_KHOA`. Mở lại: `DA_KHOA → DANG_MO`, **bắt buộc lý do** (1 đến 500), lưu `lyDoMoLai`, ghi nhật ký. Kỳ số liệu nền cũng sửa hạn, khóa, mở lại được; không tạo thêm, không xóa. Không xóa kỳ nào. Kỳ `DA_KHOA`: không ai sửa, gửi, xác nhận, trả lại, hủy xác nhận được gì thuộc kỳ đó. Nhật ký: `ky.tao`, `ky.mo`, `ky.khoa`, `ky.mo_lai`, `ky.sua_han`.

**18.3.2. Báo cáo quý của một đơn vị.** Mỗi đơn vị, mỗi kỳ quý một bản ghi, tạo khi đơn vị lưu lần đầu ở kỳ `DANG_MO`. Sửa được khi `NHAP` hoặc `TRA_LAI` và kỳ `DANG_MO`.

- Ô số của đơn vị: 12 số chung nếu `nhapSo` (17.3.1) + số riêng theo `bieuSoRieng`, bỏ ô đã ẩn và ô có `tuKyId` sau kỳ này. Đơn vị không `nhapSo` (nhóm UBND) không có ô số nào nhưng vẫn có báo cáo (kết quả việc, tệp, số báo cáo...).
- Mỗi ô: hoặc có `giaTri`, hoặc đánh dấu "Chưa có số liệu" kèm `lyDoTrong`. Ô `DEM`: số nguyên 0 đến 9.999.999. Ô `TIEN`: triệu đồng, tối đa 3 chữ số thập phân, 0 đến 999.999.999.
- Kết quả việc thường xuyên: mỗi việc `MOI_QUY` của đơn vị một ô viết (tối đa 1.000 ký tự); ở **quý IV** thêm các việc `MOI_NAM` (đặc tả mục 8: nhắc ở quý IV). Không bắt buộc. Việc có ô kết quả khác rỗng là "Đã báo cáo", còn lại "Chưa báo cáo" (không có "Hoàn thành").
- **Lưu nháp** nhận dữ liệu chưa đủ, chưa đúng quy tắc mục 9 (chỉ kiểm kiểu và độ dài).

**18.3.3. Sáu số tự tính** (`src/core/bao-cao.ts`, hàm thuần `tinhSoTuTinh`; đặc tả 5.3):

| Số | Cách tính |
|---|---|
| Còn phải thu hồi đầu quý | số cuối quý của báo cáo quý liền trước; quý đầu tiên lấy `SoLieuNen.conPhaiThuHoi` |
| Còn phải thu hồi cuối quý | đầu quý + S07 − S08 |
| Tỷ lệ thu hồi | S08 / (đầu quý + S07); mẫu số 0 → "Không phát sinh" |
| Đơn tồn đầu quý | số cuối quý của báo cáo quý liền trước; quý đầu tiên lấy `SoLieuNen.donTon` |
| Đơn tồn cuối quý | đầu quý + S09 − S11 |
| Tỷ lệ giải quyết đơn | S11 / (đầu quý + S09); mẫu số 0 → "Không phát sinh" |

- "Quý liền trước" = kỳ quý gần nhất đứng trước mà trạng thái khác `CHUA_MO`. Không có thì dùng số liệu nền.
- Số tự tính **không lưu**, tính lại mỗi lần đọc (để sửa quý trước thì quý sau tự theo).
- Ô đầu vào đang "chưa có số liệu": coi là 0 trong phép tính và kết quả mang dấu `tamTinh` kèm chữ "tạm tính, vì S07 chưa có số liệu". Không có số đầu quý (quý trước chưa có báo cáo, số liệu nền chưa có số): số tự tính là `null`, hiện "Chưa tính được" kèm lý do.
- Tỷ lệ trả về dạng phân số `{ tu, mau }` (số nguyên) để mọi nơi làm tròn như nhau; hiển thị một chữ số thập phân.

**18.3.4. Điều kiện gửi và 8 điều chặn** (`kiemTraBaoCao()` thuần + phần cần CSDL ở service). Trước hết: kỳ `DANG_MO`; trạng thái `NHAP` hoặc `TRA_LAI`; **số liệu nền của đơn vị đã `DA_XAC_NHAN`** (đặc tả mục 4); **báo cáo quý liền trước của đơn vị đã `DA_XAC_NHAN`** (để số tồn chuyển sang là số đã chốt). Thiếu → chưa gửi được, nói rõ thiếu gì. Trường hợp kỳ trước đã khóa mà đơn vị chưa có báo cáo được xác nhận ở kỳ đó: câu báo là "Chưa gửi được vì báo cáo quý … của đơn vị chưa được xác nhận. Kỳ đó đã khóa: liên hệ Phòng 2 để được mở lại kỳ." (quản trị mở lại kỳ có lý do, đơn vị nộp bù, Phòng 2 xác nhận, rồi mới gửi được quý sau; nhờ vậy số tồn luôn nối liền).

| Mã | Chặn gửi khi (đặc tả mục 9) | Câu báo mẫu |
|---|---|---|
| `C1` | ô số âm, không phải số, số lẻ ở ô đếm | "S03: ô đếm chỉ nhận số nguyên không âm." |
| `C2` | S04 > S03; S05 > S03; S10 > S09 (chỉ so khi cả hai ô có số) | "S05 (3 người) lớn hơn S03 (2 người)." |
| `C3` | còn phải thu hồi cuối quý < 0; đơn tồn cuối quý < 0 | "Đơn tồn cuối quý nhỏ hơn 0: đầu quý 4 + S09 2 − S11 9 = −3." |
| `C4` | ô trống mà không ghi lý do "chưa có số liệu" | "S06 đang để trống. Nhập số (kể cả 0) hoặc chọn 'Chưa có số liệu' và ghi lý do." |
| `C5` | thiếu tệp báo cáo đã ký số; thiếu họ tên hoặc số điện thoại người lập | |
| `C6` | thiếu số báo cáo hoặc ngày ký; số báo cáo không có ký hiệu | 'Số báo cáo phải ghi đủ ký hiệu, ví dụ "31-BC/ĐU".' |
| `C7` | số báo cáo đã dùng cho kỳ khác của chính đơn vị; tệp PDF giống hệt tệp đã gửi ở kỳ khác của chính đơn vị | "Số 31 đã dùng cho báo cáo quý I/2027, ký ngày 08/04/2027." |
| `C8` | ngày ký trước ngày đầu kỳ hoặc sau ngày gửi (`homNay`) | "Ngày ký 28/03/2027 trước ngày đầu kỳ 01/04/2027." |

- Số báo cáo hợp lệ: bắt đầu bằng 1 đến 6 chữ số, tiếp theo là `-` hoặc `/`, rồi phần ký hiệu có ít nhất một chữ cái (cho phép khoảng trắng quanh dấu). `khoaSoBaoCao` = phần số đầu (bỏ số 0 đứng trước) + "/" + năm của `ngayKy`. So với mọi báo cáo **kỳ khác** của đơn vị đã từng gửi (`khoaSoBaoCao` khác null). "31" và "31-BC/ĐU" ký cùng năm là trùng. Sửa rồi gửi lại trong cùng một kỳ không tính là trùng.
- Tệp trùng: `Tep.bam` bằng mã băm tệp của một báo cáo kỳ khác của chính đơn vị đã từng gửi. Không so với đơn vị khác.
- Số điện thoại: sau khi bỏ khoảng trắng, dấu chấm, gạch: 9 đến 11 chữ số, cho phép `+84` ở đầu.
- Gửi xong: `DA_GUI`, đặt `khoaSoBaoCao`, xóa `yKienTraLai`; gửi sau `hanNop` đánh dấu `nopSauHan`.

**18.3.5. Bốn cảnh báo** (vẫn gửi được; Phòng 2 thấy dấu hiệu). Tính **mỗi lần đọc**, không lưu, vì cảnh báo 1 phụ thuộc số của các đơn vị khác.

| Mã | Khi | Ghi chú |
|---|---|---|
| `W1` | Số cao bất thường: giá trị ≥ `boi_so` × mức giữa (trung vị) của các đơn vị **cùng loại** ở cùng ô, cùng kỳ; hoặc giá trị ≥ `ty_trong` × tổng của loại đó | Chỉ xét khi có ít nhất `so_don_vi_toi_thieu` đơn vị cùng loại có số ở ô đó và giá trị ≥ `gia_tri_toi_thieu`. Tập so: báo cáo cùng kỳ đang `DA_GUI` hoặc `DA_XAC_NHAN`, cộng báo cáo đang xét. **Chỉ Ban thấy** (Phòng 2, Lãnh đạo); không tính, không trả cho đơn vị (18.15 điểm 14) |
| `W2` | Tăng hoặc giảm từ `boi_so` lần so với quý liền trước | Quý trước bằng 0 hoặc chưa có: không xét. Chỉ xét khi số lớn hơn trong hai quý ≥ `gia_tri_toi_thieu` |
| `W3` | Khai nhiệm vụ hoàn thành nhưng thiếu minh chứng | Đã làm ở đợt 2 (`thieuMinhChung`); trang báo cáo quý chỉ nhắc lại nếu đơn vị đang có việc như vậy |
| `W4` | Ngày ký trước ngày cuối quý | "Báo cáo ký trước ngày cuối quý: số liệu có thể chưa đủ cả quý." |

**18.3.6. Phòng 2 với báo cáo `DA_GUI`:** Xác nhận → `DA_XAC_NHAN`; Trả lại (ý kiến bắt buộc) → `TRA_LAI`; Hủy xác nhận (lý do bắt buộc) → `DA_GUI`. **Chuỗi số tồn:** không hủy xác nhận được báo cáo quý n khi báo cáo quý sau của đơn vị đó đang `DA_GUI` hoặc `DA_XAC_NHAN`; cũng vậy với số liệu nền khi báo cáo quý đầu tiên đang `DA_GUI` hoặc `DA_XAC_NHAN` (sửa 17.3.6). Đơn vị `laDonViCuaBan`: ngoài lời cam kết (17.3.9), từ chối khi họ tên người lập (sau `boDau`, gộp khoảng trắng) trùng họ tên của người xác nhận.

**18.3.7. Ngày giả lập cho bản thử.** Biến `NGAY_GIA_LAP=yyyy-mm-dd`. Chỉ có hiệu lực khi hệ thống **đang có dữ liệu mẫu**; khi đó `bayGio()` lệch đi một khoảng cố định sao cho hôm nay là ngày đó (đồng hồ vẫn chạy). Không có dữ liệu mẫu thì bỏ qua và ghi một dòng cảnh báo vào log; xóa dữ liệu mẫu thì hết hiệu lực ngay. Dải "Số liệu minh họa" ghi thêm "Ngày giả lập: dd/mm/yyyy". Cookie phiên không được đặt hạn tuyệt đối theo đồng hồ giả lập. `nap-du-lieu-mau.bat` ghi thêm dòng `NGAY_GIA_LAP=2027-07-15` vào `.env` bản thử khi tự tạo tệp này. Lệnh nạp dữ liệu mẫu dựng dữ liệu theo trình tự thời gian giả lập (số liệu nền gửi tháng 3/2027, báo cáo quý I gửi tháng 4/2027, quý II đang mở).

**18.3.8. Nhật ký thêm:** `bao_cao.gui`, `bao_cao.xac_nhan`, `bao_cao.tra_lai`, `bao_cao.huy_xac_nhan`, và nhóm `ky.*` ở 18.3.1. `chiTiet` không chứa nội dung người dùng viết, không chứa giá trị số liệu.

### 18.4. Quyền hạn thêm

| Quyền hạn | DON_VI | THAM_DINH | LANH_DAO | QUAN_TRI |
|---|---|---|---|---|
| `ky.quan_ly` | không | không | không | có |
| `ky.xem` (danh sách kỳ khác `CHUA_MO`) | có | có | có | có (thấy cả `CHUA_MO`) |

Báo cáo quý dùng lại `viec.cua_minh`, `du_lieu.xem_tat_ca`, `tham_dinh.thuc_hien`.

### 18.5. API thêm

Kiểu dữ liệu (thêm vào `src/core/kieu.ts`):

```ts
type KieuChiTieu = 'DEM' | 'TIEN';
interface ChiTieu { id: number; ma: string; ten: string; donViTinh: string; kieu: KieuChiTieu;
                    bieuSoRieng: 'CONG_AN' | 'VIEN_KIEM_SAT' | 'TOA_AN' | null; canCu: string; aiBao: string | null }
// KyBaoCao (17.5) thêm: lyDoMoLai: string | null   (đơn vị luôn nhận null; người của Ban và Quản trị thấy)
interface OSoLieu { chiTieu: ChiTieu;
                    giaTri: number | null;            // DEM: số đếm; TIEN: nghìn đồng (số nguyên)
                    chuaCoSoLieu: boolean; lyDoTrong: string | null;
                    quyTruoc: number | null }         // cùng ô ở báo cáo quý liền trước của đơn vị; null: không có số
type MaSoTuTinh = 'THU_HOI_DAU' | 'THU_HOI_CUOI' | 'TY_LE_THU_HOI' | 'DON_DAU' | 'DON_CUOI' | 'TY_LE_DON';
interface SoTuTinh { ma: MaSoTuTinh; kieu: 'TIEN' | 'DEM' | 'TY_LE';
                     giaTri: number | null;           // TIEN: nghìn đồng; DEM: số; với TY_LE luôn null
                     tyLe: { tu: number; mau: number } | null;   // chỉ với TY_LE; mau = 0 thì hiện "Không phát sinh"
                     tamTinhVi: string[];             // mã ô đang "chưa có số liệu" bị coi là 0; rỗng = không tạm tính
                     chuaTinhDuocVi: string | null }  // câu lý do khi chưa tính được (giaTri và tyLe đều null)
interface KetQuaViec { nhiemVu: NhiemVu; noiDung: string | null }   // null hoặc rỗng = "Chưa báo cáo"
type MaKiemTra = 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8' | 'W1' | 'W2' | 'W3' | 'W4';
interface MucKiemTra { ma: MaKiemTra; o: string | null; thongBao: string }   // o: mã ô ("S05") hoặc tên trường ("soBaoCao")
interface KetQuaKiemTra { loi: MucKiemTra[]; canhBao: MucKiemTra[] }
interface BaoCaoQuy {
  id: number | null; donVi: DonViTomTat; ky: KyBaoCao; homNay: Ngay;
  trangThai: TrangThaiBaoCao | null;                  // null: chưa lưu lần nào
  nhapSo: boolean; laDonViCuaBan: boolean; duocSua: boolean;
  soLieu: OSoLieu[]; soTuTinh: SoTuTinh[];            // cả hai rỗng khi đơn vị không nhapSo
  ketQuaViec: KetQuaViec[];
  soBaoCao: string | null; ngayKy: Ngay | null; khoKhan: string | null; deXuat: string | null;
  nguoiLapHoTen: string | null; nguoiLapSdt: string | null; tep: TepTomTat | null;
  kiemTra: KetQuaKiemTra;                             // tính trên dữ liệu đã lưu
  chuaGuiDuocVi: { ma: 'KY' | 'SO_LIEU_NEN' | 'QUY_TRUOC'; thongBao: string }[];   // điều kiện ngoài 8 điều chặn
  nopSauHan: boolean; yKienTraLai: string | null; traLaiLuc: string | null;
  huyXacNhan: { lyDo: string; luc: string } | null;
  guiLuc: string | null; xacNhanLuc: string | null; xacNhanBoiTen: string | null /* chỉ Ban thấy */;
  phienBan: number;
}
interface BaoCaoQuyTomTat { ky: KyBaoCao; id: number | null; trangThai: TrangThaiBaoCao | null;
                            guiLuc: string | null; nopSauHan: boolean; duocSua: boolean }
type DauHieuBaoCao = 'W1' | 'W2' | 'W4' | 'NOP_SAU_HAN';
interface BaoCaoChoXacNhan { id: number; donVi: DonViTomTat & { laDonViCuaBan: boolean }; ky: KyBaoCao;
                             trangThai: TrangThaiBaoCao; soBaoCao: string | null; ngayKy: Ngay | null;
                             guiLuc: string | null; dauHieu: DauHieuBaoCao[]; coKhoKhan: boolean; coDeXuat: boolean }
```

`ViecChiTiet` và `SoLieuNen` (17.5) thêm `huyXacNhan: { lyDo: string; luc: string } | null` (18.13). `GET /api/tham-dinh/dem` trả thêm `baoCaoQuy: number`.

| Phương thức và đường dẫn | Quyền | Vào | Ra |
|---|---|---|---|
| `GET /api/ky` | `ky.xem` | – | `KyBaoCao[]`, cũ trước mới sau; chỉ Quản trị thấy kỳ `CHUA_MO` |
| `POST /api/quan-tri/ky` | `ky.quan_ly` | `{ nam, quy, hanNop?: Ngay }` | `201 KyBaoCao` (ở `CHUA_MO`); đã có → `409` |
| `PUT /api/quan-tri/ky/:id` | `ky.quan_ly` | `{ hanNop: Ngay }` | `KyBaoCao`; hạn không sau `denNgay` → `400`; kỳ `DA_KHOA` → `409` |
| `POST /api/quan-tri/ky/:id/mo` | `ky.quan_ly` | – | `KyBaoCao` |
| `POST /api/quan-tri/ky/:id/khoa` | `ky.quan_ly` | – | `KyBaoCao` |
| `POST /api/quan-tri/ky/:id/mo-lai` | `ky.quan_ly` | `{ lyDo }` | `KyBaoCao` |
| `GET /api/chi-tieu` | `danh_muc.xem` | – | `ChiTieu[]` (bỏ ô đã ẩn) |
| `GET /api/bao-cao-quy/cua-toi` | `viec.cua_minh` | – | `BaoCaoQuyTomTat[]`: mọi kỳ quý khác `CHUA_MO`, mới trước |
| `GET /api/bao-cao-quy/cua-toi/:kyId` | `viec.cua_minh` | – | `BaoCaoQuy`; kỳ `CHUA_MO`, kỳ không phải quý → `404` |
| `PUT /api/bao-cao-quy/cua-toi/:kyId` | `viec.cua_minh` | `{ phienBan, soLieu: { ma, giaTri: number \| null, chuaCoSoLieu: boolean, lyDoTrong: string \| null }[], ketQuaViec: { nhiemVuId, noiDung: string \| null }[], soBaoCao, ngayKy, khoKhan, deXuat, nguoiLapHoTen, nguoiLapSdt }` (mọi trường chữ nhận `null`) | `BaoCaoQuy` (lưu nháp; không đổi trạng thái) |
| `PUT /api/bao-cao-quy/cua-toi/:kyId/tep` | `viec.cua_minh` | thân thô PDF, header `X-Ten-Tep`, header `X-Phien-Ban` | `BaoCaoQuy`; tệp cũ bị xóa khỏi kho |
| `DELETE /api/bao-cao-quy/cua-toi/:kyId/tep` | `viec.cua_minh` | `{ phienBan }` | `BaoCaoQuy` |
| `POST /api/bao-cao-quy/cua-toi/:kyId/gui` | `viec.cua_minh` | `{ phienBan }` | `BaoCaoQuy`; còn lỗi chặn → `422` mã `KIEM_TRA_KHONG_DAT`, `details` là `KetQuaKiemTra` và `chuaGuiDuocVi` |
| `GET /api/don-vi/:id/bao-cao-quy` | `du_lieu.xem_tat_ca` | – | `BaoCaoQuyTomTat[]` |
| `GET /api/don-vi/:id/bao-cao-quy/:kyId` | `du_lieu.xem_tat_ca` | – | `BaoCaoQuy` như đơn vị đã lưu, kèm trạng thái (như số liệu nền ở đợt 2: người của Ban thấy cả báo cáo đang nháp, nhãn "Nháp" hiện rõ; chỉ báo cáo đã xác nhận mới được cộng vào tổng hợp) |
| `GET /api/tham-dinh/bao-cao-quy` | `du_lieu.xem_tat_ca` | `page, pageSize, kyId, loai?, tuKhoa?, trangThai?` (mặc định `DA_GUI`), `coDauHieu?: boolean` | `BaoCaoChoXacNhan[]` phân trang; gửi trước đứng trước |
| `POST /api/tham-dinh/bao-cao-quy/:id/xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, camKetKhacNguoiNhap?: boolean }` | `BaoCaoQuy` |
| `POST /api/tham-dinh/bao-cao-quy/:id/tra-lai` | `tham_dinh.thuc_hien` | `{ phienBan, yKien }` | `BaoCaoQuy` |
| `POST /api/tham-dinh/bao-cao-quy/:id/huy-xac-nhan` | `tham_dinh.thuc_hien` | `{ phienBan, lyDo }` | `BaoCaoQuy` |

- Tiền đi qua API luôn là **nghìn đồng, số nguyên** (như 17.2); người dùng gõ triệu đồng, tối đa 3 chữ số thập phân.
- Trình duyệt chạy lại phần kiểm tra thuần (`C1` đến `C6`, `C8`, `W2`, `W4`) ngay khi gõ, bằng chính hàm trong `src/core`; `C7`, `W3` và `chuaGuiDuocVi` lấy từ máy chủ sau mỗi lần lưu nháp (`W1` chỉ trả cho Ban, xem 18.15 điểm 14). Kết quả do trình duyệt tính chỉ để hiển thị; lúc gửi máy chủ tự kiểm lại.
- Hai tuyến nhận, xóa tệp báo cáo theo đúng quy tắc 17.3.7 và ghi chú cuối 17.5 (đăng ký trước bộ đọc JSON, kiểm phiên, CSRF, quyền, trạng thái trước khi đọc thân). Tải tệp báo cáo về dùng `GET /api/tep/:id` sẵn có; quy tắc xem tệp ở 17.3.7 áp nguyên cho tệp gắn với báo cáo quý (đơn vị chủ và người có `du_lieu.xem_tat_ca`; Quản trị không xem được).
- `:id` ở nhóm `/api/tham-dinh/bao-cao-quy/` là `BaoCaoKy.id`.
- Mã lỗi thêm: `KIEM_TRA_KHONG_DAT` (422), `KY_KHONG_MO` (409).

### 18.6. Trang

| Đường dẫn | Trang | Ai |
|---|---|---|
| `/bao-cao-quy` | Chọn kỳ; trạng thái báo cáo từng kỳ của đơn vị | `DON_VI` |
| `/bao-cao-quy/:kyId` | Biểu nhập theo phương án "Trống đồng" đã chọn ở đợt 0 (`GIAO-DIEN.md` mục 8, 9.5): ô số có mã, tên, đơn vị tính, căn cứ, ai báo; hộp "Chưa có số liệu" và ô lý do; khối số tự tính; kết quả việc; khó khăn, đề xuất kèm câu cảnh báo mục 12; số báo cáo, ngày ký, người lập; tệp PDF; khung kiểm tra; dải gửi dính đáy; bản nháp tự lưu (`bao-cao:<kyId>`) | `DON_VI` |
| `/cho-xac-nhan` | Thêm thẻ "Báo cáo quý": chọn kỳ; mỗi dòng có đơn vị, số và ngày ký báo cáo, dấu hiệu (`W1`, `W2`, `W4`, nộp sau hạn), khó khăn và đề xuất; mở chi tiết để xác nhận hoặc trả lại | `THAM_DINH` |
| `/quan-tri/ky-bao-cao` | Danh sách kỳ; tạo kỳ quý; sửa hạn; mở; khóa; mở lại (ô lý do) | `QUAN_TRI` |
| `/don-vi/:id` | Thêm phần báo cáo quý từng kỳ (chỉ xem; Thẩm định có nút) | `du_lieu.xem_tat_ca` |

Mục chính `DON_VI` thêm "Báo cáo quý". Thanh mục con Quản trị thêm "Kỳ báo cáo".

**18.6.1. Chữ trên giao diện (Leader chốt; `ui-layout` ghi vào `GIAO-DIEN.md`, các agent khác dùng đúng từng chữ).** Nhãn trạng thái báo cáo theo `GIAO-DIEN.md` 11.1; nhãn việc mỗi quý theo 11.3; ba mức lỗi, cảnh báo, đạt theo 8.7. Chỗ nào `GIAO-DIEN.md` chưa có thì `ui-layout` thêm ở giai đoạn A (mục 20.14 trở đi) và phần thêm đó là quy ước bắt buộc.

| Chỗ | Chữ |
|---|---|
| Mục chính, tiêu đề trang chọn kỳ | "Báo cáo quý" |
| Tên kỳ | "Quý I/2027" (số La Mã); số liệu nền vẫn là "Số liệu nền đến 31/12/2026" |
| Tiêu đề trang nhập | "Báo cáo quý I/2027" |
| Dòng hạn | "Hạn nộp 10/04/2027, còn N ngày" hoặc "Hạn nộp 10/04/2027, đã quá N ngày" |
| Các phần của trang nhập, theo thứ tự | "Số liệu trong quý"; "Số hệ thống tự tính"; "Kết quả việc thường xuyên"; "Khó khăn, vướng mắc"; "Đề xuất, kiến nghị"; "Số báo cáo và ngày ký"; "Người lập"; "Tệp báo cáo đã ký số"; "Kiểm tra trước khi gửi" |
| Ô số | mã, tên, đơn vị tính, "Căn cứ: …", "Ai báo: …"; hộp chọn "Chưa có số liệu"; ô "Lý do chưa có số liệu" |
| Sáu số tự tính | "Còn phải thu hồi đầu quý"; "Còn phải thu hồi cuối quý"; "Tỷ lệ thu hồi"; "Đơn tồn đầu quý"; "Đơn tồn cuối quý"; "Tỷ lệ giải quyết đơn" |
| Trạng thái của số tự tính | "Không phát sinh" (mẫu số 0); "Chưa tính được" kèm lý do; "tạm tính, vì S07 chưa có số liệu" |
| Việc thường xuyên | "Đã báo cáo"; "Chưa báo cáo" |
| Người lập | "Họ tên người lập"; "Số điện thoại" |
| Nút | "Lưu nháp"; "Gửi Phòng 2 xác nhận"; "Chọn tệp PDF"; "Thay tệp"; "Xóa tệp"; "Tải tệp về" |
| Sau khi gửi | "Đã gửi Phòng 2. Chờ xác nhận." |
| Chưa gửi được (ngoài 8 điều chặn) | "Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận."; "Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận."; "Kỳ này đã khóa." |
| Thẩm định | thẻ "Báo cáo quý" ở trang "Chờ xác nhận"; nút "Xác nhận", "Trả lại", "Hủy xác nhận"; ô "Ý kiến trả lại (bắt buộc khi trả lại)", "Lý do hủy xác nhận (bắt buộc)" như đợt 2 |
| Dấu hiệu ở hàng chờ | "Số cao bất thường"; "Tăng, giảm mạnh so với quý trước"; "Ký trước ngày cuối quý"; "Nộp sau hạn" |
| Quản trị | mục con "Kỳ báo cáo"; nút "Tạo kỳ quý", "Sửa hạn nộp", "Mở kỳ", "Khóa kỳ", "Mở lại kỳ"; ô "Lý do mở lại (bắt buộc)" |
| Trạng thái kỳ | "Chưa mở"; "Đang mở"; "Đã khóa" |
| Dải dữ liệu mẫu | "Số liệu minh họa. Ngày giả lập: 15/07/2027." |

Không dùng chữ "đợt N" trên giao diện. Ngày luôn đủ hai chữ số. Thay cho câu "Phần này chưa có trong bản dùng thử này." ở danh sách việc mỗi quý, mỗi năm của trang "Việc của đơn vị": liên kết "Ghi kết quả trong Báo cáo quý" dẫn tới kỳ đang mở (không có kỳ đang mở thì ghi "Chưa có kỳ báo cáo quý nào đang mở.").

### 18.7. Giả định của đợt 3 (báo người dùng)

1. Muốn gửi báo cáo quý thì báo cáo quý liền trước phải đã được xác nhận (ngoài điều kiện số liệu nền đã xác nhận của đặc tả).
2. Ô đang "chưa có số liệu" được coi là 0 khi tính số tồn, kết quả ghi "tạm tính".
3. Đơn vị tính của 8 số riêng do Leader đặt (vụ án; thông tin; triệu đồng).
4. Cảnh báo tăng giảm 5 lần chỉ xét khi số lớn hơn trong hai quý từ 10 trở lên; quý trước bằng 0 thì không xét.
5. Tệp PDF trùng chỉ dò trong phạm vi một đơn vị.
6. Kết quả việc thường xuyên không bắt buộc; việc không ghi kết quả là "Chưa báo cáo".
7. Hệ thống không kiểm chữ ký số trong tệp PDF.
8. Bản thử dùng ngày giả lập 15/07/2027 để thử được báo cáo quý.
9. Việc "mỗi năm" xuất hiện trong báo cáo quý IV.
10. Bốn kỳ quý năm 2027 được tạo sẵn ở trạng thái chưa mở; quản trị mở từng kỳ.
11. Cảnh báo "Số cao bất thường" (`W1`) chỉ Phòng 2 và Lãnh đạo thấy; đơn vị không thấy (18.15 điểm 14). Lý do: cảnh báo này tính từ số của các đơn vị khác, hiện cho đơn vị thì đơn vị dò được tổng của các đơn vị cùng loại.
12. Mở kỳ không theo thứ tự chỉ được nhắc, không bị chặn; mở một quý cũ sau khi quý sau đã xác nhận thì số đầu quý của quý sau đổi theo.
13. Đơn vị lỡ một quý đã khóa thì không gửi được quý sau cho tới khi Quản trị mở lại kỳ đó để nộp bù.
14. Lý do mở lại kỳ và lý do hủy xác nhận chỉ giữ lần gần nhất.

### 18.8. Bảo mật thêm (`security-qa` kiểm thêm, ngoài mục 9 và 17.7)

1. **Phạm vi đơn vị:** đơn vị A không đọc, sửa, gửi được báo cáo quý, ô số, kết quả việc, tệp báo cáo, bản nháp `bao-cao:<kyId>` của đơn vị B; phản hồi `404`.
2. **Máy chủ tự kiểm khi gửi:** 8 điều chặn chạy lại ở máy chủ lúc gửi; kết quả kiểm do trình duyệt tính không được tin. Lưu nháp không bao giờ đổi trạng thái.
3. **Không lộ số của đơn vị khác:** `W1` không được tính và không được trả cho đơn vị ở bất kỳ phản hồi nào (18.15 điểm 14); với Ban, câu `W1` không chứa tên hay số của đơn vị khác; kiểm trùng số báo cáo và trùng tệp chỉ trong phạm vi một đơn vị, câu báo không nhắc đơn vị khác.
4. **Chuyển trạng thái:** chỉ các bước ở 18.3.1, 18.3.2, 18.3.4, 18.3.6; kỳ `CHUA_MO`, `DA_KHOA` không nhận lệnh ghi của đơn vị; khóa lạc quan `phienBan`; hai lệnh cùng lúc không tạo trạng thái lạ; không hủy xác nhận được khi quý sau đã gửi (chuỗi số tồn).
5. **Quyền:** ma trận 18.4 trên mọi endpoint 18.5 cho bốn quyền và người chưa đăng nhập. Quản trị quản lý kỳ nhưng **không đọc được** số liệu, báo cáo, tệp của đơn vị. Lãnh đạo chỉ xem. Thẩm định không sửa được số đơn vị khai.
6. **Ngày giả lập:** không đặt được qua API hay giao diện; không có dữ liệu mẫu thì không có hiệu lực; không làm phiên đăng nhập sống lâu hơn hay khóa đăng nhập ngắn hơn quy định.
7. **Công thức:** test cho sáu số tự tính (đủ trường hợp mẫu số 0, ô trống, quý đầu lấy số liệu nền, số tồn chuyển quý), 8 điều chặn (có "dùng lại số báo cáo của kỳ trước" và "ký trước ngày đầu kỳ"), 4 cảnh báo ở đúng ngưỡng và sát ngưỡng.
8. **Nhật ký:** đủ hành động ở 18.3.8; không chứa nội dung người dùng viết, không chứa giá trị số liệu.
9. **Tệp báo cáo:** mọi quy tắc 17.3.7; thay tệp thì tệp cũ bị xóa khỏi kho; tệp của báo cáo đã gửi không xóa được.

### 18.9. Biến môi trường thêm

| Biến | Mặc định | Ý nghĩa |
|---|---|---|
| `NGAY_GIA_LAP` | (trống) | `yyyy-mm-dd`. Chỉ có hiệu lực khi hệ thống đang có dữ liệu mẫu (18.3.7). Bản chính không đặt. |

### 18.10. Dữ liệu mẫu thêm (`ops-docs`, tệp `mocks/bao-cao-mau.json`)

Dựng theo đồng hồ giả lập 15/07/2027, chỉ cho đơn vị mẫu:
- Số liệu nền của thêm vài đơn vị mẫu được xác nhận (để gửi được báo cáo quý).
- Quý I/2027 (kỳ đã khóa): một số đơn vị đã xác nhận, có số 0 thật và ô "chưa có số liệu" có lý do.
- Quý II/2027 (kỳ đang mở, đã qua hạn 10/07/2027): đủ các trạng thái Nháp, Đã gửi, Trả lại, Đã xác nhận; một báo cáo có số cao bất thường (`W1`), một báo cáo tăng 5 lần (`W2`), một báo cáo ký trước ngày cuối quý (`W4`), một báo cáo nộp sau hạn; một đơn vị chưa có gì.
- Cơ quan Mẫu B (đã có biểu số riêng Công an từ đợt 1) có báo cáo quý II để thử ô CA1, CA2; không thêm đơn vị mẫu mới. Ô KS, TA do kiểm thử tự động bảo đảm.
- Không có tên người thật; "người lập" là "Người lập (mẫu)"; số điện thoại dạng giả rõ ràng: mười chữ số bắt đầu bằng `000` (không đầu số nào của thuê bao thật), ví dụ `0001234501`.
- Nạp được ở mọi ngày thật từ 29/12/2026 nhờ ngày giả lập; nạp lại không nhân đôi.

### 18.11. Phân công

| Giai đoạn | Sub-agent | Gói việc |
|---|---|---|
| A | `backend` | `prisma/schema.prisma` + migration `dot_3` (18.2); `prisma/du-lieu-goc/chi-tieu.json` (chép máy móc bảng 5.1, 5.2 của đặc tả); `NGAY_GIA_LAP` trong `src/models/env.ts` |
| A | `ui-layout` | Thành phần cho trang Báo cáo quý theo phương án đã chọn ở đợt 0 (`GIAO-DIEN.md` mục 8, 9.5): ô số có hộp "Chưa có số liệu" và ô lý do, khối sáu số tự tính (có trạng thái "tạm tính", "Không phát sinh", "Chưa tính được"), khối kết quả việc, khối khó khăn và đề xuất kèm câu mục 12, khối số báo cáo, ngày ký, người lập, khối tệp báo cáo, bảng kỳ, trang quản lý kỳ, dòng báo cáo ở hàng chờ kèm dấu hiệu; bổ sung `GIAO-DIEN.md` |
| A | `ops-docs` | `mocks/` theo 18.10 |
| B | `core-lead` | `src/core/bao-cao.ts` (số tự tính, 8 điều chặn, `W2`, `W4`), `canh-bao.ts` (`W1`: trung vị, tỷ trọng), `ky.ts`, khóa bản nháp `bao-cao:<số>`; `src/services/`: `ky-service.ts`, `chi-tieu-service.ts`, `bao-cao-service.ts`, `cau-hinh-service.ts`; đồng hồ giả lập; quyền, nhật ký, nhãn; nạp dữ liệu mẫu mới; sửa 17.3.6 theo chuỗi số tồn |
| C | `backend` | schemas, repositories, controllers, routes theo 18.5; `scripts/` |
| C | `frontend` | Các trang 18.6; kiểm tra ngay khi gõ bằng hàm của `src/core`; bản nháp; tải tệp báo cáo bằng `taiTepLen` |
| D | Leader + `ops-docs` | Dựng, chạy thử; `docs/HUONG-DAN-DUNG-THU-DOT-3.md`; bổ sung hướng dẫn cập nhật; `ops-docs` tự đi từng bước hướng dẫn trên máy chủ thử. **Ngày thử:** từ đợt 3 mọi hướng dẫn tự thử đo ở ngày giả lập 15/07/2027 (18.3.7) để kết quả không đổi theo ngày người dùng mở máy; `ops-docs` đi lại hướng dẫn tự thử đợt 2 ở ngày này và sửa các kết quả mong đợi phụ thuộc ngày (bản đợt 2 đo ngày 29/12/2026, từ 01/01/2027 việc hạn 31/12/2026 sẽ hiện đã qua hạn) |
| E | `security-qa` | Kiểm toán theo 18.8, 17.7, mục 9; test tự động; rà `GIAO-DIEN.md` mục 19; `AUDIT.md` |

### 18.12. Bài học từ đợt 2, áp dụng từ đợt 3

1. Chữ trên giao diện do Leader chốt trước ở mục "Trang" (tên nút, tiêu đề, câu báo chính); không dùng chữ "đợt N"; ngày đủ hai chữ số.
2. Mọi agent khi tự chạy thử phải đặt cả `DATABASE_URL` và `THU_MUC_TEP` vào thư mục tạm; mỗi agent một cổng riêng.
3. `frontend` thử bằng trình duyệt đủ các luồng trước khi báo xong; `ops-docs` viết hướng dẫn sau khi giao diện đã chốt và tự đi từng bước.
4. Test hỏng vì hợp đồng đổi: agent nêu tên test, không sửa `/tests`; `security-qa` cập nhật.

### 18.13. Việc chuyển từ kiểm toán đợt 2 sang (AUDIT.md Đ2.3)

- **Lưu lý do hủy xác nhận (INFO-29).** Migration đợt 3 thêm cho `ViecDonVi` và `SoLieuNen` ba cột `lyDoHuyXacNhan String?` (≤ 1.000), `huyXacNhanLuc DateTime?`, `huyXacNhanBoiId Int?`; bảng báo cáo quý có sẵn ba cột này từ đầu. Hủy xác nhận thì ghi cả ba; xác nhận lại thì giữ nguyên (là lần hủy gần nhất) cho tới lần hủy sau. DTO chi tiết trả `huyXacNhan: { lyDo, luc } | null` cho đơn vị chủ và người của Ban (không trả tên người hủy cho đơn vị). Màn hình: một dòng "Phòng 2 đã hủy xác nhận ngày dd/mm/yyyy. Lý do: …" trong khung chi tiết. Nhật ký vẫn chỉ ghi là có hủy, không ghi nội dung lý do.
- **Nhãn "Chưa có số liệu, đã qua thời hạn" (INFO-27)** dùng lại cho việc trong báo cáo quý. Tổng hợp đợt 5 ghi: "Chưa có số liệu: N (trong đó M việc đã qua thời hạn)". Chờ người dùng xác nhận cách đếm.
- **Câu cảnh báo mục 12** đặt cạnh MỌI ô viết tự do của đợt 3 (kết quả từng nhiệm vụ, khó khăn, đề xuất, ý kiến trả lại, lý do hủy, lý do mở lại kỳ, lý do "chưa có số liệu" của từng ô).
- **Bài học thêm:** (1) nút "Tải lại dữ liệu" sau 409 phải bỏ nội dung đang sửa; (2) mọi lượt tải tệp về đi qua `api-client` (`fetch` → `blob`); (3) hướng dẫn tự thử phải được chính `ops-docs` đi lại SAU khi mã đóng băng, và `security-qa` đi lại lần nữa; (4) khung kiểm tra trước khi gửi nói rõ khi còn nội dung chưa lưu.

### 18.14. Việc tồn từ lượt kiểm toán bổ sung của đợt 2 (`backend` làm trong đợt 3)

- **INFO-36:** `dat-lai-quan-tri` và `du-lieu-mau` gặp `DATABASE_URL` trỏ tới tệp chưa có thì dừng với câu "Chưa có cơ sở dữ liệu. Chạy cai-dat.bat (hoặc npm run cai-dat) rồi khởi động lại." (đổi phần "khởi động lại" cho hợp với lệnh), mã thoát 1, **không tạo tệp, không tạo thư mục**. Dùng chung một hàm kiểm với máy chủ.
- **INFO-37:** cấu hình `.env` sai (`src/models/env.ts`) thì in các dòng báo tiếng Việt ra `stderr` rồi `process.exit(1)`, không ném lỗi để Node in vết lỗi. Áp cho máy chủ và mọi lệnh trong `scripts/`. Câu chữ từng dòng giữ nguyên (tài liệu đang dẫn nguyên văn).
- `security-qa` thêm test cho hai điểm này trong lượt kiểm toán đợt 3.

### 18.15. Bổ sung của Leader trong lúc thực thi

1. **Dữ liệu mẫu báo cáo quý** (`mocks/bao-cao-mau.json`, `ops-docs` đã viết; quy ước chi tiết ở `mocks/README.md`): tiền trong tệp này là **nghìn đồng, số nguyên**; `mocks/so-lieu-nen-mau.json` vẫn ghi triệu đồng như đợt 2 (phần nạp nhân 1.000). Ô "chưa có số liệu": giá trị `null` kèm `lyDoTrong`; ô không có khóa là ô chưa nhập. Ngày `yyyy-mm-dd`; giờ gửi dạng ISO có `+07:00`.
2. **Kỳ trong dữ liệu mẫu:** tệp mẫu khai bốn kỳ năm 2027 kèm trạng thái. Phần nạp dữ liệu mẫu (và chỉ phần này) đặt quý I/2027 thành `DA_KHOA`, quý II/2027 thành `DANG_MO`; quý III, IV giữ `CHUA_MO`. Cài đặt thường vẫn tạo cả bốn kỳ ở `CHUA_MO` (18.2).
3. **Hai tệp PDF minh họa** (`mocks/tep-minh-hoa.pdf` cho quý I, `mocks/tep-minh-hoa-2.pdf` cho quý II) để dữ liệu mẫu không tự vi phạm điều chặn 7. Các đơn vị mẫu khác nhau dùng chung tệp là hợp lệ (chỉ dò trùng trong một đơn vị).
4. **Báo cáo đang `TRA_LAI`** là báo cáo "đã từng gửi": vẫn giữ `khoaSoBaoCao` và vẫn được đem ra dò trùng số, trùng tệp với kỳ khác của đơn vị (18.3.4).
5. **Đơn vị không nhập số** (Cơ quan Mẫu D): không thêm báo cáo quý mẫu. Test tự động bảo đảm trường hợp này; hướng dẫn tự thử có một bài đi từ số liệu nền tới báo cáo quý của đơn vị này.
6. **Nhãn thêm ngoài bảng 18.6.1** (`ui-layout` đề xuất, Leader chốt): kỳ chưa lập báo cáo ghi "Chưa có báo cáo"; nút "Mở báo cáo"; ở hàng chờ: "Có khó khăn, vướng mắc", "Có đề xuất, kiến nghị". Khối số tự tính: tiêu đề "Số hệ thống tự tính", dòng nhỏ "Tự tính, không sửa".
7. **Nhãn "Đã khóa" của kỳ** dùng kiểu trung tính như nhãn "Khóa" của báo cáo (`GIAO-DIEN.md` 11.1), không dùng màu xanh "đạt" (`ui-layout` sửa ở lượt rà cuối đợt).
8. **"Ngày giả lập: dd/mm/yyyy"** hiện ngay trong dải "Số liệu minh họa" sẵn có của khung trang (đúng chỗ dải đang nằm); không thêm dải thứ hai.
9. **Nạp dữ liệu gốc đợt 3** (20 chỉ tiêu, bốn kỳ quý 2027, sáu ngưỡng): hàm `napDuLieuGocDot3(db)` ở `src/models/du-lieu-goc.ts` (`backend`), chỉ nạp phần còn trống. `scripts/cai-dat.ts` gọi trực tiếp; `core-lead` nối thêm ở khởi động dịch vụ và ở dịch vụ dữ liệu mẫu. `nap-du-lieu-mau.bat` ghi dòng `NGAY_GIA_LAP=2027-07-15` vào `.env` bản thử (18.3.7) là việc của `backend` ở giai đoạn C.
10. **Dữ liệu mẫu phải tự đúng quy tắc:** đơn vị mẫu có số liệu nền đã xác nhận thì mọi việc có hạn năm 2026 của đơn vị đó phải được khai đủ trong `mocks/viec-mau.json` (17.3.6). Không nới quy tắc nghiệp vụ để dữ liệu mẫu lọt.
11. **Sau giai đoạn B** (`core-lead` báo; Leader chốt):
    - **Chia việc kiểm tra giữa trình duyệt và máy chủ (sửa ghi chú cuối 18.5):** trình duyệt tự kiểm ngay khi gõ `C1` đến `C6`, `C8`, `W4` bằng hàm thuần của `src/core/bao-cao.ts`. `C7`, `W2`, `W3` và `chuaGuiDuocVi` lấy từ máy chủ sau mỗi lần lưu nháp (`W2` cần ngưỡng trong CSDL nên không tính ở trình duyệt). `W1` chỉ trả cho Ban (điểm 14).
    - **Số âm, số lẻ ở ô đếm, giá trị không phải số:** máy chủ từ chối ngay khi lưu nháp (`400`), không lưu. Trang báo lỗi ngay tại ô khi gõ và không gửi lệnh lưu khi còn ô sai dạng; nội dung đang gõ vẫn nằm trong bản nháp tự lưu.
    - **Lưu nháp là thay toàn bộ:** ô không gửi lên thành ô trống. Trang luôn gửi đủ mọi ô, mọi việc.
    - **Mở kỳ không theo thứ tự:** không chặn (đặc tả không cấm). Hộp hỏi khi bấm "Mở kỳ" có thêm dòng cảnh báo khi còn kỳ quý đứng trước chưa mở: "Quý II/2027 chưa mở. Mở quý III/2027 trước thì số tồn đầu quý III lấy từ quý gần nhất đã mở." Báo người dùng trong danh sách giả định.
    - **Đồng hồ giả lập:** phiên đăng nhập, tạm khóa, hạn mật khẩu tạm, phiếu giao, lô nhập theo giờ thật; nghiệp vụ, nhật ký, "đăng nhập cuối" theo giờ giả lập. Trạng thái dữ liệu mẫu trả `{ coDuLieuMau, ngayGiaLap: Ngay | null }`; giao diện đọc `ngayGiaLap`.
    - **Kỳ do phần nạp mẫu mở** được ghi ở `CauHinh` khóa `du_lieu_mau.ky_da_mo`; xóa dữ liệu mẫu chỉ trả các kỳ này về `CHUA_MO`. Trang cấu hình ngưỡng (đợt 6) chỉ liệt kê khóa `nguong.*`.
    - **Bản thử đã có dữ liệu mẫu của đợt 2:** phải "Xóa dữ liệu mẫu" rồi nạp lại để có báo cáo quý mẫu (`ops-docs` ghi vào hướng dẫn cập nhật).
    - **Thay tệp khi kho gần đầy:** tệp mới được tính dung lượng trước khi xóa tệp cũ; chấp nhận, câu báo `STORAGE_FULL` nói rõ "xóa tệp cũ trước rồi tải tệp mới".
12. **Sau giai đoạn C** (Leader chốt):
    - **Nút "Gửi Phòng 2 xác nhận"** theo đúng `GIAO-DIEN.md` 20.14 và cách của trang Số liệu nền: bị khóa kèm lý do trong nút khi còn lỗi chặn hoặc còn điều kiện chưa đạt; các liên kết "Đi tới …" trong khung kiểm tra đưa tới chỗ sai (`frontend` sửa; lời giao việc trước đó của Leader viết lệch, lấy theo `GIAO-DIEN.md`).
    - **Nhãn ô ý kiến trả lại** thống nhất một chữ cho việc, số liệu nền và báo cáo quý: "Ý kiến trả lại (bắt buộc khi trả lại)" (sửa dòng tương ứng ở bảng 18.6.1).
    - **Kỳ bị khóa giữa lúc đang nhập:** trang lưu ngay nội dung đang gõ vào bản nháp tự lưu rồi mới chuyển sang chỉ xem, và ghi: "Kỳ này đã khóa. Nội dung đang nhập dở được giữ lại; khi kỳ mở lại, mở báo cáo sẽ thấy lời mời khôi phục." (chỉ hiện câu thứ hai khi lưu nháp thành công).
    - **Ô "Lý do chưa có số liệu":** tối đa 500 ký tự ở cả thành phần hiển thị và máy chủ.
    - **`KhoiBaoCaoChiXem`:** `yKienTraLai` hiện thành khối "Ý kiến đã trả lại" (không dùng câu của hủy xác nhận); nút "Tải tệp về" cách dung lượng tệp theo thang khoảng cách (`ui-layout` sửa).
13. **Sau lượt chạy thử của Leader** (ngày giả lập 15/07/2027, ba bài thử trên trình duyệt, không còn điểm hỏng do hệ thống):
    - **`nap-du-lieu-mau.bat` khi đã có `.env`:** nếu tệp chưa có dòng bắt đầu bằng `NGAY_GIA_LAP=` thì tệp lệnh **tự thêm** dòng `NGAY_GIA_LAP=2027-07-15` vào cuối `.env` (xuống dòng trước khi thêm) và báo rõ đã thêm; không sửa dòng nào khác. Người dùng không phải tự mở `.env`. Lý do: bản thử đã dùng từ đợt 2 luôn có sẵn `.env`, thiếu ngày giả lập thì không thử được báo cáo quý. Ngày giả lập chỉ có hiệu lực khi còn dữ liệu mẫu (18.3), nên dòng này vô hại sau khi xóa dữ liệu mẫu (`backend` sửa; chưa thử được trên Windows thật).
    - **`W2` khi số quý này bằng 0:** quý trước từ 10 trở lên mà quý này bằng 0 vẫn là "giảm mạnh" (đúng 18.3.5: số lớn hơn từ ngưỡng tối thiểu, số quý trước khác 0). Ghi vào hướng dẫn dùng thử để người thử không ngạc nhiên.
    - **Câu báo sai dạng ở ô đếm:** ô đếm (ô kiểu `DEM` của báo cáo quý, ô "Số đơn còn tồn" của số liệu nền) báo "Số chưa đúng dạng. Ví dụ đúng: 1.234" (`CAU_SO_DEM_SAI`); ô tiền giữ "Ví dụ đúng: 1.234,5". Lý do: ô đếm không nhận số lẻ, ví dụ cũ làm người dùng gõ sai tiếp (`core-lead` đã sửa; `security-qa` sửa test ghim câu cũ).
    - **Danh sách chờ của Phòng 2 không trả `phienBan`:** lệnh xác nhận, trả lại, hủy xác nhận lấy `phienBan` từ màn chi tiết (`GET /api/don-vi/:id/bao-cao-quy/:kyId`). Giữ nguyên.
14. **Sau lượt kiểm toán thứ nhất của đợt 3** (`AUDIT.md` mục Đ3.2 đến Đ3.4; Leader chốt):
    - **D5-03, `W1` chỉ Ban thấy.** `W1` không được tính và không được trả cho tài khoản đơn vị ở bất kỳ phản hồi nào: `GET|PUT /api/bao-cao-quy/cua-toi/:kyId`, gắn và xóa tệp, `gui` (kể cả `details.canhBao` của 422), danh sách kỳ của đơn vị. Số cảnh báo trong hộp "Gửi Phòng 2 xác nhận?" vì thế không đếm `W1`. Phòng 2 và Lãnh đạo vẫn thấy `W1` ở danh sách chờ (`dauHieu`), ở màn chi tiết và ở Hồ sơ đơn vị. Đặc tả mục 9 chỉ yêu cầu "Phòng 2 thấy dấu hiệu"; hiện cho đơn vị thì đơn vị đổi số trong bản nháp và dò ra đúng tổng của các đơn vị cùng loại (kiểm toán đã đo). `W2`, `W3`, `W4` chỉ dựa trên dữ liệu của chính đơn vị nên vẫn hiện cho đơn vị. Sửa các dòng nói `W1` "lấy từ máy chủ sau mỗi lần lưu nháp" ở 18.5 và điểm 11: với đơn vị, máy chủ chỉ trả `C7`, `W2`, `W3`, `chuaGuiDuocVi`.
    - **D5-02:** khi thay tệp báo cáo mà kho của đơn vị không đủ chỗ, câu báo `STORAGE_FULL` là: "Dung lượng tệp của đơn vị không đủ để thay tệp. Bấm Xóa tệp để xóa tệp cũ trước rồi tải tệp mới lên." (`core-lead`; cách tính dung lượng giữ nguyên).
    - **D5-01:** số điện thoại mẫu theo 18.10 (mười chữ số bắt đầu bằng `000`).
    - **INFO-39:** hộp "Gửi số liệu nền?" của đơn vị không nhập số không nói tới "hai số" (`frontend`).
    - **INFO-40:** nạp dữ liệu mẫu khi còn dữ liệu mẫu cũ mà hỏng thì câu báo thêm: "Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa dữ liệu mẫu rồi nạp lại." (`core-lead`).
    - **INFO-41:** cảnh báo ngày giả lập lúc khởi động được in thêm một dòng chữ thường, không chỉ dòng JSON của log (`backend`).
    - **INFO-47:** lý do "chưa có số liệu" chỉ gồm khoảng trắng bị coi là chưa ghi lý do ngay ở phép kiểm thuần (`core-lead`).
    - **INFO-44, INFO-53, INFO-42, INFO-52, INFO-43:** ghi vào tài liệu và 18.7 (`ops-docs`, Leader). Các INFO còn lại: chấp nhận như kiểm toán đề nghị.
    - **D5-04, D5-05, D5-06:** `ops-docs` sửa theo bảng của kiểm toán; mỗi bản hướng dẫn thử mở đầu bằng lời dặn xóa và nạp lại dữ liệu mẫu nếu vừa làm bản kia.

---

## 19. ĐỢT 4: danh mục dự án tồn đọng và nhà, đất dôi dư; cảnh báo trùng; gộp

Căn cứ: đặc tả mục 7, mục 4 (phần 2 của số liệu nền), mục 5.3 (8 số đếm của danh mục), mục 10.1 (màn hình 7, 8, 9, 12), mục 12, mục 15 (đợt 4). Mọi quy ước ở mục 2 đến 18 giữ nguyên, trừ chỗ mục này nói khác. Gọi chung dự án và cơ sở nhà, đất là **mục**; trong mã dùng tên `taiSan`.

### 19.1. Phạm vi

1. Đơn vị khai từng dự án, từng cơ sở nhà, đất: thêm, sửa, đổi tình trạng, kèm minh chứng khi xong, bỏ mục khai nhầm.
2. Nhập hàng loạt từ Excel theo mẫu tải từ hệ thống, có bước xem trước.
3. Số liệu nền phần 2: mỗi loại phải có ít nhất một mục **hoặc** đơn vị đánh dấu "Đơn vị không có".
4. Ban xem toàn tỉnh theo xã, phường hoặc theo đơn vị phải xử lý; lọc tình trạng; xem lịch sử; xuất Excel.
5. Cảnh báo có thể trùng; Phòng 2 xem hai mục cạnh nhau rồi **gộp** hoặc **giữ riêng**; hủy gộp được.
6. Tám số đếm của đặc tả 5.3 (tổng số; chưa có phương án; đã có phương án; đã xử lý xong; riêng cho từng loại).

**Chưa làm ở đợt 4:** thanh tiến độ và khối dự án, nhà đất trên trang Tổng quan (đợt 5); xuất Word (đợt 5); chia cụm địa bàn (đặc tả mục 16).

**Đạt khi (đặc tả mục 15):** dự án nằm trên hai xã chỉ tính một lần trong tổng của tỉnh; gộp hai mục không mất lịch sử.

### 19.2. Mô hình dữ liệu thêm (migration mới `dot_4`, không sửa migration cũ)

```prisma
enum LoaiTaiSan      { NHA_DAT  DU_AN }
enum PhuongAnXuLy    { CHUA_CO  CHUYEN_CONG_NANG  DIEU_CHUYEN  DAU_GIA_THANH_LY  KHAC }
enum TinhTrangTaiSan { CHUA_CO_PHUONG_AN  DA_CO_PHUONG_AN  DA_XU_LY_XONG }
enum HanhDongTaiSan  { TAO  SUA  DOI_TINH_TRANG  BO  KHOI_PHUC  GOP  HUY_GOP  GIU_RIENG  BO_GIU_RIENG }

model MucTaiSan {                      // bảng muc_tai_san
  id            Int      @id @default(autoincrement())
  ma            String   @unique       // "ND-0001", "DA-0001" (19.3.3)
  loai          LoaiTaiSan             // không đổi được sau khi tạo
  ten           String                 // 1 đến 300
  tenSoSanh     String                 // tên đã chuẩn hóa để dò trùng (19.3.6)
  donViId       Int                    // đơn vị phải xử lý = đơn vị khai; không đổi được
  hienTrang     String                 // 1 đến 1.000
  phuongAn      PhuongAnXuLy
  phuongAnKhac  String?                // bắt buộc khi KHAC; ≤ 300
  hanXuLy       String?                // yyyy-mm-dd
  ngayXuLyXong  String?                // yyyy-mm-dd
  tinhTrang     TinhTrangTaiSan        // lưu để lọc; luôn bằng kết quả hàm thuần tinhTrangTaiSan()
  boLuc         DateTime?              // khác null = mục khai nhầm đã bỏ (ẩn, không xóa)
  boBoiId       Int?
  lyDoBo        String?                // ≤ 500
  gopVaoId      Int?                   // khác null = đã gộp vào mục khác
  gopLuc        DateTime?
  gopBoiId      Int?
  diaBanThemKhiGop Json?               // ở mục GIỮ LẠI: { "<id mục gộp vào>": [id địa bàn đã thêm] }, để hủy gộp trả lại đúng
  laMau         Boolean  @default(false)
  phienBan      Int      @default(0)
  taoLuc        DateTime @default(now())
  taoBoiId      Int
  capNhatLuc    DateTime @updatedAt
  @@index([donViId]) @@index([loai, tinhTrang]) @@index([gopVaoId])
  @@map("muc_tai_san")
}

model MucTaiSanDiaBan {                // bảng muc_tai_san_dia_ban
  mucTaiSanId Int
  diaBanId    Int                      // DonVi loại XA_PHUONG
  @@id([mucTaiSanId, diaBanId])
  @@index([diaBanId])
  @@map("muc_tai_san_dia_ban")
}

model LichSuTaiSan {                   // bảng lich_su_tai_san; chỉ thêm
  id           Int      @id @default(autoincrement())
  mucTaiSanId  Int
  luc          DateTime
  taiKhoanId   Int
  tenNguoiLuc  String                  // tên hiển thị của tài khoản tại lúc đổi (tên đơn vị, hoặc tên cán bộ Phòng 2)
  hanhDong     HanhDongTaiSan
  tuTinhTrang  TinhTrangTaiSan?
  denTinhTrang TinhTrangTaiSan?
  lienQuanId   Int?                    // mục kia trong GOP, HUY_GOP, GIU_RIENG, BO_GIU_RIENG
  ghiChu       String?                 // lý do bỏ, lý do hủy gộp, "Nhập từ Excel"; ≤ 500
  @@index([mucTaiSanId, luc])
  @@map("lich_su_tai_san")
}

model CapGiuRieng {                    // bảng cap_giu_rieng: cặp Phòng 2 đã xem và quyết định giữ riêng
  mucNhoId Int                         // id nhỏ hơn
  mucLonId Int
  luc      DateTime
  boiId    Int
  @@id([mucNhoId, mucLonId])
  @@map("cap_giu_rieng")
}

model KhaiKhongCo {                    // bảng khai_khong_co: có dòng = đơn vị đã đánh dấu "Đơn vị không có" cho loại đó
  donViId Int
  loai    LoaiTaiSan
  luc     DateTime
  boiId   Int
  @@id([donViId, loai])
  @@map("khai_khong_co")
}
```

- Quan hệ (`@relation`) do `backend` khai đủ; mọi khóa ngoại `onDelete: Restrict`, trừ `MucTaiSanDiaBan` và `LichSuTaiSan` theo mục (`Cascade`, chỉ để lệnh xóa dữ liệu mẫu xóa gọn; không có đường API nào xóa một `MucTaiSan`).
- `MinhChung` thêm `mucTaiSanId Int?` (quan hệ tới `MucTaiSan`, `Restrict`, có chỉ mục). Đúng một trong `viecDonViId`, `mucTaiSanId` khác null: kiểm ở service và bằng `CHECK` trong migration.
- `LoNhap` thêm `loai String @default("DON_VI")` (`DON_VI` | `TAI_SAN`) và `donViId Int?` (lô nhập mục của đơn vị nào).
- `Tep` không đổi: tệp minh chứng của mục dùng chung kho, chung hạn mức, chung kiểm phạm vi theo `donViId`.
- Lịch sử chỉ thêm: không có hàm kho, hàm dịch vụ hay đường API nào sửa, xóa `LichSuTaiSan`. Riêng lệnh xóa dữ liệu mẫu xóa mục mẫu kèm lịch sử, địa bàn, minh chứng, tệp của chúng. Không đặt trigger SQL (khác `nhat_ky`), vì lịch sử có khóa ngoại tới mục.

### 19.3. Quy tắc nghiệp vụ

**19.3.1. Ai khai.** Quyền `tai_san.cua_minh` (chỉ `DON_VI`, mọi loại đơn vị, kể cả đơn vị không `nhapSo` và đơn vị của Ban). Đơn vị phải xử lý luôn là đơn vị của tài khoản; không có trường nào để chọn. Đơn vị không thấy mục của đơn vị khác, kể cả mục nằm trên địa bàn mình (`404`).

**19.3.2. Địa bàn.**
- Đơn vị loại `XA_PHUONG`: máy chủ tự điền chính đơn vị đó; thân yêu cầu có gửi `diaBanIds` khác thì `400`.
- Đơn vị loại khác: chọn trong danh sách đơn vị loại `XA_PHUONG` (không gõ tay). Nhà, đất: đúng một. Dự án: từ 1 đến 30, không trùng.
- Danh sách để chọn: `GET /api/dia-ban` trả `{ id, ten }` của mọi đơn vị `XA_PHUONG`, sắp theo tên; không trả gì khác.

**19.3.3. Mã.** `ND-` (nhà, đất) hoặc `DA-` (dự án) + số thứ tự ít nhất 4 chữ số (`ND-0001`, `DA-10000`). Cấp trong giao dịch tạo, tăng dần theo từng loại trên toàn hệ thống, không dùng lại kể cả khi mục bị bỏ. Hai lệnh tạo cùng lúc không được trùng mã (ràng buộc `@unique` + thử lại trong giao dịch).

**19.3.4. Tình trạng** (hàm thuần `tinhTrangTaiSan()` trong `src/core/tai-san.ts`, dùng chung cho máy chủ và trình duyệt):

| Tình trạng | Nhãn | Điều kiện | Ràng buộc khi lưu |
|---|---|---|---|
| `CHUA_CO_PHUONG_AN` | Chưa có phương án | `phuongAn = CHUA_CO` | không có `hanXuLy`, không có `ngayXuLyXong`, không có `phuongAnKhac` |
| `DA_CO_PHUONG_AN` | Đã có phương án | `phuongAn ≠ CHUA_CO`, chưa có `ngayXuLyXong` | bắt buộc `hanXuLy`; `phuongAnKhac` bắt buộc khi `KHAC` |
| `DA_XU_LY_XONG` | Đã xử lý xong | có `ngayXuLyXong` | `phuongAn ≠ CHUA_CO`; có `hanXuLy`; `ngayXuLyXong ≤ homNay`; **ít nhất một minh chứng** |

- Nhãn phương án: Chưa có phương án / Chuyển công năng / Điều chuyển / Đấu giá, thanh lý / Phương án khác.
- Dấu hiệu tự tính, không chọn tay: **Quá hạn xử lý** = `DA_CO_PHUONG_AN` và `homNay > hanXuLy` (`homNay` lấy từ đồng hồ của hệ thống, 18.3.7). Không thêm dấu hiệu nào khác.
- `hanXuLy`, `ngayXuLyXong`: ngày lịch hợp lệ từ 2000-01-01 đến 2100-12-31.
- Minh chứng của mục: ba loại như 17.3.4 (văn bản; tệp PDF; "Gửi theo đường văn bản mật"), cùng kho tệp, cùng hạn mức, cùng câu cảnh báo mục 12; tối đa 10 minh chứng một mục. Thêm, xóa được khi mục chưa bỏ, chưa bị gộp. Không xóa được minh chứng cuối cùng của mục đang `DA_XU_LY_XONG` (`409`: "Mục đã xử lý xong phải còn ít nhất một minh chứng. Thêm minh chứng khác trước khi xóa, hoặc bỏ ngày xử lý xong.").
- Trình tự đánh dấu xong: thêm minh chứng trước (mục đang `DA_CO_PHUONG_AN`), rồi lưu `ngayXuLyXong`. Lưu ngày xong khi chưa có minh chứng → `422`: "Mục đã xử lý xong phải có ít nhất một minh chứng."
- Đơn vị sửa được mọi trường (trừ `loai`, mã, đơn vị) của mục mình bất cứ lúc nào, không phụ thuộc kỳ báo cáo, không qua bước Phòng 2 xác nhận (giả định 1 ở 19.7). **Mỗi lần tình trạng đổi** ghi một dòng `DOI_TINH_TRANG` (ngày, người, từ, đến); lần lưu không đổi tình trạng ghi `SUA`; lưu mà không đổi gì thì không ghi. Khóa lạc quan `phienBan` → `409 CONFLICT`.
- **Bỏ mục khai nhầm:** lý do bắt buộc (1 đến 500); mục ẩn khỏi danh sách và mọi số đếm, không xóa; khôi phục được. Không bỏ được mục đang là nơi nhận gộp hoặc đã bị gộp (`409`). Ban xem được mục đã bỏ qua bộ lọc "Đã bỏ".
- Mục đã bị gộp (`gopVaoId` khác null): đơn vị khai chỉ xem, không sửa, không bỏ (`409`).

**19.3.5. "Đơn vị không có" và số liệu nền phần 2** (sửa 17.3.6).
- Tình trạng khai của một đơn vị với mỗi loại: `CO_MUC` (có ít nhất một mục chưa bỏ, kể cả mục đã bị gộp vào mục của đơn vị khác); `KHONG_CO` (có dòng `KhaiKhongCo`); `CHUA_KHAI` (không có gì). `CHUA_KHAI` là **chưa có số liệu**, khác với 0.
- Đánh dấu "Đơn vị không có": chỉ khi đơn vị không có mục chưa bỏ nào của loại đó (`409`: "Đơn vị đang có 2 mục loại này. Bỏ các mục khai nhầm trước khi đánh dấu không có."). Bỏ đánh dấu được bất cứ lúc nào. Thêm mục đầu tiên của một loại (kể cả qua Excel, kể cả khôi phục mục đã bỏ) thì dòng `KhaiKhongCo` của loại đó bị xóa trong cùng giao dịch.
- **Gửi số liệu nền** thêm điều kiện (d): cả hai loại đều khác `CHUA_KHAI`. Thiếu → thêm vào `thieu`: "Chưa khai nhà, đất dôi dư: thêm mục hoặc đánh dấu Đơn vị không có." và câu tương tự cho "dự án, công trình tồn đọng". Áp dụng cho mọi đơn vị.
- Số liệu nền đã `DA_GUI`, `DA_XAC_NHAN` từ trước khi có phần này: giữ nguyên trạng thái, không bắt gửi lại; trang hiện phần 2 theo tình trạng khai hiện tại.
- Sau khi số liệu nền đã gửi hoặc đã xác nhận, đơn vị vẫn thêm, sửa mục và đổi dấu "không có" được (danh mục là sổ sống).

**19.3.6. Đếm (8 số của đặc tả 5.3)** (hàm thuần `demTaiSan()`).
- Cho từng loại: tổng số; chưa có phương án; đã có phương án; đã xử lý xong. Chỉ đếm mục **chưa bỏ và chưa bị gộp**. Kèm số mục quá hạn xử lý (nằm trong "đã có phương án").
- **Một mục đếm đúng một lần trong tổng của tỉnh dù nằm trên bao nhiêu xã.** Tổng của tỉnh đếm trên tập mục, không bao giờ bằng cách cộng các xã.
- Xem **theo xã, phường**: mục có mặt ở từng xã của nó, số của từng xã đếm mục có địa bàn đó. Trang ghi: "Dự án nằm trên nhiều xã hiện ở từng xã nhưng chỉ tính một lần trong tổng của tỉnh."
- Xem **theo đơn vị phải xử lý**: mỗi mục ở đúng một đơn vị.
- Kèm tình hình khai: số đơn vị `CO_MUC`, `KHONG_CO`, `CHUA_KHAI` của từng loại; trang ghi "Tính trên N đơn vị đã khai; M đơn vị chưa khai." Đơn vị chưa khai hiện "–", không hiện 0.
- Không xếp hạng: mọi danh sách sắp theo loại đơn vị rồi tên (hoặc tên xã, phường), trong một nhóm thì theo mã. Không có nút sắp theo số lượng.

**19.3.7. Cảnh báo có thể trùng** (hàm thuần `timCapCoTheTrung()` và `tenGanGiong()` trong `src/core/tai-san.ts`).
- `tenSoSanh` = tên sau `boDau`, chữ thường, thay mọi ký tự không phải chữ, số bằng dấu cách, gộp dấu cách, cắt hai đầu.
- Hai mục là **cặp có thể trùng** khi: cùng loại; cả hai chưa bỏ, chưa bị gộp; có ít nhất một địa bàn chung; tên gần giống; cặp không nằm trong `CapGiuRieng`.
- "Tên gần giống" (một trong ba): `tenSoSanh` bằng nhau; một tên chứa trọn tên kia và tên ngắn hơn dài từ 8 ký tự; khoảng cách sửa (Levenshtein) không quá 20% độ dài tên dài hơn và tên ngắn hơn dài từ 8 ký tự.
- Tính mỗi lần đọc, theo từng nhóm (loại, địa bàn), không lưu. Giới hạn an toàn: nhóm quá 500 mục thì chỉ so tên bằng nhau và chứa trọn.
- **Ai thấy:** cặp giữa hai đơn vị khác nhau chỉ Ban thấy (`du_lieu.xem_tat_ca`). Đơn vị chỉ được nhắc về cặp **trong chính các mục của mình** (khi thêm, sửa, khi xem trước tệp Excel): "Tên này gần giống mục ND-0003 đơn vị đã khai. Kiểm tra để không khai hai lần." Phản hồi cho đơn vị không bao giờ phụ thuộc vào mục của đơn vị khác (bài học D5-03 của đợt 3).

**19.3.8. Gộp, giữ riêng** (quyền `tham_dinh.thuc_hien`; Lãnh đạo, Quản trị không gộp).
- **Gộp** `{ giuId, gopId }`: hai mục khác nhau, cùng loại, cả hai chưa bỏ, chưa bị gộp. Nhà, đất: hai mục phải cùng địa bàn. Kết quả trong một giao dịch: `gop.gopVaoId = giu.id`, `gopLuc`, `gopBoiId`; địa bàn của `giu` thành hợp của hai mục, các địa bàn mới thêm ghi vào `giu.diaBanThemKhiGop[gop.id]` (dự án sau gộp vượt 30 địa bàn thì `409`); mọi trường khác của `giu` và **mọi trường của `gop` giữ nguyên**; không dòng nào bị xóa. Ghi lịch sử `GOP` ở **cả hai** mục (có `lienQuanId`). Tăng `phienBan` cả hai.
- Sau gộp: `gop` ra khỏi danh sách và số đếm. Trang chi tiết của `giu` có khối "Mục đã gộp vào đây" cho từng mục gộp: mã, tên, đơn vị khai, đủ nội dung, minh chứng và **toàn bộ lịch sử** của mục đó. Đơn vị đã khai `gop` vẫn thấy mục của mình, chỉ xem, có dòng "Phòng 2 đã gộp mục này vào DA-0002." (không nêu tên đơn vị kia nếu khác đơn vị; không cho mở mục kia nếu không phải của mình).
- **Hủy gộp** `{ lyDo }` (bắt buộc, 1 đến 500): `gopVaoId` về null; địa bàn của `giu` bỏ đúng các địa bàn đã ghi ở `diaBanThemKhiGop[gop.id]` mà không mục nào khác còn cần (không thuộc địa bàn gốc và không do mục gộp khác thêm); ghi `HUY_GOP` ở cả hai.
- **Giữ riêng** `{ aId, bId }`: ghi `CapGiuRieng` và lịch sử `GIU_RIENG` ở cả hai; cặp thôi bị cảnh báo. Bỏ quyết định này được (`BO_GIU_RIENG`), cặp lại bị cảnh báo nếu còn đủ điều kiện.
- Không gộp dây chuyền: mục đã là nơi nhận gộp vẫn nhận thêm được; mục đã bị gộp thì không gộp tiếp và không nhận gộp (`409`).
- Gộp được cả hai mục không nằm trong danh sách "có thể trùng" (Phòng 2 tự chọn từ màn so sánh), miễn đủ điều kiện ở trên.

**19.3.9. Nhập hàng loạt từ Excel** (đơn vị; dùng lại cơ chế mục 6.5: luồng phụ đọc tệp, giới hạn kích thước, hai bước xem trước rồi thực hiện, lô hết hạn sau 30 phút, `LoNhap.loai = TAI_SAN`).
- Tệp mẫu: `GET /api/tai-san-cua-toi/tep-mau` (`.xlsx`, sinh bằng `write-excel-file`; chuyển gói này sang `dependencies`). Trang "Danh mục": dòng tiêu đề và hai dòng ví dụ có chữ "(ví dụ, xóa dòng này)" ở cột Tên; trang "Hướng dẫn": cách ghi từng cột và các giá trị hợp lệ; với đơn vị không phải xã, phường thêm trang "Xã, phường" liệt kê tên để chép.
- Cột: "Loại" (Nhà, đất dôi dư | Dự án, công trình tồn đọng); "Tên"; "Địa bàn (xã, phường)" (đơn vị xã, phường: để trống hoặc ghi đúng tên mình; đơn vị khác: tên xã, phường, nhiều tên ngăn bằng dấu chấm phẩy, khớp tên trong hệ thống sau chuẩn hóa như mục 6.1); "Hiện trạng, nguyên nhân"; "Phương án xử lý" (năm nhãn ở 19.3.4, so không phân biệt hoa thường, dấu cách thừa); "Phương án khác (ghi rõ)"; "Hạn xử lý xong" (`dd/mm/yyyy` hoặc ô ngày của Excel).
- **Không nhập được mục đã xử lý xong qua Excel** (vì cần minh chứng): nhập ở tình trạng đã có phương án rồi cập nhật từng mục.
- Tối đa 500 dòng một tệp. Dòng còn chữ "(ví dụ, xóa dòng này)" bị bỏ qua và báo số dòng đã bỏ qua. Trạng thái dòng: `SE_TAO`; `LOI` (nêu rõ cột nào sai gì, ví dụ: "Dòng 7, cột Hạn xử lý xong: ngày 31/02/2027 không có."); ghi chú "Có thể trùng" (trong tệp, hoặc với mục đã khai của chính đơn vị; không chặn). Còn dòng `LOI` thì không thực hiện được. Thực hiện trong một giao dịch; mỗi mục có dòng lịch sử `TAO` với ghi chú "Nhập từ Excel".
- Ô bắt đầu bằng `=`, `+`, `-`, `@` vẫn chỉ là chữ, không tính công thức (như đợt 1).

**19.3.10. Xuất Excel danh mục** (quyền `du_lieu.xem_tat_ca`; `GET /api/tai-san/xuat-excel`, theo bộ lọc đang chọn, tối đa 20.000 dòng).
- Cột: Mã; Loại; Tên; Địa bàn (nhiều xã ngăn bằng dấu chấm phẩy); Đơn vị phải xử lý; Hiện trạng, nguyên nhân; Phương án xử lý; Hạn xử lý xong; Ngày xử lý xong; Tình trạng; Quá hạn xử lý (Có / để trống).
- **Mỗi mục đúng một dòng** dù nằm trên nhiều xã (để tổng trong tệp bằng tổng trên trang). Sắp theo loại, loại đơn vị, tên đơn vị, mã. Mọi ô chữ ghi dạng chuỗi (không bao giờ là công thức). Dòng đầu ghi "Số liệu minh họa" khi còn dữ liệu mẫu. Tên tệp `danh-muc-du-an-nha-dat-yyyy-mm-dd.xlsx`. Ghi nhật ký `tai_san.xuat_excel`.

**19.3.11. Nhật ký hệ thống thêm:** `tai_san.gop`, `tai_san.huy_gop`, `tai_san.giu_rieng`, `tai_san.bo_giu_rieng`, `tai_san.nhap_excel` (số mục), `tai_san.xuat_excel`. Chi tiết chỉ gồm mã mục, mã đơn vị, số lượng; **không chép tên mục, hiện trạng**. Thêm, sửa, bỏ từng mục đã có `LichSuTaiSan`, không ghi vào nhật ký hệ thống. Nhãn tiếng Việt cho các hành động này do `core-lead` thêm vào bảng nhãn.

### 19.4. Quyền hạn thêm (bổ sung bảng mục 4)

| Quyền hạn | DON_VI | THAM_DINH | LANH_DAO | QUAN_TRI |
|---|---|---|---|---|
| `tai_san.cua_minh` | có | không | không | không |

Xem toàn tỉnh dùng `du_lieu.xem_tat_ca` (Thẩm định, Lãnh đạo; **Quản trị không xem được danh mục dự án, nhà đất**, như 17.4). Gộp, hủy gộp, giữ riêng dùng `tham_dinh.thuc_hien`. `GET /api/dia-ban` cho mọi tài khoản có `tai_san.cua_minh` hoặc `du_lieu.xem_tat_ca`.

### 19.5. API thêm

| Phương thức và đường dẫn | Quyền | Ghi chú |
|---|---|---|
| `GET /api/dia-ban` | đã đăng nhập, có `tai_san.cua_minh` hoặc `du_lieu.xem_tat_ca` | 19.3.2 |
| `GET /api/tai-san-cua-toi` | `tai_san.cua_minh` | `{ nhaDat: { tinhTrangKhai, dem, muc[] }, duAn: {...}, homNay }`; `muc[]` gồm cả mục đã bị gộp (đánh dấu `daGop`); `?daBo=true` để xem mục đã bỏ |
| `POST /api/tai-san-cua-toi` | như trên | tạo; trả mục và `coTheTrung[]` (chỉ trong mục của mình) |
| `GET /api/tai-san-cua-toi/:id` | như trên | kèm địa bàn, minh chứng, lịch sử; mục của đơn vị khác → `404` |
| `PUT /api/tai-san-cua-toi/:id` | như trên | `phienBan` bắt buộc |
| `POST /api/tai-san-cua-toi/:id/bo` `{ phienBan, lyDo }`; `POST .../:id/khoi-phuc` `{ phienBan }` | như trên | |
| `POST /api/tai-san-cua-toi/:id/minh-chung` (văn bản, văn bản mật); `PUT /api/tai-san-cua-toi/:id/minh-chung/tep` (PDF thô, tiêu đề như 17.5); `DELETE /api/tai-san-cua-toi/:id/minh-chung/:minhChungId` | như trên | tải tệp về vẫn qua `GET /api/tep/:id` |
| `PUT /api/tai-san-cua-toi/khong-co` `{ loai, khongCo: boolean }` | như trên | 19.3.5 |
| `GET /api/tai-san-cua-toi/tep-mau`; `POST /api/tai-san-cua-toi/nhap/xem-truoc` (tệp thô như mục 7 đợt 1); `GET /api/tai-san-cua-toi/nhap/:loId` (đọc lại lô đang xem trước); `POST /api/tai-san-cua-toi/nhap/:loId/thuc-hien`; `DELETE /api/tai-san-cua-toi/nhap/:loId` | như trên | 19.3.9; lô của tài khoản khác → `404` |
| `GET /api/tai-san` | `du_lieu.xem_tat_ca` | lọc: `loai`, `tinhTrang`, `quaHan`, `diaBanId`, `donViId`, `loaiDonVi`, `tuKhoa` (có dấu, không dấu), `trangThaiMuc=dang-tinh|da-bo|da-gop` (mặc định `dang-tinh`); `xemTheo=dia-ban|don-vi`; phân trang |
| `GET /api/tai-san/dem` | như trên | 8 số, số quá hạn, tình hình khai (19.3.6) |
| `GET /api/tai-san/co-the-trung` | như trên | các cặp, mỗi cặp hai bản tóm tắt |
| `GET /api/tai-san/:id` | như trên | chi tiết, minh chứng, lịch sử, các mục đã gộp vào (đủ nội dung và lịch sử), cặp có thể trùng của mục này |
| `GET /api/tai-san/xuat-excel` | như trên | 19.3.10 |
| `GET /api/don-vi/:id/tai-san` | như trên | cho Hồ sơ đơn vị: tình trạng khai hai loại, 8 số của đơn vị, danh sách mục |
| `POST /api/tham-dinh/tai-san/gop` `{ giuId, gopId, phienBanGiu, phienBanGop }` | `tham_dinh.thuc_hien` | 19.3.8 |
| `POST /api/tham-dinh/tai-san/:id/huy-gop` `{ phienBan, lyDo }` | như trên | `:id` là mục đã bị gộp |
| `POST /api/tham-dinh/tai-san/giu-rieng` `{ aId, bId }`; `DELETE /api/tham-dinh/tai-san/giu-rieng` `{ aId, bId }` | như trên | |

- `GET /api/so-lieu-nen/cua-toi` và các phản hồi số liệu nền cho Ban thêm `phan2: { nhaDat: { tinhTrangKhai, soMuc }, duAn: {...} }`.
- Mã lỗi, khuôn `{data}` / `{error}`, zod strict, CSRF, giới hạn tần suất: như các đợt trước. Kiểu dữ liệu dùng chung do `backend` thêm vào tệp kiểu hiện có; tên trường tiếng Việt không dấu như ở mô hình.

### 19.6. Trang (chữ do Leader chốt; `ui-layout` và `frontend` dùng đúng chữ này)

| Đường dẫn | Trang | Ai |
|---|---|---|
| `/du-an-nha-dat-cua-don-vi` | **Dự án, nhà đất của đơn vị** | `DON_VI` |
| `/du-an-nha-dat-cua-don-vi/them?loai=`, `/du-an-nha-dat-cua-don-vi/:id` | Biểu một mục | `DON_VI` |
| `/du-an-nha-dat-cua-don-vi/nhap-excel` | **Nhập từ Excel** (tải mẫu, chọn tệp, xem trước, thực hiện) | `DON_VI` |
| `/so-lieu-nen` | Phần 2 thay khối chữ tạm bằng tóm tắt danh mục | `DON_VI` |
| `/du-an-nha-dat` | **Dự án, nhà đất toàn tỉnh** | `du_lieu.xem_tat_ca` |
| `/du-an-nha-dat/:id` | Chi tiết một mục | `du_lieu.xem_tat_ca` |
| `/du-an-nha-dat/so-sanh?a=&b=` | **So sánh hai mục** | `du_lieu.xem_tat_ca` xem; chỉ `THAM_DINH` có nút |
| `/don-vi/:id` | Hồ sơ đơn vị thêm khối "Dự án, nhà đất" | `du_lieu.xem_tat_ca` |
| `/cho-xac-nhan` (thẻ Số liệu nền) | chi tiết số liệu nền hiện phần 2 | `THAM_DINH` |

Mục trên thanh: `DON_VI` thêm "Dự án, nhà đất" (sau "Số liệu nền"); `THAM_DINH`, `LANH_DAO` thêm "Dự án, nhà đất" (sau "Hồ sơ đơn vị").

**19.6.1. Trang của đơn vị.**
- Hai khối: "Nhà, đất dôi dư" và "Dự án, công trình tồn đọng". Mỗi khối: bốn số (Tổng số; Chưa có phương án; Đã có phương án; Đã xử lý xong), danh sách mục (mã, tên, địa bàn, nhãn tình trạng, nhãn "Quá hạn xử lý", hạn), nút **Thêm mục**.
- Khối chưa có mục nào: câu "Chưa khai. Thêm mục, hoặc đánh dấu ô dưới đây nếu đơn vị không có." và ô chọn **Đơn vị không có nhà, đất dôi dư** / **Đơn vị không có dự án, công trình tồn đọng**. Đã đánh dấu thì hiện "Đơn vị đã khai: không có." kèm ô chọn để bỏ dấu.
- Đầu trang: nút **Nhập từ Excel**; liên kết "Xem mục đã bỏ (n)" khi có.
- Mục đã bị gộp: nằm cuối khối, nhãn "Đã gộp", dòng "Phòng 2 đã gộp mục này vào DA-0002."
- **Biểu một mục:** các ô theo đúng tên trường của đặc tả mục 7: Loại (chỉ chọn khi thêm); Tên; Địa bàn (xã, phường); Đơn vị phải xử lý (chỉ đọc); Hiện trạng, nguyên nhân (đếm ký tự 0/1.000); Phương án xử lý; Phương án khác (ghi rõ); Hạn xử lý xong; Ngày xử lý xong; Minh chứng. Câu cảnh báo mục 12 nguyên văn cạnh ô Hiện trạng và cạnh nút tải tệp. Nút **Lưu**; **Bỏ mục này** (hộp "Bỏ mục này?", ô "Lý do bỏ (bắt buộc)", câu "Mục bị ẩn khỏi danh sách và không được tính. Khôi phục được."); **Khôi phục**. Khối **Lịch sử** (ngày giờ, người, việc đã làm, từ tình trạng nào sang tình trạng nào, ghi chú). Câu nhắc trùng của 19.3.7 hiện sau khi lưu, không chặn.
- Kiểm tra ngay khi gõ bằng hàm của `src/core/tai-san.ts`; câu báo nói rõ sai ở đâu ("Đã có phương án thì phải ghi hạn xử lý xong.", "Chọn Phương án khác thì phải ghi rõ phương án.", "Ngày xử lý xong không được sau hôm nay (15/07/2027).").
- **Nhập từ Excel:** bước 1 "Tải tệp mẫu"; bước 2 chọn tệp `.xlsx` (tối đa 5 MB); bước 3 bảng xem trước (dòng, loại, tên, địa bàn, phương án, hạn, kết quả: "Sẽ thêm" / "Lỗi: ..." / "Có thể trùng với ..."), tóm tắt "Sẽ thêm 12 mục. 2 dòng lỗi, phải sửa tệp rồi tải lại."; nút **Thêm 12 mục vào danh mục** (mờ, có lý do ngay trong nút khi còn lỗi, theo `GIAO-DIEN.md` 20.14); sau khi xong: "Đã thêm 12 mục."

**19.6.2. Số liệu nền, phần 2** (đơn vị và Phòng 2): tiêu đề "Phần 2. Danh mục dự án tồn đọng và nhà, đất dôi dư"; mỗi loại một dòng: "Nhà, đất dôi dư: 3 mục" / "Đơn vị không có" / "Chưa khai"; với đơn vị có liên kết "Mở Dự án, nhà đất của đơn vị". Khối "Kiểm tra trước khi gửi" thêm hai mục theo 19.3.5.

**19.6.3. Dự án, nhà đất toàn tỉnh.**
- Hai nhóm bốn số (nhà, đất; dự án), mỗi số bấm được để lọc danh sách; dòng "Tính trên N đơn vị đã khai; M đơn vị chưa khai." (bấm M để xem danh sách đơn vị chưa khai).
- Nút chuyển **Theo xã, phường** / **Theo đơn vị phải xử lý**; ở chế độ theo xã, phường có câu ghi chú của 19.3.6.
- Bộ lọc: Loại; Tình trạng; Quá hạn xử lý; Xã, phường; Đơn vị phải xử lý; Loại đơn vị; ô tìm theo tên hoặc mã; "Mục đang tính / Đã bỏ / Đã gộp".
- Thẻ **Có thể trùng (n)**: danh sách cặp, mỗi cặp nút **So sánh**.
- Nút **Xuất Excel** (xuất theo bộ lọc đang chọn).
- **Chi tiết một mục:** đủ trường, minh chứng (tải tệp qua kiểm quyền), Lịch sử, khối "Mục đã gộp vào đây", khối "Có thể trùng với" (nút So sánh). Mục đã bị gộp: dòng "Đã gộp vào DA-0002" (liên kết) và, với `THAM_DINH`, nút **Hủy gộp** (hộp "Hủy gộp?", ô "Lý do hủy gộp (bắt buộc)").
- **So sánh hai mục:** hai cột cạnh nhau, từng trường một hàng, trường khác nhau được đánh dấu bằng chữ "Khác" (không chỉ bằng màu); minh chứng và lịch sử của từng mục. Với `THAM_DINH`: nhóm chọn "Giữ mục nào?" (hai lựa chọn ghi mã và tên), nút **Gộp hai mục** (hộp "Gộp hai mục?": "Mục DA-0007 sẽ gộp vào DA-0002. Không mục nào bị xóa; lịch sử của cả hai được giữ. Hủy gộp được."), nút **Giữ riêng** (hộp "Giữ riêng hai mục?": "Hai mục sẽ không còn bị cảnh báo có thể trùng."). Không đủ điều kiện gộp thì nút mờ, lý do ghi ngay trong nút.
- Mọi trang của Ban có dải "Số liệu minh họa" khi còn dữ liệu mẫu; không cột thứ hạng, không sắp theo số lượng.

**19.6.4. Hồ sơ đơn vị:** khối "Dự án, nhà đất": tình trạng khai hai loại, bốn số mỗi loại, danh sách mục (liên kết tới chi tiết).

### 19.7. Giả định của đợt 4 (báo người dùng)

1. Danh mục là sổ sống: đơn vị khai là được tính ngay, không qua bước Phòng 2 xác nhận từng mục; Phòng 2 chỉ gộp mục trùng. Đặc tả mục 7 không nêu bước xác nhận cho từng mục. Trang toàn tỉnh luôn ghi đang tính trên bao nhiêu đơn vị đã khai.
2. Đơn vị không có dự án, nhà đất thì phải đánh dấu "Đơn vị không có" cho từng loại; không đánh dấu là chưa có số liệu. Thiếu thì chưa gửi được số liệu nền.
3. Đơn vị không thấy mục của đơn vị khác, kể cả mục nằm trên địa bàn mình; cảnh báo trùng giữa hai đơn vị chỉ Ban thấy.
4. Khi gộp: giữ nguyên mục được chọn, mục kia chuyển thành "đã gộp" (không xóa, không sửa); địa bàn lấy hợp của hai mục; hủy gộp được.
5. Nhà, đất thuộc đúng một xã, phường; dự án từ 1 đến 30 xã, phường.
6. Không nhập được mục "đã xử lý xong" qua Excel.
7. Mục khai nhầm thì "bỏ" (ẩn, có lý do, khôi phục được), không xóa hẳn.
8. Quy tắc "tên gần giống" do Leader đặt (19.3.7); chỉ là cảnh báo, người quyết định là Phòng 2.
9. Mã mục đánh số chung toàn tỉnh theo từng loại (đặc tả cho ví dụ `ND-0001`), nên đơn vị nhìn mã có thể ước lượng tổng số mục đã khai trong tỉnh. Chấp nhận: chỉ là số đếm.
10. Mọi đơn vị có tài khoản đều khai phần này, kể cả đơn vị không nhập 12 số chung.
11. Số liệu nền đã gửi hoặc đã xác nhận trước khi có phần 2 thì không phải gửi lại.

### 19.8. Bảo mật thêm (`security-qa` kiểm thêm, ngoài mục 9, 17.7, 18.8)

1. **Phạm vi:** đơn vị A không đọc, sửa, bỏ, thêm minh chứng, tải tệp minh chứng của mục thuộc đơn vị B, kể cả khi mục nằm trên địa bàn của A, kể cả mục đã gộp vào mục của A (`404`). Lô nhập Excel của tài khoản khác: `404`.
2. **Không lộ qua kênh phụ:** phản hồi cho đơn vị (danh sách, câu nhắc trùng, xem trước Excel, lỗi) không phụ thuộc vào mục của đơn vị khác. Kiểm bằng cách đổi dữ liệu của đơn vị khác rồi so phản hồi.
3. **Quyền ở máy chủ:** gộp, hủy gộp, giữ riêng chỉ `THAM_DINH`; Lãnh đạo chỉ xem; Quản trị không sửa mục; đơn vị không tự đổi `donViId`, `loai`, `ma`, `tinhTrang`, `gopVaoId`, `laMau` qua thân yêu cầu (zod strict).
4. **Toàn vẹn:** không mục nào bị xóa qua API; lịch sử chỉ thêm; gộp rồi hủy gộp trả lại đúng địa bàn và không mất dòng lịch sử nào; tổng của tỉnh không đổi khi một dự án có thêm địa bàn; hai lệnh gộp cùng lúc, hai lệnh tạo cùng lúc không tạo trạng thái lạ, không trùng mã.
5. **Tệp và Excel:** tệp minh chứng theo 17.7; tệp `.xlsx` tải lên theo mục 9 (kích thước, zip bomb, công thức, ô chữ độc); tệp xuất không chứa công thức (ô bắt đầu bằng `=`, `+`, `-`, `@` được ghi dạng chuỗi và mở bằng Excel không chạy).
6. **Không xếp hạng** ở mọi trang và tệp xuất của đợt này.
7. **Nhật ký** không chứa tên mục, hiện trạng.
8. Các trang mới đúng `GIAO-DIEN.md` (ô và nút từ 44px, chữ từ 16px, không `style` nội dòng, không gọi ra ngoài, dải "Số liệu minh họa").

### 19.9. Dữ liệu mẫu thêm (`ops-docs`, tệp `mocks/tai-san-mau.json`; `core-lead` nạp)

- Khoảng 24 mục thuộc các đơn vị mẫu, tên rõ là mẫu ("Trụ sở cũ Mẫu 01", "Dự án Mẫu 03"), không dùng tên công trình có thật. Đủ ba tình trạng; có mục quá hạn xử lý ở ngày giả lập 15/07/2027; có mục đã xử lý xong kèm minh chứng (văn bản; tệp dùng lại `tep-minh-hoa.pdf`); có mục đã bỏ.
- Có đúng một dự án của một sở mẫu nằm trên **hai xã mẫu** (để thử "chỉ tính một lần").
- Có hai cặp có thể trùng: một cặp giữa một sở mẫu và một xã mẫu trên cùng địa bàn (tên chỉ khác dấu, chữ hoa); một cặp trong cùng một đơn vị.
- Vài đơn vị mẫu đánh dấu "Đơn vị không có" cho một hoặc cả hai loại; ít nhất hai đơn vị mẫu để `CHUA_KHAI` một loại (để thử chặn gửi số liệu nền và dấu "–").
- Các đơn vị mẫu đang có số liệu nền đã gửi, đã xác nhận trong `mocks/so-lieu-nen-mau.json` phải có đủ khai phần 2 (mục hoặc dấu không có), để bộ mẫu không tự mâu thuẫn; riêng đơn vị mẫu dùng cho bài "gửi số liệu nền" trong hướng dẫn thì để chưa khai và hướng dẫn thêm bước khai.
- `mocks/README.md` mô tả tệp mới. **Không đưa tệp `.xlsx` vào kho** (quy tắc quét tĩnh chỉ cho phép phông chữ và hai tệp PDF minh họa là tệp nhị phân). Người thử dùng chính tệp mẫu tải từ hệ thống (19.3.9): sửa hai dòng ví dụ thành dòng thật để thử nhập đúng, gõ sai một ngày để thử dòng lỗi. Test tự động tự sinh tệp `.xlsx` lúc chạy.

### 19.10. Phân công

| Giai đoạn | Sub-agent | Gói việc |
|---|---|---|
| A | `backend` | `prisma/schema.prisma` + migration `dot_4` (19.2), kể cả `CHECK` của `minh_chung`; chuyển `write-excel-file` sang `dependencies`; kiểm cập nhật được từ CSDL đợt 3 có dữ liệu |
| A | `ui-layout` | Thành phần hiển thị cho 19.6 theo `GIAO-DIEN.md`: khối bốn số, thẻ mục, nhãn tình trạng và "Quá hạn xử lý", biểu một mục (khung), khối lịch sử, bảng xem trước Excel, màn so sánh hai cột có chữ "Khác", khối "Mục đã gộp vào đây"; bổ sung `GIAO-DIEN.md` (mục 21); sửa việc tồn 19.11 điểm 5 |
| A | `ops-docs` | `mocks/` theo 19.9; việc tồn 19.11 điểm 2 đến 4 |
| B | `core-lead` | `src/core/tai-san.ts` (tình trạng, kiểm tra biểu, đếm, tên so sánh, cặp có thể trùng, đọc dòng Excel); `src/services/tai-san-service.ts`, `nhap-tai-san-service.ts` (dùng lại luồng đọc xlsx), `xuat-tai-san-service.ts`; sửa `so-lieu-nen` theo 19.3.5; quyền, nhật ký, nhãn; nạp và xóa dữ liệu mẫu mới; việc tồn 19.11 điểm 1 |
| C | `backend` | schemas, repositories, controllers, routes theo 19.5; tệp mẫu Excel; `scripts/` nếu cần |
| C | `frontend` | Các trang 19.6; kiểm tra ngay khi gõ bằng hàm của `src/core`; thử bằng trình duyệt đủ luồng |
| D | Leader + `ops-docs` | Dựng, chạy thử; `docs/HUONG-DAN-DUNG-THU-DOT-4.md`; sửa các bước gửi số liệu nền trong hướng dẫn đợt 2, đợt 3 theo 19.3.5; hướng dẫn cập nhật (đợt 3 lên đợt 4); `ops-docs` tự đi từng bước |
| E | `security-qa` | Kiểm toán theo 19.8 và các mục cũ; test tự động (công thức đếm, dự án hai xã, gộp và hủy gộp, phạm vi, kênh phụ, Excel); rà `GIAO-DIEN.md`; `AUDIT.md` |

Bài học 18.12 áp dụng nguyên. Thêm: phiếu "Kết quả thử" ở cuối hướng dẫn luôn để trống cho người thử; hướng dẫn không dùng mã bản ghi cứng (số thứ tự tệp, mã mục) ở bước nào mà kết quả phụ thuộc lần nạp dữ liệu mẫu, trừ khi đã đo ở cả hai trường hợp nạp lần đầu và nạp lại.

### 19.11. Việc tồn từ kiểm toán đợt 3 (AUDIT.md Đ3.14, INFO-55 đến INFO-58) và từ lượt chạy thử của Leader

1. INFO-55 (`core-lead`): câu "Đang có dữ liệu mẫu cũ..." ghi đúng tên nút: "Đang có dữ liệu mẫu cũ. Vào Quản trị, mục Dữ liệu mẫu, bấm Xóa toàn bộ dữ liệu mẫu rồi nạp lại." (`ops-docs` sửa theo ở các tài liệu có trích câu này).
2. INFO-56 (`ops-docs`): kỳ do Quản trị tự tạo không phải dữ liệu mẫu nên còn lại sau khi xóa và nạp lại dữ liệu mẫu. Giữ hành vi này; hướng dẫn đợt 3, Bài 11 bước tạo kỳ thêm câu: nếu đã tạo ở lần thử trước thì máy báo kỳ đã có, bỏ qua bước này.
3. INFO-57 (`ops-docs`): bốn chỗ chữ chưa sát ở hướng dẫn đợt 3 (theo bảng của kiểm toán).
4. INFO-58 (`ops-docs`): bỏ cụm ghi chú làm việc cũ ở `mocks/README.md`.
5. (`ui-layout`) Trang Quản trị, Kỳ báo cáo: nhãn trạng thái của thẻ kỳ ("Đang mở", "Đã khóa", "Chưa mở") đang giãn hết bề ngang thẻ; đưa về nhãn gọn như nhãn ở các trang khác.

### 19.12. Bổ sung của Leader trong lúc thực thi

1. **Chữ sau giai đoạn A** (`ui-layout` đề xuất, Leader chốt): giữ "Chưa có phương án" cho cả lựa chọn phương án và tình trạng, đúng chữ của đặc tả mục 7. Chấp nhận các chữ: "Chọn xã, phường (n đã chọn)", "Ẩn danh sách", "Gỡ", "Mở mục", "Chưa có hạn xử lý", "Chưa có lịch sử", nhãn "Đã gộp", "Đã bỏ", "Quá hạn xử lý". Thành phần và quy tắc dùng: `GIAO-DIEN.md` mục 21.
2. **Tệp Excel thử:** không đưa `.xlsx` vào kho (đã sửa 19.9). Dạng `mocks/tai-san-mau.json`: `{ ngayGiaLap, muc[], khongCo[] }`, mỗi mục `{ donVi, loai, ten, diaBan[], hienTrang, phuongAn, phuongAnKhac, hanXuLy, ngayXuLyXong, minhChung[], daBo }` (tên đơn vị, tên xã là tên mẫu; `core-lead` đọc đúng dạng này, sai dạng thì dừng và hoàn tác như các tệp mẫu khác).
3. **Chốt sau giai đoạn B** (`core-lead` tự quyết, Leader chấp nhận; chỗ nào khác chữ ở trên thì theo điểm này):
   - **Mẫu và thật không trộn** (sửa 19.3.2): đơn vị thật chỉ thấy và chọn được xã, phường thật; đơn vị mẫu chỉ thấy xã, phường mẫu. Không gộp mục mẫu với mục thật. Lệnh xóa dữ liệu mẫu gặp mục thật dính dữ liệu mẫu thì dừng, hoàn tác, nêu mã mục. Mục người thử tự thêm vào đơn vị mẫu bị xóa cùng đơn vị mẫu. Sau khi xóa dữ liệu mẫu, mã đánh tiếp từ sau mục còn lại lớn nhất.
   - Mục đang là nơi nhận gộp thì không gộp tiếp vào mục khác (`409`).
   - Địa bàn do gộp thêm vào (`diaBanDoGop`): đơn vị không gỡ được cho tới khi hủy gộp; trang đánh dấu các địa bàn này.
   - **Đơn vị xem lịch sử mục của mình:** việc do Phòng 2 làm hiện tên người làm là "Phòng 2"; không hiện lý do hủy gộp; không hiện dòng giữ riêng với mục của đơn vị khác.
   - `phan2.soMuc` gồm cả mục đã bị gộp (để khớp tình trạng "Có mục").
   - Dò trùng: ngoài mức 500 mục một nhóm còn trần công sức tính và trần 20.000 cặp; vượt trần thì chỉ so tên bằng nhau và chứa trọn.
   - Thêm, xóa minh chứng ghi lịch sử `SUA` kèm ghi chú, tăng `phienBan`.
   - Xuất Excel quá 20.000 dòng thì `409`, không cắt bớt. Phương án khác ghi trong cột Phương án xử lý: "Phương án khác: ...".
   - Tệp Excel nhập danh mục nhận tới 5 MB (danh sách đơn vị vẫn 2 MB); giới hạn sau giải nén không đổi.
   - Kiểu dùng chung của mục 19 nằm ở `src/core/kieu.ts` (do `core-lead` thêm); controller trả nguyên kết quả dịch vụ trong `data`.
4. **Trần số mục một đơn vị** (Leader thêm, giới hạn an toàn): mỗi đơn vị tối đa **5.000 mục**, tính cả mục đã bỏ và đã bị gộp. Vượt → `409`: "Đơn vị đã có 5.000 mục, là mức tối đa. Báo Phòng 2 nếu cần khai thêm." Áp dụng cho thêm từng mục và cho nhập Excel (xem trước báo ngay, không đợi tới lúc thực hiện).
5. **Bản nháp của biểu một mục** (đặc tả 3.3.7 "có lưu nháp"): dùng cơ chế `BanNhap` sẵn có, thêm ba dạng khóa: `tai-san-moi-NHA_DAT`, `tai-san-moi-DU_AN`, `tai-san-<id>` (mục phải của đơn vị người gọi, chưa bỏ, chưa bị gộp; không thì `404`). Chỉ tài khoản có `tai_san.cua_minh`. Nội dung nháp theo các giới hạn chung của bản nháp. Lưu thành công thì trang xóa nháp. Xóa dữ liệu mẫu, bỏ mục: nháp của mục đó xóa theo.

6. **Sửa sau kiểm toán phần 1 (AUDIT.md Đ4.3: D6-01, D6-02, D6-03; INFO-61 đến INFO-68).** Leader chốt:
   - **Dò trùng có ngân sách công việc (D6-01).** Ngân sách tính trên **mọi cặp được duyệt**, kể cả cặp bị bỏ qua, không chỉ trên phép khoảng cách sửa. Hết ngân sách thì dừng, trả phần đã tìm kèm `chuaDoHet: true`. Mục tiêu đo được: trường hợp xấu nhất (một đơn vị 5.000 dự án cùng nằm trên 30 xã) `GET /api/tai-san/co-the-trung` xong trong 1 giây và không chặn luồng chính quá 1 giây. Câu nhắc trùng cho đơn vị (thêm, sửa, xem trước Excel) **chỉ so mục hoặc dòng mới với mục của chính đơn vị**, không dò lại mọi cặp: một dòng dưới 0,3 giây, 500 dòng dưới 2 giây trên đơn vị đã có 5.000 mục.
   - `GET /api/tai-san/co-the-trung`: `meta` thêm `chuaDoHet: boolean`. Mọi nơi trả số cặp có thể trùng cũng trả cờ này. Trang: khi `chuaDoHet` là `true`, trong thẻ "Có thể trùng" hiện dòng lưu ý: "Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ."
   - **Mục luôn còn ít nhất một địa bàn của chính nó (D6-02).** Địa bàn thêm khi gộp (`diaBanDoGop`) không tính. Sửa mục mà không còn địa bàn nào của chính mục → `400`: "Mục phải còn ít nhất một xã, phường của chính mục. Địa bàn thêm khi gộp không tính." Hủy gộp không bao giờ để mục còn 0 địa bàn (có chốt chặn riêng, phòng dữ liệu đã lỡ sai).
   - **Tệp Excel tải lên (D6-03), áp cho cả nhập danh sách đơn vị của đợt 1 nếu dùng chung bộ đọc:** (a) trần tổng số ký tự của cả tệp sau khi bung và trần cho mỗi ô; ô quá dài thì dòng đó là dòng lỗi, không giữ lại chữ của ô; (b) dòng ví dụ tính vào trần số dòng, tệp vượt trần → `400`; (c) lô xem trước chỉ lưu dòng đã kiểm ở dạng gọn, không lưu dòng thô; một lô không quá 4 MiB, vượt → `400`: "Tệp có quá nhiều chữ. Chia thành nhiều tệp nhỏ hơn."; (d) mỗi tài khoản chỉ giữ **một** lô chưa thực hiện: xem trước tệp mới thì xóa lô cũ chưa thực hiện của chính tài khoản đó; lô quá 24 giờ bị xóa khi có lượt xem trước mới và lúc khởi động (INFO-67).
   - **Mẫu và thật không trộn, nói đủ (INFO-62, INFO-63):** giữ riêng một mục mẫu với một mục thật → `409` như gộp. Tài khoản mẫu không gộp, hủy gộp, giữ riêng, bỏ giữ riêng được mục thật → `409`: "Tài khoản mẫu không thao tác trên dữ liệu thật." Nhờ vậy xóa dữ liệu mẫu không để lại mục thật trỏ tới tài khoản đã xóa.
   - **Câu báo khi cập nhật cấu trúc dữ liệu hỏng (INFO-68, `backend`):** `cai-dat` báo bằng tiếng Việt, không in đường dẫn tệp hay câu tiếng Anh của Prisma, và nói rõ việc cần làm (phục hồi bản sao lưu rồi chạy lại). `ops-docs` ghi cách gỡ vào hướng dẫn cập nhật. Đã làm: phần cập nhật nằm ở `scripts/cap-nhat-csdl.ts`, dùng chung cho `cai-dat` và `db:migrate` (`scripts/db-migrate.ts`, vì `cai-dat.bat` gọi `npm run db:migrate`). Hai câu báo: "CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG THÀNH CÔNG. Dữ liệu chưa bị đổi." (khi chắc chắn chưa đổi gì) và "CẬP NHẬT CƠ SỞ DỮ LIỆU KHÔNG HOÀN TẤT. Chưa xác định được dữ liệu đã đổi đến đâu."; màn hình chỉ in thêm một dòng mã lỗi. Lần chạy sau tự đánh dấu lần dở là đã hoàn tác rồi làm lại, **chỉ khi đủ cả hai điều kiện:** cả tệp migration nằm trong một cặp `BEGIN`/`COMMIT`, và không bảng nào migration đó tạo đang có trong cơ sở dữ liệu. Không đủ thì không tự gỡ, chỉ báo. Migration mới từ đợt 5 trở đi phải viết trong một cặp `BEGIN`/`COMMIT` để dùng được cơ chế này.
   - **Chốt sau khi `core-lead` sửa (Leader chấp nhận):**
     - Dò trùng: hàm `doCapCoTheTrung()` trả `{ cap, chuaDoHet }`; ngân sách 80 triệu đơn vị công tính trên mọi cặp được duyệt; chạm trần 20.000 cặp cũng bật cờ. Cờ nằm ở `meta.chuaDoHet` của `GET /api/tai-san/co-the-trung` và ở `chuaDoHet` (cấp ngoài) của phản hồi xem trước Excel. Câu nhắc khi lưu một mục và trang một mục của Ban lúc đó dò hết, không có cờ (đã đổi ở điểm 7 sau kiểm toán phần 2). Giới hạn cũ ở 19.3.7 (xã trên 500 mục chỉ so tên bằng nhau và chứa trọn) giữ nguyên, không bật cờ.
     - Trang xem trước Excel khi `chuaDoHet` là `true` hiện dòng lưu ý: "Tệp có nhiều tên gần giống nhau nên máy chưa so hết các dòng. Xem lại danh sách trước khi thêm."
     - Trần của tệp Excel: tổng chữ các cột cần đọc của cả tệp 2.000.000 ký tự (cả tệp danh mục và tệp danh sách đơn vị); mỗi ô của tệp danh mục: hiện trạng 1.000, địa bàn 7.000, cột khác 300 ký tự, quá thì dòng đó lỗi ("Dòng 4, cột Tên: chữ dài quá 300 ký tự."); 500 dòng gồm cả dòng ví dụ; một lô 4 MiB. Tệp danh sách đơn vị (đợt 1): ô quá dài vẫn cắt còn 1.000 ký tự rồi báo lỗi như cũ.
     - Lô xem trước: không lưu dòng thô; lúc thực hiện vẫn kiểm lại trong giao dịch. Lô bị thay hoặc bị hủy: xóa nội dung, giữ dòng ở trạng thái `DA_HUY` để còn báo "Lần nhập này đã bị hủy". Lô danh mục quá 24 giờ: xóa hẳn. Lô danh sách đơn vị quá 24 giờ: xóa nội dung, dòng giữ đủ 7 ngày như đợt 1.
     - Hủy gộp mà mục nhận sẽ không còn địa bàn nào → `409`, không ghi gì: "Hủy gộp lúc này thì {mã} không còn xã, phường nào. Đề nghị đơn vị khai {mã} chọn lại địa bàn trước."
     - Giữ riêng mục mẫu với mục thật → `409`: "Không giữ riêng mục của dữ liệu mẫu với mục thật." Cán bộ thật vẫn gỡ được cặp trộn đã lỡ có.
     - INFO-64: giữ cơ chế đọc một tệp một lúc và giữ nguyên câu báo bận.
     - **Đã làm (`core-lead`, lượt hai):** danh sách của Ban theo xã, tệp xuất Excel và khối "Dự án, nhà đất" của hồ sơ đơn vị trước mất khoảng 3 giây ở 5.000 dự án × 30 xã; nay đều dưới 1 giây (`security-qa` đo lại ở phần 2: danh sách 33 đến 99 ms, xuất Excel 90 đến 217 ms). Tệp Excel do `src/services/bang-tinh.ts` tự ghi từng khối 1.000 dòng; nội dung các ô không đổi.
     - **Ghi nhận lúc đó:** ở đợt 2 và đợt 3, tài khoản mẫu vẫn xác nhận, trả lại được hồ sơ của đơn vị thật. `security-qa` xếp mức Thấp ở phần 2 (D6-05); Leader chốt sửa ngay, xem điểm 7.
   - **Trang mục của đơn vị (Leader thấy khi chạy thử):** bấm Lưu, Bỏ mục, Khôi phục, thêm hoặc xóa minh chứng lần nữa thì dòng báo thành công của lần trước phải mất, để không hiện cùng lúc "Đã lưu mục …" và một câu báo lỗi.

7. **Sửa sau kiểm toán phần 2 (AUDIT.md "ĐỢT 4, PHẦN 2": D6-04 đến D6-08; INFO-71 đến INFO-76).** Leader chốt:
   - **Dò trùng cho một mục cũng có ngân sách và có trần số mục trả về (D6-04).** Hai đường "một mục" (Ban mở trang một mục; đơn vị thêm hoặc sửa một mục) dùng cùng ngân sách công việc như lượt dò cả danh mục, không còn `Infinity`. Mục tiêu đo được ở mức trần (một đơn vị 5.000 dự án, tên dài 299 ký tự gần giống nhau, cùng nằm trên 30 xã): mỗi lệnh xong dưới 1 giây, không giữ luồng chính quá 1 giây, phản hồi dưới 100 KB. Dữ liệu thường thì kết quả không đổi.
     - `GET /api/tai-san/:id` (Ban): `coTheTrung` chứa **nhiều nhất 20 mục**, giữ thứ tự hiện có. Thêm hai trường vào `TaiSanChiTietBan`: `coTheTrungTong: number` (số mục máy tìm được, không nhỏ hơn số mục trong `coTheTrung`) và `coTheTrungChuaDoHet: boolean` (hết ngân sách trước khi so xong).
     - Lệnh thêm, sửa một mục của đơn vị (`KetQuaLuuTaiSan`): `coTheTrung` chứa **nhiều nhất 5 câu nhắc**. Thêm trường `coTheTrungConNua: boolean`: `true` khi còn mục khác gần giống ngoài 5 mục đã nêu, hoặc khi máy dừng vì hết ngân sách. Vẫn chỉ so trong mục của chính đơn vị (19.8 điểm 2 giữ nguyên).
     - Trang một mục của Ban, ngay dưới danh sách "Có thể trùng với": khi `coTheTrungTong` lớn hơn số mục đang hiện thì ghi "Chỉ hiện 20 mục đầu trong {tổng} mục có thể trùng. Xem đủ ở thẻ "Có thể trùng" của trang Dự án, nhà đất toàn tỉnh."; khi `coTheTrungChuaDoHet` là `true` thì ghi thêm câu đã dùng ở thẻ "Có thể trùng": "Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ."
     - Trang mục của đơn vị, dưới các câu nhắc trùng: khi `coTheTrungConNua` là `true` thì ghi "Còn những mục khác có tên gần giống. Xem lại danh sách đã khai để không khai hai lần."
     - **Chốt sau khi `core-lead` sửa (Leader chấp nhận):** đường "một mục" dùng ngân sách riêng bằng **một phần tư** ngân sách của lượt dò cả danh mục (lượt dò cả danh mục giữ nguyên). `doCapCoTheTrung()` có tùy chọn dừng sớm: đường của đơn vị dừng khi gặp mục trùng thứ sáu. Phép tính khoảng cách sửa bỏ phần đầu và phần đuôi giống nhau trước khi tính; kết quả không đổi. Lệnh khôi phục một mục cũng trả `coTheTrungConNua`. Đo ở mức trần sau khi hạ ngân sách (`core-lead`, tiến trình thật): Ban mở một mục 175 đến 347 ms tùy dạng tên, lượt máy chậm tới 437 ms, phản hồi 31 KB (trước khi sửa 3.972 ms, 7,2 MB); đơn vị thêm, sửa một mục 0,12 đến 0,22 giây, 4,4 KB (trước 1,47 giây, 2,1 MB). Hằng `NGAN_SACH_MOT_MUC` ở `src/core/tai-san.ts`.
     - Quy tắc "tài khoản mẫu chỉ thao tác trên dữ liệu mẫu" nằm ở một hàm chung (`doiHoiMauChiTrenMau`, `src/services/viec-service.ts`), dùng cho việc, số liệu nền, báo cáo quý và phần gộp, giữ riêng của tài sản.
   - **Tài khoản mẫu không thẩm định hồ sơ của đơn vị thật ở đợt 2, đợt 3 (D6-05, mức Thấp, sửa ngay cho cùng một quy tắc với điểm 6).** Mọi lệnh ghi của thẩm định trên việc, số liệu nền và báo cáo quý (xác nhận, trả lại, hủy xác nhận) do tài khoản mẫu gọi trên hồ sơ của đơn vị không phải mẫu → `409 INVALID_STATE`: "Tài khoản mẫu không thao tác trên dữ liệu thật.", không ghi gì. Tài khoản thật vẫn thao tác được trên đơn vị mẫu như cũ. Chưa chặn việc nhập danh sách đơn vị thật khi còn dữ liệu mẫu (INFO-75): bài thử đợt 1 cần bước này; xét lại ở đợt 6 (thêm lời nhắc trên trang nhập danh sách).
   - **Câu cảnh báo của đặc tả mục 12 ở hai ô lý do (INFO-72, `frontend`):** ô "Lý do bỏ (bắt buộc)" và "Lý do hủy gộp (bắt buộc)" có dạng gọn của câu cảnh báo như các ô lý do của đợt 2, đợt 3. Bảng 19.6.1 hiểu là có thêm hai chỗ này.
   - **Nút "Gỡ" trong nhãn xã, phường (D6-07, INFO-73, `ui-layout`):** cao từ 44px như mọi nút; gỡ bằng bàn phím xong thì tiêu điểm chuyển sang nút "Gỡ" kế bên, hết nhãn thì về nút "Chọn xã, phường".
   - **Hướng dẫn (D6-06, D6-08, `ops-docs`):** Bài 3a bước 3 của bản dùng thử đợt 4 ghi đúng chữ trên nút lúc danh sách còn mở; đoạn mở đầu của hướng dẫn cập nhật nói đủ ba phần, Phần 3 là phần dùng cho bản hiện tại.
   - **Quy tắc cho migration mới (INFO-71):** migration viết trong một cặp `BEGIN`/`COMMIT` phải tạo ít nhất một bảng còn lại sau khi chạy (test canh đã có). Migration chỉ sửa hoặc dựng lại bảng thì `backend` phải đổi cách xét "lần dở chưa đổi gì" ở `scripts/cap-nhat-csdl.ts` trước khi thêm migration đó.
   - **Không đổi:** INFO-74 (xã trên 500 mục), INFO-76 (địa chỉ có dấu chấm trả `404` dạng chữ thuần).

---

## 20. ĐỢT 5: tổng quan, biểu đồ, bảng từng đơn vị, hồ sơ đơn vị, xuất Excel và Word

Căn cứ: đặc tả mục 5.3, 8 (câu "chỉ số liệu đã xác nhận"), 10.1 (màn hình 4, 10, 11, 12), 11, 15. `GIAO-DIEN.md` mục 8.2, 9, 10, 11. Đợt 4 `PASSED` ở commit `198629b`.

**Đạt khi:** tổng trên biểu đồ bằng tổng trong bảng và trong file Excel; báo cáo chưa xác nhận không được tính; không chỗ nào hiện thứ hạng; các trang đúng `GIAO-DIEN.md`.

### 20.1. Nguyên tắc: một bộ tính duy nhất

- `src/core/tong-hop.ts` (hàm thuần) nhận một **ảnh chụp** (đơn vị, kỳ, báo cáo kèm số liệu, số liệu nền, việc, danh mục) và trả mọi con số tổng hợp. `src/services/tong-hop-service.ts` đọc ảnh chụp trong **một giao dịch đọc** rồi gọi bộ tính.
- Trang Tổng quan, Số liệu và biểu đồ, Bảng từng đơn vị, Hồ sơ đơn vị, tệp Excel, tệp Word **đều lấy số từ bộ tính này**. Không nơi nào tự cộng lại (trình duyệt cũng không cộng). Tệp Excel ghi số đã tính, không ghi công thức.
- **Dùng lại hàm thuần đã có, không viết lại quy tắc:** `tinhTrangViec()`, `nhomDem()` (17.3.2), `tinhSoTuTinh()` (18.3.3), `trungVi()`, `laSoCao()` (18.3.5), `demTaiSan()` (19.3.6), `phanLoaiDonVi()` (17.3.1).
- **Chỉ báo cáo `DA_XAC_NHAN` mới vào tổng.** Mọi phản hồi tổng hợp có `soDonViDaXacNhan` và `tongSoDonVi`; trang ghi "Số liệu tổng hợp đang tính trên X/Y đơn vị đã xác nhận." (`GIAO-DIEN.md` 10.5).
- **Hai mẫu số, ghi rõ từng chỗ:** tình hình báo cáo tính trên **mọi đơn vị** (đơn vị nào cũng có báo cáo quý); 12 số chung và sáu số tự tính tính trên các đơn vị **phải nhập số** (`nhapSo`, 17.3.1). Đơn vị không phải nhập số không nằm trong bảng số, không nằm trong mẫu số của số liệu.
- **Không xếp hạng:** mọi danh sách đơn vị sắp theo loại đơn vị rồi theo tên; API không có tham số sắp xếp; không trả vị trí, thứ tự theo giá trị; không có chữ "hạng", "xếp", "top", "cao nhất", "thấp nhất", "đứng đầu", "đứng cuối" gắn với đơn vị, ở trang cũng như trong tệp xuất.
- Số `0` và "chưa có số liệu" là hai giá trị khác nhau trong mọi kiểu trả về (`number` và `null`). Tổng của một ô mà không đơn vị đã xác nhận nào có số là `null` (hiện "Chưa có số liệu"), không phải 0.
- **Tiền** cộng bằng số nguyên nghìn đồng như `src/core/so.ts`; không cộng số thực. Tỷ lệ trả dạng phân số `{ tu, mau }` như 18.3.3.
- **Dữ liệu mẫu:** tổng hợp tính trên mọi đơn vị đang có trong hệ thống. Còn dữ liệu mẫu thì mọi trang có dải "Số liệu minh họa" (đã có), mọi tệp Excel, Word có dòng đầu "SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO" (đặc tả mục 14).
- **Trần công việc ngay từ thiết kế** (bài học D6-01, D6-04): không tuyến nào trả mảng không giới hạn; mỗi danh sách tối đa bằng số đơn vị; mục tài sản **không** nạp vào ảnh chụp (chỉ lấy số đếm bằng truy vấn gộp đã có). Mục tiêu đo ở 192 đơn vị × 4 quý đủ số liệu, và ở một đơn vị 5.000 mục tài sản: mỗi tuyến tổng hợp dưới 1 giây, phản hồi dưới 300 KB; xuất tệp không giữ luồng chính quá 1 giây (vượt thì chuyển sang luồng phụ như đọc tệp `.xlsx`).

### 20.2. Các con số

**20.2.1. Tình hình báo cáo của một kỳ:** đếm đơn vị theo `DA_XAC_NHAN`, `DA_GUI`, `TRA_LAI`, chưa nộp (chưa có bản ghi hoặc `NHAP`), chia theo ba loại đơn vị và dòng cộng; số đơn vị nộp sau hạn. Bốn nhóm cộng lại bằng đúng số đơn vị. Tương tự cho số liệu nền (một kỳ duy nhất).

**20.2.2. Mười hai số chung, theo kỳ:** với mỗi ô: tổng toàn tỉnh và tổng từng loại đơn vị (chỉ báo cáo đã xác nhận); số đơn vị đã xác nhận có số; số đơn vị đã xác nhận mà ô này "chưa có số liệu".

**20.2.3. Sáu số tự tính ở mức toàn tỉnh và từng loại:** còn phải thu hồi đầu quý, cuối quý và đơn tồn đầu quý, cuối quý = cộng số tự tính của các đơn vị đã xác nhận (đơn vị "chưa tính được" không cộng, đếm riêng); tỷ lệ thu hồi = ΣS08 / Σ(đầu quý + S07); tỷ lệ giải quyết đơn = ΣS11 / Σ(đầu quý + S09), cộng trên cùng tập đơn vị. Mẫu số 0 → "Không phát sinh". Có đơn vị "tạm tính" thì tổng mang dấu tạm tính.

**20.2.4. Cả năm:** S01 đến S12 "từ đầu năm" = cộng các quý của năm (báo cáo đã xác nhận). Còn phải thu hồi và đơn tồn: lấy số cuối quý của **quý gần nhất đã xác nhận** của từng đơn vị, **không cộng dồn**. Ghi rõ từng quý tính trên bao nhiêu đơn vị.

**20.2.5. So với quý trước** (biểu đồ cột theo quý): mỗi quý của năm một cột là tổng toàn tỉnh của ô đã chọn; quý chưa có số hiện "–", không vẽ cột. Câu so sánh cho quý đang chọn, so với **quý liền trước có trạng thái khác `CHUA_MO`** (kể cả quý IV năm trước), do máy chủ viết:

| Trường hợp | Câu |
|---|---|
| Không có quý trước, hoặc một trong hai quý chưa có số | "Chưa có số để so sánh" |
| Bằng nhau | "Không đổi so với quý I/2027" |
| Tăng | "Tăng 203 so với quý I/2027"; khi quý trước lớn hơn 0 và số này từ 2 lần số trước trở lên thì thêm ", tăng gấp 5,5 lần" |
| Giảm | "Giảm 12 so với quý I/2027"; khi quý này lớn hơn 0 và số trước từ 2 lần số này trở lên thì thêm ", giảm 2 lần" |

Không ghi phần trăm. Số lần hiện một chữ số thập phân, bỏ ",0". Kèm số đơn vị đã xác nhận của từng quý; hai quý tính trên số đơn vị khác nhau thì thêm câu "Hai quý tính trên số đơn vị khác nhau nên chỉ để tham khảo."

**20.2.6. Nhiệm vụ** (tình trạng tính theo hôm nay, không theo kỳ): với mỗi việc chung có thời hạn: đếm đơn vị theo bảy nhóm của `CAC_NHOM_DEM` (năm nhóm của đặc tả 5.3, cộng "chờ xác nhận" và "không phát sinh" đếm riêng). Mẫu số là số đơn vị có việc đó; bảy nhóm cộng lại bằng mẫu số. Việc mỗi quý: ba số cho mỗi việc: số đơn vị có việc đó (mẫu số); trong đó số đơn vị đã được xác nhận báo cáo của kỳ đang chọn; trong đó số đơn vị "Đã báo cáo" việc này (18.3.2). Trang ghi "Đã báo cáo k/n đơn vị đã xác nhận báo cáo; N đơn vị có việc này." Thanh của việc mỗi quý chỉ có hai đoạn (đã báo cáo; chưa báo cáo hoặc báo cáo chưa được xác nhận), mẫu số là N. Việc mỗi năm: chỉ đếm ở kỳ quý IV; kỳ khác ghi "Nhắc ở quý IV.", không vẽ thanh. Trang Tổng quan hiện đủ 10 việc chung theo thứ tự danh mục: việc có thời hạn dùng thanh bảy nhóm, việc mỗi quý dùng thanh hai đoạn. Việc giao riêng: theo từng nhóm riêng: số việc, số có thời hạn, mỗi quý, mỗi năm, và tình trạng các việc có thời hạn.

**20.2.7. Việc cần xử lý trước** (trang Tổng quan): số đơn vị có việc quá hạn; số đơn vị thiếu bản kế hoạch; số đơn vị có việc chờ xác nhận; số đơn vị có báo cáo quý chờ xác nhận; số đơn vị chưa nộp báo cáo của kỳ đang chọn (kèm "còn N ngày" hoặc "đã quá hạn nộp N ngày"); số đơn vị chưa được xác nhận số liệu nền; số đơn vị nêu khó khăn hoặc đề xuất trong kỳ; số đơn vị có mục dự án, nhà đất quá hạn xử lý. Không đưa "số cặp có thể trùng" lên trang này (đặc tả không yêu cầu, phép dò nặng); khối dự án, nhà đất có liên kết sang thẻ "Có thể trùng".

**20.2.8. Dự án, nhà đất:** tám số của 19.3.6 và tình hình khai, lấy từ `demTaiSan()` qua dịch vụ đã có.

**20.2.9. Bấm vào số để xem đơn vị tạo nên số đó.** Mỗi con số trả về dạng `SoBam { giaTri: number | null; khoa: string | null }`. `khoa` do máy chủ sinh (ví dụ `bc:12:DA_GUI:XA_PHUONG`, `so:12:S03:TAT_CA`, `viec:CHUNG-01:QUA_HAN`, `ts:DU_AN:CHUA_CO_PHUONG_AN`), dài không quá 100 ký tự, chỉ gồm chữ không dấu, số, `:`, `-`, `_`, `.`. Số `0` vẫn bấm được (mở ra "Không có đơn vị nào."); `giaTri` là `null` thì `khoa` là `null`, không bấm.

`GET /api/tong-hop/don-vi?khoa=` phân tích `khoa` bằng mẫu chặt (không ghép vào truy vấn), tính lại bằng **cùng bộ tính**, trả tiêu đề do máy chủ đặt, con số, và các dòng đơn vị (id, tên, loại, phần đóng góp) sắp theo loại rồi tên. Bốn kiểu, mỗi kiểu một điều phải đúng (có test):

| Kiểu | Phần đóng góp của mỗi đơn vị | Điều phải đúng |
|---|---|---|
| Đếm đơn vị | không có | số dòng = con số đã bấm |
| Tổng | số của đơn vị | cộng các dòng = con số đã bấm |
| Tỷ lệ | tử số và mẫu số của đơn vị | Σ tử / Σ mẫu = tỷ lệ đã bấm |
| Đếm mục (dự án, nhà đất) | số mục của đơn vị phải xử lý | cộng các dòng = con số đã bấm; kèm liên kết sang danh sách mục đã lọc theo đơn vị |

### 20.3. Bảng từng đơn vị (đặc tả mục 11)

- Mỗi đơn vị phải nhập số một dòng, sắp theo loại rồi tên; 12 số; tình trạng báo cáo. Hiện số của báo cáo `DA_GUI` và `DA_XAC_NHAN` (ghi rõ tình trạng); đơn vị chưa nộp hoặc đang bị trả lại: không hiện số, cột tình trạng ghi rõ. Dòng "Cộng (báo cáo đã xác nhận)" bằng đúng tổng ở 20.2.2. Dưới bảng: "K đơn vị không phải nhập 12 số chung." (K bấm được).
- **Mức đậm nhạt** (hàm thuần `mucDamNhat()` trong `src/core/dam-nhat.ts`): so trong cùng loại đơn vị, cùng ô, trên tập báo cáo `DA_GUI` và `DA_XAC_NHAN`, **bỏ các ô cao bất thường**. Số lớn nhất còn lại dưới 4 → cả cột mức 0 (không tô). Còn lại: giá trị 0 → mức 0; đến 1/3 số lớn nhất → mức 1; đến 2/3 → mức 2; trên nữa → mức 3. Ô cao bất thường (`W1` ở 18.3.5, cùng hàm `laSoCao()`): cờ riêng `caoBatThuong`, hiện khác hẳn. Cách thể hiện ba mức do `ui-layout` quyết (phải có dấu hiệu ngoài màu, `GIAO-DIEN.md` 9.3).
- Lọc (ở máy chủ): loại đơn vị; có số cao bất thường; còn ô chưa có số liệu; chưa nộp báo cáo. Tìm theo tên, có dấu hay không dấu (`tim` tối đa 100 ký tự, so trên `tenKhongDau`). Dòng cộng luôn là của **cả tập theo loại đang chọn**, không đổi theo ô tìm hay ba bộ lọc dấu hiệu; trang ghi rõ điều này khi đang lọc.
- Không có nút, tham số sắp theo số. Trả hết các dòng (tối đa bằng số đơn vị), không phân trang.

### 20.4. Hồ sơ đơn vị (`/don-vi/:id`, hoàn chỉnh cho Ban)

Các phần: (1) kế hoạch (minh chứng CHUNG-01) và các báo cáo quý kèm tệp; (2) số liệu các quý: mỗi ô một dòng, các cột quý của năm, cột "Từ đầu năm", cột "Mức giữa đơn vị cùng loại"; số riêng của Công an, Viện Kiểm sát, Tòa án nếu có; sáu số tự tính; (3) tình trạng 10 việc chung và việc riêng; (4) dự án, nhà đất: bốn số của từng loại và liên kết sang danh sách mục đã lọc theo đơn vị (không đổ danh sách mục vào trang này); (5) khó khăn, đề xuất từng kỳ; (6) nút "Đơn vị trước", "Đơn vị sau" theo thứ tự loại rồi tên.

- Các phần này **chỉ cho người có `du_lieu.xem_tat_ca`**. Đơn vị xem trang của mình và Quản trị xem trang đơn vị: giữ nguyên như đợt 4, không có phần mới. **"Mức giữa đơn vị cùng loại" và cờ cao bất thường không bao giờ trả cho đơn vị** (suy ra từ số của đơn vị khác).
- "Từ đầu năm": chỉ cộng báo cáo đã xác nhận; quý chưa xác nhận hiện số kèm nhãn tình trạng nhưng không vào cột này; cột ghi "tính đến quý …". Còn phải thu hồi, đơn tồn: lấy số cuối quý gần nhất đã xác nhận.
- "Mức giữa đơn vị cùng loại": trung vị (`trungVi()`) số "từ đầu năm" của các đơn vị cùng loại có ít nhất một báo cáo đã xác nhận trong năm và có số ở ô đó; dưới 3 đơn vị thì hiện "–". Dưới bảng ghi: "Mức giữa tính trên các đơn vị cùng loại đã có báo cáo được xác nhận trong năm; chỉ để tham khảo." **Không ghi thứ hạng, không ghi "cao hơn/thấp hơn bao nhiêu đơn vị".**

### 20.5. Khó khăn, đề xuất (`/kho-khan-de-xuat`)

Danh sách của mọi đơn vị có nêu khó khăn hoặc đề xuất trong kỳ (báo cáo `DA_GUI`, `DA_XAC_NHAN`, ghi rõ tình trạng), lọc theo loại đơn vị, sắp theo loại rồi tên. Chữ đơn vị viết hiện nguyên văn như chữ thường.

### 20.6. Xuất Excel (`write-excel-file`, chạy trên máy chủ)

Quyền `du_lieu.xem_tat_ca` (`THAM_DINH`, `LANH_DAO`), như tệp xuất của đợt 4; **không thêm quyền mới**. Chọn một quý hoặc cả năm.

| Tệp | Trang tính |
|---|---|
| Bảng số liệu từng đơn vị | "Số liệu" (mỗi đơn vị một dòng, 12 số, tình trạng, dòng cộng); "Số tự tính"; "Số riêng"; "Ghi chú" (kỳ, giờ xuất, "tính trên X/Y đơn vị đã xác nhận", chú giải dấu "–"). Bản cả năm: trang "Cả năm" (cộng các quý đã xác nhận, kèm số quý đã xác nhận của từng đơn vị) và mỗi quý một trang |
| Danh mục nhiệm vụ | "Danh mục" (79 việc kèm thời hạn, số đơn vị theo từng nhóm); "Từng đơn vị" (mỗi dòng: đơn vị, mã việc, tình trạng, ngày xong, lý do chậm) |
| Danh mục dự án, nhà đất | đã có ở đợt 4 (19.3.10) |

- Ô số là kiểu số; ô "chưa có số liệu" ghi chữ "–" (không để trống, không ghi 0). Mọi ô chữ là chuỗi, không bao giờ là công thức (như 19.3.10). Tên tệp do máy chủ đặt. Dòng cộng trong tệp là số đã tính, bằng đúng số trên trang.
- Bảng "Số liệu" chỉ ghi số của báo cáo `DA_XAC_NHAN` và `DA_GUI` (cột tình trạng ghi rõ), như bảng trên trang.
- Giới hạn tần suất như đợt 4: 30 lượt xuất mỗi 15 phút cho một tài khoản; mỗi tài khoản một lượt tại một thời điểm. Nhật ký `tong_hop.xuat_excel`, `tong_hop.xuat_word` (chỉ loại tệp và kỳ; không ghi số liệu, không ghi tên đơn vị).

### 20.7. Xuất Word (`docx`, đã dùng cho phiếu giao tài khoản): dự thảo báo cáo trình Ban Thường vụ Tỉnh ủy

Theo quý hoặc cả năm. Các phần đúng đặc tả mục 11: tình hình báo cáo; kết quả 10 nhóm việc chung; việc giao riêng; dự án và nhà đất; việc chậm và nguyên nhân; khó khăn, đề xuất của các đơn vị; **phần để trống** cho nhận định và kiến nghị. Chỉ dùng số đã xác nhận, lấy từ bộ tính. Thể thức: chưa có mẫu của Ban (đặc tả mục 17) nên dùng bố cục trung tính, đầu trang ghi "DỰ THẢO" và dòng "Thể thức sẽ chỉnh theo mẫu của Ban"; cấu trúc mã để thay mẫu sau không phải sửa phần số liệu. Danh sách đơn vị trong văn bản sắp theo loại rồi tên, không xếp hạng. Nội dung đơn vị viết (lý do chậm, khó khăn, đề xuất) chép nguyên văn như chữ thường; mỗi phần danh sách dài có trần 500 dòng, vượt thì ghi "Còn N dòng, xem trong tệp Excel." Văn bản ghi rõ "tính trên X/Y đơn vị đã xác nhận".

### 20.8. Trang và quyền

| Đường dẫn | Trang | Ai |
|---|---|---|
| `/tong-quan` | Chọn kỳ; vòng kiểu mặt trống về tình hình báo cáo; bảng theo loại đơn vị; thanh tiến độ 10 việc chung; việc cần xử lý trước; việc giao riêng; dự án và nhà đất; khối xuất báo cáo | `THAM_DINH`, `LANH_DAO` (trang đầu sau đăng nhập) |
| `/so-lieu` | Chọn một số, chọn kỳ; biểu đồ cột theo quý; theo loại đơn vị; sáu số tự tính toàn tỉnh; nút sang bảng từng đơn vị; xuất Excel | như trên |
| `/bang-don-vi` | 20.3 | như trên |
| `/kho-khan-de-xuat` | 20.5 | như trên |
| `/tong-hop/danh-sach?khoa=` | Danh sách đơn vị tạo nên một con số; có liên kết "Quay lại" | như trên |
| `/don-vi/:id` | 20.4 (thêm phần cho Ban) | như đợt 4 |

- Thanh mục chính thêm **một** mục "Số liệu" (`/so-lieu`); ba trang `/so-lieu`, `/bang-don-vi`, `/kho-khan-de-xuat` dùng chung một thanh thẻ: "Biểu đồ", "Bảng từng đơn vị", "Khó khăn, đề xuất". `ui-layout` kiểm thanh mục chính không tràn ở 1024px.
- Kỳ mặc định: kỳ quý `DANG_MO` gần nhất; không có thì kỳ quý `DA_KHOA` gần nhất; chưa có kỳ quý nào thì trang ghi "Chưa có kỳ báo cáo quý nào." và vẫn hiện phần nhiệm vụ, dự án, nhà đất.
- Không thêm quyền mới: mọi trang và tệp xuất của đợt 5 dùng `du_lieu.xem_tat_ca`. Quản trị và đơn vị không vào các trang này (trang báo "Không có quyền" như đợt 4).
- Chữ cố định: "Số liệu tổng hợp đang tính trên X/Y đơn vị đã xác nhận."; "Chưa có số liệu"; "Không phát sinh"; "Chưa có số để so sánh"; "Cộng (báo cáo đã xác nhận)"; "Không có đơn vị nào."; "Mức giữa đơn vị cùng loại"; "Từ đầu năm".

### 20.9. Giả định của đợt 5 (báo người dùng)

1. Tổng của một ô chỉ cộng các báo cáo đã xác nhận; ô mà chưa đơn vị nào có số thì hiện "Chưa có số liệu".
2. Bảng từng đơn vị không hiện số của báo cáo còn nháp hoặc đang bị trả lại; chỉ gồm đơn vị phải nhập 12 số chung.
3. Ba mức đậm nhạt chia theo 1/3 và 2/3 của số lớn nhất (đã bỏ ô cao bất thường) trong cùng loại đơn vị.
4. "Mức giữa đơn vị cùng loại" cần ít nhất 3 đơn vị.
5. Bản Word dùng bố cục trung tính có chữ "DỰ THẢO", chờ mẫu thể thức của Ban.
6. Trong tệp Excel, ô chưa có số liệu ghi "–".
7. Lãnh đạo và Thẩm định đều xuất được Excel, Word; Quản trị không.
8. Câu so với quý trước ghi mức tăng, giảm bằng số và số lần, không ghi phần trăm.
9. Trang Tổng quan không hiện số cặp dự án, nhà đất có thể trùng; xem ở trang Dự án, nhà đất.
10. Còn dữ liệu mẫu thì tổng hợp tính cả đơn vị mẫu, và mọi trang, mọi tệp xuất có dòng "Số liệu minh họa".

### 20.10. API thêm (mọi tuyến: `du_lieu.xem_tat_ca`; chỉ `GET`; tham số kiểm bằng zod chặt)

| Tuyến | Trả về |
|---|---|
| `GET /api/tong-hop/tong-quan?kyId=` | danh sách kỳ để chọn, kỳ đang xem; tình hình báo cáo (20.2.1), 10 việc chung (20.2.6), việc cần xử lý trước (20.2.7), việc giao riêng, tám số tài sản; `soDonViDaXacNhan`, `tongSoDonVi` |
| `GET /api/tong-hop/so-lieu?chiTieu=&kyId=` | các cột theo quý của một ô trong năm của kỳ, câu so với quý trước (20.2.5), ba dải theo loại đơn vị, sáu số tự tính toàn tỉnh (20.2.3), số cả năm (20.2.4) |
| `GET /api/tong-hop/bang-don-vi?kyId=&loai=&loc=&tim=` | 20.3: các dòng, mức đậm nhạt từng ô, cờ cao bất thường, dòng cộng |
| `GET /api/tong-hop/don-vi?khoa=` | 20.2.9 |
| `GET /api/tong-hop/kho-khan-de-xuat?kyId=&loai=` | 20.5 |
| `GET /api/don-vi/:id/ho-so?nam=` | 20.4, kèm id đơn vị trước, sau |
| `GET /api/xuat/so-lieu.xlsx`, `GET /api/xuat/nhiem-vu.xlsx`, `GET /api/xuat/bao-cao.docx`, mỗi tuyến nhận `?kyId=` hoặc `?nam=` (đúng một trong hai) | tệp; tên tệp do máy chủ đặt |

Không tuyến nào nhận tham số sắp xếp. `khoa` sai mẫu → `400`; `khoa` đúng mẫu nhưng không ứng với số nào → `404`. Kiểu trả về do `core-lead` khai trong `src/core/kieu.ts` theo bảng này; mọi con số bấm được là `SoBam`; mọi chỗ có thể thiếu số là `number | null`.

### 20.11. Bảo mật thêm (`security-qa` kiểm thêm)

1. Đơn vị và Quản trị gọi mọi tuyến 20.10 → `403`; chưa đăng nhập → `401`; tệp xuất không mở được bằng địa chỉ chép lại khi chưa đăng nhập. Đơn vị không lấy được "mức giữa", cờ cao bất thường, hay bất kỳ số nào của đơn vị khác qua trang của mình.
2. Báo cáo `NHAP`, `DA_GUI`, `TRA_LAI` không làm đổi bất kỳ tổng nào (đổi số của một báo cáo chưa xác nhận rồi so toàn bộ phản hồi tổng hợp và ba tệp xuất).
3. Tổng trên biểu đồ = dòng cộng của bảng = ô cộng trong tệp Excel = số trong tệp Word, với cùng kỳ (test đọc lại tệp).
4. Không xếp hạng: quét mọi phản hồi và tệp xuất, không có trường thứ tự theo giá trị, không có các chữ ở 20.1 gắn với đơn vị; đổi số của một đơn vị không làm đổi thứ tự dòng.
5. Excel, Word: chữ do đơn vị viết (lý do chậm, khó khăn, đề xuất, tên mục) chép như chữ thường; không thành công thức, không thành trường của Word, không chèn được thẻ XML.
6. `khoa` không ghép vào truy vấn; thử chuỗi lạ, dài, ký tự điều khiển. Bốn điều phải đúng ở 20.2.9 với mọi `khoa` mà các trang phát ra.
7. Tải nặng theo mục tiêu ở 20.1.
8. Nhật ký xuất không chứa số liệu, tên đơn vị.

### 20.12. Phân công

| Giai đoạn | Ai | Việc |
|---|---|---|
| A (song song) | `ui-layout` | Thành phần hiển thị và CSS: thanh tiến độ, biểu đồ cột theo quý, dải theo loại đơn vị, bảng từng đơn vị (ba mức đậm nhạt có dấu hiệu ngoài màu, ô cao bất thường), danh sách đơn vị của một con số, khối xuất báo cáo, các phần của hồ sơ đơn vị, thanh thẻ "Số liệu", mục "Số liệu" trên thanh mục chính; sửa `GIAO-DIEN.md` 9.3, 10.2 đến 10.4 từ "đề xuất" thành đã chốt; INFO-81 |
| A (song song) | `core-lead` | `src/core/tong-hop.ts`, `src/core/dam-nhat.ts`, kiểu ở `src/core/kieu.ts`, `src/services/tong-hop-service.ts`, ba dịch vụ xuất (`xuat-so-lieu-service`, `xuat-nhiem-vu-service`, `xuat-word-service`); nhật ký, nhãn; phần máy chủ của INFO-78 |
| A (song song) | `ops-docs` | Rà bộ mẫu (chỉ đọc): báo Leader khối nào của trang Tổng quan, Số liệu, Bảng từng đơn vị sẽ trống hoặc toàn số 0 với bộ mẫu hiện có; đề xuất phần bổ sung nhỏ nhất, **chưa sửa tệp** |
| B | `backend` | Tuyến 20.10, kiểm tham số, giới hạn tần suất xuất, controller |
| C | `frontend` | Các trang 20.8; INFO-77, phần trang của INFO-78 |
| D | `ops-docs` | `docs/HUONG-DAN-DUNG-THU-DOT-5.md` (đo trên bản dựng thật, theo đúng thứ tự bài), sửa hướng dẫn cũ nếu trang cũ đổi, hướng dẫn cập nhật đợt 4 lên đợt 5 |
| E | `security-qa` | Hai phần như đợt 4: máy chủ trước, trang và hướng dẫn sau |

Không có migration mới ở đợt 5 (bộ tính chỉ đọc). Nếu thật cần thì theo quy tắc ở 19.12 điểm 7 (INFO-71).

### 20.13. Việc nhỏ chuyển từ kiểm toán đợt 4, phần 3 (làm trong đợt 5)

- **INFO-77 (`frontend`):** trên trang một mục của Ban, câu "Danh sách dưới đây có thể chưa đủ." nằm dưới danh sách. Đổi câu ở 19.12 điểm 7 thành: "Danh mục rất lớn nên máy mới dò được một phần. Danh sách trên đây có thể chưa đủ."
- **INFO-78 (`core-lead`, `frontend`):** tách hai ý ở phản hồi thêm, sửa, khôi phục mục của đơn vị: `coTheTrungConNua` (đã thấy hơn 5 mục) giữ nghĩa cũ **chỉ khi có ít nhất một câu nhắc**; thêm `coTheTrungChuaDoHet: boolean` (máy hết ngân sách). Trang đơn vị: chưa thấy mục nào mà chưa dò hết thì hiện "Danh mục của đơn vị rất lớn nên máy chưa so hết. Xem lại danh sách đã khai để không khai hai lần." Trang một mục của Ban: danh sách rỗng thì không hiện danh sách rỗng, chỉ hiện dòng lưu ý.
- **INFO-81 (`ui-layout`):** nhãn xã, phường dài từ ba dòng: góc nút "Gỡ" không lấn ra ngoài đường bo của nhãn.
- **Để sau (đợt đưa lên Internet):** INFO-80 (phân trang danh sách mục của chính đơn vị ở mức trần), INFO-79 (đo lại trên máy chủ thật).

### 20.14. Bổ sung của Leader trong lúc thực thi

1. **Sau giai đoạn A (báo cáo của `core-lead`, `ui-layout`, `ops-docs`):**
   - **Bộ mẫu không đổi.** Số đối chiếu độc lập (tính thẳng từ `mocks/`, không qua mã) khớp bộ tính: quý I/2027 có 8 đơn vị đã xác nhận, 12 số chung tính trên 8/22 đơn vị phải nhập số, tình hình báo cáo tính trên 23 đơn vị.
   - **Mỗi con số sinh từ chính `khoa` của nó:** máy tính danh sách đơn vị trước, con số là số dòng hoặc tổng của danh sách đó. Nhờ vậy số trên trang và danh sách mở ra không thể lệch nhau.
   - **Số bấm được là liên kết** (điều hướng), không phải nút: mở `/tong-hop/danh-sach?khoa=…`; tên đơn vị mở `/don-vi/:id`. Thành phần của `ui-layout` nhận `renderLienKet` để `frontend` đưa `Link` vào.
   - **Việc giao riêng:** số việc, số có thời hạn, mỗi quý, mỗi năm là số của **danh mục**, không do đơn vị tạo nên, nên là liên kết sang trang Danh mục nhiệm vụ. Số đơn vị và bảy nhóm tình trạng thì mở danh sách đơn vị như mọi số khác.
   - **"Báo cáo quý chờ xác nhận"** ở khối việc cần xử lý trước đếm trên **mọi kỳ đang mở** (bằng số trên thanh mục), trang ghi rõ "ở các kỳ đang mở".
   - **Hồ sơ đơn vị** hiện số của mọi báo cáo quý đã có bản ghi, kèm nhãn tình trạng (Ban vốn đọc được báo cáo của đơn vị ở mọi tình trạng từ đợt 3); cột "Từ đầu năm" chỉ cộng báo cáo đã xác nhận. Bảng từng đơn vị vẫn chỉ hiện `DA_GUI` và `DA_XAC_NHAN` (20.3).
   - **Cả năm** không có tỷ lệ thu hồi và tỷ lệ giải quyết đơn (đặc tả không nêu cách tính cho cả năm); bản Word cả năm ghi tỷ lệ của từng quý.
   - **Ngưỡng "lớn nhất dưới 4"** với ô tiền hiểu là 4 triệu đồng (số người đọc thấy).
   - **Bản Word:** phần khó khăn, đề xuất chỉ lấy báo cáo đã xác nhận (trang `/kho-khan-de-xuat` gồm cả báo cáo đã gửi); vượt 500 dòng thì ghi "Còn N dòng, xem ở trang Khó khăn, đề xuất." (sửa câu ở 20.7).
   - **Cỡ phản hồi:** mục tiêu 300 KB tính cho dữ liệu thường. Riêng khó khăn, đề xuất có trần cứng bằng số đơn vị × 2.000 ký tự (đo được 551 KB khi cả 192 đơn vị viết kín hai ô); không phân trang để Ban đọc liền một mạch.
   - **INFO-78 (chốt):** `coTheTrungConNua` bật khi có ít nhất một câu nhắc và (đã thấy hơn 5 mục hoặc máy chưa dò hết); `coTheTrungChuaDoHet` báo riêng, kể cả khi không có câu nhắc nào.
   - **Chữ của danh mục gốc** có "sau sắp xếp" (CHUNG-02) và "người đứng đầu" (tên số liệu): đó là chữ của Kế hoạch, không gắn với đơn vị, không phải xếp hạng. Phép quét chữ cấm bỏ qua chữ lấy từ danh mục.
   - **Số đo của `core-lead`** ở 192 đơn vị × 4 quý, một đơn vị 5.000 mục tài sản: tổng quan 80 ms, số liệu 99 ms, bảng đơn vị 163 ms (125 KB), danh sách một số 66 ms, hồ sơ 90 ms, hai tệp Excel dưới 310 ms, Word 480 đến 605 ms (giữ luồng chính khoảng 370 ms). Không cần luồng phụ.
   - **Hàm cho `backend`:** `dv.tongHop.tongQuan`, `soLieu`, `bangDonVi`, `donViCuaSo`, `khoKhanDeXuat`, `hoSo`; `dv.xuatSoLieu.xuatExcel`, `dv.xuatNhiemVu.xuatExcel`, `dv.xuatWord.xuatWord`. Controller kiểm "đúng một trong `kyId`, `nam`", độ dài `tim`, giới hạn tần suất xuất.
2. **Sau giai đoạn B (`backend`):** chín tuyến ở `src/api/routes/dot-5.ts`. **Bốn tệp xuất** (ba tệp của đợt 5 và `GET /api/tai-san/xuat-excel` của đợt 4) dùng **chung một bộ đếm** 30 lượt mỗi 15 phút cho một tài khoản và chung luật "mỗi tài khoản một lượt tại một thời điểm" (lệnh thứ hai trong lúc lệnh đầu chưa xong nhận `429`). Tuyến xuất của đợt 4 trước đây chỉ có giới hạn tần suất; nay thêm luật một lượt (sửa câu "như đợt 4" ở 20.6). Xem trước và tệp mẫu Excel của đơn vị vẫn đếm riêng. Hàm trả tệp dùng chung: `src/controllers/gui-tep.ts`.
3. **Sau giai đoạn C (`frontend`) và lượt Leader tự xem trang thật:**
   - **Hai mẫu số trên trang:** Tổng quan ghi theo mọi đơn vị (ví dụ 8/23), `/so-lieu` và `/bang-don-vi` ghi theo đơn vị phải nhập số (8/22). Hai trang sau thêm câu cố định ngay sau câu phạm vi: "Chỉ tính các đơn vị phải nhập 12 số chung."
   - **Bảng từng đơn vị:** dòng của đơn vị chưa nộp hoặc đang bị trả lại không lặp "Chưa có số liệu" ở 12 ô; 12 ô gộp thành một ô ghi "Chưa nộp báo cáo" hoặc "Báo cáo đang bị trả lại". Ô mà đơn vị đã nộp nhưng đánh dấu chưa có số liệu hiện "–" (chữ đầy đủ ở chú giải và cho trình đọc màn hình). Bộ lọc "còn ô chưa có số liệu" chỉ xét báo cáo đã nộp. Trên điện thoại mỗi đơn vị là một khối thu gọn được.
   - **Việc vừa có thời hạn vừa mỗi quý** (CHUNG-03): một tiêu đề, hai thanh (thanh bảy nhóm rồi thanh hai đoạn).
   - **Hồ sơ đơn vị:** sáu số tự tính hiện thành bảng theo quý (để thấy đủ các quý); ô "tạm tính" có chữ "tạm tính", ô không tính được ghi "Chưa tính được"; lý do chi tiết xem ở báo cáo quý của đơn vị (có liên kết). Phần dự án, nhà đất là bốn số mỗi loại và liên kết sang danh sách đã lọc theo đơn vị, thay cho danh sách mục của đợt 4 (hướng dẫn đợt 4 sửa theo).
   - **INFO-77, INFO-78 trên trang một mục của Ban:** có danh sách và máy chưa dò hết: "Danh mục rất lớn nên máy mới dò được một phần. Danh sách trên đây có thể chưa đủ."; **danh sách rỗng** và máy chưa dò hết: "Danh mục rất lớn nên máy mới dò được một phần và chưa thấy mục nào có thể trùng."
   - **Số đối chiếu trên trang thật (`frontend` đo):** dòng cộng quý I/2027 đúng 18, 5, 10, 2, 1, 4, 32, 17, 23, 5, 17, 10; biểu đồ và bảng lệch 0 ở 24 cặp; 349 `khoa` trên trang khớp API; thanh mục chính sáu mục ở 1024px nằm một dòng.
4. **Câu so với quý trước khi hai quý tính trên số đơn vị khác nhau (sửa 20.2.5, sau góp ý của `ops-docs` khi đo trang thật):** câu cũ "Giảm 16 so với quý I/2027, giảm 9 lần. Hai quý tính trên số đơn vị khác nhau nên chỉ để tham khảo." dễ bị đọc thành số thật trong lúc quý mới có vài đơn vị được xác nhận. Từ nay, khi số đơn vị đã xác nhận của hai quý khác nhau, câu là: "Chưa so sánh được: quý II/2027 tính trên 1 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: giảm 16." (phần cuối là "tăng N", "giảm N" hoặc "không đổi"; **không ghi số lần**). Khi hai quý tính trên cùng số đơn vị thì giữ bảng câu ở 20.2.5. Hằng số `CAU_KHAC_SO_DON_VI` bỏ.
5. **Hình thức các trang tổng hợp sau lượt rút gọn (Leader đo trên trang thật, bề rộng 375px và 1280px):**
   - **Việc giao riêng trên Tổng quan** là **một bảng** "Việc giao riêng theo nhóm", mỗi nhóm một dòng (đơn vị, số việc, có thời hạn, mỗi quý, mỗi năm và bảy cột tình trạng), thay cho 13 thanh tiến độ. Mọi số trong bảng vẫn bấm được.
   - **Hàng "Đi tới"** ở đầu Tổng quan: sáu liên kết nhảy tới sáu khối (tình hình báo cáo, việc cần xử lý trước, việc chung, việc giao riêng, dự án và nhà đất, xuất báo cáo).
   - **Trên điện thoại** các bảng nhiều cột thu thành từng dòng mở ra được; dòng thu gọn có một câu tóm tắt do trang ghép từ số của máy chủ (ví dụ "1 đơn vị, 6 việc, 0 quá hạn"; "12 đơn vị, 7 chưa nộp"). Tổng quan ở 375px dài 9.692px (trước 20.912px); Bảng từng đơn vị 3.790px (trước 17.057px).
   - **Ba lựa chọn của `frontend` được nhận:** chú giải thứ hai "Tên đầy đủ các cột" dưới Bảng từng đơn vị (tiêu đề cột dùng tên rút gọn); tên đầy đủ của cột kèm đơn vị tính; ở Hồ sơ đơn vị, liên kết "Lý do xem ở báo cáo quý của đơn vị." mở đúng báo cáo của kỳ qua `?baoCao=<kỳ>`.
   - **Bản Word** khổ A4 **ngang**, có chữ "DỰ THẢO" và câu "Thể thức sẽ chỉnh theo mẫu của Ban" cho tới khi Ban cung cấp mẫu thể thức (đặc tả mục 17). **Bản Word cả năm** có thêm bảng "Tỷ lệ theo từng quý" (tỷ lệ thu hồi, tỷ lệ giải quyết đơn toàn tỉnh của từng quý đã có báo cáo được xác nhận), đúng câu ở điểm 1.
6. **Sau kiểm toán phần 1 (phía máy chủ; không có phát hiện từ mức Thấp trở lên, chín ghi chú INFO-82 đến INFO-90):**
   - **"Chưa tính được" và "Chưa có số liệu" (INFO-82, sửa cách ghi ở 20.2 và 20.7):** ô tổng của số tự tính ghi **"Chưa tính được"** khi có đơn vị đã xác nhận nhưng không đơn vị nào tính được; ghi "Chưa có số liệu" (Word, trang) hoặc "–" (Excel) chỉ khi không có báo cáo nào được xác nhận. Áp dụng cho trang `/so-lieu`, Word theo quý, Word cả năm (kể cả hai dòng cuối quý gần nhất và bảng tỷ lệ), Excel theo quý và cả năm.
   - **Câu ghi chú khi có đơn vị chưa tính được (INFO-83):** Word theo quý: "Quý I/2027: 1 đơn vị đã xác nhận nhưng chưa tính được, không nằm trong tổng và tỷ lệ."; bảng "Tỷ lệ theo từng quý" của Word cả năm: "…, không nằm trong tỷ lệ."; Excel giữ "…, không nằm trong tổng.". Số đơn vị trong câu là số đơn vị có **ít nhất một** số tự tính chưa tính được.
   - **`HEAD` vào bốn đường dẫn xuất tệp (INFO-84):** sau khi qua kiểm đăng nhập và quyền (`401`, `403` giữ nguyên) thì trả `405 METHOD_NOT_ALLOWED` kèm `Allow: GET`; không dựng tệp, không trừ lượt, không ghi nhật ký. Lớp chặn: `src/api/middleware/chi-nhan-get.ts`.
   - **Việc đã qua thời hạn mà đơn vị chưa khai gì (INFO-86):** giữ thiết kế 17.3.2 (xếp "Chưa có số liệu", không xếp "Quá hạn"); dòng "Đơn vị có việc quá hạn" ở Tổng quan ghi thêm: "Chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn; các việc đó nằm ở nhóm "Chưa có số liệu"."
   - **Ký tự định dạng không nhìn thấy (INFO-89):** bước chuẩn hóa chữ ở cửa vào (`chuanHoaTen`, `chuanHoaDoanVan`, `boDau`) và bước làm sạch khi xuất Excel, Word bỏ mọi ký tự nhóm `\p{Cf}` (đảo chiều chữ, khoảng trắng không độ rộng...), bỏ trước khi ghép NFC.
   - **Số tiền âm nhỏ hơn 1 triệu đồng (INFO-88):** hiện "-0,5".
   - **Để lại:** INFO-85 (cờ cao bất thường khi mức giữa bằng 0 hoặc 1: hỏi người dùng); INFO-87 (giới hạn số lần gọi sáu đường dẫn tổng hợp: làm ở đợt gia cố khi mở ra Internet).

## 21. ĐỢT 6: quản trị danh mục, ngưỡng cảnh báo, sao lưu và phục hồi, hướng dẫn sử dụng

Căn cứ: đặc tả mục 3.1 (Quản trị: "sửa danh mục nhiệm vụ, biểu số liệu, kỳ báo cáo"; không sửa số liệu đơn vị), mục 9 ("Ngưỡng cảnh báo do quản trị sửa được"), mục 12 (nhật ký ghi "sửa danh mục"; "Có lệnh sao lưu và phục hồi, kèm hướng dẫn tiếng Việt"), mục 13 ("nằm trong cơ sở dữ liệu để sửa từ giao diện"; "ẩn, không xóa"; "Đổi tên không làm mất số liệu các kỳ trước. Ô mới chỉ tính từ kỳ được thêm."; "Sao lưu trước mỗi lần cập nhật"), mục 15.

**Đạt khi:** thêm một ô số liệu và một nhiệm vụ mà không phải sửa mã; phục hồi được từ bản sao lưu.

Nền đã có từ các đợt trước (không làm lại): `NhiemVu.anTuLuc`, `ChiTieu.anTuLuc`, `ChiTieu.tuKyId`, bảng `CauHinh` với sáu khóa `nguong.*` và `docNguong()`; `oCuaDonVi(ds, donVi, denNgay)` đã lọc ô theo kỳ bắt đầu; mọi trang nhập, tổng hợp, tệp xuất đọc danh mục từ CSDL (rà ngày 30/12/2026 trên mã của đợt 5: mã ô viết cứng chỉ còn ở công thức và quy tắc: S03, S04, S05, S07, S08, S09, S10, S11). Chưa có: `NhiemVu.tuKyId`; cột `phienBan` ở `NhiemVu`, `ChiTieu`, `DonVi`; mọi thứ ở 21.3 đến 21.8.

### 21.1. Quyền

Thêm hai quyền hạn, chỉ `QUAN_TRI` có: `danh_muc.sua` (nhiệm vụ, biểu số liệu, ngưỡng, sửa đơn vị) và `sao_luu.thuc_hien` (xem tình trạng sao lưu, bấm "Sao lưu ngay"). Quản trị vẫn **không** có `du_lieu.xem_tat_ca`: các trang quản trị danh mục chỉ hiện số đếm "bao nhiêu đơn vị đã khai", không hiện số liệu, minh chứng, tệp của đơn vị.

Tài khoản mẫu: nếu về sau có tài khoản quản trị mẫu thì các lệnh của đợt 6 cũng theo câu 'Tài khoản mẫu không thao tác trên dữ liệu thật.' (hiện không có tài khoản quản trị mẫu).

### 21.2. Quy tắc chung "áp dụng cho kỳ nào"

Một ô số liệu, một việc lặp lại (mỗi quý, mỗi năm) **áp dụng cho kỳ K** khi:

- kỳ bắt đầu của nó (`tuKyId`) trống hoặc có ngày cuối không sau ngày cuối của K; **và**
- nó chưa bị ẩn, hoặc ngày cuối của K trước ngày ẩn (`anTuLuc`, tính theo ngày Việt Nam).

Nghĩa là: ẩn hôm nay thì các quý đã kết thúc vẫn giữ nguyên biểu và số đã nhập; từ quý đang diễn ra trở đi không còn. Hiện lại thì bỏ ngày ẩn; các quý nằm trong khoảng đã ẩn sẽ có ô đó ở tình trạng "chưa có số liệu". Một hàm thuần duy nhất `apDungChoKy()` ở `src/core/danh-muc.ts`; `oCuaDonVi()`, `viecThuongXuyen()`, bộ tính tổng hợp, ba tệp xuất đều gọi hàm này. `docChiTieu()` và `docDanhMuc()` thôi lọc `anTuLuc: null` ở truy vấn, chuyển sang lọc theo kỳ.

Việc **có thời hạn** không gắn với kỳ: ẩn là ra khỏi danh sách phải làm và mọi số đếm từ lúc ẩn; dữ liệu đã khai còn nguyên.

`NhiemVu` thêm cột `tuKyId` (migration `dot_6`, trống = từ đầu; 79 việc gốc để trống): việc lặp lại thêm sau chỉ tính từ kỳ được thêm, để báo cáo các quý trước không thành thiếu. Cùng migration: `NhiemVu`, `ChiTieu`, `DonVi` thêm cột `phienBan Int @default(0)` (khóa lạc quan cho các lệnh sửa ở 21.3, 21.4, 21.6). Migration chỉ thêm cột, không đổi, không xóa dữ liệu; viết trong một giao dịch như các đợt trước.

### 21.3. Nhiệm vụ (`/quan-tri/nhiem-vu`)

- **Thêm việc** vào một trong 14 nhóm có sẵn. Mã tự cấp: mã nhóm + số kế tiếp hai chữ số (ví dụ `CHUNG-11`), không dùng lại số của việc đã ẩn. Trường: nội dung (đến 1.000 ký tự), tên rút gọn (đến 60 ký tự; bắt buộc với việc chung vì trang Tổng quan dùng), thời hạn (ngày, có thể trống), chu kỳ (không lặp / mỗi quý / mỗi năm), cần nộp (đến 300 ký tự), hai cờ (phải có bản PDF; chỉ đánh dấu gửi theo đường văn bản mật). Cột "Thời hạn" hiển thị (`thoiHanGhi`) do máy ghép từ ngày và chu kỳ theo đúng cách viết của danh mục gốc ("30/9/2026, sau đó mỗi quý"; "Mỗi quý"), Quản trị không gõ tay. Phải có ít nhất thời hạn hoặc chu kỳ. Việc lặp lại: kỳ bắt đầu mặc định là kỳ quý đang mở mới nhất, không có thì kỳ chưa mở gần nhất; không chọn được kỳ đã khóa.
- **Việc mới tự có ở mọi đơn vị thuộc nhóm** (danh sách việc của đơn vị tính từ danh mục, không phải từ bản ghi). Trước khi lưu, trang nêu rõ: "Việc này sẽ hiện ở N đơn vị." và nếu thời hạn đã qua: "Thời hạn đã qua: N đơn vị sẽ thấy việc này quá hạn ngay." (phải gõ lại mã xác nhận).
- **Sửa:** nội dung, tên rút gọn, cần nộp: sửa tự do. Thời hạn, chu kỳ, hai cờ: khi đã có đơn vị khai việc này thì trang nêu số đơn vị bị ảnh hưởng và phải gõ xác nhận (tình trạng đúng hạn, quá hạn tính lại theo thời hạn mới; không sửa dữ liệu đơn vị đã khai). Không đổi mã, không chuyển nhóm.
- **Ẩn / hiện lại** (không xóa): theo 21.2. Trang nêu số đơn vị đã khai trước khi ẩn.
- Không thêm, không xóa, không sửa nhóm (nhóm gắn với mục IV của CTr 27 và cột "Mục việc riêng" của tệp danh sách).
- **Việc không còn áp dụng (gộp INFO-35.1):** việc đã ẩn, hoặc việc nằm ngoài tập việc của đơn vị sau khi đơn vị đổi loại hay đổi nhóm việc riêng, mà đơn vị **đã khai**: không tính vào đâu, nhưng đơn vị và người của Ban vẫn mở xem được (chỉ đọc) ở khối thu gọn "Việc không còn áp dụng" cuối trang Việc của đơn vị và cuối hồ sơ đơn vị. Đường dẫn cũ tới việc đó trả trang chỉ đọc, không trả 404. Tệp minh chứng vẫn tải được theo đúng quyền cũ.

### 21.4. Biểu số liệu (`/quan-tri/bieu-so-lieu`)

- **Thêm ô:** mã theo mẫu `^[A-Z]{1,3}[0-9]{1,2}$`, không trùng (kể cả ô đã ẩn; trang gợi ý mã kế tiếp, ví dụ `S13`); tên (đến 200 ký tự); đơn vị tính (đến 30); kiểu đếm hoặc tiền; căn cứ (đến 300); ai báo (đến 100); thuộc biểu: số chung, hoặc số riêng của Công an, Viện Kiểm sát, Tòa án; **kỳ bắt đầu** (bắt buộc): mặc định là kỳ quý sớm nhất chưa có báo cáo nào đã gửi; không chọn được kỳ đã khóa. Chọn kỳ đã có báo cáo đã gửi hoặc đã xác nhận thì trang cảnh báo: "N đơn vị đã gửi báo cáo kỳ này. Ô mới ở các báo cáo đó là 'chưa có số liệu'; muốn có số thì Phòng 2 trả lại để đơn vị bổ sung." Ô mới xếp cuối biểu của nó.
- **Sửa:** tên, đơn vị tính, căn cứ, ai báo: sửa tự do, số liệu các kỳ trước giữ nguyên (số liệu gắn theo `chiTieuId`). Mã, kiểu, thuộc biểu: chỉ sửa được khi ô chưa có số liệu nào.
- **Ẩn / hiện lại:** theo 21.2. Tám ô hệ thống dùng trong công thức mục 5.3 và quy tắc mục 9 (S03, S04, S05, S07, S08, S09, S10, S11) không ẩn được, không đổi kiểu; trang ghi rõ lý do. Danh sách tám ô nằm ở một hằng số trong `src/core` (đã có rải rác, gom về một chỗ).
- **Test nghiệm thu của đợt (mục 15):** qua API, thêm ô `S13` và việc `CHUNG-11`; không sửa tệp mã nào; kiểm chúng có ở: biểu nhập của đơn vị (kỳ áp dụng), kết quả kiểm tra khi gửi, bảng từng đơn vị, biểu đồ, hồ sơ đơn vị, Excel số liệu, Excel nhiệm vụ, bản Word; và **không** có ở kỳ trước kỳ bắt đầu.

- **Con số trong câu chữ không viết cứng:** mọi câu trên trang, trong Excel, Word đang ghi "12 số chung", "10 việc chung" lấy con số từ danh mục của kỳ đang xem (cả năm: kỳ quý gần nhất của năm có trong tệp). Thêm ô `S13` thì các câu đó thành "13 số chung" ở những kỳ ô mới áp dụng. Tên biến, chú thích trong mã không cần đổi.

### 21.5. Ngưỡng cảnh báo (`/quan-tri/nguong-canh-bao`)

Sáu ngưỡng ở 18.2, mỗi ngưỡng một ô số có giới hạn: gấp bao nhiêu lần mức giữa (2 đến 100, mặc định 10); chiếm bao nhiêu phần trăm tổng (10 đến 100, mặc định 50); ít nhất bao nhiêu đơn vị có số liệu (3 đến 50, mặc định 5); số từ bao nhiêu trở lên mới xét (1 đến 1.000, mặc định 10); tăng giảm gấp bao nhiêu lần so với quý trước (2 đến 100, mặc định 5); số từ bao nhiêu trở lên mới xét tăng giảm (1 đến 1.000, mặc định 10). Nút "Về mặc định". Cảnh báo tính lại theo ngưỡng mới mỗi lần mở trang (không lưu cứng), trang ghi rõ điều này. Nhật ký `cau_hinh.sua` kèm giá trị trước và sau.

### 21.6. Sửa đơn vị (việc hẹn từ đợt 1, mục 6.5)

Quản trị sửa được tên, loại đơn vị, mục việc riêng, biểu số riêng của một đơn vị (không xóa đơn vị). Vào từ nút "Sửa đơn vị" trên trang `/don-vi/:id` (chỉ Quản trị thấy), trang sửa ở `/quan-tri/don-vi/:id/sua`. Tên mới đi qua đúng bộ chuẩn hóa của lúc nhập (`chuanHoaTen`), `tenKhongDau` tính lại. Trước khi lưu, trang liệt kê: số việc sẽ thêm, số việc đã khai sẽ thành "không còn áp dụng" (21.3), biểu số riêng thay đổi. Phải gõ xác nhận khi có việc đã khai bị ảnh hưởng. Tên mới không trùng tên đơn vị khác (so đúng như lúc nhập danh sách: cùng hàm `khoaTen`, có giữ dấu). Nhật ký `don_vi.sua` kèm trước và sau. Không sửa đơn vị mẫu thành đơn vị thật và ngược lại.

Giới hạn để không làm sai số đã chốt:

- **Đổi loại đơn vị** (xã, phường / sở, ngành / cơ quan có việc riêng): được phép, coi là sửa cho đúng. Trang nói rõ trước khi lưu: "Số liệu của đơn vị ở mọi kỳ, kể cả kỳ đã khóa, sẽ chuyển sang loại mới trong các bảng tổng hợp. Tổng toàn tỉnh không đổi." Phải gõ xác nhận khi đơn vị đã có báo cáo quý hoặc số liệu nền đã xác nhận.
- **Đổi mục việc riêng làm đơn vị chuyển giữa "phải nhập số chung" và "không nhập"** (thêm hoặc bỏ nhóm miễn việc chung), hoặc **đổi biểu số riêng**: từ chối (`409`) khi đơn vị đã có báo cáo quý đã gửi hoặc đã xác nhận ở bất kỳ kỳ nào, hoặc số liệu nền đã gửi hoặc đã xác nhận; câu báo: "Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ." Chưa có thì cho đổi.
- Không đổi `laMau`. Không đổi tên đăng nhập của tài khoản đơn vị (tên đăng nhập không suy ra lại từ tên mới).

**INFO-75:** trang nhập danh sách hiện lời nhắc khi hệ thống còn dữ liệu mẫu: "Hệ thống đang có dữ liệu mẫu. Bản chính thì xóa dữ liệu mẫu trước khi nhập đơn vị thật." Không chặn (bài dùng thử đợt 1 cần nhập khi còn mẫu).

### 21.7. Sao lưu và phục hồi

- Thư mục `THU_MUC_SAO_LUU` (mặc định `./sao-luu`, hướng dẫn khuyên đặt ở ổ đĩa khác hoặc ổ ngoài), nằm ngoài thư mục phục vụ web:
  - `csdl/nq04-<yyyymmdd-hhmmss>.db`: bản chụp CSDL **nhất quán khi máy chủ đang chạy** (dùng `VACUUM INTO` có tham số, hoặc API sao lưu của `better-sqlite3`; không chép thô tệp `.db`), kèm tệp `.json` ghi: giờ chụp, phiên bản phần mềm, danh sách migration đã chạy, kích thước, SHA-256, số đơn vị, số tài khoản, số báo cáo, số tệp.
  - `tep/`: bản sao kho tệp PDF, **chỉ thêm** (tệp trong kho không đổi tên, không đổi nội dung, nên mỗi lần chỉ chép tệp chưa có), đối chiếu SHA-256 với bảng `Tep`; tệp thiếu hoặc sai băm thì ghi vào tệp `.json` và báo trên trang.
- `npm run sao-luu` và `sao-luu.bat`. Tự chạy mỗi ngày vào giờ `SAO_LUU_TU_DONG_GIO` (mặc định 1 giờ sáng; để trống thì tắt), giữ `SAO_LUU_GIU_SO_BAN` bản CSDL gần nhất (mặc định 30; tệp PDF không xóa). Quản trị bấm "Sao lưu ngay" ở `/quan-tri/sao-luu` (mỗi lúc một lượt, tối đa 6 lượt mỗi giờ). Trang hiện danh sách bản sao lưu (giờ, cỡ, kết quả), và cảnh báo trên trang Quản trị khi quá 2 ngày chưa có bản nào. **Không tải, không xóa, không phục hồi bản sao lưu qua trang web.** Nhật ký `sao_luu.tao` (giờ, cỡ, kết quả; không nội dung).
- `npm run phuc-hoi -- <tên bản>` và `phuc-hoi.bat` (không tham số thì liệt kê các bản và hỏi chọn theo số thứ tự): từ chối khi máy chủ còn chạy (máy chủ giữ một tệp khóa cạnh tệp CSDL trong lúc chạy, ghi mã tiến trình; lệnh phục hồi xét tệp khóa và thử gọi cổng đang cấu hình; tệp khóa của tiến trình đã chết thì không tính); kiểm SHA-256 của bản chụp và chạy `PRAGMA integrity_check` trên bản chụp; từ chối bản chụp của phiên bản mới hơn phần mềm đang cài (có migration mà phần mềm không biết); in bảng tóm tắt bản sắp phục hồi và dữ liệu hiện có (giờ chụp, số đơn vị, số tài khoản, số báo cáo, số tệp); phải gõ lại cụm từ xác nhận `PHUC HOI`; **không xóa gì:** tệp CSDL hiện có (và tệp `-wal`, `-shm` nếu có) được đổi tên thành `<tên>.truoc-phuc-hoi-<yyyymmdd-hhmmss>` ngay tại chỗ; kho tệp PDF chỉ được **thêm** các tệp còn thiếu từ bản sao lưu (tệp đang có mà sai băm so với bảng `Tep` của bản chụp thì đổi tên để sang bên rồi chép bản đúng vào; tệp tải lên sau lúc sao lưu nằm lại trong kho, không trang nào mở được vì CSDL không còn dòng trỏ tới); chép bản chụp vào chỗ tệp CSDL; chạy migration còn thiếu; xóa mọi phiên đăng nhập (mọi người đăng nhập lại); ghi nhật ký `sao_luu.phuc_hoi` vào CSDL vừa phục hồi; in kết quả kèm số tệp PDF thiếu (nếu có). Hỏng giữa chừng thì in rõ đã làm tới đâu và cách trả lại tệp cũ; không để hệ thống ở tình trạng nửa nọ nửa kia mà không báo.
- Bản sao lưu chứa toàn bộ số liệu và mã băm mật khẩu: hướng dẫn nêu rõ phải cất nơi an toàn, không gửi qua thư điện tử, không để ở thư mục chia sẻ. Tệp `.env` không nằm trong bản sao lưu (hướng dẫn nhắc chép riêng).
- `cai-dat.bat` (và lệnh cập nhật CSDL) **tự gọi sao lưu trước khi chạy migration** khi đã có CSDL (đặc tả mục 13).
- **Test nghiệm thu:** tạo dữ liệu có tệp PDF → sao lưu → sửa, thêm, xóa tệp trong kho → phục hồi → mọi bảng (trừ phiên đăng nhập, nhật ký thêm một dòng) và mọi tệp mà CSDL trỏ tới giống hệt lúc sao lưu (so băm); tệp CSDL cũ còn nguyên dưới tên mới; phục hồi bản hỏng (sai băm) bị từ chối và dữ liệu hiện có còn nguyên; phục hồi khi máy chủ đang chạy bị từ chối.

### 21.8. Hướng dẫn sử dụng

- `docs/huong-dan/don-vi.md`, `phong-2.md`, `lanh-dao.md`, `quan-tri.md`, `sao-luu-phuc-hoi.md` (`ops-docs`): từng bước, câu ngắn, không thuật ngữ, viết theo trang thật của bản dựng, chỉ dùng tên mẫu. Viết bằng **tập con Markdown** định sẵn (tiêu đề, đoạn, danh sách có số và không số, chữ đậm, bảng đơn giản; không HTML, không ảnh).
- Trang `/huong-dan` (mọi quyền, sau đăng nhập): hiện đúng bản của quyền đang đăng nhập (Quản trị thấy thêm bản sao lưu, phục hồi). Nội dung đóng gói tại chỗ lúc dựng (`?raw`), `frontend` viết bộ hiển thị nhỏ cho tập con trên: chỉ tạo phần tử chữ, không chèn HTML, không gọi ra ngoài, không thêm thư viện. Mục "Hướng dẫn" ở thanh mục chính của mọi quyền.
- Không dùng ảnh chụp màn hình trong hướng dẫn ở bản này (đổi trang là phải chụp lại); ảnh giao kèm mỗi đợt vẫn có.

### 21.9. Trang và API thêm

| Đường dẫn | Trang | Quyền |
|---|---|---|
| `/quan-tri/nhiem-vu` | 21.3 | `danh_muc.sua` |
| `/quan-tri/bieu-so-lieu` | 21.4 | `danh_muc.sua` |
| `/quan-tri/nguong-canh-bao` | 21.5 | `danh_muc.sua` |
| `/don-vi/:id` (phần Quản trị), `/quan-tri/don-vi/:id/sua` | nút "Sửa đơn vị" và trang sửa, 21.6 | `danh_muc.sua` |
| `/quan-tri/sao-luu` | 21.7 | `sao_luu.thuc_hien` |
| `/huong-dan` | 21.8 | đã đăng nhập |

Thanh mục con của Quản trị thêm bốn mục (thành chín): Nhiệm vụ, Biểu số liệu, Ngưỡng cảnh báo, Sao lưu; xếp sau "Kỳ báo cáo". Thanh mục chính của cả bốn quyền thêm mục "Hướng dẫn" ở cuối. `ui-layout` đo lại cả hai thanh ở 1024px và 375px.

API (mọi lệnh ghi: CSRF, zod chặt, khóa lạc quan `phienBan` → 409, nhật ký trong cùng giao dịch; ngưỡng không có `phienBan`: lệnh sửa gửi kèm sáu giá trị trang đã đọc, khác với CSDL thì 409):

| Tuyến | Việc |
|---|---|
| `GET /api/quan-tri/nhiem-vu` | cả việc đã ẩn, kèm số đơn vị có việc, số đơn vị đã khai |
| `POST /api/quan-tri/nhiem-vu/xem-truoc`, `POST /api/quan-tri/chi-tieu/xem-truoc` | xem trước ảnh hưởng, không ghi gì (vẫn cần CSRF như mọi `POST`) |
| `POST /api/quan-tri/nhiem-vu`, `PUT /api/quan-tri/nhiem-vu/:id`, `POST …/:id/an`, `POST …/:id/hien` | 21.3; lệnh cần xác nhận nhận `xacNhan` là mã việc |
| `GET /api/quan-tri/chi-tieu`, `POST`, `PUT …/:id`, `POST …/:id/an`, `POST …/:id/hien` | 21.4 |
| `GET /api/quan-tri/nguong`, `PUT /api/quan-tri/nguong`, `POST /api/quan-tri/nguong/mac-dinh` | 21.5 |
| `GET /api/quan-tri/don-vi/:id` (chỉ tên, loại, mục việc riêng, biểu số riêng, `phienBan`), `POST /api/quan-tri/don-vi/:id/xem-truoc-sua` (không ghi gì), `PUT /api/quan-tri/don-vi/:id` | 21.6 |
| `GET /api/quan-tri/sao-luu`, `POST /api/quan-tri/sao-luu` | 21.7 |

Mã nhật ký thêm: `danh_muc.them_viec`, `danh_muc.sua_viec`, `danh_muc.an_viec`, `danh_muc.hien_viec`, `danh_muc.them_o`, `danh_muc.sua_o`, `danh_muc.an_o`, `danh_muc.hien_o`, `cau_hinh.sua`, `don_vi.sua`, `sao_luu.tao`, `sao_luu.phuc_hoi`.

### 21.10. Giả định của đợt 6 (báo người dùng)

1. Không thêm, xóa, sửa 14 nhóm việc; chỉ thêm, sửa, ẩn việc trong nhóm.
2. Ẩn một ô số liệu hay một việc lặp lại: các quý đã kết thúc giữ nguyên, từ quý đang diễn ra trở đi không còn.
3. Tám ô dùng trong công thức và quy tắc kiểm tra không ẩn được.
4. Việc mới có ở mọi đơn vị thuộc nhóm ngay khi thêm; việc lặp lại mới chỉ tính từ kỳ được thêm.
5. Sao lưu tự động mỗi ngày lúc 1 giờ sáng, giữ 30 bản gần nhất; phục hồi chỉ làm trên máy chủ, không làm qua trang web.
6. Hướng dẫn trong hệ thống không có ảnh.
7. Quản trị sửa được tên, loại, nhóm việc riêng của đơn vị; không xóa đơn vị.
8. Đổi loại đơn vị thì số của đơn vị ở mọi kỳ chuyển sang loại mới trong bảng tổng hợp (tổng toàn tỉnh không đổi). Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận thì không đổi được việc có nhập số chung hay không, và không đổi được biểu số riêng.
9. Thêm một ô số chung thì các câu "12 số chung" tự thành "13 số chung" ở những kỳ ô mới áp dụng.
10. Phục hồi không xóa gì: tệp dữ liệu cũ được đổi tên để lại bên cạnh; người quản trị tự xóa khi đã chắc.

### 21.11. Bảo mật thêm (`security-qa` kiểm thêm)

1. Chỉ `QUAN_TRI` gọi được các tuyến 21.9 (trừ `/huong-dan` là trang tĩnh); ba quyền còn lại `403`; chưa đăng nhập `401`.
2. Quản trị vẫn không đọc được số liệu, minh chứng, tệp của đơn vị qua bất kỳ tuyến mới nào (chỉ số đếm).
3. Sửa danh mục không làm đổi số liệu đã xác nhận của các kỳ đã khóa; tổng các kỳ trước kỳ bắt đầu không đổi khi thêm ô; ẩn rồi hiện lại không mất số liệu.
4. Nội dung Quản trị gõ (tên ô, nội dung việc) đi tới trang của 192 đơn vị, Excel, Word: không thành HTML, công thức, trường Word; giới hạn độ dài; ký tự điều khiển.
5. Sao lưu: tên bản do máy chủ đặt; lệnh phục hồi không nhận đường dẫn ngoài thư mục sao lưu (`..`, đường dẫn tuyệt đối, liên kết tượng trưng); thư mục sao lưu không phục vụ qua web; bản sao lưu không chứa `.env`; quyền thư mục; "Sao lưu ngay" có giới hạn tần suất và không chạy chồng; đĩa đầy thì báo lỗi rõ, không để lại bản dở mang tên hợp lệ.
6. Phục hồi: bản sai băm bị từ chối; dữ liệu hiện có không bị xóa; phiên đăng nhập cũ không còn dùng được.
7. Bộ hiển thị hướng dẫn: không chèn HTML; liên kết chỉ trong trang. Nội dung hướng dẫn của mọi quyền nằm chung trong gói giao diện; hướng dẫn không chứa bí mật nên chấp nhận, `security-qa` kiểm rằng trong năm bản không có tên đơn vị thật, tên đăng nhập thật, mật khẩu, đường dẫn máy chủ.
8. Ngưỡng: giá trị ngoài giới hạn, không phải số, `NaN`, số rất lớn → `400`; ngưỡng hỏng trong CSDL thì dùng mặc định (đã có).

### 21.12. Việc nhỏ chuyển từ kiểm toán đợt 5 (làm trong đợt 6)

| Mã | Việc | Ai |
|---|---|---|
| INFO-92 | 56 con số của danh mục ở Tổng quan mở cả trang `/nhiem-vu`: trang này thêm neo theo nhóm (`#nhom-<mã nhóm>`), liên kết từ Tổng quan trỏ thẳng tới nhóm, và trang có liên kết "Quay lại" khi được mở từ Tổng quan | `frontend`, `core-lead` (đường dẫn trong `SoBam` nếu cần) |
| INFO-93 | Khối "Cả năm" của `/so-lieu` ghi "Chưa tính được" đúng như Word và Excel (20.14 điểm 6) | `frontend` (và `core-lead` nếu thiếu trường) |
| INFO-94 | `tenKhongDau` đã lưu từ trước không được tính lại sau khi đổi bộ chuẩn hóa: lệnh cập nhật CSDL của đợt 6 tính lại `tenKhongDau` cho mọi đơn vị (chỉ cột tìm kiếm; **không** tự đổi `ten`). Tên đang lưu có ký tự vô hình: trang sửa đơn vị (21.6) báo và Quản trị lưu lại là sạch | `backend`, `core-lead` |
| INFO-95 | `GIAO-DIEN.md` mục 9.3 và điểm 41 của danh sách rà còn nhắc dấu "!" của nhãn "Cao bất thường": sửa cho khớp bản đang chạy | `ui-layout` |
| INFO-96 | `HEAD` tới tệp mẫu Excel và tuyến tải PDF: trả `405` như bốn tuyến xuất (dùng lại `chi-nhan-get`) | `backend` |
| INFO-75 | Lời nhắc trên trang nhập danh sách khi còn dữ liệu mẫu (21.6) | `frontend` |

Để lại có chủ ý: INFO-85 (cờ cao bất thường khi mức giữa bằng 0 hoặc 1: chờ ý người dùng; từ đợt 6 Quản trị chỉnh được ngưỡng), INFO-87, INFO-79, INFO-80, INFO-31.2, INFO-31.3 (đợt đưa lên Internet).

### 21.13. Phân công

Cổng chạy thử như các đợt trước (Leader 3104, `frontend` 3105, `backend` 3106, `core-lead` 3107, `ui-layout` 3108, `ops-docs` 3109, `security-qa` 3110); mọi lượt chạy thử đặt `DATABASE_URL`, `THU_MUC_TEP` **và `THU_MUC_SAO_LUU`** vào thư mục tạm, không ghi vào `du-lieu/` hay `sao-luu/` của kho mã.

| Giai đoạn | Ai | Việc |
|---|---|---|
| A (song song) | `core-lead` | `src/core/danh-muc.ts` (`apDungChoKy`, hằng số tám ô hệ thống, ghép `thoiHanGhi`, cấp mã việc, kiểm mã ô); hai quyền mới và mã nhật ký; dịch vụ quản trị nhiệm vụ, biểu số liệu, ngưỡng, sửa đơn vị (kèm xem trước ảnh hưởng); chuyển `docDanhMuc()`, `docChiTieu()`, `oCuaDonVi()`, `viecThuongXuyen()`, bộ tính tổng hợp, ba tệp xuất sang lọc theo kỳ; "việc không còn áp dụng"; dịch vụ sao lưu (chụp, chép tệp, kiểm băm, giữ số bản, lịch tự chạy) và lõi phục hồi |
| A (song song) | `backend` | migration `dot_6` và `schema.prisma`; biến môi trường mới (`THU_MUC_SAO_LUU`, `SAO_LUU_TU_DONG_GIO`, `SAO_LUU_GIU_SO_BAN`) với cùng quy tắc đường dẫn như `THU_MUC_TEP` |
| A (song song) | `ui-layout` | Thành phần và mẫu tĩnh: bảng danh mục có dòng đã ẩn, biểu mẫu thêm và sửa có ô gõ xác nhận, khối "Việc không còn áp dụng", trang ngưỡng, trang sao lưu, trang hướng dẫn (kiểu chữ cho tập con Markdown), hai thanh mục (đo lại); INFO-95; ghi vào `GIAO-DIEN.md` |
| B | `backend` | Tuyến 21.9; `scripts/sao-luu.ts`, `scripts/phuc-hoi.ts`, `sao-luu.bat`, `phuc-hoi.bat`; gọi sao lưu trong lệnh cập nhật CSDL trước khi chạy migration; tệp khóa khi máy chủ chạy; lịch sao lưu tự động lúc máy chủ khởi động; INFO-94 (tính lại `tenKhongDau`), INFO-96 |
| C | `frontend` | Các trang 21.9, bộ hiển thị hướng dẫn, INFO-75, INFO-92, INFO-93 |
| D | `ops-docs` | Năm bản hướng dẫn 21.8, `docs/HUONG-DAN-DUNG-THU-DOT-6.md`, `.env.example`, phần cập nhật đợt 5 lên đợt 6 trong `docs/HUONG-DAN-CAP-NHAT.md`, `README.md` |
| E | `security-qa` | Hai phần như các đợt trước: phần 1 trên dịch vụ và API (sau B), phần 2 trên trang và hướng dẫn (sau D) |

### 21.14. Bổ sung của Leader trong lúc thực thi

1. **Sao lưu, phục hồi (sau khi lõi bàn giao, 30/12/2026).** Leader duyệt các lựa chọn của người viết lõi:
   - Chụp bằng API sao lưu của `better-sqlite3` trên một kết nối riêng chỉ đọc (không chặn máy chủ; chạy được trên cấu trúc cũ).
   - Phục hồi: xóa phiên đăng nhập và ghi nhật ký `sao_luu.phuc_hoi` vào **bản tạm** trước, rồi mới đổi tên vào chỗ tệp CSDL (lỗi ở hai bước này không đụng tới CSDL đang có). Lõi không chạy migration; `scripts/phuc-hoi.ts` gọi cập nhật CSDL ngay sau đó (không chụp thêm bản "trước cập nhật" trong lượt phục hồi).
   - Hai loại tệp lỗi: `tepThieu` (bản sao lưu không có bản đúng) và `tepKhoHong` (kho đang dùng hỏng nhưng bản sao lưu còn bản tốt).
   - Tên bản, lịch tự chạy, cảnh báo "quá 2 ngày" theo **giờ thật**, không theo `NGAY_GIA_LAP`.
   - Lượt tự động lỗi thì thử lại sau 30 phút, tối đa 3 lần một ngày; máy bật sau giờ hẹn mà hôm đó chưa có bản nào thì chụp bù sau 5 phút.
   - CSDL không qua được kiểm tra toàn vẹn thì không tạo bản sao lưu; lệnh cập nhật vì thế cũng dừng, không chạy migration.
   - Thư mục sao lưu có thêm `tam/` và tệp `khoa-luot.db` (khóa giữa các tiến trình; luôn nằm đó).
   - Tệp khóa máy chủ: `<tệp CSDL>.dang-chay`. Thứ tự tắt máy chủ: dừng lịch sao lưu (chờ xong), đóng CSDL, gỡ khóa.
2. **"Sao lưu ngay" không giữ yêu cầu HTTP:** mỗi lượt đọc và băm lại cả kho PDF nên có thể mất vài phút. `POST /api/quan-tri/sao-luu` chỉ **bắt đầu** lượt chụp và trả `202` kèm tình trạng; trang hỏi lại `GET /api/quan-tri/sao-luu` vài giây một lần trong lúc `dangChay`, xong thì hiện bản mới hoặc `loiGanNhat`. Đang có lượt khác: `409`. Quá 6 lượt mỗi giờ: `429`. `GET` không trả mã lưu tệp, không trả đường dẫn trên máy chủ.
3. **Thư mục sao lưu** (luật của `backend`, Leader duyệt): không được là chính thư mục cài đặt; không nằm trong `app`, `dist`, `docs`, `mocks`, `node_modules`, `prisma`, `public`, `scripts`, `src`, `tests` (bốn thư mục `docs`, `mocks`, `scripts`, `tests` thêm sau kiểm toán phần 1, INFO-109); không trùng, không nằm trong, không chứa `THU_MUC_TEP`; xét cả đường dẫn thật qua liên kết tượng trưng. Mặc định `./sao-luu`. Tắt sao lưu tự động: ghi `SAO_LUU_TU_DONG_GIO=` (để trống) trong tệp `.env`.
4. **Migration chỉ thêm cột:** `cap-nhat-csdl.ts` xét migration không tạo bảng bằng các cột nó thêm (`ADD COLUMN`); vẫn bắt buộc một giao dịch.
5. **Quản trị danh mục (sau khi lõi bàn giao, 30/12/2026).** Leader duyệt các lựa chọn của `core-lead`:
   - Kỳ bắt đầu: không chọn được kỳ đã khóa, cũng không chọn được kỳ mà sau nó đã có kỳ khóa; thêm xong thì không sửa kỳ bắt đầu.
   - Ô kiểu tiền bắt buộc đơn vị tính "Triệu đồng". Ô hệ thống không đổi mã, kiểu, biểu.
   - Một việc không cùng lúc vừa "phải có bản PDF" vừa "chỉ đánh dấu gửi theo đường văn bản mật".
   - Ngưỡng là số nguyên; tỷ trọng nhập bằng phần trăm nguyên.
   - Sửa thời hạn làm việc thành quá hạn ngay cũng phải gõ xác nhận. Ẩn và hiện lại không đòi gõ mã, trang hỏi lại một lần kèm số đơn vị đã khai.
   - **Đổi chu kỳ** của việc lặp lại đã có kết quả trong báo cáo đã gửi hoặc đã xác nhận: từ chối (`409`).
   - Việc chỉ có thời hạn (không lặp lại) không gắn với kỳ: thêm sau vẫn hiện khi xem các quý trước.
   - `thoiHanGhi`: sửa việc mà không đổi hạn, chu kỳ thì giữ nguyên chữ gốc (78/79 việc gốc ghép lại ra đúng chữ đang lưu; `UBND-01` có cách ghi riêng).
   - Excel nhiệm vụ ghi "Không áp dụng" ở kỳ mà việc lặp lại không áp dụng, và "(đã ẩn từ …)" sau thời hạn của việc đã ẩn.
6. **Bỏ một nhóm việc riêng của đơn vị** (bổ sung 21.6): từ chối (`409`, cùng câu ở 21.6) khi báo cáo quý đã gửi hoặc đã xác nhận của đơn vị đã có kết quả việc lặp lại thuộc nhóm đó. Lý do: báo cáo đã chốt không được mất nội dung. Thêm nhóm thì luôn được. Việc có thời hạn đã khai của nhóm bị bỏ (khi được bỏ) chuyển sang "Việc không còn áp dụng".
7. **Nhật ký sửa danh mục ghi đủ nội dung trước và sau** (nội dung việc đến 1.000 ký tự, cần nộp 300, tên ô 200, căn cứ 300): không cắt ở 500 ký tự như các mục nhật ký khác.
8. **Tập con Markdown của hướng dẫn (21.8), chốt để `ops-docs` viết và `frontend` hiển thị cho khớp:**
   - Tiêu đề: dòng bắt đầu bằng `# ` (đúng một dòng, đầu tệp), `## `, `### `.
   - Đoạn văn: các dòng liền nhau; cách nhau bằng một dòng trống.
   - Danh sách một cấp: mỗi mục một dòng, bắt đầu bằng `- ` hoặc `1. `, `2. `… Không lồng danh sách.
   - Khối lưu ý: các dòng liền nhau bắt đầu bằng `> `.
   - Trong dòng: `**chữ đậm**` và `` `tên tệp, tên nút gõ nguyên văn` ``. Không có gì khác (không liên kết, không ảnh, không HTML, không khối mã, không chữ nghiêng).
   - Bảng: dòng tiêu đề `| A | B |`, dòng ngăn `|---|---|`, rồi các dòng nội dung; ô là chữ thường, được dùng hai kiểu trong dòng ở trên.
   - Cú pháp ngoài tập con hiện nguyên văn như chữ thường; `security-qa` có test rà năm tệp chỉ dùng tập con này.
   - Trang `/huong-dan` tự lập mục lục từ các tiêu đề `## `.
9. **`/so-lieu?chiTieu=<mã>` ở kỳ không có ô đó** trả `404` với câu "Biểu số liệu quý I/2027 không có ô S13."; trang bỏ tham số `chiTieu` khi đổi sang kỳ không có ô đang chọn.
10. **Người dùng đồng ý (30/12/2026)** với giới hạn khi sửa đơn vị ở 21.6 và điểm 6 ở trên: đơn vị đã có báo cáo đã gửi hoặc đã xác nhận thì Quản trị không đổi được việc có nhập số chung hay không, biểu số riêng, và không bỏ được nhóm việc riêng đã có kết quả trong báo cáo đó. Không còn là điểm chờ.
11. **Trang Nhật ký với các mục sửa danh mục** (`frontend`): "Trước", "Sau" tách theo từng trường có nhãn tiếng Việt, không hiện JSON thô, không hiện tên khóa kỹ thuật; mục dài thì thu gọn, bấm mới mở. Mã `danh_muc.*` giữ đến 2.000 ký tự mỗi chuỗi; mã khác vẫn 500.
12. **Sửa đơn vị, thêm trường:** `DonViDeSua.mucViecRiengKhoa`, `XemTruocDonVi.mucViecRiengKhoa` (các mục việc riêng không bỏ được). Có mục bị khóa thì cũng không đổi được loại đơn vị. Việc đã ẩn mà báo cáo đã chốt có kết quả thì vẫn khóa mục.

13. **Sau kiểm toán phần 1 (30/12/2026)**, Leader duyệt các sửa sau:
    - **D8-01** (`core-lead`): dịch vụ sao lưu phân giải phần đường dẫn đã có (đi ngược lên thư mục cha gần nhất đang tồn tại) rồi mới so với kho tệp, và kiểm trước khi tạo bất cứ thư mục nào. Cùng cách với `src/models/duong-dan.ts`; hai hàm chép nhau, sửa thì sửa cả hai.
    - **INFO-98** (`core-lead`): lệnh phục hồi đọc CSDL đang có qua một bản chép trong bộ nhớ khi CSDL nằm trọn trong một tệp (không còn tệp `-wal`, `-journal` có dữ liệu và tệp không quá 512 MB), nên không để lại tệp phụ cạnh CSDL khi người chạy thôi hoặc bị từ chối. Trường hợp còn lại mở thẳng như cũ. Không bao giờ xóa tệp `-wal` có dữ liệu.
    - **INFO-111** (`backend`): lệnh cài đặt in rõ "Đã cập nhật cơ sở dữ liệu lên bản mới." khi có áp thay đổi cấu trúc, "Cơ sở dữ liệu đã ở bản mới nhất." khi không có gì mới; câu về tài khoản là "Tài khoản quantri đã có, giữ nguyên."
    - **INFO-104** (`backend`): câu báo giới hạn độ dài của các trường đợt 6 viết số dạng "1.000". Các câu cùng kiểu của đợt trước (`src/models/schemas/tai-san.ts`, `viec.ts`, `validate.ts`; `src/core/viec.ts`, `bao-cao.ts`) còn viết "1000", "5000": để lại, sửa ở đợt gia cố.
    - Mặc định `THU_MUC_SAO_LUU=./sao-luu` vẫn nằm trong thư mục cài đặt (ngoài mười thư mục mã ở điểm 3). Hướng dẫn khuyên chép thêm ra ổ rời; không đổi mặc định.
14. **Leader tự chạy thử (30/12/2026, bản dựng ở thư mục tạm, dữ liệu mẫu):** bộ kiểm của đợt 5 (916 điểm) đạt hết trên bản đợt 6; thêm ô `S13` và việc `CHUNG-11` từ Quý II/2027 bằng trang quản trị (đơn vị mẫu thấy ở Quý II, không thấy ở Quý I; Tổng quan Quý I vẫn 10 việc chung, Quý II thành 11); sao lưu bằng nút trên trang, đổi một ngưỡng và tên một đơn vị, phục hồi bằng lệnh: hai chỗ đổi trở về như cũ, `S13` còn nguyên; lệnh phục hồi bị từ chối khi máy chủ đang chạy và khi gõ sai cụm từ xác nhận. Bảy trang mới không tràn ngang ở 375px.
15. **Sau lượt kiểm toán thứ hai của đợt 6** (`AUDIT.md`, các điểm D8-03 đến D8-06; Leader chốt ngày 30/12/2026):
    - **D8-04** (`ui-layout`): bảng "Bảng từng đơn vị" có số cột thay đổi theo danh mục (Quản trị thêm được ô). Quy tắc từ nay: trang không cuộn ngang; bảng rộng hơn khung thì cuộn trong khung của bảng (khung tới được bằng bàn phím, có tên vùng); cột tên đơn vị rộng tối thiểu 160 px, chỉ ngắt theo từ, đứng yên bên trái cùng ô tiêu đề; cột số rộng tối thiểu 72 px; câu "Chưa nộp báo cáo", "Báo cáo đang bị trả lại" của dòng không có số cũng đứng yên sau cột tên, để cuộn tới đâu vẫn phân biệt được "chưa có số liệu" với số `0` (đặc tả mục 1). Không thêm sắp xếp, không đổi thứ tự dòng. Leader đo trên trang thật với 12, 13, 16, 18, 19 ô ở 375 đến 1440 px: đạt.
    - **D8-03** (`ui-layout`): chữ do Quản trị gõ (nội dung việc, tên rút gọn, "Cần nộp", tên ô, căn cứ) có thể là một chuỗi liền không dấu cách; không trang nào được tràn vì vậy. Leader đo tám trang hiện các chữ này với chuỗi liền 60, 100, 130 ký tự: đạt.
    - **D8-05** (`ops-docs`): **lùi về bản cũ không bao giờ "chép đè" thư mục chương trình.** Chép đè để sót tệp của bản mới (ví dụ thư mục migration mới); bản cũ thấy migration chưa áp dụng thì dừng và in câu bảo chạy lệnh cài đặt, mà chạy lệnh đó là áp cấu trúc mới lên dữ liệu cũ không qua bước tự sao lưu. Cách đúng, đã viết cho mọi mục lùi: đổi tên thư mục đang có, chép nguyên thư mục bản cũ đã giữ, rồi mới đổi và chép `du-lieu`. Hướng dẫn ghi rõ hai câu máy có thể in sau khi lùi và dặn không chạy lệnh cài đặt trong cả hai trường hợp.
    - **Chiều cập nhật lên** vẫn là chép bản mới đè lên bản cũ (đã thử từ đợt 5 lên đợt 6: đúng). Cách này chỉ an toàn khi bản mới không bỏ tệp nào của bản cũ. Leader đã kiểm: từ bản đợt 5 (`484d139`) đến nay không có tệp nào trong `nq04/` bị xóa hay đổi tên. **Quy tắc phát hành từ nay:** trước khi giao một bản, Leader chạy `git diff --diff-filter=DR --name-only <bản trước> HEAD -- nq04`; có tệp bị xóa hay đổi tên thì hướng dẫn cập nhật của bản đó phải đổi sang "đổi tên thư mục cũ, giải nén bản mới, chép `du-lieu` và `.env` sang", và tệp cập nhật cho máy chủ (mục 22) luôn thay cả thư mục mã chứ không chép đè. Migration không bao giờ bị xóa hay sửa (đã là quy tắc từ đợt 2).
    - **D8-06** (`ops-docs`): hai chỗ "sẽ thấy" trong bài dùng thử đợt 6 sửa cho khớp màn hình (ô `S13` thấy ở trang Số liệu, không ở Tổng quan; danh sách bản sao lưu ở bài 9 chưa có bản "Tự động hằng ngày").
    - Chưa thử thật: lùi về đợt 4, 3, 2 theo cách mới (kho không giữ gói các bản đó; viết theo cùng mẫu đã thử với đợt 5); mọi bước trên Windows thật.
16. **Chốt đợt 6** (Leader ghi ngày 30/12/2026, sau khi `AUDIT.md` đạt `PASSED` ở commit `31568df`):
    - Bảy phát hiện D8-01 đến D8-07 đã sửa và người kiểm đo lại đạt. Trọn bộ: 80 tệp, 2.610 test đạt. Không còn test ghim.
    - **Sửa sau khi chốt, chỉ ở tài liệu** (`ops-docs`; người kiểm xem lại phần khác biệt và ghi vào `AUDIT.md`): `README.md` bỏ chữ "đang làm, chưa kiểm toán"; ba câu trích trong hướng dẫn cập nhật và hướng dẫn cài đặt (INFO-118, INFO-120, INFO-121).
    - **Sửa một câu sai sự thật (INFO-124):** tiêu đề Phần D của bài dùng thử đợt 6 từng ghi người dùng đã đồng ý cả mười điểm. Sự thật: người dùng mới đồng ý MỘT điểm (điểm 10 ở trên: giới hạn khi sửa đơn vị đã có báo cáo đã gửi hoặc đã xác nhận). Các điểm còn lại của 21.10 và mục này là Leader tự chọn theo phép "cứ làm tiếp, sai thì sửa" của người dùng, vẫn chờ người dùng xem. Quy tắc từ nay: tài liệu chỉ ghi "người dùng đã đồng ý" cho đúng điều người dùng đã nói, kèm phạm vi.
    - **Để sang đợt 7** (`ui-layout`, mức ghi nhận, không tính vào trạng thái): INFO-114 (trang Danh mục nhiệm vụ `/nhiem-vu`, mép phải bảng thò ra ngoài viền khối nhóm 11 px ở màn hình 768 đến 1280 px và bản in; thuần thẩm mỹ); INFO-115 (bản in cắt chuỗi liền từ 100 ký tự ở mép giấy; chỉ với chuỗi liền bất thường); INFO-116, INFO-117 (điểm dừng Tab của khung bảng dưới 720 px; chỗ đặt tiêu điểm sau một số thao tác).
    - **Tên dài ở thanh trên cùng (INFO-113):** tên bị cắt còn hai dòng vẫn nằm đủ trong nội dung chữ của phần tử và trong `title`; trang Tài khoản hiện đủ tên. Chấp nhận.
    - **Chưa kiểm được trong đợt 6** (báo người dùng): mọi bước trên máy Windows thật (năm tệp `.bat`); Excel và Word thật; máy in và giấy thật; trình duyệt khác Chromium; trình đọc màn hình thật; điện thoại thật; sao lưu tự động lúc 1 giờ sáng thật; lùi về đợt 4, 3, 2; ổ mạng, ổ rời, cơ sở dữ liệu hàng trăm MB, mất điện đúng lúc đổi tên tệp.

## 22. ĐỢT 7: đưa lên Internet (gia cố, tệp cài cho máy chủ, ba bản hướng dẫn đặt máy)

Mọi quy định ở các mục trước vẫn có hiệu lực. Mục này chỉ ghi phần thêm và phần sửa. Đợt này **không** thêm tính năng nghiệp vụ, không đổi nhiệm vụ, số liệu, quyền hay quy tắc của đặc tả.

### 22.1. Phạm vi và điều kiện đạt

**Một phần mềm, ba cách đặt máy.** Mã không phụ thuộc nhà cung cấp nào (đặc tả mục 13): phần mềm chỉ cần Node.js 22 và một lớp HTTPS đứng trước (máy chủ chuyển tiếp hoặc đường hầm) chuyển yêu cầu về `127.0.0.1:PORT`.

| Cách | Máy | HTTPS và tên | Dùng cho |
|---|---|---|---|
| A | Máy chủ ảo Ubuntu thuê miễn phí | Caddy tự lấy chứng chỉ; tên miền miễn phí | Bản thử đầy đủ trên Internet, **chỉ dữ liệu mẫu** |
| B | Máy Windows của Ban | Đường hầm có sẵn HTTPS | Bản thử đầy đủ trên Internet, **chỉ dữ liệu mẫu** |
| C | Hạ tầng Văn phòng Tỉnh ủy (tên miền do bộ phận CNTT cấp; tài liệu chỉ dùng tên ví dụ `nq04.vi-du.vn` vì kho mã công khai) | Do bộ phận CNTT cấp | Bản chính, sau khi có ý kiến bộ phận CNTT (đặc tả mục 13) |

**Giới hạn của Leader và các agent:** không đăng ký tài khoản, không thuê máy, không chạm vào máy chủ thật nào. Đợt này dừng ở: mã đã gia cố, tệp cài, hướng dẫn từng bước, và mọi phép thử làm được trong máy thử. Người dùng tự làm theo hướng dẫn.

**Cách A và B chỉ dùng dữ liệu mẫu.** Máy thuê ở nước ngoài hoặc đường hầm của bên thứ ba không phải nơi đặt số liệu thật của cơ quan Đảng. Cả hai bản hướng dẫn ghi điều này ngay đầu trang và ở bước nạp dữ liệu. Số liệu thật chỉ nhập sau khi có ý kiến của bộ phận CNTT Tỉnh ủy và có HTTPS (đặc tả mục 13).

**Đạt khi:**

1. Phần mềm chạy sau một máy chủ HTTPS thật (Caddy, chứng chỉ nội bộ) trong máy thử: đăng nhập, gửi báo cáo, tải tệp, xuất tệp, sao lưu đều chạy; cookie có `Secure`; có HSTS; nhật ký ghi đúng địa chỉ mạng của người dùng chứ không phải `127.0.0.1`; giả mạo `X-Forwarded-For` không đổi được địa chỉ ghi nhật ký; tên máy lạ trong `Host` bị từ chối.
2. Bật chế độ Internet mà cấu hình thiếu thì phần mềm **không khởi động** và nói rõ thiếu gì (22.2).
3. Các giới hạn ở 22.3 có test; bộ test cũ vẫn xanh.
4. Tệp cài cho Ubuntu chạy được từ đầu trong máy thử ở những bước máy thử cho phép; bước nào không thử được thì ghi rõ trong `AUDIT.md` và trong báo cáo cho người dùng.
5. Ba bản hướng dẫn được `security-qa` làm theo từng bước (bước nào làm được trong máy thử), mọi câu chữ màn hình trích trong hướng dẫn khớp với phần mềm.
6. `AUDIT.md` ghi `PASSED` cho đợt 7.

### 22.2. Chế độ Internet (`backend`: `src/models/env.ts`, `src/api/server.ts`, `.env.example`)

Biến mới `CHAY_TREN_INTERNET` (`0` mặc định, `1` là bật). Mục đích: người không rành kỹ thuật không thể vô tình mở một bản cấu hình thiếu ra Internet.

Khi bật, lúc khởi động phần mềm kiểm và **từ chối chạy** (thoát mã khác 0, in câu tiếng Việt nêu đúng biến cần sửa) nếu:

1. `ALLOWED_HOSTS` rỗng. (Phải ghi tên miền, ví dụ `nq04.vi-du.vn`.)
2. `TRUST_PROXY` bằng 0. Ở chế độ Internet luôn phải có ít nhất một lớp chuyển tiếp đứng trước, nên giá trị 0 luôn sai. (`backend` đã chạy thử: để 0 sau lớp HTTPS thì không ai đăng nhập được.) Nếu lớp đứng trước không chuyển địa chỉ mạng thật của người dùng (có thể gặp ở cách B) thì vẫn đặt `TRUST_PROXY=1` và đặt `API_GIOI_HAN_IP=0`, `LOGIN_SAI_GIOI_HAN_IP=0`; câu báo và hướng dẫn B ghi rõ. Giới hạn theo tài khoản và quy tắc sai 5 lần khóa 15 phút vẫn chạy trong mọi trường hợp.
3. `COOKIE_SECURE` là `false`.
4. `HOST` không phải `127.0.0.1` hoặc `::1`. Khi bật chế độ Internet mà không đặt `HOST` thì mặc định là `127.0.0.1` (không phải `0.0.0.0`), để không ai vào thẳng cổng của phần mềm mà bỏ qua lớp HTTPS.
5. `NGAY_GIA_LAP` có đặt mà hệ thống **không** có dữ liệu mẫu thì giữ hành vi hiện có (đã cấm từ đợt 3); không thêm quy tắc mới.

Khi bật: phần mềm coi giao thức bên ngoài luôn là `https`, không phụ thuộc lớp đứng trước có gửi `X-Forwarded-Proto` hay không: phép kiểm nguồn yêu cầu (`src/auth/middleware.ts`, `core-lead`) đòi `Origin` đúng bằng `https://<Host>` với `Host` thuộc `ALLOWED_HOSTS`. Lý do: ở chế độ này phần mềm chỉ nghe ở `127.0.0.1`, mọi yêu cầu đều đi qua lớp HTTPS; có đường hầm không gửi tiêu đề giao thức, khi đó cách so cũ (`req.protocol`) làm mọi lệnh ghi bị từ chối. Cookie phiên luôn có `Secure`; luôn gửi `Strict-Transport-Security: max-age=31536000` (không `includeSubDomains`, vì tên miền là tên con của cơ quan khác quản lý). Dòng đầu khi khởi động ghi: `Chế độ Internet: bật. Tên miền cho phép: <danh sách>.`

Không bật thì mọi thứ như đợt 6 (chạy trong mạng nội bộ, máy cá nhân dùng thử).

### 22.3. Gia cố mã

1. **Giới hạn số lần gọi chung** (`backend`, `src/api/middleware/rate-limit.ts`, `src/api/app.ts`). Trả `429 RATE_LIMITED`, có `Retry-After`, câu "Thao tác quá nhanh. Chờ khoảng N phút rồi thử lại."
   - Theo địa chỉ mạng, trước khi xét đăng nhập, cho mọi `/api/*`: `API_GIOI_HAN_IP`, mặc định 3.000 yêu cầu mỗi 5 phút. Để rộng vì nhiều đơn vị có thể đi chung một địa chỉ mạng; mục đích chỉ là chặn dội yêu cầu.
   - Theo tài khoản, sau khi đăng nhập: `API_GIOI_HAN_TAI_KHOAN`, mặc định 600 yêu cầu mỗi 5 phút.
   - Sáu đường dẫn tổng hợp (INFO-87): theo tài khoản, 120 yêu cầu mỗi 5 phút, không cấu hình.
   - Giá trị `0` là tắt giới hạn đó (bộ test dùng). Giới hạn của sáu đường dẫn tổng hợp tắt cùng khi `API_GIOI_HAN_TAI_KHOAN=0`. `.env.example` ghi rõ không nên tắt ở bản chạy thật.
   - Các giới hạn đã có (đăng nhập, tệp Excel, xuất tệp, sao lưu) giữ nguyên.
2. **Đăng nhập sai theo địa chỉ mạng** (`backend`, cùng tệp): thêm giới hạn chỉ đếm lần **thất bại**: `LOGIN_SAI_GIOI_HAN_IP`, mặc định 100 lần sai mỗi 15 phút cho một địa chỉ mạng; vượt thì địa chỉ đó nhận `429` cho đăng nhập đến hết cửa sổ. Quy tắc của đặc tả (sai 5 lần khóa tài khoản 15 phút) **giữ nguyên**. Lý do thêm: trên Internet, người ngoài có thể cố tình nhập sai để làm tạm khóa tài khoản của các đơn vị; giới hạn này làm một địa chỉ mạng chỉ khóa được nhiều nhất khoảng 20 tài khoản mỗi 15 phút (đặt 100 chứ không 30 vì vượt mức thì cả người gõ đúng mật khẩu từ địa chỉ đó cũng bị chặn tới 15 phút, mà nhiều đơn vị có thể đi chung một địa chỉ mạng; lượt bị chặn `429` không vào nhật ký), và nhật ký "tạm khóa" đã ghi địa chỉ mạng để Quản trị nhờ bộ phận CNTT chặn.
   - **Đánh đổi vẫn giữ (báo người dùng và ghi trong hướng dẫn C):** thông báo tạm khóa cho biết tên đăng nhập có tồn tại (6.3 điểm 2); tên đăng nhập suy ra được từ tên đơn vị nên điều này không cho kẻ dò thêm gì. Không thêm mã xác nhận hình ảnh (không có dịch vụ ngoài; tự làm thì không an toàn hơn).
3. **Tải tệp lên** (`backend`, `src/api/middleware/upload.ts`; INFO-31.2, 31.3): mỗi tài khoản một lượt tải cùng lúc (lượt thứ hai nhận `429`, giữ nguyên câu đã có từ đợt 2 "Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp."); lượt tải không nhận thêm dữ liệu trong 30 giây thì ngắt; lượt bị từ chối sớm thì trả lời kèm `Connection: close` rồi đóng kết nối, không đọc bỏ hết thân. Thời gian tối đa cho một yêu cầu của máy chủ đặt 17 phút (để hạn 15 phút của lượt tải kịp trả câu báo trước khi kết nối bị cắt) để đường truyền chậm ở xã vẫn tải được tệp 20 MB; hạn hủy lượt tải trong `src/services/tep-service.ts` (`core-lead`) cũng nâng từ 5 lên 15 phút, câu báo sửa theo. Số lượt tải PDF cùng lúc của cả hệ thống nâng từ 4 lên 20 và cấu hình được (`TEP_TAI_CUNG_LUC`, 1 đến 200), vì mỗi lượt nay có thể kéo dài 15 phút. Mọi tuyến nhận thân lớn đều qua cùng một lớp chặn (kể cả `PUT /minh-chung/:id/tep`). Lượt tải đứng im 30 giây nhận `400 FILE_INVALID`, câu "Đường truyền ngừng quá 30 giây nên đã hủy lượt tải. Kiểm tra mạng rồi tải lại."
4. **Không cho máy tìm kiếm ghi nhận** (`backend`: header `X-Robots-Tag: noindex, nofollow, noarchive` cho mọi phản hồi; `GET /robots.txt` trả `User-agent: *` và `Disallow: /`. `frontend`: thẻ `<meta name="robots" content="noindex, nofollow">` trong trang gốc). Hệ thống không có trang công khai; trang đăng nhập cũng không nên hiện trên máy tìm kiếm.
5. **Trang gốc khi bị giới hạn** (`frontend`): mã `429` không tự gọi lại; hiện đúng câu máy chủ trả ở dải thông báo của trang; nút gửi mở lại sau khi báo lỗi.
6. **Số trong câu báo lỗi còn sót** (INFO-104 phần còn lại; `backend` cho `src/models/schemas/{tai-san,viec,validate}.ts`, `core-lead` cho `src/core/{viec,bao-cao}.ts`): "1000", "5000" viết thành "1.000", "5.000" qua hàm hiện số sẵn có.
7. **Quét mã độc tệp tải lên: không làm trong phần mềm.** Tệp chỉ nhận PDF (kiểm chữ ký tệp), tối đa 20 MB, lưu ngoài thư mục công khai, tải về qua kiểm quyền và luôn ở dạng tệp đính kèm. Phần mềm diệt vi-rút do người quản máy chủ đặt quét thẳng thư mục kho tệp. Việc phải kiểm: tệp bị phần mềm diệt vi-rút xóa hay cách ly thì người tải nhận câu báo rõ ràng (không lỗi 500), và trang Sao lưu báo "thiếu tệp" đúng như đợt 6.
8. **Danh sách mục của chính đơn vị ở mức trần** (INFO-80): không sửa mã. Lớp HTTPS nén phản hồi (Caddy `encode`), 7 đến 8 MB JSON còn dưới 1 MB trên đường truyền. Ghi là chấp nhận; đo lại ở 22.5.
9. **Giờ:** máy chủ thuê thường chạy giờ UTC. Phần mềm tính ngày theo UTC+7 cố định (`src/core/thoi-gian.ts`), không phụ thuộc múi giờ của máy. `security-qa` thêm test chạy với `TZ=UTC` và `TZ=America/Los_Angeles` cho: hôm nay, hạn nộp, giờ sao lưu tự động, giờ ghi trong tên tệp.

### 22.4. Tệp cài cho máy chủ (`backend`, thư mục mới `scripts/may-chu/`)

1. `cai-may-chu.sh` (chỉ Ubuntu 24.04, bản `amd64` và `arm64`; máy khác thì dừng và nói rõ; chạy bằng `sudo`; chạy lại nhiều lần không hỏng): tạo vùng nhớ tráo 2 GB nếu máy dưới 2 GB RAM; cài Node.js 22 từ `nodejs.org` (kiểm mã băm theo `SHASUMS256.txt`) nếu máy chưa có Node 22; tạo người dùng hệ thống `nq04` không có quyền đăng nhập; đặt mã ở `/opt/nq04`; `npm ci`, dựng, chạy lệnh cài đặt có sẵn (hỏi mật khẩu `quantri` trên màn hình, không ghi ra tệp hay nhật ký); hỏi tên miền rồi ghi `.env` (chế độ Internet bật, `ALLOWED_HOSTS`, `TRUST_PROXY=1`, `HOST=127.0.0.1`), chủ `root`, nhóm `nq04`, quyền `640` (phần mềm đọc được, không sửa được; xem 22.10 điểm 9); cài dịch vụ `nq04.service`; cài Caddy bằng `apt-get install caddy` từ kho gói của chính Ubuntu 24.04 (bản 2.6.2, nhận bản vá theo Ubuntu; không thêm kho gói ngoài); ghi `/etc/caddy/Caddyfile` (giữ bản cũ thành tệp `.truoc-nq04` nếu có); mở cổng 80 và 443 ở tường lửa của máy nếu đang có `ufw` hoặc `iptables` chặn. Mọi câu in ra bằng tiếng Việt. Không có mật khẩu hay khóa nào trong tệp. Tệp cài lấy mã từ chính thư mục đã giải nén chứa nó (gói giao có thêm bản `.tar.gz` cho máy chủ, vì Ubuntu có sẵn `tar`). Có **chế độ thử** (`THU=1 GOC=<thư mục>`): mọi đường dẫn hệ thống đặt dưới `GOC`, các bước đụng vào máy (tạo người dùng, systemd, tường lửa, vùng nhớ tráo, `apt-get install`) chỉ in ra chứ không làm; các bước còn lại (tải và kiểm Node, chép mã, `npm ci`, dựng, ghi `.env`, ghi `Caddyfile`, ghi tệp dịch vụ) làm thật. Chế độ thử là để kiểm trong máy thử, không ghi vào hướng dẫn cho người dùng.
2. `nq04.service`: chạy bằng người dùng `nq04`, tự chạy lại khi hỏng và khi máy khởi động; `NoNewPrivileges=yes`, `PrivateTmp=yes`, `ProtectSystem=full`, `ProtectHome=yes`. Việc "chỉ được ghi vào `du-lieu` và thư mục sao lưu" làm bằng **quyền tệp** chứ không bằng tùy chọn của systemd (máy thử không có systemd để kiểm, quyền tệp thì kiểm được): mã ở `/opt/nq04` thuộc `root`, người dùng `nq04` chỉ đọc; `du-lieu` và thư mục sao lưu thuộc `nq04`; `.env` thuộc `root`, nhóm `nq04`, quyền `640`. `backend` soát mọi chỗ phần mềm ghi tệp lúc chạy đều nằm trong `du-lieu` hoặc thư mục sao lưu; có chỗ nào khác thì báo Leader.
3. `Caddyfile.mau`: một khối cho tên miền; `encode zstd gzip`; `request_body { max_size 25MB }`; `reverse_proxy 127.0.0.1:<cổng>` với `transport http { keepalive off }` (máy chủ Node đóng kết nối rảnh sau 5 giây; tắt dùng lại kết nối để không có lỗi 502 lẻ tẻ khi gửi biểu sau lúc nghỉ); không ghi nhật ký truy cập chứa cookie.
4. `cap-nhat-may-chu.sh`: dừng dịch vụ, sao lưu (lệnh có sẵn), thay mã (giữ `du-lieu`, thư mục sao lưu, `.env`), `npm ci`, dựng, cập nhật cơ sở dữ liệu (lệnh có sẵn), chạy lại dịch vụ, tự gọi trang trạng thái để báo "đã chạy lại".
5. `sao-luu`, `phuc-hoi`, `dat-lai-quan-tri`, `du-lieu-mau` trên máy chủ: gọi qua `lenh.sh` (điểm 8), không gõ `npm run …` trực tiếp. Phục hồi vẫn đòi dừng dịch vụ trước (21.7); `lenh.sh` tự làm việc đó.
6. Windows (cách B): `tu-khoi-dong.bat` tạo một việc hẹn giờ của Windows chạy `chay.bat` **khi người dùng đăng nhập Windows** (không phải khi bật máy: chạy lúc bật máy thì cửa sổ bị ẩn, người dùng không đóng được, mà phục hồi lại đòi đóng `chay.bat`); `go-tu-khoi-dong.bat` gỡ việc đó. Hướng dẫn B ghi rõ: máy khởi động lại thì phải có người đăng nhập Windows hệ thống mới chạy lại. **Chưa ai thử trên Windows thật** (như mọi tệp `.bat` từ đợt 1).
7. `cap-nhat-may-chu.sh` thay cả thư mục mã, không chép đè (bài học D8-05): dựng bản mới ở `/opt/nq04.moi`, dừng dịch vụ, sao lưu, chuyển `du-lieu`, thư mục sao lưu, `.env` sang, giữ bản cũ ở `/opt/nq04.truoc-<ngày-giờ>` (tối đa 2 bản), cập nhật cơ sở dữ liệu, chạy lại; hỏng ở bước nào thì in rõ trạng thái và cách lùi.
8. `lenh.sh`: MỘT cách gọi lệnh hằng ngày trên máy chủ cho người không rành kỹ thuật: `sudo bash /opt/nq04/scripts/may-chu/lenh.sh <việc>`, với `<việc>` là `sao-luu`, `phuc-hoi` (gõ thêm được tên bản), `dat-lai-quan-tri`, `du-lieu-mau`. Tệp tự lo người dùng `nq04`, thư mục, biến môi trường. `phuc-hoi` tự tắt rồi bật lại phần mềm; nếu hỏng sau khi đã bắt đầu thay dữ liệu thì ĐỂ TẮT và in câu bảo chụp màn hình gửi người hỗ trợ (để làm được, `scripts/phuc-hoi.ts` thoát mã 3 trong trường hợp đó). Hướng dẫn chỉ dùng cách gọi này.
9. Khối "CÁCH LÙI VỀ BẢN CŨ" của `cap-nhat-may-chu.sh` in đúng giờ và tên bản sao lưu mà lệnh cập nhật vừa làm (bản đó mang nhãn "Chạy lệnh trên máy chủ"; bản "Trước khi cập nhật phần mềm" chỉ có khi cấu trúc dữ liệu thật sự đổi), để người đọc không phải tự tìm nhãn.
10. Lệnh hỏi mật khẩu `quantri` lúc cài chạy qua `runuser`: đã thử trên bàn phím giả với một người dùng không phải root (hỏi không hiện chữ, đặt được). Chưa thử qua `sudo` từ phiên SSH thật và với người dùng `nq04`.

### 22.5. Kiểm trong máy thử (`security-qa`)

1. Lấy Caddy đúng bản của Ubuntu 24.04 (`apt-get download caddy`, giải nén bằng `dpkg-deb -x` vào thư mục tạm, không cài vào máy), chạy với `Caddyfile.mau` (cổng cao, `tls internal`), phần mềm ở chế độ Internet: làm đủ điều kiện đạt 1 và 2. Leader đã thử trước: máy thử tải được gói này và tệp cấu hình ở 22.4 điểm 3 hợp lệ với bản 2.6.2; trang phát hành của Caddy ở GitHub thì máy thử không vào được.
2. Giới hạn 22.3 điểm 1, 2, 3: test tự động cho từng ngưỡng, cả trường hợp nhiều tài khoản chung một địa chỉ mạng không khóa lẫn nhau ở mức dùng thường (192 đơn vị, mỗi đơn vị mở trang báo cáo và lưu nháp).
3. Gửi biểu sau khi để kết nối rảnh 10 giây, 100 lượt: không có lỗi 502.
4. Đo qua Caddy: danh sách mục ở mức trần (INFO-80) nặng bao nhiêu sau nén; Tổng quan ở 192 đơn vị × 4 quý (INFO-79).
5. `cai-may-chu.sh`: chạy `bash -n`, `shellcheck` nếu có; chạy thật trong một thư mục gốc giả những bước làm được (tải và kiểm Node, tải và kiểm Caddy, ghi `.env`, dựng); `systemd-analyze verify nq04.service` nếu có. Ghi rõ bước nào chưa chạy thật.
6. Rà chuỗi lộ thông tin: phản hồi lỗi không lộ đường dẫn máy chủ, phiên bản; `/api/he-thong/trang-thai` (công khai) chỉ trả những gì trang đăng nhập cần.
7. `npm audit`, toàn bộ `npm test`, `typecheck`, `build`.

### 22.6. Hướng dẫn (`ops-docs`, thư mục mới `docs/dua-len-internet/`)

Tiếng Việt, từng bước, cho người không rành kỹ thuật (trừ bản C phần dành cho cán bộ CNTT). Mỗi bản ghi rõ ngày viết và câu "Giá, hạn mức miễn phí và giao diện trang của nhà cung cấp có thể đã đổi; xem lại trên trang của họ trước khi làm." Không ghi mật khẩu, khóa. Không ghi tên thật của đơn vị nào ngoài tên Ban.

1. `00-chon-cach-nao.md`: một trang so ba cách, ai làm được gì, mất bao lâu, rủi ro gì.
2. `A-may-chu-thue-mien-phi.md`: đăng ký máy chủ ảo miễn phí, tạo máy Ubuntu, mở cổng 80 và 443 ở trang quản lý của nhà cung cấp, lấy tên miền miễn phí trỏ về máy, đưa gói phần mềm lên, chạy `cai-may-chu.sh`, nạp dữ liệu mẫu, mở thử từ điện thoại, cập nhật, sao lưu và chép bản sao lưu về máy của Ban, tắt và xóa máy khi thử xong.
3. `B-may-cua-ban-qua-duong-ham.md`: cài như hướng dẫn cài đặt có sẵn, bật chế độ Internet, cài đường hầm, lấy địa chỉ HTTPS, tự khởi động cùng máy, tắt đường hầm khi thử xong.
4. `C-van-phong-tinh-uy.md`: phần đầu một trang cho lãnh đạo Ban (cần xin gì, ai làm gì); phần sau cho cán bộ CNTT: yêu cầu máy, sơ đồ, cổng, yêu cầu với lớp HTTPS đứng trước (chuyển `Host`, `X-Forwarded-For`, `X-Forwarded-Proto`; thân yêu cầu tới 25 MB; chờ tới 15 phút cho tải tệp; không lưu đệm), biến cấu hình, sao lưu, nhật ký, cập nhật, tóm tắt bảo mật và các điểm đánh đổi đang giữ, cách cài khi máy chủ không ra được Internet (nêu là việc phải bàn, chưa làm gói cài không cần mạng).
5. `cau-hoi-gui-bo-phan-cntt.md`: danh sách câu hỏi anh mang đi hỏi, mỗi câu kèm một dòng "hỏi để làm gì".
6. `truoc-khi-chay-chinh-thuc.md`: danh sách kiểm trước khi nhập số liệu thật (HTTPS, ý kiến bộ phận CNTT, xóa dữ liệu mẫu, đổi mật khẩu `quantri`, sao lưu ra ngoài máy, thử phục hồi, phân công người trực).
7. Sửa `README.md`, `docs/HUONG-DAN-CAI-DAT.md` (trỏ sang thư mục mới), `.env.example` (lời chú các biến mới).

### 22.7. Phân công

| Agent | Việc |
|---|---|
| `backend` | 22.2; 22.3 điểm 1, 2, 3, 4 (phần máy chủ), 6 (phần của mình); 22.4 |
| `core-lead` | 22.3 điểm 6 (phần của mình); xác nhận nhật ký "tạm khóa" có địa chỉ mạng |
| `frontend` | 22.3 điểm 4 (thẻ `meta`), 5 |
| `ui-layout` | Rà dải thông báo `429` theo `GIAO-DIEN.md`; không có trang mới |
| `ops-docs` | 22.6 |
| `security-qa` | 22.5; viết phần đợt 7 trong `AUDIT.md` |

### 22.8. Chưa kiểm được trong đợt này (báo người dùng)

Máy chủ thuê thật; tên miền thật và chứng chỉ thật; đường hầm thật; Windows thật; mạng của Văn phòng Tỉnh ủy; tốc độ đường truyền ở xã; tấn công dội yêu cầu cỡ lớn (cần lớp chắn của nhà mạng hoặc của bộ phận CNTT, phần mềm không tự chống được).

### 22.9. Việc còn mở (Leader ghi ngày 30/12/2026)

1. **Chưa đọc được trang chính thức của nhà cung cấp.** Mạng của phiên làm việc chặn trang tài liệu của nhà cung cấp máy chủ thuê, nhà cung cấp đường hầm, nhà cung cấp tên miền miễn phí và trang tài liệu Windows (cả công cụ đọc trang lẫn lệnh trong máy thử). Hướng dẫn A và B viết theo tóm tắt của công cụ tìm kiếm, mỗi chỗ như vậy ghi "chưa xác minh". Việc phải làm: khi người dùng có mặt, đề nghị cho phép đúng các tên máy đó (người dùng bấm duyệt); được thì đọc lại trang chính thức và gỡ dần các dấu "chưa xác minh"; không được thì giữ nguyên các dấu đó và nói rõ trong báo cáo.
2. **Cách B và địa chỉ mạng thật.** Chưa biết đường hầm có chuyển địa chỉ mạng thật của người dùng cho phần mềm phía sau không. Nếu không: mọi người dùng hiện ra chung một địa chỉ, hai giới hạn theo địa chỉ mạng (22.3 điểm 1 và 2) sẽ tính gộp mọi người, và cột "Địa chỉ mạng" của nhật ký chỉ ghi `127.0.0.1`. Khi đó giữ `TRUST_PROXY=1`, đặt `API_GIOI_HAN_IP=0` và `LOGIN_SAI_GIOI_HAN_IP=0` (giới hạn theo tài khoản và quy tắc sai 5 lần khóa 15 phút vẫn chạy); hướng dẫn B ghi rõ điểm yếu này và cách kiểm bằng điện thoại. Chốt khi người dùng thử thật.

### 22.10. Bổ sung của Leader trong lúc thực thi

1. **Tên miền thật dự kiến không ghi vào mã hay tài liệu.** Kho mã là kho công khai và hệ thống không có trang xem công khai. Mọi chỗ cần ví dụ dùng `nq04.vi-du.vn`; tờ câu hỏi gửi bộ phận CNTT để chỗ trống cho người gửi tự điền. `security-qa` thêm phép quét canh điều này.
2. **`TRUST_PROXY=0` ở chế độ Internet luôn bị từ chối** (không có ngoại lệ "đã tắt giới hạn theo địa chỉ"). `core-lead` đã thử: với phép kiểm nguồn mới, lệnh ghi qua được cả khi lớp đứng trước không gửi tiêu đề giao thức; `Origin` kiểu `http`, tên miền khác, `Origin: null` đều bị từ chối; thiếu `Origin` thì xét `Sec-Fetch-Site` và vẫn đòi mã CSRF như cũ.
3. **Đăng nhập sai theo địa chỉ mạng: 100, không phải 30.** Vượt mức thì cả người gõ đúng mật khẩu từ địa chỉ đó cũng bị chặn tới 15 phút; ngày đầu nhiều đơn vị gõ mật khẩu tạm và có thể đi chung một địa chỉ. Lượt bị chặn `429` không vào nhật ký (số dòng nhật ký thấp hơn số lần thử thật); nhật ký "tạm khóa" có cột "Địa chỉ mạng".
4. **Tải tệp:** cả hệ thống nhận 20 lượt cùng lúc (`TEP_TAI_CUNG_LUC`, 1 đến 200; trước là hằng 4), vì mỗi lượt nay có thể kéo dài 15 phút. `core-lead` đo: 20 lượt 19 MB cùng lúc làm bộ nhớ tiến trình tăng nhiều nhất khoảng 30 MB, tệp tạm dọn sạch cả khi xong lẫn khi bị ngắt; lúc cao điểm thư mục tạm chiếm tới 400 MB đĩa (đặt 200 thì tới 4 GB, ghi cạnh biến). Hết hạn 15 phút thì máy chủ trả câu báo rồi mới đóng kết nối (trước đây cắt luôn, người dùng không nhận được câu nào); máy chủ cho một yêu cầu tối đa 17 phút. Mọi tuyến nhận tệp (bốn tuyến PDF, hai tuyến Excel) đều qua cùng lớp chặn.
5. **Lệnh nạp dữ liệu mẫu trên máy chủ:** giữ trong `lenh.sh` vì cách A và B là bản thử. Lệnh tự từ chối khi hệ thống đã có đơn vị thật (câu có sẵn từ đợt 2); máy mới còn trống thì câu này không chặn được, nên hướng dẫn C và danh sách "trước khi chạy chính thức" ghi: bản chính không chạy lệnh này, không đặt `NGAY_GIA_LAP`; còn dòng "Số liệu minh họa" là chưa phải bản chính.
6. **Thứ tự đưa vào kho:** phần `backend`, `core-lead`, `frontend` của đợt 7 làm trên một bản sao tách từ commit `c361a89` trong lúc đợt 6 chờ kiểm toán, rồi gộp vào kho sau khi đợt 6 chốt (`ce1f294`). Từ `c361a89` đến `ce1f294` kho chỉ đổi tệp kiểu dáng, hai thành phần hiển thị, tài liệu và test, không trùng tệp nào của đợt 7.
7. **Việc của `ui-layout` trong đợt này** ngoài rà dải thông báo `429`: bốn ghi nhận để lại từ đợt 6 (INFO-114 đến INFO-117, xem 21.14 điểm 16).
8. **Test đổi vì đợt 7** (`security-qa`): `tests/setup/moi-truong.ts` đặt `API_GIOI_HAN_IP`, `API_GIOI_HAN_TAI_KHOAN`, `LOGIN_SAI_GIOI_HAN_IP` bằng `0`, để trống `CHAY_TREN_INTERNET`, xóa `TEP_TAI_CUNG_LUC`; mỗi giới hạn có test riêng bật lại đúng ngưỡng. Test đòi `/robots.txt` trả 404, test "tối đa bốn tệp một lúc", test ghim câu "1000", ba test quét tệp tĩnh (tệp `.sh`, `.service`, `.mau` và các biến mới của `.env.example`) sửa theo thiết kế này.
9. **Root không tin bất cứ thứ gì `nq04` ghi được** (sau phát hiện D9-01 của kiểm toán, mức Trung bình: tệp cài chạy lại đọc tên miền và cổng từ `.env` do `nq04` ghi được rồi ghép vào lệnh `sed` và vào tệp cấu hình của Caddy, nên ai chiếm được tài khoản chạy phần mềm thì lên được root ở lần chạy lại kế tiếp). Quy tắc cho mọi tệp lệnh chạy bằng root, ghi ở chú thích đầu mỗi tệp:
    - `.env` trên máy chủ: chủ `root`, nhóm `nq04`, quyền `640`. Không lệnh nào chạy dưới `nq04` ghi `.env`. Sửa `.env` thì dùng `sudo`.
    - Mọi giá trị đọc lại từ tệp đều kiểm bằng đúng phép kiểm của lần nhập đầu; sai thì dừng, câu báo nêu số dòng và tên biến, không in lại giá trị.
    - Không ghép giá trị vào `sed`, `eval` hay chuỗi lệnh; tệp cấu hình ghi bằng phép thế của bash hoặc `printf`. Dòng lệnh in ra cho người quản trị chép chạy chỉ nhận giá trị đúng dạng.
    - Dựng luôn ở thư mục bên cạnh do root giữ, với môi trường sạch (`env -i`), không có `.env`; xong mới đưa vào chỗ. Bộ cài gặp bản đã dựng xong thì giữ nguyên mã, chỉ làm lại cấu hình, và bảo dùng tệp cập nhật.
    - Trên cây `nq04` ghi được (`du-lieu`, thư mục sao lưu) root không chạy lệnh đệ quy và không đi theo liên kết; lệnh cần chạy dưới `nq04` thì chạy bằng `runuser` trong phiên bàn phím riêng.
    - Dựng bằng root (không phải người dùng không quyền): giữ, vì thư mục dựng và mã đều do root giữ và thư viện được khóa bằng mã băm trong `package-lock.json`. `security-qa` xét lại điểm này trong lượt đo lại.

10. **Đọc bản nháp hỏng thì khóa biểu, không ghi đè** (`frontend`, lượt 2 và 3). Mở một biểu là đọc bản nháp đã lưu trên máy chủ. Chỉ câu trả lời `404 NOT_FOUND` mới được hiểu là "chưa có bản nháp". Mọi kết quả khác (`429`, `5xx`, mất mạng, quá 15 giây chưa trả lời) thì biểu tạm khóa bằng `inert`, hiện câu "Chưa đọc được bản nháp đã lưu. Bấm Thử lại trước khi nhập tiếp, để không mất phần đã lưu." và nút "Thử lại"; trong lúc khóa không có lệnh lưu hay xóa bản nháp nào được gửi, kể cả lượt tự lưu 20 giây và lượt lưu khi tự đăng xuất. Lượt tự lưu chỉ được hẹn sau khi đã đọc được. Áp dụng cho bốn biểu: báo cáo quý, cập nhật việc, số liệu nền, mục dự án và nhà đất. Lý do: ở chế độ Internet có giới hạn tần suất và đường truyền kém, nếu coi mọi lỗi đọc là "chưa có bản nháp" thì lượt tự lưu kế tiếp ghi đè bản đã lưu bằng biểu trống.
11. **`429` hiện là "Chờ một lát", không hiện là "Lỗi"** (`ui-layout`: `ThongBaoGioiHan`, `TrangLoiTai gioiHan`; `frontend` nối vào mọi chỗ báo). Khung cảnh báo màu vàng có nhãn chữ, vùng báo là `role="status"`, câu là nguyên văn của máy chủ. Các mã khác (`400`, `401`, `403`, `409`, `413`, `5xx`) và câu tạm khóa 15 phút do sai mật khẩu giữ nguyên khung đỏ. Nhịp giữ phiên lùi theo `Retry-After`. Sau `429` không tự gọi lại ngay.
12. **Chỗ đặt câu báo chờ của lượt tải tệp:** sát dưới khối tệp (cách mép khối 16 px), chưa nằm trong viền khối như câu đỏ. Leader chấp nhận: nút chọn tệp và câu báo cùng nằm trong một chiều cao màn hình ở 375 px (cách nhau 169 đến 191 px; câu đỏ cũ là 168 px). Muốn đưa vào trong viền thì hai khối tệp của `ui/` cần thêm một thuộc tính; để lại, không làm trong đợt này.
13. **Ô tìm ở bảng từng đơn vị** chờ 600 ms sau khi ngừng gõ mới lọc (trước là 350 ms), để gõ một tên dài không tiêu nhiều lượt của mức 120 lượt trong 5 phút dành cho các đường tổng hợp.
14. **Khung bảng từng đơn vị** (D8-04) sau lượt sửa INFO-116: thuộc tính `role="region"`, `aria-label="Bảng từng đơn vị"`, `tabIndex={0}` nằm trên `div.bang-tong-hop-wrap`; dưới 720 px khung ẩn bằng `:has`, danh sách thẻ nằm ngoài khung nên không còn điểm dừng Tab thừa. Leader đo trang thật với 12, 13, 16, 18, 19 ô ở 768, 1024, 1280, 1440 px: đủ.
15. **Tài liệu:** `docs/HUONG-DAN-CAP-NHAT.md` có thêm Phần 6 (từ bản đợt 6 lên bản đợt 7; đợt 7 không đổi cơ sở dữ liệu); test đếm số phần được `security-qa` sửa theo. `docs/HUONG-DAN-CAI-DAT.md` Phần 7 và 11 bỏ câu cũ "chưa có sao lưu tự động" (sai từ đợt 6). Tên miền trong mọi tệp của kho là tên ví dụ `nq04.vi-du.vn`; tên miền Ban dự định dùng không ghi vào kho vì kho để công khai, phiếu câu hỏi gửi bộ phận công nghệ thông tin để chỗ trống cho người dùng tự điền. Đây là lựa chọn của Leader, người dùng có thể đổi.
16. **Giao diện, hai chỉnh sau khi Leader xem trang thật:** (a) nút, liên kết dạng nút, ô chọn tệp và nút gập mở nằm trong biểu tạm khóa (`[inert]`) hiện đúng kiểu nút khóa (`ui-layout`), vì nút "Lưu nháp" lúc khóa không bấm được nhưng trước đó trông như nút thường; (b) ở cổng vào, khi chưa đọc được phiên (`429` hoặc lỗi khác), khung báo nằm trong khung tối giản của trang đăng nhập, có tên hệ thống và tên Ban (`frontend`), thay cho một khung trên nền trống. Trạng thái đang tải giữ như cũ để khung đăng nhập không nháy mỗi lần mở bình thường.
17. **Tệp cập nhật chỉ hoàn tác đúng việc lượt này đã làm** (sau phát hiện D9-03 của kiểm toán, mức Thấp: gặp thư mục giữ bản cũ trùng tên thì hàm trả lại tưởng đó là bản vừa đổi tên, đưa bản đang chạy vào sai chỗ và in câu "đã chạy lại bản cũ" trong khi dịch vụ không chạy). Quy tắc cho `scripts/may-chu/`:
    - Mọi phép kiểm điều kiện đứng đầu tệp, trước khi dựng, dừng dịch vụ hay đổi thư mục; không đạt thì dừng với câu "Chưa đổi gì".
    - Mỗi bước có cờ riêng (đã dừng dịch vụ, từng mục dữ liệu đã chuyển, đã đổi bản cũ, đã đổi bản mới, đã chạm cơ sở dữ liệu); khi hỏng chỉ hoàn tác các bước có cờ.
    - Câu in về trạng thái phần mềm chỉ in sau khi đã kiểm thật (trang trạng thái trả lời); phần mềm vốn tắt từ trước thì không tự bật và nói rõ.
    - Ba lệnh `cai-may-chu.sh`, `cap-nhat-may-chu.sh`, `lenh.sh` dùng chung một khóa `flock` ở `/run` (chỉ root ghi được); lượt đến sau dừng ngay, chưa đổi gì. Sao lưu tự động chạy trong dịch vụ nên không vướng khóa.
    - Lệnh chạy dưới `nq04` nhận môi trường sạch với danh sách biến rõ ràng (không thừa hưởng biến của root), giống bước dựng.
    - Chạy lại bộ cài mà `Caddyfile` đang có khác bản sắp ghi thì giữ bản đang có dưới tên có ngày giờ (giờ Việt Nam) và in chỗ để; giống thì không tạo tệp.
    - `lenh.sh phuc-hoi` kiểm `.env` trước khi tắt phần mềm; bật lại mà phần mềm không trả lời thì báo và thoát mã khác 0.
18. **Thời gian chờ do máy chủ báo** (D9-04, mức Thấp, `frontend`): `Retry-After` chỉ nhận số hữu hạn lớn hơn 0 và kẹp trong khoảng 1 giây đến 15 phút; giá trị lạ thì dùng mức mặc định 60 giây. Mọi chỗ hẹn giờ, lùi nhịp, khóa nút "Thử lại" lấy khoảng chờ qua một hàm duy nhất (`choTheoMayChu`). Lý do: máy chủ của ta không gửi quá 900 giây, nhưng lớp đứng trước (đường hầm, tường lửa nhà cung cấp) có thể gửi giá trị bất thường; kiểm toán đo được hơn 1.500 lượt gọi trong 10 giây với `Infinity`.
19. **Biểu nhập, ba chỉnh sau lượt đo của kiểm toán** (`frontend`): (a) thân trả lời của lượt đọc bản nháp sai dạng thì coi là đọc hỏng như mọi lỗi khác (khóa, "Thử lại" gửi lượt đọc thật); (b) sau lượt lưu hoặc gửi hỏng, khung báo nằm trong màn hình, phía trên dải nút dính đáy, và nhận tiêu điểm (`LoiGhi`, áp dụng mọi biểu); (c) mục dự án và nhà đất, đổi "Loại": nội dung mang sang được ghi vào khóa mới ngay sau khi đọc được, ghi xong mới xóa khóa cũ; biểu đang khóa hoặc lượt lưu cuối hỏng thì câu hết phiên là "Nội dung gõ trong vài giây cuối có thể chưa kịp lưu.", không nói như đã lưu.
20. **Bộ cài nhận tường lửa** (D9-05, mức Thấp, `backend`): kết quả `ufw status` và `iptables -S INPUT` đọc vào biến rồi mới so; trong ba tệp không còn ống nào nối vào lệnh thoát sớm dưới `pipefail`. Lệnh đọc trạng thái tự hỏng thì in "CHÚ Ý: chưa đọc được trạng thái tường lửa của máy nên chưa mở cổng nào. Tự kiểm cổng 80 và 443 đã mở chưa.", không in "không chặn".
21. **Phục hồi trên máy chủ không bị cắt lúc đang thay dữ liệu** (D9-06, mức Thấp, `backend`). Kiểm toán đo được: lệnh `tsx` chuyển tiếp Ctrl+C cho tiến trình con và diệt nó nếu con đang bận, nên phục hồi có thể bị cắt giữa hai lần đổi tên tệp; khi đó câu trong nhật ký bảo chạy cài đặt, làm theo là ra hệ thống trống (dữ liệu cũ vẫn còn dưới tên có đuôi `truoc-phuc-hoi-<giờ>`). Quy tắc:
    - `lenh.sh phuc-hoi` gọi thẳng `node --import tsx`, không qua `npm` và lệnh `tsx`; `package.json` cũng đổi lệnh `phuc-hoi` như vậy (chưa thử trên Windows thật). Bước cập nhật cấu trúc trong lúc phục hồi chạy ở nhóm tiến trình riêng (trên Windows không tách được).
    - Dấu `du-lieu/.phuc-hoi-chua-thay` do `lenh.sh` tạo, `scripts/phuc-hoi.ts` xóa ngay trước khi thay. Sau khi lệnh phục hồi kết thúc với mã khác 0: còn dấu thì bật lại phần mềm, mất dấu thì giữ TẮT và báo. Phục hồi làm xong thì mã 0 dù có Ctrl+C giữa chừng. Dấu nằm trong cây `nq04` ghi được nên chỉ quyết "bật lại hay giữ tắt", không quyết việc gì cần quyền root.
    - `lenh.sh` chờ tiến trình phục hồi kết thúc thật rồi mới nhả khóa và in trạng thái cuối.
    - Bật lại không được sau một lượt phục hồi: câu báo nói lượt phục hồi có thể đã bị cắt, KHÔNG chạy cài đặt, chỗ để dữ liệu cũ, gửi người hỗ trợ.
    - Chốt chặn ở gốc, cho cả máy Windows: chưa có tệp cơ sở dữ liệu mà thư mục dữ liệu còn dấu vết lượt phục hồi dở thì phần mềm khi khởi động và các lệnh `cai-dat`, `db:migrate`, `du-lieu-mau`, `dat-lai-quan-tri` đều từ chối với cụm câu "Có một lượt phục hồi đang dở...".
    - **Câu báo phải chỉ được cách tự gỡ** (Leader thêm, vì Ban không có người trực kỹ thuật): `backend` cắt lệnh phục hồi ở 9 điểm rồi chạy lại, theo cả `npm run phuc-hoi` lẫn `lenh.sh phuc-hoi`, đều ra hệ thống dùng được và đúng bằng bản sao lưu. Vì vậy cụm câu phục hồi dở và hai nhánh báo của `lenh.sh` có dòng "Cách xử lý: chạy lại lệnh phục hồi rồi chọn lại bản sao lưu..." đặt trước dòng "Vẫn không được thì chụp màn hình này và gửi người hỗ trợ." Ngoại lệ: người dùng đã hủy trước lúc thay (dấu còn, dữ liệu nguyên) mà phần mềm không lên thì không in dòng cách xử lý, để không đè dữ liệu đang tốt bằng bản cũ hơn. Trên máy chủ, chạy lại từ trạng thái dở thì dịch vụ vẫn tắt, phải bật bằng lệnh máy in ra.
    - Chưa đo: mất điện thật, đầy đĩa, máy Windows thật, `systemd` thật (kể cả giới hạn 10 lần khởi động trong 300 giây của tệp dịch vụ; hướng dẫn ghi cách gỡ `systemctl reset-failed nq04` kèm chữ "chưa thử").
22. **Lúc cập nhật cơ sở dữ liệu trên máy chủ** (D9-07, mức Thấp): đứt phiên thì lệnh chạy tiếp tới xong và thoát mã 0; Ctrl+C hoặc lệnh dừng thì bước này bị cắt và tệp đi nhánh "Cập nhật CHƯA xong" kèm khối CÁCH LÙI. Leader giữ hành vi này (bước bị kẹt vẫn dừng được), chỉ sửa chú thích trong mã và câu trong hướng dẫn cho đúng điều đo được.
23. **Khối CÁCH LÙI** in tên thư mục bản hỏng có ngày giờ (`nq04.hong-<ngày>-<giờ>`, giờ Việt Nam, trùng thì thêm `-2`, `-3`) và dùng `mv -T` ở hai dòng đầu, để lùi nhiều lần không làm thư mục chui vào trong nhau. Không đặt được tên thì không in khối, báo người hỗ trợ.
24. **Đối chiếu hướng dẫn với trang chính thức của nhà cung cấp** (ngày 31/12/2026). Người dùng duyệt trên thẻ xin phép việc thêm bốn tên `docs.oracle.com`, `tailscale.com`, `www.duckdns.org`, `learn.microsoft.com` vào danh sách mạng được phép của môi trường làm việc; phạm vi đồng ý chỉ là việc đó. `ops-docs` đọc 9 trang, `security-qa` tự tải lại và soát. Cảnh báo chỉ dùng một cụm "chưa xác minh"; mỗi chỗ còn cảnh báo có một dòng lý do trong `docs/dua-len-internet/nguon.md`. Sau đối chiếu còn 30 dòng cảnh báo (A 16, B 11, trang chọn cách 2, danh sách trước khi chạy chính thức 1; lúc đầu 41, đếm cả dòng viết hoa đầu câu): chủ yếu là tên nút và ô trên màn hình quản trị của nhà cung cấp, loại thẻ được nhận, việc Tailscale tự chạy khi bật máy Windows, và việc đường hầm có giữ địa chỉ mạng thật của người dùng hay không.
25. **Câu báo sau phục hồi chỉ nói điều máy biết** (D9-08, mức Thấp, `backend`; sửa lại chính quy tắc ở điểm 21 do Leader thêm). Kiểm toán đo: phục hồi xong mã 0 rồi phần mềm không lên vì lý do khác (ví dụ cổng bị chương trình khác chiếm) thì câu "có thể đã bị cắt" và lời khuyên "chạy lại lệnh phục hồi" đều sai. `lenh.sh phuc-hoi` nay phân theo trạng thái:
    - Phục hồi đã xong mà phần mềm không lên: "Phục hồi đã xong nhưng phần mềm CHƯA chạy lại."; chưa thay dữ liệu nào mà phần mềm không lên: "Chưa thay dữ liệu nào nhưng phần mềm CHƯA chạy lại.". Cả hai chỉ tới lệnh xem nhật ký dịch vụ, nói rõ không cài đặt và KHÔNG cần phục hồi lại.
    - Lượt này chưa phục hồi xong mà máy chưa có tệp cơ sở dữ liệu (lượt trước bị cắt): in cách xử lý "chạy lại lệnh phục hồi", kể cả khi phần mềm đang tắt từ trước (không in "Bật bằng" vì bật không lên).
    - Phục hồi bị cắt hoặc hỏng sau khi đã bắt đầu thay: nhánh "ĐANG TẮT. Đừng bật." kèm cách xử lý, như điểm 21.
    - Trước khi tắt phần mềm, `lenh.sh` kiểm chỗ đặt dấu: có sẵn mà không phải tệp thường, hoặc không ghi được thư mục dữ liệu, thì dừng, chưa đổi gì.
    - Phép kiểm "có tệp cơ sở dữ liệu hay không" do root làm chỉ để chọn câu in, không quyết việc gì cần quyền root (điểm 9).
26. **Mọi lệnh nói cùng một điều khi đang phục hồi dở** (D9-09, mức Thấp): lệnh sao lưu (`scripts/sao-luu.ts`) cũng in cụm `CAU_PHUC_HOI_DO` và thoát mã 1, nên `lenh.sh sao-luu` và bước sao lưu của tệp cập nhật dừng với cùng cụm câu; tệp cập nhật khi đó chưa thay mã, không in khối CÁCH LÙI. Tài liệu trích câu màn hình phải đối chiếu với đúng tệp in ra câu đó.
27. **Lệnh phục hồi không chết khi mất thiết bị cuối** (ghi nhận của kiểm toán, `backend`): trước đoạn thay dữ liệu, `scripts/phuc-hoi.ts` gắn bộ nghe lỗi cho `process.stdout` và `process.stderr`, để lỗi ghi ra cửa sổ đã đóng không làm tiến trình dừng giữa hai lần đổi tên. Sau lệnh dừng mạnh tới cả nhóm, phục hồi chạy tới xong nhưng `lenh.sh` vẫn giữ phần mềm TẮT và in cách xử lý (hướng an toàn).
28. **Điều đã biết, Leader quyết chưa sửa ở đợt này:** (a) trên máy chủ, lệnh phục hồi gặp cổng bận in câu viết cho Windows ("Đóng cửa sổ chay.bat rồi chạy lại"; câu ở `src/core/sao-luu.ts`); (b) thư mục dữ liệu bị thay bằng một tệp thường thì `cai-dat`, `db:migrate` in câu lỗi chung có khuyên `phuc-hoi.bat`; (c) lần cập nhật đầu tiên từ một bản cũ hơn thì bước sao lưu chạy mã cũ nên in câu cũ. Cả ba không làm mất dữ liệu.
29. **Chữ kiểu mã dùng phông đã nạp** (Leader thấy khi xem ảnh giao; `ui-layout`). Trang Hướng dẫn trong ứng dụng viết câu máy báo bằng thẻ `code`; trước đây không có quy tắc phông cho `code`, `kbd`, `samp`, `pre` nên trình duyệt dùng phông mono của từng máy, và ở Chromium của hộp cát dấu tiếng Việt lệch khỏi chữ (trong chữ "thử lại", dấu hỏi nằm rời khỏi chữ "ư"). Trái `GIAO-DIEN.md` mục 19 điểm 25. Nay các thẻ này dùng `var(--sans)` (Source Sans 3), phân biệt bằng nền và viền mảnh, chữ 16px, tự xuống dòng; quy tắc ghi ở `GIAO-DIEN.md` mục 19 điểm 67. Nguồn chữ trong kho đều ở dạng dựng sẵn (Leader quét: 0 tệp có dấu rời). Thẻ kiểu mã chỉ sinh ra ở `src/components/huong-dan/markdown.tsx`.
30. **Chốt đợt 7** (Leader ghi ngày 31/12/2026, sau khi `AUDIT.md` đạt `PASSED` ở commit `3d27b80` cộng ba tệp test và báo cáo của người kiểm, lưu ở commit `4735739`):
    - Mười phát hiện D9-01 đến D9-10 (một mức Trung bình, chín mức Thấp) đã sửa và người kiểm đo lại đạt. Trọn bộ: 88 tệp, 2.760 test đạt. Không còn test ghim.
    - **Sửa sau khi chốt, chỉ ở tài liệu** (`ops-docs`; người kiểm xem lại phần khác biệt và ghi vào `AUDIT.md`): `README.md` đổi đoạn tình trạng (bỏ chữ "đang làm, chưa kiểm toán", gọi đúng là bản dùng thử đợt 7, nói rõ mới đo trên máy thử); bốn chỗ chữ của INFO-138; câu dặn cho INFO-132 và câu về nhật ký của lớp HTTPS cho INFO-137 trong hướng dẫn A và C; đầu trang, đầu mục 2.4 và chân trang của hướng dẫn C (bỏ chữ "bản nháp theo thiết kế" sau khi tên biến và các mức mặc định đã được đối chiếu với mã); một câu về mức riêng 120 lượt mỗi 5 phút của nhóm trang tổng hợp.
    - **Thêm vào danh sách "đã biết, chưa sửa ở đợt này"** (cùng điểm 28; không làm mất dữ liệu): INFO-132 (lệnh cập nhật gặp lượt phục hồi dở vẫn kết bằng dòng "Bật bằng: sudo systemctl start nq04" dù bật thì không lên; bốn dòng phía trên chỉ đúng việc phải làm, hướng dẫn A và C đã dặn); INFO-133 (vòng chờ "Lệnh phục hồi vẫn đang chạy" không có giới hạn thời gian); INFO-131 (`lenh.sh` ghim đường dẫn tệp cơ sở dữ liệu mặc định khi chọn câu báo); INFO-139 (ô chọn tệp gốc của trình duyệt, trong suốt, mang phông của máy ở hai trang nhập Excel; không ai nhìn thấy); INFO-140 (phiếu giao tài khoản dạng Word dùng phông Courier New cho tên đăng nhập và mật khẩu tạm); INFO-141 (một lần test chế độ Internet đỏ khi chạy chung, không tái hiện được, chưa rõ nguyên nhân gốc).
    - **Trang hướng dẫn trong ứng dụng không viết được `<giờ>` liền nhau** (test đợt 6 cấm mọi dấu nhọn mở kèm chữ trong tệp hướng dẫn, kể cả trong dấu mã). Bản sao lưu, phục hồi viết hai dấu nhọn trong hai dấu mã riêng; màn hình hiện đủ chữ, hai dấu nhọn nằm trong hai ô nhỏ. Leader đã xem ở 1280 và 375 px và nhận cách viết này.
    - **Kiểm cuối của Leader** trên bản dựng sạch từ cây có mã chốt, dữ liệu mẫu, thư mục tạm: 916 phép thử qua đường gọi máy chủ đạt cả; ô số liệu và việc mới chỉ hiện từ kỳ được thêm; bảy trang ở 375 px không tràn ngang, 0 lượt gọi ra ngoài; biểu khóa thì không lưu nháp được và không phát lệnh ghi nào; câu báo chờ thật (mã 429) nằm trong màn hình, trên dải dính đáy; chế độ Internet từ chối chạy với bốn kiểu cấu hình thiếu và chặn đúng tên máy lạ, nguồn lạ; chuỗi sao lưu, phục hồi, giả lập phục hồi dở chạy đúng (năm lệnh và máy chủ đều từ chối, không tạo cơ sở dữ liệu trống; chạy lại lệnh phục hồi thì dùng được).
    - **Điều người dùng đã đồng ý trong đợt 7, đúng phạm vi:** (a) làm tiếp các đợt còn lại mà không chờ dùng thử từng đợt, sai thì sửa (giới hạn "dừng trước bước đặt lên máy chủ thật" là Leader tự đặt thêm); (b) phương án đưa lên đầy đủ thì dùng loại miễn phí, coi như bản thử đầy đủ (chia thành cách A và cách B là việc của Leader); (c) cho phiên làm việc đọc bốn trang tài liệu của nhà cung cấp (duyệt trên thẻ, chỉ bốn tên máy đó). Mọi điểm khác của 22.10 là Leader tự chọn theo phép "cứ làm tiếp, sai thì sửa", vẫn chờ người dùng xem; trong đó có: không ghi tên miền dự định của Ban vào mã và tài liệu (dùng tên ví dụ, phiếu hỏi để chỗ trống); các mức giới hạn mặc định; chỗ đặt và lời của các câu báo chờ; dòng chỉ cách tự gỡ trong câu báo phục hồi dở; đổi phông của chữ kiểu mã.
    - **Còn 30 dòng "chưa xác minh"** trong hướng dẫn (A 16, B 11, tệp chọn cách 2, tệp trước khi chạy chính thức 1): là những điều về nhà cung cấp chưa đọc được ở trang chính thức. Con số 28 (A 15, B 10) ghi ở các lượt trước là đếm sót hai dòng viết hoa đầu câu; người kiểm nêu ở INFO-146, Leader sửa ở đây và ở điểm 24.
    - **Chưa kiểm được trong đợt 7** (báo người dùng): máy chủ thuê thật, tên miền và chứng chỉ thật, đường hầm thật (kể cả việc có chuyển địa chỉ mạng thật của người dùng hay không), mạng của Văn phòng Tỉnh ủy; Windows thật (cách B chỉ soát chữ; lệnh phục hồi trên Windows đã đổi cách gọi mà chưa thử trên Windows); `systemd`, tường lửa, `apt-get install` thật, máy arm64, SSH thật; mất điện và đầy đĩa thật lúc phục hồi, cơ sở dữ liệu lớn; tấn công dội yêu cầu; trình duyệt khác Chromium, điện thoại thật, trình đọc màn hình; Excel, Word, máy in thật; sao lưu tự động lúc 1 giờ sáng thật; đường truyền chậm thật và nhiều người dùng thật cùng lúc; chưa chạy `shellcheck` cho ba tệp lệnh (máy thử không có).
    - **Sau lượt soát cuối của người kiểm** (`AUDIT.md` mục 7.13; dòng trạng thái `PASSED` phủ cây `3716da8` cộng bốn tệp của người kiểm): dòng sửa con số ở trên và gạch đầu dòng này là phần Leader ghi thêm sau lượt soát, nằm ngoài dòng trạng thái, đúng như 7.13 đã báo trước. Ba ghi chú về chữ trong hướng dẫn A và C **chưa sửa trong gói giao đợt 7**, để lượt tài liệu kế tiếp: INFO-143 (tệp mẫu của lớp HTTPS không bật nhật ký truy cập, nên câu về "nhật ký của Caddy" cần nói rõ điều đó); INFO-144 (hướng dẫn C còn năm câu thời bản nháp như "chưa qua kiểm bảo mật", "đang kiểm", nay nói thấp hơn sự thật); INFO-145 (hai chỗ viết thư mục bản cũ "không tự bị dọn", trong khi tệp cập nhật chỉ giữ 2 bản gần nhất). Cả ba không ảnh hưởng dữ liệu hay cách chạy.
31. **Sau đợt 7: hướng dẫn cách B làm đúng từng bước thì không chạy được với dữ liệu mẫu** (Leader ghi ngày 01/01/2027; `ops-docs` sửa, `security-qa` kiểm). Chỉ sửa tài liệu; không sửa mã, không sửa tệp `.bat`, không sửa `docs/huong-dan/` (nên gói giao diện không đổi).
    - **Vì sao có lượt này.** Người dùng báo đăng ký tài khoản Oracle báo lỗi sau khi nhập thẻ tín dụng, dù đã kê khai đầy đủ, và hỏi còn máy chủ miễn phí nào khác không. Leader trả lời: các máy chủ đám mây miễn phí khác cũng đòi thẻ, nên khuyên đi cách B trước. **Khuyên đi cách B là lời của Leader; người dùng chưa chọn lối nào.** Trước khi chỉ từng bước, Leader đọc lại bản B ở commit `0fa3fe9` và đối chiếu với mã.
    - **Ba chỗ hở Leader thấy.** (a) Bản B chỉ dùng dữ liệu mẫu và bảo "đăng nhập bằng tài khoản thử", nhưng không có bước nào nạp dữ liệu mẫu. (b) `nap-du-lieu-mau.bat` đặt bản có dữ liệu mẫu ở cổng 3005 (tạo `.env` với `PORT=3005` và `NGAY_GIA_LAP=2027-07-15` khi thư mục chưa có `.env`), trong khi bản B ghi cổng 3004 ở sáu chỗ (con số sửa ở điểm 32; trước ghi năm), kể cả lệnh mở đường hầm: làm đúng từng chữ thì đường hầm trỏ vào cổng không có gì. (c) `cai-dat.bat` và `chay.bat` không tạo `.env`, còn bản B bảo mở tệp đó mà không nói làm gì khi tệp chưa có.
    - **Lỗi của Leader ở đợt 7.** Bản B được giao khi chưa ai đi hết các bước từ đầu đến cuối với đúng tình huống ghi ở đầu trang (dữ liệu mẫu). Kiểm toán đợt 7 soát từng câu trích và từng lệnh, không soát luồng. Quy tắc từ nay: mỗi bản hướng dẫn từng bước phải được người kiểm **đi khô từ đầu đến cuối** theo đúng tình huống của trang, đối chiếu từng bước với tệp lệnh và mã, trước khi giao.
    - **Lựa chọn của Leader cho bản B mới.** Viết cho đúng một tình huống: bản thử ở `C:\nq04-thu`, cổng 3005, khớp bảng "bản thử và bản chính" của hướng dẫn cài đặt. Thứ tự các phần là thứ tự làm: cài; nạp dữ liệu mẫu; chạy và kiểm trên chính máy; tài khoản và phần mềm Tailscale; bật chế độ Internet trong `.env` (giữ hai dòng đã có, thêm năm dòng); **sau đó mới** mở đường hầm; thử từ điện thoại; tự mở lại; tắt đường hầm. Chế độ Internet bật trước khi mở đường hầm, để không lúc nào phần mềm ra Internet khi chế độ đó còn tắt. Kiểm trên chính máy làm trước khi bật chế độ Internet, vì sau đó `kiemHost` từ chối cả `localhost` (đúng thiết kế mục 22.2).
    - **Đọc mã nguồn công khai của Tailscale** (kho `tailscale/tailscale`, nhánh chính, tệp `ipn/ipnlocal/serve.go`, tải ngày 01/01/2027; Leader đọc, `ops-docs` tự tải lại và đối chiếu). Lý do đọc: `kiemHost` so tiêu đề Host nguyên gốc với `ALLOWED_HOSTS`, nên cách B chỉ chạy được nếu lớp chuyển tiếp giữ nguyên tên máy. Thấy: với đích không phải Unix socket, tên máy gửi vào phần mềm là tên người dùng gõ; lớp chuyển tiếp tự đặt `X-Forwarded-Host`, `X-Forwarded-Proto` và `X-Forwarded-For` (bằng địa chỉ nguồn); với kết nối vào qua Funnel, địa chỉ nguồn đọc từ tiêu đề `Tailscale-Ingress-Src`. **Giới hạn:** đây là đọc mã, chưa chạy; bản cài trên Windows có thể khác nhánh chính; tệp này không cho biết lớp Funnel điền `Tailscale-Ingress-Src` thế nào. Bước kiểm cột "Địa chỉ mạng" trong nhật ký vẫn giữ, và vẫn ghi "Phải thử trước khi dùng".
    - **Dòng thêm ở bản A.** Bảng "Khi gặp trục trặc" có thêm dòng cho lỗi đăng ký sau khi nhập thẻ. Nội dung về loại thẻ lấy từ bản tóm tắt kết quả tìm kiếm về trang hỏi đáp chính thức, **chưa ai đọc trực tiếp trang đó**; dòng ghi đúng mức này, và hai dấu "chưa xác minh" về thẻ ở phần đầu bản A không gỡ.
    - **Số dòng "chưa xác minh"** trong bốn tệp hướng dẫn nay là 31 (A 16, B 12, tệp chọn cách 2, tệp trước khi chạy chính thức 1); ở điểm 30 là 30 (B 11). Bản B thêm hai dòng về chỗ đổi tên máy và chỗ hiện tên mạng trên trang quản lý của Tailscale, bớt một dòng nay đã thay bằng kết quả đọc mã.
    - **Sửa lại một câu của điểm 30.** Ba ghi chú INFO-143, INFO-144, INFO-145 mà điểm 30 ghi "chưa sửa trong gói giao đợt 7" đã được sửa ở lượt tài liệu ngay sau đó (`AUDIT.md` mục 7.14 đến 7.16, `PASSED` ở commit `6eb7351`, gói cập nhật làm từ commit `0fa3fe9`).
    - **Vẫn chưa kiểm được.** Chưa ai làm cách B trên máy Windows thật và với Tailscale thật; chưa ai đăng ký được tài khoản ở nhà cung cấp của cách A. Mọi câu mới về Tailscale trong bản B là đối chiếu trang hoặc đọc mã, không phải chạy thử.
32. **Sau đợt 7, lượt 2: sửa theo kết quả kiểm toán bản B** (`AUDIT.md` mục 7.17; Leader ghi ngày 01/01/2027). Kết quả kiểm ở commit `3d859a5`: `FAILED`, năm phát hiện mức Thấp (D11-01 đến D11-04 ở tài liệu, D11-05 ở mã); ba chỗ hở của bản B cũ đã hết. **Lượt này có sửa mã** (ba chỗ nhỏ dưới đây), nên phải chạy lại trọn bộ test và dựng lại gói. Mọi lựa chọn trong điểm này là của Leader; người dùng chưa xem.
    - **K1, `core-lead`, sửa D11-05.** `src/services/nhap-tai-san-service.ts`, bước thực hiện lô nhập Excel: phép kiểm lại từng mục phải từ chối mục có ngày xử lý xong, bằng chính hàm `thieuMinhChungKhiXong(ngayXuLyXong, 0)` mà đường thêm từng mục đang dùng (mục mới chưa thể có minh chứng). Kết quả là câu đã có: `Dữ liệu đã thay đổi so với lúc xem trước. Tải tệp lên lại.` (mã 409). Không thêm câu mới, không đổi đường dùng thường (tệp Excel không có cột ngày xử lý xong).
    - **K1b, `core-lead`, thêm sau khi `core-lead` rà và báo lại (cùng ngày).** Cùng hàm đó còn ba chỗ cùng kiểu, cũng chỉ tới được khi ghi thẳng được vào cơ sở dữ liệu: (1) bước thực hiện lô ghi giá trị thô của lô thay vì giá trị đã chuẩn hóa mà phép kiểm trả về (đường thêm từng mục ghi giá trị đã chuẩn hóa); (2) không kiểm loại và phương án có thuộc danh sách cho phép, lô mang giá trị lạ thì máy chủ trả mã 500; (3) danh sách địa bàn sai kiểu cũng ra mã 500. Sửa: bước thực hiện lô dựng danh sách mục đã chuẩn hóa từ kết quả kiểm rồi ghi danh sách đó; kiểm loại và phương án theo danh sách cho phép; nội dung lô sai dạng ở bất cứ chỗ nào thì trả mã 409 với câu đã có, không để ra mã 500. Với lô do chính phần mềm tạo từ tệp Excel, dữ liệu ghi xuống phải giống từng trường như trước khi sửa.
        - Kết quả `core-lead` báo sau khi sửa: so 18 mục của hai tệp Excel (một xã, một sở) ở bản trước và bản sau, dữ liệu ghi xuống giống từng trường. Hai điều biết mà giữ: (1) nếu ô Hiện trạng có ký tự điều khiển nằm giữa một chữ cái và dấu của nó thì bản sau lưu chữ ghép sẵn, bản trước lưu chữ và dấu rời (cùng một chữ; do hàm chuẩn hóa đoạn văn ghép dấu trước khi bỏ ký tự điều khiển nên chuẩn hóa hai lần khác một lần; chưa thử bằng tệp Excel thật); (2) chỗ mở xem lại một lô đã bị sửa sai dạng trong cơ sở dữ liệu vẫn đọc thẳng nội dung lô, có thể ra mã 500 (chưa thử); lượt này chỉ sửa bước thực hiện.
    - **K2, `backend`, `src/models/env.ts`, hàm `loiCheDoInternet`.**
        - (a) Câu báo khi `TRUST_PROXY` là 0: giữ nguyên phần đang có, thêm vào cuối đúng câu sau: ` Giới hạn số lần gọi đăng nhập theo địa chỉ mạng (LOGIN_RATE_LIMIT, mặc định 300 lần mỗi 15 phút) vẫn còn và không đặt về 0 được.`
        - (b) Ở chế độ Internet, mỗi mục của `ALLOWED_HOSTS` phải đúng dạng tên máy: chỉ gồm chữ `a` đến `z`, chữ số, dấu chấm, dấu gạch ngang, và có thể kèm dấu hai chấm cùng số cổng ở cuối (`^[a-z0-9.-]+(:[0-9]{1,5})?$`, xét sau khi đã đổi về chữ thường như hiện nay). Mục sai dạng thì máy chủ không khởi động, báo (mỗi mục sai một dòng, mục in lại cắt ở 80 ký tự): `ALLOWED_HOSTS có mục ghi sai dạng: "<mục>". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn`. Lý do: đo ở 7.17 (INFO-155), ghi `ALLOWED_HOSTS=https://<tên>` thì máy chủ vẫn khởi động rồi từ chối chính tên đúng, người không rành kỹ thuật không biết vì sao. Chỉ áp ở chế độ Internet; khi chế độ này tắt thì không đổi gì.
        - (c) Thêm sau khi `backend` báo lại (cùng ngày): mục đúng dạng nhưng kết thúc bằng `:443` cũng bị từ chối lúc khởi động, báo: `ALLOWED_HOSTS có mục ghi kèm cổng 443: "<mục>". Bỏ phần :443, chỉ ghi tên miền. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn` (mục in lại cắt ở 80 ký tự). Lý do: `kiemHost` với mục có cổng chỉ nhận đúng `tên:cổng`, còn địa chỉ HTTPS ở cổng mặc định thì tiêu đề Host không mang cổng, nên mục `tên:443` từ chối chính tên đúng. Đây là suy từ mã và từ cách trình duyệt gửi tiêu đề Host, chưa thử qua lớp HTTPS thật. Cổng khác 443 vẫn nhận (địa chỉ công khai có thể ở cổng khác).
        - (d) Biết mà giữ: phép kiểm ở (b) từ chối địa chỉ IPv6 trong ngoặc vuông và tên có dấu gạch dưới, dù `kiemHost` khớp được hai dạng đó. Chủ ý: chế độ Internet là để người dùng vào bằng một tên miền công khai. Cần hai dạng này thì phải sửa mã.
    - **K3, `backend`, `src/api/server.ts`, hàm in địa chỉ lúc khởi động.** Khi chế độ Internet tắt: không đổi một chữ. Khi chế độ Internet bật: thay hai dòng `Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:` và `  Trên máy này:  http://…` bằng: dòng `Hệ thống đã chạy ở chế độ Internet. Phần mềm chỉ nhận yêu cầu gửi tới địa chỉ sau, qua lớp HTTPS đứng trước:`; rồi mỗi mục của `ALLOWED_HOSTS` một dòng `  https://<mục>`; rồi dòng `Mọi địa chỉ khác đều bị từ chối, kể cả http://localhost:<PORT> mở ngay trên máy này.` Nếu `ALLOWED_HOSTS` có mục `localhost` hoặc `localhost:<PORT>` thì dòng cuối chỉ in `Mọi địa chỉ khác đều bị từ chối.` Các dòng sau đó (chưa dựng giao diện, cảnh báo ngày giả lập, cách tắt) giữ nguyên. Dòng đầu cửa sổ `Chế độ Internet: bật. Tên miền cho phép: ….` giữ nguyên. Lý do: INFO-154, cửa sổ đang in một địa chỉ mà chính phần mềm từ chối. Câu mới không nói địa chỉ HTTPS "vào được", vì phần mềm không biết lớp đứng trước đã mở chưa. Một test hiện có đang ghim dòng cũ (`tests/dot7-che-do-internet.test.ts`): `security-qa` sửa test đó ở lượt soát lại, `backend` không sửa test.
    - **Tài liệu, `ops-docs`.** D11-01, D11-03, D11-04: theo câu người kiểm đề nghị ở 7.17. D11-02: nói đủ ba giới hạn theo địa chỉ mạng ở cách B, cách C (kể cả bảng biến 2.4) và `.env.example`; ghi rõ `LOGIN_RATE_LIMIT` không đặt về 0 được nhưng nâng được (từ 1 đến 100000), kèm đánh đổi; **không ghi một con số khuyên dùng**: mức nâng tùy số người dùng đi chung một địa chỉ, ở cách C là việc hỏi bộ phận công nghệ thông tin. Thêm các ghi chú INFO của 7.17: INFO-151 (điều kiện và chỗ dựa của câu về `X-Forwarded-For` trong bảng nguồn); INFO-152 (máy chưa có bản chính: giải nén ra thư mục `nq04` rồi đổi tên thành `nq04-thu`; chỗ trỏ "Phần 6 bước …" viết cho khỏi lẫn với "Bước 1" đến "Bước 12" của hướng dẫn cài đặt); INFO-153 (dòng `PORT` thiếu hoặc khác 3005 thì làm gì); INFO-155 (dòng bảng trục trặc cho ca không thấy `Chế độ Internet: bật`, và ca câu báo mới của K2b); INFO-156 (chỗ xem tên mạng: đọc trực tiếp trang chính thức rồi ghi, không đoán); INFO-159 (bước kiểm cột Địa chỉ mạng không đòi biết địa chỉ của điện thoại: đăng nhập từ hai mạng khác nhau, hai dòng nhật ký phải ghi hai địa chỉ khác nhau và không dòng nào là `127.0.0.1`); các câu cửa sổ in mới của K3 ở Phần 5.
    - **INFO-157: chỉ ghi cảnh báo trong tài liệu, không sửa tệp `.bat`.** `tu-khoi-dong.bat` đăng ký một tên việc duy nhất có cờ ghi đè: máy đã bật tự mở cho bản chính mà làm Phần 8.1 ở bản thử thì việc tự mở của bản chính bị thay. Sửa tệp lệnh (mỗi thư mục một tên việc) là đổi hành vi trên Windows mà máy thử không chạy được, nên chưa làm; bản B và hướng dẫn cài đặt ghi rõ: mỗi máy chỉ bật tự mở cho một bản. Đây là điều đọc từ tệp lệnh, chưa chạy trên Windows.
    - **INFO-162: test phụ thuộc ngày thật.** Ngày 01/01/2027 hai test đỏ trên mã không đổi; một test trong đó che D11-05. Người kiểm đã sửa hai test. Sau khi lượt này đạt, làm một lượt riêng: chạy trọn bộ với đồng hồ dời qua các mốc sau (ví dụ sau ngày giả lập 15/07/2027) để tìm test còn phụ thuộc ngày thật. Lượt riêng đó không chặn việc giao gói này.
    - **Số dòng "chưa xác minh"** sau lượt sửa của `ops-docs` (Leader đếm lại): bốn tệp hướng dẫn vẫn tổng 31, nhưng chia khác điểm 31: A 17 (thêm dấu ở dòng về thẻ), B 11 (bớt dấu ở chỗ trang DNS của trang quản lý, nay đã đọc trực tiếp trang chính thức về chứng chỉ HTTPS ngày 01/01/2027), tệp chọn cách 2, tệp trước khi chạy chính thức 1. Bảng nguồn có 17 dòng mang chữ này.
    - **Thêm ở bản B mục 4.4 (Leader đề nghị, `ops-docs` đọc mã rồi viết).** Cách lấy đủ địa chỉ `<ten-may>.<ten-mang>.ts.net` ngay trên máy: gõ lệnh `tailscale cert` không kèm tên, đọc dòng gợi ý. Nguồn: tệp `cmd/tailscale/cli/cert.go` của kho công khai `tailscale/tailscale`, nhánh chính, tải ngày 01/01/2027; **đọc mã, chưa chạy**, bản cài trên Windows có thể khác. Lý do thêm: bản trước bảo "hỏi người có quyền trên tài khoản", trong khi người đọc chính là người tạo tài khoản (INFO-156), và địa chỉ này phải có trước khi bật chế độ Internet.
33. **Sau đợt 7, lượt 3: kết quả soát lại và việc còn lại** (`AUDIT.md` mục 7.18; Leader ghi ngày 01/01/2027). Kết quả kiểm ở commit `e1709f6`: `FAILED`, vì còn một phát hiện mới mức Thấp, chỉ ở tài liệu (D12-01). Năm phát hiện D11-01 đến D11-05 đã đóng. Ba chỗ sửa mã của điểm 32 (K1 và K1b, K2, K3) đo đạt, không có phát hiện nào ở mã. Trọn bộ test: 90 tệp, 2.821 test, đạt hết (số của người kiểm). Mọi lựa chọn trong điểm này là của Leader; người dùng chưa xem.
    - **D12-01, `ops-docs`.** Bản B bảo mở "Command Prompt hoặc PowerShell", trong khi mọi lệnh Tailscale của bản B bắt đầu bằng một đường dẫn đặt trong dấu nháy kép; theo trang `about_Operators` của Microsoft, PowerShell không chạy lệnh viết như vậy nếu thiếu toán tử gọi `&`. Quyết định: bản B chỉ dùng Command Prompt, nói rõ không dùng PowerShell, và chỉ cách mở Command Prompt từng bước. Không viết thêm một bộ lệnh riêng cho PowerShell: hai bộ lệnh dễ lẫn, và chưa bộ nào chạy trên Windows thật. Bảng "Khi gặp trục trặc" thêm một dòng cho ca gõ nhầm vào PowerShell. Điều này là đọc tài liệu chính thức, **chưa chạy trên Windows thật**.
    - **Ghi chú của 7.18 sửa cùng lượt, `ops-docs`:** INFO-163, INFO-164, INFO-165, INFO-166, INFO-167, INFO-168, INFO-172, INFO-174.
    - **INFO-169 và INFO-170 (`backend`): chưa sửa ở lượt này, dồn vào lượt riêng cùng INFO-162.** Lý do: cả hai chỉ xảy ra khi người quản máy ghi `ALLOWED_HOSTS` khác điều ba bản hướng dẫn bảo ghi (chỉ tên miền, không kèm cổng); INFO-169 còn đòi ghi được tệp `.env`. Ở các ca đó máy chủ hoặc không khởi động, hoặc từ chối chính tên đúng, hoặc (ca ghi thêm `localhost`) in thêm một dòng địa chỉ; không ca nào mở thêm quyền cho ai. (Câu này đã sửa theo INFO-178 của mục 7.19: bản trước ghi thêm vế "không dấu chấm cuối", trong khi không bản hướng dẫn nào nhắc dấu chấm cuối, và gộp ca `localhost` vào hai dạng kia.) Sửa mã ngay thì phải chạy lại trọn bộ và chậm việc giao bản hướng dẫn đã sửa. Cách sửa chốt ở lượt riêng đó.
    - **Sửa điều đã ghi ở điểm 32 về K1b, theo số đo của người kiểm (INFO-171).** (1) Với tệp Excel thật, bản trước và bản sau lưu giống nhau, nên điều "biết mà giữ" thứ nhất không xảy ra trên đường dùng thường. Chỉ lô bị sửa thẳng trong cơ sở dữ liệu mới khác, và chiều khác ngược với câu ở điểm 32: bản sau bỏ ký tự điều khiển nhưng để chữ và dấu rời; bản trước ghi nguyên chuỗi có ký tự điều khiển. (2) Mở xem lại một lô sai dạng: mã 500 ở 3 trong 100 ca thử, giống bản trước. Bước thực hiện còn 2 ca mã 500 (nội dung lô không phải JSON, hoặc rỗng; lỗi ở bước đọc lô, trước khi tới khuôn kiểm). Mọi ca này đều đòi ghi thẳng được vào cơ sở dữ liệu và phản hồi là câu chung của hệ thống: giữ nguyên, không sửa ở lượt này. (3) Lô có ngày là chuỗi rỗng khi chưa có phương án thì được nhận và ghi xuống là để trống, đúng như hàm kiểm của biểu; giữ.
    - **INFO-173: biết mà giữ.** Phép kiểm từ hai mạng ở bản B Phần 7 bước 4 là điều kiện cần, chưa đủ: hai địa chỉ khác nhau chưa chứng minh đó là địa chỉ của người dùng. Bản B vẫn ghi điều này chưa kiểm được trên Tailscale thật.
    - **Lượt soát lại sau khi `ops-docs` sửa:** phần đổi chỉ ở tài liệu, nên người kiểm chạy lại các tệp test có đọc tài liệu và quét kho, không cần chạy lại trọn bộ; mã không đổi so với `e1709f6`.
34. **Sau đợt 7, lượt 4: gói đã giao và lượt sửa nhỏ tiếp theo** (`AUDIT.md` mục 7.19; Leader ghi ngày 01/01/2027). Kết quả kiểm ở commit `977d3fd`: `PASSED`; D12-01 đã đóng; trọn bộ 90 tệp, 2.830 test đạt (số của người kiểm). Gói giao cho người dùng dựng từ commit `e8309fd` (là `977d3fd` cộng báo cáo 7.19 và một tệp test của người kiểm). Vẫn chưa ai chạy trên Windows, Command Prompt, PowerShell hay Tailscale thật. Mọi lựa chọn trong điểm này là của Leader; người dùng chưa xem.
    - **INFO-176 và INFO-177, `ops-docs`.** Sửa bản B theo đúng câu người kiểm đề nghị ở 7.19: ba chỗ gọi tắt lệnh (`funnel status`, `funnel --bg 3005`) trỏ về lệnh đầy đủ ở Phần 6; dòng trục trặc về PowerShell có thêm lối ra cho ca đã ở đúng Command Prompt mà lệnh vẫn không chạy.
    - **K4, `backend`, `src/models/env.ts`, hàm `loiCheDoInternet` (INFO-169, INFO-170).** Chỉ áp ở chế độ Internet; khi chế độ này tắt thì không đổi gì. Không đổi một chữ nào của các câu báo.
        - (a) Mục in lại trong câu báo "ghi sai dạng": lấy 80 ký tự đầu như hiện nay, rồi thay mọi ký tự nằm ngoài khoảng chữ ASCII in được (mã `0x20` đến `0x7E`) bằng dấu `?`. Lý do: mục có dấu xuống dòng hoặc ký tự điều khiển đang làm vỡ khung câu báo trên cửa sổ của người quản máy.
        - (b) Phép kiểm dạng chặt hơn: mục phải là các nhãn nối nhau bằng một dấu chấm; mỗi nhãn chỉ gồm chữ `a` đến `z`, chữ số, dấu gạch ngang, không bắt đầu và không kết thúc bằng dấu gạch ngang; có thể kèm dấu hai chấm và số cổng từ 1 đến 65535, viết không có số 0 đứng đầu. Mục không đạt thì báo bằng chính câu "ghi sai dạng" đang có. Hệ quả: `ten.`, `.ten`, `a..b`, `ten:0443`, `ten:0`, `ten:70000` bị từ chối lúc khởi động, thay vì được nhận rồi từ chối chính tên đúng lúc chạy. Phép kiểm `:443` (K2c) giữ nguyên, xét với mục đã đúng dạng.
        - (c) Biết mà giữ: mục `localhost` trong danh sách vẫn được nhận và cửa sổ in dòng `  https://localhost`. Đó là mục người quản máy tự thêm; ba bản hướng dẫn đưa lên Internet không bảo thêm. Riêng `.env.example` và hướng dẫn cài đặt, phần chạy trong mạng nội bộ, bảo ghi `localhost:3004`; bản chính đổi sang chế độ Internet mà giữ mục đó thì cửa sổ cũng in dòng `  https://localhost:3004`. (Câu này đã sửa theo INFO-180 của mục 7.20: bản trước ghi "không bản hướng dẫn nào bảo thêm", rộng hơn điều tài liệu thật sự ghi.)
    - **INFO-162, `security-qa`.** Chạy trọn bộ test với đồng hồ dời qua các mốc sau (ít nhất một mốc sau ngày giả lập 15/07/2027 và một mốc sang năm 2028) để tìm test còn phụ thuộc ngày thật. Test sai vì phụ thuộc ngày thì người kiểm sửa test; nếu lộ ra lỗi của mã thì ghi thành phát hiện.
    - **Thứ tự:** `ops-docs` và `backend` sửa trước (hai phạm vi tệp tách nhau), rồi `security-qa` soát cả lượt, chạy lại trọn bộ vì có đổi mã, và làm lượt đồng hồ dời. Đạt thì dựng gói cập nhật.
35. **Sau đợt 7, lượt 5: kết quả lượt sửa nhỏ và một chỗ chữ còn lại** (`AUDIT.md` mục 7.20; Leader ghi ngày 01/01/2027). Kết quả kiểm ở commit `aecb1c1`: `PASSED`; không có phát hiện mới từ mức Thấp trở lên; trọn bộ 90 tệp, 2.843 test đạt ở đồng hồ thật (số của người kiểm). Báo cáo 7.20 và bốn tệp test của người kiểm lưu ở commit `bf5563e`. Vẫn chưa ai chạy trên Windows, Command Prompt, PowerShell hay Tailscale thật. Mọi lựa chọn trong điểm này là của Leader; người dùng chưa xem.
    - **K4 đo đạt** trên máy chủ thật (124 lượt bật ở chế độ Internet bật; chế độ Internet tắt đo riêng bằng năm cấu hình ở hai mốc trước và sau): mục sai dạng theo điểm 34 (b) không khởi động; mục đúng dạng chạy và chỉ nhận đúng tên đã ghi; mục in lại chỉ còn ký tự ASCII in được, không quá 80 ký tự, trên một dòng; mục rất dài không làm chậm bất thường; chế độ Internet tắt thì không đổi. Chưa thử trên Windows: tệp `.env` có dấu xuống dòng kiểu Windows, và cách cửa sổ Windows hiện dấu `?`.
    - **Lượt đồng hồ dời (INFO-162).** Chạy trọn bộ ở bốn mốc: 05/04/2027, 15/07/2027, 01/08/2027, 29/02/2028. Hai test phụ thuộc ngày thật đã được người kiểm sửa (`tests/dot3-dong-ho.test.ts`, `tests/dot3-nhat-ky.test.ts`); không lộ lỗi nào của mã. Biết mà giữ: một test của `tests/dot4-migration.test.ts` đỏ ở mọi mốc dời và xanh ở đồng hồ thật, vì cách dời không dời được đồng hồ của bộ máy migration; mã ứng dụng không đọc cột thời điểm đó. Giới hạn của cách dời: giờ trong ngày, đồng hồ của SQLite và của hệ điều hành không dời theo. Sau khi sửa test, người kiểm chạy lại năm tệp liên quan ở cả bốn mốc, chưa chạy lại trọn bộ ở các mốc dời.
    - **INFO-179 (`backend`): biết mà giữ, không sửa ở lượt này.** (1) Mục in lại vẫn giữ chữ ASCII nên phần trong dấu nháy có thể đọc như một câu chỉ dẫn; khung câu báo không vỡ. (2) Câu "ghi sai dạng" giữ nguyên chữ theo điểm 34, nên với dấu chấm thừa, dấu gạch ngang ở đầu hay cuối nhãn, hoặc số cổng sai thì phần chỉ dẫn của câu không nêu đúng nguyên nhân. (3) Phép kiểm không xét độ dài nhãn hay tên và nhận nhãn toàn chữ số. Cả ba đều đòi quyền ghi tệp `.env`. Nếu sau này đổi chữ câu báo thì thêm ý "không có dấu chấm ở cuối; nếu kèm cổng thì cổng từ 1 đến 65535" và sửa hai dòng bảng của bản B cho khớp; việc đó kéo theo chạy lại trọn bộ.
    - **INFO-180 (Leader):** đã sửa câu cuối của điểm 34 (c) ở trên.
    - **INFO-181, `ops-docs`.** Mục 8.4 của bản B còn một chỗ gọi tắt `funnel status` không kèm chỗ trỏ. Sửa theo đúng câu người kiểm đề nghị ở 7.20. Sau đó `security-qa` soát ngắn: phần đổi chỉ ở tài liệu và tệp kiến trúc này, mã không đổi so với `aecb1c1`, nên chạy lại các tệp test có đọc tài liệu và quét kho, bỏ ngoại lệ dành cho mục 8.4 trong test. Đạt thì dựng gói cập nhật từ commit có báo cáo đó.
36. **Sau đợt 7, lượt 6: gói cập nhật đã giao** (`AUDIT.md` mục 7.21; Leader ghi ngày 01/01/2027). Kết quả soát ngắn ở commit `924980a`: `PASSED`; INFO-180 và INFO-181 đã sửa; trọn bộ 90 tệp, 2.843 test đạt (số của người kiểm). Gói cập nhật giao cho người dùng dựng từ commit `b5f0abd` (là `924980a` cộng báo cáo 7.21 và một tệp test của người kiểm). Vẫn chưa ai chạy trên Windows, Command Prompt, PowerShell hay Tailscale thật. Mọi lựa chọn trong điểm này là của Leader; người dùng chưa xem.
    - **INFO-182 (Leader):** đã sửa phần trong ngoặc ở điểm 35, ý "K4 đo đạt", theo câu người kiểm đề nghị. Chỗ sửa này và điểm 36 làm sau khi lưu báo cáo 7.21, chỉ ở tệp này, nên nằm ngoài phạm vi trạng thái ghi ở dòng đầu `AUDIT.md` và không có trong gói đã giao.
    - **Việc còn mở sau lượt này:** INFO-179 (biết mà giữ, điểm 35); thử trên Windows và Tailscale thật; các lựa chọn của Leader ở đợt 6, đợt 7 và các điểm 31 đến 36 chờ người dùng xem.
