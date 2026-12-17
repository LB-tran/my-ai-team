import { Download, Printer } from 'lucide-react';
import { getErrorMessage } from '@app/lib/api-client';
import type { AggregationGroupBy, AggregationInclude, AggregationRangeQuery } from '@app/lib/api-types';
import { useAuth } from '@app/lib/auth-context';
import { AGGREGATION_INCLUDE_LABELS, formatNumber, periodIndexOptions } from '@app/lib/format';
import { AggregationCharts } from '@/components/aggregation/AggregationCharts';
import { AggregationTable } from '@/components/aggregation/AggregationTable';
import { useUrlFilters } from '@/components/common/useUrlFilters';
import { QueryState } from '@/components/feedback/QueryState';
import {
  useExportPeriodAggregation, useExportRangeAggregation, usePeriodAggregation, useRangeAggregation,
} from '@/hooks/api/useAggregation';
import { useTemplates } from '@/hooks/api/useCatalog';
import { usePeriod, usePeriods } from '@/hooks/api/usePeriods';
import { useUnitTypes } from '@/hooks/api/useUnits';
import { usePageTitle } from '@/hooks/usePageTitle';
import { useToast } from '@/hooks/useToast';
import { Alert, Button, Card, EmptyState, FormField, PageHeader, Select, Tabs } from '@/components/ui';

type Mode = 'period' | 'range';
const INCLUDES = Object.keys(AGGREGATION_INCLUDE_LABELS) as AggregationInclude[];
const GROUPS: Array<{ value: AggregationGroupBy; label: string }> = [
  { value: 'NONE', label: 'Toàn tỉnh' },
  { value: 'UNIT_TYPE', label: 'Theo khối đơn vị' },
  { value: 'UNIT', label: 'Theo đơn vị' },
];

