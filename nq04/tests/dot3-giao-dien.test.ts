// Đợt 3, lượt kiểm toán 2: phần của giao diện kiểm được mà không cần trình duyệt (ARCHITECTURE.md mục 18.15 điểm 14).
// Phép kiểm "khi đang gõ" của biểu báo cáo quý là ba hàm thuần (bieuTuMayChu, docBieu, kiemBieu): test gọi đúng ba hàm
// đó trên một báo cáo thật lấy qua API, đúng thứ tự trang "Báo cáo quý" gọi. Thành phần hiển thị thì dựng thành HTML
// tĩnh bằng react-dom/server. Câu của hộp hỏi nằm trong một trang có gọi API nên chỉ rà mã nguồn.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, afterEach, beforeAll, describe, expect, it } from 'vitest';
import { bieuTuMayChu, docBieu } from '@/components/bao-cao/bieu';
import type { Bieu } from '@/components/bao-cao/bieu';
import { kiemBieu } from '@/components/bao-cao/kiem-tra';
import { KhoiTepBaoCao } from '@/components/ui/bao-cao-quy';
import type { BaoCaoQuy } from '@/core/kieu';
import { doi } from './helpers/dot-2';
import { datBaoCaoKhac, datNenDaXacNhan, datNgayNghiepVu, khoiTaoDot3, layBaoCao, maKiem, moKy, veNgayThat, xemBaoCao } from './helpers/dot-3';
import type { KyDot3 } from './helpers/dot-3';
import { dungDanCu, taoDonViCoTaiKhoan } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { vao } from './helpers/khach';
import type { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (td: string): string => readFileSync(path.join(GOC, td), 'utf8');

let bo: BoThu;
let danCu: DanCu;
let ky: KyDot3;
let td: Khach;
let soDv = 0;

async function donViMoi(loai: 'XA_PHUONG' | 'CO_QUAN_RIENG' = 'XA_PHUONG') {
  const n = ++soDv;
  const tk = await taoDonViCoTaiKhoan(bo.db, `Xã Mẫu giao diện ${n}`, `dux_gd${n}`, { loai });
  await datNenDaXacNhan(bo, ky, tk.donViId!);
  return { id: tk.donViId!, k: await vao(bo.app, tk.tenDangNhap, tk.matKhau) };
}

/** Biểu đang gõ: mọi ô số là "0", trừ những ô nêu trong `so`. */
function dienBieu(d: BaoCaoQuy, so: Bieu['so'] = {}): { banDau: Bieu; bieu: Bieu } {
  const banDau = bieuTuMayChu(d);
  const bieu: Bieu = {
    ...banDau,
    so: Object.fromEntries(Object.keys(banDau.so).map((ma) => [ma, so[ma] ?? { giaTri: '0', chua: false, lyDo: '' }])),
    soBaoCao: '31-BC/ĐU',
    ngayKy: '31/03/2027',
    nguoiLapHoTen: 'Người lập (mẫu)',
    nguoiLapSdt: '0000000001',
  };
  return { banDau, bieu };
}
/** Kết quả kiểm trình duyệt đang hiện, dạng "mã:ô". */
const kiemKhiGo = (d: BaoCaoQuy, x: { banDau: Bieu; bieu: Bieu }) => {
  const kq = kiemBieu(d, x.bieu, x.banDau, docBieu(x.bieu, d));
  return { loi: kq.loi.map((l) => `${l.ma}:${l.o}`).sort(), canhBao: kq.canhBao.map((l) => `${l.ma}:${l.o}`).sort(), cau: kq.loi.map((l) => l.thongBao) };
};

beforeAll(async () => {
  bo = await dungUngDung();
  danCu = await dungDanCu(bo);
  ky = await khoiTaoDot3(bo);
  const qt = await vao(bo.app, danCu.quanTri.tenDangNhap, danCu.quanTri.matKhau);
  td = await vao(bo.app, danCu.thamDinh.tenDangNhap, danCu.thamDinh.matKhau);
  datNgayNghiepVu('2027-04-01');
  doi(await moKy(qt, ky.quy[1]));
  veNgayThat();
});
afterEach(veNgayThat);
afterAll(async () => {
  veNgayThat();
  await bo.dong();
});

describe('Biểu báo cáo quý, phép kiểm khi đang gõ: lý do chỉ gồm khoảng trắng là chưa ghi lý do (18.15 điểm 14, ghi chú INFO-47)', () => {
  const CAU_C4 = "S02 đang chọn 'Chưa có số liệu' nhưng chưa ghi lý do.";

  it('trình duyệt báo C4 ngay khi gõ, không đợi lưu; câu báo giống hệt câu máy chủ trả sau khi lưu', async () => {
    datNgayNghiepVu('2027-04-05');
    const { k } = await donViMoi();
    const d = await layBaoCao(k, ky.quy[1]);

    for (const lyDo of ['', ' ', '   ', '\t', ' \n ', '\u00a0 ']) {
      const x = dienBieu(d, { S02: { giaTri: '', chua: true, lyDo } });
      const kq = kiemKhiGo(d, x);
      expect(kq.loi, JSON.stringify(lyDo)).toContain('C4:S02');
      expect(kq.cau, JSON.stringify(lyDo)).toContain(CAU_C4);
    }
    // Có chữ thì hết lỗi ở ô này (còn C5: chưa có tệp, không liên quan).
    const du = kiemKhiGo(d, dienBieu(d, { S02: { giaTri: '', chua: true, lyDo: '  Chờ đối chiếu (mẫu).  ' } }));
    expect(du.loi).toEqual(['C5:tep']);

    // Lưu đúng nội dung trình duyệt sẽ gửi: máy chủ cũng coi là chưa ghi lý do, cùng câu chữ.
    const x = dienBieu(d, { S02: { giaTri: '', chua: true, lyDo: '   ' } });
    const res = await k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { phienBan: d.phienBan, ...docBieu(x.bieu, d).gui } });
    const sau = doi<BaoCaoQuy>(res);
    expect(maKiem(sau)).toContain('C4:S02');
    expect(sau.kiemTra.loi.find((l) => l.ma === 'C4' && l.o === 'S02')!.thongBao).toBe(CAU_C4);
    // Sau khi lưu, biểu nạp lại từ máy chủ vẫn báo đúng như thế.
    const lai = bieuTuMayChu(sau);
    expect(kiemBieu(sau, lai, lai, docBieu(lai, sau)).loi.map((l) => `${l.ma}:${l.o}`)).toContain('C4:S02');
  });

  it('ô lý do hiện lỗi ngay khi đã có ký tự trong ô lý do, kể cả khi ký tự đó là dấu cách (rà mã)', () => {
    // Trước lượt sửa: chỉ xét ô số có chữ, nên gõ dấu cách vào ô lý do thì ô không báo gì cho tới khi lưu.
    expect(doc('src/components/bao-cao/bieu-bao-cao.tsx')).toMatch(/loiTaiO\(c\.ma,\s*o\.giaTri\.trim\(\) !== ''\s*\|\|\s*o\.lyDo !== ''\)/);
  });
});

