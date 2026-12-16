/**
 * Kiểu dữ liệu hợp đồng API — chép nguyên từ ARCHITECTURE.md mục 7.2,
 * kèm kiểu body/query cho từng endpoint mục 7.3. KHÔNG import từ phía server.
 */

// ---------- Mục 7.2 ----------
export type ID = string;
export type ISODate = string;
export type Ref = { id: ID; code: string; name: string };
export type Role = 'ADMIN' | 'BNC_OFFICER' | 'BNC_VIEWER' | 'UNIT_USER';
export type PeriodType = 'MONTH' | 'QUARTER' | 'HALF_YEAR' | 'NINE_MONTHS' | 'YEAR';
export type PeriodStatus = 'DRAFT' | 'OPEN' | 'CLOSED';
export type ReportStatus = 'DRAFT' | 'SUBMITTED' | 'RETURNED' | 'APPROVED';
export type ValueType = 'INTEGER' | 'DECIMAL';
export type AggregationMethod = 'SUM' | 'AVERAGE' | 'NONE';
export type ChildRule = 'NONE' | 'EACH_LE_PARENT' | 'SUM_LE_PARENT' | 'SUM_EQ_PARENT';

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

export type UnitType = {
  id: ID;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  unitCount: number;
};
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

export type Field = {
  id: ID;
  code: string;
  name: string;
  sortOrder: number;
  isActive: boolean;
  indicatorCount: number;
};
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

/** draft = DRAFT đã bắt đầu nhập */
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
  /** 'YYYY-MM-DD' */
  dataFrom: string | null;
  /** 'YYYY-MM-DD' */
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
  /** số của chính đơn vị ở kỳ liền trước (đã gửi/duyệt) */
  previousValue: number | null;
};
export type ReportAllowedAction = 'SAVE' | 'SUBMIT' | 'WITHDRAW' | 'APPROVE' | 'RETURN';
export type ReportHistoryAction = 'SUBMIT' | 'WITHDRAW' | 'RETURN' | 'APPROVE';
export type ReportDetail = ReportSummary & {
  note: string | null;
  reviewNote: string | null;
  submittedBy: { id: ID; fullName: string } | null;
  reviewedBy: { id: ID; fullName: string } | null;
  /** đã sắp theo sortOrder */
  indicators: ReportIndicator[];
  history: Array<{
    id: ID;
    action: ReportHistoryAction;
    fromStatus: ReportStatus;
    toStatus: ReportStatus;
    note: string | null;
    actor: { id: ID; fullName: string };
    createdAt: ISODate;
  }>;
  allowedActions: ReportAllowedAction[];
};

export type AggregationInclude = 'APPROVED' | 'SUBMITTED_AND_APPROVED';
export type AggregationGroupBy = 'NONE' | 'UNIT_TYPE' | 'UNIT';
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
  /** khóa = groups[].id */
  byGroup: Record<ID, number | null>;
  previous: number | null;
  /** luôn null với phạm vi RANGE */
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
  /** rỗng khi groupBy = NONE */
  groups: Ref[];
  rows: AggregationRow[];
  /** số báo cáo phải có / số được đưa vào tổng hợp */
  coverage: { expected: number; included: number };
};
export type Trend = {
  indicator: Ref & { unitLabel: string };
  points: Array<{ periodId: ID; name: string; year: number; index: number; total: number | null }>;
};

export type BncDashboard = {
  kind: 'BNC';
  stats: { activeUnits: number; openPeriods: number; pendingReview: number; lateReports: number };
  /** tối đa 10, hạn gần nhất trước */
  openPeriods: Period[];
  /** tối đa 10 */
  pendingReview: ReportSummary[];
};
export type UnitDashboard = {
  kind: 'UNIT';
  stats: { todo: number; returned: number; submitted: number; approved: number };
  /** DRAFT/RETURNED thuộc kỳ OPEN, hạn gần nhất trước */
  todo: ReportSummary[];
  /** tối đa 10 báo cáo cập nhật gần nhất */
  recent: ReportSummary[];
};
export type Dashboard = BncDashboard | UnitDashboard;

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

// ---------- Mục 7.1: phân trang & lỗi ----------
export type PageMeta = { page: number; pageSize: number; total: number };
export type Paginated<T> = { data: T[]; meta: PageMeta };
export type PageQuery = { page?: number; pageSize?: number };

export type ApiErrorCode =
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
  | 'INTERNAL_ERROR'
  /** Chỉ phát sinh ở client: mất kết nối / phản hồi không đọc được. */
  | 'NETWORK_ERROR';

/** `details` của VALIDATION_ERROR. */
export type ValidationIssue = { path: string | Array<string | number>; message: string };
/** `details` của REPORT_INVALID. */
export type ReportIssue = { indicatorId: ID; code: string; message: string };

