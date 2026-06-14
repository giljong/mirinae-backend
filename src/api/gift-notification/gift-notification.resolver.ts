import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  CreateGiftNotificationArgs,
  DeleteGiftNotificationArgs,
  UpdateGiftNotificationArgs,
} from './dto/args';
import { GiftNotificationService } from './gift-notification.service';

@Resolver()
export class GiftNotificationResolver {
  constructor(
    private readonly giftNotificationService: GiftNotificationService,
  ) {}

  @Mutation(() => Boolean, {
    description: '상품 고시 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  createGiftNotification(
    @Args() data: CreateGiftNotificationArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상품 고시 생성 (관리자)';
    return this.giftNotificationService.createGiftNotification(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 고시 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  updateGiftNotification(
    @Args() data: UpdateGiftNotificationArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상품 고시 수정 (관리자)';
    return this.giftNotificationService.updateGiftNotification(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 고시 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  deleteGiftNotification(
    @Args() data: DeleteGiftNotificationArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '상품 고시 삭제 (관리자)';
    return this.giftNotificationService.deleteGiftNotification(data);
  }
}
