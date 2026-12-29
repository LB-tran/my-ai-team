// Đợt 3, phần của Phòng 2 với báo cáo quý (ARCHITECTURE.md mục 18.3.6, 18.5, 18.8 điểm 4, 18.13; đặc tả mục 3, 9, 12):
// xác nhận, trả lại (bắt buộc ý kiến), hủy xác nhận (bắt buộc lý do), chuỗi số tồn, quy tắc hai người cho đơn vị của Ban,
// khóa lạc quan, hai lệnh cùng lúc, hàng chờ, và lý do hủy xác nhận được lưu cho việc, số liệu nền, báo cáo quý
// (ghi chú INFO-29 của lượt kiểm toán đợt 2).
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import type { BaoCaoChoXacNhan, BaoCaoQuy, SoLieuNen, ViecChiTiet } from '@/core/kieu';
import { homNay } from '@/core/ngay';
import { CAU_HAI_NGUOI } from '@/core/viec';
import { doi, guiHoanThanh, huyXacNhanViec, idNhiemVu, taiTep, xacNhanViec } from './helpers/dot-2';
import {
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  dienVaGui,
  guiBaoCao,
  guiVaXacNhan,
  huyXacNhanBaoCao,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  moKy,
  traLaiBaoCao,
  veNgayThat,
  xacNhanBaoCao,
  xemBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan, taoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let ld: Khach;
let soDv = 0;

/** Đơn vị mới đã có số liệu nền được xác nhận (đồ dựng sẵn), sẵn sàng lập báo cáo quý I. */
async function donViMoi(them: Parameters<typeof taoDonViCoTaiKhoan>[3] = {}, ten?: string) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, ten ?? `Xã Mẫu thẩm định ${n}`, `dux_td${n}`, them);
  await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: 1_000, donTon: 2 });
  return { tk, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau), donViId: tk.donViId! };
}
const Q1 = { ngayKy: '2027-04-02' } as const;
const Q2 = { ngayKy: '2027-07-02' } as const;
const trangThaiCua = async (id: number) => (await bo.db.baoCaoKy.findUniqueOrThrow({ where: { id } })).trangThai;
const nhatKyCua = async (id: number) =>
  (await bo.db.nhatKy.findMany({ where: { doiTuong: `bao_cao_quy:${id}` }, orderBy: { id: 'asc' } })).map((n) => ({
    hanhDong: n.hanhDong,
    tenDangNhap: n.tenDangNhap,
    chiTiet: n.chiTiet as Record<string, unknown>,
  }));
