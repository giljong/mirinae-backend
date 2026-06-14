import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  EnterpriseAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import {
  EnterpriseAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  RedisHospital,
  Role,
} from 'src/models';
import {
  CreateHospitalByAdminArgs,
  SeeEnterpriseHospitalsArgs,
  SeeHospitalFeeChangeLogsByAdminArgs,
  SeeHospitalInfoArgs,
  SeeHospitalNamesArgs,
  SeeHospitalsByAdminArgs,
  SeeHospitalsOnMapArgs,
  UpdateHospitalInfoByAdminArgs,
} from './dto/args';
import {
  SeeEnterpriseHospitalsOutput,
  SeeHospitalFeeChangeLogsByAdminOutput,
  SeeHospitalInfoByAdminOutput,
  SeeHospitalInfoOutput,
  SeeHospitalNamesOutput,
  SeeHospitalsByAdminOutput,
} from './dto/output';
import { HospitalService } from './hospital.service';

@Resolver()
export class HospitalResolver {
  constructor(private readonly hospitalService: HospitalService) {}

  @Query(() => [RedisHospital], { description: '지도에서 병원 목록 조회' })
  seeHospitalsOnMap(@Args() data: SeeHospitalsOnMapArgs, @Context() ctx: any) {
    ctx.description = '지도에서 병원 목록 조회';
    return this.hospitalService.seeHospitalsOnMap(data);
  }

  @Query(() => SeeHospitalsByAdminOutput, {
    description: '병원 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_HOSPITAL)
  seeHospitalsByAdmin(
    @Args() data: SeeHospitalsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 목록 조회 (관리자)';
    return this.hospitalService.seeHospitalsByAdmin(data);
  }

  @Query(() => SeeHospitalInfoOutput, { description: '병원별 정보 조회' })
  seeHospitalInfo(@Args() data: SeeHospitalInfoArgs, @Context() ctx: any) {
    ctx.description = '병원별 정보 조회';
    return this.hospitalService.seeHospitalInfo(data, null);
  }

  @Query(() => SeeHospitalInfoByAdminOutput, {
    description: '병원별 정보 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_HOSPITAL)
  seeHospitalInfoByAdmin(
    @Args() data: SeeHospitalInfoArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원별 정보 조회 (관리자)';
    return this.hospitalService.seeHospitalInfo(data, platformAdmin.role);
  }

  @Mutation(() => Boolean, { description: '병원 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  createHospitalByAdmin(
    @Args() data: CreateHospitalByAdminArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 생성 (관리자)';
    return this.hospitalService.createHospitalByAdmin(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, { description: '병원 정보 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalInfoByAdmin(
    @Args() data: UpdateHospitalInfoByAdminArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 정보 수정 (관리자)';
    return this.hospitalService.updateHospitalInfoByAdmin(
      data,
      platformAdmin.id,
    );
  }

  @Query(() => SeeEnterpriseHospitalsOutput, {
    description: '특정 기업별 병원 목록 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeEnterpriseHospitalsByEnterpriseAdmin(
    @Args() data: SeeEnterpriseHospitalsArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '특정 기업별 병원 목록 조회 (기업 관리자)';
    return this.hospitalService.seeEnterpriseHospitals(
      data,
      enterpriseAdmin.id,
    );
  }

  @Query(() => SeeHospitalNamesOutput, {
    description: '병원명 목록 검색',
  })
  seeHospitalNames(@Args() data: SeeHospitalNamesArgs, @Context() ctx: any) {
    ctx.description = '병원명 목록 검색';
    return this.hospitalService.seeHospitalNames(data);
  }

  @Query(() => SeeHospitalFeeChangeLogsByAdminOutput, {
    description: '병원 수수료 변경 이력 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_HOSPITAL)
  seeHospitalFeeChangeLogsByAdmin(
    @Args() data: SeeHospitalFeeChangeLogsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 수수료 변경 이력 조회 (관리자)';
    return this.hospitalService.seeHospitalFeeChangeLogsByAdmin(data);
  }
}
