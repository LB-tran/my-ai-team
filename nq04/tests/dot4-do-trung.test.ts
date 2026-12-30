// Đợt 4, phần 2: dò "có thể trùng" sau khi sửa D6-01 (ARCHITECTURE.md mục 19.3.7, 19.12 điểm 6).
// Điều phải giữ:
//   1. Với dữ liệu cỡ thường, kết quả đúng từng cặp theo lời quy tắc (đối chiếu với phép vét cạn viết lại trong tệp này).
//   2. Khi hết ngân sách công sức hoặc chạm trần 20.000 cặp thì cờ `chuaDoHet` phải bật; không được lặng lẽ thiếu cặp.
//   3. Cờ đi tới người dùng: `meta.chuaDoHet` của `GET /api/tai-san/co-the-trung`, `chuaDoHet` của phản hồi xem trước Excel.
//   4. Câu nhắc trùng và cờ của đơn vị chỉ dựa vào mục của chính đơn vị (19.8 điểm 2).
//   5. Không lệnh nào được giữ luồng chính quá lâu khi một đơn vị khai tới mức trần 5.000 dự án trên 30 xã.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaLuuTaiSan, TaiSanChiTiet, TaiSanChiTietBan, TrangCoTheTrung, XemTruocTaiSan } from '@/core/kieu';
import { doCapCoTheTrung, khoaCap, tenGanGiong, tenSoSanh } from '@/core/tai-san';
import type { MucSoTen } from '@/core/tai-san';
import { doi } from './helpers/dot-2';
import { boMuc, dungDanCu4, GOC, khoiPhucMuc, layMuc, suaMuc, taiTepTaiSan, taoDonViThu, taoMucOk, tepTaiSan, xemTruocOk } from './helpers/dot-4';
import type { DanCu4, DonViThu } from './helpers/dot-4';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

// ---------- Hàm thuần ----------

/** Bộ sinh số giả ngẫu nhiên có hạt cố định: phép thử chạy lần nào cũng ra cùng dữ liệu. */
function boSinh(hat: number): (n: number) => number {
  let x = hat >>> 0;
  return (n) => {
    x = (Math.imul(x, 1103515245) + 12345) >>> 0;
    return x % n;
  };
}
const TU = ['tru so', 'cu', 'ubnd', 'xa', 'mau', 'truong', 'tieu hoc', 'tram y te', 'nha van hoa', 'thon', 'khu dat', 'du an', 'duong', 'cau', 'cho', '1', '2', '3', 'a', 'b', 'dong', 'tay'];

function boNgauNhien(hat: number, nToiDa: number): { muc: MucSoTen[]; giuRieng: Set<string> } {
  const ngau = boSinh(hat);
  const ten = (): string => Array.from({ length: 1 + ngau(6) }, () => TU[ngau(TU.length)]).join(' ');
  const bien = (s: string): string => {
    const k = ngau(4);
    if (k === 0) return s;
    if (k === 1) return `${s} ${TU[ngau(TU.length)]}`;
    if (k === 2 && s.length > 3) {
      const i = ngau(s.length);
      return `${s.slice(0, i)}z${s.slice(i + 1)}`;
    }
    return s.length > 4 ? s.slice(0, s.length - 1 - ngau(2)) : s;
  };
  const n = 2 + ngau(nToiDa);
  const soXa = 1 + ngau(12);
  const goc = Array.from({ length: 1 + ngau(20) }, ten);
  const muc = Array.from({ length: n }, (_, i): MucSoTen => {
    const t = ngau(3) === 0 ? bien(goc[ngau(goc.length)]!) : ngau(5) === 0 ? '' : ten();
    const diaBanIds = [...new Set(Array.from({ length: 1 + ngau(Math.min(soXa, 4)) }, () => 1 + ngau(soXa)))];
    return { id: i + 1, loai: ngau(2) === 0 ? 'NHA_DAT' : 'DU_AN', tenSoSanh: t, diaBanIds };
  });
  for (let i = muc.length - 1; i > 0; i--) {
    const j = ngau(i + 1);
    [muc[i], muc[j]] = [muc[j]!, muc[i]!];
  }
  const giuRieng = new Set<string>();
  for (let i = ngau(10); i > 0; i--) giuRieng.add(khoaCap(1 + ngau(n), 1 + ngau(n)));
  return { muc, giuRieng };
}

