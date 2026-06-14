import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import {
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
} from 'src/common';
import { Corporation, PlatformAdminRoles, Role } from 'src/models';
import {
  CreateAccessTokenByCorporationArgs,
  CreateCorporationArgs,
  DeleteCorporationArgs,
  SeeCorporationsArgs,
  UpdateCorporationArgs,
  UpdatePasswordByCorporationArgs,
} from './dto/args';
import { SeeCorporationsOutput } from './dto/output';
import { CorporationService } from './corporation.service';
import { CorporationAuthGuard } from 'src/common/guards/corporation-auth.guard';

@Resolver()
export class CorporationResolver {
  constructor(private readonly corporationService: CorporationService) {}

  @Query(() => SeeCorporationsOutput, {
    description: '법인 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_CORPORATION)
  seeCorporations(@Args() data: SeeCorporationsArgs, @Context() ctx: any) {
    ctx.description = '법인 목록 조회 (관리자)';
    return this.corporationService.seeCorporations(data);
  }

  @Mutation(() => Boolean, {
    description: '법인 생성 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CORPORATION)
  createCorporation(@Args() data: CreateCorporationArgs, @Context() ctx: any) {
    ctx.description = '법인 생성 (관리자)';
    return this.corporationService.createCorporation(data);
  }

  @Mutation(() => Boolean, {
    description: '법인 수정 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CORPORATION)
  updateCorporation(@Args() data: UpdateCorporationArgs, @Context() ctx: any) {
    ctx.description = '법인 수정 (관리자)';
    return this.corporationService.updateCorporation(data);
  }

  @Mutation(() => Boolean, {
    description: '법인 삭제 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_CORPORATION)
  deleteCorporation(@Args() data: DeleteCorporationArgs, @Context() ctx: any) {
    ctx.description = '법인 삭제 (관리자)';
    return this.corporationService.deleteCorporation(data);
  }

  @Query(() => String, { description: '법인 토큰 생성' })
  createAccessTokenByCorporation(
    @Args() data: CreateAccessTokenByCorporationArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '법인 토큰 생성';
    return this.corporationService.createAccessTokenByCorporation(data);
  }

  @Mutation(() => Boolean, {
    description: '비밀번호 변경 (법인)',
  })
  @UseGuards(CorporationAuthGuard)
  updatePasswordByCorporation(
    @Args() data: UpdatePasswordByCorporationArgs,
    @CurrentUser() corporation: Corporation,
    @Context() ctx: any,
  ) {
    ctx.description = '비밀번호 변경 (법인)';
    return this.corporationService.updatePasswordByCorporation(
      data,
      corporation.id,
      corporation.password,
    );
  }
}
