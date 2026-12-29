// Danh sách giao tài khoản, tải một lần (ARCHITECTURE.md mục 6.6).
// Kho chỉ nằm trong bộ nhớ tiến trình: không ghi đĩa, không ghi CSDL, không ghi log.
import { randomBytes } from 'node:crypto';
import { AlignmentType, BorderStyle, Document, Packer, PageBreak, Paragraph, TextRun } from 'docx';
import type { NguoiThucHien } from '@/auth/context';
import { doiHoiQuyen } from '@/auth/context';
import { gone, invalidState } from '@/core/errors';
import type { PhieuGiao } from '@/core/kieu';
import { MAT_KHAU_TOI_THIEU } from '@/core/mat-khau';
import { PHUT, bayGio, dauThoiGianTep, dinhDangNgay, gioThat } from '@/core/thoi-gian';
import { ghiNhatKy } from './audit-service';
import { giaoDich } from './giao-dich';
import type { Db } from './giao-dich';

const THOI_HAN = 30 * PHUT;
const SO_MUC_TOI_DA = 20;
export const KIEU_TEP_DOCX = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

/** Một phiếu, cho một tài khoản. */
export interface NoiDungPhieu {
  /** Tên đơn vị hoặc họ tên. */
  tenHienThi: string;
  tenDangNhap: string;
  matKhauTam: string;
}

export interface TepTaiVe {
  tenTep: string;
  kieu: string;
  noiDung: Buffer;
}

interface MucKho {
  taoBoiId: number;
  hetHanLuc: Date;
  phieu: NoiDungPhieu[];
  henGio: NodeJS.Timeout;
}

export interface ChoTrongKho {
  /** Đưa phiếu vào kho, trả token tải. */
  luu(phieu: NoiDungPhieu[]): PhieuGiao;
  /** Trả chỗ khi việc tạo tài khoản không thành. Gọi thừa không sao. */
  bo(): void;
}

function xoaTrang(phieu: NoiDungPhieu[]): void {
  for (const p of phieu) p.matKhauTam = '';
  phieu.length = 0;
}

export function taoPhieuGiaoService(db: Db, thongSo: { LOGIN_MAX_FAILURES: number; LOGIN_LOCK_MINUTES: number }) {
  const kho = new Map<string, MucKho>();
  let dangGiuCho = 0;

  function boMuc(token: string): MucKho | undefined {
    const m = kho.get(token);
    if (m) {
      kho.delete(token);
      clearTimeout(m.henGio);
    }
    return m;
  }

  function donHetHan(): void {
    const luc = gioThat();
    for (const [token, m] of kho) {
      if (m.hetHanLuc <= luc) {
        boMuc(token);
        xoaTrang(m.phieu);
      }
    }
  }

  /**
   * Giữ một chỗ TRƯỚC khi tạo hoặc đổi mật khẩu. Kho đầy thì từ chối ngay từ đầu, thay vì đổi mật khẩu xong
   * mới biết không có chỗ cất, hoặc âm thầm đẩy mất một danh sách chưa ai tải.
   */
  function giuCho(taoBoiId: number): ChoTrongKho {
    donHetHan();
    if (kho.size + dangGiuCho >= SO_MUC_TOI_DA) {
      throw invalidState(`Đang có ${SO_MUC_TOI_DA} danh sách giao tài khoản chưa tải về. Tải các danh sách đó hoặc chờ 30 phút rồi làm lại.`);
    }
    dangGiuCho++;
    let conGiu = true;
    const bo = (): void => {
      if (conGiu) {
        conGiu = false;
        dangGiuCho--;
      }
    };
    return {
      bo,
      luu(phieu) {
        bo();
        const token = randomBytes(32).toString('base64url');
        const hetHanLuc = new Date(gioThat().getTime() + THOI_HAN);
        const henGio = setTimeout(() => {
          const m = boMuc(token);
          if (m) xoaTrang(m.phieu);
        }, THOI_HAN);
        henGio.unref(); // không giữ tiến trình sống chỉ vì hẹn giờ này
        kho.set(token, { taoBoiId, hetHanLuc, phieu, henGio });
        return { token, soPhieu: phieu.length, hetHanLuc: hetHanLuc.toISOString() };
      },
    };
  }

  /** Tải đúng một lần, đúng người tạo; mọi trường hợp khác → GONE. */
  async function tai(token: string, nguoi: NguoiThucHien): Promise<TepTaiVe> {
    doiHoiQuyen(nguoi, 'tai_khoan.quan_ly');
    donHetHan();
    // Người khác gọi thì không xóa: không để ai làm mất danh sách của người tạo.
    if (kho.get(token)?.taoBoiId !== nguoi.taiKhoanId) throw gone();
    // Lấy ra và xóa ngay, trước mọi lệnh chờ: hai yêu cầu cùng lúc chỉ một yêu cầu có tệp.
    const muc = boMuc(token);
    if (!muc) throw gone();
    try {
      const luc = bayGio();
      const soPhieu = muc.phieu.length;
      const noiDung = await sinhTepPhieu(muc.phieu, luc, thongSo);
      await giaoDich(db, (tx) => ghiNhatKy(tx, { hanhDong: 'phieu_giao.tai', nguoi, chiTiet: { soPhieu } }));
      return { tenTep: `phieu-giao-tai-khoan-${dauThoiGianTep(luc)}.docx`, kieu: KIEU_TEP_DOCX, noiDung };
    } finally {
      xoaTrang(muc.phieu);
    }
  }

  return { giuCho, tai };
}
export type PhieuGiaoService = ReturnType<typeof taoPhieuGiaoService>;

