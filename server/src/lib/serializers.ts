import type { Order, OrderItem, Product } from '@prisma/client';

type OrderWithItems = Order & {
  items: (OrderItem & { product: Product | null })[];
};

export function serializeOrder(order: OrderWithItems) {
  return {
    id: order.orderNumber,
    status: order.status,
    shipping: {
      fullName: order.fullName,
      phone: order.phone,
      email: order.email,
      address: order.address,
      city: order.city,
      postalCode: order.postalCode,
    },
    items: order.items.map((item) => ({
      quantity: item.quantity,
      product: item.product
        ? item.product
        : {
            id: item.productId ?? 'unknown',
            name: item.productName,
            price: item.price,
          },
    })),
    total: order.total,
    paymentMethod: order.paymentMethod,
    date: order.createdAt.toLocaleDateString('en-US', {
      month: 'long',
      day: 'numeric',
      year: 'numeric',
    }),
  };
}

export function generateOrderNumber(): string {
  return `FOL-${Math.floor(Math.random() * 900000 + 100000)}`;
}
