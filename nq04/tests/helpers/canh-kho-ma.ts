// Phép canh "lượt test không ghi gì vào dữ liệu của kho mã" (ARCHITECTURE.md mục 21.13; AUDIT.md INFO-97).
//
// Chụp danh sách tệp của nq04/du-lieu và nq04/sao-luu TRƯỚC lượt chạy, so lại SAU lượt chạy. Không đòi hai thư mục
// phải vắng mặt từ đầu (máy dùng thử có dữ liệu thật ở đó); chỉ đòi lượt test không thêm, không đổi, không xóa gì.
// Không nạp mã ứng dụng: tệp này chạy trong tiến trình chính của Vitest, trước khi có biến môi trường của test.
import { lstatSync, readdirSync } from 'node:fs';
import path from 'node:path';

/** Hai thư mục dữ liệu nằm trong thư mục cài đặt mà test không bao giờ được đụng tới. */
export const THU_MUC_CANH = ['du-lieu', 'sao-luu'] as const;

/** Khóa: đường dẫn tương đối (dấu "/"). Giá trị: dấu vết để biết tệp đã đổi (thư mục chỉ xét có hay không). */
export type AnhKhoMa = Map<string, string>;

function duyet(goc: string, tuongDoi: string, anh: AnhKhoMa): void {
  const day = path.join(goc, tuongDoi);
  let st;
  try {
    // lstat: liên kết tượng trưng được ghi nhận là chính nó, không đi theo ra ngoài.
    st = lstatSync(day);
  } catch {
    return;
  }
  const khoa = tuongDoi.split(path.sep).join('/');
  if (st.isDirectory()) {
    anh.set(`${khoa}/`, 'thu-muc');
    let con: string[] = [];
    try {
      con = readdirSync(day);
    } catch {
      // Thư mục không đọc được: chỉ ghi nhận là có.
    }
    for (const ten of con.sort()) duyet(goc, path.join(tuongDoi, ten), anh);
    return;
  }
  anh.set(khoa, `${st.isSymbolicLink() ? 'lien-ket' : 'tep'}:${st.size}:${st.mtimeMs}`);
}

/** Chụp mọi tệp và thư mục con của các thư mục cần canh. Thư mục chưa có thì không có dòng nào. */
export function chupKhoMa(goc: string, thuMuc: readonly string[] = THU_MUC_CANH): AnhKhoMa {
  const anh: AnhKhoMa = new Map();
  for (const t of thuMuc) duyet(goc, t, anh);
  return anh;
}

export interface KhacBietKhoMa {
  them: string[];
  doi: string[];
  mat: string[];
}

export function soAnhKhoMa(truoc: AnhKhoMa, sau: AnhKhoMa): KhacBietKhoMa {
  const them = [...sau.keys()].filter((k) => !truoc.has(k));
  const doi = [...sau.keys()].filter((k) => truoc.has(k) && truoc.get(k) !== sau.get(k));
  const mat = [...truoc.keys()].filter((k) => !sau.has(k));
  return { them, doi, mat };
}

/** Câu báo lỗi; null khi không có gì khác. Chỉ in đường dẫn tương đối trong thư mục cài đặt. */
export function cauKhoMaBiGhi(kb: KhacBietKhoMa): string | null {
  if (kb.them.length + kb.doi.length + kb.mat.length === 0) return null;
  const mau = (nhan: string, ds: string[]): string[] =>
    ds.length === 0 ? [] : [`  ${nhan} (${ds.length}): ${ds.slice(0, 12).join(', ')}${ds.length > 12 ? ', ...' : ''}`];
  return [
    'LƯỢT TEST ĐÃ GHI VÀO DỮ LIỆU CỦA KHO MÃ (nq04/du-lieu hoặc nq04/sao-luu).',
    'Mọi test phải dùng thư mục tạm: xem tests/setup/moi-truong.ts (DATABASE_URL, THU_MUC_TEP, THU_MUC_SAO_LUU).',
    'Nếu lúc này có một lượt chạy khác (máy chủ thử, lượt test của người khác) đang ghi vào hai thư mục đó thì chạy lại khi nó dừng.',
    ...mau('Tệp, thư mục mới', kb.them),
    ...mau('Tệp đã đổi', kb.doi),
    ...mau('Tệp, thư mục đã mất', kb.mat),
  ].join('\n');
}
