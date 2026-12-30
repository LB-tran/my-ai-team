// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.6, 20.10, 20.11 điểm 1 và 8; đặc tả mục 12, 14).
//
// Điều phải giữ:
//   1. Chín đường dẫn của đợt 5 chỉ cho người có quyền xem toàn tỉnh (Phòng 2, Lãnh đạo Ban). Đơn vị, Quản trị: 403. Chưa
//      đăng nhập: 401. Tệp xuất không mở được bằng địa chỉ chép lại.
//   2. Đơn vị không lấy được "mức giữa", cờ cao bất thường hay số của đơn vị khác qua bất kỳ đường dẫn GET nào.
//   3. Bốn tệp xuất dùng chung 30 lượt mỗi 15 phút mỗi tài khoản, mỗi lúc một tệp; lỗi giữa chừng không để kẹt khóa.
//   4. Nhật ký xuất chỉ ghi loại tệp và kỳ; bị từ chối thì không ghi.
//   5. Còn dữ liệu mẫu thì mọi tệp có dòng "SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO"; xóa dữ liệu mẫu rồi thì không còn.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { KyBaoCao } from '@/core/kieu';
import { khachMoi, lietKeRoute } from './helpers/bang-endpoint';
import { datNenDaXacNhan, datNgayNghiepVu, xacNhanBaoCao } from './helpers/dot-3';
import {
  BA_TEP,
  CAU_MINH_HOA,
  CHIN_DUONG_DAN,
  CUM_XOA_MAU,
  DON_VI_K,
  MA_DOT_5,
  NGAY_K,
  bangDonVi,
  datBaoCao,
  docDocx,
  docXlsxCoKieu,
  dungBoDot5,
  dungBoK,
  dungBoMau,
  goiXuat,
  muoiHaiSo,
  taiTepXuat,
  tongQuan,
} from './helpers/dot-5';
import type { BoDot5, BoK, BoMau, ChonKy, TenK, TepXuat } from './helpers/dot-5';
import { taoDonVi } from './helpers/du-lieu';
import { KIEU_DOCX, KIEU_XLSX, Khach, cauLoi, maLoi } from './helpers/khach';

/** Số mốc: 12 chữ số, đặt vào báo cáo của đơn vị KHÁC. Thấy dãy này ở phản hồi của ai thì người đó đọc được số của đơn vị khác. */
const MOC_DA_XAC_NHAN = 765_432_100_000;
const MOC_CHO_XAC_NHAN = 876_543_200_000;
const MAU_MOC = /765432\d{6}|876543\d{6}/;
const TRUONG_CHI_BAN = ['"mucGiua"', '"caoBatThuong"'];

const chuCua = (res: { text?: string; body?: unknown }): string => (Buffer.isBuffer(res.body) ? res.body.toString('latin1') : (res.text ?? JSON.stringify(res.body ?? '')));

