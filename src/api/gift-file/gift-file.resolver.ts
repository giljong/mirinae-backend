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
import {
  CreateGiftFileArgs,
  DeleteGiftFileArgs,
  UpdateGiftFileArgs,
} from './dto/args';
import { GiftFileService } from './gift-file.service';

@Resolver()
export class GiftFileResolver {
  constructor(private readonly giftFileService: GiftFileService) {}

  @Mutation(() => Boolean, {
    description: '상품 이미지 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  createGiftFile(@Args() data: CreateGiftFileArgs, @Context() ctx: any) {
    ctx.description = '상품 이미지 생성 (관리자)';
    return this.giftFileService.createGiftFile(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 이미지 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  updateGiftFile(@Args() data: UpdateGiftFileArgs, @Context() ctx: any) {
    ctx.description = '상품 이미지 삭제 (관리자)';
    return this.giftFileService.updateGiftFile(data);
  }

  @Mutation(() => Boolean, {
    description: '상품 이미지 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  deleteGiftFile(@Args() data: DeleteGiftFileArgs, @Context() ctx: any) {
    ctx.description = '상품 이미지 삭제 (관리자)';
    return this.giftFileService.deleteGiftFile(data);
  }

  @Mutation(() => String, { description: '상품 이미지 업로드 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_GIFT)
  uploadGiftFile(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '상품 이미지 업로드 (관리자)';
    return this.giftFileService.uploadGiftFile(file);
  }
}
