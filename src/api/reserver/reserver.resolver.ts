import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  RolesGuard,
  PlatformAdminRolesGuard,
  Roles,
  CurrentUser,
  UserAuthGuard,
} from 'src/common';
import {
  PlatformAdmin,
  PlatformAdminRoles,
  Reserver,
  Role,
  User,
} from 'src/models';
import {
  CreateReserverByPlatformAdminArgs,
  CreateReserverByUserArgs,
  SeeReserversByPlatformAdminArgs,
  SeeReserversByUserArgs,
  DeleteReserverByUserArgs,
  UpdateReserverByUserArgs,
  DeleteReserverByPlatformAdminArgs,
  UpdateReserverByPlatformAdminArgs,
  SeeReserverDetailByUserArgs,
  transferPrivacyBizmsgArgs,
  seePrivacyBizmsgTtlCheckArgs,
  UpdateReserverIsAgreeArgs,
} from './dto/args';

import {
  SeeReserversByPlatformAdminOutput,
  SeeReserversByUserOutput,
} from './dto/output';
import { ReserverService } from './reserver.service';

@Resolver()
export class ReserverResolver {
  constructor(private readonly reserverService: ReserverService) {}

  @Query(() => SeeReserversByPlatformAdminOutput, {
    description: '추가 예약자 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_RESERVER)
  seeReserversByPlatformAdmin(
    @Args() data: SeeReserversByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 목록 조회 (관리자)';
    return this.reserverService.seeReserversByPlatformAdmin(data);
  }

  @Query(() => SeeReserversByUserOutput, {
    description: '추가 예약자 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeReserversByUser(
    @Args() data: SeeReserversByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 목록 조회 (회원)';

    return this.reserverService.seeReserversByUser(data, user.id);
  }

  @Query(() => Reserver, {
    description: '추가 예약자 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeReserverDetailByUser(
    @Args() data: SeeReserverDetailByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 상세 조회 (회원)';
    return this.reserverService.seeReserverDetailByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 생성 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  createReserverByUser(
    @Args() data: CreateReserverByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 생성 (회원)';
    return this.reserverService.createReserverByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 목록 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_RESERVER)
  createReserverByPlatformAdmin(
    @Args() data: CreateReserverByPlatformAdminArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 목록 생성 (관리자)';
    return this.reserverService.createReserverByPlatformAdmin(
      data,
      platformAdmin.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_RESERVER)
  deleteReserverByPlatformAdmin(
    @Context() ctx: any,
    @Args() data: DeleteReserverByPlatformAdminArgs,
  ) {
    ctx.description = '추가 예약자 삭제 (관리자)';
    return this.reserverService.deleteReserverByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 삭제 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  deleteReserverByUser(
    @Args() data: DeleteReserverByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 삭제 (회원)';
    return this.reserverService.deleteReserverByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 수정 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  updateReserverByUser(
    @Args() data: UpdateReserverByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 수정 (회원)';
    return this.reserverService.updateReserverByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 목록 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_RESERVER)
  updateReserverByPlatformAdmin(
    @Args() data: UpdateReserverByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 목록 삭제 (관리자)';
    return this.reserverService.updateReserverByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '비회원 개인정보 이용동의 알림톡 발송 - (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_RESERVER)
  transferPrivacyBizmsg(
    @Args() data: transferPrivacyBizmsgArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '비회원 개인정보 이용동의 알림톡 발송 - (관리자)';
    return this.reserverService.transferPrivacyBizmsg(data, platformAdmin.id);
  }

  @Query(() => Boolean, {
    description: '비회원 개인정보 이용동의 알림톡 만기 여부 확인',
  })
  seePrivacyBizmsgTtlCheck(
    @Args() data: seePrivacyBizmsgTtlCheckArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '비회원 개인정보 이용동의 알림톡 만기 여부 확인';
    return this.reserverService.seePrivacyBizmsgTtlCheck(data);
  }

  @Mutation(() => Boolean, {
    description: '비회원 개인정보 이용동의 여부 수정',
  })
  updateReserverIsAgree(
    @Args() data: UpdateReserverIsAgreeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '비회원 개인정보 이용동의 여부 수정';
    return this.reserverService.updateReserverIsAgree(data);
  }
}
