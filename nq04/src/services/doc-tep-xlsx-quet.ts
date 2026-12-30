// Bộ quét tệp .xlsx trước khi đưa cho thư viện (ARCHITECTURE.md mục 6.5). Chỉ chạy trong luồng phụ.
//
// Thư viện đọc Excel giải nén theo luồng, không xem mục lục ZIP và không giới hạn kích thước. Vì vậy ở đây:
//   1. đọc mục lục, kiểm số mục và kích thước khai báo;
//   2. tự giải nén những mục thư viện cần, với trần đúng bằng kích thước đã khai (khai gian thì bị chặn);
//   3. quét XML: thư viện dựng bảng đặc, một ô ở XFD1048576 đủ làm hết bộ nhớ;
//   4. đóng gói lại đúng những mục đã quét, nên thư viện không thấy gì khác.
// Dạng viết mà bộ quét và thư viện có thể hiểu khác nhau thì từ chối, không đoán.
import { promisify } from 'node:util';
import { crc32, inflateRaw } from 'node:zlib';
import { fileInvalid } from '@/core/errors';

const GIAI_NEN_TOI_DA = 8 * 1024 * 1024;
const MOT_MUC_TOI_DA = 6 * 1024 * 1024;
const SO_MUC_ZIP_TOI_DA = 200;
/** Đủ cho 2.000 dòng × 100 cột, tính cả vùng trống trong bảng, chung cho mọi trang tính. */
const SO_O_TOI_DA = 200_000;
const DONG_TOI_DA = 10_000;
const COT_TOI_DA = 256;
const SO_TRANG_TOI_DA = 20;
const SO_QUAN_HE_TOI_DA = 64;
/** Thẻ XML dài hơn thế này làm thư viện chạy rất chậm; Excel không ghi thẻ dài như vậy. */
const THE_DAI_TOI_DA = 64 * 1024;
/** Thư viện dò mã định dạng số theo bình phương độ dài. Excel chỉ cho 255 ký tự và vài trăm mã. */
const DINH_DANG_DAI_TOI_DA = 2000;
const SO_DINH_DANG_TOI_DA = 500;

/** Số dòng dữ liệu của danh sách. */
export const SO_DONG_TOI_DA = 2000;
/** Ô dài hơn thế này chắc chắn không phải dữ liệu hợp lệ; luồng phụ cắt để không lưu và trả lại cả khối chữ. */
export const O_DAI_TOI_DA = 1000;
/**
 * Tổng số ký tự các cột cần đọc của cả tệp. Mọi ô có thể cùng trỏ một chuỗi dùng chung nên tệp 8 KB vẫn bung ra được
 * hàng trăm MB. Tệp thật đầy đủ nhất dùng chừng một nửa.
 */
export const TONG_CHU_TOI_DA = 2_000_000;
export const CAU_NHIEU_CHU = 'Tệp có quá nhiều chữ. Chia thành nhiều tệp nhỏ hơn.';

export const CAU_KHONG_PHAI_XLSX =
  'Tệp không phải Excel dạng .xlsx, hoặc có đặt mật khẩu. Mở tệp bằng Excel, chọn "Lưu thành" loại "Excel Workbook (.xlsx)", không đặt mật khẩu, rồi tải lên lại.';
export const CAU_TEP_HONG = 'Tệp Excel bị hỏng, không đọc được. Mở tệp bằng Excel, lưu lại rồi tải lên lại.';
export const CAU_QUA_LON = 'Nội dung tệp Excel quá lớn. Chỉ để lại trang tính "Danh sách đơn vị" rồi tải lên lại.';
const CAU_QUA_XA =
  'Tệp có dòng hoặc cột nằm quá xa bảng danh sách. Xóa các dòng, cột thừa ở cuối bảng và các trang tính không cần, lưu rồi tải lên lại.';
