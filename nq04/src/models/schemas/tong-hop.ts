// Tham số của các tuyến tổng hợp và xuất tệp (ARCHITECTURE.md mục 20.10). Không tuyến nào nhận tham số sắp xếp.
import { z } from 'zod';
import { CAC_LOAI_DON_VI, CAC_LOC_BANG_DON_VI } from '@/core/kieu';

const soNguyen = (mau: RegExp, cau: string) => z.string({ error: cau }).regex(mau, cau).transform(Number);
const kyId = soNguyen(/^[1-9]\d{0,8}$/, 'Mã kỳ phải là số nguyên dương.').optional();
const nam = soNguyen(/^[1-9]\d{3}$/, 'Năm phải gồm bốn chữ số.').optional();
const loai = z.enum(CAC_LOAI_DON_VI).optional();

export const tongQuanQuery = z.strictObject({ kyId });
export const soLieuQuery = z.strictObject({
  kyId,
  chiTieu: z.string().regex(/^[A-Za-z0-9_]{1,20}$/, 'Mã số liệu không hợp lệ.').optional(),
});
export const bangDonViQuery = z.strictObject({
  kyId,
  loai,
  loc: z.enum(CAC_LOC_BANG_DON_VI).optional(),
  tim: z.string().trim().max(100, 'Tên cần tìm tối đa 100 ký tự.').optional(),
});
// Mẫu chi tiết của từng loại khóa do service kiểm; ở đây chỉ chặn độ dài và ký tự lạ.
export const khoaQuery = z.strictObject({
  khoa: z.string().regex(/^[A-Za-z0-9:_.-]{1,100}$/, 'Địa chỉ của con số này không đúng. Mở lại từ trang tổng hợp.'),
});
export const khoKhanQuery = z.strictObject({ kyId, loai });
export const hoSoQuery = z.strictObject({ nam });

export const xuatQuery = z
  .strictObject({ kyId, nam })
  .refine((v) => (v.kyId === undefined) !== (v.nam === undefined), { error: 'Chọn đúng một trong hai: kỳ (kyId) hoặc năm (nam).' })
  .transform((v) => (v.kyId === undefined ? { nam: v.nam! } : { kyId: v.kyId }));
