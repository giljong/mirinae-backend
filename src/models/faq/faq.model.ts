import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin } from '..';

@ObjectType({ description: 'FAQ' })
export class Faq {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '질문' })
  question: string;

  @Field({ description: '답변' })
  answer: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 작성한 관리자
  platformAdmin: PlatformAdmin;
}
