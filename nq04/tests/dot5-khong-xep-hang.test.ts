// Đợt 5, phần 1 (ARCHITECTURE.md mục 20.1 "Không xếp hạng", 20.2.5, 20.11 điểm 4; đặc tả mục 11 và mục 15 dòng đợt 5).
//
// Điều phải giữ:
//   1. Không chỗ nào hiện thứ hạng: không trường thứ tự theo giá trị, không tham số sắp xếp, không chữ "hạng", "xếp",
//      "top", "cao nhất", "thấp nhất", "đứng đầu", "đứng cuối" gắn với đơn vị, ở phản hồi cũng như trong ba tệp xuất.
//   2. Mọi danh sách đơn vị đi theo loại đơn vị rồi theo tên; đổi số của một đơn vị không làm đổi thứ tự dòng.
//   3. Câu so với quý trước do máy chủ viết, đủ các nhánh của bảng ở mục 20.2.5 (đã sửa ở mục 20.14 điểm 4: hai quý tính
//      trên số đơn vị khác nhau thì nói rõ "Chưa so sánh được", chỉ nêu chênh lệch tạm tính, không có số lần); không phần trăm.
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { cauSoSanh } from '@/core/tong-hop';
import type { DanhSachCuaSo } from '@/core/kieu';
import { datNenDaXacNhan, datNgayNghiepVu } from './helpers/dot-3';
import {
  BAO_CAO_K,
  BA_TEP,
  DON_VI_K,
  MUOI_HAI_SO,
  NGAY_K,
  bangDonVi,
  datBaoCao,
  docDocx,
  docXlsxCoKieu,
  dungBoDot5,
  dungBoK,
  goiBang,
  goiHoSo,
  goiKhoKhan,
  goiKhoa,
  goiSoLieu,
  goiTongQuan,
  goiXuat,
  hoSo,
  khoKhan,
  moKhoa,
  muoiHaiSo,
  soLieu,
  taiTepXuat,
  tenTruong,
  timSoBam,
  tongQuan,
} from './helpers/dot-5';
import type { BoDot5, BoK, ChonKy, TenK } from './helpers/dot-5';
import type { Khach } from './helpers/khach';

/** Thứ tự phải có ở mọi nơi: loại (xã, phường; sở, ngành; cơ quan có việc riêng) rồi tên. Viết tay. */
const THU_TU: TenK[] = ['K1', 'K2', 'K3', 'K4', 'K5', 'K6', 'K7', 'S1', 'S2', 'S3', 'BNC', 'CA', 'TC', 'UB'];
const TEN_THEO_THU_TU = THU_TU.map((t) => DON_VI_K[t].ten);
const viTri = (ten: string): number => TEN_THEO_THU_TU.indexOf(ten);
/** Dãy tên đi đúng thứ tự loại rồi tên (một đơn vị có thể chiếm nhiều dòng liền nhau). */
const dungThuTu = (ds: string[]): boolean => ds.every((t, i) => viTri(t) >= 0 && (i === 0 || viTri(t) >= viTri(ds[i - 1]!)));

/** Các chữ cấm ở mục 20.1. Ranh giới chữ theo bảng chữ cái tiếng Việt, không phân biệt hoa thường. */
const CHU_CAM = ['hạng', 'xếp', 'top', 'cao nhất', 'thấp nhất', 'đứng đầu', 'đứng cuối'];
const MAU_CAM = new RegExp(`(?<![\\p{L}\\p{N}])(${CHU_CAM.join('|')})(?![\\p{L}\\p{N}])`, 'iu');
/**
 * Chữ của DANH MỤC (nội dung nhiệm vụ của Chương trình, tên ô số liệu) có các chữ trên nhưng không nói về thứ bậc của
 * đơn vị. Cho qua ĐÚNG NGUYÊN VĂN từng câu, có lý do; test kiểm từng câu có thật trong danh mục của CSDL.
 */
const CHO_QUA: { chu: string; lyDo: string }[] = [
  { chu: 'hoàn thành xử lý cơ sở nhà, đất dôi dư sau sắp xếp', lyDo: '"sắp xếp" tổ chức bộ máy, nội dung việc chung của Chương trình' },
  { chu: 'Nâng cao vai trò, trách nhiệm cấp ủy, người đứng đầu; xử lý người đứng đầu thiếu trách nhiệm', lyDo: '"người đứng đầu" cơ quan, nội dung việc chung' },
  { chu: 'Trách nhiệm cấp ủy, người đứng đầu', lyDo: 'tên rút gọn của việc chung trên' },
  { chu: 'người đứng đầu tiếp dân, đối thoại', lyDo: 'nội dung việc chung về tiếp dân' },
  { chu: 'Trong đó là người đứng đầu', lyDo: 'tên ô số liệu S04' },
  { chu: 'Buổi người đứng đầu cấp ủy tiếp dân, đối thoại', lyDo: 'tên ô số liệu S12' },
];
/** Chữ cấm còn lại sau khi bỏ đúng các câu của danh mục; null: sạch. */
function chuCamTrong(chu: string): string | null {
  let con = chu.normalize('NFC');
  for (const c of CHO_QUA) con = con.split(c.chu).join(' ');
  return MAU_CAM.exec(con)?.[1] ?? null;
}
/** Mọi chuỗi trong một giá trị JSON. */
function moiChu(o: unknown, ra: string[] = []): string[] {
  if (typeof o === 'string') ra.push(o);
  else if (Array.isArray(o)) for (const x of o) moiChu(x, ra);
  else if (o && typeof o === 'object') for (const x of Object.values(o)) moiChu(x, ra);
  return ra;
}
/** Tách tên trường kiểu lạc đà thành các từ thường: "thoiHanGhi" → ["thoi", "han", "ghi"]. */
const tuCuaTruong = (ten: string): string[] => ten.split(/(?=[A-Z])|_/).map((x) => x.toLowerCase());
const TU_THU_HANG = ['hang', 'xep', 'rank', 'ranking', 'top', 'order', 'sort', 'stt', 'diem', 'bac', 'position', 'index'];
const laTruongThuHang = (ten: string): boolean => {
  const tu = tuCuaTruong(ten);
  // "thuTu", "viTri", "thuHang": hai từ liền nhau.
  const lien = tu.map((x, i) => `${x} ${tu[i + 1] ?? ''}`);
  return tu.some((x) => TU_THU_HANG.includes(x)) || lien.some((x) => ['thu tu', 'vi tri', 'thu hang', 'sap xep'].includes(x));
};

