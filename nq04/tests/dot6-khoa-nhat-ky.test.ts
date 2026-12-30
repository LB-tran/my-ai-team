// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.9, 21.14 điểm 2): khóa lạc quan và nhật ký của các lệnh quản trị.
//
// Điều phải giữ:
//   1. `phienBan` cũ: 409, không ghi; hai lệnh cùng lúc trên một đối tượng: đúng một lệnh thành công.
//   2. Mỗi lệnh thành công ghi đúng một dòng nhật ký, trong cùng giao dịch với việc ghi dữ liệu; lệnh bị từ chối, lệnh
//      xem trước, lệnh không đổi gì: không dòng nào.
//   3. Mười một trong mười hai mã của đợt 6 có dòng ở đây (`sao_luu.phuc_hoi`: tests/dot6-phuc-hoi.test.ts).
//   4. `danh_muc.sua_*` và `don_vi.sua` giữ nội dung trước và sau; nhật ký không có số liệu của đơn vị, mật khẩu,
//      đường dẫn tuyệt đối.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { CAC_HANH_DONG, TEN_HANH_DONG } from '@/core/nhan';
import { choSaoLuuXong } from './helpers/bang-endpoint';
import { datNgayNghiepVu } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import {
  MA_DOT_6,
  NGUONG_GOC_6,
  chupBo,
  docDonViSua,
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
  themO,
  themViec,
  timO,
  timViec,
} from './helpers/dot-6';
import { maLoi } from './helpers/khach';
import type { Khach } from './helpers/khach';

const G = '/api/quan-tri';

