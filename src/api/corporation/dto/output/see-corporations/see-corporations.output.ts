import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Corporation } from 'src/models';

@ObjectType({ description: '법인 목록 조회 output' })
export class SeeCorporationsOutput {
  @Field(() => [Corporation], { description: '법인들' })
  corporations: Corporation[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
