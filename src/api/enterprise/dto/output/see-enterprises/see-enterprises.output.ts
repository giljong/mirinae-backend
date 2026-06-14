import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Enterprise } from 'src/models';

@ObjectType({ description: '기업 목록 조회 (관리자) output' })
export class SeeEnterprisesOutput {
  @Field(() => [Enterprise], { description: '기업들' })
  enterprises: Enterprise[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
