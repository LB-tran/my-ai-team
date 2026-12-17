/**
 * Định tuyến /api (mục 7.3). Quyền kiểm tra ở middleware; phạm vi đơn vị kiểm tra ở tầng service.
 * `POST /auth/login` KHÔNG nằm ở đây (gắn trước csrfProtection trong app.ts).
 */
import { Router } from 'express';
import { requireAuth, requirePermission } from '@/auth/middleware';
import { validate } from '@/models/schemas/validate';
import { changePasswordBody } from '@/models/schemas/auth';
import { auditLogListQuery, periodAggregationQuery, periodExportQuery, periodIdParams, rangeAggregationQuery, trendQuery } from '@/models/schemas/aggregation';
import {
  createFieldBody,
  createIndicatorBody,
  createTemplateBody,
  fieldListQuery,
  indicatorListQuery,
  setTemplateAssignmentsBody,
  setTemplateIndicatorsBody,
  templateListQuery,
  updateFieldBody,
  updateIndicatorBody,
  updateTemplateBody,
} from '@/models/schemas/catalog';
import { emptyBody, idParams } from '@/models/schemas/common';
import { createPeriodBody, periodListQuery, updatePeriodBody } from '@/models/schemas/periods';
import { approveBody, reportListQuery, returnBody, saveValuesBody, submitBody } from '@/models/schemas/reports';
import { createUnitBody, createUnitTypeBody, unitListQuery, unitTypeListQuery, updateUnitBody, updateUnitTypeBody } from '@/models/schemas/units';
import { createUserBody, updateUserBody, userListQuery } from '@/models/schemas/users';
import * as auth from '@/controllers/auth-controller';
import * as users from '@/controllers/user-controller';
import * as units from '@/controllers/unit-controller';
import * as catalog from '@/controllers/catalog-controller';
import * as periods from '@/controllers/period-controller';
import * as reports from '@/controllers/report-controller';
import * as aggregation from '@/controllers/aggregation-controller';
import * as misc from '@/controllers/misc-controller';

