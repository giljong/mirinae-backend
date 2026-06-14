import { UseGuards } from '@nestjs/common';
import { Context, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  EnterpriseAdminAuthGuard,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { EnterpriseAdmin, HospitalAdmin, Role } from 'src/models';
import { SeeDashboardOutput, SeeHospitalDashboardOutput } from './dto/output';
import { StatsService } from './stats.service';

@Resolver()
export class StatsResolver {
  constructor(private readonly statsService: StatsService) {}

  // 대시보드 데이터 조회 (관리자)
  @Query(() => SeeDashboardOutput, {
    description: '대시보드 데이터 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeDashboard(@Context() ctx: any) {
    ctx.description = '대시보드 데이터 조회 (관리자)';
    return this.statsService.seeDashboard();
  }

  // 병원 대시보드 데이터 조회 (병원 관리자)
  @Query(() => SeeHospitalDashboardOutput, {
    description: '대시보드 데이터 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeHospitalDashboard(
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '대시보드 데이터 조회 (병원 관리자)';
    return this.statsService.seeHospitalDashboard(
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  // 기업 대시보드 데이터 조회 (기업 관리자)
  @Query(() => SeeHospitalDashboardOutput, {
    description: '대시보드 데이터 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeEnterpriseDashboard(
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '대시보드 데이터 조회 (기업 관리자)';
    return this.statsService.seeHospitalDashboard(
      enterpriseAdmin.id,
      enterpriseAdmin.role,
    );
  }
}
