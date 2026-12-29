// Đợt 3, công thức mục 5.3 của đặc tả (ARCHITECTURE.md 18.3.3, 18.8 điểm 7): sáu số tự tính, mẫu số 0, ô "chưa có số liệu"
// tính 0 kèm "tạm tính", quý đầu lấy số liệu nền, số tồn tự chuyển từ quý I tới quý IV, quý chưa mở bị bỏ qua,
// đơn vị chưa có báo cáo quý trước. Phần đầu thử hàm thuần; phần sau đi qua API thật.
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { mucTuTinh } from '@/components/bao-cao/bieu';
import { soDauCua, soDauQuySau, tinhSoTuTinh } from '@/core/bao-cao';
import type { SoDauQuy } from '@/core/bao-cao';
import type { BaoCaoQuy, MaSoTuTinh, SoTuTinh } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import {
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  guiBaoCao,
  guiVaXacNhan,
  huyXacNhanBaoCao,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  moKy,
  traLaiBaoCao,
  veNgayThat,
  xemBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const o = (ma: string, giaTri: number | null) => ({ chiTieu: { ma }, giaTri });
const dau = (thuHoi: number | null, don: number | null): SoDauQuy => ({
  thuHoi: { giaTri: thuHoi, tamTinhVi: [], chuaTinhDuocVi: thuHoi === null ? 'Chưa có số tiền đầu quý (mẫu).' : null },
  don: { giaTri: don, tamTinhVi: [], chuaTinhDuocVi: don === null ? 'Chưa có số đơn đầu quý (mẫu).' : null },
});
const theoMa = (ds: readonly SoTuTinh[]): Record<MaSoTuTinh, SoTuTinh> =>
  Object.fromEntries(ds.map((s) => [s.ma, s])) as Record<MaSoTuTinh, SoTuTinh>;
/** [đầu, cuối, tử/mẫu] của nhóm thu hồi rồi nhóm đơn. */
const gon = (ds: readonly SoTuTinh[]) => {
  const m = theoMa(ds);
  const tl = (s: SoTuTinh) => (s.tyLe ? `${s.tyLe.tu}/${s.tyLe.mau}` : null);
  return {
    thuHoi: [m.THU_HOI_DAU.giaTri, m.THU_HOI_CUOI.giaTri, tl(m.TY_LE_THU_HOI)],
    don: [m.DON_DAU.giaTri, m.DON_CUOI.giaTri, tl(m.TY_LE_DON)],
  };
};

describe('Hàm thuần tinhSoTuTinh: đủ sáu số theo đúng công thức mục 5.3', () => {
  it('trả đúng sáu số, đúng thứ tự, đúng kiểu; tỷ lệ luôn là phân số tử, mẫu', () => {
    const ds = tinhSoTuTinh([o('S07', 500_000), o('S08', 300_000), o('S09', 6), o('S11', 5)], dau(1_200_000, 4));
    expect(ds.map((s) => [s.ma, s.kieu])).toEqual([
      ['THU_HOI_DAU', 'TIEN'],
      ['THU_HOI_CUOI', 'TIEN'],
      ['TY_LE_THU_HOI', 'TY_LE'],
      ['DON_DAU', 'DEM'],
      ['DON_CUOI', 'DEM'],
      ['TY_LE_DON', 'TY_LE'],
    ]);
    // Cuối quý = đầu quý + S07 − S08; tỷ lệ thu hồi = S08 / (đầu quý + S07).
    // Đơn tồn cuối quý = đầu quý + S09 − S11; tỷ lệ giải quyết đơn = S11 / (đầu quý + S09).
    expect(gon(ds)).toEqual({ thuHoi: [1_200_000, 1_400_000, '300000/1700000'], don: [4, 5, '5/10'] });
    for (const s of ds) {
      expect(s.tamTinhVi, s.ma).toEqual([]);
      expect(s.chuaTinhDuocVi, s.ma).toBeNull();
      // Số tiền và số đếm không kèm tỷ lệ; tỷ lệ không kèm giá trị.
      expect(s.kieu === 'TY_LE' ? s.giaTri === null && s.tyLe !== null : s.giaTri !== null && s.tyLe === null, s.ma).toBe(true);
    }
  });

  it('các ô khác (S01..S06, S10, S12, số riêng) không ảnh hưởng tới sáu số; KS2 và TA2 không cộng vào S08', () => {
    const goc = [o('S07', 100), o('S08', 40), o('S09', 3), o('S11', 1)];
    const them = [o('S01', 9), o('S03', 9), o('S10', 2), o('S12', 7), o('KS2', 999_000), o('TA2', 999_000), o('CA1', 5)];
    expect(tinhSoTuTinh([...goc, ...them], dau(0, 0))).toEqual(tinhSoTuTinh(goc, dau(0, 0)));
    expect(gon(tinhSoTuTinh([...goc, ...them], dau(0, 0)))).toEqual({ thuHoi: [0, 60, '40/100'], don: [0, 2, '1/3'] });
  });

  it('số 0 là số thật: đầu quý 0, phát sinh 0 thì cuối quý 0 và mẫu số 0 ("Không phát sinh"), không phải 0%', () => {
    const ds = tinhSoTuTinh([o('S07', 0), o('S08', 0), o('S09', 0), o('S11', 0)], dau(0, 0));
    expect(gon(ds)).toEqual({ thuHoi: [0, 0, '0/0'], don: [0, 0, '0/0'] });
    for (const s of ds) expect(s.tamTinhVi).toEqual([]);
    const hien = mucTuTinh(ds);
    expect(hien.filter((m) => m.khongPhatSinh).map((m) => m.ten)).toEqual(['Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn']);
    // Dòng "Không phát sinh" không mang chuỗi phần trăm nào.
    for (const m of hien.filter((x) => x.khongPhatSinh)) expect(m.tyLe).toBeNull();
    // Mẫu số khác 0 mà tử số 0 thì là 0,0% thật.
    const co = mucTuTinh(tinhSoTuTinh([o('S07', 0), o('S08', 0), o('S09', 4), o('S11', 0)], dau(5_000, 0)));
    expect(co.map((m) => [m.khongPhatSinh, m.tyLe])).toEqual([
      [false, null],
      [false, null],
      [false, '0,0%'],
      [false, null],
      [false, null],
      [false, '0,0%'],
    ]);
  });

  it('ô "chưa có số liệu" (null) được tính là 0 và kết quả mang dấu tạm tính nêu đúng mã ô', () => {
    const ds = theoMa(tinhSoTuTinh([o('S07', null), o('S08', 300), o('S09', 6), o('S11', null)], dau(1_000, 4)));
    expect([ds.THU_HOI_DAU.giaTri, ds.THU_HOI_CUOI.giaTri, ds.TY_LE_THU_HOI.tyLe]).toEqual([1_000, 700, { tu: 300, mau: 1_000 }]);
    expect([ds.DON_DAU.giaTri, ds.DON_CUOI.giaTri, ds.TY_LE_DON.tyLe]).toEqual([4, 10, { tu: 0, mau: 10 }]);
    // Số đầu quý không phụ thuộc ô nào của quý này nên không tạm tính.
    expect([ds.THU_HOI_DAU.tamTinhVi, ds.THU_HOI_CUOI.tamTinhVi, ds.TY_LE_THU_HOI.tamTinhVi]).toEqual([[], ['S07'], ['S07']]);
    expect([ds.DON_DAU.tamTinhVi, ds.DON_CUOI.tamTinhVi, ds.TY_LE_DON.tamTinhVi]).toEqual([[], ['S11'], ['S11']]);
    // Ô không có trong biểu (không gửi lên) cũng coi như chưa có số.
    const thieu = theoMa(tinhSoTuTinh([o('S09', 1)], dau(10, 0)));
    expect(thieu.THU_HOI_CUOI.tamTinhVi).toEqual(['S07', 'S08']);
    expect(thieu.DON_CUOI.tamTinhVi).toEqual(['S11']);
    expect([thieu.THU_HOI_CUOI.giaTri, thieu.DON_CUOI.giaTri]).toEqual([10, 1]);
  });

  it('không có số đầu quý: cả ba số của nhóm đó là "chưa tính được" kèm lý do; nhóm kia vẫn tính', () => {
    const ds = theoMa(tinhSoTuTinh([o('S07', 5), o('S08', 1), o('S09', 6), o('S11', 5)], dau(null, 4)));
    for (const ma of ['THU_HOI_DAU', 'THU_HOI_CUOI', 'TY_LE_THU_HOI'] as const) {
      expect([ds[ma].giaTri, ds[ma].tyLe, ds[ma].chuaTinhDuocVi], ma).toEqual([null, null, 'Chưa có số tiền đầu quý (mẫu).']);
    }
    expect([ds.DON_DAU.giaTri, ds.DON_CUOI.giaTri, ds.TY_LE_DON.tyLe]).toEqual([4, 5, { tu: 5, mau: 10 }]);
    const hien = mucTuTinh(Object.values(ds));
    expect(hien.slice(0, 3).map((m) => [m.giaTri, m.tyLe, m.khongPhatSinh, m.chuaTinhDuocVi])).toEqual(
      Array.from({ length: 3 }, () => [null, null, false, 'Chưa có số tiền đầu quý (mẫu).']),
    );
  });

  it('cuối quý âm vẫn được tính ra số âm (để điều chặn C3 báo), không bị cắt về 0', () => {
    const ds = theoMa(tinhSoTuTinh([o('S07', 0), o('S08', 5_000), o('S09', 2), o('S11', 9)], dau(1_000, 4)));
    expect([ds.THU_HOI_CUOI.giaTri, ds.DON_CUOI.giaTri]).toEqual([-4_000, -3]);
  });

  it('số cuối quý thành số đầu quý sau; dấu tạm tính đi theo và ghi rõ là ô của quý nào', () => {
    const q1 = tinhSoTuTinh([o('S07', null), o('S08', 200), o('S09', 6), o('S11', 5)], dau(1_000, 4));
    const sang = soDauQuySau(q1, 'quý I/2027');
    expect(sang.thuHoi).toEqual({ giaTri: 800, tamTinhVi: ['S07 của quý I/2027'], chuaTinhDuocVi: null });
    expect(sang.don).toEqual({ giaTri: 5, tamTinhVi: [], chuaTinhDuocVi: null });
    const q2 = theoMa(tinhSoTuTinh([o('S07', 100), o('S08', null), o('S09', 0), o('S11', 0)], sang));
    expect(q2.THU_HOI_DAU).toMatchObject({ giaTri: 800, tamTinhVi: ['S07 của quý I/2027'] });
    expect(q2.THU_HOI_CUOI).toMatchObject({ giaTri: 900, tamTinhVi: ['S07 của quý I/2027', 'S08'] });
    // Chuyển tiếp lần nữa không gắn thêm tên quý vào mã đã có tên quý.
    expect(soDauQuySau(Object.values(q2), 'quý II/2027').thuHoi.tamTinhVi).toEqual(['S07 của quý I/2027', 'S08 của quý II/2027']);
    // Trình duyệt tính lại từ số đầu quý máy chủ trả: cùng kết quả.
    expect(tinhSoTuTinh([o('S07', 100), o('S08', null), o('S09', 0), o('S11', 0)], soDauCua(Object.values(q2)))).toEqual(Object.values(q2));
  });

  it('tỷ lệ hiển thị một chữ số thập phân, dấu phẩy; làm tròn như nhau ở mọi nơi', () => {
    const tyLe = (tu: number, mau: number) =>
      mucTuTinh([{ ma: 'TY_LE_DON', kieu: 'TY_LE', giaTri: null, tyLe: { tu, mau }, tamTinhVi: [], chuaTinhDuocVi: null }])[0]!.tyLe;
    const BANG: [number, number, string][] = [
      [1, 3, '33,3%'],
      [2, 3, '66,7%'],
      [1, 8, '12,5%'],
      [306, 1000, '30,6%'],
      [1, 1, '100,0%'],
      [0, 7, '0,0%'],
      [1, 2000, '0,1%'],
      [1, 2001, '0,0%'],
      [300_000, 1_700_000, '17,6%'],
    ];
    for (const [tu, mau, chu] of BANG) expect(tyLe(tu, mau), `${tu}/${mau}`).toBe(chu);
  });
});

// ---------- Qua API thật ----------

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let qt: Khach;
let td: Khach;
let a: Khach;
let soDv = 0;

async function donViMoi(them: Parameters<typeof taoDonViCoTaiKhoan>[3] = {}) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu công thức ${n}`, `dux_ct${n}`, them);
  return { tk, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) };
}

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  a = await vao(bo.app, danCu.donViA.tenDangNhap, danCu.donViA.matKhau);
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Số tồn tự chuyển qua các quý (đặc tả mục 15, đợt 3): quý I lấy số liệu nền, quý sau lấy số cuối quý trước', () => {
  it('chuỗi quý I, II, (quý III chưa mở bị bỏ qua), quý IV: số đầu quý luôn bằng số cuối của quý liền trước đã mở', async () => {
    // Số liệu nền đã xác nhận: còn phải thu hồi 1.200 triệu đồng (1.200.000 nghìn), đơn tồn 4.
    await datNenDaXacNhan(bo, ky, danCu.donViA.donViId!, { thuHoiNghin: 1_200_000, donTon: 4 });

    // Quý I/2027.
    datNgayNghiepVu('2027-04-05');
    doi(await moKy(qt, ky.quy[1]));
    let d = await layBaoCao(a, ky.quy[1]);
    // Chưa nhập gì: số đầu quý đã có (từ số liệu nền), số cuối quý tạm tính vì bốn ô chưa có số.
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [1_200_000, 1_200_000, '0/1200000'], don: [4, 4, '0/4'] });
    expect(theoMa(d.soTuTinh).THU_HOI_CUOI.tamTinhVi).toEqual(['S07', 'S08']);
    expect(d.soLieu.every((s) => s.quyTruoc === null)).toBe(true);
    const q1 = await guiVaXacNhan(a, td, ky.quy[1], { so: { S07: 500_000, S08: 300_000, S09: 6, S11: 5 }, ngayKy: '2027-04-02' });
    expect(gon(q1.soTuTinh)).toEqual({ thuHoi: [1_200_000, 1_400_000, '300000/1700000'], don: [4, 5, '5/10'] });
    expect(q1.soTuTinh.every((s) => s.tamTinhVi.length === 0 && s.chuaTinhDuocVi === null)).toBe(true);

    // Quý II/2027: số đầu = số cuối quý I; cột "quý trước" của từng ô là số quý I.
    datNgayNghiepVu('2027-07-05');
    doi(await moKy(qt, ky.quy[2]));
    d = await layBaoCao(a, ky.quy[2]);
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [1_400_000, 1_400_000, '0/1400000'], don: [5, 5, '0/5'] });
    const truoc = Object.fromEntries(d.soLieu.map((s) => [s.chiTieu.ma, s.quyTruoc]));
    expect([truoc.S07, truoc.S08, truoc.S09, truoc.S11, truoc.S01]).toEqual([500_000, 300_000, 6, 5, 0]);
    // S07 "chưa có số liệu": tính 0, tạm tính; S08 = 1.400 triệu: cuối quý 0, tỷ lệ 100%.
    const lyDo = 'Chờ cơ quan thi hành án đối chiếu (mẫu).';
    d = doi<BaoCaoQuy>(await luuBaoCao(a, ky.quy[2], { so: { S07: { lyDo }, S08: 1_400_000, S09: 0, S11: 5 } }));
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [1_400_000, 0, '1400000/1400000'], don: [5, 0, '5/5'] });
    expect(theoMa(d.soTuTinh).THU_HOI_CUOI.tamTinhVi).toEqual(['S07']);
    expect(theoMa(d.soTuTinh).TY_LE_THU_HOI.tamTinhVi).toEqual(['S07']);
    expect(theoMa(d.soTuTinh).DON_CUOI.tamTinhVi).toEqual([]);
    const s07 = d.soLieu.find((s) => s.chiTieu.ma === 'S07')!;
    expect([s07.giaTri, s07.chuaCoSoLieu, s07.lyDoTrong]).toEqual([null, true, lyDo]);
    // Gửi được dù còn ô "chưa có số liệu" có lý do (đặc tả mục 9 điều 4), rồi Phòng 2 xác nhận.
    const q2 = await guiVaXacNhan(a, td, ky.quy[2], { so: { S07: { lyDo }, S08: 1_400_000, S09: 0, S11: 5 }, ngayKy: '2027-07-02' });
    expect(q2.trangThai).toBe('DA_XAC_NHAN');
    expect(gon(q2.soTuTinh)).toEqual({ thuHoi: [1_400_000, 0, '1400000/1400000'], don: [5, 0, '5/5'] });

    // Quý III KHÔNG mở. Mở thẳng quý IV: "quý liền trước" là quý II (quý chưa mở bị bỏ qua).
    datNgayNghiepVu('2028-01-05');
    doi(await moKy(qt, ky.quy[4]));
    d = await layBaoCao(a, ky.quy[4]);
    // Đầu quý IV = cuối quý II = 0 và 0. Dấu tạm tính của S07 quý II đi theo, ghi rõ tên quý.
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [0, 0, '0/0'], don: [0, 0, '0/0'] });
    expect(theoMa(d.soTuTinh).THU_HOI_DAU.tamTinhVi).toEqual(['S07 của quý II/2027']);
    expect(theoMa(d.soTuTinh).DON_DAU.tamTinhVi).toEqual([]);
    expect(d.soLieu.find((s) => s.chiTieu.ma === 'S08')!.quyTruoc).toBe(1_400_000);
    expect(d.soLieu.find((s) => s.chiTieu.ma === 'S07')!.quyTruoc).toBeNull();
    expect(d.chuaGuiDuocVi).toEqual([]);
    // Điền 0 hết: mẫu số 0 ở cả hai tỷ lệ ("Không phát sinh"), không phải 0%.
    d = await dienDu(a, ky.quy[4], { ngayKy: '2028-01-03' });
    const hien = mucTuTinh(d.soTuTinh);
    expect(hien.filter((m) => m.khongPhatSinh).map((m) => m.ten)).toEqual(['Tỷ lệ thu hồi', 'Tỷ lệ giải quyết đơn']);
    expect(d.kiemTra.loi).toEqual([]);

    // Nay mới mở quý III: quý IV lập tức lấy quý III làm quý liền trước; đơn vị chưa có báo cáo quý III nên chưa tính được.
    doi(await moKy(qt, ky.quy[3]));
    d = await layBaoCao(a, ky.quy[4]);
    for (const s of d.soTuTinh) expect([s.giaTri, s.tyLe, s.chuaTinhDuocVi], s.ma).toEqual([null, null, 'Đơn vị chưa có báo cáo quý III/2027.']);
    expect(d.chuaGuiDuocVi.map((c) => c.ma)).toEqual(['QUY_TRUOC']);
    expect(d.chuaGuiDuocVi[0]!.thongBao).toBe('Chưa gửi được vì báo cáo quý III/2027 của đơn vị chưa được xác nhận.');
    const res = await guiBaoCao(a, ky.quy[4]);
    expect(res.status).toBe(422);
    // Quý III dùng số cuối quý II làm số đầu.
    expect(gon((await layBaoCao(a, ky.quy[3])).soTuTinh).don).toEqual([0, 0, '0/0']);
  });

  it('số tự tính không lưu: sửa quý trước (sau khi Phòng 2 hủy xác nhận và trả lại) thì quý sau tự đổi theo', async () => {
    const { tk, k } = await donViMoi();
    await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: 10_000, donTon: 10 });
    datNgayNghiepVu('2027-07-05');
    const q1 = await guiVaXacNhan(k, td, ky.quy[1], { so: { S07: 5_000, S08: 0, S09: 5, S11: 0 }, ngayKy: '2027-04-02' });
    expect(gon((await layBaoCao(k, ky.quy[2])).soTuTinh)).toEqual({ thuHoi: [15_000, 15_000, '0/15000'], don: [15, 15, '0/15'] });
    // Không cột nào trong CSDL chứa sáu số tự tính.
    const cot = await bo.db.$queryRawUnsafe<{ name: string }[]>(`SELECT name FROM pragma_table_info('bao_cao_ky')`);
    expect(cot.map((c) => c.name).filter((c) => /dau|cuoi|tyLe|ty_le|ton/i.test(c))).toEqual([]);

    const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(td, q1.id!, q1.phienBan));
    doi(await traLaiBaoCao(td, huy.id!, huy.phienBan));
    doi(await luuBaoCao(k, ky.quy[1], { so: { S08: 5_000, S11: 5 } }));
    // Quý II đổi theo ngay; đơn vị và Phòng 2 thấy cùng một số.
    const mongDoi = { thuHoi: [10_000, 10_000, '0/10000'], don: [10, 10, '0/10'] };
    expect(gon((await layBaoCao(k, ky.quy[2])).soTuTinh)).toEqual(mongDoi);
    expect(gon((await xemBaoCao(td, tk.donViId!, ky.quy[2])).soTuTinh)).toEqual(mongDoi);
  });

  it('đơn vị chưa có báo cáo quý trước: số tự tính là "chưa tính được" kèm lý do, và không gửi được', async () => {
    const { tk, k } = await donViMoi();
    await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: 7_000, donTon: 2 });
    datNgayNghiepVu('2027-07-05');
    let d = await layBaoCao(k, ky.quy[2]);
    for (const s of d.soTuTinh) expect([s.giaTri, s.tyLe, s.chuaTinhDuocVi], s.ma).toEqual([null, null, 'Đơn vị chưa có báo cáo quý I/2027.']);
    expect(d.chuaGuiDuocVi).toEqual([{ ma: 'QUY_TRUOC', thongBao: 'Chưa gửi được vì báo cáo quý I/2027 của đơn vị chưa được xác nhận.' }]);
    // Có báo cáo quý I nhưng mới ở dạng nháp: số đầu quý II đã tính được (theo nháp), nhưng vẫn chưa gửi được.
    doi(await luuBaoCao(k, ky.quy[1], { so: { S07: 1_000, S08: 0, S09: 0, S11: 1 } }));
    d = await dienDu(k, ky.quy[2], { ngayKy: '2027-07-02' });
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [8_000, 8_000, '0/8000'], don: [1, 1, '0/1'] });
    expect(d.kiemTra.loi).toEqual([]);
    expect(d.chuaGuiDuocVi.map((c) => c.ma)).toEqual(['QUY_TRUOC']);
    expect((await guiBaoCao(k, ky.quy[2])).status).toBe(422);
    expect((await layBaoCao(k, ky.quy[2])).trangThai).toBe('NHAP');
  });

  it('số liệu nền chưa có số (đơn vị chưa khai): quý I "chưa tính được"; số liệu nền chưa xác nhận thì soạn được nhưng không gửi được', async () => {
    const { tk, k } = await donViMoi();
    datNgayNghiepVu('2027-04-05');
    let d = await layBaoCao(k, ky.quy[1]);
    const m = theoMa(d.soTuTinh);
    expect(m.THU_HOI_DAU.chuaTinhDuocVi).toBe('Số liệu nền của đơn vị chưa có số tiền còn phải thu hồi.');
    expect(m.DON_DAU.chuaTinhDuocVi).toBe('Số liệu nền của đơn vị chưa có số đơn còn tồn.');
    expect(d.soTuTinh.every((s) => s.giaTri === null && s.tyLe === null)).toBe(true);
    // Số liệu nền mới ở trạng thái đã gửi (chưa xác nhận): số đầu quý có, soạn và lưu được, gửi thì bị từ chối.
    await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: 2_500, donTon: 0 }, 'DA_GUI');
    d = await dienDu(k, ky.quy[1], { so: { S07: 500, S08: 1_000 }, ngayKy: '2027-04-02' });
    expect(gon(d.soTuTinh)).toEqual({ thuHoi: [2_500, 2_000, '1000/3000'], don: [0, 0, '0/0'] });
    expect(d.kiemTra.loi).toEqual([]);
    expect(d.chuaGuiDuocVi).toEqual([{ ma: 'SO_LIEU_NEN', thongBao: 'Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.' }]);
    const res = await guiBaoCao(k, ky.quy[1]);
    expect(res.status).toBe(422);
    expect(res.body.error.code).toBe('KIEM_TRA_KHONG_DAT');
    expect(res.body.error.message).toBe('Chưa gửi được vì số liệu nền của đơn vị chưa được xác nhận.');
    // Xác nhận số liệu nền xong thì gửi được.
    await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: 2_500, donTon: 0 });
    expect(doi<BaoCaoQuy>(await guiBaoCao(k, ky.quy[1])).trangThai).toBe('DA_GUI');
  });

  it('đơn vị không nhập số (nhóm UBND): không có ô số, không có số tự tính, vẫn lập và gửi được báo cáo', async () => {
    const { tk, k } = await donViMoi({ mucViecRieng: 'IV.3', loai: 'CO_QUAN_RIENG' });
    await datNenDaXacNhan(bo, ky, tk.donViId!, { thuHoiNghin: null, donTon: null });
    datNgayNghiepVu('2027-04-05');
    const d = await layBaoCao(k, ky.quy[1]);
    expect([d.nhapSo, d.soLieu, d.soTuTinh]).toEqual([false, [], []]);
    expect(d.ketQuaViec.length).toBeGreaterThan(0);
    // Gửi ô số nào lên cũng bị từ chối: biểu của đơn vị không có ô đó.
    const than = { phienBan: 0, soLieu: [{ ma: 'S01', giaTri: 1, chuaCoSoLieu: false, lyDoTrong: null }], ketQuaViec: [], soBaoCao: null, ngayKy: null, khoKhan: null, deXuat: null, nguoiLapHoTen: null, nguoiLapSdt: null };
    const res = await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: than });
    expect(res.status).toBe(400);
    const gui = await guiVaXacNhan(k, td, ky.quy[1], { ngayKy: '2027-04-02' });
    expect([gui.trangThai, gui.soTuTinh]).toEqual(['DA_XAC_NHAN', []]);
  });
});
