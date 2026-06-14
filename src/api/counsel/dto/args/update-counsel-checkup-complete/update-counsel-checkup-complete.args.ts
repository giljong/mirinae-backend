import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class UpdateCounselCheckupCompleteArgs {
  @Field(() => [Int], { description: '상담 ID들' })
  @IsArray({ message: '올바른 상담 ID를 입력하세요.' })
  @ArrayNotEmpty({ message: '상담 ID를 입력하세요.' })
  ids: number[];
}
