import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import { productSchema } from '../../lib/schemas';

export const adminProductsRouter = Router();

adminProductsRouter.use(requireAdminAuth);

adminProductsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'asc' },
      include: { reviews: true },
    });
    res.json({ items: products });
  })
);

adminProductsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { reviews: true },
    });
    if (!product) throw new HttpError(404, 'Product not found.');
    res.json({ item: product });
  })
);

adminProductsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = productSchema.parse(req.body);
    const product = await prisma.product.create({ data, include: { reviews: true } });
    res.status(201).json({ item: product });
  })
);

adminProductsRouter.put(
  '/:id',
  asyncHandler(async (req, res) => {
    const data = productSchema.partial().parse(req.body);
    const product = await prisma.product.update({
      where: { id: req.params.id },
      data,
      include: { reviews: true },
    });
    res.json({ item: product });
  })
);

adminProductsRouter.delete(
  '/:id',
  asyncHandler(async (req, res) => {
    await prisma.product.delete({ where: { id: req.params.id } });
    res.status(204).send();
  })
);
