import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowDown, ArrowUp, ListOrdered, Search } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { Field, ID, Indicator, TemplateDetail } from '@app/lib/api-types';
import { formatNumber } from '@app/lib/format';
import { useDebouncedValue } from '@/components/admin/common';
import { QueryState } from '@/components/feedback/QueryState';
import { Alert, Badge, Button, Card, CardContent, CardHeader, CardTitle, Checkbox, EmptyState, IconButton, Input } from '@/components/ui';
import { useFields, useIndicators, useSetTemplateIndicators } from '@/hooks/api/useCatalog';
import { useToast } from '@/hooks/useToast';
import { descendantIds, orderTree } from './indicator-tree';

type Item = { id: ID; isRequired: boolean };
const sig = (items: Item[]) => items.map((item) => `${item.id}:${item.isRequired ? 1 : 0}`).join('|');

type Props = {
  template: TemplateDetail;
  readOnly: boolean;
  onDirtyChange: (dirty: boolean) => void;
};

/** Hộp chọn có trạng thái "một phần". */
function GroupCheckbox({
  checked,
  indeterminate,
  onChange,
  label,
}: {
  checked: boolean;
  indeterminate: boolean;
  onChange: (checked: boolean) => void;
  label: string;
}) {
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return <Checkbox ref={ref} aria-label={label} checked={checked} onChange={(event) => onChange(event.target.checked)} />;
}

