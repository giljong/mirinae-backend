import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Min,
  ValidateNested,
} from 'class-validator';
import { PackageCheckupType } from 'src/models';
import { CreatePackageClassInput } from '../../input';

@ArgsType()
export class CreatePackageClassArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID를 입력하세요.' })
  id: number;

  @Field(() => PackageCheckupType, { description: '패키지 검사 종류' })
  @IsEnum(PackageCheckupType, {
    message: '올바른 패키지 검사 종류를 입력하세요.',
  })
  type: PackageCheckupType;

  @Field({ description: '검사명' })
  @IsString({ message: '올바른 검사명을 입력하세요.' })
  @Length(1, 20, { message: '검사명은 1 ~ 20자 입니다.' })
  name: string;

  @Field(() => Int, { description: '선택 검사 개수', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 선택 검사 개수를 입력하세요.' })
  @Min(1, { message: '선택 검사 개수는 최소 1개 입니다.' })
  requiredChoiceCount: number;

  @Field(() => [CreatePackageClassInput], {
    description: '검사 세부 항목 배열',
  })
  @IsArray({ message: '올바른 검사 세부 항목를 입력하세요.' })
  @ArrayNotEmpty({ message: '검사 세부 항목를 입력하세요.' })
  @Type(() => CreatePackageClassInput)
  @ValidateNested()
  lists: CreatePackageClassInput[];
}
