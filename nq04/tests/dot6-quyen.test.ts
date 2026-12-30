// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.1, 21.9, 21.11 điểm 1 và 2, 21.12 INFO-96).
//
// Điều phải giữ:
//   1. Hai mươi tuyến của đợt 6 chỉ cho Quản trị (bảng 401/403/403/403/2xx nằm ở tests/phan-quyen.test.ts; lệnh ghi và
//      lệnh xem trước không có CSRF bị từ chối ở tests/phien-csrf.test.ts). Ở đây: DỊCH VỤ tự kiểm quyền, phòng khi một
//      tuyến quên gắn middleware, và lời gọi bị từ chối không ghi gì.
//   2. Quản trị vẫn không đọc được số liệu, minh chứng, tệp của đơn vị qua bất kỳ tuyến mới nào: chỉ có số đếm. Không có
//      mã lưu tệp, mã băm, đường dẫn trên máy chủ.
//   3. Tài khoản mẫu không sửa được danh mục (danh mục là dữ liệu thật).
//   4. `HEAD` tới tuyến tải PDF và tệp mẫu Excel trả 405 (INFO-96).
import { existsSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NguoiThucHien } from '@/auth/context';
import { datNgayNghiepVu, nguoiCua } from './helpers/dot-3';
import { khaiVaGui, taiTep, themVanBan, doi, idNhiemVu, pdfMau } from './helpers/dot-2';
import { NGAY_K, dungBoK, muoiHaiSo } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import {
  NGUONG_GOC_6,
  chupBo,
  docDonViSua,
  docNguong,
  dsO,
  dsViec,
  goiAnO,
  goiAnViec,
  goiHienO,
  goiHienViec,
  goiSuaDonVi,
  goiSuaNguong,
  goiSuaO,
  goiSuaViec,
  goiThemO,
  goiThemViec,
  goiXemTruocDonVi,
  thanO,
  thanSuaDonVi,
  thanSuaO,
  thanSuaViec,
  thanViec,
  timO,
  timViec,
} from './helpers/dot-6';
import { taoTaiKhoan } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import { choSaoLuuXong } from './helpers/bang-endpoint';

/** Số mốc 12 chữ số đặt vào báo cáo của đơn vị; chữ mốc đặt vào mọi chỗ đơn vị gõ. Thấy ở phản hồi của Quản trị là lộ. */
const MOC_SO = 765_432_100_000;
const MAU_MOC_SO = /765432\d{6}/;
const MOC_CHU = 'MOC-DON-VI-DOT-6';
const TEN_TEP_MOC = 'tep-moc-don-vi-dot-6.pdf';

const bangHet = async (b: BoK): Promise<string> => JSON.stringify(await chupBo(b.bo));

