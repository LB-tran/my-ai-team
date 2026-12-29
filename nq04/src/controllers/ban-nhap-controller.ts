// Bản nháp tự lưu: luôn theo tài khoản đang đăng nhập.
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { layThamSo, layThan } from '@/models/schemas/validate';
import { banNhapBody, banNhapParams } from '@/models/schemas/viec';
import type { NguCanhUngDung } from './ngu-canh';

export function taoBanNhapController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  const khoa = (res: Response) => layThamSo(res, banNhapParams).khoa;
  return {
    async lay(req: Request, res: Response) {
      res.json({ data: await dv.banNhap.lay(khoa(res), nguoi(req)) });
    },
    async luu(req: Request, res: Response) {
      res.json({ data: await dv.banNhap.luu(khoa(res), layThan(res, banNhapBody).duLieu, nguoi(req)) });
    },
    async xoa(req: Request, res: Response) {
      await dv.banNhap.xoa(khoa(res), nguoi(req));
      res.status(204).end();
    },
  };
}
