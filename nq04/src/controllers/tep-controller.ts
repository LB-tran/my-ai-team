// Nhận tệp PDF theo luồng và trả tệp về (ARCHITECTURE.md mục 17.3.7). Không đệm tệp vào bộ nhớ.
import { pipeline } from 'node:stream/promises';
import type { Request, Response } from 'express';
import { layAuth } from '@/auth/middleware';
import { fieldError } from '@/core/errors';
import { idParams } from '@/models/schemas/common';
import { layThamSo } from '@/models/schemas/validate';
import { nhiemVuParams } from '@/models/schemas/viec';
import type { TepGuiLen } from '@/services/tep-service';
import type { NguCanhUngDung } from './ngu-canh';

const TEN_TOI_DA = 200;

/** Header X-Ten-Tep (mã hóa URL). Service làm sạch tên trước khi lưu; tên không bao giờ đi vào đường dẫn. */
function tenTepTuHeader(header: string | undefined): string {
  let ten: string;
  try {
    ten = decodeURIComponent(header ?? '');
  } catch {
    throw fieldError('X-Ten-Tep', 'Tên tệp gửi lên không đúng mã hóa.');
  }
  if ([...ten].length > TEN_TOI_DA) throw fieldError('X-Ten-Tep', `Tên tệp tối đa ${TEN_TOI_DA} ký tự.`);
  return ten;
}

/** Thân yêu cầu chưa đọc; `req` chính là luồng giao cho service. */
function tepGuiLen(req: Request): TepGuiLen {
  const doDai = Number(req.headers['content-length']);
  return {
    luong: req,
    tenTep: tenTepTuHeader(req.get('x-ten-tep')),
    ...(Number.isFinite(doDai) ? { doDai } : {}),
  };
}

/** Bị từ chối giữa chừng: đọc bỏ phần còn lại để phía gửi nhận được câu báo và kết nối không bị treo. */
export async function nhanTep<T>(req: Request, viec: (vao: TepGuiLen) => Promise<T>): Promise<T> {
  try {
    return await viec(tepGuiLen(req));
  } catch (e) {
    if (!req.readableEnded && !req.destroyed) req.resume();
    throw e;
  }
}

/** encodeURIComponent bỏ sót ' ( ) * mà filename* không cho phép. */
const maHoaTen = (ten: string): string =>
  encodeURIComponent(ten).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16).toUpperCase()}`);

export function taoTepController({ dv }: NguCanhUngDung) {
  const nguoi = (req: Request) => layAuth(req).nguoi;
  return {
    async them(req: Request, res: Response) {
      const id = layThamSo(res, nhiemVuParams).nhiemVuId;
      res.status(201).json({ data: await nhanTep(req, (vao) => dv.viec.themTep(id, vao, nguoi(req))) });
    },
    async gan(req: Request, res: Response) {
      const id = layThamSo(res, idParams).id;
      res.json({ data: await nhanTep(req, (vao) => dv.viec.ganTep(id, vao, nguoi(req))) });
    },
    async taiVe(req: Request, res: Response) {
      const { id } = layThamSo(res, idParams);
      const { luong, tenGoc, kichThuoc } = await dv.tep.mo(id, nguoi(req));
      // Khách ngắt trong lúc đang mở tệp: đóng luồng, không để tệp bị giữ mở.
      if (res.destroyed) {
        luong.destroy();
        return;
      }
      res.set({
        'Content-Type': 'application/pdf',
        'Content-Length': String(kichThuoc),
        'Content-Disposition': `attachment; filename="tep-${id}.pdf"; filename*=UTF-8''${maHoaTen(tenGoc)}`,
        'X-Content-Type-Options': 'nosniff',
        'Content-Security-Policy': "sandbox; default-src 'none'",
        'Cache-Control': 'no-store',
      });
      await pipeline(luong, res);
    },
  };
}