const tuChoi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  ld = await vao(bo.app, danCu.lanhDao.tenDangNhap, danCu.lanhDao.matKhau);
  datNgayNghiepVu('2027-04-05');
  doi(await moKy(qt, ky.quy[1]));
  veNgayThat();
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Xác nhận, trả lại, hủy xác nhận báo cáo quý (18.3.6)', () => {
  it('đủ vòng đời: gửi → trả lại (có ý kiến) → sửa, gửi lại (ý kiến cũ bị xóa) → xác nhận → hủy xác nhận (có lý do) → xác nhận lại', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const g = await dienVaGui(k, ky.quy[1], Q1);
    expect([g.trangThai, g.duocSua, g.yKienTraLai, g.xacNhanLuc]).toEqual(['DA_GUI', false, null, null]);

    // Trả lại: đơn vị thấy ý kiến và ngày trả lại, sửa được.
    const Y_KIEN = 'Đề nghị rà lại số S07 và S08 (mẫu).';
    const tra = doi<BaoCaoQuy>(await traLaiBaoCao(td, g.id!, g.phienBan, `  ${Y_KIEN} `));
    expect([tra.trangThai, tra.yKienTraLai]).toEqual(['TRA_LAI', Y_KIEN]);
    const cuaDv = await layBaoCao(k, ky.quy[1]);
    expect([cuaDv.trangThai, cuaDv.duocSua, cuaDv.yKienTraLai, typeof cuaDv.traLaiLuc]).toEqual(['TRA_LAI', true, Y_KIEN, 'string']);
    // Sửa rồi gửi lại: ý kiến trả lại bị xóa.
    doi(await luuBaoCao(k, ky.quy[1], { so: { S07: 5_000, S08: 1_000 } }));
    const g2 = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1]));
    expect([g2.trangThai, g2.yKienTraLai, g2.traLaiLuc]).toEqual(['DA_GUI', null, null]);

    // Xác nhận: tên người xác nhận chỉ người của Ban thấy.
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, g2.id!, g2.phienBan));
    expect([xn.trangThai, xn.xacNhanBoiTen, typeof xn.xacNhanLuc]).toEqual(['DA_XAC_NHAN', 'Cán bộ Phòng 2 (mẫu)', 'string']);
    expect((await xemBaoCao(ld, donViId, ky.quy[1])).xacNhanBoiTen).toBe('Cán bộ Phòng 2 (mẫu)');
    const dvXem = await k.get(`/api/bao-cao-quy/cua-toi/${ky.quy[1]}`);
    expect(doi<BaoCaoQuy>(dvXem)).toMatchObject({ trangThai: 'DA_XAC_NHAN', duocSua: false, xacNhanBoiTen: null });
    expect(dvXem.text).not.toContain('Cán bộ Phòng 2');
    expect(dvXem.text).not.toContain(danCu.thamDinh.tenDangNhap);

    // Hủy xác nhận: về "đã gửi" (không về nháp), đơn vị chưa sửa được cho tới khi bị trả lại.
    const LY_DO = 'Xác nhận nhầm đơn vị (mẫu).';
    const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, xn.id!, xn.phienBan, LY_DO));
    expect([huy.trangThai, huy.xacNhanLuc, huy.xacNhanBoiTen, huy.huyXacNhan?.lyDo]).toEqual(['DA_GUI', null, null, LY_DO]);
    expect((await layBaoCao(k, ky.quy[1])).duocSua).toBe(false);
    expect(maLoi(await luuBaoCao(k, ky.quy[1], { khoKhan: 'Sửa khi chưa bị trả lại (mẫu)' }))).toBe('INVALID_STATE');
    const xn2 = doi<BaoCaoQuy>(await xacNhanBaoCao(td, huy.id!, huy.phienBan));
    expect(xn2.trangThai).toBe('DA_XAC_NHAN');

    expect((await nhatKyCua(g.id!)).map((n) => [n.hanhDong, n.tenDangNhap])).toEqual([
      ['bao_cao.gui', `dux_td${soDv}`],
      ['bao_cao.tra_lai', danCu.thamDinh.tenDangNhap],
      ['bao_cao.gui', `dux_td${soDv}`],
      ['bao_cao.xac_nhan', danCu.thamDinh.tenDangNhap],
      ['bao_cao.huy_xac_nhan', danCu.thamDinh.tenDangNhap],
      ['bao_cao.xac_nhan', danCu.thamDinh.tenDangNhap],
    ]);
  });

  it('trả lại bắt buộc ý kiến, hủy xác nhận bắt buộc lý do: thiếu, rỗng, toàn dấu cách, quá 1.000 ký tự, sai kiểu, thừa trường → 400 và trạng thái không đổi', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const g = await dienVaGui(k, ky.quy[1], Q1);
    const urlTra = `/api/tham-dinh/bao-cao-quy/${g.id}/tra-lai`;
    const SAI = (khoa: 'yKien' | 'lyDo', phienBan: number): unknown[] => [
      { phienBan },
      { phienBan, [khoa]: '' },
      { phienBan, [khoa]: '   ' },
      { phienBan, [khoa]: '\n\t' },
      { phienBan, [khoa]: null },
      { phienBan, [khoa]: 7 },
      { phienBan, [khoa]: 'x'.repeat(1001) },
      { phienBan, [khoa]: 'Đủ chữ (mẫu)', trangThai: 'DA_XAC_NHAN' },
      { [khoa]: 'Đủ chữ (mẫu)' },
      { phienBan: String(phienBan), [khoa]: 'Đủ chữ (mẫu)' },
      { phienBan: -1, [khoa]: 'Đủ chữ (mẫu)' },
      { phienBan: 1.5, [khoa]: 'Đủ chữ (mẫu)' },
    ];
    for (const than of SAI('yKien', g.phienBan)) {
      const res = await td.post(urlTra, than);
      expect([res.status, maLoi(res)], JSON.stringify(than).slice(0, 60)).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(cauLoi(await td.post(urlTra, { phienBan: g.phienBan, yKien: '  ' }))).toBe('Ghi ý kiến để đơn vị biết cần sửa gì.');
    expect(await trangThaiCua(g.id!)).toBe('DA_GUI');
    // Đúng 1.000 ký tự thì nhận.
    expect(doi<BaoCaoQuy>(await td.post(urlTra, { phienBan: g.phienBan, yKien: 'ý'.repeat(1000) })).yKienTraLai).toHaveLength(1000);

    const { k: k2 } = await donViMoi();
    const x = await guiVaXacNhan(k2, td, ky.quy[1], Q1);
    const urlHuy = `/api/tham-dinh/bao-cao-quy/${x.id}/huy-xac-nhan`;
    for (const than of SAI('lyDo', x.phienBan)) {
      const res = await td.post(urlHuy, than);
      expect([res.status, maLoi(res)], JSON.stringify(than).slice(0, 60)).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(cauLoi(await td.post(urlHuy, { phienBan: x.phienBan, lyDo: '  ' }))).toBe('Ghi lý do hủy xác nhận.');
    expect(await trangThaiCua(x.id!)).toBe('DA_XAC_NHAN');
    // Lệnh xác nhận không nhận trường lạ: không có cách nào gửi kèm số liệu hay trạng thái.
    const { k: k3 } = await donViMoi();
    const g3 = await dienVaGui(k3, ky.quy[1], Q1);
    for (const them of [{ soLieu: [{ ma: 'S01', giaTri: 9 }] }, { trangThai: 'DA_XAC_NHAN' }, { yKien: 'x' }, { daNhanBanMat: true }, { xacNhanBoiId: 1 }]) {
      expect((await td.post(`/api/tham-dinh/bao-cao-quy/${g3.id}/xac-nhan`, { phienBan: g3.phienBan, ...them })).status, JSON.stringify(them)).toBe(400);
    }
    expect(await trangThaiCua(g3.id!)).toBe('DA_GUI');
  });

  it('sai trạng thái → 409 nói rõ; mã báo cáo không có → 404; mã sai dạng → 400; không lệnh nào để lại dòng nhật ký', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const nhap = await dienDu(k, ky.quy[1], Q1);
    const truoc = await bo.db.nhatKy.count({ where: { hanhDong: { startsWith: 'bao_cao.' } } });
    // Đang nháp: Phòng 2 xem được (nhãn Nháp) nhưng không xác nhận, trả lại, hủy được.
    expect((await xemBaoCao(td, donViId, ky.quy[1])).trangThai).toBe('NHAP');
    expect(tuChoi(await xacNhanBaoCao(td, nhap.id!, nhap.phienBan))).toEqual([409, 'INVALID_STATE', 'Báo cáo này không ở trạng thái đã gửi.']);
    expect(tuChoi(await traLaiBaoCao(td, nhap.id!, nhap.phienBan))).toEqual([409, 'INVALID_STATE', 'Báo cáo này không ở trạng thái đã gửi.']);
    expect(tuChoi(await huyXacNhanBaoCao(td, nhap.id!, nhap.phienBan))).toEqual([409, 'INVALID_STATE', 'Báo cáo này chưa được xác nhận nên không có gì để hủy.']);
    // Đã gửi: chưa hủy xác nhận được.
    const g = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1]));
    expect((await huyXacNhanBaoCao(td, g.id!, g.phienBan)).status).toBe(409);
    // Đã xác nhận: không xác nhận lần nữa, không trả lại thẳng (phải hủy xác nhận trước).
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, g.id!, g.phienBan));
    expect((await xacNhanBaoCao(td, xn.id!, xn.phienBan)).status).toBe(409);
    expect(tuChoi(await traLaiBaoCao(td, xn.id!, xn.phienBan))).toEqual([409, 'INVALID_STATE', 'Báo cáo này không ở trạng thái đã gửi.']);
    expect(await trangThaiCua(xn.id!)).toBe('DA_XAC_NHAN');
    // Bị trả lại: không xác nhận được.
    const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, xn.id!, xn.phienBan));
    const tra = doi<BaoCaoQuy>(await traLaiBaoCao(td, huy.id!, huy.phienBan));
    expect((await xacNhanBaoCao(td, tra.id!, tra.phienBan)).status).toBe(409);
    expect((await traLaiBaoCao(td, tra.id!, tra.phienBan)).status).toBe(409);

    for (const lenh of ['xac-nhan', 'tra-lai', 'huy-xac-nhan']) {
      const than = { phienBan: 1, yKien: 'Ý kiến (mẫu)', lyDo: 'Lý do (mẫu)' };
      const dung = lenh === 'xac-nhan' ? { phienBan: 1 } : lenh === 'tra-lai' ? { phienBan: 1, yKien: than.yKien } : { phienBan: 1, lyDo: than.lyDo };
      expect((await td.post(`/api/tham-dinh/bao-cao-quy/999999/${lenh}`, dung)).status, lenh).toBe(404);
      for (const id of ['0', 'abc', '-3', '1.5', '99999999999']) expect((await td.post(`/api/tham-dinh/bao-cao-quy/${id}/${lenh}`, dung)).status, `${lenh} ${id}`).toBe(400);
    }
    // Chỉ bốn lệnh thành công ở trên có nhật ký: gửi, xác nhận, hủy xác nhận, trả lại.
    expect(await bo.db.nhatKy.count({ where: { hanhDong: { startsWith: 'bao_cao.' } } })).toBe(truoc + 4);
  });

  it('Lãnh đạo chỉ xem: không xác nhận, trả lại, hủy xác nhận được; Quản trị không đọc được báo cáo; đơn vị không gọi được lệnh của Phòng 2', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const g = await dienVaGui(k, ky.quy[1], Q1);
    expect((await xemBaoCao(ld, donViId, ky.quy[1])).trangThai).toBe('DA_GUI');
    for (const nguoi of [ld, qt, k]) {
      expect((await xacNhanBaoCao(nguoi, g.id!, g.phienBan)).status).toBe(403);
      expect((await traLaiBaoCao(nguoi, g.id!, g.phienBan)).status).toBe(403);
      expect((await huyXacNhanBaoCao(nguoi, g.id!, g.phienBan)).status).toBe(403);
    }
    expect(await trangThaiCua(g.id!)).toBe('DA_GUI');
    for (const url of [`/api/don-vi/${donViId}/bao-cao-quy/${ky.quy[1]}`, `/api/don-vi/${donViId}/bao-cao-quy`, `/api/tham-dinh/bao-cao-quy?kyId=${ky.quy[1]}`, `/api/tep/${g.tep!.id}`]) {
      const res = await qt.get(url);
      expect([403, 404], url).toContain(res.status);
      expect(res.text).not.toContain(g.soBaoCao!);
    }
    // Phòng 2 không có đường nào sửa số đơn vị đã khai.
    for (const [pt, url] of [
      ['PUT', `/api/don-vi/${donViId}/bao-cao-quy/${ky.quy[1]}`],
      ['PUT', `/api/tham-dinh/bao-cao-quy/${g.id}`],
      ['PATCH', `/api/tham-dinh/bao-cao-quy/${g.id}`],
      ['DELETE', `/api/tham-dinh/bao-cao-quy/${g.id}`],
    ] as const) {
      expect((await td.goi(pt, url, { body: { phienBan: g.phienBan } })).status, `${pt} ${url}`).toBe(404);
    }
    expect((await td.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: {} })).status).toBe(403);
  });
});

