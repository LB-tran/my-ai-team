import { useMemo, useState } from 'react';
import { CornerDownRight, ListChecks, Pencil, Plus, Search } from 'lucide-react';
import type { Indicator } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { AGGREGATION_METHOD_LABELS, CHILD_RULE_LABELS, labelOf, VALUE_TYPE_LABELS } from '@app/lib/format';
import { ActiveBadge, statusToIsActive, useSearchInput, useUrlFilters } from '@/components/admin/common';
import { IndicatorFormModal } from '@/components/catalog/IndicatorFormModal';
import { orderTree } from '@/components/catalog/indicator-tree';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Badge,
  Button,
  EmptyState,
  FormField,
  IconButton,
  Input,
  PageHeader,
  Select,
  Table,
  TableContainer,
  TBody,
  Td,
  Th,
  THead,
  Tr,
} from '@/components/ui';
import { useFields, useIndicators } from '@/hooks/api/useCatalog';
import { usePageTitle } from '@/hooks/usePageTitle';

type Group = { fieldId: string; fieldName: string; rows: Array<{ item: Indicator; depth: number }> };

/** Gom theo lĩnh vực (đúng thứ tự lĩnh vực), trong mỗi lĩnh vực thụt lề theo cấp cha–con. */
function groupIndicators(indicators: Indicator[], fieldOrder: string[]): Group[] {
  const byField = new Map<string, Indicator[]>();
  for (const indicator of indicators) {
    byField.set(indicator.field.id, [...(byField.get(indicator.field.id) ?? []), indicator]);
  }
  const ids = [...fieldOrder.filter((id) => byField.has(id)), ...[...byField.keys()].filter((id) => !fieldOrder.includes(id))];
  return ids.map((fieldId) => {
    const list = byField.get(fieldId) ?? [];
    return { fieldId, fieldName: list[0]?.field.name ?? '', rows: orderTree(list) };
  });
}

export default function IndicatorsPage() {
  usePageTitle('Chỉ tiêu');
  const { can } = useAuth();
  const canManage = can('catalog.manage');
  const filters = useUrlFilters();
  const search = useSearchInput(filters);
  const fields = useFields();
  const [modal, setModal] = useState<{ item: Indicator | null } | null>(null);

  const fieldId = filters.get('fieldId');
  const status = filters.get('status');
  const query = useIndicators({
    fieldId: fieldId || undefined,
    search: filters.get('q') || undefined,
    isActive: statusToIsActive(status),
  });
  const fieldOrder = useMemo(() => (fields.data ?? []).map((field) => field.id), [fields.data]);
  const filtered = filters.hasFilters;

  return (
    <>
      <PageHeader
        title="Chỉ tiêu"
        description="Danh mục chỉ tiêu báo cáo, nhóm theo lĩnh vực; chỉ tiêu “trong đó” được thụt lề dưới chỉ tiêu cha."
        actions={
          canManage && (
            <Button
              leftIcon={<Plus className="size-4" aria-hidden="true" />}
              disabled={fields.isPending || fields.isError}
              onClick={() => setModal({ item: null })}
            >
              Thêm chỉ tiêu
            </Button>
          )
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="search" aria-label="Bộ lọc chỉ tiêu">
        <FormField label="Tìm kiếm">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              type="search"
              className="pl-9"
              placeholder="Mã hoặc tên chỉ tiêu"
              value={search.text}
              onChange={(event) => search.setText(event.target.value)}
            />
          </div>
        </FormField>
        <FormField label="Lĩnh vực">
          <Select value={fieldId} onChange={(event) => filters.setFilter('fieldId', event.target.value)}>
            <option value="">Tất cả lĩnh vực</option>
            {(fields.data ?? []).map((field) => (
              <option key={field.id} value={field.id}>
                {field.name}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Trạng thái">
          <Select value={status} onChange={(event) => filters.setFilter('status', event.target.value)}>
            <option value="">Tất cả</option>
            <option value="active">Hoạt động</option>
            <option value="inactive">Ngừng hoạt động</option>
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
            icon={<ListChecks className="size-6" aria-hidden="true" />}
            title={filtered ? 'Không có chỉ tiêu phù hợp' : 'Chưa có chỉ tiêu nào'}
            description={filtered ? 'Thử thay đổi hoặc xóa bộ lọc.' : undefined}
          />
        }
      >
        {(indicators) => (
          <TableContainer>
            <Table>
              <THead>
                <Tr>
                  <Th>Mã</Th>
                  <Th>Tên chỉ tiêu</Th>
                  <Th>Đơn vị tính</Th>
                  <Th>Kiểu giá trị</Th>
                  <Th>Tổng hợp</Th>
                  <Th>Quy tắc chỉ tiêu con</Th>
                  <Th align="center">Cộng dồn</Th>
                  <Th numeric>Thứ tự</Th>
                  <Th>Trạng thái</Th>
                  {canManage && <Th align="right">Thao tác</Th>}
                </Tr>
              </THead>
              {groupIndicators(indicators, fieldOrder).map((group) => (
                <TBody key={group.fieldId}>
                  <Tr>
                    <Td colSpan={canManage ? 10 : 9} className="bg-primary-50 text-sm font-semibold text-primary-900">
                      {group.fieldName} <span className="font-normal text-neutral-600">({group.rows.length} chỉ tiêu)</span>
                    </Td>
                  </Tr>
                  {group.rows.map(({ item, depth }) => (
                    <Tr key={item.id}>
                      <Td className="font-mono text-xs whitespace-nowrap">{item.code}</Td>
                      <Td className="min-w-72" style={{ paddingLeft: `${0.75 + depth * 1.5}rem` }}>
                        <div className="flex items-start gap-1.5">
                          {depth > 0 && <CornerDownRight aria-hidden="true" className="mt-0.5 size-4 shrink-0 text-neutral-500" />}
                          <span className={depth === 0 ? 'font-medium' : undefined}>{item.name}</span>
                        </div>
                        {depth > 0 && <span className="sr-only">(chỉ tiêu cấp {depth + 1})</span>}
                      </Td>
                      <Td>{item.unitLabel}</Td>
                      <Td className="whitespace-nowrap">{labelOf(VALUE_TYPE_LABELS, item.valueType)}</Td>
                      <Td className="whitespace-nowrap">{labelOf(AGGREGATION_METHOD_LABELS, item.aggregation)}</Td>
                      <Td className="min-w-44 text-xs">{labelOf(CHILD_RULE_LABELS, item.childRule)}</Td>
                      <Td align="center">{item.cumulative ? <Badge tone="info">Có</Badge> : <Badge>Không</Badge>}</Td>
                      <Td numeric>{item.sortOrder}</Td>
                      <Td>
                        <ActiveBadge active={item.isActive} />
                      </Td>
                      {canManage && (
                        <Td align="right">
                          <IconButton aria-label={`Sửa chỉ tiêu ${item.code}`} size="sm" onClick={() => setModal({ item })}>
                            <Pencil className="size-4" aria-hidden="true" />
                          </IconButton>
                        </Td>
                      )}
                    </Tr>
                  ))}
                </TBody>
              ))}
            </Table>
          </TableContainer>
        )}
      </QueryState>

      {modal && (
        <IndicatorFormModal item={modal.item} fields={fields.data ?? []} defaultFieldId={fieldId} onClose={() => setModal(null)} />
      )}
    </>
  );
}
