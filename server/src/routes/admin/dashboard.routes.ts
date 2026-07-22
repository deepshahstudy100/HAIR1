import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';

export const adminDashboardRouter = Router();

adminDashboardRouter.use(requireAdminAuth);

adminDashboardRouter.get(
  '/',
  asyncHandler(async (_req, res) => {
    const [
      userCount,
      doctorCount,
      productCount,
      orderCount,
      bookingCount,
      hairAnalysisCount,
      revenue,
      recentOrders,
      recentBookings,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.doctor.count(),
      prisma.product.count(),
      prisma.order.count(),
      prisma.booking.count(),
      prisma.hairAnalysis.count(),
      prisma.order.aggregate({ _sum: { total: true } }),
      prisma.order.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.booking.findMany({ orderBy: { createdAt: 'desc' }, take: 5 }),
    ]);

    res.json({
      counts: {
        users: userCount,
        doctors: doctorCount,
        products: productCount,
        orders: orderCount,
        bookings: bookingCount,
        hairAnalyses: hairAnalysisCount,
      },
      totalRevenue: revenue._sum.total ?? 0,
      recentOrders,
      recentBookings,
    });
  })
);
