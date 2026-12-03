import { prisma } from "../../lib/prisma.js";

export class OrderError extends Error {
  status: number;
  code: string;

  constructor(status: number, code: string, message: string) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

type CreateOrderInput = {
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  items: { productId: string; quantity: number }[];
};

const MAX_ORDERS_PER_DAY = 5;

export async function createOrder(data: CreateOrderInput, businessId: string) {
  const phone = data.customerPhone.replace(/[\s()-]/g, "");

  // Trava quem envia muitos pedidos com o mesmo telefone
  const recent = await prisma.order.count({
    where: {
      businessId,
      clientPhone: phone,
      createdAt: { gte: new Date(Date.now() - 24 * 60 * 60 * 1000) },
    },
  });
  if (recent >= MAX_ORDERS_PER_DAY) {
    throw new OrderError(
      429,
      "TOO_MANY_REQUESTS",
      "Já enviou vários pedidos hoje. Aguarde pela resposta do estabelecimento."
    );
  }

  const quantities = new Map<string, number>();

  for (const item of data.items) {
    quantities.set(
      item.productId,
      (quantities.get(item.productId) ?? 0) + item.quantity
    );
  }

  return prisma.$transaction(async (tx) => {
    const products = await tx.product.findMany({
      where: {
        id: { in: [...quantities.keys()] },
        businessId,
        active: true,
      },
    });

    if (products.length !== quantities.size) {
      throw new OrderError(
        400,
        "INVALID_PRODUCT",
        "Um ou mais produtos não existem ou estão indisponíveis."
      );
    }

    let totalCents = 0;
    const orderItemsData = [];

    for (const product of products) {
      const quantity = quantities.get(product.id)!;

      if (product.stock !== null) {
        const updated = await tx.product.updateMany({
          where: {
            id: product.id,
            businessId,
            active: true,
            stock: { gte: quantity },
          },
          data: {
            stock: { decrement: quantity },
          },
        });

        if (updated.count !== 1) {
          throw new OrderError(
            409,
            "INSUFFICIENT_STOCK",
            `Stock insuficiente para ${product.name}.`
          );
        }
      }

      // Cálculo em cêntimos inteiros, sem erros de arredondamento
      totalCents += Math.round(Number(product.price) * 100) * quantity;

      orderItemsData.push({
        productId: product.id,
        quantity,
        price: product.price,
      });
    }

    return tx.order.create({
      data: {
        businessId,
        clientName: data.customerName,
        clientPhone: phone,
        notes: `Endereço de entrega: ${data.customerAddress}`,
        total: (totalCents / 100).toFixed(2),
        status: "PENDING",
        items: {
          create: orderItemsData,
        },
      },
      include: {
        items: true,
      },
    });
  });
}