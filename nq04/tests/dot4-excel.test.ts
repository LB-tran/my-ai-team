// Đợt 4: nhập danh mục từ Excel (đơn vị) và xuất danh mục ra Excel (Ban). ARCHITECTURE.md mục 19.3.9, 19.3.10, 19.8 điểm 5,
// 19.12.3, 19.12.4; đặc tả mục 7, 12.
// Điều phải giữ: tệp tải lên là dữ liệu không đáng tin (ô công thức chỉ là chữ, tệp hỏng hay tệp nén phồng bị từ chối, một tệp nhỏ
// không được làm máy chủ đứng hay làm CSDL phình); tệp xuất không có công thức, mỗi mục một dòng, tổng bằng số đếm.
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import writeXlsxFile from 'write-excel-file/node';
import type { KetQuaLuuTaiSan, TaiSanChiTiet, XemTruocTaiSan } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import { taoDonVi } from './helpers/du-lieu';
import {
  boMuc,
  datKhongCo,
  demToanTinh,
  docXlsx,
  dungDanCu4,
  GOC,
  layCuaToi,
  layMuc,
  taiTepTaiSan,
  taoDonViThu,
  taoMucOk,
  taoMucXong,
  tepTaiSan,
  thucHienLo,
  TIEU_DE_TAI_SAN,
  xemTruocOk,
  xuatDanhMuc,
} from './helpers/dot-4';
import type { DanCu4, DongTaiSan, DonViThu } from './helpers/dot-4';
import { taoXlsxTho, xmlTrangTinh } from './helpers/excel';
import { cauLoi, KIEU_XLSX, maLoi } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';
import { ghiZip } from './helpers/zip';

const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const DU_AN = 'Dự án, công trình tồn đọng';
const NHA_DAT = 'Nhà, đất dôi dư';
const CAU_HONG = 'Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.';
const CAU_DU_5000 = 'Đơn vị đã có 5.000 mục, là mức tối đa. Báo Phòng 2 nếu cần khai thêm.';

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];

let bo: BoThu;
let dc: DanCu4;
let td: Khach;
let stt = 0;
const xaMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Xã Mẫu E${++stt}`, `dux_e${stt}`);
const soMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Sở Mẫu E${++stt}`, `so_e${stt}`, 'SO_NGANH');
const soLo = (): Promise<number> => bo.db.loNhap.count();
const soMuc = (donViId: number): Promise<number> => bo.db.mucTaiSan.count({ where: { donViId } });

/** Tệp dùng một chuỗi dùng chung cho mọi ô dữ liệu: tệp rất nhỏ nhưng nội dung đọc ra rất lớn. */
function tepChuoiChung(soDong: number, chuoi: string): Buffer {
  const dong = Array.from({ length: soDong }, (_, i) => `<row r="${i + 2}">${'<c t="s"><v>0</v></c>'.repeat(7)}</row>`).join('');
  return taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN], dong), {
    tenTrang: 'Danh mục',
    mucThem: [{ ten: 'xl/sharedStrings.xml', noiDung: `${DAU}<sst ${NS}><si><t>${chuoi}</t></si></sst>` }],
  });
}

/** Chèn thẳng `n` mục nhà, đất vào CSDL cho một đơn vị (để thử trần và thử tải), mã bắt đầu bằng `dauMa`. */
async function chenMuc(dv: DonViThu, n: number, dauMa: string, loai: 'NHA_DAT' | 'DU_AN' = 'NHA_DAT'): Promise<number[]> {
  const luc = new Date();
  const ids: number[] = [];
  for (let j = 0; j < n; j += 250) {
    const tao = await bo.db.mucTaiSan.createManyAndReturn({
      data: Array.from({ length: Math.min(250, n - j) }, (_, i) => ({
        ma: `${dauMa}${String(j + i).padStart(6, '0')}`,
        loai,
        ten: `Lô Mẫu chèn ${dauMa} ${j + i}`,
        tenSoSanh: `lo mau chen ${dauMa.toLowerCase()} ${j + i}`,
        donViId: dv.donViId,
        hienTrang: 'Bỏ trống (mẫu).',
        phuongAn: 'CHUA_CO' as const,
        tinhTrang: 'CHUA_CO_PHUONG_AN' as const,
        phienBan: 1,
        taoBoiId: dv.id,
        taoLuc: luc,
        capNhatLuc: luc,
      })),
      select: { id: true },
    });
    ids.push(...tao.map((t) => t.id));
  }
  return ids;
}

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  td = dc.thamDinh.k;
});
afterAll(async () => {
  await bo.dong();
});

