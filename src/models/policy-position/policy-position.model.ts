import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PolicyCategory } from '..';

@ObjectType({ description: '약관 위치' })
export class PolicyPosition {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '위치' })
  kind: string;

  policyCategories: PolicyCategory[];
}
