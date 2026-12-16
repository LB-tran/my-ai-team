/**
 * Phần dùng chung cho các trang quản trị & danh mục (gói C2-A):
 * quy tắc zod khớp server, khung Modal biểu mẫu, bộ lọc đồng bộ URL, debounce.
 */
import { useCallback, useEffect, useState, type FormEventHandler, type ReactNode } from 'react';
import { useSearchParams } from 'react-router';
import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { z } from 'zod';
import { ApiError } from '@app/lib/api-client';
import { applyServerErrors } from '@app/lib/form-errors';
import { Alert, Badge, Button, Modal, type ModalSize } from '@/components/ui';

// ---------- zod ----------
export const CODE_PATTERN = /^[A-Z0-9_-]+$/;

/** Mã: chữ HOA, số, gạch dưới, gạch nối; 1..32 ký tự. */
export const codeSchema = z
  .string()
  .trim()
  .min(1, 'Vui lòng nhập mã.')
  .max(32, 'Mã tối đa 32 ký tự.')
  .regex(CODE_PATTERN, 'Mã chỉ gồm chữ IN HOA không dấu, chữ số, gạch dưới (_) và gạch nối (-).');

export function requiredText(label: string, max: number) {
  return z
    .string()
    .trim()
    .min(1, `Vui lòng nhập ${label}.`)
    .max(max, `${label[0]?.toUpperCase() ?? ''}${label.slice(1)} tối đa ${max} ký tự.`);
}

export function optionalText(label: string, max: number) {
  return z.string().trim().max(max, `${label[0]?.toUpperCase() ?? ''}${label.slice(1)} tối đa ${max} ký tự.`);
}

export const optionalEmailSchema = z
  .string()
  .trim()
  .max(255, 'Email tối đa 255 ký tự.')
  .refine((value) => value === '' || z.email().safeParse(value).success, 'Email không hợp lệ.');

/** Thứ tự: số nguyên không âm, để trống = 0. */
export const sortOrderSchema = z.string().trim().regex(/^\d{0,6}$/, 'Thứ tự phải là số nguyên không âm (tối đa 6 chữ số).');

export function sortOrderToNumber(text: string): number {
  return text.trim() === '' ? 0 : Number(text);
}

/** Chuỗi rỗng -> null (server cũng coi chuỗi rỗng sau trim là null). */
export function nullIfEmpty(text: string): string | null {
  const trimmed = text.trim();
  return trimmed === '' ? null : trimmed;
}

// ---------- Lỗi gửi form ----------
/**
 * Gắn lỗi server vào trường. CONFLICT (trùng mã) hiện ngay tại `conflictField`.
 * Trả về thông báo chung cho Alert đầu form (null nếu đã gắn hết vào trường).
 */
export function mapSubmitError<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: ReadonlyArray<Path<T>>,
  conflictField?: Path<T>,
): string | null {
  if (error instanceof ApiError && error.code === 'CONFLICT' && conflictField) {
    setError(conflictField, { type: 'server', message: error.message }, { shouldFocus: true });
    return null;
  }
  return applyServerErrors(error, setError, fields);
}

// ---------- Khung Modal biểu mẫu ----------
type FormModalProps = {
  title: ReactNode;
  description?: ReactNode;
  formId: string;
  submitting: boolean;
  submitLabel: string;
  formError: string | null;
  onSubmit: FormEventHandler<HTMLFormElement>;
  onClose: () => void;
  size?: ModalSize;
  children: ReactNode;
};

/** Modal chứa <form>; nút gửi ở chân Modal (liên kết bằng thuộc tính form). Khóa nút khi đang gửi. */
export function FormModal({
  title,
  description,
  formId,
  submitting,
  submitLabel,
  formError,
  onSubmit,
  onClose,
  size = 'md',
  children,
}: FormModalProps) {
  return (
    <Modal
      open
      size={size}
      title={title}
      description={description}
      onClose={() => {
        if (!submitting) onClose();
      }}
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={submitting}>
            Hủy
          </Button>
          <Button type="submit" form={formId} loading={submitting}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <form id={formId} onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
        {formError && <Alert tone="danger">{formError}</Alert>}
        {children}
      </form>
    </Modal>
  );
}

// ---------- Huy hiệu ----------
export function ActiveBadge({ active }: { active: boolean }) {
  return active ? <Badge tone="success">Hoạt động</Badge> : <Badge tone="neutral">Ngừng hoạt động</Badge>;
}

// ---------- Debounce ----------
export function useDebouncedValue<T>(value: T, delayMs = 350): T {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const timer = window.setTimeout(() => setDebounced(value), delayMs);
    return () => window.clearTimeout(timer);
  }, [value, delayMs]);
  return debounced;
}

// ---------- Bộ lọc đồng bộ URL ----------
export const PAGE_SIZE = 20;

/**
 * Bộ lọc lưu trong URL search params. `setFilter` đặt lại về trang 1; giá trị rỗng thì bỏ khỏi URL.
 * Ô tìm kiếm: `useSearchInput` bên dưới (debounce rồi mới ghi lên URL).
 */
export function useUrlFilters() {
  const [params, setParams] = useSearchParams();

  const get = useCallback((key: string) => params.get(key) ?? '', [params]);

  const setFilter = useCallback(
    (key: string, value: string) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value === '') next.delete(key);
          else next.set(key, value);
          next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const setFilters = useCallback(
    (values: Record<string, string>) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          for (const [key, value] of Object.entries(values)) {
            if (value === '') next.delete(key);
            else next.set(key, value);
          }
          next.delete('page');
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const rawPage = Number(params.get('page'));
  const page = Number.isInteger(rawPage) && rawPage >= 1 ? rawPage : 1;
  const setPage = useCallback(
    (value: number) => {
      setParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (value <= 1) next.delete('page');
          else next.set('page', String(value));
          return next;
        },
        { replace: true },
      );
    },
    [setParams],
  );

  const clear = useCallback(() => setParams({}, { replace: true }), [setParams]);
  const hasFilters = Array.from(params.keys()).some((key) => key !== 'page');

  return { get, setFilter, setFilters, page, setPage, clear, hasFilters };
}

/** Ô tìm kiếm: gõ tự do, sau `delayMs` mới ghi lên URL (khóa `q`). */
export function useSearchInput(filters: ReturnType<typeof useUrlFilters>, delayMs = 350) {
  const urlValue = filters.get('q');
  const [text, setText] = useState(urlValue);
  const debounced = useDebouncedValue(text, delayMs);
  const { setFilter } = filters;

  useEffect(() => {
    if (debounced.trim() !== urlValue) setFilter('q', debounced.trim());
    // Chỉ phản ứng với giá trị đã debounce.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  // Đồng bộ ngược khi URL bị đặt lại từ ngoài (nút "Xóa bộ lọc").
  useEffect(() => {
    if (urlValue === '' && text.trim() !== '' && debounced.trim() === '') setText('');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [urlValue]);

  return { text, setText, reset: () => setText('') };
}

/** Quy đổi tham số `status` (active|inactive) trong URL thành `isActive`. */
export function statusToIsActive(status: string): boolean | undefined {
  if (status === 'active') return true;
  if (status === 'inactive') return false;
  return undefined;
}
