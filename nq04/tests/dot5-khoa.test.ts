// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.2.9, 20.10, 20.11 điểm 6).
//
// Điều phải giữ:
//   1. `khoa` (và mọi tham số khác của chín đường dẫn) chỉ được so với mẫu chặt rồi tra trong bộ tính: không ghép vào truy
//      vấn. Chuỗi lạ, dài, ký tự điều khiển, mã hóa hai lần, chữ Unicode trông giống: 400, không bao giờ 500. Đúng mẫu
//      nhưng không có con số nào ứng với nó: 404.
//   2. Bốn điều của mục 20.2.9 với MỌI `khoa` mà năm phản hồi phát ra: (a) số đếm đơn vị = số dòng; (b) số tổng = tổng các
//      dòng; (c) tỷ lệ = Σ tử / Σ mẫu của các dòng; (d) số đếm mục = tổng số mục của các dòng. Và con số mở ra bằng đúng con
//      số đang hiện ở nơi phát ra `khoa`.
// Thử trên hai bộ: bộ K tự tạo (báo cáo ở cả bốn trạng thái, đơn vị không nhập số, ô chưa có số liệu, mẫu số 0) và bộ mẫu
// đầy đủ của mocks/ (có việc ở mọi nhóm tình trạng, việc giao riêng, dự án và nhà đất).
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { DanhSachCuaSo, KyBaoCao } from '@/core/kieu';
import { datNgayNghiepVu } from './helpers/dot-3';
import { MUOI_HAI_SO, NGAY_K, NGAY_MAU, bangDonVi, dungBoK, dungBoMau, goiBang, goiHoSo, goiKhoKhan, goiKhoa, goiSoLieu, goiTongQuan, goiXuat, hoSo, khoKhan, soLieu, timSoBam, tongQuan } from './helpers/dot-5';
import type { BoK, BoMau, SoTimThay } from './helpers/dot-5';
import type { Khach } from './helpers/khach';
import { maLoi } from './helpers/khach';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
/** 19 kiểu khóa của mục 20.2.9, chép tay từ kiến trúc. */
const CAC_KIEU = ['bc', 'nen', 'xn', 'so', 'soco', 'sochua', 'tt', 'ttco', 'ttchua', 'nam', 'coviec', 'viec', 'kq', 'nhom', 'xl', 'kk', 'ts', 'khai', 'mien'];
const BA_LOAI = ['XA_PHUONG', 'SO_NGANH', 'CO_QUAN_RIENG'] as const;

/** Mọi con số bấm được mà năm phản hồi phát ra, ở các kỳ quý đã mở và với mọi đơn vị. */
async function moiSoBam(k: Khach, kyIds: number[], donViIds: number[]): Promise<SoTimThay[]> {
  const ra: SoTimThay[] = [];
  for (const kyId of kyIds) {
    ra.push(...timSoBam(await tongQuan(k, { kyId })));
    for (const ma of MUOI_HAI_SO) ra.push(...timSoBam(await soLieu(k, { kyId, chiTieu: ma })));
    for (const loai of [undefined, ...BA_LOAI]) {
      const b = await bangDonVi(k, { kyId, loai });
      ra.push(...timSoBam({ cong: b.cong, khongNhapSo: b.khongNhapSo }));
      ra.push(...timSoBam(await khoKhan(k, { kyId, loai })));
    }
  }
  for (const id of donViIds) ra.push(...timSoBam(await hoSo(k, id)));
  return ra;
}

interface KetQuaKiem {
  soKhoa: number;
  theoKieu: Record<string, number>;
  theoKieuDanhSach: Record<string, number>;
  soDong: number;
}