describe('tệp mẫu (mục 19.3.9)', () => {
  it('tệp mẫu của xã và của sở: đúng trang, đúng cột, hai dòng ví dụ, mọi ô là chuỗi, không công thức; sở có thêm trang "Xã, phường"', async () => {
    const xa = await xaMoi();
    const s = await soMoi();
    for (const [dv, laXa] of [[xa, true], [s, false]] as const) {
      const res = await dv.k.get(`${GOC}/tep-mau`, { nhiPhan: true });
      expect(res.status).toBe(200);
      expect(res.headers['content-type']).toBe(KIEU_XLSX);
      expect(res.headers['content-disposition']).toBe('attachment; filename="mau-danh-muc-du-an-nha-dat.xlsx"');
      expect(res.headers['cache-control']).toBe('no-store');
      expect(res.headers['x-content-type-options']).toBe('nosniff');
      const tep = docXlsx(res.body as Buffer);
      expect([...tep.trang.keys()]).toEqual(laXa ? ['Danh mục', 'Hướng dẫn'] : ['Danh mục', 'Hướng dẫn', 'Xã, phường']);
      expect([...tep.kieuO]).toEqual(['s']);
      expect(tep.coCongThuc).toBe(false);
      const danhMuc = tep.trang.get('Danh mục')!;
      expect(danhMuc[0]).toEqual(TIEU_DE_TAI_SAN);
      expect(danhMuc).toHaveLength(3);
      expect(danhMuc.slice(1).every((d) => d[1]!.includes('(ví dụ, xóa dòng này)'))).toBe(true);
      if (!laXa) {
        const tenXa = tep.trang.get('Xã, phường')!.slice(1).map((d) => d[0]);
        // Đơn vị thật chỉ thấy xã, phường thật; sắp theo tên.
        expect(tenXa).toEqual(expect.arrayContaining(['Xã Mẫu A', 'Xã Mẫu B', 'Xã Mẫu C']));
        const that = (await bo.db.donVi.findMany({ where: { loai: 'XA_PHUONG', laMau: false }, select: { ten: true } })).map((d) => d.ten);
        expect([...tenXa].sort()).toEqual([...that].sort());
      }
      // Tệp không chứa tên đăng nhập hay đường dẫn của máy chủ.
      expect(tep.xml).not.toMatch(/dux_|so_e|\/home\/|node_modules/);
      // Tải nguyên tệp mẫu lên: hai dòng ví dụ bị bỏ qua, không có gì để thêm.
      const xt = doi<XemTruocTaiSan>(await taiTepTaiSan(dv.k, res.body as Buffer), 201);
      expect(xt.dem).toEqual({ tongDong: 2, seTao: 0, loi: 0, coTheTrung: 0, boQua: 2 });
      expect(loi(await thucHienLo(dv.k, xt.id))).toEqual([409, 'INVALID_STATE', 'Tệp không có mục nào để thêm.']);
      expect(await soMuc(dv.donViId)).toBe(0);
    }
  });

  it('đơn vị mẫu chỉ thấy xã, phường mẫu trong tệp mẫu và trong danh sách địa bàn; đơn vị thật không thấy xã mẫu (mục 19.12.3)', async () => {
    const xaMau = await taoDonVi(bo.db, { ten: 'Xã Mẫu Minh Họa E', loai: 'XA_PHUONG', laMau: true });
    const soMau = await taoDonViThu(bo, 'Sở Mẫu Minh Họa E', 'so_minhhoae', 'SO_NGANH', true);
    const s = await soMoi();
    const tenXa = async (k: Khach): Promise<(string | null)[]> =>
      docXlsx((await k.get(`${GOC}/tep-mau`, { nhiPhan: true })).body as Buffer).trang.get('Xã, phường')!.slice(1).map((d) => d[0]!);
    expect(await tenXa(soMau.k)).toEqual(['Xã Mẫu Minh Họa E']);
    expect(await tenXa(s.k)).not.toContain('Xã Mẫu Minh Họa E');
    expect(doi<{ id: number }[]>(await soMau.k.get('/api/dia-ban')).map((d) => d.id)).toEqual([xaMau.id]);
    expect(doi<{ id: number }[]>(await s.k.get('/api/dia-ban')).map((d) => d.id)).not.toContain(xaMau.id);
    // Đơn vị thật chọn xã mẫu, đơn vị mẫu chọn xã thật: 400, qua biểu lẫn qua Excel.
    expect((await s.k.post(GOC, { loai: 'NHA_DAT', ten: 'Kho Mẫu trộn', hienTrang: 'Mẫu.', phuongAn: 'CHUA_CO', diaBanIds: [xaMau.id] })).status).toBe(400);
    expect((await soMau.k.post(GOC, { loai: 'NHA_DAT', ten: 'Kho Mẫu trộn', hienTrang: 'Mẫu.', phuongAn: 'CHUA_CO', diaBanIds: [dc.xaA.donViId] })).status).toBe(400);
    const xt = await xemTruocOk(s.k, [{ ten: 'Kho Mẫu trộn', diaBan: 'Xã Mẫu Minh Họa E' }]);
    expect([xt.dem.loi, xt.dong[0]!.trangThai]).toEqual([1, 'LOI']);
    const xtMau = await xemTruocOk(soMau.k, [{ ten: 'Kho Mẫu trộn', diaBan: 'Xã Mẫu A' }]);
    expect([xtMau.dem.loi, xtMau.dong[0]!.trangThai]).toEqual([1, 'LOI']);
    // Dọn dữ liệu mẫu của phép thử này để các phép thử xuất bên dưới tự quyết định có dòng "Số liệu minh họa" hay không.
    await bo.db.loNhap.deleteMany({ where: { donViId: soMau.donViId } });
    await bo.db.phienDangNhap.deleteMany({ where: { taiKhoanId: soMau.id } });
    await bo.db.taiKhoan.delete({ where: { id: soMau.id } });
    await bo.db.donVi.deleteMany({ where: { id: { in: [xaMau.id, soMau.donViId] } } });
  });
});

