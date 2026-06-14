import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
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
import { CounselService } from '../counsel/counsel.service';
import { CounselStatusService } from './counsel-status.service';
import {
  CreateCounselStatusArgs,
  UpdateCounselStatusContentArgs,
} from './dto/args';

@Resolver()
export class CounselStatusResolver {
  constructor(
    private readonly counselStatusService: CounselStatusService,
    private readonly counselService: CounselService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Mutation(() => Boolean, { description: '상담 현황 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  async createCounselStatusByAdmin(
    @Args() data: CreateCounselStatusArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 현황 생성 (관리자)';
    const hospitalId = await this.counselStatusService.createCounselStatus(
      data,
      platformAdmin.role,
      platformAdmin.id,
    );

    this.counselService
      .seeCountWaitCounsel()
      .then((count) => this.pubSub.publish('seeCountWaitCounselSub', count));

    if (hospitalId) {
      this.counselService
        .seeCountTransferCompleteCounsel(hospitalId)
        .then((count) =>
          this.pubSub.publish(
            `seeCountTransferCompleteCounselSubBy${hospitalId}`,
            count,
          ),
        );
    }

    return true;
  }

  @Mutation(() => Boolean, { description: '상담 현황 생성 (병원관리자)' })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  async createCounselStatusByHospitalAdmin(
    @Args() data: CreateCounselStatusArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 현황 생성 (병원관리자)';
    const hospitalId = await this.counselStatusService.createCounselStatus(
      data,
      hospitalAdmin.role,
      hospitalAdmin.id,
    );

    this.counselService
      .seeCountWaitCounsel()
      .then((count) => this.pubSub.publish('seeCountWaitCounselSub', count));

    if (hospitalId) {
      this.counselService
        .seeCountTransferCompleteCounsel(hospitalId)
        .then((count) =>
          this.pubSub.publish(
            `seeCountTransferCompleteCounselSubBy${hospitalId}`,
            count,
          ),
        );
    }

    return true;
  }

  @Mutation(() => Boolean, { description: '상담 현황 상담 내용 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselStatusByPlatformAdmin(
    @Args() data: UpdateCounselStatusContentArgs,
    @CurrentUser() platformADmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 현황 상담 내용 수정 (관리자)';
    return this.counselStatusService.updateCounselStatus(
      data,
      platformADmin.role,
      platformADmin.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '상담 현황 상담 내용 수정 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  updateCounselStatusByHospitalAdmin(
    @Args() data: UpdateCounselStatusContentArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 현황 상담 내용 수정 (병원 관리자)';
    return this.counselStatusService.updateCounselStatus(
      data,
      hospitalAdmin.role,
      hospitalAdmin.id,
    );
  }
}