describe('Khóa lạc quan và hai lệnh cùng lúc (18.8 điểm 4)', () => {
  it('phienBan cũ → 409 CONFLICT ở cả ba lệnh của Phòng 2 và ở lưu, gửi của đơn vị; trạng thái không đổi', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const nhap = await dienDu(k, ky.quy[1], Q1);
    expect(tuChoi(await luuBaoCao(k, ky.quy[1], { phienBan: nhap.phienBan - 1, khoKhan: 'Bản cũ (mẫu)' }))[0]).toBe(409);
    expect(maLoi(await luuBaoCao(k, ky.quy[1], { phienBan: nhap.phienBan + 1 }))).toBe('CONFLICT');
    expect(maLoi(await guiBaoCao(k, ky.quy[1], nhap.phienBan - 1))).toBe('CONFLICT');
    const g = doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1], nhap.phienBan));
    expect(g.phienBan).toBe(nhap.phienBan + 1);
    for (const lenh of [xacNhanBaoCao, traLaiBaoCao] as const) {
      for (const pb of [g.phienBan - 1, g.phienBan + 1, 0]) expect(maLoi(await lenh(td, g.id!, pb)), `${lenh.name} ${pb}`).toBe('CONFLICT');
    }
    expect(await trangThaiCua(g.id!)).toBe('DA_GUI');
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, g.id!, g.phienBan));
    expect(maLoi(await huyXacNhanBaoCao(td, xn.id!, g.phienBan))).toBe('CONFLICT');
    expect(await trangThaiCua(g.id!)).toBe('DA_XAC_NHAN');
  });

  it('hai cán bộ cùng bấm (xác nhận và trả lại, hoặc cùng xác nhận): đúng một lệnh thành công, đúng một dòng nhật ký, trạng thái khớp lệnh thắng', async () => {
    datNgayNghiepVu('2027-04-05');
    const tk2 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau2', quyen: 'THAM_DINH', hoTen: 'Cán bộ thứ hai (mẫu)' });
    const td2 = await vao(bo.app, tk2.tenDangNhap, tk2.matKhau);
    for (let lan = 0; lan < 3; lan++) {
      const { k } = await donViMoi();
      const g = await dienVaGui(k, ky.quy[1], Q1);
      const kq = await Promise.all([xacNhanBaoCao(td, g.id!, g.phienBan), traLaiBaoCao(td2, g.id!, g.phienBan), xacNhanBaoCao(td2, g.id!, g.phienBan)]);
      expect(kq.map((r) => r.status).sort(), `lần ${lan}`).toEqual([200, 409, 409]);
      const thang = kq.findIndex((r) => r.status === 200);
      const mong = thang === 1 ? 'TRA_LAI' : 'DA_XAC_NHAN';
      expect(await trangThaiCua(g.id!)).toBe(mong);
      const nk = (await nhatKyCua(g.id!)).filter((n) => n.hanhDong !== 'bao_cao.gui');
      expect(nk).toHaveLength(1);
      expect(nk[0]!.hanhDong).toBe(mong === 'TRA_LAI' ? 'bao_cao.tra_lai' : 'bao_cao.xac_nhan');
      const dong = await bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: g.id! } });
      expect(dong.phienBan).toBe(g.phienBan + 1);
      // Không có trạng thái lai: xác nhận thì không có ý kiến trả lại, và ngược lại.
      expect([dong.xacNhanLuc !== null, dong.yKienTraLai !== null]).toEqual(mong === 'DA_XAC_NHAN' ? [true, false] : [false, true]);
    }
  });

  it('đơn vị bấm gửi hai lần cùng lúc, hoặc lưu hai lần cùng phienBan: một lệnh được nhận, không có hai dòng bao_cao.gui', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const nhap = await dienDu(k, ky.quy[1], Q1);
    const luu = await Promise.all([
      luuBaoCao(k, ky.quy[1], { phienBan: nhap.phienBan, khoKhan: 'Bản một (mẫu)' }),
      luuBaoCao(k, ky.quy[1], { phienBan: nhap.phienBan, khoKhan: 'Bản hai (mẫu)' }),
    ]);
    expect(luu.map((r) => r.status).sort()).toEqual([200, 409]);
    const sau = await layBaoCao(k, ky.quy[1]);
    expect(sau.phienBan).toBe(nhap.phienBan + 1);
    const gui = await Promise.all([guiBaoCao(k, ky.quy[1], sau.phienBan), guiBaoCao(k, ky.quy[1], sau.phienBan)]);
    expect(gui.map((r) => r.status).sort()).toEqual([200, 409]);
    expect((await nhatKyCua(sau.id!)).map((n) => n.hanhDong)).toEqual(['bao_cao.gui']);
    // Lần lưu đầu tiên của hai thẻ trình duyệt (chưa có bản ghi nào): không tạo hai báo cáo cho một đơn vị, một kỳ.
    const { k: k2, donViId } = await donViMoi();
    const d = await layBaoCao(k2, ky.quy[1]);
    const { thanLuu } = await import('./helpers/dot-3');
    const dau = await Promise.all([1, 2, 3].map(() => k2.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: thanLuu(d, { khoKhan: 'Lưu đầu (mẫu)' }) })));
    expect(dau.map((r) => r.status).sort()).toEqual([200, 409, 409]);
    expect(await bo.db.baoCaoKy.count({ where: { donViId, kyId: ky.quy[1] } })).toBe(1);
  });
});

