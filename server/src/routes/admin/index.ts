import { Router } from 'express';
import { prisma } from '../../prisma';
import { createAdminCrudRouter } from '../../lib/adminCrud';
import { doctorSchema, blogPostSchema, testimonialSchema, faqSchema } from '../../lib/schemas';
import { attachAdmin } from '../../middleware/auth';
import { adminAuthRouter } from './auth.routes';
import { adminDashboardRouter } from './dashboard.routes';
import { adminUsersRouter } from './users.routes';
import { adminOrdersRouter } from './orders.routes';
import { adminBookingsRouter } from './bookings.routes';
import { adminHairAnalysisRouter } from './hairAnalysis.routes';
import { adminProductsRouter } from './products.routes';

export const adminRouter = Router();

adminRouter.use(attachAdmin);

adminRouter.use('/auth', adminAuthRouter);
adminRouter.use('/dashboard', adminDashboardRouter);
adminRouter.use('/users', adminUsersRouter);
adminRouter.use('/orders', adminOrdersRouter);
adminRouter.use('/bookings', adminBookingsRouter);
adminRouter.use('/hair-analysis', adminHairAnalysisRouter);
adminRouter.use('/products', adminProductsRouter);

adminRouter.use('/doctors', createAdminCrudRouter(prisma.doctor, doctorSchema, { orderBy: { createdAt: 'asc' } }));
adminRouter.use('/blog', createAdminCrudRouter(prisma.blogPost, blogPostSchema, { orderBy: { createdAt: 'desc' } }));
adminRouter.use('/testimonials', createAdminCrudRouter(prisma.testimonial, testimonialSchema));
adminRouter.use('/faqs', createAdminCrudRouter(prisma.faq, faqSchema));
