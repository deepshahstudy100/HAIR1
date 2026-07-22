import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';

export const adminUsersRouter = Router();

adminUsersRouter.use(requireAdminAuth);

adminUsersRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        _count: { select: { orders: true, bookings: true, hairAnalyses: true } },
      },
    });
    res.json({ items: users });
  })
);

adminUsersRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      include: {
        orders: { orderBy: { createdAt: 'desc' } },
        bookings: { orderBy: { createdAt: 'desc' } },
        hairAnalyses: { orderBy: { createdAt: 'desc' } },
      },
    });
    if (!user) throw new HttpError(404, 'User not found.');
    res.json({ item: user });
  })
);
