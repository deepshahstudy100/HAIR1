import type { CookieOptions, Response } from 'express';
import { env } from '../env';

export const CUSTOMER_COOKIE = 'lhs_token';
export const ADMIN_COOKIE = 'lhs_admin_token';

// In production the frontend (Vercel) and API (Render) live on different domains,
// so the cookie must be sent cross-site: SameSite=None requires Secure. In local
// dev everything is same-origin over http, where SameSite=None+Secure would be rejected.
const baseCookieOptions: CookieOptions = {
  httpOnly: true,
  sameSite: env.isProduction ? 'none' : 'lax',
  secure: env.isProduction,
  path: '/',
};

export function setCustomerCookie(res: Response, token: string) {
  res.cookie(CUSTOMER_COOKIE, token, { ...baseCookieOptions, maxAge: 30 * 24 * 60 * 60 * 1000 });
}

export function clearCustomerCookie(res: Response) {
  res.clearCookie(CUSTOMER_COOKIE, baseCookieOptions);
}

export function setAdminCookie(res: Response, token: string) {
  res.cookie(ADMIN_COOKIE, token, { ...baseCookieOptions, maxAge: 12 * 60 * 60 * 1000 });
}

export function clearAdminCookie(res: Response) {
  res.clearCookie(ADMIN_COOKIE, baseCookieOptions);
}