describe('Đợt 6: dịch vụ tự kiểm quyền, lời gọi bị từ chối không ghi gì', () => {
  let b: BoK;
  let baNguoi: [string, NguoiThucHien][];

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    baNguoi = [
      ['Phòng 2', nguoiCua(b.thamDinh)],
      ['Lãnh đạo Ban', nguoiCua(b.lanhDao)],
      ['đơn vị', nguoiCua(b.dv.K1.tk!)],
    ];
  });
  afterAll(async () => {
    await b.dong();
  });

  it('mọi hàm của bốn dịch vụ quản trị danh mục ném FORBIDDEN với ba quyền không phải Quản trị; CSDL không đổi một dòng', async () => {
    const dv = b.bo.dv;
    const viec = await timViec(b.quanTri.k, 'HDND-01');
    const o = await timO(b.quanTri.k, 'S12');
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
    const donViId = b.dv.K7.id;
    const dvSua = await docDonViSua(b.quanTri.k, donViId);
    const truoc = await bangHet(b);

    for (const [ten, nguoi] of baNguoi) {
      const goi: [string, () => Promise<unknown>][] = [
        ['nhiemVu.danhSach', () => dv.quanTriNhiemVu.danhSach(nguoi)],
        ['nhiemVu.xemTruoc', () => dv.quanTriNhiemVu.xemTruoc({ nhomId, hanNgay: null, chuKy: 'MOI_QUY', batBuocBanPdf: false, chiDanhDauMat: false }, nguoi)],
        ['nhiemVu.them', () => dv.quanTriNhiemVu.them({ ...thanViec(), nhomId }, nguoi)],
        ['nhiemVu.sua', () => dv.quanTriNhiemVu.sua(viec.id, { ...thanViec({ noiDung: 'Nội dung bị sửa trái quyền (mẫu).' }), phienBan: viec.phienBan }, nguoi)],
        ['nhiemVu.an', () => dv.quanTriNhiemVu.an(viec.id, { phienBan: viec.phienBan }, nguoi)],
        ['nhiemVu.hien', () => dv.quanTriNhiemVu.hien(viec.id, { phienBan: viec.phienBan }, nguoi)],
        ['chiTieu.danhSach', () => dv.quanTriChiTieu.danhSach(nguoi)],
        ['chiTieu.xemTruoc', () => dv.quanTriChiTieu.xemTruoc({ bieuSoRieng: null, tuKyId: b.ky.quy[3] }, nguoi)],
        ['chiTieu.them', () => dv.quanTriChiTieu.them({ ...thanO(), tuKyId: b.ky.quy[3] }, nguoi)],
        ['chiTieu.sua', () => dv.quanTriChiTieu.sua(o.id, { ...thanO({ ma: 'S12', ten: 'Tên bị sửa trái quyền (mẫu)' }), phienBan: o.phienBan }, nguoi)],
        ['chiTieu.an', () => dv.quanTriChiTieu.an(o.id, { phienBan: o.phienBan }, nguoi)],
        ['chiTieu.hien', () => dv.quanTriChiTieu.hien(o.id, { phienBan: o.phienBan }, nguoi)],
        ['nguong.doc', () => dv.quanTriNguong.doc(nguoi)],
        ['nguong.sua', () => dv.quanTriNguong.sua({ dangCo: NGUONG_GOC_6, nguong: { ...NGUONG_GOC_6, tangGiam: { boiSo: 7, giaTriToiThieu: 10 } } }, nguoi)],
        ['nguong.veMacDinh', () => dv.quanTriNguong.veMacDinh({ dangCo: NGUONG_GOC_6 }, nguoi)],
        ['donVi.doc', () => dv.quanTriDonVi.doc(donViId, nguoi)],
        ['donVi.xemTruoc', () => dv.quanTriDonVi.xemTruoc(donViId, { ten: 'Xã Mẫu Đổi Tên', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null }, nguoi)],
        ['donVi.sua', () => dv.quanTriDonVi.sua(donViId, { ten: 'Xã Mẫu Đổi Tên', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null, phienBan: dvSua.phienBan }, nguoi)],
        ['saoLuu.chup', () => b.bo.saoLuu.chup({ lyDo: 'quan_tri', nguoi })],
      ];
      for (const [tenHam, ham] of goi) {
        const loi = await (async () => ham())().then(
          () => null,
          (e: unknown) => e as { code?: string },
        );
        expect(loi, `${ten} gọi ${tenHam} phải bị từ chối`).not.toBeNull();
        expect(loi!.code, `${ten} gọi ${tenHam}`).toBe('FORBIDDEN');
      }
    }
    expect(await bangHet(b)).toBe(truoc);
    // Không lượt chụp nào bắt đầu: thư mục sao lưu của tệp test chưa có bản nào.
    const csdl = path.join(b.bo.env.THU_MUC_SAO_LUU, 'csdl');
    expect(existsSync(csdl) ? readdirSync(csdl) : []).toEqual([]);
  });

  it('lượt sao lưu "do Quản trị bấm" mà không có người thực hiện thì không chạy', async () => {
    await expect(b.bo.saoLuu.chup({ lyDo: 'quan_tri' })).rejects.toThrow();
    await expect(b.bo.saoLuu.chup({ lyDo: 'quan_tri', nguoi: null })).rejects.toThrow();
    expect((await b.bo.saoLuu.tinhTrang()).ds).toEqual([]);
  });

  it('tài khoản Quản trị mẫu: đọc được, mọi lệnh ghi danh mục bị từ chối với câu của mục 21.1, không ghi gì', async () => {
    const mau = await taoTaiKhoan(b.bo.db, { tenDangNhap: 'quantri_mau_dot6', quyen: 'QUAN_TRI', hoTen: 'Quản trị (mẫu)', laMau: true });
    const k = await vao(b.bo.app, mau.tenDangNhap, mau.matKhau);
    const viec = await timViec(k, 'HDND-01');
    const o = await timO(k, 'S12');
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
    const dvThat = await docDonViSua(k, b.dv.K7.id);
    const nguong = (await docNguong(k)).nguong;
    const truoc = await bangHet(b);
    const cau = 'Tài khoản mẫu không thao tác trên dữ liệu thật.';
    const lenh = [
      await goiThemViec(k, { ...thanViec(), nhomId }),
      await goiSuaViec(k, viec.id, thanSuaViec(viec, { noiDung: 'Tài khoản mẫu sửa (mẫu).' })),
      await goiAnViec(k, viec.id, viec.phienBan),
      await goiThemO(k, { ...thanO(), tuKyId: b.ky.quy[3] }),
      await goiSuaO(k, o.id, thanSuaO(o, { ten: 'Tài khoản mẫu sửa (mẫu)' })),
      await goiAnO(k, o.id, o.phienBan),
      await goiSuaNguong(k, { dangCo: nguong, nguong: { ...nguong, tangGiam: { boiSo: 9, giaTriToiThieu: 10 } } }),
      await k.post('/api/quan-tri/nguong/mac-dinh', { dangCo: { ...nguong, tangGiam: { boiSo: 9, giaTriToiThieu: 10 } } }),
      await goiSuaDonVi(k, b.dv.K7.id, thanSuaDonVi(dvThat, { ten: 'Xã Mẫu Tài Khoản Mẫu Sửa' })),
    ];
    // Phép chặn tài khoản mẫu đứng trước mọi phép kiểm khác của lệnh ghi: cả chín lệnh nhận đúng câu của mục 21.1.
    expect(lenh.map((r) => [r.status, cauLoi(r)])).toEqual(lenh.map(() => [409, cau]));
    expect(await bangHet(b)).toBe(truoc);
  });
});

