// Danh sách chờ xác nhận của Thẩm định. Chỉ đọc.
import { boDau, chuanHoaTen } from '@/core/chuan-hoa';
import type { SoLieuNenTomTat, ViecChoXacNhan } from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { phanLoaiDonVi, viecCuaDonVi } from '@/core/viec';
import { docDanhMuc } from '@/services/danh-muc-service';
import {
  cotDonViTomTat,
  docMucViecRieng,
  kemDonViVaKy,
  kemMinhChung,
  sangDonViTomTat,
  sangSoLieuNenTomTat,
  sangViecHienThi,
} from '@/services/mappers';
import type { PrismaClient } from '../db';
import type { LocSoLieuNenCho, LocViecCho } from '../schemas/tham-dinh';
import { catTrang, theoThuTu } from './phan-trang';
import type { Trang } from './phan-trang';

const tuTim = (tuKhoa: string | undefined): string => (tuKhoa ? boDau(chuanHoaTen(tuKhoa)) : '');

/** Gửi trước đứng trước; chưa gửi (bản nháp) xếp cuối. */
const theoLucGui = (a: { guiLuc: Date | null; id: number }, b: { guiLuc: Date | null; id: number }): number =>
  (a.guiLuc?.getTime() ?? Number.MAX_SAFE_INTEGER) - (b.guiLuc?.getTime() ?? Number.MAX_SAFE_INTEGER) || a.id - b.id;

/**
 * Việc đang chờ, chỉ gồm việc còn thuộc tập việc của đơn vị: việc đã ẩn hoặc đã bỏ giao thì mở ra sẽ 404,
 * nên không đưa vào hàng chờ (số đếm và danh sách dùng chung hàm này).
 */
async function viecDangCho(db: PrismaClient) {
  const nhom = await docDanhMuc(db);
  const dong = await db.viecDonVi.findMany({
    where: { trangThai: 'CHO_XAC_NHAN' },
    select: {
      id: true,
      guiLuc: true,
      nhiemVuId: true,
      donVi: { select: { ...cotDonViTomTat, tenKhongDau: true, mucViecRieng: true } },
    },
  });
  return dong.flatMap((d) => {
    const muc = docMucViecRieng(d.donVi.mucViecRieng);
    const nhiemVu = viecCuaDonVi(muc, nhom).find((n) => n.id === d.nhiemVuId && n.hanNgay !== null);
    return nhiemVu ? [{ ...d, nhiemVu, laDonViCuaBan: phanLoaiDonVi(muc, nhom).laDonViCuaBan }] : [];
  });
}

export async function demCho(db: PrismaClient): Promise<{ viec: number; soLieuNen: number }> {
  const [viec, soLieuNen] = [await viecDangCho(db), await db.soLieuNen.count({ where: { trangThai: 'DA_GUI' } })];
  return { viec: viec.length, soLieuNen };
}

export async function dsViecCho(db: PrismaClient, loc: LocViecCho): Promise<Trang<ViecChoXacNhan>> {
  const tu = tuTim(loc.tuKhoa);
  const tatCa = (await viecDangCho(db))
    .filter((v) => (!loc.loai || v.donVi.loai === loc.loai) && v.donVi.tenKhongDau.includes(tu))
    .sort(theoLucGui);
  const trang = catTrang(tatCa, loc.page, loc.pageSize);
  const dong = await db.viecDonVi.findMany({ where: { id: { in: trang.map((v) => v.id) } }, include: kemMinhChung });
  const theoId = new Map(dong.map((d) => [d.id, d]));
  const hn = homNay();
  return {
    data: trang.flatMap((v) => {
      const d = theoId.get(v.id);
      return d
        ? [{ donVi: { ...sangDonViTomTat(v.donVi), laDonViCuaBan: v.laDonViCuaBan }, viec: sangViecHienThi(v.nhiemVu, d, hn) }]
        : [];
    }),
    meta: { page: loc.page, pageSize: loc.pageSize, total: tatCa.length },
  };
}

export async function dsSoLieuNenCho(db: PrismaClient, loc: LocSoLieuNenCho): Promise<Trang<SoLieuNenTomTat>> {
  const tu = tuTim(loc.tuKhoa);
  const tatCa = await db.soLieuNen.findMany({
    where: { trangThai: loc.trangThai, ...(loc.loai ? { donVi: { loai: loc.loai } } : {}) },
    select: { id: true, guiLuc: true, donVi: { select: { tenKhongDau: true } } },
  });
  const ids = tatCa
    .filter((s) => s.donVi.tenKhongDau.includes(tu))
    .sort(theoLucGui)
    .map((s) => s.id);
  const trang = catTrang(ids, loc.page, loc.pageSize);
  const dong = await db.soLieuNen.findMany({ where: { id: { in: trang } }, include: kemDonViVaKy });
  return {
    data: theoThuTu(trang, dong).map(sangSoLieuNenTomTat),
    meta: { page: loc.page, pageSize: loc.pageSize, total: ids.length },
  };
}
