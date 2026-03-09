import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Order } from './order.entity';
import { OrderItem } from './order-item.entity';
import { OrdersService } from './orders.service';
import { Product } from '../products/product.entity';
import { User } from '../users/user.entity';
import { OrdersController } from './orders.controller';
import { ProcessedMessage } from '../idempotency/processed-message.entity';
import { OrdersWorkerService } from './orders-worker.service';
import { OutboxModule } from '../outbox/outbox.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Order, OrderItem, Product, User, ProcessedMessage]),
    OutboxModule,
  ],
  controllers: [OrdersController],
  exports: [OrdersService],
  providers: [OrdersService, OrdersWorkerService],
})
export class OrdersModule {}
