// Đợt 6, phần 1 (ARCHITECTURE.md mục 21.7, 21.11 điểm 6): phục hồi từ bản sao lưu.
//
// Điều phải giữ:
//   1. Nghiệm thu: có dữ liệu kèm tệp PDF, sao lưu, rồi sửa, thêm, làm hỏng, xóa tệp; phục hồi xong thì mọi bảng (trừ phiên
//      đăng nhập bị xóa hết, nhật ký thêm đúng một dòng) và mọi tệp CSDL trỏ tới giống hệt lúc sao lưu; CSDL cũ còn
//      nguyên dưới tên mới.
//   2. Bản sai mã kiểm, hỏng bên trong, tên lạ ("..", đường dẫn tuyệt đối, liên kết), bản của phần mềm mới hơn: từ chối,
//      dữ liệu đang có không đổi một byte.
//   3. Máy chủ đang chạy thì từ chối; khóa của tiến trình đã chết không cản.
//   4. Sau phục hồi mọi phiên đăng nhập cũ hết dùng được.
//   5. Trả lời sai ở các câu hỏi của lệnh thì không đổi gì.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import Database from 'better-sqlite3';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { taoDb } from '@/models/db';
import { taoPhucHoiService } from '@/services/phuc-hoi-service';
import { motMinh } from '@/services/sao-luu-service';
import { doi, idNhiemVu, khaiVaGui, pdfMau, taiTep } from './helpers/dot-2';
import { datNgayNghiepVu, luuBaoCao } from './helpers/dot-3';
import { NGAY_K, dungBoK } from './helpers/dot-5';
import type { BoK } from './helpers/dot-5';
import { NGUONG_GOC_6, bam, batMayChuCon, chayTep, chupCsdl, congTrong, docDonViSua, goiSuaDonVi, goiSuaNguong, moiTruongCon, thanSuaDonVi, themO, themViec, thuMucMoi } from './helpers/dot-6';
import type { KetQuaLenh } from './helpers/dot-6';
import { Khach } from './helpers/khach';
import { dungUngDung } from './helpers/ung-dung';

const CAU_TEN_SAI = 'Tên bản sao lưu chưa đúng. Chỉ nhận tên có trong danh sách, ví dụ nq04-20261230-010000.db.';
const CAU_KHONG_CO = 'Không có bản sao lưu này trong thư mục sao lưu.';
const CAU_THIEU_TIN = 'Bản sao lưu này thiếu tệp thông tin .json đi kèm hoặc tệp đó bị hỏng nên không kiểm được. Chọn bản khác.';
const CAU_SAI_BAM = 'Bản sao lưu này đã bị hỏng hoặc bị sửa (mã kiểm không khớp). Chọn bản khác.';
const CAU_HONG = 'Bản sao lưu này bị hỏng bên trong, không mở được. Chọn bản khác.';
const CAU_MOI_HON = 'Bản sao lưu này thuộc phiên bản phần mềm mới hơn bản đang cài. Cài đúng bản phần mềm mới rồi phục hồi.';
const CAU_DANG_CHAY = 'Hệ thống đang chạy nên chưa phục hồi được. Đóng cửa sổ chay.bat rồi chạy lại. Đã đóng mà vẫn thấy câu này thì khởi động lại máy tính (Restart) rồi làm lại.';
const CAU_LUOT_KHAC = 'Đang có một lượt sao lưu hoặc phục hồi khác chạy. Chờ xong rồi thử lại.';

/** Mọi tệp cạnh tệp CSDL mang tên bắt đầu bằng tên tệp CSDL: tên → SHA-256. */
const tepQuanhHet = (tepCsdl: string): Record<string, string> =>
  Object.fromEntries(
    readdirSync(path.dirname(tepCsdl))
      .filter((t) => t.startsWith(path.basename(tepCsdl)))
      .sort()
      .map((t) => [t, bam(readFileSync(path.join(path.dirname(tepCsdl), t)))]),
  );
const BAM_RONG = bam(Buffer.alloc(0));
/**
 * Như trên, bỏ hai tệp phụ mà SQLite tự tạo khi MỞ ĐỌC một CSDL ở chế độ WAL: tệp `-shm` (bảng tra, không phải dữ liệu) và
 * tệp `-wal` RỖNG. Lệnh phục hồi mở CSDL đang có ở chế độ chỉ đọc để in bảng so sánh nên hai tệp này xuất hiện cả khi lệnh
 * từ chối; tệp `-wal` có nội dung thì vẫn được so.
 */
const tepQuanhCsdl = (tepCsdl: string): Record<string, string> =>
  Object.fromEntries(Object.entries(tepQuanhHet(tepCsdl)).filter(([t, ma]) => !t.endsWith('.db-shm') && !(t.endsWith('.db-wal') && ma === BAM_RONG)));
/** Mọi tệp dưới một thư mục: đường dẫn tương đối → SHA-256. */
const tepDuoi = (goc: string): Record<string, string> =>
  Object.fromEntries(
    (existsSync(goc) ? (readdirSync(goc, { recursive: true }) as string[]) : [])
      .filter((t) => statSync(path.join(goc, t)).isFile())
      .sort()
      .map((t) => [t.split(path.sep).join('/'), bam(readFileSync(path.join(goc, t)))]),
  );
