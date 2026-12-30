// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.2, 21.3, 21.4, 21.11 điểm 3, 21.14 điểm 5).
//
// Điều phải giữ:
//   1. Thêm, sửa, ẩn, hiện lại ô số và việc lặp lại không làm đổi một con số nào của kỳ đã khóa, ở trang cũng như ở ba
//      tệp xuất. Đổi tên ô thì chỉ nhãn đổi, số giữ nguyên.
//   2. Ẩn rồi hiện lại không mất số liệu, kể cả khi đơn vị lưu lại báo cáo trong lúc ô đang ẩn.
//   3. `apDungChoKy` ở các mốc: ẩn đúng ngày cuối kỳ, trước một ngày, sau một ngày; ngày tính theo giờ Việt Nam.
//   4. Kỳ bắt đầu không được là kỳ đã khóa hay kỳ đứng trước một kỳ đã khóa; không còn kỳ nào thì 409.
//   5. Không đổi chu kỳ của việc đã có kết quả trong báo cáo đã gửi; ô đã có số không đổi mã, kiểu, biểu; tám ô hệ
//      thống không ẩn được.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { apDungChoKy } from '@/core/danh-muc';
import type { BaoCaoQuy } from '@/core/kieu';
import { datLechDongHo } from '@/core/thoi-gian';
import { doi } from './helpers/dot-2';
import { datNgayNghiepVu, dienDu, guiBaoCao, layBaoCao, luuBaoCao, xacNhanBaoCao, xemBaoCao } from './helpers/dot-3';
import { MUOI_HAI_SO, NGAY_K, bangDonVi, docDocx, docXlsxCoKieu, dungBoK, khoKhan, soLieu, taiTepXuat, tongQuan } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import {
  TAM_O_HE_THONG,
  chupBo,
  dsO,
  dsViec,
  goiAnO,
  goiAnViec,
  goiHienO,
  goiHienViec,
  goiSuaO,
  goiSuaViec,
  goiThemO,
  goiThemViec,
  thanO,
  thanSuaO,
  thanSuaViec,
  thanViec,
  themO,
  themViec,
  timO,
  timViec,
} from './helpers/dot-6';
import { cauLoi, maLoi } from './helpers/khach';
import type { Khach } from './helpers/khach';

const GIO_XUAT = /\d{2}:\d{2} ngày \d{2}\/\d{2}\/\d{4}/g;
const datLuc = (iso: string): void => datLechDongHo(Date.parse(iso) - Date.now());
const loiO = (res: { body: unknown }): { path: string; message: string }[] => ((res.body as { error?: { details?: { path: string; message: string }[] } }).error?.details ?? []);