describe('Khóa lạc quan của việc, ô số, đơn vị (bộ K)', () => {
  let b: BoK;
  let qt: Khach;
  let q2: number;
  const soNhatKy = () => b.bo.db.nhatKy.count({ where: { hanhDong: { in: [...MA_DOT_6] } } });

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    qt = b.quanTri.k;
    q2 = b.ky.quy[2];
  });
  afterAll(async () => {
    await b.dong();
  });

  it('phienBan cũ (hoặc chưa tới): sửa, ẩn, hiện lại của việc, ô, đơn vị đều 409 CONFLICT, không ghi gì, không nhật ký', async () => {
    const v = await timViec(qt, 'HDND-02');
    const o = await timO(qt, 'S12');
    const d = await docDonViSua(qt, b.dv.TC.id);
    // Đưa cả ba lên phienBan 1 để có "số cũ" thật.
    expect((await goiSuaViec(qt, v.id, thanSuaViec(v, { canNop: 'Cần nộp đã sửa (mẫu).' }))).status).toBe(200);
    expect((await goiSuaO(qt, o.id, thanSuaO(o, { canCu: 'Căn cứ đã sửa (mẫu).' }))).status).toBe(200);
    expect((await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Cơ quan Mẫu K TC Đã Sửa' }))).status).toBe(200);

    const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    for (const pb of [v.phienBan, v.phienBan + 2, 999]) {
      const lenh = [
        await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: 'Nội dung ghi đè (mẫu).', phienBan: pb })),
        await goiAnViec(qt, v.id, pb),
        await goiHienViec(qt, v.id, pb),
        await goiSuaO(qt, o.id, thanSuaO(o, { ten: 'Tên ghi đè (mẫu)', phienBan: pb })),
        await goiAnO(qt, o.id, pb),
        await goiHienO(qt, o.id, pb),
        await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Tên ghi đè (mẫu)', phienBan: pb })),
      ];
      expect(lenh.map((r) => [r.status, maLoi(r)]), String(pb)).toEqual(lenh.map(() => [409, 'CONFLICT']));
    }
    // Sửa với phienBan cũ mà nội dung không đổi gì so với bản đang lưu cũng không được coi là xong.
    const vMoi = await timViec(qt, 'HDND-02');
    expect((await goiSuaViec(qt, v.id, thanSuaViec(vMoi, { phienBan: v.phienBan }))).status).toBe(409);
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(truoc);
  });

  it('phienBan không phải số nguyên không âm: 400', async () => {
    const v = await timViec(qt, 'HDND-03');
    for (const pb of [-1, 1.5, '0', null, undefined, 1e20, true]) {
      expect((await qt.post(`${G}/nhiem-vu/${v.id}/an`, pb === undefined ? {} : { phienBan: pb })).status, String(pb)).toBe(400);
      expect((await qt.post(`${G}/chi-tieu/${(await timO(qt, 'S06')).id}/an`, pb === undefined ? {} : { phienBan: pb })).status, String(pb)).toBe(400);
    }
    expect((await qt.post(`${G}/nhiem-vu/${v.id}/an`, { phienBan: v.phienBan, them: 1 })).status).toBe(400);
    expect((await timViec(qt, 'HDND-03')).anTuLuc).toBeNull();
  });

  it('hai lệnh cùng lúc trên cùng một việc, một ô, một đơn vị: đúng một lệnh 200, lệnh kia 409; nhật ký thêm đúng một dòng mỗi cặp', async () => {
    const cap: [string, () => Promise<[{ status: number }, { status: number }]>][] = [
      ['hai lệnh sửa việc', async () => {
        const v = await timViec(qt, 'HDND-03');
        return Promise.all([goiSuaViec(qt, v.id, thanSuaViec(v, { canNop: 'Bản A (mẫu).' })), goiSuaViec(qt, v.id, thanSuaViec(v, { canNop: 'Bản B (mẫu).' }))]);
      }],
      ['sửa và ẩn việc', async () => {
        const v = await timViec(qt, 'HDND-03');
        return Promise.all([goiSuaViec(qt, v.id, thanSuaViec(v, { canNop: 'Bản C (mẫu).' })), goiAnViec(qt, v.id, v.phienBan)]);
      }],
      ['hai lệnh ẩn ô', async () => {
        const o = await timO(qt, 'S06');
        return Promise.all([goiAnO(qt, o.id, o.phienBan), goiAnO(qt, o.id, o.phienBan)]);
      }],
      ['sửa và ẩn ô', async () => {
        const o = await timO(qt, 'S02');
        return Promise.all([goiSuaO(qt, o.id, thanSuaO(o, { canCu: 'Bản D (mẫu).' })), goiAnO(qt, o.id, o.phienBan)]);
      }],
      ['hai lệnh sửa đơn vị', async () => {
        const d = await docDonViSua(qt, b.dv.S3.id);
        return Promise.all([goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Sở Mẫu K3 Bản A' })), goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Sở Mẫu K3 Bản B' }))]);
      }],
    ];
    for (const [ten, chay] of cap) {
      const truoc = await soNhatKy();
      const ket = (await chay()).map((r) => r.status).sort();
      expect(ket, ten).toEqual([200, 409]);
      expect(await soNhatKy(), ten).toBe(truoc + 1);
    }
  });

  it('hai lệnh thêm cùng lúc: hai việc nhận hai mã khác nhau hoặc một lệnh bị từ chối; hai ô cùng mã thì đúng một ô được tạo; không lỗi 500, không trùng mã', async () => {
    const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'CHUNG' } })).id;
    const than = { ...thanViec({ chuKy: 'MOI_QUY' }), nhomId };
    const viec = await Promise.all([goiThemViec(qt, than), goiThemViec(qt, than), goiThemViec(qt, than)]);
    expect(viec.every((r) => [201, 409].includes(r.status)), JSON.stringify(viec.map((r) => r.status))).toBe(true);
    const maMoi = (await b.bo.db.nhiemVu.findMany({ where: { nhomId }, select: { ma: true } })).map((x) => x.ma);
    expect(new Set(maMoi).size).toBe(maMoi.length);
    expect(maMoi.length).toBe(10 + viec.filter((r) => r.status === 201).length);

    const o = await Promise.all([goiThemO(qt, { ...thanO({ ma: 'S13' }), tuKyId: q2 }), goiThemO(qt, { ...thanO({ ma: 'S13' }), tuKyId: q2 })]);
    expect(o.map((r) => r.status).sort()).toEqual([201, 400]);
    expect(await b.bo.db.chiTieu.count({ where: { ma: 'S13' } })).toBe(1);
  });
});

