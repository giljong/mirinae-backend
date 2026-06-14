import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, PolicyCategory } from '..';

@ObjectType({ description: '약관' })
export class Policy {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '내용' })
  content: string;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 약관 종류
  policyCategory: PolicyCategory;

  // 작성한 관리자
  platformAdmin: PlatformAdmin;
}
