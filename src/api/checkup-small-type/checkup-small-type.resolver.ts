import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { CheckupSmallType, PlatformAdminRoles, Role } from 'src/models';
import { CheckupSmallTypeService } from './checkup-small-type.service';
import {
  CreateCheckupSmallTypeArgs,
  DeleteCheckupSmallTypeArgs,
  SeeCheckupSmallTypesArgs,
  UpdateCheckupSmallTypeArgs,
} from './dto/args';

@Resolver()
export class CheckupSmallTypeResolver {
  constructor(
    private readonly checkupSmallTypeService: CheckupSmallTypeService,
  ) {}

  @Query(() => [CheckupSmallType], { description: '검진 소분류 조회' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_CHECKUP_TYPE)
  seeCheckupSmallTypes(
    @Args() data: SeeCheckupSmallTypesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 소분류 조회';
    return this.checkupSmallTypeService.seeCheckupSmallTypes(data);
  }

  @Mutation(() => Boolean, { description: '검진 소분류 등록 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  createCheckupSmallType(
    @Args() data: CreateCheckupSmallTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 소분류 등록 (관리자)';
    return this.checkupSmallTypeService.createCheckupSmallType(data);
  }

  @Mutation(() => Boolean, { description: '검진 소분류 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  updateCheckupSmallType(
    @Args() data: UpdateCheckupSmallTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 소분류 수정 (관리자)';
    return this.checkupSmallTypeService.updateCheckupSmallType(data);
  }

  @Mutation(() => Boolean, { description: '검진 소분류 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  deleteCheckupSmallType(
    @Args() data: DeleteCheckupSmallTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 소분류 삭제 (관리자)';
    return this.checkupSmallTypeService.deleteCheckupSmallType(data);
  }
}
