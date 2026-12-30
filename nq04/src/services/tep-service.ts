// Kho tệp PDF trên đĩa (ARCHITECTURE.md mục 17.3.7). Không phân tích sâu nội dung PDF.
import { createHash, randomBytes } from 'node:crypto';
import { mkdir, open, readdir, rename, rm } from 'node:fs/promises';
import path from 'node:path';
import type { Readable } from 'node:stream';
import type { CauHinhXacThuc, NguoiThucHien } from '@/auth/context';
import { fileInvalid, notFound, payloadTooLarge, rateLimited, storageFull } from '@/core/errors';
import { coQuyen } from '@/core/permissions';
import { PHUT, bayGio } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';

const MB = 1024 * 1024;
export const TEP_TOI_DA = 20 * MB;
const TEP_TOI_THIEU = 100;
/** Đường truyền chậm ở xã vẫn phải tải được tệp 20 MB (mục 22.3). */
const THOI_GIAN_TOI_DA = 15 * PHUT;
const SO_LUOT_MAC_DINH = 20;
const TEN_GOC_TOI_DA = 150;
const DAU_PDF = '%PDF-';
const CUOI_PDF = '%%EOF';
const DOAN_CUOI = 1024;

const QUA_GIO = 'Tải tệp quá 15 phút chưa xong nên đã hủy. Kiểm tra mạng rồi tải lại.';
const QUA_LON = 'Tệp vượt quá 20 MB.';
const KHONG_PHAI_PDF =
  'Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại.';
const DON_VI_DAY = 'Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính.';
const KHONG_TIM_THAY = 'Không tìm thấy tệp.';

/** Tệp đang gửi lên. `luong` là thân yêu cầu CHƯA đọc; service không hủy luồng khi từ chối, để còn trả được câu báo. */
export interface TepGuiLen {
  luong: Readable;
  /** Đã giải mã từ header `X-Ten-Tep`. */
  tenTep: string;
  /** Giá trị `Content-Length` nếu có: từ chối sớm khi biết chắc quá lớn. Không được tin để thay cho đếm byte. */
  doDai?: number;
}