const CAU_NHIEU_TRANG = 'Tệp có quá nhiều trang tính (tối đa 20). Xóa các trang tính không cần rồi tải lên lại.';

const giaiNen = promisify(inflateRaw) as (b: Buffer, o: { maxOutputLength: number }) => Promise<Buffer>;

// ---------- ZIP ----------

interface MucZip {
  ten: string;
  kieuNen: number;
  nen: number;
  goc: number;
  viTri: number;
}

function docMucLuc(tep: Buffer): MucZip[] {
  // Bản ghi cuối mục lục nằm sau cùng, có thể kèm chú thích tối đa 65535 byte.
  const thapNhat = Math.max(0, tep.length - 22 - 0xffff);
  let cuoi = tep.length - 22;
  while (cuoi >= thapNhat && !(tep.readUInt32LE(cuoi) === 0x06054b50 && cuoi + 22 + tep.readUInt16LE(cuoi + 20) === tep.length)) cuoi--;
  if (cuoi < thapNhat) throw fileInvalid(CAU_TEP_HONG);

  const soMuc = tep.readUInt16LE(cuoi + 10);
  let i = tep.readUInt32LE(cuoi + 16);
  if (soMuc > SO_MUC_ZIP_TOI_DA) throw fileInvalid(CAU_QUA_LON); // gồm cả 0xffff của ZIP64
  const muc: MucZip[] = [];
  const daThay = new Set<string>();
  let tong = 0;
  for (let n = 0; n < soMuc; n++) {
    if (i + 46 > cuoi || tep.readUInt32LE(i) !== 0x02014b50) throw fileInvalid(CAU_TEP_HONG);
    if (tep.readUInt16LE(i + 8) & 1) throw fileInvalid(CAU_KHONG_PHAI_XLSX); // có mã hóa
    const daiTen = tep.readUInt16LE(i + 28);
    const m: MucZip = {
      ten: tep.toString('utf8', i + 46, i + 46 + daiTen),
      kieuNen: tep.readUInt16LE(i + 10),
      nen: tep.readUInt32LE(i + 20),
      goc: tep.readUInt32LE(i + 24),
      viTri: tep.readUInt32LE(i + 42),
    };
    tong += m.goc;
    if (m.goc > MOT_MUC_TOI_DA || tong > GIAI_NEN_TOI_DA) throw fileInvalid(CAU_QUA_LON);
    if (daThay.has(m.ten)) throw fileInvalid(CAU_TEP_HONG);
    daThay.add(m.ten);
    muc.push(m);
    i += 46 + daiTen + tep.readUInt16LE(i + 30) + tep.readUInt16LE(i + 32);
  }
  return muc;
}

async function layNoiDung(tep: Buffer, m: MucZip): Promise<Buffer> {
  if (m.viTri + 30 > tep.length || tep.readUInt32LE(m.viTri) !== 0x04034b50) throw fileInvalid(CAU_TEP_HONG);
  const dau = m.viTri + 30 + tep.readUInt16LE(m.viTri + 26) + tep.readUInt16LE(m.viTri + 28);
  const cuoi = dau + m.nen;
  if (cuoi > tep.length) throw fileInvalid(CAU_TEP_HONG);
  const khoi = tep.subarray(dau, cuoi);
  let ra: Buffer;
  if (m.kieuNen === 0) ra = khoi;
  else if (m.kieuNen === 8) ra = await giaiNen(khoi, { maxOutputLength: Math.max(1, m.goc) });
  else throw fileInvalid(CAU_TEP_HONG);
  if (ra.length !== m.goc) throw fileInvalid(CAU_TEP_HONG);
  return ra;
}

/** Mọi mục của một tệp ZIP. */
export async function moGoi(tep: Buffer): Promise<{ ten: string; noiDung: Buffer }[]> {
  const ra: { ten: string; noiDung: Buffer }[] = [];
  for (const m of docMucLuc(tep)) ra.push({ ten: m.ten, noiDung: await layNoiDung(tep, m) });
  return ra;
}

