/**
 * Lỗi nghiệp vụ dùng chung (thuần — không phụ thuộc Node/DB).
 * Bảng mã lỗi: ARCHITECTURE.md mục 7.1.
 */

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'PASSWORD_CHANGE_REQUIRED'
  | 'FORBIDDEN'
  | 'CSRF_INVALID'
  | 'NOT_FOUND'
  | 'CONFLICT'
  | 'VERSION_CONFLICT'
  | 'INVALID_STATE'
  | 'REPORT_INVALID'
  | 'RATE_LIMITED'
  | 'INTERNAL_ERROR';

export const ERROR_HTTP_STATUS: Readonly<Record<ErrorCode, number>> = {
  VALIDATION_ERROR: 400,
  UNAUTHENTICATED: 401,
  INVALID_CREDENTIALS: 401,
  PASSWORD_CHANGE_REQUIRED: 403,
  FORBIDDEN: 403,
  CSRF_INVALID: 403,
  NOT_FOUND: 404,
  CONFLICT: 409,
  VERSION_CONFLICT: 409,
  INVALID_STATE: 409,
  REPORT_INVALID: 422,
  RATE_LIMITED: 429,
  INTERNAL_ERROR: 500,
};

export const DEFAULT_ERROR_MESSAGES: Readonly<Record<ErrorCode, string>> = {
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ.',
  UNAUTHENTICATED: 'Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn.',
  INVALID_CREDENTIALS: 'Tên đăng nhập hoặc mật khẩu không đúng.',
  PASSWORD_CHANGE_REQUIRED: 'Bạn phải đổi mật khẩu trước khi tiếp tục.',
  FORBIDDEN: 'Bạn không có quyền thực hiện thao tác này.',
  CSRF_INVALID: 'Yêu cầu không hợp lệ. Vui lòng tải lại trang và thử lại.',
  NOT_FOUND: 'Không tìm thấy dữ liệu.',
  CONFLICT: 'Dữ liệu bị trùng hoặc vi phạm ràng buộc.',
  VERSION_CONFLICT: 'Báo cáo đã được cập nhật ở nơi khác. Vui lòng tải lại để có dữ liệu mới nhất.',
  INVALID_STATE: 'Thao tác không hợp lệ ở trạng thái hiện tại.',
  REPORT_INVALID: 'Số liệu báo cáo chưa hợp lệ.',
  RATE_LIMITED: 'Bạn thao tác quá nhanh. Vui lòng thử lại sau.',
  INTERNAL_ERROR: 'Có lỗi hệ thống. Vui lòng thử lại sau.',
};

/** Chi tiết lỗi kiểm tra dữ liệu vào (VALIDATION_ERROR). */
export type ValidationIssue = { path: string; message: string };
/** Chi tiết lỗi số liệu báo cáo (REPORT_INVALID). */
export type ReportIssue = { indicatorId: string; code: string; message: string };

export class AppError extends Error {
  readonly code: ErrorCode;
  readonly httpStatus: number;
  readonly details?: unknown;

  constructor(code: ErrorCode, message?: string, details?: unknown) {
    super(message ?? DEFAULT_ERROR_MESSAGES[code]);
    this.name = 'AppError';
    this.code = code;
    this.httpStatus = ERROR_HTTP_STATUS[code];
    if (details !== undefined) this.details = details;
  }

  /** Thân phản hồi lỗi theo quy ước mục 7.1. */
  toJSON(): { error: { code: ErrorCode; message: string; details?: unknown } } {
    return {
      error:
        this.details === undefined
          ? { code: this.code, message: this.message }
          : { code: this.code, message: this.message, details: this.details },
    };
  }
}

export function isAppError(err: unknown): err is AppError {
  return err instanceof AppError;
}

// ---- Hàm tạo lỗi theo từng mã ----

export const validationError = (details: ValidationIssue[] = [], message?: string): AppError =>
  new AppError('VALIDATION_ERROR', message, details);

/** Tiện ích: lỗi validation cho một trường. */
export const fieldError = (path: string, message: string): AppError =>
  new AppError('VALIDATION_ERROR', message, [{ path, message }]);

export const unauthenticated = (message?: string): AppError => new AppError('UNAUTHENTICATED', message);
export const invalidCredentials = (): AppError => new AppError('INVALID_CREDENTIALS');
export const passwordChangeRequired = (): AppError => new AppError('PASSWORD_CHANGE_REQUIRED');
export const forbidden = (message?: string): AppError => new AppError('FORBIDDEN', message);
export const csrfInvalid = (message?: string): AppError => new AppError('CSRF_INVALID', message);
export const notFound = (message?: string): AppError => new AppError('NOT_FOUND', message);
export const conflict = (message?: string, details?: unknown): AppError =>
  new AppError('CONFLICT', message, details);
export const versionConflict = (message?: string): AppError => new AppError('VERSION_CONFLICT', message);
export const invalidState = (message?: string): AppError => new AppError('INVALID_STATE', message);
export const reportInvalid = (details: ReportIssue[], message?: string): AppError =>
  new AppError('REPORT_INVALID', message, details);
export const rateLimited = (message?: string): AppError => new AppError('RATE_LIMITED', message);
/** Không bao giờ gắn thông điệp nội bộ vào lỗi này. */
export const internalError = (): AppError => new AppError('INTERNAL_ERROR');

/**
 * Chuẩn hóa lỗi bất kỳ thành AppError để trả cho client.
 * Lỗi lạ → INTERNAL_ERROR (không lộ stack/thông điệp nội bộ).
 */
export function toAppError(err: unknown): AppError {
  return isAppError(err) ? err : internalError();
}
