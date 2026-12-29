// Đợt 3: tệp báo cáo đã ký số (ARCHITECTURE.md mục 18.5, 18.8 điểm 6, 18.15 điểm 11; mục 17.3.7; đặc tả mục 9, 12):
// chỉ PDF, tối đa 20 MB, lưu ngoài thư mục công khai, thay và xóa theo trạng thái báo cáo, X-Phien-Ban, 429, 507.
// Kho tệp là thư mục tạm NGOÀI kho mã. Các ca "đang tải dở" dùng máy chủ HTTP thật trên cổng tự chọn và socket thô.
import { createHash, randomUUID } from 'node:crypto';
import { readFileSync, rmSync } from 'node:fs';
import path from 'node:path';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import type { BaoCaoQuy } from '@/core/kieu';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { MB, doi, idNhiemVu, pdfCo, pdfMau, taiTep } from './helpers/dot-2';
import {
  datNenDaXacNhan,
  datNgayNghiepVu,
  dienDu,
  dienVaGui,
  ganTepBaoCao,
  guiBaoCao,
  huyXacNhanBaoCao,
  khoiTaoDot3,
  layBaoCao,
  luuBaoCao,
  maKiem,
  moKy,
  traLaiBaoCao,
  veNgayThat,
  xacNhanBaoCao,
  xoaTepBaoCao,
} from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { cauLoi, maLoi, vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { choDen, lietKe, moCong, moTaiTho, tepChinhThuc, tepTam } from './helpers/tai-tho';
import type { MayChuThu, TaiTho } from './helpers/tai-tho';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const CAU_KHONG_PHAI_PDF = 'Tệp này không phải PDF hợp lệ. Mở tệp rồi lưu hoặc in lại thành PDF, sau đó tải lên lại.';
const CAU_QUA_LON = 'Tệp vượt quá 20 MB.';
const CAU_DANG_TAI = 'Tài khoản này đang tải một tệp khác lên. Chờ xong rồi tải tiếp.';
const Q1 = { ngayKy: '2027-04-02' } as const;

const loi = (res: Response): [number, string | undefined, string | undefined] => [res.status, maLoi(res), cauLoi(res)];
const sha256 = (b: Buffer): string => createHash('sha256').update(b).digest('hex');
const khoRieng = (): string => path.join(inject('thuMucTam'), `tep-bao-cao-${randomUUID()}`);

interface San {
  bo: BoThu;
  danCu: DanCu;
  ky: KyDot3;
  qt: Khach;
  td: Khach;
  dong(): Promise<void>;
}
/** Một hệ thống riêng với kho tệp riêng, quý I/2027 đã mở. */
async function dungSan(env: Record<string, unknown> = {}): Promise<San> {
  const bo = await dungUngDung({ env: { THU_MUC_TEP: khoRieng(), ...env } });
  const danCu = await dungDanCu(bo);
  const ky = await khoiTaoDot3(bo);
  const qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  const td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  datNgayNghiepVu('2027-04-05');
  doi(await moKy(qt, ky.quy[1]));
  return {
    bo,
    danCu,
    ky,
    qt,
    td,
    dong: async () => {
      await bo.dong();
      rmSync(bo.env.THU_MUC_TEP, { recursive: true, force: true });
    },
  };
}
let soDv = 0;
async function donViMoi(s: San) {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(s.bo.db, `Xã Mẫu tệp báo cáo ${n}`, `dux_tbc${n}`);
  await datNenDaXacNhan(s.bo, s.ky, tk.donViId!);
  return { tk, k: await vao(s.bo.app, tk.tenDangNhap, tk.matKhau), donViId: tk.donViId! };
}

let s: San;
beforeAll(async () => {
  s = await dungSan();
});
afterEach(() => veNgayThat());
afterAll(async () => {
  veNgayThat();
  await s.dong();
});

describe('Gắn, thay, xóa tệp báo cáo (18.5)', () => {
  it('gắn tệp khi chưa lưu lần nào (phienBan 0): tạo báo cáo nháp; tệp nằm trong kho ngoài kho mã, tên ngẫu nhiên; CSDL và nhật ký ghi đúng', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, tk, donViId } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const truoc = tepChinhThuc(kho);
    const d0 = await layBaoCao(k, s.ky.quy[1]);
    expect([d0.id, d0.trangThai, d0.phienBan, d0.tep]).toEqual([null, null, 0, null]);
    const tep = pdfMau('lan-dau');
    const d = doi<BaoCaoQuy>(await ganTepBaoCao(k, s.ky.quy[1], tep, { phienBan: 0, tenTep: 'Báo cáo quý I (mẫu).pdf' }));
    expect([d.trangThai, d.phienBan, typeof d.id]).toEqual(['NHAP', 1, 'number']);
    // DTO của tệp chỉ có ba trường: không mã băm, không tên lưu, không đường dẫn, không người tải.
    expect(d.tep).toEqual({ id: expect.any(Number), tenGoc: 'Báo cáo quý I (mẫu).pdf', kichThuoc: tep.length });
    const dong = await s.bo.db.tep.findUniqueOrThrow({ where: { id: d.tep!.id } });
    expect([dong.donViId, dong.taiLenBoiId, dong.kichThuoc, dong.bam]).toEqual([donViId, tk.id, tep.length, sha256(tep)]);
    expect(dong.maLuu).toMatch(/^[0-9a-f]{32}$/);
    const moi = tepChinhThuc(kho).filter((t) => !truoc.includes(t));
    expect(moi).toEqual([`${dong.maLuu.slice(0, 2)}/${dong.maLuu}.pdf`]);
    expect(Buffer.compare(readFileSync(path.join(kho, moi[0]!)), tep)).toBe(0);
    expect(tepTam(kho)).toEqual([]);
    // Kho không nằm trong thư mục mã (nên không bao giờ được phục vụ như tệp tĩnh).
    expect(path.resolve(kho).startsWith(path.resolve(THU_MUC_GOC) + path.sep)).toBe(false);
    for (const url of [`/${moi[0]}`, `/tep/${moi[0]}`, `/api/tep/${dong.maLuu}`, `/du-lieu/tep/${moi[0]}`]) {
      const res = await k.get(url, { nhiPhan: true });
      expect([400, 404], url).toContain(res.status);
    }
    const nk = await s.bo.db.nhatKy.findMany({ where: { doiTuong: `tep:${dong.id}` } });
    expect(nk.map((n) => [n.hanhDong, n.tenDangNhap])).toEqual([['tep.tai_len', tk.tenDangNhap]]);
    expect(nk[0]!.chiTiet).toEqual({ maDonVi: donViId, kichThuoc: tep.length, maBamTep: sha256(tep) });
    expect(JSON.stringify(nk)).not.toContain('Báo cáo quý I');
  });

  it('thay tệp: tệp cũ bị xóa khỏi kho và CSDL, mã tệp cũ → 404 với mọi người; nhật ký có tải lên và xóa; xóa tệp rồi gửi → chặn vì thiếu tệp', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const d1 = await dienDu(k, s.ky.quy[1], { ...Q1, tepNhan: 'cu' });
    const cu = await s.bo.db.tep.findUniqueOrThrow({ where: { id: d1.tep!.id } });
    const d2 = doi<BaoCaoQuy>(await ganTepBaoCao(k, s.ky.quy[1], pdfMau('moi'), { phienBan: d1.phienBan }));
    expect(d2.tep!.id).not.toBe(d1.tep!.id);
    expect(d2.phienBan).toBe(d1.phienBan + 1);
    expect(await s.bo.db.tep.findUnique({ where: { id: cu.id } })).toBeNull();
    expect(lietKe(kho)).not.toContain(`${cu.maLuu.slice(0, 2)}/${cu.maLuu}.pdf`);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(1);
    for (const nguoi of [k, s.td]) expect((await nguoi.get(`/api/tep/${cu.id}`)).status).toBe(404);
    const moi = await k.get(`/api/tep/${d2.tep!.id}`, { nhiPhan: true });
    expect([moi.status, Buffer.compare(moi.body as Buffer, pdfMau('moi'))]).toEqual([200, 0]);
    const nk = await s.bo.db.nhatKy.findMany({ where: { hanhDong: { startsWith: 'tep.' }, tenDangNhap: `dux_tbc${soDv}` }, orderBy: { id: 'asc' } });
    expect(nk.map((n) => [n.hanhDong, n.doiTuong])).toEqual([
      ['tep.tai_len', `tep:${cu.id}`],
      // Cùng một giao dịch: dòng tệp cũ bị xóa trước, rồi mới ghi dòng "tải lên" của tệp mới.
      ['tep.xoa', `tep:${cu.id}`],
      ['tep.tai_len', `tep:${d2.tep!.id}`],
    ]);

    // Xóa tệp.
    const d3 = doi<BaoCaoQuy>(await xoaTepBaoCao(k, s.ky.quy[1], d2.phienBan));
    expect([d3.tep, d3.phienBan, d3.trangThai]).toEqual([null, d2.phienBan + 1, 'NHAP']);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(0);
    expect((await k.get(`/api/tep/${d2.tep!.id}`)).status).toBe(404);
    expect(loi(await xoaTepBaoCao(k, s.ky.quy[1], d3.phienBan))).toEqual([404, 'NOT_FOUND', 'Báo cáo này chưa có tệp.']);
    expect(maKiem(d3)).toContain('C5:tep');
    const gui = await guiBaoCao(k, s.ky.quy[1], d3.phienBan);
    expect([gui.status, maLoi(gui)]).toEqual([422, 'KIEM_TRA_KHONG_DAT']);
    // Gắn lại thì gửi được.
    doi(await ganTepBaoCao(k, s.ky.quy[1], pdfMau('lai')));
    expect(doi<BaoCaoQuy>(await guiBaoCao(k, s.ky.quy[1])).trangThai).toBe('DA_GUI');
  });

  it('báo cáo đã gửi, đã xác nhận: không thay, không xóa được tệp (409), tệp còn nguyên; bị trả lại thì thay và xóa được', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const g = await dienVaGui(k, s.ky.quy[1], { ...Q1, tepNhan: 'da-gui' });
    const truoc = lietKe(kho);
    const CAU = 'Báo cáo đã gửi nên không sửa được. Cần sửa thì đề nghị Phòng 2 trả lại.';
    expect(loi(await ganTepBaoCao(k, s.ky.quy[1], pdfMau('chen'), { phienBan: g.phienBan }))).toEqual([409, 'INVALID_STATE', CAU]);
    expect(loi(await xoaTepBaoCao(k, s.ky.quy[1], g.phienBan))).toEqual([409, 'INVALID_STATE', CAU]);
    const xn = doi<BaoCaoQuy>(await xacNhanBaoCao(s.td, g.id!, g.phienBan));
    expect((await ganTepBaoCao(k, s.ky.quy[1], pdfMau('chen-2'), { phienBan: xn.phienBan })).status).toBe(409);
    expect((await xoaTepBaoCao(k, s.ky.quy[1], xn.phienBan)).status).toBe(409);
    expect(lietKe(kho)).toEqual(truoc);
    expect((await layBaoCao(k, s.ky.quy[1])).tep!.id).toBe(g.tep!.id);
    // Phòng 2 không có đường nào thay, xóa tệp của đơn vị.
    for (const [pt, url] of [
      ['PUT', `/api/bao-cao-quy/cua-toi/${s.ky.quy[1]}/tep`],
      ['DELETE', `/api/bao-cao-quy/cua-toi/${s.ky.quy[1]}/tep`],
      ['DELETE', `/api/tep/${g.tep!.id}`],
      ['PUT', `/api/tham-dinh/bao-cao-quy/${g.id}/tep`],
    ] as const) {
      const res = await s.td.goi(pt, url, pt === 'PUT' ? { tho: { kieu: 'application/pdf', noiDung: pdfMau('p2') }, headers: { 'X-Phien-Ban': String(xn.phienBan) } } : { body: { phienBan: xn.phienBan } });
      expect([403, 404], `${pt} ${url}`).toContain(res.status);
    }
    expect(lietKe(kho)).toEqual(truoc);
    // Hủy xác nhận, trả lại: đơn vị thay được.
    const huy = doi<BaoCaoQuy>(await huyXacNhanBaoCao(s.td, xn.id!, xn.phienBan));
    const tra = doi<BaoCaoQuy>(await traLaiBaoCao(s.td, huy.id!, huy.phienBan));
    const thay = doi<BaoCaoQuy>(await ganTepBaoCao(k, s.ky.quy[1], pdfMau('sau-tra-lai'), { phienBan: tra.phienBan }));
    expect([thay.trangThai, thay.tep!.id !== g.tep!.id]).toEqual(['TRA_LAI', true]);
    expect(doi<BaoCaoQuy>(await xoaTepBaoCao(k, s.ky.quy[1], thay.phienBan)).tep).toBeNull();
  });
});

