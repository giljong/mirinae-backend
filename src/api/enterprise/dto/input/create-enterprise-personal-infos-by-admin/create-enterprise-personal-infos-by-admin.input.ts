import { Field, InputType } from '@nestjs/graphql';
import {
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Matches,
} from 'class-validator';
import { regexBirth } from 'src/utils';

@InputType({ description: '기업 사용자 정보 생성 (관리자) input' })
export class CreateEnterprisePersonalInfosByAdminInput {
  @Field({ description: '이름' })
  @IsString({ message: '올바른 이름을 입력하세요.' })
  @Length(1, 10, {
    message: '이름은 10자 이내로 입력하세요.',
  })
  name: string;

  @Field({ description: '연락처' })
  @IsString({ message: '연락처는 숫자만 입력해야 합니다.' })
  @Length(1, 13, {
    message: '연락처는 1~13자 내로 입력하세요.',
  })
  phone: string;

  @Field({ description: '생년월일' })
  @IsString({ message: '올바른 생년월일을 입력하세요.' })
  @Matches(regexBirth, {
    message: '생년월일을 YYYY-MM-DD 형식으로 정확히 입력하세요.',
  })
  birth: string;

  @Field({ description: '기업명' })
  @IsString({ message: '올바른 기업명을 입력하세요.' })
  @IsString({ message: '올바른 기업명을 입력하세요.' })
  @Length(1, 30, {
    message: '기업명은 30자 이내로 입력하세요.',
  })
  enterpriseName: string;

  @Field({ description: '기업 코드' })
  @IsString({ message: '올바른 기업 코드 입력하세요.' })
  @Length(9, 9, {
    message: '기업 코드 9자를 입력하세요.',
  })
  enterpriseCode: string;

  @Field({ description: '기본 지원금', nullable: true })
  @IsNumberString({ message: '올바른 기본 지원금을 입력하세요' })
  @Length(0, 8, { message: '올바른 기본 지원금 범위는 8자리 이하입니다.' })
  @IsOptional()
  basicMoney: string;
}
