/**
 * Hằng & kiểu miền dùng chung (thuần, dùng được ở cả client).
 * Các kiểu DTO khớp ARCHITECTURE.md mục 7.2 — controller chỉ bọc `{ data }`.
 */

// ---------- Enum (khớp prisma/schema.prisma) ----------
export const ROLES = ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER', 'UNIT_USER'] as const;
export const PERIOD_TYPES = ['MONTH', 'QUARTER', 'HALF_YEAR', 'NINE_MONTHS', 'YEAR'] as const;
export const PERIOD_STATUSES = ['DRAFT', 'OPEN', 'CLOSED'] as const;
export const REPORT_STATUSES = ['DRAFT', 'SUBMITTED', 'RETURNED', 'APPROVED'] as const;
export const VALUE_TYPES = ['INTEGER', 'DECIMAL'] as const;
export const AGGREGATION_METHODS = ['SUM', 'AVERAGE', 'NONE'] as const;
export const CHILD_RULES = ['NONE', 'EACH_LE_PARENT', 'SUM_LE_PARENT', 'SUM_EQ_PARENT'] as const;
export const REPORT_HISTORY_ACTIONS = ['SUBMIT', 'WITHDRAW', 'RETURN', 'APPROVE'] as const;
export const REPORT_ALLOWED_ACTIONS = ['SAVE', 'SUBMIT', 'WITHDRAW', 'APPROVE', 'RETURN'] as const;
export const AGGREGATION_INCLUDES = ['APPROVED', 'SUBMITTED_AND_APPROVED'] as const;
export const AGGREGATION_GROUP_BYS = ['NONE', 'UNIT_TYPE', 'UNIT'] as const;

export type ID = string;
/** Chuỗi ISO 8601 đầy đủ (Date#toISOString). */
export type ISODate = string;
export type Ref = { id: ID; code: string; name: string };

export type Role = (typeof ROLES)[number];
export type PeriodType = (typeof PERIOD_TYPES)[number];
export type PeriodStatus = (typeof PERIOD_STATUSES)[number];
export type ReportStatus = (typeof REPORT_STATUSES)[number];
export type ValueType = (typeof VALUE_TYPES)[number];
export type AggregationMethod = (typeof AGGREGATION_METHODS)[number];
export type ChildRule = (typeof CHILD_RULES)[number];
export type ReportHistoryAction = (typeof REPORT_HISTORY_ACTIONS)[number];
export type ReportAllowedAction = (typeof REPORT_ALLOWED_ACTIONS)[number];
export type AggregationInclude = (typeof AGGREGATION_INCLUDES)[number];
export type AggregationGroupBy = (typeof AGGREGATION_GROUP_BYS)[number];

// ---------- Nhãn tiếng Việt ----------
export const ROLE_LABELS: Readonly<Record<Role, string>> = {
  ADMIN: 'Quản trị hệ thống',
  BNC_OFFICER: 'Chuyên viên tổng hợp',
  BNC_VIEWER: 'Lãnh đạo Ban',
  UNIT_USER: 'Cán bộ đơn vị',
};
export const PERIOD_TYPE_LABELS: Readonly<Record<PeriodType, string>> = {
  MONTH: 'Tháng',
  QUARTER: 'Quý',
  HALF_YEAR: '6 tháng',
  NINE_MONTHS: '9 tháng',
  YEAR: 'Năm',
};
export const PERIOD_STATUS_LABELS: Readonly<Record<PeriodStatus, string>> = {
  DRAFT: 'Chưa mở',
  OPEN: 'Đang mở',
  CLOSED: 'Đã khóa sổ',
};
export const REPORT_STATUS_LABELS: Readonly<Record<ReportStatus, string>> = {
  DRAFT: 'Đang nhập',
  SUBMITTED: 'Đã gửi',
  RETURNED: 'Bị trả lại',
  APPROVED: 'Đã duyệt',
};