describe('Chỉ nhận PDF, tối đa 20 MB (đặc tả mục 9, 12)', () => {
  it('không phải PDF (sai Content-Type, sai nội dung, dưới 100 byte, thiếu %%EOF) → 400 FILE_INVALID; báo cáo và kho không đổi', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const d = await dienDu(k, s.ky.quy[1], { ...Q1, tepNhan: 'giu-nguyen' });
    const truoc = lietKe(kho);
    const url = `/api/bao-cao-quy/cua-toi/${s.ky.quy[1]}/tep`;
    const dau = { 'X-Phien-Ban': String(d.phienBan), 'X-Ten-Tep': 'bao-cao.pdf' };
    for (const kieu of ['application/octet-stream', 'text/html', 'application/json', 'image/png', 'application/x-pdf', 'application/pdfx', 'multipart/form-data; boundary=x']) {
      const res = await k.goi('PUT', url, { tho: { kieu, noiDung: pdfMau('dung-pdf') }, headers: dau });
      expect(loi(res), kieu).toEqual([400, 'FILE_INVALID', 'Chỉ nhận tệp PDF.']);
    }
    const nhung = pdfMau('x');
    const SAI: [string, Buffer][] = [
      ['tệp Word đổi đuôi', Buffer.concat([Buffer.from('PK\x03\x04', 'latin1'), Buffer.alloc(300, 0x41)])],
      ['trang HTML', Buffer.from(`<html><script>alert(1)</script>${' '.repeat(200)}</html>`)],
      ['chữ thường', Buffer.from('Không phải PDF (mẫu). '.repeat(20))],
      ['PDF dưới 100 byte', Buffer.from('%PDF-1.4\n%%EOF\n', 'latin1')],
      ['PDF thiếu %%EOF', Buffer.concat([Buffer.from('%PDF-1.4\n', 'latin1'), Buffer.alloc(400, 0x20)])],
      ['%PDF- không ở đầu', Buffer.concat([Buffer.from(' ', 'latin1'), nhung])],
      ['chương trình', Buffer.concat([Buffer.from('MZ\x90\x00', 'latin1'), Buffer.alloc(300, 0), Buffer.from('%%EOF')])],
      ['rỗng', Buffer.alloc(0)],
    ];
    for (const [ten, noiDung] of SAI) {
      const res = await k.goi('PUT', url, { tho: { kieu: 'application/pdf', noiDung }, headers: dau });
      expect(loi(res), ten).toEqual([400, 'FILE_INVALID', CAU_KHONG_PHAI_PDF]);
    }
    expect(lietKe(kho)).toEqual(truoc);
    const sau = await layBaoCao(k, s.ky.quy[1]);
    expect([sau.phienBan, sau.tep]).toEqual([d.phienBan, d.tep]);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(1);
    // JSON gửi vào tuyến tệp (kiểu application/pdf nhưng thân là JSON) cũng không thành tệp.
    expect((await k.goi('PUT', url, { tho: { kieu: 'application/pdf', noiDung: JSON.stringify({ phienBan: d.phienBan }) }, headers: dau })).status).toBe(400);
  });

  it('đúng 20 MB thì nhận; 20 MB + 1 byte → 413 "Tệp vượt quá 20 MB.", tệp đang có không bị đụng', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const d = doi<BaoCaoQuy>(await ganTepBaoCao(k, s.ky.quy[1], pdfCo(20 * MB, 'vua-khit'), { phienBan: 0 }));
    expect(d.tep!.kichThuoc).toBe(20 * MB);
    const truoc = lietKe(kho);
    expect(loi(await ganTepBaoCao(k, s.ky.quy[1], pdfCo(20 * MB + 1, 'qua'), { phienBan: d.phienBan }))).toEqual([413, 'PAYLOAD_TOO_LARGE', CAU_QUA_LON]);
    expect(lietKe(kho)).toEqual(truoc);
    const sau = await layBaoCao(k, s.ky.quy[1]);
    expect([sau.tep!.id, sau.phienBan]).toEqual([d.tep!.id, d.phienBan]);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(1);
    doi(await xoaTepBaoCao(k, s.ky.quy[1]));
  });

  it('tên tệp chỉ để hiển thị: tên có đường dẫn, ký tự điều khiển không đổi nơi lưu; tên sai mã hóa hoặc quá dài → 400', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    let d = await layBaoCao(k, s.ky.quy[1]);
    for (const ten of ['../../../etc/passwd', '..\\..\\windows\\system32\\x.pdf', 'a/b/c.pdf', 'bao-cao\r\nSet-Cookie: x=1.pdf', '<script>alert(1)</script>.pdf', 'con.pdf\u0000.exe']) {
      d = doi<BaoCaoQuy>(await ganTepBaoCao(k, s.ky.quy[1], pdfMau(`ten-${ten.length}`), { phienBan: d.phienBan, tenTep: ten }));
      expect(d.tep!.tenGoc, ten).toMatch(/\.pdf$/);
      expect(d.tep!.tenGoc, ten).not.toMatch(/[\\/\r\n\u0000]/);
      const tai = await k.get(`/api/tep/${d.tep!.id}`, { nhiPhan: true });
      expect(tai.status).toBe(200);
      expect(tai.headers['content-disposition']).toMatch(new RegExp(`^attachment; filename="tep-${d.tep!.id}\\.pdf"; filename\\*=UTF-8''[A-Za-z0-9\\-._~%!]+$`));
      expect(tai.headers['set-cookie']).toBeUndefined();
    }
    // Mọi tệp chỉ nằm ở <2 hex>/<32 hex>.pdf trong kho.
    for (const t of tepChinhThuc(kho)) expect(t).toMatch(/^[0-9a-f]{2}\/[0-9a-f]{32}\.pdf$/);
    const url = `/api/bao-cao-quy/cua-toi/${s.ky.quy[1]}/tep`;
    for (const ten of ['%E0%A4%A', '%', 'x'.repeat(201)]) {
      const res = await k.goi('PUT', url, { tho: { kieu: 'application/pdf', noiDung: pdfMau('sai-ten') }, headers: { 'X-Phien-Ban': String(d.phienBan), 'X-Ten-Tep': ten } });
      expect(res.status, ten.slice(0, 12)).toBe(400);
    }
    expect((await layBaoCao(k, s.ky.quy[1])).phienBan).toBe(d.phienBan);
  });
});

