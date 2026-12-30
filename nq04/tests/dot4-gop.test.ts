// Đợt 4: đếm toàn tỉnh, cảnh báo có thể trùng, gộp, hủy gộp, giữ riêng (ARCHITECTURE.md mục 19.3.6 đến 19.3.8, 19.8 điểm 4, 6;
// đặc tả mục 7, điều kiện đạt của đợt 4 ở mục 15).
// Điều phải giữ: dự án nằm trên nhiều xã chỉ tính một lần trong tổng của tỉnh; gộp không mất lịch sử, không xóa hay đổi
// dòng nào ngoài các trường nêu ở 19.3.8; hủy gộp trả đúng địa bàn; không xếp hạng.
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { CapCoTheTrung, KetQuaLuuTaiSan, TaiSanChiTiet, TaiSanChiTietBan, TrangTaiSan } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import { taoDonVi } from './helpers/du-lieu';
import {
  boGiuRieng,
  boMuc,
  chupDot4,
  demToanTinh,
  dongMuc,
  dsToanTinh,
  dungDanCu4,
  giuRieng,
  GOC,
  gop,
  huyGop,
  layMuc,
  suaMuc,
  taoDonViThu,
  taoMucOk,
  thanSua,
  themTepMuc,
  themVanBanMuc,
  xemMuc,
  xuatDanhMuc,
} from './helpers/dot-4';
import type { DanCu4, DonViThu } from './helpers/dot-4';
import { cauLoi, maLoi } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_DA_DOI = 'Dữ liệu đã thay đổi ở nơi khác. Tải lại trang rồi làm lại.';
const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];

type Dong = Record<string, unknown>;
type Chup = Record<string, Dong[]>;
/** Các cột khác nhau giữa hai dòng. */
const cotKhac = (a: Dong, b: Dong): string[] => Object.keys({ ...a, ...b }).filter((k) => JSON.stringify(a[k]) !== JSON.stringify(b[k])).sort();
const theoId = (ds: Dong[]): Map<unknown, Dong> => new Map(ds.map((d) => [d.id, d]));
/** Cột JSON đọc thô có thể là chuỗi hoặc đã là đối tượng, tùy trình điều khiển. */
const docJson = (v: unknown): unknown => (typeof v === 'string' ? JSON.parse(v) : v);
const khoaDiaBan = (ds: Dong[]): string[] => ds.map((d) => `${String(d.mucTaiSanId)}:${String(d.diaBanId)}`).sort();

let bo: BoThu;
let dc: DanCu4;
let td: Khach;
let stt = 0;
const xaMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Xã Mẫu G${++stt}`, `dux_g${stt}`);
const soMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Sở Mẫu G${++stt}`, `so_g${stt}`, 'SO_NGANH');
const diaBanCua = async (k: Khach, id: number): Promise<number[]> => (await xemMuc(k, id)).diaBan.map((d) => d.id).sort((a, b) => a - b);
const tang = (ds: number[]): number[] => [...ds].sort((a, b) => a - b);
const capTrung = async (): Promise<[number, number][]> =>
  ((await td.get('/api/tai-san/co-the-trung?pageSize=100')).body as { data: CapCoTheTrung[] }).data.map((c) => tang([c.a.id, c.b.id]) as [number, number]);
const coCap = async (x: number, y: number): Promise<boolean> => (await capTrung()).some(([a, b]) => a === Math.min(x, y) && b === Math.max(x, y));

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  td = dc.thamDinh.k;
});
afterAll(async () => {
  await bo.dong();
});

