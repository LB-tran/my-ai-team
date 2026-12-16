import { useState } from 'react';
import { Folders, Pencil, Plus } from 'lucide-react';
import type { Field } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { formatNumber } from '@app/lib/format';
import { ActiveBadge } from '@/components/admin/common';
import { FieldFormModal } from '@/components/catalog/FieldFormModal';
import { QueryState } from '@/components/feedback/QueryState';
import { Button, EmptyState, IconButton, PageHeader, Table, TableContainer, TBody, Td, Th, THead, Tr } from '@/components/ui';
import { useFields } from '@/hooks/api/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function FieldsPage() {
  usePageTitle('Lĩnh vực');
  const { can } = useAuth();
  const canManage = can('catalog.manage');
  const query = useFields();
  const [modal, setModal] = useState<{ item: Field | null } | null>(null);

  return (
    <>
      <PageHeader
        title="Lĩnh vực nội chính"
        description="Nhóm lĩnh vực để phân loại các chỉ tiêu báo cáo."
        actions={
          canManage && (
            <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setModal({ item: null })}>
              Thêm lĩnh vực
            </Button>
          )
        }
      />
      <QueryState
        query={query}
        empty={<EmptyState icon={<Folders className="size-6" aria-hidden="true" />} title="Chưa có lĩnh vực" description={canManage ? 'Bấm "Thêm lĩnh vực" để tạo mới.' : undefined} />}
      >
        {(rows) => (
          <TableContainer>
            <Table>
              <THead>
                <Tr>
                  <Th>Mã</Th>
                  <Th>Tên lĩnh vực</Th>
                  <Th numeric>Thứ tự</Th>
                  <Th numeric>Số chỉ tiêu</Th>
                  <Th>Trạng thái</Th>
                  {canManage && <Th align="right">Thao tác</Th>}
                </Tr>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <Tr key={row.id}>
                    <Td className="font-mono text-xs">{row.code}</Td>
                    <Td className="min-w-56 font-medium">{row.name}</Td>
                    <Td numeric>{row.sortOrder}</Td>
                    <Td numeric>{formatNumber(row.indicatorCount)}</Td>
                    <Td>
                      <ActiveBadge active={row.isActive} />
                    </Td>
                    {canManage && (
                      <Td align="right">
                        <IconButton aria-label={`Sửa lĩnh vực ${row.name}`} size="sm" onClick={() => setModal({ item: row })}>
                          <Pencil className="size-4" aria-hidden="true" />
                        </IconButton>
                      </Td>
                    )}
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableContainer>
        )}
      </QueryState>
      {modal && <FieldFormModal item={modal.item} onClose={() => setModal(null)} />}
    </>
  );
}
