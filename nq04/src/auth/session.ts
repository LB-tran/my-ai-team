// Phiên đăng nhập (ARCHITECTURE.md mục 6.4). Token 32 byte chỉ nằm trong cookie; CSDL chỉ lưu SHA-256.
import { createHash, randomBytes, randomUUID } from 'node:crypto';
import type { CookieOptions, Request, Response } from 'express';
import { GIO, PHUT, gioThat } from '@/core/thoi-gian';
import type { Prisma } from '@/models/db';
import { giaoDich } from '@/services/giao-dich';
import type { Db, Tx } from '@/services/giao-dich';
import { cotDonViTomTat, sangToi } from '@/services/mappers';
import type { CauHinhXacThuc, NguCanhXacThuc } from './context';
import { chuanHoaIp } from './context';
import { sinhCsrfToken } from './csrf';

export const COOKIE_PHIEN = 'nq04_sid';
const MAU_TOKEN = /^[A-Za-z0-9_-]{43}$/;

type CauHinhPhien = Pick<CauHinhXacThuc, 'SESSION_IDLE_MINUTES' | 'SESSION_ABSOLUTE_HOURS'>;

export const bamToken = (token: string): string => createHash('sha256').update(token, 'utf8').digest('hex');

/** Hết hạn tuyệt đối, hoặc không thao tác quá lâu. */
const daHetHan = (luc: Date, cauHinh: CauHinhPhien): Prisma.PhienDangNhapWhereInput => ({
  OR: [
    { hetHanLuc: { lte: luc } },
    { hoatDongCuoiLuc: { lte: new Date(luc.getTime() - cauHinh.SESSION_IDLE_MINUTES * PHUT) } },
  ],
});

/** Xóa phiên đã hết hạn của mọi tài khoản, kể cả người không quay lại đăng nhập. */
export async function donPhienHetHan(tx: Tx, cauHinh: CauHinhPhien): Promise<void> {
  await tx.phienDangNhap.deleteMany({ where: daHetHan(gioThat(), cauHinh) });
}

export interface PhienMoi {
  /** Chỉ dùng để đặt cookie, không ghi vào đâu khác. */
  token: string;
  csrfToken: string;
  phienId: string;
}

/** Luôn tạo phiên mới, không dùng lại phiên cũ (chống cố định phiên). */
export async function taoPhien(tx: Tx, taiKhoanId: number, cauHinh: CauHinhPhien): Promise<PhienMoi> {
  const luc = gioThat();
  const token = randomBytes(32).toString('base64url');
  const csrfToken = sinhCsrfToken();
  const phienId = randomUUID();
  // Dọn phiên hết hạn của chính tài khoản này để bảng không phình.
  await tx.phienDangNhap.deleteMany({
    where: {
      taiKhoanId,
      ...daHetHan(luc, cauHinh),
    },
  });
  await tx.phienDangNhap.create({
    data: {
      id: phienId,
      taiKhoanId,
      tokenBam: bamToken(token),
      csrfToken,
      taoLuc: luc,
      hoatDongCuoiLuc: luc,
      hetHanLuc: new Date(luc.getTime() + cauHinh.SESSION_ABSOLUTE_HOURS * GIO),
    },
  });
  return { token, csrfToken, phienId };
}

/** Thu hồi mọi phiên của các tài khoản. Trả số phiên đã thu hồi. */
export async function thuHoiPhien(tx: Tx, taiKhoanIds: number | readonly number[]): Promise<number> {
  const id = typeof taiKhoanIds === 'number' ? taiKhoanIds : { in: [...taiKhoanIds] };
  return (await tx.phienDangNhap.deleteMany({ where: { taiKhoanId: id } })).count;
}

/** Token trong cookie → ngữ cảnh, tài khoản nạp lại từ CSDL. null khi phiên không còn hiệu lực. */
export async function kiemTraPhien(
  db: Db,
  cauHinh: CauHinhPhien,
  token: unknown,
  ip: string | null | undefined,
): Promise<NguCanhXacThuc | null> {
  if (typeof token !== 'string' || !MAU_TOKEN.test(token)) return null;
  const phien = await db.phienDangNhap.findUnique({
    where: { tokenBam: bamToken(token) },
    include: {
      taiKhoan: {
        select: {
          id: true,
          tenDangNhap: true,
          quyen: true,
          hoTen: true,
          phaiDoiMatKhau: true,
          biKhoa: true,
          donViId: true,
          donVi: { select: cotDonViTomTat },
        },
      },
    },
  });
  if (!phien) return null;

  const luc = gioThat().getTime();
  const nhanRoi = luc - phien.hoatDongCuoiLuc.getTime();
  const hetHan = phien.hetHanLuc.getTime() <= luc || nhanRoi >= cauHinh.SESSION_IDLE_MINUTES * PHUT;
  if (hetHan || phien.taiKhoan.biKhoa) {
    await giaoDich(db, (tx) => tx.phienDangNhap.deleteMany({ where: { id: phien.id } }));
    return null;
  }

  // Tối đa một lần ghi mỗi phút cho một phiên; dày hơn khi thời gian hết phiên ngắn, để người đang thao tác
  // không bị đăng xuất. Điều kiện lặp lại trong lệnh ghi để nhiều yêu cầu cùng lúc chỉ một yêu cầu thật sự ghi.
  const gianCach = Math.min(PHUT, (cauHinh.SESSION_IDLE_MINUTES * PHUT) / 3);
  if (nhanRoi >= gianCach) {
    await giaoDich(db, (tx) =>
      tx.phienDangNhap.updateMany({
        where: { id: phien.id, hoatDongCuoiLuc: { lte: new Date(luc - gianCach) } },
        data: { hoatDongCuoiLuc: new Date(luc) },
      }),
    );
  }

  const t = phien.taiKhoan;
  return {
    toi: sangToi(t, cauHinh.SESSION_IDLE_MINUTES),
    nguoi: { taiKhoanId: t.id, tenDangNhap: t.tenDangNhap, quyen: t.quyen, donViId: t.donViId, ip: chuanHoaIp(ip) },
    phienId: phien.id,
    csrfToken: phien.csrfToken,
  };
}

// ---------- Cookie ----------

function tuyChonCookie(req: Request, cauHinh: Pick<CauHinhXacThuc, 'COOKIE_SECURE'>): CookieOptions {
  return {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    secure: cauHinh.COOKIE_SECURE === 'auto' ? req.secure : cauHinh.COOKIE_SECURE,
  };
}

/** Gọi sau khi đăng nhập và sau khi đổi mật khẩu. */
export function datCookiePhien(
  req: Request,
  res: Response,
  token: string,
  cauHinh: Pick<CauHinhXacThuc, 'COOKIE_SECURE' | 'SESSION_ABSOLUTE_HOURS'>,
): void {
  res.cookie(COOKIE_PHIEN, token, { ...tuyChonCookie(req, cauHinh), maxAge: cauHinh.SESSION_ABSOLUTE_HOURS * GIO });
}

export function xoaCookiePhien(req: Request, res: Response, cauHinh: Pick<CauHinhXacThuc, 'COOKIE_SECURE'>): void {
  res.clearCookie(COOKIE_PHIEN, tuyChonCookie(req, cauHinh));
}
