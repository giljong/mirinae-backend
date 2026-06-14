import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  CurrentUser,
  Roles,
  UserAuthGuard,
  RolesGuard,
  HospitalAdminAuthGuard,
} from 'src/common';
import { PlatformAdminRoles, Role, User } from 'src/models';
import { CounselService } from '../counsel/counsel.service';
import { UserInquiryService } from '../user-inquiry/user-inquiry.service';
import {
  CancelUserWithdrawalByAdminArgs,
  CreateAccessTokenByUserArgs,
  CreateUserArgs,
  DeleteUserByUserArgs,
  DeleteUserEnterpriseCodeByPlatformAdminArgs,
  FindUserEmailArgs,
  FindUserPasswordArgs,
  SeeUserDetailByAdminArgs,
  SeeUsersByAdminArgs,
  SeeUsersStatsByPlatformAdminArgs,
  TransferReserverCounselArgs,
  UpdatePasswordByUserArgs,
  UpdateUserAddressByAdminArgs,
  UpdateUserInfoByUserArgs,
} from './dto/args';
import {
  CreateUserOutput,
  SeeMyInfoByUserOutput,
  SeeUserDetailByAdminOutput,
  SeeUsersByAdminOutput,
  SeeUsersStatsByPlatformAdminOutput,
} from './dto/output';
import { UserService } from './user.service';

@Resolver()
export class UserResolver {
  constructor(
    private readonly userService: UserService,
    private readonly counselService: CounselService,
    private readonly userInquiryService: UserInquiryService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => String, { description: '회원 토큰 생성' })
  createAccessTokenByUser(
    @Args() data: CreateAccessTokenByUserArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 토큰 생성';
    return this.userService.createAccessTokenByUser(data);
  }

  @Mutation(() => CreateUserOutput, {
    description: '회원 생성',
  })
  createUser(@Args() data: CreateUserArgs, @Context() ctx: any) {
    ctx.description = '회원 생성';
    return this.userService.createUser(data);
  }

  @Mutation(() => Boolean, {
    description: '추가 예약자 상담 연결',
  })
  transferReserverCounsel(
    @Args() data: TransferReserverCounselArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '추가 예약자 상담 연결';
    return this.userService.transferReserverCounsel(data);
  }

  @Query(() => String, {
    description: '아이디(이메일) 찾기',
  })
  findUserEmail(@Args() data: FindUserEmailArgs, @Context() ctx: any) {
    ctx.description = '아이디(이메일) 찾기';
    return this.userService.findUserEmail(data);
  }

  @Mutation(() => Boolean, {
    description: '비밀번호 찾기',
  })
  findUserPassword(@Args() data: FindUserPasswordArgs, @Context() ctx: any) {
    ctx.description = '비밀번호 찾기';
    return this.userService.findUserPassword(data);
  }

  @Mutation(() => Boolean, {
    description: '비밀번호 변경 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  updatePasswordByUser(
    @Args() data: UpdatePasswordByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '비밀번호 변경 (회원)';
    return this.userService.updatePasswordByUser(
      data,
      user.id,
      user.password,
      user.kind,
    );
  }

  @Mutation(() => Boolean, {
    description: '회원탈퇴 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async deleteUserByUser(
    @Args() data: DeleteUserByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '회원탈퇴 (회원)';
    await this.userService.deleteUserByUser(data, user.id);

    this.counselService.seeCountWaitCounsel().then((count) => {
      this.pubSub.publish('seeCountWaitCounselSub', count);
    });

    this.userInquiryService.seeCountNotReplyInquiry().then((count) => {
      this.pubSub.publish('seeCountNotReplyUserInquirySub', count);
    });

    return true;
  }

  @Mutation(() => Boolean, {
    description: '탈퇴 철회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_USER)
  cancelUserWithdrawalByAdmin(
    @Args() data: CancelUserWithdrawalByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '탈퇴 철회 (관리자)';
    return this.userService.cancelUserWithdrawalByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '회원 기업 추천코드 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_USER)
  deleteUserEnterpriseCodeByPlatformAdmin(
    @Args() data: DeleteUserEnterpriseCodeByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 기업 추천코드 삭제 (관리자)';
    return this.userService.deleteUserEnterpriseCodeByPlatformAdmin(data);
  }

  @Query(() => SeeMyInfoByUserOutput, { description: '내 정보 보기 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async seeMyInfoByUser(@CurrentUser() user: User, @Context() ctx: any) {
    ctx.description = '내 정보 보기 (회원)';
    return this.userService.seeMyInfoByUser(user.id);
  }

  @Query(() => SeeUsersByAdminOutput, {
    description: '회원 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_USER)
  seeUsersByAdmin(@Args() data: SeeUsersByAdminArgs, @Context() ctx: any) {
    ctx.description = '회원 목록 조회 (관리자)';
    return this.userService.seeUsersByAdmin(data);
  }

  @Query(() => SeeUserDetailByAdminOutput, {
    description: '회원 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_USER)
  seeUserDetailByAdmin(
    @Args() data: SeeUserDetailByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 상세 조회 (관리자)';
    return this.userService.seeUserDetailByAdmin(data);
  }

  @Query(() => SeeUserDetailByAdminOutput, {
    description: '회원 상세 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeUserDetailByHospitalAdmin(
    @Args() data: SeeUserDetailByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 상세 조회 (병원 관리자)';
    return this.userService.seeUserDetailByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '회원 정보 수정 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  updateUserInfoByUser(
    @Args() data: UpdateUserInfoByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 정보 수정 (회원)';
    return this.userService.updateUserInfoByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '회원 정보 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_USER)
  updateUserAddressByAdmin(
    @Args() data: UpdateUserAddressByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 정보 수정 (관리자)';
    return this.userService.updateUserAddressByAdmin(data);
  }

  @Query(() => SeeUsersStatsByPlatformAdminOutput, {
    description: '회원들에 대한 지표 - (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_USER)
  seeUsersStatsByPlatformAdmin(
    @Args() data: SeeUsersStatsByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원들에 대한 지표 - (관리자)';
    return this.userService.seeUsersStatsByPlatformAdmin(data);
  }
}
