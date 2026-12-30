// Bốn tuyến nhận PDF, gắn TRƯỚC bộ đọc JSON để không gì đọc thân trước service (ARCHITECTURE.md mục 17.5, 18.5).
import { Router } from 'express';
import type { RequestHandler } from 'express';
import { requireAuth, requirePermission } from '@/auth/middleware';
import { taoBaoCaoController } from '@/controllers/bao-cao-controller';
import { taoTaiSanController } from '@/controllers/tai-san-controller';
import type { NguCanhUngDung } from '@/controllers/ngu-canh';
import { taoTepController } from '@/controllers/tep-controller';
import { fileInvalid } from '@/core/errors';
import { kyParams } from '@/models/schemas/bao-cao';
import { idParams } from '@/models/schemas/common';
import { validate } from '@/models/schemas/validate';
import { nhiemVuParams } from '@/models/schemas/viec';

const chiNhanPdf: RequestHandler = (req, _res, next) => {
  const kieu = req.headers['content-type']?.split(';')[0]!.trim().toLowerCase();
  next(kieu === 'application/pdf' ? undefined : fileInvalid('Chỉ nhận tệp PDF.'));
};

export function createTepRouter(nc: NguCanhUngDung): Router {
  const r = Router();
  const tep = taoTepController(nc);
  const quyen = [requireAuth, requirePermission('viec.cua_minh')];
  const { chanTaiLen } = nc;
  r.post(
    '/viec-cua-toi/:nhiemVuId/minh-chung/tep',
    ...quyen,
    validate({ params: nhiemVuParams, body: false }),
    chiNhanPdf,
    chanTaiLen,
    tep.them,
  );
  r.put('/minh-chung/:id/tep', ...quyen, validate({ params: idParams, body: false }), chiNhanPdf, chanTaiLen, tep.gan);
  r.put(
    '/bao-cao-quy/cua-toi/:kyId/tep',
    ...quyen,
    validate({ params: kyParams, body: false }),
    chiNhanPdf,
    chanTaiLen,
    taoBaoCaoController(nc).ganTep,
  );
  r.put(
    '/tai-san-cua-toi/:id/minh-chung/tep',
    requireAuth,
    requirePermission('tai_san.cua_minh'),
    validate({ params: idParams, body: false }),
    chiNhanPdf,
    chanTaiLen,
    taoTaiSanController(nc).themTep,
  );
  return r;
}
