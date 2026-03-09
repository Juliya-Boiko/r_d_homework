import { UserRole } from '../common/enums/user-role.enum';

export type JwtPayload = {
  sub: string;
  email: string;
  roles: UserRole[];
  scopes: string[];
};

export type AuthUser = {
  sub: string;
  email: string;
  roles: UserRole[];
  scopes: string[];
};
