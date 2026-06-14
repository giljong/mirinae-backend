import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  RolesGuard,
  PlatformAdminRolesGuard,
  Roles,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import {
  CreatePolicyCategoryByPlatformAdminArgs,
  DeletePolicyCategoryByPlatformAdminArgs,
  SeePolicyCategoriesArgs,
  UpdatePolicyCategoryByPlatformAdminArgs,
} from './dto/args';
import { PolicyCategoryService } from './policy-category.service';
import { SeePolicyCategoriesOutput } from './dto/output';

@Resolver()
export class PolicyCategoryResolver {
  constructor(private readonly policyCategoryService: PolicyCategoryService) {}

  @Query(() => [SeePolicyCategoriesOutput], {
    description: '약관 종류 조회',
  })
  seePolicyCategories(
    @Args() data: SeePolicyCategoriesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 종류 조회';
    return this.policyCategoryService.seePolicyCategories(data);
  }

  @Mutation(() => Boolean, { description: '약관 종류 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  createPolicyCategoryByPlatformAdmin(
    @Args() data: CreatePolicyCategoryByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 종류 생성 (관리자)';
    return this.policyCategoryService.createPolicyCategoryByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '약관 종류 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  updatePolicyCategoryByPlatformAdmin(
    @Args() data: UpdatePolicyCategoryByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 종류 수정 (관리자)';
    return this.policyCategoryService.updatePolicyCategoryByPlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '약관 종류 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  deletePolicyCategoryByPlatformAdmin(
    @Args() data: DeletePolicyCategoryByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 종류 삭제 (관리자)';
    return this.policyCategoryService.deletePolicyCategoryByPlatformAdmin(data);
  }
}
