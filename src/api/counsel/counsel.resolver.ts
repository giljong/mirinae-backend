import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  CurrentUser,
  EnterpriseAdminAuthGuard,
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import {
  EnterpriseAdmin,
  HospitalAdmin,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
  User,
} from 'src/models';
import { CounselService } from './counsel.service';
import {
  CancelCounselByUserArgs,
  CreateCounseByPlatformAdminlArgs,
  CreateSelectCounselArgs,
  CreateSimpleCounselArgs,
  DeleteCounselByAdminArgs,
  ResendAlarmTalkArgs,
  SeeCounselDetailArgs,
  SeeCounselDetailByUserArgs,
  SeeCounselsArgs,
  SeeCounselsByUserArgs,
  SeeCurrentPackagesArgs,
  ToggleCounselIsNationalArgs,
  UpdateCounselAddressByAdminArgs,
  UpdateCounselCheckupCompleteArgs,
  UpdateCounselDesiredDateByPlatformAdminArgs,
  UpdateCounselFixedReservationDateArgs,
  UpdateCounselPackageByAdminArgs,
  UpdateCounselPaymentTypeArgs,
} from './dto/args';
import {
  SeeCounselDetailOutput,
  SeeCounselsOutput,
  SeeCounselsByUserOutput,
  SeeCounselDetailByUserOutput,
  SeeCounselPackageByUserOutput,
  SeeCurrentPackagesOutput,
} from './dto/output';

