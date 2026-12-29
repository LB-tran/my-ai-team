-- Cả migration nằm trong một giao dịch: lỗi giữa chừng thì không đổi gì.
BEGIN;

-- CreateTable
CREATE TABLE "muc_tai_san" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma" TEXT NOT NULL,
    "loai" TEXT NOT NULL,
    "ten" TEXT NOT NULL,
    "tenSoSanh" TEXT NOT NULL,
    "donViId" INTEGER NOT NULL,
    "hienTrang" TEXT NOT NULL,
    "phuongAn" TEXT NOT NULL,
    "phuongAnKhac" TEXT,
    "hanXuLy" TEXT,
    "ngayXuLyXong" TEXT,
    "tinhTrang" TEXT NOT NULL,
    "boLuc" DATETIME,
    "boBoiId" INTEGER,
    "lyDoBo" TEXT,
    "gopVaoId" INTEGER,
    "gopLuc" DATETIME,
    "gopBoiId" INTEGER,
    "diaBanThemKhiGop" JSONB,
    "laMau" BOOLEAN NOT NULL DEFAULT false,
    "phienBan" INTEGER NOT NULL DEFAULT 0,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "taoBoiId" INTEGER NOT NULL,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "muc_tai_san_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "muc_tai_san_gopVaoId_fkey" FOREIGN KEY ("gopVaoId") REFERENCES "muc_tai_san" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "muc_tai_san_dia_ban" (
    "mucTaiSanId" INTEGER NOT NULL,
    "diaBanId" INTEGER NOT NULL,

    PRIMARY KEY ("mucTaiSanId", "diaBanId"),
    CONSTRAINT "muc_tai_san_dia_ban_mucTaiSanId_fkey" FOREIGN KEY ("mucTaiSanId") REFERENCES "muc_tai_san" ("id") ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT "muc_tai_san_dia_ban_diaBanId_fkey" FOREIGN KEY ("diaBanId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "lich_su_tai_san" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "mucTaiSanId" INTEGER NOT NULL,
    "luc" DATETIME NOT NULL,
    "taiKhoanId" INTEGER NOT NULL,
    "tenNguoiLuc" TEXT NOT NULL,
    "hanhDong" TEXT NOT NULL,
    "tuTinhTrang" TEXT,
    "denTinhTrang" TEXT,
    "lienQuanId" INTEGER,
    "ghiChu" TEXT,
    CONSTRAINT "lich_su_tai_san_mucTaiSanId_fkey" FOREIGN KEY ("mucTaiSanId") REFERENCES "muc_tai_san" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cap_giu_rieng" (
    "mucNhoId" INTEGER NOT NULL,
    "mucLonId" INTEGER NOT NULL,
    "luc" DATETIME NOT NULL,
    "boiId" INTEGER NOT NULL,

    PRIMARY KEY ("mucNhoId", "mucLonId"),
    CONSTRAINT "cap_giu_rieng_mucNhoId_fkey" FOREIGN KEY ("mucNhoId") REFERENCES "muc_tai_san" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "cap_giu_rieng_mucLonId_fkey" FOREIGN KEY ("mucLonId") REFERENCES "muc_tai_san" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "khai_khong_co" (
    "donViId" INTEGER NOT NULL,
    "loai" TEXT NOT NULL,
    "luc" DATETIME NOT NULL,
    "boiId" INTEGER NOT NULL,

    PRIMARY KEY ("donViId", "loai"),
    CONSTRAINT "khai_khong_co_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- lo_nhap: chỉ thêm cột, không dựng lại bảng.
ALTER TABLE "lo_nhap" ADD COLUMN "loai" TEXT NOT NULL DEFAULT 'DON_VI';
ALTER TABLE "lo_nhap" ADD COLUMN "donViId" INTEGER;

-- minh_chung: thêm cột tại chỗ (không chép, không xóa bảng). CHECK viết ở cột nhưng so được hai cột; SQLite kiểm luôn
-- mọi dòng đang có. Prisma không biết CHECK này: migration sau nào dựng lại bảng minh_chung phải chép lại nó.
ALTER TABLE "minh_chung" ADD COLUMN "mucTaiSanId" INTEGER
    REFERENCES "muc_tai_san" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
    CONSTRAINT "minh_chung_dung_mot_chu" CHECK (("viecDonViId" IS NULL) <> ("mucTaiSanId" IS NULL));
CREATE INDEX "minh_chung_mucTaiSanId_idx" ON "minh_chung"("mucTaiSanId");

-- CreateIndex
CREATE UNIQUE INDEX "muc_tai_san_ma_key" ON "muc_tai_san"("ma");

-- CreateIndex
CREATE INDEX "muc_tai_san_donViId_idx" ON "muc_tai_san"("donViId");

-- CreateIndex
CREATE INDEX "muc_tai_san_loai_tinhTrang_idx" ON "muc_tai_san"("loai", "tinhTrang");

-- CreateIndex
CREATE INDEX "muc_tai_san_gopVaoId_idx" ON "muc_tai_san"("gopVaoId");

-- CreateIndex
CREATE INDEX "muc_tai_san_dia_ban_diaBanId_idx" ON "muc_tai_san_dia_ban"("diaBanId");

-- CreateIndex
CREATE INDEX "lich_su_tai_san_mucTaiSanId_luc_idx" ON "lich_su_tai_san"("mucTaiSanId", "luc");

-- CreateIndex
CREATE INDEX "cap_giu_rieng_mucLonId_idx" ON "cap_giu_rieng"("mucLonId");

COMMIT;
