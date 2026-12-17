import { useEffect, useState } from 'react';
import { Building2, Pencil, Plus, Search } from 'lucide-react';
import type { Unit } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { formatNumber } from '@app/lib/format';
import {
  ActiveBadge,
  PAGE_SIZE,
  statusToIsActive,
  useSearchInput,
  useUrlFilters,
} from '@/components/admin/common';
import { UnitFormModal } from '@/components/admin/UnitFormModal';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Button,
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
import { useUnits, useUnitTypes } from '@/hooks/api/useUnits';
import { usePageTitle } from '@/hooks/usePageTitle';

export default function UnitsPage() {
  usePageTitle('Đơn vị báo cáo');
  const { can } = useAuth();
  const canManage = can('unit.manage');
  const filters = useUrlFilters();
  const search = useSearchInput(filters);
  const types = useUnitTypes();
  const [modal, setModal] = useState<{ item: Unit | null } | null>(null);

  const unitTypeId = filters.get('unitTypeId');
  const status = filters.get('status');
  const query = useUnits({
    page: filters.page,
    pageSize: PAGE_SIZE,
    search: filters.get('q') || undefined,
    unitTypeId: unitTypeId || undefined,
    isActive: statusToIsActive(status),
  });

  // Trang vượt quá tổng số trang (vd sau khi lọc) -> về trang cuối.
  const total = query.data?.meta.total;
  const { page, setPage } = filters;
  useEffect(() => {
    if (total !== undefined && total > 0 && page > Math.ceil(total / PAGE_SIZE)) setPage(Math.ceil(total / PAGE_SIZE));
  }, [total, page, setPage]);

  const filtered = filters.hasFilters;

  return (
    <>
      <PageHeader
        title="Đơn vị báo cáo"
        description="Danh sách các đơn vị thực hiện báo cáo số liệu."
        actions={
          canManage && (
            <Button leftIcon={<Plus className="size-4" aria-hidden="true" />} onClick={() => setModal({ item: null })}>
              Thêm đơn vị
            </Button>
          )
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-4" role="search" aria-label="Bộ lọc đơn vị">
        <FormField label="Tìm kiếm">
          <div className="relative">
            <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
            <Input
              type="search"
              className="pl-9"
              placeholder="Mã hoặc tên đơn vị"
              value={search.text}
              onChange={(event) => search.setText(event.target.value)}
            />
          </div>
        </FormField>
        <FormField label="Loại đơn vị">
          <Select value={unitTypeId} onChange={(event) => filters.setFilter('unitTypeId', event.target.value)}>
            <option value="">Tất cả loại</option>
            {(types.data ?? []).map((type) => (
              <option key={type.id} value={type.id}>
                {type.name}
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
            icon={<Building2 className="size-6" aria-hidden="true" />}
            title={filtered ? 'Không có đơn vị phù hợp' : 'Chưa có đơn vị nào'}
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
                    <Th>Mã</Th>
                    <Th>Tên đơn vị</Th>
                    <Th>Loại đơn vị</Th>
                    <Th>Liên hệ</Th>
                    <Th numeric>Thứ tự</Th>
                    <Th numeric>Tài khoản</Th>
                    <Th>Trạng thái</Th>
                    {canManage && <Th align="right">Thao tác</Th>}
                  </Tr>
                </THead>
                <TBody>
                  {data.map((unit) => (
                    <Tr key={unit.id}>
                      <Td className="font-mono text-xs">{unit.code}</Td>
                      <Td className="min-w-56">
                        <div className="font-medium">{unit.name}</div>
                        {unit.shortName && <div className="text-xs text-neutral-600">{unit.shortName}</div>}
                      </Td>
                      <Td>{unit.unitType.name}</Td>
                      <Td className="min-w-44 text-xs">
                        {unit.email && <div className="break-all">{unit.email}</div>}
                        {unit.phone && <div>{unit.phone}</div>}
                        {!unit.email && !unit.phone && <span className="text-neutral-500">—</span>}
                      </Td>
                      <Td numeric>{unit.sortOrder}</Td>
                      <Td numeric>{formatNumber(unit.userCount)}</Td>
                      <Td>
                        <ActiveBadge active={unit.isActive} />
                      </Td>
                      {canManage && (
                        <Td align="right">
                          <IconButton aria-label={`Sửa đơn vị ${unit.name}`} size="sm" onClick={() => setModal({ item: unit })}>
                            <Pencil className="size-4" aria-hidden="true" />
                          </IconButton>
                        </Td>
                      )}
                    </Tr>
                  ))}
                </TBody>
              </Table>
            </TableContainer>
            <Pagination page={meta.page} pageSize={meta.pageSize} total={meta.total} onPageChange={filters.setPage} />
          </div>
        )}
      </QueryState>

      {modal && <UnitFormModal item={modal.item} onClose={() => setModal(null)} />}
    </>
  );
}
