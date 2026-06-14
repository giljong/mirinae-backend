import { ObjectType, Int, Field } from '@nestjs/graphql';
import { Reserver } from 'src/models';

@ObjectType({ description: '추가 예약자 목록 조회 (회원) - output' })
export class SeeReserversByUserOutput {
  @Field(() => [Reserver], {
    description: '추가 예약자들',
  })
  reservers: [Reserver];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