/** Mở từng `khoa` và kiểm bốn điều của mục 20.2.9. */
async function kiemMoiKhoa(k: Khach, so: SoTimThay[]): Promise<KetQuaKiem> {
  const theoKhoa = new Map<string, SoTimThay[]>();
  for (const s of so) {
    // Con số không có giá trị thì không bấm được.
    if (s.khoa === null) continue;
    theoKhoa.set(s.khoa, [...(theoKhoa.get(s.khoa) ?? []), s]);
  }
  const kq: KetQuaKiem = { soKhoa: theoKhoa.size, theoKieu: {}, theoKieuDanhSach: {}, soDong: 0 };
  for (const [khoa, noiPhat] of theoKhoa) {
    expect(khoa, khoa).toMatch(/^[A-Za-z0-9:_.-]{1,100}$/);
    const res = await goiKhoa(k, khoa);
    expect(res.status, khoa).toBe(200);
    const ds = (res.body as { data: DanhSachCuaSo }).data;
    const kieu = khoa.split(':')[0]!;
    kq.theoKieu[kieu] = (kq.theoKieu[kieu] ?? 0) + 1;
    kq.theoKieuDanhSach[ds.kieu] = (kq.theoKieuDanhSach[ds.kieu] ?? 0) + 1;
    kq.soDong += ds.dong.length;
    expect(ds.khoa, khoa).toBe(khoa);
    expect(ds.tieuDe.length, khoa).toBeGreaterThan(3);
    // Mỗi đơn vị nhiều nhất một dòng.
    expect(new Set(ds.dong.map((d) => d.donVi.id)).size, khoa).toBe(ds.dong.length);
    const tong = (lay: (d: DanhSachCuaSo['dong'][number]) => number | null): number => ds.dong.reduce((a, d) => a + (lay(d) ?? 0), 0);
    switch (ds.kieu) {
      case 'DEM_DON_VI':
        // (a) số đếm đơn vị = số dòng.
        expect([ds.giaTri, ds.tyLe], khoa).toEqual([ds.dong.length, null]);
        break;
      case 'TONG':
        // (b) số tổng = tổng các dòng; mọi dòng có số (đơn vị "chưa có số liệu" không nằm trong danh sách của tổng).
        expect(ds.dong.every((d) => typeof d.giaTri === 'number'), khoa).toBe(true);
        // Không dòng nào: tổng của một ô số liệu là null ("chưa có số liệu"); số việc (đếm việc theo nhóm) là 0.
        if (ds.giaTri === null) expect(ds.dong, khoa).toEqual([]);
        expect([ds.giaTri ?? 0, ds.tyLe], khoa).toEqual([tong((d) => d.giaTri), null]);
        if (ds.dong.length === 0 && /^(so|nam|tt):/.test(khoa)) expect(ds.giaTri, khoa).toBeNull();
        break;
      case 'TY_LE':
        // (c) tỷ lệ = Σ tử / Σ mẫu của các dòng.
        expect(ds.dong.every((d) => d.tyLe !== null), khoa).toBe(true);
        expect([ds.giaTri, ds.tyLe], khoa).toEqual([null, ds.dong.length === 0 ? null : { tu: tong((d) => d.tyLe!.tu), mau: tong((d) => d.tyLe!.mau) }]);
        break;
      case 'DEM_MUC':
        // (d) số đếm mục = tổng số mục của các dòng; kèm bộ lọc để mở đúng các mục đó ở trang danh sách.
        expect(ds.dong.every((d) => typeof d.giaTri === 'number' && d.giaTri > 0), khoa).toBe(true);
        expect(ds.giaTri, khoa).toBe(tong((d) => d.giaTri));
        expect(ds.locMuc, khoa).not.toBeNull();
        break;
      default:
        throw new Error(`Kiểu danh sách lạ của ${khoa}: ${String(ds.kieu)}`);
    }
    // Con số mở ra = con số đang hiện ở MỌI nơi phát ra khóa này.
    for (const s of noiPhat) {
      if (ds.kieu === 'TY_LE') expect(s.tyLe, `${khoa} tại ${s.duong}`).toEqual(ds.tyLe);
      else expect(s.giaTri, `${khoa} tại ${s.duong}`).toBe(ds.giaTri);
    }
  }
  return kq;
}

