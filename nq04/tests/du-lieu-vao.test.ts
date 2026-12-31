// Kiểm dữ liệu vào (ARCHITECTURE.md mục 7.1, 9.6): zod strict cho thân, query, tham số; không SQL nối chuỗi.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { dungDanCu, matKhauMoi, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { Khach, maLoi, vao } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');

let bo: BoThu;
let danCu: DanCu;
let qt: Khach;
let a: Khach;

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
});
afterAll(() => bo.dong());

/** Mọi lỗi dữ liệu vào đều theo một khuôn: 400, mã VALIDATION_ERROR, câu tiếng Việt, details là mảng {path, message}. */
function doiHoiLoiDuLieu(res: { status: number; body: unknown; text: string }, noi: string): void {
  expect(res.status, noi).toBe(400);
  const loi = (res.body as { error: { code: string; message: string; details: { path: string; message: string }[] } }).error;
  expect(loi.code, noi).toBe('VALIDATION_ERROR');
  expect(loi.message.length, noi).toBeGreaterThan(5);
  expect(Array.isArray(loi.details), noi).toBe(true);
  for (const d of loi.details) expect(Object.keys(d).sort(), noi).toEqual(['message', 'path']);
  // Không lộ thông báo tiếng Anh mặc định của thư viện kiểm dữ liệu.
  expect(res.text, noi).not.toMatch(/Invalid input|Expected |Unrecognized key|Too (big|small)|ZodError|expected string/);
}

describe('Query: khóa lạ, giá trị lặp, sai kiểu', () => {
  it('endpoint không nhận query nào: thêm khóa bất kỳ → 400', async () => {
    for (const url of ['/api/auth/me', '/api/quan-tri/du-lieu-mau', `/api/don-vi/${danCu.donViA.donViId}`]) {
      doiHoiLoiDuLieu(await qt.get(`${url}?x=1`), url);
      doiHoiLoiDuLieu(await qt.get(`${url}?donViId=2`), url);
    }
    doiHoiLoiDuLieu(await a.get('/api/don-vi/cua-toi?donViId=2'), 'cua-toi');
    doiHoiLoiDuLieu(await new Khach(bo.app).get('/api/he-thong/trang-thai?debug=1'), 'trang-thai');
    // Khóa để trống (?x=) được coi như không truyền.
    expect((await qt.get('/api/auth/me?x=')).status).toBe(200);
  });

  it('danh sách đơn vị: loại sai, từ khóa quá dài, trang sai, khóa lạ, khóa lặp → 400', async () => {
    for (const qs of ['loai=XA', 'loai=xa_phuong', `tuKhoa=${'a'.repeat(201)}`, 'page=0', 'page=-1', 'page=1.0', 'page=01', 'page=1e1', 'page=%201', 'pageSize=101', 'pageSize=0', 'pageSize=-5', 'sapXep=ten', 'laMau=true', 'page=1&page=2', 'tuKhoa=a&tuKhoa=b', 'loai[]=XA_PHUONG', 'page[gt]=0', 'page=9999999999', 'page=0x10']) {
      doiHoiLoiDuLieu(await qt.get(`/api/don-vi?${qs}`), qs);
    }
    expect((await qt.get(`/api/don-vi?tuKhoa=${'a'.repeat(200)}`)).status).toBe(200);
    expect((await qt.get('/api/don-vi?page=999999999&pageSize=100')).body.data).toEqual([]);
    expect((await qt.get('/api/don-vi?pageSize=100')).status).toBe(200);
  });

  it('tham số đường dẫn :id chỉ nhận số nguyên dương tối đa 9 chữ số', async () => {
    for (const id of ['0', '-1', '+1', '1.0', '01', '1e2', 'abc', '1abc', ' 1', '1%20', '9999999999', 'NaN', 'Infinity', '0x1', '１']) {
      doiHoiLoiDuLieu(await qt.get(`/api/don-vi/${encodeURIComponent(id)}`), `id=${id}`);
    }
    expect((await qt.get('/api/don-vi/999999999')).status).toBe(404);
  });
});