const loiCua = async (viec: Promise<unknown>): Promise<[string, string]> => {
  try {
    await viec;
    return ['KHONG_LOI', ''];
  } catch (e) {
    return [String((e as { code?: unknown }).code), String((e as Error).message)];
  }
};
const sachSe = (r: KetQuaLenh, ...cam: string[]): void => {
  const manHinh = r.ra + r.loi;
  for (const c of cam) expect(manHinh).not.toContain(c);
  expect(manHinh).not.toMatch(/[\\/](tmp|home|root|Users|var)[\\/]|node:internal|\bat \S+ \(|SQLITE_|prisma/i);
};

const canDon: string[] = [];
afterAll(() => {
  for (const t of canDon) rmSync(t, { recursive: true, force: true });
});

describe('Nghiệm thu: sao lưu, làm hỏng dữ liệu, phục hồi bằng đúng lệnh thật (tiến trình con)', () => {
  let b: BoK;
  let khoTep: string;
  let goc: string;
  let tepCsdl: string;
  let ten: string;
  let cong: number;
  let lucSaoLuu: Record<string, unknown[]>;
  let truocPhucHoi: Record<string, unknown[]>;
  let quanhTruoc: Record<string, string>;
  let tepA: { maLuu: string; bam: string };
  let tepB: { maLuu: string; bam: string };
  let tepC: { maLuu: string; bam: string };
  let phienCu: string;
  let ket: KetQuaLenh;
  const trongKho = (maLuu: string): string => path.join(khoTep, maLuu.slice(0, 2), `${maLuu}.pdf`);
  const moiTruong = (): NodeJS.ProcessEnv => moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: goc }, { PORT: String(cong) });

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-ph');
    goc = thuMucMoi('sl-ph');
    canDon.push(khoTep, goc);
    cong = await congTrong();
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc } });
    tepCsdl = b.bo.csdl.tep;
    datNgayNghiepVu(NGAY_K);
    const idChung01 = await idNhiemVu(b.bo.db, 'CHUNG-01');
    await khaiVaGui(b.dv.K1.tk!.k, idChung01, '2027-07-01', 'Lý do chậm (mẫu).');
    doi(await taiTep(b.dv.K2.tk!.k, idChung01, pdfMau('tệp B')), 201);
    const hai = await b.bo.db.tep.findMany({ orderBy: { id: 'asc' } });
    expect(hai).toHaveLength(2);
    tepA = hai[0]!;
    tepB = hai[1]!;
    phienCu = b.quanTri.k.token!;

    // ---- Thời điểm sao lưu ----
    lucSaoLuu = chupCsdl(tepCsdl);
    ten = (await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ten;

    // ---- Sau đó: sửa, thêm, làm hỏng, xóa ----
    doi(await luuBaoCao(b.dv.K3.tk!.k, b.ky.quy[2], { so: { S01: 4321 } }));
    await themO(b.quanTri.k, b.ky.quy[2], { ma: 'S13' });
    await themViec(b.bo, b.quanTri.k, 'CHUNG', { chuKy: 'MOI_QUY' });
    const d = await docDonViSua(b.quanTri.k, b.dv.K5.id);
    doi(await goiSuaDonVi(b.quanTri.k, d.id, thanSuaDonVi(d, { ten: 'Xã Mẫu K5 Sau Sao Lưu' })));
    doi(await goiSuaNguong(b.quanTri.k, { dangCo: NGUONG_GOC_6, nguong: { ...NGUONG_GOC_6, tangGiam: { boiSo: 9, giaTriToiThieu: 10 } } }));
    doi(await taiTep(b.dv.S1.tk!.k, idChung01, pdfMau('tệp C, tải lên sau khi sao lưu')), 201);
    tepC = await b.bo.db.tep.findFirstOrThrow({ orderBy: { id: 'desc' } });
    // Tệp A trong kho bị ghi đè rác (cùng cỡ), tệp B bị xóa khỏi ổ đĩa.
    writeFileSync(trongKho(tepA.maLuu), Buffer.alloc(statSync(trongKho(tepA.maLuu)).size, 0x41));
    rmSync(trongKho(tepB.maLuu));

    // ---- Tắt hệ thống rồi phục hồi bằng lệnh thật ----
    truocPhucHoi = chupCsdl(tepCsdl);
    await b.bo.dong();
    quanhTruoc = tepQuanhCsdl(tepCsdl);
    ket = chayTep('scripts/phuc-hoi.ts', moiTruong(), 'PHUC HOI\n', [ten]);
  }, 180_000);

  it('lệnh thoát mã 0, in bảng so sánh, câu "ĐÃ PHỤC HỒI", "Mọi người phải đăng nhập lại"; không in đường dẫn', () => {
    expect(ket.ma, ket.ra + ket.loi).toBe(0);
    expect(ket.ra).toContain('BẢN SẮP PHỤC HỒI');
    expect(ket.ra).toContain('DỮ LIỆU HIỆN CÓ');
    expect(ket.ra).toContain('CHÚ Ý: mọi số liệu nhập sau thời điểm của bản sao lưu sẽ không còn trong hệ thống.');
    expect(ket.ra).toMatch(/ĐÃ PHỤC HỒI bản chụp lúc \d{2}\/\d{2}\/\d{4} \d{2}:\d{2} \(nq04-\d{8}-\d{6}\.db\)\./);
    expect(ket.ra).toContain('Tệp PDF chép lại vào kho: 2');
    expect(ket.ra).toContain('Tệp PDF còn thiếu: 0');
    expect(ket.ra).toContain('Mọi người phải đăng nhập lại.');
    sachSe(ket, goc, khoTep, path.dirname(tepCsdl));
  });

  it('mọi bảng giống hệt lúc sao lưu; riêng phiên đăng nhập bị xóa hết và nhật ký thêm đúng một dòng "phục hồi"', () => {
    const sau = chupCsdl(tepCsdl);
    expect(Object.keys(sau).sort()).toEqual(Object.keys(lucSaoLuu).sort());
    expect((lucSaoLuu.phien_dang_nhap ?? []).length).toBeGreaterThan(3);
    expect(sau.phien_dang_nhap).toEqual([]);
    for (const bang of Object.keys(lucSaoLuu)) {
      if (bang === 'phien_dang_nhap' || bang === 'nhat_ky') continue;
      expect(sau[bang], bang).toEqual(lucSaoLuu[bang]);
    }
    expect(sau.nhat_ky!.slice(0, -1)).toEqual(lucSaoLuu.nhat_ky);
    const dong = sau.nhat_ky!.at(-1) as { hanhDong: string; doiTuong: string; taiKhoanId: unknown; tenDangNhap: unknown; chiTiet: string; thoiDiem: string };
    expect(dong).toMatchObject({ hanhDong: 'sao_luu.phuc_hoi', doiTuong: `sao_luu:${ten}`, taiKhoanId: null, tenDangNhap: null });
    expect(JSON.parse(dong.chiTiet)).toMatchObject({ nguon: 'may_chu', soTepThieu: 0, soTepDaThem: 2, soPhienThuHoi: lucSaoLuu.phien_dang_nhap!.length });
    expect(dong.chiTiet).not.toMatch(/[\\/](tmp|home|root)[\\/]/);
    // Những gì làm sau khi sao lưu không còn: số 4321, ô S13, việc CHUNG-11, tên mới của đơn vị, ngưỡng 9, dòng tệp C.
    expect(JSON.stringify(sau)).not.toMatch(/4321n|"S13"|CHUNG-11|Sau Sao Lưu/);
    expect(JSON.stringify(truocPhucHoi)).toMatch(/4321n/);
  });

  it('mọi tệp CSDL trỏ tới có trong kho đúng từng byte: tệp bị ghi đè rác được thay bằng bản đúng (bản rác được để sang bên, không xóa), tệp bị xóa được chép lại', () => {
    for (const t of [tepA, tepB]) expect(bam(readFileSync(trongKho(t.maLuu))), t.maLuu).toBe(t.bam);
    const cungThuMuc = readdirSync(path.dirname(trongKho(tepA.maLuu)));
    const sangBen = cungThuMuc.filter((x) => x.startsWith(`${tepA.maLuu}.pdf.`));
    expect(sangBen).toHaveLength(1);
    expect(readFileSync(path.join(path.dirname(trongKho(tepA.maLuu)), sangBen[0]!)).every((x) => x === 0x41)).toBe(true);
    // Tệp C (tải lên sau khi sao lưu) không còn dòng nào trỏ tới; lệnh phục hồi không xóa tệp trong kho.
    expect(existsSync(trongKho(tepC.maLuu))).toBe(true);
  });

  it('CSDL cũ còn nguyên từng byte dưới tên mới, cạnh CSDL mới; lệnh in tên cũ và tên mới (không in đường dẫn); không sót tệp tạm', () => {
    const quanhSau = tepQuanhHet(tepCsdl);
    const tenDb = path.basename(tepCsdl);
    const doiTen = Object.keys(quanhSau).filter((t) => /\.truoc-phuc-hoi-\d{8}-\d{6}$/.test(t));
    expect(Object.keys(quanhTruoc)).toEqual([tenDb]);
    for (const [cu, ma] of Object.entries(quanhTruoc)) {
      const moi = doiTen.find((t) => t.startsWith(`${cu}.truoc-phuc-hoi-`))!;
      expect(quanhSau[moi], cu).toBe(ma);
      expect(ket.ra).toContain(`${cu}  thành  ${moi}`);
    }
    // Ngoài tệp CSDL, chỉ hai tệp phụ của SQLite (sinh ra lúc lệnh mở đọc CSDL cũ) được đổi tên theo; tệp -wal đó rỗng.
    const phu = doiTen.filter((t) => !t.startsWith(`${tenDb}.truoc-phuc-hoi-`));
    expect(phu.map((t) => t.slice(tenDb.length).replace(/\.truoc-phuc-hoi-.*$/, '')).sort()).toEqual(['-shm', '-wal']);
    expect(quanhSau[phu.find((t) => t.includes('.db-wal.'))!]).toBe(BAM_RONG);
    expect(new Set(doiTen.map((t) => t.replace(/^.*\.truoc-phuc-hoi-/, ''))).size).toBe(1);
    expect(Object.keys(quanhSau).filter((t) => /\.tam/.test(t))).toEqual([]);
    expect(Object.keys(quanhSau).filter((t) => !/\.db-(wal|shm)$/.test(t)).sort()).toEqual([tenDb, ...doiTen].sort());
    // Mở bản cũ dưới tên mới: đúng là dữ liệu ngay trước khi phục hồi.
    const cu = chupCsdl(path.join(path.dirname(tepCsdl), doiTen.find((t) => t.startsWith(`${tenDb}.truoc-phuc-hoi-`))!));
    expect(cu).toEqual(truocPhucHoi);
    // Bản sao lưu không bị đụng tới: phục hồi lại lần nữa vẫn được.
    expect(bam(readFileSync(path.join(goc, 'csdl', ten)))).toBe((JSON.parse(readFileSync(path.join(goc, 'csdl', ten.replace(/\.db$/, '.json')), 'utf8')) as { bam: string }).bam);
  });

  it('mở lại hệ thống trên CSDL đã phục hồi: phiên đăng nhập cũ không còn dùng được, đăng nhập lại bằng mật khẩu cũ thì được; dữ liệu là của lúc sao lưu', async () => {
    const db = await taoDb(`file:${tepCsdl}`);
    const bo = await dungUngDung({
      csdl: { db, url: `file:${tepCsdl}`, tep: tepCsdl, dong: () => db.$disconnect(), docTho: () => readFileSync(tepCsdl) },
      env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc },
    });
    try {
      const k = new Khach(bo.app);
      expect((await k.goi('GET', '/api/auth/me', { cookie: phienCu })).status).toBe(401);
      expect((await k.goi('GET', '/api/quan-tri/sao-luu', { cookie: phienCu })).status).toBe(401);
      expect((await k.dangNhap('quantri', b.quanTri.matKhau)).status).toBe(200);
      const nk = (await k.get('/api/quan-tri/nhat-ky?hanhDong=sao_luu.phuc_hoi')).body as { data: { items?: unknown[] } | unknown[] };
      expect(JSON.stringify(nk)).toContain(`sao_luu:${ten}`);
      expect((await db.donVi.findUniqueOrThrow({ where: { id: b.dv.K5.id } })).ten).toBe('Xã Mẫu K5');
      // Tệp A tải về được qua hệ thống, đúng nội dung gốc.
      const td = new Khach(bo.app);
      expect((await td.dangNhap(b.thamDinh.tenDangNhap, b.thamDinh.matKhau)).status).toBe(200);
      const tepIdA = (await db.tep.findFirstOrThrow({ where: { maLuu: tepA.maLuu } })).id;
      const tai = await td.get(`/api/tep/${tepIdA}`, { nhiPhan: true });
      expect([tai.status, bam(tai.body as Buffer)]).toEqual([200, tepA.bam]);
    } finally {
      await bo.dong();
    }
  });

  it('phục hồi lần hai từ cùng bản: vẫn được, CSDL trước đó lại được giữ dưới một tên mới khác, không tệp PDF nào phải chép lại', () => {
    const r = chayTep('scripts/phuc-hoi.ts', moiTruong(), 'PHUC HOI\n', [ten]);
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(r.ra).toContain('Tệp PDF chép lại vào kho: 0');
    // Chỉ đếm đúng tệp CSDL cũ (test ở trên đã mở một bản cũ để đọc nên cạnh nó có thêm tệp phụ của SQLite).
    const doiTen = Object.keys(tepQuanhHet(tepCsdl)).filter((t) => t.startsWith(`${path.basename(tepCsdl)}.truoc-phuc-hoi-`) && /-\d{8}-\d{6}$/.test(t));
    expect(doiTen).toHaveLength(2);
    const sau = chupCsdl(tepCsdl);
    expect(sau.nhat_ky!.length).toBe(lucSaoLuu.nhat_ky!.length + 1);
  });
});

