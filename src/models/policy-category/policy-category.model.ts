import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Policy, PolicyPosition } from '..';

@ObjectType({ description: '약관 종류' })
export class PolicyCategory {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '종류 이름' })
  name: string;

  // 약관들
  policies: Policy[];
  // 약관 위치들
  policyPositions: PolicyPosition[];
}
