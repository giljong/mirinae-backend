import { Field, Int, ObjectType } from '@nestjs/graphql';
import { User } from '..';

@ObjectType({ description: '탈퇴 종류' })
export class WithdrawalCategory {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '탈퇴 사유' })
  reason: string;

  // 유저들
  users?: User[];
}
