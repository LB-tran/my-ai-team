import { TrangKhongCoQuyen, TrangKhongTimThay } from '@/components/ui';
import { LienKetVeTrang } from '@/components/khung/cong-vao';
import { useTrang } from '@/hooks/use-trang';

export function TrangKhongTimThayPage() {
  useTrang('Không tìm thấy trang');
  return <TrangKhongTimThay lienKet={<LienKetVeTrang chu="Về trang chính" />} />;
}

export function TrangKhongCoQuyenPage() {
  useTrang('Không có quyền');
  return <TrangKhongCoQuyen lienKet={<LienKetVeTrang chu="Về trang của bạn" />} />;
}

/** Lỗi khi dựng trang (không phải lỗi gọi máy chủ). Không hiện chi tiết kỹ thuật. */
export function LoiHienThiPage() {
  return (
    <main className="trang">
      <div className="trang-trang-thai" role="alert">
        <h1 className="trang-trang-thai__tieu">Trang gặp lỗi</h1>
        <p className="trang-trang-thai__noi-dung">Tải lại trang. Nếu vẫn lỗi, báo quản trị.</p>
        <a className="nut nut--chinh" href="/">
          Tải lại
        </a>
      </div>
    </main>
  );
}