describe('Chuỗi số tồn: không hủy xác nhận khi quý sau đã gửi (18.3.6)', () => {
  it('quý I đã xác nhận, quý II đã gửi → không hủy xác nhận được quý I và số liệu nền; phải trả lại từ quý sau ngược về trước', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const khac = await donViMoi();
    const q1 = await guiVaXacNhan(k, td, ky.quy[1], Q1);
    const q1Khac = await guiVaXacNhan(khac.k, td, ky.quy[1], Q1);
    const nen = doi<SoLieuNen>(await td.get(`/api/don-vi/${donViId}/so-lieu-nen`));
    const huyNen = (phienBan: number) => td.post(`/api/tham-dinh/so-lieu-nen/${nen.id}/huy-xac-nhan`, { phienBan, lyDo: 'Lý do hủy số liệu nền (mẫu)' });

    // Quý I đã xác nhận: số liệu nền không hủy xác nhận được.
    expect(tuChoi(await huyNen(nen.phienBan))).toEqual([
      409,
      'INVALID_STATE',
      'Không hủy xác nhận được vì báo cáo quý I/2027 của đơn vị đã được xác nhận dựa trên số này. Hủy xác nhận rồi trả lại báo cáo đó trước.',
    ]);

    datNgayNghiepVu('2027-07-05');
    if ((await bo.db.kyBaoCao.findUniqueOrThrow({ where: { id: ky.quy[2] } })).trangThai === 'CHUA_MO') doi(await moKy(qt, ky.quy[2]));
    const q2 = await dienVaGui(k, ky.quy[2], Q2);
    // Quý II đã gửi: quý I không hủy xác nhận được.
    expect(tuChoi(await huyXacNhanBaoCao(td, q1.id!, q1.phienBan))).toEqual([
      409,
      'INVALID_STATE',
      'Không hủy xác nhận được vì đơn vị đã gửi báo cáo quý II/2027 dựa trên số này. Trả lại báo cáo đó trước.',
    ]);
    // Quý II đã xác nhận: câu báo đổi theo.
    const q2Xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, q2.id!, q2.phienBan));
    expect(cauLoi(await huyXacNhanBaoCao(td, q1.id!, q1.phienBan))).toBe(
      'Không hủy xác nhận được vì báo cáo quý II/2027 của đơn vị đã được xác nhận dựa trên số này. Hủy xác nhận rồi trả lại báo cáo đó trước.',
    );
    expect(await trangThaiCua(q1.id!)).toBe('DA_XAC_NHAN');
    // Báo cáo của ĐƠN VỊ KHÁC không bị ràng theo: đơn vị kia chưa có quý II nên quý I của họ hủy được.
    expect(doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, q1Khac.id!, q1Khac.phienBan)).trangThai).toBe('DA_GUI');

    // Gỡ ngược: hủy xác nhận quý II (vẫn "đã gửi" nên quý I vẫn chưa hủy được) → trả lại quý II → hủy được quý I.
    const q2Huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, q2Xn.id!, q2Xn.phienBan));
    expect((await huyXacNhanBaoCao(td, q1.id!, q1.phienBan)).status).toBe(409);
    doi(await traLaiBaoCao(td, q2Huy.id!, q2Huy.phienBan));
    const q1Huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, q1.id!, q1.phienBan));
    expect(q1Huy.trangThai).toBe('DA_GUI');
    // Quý I chưa xác nhận lại: quý II (đang bị trả lại) không gửi lại được.
    const gui2 = await guiBaoCao(k, ky.quy[2]);
    expect([gui2.status, maLoi(gui2), cauLoi(gui2)]).toEqual([422, 'KIEM_TRA_KHONG_DAT', 'Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận.']);
    // Số liệu nền: quý I còn "đã gửi" thì vẫn chưa hủy được; trả lại quý I rồi mới hủy được.
    expect(cauLoi(await huyNen(nen.phienBan))).toBe('Không hủy xác nhận được vì đơn vị đã gửi báo cáo quý I/2027 dựa trên số này. Trả lại báo cáo đó trước.');
    datNgayNghiepVu('2027-07-05');
    doi(await traLaiBaoCao(td, q1Huy.id!, q1Huy.phienBan));
    const nenHuy = doi<SoLieuNen>(await huyNen(nen.phienBan));
    expect(nenHuy.trangThai).toBe('DA_GUI');
    // Số liệu nền chưa xác nhận lại: quý I không gửi lại được.
    const gui1 = await guiBaoCao(k, ky.quy[1]);
    expect([gui1.status, cauLoi(gui1)]).toEqual([422, 'Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.']);
  });
});

