import { UseGuards } from '@nestjs/common';
import { Args, Context, Mutation, Query, Resolver } from '@nestjs/graphql';
import { FileUpload, GraphQLUpload } from 'graphql-upload';
import {
  CurrentUser,
  PlatformAdminAuthGuard,
  PlatformAdminRolesGuard,
  Roles,
  RolesGuard,
  UserAuthGuard,
} from 'src/common';
import { PlatformAdminRoles, Role, User } from 'src/models';
import {
  CreateReviewByUserArgs,
  DeleteReviewArgs,
  SeeReviewDetailArgs,
  SeeReviewsByAdminArgs,
  SeeReviewsArgs,
  UpdateReviewByUserArgs,
} from './dto/args';
import {
  SeeReviewDetailOutput,
  SeeReviewsByAdminOutput,
  SeeReviewsOutput,
} from './dto/output';
import { ReviewService } from './review.service';

@Resolver()
export class ReviewResolver {
  constructor(private readonly reviewService: ReviewService) {}

  @Query(() => SeeReviewsOutput, {
    description: '이용 후기 목록 조회 (사용자)',
  })
  seeReviewsByUser(@Args() data: SeeReviewsArgs, @Context() ctx: any) {
    ctx.description = '이용 후기 목록 조회 (사용자)';
    return this.reviewService.seeReviews(data, null);
  }

  @Query(() => SeeReviewsOutput, {
    description: '내 이용 후기 목록 조회 (회원)',
  })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  seeMyReviews(
    @Args() data: SeeReviewsArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '내 이용 후기 목록 조회 (회원)';
    return this.reviewService.seeReviews(data, user.id);
  }

  @Query(() => SeeReviewDetailOutput, {
    description: '이용 후기 상세 조회 (사용자)',
  })
  seeReviewDetailByUser(
    @Args() data: SeeReviewDetailArgs,
    @Context() ctx: any,
  ) {
    ctx.description = '이용 후기 상세 조회 (사용자)';
    return this.reviewService.seeReviewDetail(data);
  }

  @Query(() => SeeReviewsByAdminOutput, {
    description: '이용 후기 목록 조회 (관리자)',
  })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.READ_REVIEW)
  seeReviewsByAdmin(@Args() data: SeeReviewsByAdminArgs, @Context() ctx: any) {
    ctx.description = '이용 후기 목록 조회 (관리자)';
    return this.reviewService.seeReviewsByAdmin(data);
  }

  @Mutation(() => Boolean, { description: '이용 후기 생성 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  createReviewByUser(
    @Args() data: CreateReviewByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '이용 후기 생성 (회원)';
    return this.reviewService.createReviewByUser(data, user.id);
  }

  @Mutation(() => Boolean, { description: '이용 후기 수정 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  updateReviewByUser(
    @Args() data: UpdateReviewByUserArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '이용 후기 수정 (회원)';
    return this.reviewService.updateReviewByUser(data, user.id);
  }

  @Mutation(() => Boolean, { description: '이용 후기 삭제 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  deleteReviewByUser(
    @Args() data: DeleteReviewArgs,
    @CurrentUser() user: User,
    @Context() ctx: any,
  ) {
    ctx.description = '이용 후기 삭제 (회원)';
    return this.reviewService.deleteReview(data, user.id);
  }

  @Mutation(() => Boolean, { description: '이용 후기 삭제 (관리자)' })
  @UseGuards(PlatformAdminAuthGuard, RolesGuard, PlatformAdminRolesGuard)
  @Roles(Role.PLATFORM_ADMIN, PlatformAdminRoles.WRITE_REVIEW)
  deleteReviewByAdmin(@Args() data: DeleteReviewArgs, @Context() ctx: any) {
    ctx.description = '이용 후기 삭제 (관리자)';
    return this.reviewService.deleteReview(data, null);
  }

  @Mutation(() => String, { description: '이용 후기 이미지 업로드 (회원)' })
  @UseGuards(UserAuthGuard, RolesGuard)
  @Roles(Role.USER)
  uploadReviewImage(
    @Args({ name: 'file', type: () => GraphQLUpload })
    file: FileUpload,
    @Context() ctx: any,
  ) {
    ctx.description = '이용 후기 이미지 업로드 (회원)';
    return this.reviewService.uploadReviewImage(file);
  }
}