describe('Thân JSON: zod strict', () => {
  it('đăng nhập: thiếu trường, sai kiểu, quá dài, khóa lạ → 400 và KHÔNG tính là một lần nhập sai', async () => {
    const dv = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu dữ liệu vào', 'dux_dulieuvao');
    const ten = dv.tenDangNhap;
    const xau: unknown[] = [
      {}, { tenDangNhap: ten }, { matKhau: 'x'.repeat(12) }, { tenDangNhap: '', matKhau: 'x'.repeat(12) }, { tenDangNhap: ten, matKhau: '' },
      { tenDangNhap: 123, matKhau: 'x'.repeat(12) }, { tenDangNhap: ten, matKhau: 123456789012 }, { tenDangNhap: [ten], matKhau: 'x'.repeat(12) },
      { tenDangNhap: { $ne: null }, matKhau: { $ne: null } }, { tenDangNhap: ten, matKhau: null }, { tenDangNhap: ten, matKhau: true },
      { tenDangNhap: ten, matKhau: ['x'.repeat(12)] }, { tenDangNhap: 'a'.repeat(101), matKhau: 'x'.repeat(12) }, { tenDangNhap: ten, matKhau: 'x'.repeat(1025) },
      { tenDangNhap: ten, matKhau: 'x'.repeat(12), quyen: 'QUAN_TRI' }, { tenDangNhap: ten, matKhau: 'x'.repeat(12), ghiNho: true },
    ];
    for (const than of xau) {
      const res = await new Khach(bo.app).goi('POST', '/api/auth/login', { body: than });
      doiHoiLoiDuLieu(res, JSON.stringify(than).slice(0, 70));
      expect(res.headers['set-cookie']).toBeUndefined();
    }
    expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dv.id } })).soLanSai).toBe(0);
    expect((await new Khach(bo.app).dangNhap(ten, dv.matKhau)).status).toBe(200);
    // Mật khẩu dài đúng 1024 ký tự: qua bước kiểm dữ liệu, bị từ chối vì sai mật khẩu (không gây lỗi máy chủ).
    expect((await new Khach(bo.app).dangNhap(ten, 'x'.repeat(1024))).status).toBe(401);
  });

  it('đổi mật khẩu: sai kiểu, thiếu, thừa khóa → 400, mật khẩu không đổi', async () => {
    const bam = (await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: danCu.donViA.id } })).matKhauBam;
    const mk = danCu.donViA.matKhau;
    const moi = matKhauMoi();
    for (const than of [{}, { matKhauHienTai: mk }, { matKhauMoi: moi }, { matKhauHienTai: mk, matKhauMoi: 12345678901 }, { matKhauHienTai: mk, matKhauMoi: [moi] }, { matKhauHienTai: mk, matKhauMoi: moi, phaiDoiMatKhau: false }, { matKhauHienTai: mk, matKhauMoi: moi, taiKhoanId: danCu.quanTri.id }, { matKhauHienTai: mk, matKhauMoi: 'x'.repeat(1025) }]) {
      doiHoiLoiDuLieu(await a.post('/api/auth/change-password', than), JSON.stringify(than).slice(0, 60));
    }
    expect((await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: danCu.donViA.id } })).matKhauBam).toBe(bam);
    expect((await a.get('/api/auth/me')).status).toBe(200);
  });

  it('POST không có dữ liệu: nhận thân rỗng hoặc {}; có khóa bất kỳ → 400 và thao tác KHÔNG được thực hiện', async () => {
    const dich = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu thân rỗng', 'dux_thanrong');
    for (const hanhDong of ['khoa', 'mo-khoa', 'dat-lai-mat-khau']) {
      doiHoiLoiDuLieu(await qt.post(`/api/quan-tri/tai-khoan/${dich.id}/${hanhDong}`, { lyDo: 'thử' }), hanhDong);
    }
    const sau = await bo.db.taiKhoan.findUniqueOrThrow({ where: { id: dich.id } });
    expect(sau.biKhoa).toBe(false);
    expect((await new Khach(bo.app).dangNhap(dich.tenDangNhap, dich.matKhau)).status).toBe(200);
    doiHoiLoiDuLieu(await a.post('/api/auth/hoat-dong', { x: 1 }), 'hoat-dong');
    doiHoiLoiDuLieu(await a.post('/api/auth/logout', { tatCa: true }), 'logout');
    expect((await a.get('/api/auth/me')).status).toBe(200);
    expect((await a.post('/api/auth/hoat-dong', {})).status).toBe(204);
    expect((await a.post('/api/auth/hoat-dong')).status).toBe(204);
  });

  it('chuỗi được cắt khoảng trắng hai đầu; chuỗi chỉ có khoảng trắng coi như trống', async () => {
    doiHoiLoiDuLieu(await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: '   ', hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' }), 'tên trống');
    doiHoiLoiDuLieu(await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_trim_mau', hoTen: ' \t ', quyen: 'LANH_DAO' }), 'họ tên trống');
    doiHoiLoiDuLieu(await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'a'.repeat(101), hoTen: 'Cán bộ mẫu', quyen: 'LANH_DAO' }), 'tên dài');
    doiHoiLoiDuLieu(await qt.post('/api/quan-tri/tai-khoan', { tenDangNhap: 'bnc_trim_mau', hoTen: 'A'.repeat(201), quyen: 'LANH_DAO' }), 'họ tên dài');
    // Mật khẩu thì KHÔNG cắt: khoảng trắng là một phần của mật khẩu.
    const dv = await taoDonViCoTaiKhoan(bo.db, 'Xã Mẫu khoảng trắng', 'dux_khoangtrang');
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, ` ${dv.matKhau}`)).status).toBe(401);
    expect((await new Khach(bo.app).dangNhap(dv.tenDangNhap, `${dv.matKhau} `)).status).toBe(401);
    expect((await new Khach(bo.app).dangNhap(`  ${dv.tenDangNhap.toUpperCase()}  `, dv.matKhau)).status).toBe(200);
  });

  it('JSON lồng rất sâu hoặc rất nhiều khóa không làm máy chủ lỗi 500', async () => {
    let sau = '1';
    for (let i = 0; i < 5000; i++) sau = `{"a":${sau}}`;
    const res = await qt.goi('POST', '/api/quan-tri/tai-khoan', { tho: { kieu: 'application/json', noiDung: sau } });
    expect(res.status).toBe(400);
    const nhieu = JSON.stringify(Object.fromEntries(Array.from({ length: 5000 }, (_, i) => [`k${i}`, i])));
    const res2 = await qt.goi('POST', '/api/quan-tri/tai-khoan', { tho: { kieu: 'application/json', noiDung: nhieu } });
    expect(res2.status).toBe(400);
    expect(maLoi(res2)).toBe('VALIDATION_ERROR');
  });

  it('thân không phải JSON gửi tới endpoint JSON (form, văn bản) bị từ chối, không được hiểu thành dữ liệu', async () => {
    for (const kieu of ['application/x-www-form-urlencoded', 'text/plain', 'application/xml']) {
      const res = await qt.goi('POST', '/api/quan-tri/tai-khoan', { tho: { kieu, noiDung: 'tenDangNhap=bnc_form_mau&hoTen=Can+bo+mau&quyen=QUAN_TRI' } });
      expect(res.status, kieu).toBe(400);
    }
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'bnc_form_mau' } })).toBe(0);
  });
});

