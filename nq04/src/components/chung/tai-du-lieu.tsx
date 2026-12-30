/* Ba trạng thái của một lời gọi đọc: đang tải, lỗi (có "Thử lại"), có dữ liệu. */
import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { biGioiHan, thongDiepLoi } from '@app/lib/api-client';
import { DangTai, TrangLoiTai } from '@/components/ui';

export function TaiDuLieu<T>({ q, children }: { q: UseQueryResult<T>; children: (duLieu: T) => ReactNode }) {
  if (q.data !== undefined) {
    return (
      <>
        {q.isFetching && <DangTai />}
        {q.isError && <TrangLoiTai thongDiep={thongDiepLoi(q.error)} gioiHan={biGioiHan(q.error)} onThuLai={() => void q.refetch()} />}
        {children(q.data)}
      </>
    );
  }
  if (q.isError) return <TrangLoiTai thongDiep={thongDiepLoi(q.error)} gioiHan={biGioiHan(q.error)} onThuLai={() => void q.refetch()} />;
  return <DangTai />;
}
