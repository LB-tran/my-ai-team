// Đợt 4, phần 3: kiểm lại sau khi sửa D6-04 (ARCHITECTURE.md mục 19.12 điểm 7).
// Điều phải giữ:
//   1. Phép khoảng cách sửa bỏ phần đầu và phần đuôi giống nhau trước khi tính: kết quả phải y như cách tính đủ cả bảng
//      (viết lại độc lập trong tệp này), kể cả tên có dấu, dấu ghép, tên rất ngắn, tên rỗng sau khi bỏ dấu.
//   2. Tùy chọn dừng sớm `dungKhiDu` (chỉ dùng cho đường "một mục"): bấy nhiêu mục đầu theo thứ tự phải đúng, không có mục
//      thừa nào không trùng thật.
//   3. Đường "một mục" có ngân sách riêng bằng một phần tư ngân sách của lượt dò cả danh mục.
//   4. `GET /api/tai-san/:id` (Ban): `coTheTrung` nhiều nhất 20 mục theo thứ tự cũ, kèm `coTheTrungTong`,
//      `coTheTrungChuaDoHet`. Lệnh thêm, sửa, khôi phục của đơn vị: `coTheTrung` nhiều nhất 5 câu, kèm `coTheTrungConNua`.
//   5. Kênh phụ (19.8 điểm 2): câu nhắc và cờ `coTheTrungConNua` của đơn vị chỉ dựa vào mục của chính đơn vị.
//   6. Câu trên trang đúng từng chữ với bản thiết kế; bộ chọn CSS mới không lan sang trang khác.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KetQuaLuuTaiSan, TaiSanChiTiet, TaiSanChiTietBan } from '@/core/kieu';
import { doCapCoTheTrung, khoaCap, NGAN_SACH_MOT_MUC, tenGanGiong, tenSoSanh } from '@/core/tai-san';
import type { MucSoTen } from '@/core/tai-san';
import { doi } from './helpers/dot-2';
import { boMuc, dungDanCu4, giuRieng, GOC, gop, khoiPhucMuc, layMuc, suaMuc, taoDonViThu, taoMuc, taoMucOk, xemMuc } from './helpers/dot-4';
import type { DanCu4 } from './helpers/dot-4';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC_KHO = path.resolve(__dirname, '..');
const doc = (tuongDoi: string): string => readFileSync(path.join(GOC_KHO, tuongDoi), 'utf8');
const gonTrang = (s: string): string => s.replace(/\s+/g, ' ');

// ---------- Hàm thuần ----------

/** Bộ sinh số giả ngẫu nhiên có hạt cố định: phép thử chạy lần nào cũng ra cùng dữ liệu. */
function boSinh(hat: number): (n: number) => number {
  let x = hat >>> 0;
  return (n) => {
    x = (Math.imul(x ^ (x >>> 15), 2246822507) + 0x9e3779b9) >>> 0;
    const t = Math.imul(x ^ (x >>> 13), 3266489909) >>> 0;
    return ((t ^ (t >>> 16)) >>> 0) % n;
  };
}

/** Khoảng cách sửa tính đủ cả bảng theo từng đơn vị mã của chuỗi: không bỏ đầu đuôi, không dải, không dừng sớm. */
function khoangCachDu(a: string, b: string): number {
  let truoc = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const nay = [i];
    for (let j = 1; j <= b.length; j++) {
      nay[j] = Math.min(truoc[j]! + 1, nay[j - 1]! + 1, truoc[j - 1]! + (a.charCodeAt(i - 1) === b.charCodeAt(j - 1) ? 0 : 1));
    }
    truoc = nay;
  }
  return truoc[b.length]!;
}
/** Quy tắc mục 19.3.7 viết lại độc lập: bằng nhau, chứa trọn (tên ngắn từ 8 ký tự), hoặc khác không quá 20%. */
function ganGiongThamChieu(a: string, b: string): boolean {
  if (a === '' || b === '') return false;
  if (a === b) return true;
  const [ngan, dai] = a.length <= b.length ? [a, b] : [b, a];
  if (ngan.length < 8) return false;
  if (dai.includes(ngan)) return true;
  return khoangCachDu(a, b) <= Math.floor(dai.length / 5);
}

const BANG_CHU = ['abc', 'ab', 'abcdefghijklmnopqrstuvwxyz', 'du an mau 0123456789 ', 'ab ', 'a b c d e'];

