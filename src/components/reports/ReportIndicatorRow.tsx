import { memo, useId, useState } from 'react';
import clsx from 'clsx';
import type { ReportIndicator } from '@app/lib/api-types';
import { formatNumber, formatNumberInput, parseNumberInput } from '@app/lib/format';
import { Input, NumberInput, Td, Tr } from '@/components/ui';
import type { RowStore } from './report-validation';

type Props = {
  indicator: ReportIndicator;
  depth: number;
  editable: boolean;
  /** lỗi do kiểm tra khi gửi / do server */
  error: string | undefined;
  store: RowStore;
  onEdit: (indicatorId: string) => void;
};

/**
 * Một dòng chỉ tiêu. Giữ state ô nhập cục bộ nên gõ phím chỉ render lại đúng dòng này
 * (dòng được memo; cha truyền callback ổn định).
 */
export const ReportIndicatorRow = memo(function ReportIndicatorRow({ indicator: ind, depth, editable, error, store, onEdit }: Props) {
  const errId = useId();
  const [text, setText] = useState(() => store.get(ind.indicatorId)?.text ?? formatNumberInput(ind.value));
  const [note, setNote] = useState(() => store.get(ind.indicatorId)?.note ?? ind.note ?? '');
  const [blurError, setBlurError] = useState<string | null>(null);
  const shownError = error ?? blurError ?? undefined;

  function commit(nextText: string, nextNote: string) {
    store.set(ind.indicatorId, { text: nextText, note: nextNote });
    onEdit(ind.indicatorId);
  }

  return (
    <Tr data-row-invalid={shownError ? 'true' : undefined} className={clsx(shownError && 'bg-danger-50!')}>
      <Td className="align-top font-mono text-xs whitespace-nowrap text-neutral-600">{ind.code}</Td>
      <Td className="min-w-64 align-top">
        <div style={{ paddingLeft: `${depth * 1.25}rem` }}>
          <span className={clsx(depth === 0 && 'font-medium')}>
            {ind.name}
            {ind.isRequired && (
              <>
                <span aria-hidden="true" className="ml-0.5 text-danger-600">*</span>
                <span className="sr-only"> (bắt buộc)</span>
              </>
            )}
          </span>
          {ind.description && <p className="mt-0.5 text-xs text-neutral-600">{ind.description}</p>}
        </div>
      </Td>
      <Td className="align-top whitespace-nowrap text-neutral-700">{ind.unitLabel}</Td>
      <Td numeric className="align-top whitespace-nowrap text-neutral-600">{formatNumber(ind.previousValue, ind.valueType)}</Td>
      <Td className="w-44 align-top">
        {editable ? (
          <>
            <NumberInput
              data-value-input=""
              aria-label={`Giá trị: ${ind.code} ${ind.name} (${ind.unitLabel})`}
              aria-describedby={shownError ? errId : undefined}
              invalid={!!shownError}
              value={text}
              maxLength={20}
              onChange={(e) => {
                setText(e.target.value);
                setBlurError(null);
                commit(e.target.value, note);
              }}
              onBlur={() => {
                const parsed = parseNumberInput(text, ind.valueType);
                setBlurError(parsed.ok ? null : parsed.message);
              }}
            />
            {shownError && (
              <p id={errId} role="alert" className="mt-1 text-xs text-danger-700">
                {shownError}
              </p>
            )}
          </>
        ) : (
          <span className="block text-right font-medium tabular-nums">{formatNumber(ind.value, ind.valueType)}</span>
        )}
      </Td>
      <Td className="min-w-48 align-top">
        {editable ? (
          <Input
            aria-label={`Ghi chú: ${ind.code}`}
            value={note}
            maxLength={500}
            onChange={(e) => {
              setNote(e.target.value);
              commit(text, e.target.value);
            }}
          />
        ) : (
          <span className="text-neutral-700">{ind.note ?? ''}</span>
        )}
      </Td>
    </Tr>
  );
});