describe('Biểu báo cáo quý của đơn vị không có đường nào để hiện W1 (18.15 điểm 14, D5-03)', () => {
  it('trình duyệt tự tính chỉ W4; W1 chỉ hiện nếu máy chủ trả, mà máy chủ không trả cho đơn vị: số rất cao vẫn không có W1, còn Phòng 2 thì thấy', async () => {
    datNgayNghiepVu('2027-04-05');
    for (let i = 0; i < 5; i++) await datBaoCaoKhac(bo, ky.quy[1], (await donViMoi('CO_QUAN_RIENG')).id, { S01: 2 });
    const x = await donViMoi('CO_QUAN_RIENG');
    const d = await layBaoCao(x.k, ky.quy[1]);
    const go = dienBieu(d, { S01: { giaTri: '90000', chua: false, lyDo: '' } });
    expect(kiemKhiGo(d, go).canhBao.filter((c) => c.startsWith('W1'))).toEqual([]);
    // Lưu rồi nạp lại: phản hồi cho đơn vị không có W1 nên biểu không có gì để hiện.
    const sau = doi<BaoCaoQuy>(await x.k.goi('PUT', `/api/bao-cao-quy/cua-toi/${ky.quy[1]}`, { body: { phienBan: d.phienBan, ...docBieu(go.bieu, d).gui } }));
    expect(maKiem(sau, 'canhBao').filter((c) => c.startsWith('W1'))).toEqual([]);
    const lai = bieuTuMayChu(sau);
    expect(kiemBieu(sau, lai, lai, docBieu(lai, sau)).canhBao.filter((c) => c.ma === 'W1')).toEqual([]);
    // Đối chứng: cùng bản nháp đó, Phòng 2 thấy W1.
    expect(maKiem(await xemBaoCao(td, x.id, ky.quy[1]), 'canhBao')).toContain('W1:S01');
    // Mã phía trình duyệt không tự tính "số cao bất thường": không tệp nào của giao diện gọi tới phép so với đơn vị khác.
    for (const tep of ['src/components/bao-cao/kiem-tra.ts', 'src/components/bao-cao/bieu.ts', 'src/components/bao-cao/bieu-bao-cao.tsx']) {
      expect(doc(tep), tep).not.toMatch(/canhBaoSoCao|laSoCao|core\/canh-bao/);
    }
  });
});

