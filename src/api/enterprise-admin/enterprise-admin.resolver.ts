import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  CreateEnterpriseAdminArgs,
  DeleteEnterpriseAdminArgs,
  SeeEnterpriseAdminsByAdminArgs,
  CreateAccessTokenByEnterpriseAdminArgs,
  UpdateEnterpriseAdminArgs,
} from './dto/args';
import { SeeEnterpriseAdminsByAdminOutput } from './dto/output';
import { EnterpriseAdminService } from './enterprise-admin.service';

@Resolver()
export class EnterpriseAdminResolver {
  constructor(
    private readonly enterpriseAdminService: EnterpriseAdminService,
  ) {}

  @Query(() => String, { description: '기업 관리자 토큰 생성' })
  createAccessTokenByEnterpriseAdmin(
    @Args() data: CreateAccessTokenByEnterpriseAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 관리자 토큰 생성';
    return this.enterpriseAdminService.createAccessTokenByEnterpriseAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 관리자 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  createEnterpriseAdmin(
    @Args() data: CreateEnterpriseAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 관리자 생성 (관리자)';
    return this.enterpriseAdminService.createEnterpriseAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 관리자 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  updateEnterpriseAdmin(
    @Args() data: UpdateEnterpriseAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 관리자 수정 (관리자)';
    return this.enterpriseAdminService.updateEnterpriseAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 관리자 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  deleteEnterpriseAdmin(
    @Args() data: DeleteEnterpriseAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 관리자 삭제 (관리자)';
    return this.enterpriseAdminService.deleteEnterpriseAdmin(data);
  }

  @Query(() => SeeEnterpriseAdminsByAdminOutput, {
    description: '기업 관리자 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ADMIN)
  seeEnterpriseAdminsByAdmin(
    @Args() data: SeeEnterpriseAdminsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 관리자 목록 조회 (관리자)';
    return this.enterpriseAdminService.seeEnterpriseAdminsByAdmin(data);
  }
}
