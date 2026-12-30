/* Nhập dự án, nhà đất từ Excel: tải mẫu, chọn tệp, xem trước, thực hiện (mục 19.3.9, 19.6.1). */
import { useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link } from 'react-router';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { maHoaTenTep } from '@/components/nhap/ten-tep';
import { GOC_DON_VI, taiTepTaiSan } from '@/components/tai-san/chung';
import { BangXemTruocTaiSan, BuocNhap, LoiNhacMat, Nut, NutChonTep, ThongBao, TieuDeTrang } from '@/components/ui';
import type { DongXemTruocTaiSan, XemTruocTaiSan } from '@/core/kieu';
import { useGiuTieuDiem } from '@/hooks/use-giu-tieu-diem';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const BUOC = [{ nhan: 'Tải tệp mẫu' }, { nhan: 'Chọn tệp' }, { nhan: 'Xem trước' }];
const KIEU_XLSX = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet';
const TOI_DA_BYTE = 5 * 1024 * 1024;
const MA_LAM_LAI = ['CONFLICT', 'INVALID_STATE', 'NOT_FOUND', 'GONE'];

function loiChonTep(tep: File): string | null {
  if (!tep.name.toLocaleLowerCase('vi').endsWith('.xlsx')) return 'Chỉ nhận tệp Excel đuôi .xlsx.';
  return tep.size > TOI_DA_BYTE ? 'Tệp lớn quá 5 MB.' : null;
}

function ketQua(d: DongXemTruocTaiSan): { loai: 'ok' | 'loi' | 'canh'; chu: string } {
  if (d.trangThai === 'LOI') return { loai: 'loi', chu: `Lỗi: ${d.loi.map((l) => l.thongBao).join(' ')}` };
  if (d.coTheTrung.length > 0) return { loai: 'canh', chu: `Có thể trùng với ${d.coTheTrung.join(', ')}` };
  return { loai: 'ok', chu: 'Sẽ thêm' };
}

type Buoc = { loai: 'chon'; loi?: string } | { loai: 'xem'; xem: XemTruocTaiSan } | { loai: 'xong'; daThem: number };

