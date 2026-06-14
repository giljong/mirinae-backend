import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  CheckUser,
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import {
  PlatformAdmin,
  PlatformAdminRoles,
  Promotion,
  Role,
  User,
} from 'src/models';
import {
  CreatePromotionArgs,
  SeePromotionDetailArgs,
  SeePromotionsByAdminArgs,
  SeePromotionsByUserArgs,
  UpdatePromotionArgs,
} from './dto/args';
import {
  SeePromotionsByAdminOutput,
  SeePromotionsByUserOutput,
} from './dto/output';
import { PromotionService } from './promotion.service';

@Resolver()
export class PromotionResolver {
  constructor(private readonly promotionService: PromotionService) {}

  @Query(() => SeePromotionsByUserOutput, {
    description: '프로모션 목록 조회 (사용자)',
  })
  seePromotionsByUser(
    @Args() data: SeePromotionsByUserArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 목록 조회 (사용자)';
    return this.promotionService.seePromotionsByUser(data);
  }

  @Query(() => SeePromotionsByAdminOutput, {
    description: '프로모션 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_PROMOTION)
  seePromotionsByAdmin(
    @Args() data: SeePromotionsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 목록 조회 (관리자)';
    return this.promotionService.seePromotionsByAdmin(data);
  }

  @Query(() => Promotion, {
    description: '프로모션 상세 조회(회원)',
  })
  seePromotionDetail(
    @Args() data: SeePromotionDetailArgs,
    @CheckUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 상세 조회';
    return this.promotionService.seePromotionDetail(data, user?.role);
  }

  @Query(() => Promotion, {
    description: '프로모션 상세 조회(관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_PROMOTION)
  seePromotionDetailByAdmin(
    @Args() data: SeePromotionDetailArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 상세 조회(관리자)';
    return this.promotionService.seePromotionDetail(data, platformAdmin.role);
  }

  @Mutation(() => Boolean, {
    description: '프로모션 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PROMOTION)
  createPromotion(
    @Args() data: CreatePromotionArgs,
    @Args({ name: 'thumbnailImage', type: () => GraphQLUpload })
    thumbnailImage: FileUpload,
    @Args({ name: 'bannerImage', type: () => GraphQLUpload })
    bannerImage: FileUpload,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 생성 (관리자)';
    return this.promotionService.createPromotion(
      data,
      thumbnailImage,
      bannerImage,
      platformAdmin.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '프로모션 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PROMOTION)
  updatePromotion(
    @Args() data: UpdatePromotionArgs,
    @Args({
      name: 'thumbnailImage',
      type: () => GraphQLUpload,
      description: '썸네일 이미지',
      nullable: true,
    })
    thumbnailImage: FileUpload,
    @Args({
      name: 'bannerImage',
      type: () => GraphQLUpload,
      description: '배너 이미지',
      nullable: true,
    })
    bannerImage: FileUpload,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 수정 (관리자)';
    return this.promotionService.updatePromotion(
      data,
      thumbnailImage,
      bannerImage,
      platformAdmin.id,
    );
  }

  @Mutation(() => String, {
    description: '프로모션 이미지 업로드 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_PROMOTION)
  uploadPromotionImage(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '프로모션 이미지 업로드 (관리자)';
    return this.promotionService.uploadPromotionImage(file);
  }
}