// ---------- Body request: xác thực ----------
export type LoginBody = { username: string; password: string };
export type ChangePasswordBody = { currentPassword: string; newPassword: string };

// ---------- Người dùng ----------
export type UserListQuery = PageQuery & {
  search?: string;
  role?: Role;
  unitId?: ID;
  isActive?: boolean;
};
export type CreateUserBody = {
  username: string;
  fullName: string;
  email?: string | null;
  phone?: string | null;
  position?: string | null;
  role: Role;
  unitId?: ID | null;
};
export type UpdateUserBody = {
  fullName?: string;
  email?: string | null;
  phone?: string | null;
  position?: string | null;
  role?: Role;
  unitId?: ID | null;
  isActive?: boolean;
};
export type CreateUserResult = { user: User; temporaryPassword: string };
export type ResetPasswordResult = { temporaryPassword: string };

// ---------- Loại đơn vị & đơn vị ----------
export type UnitTypeListQuery = { isActive?: boolean };
export type UnitTypeBody = { code: string; name: string; sortOrder?: number; isActive?: boolean };
export type UnitTypeUpdateBody = Partial<UnitTypeBody>;
export type UnitListQuery = PageQuery & { search?: string; unitTypeId?: ID; isActive?: boolean };
export type UnitBody = {
  code: string;
  name: string;
  shortName?: string | null;
  unitTypeId: ID;
  email?: string | null;
  phone?: string | null;
  address?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};
export type UnitUpdateBody = Partial<UnitBody>;

// ---------- Danh mục ----------
export type FieldListQuery = { isActive?: boolean };
export type FieldBody = { code: string; name: string; sortOrder?: number; isActive?: boolean };
export type FieldUpdateBody = Partial<FieldBody>;
export type IndicatorListQuery = { fieldId?: ID; search?: string; isActive?: boolean };
export type IndicatorBody = {
  code: string;
  name: string;
  fieldId: ID;
  parentId?: ID | null;
  unitLabel: string;
  valueType: ValueType;
  aggregation: AggregationMethod;
  childRule: ChildRule;
  cumulative?: boolean;
  description?: string | null;
  sortOrder?: number;
  isActive?: boolean;
};
export type IndicatorUpdateBody = Partial<IndicatorBody>;
export type TemplateListQuery = { isActive?: boolean };
export type TemplateCreateBody = {
  code: string;
  name: string;
  description?: string | null;
  periodType: PeriodType;
};
export type TemplateUpdateBody = { name?: string; description?: string | null; isActive?: boolean };
export type TemplateIndicatorsBody = {
  items: Array<{ indicatorId: ID; sortOrder: number; isRequired: boolean }>;
};
export type TemplateAssignmentsBody = { unitTypeIds: ID[]; unitIds: ID[] };

// ---------- Kỳ báo cáo ----------
export type PeriodListQuery = PageQuery & { templateId?: ID; year?: number; status?: PeriodStatus };
export type PeriodCreateBody = {
  templateId: ID;
  year: number;
  index: number;
  /** ISO 8601 đầy đủ */
  dueAt: ISODate;
  dataFrom?: string | null;
  dataTo?: string | null;
};
export type PeriodUpdateBody = { dueAt?: ISODate; dataFrom?: string | null; dataTo?: string | null };
export type PeriodProgressResult = { summary: PeriodProgress; reports: ReportSummary[] };

// ---------- Báo cáo ----------
export type ReportListQuery = PageQuery & {
  periodId?: ID;
  unitId?: ID;
  status?: ReportStatus;
  year?: number;
};
export type SaveReportValuesBody = {
  version: number;
  note?: string | null;
  values: Array<{ indicatorId: ID; value: number | null; note?: string | null }>;
};
export type SubmitReportBody = { version: number };
export type ApproveReportBody = { note?: string };
/** reason: 5..2000 ký tự */
export type ReturnReportBody = { reason: string };

// ---------- Tổng hợp ----------
export type AggregationPeriodQuery = {
  include?: AggregationInclude;
  groupBy?: AggregationGroupBy;
  unitTypeId?: ID;
};
export type AggregationRangeQuery = AggregationPeriodQuery & {
  templateId: ID;
  year: number;
  fromIndex: number;
  toIndex: number;
};
export type AggregationTrendQuery = {
  templateId: ID;
  indicatorId: ID;
  /** ≤ 24, mặc định 12 */
  limit?: number;
  include?: AggregationInclude;
};
export type AggregationExportQuery = { include?: AggregationInclude };

// ---------- Nhật ký ----------
export type AuditLogListQuery = PageQuery & {
  actorId?: ID;
  action?: string;
  /** ISO 8601 */
  from?: string;
  /** ISO 8601 */
  to?: string;
};
