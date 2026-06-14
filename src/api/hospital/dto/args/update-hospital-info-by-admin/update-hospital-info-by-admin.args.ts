import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Max,
  MaxLength,
  Min,
} from 'class-validator';

@ArgsType()
export class UpdateHospitalInfoByAdminArgs {
  @Field(() => Int, { description: '병원 코드' })
  @IsInt({
    message: '올바른 병원 코드를 입력하세요.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  code: number;

  @Field({ description: '병원명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 병원명을 입력하세요.' })
  @Length(2, 30, { message: '병원명은 2~30자 사이로 입력 가능합니다.' })
  name: string;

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

  @Field(() => Float, { description: '위도', nullable: true })
  @IsOptional()
  @IsNumber(
    {},
    {
      message: '올바른 위도 (latitude) 값이 아닙니다.',
    },
  )
  @Min(-85.05112878, { message: '위도는 최소 -85.05112878도 입니다.' })
  @Max(85.05112878, { message: '위도는 최대 85.05112878도 입니다.' })
  latitude: number;

  @Field(() => Float, { description: '경도', nullable: true })
  @IsOptional()
  @IsNumber(
    {},
    {
      message: '올바른 경도 (longitude) 값이 아닙니다.',
    },
  )
  @Min(-180, { message: '경도는 최소 -180도 입니다.' })
  @Max(180, { message: '경도는 최대 180도 입니다.' })
  longitude: number;

  @Field({ description: '전화번호', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '연락처는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field({ description: '담당자명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 담당자명을 입력하세요.' })
  @MaxLength(10, {
    message: '담당자명은 10자 이내로 입력하세요.',
  })
  managerName: string;

  @Field({ description: '담당자 연락처', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 담당자 연락처를 입력하세요.' })
  @MaxLength(13, {
    message: '담당자 연락처는 13자 내로 입력하세요.',
  })
  managerPhone: string;

  @Field({ description: '제휴 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 제휴 여부를 입력하세요.' })
  isPartner: boolean;

  @Field(() => Int, { description: '수수료(%)', nullable: true })
  @IsOptional()
  @IsNumber({}, { message: '올바른 수수료(%)를 입력하세요' })
  @Min(0, { message: '수수료는 최소 0% 입니다.' })
  @Max(100, { message: '수수료는 최대 100% 입니다.' })
  fee: number;

  @Field({ description: '병원 설명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 병원 설명을 입력하세요.' })
  @Length(1, 10000, {
    message: '병원 설명은 10000자 이내로 입력하세요.',
  })
  description: string;

  @Field({ description: '주차 정보', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 주차 정보를 입력하세요.' })
  @Length(1, 10000, {
    message: '주차 정보는 10000자 이내로 입력하세요.',
  })
  park: string;

  @Field({ description: '부과세 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 부과세 여부를 입력하세요.' })
  isVat: boolean;
}
