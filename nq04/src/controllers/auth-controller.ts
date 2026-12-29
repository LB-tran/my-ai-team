import type { Request, Response } from 'express';
import { ipCua, layAuth } from '@/auth/middleware';
import { datCookiePhien, xoaCookiePhien } from '@/auth/session';
import { dangNhapBody, doiMatKhauBody } from '@/models/schemas/auth';
import { layThan } from '@/models/schemas/validate';
import type { NguCanhUngDung } from './ngu-canh';

export function taoAuthController({ dv, env }: NguCanhUngDung) {
  return {
    async dangNhap(req: Request, res: Response) {
      const { token, phien } = await dv.xacThuc.dangNhap(layThan(res, dangNhapBody), ipCua(req));
      datCookiePhien(req, res, token, env);
      res.json({ data: phien });
    },
    toi(req: Request, res: Response) {
      res.json({ data: dv.xacThuc.phienThongTin(layAuth(req)) });
    },
    async dangXuat(req: Request, res: Response) {
      await dv.xacThuc.dangXuat(layAuth(req));
      xoaCookiePhien(req, res, env);
      res.status(204).end();
    },
    async doiMatKhau(req: Request, res: Response) {
      const { token, phien } = await dv.xacThuc.doiMatKhau(layAuth(req), layThan(res, doiMatKhauBody));
      datCookiePhien(req, res, token, env);
      res.json({ data: phien });
    },
    /** `authenticate` đã làm mới mốc hoạt động. */
    hoatDong(_req: Request, res: Response) {
      res.status(204).end();
    },
  };
}