describe('Bản sao lưu bị sửa, hỏng, tên lạ, của phần mềm mới hơn: từ chối, dữ liệu đang có không đổi một byte', () => {
  let b: BoK;
  let khoTep: string;
  let goc: string;
  let tepCsdl: string;
  let ten: string;
  let cong: number;
  let quanh: Record<string, string>;
  let kho: Record<string, string>;
  const dichVu = (thuMucSaoLuu = goc, congThu = cong) => taoPhucHoiService({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu, cong: congThu, may: '127.0.0.1' });
  const tepBan = (t = ten): string => path.join(goc, 'csdl', t);
  const tepTin = (t = ten): string => tepBan(t).replace(/\.db$/, '.json');
  /** Một bản mới mang tên hợp lệ khác, do test tự dựng từ `noiDung`; `tin` ghi đè các trường của tệp thông tin. */
  const dungBan = (tenMoi: string, noiDung: Buffer, tin: Record<string, unknown> = {}): void => {
    writeFileSync(tepBan(tenMoi), noiDung);
    const goc0 = JSON.parse(readFileSync(tepTin(), 'utf8')) as Record<string, unknown>;
    writeFileSync(tepTin(tenMoi), JSON.stringify({ ...goc0, ten: tenMoi, bam: bam(noiDung), kichThuoc: noiDung.length, ...tin }));
  };
  /** Cả hai lối vào đều từ chối đúng câu, và không gì quanh CSDL hay trong kho tệp bị đổi. */
  const tuChoi = async (tenBan: string, mong: [string, string], sv = dichVu()): Promise<void> => {
    const kt = await loiCua(sv.kiemTra(tenBan));
    expect(kt, `kiemTra ${JSON.stringify(tenBan)}`).toEqual(mong);
    const [ma, cau] = await loiCua(sv.thucHien(tenBan));
    expect(ma, `thucHien ${JSON.stringify(tenBan)}`).toBe(mong[0]);
    expect(cau, `thucHien ${JSON.stringify(tenBan)}`).toContain(mong[1]);
    expect(tepQuanhCsdl(tepCsdl), JSON.stringify(tenBan)).toEqual(quanh);
    expect(tepDuoi(khoTep), JSON.stringify(tenBan)).toEqual(kho);
  };

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-tc');
    goc = thuMucMoi('sl-tc');
    canDon.push(khoTep, goc);
    cong = await congTrong();
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc } });
    tepCsdl = b.bo.csdl.tep;
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
    ten = (await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ten;
    doi(await luuBaoCao(b.dv.K3.tk!.k, b.ky.quy[2], { so: { S01: 4321 } }));
    await b.bo.dong();
    quanh = tepQuanhCsdl(tepCsdl);
    kho = tepDuoi(khoTep);
  });

  it('bản tốt: kiemTra trả tóm tắt đúng và không đổi gì', async () => {
    const tt = await dichVu().kiemTra(ten);
    expect(tt).toMatchObject({ ban: { ten, lyDo: 'lenh', soTep: 1 }, hienCo: { co: true, docDuoc: true, soTep: 1 }, migrationConThieu: [], soTepSeThieu: 0 });
    expect(tepQuanhCsdl(tepCsdl)).toEqual(quanh);
    expect(tepDuoi(khoTep)).toEqual(kho);
  });

  it('tên lạ: "..", đường dẫn tương đối và tuyệt đối, tên có dấu gạch chéo, ký tự NUL, ngày không có thật, chữ hoa, khoảng trắng: "tên chưa đúng"; tên đúng mẫu mà không có: 404', async () => {
    const LA = [
      '', '.', '..', '../csdl/' + ten, `../../${path.basename(tepCsdl)}`, tepBan(), `/etc/passwd`, `csdl/${ten}`, `${ten}/../${ten}`, `./${ten}`, `${ten}\u0000`, `${ten}\u0000.txt`,
      ` ${ten}`, `${ten} `, ten.toUpperCase(), ten.replace('.db', '.json'), ten.replace('.db', '.db.bak'), ten.replace('.db', ''), encodeURIComponent(`../${ten}`), 'nq04-20261330-010000.db',
      'nq04-20260230-010000.db', 'nq04-20261230-250000.db', 'nq04-2026123-010000.db', `C:\\sao-luu\\${ten}`, `..\\${ten}`, 'khoa-luot.db', '*', 'nq04-????????-??????.db',
    ];
    for (const la of LA) await tuChoi(la, ['INVALID_STATE', CAU_TEN_SAI]);
    await tuChoi('nq04-20200101-010000.db', ['NOT_FOUND', CAU_KHONG_CO]);
    for (const la of [null, undefined, 5, {}, [ten]] as unknown as string[]) expect((await loiCua(dichVu().thucHien(la)))[0]).not.toBe('KHONG_LOI');
    expect(tepQuanhCsdl(tepCsdl)).toEqual(quanh);
  });

  it('tên đúng mẫu nhưng là liên kết tới một bản tốt, là thư mục, hoặc thư mục csdl là liên kết: từ chối', async () => {
    const noiKhac = thuMucMoi('ban-noi-khac');
    copyFileSync(tepBan(), path.join(noiKhac, 'ban.db'));
    const lk = 'nq04-20200102-010000.db';
    symlinkSync(path.join(noiKhac, 'ban.db'), tepBan(lk));
    writeFileSync(tepTin(lk), JSON.stringify({ ...(JSON.parse(readFileSync(tepTin(), 'utf8')) as object), ten: lk }));
    await tuChoi(lk, ['INVALID_STATE', CAU_TEN_SAI]);
    const tm = 'nq04-20200103-010000.db';
    mkdirSync(tepBan(tm));
    await tuChoi(tm, ['INVALID_STATE', CAU_TEN_SAI]);
    // Tệp thông tin là liên kết tới tệp thông tin của bản tốt.
    const tinLk = 'nq04-20200104-010000.db';
    copyFileSync(tepBan(), tepBan(tinLk));
    const tinThat = path.join(noiKhac, 'tin.json');
    writeFileSync(tinThat, JSON.stringify({ ...(JSON.parse(readFileSync(tepTin(), 'utf8')) as object), ten: tinLk }));
    symlinkSync(tinThat, tepTin(tinLk));
    await tuChoi(tinLk, ['INVALID_STATE', CAU_THIEU_TIN]);
    // Cả thư mục csdl là liên kết tới thư mục có bản tốt.
    const gocLk = thuMucMoi('sl-lk');
    symlinkSync(path.join(goc, 'csdl'), path.join(gocLk, 'csdl'), 'dir');
    await tuChoi(ten, ['INVALID_STATE', CAU_TEN_SAI], dichVu(gocLk));
    for (const t of [lk, tm, tinLk]) {
      rmSync(tepBan(t), { recursive: true, force: true });
      rmSync(tepTin(t), { force: true });
    }
  });

  it('sai mã kiểm: đổi một byte, thêm một byte, cắt cụt, sửa mã kiểm hoặc cỡ trong tệp thông tin: "mã kiểm không khớp"', async () => {
    const goc0 = readFileSync(tepBan());
    const tin0 = JSON.parse(readFileSync(tepTin(), 'utf8')) as Record<string, unknown>;
    const T = 'nq04-20200105-010000.db';
    const bien: [string, Buffer, Record<string, unknown>][] = [
      ['đổi một byte', Buffer.from(goc0).fill(goc0[5000]! ^ 0xff, 5000, 5001), { bam: tin0.bam }],
      ['thêm một byte', Buffer.concat([goc0, Buffer.from([0])]), { bam: tin0.bam, kichThuoc: goc0.length }],
      ['thêm một byte, cỡ khai đúng', Buffer.concat([goc0, Buffer.from([0])]), { bam: tin0.bam }],
      ['cắt cụt', goc0.subarray(0, goc0.length - 4096), { bam: tin0.bam }],
      ['mã kiểm khác', goc0, { bam: 'a'.repeat(64) }],
      ['cỡ khác', goc0, { kichThuoc: goc0.length + 1 }],
    ];
    for (const [nhan, noiDung, tin] of bien) {
      dungBan(T, noiDung, tin);
      await tuChoi(T, ['INVALID_STATE', CAU_SAI_BAM]).catch((e: unknown) => {
        throw new Error(`${nhan}: ${String((e as Error).message)}`);
      });
    }
    rmSync(tepBan(T));
    rmSync(tepTin(T));
  });

  it('thiếu tệp thông tin, tệp thông tin hỏng, rỗng, của bản khác, thiếu trường, quá lớn: "thiếu tệp thông tin"', async () => {
    const T = 'nq04-20200106-010000.db';
    const goc0 = readFileSync(tepBan());
    const tin0 = JSON.parse(readFileSync(tepTin(), 'utf8')) as Record<string, unknown>;
    writeFileSync(tepBan(T), goc0);
    await tuChoi(T, ['INVALID_STATE', CAU_THIEU_TIN]);
    const { bam: _b, ...thieuBam } = tin0;
    for (const hong of ['', '{', 'null', '[]', JSON.stringify({ ...tin0 }), JSON.stringify({ ...thieuBam, ten: T }), JSON.stringify({ ...tin0, ten: T, lyDo: 'khac' }), JSON.stringify({ ...tin0, ten: T, luc: 'hôm qua' }), JSON.stringify({ ...tin0, ten: T, kichThuoc: -1 })]) {
      writeFileSync(tepTin(T), hong);
      await tuChoi(T, ['INVALID_STATE', CAU_THIEU_TIN]);
    }
    rmSync(tepBan(T));
    rmSync(tepTin(T));
  });

  it('hỏng bên trong dù mã kiểm khớp: tệp rác, tệp văn bản, CSDL SQLite không có bảng tài khoản, CSDL bị ghi đè rác giữa tệp: "hỏng bên trong"', async () => {
    const T = 'nq04-20200107-010000.db';
    const goc0 = readFileSync(tepBan());
    const khac = path.join(thuMucMoi('csdl-khac'), 'khac.db');
    const d = new Database(khac);
    d.exec('CREATE TABLE ghi_chu (id INTEGER PRIMARY KEY, chu TEXT); INSERT INTO ghi_chu (chu) VALUES (\'x\')');
    d.close();
    const rac = Buffer.from(goc0);
    rac.fill(0x5a, 4096 * 2, 4096 * 12);
    for (const [nhan, noiDung] of [
      ['rác', Buffer.alloc(8192, 0x7f)],
      ['văn bản', Buffer.from('đây không phải cơ sở dữ liệu\n'.repeat(200))],
      ['SQLite khác', readFileSync(khac)],
      ['rác giữa tệp', rac],
    ] as const) {
      dungBan(T, noiDung);
      await tuChoi(T, ['INVALID_STATE', CAU_HONG]).catch((e: unknown) => {
        throw new Error(`${nhan}: ${String((e as Error).message)}`);
      });
    }
    rmSync(tepBan(T));
    rmSync(tepTin(T));
  });

  it('bản của phần mềm mới hơn (có migration mà bản đang cài không biết): từ chối với câu nói rõ việc cần làm', async () => {
    const T = 'nq04-20200108-010000.db';
    const tam = path.join(thuMucMoi('ban-moi-hon'), 'moi.db');
    copyFileSync(tepBan(), tam);
    const d = new Database(tam);
    d.prepare('INSERT INTO _prisma_migrations (id, checksum, finished_at, migration_name, logs, rolled_back_at, started_at, applied_steps_count) VALUES (?, ?, ?, ?, NULL, NULL, ?, 1)').run('thu-moi-hon', 'x'.repeat(64), Date.now(), '20991231000000_dot_99', Date.now());
    d.close();
    dungBan(T, readFileSync(tam));
    await tuChoi(T, ['INVALID_STATE', CAU_MOI_HON]);
    rmSync(tepBan(T));
    rmSync(tepTin(T));
  });

  it('máy chủ đang chạy: có tệp khóa của một tiến trình còn sống, hoặc cổng đang có chương trình nghe: từ chối; khóa của tiến trình đã chết, khóa hỏng, khóa ghi trước lần bật máy: không cản', async () => {
    const khoa = `${tepCsdl}.dang-chay`;
    const ghiKhoa = (noiDung: unknown): void => writeFileSync(khoa, typeof noiDung === 'string' ? noiDung : JSON.stringify(noiDung));
    try {
      ghiKhoa({ maTienTrinh: process.pid, cong: 1, luc: new Date().toISOString() });
      expect(await loiCua(dichVu().kiemTra(ten))).toEqual(['INVALID_STATE', CAU_DANG_CHAY]);
      const [ma, cau] = await loiCua(dichVu().thucHien(ten));
      expect([ma, cau.includes(CAU_DANG_CHAY)]).toEqual(['INVALID_STATE', true]);
      const coKhoa = { ...quanh, [path.basename(khoa)]: bam(readFileSync(khoa)) };
      expect(tepQuanhCsdl(tepCsdl)).toEqual(coKhoa);

      // Tiến trình đã chết: lấy mã của một tiến trình con vừa thoát.
      const con = chayTep('tests/helpers/khong-co-tep-nay.ts', moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: goc }));
      expect(con.ma).not.toBeNull();
      let maChet = 4_000_000;
      for (; maChet > 3_999_000; maChet--) {
        try {
          process.kill(maChet, 0);
        } catch (e) {
          if ((e as { code?: string }).code === 'ESRCH') break;
        }
      }
      for (const khongCan of [{ maTienTrinh: maChet, cong: 1, luc: new Date().toISOString() }, '{"maTienTrinh":', '', 'null', { maTienTrinh: process.pid, cong: 1, luc: '2000-01-01T00:00:00.000Z' }, { maTienTrinh: -1, cong: 1, luc: new Date().toISOString() }, { maTienTrinh: 'x' }]) {
        ghiKhoa(khongCan);
        expect((await dichVu().kiemTra(ten)).ban.ten, JSON.stringify(khongCan)).toBe(ten);
      }
    } finally {
      rmSync(khoa, { force: true });
    }
    // Cổng đang có chương trình nghe (không có tệp khóa).
    const may = net.createServer();
    const congBan = await new Promise<number>((xong) => may.listen(0, '127.0.0.1', () => xong((may.address() as net.AddressInfo).port)));
    try {
      const cau = `Cổng ${congBan} đang có chương trình chạy, có thể là hệ thống này. Đóng cửa sổ chay.bat rồi chạy lại.`;
      await tuChoi(ten, ['INVALID_STATE', cau], dichVu(goc, congBan));
    } finally {
      await new Promise((xong) => may.close(xong));
    }
  });

  it('đang có lượt sao lưu hoặc phục hồi khác giữ thư mục sao lưu: từ chối, không đổi gì', async () => {
    await motMinh(goc, async () => {
      const [ma, cau] = await loiCua(dichVu().thucHien(ten));
      expect([ma, cau.includes(CAU_LUOT_KHAC)]).toEqual(['INVALID_STATE', true]);
    });
    expect(tepQuanhCsdl(tepCsdl)).toEqual(quanh);
    expect(tepDuoi(khoTep)).toEqual(kho);
  });

  it('máy chủ thật đang chạy trên CSDL này: lệnh phục hồi từ chối, không đổi gì; tắt máy chủ đúng cách thì tệp khóa được gỡ', async () => {
    const mt = moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: goc });
    const may = await batMayChuCon(mt);
    try {
      expect(may.daLen, may.ra() + may.loi()).toBe(true);
      expect(existsSync(`${tepCsdl}.dang-chay`)).toBe(true);
      // Cấu hình cổng của lệnh khác cổng máy chủ đang nghe: tệp khóa vẫn cản.
      for (const congLenh of [may.cong, cong]) {
        const r = chayTep('scripts/phuc-hoi.ts', { ...mt, PORT: String(congLenh) }, 'PHUC HOI\n', [ten]);
        expect(r.ma, String(congLenh)).not.toBe(0);
        expect(r.ra + r.loi).toContain(CAU_DANG_CHAY);
        sachSe(r, goc, khoTep);
      }
      expect(Object.keys(tepQuanhHet(tepCsdl)).filter((t) => /truoc-phuc-hoi|\.tam/.test(t))).toEqual([]);
      const d = new Database(tepCsdl, { readonly: true });
      expect(d.prepare("SELECT COUNT(*) FROM so_lieu WHERE giaTri = 4321").pluck().get()).toBe(1);
      d.close();
    } finally {
      expect(await may.tat()).toBe(0);
    }
    expect(existsSync(`${tepCsdl}.dang-chay`)).toBe(false);
    // Máy chủ đã chạy trên CSDL này nên tệp quanh nó có thể đổi (WAL); chụp lại làm mốc cho các test sau.
    quanh = tepQuanhCsdl(tepCsdl);
  }, 120_000);
});

