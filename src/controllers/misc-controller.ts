import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { auditLogListQuery } from '@/models/schemas/aggregation';
import { getQuery } from '@/models/schemas/validate';
import { getDashboard } from '@/services/aggregation-service';
import { listAuditLogs } from '@/services/audit-service';

export async function dashboard(req: Request, res: Response): Promise<void> {
  res.json({ data: await getDashboard(getActor(req)) });
}
export async function auditLogs(_req: Request, res: Response): Promise<void> {
  res.json(await listAuditLogs(getQuery(res, auditLogListQuery)));
}
