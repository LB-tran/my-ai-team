// Đợt 5, phần 2: các chỗ sửa sau lượt kiểm toán phần 1 và phát hiện D7-01.
//
// Điều phải giữ:
//   1. INFO-84: lệnh HEAD lên bốn tuyến xuất tệp bị từ chối (405, Allow: GET) SAU cửa quyền và TRƯỚC mọi việc làm kèm:
//      không dựng tệp, không trừ lượt, không ghi nhật ký. Tuyến tải tệp khác không có việc làm kèm thì HEAD vô hại.
//   2. INFO-88: số tiền âm hiện đúng dấu và đúng phần lẻ.
//   3. INFO-89: ký tự định dạng không nhìn thấy (đảo chiều chữ, khoảng trắng không độ rộng, dấu thứ tự byte) bị bỏ ở cửa vào,
//      trước khi ghép dấu; chữ tiếng Việt không đổi; so trùng tên và tìm không dấu không bị lệch; tệp xuất không chứa
//      các ký tự đó kể cả khi dữ liệu cũ còn.
//   4. INFO-86, INFO-82: hai câu chữ trên trang Tổng quan và trang Số liệu.
//   5. D7-01: bốn số của danh mục ở bảng "Việc giao riêng theo nhóm" là liên kết sang trang Danh mục nhiệm vụ (mục 20.14
//      điểm 1), ở cả bảng cho máy tính và khối thu gọn cho điện thoại, kể cả dòng cộng.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { ViecGiaoRieng } from '@/components/tong-hop/tong-quan-khoi';
import { boDau, chuanHoaDoanVan, chuanHoaTen, chuanHoaTenDangNhap, khoaTen, laTenDangNhapHopLe } from '@/core/chuan-hoa';
import type { XemTruoc } from '@/core/kieu';
import { docTienTrieu, hienTienTrieu } from '@/core/so';
import { khachMoi } from './helpers/bang-endpoint';
import { datNgayNghiepVu, luuBaoCao } from './helpers/dot-3';
import { MA_DOT_5, NGAY_K, bangDonVi, docDocx, docXlsxCoKieu, dungBoK, goiXuat, taiTepXuat, tongQuan } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { taoTepDanhSach } from './helpers/excel';
import { cauLoi, maLoi } from './helpers/khach';
import { docZip } from './helpers/zip';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (tep: string): string => readFileSync(path.join(GOC, tep), 'utf8');

let b: BoK;
let q1: number;
let q2: number;

beforeAll(async () => {
  b = await dungBoK();
  datNgayNghiepVu(NGAY_K);
  [q1, q2] = [b.ky.quy[1], b.ky.quy[2]];
}, 180_000);
afterAll(() => b.dong());

// ---------- INFO-84 ----------

