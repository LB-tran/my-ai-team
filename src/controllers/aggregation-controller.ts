import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { periodAggregationQuery, periodExportQuery, periodIdParams, rangeAggregationQuery, trendQuery } from '@/models/schemas/aggregation';
import { getParams, getQuery } from '@/models/schemas/validate';
import * as aggregation from '@/services/aggregation-service';
import * as exporter from '@/services/export-service';

function sendFile(res: Response, file: exporter.ExportFile): void {
  res.attachment(file.filename);
  res.type(file.contentType);
  res.send(file.buffer);
}

export async function aggregatePeriod(req: Request, res: Response): Promise<void> {
  const { periodId } = getParams(res, periodIdParams);
  res.json({ data: await aggregation.aggregatePeriod(periodId, getQuery(res, periodAggregationQuery), getActor(req)) });
}
export async function aggregateRange(req: Request, res: Response): Promise<void> {
  res.json({ data: await aggregation.aggregateRange(getQuery(res, rangeAggregationQuery), getActor(req)) });
}
export async function getTrend(req: Request, res: Response): Promise<void> {
  res.json({ data: await aggregation.getTrend(getQuery(res, trendQuery), getActor(req)) });
}
export async function exportPeriod(req: Request, res: Response): Promise<void> {
  const { periodId } = getParams(res, periodIdParams);
  sendFile(res, await exporter.exportPeriodAggregation(periodId, getQuery(res, periodExportQuery), getActor(req)));
}
export async function exportRange(req: Request, res: Response): Promise<void> {
  sendFile(res, await exporter.exportRangeAggregation(getQuery(res, rangeAggregationQuery), getActor(req)));
}
