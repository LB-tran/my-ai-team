// Sau lượt giao đợt 7 (AUDIT.md INFO-145): thư mục bản cũ và thư mục bản hỏng sau khi cập nhật trên máy chủ.
//
// cap-nhat-may-chu.sh, khi cập nhật xong, chỉ giữ SO_BAN_CU thư mục `<thư mục cài>.truoc-<ngày>-<giờ>` mới nhất và tự
// xóa bản cũ hơn; riêng bản còn `du-lieu` hoặc `.env` thì để nguyên và in một câu CHÚ Ý. Thư mục bản hỏng
// `<thư mục cài>.hong-<ngày>-<giờ>` không bao giờ bị dọn. Hướng dẫn A và C từng viết cả hai loại "không tự bị dọn".
//
// Tệp này giữ hai điều:
//   1. Hàm don_ban_cu THẬT (trích nguyên văn từ tệp lệnh của kho, không chép lại trong test) làm đúng như trên.
//      Chạy trong thư mục tạm ngoài kho, không cần quyền root, không đụng /opt.
//   2. Hướng dẫn A và C nói đúng như mã: đúng con số, đúng câu CHÚ Ý, không còn câu cũ.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { GOC, thuMucMoi } from './helpers/dot-6';

const KHONG_PHAI_WINDOWS = process.platform !== 'win32';
const doc = (...p: string[]): string => readFileSync(path.join(GOC, ...p), 'utf8');
const CAI = doc('scripts', 'may-chu', 'cai-may-chu.sh');
const CAP_NHAT = doc('scripts', 'may-chu', 'cap-nhat-may-chu.sh');

/** Lấy đúng một đoạn khớp mẫu trong tệp lệnh; không có hoặc có hơn một thì test hỏng ngay ở đây. */
function trich(nguon: string, mau: RegExp, ten: string): string {
  const m = nguon.match(new RegExp(mau.source, 'gm'));
  expect(m, `không trích được ${ten}`).not.toBeNull();
  expect(m, `${ten} phải có đúng một chỗ`).toHaveLength(1);
  return m![0];
}

const SO_BAN_CU = Number(/^SO_BAN_CU=(\d+)$/m.exec(CAP_NHAT)?.[1]);
// Câu máy in khi không xóa: phần trước và phần sau tên thư mục.
const CAU_CHU_Y = /bao "(CHÚ Ý: )\$d( còn dữ liệu[^"]*)"/.exec(CAP_NHAT);

/** Tệp lệnh thử: bốn hàm thật của kho, rồi gọi don_ban_cu với thư mục cài nằm dưới $1. */
function tepLenhThu(): string {
  return [
    'set -euo pipefail',
    'DICH="$1/opt/nq04"',
    trich(CAP_NHAT, /^SO_BAN_CU=\d+$/, 'SO_BAN_CU'),
    trich(CAI, /^bao\(\) \{.*\}$/, 'bao'),
    trich(CAI, /^dung\(\) \{.*\}$/, 'dung'),
    trich(CAI, /^xoa_thu_muc\(\) \{\n[\s\S]*?\n\}$/, 'xoa_thu_muc'),
    trich(CAP_NHAT, /^don_ban_cu\(\) \{\n[\s\S]*?\n\}$/, 'don_ban_cu'),
    'don_ban_cu',
    '',
  ].join('\n');
}

interface KetQua {
  ma: number | null;
  ra: string;
  loi: string;
  con: string[];
}

/** Dựng `<gốc>/opt` với các thư mục cho trước (tên, kèm thứ nằm trong), chạy don_ban_cu, trả màn hình và những gì còn lại. */
function chay(thuMuc: [string, ('du-lieu' | '.env')?][]): KetQua & { goc: string } {
  const goc = thuMucMoi('don-ban-cu');
  const opt = path.join(goc, 'opt');
  for (const [ten, trong] of thuMuc) {
    mkdirSync(path.join(opt, ten, 'src'), { recursive: true });
    writeFileSync(path.join(opt, ten, 'package.json'), '{}\n');
    if (trong === 'du-lieu') mkdirSync(path.join(opt, ten, 'du-lieu'));
    if (trong === '.env') writeFileSync(path.join(opt, ten, '.env'), 'PORT=3004\n');
  }
  const tep = path.join(goc, 'thu-don.sh');
  writeFileSync(tep, tepLenhThu());
  const r = spawnSync('bash', [tep, goc], { encoding: 'utf8', timeout: 30_000 });
  return { goc, ma: r.status, ra: r.stdout ?? '', loi: r.stderr ?? '', con: readdirSync(opt).sort() };
}

