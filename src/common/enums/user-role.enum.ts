import { registerEnumType } from '@nestjs/graphql';

export enum UserRole {
  ADMIN = 'ADMIN',
  USER = 'USER',
  OWNER = 'OWNER',
  SUPPORT = 'SUPPORT',
}

registerEnumType(UserRole, {
  name: 'UserRole',
});
