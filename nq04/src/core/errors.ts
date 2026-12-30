// Lỗi nghiệp vụ dùng chung, thuần (bảng mã lỗi: ARCHITECTURE.md mục 7.1).

export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'FILE_INVALID'
  | 'UNAUTHENTICATED'
  | 'INVALID_CREDENTIALS'
  | 'ACCOUNT_TEMP_LOCKED'
  | 'ACCOUNT_DISABLED'
  | 'PASSWORD_CHANGE_REQUIRED'
  | 'FORBIDDEN'
  | 'CSRF_INVALID'
  | 'NOT_FOUND'
  | 'METHOD_NOT_ALLOWED'
  | 'CONFLICT'
  | 'INVALID_STATE'
  | 'KY_KHONG_MO'
  | 'KIEM_TRA_KHONG_DAT'
  | 'GONE'
  | 'PAYLOAD_TOO_LARGE'
  | 'RATE_LIMITED'
  | 'STORAGE_FULL'
  | 'INTERNAL_ERROR';

export const ERROR_HTTP_STATUS: Readonly<Record<ErrorCode, number>> = {
  VALIDATION_ERROR: 400,
  FILE_INVALID: 400,
  UNAUTHENTICATED: 401,
  INVALID_CREDENTIALS: 401,
  ACCOUNT_TEMP_LOCKED: 401,
  ACCOUNT_DISABLED: 401,
  PASSWORD_CHANGE_REQUIRED: 403,
  FORBIDDEN: 403,
  CSRF_INVALID: 403,
  NOT_FOUND: 404,
  METHOD_NOT_ALLOWED: 405,
  CONFLICT: 409,
  INVALID_STATE: 409,
  KY_KHONG_MO: 409,
  KIEM_TRA_KHONG_DAT: 422,
  GONE: 410,
  PAYLOAD_TOO_LARGE: 413,
  RATE_LIMITED: 429,
  STORAGE_FULL: 507,
  INTERNAL_ERROR: 500,
};

export const DEFAULT_ERROR_MESSAGES: Readonly<Record<ErrorCode, string>> = {
  VALIDATION_ERROR: 'Dữ liệu gửi lên chưa hợp lệ.',
  FILE_INVALID: 'Không đọc được tệp. Chọn tệp Excel dạng .xlsx theo đúng mẫu.',
  UNAUTHENTICATED: 'Chưa đăng nhập hoặc phiên làm việc đã hết.',
  INVALID_CREDENTIALS: 'Tên đăng nhập hoặc mật khẩu chưa đúng.',
  ACCOUNT_TEMP_LOCKED: 'Tài khoản đang tạm khóa vì nhập sai nhiều lần. Thử lại sau.',
  ACCOUNT_DISABLED: 'Tài khoản đã bị khóa. Liên hệ quản trị.',
  PASSWORD_CHANGE_REQUIRED: 'Phải đổi mật khẩu trước khi làm việc tiếp.',
  FORBIDDEN: 'Tài khoản không có quyền thực hiện thao tác này.',
  CSRF_INVALID: 'Yêu cầu không hợp lệ. Tải lại trang rồi thử lại.',
  NOT_FOUND: 'Không tìm thấy dữ liệu.',
  METHOD_NOT_ALLOWED: 'Đường dẫn này chỉ nhận lệnh GET.',
  CONFLICT: 'Dữ liệu bị trùng hoặc đã thay đổi.',
  INVALID_STATE: 'Không thực hiện được thao tác này ở trạng thái hiện tại.',
  KY_KHONG_MO: 'Kỳ báo cáo này không mở nên không thay đổi được.',
  KIEM_TRA_KHONG_DAT: 'Báo cáo chưa đủ điều kiện gửi. Xem phần kiểm tra trước khi gửi.',
  GONE: 'Danh sách này chỉ tải được một lần và không còn nữa. Dùng chức năng đặt lại mật khẩu nếu cần cấp lại.',
  PAYLOAD_TOO_LARGE: 'Dữ liệu gửi lên vượt quá giới hạn cho phép.',
  RATE_LIMITED: 'Thao tác quá nhiều lần trong thời gian ngắn. Thử lại sau.',
  STORAGE_FULL: 'Kho tệp của hệ thống đã đầy. Báo quản trị.',
  INTERNAL_ERROR: 'Hệ thống gặp lỗi. Thử lại sau hoặc báo quản trị.',
};

/** Chi tiết của VALIDATION_ERROR. */
export type ValidationIssue = { path: string; message: string };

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

  /** Thân phản hồi lỗi theo mục 7.1. */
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

export const validationError = (details: ValidationIssue[] = [], message?: string): AppError =>
  new AppError('VALIDATION_ERROR', message ?? details[0]?.message, details);

/** Lỗi dữ liệu vào tại một trường. */
export const fieldError = (path: string, message: string): AppError =>
  new AppError('VALIDATION_ERROR', message, [{ path, message }]);

export const fileInvalid = (message?: string): AppError => new AppError('FILE_INVALID', message);
export const unauthenticated = (message?: string): AppError => new AppError('UNAUTHENTICATED', message);
export const invalidCredentials = (): AppError => new AppError('INVALID_CREDENTIALS');
export const accountTempLocked = (conPhut: number, soLan: number): AppError =>
  new AppError(
    'ACCOUNT_TEMP_LOCKED',
    `Tài khoản tạm khóa vì nhập sai ${soLan} lần. Thử lại sau khoảng ${conPhut} phút.`,
    { conPhut },
  );
export const accountDisabled = (): AppError => new AppError('ACCOUNT_DISABLED');
export const passwordChangeRequired = (): AppError => new AppError('PASSWORD_CHANGE_REQUIRED');
export const forbidden = (message?: string): AppError => new AppError('FORBIDDEN', message);
export const csrfInvalid = (message?: string): AppError => new AppError('CSRF_INVALID', message);
export const notFound = (message?: string): AppError => new AppError('NOT_FOUND', message);
export const methodNotAllowed = (message?: string): AppError => new AppError('METHOD_NOT_ALLOWED', message);
export const conflict = (message?: string, details?: unknown): AppError => new AppError('CONFLICT', message, details);
export const invalidState = (message?: string, details?: unknown): AppError =>
  new AppError('INVALID_STATE', message, details);
export const kyKhongMo = (message?: string): AppError => new AppError('KY_KHONG_MO', message);
/** `details` là KetQuaKiemTra cùng `chuaGuiDuocVi`. */
export const kiemTraKhongDat = (details: unknown, message?: string): AppError =>
  new AppError('KIEM_TRA_KHONG_DAT', message, details);
export const gone = (message?: string): AppError => new AppError('GONE', message);
export const payloadTooLarge = (message?: string): AppError => new AppError('PAYLOAD_TOO_LARGE', message);
export const rateLimited = (message?: string): AppError => new AppError('RATE_LIMITED', message);
export const storageFull = (message?: string): AppError => new AppError('STORAGE_FULL', message);
/** Không bao giờ gắn thông điệp nội bộ vào lỗi này. */
export const internalError = (): AppError => new AppError('INTERNAL_ERROR');

/** Lỗi bất kỳ → AppError để trả cho trình duyệt; lỗi lạ thành INTERNAL_ERROR, không lộ chi tiết. */
export function toAppError(err: unknown): AppError {
  return isAppError(err) ? err : internalError();
}
