import { useCallback, useRef, useState } from 'react';

/**
 * Một thao tác gửi lên máy chủ: trạng thái đang xử lý, lỗi, chặn gửi hai lần.
 * Cố ý không dùng useMutation: kết quả (mật khẩu tạm, token phiếu) không được nằm trong bộ đệm.
 */
export function useGui() {
  const [dangGui, setDangGui] = useState(false);
  const [loi, setLoi] = useState<unknown>(null);
  const dang = useRef(false);

  const chay = useCallback(async (viec: () => Promise<void>): Promise<void> => {
    if (dang.current) return;
    dang.current = true;
    setDangGui(true);
    setLoi(null);
    try {
      await viec();
    } catch (e) {
      setLoi(e);
    } finally {
      dang.current = false;
      setDangGui(false);
    }
  }, []);

  const xoaLoi = useCallback(() => setLoi(null), []);

  return { dangGui, loi, chay, xoaLoi };
}