export function createApiRouter(): Router {
  const r = Router();

  // ----- Xác thực -----
  r.post('/auth/logout', requireAuth, validate({ body: emptyBody }), auth.logoutHandler);
  r.get('/auth/me', requireAuth, auth.meHandler);
  r.post('/auth/change-password', requireAuth, validate({ body: changePasswordBody }), auth.changePasswordHandler);

  // ----- Người dùng (user.manage) -----
  const um = requirePermission('user.manage');
  r.get('/users', um, validate({ query: userListQuery }), users.listUsers);
  r.post('/users', um, validate({ body: createUserBody }), users.createUser);
  r.get('/users/:id', um, validate({ params: idParams }), users.getUser);
  r.patch('/users/:id', um, validate({ params: idParams, body: updateUserBody }), users.updateUser);
  r.post('/users/:id/reset-password', um, validate({ params: idParams, body: emptyBody }), users.resetUserPassword);
  r.post('/users/:id/unlock', um, validate({ params: idParams, body: emptyBody }), users.unlockUser);

  // ----- Loại đơn vị & đơn vị (đọc unit.read, ghi unit.manage) -----
  const ur = requirePermission('unit.read');
  const uw = requirePermission('unit.manage');
  r.get('/unit-types', ur, validate({ query: unitTypeListQuery }), units.listUnitTypes);
  r.post('/unit-types', uw, validate({ body: createUnitTypeBody }), units.createUnitType);
  r.patch('/unit-types/:id', uw, validate({ params: idParams, body: updateUnitTypeBody }), units.updateUnitType);
  r.get('/units', ur, validate({ query: unitListQuery }), units.listUnits);
  r.post('/units', uw, validate({ body: createUnitBody }), units.createUnit);
  r.get('/units/:id', ur, validate({ params: idParams }), units.getUnit);
  r.patch('/units/:id', uw, validate({ params: idParams, body: updateUnitBody }), units.updateUnit);

  // ----- Danh mục (đọc catalog.read, ghi catalog.manage) -----
  const cr = requirePermission('catalog.read');
  const cw = requirePermission('catalog.manage');
  r.get('/fields', cr, validate({ query: fieldListQuery }), catalog.listFields);
  r.post('/fields', cw, validate({ body: createFieldBody }), catalog.createField);
  r.patch('/fields/:id', cw, validate({ params: idParams, body: updateFieldBody }), catalog.updateField);
  r.get('/indicators', cr, validate({ query: indicatorListQuery }), catalog.listIndicators);
  r.post('/indicators', cw, validate({ body: createIndicatorBody }), catalog.createIndicator);
  r.patch('/indicators/:id', cw, validate({ params: idParams, body: updateIndicatorBody }), catalog.updateIndicator);
  r.get('/templates', cr, validate({ query: templateListQuery }), catalog.listTemplates);
  r.post('/templates', cw, validate({ body: createTemplateBody }), catalog.createTemplate);
  r.get('/templates/:id', cr, validate({ params: idParams }), catalog.getTemplate);
  r.patch('/templates/:id', cw, validate({ params: idParams, body: updateTemplateBody }), catalog.updateTemplate);
  r.put('/templates/:id/indicators', cw, validate({ params: idParams, body: setTemplateIndicatorsBody }), catalog.setTemplateIndicators);
  r.put('/templates/:id/assignments', cw, validate({ params: idParams, body: setTemplateAssignmentsBody }), catalog.setTemplateAssignments);

  // ----- Kỳ báo cáo (đọc period.read, ghi period.manage) -----
  const pr = requirePermission('period.read');
  const pw = requirePermission('period.manage');
  r.get('/periods', pr, validate({ query: periodListQuery }), periods.listPeriods);
  r.post('/periods', pw, validate({ body: createPeriodBody }), periods.createPeriod);
  r.get('/periods/:id', pr, validate({ params: idParams }), periods.getPeriod);
  r.patch('/periods/:id', pw, validate({ params: idParams, body: updatePeriodBody }), periods.updatePeriod);
  r.get('/periods/:id/progress', pr, validate({ params: idParams }), periods.getPeriodProgress);
  r.post('/periods/:id/open', pw, validate({ params: idParams, body: emptyBody }), periods.openPeriod);
  r.post('/periods/:id/close', pw, validate({ params: idParams, body: emptyBody }), periods.closePeriod);
  r.post('/periods/:id/reopen', pw, validate({ params: idParams, body: emptyBody }), periods.reopenPeriod);
  r.post('/periods/:id/sync-units', pw, validate({ params: idParams, body: emptyBody }), periods.syncPeriodUnits);

  // ----- Báo cáo -----
  const rr = requirePermission('report.read.all', 'report.read.own');
  const re = requirePermission('report.edit.own');
  const rv = requirePermission('report.review');
  r.get('/reports', rr, validate({ query: reportListQuery }), reports.listReports);
  r.get('/reports/:id', rr, validate({ params: idParams }), reports.getReport);
  r.put('/reports/:id/values', re, validate({ params: idParams, body: saveValuesBody }), reports.saveReportValues);
  r.post('/reports/:id/submit', re, validate({ params: idParams, body: submitBody }), reports.submitReport);
  r.post('/reports/:id/withdraw', re, validate({ params: idParams, body: emptyBody }), reports.withdrawReport);
  r.post('/reports/:id/approve', rv, validate({ params: idParams, body: approveBody }), reports.approveReport);
  r.post('/reports/:id/return', rv, validate({ params: idParams, body: returnBody }), reports.returnReport);

  // ----- Tổng hợp -----
  const ar = requirePermission('aggregation.read');
  const ae = requirePermission('aggregation.export');
  r.get('/aggregation/periods/:periodId', ar, validate({ params: periodIdParams, query: periodAggregationQuery }), aggregation.aggregatePeriod);
  r.get('/aggregation/periods/:periodId/export', ae, validate({ params: periodIdParams, query: periodExportQuery }), aggregation.exportPeriod);
  r.get('/aggregation/range', ar, validate({ query: rangeAggregationQuery }), aggregation.aggregateRange);
  r.get('/aggregation/range/export', ae, validate({ query: rangeAggregationQuery }), aggregation.exportRange);
  r.get('/aggregation/trend', ar, validate({ query: trendQuery }), aggregation.getTrend);

  // ----- Khác -----
  r.get('/dashboard', requireAuth, misc.dashboard);
  r.get('/audit-logs', requirePermission('audit.read'), validate({ query: auditLogListQuery }), misc.auditLogs);

  return r;
}
