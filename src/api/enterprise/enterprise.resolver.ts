import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  EnterpriseAdminAuthGuard,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import {
  EnterpriseAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
} from 'src/models';
import {
  CreateEnterpriseByAdminArgs,
  CreateEnterprisePersonalInfosByAdminArgs,
  DeleteEnterprisePersonalInfoByAdminArgs,
  SeeEnterpriseDetailByAdminArgs,
  SeeEnterprisePersonalInfosArgs,
  SeeEnterprisesArgs,
  UpdateEnterpriseByAdminArgs,
} from './dto/args';
import {
  CreateEnterprisePersonalInfosByAdminOutput,
  SeeEnterpriseDetailByAdminOutput,
  SeeEnterprisePersonalInfosOutput,
  SeeEnterprisesOutput,
} from './dto/output';
import { EnterpriseService } from './enterprise.service';

@Resolver()
export class EnterpriseResolver {
  constructor(private readonly enterpriseService: EnterpriseService) {}

  @Query(() => SeeEnterprisesOutput, {
    description: '기업 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ENTERPRISE)
  seeEnterprisesByAdmin(@Args() data: SeeEnterprisesArgs, @Context() ctx: any) {
    ctx.description = '기업 목록 조회 (관리자)';
    return this.enterpriseService.seeEnterprises(data);
  }

  @Query(() => SeeEnterprisesOutput, {
    description: '기업 목록 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeEnterprisesByHospitalAdmin(
    @Args() data: SeeEnterprisesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 목록 조회 (병원 관리자)';
    return this.enterpriseService.seeEnterprises(data);
  }

  @Query(() => SeeEnterpriseDetailByAdminOutput, {
    description: '기업 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ENTERPRISE)
  seeEnterpriseDetailByAdmin(
    @Args() data: SeeEnterpriseDetailByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 상세 조회 (관리자)';
    return this.enterpriseService.seeEnterpriseDetailByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  createEnterpriseByAdmin(
    @Args() data: CreateEnterpriseByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 생성 (관리자)';
    return this.enterpriseService.createEnterpriseByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '기업 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  updateEnterpriseByAdmin(
    @Args() data: UpdateEnterpriseByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 수정 (관리자)';
    return this.enterpriseService.updateEnterpriseByAdmin(data);
  }

  @Mutation(() => [CreateEnterprisePersonalInfosByAdminOutput], {
    description: '기업 사용자 정보 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ENTERPRISE)
  createEnterprisePersonalInfosByAdmin(
    @Args() data: CreateEnterprisePersonalInfosByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 사용자 정보 생성 (관리자)';
    return this.enterpriseService.createEnterprisePersonalInfosByAdmin(data);
  }

  @Query(() => SeeEnterprisePersonalInfosOutput, {
    description: '기업 사용자 정보 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ENTERPRISE)
  seeEnterprisePersonalInfosByAdmin(
    @Args() data: SeeEnterprisePersonalInfosArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 사용자 정보 목록 조회 (관리자)';
    return this.enterpriseService.seeEnterprisePersonalInfos(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Query(() => SeeEnterprisePersonalInfosOutput, {
    description: '기업 사용자 정보 목록 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeEnterprisePersonalInfosByEnterpriseAdmin(
    @Args() data: SeeEnterprisePersonalInfosArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '기업 사용자 정보 목록 조회 (기업 관리자)';
    return this.enterpriseService.seeEnterprisePersonalInfos(
      data,
      enterpriseAdmin.id,
      enterpriseAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '오기입된 기업사용자 제거 - (관리자)',
  })
  deleteEnterprisePersonalInfoByAdmin(
    @Args() data: DeleteEnterprisePersonalInfoByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '오기입된 기업사용자 제거 - (관리자)';
    return this.enterpriseService.deleteEnterprisePersonalInfoByAdmin(data);
  }
}