interface TatCa {
  json: unknown[];
  /** Tên đơn vị theo đúng thứ tự dòng của từng danh sách trong phản hồi JSON: nhãn → dãy tên. */
  dsJson: Map<string, string[]>;
  /** Chữ trong tệp: nhãn tệp → mọi chữ. */
  chuTep: Map<string, string[]>;
  /** Tên đơn vị theo thứ tự dòng trong tệp: "tệp|trang hoặc bảng|kỳ" → dãy tên. */
  dsTep: Map<string, string[]>;
}

const CAC_KY_XUAT = (b: BoK): [string, ChonKy][] => [
  ['quý I', { kyId: b.ky.quy[1] }],
  ['quý II', { kyId: b.ky.quy[2] }],
  ['năm', { nam: 2027 }],
];

/** Lấy hết: năm phản hồi tổng hợp ở mọi kỳ, mọi ô, mọi loại, mọi bộ lọc; mọi danh sách của mọi con số; mọi hồ sơ; ba tệp. */
async function layTatCa(b: BoK, k: Khach, kTep: Khach): Promise<TatCa> {
  const a: TatCa = { json: [], dsJson: new Map(), chuTep: new Map(), dsTep: new Map() };
  const khoa = new Set<string>();
  const nho = (x: unknown): void => {
    a.json.push(x);
    for (const s of timSoBam(x)) if (s.khoa !== null) khoa.add(s.khoa);
  };
  for (const quy of [1, 2] as const) {
    const kyId = b.ky.quy[quy];
    nho(await tongQuan(k, { kyId }));
    for (const ma of MUOI_HAI_SO) nho(await soLieu(k, { kyId, chiTieu: ma }));
    for (const loai of [undefined, 'XA_PHUONG', 'SO_NGANH', 'CO_QUAN_RIENG']) {
      for (const loc of [undefined, 'CAO_BAT_THUONG', 'CHUA_CO_SO_LIEU', 'CHUA_NOP']) {
        const x = await bangDonVi(k, { kyId, loai, loc });
        nho(x);
        a.dsJson.set(`bảng quý ${quy} ${loai ?? ''} ${loc ?? ''}`, x.dong.map((d) => d.donVi.ten));
      }
      const kk = await khoKhan(k, { kyId, loai });
      nho(kk);
      a.dsJson.set(`khó khăn quý ${quy} ${loai ?? ''}`, kk.dong.map((d) => d.donVi.ten));
    }
  }
  for (const kh of [...khoa].sort()) {
    const ds = await moKhoa(k, kh);
    a.json.push(ds);
    a.dsJson.set(`khoa ${kh}`, ds.dong.map((d) => d.donVi.ten));
  }
  // Hồ sơ: đi từ đơn vị đầu theo nút "Đơn vị sau" phải qua đủ 14 đơn vị theo đúng thứ tự.
  const chuoiSau: string[] = [];
  for (const t of THU_TU) {
    const h = await hoSo(k, b.dv[t].id);
    a.json.push(h);
    chuoiSau.push(`${h.truoc?.ten ?? '(đầu)'} < ${h.donVi.ten} < ${h.sau?.ten ?? '(cuối)'}`);
  }
  a.dsJson.set('hồ sơ: trước, sau', chuoiSau);

  for (const [nhan, chon] of CAC_KY_XUAT(b)) {
    for (const tep of BA_TEP) {
      const buf = await taiTepXuat(kTep, tep, chon);
      const chu: string[] = [];
      if (tep === 'bao-cao.docx') {
        for (const [i, kh] of docDocx(buf).khoi.entries()) {
          if (kh.loai === 'doan') {
            chu.push(kh.chu);
            continue;
          }
          chu.push(...kh.dong.flat());
          // Bảng có cột đầu là tên đơn vị: theo kỳ (cột "Kỳ" nếu có) rồi theo dòng.
          const cotKy = kh.dong[0]!.indexOf('Kỳ');
          for (const d of kh.dong.slice(1)) {
            const cotTen = d.findIndex((o) => viTri(o) >= 0);
            if (cotTen < 0) continue;
            const khoaDs = `${nhan}|${tep}|bảng ${i}|${cotKy >= 0 ? d[cotKy] : ''}`;
            a.dsTep.set(khoaDs, [...(a.dsTep.get(khoaDs) ?? []), d[cotTen]!]);
          }
        }
      } else {
        const x = docXlsxCoKieu(buf);
        for (const ten of x.tenTrang) {
          for (const d of x.trang.get(ten)!) {
            for (const o of d) if (typeof o === 'string') chu.push(o);
            const cotTen = d.findIndex((o) => typeof o === 'string' && viTri(o) >= 0);
            if (cotTen < 0) continue;
            // Trang xếp theo kỳ rồi theo đơn vị thì ô kỳ đứng trước tên ("Số tự tính") hoặc sau tên ("Số riêng").
            const ky = d.find((o) => typeof o === 'string' && /^(Quý (I|II|III|IV)\/\d{4}|Từ đầu năm \d{4})$/.test(o)) ?? '';
            const khoaDs = `${nhan}|${tep}|${ten}|${String(ky)}`;
            a.dsTep.set(khoaDs, [...(a.dsTep.get(khoaDs) ?? []), d[cotTen] as string]);
          }
        }
      }
      a.chuTep.set(`${nhan}|${tep}`, chu);
    }
  }
  return a;
}

