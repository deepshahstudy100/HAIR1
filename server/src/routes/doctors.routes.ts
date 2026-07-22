import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { HttpError } from '../middleware/errorHandler';

export const doctorsRouter = Router();

doctorsRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const doctors = await prisma.doctor.findMany({ orderBy: { createdAt: 'asc' } });
    res.json({ items: doctors });
  })
);

doctorsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const doctor = await prisma.doctor.findUnique({ where: { id: req.params.id } });
    if (!doctor) throw new HttpError(404, 'Doctor not found.');
    res.json({ item: doctor });
  })
);
