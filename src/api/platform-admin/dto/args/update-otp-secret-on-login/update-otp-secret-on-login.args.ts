import { ArgsType, Field } from '@nestjs/graphql';
import { IsEmail, IsNumberString, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateOtpSecretOnLoginArgs {
  @Field({ description: '관리자 아이디(이메일)' })
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field({ description: 'OTP Secret' })
  @IsString({
    message: '올바른 OTP Secret을 입력하세요.',
  })
  @Length(1, 300, {
    message: 'OTP Secret은 1~300자 내로 입력하세요.',
  })
  otpSecret: string;

  @Field({ description: 'OTP 인증 코드' })
  @IsNumberString(
    {},
    {
      message: '올바른 OTP 인증 코드를 입력하세요.',
    },
  )
  @Length(1, 100, {
    message: 'OTP 인증 코드는 1~100자 내로 입력하세요.',
  })
  code: string;
}
