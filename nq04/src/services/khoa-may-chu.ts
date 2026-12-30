// Tệp khóa "máy chủ đang chạy" cạnh tệp CSDL (ARCHITECTURE.md mục 21.7). Lệnh phục hồi đọc nó để không thay CSDL
// dưới chân máy chủ. Không có đường dẫn hay bí mật trong tệp.
import { mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { connect } from 'node:net';
import { uptime } from 'node:os';
import path from 'node:path';
import { CAU_MAY_CHU_DANG_CHAY, cauCongDangDung } from '@/core/sao-luu';

export interface NoiDungKhoa {
  maTienTrinh: number;
  cong: number;
  luc: string;
}

export const duongDanKhoa = (tepCsdl: string): string => `${tepCsdl}.dang-chay`;

const CHO_CONG_MS = 1_500;
const SAI_SO_KHOI_DONG_MS = 60_000;

/** null: không có khóa, hoặc tệp khóa hỏng (mất điện lúc đang ghi) nên không biết là của ai. */
function docKhoa(tepCsdl: string): NoiDungKhoa | null {
  try {
    const k = JSON.parse(readFileSync(duongDanKhoa(tepCsdl), 'utf8')) as Partial<NoiDungKhoa> | null;
    const dung =
      Number.isSafeInteger(k?.maTienTrinh) && k!.maTienTrinh! > 0 && Number.isSafeInteger(k?.cong) && !Number.isNaN(Date.parse(String(k?.luc)));
    return dung ? (k as NoiDungKhoa) : null;
  } catch (e) {
    if (e instanceof SyntaxError || (e as { code?: unknown }).code === 'ENOENT') return null;
    throw e;
  }
}

/** Khóa ghi trước lần bật máy gần nhất thì tiến trình đó chắc chắn đã chết, dù mã của nó đang được cấp cho chương trình khác. */
function conSong(k: NoiDungKhoa): boolean {
  if (Date.parse(k.luc) < Date.now() - uptime() * 1000 - SAI_SO_KHOI_DONG_MS) return false;
  try {
    process.kill(k.maTienTrinh, 0);
    return true;
  } catch (e) {
    // EPERM: có tiến trình đó nhưng thuộc người dùng khác.
    return (e as { code?: unknown }).code === 'EPERM';
  }
}

/** Có ai đang nghe ở cổng này không. `may` là HOST đang cấu hình. */
export function congDangMo(cong: number, may = '127.0.0.1'): Promise<boolean> {
  const dich = may === '0.0.0.0' || may === '' ? '127.0.0.1' : may === '::' ? '::1' : may;
  return new Promise((xong) => {
    const o = connect({ port: cong, host: dich });
    const ket = (mo: boolean) => (): void => {
      o.destroy();
      xong(mo);
    };
    o.setTimeout(CHO_CONG_MS, ket(false));
    o.once('connect', ket(true));
    o.once('error', ket(false));
  });
}

/**
 * Gọi khi máy chủ đã chiếm được cổng. Khóa của tiến trình đã chết bị ghi đè. Nếu một máy chủ KHÁC còn sống và đang
 * nghe ở cổng ghi trong khóa thì không ghi đè: trả thông tin của nó để máy chủ ghi log cảnh báo.
 */
export async function ghiKhoaMayChu(tepCsdl: string, vao: { cong: number }): Promise<{ mayChuKhac: NoiDungKhoa | null }> {
  const cu = docKhoa(tepCsdl);
  if (cu && cu.maTienTrinh !== process.pid && conSong(cu) && (await congDangMo(cu.cong))) return { mayChuKhac: cu };
  const khoa: NoiDungKhoa = { maTienTrinh: process.pid, cong: vao.cong, luc: new Date().toISOString() };
  const tep = duongDanKhoa(tepCsdl);
  const tam = `${tep}.${process.pid}.tam`;
  mkdirSync(path.dirname(tep), { recursive: true });
  try {
    writeFileSync(tam, JSON.stringify(khoa), { mode: 0o600 });
    renameSync(tam, tep);
  } finally {
    rmSync(tam, { force: true });
  }
  return { mayChuKhac: null };
}

/** Gọi khi tắt máy chủ (đồng bộ, gọi được cả trong process.on('exit')). Chỉ gỡ khóa của chính tiến trình này; không ném lỗi. */
export function goKhoaMayChu(tepCsdl: string): void {
  try {
    if (docKhoa(tepCsdl)?.maTienTrinh === process.pid) rmSync(duongDanKhoa(tepCsdl), { force: true });
  } catch {
    // Khóa còn sót thì lần sau tự nhận ra là của tiến trình đã chết.
  }
}

/** Câu nói rõ vì sao coi là đang chạy; null khi máy chủ đã tắt. */
export async function mayChuDangChay(tepCsdl: string, vao: { cong: number; may?: string }): Promise<string | null> {
  const khoa = docKhoa(tepCsdl);
  if (khoa && conSong(khoa)) return CAU_MAY_CHU_DANG_CHAY;
  return (await congDangMo(vao.cong, vao.may)) ? cauCongDangDung(vao.cong) : null;
}
