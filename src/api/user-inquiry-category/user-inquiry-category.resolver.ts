import { UseGuards } from '@nestjs/common';
import { Context, Query, Resolver } from '@nestjs/graphql';
import { Roles, RolesGuard, UserAuthGuard } from 'src/common';
import { UserInquiryCategory, Role } from 'src/models';
import { UserInquiryCategoryService } from './user-inquiry-category.service';

@Resolver()
export class UserInquiryCategoryResolver {
  constructor(
    private readonly userInquiryCategoryService: UserInquiryCategoryService,
  ) {}

  @Query(() => [UserInquiryCategory], { description: '문의 종류 조회 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeUserInquiryCategoriesByUser(@Context() ctx: any) {
    ctx.description = '문의 종류 조회 (회원)';
    return this.userInquiryCategoryService.seeUserInquiryCategoriesByUser();
  }
}
