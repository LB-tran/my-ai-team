import { useState } from 'react';
import { Pencil, Plus, Power, PowerOff, Shapes } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { UnitType } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { formatNumber } from '@app/lib/format';
import { ActiveBadge } from '@/components/admin/common';
import { UnitTypeFormModal } from '@/components/admin/UnitTypeFormModal';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Button,
  ConfirmDialog,
  EmptyState,
  IconButton,
  PageHeader,
  Table,
  TableContainer,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from '@/components/ui';
import { useUnitTypes, useUpdateUnitType } from '@/hooks/api/useUnits';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useToast } from '@/hooks/useToast';

export default function UnitTypesPage() {
  usePageTitle('Loại đơn vị');
  const { can } = useAuth();
  const canManage = can('unit.manage');
  const toast = useToast();
  const query = useUnitTypes();
  const update = useUpdateUnitType();
  const [modal, setModal] = useState<{ item: UnitType | null } | null>(null);
  const [toggling, setToggling] = useState<UnitType | null>(null);

  async function confirmToggle() {
    if (!toggling) return;
    try {
      await update.mutateAsync({ id: toggling.id, body: { isActive: !toggling.isActive } });
      toast.success(toggling.isActive ? 'Đã ngừng hoạt động loại đơn vị.' : 'Đã bật hoạt động loại đơn vị.');
      setToggling(null);
    } catch (error) {
      toast.error(getErrorMessage(error));
      setToggling(null);
    }
  }

  return (
    <>
      <PageHeader
        title="Loại đơn vị"
        description="Các khối, nhóm đơn vị báo cáo (Công an, Viện kiểm sát, Tòa án, sở, ngành, huyện…)."
        actions={
          canManage && (
            <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setModal({ item: null })}>
              Thêm loại đơn vị
            </Button>
          )
        }
      />
      <QueryState
        query={query}
        empty={<EmptyState icon={<Shapes className="size-6" aria-hidden="true" />} title="Chưa có loại đơn vị" description={canManage ? 'Bấm "Thêm loại đơn vị" để tạo mới.' : undefined} />}
      >
        {(rows) => (
          <TableContainer>
            <Table>
              <THead>
                <Tr>
                  <Th>Mã</Th>
                  <Th>Tên loại đơn vị</Th>
                  <Th numeric>Thứ tự</Th>
                  <Th numeric>Số đơn vị</Th>
                  <Th>Trạng thái</Th>
                  {canManage && <Th align="right">Thao tác</Th>}
                </Tr>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <Tr key={row.id}>
                    <Td className="font-mono text-xs">{row.code}</Td>
                    <Td className="font-medium">{row.name}</Td>
                    <Td numeric>{row.sortOrder}</Td>
                    <Td numeric>{formatNumber(row.unitCount)}</Td>
                    <Td>
                      <ActiveBadge active={row.isActive} />
                    </Td>
                    {canManage && (
                      <Td align="right">
                        <div className="flex justify-end gap-1">
                          <IconButton aria-label={`Sửa loại đơn vị ${row.name}`} size="sm" onClick={() => setModal({ item: row })}>
                            <Pencil className="size-4" aria-hidden="true" />
                          </IconButton>
                          <IconButton
                            aria-label={`${row.isActive ? 'Ngừng hoạt động' : 'Bật hoạt động'} loại đơn vị ${row.name}`}
                            size="sm"
                            onClick={() => setToggling(row)}
                          >
                            {row.isActive ? <PowerOff className="size-4" aria-hidden="true" /> : <Power className="size-4" aria-hidden="true" />}
                          </IconButton>
                        </div>
                      </Td>
                    )}
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableContainer>
        )}
      </QueryState>

      {modal && <UnitTypeFormModal item={modal.item} onClose={() => setModal(null)} />}
      <ConfirmDialog
        open={toggling !== null}
        title={toggling?.isActive ? 'Ngừng hoạt động loại đơn vị?' : 'Bật hoạt động loại đơn vị?'}
        message={
          toggling?.isActive
            ? `Loại "${toggling.name}" sẽ không còn được chọn khi thêm đơn vị mới. Dữ liệu cũ vẫn được giữ nguyên.`
            : `Loại "${toggling?.name ?? ''}" sẽ được dùng lại bình thường.`
        }
        confirmLabel={toggling?.isActive ? 'Ngừng hoạt động' : 'Bật hoạt động'}
        tone={toggling?.isActive ? 'danger' : 'primary'}
        loading={update.isPending}
        onConfirm={() => void confirmToggle()}
        onCancel={() => setToggling(null)}
      />
    </>
  );
}