/** Tệp ZIP gồm đúng các mục này. `nen`: nội dung đã nén deflate; không có thì để nguyên không nén. */
export function dongGoi(muc: readonly { ten: string; noiDung: Buffer; nen?: Buffer }[]): Buffer {
  const than: Buffer[] = [];
  const mucLuc: Buffer[] = [];
  let viTri = 0;
  for (const { ten, noiDung, nen } of muc) {
    const luu = nen ?? noiDung;
    const tenB = Buffer.from(ten, 'utf8');
    // 26 byte chung của phần đầu cục bộ và mục lục: phiên bản, cờ UTF-8, cách nén, ngày (1/1/1980), CRC, kích thước, độ dài tên.
    const chung = Buffer.alloc(26);
    chung.writeUInt16LE(20, 0);
    chung.writeUInt16LE(0x0800, 2);
    chung.writeUInt16LE(nen ? 8 : 0, 4);
    chung.writeUInt16LE(0x0021, 8);
    chung.writeUInt32LE(crc32(noiDung), 10);
    chung.writeUInt32LE(luu.length, 14);
    chung.writeUInt32LE(noiDung.length, 18);
    chung.writeUInt16LE(tenB.length, 22);
    const dau = Buffer.from([0x50, 0x4b, 3, 4]);
    than.push(dau, chung, tenB, luu);
    const duoi = Buffer.alloc(14);
    duoi.writeUInt32LE(viTri, 10);
    mucLuc.push(Buffer.from([0x50, 0x4b, 1, 2, 20, 0]), chung, duoi, tenB);
    viTri += 30 + tenB.length + luu.length;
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

// ---------- Quét XML ----------

const TEN_THE = /^(?:[A-Za-z_][\w.-]*:)?([A-Za-z_][\w.-]*)(?=[ \t\r\n/]|$)/;

/** Vị trí ký tự '>' đóng thẻ, bỏ qua '>' nằm trong dấu nháy. -1 khi thẻ không đóng. */
function cuoiThe(xml: string, tu: number): number {
  let nhay = 0;
  for (let i = tu; i < xml.length; i++) {
    const c = xml.charCodeAt(i);
    if (nhay !== 0) {
      if (c === nhay) nhay = 0;
    } else if (c === 34 || c === 39) nhay = c;
    else if (c === 62) return i;
  }
  return -1;
}

/**
 * Giá trị thuộc tính `r` của thẻ `row`, `c`. Mọi thuộc tính phải viết đúng dạng ` tên="giá trị"`, không lặp tên:
 * dạng khác thì thư viện lặng lẽ bỏ qua thuộc tính, ô sẽ nằm ở chỗ khác với chỗ bộ quét tưởng.
 * Khớp nối tiếp (cờ `y`): dò lại từ từng ký tự thì thẻ dài làm treo.
 */
function thuocTinhR(the: string, tu: number): string | null {
  const mau = /[ \t\r\n]+(?:[A-Za-z_][\w.-]*:)?([A-Za-z_][\w.-]*)="([^"]*)"/y;
  const daThay = new Set<string>();
  let r: string | null = null;
  let het = tu;
  for (;;) {
    mau.lastIndex = het;
    const m = mau.exec(the);
    if (!m) break;
    het = mau.lastIndex;
    // So phần tên sau tiền tố: thư viện bỏ tiền tố nên `x:r` ghi đè `r`.
    if (daThay.has(m[1]!)) throw fileInvalid(CAU_TEP_HONG);
    daThay.add(m[1]!);
    if (m[1] === 'r') r = m[2]!;
  }
  if (!/^[ \t\r\n]*\/?$/.test(the.slice(het))) throw fileInvalid(CAU_TEP_HONG);
  return r;
}

