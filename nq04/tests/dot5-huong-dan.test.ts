// Đợt 5, phần 2: hướng dẫn tự thử đợt 5 và README phải khớp máy thật (phát hiện D7-02, D7-03).
//
// Phần A dựng bộ mẫu ở ngày giả lập 15/07/2027 rồi làm đúng việc của Bài 4 (Phòng 2 xác nhận báo cáo quý II của Xã Mẫu 02) và
// đo số TRƯỚC và SAU. Các số mong đợi chép tay từ lượt làm thật trong trình duyệt, không lấy từ mã. Phần B và C đọc tài liệu:
// mọi số mà hướng dẫn ghi ở bài đứng SAU Bài 4 phải là số của lúc đó, vì hướng dẫn bảo người thử làm theo thứ tự.
import { readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { BangDonVi, SoLieuTongHop, TongQuan } from '@/core/kieu';
import { huyXacNhanBaoCao, xacNhanBaoCao } from './helpers/dot-3';
import { MUOI_HAI_SO, TEN_DONG_CONG, bangDonVi, docDocx, docXlsxCoKieu, dongTieuDe, dungBoMau, soLieu, taiTepXuat, tongQuan, trangCua } from './helpers/dot-5';
import type { BoMau } from './helpers/dot-5';
import type { Khach } from './helpers/khach';

const GOC = path.resolve(import.meta.dirname, '..');
const doc = (ten: string): string => readFileSync(path.join(GOC, ten), 'utf8');

// Dòng cộng quý II: tiền (S07, S08) ghi bằng triệu đồng như trên màn hình và trong Excel.
const CONG_TRUOC = [2, 0, 1, 0, 0, 1, 5, 6, 4, 0, 3, 1];
const CONG_SAU = [5, 1, 2, 0, 0, 1, 7, 6, 6, 1, 3, 3];
const trieu = (so: (number | null)[]): (number | null)[] => so.map((x, i) => (x !== null && (i === 6 || i === 7) ? x / 1000 : x));

describe('Bài 4 của hướng dẫn đợt 5 trên bộ mẫu: số trước và sau khi xác nhận báo cáo quý II của Xã Mẫu 02', () => {
  let m: BoMau;
  let k: Khach;
  let q2: number;
  let cauExcel: string[] = [];

  beforeAll(async () => {
    m = await dungBoMau();
    k = await m.vaoMau('canbo_mau1');
    q2 = (await m.bo.db.kyBaoCao.findFirstOrThrow({ where: { loai: 'QUY', nam: 2027, quy: 2 } })).id;
  }, 120_000);
  afterAll(async () => {
    await m.dong();
  });

  const doTinhHinh = async (): Promise<Record<string, number | null>> => {
    const tq: TongQuan = await tongQuan(k, { kyId: q2 });
    const xa = tq.baoCao!.dong.find((d) => d.loai === 'XA_PHUONG')!;
    const cong = tq.baoCao!.dong.find((d) => d.loai === 'TAT_CA')!;
    return {
      daXacNhanToanTinh: tq.soDonViDaXacNhan,
      tongToanTinh: tq.tongSoDonVi,
      congDaGui: cong.daGui.giaTri,
      congTraLai: cong.traLai.giaTri,
      congChuaNop: cong.chuaNop.giaTri,
      xaTong: xa.tong.giaTri,
      xaDaXacNhan: xa.daXacNhan.giaTri,
      xaDaGui: xa.daGui.giaTri,
      xaTraLai: xa.traLai.giaTri,
      xaChuaNop: xa.chuaNop.giaTri,
      xaNopSauHan: xa.nopSauHan.giaTri,
    };
  };
  const doBang = async (): Promise<{ pham: [number, number]; cong: (number | null)[]; xaMau02: string; xaMau03: string }> => {
    const b: BangDonVi = await bangDonVi(k, { kyId: q2 });
    return {
      pham: [b.soDonViDaXacNhan, b.tongSoDonVi],
      cong: trieu(b.cong.map((c) => c.giaTri)),
      xaMau02: b.dong.find((d) => d.donVi.ten === 'Xã Mẫu 02')!.tinhTrang,
      // Bài 8 dùng báo cáo này để thử quyền: phải còn chờ xác nhận ở mọi thời điểm của hướng dẫn.
      xaMau03: b.dong.find((d) => d.donVi.ten === 'Xã Mẫu 03')!.tinhTrang,
    };
  };
  /** Dòng cộng của trang đầu, và mọi câu "tính trên X/22" có trong tệp. */
  const doExcel = async (): Promise<unknown[]> => {
    const tep = docXlsxCoKieu(await taiTepXuat(k, 'so-lieu.xlsx', { kyId: q2 }));
    cauExcel = [...tep.trang.values()].flatMap((t) => t.flat()).filter((o): o is string => typeof o === 'string' && /tính trên \d+\/\d+ đơn vị/.test(o));
    const trang = trangCua(tep, tep.tenTrang[0]!);
    const dongCong = trang.find((d) => d[0] === TEN_DONG_CONG || d[1] === TEN_DONG_CONG)!;
    const dau = dongTieuDe(trang, 'Đơn vị');
    return MUOI_HAI_SO.map((ma) => dongCong[trang[dau]!.findIndex((o) => typeof o === 'string' && o.startsWith(ma))]);
  };
  const doWord = async (): Promise<string> => docDocx(await taiTepXuat(k, 'bao-cao.docx', { kyId: q2 })).chu;

  it('trước Bài 4: 1/23 và 1/22, S01 là 2, dòng cộng 2, 0, 1, 0, 0, 1, 5, 6, 4, 0, 3, 1; xã, phường có 1 đã xác nhận, 4 đã gửi, 7 chưa nộp', async () => {
    expect(await doTinhHinh()).toEqual({ daXacNhanToanTinh: 1, tongToanTinh: 23, congDaGui: 6, congTraLai: 1, congChuaNop: 15, xaTong: 12, xaDaXacNhan: 1, xaDaGui: 4, xaTraLai: 0, xaChuaNop: 7, xaNopSauHan: 1 });
    expect(await doBang()).toEqual({ pham: [1, 22], cong: CONG_TRUOC, xaMau02: 'DA_GUI', xaMau03: 'DA_GUI' });
    const s: SoLieuTongHop = await soLieu(k, { kyId: q2, chiTieu: 'S01' });
    expect(s.noiDung!.toanTinh.so.giaTri).toBe(2);
    expect(await doExcel()).toEqual(CONG_TRUOC);
    expect(cauExcel).toEqual(['Dòng cộng tính trên 1/22 đơn vị đã xác nhận', 'Số tổng hợp tính trên 1/22 đơn vị đã xác nhận. Chỉ gồm đơn vị phải nhập 12 số chung.']);
    const word = await doWord();
    expect(word).toMatch(/tính trên 1\/23 đơn vị đã xác nhận/);
    expect(word).toMatch(/tính trên 1\/22 đơn vị đã xác nhận/);
  }, 120_000);

  it('sau Bài 4: 2/23 và 2/22, S01 là 5 (tăng đúng 3), dòng cộng 5, 1, 2, 0, 0, 1, 7, 6, 6, 1, 3, 3; xã, phường có 2 đã xác nhận, 3 đã gửi; Excel và Word đổi theo', async () => {
    const xa02 = await m.bo.db.donVi.findFirstOrThrow({ where: { ten: 'Xã Mẫu 02' } });
    const bc = await m.bo.db.baoCaoKy.findFirstOrThrow({ where: { donViId: xa02.id, kyId: q2 } });
    expect([bc.trangThai, bc.soBaoCao]).toEqual(['DA_GUI', '21-BC/XM02']);
    expect((await xacNhanBaoCao(k, bc.id, bc.phienBan)).status).toBe(200);

    expect(await doTinhHinh()).toEqual({ daXacNhanToanTinh: 2, tongToanTinh: 23, congDaGui: 5, congTraLai: 1, congChuaNop: 15, xaTong: 12, xaDaXacNhan: 2, xaDaGui: 3, xaTraLai: 0, xaChuaNop: 7, xaNopSauHan: 1 });
    expect(await doBang()).toEqual({ pham: [2, 22], cong: CONG_SAU, xaMau02: 'DA_XAC_NHAN', xaMau03: 'DA_GUI' });
    const s: SoLieuTongHop = await soLieu(k, { kyId: q2, chiTieu: 'S01' });
    expect(s.noiDung!.toanTinh.so.giaTri).toBe(5);
    expect(s.noiDung!.cauSoSanh).toBe('Chưa so sánh được: quý II/2027 tính trên 2 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: giảm 13.');
    expect(await doExcel()).toEqual(CONG_SAU);
    expect(cauExcel).toEqual(['Dòng cộng tính trên 2/22 đơn vị đã xác nhận', 'Số tổng hợp tính trên 2/22 đơn vị đã xác nhận. Chỉ gồm đơn vị phải nhập 12 số chung.']);
    const word = await doWord();
    expect(word).toMatch(/tính trên 2\/23 đơn vị đã xác nhận/);
    expect(word).toMatch(/tính trên 2\/22 đơn vị đã xác nhận/);
    expect(word).not.toMatch(/tính trên 1\/2[23] đơn vị/);
  }, 120_000);

  it('hủy xác nhận báo cáo đó (có lý do) thì báo cáo về "Đã gửi" và mọi số trở lại đúng như trước Bài 4', async () => {
    const xa02 = await m.bo.db.donVi.findFirstOrThrow({ where: { ten: 'Xã Mẫu 02' } });
    const bc = await m.bo.db.baoCaoKy.findFirstOrThrow({ where: { donViId: xa02.id, kyId: q2 } });
    expect(bc.trangThai).toBe('DA_XAC_NHAN');
    expect((await huyXacNhanBaoCao(k, bc.id, bc.phienBan)).status).toBe(200);
    expect(await doTinhHinh()).toEqual({ daXacNhanToanTinh: 1, tongToanTinh: 23, congDaGui: 6, congTraLai: 1, congChuaNop: 15, xaTong: 12, xaDaXacNhan: 1, xaDaGui: 4, xaTraLai: 0, xaChuaNop: 7, xaNopSauHan: 1 });
    expect(await doBang()).toEqual({ pham: [1, 22], cong: CONG_TRUOC, xaMau02: 'DA_GUI', xaMau03: 'DA_GUI' });
    expect(await doExcel()).toEqual(CONG_TRUOC);
    expect(await doWord()).toMatch(/tính trên 1\/23 đơn vị đã xác nhận/);
  }, 120_000);

  it('bản Word cả năm: bảng "Tỷ lệ theo từng quý" nằm ở cuối mục 2, ngay trước mục 3 (Việc giao riêng), không phải cuối tệp', async () => {
    const tep = docDocx(await taiTepXuat(k, 'bao-cao.docx', { nam: 2027 }));
    const doan = tep.khoi.map((kh) => (kh.loai === 'doan' ? kh.chu.trim() : '(bảng)'));
    const o = (dau: string): number => doan.findIndex((d) => d.startsWith(dau));
    const tyLe = o('Tỷ lệ theo từng quý');
    expect(o('2. Kết quả 10 nhóm việc chung')).toBeGreaterThan(0);
    expect(tyLe).toBeGreaterThan(o('2. Kết quả 10 nhóm việc chung'));
    expect(doan[tyLe + 1]).toBe('Cả năm không có tỷ lệ chung; dưới đây là tỷ lệ của từng quý.');
    expect(doan[tyLe + 2]).toBe('(bảng)');
    // Ngay sau bảng tỷ lệ là tiêu đề mục 3; sau đó còn năm mục nữa.
    expect(doan.slice(tyLe + 3).find((d) => d !== '')).toBe('3. Việc giao riêng');
    for (const muc of ['4. Dự án tồn đọng và nhà, đất dôi dư', '5. Việc chậm và nguyên nhân', '6. Khó khăn, đề xuất của các đơn vị', '7. Nhận định', '8. Kiến nghị']) expect(o(muc), muc).toBeGreaterThan(tyLe);
  }, 120_000);
});

// ---------- Tài liệu ----------

const HUONG_DAN = 'docs/HUONG-DAN-DUNG-THU-DOT-5.md';
/** Phần của một bài: từ dòng "### Bài N." tới trước tiêu đề kế tiếp. */
function bai(so: number): string {
  const chu = doc(HUONG_DAN);
  const dau = chu.search(new RegExp(`^### Bài ${so}\\.`, 'm'));
  if (dau < 0) throw new Error(`Không thấy Bài ${so}`);
  const sau = chu.slice(dau + 5).search(/^#{2,3} /m);
  return sau < 0 ? chu.slice(dau) : chu.slice(dau, dau + 5 + sau);
}
const boDam = (s: string): string => s.replace(/\*\*/g, '');

describe('D7-02: hướng dẫn tự thử đợt 5 khớp máy ở đúng thời điểm của từng bài', () => {
  it('hướng dẫn vẫn bảo làm theo thứ tự, và Bài 4 vẫn là bài xác nhận báo cáo của Xã Mẫu 02 (2 thành 5, 1/22 thành 2/22)', () => {
    expect(doc(HUONG_DAN)).toMatch(/Thử theo thứ tự các bài/);
    const b4 = boDam(bai(4));
    expect(b4).toContain('Xã Mẫu 02');
    expect(b4).toMatch(/Quý II ghi 5/);
    expect(b4).toMatch(/2\/22/);
  });

  it('các bài đứng sau Bài 4 ghi số của đúng lúc đó: Bài 7 (Excel, Word) và Bài 10 (điện thoại)', () => {
    // Có hai cách viết đúng. Một: Bài 4 kết thúc bằng bước hủy xác nhận (báo cáo về "Đã gửi", số trở lại như cũ, test ở
    // trên đã đo), hoặc bảo nạp lại dữ liệu mẫu; khi đó các bài sau ghi số ban đầu. Hai: các bài sau ghi số SAU Bài 4.
    const veNhuCu = /Hủy xác nhận|hủy xác nhận|nạp lại dữ liệu mẫu/.test(boDam(bai(4)));
    const b7 = boDam(bai(7));
    const b10 = boDam(bai(10));
    if (veNhuCu) {
      expect(b7).toMatch(/1\/23/);
      expect(b7).toContain(CONG_TRUOC.join(', '));
      expect(b10).toMatch(/Đã xác nhận 1\b/);
      return;
    }
    expect(b7, 'Word quý II sau Bài 4').toMatch(/tính trên 2\/23 đơn vị đã xác nhận/);
    expect(b7).toMatch(/tính trên 2\/22 đơn vị đã xác nhận/);
    expect(b7, 'dòng cộng của Excel quý II sau Bài 4').toContain(CONG_SAU.join(', '));
    expect(b7).not.toContain(CONG_TRUOC.join(', '));
    expect(b7).not.toMatch(/tính trên 1\/2[23]/);
    // Tệp Excel quý II sau Bài 4 ghi "Dòng cộng tính trên 2/22 đơn vị đã xác nhận".
    expect(b7).not.toMatch(/Excel quý II ghi[^.|]*1\/22/);
    expect(b7).toMatch(/Excel quý II ghi Dòng cộng tính trên 2\/22 đơn vị đã xác nhận/);
    expect(b10, 'Bài 10 bước 2').toMatch(/Đã xác nhận 2\b/);
    expect(b10).toMatch(/Đã gửi, chờ xác nhận 3\b/);
    expect(b10).not.toMatch(/Đã xác nhận 1\b|Đã gửi, chờ xác nhận 4\b/);
    // Bài 10 bước 4: dòng Xã Mẫu 02 không còn "Đã gửi, chờ xác nhận".
    const buoc4 = b10.split('\n').find((d) => /Xã Mẫu 02/.test(d)) ?? '';
    expect(buoc4).not.toMatch(/hiện Đã gửi, chờ xác nhận/);
    expect(buoc4).toMatch(/Đã xác nhận/);
  });

  it('bảng số ở đầu hướng dẫn có dòng "sau Bài 4" đúng số đo: toàn tỉnh 2 / 5 / 1 / 15 và 2 / 22; ghi chú cuối nêu cả hai thời điểm', () => {
    const chu = boDam(doc(HUONG_DAN));
    const dong = chu.split('\n').filter((d) => /^\| Sau Bài 4/.test(d));
    expect(dong.some((d) => /đã xác nhận \/ đã gửi \/ trả lại \/ chưa nộp \| 2 \/ 5 \/ 1 \/ 15 \|/.test(d))).toBe(true);
    expect(dong.some((d) => /tính trên \| 2 \/ 22 đơn vị \|/.test(d))).toBe(true);
    expect(chu).toMatch(/1\/23 và 1\/22 trước Bài 4, và 2\/23 và 2\/22 sau Bài 4/);
  });

  it('Bài 8 không bảo Lãnh đạo bấm một nút không có trên màn hình; Bài 3 nhắc đưa bộ lọc về trước khi tìm', () => {
    const b8 = boDam(bai(8));
    // Lãnh đạo không có nút Xác nhận ở trang nào, nên không có bước "bấm Xác nhận" và không có "mã 403" để người thử thấy.
    expect(b8).not.toMatch(/và bấm Xác nhận/);
    expect(b8).not.toMatch(/mã 403/);
    expect(b8).toMatch(/không có nút Xác nhận|Không có nút Xác nhận/);
    const b3 = boDam(bai(3));
    const buocTim = b3.split('\n').find((d) => /co quan mau b/.test(d)) ?? '';
    expect(buocTim, 'bước tìm không dấu').not.toBe('');
    expect(buocTim).toMatch(/Tất cả/);
    // Bước thử quyền dùng một báo cáo ĐANG chờ xác nhận mà Bài 4 không đụng tới (Xã Mẫu 03), và có bước đối chứng của Phòng 2.
    const buoc2 = b8.split('\n').find((d) => /^\| 2 \|/.test(d)) ?? '';
    expect(buoc2).toMatch(/lanhdao_mau1.*Xã Mẫu 03.*báo cáo đã gửi/);
    expect(b8.split('\n').find((d) => /^\| 2a \|/.test(d)) ?? '').toMatch(/canbo_mau1.*Có nút Xác nhận và Trả lại/);
  });

  it('các chữ hướng dẫn trích từ màn hình đúng như trang: không hạn nộp ở phần chọn kỳ của Tổng quan, khối "Việc chung", dòng CA1 và CA2, cột tình trạng "Chưa nộp"', () => {
    const b1 = boDam(bai(1));
    expect(b1.split('\n').find((d) => /Đọc phần chọn kỳ/.test(d)) ?? '').not.toMatch(/hạn nộp/);
    expect(b1).not.toMatch(/Thanh tiến độ 10 việc chung/);
    expect(b1).toMatch(/khối Việc chung/);
    const b2 = boDam(bai(2));
    expect(b2).not.toMatch(/Có dòng Công an trong phần số riêng/);
    expect(b2).toMatch(/CA1/);
    expect(b2).toMatch(/CA2/);
    const b3 = boDam(bai(3));
    expect(b3.split('\n').find((d) => /Đọc dòng Phường Mẫu 01/.test(d)) ?? '').not.toMatch(/cột tình trạng ghi Chưa nộp báo cáo/);
    const b7 = boDam(bai(7));
    expect(b7).not.toMatch(/Cuối tệp có bảng Tỷ lệ theo từng quý/);
    expect(b7).toMatch(/bảng Tỷ lệ theo từng quý, nằm ở cuối mục 2[^|]*ngay trước mục 3/);
    // Tiêu đề khối trên trang là "Việc chung"; chữ "10 việc chung" là nhãn ở dòng "Đi tới phần:", không phải tiêu đề.
    expect(b1).not.toMatch(/tiêu đề có chữ 10 việc chung/);
  });
});

describe('D7-03: README nói đúng bản đang có (đến đợt 5 là đợt 5; đợt 6 là đợt 6; từ đợt 7 là đợt 7)', () => {
  const readme = doc('README.md');

  it('README dẫn tới mọi tệp hướng dẫn trong docs, kể cả hướng dẫn tự thử đợt 5 và đợt 6', () => {
    const tep = readdirSync(path.join(GOC, 'docs')).filter((t) => /^HUONG-DAN-.*\.md$/.test(t)).sort();
    expect(tep).toContain('HUONG-DAN-DUNG-THU-DOT-5.md');
    expect(tep).toContain('HUONG-DAN-DUNG-THU-DOT-6.md');
    for (const t of tep) expect(readme, t).toContain(`](docs/${t})`);
  });

  // Đến hết đợt 5 test này đòi "bản hiện tại là đợt 5". Đợt 6 (ARCHITECTURE.md mục 21, việc D của `ops-docs`) cập nhật README:
  // bản hiện tại là đợt 6. Ý của D7-03 giữ nguyên: README không được nói thấp hơn bản đang có và không kể việc đã có là "chưa có".
  // Đợt 7 (ARCHITECTURE.md mục 22; lượt soát cuối của kiểm toán đợt 7): bản hiện tại là đợt 7. Dòng tình trạng được nhắc đợt 6
  // (đợt 7 gồm mọi việc của đợt 6) nhưng không còn bị buộc phải nhắc. Thêm một ý cùng hướng: README cũng không được nói CAO
  // hơn điều đã kiểm. Đợt 7 mới đo trên máy thử (AUDIT.md mục 7.11), nên dòng tình trạng có nhắc kết quả kiểm toán thì phải
  // nói rõ điều đó. Khi đã đặt lên máy chủ thật và đã kiểm lại thì sửa cả README lẫn phép thử này.
  it('README ghi bản hiện tại là đợt 7 và nói rõ mới đo trên máy thử; không còn kể việc của đợt 5 hay đợt 6 là "chưa có"; dòng về hướng dẫn cập nhật có nhắc đợt 5 lên đợt 6', () => {
    const hienTai = readme.split('\n').find((d) => /^Hiện tại phần mềm đang ở/.test(d)) ?? '';
    expect(hienTai).toMatch(/^Hiện tại phần mềm đang ở \*\*bản dùng thử nội bộ, đợt 7\*\*/);
    expect(hienTai).not.toMatch(/bản dùng thử nội bộ, đợt [1-6]\b/);
    expect(hienTai).not.toMatch(/đợt [1-5]\b/);
    expect(hienTai).not.toMatch(/Đợt 7 đang làm|Đợt 7[^.]*chưa kiểm toán/);
    if (/PASSED/.test(hienTai)) expect(hienTai).toMatch(/mới đo trên máy thử/);
    expect(hienTai).toMatch(/chưa đặt lên máy chủ thật/);
    expect(readme).toMatch(/^## Đợt 7 có gì$/m);
    expect(readme).toMatch(/^## Đợt 6 có gì$/m);
    expect(readme).toMatch(/^## Đợt 5 có gì$/m);
    // Mục "có gì" của đợt mới đứng trước mục của đợt cũ.
    expect(readme.indexOf('## Đợt 7 có gì')).toBeLessThan(readme.indexOf('## Đợt 6 có gì'));
    expect(readme.indexOf('## Đợt 6 có gì')).toBeLessThan(readme.indexOf('## Đợt 5 có gì'));
    // Mọi mục "... chưa có gì": không được kể tổng hợp, biểu đồ, xuất Excel và Word (đợt 5) hay thêm ô, thêm việc, sửa đơn vị,
    // ngưỡng, sao lưu và phục hồi bằng lệnh (đợt 6) là việc để sau. "Phục hồi qua trang web" đúng là chưa có (mục 21.7).
    const muc = readme.split(/^## /m).filter((p) => /^[^\n]*chưa có gì/.test(p));
    expect(muc.length).toBeGreaterThan(0);
    expect(muc.map((p) => p.split('\n')[0])).toEqual(['Đợt 6 chưa có gì', 'Đợt 5 chưa có gì']);
    for (const p of muc) {
      expect(p).not.toMatch(/\(đợt [56]\)/);
      expect(p).not.toMatch(/Tổng hợp, biểu đồ, xuất Excel và Word/);
      expect(p).not.toMatch(/Thêm ô số liệu|Thêm việc|Sửa đơn vị|Ngưỡng cảnh báo|Sao lưu tự động|sao-luu\.bat/i);
    }
    const capNhat = readme.split('\n').find((d) => d.includes('](docs/HUONG-DAN-CAP-NHAT.md)')) ?? '';
    expect(capNhat).toMatch(/đợt 5 lên bản đợt 6/);
    expect(capNhat).toMatch(/đợt 4 lên bản đợt 5/);
  });
});