/** Vét cạn theo đúng lời mục 19.3.7: cùng loại, chung ít nhất một xã, tên gần giống, chưa được quyết định giữ riêng. */
function vetCan(muc: readonly MucSoTen[], giuRieng: ReadonlySet<string>): string[] {
  const xep = [...muc].sort((x, y) => x.id - y.id);
  const ra: string[] = [];
  for (let i = 0; i < xep.length; i++) {
    for (let j = i + 1; j < xep.length; j++) {
      const [x, y] = [xep[i]!, xep[j]!];
      if (x.loai !== y.loai || !x.diaBanIds.some((d) => y.diaBanIds.includes(d))) continue;
      if (giuRieng.has(khoaCap(x.id, y.id))) continue;
      if (tenGanGiong(x.tenSoSanh, y.tenSoSanh)) ra.push(`${x.id}-${y.id}`);
    }
  }
  return ra;
}
const khoa = (cap: readonly { aId: number; bId: number }[]): string[] => cap.map((c) => `${c.aId}-${c.bId}`);

describe('dò có thể trùng sau khi sửa D6-01: kết quả với dữ liệu cỡ thường không đổi', () => {
  it('120 bộ dữ liệu ngẫu nhiên (tới 150 mục, 12 xã, hai loại, có cặp giữ riêng, có tên rỗng): đúng từng cặp so với vét cạn, cờ không bật', () => {
    let tongCap = 0;
    for (let hat = 1; hat <= 120; hat++) {
      const { muc, giuRieng } = boNgauNhien(hat * 7919, 150);
      const kq = doCapCoTheTrung(muc, { giuRieng });
      const dung = vetCan(muc, giuRieng);
      expect(khoa(kq.cap), `bộ ${hat}, ${muc.length} mục`).toEqual(dung);
      expect(kq.chuaDoHet, `bộ ${hat}`).toBe(false);
      tongCap += dung.length;
    }
    // Bộ dữ liệu phải thật sự có cặp trùng, nếu không phép so trên không chứng minh gì.
    expect(tongCap).toBeGreaterThan(2000);
  });

  it('chế độ so một mục mới với cả danh sách (soDau = 1): đúng các cặp có mục mới, không thiếu, không thừa', () => {
    for (let hat = 1; hat <= 80; hat++) {
      const { muc, giuRieng } = boNgauNhien(hat * 104729, 200);
      const dau = muc[0]!;
      const kq = doCapCoTheTrung(muc, { giuRieng, soDau: 1, nganSach: Infinity });
      const dung = muc
        .slice(1)
        .filter((y) => y.loai === dau.loai && y.diaBanIds.some((d) => dau.diaBanIds.includes(d)) && !giuRieng.has(khoaCap(dau.id, y.id)) && tenGanGiong(dau.tenSoSanh, y.tenSoSanh))
        .map((y) => khoaCap(dau.id, y.id))
        .sort();
      expect(khoa(kq.cap).sort(), `bộ ${hat}`).toEqual(dung);
      expect(kq.chuaDoHet).toBe(false);
    }
  });
});

