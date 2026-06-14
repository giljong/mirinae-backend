import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length } from 'class-validator';

@ArgsType()
export class ReplyInquiryByAdminArgs {
  @Field(() => Int, {
    description: '문의 ID',
  })
  @IsInt({
    message: '올바른 문의 ID를 입력하세요.',
  })
  id: number;

  @Field({ description: '답변' })
  @IsString({
    message: '올바른 답변을 입력하세요.',
  })
  @Length(1, 10000, {
    message: '답변은 최대 10,000자 내로 입력 가능합니다.',
  })
  reply: string;
}
