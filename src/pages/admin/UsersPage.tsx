import { useEffect, useState } from 'react';
import { KeyRound, LockOpen, Pencil, Plus, Search, UserCheck, UserRoundX, Users } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { Role, User } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { formatDateTime, labelOf, ROLE_LABELS } from '@app/lib/format';
import { PAGE_SIZE, statusToIsActive, useSearchInput, useUrlFilters } from '@/components/admin/common';
import { TemporaryPasswordModal } from '@/components/admin/TemporaryPasswordModal';
import { ROLES, UserFormModal } from '@/components/admin/UserFormModal';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Badge,
  Button,
  ConfirmDialog,
  EmptyState,
  FormField,
  IconButton,
  Input,
  PageHeader,
  Pagination,
  Select,
  Table,
  TableContainer,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from '@/components/ui';
import { useUnitOptions } from '@/hooks/api/useUnits';
import { useResetUserPassword, useUnlockUser, useUpdateUser, useUsers } from '@/hooks/api/useUsers';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useToast } from '@/hooks/useToast';

type Confirm = { kind: 'reset' | 'toggle' | 'unlock'; user: User };
type TempPassword = { username: string; password: string; mode: 'created' | 'reset' };

export default function UsersPage() {
  usePageTitle('Tài khoản người dùng');
  const { user: me } = useAuth();
  const toast = useToast();
  const filters = useUrlFilters();
  const search = useSearchInput(filters);
  const units = useUnitOptions();

  const role = filters.get('role');
  const unitId = filters.get('unitId');
  const status = filters.get('status');
  const query = useUsers({
    page: filters.page,
    pageSize: PAGE_SIZE,
    search: filters.get('q') || undefined,
    role: (role || undefined) as Role | undefined,
    unitId: unitId || undefined,
    isActive: statusToIsActive(status),
  });

  const total = query.data?.meta.total;
  const { page, setPage } = filters;
  useEffect(() => {
    if (total !== undefined && total > 0 && page > Math.ceil(total / PAGE_SIZE)) setPage(Math.ceil(total / PAGE_SIZE));
  }, [total, page, setPage]);

  const [formModal, setFormModal] = useState<{ item: User | null } | null>(null);
  const [confirm, setConfirm] = useState<Confirm | null>(null);
  // Mật khẩu tạm: chỉ nằm trong state này; đóng Modal là xóa.
  const [tempPassword, setTempPassword] = useState<TempPassword | null>(null);

  const update = useUpdateUser();
  const reset = useResetUserPassword();
  const unlock = useUnlockUser();
  const busy = update.isPending || reset.isPending || unlock.isPending;

  async function runConfirm() {
    if (!confirm) return;
    const { kind, user } = confirm;
    try {
      if (kind === 'reset') {
        const result = await reset.mutateAsync(user.id);
        const password = result.temporaryPassword;
        reset.reset(); // xóa mật khẩu khỏi bộ nhớ của mutation
        setConfirm(null);
        setTempPassword({ username: user.username, password, mode: 'reset' });
        return;
      }
      if (kind === 'unlock') {
        await unlock.mutateAsync(user.id);
        toast.success(`Đã mở khóa tài khoản ${user.username}.`);
      } else {
        await update.mutateAsync({ id: user.id, body: { isActive: !user.isActive } });
        toast.success(user.isActive ? `Đã vô hiệu hóa tài khoản ${user.username}.` : `Đã kích hoạt tài khoản ${user.username}.`);
      }
      setConfirm(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setConfirm(null);
    }
  }

  const filtered = filters.hasFilters;
  const confirmUser = confirm?.user;

  return (
    <>
      <PageHeader
        title="Tài khoản người dùng"
        description="Tạo, phân quyền, khóa/mở khóa và đặt lại mật khẩu tài khoản."
        actions={
          <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setFormModal({ item: null })}>
            Tạo tài khoản
          </Button>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5" role="search" aria-label="Bộ lọc tài khoản">
        <FormField label="Tìm kiếm" className="lg:col-span-2">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              type="search"
              className="pl-9"
              placeholder="Tên đăng nhập, họ tên, email"
              value={search.text}
              onChange={(event) => search.setText(event.target.value)}
            />
          </div>
        </FormField>
        <FormField label="Vai trò">
          <Select value={role} onChange={(event) => filters.setFilter('role', event.target.value)}>
            <option value="">Tất cả vai trò</option>
            {ROLES.map((value) => (
              <option key={value} value={value}>
                {labelOf(ROLE_LABELS, value)}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Đơn vị">
          <Select value={unitId} onChange={(event) => filters.setFilter('unitId', event.target.value)}>
            <option value="">Tất cả đơn vị</option>
            {(units.data ?? []).map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Trạng thái">
          <Select value={status} onChange={(event) => filters.setFilter('status', event.target.value)}>
            <option value="">Tất cả</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Vô hiệu hóa</option>
          </Select>
        </FormField>
        {filtered && (
          <div className="flex items-end">
            <Button
              variant="ghost"
              onClick={() => {
                search.reset();
                filters.clear();
              }}
            >
              Xóa bộ lọc
            </Button>
          </div>
        )}
      </div>

      <QueryState
        query={query}
        empty={
          <EmptyState
            icon={<Users className="size-6" aria-hidden="true" />}
            title={filtered ? 'Không có tài khoản phù hợp' : 'Chưa có tài khoản nào'}
            description={filtered ? 'Thử thay đổi hoặc xóa bộ lọc.' : undefined}
          />
        }
      >
        {({ data, meta }) => (
          <div className="flex flex-col gap-3">
            <TableContainer>
              <Table>
                <THead>
                  <Tr>
                    <Th>Tên đăng nhập</Th>
                    <Th>Họ và tên</Th>
                    <Th>Vai trò</Th>
                    <Th>Đơn vị</Th>
                    <Th>Trạng thái</Th>
                    <Th>Đăng nhập cuối</Th>
                    <Th align="right">Thao tác</Th>
                  </Tr>
                </THead>
                <TBody>
                  {data.map((user) => {
                    const isSelf = user.id === me?.id;
                    return (
                      <Tr key={user.id}>
                        <Td className="font-mono text-xs">{user.username}</Td>
                        <Td className="min-w-48">
                          <div className="font-medium">{user.fullName}</div>
                          {(user.position || user.email) && (
                            <div className="text-xs text-neutral-600">{[user.position, user.email].filter(Boolean).join(' · ')}</div>
                          )}
                        </Td>
                        <Td>{labelOf(ROLE_LABELS, user.role)}</Td>
                        <Td className="min-w-40">{user.unit?.name ?? <span className="text-neutral-500">—</span>}</Td>
                        <Td>
                          <div className="flex flex-wrap gap-1">
                            {user.isActive ? <Badge tone="success">Hoạt động</Badge> : <Badge tone="neutral">Vô hiệu hóa</Badge>}
                            {user.isLocked && <Badge tone="danger">Bị khóa</Badge>}
                            {user.mustChangePassword && <Badge tone="warning">Chờ đổi mật khẩu</Badge>}
                          </div>
                        </Td>
                        <Td className="whitespace-nowrap">{user.lastLoginAt ? formatDateTime(user.lastLoginAt) : 'Chưa đăng nhập'}</Td>
                        <Td align="right">
                          <div className="flex justify-end gap-1">
                            <IconButton aria-label={`Sửa tài khoản ${user.username}`} size="sm" onClick={() => setFormModal({ item: user })}>
                              <Pencil className="size-4" aria-hidden="true" />
                            </IconButton>
                            <IconButton
                              aria-label={`Đặt lại mật khẩu tài khoản ${user.username}`}
                              size="sm"
                              onClick={() => setConfirm({ kind: 'reset', user })}
                            >
                              <KeyRound className="size-4" aria-hidden="true" />
                            </IconButton>
                            {user.isLocked && (
                              <IconButton
                                aria-label={`Mở khóa tài khoản ${user.username}`}
                                size="sm"
                                onClick={() => setConfirm({ kind: 'unlock', user })}
                              >
                                <LockOpen className="size-4" aria-hidden="true" />
                              </IconButton>
                            )}
                            {!isSelf && (
                              <IconButton
                                aria-label={`${user.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'} tài khoản ${user.username}`}
                                size="sm"
                                onClick={() => setConfirm({ kind: 'toggle', user })}
                              >
                                {user.isActive ? <UserRoundX className="size-4" aria-hidden="true" /> : <UserCheck className="size-4" aria-hidden="true" />}
                              </IconButton>
                            )}
                          </div>
                        </Td>
                      </Tr>
                    );
                  })}
                </TBody>
              </Table>
            </TableContainer>
            <Pagination page={meta.page} pageSize={meta.pageSize} total={meta.total} onPageChange={filters.setPage} />
          </div>
        )}
      </QueryState>

      {formModal && (
        <UserFormModal
          item={formModal.item}
          currentUserId={me?.id ?? ''}
          onClose={() => setFormModal(null)}
          onCreated={(user, password) => {
            setFormModal(null);
            setTempPassword({ username: user.username, password, mode: 'created' });
          }}
        />
      )}
      {tempPassword && (
        <TemporaryPasswordModal
          username={tempPassword.username}
          password={tempPassword.password}
          mode={tempPassword.mode}
          onClose={() => setTempPassword(null)}
        />
      )}
      <ConfirmDialog
        open={confirm !== null}
        title={
          confirm?.kind === 'reset'
            ? 'Đặt lại mật khẩu?'
            : confirm?.kind === 'unlock'
              ? 'Mở khóa tài khoản?'
              : confirmUser?.isActive
                ? 'Vô hiệu hóa tài khoản?'
                : 'Kích hoạt tài khoản?'
        }
        message={
          confirm?.kind === 'reset'
            ? `Hệ thống sẽ sinh mật khẩu tạm mới cho "${confirmUser?.username}", đăng xuất mọi phiên đang mở của người này và buộc đổi mật khẩu ở lần đăng nhập tới. Mật khẩu tạm chỉ hiển thị một lần.`
            : confirm?.kind === 'unlock'
              ? `Tài khoản "${confirmUser?.username}" sẽ được mở khóa và có thể đăng nhập lại.`
              : confirmUser?.isActive
                ? `Tài khoản "${confirmUser?.username}" sẽ không đăng nhập được nữa và bị đăng xuất khỏi mọi phiên đang mở.`
                : `Tài khoản "${confirmUser?.username}" sẽ được phép đăng nhập trở lại.`
        }
        confirmLabel={
          confirm?.kind === 'reset' ? 'Đặt lại mật khẩu' : confirm?.kind === 'unlock' ? 'Mở khóa' : confirmUser?.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'
        }
        tone={confirm?.kind === 'toggle' && confirmUser?.isActive ? 'danger' : 'primary'}
        loading={busy}
        onConfirm={() => void runConfirm()}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
