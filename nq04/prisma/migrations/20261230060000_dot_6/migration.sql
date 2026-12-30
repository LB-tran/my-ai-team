-- Đợt 6: chỉ thêm cột. Cả migration nằm trong một giao dịch: lỗi giữa chừng thì không đổi gì.
BEGIN;

ALTER TABLE "nhiem_vu" ADD COLUMN "tuKyId" INTEGER;
ALTER TABLE "nhiem_vu" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "chi_tieu" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;

ALTER TABLE "don_vi" ADD COLUMN "phienBan" INTEGER NOT NULL DEFAULT 0;

COMMIT;