describe('Không xếp hạng (mục 20.1, 20.11 điểm 4)', () => {
  let b: BoK;
  let truoc: TatCa;
  beforeAll(async () => {
    b = await dungBoK();
    datNgayNghiepVu(NGAY_K);
    truoc = await layTatCa(b, b.thamDinh.k, b.thamDinh.k);
  }, 300_000);
  afterAll(() => b.dong());

  it('máy quét của test bắt được chữ cấm và trường thứ hạng; sáu câu cho qua có thật trong danh mục (nội dung nhiệm vụ, tên ô số liệu), không phải chữ do máy chủ tự viết', async () => {
    for (const c of ['Đơn vị đứng đầu toàn tỉnh', 'Xếp hạng đơn vị', 'Top 5 đơn vị', 'Đơn vị có số cao nhất', 'thấp nhất', 'Hạng 3', 'ĐỨNG CUỐI', 'xếp thứ 2']) {
      expect(chuCamTrong(c), c).not.toBeNull();
    }
    // Chữ không cấm: "gần nhất", "hàng", "tốp", chữ dính liền chữ khác.
    for (const c of ['Đơn tồn cuối quý gần nhất', 'hàng hóa', 'laptop', 'stop', 'Trách nhiệm cấp ủy, người đứng đầu', 'Số liệu đã cao hơn mức giữa']) expect(chuCamTrong(c), c).toBeNull();
    // Câu cho qua chỉ đỡ đúng nguyên văn: thêm chữ vào là bị bắt.
    expect(chuCamTrong('Xã Mẫu K1 đứng đầu về Trách nhiệm cấp ủy, người đứng đầu')).toBe('đứng đầu');
    for (const t of ['thuHang', 'xepHang', 'thuTu', 'viTri', 'rank', 'topDonVi', 'sapXep', 'sortBy', 'stt', 'hang']) expect(laTruongThuHang(t), t).toBe(true);
    for (const t of ['thoiHanGhi', 'hanNop', 'tuDauNam', 'tuTinh', 'thuongXuyen', 'mucGiua', 'truoc', 'sau', 'dong', 'o']) expect(laTruongThuHang(t), t).toBe(false);

    const nv = await b.bo.db.nhiemVu.findMany({ select: { noiDung: true, tenRutGon: true } });
    const ct = await b.bo.db.chiTieu.findMany({ select: { ten: true } });
    const danhMuc = [...nv.flatMap((x) => [x.noiDung, x.tenRutGon ?? '']), ...ct.map((x) => x.ten)];
    for (const c of CHO_QUA) expect(danhMuc.some((x) => x.includes(c.chu)), `${c.chu} (${c.lyDo})`).toBe(true);
  });

  it('không phản hồi nào có trường thứ tự theo giá trị; dòng của mọi danh sách đơn vị chỉ có đúng các trường đã định', () => {
    // Đủ rộng: hơn 700 danh sách của con số, 14 hồ sơ, 24 trang số liệu, 32 bảng.
    expect(truoc.json.length).toBeGreaterThan(800);
    const truong = [...tenTruong(truoc.json)];
    expect(truong.length).toBeGreaterThan(100);
    expect(truong.filter(laTruongThuHang)).toEqual([]);
    const khoaCua = (o: object): string => Object.keys(o).sort().join(',');
    const ds = truoc.json.filter((x): x is DanhSachCuaSo => typeof (x as DanhSachCuaSo).khoa === 'string' && Array.isArray((x as DanhSachCuaSo).dong));
    expect(ds.length).toBeGreaterThan(700);
    expect(new Set(ds.flatMap((x) => x.dong.map(khoaCua)))).toEqual(new Set(['donVi,giaTri,tyLe']));
    expect(new Set(ds.flatMap((x) => x.dong.map((d) => khoaCua(d.donVi))))).toEqual(new Set(['id,laMau,loai,ten']));
  });

  it('không phản hồi nào, không tệp Excel hay Word nào có chữ "hạng", "xếp", "top", "cao nhất", "thấp nhất", "đứng đầu", "đứng cuối", trừ đúng sáu câu của danh mục', () => {
    const chuJson = moiChu(truoc.json);
    expect(chuJson.length).toBeGreaterThan(10_000);
    expect([...new Set(chuJson)].flatMap((c) => (chuCamTrong(c) ? [c] : []))).toEqual([]);
    expect([...truoc.chuTep.keys()]).toHaveLength(9);
    for (const [tep, chu] of truoc.chuTep) {
      expect(chu.length, tep).toBeGreaterThan(50);
      expect([...new Set(chu)].flatMap((c) => (chuCamTrong(c) ? [c] : [])), tep).toEqual([]);
    }
  });

  it('mọi danh sách đơn vị (bảng theo mọi loại và bộ lọc, khó khăn, hơn 700 danh sách của con số, nút trước và sau của hồ sơ, mọi trang Excel, mọi bảng Word) đi theo loại rồi tên', () => {
    expect(TEN_THEO_THU_TU).toHaveLength(14);
    let soDsNhieuDong = 0;
    for (const [nhan, ds] of truoc.dsJson) {
      if (nhan.startsWith('hồ sơ')) continue;
      expect(dungThuTu(ds), `${nhan}: ${ds.join(' | ')}`).toBe(true);
      // Mỗi đơn vị nhiều nhất một dòng.
      expect(new Set(ds).size, nhan).toBe(ds.length);
      if (ds.length >= 3) soDsNhieuDong += 1;
    }
    // Trên bộ K có 173 danh sách từ ba dòng trở lên (số còn lại là danh sách một, hai dòng hoặc rỗng).
    expect(soDsNhieuDong).toBeGreaterThan(150);
    expect(truoc.dsJson.get('hồ sơ: trước, sau')).toEqual(
      TEN_THEO_THU_TU.map((t, i) => `${TEN_THEO_THU_TU[i - 1] ?? '(đầu)'} < ${t} < ${TEN_THEO_THU_TU[i + 1] ?? '(cuối)'}`),
    );
    // Trên bộ K: 19 trang, bảng có dòng mang tên đơn vị (tính riêng từng kỳ trong trang).
    expect(truoc.dsTep.size).toBeGreaterThanOrEqual(15);
    for (const [nhan, ds] of truoc.dsTep) expect(dungThuTu(ds), `${nhan}: ${ds.join(' | ')}`).toBe(true);
    // Các trang chính có đủ dòng để phép thử có nghĩa.
    expect(truoc.dsTep.get('quý I|so-lieu.xlsx|Số liệu|')).toEqual(TEN_THEO_THU_TU.slice(0, 13));
    expect(new Set(truoc.dsTep.get('quý I|nhiem-vu.xlsx|Từng đơn vị|'))).toEqual(new Set(TEN_THEO_THU_TU));
  });

  it('đổi số của đơn vị (đơn vị toàn số 0 thành lớn nhất ở cả 12 ô, đơn vị lớn nhất thành 0): thứ tự dòng ở bảng, ở danh sách của từng con số, trong Excel, trong Word không đổi', async () => {
    // K3 (đã xác nhận, toàn số 0) thành số lớn nhất; K1 (đang lớn nhất) về 0; sở K1 lên rất lớn. Cả ba đều đã xác nhận.
    await b.datLai(1, 'K3', { so: muoiHaiSo((ma) => (ma === 'S07' || ma === 'S08' ? 9_000_000 : 9_000)) });
    await b.datLai(1, 'K1', { so: muoiHaiSo(() => 0) });
    await b.datLai(1, 'S1', { so: muoiHaiSo((ma) => (ma === 'S07' || ma === 'S08' ? 70_000_000 : 70_000)) });
    await datNenDaXacNhan(b.bo, b.ky, b.dv.K3.id, { thuHoiNghin: 9_000_000, donTon: 9_000 });
    const sau = await layTatCa(b, b.lanhDao.k, b.lanhDao.k);
    // Số đã đổi thật (phép thử không rỗng).
    const cong = (await bangDonVi(b.lanhDao.k, { kyId: b.ky.quy[1] })).cong.map((x) => x.giaTri);
    expect(cong[0]).toBe(9_000 + 5 + 0 + 6 + 70_000 + 2 + 1);

    for (const [nhan, ds] of sau.dsJson) {
      if (nhan.startsWith('hồ sơ')) continue;
      expect(dungThuTu(ds), `${nhan}: ${ds.join(' | ')}`).toBe(true);
    }
    for (const [nhan, ds] of sau.dsTep) expect(dungThuTu(ds), `${nhan}: ${ds.join(' | ')}`).toBe(true);
    // Danh sách nào có cùng các đơn vị như trước thì đúng từng dòng như trước. Phần lớn danh sách là như vậy.
    let giuNguyen = 0;
    for (const [nhan, ds] of truoc.dsJson) {
      const moi = sau.dsJson.get(nhan);
      if (moi && new Set(moi).size === new Set(ds).size && ds.every((t) => moi.includes(t))) {
        expect(moi, nhan).toEqual(ds);
        giuNguyen += 1;
      }
    }
    expect(giuNguyen).toBeGreaterThan(600);
    // Bảng và tệp: cùng dãy tên như trước (mọi đơn vị phải nhập số đều có dòng, dù số lớn hay nhỏ).
    for (const nhan of ['bảng quý 1  ', 'bảng quý 1 XA_PHUONG ', 'khó khăn quý 1 ', 'hồ sơ: trước, sau']) expect(sau.dsJson.get(nhan), nhan).toEqual(truoc.dsJson.get(nhan));
    expect([...sau.dsTep.keys()]).toEqual([...truoc.dsTep.keys()]);
    for (const [nhan, ds] of truoc.dsTep) expect(sau.dsTep.get(nhan), nhan).toEqual(ds);
    // Và vẫn không có chữ cấm, không có trường thứ hạng sau khi số đổi.
    expect([...tenTruong(sau.json)].filter(laTruongThuHang)).toEqual([]);
    expect([...new Set(moiChu(sau.json))].flatMap((c) => (chuCamTrong(c) ? [c] : []))).toEqual([]);
  }, 300_000);

  it('không tham số nào của API cho sắp theo số: mọi tham số lạ (sapXep, sort, order, thuTu, top, limit, xepHang ...) trên cả chín đường dẫn đều bị từ chối 400, không bị lờ đi', async () => {
    const k = b.thamDinh.k;
    const kyId = b.ky.quy[1];
    const khoa = `so:${kyId}:S01:TAT_CA`;
    const THAM_SO = ['sapXep', 'sort', 'order', 'orderBy', 'thuTu', 'top', 'limit', 'xepHang', 'xep', 'desc', 'theo', 'cot', 'giam'];
    const goi: [string, (them: Record<string, string>) => Promise<{ status: number }>][] = [
      ['tong-quan', (t) => goiTongQuan(k, { kyId, ...t })],
      ['so-lieu', (t) => goiSoLieu(k, { kyId, chiTieu: 'S01', ...t })],
      ['bang-don-vi', (t) => goiBang(k, { kyId, ...t })],
      ['don-vi', (t) => k.get(`/api/tong-hop/don-vi?khoa=${encodeURIComponent(khoa)}&${new URLSearchParams(t).toString()}`)],
      ['kho-khan-de-xuat', (t) => goiKhoKhan(k, { kyId, ...t })],
      ['ho-so', (t) => goiHoSo(k, b.dv.K1.id, { nam: 2027, ...t })],
      ['so-lieu.xlsx', (t) => goiXuat(k, 'so-lieu.xlsx', { kyId, ...t })],
      ['nhiem-vu.xlsx', (t) => goiXuat(k, 'nhiem-vu.xlsx', { kyId, ...t })],
      ['bao-cao.docx', (t) => goiXuat(k, 'bao-cao.docx', { kyId, ...t })],
    ];
    for (const [ten, ham] of goi) {
      // Không có tham số lạ thì chạy được (bằng chứng lời gọi đúng), riêng ba tệp đã thử ở trên nên không gọi lại.
      if (!ten.includes('.')) expect((await ham({})).status, ten).toBe(200);
      for (const p of THAM_SO) expect((await ham({ [p]: 'S01' })).status, `${ten}?${p}`).toBe(400);
    }
    // Tham số có thật cũng không nhận giá trị kiểu sắp xếp.
    for (const loc of ['GIAM_DAN', 'TANG_DAN', 'S01', 'desc', '-S01']) expect((await goiBang(k, { kyId, loc })).status, loc).toBe(400);
    for (const loai of ['S01', 'desc', 'XA_PHUONG,SO_NGANH']) expect((await goiBang(k, { kyId, loai })).status, loai).toBe(400);
    // Tham số lặp lại (mảng) cũng bị từ chối, không lấy phần tử đầu.
    expect((await k.get(`/api/tong-hop/bang-don-vi?kyId=${kyId}&loai=XA_PHUONG&loai=SO_NGANH`)).status).toBe(400);
    expect((await k.get(`/api/tong-hop/don-vi?khoa=${khoa}&khoa=${khoa}`)).status).toBe(400);
  }, 120_000);
});

