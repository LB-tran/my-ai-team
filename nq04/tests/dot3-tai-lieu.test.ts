// Đợt 3, kiểm toán: tài liệu hướng dẫn phải khớp với thứ người dùng thật sự thấy.
// Người dùng thử không rành kỹ thuật, làm theo từng chữ trong hướng dẫn. Một câu trích sai là một bước "Chưa đạt" giả.
// Ba phép kiểm tĩnh dưới đây không cần máy chủ:
//   1. Câu không dấu mà tài liệu trích là "máy hiện" phải có nguyên văn trong một tệp .bat.
//   2. Số tài khoản thử in mật khẩu tạm ghi trong hướng dẫn cài đặt phải bằng số mà dữ liệu mẫu in ra.
//   3. Liên kết tương đối giữa các tài liệu phải trỏ tới tệp có thật.
import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const GOC = path.resolve(__dirname, '..');
const doc = (tuongDoi: string): string => fs.readFileSync(path.join(GOC, tuongDoi), 'utf8');

const TEP_BAT = fs.readdirSync(GOC).filter((f) => f.endsWith('.bat')).sort();
const TAI_LIEU = ['README.md', 'mocks/README.md', ...fs.readdirSync(path.join(GOC, 'docs')).filter((f) => f.endsWith('.md')).sort().map((f) => `docs/${f}`)];

/** Mọi câu một tệp .bat có thể in: sau `echo`, và lời nhắc của `set /p`. */
function cauCuaBat(): string {
  const cau: string[] = [];
  for (const tep of TEP_BAT) {
    for (const dong of fs.readFileSync(path.join(GOC, tep), 'latin1').split(/\r?\n/)) {
      const e = /(?:^|\s)echo (.+)$/.exec(dong);
      if (e && !/^off\b/i.test(e[1]!)) cau.push(e[1]!.trim());
      const p = /set \/p "[A-Z_]+=(.+)"\s*$/.exec(dong);
      if (p) cau.push(p[1]!.trim());
    }
  }
  return cau.join('\n');
}

