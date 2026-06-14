import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class DeleteUserInquiryArgs {
  @Field(() => Int, {
    description: '문의 ID',
  })
  @IsInt({
    message: '올바른 문의 ID를 입력하세요.',
  })
  @Min(0, { message: '올바른 문의 ID를 입력하세요.' })
  id: number;
}
