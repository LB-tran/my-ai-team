/**
 * Danh mục TOÀN BỘ endpoint mục 7.3 của ARCHITECTURE.md dưới dạng bảng dữ liệu, dùng chung cho:
 *  - ma trận phân quyền (mỗi endpoint × 4 vai trò + chưa đăng nhập),
 *  - CSRF (mọi endpoint ghi),
 *  - buộc đổi mật khẩu (mọi endpoint trừ 3 đường dẫn cho phép).
 *
 * `allow` chép tay từ mục 7.3 + ma trận mục 4 (KHÔNG suy ra từ mã nguồn):
 *   user.manage → ADMIN; unit.read/catalog.read/period.read/aggregation.* → ADMIN, BNC_OFFICER, BNC_VIEWER;
 *   unit.manage → ADMIN; catalog.manage/period.manage/report.review → ADMIN, BNC_OFFICER;
 *   report.edit.own → UNIT_USER; report.read.* → cả 4 vai trò.
 *
 * `prepare` tạo MỚI tiền điều kiện cho từng lần gọi để request hợp lệ luôn thành công với vai trò được phép.
 */
import type { Role } from '@/core/domain';
import { closePeriod } from '@/services/period-service';
import type { Method } from './http';
import {
  FUTURE,
  TEST_PASSWORD,
  TEST_PASSWORD_2,
  actorOf,
  driveReport,
  makeField,
  makeIndicator,
  makePeriod,
  makeTemplate,
  makeUnit,
  makeUnitType,
  makeUser,
  prisma,
  reportOf,
  sessionFor,
  uniq,
} from './db';
import type { Sess, World } from './db';

export const ALL_ROLES: Role[] = ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER', 'UNIT_USER'];
const ADMIN_ONLY: Role[] = ['ADMIN'];
const BNC_READ: Role[] = ['ADMIN', 'BNC_OFFICER', 'BNC_VIEWER'];
const BNC_WRITE: Role[] = ['ADMIN', 'BNC_OFFICER'];
const UNIT_ONLY: Role[] = ['UNIT_USER'];

export type Prepared = {
  url: string;
  body?: unknown;
  /** Phiên riêng cho request này (vd đăng xuất / đổi mật khẩu dùng phiên dùng-một-lần). */
  sess?: Sess;
};

export type EndpointSpec = {
  name: string;
  method: Method;
  /** Vai trò được phép; 'PUBLIC' = không cần đăng nhập. */
  allow: Role[] | 'PUBLIC';
  /** Mã HTTP khi thành công. */
  success: number;
  /** Thuộc 3 đường dẫn được phép khi mustChangePassword (mục 8.5). */
  passwordChangeExempt?: boolean;
  prepare: (ctx: EndpointCtx, role: Role | null) => Promise<Prepared>;
};

/** Bối cảnh sinh dữ liệu cho endpoint. */
export class EndpointCtx {
  private n = 0;
  constructor(readonly w: World) {}

  private officer() {
    return actorOf(this.w.officer);
  }

  /** (năm, chỉ số) chưa dùng cho biểu mẫu tháng chuẩn. */
  nextPeriodKey(): { year: number; index: number } {
    const k = this.n++;
    return { year: 2000 + Math.floor(k / 12), index: (k % 12) + 1 };
  }

  async freshPeriod(status: 'DRAFT' | 'OPEN' | 'CLOSED' = 'OPEN') {
    const key = this.nextPeriodKey();
    const p = await makePeriod(this.w.template.id, this.officer(), { ...key, dueAt: FUTURE(), open: status !== 'DRAFT' });
    if (status === 'CLOSED') await closePeriod(p.id, this.officer());
    return p;
  }

  /** Báo cáo của ĐƠN VỊ A trong một kỳ mới mở, đưa tới trạng thái yêu cầu. */
  async freshReport(status: 'EMPTY' | 'DRAFT' | 'SUBMITTED' | 'APPROVED') {
    const p = await this.freshPeriod('OPEN');
    const r = await reportOf(p.id, this.w.unitA.id);
    if (status !== 'EMPTY') {
      await driveReport(r.id, { [this.w.indReq.id]: 5, [this.w.indOpt.id]: 1.5 }, status, { unit: actorOf(this.w.userA), reviewer: this.officer() });
    }
    return prisma.report.findUniqueOrThrow({ where: { id: r.id } });
  }

