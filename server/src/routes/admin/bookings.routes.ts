import { Router } from 'express';
import { prisma } from '../../prisma';
import { asyncHandler } from '../../middleware/asyncHandler';
import { requireAdminAuth } from '../../middleware/auth';
import { HttpError } from '../../middleware/errorHandler';
import { bookingStatusSchema } from '../../lib/schemas';

export const adminBookingsRouter = Router();

adminBookingsRouter.use(requireAdminAuth);

const bookingInclude = { doctor: true, user: true } as const;

adminBookingsRouter.get(
  '/',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const bookings = await prisma.booking.findMany({
      where: status ? { status: status as never } : undefined,
      orderBy: { createdAt: 'desc' },
      include: bookingInclude,
    });
    res.json({ items: bookings });
  })
);

adminBookingsRouter.get(
  '/:id',
  asyncHandler(async (req, res) => {
    const booking = await prisma.booking.findUnique({ where: { id: req.params.id }, include: bookingInclude });
    if (!booking) throw new HttpError(404, 'Booking not found.');
    res.json({ item: booking });
  })
);

adminBookingsRouter.patch(
  '/:id',
  asyncHandler(async (req, res) => {
    const { status } = bookingStatusSchema.parse(req.body);
    const booking = await prisma.booking.update({
      where: { id: req.params.id },
      data: { status },
      include: bookingInclude,
    });
    res.json({ item: booking });
  })
);