describe('Header X-Phien-Ban của tuyến gắn tệp (18.5)', () => {
  it('thiếu hoặc sai dạng → 400 nêu đúng trường; phiên bản cũ → 409; không tệp nào nằm lại trong kho', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const d = doi<BaoCaoQuy>(await luuBaoCao(k, s.ky.quy[1], { khoKhan: 'Có bản ghi (mẫu)' }));
    const truoc = lietKe(kho);
    const url = `/api/bao-cao-quy/cua-toi/${s.ky.quy[1]}/tep`;
    const gui = (phienBan: string | null) =>
      k.goi('PUT', url, { tho: { kieu: 'application/pdf', noiDung: pdfMau('pb') }, headers: { 'X-Ten-Tep': 'x.pdf', ...(phienBan === null ? {} : { 'X-Phien-Ban': phienBan }) } });
    for (const pb of [null, 'abc', '-1', '1.5', '01', '1e3', '0x1', '9999999999', '1,2', 'null', 'NaN', '１']) {
      const res = await gui(pb === '１' ? encodeURIComponent(pb) : pb);
      expect(loi(res), String(pb)).toEqual([400, 'VALIDATION_ERROR', 'Thiếu hoặc sai phiên bản của báo cáo.']);
      expect((res.body as { error: { details: { path: string }[] } }).error.details[0]!.path).toBe('X-Phien-Ban');
    }
    for (const pb of [d.phienBan - 1, d.phienBan + 1, 0]) expect(maLoi(await gui(String(pb))), String(pb)).toBe('CONFLICT');
    expect(lietKe(kho)).toEqual(truoc);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(0);
    expect((await layBaoCao(k, s.ky.quy[1])).phienBan).toBe(d.phienBan);
    // Phiên bản trong thân hay trong chuỗi truy vấn không được nhận thay header.
    expect((await k.goi('PUT', `${url}?phienBan=${d.phienBan}`, { tho: { kieu: 'application/pdf', noiDung: pdfMau('pb') } })).status).toBe(400);
    expect(doi<BaoCaoQuy>(await gui(String(d.phienBan))).tep).not.toBeNull();
  });

  it('hai thẻ trình duyệt cùng gắn tệp với một phiên bản: đúng một lượt thành công, kho chỉ có một tệp của báo cáo', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId, tk } = await donViMoi(s);
    const kho = s.bo.env.THU_MUC_TEP;
    const d = doi<BaoCaoQuy>(await luuBaoCao(k, s.ky.quy[1], { khoKhan: 'Hai thẻ (mẫu)' }));
    const the2 = await vao(s.bo.app, tk.tenDangNhap, tk.matKhau);
    const truoc = tepChinhThuc(kho).length;
    const kq = await Promise.all([
      ganTepBaoCao(k, s.ky.quy[1], pdfMau('the-1'), { phienBan: d.phienBan }),
      ganTepBaoCao(the2, s.ky.quy[1], pdfMau('the-2'), { phienBan: d.phienBan }),
    ]);
    const ma = kq.map((r) => r.status).sort();
    // Lượt thua bị từ chối vì sai phiên bản (409) hoặc vì tài khoản đang tải tệp khác (429).
    expect(ma[0]).toBe(200);
    expect([409, 429]).toContain(ma[1]);
    await choDen(() => tepTam(kho).length === 0, 'tệp tạm được dọn');
    expect(tepChinhThuc(kho).length).toBe(truoc + 1);
    expect(await s.bo.db.tep.count({ where: { donViId } })).toBe(1);
    const sau = await layBaoCao(k, s.ky.quy[1]);
    expect(sau.phienBan).toBe(d.phienBan + 1);
    expect(sau.tep!.id).toBe((await s.bo.db.tep.findFirstOrThrow({ where: { donViId } })).id);
  });
});

