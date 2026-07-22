import 'dotenv/config';
import bcrypt from 'bcryptjs';
import { PrismaClient, ProductCategory, FaqCategory } from '@prisma/client';
import { DOCTORS, PRODUCTS, TESTIMONIALS, FAQS, BLOGS } from '../../src/data/dummyData';

const prisma = new PrismaClient();

async function seedReferenceData() {
  const existingProducts = await prisma.product.count();
  if (existingProducts > 0) {
    console.log('Reference data already present — skipping doctors/products/blog/testimonials/faqs seed.');
    return;
  }

  console.log('Seeding doctors...');
  for (const doc of DOCTORS) {
    await prisma.doctor.create({
      data: {
        name: doc.name,
        specialty: doc.specialty,
        experience: doc.experience,
        degree: doc.degree,
        description: doc.description,
        photo: doc.photo,
        rating: doc.rating,
        availableTimings: doc.availableTimings,
        email: doc.email,
        phone: doc.phone,
        clinicAddress: doc.clinicAddress,
      },
    });
  }

  console.log('Seeding products (with reviews)...');
  for (const product of PRODUCTS) {
    await prisma.product.create({
      data: {
        name: product.name,
        category: product.category as ProductCategory,
        shortDescription: product.shortDescription,
        description: product.description,
        price: product.price,
        rating: product.rating,
        reviewsCount: product.reviewsCount,
        image: product.image,
        ingredients: product.ingredients,
        benefits: product.benefits,
        howToUse: product.howToUse,
        reviews: {
          create: product.reviews.map((r) => ({
            userName: r.user,
            rating: Math.round(r.rating),
            comment: r.comment,
          })),
        },
      },
    });
  }

  console.log('Seeding blog posts...');
  for (const post of BLOGS) {
    await prisma.blogPost.create({
      data: {
        title: post.title,
        category: post.category,
        summary: post.summary,
        content: post.content,
        author: post.author,
        date: post.date,
        image: post.image,
        readTime: post.readTime,
      },
    });
  }

  console.log('Seeding testimonials...');
  for (const t of TESTIMONIALS) {
    await prisma.testimonial.create({
      data: {
        name: t.name,
        review: t.review,
        rating: t.rating,
        image: t.image,
        beforeImage: t.beforeImage,
        afterImage: t.afterImage,
        condition: t.condition,
        treatment: t.treatment,
      },
    });
  }

  console.log('Seeding FAQs...');
  for (const f of FAQS) {
    await prisma.faq.create({
      data: {
        question: f.question,
        answer: f.answer,
        category: f.category as FaqCategory,
      },
    });
  }
}

async function seedAdmin() {
  const email = process.env.ADMIN_SEED_EMAIL || 'admin@ludhianahairstudio.com';
  const password = process.env.ADMIN_SEED_PASSWORD;
  const name = process.env.ADMIN_SEED_NAME || 'Studio Admin';

  if (!password) {
    throw new Error('ADMIN_SEED_PASSWORD must be set in .env before seeding.');
  }

  const passwordHash = await bcrypt.hash(password, 10);

  await prisma.adminUser.upsert({
    where: { email },
    update: { passwordHash, name },
    create: { email, passwordHash, name },
  });

  console.log('----------------------------------------------------');
  console.log('Admin portal login:');
  console.log(`  URL:      http://localhost:3000/admin`);
  console.log(`  Email:    ${email}`);
  console.log(`  Password: ${password}`);
  console.log('----------------------------------------------------');
}

async function main() {
  await seedReferenceData();
  await seedAdmin();
}

main()
  .catch((err) => {
    console.error(err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
