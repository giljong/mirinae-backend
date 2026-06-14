import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class SeeGifticonByUserArgs {
  @Field({ description: '가져올 개수기프티콘 코드' })
  @IsString({
    message: '올바른 기프티콘 코드를 입력해주세요.',
  })
  code: string;
}
