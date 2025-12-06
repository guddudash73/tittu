import { Module } from '@nestjs/common';
import { PrismaModule } from '../prisma/prisma.module';
import { OrdersListenerService } from './orders-listener.service';

@Module({
  imports: [PrismaModule],
  controllers: [OrdersListenerService],
})
export class OrdersListenerModule {}
