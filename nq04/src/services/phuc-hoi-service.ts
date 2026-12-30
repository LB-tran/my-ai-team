// Lõi phục hồi từ bản sao lưu (ARCHITECTURE.md mục 21.7). Chạy khi máy chủ ĐÃ TẮT, do scripts/phuc-hoi.ts gọi.
//
// Bản mới được chuẩn bị xong hẳn trong một tệp tạm cạnh tệp CSDL (kiểm băm, kiểm nguyên vẹn, xóa phiên đăng nhập, ghi
// nhật ký) rồi mới đổi tên vào chỗ. Vì vậy lỗi ở mọi bước trước lúc đổi tên không đụng tới CSDL đang có.
//
// KHÔNG chạy migration: bản sao lưu có thể ở cấu trúc cũ, người gọi phải chạy lệnh cập nhật CSDL ngay sau khi hàm trả về.
import { randomBytes } from 'node:crypto';
import { mkdir, readdir, rm } from 'node:fs/promises';
import path from 'node:path';
import Database from 'better-sqlite3';
import { AppError, invalidState, isAppError, notFound } from '@/core/errors';
import {
  CAU_BAN_HONG,
  CAU_BAN_MOI_HON,
  CAU_BAN_SAI_BAM,
  CAU_BAN_THIEU_THONG_TIN,
  CAU_KHONG_CO_BAN,
  CAU_KHONG_GHI_DUOC,
  CAU_TEN_BAN_SAI,
  dauGiay,
  gioCuaBan,
} from '@/core/sao-luu';
import type { HanhDong } from '@/core/nhan';
import type { BanSaoLuu, SoDemDuLieu, TepCoVanDe, ThongTinBan } from '@/core/sao-luu';
import { bayGio, gioThat } from '@/core/thoi-gian';
import { THU_MUC_GOC } from '@/models/duong-dan';
import { locChiTiet } from './audit-service';
import { mayChuDangChay } from './khoa-may-chu';
import {
  bamVaChep,
  choMoiTep,
  demDuLieu,
  dichLoi,
  doiHoiKhongChung,
  docDongTep,
  docMigration,
  docThongTin,
  doiTen,
  dongBoTep,
  dongBoThuMuc,
  duongDanTep,
  lietKeBan,
  maLuuAnToan,
  moChiDoc,
  moTepThuong,
  motMinh,
  nguyenVen,
  taoTepMoi,
  taoThuMucRieng,
  thuMucCsdl,
  thuMucTepSaoLuu,
  xemTep,
} from './sao-luu-service';
import type { CauHinhSaoLuu, CsdlTho } from './sao-luu-service';

export interface CauHinhPhucHoi extends CauHinhSaoLuu {
  /** Cổng và địa chỉ máy chủ đang cấu hình (PORT, HOST), để thử xem máy chủ có đang chạy không. */
  cong: number;
  may?: string;
}

export interface DuLieuHienCo extends SoDemDuLieu {
  /** false: chưa có tệp CSDL. */
  co: boolean;
  /** false: có tệp mà không đọc được (hỏng). Vẫn phục hồi được; tệp hỏng được giữ lại dưới tên mới. */
  docDuoc: boolean;
  kichThuoc: number | null;
  /** Lần cuối tệp CSDL (hoặc tệp -wal) được ghi, ISO. */
  ghiCuoiLuc: string | null;
}

export interface TomTatPhucHoi {
  ban: ThongTinBan;
  hienCo: DuLieuHienCo;
  /** Migration phần mềm có mà bản sao lưu chưa có: người gọi phải chạy cập nhật CSDL sau khi phục hồi. */
  migrationConThieu: string[];
  /** Ước tính nhanh (không băm): số tệp PDF không có ở cả bản sao lưu lẫn kho đang dùng. */
  soTepSeThieu: number;
}

export interface TepDoiTen {
  cu: string;
  moi: string;
}

