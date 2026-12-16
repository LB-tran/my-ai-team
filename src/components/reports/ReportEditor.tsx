import { memo, useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { Check, CircleAlert, RotateCcw, Save, Send, Undo2 } from 'lucide-react';
import { useBlocker } from 'react-router';
import { ApiError, getErrorMessage } from '@app/lib/api-client';
import type { ReportDetail } from '@app/lib/api-types';
import { formatDateTime, formatNumberInput } from '@app/lib/format';
import {
  useApproveReport, useReturnReport, useSaveReportValues, useSubmitReport, useWithdrawReport,
} from '@/hooks/api/useReports';
import { useToast } from '@/hooks/useToast';
import {
  Alert, Button, Card, CardContent, CardHeader, CardTitle, ConfirmDialog, FormField, Table, TableContainer, TBody, Td, Th, THead, Textarea, Tr,
} from '@/components/ui';
import { ReportIndicatorRow } from './ReportIndicatorRow';
import { ApproveModal, ReturnModal } from './ReviewModals';
import { groupIndicators, issuesToErrors, validateReport, type RowStore } from './report-validation';

const NOTE_MAX = 4000;

function buildStore(report: ReportDetail): RowStore {
  return new Map(report.indicators.map((i) => [i.indicatorId, { text: formatNumberInput(i.value), note: i.note ?? '' }]));
}

/** Ô thuyết minh: state cục bộ để gõ không render lại cả bảng. */
const NoteBox = memo(function NoteBox({ initial, editable, onChange }: { initial: string; editable: boolean; onChange: (v: string) => void }) {
  const [value, setValue] = useState(initial);
  if (!editable) {
    return <p className="text-sm whitespace-pre-wrap text-neutral-800">{initial || 'Không có thuyết minh.'}</p>;
  }
  return (
    <FormField label="Thuyết minh chung" hint={`${value.length}/${NOTE_MAX} ký tự`} error={value.length > NOTE_MAX ? `Tối đa ${NOTE_MAX} ký tự.` : undefined}>
      <Textarea
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          onChange(e.target.value);
        }}
      />
    </FormField>
  );
});

type Props = {
  report: ReportDetail;
  /** Tải lại báo cáo từ server (bỏ thay đổi cục bộ). */
  onReload: () => Promise<ReportDetail | undefined>;
};

