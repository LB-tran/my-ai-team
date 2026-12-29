/* Gộp kết quả kiểm: trình duyệt tự kiểm C1 đến C6, C8, W4 khi gõ; C7, W2, W3 lấy của lần lưu gần nhất
   (ARCHITECTURE.md mục 18.15 điểm 11). Chỉ để hiển thị: lúc gửi máy chủ tự kiểm lại. */
import { kiemTraBaoCao, soDauCua, tinhSoTuTinh } from '@/core/bao-cao';
import type { BaoCaoQuy, MucKiemTra, SoTuTinh } from '@/core/kieu';
import type { Bieu, KetQuaDocBieu } from './bieu';

export interface KetQuaHien {
  soTuTinh: SoTuTinh[];
  loi: MucKiemTra[];
  canhBao: MucKiemTra[];
}

export function kiemBieu(d: BaoCaoQuy, bieu: Bieu, banDau: Bieu, doc: KetQuaDocBieu): KetQuaHien {
  const { gui, saiDang } = doc;
  const theoMa = new Map(gui.soLieu.map((s) => [s.ma, s]));
  const soLieu = d.soLieu.map((s) => ({ ...s, ...theoMa.get(s.chiTieu.ma)! }));
  const soTuTinh = d.nhapSo ? tinhSoTuTinh(soLieu, soDauCua(d.soTuTinh)) : [];
  const may = kiemTraBaoCao({
    ky: d.ky,
    soLieu,
    soTuTinh,
    soBaoCao: gui.soBaoCao,
    // Ngày gõ sai vẫn đưa vào để được báo "chưa đúng" thay vì "chưa ghi".
    ngayKy: gui.ngayKy ?? (bieu.ngayKy.trim() || null),
    nguoiLapHoTen: gui.nguoiLapHoTen,
    nguoiLapSdt: gui.nguoiLapSdt,
    coTep: d.tep !== null,
    ngayGui: d.homNay,
  });

  // Ô số gõ sai dạng: báo đúng lỗi dạng số, không báo "đang để trống".
  const loi: MucKiemTra[] = [];
  const oSai = new Set<string>();
  for (const [path, cau] of Object.entries(saiDang)) {
    const [dau, ma] = path.split('.');
    if (dau === 'soLieu' && ma) {
      oSai.add(ma);
      loi.push({ ma: 'C1', o: ma, thongBao: `${ma}: ${cau.replace(`${ma}: `, '')}` });
    } else if (dau !== 'ngayKy') {
      loi.push({ ma: 'C1', o: path, thongBao: cau });
    }
  }
  loi.push(...may.loi.filter((l) => !(l.o && oSai.has(l.o))));

  const daSua = JSON.stringify(bieu) !== JSON.stringify(banDau);
  const truongDaSua = (o: string | null): boolean => {
    if (o === null) return false;
    if (o === 'soBaoCao' || o === 'ngayKy') return bieu.soBaoCao !== banDau.soBaoCao || bieu.ngayKy !== banDau.ngayKy;
    return JSON.stringify(bieu.so[o]) !== JSON.stringify(banDau.so[o]);
  };
  const khoa = (m: MucKiemTra) => `${m.ma}|${m.o}`;
  const gop = (dich: MucKiemTra[], tuMayChu: MucKiemTra[]) => {
    const da = new Set(dich.map(khoa));
    for (const m of tuMayChu) if (!da.has(khoa(m)) && !truongDaSua(m.o)) dich.push(m);
  };
  gop(loi, daSua ? d.kiemTra.loi.filter((l) => l.ma === 'C7') : d.kiemTra.loi);
  const canhBao = may.canhBao.filter((c) => c.ma === 'W4');
  gop(canhBao, d.kiemTra.canhBao.filter((c) => c.ma !== 'W4'));
  return { soTuTinh, loi, canhBao };
}

/** Phần tử của ô liên quan tới một mục kiểm, để "Đi tới ..." và đưa tiêu điểm. */
export function dichCua(o: string | null, bieu: Bieu): { id: string; nhan: string } | null {
  if (o === null) return null;
  const truong: Record<string, [string, string]> = {
    tep: ['phan-tep-tieu', 'Đi tới tệp báo cáo'],
    soBaoCao: ['bc-so', 'Đi tới số báo cáo'],
    ngayKy: ['bc-ngay', 'Đi tới ngày ký'],
    nguoiLapHoTen: ['bc-ho-ten', 'Đi tới họ tên người lập'],
    nguoiLapSdt: ['bc-sdt', 'Đi tới số điện thoại'],
  };
  const t = truong[o];
  if (t) return { id: t[0], nhan: t[1] };
  if (o.startsWith('ketQuaViec.')) return { id: 'ket-qua-viec-tieu', nhan: 'Đi tới kết quả việc' };
  const ma = o.split('.')[1] && o.startsWith('soLieu.') ? o.split('.')[1]! : o;
  const x = bieu.so[ma];
  return x ? { id: `so-${ma}-${x.chua ? 'ly-do' : 'nhap'}`, nhan: `Đi tới ${ma}` } : null;
}

export function diToi(id: string): void {
  const el = document.getElementById(id);
  if (!el) return;
  if (!el.matches('input, textarea, select, button')) el.tabIndex = -1;
  el.focus({ preventScroll: true });
  el.scrollIntoView({ block: 'center' });
}
