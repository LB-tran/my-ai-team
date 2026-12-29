// Đọc và ghi ZIP tối giản bằng node:zlib, để test không phụ thuộc thêm thư viện nào.
// Ghi: cho phép khai GIAN kích thước sau giải nén (thử tệp nén bom).
import { crc32, deflateRawSync, inflateRawSync } from 'node:zlib';

export interface MucGhi {
  ten: string;
  noiDung: Buffer | string;
  /** Mặc định true (deflate). */
  nen?: boolean;
  /** Kích thước sau giải nén ghi trong mục lục; mặc định là kích thước thật. */
  khaiGoc?: number;
  /** Cờ bit 0 (có mã hóa). */
  maHoa?: boolean;
}

export function ghiZip(muc: readonly MucGhi[]): Buffer {
  const than: Buffer[] = [];
  const mucLuc: Buffer[] = [];
  let viTri = 0;
  for (const m of muc) {
    const goc = Buffer.isBuffer(m.noiDung) ? m.noiDung : Buffer.from(m.noiDung, 'utf8');
    const nen = m.nen !== false;
    const duLieu = nen ? deflateRawSync(goc, { level: 9 }) : goc;
    const ten = Buffer.from(m.ten, 'utf8');
    const chung = Buffer.alloc(26);
    chung.writeUInt16LE(20, 0); // phiên bản cần để giải nén
    chung.writeUInt16LE(0x0800 | (m.maHoa ? 1 : 0), 2); // cờ: tên UTF-8
    chung.writeUInt16LE(nen ? 8 : 0, 4);
    chung.writeUInt32LE(crc32(goc), 10);
    chung.writeUInt32LE(duLieu.length, 14);
    chung.writeUInt32LE(m.khaiGoc ?? goc.length, 18);
    chung.writeUInt16LE(ten.length, 22);
    than.push(Buffer.from([0x50, 0x4b, 3, 4]), chung, ten, duLieu);
    const duoi = Buffer.alloc(14);
    duoi.writeUInt32LE(viTri, 10);
    mucLuc.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), chung, duoi, ten);
    viTri += 30 + ten.length + duLieu.length;
  }
  const ml = Buffer.concat(mucLuc);
  const ket = Buffer.alloc(22);
  ket.writeUInt32LE(0x06054b50, 0);
  ket.writeUInt16LE(muc.length, 8);
  ket.writeUInt16LE(muc.length, 10);
  ket.writeUInt32LE(ml.length, 12);
  ket.writeUInt32LE(viTri, 16);
  return Buffer.concat([...than, ml, ket]);
}

/** Đọc mọi mục của một ZIP nhỏ, đáng tin (tệp do chính hệ thống sinh ra). */
export function docZip(tep: Buffer): Map<string, Buffer> {
  let cuoi = tep.length - 22;
  while (cuoi >= 0 && tep.readUInt32LE(cuoi) !== 0x06054b50) cuoi--;
  if (cuoi < 0) throw new Error('Không phải tệp ZIP');
  const soMuc = tep.readUInt16LE(cuoi + 10);
  let i = tep.readUInt32LE(cuoi + 16);
  const ket = new Map<string, Buffer>();
  for (let n = 0; n < soMuc; n++) {
    if (tep.readUInt32LE(i) !== 0x02014b50) throw new Error('Mục lục ZIP hỏng');
    const kieuNen = tep.readUInt16LE(i + 10);
    const nen = tep.readUInt32LE(i + 20);
    const daiTen = tep.readUInt16LE(i + 28);
    const viTri = tep.readUInt32LE(i + 42);
    const ten = tep.toString('utf8', i + 46, i + 46 + daiTen);
    const dau = viTri + 30 + tep.readUInt16LE(viTri + 26) + tep.readUInt16LE(viTri + 28);
    const khoi = tep.subarray(dau, dau + nen);
    ket.set(ten, kieuNen === 0 ? Buffer.from(khoi) : inflateRawSync(khoi));
    i += 46 + daiTen + tep.readUInt16LE(i + 30) + tep.readUInt16LE(i + 32);
  }
  return ket;
}