/** Chuỗi được trích trong tài liệu: trong dấu `...`, trong "..." và từng dòng của khối ```. Kèm số dòng đầu tiên gặp. */
function chuoiTrich(noiDung: string): Map<string, number> {
  const kq = new Map<string, number>();
  const them = (s: string, dong: number): void => {
    const t = s.trim();
    if (t && !kq.has(t)) kq.set(t, dong);
  };
  let trongKhoi = false;
  noiDung.split('\n').forEach((dong, i) => {
    if (dong.trim().startsWith('```')) {
      trongKhoi = !trongKhoi;
      return;
    }
    if (trongKhoi) return them(dong, i + 1);
    for (const m of dong.matchAll(/`([^`\n]+)`/g)) them(m[1]!, i + 1);
    for (const m of dong.matchAll(/"([^"\n]+)"/g)) them(m[1]!, i + 1);
  });
  return kq;
}

// Chuỗi không dấu có trong tài liệu nhưng KHÔNG do tệp .bat của hệ thống in ra (thêm vào đây phải có lý do).
const KHONG_PHAI_CUA_BAT = new Set([
  'Terminate batch job (Y/N)?', // câu của Windows khi bấm Ctrl+C
  'Excel Workbook (.xlsx)', // tên kiểu tệp trong hộp Lưu của Excel
  'XOA DU LIEU MAU', // cụm từ gõ để xác nhận xóa dữ liệu mẫu trên giao diện
  'TEP MINH HOA - KHONG PHAI VAN BAN THAT', // chữ in trong tệp PDF minh họa
  'TEP MINH HOA 2 - KHONG PHAI VAN BAN THAT',
]);

/** Giống một câu không dấu do tệp .bat in: toàn ký tự ASCII, mở đầu bằng chữ hoa hoặc "[", đủ dài, có từ hai khoảng trắng. */
const giongCauBat = (s: string): boolean =>
  /^[\x20-\x7E]+$/.test(s) && s.length >= 12 && (s.match(/ /g) ?? []).length >= 2 && /^[A-Z[]/.test(s);

describe('Tài liệu trích câu của các tệp .bat', () => {
  it('phép kiểm đọc được câu của tệp .bat và tìm được câu trích trong tài liệu (không rỗng)', () => {
    expect(TEP_BAT).toEqual(expect.arrayContaining(['cai-dat.bat', 'chay.bat', 'nap-du-lieu-mau.bat']));
    const bat = cauCuaBat();
    expect(bat).toContain('NAP DU LIEU MAU');
    expect(bat).toContain('Go C roi nhan Enter de tiep tuc, phim khac de thoi:');
    const soCau = TAI_LIEU.flatMap((f) => [...chuoiTrich(doc(f)).keys()]).filter(giongCauBat).length;
    expect(soCau).toBeGreaterThan(20);
  });

  it('mọi câu không dấu mà tài liệu ghi là máy hiện đều có nguyên văn trong một tệp .bat', () => {
    const bat = cauCuaBat();
    const lech: string[] = [];
    for (const tep of TAI_LIEU) {
      for (const [chuoi, dong] of chuoiTrich(doc(tep))) {
        // Tài liệu hay cắt ngắn bằng ba chấm ở cuối: so phần đứng trước.
        const cau = chuoi.replace(/\.\.\.$/, '').trim();
        if (!giongCauBat(cau) || KHONG_PHAI_CUA_BAT.has(cau)) continue;
        if (!bat.includes(cau)) lech.push(`${tep}:${dong}: ${cau}`);
      }
    }
    expect(lech).toEqual([]);
  });
});

describe('Số tài khoản thử in mật khẩu tạm', () => {
  it('hướng dẫn cài đặt ghi đúng số tài khoản mà lệnh nạp dữ liệu mẫu in ra', () => {
    const donVi = JSON.parse(doc('mocks/don-vi-mau.json')) as { inMatKhau?: boolean }[];
    const cuaBan = JSON.parse(doc('mocks/tai-khoan-ban-mau.json')) as unknown[];
    const soIn = donVi.filter((d) => d.inMatKhau === true).length + cuaBan.length;
    expect(soIn).toBe(8);

    const ghi = [...doc('docs/HUONG-DAN-CAI-DAT.md').matchAll(/bảng \*\*(\d+) tài khoản thử\*\*/g)].map((m) => Number(m[1]));
    expect(ghi.length).toBeGreaterThan(0);
    expect(ghi).toEqual(ghi.map(() => soIn));
  });
});

describe('Liên kết giữa các tài liệu', () => {
  it('mọi liên kết tương đối trong README và docs trỏ tới tệp có thật', () => {
    const hong: string[] = [];
    let soLienKet = 0;
    for (const tep of TAI_LIEU) {
      for (const m of doc(tep).matchAll(/\]\(([^)\s]+)\)/g)) {
        const dich = m[1]!.replace(/#.*$/, '');
        if (!dich || /^[a-z][a-z0-9+.-]*:/i.test(dich)) continue;
        soLienKet++;
        if (!fs.existsSync(path.resolve(GOC, path.dirname(tep), dich))) hong.push(`${tep} -> ${dich}`);
      }
    }
    expect(soLienKet).toBeGreaterThan(8);
    expect(hong).toEqual([]);
  });
});

// Lượt kiểm toán 2 của đợt 3: tài liệu phải đi theo các quyết định ở ARCHITECTURE.md mục 18.15 điểm 14.
describe('Tài liệu sau lượt kiểm toán 1 của đợt 3 (18.15 điểm 14)', () => {
  /** Đoạn của tài liệu từ dòng tiêu đề khớp `dau` tới ngay trước tiêu đề cùng cấp hoặc cấp cao hơn kế tiếp. */
  function muc(noiDung: string, dau: RegExp): string {
    const dong = noiDung.split('\n');
    const i = dong.findIndex((d) => dau.test(d));
    if (i < 0) return '';
    const cap = /^#+/.exec(dong[i]!)![0].length;
    const j = dong.findIndex((d, k) => k > i && /^#+ /.test(d) && /^#+/.exec(d)![0].length <= cap);
    return dong.slice(i, j < 0 ? undefined : j).join('\n');
  }

  it('hướng dẫn thử đợt 3: các bài chỉ làm bằng tài khoản đơn vị không hứa cảnh báo "số cao bất thường" (W1 chỉ Ban thấy, D5-03)', () => {
    const hd = doc('docs/HUONG-DAN-DUNG-THU-DOT-3.md');
    const lech: string[] = [];
    // Bài 2, 3, 8: mọi bước "sẽ thấy" là màn hình của đơn vị (Bài 2c, 2d là của Phòng 2 và Quản trị nhưng không đọc cảnh báo).
    for (const bai of [/^### Bài 2\./, /^### Bài 3\./, /^### Bài 8\./]) {
      const doan = muc(hd, bai);
      expect(doan.length, String(bai)).toBeGreaterThan(200);
      // Được nhắc tới cảnh báo này khi câu nói rõ là đơn vị KHÔNG thấy (chữ "không" đứng ngay trước, trong cùng câu).
      for (const m of doan.matchAll(/([^.|\n]*)cao bất thường/gi)) {
        if (!/không (thấy|có|hiện|còn)/i.test(m[1]!.replace(/\*/g, ''))) lech.push(m[0].trim().slice(0, 160));
      }
    }
    expect(lech).toEqual([]);
    // Bài 4 phải nói rõ đơn vị không thấy cảnh báo này.
    expect(muc(hd, /^### Bài 4\./)).toMatch(/\*\*Không\*\* có dòng nào về số cao bất thường/);
  });

  it('câu của phần mềm mà tài liệu trích nguyên văn phải đúng từng chữ với mã: câu "dữ liệu mẫu cũ" và câu "thuộc bản mới hơn"', () => {
    const conMauCu = /const CON_MAU_CU = '([^']+)';/.exec(doc('src/services/du-lieu-mau-service.ts'))?.[1] ?? '';
    const banMoiHon = /'(Cơ sở dữ liệu thuộc bản mới hơn phần mềm này\.[^']+)'/.exec(doc('src/models/migration.ts'))?.[1] ?? '';
    expect(conMauCu).toMatch(/^Đang có dữ liệu mẫu cũ\. /);
    expect(banMoiHon).toMatch(/bản sao lưu của bản cũ\.$/);
    let soLan = 0;
    for (const tep of TAI_LIEU) {
      const noiDung = doc(tep);
      for (const [dau, day] of [
        ['Đang có dữ liệu mẫu cũ.', conMauCu],
        ['Cơ sở dữ liệu thuộc bản mới hơn phần mềm này. Dùng', banMoiHon],
      ] as const) {
        const soDau = noiDung.split(dau).length - 1;
        soLan += soDau;
        expect(noiDung.split(day).length - 1, `${tep}: "${dau}"`).toBe(soDau);
      }
    }
    expect(soLan).toBeGreaterThanOrEqual(3);
  });

  it('hướng dẫn cập nhật, phần quay về bản đợt 2: ghi đúng là bản đợt 2 TỪ CHỐI chạy trên dữ liệu đã lên đợt 3 (D5-06, đã đo ở lượt 1)', () => {
    const doan = muc(doc('docs/HUONG-DAN-CAP-NHAT.md'), /^### Quay về bản đợt 2/);
    expect(doan.length).toBeGreaterThan(200);
    expect(doan).toMatch(/từ chối chạy/);
    expect(doan).toContain('Cơ sở dữ liệu thuộc bản mới hơn phần mềm này.');
    expect(doan).not.toMatch(/không báo gì|vẫn ghi thêm/);
  });

  it('phiếu ghi kết quả của các bản hướng dẫn thử để trống cho người thử của Ban: không ô nào tích sẵn, cột ghi chú trống (D5-07)', () => {
    const banThu = TAI_LIEU.filter((f) => /HUONG-DAN-DUNG-THU-DOT-\d+\.md$/.test(f));
    expect(banThu.length).toBeGreaterThanOrEqual(3);
    const lech: string[] = [];
    const soDongPhieu: Record<string, number[]> = {};
    for (const tep of banThu) {
      const dong = doc(tep).split('\n');
      const dem = (soDongPhieu[tep.replace(/^.*-(\d+)\.md$/, 'đợt $1')] = [dong.filter((d) => /^### Bài \d+\./.test(d)).length, 0]);
      dong.forEach((d, i) => {
        // Không ô nào được tích sẵn, dù bằng ký tự ô đã tích hay kiểu "[x]": xét các dòng của bảng và dòng kết luận.
        // (Câu dặn "Đánh dấu ☑ khi kết quả đúng" ở đầu bản đợt 1 là lời hướng dẫn, không phải ô của phiếu.)
        if ((d.startsWith('|') || d.startsWith('- Kết luận chung')) && /[☒☑✅✓✔]|\[[xX]\]/.test(d)) lech.push(`${tep}:${i + 1}: có ô tích sẵn`);
        // Dòng của bảng kết quả theo bài: "| số | tên bài | ☐ | ☐ | ghi chú |". Ghi chú là chỗ của người thử, phải trống.
        const m = /^\|\s*\d+\s*\|[^|]+\|\s*☐\s*\|\s*☐\s*\|([^|]*)\|\s*$/.exec(d);
        if (m) {
          dem[1]!++;
          if (m[1]!.trim() !== '') lech.push(`${tep}:${i + 1}: cột ghi chú đã có chữ`);
        }
      });
      // Mỗi bản có phần thông tin người thử để trống và hai ô kết luận chưa tích (bản đợt 6 có từ khi sửa D8-02).
      const cuoi = dong.find((d) => d.startsWith('- Kết luận chung:'));
      expect((cuoi ?? '').match(/☐/g)?.length, tep).toBe(2);
    }
    // [số bài, số dòng của phiếu]: bản đợt 2 có 13 bài, bản đợt 3 có 14 bài, bản đợt 4 (thêm ở đợt 4) có 10 bài, bản đợt 5
    // (thêm ở đợt 5) có 10 bài; phiếu của mỗi bản có đúng một dòng cho mỗi bài. Bản đợt 1 dùng một ô cho mỗi bước, không có
    // cột ghi chú, nên không có dòng nào kiểu này.
    // Bản đợt 6 (thêm ở đợt 6) có 12 bài và, từ khi sửa D8-02, phiếu 12 dòng.
    expect(soDongPhieu).toEqual({ 'đợt 1': [0, 0], 'đợt 2': [13, 13], 'đợt 3': [14, 14], 'đợt 4': [10, 10], 'đợt 5': [10, 10], 'đợt 6': [12, 12] });
    expect(lech).toEqual([]);
  });

  // D8-02 (Thấp, `ops-docs`; AUDIT.md đợt 6 phần 1, ĐÃ SỬA ở phần 2): bản hướng dẫn thử đợt 6 từng có 12 bài mà không có
  // phiếu ghi kết quả. Nay có "Phần E. Kết quả thử" theo đúng dạng các bản đợt 2 đến đợt 5. Giữ làm phép canh thường.
  it('D8-02: bản hướng dẫn thử đợt 6 có phiếu ghi kết quả để trống: 12 dòng cho 12 bài theo đúng thứ tự, phần người thử để trống, hai ô kết luận chưa tích', () => {
    const dong = doc('docs/HUONG-DAN-DUNG-THU-DOT-6.md').split('\n');
    const soBai = dong.filter((d) => /^### Bài \d+\./.test(d)).length;
    const dongPhieu = dong.filter((d) => /^\|\s*\d+\s*\|[^|]+\|\s*☐\s*\|\s*☐\s*\|\s*\|\s*$/.test(d));
    expect([soBai, dongPhieu.length]).toEqual([12, 12]);
    expect(dongPhieu.map((d) => Number(/^\|\s*(\d+)/.exec(d)![1]))).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    // Phiếu nằm trong một phần riêng ở cuối tệp, sau cả 12 bài, có dòng tiêu đề cột đúng dạng các đợt trước.
    const viTri = (mau: RegExp): number => dong.findIndex((d) => mau.test(d));
    expect(viTri(/^## Phần E\. Kết quả thử/)).toBeGreaterThan(viTri(/^### Bài 12\./));
    expect(dong).toContain('| Bài | Nội dung | Đạt | Chưa đạt | Ghi chú |');
    // Phần người thử: họ tên, ngày thử, trình duyệt để trống (chỉ có dấu chấm), không có tên ai điền sẵn.
    for (const nhan of ['- Họ tên:', '- Ngày thử:', '- Trình duyệt và máy đã dùng:']) {
      const d = dong.find((x) => x.startsWith(nhan)) ?? '';
      expect(d, nhan).not.toBe('');
      expect(d.slice(nhan.length).replace(/[.\s/]/g, ''), nhan).toBe('');
    }
    const cuoi = dong.find((d) => d.startsWith('- Kết luận chung:')) ?? '';
    expect(cuoi.match(/☐/g)?.length).toBe(2);
    expect(cuoi).not.toMatch(/☑|☒|\[x\]/i);
  });

  it('hướng dẫn thử đợt 3, Bài 5 cách thử 3: không hứa nút gửi quý II bấm được ngay khi quý I vừa được xác nhận (báo cáo quý II lúc đó còn 17 lỗi)', () => {
    const doan = muc(doc('docs/HUONG-DAN-DUNG-THU-DOT-3.md'), /^### Bài 5\./);
    const cach3 = doan.split('\n').find((d) => /^3\. Khi quý I đã được xác nhận/.test(d)) ?? '';
    expect(cach3).not.toBe('');
    expect(cach3).not.toMatch(/nút gửi của quý II mở được/);
    expect(cach3).toContain('Còn 17 lỗi phải sửa');
  });

  it('hai bản hướng dẫn thử đều mở đầu bằng lời dặn xóa và nạp lại dữ liệu mẫu nếu vừa làm bản kia (D5-05)', () => {
    for (const tep of ['docs/HUONG-DAN-DUNG-THU-DOT-2.md', 'docs/HUONG-DAN-DUNG-THU-DOT-3.md']) {
      // Lời dặn phải đứng trước bài đầu tiên, có đủ ba ý: vừa làm bản kia, xóa dữ liệu mẫu, nạp lại bằng tệp lệnh.
      const noiDung = doc(tep);
      const dau = noiDung.slice(0, noiDung.search(/^## /m));
      expect(dau, tep).toMatch(/vừa làm bản hướng dẫn kia/);
      expect(dau, tep).toMatch(/Xóa (toàn bộ )?dữ liệu mẫu/);
      expect(dau, tep).toContain('nap-du-lieu-mau.bat');
    }
  });
});
