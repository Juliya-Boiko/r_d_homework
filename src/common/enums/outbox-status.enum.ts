import { registerEnumType } from '@nestjs/graphql';

export enum OutboxStatus {
  PENDING = 'PENDING',
  SENT = 'SENT',
  FAILED = 'FAILED',
}

registerEnumType(OutboxStatus, {
  name: 'OutboxStatus',
});
