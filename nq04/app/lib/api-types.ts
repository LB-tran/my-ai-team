/** Kiểu của dữ liệu qua API mà `src/core` chưa đặt tên (ARCHITECTURE.md mục 18.5). Kiểu còn lại lấy ở `@/core/kieu`. */
import type { NoiDungBaoCao } from '@/core/bao-cao';

/** `GET /api/tham-dinh/dem`. */
export interface DemCho {
  viec: number;
  soLieuNen: number;
  baoCaoQuy: number;
}

/** Thân của `PUT /api/bao-cao-quy/cua-toi/:kyId`: thay toàn bộ nội dung. */
export type BaoCaoLuu = NoiDungBaoCao & { phienBan: number };

/** Thân của `POST /api/quan-tri/ky`. */
export interface TaoKyGui {
  nam: number;
  quy: number;
  hanNop?: string;
}
