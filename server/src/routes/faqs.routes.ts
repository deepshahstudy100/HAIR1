import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';

export const faqsRouter = Router();

faqsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const faqs = await prisma.faq.findMany();
    res.json({ items: faqs });
  })
);
