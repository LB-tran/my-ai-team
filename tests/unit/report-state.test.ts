/**
 * Unit — src/core/report-state.ts: máy trạng thái báo cáo (ARCHITECTURE.md mục 6.3).
 * Phủ MỌI tổ hợp: hành động × vai trò × (đúng/khác đơn vị) × trạng thái báo cáo × trạng thái kỳ.
 * Kỳ vọng được dựng ĐỘC LẬP từ bảng mục 6.3 (không tái sử dụng bảng luật trong mã nguồn).
 */
import { describe, expect, it } from 'vitest';
import { PERIOD_STATUSES, REPORT_ALLOWED_ACTIONS, REPORT_STATUSES, ROLES } from '@/core/domain';
import type { PeriodStatus, ReportAllowedAction, ReportStatus, Role } from '@/core/domain';
import { ACTION_ORDER, allowedActions, checkTransition, transitionTarget } from '@/core/report-state';

const OWN_UNIT = 'unit-own';
const OTHER_UNIT = 'unit-other';

/** Bảng mục 6.3, viết lại tay. */
const SPEC: Record<ReportAllowedAction, { roles: Role[]; ownUnit: boolean; from: ReportStatus[]; to: ReportStatus | null; periods: PeriodStatus[] }> = {
  SAVE: { roles: ['UNIT_USER'], ownUnit: true, from: ['DRAFT', 'RETURNED'], to: null, periods: ['OPEN'] },
  SUBMIT: { roles: ['UNIT_USER'], ownUnit: true, from: ['DRAFT', 'RETURNED'], to: 'SUBMITTED', periods: ['OPEN'] },
  WITHDRAW: { roles: ['UNIT_USER'], ownUnit: true, from: ['SUBMITTED'], to: 'DRAFT', periods: ['OPEN'] },
  APPROVE: { roles: ['ADMIN', 'BNC_OFFICER'], ownUnit: false, from: ['SUBMITTED'], to: 'APPROVED', periods: ['OPEN', 'CLOSED'] },
  RETURN: { roles: ['ADMIN', 'BNC_OFFICER'], ownUnit: false, from: ['SUBMITTED', 'APPROVED'], to: 'RETURNED', periods: ['OPEN'] },
};

type Case = { action: ReportAllowedAction; role: Role; actorUnit: string | null; status: ReportStatus; period: PeriodStatus };

function allCases(): Case[] {
  const cases: Case[] = [];
  for (const action of REPORT_ALLOWED_ACTIONS)
    for (const role of ROLES)
      for (const actorUnit of role === 'UNIT_USER' ? [OWN_UNIT, OTHER_UNIT] : [null])
        for (const status of REPORT_STATUSES) for (const period of PERIOD_STATUSES) cases.push({ action, role, actorUnit, status, period });
  return cases;
}

function expectedOutcome(c: Case): 'OK' | 'FORBIDDEN' | 'OUT_OF_SCOPE' | 'PERIOD_STATUS' | 'REPORT_STATUS' {
  const s = SPEC[c.action];
  if (!s.roles.includes(c.role)) return 'FORBIDDEN';
  if (s.ownUnit && c.actorUnit !== OWN_UNIT) return 'OUT_OF_SCOPE';
  if (!s.periods.includes(c.period)) return 'PERIOD_STATUS';
  if (!s.from.includes(c.status)) return 'REPORT_STATUS';
  return 'OK';
}

describe('checkTransition — mọi tổ hợp vai trò × trạng thái × trạng thái kỳ', () => {
  const cases = allCases();

  it('số tổ hợp được phủ: 5 hành động × (3 vai trò BNC + UNIT_USER đúng/khác đơn vị) × 4 trạng thái × 3 trạng thái kỳ = 300', () => {
    expect(cases).toHaveLength(5 * 5 * 4 * 3);
  });

  it.each(cases.map((c) => [`${c.action} | ${c.role}${c.actorUnit ? `(${c.actorUnit})` : ''} | báo cáo ${c.status} | kỳ ${c.period}`, c] as const))('%s', (_name, c) => {
    const res = checkTransition(c.action, {
      reportStatus: c.status,
      reportUnitId: OWN_UNIT,
      periodStatus: c.period,
      actor: { role: c.role, unitId: c.actorUnit },
    });
    const want = expectedOutcome(c);
    if (want === 'OK') {
      expect(res).toEqual({ ok: true, from: c.status, to: SPEC[c.action].to ?? c.status });
    } else {
      expect(res.ok).toBe(false);
      expect(res).toMatchObject({ ok: false, reason: want });
      expect((res as { message: string }).message.length).toBeGreaterThan(0);
    }
  });
});