/** Tên chỉ để hiển thị: phần tên cuối, bỏ ký tự lạ, luôn có đuôi .pdf. */
export function lamSachTenGoc(ten: string): string {
  const than = ten
    .normalize('NFC')
    .split(/[\\/]/)
    .pop()!
    // Cf gồm các dấu đảo chiều chữ, dùng để giả đuôi tệp; Cs là nửa ký tự lẻ, không mã hóa URL được.
    .replace(/[\p{Cc}\p{Cf}\p{Cs}:*?"<>|]/gu, '')
    .trim()
    .replace(/\.pdf$/i, '');
  return `${[...than].slice(0, TEN_GOC_TOI_DA - 4).join('').trim() || 'tep'}.pdf`;
}

interface TepDaKiem {
  maLuu: string;
  kichThuoc: number;
  bam: string;
}

export function taoTepService(
  db: Db,
  cauHinh: Pick<CauHinhXacThuc, 'THU_MUC_TEP' | 'TEP_MOI_DON_VI_MB' | 'TEP_TONG_GB'>,
  /** Số lượt tải lên cùng lúc của cả hệ thống. Đường truyền chậm giữ một lượt tới 15 phút nên không để quá thấp. */
  soLuotTaiCungLuc = SO_LUOT_MAC_DINH,
) {
  const goc = cauHinh.THU_MUC_TEP;
  const thuMucTam = path.join(goc, 'tam');
  /** Tài khoản đang có một lượt tải lên. */
  const dangTai = new Set<number>();

  /** Nơi duy nhất dựng đường dẫn tệp. */
  function duongDan(maLuu: string): string {
    if (!/^[0-9a-f]{32}$/.test(maLuu)) throw new Error('Mã lưu tệp không hợp lệ.');
    return path.join(goc, maLuu.slice(0, 2), `${maLuu}.pdf`);
  }

  async function doiHoiConCho(kho: Tx, donViId: number, them: number, cauHetCho: string): Promise<void> {
    const tong = async (where: object): Promise<number> =>
      Number((await kho.tep.aggregate({ where, _sum: { kichThuoc: true } }))._sum.kichThuoc ?? 0);
    if ((await tong({ donViId })) + them > cauHinh.TEP_MOI_DON_VI_MB * MB) throw storageFull(cauHetCho);
    if ((await tong({})) + them > cauHinh.TEP_TONG_GB * 1024 * MB) throw storageFull();
  }

  /** Ghi thân yêu cầu vào tệp tạm, vừa ghi vừa đếm, băm và kiểm. Không đạt thì ném lỗi; người gọi xóa tệp tạm. */
  async function ghiTam(luong: Readable, tam: string): Promise<{ kichThuoc: number; bam: string }> {
    // Quá giờ mà dữ liệu còn tới thì từ chối ở vòng đọc bên dưới, để người gửi nhận được câu báo. Phía gửi treo hẳn thì
    // chốt cuối là hủy kết nối: chờ thêm chỉ giữ chỗ của người khác.
    const hanCuoi = performance.now() + THOI_GIAN_TOI_DA;
    const henGio = setTimeout(() => luong.destroy(fileInvalid(QUA_GIO)), THOI_GIAN_TOI_DA + PHUT);
    const tep = await open(tam, 'wx', 0o600).catch((e: unknown) => {
      clearTimeout(henGio);
      throw e;
    });
    try {
      const bam = createHash('sha256');
      let kichThuoc = 0;
      let dau = Buffer.alloc(0);
      let cuoi = Buffer.alloc(0);
      // destroyOnReturn: false để khi từ chối giữa chừng kết nối còn sống mà nhận câu báo lỗi.
      for await (const x of luong.iterator({ destroyOnReturn: false })) {
        const khoi = x as Buffer;
        kichThuoc += khoi.length;
        if (kichThuoc > TEP_TOI_DA) throw payloadTooLarge(QUA_LON);
        if (performance.now() > hanCuoi) throw fileInvalid(QUA_GIO);
        if (dau.length < DAU_PDF.length) {
          dau = Buffer.concat([dau, khoi.subarray(0, DAU_PDF.length - dau.length)]);
          if (!DAU_PDF.startsWith(dau.toString('latin1'))) throw fileInvalid(KHONG_PHAI_PDF);
        }
        cuoi = Buffer.from(Buffer.concat([cuoi, khoi.subarray(-DOAN_CUOI)]).subarray(-DOAN_CUOI));
        bam.update(khoi);
        await tep.appendFile(khoi);
      }
      if (kichThuoc < TEP_TOI_THIEU || !cuoi.includes(CUOI_PDF)) throw fileInvalid(KHONG_PHAI_PDF);
      await tep.sync();
      return { kichThuoc, bam: bam.digest('hex') };
    } catch (e) {
      throw (e as { code?: unknown }).code === 'ENOSPC' ? storageFull() : e;
    } finally {
      clearTimeout(henGio);
      await tep.close();
    }
  }

  /** Xóa trên đĩa, gọi SAU khi giao dịch xóa dòng `Tep` đã xong. Không xóa được thì tệp thành mồ côi, lần khởi động sau báo. */
  async function xoaTrenDia(cacMaLuu: readonly string[]): Promise<void> {
    for (const ma of cacMaLuu) await rm(duongDan(ma), { force: true }).catch(() => undefined);
  }

  /**
   * Nhận một tệp cho đơn vị của `nguoi`. Người gọi PHẢI kiểm quyền và trạng thái việc trước đó.
   * `ganVao` chạy trong cùng giao dịch với việc tạo dòng `Tep`, phải tự kiểm lại trạng thái; ném lỗi thì tệp bị xóa.
   */
  async function nhan<T>(
    vao: TepGuiLen,
    nguoi: NguoiThucHien & { donViId: number },
    ganVao: (tx: Tx, tepId: number) => Promise<T>,
    /** Câu báo khi kho của đơn vị không đủ chỗ; người gọi thay khi có cách gỡ cụ thể hơn. */
    cauHetCho = DON_VI_DAY,
  ): Promise<T> {
    if (dangTai.has(nguoi.taiKhoanId)) throw rateLimited('Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.');
    if (dangTai.size >= soLuotTaiCungLuc) {
      throw rateLimited('Hệ thống đang nhận nhiều tệp cùng lúc. Chờ ít phút rồi tải lại.');
    }
    dangTai.add(nguoi.taiKhoanId);
    const tam = path.join(thuMucTam, `${randomBytes(16).toString('hex')}.tai`);
    try {
      const doDai = vao.doDai ?? 0;
      if (doDai > TEP_TOI_DA) throw payloadTooLarge(QUA_LON);
      await doiHoiConCho(db, nguoi.donViId, doDai, cauHetCho);
      await mkdir(thuMucTam, { recursive: true });
      const daKiem: TepDaKiem = { maLuu: randomBytes(16).toString('hex'), ...(await ghiTam(vao.luong, tam)) };
      const dich = duongDan(daKiem.maLuu);
      await mkdir(path.dirname(dich), { recursive: true });
      await rename(tam, dich);
      try {
        return await giaoDich(db, async (tx) => {
          // Kiểm lại trong giao dịch: hai lượt tải song song có thể cùng qua lần kiểm đầu.
          await doiHoiConCho(tx, nguoi.donViId, daKiem.kichThuoc, cauHetCho);
          const { id } = await tx.tep.create({
            data: { ...daKiem, tenGoc: lamSachTenGoc(vao.tenTep), donViId: nguoi.donViId, taiLenBoiId: nguoi.taiKhoanId, taoLuc: bayGio() },
          });
          const ket = await ganVao(tx, id);
          await ghiNhatKy(tx, {
            hanhDong: 'tep.tai_len',
            nguoi,
            doiTuong: `tep:${id}`,
            chiTiet: { maDonVi: nguoi.donViId, kichThuoc: daKiem.kichThuoc, maBamTep: daKiem.bam },
          });
          return ket;
        });
      } catch (e) {
        await xoaTrenDia([daKiem.maLuu]);
        throw e;
      }
    } finally {
      // Đổi tên xong thì tệp tạm không còn; mọi nhánh lỗi thì phải xóa.
      await rm(tam, { force: true }).catch(() => undefined);
      dangTai.delete(nguoi.taiKhoanId);
    }
  }

  /** Xóa dòng `Tep` và ghi nhật ký, trong giao dịch của người gọi. Trả mã lưu để xoaTrenDia() sau đó. */
  async function xoaDong(tx: Tx, tepId: number, nguoi: NguoiThucHien): Promise<string> {
    const t = await tx.tep.delete({ where: { id: tepId } });
    await ghiNhatKy(tx, {
      hanhDong: 'tep.xoa',
      nguoi,
      doiTuong: `tep:${t.id}`,
      chiTiet: { maDonVi: t.donViId, kichThuoc: t.kichThuoc, maBamTep: t.bam },
    });
    return t.maLuu;
  }

  /** Mở tệp để tải về. Người gọi phải dùng hết hoặc hủy `luong` (dùng stream.pipeline), nếu không tệp bị giữ mở. */
  async function mo(id: number, nguoi: NguoiThucHien): Promise<{ luong: Readable; tenGoc: string; kichThuoc: number }> {
    const t = await db.tep.findUnique({ where: { id } });
    const duoc =
      t !== null &&
      (coQuyen(nguoi.quyen, 'du_lieu.xem_tat_ca') || (coQuyen(nguoi.quyen, 'viec.cua_minh') && nguoi.donViId === t.donViId));
    if (!duoc) throw notFound(KHONG_TIM_THAY);
    const tep = await open(duongDan(t.maLuu), 'r').catch((e: unknown) => {
      if ((e as { code?: unknown }).code === 'ENOENT') throw notFound('Tệp không còn trong kho. Báo quản trị.');
      throw e;
    });
    return { luong: tep.createReadStream(), tenGoc: t.tenGoc, kichThuoc: t.kichThuoc };
  }

  /**
   * Gọi MỘT lần khi máy chủ khởi động, trước khi nhận yêu cầu: xóa tệp tạm còn sót.
   * Tệp chính thức không có dòng `Tep` thì chỉ trả tên để ghi log, không tự xóa.
   */
  async function donDep(): Promise<{ soTepTamDaXoa: number; tepMoCoi: string[] }> {
    const lietKe = (thuMuc: string): Promise<string[]> =>
      readdir(thuMuc).catch((e: unknown) => {
        if ((e as { code?: unknown }).code === 'ENOENT') return [];
        throw e;
      });
    const tam = (await lietKe(thuMucTam)).filter((t) => t.endsWith('.tai'));
    for (const t of tam) await rm(path.join(thuMucTam, t), { force: true }).catch(() => undefined);
    const coDong = new Set((await db.tep.findMany({ select: { maLuu: true } })).map((t) => t.maLuu));
    const tepMoCoi: string[] = [];
    for (const nhom of (await lietKe(goc)).filter((t) => /^[0-9a-f]{2}$/.test(t))) {
      for (const t of await lietKe(path.join(goc, nhom))) {
        if (!coDong.has(t.replace(/\.pdf$/, ''))) tepMoCoi.push(`${nhom}/${t}`);
      }
    }
    return { soTepTamDaXoa: tam.length, tepMoCoi };
  }

  return { nhan, xoaDong, xoaTrenDia, mo, donDep };
}
export type TepService = ReturnType<typeof taoTepService>;
