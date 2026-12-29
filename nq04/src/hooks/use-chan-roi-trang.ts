import { useEffect } from 'react';
import { useBlocker } from 'react-router';
import { usePhien } from '@app/lib/phien';

/**
 * Khi `co` đúng: hỏi lại trước khi đóng, tải lại trang, chuyển sang trang khác hoặc đăng xuất.
 * Trả về bộ chặn điều hướng để trang hiện hộp hỏi lại.
 */
export function useChanRoiTrang(co: boolean) {
  const { datViecDoDang } = usePhien();

  const chan = useBlocker(
    ({ currentLocation, nextLocation }) => co && currentLocation.pathname !== nextLocation.pathname,
  );

  useEffect(() => {
    datViecDoDang(co);
    if (!co) return;
    function hoi(e: BeforeUnloadEvent) {
      e.preventDefault();
      e.returnValue = '';
    }
    window.addEventListener('beforeunload', hoi);
    return () => {
      window.removeEventListener('beforeunload', hoi);
      datViecDoDang(false);
    };
  }, [co, datViecDoDang]);

  return chan;
}
