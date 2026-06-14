import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class ResendAlarmTalkArgs {
  @Field(() => Int, { description: '상담 ID' })
  @IsInt({
    message: '올바른 상담 ID 값이 아닙니다.',
  })
  @Min(0, { message: '올바른 상담 ID를 입력하세요.' })
  id: number;
}
