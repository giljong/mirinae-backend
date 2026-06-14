import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Bank, User } from '..';

@ObjectType({ description: '계좌' })
export class Account {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '계좌번호' })
  accountNumber: string;

  @Field({ description: '예금주' })
  accountHolder: string;

  // 계좌 해지 여부
  isDeleted: boolean;

  createdAt: Date;

  @Field(() => Bank, { description: '은행' })
  bank: Bank;

  // 회원
  user: User;
}
