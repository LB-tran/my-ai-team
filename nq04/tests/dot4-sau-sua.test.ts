// Đợt 4, phần 2: kiểm lại các chỗ sửa D6-02 (địa bàn sau khi gộp, hủy gộp) và D6-03 (trần của tệp Excel và của lô xem
// trước). ARCHITECTURE.md mục 19.12 điểm 6.
// Điều phải giữ:
//   - Một mục đang tính không bao giờ rơi về không có xã, phường nào; lệnh bị từ chối thì không ghi gì.
//   - Tệp tải lên nhỏ không tạo được lô nặng; mỗi tài khoản chỉ có một lô chờ; lô bị thay và lô cũ không còn nội dung.
import type { Response } from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { XemTruoc, XemTruocTaiSan } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import {
  chupDot4,
  dungDanCu4,
  GOC,
  gop,
  huyGop,
  layMuc,
  suaMuc,
  taiTepTaiSan,
  taoDonViThu,
  taoMucOk,
  tepTaiSan,
  thanSua,
  thucHienLo,
  TIEU_DE_TAI_SAN,
  xemMuc,
  xemTruocOk,
} from './helpers/dot-4';
import type { DanCu4, DonViThu } from './helpers/dot-4';
import { taoTepDanhSach, taoXlsxTho, xmlTrangTinh } from './helpers/excel';
import { cauLoi, KIEU_XLSX, maLoi } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_HET_DIA_BAN = 'Mục phải còn ít nhất một xã, phường của chính mục. Địa bàn thêm khi gộp không tính.';
const CAU_NHIEU_CHU = 'Tệp có quá nhiều chữ. Chia thành nhiều tệp nhỏ hơn.';
const NS = 'xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"';
const DAU = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>';
const BON_MIB = 4 * 1024 * 1024;

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];