describe('Quyền trên chín đường dẫn của đợt 5 (bộ K, có số mốc ở báo cáo của đơn vị khác)', () => {
  let b: BoK;
  let q1: number;
  let q2: number;
  let chin: string[];
  let nhieu: string[];

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    [q1, q2] = [b.ky.quy[1], b.ky.quy[2]];
    await b.datLai(2, 'K1', { so: muoiHaiSo((_, i) => MOC_DA_XAC_NHAN + i) });
    await b.datLai(1, 'K5', { so: muoiHaiSo((_, i) => MOC_CHO_XAC_NHAN + i) });
    // Mỗi đường dẫn một lời gọi đủ tham số.
    chin = [
      `/api/tong-hop/tong-quan?kyId=${q2}`,
      `/api/tong-hop/so-lieu?kyId=${q2}&chiTieu=S01`,
      `/api/tong-hop/bang-don-vi?kyId=${q2}`,
      `/api/tong-hop/don-vi?khoa=so:${q2}:S01:TAT_CA`,
      `/api/tong-hop/kho-khan-de-xuat?kyId=${q1}`,
      `/api/don-vi/${b.dv.K1.id}/ho-so?nam=2027`,
      `/api/xuat/so-lieu.xlsx?kyId=${q2}`,
      `/api/xuat/nhiem-vu.xlsx?nam=2027`,
      `/api/xuat/bao-cao.docx?kyId=${q1}`,
    ];
    // Thêm các biến thể: không tham số, kỳ khác, bộ lọc, nhiều loại khóa, hồ sơ của chính mình và của đơn vị không nhập số.
    nhieu = [
      ...chin,
      '/api/tong-hop/tong-quan',
      '/api/tong-hop/so-lieu',
      `/api/tong-hop/so-lieu?kyId=${q1}&chiTieu=S07`,
      `/api/tong-hop/bang-don-vi?kyId=${q1}&loai=XA_PHUONG&loc=CAO_BAT_THUONG`,
      `/api/tong-hop/bang-don-vi?kyId=${q1}&tim=K2`,
      `/api/tong-hop/don-vi?khoa=bc:${q1}:CHUA_NOP:TAT_CA`,
      '/api/tong-hop/don-vi?khoa=xl:VIEC_QUA_HAN',
      '/api/tong-hop/don-vi?khoa=mien:TAT_CA',
      '/api/tong-hop/don-vi?khoa=nam:2027:S01:XA_PHUONG',
      `/api/tong-hop/kho-khan-de-xuat?kyId=${q2}&loai=XA_PHUONG`,
      `/api/don-vi/${b.dv.K2.id}/ho-so`,
      `/api/don-vi/${b.dv.CA.id}/ho-so`,
      `/api/don-vi/${b.dv.UB.id}/ho-so?nam=2027`,
      '/api/xuat/so-lieu.xlsx?nam=2027',
      `/api/xuat/nhiem-vu.xlsx?kyId=${q1}`,
      '/api/xuat/bao-cao.docx?nam=2027',
    ];
  }, 180_000);
  afterAll(() => b.dong());

  it('chín đường dẫn đúng như bảng mục 20.10 và đều đã đăng ký; không đường dẫn nào của đợt 5 nhận phương thức ghi', () => {
    expect(CHIN_DUONG_DAN).toHaveLength(9);
    const route = lietKeRoute(b.bo.app);
    for (const d of CHIN_DUONG_DAN) expect(route, d).toContain(d);
    // Mọi phương thức đã đăng ký trên các đường dẫn này: chỉ có đúng chín dòng GET.
    const cuaDot5 = route.filter((r) => /\/api\/(tong-hop|xuat)\/|\/ho-so$/.test(r));
    expect(cuaDot5.sort()).toEqual([...CHIN_DUONG_DAN].sort());
    expect(new Set(chin.map((u) => `GET ${u.split('?')[0]!.replace(/\/don-vi\/\d+\//, '/don-vi/:id/')}`))).toEqual(new Set(CHIN_DUONG_DAN));
  });

  it('Phòng 2 và Lãnh đạo Ban: 200 trên cả chín đường dẫn; số mốc có trong phản hồi của Ban (bằng chứng máy dò số mốc hoạt động)', async () => {
    for (const k of [b.thamDinh.k, b.lanhDao.k]) {
      for (const u of chin) {
        const res = await k.get(u, { nhiPhan: u.includes('/api/xuat/') });
        expect(res.status, u).toBe(200);
      }
    }
    expect(chuCua(await b.thamDinh.k.get(`/api/tong-hop/bang-don-vi?kyId=${q2}`))).toMatch(MAU_MOC);
    expect(chuCua(await b.thamDinh.k.get(`/api/tong-hop/bang-don-vi?kyId=${q1}`))).toMatch(/876543\d{6}/);
    expect(chuCua(await b.thamDinh.k.get(`/api/don-vi/${b.dv.K2.id}/ho-so`))).toContain('"mucGiua"');
    expect(chuCua(await b.thamDinh.k.get(`/api/tong-hop/bang-don-vi?kyId=${q1}`))).toContain('"caoBatThuong"');
  }, 120_000);

  it('chưa đăng nhập: 401 trên mọi biến thể; đơn vị (xã, cơ quan có biểu riêng, đơn vị không nhập số, đơn vị của Ban) và Quản trị: 403; lời từ chối không mang số, tên đơn vị, tên tệp; quyền được xét TRƯỚC tham số', async () => {
    const khach: [string, Khach, number, string][] = [
      ['chưa đăng nhập', new Khach(b.bo.app), 401, 'UNAUTHENTICATED'],
      ['xã K2', b.dv.K2.tk!.k, 403, 'FORBIDDEN'],
      ['cơ quan CA', b.dv.CA.tk!.k, 403, 'FORBIDDEN'],
      ['cơ quan UB', b.dv.UB.tk!.k, 403, 'FORBIDDEN'],
      ['đơn vị của Ban', b.dv.BNC.tk!.k, 403, 'FORBIDDEN'],
      ['Quản trị', b.quanTri.k, 403, 'FORBIDDEN'],
    ];
    const tenDonVi = Object.values(DON_VI_K).map((d) => d.ten);
    // Tham số hỏng: người không có quyền vẫn nhận 401, 403, không nhận 400 (không dò được hình dạng tham số, kỳ nào có thật).
    const hong = [
      '/api/tong-hop/tong-quan?kyId=999999',
      '/api/tong-hop/tong-quan?kyId=abc',
      "/api/tong-hop/don-vi?khoa=so:1:S01:TAT_CA'%20OR%201=1",
      '/api/tong-hop/don-vi',
      '/api/don-vi/999999/ho-so',
      '/api/don-vi/abc/ho-so',
      '/api/xuat/so-lieu.xlsx',
      '/api/xuat/bao-cao.docx?kyId=1&nam=2027',
      '/api/xuat/nhiem-vu.xlsx?nam=1999',
    ];
    for (const [ten, k, ma, loi] of khach) {
      for (const u of [...nhieu, ...hong]) {
        const res = await k.get(u);
        expect([res.status, maLoi(res)], `${ten}: ${u}`).toEqual([ma, loi]);
        const chu = chuCua(res);
        expect(Object.keys(res.body as object), `${ten}: ${u}`).toEqual(['error']);
        expect(chu).not.toMatch(MAU_MOC);
        expect(chu).not.toMatch(/\d{4,}/);
        for (const t of tenDonVi) expect(chu, `${ten}: ${u}`).not.toContain(t);
        expect(String(res.headers['content-type'])).toContain('application/json');
        expect(res.headers['content-disposition']).toBeUndefined();
      }
      // HEAD cũng qua cùng cửa quyền.
      for (const u of chin) expect((await k.goi('HEAD', u)).status, `${ten}: HEAD ${u}`).toBe(ma);
    }
  }, 180_000);

  it('không có phương thức ghi nào trên chín đường dẫn: POST, PUT, PATCH, DELETE của Phòng 2 (có CSRF) đều 404 và không đổi gì trong CSDL', async () => {
    const dem = async (): Promise<number[]> => [await b.bo.db.baoCaoKy.count(), await b.bo.db.soLieu.count(), await b.bo.db.nhatKy.count(), await b.bo.db.donVi.count()];
    const truoc = await dem();
    for (const u of chin) {
      for (const pt of ['POST', 'PUT', 'PATCH', 'DELETE'] as const) {
        const res = await b.thamDinh.k.goi(pt, u, { body: { kyId: q1 } });
        expect(res.status, `${pt} ${u}`).toBe(404);
      }
    }
    expect(await dem()).toEqual(truoc);
  });

  it('tệp xuất không mở được bằng địa chỉ chép lại: không cookie 401; cookie của phiên đã đăng xuất 401; địa chỉ không mang mã bí mật nào (tham số lạ bị 400); phản hồi 200 có no-store, nosniff, tên tệp không dấu', async () => {
    const { k } = await khachMoi(b.bo, 'LANH_DAO');
    const tep: [TepXuat, ChonKy, string, RegExp][] = [
      ['so-lieu.xlsx', { kyId: q1 }, KIEU_XLSX, /^attachment; filename="so-lieu-tung-don-vi-quy-1-2027\.xlsx"$/],
      ['nhiem-vu.xlsx', { nam: 2027 }, KIEU_XLSX, /^attachment; filename="[a-z0-9-]+-nam-2027\.xlsx"$/],
      ['bao-cao.docx', { kyId: q2 }, KIEU_DOCX, /^attachment; filename="[a-z0-9-]+-quy-2-2027\.docx"$/],
    ];
    for (const [ten, chon, kieu, mauTen] of tep) {
      const res = await goiXuat(k, ten, chon);
      expect(res.status, ten).toBe(200);
      expect(String(res.headers['content-type']), ten).toContain(kieu);
      expect(String(res.headers['content-disposition']), ten).toMatch(mauTen);
      expect(res.headers['cache-control'], ten).toBe('no-store');
      expect(res.headers['x-content-type-options'], ten).toBe('nosniff');
      // Tệp là tệp nén OOXML thật.
      expect((res.body as Buffer).subarray(0, 2).toString('latin1'), ten).toBe('PK');
      // Không cookie.
      expect((await goiXuat(new Khach(b.bo.app), ten, chon)).status, ten).toBe(401);
      // Không có "liên kết tải" nào dùng được thay phiên đăng nhập.
      for (const them of ['token', 'key', 'sid', 'chuKy', 't']) expect((await goiXuat(k, ten, { ...chon, [them]: 'abc' })).status, `${ten}?${them}`).toBe(400);
    }
    const phienCu = k.token!;
    expect((await k.dangXuat()).status).toBe(204);
    for (const [ten, chon] of tep) {
      const res = await new Khach(b.bo.app).get(`/api/xuat/${ten}?${new URLSearchParams(Object.entries(chon).map(([a, v]) => [a, String(v)])).toString()}`, { cookie: phienCu });
      expect([res.status, maLoi(res)], ten).toEqual([401, 'UNAUTHENTICATED']);
    }
  }, 120_000);

  /** Mọi đường dẫn GET của ứng dụng, điền tham số bằng các giá trị có thật (của chính mình và của đơn vị khác). */
  function moiDuongDanGet(idCuaMinh: number | null): string[] {
    const giaTri: Record<string, (string | number)[]> = {
      kyId: [b.ky.nen, q1, q2],
      id: [...(idCuaMinh === null ? [] : [idCuaMinh]), b.dv.K1.id, b.dv.K5.id, 1],
      nhiemVuId: [1, 3],
      khoa: ['bao-cao-quy'],
      loId: ['khong-co'],
    };
    const ra: string[] = [];
    for (const r of lietKeRoute(b.bo.app).filter((x) => x.startsWith('GET '))) {
      const duong = r.slice(4);
      const ten = [...duong.matchAll(/:([A-Za-z]+)/g)].map((m) => m[1]!);
      let ds = [duong];
      for (const t of ten) {
        if (!giaTri[t]) throw new Error(`Tham số chưa biết của ${duong}: ${t}`);
        ds = ds.flatMap((d) => giaTri[t]!.map((v) => d.replace(`:${t}`, String(v))));
      }
      ra.push(...ds);
    }
    // Chín đường dẫn của đợt 5 gọi với đủ tham số.
    return [...ra, ...nhieu];
  }

  it('đơn vị (xã K2, cơ quan có biểu riêng CA) gọi MỌI đường dẫn GET của ứng dụng, kể cả /api/don-vi/:id của chính mình và của đơn vị khác: không phản hồi nào có "mức giữa", cờ cao bất thường, số mốc hay tên của đơn vị khác', async () => {
    for (const ma of ['K2', 'CA'] as TenK[]) {
      const k = b.dv[ma].tk!.k;
      const cuaMinh = b.dv[ma].id;
      const tenKhac = Object.values(DON_VI_K).map((d) => d.ten).filter((t) => t !== DON_VI_K[ma].ten);
      const duong = moiDuongDanGet(cuaMinh);
      expect(duong.length).toBeGreaterThan(90);
      const so: Record<number, number> = {};
      for (const u of duong) {
        const res = await k.get(u);
        so[res.status] = (so[res.status] ?? 0) + 1;
        const chu = chuCua(res);
        expect(res.status, `${ma}: ${u}`).toBeLessThan(500);
        expect(chu, `${ma}: ${u}`).not.toMatch(MAU_MOC);
        for (const t of TRUONG_CHI_BAN) expect(chu, `${ma}: ${u}`).not.toContain(t);
        // Danh sách xã, phường để chọn địa bàn của dự án, nhà đất (đợt 4, mục 19) là tên xã, không phải số liệu: cho qua riêng.
        if (!u.startsWith('/api/dia-ban')) for (const t of tenKhac) expect(chu, `${ma}: ${u} có tên ${t}`).not.toContain(t);
        // Đường dẫn của người khác: không bao giờ 200.
        if (/\/api\/don-vi\/\d+/.test(u) && !u.startsWith(`/api/don-vi/${cuaMinh}`)) expect(res.status, `${ma}: ${u}`).not.toBe(200);
        if (/\/api\/(tong-hop|xuat|tham-dinh|quan-tri)\//.test(u) || /\/ho-so/.test(u)) expect(res.status, `${ma}: ${u}`).toBe(403);
      }
      // Phép thử không rỗng: đơn vị đọc được các trang của chính mình.
      expect(so[200]).toBeGreaterThan(10);
      const cuaToi = await k.get(`/api/don-vi/${cuaMinh}`);
      expect(cuaToi.status).toBe(200);
      const than = (cuaToi.body as { data: Record<string, unknown> }).data;
      // Trang đơn vị của chính mình giữ như đợt 4: không có phần nào của hồ sơ cho Ban.
      for (const t of ['soLieu', 'cacQuy', 'truoc', 'sau', 'taiSan', 'viecThuongXuyen', 'keHoach']) expect(Object.keys(than), t).not.toContain(t);
      expect((await k.get(`/api/don-vi/${cuaMinh}/ho-so`)).status).toBe(403);
    }
  }, 240_000);

  it('Quản trị gọi mọi đường dẫn GET: không số mốc, không "mức giữa", không cờ cao bất thường; chín đường dẫn của đợt 5 đều 403', async () => {
    const k = b.quanTri.k;
    let ok = 0;
    for (const u of moiDuongDanGet(null)) {
      const res = await k.get(u);
      const chu = chuCua(res);
      expect(res.status, u).toBeLessThan(500);
      expect(chu, u).not.toMatch(MAU_MOC);
      for (const t of TRUONG_CHI_BAN) expect(chu, u).not.toContain(t);
      if (/\/api\/(tong-hop|xuat)\//.test(u) || /\/ho-so/.test(u)) expect(res.status, u).toBe(403);
      if (res.status === 200) ok += 1;
    }
    expect(ok).toBeGreaterThan(8);
  }, 120_000);

  it('nhật ký xuất: đúng hai mã mới, chỉ ghi loại tệp và kỳ; không tên đơn vị, không số liệu; đơn vị, Quản trị, người chưa đăng nhập, lời gọi hỏng thì KHÔNG ghi', async () => {
    const dong = () => b.bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'tong_hop.' } }, orderBy: { id: 'asc' } });
    const truoc = await dong();
    // Bị từ chối, tham số hỏng, kỳ không có: không ghi gì.
    for (const k of [new Khach(b.bo.app), b.dv.K2.tk!.k, b.quanTri.k]) {
      for (const tep of BA_TEP) for (const chon of [{ kyId: q1 }, { nam: 2027 }]) expect([401, 403]).toContain((await goiXuat(k, tep, chon)).status);
    }
    for (const tep of BA_TEP) {
      expect((await goiXuat(b.lanhDao.k, tep, {})).status).toBe(400);
      expect((await goiXuat(b.lanhDao.k, tep, { kyId: 999_999 })).status).toBe(404);
      expect((await goiXuat(b.lanhDao.k, tep, { nam: 2031 })).status).toBe(404);
      expect((await goiXuat(b.lanhDao.k, tep, { kyId: b.ky.nen })).status).toBe(404);
    }
    expect(await dong()).toHaveLength(truoc.length);
    // Xuất thật: mỗi tệp một dòng.
    for (const tep of BA_TEP) await taiTepXuat(b.thamDinh.k, tep, { kyId: q1 });
    for (const tep of BA_TEP) await taiTepXuat(b.lanhDao.k, tep, { nam: 2027 });
    const moi = (await dong()).slice(truoc.length);
    expect(moi.map((d) => [d.tenDangNhap, d.quyen, d.hanhDong, d.doiTuong, d.chiTiet])).toEqual([
      ['bnc_thamdinh_mau', 'THAM_DINH', 'tong_hop.xuat_excel', null, { loaiTep: 'so_lieu', ky: 'Quý I/2027' }],
      ['bnc_thamdinh_mau', 'THAM_DINH', 'tong_hop.xuat_excel', null, { loaiTep: 'nhiem_vu', ky: 'Quý I/2027' }],
      ['bnc_thamdinh_mau', 'THAM_DINH', 'tong_hop.xuat_word', null, { loaiTep: 'bao_cao', ky: 'Quý I/2027' }],
      ['bnc_lanhdao_mau', 'LANH_DAO', 'tong_hop.xuat_excel', null, { loaiTep: 'so_lieu', ky: 'Năm 2027' }],
      ['bnc_lanhdao_mau', 'LANH_DAO', 'tong_hop.xuat_excel', null, { loaiTep: 'nhiem_vu', ky: 'Năm 2027' }],
      ['bnc_lanhdao_mau', 'LANH_DAO', 'tong_hop.xuat_word', null, { loaiTep: 'bao_cao', ky: 'Năm 2027' }],
    ]);
    expect(new Set((await dong()).map((d) => d.hanhDong))).toEqual(new Set(MA_DOT_5));
    // Toàn bộ dòng nhật ký (mọi cột) không có tên đơn vị, không có số mốc, không có số nào ngoài năm của kỳ.
    for (const d of moi) {
      const chu = JSON.stringify(d.chiTiet);
      expect(chu).not.toMatch(MAU_MOC);
      for (const t of Object.values(DON_VI_K)) expect(JSON.stringify(d)).not.toContain(t.ten);
      expect(chu.replace(/(Quý (I|II|III|IV)\/|Năm )\d{4}/, '')).not.toMatch(/\d/);
    }
    // Trang nhật ký của Quản trị hiện được các dòng này mà không kèm số liệu.
    const trang = await b.quanTri.k.get('/api/quan-tri/nhat-ky?hanhDong=tong_hop.xuat_word');
    expect(trang.status).toBe(200);
    expect(chuCua(trang)).not.toMatch(MAU_MOC);
  }, 120_000);
});

