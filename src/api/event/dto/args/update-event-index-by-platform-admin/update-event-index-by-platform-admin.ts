import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class UpdateEventIndexByPlatformAdminArgs {
  @Field(() => [Int], {
    description: '이벤트 ID 배열',
  })
  @IsArray({ message: '올바른 이벤트 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '이벤트 ID 배열을 입력하세요.' })
  ids: number[];
}
