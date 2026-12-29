import { useEffect } from 'react';
import { useLocation } from 'react-router';

/**
 * Đặt tiêu đề thẻ trình duyệt và đưa tiêu điểm về tiêu đề h1 sau mỗi lần chuyển trang.
 * Gọi một lần ở mỗi trang.
 */
export function useTrang(tieuDe: string, khoaTrang?: string): void {
  const { pathname: duongDan } = useLocation();
  // Trang có phần chọn bên cạnh truyền khoaTrang cố định: đổi mục đang chọn không đưa tiêu điểm lên đầu trang.
  const pathname = khoaTrang ?? duongDan;

  useEffect(() => {
    document.title = `${tieuDe} · Theo dõi NQ 04 / CTr 27`;
  }, [tieuDe]);

  useEffect(() => {
    // Chờ một nhịp: lớp phủ menu trên điện thoại trả tiêu điểm về nút "Mục" trước.
    const hen = setTimeout(() => {
      const h1 = document.querySelector<HTMLElement>('main h1');
      if (!h1) return;
      h1.tabIndex = -1;
      h1.focus({ preventScroll: true });
      window.scrollTo(0, 0);
    }, 30);
    return () => clearTimeout(hen);
  }, [pathname]);
}