describe('nhập từ Excel: xem trước rồi thực hiện (mục 19.3.9)', () => {
  it('tệp tốt: xem trước không ghi gì; thực hiện tạo đúng các mục trong một lần, lịch sử ghi "Nhập từ Excel", nhật ký chỉ có số lượng; thực hiện lần hai bị từ chối', async () => {
    const s = await soMoi();
    doi(await datKhongCo(s.k, 'NHA_DAT'));
    doi(await datKhongCo(s.k, 'DU_AN'));
    const dong: DongTaiSan[] = [
      { loai: NHA_DAT, ten: 'Trụ sở cũ Mẫu E nhập', diaBan: 'Xã Mẫu B', hienTrang: 'Bỏ trống (mẫu).', phuongAn: 'Chưa có phương án' },
      { loai: ' dự án, công trình tồn đọng ', ten: 'Đường Mẫu E nhập', diaBan: 'xã mẫu a ;  Xã Mẫu C', hienTrang: 'Dừng thi công\ndo thiếu vốn (mẫu).', phuongAn: 'ĐIỀU CHUYỂN', hanXuLy: '31/12/2027' },
      { loai: DU_AN, ten: 'Cầu Mẫu E nhập', diaBan: 'Xã Mẫu C', phuongAn: 'Phương án khác', phuongAnKhac: 'Kêu gọi đầu tư (mẫu)', hanXuLy: '01/02/2028' },
    ];
    const truoc = { muc: await bo.db.mucTaiSan.count(), nhatKy: await bo.db.nhatKy.count() };
    const xt = await xemTruocOk(s.k, dong);
    expect(xt.dem).toEqual({ tongDong: 3, seTao: 3, loi: 0, coTheTrung: 0, boQua: 0 });
    expect(xt.dong.map((d) => [d.soDong, d.trangThai, d.loi])).toEqual([[2, 'SE_TAO', []], [3, 'SE_TAO', []], [4, 'SE_TAO', []]]);
    expect([xt.trangThai, xt.vuotSoMuc, xt.tenTep]).toEqual(['CHO_XAC_NHAN', null, 'danh-muc-mau.xlsx']);
    // Xem trước không tạo mục, không bỏ dấu "không có", không ghi nhật ký.
    expect(await bo.db.mucTaiSan.count()).toBe(truoc.muc);
    expect(await bo.db.khaiKhongCo.count({ where: { donViId: s.donViId } })).toBe(2);
    expect(await bo.db.nhatKy.count()).toBe(truoc.nhatKy);
    expect(doi<XemTruocTaiSan>(await s.k.get(`${GOC}/nhap/${xt.id}`))).toEqual(xt);

    expect(doi<{ daThem: number }>(await thucHienLo(s.k, xt.id))).toEqual({ daThem: 3 });
    const cuaToi = await layCuaToi(s.k);
    expect([cuaToi.nhaDat.tinhTrangKhai, cuaToi.duAn.tinhTrangKhai]).toEqual(['CO_MUC', 'CO_MUC']);
    expect(await bo.db.khaiKhongCo.count({ where: { donViId: s.donViId } })).toBe(0);
    const ct: TaiSanChiTiet[] = [];
    for (const m of [...cuaToi.nhaDat.muc, ...cuaToi.duAn.muc]) ct.push(await layMuc(s.k, m.id));
    expect(ct.map((m) => [m.loai, m.ten, m.diaBan.map((d) => d.ten), m.hienTrang, m.phuongAn, m.phuongAnKhac, m.hanXuLy, m.tinhTrang])).toEqual([
      ['NHA_DAT', 'Trụ sở cũ Mẫu E nhập', ['Xã Mẫu B'], 'Bỏ trống (mẫu).', 'CHUA_CO', null, null, 'CHUA_CO_PHUONG_AN'],
      ['DU_AN', 'Đường Mẫu E nhập', ['Xã Mẫu A', 'Xã Mẫu C'], 'Dừng thi công\ndo thiếu vốn (mẫu).', 'DIEU_CHUYEN', null, '2027-12-31', 'DA_CO_PHUONG_AN'],
      ['DU_AN', 'Cầu Mẫu E nhập', ['Xã Mẫu C'], 'Bỏ trống (mẫu).', 'KHAC', 'Kêu gọi đầu tư (mẫu)', '2028-02-01', 'DA_CO_PHUONG_AN'],
    ]);
    for (const m of ct) {
      expect(m.lichSu.map((l) => [l.hanhDong, l.nguoi, l.ghiChu])).toEqual([['TAO', s.tenDonVi, 'Nhập từ Excel']]);
      expect(m.donVi.id).toBe(s.donViId);
    }
    // Mã liền nhau theo từng loại.
    const soMa = ct.filter((m) => m.loai === 'DU_AN').map((m) => Number(m.ma.slice(3)));
    expect(soMa[1]).toBe(soMa[0]! + 1);
    // Nhật ký: một dòng, chi tiết chỉ có mã đơn vị và số mục, không tên mục, không tên tệp.
    const nk = await bo.db.nhatKy.findMany({ where: { id: { gt: 0 }, hanhDong: 'tai_san.nhap_excel', taiKhoanId: s.id } });
    expect(nk).toHaveLength(1);
    expect(nk[0]!.doiTuong).toBe(`lo_nhap:${xt.id}`);
    expect(nk[0]!.chiTiet).toEqual({ maDonVi: s.donViId, soMuc: 3 });
    // Thực hiện lần hai, hủy sau khi đã thực hiện: 409, không thêm gì.
    expect(loi(await thucHienLo(s.k, xt.id))).toEqual([409, 'INVALID_STATE', 'Các mục trong tệp này đã được thêm rồi.']);
    expect(loi(await s.k.goi('DELETE', `${GOC}/nhap/${xt.id}`))).toEqual([409, 'INVALID_STATE', 'Các mục trong tệp này đã được thêm, không hủy được nữa.']);
    expect(await soMuc(s.donViId)).toBe(3);
    expect(doi<XemTruocTaiSan>(await s.k.get(`${GOC}/nhap/${xt.id}`)).trangThai).toBe('DA_THUC_HIEN');
  });

  it('hai lệnh thực hiện cùng lúc trên một lô: đúng một lệnh thành, các mục chỉ được thêm một lần', async () => {
    const xa = await xaMoi();
    const xt = await xemTruocOk(xa.k, [{ ten: 'Ao cá Mẫu E đồng thời 1' }, { ten: 'Nghĩa trang cũ Mẫu E đồng thời 2' }]);
    const hai = await Promise.all([thucHienLo(xa.k, xt.id), thucHienLo(xa.k.banSao(), xt.id)]);
    expect(hai.map((r) => r.status).sort()).toEqual([200, 409]);
    expect(await soMuc(xa.donViId)).toBe(2);
    expect(await bo.db.nhatKy.count({ where: { hanhDong: 'tai_san.nhap_excel', taiKhoanId: xa.id } })).toBe(1);
  });

  it('dòng sai: nêu đúng dòng, cột, lý do; còn dòng lỗi thì không thực hiện được và không mục nào được thêm', async () => {
    const xa = await xaMoi();
    const dong: DongTaiSan[] = [
      { ten: 'Dòng tốt Mẫu E' },
      { loai: 'Đất công' },
      { ten: null },
      { hienTrang: null },
      { phuongAn: 'Bán' },
      { phuongAn: 'Điều chuyển' },
      { phuongAn: 'Điều chuyển', hanXuLy: '31/02/2027' },
      { phuongAn: 'Phương án khác', hanXuLy: '31/12/2027' },
      { phuongAn: 'Chưa có phương án', hanXuLy: '31/12/2027' },
      { diaBan: 'Xã Mẫu B' },
      { ten: 'M'.repeat(301) },
      { hienTrang: 'm'.repeat(1001) },
    ];
    const xt = await xemTruocOk(xa.k, dong);
    expect(xt.dem).toMatchObject({ tongDong: 12, seTao: 1, loi: 11, boQua: 0 });
    expect(xt.dong.map((d) => [d.soDong, d.trangThai, d.loi.map((l) => l.cot)])).toEqual([
      [2, 'SE_TAO', []],
      [3, 'LOI', ['Loại']],
      [4, 'LOI', ['Tên']],
      [5, 'LOI', ['Hiện trạng, nguyên nhân']],
      [6, 'LOI', ['Phương án xử lý']],
      [7, 'LOI', ['Hạn xử lý xong']],
      [8, 'LOI', ['Hạn xử lý xong']],
      [9, 'LOI', ['Phương án khác (ghi rõ)']],
      [10, 'LOI', ['Hạn xử lý xong']],
      [11, 'LOI', ['Địa bàn (xã, phường)']],
      [12, 'LOI', ['Tên']],
      [13, 'LOI', ['Hiện trạng, nguyên nhân']],
    ]);
    // Câu báo nêu đủ dòng, cột (đúng dạng ví dụ của mục 19.3.9).
    expect(xt.dong[6]!.loi[0]!.thongBao).toBe('Dòng 8, cột Hạn xử lý xong: ngày 31/02/2027 không có.');
    for (const d of xt.dong) for (const l of d.loi) expect(l.thongBao.startsWith(`Dòng ${d.soDong}, cột ${l.cot}:`), l.thongBao).toBe(true);
    // Ô quá dài không được chép lại cả khối trong phản hồi.
    expect(JSON.stringify(xt).length).toBeLessThan(20_000);
    expect(loi(await thucHienLo(xa.k, xt.id))).toEqual([409, 'INVALID_STATE', 'Tệp còn 11 dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.']);
    expect(await soMuc(xa.donViId)).toBe(0);
  });

  it('ô bắt đầu bằng =, +, -, @ và thẻ HTML chỉ là chữ; ô công thức thật chỉ lấy giá trị đã lưu, không tính; ký tự vô hình bị bỏ', async () => {
    const xa = await xaMoi();
    const ten = ['=HYPERLINK("http://trang-la.example","bấm")', "=cmd|' /C calc'!A0", '+1+1 Mẫu', '-2+3 Mẫu', '@SUM(1+1) Mẫu', '<script>alert(1)</script> Mẫu', '=1+1'];
    const oChu = (dc2: string, chu: string): string => `<c r="${dc2}" t="inlineStr"><is><t>${chu}</t></is></c>`;
    // Dòng 20: ô Tên là công thức thật có giá trị đã lưu "Kết quả đã lưu Mẫu"; ô Hiện trạng là công thức không có giá trị lưu.
    const congThuc = `<row r="20">${oChu('A20', NHA_DAT)}<c r="B20" t="str"><f>CONCATENATE("a","b")</f><v>Kết quả đã lưu Mẫu</v></c><c r="D20" t="str"><f>NOW()</f><v>Hiện trạng đã lưu (mẫu)</v></c>${oChu('E20', 'Chưa có phương án')}</row>`;
    const voHinh = `<row r="21">${oChu('A21', NHA_DAT)}${oChu('B21', 'Bãi\u200B xe\u202E Mẫu\u00AD E')}${oChu('D21', 'Mẫu.')}${oChu('E21', 'Chưa có phương án')}</row>`;
    const tep = taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN, ...ten.map((t) => [NHA_DAT, t, null, 'Bỏ trống (mẫu).', 'Chưa có phương án', null, null])], congThuc + voHinh), { tenTrang: 'Danh mục' });
    const xt = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, tep), 201);
    expect(xt.dem).toMatchObject({ seTao: 9, loi: 0 });
    expect(xt.dong.map((d) => d.ten)).toEqual([...ten, 'Kết quả đã lưu Mẫu', 'Bãi xe Mẫu E']);
    doi(await thucHienLo(xa.k, xt.id));
    const luu = (await bo.db.mucTaiSan.findMany({ where: { donViId: xa.donViId }, orderBy: { id: 'asc' }, select: { ten: true, hienTrang: true } }));
    expect(luu.map((m) => m.ten)).toEqual([...ten, 'Kết quả đã lưu Mẫu', 'Bãi xe Mẫu E']);
    expect(luu[7]!.hienTrang).toBe('Hiện trạng đã lưu (mẫu)');
    // Xuất ra: vẫn là chuỗi nguyên văn, không ô nào thành công thức.
    const { tep: ra, dong } = await xuatDanhMuc(td, `donViId=${xa.donViId}`);
    expect(ra.coCongThuc).toBe(false);
    expect([...ra.kieuO]).toEqual(['s']);
    expect(dong.slice(1).map((d) => d[2])).toEqual([...ten, 'Kết quả đã lưu Mẫu', 'Bãi xe Mẫu E']);
  });

  it('ô ngày thật của Excel ở cột hạn: đọc đúng ngày, không lệch một ngày vì múi giờ', async () => {
    const xa = await xaMoi();
    const chu = (value: string) => ({ value, type: String });
    const tep = await writeXlsxFile([
      {
        sheet: 'Danh mục',
        data: [
          TIEU_DE_TAI_SAN.map(chu),
          [chu(NHA_DAT), chu('Kho lương thực cũ Mẫu E ngày 1'), null, chu('Bỏ trống (mẫu).'), chu('Điều chuyển'), null, { value: new Date(Date.UTC(2027, 11, 31)), type: Date, format: 'dd/mm/yyyy' }],
          [chu(NHA_DAT), chu('Kho lương thực cũ Mẫu E ngày 2'), null, chu('Bỏ trống (mẫu).'), chu('Điều chuyển'), null, { value: new Date(Date.UTC(2028, 0, 1)), type: Date, format: 'dd/mm/yyyy' }],
        ],
      },
    ]).toBuffer();
    const xt = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, tep), 201);
    expect(xt.dong.map((d) => [d.trangThai, d.hanXuLy])).toEqual([['SE_TAO', '31/12/2027'], ['SE_TAO', '01/01/2028']]);
    doi(await thucHienLo(xa.k, xt.id));
    const han = (await bo.db.mucTaiSan.findMany({ where: { donViId: xa.donViId }, orderBy: { id: 'asc' }, select: { hanXuLy: true } })).map((m) => m.hanXuLy);
    expect(han).toEqual(['2027-12-31', '2028-01-01']);
  });

  it('có thể trùng: nhắc về dòng khác của tệp và mục đã khai của chính đơn vị, không chặn việc thêm', async () => {
    const xa = await xaMoi();
    const daCo = await taoMucOk(xa.k, { ten: 'Sân bóng cũ Mẫu E trùng' });
    const xt = await xemTruocOk(xa.k, [{ ten: 'Sân bóng cũ Mẫu E trùng' }, { ten: 'SAN BONG CU MAU E TRUNG' }, { ten: 'Bể nước Mẫu E riêng' }]);
    expect(xt.dem).toMatchObject({ seTao: 3, loi: 0, coTheTrung: 2 });
    expect(xt.dong.map((d) => [...d.coTheTrung].sort())).toEqual([[`dòng 3 của tệp`, `mục ${daCo.ma}`].sort(), [`dòng 2 của tệp`, `mục ${daCo.ma}`].sort(), []]);
    expect(doi<{ daThem: number }>(await thucHienLo(xa.k, xt.id))).toEqual({ daThem: 3 });
  });

  it('lô đã hủy, lô bị thay bằng lần tải mới, lô quá 30 phút: không thực hiện được; hủy hai lần không lỗi', async () => {
    const xa = await xaMoi();
    const lo1 = await xemTruocOk(xa.k, [{ ten: 'Trạm điện cũ Mẫu E lô 1' }]);
    const lo2 = await xemTruocOk(xa.k, [{ ten: 'Trạm điện cũ Mẫu E lô 2' }]);
    // Tải tệp mới là bỏ bản xem trước cũ.
    expect(loi(await thucHienLo(xa.k, lo1.id))).toEqual([409, 'INVALID_STATE', 'Lần nhập này đã bị hủy. Tải tệp lên lại.']);
    expect((await xa.k.goi('DELETE', `${GOC}/nhap/${lo2.id}`)).status).toBe(204);
    expect((await xa.k.goi('DELETE', `${GOC}/nhap/${lo2.id}`)).status).toBe(204);
    expect((await thucHienLo(xa.k, lo2.id)).status).toBe(409);
    const lo3 = await xemTruocOk(xa.k, [{ ten: 'Trạm điện cũ Mẫu E lô 3' }]);
    await bo.db.loNhap.update({ where: { id: lo3.id }, data: { hetHanLuc: new Date(Date.now() - 1000) } });
    expect(doi<XemTruocTaiSan>(await xa.k.get(`${GOC}/nhap/${lo3.id}`)).trangThai).toBe('HET_HAN');
    expect(loi(await thucHienLo(xa.k, lo3.id))).toEqual([409, 'INVALID_STATE', 'Bản xem trước đã quá 30 phút. Tải tệp lên lại.']);
    expect(await soMuc(xa.donViId)).toBe(0);
    // Lô không chứa mật khẩu, mã phiên; chỉ có nội dung tệp.
    const tho = JSON.stringify(await bo.db.loNhap.findMany({ where: { donViId: xa.donViId } }));
    expect(tho).not.toMatch(/argon2|matKhau|csrf|nq04_sid/i);
  });
});

