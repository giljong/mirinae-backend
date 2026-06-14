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
  HealthInfo,
  PlatformAdmin,
  PlatformAdminRoles,
  Role,
  User,
} from 'src/models';
import {
  CreateHealthInfoArgs,
  SeeHealthInfoDetailArgs,
  SeeHealthInfosByAdminArgs,
  SeeHealthInfosByUserArgs,
  UpdateHealthInfoArgs,
} from './dto/args';
import {
  SeeHealthInfosByAdminOutput,
  SeeHealthInfosByUserOutput,
} from './dto/output';
import { HealthInfoService } from './health-info.service';

@Resolver()
export class HealthInfoResolver {
  constructor(private readonly healthInfoService: HealthInfoService) {}

  @Query(() => SeeHealthInfosByUserOutput, {
    description: '건강 정보 목록 조회 (사용자)',
  })
  seeHealthInfosByUser(
    @Args() data: SeeHealthInfosByUserArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '건강 정보 목록 조회 (사용자)';
    return this.healthInfoService.seeHealthInfosByUser(data);
  }

  @Query(() => SeeHealthInfosByAdminOutput, {
    description: '건강 정보 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_HEALTH_INFO)
  seeHealthInfosByAdmin(
    @Args() data: SeeHealthInfosByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '건강 정보 목록 조회 (관리자)';
    return this.healthInfoService.seeHealthInfosByAdmin(data);
  }

  @Query(() => HealthInfo, {
    description: '건강 정보 상세 조회(회원)',
  })
  seeHealthInfoDetail(
    @Args() data: SeeHealthInfoDetailArgs,
    @CheckUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '건강 정보 상세 조회';
    return this.healthInfoService.seeHealthInfoDetail(data, user?.role);
  }

  @Query(() => HealthInfo, {
    description: '건강 정보 상세 조회(관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_HEALTH_INFO)
  seeHealthInfoDetailByAdmin(
    @Args() data: SeeHealthInfoDetailArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '건강 정보 상세 조회(관리자)';
    return this.healthInfoService.seeHealthInfoDetail(data, platformAdmin.role);
  }

  @Mutation(() => Boolean, {
    description: '건강정보 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HEALTH_INFO)
  createHealthInfo(
    @Args() data: CreateHealthInfoArgs,
    @Args({ name: 'thumbnailImage', type: () => GraphQLUpload })
    thumbnailImage: FileUpload,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '건강정보 생성 (관리자)';
    return this.healthInfoService.createHealthInfo(
      data,
      thumbnailImage,
      platformAdmin.id,
    );
  }

  @Mutation(() => Boolean, {
    description: '건강정보 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HEALTH_INFO)
  updateHealthInfo(
    @Args() data: UpdateHealthInfoArgs,
    @Args({
      name: 'thumbnailImage',
      type: () => GraphQLUpload,
      description: '썸네일 이미지',
      nullable: true,
    })
    thumbnailImage: FileUpload,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '건강정보 수정 (관리자)';
    return this.healthInfoService.updateHealthInfo(
      data,
      thumbnailImage,
      platformAdmin.id,
    );
  }

  @Mutation(() => String, {
    description: '건강정보 이미지 업로드 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HEALTH_INFO)
  uploadHealthInfoImage(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '건강정보 이미지 업로드 (관리자)';
    return this.healthInfoService.uploadHealthInfoImage(file);
  }
}
