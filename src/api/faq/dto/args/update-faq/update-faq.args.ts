import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsOptional, IsString, Length } from 'class-validator';

@ArgsType()
export class UpdateFaqArgs {
  @Field(() => Int, {
    description: 'FAQ ID',
  })
  @IsInt({ message: '올바른 FAQ ID를 입력하세요.' })
  id: number;

  @Field({
    description: '질문',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 질문을 입력하세요.' })
  @Length(1, 1000, { message: '질문은 1~1000자 내로 입력 가능합니다.' })
  question: string;

  @Field({
    description: '답변',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 답변을 입력하세요.' })
  @Length(1, 1000, { message: '답변은 1~1000자 내로 입력 가능합니다.' })
  answer: string;
}