// ---------- Tệp Word ----------

const PHONG = 'Times New Roman';
const PHONG_DON_CACH = 'Courier New';

const TEN_HE_THONG =
  'Hệ thống theo dõi thực hiện Nghị quyết 04-NQ/TW và Chương trình hành động 27-CTr/TU';

/** Mỗi tài khoản một trang. Cỡ chữ của docx tính bằng nửa điểm. */
export async function sinhTepPhieu(
  phieu: readonly NoiDungPhieu[],
  luc: Date,
  thongSo: { LOGIN_MAX_FAILURES: number; LOGIN_LOCK_MINUTES: number },
): Promise<Buffer> {
  const giua = (text: string, size: number, bold: boolean, after: number): Paragraph =>
    new Paragraph({ alignment: AlignmentType.CENTER, spacing: { after }, children: [new TextRun({ text, size, bold })] });
  const muc = (nhan: string, giaTri: string): Paragraph =>
    new Paragraph({
      spacing: { after: 200 },
      children: [new TextRun({ text: `${nhan}: ` }), new TextRun({ text: giaTri, bold: true })],
    });
  const vien = { style: BorderStyle.SINGLE, size: 6, space: 8, color: '444444' };

  const children = phieu.flatMap((p, i) => [
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { after: 120 },
      children: [
        ...(i > 0 ? [new PageBreak()] : []),
        new TextRun({ text: 'Ban Nội chính Tỉnh ủy Thanh Hóa', size: 26, bold: true }),
      ],
    }),
    giua(TEN_HE_THONG, 24, false, 480),
    giua('PHIẾU GIAO TÀI KHOẢN', 36, true, 480),
    muc('Cấp cho', p.tenHienThi),
    new Paragraph({
      spacing: { after: 200 },
      children: [
        new TextRun({ text: 'Tên đăng nhập: ' }),
        new TextRun({ text: p.tenDangNhap, bold: true, font: PHONG_DON_CACH, size: 32, noProof: true }),
      ],
    }),
    new Paragraph({ spacing: { after: 120 }, children: [new TextRun('Mật khẩu tạm:')] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 120, after: 400 },
      border: { top: vien, bottom: vien, left: vien, right: vien },
      children: [new TextRun({ text: p.matKhauTam, bold: true, font: PHONG_DON_CACH, size: 44, noProof: true })],
    }),
    muc('Địa chỉ truy cập', '....................'),
    ...[
      `Lần đăng nhập đầu tiên phải đổi mật khẩu. Mật khẩu mới tối thiểu ${MAT_KHAU_TOI_THIEU} ký tự.`,
      `Nhập sai ${thongSo.LOGIN_MAX_FAILURES} lần, tài khoản tạm khóa ${thongSo.LOGIN_LOCK_MINUTES} phút.`,
      'Quên mật khẩu: liên hệ quản trị để được cấp mật khẩu tạm mới.',
    ].map((text) => new Paragraph({ spacing: { after: 120 }, children: [new TextRun(text)] })),
    new Paragraph({
      alignment: AlignmentType.RIGHT,
      spacing: { before: 480 },
      children: [new TextRun({ text: `Ngày lập phiếu: ${dinhDangNgay(luc)}`, italics: true })],
    }),
  ]);

  return Packer.toBuffer(
    new Document({
      creator: 'Ban Nội chính Tỉnh ủy Thanh Hóa',
      title: 'Phiếu giao tài khoản',
      styles: { default: { document: { run: { font: PHONG, size: 28, language: { value: 'vi-VN' } } } } },
      sections: [
        {
          properties: {
            // Khổ A4, đơn vị twip.
            page: { size: { width: 11906, height: 16838 }, margin: { top: 1134, bottom: 1134, left: 1701, right: 1134 } },
          },
          children,
        },
      ],
    }),
  );
}
