import { Inject, UseGuards } from '@nestjs/common';
import { Args, Context, Int, Mutation, Query, Resolver } from '@nestjs/graphql';
import { PubSub } from 'graphql-subscriptions';
import {
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import { PlatformAdminRoles, Role, User } from 'src/models';
import {
  RequestRefundGifticonByUserArgs,
  SeeGifticonByUserArgs,
  SeeGifticonsByUserArgs,
  SeeRequestRefundGifticonsByAdminArgs,
  TreatRequestRefundGifticonByAdminArgs,
} from './dto/args';
import {
  SeeGiftconByUserOutput,
  SeeGiftconsByUserOutput,
  SeeRequestRefundGiftconsByAdminOutput,
} from './dto/output';
import { GifticonService } from './gifticon.service';

@Resolver()
export class GifticonResolver {
  constructor(
    private readonly gifticonService: GifticonService,
    @Inject('PUB_SUB') private readonly pubSub: PubSub,
  ) {}

  @Query(() => SeeGiftconsByUserOutput, {
    description: '기프티콘 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard)
  seeGifticonsByUser(
    @Args() data: SeeGifticonsByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '기프티콘 목록 조회 (회원)';
    return this.gifticonService.seeGifticonsByUser(data, user.id);
  }

  @Query(() => SeeGiftconByUserOutput, {
    description: '기프티콘 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard)
  seeGifticonByUser(
    @Args() data: SeeGifticonByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '기프티콘 상세 조회 (회원)';
    return this.gifticonService.seeGifticonByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '기프티콘 환불 요청 (회원)',
  })
  @UseGuards(UserAuthGuard)
  async requestRefundGifticonByUser(
    @Args() data: RequestRefundGifticonByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '기프티콘 환불 요청 (회원)';
    await this.gifticonService.requestRefundGifticonByUser(data, user.id);

    this.gifticonService
      .seeRefundWaitCount()
      .then((count) => this.pubSub.publish('seeRefundWaitCountSub', count));

    return true;
  }

  @Query(() => SeeRequestRefundGiftconsByAdminOutput, {
    description: '기프티콘 환불 요청 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT_ORDER)
  seeRequestRefundGifticonsByAdmin(
    @Args() data: SeeRequestRefundGifticonsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기프티콘 환불 요청 목록 조회 (관리자)';
    return this.gifticonService.seeRequestRefundGifticonsByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '기프티콘 환불 요청 처리 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT_ORDER)
  async treatRequestRefundGifticonByAdmin(
    @Args() data: TreatRequestRefundGifticonByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '기프티콘 환불 요청 처리 (관리자)';
    await this.gifticonService.treatRequestRefundGifticonByAdmin(data);

    this.gifticonService
      .seeRefundWaitCount()
      .then((count) => this.pubSub.publish('seeRefundWaitCountSub', count));

    return true;
  }

  @Query(() => Int, {
    description: '환불 요청 대기 개수 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeRefundWaitCount(@Context() ctx: any) {
    ctx.description = '환불 요청 대기 개수 조회 (관리자)';
    return this.gifticonService.seeRefundWaitCount();
  }
}
