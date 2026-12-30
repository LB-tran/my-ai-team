/* Các khối của trang Tổng quan (mục 20.2, 20.8). Mọi số và thứ tự lấy nguyên từ máy chủ. */
import { Link } from 'react-router';
import { BangSoTongHop, KhoiViecCanXuLyTruoc, ThanhTienDo, VongTinhHinhBaoCao } from '@/components/ui';
import type { MaViecCanXuLy, TinhHinhKy, TongQuan, ViecChungTongHop } from '@/core/kieu';
import { tenKy, TEN_LOAI_TAI_SAN, TEN_PHAM_VI_LOAI, TEN_TINH_TRANG_KHAI, TEN_TINH_TRANG_NOP } from '@/core/nhan';
import { o, So, useLienKetSo } from './chung';

const COT_NOP = [
  TEN_TINH_TRANG_NOP.DA_XAC_NHAN,
  TEN_TINH_TRANG_NOP.DA_GUI,
  TEN_TINH_TRANG_NOP.TRA_LAI,
  TEN_TINH_TRANG_NOP.CHUA_NOP,
  'Nộp sau hạn',
  'Số đơn vị',
];

function BangTinhHinh({ tieu, d }: { tieu: string; d: TinhHinhKy }) {
  const lienKet = useLienKetSo();
  return (
    <BangSoTongHop
      tieu={tieu}
      renderLienKet={lienKet}
      cot={COT_NOP}
      dong={d.dong.map((h) => ({
        nhan: TEN_PHAM_VI_LOAI[h.loai],
        o: [h.daXacNhan, h.daGui, h.traLai, h.chuaNop, h.nopSauHan, h.tong].map((s) => o(s)),
      }))}
    />
  );
}

