import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class RequestRefundGifticonByUserArgs {
  @Field({ description: '기프티콘 코드' })
  @IsString({
    message: '올바른 기프티콘 코드를 입력해주세요.',
  })
  code: string;
}
