import { Field, ObjectType } from '@nestjs/graphql';

@ObjectType({ description: 'OTP QRCode 생성 output' })
export class CreateOtpQrCodeOutput {
  @Field({ description: 'URL' })
  url: string;

  @Field({ description: 'OTP Secret' })
  otpSecret: string;
}
