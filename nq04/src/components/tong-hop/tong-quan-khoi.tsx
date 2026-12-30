/* Các khối của trang Tổng quan (mục 20.2, 20.8). Mọi số và thứ tự lấy nguyên từ máy chủ. */
import { Link, useLocation } from 'react-router';
import { BangSoTongHop, KhoiViecCanXuLyTruoc, ThanhTienDo, VongTinhHinhBaoCao } from '@/components/ui';
import type { MaViecCanXuLy, TinhHinhKy, TongQuan, ViecChungTongHop } from '@/core/kieu';
import { tenKy, TEN_LOAI_TAI_SAN, TEN_PHAM_VI_LOAI, TEN_TINH_TRANG_KHAI, TEN_TINH_TRANG_NOP } from '@/core/nhan';
import { chuSo, o, So, useLienKetSo } from './chung';

const COT_NOP = [
  TEN_TINH_TRANG_NOP.DA_XAC_NHAN,
  TEN_TINH_TRANG_NOP.DA_GUI,
  TEN_TINH_TRANG_NOP.TRA_LAI,
  TEN_TINH_TRANG_NOP.CHUA_NOP,
  'Nộp sau hạn',
  'Số đơn vị',
];

const tomTatTinhHinh = (h: TinhHinhKy['dong'][number]): string =>
  `${chuSo(h.tong.giaTri)} đơn vị, ${chuSo(h.chuaNop.giaTri)} ${TEN_TINH_TRANG_NOP.CHUA_NOP.toLowerCase()}`;

function BangTinhHinh({ tieu, d }: { tieu: string; d: TinhHinhKy }) {
  const lienKet = useLienKetSo();
  const cacO = (h: TinhHinhKy['dong'][number]) => [h.daXacNhan, h.daGui, h.traLai, h.chuaNop, h.nopSauHan, h.tong].map((s) => o(s));
  const tat = d.dong.find((h) => h.loai === 'TAT_CA');
  return (
    <BangSoTongHop
      tieu={tieu}
      renderLienKet={lienKet}
      cot={COT_NOP}
      gonTrenDienThoai
      dong={d.dong
        .filter((h) => h !== tat)
        .map((h) => ({
          nhan: TEN_PHAM_VI_LOAI[h.loai],
          tomTat: tomTatTinhHinh(h),
          o: cacO(h),
        }))}
      cong={tat && cacO(tat)}
      tomTatCong={tat && tomTatTinhHinh(tat)}
    />
  );
}

