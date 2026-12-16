import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { createUnitBody, createUnitTypeBody, unitListQuery, unitTypeListQuery, updateUnitBody, updateUnitTypeBody } from '@/models/schemas/units';
import { getBody, getParams, getQuery } from '@/models/schemas/validate';
import * as unitTypes from '@/models/repositories/unit-type-repository';
import * as units from '@/models/repositories/unit-repository';

export async function listUnitTypes(_req: Request, res: Response): Promise<void> {
  res.json({ data: await unitTypes.listUnitTypes(getQuery(res, unitTypeListQuery)) });
}
export async function createUnitType(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await unitTypes.createUnitType(getBody(res, createUnitTypeBody), getActor(req)) });
}
export async function updateUnitType(req: Request, res: Response): Promise<void> {
  res.json({ data: await unitTypes.updateUnitType(getParams(res, idParams).id, getBody(res, updateUnitTypeBody), getActor(req)) });
}

export async function listUnits(_req: Request, res: Response): Promise<void> {
  res.json(await units.listUnits(getQuery(res, unitListQuery)));
}
export async function getUnit(_req: Request, res: Response): Promise<void> {
  res.json({ data: await units.getUnit(getParams(res, idParams).id) });
}
export async function createUnit(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await units.createUnit(getBody(res, createUnitBody), getActor(req)) });
}
export async function updateUnit(req: Request, res: Response): Promise<void> {
  res.json({ data: await units.updateUnit(getParams(res, idParams).id, getBody(res, updateUnitBody), getActor(req)) });
}