describe('Các câu hỏi của lệnh phục hồi: trả lời sai thì không đổi gì', () => {
  let b: BoK;
  let khoTep: string;
  let goc: string;
  let tepCsdl: string;
  let ten: string;
  let cong: number;
  let quanh: Record<string, string>;
  let kho: Record<string, string>;
  const chay = (vao: string, thamSo: string[] = [], them: Record<string, string> = {}): KetQuaLenh =>
    chayTep('scripts/phuc-hoi.ts', moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: goc }, { PORT: String(cong), ...them }), vao, thamSo);
  const khongDoi = (r: KetQuaLenh, cau: string): void => {
    expect(r.ma, r.ra + r.loi).toBe(1);
    expect(r.ra + r.loi).toContain(cau);
    expect(r.ra + r.loi).not.toContain('ĐÃ PHỤC HỒI');
    expect(tepQuanhCsdl(tepCsdl)).toEqual(quanh);
    expect(tepDuoi(khoTep)).toEqual(kho);
    sachSe(r, goc, khoTep, path.dirname(tepCsdl));
  };

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-h');
    goc = thuMucMoi('sl-h');
    canDon.push(khoTep, goc);
    cong = await congTrong();
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc } });
    tepCsdl = b.bo.csdl.tep;
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
    await b.bo.saoLuu.chup({ lyDo: 'quan_tri', nguoi: { taiKhoanId: b.quanTri.id, tenDangNhap: 'quantri', quyen: 'QUAN_TRI', donViId: null } as never });
    ten = (await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ten;
    doi(await luuBaoCao(b.dv.K3.tk!.k, b.ky.quy[2], { so: { S01: 4321 } }));
    await b.bo.dong();
    quanh = tepQuanhCsdl(tepCsdl);
    kho = tepDuoi(khoTep);
  });

  it('không nêu tên bản: in danh sách theo số thứ tự (giờ, cỡ, lý do bằng chữ), không in tên tệp hay đường dẫn; để trống hoặc hết đầu vào thì thôi', () => {
    for (const vao of ['', '\n', '   \n']) {
      const r = chay(vao);
      khongDoi(r, 'Đã thôi. Không thay đổi gì.');
      expect(r.ra).toContain('Các bản sao lưu đang có (mới nhất đứng đầu):');
      expect(r.ra).toMatch(/ {2} 1\. \d{2}\/\d{2}\/\d{4} \d{2}:\d{2} +[\d,.]+ (KB|MB) {3}\S/);
      expect(r.ra).toMatch(/ {2} 2\. /);
      expect(r.ra).not.toMatch(/nq04-\d{8}-\d{6}/);
    }
  });

  it('số thứ tự không có trong danh sách, không phải số: "Không có số này trong danh sách"', () => {
    for (const vao of ['0', '3', '99', '-1', '1.5', 'abc', '1; rm -rf', '１', '1 2', '9999999', ten]) khongDoi(chay(`${vao}\nPHUC HOI\n`), 'Không có số này trong danh sách. Không thay đổi gì.');
  });

  it('chọn đúng bản rồi gõ sai cụm xác nhận (chữ thường, có dấu, thừa chữ, để trống, hết đầu vào): "Không gõ đúng PHUC HOI. Không thay đổi gì."', () => {
    for (const sai of ['phuc hoi', 'Phuc Hoi', 'PHỤC HỒI', 'PHUC  HOI', 'PHUCHOI', 'PHUC HOI!', 'yes', 'y', 'co', '', 'PHUC', 'PHUC HOI PHUC HOI']) {
      khongDoi(chay(`1\n${sai}\n`), 'Không gõ đúng PHUC HOI. Không thay đổi gì.');
      khongDoi(chay(`${sai}\n`, [ten]), 'Không gõ đúng PHUC HOI. Không thay đổi gì.');
    }
    khongDoi(chay('1\n'), 'Không gõ đúng PHUC HOI. Không thay đổi gì.');
    khongDoi(chay('', [ten]), 'Không gõ đúng PHUC HOI. Không thay đổi gì.');
  }, 240_000);

  it('hai tên bản, tên sai, tên không có: báo rõ, không hỏi gì thêm, không đổi gì', () => {
    khongDoi(chay('PHUC HOI\n', [ten, ten]), 'Chỉ nhận một tên bản');
    khongDoi(chay('PHUC HOI\n', ['../x']), CAU_TEN_SAI);
    khongDoi(chay('PHUC HOI\n', [path.join(goc, 'csdl', ten)]), CAU_TEN_SAI);
    khongDoi(chay('PHUC HOI\n', ['nq04-20200101-010000.db']), CAU_KHONG_CO);
  });

  it('thư mục sao lưu chưa có bản nào: báo "Chưa có bản sao lưu nào", không tạo gì', () => {
    const rong = thuMucMoi('sl-rong');
    const r = chayTep('scripts/phuc-hoi.ts', moiTruongCon({ tepCsdl, thuMucTep: khoTep, thuMucSaoLuu: rong }, { PORT: String(cong) }), '1\nPHUC HOI\n');
    khongDoi(r, 'Chưa có bản sao lưu nào trong thư mục sao lưu. Không thay đổi gì.');
    expect(readdirSync(rong)).toEqual([]);
  });

  it('gõ đúng theo kiểu Windows (có ký tự BOM đầu dòng, xuống dòng CRLF, thừa khoảng trắng): chọn theo số thứ tự và phục hồi được', () => {
    const r = chay('\uFEFF1\r\n  PHUC HOI  \r\n');
    expect(r.ma, r.ra + r.loi).toBe(0);
    expect(r.ra).toContain('ĐÃ PHỤC HỒI');
    const d = new Database(tepCsdl, { readonly: true });
    try {
      expect(d.prepare('SELECT COUNT(*) FROM so_lieu WHERE giaTri = 4321').pluck().get()).toBe(0);
      expect(d.prepare("SELECT COUNT(*) FROM nhat_ky WHERE hanhDong = 'sao_luu.phuc_hoi'").pluck().get()).toBe(1);
      expect(d.prepare('SELECT COUNT(*) FROM phien_dang_nhap').pluck().get()).toBe(0);
    } finally {
      d.close();
    }
  });
});

