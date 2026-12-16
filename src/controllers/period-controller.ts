import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { createPeriodBody, periodListQuery, updatePeriodBody } from '@/models/schemas/periods';
import { getBody, getParams, getQuery } from '@/models/schemas/validate';
import * as periods from '@/services/period-service';

export async function listPeriods(req: Request, res: Response): Promise<void> {
  res.json(await periods.listPeriods(getQuery(res, periodListQuery), getActor(req)));
}
export async function getPeriod(req: Request, res: Response): Promise<void> {
  res.json({ data: await periods.getPeriod(getParams(res, idParams).id, getActor(req)) });
}
export async function createPeriod(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await periods.createPeriod(getBody(res, createPeriodBody), getActor(req)) });
}
export async function updatePeriod(req: Request, res: Response): Promise<void> {
  res.json({ data: await periods.updatePeriod(getParams(res, idParams).id, getBody(res, updatePeriodBody), getActor(req)) });
}
export async function getPeriodProgress(req: Request, res: Response): Promise<void> {
  res.json({ data: await periods.getPeriodProgress(getParams(res, idParams).id, getActor(req)) });
}

type PeriodAction = (id: string, actor: ReturnType<typeof getActor>) => Promise<unknown>;
const action =
  (fn: PeriodAction) =>
  async (req: Request, res: Response): Promise<void> => {
    res.json({ data: await fn(getParams(res, idParams).id, getActor(req)) });
  };
export const openPeriod = action(periods.openPeriod);
export const closePeriod = action(periods.closePeriod);
export const reopenPeriod = action(periods.reopenPeriod);
export const syncPeriodUnits = action(periods.syncPeriodUnits);