describe('Hạn mức dung lượng với tệp báo cáo → 507 (17.3.7, 18.15 điểm 11)', () => {
  const CAU_DON_VI_DAY = 'Dung lượng tệp của đơn vị đã đầy. Xóa bớt tệp không cần hoặc báo Ban Nội chính.';
  let r: San;
  beforeAll(async () => {
    r = await dungSan({ TEP_MOI_DON_VI_MB: 1 });
  });
  afterAll(async () => {
    await r.dong();
  });

  it('tệp báo cáo tính chung hạn mức với minh chứng của đơn vị: vượt → 507, không tệp nào nằm lại; đơn vị khác không bị ảnh hưởng', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(r);
    const khac = await donViMoi(r);
    const kho = r.bo.env.THU_MUC_TEP;
    datNgayNghiepVu('2026-06-15');
    doi(await taiTep(k, await idNhiemVu(r.bo.db, 'CHUNG-02'), pdfCo(600_000, 'minh-chung')), 201);
    datNgayNghiepVu('2027-04-05');
    const truoc = lietKe(kho);
    const res = await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'bao-cao'), { phienBan: 0 });
    expect(loi(res)).toEqual([507, 'STORAGE_FULL', CAU_DON_VI_DAY]);
    expect(lietKe(kho)).toEqual(truoc);
    expect(await r.bo.db.tep.count({ where: { donViId } })).toBe(1);
    // Bị từ chối thì báo cáo cũng không được tạo.
    expect(await r.bo.db.baoCaoKy.count({ where: { donViId } })).toBe(0);
    // Vừa khít thì được.
    doi(await ganTepBaoCao(k, r.ky.quy[1], pdfCo(448_576, 'khit'), { phienBan: 0 }));
    doi(await ganTepBaoCao(khac.k, r.ky.quy[1], pdfCo(900_000, 'khac'), { phienBan: 0 }));
  });

  it('thay tệp khi gần đầy: tệp mới được tính TRƯỚC khi xóa tệp cũ nên bị 507; tệp cũ còn nguyên; xóa tệp cũ rồi tải thì được', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(r);
    const kho = r.bo.env.THU_MUC_TEP;
    const d = doi<BaoCaoQuy>(await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'cu'), { phienBan: 0 }));
    const truoc = lietKe(kho);
    const res = await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'moi'), { phienBan: d.phienBan });
    expect([res.status, maLoi(res)]).toEqual([507, 'STORAGE_FULL']);
    expect(lietKe(kho)).toEqual(truoc);
    const sau = await layBaoCao(k, r.ky.quy[1]);
    expect([sau.tep!.id, sau.phienBan]).toEqual([d.tep!.id, d.phienBan]);
    const d2 = doi<BaoCaoQuy>(await xoaTepBaoCao(k, r.ky.quy[1], d.phienBan));
    const d3 = doi<BaoCaoQuy>(await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'moi'), { phienBan: d2.phienBan }));
    expect(d3.tep!.kichThuoc).toBe(600_000);
    expect(await r.bo.db.tep.count({ where: { donViId } })).toBe(1);
  });

  // ARCHITECTURE.md mục 18.15 điểm 11: "Thay tệp khi kho gần đầy: tệp mới được tính dung lượng trước khi xóa tệp cũ;
  // chấp nhận, câu báo STORAGE_FULL nói rõ 'xóa tệp cũ trước rồi tải tệp mới'." Câu chốt ở điểm 14 (phát hiện D5-02).
  it('câu báo 507 khi THAY tệp phải nói rõ: xóa tệp cũ trước rồi tải tệp mới (18.15 điểm 11, điểm 14); làm theo câu báo thì được', async () => {
    const CAU_THAY = 'Dung lượng tệp của đơn vị không đủ để thay tệp. Bấm Xóa tệp để xóa tệp cũ trước rồi tải tệp mới lên.';
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi(r);
    const d = doi<BaoCaoQuy>(await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'cu-2'), { phienBan: 0 }));
    const res = await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'moi-2'), { phienBan: d.phienBan });
    expect(res.status).toBe(507);
    expect(cauLoi(res)).toMatch(/xóa tệp cũ trước/i);
    expect(loi(res)).toEqual([507, 'STORAGE_FULL', CAU_THAY]);
    // Làm đúng theo câu báo: xóa tệp cũ, rồi tải tệp mới lên.
    const d2 = doi<BaoCaoQuy>(await xoaTepBaoCao(k, r.ky.quy[1], d.phienBan));
    expect(doi<BaoCaoQuy>(await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'moi-2'), { phienBan: d2.phienBan })).tep!.kichThuoc).toBe(600_000);
  });

  it('câu "xóa tệp cũ trước" chỉ dùng khi báo cáo ĐANG có tệp: báo cáo nháp chưa có tệp mà kho đầy vì minh chứng thì vẫn là câu chung', async () => {
    const { k } = await donViMoi(r);
    datNgayNghiepVu('2026-06-15');
    doi(await taiTep(k, await idNhiemVu(r.bo.db, 'CHUNG-02'), pdfCo(600_000, 'minh-chung-2')), 201);
    datNgayNghiepVu('2027-04-05');
    // Đã có bản nháp (chưa có tệp): không có tệp cũ nào của báo cáo để xóa.
    const d = doi<BaoCaoQuy>(await luuBaoCao(k, r.ky.quy[1], { khoKhan: 'Kho gần đầy (mẫu)' }));
    expect(d.tep).toBeNull();
    const res = await ganTepBaoCao(k, r.ky.quy[1], pdfCo(600_000, 'bao-cao-2'), { phienBan: d.phienBan });
    expect(loi(res)).toEqual([507, 'STORAGE_FULL', CAU_DON_VI_DAY]);
  });
});

