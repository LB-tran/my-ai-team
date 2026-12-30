// Đợt 6, phần 1: test nghiệm thu của đặc tả mục 15 và ARCHITECTURE.md mục 21.4 ("Thêm một ô số liệu và một nhiệm vụ
// mà không phải sửa mã").
//
// Chỉ gọi API: Quản trị thêm ô `S13` và việc `CHUNG-11`, kỳ bắt đầu là quý II/2027 (đang mở). Sau đó ô và việc mới phải
// có ở: biểu nhập của đơn vị, kết quả kiểm tra khi gửi, bảng từng đơn vị, biểu đồ, hồ sơ đơn vị, Excel số liệu, Excel
// nhiệm vụ, bản Word của kỳ áp dụng; KHÔNG có ở quý I/2027 (kỳ trước kỳ bắt đầu, đã khóa); câu "12 số chung" thành
// "13 số chung" đúng ở kỳ ô mới áp dụng. Số kỳ vọng do test đặt (7 ở ô mới), không lấy từ bộ tính của hệ thống.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ChiTieuQuanTri, NhiemVuQuanTri } from '@/core/kieu-quan-tri';
import { chiTiet422, datNgayNghiepVu, dienDu, guiBaoCao, layBaoCao, luuBaoCao, xacNhanBaoCao } from './helpers/dot-3';
import { doi } from './helpers/dot-2';
import { MUOI_HAI_SO, NGAY_K, bangDonVi, docDocx, docXlsxCoKieu, dongTieuDe, dungBoK, goiSoLieu, hoSo, moKhoa, soLieu, taiTepXuat, tongQuan, trangCua } from './helpers/dot-5';
import type { BoK, OTep } from './helpers/dot-5';
import { dsO, dsViec, themO, themViec } from './helpers/dot-6';
import { cauLoi } from './helpers/khach';
import type { BaoCaoQuy } from '@/core/kieu';

const TEN_O = 'Số vụ việc mẫu thêm ở đợt 6';
const TEN_VIEC = 'Việc mẫu đợt 6';
const MUOI_BA = [...MUOI_HAI_SO, 'S13'];
const maO = (d: BaoCaoQuy): string[] => d.soLieu.map((s) => s.chiTieu.ma);
const maViec = (d: BaoCaoQuy): string[] => d.ketQuaViec.map((v) => v.nhiemVu.ma);
const cotTen = (trang: OTep[][], oDau = 'Đơn vị'): string[] => trang[dongTieuDe(trang, oDau)]!.map((o) => String(o ?? ''));
const moiChu = (trang: OTep[][]): string => trang.map((d) => d.map((o) => o ?? '').join(' | ')).join('\n');

