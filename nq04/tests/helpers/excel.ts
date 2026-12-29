// Sinh tệp Excel thử. Chỉ dùng TÊN MẪU ("Xã Mẫu 001"...), không bao giờ dùng tên đơn vị có thật.
import writeXlsxFile from 'write-excel-file/node';
import { ghiZip } from './zip';
import type { MucGhi } from './zip';

export const TRANG_TINH = 'Danh sách đơn vị';
/** Cùng cấu trúc cột với tệp của Ban. */
export const TIEU_DE = ['STT', 'Tên đơn vị', 'Loại đơn vị', 'Tên đăng nhập', 'Mục việc riêng', 'Biểu số riêng', 'Cấp tài khoản', 'Ghi chú'];

export const XA_PHUONG = 'Xã, phường';
export const SO_NGANH = 'Sở, ngành';
export const CO_QUAN_RIENG = 'Cơ quan có việc riêng';

export interface DongDs {
  ten?: string | number | null;
  loai?: string | null;
  tenDangNhap?: string | number | null;
  muc?: string | null;
  bieuSo?: string | null;
  cap?: string | null;
  ghiChu?: string | null;
}

type O = string | number | null;

export interface TuyChonTep {
  trangTinh?: string;
  /** Thêm vài trang tính khác đứng trước và sau, như tệp của Ban. */
  kemTrangKhac?: boolean;
  tieuDe?: string[];
  /** Hàm xếp lại thứ tự cột của từng dòng (kể cả tiêu đề). */
  xepCot?: (dong: O[]) => O[];
}

export function dongThanhO(d: DongDs, stt: number): O[] {
  return [stt, d.ten ?? null, d.loai === undefined ? XA_PHUONG : d.loai, d.tenDangNhap ?? null, d.muc ?? null, d.bieuSo ?? null, d.cap === undefined ? 'Có' : d.cap, d.ghiChu ?? null];
}

export async function taoTepTuO(dong: O[][], tc: TuyChonTep = {}): Promise<Buffer> {
  const xep = tc.xepCot ?? ((x: O[]) => x);
  const duLieu = [tc.tieuDe ?? TIEU_DE, ...dong].map((d) => xep(d as O[]));
  const chinh = { data: duLieu, sheet: tc.trangTinh ?? TRANG_TINH };
  const trang = tc.kemTrangKhac
    ? [
        { data: [['Hướng dẫn'], ['Điền mỗi đơn vị một dòng.']], sheet: 'Hướng dẫn' },
        chinh,
        { data: [['Loại đơn vị', 'Số lượng'], [XA_PHUONG, 166], [SO_NGANH, 14], [CO_QUAN_RIENG, 12]], sheet: 'Tổng hợp' },
      ]
    : [chinh];
  return (writeXlsxFile as unknown as (s: unknown) => { toBuffer(): Promise<Buffer> })(trang).toBuffer();
}

export function taoTepDanhSach(dong: DongDs[], tc: TuyChonTep = {}): Promise<Buffer> {
  return taoTepTuO(dong.map((d, i) => dongThanhO(d, i + 1)), tc);
}

// ---------- Tệp nghiệm thu "192 tài khoản" ----------

const ba = (n: number): string => String(n).padStart(3, '0');

/**
 * 195 dòng tên mẫu, cùng cơ cấu với mục 2 đặc tả: 166 xã, phường; 14 sở, ngành; 12 cơ quan có việc riêng
 * (trong đó 3 cơ quan có biểu số riêng); cộng 3 dòng "Cần xác nhận". 192 dòng "Có".
 */
