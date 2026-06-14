import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  CurrentUser,
  Roles,
  UserAuthGuard,
  RolesGuard,
} from 'src/common';
import { PlatformAdmin, PlatformAdminRoles, Role, User } from 'src/models';
import {
  CreateInquiryByUserArgs,
  DeleteUserInquiryArgs,
  ReplyInquiryByAdminArgs,
  SeeAllInquiriesByAdminArgs,
  SeeMyInquiriesArgs,
  SeeMyInquiryDetailArgs,
  SeeUserInquiriesByAdminArgs,
  UpdateUserInquiryArgs,
} from './dto/args';
import {
  SeeUserInquiriesByAdminOutput,
  SeeMyInquiriesOutput,
  SeeAllInquiriesByAdminOutput,
  SeeMyInquiryDetailOutput,
} from './dto/output';
import { UserInquiryService } from './user-inquiry.service';

@Resolver()
export class UserInquiryResolver {
  constructor(
    private readonly userInquiryService: UserInquiryService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => Int, {
    description: '문의 미답변 개수 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeCountNotReplyInquiry(@Context() ctx: any) {
    ctx.description = '문의 미답변 개수 조회 (관리자)';
    return this.userInquiryService.seeCountNotReplyInquiry();
  }

  @Mutation(() => Boolean, {
    description: '문의 생성 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async createInquiryByUser(
    @Args() data: CreateInquiryByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '문의 생성 (회원)';

    const createInquiryByUser =
      await this.userInquiryService.createInquiryByUser(data, user.id);

    this.userInquiryService
      .seeCountNotReplyInquiry()
      .then((count) =>
        this.pubSub.publish('seeCountNotReplyUserInquirySub', count),
      );

    return createInquiryByUser;
  }

  @Mutation(() => Boolean, {
    description: '문의 답변 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_INQUIRY)
  async replyInquiryByAdmin(
    @Args() data: ReplyInquiryByAdminArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '문의 답변 (관리자)';
    await this.userInquiryService.replyInquiryByAdmin(data, platformAdmin.id);

    this.userInquiryService
      .seeCountNotReplyInquiry()
      .then((count) =>
        this.pubSub.publish('seeCountNotReplyUserInquirySub', count),
      );

    return true;
  }

  @Query(() => SeeMyInquiriesOutput, {
    description: '내 문의 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeMyInquiries(
    @Args() data: SeeMyInquiriesArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '내 문의 목록 조회 (회원)';
    return this.userInquiryService.seeMyInquiries(data, user.id);
  }

  @Query(() => SeeAllInquiriesByAdminOutput, {
    description: '전체 문의 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_INQUIRY)
  seeAllInquiriesByAdmin(
    @Args() data: SeeAllInquiriesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '전체 문의 목록 조회 (관리자)';
    return this.userInquiryService.seeAllInquiriesByAdmin(data);
  }

  @Query(() => SeeUserInquiriesByAdminOutput, {
    description: '회원 문의 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_USER)
  seeUserInquiriesByAdmin(
    @Args() data: SeeUserInquiriesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '회원 문의 목록 조회 (관리자)';
    return this.userInquiryService.seeUserInquiriesByAdmin(data);
  }

  @Query(() => SeeMyInquiryDetailOutput, {
    description: '내 문의 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeMyInquiryDetail(
    @Args() data: SeeMyInquiryDetailArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '내 문의 상세 조회 (회원)';
    return this.userInquiryService.seeMyInquiryDetail(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '문의 수정 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async updateUserInquiry(
    @Args() data: UpdateUserInquiryArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '문의 수정 (회원)';
    return this.userInquiryService.updateUserInquiry(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '문의 삭제 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  async deleteUserInquiry(
    @Args() data: DeleteUserInquiryArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '문의 삭제 (회원)';
    return this.userInquiryService.deleteUserInquiry(data, user.id);
  }
}