function soDong(r: string): number {
  // Excel không có dòng nào sau 1.048.576.
  if (!/^[1-9]\d{0,6}$/.test(r) || Number(r) > 1_048_576) throw fileInvalid(CAU_TEP_HONG);
  return Number(r);
}

/**
 * Quét một mục XML. Trả số ô của bảng mà thư viện sẽ dựng (0 nếu không phải trang tính); ném lỗi khi vượt
 * `oToiDa` hoặc gặp dạng lạ. Một lượt duyệt, thời gian tỉ lệ độ dài XML.
 */
function quetXml(xml: string, oToiDa: number): number {
  const chong: string[] = []; // các thẻ đang mở, tên đầy đủ
  const chongTen: string[] = []; // cùng thứ tự, đã bỏ tiền tố
  let coBang = false;
  let dong = 0;
  let dongCoSo = false;
  let cot = 0;
  let cotCuoi = 0;
  let soDinhDang = 0;
  let soTrang = 0;
  let soQuanHe = 0;

  const datDong = (d: number): void => {
    dong = d;
    if (dong > DONG_TOI_DA || dong * cotCuoi > oToiDa) throw fileInvalid(CAU_QUA_XA);
  };

  const khaiBao = /^\uFEFF?<\?xml[ \t\r\n][^<>?]*\?>/.exec(xml);
  for (let i = xml.indexOf('<', khaiBao ? khaiBao[0].length : 0); i !== -1; i = xml.indexOf('<', i)) {
    const dau = xml.charCodeAt(i + 1);
    // `<!`: chú thích, CDATA, DOCTYPE, ENTITY. `<?`: lệnh xử lý. Excel không ghi các dạng này vào những mục được đọc.
    if (dau === 33 || dau === 63) throw fileInvalid(CAU_TEP_HONG);
    const het = cuoiThe(xml, i + 1);
    if (het === -1 || het - i > THE_DAI_TOI_DA) throw fileInvalid(CAU_TEP_HONG);
    const the = xml.slice(i + 1, het);
    i = het + 1;
    if (the.includes('<')) throw fileInvalid(CAU_TEP_HONG);

    if (dau === 47) {
      if (chong.length === 0 || the.slice(1).trimEnd() !== chong.pop()) throw fileInvalid(CAU_TEP_HONG);
      chongTen.pop();
      continue;
    }
    const m = TEN_THE.exec(the);
    if (!m) throw fileInvalid(CAU_TEP_HONG);
    const ten = m[1]!;
    const cha = chongTen.at(-1);
    const tuDong = the.charCodeAt(the.length - 1) === 47;
    if (!tuDong) {
      chong.push(m[0]);
      chongTen.push(ten);
    }

    if (ten === 'numFmt') {
      if (the.length > DINH_DANG_DAI_TOI_DA || ++soDinhDang > SO_DINH_DANG_TOI_DA) throw fileInvalid(CAU_TEP_HONG);
    } else if (ten === 'sheet') {
      if (++soTrang > SO_TRANG_TOI_DA) throw fileInvalid(CAU_NHIEU_TRANG);
    } else if (ten === 'Relationship') {
      if (++soQuanHe > SO_QUAN_HE_TOI_DA) throw fileInvalid(CAU_NHIEU_TRANG);
    } else if (ten === 'sheetData') {
      // Khối thứ hai làm thư viện dựng lại bảng từ đầu.
      if (coBang || cha !== 'worksheet') throw fileInvalid(CAU_TEP_HONG);
      coBang = true;
    } else if (ten === 'row' && coBang) {
      const r = thuocTinhR(the, m[0].length);
      // Ngoài khối dữ liệu, thẻ neo của nút bấm trong trang (`xdr:row`) cũng bị thư viện tính là một dòng trống.
      if (cha !== 'sheetData' && (r !== null || chongTen.includes('sheetData'))) throw fileInvalid(CAU_TEP_HONG);
      const d = r === null ? dong + 1 : soDong(r);
      if (d <= dong) throw fileInvalid(CAU_TEP_HONG);
      datDong(d);
      dongCoSo = r !== null;
      cot = 0;
    } else if (ten === 'c' && coBang) {
      if (cha !== 'row' || !chongTen.includes('sheetData')) throw fileInvalid(CAU_TEP_HONG);
      const r = thuocTinhR(the, m[0].length);
      let c = cot + 1;
      if (r !== null) {
        const o = /^([A-Z]{1,3})(\d+)$/.exec(r);
        if (!o) throw fileInvalid(CAU_TEP_HONG);
        c = [...o[1]!].reduce((s, k) => s * 26 + k.charCodeAt(0) - 64, 0);
        const d = soDong(o[2]!);
        // Dòng không ghi số thì thư viện lấy số dòng từ ô đầu tiên của nó.
        if (d !== dong) {
          if (dongCoSo || cot > 0 || d < dong) throw fileInvalid(CAU_TEP_HONG);
          datDong(d);
        }
      }
      if (c <= cot) throw fileInvalid(CAU_TEP_HONG);
      cot = c;
      dongCoSo = true;
      // Ô chỉ có định dạng (thẻ tự đóng) không làm bảng rộng ra: tệp thật hay có định dạng kéo tới cuối trang.
      if (!tuDong && cot > cotCuoi) {
        cotCuoi = cot;
        if (cotCuoi > COT_TOI_DA || dong * cotCuoi > oToiDa) throw fileInvalid(CAU_QUA_XA);
      }
    }
  }
  if (chong.length > 0) throw fileInvalid(CAU_TEP_HONG);
  return dong * cotCuoi;
}