describe('Đợt 6: Quản trị chỉ nhận số đếm, không nhận số liệu, minh chứng, tệp của đơn vị', () => {
  let b: BoK;
  let maLuu: string[];
  let bam: string[];

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    // Số mốc ở báo cáo đã xác nhận và đang chờ; chữ mốc ở khó khăn, đề xuất, kết quả việc.
    await b.datLai(2, 'K1', { so: muoiHaiSo((_, i) => MOC_SO + i), khoKhan: `${MOC_CHU} khó khăn`, deXuat: `${MOC_CHU} đề xuất`, viec: ['CHUNG-03'] });
    await b.datLai(1, 'K5', { so: muoiHaiSo((_, i) => MOC_SO + 100 + i), khoKhan: `${MOC_CHU} chờ xác nhận` });
    await b.bo.db.ketQuaViec.updateMany({ data: { noiDung: `${MOC_CHU} kết quả việc` } });
    // Đơn vị khai một việc có thời hạn, có văn bản và tệp PDF mang tên mốc.
    const k1 = b.dv.K1.tk!.k;
    const idViec = await idNhiemVu(b.bo.db, 'CHUNG-02');
    doi(await themVanBan(k1, idViec, { soVanBan: '06-KH/ĐU', ngayVanBan: '2027-07-01', trichYeu: `${MOC_CHU} trích yếu` }), 201);
    doi(await taiTep(k1, idViec, pdfMau(MOC_CHU), TEN_TEP_MOC), 201);
    await khaiVaGui(k1, idViec, '2027-07-10', `${MOC_CHU} lý do chậm`);
    const tep = await b.bo.db.tep.findMany();
    expect(tep.length).toBeGreaterThan(0);
    maLuu = tep.map((t) => t.maLuu);
    bam = tep.map((t) => t.bam);
  });
  afterAll(async () => {
    await b.dong();
  });

  it('phản hồi của mọi tuyến mới (đọc, xem trước, thêm, sửa, ẩn, hiện, ngưỡng, sửa đơn vị, sao lưu) không có số mốc, chữ mốc, tên tệp, mã lưu, mã băm, đường dẫn máy chủ', async () => {
    const k = b.quanTri.k;
    const than: string[] = [];
    const ghi = (res: { status: number; text?: string; body?: unknown }, dat: number): void => {
      expect(res.status, res.text).toBe(dat);
      than.push(res.text ?? JSON.stringify(res.body));
    };
    const G = '/api/quan-tri';
    ghi(await k.get(`${G}/nhiem-vu`), 200);
    ghi(await k.get(`${G}/chi-tieu`), 200);
    ghi(await k.get(`${G}/nguong`), 200);
    ghi(await k.get(`${G}/don-vi/${b.dv.K1.id}`), 200);
    ghi(await k.get(`${G}/sao-luu`), 200);

    // Việc CHUNG-02 đã có đơn vị khai: xem trước, sửa, ẩn, hiện đều chỉ trả số đếm.
    const v = await timViec(k, 'CHUNG-02');
    expect(v.soDonViDaKhai).toBe(1);
    ghi(await k.post(`${G}/nhiem-vu/xem-truoc`, { id: v.id, hanNgay: v.hanNgay, chuKy: v.chuKy, batBuocBanPdf: v.batBuocBanPdf, chiDanhDauMat: v.chiDanhDauMat }), 200);
    ghi(await goiSuaViec(k, v.id, thanSuaViec(v, { canNop: 'Cần nộp đã sửa (mẫu).' })), 200);
    ghi(await goiAnViec(k, v.id, v.phienBan + 1), 200);
    ghi(await goiHienViec(k, v.id, v.phienBan + 2), 200);
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'CHUNG' } })).id;
    ghi(await goiThemViec(k, { ...thanViec(), nhomId }), 201);

    // Ô S12 đã có số của nhiều đơn vị.
    const o = await timO(k, 'S12');
    expect(o.soDonViCoSo).toBeGreaterThan(0);
    ghi(await k.post(`${G}/chi-tieu/xem-truoc`, { bieuSoRieng: null, tuKyId: b.ky.quy[2] }), 200);
    ghi(await goiSuaO(k, o.id, thanSuaO(o, { canCu: 'Căn cứ đã sửa (mẫu).' })), 200);
    ghi(await goiAnO(k, o.id, o.phienBan + 1), 200);
    ghi(await goiHienO(k, o.id, o.phienBan + 2), 200);
    ghi(await goiThemO(k, { ...thanO(), tuKyId: b.ky.quy[2] }), 201);

    const ng = (await docNguong(k)).nguong;
    ghi(await goiSuaNguong(k, { dangCo: ng, nguong: { ...ng, tangGiam: { boiSo: 6, giaTriToiThieu: 10 } } }), 200);
    ghi(await k.post(`${G}/nguong/mac-dinh`, { dangCo: { ...ng, tangGiam: { boiSo: 6, giaTriToiThieu: 10 } } }), 200);

    const d = await docDonViSua(k, b.dv.K1.id);
    ghi(await goiXemTruocDonVi(k, b.dv.K1.id, { ten: d.ten, loai: 'SO_NGANH', mucViecRieng: [], bieuSoRieng: null }), 200);
    ghi(await goiSuaDonVi(k, b.dv.K1.id, thanSuaDonVi(d, { ten: 'Xã Mẫu K1 Đổi Tên' })), 200);

    ghi(await k.post(`${G}/sao-luu`), 202);
    await choSaoLuuXong(b.bo);
    const tinhTrang = await k.get(`${G}/sao-luu`);
    ghi(tinhTrang, 200);
    expect((tinhTrang.body as { data: { ds: unknown[] } }).data.ds).toHaveLength(1);

    const tat = than.join('\n');
    expect(tat).not.toMatch(MAU_MOC_SO);
    expect(tat).not.toContain(MOC_CHU);
    expect(tat).not.toContain(TEN_TEP_MOC);
    for (const m of [...maLuu, ...bam]) expect(tat).not.toContain(m);
    // Không đường dẫn trên máy chủ: thư mục sao lưu, kho tệp, tệp CSDL, và bất kỳ đường dẫn tuyệt đối nào.
    for (const p of [b.bo.env.THU_MUC_SAO_LUU, b.bo.env.THU_MUC_TEP, b.bo.csdl.tep, path.dirname(b.bo.csdl.tep)]) expect(tat).not.toContain(p);
    expect(tat).not.toMatch(/"[^"]*(?:\/tmp\/|\/home\/|[A-Za-z]:\\\\)[^"]*"/);
    for (const truong of ['"maLuu"', '"bam"', '"giaTri"', '"khoKhan"', '"deXuat"', '"lyDoCham"', '"trichYeu"', '"tenGoc"', '"minhChung"', '"tepThieu"', '"tepKhoHong"', '"matKhau']) {
      expect(tat, truong).not.toContain(truong);
    }
  });

  it('các trường của danh sách sao lưu đúng hợp đồng: không có gì ngoài tên bản, giờ, cỡ, kết quả và các số đếm', async () => {
    const tt = (await b.quanTri.k.get('/api/quan-tri/sao-luu')).body as { data: Record<string, unknown> & { ds: Record<string, unknown>[] } };
    expect(Object.keys(tt.data).sort()).toEqual(['banGanNhat', 'dangChay', 'docDuoc', 'ds', 'giuSoBan', 'loiGanNhat', 'quaHan']);
    expect(Object.keys(tt.data.ds[0]!).sort()).toEqual(
      ['banPhanMem', 'kichThuoc', 'ketQua', 'luc', 'lyDo', 'soBaoCao', 'soDonVi', 'soTaiKhoan', 'soTep', 'soTepKhoHong', 'soTepThieu', 'ten'].sort(),
    );
    expect(tt.data.ds[0]!.ten).toMatch(/^nq04-\d{8}-\d{6}\.db$/);
  });

  it('Quản trị vẫn bị 403 ở các tuyến có số liệu, minh chứng, tệp của đơn vị, kể cả với ô và việc vừa thêm', async () => {
    const k = b.quanTri.k;
    const tepId = (await b.bo.db.tep.findFirstOrThrow()).id;
    const idViec = await idNhiemVu(b.bo.db, 'CHUNG-02');
    const duong = [
      `/api/tong-hop/so-lieu?kyId=${b.ky.quy[2]}&chiTieu=S13`,
      `/api/tong-hop/bang-don-vi?kyId=${b.ky.quy[2]}`,
      `/api/tong-hop/tong-quan?kyId=${b.ky.quy[2]}`,
      `/api/don-vi/${b.dv.K1.id}/ho-so?nam=2027`,
      `/api/don-vi/${b.dv.K1.id}/bao-cao-quy/${b.ky.quy[2]}`,
      `/api/don-vi/${b.dv.K1.id}/viec/${idViec}`,
      `/api/tep/${tepId}`,
      `/api/xuat/so-lieu.xlsx?kyId=${b.ky.quy[2]}`,
      `/api/xuat/nhiem-vu.xlsx?nam=2027`,
      `/api/xuat/bao-cao.docx?kyId=${b.ky.quy[2]}`,
    ];
    for (const d of duong) {
      const res = await k.get(d);
      expect([403, 404], d).toContain(res.status);
      expect(res.text ?? '', d).not.toMatch(MAU_MOC_SO);
      expect(res.text ?? '', d).not.toContain(MOC_CHU);
    }
    expect((await k.get(duong[0]!)).status).toBe(403);
    // Tệp của đơn vị: Quản trị không thuộc phạm vi nào nên nhận 404 như mọi người ngoài (mục 17.5), không phải 200.
    expect((await k.get(duong[6]!)).status).toBe(404);
  });

  it('INFO-96: HEAD tới tuyến tải PDF và tệp mẫu Excel trả 405, không trả tệp', async () => {
    const tepId = (await b.bo.db.tep.findFirstOrThrow()).id;
    for (const [k, duong] of [
      [b.dv.K1.tk!.k, `/api/tep/${tepId}`],
      [b.thamDinh.k, `/api/tep/${tepId}`],
      [b.dv.K1.tk!.k, '/api/tai-san-cua-toi/tep-mau'],
    ] as const) {
      const res = await k.goi('HEAD', duong);
      expect(res.status, duong).toBe(405);
      expect(res.headers['content-disposition'], duong).toBeUndefined();
      expect((await k.get(duong, { nhiPhan: true })).status, duong).toBe(200);
    }
    expect(maLoi(await b.quanTri.k.goi('HEAD', `/api/tep/${tepId}`))).toBeUndefined();
  });
});
