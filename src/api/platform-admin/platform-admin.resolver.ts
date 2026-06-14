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
import { PlatformAdminService } from './platform-admin.service';
import {
  CreateAccessTokenByPlatformAdminArgs,
  CreatePlatformAdminArgs,
  CreateOtpQrCodeArgs,
  DeletePlatformAdminArgs,
  SeePlatformAdminsByAdminArgs,
  UpdatePlatformAdminArgs,
  UpdateOtpSecretArgs,
  UpdateOtpSecretOnLoginArgs,
  DeleteOtpSecretByPlatformAdminArgs,
  ValidatePlatformAdminArgs,
  UpdatePasswordByPlatformAdminArgs,
} from './dto/args';
import {
  CreateOtpQrCodeOutput,
  SeePlatformAdminsByAdminOutput,
  ValidationPlatformAdminOutput,
} from './dto/output';

@Resolver()
export class PlatformAdminResolver {
  constructor(private readonly platformAdminService: PlatformAdminService) {}

  @Query(() => String, { description: '관리자 토큰 생성' })
  createAccessTokenByPlatformAdmin(
    @Args() data: CreateAccessTokenByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 토큰 생성';
    return this.platformAdminService.createAccessTokenByPlatformAdmin(data);
  }

  @Query(() => ValidationPlatformAdminOutput, { description: '관리자 검증' })
  validatePlatformAdmin(
    @Args() data: ValidatePlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 검증';
    return this.platformAdminService.validatePlatformAdmin(data);
  }

  @Mutation(() => String, {
    description: '로그인 관리자 OTP Secret 설정',
  })
  updateOtpSecretOnLogin(
    @Args() data: UpdateOtpSecretOnLoginArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '로그인 관리자 OTP Secret 설정';
    return this.platformAdminService.updateOtpSecretOnLogin(data);
  }

  @Mutation(() => Boolean, { description: '관리자 생성 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  createPlatformAdmin(
    @Args() data: CreatePlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 생성 (관리자)';
    return this.platformAdminService.createPlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '관리자 수정 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  updatePlatformAdmin(
    @Args() data: UpdatePlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 수정 (관리자)';
    return this.platformAdminService.updatePlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '관리자 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  deletePlatformAdmin(
    @Args() data: DeletePlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 삭제 (관리자)';
    return this.platformAdminService.deletePlatformAdmin(data);
  }

  @Mutation(() => Boolean, { description: '관리자 비밀번호 변경 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  updatePasswordByPlatformAdmin(
    @Args() data: UpdatePasswordByPlatformAdminArgs,
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 비밀번호 변경 (관리자)';
    return this.platformAdminService.updatePasswordByPlatformAdmin(
      data,
      platformAdmin.id,
      platformAdmin.password,
    );
  }

  @Query(() => CreateOtpQrCodeOutput, {
    description: '관리자 OTP QR Code 생성',
  })
  createOtpQrCode(@Args() data: CreateOtpQrCodeArgs, @Context() ctx: any) {
    ctx.description = '관리자 OTP QR Code 생성';
    return this.platformAdminService.createOtpQrCode(data);
  }

  @Mutation(() => Boolean, {
    description: '관리자 OTP Secret 업데이트 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  updateOtpSecret(@Args() data: UpdateOtpSecretArgs, @Context() ctx: any) {
    ctx.description = '관리자 OTP Secret 업데이트 (관리자)';
    return this.platformAdminService.updateOtpSecret(data);
  }

  @Mutation(() => Boolean, {
    description: '관리자 OTP Secret 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_ADMIN)
  deleteOtpSecretByPlatformAdmin(
    @Args() data: DeleteOtpSecretByPlatformAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 OTP Secret 삭제 (관리자)';
    return this.platformAdminService.deleteOtpSecretByPlatformAdmin(data);
  }

  @Query(() => PlatformAdmin, { description: '내 정보 보기 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard)
  @Roles(Role.PLATFORM_ADMIN)
  seeMyInfoByAdmin(
    @CurrentUser() platformAdmin: PlatformAdmin,
    @Context() ctx: any,
  ) {
    ctx.description = '내 정보 보기 (관리자)';
    return platformAdmin;
  }

  @Query(() => SeePlatformAdminsByAdminOutput, {
    description: '관리자 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_ADMIN)
  seePlatformAdminsByAdmin(
    @Args() data: SeePlatformAdminsByAdminArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '관리자 목록 조회 (관리자)';
    return this.platformAdminService.seePlatformAdminsByAdmin(data);
  }
}