describe('allowedActions — danh sách nút do server tính', () => {
  it('khớp với bảng mục 6.3 cho mọi tổ hợp', () => {
    for (const role of ROLES)
      for (const actorUnit of role === 'UNIT_USER' ? [OWN_UNIT, OTHER_UNIT] : [null])
        for (const status of REPORT_STATUSES)
          for (const period of PERIOD_STATUSES) {
            const got = allowedActions({ reportStatus: status, reportUnitId: OWN_UNIT, periodStatus: period, actor: { role, unitId: actorUnit } });
            const want = REPORT_ALLOWED_ACTIONS.filter((action) => expectedOutcome({ action, role, actorUnit, status, period }) === 'OK');
            expect(got, `${role}/${String(actorUnit)}/${status}/${period}`).toEqual(want);
          }
  });

  it('các trường hợp tiêu biểu', () => {
    const ctx = (role: Role, unitId: string | null, reportStatus: ReportStatus, periodStatus: PeriodStatus) => ({
      reportStatus,
      reportUnitId: OWN_UNIT,
      periodStatus,
      actor: { role, unitId },
    });
    expect(allowedActions(ctx('UNIT_USER', OWN_UNIT, 'DRAFT', 'OPEN'))).toEqual(['SAVE', 'SUBMIT']);
    expect(allowedActions(ctx('UNIT_USER', OWN_UNIT, 'RETURNED', 'OPEN'))).toEqual(['SAVE', 'SUBMIT']);
    expect(allowedActions(ctx('UNIT_USER', OWN_UNIT, 'SUBMITTED', 'OPEN'))).toEqual(['WITHDRAW']);
    expect(allowedActions(ctx('UNIT_USER', OWN_UNIT, 'APPROVED', 'OPEN'))).toEqual([]);
    expect(allowedActions(ctx('UNIT_USER', OWN_UNIT, 'DRAFT', 'CLOSED'))).toEqual([]);
    expect(allowedActions(ctx('UNIT_USER', OTHER_UNIT, 'DRAFT', 'OPEN'))).toEqual([]);
    expect(allowedActions(ctx('UNIT_USER', null, 'DRAFT', 'OPEN'))).toEqual([]);
    expect(allowedActions(ctx('BNC_OFFICER', null, 'SUBMITTED', 'OPEN'))).toEqual(['APPROVE', 'RETURN']);
    expect(allowedActions(ctx('BNC_OFFICER', null, 'SUBMITTED', 'CLOSED'))).toEqual(['APPROVE']);
    expect(allowedActions(ctx('ADMIN', null, 'APPROVED', 'OPEN'))).toEqual(['RETURN']);
    expect(allowedActions(ctx('ADMIN', null, 'APPROVED', 'CLOSED'))).toEqual([]);
    expect(allowedActions(ctx('BNC_VIEWER', null, 'SUBMITTED', 'OPEN'))).toEqual([]);
    expect(allowedActions(ctx('BNC_OFFICER', null, 'DRAFT', 'OPEN'))).toEqual([]);
  });

  it('UNIT_USER không bao giờ được APPROVE/RETURN (không tự duyệt)', () => {
    for (const status of REPORT_STATUSES)
      for (const period of PERIOD_STATUSES) {
        const got = allowedActions({ reportStatus: status, reportUnitId: OWN_UNIT, periodStatus: period, actor: { role: 'UNIT_USER', unitId: OWN_UNIT } });
        expect(got).not.toContain('APPROVE');
        expect(got).not.toContain('RETURN');
      }
  });

  it('vai trò lạ (dữ liệu hỏng) → không được làm gì (đóng mặc định)', () => {
    const got = allowedActions({ reportStatus: 'SUBMITTED', reportUnitId: OWN_UNIT, periodStatus: 'OPEN', actor: { role: 'SUPERUSER' as Role, unitId: OWN_UNIT } });
    expect(got).toEqual([]);
  });
});

describe('transitionTarget & thứ tự hành động', () => {
  it('trạng thái đích theo bảng', () => {
    expect(transitionTarget('SAVE')).toBeNull();
    expect(transitionTarget('SUBMIT')).toBe('SUBMITTED');
    expect(transitionTarget('WITHDRAW')).toBe('DRAFT');
    expect(transitionTarget('APPROVE')).toBe('APPROVED');
    expect(transitionTarget('RETURN')).toBe('RETURNED');
  });
  it('ACTION_ORDER chứa đủ 5 hành động, không trùng', () => {
    expect([...ACTION_ORDER].sort()).toEqual([...REPORT_ALLOWED_ACTIONS].sort());
  });
});
