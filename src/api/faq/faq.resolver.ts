import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  CurrentUser,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdmin, PlatformAdminRoles, Role } from 'src/models';
import {
  CreateFaqArgs,
  DeleteFaqArgs,
  SeeFaqsArgs,
  SeeFaqsByAdminArgs,
  UpdateFaqArgs,
} from './dto/args';
import { SeeFaqsByAdminOutput, SeeFaqsOutput } from './dto/output';
import { FaqService } from './faq.service';

@Resolver()
export class FaqResolver {
  constructor(private readonly faqService: FaqService) {}

  @Query(() => SeeFaqsOutput, {
    description: 'FAQ 목록 조회',
  })
  seeFaqs(@Args() data: SeeFaqsArgs, @Context() ctx: any) {
    ctx.description = 'FAQ 목록 조회';
    return this.faqService.seeFaqs(data);
  }

  @Query(() => SeeFaqsByAdminOutput, {
    description: 'FAQ 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_FAQ)
  seeFaqsByAdmin(@Args() data: SeeFaqsByAdminArgs, @Context() ctx: any) {
    ctx.description = 'FAQ 목록 조회 (관리자)';
    return this.faqService.seeFaqsByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: 'FAQ 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_FAQ)
  createFaq(
    @Args() data: CreateFaqArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = 'FAQ 생성 (관리자)';
    return this.faqService.createFaq(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: 'FAQ 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_FAQ)
  updateFaq(
    @Args() data: UpdateFaqArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = 'FAQ 수정 (관리자)';
    return this.faqService.updateFaq(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: 'FAQ 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_FAQ)
  deleteFaq(@Args() data: DeleteFaqArgs, @Context() ctx: any) {
    ctx.description = 'FAQ 삭제 (관리자)';
    return this.faqService.deleteFaq(data);
  }
}
