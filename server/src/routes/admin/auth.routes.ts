import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { z } from 'zod';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { attachAdmin } from '../../middleware/auth';
import { setAdminCookie, clearAdminCookie } from '../../lib/cookies';
import { signAdminToken } from '../../lib/jwt';
import { HttpError } from '../../middleware/errorHandler';

export const adminAuthRouter = Router();

const loginSchema = z.object({
  email: z.string().trim().email(),
  password: z.string().min(1),
});

adminAuthRouter.post(
  '/login',
  asyncHandler(async (req, res) => {
    const { email, password } = loginSchema.parse(req.body);

    const admin = await prisma.adminUser.findUnique({ where: { email } });
    if (!admin) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const valid = await bcrypt.compare(password, admin.passwordHash);
    if (!valid) {
      throw new HttpError(401, 'Invalid email or password.');
    }

    const token = signAdminToken({ adminId: admin.id, email: admin.email });
    setAdminCookie(res, token);

    res.json({ admin: { id: admin.id, email: admin.email, name: admin.name } });
  })
);

adminAuthRouter.get(
  '/me',
  attachAdmin,
  asyncHandler(async (req, res) => {
    if (!req.admin) {
      return res.json({ admin: null });
    }
    const admin = await prisma.adminUser.findUnique({ where: { id: req.admin.adminId } });
    res.json({ admin: admin ? { id: admin.id, email: admin.email, name: admin.name } : null });
  })
);

adminAuthRouter.post(
  '/logout',
  asyncHandler(async (_req, res) => {
    clearAdminCookie(res);
    res.json({ success: true });
  })
);