describe('khoảng cách sửa sau khi bỏ phần đầu và phần đuôi giống nhau (D6-04): kết quả như cách tính đủ', () => {
  const ngau = boSinh(20261230);
  const chon = <T,>(a: readonly T[]): T => a[ngau(a.length)]!;
  const chuoi = (dai: number, bang: string): string => Array.from({ length: dai }, () => bang[ngau(bang.length)]).join('');
  /** Sửa ngẫu nhiên k lần: thay, chèn, xóa một ký tự. */
  const sua = (s: string, k: number, bang: string): string => {
    const c = [...s];
    for (let i = 0; i < k; i++) {
      const p = ngau(c.length + 1);
      const viec = ngau(3);
      if (viec === 0 && c.length > 0) c[Math.min(p, c.length - 1)] = bang[ngau(bang.length)]!;
      else if (viec === 1) c.splice(p, 0, bang[ngau(bang.length)]!);
      else if (c.length > 0) c.splice(Math.min(p, c.length - 1), 1);
    }
    return c.join('');
  };
  const dem = { cap: 0, giong: 0 };
  const so = (a: string, b: string): void => {
    const t = ganGiongThamChieu(a, b);
    dem.cap++;
    if (t) dem.giong++;
    // Cả hai chiều: phép tính dải nhận chuỗi dài hơn ở bên nào cũng phải ra cùng kết quả.
    if (tenGanGiong(a, b) !== t || tenGanGiong(b, a) !== t) {
      throw new Error(`lệch với cách tính đủ: ${JSON.stringify([a, b])}, cách tính đủ ra ${t}`);
    }
  };

  it('2.400 cặp tên dài tới 300 ký tự: chung đầu, chung đuôi, chung cả hai, khác hai đầu, sửa quanh ngưỡng 20%', () => {
    for (let i = 0; i < 400; i++) {
      const bang = chon(BANG_CHU);
      const g = chuoi(ngau(300), bang);
      so(g + chuoi(ngau(70), bang), g + chuoi(ngau(70), bang));
      so(chuoi(ngau(70), bang) + g, chuoi(ngau(70), bang) + g);
      const [d, c] = [chuoi(ngau(150), bang), chuoi(ngau(150), bang)];
      so(d + chuoi(ngau(70), bang) + c, d + chuoi(ngau(70), bang) + c);
      const giua = chuoi(ngau(285), bang);
      so(chuoi(ngau(8), bang) + giua + chuoi(ngau(8), bang), chuoi(ngau(8), bang) + giua + chuoi(ngau(8), bang));
      const a = chuoi(8 + ngau(292), bang);
      const nguong = Math.floor(a.length / 5);
      so(a, sua(a, Math.max(0, nguong + ngau(7) - 3), bang));
      so(a, sua(a, Math.max(0, nguong + ngau(3) - 1), bang));
    }
    expect(dem.cap).toBe(2400);
    // Bộ thử phải có cả hai loại kết quả với số lượng đáng kể, không thì phép so vô nghĩa.
    expect(dem.giong).toBeGreaterThan(400);
    expect(dem.cap - dem.giong).toBeGreaterThan(400);
  }, 120_000);

  it('20.000 cặp tên ngắn (0 đến 14 ký tự) và tên một chữ lặp lại, nơi phần đầu và phần đuôi giống nhau chồng lên nhau', () => {
    const truoc = { ...dem };
    for (let i = 0; i < 10_000; i++) {
      const bang = chon(BANG_CHU);
      so(chuoi(ngau(15), bang), chuoi(ngau(15), bang));
      const lap = chon(['a', 'ab', 'aab', 'aba']);
      so(chuoi(ngau(60), lap), chuoi(ngau(60), lap));
    }
    expect(dem.cap - truoc.cap).toBe(20_000);
    expect(dem.giong - truoc.giong).toBeGreaterThan(1500);
    expect(dem.cap - truoc.cap - (dem.giong - truoc.giong)).toBeGreaterThan(1500);
  }, 120_000);

  it('tên có dấu dựng sẵn, dấu ghép (NFD), chữ đ, chữ hoa, ký hiệu, ký tự ngoài mặt phẳng cơ bản, tên chỉ có dấu: qua tenSoSanh rồi so', () => {
    const TU = ['Trụ sở', 'Nhà văn hóa', 'Dự án', 'Mẫu', 'cũ', 'khu phố', 'Đường', 'đê', 'số', '12', '3', 'thôn', 'Tổ', 'A', 'B', '(mẫu)', 'Ủy ban', 'Trạm y tế', '\u{1F600}', '---', '\u0301', 'ǎ', 'ß'];
    const ten = (): string => {
      let s = Array.from({ length: 1 + ngau(9) }, () => chon(TU)).join(chon([' ', ' ', '-', ', ', '  ', '.']));
      if (ngau(3) === 0) s = s.normalize('NFD');
      if (ngau(5) === 0) s = s.toUpperCase();
      return s;
    };
    const truoc = { ...dem };
    for (let i = 0; i < 6000; i++) {
      const a = ten();
      const b = ngau(2) === 0 ? sua(a, ngau(6), 'aăâ đĐ-1\u0323\u0301') : ten();
      so(tenSoSanh(a), tenSoSanh(b));
    }
    expect(dem.giong - truoc.giong).toBeGreaterThan(500);
    // Cùng một tên viết dựng sẵn và viết bằng dấu ghép cho cùng chuỗi so sánh.
    for (const t of ['Trụ sở cũ Ủy ban Mẫu', 'Nhà văn hóa thôn Mẫu Đông', 'Đường đê Mẫu số 12']) {
      expect(tenSoSanh(t.normalize('NFD'))).toBe(tenSoSanh(t.normalize('NFC')));
      expect(tenGanGiong(tenSoSanh(t.normalize('NFD')), tenSoSanh(t.toUpperCase()))).toBe(true);
    }
    // Tên rỗng sau khi bỏ dấu, ký hiệu: không gần giống gì, kể cả chính nó.
    for (const rong of ['', '---', '!!! ...', '\u0301\u0323', '()', '   ']) {
      expect(tenSoSanh(rong)).toBe('');
      expect(tenGanGiong(tenSoSanh(rong), tenSoSanh(rong))).toBe(false);
      expect(tenGanGiong(tenSoSanh(rong), tenSoSanh('Trụ sở cũ Mẫu 01'))).toBe(false);
      expect(tenGanGiong(tenSoSanh('Trụ sở cũ Mẫu 01'), tenSoSanh(rong))).toBe(false);
    }
  }, 120_000);

  it('ca biên viết tay: một bên hết sạch sau khi bỏ đầu đuôi; khác đúng ở ngưỡng và quá ngưỡng một ký tự', () => {
    const ca: [string, string][] = [
      ['aaaaaaaa', 'aaaaaaaaa'],
      ['aaaaaaaaa', 'aaaaaaaa'],
      ['abababab', 'babababa'],
      ['abcdefgh', 'abcdefgh'],
      ['abcdefghij', 'abcdefghi'],
      ['abcdefghij', 'xbcdefghiy'],
      ['abcdefghij', 'xycdefghiz'],
      ['abcdefghijklmno', 'abcdefgxxxklmno'],
      ['abcdefghijklmno', 'abcdefxxxxklmno'],
      ['abcdefghijklmno', 'xbcdefghijklmnx'],
      ['xabcdefghijklmn', 'abcdefghijklmnx'],
      ['abcdefg', 'abcdefg'],
      ['abcdefg', 'abcdefh'],
      ['a', 'a'],
      ['', 'abcdefgh'],
    ];
    for (const [a, b] of ca) so(a, b);
    // Vài kết quả ghi tay để chính phép tham chiếu cũng được canh.
    expect(tenGanGiong('abcdefghij', 'xbcdefghiy')).toBe(true); // 10 ký tự, được khác 2
    expect(tenGanGiong('abcdefghij', 'xycdefghiz')).toBe(false); // khác 3
    expect(tenGanGiong('abcdefghijklmno', 'abcdefgxxxklmno')).toBe(true); // 15 ký tự, được khác 3
    expect(tenGanGiong('abcdefghijklmno', 'abcdefxxxxklmno')).toBe(false); // khác 4
    expect(tenGanGiong('abcdefg', 'abcdefh')).toBe(false); // dưới 8 ký tự thì chỉ nhận tên bằng nhau
    expect(tenGanGiong('abcdefg', 'abcdefg')).toBe(true);
  });
});

