import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { PlatformAdminRoles, Role } from 'src/models';
import { UpdateHospitalImagesArgs } from './dto/args';
import { HospitalImageService } from './hospital-image.service';

@Resolver()
export class HospitalImageResolver {
  constructor(private readonly hospitalImageService: HospitalImageService) {}

  @Mutation(() => String)
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  uploadHospitalImage(
    @Args({
      name: 'file',
      type: () => GraphQLUpload,
      description: '병원 이미지 파일 업로드 (관리자)',
    })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 이미지 파일 업로드 (관리자)';
    return this.hospitalImageService.uploadHospitalImage(file);
  }

  @Mutation(() => Boolean, { description: '병원 이미지 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_HOSPITAL)
  updateHospitalImages(
    @Args() data: UpdateHospitalImagesArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '병원 이미지 수정 (관리자)';
    return this.hospitalImageService.updateHospitalImages(data);
  }
}
