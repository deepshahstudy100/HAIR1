import jwt from 'jsonwebtoken';
import { env } from '../env';

export interface CustomerTokenPayload {
  kind: 'customer';
  userId: string;
  mobile: string;
}

export interface AdminTokenPayload {
  kind: 'admin';
  adminId: string;
  email: string;
}

export function signCustomerToken(payload: Omit<CustomerTokenPayload, 'kind'>): string {
  return jwt.sign({ ...payload, kind: 'customer' }, env.jwtSecret, { expiresIn: '30d' });
}

export function signAdminToken(payload: Omit<AdminTokenPayload, 'kind'>): string {
  return jwt.sign({ ...payload, kind: 'admin' }, env.jwtSecret, { expiresIn: '12h' });
}

export function verifyCustomerToken(token: string): CustomerTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as CustomerTokenPayload;
    if (decoded.kind !== 'customer') return null;
    return decoded;
  } catch {
    return null;
  }
}

export function verifyAdminToken(token: string): AdminTokenPayload | null {
  try {
    const decoded = jwt.verify(token, env.jwtSecret) as AdminTokenPayload;
    if (decoded.kind !== 'admin') return null;
    return decoded;
  } catch {
    return null;
  }
}