// ---------- Giới hạn ----------
/** Giá trị tối đa của một số liệu (Decimal(18,2), CHECK trong migration). */
export const MAX_REPORT_VALUE = 999_999_999_999.99;
export const MAX_REPORT_VALUE_CENTS = 99_999_999_999_999n;
export const MAX_INDICATOR_DEPTH = 3;
export const DEFAULT_PAGE_SIZE = 20;
export const MAX_PAGE_SIZE = 100;
export const RETURN_REASON_MIN = 5;
export const RETURN_REASON_MAX = 2000;
export const TREND_DEFAULT_LIMIT = 12;
export const TREND_MAX_LIMIT = 24;
export const PASSWORD_MIN_LENGTH = 12;
export const PASSWORD_MAX_LENGTH = 128;
export const USERNAME_PATTERN = /^[a-z0-9][a-z0-9._-]{2,49}$/;

// ---------- Phân trang ----------
export type PageMeta = { page: number; pageSize: number; total: number };
/** Danh sách phân trang — controller trả nguyên đối tượng này. */
export type Paginated<T> = { data: T[]; meta: PageMeta };
export type PageQuery = { page?: number; pageSize?: number };

// ---------- DTO mục 7.2 ----------
export type SessionUser = {
  id: ID;
  username: string;
  fullName: string;
  role: Role;
  unit: Ref | null;
  mustChangePassword: boolean;
  permissions: string[];
};
export type AuthPayload = { user: SessionUser; csrfToken: string };

export type UnitType = { id: ID; code: string; name: string; sortOrder: number; isActive: boolean; unitCount: number };
export type Unit = {
  id: ID;
  code: string;
  name: string;
  shortName: string | null;
  unitType: Ref;
  email: string | null;
  phone: string | null;
  address: string | null;
  sortOrder: number;
  isActive: boolean;
  userCount: number;
};
export type User = {
  id: ID;
  username: string;
  fullName: string;
  email: string | null;
  phone: string | null;
  position: string | null;
  role: Role;
  unit: Ref | null;
  isActive: boolean;
  mustChangePassword: boolean;
  isLocked: boolean;
  lastLoginAt: ISODate | null;
  createdAt: ISODate;
};

export type Field = { id: ID; code: string; name: string; sortOrder: number; isActive: boolean; indicatorCount: number };
export type Indicator = {
  id: ID;
  code: string;
  name: string;
  field: Ref;
  parentId: ID | null;
  unitLabel: string;
  valueType: ValueType;
  aggregation: AggregationMethod;
  childRule: ChildRule;
  cumulative: boolean;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
};

export type TemplateSummary = {
  id: ID;
  code: string;
  name: string;
  description: string | null;
  periodType: PeriodType;
  isActive: boolean;
  indicatorCount: number;
  unitCount: number;
};
export type TemplateDetail = TemplateSummary & {
  indicators: Array<{ indicator: Indicator; sortOrder: number; isRequired: boolean }>;
  assignments: { unitTypes: Ref[]; units: Ref[] };
};

/** draft = DRAFT đã bắt đầu nhập; notStarted = DRAFT chưa nhập lần nào. */
export type PeriodProgress = {
  total: number;
  notStarted: number;
  draft: number;
  submitted: number;
  returned: number;
  approved: number;
  late: number;
};
export type Period = {
  id: ID;
  template: Ref & { periodType: PeriodType };
  year: number;
  index: number;
  name: string;
  dataFrom: string | null; // 'YYYY-MM-DD'
  dataTo: string | null;
  dueAt: ISODate;
  status: PeriodStatus;
  openedAt: ISODate | null;
  closedAt: ISODate | null;
  progress: PeriodProgress;
};

export type ReportSummary = {
  id: ID;
  period: { id: ID; name: string; dueAt: ISODate; status: PeriodStatus; template: Ref };
  unit: Ref;
  status: ReportStatus;
  started: boolean;
  isLate: boolean;
  version: number;
  submittedAt: ISODate | null;
  reviewedAt: ISODate | null;
  updatedAt: ISODate;
};
export type ReportIndicator = {
  indicatorId: ID;
  code: string;
  name: string;
  field: Ref;
  parentId: ID | null;
  unitLabel: string;
  valueType: ValueType;
  childRule: ChildRule;
  description: string | null;
  isRequired: boolean;
  sortOrder: number;
  value: number | null;
  note: string | null;
  /** Số của chính đơn vị ở kỳ liền trước (chỉ lấy báo cáo đã gửi/duyệt). */
  previousValue: number | null;
};
export type ReportHistoryEntry = {
  id: ID;
  action: ReportHistoryAction;
  fromStatus: ReportStatus;
  toStatus: ReportStatus;
  note: string | null;
  actor: { id: ID; fullName: string };
  createdAt: ISODate;
};
export type ReportDetail = ReportSummary & {
  note: string | null;
  reviewNote: string | null;
  submittedBy: { id: ID; fullName: string } | null;
  reviewedBy: { id: ID; fullName: string } | null;
  indicators: ReportIndicator[];
  history: ReportHistoryEntry[];
  allowedActions: ReportAllowedAction[];
};