describe('Quy tắc hai người cho báo cáo của chính Ban Nội chính (18.3.6, đặc tả mục 3)', () => {
  it('thiếu cam kết → 400; họ tên người lập trùng họ tên người xác nhận (kể cả khác hoa thường, bỏ dấu, thừa dấu cách) → 409; cán bộ khác có cam kết → được, nhật ký ghi cam kết', async () => {
    datNgayNghiepVu('2027-04-05');
    const ban = await donViMoi({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.7' }, 'Cơ quan Mẫu của Ban');
    const HO_TEN_TD = 'Cán bộ Phòng 2 (mẫu)';
    const g = await dienVaGui(ban.k, ky.quy[1], { ...Q1, nguoiLapHoTen: 'Người lập khác (mẫu)' });
    expect(g.laDonViCuaBan).toBe(true);
    const url = `/api/tham-dinh/bao-cao-quy/${g.id}/xac-nhan`;
    // Thiếu cam kết, hoặc cam kết là false.
    for (const than of [{ phienBan: g.phienBan }, { phienBan: g.phienBan, camKetKhacNguoiNhap: false }]) {
      const res = await td.post(url, than);
      expect(tuChoi(res), JSON.stringify(than)).toEqual([400, 'VALIDATION_ERROR', CAU_HAI_NGUOI]);
      expect((res.body as { error: { details: { path: string }[] } }).error.details[0]!.path).toBe('camKetKhacNguoiNhap');
    }
    expect((await td.post(url, { phienBan: g.phienBan, camKetKhacNguoiNhap: 'true' })).status).toBe(400);
    expect(await trangThaiCua(g.id!)).toBe('DA_GUI');
    expect((await nhatKyCua(g.id!)).map((n) => n.hanhDong)).toEqual(['bao_cao.gui']);

    // Trả lại để đổi tên người lập thành chính người sẽ xác nhận, qua nhiều cách viết.
    let ht = doi<BaoCaoQuy>(await traLaiBaoCao(td, g.id!, g.phienBan));
    for (const ten of [HO_TEN_TD, 'CÁN BỘ PHÒNG 2 (MẪU)', 'can bo phong 2 (mau)', '  Cán   bộ  Phòng 2   (mẫu) ', 'Cán bộ\tPhòng 2 (mẫu)']) {
      doi(await luuBaoCao(ban.k, ky.quy[1], { nguoiLapHoTen: ten }));
      ht = doi<BaoCaoQuy>(await guiBaoCao(ban.k, ky.quy[1]));
      // Có cam kết cũng không qua: người lập và người xác nhận trùng tên.
      expect(tuChoi(await xacNhanBaoCao(td, ht.id!, ht.phienBan, true)), ten).toEqual([409, 'INVALID_STATE', CAU_HAI_NGUOI]);
      expect(await trangThaiCua(ht.id!)).toBe('DA_GUI');
      ht = doi<BaoCaoQuy>(await traLaiBaoCao(td, ht.id!, ht.phienBan));
    }
    // Cán bộ Phòng 2 khác (khác họ tên) xác nhận được, phải có cam kết.
    doi(await luuBaoCao(ban.k, ky.quy[1], { nguoiLapHoTen: HO_TEN_TD }));
    ht = doi<BaoCaoQuy>(await guiBaoCao(ban.k, ky.quy[1]));
    const tk3 = await taoTaiKhoan(bo.db, { tenDangNhap: 'bnc_thamdinh_mau3', quyen: 'THAM_DINH', hoTen: 'Cán bộ thứ ba (mẫu)' });
    const td3 = await vao(bo.app, tk3.tenDangNhap, tk3.matKhau);
    expect((await xacNhanBaoCao(td3, ht.id!, ht.phienBan)).status).toBe(400);
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td3, ht.id!, ht.phienBan, true));
    expect([xn.trangThai, xn.xacNhanBoiTen]).toEqual(['DA_XAC_NHAN', 'Cán bộ thứ ba (mẫu)']);
    const cuoi = (await nhatKyCua(g.id!)).at(-1)!;
    expect([cuoi.hanhDong, cuoi.tenDangNhap, cuoi.chiTiet.camKetKhacNguoiNhap]).toEqual(['bao_cao.xac_nhan', 'bnc_thamdinh_mau3', true]);
    // Trong nhật ký không có họ tên người lập (chữ đơn vị viết).
    expect(JSON.stringify(await nhatKyCua(g.id!))).not.toContain('Người lập');
  });

  it('đơn vị thường: không cần cam kết, trùng tên người lập cũng không bị chặn, nhật ký không có cờ cam kết', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const g = await dienVaGui(k, ky.quy[1], { ...Q1, nguoiLapHoTen: 'Cán bộ Phòng 2 (mẫu)' });
    expect(g.laDonViCuaBan).toBe(false);
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(td, g.id!, g.phienBan));
    expect(xn.trangThai).toBe('DA_XAC_NHAN');
    expect(Object.keys((await nhatKyCua(g.id!)).at(-1)!.chiTiet).sort()).toEqual(['ky', 'maDonVi', 'tenDonVi']);
    // Đơn vị có mục việc riêng khác IV.7 (ví dụ IV.12) cũng là đơn vị thường về quy tắc này.
    const mttq = await donViMoi({ loai: 'CO_QUAN_RIENG', mucViecRieng: 'IV.12' }, 'Cơ quan Mẫu không thuộc Ban');
    const g2 = await dienVaGui(mttq.k, ky.quy[1], Q1);
    expect(g2.laDonViCuaBan).toBe(false);
    expect((await xacNhanBaoCao(td, g2.id!, g2.phienBan)).status).toBe(200);
  });
});

