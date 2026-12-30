// Dựng ứng dụng Express trên một CSDL tạm, không mở cổng.
import path from 'node:path';
import { Writable } from 'node:stream';
import type { Express } from 'express';
import { inject } from 'vitest';
import { createApp } from '@/api/app';
import type { CauHinhUngDung } from '@/api/app';
import { createLogger } from '@/api/middleware/logger';
import { env } from '@/models/env';
import type { PrismaClient } from '@/models/db';
import { cauHinhSaoLuuTu, taoSaoLuuService } from '@/services/sao-luu-service';
import type { SaoLuuService } from '@/services/sao-luu-service';
import { taoDichVu } from '@/services/tao-dich-vu';
import type { DichVu } from '@/services/tao-dich-vu';
import { moCsdl } from './csdl';
import type { CsdlThu } from './csdl';

export interface BoThu {
  app: Express;
  db: PrismaClient;
  dv: DichVu;
  /**
   * Dịch vụ sao lưu của ứng dụng thử (đợt 6, ARCHITECTURE.md mục 21.7): chụp đúng tệp CSDL tạm của bộ thử này, ghi vào
   * `env.THU_MUC_SAO_LUU` (thư mục tạm của file test, đặt ở tests/setup/moi-truong.ts). Không bật lịch tự sao lưu.
   */
  saoLuu: SaoLuuService;
  env: CauHinhUngDung;
  csdl: CsdlThu;
  /** Các dòng log HTTP đã ghi (chỉ có khi `batLog`). */
  log: string[];
  /** Dựng lại ứng dụng với dịch vụ MỚI trên cùng CSDL: mô phỏng khởi động lại tiến trình. */
  khoiDongLai(): BoThu;
  dong(): Promise<void>;
}

export interface TuyChonBoThu {
  env?: Partial<CauHinhUngDung>;
  /** Bắt log HTTP ở mức info vào `log`. */
  batLog?: boolean;
  /** Thư mục giao diện tĩnh. Mặc định: thư mục không tồn tại (test API không phụ thuộc bản dựng). */
  staticDir?: string;
  /** Dùng lại CSDL đã mở. */
  csdl?: CsdlThu;
}

/** Thư mục không tồn tại → createApp không gắn giao diện tĩnh. */
export const KHONG_GIAO_DIEN = (): string => path.join(inject('thuMucTam'), 'khong-co-giao-dien');

function dung(csdl: CsdlThu, tuyChon: TuyChonBoThu): BoThu {
  // DATABASE_URL của module env là một tệp mặc định không ai mở (tests/setup/moi-truong.ts); dịch vụ sao lưu phải chụp
  // đúng tệp CSDL tạm của bộ thử này.
  const cauHinh: CauHinhUngDung = { ...env, LOGIN_RATE_LIMIT: 100_000, DATABASE_URL: csdl.url, ...tuyChon.env };
  const log: string[] = [];
  const luongGhi = new Writable({
    write(khoi, _ma, xong) {
      log.push(String(khoi));
      xong();
    },
  });
  const dv = taoDichVu(csdl.db, cauHinh);
  const saoLuu = taoSaoLuuService(cauHinhSaoLuuTu(cauHinh), { db: csdl.db });
  const app = createApp({
    db: csdl.db,
    env: cauHinh,
    dichVu: dv,
    saoLuu,
    staticDir: tuyChon.staticDir ?? KHONG_GIAO_DIEN(),
    ...(tuyChon.batLog ? { logger: createLogger('info', luongGhi) } : { logging: false }),
  });
  return {
    app,
    db: csdl.db,
    dv,
    saoLuu,
    env: cauHinh,
    csdl,
    log,
    khoiDongLai: () => dung(csdl, tuyChon),
    dong: () => csdl.dong(),
  };
}

export async function dungUngDung(tuyChon: TuyChonBoThu = {}): Promise<BoThu> {
  return dung(tuyChon.csdl ?? (await moCsdl()), tuyChon);
}
