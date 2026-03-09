import { registerEnumType } from '@nestjs/graphql';

export enum OrderStatus {
  CREATED = 'CREATED',
  PAID = 'PAID',
  CANCELLED = 'CANCELLED',
  PENDING = 'PENDING',
  PROCESSED = 'PROCESSED',
}

registerEnumType(OrderStatus, {
  name: 'OrderStatus',
});
