import { Controller, Logger } from '@nestjs/common';
import { EventPattern, Payload } from '@nestjs/microservices';
import { PrismaService } from '../prisma/prisma.service';

interface OrderCreatedEvent {
  orderId: string;
  customerId: string;
  totalAmount: number;
  status: string;
  createdAt: string | Date;
}

@Controller()
export class OrdersListenerService {
  private readonly logger = new Logger(OrdersListenerService.name);

  constructor(private readonly prisma: PrismaService) {}

  @EventPattern('order.created')
  async handleOrderCreated(@Payload() data: OrderCreatedEvent) {
    this.logger.log(
      `Received order.created event for order ${data.orderId}, customer ${data.customerId}`,
    );

    const createdAt =
      data.createdAt instanceof Date
        ? data.createdAt
        : new Date(data.createdAt);

    await this.prisma.customerOrder.create({
      data: {
        externalOrderId: data.orderId,
        customerId: data.customerId,
        total: data.totalAmount,
        status: data.status as any,
        createdAt,
      },
    });
  }
}
