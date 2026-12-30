import { useEffect, useRef } from 'react';
import { api, choTheoMayChu } from '@app/lib/api-client';

/** Chỉ lưu một mốc thời gian thao tác cuối, dùng chung giữa các thẻ. Không lưu gì khác. */
const KHOA_MOC = 'nq04.hoatDongCuoi';
const NHIP_BAO_TOI_DA = 5 * 60_000;
const NHIP_BAO_TOI_THIEU = 15_000;
const NHIP_GHI = 1_000;
const SU_KIEN = ['keydown', 'pointerdown', 'pointermove', 'touchstart', 'wheel', 'scroll', 'input'] as const;

function docMoc(): number {
  try {
    return Number(localStorage.getItem(KHOA_MOC)) || 0;
  } catch {
    return 0;
  }
}

function ghiMoc(moc: number): void {
  try {
    localStorage.setItem(KHOA_MOC, String(moc));
  } catch {
    /* trình duyệt chặn bộ nhớ: mỗi thẻ tự tính */
  }
}

/**
 * Theo dõi thao tác (ARCHITECTURE.md mục 6.4): có thao tác thì báo máy chủ, giãn cách bằng số nhỏ hơn giữa
 * 5 phút và một phần ba thời gian hết phiên (không dưới 15 giây);
 * đủ `phut` phút không thao tác ở mọi thẻ thì gọi `khiHet`. Không gọi gì khi người dùng ngồi yên.
 */
export function useHetPhien(phut: number, khiHet: () => void): void {
  const goiLai = useRef(khiHet);
  useEffect(() => {
    goiLai.current = khiHet;
  }, [khiHet]);

  useEffect(() => {
    const gioiHan = phut * 60_000;
    if (!(gioiHan > 0)) return;
    // Nhịp phải ngắn hơn hẳn thời gian hết phiên, nếu không người đang thao tác vẫn bị máy chủ đăng xuất.
    const nhipBao = Math.max(NHIP_BAO_TOI_THIEU, Math.min(NHIP_BAO_TOI_DA, gioiHan / 3));
    let cuaThe = Date.now();
    let lanBao = cuaThe;
    let lanGhi = cuaThe;
    let hen: ReturnType<typeof setTimeout> | undefined;
    let xong = false;
    ghiMoc(cuaThe);

    const mocCuoi = () => Math.max(cuaThe, docMoc());

    function kiem(): boolean {
      if (xong) return true;
      const con = mocCuoi() + gioiHan - Date.now();
      clearTimeout(hen);
      if (con <= 0) {
        xong = true;
        goiLai.current();
        return true;
      }
      hen = setTimeout(kiem, con + 50);
      return false;
    }

    function thaoTac() {
      // Kiểm trước khi ghi mốc mới: máy vừa thức dậy sau giờ nghỉ không được tính là còn phiên.
      if (xong) return;
      const gio = Date.now();
      if (gio - mocCuoi() >= gioiHan) {
        kiem();
        return;
      }
      cuaThe = gio;
      if (gio - lanGhi >= NHIP_GHI) {
        lanGhi = gio;
        ghiMoc(gio);
      }
      if (gio - lanBao >= nhipBao) {
        lanBao = gio;
        api.post('/auth/hoat-dong').catch((loi: unknown) => {
          // Mất phiên đã được xử lý chung; lỗi mạng thì lần thao tác sau báo lại.
          // Máy chủ bảo chờ (429) lâu hơn nhịp thường thì lùi lần báo kế tiếp cho đủ.
          lanBao = Math.max(lanBao, Date.now() + choTheoMayChu(loi) - nhipBao);
        });
      }
    }

    function hienLai() {
      if (document.visibilityState === 'visible') kiem();
    }

    const tuyChon = { capture: true, passive: true } as const;
    for (const s of SU_KIEN) window.addEventListener(s, thaoTac, tuyChon);
    document.addEventListener('visibilitychange', hienLai);
    kiem();
    return () => {
      clearTimeout(hen);
      for (const s of SU_KIEN) window.removeEventListener(s, thaoTac, tuyChon);
      document.removeEventListener('visibilitychange', hienLai);
    };
  }, [phut]);
}
