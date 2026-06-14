import { Field, Int, ObjectType } from '@nestjs/graphql';
import { HospitalImage, Review } from 'src/models';

@ObjectType({ description: '이용 후기 목록 조회 (회원) output - 이용 후기' })
export class ReviewOnSeeReviewsOutput extends Review {
  @Field({ description: '작성자' })
  writer: string;

  @Field(() => [HospitalImage], { description: '병원 이미지들' })
  hospitalImages: HospitalImage[];
}

@ObjectType({ description: '이용 후기 목록 조회 (회원) output' })
export class SeeReviewsOutput {
  @Field(() => [ReviewOnSeeReviewsOutput], { description: '이용 후기들' })
  reviews: ReviewOnSeeReviewsOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
