/** Máy trạng thái báo cáo — ARCHITECTURE.md mục 6.3. Thuần. */
import type { PeriodStatus, ReportAllowedAction, ReportStatus, Role } from './domain';
import { can } from './permissions';
import type { Permission } from './permissions';

type Rule = {
  permission: Permission;
  /** Hành động của đơn vị: chỉ trên báo cáo của chính đơn vị mình. */
  ownUnitOnly: boolean;
  from: readonly ReportStatus[];
  /** null = giữ nguyên trạng thái (SAVE). */
  to: ReportStatus | null;
  periodStatuses: readonly PeriodStatus[];
};

export const REPORT_TRANSITIONS: Readonly<Record<ReportAllowedAction, Rule>> = {
  SAVE: { permission: 'report.edit.own', ownUnitOnly: true, from: ['DRAFT', 'RETURNED'], to: null, periodStatuses: ['OPEN'] },
  SUBMIT: { permission: 'report.edit.own', ownUnitOnly: true, from: ['DRAFT', 'RETURNED'], to: 'SUBMITTED', periodStatuses: ['OPEN'] },
  WITHDRAW: { permission: 'report.edit.own', ownUnitOnly: true, from: ['SUBMITTED'], to: 'DRAFT', periodStatuses: ['OPEN'] },
  APPROVE: { permission: 'report.review', ownUnitOnly: false, from: ['SUBMITTED'], to: 'APPROVED', periodStatuses: ['OPEN', 'CLOSED'] },
  RETURN: { permission: 'report.review', ownUnitOnly: false, from: ['SUBMITTED', 'APPROVED'], to: 'RETURNED', periodStatuses: ['OPEN'] },
};

export const ACTION_ORDER: readonly ReportAllowedAction[] = ['SAVE', 'SUBMIT', 'WITHDRAW', 'APPROVE', 'RETURN'];

export type ReportStateContext = {
  reportStatus: ReportStatus;
  reportUnitId: string;
  periodStatus: PeriodStatus;
  actor: { role: Role; unitId: string | null };
};

export type TransitionCheck =
  | { ok: true; from: ReportStatus; to: ReportStatus }
  | { ok: false; reason: 'FORBIDDEN' | 'OUT_OF_SCOPE' | 'REPORT_STATUS' | 'PERIOD_STATUS'; message: string };

const STATE_MESSAGES: Record<ReportAllowedAction, string> = {
  SAVE: 'Chỉ lưu được báo cáo đang nhập hoặc bị trả lại.',
  SUBMIT: 'Chỉ gửi được báo cáo đang nhập hoặc bị trả lại.',
  WITHDRAW: 'Chỉ rút được báo cáo đã gửi và chưa được duyệt.',
  APPROVE: 'Chỉ duyệt được báo cáo đã gửi.',
  RETURN: 'Chỉ trả lại được báo cáo đã gửi hoặc đã duyệt.',
};
const PERIOD_MESSAGES: Record<ReportAllowedAction, string> = {
  SAVE: 'Kỳ báo cáo không ở trạng thái mở.',
  SUBMIT: 'Kỳ báo cáo không ở trạng thái mở.',
  WITHDRAW: 'Kỳ báo cáo không ở trạng thái mở.',
  APPROVE: 'Kỳ báo cáo chưa được mở.',
  RETURN: 'Kỳ báo cáo không ở trạng thái mở.',
};

/**
 * Kiểm tra một hành động theo thứ tự: quyền → phạm vi đơn vị → trạng thái kỳ → trạng thái báo cáo.
 * Service ánh xạ: FORBIDDEN → 403, OUT_OF_SCOPE → 404, còn lại → 409 INVALID_STATE.
 */
export function checkTransition(action: ReportAllowedAction, ctx: ReportStateContext): TransitionCheck {
  const rule = REPORT_TRANSITIONS[action];
  if (!can(ctx.actor.role, rule.permission)) {
    return { ok: false, reason: 'FORBIDDEN', message: 'Bạn không có quyền thực hiện thao tác này.' };
  }
  if (rule.ownUnitOnly && (ctx.actor.unitId === null || ctx.actor.unitId !== ctx.reportUnitId)) {
    return { ok: false, reason: 'OUT_OF_SCOPE', message: 'Không tìm thấy dữ liệu.' };
  }
  if (!rule.periodStatuses.includes(ctx.periodStatus)) {
    return { ok: false, reason: 'PERIOD_STATUS', message: PERIOD_MESSAGES[action] };
  }
  if (!rule.from.includes(ctx.reportStatus)) {
    return { ok: false, reason: 'REPORT_STATUS', message: STATE_MESSAGES[action] };
  }
  return { ok: true, from: ctx.reportStatus, to: rule.to ?? ctx.reportStatus };
}

/** Các hành động người dùng được phép làm ngay lúc này — client chỉ hiển thị nút theo danh sách này. */
export function allowedActions(ctx: ReportStateContext): ReportAllowedAction[] {
  return ACTION_ORDER.filter((a) => checkTransition(a, ctx).ok);
}

/** Trạng thái đích của hành động (null = giữ nguyên). */
export function transitionTarget(action: ReportAllowedAction): ReportStatus | null {
  return REPORT_TRANSITIONS[action].to;
}