/** Đường dẫn của các chỗ khác nhau giữa hai giá trị (tối đa 12 chỗ), để lỗi của test chỉ đúng chỗ. */
function choKhac(a: unknown, b: unknown, duong = '', ra: string[] = []): string[] {
  if (ra.length >= 12) return ra;
  if (a !== null && b !== null && typeof a === 'object' && typeof b === 'object') {
    for (const k of new Set([...Object.keys(a), ...Object.keys(b)])) choKhac((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${duong}/${k}`, ra);
  } else if (a !== b) ra.push(`${duong}: ${JSON.stringify(a)} -> ${JSON.stringify(b)}`);
  return ra;
}

/** Mọi thứ người của Ban nhìn thấy về một kỳ: bốn trang tổng hợp và ba tệp xuất (bỏ giờ xuất). */
async function chupKy(k: Khach, kyId: number): Promise<Record<string, unknown>> {
  const xlsx = async (tep: 'so-lieu.xlsx' | 'nhiem-vu.xlsx') => {
    const x = docXlsxCoKieu(await taiTepXuat(k, tep, { kyId }));
    return x.tenTrang.map((t) => [t, x.trang.get(t)!.filter((d) => d[0] !== 'Giờ xuất')]);
  };
  const bang = await bangDonVi(k, { kyId });
  return {
    tongQuan: await tongQuan(k, { kyId }),
    // Khóa bấm của "đơn vị không phải nhập N số chung" đổi tên khi số ô của kỳ này khác kỳ mặc định (`mien` thành
    // `mienky:<kỳ>`): là tên của con số, không phải con số; giá trị vẫn được so.
    bang: { ...bang, khongNhapSo: { giaTri: bang.khongNhapSo.giaTri } },
    soLieu: await Promise.all(MUOI_HAI_SO.map((ma) => soLieu(k, { kyId, chiTieu: ma }))),
    khoKhan: await khoKhan(k, { kyId }),
    excelSoLieu: await xlsx('so-lieu.xlsx'),
    excelNhiemVu: await xlsx('nhiem-vu.xlsx'),
    word: docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId })).chu.replace(GIO_XUAT, 'GIO'),
  };
}

describe('Sửa danh mục không làm đổi số đã chốt của kỳ đã khóa (bộ K, quý I/2027 đã khóa)', () => {
  let b: BoK;
  let q1: number;
  let q2: number;
  let truoc: string;

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    [q1, q2] = [b.ky.quy[1], b.ky.quy[2]];
    // Một báo cáo đã xác nhận của quý I có kết quả việc chỉ lặp lại (CHUNG-04).
    await b.datLai(1, 'K2', { viec: ['CHUNG-03', 'CHUNG-04'] });
    truoc = JSON.stringify(await chupKy(b.thamDinh.k, q1));
  });
  afterAll(async () => {
    await b.dong();
  });

  it('thêm hai ô, hai việc lặp lại, ẩn ô S12 và việc CHUNG-04: quý I không đổi một chữ, một số nào ở trang và ở ba tệp xuất', async () => {
    const qt = b.quanTri.k;
    await themO(qt, b.ky.quy[3], { ma: 'S13' });
    await themO(qt, q2, { ma: 'S14', ten: 'Số tiền mẫu thêm ở đợt 6', kieu: 'TIEN', donViTinh: 'Triệu đồng' });
    await themO(qt, q2, { ma: 'CA3', ten: 'Số riêng mẫu của Công an', bieuSoRieng: 'CONG_AN' });
    expect((await themViec(b.bo, qt, 'CHUNG', { chuKy: 'MOI_QUY' })).ma).toBe('CHUNG-11');
    expect((await themViec(b.bo, qt, 'HDND', { chuKy: 'MOI_NAM', tenRutGon: null })).ma).toBe('HDND-04');
    const s12 = await timO(qt, 'S12');
    expect((await goiAnO(qt, s12.id, s12.phienBan)).status).toBe(200);
    const v = await timViec(qt, 'CHUNG-04');
    expect(v.soDonViDaKhai).toBe(1);
    expect((await goiAnViec(qt, v.id, v.phienBan)).status).toBe(200);

    // Khác biệt duy nhất được phép: Excel nhiệm vụ ghi "(đã ẩn từ 15/07/2027)" sau thời hạn của việc đã ẩn (21.14 điểm 5).
    const sau = JSON.stringify(await chupKy(b.thamDinh.k, q1));
    const DA_AN = ' (đã ẩn từ 15/07/2027)';
    // Một dòng ở trang "Danh mục" và 13 dòng ở trang "Từng đơn vị" (13 đơn vị có việc chung).
    expect(sau.split(DA_AN)).toHaveLength(1 + 1 + 13);
    expect(choKhac(JSON.parse(truoc), JSON.parse(sau.replaceAll(DA_AN, '')))).toEqual([]);
    // Quý II kết thúc trước ngày ẩn nên vẫn có S12; thêm S14 (bắt đầu từ quý II), chưa có S13 (bắt đầu từ quý III).
    const bang2 = await bangDonVi(b.thamDinh.k, { kyId: q2 });
    expect(bang2.cot.map((c) => c.ma)).toEqual([...MUOI_HAI_SO, 'S14']);
  });

  it('hiện lại ô và việc: quý I vẫn y nguyên', async () => {
    const qt = b.quanTri.k;
    const s12 = await timO(qt, 'S12');
    expect(s12.anTuLuc).not.toBeNull();
    expect((await goiHienO(qt, s12.id, s12.phienBan)).status).toBe(200);
    const v = await timViec(qt, 'CHUNG-04');
    expect((await goiHienViec(qt, v.id, v.phienBan)).status).toBe(200);
    expect((await timO(qt, 'S12')).anTuLuc).toBeNull();
    expect(choKhac(JSON.parse(truoc), JSON.parse(JSON.stringify(await chupKy(b.thamDinh.k, q1))))).toEqual([]);
  });

  it('đổi tên ô S01 và sửa chữ của việc CHUNG-04: ở quý I chỉ nhãn đổi theo, mọi con số giữ nguyên (số liệu gắn theo ô, không theo tên)', async () => {
    const qt = b.quanTri.k;
    const s01 = await timO(qt, 'S01');
    const TEN_MOI = 'Tên mới của ô S01 sau khi sửa (mẫu)';
    expect((await goiSuaO(qt, s01.id, thanSuaO(s01, { ten: TEN_MOI }))).status).toBe(200);
    const v = await timViec(qt, 'CHUNG-04');
    const [ND_MOI, RG_MOI] = ['Nội dung mới của việc CHUNG-04 sau khi sửa (mẫu).', 'Tên rút gọn mới (mẫu)'];
    expect((await goiSuaViec(qt, v.id, thanSuaViec(v, { noiDung: ND_MOI, tenRutGon: RG_MOI }))).status).toBe(200);

    const sau = JSON.stringify(await chupKy(b.thamDinh.k, q1));
    expect(sau).toContain(TEN_MOI);
    expect(sau).not.toBe(truoc);
    const traLaiNhan = sau.replaceAll(TEN_MOI, s01.ten).replaceAll(ND_MOI, v.noiDung).replaceAll(RG_MOI, v.tenRutGon!);
    expect(choKhac(JSON.parse(truoc), JSON.parse(traLaiNhan))).toEqual([]);
  });

  it('không dòng số liệu, kết quả việc, báo cáo nào của đơn vị bị đụng tới sau mọi lệnh trên', async () => {
    const sau = await chupBo(b.bo);
    // Bốn bảng này chỉ do đơn vị và Phòng 2 ghi; các lệnh quản trị danh mục không được sửa, xóa dòng nào.
    const moi = await dungBoK();
    try {
      await moi.datLai(1, 'K2', { viec: ['CHUNG-03', 'CHUNG-04'] });
      const goc = await chupBo(moi.bo);
      const boGio = (ds: unknown[]): unknown[] => ds.map((d) => Object.fromEntries(Object.entries(d as object).filter(([khoa]) => !/Luc$/.test(khoa))));
      for (const bang of ['so_lieu', 'ket_qua_viec', 'bao_cao_ky', 'so_lieu_nen']) expect(boGio(sau[bang]!), bang).toEqual(boGio(goc[bang]!));
    } finally {
      await moi.dong();
      datNgayNghiepVu(NGAY_K);
    }
  });
});

describe('Ẩn rồi hiện lại không mất số liệu; mốc ẩn tính theo ngày Việt Nam', () => {
  let b: BoK;
  let q2: number;
  let q3: number;
  const cot = async (kyId: number): Promise<string[]> => (await bangDonVi(b.thamDinh.k, { kyId })).cot.map((c) => c.ma);
  const soTrongCsdl = async (baoCaoId: number, ma: string): Promise<bigint | null | undefined> =>
    (await b.bo.db.soLieu.findFirst({ where: { baoCaoKyId: baoCaoId, chiTieu: { ma } } }))?.giaTri;

  beforeAll(async () => {
    b = await dungBoK();
    [q2, q3] = [b.ky.quy[2], b.ky.quy[3]];
    await b.datKy(q3, 'DANG_MO');
    datNgayNghiepVu('2027-09-20');
  });
  afterAll(async () => {
    await b.dong();
  });

  it('hàm thuần: ẩn đúng ngày cuối kỳ hoặc trước đó thì kỳ ấy không còn; ẩn sau ngày cuối kỳ thì kỳ ấy còn nguyên; kỳ bắt đầu tính cả ngày cuối', () => {
    const an = (anTuNgay: string | null, tuNgay: string | null = null) => apDungChoKy({ tuNgay, anTuNgay }, '2027-09-30');
    expect(an(null)).toBe(true);
    expect(an('2027-09-29')).toBe(false);
    expect(an('2027-09-30')).toBe(false);
    expect(an('2027-10-01')).toBe(true);
    expect(an(null, '2027-09-30')).toBe(true);
    expect(an(null, '2027-10-01')).toBe(false);
    expect(an(null, '2027-06-30')).toBe(true);
    // Vừa có kỳ bắt đầu vừa bị ẩn: chỉ các kỳ ở giữa mới áp dụng.
    expect(apDungChoKy({ tuNgay: '2027-06-30', anTuNgay: '2027-10-01' }, '2027-03-31')).toBe(false);
    expect(apDungChoKy({ tuNgay: '2027-06-30', anTuNgay: '2027-10-01' }, '2027-06-30')).toBe(true);
    expect(apDungChoKy({ tuNgay: '2027-06-30', anTuNgay: '2027-10-01' }, '2027-12-31')).toBe(false);
  });

  it('ẩn lúc 23:59 ngày cuối quý III (giờ Việt Nam) thì quý III không còn ô; ẩn lúc 00:01 hôm sau thì quý III còn nguyên', async () => {
    const qt = b.quanTri.k;
    let o = await timO(qt, 'S06');
    // 23:59 ngày 30/9/2027 giờ Việt Nam = 16:59 UTC cùng ngày.
    datLuc('2027-09-30T16:59:00.000Z');
    o = doi(await goiAnO(qt, o.id, o.phienBan));
    expect(await cot(q3)).not.toContain('S06');
    expect(await cot(q2)).toContain('S06');
    o = doi(await goiHienO(qt, o.id, o.phienBan));
    expect(await cot(q3)).toContain('S06');
    // 00:01 ngày 1/10/2027 giờ Việt Nam = 17:01 UTC ngày 30/9: theo giờ UTC vẫn là 30/9, theo giờ Việt Nam đã sang ngày mới.
    datLuc('2027-09-30T17:01:00.000Z');
    o = doi(await goiAnO(qt, o.id, o.phienBan));
    expect(await cot(q3)).toContain('S06');
    doi(await goiHienO(qt, o.id, o.phienBan));
    datNgayNghiepVu('2027-09-20');
  });

  it('đơn vị đã nhập số và kết quả việc; Quản trị ẩn ô S12 và việc CHUNG-04; đơn vị lưu lại, gửi, được xác nhận; hiện lại: số 5 và kết quả việc vẫn còn', async () => {
    const qt = b.quanTri.k;
    const k1 = b.dv.K1.tk!.k;
    const KET_QUA = 'Kết quả việc CHUNG-04 quý III (mẫu).';
    const nhap = doi<BaoCaoQuy>(await luuBaoCao(k1, q3, { so: { S12: 5, S06: 4 }, viec: { 'CHUNG-04': KET_QUA } }));
    expect(nhap.soLieu.find((s) => s.chiTieu.ma === 'S12')!.giaTri).toBe(5);

    let s12 = await timO(qt, 'S12');
    let viec = await timViec(qt, 'CHUNG-04');
    s12 = doi(await goiAnO(qt, s12.id, s12.phienBan));
    viec = doi(await goiAnViec(qt, viec.id, viec.phienBan));
    // Số đếm của Quản trị: việc đã có một đơn vị ghi kết quả.
    expect(viec.soDonViDaKhai).toBe(1);

    // Biểu của đơn vị không còn ô và việc đã ẩn; đơn vị lưu lại nhiều lần trong lúc ẩn.
    const dangAn = await layBaoCao(k1, q3);
    expect(dangAn.soLieu.map((s) => s.chiTieu.ma)).not.toContain('S12');
    expect(dangAn.ketQuaViec.map((x) => x.nhiemVu.ma)).not.toContain('CHUNG-04');
    expect((await luuBaoCao(k1, q3, { so: { S06: 6 } })).status).toBe(200);
    expect(await soTrongCsdl(nhap.id!, 'S12')).toBe(5n);
    expect(await b.bo.db.ketQuaViec.count({ where: { baoCaoKyId: nhap.id!, noiDung: KET_QUA } })).toBe(1);

    // Sang quý IV: đơn vị điền đủ (11 ô đang hiện), gửi; Phòng 2 xác nhận. Bảng quý III có 11 cột.
    datNgayNghiepVu('2027-10-05');
    const du = await dienDu(k1, q3, { so: { S06: 6 } });
    expect(du.kiemTra.loi).toEqual([]);
    const gui = doi<BaoCaoQuy>(await guiBaoCao(k1, q3, du.phienBan));
    expect((await xacNhanBaoCao(b.thamDinh.k, gui.id!, gui.phienBan)).status).toBe(200);
    expect(await cot(q3)).toEqual(MUOI_HAI_SO.filter((m) => m !== 'S12'));
    expect(await soTrongCsdl(gui.id!, 'S12')).toBe(5n);

    // Hiện lại: ô và việc trở về quý III cùng số liệu đã nhập, không phải "chưa có số liệu".
    doi(await goiHienO(qt, s12.id, s12.phienBan));
    doi(await goiHienViec(qt, viec.id, viec.phienBan));
    const bang = await bangDonVi(b.thamDinh.k, { kyId: q3 });
    expect(bang.cot.map((c) => c.ma)).toEqual([...MUOI_HAI_SO]);
    expect(bang.dong.find((d) => d.donVi.id === b.dv.K1.id)!.o[11]!.giaTri).toBe(5);
    expect(bang.cong[11]!.giaTri).toBe(5);
    const xem = await xemBaoCao(b.thamDinh.k, b.dv.K1.id, q3);
    expect(xem.ketQuaViec.find((x) => x.nhiemVu.ma === 'CHUNG-04')!.noiDung).toBe(KET_QUA);
    expect(xem.soLieu.find((s) => s.chiTieu.ma === 'S06')!.giaTri).toBe(6);
  });
});

describe('Kỳ bắt đầu, đổi chu kỳ, ô hệ thống: các lời từ chối (bộ K)', () => {
  let b: BoK;
  let q1: number;
  let q2: number;
  let nhomHdnd: number;

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    [q1, q2] = [b.ky.quy[1], b.ky.quy[2]];
    nhomHdnd = (await b.bo.db.nhomNhiemVu.findUniqueOrThrow({ where: { ma: 'HDND' } })).id;
    await b.datLai(1, 'K2', { viec: ['CHUNG-04'] });
  });
  afterAll(async () => {
    await b.dong();
  });

  it('ô mới: kỳ bắt đầu bắt buộc; kỳ đã khóa, kỳ số liệu nền, kỳ không có đều bị từ chối 400 và không ghi gì', async () => {
    const qt = b.quanTri.k;
    const truoc = JSON.stringify(await chupBo(b.bo));
    const KHONG_CHON = 'Không chọn được kỳ này: kỳ đã khóa, hoặc sau kỳ này có kỳ đã khóa.';
    for (const [tuKyId, cau] of [
      [null, 'Chọn kỳ bắt đầu.'],
      [q1, KHONG_CHON],
      [b.ky.nen, KHONG_CHON],
      [987_654, KHONG_CHON],
    ] as const) {
      const res = await goiThemO(qt, { ...thanO(), tuKyId });
      expect(res.status, String(tuKyId)).toBe(400);
      expect(loiO(res)).toEqual([{ path: 'tuKyId', message: cau }]);
    }
    // Thiếu hẳn trường: zod chặt từ chối.
    expect((await goiThemO(qt, thanO())).status).toBe(400);
    // Việc lặp lại: kỳ đã khóa cũng bị từ chối.
    const viec = await goiThemViec(qt, { ...thanViec({ tenRutGon: null }), nhomId: nhomHdnd, tuKyId: q1 });
    expect(viec.status).toBe(400);
    expect(loiO(viec)).toEqual([{ path: 'tuKyId', message: KHONG_CHON }]);
    // Xem trước với kỳ đã khóa: cũng từ chối, không trả số đếm.
    expect((await qt.post('/api/quan-tri/chi-tieu/xem-truoc', { bieuSoRieng: null, tuKyId: q1 })).status).toBe(400);
    expect(JSON.stringify(await chupBo(b.bo))).toBe(truoc);
  });

  it('kỳ đứng trước một kỳ đã khóa cũng không chọn được; mọi kỳ quý đã khóa thì 409 "Chưa có kỳ báo cáo nào chọn được", việc chỉ có thời hạn vẫn thêm được', async () => {
    const qt = b.quanTri.k;
    await b.datKy(q1, 'DANG_MO');
    await b.datKy(q2, 'DA_KHOA');
    try {
      expect((await dsO(qt)).kyBatDau.cacKy.map((k) => k.id)).toEqual([b.ky.quy[3], b.ky.quy[4]]);
      expect((await goiThemO(qt, { ...thanO(), tuKyId: q1 })).status).toBe(400);
      for (const q of [1, 2, 3, 4] as const) await b.datKy(b.ky.quy[q], 'DA_KHOA');
      expect((await dsO(qt)).kyBatDau).toEqual({ cacKy: [], macDinhId: null });
      expect((await dsViec(qt)).kyBatDau).toEqual({ cacKy: [], macDinhId: null });
      const o = await goiThemO(qt, { ...thanO(), tuKyId: q2 });
      expect([o.status, cauLoi(o)]).toEqual([409, 'Chưa có kỳ báo cáo nào chọn được. Tạo kỳ báo cáo mới rồi làm lại.']);
      const lap = await goiThemViec(qt, { ...thanViec({ tenRutGon: null, chuKy: 'MOI_QUY' }), nhomId: nhomHdnd });
      expect([lap.status, cauLoi(lap)]).toEqual([409, 'Chưa có kỳ báo cáo nào chọn được. Tạo kỳ báo cáo mới rồi làm lại.']);
      expect(await b.bo.db.chiTieu.count({ where: { ma: 'S13' } })).toBe(0);
      // Việc chỉ có thời hạn không gắn với kỳ (21.14 điểm 5): vẫn thêm được.
      const coHan = await goiThemViec(qt, { ...thanViec({ tenRutGon: null, chuKy: 'KHONG', hanNgay: '2028-03-31' }), nhomId: nhomHdnd });
      expect(coHan.status, cauLoi(coHan)).toBe(201);
      expect((coHan.body as { data: { ma: string; tuKy: unknown; thoiHanGhi: string } }).data).toMatchObject({ ma: 'HDND-04', tuKy: null, thoiHanGhi: '31/3/2028' });
    } finally {
      await b.datKy(q1, 'DA_KHOA');
      await b.datKy(q2, 'DANG_MO');
      await b.datKy(b.ky.quy[3], 'CHUA_MO');
      await b.datKy(b.ky.quy[4], 'CHUA_MO');
    }
  });

  it('đổi chu kỳ của việc đã có kết quả trong báo cáo đã xác nhận: 409, không ghi; việc chưa có kết quả thì đổi được và chu kỳ mới chỉ tính từ kỳ được chọn', async () => {
    const qt = b.quanTri.k;
    const v = await timViec(qt, 'CHUNG-04');
    const truoc = JSON.stringify(await chupBo(b.bo));
    const CAU = 'Đã có báo cáo quý đã gửi ghi kết quả việc này nên không đổi được chu kỳ. Ẩn việc này rồi thêm việc mới với chu kỳ mới.';
    for (const sua of [{ chuKy: 'MOI_NAM' }, { chuKy: 'KHONG', hanNgay: '2028-01-31' }] as const) {
      const res = await goiSuaViec(qt, v.id, thanSuaViec(v, { ...sua, xacNhan: 'CHUNG-04' }));
      expect([res.status, cauLoi(res)]).toEqual([409, CAU]);
    }
    expect(JSON.stringify(await chupBo(b.bo))).toBe(truoc);

    const tuDo = await timViec(qt, 'HDND-02');
    expect(tuDo.soDonViDaKhai).toBe(0);
    const doiDuoc = await goiSuaViec(qt, tuDo.id, thanSuaViec(tuDo, { chuKy: 'MOI_NAM' }));
    expect(doiDuoc.status, cauLoi(doiDuoc)).toBe(200);
    expect((doiDuoc.body as { data: { chuKy: string; tuKy: { id: number }; thoiHanGhi: string } }).data).toMatchObject({ chuKy: 'MOI_NAM', tuKy: { id: q2 }, thoiHanGhi: 'Mỗi năm' });
  });

  it('ô đã có số: không đổi được mã, kiểu, biểu (409), tên thì sửa được; mã trùng (kể cả với ô đang ẩn) bị từ chối', async () => {
    const qt = b.quanTri.k;
    const s12 = await timO(qt, 'S12');
    expect(s12.suaDuocMaKieuBieu).toBe(false);
    const CAU = 'Ô này đã có số liệu nên không đổi được mã, kiểu, biểu. Ẩn ô này rồi thêm ô mới.';
    for (const sua of [{ ma: 'S99' }, { kieu: 'TIEN', donViTinh: 'Triệu đồng' }, { bieuSoRieng: 'TOA_AN' }] as const) {
      const res = await goiSuaO(qt, s12.id, thanSuaO(s12, sua));
      expect([res.status, cauLoi(res)], JSON.stringify(sua)).toEqual([409, CAU]);
    }
    // Ô chỉ có dòng "chưa có số liệu" (CA2 của đơn vị CA ở quý I) cũng là dữ liệu đơn vị đã nhập.
    const ca2 = await timO(qt, 'CA2');
    expect([ca2.soDonViCoSo, ca2.suaDuocMaKieuBieu]).toEqual([1, false]);
    expect((await goiSuaO(qt, ca2.id, thanSuaO(ca2, { ma: 'CA9' }))).status).toBe(409);

    const moi = await themO(qt, q2, { ma: 'S13' });
    const trung = await goiThemO(qt, { ...thanO({ ma: 's13' }), tuKyId: q2 });
    expect(trung.status).toBe(400);
    expect(loiO(trung)).toEqual([{ path: 'ma', message: 'Mã S13 đã có, kể cả khi ô đó đang ẩn. Chọn mã khác.' }]);
    const an = doi<{ phienBan: number }>(await goiAnO(qt, moi.id, moi.phienBan));
    expect((await goiThemO(qt, { ...thanO({ ma: 'S13' }), tuKyId: q2 })).status).toBe(400);
    // Ô chưa có số: đổi mã được, nhưng không đổi sang mã đang có.
    expect((await goiSuaO(qt, moi.id, thanSuaO(moi, { ma: 'S12', phienBan: an.phienBan }))).status).toBe(400);
    expect((await goiSuaO(qt, moi.id, thanSuaO(moi, { ma: 'S15', phienBan: an.phienBan }))).status).toBe(200);
  });

  it('tám ô hệ thống: không ẩn được, không đổi mã, kiểu, biểu (409 nêu lý do); vẫn sửa được tên; bốn ô chung còn lại ẩn được', async () => {
    const qt = b.quanTri.k;
    const CAU = 'Ô này dùng trong công thức và quy tắc kiểm tra nên không ẩn được và không đổi được mã, kiểu, biểu.';
    const bieu = await dsO(qt);
    expect(bieu.chiTieu.filter((c) => c.laHeThong).map((c) => c.ma)).toEqual([...TAM_O_HE_THONG]);
    for (const ma of TAM_O_HE_THONG) {
      const o = bieu.chiTieu.find((c) => c.ma === ma)!;
      const an = await goiAnO(qt, o.id, o.phienBan);
      expect([an.status, cauLoi(an)], ma).toEqual([409, CAU]);
      const doiMa = await goiSuaO(qt, o.id, thanSuaO(o, { ma: 'ZZ9' }));
      expect([doiMa.status, cauLoi(doiMa)], ma).toEqual([409, CAU]);
      const doiKieu = await goiSuaO(qt, o.id, thanSuaO(o, o.kieu === 'TIEN' ? { kieu: 'DEM', donViTinh: 'Vụ' } : { kieu: 'TIEN', donViTinh: 'Triệu đồng' }));
      expect([doiKieu.status, cauLoi(doiKieu)], ma).toEqual([409, CAU]);
      expect((await goiSuaO(qt, o.id, thanSuaO(o, { bieuSoRieng: 'CONG_AN' }))).status, ma).toBe(409);
    }
    const s03 = bieu.chiTieu.find((c) => c.ma === 'S03')!;
    expect((await goiSuaO(qt, s03.id, thanSuaO(s03, { ten: `${s03.ten} (sửa chữ, mẫu)` }))).status).toBe(200);
    expect((await dsO(qt)).chiTieu.filter((c) => c.anTuLuc !== null)).toHaveLength(1);
    for (const ma of ['S01', 'S02', 'S06', 'S12']) {
      const o = await timO(qt, ma);
      expect((await goiAnO(qt, o.id, o.phienBan)).status, ma).toBe(200);
    }
    // Ẩn hai lần, hiện lại ô đang hiện: 409, không đổi gì.
    const s01 = await timO(qt, 'S01');
    expect(maLoi(await goiAnO(qt, s01.id, s01.phienBan))).toBe('INVALID_STATE');
    const s03Moi = await timO(qt, 'S03');
    expect(maLoi(await goiHienO(qt, s03Moi.id, s03Moi.phienBan))).toBe('INVALID_STATE');
  });
});
