import { ArgsType, Field } from '@nestjs/graphql';
import { IsString } from 'class-validator';

@ArgsType()
export class CancelGiftOrderByUserArgs {
  @Field({ description: '선물하기 코드' })
  @IsString({
    message: '올바른 선물하기 코드를 입력해주세요.',
  })
  code: string;
}
