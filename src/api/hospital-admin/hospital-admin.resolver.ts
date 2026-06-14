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
  CreateAccessTokenByHospitalAdminArgs,
  CreateHospitalAdminArgs,
  DeleteHospitalAdminArgs,
  SeeHospitalAdminsByAdminArgs,
  UpdateHospitalAdminArgs,
} from './dto/args';
import { SeeHospitalAdminsByAdminOutput } from './dto/output';
import { HospitalAdminService } from './hospital-admin.service';

@Resolver()
export class HospitalAdminResolver {
  constructor(private readonly hospitalAdminService: HospitalAdminService) {}

  @Query(() => String, { description: '병원 관리자 토큰 생성' })
  createAccessTokenByHospitalAdmin(
    @Args() data: CreateAccessTokenByHospitalAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 관리자 토큰 생성';
    return this.hospitalAdminService.createAccessTokenByHospitalAdmin(data);
  }

  @Mutation(() => Boolean, { description: '병원 관리자 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  createHospitalAdmin(
    @Args() data: CreateHospitalAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 관리자 생성 (관리자)';
    return this.hospitalAdminService.createHospitalAdmin(data);
  }

  @Mutation(() => Boolean, { description: '병원 관리자 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  updateHospitalAdmin(
    @Args() data: UpdateHospitalAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 관리자 수정 (관리자)';
    return this.hospitalAdminService.updateHospitalAdmin(data);
  }

  @Mutation(() => Boolean, { description: '병원 관리자 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  deleteHospitalAdmin(
    @Args() data: DeleteHospitalAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 관리자 삭제 (관리자)';
    return this.hospitalAdminService.deleteHospitalAdmin(data);
  }

  @Query(() => SeeHospitalAdminsByAdminOutput, {
    description: '병원 관리자 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ADMIN)
  seeHospitalAdminsByAdmin(
    @Args() data: SeeHospitalAdminsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 관리자 목록 조회 (관리자)';
    return this.hospitalAdminService.seeHospitalAdminsByAdmin(data);
  }
}