describe('dừng sớm và ngân sách của đường "một mục" (D6-04)', () => {
  const ngau = boSinh(4027);
  const chuoi = (dai: number, bang: string): string => Array.from({ length: dai }, () => bang[ngau(bang.length)]).join('');

  function boMucNgau(n: number): { muc: MucSoTen[]; giuRieng: Set<string> } {
    const bang = BANG_CHU[ngau(BANG_CHU.length)]!;
    const goc = Array.from({ length: 1 + ngau(4) }, () => chuoi(8 + ngau(40), bang));
    const soXa = 1 + ngau(6);
    const muc = Array.from({ length: n }, (_, i): MucSoTen => {
      const g = goc[ngau(goc.length)]!;
      const k = ngau(10);
      const ten = k === 0 ? '' : k < 4 ? g : k < 6 ? g + chuoi(ngau(12), bang) : k < 8 ? chuoi(ngau(6), bang) + g : chuoi(8 + ngau(30), bang);
      const loai = ngau(4) === 0 ? 'NHA_DAT' : 'DU_AN';
      const diaBanIds = [...new Set(Array.from({ length: loai === 'NHA_DAT' ? 1 : 1 + ngau(Math.min(soXa, 3)) }, () => 1 + ngau(soXa)))];
      return { id: i + 1, loai, tenSoSanh: ten, diaBanIds };
    });
    const giuRieng = new Set<string>();
    for (let i = ngau(6); i > 0; i--) giuRieng.add(khoaCap(1 + ngau(n), 1 + ngau(n)));
    return { muc, giuRieng };
  }
  /** Các mục trùng với mục đầu danh sách, theo thứ tự danh sách, tính bằng quy tắc viết lại. */
  const thamChieu = (muc: readonly MucSoTen[], giuRieng: ReadonlySet<string>): number[] => {
    const dau = muc[0]!;
    return muc
      .slice(1)
      .filter((x) => x.loai === dau.loai && x.diaBanIds.some((d) => dau.diaBanIds.includes(d)) && !giuRieng.has(khoaCap(dau.id, x.id)) && ganGiongThamChieu(dau.tenSoSanh, x.tenSoSanh))
      .map((x) => x.id);
  };
  const idTim = (muc: readonly MucSoTen[], cap: readonly { aId: number; bId: number }[]): number[] => {
    const co = new Set(cap.flatMap((c) => [c.aId, c.bId]));
    return muc.slice(1).filter((x) => co.has(x.id)).map((x) => x.id);
  };

  it('600 bộ ngẫu nhiên (tới 140 mục): không dừng sớm thì đúng từng mục; dừng ở 1, 2, 6 thì bấy nhiêu mục đầu đúng, không mục thừa nào sai, cờ không bật', () => {
    let soBoCoTren5 = 0;
    for (let luot = 0; luot < 600; luot++) {
      const { muc, giuRieng } = boMucNgau(2 + ngau(140));
      const dung = thamChieu(muc, giuRieng);
      if (dung.length > 5) soBoCoTren5++;
      const du = doCapCoTheTrung(muc, { giuRieng, soDau: 1, nganSach: NGAN_SACH_MOT_MUC });
      expect(du.chuaDoHet).toBe(false);
      expect(idTim(muc, du.cap), `bộ ${luot}, không dừng sớm`).toEqual(dung);
      // Mọi cặp trả về đều có mục đầu danh sách.
      expect(du.cap.every((c) => c.aId === muc[0]!.id || c.bId === muc[0]!.id)).toBe(true);
      for (const d of [1, 2, 6]) {
        const som = doCapCoTheTrung(muc, { giuRieng, soDau: 1, nganSach: NGAN_SACH_MOT_MUC, dungKhiDu: d });
        const tim = idTim(muc, som.cap);
        expect(som.chuaDoHet).toBe(false);
        expect(tim.slice(0, d), `bộ ${luot}, dừng ở ${d}`).toEqual(dung.slice(0, d));
        expect(tim.every((id) => dung.includes(id)), `bộ ${luot}, dừng ở ${d}: có mục thừa không trùng thật`).toBe(true);
        // Cách dịch vụ tính cho đơn vị (dừng ở 6): 5 câu đầu và cờ "còn nữa".
        if (d === 6) expect([tim.slice(0, 5), tim.length > 5]).toEqual([dung.slice(0, 5), dung.length > 5]);
      }
    }
    // Bộ thử phải có đủ ca vượt 5 mục, không thì cờ "còn nữa" chưa được thử.
    expect(soBoCoTren5).toBeGreaterThan(60);
  }, 120_000);

  it('ngân sách đường một mục là 20 triệu, bằng một phần tư ngân sách dò cả danh mục; dịch vụ dùng hằng đó, không còn Infinity', () => {
    expect(NGAN_SACH_MOT_MUC).toBe(20_000_000);
    const loi = doc('src/core/tai-san.ts');
    expect(loi).toContain('const NGAN_SACH_DO_TRUNG = 80_000_000;');
    expect(loi).toContain('export const NGAN_SACH_MOT_MUC = NGAN_SACH_DO_TRUNG / 4;');
    const dichVu = doc('src/services/tai-san-service.ts');
    expect(dichVu).toContain('nganSach: NGAN_SACH_MOT_MUC,');
    expect(dichVu).not.toContain('Infinity');
    expect(dichVu).toContain('const SO_TRUNG_HIEN = 20;');
    expect(dichVu).toContain('const SO_CAU_NHAC = 5;');
  });

  it('5.000 tên dài 299 ký tự khác nhau rải rác sát ngưỡng 20% (không bỏ được đầu đuôi) trên 30 xã: hết ngân sách thì cờ bật, mục tìm được đều trùng thật, dưới 1,5 giây; dừng ở 6 thì xong gần như tức thì', () => {
    const chu = 'abcdefghijklmnopqrstuvwxyz';
    const goc = Array.from({ length: 299 }, (_, i) => (i % 9 === 8 ? ' ' : chu[(i * 7) % 26]!));
    // 60 vị trí rải đều, không nằm ở hai đầu, mỗi tên một chữ khác: hai tên bất kỳ khác nhau khoảng 57 chỗ, ngưỡng là 59.
    const ten = (k: number): string => {
      const c = [...goc];
      let x = (k + 7) * 2654435761;
      for (let p = 2; p < 299; p += 5) {
        x = (Math.imul(x, 1103515245) + 12345) >>> 0;
        c[p] = chu[(x >>> 8) % 26]!;
      }
      return tenSoSanh(c.join(''));
    };
    const xa = Array.from({ length: 30 }, (_, i) => i + 1);
    const muc = Array.from({ length: 5000 }, (_, i): MucSoTen => ({ id: i + 1, loai: 'DU_AN', tenSoSanh: ten(i), diaBanIds: xa }));
    doCapCoTheTrung(muc.slice(0, 50), { soDau: 1, nganSach: NGAN_SACH_MOT_MUC });
    let t0 = performance.now();
    const du = doCapCoTheTrung(muc, { soDau: 1, nganSach: NGAN_SACH_MOT_MUC });
    const msDu = performance.now() - t0;
    expect(du.chuaDoHet).toBe(true);
    expect(du.cap.length).toBeGreaterThan(100);
    expect(du.cap.length).toBeLessThan(1000);
    for (const c of du.cap) {
      expect(c.aId).toBe(1);
      expect(ganGiongThamChieu(muc[0]!.tenSoSanh, muc[c.bId - 1]!.tenSoSanh)).toBe(true);
    }
    expect(msDu, `mất ${Math.round(msDu)} ms`).toBeLessThan(1500);
    t0 = performance.now();
    const som = doCapCoTheTrung(muc, { soDau: 1, nganSach: NGAN_SACH_MOT_MUC, dungKhiDu: 6 });
    const msSom = performance.now() - t0;
    expect([som.cap.length, som.chuaDoHet]).toEqual([6, false]);
    expect(som.cap.map((c) => c.bId)).toEqual(du.cap.slice(0, 6).map((c) => c.bId));
    expect(msSom, `mất ${Math.round(msSom)} ms`).toBeLessThan(500);
    // Không ngân sách thì mới biết đủ: nhiều hơn hẳn phần tìm được khi có ngân sách.
    const khongNganSach = doCapCoTheTrung(muc.slice(0, 1500), { soDau: 1, nganSach: Infinity });
    expect(khongNganSach.chuaDoHet).toBe(false);
    expect(khongNganSach.cap.length).toBeGreaterThan(du.cap.length);
  }, 120_000);
});

