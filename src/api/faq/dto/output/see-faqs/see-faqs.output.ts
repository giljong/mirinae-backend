import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Faq } from 'src/models';

@ObjectType({ description: 'FAQ 목록 조회 output' })
export class SeeFaqsOutput {
  @Field(() => [Faq], { description: 'FAQ들' })
  faqs: Faq[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
