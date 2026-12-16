import type { Request, Response } from 'express';
import { changePassword, getAuthPayload, login, logout } from '@/auth/auth-service';
import { getAuth, requestMeta } from '@/auth/middleware';
import { clearSessionCookie, setSessionCookie } from '@/auth/session';
import { changePasswordBody, loginBody } from '@/models/schemas/auth';
import { getBody } from '@/models/schemas/validate';

export async function loginHandler(req: Request, res: Response): Promise<void> {
  const body = getBody(res, loginBody);
  const result = await login(body, requestMeta(req));
  setSessionCookie(res, result.token);
  res.json({ data: result.auth });
}

export async function logoutHandler(req: Request, res: Response): Promise<void> {
  await logout(getAuth(req));
  clearSessionCookie(res);
  res.status(204).end();
}

export function meHandler(req: Request, res: Response): void {
  res.json({ data: getAuthPayload(getAuth(req)) });
}

export async function changePasswordHandler(req: Request, res: Response): Promise<void> {
  await changePassword(getAuth(req), getBody(res, changePasswordBody));
  res.status(204).end();
}
