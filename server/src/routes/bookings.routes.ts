import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { attachCustomer, requireCustomerAuth } from '../middleware/auth';
import { bookingCreateSchema } from '../lib/schemas';

export const bookingsRouter = Router();

bookingsRouter.use(attachCustomer, requireCustomerAuth);

bookingsRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = bookingCreateSchema.parse(req.body);

    const booking = await prisma.booking.create({
      data: {
        userId: req.customer!.userId,
        name: data.name,
        phone: data.phone,
        email: data.email,
        date: data.date,
        time: data.time,
        doctorId: data.doctorId || null,
        concern: data.concern ?? '',
        reason: data.reason,
      },
    });

    res.status(201).json({ item: booking });
  })
);

bookingsRouter.get(
  '/mine',
  asyncHandler(async (req, res) => {
    const bookings = await prisma.booking.findMany({
      where: { userId: req.customer!.userId },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ items: bookings });
  })
);
