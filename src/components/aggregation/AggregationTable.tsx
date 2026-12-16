import { useMemo } from 'react';
import clsx from 'clsx';
import type { AggregationResult, AggregationRow } from '@app/lib/api-types';
import { computeDelta, formatNumber, formatPercentSigned, formatSigned } from '@app/lib/format';
import { Badge, Table, TableContainer, TBody, Td, Th, THead, Tr } from '@/components/ui';

type FieldGroup = { fieldId: string; name: string; rows: Array<{ row: AggregationRow; depth: number }> };

function group(rows: AggregationRow[]): FieldGroup[] {
  const byField = new Map<string, AggregationRow[]>();
  for (const r of rows) byField.set(r.field.id, [...(byField.get(r.field.id) ?? []), r]);
  return [...byField.entries()].map(([fieldId, list]) => {
    const ids = new Set(list.map((r) => r.indicatorId));
    const kids = new Map<string, AggregationRow[]>();
    const roots: AggregationRow[] = [];
    for (const r of list) {
      if (r.parentId && ids.has(r.parentId)) kids.set(r.parentId, [...(kids.get(r.parentId) ?? []), r]);
      else roots.push(r);
    }
    const out: FieldGroup['rows'] = [];
    const walk = (r: AggregationRow, depth: number) => {
      out.push({ row: r, depth });
      (kids.get(r.indicatorId) ?? []).forEach((k) => walk(k, depth + 1));
    };
    roots.forEach((r) => walk(r, 0));
    return { fieldId, name: list[0]!.field.name, rows: out };
  });
}

/** Tổng của dòng: NONE hoặc null -> null (hiện "—"). */
function totalOf(row: AggregationRow): number | null {
  return row.aggregation === 'NONE' ? null : row.total;
}

function DeltaCells({ current, base }: { current: number | null; base: number | null }) {
  const { abs, pct } = computeDelta(current, base);
  const tone = abs === null || abs === 0 ? '' : abs > 0 ? 'text-success-700' : 'text-danger-700';
  return (
    <>
      <Td numeric className={clsx('whitespace-nowrap', tone)}>{formatSigned(abs)}</Td>
      <Td numeric className={clsx('whitespace-nowrap', tone)}>{formatPercentSigned(pct)}</Td>
    </>
  );
}

export function AggregationTable({ result }: { result: AggregationResult }) {
  const isPeriod = result.scope.kind === 'PERIOD';
  const groups = useMemo(() => group(result.rows), [result.rows]);
  const extraCols = result.groups.length;
  const colCount = 3 + (isPeriod ? 6 : 0) + extraCols;

  return (
    <TableContainer stickyFirstColumn aria-label="Bảng tổng hợp số liệu" className="max-h-[75vh]">
      <Table>
        <THead>
          <Tr>
            <Th className="min-w-72">Chỉ tiêu</Th>
            <Th>ĐVT</Th>
            <Th numeric>Tổng</Th>
            {isPeriod && (
              <>
                <Th numeric>Kỳ trước</Th>
                <Th numeric>Tăng/giảm</Th>
                <Th numeric>%</Th>
                <Th numeric>Cùng kỳ năm trước</Th>
                <Th numeric>Tăng/giảm</Th>
                <Th numeric>%</Th>
              </>
            )}
            {result.groups.map((g) => (
              <Th key={g.id} numeric className="min-w-32 whitespace-normal" title={g.name}>
                {g.name}
              </Th>
            ))}
          </Tr>
        </THead>
        <TBody>
          {groups.flatMap((fg) => [
            <Tr key={`f-${fg.fieldId}`}>
              <Td colSpan={colCount} className="bg-neutral-100 text-sm font-semibold text-primary-800">
                {fg.name}
              </Td>
            </Tr>,
            ...fg.rows.map(({ row, depth }) => {
              const total = totalOf(row);
              return (
                <Tr key={row.indicatorId}>
                  <Td>
                    <div style={{ paddingLeft: `${depth * 1.25}rem` }}>
                      <span className={clsx(depth === 0 && 'font-medium')}>{row.name}</span>
                      <div className="flex flex-wrap items-center gap-1.5 text-xs text-neutral-600">
                        <span className="font-mono">{row.code}</span>
                        {!isPeriod && !row.cumulative && row.aggregation !== 'NONE' && (
                          <Badge tone="info" title="Chỉ tiêu không cộng dồn: lấy số của kỳ muộn nhất có báo cáo được tính">
                            số tại kỳ cuối
                          </Badge>
                        )}
                        {row.aggregation === 'AVERAGE' && <Badge>trung bình</Badge>}
                        <span>({formatNumber(row.reportCount)} báo cáo)</span>
                      </div>
                    </div>
                  </Td>
                  <Td className="whitespace-nowrap">{row.unitLabel}</Td>
                  <Td numeric className="font-semibold whitespace-nowrap">{formatNumber(total, row.valueType)}</Td>
                  {isPeriod && (
                    <>
                      <Td numeric className="whitespace-nowrap">{formatNumber(row.previous, row.valueType)}</Td>
                      <DeltaCells current={total} base={row.previous} />
                      <Td numeric className="whitespace-nowrap">{formatNumber(row.samePeriodLastYear, row.valueType)}</Td>
                      <DeltaCells current={total} base={row.samePeriodLastYear} />
                    </>
                  )}
                  {result.groups.map((g) => (
                    <Td key={g.id} numeric className="whitespace-nowrap">
                      {formatNumber(row.byGroup[g.id] ?? null, row.valueType)}
                    </Td>
                  ))}
                </Tr>
              );
            }),
          ])}
        </TBody>
      </Table>
    </TableContainer>
  );
}
