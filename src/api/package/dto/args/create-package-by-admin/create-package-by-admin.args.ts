import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  ArrayNotEmpty,
  IsArray,
  IsBoolean,
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Min,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { Gender, PackagePaymentType, PackageType } from 'src/models';
import {
  PackageAddOnCreatePackageByAdminInput,
  PackageBaseOnCreatePackageByAdminInput,
  EnterpriseOnCreatePackageByAdminInput,
  PackageChoiceOnCreatePackageByAdminInput,
} from '../../input';

@ArgsType()
export class CreatePackageByAdminArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({ message: '올바른 병원 코드를 입력하세요.' })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field(() => PackageType, { description: '패키지 종류' })
  @IsEnum(PackageType, { message: '올바른 패키지 종류를 입력하세요.' })
  type: PackageType;

  @Field({ description: '패키지명' })
  @IsString({ message: '올바른 패키지명을 입력하세요.' })
  @Length(1, 20, { message: '패키지명은 1 ~ 20자 입니다.' })
  name: string;

  @Field({ description: '가격' })
  @IsNumberString({}, { message: '올바른 가격을 입력하세요.' })
  @MinLength(1, { message: '가격을 입력하세요.' })
  price: string;

  @Field({ description: '할인가', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '올바른 할인가를 입력하세요.' })
  @MinLength(1, { message: '할인가를 입력하세요.' })
  discountPrice: string;

  @Field({ description: '이벤트 여부' })
  @IsBoolean({ message: '올바른 이벤트 여부를 입력하세요.' })
  isEvent: boolean;

  @Field(() => PackagePaymentType, { description: '패키지 결제방식' })
  @IsEnum(PackagePaymentType, {
    message: '올바른 패키지 결제 방식을 입력하세요.',
  })
  paymentType: PackagePaymentType;

  @Field(() => Gender, { description: '성별', nullable: true })
  @IsOptional()
  @IsEnum(Gender, { message: '올바른 성별을 입력하세요.' })
  gender: Gender;

  @Field(() => [EnterpriseOnCreatePackageByAdminInput], {
    description: '기업들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 기업을 입력하세요.' })
  @ArrayNotEmpty({ message: '기업를 입력하세요.' })
  @Type(() => EnterpriseOnCreatePackageByAdminInput)
  @ValidateNested()
  enterprises: EnterpriseOnCreatePackageByAdminInput[];

  @Field(() => [PackageBaseOnCreatePackageByAdminInput], {
    description: '기본 검사들',
  })
  @IsArray({ message: '올바른 기본 검사를 입력하세요.' })
  @ArrayNotEmpty({ message: '기본 검사를 입력하세요.' })
  @Type(() => PackageBaseOnCreatePackageByAdminInput)
  @ValidateNested()
  packageBases: PackageBaseOnCreatePackageByAdminInput[];

  @Field(() => [PackageChoiceOnCreatePackageByAdminInput], {
    description: '선택 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 선택 검사를 입력하세요.' })
  @ArrayNotEmpty({ message: '선택 검사를 입력하세요.' })
  @Type(() => PackageChoiceOnCreatePackageByAdminInput)
  @ValidateNested()
  packageChoices: PackageChoiceOnCreatePackageByAdminInput[];

  @Field(() => [PackageAddOnCreatePackageByAdminInput], {
    description: '추가 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 추가 검사를 입력하세요.' })
  @ArrayNotEmpty({ message: '추가 검사를 입력하세요.' })
  @Type(() => PackageAddOnCreatePackageByAdminInput)
  @ValidateNested()
  packageAdds: PackageAddOnCreatePackageByAdminInput[];
}
