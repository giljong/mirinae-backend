import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Promotion } from 'src/models';

@ObjectType({ description: '프로모션 조회 (사용자) output' })
export class SeePromotionsByUserOutput {
  @Field(() => [Promotion], {
    description: '프로 모션들',
  })
  promotions: Promotion[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
