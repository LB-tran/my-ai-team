/* Số liệu và biểu đồ (ARCHITECTURE.md mục 20.2.2 đến 20.2.5, 20.8). */
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link } from 'react-router';
import { api, ApiError } from '@app/lib/api-client';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { chuSo, o, PhamViNhapSo, phanTram, useLienKetSo, useThamSo } from '@/components/tong-hop/chung';
import { XuatBaoCao } from '@/components/tong-hop/xuat';
import { BangSoTongHop, BieuDoCotQuy, ChonKyTongHop, DaiLoaiDonVi, OChon } from '@/components/ui';
import type { OTuTinhTongHop, SoLieuTongHop, SoTuTinhTongHop } from '@/core/kieu';
import { tenKy, TEN_PHAM_VI_LOAI } from '@/core/nhan';

export function SoLieuPage() {
  const { tham, dat, soNguyen } = useThamSo();
  const kyId = soNguyen('kyId');
  const thamChiTieu = tham.get('chiTieu');
  const chiTieu = thamChiTieu && /^[A-Za-z0-9_]{1,20}$/.test(thamChiTieu) ? thamChiTieu : undefined;
  const q = useQuery({
    queryKey: ['tong-hop', 'so-lieu', kyId ?? null, chiTieu ?? null],
    queryFn: async ({ signal }) => {
      const doc = (query: { kyId?: string; chiTieu?: string }) => api.get<SoLieuTongHop>('/tong-hop/so-lieu', { query, signal });
      try {
        return await doc({ kyId, chiTieu });
      } catch (e) {
        // Kỳ vừa đổi không có ô đang chọn (ô mới thêm, hoặc đã ẩn): đọc lại với ô mặc định.
        if (chiTieu && e instanceof ApiError && e.status === 404) return doc({ kyId });
        throw e;
      }
    },
    placeholderData: keepPreviousData,
    refetchOnMount: 'always',
  });
  // Ô trả về khác ô trên địa chỉ: bỏ tham số để địa chỉ khớp với số đang xem.
  const oTra = q.isPlaceholderData ? undefined : q.data?.chiTieu.ma;
  useEffect(() => {
    if (chiTieu && oTra && oTra !== chiTieu) dat({ chiTieu: undefined });
  }, [chiTieu, oTra, dat]);
  return (
    <TaiDuLieu q={q}>
      {(d) => (
        <>
          {d.ky ? (
            <>
              <ChonKyTongHop
                ky={d.cacKy.map((k) => ({ id: k.id, nhan: tenKy(k) }))}
                kyChon={d.ky.id}
                onDoi={(id) => dat({ kyId: String(id) })}
              />
              <PhamViNhapSo da={d.soDonViDaXacNhan} tong={d.tongSoDonVi} soO={d.cacChiTieu.length} />
            </>
          ) : (
            <p>Chưa có kỳ báo cáo quý nào.</p>
          )}
          <OChon nhan="Số liệu" value={d.chiTieu.ma} onChange={(e) => dat({ chiTieu: e.target.value })}>
            {d.cacChiTieu.map((c) => (
              <option key={c.ma} value={c.ma}>
                {c.ma}. {c.ten}
              </option>
            ))}
          </OChon>
          <NoiDung d={d} />
          <XuatBaoCao cacKy={d.cacKy} ky={d.ky} />
        </>
      )}
    </TaiDuLieu>
  );
}

