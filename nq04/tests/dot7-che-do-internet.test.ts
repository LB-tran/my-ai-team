// Đợt 7: chế độ Internet (ARCHITECTURE.md mục 22.2, 22.10 điểm 2).
// - Từ chối khởi động: chạy ĐÚNG tệp máy chủ thật trong tiến trình con với từng cấu hình thiếu, đọc mã thoát và câu in ra.
// - Phép kiểm tên máy (Host), nguồn yêu cầu (Origin), cookie, HSTS: ứng dụng thật dựng trên CSDL tạm, không mở cổng.
// Tên miền trong tệp này chỉ là tên ví dụ của kiến trúc. CSDL và kho tệp nằm trong thư mục tạm ngoài kho mã.
import { spawn } from 'node:child_process';
import type { ChildProcess } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { copyFileSync, mkdirSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import net from 'node:net';
import { networkInterfaces } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import request from 'supertest';
import type { Response } from 'supertest';
import { afterAll, afterEach, beforeAll, describe, expect, inject, it } from 'vitest';
import { loiCheDoInternet } from '@/models/env';
import { dungDanCu } from './helpers/du-lieu';
import type { DanCu } from './helpers/du-lieu';
import { COOKIE, Khach, cauLoi, maLoi, setCookiePhien } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';
import type { BoThu } from './helpers/ung-dung';

const GOC = path.resolve(import.meta.dirname, '..');
const TSX = pathToFileURL(createRequire(import.meta.url).resolve('tsx')).href;
const TEN_MIEN = 'nq04.vi-du.vn';

const DONG_DAU = 'Chưa mở được hệ thống ở chế độ Internet (CHAY_TREN_INTERNET=1) vì cấu hình chưa đủ:';
const DONG_CUOI = 'Sửa tệp .env rồi khởi động lại.';
const CAU = {
  host: 'ALLOWED_HOSTS đang để trống. Ghi tên miền mà người dùng gõ, ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
  proxy:
    'TRUST_PROXY đang là 0. Ở chế độ Internet luôn có một lớp chuyển tiếp đứng trước: đặt TRUST_PROXY bằng số lớp đó (thường là 1). Nếu lớp đứng trước không chuyển địa chỉ mạng thật của người dùng thì vẫn đặt TRUST_PROXY=1 và đặt thêm API_GIOI_HAN_IP=0, LOGIN_SAI_GIOI_HAN_IP=0.' +
    // K2a (ARCHITECTURE.md mục 22.10 điểm 32; AUDIT.md D11-02): câu cũ chỉ nêu hai giới hạn tắt được; giới hạn thứ ba theo
    // địa chỉ mạng thì không tắt được. Câu thêm ghim nguyên văn điểm 32, kể cả dấu cách đầu câu.
    ' Giới hạn số lần gọi đăng nhập theo địa chỉ mạng (LOGIN_RATE_LIMIT, mặc định 300 lần mỗi 15 phút) vẫn còn và không đặt về 0 được.',
  cookie: 'COOKIE_SECURE đang là false. Xóa dòng COOKIE_SECURE trong tệp .env.',
  cong: 'HOST đang cho máy khác vào thẳng cổng của phần mềm. Xóa dòng HOST trong tệp .env, hoặc ghi HOST=127.0.0.1',
} as const;
// K2b, K2c (điểm 32): mục của ALLOWED_HOSTS sai dạng, hoặc kèm cổng 443. Mục được in lại, cắt ở 80 ký tự.
// K4 (a) (ARCHITECTURE.md mục 22.10 điểm 34; AUDIT.md INFO-169, mục 7.20): trong câu "ghi sai dạng", 80 ký tự đầu của mục
// được in lại với mọi ký tự nằm ngoài khoảng ASCII in được (mã 0x20 đến 0x7E) thay bằng dấu "?". Hàm dưới đây tự tính theo
// từng đơn vị mã, không dùng lại biểu thức của mã nguồn; các ca chính còn được ghim bằng chữ viết sẵn trong từng test.
const inLaiK4 = (muc: string): string => {
  let ra = '';
  for (let i = 0; i < Math.min(muc.length, 80); i++) {
    const ma = muc.charCodeAt(i);
    ra += ma >= 0x20 && ma <= 0x7e ? muc.charAt(i) : '?';
  }
  return ra;
};
const CAU_SAI_DANG_DAU = 'ALLOWED_HOSTS có mục ghi sai dạng: "';
const CAU_SAI_DANG_DUOI = '". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn';
const cauSaiDang = (muc: string): string => `${CAU_SAI_DANG_DAU}${inLaiK4(muc)}${CAU_SAI_DANG_DUOI}`;
const cau443 = (muc: string): string =>
  `ALLOWED_HOSTS có mục ghi kèm cổng 443: "${muc.slice(0, 80)}". Bỏ phần :443, chỉ ghi tên miền. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn`;
// K3 (điểm 32): các dòng cửa sổ in khi đã chạy.
const DONG_CHAY_THUONG = 'Hệ thống đã chạy. Mở trình duyệt và vào địa chỉ:';
const DONG_CHAY_INTERNET = 'Hệ thống đã chạy ở chế độ Internet. Phần mềm chỉ nhận yêu cầu gửi tới địa chỉ sau, qua lớp HTTPS đứng trước:';
const dongTuChoi = (cong: number): string => `Mọi địa chỉ khác đều bị từ chối, kể cả http://localhost:${cong} mở ngay trên máy này.`;
const DONG_TU_CHOI_NGAN = 'Mọi địa chỉ khác đều bị từ chối.';
const DONG_TAT = 'Đóng cửa sổ này hoặc bấm Ctrl+C để tắt hệ thống.';
/** Dòng trống đứng ngay trước dòng mở đầu, rồi `soDong` dòng kể từ dòng mở đầu. Máy chủ có thể in dòng khác trước đó (ví dụ câu chưa có tài khoản quản trị). */
function khoiDiaChi(ra: string, dongMoDau: string, soDong: number): string[] {
  const dong = ra.split('\n');
  const i = dong.indexOf(dongMoDau);
  return i < 1 ? [] : dong.slice(i - 1, i + soDong);
}
const CAU_HOST_LA = 'Địa chỉ truy cập này không được phép. Dùng địa chỉ do quản trị cung cấp.';
const HSTS = 'max-age=31536000';

const ngu = (ms: number): Promise<void> => new Promise((r) => setTimeout(r, ms));

// ---------------------------------------------------------------------------------------------------------------------
// Phần 1: hàm kiểm cấu hình (bảng đủ mọi tổ hợp)
// ---------------------------------------------------------------------------------------------------------------------
describe('loiCheDoInternet: bảng điều kiện (mục 22.2)', () => {
  type CauHinh = Parameters<typeof loiCheDoInternet>[0];
  const DU: CauHinh = { CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [TEN_MIEN], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' };

  it('đủ cấu hình thì không có lỗi nào; HOST ::1 và TRUST_PROXY lớn hơn 1 cũng được', () => {
    expect(loiCheDoInternet(DU)).toEqual([]);
    expect(loiCheDoInternet({ ...DU, HOST: '::1', TRUST_PROXY: 2 })).toEqual([]);
    expect(loiCheDoInternet({ ...DU, COOKIE_SECURE: 'auto' })).toEqual([]);
  });

  it('chế độ Internet TẮT: cấu hình thiếu cỡ nào cũng không báo (giữ nguyên cách chạy của đợt 6)', () => {
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' })).toEqual([]);
  });

  it('từng điều kiện riêng lẻ cho đúng một câu, nêu đúng tên biến cần sửa', () => {
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [] })).toEqual([CAU.host]);
    expect(loiCheDoInternet({ ...DU, TRUST_PROXY: 0 })).toEqual([CAU.proxy]);
    expect(loiCheDoInternet({ ...DU, COOKIE_SECURE: false })).toEqual([CAU.cookie]);
    for (const host of ['0.0.0.0', '::', 'localhost', '192.168.1.10', '127.0.0.2', '127.1', '', ' 127.0.0.1', '[::1]', '::ffff:127.0.0.1']) {
      expect(loiCheDoInternet({ ...DU, HOST: host }), `HOST=${JSON.stringify(host)}`).toEqual([CAU.cong]);
    }
  });

  it('thiếu cả bốn: bốn câu theo đúng thứ tự của mục 22.2', () => {
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' })).toEqual([
      CAU.host,
      CAU.proxy,
      CAU.cookie,
      CAU.cong,
    ]);
  });

  // ----- K2b, K2c, K2d (ARCHITECTURE.md mục 22.10 điểm 32; AUDIT.md mục 7.18) -----
  const TEN_DAI = `${'a'.repeat(100)}.vi-du.vn`;
  /** Mục máy chủ nhận lúc khởi động. Giá trị ở đây đã là chữ thường, như bước đọc cấu hình trả về. */
  const MUC_NHAN = [TEN_MIEN, 'may-thu-01.ten-mang-vi-du.ts.net', `${TEN_MIEN}:8443`, `${TEN_MIEN}:80`, 'localhost', 'localhost:3004', '192.0.2.10', TEN_DAI];
  /** Mục sai dạng: máy chủ không khởi động, in lại đúng mục đó. */
  const MUC_SAI_DANG = [
    `https://${TEN_MIEN}`,
    `http://${TEN_MIEN}`,
    `${TEN_MIEN}/`,
    `${TEN_MIEN}/dang-nhap`,
    '*.vi-du.vn',
    '*',
    `${TEN_MIEN}:`,
    `${TEN_MIEN}:123456`,
    `${TEN_MIEN}:8443/`,
    ':443',
    `a.vi-du.vn b.vi-du.vn`,
    'a.vi-du.vn;b.vi-du.vn',
    'a.vi-du.vn\tb.vi-du.vn',
    'tên-miền.vi-du.vn',
    `https://${TEN_DAI}`,
  ];
  /** K2d, chủ ý của Leader (biết mà giữ): hai dạng này `kiemHost` khớp được nhưng chế độ Internet không nhận. */
  const MUC_K2D = ['[::1]', '[2001:db8::1]:8443', 'ten_may.vi-du.vn'];
  // ----- K4 (ARCHITECTURE.md mục 22.10 điểm 34; AUDIT.md INFO-170, mục 7.20) -----
  /** K4 (b): trước lượt sửa, các mục này được nhận lúc khởi động rồi máy chủ từ chối chính tên đúng lúc chạy. */
  const MUC_K4_TU_CHOI = [
    // dấu chấm thừa
    'ten.', '.ten', 'a..b', 'a.b.', '.', '..', 'ten.vi-du.vn.',
    // nhãn bắt đầu hoặc kết thúc bằng dấu gạch ngang
    '-a.b', 'a-.b', 'a.-b', 'a.b-', '-', 'a.-.b',
    // cổng: số 0 đứng đầu, số 0, ngoài khoảng 1 đến 65535
    'ten:0443', 'ten:0', 'ten:00', 'ten:01', 'ten:065535', 'ten:65536', 'ten:70000', 'ten:99999', 'ten:100000',
    // cổng đặt sai chỗ
    'ten.:80', 'ten:80.', 'ten::80', 'ten:80:80', ':80', 'ten:', 'ten:+80', 'ten:-1', 'ten:8e1', 'ten: 80',
  ];
  /** K4 (b): các mục này vẫn phải được nhận. */
  const MUC_K4_NHAN = [
    TEN_MIEN, 'may-thu-01.ten-mang-vi-du.ts.net', 'localhost', 'localhost:3005', '127.0.0.1', '127.0.0.1:3005',
    'ten:8443', 'ten:1', 'ten:9', 'ten:10', 'ten:65534', 'ten:65535', 'a', '0', 'a-b', 'a--b', 'xn--vi-du-abc.vi-du.vn',
  ];

  it('K2b: mỗi mục ALLOWED_HOSTS đúng dạng tên máy (kèm cổng khác 443 cũng được) thì không báo gì', () => {
    for (const muc of MUC_NHAN) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([]);
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: MUC_NHAN })).toEqual([]);
  });

  it('K2b: mục sai dạng (http://, https://, dấu /, dấu *, khoảng trắng, chữ có dấu) cho đúng một câu, in lại mục đó, cắt ở 80 ký tự; K4 (a): dấu tab và chữ có dấu trong mục được in thành dấu ?', () => {
    // Sửa ở lượt 7.20: trước K4 (a), test này ghim "in lại đúng mục đó" cho cả mục có dấu tab và mục có chữ có dấu. Nay hai
    // mục đó được in với dấu "?" ở chỗ ký tự ngoài ASCII in được (chủ ý của điểm 34); mục chỉ gồm ASCII in được vẫn in nguyên.
    for (const muc of MUC_SAI_DANG) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([cauSaiDang(muc)]);
    // Ghim bằng chữ viết sẵn, không qua hàm tính của test.
    const inLai = (muc: string): string => loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] })[0] ?? '';
    expect(inLai('*.vi-du.vn')).toBe(`${CAU_SAI_DANG_DAU}*.vi-du.vn${CAU_SAI_DANG_DUOI}`);
    expect(inLai('a.vi-du.vn b.vi-du.vn')).toBe(`${CAU_SAI_DANG_DAU}a.vi-du.vn b.vi-du.vn${CAU_SAI_DANG_DUOI}`);
    expect(inLai(`https://${TEN_MIEN}`)).toBe(`${CAU_SAI_DANG_DAU}https://nq04.vi-du.vn${CAU_SAI_DANG_DUOI}`);
    expect(inLai('a.vi-du.vn\tb.vi-du.vn')).toBe(`${CAU_SAI_DANG_DAU}a.vi-du.vn?b.vi-du.vn${CAU_SAI_DANG_DUOI}`);
    expect(inLai('tên-miền.vi-du.vn'.normalize('NFC'))).toBe(`${CAU_SAI_DANG_DAU}t?n-mi?n.vi-du.vn${CAU_SAI_DANG_DUOI}`);
    // Mục dài: phần in lại đúng 80 ký tự đầu, không hơn.
    const dai = `https://${TEN_DAI}`;
    expect(dai.length).toBeGreaterThan(80);
    expect(cauSaiDang(dai)).toContain(`"${dai.slice(0, 80)}". Chỉ ghi tên miền`);
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [dai] })[0]).not.toContain(dai.slice(0, 81));
  });

  it('K2c: mục đúng dạng nhưng kết thúc bằng :443 cho câu riêng về cổng 443; cổng khác (8443, 4430, 1443, 44300) vẫn nhận', () => {
    for (const muc of [`${TEN_MIEN}:443`, 'localhost:443', '192.0.2.10:443']) {
      expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([cau443(muc)]);
    }
    for (const muc of [`${TEN_MIEN}:8443`, `${TEN_MIEN}:4430`, `${TEN_MIEN}:1443`, `${TEN_MIEN}:44300`]) {
      expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([]);
    }
  });

  it('K2d (chủ ý, biết mà giữ): địa chỉ IPv6 trong ngoặc vuông và tên có dấu gạch dưới bị coi là sai dạng ở chế độ Internet', () => {
    for (const muc of MUC_K2D) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([cauSaiDang(muc)]);
  });

  it('K4 (b): dấu chấm thừa, nhãn bắt đầu hoặc kết thúc bằng gạch ngang, cổng ngoài 1 đến 65535 hoặc có số 0 đứng đầu: báo bằng chính câu "ghi sai dạng", in lại đúng mục', () => {
    for (const muc of MUC_K4_TU_CHOI) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([cauSaiDang(muc)]);
    // Hai mục của AUDIT.md INFO-170, ghim bằng chữ viết sẵn; mục đúng đứng cạnh không bị nêu.
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: ['ten.', 'ten', 'ten:0443'] })).toEqual([
      'ALLOWED_HOSTS có mục ghi sai dạng: "ten.". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
      'ALLOWED_HOSTS có mục ghi sai dạng: "ten:0443". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
    ]);
  });

  it('K4 (b): tên đúng dạng, kèm hay không kèm cổng từ 1 đến 65535 viết không có số 0 đứng đầu, vẫn được nhận; mục kèm :443 vẫn ra câu riêng về cổng 443', () => {
    for (const muc of [...MUC_K4_NHAN, ...MUC_NHAN]) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([]);
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: MUC_K4_NHAN })).toEqual([]);
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: ['ten:443'] })).toEqual([
      'ALLOWED_HOSTS có mục ghi kèm cổng 443: "ten:443". Bỏ phần :443, chỉ ghi tên miền. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
    ]);
    // K2c xét với mục đã đúng dạng: mục vừa sai dạng vừa kết thúc bằng :443 thì ra câu sai dạng, một câu thôi.
    for (const muc of ['ten.:443', '-ten:443', `https://${TEN_MIEN}:443`, 'ten:0443']) {
      expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] }), muc).toEqual([cauSaiDang(muc)]);
    }
  });

  it('K4 (a): phần in lại của câu "ghi sai dạng" chỉ còn ASCII in được, không quá 80 ký tự: dấu xuống dòng, ESC, tab, chữ có dấu, emoji vắt qua mốc 80, ký tự đổi chiều chữ đều thành dấu ?', () => {
    const A79 = 'a'.repeat(79);
    const A78 = 'a'.repeat(78);
    // [mục, phần in lại mong đợi viết sẵn]
    const CA_IN: [string, string][] = [
      ['a.vi-du.vn\nHệ thống đã chạy.'.normalize('NFC'), 'a.vi-du.vn?H? th?ng ?? ch?y.'],
      ['a\r\nb', 'a??b'],
      ['a\u001b[2J\u001b[Hb', 'a?[2J?[Hb'],
      ['a\u001b]0;x\u0007b', 'a?]0;x?b'],
      ['a\tb', 'a?b'],
      ['a\u0000b\u0008c\u007fd\u009be\u0085f', 'a?b?c?d?e?f'],
      ['a\u2028b\u2029c', 'a?b?c'],
      ['a\u202eb\u2066c\u2069d\u200fe', 'a?b?c?d?e'],
      // Emoji là hai đơn vị mã: nằm vắt qua mốc 80 thì chỉ nửa đầu lọt vào, và nửa đó cũng thành "?".
      [`${A79}\u{1F600}zzz`, `${A79}?`],
      [`${A78}\u{1F600}zzz`, `${A78}??`],
      ['\u{1F600}'.repeat(50), '?'.repeat(80)],
      // Dấu xuống dòng nằm ngay sau mốc 80 thì bị cắt bỏ, không in.
      [`${'a'.repeat(80)}\nb`, 'a'.repeat(80)],
      // Hai đầu khoảng: 0x1F thành "?", 0x20 và 0x7E giữ, 0x7F thành "?". Dấu nháy kép là ASCII in được nên giữ.
      ['\u001f \u007e\u007f*', '? ~?*'],
      ['a"b', 'a"b'],
    ];
    for (const [muc, mong] of CA_IN) {
      const cau = loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] });
      expect(cau, JSON.stringify(muc)).toEqual([`${CAU_SAI_DANG_DAU}${mong}${CAU_SAI_DANG_DUOI}`]);
      expect(mong.length).toBeLessThanOrEqual(80);
      // Cả câu nằm trên một dòng, không có ký tự điều khiển hay ký tự đổi chiều chữ.
      // eslint-disable-next-line no-control-regex
      expect(cau[0], JSON.stringify(muc)).not.toMatch(/[\u0000-\u001f\u007f-\u009f\u2028\u2029\u200e\u200f\u202a-\u202e\u2066-\u2069\ud800-\udfff]/);
    }
  });

  it('K4 (b): mục rất dài (một triệu ký tự; đúng dạng, hoặc gần đúng rồi sai ở cuối) không làm phép kiểm chậm bất thường; câu báo không dài theo mục', () => {
    // Đo ở AUDIT.md mục 7.20: mỗi ca dưới 10 mili giây với một triệu ký tự. Mốc 2.000 mili giây là để bắt ca biểu thức quay
    // lui theo cấp số nhân (khi đó thời gian tính bằng phút), không phải để đo tốc độ máy.
    const N = 1_000_000;
    const CA_DAI: [string, string, 'nhan' | 'sai' | '443'][] = [
      ['một nhãn dài, đúng dạng', 'a'.repeat(N), 'nhan'],
      ['nhiều nhãn, đúng dạng', `${'a.'.repeat(N / 2)}a`, 'nhan'],
      ['nhãn có gạch ngang, đúng dạng', `${'a-'.repeat(N / 2)}a`, 'nhan'],
      ['một nhãn dài rồi dấu !', `${'a'.repeat(N)}!`, 'sai'],
      ['nhiều nhãn rồi dấu !', `${'a.'.repeat(N / 2)}a!`, 'sai'],
      ['nhiều nhãn rồi dấu chấm cuối', 'a.'.repeat(N / 2), 'sai'],
      ['kết thúc bằng gạch ngang', 'a-'.repeat(N / 2), 'sai'],
      ['chữ a rồi toàn gạch ngang', `a${'-'.repeat(N)}`, 'sai'],
      ['nhãn aa-aa lặp rồi gạch ngang', `${'aa-aa.'.repeat(N / 5)}-`, 'sai'],
      ['toàn dấu chấm', '.'.repeat(N), 'sai'],
      ['nhiều nhãn rồi cổng 0443', `${'a.'.repeat(N / 2)}a:0443`, 'sai'],
      ['nhiều nhãn rồi cổng 70000', `${'a.'.repeat(N / 2)}a:70000`, 'sai'],
      ['nhiều nhãn rồi :443', `${'a.'.repeat(N / 2)}a:443`, '443'],
    ];
    for (const [ten, muc, mong] of CA_DAI) {
      const t0 = performance.now();
      const cau = loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [muc] });
      const ms = performance.now() - t0;
      expect(ms, ten).toBeLessThan(2000);
      if (mong === 'nhan') expect(cau, ten).toEqual([]);
      else {
        expect(cau, ten).toHaveLength(1);
        expect(cau[0]?.startsWith(mong === 'sai' ? CAU_SAI_DANG_DAU : 'ALLOWED_HOSTS có mục ghi kèm cổng 443: "'), ten).toBe(true);
        expect(cau[0]?.length, ten).toBeLessThan(250);
      }
    }
  });

  it('K2b, K2c: nhiều mục thì mỗi mục sai một dòng, theo thứ tự ghi, mục đúng không bị nêu; các câu này đứng sau câu ALLOWED_HOSTS trống và trước câu TRUST_PROXY', () => {
    const ds = ['a.vi-du.vn', 'https://b.vi-du.vn', 'c.vi-du.vn:443', 'd.vi-du.vn/x', 'e.vi-du.vn:8443'];
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: ds })).toEqual([cauSaiDang('https://b.vi-du.vn'), cau443('c.vi-du.vn:443'), cauSaiDang('d.vi-du.vn/x')]);
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [`https://${TEN_MIEN}`, `${TEN_MIEN}:443`], TRUST_PROXY: 0, COOKIE_SECURE: false, HOST: '0.0.0.0' })).toEqual([
      cauSaiDang(`https://${TEN_MIEN}`),
      cau443(`${TEN_MIEN}:443`),
      CAU.proxy,
      CAU.cookie,
      CAU.cong,
    ]);
  });

  it('K2b, K2c chỉ áp ở chế độ Internet: chế độ này tắt thì mục sai dạng, mục kèm :443 và mục K2d đều không bị báo', () => {
    for (const muc of [...MUC_SAI_DANG, ...MUC_K2D, `${TEN_MIEN}:443`]) {
      expect(loiCheDoInternet({ ...DU, CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: [muc] }), muc).toEqual([]);
    }
    // K4 cũng chỉ áp ở chế độ Internet (điểm 34): các mục K4 từ chối, kể cả mục có ký tự điều khiển, không bị báo khi chế độ này tắt.
    for (const muc of [...MUC_K4_TU_CHOI, 'a\nb', 'a\u001b[2Jb']) {
      expect(loiCheDoInternet({ ...DU, CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: [muc] }), JSON.stringify(muc)).toEqual([]);
    }
    expect(loiCheDoInternet({ ...DU, CHAY_TREN_INTERNET: false, ALLOWED_HOSTS: MUC_K4_TU_CHOI })).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 2: tệp máy chủ thật trong tiến trình con
// ---------------------------------------------------------------------------------------------------------------------
describe('Máy chủ thật: bật chế độ Internet mà cấu hình thiếu thì KHÔNG khởi động (mục 22.1 điều kiện 2, 22.2)', () => {
  let thuMuc: string;
  const dangChay: ChildProcess[] = [];

  beforeAll(() => {
    thuMuc = path.join(inject('thuMucTam'), 'dot7-internet');
    mkdirSync(thuMuc, { recursive: true });
  });
  afterEach(() => {
    // Chỉ dừng đúng tiến trình con do test này bật.
    for (const con of dangChay.splice(0)) if (con.exitCode === null && con.signalCode === null) con.kill('SIGKILL');
  });

  function congTrong(): Promise<number> {
    return new Promise((xong, hong) => {
      const s = net.createServer();
      s.once('error', hong);
      s.listen(0, '127.0.0.1', () => {
        const cong = (s.address() as net.AddressInfo).port;
        s.close(() => xong(cong));
      });
    });
  }
  const noiDuoc = (cong: number, may: string): Promise<boolean> =>
    new Promise((xong) => {
      const o = net.connect({ port: cong, host: may, timeout: 1500 });
      o.once('connect', () => {
        o.destroy();
        xong(true);
      });
      o.once('timeout', () => {
        o.destroy();
        xong(false);
      });
      o.once('error', () => xong(false));
    });

  interface KetQua {
    ma: number | null;
    ra: string;
    loi: string;
    daLen: boolean;
    cong: number;
    con: ChildProcess;
  }
  /** CSDL khuôn (đã qua mọi migration, chưa có tài khoản): máy chủ mở được nếu cấu hình cho phép. */
  async function batMayChu(bien: Record<string, string>): Promise<KetQua> {
    const tep = path.join(thuMuc, `csdl-${randomUUID()}.db`);
    copyFileSync(inject('tepKhuon'), tep);
    const cong = await congTrong();
    const con = spawn(process.execPath, ['--import', TSX, path.join(GOC, 'src', 'api', 'server.ts')], {
      cwd: GOC,
      env: {
        ...process.env,
        DATABASE_URL: `file:${tep}`,
        THU_MUC_TEP: path.join(thuMuc, `tep-${path.basename(tep, '.db')}`),
        THU_MUC_SAO_LUU: path.join(thuMuc, `sao-luu-${path.basename(tep, '.db')}`),
        NODE_ENV: 'test',
        LOG_LEVEL: 'silent',
        PORT: String(cong),
        ...bien,
      },
      stdio: ['ignore', 'pipe', 'pipe'],
    });
    dangChay.push(con);
    let ra = '';
    let loi = '';
    con.stdout!.on('data', (d: Buffer) => (ra += d.toString('utf8')));
    con.stderr!.on('data', (d: Buffer) => (loi += d.toString('utf8')));
    const dongOng = new Promise<void>((xong) => con.once('close', () => xong()));
    for (let i = 0; i < 900 && con.exitCode === null && !ra.includes('Hệ thống đã chạy'); i++) await ngu(100);
    // Tiến trình đã thoát: chờ tới khi hai ống đầu ra đóng hẳn (đã đọc hết), không chờ theo đồng hồ; máy đang bận
    // (nhiều bộ test chạy cùng lúc) thì 50 ms có thể chưa đủ để đọc hết câu báo.
    if (con.exitCode !== null || con.signalCode !== null) await Promise.race([dongOng, ngu(5000)]);
    else await ngu(50);
    return { ma: con.exitCode, ra, loi, daLen: ra.includes('Hệ thống đã chạy'), cong, con };
  }
  async function tat(may: KetQua): Promise<void> {
    may.con.kill('SIGTERM');
    for (let i = 0; i < 80 && may.con.exitCode === null && may.con.signalCode === null; i++) await ngu(100);
  }

  const DU = { CHAY_TREN_INTERNET: '1', ALLOWED_HOSTS: TEN_MIEN, TRUST_PROXY: '1' };
  const CA: { ten: string; bien: Record<string, string>; cau: string[] }[] = [
    { ten: 'chỉ bật CHAY_TREN_INTERNET=1, không đặt gì khác', bien: { CHAY_TREN_INTERNET: '1' }, cau: [CAU.host, CAU.proxy] },
    { ten: 'thiếu ALLOWED_HOSTS', bien: { ...DU, ALLOWED_HOSTS: '' }, cau: [CAU.host] },
    { ten: 'ALLOWED_HOSTS chỉ có dấu phẩy và khoảng trắng', bien: { ...DU, ALLOWED_HOSTS: ' , ,' }, cau: [CAU.host] },
    { ten: 'TRUST_PROXY=0 ghi rõ', bien: { ...DU, TRUST_PROXY: '0' }, cau: [CAU.proxy] },
    { ten: 'TRUST_PROXY không đặt (mặc định 0)', bien: { ...DU, TRUST_PROXY: '' }, cau: [CAU.proxy] },
    // 22.10 điểm 2: không có ngoại lệ "đã tắt giới hạn theo địa chỉ".
    { ten: 'TRUST_PROXY=0 dù đã tắt hai giới hạn theo địa chỉ mạng', bien: { ...DU, TRUST_PROXY: '0', API_GIOI_HAN_IP: '0', LOGIN_SAI_GIOI_HAN_IP: '0' }, cau: [CAU.proxy] },
    { ten: 'COOKIE_SECURE=false', bien: { ...DU, COOKIE_SECURE: 'false' }, cau: [CAU.cookie] },
    { ten: 'HOST=0.0.0.0', bien: { ...DU, HOST: '0.0.0.0' }, cau: [CAU.cong] },
    { ten: 'HOST=localhost', bien: { ...DU, HOST: 'localhost' }, cau: [CAU.cong] },
    { ten: 'HOST=::', bien: { ...DU, HOST: '::' }, cau: [CAU.cong] },
    {
      ten: 'sai cả bốn',
      bien: { CHAY_TREN_INTERNET: '1', ALLOWED_HOSTS: '', TRUST_PROXY: '0', COOKIE_SECURE: 'false', HOST: '0.0.0.0' },
      cau: [CAU.host, CAU.proxy, CAU.cookie, CAU.cong],
    },
    // K2b, K2c (điểm 32). Trước lượt sửa, `ALLOWED_HOSTS=https://<tên>` vẫn khởi động được rồi máy chủ từ chối chính tên
    // đúng (AUDIT.md INFO-155). Nay máy chủ dừng ngay, in lại đúng mục sai (đã đổi về chữ thường).
    { ten: 'K2b: ALLOWED_HOSTS ghi kèm https://', bien: { ...DU, ALLOWED_HOSTS: `https://${TEN_MIEN}` }, cau: [cauSaiDang(`https://${TEN_MIEN}`)] },
    { ten: 'K2b: ALLOWED_HOSTS viết hoa, kèm http:// và dấu / cuối', bien: { ...DU, ALLOWED_HOSTS: 'HTTP://NQ04.Vi-Du.vn/' }, cau: [cauSaiDang(`http://${TEN_MIEN}/`)] },
    { ten: 'K2b: ALLOWED_HOSTS có dấu *', bien: { ...DU, ALLOWED_HOSTS: '*.vi-du.vn' }, cau: [cauSaiDang('*.vi-du.vn')] },
    { ten: 'K2c: ALLOWED_HOSTS kèm :443', bien: { ...DU, ALLOWED_HOSTS: `${TEN_MIEN}:443` }, cau: [cau443(`${TEN_MIEN}:443`)] },
    {
      ten: 'K2b, K2c: bốn mục, ba mục sai (mỗi mục sai một dòng, mục đúng không bị nêu)',
      bien: { ...DU, ALLOWED_HOSTS: ` a.vi-du.vn , https://b.vi-du.vn,c.vi-du.vn:443 ,d.vi-du.vn/x` },
      cau: [cauSaiDang('https://b.vi-du.vn'), cau443('c.vi-du.vn:443'), cauSaiDang('d.vi-du.vn/x')],
    },
    { ten: 'K2d (chủ ý): ALLOWED_HOSTS là địa chỉ IPv6 trong ngoặc vuông', bien: { ...DU, ALLOWED_HOSTS: '[::1]' }, cau: [cauSaiDang('[::1]')] },
    // K4 (điểm 34; AUDIT.md INFO-169, INFO-170, mục 7.20). Trước lượt sửa, ba mục đầu được nhận lúc khởi động rồi máy chủ
    // từ chối chính tên đúng lúc chạy; mục có ESC thì được in nguyên ký tự ra cửa sổ.
    { ten: 'K4 (b): ALLOWED_HOSTS có dấu chấm cuối (viết hoa)', bien: { ...DU, ALLOWED_HOSTS: 'NQ04.Vi-Du.vn.' }, cau: [`${CAU_SAI_DANG_DAU}nq04.vi-du.vn.${CAU_SAI_DANG_DUOI}`] },
    { ten: 'K4 (b): cổng viết có số 0 đứng đầu (0443)', bien: { ...DU, ALLOWED_HOSTS: `${TEN_MIEN}:0443` }, cau: [`${CAU_SAI_DANG_DAU}nq04.vi-du.vn:0443${CAU_SAI_DANG_DUOI}`] },
    { ten: 'K4 (b): cổng 65536 và nhãn bắt đầu bằng gạch ngang, mục đúng đứng giữa không bị nêu', bien: { ...DU, ALLOWED_HOSTS: `${TEN_MIEN}:65536,${TEN_MIEN}:65535,-a.vi-du.vn` }, cau: [`${CAU_SAI_DANG_DAU}nq04.vi-du.vn:65536${CAU_SAI_DANG_DUOI}`, `${CAU_SAI_DANG_DAU}-a.vi-du.vn${CAU_SAI_DANG_DUOI}`] },
    { ten: 'K4 (a): mục có ESC, tab và chữ có dấu', bien: { ...DU, ALLOWED_HOSTS: 'A\u001b[2J\tb,tên.vi-du.vn'.normalize('NFC') }, cau: [`${CAU_SAI_DANG_DAU}a?[2j?b${CAU_SAI_DANG_DUOI}`, `${CAU_SAI_DANG_DAU}t?n.vi-du.vn${CAU_SAI_DANG_DUOI}`] },
    {
      ten: 'K2b cùng các điều kiện khác: mục sai dạng, TRUST_PROXY=0, HOST=0.0.0.0',
      bien: { CHAY_TREN_INTERNET: '1', ALLOWED_HOSTS: `https://${TEN_MIEN}`, TRUST_PROXY: '0', HOST: '0.0.0.0' },
      cau: [cauSaiDang(`https://${TEN_MIEN}`), CAU.proxy, CAU.cong],
    },
  ];

  for (const ca of CA) {
    it(`${ca.ten}: thoát mã 1, in đúng câu nêu biến cần sửa, không mở cổng`, async () => {
      const may = await batMayChu(ca.bien);
      expect(may.daLen).toBe(false);
      expect(may.ma).toBe(1);
      // Đúng từng dòng: dòng mở đầu, mỗi lỗi một dòng gạch đầu, dòng kết. Không có vết lỗi của Node.
      expect(may.loi.trimEnd().split('\n')).toEqual([DONG_DAU, ...ca.cau.map((c) => `  - ${c}`), DONG_CUOI]);
      // "Không mở cổng": tiến trình đã thoát mà chưa in dòng nào ra màn hình (dòng "Hệ thống đã chạy" chỉ in sau khi đã
      // nghe cổng). Không dò lại cổng sau khi tiến trình đã thoát: cổng trống do hệ điều hành cấp lúc đó có thể đã về tay
      // một tiến trình khác (bộ test khác chạy cùng lúc trên máy), phép dò sẽ đỏ mà không nói gì về máy chủ này.
      expect(may.ra).toBe('');
      expect([may.con.exitCode, may.con.signalCode]).toEqual([1, null]);
    });
  }

  it('giá trị lạ của CHAY_TREN_INTERNET (2, true, yes): dừng với câu nêu tên biến, không lặng lẽ coi là tắt', async () => {
    for (const giaTri of ['2', 'true', 'yes']) {
      const may = await batMayChu({ ...DU, CHAY_TREN_INTERNET: giaTri });
      expect([may.daLen, may.ma], giaTri).toEqual([false, 1]);
      expect(may.loi, giaTri).toBe('Cấu hình môi trường không hợp lệ:\n  - CHAY_TREN_INTERNET: phải là 0 (tắt) hoặc 1 (bật)\n');
    }
  });

  it('D11-02: LOGIN_RATE_LIMIT không đặt về 0 được: máy chủ dừng ngay với câu nêu tên biến, ở cả chế độ Internet và chế độ thường; quá 100000 cũng dừng', async () => {
    // Tài liệu (cách B, cách C, .env.example, câu K2a) ghi "không đặt về 0 được". Đo trên máy chủ thật, không chỉ đọc khuôn.
    const HAI_CHE_DO: Record<string, string>[] = [{ ...DU }, { HOST: '127.0.0.1' }];
    for (const bien of HAI_CHE_DO) {
      const khong = await batMayChu({ ...bien, LOGIN_RATE_LIMIT: '0' });
      expect([khong.daLen, khong.ma, khong.ra]).toEqual([false, 1, '']);
      expect(khong.loi).toBe('Cấu hình môi trường không hợp lệ:\n  - LOGIN_RATE_LIMIT: phải từ 1 trở lên\n');
    }
    const quaLon = await batMayChu({ ...DU, LOGIN_RATE_LIMIT: '100001' });
    expect([quaLon.daLen, quaLon.ma]).toEqual([false, 1]);
    expect(quaLon.loi).toBe('Cấu hình môi trường không hợp lệ:\n  - LOGIN_RATE_LIMIT: không được quá 100000\n');
  });

  it('cấu hình đủ: chạy; dòng đầu ghi "Chế độ Internet: bật" kèm danh sách tên miền; chỉ nghe ở 127.0.0.1 dù không đặt HOST', async () => {
    const may = await batMayChu({ ...DU, ALLOWED_HOSTS: `${TEN_MIEN}, Thu.Vi-Du.vn` });
    try {
      expect(may.daLen, may.loi).toBe(true);
      // K3 (ARCHITECTURE.md mục 22.10 điểm 32; AUDIT.md INFO-154). Trước lượt sửa, cửa sổ in "Trên máy này:
      // http://127.0.0.1:<cổng>", là địa chỉ mà chính phần mềm từ chối ở chế độ Internet. Nay in liền nhau: dòng trống,
      // dòng mở đầu, mỗi mục của ALLOWED_HOSTS một dòng `  https://<mục>`, rồi dòng từ chối.
      expect(khoiDiaChi(may.ra, DONG_CHAY_INTERNET, 4)).toEqual(['', DONG_CHAY_INTERNET, `  https://${TEN_MIEN}`, '  https://thu.vi-du.vn', dongTuChoi(may.cong)]);
      // Các dòng sau đó giữ nguyên: dòng cách tắt vẫn có, đứng sau dòng từ chối.
      expect(may.ra.indexOf(DONG_TAT)).toBeGreaterThan(may.ra.indexOf(dongTuChoi(may.cong)));
      // Không còn dòng nào của chế độ thường, và không in địa chỉ nào của mạng nội bộ: máy khác không vào thẳng cổng này được.
      expect(may.ra).not.toContain(DONG_CHAY_THUONG);
      expect(may.ra).not.toMatch(/Trên máy này/);
      expect(may.ra).not.toMatch(/Máy khác trong mạng nội bộ/);
      // Các test khác chờ máy chủ lên bằng chuỗi "Hệ thống đã chạy": dòng mới vẫn bắt đầu bằng đúng chuỗi đó.
      expect(DONG_CHAY_INTERNET.startsWith('Hệ thống đã chạy')).toBe(true);
      expect(await noiDuoc(may.cong, '127.0.0.1')).toBe(true);
      // Mọi địa chỉ IPv4 khác của máy đang chạy test (nếu có): cổng của phần mềm không mở ở đó.
      const diaChiNgoai = Object.values(networkInterfaces())
        .flatMap((ds) => ds ?? [])
        .filter((d) => d.family === 'IPv4' && !d.internal)
        .map((d) => d.address);
      for (const dc of diaChiNgoai) expect(await noiDuoc(may.cong, dc), dc).toBe(false);
    } finally {
      await tat(may);
    }
  });

  it('chế độ Internet tắt (không đặt, hoặc 0): cấu hình thiếu vẫn chạy như đợt 6, không in dòng "Chế độ Internet"', async () => {
    for (const giaTri of ['', '0']) {
      const may = await batMayChu({ CHAY_TREN_INTERNET: giaTri, HOST: '127.0.0.1' });
      try {
        expect(may.daLen, may.loi).toBe(true);
        expect(may.ra).not.toMatch(/Chế độ Internet/);
        // K3: chế độ thường không đổi một chữ. Dòng trống, dòng mở đầu và dòng địa chỉ đúng như trước lượt sửa.
        expect(khoiDiaChi(may.ra, DONG_CHAY_THUONG, 2)).toEqual(['', DONG_CHAY_THUONG, `  Trên máy này:  http://127.0.0.1:${may.cong}`]);
        expect(may.ra).toContain(DONG_TAT);
        expect(may.ra).not.toMatch(/chế độ Internet/i);
        expect(may.ra).not.toContain('Mọi địa chỉ khác đều bị từ chối');
      } finally {
        await tat(may);
      }
    }
  });

  it('K2b chỉ áp ở chế độ Internet: chế độ này tắt thì ALLOWED_HOSTS ghi kèm https:// hay :443 vẫn khởi động như trước, in các dòng của chế độ thường', async () => {
    for (const muc of [`https://${TEN_MIEN}`, `${TEN_MIEN}:443`]) {
      const may = await batMayChu({ CHAY_TREN_INTERNET: '0', HOST: '127.0.0.1', ALLOWED_HOSTS: muc });
      try {
        expect(may.daLen, may.loi).toBe(true);
        expect(may.loi).toBe('');
        expect(khoiDiaChi(may.ra, DONG_CHAY_THUONG, 2)).toEqual(['', DONG_CHAY_THUONG, `  Trên máy này:  http://127.0.0.1:${may.cong}`]);
      } finally {
        await tat(may);
      }
    }
  });

  it('K3: ALLOWED_HOSTS có localhost hoặc localhost:<cổng đang chạy> thì dòng cuối chỉ ghi "Mọi địa chỉ khác đều bị từ chối."; localhost kèm cổng khác thì vẫn ghi câu dài', async () => {
    const chay = async (ds: (cong: number) => string): Promise<{ khoi: string[]; cong: number }> => {
      // Cổng phải biết trước khi viết ALLOWED_HOSTS: lấy một cổng trống rồi ép máy chủ dùng đúng cổng đó.
      const cong = await congTrong();
      const may = await batMayChu({ ...DU, ALLOWED_HOSTS: ds(cong), PORT: String(cong) });
      try {
        expect(may.daLen, may.loi).toBe(true);
        return { khoi: khoiDiaChi(may.ra, DONG_CHAY_INTERNET, 4), cong };
      } finally {
        await tat(may);
      }
    };
    const a = await chay(() => `${TEN_MIEN},localhost`);
    expect(a.khoi).toEqual(['', DONG_CHAY_INTERNET, `  https://${TEN_MIEN}`, '  https://localhost', DONG_TU_CHOI_NGAN]);
    const b = await chay((cong) => `${TEN_MIEN},localhost:${cong}`);
    expect(b.khoi).toEqual(['', DONG_CHAY_INTERNET, `  https://${TEN_MIEN}`, `  https://localhost:${b.cong}`, DONG_TU_CHOI_NGAN]);
    const c = await chay((cong) => `${TEN_MIEN},localhost:${cong === 65535 ? cong - 1 : cong + 1}`);
    expect(c.khoi.at(-1)).toBe(dongTuChoi(c.cong));
    expect(c.khoi).toHaveLength(5);
  });

  it('mục ALLOWED_HOSTS có dấu xuống dòng (chèn dòng giả): máy chủ vẫn KHÔNG khởi động, thoát mã 1, không in gì ra đầu ra chuẩn; K4 (a): khung còn đúng ba dòng, không có dòng giả', async () => {
    // AUDIT.md mục 7.18 (INFO-169): trước K4, mục sai dạng được in lại nguyên ký tự, nên dấu xuống dòng trong mục tạo thêm
    // dòng trong cửa sổ; khi đó test này chỉ giữ điều quan trọng (dòng giả không làm máy chủ chạy, không ra đầu ra chuẩn) và
    // ghim rằng dòng thứ hai bị gãy ngay sau "a.vi-du.vn". Sửa ở lượt 7.20 theo K4 (a) (điểm 34): dấu xuống dòng và chữ có
    // dấu trong mục nay in thành dấu "?", cả câu nằm trên một dòng; test ghim thêm điều đó, điều cũ vẫn giữ.
    const muc = `a.vi-du.vn\n${DONG_CHAY_THUONG}\n  Trên máy này:  http://localhost:1`;
    const may = await batMayChu({ ...DU, ALLOWED_HOSTS: muc });
    expect([may.daLen, may.ma]).toEqual([false, 1]);
    expect(may.ra).toBe('');
    const dong = may.loi.trimEnd().split('\n');
    expect(dong[0]).toBe(DONG_DAU);
    expect(dong.at(-1)).toBe(DONG_CUOI);
    expect(dong).toHaveLength(3);
    // Ghim bằng chữ viết sẵn: 80 ký tự đầu của mục (đã đổi về chữ thường), ký tự ngoài ASCII in được thành "?".
    expect(dong[1]).toBe(
      '  - ALLOWED_HOSTS có mục ghi sai dạng: "a.vi-du.vn?h? th?ng ?? ch?y. m? tr?nh duy?t v? v?o ??a ch?:?  tr?n m?y n?y:  htt". Chỉ ghi tên miền, không ghi http://, https://, dấu / hay dấu *. Ví dụ ALLOWED_HOSTS=nq04.vi-du.vn',
    );
    expect(dong[1]).toBe(`  - ${cauSaiDang(muc.toLowerCase())}`);
    // Không dòng nào của đầu ra lỗi là dòng "đã chạy" hay dòng địa chỉ giả.
    expect(dong.some((d) => d === DONG_CHAY_THUONG || d.startsWith('  Trên máy này:'))).toBe(false);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 3: ứng dụng ở chế độ Internet (không mở cổng)
// ---------------------------------------------------------------------------------------------------------------------
describe('Ứng dụng ở chế độ Internet: tên máy, nguồn yêu cầu, cookie, HSTS (mục 22.2, 22.10 điểm 2)', () => {
  let bo: BoThu;
  let dc: DanCu;
  const NGUON = `https://${TEN_MIEN}`;

  beforeAll(async () => {
    bo = await dungUngDung({
      env: { CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [TEN_MIEN], TRUST_PROXY: 1, COOKIE_SECURE: true },
    });
    dc = await dungDanCu(bo);
  });
  afterAll(() => bo.dong());

  const dauChuan = (them: Record<string, string> = {}): Record<string, string> => ({ Host: TEN_MIEN, Origin: NGUON, ...them });
  const dangNhap = (dau: Record<string, string>, tk = dc.donViA): Promise<Response> =>
    new Khach(bo.app).dangNhap(tk.tenDangNhap, tk.matKhau, dau);
  async function vaoHop(tk = dc.donViA): Promise<Khach> {
    const k = new Khach(bo.app);
    const res = await k.dangNhap(tk.tenDangNhap, tk.matKhau, dauChuan());
    expect(res.status, JSON.stringify(res.body)).toBe(200);
    return k;
  }

  it('tên máy trong ALLOWED_HOSTS: nhận (kể cả viết hoa, kèm cổng); mọi tên khác bị từ chối 400 ở MỌI đường dẫn, kể cả trang gốc và /robots.txt', async () => {
    for (const host of [TEN_MIEN, 'NQ04.Vi-Du.VN', `${TEN_MIEN}:443`, `${TEN_MIEN}:8443`]) {
      const res = await request(bo.app).get('/api/he-thong/trang-thai').set('Host', host);
      expect(res.status, host).toBe(200);
    }
    const LA = [
      '127.0.0.1',
      '127.0.0.1:3004',
      'localhost',
      `${TEN_MIEN}.`,
      `${TEN_MIEN}.:443`,
      `x.${TEN_MIEN}`,
      `${TEN_MIEN}.ke-xau.example`,
      `ke-xau.example`,
      `${TEN_MIEN}:abc`,
      `${TEN_MIEN}:`,
      `${TEN_MIEN}@ke-xau.example`,
      `ke-xau.example#${TEN_MIEN}`,
      '[::1]',
    ];
    for (const host of LA) {
      for (const url of ['/api/he-thong/trang-thai', '/api/auth/me', '/', '/robots.txt', '/dang-nhap', '/khong-co.js']) {
        const res = await request(bo.app).get(url).set('Host', host);
        expect([res.status, maLoi(res), cauLoi(res)], `${host} ${url}`).toEqual([400, 'VALIDATION_ERROR', CAU_HOST_LA]);
        // Câu từ chối không nhắc lại tên máy người gọi gửi lên, không lộ tên miền thật của hệ thống.
        expect(res.text, `${host} ${url}`).not.toContain(TEN_MIEN);
      }
    }
    // Đăng nhập gửi tới tên máy lạ: từ chối trước khi xét tài khoản.
    const res = await dangNhap({ Host: 'ke-xau.example', Origin: 'https://ke-xau.example' });
    expect([res.status, maLoi(res), setCookiePhien(res)]).toEqual([400, 'VALIDATION_ERROR', undefined]);
  });

  it('HSTS có ở MỌI phản hồi, đúng max-age=31536000, không includeSubDomains, không preload; kể cả khi lớp đứng trước báo http hoặc không báo gì', async () => {
    const CA: [string, string, Record<string, string>][] = [
      ['GET', '/api/he-thong/trang-thai', {}],
      ['GET', '/api/he-thong/trang-thai', { 'X-Forwarded-Proto': 'http' }],
      ['GET', '/api/he-thong/trang-thai', { 'X-Forwarded-Proto': 'https' }],
      ['GET', '/api/auth/me', {}],
      ['GET', '/api/khong-co', {}],
      ['GET', '/robots.txt', {}],
      ['GET', '/', {}],
      ['POST', '/api/auth/login', {}],
    ];
    for (const [pt, url, dau] of CA) {
      const t = pt === 'GET' ? request(bo.app).get(url) : request(bo.app).post(url);
      const res = await t.set({ Host: TEN_MIEN, ...dau });
      expect(res.headers['strict-transport-security'], `${pt} ${url} ${JSON.stringify(dau)}`).toBe(HSTS);
    }
    // Cả phản hồi từ chối tên máy lạ.
    expect((await request(bo.app).get('/').set('Host', 'ke-xau.example')).headers['strict-transport-security']).toBe(HSTS);
  });

  it('cookie phiên LUÔN có Secure, HttpOnly, SameSite=Strict, Path=/, không Domain; dù lớp đứng trước báo http hay không báo gì', async () => {
    for (const dau of [{}, { 'X-Forwarded-Proto': 'http' }, { 'X-Forwarded-Proto': 'https' }] as Record<string, string>[]) {
      const res = await dangNhap(dauChuan(dau));
      expect(res.status, JSON.stringify(dau)).toBe(200);
      const dong = setCookiePhien(res)!;
      const thuocTinh = dong.split(';').slice(1).map((x) => x.trim().toLowerCase());
      expect(thuocTinh, JSON.stringify(dau)).toEqual(expect.arrayContaining(['secure', 'httponly', 'samesite=strict', 'path=/']));
      expect(thuocTinh.some((x) => x.startsWith('domain=')), JSON.stringify(dau)).toBe(false);
    }
    // Cookie xóa phiên (khi phiên hết hiệu lực) cũng mang đủ thuộc tính đó.
    const res = await request(bo.app).get('/api/auth/me').set({ Host: TEN_MIEN, Cookie: `${COOKIE}=khong-co-phien-nay` });
    expect(res.status).toBe(401);
    const xoa = setCookiePhien(res)!;
    expect(xoa.toLowerCase()).toMatch(/;\s*secure/);
    expect(xoa.toLowerCase()).toMatch(/;\s*httponly/);
    expect(xoa.toLowerCase()).toMatch(/;\s*samesite=strict/);
  });

  // Bảng phép thử nguồn yêu cầu (22.10 điểm 2), áp cho cả đăng nhập (chưa có phiên) lẫn lệnh ghi đã đăng nhập.
  const BANG_NGUON: { ten: string; dau: Record<string, string>; qua: boolean }[] = [
    { ten: '1. Origin đúng https://<Host>, lớp đứng trước KHÔNG gửi tiêu đề giao thức', dau: { Origin: NGUON }, qua: true },
    { ten: '2. Origin đúng, lớp đứng trước báo X-Forwarded-Proto: http', dau: { Origin: NGUON, 'X-Forwarded-Proto': 'http' }, qua: true },
    { ten: '3. Origin kiểu http của chính tên miền', dau: { Origin: `http://${TEN_MIEN}` }, qua: false },
    { ten: '4. Origin tên miền khác', dau: { Origin: 'https://ke-xau.example' }, qua: false },
    { ten: '5. Origin: null', dau: { Origin: 'null' }, qua: false },
    { ten: '6. thiếu Origin, Sec-Fetch-Site: cross-site', dau: { 'Sec-Fetch-Site': 'cross-site' }, qua: false },
    { ten: '7. thiếu Origin, Sec-Fetch-Site: same-origin', dau: { 'Sec-Fetch-Site': 'same-origin' }, qua: true },
    // Các dạng kẻ xấu hay thử thêm.
    { ten: 'Origin đúng nhưng Sec-Fetch-Site: same-site (tên miền anh em)', dau: { Origin: NGUON, 'Sec-Fetch-Site': 'same-site' }, qua: false },
    { ten: 'Origin là tên miền con', dau: { Origin: `https://x.${TEN_MIEN}` }, qua: false },
    { ten: 'Origin có tên miền thật làm tiền tố', dau: { Origin: `https://${TEN_MIEN}.ke-xau.example` }, qua: false },
    { ten: 'Origin có phần người dùng giả', dau: { Origin: `https://${TEN_MIEN}@ke-xau.example` }, qua: false },
    { ten: 'Origin thêm cổng khác với Host', dau: { Origin: `${NGUON}:8443` }, qua: false },
    { ten: 'Origin thêm dấu / cuối', dau: { Origin: `${NGUON}/` }, qua: false },
    { ten: 'Origin thêm dấu chấm cuối', dau: { Origin: `${NGUON}.` }, qua: false },
    { ten: 'Origin viết hoa (trình duyệt luôn viết thường; so không phân biệt hoa thường)', dau: { Origin: NGUON.toUpperCase() }, qua: true },
    { ten: 'Sec-Fetch-Site: none (gõ thẳng địa chỉ) với lệnh ghi', dau: { 'Sec-Fetch-Site': 'none' }, qua: false },
  ];

  it('đăng nhập: bảng phép thử nguồn yêu cầu; bị từ chối thì 403 CSRF_INVALID, không cấp cookie, không tính là lần sai', async () => {
    const tk = dc.donViB;
    for (const ca of BANG_NGUON) {
      const res = await dangNhap({ Host: TEN_MIEN, ...ca.dau }, tk);
      if (ca.qua) expect([res.status, typeof setCookiePhien(res)], ca.ten).toEqual([200, 'string']);
      else expect([res.status, maLoi(res), setCookiePhien(res)], ca.ten).toEqual([403, 'CSRF_INVALID', undefined]);
    }
    // Sai mật khẩu qua nguồn lạ 10 lần: bị chặn từ cổng nguồn, tài khoản không bị tạm khóa.
    for (let i = 0; i < 10; i++) {
      const res = await new Khach(bo.app).dangNhap(tk.tenDangNhap, 'Sai-mat-khau-0000', { Host: TEN_MIEN, Origin: 'https://ke-xau.example' });
      expect(res.status).toBe(403);
    }
    expect((await dangNhap(dauChuan(), tk)).status).toBe(200);
  });

  it('lệnh ghi đã đăng nhập: cùng bảng đó; thiếu Origin thì vẫn đòi mã CSRF như cũ', async () => {
    const k = await vaoHop();
    for (const ca of BANG_NGUON) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: { Host: TEN_MIEN, ...ca.dau } });
      if (ca.qua) expect(res.status, ca.ten).toBeLessThan(300);
      else expect([res.status, maLoi(res)], ca.ten).toEqual([403, 'CSRF_INVALID']);
    }
    // Nguồn đúng nhưng thiếu hoặc sai mã CSRF: vẫn bị từ chối.
    for (const csrf of [false, 'sai-ma-csrf'] as const) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: dauChuan(), csrf });
      expect([res.status, maLoi(res)], String(csrf)).toEqual([403, 'CSRF_INVALID']);
    }
    for (const csrf of [false, 'sai-ma-csrf'] as const) {
      const res = await k.goi('POST', '/api/auth/hoat-dong', { headers: { Host: TEN_MIEN, 'Sec-Fetch-Site': 'same-origin' }, csrf });
      expect([res.status, maLoi(res)], `thiếu Origin, ${String(csrf)}`).toEqual([403, 'CSRF_INVALID']);
    }
    // Phiên vẫn dùng được sau các lượt bị từ chối.
    expect((await k.get('/api/auth/me', { headers: { Host: TEN_MIEN } })).status).toBe(200);
  });

  it('người dùng vào bằng cổng lạ của lớp HTTPS (https://ten-mien:8443): nguồn phải kèm đúng cổng đó', async () => {
    const host = `${TEN_MIEN}:8443`;
    const dung = await dangNhap({ Host: host, Origin: `https://${host}` });
    expect(dung.status).toBe(200);
    const lech = await dangNhap({ Host: host, Origin: NGUON });
    expect([lech.status, maLoi(lech)]).toEqual([403, 'CSRF_INVALID']);
  });

  it('địa chỉ mạng ghi nhật ký lấy từ lớp đứng trước (TRUST_PROXY=1): là địa chỉ CUỐI của X-Forwarded-For, người dùng chèn thêm phía trước không đổi được', async () => {
    const k = new Khach(bo.app);
    const res = await k.dangNhap(dc.thamDinh.tenDangNhap, dc.thamDinh.matKhau, dauChuan({ 'X-Forwarded-For': '203.0.113.99, 198.51.100.7' }));
    expect(res.status).toBe(200);
    const dong = await bo.db.nhatKy.findFirst({ where: { hanhDong: 'dang_nhap.thanh_cong', taiKhoanId: dc.thamDinh.id }, orderBy: { id: 'desc' } });
    expect(dong?.ip).toBe('198.51.100.7');
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 3b: vì sao có K2b, K2c (đo trên ứng dụng thật, không mở cổng)
// ---------------------------------------------------------------------------------------------------------------------
describe('Lý do của K2b, K2c: mục ALLOWED_HOSTS ghi kèm https:// hay :443 thì ứng dụng từ chối chính tên đúng (mục 22.10 điểm 32)', () => {
  let bo: BoThu;
  // Ba mục này hàm kiểm lúc khởi động nay từ chối hai mục đầu; ở đây dựng thẳng ứng dụng để đo điều sẽ xảy ra nếu không chặn.
  const MUC = [`https://${TEN_MIEN}`, 'thu.vi-du.vn:443', 'cong.vi-du.vn:8443', 'ten.vi-du.vn'];
  beforeAll(async () => {
    bo = await dungUngDung({ env: { CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: MUC, TRUST_PROXY: 1, COOKIE_SECURE: true } });
  });
  afterAll(() => bo.dong());
  const goi = async (host: string): Promise<number> => (await request(bo.app).get('/api/he-thong/trang-thai').set('Host', host)).status;

  it('mục ghi kèm https://: tên đúng không kèm cổng bị từ chối 400 (điều K2b chặn từ lúc khởi động)', async () => {
    expect(await goi(TEN_MIEN)).toBe(400);
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [MUC[0]!], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' })).toEqual([cauSaiDang(MUC[0]!)]);
  });

  it('mục ghi kèm :443: tiêu đề Host không mang cổng (địa chỉ HTTPS ở cổng mặc định) bị từ chối 400; chỉ Host kèm đúng :443 mới được nhận (điều K2c chặn)', async () => {
    expect(await goi('thu.vi-du.vn')).toBe(400);
    expect(await goi('thu.vi-du.vn:443')).toBe(200);
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [MUC[1]!], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' })).toEqual([cau443(MUC[1]!)]);
  });

  it('mục kèm cổng khác 443 chỉ nhận đúng cổng đó; mục chỉ có tên thì nhận mọi cổng: hai dạng này hàm kiểm lúc khởi động vẫn nhận', async () => {
    expect([await goi('cong.vi-du.vn:8443'), await goi('cong.vi-du.vn'), await goi('cong.vi-du.vn:443')]).toEqual([200, 400, 400]);
    expect([await goi('ten.vi-du.vn'), await goi('ten.vi-du.vn:443'), await goi('ten.vi-du.vn:8443')]).toEqual([200, 200, 200]);
    expect(loiCheDoInternet({ CHAY_TREN_INTERNET: true, ALLOWED_HOSTS: [MUC[2]!, MUC[3]!], TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' })).toEqual([]);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// Phần 4: không bật chế độ Internet thì mọi thứ như đợt 6
// ---------------------------------------------------------------------------------------------------------------------
describe('Chế độ Internet tắt: không HSTS trên http, cookie không Secure trên http, nguồn so theo giao thức thật (như đợt 6)', () => {
  let bo: BoThu;
  let dc: DanCu;
  beforeAll(async () => {
    bo = await dungUngDung();
    dc = await dungDanCu(bo);
  });
  afterAll(() => bo.dong());

  it('cấu hình mặc định của bộ test: chế độ Internet tắt, ba giới hạn đợt 7 tắt, trần tải tệp là 20', () => {
    expect(bo.env.CHAY_TREN_INTERNET).toBe(false);
    expect([bo.env.API_GIOI_HAN_IP, bo.env.API_GIOI_HAN_TAI_KHOAN, bo.env.LOGIN_SAI_GIOI_HAN_IP]).toEqual([0, 0, 0]);
    expect(bo.env.TEP_TAI_CUNG_LUC).toBe(20);
  });

  it('http trong mạng nội bộ: không HSTS, cookie không Secure, Origin http://<Host> được nhận, https://<Host> bị từ chối', async () => {
    const res = await new Khach(bo.app).dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, { Host: '192.168.1.10:3004', Origin: 'http://192.168.1.10:3004' });
    expect(res.status).toBe(200);
    expect(res.headers['strict-transport-security']).toBeUndefined();
    expect(setCookiePhien(res)!.toLowerCase()).not.toMatch(/;\s*secure/);
    const lech = await new Khach(bo.app).dangNhap(dc.donViA.tenDangNhap, dc.donViA.matKhau, { Host: '192.168.1.10:3004', Origin: 'https://192.168.1.10:3004' });
    expect([lech.status, maLoi(lech)]).toEqual([403, 'CSRF_INVALID']);
  });
});

// ---------------------------------------------------------------------------------------------------------------------
// K4 và tài liệu: ví dụ ALLOWED_HOSTS trong tài liệu, tên miền bộ cài máy chủ nhận (điểm 34; AUDIT.md mục 7.20)
// ---------------------------------------------------------------------------------------------------------------------
describe('K4: phép kiểm chặt hơn vẫn nhận mọi ví dụ ALLOWED_HOSTS của tài liệu và mọi tên miền bộ cài máy chủ nhận', () => {
  const DU = { CHAY_TREN_INTERNET: true, TRUST_PROXY: 1, COOKIE_SECURE: true, HOST: '127.0.0.1' } as const;
  const doc = (...p: string[]): string => readFileSync(path.join(GOC, ...p), 'utf8');
  /** Cách bước đọc cấu hình tách danh sách (src/models/env.ts): cắt theo dấu phẩy, bỏ khoảng trắng hai đầu, đổi về chữ thường. */
  const tach = (giaTri: string): string[] =>
    giaTri
      .split(',')
      .map((h) => h.trim().toLowerCase())
      .filter((h) => h !== '');
  const CHO_DIEN = '<ten-may>.<ten-mang>.ts.net';

  it('mọi giá trị đứng sau "ALLOWED_HOSTS=" trong README.md, .env.example và các tệp dưới docs/: từng mục đúng dạng; chỗ điền tên máy thì thay bằng tên ví dụ rồi mới xét', () => {
    const tep = ['README.md', '.env.example', ...(readdirSync(path.join(GOC, 'docs'), { recursive: true }) as string[]).filter((t) => t.endsWith('.md')).map((t) => path.join('docs', t))];
    const giaTri = new Set<string>();
    for (const t of tep) for (const m of doc(t).matchAll(/ALLOWED_HOSTS=([^\s`"'|)]+)/g)) giaTri.add((m[1] ?? '').replace(/[.,;:]$/, ''));
    // Lúc viết test có ba giá trị khác nhau: tên miền ví dụ, cặp địa chỉ trong mạng nội bộ kèm cổng, và chỗ điền của cách B.
    expect(giaTri.size).toBeGreaterThanOrEqual(3);
    expect(giaTri.has(TEN_MIEN)).toBe(true);
    expect(giaTri.has(CHO_DIEN)).toBe(true);
    for (const g of giaTri) {
      const muc = tach(g.replace(CHO_DIEN, 'may-thu-01.ten-mang-vi-du.ts.net'));
      expect(muc.length, g).toBeGreaterThanOrEqual(1);
      expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: muc }), g).toEqual([]);
    }
    // Chép nguyên chỗ điền vào tệp .env thì máy chủ dừng ngay với câu sai dạng, không nhận rồi từ chối lúc chạy.
    expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: tach(CHO_DIEN) })).toEqual([cauSaiDang(CHO_DIEN)]);
  });

  it('tên miền mà bộ cài máy chủ nhận (MAU_TEN_MIEN trong scripts/may-chu/cai-may-chu.sh) thì phép kiểm của máy chủ cũng nhận', () => {
    // Bộ cài ghi thẳng tên miền người cài gõ vào dòng ALLOWED_HOSTS của tệp .env. Nếu bộ cài nhận một tên mà máy chủ coi là
    // sai dạng thì cài xong máy chủ không khởi động. Mẫu được ghim nguyên văn: mẫu đổi thì phải xét lại điều này.
    const mau = /^MAU_TEN_MIEN='([^']+)'$/m.exec(doc('scripts', 'may-chu', 'cai-may-chu.sh'))?.[1] ?? '';
    expect(mau).toBe('^([a-z0-9]([a-z0-9-]{0,61}[a-z0-9])?\\.)+[a-z]{2,63}$');
    const bieuThuc = new RegExp(mau);
    // Mọi tên dưới đây là tên ví dụ (thuộc vi-du.vn hoặc đuôi dành cho ví dụ), theo luật quét tên miền của kho.
    const X63 = 'x'.repeat(63);
    const UNG_VIEN = [
      // bộ cài nhận
      TEN_MIEN, 'a.vi-du.vn', 'a-b.c-d.vi-du.vn', '0a.1b.vi-du.vn', `${X63}.vi-du.vn`, 'a--b.vi-du.vn', 'may-thu-01.ten-mang-vi-du.ts.net', `a.${'b'.repeat(63)}`,
      // bộ cài không nhận (không xét tiếp)
      'ten.', '-a.vi-du.vn', 'a-.vi-du.vn', 'a..vi-du.vn', 'a.vi-du.vn.', 'a.v', 'a.vi-du.vn:8443', 'A.vi-du.vn', 'a_b.vi-du.vn', 'ten', '*.vi-du.vn', 'a.123', `${X63}x.vi-du.vn`,
    ];
    const duocBoCaiNhan = UNG_VIEN.filter((ten) => bieuThuc.test(ten));
    expect(duocBoCaiNhan).toHaveLength(8);
    for (const ten of duocBoCaiNhan) expect(loiCheDoInternet({ ...DU, ALLOWED_HOSTS: [ten] }), ten).toEqual([]);
  });
});
