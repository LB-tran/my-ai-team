// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.7, 21.11 điểm 5, 21.14 điểm 2): sao lưu.
//
// Điều phải giữ:
//   1. Tên bản do máy chủ đặt (nq04-yyyymmdd-hhmmss.db theo giờ Việt Nam), không nhận tên, thư mục hay tham số nào từ web.
//   2. Bản sao lưu là CSDL trọn vẹn trong một tệp kèm tệp thông tin có mã kiểm; kho PDF được chép theo. Không có tệp .env.
//      Thư mục quyền 700, tệp quyền 600. Thư mục sao lưu không được phục vụ qua web.
//   3. "Sao lưu ngay": 202; đang có lượt khác: 409; lượt thứ 7 trong một giờ: 429.
//   4. Không ghi được (thư mục hỏng, là liên kết, ổ đầy, CSDL hỏng, máy chủ đang tắt): báo câu rõ ràng không lộ đường
//      dẫn, và KHÔNG để lại bản nào mang tên hợp lệ; tệp tạm được dọn.
//   5. Lịch tự sao lưu không giữ tiến trình; dừng giữa chừng thì không để lại bản dở.
//   6. Quy tắc đặt THU_MUC_SAO_LUU: không trong thư mục mã, thư mục phục vụ web; không trùng, chứa, nằm trong kho tệp.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, readdirSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { gioCuaBan } from '@/core/sao-luu';
import { dichLoi, motMinh, taoSaoLuuService } from '@/services/sao-luu-service';
import type { SaoLuuService } from '@/services/sao-luu-service';
import { choSaoLuuXong } from './helpers/bang-endpoint';
import { idNhiemVu, khaiVaGui } from './helpers/dot-2';
import { datNgayNghiepVu } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { GOC, TSX_CLI, bam, chayTep, chupCsdl, chupThuMuc, duongDanMoi, moiTruongCon, quyenCua, thuMucMoi } from './helpers/dot-6';
import { cauLoi, maLoi } from './helpers/khach';

const G = '/api/quan-tri/sao-luu';
const MAU_TEN = /^nq04-\d{8}-\d{6}\.db$/;
const CAU_DANG_CHAY = 'Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại.';
const CAU_KHONG_GHI = 'Không đọc hoặc ghi được vào thư mục sao lưu, thư mục dữ liệu. Kiểm tra ổ đĩa đã cắm và quyền của thư mục.';
const CAU_LIEN_KET = 'Trong thư mục sao lưu hoặc kho tệp có thư mục là liên kết tới nơi khác, hoặc không phải thư mục. Không ghi vào đó.';
const CAU_CHUNG = 'Thư mục sao lưu không được trùng, nằm trong hay chứa kho tệp. Đặt lại THU_MUC_SAO_LUU.';
const CAU_DAY = 'Ổ đĩa chứa bản sao lưu đã đầy nên lượt này không thành công. Các bản sao lưu cũ còn nguyên. Dọn bớt ổ đĩa rồi sao lưu lại.';
const CAU_DANG_TAT = 'Hệ thống đang tắt nên lượt sao lưu đã dừng. Không để lại bản dở.';

const lietKe = (p: string): string[] => {
  try {
    return statSync(p).isDirectory() ? readdirSync(p).sort() : [];
  } catch {
    return [];
  }
};
const banTrong = (goc: string): string[] => lietKe(path.join(goc, 'csdl'));
const tamTrong = (goc: string): string[] => lietKe(path.join(goc, 'tam'));
const loiCua = async (viec: Promise<unknown>): Promise<[string, string]> => {
  try {
    await viec;
    return ['KHONG_LOI', ''];
  } catch (e) {
    return [String((e as { code?: unknown }).code), String((e as Error).message)];
  }
};

