import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  CreateGiftArgs,
  DeleteGiftArgs,
  SeeGiftArgs,
  SeeGiftsArgs,
  UpdateGiftArgs,
} from './dto/args';
import {
  SeeGiftByAdminOutput,
  SeeGiftOutput,
  SeeGiftsByAdminOutput,
  SeeGiftsOutput,
} from './dto/output';
import { GiftService } from './gift.service';

@Resolver()
export class GiftResolver {
  constructor(private readonly giftService: GiftService) {}

  @Query(() => SeeGiftsOutput, {
    description: '상품 목록 조회',
  })
  @UseGuards(UserAuthGuard)
  seeGifts(@Args() data: SeeGiftsArgs, @Context() ctx: any) {
    ctx.description = '상품 목록 조회';
    return this.giftService.seeGifts(data, false);
  }

  @Query(() => SeeGiftsByAdminOutput, {
    description: '상품 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT)
  seeGiftsByAdmin(@Args() data: SeeGiftsArgs, @Context() ctx: any) {
    ctx.description = '상품 목록 조회 (관리자)';
    return this.giftService.seeGifts(data, true);
  }

  @Query(() => SeeGiftOutput, {
    description: '상품 상세 조회 (회원)',
  })
  @UseGuards(UserAuthGuard)
  seeGift(@Args() data: SeeGiftArgs, @Context() ctx: any) {
    ctx.description = '상품 상세 조회 (회원)';
    return this.giftService.seeGift(data);
  }

  @Query(() => SeeGiftByAdminOutput, {
    description: '상품 상세 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_GIFT)
  seeGiftByAdmin(@Args() data: SeeGiftArgs, @Context() ctx: any) {
    ctx.description = '상품 상세 조회 (관리자)';
    return this.giftService.seeGift(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  createGift(@Args() data: CreateGiftArgs, @Context() ctx: any) {
    ctx.description = '상품 생성 (관리자)';
    return this.giftService.createGift(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  updateGift(@Args() data: UpdateGiftArgs, @Context() ctx: any) {
    ctx.description = '상품 수정 (관리자)';
    return this.giftService.updateGift(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  deleteGift(@Args() data: DeleteGiftArgs, @Context() ctx: any) {
    ctx.description = '상품 삭제 (관리자)';
    return this.giftService.deleteGift(data);
  }
}