@Resolver()
export class CounselResolver {
  constructor(
    private readonly counselService: CounselService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => Int, {
    description: '상담 대기 개수 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeCountWaitCounsel(@Context() ctx: any) {
    ctx.description = '상담 대기 개수 조회 (관리자)';
    return this.counselService.seeCountWaitCounsel();
  }

  @Query(() => Int, {
    description: '상담 병원 전달 완료 대기 개수 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  async seeCountTransferCompleteCounsel(
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 병원 전달 완료 대기 개수 조회 (병원 관리자)';
    return this.counselService.seeCountTransferCompleteCounsel(
      hospitalAdmin.hospital.id,
    );
  }

  @Query(() => SeeCounselsByUserOutput, {
    description: '예약 확정 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeCounselsByUser(
    @Args() data: SeeCounselsByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '예약 확정 목록 조회 (회원)';
    return this.counselService.seeCounselsByUser(data, user.id);
  }

  @Query(() => SeeCounselsOutput, {
    description: '상담 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_COUNSEL)
  seeCounselsByAdmin(
    @Args() data: SeeCounselsArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 목록 조회 (관리자)';
    return this.counselService.seeCounsels(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Query(() => SeeCounselsOutput, {
    description: '상담 목록 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeCounselsByHospitalAdmin(
    @Args() data: SeeCounselsArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 목록 조회 (병원 관리자)';
    return this.counselService.seeCounsels(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  @Query(() => SeeCounselsOutput, {
    description: '상담 목록 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeCounselsByEnterpriseAdmin(
    @Args() data: SeeCounselsArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 목록 조회 (기업 관리자)';
    return this.counselService.seeCounsels(
      data,
      enterpriseAdmin.id,
      enterpriseAdmin.role,
    );
  }

  @Query(() => SeeCounselDetailByUserOutput, {
    description: '상담 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeCounselDetailByUser(
    @Args() data: SeeCounselDetailByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 상세 조회 (회원)';
    return this.counselService.seeCounselDetailByUser(data, user.id);
  }

  @Query(() => SeeCounselDetailOutput, {
    description: '상담 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_COUNSEL)
  seeCounselDetailByAdmin(
    @Args() data: SeeCounselDetailArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 상세 조회 (관리자)';
    return this.counselService.seeCounselDetail(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Query(() => SeeCounselDetailOutput, {
    description: '상담 상세 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeCounselDetailByHospitalAdmin(
    @Args() data: SeeCounselDetailArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 상세 조회 (병원 관리자)';
    return this.counselService.seeCounselDetail(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }

  @Query(() => SeeCounselDetailOutput, {
    description: '상담 상세 조회 (기업 관리자)',
  })
  @UseGuards(EnterpriseAdminAuthGuard, RolesGuard)
  @Roles(Role.ENTERPRISE_ADMIN)
  seeCounselDetailByEnterpriseAdmin(
    @Args() data: SeeCounselDetailArgs,
    @CurrentUser() enterpriseAdmin: EnterpriseAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 상세 조회 (기업 관리자)';
    return this.counselService.seeCounselDetail(
      data,
      enterpriseAdmin.id,
      enterpriseAdmin.role,
    );
  }

  @Mutation(() => Boolean, { description: '선택 상담 신청 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async createSelectCounsel(
    @Args() data: CreateSelectCounselArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선택 상담 신청 (회원)';
    await this.counselService.createSelectCounsel(data, user.id);

    this.counselService
      .seeCountWaitCounsel()
      .then((count) => this.pubSub.publish('seeCountWaitCounselSub', count));

    return true;
  }

  @Mutation(() => Boolean, { description: '간편 상담 신청 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async createSimpleCounsel(
    @Args() data: CreateSimpleCounselArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '간편 상담 신청 (회원)';
    await this.counselService.createSimpleCounsel(data, user.id);

    this.counselService
      .seeCountWaitCounsel()
      .then((count) => this.pubSub.publish('seeCountWaitCounselSub', count));

    return true;
  }

  @Mutation(() => Boolean, { description: '상담 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  createCounselByPlatformAdmin(
    @Args() data: CreateCounseByPlatformAdminlArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 생성 (관리자)';
    return this.counselService.createCounselByPlatformAdmin(
      data,
      platformAdmin.id,
    );
  }

  @Mutation(() => Boolean, { description: '상담들 검진완료 처리 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselCheckupComplete(
    @Args() data: UpdateCounselCheckupCompleteArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담들 검진완료 처리 (관리자)';
    return this.counselService.updateCounselCheckupComplete(
      data,
      platformAdmin.id,
    );
  }

  @Mutation(() => Boolean, { description: '상담 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  deleteCounselByAdmin(
    @Args() data: DeleteCounselByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 삭제 (관리자)';
    return this.counselService.deleteCounselByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '상담 주소 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselAddressByAdmin(
    @Args() data: UpdateCounselAddressByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 주소 수정 (관리자)';
    return this.counselService.updateCounselAddressByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '상담 패키지 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselPackageByAdmin(
    @Args() data: UpdateCounselPackageByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 패키지 수정 (관리자)';
    return this.counselService.updateCounselPackageByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '상담 패키지 수정 (병원 관리자)' })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  updateCounselPackageByHospitalAdmin(
    @Args() data: UpdateCounselPackageByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 패키지 수정 (병원 관리자)';
    return this.counselService.updateCounselPackageByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '상담 예약 확정일 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselFixedReservationDateByAdmin(
    @Args() data: UpdateCounselFixedReservationDateArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 예약 확정일 수정 (관리자)';
    return this.counselService.updateCounselFixedReservationDate(
      data,
      Role.PLATFORM_ADMIN,
    );
  }

  @Mutation(() => Boolean, {
    description: '상담 예약 확정일 수정 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  updateCounselFixedReservationDateByHospitalAdmin(
    @Args() data: UpdateCounselFixedReservationDateArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 예약 확정일 수정 (병원 관리자)';
    return this.counselService.updateCounselFixedReservationDate(
      data,
      Role.HOSPITAL_ADMIN,
    );
  }

  @Mutation(() => Boolean, { description: '상담 예약 희망일 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  updateCounselDesiredDateByPlatformAdmin(
    @Args() data: UpdateCounselDesiredDateByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 예약 희망일 수정 (관리자)';
    return this.counselService.updateCounselDesiredDateByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '알림톡 재발송 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  resendAlarmTalk(@Args() data: ResendAlarmTalkArgs, @Context() ctx: any) {
    ctx.description = '알림톡 재발송 (관리자)';
    return this.counselService.resendAlarmTalk(data);
  }

  @Mutation(() => Boolean, { description: '상담 국가검진 여부 토글 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_COUNSEL)
  toggleCounselIsNational(
    @Args() data: ToggleCounselIsNationalArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 국가검진 여부 토글 (관리자)';
    return this.counselService.toggleCounselIsNational(data);
  }

  @Query(() => SeeCounselPackageByUserOutput, {
    description: '상담 패키지 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeCounselPackageByUser(
    @Args() data: SeeCounselDetailByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 패키지 조회 (회원)';
    return this.counselService.seeCounselPackageByUser(data, user.id);
  }

  @Query(() => SeeCurrentPackagesOutput, { description: '최근 예약 내역 조회' })
  seeCurrentPackages(
    @Args() data: SeeCurrentPackagesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '최근 예약 내역 조회';
    return this.counselService.seeCurrentPackages(data);
  }

  @Mutation(() => Boolean, { description: '상담 전 예약내역 취소 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  cancelCounselByUser(
    @Args() data: CancelCounselByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 전 예약내역 취소 (회원)';
    return this.counselService.cancelCounselByUser(data, user.id);
  }
  @Mutation(() => Boolean, {
    description: '상담 결제방식 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_COUNSEL)
  updateCounselPaymentTypeByAdmin(
    @Args() data: UpdateCounselPaymentTypeArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 결제방식 수정 (관리자)';
    return this.counselService.updateCounselPaymentType(
      data,
      platformAdmin.id,
      platformAdmin.role,
    );
  }

  @Mutation(() => Boolean, {
    description: '상담 결제방식 수정 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  updateCounselPaymentTypeByHospitalAdmin(
    @Args() data: UpdateCounselPaymentTypeArgs,
    @CurrentUser() hospitalAdmin: HospitalAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '상담 결제방식 수정 (병원 관리자)';
    return this.counselService.updateCounselPaymentType(
      data,
      hospitalAdmin.id,
      hospitalAdmin.role,
    );
  }
}
