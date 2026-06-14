import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, Length } from 'class-validator';

@ArgsType()
export class CreateFaqArgs {
  @Field({
    description: '질문',
  })
  @IsString({ message: '올바른 질문을 입력하세요.' })
  @Length(1, 1000, { message: '질문은 1~1000자 내로 입력 가능합니다.' })
  question: string;

  @Field({
    description: '답변',
  })
  @IsString({ message: '올바른 답변을 입력하세요.' })
  @Length(1, 1000, { message: '답변은 1~1000자 내로 입력 가능합니다.' })
  answer: string;
}
