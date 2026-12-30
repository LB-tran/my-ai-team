// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.5): sáu ngưỡng cảnh báo.
//
// Điều phải giữ:
//   1. Chỉ nhận số nguyên trong khoảng cho phép (tỷ trọng: số nguyên phần trăm từ 10 đến 100, gửi dưới dạng tỷ lệ).
//      Ngoài khoảng, số lẻ, chuỗi, null, thiếu trường, NaN, vô cực, số quá lớn: 400, không ghi gì.
//   2. Ngưỡng hỏng trong CSDL (không phải số dương) thì dùng mặc định; trang báo cáo không bao giờ hỏng vì ngưỡng.
//   3. `dangCo` khác CSDL (người khác vừa sửa): 409, không ghi.
//   4. Sửa xong là cảnh báo tính lại ngay với ngưỡng mới; mỗi lần sửa có đúng một dòng nhật ký `cau_hinh.sua` giữ sáu
//      giá trị trước và sau.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { NguongCanhBao } from '@/core/canh-bao';
import { datNguong, datNgayNghiepVu, layBaoCao, veNguongGoc } from './helpers/dot-3';
import { DON_VI_K, NGAY_K, bangDonVi, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { NGUONG_GOC_6, chupBo, docNguong, goiSuaNguong } from './helpers/dot-6';
import { cauLoi, maLoi } from './helpers/khach';

const loiO = (res: { body: unknown }): { path: string; message: string }[] => ((res.body as { error?: { details?: { path: string; message: string }[] } }).error?.details ?? []);
const G = '/api/quan-tri/nguong';
const doiMot = (goc: NguongCanhBao, duong: string, giaTri: unknown): Record<string, Record<string, unknown>> => {
  const ban = JSON.parse(JSON.stringify(goc)) as Record<string, Record<string, unknown>>;
  const [nhom, ten] = duong.split('.') as [string, string];
  if (giaTri === undefined) delete ban[nhom]![ten];
  else ban[nhom]![ten] = giaTri;
  return ban;
};
const SAU_NGUONG = ['cao.boiSo', 'cao.tyTrong', 'cao.soDonViToiThieu', 'cao.giaTriToiThieu', 'tangGiam.boiSo', 'tangGiam.giaTriToiThieu'] as const;
const KHOANG: Record<(typeof SAU_NGUONG)[number], [number, number, string]> = {
  'cao.boiSo': [2, 100, 'Nhập số nguyên từ 2 đến 100.'],
  'cao.tyTrong': [0.1, 1, 'Nhập số nguyên từ 10 đến 100 phần trăm.'],
  'cao.soDonViToiThieu': [3, 50, 'Nhập số nguyên từ 3 đến 50.'],
  'cao.giaTriToiThieu': [1, 1000, 'Nhập số nguyên từ 1 đến 1.000.'],
  'tangGiam.boiSo': [2, 100, 'Nhập số nguyên từ 2 đến 100.'],
  'tangGiam.giaTriToiThieu': [1, 1000, 'Nhập số nguyên từ 1 đến 1.000.'],
};

describe('Ngưỡng cảnh báo: kiểm đầu vào, khóa lạc quan, tính lại cảnh báo (bộ K)', () => {
  let b: BoK;
  let q1: number;
  const nhatKy = () => b.bo.db.nhatKy.findMany({ where: { hanhDong: 'cau_hinh.sua' }, orderBy: { id: 'asc' } });
  const tenCao = async (): Promise<string[]> => (await bangDonVi(b.thamDinh.k, { kyId: q1, loc: 'CAO_BAT_THUONG' })).dong.map((d) => d.donVi.ten);

  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    q1 = b.ky.quy[1];
    await veNguongGoc(b.bo);
  });
  afterAll(async () => {
    await b.dong();
  });

  it('GET trả sáu ngưỡng đang dùng và sáu ngưỡng mặc định, không gì khác', async () => {
    const res = await b.quanTri.k.get(G);
    expect(res.status).toBe(200);
    expect((res.body as { data: unknown }).data).toEqual({ nguong: NGUONG_GOC_6, macDinh: NGUONG_GOC_6 });
  });

  it('mỗi ngưỡng: đúng hai đầu khoảng thì nhận; dưới, trên khoảng, số lẻ thì 400 nêu đúng ô và khoảng; không ghi, không nhật ký', async () => {
    const qt = b.quanTri.k;
    for (const duong of SAU_NGUONG) {
      const [tu, den, cau] = KHOANG[duong];
      const laTyTrong = duong === 'cao.tyTrong';
      const SAI = laTyTrong ? [0.09, 1.01, 0.295, 0, -0.5, 29, 0.1 + 1e-4] : [tu - 1, den + 1, tu + 0.5, 0, -1, 1e308, -1e308, Number.MAX_SAFE_INTEGER + 2];
      const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
      for (const v of SAI) {
        const res = await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: doiMot(NGUONG_GOC_6, duong, v) });
        expect([res.status, loiO(res)], `${duong}=${v}`).toEqual([400, [{ path: duong, message: cau }]]);
      }
      expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap'])), duong).toBe(truoc);
      // Hai đầu khoảng được nhận; sau đó trả về mặc định.
      let dangCo = NGUONG_GOC_6;
      for (const v of [tu, den]) {
        const moi = doiMot(NGUONG_GOC_6, duong, v) as unknown as NguongCanhBao;
        const res = await goiSuaNguong(qt, { dangCo, nguong: moi });
        expect(res.status, `${duong}=${v}: ${cauLoi(res)}`).toBe(200);
        expect((await docNguong(qt)).nguong).toEqual(moi);
        dangCo = moi;
      }
      expect((await qt.post(`${G}/mac-dinh`, { dangCo })).status, duong).toBe(200);
      expect((await docNguong(qt)).nguong).toEqual(NGUONG_GOC_6);
    }
  });

  it('chuỗi, null, true, mảng, thiếu trường, trường lạ, thiếu dangCo: 400; đường dẫn lỗi không mang tiền tố "nguong."', async () => {
    const qt = b.quanTri.k;
    const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    for (const duong of SAU_NGUONG) {
      for (const v of ['10', '', null, true, [10], { v: 10 }, undefined]) {
        const res = await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: doiMot(NGUONG_GOC_6, duong, v) });
        expect(res.status, `${duong}=${JSON.stringify(v)}`).toBe(400);
        expect(loiO(res).map((l) => l.path), `${duong}=${JSON.stringify(v)}`).toEqual([duong]);
      }
    }
    const SAI_KHUON: unknown[] = [
      {},
      { nguong: NGUONG_GOC_6 },
      { dangCo: NGUONG_GOC_6 },
      { dangCo: NGUONG_GOC_6, nguong: NGUONG_GOC_6, them: 1 },
      { dangCo: NGUONG_GOC_6, nguong: { ...NGUONG_GOC_6, khac: { boiSo: 2 } } },
      { dangCo: NGUONG_GOC_6, nguong: { cao: { ...NGUONG_GOC_6.cao, la: 1 }, tangGiam: NGUONG_GOC_6.tangGiam } },
      { dangCo: NGUONG_GOC_6, nguong: { cao: NGUONG_GOC_6.cao } },
      { dangCo: NGUONG_GOC_6, nguong: null },
      { dangCo: NGUONG_GOC_6, nguong: 'x' },
      { dangCo: null, nguong: NGUONG_GOC_6 },
      [],
    ];
    for (const than of SAI_KHUON) expect((await goiSuaNguong(qt, than)).status, JSON.stringify(than)).toBe(400);
    expect((await qt.post(`${G}/mac-dinh`, {})).status).toBe(400);
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: NGUONG_GOC_6, nguong: NGUONG_GOC_6 })).status).toBe(400);
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(truoc);
  });

  it('NaN, Infinity viết thẳng trong thân JSON, số tràn thành vô cực (1e999), số âm vô cực: 400, không ghi', async () => {
    const qt = b.quanTri.k;
    const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    const goc = JSON.stringify({ dangCo: NGUONG_GOC_6, nguong: NGUONG_GOC_6 });
    for (const chu of ['NaN', 'Infinity', '-Infinity', '1e999', '-1e999', '0x10', '1e2e3', '10n', '"NaN"', '--5']) {
      // Thay giá trị cao.boiSo của phần `nguong` (lần xuất hiện thứ hai) bằng chữ thô.
      const dau = goc.lastIndexOf('"boiSo":10');
      const tho = `${goc.slice(0, dau)}"boiSo":${chu}${goc.slice(dau + '"boiSo":10'.length)}`;
      const res = await qt.goi('PUT', G, { tho: { kieu: 'application/json', noiDung: tho } });
      expect(res.status, chu).toBe(400);
    }
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(truoc);
  });

  it('tỷ trọng: 29 phần trăm lưu đúng 0,29 (không lệch số thực), đọc lại rồi gửi làm dangCo vẫn khớp', async () => {
    const qt = b.quanTri.k;
    for (const pt of [29, 57, 58, 7 * 10, 33]) {
      const cu = (await docNguong(qt)).nguong;
      const res = await goiSuaNguong(qt, { dangCo: cu, nguong: doiMot(cu, 'cao.tyTrong', pt / 100) });
      expect(res.status, `${pt}: ${cauLoi(res)}`).toBe(200);
      const moi = (await docNguong(qt)).nguong;
      expect(Math.round(moi.cao.tyTrong * 100), String(pt)).toBe(pt);
      expect(JSON.parse(JSON.stringify(moi))).toEqual(moi);
    }
    const cu = (await docNguong(qt)).nguong;
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: cu })).status).toBe(200);
  });

  it('dangCo khác CSDL: 409 "người khác vừa sửa", không ghi; lưu lại đúng giá trị đang có: 200, không ghi, không thêm nhật ký', async () => {
    const qt = b.quanTri.k;
    const soNk = (await nhatKy()).length;
    const truoc = JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']));
    const cuKhac = doiMot(NGUONG_GOC_6, 'cao.boiSo', 11);
    const lech = await goiSuaNguong(qt, { dangCo: cuKhac, nguong: doiMot(NGUONG_GOC_6, 'cao.boiSo', 12) });
    expect([lech.status, maLoi(lech)]).toEqual([409, 'CONFLICT']);
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: cuKhac })).status).toBe(409);
    // dangCo sai mà nội dung mới cũng sai: không được lộ ra là ghi được.
    expect([400, 409]).toContain((await goiSuaNguong(qt, { dangCo: cuKhac, nguong: doiMot(NGUONG_GOC_6, 'cao.boiSo', 1) })).status);
    const khongDoi = await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: NGUONG_GOC_6 });
    expect(khongDoi.status).toBe(200);
    expect(JSON.stringify(await chupBo(b.bo, ['phien_dang_nhap']))).toBe(truoc);
    expect((await nhatKy()).length).toBe(soNk);
  });

  it('hai lệnh sửa cùng lúc từ cùng một trạng thái: đúng một lệnh thành công, lệnh kia 409; nhật ký thêm đúng một dòng', async () => {
    const qt = b.quanTri.k;
    const soNk = (await nhatKy()).length;
    const [a, c] = await Promise.all([
      goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: doiMot(NGUONG_GOC_6, 'cao.boiSo', 20) }),
      goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: doiMot(NGUONG_GOC_6, 'cao.boiSo', 30) }),
    ]);
    expect([a.status, c.status].sort()).toEqual([200, 409]);
    const moi = (await docNguong(qt)).nguong;
    expect(moi.cao.boiSo).toBe(a.status === 200 ? 20 : 30);
    const nk = await nhatKy();
    expect(nk.length).toBe(soNk + 1);
    expect(nk.at(-1)).toMatchObject({ doiTuong: 'cau_hinh:nguong', tenDangNhap: 'quantri', chiTiet: { truoc: NGUONG_GOC_6, sau: moi } });
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: moi })).status).toBe(200);
    expect((await nhatKy()).at(-1)!.chiTiet).toEqual({ truoc: moi, sau: NGUONG_GOC_6 });
  });

  it('sửa ngưỡng là cảnh báo tính lại ngay: bảng từng đơn vị của Phòng 2 và cảnh báo W1 trên báo cáo của đơn vị', async () => {
    const qt = b.quanTri.k;
    const haiTen = [DON_VI_K.K1.ten, DON_VI_K.K5.ten];
    expect(await tenCao()).toEqual(haiTen);
    const w1 = async (): Promise<string[]> => (await layBaoCao(b.dv.K1.tk!.k, q1)).kiemTra.canhBao.filter((c) => c.ma === 'W1').map((c) => c.o!);
    const w1Goc = await w1();
    // Năm xã có số ở quý I: đòi ít nhất 6 đơn vị có số thì không còn ô nào "cao bất thường".
    const cao6 = doiMot(NGUONG_GOC_6, 'cao.soDonViToiThieu', 6) as unknown as NguongCanhBao;
    expect((await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: cao6 })).status).toBe(200);
    expect(await tenCao()).toEqual([]);
    if (w1Goc.length > 0) expect(await w1()).toEqual([]);
    // Bội số 100, tỷ trọng 100%: S01 = 500 của K1 bằng đúng 100 lần mức giữa (5); S07 = 900 triệu đồng của K5 hơn 100 lần
    // mức giữa (5 triệu đồng): cả hai vẫn là cao bất thường.
    const chat = { cao: { boiSo: 100, tyTrong: 1, soDonViToiThieu: 5, giaTriToiThieu: 10 }, tangGiam: NGUONG_GOC_6.tangGiam };
    expect((await goiSuaNguong(qt, { dangCo: cao6, nguong: chat })).status).toBe(200);
    expect(await tenCao()).toEqual(haiTen);
    // Giá trị tối thiểu 600 (ô tiền: 600 triệu đồng): 500 của K1 không còn đạt, 900 triệu đồng của K5 vẫn đạt.
    const sauTram = { ...chat, cao: { ...chat.cao, giaTriToiThieu: 600 } };
    expect((await goiSuaNguong(qt, { dangCo: chat, nguong: sauTram })).status).toBe(200);
    expect(await tenCao()).toEqual([DON_VI_K.K5.ten]);
    // Giá trị tối thiểu 1.000: không ô nào còn đạt.
    const toiThieu = { ...chat, cao: { ...chat.cao, giaTriToiThieu: 1000 } };
    expect((await goiSuaNguong(qt, { dangCo: sauTram, nguong: toiThieu })).status).toBe(200);
    expect(await tenCao()).toEqual([]);
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: toiThieu })).status).toBe(200);
    expect(await tenCao()).toEqual(haiTen);
    expect(await w1()).toEqual(w1Goc);
  });

  it('ngưỡng hỏng trong CSDL (chuỗi, null, số âm, số 0, mảng, đối tượng, thiếu dòng): dùng mặc định; trang không hỏng; Quản trị sửa lại được', async () => {
    const qt = b.quanTri.k;
    const HONG: unknown[] = ['10', null, -5, 0, [10], { v: 1 }, true, undefined];
    const KHOA = ['nguong.cao.boi_so', 'nguong.cao.ty_trong', 'nguong.cao.so_don_vi_toi_thieu', 'nguong.cao.gia_tri_toi_thieu', 'nguong.tang_giam.boi_so', 'nguong.tang_giam.gia_tri_toi_thieu'];
    for (const [i, hong] of HONG.entries()) {
      for (const khoa of KHOA) await datNguong(b.bo, khoa, hong);
      expect((await docNguong(qt)).nguong, JSON.stringify(hong)).toEqual(NGUONG_GOC_6);
      if (i % 3 === 0) expect(await tenCao(), JSON.stringify(hong)).toEqual([DON_VI_K.K1.ten, DON_VI_K.K5.ten]);
    }
    // Đang hỏng (thiếu cả sáu dòng): sửa một ngưỡng thì cả sáu dòng được ghi lại đúng.
    const moi = doiMot(NGUONG_GOC_6, 'tangGiam.boiSo', 7) as unknown as NguongCanhBao;
    expect((await goiSuaNguong(qt, { dangCo: NGUONG_GOC_6, nguong: moi })).status).toBe(200);
    const dong = await b.bo.db.cauHinh.findMany({ where: { khoa: { in: KHOA } }, orderBy: { khoa: 'asc' } });
    expect(dong.map((d) => [d.khoa, d.giaTri])).toEqual([
      ['nguong.cao.boi_so', 10],
      ['nguong.cao.gia_tri_toi_thieu', 10],
      ['nguong.cao.so_don_vi_toi_thieu', 5],
      ['nguong.cao.ty_trong', 0.5],
      ['nguong.tang_giam.boi_so', 7],
      ['nguong.tang_giam.gia_tri_toi_thieu', 10],
    ]);
    expect(dong.every((d) => d.capNhatBoiId === b.quanTri.id)).toBe(true);
    expect((await qt.post(`${G}/mac-dinh`, { dangCo: moi })).status).toBe(200);
  });

  it('số dương nằm ngoài khoảng do sửa thẳng CSDL: trang đọc ra đúng số đó, không hỏng, và Quản trị đưa về khoảng hợp lệ được', async () => {
    const qt = b.quanTri.k;
    await datNguong(b.bo, 'nguong.cao.boi_so', 0.5);
    await datNguong(b.bo, 'nguong.cao.ty_trong', 7);
    await datNguong(b.bo, 'nguong.cao.so_don_vi_toi_thieu', 1e300);
    const la = (await docNguong(qt)).nguong;
    expect(la.cao).toMatchObject({ boiSo: 0.5, tyTrong: 7, soDonViToiThieu: 1e300 });
    expect((await bangDonVi(b.thamDinh.k, { kyId: q1 })).dong.length).toBeGreaterThan(0);
    expect((await goiSuaNguong(qt, { dangCo: la, nguong: NGUONG_GOC_6 })).status).toBe(200);
    expect((await docNguong(qt)).nguong).toEqual(NGUONG_GOC_6);
  });
});