describe('Thư mục bản cũ sau khi cập nhật: chỉ giữ số bản mới nhất đã định, không bao giờ xóa bản còn dữ liệu, không đụng bản hỏng', () => {
  it('tệp cập nhật gọi don_ban_cu đúng một lần, sau khi phần mềm đã chạy lại và trước câu "CẬP NHẬT XONG"', () => {
    expect(SO_BAN_CU).toBeGreaterThanOrEqual(1);
    const goi = CAP_NHAT.split('\n').filter((d) => d.trim() === 'don_ban_cu');
    expect(goi).toHaveLength(1);
    const viTri = CAP_NHAT.indexOf('\ndon_ban_cu\n');
    expect(viTri).toBeGreaterThan(CAP_NHAT.lastIndexOf('cho_chay || dung "$CAU_KHONG_CHAY"'));
    expect(viTri).toBeLessThan(CAP_NHAT.indexOf('CẬP NHẬT XONG. Phần mềm đã chạy lại.'));
    expect(CAP_NHAT).toContain('bao "Bản cũ giữ ở $CU (chỉ giữ $SO_BAN_CU bản gần nhất). Tệp Caddyfile giữ nguyên như cũ."');
  });

  it.skipIf(!KHONG_PHAI_WINDOWS)('năm bản cũ, hai bản cũ nhất còn du-lieu và .env: chỉ xóa bản không còn gì; in đúng hai câu CHÚ Ý; bản hỏng và thư mục lạ còn nguyên', () => {
    expect(SO_BAN_CU).toBe(2);
    const kq = chay([
      ['nq04'],
      ['nq04.truoc-20261201-000000', 'du-lieu'],
      ['nq04.truoc-20261202-000000', '.env'],
      ['nq04.truoc-20261203-000000'],
      ['nq04.truoc-20261204-000000'],
      ['nq04.truoc-20261205-000000'],
      ['nq04.hong-20261129-000000'],
      ['nq04.hong-20261130-000000', 'du-lieu'],
      ['nq04.truoc-khong-phai-so'],
      ['nq04.moi'],
    ]);
    expect(kq.loi).toBe('');
    expect(kq.ma).toBe(0);
    const opt = path.join(kq.goc, 'opt');
    expect(kq.ra.split('\n').filter((d) => d !== '')).toEqual([
      `${CAU_CHU_Y![1]}${opt}/nq04.truoc-20261201-000000${CAU_CHU_Y![2]}`,
      `${CAU_CHU_Y![1]}${opt}/nq04.truoc-20261202-000000${CAU_CHU_Y![2]}`,
    ]);
    expect(kq.con).toEqual(
      [
        'nq04',
        'nq04.hong-20261129-000000',
        'nq04.hong-20261130-000000',
        'nq04.moi',
        'nq04.truoc-20261201-000000',
        'nq04.truoc-20261202-000000',
        'nq04.truoc-20261204-000000',
        'nq04.truoc-20261205-000000',
        'nq04.truoc-khong-phai-so',
      ].sort(),
    );
  });

  it.skipIf(!KHONG_PHAI_WINDOWS)('đúng số bản được giữ thì không xóa gì, không in gì; nhiều hơn một bản thì xóa đúng bản cũ nhất', () => {
    const vuaDu = chay([['nq04'], ['nq04.truoc-20261204-000000'], ['nq04.truoc-20261205-000000']]);
    expect([vuaDu.ma, vuaDu.ra, vuaDu.loi]).toEqual([0, '', '']);
    expect(vuaDu.con).toEqual(['nq04', 'nq04.truoc-20261204-000000', 'nq04.truoc-20261205-000000']);

    const duMot = chay([['nq04'], ['nq04.truoc-20261203-235959'], ['nq04.truoc-20261204-000000'], ['nq04.truoc-20270101-000000']]);
    expect([duMot.ma, duMot.ra, duMot.loi]).toEqual([0, '', '']);
    expect(duMot.con).toEqual(['nq04', 'nq04.truoc-20261204-000000', 'nq04.truoc-20270101-000000']);
  });

  it('không lệnh xóa nào trong ba tệp lệnh nhắm tới thư mục bản hỏng; xoa_thu_muc chỉ nhận thư mục dựng tạm và thư mục bản cũ', () => {
    for (const ten of ['cai-may-chu.sh', 'cap-nhat-may-chu.sh', 'lenh.sh']) {
      const viPham = doc('scripts', 'may-chu', ten)
        .split('\n')
        .filter((d) => !d.trim().startsWith('#') && /\brm\b|\bfind\b.*-delete|\brmdir\b/.test(d) && /hong/i.test(d));
      expect(viPham, ten).toEqual([]);
    }
    const xoa = trich(CAI, /^xoa_thu_muc\(\) \{\n[\s\S]*?\n\}$/, 'xoa_thu_muc');
    expect(xoa).toContain('"${DICH:?}.moi" | "$DICH".truoc-[0-9]*) ;;');
    expect(xoa).toContain('*) dung "Không xóa thư mục lạ: $p" ;;');
    expect(xoa).not.toMatch(/hong/);
  });
});

describe('Hướng dẫn A và C nói đúng việc dọn thư mục bản cũ (INFO-145)', () => {
  const TAI_LIEU = ['A-may-chu-thue-mien-phi.md', 'C-van-phong-tinh-uy.md'];

  it.each(TAI_LIEU)('%s: ghi đúng số bản được giữ, trích đúng câu CHÚ Ý của tệp cập nhật, không còn viết thư mục bản cũ "không tự bị dọn"', (ten) => {
    const van = doc('docs', 'dua-len-internet', ten);
    expect(CAU_CHU_Y, 'câu CHÚ Ý trong cap-nhat-may-chu.sh').not.toBeNull();
    // Câu máy in, với tên thư mục viết thành chỗ trống, nằm trọn trong một cặp dấu mã.
    expect(van).toContain(`\`${CAU_CHU_Y![1]}<thư mục>${CAU_CHU_Y![2]}\``);
    expect(van).toContain(`chỉ giữ ${SO_BAN_CU} bản gần nhất`);
    // Điều kiện không xóa: đúng hai thứ mà mã kiểm.
    expect(CAP_NHAT).toContain('if [[ -e "$d/du-lieu" || -e "$d/.env" ]]; then');
    expect(van).toMatch(/trừ khi trong đó còn `du-lieu` hoặc `\.env`/);
    // Câu cũ: thư mục bản cũ đứng trước cụm "không tự bị dọn" trong cùng một câu.
    expect(van).not.toMatch(/truoc-[^\n.]*không tự bị dọn/);
    // Thư mục bản hỏng thì đúng là không tự dọn.
    expect(van).toMatch(/hong-[^\n.]*không tự bị dọn/);
  });
});
