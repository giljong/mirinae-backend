import { Field, InputType } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsString,
  Length,
  ValidateNested,
} from 'class-validator';
import { AddCheckupSmallTypeOnCreatePackageByAdminInput } from '..';

@InputType({ description: '패키지 등록 (관리자) input - 추가 검사' })
export class PackageAddOnCreatePackageByAdminInput {
  @Field({ description: '추가 검사명' })
  @IsString({ message: '올바른 추가 검사명을 입력하세요.' })
  @Length(1, 20, { message: '추가 검사명은 1 ~ 20자 입니다.' })
  name: string;

  @Field(() => [AddCheckupSmallTypeOnCreatePackageByAdminInput])
  @IsArray({ message: '올바른 추가 검사 배열를 입력하세요.' })
  @ArrayNotEmpty({ message: '추가 검사를 입력하세요.' })
  @Type(() => AddCheckupSmallTypeOnCreatePackageByAdminInput)
  @ValidateNested()
  lists: AddCheckupSmallTypeOnCreatePackageByAdminInput[];
}