// ---------- Giới hạn xuất tệp ----------

describe('Giới hạn xuất tệp: bốn tệp dùng chung 30 lượt mỗi 15 phút mỗi tài khoản, mỗi lúc một tệp (mục 20.10)', () => {
  let b: BoDot5;
  let q1: number;
  const BON_TEP = (kyId: number): string[] => [`/api/xuat/so-lieu.xlsx?kyId=${kyId}`, `/api/xuat/nhiem-vu.xlsx?kyId=${kyId}`, `/api/xuat/bao-cao.docx?kyId=${kyId}`, '/api/tai-san/xuat-excel'];
  const CAU_MOT_LUOT = 'Tài khoản này đang xuất một tệp khác. Chờ xong rồi xuất tiếp.';

  beforeAll(async () => {
    b = await dungBoDot5();
    datNgayNghiepVu(NGAY_K);
    q1 = b.ky.quy[1];
    await b.datKy(b.ky.nen, 'DANG_MO');
    await b.datKy(q1, 'DANG_MO');
    // Đủ dữ liệu để dựng tệp mất một khoảng thời gian đo được.
    for (let i = 0; i < 40; i++) {
      const d = await b.themDonVi(`Xã Mẫu Giới Hạn ${String(i).padStart(2, '0')}`, null);
      await datNenDaXacNhan(b.bo, b.ky, d.id, { thuHoiNghin: 1_000, donTon: 1 });
      await datBaoCao(b.bo, q1, d.id, 'DA_XAC_NHAN', { so: muoiHaiSo((_, j) => i + j), khoKhan: 'Khó khăn mẫu.'.repeat(20) });
    }
  }, 180_000);
  afterAll(() => b.dong());

  it('mỗi lúc một tệp: cùng một tài khoản gọi bốn tệp cùng lúc thì không phải cả bốn cùng chạy, lời gọi bị chặn nhận 429 đúng câu; xong thì xuất tiếp được ngay; hai tài khoản khác nhau cùng lúc thì cả hai đều được', async () => {
    const { k: a } = await khachMoi(b.bo, 'THAM_DINH');
    const { k: c } = await khachMoi(b.bo, 'LANH_DAO');
    const tep = BON_TEP(q1);
    // Bốn tệp khác nhau cùng lúc, cùng tài khoản.
    const lan1 = await Promise.all(tep.map((u) => a.get(u, { nhiPhan: true })));
    const ma1 = lan1.map((r) => r.status).sort();
    expect(ma1.filter((m) => m === 200).length).toBeGreaterThanOrEqual(1);
    expect(ma1.every((m) => m === 200 || m === 429)).toBe(true);
    expect(ma1.filter((m) => m === 429).length, `mã trả về: ${ma1.join(',')}`).toBeGreaterThanOrEqual(1);
    for (const r of lan1.filter((x) => x.status === 429)) {
      const than = JSON.parse((r.body as Buffer).toString('utf8')) as { error: { code: string; message: string } };
      expect([than.error.code, than.error.message]).toEqual(['RATE_LIMITED', CAU_MOT_LUOT]);
    }
    // Xong rồi thì xuất tiếp được ngay (khóa đã nhả).
    expect((await a.get(tep[2]!, { nhiPhan: true })).status).toBe(200);
    // Hai tài khoản khác nhau, cùng lúc, cùng một tệp nặng nhất: không chặn nhau.
    for (let i = 0; i < 3; i++) {
      const [x, y] = await Promise.all([a.get(tep[2]!, { nhiPhan: true }), c.get(tep[2]!, { nhiPhan: true })]);
      expect([x.status, y.status], `lần ${i + 1}`).toEqual([200, 200]);
    }
  }, 120_000);

  it('lỗi giữa chừng không để kẹt khóa "đang xuất": kỳ không có (404), năm chưa có kỳ (404), lỗi máy chủ ở bước ghi nhật ký (500) rồi xuất lại thì được ngay', async () => {
    const { k } = await khachMoi(b.bo, 'THAM_DINH');
    for (const u of ['/api/xuat/so-lieu.xlsx?kyId=999999', '/api/xuat/nhiem-vu.xlsx?nam=2031', '/api/xuat/bao-cao.docx?kyId=999999']) {
      expect((await k.get(u)).status, u).toBe(404);
      const sau = await k.get(BON_TEP(q1)[0]!, { nhiPhan: true });
      expect(sau.status, `sau ${u}`).toBe(200);
    }
    // Lỗi máy chủ thật giữa chừng: bảng nhật ký tạm không ghi được, nên bước ghi nhật ký (sau khi tệp đã dựng xong) hỏng.
    const soDong = await b.bo.db.nhatKy.count();
    await b.bo.db.$executeRawUnsafe('ALTER TABLE nhat_ky RENAME TO nhat_ky_tam_cua_test');
    const hong: number[] = [];
    try {
      for (const u of BON_TEP(q1).slice(0, 3)) {
        const res = await k.get(u);
        hong.push(res.status);
        // Không ghi được nhật ký thì không phát tệp; lời báo lỗi không lộ chi tiết máy chủ.
        expect(maLoi(res), u).toBe('INTERNAL_ERROR');
        expect(chuCua(res), u).not.toMatch(/nhat_ky|SQLITE|no such table|prisma/i);
        expect(res.headers['content-disposition'], u).toBeUndefined();
      }
    } finally {
      await b.bo.db.$executeRawUnsafe('ALTER TABLE nhat_ky_tam_cua_test RENAME TO nhat_ky');
    }
    expect(hong).toEqual([500, 500, 500]);
    expect(await b.bo.db.nhatKy.count()).toBe(soDong);
    // Ba lần hỏng liên tiếp không để lại khóa: xuất lại được ngay, cả ba tệp.
    for (const u of BON_TEP(q1).slice(0, 3)) expect((await k.get(u, { nhiPhan: true })).status, u).toBe(200);
    expect((await k.get(BON_TEP(q1)[2]!, { nhiPhan: true })).status).toBe(200);
  }, 120_000);

  it('30 lượt mỗi 15 phút, tính CHUNG cả bốn tệp (kể cả tệp dự án, nhà đất của đợt 4): lượt 31 trên tệp nào cũng 429; lời gọi bị 403 hay 400 không tiêu lượt; tài khoản khác không bị ảnh hưởng', async () => {
    const { k, tk } = await khachMoi(b.bo, 'THAM_DINH');
    const { k: khac } = await khachMoi(b.bo, 'LANH_DAO');
    const { k: donVi } = await khachMoi(b.bo, 'DON_VI');
    const tep = BON_TEP(q1);
    // Không tiêu lượt: tham số hỏng (400) của chính tài khoản này, lời gọi bị 403 của tài khoản khác.
    for (let i = 0; i < 35; i++) {
      expect((await k.get('/api/xuat/so-lieu.xlsx?kyId=abc')).status).toBe(400);
      expect((await donVi.get(tep[i % 4]!)).status).toBe(403);
    }
    const ma: number[] = [];
    for (let i = 0; i < 30; i++) ma.push((await k.get(tep[i % 4]!, { nhiPhan: true })).status);
    expect(ma).toEqual(Array.from({ length: 30 }, () => 200));
    for (const u of tep) {
      const res = await k.get(u);
      expect([res.status, maLoi(res), cauLoi(res)], u).toEqual([429, 'RATE_LIMITED', 'Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.']);
      // Lời từ chối không mang nội dung tệp.
      expect(res.headers['content-disposition']).toBeUndefined();
    }
    // Chỉ việc xuất tệp bị chặn; các trang tổng hợp của chính tài khoản đó vẫn mở được.
    expect((await k.get(`/api/tong-hop/tong-quan?kyId=${q1}`)).status).toBe(200);
    // Tài khoản khác: đủ bốn tệp.
    for (const u of tep) expect((await khac.get(u, { nhiPhan: true })).status, u).toBe(200);
    // Nhật ký chỉ có đúng số lượt đã xuất được, không có dòng nào cho lượt bị 429.
    const ghi = await b.bo.db.nhatKy.count({ where: { taiKhoanId: tk!.id, hanhDong: { in: [...MA_DOT_5, 'tai_san.xuat_excel'] } } });
    expect(ghi).toBe(30);
  }, 300_000);
});