export function TinhHinhBaoCao({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  const tat = d.baoCao?.dong.find((h) => h.loai === 'TAT_CA');
  return (
    <section className="khoi chong-khoi" aria-labelledby="tinh-hinh">
      <h2 id="tinh-hinh">Tình hình báo cáo</h2>
      {d.baoCao && tat && (
        <>
          <VongTinhHinhBaoCao
            giua={`${tat.daXacNhan.giaTri ?? 0}/${tat.tong.giaTri ?? 0}`}
            renderLienKet={lienKet}
            doan={(
              [
                ['DA_XAC_NHAN', tat.daXacNhan],
                ['DA_GUI', tat.daGui],
                ['TRA_LAI', tat.traLai],
                ['CHUA_NOP', tat.chuaNop],
              ] as const
            ).map(([ma, s]) => ({ ma, nhan: TEN_TINH_TRANG_NOP[ma], so: s.giaTri ?? 0, khoa: s.khoa }))}
          />
          <BangTinhHinh tieu={`Báo cáo ${tenKy(d.baoCao.ky)} theo loại đơn vị`} d={d.baoCao} />
        </>
      )}
      {d.soLieuNen && <BangTinhHinh tieu={tenKy(d.soLieuNen.ky)} d={d.soLieuNen} />}
    </section>
  );
}

function ViecChung({ v, coKy }: { v: ViecChungTongHop; coKy: boolean }) {
  const lienKet = useLienKetSo();
  const ten = `${v.nhiemVu.ma}. ${v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung}`;
  const t = v.thuongXuyen;
  return (
    <>
      {v.nhom && (
        <ThanhTienDo
          tieu={ten}
          renderLienKet={lienKet}
          nhanPhai={v.tong.giaTri === null ? undefined : { chu: `${v.tong.giaTri} đơn vị`, khoa: v.tong.khoa }}
          nhom={v.nhom.map((n) => ({ ma: n.ma, nhan: n.ten, so: n.so.giaTri, khoa: n.so.khoa }))}
        />
      )}
      {t && t.nhacOQuyIV && <ThanhTienDo tieu={ten} kieu="NHAC_QUY_IV" nhom={[]} />}
      {t && !t.nhacOQuyIV && !coKy && (
        <p>
          {ten}: chưa có kỳ báo cáo quý nào. <So so={t.coViec} /> đơn vị có việc này.
        </p>
      )}
      {t && !t.nhacOQuyIV && coKy && (
        <div>
          <ThanhTienDo
            tieu={ten}
            kieu="HAI_DOAN"
            renderLienKet={lienKet}
            nhom={[
              { ma: 'HOAN_THANH', nhan: 'Đã báo cáo', so: t.daBaoCao.giaTri, khoa: t.daBaoCao.khoa },
              {
                ma: 'CHUA_CO_SO_LIEU',
                nhan: 'Chưa báo cáo hoặc báo cáo chưa được xác nhận',
                so: t.conLai.giaTri,
                khoa: t.conLai.khoa,
              },
            ]}
          />
          <p className="thanh-tien-do__cau">
            Đã báo cáo <So so={t.daBaoCao} />/<So so={t.daXacNhan} /> đơn vị đã xác nhận báo cáo; <So so={t.coViec} /> đơn vị
            có việc này.
          </p>
        </div>
      )}
    </>
  );
}

export function MuoiViecChung({ d }: { d: TongQuan }) {
  return (
    <section className="khoi chong-khoi" aria-labelledby="viec-chung">
      <h2 id="viec-chung">Việc chung</h2>
      {d.viecChung.map((v) => (
        <ViecChung key={v.nhiemVu.id} v={v} coKy={d.ky !== null} />
      ))}
    </section>
  );
}

export function ViecCanXuLyTruoc({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  const trongKy = d.ky ? `Trong ${tenKy(d.ky)}.` : 'Chưa có kỳ báo cáo quý nào.';
  const cau: Record<MaViecCanXuLy, string> = {
    VIEC_QUA_HAN: 'Tính đến hôm nay.',
    THIEU_BAN_KE_HOACH: 'Tính đến hôm nay.',
    VIEC_CHO_XAC_NHAN: 'Tính đến hôm nay.',
    BAO_CAO_CHO_XAC_NHAN: 'Ở các kỳ đang mở.',
    CHUA_NOP_BAO_CAO: trongKy,
    CHUA_XAC_NHAN_SO_LIEU_NEN: d.soLieuNen ? `${tenKy(d.soLieuNen.ky)}.` : 'Số liệu nền.',
    KHO_KHAN_DE_XUAT: trongKy,
    TAI_SAN_QUA_HAN: 'Tính đến hôm nay.',
  };
  return (
    <KhoiViecCanXuLyTruoc
      renderLienKet={lienKet}
      dong={d.viecCanXuLy.map((v) => ({
        nhan: v.ten,
        so: v.so.giaTri,
        khoa: v.so.khoa,
        cau: v.ghiChu ? `${trongKy.slice(0, -1)}: ${v.ghiChu}.` : cau[v.ma],
      }))}
    />
  );
}

export function ViecGiaoRieng({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  // Bốn số của danh mục không do đơn vị tạo nên: mở trang Danh mục nhiệm vụ.
  const DANH_MUC = 'danh-muc';
  const lienKetHoacDanhMuc = (khoa: string, chu: string) =>
    khoa === DANH_MUC ? (
      <Link className="so-bam" to="/nhiem-vu">
        {chu}
      </Link>
    ) : (
      lienKet(khoa, chu)
    );
  const danhMuc = (n: number) => ({ chu: String(n), khoa: DANH_MUC });
  const tenNhom = (n: TongQuan['viecRieng'][number]['nhom']) => `${n.muc}. ${n.ten}`;
  return (
    <section className="khoi chong-khoi" aria-labelledby="viec-rieng">
      <h2 id="viec-rieng">Việc giao riêng</h2>
      <BangSoTongHop
        tieu="Số việc trong danh mục"
        renderLienKet={lienKetHoacDanhMuc}
        cot={['Số đơn vị', 'Số việc', 'Có thời hạn', 'Mỗi quý', 'Mỗi năm']}
        dong={[
          ...d.viecRieng.map((n) => ({
            nhan: tenNhom(n.nhom),
            o: [o(n.soDonVi), danhMuc(n.soViec), danhMuc(n.coThoiHan), danhMuc(n.moiQuy), danhMuc(n.moiNam)],
          })),
          {
            nhan: 'Cộng theo danh mục',
            o: [
              { chu: null, nhanRong: '–' },
              danhMuc(d.viecRiengCong.soViec),
              danhMuc(d.viecRiengCong.coThoiHan),
              danhMuc(d.viecRiengCong.moiQuy),
              danhMuc(d.viecRiengCong.moiNam),
            ],
          },
        ]}
      />
      {d.viecRieng.map((n) => (
        <ThanhTienDo
          key={n.nhom.ma}
          tieu={`${tenNhom(n.nhom)}: việc có thời hạn của các đơn vị`}
          renderLienKet={lienKet}
          nhom={n.tinhTrang.map((t) => ({ ma: t.ma, nhan: t.ten, so: t.so.giaTri, khoa: t.so.khoa }))}
        />
      ))}
    </section>
  );
}

export function TaiSanToanTinhKhoi({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  return (
    <section className="khoi chong-khoi" aria-labelledby="tai-san-tong">
      <h2 id="tai-san-tong">Dự án, nhà đất</h2>
      <BangSoTongHop
        tieu="Số mục phải xử lý"
        renderLienKet={lienKet}
        cot={['Tổng số', 'Chưa có phương án', 'Đã có phương án', 'Đã xử lý xong', 'Quá hạn xử lý']}
        dong={d.taiSan.map((t) => ({
          nhan: TEN_LOAI_TAI_SAN[t.loai],
          o: [t.tong, t.chuaCoPhuongAn, t.daCoPhuongAn, t.daXuLyXong, t.quaHan].map((s) => o(s)),
        }))}
      />
      <BangSoTongHop
        tieu="Số đơn vị theo tình trạng khai"
        renderLienKet={lienKet}
        cot={[TEN_TINH_TRANG_KHAI.CO_MUC, TEN_TINH_TRANG_KHAI.KHONG_CO, TEN_TINH_TRANG_KHAI.CHUA_KHAI]}
        dong={d.taiSan.map((t) => ({
          nhan: TEN_LOAI_TAI_SAN[t.loai],
          o: [t.khai.coMuc, t.khai.khongCo, t.khai.chuaKhai].map((s) => o(s)),
        }))}
      />
      <p>
        <Link className="lien-ket-dong" to="/du-an-nha-dat?the=trung">
          Xem các mục có thể trùng
        </Link>
      </p>
    </section>
  );
}