describe('Nghiệm thu đợt 6: thêm ô S13 và việc CHUNG-11 qua API, không sửa mã', () => {
  let b: BoK;
  let q1: number;
  let q2: number;
  let o: ChiTieuQuanTri;
  let viec: NhiemVuQuanTri;

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    [q1, q2] = [b.ky.quy[1], b.ky.quy[2]];
    // Trước khi thêm: gợi ý mã kế tiếp đúng S13 và CHUNG-11, kỳ chọn được là quý II, III, IV (quý I đã khóa).
    const bieu = await dsO(b.quanTri.k);
    expect(bieu.maKeTiep.CHUNG).toBe('S13');
    expect(bieu.kyBatDau.cacKy.map((k) => k.id)).toEqual([q2, b.ky.quy[3], b.ky.quy[4]]);
    // Mặc định của ô: kỳ sớm nhất chưa có báo cáo nào đã gửi (quý II đã có), tức quý III.
    expect(bieu.kyBatDau.macDinhId).toBe(b.ky.quy[3]);
    const dm = await dsViec(b.quanTri.k);
    expect(dm.nhom.find((n) => n.ma === 'CHUNG')!.maKeTiep).toBe('CHUNG-11');
    // Mặc định của việc lặp lại: kỳ đang mở mới nhất, tức quý II.
    expect(dm.kyBatDau.macDinhId).toBe(q2);

    o = await themO(b.quanTri.k, q2, { ma: 'S13', ten: TEN_O, donViTinh: 'Vụ', kieu: 'DEM' });
    viec = await themViec(b.bo, b.quanTri.k, 'CHUNG', { tenRutGon: TEN_VIEC, chuKy: 'MOI_QUY', hanNgay: null });
  });
  afterAll(async () => {
    await b.dong();
  });

  it('lệnh thêm trả đúng mã, kỳ bắt đầu; danh mục quản trị có dòng mới và gợi ý mã kế tiếp đã nhích lên', async () => {
    expect(o).toMatchObject({ ma: 'S13', ten: TEN_O, donViTinh: 'Vụ', kieu: 'DEM', bieuSoRieng: null, anTuLuc: null, laHeThong: false, soDonViCoSo: 0, suaDuocMaKieuBieu: true, phienBan: 0 });
    expect(o.tuKy).toMatchObject({ id: q2 });
    expect(viec).toMatchObject({ ma: 'CHUNG-11', nhomMa: 'CHUNG', laViecChung: true, tenRutGon: TEN_VIEC, chuKy: 'MOI_QUY', hanNgay: null, thoiHanGhi: 'Mỗi quý', anTuLuc: null, soDonViDaKhai: 0, phienBan: 0 });
    expect(viec.tuKy).toMatchObject({ id: q2 });
    // Việc chung có ở mọi đơn vị trừ đơn vị thuộc nhóm miễn việc chung (UB): 13 đơn vị.
    expect(viec.soDonViCoViec).toBe(13);
    const bieu = await dsO(b.quanTri.k);
    expect(bieu.chiTieu.filter((c) => c.bieuSoRieng === null).map((c) => c.ma)).toEqual(MUOI_BA);
    expect(bieu.maKeTiep.CHUNG).toBe('S14');
    expect((await dsViec(b.quanTri.k)).nhom.find((n) => n.ma === 'CHUNG')!.maKeTiep).toBe('CHUNG-12');
  });

  it('biểu nhập của đơn vị: quý II có ô S13 ở cuối 13 số chung và việc CHUNG-11; quý I (trước kỳ bắt đầu) vẫn 12 ô, không có việc mới', async () => {
    const bnc = b.dv.BNC.tk!.k;
    const d2 = await layBaoCao(bnc, q2);
    expect(maO(d2)).toEqual(MUOI_BA);
    expect(d2.soLieu.at(-1)).toMatchObject({ chiTieu: { ma: 'S13', ten: TEN_O, donViTinh: 'Vụ', kieu: 'DEM' }, giaTri: null, chuaCoSoLieu: false });
    expect(maViec(d2)).toContain('CHUNG-11');
    const d1 = await layBaoCao(bnc, q1);
    expect(maO(d1)).toEqual([...MUOI_HAI_SO]);
    expect(maViec(d1)).not.toContain('CHUNG-11');
    // Đơn vị có biểu số riêng: 13 số chung rồi mới tới số riêng.
    expect(maO(await layBaoCao(b.dv.CA.tk!.k, q2))).toEqual([...MUOI_BA, 'CA1', 'CA2']);
    // Đơn vị không nhập số chung: không có ô nào, kể cả ô mới; cũng không có việc chung mới.
    const ub = await layBaoCao(b.dv.UB.tk!.k, q2);
    expect(maO(ub)).toEqual([]);
    expect(maViec(ub)).not.toContain('CHUNG-11');
    // Trang Việc của đơn vị: việc mỗi quý mới có trong danh sách.
    const cuaToi = doi<{ moiQuy: { ma: string }[] }>(await bnc.get('/api/viec-cua-toi'));
    expect(cuaToi.moiQuy.map((v) => v.ma)).toContain('CHUNG-11');
  });

  it('kết quả kiểm tra khi gửi: bỏ trống ô S13 thì bị chặn (C4 ở S13); điền 7 thì gửi được và Phòng 2 xác nhận được', async () => {
    const bnc = b.dv.BNC.tk!.k;
    const nhap = await dienDu(bnc, q2, { so: { S13: null }, viec: { 'CHUNG-11': 'Kết quả việc mới (mẫu).' } });
    expect(nhap.kiemTra.loi.map((m) => `${m.ma}:${m.o}`)).toContain('C4:S13');
    const tuChoi = await guiBaoCao(bnc, q2, nhap.phienBan);
    expect(tuChoi.status).toBe(422);
    expect(chiTiet422(tuChoi).loi.map((m) => `${m.ma}:${m.o}`)).toEqual(['C4:S13']);

    expect((await luuBaoCao(bnc, q2, { so: { S13: 7 } })).status).toBe(200);
    const gui = doi<BaoCaoQuy>(await guiBaoCao(bnc, q2));
    expect(gui.trangThai).toBe('DA_GUI');
    expect(gui.soLieu.find((s) => s.chiTieu.ma === 'S13')!.giaTri).toBe(7);
    expect(gui.ketQuaViec.find((v) => v.nhiemVu.ma === 'CHUNG-11')!.noiDung).toBe('Kết quả việc mới (mẫu).');
    // Đơn vị này là cơ quan của chính Ban: người xác nhận phải cam kết khác người nhập (mục 18.3).
    const xn = await xacNhanBaoCao(b.thamDinh.k, gui.id!, gui.phienBan, true);
    expect(xn.status, cauLoi(xn)).toBe(200);
  });

  it('bảng từng đơn vị: quý II có cột S13 với số 7 của đơn vị vừa xác nhận và dòng cộng 7; quý I vẫn đúng 12 cột', async () => {
    const k = b.thamDinh.k;
    const bang2 = await bangDonVi(k, { kyId: q2 });
    expect(bang2.cot.map((c) => c.ma)).toEqual(MUOI_BA);
    expect(bang2.cong[12]!.giaTri).toBe(7);
    const dong = (ten: keyof BoK['dv']) => bang2.dong.find((d) => d.donVi.id === b.dv[ten].id)!;
    expect(dong('BNC').o[12]!.giaTri).toBe(7);
    // Báo cáo đã xác nhận, đã gửi từ trước khi có ô: ô mới là "chưa có số liệu", không phải 0.
    expect(dong('K1').o[12]!.giaTri).toBeNull();
    expect(dong('K2').o[12]!.giaTri).toBeNull();
    const bang1 = await bangDonVi(k, { kyId: q1 });
    expect(bang1.cot.map((c) => c.ma)).toEqual([...MUOI_HAI_SO]);
    for (const d of bang1.dong) expect(d.o).toHaveLength(12);
    expect(bang1.cong).toHaveLength(12);
  });

  it('biểu đồ (trang Số liệu): chọn được S13 ở quý II, tổng 7 trên báo cáo đã xác nhận; ở quý I không có ô này (404 nêu rõ)', async () => {
    const k = b.lanhDao.k;
    const s = await soLieu(k, { kyId: q2, chiTieu: 'S13' });
    expect(s.cacChiTieu.map((c) => c.ma)).toEqual(MUOI_BA);
    expect(s.chiTieu).toMatchObject({ ma: 'S13', ten: TEN_O });
    expect(s.noiDung!.toanTinh.so.giaTri).toBe(7);
    expect(s.noiDung!.cotQuy.find((c) => c.quy === 2)!.so.giaTri).toBe(7);
    expect(s.noiDung!.cotQuy.find((c) => c.quy === 1)!.so.giaTri).toBeNull();
    expect(s.noiDung!.caNam.toanTinh.giaTri).toBe(7);
    // Con số 7 mở ra đúng một đơn vị.
    const ds = await moKhoa(k, s.noiDung!.toanTinh.so.khoa!);
    expect(ds.dong.map((d) => [d.donVi.id, d.giaTri])).toEqual([[b.dv.BNC.id, 7]]);
    const q1Res = await goiSoLieu(k, { kyId: q1, chiTieu: 'S13' });
    expect(q1Res.status).toBe(404);
    expect(cauLoi(q1Res)).toBe('Biểu số liệu quý I/2027 không có ô S13.');
    expect((await soLieu(k, { kyId: q1 })).cacChiTieu.map((c) => c.ma)).toEqual([...MUOI_HAI_SO]);
  });

  it('Tổng quan: việc chung mới có ở quý II (13 đơn vị có việc, 1 đã báo cáo); xem quý I thì không có', async () => {
    const k = b.thamDinh.k;
    const tq2 = await tongQuan(k, { kyId: q2 });
    const v = tq2.viecChung.find((x) => x.nhiemVu.ma === 'CHUNG-11')!;
    expect(v).toBeDefined();
    expect(tq2.viecChung).toHaveLength(11);
    expect(v.tong.giaTri).toBe(13);
    expect(v.nhom).toBeNull();
    expect(v.thuongXuyen).toMatchObject({ nhacOQuyIV: false, coViec: { giaTri: 13 }, daBaoCao: { giaTri: 1 } });
    const tq1 = await tongQuan(k, { kyId: q1 });
    expect(tq1.viecChung.map((x) => x.nhiemVu.ma)).not.toContain('CHUNG-11');
    expect(tq1.viecChung).toHaveLength(10);
  });

  it('hồ sơ đơn vị: hàng S13 có số 7 ở quý II và trống ở quý I; việc CHUNG-11 đã báo cáo ở quý II, quý I không phải báo', async () => {
    const h = await hoSo(b.thamDinh.k, b.dv.BNC.id, { nam: 2027 });
    const viTri = (quy: number): number => h.cacQuy.findIndex((q) => q.ky.id === b.ky.quy[quy as 1 | 2]);
    const hang = h.soLieu!.chung.find((x) => x.chiTieu.ma === 'S13')!;
    expect(hang).toBeDefined();
    expect(h.soLieu!.chung.map((x) => x.chiTieu.ma)).toEqual(MUOI_BA);
    expect(hang.cac[viTri(2)]).toBe(7);
    expect(hang.cac[viTri(1)]).toBeNull();
    expect(hang.tuDauNam).toBe(7);
    const tx = h.viecThuongXuyen.find((x) => x.nhiemVu.ma === 'CHUNG-11')!;
    expect(tx).toBeDefined();
    expect(tx.cac[viTri(2)]).toBe(true);
    expect(tx.cac[viTri(1)]).toBeNull();
    // Đơn vị không nhập số: hồ sơ không có khối số liệu, không có việc chung mới.
    const ub = await hoSo(b.thamDinh.k, b.dv.UB.id, { nam: 2027 });
    expect(ub.soLieu).toBeNull();
    expect(ub.viecThuongXuyen.map((x) => x.nhiemVu.ma)).not.toContain('CHUNG-11');
  });

  it('Excel số liệu: quý II có cột "S13. ... (vụ)" với số 7 và câu "13 số chung"; quý I vẫn 12 cột và "12 số chung"; bản cả năm ghi đúng từng quý', async () => {
    const k = b.thamDinh.k;
    const x2 = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { kyId: q2 }));
    const t2 = trangCua(x2, 'Số liệu');
    const cot2 = cotTen(t2);
    const tenCot = `S13. ${TEN_O} (vụ)`;
    expect(cot2.filter((c) => /^S\d\d\. /.test(c))).toHaveLength(13);
    expect(cot2).toContain(tenCot);
    const viTri = cot2.indexOf(tenCot);
    expect(viTri).toBe(14);
    const dongBnc = t2.find((d) => d[0] === b.dv.BNC.ten)!;
    expect(dongBnc[viTri]).toBe(7);
    expect(t2.find((d) => d[0] === b.dv.K1.ten)![viTri]).toBe('–');
    expect(t2.find((d) => String(d[0]).startsWith('Cộng'))![viTri]).toBe(7);
    expect(moiChu(trangCua(x2, 'Ghi chú'))).toContain('Chỉ gồm đơn vị phải nhập 13 số chung.');
    expect(moiChu(trangCua(x2, 'Ghi chú'))).not.toContain('12 số chung');

    const x1 = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { kyId: q1 }));
    const cot1 = cotTen(trangCua(x1, 'Số liệu'));
    expect(cot1.filter((c) => /^S\d\d\. /.test(c))).toHaveLength(12);
    expect(x1.xml).not.toContain('S13');
    expect(x1.xml).not.toContain(TEN_O);
    expect(moiChu(trangCua(x1, 'Ghi chú'))).toContain('Chỉ gồm đơn vị phải nhập 12 số chung.');

    const xn = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { nam: 2027 }));
    expect(cotTen(trangCua(xn, 'Cả năm'))).toContain(tenCot);
    expect(cotTen(trangCua(xn, 'Quý I')).filter((c) => /^S\d\d\. /.test(c))).toHaveLength(12);
    expect(cotTen(trangCua(xn, 'Quý II')).filter((c) => /^S\d\d\. /.test(c))).toHaveLength(13);
    const ghiChu = trangCua(xn, 'Ghi chú');
    expect(String(ghiChu.find((d) => d[0] === 'Quý I/2027')![1])).toContain('12 số chung');
    expect(String(ghiChu.find((d) => d[0] === 'Quý II/2027')![1])).toContain('13 số chung');
    const dongNam = trangCua(xn, 'Cả năm').find((d) => d[0] === b.dv.BNC.ten)!;
    expect(dongNam[cotTen(trangCua(xn, 'Cả năm')).indexOf(tenCot)]).toBe(7);
  });

  it('Excel nhiệm vụ: quý II có dòng CHUNG-11 (13 đơn vị có việc, 1 đã báo cáo); quý I không có; bản cả năm ghi "Không áp dụng" ở quý I', async () => {
    const k = b.lanhDao.k;
    const x2 = docXlsxCoKieu(await taiTepXuat(k, 'nhiem-vu.xlsx', { kyId: q2 }));
    const dm2 = trangCua(x2, 'Danh mục');
    const dong2 = dm2.find((d) => d[0] === 'CHUNG-11')!;
    expect(dong2).toBeDefined();
    const cot = cotTen(dm2, 'Mã');
    expect(dong2[cot.indexOf('Số đơn vị có việc này')]).toBe(13);
    expect(dong2[cot.indexOf('Thời hạn')]).toBe('Mỗi quý');
    expect(dong2[cot.indexOf('Đã báo cáo việc này quý II/2027')]).toBe(1);
    const tung2 = trangCua(x2, 'Từng đơn vị');
    const cotTung = cotTen(tung2);
    const cuaBnc = tung2.find((d) => d[0] === b.dv.BNC.ten && d[2] === 'CHUNG-11')!;
    expect(cuaBnc[3]).toBe(TEN_VIEC);
    expect(cuaBnc[cotTung.indexOf('Báo cáo quý II/2027')]).toBe('Đã báo cáo');
    expect(tung2.filter((d) => d[2] === 'CHUNG-11')).toHaveLength(13);

    const x1 = docXlsxCoKieu(await taiTepXuat(k, 'nhiem-vu.xlsx', { kyId: q1 }));
    expect(x1.xml).not.toContain('CHUNG-11');
    expect(x1.xml).not.toContain(TEN_VIEC);

    const xn = docXlsxCoKieu(await taiTepXuat(k, 'nhiem-vu.xlsx', { nam: 2027 }));
    const dmn = trangCua(xn, 'Danh mục');
    const cotN = cotTen(dmn, 'Mã');
    const dongN = dmn.find((d) => d[0] === 'CHUNG-11')!;
    expect(dongN[cotN.indexOf('Đã báo cáo việc này quý I/2027')]).toBe('Không áp dụng');
    expect(dongN[cotN.indexOf('Đã báo cáo việc này quý II/2027')]).toBe(1);
  });

  it('bản Word: quý II ghi "11 nhóm việc chung", có việc mới và ô mới; quý I vẫn "10 nhóm việc chung", không có cả hai', async () => {
    const k = b.thamDinh.k;
    const w2 = docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: q2 }));
    expect(w2.chu).toContain('2. Kết quả 11 nhóm việc chung');
    expect(w2.chu).toContain(`CHUNG-11. ${TEN_VIEC}`);
    expect(w2.chu).toContain(TEN_O);
    expect(w2.chu).not.toContain('12 số chung');
    const w1 = docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: q1 }));
    expect(w1.chu).toContain('2. Kết quả 10 nhóm việc chung');
    expect(w1.chu).not.toContain('CHUNG-11');
    expect(w1.chu).not.toContain(TEN_O);
    expect(w1.chu).not.toContain('13 số chung');
  });

  it('câu "Đơn vị không phải nhập N số chung": 13 ở quý II, 12 ở quý I', async () => {
    const k = b.thamDinh.k;
    const moi = await bangDonVi(k, { kyId: q2 });
    const cu = await bangDonVi(k, { kyId: q1 });
    expect((await moKhoa(k, moi.khongNhapSo.khoa!)).tieuDe).toContain('Đơn vị không phải nhập 13 số chung');
    expect((await moKhoa(k, cu.khongNhapSo.khoa!)).tieuDe).toContain('Đơn vị không phải nhập 12 số chung');
    expect(moi.khongNhapSo.khoa).not.toBe(cu.khongNhapSo.khoa);
  });
});
