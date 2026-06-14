import { registerEnumType } from '@nestjs/graphql';

export enum Role {
  PLATFORM_ADMIN = 'PLATFORM_ADMIN',
  USER = 'USER',
  HOSPITAL_ADMIN = 'HOSPITAL_ADMIN',
  ENTERPRISE_ADMIN = 'ENTERPRISE_ADMIN',
}

registerEnumType(Role, {
  name: 'Role',
  description: '역할',
});
