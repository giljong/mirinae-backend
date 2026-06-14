import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import { CorporationAuthGuard } from 'src/common/guards/corporation-auth.guard';
import { Corporation, PlatformAdminRoles, Role, User } from 'src/models';
import {
  CancelGiftOrderByUserArgs,
  CheckGiftTakerArgs,
  CreateGiftOrderArgs,
  RequestGiftOrderMerchantUidByCorporationArgs,
  RequestGiftOrderMerchantUidByUserArgs,
  SeeGiftOrderArgs,
  SeeGiftOrdersByAdminArgs,
  SeeGiftOrdersByUserArgs,
  SeeGiftSalesByAdminArgs,
} from './dto/args';
import {
  SeeGiftOrderByAdminOutput,
  SeeGiftOrderByUserOutput,
  SeeGiftOrdersByAdminOutput,
  SeeGiftOrdersByUserOutput,
  SeeGiftSalesByAdminOutput,
} from './dto/output';
import { GiftOrderService } from './gift-order.service';

@Resolver()
export class GiftOrderResolver {
  constructor(private readonly giftOrderService: GiftOrderService) {}

  @Query(() => SeeGiftOrdersByAdminOutput, {
    description: '선물하기 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT_ORDER)
  seeGiftOrdersByAdmin(
    @Args() data: SeeGiftOrdersByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 목록 조회 (관리자)';
    return this.giftOrderService.seeGiftOrdersByAdmin(data);
  }

  @Query(() => SeeGiftOrderByAdminOutput, {
    description: '선물하기 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT_ORDER)
  seeGiftOrderByAdmin(@Args() data: SeeGiftOrderArgs, @Context() ctx: any) {
    ctx.description = '선물하기 상세 조회 (관리자)';
    return this.giftOrderService.seeGiftOrderByAdmin(data);
  }

  @Query(() => Boolean, {
    description: '선물 대상 회원 여부 조회',
  })
  @UseGuards(UserAuthGuard)
  checkGiftTaker(
    @Args() data: CheckGiftTakerArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물 대상 회원 여부 조회';
    return this.giftOrderService.checkGiftTaker(data, user.id);
  }

  @Query(() => String, {
    description: '선물하기 merchantUid 요청 (회원)',
  })
  @UseGuards(UserAuthGuard)
  async requestGiftOrderMerchantUidByUser(
    @Args() data: RequestGiftOrderMerchantUidByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 merchantUid 요청 (회원)';
    return this.giftOrderService.requestGiftOrderMerchantUidByUser(
      data,
      user.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '선물하기 (회원)',
  })
  @UseGuards(UserAuthGuard)
  createGiftOrderByUser(
    @Args() data: CreateGiftOrderArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 (회원)';
    return this.giftOrderService.createGiftOrderByUser(data, user.id);
  }

  @Query(() => String, {
    description: '선물하기 merchantUid 요청 (법인)',
  })
  @UseGuards(CorporationAuthGuard)
  async requestGiftOrderMerchantUidByCorporation(
    @Args() data: RequestGiftOrderMerchantUidByCorporationArgs,
    @CurrentUser() corporation: Corporation,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 merchantUid 요청 (법인)';
    return this.giftOrderService.requestGiftOrderMerchantUidByCorporation(
      data,
      corporation.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '선물하기 (법인)',
  })
  @UseGuards(CorporationAuthGuard)
  createGiftOrderByCorporation(
    @Args() data: CreateGiftOrderArgs,
    @CurrentUser() corporation: Corporation,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 (법인)';
    return this.giftOrderService.createGiftOrderByCorporation(
      data,
      corporation.id,
    );
  }

  @Query(() => SeeGiftOrdersByUserOutput, {
    description: '선물하기 내역 조회 (회원)',
  })
  @UseGuards(UserAuthGuard)
  seeGiftOrdersByUser(
    @Args() data: SeeGiftOrdersByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 내역 조회 (회원)';
    return this.giftOrderService.seeGiftOrdersByUser(data, user.id);
  }

  @Query(() => SeeGiftOrderByUserOutput, {
    description: '선물하기 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard)
  seeGiftOrderByUser(
    @Args() data: SeeGiftOrderArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 상세 조회 (회원)';
    return this.giftOrderService.seeGiftOrderByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '선물하기 취소 (회원)',
  })
  @UseGuards(UserAuthGuard)
  cancelGiftOrderByUser(
    @Args() data: CancelGiftOrderByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '선물하기 취소 (회원)';
    return this.giftOrderService.cancelGiftOrderByUser(data, user.id);
  }

  @Query(() => SeeGiftSalesByAdminOutput, {
    description: '매출 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT_ORDER)
  seeGiftSalesByAdmin(
    @Args() data: SeeGiftSalesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '매출 목록 조회 (관리자)';
    return this.giftOrderService.seeGiftSalesByAdmin(data);
  }
}
