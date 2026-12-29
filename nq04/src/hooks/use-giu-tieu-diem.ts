import { useEffect, useRef } from 'react';

/**
 * Nút vừa bấm biến mất sau khi ghi xong (biểu chuyển sang chỉ xem, khối tải tệp đổi trạng thái) thì tiêu điểm rơi về
 * đầu trang. Đưa tiêu điểm tới `ref` khi `moc` đổi, chỉ khi người dùng không còn đứng ở phần tử nào.
 */
export function useGiuTieuDiem<T extends HTMLElement>(moc: unknown) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (moc === null || moc === undefined || moc === false) return;
    // Đợi hộp xác nhận đóng xong rồi mới xét.
    const hen = setTimeout(() => {
      if (document.activeElement === null || document.activeElement === document.body) ref.current?.focus();
    }, 0);
    return () => clearTimeout(hen);
  }, [moc]);
  return ref;
}
