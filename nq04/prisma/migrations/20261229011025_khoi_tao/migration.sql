-- CreateTable
CREATE TABLE "don_vi" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "ten" TEXT NOT NULL,
    "tenKhongDau" TEXT NOT NULL,
    "loai" TEXT NOT NULL,
    "mucViecRieng" TEXT,
    "bieuSoRieng" TEXT,
    "laMau" BOOLEAN NOT NULL DEFAULT false,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL
);

-- CreateTable
CREATE TABLE "tai_khoan" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "tenDangNhap" TEXT NOT NULL,
    "matKhauBam" TEXT NOT NULL,
    "quyen" TEXT NOT NULL,
    "donViId" INTEGER,
    "hoTen" TEXT,
    "phaiDoiMatKhau" BOOLEAN NOT NULL DEFAULT true,
    "biKhoa" BOOLEAN NOT NULL DEFAULT false,
    "soLanSai" INTEGER NOT NULL DEFAULT 0,
    "khoaDen" DATETIME,
    "dangNhapCuoiLuc" DATETIME,
    "doiMatKhauLuc" DATETIME,
    "laMau" BOOLEAN NOT NULL DEFAULT false,
    "taoBoiId" INTEGER,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "capNhatLuc" DATETIME NOT NULL,
    CONSTRAINT "tai_khoan_donViId_fkey" FOREIGN KEY ("donViId") REFERENCES "don_vi" ("id") ON DELETE RESTRICT ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "phien_dang_nhap" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taiKhoanId" INTEGER NOT NULL,
    "tokenBam" TEXT NOT NULL,
    "csrfToken" TEXT NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hoatDongCuoiLuc" DATETIME NOT NULL,
    "hetHanLuc" DATETIME NOT NULL,
    CONSTRAINT "phien_dang_nhap_taiKhoanId_fkey" FOREIGN KEY ("taiKhoanId") REFERENCES "tai_khoan" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "nhat_ky" (
    "id" INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
    "thoiDiem" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "taiKhoanId" INTEGER,
    "tenDangNhap" TEXT,
    "quyen" TEXT,
    "hanhDong" TEXT NOT NULL,
    "doiTuong" TEXT,
    "chiTiet" JSONB,
    "ip" TEXT
);

-- CreateTable
CREATE TABLE "lo_nhap" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "taoBoiId" INTEGER NOT NULL,
    "taoLuc" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "hetHanLuc" DATETIME NOT NULL,
    "tenTep" TEXT NOT NULL,
    "bamTep" TEXT NOT NULL,
    "duLieu" JSONB NOT NULL,
    "trangThai" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "don_vi_ten_key" ON "don_vi"("ten");

-- CreateIndex
CREATE INDEX "don_vi_loai_tenKhongDau_idx" ON "don_vi"("loai", "tenKhongDau");

-- CreateIndex
CREATE UNIQUE INDEX "tai_khoan_tenDangNhap_key" ON "tai_khoan"("tenDangNhap");

-- CreateIndex
CREATE UNIQUE INDEX "tai_khoan_donViId_key" ON "tai_khoan"("donViId");

-- CreateIndex
CREATE INDEX "tai_khoan_quyen_idx" ON "tai_khoan"("quyen");

-- CreateIndex
CREATE UNIQUE INDEX "phien_dang_nhap_tokenBam_key" ON "phien_dang_nhap"("tokenBam");

-- CreateIndex
CREATE INDEX "phien_dang_nhap_taiKhoanId_idx" ON "phien_dang_nhap"("taiKhoanId");

-- CreateIndex
CREATE INDEX "nhat_ky_thoiDiem_idx" ON "nhat_ky"("thoiDiem");

-- CreateIndex
CREATE INDEX "nhat_ky_hanhDong_idx" ON "nhat_ky"("hanhDong");

-- CreateIndex
CREATE INDEX "nhat_ky_tenDangNhap_idx" ON "nhat_ky"("tenDangNhap");

-- Trigger thêm tay (ARCHITECTURE.md mục 5.3): nhật ký không sửa, không xóa được.
-- Lưu ý: nếu migration sau này tạo lại bảng nhat_ky thì phải tạo lại hai trigger này.
CREATE TRIGGER "nhat_ky_chan_sua"
BEFORE UPDATE ON "nhat_ky"
BEGIN
    SELECT RAISE(ABORT, 'Nhật ký không được sửa');
END;

CREATE TRIGGER "nhat_ky_chan_xoa"
BEFORE DELETE ON "nhat_ky"
BEGIN
    SELECT RAISE(ABORT, 'Nhật ký không được xóa');
END;
