import {
  BadRequestException,
  Injectable,
  NotFoundException,
  Inject,
} from '@nestjs/common';
import { ClientProxy } from '@nestjs/microservices';

import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject('ORDERS_RMQ_CLIENT')
    private readonly ordersClient: ClientProxy,
  ) {}

  async create(customerId: string, data: CreateOrderDto) {
    if (!data.items || data.items.length === 0) {
      throw new BadRequestException('Order must contain at least one item');
    }

    const productIds = data.items.map((item) => item.productId);

    const products = await this.prisma.product.findMany({
      where: {
        id: { in: productIds },
      },
    });

    if (products.length !== productIds.length) {
      throw new BadRequestException('One or more products do not exist');
    }

    const productById = new Map(products.map((p) => [p.id, p]));

    const totalAmount = data.items.reduce((sum, item) => {
      const product = productById.get(item.productId);
      if (!product) return sum;
      const price = Number((product as any).price);
      return sum + price * item.quantity;
    }, 0);

    if (totalAmount <= 0) {
      throw new BadRequestException('Total amount must be greater than zero');
    }

    const createdOrder = await this.prisma.$transaction(async (tx) => {
      const order = await tx.order.create({
        data: {
          customerId,
          total: totalAmount,
          status: 'PENDING',
        },
      });

      await tx.orderItem.createMany({
        data: data.items.map((item) => {
          const product = productById.get(item.productId);
          if (!product) {
            throw new BadRequestException(
              'Product missing during order creation',
            );
          }

          const unitPrice = Number((product as any).price);

          return {
            orderId: order.id,
            productId: item.productId,
            quantity: item.quantity,
            unitPrice,
          };
        }),
      });

      return order;
    });

    const [order, items] = await Promise.all([
      this.prisma.order.findUnique({
        where: { id: createdOrder.id },
      }),
      this.prisma.orderItem.findMany({
        where: { orderId: createdOrder.id },
      }),
    ]);

    if (!order) {
      throw new NotFoundException('Order not found after creation');
    }

    const orderWithItems = {
      ...order,
      items,
      totalAmount,
    };

    this.ordersClient.emit('order.created', {
      orderId: order.id,
      customerId,
      totalAmount,
      status: order.status,
      createdAt: order.createdAt,
    });

    return orderWithItems;
  }

  async findAll() {
    const orders = await this.prisma.order.findMany({
      orderBy: {
        createdAt: 'desc',
      },
    });

    if (orders.length === 0) {
      return [];
    }

    const orderIds = orders.map((o) => o.id);

    const items = await this.prisma.orderItem.findMany({
      where: {
        orderId: { in: orderIds },
      },
    });

    const itemsByOrderId = new Map<string, typeof items>();

    for (const item of items) {
      const list = itemsByOrderId.get(item.orderId) ?? [];
      list.push(item);
      itemsByOrderId.set(item.orderId, list);
    }

    return orders.map((order) => ({
      ...order,
      items: itemsByOrderId.get(order.id) ?? [],
    }));
  }

  async findOne(id: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    const items = await this.prisma.orderItem.findMany({
      where: { orderId: id },
    });

    return {
      ...order,
      items,
    };
  }
}