// ---------- Qua HTTP ----------

describe('trần 20 mục ở trang một mục của Ban, 5 câu nhắc cho đơn vị, ba trường mới (19.12 điểm 7)', () => {
  let bo: BoThu;
  let dc: DanCu4;
  let td: Khach;
  beforeAll(async () => {
    bo = await dungUngDung();
    dc = await dungDanCu4(bo);
    td = dc.thamDinh.k;
  }, 120_000);
  afterAll(async () => {
    await bo?.dong();
  });
  // Đợt 5 (mục 20.14, INFO-78): thêm cờ coTheTrungChuaDoHet. Danh mục ở đây nhỏ nên máy luôn so hết: cờ này luôn tắt.
  const KHOA_LUU = ['coTheTrung', 'coTheTrungChuaDoHet', 'coTheTrungConNua', 'muc'];
  const cauNhac = (ma: string): string => `Tên này gần giống mục ${ma} đơn vị đã khai. Kiểm tra để không khai hai lần.`;
  const luu = (res: { status: number; body: unknown }, ma = 200): KetQuaLuuTaiSan => doi<KetQuaLuuTaiSan>(res as never, ma);

  it('đơn vị thêm lần lượt 8 nhà, đất tên gần giống nhau: mỗi lần nhiều nhất 5 câu nhắc là 5 mục khai sớm nhất; cờ coTheTrungConNua chỉ bật khi có từ 6 mục gần giống trở lên; sửa, khôi phục cũng vậy; giữ riêng thì không tính', async () => {
    const xa = await taoDonViThu(bo, 'Xã Mẫu Trần Nhắc', 'dux_trannhac');
    const ds: TaiSanChiTiet[] = [];
    for (let i = 1; i <= 8; i++) {
      const kq = luu(await taoMuc(xa.k, { ten: `Trụ sở cũ Mẫu nhắc số ${i}` }), 201);
      expect(Object.keys(kq).sort()).toEqual(KHOA_LUU);
      expect(kq.coTheTrung.map((c) => c.id), `lần thêm thứ ${i}`).toEqual(ds.slice(0, 5).map((m) => m.id));
      expect(kq.coTheTrungConNua, `lần thêm thứ ${i}`).toBe(ds.length > 5);
      expect(kq.coTheTrungChuaDoHet, `lần thêm thứ ${i}`).toBe(false);
      for (const c of kq.coTheTrung) {
        const m = ds.find((x) => x.id === c.id)!;
        expect(c).toEqual({ id: m.id, ma: m.ma, ten: m.ten, thongBao: cauNhac(m.ma) });
      }
      ds.push(kq.muc);
    }
    const id = ds.map((m) => m.id);

    // Sửa mục thứ 8 (7 mục khác gần giống): 5 mục đầu, còn nữa. Sửa mục thứ 1: năm mục kế tiếp, còn nữa.
    let kq = luu(await suaMuc(xa.k, id[7]!, { hienTrang: 'Đã sửa (mẫu).' }));
    expect(Object.keys(kq).sort()).toEqual(KHOA_LUU);
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua, kq.coTheTrungChuaDoHet]).toEqual([id.slice(0, 5), true, false]);
    kq = luu(await suaMuc(xa.k, id[0]!, { hienTrang: 'Đã sửa (mẫu).' }));
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua]).toEqual([id.slice(1, 6), true]);

    // Bỏ mục 7 và 8: phản hồi của lệnh bỏ không mang câu nhắc. Còn 6 mục: mỗi mục có đúng 5 mục gần giống, cờ tắt.
    for (const i of [6, 7]) {
      const bo1 = doi<Record<string, unknown>>(await boMuc(xa.k, id[i]!));
      expect(Object.keys(bo1).filter((k) => k.startsWith('coTheTrung'))).toEqual([]);
    }
    kq = luu(await suaMuc(xa.k, id[0]!, { hienTrang: 'Đã sửa lần hai (mẫu).' }));
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua]).toEqual([id.slice(1, 6), false]);
    kq = luu(await suaMuc(xa.k, id[5]!, { hienTrang: 'Đã sửa (mẫu).' }));
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua]).toEqual([id.slice(0, 5), false]);

    // Khôi phục mục 7: cùng dạng phản hồi, 6 mục khác gần giống nên cờ bật.
    kq = luu(await khoiPhucMuc(xa.k, id[6]!));
    expect(Object.keys(kq).sort()).toEqual(KHOA_LUU);
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua]).toEqual([id.slice(0, 5), true]);

    // Phòng 2 quyết định giữ riêng mục 7 với mục 1 và mục 2: mục 7 chỉ còn 4 mục gần giống chưa quyết định.
    doi(await giuRieng(td, id[6]!, id[0]!));
    doi(await giuRieng(td, id[1]!, id[6]!));
    kq = luu(await suaMuc(xa.k, id[6]!, { hienTrang: 'Đã sửa (mẫu).' }));
    expect([kq.coTheTrung.map((c) => c.id), kq.coTheTrungConNua]).toEqual([id.slice(2, 6), false]);

    // Đổi sang tên khác hẳn: không câu nhắc, cờ tắt.
    kq = luu(await suaMuc(xa.k, id[6]!, { ten: 'Nhà văn hóa thôn Mẫu khác hẳn' }));
    expect([kq.coTheTrung, kq.coTheTrungConNua]).toEqual([[], false]);
  }, 120_000);

  it('Ban mở trang một mục có 24 mục gần giống: coTheTrung đúng 20 mục khai sớm nhất theo thứ tự, coTheTrungTong 24, cờ chưa dò hết tắt; mục có 3 mục gần giống: đủ 3; mục đã bỏ, đã gộp: rỗng; Lãnh đạo xem như Phòng 2', async () => {
    const xa = await taoDonViThu(bo, 'Xã Mẫu Trần Hai Mươi', 'dux_tranhaimuoi');
    const id: number[] = [];
    for (let i = 1; i <= 25; i++) id.push((await taoMucOk(xa.k, { ten: `Kho cũ Mẫu hai mươi lăm số ${i}` })).id);
    const le: number[] = [];
    for (let i = 1; i <= 4; i++) le.push((await taoMucOk(xa.k, { ten: `Bể nước Mẫu lẻ loi ${i}` })).id);

    const cuoi = await xemMuc(td, id[24]!);
    expect(cuoi.coTheTrung.map((x) => x.id)).toEqual(id.slice(0, 20));
    expect([cuoi.coTheTrungTong, cuoi.coTheTrungChuaDoHet]).toEqual([24, false]);
    const dau = await xemMuc(td, id[0]!);
    expect(dau.coTheTrung.map((x) => x.id)).toEqual(id.slice(1, 21));
    expect([dau.coTheTrungTong, dau.coTheTrungChuaDoHet]).toEqual([24, false]);
    const giua = await xemMuc(td, id[10]!);
    expect(giua.coTheTrung.map((x) => x.id)).toEqual([...id.slice(0, 10), ...id.slice(11, 21)]);
    // Lãnh đạo Ban: cùng nội dung.
    const ld = doi<TaiSanChiTietBan>(await dc.lanhDao.k.get(`/api/tai-san/${id[24]}`));
    expect([ld.coTheTrung.map((x) => x.id), ld.coTheTrungTong, ld.coTheTrungChuaDoHet]).toEqual([id.slice(0, 20), 24, false]);

    const ba = await xemMuc(td, le[0]!);
    expect([ba.coTheTrung.map((x) => x.id), ba.coTheTrungTong, ba.coTheTrungChuaDoHet]).toEqual([le.slice(1), 3, false]);

    // Giữ riêng một cặp: mục kia ra khỏi danh sách và khỏi tổng.
    doi(await giuRieng(td, id[24]!, id[0]!));
    const sauGiu = await xemMuc(td, id[24]!);
    expect([sauGiu.coTheTrung.map((x) => x.id), sauGiu.coTheTrungTong]).toEqual([id.slice(1, 21), 23]);
    expect(sauGiu.giuRiengVoi.map((x) => x.id)).toEqual([id[0]]);

    // Mục đã bỏ và mục đã gộp không còn được dò: danh sách rỗng, tổng 0, cờ tắt; các mục kia cũng không còn thấy chúng.
    doi(await boMuc(xa.k, le[3]!));
    doi(await gop(td, le[0]!, le[1]!));
    for (const m of [le[3]!, le[1]!]) {
      const x = await xemMuc(td, m);
      expect([x.coTheTrung, x.coTheTrungTong, x.coTheTrungChuaDoHet], String(m)).toEqual([[], 0, false]);
    }
    const con = await xemMuc(td, le[0]!);
    expect([con.coTheTrung.map((x) => x.id), con.coTheTrungTong]).toEqual([[le[2]], 1]);
  }, 180_000);

  it('kênh phụ (19.8 điểm 2): 7 dự án cùng tên của một sở trên địa bàn của xã không làm xã nhận câu nhắc hay cờ coTheTrungConNua; phản hồi của xã không nhắc gì tới mục của sở; trang mục của đơn vị không mang ba trường của Ban', async () => {
    const xa = await taoDonViThu(bo, 'Xã Mẫu Kênh Phụ', 'dux_kenhphu');
    const so = await taoDonViThu(bo, 'Sở Mẫu Kênh Phụ', 'so_kenhphu', 'SO_NGANH');
    const TEN = 'Đường liên thôn Mẫu kênh phụ';
    const cuaSo: TaiSanChiTiet[] = [];
    for (let i = 0; i < 7; i++) cuaSo.push(await taoMucOk(so.k, { loai: 'DU_AN', ten: TEN, diaBanIds: [xa.donViId] }));

    // Xã khai một dự án cùng tên, cùng địa bàn: không câu nhắc, cờ tắt, và không chữ nào về mục của sở.
    const res = await taoMuc(xa.k, { loai: 'DU_AN', ten: TEN });
    const kq = luu(res, 201);
    expect([kq.coTheTrung, kq.coTheTrungConNua]).toEqual([[], false]);
    const chu = JSON.stringify(res.body);
    for (const m of cuaSo) expect(chu.includes(m.ma), m.ma).toBe(false);
    expect(chu.includes('Sở Mẫu Kênh Phụ')).toBe(false);

    // Xã khai thêm một dự án cùng tên: đúng một câu nhắc về mục của chính xã, cờ vẫn tắt dù trên địa bàn có 8 mục cùng tên.
    const lan2 = luu(await taoMuc(xa.k, { loai: 'DU_AN', ten: TEN }), 201);
    expect([lan2.coTheTrung.map((c) => c.id), lan2.coTheTrungConNua]).toEqual([[kq.muc.id], false]);
    const sua = luu(await suaMuc(xa.k, kq.muc.id, { hienTrang: 'Đã sửa (mẫu).' }));
    expect([sua.coTheTrung.map((c) => c.id), sua.coTheTrungConNua]).toEqual([[lan2.muc.id], false]);
    // Ngược lại: sở sửa mục của mình thì chỉ thấy 6 mục kia của sở (5 câu, còn nữa), không thấy hai mục của xã.
    const cuaSoSua = luu(await suaMuc(so.k, cuaSo[6]!.id, { hienTrang: 'Đã sửa (mẫu).' }));
    expect([cuaSoSua.coTheTrung.map((c) => c.id), cuaSoSua.coTheTrungConNua]).toEqual([cuaSo.slice(0, 5).map((m) => m.id), true]);
    const chuSo = JSON.stringify(cuaSoSua);
    for (const m of [kq.muc, lan2.muc]) expect(chuSo.includes(m.ma), m.ma).toBe(false);

    // Trang mục của đơn vị (đọc) không có trường nào về mục có thể trùng; đường của Ban thì đơn vị không gọi được.
    const cuaXa = await layMuc(xa.k, kq.muc.id);
    expect(Object.keys(cuaXa).filter((k) => k.startsWith('coTheTrung') || k === 'giuRiengVoi' || k === 'mucDaGop')).toEqual([]);
    expect((await xa.k.get(`/api/tai-san/${kq.muc.id}`)).status).toBe(403);
    expect((await xa.k.get(`${GOC}/${cuaSo[0]!.id}`)).status).toBe(404);

    // Ban thì thấy đủ: mục của xã có 8 mục cùng tên khác trên địa bàn.
    const ban = await xemMuc(td, kq.muc.id);
    expect([ban.coTheTrung.length, ban.coTheTrungTong, ban.coTheTrungChuaDoHet]).toEqual([8, 8, false]);
  }, 120_000);
});

