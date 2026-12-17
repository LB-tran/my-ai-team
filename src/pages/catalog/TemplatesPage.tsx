import { useState } from 'react';
import { FileText, Plus } from 'lucide-react';
import { Link } from 'react-router';
import { useAuth } from '@app/lib/auth-context';
import { formatNumber, labelOf, PERIOD_TYPE_LABELS } from '@app/lib/format';
import { ActiveBadge } from '@/components/admin/common';
import { TemplateCreateModal } from '@/components/catalog/TemplateCreateModal';
import { QueryState } from '@/components/feedback/QueryState';
import { Button, EmptyState, PageHeader, Table, TableContainer, TBody, Td, Th, THead, Tr } from '@/components/ui';
import { useTemplates } from '@/hooks/api/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function TemplatesPage() {
  usePageTitle('Biểu mẫu báo cáo');
  const { can } = useAuth();
  const canManage = can('catalog.manage');
  const query = useTemplates();
  const [creating, setCreating] = useState(false);

  return (
    <>
      <PageHeader
        title="Biểu mẫu báo cáo"
        description="Mỗi biểu mẫu gồm bộ chỉ tiêu và danh sách đơn vị phải báo cáo, gắn với một loại kỳ."
        actions={
          canManage && (
            <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setCreating(true)}>
              Tạo biểu mẫu
            </Button>
          )
        }
      />
      <QueryState
        query={query}
        empty={<EmptyState icon={<FileText className="size-6" aria-hidden="true" />} title="Chưa có biểu mẫu" description={canManage ? 'Bấm "Tạo biểu mẫu" để bắt đầu.' : undefined} />}
      >
        {(rows) => (
          <TableContainer>
            <Table>
              <THead>
                <Tr>
                  <Th>Mã</Th>
                  <Th>Tên biểu mẫu</Th>
                  <Th>Loại kỳ</Th>
                  <Th numeric>Số chỉ tiêu</Th>
                  <Th numeric>Số đơn vị</Th>
                  <Th>Trạng thái</Th>
                </Tr>
              </THead>
              <TBody>
                {rows.map((row) => (
                  <Tr key={row.id}>
                    <Td className="font-mono text-xs">{row.code}</Td>
                    <Td className="min-w-64">
                      <Link to={`/danh-muc/bieu-mau/${row.id}`} className="font-medium text-primary-700 hover:underline">
                        {row.name}
                      </Link>
                      {row.description && <div className="mt-0.5 line-clamp-2 text-xs text-neutral-600">{row.description}</div>}
                    </Td>
                    <Td>{labelOf(PERIOD_TYPE_LABELS, row.periodType)}</Td>
                    <Td numeric>{formatNumber(row.indicatorCount)}</Td>
                    <Td numeric>{formatNumber(row.unitCount)}</Td>
                    <Td>
                      <ActiveBadge active={row.isActive} />
                    </Td>
                  </Tr>
                ))}
              </TBody>
            </Table>
          </TableContainer>
        )}
      </QueryState>
      {creating && <TemplateCreateModal onClose={() => setCreating(false)} />}
    </>
  );
}
