import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  HospitalAdminAuthGuard,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { CheckupMediumType, PlatformAdminRoles, Role } from 'src/models';
import { CheckupMediumTypeService } from './checkup-medium-type.service';
import {
  CreateCheckupMediumTypeArgs,
  DeleteCheckupMediumTypeArgs,
  UpdateCheckupMediumTypeArgs,
  UpdateCheckupMediumTypeIndexArgs,
  UpdateCheckupMediumTypeParentArgs,
} from './dto/args';

@Resolver()
export class CheckupMediumTypeResolver {
  constructor(
    private readonly checkupMediumTypeService: CheckupMediumTypeService,
  ) {}

  @Query(() => [CheckupMediumType], { description: '검진 중분류 조회(관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_CHECKUP_TYPE)
  seeCheckupMediumTypes(@Context() ctx: any) {
    ctx.description = '검진 중분류 조회 (관리자)';
    return this.checkupMediumTypeService.seeCheckupMediumTypes();
  }

  @Query(() => [CheckupMediumType], {
    description: '검진 중분류 조회 (병원 관리자)',
  })
  @UseGuards(HospitalAdminAuthGuard, RolesGuard)
  @Roles(Role.HOSPITAL_ADMIN)
  seeCheckupMediumTypesByHospitalAdmin(@Context() ctx: any) {
    ctx.description = '검진 중분류 조회 (병원 관리자)';
    return this.checkupMediumTypeService.seeCheckupMediumTypes();
  }

  @Mutation(() => Boolean, { description: '검진 중분류 등록 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  createCheckupMediumType(
    @Args() data: CreateCheckupMediumTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 중분류 등록 (관리자)';
    return this.checkupMediumTypeService.createCheckupMediumType(data);
  }

  @Mutation(() => Boolean, { description: '검진 중분류 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  updateCheckupMediumType(
    @Args() data: UpdateCheckupMediumTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 중분류 수정 (관리자)';
    return this.checkupMediumTypeService.updateCheckupMediumType(data);
  }

  @Mutation(() => Boolean, { description: '검진 중분류 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  deleteCheckupMediumType(
    @Args() data: DeleteCheckupMediumTypeArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 중분류 삭제 (관리자)';
    return this.checkupMediumTypeService.deleteCheckupMediumType(data);
  }

  @Mutation(() => Boolean, { description: '검진 중분류 순서 변경 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  updateCheckupMediumTypeIndex(
    @Args() data: UpdateCheckupMediumTypeIndexArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 중분류 순서 변경 (관리자)';
    return this.checkupMediumTypeService.updateCheckupMediumTypeIndex(data);
  }

  @Mutation(() => Boolean, { description: '검진 중분류 대분류 변경 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CHECKUP_TYPE)
  updateCheckupMediumTypeParent(
    @Args() data: UpdateCheckupMediumTypeParentArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '검진 중분류 대분류 변경 (관리자)';
    return this.checkupMediumTypeService.updateCheckupMediumTypeParent(data);
  }
}
