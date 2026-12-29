// Tệp lệnh chạy trong TIẾN TRÌNH CON (xem tests/helpers/tien-trinh-con.ts): đọc một tệp .xlsx bằng đúng hàm
// của hệ thống rồi in kết quả dạng JSON. Chạy riêng để tệp độc hại có làm treo hay hết bộ nhớ thì chỉ tiến trình
// con chết, lượt test vẫn chạy tiếp và ghi nhận được.
import { readFileSync } from 'node:fs';
import { docDanhSachDonVi } from '@/services/doc-tep-xlsx';

const tep = readFileSync(process.argv[2]!);
const t0 = performance.now();
let ket: { ok: boolean; soDong?: number; code?: string; cau?: string };
try {
  ket = { ok: true, soDong: (await docDanhSachDonVi(tep)).length };
} catch (e) {
  const loi = e as { code?: string; message?: string };
  ket = { ok: false, code: String(loi.code ?? 'KHONG_RO'), cau: String(loi.message ?? '').slice(0, 200) };
}
process.stdout.write(`\nKET_QUA ${JSON.stringify({ ...ket, ms: Math.round(performance.now() - t0) })}\n`);
