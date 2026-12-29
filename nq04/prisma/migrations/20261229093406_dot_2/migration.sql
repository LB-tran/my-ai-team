-- CreateTable
CREATE TABLE "nhom_nhiem_vu" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma" TEXT NOT NULL,
    "muc" TEXT NOT NULL,
    "ten" TEXT NOT NULL,
    "ghiChu" TEXT,
    "laViecChung" BOOLEAN NOT NULL DEFAULT false,
    "mienViecChung" BOOLEAN NOT NULL DEFAULT false,
    "laCuaBan" BOOLEAN NOT NULL DEFAULT false,
    "thuTu" INTEGER NOT NULL
);

-- CreateTable
CREATE TABLE "nhiem_vu" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ma" TEXT NOT NULL,
    "nhomId" INTEGER NOT NULL,
    "noiDung" TEXT NOT NULL,
    "tenRutGon" TEXT,
    "hanNgay" TEXT,
    "chuKy" TEXT NOT NULL,
    "thoiHanGhi" TEXT NOT NULL,
    "canNop" TEXT NOT NULL,
    "batBuocBanPdf" BOOLEAN NOT NULL DEFAULT false,
    "chiDanhDauMat" BOOLEAN NOT NULL DEFAULT false,
    "anTuLuc" DATETIME,
    "thuTu" INTEGER NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "nhiem_vu_nhomId_fkey" FOREIGN KEY ("nhomId") REFERENCES "nhom_nhiem_vu" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nhiem_vu_don_vi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "nhiemVuId" INTEGER NOT NULL,
    "donViId" INTEGER NOT NULL,
    "trangThai" TEXT NOT NULL,
    "deNghi" TEXT,
    "ngayXongThucTe" TEXT,
    "lyDoCham" TEXT,
    "ngayDuKien" TEXT,
    "lyDoKhongPhatSinh" TEXT,
    "guiLuc" DATETIME,
    "guiBoiId" INTEGER,
    "xacNhanLuc" DATETIME,
    "xacNhanBoiId" INTEGER,
    "daNhanBanMat" BOOLEAN NOT NULL DEFAULT false,
    "yKienTraLai" TEXT,
    "traLaiLuc" DATETIME,
    "traLaiBoiId" INTEGER,
    "phienBan" INTEGER NOT NULL DEFAULT 0,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "nhiem_vu_don_vi_nhiemVuId_fkey" FOREIGN KEY ("nhiemVuId") REFERENCES "nhiem_vu" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "nhiem_vu_don_vi_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "minh_chung" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "viecDonViId" INTEGER,
    "loai" TEXT NOT NULL,
    "soVanBan" TEXT,
    "ngayVanBan" TEXT,
    "trichYeu" TEXT,
    "tepId" INTEGER,
    "taoBoiId" INTEGER NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "minh_chung_viecDonViId_fkey" FOREIGN KEY ("viecDonViId") REFERENCES "nhiem_vu_don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "minh_chung_tepId_fkey" FOREIGN KEY ("tepId") REFERENCES "tep" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "tep" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "maLuu" TEXT NOT NULL,
    "tenGoc" TEXT NOT NULL,
    "kichThuoc" INTEGER NOT NULL,
    "bam" TEXT NOT NULL,
    "donViId" INTEGER NOT NULL,
    "taiLenBoiId" INTEGER NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- CreateTable
CREATE TABLE "ky_bao_cao" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "loai" TEXT NOT NULL,
    "nam" INTEGER NOT NULL,
    "quy" INTEGER NOT NULL DEFAULT 0,
    "tuNgay" TEXT,
    "denNgay" TEXT NOT NULL,
    "hanNop" TEXT NOT NULL,
    "trangThai" TEXT NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "so_lieu_nen" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "donViId" INTEGER NOT NULL,
    "kyId" INTEGER NOT NULL,
    "trangThai" TEXT NOT NULL,
    "conPhaiThuHoi" BIGINT,
    "donTon" INTEGER,
    "guiLuc" DATETIME,
    "guiBoiId" INTEGER,
    "xacNhanLuc" DATETIME,
    "xacNhanBoiId" INTEGER,
    "yKienTraLai" TEXT,
    "traLaiLuc" DATETIME,
    "traLaiBoiId" INTEGER,
    "phienBan" INTEGER NOT NULL DEFAULT 0,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "so_lieu_nen_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE,
    CONSTRAINT "so_lieu_nen_kyId_fkey" FOREIGN KEY ("kyId") REFERENCES "ky_bao_cao" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "ban_nhap" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "taiKhoanId" INTEGER NOT NULL,
    "khoa" TEXT NOT NULL,
    "duLieu" JSONB NOT NULL,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "ban_nhap_taiKhoanId_fkey" FOREIGN KEY ("taiKhoanId") REFERENCES "tai_khoan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateIndex
CREATE UNIQUE INDEX "nhom_nhiem_vu_ma_key" ON "nhom_nhiem_vu"("ma");

-- CreateIndex
CREATE UNIQUE INDEX "nhom_nhiem_vu_muc_key" ON "nhom_nhiem_vu"("muc");

-- CreateIndex
CREATE UNIQUE INDEX "nhiem_vu_ma_key" ON "nhiem_vu"("ma");

-- CreateIndex
CREATE INDEX "nhiem_vu_nhomId_thuTu_idx" ON "nhiem_vu"("nhomId", "thuTu");

-- CreateIndex
CREATE INDEX "nhiem_vu_don_vi_donViId_idx" ON "nhiem_vu_don_vi"("donViId");

-- CreateIndex
CREATE INDEX "nhiem_vu_don_vi_trangThai_idx" ON "nhiem_vu_don_vi"("trangThai");

-- CreateIndex
CREATE UNIQUE INDEX "nhiem_vu_don_vi_nhiemVuId_donViId_key" ON "nhiem_vu_don_vi"("nhiemVuId", "donViId");

-- CreateIndex
CREATE UNIQUE INDEX "minh_chung_tepId_key" ON "minh_chung"("tepId");

-- CreateIndex
CREATE INDEX "minh_chung_viecDonViId_idx" ON "minh_chung"("viecDonViId");

-- CreateIndex
CREATE UNIQUE INDEX "tep_maLuu_key" ON "tep"("maLuu");

-- CreateIndex
CREATE INDEX "tep_donViId_idx" ON "tep"("donViId");

-- CreateIndex
CREATE INDEX "tep_bam_idx" ON "tep"("bam");

-- CreateIndex
CREATE UNIQUE INDEX "ky_bao_cao_loai_nam_quy_key" ON "ky_bao_cao"("loai", "nam", "quy");

-- CreateIndex
CREATE UNIQUE INDEX "so_lieu_nen_donViId_key" ON "so_lieu_nen"("donViId");

-- CreateIndex
CREATE UNIQUE INDEX "ban_nhap_taiKhoanId_khoa_key" ON "ban_nhap"("taiKhoanId", "khoa");
