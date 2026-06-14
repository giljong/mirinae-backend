import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PartnershipInquiryCategory, Role } from 'src/models';
import {
  CreatePartnershipInquiryCategoryArgs,
  DeletePartnershipInquiryCategoryArgs,
  SeePartnershipInquiryCategoriesArgs,
  UpdateInquiryCategoryIndexArgs,
  UpdatePartnershipInquiryCategoryArgs,
} from './dto/args';
import { PartnershipInquiryCategoryService } from './partnership-inquiry-category.service';

@Resolver()
export class PartnershipInquiryCategoryResolver {
  constructor(
    private readonly partnershipInquiryCategoryService: PartnershipInquiryCategoryService,
  ) {}

  @Mutation(() => Boolean, { description: '제휴문의 카테고리 생성' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  createPartnershipInquiryCategory(
    @Args() data: CreatePartnershipInquiryCategoryArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 카테고리 생성';
    return this.partnershipInquiryCategoryService.createPartnershipInquiryCategory(
      data,
    );
  }

  @Mutation(() => Boolean, { description: '제휴문의 카테고리 수정' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  updatePartnershipInquiryCategory(
    @Args() data: UpdatePartnershipInquiryCategoryArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 카테고리 수정';
    return this.partnershipInquiryCategoryService.updatePartnershipInquiryCategory(
      data,
    );
  }

  @Mutation(() => Boolean, { description: '제휴문의 카테고리 제거' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  deletePartnershipInquiryCategory(
    @Args() data: DeletePartnershipInquiryCategoryArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 카테고리 제거';
    return this.partnershipInquiryCategoryService.deletePartnershipInquiryCategory(
      data,
    );
  }

  @Query(() => [PartnershipInquiryCategory], {
    description: '제휴문의 카테고리 조회',
  })
  seePartnershipInquiryCategories(
    @Args() data: SeePartnershipInquiryCategoriesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 카테고리 조회';
    return this.partnershipInquiryCategoryService.seePartnershipInquiryCategories(
      data,
    );
  }

  @Mutation(() => Boolean, { description: '제휴문의 순서 수정' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  updatePartnershipInquiryIndex(
    @Args() data: UpdateInquiryCategoryIndexArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '제휴문의 순서 수정';
    return this.partnershipInquiryCategoryService.updateInquiryCategoryIndex(
      data,
    );
  }
}
