import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  CreateEnterpriseCodeByAdminArgs,
  CreateEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
  DeleteEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
} from './dto/args';
import { EnterpriseCodeService } from './enterprise-code.service';

@Resolver()
export class EnterpriseCodeResolver {
  constructor(private readonly enterpriseCodeService: EnterpriseCodeService) {}

  @Mutation(() => Boolean, { description: '기업 추천 코드 발급 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  createEnterpriseCodeByAdmin(
    @Args() data: CreateEnterpriseCodeByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 추천 코드 발급 (관리자)';
    return this.enterpriseCodeService.createEnterpriseCodeByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 추천 코드 일괄 발급 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  createEnterpriseCodeOfEnterpriseByPlatformAdmin(
    @Args() data: CreateEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 추천 코드 일괄 발급 (관리자)';
    return this.enterpriseCodeService.createEnterpriseCodeOfEnterpriseByPlatformAdmin(
      data,
    );
  }

  @Mutation(() => Boolean, { description: '기업 추천 코드 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  deleteEnterpriseCodeOfEnterpriseByPlatformAdmin(
    @Args() data: DeleteEnterpriseCodeOfEnterpriseByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 추천 코드 삭제 (관리자)';
    return this.enterpriseCodeService.deleteEnterpriseCodeOfEnterpriseByPlatformAdmin(
      data,
    );
  }
}
