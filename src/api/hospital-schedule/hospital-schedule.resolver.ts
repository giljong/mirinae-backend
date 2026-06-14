import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import {
  HospitalAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
} from 'src/models';
import {
  CreateHolidayWorkHospitalArgs,
  CreateHospitalScheduleArgs,
  DeleteHospitalScheduleArgs,
  SeeHospitalScheduleArgs,
  SeeHospitalScheduleByHospitalAdminArgs,
  UpdateHospitalScheduleArgs,
} from './dto/args';
import { SeeHospitalScheduleOutput } from './dto/output';
import { HospitalScheduleService } from './hospital-schedule.service';

@Resolver()
export class HospitalScheduleResolver {
  constructor(
    private readonly hospitalScheduleService: HospitalScheduleService,
  ) {}

  @Query(() => SeeHospitalScheduleOutput, {
    description: '병원 스케쥴(예약 불가일) 조회',
  })
  seeHospitalSchedule(
    @Args() data: SeeHospitalScheduleArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 조회';
    return this.hospitalScheduleService.seeHospitalSchedule(data);
  }

  @Query(() => SeeHospitalScheduleOutput, {
    description: '병원 스케쥴(예약 불가일) 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeHospitalScheduleByHospitalAdmin(
    @Args() data: SeeHospitalScheduleByHospitalAdminArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 조회 (병원 관리자)';
    return this.hospitalScheduleService.seeHospitalScheduleByHospitalAdmin(
      data,
      hospitalAdmin.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  createHospitalScheduleByAdmin(
    @Args() data: CreateHospitalScheduleArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 생성 (관리자)';
    return this.hospitalScheduleService.createHospitalSchedule(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 생성 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  createHospitalScheduleByHospitalAdmin(
    @Args() data: CreateHospitalScheduleArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 생성 (병원 관리자)';
    return this.hospitalScheduleService.createHospitalSchedule(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalScheduleByAdmin(
    @Args() data: UpdateHospitalScheduleArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 수정 (관리자)';
    return this.hospitalScheduleService.updateHospitalSchedule(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 수정 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  updateHospitalScheduleByHospitalAdmin(
    @Args() data: UpdateHospitalScheduleArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 수정 (병원 관리자)';
    return this.hospitalScheduleService.updateHospitalSchedule(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  deleteHospitalScheduleByAdmin(
    @Args() data: DeleteHospitalScheduleArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 삭제 (관리자)';
    return this.hospitalScheduleService.deleteHospitalSchedule(data);
  }

  @Mutation(() => Boolean, {
    description: '병원 스케쥴(예약 불가일) 삭제 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  deleteHospitalScheduleByHospitalAdmin(
    @Args() data: DeleteHospitalScheduleArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 스케쥴(예약 불가일) 삭제 (병원 관리자)';
    return this.hospitalScheduleService.deleteHospitalSchedule(data);
  }

  @Mutation(() => Boolean, {
    description: '병원 공휴일 근무 일자 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  createHolidayWorkHospitalByAdmin(
    @Args() data: CreateHolidayWorkHospitalArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 공휴일 근무 일자 생성 (관리자)';
    return this.hospitalScheduleService.createHolidayWorkHospital(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '병원 공휴일 근무 일자 생성 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  createHolidayWorkHospitalByHospitalAdmin(
    @Args() data: CreateHolidayWorkHospitalArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 공휴일 근무 일자 생성 (병원 관리자)';
    return this.hospitalScheduleService.createHolidayWorkHospital(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }
}
