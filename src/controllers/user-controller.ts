import type { Request, Response } from 'express';
import * as accounts from '@/auth/account-service';
import { getActor } from '@/auth/middleware';
import { idParams } from '@/models/schemas/common';
import { createUserBody, updateUserBody, userListQuery } from '@/models/schemas/users';
import { getBody, getParams, getQuery } from '@/models/schemas/validate';

export async function listUsers(req: Request, res: Response): Promise<void> {
  res.json(await accounts.listUsers(getQuery(res, userListQuery), getActor(req)));
}
export async function getUser(req: Request, res: Response): Promise<void> {
  res.json({ data: await accounts.getUser(getParams(res, idParams).id, getActor(req)) });
}
export async function createUser(req: Request, res: Response): Promise<void> {
  res.status(201).json({ data: await accounts.createUser(getBody(res, createUserBody), getActor(req)) });
}
export async function updateUser(req: Request, res: Response): Promise<void> {
  res.json({ data: await accounts.updateUser(getParams(res, idParams).id, getBody(res, updateUserBody), getActor(req)) });
}
export async function resetUserPassword(req: Request, res: Response): Promise<void> {
  res.json({ data: await accounts.resetPassword(getParams(res, idParams).id, getActor(req)) });
}
export async function unlockUser(req: Request, res: Response): Promise<void> {
  res.json({ data: await accounts.unlockUser(getParams(res, idParams).id, getActor(req)) });
}