describe('Khối tệp báo cáo: câu báo 507 khi thay tệp dặn bấm đúng nút đang có trên màn hình (18.15 điểm 14, D5-02)', () => {
  const CAU_THAY = 'Dung lượng tệp của đơn vị không đủ để thay tệp. Bấm Xóa tệp để xóa tệp cũ trước rồi tải tệp mới lên.';
  const chu = (html: string): string => html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  it('đang có tệp và bị từ chối thay: cùng lúc hiện câu báo, nút "Thay tệp" và nút "Xóa tệp"', () => {
    const html = renderToStaticMarkup(
      createElement(KhoiTepBaoCao, { idTep: 'tep-bao-cao', tenTep: 'bao-cao-cu.pdf', dungLuong: '600 KB', loi: CAU_THAY, onChon: () => undefined, onTaiVe: () => undefined, onXoa: () => undefined }),
    );
    expect(html).toMatch(/<button[^>]*>\s*Xóa tệp\s*<\/button>/);
    expect(chu(html)).toContain('Thay tệp');
    expect(html).toMatch(new RegExp(`role="alert"[^>]*>.*${CAU_THAY.replace(/\./g, '\\.')}`));
  });

  it('câu máy chủ trả được hiện nguyên văn (giao diện không thay bằng câu khác); nút xóa mở hộp hỏi "Xóa tệp báo cáo?"', () => {
    const ma = doc('src/components/bao-cao/tep-bao-cao.tsx');
    // Đợt 7 thêm cờ `cho` cho 429: câu vẫn là nguyên văn máy chủ (thongDiepLoi), chỉ đổi chỗ hiện (khung "Chờ một lát"
    // thay cho dòng đỏ trong khối tệp). Không có nhánh nào thay câu của máy chủ bằng câu khác.
    expect(ma).toContain('setLoi({ cau: thongDiepLoi(e), xungDot: e instanceof ApiError && e.code === \'CONFLICT\', cho: biGioiHan(e) });');
    expect(ma).toContain('loi={loi?.cho ? undefined : loi?.cau}');
    expect(ma).toContain('{loi?.cho && <ThongBaoGioiHan cau={loi.cau} />}');
    // Mọi chỗ đặt câu lỗi: hoặc câu của máy chủ, hoặc hai câu kiểm tại chỗ (tệp sai, đang lưu); không chỗ nào dựng câu từ dữ liệu khác.
    expect(ma.match(/setLoi\(\{[^}]*\}\)/g)).toEqual([
      "setLoi({ cau: thongDiepLoi(e), xungDot: e instanceof ApiError && e.code === 'CONFLICT', cho: biGioiHan(e) })",
      'setLoi({ cau: sai, xungDot: false })',
      "setLoi({ cau: 'Đang lưu báo cáo. Chờ xong rồi chọn tệp lại.', xungDot: false })",
    ]);
    expect(ma).toContain('onXoa={() => setHoiXoa(true)}');
    expect(ma).toMatch(/tieu="Xóa tệp báo cáo\?"\s+nhanNutNguyHiem="Xóa tệp"/);
  });
});

describe('Hộp "Gửi số liệu nền?" (18.15 điểm 14, ghi chú INFO-39)', () => {
  it('đơn vị không nhập số: câu nói "phần đã khai", không nhắc "hai số"; đơn vị nhập số: giữ câu "hai số"', () => {
    const ma = doc('src/pages/so-lieu-nen.tsx');
    const hop = /<HopXacNhan\s+mo=\{hoi\}\s+tieu="Gửi số liệu nền\?"[\s\S]*?<\/HopXacNhan>/.exec(ma)?.[0] ?? '';
    expect(hop).not.toBe('');
    expect(hop).toMatch(
      /\{d\.nhapSo\s*\?\s*'Sau khi gửi, không sửa được hai số cho tới khi Phòng 2 trả lại\.'\s*:\s*'Sau khi gửi, không sửa được phần đã khai cho tới khi Phòng 2 trả lại\.'\}/,
    );
    // Cụm "hai số" trong hộp hỏi chỉ còn ở nhánh của đơn vị có nhập số.
    expect(hop.match(/hai số/g)).toHaveLength(1);
  });
});
