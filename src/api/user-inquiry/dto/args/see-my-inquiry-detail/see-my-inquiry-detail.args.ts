import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class SeeMyInquiryDetailArgs {
  @Field(() => Int, {
    description: '문의 ID',
  })
  @IsInt({
    message: '올바른 문의 ID를 입력하세요.',
  })
  id: number;
}
