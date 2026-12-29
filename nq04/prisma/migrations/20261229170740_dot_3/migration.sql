-- AlterTable
ALTER TABLE "ky_bao_cao" ADD COLUMN "lyDoMoLai" TEXT;

-- AlterTable
ALTER TABLE "nhiem_vu_don_vi" ADD COLUMN "huyXacNhanBoiId" INTEGER;
ALTER TABLE "nhiem_vu_don_vi" ADD COLUMN "huyXacNhanLuc" DATETIME;
ALTER TABLE "nhiem_vu_don_vi" ADD COLUMN "lyDoHuyXacNhan" TEXT;

-- AlterTable
ALTER TABLE "so_lieu_nen" ADD COLUMN "huyXacNhanBoiId" INTEGER;
ALTER TABLE "so_lieu_nen" ADD COLUMN "huyXacNhanLuc" DATETIME;
ALTER TABLE "so_lieu_nen" ADD COLUMN "lyDoHuyXacNhan" TEXT;

-- CreateTable
CREATE TABLE "chi_tieu" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma" TEXT NOT NULL,
    "ten" TEXT NOT NULL,
    "donViTinh" TEXT NOT NULL,
    "kieu" TEXT NOT NULL,
    "bieuSoRieng" TEXT,
    "canCu" TEXT NOT NULL,
    "aiBao" TEXT,
    "tuKyId" INTEGER,
    "anTuLuc" DATETIME,
    "thuTu" INTEGER NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "bao_cao_ky" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "donViId" INTEGER NOT NULL,
    "kyId" INTEGER NOT NULL,
    "trangThai" TEXT NOT NULL,
    "soBaoCao" TEXT,
    "ngayKy" TEXT,
    "khoaSoBaoCao" TEXT,
    "khoKhan" TEXT,
    "deXuat" TEXT,
    "nguoiLapHoTen" TEXT,
    "nguoiLapSdt" TEXT,
    "tepId" INTEGER,
    "guiLuc" DATETIME,
    "guiBoiId" INTEGER,
    "xacNhanLuc" DATETIME,
    "xacNhanBoiId" INTEGER,
    "yKienTraLai" TEXT,
    "traLaiLuc" DATETIME,
    "traLaiBoiId" INTEGER,
    "lyDoHuyXacNhan" TEXT,
    "huyXacNhanLuc" DATETIME,
    "huyXacNhanBoiId" INTEGER,
    "phienBan" INTEGER NOT NULL DEFAULT 0,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "bao_cao_ky_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bao_cao_ky_kyId_fkey" FOREIGN KEY ("kyId") REFERENCES "ky_bao_cao" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "bao_cao_ky_tepId_fkey" FOREIGN KEY ("tepId") REFERENCES "tep" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "so_lieu" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "baoCaoKyId" INTEGER NOT NULL,
    "chiTieuId" INTEGER NOT NULL,
    "giaTri" BIGINT,
    "lyDoTrong" TEXT,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "so_lieu_baoCaoKyId_fkey" FOREIGN KEY ("baoCaoKyId") REFERENCES "bao_cao_ky" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "so_lieu_chiTieuId_fkey" FOREIGN KEY ("chiTieuId") REFERENCES "chi_tieu" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ket_qua_viec" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "baoCaoKyId" INTEGER NOT NULL,
    "nhiemVuId" INTEGER NOT NULL,
    "noiDung" TEXT NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "ket_qua_viec_baoCaoKyId_fkey" FOREIGN KEY ("baoCaoKyId") REFERENCES "bao_cao_ky" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "ket_qua_viec_nhiemVuId_fkey" FOREIGN KEY ("nhiemVuId") REFERENCES "nhiem_vu" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "cau_hinh" (
    "khoa" TEXT NOT NULL PRIMARY KEY,
    "giaTri" JSONB NOT NULL,
    "capNhatLuc" DATETIME NOT NULL,
    "capNhatBoiId" INTEGER
);

-- CreateIndex
CREATE UNIQUE INDEX "chi_tieu_ma_key" ON "chi_tieu"("ma");

-- CreateIndex
CREATE UNIQUE INDEX "bao_cao_ky_tepId_key" ON "bao_cao_ky"("tepId");

-- CreateIndex
CREATE INDEX "bao_cao_ky_kyId_trangThai_idx" ON "bao_cao_ky"("kyId", "trangThai");

-- CreateIndex
CREATE UNIQUE INDEX "bao_cao_ky_donViId_kyId_key" ON "bao_cao_ky"("donViId", "kyId");

-- CreateIndex
CREATE INDEX "so_lieu_chiTieuId_idx" ON "so_lieu"("chiTieuId");

-- CreateIndex
CREATE UNIQUE INDEX "so_lieu_baoCaoKyId_chiTieuId_key" ON "so_lieu"("baoCaoKyId", "chiTieuId");

-- CreateIndex
CREATE INDEX "ket_qua_viec_nhiemVuId_idx" ON "ket_qua_viec"("nhiemVuId");

-- CreateIndex
CREATE UNIQUE INDEX "ket_qua_viec_baoCaoKyId_nhiemVuId_key" ON "ket_qua_viec"("baoCaoKyId", "nhiemVuId");