describe('Bản sao lưu: tên, nội dung, quyền, không lộ ra web (bộ K có một tệp PDF)', () => {
  let b: BoK;
  let goc: string;
  let khoTep: string;
  let ten: string;

  beforeAll(async () => {
    goc = duongDanMoi('sao-luu-a');
    khoTep = thuMucMoi('tep-a');
    b = await dungBoK({ env: { THU_MUC_SAO_LUU: goc, THU_MUC_TEP: khoTep } });
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
  });
  afterAll(async () => {
    await b.dong();
  });

  it('một lượt chụp: tên do máy chủ đặt theo giờ thật (giờ Việt Nam), thư mục chỉ có đúng các tệp của dịch vụ, không có .env; thư mục 700, tệp 600', async () => {
    expect(existsSync(goc)).toBe(false);
    const truoc = chupCsdl(b.bo.csdl.tep);
    const kq = await b.bo.saoLuu.chup({ lyDo: 'lenh' });
    ten = kq.ban.ten;
    expect(ten).toMatch(MAU_TEN);
    // Tên theo đồng hồ thật của máy, không theo ngày giả lập 15/7/2027.
    expect(Math.abs(gioCuaBan(ten)!.getTime() - Date.now())).toBeLessThan(60_000);
    expect(kq).toMatchObject({ tepThieu: [], tepKhoHong: [], soTepMoiChep: 1, soBanDaBo: 0, daGhiNhatKy: true, ban: { ketQua: 'DAT', lyDo: 'lenh', soTep: 1, soDonVi: 14 } });

    const muc = [...chupThuMuc(goc).keys()];
    const tepPdf = muc.filter((m) => m.endsWith('.pdf'));
    expect(tepPdf).toHaveLength(1);
    expect(tepPdf[0]).toMatch(/^tep\/[0-9a-f]{2}\/[0-9a-f]{32}\.pdf$/);
    expect(muc.sort()).toEqual(['csdl/', `csdl/${ten}`, `csdl/${ten.replace(/\.db$/, '.json')}`, 'khoa-luot.db', 'tam/', 'tep/', `${path.dirname(tepPdf[0]!)}/`, tepPdf[0]].sort());
    expect(muc.filter((m) => /env|\.key|\.pem|\.bat|package|\.log/i.test(m))).toEqual([]);
    for (const m of muc) expect([m, quyenCua(path.join(goc, m))]).toEqual([m, m.endsWith('/') ? '700' : '600']);
    expect(quyenCua(goc)).toBe('700');
    // CSDL nguồn: không đổi gì ngoài đúng một dòng nhật ký `sao_luu.tao` (lượt có kết nối CSDL và không phải "trước cập nhật").
    const sau = chupCsdl(b.bo.csdl.tep);
    expect(sau.nhat_ky!.length).toBe(truoc.nhat_ky!.length + 1);
    expect({ ...sau, nhat_ky: sau.nhat_ky!.slice(0, -1) }).toEqual(truoc);
  });

  it('tệp thông tin đi kèm: mã kiểm SHA-256 và cỡ đúng với tệp .db; số đếm đúng với CSDL; đủ danh sách migration; không có đường dẫn', async () => {
    const tepDb = path.join(goc, 'csdl', ten);
    const tin = JSON.parse(readFileSync(tepDb.replace(/\.db$/, '.json'), 'utf8')) as Record<string, unknown>;
    expect(Object.keys(tin).sort()).toEqual(['bam', 'banPhanMem', 'kichThuoc', 'luc', 'lyDo', 'migration', 'soBaoCao', 'soDonVi', 'soTaiKhoan', 'soTep', 'ten', 'tepKhoHong', 'tepThieu']);
    expect(tin).toMatchObject({ ten, lyDo: 'lenh', bam: bam(readFileSync(tepDb)), kichThuoc: statSync(tepDb).size, tepThieu: [], tepKhoHong: [] });
    expect(tin).toMatchObject({
      soDonVi: await b.bo.db.donVi.count(),
      soTaiKhoan: await b.bo.db.taiKhoan.count(),
      soBaoCao: await b.bo.db.baoCaoKy.count(),
      soTep: await b.bo.db.tep.count(),
      banPhanMem: (JSON.parse(readFileSync(path.join(GOC, 'package.json'), 'utf8')) as { version: string }).version,
    });
    const migration = readdirSync(path.join(GOC, 'prisma', 'migrations'), { withFileTypes: true }).filter((d) => d.isDirectory()).map((d) => d.name).sort();
    expect([...(tin.migration as string[])].sort()).toEqual(migration);
    expect(JSON.stringify(tin)).not.toMatch(/\/tmp\/|\/home\/|[A-Za-z]:\\\\/);
  });

  it('bản chụp là CSDL trọn vẹn trong một tệp: mở được, integrity_check đạt, không kèm -wal hay -journal, mọi bảng giống hệt CSDL lúc chụp; tệp PDF đúng từng byte', async () => {
    const tepDb = path.join(goc, 'csdl', ten);
    const db = new Database(tepDb, { readonly: true, fileMustExist: true });
    try {
      expect(db.pragma('integrity_check', { simple: true })).toBe('ok');
      expect(db.pragma('journal_mode', { simple: true })).toBe('delete');
    } finally {
      db.close();
    }
    expect(readFileSync(tepDb).subarray(0, 15).toString('latin1')).toBe('SQLite format 3');
    const [ban, nguon] = [chupCsdl(tepDb), chupCsdl(b.bo.csdl.tep)];
    // Dòng nhật ký `sao_luu.tao` được ghi SAU khi chụp nên không nằm trong bản chụp.
    expect(ban).toEqual({ ...nguon, nhat_ky: nguon.nhat_ky!.slice(0, -1) });
    const dong = await b.bo.db.tep.findFirstOrThrow();
    const trongKho = readFileSync(path.join(khoTep, dong.maLuu.slice(0, 2), `${dong.maLuu}.pdf`));
    const trongBan = readFileSync(path.join(goc, 'tep', dong.maLuu.slice(0, 2), `${dong.maLuu}.pdf`));
    expect(bam(trongBan)).toBe(bam(trongKho));
    expect(bam(trongBan)).toBe(dong.bam);
  });

  it('web: POST trả 202 kèm tình trạng; không nhận thân, tham số, tên hay thư mục nào; không có tuyến tải, xóa, đổi tên bản', async () => {
    const qt = b.quanTri.k;
    const soBan = banTrong(goc).length;
    for (const than of [{ ten: 'nq04-20270101-000000.db' }, { thuMuc: '/tmp' }, { lyDo: 'lenh' }, { ten: '../../x' }, { duongDan: 'C:\\\\x' }]) {
      expect((await qt.post(G, than)).status, JSON.stringify(than)).toBe(400);
    }
    for (const q of ['?ten=x', '?thuMuc=%2Ftmp', '?ds=1']) {
      expect((await qt.post(`${G}${q}`)).status, q).toBe(400);
      expect((await qt.get(`${G}${q}`)).status, q).toBe(400);
    }
    expect(banTrong(goc).length).toBe(soBan);
    for (const [pt, duong] of [
      ['GET', `${G}/${ten}`],
      ['GET', `${G}/tai/${ten}`],
      ['DELETE', `${G}/${ten}`],
      ['DELETE', G],
      ['PUT', G],
      ['PATCH', G],
      ['POST', `${G}/phuc-hoi`],
      ['POST', `${G}/${ten}/phuc-hoi`],
    ] as const) {
      const res = await qt.goi(pt, duong, { body: {} });
      expect([404, 405], `${pt} ${duong}`).toContain(res.status);
    }
    const res = await qt.post(G);
    expect(res.status, cauLoi(res)).toBe(202);
    await choSaoLuuXong(b.bo);
    const tt = (await qt.get(G)).body as { data: { ds: { ten: string; lyDo: string }[]; banGanNhat: { ten: string }; quaHan: boolean; dangChay: unknown; loiGanNhat: unknown } };
    expect(tt.data.ds.map((x) => x.lyDo)).toEqual(['quan_tri', 'lenh']);
    expect(tt.data).toMatchObject({ quaHan: false, dangChay: null, loiGanNhat: null, banGanNhat: { ten: tt.data.ds[0]!.ten } });
    // Hai bản chụp sát nhau: tên khác nhau, bản sau đứng sau bản trước.
    expect(tt.data.ds[0]!.ten > ten).toBe(true);
  });

  it('thư mục sao lưu không ra web: không đường dẫn nào trả về nội dung bản sao lưu, với mọi quyền và cả khi chưa đăng nhập', async () => {
    const duong = [`/sao-luu/csdl/${ten}`, `/csdl/${ten}`, `/${ten}`, `/api/sao-luu/${ten}`, `/api/quan-tri/sao-luu/csdl/${ten}`, `/sao-luu/khoa-luot.db`, `/..%2Fsao-luu%2Fcsdl%2F${ten}`, `/api/tep/..%2F..%2Fsao-luu%2Fcsdl%2F${ten}`];
    for (const k of [b.quanTri.k, b.thamDinh.k, b.lanhDao.k, b.dv.K1.tk!.k]) {
      for (const d of duong) {
        const res = await k.get(d, { nhiPhan: true });
        expect([400, 401, 403, 404], d).toContain(res.status);
        expect(Buffer.isBuffer(res.body) ? res.body.subarray(0, 15).toString('latin1') : JSON.stringify(res.body), d).not.toContain('SQLite format 3');
      }
    }
  });

  it('đang có lượt khác giữ thư mục (trong tiến trình này hoặc tiến trình khác): dịch vụ và web đều từ chối 409, không tạo tệp nào', async () => {
    const qt = b.quanTri.k;
    const truoc = banTrong(goc);
    // Trong cùng tiến trình: một lượt khác đang giữ thư mục.
    await motMinh(goc, async () => {
      expect(await loiCua(b.bo.saoLuu.chup({ lyDo: 'lenh' }))).toEqual(['INVALID_STATE', CAU_DANG_CHAY]);
      const res = await qt.post(G);
      expect([res.status, cauLoi(res)]).toEqual([409, CAU_DANG_CHAY]);
    });
    // Tiến trình khác: khóa của SQLite trên tệp khóa của thư mục.
    const khoa = new Database(path.join(goc, 'khoa-luot.db'), { timeout: 0 });
    khoa.exec('BEGIN EXCLUSIVE');
    try {
      expect(await loiCua(b.bo.saoLuu.chup({ lyDo: 'lenh' }))).toEqual(['INVALID_STATE', CAU_DANG_CHAY]);
      const res = await qt.post(G);
      expect([res.status, cauLoi(res)]).toEqual([409, CAU_DANG_CHAY]);
    } finally {
      khoa.close();
    }
    expect(banTrong(goc)).toEqual(truoc);
    expect(tamTrong(goc)).toEqual([]);
    // Lời từ chối "đang có lượt khác" không phải là lỗi của lượt sao lưu: không hiện ở tình trạng, không vào nhật ký.
    expect((await b.bo.saoLuu.tinhTrang()).loiGanNhat).toBeNull();
    expect(await b.bo.db.nhatKy.count({ where: { hanhDong: 'sao_luu.tao' } })).toBe(2);
    // Nhả khóa: chụp lại được.
    expect((await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ketQua).toBe('DAT');
  });

  it('hai lượt bấm cùng lúc trên web: không lượt nào lỗi 500, không bản nào hỏng; mọi bản trong danh sách đều kiểm được', async () => {
    const qt = b.quanTri.k;
    const [a, c] = await Promise.all([qt.post(G), qt.post(G)]);
    expect([a.status, c.status].every((s) => s === 202 || s === 409), `${a.status} ${c.status}`).toBe(true);
    expect([a.status, c.status]).toContain(202);
    await choSaoLuuXong(b.bo);
    const tt = await b.bo.saoLuu.tinhTrang();
    expect(tt.ds.map((x) => x.ketQua)).toEqual(tt.ds.map(() => 'DAT'));
    expect(new Set(tt.ds.map((x) => x.ten)).size).toBe(tt.ds.length);
    expect(tamTrong(goc)).toEqual([]);
  });
});

describe('Giới hạn 6 lượt mỗi giờ và số bản giữ lại', () => {
  let b: BoK;
  let goc: string;

  beforeAll(async () => {
    goc = duongDanMoi('sao-luu-b');
    b = await dungBoK({ env: { THU_MUC_SAO_LUU: goc, SAO_LUU_GIU_SO_BAN: 4 } });
    datNgayNghiepVu(NGAY_K);
  });
  afterAll(async () => {
    await b.dong();
  });

  it('sáu lượt "Sao lưu ngay" liên tiếp: 202; lượt thứ bảy trong giờ: 429 kèm câu rõ ràng, không chụp; xem tình trạng vẫn được', async () => {
    const qt = b.quanTri.k;
    for (let i = 1; i <= 6; i++) {
      const res = await qt.post(G);
      expect(res.status, `lượt ${i}: ${cauLoi(res)}`).toBe(202);
      await choSaoLuuXong(b.bo);
    }
    const truoc = banTrong(goc);
    const res = await qt.post(G);
    expect([res.status, maLoi(res), cauLoi(res)]).toEqual([429, 'RATE_LIMITED', 'Đã sao lưu quá 6 lượt trong một giờ. Chờ rồi thử lại.']);
    expect(banTrong(goc)).toEqual(truoc);
    expect((await qt.get(G)).status).toBe(200);
    // Giới hạn tính theo tài khoản: lượt chụp của lệnh trên máy chủ không bị chặn.
    expect((await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ketQua).toBe('DAT');
  });

  it('chỉ giữ đúng số bản mới nhất đã đặt (4): bản cũ hơn bị bỏ cả .db lẫn .json; tệp lạ trong thư mục không bao giờ bị xóa; kho PDF của bản sao lưu không bị xóa', async () => {
    const tep = banTrong(goc);
    const db = tep.filter((t) => MAU_TEN.test(t));
    expect(db).toHaveLength(4);
    expect(tep.filter((t) => t.endsWith('.json')).sort()).toEqual(db.map((t) => t.replace(/\.db$/, '.json')).sort());
    // Tên các bản tăng dần dù bảy lượt chụp rơi vào vài giây.
    expect([...db].sort()).toEqual(db);
    for (const la of ['ghi-chu.txt', 'nq04-20200101-000000.db.bak', 'nq04-2020.db', 'NQ04-20200101-000000.DB', 'nq04-20200230-000000.db']) writeFileSync(path.join(goc, 'csdl', la), 'tệp của người dùng');
    mkdirSync(path.join(goc, 'csdl', 'nq04-20200101-000001.db'));
    const kq = await b.bo.saoLuu.chup({ lyDo: 'lenh' });
    expect(kq.soBanDaBo).toBe(1);
    const sau = banTrong(goc);
    for (const la of ['ghi-chu.txt', 'nq04-20200101-000000.db.bak', 'nq04-2020.db', 'NQ04-20200101-000000.DB', 'nq04-20200230-000000.db', 'nq04-20200101-000001.db']) expect(sau, la).toContain(la);
    const tt = await b.bo.saoLuu.tinhTrang();
    expect(tt.giuSoBan).toBe(4);
    expect(tt.ds.map((x) => x.ten)).toEqual([kq.ban.ten, ...db.slice(1).reverse()]);
  });

  it('bản thiếu tệp thông tin, tệp thông tin hỏng, hoặc cỡ không khớp: hiện là "hỏng", không được tính là bản gần nhất', async () => {
    const tt0 = await b.bo.saoLuu.tinhTrang();
    const [moi, cu] = [tt0.ds[0]!.ten, tt0.ds[1]!.ten];
    const tin = (t: string): string => path.join(goc, 'csdl', t.replace(/\.db$/, '.json'));
    const goc0 = readFileSync(tin(moi), 'utf8');
    for (const hong of ['', '{', 'null', JSON.stringify({ ...JSON.parse(goc0), ten: cu }), JSON.stringify({ ...JSON.parse(goc0), kichThuoc: 1 }), JSON.stringify({ ...JSON.parse(goc0), bam: 'x' })]) {
      writeFileSync(tin(moi), hong);
      const tt = await b.bo.saoLuu.tinhTrang();
      expect(tt.ds[0], hong.slice(0, 20)).toMatchObject({ ten: moi, ketQua: 'HONG', lyDo: null, soDonVi: null });
      expect(tt.banGanNhat!.ten, hong.slice(0, 20)).toBe(cu);
    }
    writeFileSync(tin(moi), goc0);
    expect((await b.bo.saoLuu.tinhTrang()).ds[0]).toMatchObject({ ten: moi, ketQua: 'DAT' });
  });
});

describe('Không ghi được: báo rõ, không lộ đường dẫn, không để lại bản dở mang tên hợp lệ', () => {
  let b: BoK;
  let khoTep: string;
  const dichVu = (thuMucSaoLuu: string, tepCsdl = b.bo.csdl.tep): SaoLuuService => taoSaoLuuService({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu }, { db: b.bo.db });
  const hopLe = (goc: string): string[] => banTrong(goc).filter((t) => gioCuaBan(t) !== null || t.endsWith('.json'));

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-c');
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: thuMucMoi('sao-luu-c') } });
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
  });
  afterAll(async () => {
    await b.dong();
  });

  it('thư mục sao lưu nằm dưới một tệp thường, hoặc ở nơi không tạo được thư mục: INVALID_STATE với câu "không đọc hoặc ghi được", tình trạng ghi lại lỗi, nhật ký ghi "không thành công" không kèm đường dẫn', async () => {
    const tep = path.join(thuMucMoi('cho-tep'), 'la-tep');
    writeFileSync(tep, 'x');
    const noi = [path.join(tep, 'sao-luu')];
    if (process.platform === 'linux') noi.push('/proc/nq04-thu/sao-luu', '/dev/null/sao-luu');
    for (const n of noi) {
      const sv = dichVu(n);
      const soNk = await b.bo.db.nhatKy.count({ where: { hanhDong: 'sao_luu.tao' } });
      expect(await loiCua(sv.chup({ lyDo: 'lenh' })), n).toEqual(['INVALID_STATE', CAU_KHONG_GHI]);
      const tt = await sv.tinhTrang();
      expect(tt.loiGanNhat, n).toMatchObject({ lyDo: 'lenh', thongBao: CAU_KHONG_GHI });
      expect(tt.ds).toEqual([]);
      const nk = await b.bo.db.nhatKy.findMany({ where: { hanhDong: 'sao_luu.tao' }, orderBy: { id: 'asc' } });
      expect(nk.length).toBe(soNk + 1);
      expect(nk.at(-1)).toMatchObject({ doiTuong: null, chiTiet: { lyDo: 'lenh', ketQua: 'KHONG_THANH_CONG', lyDoLoi: CAU_KHONG_GHI } });
      expect(JSON.stringify(nk.at(-1))).not.toContain(n);
    }
  });

  it('thư mục con csdl, tep, tam là tệp thường hoặc liên kết tới nơi khác: từ chối, không ghi gì qua liên kết', async () => {
    for (const con of ['csdl', 'tep', 'tam']) {
      for (const kieu of ['tep', 'lien-ket'] as const) {
        const goc = thuMucMoi(`sl-${con}`);
        const dich = thuMucMoi('dich-lien-ket');
        if (kieu === 'tep') writeFileSync(path.join(goc, con), 'x');
        else symlinkSync(dich, path.join(goc, con), 'dir');
        expect(await loiCua(dichVu(goc).chup({ lyDo: 'lenh' })), `${con} ${kieu}`).toEqual(['INVALID_STATE', CAU_LIEN_KET]);
        expect(readdirSync(dich), `${con} ${kieu}`).toEqual([]);
        expect(hopLe(goc), `${con} ${kieu}`).toEqual([]);
      }
    }
  });

  it('thư mục con hai ký tự của kho PDF trong bản sao lưu là liên kết ra ngoài: tệp không được chép qua liên kết; bản chụp ghi rõ là thiếu tệp', async () => {
    const goc = thuMucMoi('sl-con-lien-ket');
    const ngoai = thuMucMoi('ngoai');
    const dong = await b.bo.db.tep.findFirstOrThrow();
    mkdirSync(path.join(goc, 'tep'));
    symlinkSync(ngoai, path.join(goc, 'tep', dong.maLuu.slice(0, 2)), 'dir');
    const ket = await loiCua(dichVu(goc).chup({ lyDo: 'lenh' }).then((kq) => {
      expect(kq.ban.ketQua).toBe('THIEU_TEP');
      expect(kq.tepThieu).toHaveLength(1);
    }));
    expect(['KHONG_LOI', 'INVALID_STATE']).toContain(ket[0]);
    expect(readdirSync(ngoai)).toEqual([]);
  });

  it('thư mục sao lưu trùng kho tệp, nằm trong kho tệp, hoặc chứa kho tệp (kể cả qua liên kết): từ chối, kho tệp không thêm tệp nào', async () => {
    const truoc = [...chupThuMuc(khoTep).keys()];
    const quaLienKet = path.join(thuMucMoi('lk'), 'toi-kho');
    symlinkSync(khoTep, quaLienKet, 'dir');
    for (const n of [khoTep, path.join(khoTep, 'sao-luu'), path.dirname(khoTep), quaLienKet]) {
      expect(await loiCua(dichVu(n).chup({ lyDo: 'lenh' })), n).toEqual(['INVALID_STATE', CAU_CHUNG]);
    }
    expect([...chupThuMuc(khoTep).keys()]).toEqual(truoc);
  });

  // D8-01 (Thấp, AUDIT.md đợt 6 phần 1, ĐÃ SỬA ở phần 2): thư mục sao lưu là một thư mục CHƯA CÓ nằm sau một liên kết
  // trỏ vào kho tệp. Trước khi sửa, dịch vụ từ chối đúng câu nhưng đã kịp tạo ba thư mục rỗng csdl, tep, tam trong kho
  // tệp. Nay dịch vụ lần lên thư mục cha gần nhất đang có, quy đổi liên kết rồi mới xét, nên không tạo gì. Giữ làm
  // phép canh thường; thêm các dạng sâu hơn và liên kết nối tiếp.
  it('D8-01: thư mục sao lưu chưa có, nằm sau liên kết trỏ vào kho tệp: bị từ chối VÀ kho tệp không thêm thư mục nào', async () => {
    const truoc = [...chupThuMuc(khoTep).keys()];
    const quaLienKet = path.join(thuMucMoi('lk2'), 'toi-kho');
    symlinkSync(khoTep, quaLienKet, 'dir');
    expect(await loiCua(dichVu(path.join(quaLienKet, 'x')).chup({ lyDo: 'lenh' }))).toEqual(['INVALID_STATE', CAU_CHUNG]);
    expect([...chupThuMuc(khoTep).keys()]).toEqual(truoc);
    // Sâu nhiều tầng chưa có, và liên kết trỏ tới một liên kết khác.
    const noiTiep = path.join(thuMucMoi('lk3'), 'toi-lien-ket');
    symlinkSync(quaLienKet, noiTiep, 'dir');
    for (const n of [path.join(quaLienKet, 'a', 'b', 'c'), path.join(noiTiep, 'x'), path.join(noiTiep, 'a', 'b')]) {
      expect(await loiCua(dichVu(n).chup({ lyDo: 'lenh' })), n).toEqual(['INVALID_STATE', CAU_CHUNG]);
    }
    expect([...chupThuMuc(khoTep).keys()]).toEqual(truoc);
  });

  it('chưa có tệp CSDL: báo "chưa có cơ sở dữ liệu", không tạo ra tệp CSDL rỗng; CSDL hỏng: báo hỏng, không để lại bản nào', async () => {
    const goc = thuMucMoi('sl-thieu');
    const thieu = path.join(thuMucMoi('csdl-thieu'), 'khong-co.db');
    expect(await loiCua(taoSaoLuuService({ tepCsdl: thieu, thuMucTep: khoTep, thuMucSaoLuu: goc }).chup({ lyDo: 'lenh' }))).toEqual(['INVALID_STATE', 'Chưa có cơ sở dữ liệu để sao lưu.']);
    expect(existsSync(thieu)).toBe(false);
    // Một bản chép của CSDL bị ghi đè rác vào giữa tệp.
    const hong = path.join(thuMucMoi('csdl-hong'), 'hong.db');
    await b.bo.saoLuu.chup({ lyDo: 'lenh' });
    const sach = path.join(b.bo.env.THU_MUC_SAO_LUU!, 'csdl', (await b.bo.saoLuu.tinhTrang()).ds[0]!.ten);
    copyFileSync(sach, hong);
    const noiDung = readFileSync(hong);
    noiDung.fill(0xa5, 4096 * 3, 4096 * 9);
    writeFileSync(hong, noiDung);
    const [ma, cau] = await loiCua(taoSaoLuuService({ tepCsdl: hong, thuMucTep: khoTep, thuMucSaoLuu: goc }).chup({ lyDo: 'lenh' }));
    expect(ma).not.toBe('KHONG_LOI');
    expect(cau).not.toMatch(/\/tmp\/|hong\.db|SQLITE_/);
    expect(hopLe(goc)).toEqual([]);
    expect(tamTrong(goc)).toEqual([]);
  });

  it('bảng dịch lỗi hệ thống: ổ đầy, không có quyền, CSDL bận, CSDL hỏng đều ra câu tiếng Việt cố định, không kèm đường dẫn', () => {
    const loi = (code: string): Error => Object.assign(new Error(`${code}: lỗi, open '/tmp/bi-mat/duong-dan.db'`), { code, path: '/tmp/bi-mat/duong-dan.db' });
    for (const ma of ['ENOSPC', 'EDQUOT', 'SQLITE_FULL']) expect([dichLoi(loi(ma), 'X.').code, dichLoi(loi(ma), 'X.').message]).toEqual(['STORAGE_FULL', CAU_DAY]);
    for (const ma of ['EACCES', 'EPERM', 'EROFS', 'ENOENT', 'ENOTDIR', 'EIO', 'SQLITE_CANTOPEN', 'SQLITE_READONLY', 'SQLITE_IOERR_WRITE']) expect(dichLoi(loi(ma), 'X.').message, ma).toBe(CAU_KHONG_GHI);
    for (const ma of ['SQLITE_BUSY', 'SQLITE_LOCKED', 'SQLITE_CORRUPT', 'SQLITE_NOTADB', 'ELOOP', 'KHAC', '']) {
      const e = dichLoi(loi(ma), 'Sao lưu không thành công.');
      expect(e.message, ma).not.toMatch(/\/tmp|bi-mat|duong-dan/);
      expect(e.message, ma).toMatch(/\p{L}/u);
    }
  });

  it.skipIf(process.platform !== 'linux' || process.getuid?.() !== 0)('ổ đĩa đầy thật (ổ tạm nhỏ): STORAGE_FULL với câu "ổ đĩa đã đầy"; bản cũ còn nguyên từng byte; không có bản mới mang tên hợp lệ, không còn tệp tạm', async () => {
    const diem = thuMucMoi('o-nho');
    const co = statSync(b.bo.csdl.tep).size;
    // Đủ chỗ cho một bản (và tệp tạm của nó), không đủ cho bản thứ hai.
    const kb = Math.ceil((co * 1.6) / 1024) + 128;
    const gan = spawnSync('mount', ['-t', 'tmpfs', '-o', `size=${kb}k,mode=700`, 'tmpfs', diem], { encoding: 'utf8' });
    if (gan.status !== 0) throw new Error(`Không gắn được ổ tạm để thử: ${gan.stderr}`);
    try {
      const goc = path.join(diem, 'sao-luu');
      const sv = dichVu(goc);
      const dau = await sv.chup({ lyDo: 'lenh' });
      const truoc = chupThuMuc(goc);
      const [ma, cau] = await loiCua(sv.chup({ lyDo: 'lenh' }));
      expect([ma, cau]).toEqual(['STORAGE_FULL', CAU_DAY]);
      expect(hopLe(goc).sort()).toEqual([dau.ban.ten, dau.ban.ten.replace(/\.db$/, '.json')].sort());
      expect(tamTrong(goc)).toEqual([]);
      expect(chupThuMuc(goc)).toEqual(truoc);
      const tt = await sv.tinhTrang();
      expect(tt.loiGanNhat).toMatchObject({ thongBao: CAU_DAY });
      expect(tt.ds.map((x) => [x.ten, x.ketQua])).toEqual([[dau.ban.ten, 'DAT']]);
    } finally {
      const go = spawnSync('umount', [diem], { encoding: 'utf8' });
      if (go.status !== 0) spawnSync('umount', ['-l', diem]);
    }
  });

  it('dừng giữa chừng (máy chủ tắt): lượt đang chạy báo "hệ thống đang tắt", không để lại bản nào, không còn tệp tạm; sau đó không nhận lượt mới; khởi động lại thì chụp được', async () => {
    const goc = thuMucMoi('sl-dung');
    const sv = dichVu(goc);
    const soNk = await b.bo.db.nhatKy.count({ where: { hanhDong: 'sao_luu.tao' } });
    const luot = loiCua(sv.chup({ lyDo: 'lenh' }));
    const dung = sv.dung();
    expect(await luot).toEqual(['INVALID_STATE', CAU_DANG_TAT]);
    await dung;
    expect(hopLe(goc)).toEqual([]);
    expect(tamTrong(goc)).toEqual([]);
    expect(await loiCua(sv.chup({ lyDo: 'lenh' }))).toEqual(['INVALID_STATE', CAU_DANG_TAT]);
    // Lượt bị dừng vì tắt máy không ghi nhật ký (CSDL sắp đóng).
    expect(await b.bo.db.nhatKy.count({ where: { hanhDong: 'sao_luu.tao' } })).toBe(soNk);
    expect((await dichVu(goc).chup({ lyDo: 'lenh' })).ban.ketQua).toBe('DAT');
  });

  it('tệp tạm của lượt bị ngắt (mất điện) được dọn ở lượt sau; tệp lạ trong thư mục tạm thì để nguyên', async () => {
    const goc = thuMucMoi('sl-tam');
    const sv = dichVu(goc);
    await sv.chup({ lyDo: 'lenh' });
    const ma = 'a'.repeat(32);
    for (const t of [`${ma}.db`, `${ma}.db-journal`, `${ma}.json`, `${ma}.tai`, 'ghi-chu.txt', 'abc.db']) writeFileSync(path.join(goc, 'tam', t), 'dở dang');
    await sv.chup({ lyDo: 'lenh' });
    expect(tamTrong(goc)).toEqual(['abc.db', 'ghi-chu.txt']);
  });
});

