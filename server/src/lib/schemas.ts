import { z } from 'zod';

export const doctorSchema = z.object({
  name: z.string().min(1),
  specialty: z.string().min(1),
  experience: z.coerce.number().int().min(0),
  degree: z.string().min(1),
  description: z.string().min(1),
  photo: z.string().min(1),
  rating: z.coerce.number().min(0).max(5).default(4.8),
  availableTimings: z.array(z.string()).default([]),
  email: z.string().email(),
  phone: z.string().min(1),
  clinicAddress: z.string().min(1),
});

export const productSchema = z.object({
  name: z.string().min(1),
  category: z.enum(['Serums', 'Shampoos', 'Supplements', 'Oils', 'Kits']),
  shortDescription: z.string().min(1),
  description: z.string().min(1),
  price: z.coerce.number().min(0),
  rating: z.coerce.number().min(0).max(5).default(4.5),
  reviewsCount: z.coerce.number().int().min(0).default(0),
  image: z.string().min(1),
  ingredients: z.array(z.string()).default([]),
  benefits: z.array(z.string()).default([]),
  howToUse: z.string().min(1),
});

export const blogPostSchema = z.object({
  title: z.string().min(1),
  category: z.string().min(1),
  summary: z.string().min(1),
  content: z.string().min(1),
  author: z.string().min(1),
  date: z.string().min(1),
  image: z.string().min(1),
  readTime: z.string().min(1),
});

export const testimonialSchema = z.object({
  name: z.string().min(1),
  review: z.string().min(1),
  rating: z.coerce.number().min(0).max(5),
  image: z.string().min(1),
  beforeImage: z.string().optional().nullable(),
  afterImage: z.string().optional().nullable(),
  condition: z.string().min(1),
  treatment: z.string().min(1),
});

export const faqSchema = z.object({
  question: z.string().min(1),
  answer: z.string().min(1),
  category: z.enum(['General', 'Products', 'Consultation', 'Transplant']),
});

export const orderCreateSchema = z.object({
  shipping: z.object({
    fullName: z.string().min(1),
    phone: z.string().min(1),
    email: z.string().email(),
    address: z.string().min(1),
    city: z.string().min(1),
    postalCode: z.string().min(1),
  }),
  items: z
    .array(
      z.object({
        productId: z.string().min(1),
        quantity: z.coerce.number().int().min(1),
      })
    )
    .min(1, 'Cart is empty.'),
  paymentMethod: z.string().min(1),
});

export const bookingCreateSchema = z.object({
  name: z.string().min(1),
  phone: z.string().min(1),
  email: z.string().email(),
  date: z.string().min(1),
  time: z.string().min(1),
  doctorId: z.string().optional().nullable(),
  concern: z.string().optional().default(''),
  reason: z.string().min(1),
});

export const bookingStatusSchema = z.object({
  status: z.enum(['NEW', 'CONTACTED', 'SCHEDULED', 'COMPLETED', 'CANCELLED']),
});

export const orderStatusSchema = z.object({
  status: z.enum(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

export const hairAnalysisCreateSchema = z.object({
  fullName: z.string().min(1),
  email: z.string().email(),
  phone: z.string().min(1),
  score: z.coerce.number().int().min(0).max(100),
  level: z.string().min(1),
  formData: z.record(z.string(), z.unknown()),
});
