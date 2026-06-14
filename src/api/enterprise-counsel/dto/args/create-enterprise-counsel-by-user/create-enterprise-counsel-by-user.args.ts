import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsEmail,
  IsInt,
  IsString,
  Length,
  Min,
  MinLength,
} from 'class-validator';

@ArgsType()
export class CreateEnterpriseCounselByUserArgs {
  @Field({
    description: '기업/단체명',
  })
  @IsString({ message: '올바른 기업/단체명을 입력하세요.' })
  @Length(1, 20, { message: '기업/단체명는 20자 내로 입력하세요.' })
  name: string;

  @Field({
    description: '담당자명',
  })
  @IsString({ message: '올바른 담당자명을 입력하세요.' })
  @Length(1, 10, { message: '담당자명은 10자 내로 입력하세요.' })
  managerName: string;

  @Field({ description: '연락처' })
  @IsString({ message: '올바른 연락처를 입력하세요.' })
  @Length(1, 13, {
    message: '연락처는 13자 내로 입력하세요.',
  })
  managerPhone: string;

  @Field({ description: '이메일' })
  @IsEmail(
    {},
    {
      message: '올바른 이메일을 입력하세요.',
    },
  )
  email: string;

  @Field(() => Int, { description: '검진 인원 수' })
  @IsInt()
  @Min(1, { message: '검진 인원 수는 최소 1인 이상 입력해야 합니다.' })
  memberCount: number;

  @Field({ description: '지역' })
  @IsString({ message: '올바른 지역을 입력하세요.' })
  @MinLength(1, {
    message: '지역을 입력하세요.',
  })
  region: string;

  @Field({
    description: '문의 내용',
  })
  @IsString({ message: '올바른 문의 내용을 입력하세요.' })
  @Length(1, 200, { message: '문의 내용은 200자 내로 입력하세요.' })
  content: string;
}
