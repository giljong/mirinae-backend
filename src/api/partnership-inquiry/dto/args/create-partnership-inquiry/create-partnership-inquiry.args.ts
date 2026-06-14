import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsEmail,
  IsInt,
  IsNumberString,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

@ArgsType()
export class CreatePartnershipInquiryArgs {
  @Field(() => Int, { description: '제휴문의 유형' })
  @IsInt({
    message: '올바른 제휴문의 유형 값이 아닙니다.',
  })
  partnershipInquiryCategoryId: number;

  @Field({
    description: '기업/단체명',
  })
  @IsString({ message: '올바른 기업/단체명을 입력하세요.' })
  @Length(1, 20, { message: '기업/단체명는 20자 내로 입력하세요.' })
  groupName: string;

  @Field(() => Int, { description: '기업 근로자 수', nullable: true })
  @Min(0, { message: '근로자는 0명 보다 많아야합니다.' })
  @Max(10000, { message: '근로자 수는 10000명 이하여야합니다.' })
  @IsInt({ message: '올바른 기업 근로자 수 값이 아닙니다.' })
  @IsOptional()
  empNum: number;

  @Field({ description: '사업장 소재지', nullable: true })
  @IsString({ message: '올바른 주소를 입력하세요' })
  @Length(1, 50, { message: '주소는 50자 내로 입력하세요' })
  @IsOptional()
  groupAddress: string;

  @Field({
    description: '담당자명',
  })
  @IsString({ message: '올바른 담당자명을 입력하세요.' })
  @Length(1, 10, { message: '담당자명은 10자 내로 입력하세요.' })
  managerName: string;

  @Field({ description: '이메일' })
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;

  @Field({ description: '연락처' })
  @IsNumberString({ message: '올바른 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '연락처는 13자 내로 입력하세요.',
  })
  phone: string;

  @Field({
    description: '문의 내용',
  })
  @IsString({ message: '올바른 문의 내용을 입력하세요.' })
  @Length(1, 500, { message: '문의 내용은 500자 내로 입력하세요.' })
  content: string;
}
