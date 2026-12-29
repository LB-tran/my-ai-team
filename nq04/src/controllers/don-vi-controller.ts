import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { dsDonVi } from '@/models/repositories/don-vi';
import { idParams } from '@/models/schemas/common';
import { dsDonViQuery } from '@/models/schemas/don-vi';
import { layQuery, layThamSo } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoDonViController({ db, dv }: NguCanhUngDung) {
  return {
    async danhSach(req: Request, res: Response) {
      const xemTaiKhoan = layAuth(req).nguoi.quyen === 'QUAN_TRI';
      res.json(await dsDonVi(db, layQuery(res, dsDonViQuery), xemTaiKhoan));
    },
    async cuaToi(req: Request, res: Response) {
      res.json({ data: await dv.donVi.layCuaToi(layAuth(req).nguoi) });
    },
    async mot(req: Request, res: Response) {
      res.json({ data: await dv.donVi.lay(layThamSo(res, idParams).id, layAuth(req).nguoi) });
    },
  };
}
