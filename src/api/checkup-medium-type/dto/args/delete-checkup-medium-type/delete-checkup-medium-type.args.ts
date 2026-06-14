import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class DeleteCheckupMediumTypeArgs {
  @Field(() => [Int], { description: '검진 중분류 ID' })
  @IsArray({ message: '올바른 중분류 ID을 입력하세요.' })
  @ArrayNotEmpty({ message: '중분류 ID을 입력하세요.' })
  ids: number[];
}
