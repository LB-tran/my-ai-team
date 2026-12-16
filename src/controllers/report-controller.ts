import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { approveBody, reportListQuery, returnBody, saveValuesBody, submitBody } from '@/models/schemas/reports';
import { getBody, getParams, getQuery } from '@/models/schemas/validate';
import * as reports from '@/services/report-service';

export async function listReports(req: Request, res: Response): Promise<void> {
  res.json(await reports.listReports(getQuery(res, reportListQuery), getActor(req)));
}
export async function getReport(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.getReportDetail(getParams(res, idParams).id, getActor(req)) });
}
export async function saveReportValues(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.saveReportValues(getParams(res, idParams).id, getBody(res, saveValuesBody), getActor(req)) });
}
export async function submitReport(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.submitReport(getParams(res, idParams).id, getBody(res, submitBody), getActor(req)) });
}
export async function withdrawReport(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.withdrawReport(getParams(res, idParams).id, getActor(req)) });
}
export async function approveReport(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.approveReport(getParams(res, idParams).id, getBody(res, approveBody), getActor(req)) });
}
export async function returnReport(req: Request, res: Response): Promise<void> {
  res.json({ data: await reports.returnReport(getParams(res, idParams).id, getBody(res, returnBody), getActor(req)) });
}
