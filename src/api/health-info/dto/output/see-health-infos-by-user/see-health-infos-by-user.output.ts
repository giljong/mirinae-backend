import { Field, Int, ObjectType } from '@nestjs/graphql';
import { HealthInfo } from 'src/models';

@ObjectType({ description: '건강 정보 조회 (사용자) output' })
export class SeeHealthInfosByUserOutput {
  @Field(() => [HealthInfo], {
    description: '건강 정보들',
  })
  healthInfos: HealthInfo[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
