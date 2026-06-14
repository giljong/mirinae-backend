import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  CurrentUser,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdmin, PlatformAdminRoles, Policy, Role } from 'src/models';
import {
  CreatePolicyArgs,
  DeletePolicyArgs,
  SeePoliciesByAdminArgs,
  SeePolicyDetailArgs,
  UpdatePolicyArgs,
} from './dto/args';
import { SeePoliciesByAdminOutput } from './dto/output';
import { PolicyService } from './policy.service';

@Resolver()
export class PolicyResolver {
  constructor(private readonly policyService: PolicyService) {}

  @Query(() => Policy, {
    description: '약관 상세 조회',
    nullable: true,
  })
  seePolicyDetail(@Args() data: SeePolicyDetailArgs, @Context() ctx: any) {
    ctx.description = '약관 상세 조회';
    return this.policyService.seePolicyDetail(data);
  }

  @Query(() => SeePoliciesByAdminOutput, {
    description: '약관 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_POLICY)
  seePoliciesByAdmin(
    @Args() data: SeePoliciesByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 목록 조회 (관리자)';
    return this.policyService.seePoliciesByAdmin(data);
  }

  @Mutation(() => Boolean, {
    description: '약관 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  createPolicy(
    @Args() data: CreatePolicyArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 생성 (관리자)';
    return this.policyService.createPolicy(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: '약관 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  updatePolicy(
    @Args() data: UpdatePolicyArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '약관 수정 (관리자)';
    return this.policyService.updatePolicy(data, platformAdmin.id);
  }

  @Mutation(() => Boolean, {
    description: '약관 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_POLICY)
  deletePolicy(@Args() data: DeletePolicyArgs, @Context() ctx: any) {
    ctx.description = '약관 삭제 (관리자)';
    return this.policyService.deletePolicy(data);
  }
}
