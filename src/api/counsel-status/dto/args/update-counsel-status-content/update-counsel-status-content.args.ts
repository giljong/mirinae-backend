import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, MaxLength, Min } from 'class-validator';

@ArgsType()
export class UpdateCounselStatusContentArgs {
  @Field(() => Int, { description: '상담 진행현황 ID' })
  @IsInt({
    message: '올바른 상담내용 ID 값이 아닙니다.',
  })
  @Min(0, { message: '올바른 상담 진행현황 ID를 입력하세요.' })
  counselStatusId: number;

  @Field({ description: '상담 내용' })
  @IsString({
    message: '올바른 상담 내용을 입력하세요.',
  })
  @MaxLength(200, { message: '상담 내용은 최대 200자 입니다.' })
  content: string;
}