export function TaiSanNhapExcelPage() {
  useTrang('Nhập từ Excel');
  const queryClient = useQueryClient();
  const [s, setS] = useState<Buoc>({ loai: 'chon' });
  const [tep, setTep] = useState<File | null>(null);
  const [loiMau, setLoiMau] = useState<string | null>(null);
  const gui = useGui();
  const loiTep = tep ? loiChonTep(tep) : null;
  const oXong = useGiuTieuDiem<HTMLDivElement>(s.loai === 'xong' ? s.daThem : null);

  function xemTruoc() {
    if (!tep || loiTep) return;
    void gui.chay(async () => {
      const xem = await api.guiTep<XemTruocTaiSan>('/tai-san-cua-toi/nhap/xem-truoc', tep, {
        'Content-Type': KIEU_XLSX,
        'X-Ten-Tep': maHoaTenTep(tep.name),
      });
      setS({ loai: 'xem', xem });
    });
  }

  function thucHien(x: XemTruocTaiSan) {
    void gui.chay(async () => {
      try {
        const kq = await api.post<{ daThem: number }>(`/tai-san-cua-toi/nhap/${encodeURIComponent(x.id)}/thuc-hien`);
        setS({ loai: 'xong', daThem: kq.daThem });
        await queryClient.invalidateQueries({ queryKey: ['tai-san'] });
      } catch (e) {
        if (e instanceof ApiError && MA_LAM_LAI.includes(e.code)) {
          setTep(null);
          setS({ loai: 'chon', loi: e.code === 'NOT_FOUND' ? 'Bản xem trước không còn. Tải tệp lên lại.' : e.message });
          return;
        }
        throw e;
      }
    });
  }

  function chonLai(x?: XemTruocTaiSan) {
    // Không hủy được thì bản xem trước tự hết hạn.
    if (x) void api.xoa(`/tai-san-cua-toi/nhap/${encodeURIComponent(x.id)}`).catch(() => undefined);
    gui.xoaLoi();
    setTep(null);
    setS({ loai: 'chon' });
  }

  return (
    <>
      <TieuDeTrang tieu="Nhập từ Excel" />
      <Link className="lien-ket-dong" to={GOC_DON_VI}>
        Về danh sách dự án, nhà đất
      </Link>
      <BuocNhap buoc={BUOC} buocHienTai={s.loai === 'chon' ? (tep ? 2 : 1) : 3} />

      {s.loai === 'chon' && (
        <>
          {s.loi && <ThongBao loai="loi">{s.loi}</ThongBao>}
          <section className="khoi" aria-labelledby="buoc-mau">
            <h2 id="buoc-mau">1. Tải tệp mẫu</h2>
            <p>Ghi mỗi mục một dòng trong tệp mẫu. Mục đã xử lý xong không nhập được qua Excel: cập nhật từng mục sau.</p>
            <Nut onClick={() => taiTepTaiSan('/tai-san-cua-toi/tep-mau', 'mau-du-an-nha-dat.xlsx', setLoiMau)}>Tải tệp mẫu</Nut>
            {loiMau && <ThongBao loai="loi">{loiMau}</ThongBao>}
          </section>
          <section className="khoi" aria-labelledby="buoc-chon">
            <h2 id="buoc-chon">2. Chọn tệp đã ghi</h2>
            <NutChonTep
              nhan="Tệp danh mục"
              nhanNut="Chọn tệp Excel"
              accept={`.xlsx,${KIEU_XLSX}`}
              goiY="Tệp .xlsx, không quá 5 MB."
              loi={loiTep ?? undefined}
              onChange={(e) => {
                gui.xoaLoi();
                setS({ loai: 'chon' });
                setTep(e.target.files?.[0] ?? null);
              }}
            />
            <LoiNhacMat />
            {gui.loi !== null && <ThongBao loai="loi">{thongDiepLoi(gui.loi)}</ThongBao>}
            <Nut bien="chinh" onClick={xemTruoc} disabled={!tep || loiTep !== null} dangXuLy={gui.dangGui}>
              {gui.dangGui ? 'Đang đọc tệp...' : 'Xem trước'}
            </Nut>
          </section>
        </>
      )}

      {s.loai === 'xem' && (
        <section className="khoi" aria-labelledby="xem-truoc">
          <h2 id="xem-truoc">Xem trước</h2>
          <p>Chưa có mục nào được thêm.</p>
          {s.xem.chuaDoHet && (
            <ThongBao loai="luu-y">
              Tệp có nhiều tên gần giống nhau nên máy chưa so hết các dòng. Xem lại danh sách trước khi thêm.
            </ThongBao>
          )}
          <BangXemTruocTaiSan
            dong={s.xem.dong.map((d) => ({
              dong: d.soDong,
              loai: d.loai ?? '',
              ten: d.ten ?? '',
              diaBan: d.diaBan ?? '',
              phuongAn: d.phuongAn ?? '',
              han: d.hanXuLy ?? '',
              ketQua: ketQua(d),
            }))}
            tomTat={[
              `Sẽ thêm ${s.xem.dem.seTao} mục.`,
              s.xem.dem.loi > 0 ? `${s.xem.dem.loi} dòng lỗi, phải sửa tệp rồi tải lại.` : '',
              s.xem.dem.boQua > 0 ? `Bỏ qua ${s.xem.dem.boQua} dòng ví dụ.` : '',
            ]
              .filter(Boolean)
              .join(' ')}
            coLoi={s.xem.vuotSoMuc !== null || s.xem.dem.loi > 0 || s.xem.dem.seTao === 0}
            lyDoKhoa={
              s.xem.vuotSoMuc ?? (s.xem.dem.loi > 0 ? `Còn ${s.xem.dem.loi} dòng lỗi` : 'Không có dòng nào để thêm')
            }
            nhanNut={`Thêm ${s.xem.dem.seTao} mục vào danh mục`}
            dangThem={gui.dangGui}
            onThem={() => thucHien(s.xem)}
          />
          {gui.loi !== null && <ThongBao loai="loi">{thongDiepLoi(gui.loi)}</ThongBao>}
          <Nut disabled={gui.dangGui} onClick={() => chonLai(s.xem)}>
            Hủy, chọn tệp khác
          </Nut>
        </section>
      )}

      {s.loai === 'xong' && (
        <section className="khoi" aria-label="Kết quả">
          <div ref={oXong} tabIndex={-1}>
            <ThongBao loai="dat">Đã thêm {s.daThem} mục.</ThongBao>
          </div>
          <Link to={GOC_DON_VI}>Xem danh sách</Link>
          <Nut onClick={() => chonLai()}>Nhập tệp khác</Nut>
        </section>
      )}
    </>
  );
}
