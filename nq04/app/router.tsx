import { createBrowserRouter, Navigate } from 'react-router';
import { CongDangNhap, CongKhungTrang, CongQuyen, ManHinhCho, VeTrangDau } from '@/components/khung/cong-vao';
import { DangNhapPage } from '@/pages/dang-nhap';
import { DoiMatKhauPage } from '@/pages/doi-mat-khau';
import { ChiTietDonViPage } from '@/pages/don-vi-chi-tiet';
import { DanhSachDonViPage } from '@/pages/don-vi-danh-sach';
import { TaiKhoanCuaToiPage } from '@/pages/tai-khoan-cua-toi';
import { TongQuanPage } from '@/pages/tong-quan';
import { LoiHienThiPage, TrangKhongTimThayPage } from '@/pages/trang-loi';
import { ViecCuaDonViPage } from '@/pages/viec-cua-don-vi';

export const router = createBrowserRouter([
  {
    errorElement: <LoiHienThiPage />,
    hydrateFallbackElement: <ManHinhCho />,
    children: [
      { path: '/dang-nhap', element: <DangNhapPage /> },
      {
        element: <CongDangNhap />,
        children: [
          { path: '/doi-mat-khau', element: <DoiMatKhauPage /> },
          {
            element: <CongKhungTrang />,
            children: [
              { path: '/', element: <VeTrangDau /> },
              { path: '/tai-khoan', element: <TaiKhoanCuaToiPage /> },
              {
                path: '/huong-dan',
                lazy: async () => ({ Component: (await import('@/pages/huong-dan')).HuongDanPage }),
              },
              {
                element: <CongQuyen canMot={['danh_muc.sua']} />,
                children: [
                  {
                    path: '/quan-tri/nhiem-vu',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/nhiem-vu')).NhiemVuQuanTriPage }),
                  },
                  {
                    path: '/quan-tri/bieu-so-lieu',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/bieu-so-lieu')).BieuSoLieuPage }),
                  },
                  {
                    path: '/quan-tri/nguong-canh-bao',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/nguong-canh-bao')).NguongCanhBaoPage }),
                  },
                  {
                    path: '/quan-tri/don-vi/:id/sua',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/don-vi-sua')).DonViSuaPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['sao_luu.thuc_hien']} />,
                children: [
                  {
                    path: '/quan-tri/sao-luu',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/sao-luu')).SaoLuuPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['viec.cua_minh']} />,
                children: [
                  { path: '/viec-cua-don-vi/:nhiemVuId?', element: <ViecCuaDonViPage /> },
                  {
                    path: '/so-lieu-nen',
                    lazy: async () => ({ Component: (await import('@/pages/so-lieu-nen')).SoLieuNenPage }),
                  },
                  {
                    path: '/bao-cao-quy',
                    lazy: async () => ({ Component: (await import('@/pages/bao-cao-quy')).BaoCaoQuyPage }),
                  },
                  {
                    path: '/bao-cao-quy/:kyId',
                    lazy: async () => ({ Component: (await import('@/pages/bao-cao-quy-chi-tiet')).BaoCaoQuyChiTietPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['tai_san.cua_minh']} />,
                children: [
                  {
                    path: '/du-an-nha-dat-cua-don-vi',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-don-vi')).TaiSanDonViPage }),
                  },
                  {
                    path: '/du-an-nha-dat-cua-don-vi/them',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-don-vi-muc')).TaiSanDonViThemPage }),
                  },
                  {
                    path: '/du-an-nha-dat-cua-don-vi/nhap-excel',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-nhap-excel')).TaiSanNhapExcelPage }),
                  },
                  {
                    path: '/du-an-nha-dat-cua-don-vi/:id',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-don-vi-muc')).TaiSanDonViMucPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['du_lieu.xem_tat_ca']} />,
                children: [
                  {
                    path: '/du-an-nha-dat',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-toan-tinh')).TaiSanToanTinhPage }),
                  },
                  {
                    path: '/du-an-nha-dat/so-sanh',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-so-sanh')).TaiSanSoSanhPage }),
                  },
                  {
                    path: '/du-an-nha-dat/:id',
                    lazy: async () => ({ Component: (await import('@/pages/tai-san-chi-tiet')).TaiSanChiTietPage }),
                  },
                ],
              },
              {
                element: <CongQuyen quyen={['THAM_DINH']} />,
                children: [
                  {
                    path: '/cho-xac-nhan',
                    lazy: async () => ({ Component: (await import('@/pages/cho-xac-nhan')).ChoXacNhanPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['danh_muc.xem']} />,
                children: [
                  {
                    path: '/nhiem-vu',
                    lazy: async () => ({ Component: (await import('@/pages/nhiem-vu')).NhiemVuPage }),
                  },
                ],
              },
              {
                element: <CongQuyen quyen={['THAM_DINH', 'LANH_DAO']} />,
                children: [
                  { path: '/tong-quan', element: <TongQuanPage /> },
                  {
                    lazy: async () => ({ Component: (await import('@/pages/so-lieu-khung')).SoLieuKhung }),
                    children: [
                      {
                        path: '/so-lieu',
                        lazy: async () => ({ Component: (await import('@/pages/so-lieu')).SoLieuPage }),
                      },
                      {
                        path: '/bang-don-vi',
                        lazy: async () => ({ Component: (await import('@/pages/bang-don-vi')).BangDonViPage }),
                      },
                      {
                        path: '/kho-khan-de-xuat',
                        lazy: async () => ({ Component: (await import('@/pages/kho-khan-de-xuat')).KhoKhanDeXuatPage }),
                      },
                    ],
                  },
                  {
                    path: '/tong-hop/danh-sach',
                    lazy: async () => ({ Component: (await import('@/pages/tong-hop-danh-sach')).TongHopDanhSachPage }),
                  },
                ],
              },
              {
                element: <CongQuyen canMot={['don_vi.xem_tat_ca']} />,
                children: [{ path: '/don-vi', element: <DanhSachDonViPage /> }],
              },
              {
                element: <CongQuyen canMot={['don_vi.xem_tat_ca', 'don_vi.xem_cua_minh']} />,
                children: [{ path: '/don-vi/:id', element: <ChiTietDonViPage /> }],
              },
              {
                element: <CongQuyen quyen={['QUAN_TRI']} />,
                children: [
                  { path: '/quan-tri', element: <VeQuanTriTaiKhoan /> },
                  {
                    path: '/quan-tri/tai-khoan',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/tai-khoan')).TaiKhoanQuanTriPage }),
                  },
                  {
                    path: '/quan-tri/nhap-danh-sach',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/nhap-danh-sach')).NhapDanhSachPage }),
                  },
                  {
                    path: '/quan-tri/ky-bao-cao',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/ky-bao-cao')).KyBaoCaoPage }),
                  },
                  {
                    path: '/quan-tri/nhat-ky',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/nhat-ky')).NhatKyPage }),
                  },
                  {
                    path: '/quan-tri/du-lieu-mau',
                    lazy: async () => ({ Component: (await import('@/pages/quan-tri/du-lieu-mau')).DuLieuMauPage }),
                  },
                ],
              },
              { path: '*', element: <TrangKhongTimThayPage /> },
            ],
          },
        ],
      },
    ],
  },
]);

function VeQuanTriTaiKhoan() {
  return <Navigate to="/quan-tri/tai-khoan" replace />;
}
