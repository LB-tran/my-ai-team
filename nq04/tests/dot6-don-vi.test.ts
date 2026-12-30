// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.3 "việc không còn áp dụng", 21.6, 21.14 điểm 6 và 12).
//
// Điều phải giữ:
//   1. Xem trước không ghi gì; lệnh sửa chỉ đổi tên, loại, mục việc riêng, biểu số riêng. Không đổi `laMau`, không đổi
//      tên đăng nhập. Tên qua bộ chuẩn hóa (ký tự vô hình, khoảng trắng), không trùng đơn vị khác.
//   2. Ba giới hạn: đổi loại thì được (gõ xác nhận khi đã có số xác nhận), tổng toàn tỉnh không đổi; đổi việc có nhập số
//      chung hay không, đổi biểu số riêng: 409 khi đã có báo cáo hoặc số liệu nền đã gửi; bỏ một nhóm việc riêng: 409
//      khi báo cáo đã gửi có kết quả việc của nhóm đó.
//   3. Việc đã khai nay nằm ngoài tập việc của đơn vị (hoặc đã ẩn): chỉ đọc, ghi thì 409, tệp vẫn tải được theo quyền
//      cũ, người ngoài vẫn bị chặn, không tính vào đâu.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { ViecChiTiet, ViecCuaDonVi } from '@/core/kieu';
import type { DonViDeSua, XemTruocDonVi } from '@/core/kieu-quan-tri';
import { doi, ganTep, guiHoanThanh, idNhiemVu, khaiVaGui, layViec, luuViec, taiTep, themDauMat, themVanBan, traLaiViec, xacNhanViec, xoaMinhChung } from './helpers/dot-2';
import { datNenDaXacNhan, datNgayNghiepVu, layBaoCao, luuBaoCao } from './helpers/dot-3';
import { NGAY_K, bangDonVi, data, dungBoK, hoSo, soLieu, tongQuan } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { chupBo, docDonViSua, goiAnViec, goiHienViec, goiSuaDonVi, goiXemTruocDonVi, thanSuaDonVi, timViec } from './helpers/dot-6';
import { cauLoi, maLoi } from './helpers/khach';

const CAU_KHOA = 'Đơn vị đã có báo cáo đã gửi hoặc đã xác nhận nên không đổi được phần này. Cần đổi thì báo người hỗ trợ.';
const loiO = (res: { body: unknown }): { path: string; message: string }[] => ((res.body as { error?: { details?: { path: string; message: string }[] } }).error?.details ?? []);

