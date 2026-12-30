/* Chưa đọc được bản nháp trên máy chủ thì khóa biểu: gõ tiếp rồi tự lưu sẽ ghi đè phần đã lưu. */
import type { ReactNode } from 'react';
import { biGioiHan, thongDiepLoi } from '@app/lib/api-client';
import { DangTai, Nut, ThongBao, ThongBaoGioiHan } from '@/components/ui';

const CAU_CHUA_DOC = 'Chưa đọc được bản nháp đã lưu. Bấm Thử lại trước khi nhập tiếp, để không mất phần đã lưu.';

interface Props {
  nhap: { chuaDoc: boolean; loiDoc: unknown; thuDocLai: () => void };
  children: ReactNode;
}

export function ChoBanNhap({ nhap, children }: Props) {
  const { chuaDoc, loiDoc, thuDocLai } = nhap;
  return (
    <>
      {chuaDoc &&
        (loiDoc === null ? (
          <DangTai noiDung="Đang đọc bản nháp đã lưu..." />
        ) : biGioiHan(loiDoc) ? (
          <ThongBaoGioiHan cau={`${CAU_CHUA_DOC} ${thongDiepLoi(loiDoc)}`} onThuLai={thuDocLai} />
        ) : (
          <ThongBao loai="loi">
            {CAU_CHUA_DOC} <Nut onClick={thuDocLai}>Thử lại</Nut>
          </ThongBao>
        ))}
      {/* `inert`: không gõ, không bấm, không nhận tiêu điểm. */}
      <div className="chong-khoi" inert={chuaDoc}>
        {children}
      </div>
    </>
  );
}