export function TinhHinhBaoCao({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  const tat = d.baoCao?.dong.find((h) => h.loai === 'TAT_CA');
  return (
    <section className="khoi" aria-labelledby="tinh-hinh">
      <h2 id="tinh-hinh">Tình hình báo cáo</h2>
      <div className="chong-khoi">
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
      </div>
    </section>
  );
}

function ViecChung({ v, coKy }: { v: ViecChungTongHop; coKy: boolean }) {
  const lienKet = useLienKetSo();
  const ten = `${v.nhiemVu.ma}. ${v.nhiemVu.tenRutGon ?? v.nhiemVu.noiDung}`;
  const t = v.thuongXuyen;
  // Vừa có thời hạn vừa lặp lại: một tiêu đề, hai thanh.
  const haiThanh = v.nhom !== null && t !== null;
  const nhanLap = v.nhiemVu.chuKy === 'MOI_NAM' ? 'Việc mỗi năm' : 'Việc mỗi quý';
  return (
    <>
      {v.nhom && (
        <ThanhTienDo
          tieu={ten}
          nhanPhu={haiThanh ? 'Việc có thời hạn' : undefined}
          renderLienKet={lienKet}
          nhanPhai={v.tong.giaTri === null ? undefined : { chu: `${v.tong.giaTri} đơn vị`, khoa: v.tong.khoa }}
          nhom={v.nhom.map((n) => ({ ma: n.ma, nhan: n.ten, so: n.so.giaTri, khoa: n.so.khoa }))}
        />
      )}
      {t && t.nhacOQuyIV && <ThanhTienDo
          tieu={haiThanh ? undefined : ten}
          nhanPhu={haiThanh ? nhanLap : undefined}
          kieu="NHAC_QUY_IV"
          nhom={[]}
        />}
      {t && !t.nhacOQuyIV && !coKy && (
        <p>
          {ten}: chưa có kỳ báo cáo quý nào. <So so={t.coViec} /> đơn vị có việc này.
        </p>
      )}
      {t && !t.nhacOQuyIV && coKy && (
        <div>
          <ThanhTienDo
            tieu={haiThanh ? undefined : ten}
            nhanPhu={haiThanh ? nhanLap : undefined}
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
    <section className="khoi" aria-labelledby="viec-chung">
      <h2 id="viec-chung">Việc chung</h2>
      <div className="chong-khoi">
        {d.viecChung.map((v) => (
          <ViecChung key={v.nhiemVu.id} v={v} coKy={d.ky !== null} />
        ))}
      </div>
    </section>
  );
}

export function ViecCanXuLyTruoc({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  const trongKy = d.ky ? `Trong ${tenKy(d.ky)}.` : 'Chưa có kỳ báo cáo quý nào.';
  const cau: Record<MaViecCanXuLy, string> = {
    VIEC_QUA_HAN:
      'Tính đến hôm nay. Chưa gồm đơn vị chưa khai gì về việc đã qua thời hạn; các việc đó nằm ở nhóm "Chưa có số liệu".',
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

/** Câu tóm tắt khi dòng còn đóng trên điện thoại; số lấy đúng từ các ô của dòng. */
function tomTatNhom(n: TongQuan['viecRieng'][number]): string {
  const dau = `${chuSo(n.soDonVi.giaTri)} đơn vị, ${n.soViec} việc`;
  const quaHan = n.tinhTrang.find((t) => t.ma === 'QUA_HAN');
  return quaHan ? `${dau}, ${chuSo(quaHan.so.giaTri)} ${quaHan.ten.toLowerCase()}` : dau;
}

export function ViecGiaoRieng({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  const { pathname, search } = useLocation();
  // Số của danh mục không do đơn vị tạo nên: mở trang Danh mục nhiệm vụ.
  const DANH_MUC = 'danh-muc';
  const lienKetHoacDanhMuc = (khoa: string, chu: string) => {
    const [loai, maNhom] = khoa.split(':');
    if (loai !== DANH_MUC) return lienKet(khoa, chu);
    return (
      <Link className="so-bam" to={maNhom ? `/nhiem-vu#nhom-${maNhom}` : '/nhiem-vu'} state={{ tu: pathname + search }}>
        {chu}
      </Link>
    );
  };
  const danhMuc = (n: number, maNhom?: string) => ({ chu: String(n), khoa: maNhom ? `${DANH_MUC}:${maNhom}` : DANH_MUC });
  // Chữ "–" ghi thẳng: ô trống ở dòng cộng sẽ bị hiểu là "Chưa có số liệu".
  const boTrong = { chu: '–' };
  // Tên và thứ tự các cột tình trạng theo máy chủ.
  const cotTinhTrang = d.viecRieng[0]?.tinhTrang ?? [];
  const cong = d.viecRiengCong;
  return (
    <section className="khoi" aria-labelledby="viec-rieng">
      <h2 id="viec-rieng">Việc giao riêng</h2>
      <div className="chong-khoi">
        <p>Tình trạng các việc có thời hạn, tính đến hôm nay. Mỗi việc của mỗi đơn vị tính là một.</p>
        <BangSoTongHop
          tieu="Việc giao riêng theo nhóm"
          renderLienKet={lienKetHoacDanhMuc}
          cot={['Đơn vị', 'Số việc', 'Có thời hạn', 'Mỗi quý', 'Mỗi năm', ...cotTinhTrang.map((t) => t.ten)]}
          gonTrenDienThoai
          dong={d.viecRieng.map((n) => ({
            nhan: `${n.nhom.muc}. ${n.nhom.ten}`,
            tomTat: tomTatNhom(n),
            o: [
              o(n.soDonVi),
              danhMuc(n.soViec, n.nhom.ma),
              danhMuc(n.coThoiHan, n.nhom.ma),
              danhMuc(n.moiQuy, n.nhom.ma),
              danhMuc(n.moiNam, n.nhom.ma),
              ...cotTinhTrang.map((c) => {
                const t = n.tinhTrang.find((x) => x.ma === c.ma);
                return t ? o(t.so) : boTrong;
              }),
            ],
          }))}
          // Các cột tình trạng không cộng theo danh mục.
          cong={[
            boTrong,
            danhMuc(cong.soViec),
            danhMuc(cong.coThoiHan),
            danhMuc(cong.moiQuy),
            danhMuc(cong.moiNam),
            ...cotTinhTrang.map(() => boTrong),
          ]}
          nhanCong="Cộng theo danh mục"
          tomTatCong={`${cong.soViec} việc, ${cong.coThoiHan} có thời hạn`}
        />
      </div>
    </section>
  );
}

export function TaiSanToanTinhKhoi({ d }: { d: TongQuan }) {
  const lienKet = useLienKetSo();
  return (
    <section className="khoi" aria-labelledby="tai-san-tong">
      <h2 id="tai-san-tong">Dự án, nhà đất</h2>
      <div className="chong-khoi">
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
      </div>
    </section>
  );
}