// ---------- Trang và CSS (kiểm tĩnh) ----------

describe('câu trên trang đúng từng chữ với ARCHITECTURE.md mục 19.12 điểm 7; bộ chọn CSS mới không lan sang trang khác', () => {
  const kienTruc = doc('ARCHITECTURE.md');
  const chiTiet = gonTrang(doc('src/pages/tai-san-chi-tiet.tsx'));
  const donViMuc = gonTrang(doc('src/pages/tai-san-don-vi-muc.tsx'));

  it('trang một mục của Ban: dòng "Chỉ hiện ... mục đầu trong ... mục có thể trùng" chỉ hiện khi tổng lớn hơn số mục đang hiện; dòng "máy mới dò được một phần" chỉ hiện khi cờ bật (câu của INFO-77, INFO-78 sau đợt 5)', () => {
    expect(kienTruc).toContain('"Chỉ hiện 20 mục đầu trong {tổng} mục có thể trùng. Xem đủ ở thẻ "Có thể trùng" của trang Dự án, nhà đất toàn tỉnh."');
    expect(chiTiet).toContain(
      '{m.coTheTrungTong > m.coTheTrung.length && ( <ThongBao loai="luu-y"> Chỉ hiện {m.coTheTrung.length} mục đầu trong {soVi(m.coTheTrungTong)} mục có thể trùng. Xem đủ ở thẻ "Có thể trùng" của trang Dự án, nhà đất toàn tỉnh. </ThongBao> )}',
    );
    // INFO-77 (mục 20.13, chốt ở 20.14 điểm 3): dòng lưu ý nằm DƯỚI danh sách nên câu nói "trên đây".
    const cau = 'Danh mục rất lớn nên máy mới dò được một phần. Danh sách trên đây có thể chưa đủ.';
    expect(kienTruc).toContain(`"${cau}"`);
    expect(chiTiet).toContain(`{m.coTheTrungChuaDoHet && ( <ThongBao loai="luu-y"> ${cau} </ThongBao> )}`);
    // Trong tệp, dòng lưu ý đứng sau danh sách (thẻ <ul> của khối "Có thể trùng với").
    const dauKhoi = chiTiet.indexOf('<h2 id="co-the-trung">');
    const khoi = chiTiet.slice(dauKhoi, chiTiet.indexOf('</section>', dauKhoi));
    expect(khoi.indexOf('</ul>')).toBeGreaterThan(0);
    expect(khoi.indexOf('</ul>')).toBeLessThan(khoi.indexOf(cau));
    // Trang chỉ có MỘT chỗ nói "trên đây"; câu cũ "dưới đây" không còn ở trang này (vẫn đúng ở thẻ "Có thể trùng" của trang
    // toàn tỉnh, nơi dòng lưu ý đứng TRÊN danh sách).
    expect(chiTiet.split('Danh sách trên đây có thể chưa đủ.').length - 1).toBe(1);
    expect(chiTiet).not.toContain('Danh sách dưới đây có thể chưa đủ.');
    expect(gonTrang(doc('src/pages/tai-san-toan-tinh.tsx'))).toContain(
      '<ThongBao loai="luu-y">Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ.</ThongBao>',
    );
    // INFO-78: danh sách rỗng thì không dựng khối danh sách rỗng, chỉ hiện một dòng lưu ý riêng.
    expect(chiTiet).toContain('{m.coTheTrung.length > 0 && ( <section className="khoi" aria-labelledby="co-the-trung">');
    const cauRong = 'Danh mục rất lớn nên máy mới dò được một phần và chưa thấy mục nào có thể trùng.';
    expect(kienTruc).toContain(`"${cauRong}"`);
    expect(chiTiet).toContain(`{m.coTheTrung.length === 0 && m.coTheTrungChuaDoHet && ( <ThongBao loai="luu-y"> ${cauRong} </ThongBao> )}`);
    // Hai câu không bao giờ cùng hiện: một câu nằm trong khối chỉ dựng khi có danh sách, câu kia chỉ khi danh sách rỗng.
    expect(khoi).not.toContain(cauRong);
  });

  it('trang mục của đơn vị: dòng "Còn những mục khác có tên gần giống..." đi cùng các câu nhắc, đặt và xóa một lượt; câu "máy chưa so hết" chỉ hiện khi không có câu nhắc nào (INFO-78)', () => {
    const cau = 'Còn những mục khác có tên gần giống. Xem lại danh sách đã khai để không khai hai lần.';
    expect(kienTruc).toContain(`"${cau}"`);
    expect(donViMuc).toContain(`{trung.conNua && ( <ThongBao loai="luu-y"> ${cau} </ThongBao> )}`);
    // Một trạng thái chung cho câu nhắc, dòng "còn nữa" và cờ "chưa so hết": không có chỗ nào đặt riêng một trong ba.
    expect(donViMuc).toContain('setTrung({ cau: kq.coTheTrung, conNua: kq.coTheTrungConNua, chuaDoHet: kq.coTheTrungChuaDoHet });');
    expect(donViMuc).toContain('setTrung({ cau: [], conNua: false, chuaDoHet: false });');
    expect(donViMuc.match(/setTrung\(/g)!.length).toBe(2);
    expect(donViMuc).toContain('coTheTrungConNua: kq.coTheTrungConNua,');
    expect(donViMuc).toContain('coTheTrungChuaDoHet: kq.coTheTrungChuaDoHet,');
    // INFO-78 (mục 20.13): chưa thấy mục nào mà máy chưa so hết thì hiện đúng câu này, đúng một chỗ.
    const cauChuaHet = 'Danh mục của đơn vị rất lớn nên máy chưa so hết. Xem lại danh sách đã khai để không khai hai lần.';
    expect(kienTruc).toContain(`"${cauChuaHet}"`);
    expect(donViMuc).toContain(`{trung.cau.length === 0 && trung.chuaDoHet && ( <ThongBao loai="luu-y"> ${cauChuaHet} </ThongBao> )}`);
    expect(donViMuc.split(cauChuaHet).length - 1).toBe(1);
  });

  it('câu cảnh báo của đặc tả mục 12 (dạng gọn) nằm ngay dưới ô "Lý do bỏ (bắt buộc)" và ô "Lý do hủy gộp (bắt buộc)" (INFO-72)', () => {
    const bieu = gonTrang(doc('src/components/tai-san/bieu-muc.tsx'));
    expect(bieu).toMatch(/nhan="Lý do bỏ \(bắt buộc\)"[^<]*\/> <LoiNhacMat gon \/> <\/HopXacNhan>/);
    expect(chiTiet).toMatch(/nhan="Lý do hủy gộp \(bắt buộc\)"[^<]*\/> <LoiNhacMat gon \/> <\/HopXacNhan>/);
  });

  it('nút "Gỡ" trong nhãn xã, phường: cao từ 44px; gỡ xong tiêu điểm sang nút "Gỡ" kế sau, không có thì kế trước, hết thì về nút mở danh sách (D6-07, INFO-73)', () => {
    const css = doc('src/styles/dot-4.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const cao = [...css.matchAll(/\.chon-dia-ban__chip \.nut\s*\{([^{}]*)\}/g)].map((m) => /min-height:\s*(\d+)px/.exec(m[1]!)?.[1]).filter(Boolean);
    expect(cao).toEqual(['44']);
    const ui = gonTrang(doc('src/components/ui/tai-san.tsx'));
    expect(ui).toContain('const sau = daChon.slice(i + 1).find((y) => !diaBanDoGop.includes(y.id));');
    expect(ui).toContain('const truoc = [...daChon.slice(0, i)].reverse().find((y) => !diaBanDoGop.includes(y.id));');
    expect(ui).toContain('chuyenTiep.current = sau ? sau.id : truoc ? truoc.id : "mo";');
    expect(ui).toContain('if (dich === "mo") nutMo.current?.focus(); else nutGo.current.get(dich)?.focus();');
  });

  it('bộ chọn theo aria-labelledby của hai danh sách trên trang mục của Ban chỉ khớp với đúng trang đó', () => {
    const css = doc('src/styles/dot-4.css');
    expect(css).toContain('section[aria-labelledby="co-the-trung"] ul > li + li,');
    expect(css).toContain('section[aria-labelledby="giu-rieng"] ul > li + li { margin-top: 12px; }');
    const tepMa: string[] = [];
    const duyet = (thuMuc: string): void => {
      for (const ten of readdirSync(thuMuc)) {
        const duong = path.join(thuMuc, ten);
        if (statSync(duong).isDirectory()) duyet(duong);
        else if (/\.tsx?$/.test(ten)) tepMa.push(duong);
      }
    };
    duyet(path.join(GOC_KHO, 'src'));
    duyet(path.join(GOC_KHO, 'app'));
    const dung = (chuoi: string): string[] =>
      tepMa.filter((t) => readFileSync(t, 'utf8').includes(chuoi)).map((t) => path.relative(GOC_KHO, t).split(path.sep).join('/'));
    for (const id of ['co-the-trung', 'giu-rieng']) {
      expect(dung(`aria-labelledby="${id}"`), id).toEqual(['src/pages/tai-san-chi-tiet.tsx']);
      expect(dung(`id="${id}"`), id).toEqual(['src/pages/tai-san-chi-tiet.tsx']);
    }
  });
});