describe('CSDL đang có còn tệp -wal có nội dung (máy chủ bị tắt đột ngột) và còn tệp tạm của một lượt phục hồi dở', () => {
  let b: BoK;
  let khoTep: string;
  let goc: string;
  let ten: string;
  let lucSaoLuu: Record<string, unknown[]>;
  let y: string;
  const TEN_TRONG_WAL = 'Xã Mẫu Chỉ Có Trong Tệp Wal';
  const tenK5 = (tep: string): unknown => {
    const d = new Database(tep, { readonly: true });
    try {
      return d.prepare('SELECT ten FROM don_vi WHERE id = ?').pluck().get(b.dv.K5.id);
    } finally {
      d.close();
    }
  };

  beforeAll(async () => {
    khoTep = thuMucMoi('tep-w');
    goc = thuMucMoi('sl-w');
    canDon.push(khoTep, goc);
    b = await dungBoK({ env: { THU_MUC_TEP: khoTep, THU_MUC_SAO_LUU: goc } });
    datNgayNghiepVu(NGAY_K);
    await khaiVaGui(b.dv.K1.tk!.k, await idNhiemVu(b.bo.db, 'CHUNG-01'), '2027-07-01', 'Lý do chậm (mẫu).');
    lucSaoLuu = chupCsdl(b.bo.csdl.tep);
    ten = (await b.bo.saoLuu.chup({ lyDo: 'lenh' })).ban.ten;
    doi(await luuBaoCao(b.dv.K3.tk!.k, b.ky.quy[2], { so: { S01: 4321 } }));
    await b.bo.dong();
    // Ghi một thay đổi mà CHƯA chép từ tệp -wal vào tệp chính, rồi chép cả hai tệp ra chỗ khác khi kết nối còn mở:
    // đúng tình trạng của thư mục dữ liệu khi máy chủ bị tắt đột ngột.
    const d = new Database(b.bo.csdl.tep);
    d.pragma('wal_autocheckpoint = 0');
    d.prepare('UPDATE don_vi SET ten = ? WHERE id = ?').run(TEN_TRONG_WAL, b.dv.K5.id);
    y = path.join(thuMucMoi('csdl-w'), 'nq04.db');
    copyFileSync(b.bo.csdl.tep, y);
    copyFileSync(`${b.bo.csdl.tep}-wal`, `${y}-wal`);
    d.close();
  });

  it('điều kiện của test: thay đổi cuối chỉ nằm trong tệp -wal; tệp chính đứng một mình thì chưa có', () => {
    expect(statSync(`${y}-wal`).size).toBeGreaterThan(0);
    const mot = path.join(thuMucMoi('csdl-w1'), 'mot.db');
    copyFileSync(y, mot);
    expect(tenK5(mot)).toBe('Xã Mẫu K5');
  });

  it('phục hồi: tệp chính và tệp -wal cũ được giữ nguyên từng byte dưới tên mới; đổi tên CẢ HAI về như cũ thì đọc lại được đủ dữ liệu, kể cả thay đổi cuối; CSDL mới đúng là bản sao lưu, không dính tệp -wal cũ', async () => {
    const truoc = { chinh: bam(readFileSync(y)), wal: bam(readFileSync(`${y}-wal`)) };
    const tamCu = `${y}.phuc-hoi-0123456789abcdef.tam`;
    writeFileSync(tamCu, 'tệp tạm của lượt dở');
    writeFileSync(`${tamCu}-journal`, 'x');
    const khongLienQuan = `${y}.phuc-hoi-ghi-chu.txt`;
    writeFileSync(khongLienQuan, 'tệp của người dùng');

    const sv = taoPhucHoiService({ tepCsdl: y, thuMucTep: khoTep, thuMucSaoLuu: goc, cong: await congTrong(), may: '127.0.0.1' });
    const tt = await sv.kiemTra(ten);
    expect(tt.hienCo).toMatchObject({ co: true, docDuoc: true, soDonVi: 14 });
    expect({ chinh: bam(readFileSync(y)), wal: bam(readFileSync(`${y}-wal`)) }).toEqual(truoc);
    const kq = await sv.thucHien(ten);

    const duoi = /\.truoc-phuc-hoi-\d{8}-\d{6}$/.exec(kq.tepCsdlDoiTen[0]!.moi)![0];
    expect(kq.tepCsdlDoiTen.map((t) => [t.cu, t.moi])).toEqual(expect.arrayContaining([['nq04.db', `nq04.db${duoi}`], ['nq04.db-wal', `nq04.db-wal${duoi}`]]));
    expect(JSON.stringify(kq)).not.toContain(path.dirname(y));
    expect({ chinh: bam(readFileSync(`${y}${duoi}`)), wal: bam(readFileSync(`${y}-wal${duoi}`)) }).toEqual(truoc);
    // Tệp tạm của lượt dở bị dọn, tệp không đúng mẫu tên thì không đụng.
    expect([existsSync(tamCu), existsSync(`${tamCu}-journal`), readFileSync(khongLienQuan, 'utf8')]).toEqual([false, false, 'tệp của người dùng']);

    // CSDL mới: đúng dữ liệu lúc sao lưu, không lẫn thay đổi nào của tệp -wal cũ.
    const sau = chupCsdl(y);
    for (const bang of Object.keys(lucSaoLuu)) {
      if (bang === 'phien_dang_nhap' || bang === 'nhat_ky') continue;
      expect(sau[bang], bang).toEqual(lucSaoLuu[bang]);
    }
    expect(tenK5(y)).toBe('Xã Mẫu K5');

    // Lấy lại dữ liệu cũ: phải đổi tên cả tệp chính lẫn tệp -wal về tên cũ.
    const lai = path.join(thuMucMoi('csdl-w2'), 'nq04.db');
    copyFileSync(`${y}${duoi}`, lai);
    copyFileSync(`${y}-wal${duoi}`, `${lai}-wal`);
    expect(tenK5(lai)).toBe(TEN_TRONG_WAL);
    // Chỉ lấy tệp chính (hoặc mở thẳng tệp chính dưới tên mới) thì thiếu thay đổi cuối: xem INFO về tệp -wal trong AUDIT.md.
    const thieu = path.join(thuMucMoi('csdl-w3'), 'nq04.db');
    copyFileSync(`${y}${duoi}`, thieu);
    expect(tenK5(thieu)).toBe('Xã Mẫu K5');
  });

  it('chưa có tệp CSDL nào (máy mới cài lại, chỉ còn thư mục sao lưu): phục hồi được, không có gì để đổi tên, kho tệp được chép đủ', async () => {
    const moi = path.join(thuMucMoi('csdl-w4'), 'du-lieu', 'nq04.db');
    const khoMoi = path.join(thuMucMoi('tep-w4'), 'tep');
    canDon.push(path.dirname(khoMoi));
    const sv = taoPhucHoiService({ tepCsdl: moi, thuMucTep: khoMoi, thuMucSaoLuu: goc, cong: await congTrong(), may: '127.0.0.1' });
    expect((await sv.kiemTra(ten)).hienCo).toMatchObject({ co: false, kichThuoc: null, soDonVi: null });
    const kq = await sv.thucHien(ten);
    expect([kq.tepCsdlDoiTen, kq.soTepDaThem, kq.tepThieu]).toEqual([[], 1, []]);
    const sau = chupCsdl(moi);
    for (const bang of Object.keys(lucSaoLuu)) {
      if (bang === 'phien_dang_nhap' || bang === 'nhat_ky') continue;
      expect(sau[bang], bang).toEqual(lucSaoLuu[bang]);
    }
    expect(Object.keys(tepDuoi(khoMoi)).filter((t) => t.endsWith('.pdf'))).toHaveLength(1);
    expect(readdirSync(path.dirname(moi)).filter((t) => /\.tam|truoc-phuc-hoi/.test(t))).toEqual([]);
  });

  it('bản sao lưu thiếu một tệp PDF (kho sao lưu bị xóa bớt): vẫn phục hồi được CSDL, báo đúng số tệp thiếu, ghi số đó vào nhật ký; tệp đang có trong kho thì không bị đụng', async () => {
    const gocThieu = thuMucMoi('sl-w5');
    canDon.push(gocThieu);
    mkdirSync(path.join(gocThieu, 'csdl'), { recursive: true });
    for (const t of [ten, ten.replace(/\.db$/, '.json')]) copyFileSync(path.join(goc, 'csdl', t), path.join(gocThieu, 'csdl', t));
    const moi = path.join(thuMucMoi('csdl-w5'), 'nq04.db');
    const khoMoi = path.join(thuMucMoi('tep-w5'), 'tep');
    canDon.push(path.dirname(khoMoi));
    const sv = taoPhucHoiService({ tepCsdl: moi, thuMucTep: khoMoi, thuMucSaoLuu: gocThieu, cong: await congTrong(), may: '127.0.0.1' });
    expect((await sv.kiemTra(ten)).soTepSeThieu).toBe(1);
    const kq = await sv.thucHien(ten);
    expect([kq.soTepDaThem, kq.tepThieu.length]).toEqual([0, 1]);
    expect(JSON.stringify(kq.tepThieu)).not.toContain(path.dirname(khoMoi));
    const d = new Database(moi, { readonly: true });
    try {
      const ct = JSON.parse(d.prepare("SELECT chiTiet FROM nhat_ky WHERE hanhDong = 'sao_luu.phuc_hoi'").pluck().get() as string) as Record<string, unknown>;
      expect(ct).toMatchObject({ soTepThieu: 1, soTepDaThem: 0 });
    } finally {
      d.close();
    }
  });
});