describe('Lịch tự sao lưu', () => {
  let b: BoK;
  let khoTep: string;
  const dichVu = (thuMucSaoLuu: string): SaoLuuService => taoSaoLuuService({ tepCsdl: b.bo.csdl.tep, thuMucTep: khoTep, thuMucSaoLuu }, { db: b.bo.db });
  const cho = (ms: number): Promise<void> => new Promise((xong) => setTimeout(xong, ms));
  const choCoBan = async (sv: SaoLuuService, so: number): Promise<void> => {
    for (let i = 0; i < 400 && (await sv.tinhTrang()).ds.length < so; i++) await cho(25);
  };

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-d');
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: thuMucMoi('sao-luu-d') } });
  });
  afterAll(async () => {
    await b.dong();
  });

  it('giờ hẹn null: không chụp gì; giờ hẹn sai (24, -1, 1.5): báo lỗi ngay', async () => {
    const goc = thuMucMoi('lich-0');
    const sv = dichVu(goc);
    const dung = sv.batLich({ gio: null, choKhoiDongMs: 0, nhipMs: 10 });
    await cho(120);
    expect(banTrong(goc)).toEqual([]);
    await dung();
    for (const gio of [24, -1, 1.5, Number.NaN]) expect(() => dichVu(thuMucMoi('lich-sai')).batLich({ gio }), String(gio)).toThrow();
  });

  it('đã qua giờ hẹn và hôm nay chưa có bản nào: chụp đúng một bản "tự động", nhật ký ghi là việc của hệ thống; các nhịp sau không chụp thêm; dừng hai lần không lỗi', async () => {
    const goc = thuMucMoi('lich-1');
    const sv = dichVu(goc);
    const dung = sv.batLich({ gio: 0, choKhoiDongMs: 0, nhipMs: 15 });
    await choCoBan(sv, 1);
    await cho(200);
    const tt = await sv.tinhTrang();
    expect(tt.ds.map((x) => [x.lyDo, x.ketQua])).toEqual([['tu_dong', 'DAT']]);
    await dung();
    await dung();
    const nk = await b.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'sao_luu.tao' }, orderBy: { id: 'desc' } });
    expect(nk).toMatchObject({ taiKhoanId: null, tenDangNhap: null, doiTuong: `sao_luu:${tt.ds[0]!.ten}`, chiTiet: { lyDo: 'tu_dong', ketQua: 'DAT' } });
    // Sau khi dừng: không nhận lượt mới.
    expect((await loiCua(sv.chup({ lyDo: 'lenh' })))[0]).toBe('INVALID_STATE');
  });

  it('bật sau giờ hẹn mà hôm nay đã có bản: không chụp bù thêm', async () => {
    const goc = thuMucMoi('lich-2');
    await dichVu(goc).chup({ lyDo: 'lenh' });
    const sv = dichVu(goc);
    const dung = sv.batLich({ gio: 0, choKhoiDongMs: 0, nhipMs: 10 });
    await cho(250);
    await dung();
    expect((await sv.tinhTrang()).ds.map((x) => x.lyDo)).toEqual(['lenh']);
  });

  it('bật máy chưa đủ thời gian chờ khởi động: chưa chụp bù', async () => {
    const goc = thuMucMoi('lich-3');
    const sv = dichVu(goc);
    const dung = sv.batLich({ gio: 0, choKhoiDongMs: 60_000, nhipMs: 10 });
    await cho(200);
    await dung();
    expect(banTrong(goc)).toEqual([]);
  });

  it('lịch không giữ tiến trình: một tiến trình chỉ bật lịch rồi không làm gì nữa thì tự thoát', () => {
    const goc = thuMucMoi('lich-con');
    const ma = [
      "import { taoSaoLuuService } from '@/services/sao-luu-service';",
      'const sv = taoSaoLuuService({ tepCsdl: process.env.TEP_THU, thuMucTep: process.env.THU_MUC_TEP, thuMucSaoLuu: process.env.THU_MUC_SAO_LUU });',
      'sv.batLich({ gio: 23, choKhoiDongMs: 3_600_000, nhipMs: 60_000 });',
      "console.log('da bat lich');",
    ].join('\n');
    const tep = path.join(thuMucMoi('ma-con'), 'bat-lich.ts');
    writeFileSync(tep, ma);
    const batDau = Date.now();
    const r = spawnSync(process.execPath, [TSX_CLI, '--tsconfig', path.join(GOC, 'tsconfig.json'), tep], {
      cwd: GOC,
      encoding: 'utf8',
      timeout: 60_000,
      env: { ...moiTruongCon({ tepCsdl: b.bo.csdl.tep, thuMucTep: khoTep, thuMucSaoLuu: goc }), TEP_THU: b.bo.csdl.tep },
    });
    expect([r.status, r.stdout.trim()], r.stderr).toEqual([0, 'da bat lich']);
    expect(Date.now() - batDau).toBeLessThan(50_000);
    expect(banTrong(goc)).toEqual([]);
  });
});

