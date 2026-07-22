import { Router } from 'express';
import { prisma } from '../prisma';
import { asyncHandler } from '../middleware/asyncHandler';
import { attachCustomer, requireCustomerAuth } from '../middleware/auth';
import { HttpError } from '../middleware/errorHandler';
import { orderCreateSchema } from '../lib/schemas';
import { generateOrderNumber, serializeOrder } from '../lib/serializers';

export const ordersRouter = Router();

ordersRouter.use(attachCustomer, requireCustomerAuth);

const orderInclude = { items: { include: { product: true } } } as const;

ordersRouter.post(
  '/',
  asyncHandler(async (req, res) => {
    const data = orderCreateSchema.parse(req.body);

    const products = await prisma.product.findMany({
      where: { id: { in: data.items.map((i) => i.productId) } },
    });
    const productMap = new Map(products.map((p) => [p.id, p]));

    let total = 0;
    const itemsData = data.items.map((item) => {
      const product = productMap.get(item.productId);
      if (!product) throw new HttpError(400, `Product ${item.productId} no longer exists.`);
      total += product.price * item.quantity;
      return {
        productId: product.id,
        productName: product.name,
        price: product.price,
        quantity: item.quantity,
      };
    });
    const shippingCost = total > 50 ? 0 : 5.99;
    total += shippingCost;

    const order = await prisma.order.create({
      data: {
        orderNumber: generateOrderNumber(),
        userId: req.customer!.userId,
        fullName: data.shipping.fullName,
        phone: data.shipping.phone,
        email: data.shipping.email,
        address: data.shipping.address,
        city: data.shipping.city,
        postalCode: data.shipping.postalCode,
        total,
        paymentMethod: data.paymentMethod,
        items: { create: itemsData },
      },
      include: orderInclude,
    });

    res.status(201).json({ item: serializeOrder(order) });
  })
);

ordersRouter.get(
  '/mine',
  asyncHandler(async (req, res) => {
    const orders = await prisma.order.findMany({
      where: { userId: req.customer!.userId },
      orderBy: { createdAt: 'desc' },
      include: orderInclude,
    });
    res.json({ items: orders.map(serializeOrder) });
  })
);