describe('Chuỗi tấn công SQL đi qua như chữ thường', () => {
  const XAU = ["' OR '1'='1", "'; DROP TABLE tai_khoan; --", '" OR ""="', "admin'--", '1; DELETE FROM nhat_ky', "' UNION SELECT matKhauBam FROM tai_khoan --", '%', '_', '\\', "\\' OR 1=1 --"];

  it('đăng nhập: tên đăng nhập và mật khẩu chứa mã SQL → 401 như sai mật khẩu; bảng dữ liệu còn nguyên', async () => {
    const truoc = { taiKhoan: await bo.db.taiKhoan.count(), nhatKy: await bo.db.nhatKy.count() };
    for (const s of XAU) {
      const res = await new Khach(bo.app).dangNhap(s, s.padEnd(12, 'x'));
      expect(res.status, s).toBe(401);
      expect(maLoi(res)).toBe('INVALID_CREDENTIALS');
      const res2 = await new Khach(bo.app).dangNhap('quantri', s.padEnd(12, 'x'));
      expect([401]).toContain(res2.status);
    }
    expect(await bo.db.taiKhoan.count()).toBe(truoc.taiKhoan);
    expect(await bo.db.nhatKy.count()).toBeGreaterThan(truoc.nhatKy);
    // Mở khóa lại quantri (các lần sai ở trên có thể đã tạm khóa) bằng đúng lệnh của máy chủ.
    await bo.dv.taiKhoan.datLaiQuanTriTuMayChu(danCu.quanTri.matKhau);
    qt = await vao(bo.app, 'quantri', danCu.quanTri.matKhau);
  });

  it('tìm kiếm với mã SQL và ký tự đại diện: không trả thêm dòng nào, không lỗi', async () => {
    for (const s of XAU) {
      for (const url of ['/api/don-vi', '/api/quan-tri/tai-khoan']) {
        const res = await qt.get(`${url}?tuKhoa=${encodeURIComponent(s)}`);
        expect(res.status, `${url} ${s}`).toBe(200);
        expect(res.body.meta.total, `${url} ${s}`).toBe(s === '_' && url.endsWith('tai-khoan') ? res.body.meta.total : 0);
      }
    }
    // "_" chỉ khớp tên đăng nhập có dấu gạch dưới thật, không khớp mọi ký tự.
    const gach = await qt.get('/api/quan-tri/tai-khoan?tuKhoa=_&pageSize=100');
    expect((gach.body.data as { tenDangNhap: string }[]).every((t) => t.tenDangNhap.includes('_'))).toBe(true);
    expect((gach.body.data as { tenDangNhap: string }[]).some((t) => t.tenDangNhap === 'quantri')).toBe(false);
  });
});

