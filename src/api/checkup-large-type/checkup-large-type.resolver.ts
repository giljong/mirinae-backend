import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { CheckupLargeType, PlatformAdminRoles, Role } from 'src/models';
import { CheckupLargeTypeService } from './checkup-large-type.service';
import {
  CreateCheckupLargeTypeArgs,
  UpdateCheckupLargeTypeArgs,
} from './dto/args';

@Resolver()
export class CheckupLargeTypeResolver {
  constructor(
    private readonly checkupLargeTypeService: CheckupLargeTypeService,
  ) {}

  @Query(() => [CheckupLargeType], { description: '검진 대분류 조회' })
  seeCheckupLargeTypes(@Context() ctx: any) {
    ctx.description = '검진 대분류 조회';
    return this.checkupLargeTypeService.seeCheckupLargeTypes();
  }

  @Mutation(() => Boolean, { description: '검진 대분류 등록 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.MASTER)
  createCheckupLargeType(
    @Args() data: CreateCheckupLargeTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 대분류 등록 (관리자)';
    return this.checkupLargeTypeService.createCheckupLargeType(data);
  }

  @Mutation(() => Boolean, { description: '검진 대분류 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.MASTER)
  updateCheckupLargeType(
    @Args() data: UpdateCheckupLargeTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 대분류 수정 (관리자)';
    return this.checkupLargeTypeService.updateCheckupLargeType(data);
  }
}