/** Chụp số dòng của mọi bảng, để chắc lời gọi lạ không ghi, không xóa gì. */
async function demBang(bo: BoThu): Promise<Record<string, number>> {
  const bang = await bo.db.$queryRaw<{ name: string }[]>`SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name`;
  const ra: Record<string, number> = {};
  for (const b of bang) {
    // Phiên đăng nhập đổi theo mỗi lời gọi (giờ hoạt động cuối), không tính.
    if (b.name === 'phien') continue;
    const [d] = await bo.db.$queryRawUnsafe<{ n: number | bigint }[]>(`SELECT COUNT(*) AS n FROM "${b.name}"`);
    ra[b.name] = Number(d!.n);
  }
  return ra;
}

describe('`khoa` và các tham số của chín đường dẫn: chuỗi lạ không vào truy vấn, không làm máy chủ lỗi', () => {
  let b: BoK;
  let k: Khach;
  let q1: number;
  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    k = b.thamDinh.k;
    q1 = b.ky.quy[1];
  }, 180_000);
  afterAll(() => b.dong());

  it('mã của đợt 5 không có truy vấn thô nào; trong cả hệ thống, truy vấn thô chỉ ở dạng mẫu có tham số, không có dạng ghép chuỗi', () => {
    const doc = (t: string): string => readFileSync(path.join(GOC, 'src', t), 'utf8');
    const DOT_5 = ['core/tong-hop.ts', 'core/dam-nhat.ts', 'services/tong-hop-service.ts', 'services/xuat-so-lieu-service.ts', 'services/xuat-nhiem-vu-service.ts', 'services/xuat-word-service.ts', 'controllers/tong-hop-controller.ts', 'api/routes/dot-5.ts', 'models/schemas/tong-hop.ts'];
    for (const t of DOT_5) expect(doc(t), t).not.toMatch(/\$queryRaw|\$executeRaw|Unsafe|sqlite3|\.prepare\(|\.exec\(/);
    // Bộ tính là hàm thuần: không nhận kết nối CSDL.
    expect(doc('core/tong-hop.ts')).not.toMatch(/from '@\/models|from '@\/services|PrismaClient|\bdb\./);
  });

  it('khóa sai mẫu: 400 VALIDATION_ERROR, không bao giờ 500; không bảng nào đổi số dòng', async () => {
    const truoc = await demBang(b.bo);
    const dung = `so:${q1}:S01:TAT_CA`;
    expect((await goiKhoa(k, dung)).status).toBe(200);
    const LA: string[] = [
      // Mảnh SQL.
      `${dung}' OR '1'='1`,
      `${dung}'; DROP TABLE don_vi; --`,
      `${dung};DELETE FROM bao_cao_ky`,
      `${dung} UNION SELECT matKhauHash FROM tai_khoan`,
      `${dung}--`,
      `${dung}/**/`,
      `so:${q1} OR 1=1:S01:TAT_CA`,
      `so:(SELECT 1):S01:TAT_CA`,
      `so:${q1}:S01:TAT_CA"`,
      'so:%:S01:TAT_CA',
      'so:_:S01:TAT_CA',
      `so:${q1}:S__:TAT_CA`,
      `so:${q1}:%:%`,
      '1 OR 1=1',
      "' OR ''='",
      '\\',
      // Thiếu, thừa phần; kiểu không có; rỗng.
      '',
      ' ',
      ':',
      'so',
      'so:',
      `so:${q1}`,
      `so:${q1}:S01`,
      `so:${q1}:S01:TAT_CA:`,
      `so:${q1}:S01:TAT_CA:THEM`,
      `:${q1}:S01:TAT_CA`,
      `khac:${q1}:S01:TAT_CA`,
      '__proto__',
      'constructor:1',
      'toString',
      'hasOwnProperty:1:S01:TAT_CA',
      // Sai chữ hoa thường, số không chuẩn.
      `SO:${q1}:S01:TAT_CA`,
      `so:${q1}:s01:TAT_CA`,
      `so:${q1}:S01:tat_ca`,
      `so:0${q1}:S01:TAT_CA`,
      'so:0:S01:TAT_CA',
      'so:-1:S01:TAT_CA',
      'so:1.5:S01:TAT_CA',
      'so:1e3:S01:TAT_CA',
      'so:0x10:S01:TAT_CA',
      'so:99999999999999999999:S01:TAT_CA',
      'nam:999:S01:TAT_CA',
      'nam:20270:S01:TAT_CA',
      'xl:viec_qua_han',
      'xl:VIEC_QUA_HAN:1',
      'xl:KHONG_CO_NHOM_NAY',
      // Dài.
      'a'.repeat(101),
      `so:${q1}:S01:${'TAT_CA'.repeat(20)}`,
      `so:${'1'.repeat(96)}:S01:TAT_CA`,
      'x'.repeat(5_000),
      // Ký tự điều khiển, khoảng trắng.
      `${dung}\u0000`,
      `\u0000${dung}`,
      `so:${q1}\u0000:S01:TAT_CA`,
      `${dung}\n`,
      `${dung}\r\n`,
      `${dung}\t`,
      ` ${dung}`,
      `${dung} `,
      `${dung}\u007f`,
      `${dung}\u001b[31m`,
      `${dung}\u2028`,
      `${dung}\u200b`,
      `\u202e${dung}`,
      `${dung}\ufeff`,
      // Mã hóa hai lần (máy chủ giải mã một lần, còn lại dấu %).
      encodeURIComponent(dung),
      encodeURIComponent(encodeURIComponent(dung)),
      `so%3A${q1}%3AS01%3ATAT_CA`,
      `so:${q1}:S01:TAT_CA%00`,
      '%27%20OR%201%3D1',
      // Chữ Unicode trông giống: dấu hai chấm toàn chiều rộng, chữ số toàn chiều rộng, chữ Kirin, chữ Hy Lạp, chữ i không chấm.
      `so\uff1a${q1}\uff1aS01\uff1aTAT_CA`,
      `so:\uff11:S01:TAT_CA`,
      `so:${q1}:S\uff10\uff11:TAT_CA`,
      `\u0455\u043e:${q1}:S01:TAT_CA`,
      `so:${q1}:S01:T\u0391T_CA`,
      `so:${q1}:S01:TAT_C\u0410`,
      `so:${q1}:\u0405\u0030\u0031:TAT_CA`,
      `xl:V\u0130EC_QUA_HAN`,
      `xl:VIEC_QUA_HAN\u0301`,
      `so:\u0661:S01:TAT_CA`,
      `so:${q1}:S01:TAT\u2013CA`,
      `so:${q1}:S01:TAT\u005fCA\u0000`,
    ];
    const khong400: [string, number][] = [];
    for (const x of LA) {
      const res = await goiKhoa(k, x);
      if (res.status !== 400 || maLoi(res) !== 'VALIDATION_ERROR') khong400.push([x, res.status]);
      // Lời báo lỗi không dội lại chuỗi lạ, không lộ câu lệnh hay tên bảng.
      expect(JSON.stringify(res.body), JSON.stringify(x).slice(0, 80)).not.toMatch(/SELECT|sqlite|prisma|don_vi|stack|at \w+ \(/i);
    }
    // Hai chuỗi dưới đây ĐÚNG mẫu của khóa (mã ô là chữ, số, gạch dưới), chỉ là không có ô nào mang mã đó: 404, không phải 200.
    // Dấu gạch dưới không phải ký tự đại diện (nếu là đại diện thì "S__" đã khớp S01); mã ô so đúng chữ hoa, chữ thường.
    expect(khong400).toEqual([
      [`so:${q1}:S__:TAT_CA`, 404],
      [`so:${q1}:s01:TAT_CA`, 404],
    ]);
    // Tham số lặp, tham số dạng mảng, dạng đối tượng.
    for (const u of [`khoa=${dung}&khoa=${dung}`, `khoa[]=${dung}`, `khoa[a]=${dung}`, `khoa[$ne]=`, `khoa=${dung}&khoa[]=x`, 'khoa', '']) {
      const res = await k.get(`/api/tong-hop/don-vi?${u}`);
      expect([res.status, maLoi(res)], u).toEqual([400, 'VALIDATION_ERROR']);
    }
    expect(await demBang(b.bo)).toEqual(truoc);
  }, 120_000);

  it('khóa đúng mẫu nhưng không ứng với con số nào (kỳ không có, kỳ số liệu nền, ô không có, việc không có, năm không có kỳ): 404, không 500, không lộ khóa nào có thật', async () => {
    const KHONG_CO: string[] = [
      'so:999999:S01:TAT_CA',
      `so:${b.ky.nen}:S01:TAT_CA`,
      `so:${q1}:S99:TAT_CA`,
      `so:${q1}:CA9:TAT_CA`,
      `soco:999999:S01:XA_PHUONG`,
      `sochua:${q1}:S13:SO_NGANH`,
      'bc:999999:CHUA_NOP:TAT_CA',
      `bc:${b.ky.nen}:DA_GUI:TAT_CA`,
      'xn:999999:TAT_CA',
      'kk:999999:TAT_CA',
      'nam:2099:S01:TAT_CA',
      'nam:2027:S99:TAT_CA',
      'viec:CHUNG-99:HOAN_THANH',
      'coviec:CHUNG-99',
      `kq:${q1}:CHUNG-99:DA_BAO_CAO`,
      'kq:999999:CHUNG-03:DA_BAO_CAO',
      'nhom:KHONG_CO:DON_VI',
      `tt:999999:TY_LE_THU_HOI:TAT_CA`,
    ];
    const ma: Record<string, number> = {};
    for (const x of KHONG_CO) {
      const res = await goiKhoa(k, x);
      expect([400, 404], x).toContain(res.status);
      ma[res.status] = (ma[res.status] ?? 0) + 1;
      if (res.status === 404) expect(maLoi(res), x).toBe('NOT_FOUND');
      expect(JSON.stringify(res.body), x).not.toMatch(/so:\d+:S01|SELECT|sqlite|prisma/i);
    }
    // Phần lớn là 404 (đúng mẫu, không có số); số ít là 400 khi mẫu của kiểu khóa chặt hơn (mã việc, mã ô).
    expect(ma[404]).toBeGreaterThanOrEqual(8);
  });

  it('các tham số khác (kyId, nam, chiTieu, loai, loc, tim, id của hồ sơ) với chuỗi lạ: 400, không bao giờ 500; ô tìm coi mọi ký tự là chữ thường (%, _ không phải ký tự đại diện)', async () => {
    const truoc = await demBang(b.bo);
    const LA = ["1' OR '1'='1", '1;DROP TABLE don_vi', '1 OR 1=1', '-1', '0', '1.5', '1e3', '0x1', ' 1', '1 ', '\u0000', '1\u0000', '\uff11', '\u0661', 'NaN', 'null', 'undefined', '[1]', '{"a":1}', '9'.repeat(30), 'a'.repeat(5_000), '%31', '../1', '__proto__'];
    const goi: [string, (v: string) => Promise<{ status: number; body: unknown }>][] = [
      ['tong-quan kyId', (v) => goiTongQuan(k, { kyId: v })],
      ['so-lieu kyId', (v) => goiSoLieu(k, { kyId: v, chiTieu: 'S01' })],
      ['so-lieu chiTieu', (v) => goiSoLieu(k, { kyId: q1, chiTieu: v })],
      ['bang kyId', (v) => goiBang(k, { kyId: v })],
      ['bang loai', (v) => goiBang(k, { kyId: q1, loai: v })],
      ['bang loc', (v) => goiBang(k, { kyId: q1, loc: v })],
      ['kho-khan kyId', (v) => goiKhoKhan(k, { kyId: v })],
      ['kho-khan loai', (v) => goiKhoKhan(k, { kyId: q1, loai: v })],
      ['ho-so nam', (v) => goiHoSo(k, b.dv.K1.id, { nam: v })],
      ['ho-so id', (v) => k.get(`/api/don-vi/${encodeURIComponent(v)}/ho-so`)],
      ['xuat kyId', (v) => goiXuat(k, 'so-lieu.xlsx', { kyId: v })],
      ['xuat nam', (v) => goiXuat(k, 'bao-cao.docx', { nam: v })],
    ];
    for (const [ten, ham] of goi) {
      for (const v of LA) {
        const res = await ham(v);
        // 404: giá trị đúng dạng nhưng không có (ví dụ chỉ tiêu "null" đúng mẫu chữ và số, kỳ số 0 không có).
        expect([400, 404], `${ten} = ${JSON.stringify(v).slice(0, 40)}: ${res.status}`).toContain(res.status);
      }
    }
    // Ô tìm: chữ tự do tới 100 ký tự. Ký tự của SQL LIKE và của biểu thức chính quy không có nghĩa đặc biệt.
    const ten = async (tim: string): Promise<string[] | number> => {
      const res = await goiBang(k, { kyId: q1, tim });
      return res.status === 200 ? (res.body as { data: { dong: { donVi: { ten: string } }[] } }).data.dong.map((d) => d.donVi.ten) : res.status;
    };
    expect(await ten('Xã Mẫu K1')).toEqual(['Xã Mẫu K1']);
    for (const tim of ['%', '_', '%%', 'Xã%', 'X_ Mẫu K1', '.*', 'K[1-3]', '(K1|K2)', '^Xã', 'K1$', "' OR '1'='1", '" OR ""="', '\\', 'K1\\', '*', '?']) expect(await ten(tim), tim).toEqual([]);
    expect(await ten('a'.repeat(100))).toEqual([]);
    expect(await ten('a'.repeat(101))).toBe(400);
    expect(await ten('K1\u0000')).not.toBe(500);
    expect(await demBang(b.bo)).toEqual(truoc);
  }, 180_000);

  it('bộ K: bốn điều của mục 20.2.9 đúng với MỌI khóa mà năm phản hồi phát ra ở cả hai quý, 12 ô, bốn phạm vi loại, 14 hồ sơ', async () => {
    const so = await moiSoBam(k, [b.ky.quy[1], b.ky.quy[2]], Object.values(b.dv).map((d) => d.id));
    expect(so.length).toBeGreaterThan(2_000);
    // Con số không có giá trị thì không có khóa; con số có khóa thì có giá trị.
    for (const s of so) {
      if (s.khoa === null) expect([s.giaTri, s.tyLe], s.duong).toEqual([null, null]);
    }
    const kq = await kiemMoiKhoa(k, so);
    // eslint-disable-next-line no-console
    console.log(`KHOA5 bộ K ${JSON.stringify({ soConSo: so.length, ...kq })}`);
    expect(kq.soKhoa).toBeGreaterThan(600);
    expect(kq.theoKieuDanhSach.DEM_DON_VI).toBeGreaterThan(200);
    expect(kq.theoKieuDanhSach.TONG).toBeGreaterThan(100);
    expect(kq.theoKieuDanhSach.TY_LE).toBeGreaterThanOrEqual(8);
    // Bộ K không có dự án, nhà đất nào nên chưa có danh sách đếm mục (bộ mẫu ở dưới có).
    expect(Object.keys(kq.theoKieu).sort()).toEqual(CAC_KIEU.filter((x) => x !== 'ts' || kq.theoKieu.ts !== undefined).sort());
    expect(kq.soDong).toBeGreaterThan(1_000);
  }, 300_000);

  it('bộ K: danh sách của con số tổng, con số tỷ lệ chỉ gồm đơn vị ĐÃ XÁC NHẬN; số của báo cáo chờ xác nhận, nháp, trả lại không nằm trong danh sách nào của tổng', async () => {
    // Số tay: quý I, S07 của xã = 12.500 + 3.000 + 0 + 5.000 nghìn đồng, bốn dòng; K5 (đã gửi, 900.000) không có mặt.
    const res = await goiKhoa(k, `so:${q1}:S07:XA_PHUONG`);
    const ds = (res.body as { data: DanhSachCuaSo }).data;
    expect(ds.dong.map((d) => [d.donVi.ten, d.giaTri])).toEqual([['Xã Mẫu K1', 12_500], ['Xã Mẫu K2', 3_000], ['Xã Mẫu K3', 0], ['Xã Mẫu K4', 5_000]]);
    expect([ds.kieu, ds.kieuSo, ds.giaTri, ds.donViTinh]).toEqual(['TONG', 'TIEN', 20_500, 'Triệu đồng']);
    // Tỷ lệ giải quyết đơn quý I của xã: K1 5/12, K2 1/2, K3 0/0 (mẫu số 0 vẫn là một dòng); K4 chưa tính được nên vắng.
    const tyLe = ((await goiKhoa(k, `tt:${q1}:TY_LE_DON:XA_PHUONG`)).body as { data: DanhSachCuaSo }).data;
    expect(tyLe.dong.map((d) => [d.donVi.ten, d.tyLe])).toEqual([['Xã Mẫu K1', { tu: 5, mau: 12 }], ['Xã Mẫu K2', { tu: 1, mau: 2 }], ['Xã Mẫu K3', { tu: 0, mau: 0 }]]);
    expect([tyLe.kieu, tyLe.tyLe]).toEqual(['TY_LE', { tu: 6, mau: 14 }]);
  });
});

describe('Bộ mẫu đầy đủ ở ngày 15/07/2027: bốn điều của mục 20.2.9 với mọi khóa (có việc ở mọi nhóm, việc giao riêng, dự án và nhà đất)', () => {
  let m: BoMau;
  let k: Khach;
  beforeAll(async () => {
    m = await dungBoMau();
    k = await m.vaoMau('canbo_mau1');
  }, 300_000);
  afterAll(() => m.dong());

  it('mọi khóa của hai quý đã mở và của 23 hồ sơ: đúng cả bốn điều; đủ 19 kiểu khóa; có danh sách đếm mục', async () => {
    expect(NGAY_MAU).toBe('2027-07-15');
    const ky = (await k.get('/api/ky')).body.data as KyBaoCao[];
    const quy = ky.filter((x) => x.loai === 'QUY' && x.trangThai !== 'CHUA_MO').map((x) => x.id);
    expect(quy).toHaveLength(2);
    const donVi = await m.bo.db.donVi.findMany({ select: { id: true } });
    expect(donVi).toHaveLength(23);
    const so = await moiSoBam(k, quy, donVi.map((d) => d.id));
    const kq = await kiemMoiKhoa(k, so);
    // eslint-disable-next-line no-console
    console.log(`KHOA5 bộ mẫu ${JSON.stringify({ soConSo: so.length, ...kq })}`);
    expect(kq.soKhoa).toBeGreaterThan(650);
    expect(Object.keys(kq.theoKieu).sort()).toEqual([...CAC_KIEU].sort());
    expect(kq.theoKieuDanhSach.DEM_MUC).toBeGreaterThanOrEqual(4);
    expect(kq.theoKieuDanhSach.TY_LE).toBeGreaterThanOrEqual(8);
  }, 300_000);
});