describe('Đang tải dở tệp báo cáo (17.3.7): máy chủ HTTP thật, socket thô', () => {
  let r: San;
  let may: MayChuThu;
  const dangMo: TaiTho[] = [];
  const kho = (): string => r.bo.env.THU_MUC_TEP;
  const urlTep = (): string => `/api/bao-cao-quy/cua-toi/${r.ky.quy[1]}/tep`;

  beforeAll(async () => {
    r = await dungSan();
    may = await moCong(r.bo);
  });
  afterEach(async () => {
    for (const t of dangMo.splice(0)) t.ngat();
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm được dọn sau test');
  });
  afterAll(async () => {
    await may.dong();
    await r.dong();
  });
  const mo = async (k: Khach, dau: Record<string, string>): Promise<TaiTho> => {
    const t = await moTaiTho(may.cong, k, 'PUT', urlTep(), dau);
    dangMo.push(t);
    return t;
  };

  it('một tài khoản chỉ tải MỘT tệp một lúc: đang tải tệp báo cáo thì lượt thứ hai (báo cáo hoặc minh chứng) → 429; lượt đầu vẫn xong', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, tk, donViId } = await donViMoi(r);
    const tep = pdfCo(2 * MB, 'cham');
    const t = await mo(k, { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'cham.pdf', 'X-Phien-Ban': '0' });
    await t.gui(tep.subarray(0, MB));
    await choDen(() => tepTam(kho()).length === 1, 'lượt một đang ghi');
    expect(tepTam(kho())[0]).toMatch(/^tam\/[0-9a-f]{32}\.tai$/);
    expect(loi(await ganTepBaoCao(k.banSao(), r.ky.quy[1], pdfMau('chen'), { phienBan: 0 }))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    const phienKhac = await vao(r.bo.app, tk.tenDangNhap, tk.matKhau);
    expect(loi(await ganTepBaoCao(phienKhac, r.ky.quy[1], pdfMau('chen-2'), { phienBan: 0 }))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    datNgayNghiepVu('2026-06-15');
    expect(loi(await taiTep(phienKhac, await idNhiemVu(r.bo.db, 'CHUNG-02'), pdfMau('chen-3')))).toEqual([429, 'RATE_LIMITED', CAU_DANG_TAI]);
    datNgayNghiepVu('2027-04-05');
    // Trong lúc tệp đang lên, báo cáo chưa có gì.
    expect(await r.bo.db.baoCaoKy.count({ where: { donViId } })).toBe(0);
    await t.gui(tep.subarray(MB));
    const ket = await t.ket;
    expect(ket.status).toBe(200);
    const cua = await r.bo.db.tep.findMany({ where: { donViId } });
    expect(cua.map((x) => [x.kichThuoc, x.bam])).toEqual([[2 * MB, sha256(tep)]]);
    expect((await layBaoCao(k, r.ky.quy[1])).tep!.id).toBe(cua[0]!.id);
  });

  it('ngắt kết nối giữa chừng: tệp tạm bị xóa, báo cáo và tệp đang có không đổi, tải lại được ngay', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k, donViId } = await donViMoi(r);
    const d = doi<BaoCaoQuy>(await ganTepBaoCao(k, r.ky.quy[1], pdfMau('dang-co'), { phienBan: 0 }));
    const truoc = tepChinhThuc(kho());
    const tep = pdfCo(3 * MB, 'ngat');
    const t = await mo(k, { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'ngat.pdf', 'X-Phien-Ban': String(d.phienBan) });
    await t.gui(tep.subarray(0, MB));
    await choDen(() => tepTam(kho()).length === 1, 'tệp tạm xuất hiện');
    t.ngat();
    expect((await t.ket).status).toBeNaN();
    await choDen(() => tepTam(kho()).length === 0, 'tệp tạm bị xóa sau khi ngắt');
    expect(tepChinhThuc(kho())).toEqual(truoc);
    const sau = await layBaoCao(k, r.ky.quy[1]);
    expect([sau.tep!.id, sau.phienBan]).toEqual([d.tep!.id, d.phienBan]);
    expect(await r.bo.db.tep.count({ where: { donViId } })).toBe(1);
    expect(await r.bo.db.nhatKy.count({ where: { hanhDong: 'tep.xoa', tenDangNhap: `dux_tbc${soDv}` } })).toBe(0);
    doi(await ganTepBaoCao(k, r.ky.quy[1], pdfMau('sau-ngat'), { phienBan: d.phienBan }));
  });

  it('sai phiên bản, báo cáo đã gửi, kỳ chưa mở: bị từ chối TRƯỚC khi đọc thân (không có tệp tạm dù khách chưa gửi byte nào)', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi(r);
    const g = await dienVaGui(k, r.ky.quy[1], Q1);
    const tep = pdfCo(2 * MB, 'tu-choi-som');
    const ca: [string, string, number][] = [
      [urlTep(), String(g.phienBan), 409],
      [urlTep(), String(g.phienBan + 3), 409],
      [`/api/bao-cao-quy/cua-toi/${r.ky.quy[3]}/tep`, '0', 404],
      [`/api/bao-cao-quy/cua-toi/${r.ky.nen}/tep`, '0', 404],
    ];
    for (const [url, phienBan, ma] of ca) {
      const t = await moTaiTho(may.cong, k, 'PUT', url, { 'Content-Length': String(tep.length), 'X-Ten-Tep': 'x.pdf', 'X-Phien-Ban': phienBan });
      dangMo.push(t);
      // Chưa gửi byte nào của thân mà đã có phản hồi.
      await choDen(async () => !Number.isNaN((await Promise.race([t.ket, new Promise<{ status: number }>((x) => setTimeout(() => x({ status: NaN }), 50))])).status), `phản hồi sớm ${url}`).catch(() => undefined);
      t.o.end();
      expect((await t.ket).status, `${url} ${phienBan}`).toBe(ma);
      expect(tepTam(kho())).toEqual([]);
    }
  });
});