export function TemplateIndicatorsTab({ template, readOnly, onDirtyChange }: Props) {
  const toast = useToast();
  const catalog = useIndicators();
  const fields = useFields();
  const save = useSetTemplateIndicators();
  const [saveError, setSaveError] = useState<string | null>(null);
  const [searchText, setSearchText] = useState('');
  const search = useDebouncedValue(searchText, 200).trim().toLowerCase();

  // ----- Trạng thái nháp so với bản đã lưu -----
  const baseline = useMemo<Item[]>(
    () =>
      [...template.indicators]
        .sort((a, b) => a.sortOrder - b.sortOrder)
        .map((entry) => ({ id: entry.indicator.id, isRequired: entry.isRequired })),
    [template.indicators],
  );
  const baselineSig = sig(baseline);
  const [items, setItems] = useState<Item[]>(baseline);
  const previousSig = useRef(baselineSig);
  useEffect(() => {
    if (previousSig.current === baselineSig) return;
    // Bản đã lưu đổi (sau khi lưu / tải lại): chỉ ghi đè nháp khi nháp chưa bị sửa.
    setItems((current) => (sig(current) === previousSig.current ? baseline : current));
    previousSig.current = baselineSig;
  }, [baselineSig, baseline]);
  const dirty = sig(items) !== baselineSig;
  useEffect(() => onDirtyChange(dirty), [dirty, onDirtyChange]);

  // ----- Dữ liệu danh mục -----
  const all = useMemo(() => {
    const map = new Map<ID, Indicator>();
    for (const entry of template.indicators) map.set(entry.indicator.id, entry.indicator);
    for (const indicator of catalog.data ?? []) map.set(indicator.id, indicator);
    return [...map.values()];
  }, [catalog.data, template.indicators]);
  const byId = useMemo(() => new Map(all.map((indicator) => [indicator.id, indicator])), [all]);
  const fieldOrder = useMemo(() => (fields.data ?? []).map((field: Field) => field.id), [fields.data]);

  const selectedIds = useMemo(() => new Set(items.map((item) => item.id)), [items]);

  /** Thứ tự danh mục: lĩnh vực theo thứ tự, trong lĩnh vực theo cây cha–con. */
  const catalogRank = useMemo(() => {
    const byField = new Map<ID, Indicator[]>();
    for (const indicator of all) byField.set(indicator.field.id, [...(byField.get(indicator.field.id) ?? []), indicator]);
    const ids = [...fieldOrder.filter((id) => byField.has(id)), ...[...byField.keys()].filter((id) => !fieldOrder.includes(id))];
    const rank = new Map<ID, number>();
    for (const fieldId of ids) for (const row of orderTree(byField.get(fieldId) ?? [])) rank.set(row.item.id, rank.size);
    return rank;
  }, [all, fieldOrder]);

  /** Nhóm hiển thị trong khung chọn (đã lọc theo ô tìm kiếm). */
  const groups = useMemo(() => {
    const byField = new Map<ID, Indicator[]>();
    for (const indicator of all) {
      if (!indicator.isActive && !selectedIds.has(indicator.id)) continue; // chỉ tiêu ngừng dùng: chỉ hiện nếu đang được chọn
      byField.set(indicator.field.id, [...(byField.get(indicator.field.id) ?? []), indicator]);
    }
    const ids = [...fieldOrder.filter((id) => byField.has(id)), ...[...byField.keys()].filter((id) => !fieldOrder.includes(id))];
    return ids.map((fieldId) => {
      const list = byField.get(fieldId) ?? [];
      const rows = orderTree(list);
      const visible = search
        ? rows.filter(({ item }) => item.name.toLowerCase().includes(search) || item.code.toLowerCase().includes(search))
        : rows;
      return { fieldId, fieldName: list[0]?.field.name ?? '', all: list, rows: visible };
    });
  }, [all, fieldOrder, search, selectedIds]);

  // ----- Thao tác -----
  function toggle(id: ID, checked: boolean) {
    setItems((current) => {
      const has = new Set(current.map((item) => item.id));
      if (!checked) {
        const removed = descendantIds(all, id);
        removed.add(id); // bỏ cha thì bỏ luôn con cháu
        return current.filter((item) => !removed.has(item.id));
      }
      // Chọn con thì tự chọn các cấp cha (cha đứng trước con).
      const chain: ID[] = [];
      let cursor: Indicator | undefined = byId.get(id);
      const seen = new Set<ID>();
      while (cursor && !seen.has(cursor.id)) {
        seen.add(cursor.id);
        chain.unshift(cursor.id);
        cursor = cursor.parentId ? byId.get(cursor.parentId) : undefined;
      }
      const additions = chain.filter((chainId) => !has.has(chainId)).map((chainId) => ({ id: chainId, isRequired: true }));
      return [...current, ...additions];
    });
  }

  function toggleGroup(fieldId: ID, checked: boolean) {
    const group = groups.find((entry) => entry.fieldId === fieldId);
    if (!group) return;
    const ids = new Set(group.all.map((indicator) => indicator.id));
    setItems((current) => {
      if (!checked) return current.filter((item) => !ids.has(item.id));
      const has = new Set(current.map((item) => item.id));
      const additions = orderTree(group.all.filter((indicator) => indicator.isActive))
        .map((row) => row.item.id)
        .filter((id) => !has.has(id))
        .map((id) => ({ id, isRequired: true }));
      return [...current, ...additions];
    });
  }

  function move(index: number, delta: -1 | 1) {
    setItems((current) => {
      const target = index + delta;
      if (target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved as Item);
      return next;
    });
  }

  function setRequired(id: ID, isRequired: boolean) {
    setItems((current) => current.map((item) => (item.id === id ? { ...item, isRequired } : item)));
  }

  function sortByCatalog() {
    setItems((current) =>
      [...current].sort((a, b) => (catalogRank.get(a.id) ?? Number.MAX_SAFE_INTEGER) - (catalogRank.get(b.id) ?? Number.MAX_SAFE_INTEGER)),
    );
  }

  async function onSave() {
    setSaveError(null);
    try {
      await save.mutateAsync({
        id: template.id,
        body: { items: items.map((item, index) => ({ indicatorId: item.id, sortOrder: index + 1, isRequired: item.isRequired })) },
      });
      toast.success('Đã lưu danh sách chỉ tiêu của biểu mẫu.');
    } catch (error) {
      setSaveError(getErrorMessage(error));
    }
  }

  const activeCount = all.filter((indicator) => indicator.isActive).length;

  const selectedList = (
    <Card className="min-w-0">
      <CardHeader>
        <CardTitle>Chỉ tiêu đã chọn ({formatNumber(items.length)})</CardTitle>
        {!readOnly && items.length > 1 && (
          <Button size="sm" variant="outline" leftIcon={<ListOrdered className="size-4" aria-hidden="true" />} onClick={sortByCatalog}>
            Sắp theo thứ tự danh mục
          </Button>
        )}
      </CardHeader>
      {items.length === 0 ? (
        <EmptyState title="Chưa chọn chỉ tiêu nào" description={readOnly ? undefined : 'Tick chỉ tiêu ở khung bên cạnh để thêm vào biểu mẫu.'} className="py-8" />
      ) : (
        <ol className="max-h-[32rem] divide-y divide-neutral-200 overflow-y-auto" aria-label="Thứ tự chỉ tiêu trong biểu mẫu">
          {items.map((item, index) => {
            const indicator = byId.get(item.id);
            const label = indicator ? `${indicator.code} — ${indicator.name}` : item.id;
            return (
              <li key={item.id} className="flex items-start gap-2 px-4 py-2.5">
                <span className="w-7 shrink-0 pt-0.5 text-right text-xs text-neutral-600 tabular-nums">{index + 1}.</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm break-words text-neutral-900">{label}</p>
                  <p className="mt-0.5 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-600">
                    <span>{indicator?.field.name}</span>
                    {indicator && !indicator.isActive && <Badge tone="warning">Ngừng hoạt động</Badge>}
                    {readOnly ? (
                      <Badge tone={item.isRequired ? 'primary' : 'neutral'}>{item.isRequired ? 'Bắt buộc' : 'Không bắt buộc'}</Badge>
                    ) : (
                      <Checkbox checked={item.isRequired} onChange={(event) => setRequired(item.id, event.target.checked)}>
                        Bắt buộc
                      </Checkbox>
                    )}
                  </p>
                </div>
                {!readOnly && (
                  <div className="flex shrink-0">
                    <IconButton aria-label={`Chuyển lên: ${label}`} size="sm" disabled={index === 0} onClick={() => move(index, -1)}>
                      <ArrowUp className="size-4" aria-hidden="true" />
                    </IconButton>
                    <IconButton aria-label={`Chuyển xuống: ${label}`} size="sm" disabled={index === items.length - 1} onClick={() => move(index, 1)}>
                      <ArrowDown className="size-4" aria-hidden="true" />
                    </IconButton>
                  </div>
                )}
              </li>
            );
          })}
        </ol>
      )}
    </Card>
  );

  if (readOnly) return selectedList;

  return (
    <div className="flex flex-col gap-4">
      {saveError && <Alert tone="danger">{saveError}</Alert>}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-neutral-700" aria-live="polite">
          Đã chọn <strong className="tabular-nums">{formatNumber(items.length)}</strong> / {formatNumber(activeCount)} chỉ tiêu đang hoạt động
          {dirty && <span className="ml-2 font-medium text-warning-700">· Có thay đổi chưa lưu</span>}
        </p>
        <div className="flex gap-2">
          <Button variant="ghost" disabled={!dirty || save.isPending} onClick={() => setItems(baseline)}>
            Hoàn tác
          </Button>
          <Button loading={save.isPending} disabled={!dirty} onClick={() => void onSave()}>
            Lưu chỉ tiêu
          </Button>
        </div>
      </div>

      <div className="grid items-start gap-4 lg:grid-cols-2">
        <Card className="min-w-0">
          <CardHeader>
            <CardTitle>Danh mục chỉ tiêu</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="relative">
              <Search aria-hidden="true" className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-neutral-500" />
              <Input
                type="search"
                aria-label="Tìm chỉ tiêu"
                className="pl-9"
                placeholder="Tìm theo mã hoặc tên chỉ tiêu"
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
            </div>
            <p className="text-xs text-neutral-600">Chọn chỉ tiêu con sẽ tự chọn chỉ tiêu cha; bỏ chỉ tiêu cha sẽ bỏ luôn các chỉ tiêu con.</p>
            <QueryState query={catalog} empty={<EmptyState title="Chưa có chỉ tiêu trong danh mục" className="py-6" />}>
              {() => (
                <div className="max-h-[32rem] overflow-y-auto rounded-md border border-neutral-200">
                  {groups.filter((group) => group.rows.length > 0).length === 0 ? (
                    <EmptyState title="Không có chỉ tiêu phù hợp" className="py-6" />
                  ) : (
                    groups
                      .filter((group) => group.rows.length > 0)
                      .map((group) => {
                        const selectable = group.all.filter((indicator) => indicator.isActive);
                        const chosen = selectable.filter((indicator) => selectedIds.has(indicator.id)).length;
                        const allChosen = selectable.length > 0 && chosen === selectable.length;
                        return (
                          <section key={group.fieldId} aria-label={group.fieldName}>
                            <div className="sticky top-0 z-[1] flex items-center gap-2 border-b border-neutral-200 bg-primary-50 px-3 py-2">
                              <GroupCheckbox
                                label={`Chọn cả nhóm ${group.fieldName}`}
                                checked={allChosen}
                                indeterminate={chosen > 0 && !allChosen}
                                onChange={(checked) => toggleGroup(group.fieldId, checked)}
                              />
                              <span className="text-sm font-semibold text-primary-900">{group.fieldName}</span>
                              <span className="ml-auto text-xs text-neutral-600 tabular-nums">
                                {chosen}/{selectable.length}
                              </span>
                            </div>
                            <ul>
                              {group.rows.map(({ item, depth }) => (
                                <li
                                  key={item.id}
                                  className="border-b border-neutral-100 py-1.5 pr-3 last:border-b-0"
                                  style={{ paddingLeft: `${0.75 + depth * 1.5}rem` }}
                                >
                                  <Checkbox checked={selectedIds.has(item.id)} onChange={(event) => toggle(item.id, event.target.checked)}>
                                    <span className="text-sm">
                                      <span className="mr-1 font-mono text-xs text-neutral-600">{item.code}</span>
                                      {item.name}
                                      {!item.isActive && <span className="ml-1 text-xs text-warning-700">(ngừng hoạt động)</span>}
                                    </span>
                                  </Checkbox>
                                </li>
                              ))}
                            </ul>
                          </section>
                        );
                      })
                  )}
                </div>
              )}
            </QueryState>
          </CardContent>
        </Card>
        {selectedList}
      </div>
    </div>
  );
}