// ---------- Dòng "số liệu minh họa" ----------

describe('Dữ liệu mẫu: mọi tệp xuất có dòng "SỐ LIỆU MINH HỌA, KHÔNG DÙNG ĐỂ BÁO CÁO" khi còn dữ liệu mẫu, không có khi đã xóa (mục 20.1; đặc tả mục 14)', () => {
  let m: BoMau;
  let p2Mau: Khach;
  let p2That: Khach;
  let qt: Khach;
  let ky: KyBaoCao[];
  let idThat: number;
  const quy = (n: number): number => ky.find((k) => k.loai === 'QUY' && k.nam === 2027 && k.quy === n)!.id;

  /** Dòng đầu của từng trang Excel; đoạn có chữ đầu tiên của tệp Word; và mọi chữ trong tệp. */
  async function docBaTep(k: Khach, chon: ChonKy): Promise<{ dau: Record<string, string[]>; chu: string[] }> {
    const dau: Record<string, string[]> = {};
    const chu: string[] = [];
    for (const tep of BA_TEP) {
      const buf = await taiTepXuat(k, tep, chon);
      if (tep === 'bao-cao.docx') {
        const d = docDocx(buf);
        const doan = d.khoi.flatMap((x) => (x.loai === 'doan' && x.chu.trim() !== '' ? [x.chu] : []));
        dau[tep] = [doan[0] ?? ''];
        chu.push(d.chu, d.xml);
      } else {
        const x = docXlsxCoKieu(buf);
        dau[tep] = x.tenTrang.map((t) => String(x.trang.get(t)![0]![0]));
        for (const t of x.trang.values()) for (const o of t.flat()) if (typeof o === 'string') chu.push(o);
      }
    }
    return { dau, chu };
  }

  beforeAll(async () => {
    m = await dungBoMau();
    p2Mau = await m.vaoMau('canbo_mau1');
    qt = await m.quanTriMoi();
    ky = (await p2Mau.get('/api/ky')).body.data as KyBaoCao[];
  }, 300_000);
  afterAll(() => m.dong());

  it('chỉ có dữ liệu mẫu: cả ba tệp, theo quý và cả năm, MỌI trang Excel có dòng đầu là câu minh họa, tệp Word mở đầu bằng câu đó', async () => {
    for (const chon of [{ kyId: quy(1) }, { kyId: quy(2) }, { nam: 2027 }]) {
      const { dau } = await docBaTep(p2Mau, chon);
      expect(dau['so-lieu.xlsx']!.length).toBeGreaterThanOrEqual(4);
      expect(dau['nhiem-vu.xlsx']!.length).toBeGreaterThanOrEqual(2);
      for (const [tep, ds] of Object.entries(dau)) expect(ds, `${tep} ${JSON.stringify(chon)}`).toEqual(ds.map(() => CAU_MINH_HOA));
    }
  }, 120_000);

  it('có thêm đơn vị thật: tệp vẫn mang câu minh họa (số tổng hợp đang lẫn dữ liệu mẫu); tài khoản mẫu của Phòng 2 vẫn không xác nhận được báo cáo của đơn vị thật', async () => {
    const that = await taoDonVi(m.bo.db, { ten: 'Xã Mẫu Thật Đợt Năm' });
    idThat = that.id;
    const tk = await khachMoi(m.bo, 'THAM_DINH');
    p2That = tk.k;
    const nen = ky.find((k) => k.loai === 'SO_LIEU_NEN')!.id;
    await datNenDaXacNhan(m.bo, { nen, quy: { 1: quy(1), 2: quy(2), 3: quy(2), 4: quy(2) } }, idThat, { thuHoiNghin: 5_000, donTon: 2 });
    await datBaoCao(m.bo, quy(1), idThat, 'DA_XAC_NHAN', { so: muoiHaiSo((_, i) => 1_000 + i) });
    const idCho = await datBaoCao(m.bo, quy(2), idThat, 'DA_GUI', { so: muoiHaiSo(() => 1), guiLuc: new Date('2027-07-05T02:00:00.000Z') });
    for (const k of [p2Mau, p2That]) {
      const { dau } = await docBaTep(k, { kyId: quy(1) });
      for (const [tep, ds] of Object.entries(dau)) expect(ds, tep).toEqual(ds.map(() => CAU_MINH_HOA));
    }
    // Tài khoản mẫu trên hồ sơ thật: vẫn bị chặn như đợt 4 (D6-05), báo cáo không đổi trạng thái.
    const bc = await m.bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: idCho } });
    const res = await xacNhanBaoCao(p2Mau, idCho, bc.phienBan);
    expect([res.status, maLoi(res)]).toEqual([409, 'INVALID_STATE']);
    expect((await m.bo.db.baoCaoKy.findUniqueOrThrow({ where: { id: idCho } })).trangThai).toBe('DA_GUI');
    // Tổng quý I đang gồm cả đơn vị thật lẫn đơn vị mẫu.
    expect((await tongQuan(p2That, { kyId: quy(1) })).tongSoDonVi).toBe(24);
  }, 120_000);

  it('xóa dữ liệu mẫu: phiên của tài khoản mẫu hết hiệu lực; tệp của cán bộ thật không còn câu minh họa ở bất kỳ đâu, không còn tên đơn vị mẫu; số tổng hợp chỉ còn của đơn vị thật', async () => {
    const res = await qt.post('/api/quan-tri/du-lieu-mau/xoa', { xacNhan: CUM_XOA_MAU });
    expect(res.status).toBe(200);
    expect((await p2Mau.get(`/api/tong-hop/tong-quan?kyId=${quy(1)}`)).status).toBe(401);
    expect((await goiXuat(p2Mau, 'so-lieu.xlsx', { kyId: quy(1) })).status).toBe(401);
    for (const chon of [{ kyId: quy(1) }, { nam: 2027 }]) {
      const { dau, chu } = await docBaTep(p2That, chon);
      for (const [tep, ds] of Object.entries(dau)) for (const d of ds) expect(d, tep).not.toBe(CAU_MINH_HOA);
      for (const c of chu) {
        expect(c.toLocaleUpperCase('vi')).not.toContain('MINH HỌA');
        expect(c).not.toMatch(/Xã Mẫu \d\d|Sở Mẫu [A-E]\b|Cơ quan Mẫu [A-F]\b/);
      }
    }
    const tq = await tongQuan(p2That, { kyId: quy(1) });
    expect([tq.soDonViDaXacNhan, tq.tongSoDonVi]).toEqual([1, 1]);
    const bang = await bangDonVi(p2That, { kyId: quy(1) });
    expect(bang.dong.map((d) => d.donVi.ten)).toEqual(['Xã Mẫu Thật Đợt Năm']);
    expect(bang.cong.map((x) => x.giaTri)).toEqual(Array.from({ length: 12 }, (_, i) => 1_000 + i));
  }, 120_000);
});