describe('Quét tĩnh mã máy chủ', () => {
  function tepTrong(thuMuc: string): string[] {
    const ket: string[] = [];
    for (const ten of readdirSync(thuMuc)) {
      const p = path.join(thuMuc, ten);
      if (statSync(p).isDirectory()) ket.push(...tepTrong(p));
      else if (/\.(ts|tsx|mts|js|mjs)$/.test(ten)) ket.push(p);
    }
    return ket;
  }
  const MAY_CHU = ['src/api', 'src/auth', 'src/controllers', 'src/core', 'src/models', 'src/services', 'scripts'].flatMap((t) => tepTrong(path.join(GOC, t)));
  const doc = (p: string): string => readFileSync(p, 'utf8');
  const tuongDoi = (p: string): string => path.relative(GOC, p);
  /** Bỏ chú thích để lời giải thích trong mã không bị tính là vi phạm. */
  const boChuThich = (s: string): string => s.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');

  it('có đủ tệp để quét', () => {
    expect(MAY_CHU.length).toBeGreaterThan(40);
  });

  it('không dùng $queryRawUnsafe, $executeRawUnsafe, Prisma.raw, Prisma.sql nối chuỗi', () => {
    const viPham = MAY_CHU.filter((p) => /\$queryRawUnsafe|\$executeRawUnsafe|Prisma\.raw\s*\(|\.raw\s*\(\s*`/.test(boChuThich(doc(p)))).map(tuongDoi);
    expect(viPham).toEqual([]);
  });

  it('$queryRaw và $executeRaw chỉ được gọi dạng mẫu có thẻ (tham số hóa), không gọi dạng hàm với chuỗi', () => {
    const viPham: string[] = [];
    let soLanGoi = 0;
    for (const p of MAY_CHU) {
      const s = boChuThich(doc(p));
      for (const m of s.matchAll(/\$(queryRaw|executeRaw)(<[^>]*(?:<[^>]*>[^>]*)*>)?\s*([`(])/g)) {
        soLanGoi++;
        if (m[3] === '(') viPham.push(`${tuongDoi(p)}: $${m[1]}(`);
      }
    }
    expect(viPham).toEqual([]);
    expect(soLanGoi).toBeGreaterThan(0);
  });

  it('câu SQL thô trong mã máy chủ không chèn biến nào (chỉ là PRAGMA và truy vấn cố định)', () => {
    const viPham: string[] = [];
    for (const p of MAY_CHU) {
      const s = boChuThich(doc(p));
      for (const m of s.matchAll(/\$(?:queryRaw|executeRaw)(?:<[^`]*?>)?\s*`([^`]*)`/g)) {
        if (m[1]!.includes('${')) viPham.push(`${tuongDoi(p)}: ${m[1]!.trim().slice(0, 60)}`);
      }
    }
    expect(viPham).toEqual([]);
  });

  it('từ khóa tìm kiếm không đi vào toán tử contains, startsWith, endsWith của Prisma (SQLite không thoát % và _)', () => {
    const viPham = MAY_CHU.filter((p) => /\b(contains|startsWith|endsWith)\s*:/.test(boChuThich(doc(p)))).map(tuongDoi);
    expect(viPham).toEqual([]);
  });

  it('không chạy lệnh hệ điều hành từ dữ liệu người dùng: chỉ scripts/cap-nhat-csdl.ts được gọi tiến trình con, và không qua shell', () => {
    const coGoi = MAY_CHU.filter((p) => /child_process|(?<![.\w])exec(File)?(Sync)?\s*\(|(?<![.\w])spawn(Sync)?\s*\(|\bexecSync\b|\bexecFile\b/.test(boChuThich(doc(p)))).map(tuongDoi);
    // Từ đợt 4 (INFO-68) việc gọi công cụ migration dời từ scripts/cai-dat.ts sang scripts/cap-nhat-csdl.ts.
    expect(coGoi).toEqual(['scripts/cap-nhat-csdl.ts']);
    const capNhat = boChuThich(doc(path.join(GOC, 'scripts/cap-nhat-csdl.ts')));
    expect(capNhat).not.toMatch(/shell\s*:/);
    // Đúng một chỗ gọi, chạy thẳng tệp của công cụ bằng chính node đang chạy (không qua PATH, không qua shell).
    expect(capNhat.match(/(?<![.\w])(spawn|exec)\w*\s*\(/g)).toEqual(['spawnSync(']);
    expect(capNhat).toMatch(/spawnSync\(process\.execPath, \[path\.join\(path\.dirname\(goi\), 'build', 'index\.js'\), 'migrate', \.\.\.lenh\]/);
    // Tham số chỉ là chữ cố định và tên thư mục migration có trong kho (không đọc từ bàn phím, biến môi trường hay tham số dòng lệnh).
    const goi = [...capNhat.matchAll(/(?<![\w.]|function )prisma\(([^)]*)\)/g)].map((m) => m[1]!.replace(/\s+/g, ' ').trim());
    expect(goi.sort()).toEqual(["'deploy'", "'resolve', '--rolled-back', ten"]);
    expect(capNhat).not.toMatch(/process\.argv|readline|process\.stdin/);
  });

  it('không eval, new Function; ghi tệp tải lên ra đĩa chỉ có ở kho tệp PDF (src/services/tep-service.ts, mục 17.3.7)', () => {
    const maApi = ['src/api', 'src/auth', 'src/controllers', 'src/core', 'src/models', 'src/services'].flatMap((t) => tepTrong(path.join(GOC, t)));
    const evalViPham = maApi.filter((p) => /\beval\s*\(|new Function\s*\(/.test(boChuThich(doc(p)))).map(tuongDoi);
    expect(evalViPham).toEqual([]);
    // Đợt 1: không tệp nào. Từ đợt 2: đúng MỘT tệp là kho tệp PDF. Tệp Excel vẫn không bao giờ được ghi ra đĩa.
    // Đợt 6 (ARCHITECTURE.md mục 21.7) thêm đúng hai tệp có lệnh ghi, KHÔNG tệp nào ghi dữ liệu người dùng gửi lên:
    //  - src/services/khoa-may-chu.ts: tệp khóa "máy chủ đang chạy" cạnh tệp CSDL, nội dung chỉ là mã tiến trình, cổng, giờ;
    //  - src/services/sao-luu-service.ts: tệp thông tin .json của bản sao lưu, nội dung do máy chủ tự tính (giờ, cỡ, mã băm, số đếm).
    // Hai tuyến sao lưu của web không nhận thân, không nhận tham số (kiểm ở tests/dot6-sao-luu.test.ts).
    const ghiTep = maApi.filter((p) => /writeFile|createWriteStream|appendFile|mkdtemp|multer|formidable|busboy|tmpdir\(/.test(boChuThich(doc(p)))).map(tuongDoi);
    expect(ghiTep.sort()).toEqual(['src/services/khoa-may-chu.ts', 'src/services/sao-luu-service.ts', 'src/services/tep-service.ts']);
    // Mỗi tệp mới đúng MỘT lệnh ghi, ghi cứng nguyên văn: đổi là phải rà lại.
    const lenhGhi = (tep: string): string[] =>
      boChuThich(doc(path.join(GOC, tep))).split('\n').map((d) => d.trim()).filter((d) => /writeFile|createWriteStream|appendFile/.test(d) && !d.startsWith('import '));
    expect(lenhGhi('src/services/khoa-may-chu.ts')).toEqual(['writeFileSync(tam, JSON.stringify(khoa), { mode: 0o600 });']);
    expect(lenhGhi('src/services/sao-luu-service.ts')).toEqual(['await t.writeFile(`${JSON.stringify(tin, null, 2)}\\n`);']);
    // Không tệp nào của đợt 6 nạp bộ nhận tệp tải lên, không tuyến nào của đợt 6 nhận thân nhị phân.
    for (const tep of ['src/api/routes/dot-6.ts', 'src/controllers/sao-luu-controller.ts', 'src/controllers/quan-tri-danh-muc-controller.ts']) {
      expect(boChuThich(doc(path.join(GOC, tep))), tep).not.toMatch(/upload|express\.raw|multer|node:fs|from 'fs/);
    }
    expect(boChuThich(doc(path.join(GOC, 'src/api/middleware/upload.ts')))).not.toMatch(/node:fs|from 'fs/);
  });

  it('mã máy chủ đụng tới hệ tệp ở đúng chín tệp (sáu tệp đến hết đợt 5, ba tệp của sao lưu và phục hồi ở đợt 6), mỗi tệp đúng các hàm đã rà', () => {
    const maApi = ['src/api', 'src/auth', 'src/controllers', 'src/core', 'src/models', 'src/services'].flatMap((t) => tepTrong(path.join(GOC, t)));
    const nhapFs: Record<string, string[]> = {};
    for (const p of maApi) {
      const ma = boChuThich(doc(p));
      for (const m of ma.matchAll(/import\s+(?:type\s+)?(\*\s+as\s+\w+|\{[^}]*\}|\w+)\s+from\s+['"](?:node:)?fs(?:\/promises)?['"]/g)) {
        const ten = m[1]!.startsWith('{') ? m[1]!.slice(1, -1).split(',').map((x) => x.trim()).filter(Boolean) : [m[1]!];
        nhapFs[tuongDoi(p)] = [...(nhapFs[tuongDoi(p)] ?? []), ...ten].sort();
      }
      // Không nạp hệ tệp bằng đường vòng.
      expect(/\brequire\s*\(|import\s*\(\s*['"](?:node:)?(fs|child_process)/.test(ma), tuongDoi(p)).toBe(false);
    }
    // Danh sách ghi cứng có chủ ý: thêm một chỗ đụng hệ tệp thì phải rà rồi mới thêm vào đây.
    expect(nhapFs).toEqual({
      'src/api/app.ts': ['existsSync'],
      'src/api/server.ts': ['existsSync'],
      // mkdirSync: thư mục chứa tệp CSDL. realpathSync (17.11 điểm 20): chỉ đọc, phân giải liên kết tượng trưng của THU_MUC_TEP.
      // readdirSync (đợt 7, D9-06, đã rà ở lượt kiểm toán đợt 7): chỉ trong dangPhucHoiDo, chỉ khi tệp CSDL chưa có, chỉ
      // liệt kê TÊN trong đúng thư mục chứa tệp CSDL đang cấu hình (không đọc nội dung, không stat, không đi theo mục nào
      // trong thư mục), kết quả chỉ là đúng hoặc sai. Tên trong thư mục đó do người chạy phần mềm đặt, không tuyến web nào
      // đặt được; câu báo là hằng chữ, không in lại tên tệp. Ghim từng điểm ngay dưới danh sách này.
      'src/models/duong-dan.ts': ['existsSync', 'mkdirSync', 'readFileSync', 'readdirSync', 'realpathSync'],
      'src/models/migration.ts': ['readdirSync'],
      'src/services/danh-muc-service.ts': ['readFile'], // tệp danh mục gốc, đường dẫn cố định
      // Đợt 6 (mục 21.7, 21.14 điểm 1). Đã rà từng lệnh ở lượt kiểm toán đợt 6 phần 1:
      //  - khoa-may-chu.ts: chỉ đụng đúng một đường dẫn "<tệp CSDL>.dang-chay" và tệp tạm cạnh nó (tên có mã tiến trình).
      //  - sao-luu-service.ts: mọi đường dẫn dựng từ THU_MUC_SAO_LUU, THU_MUC_TEP, tệp CSDL đang cấu hình, cộng với tên bản
      //    đã qua mẫu "nq04-<yyyymmdd-hhmmss>" (gioCuaBan), mã lưu 32 chữ số hex đã kiểm (maLuuAnToan), hoặc tên tạm ngẫu
      //    nhiên; mở tệp bằng O_NOFOLLOW (constants) và lstat để không đi theo liên kết tượng trưng.
      //  - phuc-hoi-service.ts: readdir để tìm tệp cũ cạnh tệp CSDL, rm chỉ xóa tệp tạm do chính nó tạo; đổi tên và chép
      //    đều qua các hàm của sao-luu-service.ts. Chỉ lệnh dòng lệnh gọi (scripts/phuc-hoi.ts), không tuyến web nào gọi.
      'src/services/khoa-may-chu.ts': ['mkdirSync', 'readFileSync', 'renameSync', 'rmSync', 'writeFileSync'],
      'src/services/phuc-hoi-service.ts': ['readdir', 'rm'],
      'src/services/sao-luu-service.ts': ['FileHandle', 'Stats', 'chmod', 'constants', 'lstat', 'mkdir', 'open', 'readFile', 'readdir', 'realpathSync', 'rename', 'rm', 'stat', 'statfs'],
      'src/services/tep-service.ts': ['mkdir', 'open', 'readdir', 'rename', 'rm'],
    });
    // Chốt chặn "phục hồi dở" (D9-06): đúng MỘT lệnh liệt kê thư mục, đúng thư mục chứa tệp CSDL; hỏi tệp CSDL trước rồi
    // mới liệt kê; câu báo không ghép chuỗi; trong src/ chỉ tệp khởi động máy chủ gọi, không tuyến hay dịch vụ web nào gọi.
    const duongDan = boChuThich(doc(path.join(GOC, 'src/models/duong-dan.ts')));
    expect(duongDan.split('\n').map((d) => d.trim()).filter((d) => /\breaddirSync\(/.test(d))).toEqual(['ds = readdirSync(dirname(duongDan));']);
    const thanChot = /export function dangPhucHoiDo\(url: string\): boolean \{([\s\S]*?)\n\}/.exec(duongDan)?.[1] ?? '';
    expect(thanChot.trim().startsWith('if (!thieuTepCsdl(url)) return false;')).toBe(true);
    expect(thanChot).not.toMatch(/readFile|statSync|lstat|realpath|open\(|console\.|process\.std/);
    const cauChot = /export const CAU_PHUC_HOI_DO = \[([\s\S]*?)\]\.join\('\\n'\);/.exec(duongDan)?.[1] ?? '';
    expect(cauChot).toContain('Có một lượt phục hồi đang dở');
    expect(cauChot).not.toMatch(/\$\{|`|\+/);
    const goiChot = maApi.filter((p) => /dangPhucHoiDo/.test(boChuThich(doc(p)))).map(tuongDoi).sort();
    expect(goiChot).toEqual(['src/api/server.ts', 'src/models/duong-dan.ts']);
    // Không tuyến web nào nạp dịch vụ phục hồi: phục hồi chỉ chạy từ dòng lệnh (mục 21.7 "không phục hồi qua trang web").
    const napPhucHoi = ['src/api', 'src/controllers'].flatMap((t) => tepTrong(path.join(GOC, t))).filter((p) => /phuc-hoi-service/.test(boChuThich(doc(p)))).map(tuongDoi);
    expect(napPhucHoi).toEqual([]);
  });

  it('kho tệp PDF: MỌI lệnh mở, ghi, đổi tên, xóa đều nhận đường dẫn dựng từ mã lưu ngẫu nhiên đã kiểm hoặc từ thư mục tạm; tên người dùng đặt không đi vào đường dẫn', () => {
    const kho = boChuThich(doc(path.join(GOC, 'src/services/tep-service.ts')));
    const dong = kho.split('\n').map((d) => d.trim());
    // Từng lệnh đụng hệ tệp, ghi cứng nguyên văn: đổi một lệnh là phải rà lại rồi mới sửa danh sách này.
    expect(dong.filter((d) => /\b(open|rename|rm|mkdir|readdir)\(/.test(d) && !d.startsWith('import '))).toEqual([
      "const tep = await open(tam, 'wx', 0o600).catch((e: unknown) => {",
      'for (const ma of cacMaLuu) await rm(duongDan(ma), { force: true }).catch(() => undefined);',
      'await mkdir(thuMucTam, { recursive: true });',
      'await mkdir(path.dirname(dich), { recursive: true });',
      'await rename(tam, dich);',
      'await rm(tam, { force: true }).catch(() => undefined);',
      "const tep = await open(duongDan(t.maLuu), 'r').catch((e: unknown) => {",
      'readdir(thuMuc).catch((e: unknown) => {',
      'for (const t of tam) await rm(path.join(thuMucTam, t), { force: true }).catch(() => undefined);',
    ]);
    // Nơi duy nhất dựng đường dẫn tệp chính thức: kiểm mã lưu trước, rồi mới ghép.
    expect(kho).toMatch(/function duongDan\(maLuu: string\): string \{\s*if \(!\/\^\[0-9a-f\]\{32\}\$\/\.test\(maLuu\)\) throw new Error\([^)]*\);\s*return path\.join\(goc, maLuu\.slice\(0, 2\), `\$\{maLuu\}\.pdf`\);\s*\}/);
    // Mã lưu và tên tệp tạm sinh ngẫu nhiên trên máy chủ.
    expect(kho).toContain("const tam = path.join(thuMucTam, `${randomBytes(16).toString('hex')}.tai`);");
    expect(kho).toContain("const daKiem: TepDaKiem = { maLuu: randomBytes(16).toString('hex'), ...(await ghiTam(vao.luong, tam)) };");
    expect(kho).toContain('const dich = duongDan(daKiem.maLuu);');
    expect(kho).toContain("const thuMucTam = path.join(goc, 'tam');");
    expect(kho).toContain('const goc = cauHinh.THU_MUC_TEP;');
    // Mọi lệnh ghép đường dẫn: không dòng nào có tên tệp người dùng gửi (tenTep, tenGoc) hay dữ liệu của yêu cầu.
    const ghep = dong.filter((d) => /\bpath\.(join|resolve|dirname|basename|normalize)\(/.test(d));
    expect(ghep).toHaveLength(6);
    for (const d of ghep) expect(/tenTep|tenGoc|\bvao\b|\bnguoi\b|req\b/.test(d), d).toBe(false);
    // Tệp tạm khi dọn lúc khởi động: chỉ tên có đuôi .tai nằm ngay trong thư mục tạm (readdir không trả tên có dấu gạch chéo).
    expect(kho).toContain("const tam = (await lietKe(thuMucTam)).filter((t) => t.endsWith('.tai'));");
    // Tên người dùng đặt chỉ đi vào đúng một chỗ: cột tenGoc, sau khi làm sạch.
    expect(dong.filter((d) => d.includes('tenTep'))).toEqual([
      'tenTep: string;',
      'data: { ...daKiem, tenGoc: lamSachTenGoc(vao.tenTep), donViId: nguoi.donViId, taiLenBoiId: nguoi.taiKhoanId, taoLuc: bayGio() },',
    ]);
  });

  it('mã máy chủ không lấy giờ trực tiếp (Date.now, new Date()) ngoài src/core/thoi-gian.ts: đồng hồ thay được khi kiểm thử; ngoại lệ duy nhất là tệp khóa máy chủ', () => {
    const viPham = ['src/auth', 'src/services'].flatMap((t) => tepTrong(path.join(GOC, t))).filter((p) => /Date\.now\s*\(|new Date\s*\(\s*\)/.test(boChuThich(doc(p)))).map(tuongDoi);
    // Đợt 6 (ARCHITECTURE.md mục 21.14 điểm 1): tệp khóa "máy chủ đang chạy" ghi giờ THẬT của máy và so với lúc bật máy
    // gần nhất (os.uptime) để nhận ra khóa của tiến trình đã chết. Dùng đồng hồ nghiệp vụ (có ngày giả lập) ở đây là sai:
    // khóa sẽ mang ngày 15/07/2027 và phép so với lúc bật máy không còn nghĩa. Đúng hai dòng, ghi cứng nguyên văn.
    expect(viPham).toEqual(['src/services/khoa-may-chu.ts']);
    const dongGio = boChuThich(doc(path.join(GOC, 'src/services/khoa-may-chu.ts'))).split('\n').map((d) => d.trim()).filter((d) => /Date\.now\s*\(|new Date\s*\(/.test(d));
    expect(dongGio).toEqual([
      'if (Date.parse(k.luc) < Date.now() - uptime() * 1000 - SAI_SO_KHOI_DONG_MS) return false;',
      'const khoa: NoiDungKhoa = { maTienTrinh: process.pid, cong: vao.cong, luc: new Date().toISOString() };',
    ]);
    // Sao lưu và phục hồi lấy giờ thật qua gioThat() của src/core/thoi-gian.ts (tên bản sao lưu, lịch tự chạy), không gọi thẳng.
    for (const tep of ['src/services/sao-luu-service.ts', 'src/services/phuc-hoi-service.ts']) {
      expect(boChuThich(doc(path.join(GOC, tep))), tep).not.toMatch(/Date\.now\s*\(|new Date\s*\(\s*\)/);
    }
  });

  it('migration chỉ có lệnh tạo bảng, chỉ mục, trigger: không có dữ liệu cài sẵn (không tài khoản, không mật khẩu mặc định)', () => {
    const thuMuc = path.join(GOC, 'prisma', 'migrations');
    const sql = readdirSync(thuMuc).filter((t) => statSync(path.join(thuMuc, t)).isDirectory()).map((t) => readFileSync(path.join(thuMuc, t, 'migration.sql'), 'utf8'));
    expect(sql.length).toBeGreaterThan(0);
    for (const s of sql) {
      expect(s).not.toMatch(/INSERT\s+INTO/i);
      expect(s).not.toMatch(/argon2|quantri/i);
    }
  });
});
