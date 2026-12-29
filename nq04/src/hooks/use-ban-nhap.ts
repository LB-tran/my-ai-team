/* Bản nháp tự lưu (ARCHITECTURE.md mục 17.3.10): ngừng gõ 20 giây thì gửi một lần, không gửi theo chu kỳ. */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api } from '@app/lib/api-client';
import { boNhoBanNhap, dangKyLuuNgay, ghiNhoBanNhap, ghiNhoLuuLoi } from '@app/lib/ban-nhap-da-luu';
import { dinhDangGio, dinhDangNgayGio } from '@app/lib/dinh-dang';
import type { BanNhap } from '@/core/kieu';

const CHO_NGUNG_GO = 20_000;
// Lỗi của bản nháp không được làm gián đoạn trang, kể cả 401: thao tác chính sẽ xử lý phiên.
const IM_LANG = { boQuaXuLyChung: true } as const;

interface TuyChon<T> {
  /** Biểu đang được sửa. */
  bat: boolean;
  /** Nội dung chưa lưu chính thức; null khi không có thay đổi. */
  noiDung: T | null;
  khoiPhuc: (duLieu: Record<string, unknown>) => void;
  /** Thời điểm gửi chính thức gần nhất: bản nháp cũ hơn thì bỏ. */
  guiLuc?: string | null;
}

export function useBanNhap<T extends object>(khoa: string, { bat, noiDung, khoiPhuc, guiLuc }: TuyChon<T>) {
  const [gioLuu, setGioLuu] = useState<string | null>(null);
  const [gioKhoiPhuc, setGioKhoiPhuc] = useState<string | null>(null);
  const duong = `/ban-nhap/${encodeURIComponent(khoa)}`;
  const chuoi = bat && noiDung ? JSON.stringify(noiDung) : null;

  const daGui = useRef<string | null>(null);
  const coTrenMayChu = useRef(false);
  const chuaGui = useRef<string | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Xếp hàng ghi và xóa, để lệnh xóa không bị lệnh ghi đến sau làm sống lại bản nháp.
  const hang = useRef<Promise<unknown>>(Promise.resolve());
  const moi = useRef({ khoiPhuc, chuoi });
  useEffect(() => {
    moi.current = { khoiPhuc, chuoi };
  });

  const gui = useCallback(
    (s: string) => {
      chuaGui.current = null;
      hang.current = hang.current.then(async () => {
        try {
          const b = await api.put<BanNhap>(duong, { duLieu: JSON.parse(s) as unknown }, IM_LANG);
          daGui.current = s;
          coTrenMayChu.current = true;
          ghiNhoBanNhap(khoa);
          setGioLuu(dinhDangGio(b.capNhatLuc));
        } catch {
          ghiNhoLuuLoi(khoa); // lần gõ sau thử lại
        }
      });
    },
    [duong, khoa],
  );

  const xoa = useCallback(() => {
    clearTimeout(hen.current);
    chuaGui.current = null;
    daGui.current = null;
    setGioLuu(null);
    setGioKhoiPhuc(null);
    hang.current = hang.current.then(async () => {
      if (!coTrenMayChu.current) return;
      try {
        await api.xoa(duong, IM_LANG);
        coTrenMayChu.current = false;
        boNhoBanNhap(khoa);
      } catch {
        /* bản nháp còn lại sẽ được ghi đè hoặc xóa ở lần sau */
      }
    });
  }, [duong, khoa]);

  // Mở biểu: có bản nháp thì điền lại, trừ khi người dùng đã kịp gõ.
  const daDoc = useRef(false);
  useEffect(() => {
    if (!bat || daDoc.current) return;
    let conDung = true;
    api
      .get<BanNhap>(duong, IM_LANG)
      .then((b) => {
        if (!conDung) return;
        daDoc.current = true;
        coTrenMayChu.current = true;
        if (guiLuc && b.capNhatLuc <= guiLuc) return xoa();
        ghiNhoBanNhap(khoa);
        if (moi.current.chuoi !== null) return;
        moi.current.khoiPhuc(b.duLieu);
        setGioKhoiPhuc(dinhDangNgayGio(b.capNhatLuc).split(' ').reverse().join(' '));
      })
      .catch(() => {
        /* 404: chưa có bản nháp */
      });
    return () => {
      conDung = false;
    };
  }, [bat, duong, khoa, guiLuc, xoa]);

  useEffect(() => {
    clearTimeout(hen.current);
    chuaGui.current = null;
    if (chuoi === null) {
      // Người dùng đã sửa lại đúng như dữ liệu đã lưu: bản nháp vừa gửi không còn ý nghĩa.
      if (daGui.current !== null) xoa();
      return;
    }
    if (chuoi === daGui.current) return;
    chuaGui.current = chuoi;
    hen.current = setTimeout(() => gui(chuoi), CHO_NGUNG_GO);
    return () => clearTimeout(hen.current);
  }, [chuoi, gui, xoa]);

  // Ngay trước khi tự đăng xuất: gửi nốt phần chưa lưu, không đợi đủ 20 giây.
  useEffect(
    () =>
      dangKyLuuNgay(() => {
        clearTimeout(hen.current);
        const s = moi.current.chuoi;
        if (s !== null && s !== daGui.current) gui(s);
        return hang.current;
      }),
    [gui],
  );

  // Rời biểu khi chưa đủ 20 giây: gửi nốt để nội dung không mất.
  useEffect(
    () => () => {
      if (chuaGui.current !== null) gui(chuaGui.current);
    },
    [gui],
  );

  return { gioLuu, gioKhoiPhuc, xoa };
}
