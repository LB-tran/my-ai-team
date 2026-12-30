// Danh mục nhiệm vụ và kỳ số liệu nền (ARCHITECTURE.md mục 17.2, 17.3.1).
import { readFile } from 'node:fs/promises';
import { z } from 'zod';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { boHieuLuc } from '@/core/danh-muc';
import type { NhiemVuCoKy } from '@/core/danh-muc';
import { notFound } from '@/core/errors';
import { CAC_CHU_KY } from '@/core/kieu';
import type { BieuSoRieng, DanhMucNhiemVu, DonViTomTat, Ngay, NhiemVu, NhomNhiemVu } from '@/core/kieu';
import { laNgay } from '@/core/ngay';
import { phanLoaiDonVi, viecCuaDonVi } from '@/core/viec';
import { TEP_DANH_MUC_GOC } from '@/models/duong-dan';
import { ghiNhatKy } from './audit-service';
import { giaoDich } from './giao-dich';
import type { Db, Tx } from './giao-dich';
import { cotDonViTomTat, docMucViecRieng, sangDonViTomTat, sangHieuLuc, sangNhiemVu, sangNhomNhiemVu } from './mappers';

const chu = z.string().trim().min(1);
const danhMucGoc = z
  .strictObject({
    nhom: z
      .array(
        z.strictObject({
          ma: chu,
          muc: z.string().regex(/^IV\.\d{1,2}$/),
          ten: chu,
          ghiChu: z.string().nullable(),
          laViecChung: z.boolean(),
          mienViecChung: z.boolean(),
          laCuaBan: z.boolean(),
          nhiemVu: z
            .array(
              z
                .strictObject({
                  ma: chu,
                  noiDung: chu,
                  tenRutGon: z.string().nullable(),
                  hanNgay: z.string().refine(laNgay).nullable(),
                  chuKy: z.enum(CAC_CHU_KY),
                  thoiHanGhi: chu,
                  canNop: chu,
                  batBuocBanPdf: z.boolean(),
                  chiDanhDauMat: z.boolean(),
                })
                // Không hạn mà cũng không lặp lại thì việc không hiện ở danh sách nào.
                .refine((n) => n.hanNgay !== null || n.chuKy !== 'KHONG'),
            )
            .min(1),
        }),
      )
      .min(1),
  })
  .refine((d) => {
    const ma = d.nhom.flatMap((n) => n.nhiemVu.map((v) => v.ma));
    return new Set(ma).size === ma.length && d.nhom.filter((n) => n.laViecChung).length === 1;
  });

const KY_SO_LIEU_NEN = { loai: 'SO_LIEU_NEN', nam: 2026, quy: 0, denNgay: '2026-12-31', hanNop: '2027-03-15', trangThai: 'DANG_MO' } as const;

export type NhomKemViec = NhomNhiemVu & { nhiemVu: NhiemVuCoKy[] };

/** Mọi nhóm, theo thứ tự danh mục. */
export async function docNhom(kho: Tx): Promise<NhomNhiemVu[]> {
  return (await kho.nhomNhiemVu.findMany({ orderBy: { thuTu: 'asc' } })).map(sangNhomNhiemVu);
}

/** Ngày cuối của các kỳ bắt đầu, theo id kỳ. */
export async function docNgayCuoiKy(kho: Tx, ds: readonly { tuKyId: number | null }[]): Promise<Map<number, Ngay>> {
  const id = [...new Set(ds.flatMap((x) => x.tuKyId ?? []))];
  if (id.length === 0) return new Map();
  return new Map((await kho.kyBaoCao.findMany({ where: { id: { in: id } }, select: { id: true, denNgay: true } })).map((k) => [k.id, k.denNgay]));
}

/**
 * Mọi nhóm kèm nhiệm vụ. Việc đã ẩn thì mất phần thời hạn ngay (`hanNgay` null ở đây), chỉ phần lặp lại còn được giữ cho các
 * quý đã kết thúc trước ngày ẩn; việc ẩn không lặp lại thì không có trong danh sách. Nhờ vậy ai xét `hanNgay !== null` là
 * xét đúng việc đang phải làm, còn ai xét việc lặp lại thì phải lọc theo kỳ (viecThuongXuyen, apDungChoKy).
 */
export async function docDanhMuc(kho: Tx): Promise<NhomKemViec[]> {
  const nhom = await kho.nhomNhiemVu.findMany({
    orderBy: { thuTu: 'asc' },
    include: { nhiemVu: { where: { OR: [{ anTuLuc: null }, { chuKy: { not: 'KHONG' } }] }, orderBy: { thuTu: 'asc' } } },
  });
  const ngay = await docNgayCuoiKy(kho, nhom.flatMap((n) => n.nhiemVu));
  return nhom.map((n) => ({
    ...sangNhomNhiemVu(n),
    nhiemVu: n.nhiemVu.map((v) => ({
      ...sangNhiemVu(v.anTuLuc === null ? v : { ...v, hanNgay: null }, n),
      ...sangHieuLuc(v, ngay),
    })),
  }));
}

/** Đơn vị cùng tập việc của nó: nơi duy nhất quyết định đơn vị được chạm vào việc nào. */
export interface PhamViDonVi {
  donVi: DonViTomTat;
  bieuSoRieng: BieuSoRieng | null;
  nhapSo: boolean;
  laDonViCuaBan: boolean;
  /** Kèm phần lặp lại của việc đã ẩn, xem docDanhMuc(). */
  viec: NhiemVuCoKy[];
}