describe('Sửa đơn vị: tên, xem trước, ba giới hạn (bộ K)', () => {
  let b: BoK;
  let q1: number;
  const xemTruoc = async (id: number, than: unknown): Promise<XemTruocDonVi> => data(await goiXemTruocDonVi(b.quanTri.k, id, than));
  const nhatKy = () => b.bo.db.nhatKy.findMany({ where: { hanhDong: 'don_vi.sua' }, orderBy: { id: 'asc' } });

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    q1 = b.ky.quy[1];
    // Báo cáo quý I đã xác nhận của đơn vị CA có kết quả một việc lặp lại thuộc nhóm IV.4.
    await b.datLai(1, 'CA', { viec: ['CA-02'] });
  });
  afterAll(async () => {
    await b.dong();
  });

  it('GET chỉ trả tên, loại, mục việc riêng, biểu số riêng, các cờ và phienBan; đơn vị không có thì 404', async () => {
    const d = await docDonViSua(b.quanTri.k, b.dv.CA.id);
    expect(Object.keys(d).sort()).toEqual(['bieuSoRieng', 'id', 'khoaPhanSoLieu', 'laMau', 'loai', 'mucViecRieng', 'mucViecRiengKhoa', 'phienBan', 'ten', 'tenCanLamSach'].sort());
    expect(d).toMatchObject({ ten: 'Cơ quan Mẫu K CA', loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.4'], bieuSoRieng: 'CONG_AN', laMau: false, tenCanLamSach: false, khoaPhanSoLieu: true, mucViecRiengKhoa: ['IV.4'], phienBan: 0 });
    expect(await docDonViSua(b.quanTri.k, b.dv.TC.id)).toMatchObject({ khoaPhanSoLieu: false, mucViecRiengKhoa: [] });
    expect((await b.quanTri.k.get('/api/quan-tri/don-vi/987654')).status).toBe(404);
    expect((await b.quanTri.k.get('/api/quan-tri/don-vi/abc')).status).toBe(400);
  });

  it('xem trước không ghi gì, kể cả khi nội dung sai hoặc lệnh sẽ bị từ chối', async () => {
    const truoc = JSON.stringify(await chupBo(b.bo));
    const id = b.dv.TC.id;
    expect(await xemTruoc(id, { ten: 'Cơ quan Mẫu K TC', loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.9'], bieuSoRieng: null })).toMatchObject({ soViecThem: 5, soViecBot: 6, soViecDaKhaiBiBot: 0, canXacNhan: false, khongLuuDuocVi: null });
    expect((await goiXemTruocDonVi(b.quanTri.k, id, { ten: '', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null })).status).toBe(400);
    expect((await goiXemTruocDonVi(b.quanTri.k, id, { ten: 'Xã Mẫu K1', loai: 'XA_PHUONG', mucViecRieng: [], bieuSoRieng: null })).status).toBe(400);
    expect((await xemTruoc(b.dv.CA.id, { ten: 'Cơ quan Mẫu K CA', loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.9'], bieuSoRieng: null })).khongLuuDuocVi).toBe(CAU_KHOA);
    expect(JSON.stringify(await chupBo(b.bo))).toBe(truoc);
  });

  it('đổi tên: qua bộ chuẩn hóa, tính lại cột tìm kiếm, không đổi tên đăng nhập và laMau; nhật ký có trước và sau', async () => {
    const id = b.dv.K6.id;
    const d = await docDonViSua(b.quanTri.k, id);
    // Khoảng trắng thừa, ký tự không độ rộng, dấu đổi chiều chữ, ký tự điều khiển: tên lưu phải sạch.
    const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ten: '  Xã   Mẫu\u200B K6\u202E  Đổi\u0007 Tên  ' }));
    expect(res.status, cauLoi(res)).toBe(200);
    const sau = (res.body as { data: DonViDeSua }).data;
    expect(sau).toMatchObject({ ten: 'Xã Mẫu K6 Đổi Tên', tenCanLamSach: false, laMau: false, phienBan: 1 });
    const dong = await b.bo.db.donVi.findUniqueOrThrow({ where: { id }, include: { taiKhoan: true } });
    expect([dong.ten, dong.tenKhongDau, dong.laMau, dong.taiKhoan!.tenDangNhap]).toEqual(['Xã Mẫu K6 Đổi Tên', 'xa mau k6 doi ten', false, 'dux_k6']);
    expect([...dong.ten].every((c) => c.codePointAt(0)! >= 0x20 && !/[\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/.test(c))).toBe(true);
    const nk = (await nhatKy()).at(-1)!;
    expect(nk).toMatchObject({ doiTuong: `don_vi:${id}`, tenDangNhap: 'quantri' });
    expect(nk.chiTiet).toMatchObject({ maDonVi: id, tenDonVi: 'Xã Mẫu K6 Đổi Tên', truoc: { ten: 'Xã Mẫu K6' }, sau: { ten: 'Xã Mẫu K6 Đổi Tên' }, soViecThem: 0, soViecBot: 0, soViecDaKhaiBiBot: 0 });
    // Đơn vị vẫn đăng nhập và làm việc bình thường dưới tên mới.
    expect((await layBaoCao(b.dv.K6.tk!.k, q1)).donVi.ten).toBe('Xã Mẫu K6 Đổi Tên');
  });

  it('tên trùng đơn vị khác (khác hoa thường, thêm khoảng trắng, chèn ký tự vô hình), tên rỗng, tên quá dài: 400 ở trường ten; trường lạ: 400', async () => {
    const id = b.dv.K7.id;
    const d = await docDonViSua(b.quanTri.k, id);
    const soNhatKy = (await nhatKy()).length;
    for (const ten of ['Xã Mẫu K2', 'xã mẫu k2', ' XÃ  MẪU   K2 ', 'Xã Mẫu\u200B K2', 'Xã Mẫu K2\u202E', 'Xã Mẫu K6 Đổi Tên']) {
      const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ten }));
      expect(res.status, JSON.stringify(ten)).toBe(400);
      expect(loiO(res), JSON.stringify(ten)).toEqual([{ path: 'ten', message: 'Đã có đơn vị khác mang tên này.' }]);
    }
    // Ký tự U+0000 bị chặn ngay ở cổng vào (quy tắc chung từ đợt 1), đường dẫn lỗi có tiền tố `body.`.
    const nul = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ten: 'Xã Mẫu\u0000 K7' }));
    expect([nul.status, loiO(nul).map((l) => l.path)]).toEqual([400, ['body.ten']]);
    for (const ten of ['', '   ', '\u200B\u200B', '\u0007\u0008', `Xã ${'a'.repeat(200)}`]) {
      const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ten }));
      expect(res.status, JSON.stringify(ten)).toBe(400);
      expect(loiO(res).map((l) => l.path), JSON.stringify(ten)).toEqual(['ten']);
    }
    for (const them of [{ laMau: true }, { tenDangNhap: 'dux_moi' }, { tenKhongDau: 'x' }, { id: b.dv.K1.id }, { nhapSo: false }]) {
      expect((await goiSuaDonVi(b.quanTri.k, id, { ...thanSuaDonVi(d), ...them })).status, JSON.stringify(them)).toBe(400);
    }
    for (const sai of [{ loai: 'KHAC' }, { mucViecRieng: 'IV.3' }, { bieuSoRieng: 'KHAC' }, { phienBan: '0' }, { phienBan: -1 }, { ten: 5 }]) {
      expect((await goiSuaDonVi(b.quanTri.k, id, { ...thanSuaDonVi(d), ...sai })).status, JSON.stringify(sai)).toBe(400);
    }
    expect((await docDonViSua(b.quanTri.k, id)).phienBan).toBe(d.phienBan);
    expect((await nhatKy()).length).toBe(soNhatKy);
    // Lưu lại đúng nội dung đang có: không ghi, không tăng phienBan, không thêm nhật ký.
    expect((await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d))).status).toBe(200);
    expect((await docDonViSua(b.quanTri.k, id)).phienBan).toBe(d.phienBan);
    expect((await nhatKy()).length).toBe(soNhatKy);
  });

  it('quy tắc loại và mục việc riêng như tệp danh sách: cơ quan riêng phải có mục, loại khác không được có mục hay biểu số riêng, mục lạ bị từ chối', async () => {
    const id = b.dv.TC.id;
    const d = await docDonViSua(b.quanTri.k, id);
    const sai: [Record<string, unknown>, string][] = [
      [{ mucViecRieng: [] }, 'mucViecRieng'],
      [{ mucViecRieng: ['IV.99'] }, 'mucViecRieng'],
      [{ mucViecRieng: ['IV.14'] }, 'mucViecRieng'],
      [{ loai: 'XA_PHUONG' }, 'mucViecRieng'],
      [{ loai: 'SO_NGANH', mucViecRieng: [], bieuSoRieng: 'TOA_AN' }, 'bieuSoRieng'],
    ];
    for (const [sua, truong] of sai) {
      const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, sua));
      expect(res.status, JSON.stringify(sua)).toBe(400);
      expect(loiO(res).map((l) => l.path), JSON.stringify(sua)).toEqual([truong]);
    }
    expect((await docDonViSua(b.quanTri.k, id)).phienBan).toBe(d.phienBan);
  });

  it('đổi loại đơn vị đã có số xác nhận: phải gõ đúng tên đang lưu; số của đơn vị ở kỳ đã khóa chuyển sang loại mới, tổng toàn tỉnh không đổi', async () => {
    const id = b.dv.K1.id;
    const tong = async () => {
      const s = await soLieu(b.thamDinh.k, { kyId: q1, chiTieu: 'S02' });
      return { toanTinh: s.noiDung!.toanTinh.so.giaTri, ...Object.fromEntries(s.noiDung!.theoLoai.map((t) => [t.loai, t.so.giaTri])) } as Record<string, number | null>;
    };
    const truoc = await tong();
    const d = await docDonViSua(b.quanTri.k, id);
    const moi = { loai: 'SO_NGANH' };
    const xt = await xemTruoc(id, { ten: d.ten, loai: 'SO_NGANH', mucViecRieng: [], bieuSoRieng: null });
    expect(xt).toMatchObject({ doiLoai: { tu: 'XA_PHUONG', den: 'SO_NGANH' }, doiNhapSo: null, doiBieuSoRieng: null, canXacNhan: true, chuoiXacNhan: 'Xã Mẫu K1', khongLuuDuocVi: null });
    expect(xt.cau.join(' ')).toContain('Số liệu của đơn vị ở mọi kỳ, kể cả kỳ đã khóa, sẽ chuyển sang loại mới trong các bảng tổng hợp. Tổng toàn tỉnh không đổi.');
    for (const xacNhan of [undefined, null, '', 'Xã Mẫu K2', 'SO_NGANH']) {
      const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ...moi, ...(xacNhan === undefined ? {} : { xacNhan }) }));
      expect(res.status, String(xacNhan)).toBe(400);
      expect(loiO(res)).toEqual([{ path: 'xacNhan', message: 'Gõ lại "Xã Mẫu K1" để xác nhận.' }]);
    }
    expect(await tong()).toEqual(truoc);
    const res = await goiSuaDonVi(b.quanTri.k, id, thanSuaDonVi(d, { ...moi, xacNhan: 'xã mẫu k1' }));
    expect(res.status, cauLoi(res)).toBe(200);
    const sau = await tong();
    // Số S02 quý I của K1 là 4 (bộ K): rời loại xã, phường sang sở, ngành.
    expect(sau.toanTinh).toBe(truoc.toanTinh);
    expect(sau.XA_PHUONG).toBe(truoc.XA_PHUONG! - 4);
    expect(sau.SO_NGANH).toBe(truoc.SO_NGANH! + 4);
    expect(sau.CO_QUAN_RIENG).toBe(truoc.CO_QUAN_RIENG);
    // Bảng từng đơn vị của kỳ đã khóa: dòng cộng toàn tỉnh không đổi.
    expect((await bangDonVi(b.thamDinh.k, { kyId: q1 })).cong[1]!.giaTri).toBe(truoc.toanTinh);
  });

  it('đơn vị đã có báo cáo hoặc số liệu nền đã gửi: đổi sang không nhập số chung, đổi biểu số riêng đều 409; đơn vị chưa gửi gì thì đổi được', async () => {
    const qt = b.quanTri.k;
    // K2: báo cáo quý đã xác nhận. Chuyển sang cơ quan riêng thuộc nhóm miễn việc chung (IV.3) là thôi nhập số.
    const k2 = await docDonViSua(qt, b.dv.K2.id);
    const thoiNhapSo = { loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.3'], xacNhan: k2.ten };
    expect(await xemTruoc(k2.id, { ten: k2.ten, loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.3'], bieuSoRieng: null })).toMatchObject({ doiNhapSo: { tu: true, den: false }, khongLuuDuocVi: CAU_KHOA });
    const r1 = await goiSuaDonVi(qt, k2.id, thanSuaDonVi(k2, thoiNhapSo));
    expect([r1.status, cauLoi(r1)]).toEqual([409, CAU_KHOA]);
    // UB (không nhập số, báo cáo quý I đã xác nhận): chuyển sang nhập số cũng bị từ chối.
    const ub = await docDonViSua(qt, b.dv.UB.id);
    const r2 = await goiSuaDonVi(qt, ub.id, thanSuaDonVi(ub, { mucViecRieng: ['IV.8'], xacNhan: ub.ten }));
    expect([r2.status, cauLoi(r2)]).toEqual([409, CAU_KHOA]);
    // CA: đổi hoặc bỏ biểu số riêng.
    const ca = await docDonViSua(qt, b.dv.CA.id);
    for (const bieuSoRieng of [null, 'TOA_AN']) {
      const r = await goiSuaDonVi(qt, ca.id, thanSuaDonVi(ca, { bieuSoRieng, xacNhan: ca.ten }));
      expect([r.status, cauLoi(r)], String(bieuSoRieng)).toEqual([409, CAU_KHOA]);
    }
    // TC chưa có báo cáo, chưa có số liệu nền: thêm biểu số riêng được.
    const tc = await docDonViSua(qt, b.dv.TC.id);
    expect((await goiSuaDonVi(qt, tc.id, thanSuaDonVi(tc, { bieuSoRieng: 'VIEN_KIEM_SAT' }))).status).toBe(200);
    // S3: số liệu nền còn nháp thì đổi sang không nhập số được; đã GỬI (chưa xác nhận) thì không.
    const s3 = await docDonViSua(qt, b.dv.S3.id);
    expect(s3.khoaPhanSoLieu).toBe(false);
    await datNenDaXacNhan(b.bo, b.ky, s3.id, { thuHoiNghin: 1, donTon: 1 }, 'DA_GUI');
    expect((await docDonViSua(qt, s3.id)).khoaPhanSoLieu).toBe(true);
    const r3 = await goiSuaDonVi(qt, s3.id, thanSuaDonVi(s3, thoiNhapSo));
    expect([r3.status, cauLoi(r3)]).toEqual([409, CAU_KHOA]);
    await datNenDaXacNhan(b.bo, b.ky, s3.id, { thuHoiNghin: 1, donTon: 1 }, 'TRA_LAI');
    const r4 = await goiSuaDonVi(qt, s3.id, thanSuaDonVi(s3, { loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.3'] }));
    expect(r4.status, cauLoi(r4)).toBe(200);
    expect((await bangDonVi(b.thamDinh.k, { kyId: q1 })).dong.map((x) => x.donVi.id)).not.toContain(s3.id);
  });

  it('21.14 điểm 6: bỏ nhóm việc riêng đã có kết quả trong báo cáo đã xác nhận thì 409; thêm nhóm thì luôn được; đổi loại kéo theo bỏ nhóm cũng 409', async () => {
    const qt = b.quanTri.k;
    const ca = await docDonViSua(qt, b.dv.CA.id);
    expect(ca.mucViecRiengKhoa).toEqual(['IV.4']);
    const truoc = JSON.stringify(await chupBo(b.bo));
    for (const sua of [{ mucViecRieng: ['IV.9'] }, { mucViecRieng: ['IV.9', 'IV.8'] }, { loai: 'SO_NGANH', mucViecRieng: [], bieuSoRieng: null }] as const) {
      const xt = await xemTruoc(ca.id, { ten: ca.ten, loai: ca.loai, bieuSoRieng: ca.bieuSoRieng, ...sua, mucViecRieng: [...sua.mucViecRieng] });
      expect(xt.mucViecRiengKhoa, JSON.stringify(sua)).toEqual(['IV.4']);
      const r = await goiSuaDonVi(qt, ca.id, thanSuaDonVi(ca, { ...sua, mucViecRieng: [...sua.mucViecRieng], xacNhan: ca.ten }));
      expect([r.status, cauLoi(r)], JSON.stringify(sua)).toEqual([409, CAU_KHOA]);
    }
    expect(JSON.stringify(await chupBo(b.bo))).toBe(truoc);
    const them = await goiSuaDonVi(qt, ca.id, thanSuaDonVi(ca, { mucViecRieng: ['IV.4', 'IV.9'] }));
    expect(them.status, cauLoi(them)).toBe(200);
    expect((them.body as { data: DonViDeSua }).data).toMatchObject({ mucViecRieng: ['IV.4', 'IV.9'], mucViecRiengKhoa: ['IV.4'], phienBan: ca.phienBan + 1 });
    // Kết quả việc đã chốt vẫn còn nguyên trong báo cáo quý I.
    expect(await b.bo.db.ketQuaViec.count({ where: { nhiemVu: { ma: 'CA-02' }, baoCaoKy: { donViId: ca.id, kyId: q1 } } })).toBe(1);
  });

  it('đơn vị mẫu: Quản trị sửa được tên, laMau vẫn là true', async () => {
    const mau = await b.themDonVi('Xã Mẫu Dữ Liệu Mẫu Đợt 6', null, { laMau: true });
    const d = await docDonViSua(b.quanTri.k, mau.id);
    expect(d.laMau).toBe(true);
    const res = await goiSuaDonVi(b.quanTri.k, mau.id, thanSuaDonVi(d, { ten: 'Xã Mẫu Dữ Liệu Mẫu Đã Sửa' }));
    expect(res.status).toBe(200);
    expect((await b.bo.db.donVi.findUniqueOrThrow({ where: { id: mau.id } })).laMau).toBe(true);
  });

  it('INFO-94: tên đang lưu có ký tự vô hình thì trang sửa báo "cần làm sạch"; lưu lại (không đổi gì khác) là sạch', async () => {
    const ban = 'Xã Mẫu\u200B Tên Bẩn';
    const d0 = await b.bo.db.donVi.create({ data: { ten: ban, tenKhongDau: 'xa mau ten ban', loai: 'XA_PHUONG' } });
    const d = await docDonViSua(b.quanTri.k, d0.id);
    expect(d.tenCanLamSach).toBe(true);
    const res = await goiSuaDonVi(b.quanTri.k, d0.id, thanSuaDonVi(d));
    expect(res.status, cauLoi(res)).toBe(200);
    expect((await b.bo.db.donVi.findUniqueOrThrow({ where: { id: d0.id } })).ten).toBe('Xã Mẫu Tên Bẩn');
    expect((await docDonViSua(b.quanTri.k, d0.id)).tenCanLamSach).toBe(false);
  });
});

describe('Việc không còn áp dụng: chỉ đọc, tệp theo quyền cũ, không tính vào đâu (bộ K)', () => {
  let b: BoK;
  let idBtc02: number;
  let viec: ViecChiTiet;
  let tepId: number;
  const tc = () => b.dv.TC.tk!.k;

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    idBtc02 = await idNhiemVu(b.bo.db, 'BTC-02');
    // Đơn vị TC (nhóm IV.8) khai xong việc BTC-02 có tệp PDF, đang chờ xác nhận.
    viec = await khaiVaGui(tc(), idBtc02, '2027-07-01', 'Lý do chậm (mẫu).');
    tepId = viec.minhChung.find((m) => m.tep)!.tep!.id;
  });
  afterAll(async () => {
    await b.dong();
  });

  it('trước khi đổi nhóm: việc được tính ở "chờ xác nhận"; xem trước nêu 1 việc đã khai sẽ thành không còn áp dụng và đòi gõ tên đơn vị', async () => {
    expect(doi<{ viec: number }>(await b.thamDinh.k.get('/api/tham-dinh/dem')).viec).toBe(1);
    const d = await docDonViSua(b.quanTri.k, b.dv.TC.id);
    const xt = data<XemTruocDonVi>(await goiXemTruocDonVi(b.quanTri.k, d.id, { ten: d.ten, loai: d.loai, mucViecRieng: ['IV.9'], bieuSoRieng: null }));
    expect(xt).toMatchObject({ soViecThem: 5, soViecBot: 6, soViecDaKhaiBiBot: 1, canXacNhan: true, chuoiXacNhan: 'Cơ quan Mẫu K TC', khongLuuDuocVi: null });
    expect(xt.cau).toContain('1 việc đơn vị đã khai sẽ thành "không còn áp dụng": chỉ xem được, không tính vào đâu.');
    const thieu = await goiSuaDonVi(b.quanTri.k, d.id, thanSuaDonVi(d, { mucViecRieng: ['IV.9'] }));
    expect(thieu.status).toBe(400);
    expect(loiO(thieu).map((l) => l.path)).toEqual(['xacNhan']);
    const duoc = await goiSuaDonVi(b.quanTri.k, d.id, thanSuaDonVi(d, { mucViecRieng: ['IV.9'], xacNhan: 'Cơ quan Mẫu K TC' }));
    expect(duoc.status, cauLoi(duoc)).toBe(200);
    const nk = await b.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'don_vi.sua' }, orderBy: { id: 'desc' } });
    expect(nk.chiTiet).toMatchObject({ truoc: { mucViecRieng: ['IV.8'] }, sau: { mucViecRieng: ['IV.9'] }, soViecThem: 5, soViecBot: 6, soViecDaKhaiBiBot: 1 });
  });

  it('đơn vị: việc cũ nằm ở khối "không còn áp dụng", mở xem được (chỉ đọc), không còn trong danh sách phải làm; việc cũ chưa khai thì 404', async () => {
    const ds = doi<ViecCuaDonVi>(await tc().get('/api/viec-cua-toi'));
    expect(ds.khongConApDung.map((v) => v.nhiemVu.ma)).toEqual(['BTC-02']);
    expect(ds.coThoiHan.map((v) => v.nhiemVu.ma).filter((m) => m.startsWith('BTC'))).toEqual([]);
    expect(ds.coThoiHan.map((v) => v.nhiemVu.ma)).toContain('UBKT-01');
    const ct = await layViec(tc(), idBtc02);
    expect(ct).toMatchObject({ khongConApDung: true, duocSua: false, trangThai: 'CHO_XAC_NHAN', ngayXongThucTe: '2027-07-01', lyDoCham: 'Lý do chậm (mẫu).' });
    expect(ct.minhChung.map((m) => m.tep?.id)).toEqual([tepId]);
    expect((await tc().get(`/api/viec-cua-toi/${await idNhiemVu(b.bo.db, 'BTC-03')}`)).status).toBe(404);
  });

  it('mọi lệnh ghi vào việc không còn áp dụng: 409, không đổi một dòng nào', async () => {
    const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    const mcId = viec.minhChung[0]!.id;
    const lenh = [
      await luuViec(tc(), idBtc02, { phienBan: viec.phienBan }),
      await guiHoanThanh(tc(), idBtc02, '2027-07-02', { phienBan: viec.phienBan }),
      await themVanBan(tc(), idBtc02),
      await themDauMat(tc(), idBtc02),
      await taiTep(tc(), idBtc02),
      await ganTep(tc(), mcId),
      await xoaMinhChung(tc(), mcId),
    ];
    expect(lenh.map((r) => r.status)).toEqual(lenh.map(() => 409));
    // Phòng 2 cũng không xác nhận, trả lại được một việc không còn áp dụng.
    const xn = await xacNhanViec(b.thamDinh.k, viec.id!, { phienBan: viec.phienBan });
    expect(xn.status, cauLoi(xn)).toBe(409);
    expect((await traLaiViec(b.thamDinh.k, viec.id!, viec.phienBan)).status).toBe(409);
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(truoc);
  });

  it('tệp minh chứng: đơn vị và người của Ban vẫn tải được; đơn vị khác và Quản trị vẫn bị chặn', async () => {
    for (const k of [tc(), b.thamDinh.k, b.lanhDao.k]) {
      const res = await k.get(`/api/tep/${tepId}`, { nhiPhan: true });
      expect(res.status).toBe(200);
      expect((res.body as Buffer).subarray(0, 5).toString('latin1')).toBe('%PDF-');
    }
    for (const k of [b.dv.K1.tk!.k, b.dv.CA.tk!.k, b.quanTri.k]) expect((await k.get(`/api/tep/${tepId}`)).status).toBe(404);
  });

  it('người của Ban: thấy việc ở khối "không còn áp dụng" của trang việc và hồ sơ đơn vị, mở xem được; việc không còn được đếm ở đâu', async () => {
    const td = b.thamDinh.k;
    const ds = doi<ViecCuaDonVi>(await td.get(`/api/don-vi/${b.dv.TC.id}/viec`));
    expect(ds.khongConApDung.map((v) => v.nhiemVu.ma)).toEqual(['BTC-02']);
    const ct = doi<ViecChiTiet>(await td.get(`/api/don-vi/${b.dv.TC.id}/viec/${idBtc02}`));
    expect(ct).toMatchObject({ khongConApDung: true, duocSua: false });
    const hs = await hoSo(td, b.dv.TC.id, { nam: 2027 });
    expect(hs.khongConApDung.map((v) => v.nhiemVu.ma)).toEqual(['BTC-02']);
    expect(hs.viecRieng.map((v) => v.nhiemVu.ma).filter((m) => m.startsWith('BTC'))).toEqual([]);
    // Không còn trong hàng chờ xác nhận, không còn trong số đếm của Tổng quan.
    expect(doi<{ viec: number }>(await td.get('/api/tham-dinh/dem')).viec).toBe(0);
    const tq = await tongQuan(td, { kyId: b.ky.quy[2] });
    expect(tq.viecCanXuLy.find((v) => v.ma === 'VIEC_CHO_XAC_NHAN')?.so.giaTri ?? 0).toBe(0);
    const btc = tq.viecRieng.find((n) => n.nhom.ma === 'BTC')!;
    expect(btc.soDonVi.giaTri).toBe(0);
    // Quản trị không mở được việc của đơn vị dù là việc không còn áp dụng.
    expect((await b.quanTri.k.get(`/api/don-vi/${b.dv.TC.id}/viec/${idBtc02}`)).status).toBe(403);
  });

  it('trả đơn vị về nhóm cũ: việc trở lại bình thường, dữ liệu đã khai còn nguyên', async () => {
    const d = await docDonViSua(b.quanTri.k, b.dv.TC.id);
    expect((await goiSuaDonVi(b.quanTri.k, d.id, thanSuaDonVi(d, { mucViecRieng: ['IV.8'] }))).status).toBe(200);
    const ct = await layViec(tc(), idBtc02);
    expect(ct).toMatchObject({ khongConApDung: false, trangThai: 'CHO_XAC_NHAN', ngayXongThucTe: '2027-07-01', phienBan: viec.phienBan });
    expect(ct.minhChung.map((m) => m.tep?.id)).toEqual([tepId]);
    expect(doi<{ viec: number }>(await b.thamDinh.k.get('/api/tham-dinh/dem')).viec).toBe(1);
  });

  it('việc có thời hạn bị ẩn sau khi đơn vị đã khai: đơn vị đã khai xem được (chỉ đọc), ghi thì 409; đơn vị chưa khai thì 404; hiện lại là như cũ', async () => {
    const qt = b.quanTri.k;
    const k1 = b.dv.K1.tk!.k;
    const idChung02 = await idNhiemVu(b.bo.db, 'CHUNG-02');
    const daKhai = await khaiVaGui(k1, idChung02, '2027-07-05', 'Lý do chậm (mẫu).');
    let v = await timViec(qt, 'CHUNG-02');
    expect(v.soDonViDaKhai).toBe(1);
    v = doi(await goiAnViec(qt, v.id, v.phienBan));
    expect(v.anTuLuc).not.toBeNull();

    const ct = await layViec(k1, idChung02);
    expect(ct).toMatchObject({ khongConApDung: true, duocSua: false, trangThai: 'CHO_XAC_NHAN' });
    expect(doi<ViecCuaDonVi>(await k1.get('/api/viec-cua-toi')).khongConApDung.map((x) => x.nhiemVu.ma)).toEqual(['CHUNG-02']);
    expect((await themVanBan(k1, idChung02)).status).toBe(409);
    expect((await xacNhanViec(b.thamDinh.k, daKhai.id!, { phienBan: daKhai.phienBan })).status).toBe(409);
    expect((await k1.get(`/api/tep/${daKhai.minhChung[0]!.tep!.id}`, { nhiPhan: true })).status).toBe(200);
    // Đơn vị chưa khai: việc đã ẩn không còn với họ.
    expect((await b.dv.K2.tk!.k.get(`/api/viec-cua-toi/${idChung02}`)).status).toBe(404);
    expect(doi<ViecCuaDonVi>(await b.dv.K2.tk!.k.get('/api/viec-cua-toi')).coThoiHan.map((x) => x.nhiemVu.ma)).not.toContain('CHUNG-02');
    // Tổng quan: việc đã ẩn ra khỏi danh sách việc chung.
    expect((await tongQuan(b.thamDinh.k, { kyId: b.ky.quy[2] })).viecChung.map((x) => x.nhiemVu.ma)).not.toContain('CHUNG-02');

    doi(await goiHienViec(qt, v.id, v.phienBan));
    expect(await layViec(k1, idChung02)).toMatchObject({ khongConApDung: false, trangThai: 'CHO_XAC_NHAN', phienBan: daKhai.phienBan });
    expect((await b.dv.K2.tk!.k.get(`/api/viec-cua-toi/${idChung02}`)).status).toBe(200);
  });

  it('đơn vị thôi nhập số chung khi còn bản nháp có số: số cũ không hiện, không vào tổng, và trở lại nguyên vẹn khi đổi về', async () => {
    const qt = b.quanTri.k;
    const s3 = b.dv.S3;
    expect(maLoi(await luuBaoCao(s3.tk!.k, b.ky.quy[2], { so: { S01: 5 } }))).toBeUndefined();
    const d = await docDonViSua(qt, s3.id);
    expect((await goiSuaDonVi(qt, s3.id, thanSuaDonVi(d, { loai: 'CO_QUAN_RIENG', mucViecRieng: ['IV.3'] }))).status).toBe(200);
    expect((await layBaoCao(s3.tk!.k, b.ky.quy[2])).soLieu).toEqual([]);
    expect(await b.bo.db.soLieu.count({ where: { baoCaoKy: { donViId: s3.id }, chiTieu: { ma: 'S01' }, giaTri: 5n } })).toBe(1);
    const d2 = await docDonViSua(qt, s3.id);
    expect((await goiSuaDonVi(qt, s3.id, thanSuaDonVi(d2, { loai: 'SO_NGANH', mucViecRieng: [] }))).status).toBe(200);
    expect((await layBaoCao(s3.tk!.k, b.ky.quy[2])).soLieu.find((s) => s.chiTieu.ma === 'S01')!.giaTri).toBe(5);
  });
});
