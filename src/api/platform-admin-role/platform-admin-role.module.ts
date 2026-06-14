import { Module } from '@nestjs/common';
import { PrismaService } from 'src/services';
import { PlatformAdminRoleResolver } from './platform-admin-role.resolver';
import { PlatformAdminRoleService } from './platform-admin-role.service';

@Module({
  providers: [
    PlatformAdminRoleResolver,
    PlatformAdminRoleService,
    PrismaService,
  ],
})
export class PlatformAdminRoleModule {}
