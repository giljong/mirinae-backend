import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { Banner, PlatformAdminRoles, Role } from 'src/models';
import { BannerService } from './banner.service';
import {
  CreateBannerArgs,
  DeleteBannerArgs,
  SeeBannersByAdminArgs,
  SeeBannersByUserArgs,
  UpdateBannerArgs,
} from './dto/args';

@Resolver()
export class BannerResolver {
  constructor(private readonly bannerService: BannerService) {}

  @Query(() => [Banner], { description: '배너 조회 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_BANNER)
  seeBannersByAdmin(@Args() data: SeeBannersByAdminArgs, @Context() ctx: any) {
    ctx.description = '배너 조회 (관리자)';
    return this.bannerService.seeBannersByAdmin(data);
  }

  @Query(() => [Banner], { description: '배너 조회 (사용자)' })
  seeBannersByUser(@Args() data: SeeBannersByUserArgs, @Context() ctx: any) {
    ctx.description = '배너 조회 (사용자)';

    return this.bannerService.seeBannersByUser(data);
  }

  @Mutation(() => Boolean, {
    description: '배너 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_BANNER)
  createBanner(
    @Args() data: CreateBannerArgs,
    @Args({
      name: 'file',
      type: () => GraphQLUpload,
      description: '이미지 파일',
    })
    file: FileUpload,
    @Args({
      name: 'mobileFile',
      type: () => GraphQLUpload,
      description: '모바일 이미지 파일',
      nullable: true,
    })
    mobileFile: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '배너 생성 (관리자)';
    return this.bannerService.createBanner(data, file, mobileFile);
  }
  @Mutation(() => Boolean, {
    description: '배너 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_BANNER)
  updateBanner(
    @Args() data: UpdateBannerArgs,
    @Args({
      name: 'file',
      type: () => GraphQLUpload,
      description: '이미지 파일',
      nullable: true,
    })
    file: FileUpload,
    @Args({
      name: 'mobileFile',
      type: () => GraphQLUpload,
      description: '모바일 이미지 파일',
      nullable: true,
    })
    mobileFile: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '배너 수정 (관리자)';
    return this.bannerService.updateBanner(data, file, mobileFile);
  }

  @Mutation(() => Boolean, {
    description: '배너 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_BANNER)
  deleteBanner(@Args() data: DeleteBannerArgs, @Context() ctx: any) {
    ctx.description = '배너 삭제 (관리자)';
    return this.bannerService.deleteBanner(data);
  }
}
