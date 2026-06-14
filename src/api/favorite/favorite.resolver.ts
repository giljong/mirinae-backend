import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { User } from '@prisma/client';
import { UserAuthGuard, RolesGuard, Roles, CurrentUser } from 'src/common';
import { Role } from 'src/models';
import {
  SeeMyFavoritePackagesByUserArgs,
  TogglerPackageFavoriteByUserArgs,
} from './dto/args';
import { FavoriteService } from './favorite.service';
import { SeeMyFavoritePackagesByUserOutput } from './dto/output';

@Resolver()
export class FavoriteResolver {
  constructor(private readonly favoriteService: FavoriteService) {}

  @Query(() => SeeMyFavoritePackagesByUserOutput, {
    description: '내 찜 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeMyFavoritePackagesByUser(
    @Args() data: SeeMyFavoritePackagesByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '내 찜 목록 조회 (회원)';
    return this.favoriteService.seeMyFavoritePackagesByUser(data, user.id);
  }

  @Mutation(() => Boolean, {
    description: '패키지 찜 토글 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  togglePackageFavoriteByUser(
    @Args() data: TogglerPackageFavoriteByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '패키지 찜 토글 (회원)';
    return this.favoriteService.togglePackageFavoriteByUser(data, user.id);
  }
}
