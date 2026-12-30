// Sao lưu trên web (ARCHITECTURE.md mục 21.7, 21.14 điểm 2): xem tình trạng và bắt đầu một lượt chụp.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { invalidState, isAppError } from '@/core/errors';
import { CAU_DANG_SAO_LUU, CAU_MAY_CHU_DANG_TAT } from '@/core/sao-luu';
import type { NguCanhUngDung } from './ngu-canh';

// Chờ chừng này để bắt các lời từ chối ngay (đang có lượt khác, kể cả của lệnh chạy ở tiến trình khác).
const CHO_TU_CHOI_MS = 300;

const tuChoiNgay = (e: unknown): boolean =>
  isAppError(e) && (e.code === 'FORBIDDEN' || e.message === CAU_DANG_SAO_LUU || e.message === CAU_MAY_CHU_DANG_TAT);

export function taoSaoLuuController({ saoLuu }: NguCanhUngDung) {
  return {
    async tinhTrang(_req: Request, res: Response) {
      res.json({ data: await saoLuu.tinhTrang() });
    },
    async batDau(req: Request, res: Response) {
      const { nguoi } = layAuth(req);
      if ((await saoLuu.tinhTrang()).dangChay) throw invalidState(CAU_DANG_SAO_LUU);
      // Không chờ chụp xong: lỗi của lượt chạy hiện ở `loiGanNhat`. Lời hứa luôn được bắt ở đây.
      const luot = saoLuu.chup({ lyDo: 'quan_tri', nguoi }).then(
        () => null,
        (e: unknown) => {
          req.log.warn({ ma: isAppError(e) ? e.code : 'KHONG_RO' }, 'Lượt sao lưu do Quản trị bấm không thành công');
          return e;
        },
      );
      let hen: NodeJS.Timeout | undefined;
      const loi = await Promise.race([
        luot,
        new Promise<null>((xong) => {
          hen = setTimeout(xong, CHO_TU_CHOI_MS, null);
        }),
      ]);
      clearTimeout(hen);
      if (tuChoiNgay(loi)) throw loi;
      res.status(202).json({ data: await saoLuu.tinhTrang() });
    },
  };
}
