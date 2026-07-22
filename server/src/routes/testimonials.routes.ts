import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';

export const testimonialsRouter = Router();

testimonialsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const testimonials = await prisma.testimonial.findMany();
    res.json({ items: testimonials });
  })
);
