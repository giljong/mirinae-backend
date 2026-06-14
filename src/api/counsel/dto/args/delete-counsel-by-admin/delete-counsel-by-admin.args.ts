import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsArray } from 'class-validator';

@ArgsType()
export class DeleteCounselByAdminArgs {
  @Field(() => [Int], { description: '상담 ID 배열' })
  @IsArray({ message: '올바른 상담 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '상담 ID 배열을 입력하세요.' })
  ids: number[];
}