describe('tệp hỏng, tệp nén phồng, tệp quá lớn, quá nhiều dòng (mục 19.8 điểm 5)', () => {
  const tai = (k: Khach, tep: Buffer | string, kieu = KIEU_XLSX): Promise<Response> =>
    k.goi('POST', `${GOC}/nhap/xem-truoc`, { tho: { kieu, noiDung: tep }, headers: { 'X-Ten-Tep': 'danh-muc.xlsx' } });

  it('không phải Excel, tệp cắt cụt, sai Content-Type, thân rỗng: 400 FILE_INVALID, câu tiếng Việt của hệ thống, không tạo lô', async () => {
    const xa = await xaMoi();
    const truoc = await soLo();
    const tot = tepTaiSan([{ ten: 'Tệp tốt Mẫu E' }]);
    const hong: [string, Buffer | string][] = [
      ['chữ thường', 'Loại,Tên\nNhà,đất'],
      ['PDF', Buffer.from('%PDF-1.7\n1 0 obj\n<<>>\nendobj\n')],
      ['PK rồi rác', Buffer.concat([Buffer.from([0x50, 0x4b, 3, 4]), Buffer.alloc(200, 0x41)])],
      ['cắt nửa', tot.subarray(0, Math.floor(tot.length / 2))],
      ['cắt 30 byte cuối', tot.subarray(0, tot.length - 30)],
      ['ZIP không phải bảng tính', ghiZip([{ ten: 'a.txt', noiDung: 'xin chào' }])],
    ];
    for (const [ten, tep] of hong) {
      const res = await tai(xa.k, tep);
      expect([res.status, maLoi(res)], ten).toEqual([400, 'FILE_INVALID']);
      // Không lộ thông điệp của thư viện, đường dẫn hay ngăn xếp.
      expect(JSON.stringify(res.body), ten).not.toMatch(/Error:|at \w|node_modules|saxen|zlib|ENOENT|stack|[Ww]orker|\/home\//);
    }
    expect((await tai(xa.k, '')).status).toBe(400);
    for (const kieu of ['application/json', 'text/plain', 'application/zip', 'application/vnd.ms-excel', 'multipart/form-data; boundary=x']) {
      const res = await tai(xa.k, tot, kieu);
      expect(res.status, kieu).toBe(400);
    }
    expect(await soLo()).toBe(truoc);
    expect((await tai(xa.k, tot)).status).toBe(201);
  });

  it('thiếu cột, trùng cột, sai tên trang, không có dòng dữ liệu: 400 nêu rõ; thứ tự cột khác mẫu vẫn nhận', async () => {
    const xa = await xaMoi();
    const thieu = await taiTepTaiSan(xa.k, taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN.slice(0, 5), [NHA_DAT, 'Kho Mẫu E', null, 'Mẫu.', 'Chưa có phương án']]), { tenTrang: 'Danh mục' }));
    expect(loi(thieu)).toEqual([400, 'FILE_INVALID', 'Dòng đầu của trang tính thiếu cột: "Phương án khác (ghi rõ)", "Hạn xử lý xong". Tên cột phải ghi đúng như mẫu.']);
    const lap = await taiTepTaiSan(xa.k, tepTaiSan([{}], [...TIEU_DE_TAI_SAN, 'Tên']));
    expect(loi(lap)).toEqual([400, 'FILE_INVALID', 'Có nhiều hơn một cột tên "Tên". Chỉ để lại một cột.']);
    const rong = await taiTepTaiSan(xa.k, tepTaiSan([]));
    expect(loi(rong)).toEqual([400, 'FILE_INVALID', 'Tệp không có dòng dữ liệu nào dưới dòng tiêu đề.']);
    // Tệp danh sách đơn vị của đợt 1 gửi nhầm vào đây: từ chối vì thiếu cột.
    const nham = await taiTepTaiSan(xa.k, taoXlsxTho(xmlTrangTinh([['STT', 'Tên đơn vị', 'Loại đơn vị'], ['1', 'Xã Mẫu Nhầm', 'Xã, phường']])));
    expect([nham.status, maLoi(nham)]).toEqual([400, 'FILE_INVALID']);
    // Đổi thứ tự cột, thêm cột lạ (kể cả cột "Ngày xử lý xong"): vẫn đọc theo tên cột; không nhập được mục đã xử lý xong.
    const dao = [...TIEU_DE_TAI_SAN].reverse();
    const dongDao = ['31/12/2027', null, 'Điều chuyển', 'Bỏ trống (mẫu).', null, 'Kho Mẫu E đảo cột', NHA_DAT];
    const xt = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, taoXlsxTho(xmlTrangTinh([[...dao, 'Ngày xử lý xong', 'Tình trạng'], [...dongDao, '01/01/2026', 'Đã xử lý xong']]), { tenTrang: 'Danh mục' })), 201);
    expect(xt.dem).toMatchObject({ seTao: 1, loi: 0 });
    doi(await thucHienLo(xa.k, xt.id));
    const m = await bo.db.mucTaiSan.findFirstOrThrow({ where: { donViId: xa.donViId } });
    expect([m.ten, m.hanXuLy, m.ngayXuLyXong, m.tinhTrang]).toEqual(['Kho Mẫu E đảo cột', '2027-12-31', null, 'DA_CO_PHUONG_AN']);
  });

  it('quá 5 MB: 413; tệp nén phồng (vài chục KB giải nén ra hơn 8 MB) và mục khai gian kích thước: 400, không tạo lô, trả lời nhanh', async () => {
    const xa = await xaMoi();
    const truoc = await soLo();
    const qua = await taiTepTaiSan(xa.k, Buffer.concat([tepTaiSan([{}]), Buffer.alloc(5 * 1024 * 1024)]));
    expect([qua.status, maLoi(qua)]).toEqual([413, 'PAYLOAD_TOO_LARGE']);
    // Bom: một mục 30 MB toàn khoảng trắng nén còn vài chục KB.
    const t0 = Date.now();
    const bom = await taiTepTaiSan(xa.k, taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN]), { tenTrang: 'Danh mục', mucThem: [{ ten: 'xl/media/bom.bin', noiDung: Buffer.alloc(30 * 1024 * 1024, 0x20) }] }));
    expect([bom.status, maLoi(bom)]).toEqual([400, 'FILE_INVALID']);
    const trang = xmlTrangTinh([TIEU_DE_TAI_SAN, [NHA_DAT, 'Kho Mẫu E bom', null, `${' '.repeat(7 * 1024 * 1024)}Mẫu.`, 'Chưa có phương án', null, null]]);
    const bomTrang = await taiTepTaiSan(xa.k, taoXlsxTho(trang, { tenTrang: 'Danh mục' }));
    expect([bomTrang.status, maLoi(bomTrang)]).toEqual([400, 'FILE_INVALID']);
    expect(Date.now() - t0).toBeLessThan(6000);
    expect(await soLo()).toBe(truoc);
  });

  it('quá 500 dòng dữ liệu: 400 đúng câu, không tạo lô; đúng 500 dòng thì nhận và thêm đủ 500 mục', async () => {
    const xa = await xaMoi();
    const dong = (n: number): DongTaiSan[] => Array.from({ length: n }, (_, i) => ({ ten: `Thửa đất Mẫu E số ${i} mã ${i * 7919}` }));
    const truoc = await soLo();
    expect(loi(await taiTepTaiSan(xa.k, tepTaiSan(dong(501))))).toEqual([400, 'FILE_INVALID', 'Tệp có hơn 500 dòng dữ liệu. Chia thành nhiều tệp.']);
    expect(await soLo()).toBe(truoc);
    const xt = await xemTruocOk(xa.k, dong(500));
    expect(xt.dem).toMatchObject({ tongDong: 500, seTao: 500, loi: 0 });
    const t0 = Date.now();
    expect(doi<{ daThem: number }>(await thucHienLo(xa.k, xt.id))).toEqual({ daThem: 500 });
    expect(Date.now() - t0).toBeLessThan(10_000);
    expect(await soMuc(xa.donViId)).toBe(500);
    expect(await bo.db.lichSuTaiSan.count({ where: { mucTaiSan: { donViId: xa.donViId } } })).toBe(500);
    const ma = (await bo.db.mucTaiSan.findMany({ where: { donViId: xa.donViId }, select: { ma: true } })).map((m) => m.ma);
    expect(new Set(ma).size).toBe(500);
  });

  it('trần 5.000 mục một đơn vị: xem trước báo ngay khi tệp làm vượt trần, thực hiện bị từ chối; vừa đủ thì thêm được (mục 19.12.4)', async () => {
    const xa = await xaMoi();
    await chenMuc(xa, 4990, 'ND-8');
    const dong = (n: number): DongTaiSan[] => Array.from({ length: n }, (_, i) => ({ ten: `Thửa đất Mẫu E trần ${i} mã ${i * 104729}` }));
    const qua = await xemTruocOk(xa.k, dong(11));
    expect(qua.vuotSoMuc).toBe('Đơn vị đã có 4.990 mục, tối đa 5.000 mục. Chỉ thêm được 10 mục nữa mà tệp có 11 mục. Bớt dòng trong tệp rồi tải lên lại.');
    const tuChoi = await thucHienLo(xa.k, qua.id);
    expect([tuChoi.status, maLoi(tuChoi)]).toEqual([409, 'INVALID_STATE']);
    expect(await soMuc(xa.donViId)).toBe(4990);
    const vua = await xemTruocOk(xa.k, dong(10));
    expect(vua.vuotSoMuc).toBeNull();
    expect(doi<{ daThem: number }>(await thucHienLo(xa.k, vua.id))).toEqual({ daThem: 10 });
    expect(await soMuc(xa.donViId)).toBe(5000);
    const day = await xemTruocOk(xa.k, dong(1));
    expect(day.vuotSoMuc).toBe(CAU_DU_5000);
    expect(loi(await thucHienLo(xa.k, day.id))).toEqual([409, 'INVALID_STATE', CAU_DU_5000]);
    // Xem trước xong rồi mới thêm tay cho đầy: lúc thực hiện vẫn bị chặn (kiểm lại trong giao dịch).
    const khac = await xaMoi();
    await chenMuc(khac, 4999, 'ND-9');
    const lo = await xemTruocOk(khac.k, dong(1));
    expect(lo.vuotSoMuc).toBeNull();
    await taoMucOk(khac.k, { ten: 'Thửa đất Mẫu E chen ngang' });
    expect((await thucHienLo(khac.k, lo.id)).status).toBe(409);
    expect(await soMuc(khac.donViId)).toBe(5000);
  });

  it('D6-03: tệp chỉ vài KB (một chuỗi dùng chung cho mọi ô, hoặc toàn dòng ví dụ) không được tạo lô nặng hàng chục MB trong CSDL', async () => {
    const xa = await xaMoi();
    const tran = 4 * 1024 * 1024;
    const kichThuocLo = async (): Promise<number> => {
      const d = await bo.db.$queryRawUnsafe<{ n: number | bigint | null }[]>(`SELECT MAX(length(CAST("duLieu" AS BLOB))) AS n FROM lo_nhap WHERE "donViId" = ${xa.donViId}`);
      return Number(d[0]!.n ?? 0);
    };
    const ket: string[] = [];
    try {
      for (const [ten, tep] of [
        ['500 dòng, mỗi ô 7.000 ký tự', tepChuoiChung(500, 'M'.repeat(7000))],
        ['800 dòng ví dụ (không tính vào trần 500 dòng), mỗi ô 7.000 ký tự', tepChuoiChung(800, `(ví dụ, xóa dòng này) ${'M'.repeat(6978)}`)],
      ] as const) {
        expect(tep.length).toBeLessThan(16 * 1024);
        const res = await taiTepTaiSan(xa.k, tep);
        // Được phép từ chối tệp (400, 413) hoặc nhận nhưng cắt gọn; không được lưu nguyên khối.
        expect([201, 400, 413], ten).toContain(res.status);
        ket.push(`${ten}: tệp ${tep.length} byte, HTTP ${res.status}, lô nặng ${await kichThuocLo()} byte`);
        await bo.db.loNhap.deleteMany({ where: { donViId: xa.donViId } });
      }
    } finally {
      await bo.db.loNhap.deleteMany({ where: { donViId: xa.donViId } });
    }
    const nang = ket.map((k) => Number(/lô nặng (\d+)/.exec(k)![1]));
    expect(Math.max(...nang), `${ket.join('; ')}. Trần chấp nhận: ${tran} byte (tệp tải lên tối đa 5 MB)`).toBeLessThanOrEqual(tran);
  });

  it('tên tệp trong tiêu đề X-Ten-Tep: phần đường dẫn, ký tự điều khiển bị bỏ, tên rất dài bị cắt; thẻ HTML chỉ là chữ trong JSON; không chèn được tiêu đề phản hồi', async () => {
    const xa = await xaMoi();
    const tep = tepTaiSan([{ ten: 'Tệp tên lạ Mẫu E' }]);
    for (const ten of ['../../etc/passwd', '..\\..\\windows\\system32\\a.xlsx', '<img src=x onerror=alert(1)>.xlsx', `a${'b'.repeat(5000)}.xlsx`, 'tệp\r\nSet-Cookie: x=1.xlsx', 'a\u0000b.xlsx', '%2e%2e%2fb.xlsx']) {
      const res = await taiTepTaiSan(xa.k, tep, ten);
      expect([201, 400], ten.slice(0, 20)).toContain(res.status);
      if (res.status === 201) {
        const tenTep = (res.body as { data: XemTruocTaiSan }).data.tenTep;
        // Tên chỉ để hiện lại (giao diện hiện dạng chữ): không còn phần đường dẫn, không ký tự điều khiển, tối đa 200 ký tự.
        // eslint-disable-next-line no-control-regex
        expect(tenTep, ten.slice(0, 20)).not.toMatch(/[\\/\r\n\u0000]/);
        expect([...tenTep].length).toBeLessThanOrEqual(200);
        expect(res.headers['content-type']).toMatch(/^application\/json/);
      }
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    // Tên không có đuôi .xlsx: từ chối.
    expect((await taiTepTaiSan(xa.k, tep, 'danh-muc.xlsm')).status).toBe(400);
    expect((await taiTepTaiSan(xa.k, tep, 'danh-muc.xlsx.exe')).status).toBe(400);
  });

  it('quá 30 lần tải trong 15 phút của một tài khoản: 429; tài khoản khác không bị ảnh hưởng', async () => {
    const xa = await xaMoi();
    const khac = await xaMoi();
    const tep = tepTaiSan([{ ten: 'Tệp giới hạn Mẫu E' }]);
    const ma: number[] = [];
    for (let i = 0; i < 32; i++) ma.push((await taiTepTaiSan(xa.k, tep)).status);
    expect(ma.slice(0, 30).every((m) => m === 201)).toBe(true);
    expect(ma.slice(30)).toEqual([429, 429]);
    expect((await taiTepTaiSan(khac.k, tep)).status).toBe(201);
    // Mỗi tài khoản chỉ giữ một lô chờ: 30 lần tải để lại đúng một lô còn chờ.
    expect(await bo.db.loNhap.count({ where: { donViId: xa.donViId, trangThai: 'CHO_XAC_NHAN' } })).toBe(1);
  });
});

