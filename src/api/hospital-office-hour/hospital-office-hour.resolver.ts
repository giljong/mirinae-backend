import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import { UpdateHospitalOfficeHourArgs } from './dto/args';
import { HospitalOfficeHourService } from './hospital-office-hour.service';

@Resolver()
export class HospitalOfficeHourResolver {
  constructor(
    private readonly hospitalOfficeHourService: HospitalOfficeHourService,
  ) {}

  @Mutation(() => Boolean, { description: '병원 진료 시간 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalOfficeHour(
    @Args() data: UpdateHospitalOfficeHourArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 진료 시간 수정 (관리자)';
    return this.hospitalOfficeHourService.updateHospitalOfficeHour(data);
  }
}
