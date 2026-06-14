import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Notice } from 'src/models';

@ObjectType({ description: '공지사항 목록 조회 output' })
export class SeeNoticesOutput {
  @Field(() => [Notice], {
    description: '공지사항들',
  })
  notices: Notice[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