describe('Hàng chờ của Phòng 2 (GET /api/tham-dinh/bao-cao-quy)', () => {
  it('mặc định chỉ báo cáo đã gửi, gửi trước đứng trước; lọc theo trạng thái, loại, từ khóa không dấu; không trả số liệu hay chữ đơn vị viết; đếm đúng', async () => {
    const bo2 = await dungUngDung();
    try {
      const dc = await dungDanCu(bo2);
      const ky2 = await khoiTaoDot3(bo2);
      const q = await vao(bo2.app, dc.quanTri.tenDangNhap, dc.quanTri.matKhau);
      const p2 = await vao(bo2.app, dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau);
      const l = await vao(bo2.app, dc.lanhDao.tenDangNhap, dc.lanhDao.matKhau);
      datNgayNghiepVu('2027-04-05');
      doi(await moKy(q, ky2.quy[1]));
      const tao = async (ten: string, tdn: string, loai: 'XA_PHUONG' | 'SO_NGANH') => {
        const tk = await taoDonViCoTaiKhoan(bo2.db, ten, tdn, { loai });
        await datNenDaXacNhan(bo2, ky2, tk.donViId!);
        return { tk, k: await vao(bo2.app, tk.tenDangNhap, tk.matKhau) };
      };
      const x1 = await tao('Xã Mẫu Hàng Chờ Đỏ', 'dux_hc1', 'XA_PHUONG');
      const x2 = await tao('Xã Mẫu Hàng Chờ Xanh', 'dux_hc2', 'XA_PHUONG');
      const s1 = await tao('Sở Mẫu Hàng Chờ', 'dux_hc3', 'SO_NGANH');
      const n1 = await tao('Xã Mẫu Đang Nháp', 'dux_hc4', 'XA_PHUONG');
      expect(doi<{ baoCaoQuy: number }>(await p2.get('/api/tham-dinh/dem')).baoCaoQuy).toBe(0);
      datNgayNghiepVu('2027-04-06');
      const g2 = await dienVaGui(x2.k, ky2.quy[1], { ...Q1, khoKhan: 'KHOKHAN-9c1d (mẫu)' });
      datNgayNghiepVu('2027-04-07');
      const gs = await dienVaGui(s1.k, ky2.quy[1], { ...Q1, deXuat: 'DEXUAT-4e2f (mẫu)' });
      datNgayNghiepVu('2027-04-08');
      const g1 = await dienVaGui(x1.k, ky2.quy[1], Q1);
      await dienDu(n1.k, ky2.quy[1], Q1);

      const goi = async (them = '') => {
        const res = await p2.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky2.quy[1]}${them}`);
        expect(res.status, them).toBe(200);
        return res.body as { data: BaoCaoChoXacNhan[]; meta: { page: number; pageSize: number; total: number } };
      };
      const macDinh = await goi();
      expect(macDinh.data.map((b) => [b.id, b.trangThai])).toEqual([[g2.id, 'DA_GUI'], [gs.id, 'DA_GUI'], [g1.id, 'DA_GUI']]);
      expect(macDinh.meta.total).toBe(3);
      // Đúng các trường của kiểu BaoCaoChoXacNhan (18.5): không có ô số, không có chữ của khó khăn, đề xuất, không có phienBan.
      expect(Object.keys(macDinh.data[0]!).sort()).toEqual(['coDeXuat', 'coKhoKhan', 'dauHieu', 'donVi', 'guiLuc', 'id', 'ky', 'ngayKy', 'soBaoCao', 'trangThai']);
      expect(macDinh.data.map((b) => [b.coKhoKhan, b.coDeXuat])).toEqual([[true, false], [false, true], [false, false]]);
      const tho = (await p2.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky2.quy[1]}`)).text;
      expect(tho).not.toMatch(/KHOKHAN-9c1d|DEXUAT-4e2f|nguoiLap|soLieu|giaTri/);
      // Lọc.
      expect((await goi('&loai=SO_NGANH')).data.map((b) => b.id)).toEqual([gs.id]);
      expect((await goi('&tuKhoa=hang%20cho%20do')).data.map((b) => b.id)).toEqual([g1.id]);
      expect((await goi('&tuKhoa=H%C3%A0ng%20Ch%E1%BB%9D')).data).toHaveLength(3);
      expect((await goi('&trangThai=NHAP')).data.map((b) => b.donVi.ten)).toEqual(['Xã Mẫu Đang Nháp']);
      expect((await goi('&trangThai=DA_XAC_NHAN')).data).toEqual([]);
      const trang2 = await goi('&pageSize=2&page=2');
      expect([trang2.data.map((b) => b.id), trang2.meta]).toEqual([[g1.id], { page: 2, pageSize: 2, total: 3 }]);
      // Lãnh đạo xem được hàng chờ (chỉ xem).
      expect((await l.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky2.quy[1]}`)).status).toBe(200);
      // Đếm: ba báo cáo đang chờ; xác nhận một thì còn hai; nháp không tính.
      expect(doi<{ baoCaoQuy: number }>(await p2.get('/api/tham-dinh/dem')).baoCaoQuy).toBe(3);
      doi(await xacNhanBaoCao(p2, g2.id!, g2.phienBan));
      expect(doi<{ baoCaoQuy: number }>(await p2.get('/api/tham-dinh/dem')).baoCaoQuy).toBe(2);
      expect((await goi('&trangThai=DA_XAC_NHAN')).data.map((b) => b.id)).toEqual([g2.id]);
      // Tham số sai → 400.
      for (const sai of ['&trangThai=KHAC', '&coDauHieu=1', '&loai=XA', '&page=0', '&pageSize=1000', '&them=1', '&kyId=2']) {
        expect((await p2.get(`/api/tham-dinh/bao-cao-quy?kyId=${ky2.quy[1]}${sai}`)).status, sai).toBe(400);
      }
      for (const sai of ['kyId=abc', 'kyId=0', 'kyId=-1', 'kyId=1.5', '']) expect((await p2.get(`/api/tham-dinh/bao-cao-quy?${sai}`)).status, sai).toBe(400);
      expect((await p2.get('/api/tham-dinh/bao-cao-quy?kyId=999999')).status).toBe(404);
    } finally {
      veNgayThat();
      await bo2.dong();
    }
  });
});

describe('Lý do hủy xác nhận được lưu và trả về cho đơn vị, người của Ban (18.13; ghi chú INFO-29 của đợt 2)', () => {
  const NHAN = /LYDOHUY-[a-z]+-\d/;
  /** Lý do có trong DTO, có ngày giờ, không kèm ai đã hủy. */
  const kiemDto = (h: unknown, lyDo: string) => {
    expect(h).toEqual({ lyDo, luc: expect.stringMatching(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/) });
  };

  it('báo cáo quý: lưu, đơn vị và người của Ban thấy; xác nhận lại vẫn giữ; lần hủy sau thay lần trước; không có trong nhật ký', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi();
    const xn = await guiVaXacNhan(k, td, ky.quy[1], Q1);
    expect(xn.huyXacNhan).toBeNull();
    const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, xn.id!, xn.phienBan, '  LYDOHUY-baocao-1: xác nhận nhầm (mẫu)  '));
    kiemDto(huy.huyXacNhan, 'LYDOHUY-baocao-1: xác nhận nhầm (mẫu)');
    const res = await k.get(`/api/bao-cao-quy/cua-toi/${ky.quy[1]}`);
    kiemDto(doi<BaoCaoQuy>(res).huyXacNhan, 'LYDOHUY-baocao-1: xác nhận nhầm (mẫu)');
    // Đơn vị không được biết ai hủy.
    expect(res.text).not.toMatch(/huyXacNhanBoi|bnc_thamdinh|Cán bộ Phòng 2/);
    kiemDto((await xemBaoCao(ld, donViId, ky.quy[1])).huyXacNhan, 'LYDOHUY-baocao-1: xác nhận nhầm (mẫu)');
    const dong = await bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: xn.id! } });
    expect([dong.lyDoHuyXacNhan, dong.huyXacNhanBoiId, dong.huyXacNhanLuc !== null]).toEqual(['LYDOHUY-baocao-1: xác nhận nhầm (mẫu)', danCu.thamDinh.id, true]);
    // Xác nhận lại: vẫn còn (lần hủy gần nhất).
    const xn2 = doi<BaoCaoQuy>(await xacNhanBaoCao(td, huy.id!, huy.phienBan));
    kiemDto(xn2.huyXacNhan, 'LYDOHUY-baocao-1: xác nhận nhầm (mẫu)');
    // Hủy lần hai: thay.
    const huy2 = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, xn2.id!, xn2.phienBan, 'LYDOHUY-baocao-2 (mẫu)'));
    kiemDto(huy2.huyXacNhan, 'LYDOHUY-baocao-2 (mẫu)');
    // Trả lại rồi gửi lại: lý do hủy vẫn còn (chỉ ý kiến trả lại bị xóa).
    doi(await traLaiBaoCao(td, huy2.id!, huy2.phienBan));
    kiemDto(doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1])).huyXacNhan, 'LYDOHUY-baocao-2 (mẫu)');
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(NHAN);
  });

  it('số liệu nền: lưu, đơn vị và người của Ban thấy; xác nhận lại vẫn giữ; không có trong nhật ký', async () => {
    const { k, donViId } = await donViMoi();
    const nen = doi<SoLieuNen>(await td.get(`/api/don-vi/${donViId}/so-lieu-nen`));
    expect([nen.trangThai, nen.huyXacNhan]).toEqual(['DA_XAC_NHAN', null]);
    const huy = doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${nen.id}/huy-xac-nhan`, { phienBan: nen.phienBan, lyDo: 'LYDOHUY-nen-1 (mẫu)' }));
    expect(huy.trangThai).toBe('DA_GUI');
    kiemDto(huy.huyXacNhan, 'LYDOHUY-nen-1 (mẫu)');
    const res = await k.get('/api/so-lieu-nen/cua-toi');
    kiemDto(doi<SoLieuNen>(res).huyXacNhan, 'LYDOHUY-nen-1 (mẫu)');
    expect(res.text).not.toMatch(/huyXacNhanBoi|bnc_thamdinh|Cán bộ Phòng 2/);
    kiemDto(doi<SoLieuNen>(await ld.get(`/api/don-vi/${donViId}/so-lieu-nen`)).huyXacNhan, 'LYDOHUY-nen-1 (mẫu)');
    const xn = doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${nen.id}/xac-nhan`, { phienBan: huy.phienBan }));
    kiemDto(xn.huyXacNhan, 'LYDOHUY-nen-1 (mẫu)');
    const huy2 = doi<SoLieuNen>(await td.post(`/api/tham-dinh/so-lieu-nen/${nen.id}/huy-xac-nhan`, { phienBan: xn.phienBan, lyDo: 'LYDOHUY-nen-2 (mẫu)' }));
    kiemDto(huy2.huyXacNhan, 'LYDOHUY-nen-2 (mẫu)');
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(NHAN);
  });

  it('việc có thời hạn: lưu, đơn vị và người của Ban thấy; xác nhận lại vẫn giữ; không có trong nhật ký', async () => {
    const { k, donViId } = await donViMoi();
    const nv = await idNhiemVu(bo.db, 'CHUNG-01');
    doi(await taiTep(k, nv), 201);
    const gui = doi<ViecChiTiet>(await guiHoanThanh(k, nv, homNay(), { lyDoCham: 'Lý do chậm (mẫu)' }));
    const xn = doi<ViecChiTiet>(await xacNhanViec(td, gui.id!, { phienBan: gui.phienBan }));
    expect(xn.huyXacNhan).toBeNull();
    const huy = doi<ViecChiTiet>(await huyXacNhanViec(td, xn.id!, xn.phienBan, 'LYDOHUY-viec-1 (mẫu)'));
    kiemDto(huy.huyXacNhan, 'LYDOHUY-viec-1 (mẫu)');
    const res = await k.get(`/api/viec-cua-toi/${nv}`);
    kiemDto(doi<ViecChiTiet>(res).huyXacNhan, 'LYDOHUY-viec-1 (mẫu)');
    expect(res.text).not.toMatch(/huyXacNhanBoi|bnc_thamdinh|Cán bộ Phòng 2/);
    kiemDto(doi<ViecChiTiet>(await ld.get(`/api/don-vi/${donViId}/viec/${nv}`)).huyXacNhan, 'LYDOHUY-viec-1 (mẫu)');
    const xn2 = doi<ViecChiTiet>(await xacNhanViec(td, huy.id!, { phienBan: huy.phienBan }));
    kiemDto(xn2.huyXacNhan, 'LYDOHUY-viec-1 (mẫu)');
    const huy2 = doi<ViecChiTiet>(await huyXacNhanViec(td, xn2.id!, xn2.phienBan, 'LYDOHUY-viec-2 (mẫu)'));
    kiemDto(huy2.huyXacNhan, 'LYDOHUY-viec-2 (mẫu)');
    const dong = await bo.db.viecDonVi.findUniqueOrThrow({ where: { id: xn.id! } });
    expect([dong.lyDoHuyXacNhan, dong.huyXacNhanBoiId]).toEqual(['LYDOHUY-viec-2 (mẫu)', danCu.thamDinh.id]);
    // Đơn vị khác không đọc được việc này (và lý do hủy của nó).
    const khac = await donViMoi();
    expect(doi<ViecChiTiet>(await khac.k.get(`/api/viec-cua-toi/${nv}`)).huyXacNhan).toBeNull();
    // Nhật ký (CSDL và API của quản trị) có dòng hủy xác nhận nhưng không có nội dung lý do.
    expect(JSON.stringify(await bo.db.nhatKy.findMany())).not.toMatch(NHAN);
    let api = '';
    for (let page = 1; ; page++) {
      const r = await qt.get(`/api/quan-tri/nhat-ky?pageSize=100&page=${page}`);
      api += r.text;
      if ((r.body.data as unknown[]).length < 100) break;
    }
    for (const hd of ['viec.huy_xac_nhan', 'so_lieu_nen.huy_xac_nhan', 'bao_cao.huy_xac_nhan']) expect(api, hd).toContain(hd);
    expect(api).not.toMatch(NHAN);
  });
});
