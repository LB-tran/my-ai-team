import { keepPreviousData, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { api, thongDiepLoi } from '@app/lib/api-client';
import { dinhDangNgayGio, dinhDangSo } from '@app/lib/dinh-dang';
import { useToi } from '@app/lib/phien';
import { BaoLoi } from '@/components/chung/bao-loi';
import { NhanTaiKhoan } from '@/components/chung/nhan-tai-khoan';
import { TaiDuLieu } from '@/components/chung/tai-du-lieu';
import { ThanhQuanTri } from '@/components/chung/thanh-quan-tri';
import { HopRoiTrang } from '@/components/phieu/hop-roi-trang';
import { KhoiTaiPhieu } from '@/components/phieu/khoi-tai-phieu';
import { FormCapTaiKhoan } from '@/components/tai-khoan/form-cap-tai-khoan';
import {
  BangDuLieu,
  HopXacNhan,
  BoLoc,
  MatKhauTam,
  NhomNut,
  Nut,
  OChon,
  OTimKiem,
  PhanTrang,
  ThongBao,
  TieuDeTrang,
} from '@/components/ui';
import type { HopXacNhanProps } from '@/components/ui';
import { CAC_LOAI_DON_VI, CAC_QUYEN, CAC_TRANG_THAI_TAI_KHOAN } from '@/core/kieu';
import type { PhieuGiao, TaiKhoan } from '@/core/kieu';
import { TEN_LOAI_DON_VI, TEN_QUYEN, TEN_TRANG_THAI_TAI_KHOAN } from '@/core/nhan';
import { useChanRoiTrang } from '@/hooks/use-chan-roi-trang';
import { useGui } from '@/hooks/use-gui';
import { useTrang } from '@/hooks/use-trang';
import { useTre } from '@/hooks/use-tre';

const CO_TRANG = 20;
const TOI_DA_CHON = 500;
const KHOA_DANH_SACH = ['quan-tri', 'tai-khoan'] as const;

type ThaoTac =
  | { loai: 'khoa' | 'mo-khoa' | 'dat-lai'; taiKhoan: TaiKhoan }
  | { loai: 'cap-lai'; ids: number[] };

/** Kết quả chỉ hiện một lần: chỉ nằm trong trạng thái của trang này. */
export interface MatKhauVuaCap {
  taiKhoan: TaiKhoan;
  matKhauTam: string;
}

function tenCua(t: TaiKhoan): string {
  return t.donVi?.ten ?? t.hoTen ?? t.tenDangNhap;
}

export function TaiKhoanQuanTriPage() {
  useTrang('Quản trị tài khoản');
  const toi = useToi();
  const queryClient = useQueryClient();

  const [tim, setTim] = useState('');
  const [quyen, setQuyen] = useState('');
  const [loaiDonVi, setLoaiDonVi] = useState('');
  const [trangThai, setTrangThai] = useState('');
  const [trang, setTrang] = useState(1);
  const timTre = useTre(tim.trim());
  const [daChon, setDaChon] = useState<Set<string>>(new Set());

  const [moForm, setMoForm] = useState(false);
  const [thaoTac, setThaoTac] = useState<ThaoTac | null>(null);
  const [thongBao, setThongBao] = useState<string | null>(null);
  const [matKhau, setMatKhau] = useState<MatKhauVuaCap | null>(null);
  const [phieu, setPhieu] = useState<{ token: string; soTaiKhoan: number; conGiu: boolean } | null>(null);
  const { dangGui, loi, chay, xoaLoi } = useGui();
  // Còn thứ chỉ hiện một lần (danh sách chưa tải hoặc mật khẩu tạm chưa ghi lại) thì hỏi lại trước khi rời trang.
  const chan = useChanRoiTrang((phieu?.conGiu ?? false) || matKhau !== null);
  const vungKetQua = useRef<HTMLDivElement>(null);

  // Sau khi hộp xác nhận đã đóng (và trả tiêu điểm), đưa tiêu điểm tới kết quả ở đầu trang.
  const choXemKetQua = useRef(false);
  useEffect(() => {
    if (!choXemKetQua.current || thaoTac !== null) return;
    choXemKetQua.current = false;
    vungKetQua.current?.focus({ preventScroll: true });
    vungKetQua.current?.scrollIntoView({ block: 'start' });
  });

  const q = useQuery({
    queryKey: [...KHOA_DANH_SACH, trang, quyen, loaiDonVi, trangThai, timTre],
    queryFn: ({ signal }) =>
      api.getTrang<TaiKhoan>('/quan-tri/tai-khoan', {
        signal,
        query: { page: trang, pageSize: CO_TRANG, quyen, loaiDonVi, trangThai, tuKhoa: timTre },
      }),
    placeholderData: keepPreviousData,
  });

  // Đổi bộ lọc thì bỏ chọn, để không thao tác nhầm lên dòng đang bị ẩn.
  function doiLoc(dat: (v: string) => void, v: string) {
    dat(v);
    setTrang(1);
    setDaChon(new Set());
  }

  function hoi(t: ThaoTac) {
    xoaLoi();
    setThongBao(null);
    setThaoTac(t);
  }

  function thucHien() {
    const t = thaoTac;
    if (!t) return;
    choXemKetQua.current = true;
    void chay(async () => {
      try {
        if (t.loai === 'cap-lai') {
          const r = await api.post<{ soTaiKhoan: number; phieu: PhieuGiao }>('/quan-tri/tai-khoan/cap-lai-hang-loat', {
            ids: t.ids,
          });
          setMatKhau(null);
          setPhieu({ token: r.phieu.token, soTaiKhoan: r.soTaiKhoan, conGiu: true });
          setDaChon(new Set());
        } else if (t.loai === 'dat-lai') {
          const r = await api.post<MatKhauVuaCap>(`/quan-tri/tai-khoan/${t.taiKhoan.id}/dat-lai-mat-khau`);
          setMatKhau(r);
        } else {
          await api.post<TaiKhoan>(`/quan-tri/tai-khoan/${t.taiKhoan.id}/${t.loai}`);
          setThongBao(
            t.loai === 'khoa'
              ? `Đã khóa tài khoản ${t.taiKhoan.tenDangNhap}.`
              : `Đã mở khóa tài khoản ${t.taiKhoan.tenDangNhap}.`,
          );
        }
      } finally {
        await queryClient.invalidateQueries({ queryKey: KHOA_DANH_SACH });
      }
    }).finally(() => setThaoTac(null));
  }

  function chonDong(khoa: string, chon: boolean) {
    if (khoa === String(toi.id)) return;
    setDaChon((cu) => {
      const moi = new Set(cu);
      if (!chon) moi.delete(khoa);
      else if (moi.size < TOI_DA_CHON) moi.add(khoa);
      return moi;
    });
  }

  const chuaTaiPhieu = phieu?.conGiu ?? false;

  return (
    <>
      <TieuDeTrang
        tieu="Quản trị tài khoản"
        hanhDong={
          <Nut bien="chinh" aria-expanded={moForm} onClick={() => setMoForm((v) => !v)}>
            {moForm ? 'Đóng phần cấp tài khoản' : 'Cấp tài khoản của Ban'}
          </Nut>
        }
      />
      <ThanhQuanTri />

      {moForm && (
        <FormCapTaiKhoan
          onXong={(r) => {
            choXemKetQua.current = true;
            setMatKhau(r);
            setThongBao(null);
            setMoForm(false);
            void queryClient.invalidateQueries({ queryKey: KHOA_DANH_SACH });
          }}
        />
      )}

      <div ref={vungKetQua} tabIndex={-1} className="truong">
        {thongBao && <ThongBao loai="dat">{thongBao}</ThongBao>}
        <BaoLoi loi={loi} />
        {matKhau && (
          <>
            <MatKhauTam
              matKhau={matKhau.matKhauTam}
              tenTaiKhoan={`${tenCua(matKhau.taiKhoan)} (tên đăng nhập: ${matKhau.taiKhoan.tenDangNhap})`}
            />
            <Nut onClick={() => setMatKhau(null)}>Đã ghi lại, ẩn mật khẩu</Nut>
          </>
        )}
        {phieu && (
          <section className="khoi">
            <h2>Đã cấp lại mật khẩu cho {dinhDangSo(phieu.soTaiKhoan)} tài khoản</h2>
            <KhoiTaiPhieu
              key={phieu.token}
              token={phieu.token}
              onKetThuc={() => setPhieu((cu) => (cu ? { ...cu, conGiu: false } : cu))}
            />
          </section>
        )}
      </div>

      <section className="khoi">
        <BoLoc ariaLabel="Bộ lọc tài khoản">
          <OTimKiem
            nhan="Tìm tên đăng nhập, đơn vị, họ tên"
            placeholder="Không cần gõ dấu"
            maxLength={100}
            value={tim}
            onChange={(e) => doiLoc(setTim, e.target.value)}
          />
          <OChon nhan="Quyền" value={quyen} onChange={(e) => doiLoc(setQuyen, e.target.value)}>
            <option value="">Tất cả quyền</option>
            {CAC_QUYEN.map((x) => (
              <option key={x} value={x}>
                {TEN_QUYEN[x]}
              </option>
            ))}
          </OChon>
          <OChon nhan="Loại đơn vị" value={loaiDonVi} onChange={(e) => doiLoc(setLoaiDonVi, e.target.value)}>
            <option value="">Tất cả loại</option>
            {CAC_LOAI_DON_VI.map((x) => (
              <option key={x} value={x}>
                {TEN_LOAI_DON_VI[x]}
              </option>
            ))}
          </OChon>
          <OChon nhan="Trạng thái" value={trangThai} onChange={(e) => doiLoc(setTrangThai, e.target.value)}>
            <option value="">Tất cả trạng thái</option>
            {CAC_TRANG_THAI_TAI_KHOAN.map((x) => (
              <option key={x} value={x}>
                {TEN_TRANG_THAI_TAI_KHOAN[x]}
              </option>
            ))}
          </OChon>
        </BoLoc>

        <TaiDuLieu q={q}>
          {({ data, meta }) => (
            <>
              <div className="nhom-nut">
                <Nut
                  onClick={() => data.forEach((t) => chonDong(String(t.id), true))}
                  disabled={data.every((t) => t.id === toi.id || daChon.has(String(t.id)))}
                >
                  Chọn cả trang này
                </Nut>
                <Nut onClick={() => setDaChon(new Set())} disabled={daChon.size === 0}>
                  Bỏ chọn
                </Nut>
                <Nut
                  bien="chinh"
                  disabled={daChon.size === 0 || chuaTaiPhieu || dangGui}
                  lyDoKhoa={chuaTaiPhieu ? 'Tải danh sách vừa tạo trước.' : undefined}
                  onClick={() => hoi({ loai: 'cap-lai', ids: [...daChon].map(Number) })}
                >
                  Cấp lại mật khẩu cho {dinhDangSo(daChon.size)} tài khoản đã chọn
                </Nut>
              </div>
              <BangDuLieu
                caption={`Danh sách tài khoản: ${dinhDangSo(meta.total)} tài khoản`}
                dong={data}
                khoaDong={(t) => String(t.id)}
                rongNoiDung="Không có tài khoản nào phù hợp."
                chonDuoc={{
                  daChon,
                  onDoi: chonDong,
                  nhanChon: (t) => `Chọn tài khoản ${t.tenDangNhap}`,
                  khoaDong: (t) => (t.id === toi.id ? 'Tài khoản đang dùng' : null),
                }}
                cot={[
                  { khoa: 'ten', tieu: 'Tên đăng nhập', cotDau: true, hienThi: (t) => t.tenDangNhap },
                  // Quyền nằm chung ô để các cột đủ rộng cho nhãn trạng thái và nút.
                  {
                    khoa: 'dv',
                    tieu: 'Đơn vị hoặc họ tên, quyền',
                    hienThi: (t) => (
                      <>
                        {tenCua(t)}
                        <div className="nho">Quyền: {TEN_QUYEN[t.quyen]}</div>
                      </>
                    ),
                  },
                  {
                    khoa: 'tt',
                    tieu: 'Trạng thái, đăng nhập lần cuối',
                    hienThi: (t) => (
                      <>
                        <NhanTaiKhoan trangThai={t.trangThai} khoaDen={t.khoaDen} />
                        {t.dangNhapCuoiLuc && <div className="nho">Lần cuối: {dinhDangNgayGio(t.dangNhapCuoiLuc)}</div>}
                      </>
                    ),
                  },
                  {
                    khoa: 'viec',
                    tieu: 'Thao tác',
                    hienThi: (t) =>
                      t.id === toi.id ? (
                        <span className="nho">Đổi ở mục "Đổi mật khẩu".</span>
                      ) : (
                        <NhomNut>
                          {t.trangThai === 'BI_KHOA' || t.trangThai === 'TAM_KHOA' ? (
                            <Nut disabled={dangGui} onClick={() => hoi({ loai: 'mo-khoa', taiKhoan: t })}>
                              Mở khóa
                            </Nut>
                          ) : null}
                          {t.trangThai !== 'BI_KHOA' && (
                            <Nut bien="nguy" disabled={dangGui} onClick={() => hoi({ loai: 'khoa', taiKhoan: t })}>
                              Khóa
                            </Nut>
                          )}
                          <Nut disabled={dangGui} onClick={() => hoi({ loai: 'dat-lai', taiKhoan: t })}>
                            Đặt lại mật khẩu
                          </Nut>
                        </NhomNut>
                      ),
                  },
                ]}
              />
              <PhanTrang trang={trang} tongTrang={Math.max(1, Math.ceil(meta.total / meta.pageSize))} onDoi={setTrang} />
            </>
          )}
        </TaiDuLieu>
      </section>

      <HopXacNhan
        mo={thaoTac !== null}
        dangXuLy={dangGui}
        onHuy={() => setThaoTac(null)}
        onXacNhan={thucHien}
        {...noiDungHop(thaoTac)}
      />
      <HopRoiTrang chan={chan} coDanhSach={phieu?.conGiu ?? false} coMatKhau={matKhau !== null} />
    </>
  );
}

function noiDungHop(
  t: ThaoTac | null,
): Pick<HopXacNhanProps, 'tieu' | 'nhanNutNguyHiem' | 'children' | 'bienXacNhan'> {
  if (!t) return { tieu: '', nhanNutNguyHiem: '', children: '' };
  if (t.loai === 'cap-lai') {
    return {
      tieu: `Cấp lại mật khẩu cho ${dinhDangSo(t.ids.length)} tài khoản?`,
      nhanNutNguyHiem: 'Cấp lại mật khẩu',
      children:
        'Mật khẩu đang dùng của các tài khoản này mất hiệu lực ngay, người đang đăng nhập bị đăng xuất. Danh sách mật khẩu tạm chỉ tải được một lần. Không hoàn lại được.',
    };
  }
  const ten = t.taiKhoan.tenDangNhap;
  if (t.loai === 'khoa') {
    return {
      tieu: `Khóa tài khoản ${ten}?`,
      nhanNutNguyHiem: 'Khóa tài khoản',
      children: `${tenCua(t.taiKhoan)} sẽ bị đăng xuất và không đăng nhập được cho tới khi quản trị mở khóa.`,
    };
  }
  if (t.loai === 'mo-khoa') {
    return {
      tieu: `Mở khóa tài khoản ${ten}?`,
      nhanNutNguyHiem: 'Mở khóa',
      bienXacNhan: 'chinh',
      children: `${tenCua(t.taiKhoan)} sẽ đăng nhập lại được bằng mật khẩu đang có.`,
    };
  }
  return {
    tieu: `Đặt lại mật khẩu của ${ten}?`,
    nhanNutNguyHiem: 'Đặt lại mật khẩu',
    children:
      'Mật khẩu đang dùng mất hiệu lực ngay, người đang đăng nhập bị đăng xuất. Mật khẩu tạm mới chỉ hiện một lần. Không hoàn lại được.',
  };
}
