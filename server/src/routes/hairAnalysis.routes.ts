import { Router } from 'express';
import type { Prisma } from '@prisma/client';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { attachCustomer, requireCustomerAuth } from '../middleware/auth';
import { hairAnalysisCreateSchema } from '../lib/schemas';

export const hairAnalysisRouter = Router();

hairAnalysisRouter.use(attachCustomer, requireCustomerAuth);

hairAnalysisRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = hairAnalysisCreateSchema.parse(req.body);

    const submission = await prisma.hairAnalysis.create({
      data: {
        userId: req.customer!.userId,
        fullName: data.fullName,
        email: data.email,
        phone: data.phone,
        score: data.score,
        level: data.level,
        formData: data.formData as Prisma.InputJsonValue,
      },
    });

    res.status(201).json({ item: submission });
  })
);
