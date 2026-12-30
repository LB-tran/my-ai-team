/* Thanh mục con của Quản trị (chỉ các mục đã làm), kèm cảnh báo sao lưu ở đầu mọi trang. */
import { Link, useLocation } from 'react-router';
import { CanhBaoSaoLuu } from '@/components/quan-tri/chung';
import { ThanhMucCon } from '@/components/ui';

const MUC = [
  { nhan: 'Tài khoản', href: '/quan-tri/tai-khoan' },
  { nhan: 'Nhập danh sách từ Excel', href: '/quan-tri/nhap-danh-sach' },
  { nhan: 'Kỳ báo cáo', href: '/quan-tri/ky-bao-cao' },
  { nhan: 'Nhiệm vụ', href: '/quan-tri/nhiem-vu' },
  { nhan: 'Biểu số liệu', href: '/quan-tri/bieu-so-lieu' },
  { nhan: 'Ngưỡng cảnh báo', href: '/quan-tri/nguong-canh-bao' },
  { nhan: 'Sao lưu', href: '/quan-tri/sao-luu' },
  { nhan: 'Nhật ký', href: '/quan-tri/nhat-ky' },
  { nhan: 'Dữ liệu mẫu', href: '/quan-tri/du-lieu-mau' },
];

export function ThanhQuanTri() {
  const { pathname } = useLocation();
  return (
    <>
      <ThanhMucCon
        muc={MUC.map((m) => ({ ...m, dangMo: pathname === m.href }))}
        renderLienKet={(m, noiDung) => (
          <Link to={m.href} aria-current={m.dangMo ? 'page' : undefined}>
            {noiDung}
          </Link>
        )}
      />
      <CanhBaoSaoLuu />
    </>
  );
}
