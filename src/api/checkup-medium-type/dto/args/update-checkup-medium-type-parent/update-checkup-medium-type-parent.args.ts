import { ArgsType, Field, Int } from '@nestjs/graphql';
import { ArrayNotEmpty, IsInt, IsOptional } from 'class-validator';

@ArgsType()
export class UpdateCheckupMediumTypeParentArgs {
  @Field(() => Int, { description: '검진 대분류 ID', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 검진 대분류 ID를 입력하세요.' })
  checkupLargeTypeId: number;

  @Field(() => [Int], { description: '검진 중분류 ID들' })
  @ArrayNotEmpty({ message: '올바른 검진 중분류 ID를 입력하세요.' })
  checkupMediumTypeIds: number[];
}
