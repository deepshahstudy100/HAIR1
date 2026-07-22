import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { HttpError } from '../middleware/errorHandler';

export const productsRouter = Router();

function serializeProduct<T extends { reviews: { userName: string; rating: number; comment: string; createdAt: Date }[] }>(
  product: T
) {
  const { reviews, ...rest } = product;
  return {
    ...rest,
    reviews: reviews.map((r) => ({
      user: r.userName,
      rating: r.rating,
      comment: r.comment,
      date: r.createdAt.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    })),
  };
}

productsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: 'asc' },
      include: { reviews: { orderBy: { createdAt: 'desc' } } },
    });
    res.json({ items: products.map(serializeProduct) });
  })
);

productsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const product = await prisma.product.findUnique({
      where: { id: req.params.id },
      include: { reviews: { orderBy: { createdAt: 'desc' } } },
    });
    if (!product) throw new HttpError(404, 'Product not found.');
    res.json({ item: serializeProduct(product) });
  })
);
