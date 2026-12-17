import { useEffect } from 'react';

export const APP_TITLE = 'Báo cáo số liệu nội chính';

/** Đặt document.title: "<Tên trang> · Báo cáo số liệu nội chính". Gọi ở đầu mỗi trang. */
export function usePageTitle(title: string): void {
  useEffect(() => {
    document.title = title ? `${title} · ${APP_TITLE}` : APP_TITLE;
  }, [title]);
}