describe('cờ chuaDoHet: hết ngân sách hoặc chạm trần thì phải báo, không lặng lẽ thiếu cặp', () => {
  it('ngân sách nhỏ dần: kết quả luôn là tập con của kết quả đủ; hễ thiếu một cặp là cờ bật; ngân sách mặc định thì đủ và cờ tắt', () => {
    let soLanThieu = 0;
    for (let hat = 1; hat <= 40; hat++) {
      const { muc, giuRieng } = boNgauNhien(hat * 31337, 150);
      const du = doCapCoTheTrung(muc, { giuRieng });
      expect(du.chuaDoHet).toBe(false);
      const tapDu = new Set(khoa(du.cap));
      for (const nganSach of [0, 1, 50, 500, 5_000, 50_000, 500_000]) {
        const kq = doCapCoTheTrung(muc, { giuRieng, nganSach });
        const k = khoa(kq.cap);
        expect(k.every((c) => tapDu.has(c)), `bộ ${hat}, ngân sách ${nganSach}: có cặp lạ`).toBe(true);
        if (k.length < tapDu.size) {
          soLanThieu++;
          expect(kq.chuaDoHet, `bộ ${hat}, ngân sách ${nganSach}: thiếu ${tapDu.size - k.length} cặp mà cờ không bật`).toBe(true);
        }
      }
    }
    expect(soLanThieu).toBeGreaterThan(40);
  });

  it('đúng 20.000 cặp: trả đủ, cờ tắt; 20.001 cặp: trả 20.000, cờ bật', () => {
    // 200 + 14 + 4 + 3 mục trùng tên theo bốn nhóm: 19.900 + 91 + 6 + 3 = 20.000 cặp.
    const nhom = (dau: number, n: number, ten: string): MucSoTen[] =>
      Array.from({ length: n }, (_, i): MucSoTen => ({ id: dau + i, loai: 'NHA_DAT', tenSoSanh: ten, diaBanIds: [1] }));
    const vua = [...nhom(1, 200, 'tru so cu mau mot'), ...nhom(1001, 14, 'nha van hoa thon mau hai'), ...nhom(2001, 4, 'kho luong thuc mau ba'), ...nhom(3001, 3, 'tram bom mau bon')];
    const a = doCapCoTheTrung(vua, { giuRieng: new Set() });
    expect([a.cap.length, a.chuaDoHet]).toEqual([20_000, false]);
    const hon = [...vua, ...nhom(4001, 2, 'cho tam mau nam')];
    const b = doCapCoTheTrung(hon, { giuRieng: new Set() });
    expect([b.cap.length, b.chuaDoHet]).toEqual([20_000, true]);
  });

  it('5.000 dự án tên khác nhau trên 30 xã (mức trần của một đơn vị): đủ, cờ tắt, dưới 3 giây; 7.500 dự án tên đặt theo một khuôn trên 30 xã: hết ngân sách, cờ bật, dưới 3 giây', () => {
    const xa = Array.from({ length: 30 }, (_, i) => i + 1);
    const ngau = boSinh(2027);
    const chu = 'abcdefghijklmnopqrstuvwxyz';
    const tenKhac = (): string => Array.from({ length: 40 }, (_, i) => (i % 7 === 6 ? ' ' : chu[ngau(26)])).join('');
    const khac = Array.from({ length: 5000 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: tenKhac(), diaBanIds: xa }));
    let t0 = performance.now();
    const a = doCapCoTheTrung(khac, { giuRieng: new Set() });
    expect(performance.now() - t0).toBeLessThan(3000);
    expect([a.cap.length, a.chuaDoHet]).toEqual([0, false]);

    const khuon = Array.from({ length: 7500 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: `du an mau tran so ${i} cua so mau tran lon`, diaBanIds: xa }));
    t0 = performance.now();
    const b = doCapCoTheTrung(khuon, { giuRieng: new Set() });
    expect(performance.now() - t0).toBeLessThan(3000);
    expect(b.chuaDoHet).toBe(true);
  });
});

// ---------- Qua HTTP ----------

let bo: BoThu;
let dc: DanCu4;
let td: Khach;

