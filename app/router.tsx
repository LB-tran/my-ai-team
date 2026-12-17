import type { ComponentType } from 'react';
import { createBrowserRouter, Outlet, type RouteObject } from 'react-router';
import { RequireAuth } from '@/components/guards/RequireAuth';
import { RequirePermission } from '@/components/guards/RequirePermission';
import { AppLayout } from '@/components/layout/AppLayout';
import { LoadingBlock } from '@/components/ui';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';
import { ForbiddenPage } from '@/pages/errors/ForbiddenPage';
import { RouteErrorPage } from '@/pages/errors/RouteErrorPage';

/** Nạp lazy một trang (export default). */
function lazyPage(load: () => Promise<{ default: ComponentType }>): Pick<RouteObject, 'lazy'> {
  return { lazy: async () => ({ Component: (await load()).default }) };
}

/** Bọc một nhóm route con bằng guard quyền (cần ÍT NHẤT một quyền). */
function guarded(anyOf: string[], children: RouteObject[]): RouteObject {
  return { element: <RequirePermission anyOf={anyOf} />, children };
}

export const router = createBrowserRouter([
  {
    element: <Outlet />,
    errorElement: <RouteErrorPage standalone />,
    hydrateFallbackElement: <LoadingBlock label="Đang tải…" className="min-h-dvh" />,
    children: [
      { path: '/dang-nhap', ...lazyPage(() => import('@/pages/auth/LoginPage')) },
      {
        // Đã đăng nhập nhưng được phép ở trang đổi mật khẩu bắt buộc.
        element: <RequireAuth allowPasswordChange />,
        children: [{ path: '/doi-mat-khau', ...lazyPage(() => import('@/pages/auth/ChangePasswordPage')) }],
      },
      {
        element: <RequireAuth />,
        children: [
          {
            element: <AppLayout />,
            children: [
              {
                errorElement: <RouteErrorPage />,
                children: [
                  { index: true, ...lazyPage(() => import('@/pages/dashboard/DashboardPage')) },
                  { path: '/tai-khoan', ...lazyPage(() => import('@/pages/account/AccountPage')) },

                  guarded(['report.read.all', 'report.read.own'], [
                    { path: '/bao-cao', ...lazyPage(() => import('@/pages/reports/ReportsPage')) },
                    { path: '/bao-cao/:id', ...lazyPage(() => import('@/pages/reports/ReportDetailPage')) },
                  ]),
                  guarded(['period.read'], [
                    { path: '/ky-bao-cao', ...lazyPage(() => import('@/pages/periods/PeriodsPage')) },
                    { path: '/ky-bao-cao/:id', ...lazyPage(() => import('@/pages/periods/PeriodDetailPage')) },
                  ]),
                  guarded(['aggregation.read'], [
                    { path: '/tong-hop', ...lazyPage(() => import('@/pages/aggregation/AggregationPage')) },
                  ]),
                  guarded(['catalog.read'], [
                    { path: '/danh-muc/linh-vuc', ...lazyPage(() => import('@/pages/catalog/FieldsPage')) },
                    { path: '/danh-muc/chi-tieu', ...lazyPage(() => import('@/pages/catalog/IndicatorsPage')) },
                    { path: '/danh-muc/bieu-mau', ...lazyPage(() => import('@/pages/catalog/TemplatesPage')) },
                    { path: '/danh-muc/bieu-mau/:id', ...lazyPage(() => import('@/pages/catalog/TemplateDetailPage')) },
                  ]),
                  guarded(['unit.read'], [
                    { path: '/quan-tri/loai-don-vi', ...lazyPage(() => import('@/pages/admin/UnitTypesPage')) },
                    { path: '/quan-tri/don-vi', ...lazyPage(() => import('@/pages/admin/UnitsPage')) },
                  ]),
                  guarded(['user.manage'], [
                    { path: '/quan-tri/nguoi-dung', ...lazyPage(() => import('@/pages/admin/UsersPage')) },
                  ]),
                  guarded(['audit.read'], [
                    { path: '/quan-tri/nhat-ky', ...lazyPage(() => import('@/pages/admin/AuditLogsPage')) },
                  ]),

                  { path: '/403', element: <ForbiddenPage /> },
                  { path: '*', element: <NotFoundPage /> },
                ],
              },
            ],
          },
        ],
      },
    ],
  },
]);
