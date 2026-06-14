import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: '관리자 검증 output' })
export class ValidationPlatformAdminOutput {
  @Field({ description: 'URL' })
  url: string;

  @Field({ description: 'OTP Secret' })
  otpSecret: string;
}
