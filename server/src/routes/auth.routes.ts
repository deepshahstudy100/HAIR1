import { Router } from 'express';
import { z } from 'zod';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { attachCustomer } from '../middleware/auth';
import { setCustomerCookie, clearCustomerCookie } from '../lib/cookies';
import { signCustomerToken } from '../lib/jwt';
import { HttpError } from '../middleware/errorHandler';

export const authRouter = Router();

const OTP_TTL_MS = 5 * 60 * 1000;

function generateOtp(): string {
  return Math.floor(100000 + Math.random() * 900000).toString();
}

const requestOtpSchema = z.object({
  mobile: z.string().trim().min(8, 'Please enter a valid mobile number.'),
});

authRouter.post(
  '/otp/request',
  asyncHandler(async (req, res) => {
    const { mobile } = requestOtpSchema.parse(req.body);

    const code = generateOtp();
    await prisma.otpRequest.create({
      data: { mobile, code, expiresAt: new Date(Date.now() + OTP_TTL_MS) },
    });

    // No SMS provider is configured in this demo, so the OTP is returned directly
    // (mirrors the existing "Demo OTP" banner in the UI).
    res.json({ success: true, devOtp: code });
  })
);

const verifyOtpSchema = z.object({
  mobile: z.string().trim().min(8),
  code: z.string().trim().length(6),
});

authRouter.post(
  '/otp/verify',
  asyncHandler(async (req, res) => {
    const { mobile, code } = verifyOtpSchema.parse(req.body);

    const otp = await prisma.otpRequest.findFirst({
      where: { mobile, code, consumed: false, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!otp) {
      throw new HttpError(400, 'Incorrect or expired OTP. Please request a new one.');
    }

    await prisma.otpRequest.update({ where: { id: otp.id }, data: { consumed: true } });

    const user = await prisma.user.upsert({
      where: { mobile },
      update: {},
      create: { mobile },
    });

    const token = signCustomerToken({ userId: user.id, mobile: user.mobile });
    setCustomerCookie(res, token);

    res.json({ user: { id: user.id, mobile: user.mobile } });
  })
);

authRouter.get(
  '/me',
  attachCustomer,
  asyncHandler(async (req, res) => {
    if (!req.customer) {
      return res.json({ user: null });
    }
    const user = await prisma.user.findUnique({ where: { id: req.customer.userId } });
    res.json({ user: user ? { id: user.id, mobile: user.mobile } : null });
  })
);

authRouter.post(
  '/logout',
  asyncHandler(async (_req, res) => {
    clearCustomerCookie(res);
    res.json({ success: true });
  })
);
