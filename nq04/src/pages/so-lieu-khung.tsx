/* Khung chung của ba trang "Số liệu": thanh thẻ giữ nguyên khi đổi trang nên tiêu điểm không nhảy (mục 20.8). */
import { Outlet, useLocation, useNavigate } from 'react-router';
import { useThamSo } from '@/components/tong-hop/chung';
import { ThanhThe, TieuDeTrang } from '@/components/ui';
import { useTrang } from '@/hooks/use-trang';

const THE = [
  { ma: 'so-lieu', nhan: 'Biểu đồ' },
  { ma: 'bang-don-vi', nhan: 'Bảng từng đơn vị' },
  { ma: 'kho-khan-de-xuat', nhan: 'Khó khăn, đề xuất' },
];

export function SoLieuKhung() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const { soNguyen } = useThamSo();
  const the = pathname.split('/')[1] ?? 'so-lieu';
  useTrang(`Số liệu: ${THE.find((t) => t.ma === the)?.nhan ?? ''}`, 'so-lieu');
  return (
    <>
      <TieuDeTrang tieu="Số liệu" />
      <ThanhThe
        nhanNhom="Phần số liệu"
        muc={THE}
        dangChon={the}
        onDoi={(ma) => {
          const kyId = soNguyen('kyId');
          if (ma !== the) void navigate(`/${ma}${kyId ? `?kyId=${kyId}` : ''}`);
        }}
      />
      <div className="chong-khoi" id={`noi-dung-${the}`} role="tabpanel" aria-labelledby={`the-${the}`}>
        <Outlet />
      </div>
    </>
  );
}