describe('đếm toàn tỉnh (mục 19.3.6, điều kiện đạt của đặc tả)', () => {
  it('dự án nằm trên hai xã chỉ tính một lần trong tổng của tỉnh: số đếm, danh sách và tệp xuất khớp nhau; thêm địa bàn không làm đổi tổng', async () => {
    const [a, b, c] = [dc.xaA, dc.xaB, dc.xaC];
    const truoc = await demToanTinh(td);
    expect([truoc.duAn.dem.tong, truoc.nhaDat.dem.tong]).toEqual([0, 0]);
    const haiXa = await taoMucOk(dc.soS.k, { loai: 'DU_AN', ten: 'Đường liên xã Mẫu AB', diaBanIds: [a.donViId, b.donViId] });
    const cuaA = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Chợ Mẫu của A', phuongAn: 'DIEU_CHUYEN', hanXuLy: '2020-01-01' });
    const cuaB = await taoMucOk(b.k, { ten: 'Trụ sở cũ Mẫu của B' });

    const d = await demToanTinh(td);
    expect(d.duAn.dem).toEqual({ tong: 2, chuaCoPhuongAn: 1, daCoPhuongAn: 1, daXuLyXong: 0, quaHan: 1 });
    expect(d.nhaDat.dem).toEqual({ tong: 1, chuaCoPhuongAn: 1, daCoPhuongAn: 0, daXuLyXong: 0, quaHan: 0 });

    // Xem theo xã, phường: mục hai xã có một dòng ở mỗi xã; số của từng xã đếm mục có địa bàn đó.
    const theoXa = await dsToanTinh(td, 'xemTheo=dia-ban');
    expect(theoXa.data.map((x) => [x.nhomId, x.muc.id])).toEqual([
      [a.donViId, haiXa.id],
      [a.donViId, cuaA.id],
      [b.donViId, cuaB.id],
      [b.donViId, haiXa.id],
    ]);
    expect(theoXa.meta).toMatchObject({ total: 4, soMuc: 3 });
    expect(theoXa.nhom.map((n) => [n.id, n.duAn.tong, n.nhaDat.tong])).toEqual([
      [a.donViId, 2, 0],
      [b.donViId, 1, 1],
    ]);
    // Cộng các xã ra 3 dự án, nhưng tổng của tỉnh là 2: tổng của tỉnh không bao giờ là tổng các xã.
    expect(theoXa.nhom.reduce((n, x) => n + x.duAn.tong, 0)).toBe(3);
    expect(d.duAn.dem.tong).toBe(2);

    // Xem theo đơn vị phải xử lý: mỗi mục ở đúng một đơn vị.
    const theoDonVi = await dsToanTinh(td, 'xemTheo=don-vi');
    expect(tang(theoDonVi.data.map((x) => x.muc.id))).toEqual(tang([haiXa.id, cuaA.id, cuaB.id]));
    expect(theoDonVi.meta).toMatchObject({ total: 3, soMuc: 3 });
    expect(theoDonVi.nhom.reduce((n, x) => n + x.duAn.tong, 0)).toBe(2);

    // Lọc một xã: chỉ các dòng của xã đó; mục hai xã vẫn là một mục.
    const chiB = await dsToanTinh(td, `diaBanId=${b.donViId}`);
    expect(chiB.data.map((x) => [x.nhomId, x.muc.id])).toEqual([
      [b.donViId, cuaB.id],
      [b.donViId, haiXa.id],
    ]);
    expect(chiB.meta).toMatchObject({ total: 2, soMuc: 2 });

    // Tệp xuất: mỗi mục đúng một dòng, địa bàn ghép bằng dấu chấm phẩy; số dòng bằng tổng của tỉnh.
    const { dong } = await xuatDanhMuc(td);
    expect(dong[0]![0]).toBe('Mã');
    const than = dong.slice(1);
    expect(than).toHaveLength(d.duAn.dem.tong + d.nhaDat.dem.tong);
    expect(than.filter((x) => x[0] === haiXa.ma)).toEqual([
      [haiXa.ma, 'Dự án, công trình tồn đọng', 'Đường liên xã Mẫu AB', 'Xã Mẫu A; Xã Mẫu B', 'Sở Mẫu S', 'Bỏ trống từ khi chuyển trụ sở (mẫu).', 'Chưa có phương án', null, null, 'Chưa có phương án', null],
    ]);
    expect(than.find((x) => x[0] === cuaA.ma)!.slice(6)).toEqual(['Điều chuyển', '01/01/2020', null, 'Đã có phương án', 'Có']);

    // Dự án có thêm địa bàn thứ ba: tổng của tỉnh không đổi, chỉ thêm một dòng ở xã mới.
    doi(await suaMuc(dc.soS.k, haiXa.id, { diaBanIds: [a.donViId, b.donViId, c.donViId] }));
    const sau = await demToanTinh(td);
    expect([sau.duAn.dem, sau.nhaDat.dem]).toEqual([d.duAn.dem, d.nhaDat.dem]);
    const theoXaSau = await dsToanTinh(td);
    expect(theoXaSau.meta).toMatchObject({ total: 5, soMuc: 3 });
    expect((await xuatDanhMuc(td)).dong.slice(1)).toHaveLength(3);

    // Phân trang: số của nhóm tính trên mọi dòng đúng bộ lọc, không chỉ trang đang xem.
    const trang2 = await dsToanTinh(td, 'page=2&pageSize=1');
    expect(trang2.data.map((x) => [x.nhomId, x.muc.id])).toEqual([[a.donViId, cuaA.id]]);
    expect(trang2.nhom.map((n) => [n.id, n.duAn.tong])).toEqual([[a.donViId, 2]]);
    expect(trang2.meta).toMatchObject({ page: 2, pageSize: 1, total: 5, soMuc: 3 });
    // Mục đã bỏ ra khỏi mọi số.
    doi(await boMuc(a.k, cuaA.id));
    expect((await demToanTinh(td)).duAn.dem).toEqual({ tong: 1, chuaCoPhuongAn: 1, daCoPhuongAn: 0, daXuLyXong: 0, quaHan: 0 });
  });
});

