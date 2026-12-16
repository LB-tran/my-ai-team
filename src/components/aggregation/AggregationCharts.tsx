import { useMemo } from 'react';
import { Bar, BarChart, CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { getErrorMessage } from '@app/lib/api-client';
import type { AggregationInclude, AggregationResult, ID } from '@app/lib/api-types';
import { formatNumber } from '@app/lib/format';
import { useTrend } from '@/hooks/api/useAggregation';
import { Card, CardContent, CardHeader, CardTitle, EmptyState, ErrorState, FormField, LoadingBlock, Select } from '@/components/ui';

const PRIMARY = '#b4232a';
const GRID = '#dde0e5';
const AXIS = '#5b626e';
const MAX_BARS = 20;

const tooltipFormatter = (value: unknown) => formatNumber(typeof value === 'number' ? value : null);

type Props = {
  result: AggregationResult;
  templateId: ID | undefined;
  include: AggregationInclude;
  indicatorId: ID | undefined;
  onIndicatorChange: (id: ID) => void;
};

export function AggregationCharts({ result, templateId, include, indicatorId, onIndicatorChange }: Props) {
  const rows = result.rows;
  const row = rows.find((r) => r.indicatorId === indicatorId) ?? rows.find((r) => r.total !== null) ?? rows[0];

  const barData = useMemo(() => {
    if (!row || result.groupBy === 'NONE') return [];
    return result.groups
      .map((g) => ({ name: g.name, value: row.byGroup[g.id] ?? null }))
      .filter((d): d is { name: string; value: number } => d.value !== null)
      .sort((a, b) => b.value - a.value)
      .slice(0, MAX_BARS);
  }, [row, result.groups, result.groupBy]);

  const trend = useTrend(row && templateId ? { templateId, indicatorId: row.indicatorId, include } : null);
  const trendPoints = useMemo(
    () => (trend.data?.points ?? []).map((p) => ({ name: p.name, value: p.total })),
    [trend.data],
  );
  const hasTrendValues = trendPoints.some((p) => p.value !== null);

  if (!row) return null;
  const unit = row.unitLabel;
  const groupLabel = result.groupBy === 'UNIT_TYPE' ? 'khối đơn vị' : 'đơn vị';

  return (
    <Card className="print:break-inside-avoid">
      <CardHeader>
        <CardTitle>Biểu đồ</CardTitle>
        <div className="w-full sm:w-96 print:hidden">
          <FormField label="Chỉ tiêu">
            <Select value={row.indicatorId} onChange={(e) => onIndicatorChange(e.target.value)}>
              {rows.map((r) => (
                <option key={r.indicatorId} value={r.indicatorId}>
                  {r.code} — {r.name}
                </option>
              ))}
            </Select>
          </FormField>
        </div>
      </CardHeader>
      <CardContent className="grid gap-8 xl:grid-cols-2">
        {result.groupBy !== 'NONE' && (
          <section aria-labelledby="chart-bar-title">
            <h3 id="chart-bar-title" className="text-sm font-semibold text-neutral-900">
              {row.name} theo {groupLabel}
            </h3>
            <p className="mb-2 text-xs text-neutral-600">Đơn vị tính: {unit}. Sắp giảm dần, tối đa {MAX_BARS} cột.</p>
            {barData.length === 0 ? (
              <EmptyState title="Chưa có số liệu để vẽ biểu đồ" className="py-8" />
            ) : (
              <div
                role="img"
                aria-label={`Biểu đồ cột ${row.name} theo ${groupLabel}: ${barData.map((d) => `${d.name} ${formatNumber(d.value)}`).join('; ')}`}
                style={{ height: barData.length * 32 + 56 }}
              >
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} layout="vertical" margin={{ top: 4, right: 24, bottom: 20, left: 8 }}>
                    <CartesianGrid stroke={GRID} horizontal={false} />
                    <XAxis type="number" tick={{ fill: AXIS, fontSize: 12 }} tickFormatter={(v: number) => formatNumber(v)} label={{ value: unit, position: 'insideBottom', offset: -12, fill: AXIS, fontSize: 12 }} />
                    <YAxis type="category" dataKey="name" width={150} tick={{ fill: AXIS, fontSize: 12 }} interval={0} tickFormatter={(v: string) => (v.length > 22 ? `${v.slice(0, 21)}…` : v)} />
                    <Tooltip formatter={tooltipFormatter} cursor={{ fill: '#f6f7f8' }} />
                    <Bar dataKey="value" name={`${row.name} (${unit})`} fill={PRIMARY} radius={[0, 3, 3, 0]} isAnimationActive={false} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            )}
          </section>
        )}

        <section aria-labelledby="chart-trend-title">
          <h3 id="chart-trend-title" className="text-sm font-semibold text-neutral-900">
            Xu hướng {row.name} qua các kỳ
          </h3>
          <p className="mb-2 text-xs text-neutral-600">Đơn vị tính: {unit}. Tối đa 12 kỳ gần nhất.</p>
          {!templateId ? (
            <EmptyState title="Chưa xác định biểu mẫu" className="py-8" />
          ) : trend.isPending ? (
            <LoadingBlock />
          ) : trend.isError ? (
            <ErrorState message={getErrorMessage(trend.error)} onRetry={() => void trend.refetch()} className="py-8" />
          ) : !hasTrendValues ? (
            <EmptyState title="Chưa có số liệu để vẽ biểu đồ" className="py-8" />
          ) : (
            <div
              role="img"
              aria-label={`Biểu đồ đường xu hướng ${row.name}: ${trendPoints.map((p) => `${p.name} ${formatNumber(p.value)}`).join('; ')}`}
              className="h-72"
            >
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendPoints} margin={{ top: 8, right: 16, bottom: 8, left: 8 }}>
                  <CartesianGrid stroke={GRID} vertical={false} />
                  <XAxis dataKey="name" tick={{ fill: AXIS, fontSize: 12 }} />
                  <YAxis tick={{ fill: AXIS, fontSize: 12 }} tickFormatter={(v: number) => formatNumber(v)} width={72} label={{ value: unit, angle: -90, position: 'insideLeft', fill: AXIS, fontSize: 12 }} />
                  <Tooltip formatter={tooltipFormatter} />
                  <Line type="monotone" dataKey="value" name={`${row.name} (${unit})`} stroke={PRIMARY} strokeWidth={2} dot={{ r: 3, fill: PRIMARY }} connectNulls={false} isAnimationActive={false} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </CardContent>
    </Card>
  );
}
