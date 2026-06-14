import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class DeleteAccountByUserArgs {
  @Field(() => Int, { description: 'ID' })
  @IsInt({ message: '올바른 ID를 입력해주세요.' })
  id: number;
}
