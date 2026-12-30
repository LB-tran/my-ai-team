// Dựng ứng dụng Express, không mở cổng, không đọc biến môi trường: mọi thứ truyền qua `deps`.
import { existsSync } from 'node:fs';
import path from 'node:path';
import cookieParser from 'cookie-parser';
import express, { Router } from 'express';
import type { Express } from 'express';
import type { Logger } from 'pino';
import type { CauHinhXacThuc } from '@/auth/context';
import { enforcePasswordChange, requireAuth, requirePermission, taoMiddlewareXacThuc } from '@/auth/middleware';
import { taoAuthController } from '@/controllers/auth-controller';
import { taoQuanTriController } from '@/controllers/quan-tri-controller';
import type { PrismaClient } from '@/models/db';
import { THU_MUC_GOC } from '@/models/duong-dan';
import type { Env } from '@/models/env';
import { dangNhapBody } from '@/models/schemas/auth';
import { validate } from '@/models/schemas/validate';
import { cauHinhSaoLuuTu, taoSaoLuuService } from '@/services/sao-luu-service';
import type { SaoLuuService } from '@/services/sao-luu-service';
import { taoDichVu } from '@/services/tao-dich-vu';
import type { DichVu } from '@/services/tao-dich-vu';
import { apiNotFound, errorHandler } from './middleware/error-handler';
import { createLogger, requestLogger } from './middleware/logger';
import { gioiHanApiTheoIp, gioiHanApiTheoTaiKhoan, gioiHanDangNhapSai, loginRateLimit } from './middleware/rate-limit';
import { noStore, securityHeaders } from './middleware/security';
import { ganGiaoDien } from './middleware/spa';
import { taoChanTaiLen } from './middleware/upload';
import { createApiRouter } from './routes';
import { createTepRouter } from './routes/tep';

export type CauHinhUngDung = CauHinhXacThuc &
  Pick<Env, 'TRUST_PROXY' | 'LOG_LEVEL' | 'LOGIN_RATE_LIMIT'> &
  Pick<Env, 'DATABASE_URL' | 'THU_MUC_TEP' | 'THU_MUC_SAO_LUU' | 'SAO_LUU_GIU_SO_BAN'> &
  Pick<Env, 'CHAY_TREN_INTERNET' | 'API_GIOI_HAN_IP' | 'API_GIOI_HAN_TAI_KHOAN' | 'LOGIN_SAI_GIOI_HAN_IP' | 'TEP_TAI_CUNG_LUC'>;

export interface AppDeps {
  db: PrismaClient;
  env: CauHinhUngDung;
  /** Mặc định dựng mới từ `db` và `env`. Mỗi tiến trình chỉ nên có một (kho phiếu giao nằm trong đó). */
  dichVu?: DichVu;
  /** Mặc định dựng từ `env` và `db`. Máy chủ truyền vào để còn đặt lịch và dừng khi tắt. */
  saoLuu?: SaoLuuService;
  logger?: Logger;
  /** false = tắt log (kiểm thử). */
  logging?: boolean;
  /** Thư mục giao diện đã dựng. Mặc định nq04/dist/client. */
  staticDir?: string;
}

export function createApp(deps: AppDeps): Express {
  const { db, env } = deps;
  const logger = deps.logger ?? createLogger(deps.logging === false ? 'silent' : env.LOG_LEVEL);
  const saoLuu = deps.saoLuu ?? taoSaoLuuService(cauHinhSaoLuuTu(env), { db, logger });
  const nc = { db, env, dv: deps.dichVu ?? taoDichVu(db, env), saoLuu, chanTaiLen: taoChanTaiLen() };
  const mw = taoMiddlewareXacThuc(db, env);

  const app = express();
  app.set('trust proxy', env.TRUST_PROXY);
  app.set('etag', false);
  app.disable('x-powered-by');

  app.use(requestLogger(logger));
  app.use(securityHeaders(env.CHAY_TREN_INTERNET));
  app.use('/api', noStore);
  app.use(mw.kiemHost);
  app.use('/api', gioiHanApiTheoIp(env.API_GIOI_HAN_IP));
  app.get('/robots.txt', (_req, res) => {
    res.type('text/plain; charset=utf-8').send('User-agent: *\nDisallow: /\n');
  });

  const thuMuc = deps.staticDir ?? path.join(THU_MUC_GOC, 'dist', 'client');
  const coGiaoDien = existsSync(path.join(thuMuc, 'index.html'));
  if (coGiaoDien) ganGiaoDien(app, thuMuc);

  app.use(cookieParser());
  const docJson = express.json({ limit: '100kb' });

  // Đăng nhập: chưa có phiên nên chưa có CSRF token.
  app.post(
    '/api/auth/login',
    loginRateLimit(env.LOGIN_RATE_LIMIT),
    gioiHanDangNhapSai(env.LOGIN_SAI_GIOI_HAN_IP),
    docJson,
    mw.verifyLoginRequest,
    validate({ body: dangNhapBody }),
    taoAuthController(nc).dangNhap,
  );
  app.get('/api/he-thong/trang-thai', validate(), taoQuanTriController(nc).trangThai);

  // Lưu nháp báo cáo quý có nhiều ô chữ tiếng Việt, có thể quá 100 KB. Chỉ tuyến này được thân lớn hơn, sau khi đã
  // kiểm quyền.
  const docBaoCao = Router();
  docBaoCao.put(
    '/bao-cao-quy/cua-toi/:kyId',
    requireAuth,
    requirePermission('viec.cua_minh'),
    express.json({ limit: '500kb' }),
  );

  // Kiểm phiên và CSRF trước khi đọc thân. Tuyến nhận PDF đứng trước bộ đọc JSON.
  app.use(
    '/api',
    mw.authenticate,
    gioiHanApiTheoTaiKhoan(env.API_GIOI_HAN_TAI_KHOAN),
    mw.csrfProtection,
    enforcePasswordChange,
    createTepRouter(nc),
    docBaoCao,
    docJson,
    createApiRouter(nc),
  );
  app.use('/api', apiNotFound);

  app.use((_req, res) => {
    const cau = coGiaoDien ? 'Không tìm thấy.' : 'Chưa dựng giao diện. Chạy: npm run build';
    res.status(404).type('text/plain; charset=utf-8').send(cau);
  });
  app.use(errorHandler);
  return app;
}