export default function AggregationPage() {
  usePageTitle('Tổng hợp số liệu');
  const { can } = useAuth();
  const toast = useToast();
  const { get, getInt, set } = useUrlFilters();

  const mode: Mode = get('mode') === 'range' ? 'range' : 'period';
  const periodId = get('periodId');
  const include = (INCLUDES as string[]).includes(get('include')) ? (get('include') as AggregationInclude) : 'APPROVED';
  const groupBy = (GROUPS.map((g) => g.value) as string[]).includes(get('groupBy')) ? (get('groupBy') as AggregationGroupBy) : 'NONE';
  const unitTypeId = get('unitTypeId');
  const year = getInt('year', new Date().getFullYear()) ?? new Date().getFullYear();
  const indicatorId = get('indicatorId') || undefined;

  const templates = useTemplates();
  const unitTypes = useUnitTypes();
  // Nhận periodId từ trang kỳ: suy ra biểu mẫu từ kỳ.
  const periodDetail = usePeriod(periodId || undefined);
  const templateId = get('templateId') || periodDetail.data?.template.id || '';
  const template = templates.data?.find((t) => t.id === templateId);
  const indexOptions = template ? periodIndexOptions(template.periodType) : [];
  const fromIndex = getInt('fromIndex', 1) ?? 1;
  const toIndex = getInt('toIndex', indexOptions.at(-1)?.value ?? 1) ?? 1;

  const periods = usePeriods({ templateId: templateId || undefined, pageSize: 100 });
  const selectablePeriods = periods.data?.data.filter((p) => p.status !== 'DRAFT') ?? [];

  const base = { include, groupBy, unitTypeId: unitTypeId || undefined };
  const periodQuery = usePeriodAggregation(periodId || undefined, base, mode === 'period');
  const rangeParams: AggregationRangeQuery | null =
    mode === 'range' && templateId && fromIndex <= toIndex ? { templateId, year, fromIndex, toIndex, ...base } : null;
  const rangeQuery = useRangeAggregation(rangeParams);
  const query = mode === 'period' ? periodQuery : rangeQuery;

  const exportPeriod = useExportPeriodAggregation();
  const exportRange = useExportRangeAggregation();
  const exporting = exportPeriod.isPending || exportRange.isPending;

  // Đổi biểu mẫu: bỏ kỳ đã chọn.
  function changeTemplate(id: string) {
    set({ templateId: id, periodId: null, fromIndex: null, toIndex: null, indicatorId: null });
  }

  async function onExport() {
    try {
      const name =
        mode === 'period'
          ? await exportPeriod.mutateAsync({ periodId, include })
          : await exportRange.mutateAsync(rangeParams!);
      toast.success(`Đã tải tệp ${name}.`);
    } catch (e) {
      toast.error(getErrorMessage(e), 'Không xuất được tệp Excel');
    }
  }

  const canExport = can('aggregation.export') && (mode === 'period' ? !!periodId : !!rangeParams);
  const ready = mode === 'period' ? !!periodId : !!rangeParams;

  return (
    <>
      <PageHeader
        title="Tổng hợp số liệu"
        description="Tổng hợp số liệu báo cáo theo kỳ hoặc lũy kế nhiều kỳ, kèm so sánh và biểu đồ."
        actions={
          <div className="flex flex-wrap gap-2 print:hidden">
            <Button variant="outline" leftIcon={<Printer aria-hidden="true" className="size-4" />} onClick={() => window.print()}>
              In
            </Button>
            {can('aggregation.export') && (
              <Button leftIcon={<Download aria-hidden="true" className="size-4" />} disabled={!canExport} loading={exporting} onClick={() => void onExport()}>
                Xuất Excel
              </Button>
            )}
          </div>
        }
      />

      <Card className="mb-4 p-4 print:hidden">
        <Tabs<Mode>
          ariaLabel="Chế độ tổng hợp"
          value={mode}
          onChange={(m) => set({ mode: m === 'range' ? 'range' : null, indicatorId: null })}
          tabs={[{ key: 'period', label: 'Theo kỳ' }, { key: 'range', label: 'Lũy kế' }]}
          className="mb-4"
        />
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <FormField label="Biểu mẫu">
            <Select value={templateId} onChange={(e) => changeTemplate(e.target.value)}>
              <option value="">— Chọn biểu mẫu —</option>
              {templates.data?.map((t) => (
                <option key={t.id} value={t.id}>{t.name}</option>
              ))}
            </Select>
          </FormField>
          {mode === 'period' ? (
            <FormField label="Kỳ báo cáo">
              <Select value={periodId} onChange={(e) => set({ periodId: e.target.value, templateId: templateId || null, indicatorId: null })} disabled={!templateId}>
                <option value="">— Chọn kỳ —</option>
                {selectablePeriods.map((p) => (
                  <option key={p.id} value={p.id}>{p.name}</option>
                ))}
              </Select>
            </FormField>
          ) : (
            <>
              <FormField label="Năm">
                <Select value={year} onChange={(e) => set({ year: e.target.value, indicatorId: null })}>
                  {Array.from({ length: 7 }, (_, i) => new Date().getFullYear() + 1 - i).map((y) => (
                    <option key={y} value={y}>{y}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Từ kỳ">
                <Select value={fromIndex} onChange={(e) => set({ fromIndex: e.target.value, templateId })} disabled={!template}>
                  {indexOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              </FormField>
              <FormField label="Đến kỳ" error={fromIndex > toIndex ? 'Kỳ kết thúc phải sau hoặc bằng kỳ bắt đầu.' : undefined}>
                <Select value={toIndex} onChange={(e) => set({ toIndex: e.target.value, templateId })} disabled={!template}>
                  {indexOptions.map((o) => (
                    <option key={o.value} value={o.value}>{o.label}</option>
                  ))}
                </Select>
              </FormField>
            </>
          )}
          <FormField label="Phạm vi số liệu">
            <Select value={include} onChange={(e) => set({ include: e.target.value === 'APPROVED' ? null : e.target.value })}>
              {INCLUDES.map((i) => (
                <option key={i} value={i}>{AGGREGATION_INCLUDE_LABELS[i]}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Nhóm theo">
            <Select value={groupBy} onChange={(e) => set({ groupBy: e.target.value === 'NONE' ? null : e.target.value })}>
              {GROUPS.map((g) => (
                <option key={g.value} value={g.value}>{g.label}</option>
              ))}
            </Select>
          </FormField>
          <FormField label="Khối đơn vị">
            <Select value={unitTypeId} onChange={(e) => set({ unitTypeId: e.target.value })}>
              <option value="">Tất cả khối</option>
              {unitTypes.data?.map((u) => (
                <option key={u.id} value={u.id}>{u.name}</option>
              ))}
            </Select>
          </FormField>
        </div>
      </Card>

      {!ready ? (
        <Card>
          <EmptyState
            title={mode === 'period' ? 'Chọn biểu mẫu và kỳ báo cáo' : 'Chọn biểu mẫu, năm và khoảng kỳ'}
            description="Kết quả tổng hợp sẽ hiển thị tại đây."
          />
        </Card>
      ) : (
        <QueryState query={query} empty={<Card><EmptyState title="Chưa có chỉ tiêu nào để tổng hợp" /></Card>} isEmpty={(r) => r.rows.length === 0 && r.coverage.expected === 0}>
          {(result) => {
            const scopeTemplateId = result.scope.kind === 'PERIOD' ? result.scope.period.template.id : result.scope.template.id;
            const scopeTitle = result.scope.kind === 'PERIOD' ? result.scope.period.name : `${result.scope.template.name} — năm ${result.scope.year}, ${result.scope.periods.length} kỳ`;
            const short = result.coverage.included < result.coverage.expected;
            return (
              <div className="flex flex-col gap-6">
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-neutral-700">
                    <span className="font-semibold text-neutral-900">{scopeTitle}</span> · {AGGREGATION_INCLUDE_LABELS[result.include]} · Đã tính{' '}
                    <strong>{formatNumber(result.coverage.included)}/{formatNumber(result.coverage.expected)}</strong> báo cáo
                  </p>
                  {short && (
                    <Alert tone="warning" title="Số liệu chưa đầy đủ">
                      Mới tính {formatNumber(result.coverage.included)} trên {formatNumber(result.coverage.expected)} báo cáo phải có
                      {result.include === 'APPROVED' ? ' (chỉ gồm báo cáo đã duyệt)' : ''}. Tổng hợp có thể thay đổi khi các báo cáo còn lại được gửi/duyệt.
                    </Alert>
                  )}
                  {result.scope.kind === 'RANGE' && (
                    <Alert tone="info">
                      Chỉ tiêu có nhãn <strong>số tại kỳ cuối</strong> không cộng dồn: lấy số của kỳ muộn nhất trong khoảng có báo cáo được tính.
                    </Alert>
                  )}
                </div>
                {result.rows.length === 0 ? (
                  <Card><EmptyState title="Chưa có số liệu để tổng hợp" description="Chưa có báo cáo nào thuộc phạm vi đã chọn." /></Card>
                ) : (
                  <>
                    <AggregationTable result={result} />
                    <AggregationCharts
                      result={result}
                      templateId={scopeTemplateId}
                      include={result.include}
                      indicatorId={indicatorId}
                      onIndicatorChange={(id) => set({ indicatorId: id })}
                    />
                  </>
                )}
              </div>
            );
          }}
        </QueryState>
      )}
    </>
  );
}
