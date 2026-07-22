import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { HttpError } from '../middleware/errorHandler';

export const blogRouter = Router();

blogRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const posts = await prisma.blogPost.findMany({ orderBy: { createdAt: 'asc' } });
    res.json({ items: posts });
  })
);

blogRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const post = await prisma.blogPost.findUnique({ where: { id: req.params.id } });
    if (!post) throw new HttpError(404, 'Blog post not found.');
    res.json({ item: post });
  })
);
