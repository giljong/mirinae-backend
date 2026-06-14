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
import { Gender, PackagePaymentType } from 'src/models';
import { EnterpriseOnUpdatePackageByAdminInput } from '../../input';

@ArgsType()
export class UpdatePackageByAdminArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID 를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID 를 입력하세요.' })
  id: number;

  @Field({ description: '패키지명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 패키지명을 입력하세요.' })
  @Length(1, 20, { message: '패키지명은 1 ~ 20자 입니다.' })
  name: string;

  @Field({ description: '가격', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '올바른 가격을 입력하세요.' })
  @MinLength(1, { message: '가격을 입력하세요.' })
  price: string;

  @Field({ description: '할인가', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '올바른 할인가를 입력하세요.' })
  @MinLength(1, { message: '할인가를 입력하세요.' })
  discountPrice: string;

  @Field({ description: '이벤트 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 이벤트 여부를 입력하세요.' })
  isEvent: boolean;

  @Field(() => PackagePaymentType, {
    description: '패키지 결제방식',
    nullable: true,
  })
  @IsOptional()
  @IsEnum(PackagePaymentType, {
    message: '올바른 패키지 결제 방식을 입력하세요.',
  })
  paymentType: PackagePaymentType;

  @Field(() => Gender, { description: '성별', nullable: true })
  @IsOptional()
  @IsEnum(Gender, { message: '올바른 성별을 입력하세요.' })
  gender: Gender;

  @Field(() => [EnterpriseOnUpdatePackageByAdminInput], {
    description: '기업들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 기업을 입력하세요.' })
  @ArrayNotEmpty({ message: '기업를 입력하세요.' })
  @Type(() => EnterpriseOnUpdatePackageByAdminInput)
  @ValidateNested()
  enterprises: EnterpriseOnUpdatePackageByAdminInput[];
}