describe('gộp và hủy gộp (mục 19.3.8, 19.8 điểm 4)', () => {
  it('gộp hai mục: không dòng nào bị xóa; ngoài các trường nêu ở 19.3.8 không cột nào của hai mục đổi; lịch sử, minh chứng, tệp còn nguyên; hủy gộp trả lại đúng địa bàn', async () => {
    const a = await xaMoi();
    const s = await soMoi();
    // Mục giữ lại (của xã A), có sửa, có minh chứng văn bản.
    const giu0 = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Nhà máy nước Mẫu G' });
    doi(await suaMuc(a.k, giu0.id, { phuongAn: 'KHAC', phuongAnKhac: 'Kêu gọi đầu tư (mẫu)', hanXuLy: '2027-09-30' }));
    doi(await themVanBanMuc(a.k, giu0.id), 201);
    // Mục sẽ bị gộp (của sở S, nằm trên xã A và xã C), có tệp PDF, đã xử lý xong.
    const gop0 = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Nhà máy nước Mẫu G (giai đoạn 1)', phuongAn: 'DIEU_CHUYEN', hanXuLy: '2026-12-31', diaBanIds: [a.donViId, dc.xaC.donViId] });
    doi(await themTepMuc(s.k, gop0.id));
    doi(await suaMuc(s.k, gop0.id, { ngayXuLyXong: '2026-06-30' }));
    // Một mục thứ ba không liên quan, để chắc lệnh không đụng mục ngoài cặp.
    const ngoai = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Bãi rác Mẫu G', diaBanIds: [dc.xaB.donViId] });
    expect(await coCap(giu0.id, gop0.id)).toBe(true);

    const demTruoc = await demToanTinh(td);
    const truoc: Chup = await chupDot4(bo);
    const lsGopTruoc = (await xemMuc(td, gop0.id)).lichSu;
    const lsGiuTruoc = (await xemMuc(td, giu0.id)).lichSu;
    expect(lsGopTruoc.map((l) => l.hanhDong)).toEqual(['DOI_TINH_TRANG', 'SUA', 'TAO']);

    const ket = doi<TaiSanChiTietBan>(await gop(td, giu0.id, gop0.id));
    const sau: Chup = await chupDot4(bo);

    // 1. muc_tai_san: không dòng nào mất hay thêm; mục bị gộp chỉ đổi ba cột gộp; mục giữ lại chỉ đổi ghi chép địa bàn thêm.
    const [mTruoc, mSau] = [theoId(truoc.muc_tai_san!), theoId(sau.muc_tai_san!)];
    expect([...mSau.keys()]).toEqual([...mTruoc.keys()]);
    for (const [id, dongTruoc] of mTruoc) {
      const khac = cotKhac(dongTruoc, mSau.get(id)!);
      if (id === gop0.id) expect(khac).toEqual(['capNhatLuc', 'gopBoiId', 'gopLuc', 'gopVaoId', 'phienBan']);
      else if (id === giu0.id) expect(khac).toEqual(['capNhatLuc', 'diaBanThemKhiGop', 'phienBan']);
      else expect(khac, `mục ${String(id)} không thuộc cặp gộp`).toEqual([]);
    }
    expect(mSau.get(gop0.id)).toMatchObject({ gopVaoId: giu0.id, gopBoiId: dc.thamDinh.id, phienBan: Number(mTruoc.get(gop0.id)!.phienBan) + 1 });
    expect(docJson(mSau.get(giu0.id)!.diaBanThemKhiGop)).toEqual({ [gop0.id]: [dc.xaC.donViId] });
    // 2. Địa bàn: mọi dòng cũ còn; thêm đúng một dòng (mục giữ lại, xã C) = hợp của hai mục.
    const [dbTruoc, dbSau] = [khoaDiaBan(truoc.muc_tai_san_dia_ban!), khoaDiaBan(sau.muc_tai_san_dia_ban!)];
    expect(dbSau.filter((x) => !dbTruoc.includes(x))).toEqual([`${giu0.id}:${dc.xaC.donViId}`]);
    expect(dbTruoc.filter((x) => !dbSau.includes(x))).toEqual([]);
    // 3. Lịch sử: mọi dòng cũ y nguyên; thêm đúng hai dòng GOP, mỗi mục một dòng, có mục liên quan, ngày, người.
    const [lsTruoc, lsSau] = [theoId(truoc.lich_su_tai_san!), theoId(sau.lich_su_tai_san!)];
    for (const [id, d] of lsTruoc) expect(lsSau.get(id)).toEqual(d);
    const moi = [...lsSau.values()].filter((d) => !lsTruoc.has(d.id));
    expect(moi.map((d) => [d.mucTaiSanId, d.hanhDong, d.lienQuanId, d.taiKhoanId, d.tenNguoiLuc, d.ghiChu])).toEqual([
      [giu0.id, 'GOP', gop0.id, dc.thamDinh.id, 'Cán bộ Phòng 2 (mẫu)', null],
      [gop0.id, 'GOP', giu0.id, dc.thamDinh.id, 'Cán bộ Phòng 2 (mẫu)', null],
    ]);
    expect(moi.every((d) => typeof d.luc === 'string' || typeof d.luc === 'number')).toBe(true);
    // 4. Minh chứng, tệp, giữ riêng, "không có": không đổi gì.
    for (const bang of ['minh_chung', 'tep', 'cap_giu_rieng', 'khai_khong_co']) expect(sau[bang], bang).toEqual(truoc[bang]);

    // Kết quả trả về: mục giữ lại có khối "Mục đã gộp vào đây" đủ nội dung, minh chứng và toàn bộ lịch sử của mục kia.
    expect(ket.id).toBe(giu0.id);
    expect(ket.diaBan.map((x) => x.id).sort()).toEqual([a.donViId, dc.xaC.donViId].sort());
    expect(ket.mucDaGop).toHaveLength(1);
    const trong = ket.mucDaGop[0]!;
    expect(trong).toMatchObject({ id: gop0.id, ma: gop0.ma, ten: 'Nhà máy nước Mẫu G (giai đoạn 1)', hienTrang: gop0.hienTrang, tinhTrang: 'DA_XU_LY_XONG', ngayXuLyXong: '2026-06-30', daGop: true, gopVaoId: giu0.id, gopVaoMa: giu0.ma });
    expect(trong.donVi.id).toBe(s.donViId);
    expect(trong.minhChung.map((m) => m.loai)).toEqual(['TEP']);
    expect(trong.lichSu.slice(1)).toEqual(lsGopTruoc);
    expect(trong.lichSu[0]).toMatchObject({ hanhDong: 'GOP', lienQuanId: giu0.id, lienQuanMa: giu0.ma });
    expect(ket.lichSu.slice(1)).toEqual(lsGiuTruoc);
    // Mục bị gộp ra khỏi số đếm, danh sách, tệp xuất, cảnh báo trùng; vẫn mở được và lọc được.
    const demSau = await demToanTinh(td);
    expect(demSau.duAn.dem.tong).toBe(demTruoc.duAn.dem.tong - 1);
    expect(demSau.duAn.dem.daXuLyXong).toBe(demTruoc.duAn.dem.daXuLyXong - 1);
    expect((await dsToanTinh(td, `donViId=${s.donViId}`)).data.map((x) => x.muc.id)).toEqual([ngoai.id]);
    expect((await dsToanTinh(td, `donViId=${s.donViId}&trangThaiMuc=da-gop&xemTheo=don-vi`)).data.map((x) => x.muc.id)).toEqual([gop0.id]);
    expect((await xuatDanhMuc(td, `donViId=${s.donViId}`)).dong.slice(1).map((x) => x[0])).toEqual([ngoai.ma]);
    expect(await coCap(giu0.id, gop0.id)).toBe(false);
    // Tệp của mục bị gộp vẫn mở được.
    const tepId = trong.minhChung[0]!.tep!.id;
    expect((await td.get(`/api/tep/${tepId}`, { nhiPhan: true })).status).toBe(200);
    expect((await s.k.get(`/api/tep/${tepId}`, { nhiPhan: true })).status).toBe(200);

    // Hủy gộp: lý do bắt buộc.
    const pb = (await xemMuc(td, gop0.id)).phienBan;
    for (const lyDo of ['', '   ', 'm'.repeat(501), null, 7]) expect((await huyGop(td, gop0.id, lyDo, pb)).status, String(lyDo).slice(0, 10)).toBe(400);
    expect(await chupDot4(bo)).toEqual(sau);
    const huy = doi<TaiSanChiTietBan>(await huyGop(td, gop0.id, 'Hai giai đoạn khác nhau (mẫu).'));
    expect([huy.id, huy.daGop, huy.gopVaoId, huy.gopVaoMa]).toEqual([gop0.id, false, null, null]);
    const cuoi: Chup = await chupDot4(bo);
    // Sau hủy gộp so với TRƯỚC khi gộp: mọi cột nội dung y nguyên; chỉ phienBan (+2), capNhatLuc và ghi chép địa bàn thêm (rỗng) khác.
    const mCuoi = theoId(cuoi.muc_tai_san!);
    expect([...mCuoi.keys()]).toEqual([...mTruoc.keys()]);
    for (const [id, dongTruoc] of mTruoc) {
      const khac = cotKhac(dongTruoc, mCuoi.get(id)!);
      if (id === gop0.id) expect(khac).toEqual(['capNhatLuc', 'phienBan']);
      else if (id === giu0.id) expect(khac.filter((k) => k !== 'diaBanThemKhiGop')).toEqual(['capNhatLuc', 'phienBan']);
      else expect(khac).toEqual([]);
    }
    expect(Number(mCuoi.get(gop0.id)!.phienBan)).toBe(Number(mTruoc.get(gop0.id)!.phienBan) + 2);
    expect([null, {}]).toContainEqual(docJson(mCuoi.get(giu0.id)!.diaBanThemKhiGop));
    // Địa bàn trở lại đúng như trước khi gộp, từng dòng.
    expect(khoaDiaBan(cuoi.muc_tai_san_dia_ban!)).toEqual(dbTruoc);
    // Lịch sử: không dòng nào mất; thêm hai dòng HUY_GOP có lý do.
    const lsCuoi = theoId(cuoi.lich_su_tai_san!);
    for (const [id, d] of lsSau) expect(lsCuoi.get(id)).toEqual(d);
    const huyMoi = [...lsCuoi.values()].filter((d) => !lsSau.has(d.id));
    expect(huyMoi.map((d) => [d.mucTaiSanId, d.hanhDong, d.lienQuanId, d.ghiChu])).toEqual([
      [giu0.id, 'HUY_GOP', gop0.id, 'Hai giai đoạn khác nhau (mẫu).'],
      [gop0.id, 'HUY_GOP', giu0.id, 'Hai giai đoạn khác nhau (mẫu).'],
    ]);
    for (const bang of ['minh_chung', 'tep', 'cap_giu_rieng', 'khai_khong_co']) expect(cuoi[bang], bang).toEqual(truoc[bang]);
    // Số đếm và cảnh báo trùng trở lại như trước.
    expect((await demToanTinh(td)).duAn.dem).toEqual(demTruoc.duAn.dem);
    expect(await coCap(giu0.id, gop0.id)).toBe(true);
    // Đơn vị lại sửa được mục của mình.
    expect((await suaMuc(s.k, gop0.id, { hienTrang: 'Sửa sau khi hủy gộp (mẫu).' })).status).toBe(200);
    expect(loi(await huyGop(td, gop0.id))).toEqual([409, 'INVALID_STATE', 'Mục này chưa gộp vào mục nào.']);
  });

  it('hủy gộp khi nhiều mục cùng gộp vào một mục: chỉ bỏ địa bàn không mục nào khác còn cần, thứ tự hủy nào cũng về đúng địa bàn gốc', async () => {
    const [a, b, c] = [dc.xaA.donViId, dc.xaB.donViId, dc.xaC.donViId];
    for (const thuTu of ['g1 trước', 'g2 trước'] as const) {
      const s = await soMoi();
      const t = await soMoi();
      const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: `Kênh Mẫu G ${thuTu}`, diaBanIds: [a] });
      const g1 = await taoMucOk(t.k, { loai: 'DU_AN', ten: `Kênh Mẫu G ${thuTu} một`, diaBanIds: [a, b] });
      const g2 = await taoMucOk(t.k, { loai: 'DU_AN', ten: `Kênh Mẫu G ${thuTu} hai`, diaBanIds: [b, c] });
      doi(await gop(td, giu.id, g1.id));
      expect(await diaBanCua(td, giu.id)).toEqual(tang([a, b]));
      doi(await gop(td, giu.id, g2.id));
      expect(await diaBanCua(td, giu.id)).toEqual(tang([a, b, c]));
      if (thuTu === 'g1 trước') {
        // Xã B do g1 thêm nhưng g2 cũng nằm ở B: phải giữ.
        doi(await huyGop(td, g1.id));
        expect(await diaBanCua(td, giu.id)).toEqual(tang([a, b, c]));
        doi(await huyGop(td, g2.id));
      } else {
        // Hủy g2 trước: chỉ xã C ra; B còn vì g1.
        doi(await huyGop(td, g2.id));
        expect(await diaBanCua(td, giu.id)).toEqual(tang([a, b]));
        doi(await huyGop(td, g1.id));
      }
      expect(await diaBanCua(td, giu.id), thuTu).toEqual([a]);
      // Địa bàn của hai mục kia không đổi suốt quá trình.
      expect(await diaBanCua(td, g1.id)).toEqual(tang([a, b]));
      expect(await diaBanCua(td, g2.id)).toEqual(tang([b, c]));
      expect((await xemMuc(td, giu.id)).diaBanDoGop).toEqual([]);
    }
  });

  it('địa bàn đơn vị tự có từ trước không bị hủy gộp lấy mất; địa bàn do gộp thêm thì đơn vị không gỡ được cho tới khi hủy gộp', async () => {
    const [a, b, c] = [dc.xaA.donViId, dc.xaB.donViId, dc.xaC.donViId];
    const s = await soMoi();
    const t = await soMoi();
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Trạm bơm Mẫu G địa bàn', diaBanIds: [a, b] });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Trạm bơm Mẫu G địa bàn (phần hai)', diaBanIds: [b, c] });
    doi(await gop(td, giu.id, g.id));
    expect((await layMuc(s.k, giu.id)).diaBanDoGop).toEqual([c]);
    // Gỡ xã C (do gộp thêm): 400 nêu rõ lý do. Gỡ xã A (của mình): được.
    const go = await s.k.goi('PUT', `${GOC}/${giu.id}`, { body: thanSua(await layMuc(s.k, giu.id), { diaBanIds: [a, b] }) });
    expect([go.status, maLoi(go)]).toEqual([400, 'VALIDATION_ERROR']);
    expect(JSON.stringify(go.body)).toContain('Không bỏ được Xã Mẫu C: địa bàn này có thêm khi Phòng 2 gộp mục khác vào mục này.');
    doi(await suaMuc(s.k, giu.id, { diaBanIds: [b, c] }));
    expect(await diaBanCua(td, giu.id)).toEqual(tang([b, c]));
    doi(await huyGop(td, g.id));
    // B là của đơn vị từ trước (không do gộp thêm) nên còn; C ra.
    expect(await diaBanCua(td, giu.id)).toEqual([b]);
  });

  it('D6-02: mục giữ lại không bao giờ được rơi về KHÔNG có địa bàn nào sau khi hủy gộp (đơn vị đã bỏ địa bàn gốc, chỉ giữ địa bàn do gộp thêm)', async () => {
    const [a, c] = [dc.xaA.donViId, dc.xaC.donViId];
    const s = await soMoi();
    const t = await soMoi();
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Cống Mẫu G không địa bàn', diaBanIds: [a] });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Cống Mẫu G không địa bàn (đoạn 2)', diaBanIds: [a, c] });
    doi(await gop(td, giu.id, g.id));
    // Đơn vị bỏ xã A (địa bàn gốc), chỉ còn xã C là địa bàn do gộp thêm: lệnh này hợp lệ theo 19.12.3.
    const sua = await suaMuc(s.k, giu.id, { diaBanIds: [c] });
    if (sua.status === 200) {
      const huy = await huyGop(td, g.id);
      // Hoặc lệnh hủy gộp bị từ chối, hoặc mục giữ lại còn ít nhất một địa bàn. Không được có dự án không thuộc xã nào.
      const diaBan = await diaBanCua(td, giu.id);
      expect(diaBan.length, `hủy gộp trả ${huy.status}; địa bàn còn lại: ${JSON.stringify(diaBan)}`).toBeGreaterThanOrEqual(1);
      // Mục đang tính nào cũng phải có mặt ở màn xem theo xã, phường.
      const ds: TrangTaiSan = await dsToanTinh(td, `donViId=${s.donViId}`);
      expect(ds.data.map((x) => x.muc.id)).toContain(giu.id);
    } else {
      // Cách sửa khác: không cho bỏ địa bàn gốc cuối cùng khi đang có địa bàn do gộp thêm.
      expect(sua.status).toBe(400);
    }
    expect(await bo.db.mucTaiSan.count({ where: { boLuc: null, diaBan: { none: {} } } })).toBe(0);
  });

  it('điều kiện gộp: khác loại, trùng nhau, đã bỏ, đã bị gộp, đang nhận gộp, nhà đất khác xã, quá 30 xã, phienBan cũ đều bị từ chối và không đổi gì', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const s = await soMoi();
    const nd1 = await taoMucOk(a.k, { ten: 'Trụ sở cũ Mẫu G điều kiện' });
    const nd2 = await taoMucOk(s.k, { ten: 'Trụ sở cũ Mẫu G điều kiện', diaBanIds: [a.donViId] });
    const ndB = await taoMucOk(b.k, { ten: 'Trụ sở cũ Mẫu G điều kiện' });
    const da1 = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Đường Mẫu G điều kiện' });
    const da2 = await taoMucOk(b.k, { loai: 'DU_AN', ten: 'Đường Mẫu G điều kiện' });
    const da3 = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Cầu treo Mẫu G khác hẳn', diaBanIds: [a.donViId] });
    const daBo = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Đường Mẫu G đã bỏ' });
    doi(await boMuc(a.k, daBo.id));
    const truoc = await chupDot4(bo);

    expect(loi(await gop(td, nd1.id, da1.id))).toEqual([409, 'INVALID_STATE', 'Hai mục khác loại nên không gộp, không giữ riêng được.']);
    const chinhNo = await td.post('/api/tham-dinh/tai-san/gop', { giuId: nd1.id, gopId: nd1.id, phienBanGiu: nd1.phienBan, phienBanGop: nd1.phienBan });
    expect([chinhNo.status, maLoi(chinhNo)]).toEqual([400, 'VALIDATION_ERROR']);
    expect(loi(await gop(td, da1.id, daBo.id))).toEqual([409, 'INVALID_STATE', `Mục ${daBo.ma} đã bỏ.`]);
    expect(loi(await gop(td, daBo.id, da1.id))).toEqual([409, 'INVALID_STATE', `Mục ${daBo.ma} đã bỏ.`]);
    expect(loi(await gop(td, nd1.id, ndB.id))).toEqual([409, 'INVALID_STATE', 'Hai mục nhà, đất khác xã, phường nên không gộp được.']);
    for (const [giuId, gopId] of [[da1.id, 987_654], [987_654, da1.id]] as const) {
      const res = await td.post('/api/tham-dinh/tai-san/gop', { giuId, gopId, phienBanGiu: 1, phienBanGop: 1 });
      expect([res.status, maLoi(res)]).toEqual([404, 'NOT_FOUND']);
    }
    for (const [giuPb, gopPb] of [[da1.phienBan + 1, da2.phienBan], [da1.phienBan, da2.phienBan - 1]] as const) {
      expect(loi(await gop(td, da1.id, da2.id, { giu: giuPb, gop: gopPb }))).toEqual([409, 'CONFLICT', CAU_DA_DOI]);
    }
    for (const than of [{ giuId: da1.id }, { giuId: da1.id, gopId: da2.id }, { giuId: '1', gopId: 2, phienBanGiu: 1, phienBanGop: 1 }, { giuId: da1.id, gopId: da2.id, phienBanGiu: 1, phienBanGop: 1, lyDo: 'x' }, { giuId: [da1.id], gopId: da2.id, phienBanGiu: 1, phienBanGop: 1 }]) {
      expect((await td.post('/api/tham-dinh/tai-san/gop', than)).status, JSON.stringify(than).slice(0, 50)).toBe(400);
    }
    expect(await chupDot4(bo)).toEqual(truoc);

    // Nhà, đất cùng xã: gộp được. Hai mục tên khác hẳn nhau (không nằm trong danh sách có thể trùng) cũng gộp được.
    doi(await gop(td, nd1.id, nd2.id));
    expect(await coCap(da1.id, da3.id)).toBe(false);
    doi(await gop(td, da1.id, da3.id));
    // Mục đã bị gộp: không gộp tiếp, không nhận gộp, không giữ riêng.
    expect(loi(await gop(td, da2.id, da3.id))).toEqual([409, 'INVALID_STATE', `Mục ${da3.ma} đã gộp vào ${da1.ma}. Hủy gộp trước.`]);
    expect(loi(await gop(td, da3.id, da2.id))).toEqual([409, 'INVALID_STATE', `Mục ${da3.ma} đã gộp vào ${da1.ma}. Hủy gộp trước.`]);
    expect((await giuRieng(td, da3.id, da2.id)).status).toBe(409);
    // Mục đang là nơi nhận gộp: nhận thêm được, nhưng không gộp nó vào mục khác (không gộp dây chuyền).
    expect(loi(await gop(td, da2.id, da1.id))).toEqual([409, 'INVALID_STATE', `Đã có mục khác gộp vào ${da1.ma}. Chọn giữ ${da1.ma}, hoặc hủy các lần gộp đó trước.`]);
    doi(await gop(td, da1.id, da2.id));
    expect((await xemMuc(td, da1.id)).mucDaGop.map((m) => m.id)).toEqual([da2.id, da3.id]);
    // Đơn vị không bỏ được mục đang nhận gộp; mục đã bị gộp cũng không bỏ được.
    expect((await boMuc(a.k, da1.id)).status).toBe(409);
    expect((await boMuc(b.k, da2.id)).status).toBe(409);
    expect(await bo.db.mucTaiSan.count({ where: { id: { in: [da1.id, da2.id, da3.id] }, boLuc: { not: null } } })).toBe(0);
  });

  it('gộp làm dự án vượt 30 xã, phường: 409, không đổi gì; đúng 30 thì được', async () => {
    const xa: number[] = [];
    for (let i = 1; i <= 31; i++) xa.push((await taoDonVi(bo.db, { ten: `Xã Mẫu Ba Mươi ${String(i).padStart(2, '0')}`, loai: 'XA_PHUONG' })).id);
    const s = await soMoi();
    const t = await soMoi();
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Đường dây Mẫu G ba mươi', diaBanIds: xa.slice(0, 20) });
    const qua = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường dây Mẫu G ba mươi (nhánh)', diaBanIds: xa.slice(15, 31) });
    const vua = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường dây Mẫu G ba mươi (nhánh hai)', diaBanIds: xa.slice(15, 30) });
    const truoc = await chupDot4(bo);
    expect(loi(await gop(td, giu.id, qua.id))).toEqual([409, 'INVALID_STATE', 'Gộp xong mục có 31 xã, phường, quá mức 30 của một dự án.']);
    expect(await chupDot4(bo)).toEqual(truoc);
    doi(await gop(td, giu.id, vua.id));
    expect(await diaBanCua(td, giu.id)).toEqual(tang(xa.slice(0, 30)));
    doi(await huyGop(td, vua.id));
    expect(await diaBanCua(td, giu.id)).toEqual(tang(xa.slice(0, 20)));
  });

  it('đồng thời: hai lệnh gộp chéo, hai lệnh gộp giống nhau, gộp cùng lúc với đơn vị sửa: đúng một lệnh thành, không có trạng thái lạ', async () => {
    const a = await xaMoi();
    const s = await soMoi();
    const taoCap = async (ten: string): Promise<[TaiSanChiTiet, TaiSanChiTiet]> => [
      await taoMucOk(a.k, { loai: 'DU_AN', ten }),
      await taoMucOk(s.k, { loai: 'DU_AN', ten, diaBanIds: [a.donViId, dc.xaB.donViId] }),
    ];
    const than = (giu: TaiSanChiTiet, g: TaiSanChiTiet) => ({ giuId: giu.id, gopId: g.id, phienBanGiu: giu.phienBan, phienBanGop: g.phienBan });
    const hopLe = async (x: TaiSanChiTiet, y: TaiSanChiTiet): Promise<void> => {
      const [dx, dy] = [await dongMuc(bo, x.id), await dongMuc(bo, y.id)];
      // Đúng một mục gộp vào mục kia; không vòng, không cả hai cùng gộp.
      expect([dx.gopVaoId, dy.gopVaoId].filter((v) => v !== null)).toHaveLength(1);
      const lichSu = await bo.db.lichSuTaiSan.count({ where: { mucTaiSanId: { in: [x.id, y.id] }, hanhDong: 'GOP' } });
      expect(lichSu).toBe(2);
      expect(await bo.db.nhatKy.count({ where: { hanhDong: 'tai_san.gop', doiTuong: { in: [`tai_san:${x.id}`, `tai_san:${y.id}`] } } })).toBe(1);
    };
    // Chéo: x vào y và y vào x cùng lúc.
    const [x1, y1] = await taoCap('Bến đò Mẫu G chéo');
    const cheo = await Promise.all([td.post('/api/tham-dinh/tai-san/gop', than(x1, y1)), td.banSao().post('/api/tham-dinh/tai-san/gop', than(y1, x1))]);
    expect(tang(cheo.map((r) => r.status))).toEqual([200, 409]);
    await hopLe(x1, y1);
    // Giống nhau: hai thẻ cùng bấm gộp.
    const [x2, y2] = await taoCap('Bến đò Mẫu G lặp');
    const lap = await Promise.all([td.post('/api/tham-dinh/tai-san/gop', than(x2, y2)), td.banSao().post('/api/tham-dinh/tai-san/gop', than(x2, y2))]);
    expect(tang(lap.map((r) => r.status))).toEqual([200, 409]);
    await hopLe(x2, y2);
    // Gộp cùng lúc với đơn vị sửa chính mục bị gộp: đúng một lệnh thành.
    const [x3, y3] = await taoCap('Bến đò Mẫu G sửa');
    const dua = await Promise.all([
      td.post('/api/tham-dinh/tai-san/gop', than(x3, y3)),
      s.k.goi('PUT', `${GOC}/${y3.id}`, { body: thanSua(y3, { hienTrang: 'Đơn vị sửa cùng lúc (mẫu).' }) }),
    ]);
    expect(tang(dua.map((r) => r.status))).toEqual([200, 409]);
    const y3Sau = await dongMuc(bo, y3.id);
    expect((y3Sau.gopVaoId === x3.id) !== (y3Sau.hienTrang === 'Đơn vị sửa cùng lúc (mẫu).')).toBe(true);
    // Hai lệnh hủy gộp cùng lúc: một thành, một 409; lịch sử chỉ có một cặp HUY_GOP.
    const pb = (await xemMuc(td, y2.id)).phienBan;
    const huy = await Promise.all([huyGop(td, y2.id, 'Hủy lần một (mẫu).', pb), huyGop(td.banSao(), y2.id, 'Hủy lần hai (mẫu).', pb)]);
    expect(tang(huy.map((r) => r.status))).toEqual([200, 409]);
    expect(await bo.db.lichSuTaiSan.count({ where: { mucTaiSanId: { in: [x2.id, y2.id] }, hanhDong: 'HUY_GOP' } })).toBe(2);
  });
});