describe('Quy tắc đặt THU_MUC_SAO_LUU (đọc cấu hình trong tiến trình con)', () => {
  const khoTep = (): string => thuMucMoi('tep-e');
  /** Nạp module cấu hình với biến đã cho; in đường dẫn đã quy đổi khi hợp lệ. */
  const nap = (thuMucSaoLuu: string | undefined, them: Record<string, string> = {}): { ma: number | null; ra: string; loi: string } => {
    const tep = path.join(thuMucMoi('ma-env'), 'doc-env.ts');
    writeFileSync(tep, "import { env } from '@/models/env';\nconsole.log(JSON.stringify({ saoLuu: env.THU_MUC_SAO_LUU, gio: env.SAO_LUU_TU_DONG_GIO, giu: env.SAO_LUU_GIU_SO_BAN }));\n");
    const moiTruong: NodeJS.ProcessEnv = { ...moiTruongCon({ tepCsdl: path.join(thuMucMoi('csdl-e'), 'x.db'), thuMucTep: khoTep(), thuMucSaoLuu: thuMucSaoLuu ?? '' }), ...them };
    if (thuMucSaoLuu === undefined) delete moiTruong.THU_MUC_SAO_LUU;
    if (!('SAO_LUU_GIU_SO_BAN' in them)) delete moiTruong.SAO_LUU_GIU_SO_BAN;
    if (!('SAO_LUU_TU_DONG_GIO' in them)) delete moiTruong.SAO_LUU_TU_DONG_GIO;
    const r = spawnSync(process.execPath, [TSX_CLI, '--tsconfig', path.join(GOC, 'tsconfig.json'), tep], { cwd: GOC, encoding: 'utf8', timeout: 60_000, env: moiTruong });
    return { ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '' };
  };

  it('không đặt: mặc định là sao-luu trong thư mục cài đặt; giờ tự sao lưu mặc định 1, giữ 30 bản; để trống giờ là tắt', () => {
    const r = nap(undefined);
    expect(r.ma, r.loi).toBe(0);
    expect(JSON.parse(r.ra)).toEqual({ saoLuu: path.join(GOC, 'sao-luu'), gio: 1, giu: 30 });
    const tat = nap(undefined, { SAO_LUU_TU_DONG_GIO: '' });
    expect(JSON.parse(tat.ra).gio).toBeNull();
    for (const sai of ['24', '-1', '1.5', 'abc']) expect(nap(undefined, { SAO_LUU_TU_DONG_GIO: sai }).ma, sai).not.toBe(0);
    for (const sai of ['0', '366', 'x']) expect(nap(undefined, { SAO_LUU_GIU_SO_BAN: sai }).ma, sai).not.toBe(0);
  });

  // INFO-109 (AUDIT.md đợt 6 phần 1, ĐÃ SỬA ở phần 2): danh sách cấm thêm docs, mocks, scripts, tests. Mười thư mục của
  // gói cài, kể cả đường dẫn con chưa có, viết hoa thường khác nhau, dấu gạch cuối, và liên kết ở ngoài trỏ vào.
  it('INFO-109: mười thư mục của gói cài (app, dist, docs, mocks, node_modules, prisma, public, scripts, src, tests) đều bị từ chối, kể cả nằm sâu bên trong và qua liên kết', () => {
    const MUOI = ['app', 'dist', 'docs', 'mocks', 'node_modules', 'prisma', 'public', 'scripts', 'src', 'tests'];
    const ngoai = thuMucMoi('lk-muoi');
    for (const t of MUOI) {
      const cacDang = [t, `./${t}`, `${t}/`, `./${t}/sao-luu`, `${t}/a/b/c`, path.join(GOC, t), path.join(GOC, t, 'chua-co')];
      // Liên kết ở ngoài trỏ vào thư mục của gói cài. Chỉ thử khi thư mục đó là thư mục thật: ở bản chép tạm để chạy
      // trọn bộ, node_modules là một liên kết trỏ ra ngoài thư mục cài đặt, nên đường dẫn thật của nó không còn nằm
      // trong thư mục cài đặt (trên máy cài thật, npm ci luôn tạo thư mục thật). Các dạng viết theo tên vẫn thử đủ.
      if (existsSync(path.join(GOC, t)) && !lstatSync(path.join(GOC, t)).isSymbolicLink()) {
        const lk = path.join(ngoai, `toi-${t}`);
        symlinkSync(path.join(GOC, t), lk, 'dir');
        cacDang.push(lk, path.join(lk, 'chua-co'));
      }
      for (const cam of cacDang) {
        const r = nap(cam);
        expect(r.ma, cam).not.toBe(0);
        expect(r.loi, cam).toContain('không được là thư mục cài đặt nq04');
        expect(r.loi, cam).toContain('app, dist, docs, mocks, node_modules, prisma, public, scripts, src, tests');
        // Câu báo không in lại giá trị đã đặt (có thể là đường dẫn nội bộ của máy).
        expect(r.loi.includes(path.join(GOC, t)), cam).toBe(false);
        expect(r.ra, cam).toBe('');
      }
    }
    // Tên gần giống nhưng không phải thư mục của gói cài thì được: sao-luu (mặc định), sao-luu-2, du-lieu/sao-luu, srcx.
    for (const duoc of ['./sao-luu', 'sao-luu-2', './du-lieu/sao-luu', 'srcx', 'tests-sao-luu']) {
      const r = nap(duoc, { THU_MUC_TEP: path.join(GOC, 'du-lieu', 'tep') });
      expect(r.ma, `${duoc}: ${r.loi}`).toBe(0);
      expect(JSON.parse(r.ra).saoLuu, duoc).toBe(path.join(GOC, duoc));
    }
  });

  it('chính thư mục cài đặt, và mọi nơi trong app, dist, node_modules, prisma, public, src: bị từ chối, câu báo không in giá trị đã đặt', () => {
    for (const cam of ['.', './', 'src', './src/sao-luu', 'dist', './dist/client/sao-luu', 'public', './public/x', 'node_modules/x', 'prisma', './prisma/migrations/x', 'app/x', path.join(GOC, 'dist', 'client'), `${GOC}${path.sep}`]) {
      const r = nap(cam);
      expect(r.ma, cam).not.toBe(0);
      expect(r.loi, cam).toContain('THU_MUC_SAO_LUU');
      expect(r.loi, cam).toContain('không được là thư mục cài đặt nq04');
      expect(r.ra, cam).toBe('');
    }
  });

  it('liên kết ở ngoài trỏ vào thư mục mã: cũng bị từ chối (xét đường dẫn thật)', () => {
    const lk = path.join(thuMucMoi('lk-ma'), 'toi-src');
    symlinkSync(path.join(GOC, 'src'), lk, 'dir');
    expect(nap(lk).ma).not.toBe(0);
    expect(nap(path.join(lk, 'x')).ma).not.toBe(0);
  });

  it('trùng, nằm trong, hoặc chứa kho tệp: bị từ chối; thư mục ngoài hoặc du-lieu/sao-luu: được', () => {
    const kho = khoTep();
    const lk = path.join(thuMucMoi('lk-kho'), 'toi-kho');
    symlinkSync(kho, lk, 'dir');
    for (const cam of [kho, path.join(kho, 'sao-luu'), path.dirname(kho), lk, path.join(lk, 'chua-co'), path.join(lk, 'chua-co', 'sau-hon')]) {
      const r = nap(cam, { THU_MUC_TEP: kho });
      expect(r.ma, cam).not.toBe(0);
      expect(r.loi, cam).toContain('không được trùng, nằm trong hay chứa thư mục kho tệp');
    }
    // Kho tệp mặc định là du-lieu/tep: du-lieu (chứa kho) bị từ chối, du-lieu/sao-luu thì được.
    const macDinh = { THU_MUC_TEP: path.join(GOC, 'du-lieu', 'tep') };
    expect(nap('./du-lieu', macDinh).ma).not.toBe(0);
    expect(nap('./du-lieu/tep/sao-luu', macDinh).ma).not.toBe(0);
    expect(JSON.parse(nap('./du-lieu/sao-luu', macDinh).ra).saoLuu).toBe(path.join(GOC, 'du-lieu', 'sao-luu'));
    const ngoai = thuMucMoi('sl-ngoai');
    expect(JSON.parse(nap(ngoai).ra).saoLuu).toBe(ngoai);
  });
});

