/* Bản nháp tự lưu (ARCHITECTURE.md mục 17.3.10): ngừng gõ 20 giây thì gửi một lần, không gửi theo chu kỳ.
   Chưa đọc được bản nháp đang có trên máy chủ thì không ghi gì lên đó, và biểu bị khóa (`chuaDoc`). */
import { useCallback, useEffect, useRef, useState } from 'react';
import { api, ApiError, choTheoMayChu } from '@app/lib/api-client';
import { boNhoBanNhap, dangKyLuuNgay, ghiNhoBanNhap, ghiNhoLuuLoi } from '@app/lib/ban-nhap-da-luu';
import { dinhDangGio, dinhDangNgayGio } from '@app/lib/dinh-dang';
import type { BanNhap } from '@/core/kieu';

const CHO_NGUNG_GO = 20_000;
/** Đường truyền treo thì sau ngần này coi như đọc hỏng, để người dùng còn bấm thử lại. */
const CHO_DOC_TOI_DA = 15_000;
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
  /** Nội dung vừa mang sang từ khóa này (đổi "Loại"): chỉ xóa bản nháp cũ sau khi đã ghi được sang khóa mới. */
  khoaCu?: string;
  daBoKhoaCu?: () => void;
}

/** Trả lời 200 nhưng thân không đúng dạng (lớp đứng trước trả sai) cũng là chưa đọc được. */
function laBanNhap(b: unknown): b is BanNhap {
  const x = b as Partial<BanNhap> | null | undefined;
  return typeof x?.capNhatLuc === 'string' && !Number.isNaN(Date.parse(x.capNhatLuc)) && typeof x.duLieu === 'object' && x.duLieu !== null;
}