// ---------- Cả tệp ----------

const QUAN_HE_SO = 'xl/_rels/workbook.xml.rels';
const MUC_CO_DINH = new Set(['[Content_Types].xml', '_rels/.rels', 'xl/workbook.xml', QUAN_HE_SO, 'xl/styles.xml', 'xl/sharedStrings.xml']);

/** Các mục mà tệp quan hệ của sổ trỏ tới. Đoán thiếu thì mục đó không được đóng gói, thư viện báo thiếu tệp. */
const dichQuanHe = (xml: string): string[] =>
  [...xml.matchAll(/ Target="([^"<>]{1,300})"/g)].map((m) => (m[1]!.startsWith('/') ? m[1]!.slice(1) : `xl/${m[1]!}`));

/**
 * Kiểm cả tệp rồi đóng gói lại những mục thư viện cần. Mục khác (chủ đề màu, hình, thuộc tính tài liệu...) bị bỏ,
 * không giải nén, nên chú thích hay lệnh xử lý hợp lệ trong đó không làm tệp bị từ chối.
 */
export async function locTep(tep: Buffer): Promise<Buffer> {
  const muc = docMucLuc(tep);
  if (!muc.some((m) => m.ten === 'xl/workbook.xml')) throw fileInvalid(CAU_KHONG_PHAI_XLSX);
  const sach: { ten: string; noiDung: Buffer }[] = [];
  let conLai = SO_O_TOI_DA;
  const them = async (m: MucZip): Promise<string> => {
    const noiDung = await layNoiDung(tep, m);
    const xml = noiDung.toString('utf8');
    conLai -= quetXml(xml, conLai);
    sach.push({ ten: m.ten, noiDung });
    return xml;
  };

  const quanHe = muc.find((m) => m.ten === QUAN_HE_SO);
  if (!quanHe) throw fileInvalid(CAU_TEP_HONG);
  const canDoc = new Set([...MUC_CO_DINH, ...dichQuanHe(await them(quanHe))]);
  for (const m of muc) {
    if (m === quanHe || !/\.(?:xml|rels)$/.test(m.ten)) continue;
    if (canDoc.has(m.ten) || /^xl\/worksheets\/[^/]+\.xml$/.test(m.ten)) await them(m);
  }
  return dongGoi(sach);
}
