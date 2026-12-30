// Ghi tệp .xlsx (ARCHITECTURE.md mục 19.3.9, 19.3.10). Mọi ô đều là chữ: nội dung bắt đầu bằng =, +, -, @ không bao giờ
// thành công thức.
//
// Thư viện dựng khung tệp (kiểu chữ, bề rộng cột, danh sách trang). Phần ô và bảng chuỗi tự ghi, vì thư viện dựng cả
// bảng một mạch: tệp 20.000 dòng làm máy chủ đứng hơn một giây. Ở đây ghi từng đoạn rồi nhường, và nén ở luồng của zlib.
import { setImmediate as nhuongMotNhip } from 'node:timers/promises';
import { promisify } from 'node:util';
import { deflateRaw } from 'node:zlib';
import writeXlsxFile from 'write-excel-file/node';
import type { CellObject } from 'write-excel-file/node';
import { dongGoi, moGoi } from './doc-tep-xlsx-quet';

export interface TrangTinh {
  ten: string;
  /** Bề rộng từng cột, tính theo số chữ. */
  rong: readonly number[];
  dong: readonly (readonly (string | null)[])[];
  /** Số thứ tự (từ 0) của các dòng in đậm. */
  dam?: readonly number[];
}
export interface TepExcel {
  tenTep: string;
  noiDung: Buffer;
}

// Ký tự XML không nhận (điều khiển, nửa cặp thay thế, U+FFFE, U+FFFF) làm Excel báo cả tệp bị hỏng.
const KY_TU_HONG = /[^\P{Cc}\n\t]|[\p{Cs}\p{Noncharacter_Code_Point}\uFFFD]/gu;
/** Số dòng, hoặc số chuỗi, ghi liền một mạch. */
const MOI_DOAN = 1000;

/** Để máy chủ trả lời người khác giữa hai đoạn việc dài. */
export const nhuong = (): Promise<void> => nhuongMotNhip();
const nen = promisify(deflateRaw) as (b: Buffer) => Promise<Buffer>;

/** Đổi từng phần tử thành chữ XML, từng đoạn một. */
async function ghiTungDoan<T>(ds: readonly T[], doi: (x: T, i: number) => string): Promise<Buffer[]> {
  const ra: Buffer[] = [];
  for (let i = 0; i < ds.length; i += MOI_DOAN) {
    if (i > 0) await nhuong();
    let xml = '';
    const cuoi = Math.min(ds.length, i + MOI_DOAN);
    for (let j = i; j < cuoi; j++) xml += doi(ds[j]!, j);
    ra.push(Buffer.from(xml));
  }
  return ra;
}

const tenCot = (i: number): string => (i < 26 ? '' : tenCot(Math.floor(i / 26) - 1)) + String.fromCharCode(65 + (i % 26));

/** `_x0041_` trong chữ thường bị Excel hiểu là mã ký tự, nên dấu gạch đầu phải ghi thành `_x005F_`. */
const chuXml = (s: string): string =>
  s.replace(/_(?=x[0-9A-Fa-f]{4}_)/g, '_x005F_').replaceAll('&', '&amp;').replaceAll('>', '&gt;').replaceAll('<', '&lt;');
const mucChuoi = (s: string): string => `<si><t${s.trim().length === s.length ? '' : ' xml:space="preserve"'}>${chuXml(s)}</t></si>`;

const O_THUONG = { value: 'x', type: String, wrap: true, alignVertical: 'top' } as const satisfies CellObject;
const O_DAM = { ...O_THUONG, fontWeight: 'bold' } as const satisfies CellObject;
/** Hai chỗ của trang khung được thay bằng nội dung thật. */
const KHUNG = /^([\s\S]*)<dimension ref="[^"]*"\/>([\s\S]*)<sheetData>([\s\S]*)<\/sheetData>([\s\S]*)$/;

export async function taoTepExcel(trang: readonly TrangTinh[]): Promise<Buffer> {
  const khung = await moGoi(
    await writeXlsxFile(
      trang.map((t) => ({ sheet: t.ten, columns: t.rong.map((width) => ({ width })), data: [[(t.dam ?? []).length > 0 ? O_DAM : null, O_THUONG]] })),
    ).toBuffer(),
  );
  const phan = new Map(khung.map((m) => [m.ten, [m.noiDung]]));

  const soCua = new Map<string, number>();
  for (const [k, t] of trang.entries()) {
    const ten = `xl/worksheets/sheet${k + 1}.xml`;
    const m = KHUNG.exec(phan.get(ten)!.toString());
    const kieu = [...(m?.[3] ?? '').matchAll(/ s="(\d+)"/g)].map((x) => x[1]!);
    if (!m || kieu.length === 0) throw new Error('Thư viện ghi Excel đổi dạng tệp, bang-tinh.ts chưa theo kịp.');
    const [kieuDam, kieuThuong] = [kieu[0]!, kieu.at(-1)!];
    const dam = new Set(t.dam ?? []);
    const cot = Array.from({ length: Math.max(0, ...t.dong.map((d) => d.length)) }, (_, i) => tenCot(i));
    const cacDong = await ghiTungDoan(t.dong, (d, i) => {
      const s = dam.has(i) ? kieuDam : kieuThuong;
      let o = '';
      for (let c = 0; c < d.length; c++) {
        if (!d[c]) continue;
        const chu = d[c]!.replace(KY_TU_HONG, '');
        if (chu === '') {
          o += `<c r="${cot[c]!}${i + 1}" s="${s}"/>`;
          continue;
        }
        const so = soCua.get(chu) ?? soCua.size;
        soCua.set(chu, so);
        o += `<c r="${cot[c]!}${i + 1}" s="${s}" t="s"><v>${so}</v></c>`;
      }
      return `<row r="${i + 1}">${o}</row>`;
    });
    phan.set(ten, [
      Buffer.from(`${m[1]}<dimension ref="A1:${cot.at(-1) ?? 'A'}${Math.max(1, t.dong.length)}"/>${m[2]}<sheetData>`),
      ...cacDong,
      Buffer.from(`</sheetData>${m[4]}`),
    ]);
  }
  phan.set('xl/sharedStrings.xml', [
    Buffer.from('<?xml version="1.0"?><sst xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">'),
    ...(await ghiTungDoan([...soCua.keys()], mucChuoi)),
    Buffer.from('</sst>'),
  ]);

  const muc: { ten: string; noiDung: Buffer; nen: Buffer }[] = [];
  for (const [ten, cac] of phan) {
    const noiDung = Buffer.concat(cac);
    muc.push({ ten, noiDung, nen: await nen(noiDung) });
  }
  return dongGoi(muc);
}
