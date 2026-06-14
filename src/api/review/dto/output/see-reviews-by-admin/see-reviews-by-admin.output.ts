import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PersonalInfo, Review, User } from 'src/models';

@ObjectType({ description: '이용 후기 목록 조회 (관리자) output - 이용 후기' })
export class UserOnSeeReviewsByAdminOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({ description: '이용 후기 목록 조회 (관리자) output - 이용 후기' })
export class ReviewOnSeeReviewsByAdminOutput extends Review {
  @Field(() => UserOnSeeReviewsByAdminOutput, { description: '작성자' })
  user: UserOnSeeReviewsByAdminOutput;
}

@ObjectType({ description: '이용 후기 목록 조회 (관리자) output' })
export class SeeReviewsByAdminOutput {
  @Field(() => [ReviewOnSeeReviewsByAdminOutput], {
    description: '이용 후기들',
  })
  reviews: ReviewOnSeeReviewsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
