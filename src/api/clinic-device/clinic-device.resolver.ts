import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { ClinicDevice, PlatformAdminRoles, Role } from 'src/models';
import { ClinicDeviceService } from './clinic-device.service';
import {
  CreateClinicDeviceArgs,
  DeleteClinicDeviceArgs,
  SeeHospitalClinicDevicesArgs,
  UpdateClinicDeviceArgs,
  UpdateHospitalClinicDevicesArgs,
} from './dto/args';
import { SeeHospitalClinicDevicesOutput } from './dto/output';

@Resolver()
export class ClinicDeviceResolver {
  constructor(private readonly clinicDeviceService: ClinicDeviceService) {}

  @Query(() => [ClinicDevice], { description: '의료 장비 목록 조회' })
  seeClinicDevices(@Context() ctx: any) {
    ctx.description = '의료 장비 목록 조회';
    return this.clinicDeviceService.seeClinicDevices();
  }

  @Query(() => [SeeHospitalClinicDevicesOutput], {
    description: '병원별 의료 장비 목록 조회',
  })
  seeHospitalClinicDevices(
    @Args() data: SeeHospitalClinicDevicesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원별 의료 장비 목록 조회';
    return this.clinicDeviceService.seeHospitalClinicDevices(data);
  }

  @Mutation(() => Boolean, {
    description: '의료 장비 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  createClinicDevice(
    @Args() data: CreateClinicDeviceArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '의료 장비 생성 (관리자)';
    return this.clinicDeviceService.createClinicDevice(data);
  }

  @Mutation(() => Boolean, {
    description: '의료 장비 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateClinicDevice(
    @Args() data: UpdateClinicDeviceArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '의료 장비 수정 (관리자)';
    return this.clinicDeviceService.updateClinicDevice(data);
  }

  @Mutation(() => Boolean, {
    description: '의료 장비 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  deleteClinicDevice(
    @Args() data: DeleteClinicDeviceArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '의료 장비 삭제 (관리자)';
    return this.clinicDeviceService.deleteClinicDevice(data);
  }

  @Mutation(() => Boolean, {
    description: '병원별 의료 장비 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalClinicDevices(
    @Args() data: UpdateHospitalClinicDevicesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원별 의료 장비 수정 (관리자)';
    return this.clinicDeviceService.updateHospitalClinicDevices(data);
  }
}
