import type { NextFunction, Request, Response } from 'express';
import { ADMIN_COOKIE, CUSTOMER_COOKIE } from '../lib/cookies';
import { verifyAdminToken, verifyCustomerToken } from '../lib/jwt';

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      customer?: { userId: string; mobile: string };
      admin?: { adminId: string; email: string };
    }
  }
}

export function attachCustomer(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[CUSTOMER_COOKIE];
  if (token) {
    const payload = verifyCustomerToken(token);
    if (payload) {
      req.customer = { userId: payload.userId, mobile: payload.mobile };
    }
  }
  next();
}

export function requireCustomerAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.customer) {
    return res.status(401).json({ error: 'Please log in to continue.' });
  }
  next();
}

export function attachAdmin(req: Request, _res: Response, next: NextFunction) {
  const token = req.cookies?.[ADMIN_COOKIE];
  if (token) {
    const payload = verifyAdminToken(token);
    if (payload) {
      req.admin = { adminId: payload.adminId, email: payload.email };
    }
  }
  next();
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.admin) {
    return res.status(401).json({ error: 'Admin authentication required.' });
  }
  next();
}
