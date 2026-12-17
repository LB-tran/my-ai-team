import { useAuth } from '@app/lib/auth-context';
import { labelOf, ROLE_LABELS } from '@app/lib/format';
import { ChangePasswordForm } from '@/components/auth/ChangePasswordForm';
import { usePageTitle } from '@/hooks/usePageTitle';
import { Card, CardContent, CardHeader, CardTitle, PageHeader } from '@/components/ui';

export default function AccountPage() {
  usePageTitle('Tài khoản');
  const { user } = useAuth();
  if (!user) return null;

  const rows: Array<[string, string]> = [
    ['Họ và tên', user.fullName],
    ['Tên đăng nhập', user.username],
    ['Vai trò', labelOf(ROLE_LABELS, user.role)],
    ['Đơn vị', user.unit ? user.unit.name : 'Không gắn đơn vị'],
  ];

  return (
    <>
      <PageHeader title="Tài khoản" description="Thông tin cá nhân và bảo mật tài khoản." />
      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Thông tin cá nhân</CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-[8rem_1fr] gap-x-4 gap-y-3 text-sm">
              {rows.map(([label, value]) => (
                <div key={label} className="contents">
                  <dt className="text-neutral-600">{label}</dt>
                  <dd className="font-medium break-words text-neutral-900">{value}</dd>
                </div>
              ))}
            </dl>
            <p className="mt-4 text-xs text-neutral-600">Thông tin do quản trị hệ thống quản lý; liên hệ quản trị để chỉnh sửa.</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Đổi mật khẩu</CardTitle>
          </CardHeader>
          <CardContent>
            <ChangePasswordForm />
          </CardContent>
        </Card>
      </div>
    </>
  );
}
