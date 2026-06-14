import { UseGuards } from '@nestjs/common';
import { Args, Context, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  HospitalAdminAuthGuard,
  Roles,
  RolesGuard,
  EnterpriseAdminAuthGuard,
} from 'src/common';
import {
  EnterpriseAdmin,
  HospitalAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
} from 'src/models';
import { SeeSalesArgs } from './dto/args';
import { SeeSalesOutput } from './dto/output';
import { SalesService } from './sales.service';

@Resolver()
export class SalesResolver {
  constructor(private readonly salesService: SalesService) {}

  @Query(() => SeeSalesOutput, {
    description: '매출 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_SALES)
  seeSalesByAdmin(
    @Args() data: SeeSalesArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '매출 목록 조회 (관리자)';
    return this.salesService.seeSales(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Query(() => SeeSalesOutput, {
    description: '매출 목록 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeSalesByHospitalAdmin(
    @Args() data: SeeSalesArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '매출 목록 조회 (병원 관리자)';
    return this.salesService.seeSales(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  @Query(() => SeeSalesOutput, {
    description: '매출 목록 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeSalesByEnterpriseAdmin(
    @Args() data: SeeSalesArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '매출 목록 조회 (기업 관리자)';
    return this.salesService.seeSales(
      data,
      enterpriseAdmin.id,
      enterpriseAdmin.role,
    );
  }
}