export async function docPhamViDonVi(kho: Tx, donViId: number): Promise<PhamViDonVi> {
  const d = await kho.donVi.findUnique({ where: { id: donViId }, select: { ...cotDonViTomTat, mucViecRieng: true, bieuSoRieng: true } });
  if (!d) throw notFound('Không tìm thấy đơn vị.');
  const muc = docMucViecRieng(d.mucViecRieng);
  const nhom = await docDanhMuc(kho);
  return { donVi: sangDonViTomTat(d), bieuSoRieng: d.bieuSoRieng, ...phanLoaiDonVi(muc, nhom), viec: viecCuaDonVi(muc, nhom) };
}

/**
 * Việc không còn áp dụng (mục 21.3): đơn vị đã khai nhưng nay đã ẩn, đã bỏ thời hạn, hoặc nằm ngoài tập việc của đơn vị.
 * Trả nội dung việc như đang lưu, theo thứ tự danh mục.
 */
export async function docViecKhongConApDung(kho: Tx, { viec }: { viec: readonly NhiemVu[] }, daKhai: readonly { nhiemVuId: number }[]): Promise<NhiemVu[]> {
  const dangLam = new Set(viec.filter((v) => v.hanNgay !== null).map((v) => v.id));
  const id = daKhai.map((v) => v.nhiemVuId).filter((x) => !dangLam.has(x));
  if (id.length === 0) return [];
  const ds = await kho.nhiemVu.findMany({
    where: { id: { in: id } },
    include: { nhom: true },
    orderBy: [{ nhom: { thuTu: 'asc' } }, { thuTu: 'asc' }],
  });
  return ds.map((v) => sangNhiemVu(v, v.nhom));
}

export interface KetQuaKhoiTao {
  soNhom: number;
  soNhiemVu: number;
  daTaoKy: boolean;
}

export function taoDanhMucService(db: Db) {
  const canGi = async (kho: Tx) => ({
    canDanhMuc: (await kho.nhomNhiemVu.count()) === 0,
    canKy: (await kho.kyBaoCao.count({ where: { loai: 'SO_LIEU_NEN' } })) === 0,
  });

  /**
   * Nạp danh mục gốc khi bảng nhóm ĐANG TRỐNG và tạo kỳ số liệu nền khi chưa có. Gọi lại bao nhiêu lần cũng được,
   * không bao giờ ghi đè danh mục quản trị đã sửa. Trả số đã thêm trong lần này.
   */
  async function khoiTao(): Promise<KetQuaKhoiTao> {
    const can = await canGi(db);
    if (!can.canDanhMuc && !can.canKy) return { soNhom: 0, soNhiemVu: 0, daTaoKy: false };
    const goc = danhMucGoc.safeParse(can.canDanhMuc ? JSON.parse(await readFile(TEP_DANH_MUC_GOC, 'utf8')) : null);
    if (can.canDanhMuc && !goc.success) {
      const o = goc.error.issues[0]?.path.join('.') || 'toàn tệp';
      throw new Error(`Tệp danh mục nhiệm vụ (danh-muc-nhiem-vu.json) sai cấu trúc ở: ${o}`);
    }
    return giaoDich(db, async (tx) => {
      const { canDanhMuc, canKy } = await canGi(tx);
      const nhom = canDanhMuc && goc.success ? goc.data.nhom : [];
      for (const [i, { nhiemVu, ...n }] of nhom.entries()) {
        await tx.nhomNhiemVu.create({
          data: { ...n, thuTu: i + 1, nhiemVu: { create: nhiemVu.map((v, j) => ({ ...v, thuTu: j + 1 })) } },
        });
      }
      if (canKy) await tx.kyBaoCao.create({ data: KY_SO_LIEU_NEN });
      const ket = { soNhom: nhom.length, soNhiemVu: nhom.reduce((t, n) => t + n.nhiemVu.length, 0), daTaoKy: canKy };
      if (nhom.length > 0 || canKy) {
        await ghiNhatKy(tx, { hanhDong: 'danh_muc.khoi_tao', nguoi: null, chiTiet: { nguon: 'may_chu', ...ket } });
      }
      return ket;
    });
  }

  /** Cho `GET /api/nhiem-vu`. */
  async function lay(nguoi: NguoiThucHien): Promise<DanhMucNhiemVu> {
    doiHoiQuyen(nguoi, 'danh_muc.xem');
    const nhom = (await docDanhMuc(db)).map((n) => ({ ...n, nhiemVu: n.nhiemVu.filter((v) => v.anTuNgay === null).map(boHieuLuc) }));
    const viec = nhom.flatMap((n) => n.nhiemVu);
    const dem = (dieuKien: (v: NhiemVu) => boolean): number => viec.filter(dieuKien).length;
    return {
      nhom,
      dem: {
        tong: viec.length,
        viecChung: dem((v) => v.laViecChung),
        viecRieng: dem((v) => !v.laViecChung),
        coThoiHan: dem((v) => v.hanNgay !== null),
        moiQuy: dem((v) => v.chuKy === 'MOI_QUY'),
        moiNam: dem((v) => v.chuKy === 'MOI_NAM'),
      },
    };
  }

  return { khoiTao, lay };
}
export type DanhMucService = ReturnType<typeof taoDanhMucService>;