describe('có thể trùng và giữ riêng (mục 19.3.7, 19.3.8)', () => {
  it('cặp có thể trùng: cùng loại, có địa bàn chung, tên gần giống; khác loại, khác địa bàn, đã bỏ, đã gộp thì không', async () => {
    const a = await xaMoi();
    const b = await xaMoi();
    const s = await soMoi();
    const goc = await taoMucOk(a.k, { ten: 'Nhà văn hóa thôn Mẫu Đông' });
    const khongDau = await taoMucOk(s.k, { ten: 'NHA VAN HOA THON MAU DONG', diaBanIds: [a.donViId] });
    const chuaTron = await taoMucOk(s.k, { ten: 'Khu đất Nhà văn hóa thôn Mẫu Đông (cũ)', diaBanIds: [a.donViId] });
    const ganGiong = await taoMucOk(s.k, { ten: 'Nhà văn hoá thôn Mẫu Đôngg', diaBanIds: [a.donViId] });
    const khacXa = await taoMucOk(b.k, { ten: 'Nhà văn hóa thôn Mẫu Đông' });
    const khacLoai = await taoMucOk(a.k, { loai: 'DU_AN', ten: 'Nhà văn hóa thôn Mẫu Đông' });
    const khacTen = await taoMucOk(a.k, { ten: 'Trạm y tế cũ Mẫu Tây' });
    const daBo = await taoMucOk(s.k, { ten: 'Nhà văn hóa thôn Mẫu Đông', diaBanIds: [a.donViId] });
    doi(await boMuc(s.k, daBo.id));
    for (const m of [khongDau, chuaTron, ganGiong]) expect(await coCap(goc.id, m.id), m.ten).toBe(true);
    for (const m of [khacXa, khacLoai, khacTen, daBo]) expect(await coCap(goc.id, m.id), m.ten).toBe(false);
    // Trang chi tiết của Ban nêu các mục có thể trùng với mục đang xem.
    const xem = await xemMuc(td, goc.id);
    expect(tang(xem.coTheTrung.map((m) => m.id))).toEqual(tang([khongDau.id, chuaTron.id, ganGiong.id]));
    // Mỗi cặp chỉ xuất hiện một lần.
    const cap = (await capTrung()).map(([x, y]) => `${x}-${y}`);
    expect(new Set(cap).size).toBe(cap.length);
    // Đơn vị không có đường nào xem danh sách này.
    expect((await a.k.get('/api/tai-san/co-the-trung')).status).toBe(403);
  });

  it('giữ riêng: cặp thôi bị cảnh báo, ghi lịch sử ở cả hai mục, không đổi nội dung; làm hai lần không ghi thêm; bỏ quyết định thì cặp bị cảnh báo lại', async () => {
    const a = await xaMoi();
    const s = await soMoi();
    const x = await taoMucOk(a.k, { ten: 'Sân kho hợp tác xã Mẫu G' });
    const y = await taoMucOk(s.k, { ten: 'Sân kho hợp tác xã Mẫu G', diaBanIds: [a.donViId] });
    expect(await coCap(x.id, y.id)).toBe(true);
    const truoc = await chupDot4(bo);
    const ket = doi<CapCoTheTrung>(await giuRieng(td, y.id, x.id));
    expect(tang([ket.a.id, ket.b.id])).toEqual(tang([x.id, y.id]));
    const sau = await chupDot4(bo);
    // Không cột nào của mục đổi (kể cả phienBan); thêm một dòng cặp và hai dòng lịch sử.
    expect(sau.muc_tai_san).toEqual(truoc.muc_tai_san);
    expect(sau.muc_tai_san_dia_ban).toEqual(truoc.muc_tai_san_dia_ban);
    const capMoi = sau.cap_giu_rieng!.filter((c) => !truoc.cap_giu_rieng!.some((t) => JSON.stringify(t) === JSON.stringify(c)));
    expect(capMoi.map((c) => [c.mucNhoId, c.mucLonId, c.boiId])).toEqual([[Math.min(x.id, y.id), Math.max(x.id, y.id), dc.thamDinh.id]]);
    const lsMoi = sau.lich_su_tai_san!.slice(truoc.lich_su_tai_san!.length);
    expect(lsMoi.map((l) => [l.mucTaiSanId, l.hanhDong, l.lienQuanId]).sort()).toEqual([[x.id, 'GIU_RIENG', y.id], [y.id, 'GIU_RIENG', x.id]].sort());
    expect(await coCap(x.id, y.id)).toBe(false);
    expect((await xemMuc(td, x.id)).giuRiengVoi.map((m) => m.id)).toEqual([y.id]);
    expect((await xemMuc(td, x.id)).coTheTrung).toEqual([]);
    // Lần hai (thứ tự ngược): không ghi thêm gì.
    doi(await giuRieng(td, x.id, y.id));
    expect(await chupDot4(bo)).toEqual(sau);
    // Bỏ quyết định: cặp bị cảnh báo lại; lịch sử thêm hai dòng; dòng cặp mất (đây là bảng quyết định, không phải lịch sử).
    doi(await boGiuRieng(td, x.id, y.id));
    const cuoi = await chupDot4(bo);
    expect(cuoi.cap_giu_rieng).toEqual(truoc.cap_giu_rieng);
    expect(cuoi.lich_su_tai_san!.slice(sau.lich_su_tai_san!.length).map((l) => l.hanhDong)).toEqual(['BO_GIU_RIENG', 'BO_GIU_RIENG']);
    expect(cuoi.lich_su_tai_san!.slice(0, sau.lich_su_tai_san!.length)).toEqual(sau.lich_su_tai_san);
    expect(await coCap(x.id, y.id)).toBe(true);
    doi(await boGiuRieng(td, y.id, x.id));
    expect(await chupDot4(bo)).toEqual(cuoi);
    // Thân sai: 400; mục không có: 404; cùng một mục: 400.
    for (const than of [{ aId: x.id }, { aId: x.id, bId: '2' }, { aId: x.id, bId: y.id, giuRieng: true }, { aId: 0, bId: y.id }]) {
      expect((await td.post('/api/tham-dinh/tai-san/giu-rieng', than)).status).toBe(400);
    }
    expect((await giuRieng(td, x.id, x.id)).status).toBe(400);
    expect((await giuRieng(td, x.id, 987_654)).status).toBe(404);
    expect(await chupDot4(bo)).toEqual(cuoi);
  });
});

