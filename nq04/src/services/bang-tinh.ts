// Ghi tệp .xlsx (ARCHITECTURE.md mục 19.3.9, 19.3.10). Mọi ô đều là chữ: nội dung bắt đầu bằng =, +, -, @ không bao giờ
// thành công thức.
import writeXlsxFile from 'write-excel-file/node';
import type { CellObject } from 'write-excel-file/node';

export interface TrangTinh {
  ten: string;
  /** Bề rộng từng cột, tính theo số chữ. */
  rong: readonly number[];
  dong: readonly (readonly (string | null)[])[];
  /** Số thứ tự (từ 0) của các dòng in đậm. */
  dam?: readonly number[];
}

// Ký tự XML không nhận (điều khiển, nửa cặp thay thế, U+FFFE, U+FFFF) làm Excel báo cả tệp bị hỏng.
const KY_TU_HONG = /[^\P{Cc}\n\t]|[\p{Cs}\uFFFE\uFFFF]/gu;

export async function taoTepExcel(trang: readonly TrangTinh[]): Promise<Buffer> {
  return writeXlsxFile(
    trang.map((t) => {
      const dam = new Set(t.dam ?? []);
      return {
        sheet: t.ten,
        columns: t.rong.map((width) => ({ width })),
        data: t.dong.map((d, i) =>
          d.map((o): CellObject | null =>
            o === null || o === ''
              ? null
              : {
                  value: o.replace(KY_TU_HONG, ''),
                  type: String,
                  wrap: true,
                  alignVertical: 'top',
                  ...(dam.has(i) ? { fontWeight: 'bold' as const } : {}),
                },
          ),
        ),
      };
    }),
  ).toBuffer();
}

export interface TepExcel {
  tenTep: string;
  noiDung: Buffer;
}
