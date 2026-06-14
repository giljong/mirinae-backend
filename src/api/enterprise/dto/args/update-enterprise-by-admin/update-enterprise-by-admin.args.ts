import { ArgsType, Field } from '@nestjs/graphql';
import {
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Matches,
  MinLength,
} from 'class-validator';
import { regexCorprateNumber } from 'src/utils';

@ArgsType()
export class UpdateEnterpriseByAdminArgs {
  @Field({ description: '기업 ID' })
  @IsString({
    message: '올바른 기업 ID 값을 입력하세요.',
  })
  @MinLength(1, {
    message: '기업 ID 를 입력하세요.',
  })
  id: string;

  @Field({ description: '회사명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 회사명을 입력하세요.' })
  @Length(1, 30, { message: '회사명은 1~30자 사이로 입력 가능합니다.' })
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

  @Field({ description: '사업자 번호', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 사업자 번호를 입력하세요.' })
  @Matches(regexCorprateNumber, {
    message: `사업자 번호는 '-'을 포함하여 정확히 입력하세요.`,
  })
  corporateNumber: string;

  @Field({ description: '전화번호', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 전화번호를 입력하세요.' })
  @Length(1, 13, {
    message: '전화번호는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field({ description: '대표자명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 대표자명을 입력하세요.' })
  @Length(1, 10, {
    message: '대표자명은 10자 이내로 입력하세요.',
  })
  representative: string;

  @Field({ description: '담당자명', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 담당자명을 입력하세요.' })
  @Length(1, 10, {
    message: '담당자명은 10자 이내로 입력하세요.',
  })
  managerName: string;

  @Field({ description: '담당자 연락처', nullable: true })
  @IsOptional()
  @IsString({ message: '올바른 담당자 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '담당자 연락처는 1~13자 내로 입력하세요.',
  })
  managerPhone: string;
}
