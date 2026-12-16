import type { Request, Response } from 'express';
import { getActor } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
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
import { getBody, getParams, getQuery } from '@/models/schemas/validate';
import * as fields from '@/models/repositories/field-repository';
import * as indicators from '@/models/repositories/indicator-repository';
import * as templates from '@/models/repositories/template-repository';

export async function listFields(_req: Request, res: Response): Promise<void> {
  res.json({ data: await fields.listFields(getQuery(res, fieldListQuery)) });
}
export async function createField(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await fields.createField(getBody(res, createFieldBody), getActor(req)) });
}
export async function updateField(req: Request, res: Response): Promise<void> {
  res.json({ data: await fields.updateField(getParams(res, idParams).id, getBody(res, updateFieldBody), getActor(req)) });
}

export async function listIndicators(_req: Request, res: Response): Promise<void> {
  res.json({ data: await indicators.listIndicators(getQuery(res, indicatorListQuery)) });
}
export async function createIndicator(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await indicators.createIndicator(getBody(res, createIndicatorBody), getActor(req)) });
}
export async function updateIndicator(req: Request, res: Response): Promise<void> {
  res.json({ data: await indicators.updateIndicator(getParams(res, idParams).id, getBody(res, updateIndicatorBody), getActor(req)) });
}

export async function listTemplates(_req: Request, res: Response): Promise<void> {
  res.json({ data: await templates.listTemplates(getQuery(res, templateListQuery)) });
}
export async function createTemplate(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await templates.createTemplate(getBody(res, createTemplateBody), getActor(req)) });
}
export async function getTemplate(_req: Request, res: Response): Promise<void> {
  res.json({ data: await templates.getTemplate(getParams(res, idParams).id) });
}
export async function updateTemplate(req: Request, res: Response): Promise<void> {
  res.json({ data: await templates.updateTemplate(getParams(res, idParams).id, getBody(res, updateTemplateBody), getActor(req)) });
}
export async function setTemplateIndicators(req: Request, res: Response): Promise<void> {
  res.json({ data: await templates.setTemplateIndicators(getParams(res, idParams).id, getBody(res, setTemplateIndicatorsBody).items, getActor(req)) });
}
export async function setTemplateAssignments(req: Request, res: Response): Promise<void> {
  res.json({ data: await templates.setTemplateAssignments(getParams(res, idParams).id, getBody(res, setTemplateAssignmentsBody), getActor(req)) });
}
