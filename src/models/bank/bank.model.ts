import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Account } from '..';

@ObjectType({ description: '은행' })
export class Bank {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '은행 코드' })
  code: string;

  @Field({ description: '은행명' })
  name: string;

  accounts: Account[];
}
