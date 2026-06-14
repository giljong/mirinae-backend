import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, Faq } from 'src/models';

@ObjectType({ description: 'FAQ 목록 조회 (관리자) output' })
class FaqsOnSeeFaqsByAdminOutput extends Faq {
  @Field(() => PlatformAdmin, { description: '작성한 관리자' })
  platformAdmin: PlatformAdmin;
}

@ObjectType({ description: 'FAQ 목록 조회 (관리자) output' })
export class SeeFaqsByAdminOutput {
  @Field(() => [FaqsOnSeeFaqsByAdminOutput], { description: 'FAQ들' })
  faqs: FaqsOnSeeFaqsByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