describe('không xếp hạng (mục 19.3.6, 19.8 điểm 6)', () => {
  it('thứ tự trả về theo loại đơn vị, tên, rồi mã; không theo số lượng; không nhận tham số sắp xếp nào', async () => {
    // Đơn vị tên đứng sau có nhiều mục hơn: nếu sắp theo số lượng thì thứ tự sẽ đảo.
    const it1 = await taoDonViThu(bo, 'Xã Mẫu Hạng A', 'dux_hanga');
    const nhieu = await taoDonViThu(bo, 'Xã Mẫu Hạng B', 'dux_hangb');
    const vua = await taoDonViThu(bo, 'Xã Mẫu Hạng C', 'dux_hangc');
    await taoMucOk(it1.k, { ten: 'Lô Mẫu hạng 1' });
    for (let i = 0; i < 4; i++) await taoMucOk(nhieu.k, { ten: `Lô Mẫu hạng B${i} khác nhau ${i * 7}` });
    for (let i = 0; i < 2; i++) await taoMucOk(vua.k, { ten: `Lô Mẫu hạng C${i} riêng biệt ${i * 13}` });
    for (const xemTheo of ['don-vi', 'dia-ban']) {
      const ds = await dsToanTinh(td, `xemTheo=${xemTheo}&pageSize=100&loai=NHA_DAT`);
      const ba = ds.nhom.filter((n) => [it1.donViId, nhieu.donViId, vua.donViId].includes(n.id));
      expect(ba.map((n) => [n.ten, n.nhaDat.tong]), xemTheo).toEqual([
        ['Xã Mẫu Hạng A', 1],
        ['Xã Mẫu Hạng B', 4],
        ['Xã Mẫu Hạng C', 2],
      ]);
      // Trong một nhóm: theo số của mã, tăng dần.
      for (const n of ds.nhom) {
        const ma = ds.data.filter((d) => d.nhomId === n.id).map((d) => Number(d.muc.ma.split('-')[1]));
        expect(ma, n.ten).toEqual(tang(ma));
      }
      // Các nhóm cùng loại đơn vị đứng liền nhau, trong một loại thì theo tên.
      const tenNhom = ds.nhom.map((n) => n.ten);
      const xa = tenNhom.filter((t) => t.startsWith('Xã '));
      expect(xa).toEqual([...xa].sort((p, q) => p.localeCompare(q, 'vi', { numeric: true })));
      // Không trường nào mang nghĩa thứ hạng.
      expect(JSON.stringify(ds)).not.toMatch(/"(hang|thuHang|xepHang|rank|top|viTri)"/i);
    }
    for (const q of ['sapXep=soLuong', 'sort=-tong', 'orderBy=tong', 'xepHang=1', 'sapTheo=tong', 'thuTu=giam', 'xemTheo=so-luong']) {
      for (const duong of ['/api/tai-san', '/api/tai-san/co-the-trung', '/api/tai-san/xuat-excel']) {
        const url = duong === '/api/tai-san/co-the-trung' && q.startsWith('xemTheo') ? null : `${duong}?${q}`;
        if (url) expect((await td.get(url)).status, url).toBe(400);
      }
      expect((await td.get(`/api/tai-san/dem?${q}`)).status, q).toBe(400);
    }
    // Danh sách đơn vị chưa khai trong số đếm cũng theo loại đơn vị rồi tên.
    const d = await demToanTinh(td);
    const chua = d.duAn.donViChuaKhai.filter((x) => x.loai === 'XA_PHUONG').map((x) => x.ten);
    expect(chua).toEqual([...chua].sort((p, q) => p.localeCompare(q, 'vi', { numeric: true })));
    // Tệp xuất: loại, loại đơn vị, tên đơn vị, mã. Ba đơn vị trên đứng đúng thứ tự tên dù số mục 1, 4, 2.
    const { dong } = await xuatDanhMuc(td, 'loai=NHA_DAT');
    const donVi = dong.slice(1).map((x) => x[4]!).filter((t) => t.startsWith('Xã Mẫu Hạng'));
    expect(donVi).toEqual(['Xã Mẫu Hạng A', ...Array.from({ length: 4 }, () => 'Xã Mẫu Hạng B'), 'Xã Mẫu Hạng C', 'Xã Mẫu Hạng C']);
  });

  it('bộ lọc và tham số lạ của danh sách toàn tỉnh: giá trị sai 400, không 500; từ khóa tìm không dấu, tìm theo mã', async () => {
    const a = await xaMoi();
    const m = await taoMucOk(a.k, { ten: 'Bể bơi Mẫu Lọc Đặc Biệt', phuongAn: 'DAU_GIA_THANH_LY', hanXuLy: '2020-01-01' });
    const sai = ['loai=KHAC', 'tinhTrang=XONG', 'quaHan=1', 'diaBanId=abc', 'diaBanId=-1', 'donViId=1.5', 'loaiDonVi=XA', 'trangThaiMuc=tat-ca', 'page=0', 'page=-1', 'pageSize=0', 'pageSize=100000', 'page=1e9', `tuKhoa=${'m'.repeat(500)}`, 'loai=NHA_DAT&loai=DU_AN', 'donViId[]=1', 'donViId[$ne]=1'];
    for (const q of sai) {
      const res = await td.get(`/api/tai-san?${q}`);
      expect(res.status, q).toBe(400);
    }
    const tim = async (q: string): Promise<number[]> => (await dsToanTinh(td, `${q}&donViId=${a.donViId}`)).data.map((x) => x.muc.id);
    expect(await tim('tuKhoa=be%20boi%20mau%20loc')).toEqual([m.id]);
    expect(await tim(`tuKhoa=${m.ma.toLowerCase()}`)).toEqual([m.id]);
    expect(await tim('tuKhoa=khong-co-muc-nao')).toEqual([]);
    expect(await tim('quaHan=true')).toEqual([m.id]);
    expect(await tim('quaHan=false')).toEqual([]);
    expect(await tim('tinhTrang=DA_CO_PHUONG_AN&loai=NHA_DAT&loaiDonVi=XA_PHUONG')).toEqual([m.id]);
    expect(await tim('tinhTrang=CHUA_CO_PHUONG_AN')).toEqual([]);
    // Trang quá xa: rỗng, không lỗi.
    const xa = await dsToanTinh(td, `donViId=${a.donViId}&page=50`);
    expect([xa.data, xa.meta.total]).toEqual([[], 1]);
    // Kết quả lưu của đơn vị có đủ bốn phần (đợt 4, phần 3 thêm cờ coTheTrungConNua, mục 19.12 điểm 7; đợt 5 thêm cờ
    // coTheTrungChuaDoHet, mục 20.14, ghi chú INFO-78).
    const luu = doi<KetQuaLuuTaiSan>(await suaMuc(a.k, m.id, { hienTrang: 'Đã sửa (mẫu).' }));
    expect(Object.keys(luu).sort()).toEqual(['coTheTrung', 'coTheTrungChuaDoHet', 'coTheTrungConNua', 'muc']);
    expect([luu.coTheTrung, luu.coTheTrungConNua, luu.coTheTrungChuaDoHet]).toEqual([[], false, false]);
  });
});
