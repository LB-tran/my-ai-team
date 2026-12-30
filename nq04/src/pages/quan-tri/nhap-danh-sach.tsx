import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { api, ApiError, thongDiepLoi } from '@app/lib/api-client';
import { dinhDangSo } from '@app/lib/dinh-dang';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { BangXemTruoc } from '@/components/nhap/bang-xem-truoc';
import { BuocChonTep } from '@/components/nhap/buoc-chon-tep';
import { HopRoiTrang } from '@/components/phieu/hop-roi-trang';
import { KhoiTaiPhieu } from '@/components/phieu/khoi-tai-phieu';
import { BuocNhap, Nut, ThongBao, TieuDeTrang } from '@/components/ui';
import type { KetQuaNhap, XemTruoc } from '@/core/kieu';
import { useChanRoiTrang } from '@/hooks/use-chan-roi-trang';
import { useCoDuLieuMau } from '@/hooks/use-trang-thai-he-thong';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';

const BUOC = [{ nhan: 'Chọn tệp' }, { nhan: 'Xem trước' }, { nhan: 'Nhận danh sách' }];
const CAU_HET_HAN = 'Bản xem trước đã hết hạn sau 30 phút. Tải tệp lên lại.';

/** Toàn bộ trạng thái (kể cả token phiếu) chỉ nằm trong bộ nhớ của trang đang mở. */
type TrangThai =
  | { buoc: 1; loi?: string }
  | { buoc: 2; xem: XemTruoc }
  | { buoc: 3; ketQua: KetQuaNhap; conGiu: boolean };

export function NhapDanhSachPage() {
  const coDuLieuMau = useCoDuLieuMau();
  useTrang('Nhập danh sách từ Excel');
  const queryClient = useQueryClient();
  const [s, setS] = useState<TrangThai>({ buoc: 1 });
  const tao = useGui();
  const huy = useGui();
  const chan = useChanRoiTrang(tao.dangGui || (s.buoc === 3 && s.conGiu));

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [s.buoc]);

  // Hết hạn tính theo khoảng thời gian máy chủ cho, không phụ thuộc đồng hồ máy người dùng.
  const xem = s.buoc === 2 ? s.xem : null;
  const dangTao = tao.dangGui;
  const [hetHan, setHetHan] = useState(false);
  useEffect(() => {
    setHetHan(false);
    if (!xem) return;
    const con = Date.parse(xem.hetHanLuc) - Date.parse(xem.taoLuc);
    const hen = setTimeout(() => setHetHan(true), Number.isFinite(con) && con > 0 ? con : 30 * 60_000);
    return () => clearTimeout(hen);
  }, [xem]);
  useEffect(() => {
    if (hetHan && !dangTao && s.buoc === 2) setS({ buoc: 1, loi: CAU_HET_HAN });
  }, [hetHan, dangTao, s.buoc]);

  function thucHien(x: XemTruoc) {
    void tao.chay(async () => {
      try {
        const ketQua = await api.post<KetQuaNhap>(`/quan-tri/nhap-danh-sach/${encodeURIComponent(x.id)}/thuc-hien`);
        setS({ buoc: 3, ketQua, conGiu: true });
        await queryClient.invalidateQueries();
      } catch (e) {
        if (e instanceof ApiError && ['CONFLICT', 'INVALID_STATE', 'NOT_FOUND', 'GONE'].includes(e.code)) {
          setS({
            buoc: 1,
            loi: e.code === 'NOT_FOUND' ? 'Bản xem trước không còn. Tải tệp lên lại.' : e.message,
          });
          return;
        }
        throw e;
      }
    });
  }

  function chonTepKhac(x: XemTruoc) {
    void huy
      .chay(async () => {
        await api.post(`/quan-tri/nhap-danh-sach/${encodeURIComponent(x.id)}/huy`);
      })
      // Không hủy được thì bản xem trước tự hết hạn; vẫn cho chọn tệp khác.
      .finally(() => {
        tao.xoaLoi();
        setS({ buoc: 1 });
      });
  }

  return (
    <>
      <TieuDeTrang tieu="Nhập danh sách từ Excel" />
      <ThanhQuanTri />
      {coDuLieuMau && (
        <ThongBao loai="luu-y">
          Hệ thống đang có dữ liệu mẫu. Bản chính thì xóa dữ liệu mẫu trước khi nhập đơn vị thật.
        </ThongBao>
      )}
      <BuocNhap buoc={BUOC} buocHienTai={s.buoc} />

      {s.buoc === 1 && (
        <>
          {s.loi && <ThongBao loai="loi">{s.loi}</ThongBao>}
          <BuocChonTep
            onXong={(x) => {
              tao.xoaLoi();
              setS({ buoc: 2, xem: x });
            }}
          />
        </>
      )}

      {s.buoc === 2 && (
        <section className="khoi" aria-labelledby="xem-truoc">
          <h2 id="xem-truoc">Xem trước</h2>
          <p>Chưa có tài khoản nào được tạo.</p>
          <BangXemTruoc key={s.xem.id} xem={s.xem} />
          {tao.loi !== null && (
            <ThongBao loai="loi">
              {thongDiepLoi(tao.loi)} Kiểm tra trang "Tài khoản" trước khi làm lại.
            </ThongBao>
          )}
          {tao.dangGui && (
            <ThongBao loai="luu-y">Đang tạo tài khoản. Có thể mất tới một phút, không đóng trang.</ThongBao>
          )}
          <div className="nhom-nut">
            <Nut
              bien="chinh"
              dangXuLy={tao.dangGui}
              disabled={huy.dangGui}
              khoa={s.xem.dem.loi > 0 || s.xem.dem.seTao === 0}
              lyDoKhoa={
                s.xem.dem.loi > 0
                  ? `Còn ${dinhDangSo(s.xem.dem.loi)} dòng lỗi. Sửa trong tệp Excel rồi tải lên lại.`
                  : s.xem.dem.seTao === 0
                    ? 'Không có tài khoản nào cần tạo.'
                    : undefined
              }
              onClick={() => thucHien(s.xem)}
            >
              Tạo {dinhDangSo(s.xem.dem.seTao)} tài khoản
            </Nut>
            <Nut disabled={tao.dangGui} dangXuLy={huy.dangGui} onClick={() => chonTepKhac(s.xem)}>
              Hủy, chọn tệp khác
            </Nut>
          </div>
        </section>
      )}

      {s.buoc === 3 && (
        <section className="khoi" aria-labelledby="ket-qua">
          <h2 id="ket-qua">Kết quả</h2>
          <ThongBao loai="dat">Đã tạo {dinhDangSo(s.ketQua.daTao)} tài khoản.</ThongBao>
          <KhoiTaiPhieu
            token={s.ketQua.phieu.token}
            onKetThuc={() => setS((cu) => (cu.buoc === 3 ? { ...cu, conGiu: false } : cu))}
          />
          {!s.conGiu && <Nut onClick={() => setS({ buoc: 1 })}>Nhập tệp khác</Nut>}
        </section>
      )}

      <HopRoiTrang chan={chan} />
    </>
  );
}
