import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class DeleteCheckupSmallTypeArgs {
  @Field(() => [Int], { description: '검진 소분류 ID' })
  @IsArray({ message: '올바른 소분류 ID를 입력하세요.' })
  @ArrayNotEmpty({ message: '소분류 ID을 입력하세요.' })
  ids: number[];
}