/** Chèn thẳng `n` dự án của một đơn vị cấp tỉnh trên các xã cho trước (qua HTTP thì mất hàng phút). */
async function chenDuAn(dv: DonViThu, n: number, dauMa: string, ten: (i: number) => string, diaBan: number[]): Promise<number[]> {
  const luc = new Date();
  const ids: number[] = [];
  for (let j = 0; j < n; j += 250) {
    const tao = await bo.db.mucTaiSan.createManyAndReturn({
      data: Array.from({ length: Math.min(250, n - j) }, (_, i) => ({
        ma: `${dauMa}${String(j + i).padStart(6, '0')}`,
        loai: 'DU_AN' as const,
        ten: ten(j + i),
        tenSoSanh: tenSoSanh(ten(j + i)),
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
    await bo.db.mucTaiSanDiaBan.createMany({ data: tao.flatMap((t) => diaBan.map((d) => ({ mucTaiSanId: t.id, diaBanId: d }))) });
    ids.push(...tao.map((t) => t.id));
  }
  return ids;
}
const coTheTrung = async (truyVan = ''): Promise<TrangCoTheTrung> => {
  const res = await td.get(`/api/tai-san/co-the-trung${truyVan}`);
  expect(res.status).toBe(200);
  return res.body as TrangCoTheTrung;
};
async function do1<T>(lam: () => Promise<T>): Promise<{ ms: number; kq: T }> {
  const t0 = performance.now();
  const kq = await lam();
  return { ms: performance.now() - t0, kq };
}

describe('cờ chuaDoHet tới tay người dùng và mức trần 5.000 dự án trên 30 xã (qua HTTP)', () => {
  let xa30: number[];
  let lon: DonViThu;
  let idLon: number[];

  beforeAll(async () => {
    bo = await dungUngDung();
    dc = await dungDanCu4(bo);
    td = dc.thamDinh.k;
    xa30 = [];
    for (let i = 1; i <= 30; i++) xa30.push((await taoDonViThu(bo, `Xã Mẫu Trần ${String(i).padStart(2, '0')}`, `tran_xa_${i}`)).donViId);
  }, 120_000);
  afterAll(async () => {
    await bo?.dong();
  });

  it('dữ liệu thường: meta.chuaDoHet và chuaDoHet của xem trước Excel đều là false (có mặt, đúng kiểu), kể cả khi tệp có dòng lỗi', async () => {
    const m1 = await taoMucOk(dc.xaA.k, { ten: 'Trụ sở cũ Mẫu cờ một' });
    const m2 = await taoMucOk(dc.xaA.k, { ten: 'Trụ sở cũ Mẫu cờ một' });
    const trang = await coTheTrung();
    expect(trang.meta.chuaDoHet).toBe(false);
    expect(trang.data.some((c) => [c.a.id, c.b.id].sort().join() === [m1.id, m2.id].sort().join())).toBe(true);
    const xt = await xemTruocOk(dc.xaA.k, [{ ten: 'Trụ sở cũ Mẫu cờ một' }, { ten: 'Nhà văn hóa thôn Mẫu cờ hai' }]);
    expect(xt.chuaDoHet).toBe(false);
    expect(xt.dem.coTheTrung).toBe(1);
    const coLoi = await xemTruocOk(dc.xaA.k, [{ ten: '' }, { ten: 'Nhà văn hóa thôn Mẫu cờ ba' }]);
    expect(coLoi.chuaDoHet).toBe(false);
    // Xem lại lô: cùng cờ đó.
    const lai = doi<XemTruocTaiSan>(await dc.xaA.k.get(`${GOC}/nhap/${xt.id}`));
    expect(lai.chuaDoHet).toBe(false);
  });

  it('hai đơn vị cấp tỉnh có 7.500 dự án đặt tên theo một khuôn trên cùng 30 xã: danh sách có thể trùng trả về dưới 3 giây với meta.chuaDoHet = true; xem trước Excel 500 dòng gần giống nhau cũng bật cờ; đơn vị khác không bị ảnh hưởng', async () => {
    lon = await taoDonViThu(bo, 'Sở Mẫu Trần lớn', 'tran_so_lon', 'SO_NGANH');
    idLon = await chenDuAn(lon, 5000, 'DA-7', (i) => `Dự án Mẫu trần số ${i} của Sở Mẫu Trần lớn`, xa30);
    const lon2 = await taoDonViThu(bo, 'Sở Mẫu Trần hai', 'tran_so_hai', 'SO_NGANH');
    const idLon2 = await chenDuAn(lon2, 2500, 'DA-5', (i) => `Dự án Mẫu trần số ${i} của Sở Mẫu Trần hai`, xa30);
    const { ms, kq } = await do1(() => coTheTrung());
    expect(kq.meta.chuaDoHet).toBe(true);
    expect(ms).toBeLessThan(3000);
    // Trang sau cũng mang cờ, và total khớp với trang đầu.
    const trang2 = await coTheTrung('?page=2&pageSize=100');
    expect([trang2.meta.chuaDoHet, trang2.meta.total]).toEqual([true, kq.meta.total]);
    await bo.db.mucTaiSan.deleteMany({ where: { id: { in: idLon2 } } });

    // Đơn vị đó tải một tệp 500 dòng tên gần giống nhau: không so hết được, phải nói rõ.
    const tenXa = (await bo.db.donVi.findMany({ where: { id: { in: xa30 } }, select: { ten: true }, orderBy: { id: 'asc' } })).map((x) => x.ten).join('; ');
    const dong = Array.from({ length: 500 }, (_, i) => ({ loai: 'Dự án, công trình tồn đọng', ten: `Dự án Mẫu trần tệp số ${i} của Sở Mẫu Trần lớn`, diaBan: tenXa }));
    const xt = await do1(async () => doi<XemTruocTaiSan>(await taiTepTaiSan(lon.k, tepTaiSan(dong)), 201));
    expect(xt.kq.chuaDoHet).toBe(true);
    expect(xt.kq.vuotSoMuc).not.toBeNull();
    expect(xt.ms).toBeLessThan(4000);

    // Kênh phụ (19.8 điểm 2): một xã nằm trong địa bàn của 5.000 dự án kia tải tệp và lưu mục có tên y hệt một dự án của Sở.
    // Phản hồi không có câu nhắc trùng nào, cờ không bật, và không chậm đi.
    const xa = await bo.db.taiKhoan.findFirstOrThrow({ where: { donViId: xa30[0]! }, select: { tenDangNhap: true } });
    expect(xa.tenDangNhap).toBe('tran_xa_1');
    const kXa = (await taoDonViThu(bo, 'Xã Mẫu Trần ngoài', 'tran_xa_ngoai')).k;
    const cuaXa = await xemTruocOk(kXa, [{ loai: 'Dự án, công trình tồn đọng', ten: 'Dự án Mẫu trần số 7 của Sở Mẫu Trần lớn' }]);
    expect([cuaXa.chuaDoHet, cuaXa.dem.coTheTrung]).toEqual([false, 0]);
  }, 180_000);

  // D6-04 (đợt 4, phần 2): đường "một mục" không có ngân sách và trả về cả danh sách mục có thể trùng, không giới hạn.
  // Với đơn vị ở mức trần (5.000 dự án, 30 xã, tên gần giống nhau), Ban mở trang một mục thì máy chủ đứng 3 đến 4 giây (đo trên
  // tiến trình thật) và trả về 7 đến 8 MB. Mục tiêu đã chốt ở 19.12 điểm 6: không lệnh nào giữ luồng chính quá 1 giây.
  // Phép thử cho 2 giây để trừ dao động của máy.
  // Đã sửa ở phần 3 (19.12 điểm 7): ngân sách riêng cho đường một mục, nhiều nhất 20 mục cho Ban và 5 câu nhắc cho đơn vị,
  // phản hồi dưới 100 KB. Đo lại trên tiến trình thật: Ban 0,28 đến 0,34 giây, đơn vị 0,11 đến 0,12 giây.
  describe('đường một mục ở mức trần', () => {
    let m: TaiSanChiTiet;
    beforeAll(async () => {
      const chu = 'abcdefghijklmnopqrstuvwxyz';
      const goc = Array.from({ length: 290 }, (_, i) => (i % 9 === 8 ? ' ' : chu[(i * 7) % 26])).join('');
      await bo.db.mucTaiSan.deleteMany({ where: { id: { in: idLon } } });
      idLon = await chenDuAn(lon, 4999, 'DA-6', (i) => `${goc}${String(i).padStart(9, 'x')}`, xa30);
      m = await taoMucOk(lon.k, { loai: 'DU_AN', ten: `${goc}${'y'.repeat(9)}`, diaBanIds: xa30 });
    }, 180_000);
    afterAll(async () => {
      await bo.db.mucTaiSan.deleteMany({ where: { donViId: lon.donViId } });
    });

    it('D6-04: Ban mở trang một mục của đơn vị có 5.000 dự án tên dài gần giống nhau trên 30 xã: phải xong dưới 2 giây; chỉ trả 20 mục đầu kèm tổng số tìm được, cờ chưa dò hết bật, phản hồi dưới 100 KB', async () => {
      await td.get(`/api/tai-san/${m.id}`);
      const { ms, kq } = await do1(() => td.get(`/api/tai-san/${m.id}`));
      expect(kq.status).toBe(200);
      const than = kq.body as { data: TaiSanChiTietBan };
      expect(than.data.id).toBe(m.id);
      const soByte = Buffer.byteLength(JSON.stringify(kq.body));
      expect(ms, `mất ${Math.round(ms)} ms, trả về ${than.data.coTheTrung.length} mục có thể trùng, ${soByte} byte`).toBeLessThan(2000);
      // 20 mục đầu theo thứ tự cũ (mục khai sớm nhất đứng trước); tổng là số mục máy tìm được trước khi hết ngân sách.
      const idTang = [...idLon].sort((a, b) => a - b);
      expect(than.data.coTheTrung.map((x) => x.id)).toEqual(idTang.slice(0, 20));
      expect(than.data.coTheTrungTong).toBeGreaterThan(20);
      expect(than.data.coTheTrungTong).toBeLessThan(4999);
      expect(than.data.coTheTrungChuaDoHet).toBe(true);
      expect(soByte).toBeLessThan(100_000);
      // Một mục ở giữa danh mục cũng vậy.
      const giua = await do1(() => td.get(`/api/tai-san/${idTang[2500]}`));
      const thanGiua = (giua.kq.body as { data: TaiSanChiTietBan }).data;
      expect(giua.ms).toBeLessThan(2000);
      expect([thanGiua.coTheTrung.length, thanGiua.coTheTrungChuaDoHet]).toEqual([20, true]);
      expect(thanGiua.coTheTrung.map((x) => x.id)).toEqual(idTang.slice(0, 20));
    }, 180_000);

    // Trước khi sửa, đo trên tiến trình thật: 1,5 giây và 2 MB (ghi ở D6-04). Sau khi sửa: 0,11 đến 0,12 giây, dưới 5 KB.
    it('đơn vị đó sửa một mục (tên dài 299 ký tự, gần giống 4.999 mục đã có): dưới 2 giây; đúng 5 câu nhắc là 5 mục khai sớm nhất, cờ coTheTrungConNua bật, phản hồi dưới 100 KB; bỏ rồi khôi phục cũng vậy', async () => {
      const idTang = [...idLon].sort((a, b) => a - b);
      const { ms, kq } = await do1(() => suaMuc(lon.k, m.id, { hienTrang: 'Bỏ trống (mẫu), đã sửa.' }));
      expect(kq.status).toBe(200);
      const soByte = Buffer.byteLength(JSON.stringify(kq.body));
      expect(ms, `mất ${Math.round(ms)} ms, phản hồi ${soByte} byte`).toBeLessThan(2000);
      const than = (kq.body as { data: KetQuaLuuTaiSan }).data;
      expect(than.coTheTrung.map((c) => c.id)).toEqual(idTang.slice(0, 5));
      expect(than.coTheTrungConNua).toBe(true);
      // Đợt 5 (mục 20.14): cờ coTheTrungChuaDoHet chỉ nói về ngân sách. Ở đây máy dừng vì đã thấy mục thứ sáu (đủ để biết
      // "còn nữa"), không phải vì hết ngân sách, nên cờ này tắt; người dùng vẫn được báo qua coTheTrungConNua.
      expect(than.coTheTrungChuaDoHet).toBe(false);
      expect(soByte).toBeLessThan(100_000);
      // Đơn vị đang ở mức trần nên không thêm được mục; bỏ rồi khôi phục mục vừa sửa thì đi qua cùng đường dò.
      expect((await boMuc(lon.k, m.id)).status).toBe(200);
      const kp = await do1(() => khoiPhucMuc(lon.k, m.id));
      expect(kp.kq.status).toBe(200);
      expect(kp.ms, `khôi phục mất ${Math.round(kp.ms)} ms`).toBeLessThan(2000);
      const thanKp = (kp.kq.body as { data: KetQuaLuuTaiSan }).data;
      expect([thanKp.coTheTrung.map((c) => c.id), thanKp.coTheTrungConNua, thanKp.coTheTrungChuaDoHet]).toEqual([idTang.slice(0, 5), true, false]);
    }, 180_000);

    // Ca cạnh của 19.12 điểm 7 (ghi ở AUDIT.md phần 3, INFO-78): tên mới cùng độ dài và cùng bộ chữ cái với 4.999 tên
    // kia (đổi chỗ từng cặp chữ liền nhau, nên phép lọc nhanh theo số lần xuất hiện của từng chữ không loại được), khác
    // chúng hơn một phần năm số chữ (không giống tên nào), hai đầu cũng khác nên không bỏ được phần đầu, phần đuôi. Máy
    // hết ngân sách trước khi so xong và chưa thấy mục nào. Hợp đồng của đợt 5 (mục 20.14, chốt cho INFO-78): danh sách
    // rỗng; coTheTrungConNua = false (cờ này đi cùng các câu nhắc, không có câu nào thì luôn tắt); máy vẫn KHÔNG lặng lẽ
    // báo "không trùng": cờ coTheTrungChuaDoHet = true ở cả phản hồi của đơn vị lẫn trang của Ban; vẫn dưới 2 giây.
    it('hết ngân sách mà chưa thấy mục trùng nào: đơn vị nhận 0 câu nhắc, coTheTrungConNua = false và coTheTrungChuaDoHet = true; Ban nhận danh sách rỗng, tổng 0, coTheTrungChuaDoHet = true; cả hai dưới 2 giây', async () => {
      const goc = (await layMuc(lon.k, m.id)).ten;
      const cu = [...goc];
      let soCap = 0;
      for (let p = 2; p + 1 < cu.length - 10; p += 5) {
        const [a, b] = [cu[p]!, cu[p + 1]!];
        if (a === ' ' || b === ' ' || a === b) continue;
        [cu[p], cu[p + 1]] = [b, a];
        soCap++;
      }
      cu[0] = 'z';
      cu[cu.length - 1] = 'z';
      const tenMoi = cu.join('');
      // Dữ liệu thử đúng ý: cùng độ dài 299; mỗi cặp đổi chỗ là hai chữ khác, tổng vượt ngưỡng một phần năm; và tên mới
      // không gần giống tên cũ theo chính phép so của hệ thống.
      expect(tenMoi).toHaveLength(299);
      expect(soCap * 2).toBeGreaterThan(299 / 5 + 5);
      expect(tenGanGiong(tenSoSanh(tenMoi), tenSoSanh(goc))).toBe(false);

      const luu = await do1(() => suaMuc(lon.k, m.id, { ten: tenMoi }));
      expect(luu.kq.status).toBe(200);
      expect(luu.ms, `đơn vị đổi tên mất ${Math.round(luu.ms)} ms`).toBeLessThan(2000);
      const thanLuu = (luu.kq.body as { data: KetQuaLuuTaiSan }).data;
      expect(thanLuu.muc.ten).toBe(tenMoi);
      expect([thanLuu.coTheTrung, thanLuu.coTheTrungConNua, thanLuu.coTheTrungChuaDoHet]).toEqual([[], false, true]);

      const ban = await do1(() => td.get(`/api/tai-san/${m.id}`));
      expect(ban.kq.status).toBe(200);
      expect(ban.ms, `Ban mở trang mất ${Math.round(ban.ms)} ms`).toBeLessThan(2000);
      const thanBan = (ban.kq.body as { data: TaiSanChiTietBan }).data;
      expect([thanBan.coTheTrung, thanBan.coTheTrungTong, thanBan.coTheTrungChuaDoHet]).toEqual([[], 0, true]);

      // Đối chứng: một tên ngắn, khác hẳn (máy so xong ngay): danh sách rỗng và hai cờ đều tắt.
      const ngan = await suaMuc(lon.k, m.id, { ten: 'Dự án Mẫu tên ngắn khác hẳn' });
      expect(ngan.status).toBe(200);
      const thanNgan = (ngan.body as { data: KetQuaLuuTaiSan }).data;
      expect([thanNgan.coTheTrung, thanNgan.coTheTrungConNua, thanNgan.coTheTrungChuaDoHet]).toEqual([[], false, false]);
      const banNgan = ((await td.get(`/api/tai-san/${m.id}`)).body as { data: TaiSanChiTietBan }).data;
      expect([banNgan.coTheTrung, banNgan.coTheTrungTong, banNgan.coTheTrungChuaDoHet]).toEqual([[], 0, false]);
    }, 180_000);
  });
});
