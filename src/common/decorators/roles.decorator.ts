import { SetMetadata } from '@nestjs/common';
import { PlatformAdminRoles, Role } from 'src/models';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: (Role | PlatformAdminRoles)[]) =>
  SetMetadata(ROLES_KEY, roles);