export type AggregationRow = {
  indicatorId: ID;
  code: string;
  name: string;
  field: Ref;
  parentId: ID | null;
  unitLabel: string;
  valueType: ValueType;
  aggregation: AggregationMethod;
  cumulative: boolean;
  total: number | null;
  reportCount: number;
  byGroup: Record<ID, number | null>;
  previous: number | null;
  samePeriodLastYear: number | null;
};
export type AggregationScope =
  | { kind: 'PERIOD'; period: Period }
  | {
      kind: 'RANGE';
      template: Ref & { periodType: PeriodType };
      year: number;
      fromIndex: number;
      toIndex: number;
      periods: Array<{ id: ID; name: string }>;
    };
export type AggregationResult = {
  scope: AggregationScope;
  include: AggregationInclude;
  groupBy: AggregationGroupBy;
  groups: Ref[];
  rows: AggregationRow[];
  coverage: { expected: number; included: number };
};
export type Trend = {
  indicator: Ref & { unitLabel: string };
  points: Array<{ periodId: ID; name: string; year: number; index: number; total: number | null }>;
};

export type Dashboard =
  | {
      kind: 'BNC';
      stats: { activeUnits: number; openPeriods: number; pendingReview: number; lateReports: number };
      openPeriods: Period[];
      pendingReview: ReportSummary[];
    }
  | {
      kind: 'UNIT';
      stats: { todo: number; returned: number; submitted: number; approved: number };
      todo: ReportSummary[];
      recent: ReportSummary[];
    };

export type AuditLog = {
  id: ID;
  createdAt: ISODate;
  actor: { id: ID; username: string; fullName: string } | null;
  actorUsername: string | null;
  action: string;
  entityType: string | null;
  entityId: string | null;
  detail: unknown;
  ip: string | null;
};

export type PeriodProgressResult = { summary: PeriodProgress; reports: ReportSummary[] };
export type CreateUserResult = { user: User; temporaryPassword: string };

// ---------- Mã hành động nhật ký (mục 8) ----------
export const AUDIT_ACTIONS = [
  'auth.login.success',
  'auth.login.failure',
  'auth.logout',
  'auth.password.change',
  'user.create',
  'user.update',
  'user.reset_password',
  'user.unlock',
  'unit_type.create',
  'unit_type.update',
  'unit.create',
  'unit.update',
  'field.create',
  'field.update',
  'indicator.create',
  'indicator.update',
  'template.create',
  'template.update',
  'template.set_indicators',
  'template.set_assignments',
  'period.create',
  'period.update',
  'period.open',
  'period.close',
  'period.reopen',
  'period.sync_units',
  'report.submit',
  'report.withdraw',
  'report.approve',
  'report.return',
  'aggregation.export',
] as const;
export type AuditAction = (typeof AUDIT_ACTIONS)[number];

/** Chuẩn hóa tham số phân trang (page ≥ 1, pageSize 1..100). */
export function normalizePage(q: PageQuery = {}): { page: number; pageSize: number; skip: number; take: number } {
  const page = Number.isInteger(q.page) && (q.page as number) >= 1 ? (q.page as number) : 1;
  const rawSize = Number.isInteger(q.pageSize) ? (q.pageSize as number) : DEFAULT_PAGE_SIZE;
  const pageSize = Math.min(MAX_PAGE_SIZE, Math.max(1, rawSize));
  return { page, pageSize, skip: (page - 1) * pageSize, take: pageSize };
}