export function ReportEditor({ report, onReload }: Props) {
  const toast = useToast();
  const save = useSaveReportValues();
  const submit = useSubmitReport();
  const withdraw = useWithdrawReport();
  const approve = useApproveReport();
  const returnMut = useReturnReport();

  const can = (a: ReportDetail['allowedActions'][number]) => report.allowedActions.includes(a);
  const editable = can('SAVE');

  const store = useRef<RowStore>(buildStore(report));
  const reportNote = useRef(report.note ?? '');
  const tableRef = useRef<HTMLDivElement>(null);

  const [resetKey, setResetKey] = useState(0);
  const [dirty, setDirty] = useState(false);
  const [savedAt, setSavedAt] = useState<Date | null>(null);
  const [rowErrors, setRowErrors] = useState<Record<string, string>>({});
  const [general, setGeneral] = useState<string[]>([]);
  const [conflict, setConflict] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState<'submit' | 'withdraw' | null>(null);
  const [modal, setModal] = useState<'approve' | 'return' | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  const [focusToken, setFocusToken] = useState(0);

  const groups = useMemo(() => groupIndicators(report.indicators), [report.indicators]);
  const errorCount = Object.keys(rowErrors).length;

  const reinit = useCallback((detail: ReportDetail) => {
    store.current = buildStore(detail);
    reportNote.current = detail.note ?? '';
    setRowErrors({});
    setGeneral([]);
    setDirty(false);
    setConflict(false);
    setResetKey((k) => k + 1);
  }, []);

  // Trạng thái/quyền sửa đổi (vd sau gửi, rút, trả): nạp lại ô nhập từ dữ liệu server.
  const firstRun = useRef(true);
  useEffect(() => {
    if (firstRun.current) {
      firstRun.current = false;
      return;
    }
    reinit(report);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [report.status, editable]);

  // Chống mất dữ liệu: đóng tab + điều hướng trong router.
  useEffect(() => {
    if (!dirty) return;
    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = '';
    };
    window.addEventListener('beforeunload', handler);
    return () => window.removeEventListener('beforeunload', handler);
  }, [dirty]);
  const blocker = useBlocker(dirty);

  // Cuộn tới lỗi đầu tiên.
  useEffect(() => {
    if (focusToken === 0) return;
    const row = tableRef.current?.querySelector<HTMLElement>('[data-row-invalid="true"]');
    if (!row) return;
    row.scrollIntoView({ block: 'center', behavior: 'smooth' });
    row.querySelector<HTMLInputElement>('input[data-value-input]')?.focus({ preventScroll: true });
  }, [focusToken]);

  const onEdit = useCallback((id: string) => {
    setDirty(true);
    setRowErrors((prev) => {
      if (!(id in prev)) return prev;
      const { [id]: _removed, ...rest } = prev;
      return rest;
    });
  }, []);

  function showErrors(errors: Record<string, string>, extra: string[] = []) {
    setRowErrors(errors);
    setGeneral(extra);
    setFocusToken((t) => t + 1);
  }

  /** Xử lý lỗi từ server. Trả về true nếu đã xử lý (không cần toast chung). */
  function handleError(error: unknown, context: 'save' | 'submit' | 'other' = 'other'): void {
    if (error instanceof ApiError) {
      if (error.code === 'VERSION_CONFLICT') {
        setConflict(true);
        return;
      }
      if (error.code === 'INVALID_STATE') {
        toast.error(error.message, 'Trạng thái báo cáo đã thay đổi');
        void onReload().then((d) => d && reinit(d));
        return;
      }
      if (error.code === 'REPORT_INVALID') {
        const { errors, general: g } = issuesToErrors(error.details);
        showErrors(errors, [error.message, ...g]);
        return;
      }
      if (error.code === 'VALIDATION_ERROR') {
        const { errors, general: g } = issuesToErrors(error.details);
        const lines = Array.isArray(error.details)
          ? (error.details as Array<{ message?: string }>).map((d) => d.message).filter((m): m is string => !!m)
          : [];
        showErrors(errors, [error.message, ...g, ...lines.filter((l) => !g.includes(l))]);
        return;
      }
    }
    toast.error(getErrorMessage(error), context === 'save' ? 'Không lưu được' : context === 'submit' ? 'Không gửi được' : 'Không thực hiện được');
  }

  async function doSave(): Promise<ReportDetail | null> {
    const { errors, values } = validateReport(report.indicators, store.current, 'save');
    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      return null;
    }
    if (reportNote.current.length > NOTE_MAX) {
      setGeneral([`Thuyết minh tối đa ${NOTE_MAX} ký tự.`]);
      return null;
    }
    const detail = await save.mutateAsync({
      id: report.id,
      body: {
        version: report.version,
        note: reportNote.current.trim() || null,
        values: report.indicators.map((i) => ({
          indicatorId: i.indicatorId,
          value: values.get(i.indicatorId) ?? null,
          note: store.current.get(i.indicatorId)?.note.trim() || null,
        })),
      },
    });
    setDirty(false);
    setSavedAt(new Date());
    return detail;
  }

  async function onSave() {
    setBusy(true);
    setGeneral([]);
    try {
      const d = await doSave();
      if (d) toast.success('Đã lưu nháp.');
    } catch (e) {
      handleError(e, 'save');
    } finally {
      setBusy(false);
    }
  }

  function onClickSubmit() {
    const { errors } = validateReport(report.indicators, store.current, 'submit');
    if (Object.keys(errors).length > 0) {
      showErrors(errors);
      return;
    }
    setRowErrors({});
    setGeneral([]);
    setConfirm('submit');
  }

  async function doSubmit() {
    setBusy(true);
    try {
      let version = report.version;
      if (dirty) {
        const saved = await doSave();
        if (!saved) {
          setConfirm(null);
          return;
        }
        version = saved.version;
      }
      await submit.mutateAsync({ id: report.id, body: { version } });
      setConfirm(null);
      toast.success('Đã gửi báo cáo.');
    } catch (e) {
      setConfirm(null);
      handleError(e, 'submit');
    } finally {
      setBusy(false);
    }
  }

  async function doWithdraw() {
    setBusy(true);
    try {
      await withdraw.mutateAsync(report.id);
      toast.success('Đã rút báo cáo về trạng thái đang nhập.');
    } catch (e) {
      handleError(e);
    } finally {
      setConfirm(null);
      setBusy(false);
    }
  }

  async function doReview(kind: 'approve' | 'return', text: string) {
    setModalError(null);
    setBusy(true);
    try {
      if (kind === 'approve') await approve.mutateAsync({ id: report.id, body: text ? { note: text } : {} });
      else await returnMut.mutateAsync({ id: report.id, body: { reason: text } });
      setModal(null);
      toast.success(kind === 'approve' ? 'Đã duyệt báo cáo.' : 'Đã trả lại báo cáo.');
    } catch (e) {
      if (e instanceof ApiError && (e.code === 'INVALID_STATE' || e.code === 'VERSION_CONFLICT')) {
        setModal(null);
        handleError(e);
      } else {
        setModalError(getErrorMessage(e));
      }
    } finally {
      setBusy(false);
    }
  }

  async function doReload() {
    setBusy(true);
    try {
      const d = await onReload();
      if (d) {
        reinit(d);
        toast.info('Đã tải lại dữ liệu mới nhất từ máy chủ.');
      }
    } catch (e) {
      toast.error(getErrorMessage(e));
    } finally {
      setBusy(false);
    }
  }

  // Enter / mũi tên lên-xuống: chuyển ô giá trị.
  function onTableKeyDown(e: KeyboardEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (!(target instanceof HTMLInputElement) || !target.hasAttribute('data-value-input')) return;
    if (e.key !== 'Enter' && e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (e.nativeEvent.isComposing) return;
    const inputs = Array.from(tableRef.current?.querySelectorAll<HTMLInputElement>('input[data-value-input]') ?? []);
    const index = inputs.indexOf(target);
    const next = inputs[e.key === 'ArrowUp' ? index - 1 : index + 1];
    e.preventDefault();
    if (next) {
      next.focus();
      next.select();
    }
  }

  const statusText = conflict
    ? null
    : dirty
      ? 'Có thay đổi chưa lưu'
      : savedAt
        ? `Đã lưu lúc ${formatDateTime(savedAt.toISOString())}`
        : `Cập nhật lần cuối: ${formatDateTime(report.updatedAt)}`;

  return (
    <div className="flex flex-col gap-6">
      {conflict && (
        <Alert tone="danger" title="Báo cáo đã bị thay đổi ở nơi khác">
          <p>Dữ liệu trên máy chủ mới hơn bản bạn đang xem nên chưa thể lưu/gửi. Hệ thống không ghi đè âm thầm. Hãy tải lại dữ liệu (các thay đổi chưa lưu của bạn trên trang này sẽ mất).</p>
          <Button className="mt-2" size="sm" variant="danger" leftIcon={<RotateCcw aria-hidden="true" className="size-4" />} loading={busy} onClick={() => void doReload()}>
            Tải lại dữ liệu
          </Button>
        </Alert>
      )}
      {(errorCount > 0 || general.length > 0) && (
        <Alert tone="danger" title={errorCount > 0 ? `Có ${errorCount} chỉ tiêu chưa hợp lệ` : 'Dữ liệu chưa hợp lệ'}>
          {general.length > 0 && (
            <ul className="list-disc pl-5">
              {general.map((g, i) => (
                <li key={i}>{g}</li>
              ))}
            </ul>
          )}
          {errorCount > 0 && (
            <Button className="mt-2" size="sm" variant="outline" onClick={() => setFocusToken((t) => t + 1)}>
              Đến lỗi đầu tiên
            </Button>
          )}
        </Alert>
      )}

      <div ref={tableRef} onKeyDown={onTableKeyDown}>
        <TableContainer stickyFirstColumn aria-label="Bảng nhập số liệu">
          <Table className="min-w-[56rem]">
            <THead>
              <Tr>
                <Th>Mã</Th>
                <Th>Chỉ tiêu</Th>
                <Th>ĐVT</Th>
                <Th numeric>Kỳ trước</Th>
                <Th numeric>Giá trị</Th>
                <Th>Ghi chú</Th>
              </Tr>
            </THead>
            <TBody>
              {groups.flatMap((group) => [
                <Tr key={`g-${group.fieldId}`}>
                  <Td colSpan={6} className="bg-neutral-100 text-sm font-semibold text-primary-800">
                    {group.fieldName}
                  </Td>
                </Tr>,
                ...group.rows.map(({ indicator, depth }) => (
                  <ReportIndicatorRow
                    key={`${indicator.indicatorId}:${resetKey}`}
                    indicator={indicator}
                    depth={depth}
                    editable={editable}
                    error={rowErrors[indicator.indicatorId]}
                    store={store.current}
                    onEdit={onEdit}
                  />
                )),
              ])}
            </TBody>
          </Table>
        </TableContainer>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Thuyết minh</CardTitle>
        </CardHeader>
        <CardContent>
          <NoteBox
            key={resetKey}
            initial={report.note ?? ''}
            editable={editable}
            onChange={(v) => {
              reportNote.current = v;
              setDirty(true);
            }}
          />
        </CardContent>
      </Card>

      <div className="sticky bottom-0 z-20 -mx-4 flex flex-col gap-3 border-t border-neutral-200 bg-white px-4 py-3 shadow-overlay sm:-mx-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:-mx-8 lg:px-8 print:hidden">
        <p aria-live="polite" className="flex items-center gap-2 text-sm text-neutral-700">
          {statusText && (
            <>
              {dirty ? <CircleAlert aria-hidden="true" className="size-4 text-warning-600" /> : <Check aria-hidden="true" className="size-4 text-success-600" />}
              <span className={dirty ? 'font-medium text-warning-800' : undefined}>{statusText}</span>
            </>
          )}
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {can('SAVE') && (
            <Button variant="outline" leftIcon={<Save aria-hidden="true" className="size-4" />} disabled={busy || conflict} loading={save.isPending && !confirm} onClick={() => void onSave()}>
              Lưu nháp
            </Button>
          )}
          {can('SUBMIT') && (
            <Button leftIcon={<Send aria-hidden="true" className="size-4" />} disabled={busy || conflict} onClick={onClickSubmit}>
              Gửi báo cáo
            </Button>
          )}
          {can('WITHDRAW') && (
            <Button variant="outline" leftIcon={<Undo2 aria-hidden="true" className="size-4" />} disabled={busy} onClick={() => setConfirm('withdraw')}>
              Rút lại
            </Button>
          )}
          {can('RETURN') && (
            <Button variant="outline" disabled={busy} onClick={() => { setModalError(null); setModal('return'); }}>
              Trả lại
            </Button>
          )}
          {can('APPROVE') && (
            <Button disabled={busy} onClick={() => { setModalError(null); setModal('approve'); }}>
              Duyệt
            </Button>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirm === 'submit'}
        title="Gửi báo cáo"
        message={
          <>
            <p>Gửi báo cáo <strong>{report.period.name}</strong> của <strong>{report.unit.name}</strong> để Ban Nội chính xem xét?</p>
            <p className="mt-2">{dirty ? 'Các thay đổi chưa lưu sẽ được lưu trước khi gửi. ' : ''}Sau khi gửi, bạn không thể sửa số liệu trừ khi rút lại hoặc bị trả lại.</p>
          </>
        }
        confirmLabel="Gửi báo cáo"
        loading={busy}
        onConfirm={() => void doSubmit()}
        onCancel={() => setConfirm(null)}
      />
      <ConfirmDialog
        open={confirm === 'withdraw'}
        title="Rút báo cáo"
        message="Báo cáo sẽ trở về trạng thái đang nhập để bạn chỉnh sửa. Bạn cần gửi lại sau khi sửa xong."
        confirmLabel="Rút lại"
        loading={busy}
        onConfirm={() => void doWithdraw()}
        onCancel={() => setConfirm(null)}
      />
      {modal === 'approve' && (
        <ApproveModal open loading={busy} error={modalError} onClose={() => setModal(null)} onSubmit={(t) => void doReview('approve', t)} />
      )}
      {modal === 'return' && (
        <ReturnModal open loading={busy} error={modalError} onClose={() => setModal(null)} onSubmit={(t) => void doReview('return', t)} />
      )}
      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Rời khỏi trang?"
        message="Bạn có thay đổi chưa lưu. Nếu rời đi, các thay đổi này sẽ mất."
        confirmLabel="Rời khỏi trang"
        cancelLabel="Ở lại"
        tone="danger"
        onConfirm={() => blocker.state === 'blocked' && blocker.proceed()}
        onCancel={() => blocker.state === 'blocked' && blocker.reset()}
      />
    </div>
  );
}