  /** Người dùng dùng-một-lần cùng vai trò (UNIT_USER gắn đơn vị A). */
  async throwawayUser(role: Role) {
    return makeUser(role, { unitId: role === 'UNIT_USER' ? this.w.unitA.id : null });
  }
}

export const ENDPOINTS: EndpointSpec[] = [
  // ----- Xác thực -----
  { name: 'GET /auth/me', method: 'GET', allow: ALL_ROLES, success: 200, passwordChangeExempt: true, prepare: async () => ({ url: '/api/auth/me' }) },
  {
    name: 'POST /auth/logout',
    method: 'POST',
    allow: ALL_ROLES,
    success: 204,
    passwordChangeExempt: true,
    prepare: async (ctx, role) => (role ? { url: '/api/auth/logout', body: {}, sess: await sessionFor(await ctx.throwawayUser(role)) } : { url: '/api/auth/logout', body: {} }),
  },
  {
    name: 'POST /auth/change-password',
    method: 'POST',
    allow: ALL_ROLES,
    success: 204,
    passwordChangeExempt: true,
    prepare: async (ctx, role) => {
      const body = { currentPassword: TEST_PASSWORD, newPassword: TEST_PASSWORD_2 };
      return role ? { url: '/api/auth/change-password', body, sess: await sessionFor(await ctx.throwawayUser(role)) } : { url: '/api/auth/change-password', body };
    },
  },

  // ----- Người dùng — user.manage -----
  { name: 'GET /users', method: 'GET', allow: ADMIN_ONLY, success: 200, prepare: async () => ({ url: '/api/users?page=1&pageSize=5' }) },
  {
    name: 'POST /users',
    method: 'POST',
    allow: ADMIN_ONLY,
    success: 201,
    prepare: async () => ({ url: '/api/users', body: { username: `moi.${uniq().toLowerCase()}`, fullName: 'Người dùng mới', role: 'BNC_VIEWER' } }),
  },
  { name: 'GET /users/:id', method: 'GET', allow: ADMIN_ONLY, success: 200, prepare: async (ctx) => ({ url: `/api/users/${(await ctx.throwawayUser('BNC_VIEWER')).id}` }) },
  {
    name: 'PATCH /users/:id',
    method: 'PATCH',
    allow: ADMIN_ONLY,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/users/${(await ctx.throwawayUser('BNC_VIEWER')).id}`, body: { fullName: 'Tên đã đổi' } }),
  },
  {
    name: 'POST /users/:id/reset-password',
    method: 'POST',
    allow: ADMIN_ONLY,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/users/${(await ctx.throwawayUser('BNC_VIEWER')).id}/reset-password`, body: {} }),
  },
  {
    name: 'POST /users/:id/unlock',
    method: 'POST',
    allow: ADMIN_ONLY,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/users/${(await ctx.throwawayUser('BNC_VIEWER')).id}/unlock`, body: {} }),
  },

  // ----- Loại đơn vị & đơn vị — đọc unit.read, ghi unit.manage -----
  { name: 'GET /unit-types', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/unit-types' }) },
  { name: 'POST /unit-types', method: 'POST', allow: ADMIN_ONLY, success: 201, prepare: async () => ({ url: '/api/unit-types', body: { code: `KH_${uniq()}`, name: 'Khối mới' } }) },
  {
    name: 'PATCH /unit-types/:id',
    method: 'PATCH',
    allow: ADMIN_ONLY,
    success: 200,
    prepare: async () => ({ url: `/api/unit-types/${(await makeUnitType()).id}`, body: { name: 'Khối đổi tên' } }),
  },
  { name: 'GET /units', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/units' }) },
  {
    name: 'POST /units',
    method: 'POST',
    allow: ADMIN_ONLY,
    success: 201,
    prepare: async (ctx) => ({ url: '/api/units', body: { code: `DVM_${uniq()}`, name: 'Đơn vị mới', unitTypeId: (await makeUnitType()).id, sortOrder: ctx.w.unitA.sortOrder } }),
  },
  { name: 'GET /units/:id', method: 'GET', allow: BNC_READ, success: 200, prepare: async (ctx) => ({ url: `/api/units/${ctx.w.unitA.id}` }) },
  {
    name: 'PATCH /units/:id',
    method: 'PATCH',
    allow: ADMIN_ONLY,
    success: 200,
    prepare: async () => ({ url: `/api/units/${(await makeUnit((await makeUnitType()).id)).id}`, body: { name: 'Đơn vị đổi tên' } }),
  },

  // ----- Danh mục — đọc catalog.read, ghi catalog.manage -----
  { name: 'GET /fields', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/fields' }) },
  { name: 'POST /fields', method: 'POST', allow: BNC_WRITE, success: 201, prepare: async () => ({ url: '/api/fields', body: { code: `LVM_${uniq()}`, name: 'Lĩnh vực mới' } }) },
  { name: 'PATCH /fields/:id', method: 'PATCH', allow: BNC_WRITE, success: 200, prepare: async () => ({ url: `/api/fields/${(await makeField()).id}`, body: { name: 'Lĩnh vực đổi tên' } }) },
  { name: 'GET /indicators', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/indicators' }) },
  {
    name: 'POST /indicators',
    method: 'POST',
    allow: BNC_WRITE,
    success: 201,
    prepare: async (ctx) => ({
      url: '/api/indicators',
      body: { code: `CTM_${uniq()}`, name: 'Chỉ tiêu mới', fieldId: ctx.w.field.id, unitLabel: 'vụ', valueType: 'INTEGER', aggregation: 'SUM', childRule: 'NONE' },
    }),
  },
  {
    name: 'PATCH /indicators/:id',
    method: 'PATCH',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/indicators/${(await makeIndicator(ctx.w.field.id)).id}`, body: { name: 'Chỉ tiêu đổi tên' } }),
  },
  { name: 'GET /templates', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/templates' }) },
  {
    name: 'POST /templates',
    method: 'POST',
    allow: BNC_WRITE,
    success: 201,
    prepare: async () => ({ url: '/api/templates', body: { code: `BMM_${uniq()}`, name: 'Biểu mẫu mới', periodType: 'QUARTER' } }),
  },
  { name: 'GET /templates/:id', method: 'GET', allow: BNC_READ, success: 200, prepare: async (ctx) => ({ url: `/api/templates/${ctx.w.template.id}` }) },
  {
    name: 'PATCH /templates/:id',
    method: 'PATCH',
    allow: BNC_WRITE,
    success: 200,
    prepare: async () => ({ url: `/api/templates/${(await makeTemplate({})).id}`, body: { name: 'Biểu mẫu đổi tên' } }),
  },
  {
    name: 'PUT /templates/:id/indicators',
    method: 'PUT',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({
      url: `/api/templates/${(await makeTemplate({})).id}/indicators`,
      body: { items: [{ indicatorId: ctx.w.indReq.id, sortOrder: 10, isRequired: true }] },
    }),
  },
  {
    name: 'PUT /templates/:id/assignments',
    method: 'PUT',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/templates/${(await makeTemplate({})).id}/assignments`, body: { unitTypeIds: [ctx.w.k1.id], unitIds: [ctx.w.unitC.id] } }),
  },

  // ----- Kỳ báo cáo — đọc period.read, ghi period.manage -----
  { name: 'GET /periods', method: 'GET', allow: BNC_READ, success: 200, prepare: async () => ({ url: '/api/periods?page=1&pageSize=5' }) },
  {
    name: 'POST /periods',
    method: 'POST',
    allow: BNC_WRITE,
    success: 201,
    prepare: async (ctx) => ({ url: '/api/periods', body: { templateId: ctx.w.template.id, ...ctx.nextPeriodKey(), dueAt: FUTURE().toISOString() } }),
  },
  { name: 'GET /periods/:id', method: 'GET', allow: BNC_READ, success: 200, prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('OPEN')).id}` }) },
  {
    name: 'PATCH /periods/:id',
    method: 'PATCH',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('OPEN')).id}`, body: { dueAt: new Date(Date.now() + 40 * 86_400_000).toISOString() } }),
  },
  { name: 'POST /periods/:id/open', method: 'POST', allow: BNC_WRITE, success: 200, prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('DRAFT')).id}/open`, body: {} }) },
  { name: 'POST /periods/:id/close', method: 'POST', allow: BNC_WRITE, success: 200, prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('OPEN')).id}/close`, body: {} }) },
  { name: 'POST /periods/:id/reopen', method: 'POST', allow: BNC_WRITE, success: 200, prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('CLOSED')).id}/reopen`, body: {} }) },
  {
    name: 'POST /periods/:id/sync-units',
    method: 'POST',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('OPEN')).id}/sync-units`, body: {} }),
  },
  { name: 'GET /periods/:id/progress', method: 'GET', allow: BNC_READ, success: 200, prepare: async (ctx) => ({ url: `/api/periods/${(await ctx.freshPeriod('OPEN')).id}/progress` }) },

  // ----- Báo cáo -----
  { name: 'GET /reports', method: 'GET', allow: ALL_ROLES, success: 200, prepare: async () => ({ url: '/api/reports?page=1&pageSize=5' }) },
  { name: 'GET /reports/:id', method: 'GET', allow: ALL_ROLES, success: 200, prepare: async (ctx) => ({ url: `/api/reports/${(await ctx.freshReport('EMPTY')).id}` }) },
  {
    name: 'PUT /reports/:id/values',
    method: 'PUT',
    allow: UNIT_ONLY,
    success: 200,
    prepare: async (ctx) => {
      const r = await ctx.freshReport('EMPTY');
      return { url: `/api/reports/${r.id}/values`, body: { version: r.version, values: [{ indicatorId: ctx.w.indReq.id, value: 3 }] } };
    },
  },
  {
    name: 'POST /reports/:id/submit',
    method: 'POST',
    allow: UNIT_ONLY,
    success: 200,
    prepare: async (ctx) => {
      const r = await ctx.freshReport('DRAFT');
      return { url: `/api/reports/${r.id}/submit`, body: { version: r.version } };
    },
  },
  { name: 'POST /reports/:id/withdraw', method: 'POST', allow: UNIT_ONLY, success: 200, prepare: async (ctx) => ({ url: `/api/reports/${(await ctx.freshReport('SUBMITTED')).id}/withdraw`, body: {} }) },
  { name: 'POST /reports/:id/approve', method: 'POST', allow: BNC_WRITE, success: 200, prepare: async (ctx) => ({ url: `/api/reports/${(await ctx.freshReport('SUBMITTED')).id}/approve`, body: {} }) },
  {
    name: 'POST /reports/:id/return',
    method: 'POST',
    allow: BNC_WRITE,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/reports/${(await ctx.freshReport('SUBMITTED')).id}/return`, body: { reason: 'Số liệu chưa khớp, đề nghị rà soát.' } }),
  },

  // ----- Tổng hợp — aggregation.read / aggregation.export -----
  { name: 'GET /aggregation/periods/:periodId', method: 'GET', allow: BNC_READ, success: 200, prepare: async (ctx) => ({ url: `/api/aggregation/periods/${(await ctx.freshPeriod('OPEN')).id}?groupBy=UNIT` }) },
  {
    name: 'GET /aggregation/range',
    method: 'GET',
    allow: BNC_READ,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/aggregation/range?templateId=${ctx.w.template.id}&year=2026&fromIndex=1&toIndex=3` }),
  },
  {
    name: 'GET /aggregation/trend',
    method: 'GET',
    allow: BNC_READ,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/aggregation/trend?templateId=${ctx.w.template.id}&indicatorId=${ctx.w.indReq.id}&limit=6` }),
  },
  {
    name: 'GET /aggregation/periods/:periodId/export',
    method: 'GET',
    allow: BNC_READ,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/aggregation/periods/${(await ctx.freshPeriod('OPEN')).id}/export` }),
  },
  {
    name: 'GET /aggregation/range/export',
    method: 'GET',
    allow: BNC_READ,
    success: 200,
    prepare: async (ctx) => ({ url: `/api/aggregation/range/export?templateId=${ctx.w.template.id}&year=2026&fromIndex=1&toIndex=3` }),
  },

  // ----- Khác -----
  { name: 'GET /dashboard', method: 'GET', allow: ALL_ROLES, success: 200, prepare: async () => ({ url: '/api/dashboard' }) },
  { name: 'GET /audit-logs', method: 'GET', allow: ADMIN_ONLY, success: 200, prepare: async () => ({ url: '/api/audit-logs?page=1&pageSize=5' }) },
  { name: 'GET /healthz', method: 'GET', allow: 'PUBLIC', success: 200, prepare: async () => ({ url: '/api/healthz' }) },
];

export const WRITE_ENDPOINTS = ENDPOINTS.filter((e) => e.method !== 'GET');
