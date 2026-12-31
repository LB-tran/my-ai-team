import { useEffect, useRef } from 'react';

/**
 * Nút vừa bấm biến mất sau khi ghi xong (biểu chuyển sang chỉ xem, khối tải tệp đổi trạng thái) thì tiêu điểm rơi về
 * đầu trang. Đưa tiêu điểm tới `ref` khi `moc` đổi, chỉ khi người dùng không còn đứng ở phần tử nào (hoặc còn ở nút
 * của dải dính đáy; `tuNut`: còn đứng ở một nút bất kỳ), và cuộn để `ref` không nằm ngoài màn hình hay dưới dải đó.
 */
export function useGiuTieuDiem<T extends HTMLElement>(moc: unknown, { tuNut = false } = {}) {
  const ref = useRef<T>(null);
  useEffect(() => {
    if (moc === null || moc === undefined || moc === false) return;
    // Đợi hộp xác nhận đóng xong rồi mới xét.
    const hen = setTimeout(() => {
      const o = ref.current;
      const dang = document.activeElement;
      const dai = document.querySelector('.dai-gui');
      const roi = dang === null || dang === document.body || dai?.contains(dang) || (tuNut && dang.tagName === 'BUTTON');
      if (!o || !roi) return;
      o.focus();
      const khung = o.getBoundingClientRect();
      const day = dai?.getBoundingClientRect().top ?? window.innerHeight;
      // Trình duyệt coi phần bị dải che là "đã thấy" nên không tự cuộn.
      if (khung.height < day && (khung.top < 0 || khung.bottom > day)) o.scrollIntoView({ block: 'center' });
    }, 0);
    return () => clearTimeout(hen);
  }, [moc, tuNut]);
  return ref;
}
