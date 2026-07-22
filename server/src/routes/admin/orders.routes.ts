import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import { orderStatusSchema } from '../../lib/schemas';

export const adminOrdersRouter = Router();

adminOrdersRouter.use(requireAdminAuth);

const orderInclude = { items: { include: { product: true } }, user: true } as const;

adminOrdersRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const orders = await prisma.order.findMany({
      where: status ? { status: status as never } : undefined,
      orderBy: { createdAt: 'desc' },
      include: orderInclude,
    });
    res.json({ items: orders });
  })
);

adminOrdersRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const order = await prisma.order.findUnique({ where: { id: req.params.id }, include: orderInclude });
    if (!order) throw new HttpError(404, 'Order not found.');
    res.json({ item: order });
  })
);

adminOrdersRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { status } = orderStatusSchema.parse(req.body);
    const order = await prisma.order.update({
      where: { id: req.params.id },
      data: { status },
      include: orderInclude,
    });
    res.json({ item: order });
  })
);
