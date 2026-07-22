import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';

export const adminHairAnalysisRouter = Router();

adminHairAnalysisRouter.use(requireAdminAuth);

adminHairAnalysisRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const submissions = await prisma.hairAnalysis.findMany({ orderBy: { createdAt: 'desc' } });
    res.json({ items: submissions });
  })
);

adminHairAnalysisRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const submission = await prisma.hairAnalysis.findUnique({ where: { id: req.params.id } });
    if (!submission) throw new HttpError(404, 'Submission not found.');
    res.json({ item: submission });
  })
);