function NoiDung({ d }: { d: SoLieuTongHop }) {
  const lienKet = useLienKetSo();
  const n = d.noiDung;
  if (!n || !d.ky) return null;
  const kieu = d.chiTieu.kieu;
  // Đã có báo cáo xác nhận trong năm mà số suy ra vẫn trống là chưa tính được, không phải thiếu báo cáo.
  const rongCaNam = n.caNam.tinhDen !== null ? 'Chưa tính được' : 'Chưa có số liệu';
  return (
    <>
      <section className="khoi" aria-labelledby="bieu-do-quy">
        <h2 id="bieu-do-quy">
          {d.chiTieu.ten} ({d.chiTieu.donViTinh}) theo quý
        </h2>
        <div className="chong-khoi">
          <BieuDoCotQuy
            renderLienKet={lienKet}
            quy={n.cotQuy.map((c) => ({ nhan: c.ten, gia: c.so.giaTri, ...o(c.so, kieu) }))}
            cauSoSanh={n.cauSoSanh}
          />
          <BangSoTongHop
            tieu="Số đơn vị đã xác nhận của từng quý"
            renderLienKet={lienKet}
            cot={n.cotQuy.map((c) => c.ten)}
            dong={[{ nhan: 'Đơn vị', o: n.cotQuy.map((c) => o(c.soDonViDaXacNhan)) }]}
          />
        </div>
      </section>
      <section className="khoi" aria-labelledby="theo-loai">
        <h2 id="theo-loai">
          {tenKy(d.ky)} theo loại đơn vị
        </h2>
        <div className="chong-khoi">
          <DaiLoaiDonVi
            renderLienKet={lienKet}
            loai={n.theoLoai.map((l) => ({ ten: TEN_PHAM_VI_LOAI[l.loai], gia: l.so.giaTri, ...o(l.so, kieu) }))}
          />
          <BangSoTongHop
            tieu={`${d.chiTieu.ten} (${d.chiTieu.donViTinh})`}
            renderLienKet={lienKet}
            cot={['Tổng số', 'Đơn vị có số', 'Đơn vị chưa có số liệu']}
            dong={n.theoLoai.map((l) => ({
              nhan: TEN_PHAM_VI_LOAI[l.loai],
              o: [{ ...o(l.so, kieu), nhanRong: 'Chưa có số liệu' }, o(l.coSo), o(l.chuaCoSo)],
            }))}
            cong={[o(n.toanTinh.so, kieu), o(n.toanTinh.coSo), o(n.toanTinh.chuaCoSo)]}
            nhanCong="Cộng (báo cáo đã xác nhận)"
          />
          <p>
            <Link className="lien-ket-dong" to={`/bang-don-vi?kyId=${d.ky.id}`}>
              Xem bảng từng đơn vị
            </Link>
          </p>
        </div>
      </section>
      <SoTuTinhKhoi ds={n.soTuTinh} />
      <section className="khoi" aria-labelledby="ca-nam">
        <h2 id="ca-nam">Cả năm {n.caNam.nam}</h2>
        <div className="chong-khoi">
          <p>{n.caNam.tinhDen ? `Tính đến ${n.caNam.tinhDen}.` : 'Chưa có báo cáo được xác nhận trong năm.'}</p>
          <BangSoTongHop
            tieu={`${d.chiTieu.ten} (${d.chiTieu.donViTinh}), từ đầu năm`}
            renderLienKet={lienKet}
            cot={[...n.caNam.theoLoai.map((l) => TEN_PHAM_VI_LOAI[l.loai]), TEN_PHAM_VI_LOAI.TAT_CA]}
            dong={[
              {
                nhan: 'Từ đầu năm',
                o: [...n.caNam.theoLoai.map((l) => l.so), n.caNam.toanTinh].map((s) => ({ ...o(s, kieu), nhanRong: 'Chưa có số liệu' })),
              },
            ]}
          />
          <BangSoTongHop
            tieu="Số còn lại ở quý gần nhất đã xác nhận, không cộng dồn"
            renderLienKet={lienKet}
            cot={[TEN_PHAM_VI_LOAI.TAT_CA]}
            dong={[
              { nhan: 'Còn phải thu hồi (triệu đồng)', o: [{ ...o(n.caNam.conPhaiThuHoi, 'TIEN'), nhanRong: rongCaNam }] },
              { nhan: 'Đơn còn tồn', o: [{ ...o(n.caNam.donTon), nhanRong: rongCaNam }] },
            ]}
          />
        </div>
      </section>
    </>
  );
}

function SoTuTinhKhoi({ ds }: { ds: SoTuTinhTongHop[] }) {
  const lienKet = useLienKetSo();
  const oTuTinh = (kieu: string, x: OTuTinhTongHop) => {
    // Ô trống vì có đơn vị đã xác nhận mà không tính được thì nói đúng như vậy (khớp tệp Word, Excel).
    const nhanRong = (x.chuaTinhDuoc.giaTri ?? 0) > 0 ? 'Chưa tính được' : 'Chưa có số liệu';
    if (kieu === 'TY_LE') {
      const t = x.tyLe.tyLe;
      // Mẫu số 0: chữ thường, không bấm.
      return {
        chu: t ? phanTram(t) + (x.tamTinh ? ' (tạm tính)' : '') : null,
        khoa: t && t.mau !== 0 ? x.tyLe.khoa : null,
        nhanRong,
      };
    }
    const chu = chuSo(x.so.giaTri, kieu);
    return { chu: chu && x.tamTinh ? `${chu} (tạm tính)` : chu, khoa: x.so.khoa, nhanRong };
  };
  const nhan = (s: SoTuTinhTongHop) => (s.kieu === 'TIEN' ? `${s.ten} (triệu đồng)` : s.ten);
  const cot = [...(ds[0]?.theoLoai.map((l) => TEN_PHAM_VI_LOAI[l.loai]) ?? []), TEN_PHAM_VI_LOAI.TAT_CA];
  return (
    <section className="khoi" aria-labelledby="tu-tinh">
      <h2 id="tu-tinh">Số hệ thống tự tính</h2>
      <div className="chong-khoi">
        <BangSoTongHop
          tieu="Theo loại đơn vị"
          renderLienKet={lienKet}
          cot={cot}
          dong={ds.map((s) => ({ nhan: nhan(s), o: [...s.theoLoai, s.toanTinh].map((x) => oTuTinh(s.kieu, x)) }))}
        />
        <BangSoTongHop
          tieu="Số đơn vị tính được (cả tỉnh)"
          renderLienKet={lienKet}
          cot={['Tính được', 'Chưa tính được, không nằm trong tổng']}
          dong={ds.map((s) => ({ nhan: s.ten, o: [o(s.toanTinh.daTinh), o(s.toanTinh.chuaTinhDuoc)] }))}
        />
      </div>
    </section>
  );
}
