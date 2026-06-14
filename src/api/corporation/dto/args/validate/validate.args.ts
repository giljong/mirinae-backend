import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class ValidateArgs {
  @Field({ description: 'ID' })
  @IsString({
    message: '올바른 ID를 입력하세요.',
  })
  @Length(1, 100, {
    message: 'ID는 1~100자 내로 입력하세요.',
  })
  loginId: string;
}