describe('Nhật ký của các lệnh quản trị đợt 6 (bộ K)', () => {
  let b: BoK;
  let qt: Khach;
  let q2: number;
  const SO_LA = 76_543_219;
  const dong = (hanhDong?: string) => b.bo.db.nhatKy.findMany({ where: { hanhDong: hanhDong ?? { in: [...MA_DOT_6] } }, orderBy: { id: 'asc' } });

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    qt = b.quanTri.k;
    q2 = b.ky.quy[2];
    // Một con số dễ nhận ra trong báo cáo của đơn vị: không được xuất hiện ở bất kỳ dòng nhật ký nào.
    await b.datLai(1, 'K1', { so: { S01: SO_LA, S02: SO_LA } });
  });
  afterAll(async () => {
    await b.dong();
  });

  it('mười hai mã của đợt 6 đều thuộc bảng hành động và có tên tiếng Việt', () => {
    for (const ma of MA_DOT_6) {
      expect(CAC_HANH_DONG as readonly string[], ma).toContain(ma);
      expect((TEN_HANH_DONG as Record<string, string>)[ma], ma).toMatch(/\p{L}/u);
    }
  });

  it('mỗi lệnh thành công ghi đúng một dòng: đúng mã, đúng người, đúng đối tượng; lệnh sửa giữ trước và sau', async () => {
    const o = await themO(qt, q2, { ma: 'S13' });
    const o2 = (await goiSuaO(qt, o.id, thanSuaO(o, { ten: 'Tên ô đã sửa (mẫu)', canCu: 'Căn cứ đã sửa (mẫu).' }))).body as { data: typeof o };
    const o3 = (await goiAnO(qt, o.id, o2.data.phienBan)).body as { data: typeof o };
    expect((await goiHienO(qt, o.id, o3.data.phienBan)).status).toBe(200);
    const v = await themViec(b.bo, qt, 'CHUNG', { chuKy: 'MOI_QUY' });
    const v2 = (await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: 'Nội dung đã sửa (mẫu).', canNop: 'Cần nộp đã sửa (mẫu).' }))).body as { data: typeof v };
    const v3 = (await goiAnViec(qt, v.id, v2.data.phienBan)).body as { data: typeof v };
    expect((await goiHienViec(qt, v.id, v3.data.phienBan)).status).toBe(200);
    const moi = { ...NGUONG_GOC_6, tangGiam: { boiSo: 6, giaTriToiThieu: 10 } };
    expect((await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: moi })).status).toBe(200);
    const d = await docDonViSua(qt, b.dv.TC.id);
    expect((await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Cơ quan Mẫu K TC Mới' }))).status).toBe(200);
    expect((await qt.post(`${G}/sao-luu`)).status).toBe(202);
    await choSaoLuuXong(b.bo);

    const nk = await dong();
    expect(nk.map((x) => x.hanhDong)).toEqual([
      'danh_muc.them_o',
      'danh_muc.sua_o',
      'danh_muc.an_o',
      'danh_muc.hien_o',
      'danh_muc.them_viec',
      'danh_muc.sua_viec',
      'danh_muc.an_viec',
      'danh_muc.hien_viec',
      'cau_hinh.sua',
      'don_vi.sua',
      'sao_luu.tao',
    ]);
    for (const x of nk) expect([x.tenDangNhap, x.quyen, x.taiKhoanId], x.hanhDong).toEqual(['quantri', 'QUAN_TRI', b.quanTri.id]);
    expect(nk.slice(0, 4).map((x) => x.doiTuong)).toEqual(Array(4).fill(`chi_tieu:${o.id}`));
    expect(nk.slice(4, 8).map((x) => x.doiTuong)).toEqual(Array(4).fill(`nhiem_vu:${v.id}`));
    expect(nk[8]!.doiTuong).toBe('cau_hinh:nguong');
    expect(nk[9]!.doiTuong).toBe(`don_vi:${d.id}`);
    expect(nk[10]!.doiTuong).toMatch(/^sao_luu:nq04-\d{8}-\d{6}\.db$/);

    // Sửa: chỉ các trường đã đổi, mỗi trường có trước và sau.
    expect(nk[1]!.chiTiet).toMatchObject({ maO: 'S13', truoc: { ten: o.ten, canCu: o.canCu }, sau: { ten: 'Tên ô đã sửa (mẫu)', canCu: 'Căn cứ đã sửa (mẫu).' } });
    expect(nk[5]!.chiTiet).toMatchObject({ maViec: v.ma, truoc: { noiDung: v.noiDung, canNop: v.canNop }, sau: { noiDung: 'Nội dung đã sửa (mẫu).', canNop: 'Cần nộp đã sửa (mẫu).' } });
    // Ẩn, hiện lại: thời điểm ẩn trước và sau.
    expect(nk[2]!.chiTiet).toMatchObject({ maO: 'S13', truoc: { anTuLuc: null }, sau: { anTuLuc: expect.stringMatching(/^2027-07-15T/) } });
    expect(nk[3]!.chiTiet).toMatchObject({ maO: 'S13', truoc: { anTuLuc: expect.stringMatching(/^2027-07-15T/) }, sau: { anTuLuc: null } });
    expect(nk[6]!.chiTiet).toMatchObject({ maViec: v.ma, truoc: { anTuLuc: null } });
    expect(nk[7]!.chiTiet).toMatchObject({ maViec: v.ma, sau: { anTuLuc: null } });
    expect(nk[8]!.chiTiet).toEqual({ truoc: NGUONG_GOC_6, sau: moi });
    expect(nk[9]!.chiTiet).toMatchObject({ truoc: { ten: 'Cơ quan Mẫu K TC' }, sau: { ten: 'Cơ quan Mẫu K TC Mới' } });
    expect(nk[10]!.chiTiet).toMatchObject({ lyDo: 'quan_tri', ketQua: 'DAT', soTepThieu: 0, soTepKhoHong: 0 });
    expect(Object.keys(nk[10]!.chiTiet as object).sort()).toEqual(['gioChup', 'ketQua', 'kichThuoc', 'lyDo', 'soBanDaBo', 'soTepKhoHong', 'soTepMoiChep', 'soTepThieu']);
  });

  it('lệnh bị từ chối (400, 403, 404, 409), lệnh xem trước, lệnh không đổi gì: không dòng nhật ký nào, không đổi dữ liệu', async () => {
    const truoc = (await dong()).length;
    const anh = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    const o = await timO(qt, 'S13');
    const v = await timViec(qt, 'CHUNG-11');
    const d = await docDonViSua(qt, b.dv.TC.id);
    const nguong = { ...NGUONG_GOC_6, tangGiam: { boiSo: 6, giaTriToiThieu: 10 } };
    const lenh: [number, { status: number }][] = [
      [400, await goiThemO(qt, { ...thanO({ ma: 'S13' }), tuKyId: q2 })],
      [400, await goiThemO(qt, { ...thanO({ ma: 'sai mã' }), tuKyId: q2 })],
      [400, await goiSuaO(qt, o.id, thanSuaO(o, { ten: '' }))],
      [409, await goiSuaO(qt, o.id, thanSuaO(o, { phienBan: o.phienBan - 1, ten: 'x' }))],
      [404, await goiSuaO(qt, 987_654, thanSuaO(o))],
      [409, await goiHienO(qt, o.id, o.phienBan)],
      [409, await goiAnO(qt, (await timO(qt, 'S03')).id, (await timO(qt, 'S03')).phienBan)],
      [400, await goiThemViec(qt, { ...thanViec({ chuKy: 'KHONG', hanNgay: null }), nhomId: 1 })],
      [404, await goiSuaViec(qt, 987_654, thanSuaViec(v))],
      [409, await goiHienViec(qt, v.id, v.phienBan)],
      [404, await goiAnViec(qt, 987_654, 0)],
      [400, await goiSuaNguong(qt, { dangCo: nguong, nguong: { ...nguong, cao: { ...nguong.cao, boiSo: 1 } } })],
      [409, await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong })],
      [400, await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Xã Mẫu K1' }))],
      [404, await goiSuaDonVi(qt, 987_654, thanSuaDonVi(d))],
      [403, await b.thamDinh.k.post(`${G}/sao-luu`)],
      [403, await b.lanhDao.k.post(`${G}/chi-tieu/${o.id}/an`, { phienBan: o.phienBan })],
      [403, await b.dv.K1.tk!.k.goi('PUT', `${G}/nguong`, { body: { dangCo: nguong, nguong: NGUONG_GOC_6 } })],
      // Không đổi gì: 200 nhưng không ghi.
      [200, await goiSuaO(qt, o.id, thanSuaO(o))],
      [200, await goiSuaViec(qt, v.id, thanSuaViec(v))],
      [200, await goiSuaNguong(qt, { dangCo: nguong, nguong })],
      [200, await goiSuaDonVi(qt, d.id, thanSuaDonVi(d))],
      // Xem trước.
      [200, await qt.post(`${G}/chi-tieu/xem-truoc`, { bieuSoRieng: null, tuKyId: q2 })],
      [200, await qt.post(`${G}/nhiem-vu/xem-truoc`, { id: v.id, hanNgay: '2027-01-31', chuKy: 'KHONG', batBuocBanPdf: true, chiDanhDauMat: false })],
      [200, await goiXemTruocDonVi(qt, d.id, { ten: d.ten, loai: 'SO_NGANH', mucViecRieng: [], bieuSoRieng: null })],
    ];
    expect(lenh.map(([, r]) => r.status)).toEqual(lenh.map(([ma]) => ma));
    expect((await dong()).length).toBe(truoc);
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(anh);
  });

  it('cùng một giao dịch: khi không ghi được dòng nhật ký thì lệnh cũng không ghi dữ liệu (thêm, sửa, ẩn việc và ô; ngưỡng; đơn vị)', async () => {
    const o = await timO(qt, 'S13');
    const v = await timViec(qt, 'CHUNG-11');
    const d = await docDonViSua(qt, b.dv.TC.id);
    const nguong = { ...NGUONG_GOC_6, tangGiam: { boiSo: 6, giaTriToiThieu: 10 } };
    const anh = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    // Trong CSDL thử: chặn mọi dòng nhật ký mới của đợt 6 (trừ sao lưu).
    await b.bo.db.$executeRawUnsafe(
      `CREATE TRIGGER thu_chan_nhat_ky_dot_6 BEFORE INSERT ON nhat_ky WHEN NEW.hanhDong LIKE 'danh_muc.%' OR NEW.hanhDong IN ('cau_hinh.sua', 'don_vi.sua') BEGIN SELECT RAISE(ABORT, 'thu: khong ghi duoc nhat ky'); END`,
    );
    try {
      const nhomId = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'CHUNG' } })).id;
      const lenh = [
        await goiThemO(qt, { ...thanO({ ma: 'S14' }), tuKyId: q2 }),
        await goiSuaO(qt, o.id, thanSuaO(o, { ten: 'Không được lưu (mẫu)' })),
        await goiAnO(qt, o.id, o.phienBan),
        await goiThemViec(qt, { ...thanViec({ chuKy: 'MOI_QUY' }), nhomId }),
        await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: 'Không được lưu (mẫu).' })),
        await goiAnViec(qt, v.id, v.phienBan),
        await goiSuaNguong(qt, { dangCo: nguong, nguong: NGUONG_GOC_6 }),
        await goiSuaDonVi(qt, d.id, thanSuaDonVi(d, { ten: 'Không Được Lưu Mẫu' })),
      ];
      expect(lenh.map((r) => r.status)).toEqual(lenh.map(() => 500));
      // Lỗi 500 không lộ chữ của CSDL.
      for (const r of lenh) expect(JSON.stringify(r.body)).not.toMatch(/thu: khong ghi|SQLITE|prisma|nhat_ky/i);
    } finally {
      await b.bo.db.$executeRawUnsafe('DROP TRIGGER thu_chan_nhat_ky_dot_6');
    }
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(anh);
    // Gỡ chặn: lệnh chạy lại bình thường với đúng phienBan cũ (chưa hề tăng).
    expect((await goiAnO(qt, o.id, o.phienBan)).status).toBe(200);
  });

  it('nhật ký đợt 6 không có số liệu của đơn vị, mật khẩu, mã phiên, đường dẫn tuyệt đối; trang nhật ký của Quản trị cũng vậy', async () => {
    const nk = await dong();
    expect(nk.length).toBeGreaterThanOrEqual(12);
    const chu = JSON.stringify(nk);
    const res = await qt.get(`${G}/nhat-ky?pageSize=100`);
    expect(res.status).toBe(200);
    const trang = JSON.stringify(res.body);
    for (const ma of MA_DOT_6.filter((m) => m !== 'sao_luu.phuc_hoi')) expect(trang, ma).toContain(`"${ma}"`);
    for (const [ten, s] of [['CSDL', chu], ['API', trang]] as const) {
      expect(s, ten).not.toContain(String(SO_LA));
      for (const tk of [b.quanTri, b.thamDinh, b.lanhDao, b.dv.K1.tk!, b.dv.TC.tk!]) expect(s, ten).not.toContain(tk.matKhau);
      expect(s, ten).not.toMatch(/(?:^|[^<])\/(?:tmp|home|root|var|usr|etc)\//);
      expect(s, ten).not.toMatch(/[A-Za-z]:\\\\/);
      expect(s, ten).not.toContain(b.bo.env.THU_MUC_SAO_LUU!);
      expect(s, ten).not.toContain(b.bo.env.THU_MUC_TEP);
      expect(s, ten).not.toMatch(/"(?:giaTri|matKhau|token|csrf|bam|maLuu)"/i);
    }
  });
});
