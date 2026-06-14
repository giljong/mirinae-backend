import { ArgsType, Field } from '@nestjs/graphql';
import { IsEmail, IsNumberString, Length } from 'class-validator';

@ArgsType()
export class CreateAccessTokenByPlatformAdminArgs {
  @Field({ description: '이메일(아이디)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field({ description: 'OTP 인증번호' })
  @IsNumberString({}, { message: '올바른 OTP 인증번호를 입력하세요.' })
  @Length(6, 6, {
    message: '인증번호는 6자리입니다.',
  })
  code: string;
}
