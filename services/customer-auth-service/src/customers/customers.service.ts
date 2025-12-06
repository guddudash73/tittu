import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCustomerDto } from './dto/create-customer.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class CustomersService {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateCustomerDto) {
    const hashed = await bcrypt.hash(data.password, 10);
    const customer = await this.prisma.customer.create({
      data: {
        email: data.email,
        password: hashed,
        name: data.name,
      },
    });

    const { password, ...safeCustomer } = customer;
    return safeCustomer;
  }

  async findAll() {
    return this.prisma.customer.findMany({
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.customer.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        name: true,
        createdAt: true,
        updatedAt: true,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.customer.findUnique({
      where: { email },
    });
  }

  async findOrdersForCustomer(customerId: string) {
    return this.prisma.customerOrder.findMany({
      where: { customerId },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }
}