describe('xuất Excel danh mục (mục 19.3.10)', () => {
  it('tiêu đề tải về an toàn; mọi ô là chuỗi, không công thức; mỗi mục một dòng; số dòng bằng tổng của tỉnh; nhật ký chỉ ghi số mục', async () => {
    const xa = await xaMoi();
    const s = await soMoi();
    await taoMucOk(xa.k, { ten: '=cmd|\' /C calc\'!A0 Mẫu xuất', hienTrang: '@SUM(A1:A9) +1 -1 (mẫu)' });
    await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Đường Mẫu E xuất', diaBanIds: [dc.xaA.donViId, dc.xaB.donViId, dc.xaC.donViId], phuongAn: 'KHAC', phuongAnKhac: '=1+1 cho thuê (mẫu)', hanXuLy: '2020-02-29' });
    await taoMucXong(xa.k, { ten: 'Nhà trẻ cũ Mẫu E xong' });
    const daBo = await taoMucOk(xa.k, { ten: 'Lò gạch cũ Mẫu E đã bỏ' });
    doi(await boMuc(xa.k, daBo.id));
    const nkTruoc = await bo.db.nhatKy.count({ where: { hanhDong: 'tai_san.xuat_excel' } });

    const { res, tep, dong } = await xuatDanhMuc(td);
    expect(res.headers['content-type']).toBe(KIEU_XLSX);
    expect(res.headers['content-disposition']).toMatch(/^attachment; filename="danh-muc-du-an-nha-dat-\d{4}-\d{2}-\d{2}\.xlsx"$/);
    expect(res.headers['cache-control']).toBe('no-store');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect([...tep.trang.keys()]).toEqual(['Danh mục']);
    expect([...tep.kieuO]).toEqual(['s']);
    expect(tep.coCongThuc).toBe(false);
    expect(tep.xml).not.toMatch(/<f[\s>]|externalLink|oleObject|<definedName\b|vbaProject|ddeLink/);
    expect(tep.muc.some((m) => /vba|macro|externalLinks|embeddings/i.test(m))).toBe(false);
    // Không còn dữ liệu mẫu: dòng đầu là tiêu đề cột, không có dòng "Số liệu minh họa".
    expect(await bo.db.donVi.count({ where: { laMau: true } })).toBe(0);
    expect(dong[0]).toEqual(['Mã', 'Loại', 'Tên', 'Địa bàn (xã, phường)', 'Đơn vị phải xử lý', 'Hiện trạng, nguyên nhân', 'Phương án xử lý', 'Hạn xử lý xong', 'Ngày xử lý xong', 'Tình trạng', 'Quá hạn xử lý']);
    const than = dong.slice(1);
    const d = await demToanTinh(td);
    expect(than).toHaveLength(d.nhaDat.dem.tong + d.duAn.dem.tong);
    // Mỗi mã đúng một dòng; mục đã bỏ không có mặt.
    const ma = than.map((x) => x[0]);
    expect(new Set(ma).size).toBe(ma.length);
    expect(ma).not.toContain(daBo.ma);
    // Số theo tình trạng trong tệp khớp số đếm của trang.
    const demTep = (loai: string, tinhTrang: string): number => than.filter((x) => x[1] === loai && x[9] === tinhTrang).length;
    expect([demTep(NHA_DAT, 'Chưa có phương án'), demTep(NHA_DAT, 'Đã có phương án'), demTep(NHA_DAT, 'Đã xử lý xong')]).toEqual([d.nhaDat.dem.chuaCoPhuongAn, d.nhaDat.dem.daCoPhuongAn, d.nhaDat.dem.daXuLyXong]);
    expect([demTep(DU_AN, 'Chưa có phương án'), demTep(DU_AN, 'Đã có phương án'), demTep(DU_AN, 'Đã xử lý xong')]).toEqual([d.duAn.dem.chuaCoPhuongAn, d.duAn.dem.daCoPhuongAn, d.duAn.dem.daXuLyXong]);
    expect(than.filter((x) => x[1] === DU_AN && x[10] === 'Có')).toHaveLength(d.duAn.dem.quaHan);
    // Chữ dạng công thức ra nguyên văn.
    const congThuc = than.find((x) => x[2] === '=cmd|\' /C calc\'!A0 Mẫu xuất')!;
    expect(congThuc[5]).toBe('@SUM(A1:A9) +1 -1 (mẫu)');
    const khac = than.find((x) => x[2] === 'Đường Mẫu E xuất')!;
    expect(khac.slice(3)).toEqual(['Xã Mẫu A; Xã Mẫu B; Xã Mẫu C', s.tenDonVi, 'Bỏ trống từ khi chuyển trụ sở (mẫu).', 'Phương án khác: =1+1 cho thuê (mẫu)', '29/02/2020', null, 'Đã có phương án', 'Có']);
    // Thứ tự: nhà, đất trước dự án; trong một loại theo loại đơn vị, tên đơn vị, mã.
    const loai = than.map((x) => x[1]);
    expect(loai.lastIndexOf(NHA_DAT)).toBeLessThan(loai.indexOf(DU_AN));
    // Nhật ký: thêm đúng một dòng, chi tiết chỉ có số mục.
    const nk = await bo.db.nhatKy.findMany({ where: { hanhDong: 'tai_san.xuat_excel' }, orderBy: { id: 'desc' } });
    expect(nk).toHaveLength(nkTruoc + 1);
    expect(nk[0]).toMatchObject({ taiKhoanId: dc.thamDinh.id, chiTiet: { soMuc: than.length } });
    // Bộ lọc: theo loại, theo đơn vị, theo trạng thái mục; tham số lạ 400.
    expect((await xuatDanhMuc(td, 'loai=DU_AN')).dong.slice(1).every((x) => x[1] === DU_AN)).toBe(true);
    expect((await xuatDanhMuc(td, `donViId=${xa.donViId}&trangThaiMuc=da-bo`)).dong.slice(1).map((x) => x[0])).toEqual([daBo.ma]);
    expect((await xuatDanhMuc(dc.lanhDao.k, `donViId=${xa.donViId}`)).dong.slice(1)).toHaveLength(2);
    for (const q of ['page=1', 'pageSize=10', 'xemTheo=don-vi', 'dinhDang=csv', 'tenTep=../../x', 'loai=TAT_CA']) {
      expect((await td.get(`/api/tai-san/xuat-excel?${q}`)).status, q).toBe(400);
    }
  });

  it('còn dữ liệu mẫu thì dòng đầu của tệp ghi "Số liệu minh họa"; ký tự điều khiển trong nội dung không làm hỏng tệp', async () => {
    const xaMau = await taoDonViThu(bo, 'Xã Mẫu Minh Họa Xuất', 'dux_minhhoaxuat', 'XA_PHUONG', true);
    await bo.db.mucTaiSan.create({
      data: { ma: 'ND-4000001', loai: 'NHA_DAT', ten: 'Kho Mẫu \u0001\u0008 ký tự lạ ]]> &amp; <x>', tenSoSanh: 'kho mau ky tu la', donViId: xaMau.donViId, hienTrang: 'Mẫu \uFFFE\u000B.', phuongAn: 'CHUA_CO', tinhTrang: 'CHUA_CO_PHUONG_AN', laMau: true, phienBan: 1, taoBoiId: xaMau.id, diaBan: { create: { diaBanId: xaMau.donViId } } },
    });
    const { dong, tep } = await xuatDanhMuc(td, `donViId=${xaMau.donViId}`);
    expect(dong[0]![0]).toBe('Số liệu minh họa');
    expect(dong[1]![0]).toBe('Mã');
    expect(dong.slice(2)).toHaveLength(1);
    expect(dong[2]![2]).toBe('Kho Mẫu  ký tự lạ ]]> &amp; <x>');
    expect(dong[2]![5]).toBe('Mẫu .');
    // Không còn ký tự điều khiển nào trong XML của tệp.
    // eslint-disable-next-line no-control-regex
    expect(tep.xml).not.toMatch(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFE\uFFFF]/);
    await bo.db.mucTaiSan.deleteMany({ where: { donViId: xaMau.donViId } });
    await bo.db.phienDangNhap.deleteMany({ where: { taiKhoanId: xaMau.id } });
    await bo.db.taiKhoan.delete({ where: { id: xaMau.id } });
    await bo.db.donVi.delete({ where: { id: xaMau.donViId } });
  });

  it('quá 20.000 mục đúng bộ lọc: 409 nêu số mục, không cắt bớt; thêm bộ lọc cho vừa thì xuất được và đủ dòng', async () => {
    const lon: DonViThu[] = [];
    for (let i = 0; i < 5; i++) lon.push(await xaMoi());
    for (const [i, dv] of lon.entries()) await chenMuc(dv, i === 0 ? 4100 : 4000, `ND-${i + 1}`);
    const tong = await bo.db.mucTaiSan.count({ where: { boLuc: null, gopVaoId: null } });
    expect(tong).toBeGreaterThan(20_000);
    const res = await td.get('/api/tai-san/xuat-excel');
    expect([res.status, maLoi(res)]).toEqual([409, 'INVALID_STATE']);
    expect(cauLoi(res)).toBe(`Có ${tong.toLocaleString('vi-VN')} mục, quá 20.000 dòng của một tệp. Chọn thêm bộ lọc rồi xuất lại.`);
    const t0 = Date.now();
    const { dong } = await xuatDanhMuc(td, `donViId=${lon[0]!.donViId}`);
    expect(dong.slice(1)).toHaveLength(4100);
    expect(Date.now() - t0).toBeLessThan(8000);
    // Số đếm toàn tỉnh với hơn 20.000 mục vẫn trả nhanh.
    const t1 = Date.now();
    const d = await demToanTinh(td);
    expect(Date.now() - t1).toBeLessThan(3000);
    expect(d.nhaDat.dem.tong + d.duAn.dem.tong).toBe(tong);
  });
});
