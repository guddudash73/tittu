import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(_data: CreateOrderDto) {
    // TODO Day 2: implement order creation with transaction + OrderItems
    return { message: 'Order creation not implemented yet' };
  }

  async findAll() {
    // TODO Day 2: return orders with items
    return [];
  }

  async findOne(_id: string) {
    // TODO Day 2: return specific order
    return { message: 'Order lookup not implemented yet' };
  }
}
