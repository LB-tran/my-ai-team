/**
 * Phiên đăng nhập của trang. Thông tin phiên và token CSRF chỉ nằm trong bộ nhớ.
 * Máy chủ vẫn là nơi quyết định quyền; phía trình duyệt chỉ để hiện đúng mục.
 */
import { useQueryClient } from '@tanstack/react-query';
import type { QueryClient } from '@tanstack/react-query';
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import type { ReactNode } from 'react';
import type { PhienThongTin, Toi } from '@/core/kieu';
import type { QuyenHan } from '@/core/permissions';
import { quenBanNhapDaLuu } from './ban-nhap-da-luu';
import { api, ApiError, biGioiHan, datCsrfToken, datXuLyChung, thongDiepLoi } from './api-client';

/** Vì sao đang ở trạng thái chưa đăng nhập. */
export type LyDoRa = 'chua-dang-nhap' | 'chu-dong' | 'het-phien' | 'mat-phien';

interface TrangThaiPhien {
  trangThai: 'dang-tai' | 'da-dang-nhap' | 'chua' | 'loi';
  toi: Toi | null;
  loi: string | null;
  /** `loi` là câu máy chủ bảo chờ (429). */
  loiGioiHan?: boolean;
  lyDoRa: LyDoRa;
  /** Thời gian không thao tác của phiên vừa kết thúc, để ghi đúng số phút vào câu báo. */
  phutNhanRoiCu?: number;
}

interface NgheTaPhien extends TrangThaiPhien {
  taiLai: () => void;
  apDung: (p: PhienThongTin) => void;
  dangNhap: (tenDangNhap: string, matKhau: string) => Promise<void>;
  dangXuat: (lyDo?: LyDoRa) => Promise<void>;
  coQuyenHan: (q: QuyenHan) => boolean;
  /** Đang giữ thứ chỉ có một lần (danh sách giao tài khoản chưa tải): đăng xuất phải hỏi lại. */
  viecDoDang: () => boolean;
  datViecDoDang: (co: boolean) => void;
}

/** Bỏ mọi dữ liệu đã tải của người trước; giữ tình trạng dữ liệu mẫu (không cần đăng nhập). */
function boDuLieuDaTai(queryClient: QueryClient): void {
  queryClient.removeQueries({ predicate: (q) => q.queryKey[0] !== 'he-thong' });
}

const NguCanh = createContext<NgheTaPhien | null>(null);

export function PhienProvider({ children }: { children: ReactNode }) {
  const queryClient = useQueryClient();
  const [s, setS] = useState<TrangThaiPhien>({
    trangThai: 'dang-tai',
    toi: null,
    loi: null,
    lyDoRa: 'chua-dang-nhap',
  });
  const doDang = useRef(false);

  const apDung = useCallback((p: PhienThongTin) => {
    quenBanNhapDaLuu();
    datCsrfToken(p.csrfToken);
    setS({ trangThai: 'da-dang-nhap', toi: p.toi, loi: null, lyDoRa: 'chua-dang-nhap' });
  }, []);

  const xoaPhien = useCallback(
    (lyDoRa: LyDoRa) => {
      datCsrfToken(null);
      boDuLieuDaTai(queryClient);
      doDang.current = false;
      setS((cu) => ({
        trangThai: 'chua',
        toi: null,
        loi: null,
        lyDoRa,
        phutNhanRoiCu: cu.toi?.phutNhanRoi ?? cu.phutNhanRoiCu,
      }));
    },
    [queryClient],
  );

  const tai = useCallback(async () => {
    setS((cu) => ({ ...cu, trangThai: 'dang-tai', loi: null }));
    try {
      apDung(await api.get<PhienThongTin>('/auth/me', { boQuaXuLyChung: true }));
    } catch (loi) {
      if (loi instanceof ApiError && loi.status === 401) xoaPhien('chua-dang-nhap');
      else setS({ trangThai: 'loi', toi: null, loi: thongDiepLoi(loi), loiGioiHan: biGioiHan(loi), lyDoRa: 'chua-dang-nhap' });
    }
  }, [apDung, xoaPhien]);

  useEffect(() => {
    void tai();
  }, [tai]);

  useEffect(() => {
    datXuLyChung({
      matPhien: () => xoaPhien('mat-phien'),
      phaiDoiMatKhau: () =>
        setS((cu) => (cu.toi ? { ...cu, toi: { ...cu.toi, phaiDoiMatKhau: true } } : cu)),
    });
    return () => datXuLyChung({});
  }, [xoaPhien]);

  const dangNhap = useCallback(
    async (tenDangNhap: string, matKhau: string) => {
      const p = await api.post<PhienThongTin>('/auth/login', { tenDangNhap, matKhau }, { boQuaXuLyChung: true });
      boDuLieuDaTai(queryClient);
      apDung(p);
    },
    [apDung, queryClient],
  );

  const dangXuat = useCallback(
    async (lyDo: LyDoRa = 'chu-dong') => {
      try {
        await api.post('/auth/logout', undefined, { boQuaXuLyChung: true });
      } catch (loi) {
        // Chủ động đăng xuất mà máy chủ chưa hủy được phiên thì phải báo, không giả là đã xong.
        if (lyDo === 'chu-dong' && !(loi instanceof ApiError && loi.status === 401)) throw loi;
      }
      xoaPhien(lyDo);
    },
    [xoaPhien],
  );

  const coQuyenHan = useCallback((q: QuyenHan) => s.toi?.quyenHan.includes(q) ?? false, [s.toi]);
  const viecDoDang = useCallback(() => doDang.current, []);
  const datViecDoDang = useCallback((co: boolean) => {
    doDang.current = co;
  }, []);

  const giaTri = useMemo<NgheTaPhien>(
    () => ({ ...s, taiLai: () => void tai(), apDung, dangNhap, dangXuat, coQuyenHan, viecDoDang, datViecDoDang }),
    [s, tai, apDung, dangNhap, dangXuat, coQuyenHan, viecDoDang, datViecDoDang],
  );

  return <NguCanh.Provider value={giaTri}>{children}</NguCanh.Provider>;
}

export function usePhien(): NgheTaPhien {
  const c = useContext(NguCanh);
  if (!c) throw new Error('usePhien phải nằm trong PhienProvider.');
  return c;
}

/** Dùng trong trang đã qua cổng đăng nhập: chắc chắn có `toi`. */
export function useToi(): Toi {
  const { toi } = usePhien();
  if (!toi) throw new Error('Trang này cần đăng nhập.');
  return toi;
}