export function useBanNhap<T extends object>(khoa: string, { bat, noiDung, khoiPhuc, guiLuc, khoaCu, daBoKhoaCu }: TuyChon<T>) {
  const [gioLuu, setGioLuu] = useState<string | null>(null);
  const [gioKhoiPhuc, setGioKhoiPhuc] = useState<string | null>(null);
  const [ketQuaDoc, setKetQuaDoc] = useState<{ khoa: string; loi: unknown } | null>(null);
  /** Khóa đã đọc được (có hoặc không có bản nháp). */
  const daDoc = useRef<string | null>(null);
  const duong = `/ban-nhap/${encodeURIComponent(khoa)}`;
  const chuoi = bat && noiDung ? JSON.stringify(noiDung) : null;

  const daGui = useRef<string | null>(null);
  const coTrenMayChu = useRef(false);
  const chuaGui = useRef<string | null>(null);
  const hen = useRef<ReturnType<typeof setTimeout>>(undefined);
  // Máy chủ bảo chờ (429): chưa tới mốc này thì không tự lưu nháp.
  const choDen = useRef(0);
  // Xếp hàng ghi và xóa, để lệnh xóa không bị lệnh ghi đến sau làm sống lại bản nháp.
  const hang = useRef<Promise<unknown>>(Promise.resolve());
  const moi = useRef({ khoiPhuc, chuoi });
  useEffect(() => {
    moi.current = { khoiPhuc, chuoi };
  });

  const conKhoaCu = useRef(khoaCu === khoa ? undefined : khoaCu);
  const baoDaBo = useRef(daBoKhoaCu);
  useEffect(() => {
    baoDaBo.current = daBoKhoaCu;
  });
  /** Xếp vào hàng ghi: xóa bản nháp ở khóa cũ, khi nội dung mang sang đã nằm ở khóa mới hoặc không còn cần. */
  const boKhoaCu = useCallback(() => {
    hang.current = hang.current.then(async () => {
      const cu = conKhoaCu.current;
      if (cu === undefined) return;
      try {
        await api.xoa(`/ban-nhap/${encodeURIComponent(cu)}`, IM_LANG);
        conKhoaCu.current = undefined;
        boNhoBanNhap(cu);
        baoDaBo.current?.();
      } catch {
        /* còn lại thì thử ở lượt ghi sau */
      }
    });
  }, []);

  const gui = useCallback(
    (s: string) => {
      chuaGui.current = null;
      if (daDoc.current !== khoa) return;
      hang.current = hang.current.then(async () => {
        try {
          const b = await api.put<BanNhap>(duong, { duLieu: JSON.parse(s) as unknown }, IM_LANG);
          daGui.current = s;
          coTrenMayChu.current = true;
          ghiNhoBanNhap(khoa);
          setGioLuu(dinhDangGio(b.capNhatLuc));
          boKhoaCu();
        } catch (e) {
          choDen.current = Date.now() + choTheoMayChu(e);
          ghiNhoLuuLoi(khoa); // lần gõ sau thử lại
        }
      });
    },
    [duong, khoa, boKhoaCu],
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
    boKhoaCu();
  }, [duong, khoa, boKhoaCu]);

  /** Máy chủ đã tự xóa bản nháp: chỉ quên nó ở trình duyệt, không gọi xóa, không gửi nốt. */
  const quen = useCallback(() => {
    clearTimeout(hen.current);
    chuaGui.current = null;
    daGui.current = null;
    coTrenMayChu.current = false;
    boNhoBanNhap(khoa);
    setGioLuu(null);
    setGioKhoiPhuc(null);
  }, [khoa]);

  // Mở biểu: có bản nháp thì điền lại, trừ khi người dùng đã kịp gõ.
  // Chỉ 404 NOT_FOUND là máy chủ trả lời rõ "không có bản nháp"; mọi lỗi khác đều là chưa đọc được.
  const [lanDoc, setLanDoc] = useState(0);
  useEffect(() => {
    if (!bat || daDoc.current === khoa) return;
    let conDung = true;
    const bo = new AbortController();
    const quaGio = setTimeout(() => bo.abort(), CHO_DOC_TOI_DA);
    const docDuoc = () => {
      daDoc.current = khoa;
      setKetQuaDoc({ khoa, loi: null });
    };
    api
      .get<BanNhap>(duong, { ...IM_LANG, signal: bo.signal })
      .then((b) => {
        if (!conDung) return;
        if (!laBanNhap(b)) throw new Error('thân bản nháp không đúng dạng');
        docDuoc();
        coTrenMayChu.current = true;
        if (guiLuc && b.capNhatLuc <= guiLuc) return xoa();
        ghiNhoBanNhap(khoa);
        if (moi.current.chuoi !== null) return;
        moi.current.khoiPhuc(b.duLieu);
        setGioKhoiPhuc(dinhDangNgayGio(b.capNhatLuc).split(' ').reverse().join(' '));
      })
      .catch((e: unknown) => {
        if (!conDung) return;
        if (e instanceof ApiError && e.status === 404 && e.code === 'NOT_FOUND') docDuoc();
        else {
          daDoc.current = null; // "Thử lại" phải đọc lại thật
          setKetQuaDoc({ khoa, loi: e });
        }
      })
      .finally(() => clearTimeout(quaGio));
    return () => {
      conDung = false;
      clearTimeout(quaGio);
      bo.abort();
    };
  }, [bat, duong, khoa, guiLuc, xoa, lanDoc]);

  const thuDocLai = useCallback(() => {
    setKetQuaDoc(null);
    setLanDoc((n) => n + 1);
  }, []);
  const ketQua = ketQuaDoc?.khoa === khoa ? ketQuaDoc : null;
  /** Biểu đang sửa được mà chưa biết trên máy chủ có bản nháp nào. */
  const chuaDoc = bat && (ketQua === null || ketQua.loi !== null);

  useEffect(() => {
    clearTimeout(hen.current);
    chuaGui.current = null;
    if (chuoi === null) {
      // Người dùng đã sửa lại đúng như dữ liệu đã lưu: bản nháp vừa gửi không còn ý nghĩa.
      if (daGui.current !== null) xoa();
      return;
    }
    if (chuoi === daGui.current) return;
    // Chưa đọc được thì chưa hẹn lưu; đọc được rồi thì hẹn (phần mang sang từ loại khác không mất lượt lưu).
    if (chuaDoc) return;
    chuaGui.current = chuoi;
    hen.current = setTimeout(() => gui(chuoi), Math.max(CHO_NGUNG_GO, choDen.current - Date.now()));
    return () => clearTimeout(hen.current);
  }, [chuoi, chuaDoc, gui, xoa]);

  /** Gửi ngay phần chưa lưu, không đợi đủ 20 giây. Đúng khi nội dung đang nhập dở đã nằm trên máy chủ. */
  const luuNgay = useCallback(async (): Promise<boolean> => {
    clearTimeout(hen.current);
    const s = moi.current.chuoi;
    if (s !== null && s !== daGui.current) gui(s);
    await hang.current;
    return s !== null && daGui.current === s;
  }, [gui]);

  // Đọc xong khóa mới thì ghi ngay phần mang sang (hoặc không còn gì để mang thì bỏ khóa cũ).
  useEffect(() => {
    if (chuaDoc || conKhoaCu.current === undefined) return;
    if (moi.current.chuoi === null) boKhoaCu();
    else void luuNgay();
  }, [chuaDoc, boKhoaCu, luuNgay]);

  // Ngay trước khi tự đăng xuất: gửi nốt phần chưa lưu. Trả về false khi còn nội dung chưa lên được máy chủ.
  useEffect(
    () =>
      dangKyLuuNgay(async () => {
        const conGo = moi.current.chuoi !== null;
        return (await luuNgay()) || !conGo;
      }),
    [luuNgay],
  );

  // Rời biểu khi chưa đủ 20 giây: gửi nốt để nội dung không mất.
  useEffect(
    () => () => {
      if (chuaGui.current !== null) gui(chuaGui.current);
    },
    [gui],
  );

  return { gioLuu, gioKhoiPhuc, xoa, quen, luuNgay, chuaDoc, loiDoc: ketQua?.loi ?? null, thuDocLai };
}