export interface KetQuaPhucHoi {
  ban: ThongTinBan;
  /** Các tệp CSDL cũ (chỉ tên, cùng thư mục với tệp CSDL) và tên mới của chúng. */
  tepCsdlDoiTen: TepDoiTen[];
  soTepDaThem: number;
  /** Trong số đã thêm: số tệp sai băm trong kho đã đổi tên để sang bên. */
  soTepDaThay: number;
  /** Tệp mà CSDL trỏ tới nhưng kho không có bản đúng sau khi phục hồi. */
  tepThieu: TepCoVanDe[];
  soPhienDaXoa: number;
  migrationConThieu: string[];
}

export type BuocPhucHoi = 'KIEM_TRA' | 'CHUAN_BI' | 'CHEP_TEP' | 'THAY_CSDL';

/** `details` của mọi lỗi từ thucHien(). */
export interface ChiTietLoiPhucHoi {
  buoc: BuocPhucHoi;
  /** true: tệp CSDL đang có vẫn ở nguyên chỗ cũ, tên cũ. */
  csdlConNguyen: boolean;
  /** Tệp cũ đang mang tên mới mà không tự trả lại được; rỗng khi csdlConNguyen. */
  chuaTraLai: TepDoiTen[];
}

const DUOI_CSDL = ['', '-wal', '-shm', '-journal'];
const KHONG_THANH = 'Phục hồi không thành công.';

async function migrationCuaPhanMem(): Promise<string[]> {
  return (await readdir(path.join(THU_MUC_GOC, 'prisma', 'migrations'), { withFileTypes: true }))
    .filter((t) => t.isDirectory())
    .map((t) => t.name);
}

/** Kiểm bên trong một tệp CSDL đã đúng mã băm. Trả các migration mà bản này còn thiếu. */
function kiemBenTrong(db: CsdlTho, trongMa: readonly string[]): string[] {
  let tot: boolean;
  let daCo: { ten: string; xong: boolean }[];
  try {
    tot = nguyenVen(db) && demDuLieu(db).soTaiKhoan !== null;
    daCo = docMigration(db);
  } catch {
    throw invalidState(CAU_BAN_HONG);
  }
  // Không có bảng tài khoản: tệp SQLite khác, hoặc bản chụp một CSDL chưa cài đặt xong.
  if (!tot) throw invalidState(CAU_BAN_HONG);
  const biet = new Set(trongMa);
  if (daCo.some((m) => !biet.has(m.ten))) throw invalidState(CAU_BAN_MOI_HON);
  const xong = new Set(daCo.filter((m) => m.xong).map((m) => m.ten));
  return trongMa.filter((t) => !xong.has(t));
}

/** Mọi người phải đăng nhập lại, và nhật ký có đúng một dòng cho lần phục hồi. Trả số phiên đã xóa. */
function ghiVaoBanMoi(db: CsdlTho, tin: ThongTinBan, so: { soTepThieu: number; soTepDaThem: number }): number {
  return db.transaction(() => {
    const { changes } = db.prepare('DELETE FROM phien_dang_nhap').run();
    // Ghi thẳng bằng SQL vì bản này có thể ở cấu trúc cũ; bảng nhat_ky không đổi từ đợt 1. Giờ theo đúng dạng Prisma ghi.
    db.prepare('INSERT INTO nhat_ky ("thoiDiem", "hanhDong", "doiTuong", "chiTiet") VALUES (?, ?, ?, ?)').run(
      bayGio().toISOString().replace('Z', '+00:00'),
      'sao_luu.phuc_hoi' satisfies HanhDong,
      `sao_luu:${tin.ten}`,
      JSON.stringify(locChiTiet({ nguon: 'may_chu', gioChup: tin.luc, kichThuoc: tin.kichThuoc, ...so, soPhienThuHoi: changes })),
    );
    return changes;
  })();
}

