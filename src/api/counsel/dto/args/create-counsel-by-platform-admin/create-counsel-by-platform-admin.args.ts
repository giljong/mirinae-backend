import { ArgsType, Field, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  MaxLength,
  Min,
  ValidateNested,
} from 'class-validator';
import { PackageOnCreateCounselByPlatformAdminInput } from '../../input';
import { PackagePaymentType } from 'src/models';

@ArgsType()
export class CreateCounseByPlatformAdminlArgs {
  @Field(() => Int, { description: '패키지 ID' })
  @IsInt({ message: '올바른 패키지 ID를 입력하세요.' })
  @Min(0, { message: '올바른 패키지 ID를 입력하세요.' })
  packageId: number;

  @Field(() => Date, { description: '1희망 일자' })
  @IsDate({ message: '올바른 1희망 일자를 입력하세요.' })
  desiredDate1: Date;

  @Field(() => Date, { description: '2희망 일자' })
  @IsDate({ message: '올바른 2희망 일자를 입력하세요.' })
  desiredDate2: Date;

  @Field({ description: '우편 번호', nullable: true })
  @IsOptional()
  @IsNumberString({}, { message: '올바른 우편 번호를 입력하세요.' })
  @Length(5, 6, {
    message: '우편번호는 5~6자 내로 입력하세요.',
  })
  zip: string;

  @Field({ description: '주소', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '주소는 50자 이내로 입력하세요.',
  })
  address: string;

  @Field({ description: '상세 주소', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 상세 주소를 입력하세요.' })
  @Length(1, 50, {
    message: '상세 주소는 50자 이내로 입력하세요.',
  })
  addressDetail: string;

  @Field(() => [PackageOnCreateCounselByPlatformAdminInput], {
    description: '선택 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 선택 검사를 입력하세요.' })
  @Type(() => PackageOnCreateCounselByPlatformAdminInput)
  @ValidateNested()
  packageChoices: PackageOnCreateCounselByPlatformAdminInput[];

  @Field(() => [PackageOnCreateCounselByPlatformAdminInput], {
    description: '추가 검사들',
    nullable: true,
  })
  @IsOptional()
  @IsArray({ message: '올바른 추가 검사를 입력하세요.' })
  @Type(() => PackageOnCreateCounselByPlatformAdminInput)
  @ValidateNested()
  packageAdds: PackageOnCreateCounselByPlatformAdminInput[];

  @Field({ description: '국가검진 진행 여부' })
  @IsBoolean({ message: '올바른 국가검진 진행여부를 입력하세요.' })
  isNational: boolean;

  @Field(() => Int, { description: '비회원 ID', nullable: true })
  @IsOptional()
  @IsInt({ message: '올바른 비회원 ID를 입력하세요.' })
  reserverId: number;

  @Field(() => String, { description: '회원 이메일', nullable: true })
  @IsOptional()
  @IsEmail(
    {},
    {
      message: '올바른 회원 이메일을 입력하세요.',
    },
  )
  userEmail: string;

  @Field(() => PackagePaymentType, { description: '결제 방식' })
  @IsEnum(PackagePaymentType, { message: '올바른 결제 방식을 입력하세요.' })
  paymentType: PackagePaymentType;

  @Field({ description: '상담 내용', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 상담내용을 입력해주세요.' })
  @MaxLength(200, { message: '상담내용은 최대 200자 내로 입력 가능합니다.' })
  content: string;
}
