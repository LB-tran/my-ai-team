import { useEffect, useMemo, useRef, useState } from 'react';
import { Search, X } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { ID, Ref, TemplateDetail } from '@app/lib/api-types';
import { formatNumber } from '@app/lib/format';
import { useDebouncedValue } from '@/components/admin/common';
import { QueryState } from '@/components/feedback/QueryState';
import {
  Alert,
  Badge,
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Checkbox,
  EmptyState,
  IconButton,
  Input,
  Pagination,
} from '@/components/ui';
import { useSetTemplateAssignments } from '@/hooks/api/useCatalog';
import { useUnits, useUnitTypes } from '@/hooks/api/useUnits';
import { useToast } from '@/hooks/useToast';

const sigOf = (typeIds: ID[], unitIds: ID[]) => `${[...typeIds].sort().join(',')}#${[...unitIds].sort().join(',')}`;

type Props = {
  template: TemplateDetail;
  readOnly: boolean;
  onDirtyChange: (dirty: boolean) => void;
};

export function TemplateAssignmentsTab({ template, readOnly, onDirtyChange }: Props) {
  const toast = useToast();
  const save = useSetTemplateAssignments();
  const types = useUnitTypes();
  const [saveError, setSaveError] = useState<string | null>(null);

  const baselineTypeIds = useMemo(() => template.assignments.unitTypes.map((type) => type.id), [template.assignments.unitTypes]);
  const baselineUnits = template.assignments.units;
  const baselineSig = sigOf(
    baselineTypeIds,
    baselineUnits.map((unit) => unit.id),
  );

  const [typeIds, setTypeIds] = useState<ID[]>(baselineTypeIds);
  const [units, setUnits] = useState<Ref[]>(baselineUnits);
  const draftSig = sigOf(
    typeIds,
    units.map((unit) => unit.id),
  );
  const previousSig = useRef(baselineSig);
  useEffect(() => {
    if (previousSig.current === baselineSig) return;
    // Bản đã lưu đổi: chỉ ghi đè nháp khi nháp chưa bị sửa.
    if (draftSig === previousSig.current) {
      setTypeIds(baselineTypeIds);
      setUnits(baselineUnits);
    }
    previousSig.current = baselineSig;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [baselineSig]);
  const dirty = draftSig !== baselineSig;
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  // ----- Chọn đơn vị riêng -----
  const [searchText, setSearchText] = useState('');
  const search = useDebouncedValue(searchText, 350).trim();
  const [page, setPage] = useState(1);
  useEffect(() => setPage(1), [search]);
  const unitsQuery = useUnits({ search: search || undefined, isActive: true, page, pageSize: 10 });
  const selectedUnitIds = useMemo(() => new Set(units.map((unit) => unit.id)), [units]);

  function toggleType(id: ID, checked: boolean) {
    setTypeIds((current) => (checked ? [...current.filter((value) => value !== id), id] : current.filter((value) => value !== id)));
  }
  function toggleUnit(unit: Ref, checked: boolean) {
    setUnits((current) => (checked ? [...current.filter((entry) => entry.id !== unit.id), unit] : current.filter((entry) => entry.id !== unit.id)));
  }

  async function onSave() {
    setSaveError(null);
    try {
      await save.mutateAsync({ id: template.id, body: { unitTypeIds: typeIds, unitIds: units.map((unit) => unit.id) } });
      toast.success('Đã lưu phạm vi đơn vị báo cáo của biểu mẫu.');
    } catch (error) {
      setSaveError(getErrorMessage(error));
    }
  }


  if (readOnly) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Đơn vị báo cáo ({formatNumber(template.unitCount)} đơn vị hiệu lực)</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4 text-sm">
          <div>
            <p className="mb-1.5 font-medium text-neutral-700">Giao theo loại đơn vị</p>
            {template.assignments.unitTypes.length === 0 ? (
              <p className="text-neutral-600">Không giao theo loại đơn vị nào.</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {template.assignments.unitTypes.map((type) => (
                  <li key={type.id}>
                    <Badge tone="primary">{type.name}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <div>
            <p className="mb-1.5 font-medium text-neutral-700">Giao riêng từng đơn vị</p>
            {baselineUnits.length === 0 ? (
              <p className="text-neutral-600">Không có đơn vị được giao riêng.</p>
            ) : (
              <ul className="flex flex-wrap gap-1.5">
                {baselineUnits.map((unit) => (
                  <li key={unit.id}>
                    <Badge>{unit.name}</Badge>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="flex flex-col gap-4">
      {saveError && <Alert tone="danger">{saveError}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-700" aria-live="polite">
          Tổng số đơn vị hiệu lực hiện tại: <strong className="tabular-nums">{formatNumber(template.unitCount)}</strong>
          <span className="text-neutral-600"> (theo cấu hình đã lưu; chỉ tính đơn vị đang hoạt động)</span>
          {dirty && <span className="ml-2 font-medium text-warning-700">· Có thay đổi chưa lưu</span>}
        </p>
        <div className="flex gap-2">
          <Button
            variant="ghost"
            disabled={!dirty || save.isPending}
            onClick={() => {
              setTypeIds(baselineTypeIds);
              setUnits(baselineUnits);
            }}
          >
            Hoàn tác
          </Button>
          <Button loading={save.isPending} disabled={!dirty} onClick={() => void onSave()}>
            Lưu đơn vị báo cáo
          </Button>
        </div>
      </div>
      <p className="text-sm text-neutral-600">
        Đơn vị phải báo cáo = các đơn vị đang hoạt động thuộc loại được giao, cộng các đơn vị được giao riêng.
      </p>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Giao theo loại đơn vị</CardTitle>
          </CardHeader>
          <CardContent>
            <QueryState query={types} empty={<EmptyState title="Chưa có loại đơn vị" className="py-6" />}>
              {(list) => (
                <ul className="flex flex-col gap-2">
                  {list.map((type) => (
                    <li key={type.id}>
                      <Checkbox checked={typeIds.includes(type.id)} onChange={(event) => toggleType(type.id, event.target.checked)}>
                        <span>
                          {type.name}
                          <span className="ml-1 text-xs text-neutral-600">({formatNumber(type.unitCount)} đơn vị)</span>
                          {!type.isActive && <span className="ml-1 text-xs text-warning-700">(ngừng hoạt động)</span>}
                        </span>
                      </Checkbox>
                    </li>
                  ))}
                </ul>
              )}
            </QueryState>
          </CardContent>
        </Card>

        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Giao riêng từng đơn vị ({formatNumber(units.length)})</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            {units.length > 0 && (
              <ul className="flex max-h-32 flex-wrap gap-1.5 overflow-y-auto" aria-label="Đơn vị được giao riêng">
                {units.map((unit) => (
                  <li key={unit.id}>
                    <Badge tone="primary" className="gap-1 pr-1">
                      {unit.name}
                      <IconButton aria-label={`Bỏ giao riêng đơn vị ${unit.name}`} size="sm" className="size-5 rounded-full" onClick={() => toggleUnit(unit, false)}>
                        <X className="size-3" aria-hidden="true" />
                      </IconButton>
                    </Badge>
                  </li>
                ))}
              </ul>
            )}
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
              <Input
                type="search"
                aria-label="Tìm đơn vị để giao riêng"
                className="pl-9"
                placeholder="Tìm đơn vị theo mã hoặc tên"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </div>
            <QueryState query={unitsQuery} empty={<EmptyState title="Không tìm thấy đơn vị" className="py-6" />}>
              {({ data, meta }) => (
                <div className="flex flex-col gap-2">
                  <ul className="divide-y divide-neutral-100 rounded-md border border-neutral-200">
                    {data.map((unit) => {
                      const covered = typeIds.includes(unit.unitType.id);
                      return (
                        <li key={unit.id} className="px-3 py-1.5">
                          <Checkbox
                            checked={selectedUnitIds.has(unit.id)}
                            onChange={(event) => toggleUnit({ id: unit.id, code: unit.code, name: unit.name }, event.target.checked)}
                          >
                            <span>
                              {unit.name}
                              <span className="ml-1 text-xs text-neutral-600">· {unit.unitType.name}</span>
                              {covered && <span className="ml-1 text-xs text-info-700">(đã thuộc loại được giao)</span>}
                            </span>
                          </Checkbox>
                        </li>
                      );
                    })}
                  </ul>
                  <Pagination page={meta.page} pageSize={meta.pageSize} total={meta.total} onPageChange={setPage} />
                </div>
              )}
            </QueryState>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