// ---------- Câu so với quý trước ----------

describe('Câu so với quý trước (mục 20.2.5, sửa ở mục 20.14 điểm 4)', () => {
  const nay = (giaTri: number | null): { giaTri: number | null; tenKy: string } => ({ giaTri, tenKy: 'quý II/2027' });
  const truoc = (giaTri: number | null): { giaTri: number | null; tenKy: string } => ({ giaTri, tenKy: 'quý I/2027' });
  const CUNG = { nay: 8, truoc: 8 };
  const KHAC = { nay: 1, truoc: 8 };
  /** Mở đầu của câu khi hai quý tính trên số đơn vị khác nhau (1 và 8). */
  const DAU_KHAC = 'Chưa so sánh được: quý II/2027 tính trên 1 đơn vị, quý I/2027 tính trên 8 đơn vị. Chênh lệch tạm tính: ';

  it('hàm viết câu: đủ các nhánh của bảng; câu kỳ vọng viết tay', () => {
    type Dong = [number | null, { giaTri: number | null; tenKy: string } | null, 'DEM' | 'TIEN', { nay: number; truoc: number }, string];
    const BANG: Dong[] = [
      // Không có quý trước, hoặc một trong hai quý chưa có số (dù số đơn vị có khác nhau).
      [5, null, 'DEM', CUNG, 'Chưa có số để so sánh'],
      [5, null, 'DEM', { nay: 3, truoc: 0 }, 'Chưa có số để so sánh'],
      [null, truoc(5), 'DEM', CUNG, 'Chưa có số để so sánh'],
      [5, truoc(null), 'DEM', CUNG, 'Chưa có số để so sánh'],
      [null, truoc(null), 'DEM', KHAC, 'Chưa có số để so sánh'],
      [0, truoc(null), 'DEM', KHAC, 'Chưa có số để so sánh'],
      [null, truoc(0), 'TIEN', KHAC, 'Chưa có số để so sánh'],
      // Cùng số đơn vị. Bằng nhau (kể cả cùng bằng 0: số 0 là số, khác "chưa có số liệu").
      [7, truoc(7), 'DEM', CUNG, 'Không đổi so với quý I/2027'],
      [0, truoc(0), 'DEM', CUNG, 'Không đổi so với quý I/2027'],
      [0, truoc(0), 'TIEN', { nay: 0, truoc: 0 }, 'Không đổi so với quý I/2027'],
      // Tăng: dưới 2 lần thì chỉ nêu số tăng; từ 2 lần trở lên thì thêm số lần; từ 0 thì không có số lần.
      [19, truoc(10), 'DEM', CUNG, 'Tăng 9 so với quý I/2027'],
      [203, truoc(200), 'DEM', CUNG, 'Tăng 3 so với quý I/2027'],
      [240, truoc(37), 'DEM', CUNG, 'Tăng 203 so với quý I/2027, tăng gấp 6,5 lần'],
      [11, truoc(2), 'DEM', CUNG, 'Tăng 9 so với quý I/2027, tăng gấp 5,5 lần'],
      [20, truoc(10), 'DEM', CUNG, 'Tăng 10 so với quý I/2027, tăng gấp 2 lần'],
      [7, truoc(0), 'DEM', CUNG, 'Tăng 7 so với quý I/2027'],
      [5, truoc(0), 'DEM', CUNG, 'Tăng 5 so với quý I/2027'],
      [1_234_567, truoc(1), 'DEM', CUNG, 'Tăng 1.234.566 so với quý I/2027, tăng gấp 1.234.567 lần'],
      // Giảm: về 0 thì không có số lần.
      [11, truoc(20), 'DEM', CUNG, 'Giảm 9 so với quý I/2027'],
      [10, truoc(12), 'DEM', CUNG, 'Giảm 2 so với quý I/2027'],
      [12, truoc(24), 'DEM', CUNG, 'Giảm 12 so với quý I/2027, giảm 2 lần'],
      [2, truoc(18), 'DEM', CUNG, 'Giảm 16 so với quý I/2027, giảm 9 lần'],
      [3, truoc(10), 'DEM', CUNG, 'Giảm 7 so với quý I/2027, giảm 3,3 lần'],
      [0, truoc(7), 'DEM', CUNG, 'Giảm 7 so với quý I/2027'],
      [0, truoc(5), 'DEM', CUNG, 'Giảm 5 so với quý I/2027'],
      // Tiền: nghìn đồng vào, triệu đồng ra, dấu chấm hàng nghìn, dấu phẩy thập phân.
      [1_250_000, truoc(12_500), 'TIEN', CUNG, 'Tăng 1.237,5 so với quý I/2027, tăng gấp 100 lần'],
      [3_500, truoc(1_000), 'TIEN', CUNG, 'Tăng 2,5 so với quý I/2027, tăng gấp 3,5 lần'],
      [12_000, truoc(24_000), 'TIEN', CUNG, 'Giảm 12 so với quý I/2027, giảm 2 lần'],
      [1, truoc(0), 'TIEN', CUNG, 'Tăng 0,001 so với quý I/2027'],
      // Khác số đơn vị: nói rõ chưa so sánh được, nêu số đơn vị của từng quý, chỉ nêu chênh lệch tạm tính, KHÔNG có số lần.
      [2, truoc(18), 'DEM', KHAC, `${DAU_KHAC}giảm 16.`],
      [36, truoc(18), 'DEM', KHAC, `${DAU_KHAC}tăng 18.`],
      [18, truoc(18), 'DEM', KHAC, `${DAU_KHAC}không đổi.`],
      [0, truoc(0), 'DEM', KHAC, `${DAU_KHAC}không đổi.`],
      [6_000, truoc(17_500), 'TIEN', KHAC, `${DAU_KHAC}giảm 11,5.`],
      [2_000, truoc(42_000), 'TIEN', KHAC, `${DAU_KHAC}giảm 40.`],
      [5, truoc(0), 'DEM', KHAC, `${DAU_KHAC}tăng 5.`],
      [0, truoc(5), 'DEM', KHAC, `${DAU_KHAC}giảm 5.`],
      // Số đơn vị lớn có dấu chấm hàng nghìn; thứ tự là quý đang xem trước, quý trước sau.
      [8, truoc(5), 'DEM', { nay: 1_200, truoc: 192 }, 'Chưa so sánh được: quý II/2027 tính trên 1.200 đơn vị, quý I/2027 tính trên 192 đơn vị. Chênh lệch tạm tính: tăng 3.'],
      [8, truoc(5), 'DEM', { nay: 0, truoc: 3 }, 'Chưa so sánh được: quý II/2027 tính trên 0 đơn vị, quý I/2027 tính trên 3 đơn vị. Chênh lệch tạm tính: tăng 3.'],
    ];
    for (const [n, tr, kieu, soDonVi, mong] of BANG) expect(cauSoSanh(nay(n), tr, kieu, soDonVi), JSON.stringify([n, tr, kieu, soDonVi])).toBe(mong);
    for (const [n, tr, kieu, soDonVi] of BANG) {
      const cau = cauSoSanh(nay(n), tr, kieu, soDonVi);
      // Không bao giờ có phần trăm; khác số đơn vị thì không bao giờ có số lần, không có chữ "Tăng", "Giảm" đứng đầu câu.
      expect(cau).not.toMatch(/%|phần trăm/);
      if (soDonVi.nay !== soDonVi.truoc && cau !== 'Chưa có số để so sánh') {
        expect(cau).not.toMatch(/lần|gấp/);
        expect(cau.startsWith('Chưa so sánh được: ')).toBe(true);
      }
    }
  });

  describe('qua API', () => {
    let b: BoDot5;
    let k: Khach;
    let dv: number[];
    // Tổng toàn tỉnh của ba đơn vị, theo S01..S12 (S07, S08: nghìn đồng). null: không đơn vị nào có số.
    const QUY_1 = [5, 37, 2, 10, 10, 0, 12_500, 24_000, 7, 20, null, 3];
    const QUY_2 = [5, 240, 11, 19, 20, 7, 1_250_000, 12_000, 0, 11, 5, null];
    const QUY_4 = [8, 100, 11, 19, 20, 7, 1_250_000, 12_000, 0, 11, 5, 4];
    /** Dồn cả tổng vào đơn vị đầu; các đơn vị còn lại 0 (hoặc cùng "chưa có số liệu"). */
    const chia = (tong: (number | null)[], thu: number): Record<string, number | null> => muoiHaiSo((_, i) => (tong[i] === null ? null : thu === 0 ? tong[i]! : 0));
    const cau = async (kyId: number): Promise<string[]> => {
      const ra: string[] = [];
      for (const ma of MUOI_HAI_SO) ra.push((await soLieu(k, { kyId, chiTieu: ma })).noiDung!.cauSoSanh);
      return ra;
    };

    beforeAll(async () => {
      b = await dungBoDot5();
      datNgayNghiepVu(NGAY_K);
      k = b.thamDinh.k;
      dv = [];
      for (const [i, ten] of ['Xã Mẫu So Sánh A', 'Xã Mẫu So Sánh B', 'Xã Mẫu So Sánh C'].entries()) dv.push((await b.themDonVi(ten, `dux_ss${i}`)).id);
      await b.datKy(b.ky.nen, 'DANG_MO');
      await b.datKy(b.ky.quy[1], 'DA_KHOA');
      await b.datKy(b.ky.quy[2], 'DANG_MO');
      for (const [i, id] of dv.entries()) {
        await datNenDaXacNhan(b.bo, b.ky, id, { thuHoiNghin: 100_000_000, donTon: 1_000 });
        await datBaoCao(b.bo, b.ky.quy[1], id, 'DA_XAC_NHAN', { so: chia(QUY_1, i) });
        await datBaoCao(b.bo, b.ky.quy[2], id, 'DA_XAC_NHAN', { so: chia(QUY_2, i) });
      }
    }, 180_000);
    afterAll(() => b.dong());

    it('quý I/2027 (không có quý trước): cả 12 ô "Chưa có số để so sánh"; quý II so với quý I: không đổi, tăng, tăng gấp, từ 0, giảm, giảm mấy lần, về 0, một trong hai quý chưa có số', async () => {
      expect(await cau(b.ky.quy[1])).toEqual(Array.from({ length: 12 }, () => 'Chưa có số để so sánh'));
      expect(await cau(b.ky.quy[2])).toEqual([
        'Không đổi so với quý I/2027',
        'Tăng 203 so với quý I/2027, tăng gấp 6,5 lần',
        'Tăng 9 so với quý I/2027, tăng gấp 5,5 lần',
        'Tăng 9 so với quý I/2027',
        'Tăng 10 so với quý I/2027, tăng gấp 2 lần',
        'Tăng 7 so với quý I/2027',
        'Tăng 1.237,5 so với quý I/2027, tăng gấp 100 lần',
        'Giảm 12 so với quý I/2027, giảm 2 lần',
        'Giảm 7 so với quý I/2027',
        'Giảm 9 so với quý I/2027',
        'Chưa có số để so sánh',
        'Chưa có số để so sánh',
      ]);
      // Các cột của biểu đồ khớp với số đã đặt; kèm số đơn vị đã xác nhận của từng quý.
      const nd = (await soLieu(k, { kyId: b.ky.quy[2], chiTieu: 'S02' })).noiDung!;
      expect(nd.cotQuy.map((c) => [c.ten, c.so.giaTri, c.soDonViDaXacNhan.giaTri])).toEqual([
        ['Quý I/2027', 37, 3],
        ['Quý II/2027', 240, 3],
        ['Quý III/2027', null, null],
        ['Quý IV/2027', null, null],
      ]);
    });

    it('quý liền trước là quý gần nhất KHÁC "chưa mở" (bỏ qua quý III chưa mở); hai quý tính trên số đơn vị khác nhau thì câu là "Chưa so sánh được ...", không có số lần; quý trước đã mở nhưng chưa có số thì "Chưa có số để so sánh"', async () => {
      // Quý IV mở, quý III vẫn chưa mở; quý IV chỉ hai đơn vị được xác nhận.
      await b.datKy(b.ky.quy[4], 'DANG_MO');
      for (const [i, id] of dv.slice(0, 2).entries()) await datBaoCao(b.bo, b.ky.quy[4], id, 'DA_XAC_NHAN', { so: chia(QUY_4, i) });
      datNgayNghiepVu('2027-12-20');
      const c4 = await cau(b.ky.quy[4]);
      const IV_II = 'Chưa so sánh được: quý IV/2027 tính trên 2 đơn vị, quý II/2027 tính trên 3 đơn vị. Chênh lệch tạm tính: ';
      // S01: 5 → 8; S02: 240 → 100 (không ghi "giảm 2,4 lần" nữa); S03: 11 → 11.
      expect(c4.slice(0, 3)).toEqual([`${IV_II}tăng 3.`, `${IV_II}giảm 140.`, `${IV_II}không đổi.`]);
      // S12: quý II không đơn vị nào có số → không so được, dù số đơn vị khác nhau.
      expect(c4[11]).toBe('Chưa có số để so sánh');
      for (const c of c4) expect(c).not.toMatch(/quý III|quý I\/|%|lần|gấp/);
      // Mở quý III (chưa có báo cáo nào được xác nhận): quý IV bây giờ so với quý III, quý chưa có số.
      await b.datKy(b.ky.quy[3], 'DANG_MO');
      expect(await cau(b.ky.quy[4])).toEqual(Array.from({ length: 12 }, () => 'Chưa có số để so sánh'));
      expect(await cau(b.ky.quy[3])).toEqual(Array.from({ length: 12 }, () => 'Chưa có số để so sánh'));
      // Quý III có một báo cáo được xác nhận với số 0: so được, "về 0" và "từ 0".
      await datBaoCao(b.bo, b.ky.quy[3], dv[0]!, 'DA_XAC_NHAN', { so: muoiHaiSo(() => 0) });
      const III_II = 'Chưa so sánh được: quý III/2027 tính trên 1 đơn vị, quý II/2027 tính trên 3 đơn vị. Chênh lệch tạm tính: ';
      const IV_III = 'Chưa so sánh được: quý IV/2027 tính trên 2 đơn vị, quý III/2027 tính trên 1 đơn vị. Chênh lệch tạm tính: ';
      expect((await cau(b.ky.quy[3])).slice(0, 2)).toEqual([`${III_II}giảm 5.`, `${III_II}giảm 240.`]);
      expect((await cau(b.ky.quy[4])).slice(0, 2)).toEqual([`${IV_III}tăng 8.`, `${IV_III}tăng 100.`]);
    });

    it('quý I năm sau so với quý IV năm trước', async () => {
      const ky = await b.bo.dv.ky.tao({ nam: 2028, quy: 1 }, b.quanTri.nguoi);
      await b.datKy(ky.id, 'DANG_MO');
      for (const [i, id] of dv.slice(0, 2).entries()) await datBaoCao(b.bo, ky.id, id, 'DA_XAC_NHAN', { so: muoiHaiSo((_, j) => (i === 0 ? [16, 100][j] ?? 1 : 0)) });
      datNgayNghiepVu('2028-04-05');
      const s = await soLieu(k, { kyId: ky.id, chiTieu: 'S01' });
      expect([s.ky?.ten, s.noiDung!.cauSoSanh]).toEqual(['Quý I/2028', 'Tăng 8 so với quý IV/2027, tăng gấp 2 lần']);
      expect((await soLieu(k, { kyId: ky.id, chiTieu: 'S02' })).noiDung!.cauSoSanh).toBe('Không đổi so với quý IV/2027');
      // Biểu đồ của năm 2028 chỉ có cột quý I; "từ đầu năm" là của năm 2028, không lẫn số năm 2027.
      const nd = s.noiDung!;
      expect(nd.cotQuy.map((c) => [c.ten, c.so.giaTri])).toEqual([['Quý I/2028', 16], ['Quý II/2028', null], ['Quý III/2028', null], ['Quý IV/2028', null]]);
      expect([nd.caNam.nam, nd.caNam.toanTinh.giaTri]).toEqual([2028, 16]);
    });
  });
});

// Dùng để chắc bộ K của tệp này đúng như tệp helper mô tả (tránh phép thử rỗng khi ai đó đổi bộ K).
it('bộ K: 14 đơn vị, quý I có 8 báo cáo đã xác nhận', () => {
  expect(Object.values(BAO_CAO_K[1]).filter((x) => x.trangThai === 'DA_XAC_NHAN')).toHaveLength(8);
  expect(Object.keys(DON_VI_K)).toHaveLength(14);
});
