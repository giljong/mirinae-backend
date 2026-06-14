import { Field, ObjectType } from '@nestjs/graphql';
import { Review } from 'src/models';

@ObjectType({ description: '이용 후기 상세 조회 (회원) output' })
export class SeeReviewDetailOutput extends Review {
  @Field({ description: '작성자' })
  writer: string;
}