describe('INFO-84: lệnh HEAD lên các tuyến xuất tệp', () => {
  const BON_TEP = (kyId: number): string[] => [`/api/xuat/so-lieu.xlsx?kyId=${kyId}`, `/api/xuat/nhiem-vu.xlsx?kyId=${kyId}`, `/api/xuat/bao-cao.docx?kyId=${kyId}`, '/api/tai-san/xuat-excel'];
  const MA_XUAT = [...MA_DOT_5, 'tai_san.xuat_excel'];

  it('người có quyền: HEAD nhận 405 kèm Allow: GET, không tên tệp, không lưu đệm; tham số thiếu hay hỏng cũng 405 (HEAD bị chặn trước khi xét tham số)', async () => {
    const { k } = await khachMoi(b.bo, 'THAM_DINH');
    const { k: ld } = await khachMoi(b.bo, 'LANH_DAO');
    // Tham số thiếu, hỏng, hoặc chỉ tới năm không có kỳ nào: lệnh GET nhận 400 hoặc 404 (viết tay ở cột hai).
    const HONG: [string, number][] = [
      ['/api/xuat/so-lieu.xlsx', 400],
      ['/api/xuat/so-lieu.xlsx?kyId=abc', 400],
      ['/api/xuat/bao-cao.docx?kyId=1&nam=2027', 400],
      ['/api/xuat/nhiem-vu.xlsx?nam=1999', 404],
      ['/api/xuat/bao-cao.docx?kyId=999999', 404],
      ['/api/tai-san/xuat-excel?loai=KHONG_CO', 400],
    ];
    const hong = HONG.map(([u]) => u);
    for (const khach of [k, ld]) {
      for (const u of [...BON_TEP(q1), ...hong]) {
        const res = await khach.goi('HEAD', u);
        expect(res.status, u).toBe(405);
        expect(res.headers.allow, u).toBe('GET');
        expect(String(res.headers['cache-control']), u).toContain('no-store');
        expect(res.headers['content-disposition'], u).toBeUndefined();
        expect(String(res.headers['content-type']), u).toContain('application/json');
        // Phản hồi của HEAD không có thân; không byte nào của tệp đi ra.
        expect(res.text ?? '', u).toBe('');
      }
    }
    // Cùng tham số hỏng đó, lệnh GET vẫn nhận 400 hoặc 404 như trước: chỗ chặn HEAD không đổi cách xét tham số của GET.
    for (const [u, ma] of HONG) expect([(await k.get(u)).status, u]).toEqual([ma, u]);
    // Thông điệp của mã lỗi mới là tiếng Việt, đúng câu đã định.
    const { AppError } = await import('@/core/errors');
    const loi = new AppError('METHOD_NOT_ALLOWED');
    expect([loi.httpStatus, loi.message]).toEqual([405, 'Đường dẫn này chỉ nhận lệnh GET.']);
  }, 120_000);

  it('cửa quyền đứng trước: chưa đăng nhập 401, đơn vị và Quản trị 403, không ai trong số đó nhận 405 hay header Allow', async () => {
    const khach: [string, Awaited<ReturnType<typeof khachMoi>>['k'], number, string][] = [
      ['chưa đăng nhập', (await khachMoi(b.bo, 'CHUA_DANG_NHAP')).k, 401, 'UNAUTHENTICATED'],
      ['đơn vị', (await khachMoi(b.bo, 'DON_VI')).k, 403, 'FORBIDDEN'],
      ['Quản trị', b.quanTri.k, 403, 'FORBIDDEN'],
    ];
    for (const [ten, k, ma, loi] of khach) {
      for (const u of BON_TEP(q1)) {
        const res = await k.goi('HEAD', u);
        expect([res.status, res.headers.allow], `${ten}: HEAD ${u}`).toEqual([ma, undefined]);
        // Cùng người đó gọi GET thì nhận đúng mã lỗi ấy, có thân.
        const get = await k.get(u);
        expect([get.status, maLoi(get)], `${ten}: GET ${u}`).toEqual([ma, loi]);
      }
    }
  }, 120_000);

  it('HEAD không trừ lượt, không ghi nhật ký, không giữ khóa "mỗi lúc một tệp": 40 lệnh HEAD rồi vẫn xuất đủ 30 tệp, lượt 31 mới bị 429; nhật ký có đúng 30 dòng', async () => {
    const { k, tk } = await khachMoi(b.bo, 'THAM_DINH');
    const tep = BON_TEP(q1);
    const soNhatKy = await b.bo.db.nhatKy.count();
    // Gọi dồn dập, cả cùng lúc: nếu HEAD đi tới bộ dựng tệp thì sẽ có lệnh nhận 429 vì khóa một lượt.
    const dot = await Promise.all(Array.from({ length: 12 }, (_, i) => k.goi('HEAD', tep[i % 4]!)));
    expect(dot.map((r) => r.status)).toEqual(Array.from({ length: 12 }, () => 405));
    for (let i = 0; i < 28; i++) expect((await k.goi('HEAD', tep[i % 4]!)).status).toBe(405);
    expect(await b.bo.db.nhatKy.count(), 'HEAD không được ghi dòng nhật ký nào').toBe(soNhatKy);
    const ma: number[] = [];
    for (let i = 0; i < 30; i++) ma.push((await k.get(tep[i % 4]!, { nhiPhan: true })).status);
    expect(ma).toEqual(Array.from({ length: 30 }, () => 200));
    const res = await k.get(tep[0]!);
    expect([res.status, maLoi(res), cauLoi(res)]).toEqual([429, 'RATE_LIMITED', 'Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.']);
    // Hết lượt rồi thì HEAD vẫn là 405, không phải 429: nó không đi tới bộ đếm.
    expect((await k.goi('HEAD', tep[0]!)).status).toBe(405);
    expect(await b.bo.db.nhatKy.count({ where: { taiKhoanId: tk!.id, hanhDong: { in: MA_XUAT } } })).toBe(30);
  }, 300_000);

  it('tuyến đọc khác của đợt 5 không có việc làm kèm: HEAD vẫn được phục vụ như GET (200), không ghi nhật ký', async () => {
    const { k } = await khachMoi(b.bo, 'THAM_DINH');
    const truoc = await b.bo.db.nhatKy.count();
    for (const u of [`/api/tong-hop/tong-quan?kyId=${q1}`, `/api/tong-hop/so-lieu?kyId=${q1}`, `/api/tong-hop/bang-don-vi?kyId=${q1}`, `/api/don-vi/${b.dv.K1.id}/ho-so`]) {
      const res = await k.goi('HEAD', u);
      expect([res.status, res.headers.allow], u).toEqual([200, undefined]);
    }
    expect(await b.bo.db.nhatKy.count()).toBe(truoc);
  }, 60_000);

  // Đến hết đợt 5 test này ghim hiện trạng "HEAD trả 200 như GET" (INFO-96). Đợt 6 (ARCHITECTURE.md mục 21, dòng INFO-96)
  // đổi hợp đồng: hai tuyến tải còn lại cũng từ chối HEAD bằng 405 như bốn tuyến xuất, vẫn sau cửa quyền.
  it('tệp mẫu Excel của đơn vị và tuyến tải PDF (INFO-96, đổi ở đợt 6): HEAD trả 405 có Allow: GET, không tên tệp, thân rỗng; cửa quyền vẫn xét trước; không để lại gì', async () => {
    const dv = b.dv.K1.tk!.k;
    const truoc = [await b.bo.db.nhatKy.count(), await b.bo.db.loNhap.count()];
    const get = await dv.get('/api/tai-san-cua-toi/tep-mau', { nhiPhan: true });
    expect(get.status).toBe(200);
    expect(get.headers['content-disposition']).toMatch(/attachment/);
    for (let i = 0; i < 5; i++) {
      const head = await dv.goi('HEAD', '/api/tai-san-cua-toi/tep-mau');
      expect([head.status, head.headers.allow, head.headers['content-disposition'], head.text ?? '']).toEqual([405, 'GET', undefined, '']);
    }
    // Tuyến tải PDF: 405 với mọi mã, kể cả mã không có (không dò được tệp nào có thật).
    for (const id of [1, 999_999]) {
      const head = await dv.goi('HEAD', `/api/tep/${id}`);
      expect([head.status, head.headers.allow, head.headers['content-disposition']], String(id)).toEqual([405, 'GET', undefined]);
    }
    expect([await b.bo.db.nhatKy.count(), await b.bo.db.loNhap.count()]).toEqual(truoc);
    // Cửa quyền xét trước: người khác vai 403, chưa đăng nhập 401.
    expect((await b.thamDinh.k.goi('HEAD', '/api/tai-san-cua-toi/tep-mau')).status).toBe(403);
    expect((await dv.goi('HEAD', '/api/tai-san-cua-toi/tep-mau', { cookie: false })).status).toBe(401);
    expect((await dv.goi('HEAD', '/api/tep/1', { cookie: false })).status).toBe(401);
    // GET sau đó vẫn chạy bình thường.
    expect((await dv.get('/api/tai-san-cua-toi/tep-mau', { nhiPhan: true })).status).toBe(200);
  }, 60_000);

  it('mã nguồn: cả bốn tuyến xuất gắn chiNhanGet ngay sau cửa quyền và trước bộ xét tham số, bộ đếm lượt; không tuyến xuất nào thiếu', () => {
    const d5 = doc('src/api/routes/dot-5.ts');
    const d4 = doc('src/api/routes/dot-4.ts');
    for (const t of ['/xuat/so-lieu.xlsx', '/xuat/nhiem-vu.xlsx', '/xuat/bao-cao.docx']) {
      expect(d5, t).toMatch(new RegExp(`r\\.get\\('${t.replace(/[./]/g, '\\$&')}', xem, chiNhanGet, validate\\(\\{ query: xuatQuery \\}\\), gioiHan, motLuot\\(`));
    }
    expect(d4).toContain("r.get('/tai-san/xuat-excel', xem, chiNhanGet, validate({ query: xuatTaiSanQuery }), xuatTep.gioiHan, xuatTep.motLuot(ts.xuatExcel));");
    // Mọi tuyến có bộ đếm lượt xuất đều có chiNhanGet.
    for (const ma of [d4, d5]) {
      for (const dong of ma.split('\n').filter((x) => /motLuot\(/.test(x) && /r\.get\(/.test(x))) expect(dong).toContain('chiNhanGet');
    }
    const mw = doc('src/api/middleware/chi-nhan-get.ts');
    expect(mw).toContain("if (req.method !== 'HEAD') return next();");
    expect(mw).toContain("res.set('Allow', 'GET');");
    expect(mw).toContain('next(methodNotAllowed());');
  });
});

// ---------- INFO-88 ----------

describe('INFO-88: hienTienTrieu() với số âm', () => {
  it('giữ dấu trừ và đủ phần lẻ: -500 → "-0,5"; -1 → "-0,001"; -1.234.500 → "-1.234,5"', () => {
    const BANG: [number, string][] = [
      [-500, '-0,5'],
      [-1, '-0,001'],
      [-1_234_500, '-1.234,5'],
      [-1_000, '-1'],
      [-999, '-0,999'],
      [-10, '-0,01'],
      [-1_000_000, '-1.000'],
      [-123_456_789, '-123.456,789'],
      [0, '0'],
      [-0, '0'],
    ];
    for (const [nghin, chu] of BANG) expect(hienTienTrieu(nghin), String(nghin)).toBe(chu);
  });

  it('số âm là số dương thêm dấu trừ, với mọi số từ 1 đến 3.000 và các mốc lớn; số dương không đổi so với trước', () => {
    for (let n = 1; n <= 3000; n++) expect(hienTienTrieu(-n), String(-n)).toBe(`-${hienTienTrieu(n)}`);
    for (const n of [9_999, 10_000, 999_999, 1_000_000, 1_000_001, 12_345_678, 2_147_483_647]) expect(hienTienTrieu(-n), String(-n)).toBe(`-${hienTienTrieu(n)}`);
    expect([hienTienTrieu(500), hienTienTrieu(1), hienTienTrieu(1_234_500), hienTienTrieu(125_500)]).toEqual(['0,5', '0,001', '1.234,5', '125,5']);
    // Ô nhập tiền không nhận số âm: chỗ hiện số âm chỉ dùng cho hiệu số, không mở đường nhập.
    expect(docTienTrieu('-0,5').ok).toBe(false);
  });
});

// ---------- INFO-89 ----------

/** Mọi nguyên âm tiếng Việt có dấu, chữ thường và chữ hoa, cùng đ, Đ. Viết ở dạng dựng sẵn. */
const CHU_VIET =
  'àáảãạăằắẳẵặâầấẩẫậèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵđ' +
  'ÀÁẢÃẠĂẰẮẲẴẶÂẦẤẨẪẬÈÉẺẼẸÊỀẾỂỄỆÌÍỈĨỊÒÓỎÕỌÔỒỐỔỖỘƠỜỚỞỠỢÙÚỦŨỤƯỪỨỬỮỰỲÝỶỸỴĐ';
const VO_HINH = ['\u200B', '\u200C', '\u200D', '\u200E', '\u200F', '\u202A', '\u202B', '\u202C', '\u202D', '\u202E', '\u2060', '\u2066', '\u2067', '\u2068', '\u2069', '\uFEFF', '\u00AD', '\u061C'];

describe('INFO-89: ký tự định dạng không nhìn thấy', () => {
  it('chuanHoaTen, chuanHoaDoanVan, boDau: bỏ mọi ký tự định dạng (kể cả U+FEFF nằm giữa hai chữ), bỏ TRƯỚC khi ghép dấu', () => {
    for (const c of VO_HINH) {
      const ma = `U+${c.codePointAt(0)!.toString(16).toUpperCase().padStart(4, '0')}`;
      expect(chuanHoaTen(`Xã M${c}ẫu${c} 01${c}`), ma).toBe('Xã Mẫu 01');
      expect(chuanHoaTen(`${c}Xã Mẫu 01`), ma).toBe('Xã Mẫu 01');
      expect(chuanHoaDoanVan(`dòng 1${c}\r\ndò${c}ng 2`), ma).toBe('dòng 1\ndòng 2');
      expect(boDau(`Xã M${c}ẫu`), ma).toBe('xa mau');
      // Ký tự vô hình chen giữa chữ cái và dấu rời: bỏ nó đi rồi mới ghép, để ra đúng một chữ có dấu.
      expect(chuanHoaTen(`Xa${c}\u0303 Mâ${c}\u0303u`), ma).toBe('Xã Mẫu');
      expect(chuanHoaDoanVan(`a${c}\u0301`), ma).toBe('á');
      // So trùng tên không bị đánh lừa.
      expect(khoaTen(`Xã Mẫu${c} 01`), ma).toBe(khoaTen('Xã Mẫu 01'));
    }
    // Quét cả bảng mã: không ký tự định dạng nào sống sót qua ba hàm.
    let dem = 0;
    for (let cp = 0; cp <= 0x10ffff; cp++) {
      if (cp >= 0xd800 && cp <= 0xdfff) continue;
      const c = String.fromCodePoint(cp);
      if (!/\p{Cf}/u.test(c)) continue;
      dem++;
      expect([chuanHoaTen(`a${c}b`), chuanHoaDoanVan(`a${c}b`), boDau(`a${c}b`)], `U+${cp.toString(16)}`).toEqual(['ab', 'ab', 'ab']);
    }
    expect(dem).toBeGreaterThan(150);
  });

  it('chữ tiếng Việt không đổi: dạng dựng sẵn giữ nguyên, dạng dấu rời ghép lại đúng chữ đó; dấu cách, xuống dòng, chữ số, dấu câu giữ nguyên', () => {
    expect(CHU_VIET.length).toBe(134);
    expect(chuanHoaTen(CHU_VIET)).toBe(CHU_VIET);
    expect(chuanHoaTen(CHU_VIET.normalize('NFD'))).toBe(CHU_VIET);
    expect(chuanHoaDoanVan(CHU_VIET.normalize('NFD'))).toBe(CHU_VIET);
    for (const ch of CHU_VIET) expect(chuanHoaTen(`x${ch.normalize('NFD')}y`), ch).toBe(`x${ch}y`);
    const cau = 'Ủy ban nhân dân xã Mẫu: 12,5% (quý I/2027); "đã rà soát" - còn 3 việc.';
    expect([chuanHoaTen(cau), chuanHoaDoanVan(cau)]).toEqual([cau, cau]);
    expect(chuanHoaDoanVan('dòng 1\n\ndòng 3\tcột')).toBe('dòng 1\n\ndòng 3\tcột');
    // Bỏ dấu: 17 chữ a, 11 chữ e, 5 chữ i, 17 chữ o, 11 chữ u, 5 chữ y, 1 chữ d; chữ hoa thành chữ thường.
    const khongDau = [['a', 17], ['e', 11], ['i', 5], ['o', 17], ['u', 11], ['y', 5], ['d', 1]].map(([c, n]) => String(c).repeat(Number(n))).join('');
    expect(boDau(CHU_VIET)).toBe(khongDau.repeat(2));
  });

  it('tên đăng nhập không đổi cách xét: ký tự vô hình không bị lặng lẽ bỏ mà làm tên không hợp lệ', () => {
    for (const c of ['\u200B', '\u202E', '\uFEFF']) {
      const ten = chuanHoaTenDangNhap(`xa${c}mau01`);
      expect(ten).toBe(`xa${c}mau01`);
      expect(laTenDangNhapHopLe(ten)).toBe(false);
    }
  });

  it('nhập danh sách đơn vị: tên có ký tự vô hình được lưu sạch; hai dòng chỉ khác nhau ở ký tự vô hình là trùng nhau; tên đã có trong hệ thống vẫn nhận ra', async () => {
    const xemTruoc = async (dong: Parameters<typeof taoTepDanhSach>[0]): Promise<XemTruoc> => {
      const res = await b.quanTri.k.taiTepLen(await taoTepDanhSach(dong));
      expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(201);
      return (res.body as { data: XemTruoc }).data;
    };
    const xt = await xemTruoc([
      { ten: 'Xã Mẫu\u200B Vô\u202E Hình\uFEFF 01', tenDangNhap: 'xa_mau_vh01' },
      { ten: 'Xã Mẫu Vô Hình\u200B 01', tenDangNhap: 'xa_mau_vh02' },
      { ten: `${b.dv.K1.ten}\u200B`, tenDangNhap: 'xa_mau_vh03' },
    ]);
    expect(xt.dong[0]!.tenDonVi).toBe('Xã Mẫu Vô Hình 01');
    expect(JSON.stringify(xt)).not.toMatch(/\p{Cf}/u);
    // Dòng 2 trùng tên với dòng 1 trong cùng tệp; dòng 3 trùng tên một đơn vị đã có (tên đăng nhập khác) nên cũng là lỗi.
    expect(xt.dong.map((d) => d.trangThai)).toEqual(['LOI', 'LOI', 'LOI']);
    expect(xt.dem.seTao).toBe(0);
    const tot = await xemTruoc([{ ten: 'Xã Mẫu\u200B Vô\u202E Hình\uFEFF 01', tenDangNhap: 'xa_mau_vh01' }]);
    expect(tot.dong.map((d) => d.trangThai)).toEqual(['SE_TAO']);
    const th = await b.quanTri.k.post(`/api/quan-tri/nhap-danh-sach/${tot.id}/thuc-hien`);
    expect(th.status, JSON.stringify(th.body).slice(0, 300)).toBe(200);
    const dv = await b.bo.db.donVi.findUniqueOrThrow({ where: { ten: 'Xã Mẫu Vô Hình 01' } });
    expect([dv.ten, dv.tenKhongDau]).toEqual(['Xã Mẫu Vô Hình 01', 'xa mau vo hinh 01']);
    expect(await b.bo.db.donVi.count({ where: { ten: { contains: '\u200B' } } })).toBe(0);
    // Tìm không dấu ở bảng từng đơn vị: từ khóa có ký tự vô hình cho đúng kết quả như từ khóa sạch.
    const sach = (await bangDonVi(b.thamDinh.k, { kyId: q2, tim: 'vo hinh' })).dong.map((d) => d.donVi.ten);
    expect(sach).toEqual(['Xã Mẫu Vô Hình 01']);
    for (const tim of ['vo\u200B hinh', 'Vô\u202E Hình', '\uFEFFvo hinh', 'VO HI\u200DNH']) {
      expect((await bangDonVi(b.thamDinh.k, { kyId: q2, tim })).dong.map((d) => d.donVi.ten), JSON.stringify(tim)).toEqual(sach);
    }
  }, 120_000);

  it('đơn vị viết khó khăn, đề xuất có ký tự đảo chiều chữ: CSDL lưu chữ sạch; dữ liệu cũ còn ký tự đó thì tệp Excel và Word vẫn không chứa', async () => {
    const d = await b.themDonVi('Xã Mẫu Đảo Chiều', 'xa_mau_dao_chieu');
    const res = await luuBaoCao(d.tk!.k, q2, { khoKhan: 'Khó khăn\u202E (mẫu)\u200B về nhân\u2066 lực', deXuat: '\uFEFFĐề xuất (mẫu)\u202C' });
    expect(res.status, JSON.stringify(res.body).slice(0, 300)).toBe(200);
    const bc = await b.bo.db.baoCaoKy.findUniqueOrThrow({ where: { donViId_kyId: { donViId: d.id, kyId: q2 } } });
    expect([bc.khoKhan, bc.deXuat]).toEqual(['Khó khăn (mẫu) về nhân lực', 'Đề xuất (mẫu)']);
    // Dữ liệu cũ (ghi thẳng vào CSDL, không qua cửa vào): tên đơn vị, khó khăn, lý do chậm còn ký tự vô hình.
    await b.bo.db.donVi.update({ where: { id: d.id }, data: { ten: 'Xã Mẫu\u202E Đảo\u200B Chiều' } });
    await b.bo.db.baoCaoKy.update({
      where: { id: bc.id },
      data: { khoKhan: 'Khó khăn cũ\u202E (mẫu)', deXuat: 'Đề\u200B xuất cũ\uFEFF (mẫu)', trangThai: 'DA_XAC_NHAN', guiLuc: new Date('2027-07-03T02:00:00.000Z'), xacNhanLuc: new Date('2027-07-04T02:00:00.000Z') },
    });
    const { k } = await khachMoi(b.bo, 'THAM_DINH');
    const excel = await taiTepXuat(k, 'so-lieu.xlsx', { kyId: q2 });
    const nhiemVu = await taiTepXuat(k, 'nhiem-vu.xlsx', { kyId: q2 });
    const word = await taiTepXuat(k, 'bao-cao.docx', { kyId: q2 });
    for (const [ten, tep] of [['so-lieu.xlsx', excel], ['nhiem-vu.xlsx', nhiemVu], ['bao-cao.docx', word]] as const) {
      for (const [phan, nd] of docZip(tep)) expect(/\p{Cf}/u.test(nd.toString('utf8')), `${ten} › ${phan}`).toBe(false);
    }
    // Chữ còn lại đúng từng ký tự, không mất chữ nào khác.
    expect([...docXlsxCoKieu(excel).trang.values()].flatMap((t) => t.flat())).toContain('Xã Mẫu Đảo Chiều');
    const chuWord = docDocx(word).chu;
    for (const c of ['Xã Mẫu Đảo Chiều', 'Khó khăn cũ (mẫu)', 'Đề xuất cũ (mẫu)']) expect(chuWord).toContain(c);
    // Lời gọi xuất vẫn chỉ là GET có quyền; không cần tham số gì thêm.
    expect((await goiXuat(k, 'bao-cao.docx', { kyId: q2 })).status).toBe(200);
  }, 120_000);
});

// ---------- INFO-86, INFO-82: câu chữ trên trang ----------

describe('Câu chữ trên trang sau lượt sửa', () => {
  it('INFO-86: dòng "Đơn vị có việc quá hạn" nói rõ chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn', () => {
    const ma = doc('src/components/tong-hop/tong-quan-khoi.tsx');
    expect(ma).toContain(`'Tính đến hôm nay. Chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn; các việc đó nằm ở nhóm "Chưa có số liệu".'`);
    // Câu gắn đúng với dòng việc quá hạn, không gắn nhầm sang dòng khác.
    const khoi = ma.slice(ma.indexOf('QUA_HAN'), ma.indexOf('Chưa gồm đơn vị chưa khai gì'));
    expect(khoi.length).toBeGreaterThan(0);
    expect(khoi.length).toBeLessThan(400);
  });

  it('INFO-82: trang Số liệu ghi "Chưa tính được" ở ô số tự tính khi có đơn vị đã xác nhận mà không tính được, "Chưa có số liệu" khi chưa có báo cáo nào được xác nhận', () => {
    const ma = doc('src/pages/so-lieu.tsx');
    expect(ma).toContain("const nhanRong = (x.chuaTinhDuoc.giaTri ?? 0) > 0 ? 'Chưa tính được' : 'Chưa có số liệu';");
    // Cả ô tỷ lệ và ô số đều dùng nhãn đó; trong khối số tự tính không còn nhãn cố định nào.
    const khoi = ma.slice(ma.indexOf('function SoTuTinhKhoi'), ma.indexOf('<h2 id="tu-tinh">'));
    expect((khoi.match(/nhanRong,?\s/g) ?? []).length + (khoi.match(/nhanRong \}/g) ?? []).length).toBeGreaterThanOrEqual(2);
    expect(khoi).not.toMatch(/nhanRong: '/);
  });
});

// ---------- D7-01 ----------

describe('D7-01: số của danh mục ở bảng "Việc giao riêng theo nhóm" bấm được (mục 20.14 điểm 1)', () => {
  it('dựng thật với số của máy chủ: mỗi dòng nhóm và dòng cộng có bốn liên kết lớp so-bam sang /nhiem-vu, ở cả bảng và khối thu gọn; không số danh mục nào là chữ thường', async () => {
    const d = await tongQuan(b.thamDinh.k, { kyId: q1 });
    expect(d.viecRieng.length).toBeGreaterThanOrEqual(10);
    const html = renderToStaticMarkup(createElement(MemoryRouter, { initialEntries: ['/tong-quan'] }, createElement(ViecGiaoRieng, { d })));
    // Đợt 6 (ARCHITECTURE.md mục 21, dòng INFO-92): số của một nhóm mở thẳng nhóm đó trên trang danh mục (neo #nhom-<mã nhóm>);
    // số của dòng cộng mở cả trang.
    const the = [...html.matchAll(/<a class="so-bam" href="\/nhiem-vu(#nhom-[^"]*)?"[^>]*>(\d+)<\/a>/g)];
    const lienKet = the.map((m) => Number(m[2]));
    const neo = the.map((m) => (m[1] ?? '').replace(/&#x27;|&amp;/g, ''));
    // Bốn số của từng nhóm theo đúng thứ tự cột, rồi bốn số của dòng cộng.
    const motLuot = [...d.viecRieng.flatMap((n) => [n.soViec, n.coThoiHan, n.moiQuy, n.moiNam]), d.viecRiengCong.soViec, d.viecRiengCong.coThoiHan, d.viecRiengCong.moiQuy, d.viecRiengCong.moiNam];
    expect(motLuot).toHaveLength((d.viecRieng.length + 1) * 4);
    // Trang dựng hai bản (bảng cho máy tính, khối thu gọn cho điện thoại): số liên kết gấp đôi, cùng dãy số.
    expect(lienKet).toHaveLength(motLuot.length * 2);
    expect([...lienKet].sort((x, y) => x - y)).toEqual([...motLuot, ...motLuot].sort((x, y) => x - y));
    expect(lienKet.slice(0, motLuot.length)).toEqual(motLuot);
    // Neo đúng nhóm của dòng: bốn liên kết của mỗi nhóm cùng trỏ tới #nhom-<mã nhóm đó>, bốn liên kết của dòng cộng không có neo.
    const neoMong = [...d.viecRieng.flatMap((n) => Array.from({ length: 4 }, () => `#nhom-${n.nhom.ma}`)), '', '', '', ''];
    expect(neo.slice(0, motLuot.length)).toEqual(neoMong);
    expect(neo.slice(motLuot.length)).toEqual(neoMong);
    expect(new Set(d.viecRieng.map((n) => n.nhom.ma)).size).toBe(d.viecRieng.length);
    // Dòng cộng khớp tổng các nhóm (số của danh mục).
    for (const cot of ['soViec', 'coThoiHan', 'moiQuy', 'moiNam'] as const) expect(d.viecRieng.reduce((a, n) => a + n[cot], 0), cot).toBe(d.viecRiengCong[cot]);
    // Số do đơn vị tạo nên (số đơn vị, bảy nhóm tình trạng) vẫn mở danh sách đơn vị.
    const sangDanhSach = [...html.matchAll(/<a class="so-bam" href="\/tong-hop\/danh-sach\?khoa=([^"]+)"/g)].map((m) => decodeURIComponent(m[1]!));
    expect(sangDanhSach.length).toBe(d.viecRieng.length * (1 + d.viecRieng[0]!.tinhTrang.length) * 2);
    // Ngoài hai loại liên kết đó, phần số của bảng chỉ còn dấu "–" ở dòng cộng: không con số nào là chữ thường.
    const than = html.replace(/<a [^>]*>[^<]*<\/a>/g, '').replace(/<(th|summary|caption|h2|p|dt)\b[^>]*>[\s\S]*?<\/\1>/g, '');
    expect(than.replace(/<[^>]+>/g, ' ')).not.toMatch(/\d/);
  }, 60_000);

  it('mã nguồn: số danh mục đi qua renderLienKet thành <Link className="so-bam"> sang /nhiem-vu (đợt 6: kèm neo nhóm và đường quay lại); không còn ô danh mục nào thiếu khóa', () => {
    const ma = doc('src/components/tong-hop/tong-quan-khoi.tsx');
    expect(ma).toContain('<Link className="so-bam" to={maNhom ? `/nhiem-vu#nhom-${maNhom}` : \'/nhiem-vu\'} state={{ tu: pathname + search }}>');
    expect(ma).toContain('const danhMuc = (n: number, maNhom?: string) => ({ chu: String(n), khoa: maNhom ? `${DANH_MUC}:${maNhom}` : DANH_MUC });');
    expect(ma).toContain('renderLienKet={lienKetHoacDanhMuc}');
    expect(ma).not.toMatch(/const danhMuc = \([^)]*\) => \(\{ chu: String\(n\) \}\);/);
    // Bốn số của mỗi nhóm mang mã nhóm; bốn số của dòng cộng thì không.
    expect(ma.match(/danhMuc\(n\.(soViec|coThoiHan|moiQuy|moiNam), n\.nhom\.ma\)/g)).toHaveLength(4);
    expect(ma.match(/danhMuc\(cong\.(soViec|coThoiHan|moiQuy|moiNam)\)/g)).toHaveLength(4);
    // Trang đích có neo cho từng nhóm và chỉ nhận đường quay lại nằm trong chính hệ thống (bắt đầu bằng "/").
    expect(doc('src/components/ui/bang-nhiem-vu.tsx')).toContain('const idNhom = `nhom-${n.ma ?? i}`;');
    expect(doc('src/pages/nhiem-vu.tsx')).toContain("{typeof tu === 'string' && tu.startsWith('/') && (");
    // Trang đích có thật và người xem toàn tỉnh mở được.
    const router = doc('app/router.tsx');
    expect(router).toMatch(/path:\s*['"]\/?nhiem-vu['"]/);
  });
});
