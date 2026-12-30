// Đợt 4, phần 2: kiểm tĩnh cho trang và tài liệu (không cần máy chủ).
// Điều phải giữ:
//   - Câu mà trang và máy chủ hiện cho người dùng đúng từng chữ với ARCHITECTURE.md mục 19.12.
//   - Câu cảnh báo của đặc tả mục 12 còn ở cạnh ô chọn tệp và ô viết của các trang đợt 4.
//   - Ba chỗ mức Thấp của phần 2 (D6-06, D6-07, D6-08) đã sửa ở phần 3: ba phép thử viết theo điều NÊN CÓ nay là phép
//     canh thường (đã bỏ `it.fails`), để chỗ đã sửa không quay lại.
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const GOC_KHO = path.resolve(__dirname, '..');
const doc = (tuongDoi: string): string => readFileSync(path.join(GOC_KHO, tuongDoi), 'utf8');

describe('Câu của đợt 4 đúng từng chữ ở mã và ở bản thiết kế (mục 19.12 điểm 6)', () => {
  const kienTruc = doc('ARCHITECTURE.md');
  const dichVu = doc('src/services/tai-san-service.ts');
  const dichVuViec = doc('src/services/viec-service.ts');

  it('ba câu từ chối 409 của dữ liệu mẫu và câu của hủy gộp có trong dịch vụ và trong bản thiết kế', () => {
    // Câu của lệnh gộp không được bản thiết kế chép nguyên văn (chỉ nêu quy tắc ở 19.12 điểm 2), nên chỉ đối chiếu với mã.
    // Từ phần 3 (19.12 điểm 7), câu "Tài khoản mẫu..." nằm ở hàm chung `doiHoiMauChiTrenMau` của viec-service.ts.
    for (const [cau, coTrongThietKe, ma] of [
      ['Tài khoản mẫu không thao tác trên dữ liệu thật.', true, dichVuViec],
      ['Không gộp mục của dữ liệu mẫu với mục thật.', false, dichVu],
      ['Không giữ riêng mục của dữ liệu mẫu với mục thật.', true, dichVu],
    ] as const) {
      expect(ma, cau).toContain(`'${cau}'`);
      if (coTrongThietKe) expect(kienTruc, cau).toContain(cau);
    }
    expect(dichVu).toContain(
      '`Hủy gộp lúc này thì ${giu.ma} không còn xã, phường nào. Đề nghị đơn vị khai ${giu.ma} chọn lại địa bàn trước.`',
    );
  });

  it('quy tắc "tài khoản mẫu chỉ thao tác trên dữ liệu mẫu" nằm ở một hàm chung, câu chỉ viết một lần; việc, số liệu nền, báo cáo quý và tài sản đều gọi hàm đó (D6-05)', () => {
    const CAU = 'Tài khoản mẫu không thao tác trên dữ liệu thật.';
    const tep = ['viec-service.ts', 'so-lieu-nen-service.ts', 'bao-cao-service.ts', 'tai-san-service.ts'].map((t) => [t, doc(`src/services/${t}`)] as const);
    const dem = (chu: string, cum: string): number => chu.split(cum).length - 1;
    // Câu chỉ có ở viec-service.ts, đúng một lần; ba dịch vụ kia không chép lại câu.
    expect(tep.map(([t, chu]) => [t, dem(chu, CAU)])).toEqual([
      ['viec-service.ts', 1],
      ['so-lieu-nen-service.ts', 0],
      ['bao-cao-service.ts', 0],
      ['tai-san-service.ts', 0],
    ]);
    expect(dichVuViec).toContain('export async function doiHoiMauChiTrenMau(tx: Tx, nguoi: NguoiThucHien, donVi: readonly { laMau: boolean }[]): Promise<void> {');
    // Mỗi dịch vụ gọi hàm chung đúng một lần, trong phần dùng chung của mọi lệnh thẩm định (xác nhận, trả lại, hủy xác nhận;
    // gộp, hủy gộp, giữ riêng, bỏ giữ riêng), sau bước kiểm phiên bản và trước khi ghi.
    for (const [t, chu] of tep) expect(dem(chu, 'await doiHoiMauChiTrenMau(tx, nguoi, ['), t).toBe(1);
    for (const t of ['viec-service.ts', 'so-lieu-nen-service.ts', 'bao-cao-service.ts']) {
      const chu = doc(`src/services/${t}`);
      const thamDinh = chu.slice(chu.indexOf('async function thamDinh('));
      const than = thamDinh.slice(0, thamDinh.indexOf('\n  }\n'));
      const [phienBan, mau, ghi] = [than.indexOf('doiHoiPhienBan('), than.indexOf('await doiHoiMauChiTrenMau('), than.search(/await ghi\(|updateMany\(/)];
      expect(phienBan, t).toBeGreaterThan(-1);
      expect(mau, t).toBeGreaterThan(phienBan);
      expect(ghi, t).toBeGreaterThan(mau);
    }
  });

  it('hai dòng lưu ý khi máy chưa dò hết: trang dùng đúng câu của bản thiết kế, và chỉ hiện khi cờ bật', () => {
    const toanTinh = doc('src/pages/tai-san-toan-tinh.tsx');
    const nhapExcel = doc('src/pages/tai-san-nhap-excel.tsx');
    const cauBan = 'Danh mục rất lớn nên máy mới dò được một phần. Danh sách dưới đây có thể chưa đủ.';
    const cauTep = 'Tệp có nhiều tên gần giống nhau nên máy chưa so hết các dòng. Xem lại danh sách trước khi thêm.';
    expect(kienTruc).toContain(cauBan);
    expect(kienTruc).toContain(cauTep);
    expect(toanTinh).toContain(cauBan);
    expect(nhapExcel).toContain(cauTep);
    expect(toanTinh).toMatch(/t\.meta\.chuaDoHet && \(\s*<ThongBao loai="luu-y">/);
    expect(nhapExcel).toMatch(/chuaDoHet\s*&&/);
  });
});

describe('Câu cảnh báo của đặc tả mục 12 ở các trang đợt 4', () => {
  it('thành phần cảnh báo có ở trang nhập Excel, ở biểu một mục (cạnh ô Hiện trạng), ở khối minh chứng, và từ phần 3 ở hai ô lý do (bỏ mục, hủy gộp); câu đúng nguyên văn', () => {
    expect(doc('src/components/ui/thong-bao.tsx')).toContain(
      'Không được nhập hoặc tải lên: tài liệu mật, tên người vi phạm, nội dung vụ án, thông tin người tố cáo.',
    );
    const dem = (tep: string): number => (doc(tep).match(/<LoiNhacMat\b/g) ?? []).length;
    expect(dem('src/pages/tai-san-nhap-excel.tsx')).toBe(1);
    expect(dem('src/components/ui/tai-san.tsx')).toBeGreaterThanOrEqual(2);
    expect(dem('src/components/ui/minh-chung.tsx')).toBeGreaterThanOrEqual(1);
    // INFO-72 (đã sửa ở phần 3): ô "Lý do bỏ" của đơn vị và ô "Lý do hủy gộp" của Phòng 2.
    expect(dem('src/components/tai-san/bieu-muc.tsx')).toBe(1);
    expect(dem('src/pages/tai-san-chi-tiet.tsx')).toBe(1);
  });
});

describe('Ba chỗ mức Thấp của đợt 4, phần 2 đã sửa ở phần 3 (phép canh, không cho quay lại)', () => {
  it('D6-07: trong dot-4.css không nút nào được đặt chiều cao tối thiểu dưới 44px (GIAO-DIEN.md 8.1 và mục 19 điểm 3)', () => {
    const css = doc('src/styles/dot-4.css').replace(/\/\*[\s\S]*?\*\//g, '');
    const thap: string[] = [];
    for (const m of css.matchAll(/([^{}]+)\{([^{}]*)\}/g)) {
      const [boChon, khaiBao] = [m[1]!.trim(), m[2]!];
      if (!/\.nut\b|\bbutton\b/.test(boChon)) continue;
      const cao = /min-height:\s*(\d+(?:\.\d+)?)px/.exec(khaiBao);
      if (cao && Number(cao[1]) < 44) thap.push(`${boChon} { min-height: ${cao[1]}px }`);
    }
    // Trước khi sửa: `.chon-dia-ban__chip .nut { min-height: 36px }`, đo trên trình duyệt nút "Gỡ" cao 41,6px.
    expect(thap).toEqual([]);
  });

  it('D6-06: hướng dẫn thử đợt 4, Bài 3a bước 3 không hứa nút ghi "Chọn xã, phường (2 đã chọn)" khi danh sách còn mở (lúc đó nút ghi "Ẩn danh sách")', () => {
    // Mã: nút chỉ ghi "Chọn xã, phường (n đã chọn)" khi danh sách đang ẩn.
    expect(doc('src/components/ui/tai-san.tsx')).toContain('{dangMo ? "Ẩn danh sách" : `Chọn xã, phường (${chon.length} đã chọn)`}');
    const huongDan = doc('docs/HUONG-DAN-DUNG-THU-DOT-4.md').split('\n');
    const buoc3 = huongDan.find((d) => d.startsWith('| 3 | Tích **Xã Mẫu 01**'));
    expect(buoc3).toBeDefined();
    const [, , lamGi, seThay] = buoc3!.split('|').map((o) => o.trim());
    const coBamAn = lamGi!.includes('Ẩn danh sách');
    expect(coBamAn || !seThay!.includes('Chọn xã, phường (2 đã chọn)')).toBe(true);
    // Sau khi sửa: bước 3 nói đúng chữ trên nút lúc danh sách còn mở.
    expect(seThay).toContain('**Ẩn danh sách**');
  });

  it('D6-08: đoạn mở đầu của hướng dẫn cập nhật nói đủ số phần đang có và chỉ phần mới nhất là phần dùng cho bản hiện tại (đợt 7: sáu phần, Phần 6)', () => {
    const capNhat = doc('docs/HUONG-DAN-CAP-NHAT.md');
    // Tệp có đủ sáu phần, phần mới nhất đứng trên cùng (đợt 5 thêm Phần 4; đợt 6 thêm Phần 5; đợt 7 thêm Phần 6: đợt 6 lên đợt 7).
    const tieuDe = capNhat.split('\n').filter((d) => /^## Phần \d+\. /.test(d));
    expect(tieuDe).toEqual([
      '## Phần 6. Cập nhật từ bản đợt 6 lên bản đợt 7',
      '## Phần 5. Cập nhật từ bản đợt 5 lên bản đợt 6',
      '## Phần 4. Cập nhật từ bản đợt 4 lên bản đợt 5',
      '## Phần 3. Cập nhật từ bản đợt 3 lên bản đợt 4',
      '## Phần 2. Cập nhật từ bản đợt 2 lên bản đợt 3',
      '## Phần 1. Cập nhật từ bản đợt 1 lên bản đợt 2',
    ]);
    const moDau = capNhat.split('\n').slice(0, 6).join('\n');
    expect(moDau).toContain('Có sáu phần');
    expect(moDau).toContain('(Phần 6, dùng cho bản hiện tại)');
    for (const cu of ['Có năm phần', 'Có bốn phần', 'Có ba phần', 'Có hai phần', 'Phần 5, dùng cho bản hiện tại', 'Phần 4, dùng cho bản hiện tại', 'Phần 3, dùng cho bản hiện tại', 'Phần 2, dùng cho bản hiện tại']) expect(moDau, cu).not.toContain(cu);
    // Đoạn mở đầu nhắc đủ cả sáu phần, mỗi phần đúng một lần và đúng cặp đợt.
    for (const n of [1, 2, 3, 4, 5, 6]) expect(moDau.split(`cập nhật từ bản đợt ${n} lên bản đợt ${n + 1} (Phần ${n}`).length - 1, `Phần ${n}`).toBe(1);
    // Cả tệp chỉ có một chỗ nói phần nào dùng cho bản hiện tại.
    expect(capNhat.split('dùng cho bản hiện tại').length - 1).toBe(1);
  });
});