let bo: BoThu;
let dc: DanCu4;
let td: Khach;
let stt = 0;
const xaMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Xã Mẫu H${++stt}`, `dux_h${stt}`);
const soMoi = (): Promise<DonViThu> => taoDonViThu(bo, `Sở Mẫu H${++stt}`, `so_h${stt}`, 'SO_NGANH');
const diaBanCua = async (id: number): Promise<number[]> => (await xemMuc(td, id)).diaBan.map((d) => d.id).sort((a, b) => a - b);
const tang = (ds: number[]): number[] => [...ds].sort((a, b) => a - b);

beforeAll(async () => {
  bo = await dungUngDung();
  dc = await dungDanCu4(bo);
  td = dc.thamDinh.k;
}, 120_000);
afterAll(async () => {
  await bo?.dong();
});

describe('D6-02 sau khi sửa: mục luôn còn ít nhất một xã, phường của chính mục', () => {
  it('đơn vị bỏ hết địa bàn của chính mục, chỉ giữ địa bàn do gộp thêm: 400 đúng câu, không ghi gì; danh sách rỗng cũng vậy; mục chưa gộp thì câu khác', async () => {
    const [a, c] = [dc.xaA.donViId, dc.xaC.donViId];
    const [s, t] = [await soMoi(), await soMoi()];
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Kênh Mẫu H một', diaBanIds: [a] });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Kênh Mẫu H một (đoạn hai)', diaBanIds: [a, c] });
    doi(await gop(td, giu.id, g.id));
    expect(await diaBanCua(giu.id)).toEqual(tang([a, c]));
    const truoc = await chupDot4(bo);
    for (const diaBanIds of [[c], []]) {
      const res = await suaMuc(s.k, giu.id, { diaBanIds });
      expect([res.status, maLoi(res)]).toEqual([400, 'VALIDATION_ERROR']);
      expect(JSON.stringify(res.body)).toContain(CAU_HET_DIA_BAN);
    }
    expect(await chupDot4(bo)).toEqual(truoc);
    // Mục chưa nhận gộp: danh sách rỗng bị từ chối bằng câu thường.
    const thuong = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Kênh Mẫu H thường', diaBanIds: [a] });
    const rong = await suaMuc(s.k, thuong.id, { diaBanIds: [] });
    expect(rong.status).toBe(400);
    expect(JSON.stringify(rong.body)).not.toContain(CAU_HET_DIA_BAN);
    // Đổi sang xã khác của chính mục thì được, và địa bàn do gộp thêm vẫn còn.
    doi(await suaMuc(s.k, giu.id, { diaBanIds: [dc.xaB.donViId, c] }));
    expect(await diaBanCua(giu.id)).toEqual(tang([dc.xaB.donViId, c]));
    doi(await huyGop(td, g.id));
    expect(await diaBanCua(giu.id)).toEqual([dc.xaB.donViId]);
  });

  it('dữ liệu đã lỡ sai (mục nhận gộp chỉ còn địa bàn do gộp thêm, ghi thẳng vào CSDL): hủy gộp 409 đúng câu có mã mục, không ghi gì; đơn vị lưu không đổi gì cũng bị nhắc; chọn lại địa bàn rồi hủy gộp được', async () => {
    const [a, c] = [dc.xaA.donViId, dc.xaC.donViId];
    const [s, t] = [await soMoi(), await soMoi()];
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Cống Mẫu H lỡ sai', diaBanIds: [a] });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Cống Mẫu H lỡ sai (đoạn hai)', diaBanIds: [c] });
    doi(await gop(td, giu.id, g.id));
    // Trạng thái mà bản trước khi sửa cho phép: đơn vị đã bỏ xã A, mục chỉ còn xã C do gộp thêm.
    await bo.db.mucTaiSanDiaBan.deleteMany({ where: { mucTaiSanId: giu.id, diaBanId: a } });
    expect(await diaBanCua(giu.id)).toEqual([c]);

    const truoc = await chupDot4(bo);
    const soNhatKy = await bo.db.nhatKy.count();
    const huy = await huyGop(td, g.id);
    expect(loi(huy)).toEqual([409, 'INVALID_STATE', `Hủy gộp lúc này thì ${giu.ma} không còn xã, phường nào. Đề nghị đơn vị khai ${giu.ma} chọn lại địa bàn trước.`]);
    expect(await chupDot4(bo)).toEqual(truoc);
    expect(await bo.db.nhatKy.count()).toBe(soNhatKy);

    // Đơn vị mở mục, bấm lưu mà không đổi gì: bị nhắc chọn lại địa bàn, không ghi gì.
    const khongDoi = await s.k.goi('PUT', `${GOC}/${giu.id}`, { body: thanSua(await layMuc(s.k, giu.id)) });
    expect(khongDoi.status).toBe(400);
    expect(JSON.stringify(khongDoi.body)).toContain(CAU_HET_DIA_BAN);
    expect(await chupDot4(bo)).toEqual(truoc);

    // Chọn thêm một xã của chính mục (giữ xã do gộp thêm) rồi hủy gộp: mục còn đúng xã vừa chọn.
    doi(await suaMuc(s.k, giu.id, { diaBanIds: [a, c] }));
    doi(await huyGop(td, g.id));
    expect(await diaBanCua(giu.id)).toEqual([a]);
    expect(await diaBanCua(g.id)).toEqual([c]);
    expect(await bo.db.mucTaiSan.count({ where: { boLuc: null, gopVaoId: null, diaBan: { none: {} } } })).toBe(0);
  });

  it('mục nhận gộp không còn địa bàn nào (ghi thẳng vào CSDL): hủy gộp cũng 409, không ghi gì', async () => {
    const [a, c] = [dc.xaA.donViId, dc.xaC.donViId];
    const [s, t] = [await soMoi(), await soMoi()];
    const giu = await taoMucOk(s.k, { loai: 'DU_AN', ten: 'Đập Mẫu H trống', diaBanIds: [a] });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đập Mẫu H trống (phần hai)', diaBanIds: [c] });
    doi(await gop(td, giu.id, g.id));
    await bo.db.mucTaiSanDiaBan.deleteMany({ where: { mucTaiSanId: giu.id } });
    const truoc = await chupDot4(bo);
    const huy = await huyGop(td, g.id);
    expect([huy.status, maLoi(huy)]).toEqual([409, 'INVALID_STATE']);
    expect(await chupDot4(bo)).toEqual(truoc);
    // Dọn để các phép thử sau không gặp mục không địa bàn.
    await bo.db.mucTaiSanDiaBan.create({ data: { mucTaiSanId: giu.id, diaBanId: a } });
  });

  it('mục của xã nhận gộp dự án của sở: xã lưu lại mục thì địa bàn của chính xã và địa bàn do gộp thêm đều còn; hủy gộp trả về đúng xã đó', async () => {
    const x = await xaMoi();
    const t = await soMoi();
    const giu = await taoMucOk(x.k, { loai: 'DU_AN', ten: 'Đường Mẫu H của xã' });
    const g = await taoMucOk(t.k, { loai: 'DU_AN', ten: 'Đường Mẫu H của xã (đoạn nối)', diaBanIds: [x.donViId, dc.xaB.donViId] });
    doi(await gop(td, giu.id, g.id));
    expect(await diaBanCua(giu.id)).toEqual(tang([x.donViId, dc.xaB.donViId]));
    doi(await suaMuc(x.k, giu.id, { hienTrang: 'Đang dừng thi công (mẫu).' }));
    expect(await diaBanCua(giu.id)).toEqual(tang([x.donViId, dc.xaB.donViId]));
    doi(await huyGop(td, g.id));
    expect(await diaBanCua(giu.id)).toEqual([x.donViId]);
  });
});

describe('D6-03 sau khi sửa: trần của tệp và của lô xem trước', () => {
  const loCua = async (donViId: number): Promise<{ trangThai: string; nang: number }[]> =>
    (
      await bo.db.$queryRawUnsafe<{ trangThai: string; nang: number | bigint }[]>(
        `SELECT "trangThai", length(CAST("duLieu" AS BLOB)) AS nang FROM lo_nhap WHERE "donViId" = ${Number(donViId)} ORDER BY "taoLuc"`,
      )
    ).map((l) => ({ trangThai: l.trangThai, nang: Number(l.nang) }));
  const day = (kyTu: string, n: number): string => kyTu.repeat(n);

  it('500 dòng hợp lệ dài tối đa (chữ 1 byte, 3 byte, 4 byte): được nhận, lô không quá 4 MiB; mỗi tài khoản chỉ còn một lô chờ, lô bị thay chỉ còn vỏ', async () => {
    const xa = await xaMoi();
    for (const c of ['m', 'ệ', '\u{20000}']) {
      const n = c.length === 2 ? 0.5 : 1;
      const dong = Array.from({ length: 500 }, (_, i) => ({
        ten: `${String(i).padStart(4, '0')} Mẫu ${day(c, 290 * n)}`,
        hienTrang: `Mẫu ${day(c, 994 * n)}`,
        phuongAn: 'Phương án khác',
        phuongAnKhac: `Mẫu ${day(c, 294 * n)}`,
        hanXuLy: '31/12/2027',
      }));
      const tep = tepTaiSan(dong);
      expect(tep.length).toBeLessThan(64 * 1024);
      const xt = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, tep), 201);
      expect([xt.dem.tongDong, xt.dem.loi]).toEqual([500, 0]);
    }
    const lo = await loCua(xa.donViId);
    expect(lo.map((l) => l.trangThai)).toEqual(['DA_HUY', 'DA_HUY', 'CHO_XAC_NHAN']);
    expect(lo[2]!.nang).toBeLessThanOrEqual(BON_MIB);
    expect(Math.max(lo[0]!.nang, lo[1]!.nang)).toBeLessThan(200);
  });

  it('các cách lách trần: một chuỗi dùng chung cho mọi ô, cột thừa ngoài vùng đọc, hơn 20 trang tính: 400 đúng câu, không tạo lô; ô gộp và ô quá dài: dòng lỗi, lô nhẹ, chữ của ô quá dài không được giữ lại', async () => {
    const xa = await xaMoi();
    const chuoiChung = (soDong: number, chuoi: string): Buffer =>
      taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN], Array.from({ length: soDong }, (_, i) => `<row r="${i + 2}">${'<c t="s"><v>0</v></c>'.repeat(7)}</row>`).join('')), {
        tenTrang: 'Danh mục',
        mucThem: [{ ten: 'xl/sharedStrings.xml', noiDung: `${DAU}<sst ${NS}><si><t>${chuoi}</t></si></sst>` }],
      });
    const dongTot = (i: number): (string | null)[] => ['Nhà, đất dôi dư', `Trụ sở cũ Mẫu H lách ${i} mã ${i * 104729}`, null, 'Bỏ trống (mẫu).', 'Chưa có phương án', null, null];

    // 500 dòng, 7 ô mỗi dòng cùng trỏ tới một chuỗi 1.000 ký tự: 3,5 triệu ký tự, quá trần 2 triệu của cả tệp.
    const t1 = chuoiChung(500, day('M', 1000));
    expect(t1.length).toBeLessThan(8 * 1024);
    expect(loi(await taiTepTaiSan(xa.k, t1))).toEqual([400, 'FILE_INVALID', CAU_NHIEU_CHU]);
    // 12 cột thừa, mỗi ô 1.000 ký tự: không được đọc vào lô.
    const t2 = taoXlsxTho(xmlTrangTinh([[...TIEU_DE_TAI_SAN, ...Array.from({ length: 12 }, (_, i) => `Cột thừa ${i}`)], ...Array.from({ length: 500 }, (_, i) => [...dongTot(i), ...Array.from({ length: 12 }, () => day('y', 1000))])]), {
      tenTrang: 'Danh mục',
    });
    const r2 = await taiTepTaiSan(xa.k, t2);
    expect([r2.status, maLoi(r2)]).toEqual([400, 'FILE_INVALID']);
    // 21 trang tính.
    const soTrang = 20;
    const t3 = taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN, dongTot(1)]), {
      tenTrang: 'Danh mục',
      mucThem: [
        {
          ten: 'xl/workbook.xml',
          noiDung: `${DAU}<workbook ${NS} xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="Danh mục" sheetId="1" r:id="rId1"/>${Array.from({ length: soTrang }, (_, i) => `<sheet name="Thừa ${i}" sheetId="${i + 2}" r:id="rId${i + 2}"/>`).join('')}</sheets></workbook>`,
        },
        {
          ten: 'xl/_rels/workbook.xml.rels',
          noiDung: `${DAU}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/>${Array.from({ length: soTrang }, (_, i) => `<Relationship Id="rId${i + 2}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i + 2}.xml"/>`).join('')}</Relationships>`,
        },
        ...Array.from({ length: soTrang }, (_, i) => ({ ten: `xl/worksheets/sheet${i + 2}.xml`, noiDung: xmlTrangTinh(Array.from({ length: 300 }, () => [day('x', 1000)])) })),
      ],
    });
    const r3 = await taiTepTaiSan(xa.k, t3);
    expect([r3.status, maLoi(r3)]).toEqual([400, 'FILE_INVALID']);
    expect(await loCua(xa.donViId)).toEqual([]);

    // Ô gộp không nhân nội dung ra các dòng: 1 dòng tốt, 499 dòng lỗi.
    const t4 = taoXlsxTho(xmlTrangTinh([TIEU_DE_TAI_SAN, dongTot(2), ...Array.from({ length: 499 }, () => ['Nhà, đất dôi dư'])]).replace('</sheetData>', '</sheetData><mergeCells count="1"><mergeCell ref="B2:G501"/></mergeCells>'), { tenTrang: 'Danh mục' });
    const x4 = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, t4), 201);
    expect([x4.dem.tongDong, x4.dem.seTao, x4.dem.loi]).toEqual([500, 1, 499]);
    // 280 dòng, mọi ô trỏ tới chuỗi 1.000 ký tự (dưới trần cả tệp): dòng nào cũng lỗi "chữ dài quá", và chuỗi đó không nằm trong lô.
    const x5 = doi<XemTruocTaiSan>(await taiTepTaiSan(xa.k, chuoiChung(280, day('M', 1000))), 201);
    expect([x5.dem.tongDong, x5.dem.loi, x5.dem.seTao]).toEqual([280, 280, 0]);
    expect(x5.dong[0]!.loi.map((l) => l.thongBao)).toContain('Dòng 2, cột Tên: chữ dài quá 300 ký tự.');
    expect(JSON.stringify(x5)).not.toContain(day('M', 301));
    const lo = await bo.db.loNhap.findFirstOrThrow({ where: { id: x5.id } });
    expect(JSON.stringify(lo.duLieu)).not.toContain(day('M', 301));
    expect(JSON.stringify(lo.duLieu).length).toBeLessThan(1024 * 1024);
    const tuChoi = await thucHienLo(xa.k, x5.id);
    expect([tuChoi.status, maLoi(tuChoi)]).toEqual([409, 'INVALID_STATE']);
  });

  it('dòng ví dụ tính vào trần 500 dòng: 499 dòng thật và 2 dòng ví dụ bị từ chối; 498 dòng thật và 2 dòng ví dụ thì nhận', async () => {
    const xa = await xaMoi();
    const viDu = { ten: 'Trụ sở cũ Mẫu (ví dụ, xóa dòng này)' };
    const that = (n: number): { ten: string }[] => Array.from({ length: n }, (_, i) => ({ ten: `Thửa đất Mẫu H ví dụ ${i} mã ${i * 7919}` }));
    expect(loi(await taiTepTaiSan(xa.k, tepTaiSan([viDu, viDu, ...that(499)])))).toEqual([400, 'FILE_INVALID', 'Tệp có hơn 500 dòng dữ liệu. Chia thành nhiều tệp.']);
    const xt = await xemTruocOk(xa.k, [viDu, viDu, ...that(498)]);
    expect([xt.dem.tongDong, xt.dem.boQua, xt.dem.seTao]).toEqual([500, 2, 498]);
  });

  it('nhiều lượt xem trước cùng lúc của một tài khoản: cuối cùng đúng một lô chờ; lô bị thay xem lại thấy "đã hủy", không còn dòng nào, không thực hiện được', async () => {
    const xa = await xaMoi();
    const dau = await xemTruocOk(xa.k, [{ ten: 'Trụ sở cũ Mẫu H lô đầu' }]);
    const cung = await Promise.all(Array.from({ length: 6 }, (_, i) => taiTepTaiSan(xa.k, tepTaiSan([{ ten: `Trụ sở cũ Mẫu H song song ${i}` }]))));
    // Máy chủ đọc từng tệp một: lượt đến trong lúc lượt khác đang đọc bị trả 429. Lượt nào được nhận thì thay lô trước.
    const nhan = cung.filter((r) => r.status === 201).length;
    expect(nhan).toBeGreaterThanOrEqual(1);
    expect(cung.every((r) => r.status === 201 || r.status === 429)).toBe(true);
    const lo = await loCua(xa.donViId);
    expect(lo.length).toBe(1 + nhan);
    expect(lo.filter((l) => l.trangThai === 'CHO_XAC_NHAN').length).toBe(1);
    expect(lo.filter((l) => l.trangThai === 'DA_HUY').every((l) => l.nang < 200)).toBe(true);

    const xemLai = doi<XemTruocTaiSan>(await xa.k.get(`${GOC}/nhap/${dau.id}`));
    expect([xemLai.trangThai, xemLai.dong, xemLai.dem.tongDong, xemLai.dem.seTao]).toEqual(['DA_HUY', [], 0, 0]);
    expect(loi(await thucHienLo(xa.k, dau.id))).toEqual([409, 'INVALID_STATE', 'Lần nhập này đã bị hủy. Tải tệp lên lại.']);
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(0);
    // Lô chờ của tài khoản khác không bị đụng tới.
    const khac = await xaMoi();
    const cuaKhac = await xemTruocOk(khac.k, [{ ten: 'Trụ sở cũ Mẫu H của xã khác' }]);
    await xemTruocOk(xa.k, [{ ten: 'Trụ sở cũ Mẫu H lô cuối' }]);
    expect(doi<XemTruocTaiSan>(await khac.k.get(`${GOC}/nhap/${cuaKhac.id}`)).trangThai).toBe('CHO_XAC_NHAN');
    expect(doi<{ daThem: number }>(await thucHienLo(khac.k, cuaKhac.id))).toEqual({ daThem: 1 });
  });

  it('lô danh mục quá 24 giờ bị xóa ở lượt xem trước kế tiếp của bất kỳ ai; lô danh sách đơn vị quá 24 giờ chỉ còn vỏ; lô dạng cũ (còn dòng thô) không thực hiện được', async () => {
    const xa = await xaMoi();
    const khac = await xaMoi();
    const cu = await xemTruocOk(xa.k, [{ ten: 'Trụ sở cũ Mẫu H hôm qua' }]);
    const daLam = await xemTruocOk(khac.k, [{ ten: 'Trụ sở cũ Mẫu H đã thêm hôm qua' }]);
    doi(await thucHienLo(khac.k, daLam.id));
    const qt = dc.quanTri.k;
    const tepDs = await taoTepDanhSach([{ ten: 'Xã Mẫu H danh sách', tenDangNhap: 'dux_hds1' }]);
    const xtDs = doi<XemTruoc>(await qt.goi('POST', '/api/quan-tri/nhap-danh-sach/xem-truoc', { tho: { kieu: KIEU_XLSX, noiDung: tepDs }, headers: { 'X-Ten-Tep': 'danh-sach-mau.xlsx' } }), 201);
    const homKia = new Date(Date.now() - 25 * 3600 * 1000);
    await bo.db.loNhap.updateMany({ where: { id: { in: [cu.id, daLam.id, xtDs.id] } }, data: { taoLuc: homKia, hetHanLuc: new Date(homKia.getTime() + 30 * 60 * 1000) } });

    await xemTruocOk(dc.xaB.k, [{ ten: 'Trụ sở cũ Mẫu H hôm nay' }]);
    expect(await bo.db.loNhap.count({ where: { id: { in: [cu.id, daLam.id] } } })).toBe(0);
    expect((await xa.k.get(`${GOC}/nhap/${cu.id}`)).status).toBe(404);
    expect((await thucHienLo(xa.k, cu.id)).status).toBe(404);
    // Mục đã thêm từ lô hôm qua vẫn còn.
    expect(await bo.db.mucTaiSan.count({ where: { donViId: khac.donViId } })).toBe(1);
    // Lô danh sách đơn vị: vỏ còn, nội dung đã xóa, không thực hiện được.
    const voDs = await bo.db.loNhap.findUniqueOrThrow({ where: { id: xtDs.id } });
    expect(JSON.stringify(voDs.duLieu).length).toBeLessThan(200);
    expect(JSON.stringify(voDs.duLieu)).not.toContain('dux_hds1');
    const thDs = await qt.post(`/api/quan-tri/nhap-danh-sach/${xtDs.id}/thuc-hien`);
    expect([thDs.status, maLoi(thDs)]).toEqual([409, 'INVALID_STATE']);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'dux_hds1' } })).toBe(0);

    // Lô danh sách đơn vị dạng cũ (bản trước lưu cả dòng thô, không có `trongTen`): 409, không tạo tài khoản.
    const moi = doi<XemTruoc>(await qt.goi('POST', '/api/quan-tri/nhap-danh-sach/xem-truoc', { tho: { kieu: KIEU_XLSX, noiDung: tepDs }, headers: { 'X-Ten-Tep': 'danh-sach-mau.xlsx' } }), 201);
    const dl = (await bo.db.loNhap.findUniqueOrThrow({ where: { id: moi.id } })).duLieu as Record<string, unknown>;
    const { trongTen: _bo, ...dangCu } = dl;
    await bo.db.loNhap.update({ where: { id: moi.id }, data: { duLieu: { ...dangCu, tho: [{ soDong: 2, ten: 'Xã Mẫu H danh sách', tenDangNhap: 'dux_hds1' }] } } });
    const thCu = await qt.post(`/api/quan-tri/nhap-danh-sach/${moi.id}/thuc-hien`);
    expect(loi(thCu)).toEqual([409, 'CONFLICT', 'Danh sách đã thay đổi so với lúc xem trước. Tải tệp lên lại.']);
    expect(await bo.db.taiKhoan.count({ where: { tenDangNhap: 'dux_hds1' } })).toBe(0);
    // Lô danh mục dạng cũ (không có `muc`): 409, không thêm mục.
    const lo = await xemTruocOk(xa.k, [{ ten: 'Trụ sở cũ Mẫu H dạng cũ' }]);
    const dlTs = (await bo.db.loNhap.findUniqueOrThrow({ where: { id: lo.id } })).duLieu as Record<string, unknown>;
    const { muc: _muc, ...tsCu } = dlTs;
    await bo.db.loNhap.update({ where: { id: lo.id }, data: { duLieu: { ...tsCu, tho: [{ soDong: 2, ten: 'Trụ sở cũ Mẫu H dạng cũ' }] } } });
    const thTs = await thucHienLo(xa.k, lo.id);
    expect(loi(thTs)).toEqual([409, 'CONFLICT', 'Dữ liệu đã thay đổi so với lúc xem trước. Tải tệp lên lại.']);
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(0);
  });

  // Ngày tính từ GIỜ THẬT lúc chạy test, cách hôm nay vài ngày để không lệch theo múi giờ.
  // Sửa ngày 01/01/2027 (AUDIT.md mục 7.17, INFO-162 và D11-05): ca thứ tư của test dưới đây từng ghi cứng
  // `ngayXuLyXong: '2027-01-01'` với tên "đã xử lý xong không qua minh chứng". Cho tới hết 31/12/2026 ca đó nhận 409
  // chỉ vì ngày ấy còn ở TƯƠNG LAI (quy tắc "không được sau hôm nay" của biểu), không phải vì thiếu minh chứng. Từ
  // 01/01/2027 ngày ấy không còn ở tương lai, máy chủ trả 200 và thêm mục. Nay tách làm hai: ca "ngày ở tương lai" (đúng
  // điều mã đang kiểm) ở test này, và ca "không ở tương lai, không có minh chứng" ở test D11-05 ngay dưới.
  const ngayCachHomNay = (soNgay: number): string => new Date(Date.now() + soNgay * 24 * 3600 * 1000).toISOString().slice(0, 10);
  type SuaMuc = (m: Record<string, unknown>) => Record<string, unknown>;

  /** Xem trước một mục hợp lệ, sửa thẳng nội dung lô trong CSDL, rồi gọi thực hiện. */
  async function thucHienLoBiSua(xa: DonViThu, ten: string, doiMuc: SuaMuc): Promise<Response> {
    const lo = await xemTruocOk(xa.k, [{ ten: `Trụ sở cũ Mẫu H bị sửa (${ten})` }]);
    const dl = (await bo.db.loNhap.findUniqueOrThrow({ where: { id: lo.id } })).duLieu as { muc: Record<string, unknown>[] };
    expect(dl.muc.length, ten).toBe(1);
    await bo.db.loNhap.update({ where: { id: lo.id }, data: { duLieu: { ...dl, muc: dl.muc.map(doiMuc) } as object } });
    return thucHienLo(xa.k, lo.id);
  }

  it('nội dung lô bị sửa trong CSDL (tên quá dài, xã không được ghi, phương án lạ, ngày xử lý xong ở tương lai): lúc thực hiện kiểm lại từng mục, 409, không thêm mục nào', async () => {
    const xa = await xaMoi();
    const hong: [string, SuaMuc][] = [
      ['tên 301 ký tự', (m) => ({ ...m, ten: 'M'.repeat(301) })],
      ['địa bàn là xã khác', (m) => ({ ...m, diaBanIds: [dc.xaB.donViId] })],
      ['phương án lạ', (m) => ({ ...m, phuongAn: 'XOA_HET' })],
      ['ngày xử lý xong sau hôm nay', (m) => ({ ...m, phuongAn: 'CHUYEN_CONG_NANG', hanXuLy: ngayCachHomNay(400), ngayXuLyXong: ngayCachHomNay(3) })],
    ];
    for (const [ten, doiMuc] of hong) {
      const res = await thucHienLoBiSua(xa, ten, doiMuc);
      expect([res.status, maLoi(res)], ten).toEqual([409, 'CONFLICT']);
    }
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(0);
  });

  // D11-05 (Thấp, `backend`; AUDIT.md mục 7.17). TEST GIỮ ĐỎ CÓ CHỦ ĐÍCH cho tới khi mã được sửa.
  // Quy tắc của phần mềm: mục "đã xử lý xong" phải có minh chứng. Đường thêm từng mục giữ quy tắc này (mục mới chưa thể có
  // minh chứng nên ghi ngày xử lý xong là bị từ chối), và tệp Excel không có cột ngày xử lý xong. Nhưng bước thực hiện lô
  // chỉ kiểm lại quy tắc của biểu và địa bàn, không kiểm quy tắc minh chứng: lô bị sửa trong CSDL để mang ngày xử lý xong
  // không ở tương lai thì được nhận, và mục ra đời ở tình trạng đã xử lý xong mà không có minh chứng nào.
  // Muốn tới được đây phải ghi được thẳng vào CSDL; đường dùng thường (tệp Excel) không tạo ra lô như vậy.
  it('D11-05: lô bị sửa trong CSDL để ghi ngày xử lý xong (không ở tương lai) mà không có minh chứng: lúc thực hiện phải 409, không thêm mục nào', async () => {
    const xa = await xaMoi();
    const res = await thucHienLoBiSua(xa, 'đã xử lý xong không qua minh chứng', (m) => ({
      ...m,
      phuongAn: 'CHUYEN_CONG_NANG',
      hanXuLy: ngayCachHomNay(400),
      ngayXuLyXong: ngayCachHomNay(-3),
    }));
    expect([res.status, maLoi(res)]).toEqual([409, 'CONFLICT']);
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(0);
  });

  // Ghi chú ngày 01/01/2027 (AUDIT.md mục 7.18): test D11-05 ở trên đã tự xanh từ lượt sửa K1 (ARCHITECTURE.md mục 22.10
  // điểm 32), không sửa chữ nào của test. Lời "giữ đỏ có chủ đích" ở trên là của lúc mã chưa sửa, để nguyên làm dấu vết.
  //
  // K1b cùng lượt đó: bước thực hiện lô nay đọc nội dung lô qua một khuôn (đủ tám trường của mỗi mục, không trường lạ,
  // đúng kiểu; `dem.loi` và `dem.seTao` là số nguyên không âm) rồi kiểm lại từng mục bằng chính hàm kiểm của biểu, và ghi
  // giá trị ĐÃ CHUẨN HÓA. Trước lượt sửa, nhiều ca dưới đây ra 500 (lỗi không lường) hoặc 200 (ghi nguyên giá trị thô).
  // Kiểm toán đo 100 ca cho mỗi loại đơn vị; các test dưới giữ lại những ca đổi kết quả, cho cả đơn vị xã VÀ đơn vị sở.
  // Muốn tới được đây phải ghi được thẳng vào CSDL; đường dùng thường (tệp Excel) không tạo ra lô như vậy.
  const CAU_DA_THAY_DOI = 'Dữ liệu đã thay đổi so với lúc xem trước. Tải tệp lên lại.';
  type NoiDungLo = { muc: Record<string, unknown>[]; dem: Record<string, unknown>; [k: string]: unknown };
  type SuaLo = (dl: NoiDungLo) => unknown;
  type LoaiDv = 'xã' | 'sở';
  /** Sửa mục đầu tiên của lô. */
  const mucDau = (f: SuaMuc): SuaLo => (dl) => ({ ...dl, muc: [f({ ...dl.muc[0] })] });
  const boTruong = (k: string): SuaLo => mucDau((m) => Object.fromEntries(Object.entries(m).filter(([khoa]) => khoa !== k)));
  const CO_PHUONG_AN = { phuongAn: 'CHUYEN_CONG_NANG', hanXuLy: ngayCachHomNay(400) };

  /** Xem trước một mục hợp lệ, ghi đè NGUYÊN nội dung lô (kể cả nội dung không đúng khuôn), rồi gọi thực hiện. */
  async function thucHienLoGhiDe(dv: DonViThu, loai: LoaiDv, ten: string, sua: SuaLo): Promise<{ res: Response; loId: string; tenMuc: string }> {
    const tenMuc = `Trụ sở cũ Mẫu H ghi đè (${ten})`;
    // Đơn vị sở phải ghi xã, phường của mục; đơn vị xã thì không ghi (mục tự thuộc chính xã đó).
    const lo = await xemTruocOk(dv.k, [{ ten: tenMuc, ...(loai === 'sở' ? { diaBan: dc.xaA.tenDonVi } : {}) }]);
    const goc = (await bo.db.loNhap.findUniqueOrThrow({ where: { id: lo.id } })).duLieu as NoiDungLo;
    expect(goc.muc.length, ten).toBe(1);
    // Ghi thẳng chuỗi JSON: đường ghi của Prisma không nhận được nội dung là null hay không phải đối tượng.
    await bo.db.$executeRawUnsafe('UPDATE lo_nhap SET duLieu = ? WHERE id = ?', JSON.stringify(sua(structuredClone(goc))), lo.id);
    return { res: await thucHienLo(dv.k, lo.id), loId: lo.id, tenMuc };
  }
  const trangThaiLo = async (id: string): Promise<string | undefined> =>
    ((await bo.db.$queryRawUnsafe('SELECT trangThai FROM lo_nhap WHERE id = ?', id)) as { trangThai: string }[])[0]?.trangThai;

  // Cột ghi chú: kết quả ĐO ĐƯỢC ở bản trước lượt sửa (commit 73d52a6), để biết ca nào canh điều gì.
  const LO_SAI_DANG: [string, SuaLo][] = [
    ['loại lạ', mucDau((m) => ({ ...m, loai: 'XE_CO' }))], // trước: 500
    ['loại là null', mucDau((m) => ({ ...m, loai: null }))], // trước: 500
    ['phương án lạ kèm hạn hợp lệ', mucDau((m) => ({ ...m, phuongAn: 'XOA_HET', hanXuLy: ngayCachHomNay(400) }))], // trước: 500
    ['diaBanIds là null', mucDau((m) => ({ ...m, diaBanIds: null }))], // trước: xã 500, sở 409
    ['diaBanIds thiếu', boTruong('diaBanIds')], // trước: xã 500, sở 409
    ['diaBanIds là chuỗi', mucDau((m) => ({ ...m, diaBanIds: 'abc' }))], // trước: 409
    ['diaBanIds là đối tượng', mucDau((m) => ({ ...m, diaBanIds: {} }))], // trước: xã 409, sở 500
    ['diaBanIds chứa chuỗi số', mucDau((m) => ({ ...m, diaBanIds: (m.diaBanIds as number[]).map(String) }))], // trước: 409
    ['hạn là chuỗi rỗng, có phương án', mucDau((m) => ({ ...m, phuongAn: 'CHUYEN_CONG_NANG', hanXuLy: '' }))], // trước: 409
    ['ngày xử lý xong là hôm nay', mucDau((m) => ({ ...m, ...CO_PHUONG_AN, ngayXuLyXong: ngayCachHomNay(0) }))], // trước: 200, thêm mục (D11-05)
    ['thiếu trường phuongAnKhac', boTruong('phuongAnKhac')], // trước: 200, thêm mục
    ['thiếu trường hanXuLy', boTruong('hanXuLy')], // trước: 200, thêm mục
    ['thiếu trường ngayXuLyXong', boTruong('ngayXuLyXong')], // trước: 200, thêm mục
    ['thiếu trường loai', boTruong('loai')], // trước: 500
    ['trường lạ ma', mucDau((m) => ({ ...m, ma: 'ND-9999' }))], // trước: 200, thêm mục
    ['trường lạ tinhTrang', mucDau((m) => ({ ...m, tinhTrang: 'DA_XU_LY_XONG' }))], // trước: 200, thêm mục
    ['trường lạ laMau', mucDau((m) => ({ ...m, laMau: true }))], // trước: 200, thêm mục
    ['mục là null', (dl) => ({ ...dl, muc: [null] })], // trước: 500
    ['mục là chuỗi', (dl) => ({ ...dl, muc: ['abc'] })], // trước: 409
    ['muc là null', (dl) => ({ ...dl, muc: null })], // trước: 500
    ['dem là null', (dl) => ({ ...dl, dem: null })], // trước: 500
    ['dem thiếu', (dl) => Object.fromEntries(Object.entries(dl).filter(([k]) => k !== 'dem'))], // trước: 500
    ['dem.seTao là chuỗi', (dl) => ({ ...dl, dem: { ...dl.dem, seTao: '1' } })], // trước: 409
    ['dem.loi là null', (dl) => ({ ...dl, dem: { ...dl.dem, loi: null } })], // trước: 200, thêm mục
    ['dem.loi âm', (dl) => ({ ...dl, dem: { ...dl.dem, loi: -1 } })], // trước: 200, thêm mục
    ['cả nội dung là null', () => null], // trước: 500
    ['cả nội dung là mảng', () => []], // trước: 500
    ['tên là số', mucDau((m) => ({ ...m, ten: 123 }))], // trước: 500
  ];

  for (const loai of ['xã', 'sở'] as const) {
    it(`K1b, đơn vị ${loai}: ${LO_SAI_DANG.length} ca lô sai dạng trong CSDL đều 409 đúng câu, không ca nào 500; không thêm mục nào; lô vẫn chờ xác nhận`, async () => {
      // Một đơn vị mới cho cả loạt: mỗi ca một lượt xem trước, dưới mức 30 lượt mỗi 15 phút của một tài khoản.
      expect(LO_SAI_DANG.length).toBeLessThan(30);
      const dv = loai === 'xã' ? await xaMoi() : await soMoi();
      for (const [ten, sua] of LO_SAI_DANG) {
        const { res, loId } = await thucHienLoGhiDe(dv, loai, ten, sua);
        expect(loi(res), `${loai}: ${ten}`).toEqual([409, 'CONFLICT', CAU_DA_THAY_DOI]);
        expect(await trangThaiLo(loId), `${loai}: ${ten}`).toBe('CHO_XAC_NHAN');
      }
      expect(await bo.db.mucTaiSan.count({ where: { donViId: dv.donViId } })).toBe(0);
    }, 60_000);

    it(`K1b, đơn vị ${loai}: lô bị sửa nhưng còn đúng nghiệp vụ thì được nhận, và giá trị ghi xuống là giá trị đã chuẩn hóa (không ghi nguyên chuỗi thô)`, async () => {
      const dv = loai === 'xã' ? await xaMoi() : await soMoi();
      const diaBanDung = [loai === 'xã' ? dv.donViId : dc.xaA.donViId];
      const mucCua = async (ten: string) => bo.db.mucTaiSan.findFirstOrThrow({ where: { donViId: dv.donViId, ten }, include: { diaBan: true } });

      // Hạn, ngày xử lý xong và phương án khác là chuỗi rỗng khi chưa có phương án: ghi xuống là null (trước lượt sửa ghi '').
      const rong = await thucHienLoGhiDe(dv, loai, 'ba chuỗi rỗng', mucDau((m) => ({ ...m, hanXuLy: '', ngayXuLyXong: '', phuongAnKhac: '' })));
      expect(rong.res.status, 'ba chuỗi rỗng').toBe(200);
      const mucRong = await mucCua(rong.tenMuc);
      expect([mucRong.hanXuLy, mucRong.ngayXuLyXong, mucRong.phuongAnKhac, mucRong.tinhTrang]).toEqual([null, null, null, 'CHUA_CO_PHUONG_AN']);
      expect(mucRong.diaBan.map((d) => d.diaBanId)).toEqual(diaBanDung);

      // Tên thừa khoảng trắng, viết rời dấu, có ký tự vô hình: ghi xuống gọn, liền dấu (trước lượt sửa ghi nguyên chuỗi thô).
      const tenGon = 'Trụ sở cũ Mẫu H ghi đè thô';
      const tenTho = `  ${tenGon.replace(/ /g, '   ')}\u200B  `.normalize('NFD');
      expect(tenTho).not.toBe(tenGon);
      const tho = await thucHienLoGhiDe(dv, loai, 'tên thô', mucDau((m) => ({ ...m, ten: tenTho })));
      expect(tho.res.status, 'tên thô').toBe(200);
      expect(await bo.db.mucTaiSan.count({ where: { donViId: dv.donViId, ten: tenTho } })).toBe(0);
      const mucTho = await mucCua(tenGon);
      expect(mucTho.ten).toBe(tenGon.normalize('NFC'));
      expect(mucTho.diaBan.map((d) => d.diaBanId)).toEqual(diaBanDung);

      // Hiện trạng có ký tự điều khiển và xuống dòng kiểu Windows: ký tự điều khiển bị bỏ, xuống dòng về một dạng.
      const dieuKhien = await thucHienLoGhiDe(dv, loai, 'hiện trạng có ký tự điều khiển', mucDau((m) => ({ ...m, hienTrang: 'Bỏ trống\u0001 (mẫu).\r\nDòng hai.' })));
      expect(dieuKhien.res.status, 'hiện trạng có ký tự điều khiển').toBe(200);
      expect((await mucCua(dieuKhien.tenMuc)).hienTrang).toBe('Bỏ trống (mẫu).\nDòng hai.');

      // Lô không bị sửa: vẫn nhận như trước.
      const nguyen = await thucHienLoGhiDe(dv, loai, 'không sửa gì', (dl) => dl);
      expect(nguyen.res.status, 'không sửa gì').toBe(200);
      expect(await trangThaiLo(nguyen.loId)).toBe('DA_THUC_HIEN');
      expect(await bo.db.mucTaiSan.count({ where: { donViId: dv.donViId } })).toBe(4);
    }, 60_000);
  }

  it('K1b, điều biết mà giữ (AUDIT.md mục 7.18): nội dung lô không phải JSON thì Prisma không đọc được dòng đó, trả 500 với câu chung, không lộ chi tiết, không thêm mục', async () => {
    // Ghi ở đây để ai sửa chỗ này sau thì thấy ngay: hai ca này hỏng TRƯỚC khi tới khuôn của K1b (ở bước đọc lô).
    const xa = await xaMoi();
    for (const tho of ['{', '']) {
      const lo = await xemTruocOk(xa.k, [{ ten: `Trụ sở cũ Mẫu H nội dung hỏng ${tho.length}` }]);
      await bo.db.$executeRawUnsafe('UPDATE lo_nhap SET duLieu = ? WHERE id = ?', tho, lo.id);
      const res = await thucHienLo(xa.k, lo.id);
      expect([res.status, maLoi(res)], JSON.stringify(tho)).toEqual([500, 'INTERNAL_ERROR']);
      // Câu trả về là câu chung của hệ thống: không tên bảng, không câu lệnh, không đường dẫn.
      expect(cauLoi(res) ?? '').toMatch(/^Hệ thống gặp lỗi\./);
      expect(JSON.stringify(res.body)).not.toMatch(/lo_nhap|duLieu|prisma|SELECT|\/home\/|node_modules|at .*\(/i);
      // Dòng hỏng phải dọn bằng tay: đưa về nội dung đọc được để các lượt xem trước sau của test không vướng.
      await bo.db.$executeRawUnsafe("UPDATE lo_nhap SET duLieu = '{}' WHERE id = ?", lo.id);
    }
    expect(await bo.db.mucTaiSan.count({ where: { donViId: xa.donViId } })).toBe(0);
  });
});