export function danhSach195(): DongDs[] {
  const ds: DongDs[] = [];
  for (let i = 1; i <= 147; i++) ds.push({ ten: `Xã Mẫu ${ba(i)}`, loai: XA_PHUONG, tenDangNhap: `dux_mau${ba(i)}` });
  for (let i = 1; i <= 19; i++) ds.push({ ten: `Phường Mẫu ${ba(i)}`, loai: XA_PHUONG, tenDangNhap: `dup_mau${ba(i)}` });
  for (let i = 1; i <= 14; i++) ds.push({ ten: `Sở Mẫu ${ba(i)}`, loai: SO_NGANH, tenDangNhap: `so_mau${ba(i)}` });
  const bieuSo = ['Công an', 'Viện Kiểm sát', 'Tòa án'];
  for (let i = 1; i <= 12; i++) {
    ds.push({
      ten: `Cơ quan Mẫu ${ba(i)}`,
      loai: CO_QUAN_RIENG,
      tenDangNhap: `coquan_mau${ba(i)}`,
      muc: i === 1 ? 'IV.7 và IV.1' : `IV.${i}`,
      bieuSo: i >= 4 && i <= 6 ? bieuSo[i - 4]! : null,
    });
  }
  for (let i = 1; i <= 3; i++) {
    ds.push({ ten: `Cơ quan Mẫu chờ ${ba(i)}`, loai: CO_QUAN_RIENG, tenDangNhap: null, muc: null, cap: 'Cần xác nhận', ghiChu: 'Chờ Ban xác nhận' });
  }
  return ds;
}

// ---------- Tệp .xlsx dựng tay (để nhét nội dung bất thường) ----------

const xmlEsc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

const tenCot = (i: number): string => {
  let s = '';
  for (let n = i + 1; n > 0; n = Math.floor((n - 1) / 26)) s = String.fromCharCode(65 + ((n - 1) % 26)) + s;
  return s;
};

/** XML của một trang tính, mọi ô là chuỗi nội tuyến. `thoThem` chèn nguyên văn vào cuối sheetData. */
export function xmlTrangTinh(dong: (string | null)[][], thoThem = ''): string {
  const cacDong = dong
    .map((d, r) => {
      const o = d
        .map((v, c) => (v === null ? '' : `<c r="${tenCot(c)}${r + 1}" t="inlineStr"><is><t xml:space="preserve">${xmlEsc(v)}</t></is></c>`))
        .join('');
      return `<row r="${r + 1}">${o}</row>`;
    })
    .join('');
  return `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main"><sheetData>${cacDong}${thoThem}</sheetData></worksheet>`;
}

export interface TuyChonTho {
  tenTrang?: string;
  /** Mục ZIP thêm hoặc ghi đè (theo tên). */
  mucThem?: MucGhi[];
  /** Sửa mục của trang tính (ví dụ khai gian kích thước). */
  suaTrang?: (m: MucGhi) => MucGhi;
}

/** Tệp .xlsx tối thiểu, một trang tính, XML do test tự viết. */
export function taoXlsxTho(xmlTrang: string | Buffer, tc: TuyChonTho = {}): Buffer {
  const trang: MucGhi = { ten: 'xl/worksheets/sheet1.xml', noiDung: xmlTrang };
  const muc: MucGhi[] = [
    {
      ten: '[Content_Types].xml',
      noiDung:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/worksheets/sheet1.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/></Types>',
    },
    {
      ten: '_rels/.rels',
      noiDung:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>',
    },
    {
      ten: 'xl/workbook.xml',
      noiDung: `<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets><sheet name="${xmlEsc(tc.tenTrang ?? TRANG_TINH)}" sheetId="1" r:id="rId1"/></sheets></workbook>`,
    },
    {
      ten: 'xl/_rels/workbook.xml.rels',
      noiDung:
        '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet1.xml"/></Relationships>',
    },
    tc.suaTrang ? tc.suaTrang(trang) : trang,
  ];
  for (const m of tc.mucThem ?? []) {
    const i = muc.findIndex((x) => x.ten === m.ten);
    if (i >= 0) muc[i] = m;
    else muc.push(m);
  }
  return ghiZip(muc);
}

/** Sáu cột bắt buộc, dạng mảng chuỗi cho xmlTrangTinh. */
export const TIEU_DE_SAU_COT = ['Tên đơn vị', 'Loại đơn vị', 'Tên đăng nhập', 'Mục việc riêng', 'Biểu số riêng', 'Cấp tài khoản'];
