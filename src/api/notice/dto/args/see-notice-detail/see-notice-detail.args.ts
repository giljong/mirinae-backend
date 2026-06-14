import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, Min } from 'class-validator';

@ArgsType()
export class SeeNoticeDetailArgs {
  @Field(() => Int, { description: '공지사항 ID' })
  @IsInt({
    message: '올바른 공지사항 ID를 입력하세요.',
  })
  @Min(0, { message: '올바른 공지사항 ID를 입력하세요.' })
  id: number;
}
