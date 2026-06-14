import { UseGuards } from '@nestjs/common';
import { Context, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRole, PlatformAdminRoles, Role } from 'src/models';
import { PlatformAdminRoleService } from './platform-admin-role.service';

@Resolver()
export class PlatformAdminRoleResolver {
  constructor(
    private readonly platformAdminRoleService: PlatformAdminRoleService,
  ) {}

  @Query(() => [PlatformAdminRole], {
    description: '관리자 권한 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ADMIN)
  seePlatformAdminRole(@Context() ctx: any) {
    ctx.description = '관리자 권한 목록 조회 (관리자)';
    return this.platformAdminRoleService.seePlatformAdminRole();
  }
}
