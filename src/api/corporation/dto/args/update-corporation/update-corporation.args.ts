import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
} from 'class-validator';

@ArgsType()
export class UpdateCorporationArgs {
  @Field({
    description: '법인 로그인 ID',
  })
  @IsString({ message: '올바른 법인 로그인 ID을 입력하세요.' })
  @Length(1, 30, { message: '법인 로그인 ID은 1~30자 내로 입력 가능합니다.' })
  loginId: string;

  @Field({
    description: '사업자 번호',
  })
  @IsNumberString({ message: '올바른 사업자 번호를 입력하세요.' })
  @Length(10, 10, { message: '사업자 번호는 10자 입력 가능합니다.' })
  corporateNumber: string;

  @Field({
    description: '법인명',
  })
  @IsString({ message: '올바른 법인명을 입력하세요.' })
  @Length(1, 30, { message: '법인명은 1~30자 내로 입력 가능합니다.' })
  name: string;

  @Field({
    description: '우편번호',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 우편번호을 입력하세요.' })
  @Length(5, 6, { message: '우편번호은 5~6자 내로 입력 가능합니다.' })
  zip: string | null = null;

  @Field({
    description: '주소',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 주소를 입력하세요.' })
  @Length(1, 30, { message: '주소를 1~30자 내로 입력 가능합니다.' })
  address: string | null = null;

  @Field({
    description: '상세주소',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 상세주소를 입력하세요.' })
  @Length(1, 30, { message: '상세주소는 1~30자 내로 입력 가능합니다.' })
  addressDetail: string | null = null;

  @Field({
    description: '대표자명',
  })
  @IsString({ message: '올바른 대표자명을 입력하세요.' })
  @Length(1, 20, { message: '대표자명은 1~20자 내로 입력 가능합니다.' })
  representative: string;

  @Field({
    description: '연락처',
  })
  @IsNumberString({ message: '올바른 연락처를 입력하세요.' })
  @Length(10, 13, { message: '연락처는 10~13자 입력 가능합니다.' })
  representativePhone: string;
}