describe('Lệnh sao-luu chạy trên máy chủ (tiến trình con)', () => {
  let b: BoK;
  let khoTep: string;
  beforeAll(async () => {
    khoTep = thuMucMoi('tep-f');
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: thuMucMoi('sao-luu-f') } });
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
  });
  afterAll(async () => {
    await b.dong();
  });

  it('chạy được khi máy chủ đang mở CSDL; in câu tiếng Việt, không in đường dẫn; nhật ký ghi lý do là lệnh, không gắn với tài khoản nào', async () => {
    const goc = duongDanMoi('sl-lenh');
    const r = chayTep('scripts/sao-luu.ts', moiTruongCon({ tepCsdl: b.bo.csdl.tep, thuMucTep: khoTep, thuMucSaoLuu: goc }));
    expect(r.ma, r.loi + r.ra).toBe(0);
    expect(r.ra).toContain('ĐÃ SAO LƯU XONG.');
    // In tên bản (để người dùng đối chiếu với danh sách) nhưng không in đường dẫn của thư mục sao lưu.
    expect(r.ra + r.loi).not.toContain(goc);
    expect(r.ra + r.loi).not.toMatch(/\/tmp\/|[A-Za-z]:\\/);
    expect(r.ra).toMatch(/Tên bản: nq04-\d{8}-\d{6}\.db\n/);
    const ban = banTrong(goc).filter((t) => MAU_TEN.test(t));
    expect(ban).toHaveLength(1);
    expect(chupThuMuc(goc).size).toBeGreaterThanOrEqual(7);
    const nk = await b.bo.db.nhatKy.findFirstOrThrow({ where: { hanhDong: 'sao_luu.tao' }, orderBy: { id: 'desc' } });
    expect(nk).toMatchObject({ taiKhoanId: null, tenDangNhap: null, ip: null, doiTuong: `sao_luu:${ban[0]}`, chiTiet: { lyDo: 'lenh', ketQua: 'DAT' } });
  });

  it('không ghi được thư mục sao lưu: lệnh thoát mã khác 0, in câu rõ ràng không kèm vết lỗi hay đường dẫn', () => {
    const tep = path.join(thuMucMoi('cho-tep-f'), 'la-tep');
    writeFileSync(tep, 'x');
    const r = chayTep('scripts/sao-luu.ts', moiTruongCon({ tepCsdl: b.bo.csdl.tep, thuMucTep: khoTep, thuMucSaoLuu: path.join(tep, 'x') }));
    expect(r.ma).not.toBe(0);
    expect(r.ra + r.loi).toContain(CAU_KHONG_GHI);
    expect(r.ra + r.loi).not.toMatch(/la-tep|at .*\(.*:\d+:\d+\)|node:internal|ENOTDIR/);
  });

  it('chưa cài đặt (chưa có tệp CSDL): lệnh báo rõ, không tạo CSDL rỗng, không tạo thư mục sao lưu có bản nào', () => {
    const tep = path.join(thuMucMoi('csdl-f'), 'chua-co.db');
    const goc = duongDanMoi('sl-chua-co');
    const r = chayTep('scripts/sao-luu.ts', moiTruongCon({ tepCsdl: tep, thuMucTep: khoTep, thuMucSaoLuu: goc }));
    expect(r.ma).not.toBe(0);
    expect(existsSync(tep)).toBe(false);
    expect(banTrong(goc)).toEqual([]);
    expect(r.ra + r.loi).not.toMatch(/chua-co\.db|node:internal/);
  });
});
