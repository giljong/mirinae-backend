import { Field, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { CheckupSmallTypeOnCreatePackageByAdminInput } from '..';

@InputType({ description: '패키지 등록 (관리자) input - 선택 검사' })
export class PackageChoiceOnCreatePackageByAdminInput {
  @Field({ description: '선택 검사명' })
  @IsString({ message: '올바른 선택 검사명을 입력하세요.' })
  @Length(1, 20, { message: '선택 검사명은 1 ~ 20자 입니다.' })
  name: string;

  @Field(() => Int, { description: '선택 검사 개수' })
  @IsInt({ message: '올바른 선택 검사 개수를 입력하세요.' })
  @Min(1, { message: '선택 검사 개수는 최소 1개 입니다.' })
  requiredChoiceCount: number;

  @Field(() => [CheckupSmallTypeOnCreatePackageByAdminInput])
  @IsArray({ message: '올바른 선택 검사 배열를 입력하세요.' })
  @ArrayNotEmpty({ message: '선택 검사를 입력하세요.' })
  @Type(() => CheckupSmallTypeOnCreatePackageByAdminInput)
  @ValidateNested()
  lists: CheckupSmallTypeOnCreatePackageByAdminInput[];
}
