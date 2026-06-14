import { ArgsType, Field } from '@nestjs/graphql';
import { IsBoolean, IsString } from 'class-validator';

@ArgsType()
export class UpdateReserverIsAgreeArgs {
  @Field({ description: '암호화 된 사용자 정보' })
  @IsString({ message: '올바른 사용자 정보를 입력하세요' })
  encUserInfo: string;

  @Field(() => Boolean, { description: '동의 여부' })
  @IsBoolean({ message: '동의 여부를 입력하세요' })
  isAgree: boolean;
}
