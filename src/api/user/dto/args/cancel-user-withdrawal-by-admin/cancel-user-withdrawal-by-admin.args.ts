import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class CancelUserWithdrawalByAdminArgs {
  @Field({ description: '이메일(아이디)' })
  @IsString({ message: '올바른 아이디(이메일)를 입력하세요.' })
  id: string;
}
