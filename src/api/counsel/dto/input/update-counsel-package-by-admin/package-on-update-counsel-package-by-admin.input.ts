import { Field, InputType, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsInt,
  Min,
  ValidateNested,
} from 'class-validator';
import { ListOnUpdateCounselPackageByAdminInput } from '..';

@InputType({ description: '상담 수정 input - 검사별 세부 항목 배열' })
export class PackageOnUpdateCounselPackageByAdminInput {
  @Field(() => Int, { description: '검사 ID' })
  @IsInt({ message: '올바른 검사 ID를 입력하세요.' })
  @Min(0, { message: '올바른 검사 ID를 입력하세요.' })
  id: number;

  @Field(() => [ListOnUpdateCounselPackageByAdminInput], {
    description: '세부 항목 ID 배열',
  })
  @IsArray({ message: '올바른 세부 항목 ID 배열을 입력하세요.' })
  @ArrayNotEmpty({ message: '세부 항목 ID 배열을 입력하세요.' })
  @Type(() => ListOnUpdateCounselPackageByAdminInput)
  @ValidateNested()
  lists: ListOnUpdateCounselPackageByAdminInput[];
}
