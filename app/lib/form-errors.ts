import type { FieldValues, Path, UseFormSetError } from 'react-hook-form';
import { ApiError, getErrorMessage } from './api-client';
import type { ValidationIssue } from './api-types';

/**
 * Gắn `details` của VALIDATION_ERROR vào các trường form tương ứng.
 * Trả về thông báo chung (để hiển thị ở Alert đầu form) cho phần lỗi không gắn được vào trường nào.
 *
 *   onError: (e) => setFormError(applyServerErrors(e, setError, ['username', 'password']))
 */
export function applyServerErrors<T extends FieldValues>(
  error: unknown,
  setError: UseFormSetError<T>,
  fields: ReadonlyArray<Path<T>>,
): string | null {
  if (error instanceof ApiError && error.code === 'VALIDATION_ERROR' && Array.isArray(error.details)) {
    let unmatched = 0;
    for (const issue of error.details as ValidationIssue[]) {
      const rawPath = Array.isArray(issue.path) ? issue.path.join('.') : String(issue.path ?? '');
      const field = fields.find((name) => name === rawPath);
      if (field) setError(field, { type: 'server', message: issue.message });
      else unmatched += 1;
    }
    return unmatched > 0 ? error.message : null;
  }
  return getErrorMessage(error);
}
