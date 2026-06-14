import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class TogglePackageVisibleByAdminArgs {
  @Field(() => [Int], { description: '패키지 ID 배열' })
  @IsArray({ message: '올바른 패키지 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '패키지 ID 배열을 입력하세요.' })
  ids: number[];
}
