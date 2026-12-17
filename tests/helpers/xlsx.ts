/**
 * Trình đọc XLSX tối giản cho kiểm thử (không thêm phụ thuộc): giải nén ZIP bằng node:zlib và
 * đọc ô của từng sheet (chuỗi dùng chung, chuỗi nội tuyến, số, công thức).
 */
import { inflateRawSync } from 'node:zlib';

export function unzip(buf: Buffer): Map<string, Buffer> {
  let eocd = -1;
  for (let i = buf.length - 22; i >= Math.max(0, buf.length - 22 - 0xffff); i--) {
    if (buf.readUInt32LE(i) === 0x06054b50) {
      eocd = i;
      break;
    }
  }
  if (eocd < 0) throw new Error('Không phải tệp ZIP hợp lệ (thiếu End Of Central Directory).');
  const count = buf.readUInt16LE(eocd + 10);
  let off = buf.readUInt32LE(eocd + 16);
  const out = new Map<string, Buffer>();
  for (let n = 0; n < count; n++) {
    if (buf.readUInt32LE(off) !== 0x02014b50) throw new Error('ZIP hỏng: sai chữ ký central directory.');
    const method = buf.readUInt16LE(off + 10);
    const compSize = buf.readUInt32LE(off + 20);
    const nameLen = buf.readUInt16LE(off + 28);
    const extraLen = buf.readUInt16LE(off + 30);
    const commentLen = buf.readUInt16LE(off + 32);
    const localOff = buf.readUInt32LE(off + 42);
    const name = buf.toString('utf8', off + 46, off + 46 + nameLen);
    if (buf.readUInt32LE(localOff) !== 0x04034b50) throw new Error('ZIP hỏng: sai chữ ký local header.');
    const lNameLen = buf.readUInt16LE(localOff + 26);
    const lExtraLen = buf.readUInt16LE(localOff + 28);
    const start = localOff + 30 + lNameLen + lExtraLen;
    const raw = buf.subarray(start, start + compSize);
    if (method === 0) out.set(name, Buffer.from(raw));
    else if (method === 8) out.set(name, inflateRawSync(raw));
    else throw new Error(`ZIP: phương thức nén ${method} không hỗ trợ.`);
    off += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

export function xmlUnescape(s: string): string {
  return s
    .replace(/&#x([0-9a-fA-F]+);/g, (_m, h: string) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_m, d: string) => String.fromCodePoint(Number(d)))
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&amp;/g, '&');
}

/** Giải mã chuỗi thoát kiểu OOXML `_xHHHH_` (dùng cho ký tự điều khiển). */
function ooxmlUnescape(s: string): string {
  return s.replace(/_x([0-9a-fA-F]{4})_/g, (_m, h: string) => String.fromCharCode(parseInt(h, 16)));
}

const textOf = (fragment: string): string =>
  ooxmlUnescape(xmlUnescape([...fragment.matchAll(/<t\b[^>]*>([\s\S]*?)<\/t>/g)].map((m) => m[1] ?? '').join('')));

export type Cell = { ref: string; type: 'string' | 'number' | 'other'; value: string | number | null; formula: string | null };
export type Sheet = { name: string; path: string; xml: string; cells: Cell[]; rows: Array<Array<string | number | null>> };
export type Workbook = { files: string[]; sheets: Sheet[]; raw: Map<string, Buffer> };

function colIndex(ref: string): number {
  const letters = /^[A-Z]+/.exec(ref)?.[0] ?? 'A';
  let n = 0;
  for (const ch of letters) n = n * 26 + (ch.charCodeAt(0) - 64);
  return n - 1;
}
const rowIndex = (ref: string): number => Number(/\d+$/.exec(ref)?.[0] ?? '1') - 1;

export function readXlsx(buf: Buffer): Workbook {
  const raw = unzip(buf);
  const text = (p: string): string => {
    const b = raw.get(p);
    if (!b) throw new Error(`XLSX thiếu tệp ${p}`);
    return b.toString('utf8');
  };
  const shared: string[] = raw.has('xl/sharedStrings.xml') ? [...text('xl/sharedStrings.xml').matchAll(/<si\b[^>]*>([\s\S]*?)<\/si>/g)].map((m) => textOf(m[1] ?? '')) : [];

  const rels = new Map<string, string>();
  for (const m of text('xl/_rels/workbook.xml.rels').matchAll(/<Relationship\b([^>]*)\/?>/g)) {
    const id = /\bId="([^"]+)"/.exec(m[1] ?? '')?.[1];
    const target = /\bTarget="([^"]+)"/.exec(m[1] ?? '')?.[1];
    if (id && target) rels.set(id, target.replace(/^\/?(xl\/)?/, 'xl/'));
  }

  const sheets: Sheet[] = [];
  for (const m of text('xl/workbook.xml').matchAll(/<sheet\b([^>]*)\/?>/g)) {
    const attrs = m[1] ?? '';
    const name = xmlUnescape(/\bname="([^"]*)"/.exec(attrs)?.[1] ?? '');
    const rid = /\br:id="([^"]+)"/.exec(attrs)?.[1] ?? '';
    const path = rels.get(rid);
    if (!path) throw new Error(`Không tìm thấy sheet ${name}`);
    const xml = text(path);
    const cells: Cell[] = [];
    for (const c of xml.matchAll(/<c\b([^>]*?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
      const a = c[1] ?? '';
      const inner = c[2] ?? '';
      const ref = /\br="([A-Z]+\d+)"/.exec(a)?.[1] ?? '';
      const t = /\bt="([^"]+)"/.exec(a)?.[1];
      const v = /<v\b[^>]*>([\s\S]*?)<\/v>/.exec(inner)?.[1];
      const f = /<f\b[^>]*>([\s\S]*?)<\/f>/.exec(inner)?.[1] ?? (/<f\b[^>]*\/>/.test(inner) ? '' : null);
      if (t === 's') cells.push({ ref, type: 'string', value: shared[Number(v)] ?? null, formula: f });
      else if (t === 'inlineStr') cells.push({ ref, type: 'string', value: textOf(inner), formula: f });
      else if (t === 'str') cells.push({ ref, type: 'string', value: v === undefined ? null : ooxmlUnescape(xmlUnescape(v)), formula: f });
      else if (t === undefined || t === 'n') cells.push({ ref, type: v === undefined ? 'other' : 'number', value: v === undefined ? null : Number(v), formula: f });
      else cells.push({ ref, type: 'other', value: v ?? null, formula: f });
    }
    const rows: Array<Array<string | number | null>> = [];
    for (const cell of cells) {
      const r = rowIndex(cell.ref);
      const col = colIndex(cell.ref);
      while (rows.length <= r) rows.push([]);
      const line = rows[r]!;
      while (line.length <= col) line.push(null);
      line[col] = cell.value;
    }
    sheets.push({ name, path, xml, cells, rows });
  }
  return { files: [...raw.keys()], sheets, raw };
}

/** Mọi chuỗi xuất hiện trong workbook (ô chữ của tất cả sheet). */
export function allStrings(wb: Workbook): string[] {
  return wb.sheets.flatMap((s) => s.cells.filter((c) => c.type === 'string' && typeof c.value === 'string').map((c) => c.value as string));
}