export function taoPhucHoiService(cauHinh: CauHinhPhucHoi) {
  const goc = cauHinh.thuMucSaoLuu;
  const { tepCsdl } = cauHinh;
  const thuMucDb = path.dirname(tepCsdl);
  const tenDb = path.basename(tepCsdl);

  async function doiHoiMayChuDaTat(): Promise<void> {
    const cau = await mayChuDangChay(tepCsdl, { cong: cauHinh.cong, may: cauHinh.may });
    if (cau !== null) throw invalidState(cau);
  }

  /** Nơi duy nhất đổi tên bản do người dùng đưa vào thành đường dẫn. */
  async function moBan(ten: string): Promise<{ duongDan: string; tin: ThongTinBan }> {
    if (gioCuaBan(ten) === null) throw invalidState(CAU_TEN_BAN_SAI);
    const duongDan = path.join(thuMucCsdl(goc), ten);
    const t = await xemTep(duongDan);
    if (t === null) throw notFound(CAU_KHONG_CO_BAN);
    if (!t.isFile() || !(await xemTep(thuMucCsdl(goc)))?.isDirectory()) throw invalidState(CAU_TEN_BAN_SAI);
    const tin = await docThongTin(goc, ten);
    if (tin === null) throw invalidState(CAU_BAN_THIEU_THONG_TIN);
    if (tin.kichThuoc !== t.size) throw invalidState(CAU_BAN_SAI_BAM);
    return { duongDan, tin };
  }

  /** Băm bản chụp, chép luôn sang `dich` nếu có. */
  async function kiemBam(duongDan: string, tin: ThongTinBan, dich: string | null): Promise<void> {
    const vao = await moTepThuong(duongDan);
    if (typeof vao === 'string') throw invalidState(CAU_BAN_HONG);
    try {
      const ra = dich === null ? null : await taoTepMoi(dich);
      try {
        if ((await bamVaChep(vao, ra)).bam !== tin.bam) throw invalidState(CAU_BAN_SAI_BAM);
        await ra?.sync();
      } finally {
        await ra?.close();
      }
    } finally {
      await vao.close();
    }
  }

  /** Tệp tạm của lần phục hồi trước bị ngắt (mất điện): chứa toàn bộ số liệu nên không để sót. */
  async function donTam(): Promise<void> {
    for (const t of await readdir(thuMucDb)) {
      if (t.startsWith(`${tenDb}.phuc-hoi-`) && /\.phuc-hoi-[0-9a-f]{16}\.tam(-journal|-wal|-shm)?$/.test(t)) {
        await rm(path.join(thuMucDb, t), { force: true }).catch(() => undefined);
      }
    }
  }

  async function docHienCo(): Promise<DuLieuHienCo> {
    const rong = { soDonVi: null, soTaiKhoan: null, soBaoCao: null, soTep: null };
    const t = await xemTep(tepCsdl);
    if (t === null) return { co: false, docDuoc: false, kichThuoc: null, ghiCuoiLuc: null, ...rong };
    const wal = await xemTep(`${tepCsdl}-wal`);
    const chung = {
      co: true,
      kichThuoc: t.size,
      ghiCuoiLuc: new Date(Math.max(t.mtimeMs, wal && wal.size > 0 ? wal.mtimeMs : 0)).toISOString(),
    };
    try {
      const db = moChiDoc(tepCsdl);
      try {
        return { ...chung, docDuoc: true, ...demDuLieu(db) };
      } finally {
        db.close();
      }
    } catch {
      return { ...chung, docDuoc: false, ...rong };
    }
  }

  /**
   * Kiểm trọn một bản và tóm tắt, KHÔNG đổi gì: gọi trước khi hỏi người dùng gõ cụm từ xác nhận.
   * Lỗi (AppError): máy chủ đang chạy, tên sai, không có bản, thiếu .json, sai băm, hỏng, bản của phần mềm mới hơn.
   */
  async function kiemTra(ten: string): Promise<TomTatPhucHoi> {
    try {
      await doiHoiMayChuDaTat();
      const { duongDan, tin } = await moBan(ten);
      doiHoiKhongChung(cauHinh);
      await kiemBam(duongDan, tin, null);
      const trongMa = await migrationCuaPhanMem();
      let db: CsdlTho;
      try {
        db = moChiDoc(duongDan);
      } catch {
        throw invalidState(CAU_BAN_HONG);
      }
      let migrationConThieu: string[];
      let soTepSeThieu = 0;
      try {
        migrationConThieu = kiemBenTrong(db, trongMa);
        await choMoiTep(docDongTep(db), async (d) => {
          const co = async (kho: string): Promise<boolean> => (await xemTep(duongDanTep(kho, d.maLuu)))?.isFile() ?? false;
          const thay = maLuuAnToan(d) !== null && ((await co(thuMucTepSaoLuu(goc))) || (await co(cauHinh.thuMucTep)));
          if (!thay) soTepSeThieu++;
        });
      } finally {
        db.close();
      }
      return { ban: tin, hienCo: await docHienCo(), migrationConThieu, soTepSeThieu };
    } catch (e) {
      throw dichLoi(e, KHONG_THANH);
    }
  }

  /** Đổi tên CSDL cũ rồi đưa bản mới vào. Hỏng ở đâu thì tự trả tệp cũ về chỗ. */
  async function thayCsdl(tam: string, duoi: string): Promise<TepDoiTen[]> {
    const daDoi: TepDoiTen[] = [];
    const trong = (t: string): string => path.join(thuMucDb, t);
    try {
      for (const d of DUOI_CSDL) {
        const cu = tenDb + d;
        if ((await xemTep(trong(cu))) === null) continue;
        await doiTen(trong(cu), trong(cu + duoi));
        daDoi.push({ cu, moi: cu + duoi });
      }
      await doiTen(tam, tepCsdl);
    } catch (e) {
      const chuaTraLai: TepDoiTen[] = [];
      for (const t of daDoi.reverse()) {
        // Chỗ cũ đã có tệp khác thì không đè lên.
        const xong = (await xemTep(trong(t.cu)).catch(() => undefined)) === null && (await doiTen(trong(t.moi), trong(t.cu)).then(() => true, () => false));
        if (!xong) chuaTraLai.unshift(t);
      }
      throw Object.assign(new Error('Không thay được tệp CSDL.', { cause: e }), { chuaTraLai });
    }
    await dongBoThuMuc(thuMucDb);
    return daDoi;
  }

  /** Đuôi `.truoc-phuc-hoi-<giờ>` chưa tệp nào dùng. */
  async function chonDuoi(): Promise<string> {
    for (let luc = gioThat(); ; luc = new Date(luc.getTime() + 1000)) {
      const duoi = `.truoc-phuc-hoi-${dauGiay(luc)}`;
      const co = await Promise.all(DUOI_CSDL.map((d) => xemTep(path.join(thuMucDb, tenDb + d + duoi))));
      if (co.every((t) => t === null)) return duoi;
    }
  }

  function taoLoi(e: unknown, buoc: BuocPhucHoi, soTepDaThem: number): AppError {
    const chuaTraLai = (e as { chuaTraLai?: TepDoiTen[] } | null)?.chuaTraLai ?? [];
    const loiGoc = dichLoi(buoc === 'THAY_CSDL' && e instanceof Error && e.cause !== undefined ? e.cause : e, KHONG_THANH);
    const chiTiet: ChiTietLoiPhucHoi = { buoc, csdlConNguyen: chuaTraLai.length === 0, chuaTraLai };
    // Lỗi của phép kiểm đã có câu đủ rõ, và lúc đó chưa đụng tới gì.
    const loiDia = loiGoc.code === 'STORAGE_FULL' || loiGoc.message === CAU_KHONG_GHI_DUOC;
    if (buoc === 'KIEM_TRA' && !loiDia) return new AppError(loiGoc.code, loiGoc.message, chiTiet);
    const lyDo =
      loiGoc.code === 'STORAGE_FULL'
        ? 'Ổ đĩa đã đầy. Dọn bớt ổ đĩa rồi làm lại.'
        : loiGoc.message === CAU_KHONG_GHI_DUOC
          ? 'Không ghi được vào thư mục dữ liệu. Có thể còn chương trình đang mở tệp dữ liệu, hoặc không đủ quyền.'
          : loiGoc.message;
    const cau = ['PHỤC HỒI KHÔNG THÀNH CÔNG.', lyDo];
    if (chuaTraLai.length === 0) cau.push('Dữ liệu đang có vẫn còn nguyên, tên tệp như cũ.');
    else {
      cau.push('Dữ liệu cũ vẫn còn nhưng đang mang tên khác. Đừng mở hệ thống. Trong thư mục dữ liệu, đổi lại tên như sau rồi mới mở:');
      cau.push(...chuaTraLai.map((t) => `  ${t.moi}  thành  ${t.cu}`));
    }
    if (soTepDaThem > 0) cau.push(`Đã thêm ${soTepDaThem} tệp PDF còn thiếu vào kho; không ảnh hưởng gì, làm lại thì không phải chép nữa.`);
    return new AppError(loiGoc.code, cau.join('\n'), chiTiet);
  }

  /**
   * Phục hồi. Người gọi phải hỏi cụm từ CUM_TU_PHUC_HOI trước. Hàm tự kiểm lại từ đầu, không dựa vào kiemTra().
   * Lỗi là AppError với câu tiếng Việt in thẳng được và `details` kiểu ChiTietLoiPhucHoi.
   */
  async function thucHien(ten: string): Promise<KetQuaPhucHoi> {
    let buoc: BuocPhucHoi = 'KIEM_TRA';
    let soTepDaThem = 0;
    const tam = path.join(thuMucDb, `${tenDb}.phuc-hoi-${randomBytes(8).toString('hex')}.tam`);
    try {
      await doiHoiMayChuDaTat();
      await moBan(ten);
      doiHoiKhongChung(cauHinh);
      return await motMinh(
        goc,
        async () => {
          const { duongDan, tin } = await moBan(ten);
          const trongMa = await migrationCuaPhanMem();
          await mkdir(thuMucDb, { recursive: true, mode: 0o700 });
          await donTam();
          await kiemBam(duongDan, tin, tam);
          const db = new Database(tam, { fileMustExist: true });
          try {
            const migrationConThieu = kiemBenTrong(db, trongMa);
            const dongTep = docDongTep(db);

            buoc = 'CHEP_TEP';
            const duoi = await chonDuoi();
            const thuMucTam = path.join(cauHinh.thuMucTep, 'tam');
            if (dongTep.length > 0) {
              await mkdir(cauHinh.thuMucTep, { recursive: true, mode: 0o700 });
              await taoThuMucRieng(thuMucTam);
            }
            const tepThieu: TepCoVanDe[] = [];
            let soTepDaThay = 0;
            await choMoiTep(dongTep, async (d) => {
              const k = await dongBoTep(d, {
                tu: thuMucTepSaoLuu(goc),
                toi: cauHinh.thuMucTep,
                thuMucTam,
                duoiSangBen: duoi,
                luonXetNguon: false,
              });
              if (k.daChep) soTepDaThem++;
              if (k.daDeSangBen) soTepDaThay++;
              if (k.dich !== 'DUNG') tepThieu.push({ tepId: d.id, maLuu: maLuuAnToan(d), loi: k.dich });
            });
            tepThieu.sort((a, b) => a.tepId - b.tepId);

            buoc = 'CHUAN_BI';
            const soPhienDaXoa = ghiVaoBanMoi(db, tin, { soTepThieu: tepThieu.length, soTepDaThem });
            db.close();

            buoc = 'THAY_CSDL';
            // Chép kho tệp có thể lâu: trong lúc đó có người mở lại máy chủ thì dừng ở đây.
            await doiHoiMayChuDaTat();
            const tepCsdlDoiTen = await thayCsdl(tam, duoi);
            return { ban: tin, tepCsdlDoiTen, soTepDaThem, soTepDaThay, tepThieu, soPhienDaXoa, migrationConThieu };
          } finally {
            db.close();
          }
        },
        true,
      );
    } catch (e) {
      throw taoLoi(e, buoc, soTepDaThem);
    } finally {
      for (const d of DUOI_CSDL) await rm(tam + d, { force: true }).catch(() => undefined);
    }
  }

  return { lietKe: (): Promise<BanSaoLuu[]> => lietKeBan(goc).catch((e: unknown) => Promise.reject(dichLoi(e, KHONG_THANH))), kiemTra, thucHien };
}
export type PhucHoiService = ReturnType<typeof taoPhucHoiService>;
