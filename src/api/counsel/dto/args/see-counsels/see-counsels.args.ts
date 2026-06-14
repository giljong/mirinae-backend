import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';
import { CounselSearchDateType, CounselStatusType } from 'src/models';

@ArgsType()
export class SeeCounselsArgs {
  @Field(() => Int, { description: '가져올 개수' })
  @IsInt({
    message: '올바른 take 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  @Max(1000, {
    message: 'take 값은 1,000 이하로 입력하세요.',
  })
  take: number;

  @Field(() => Int, { description: '시작할 지점' })
  @IsInt({
    message: '올바른 skip 값이 아닙니다.',
  })
  @Min(0, { message: 'take 값은 0 이상으로 입력하세요.' })
  skip: number;

  @Field({
    description: '검색어(회원명, 패키지명, 병원명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(회원명, 패키지명, 병원명)를 입력하세요.',
  })
  @Length(1, 100, {
    message: '검색어는 100자 내로 입력하세요.',
  })
  searchWord: string;

  @Field({ description: '아이디(이메일)', nullable: true })
  @IsOptional()
  @IsEmail(
    {},
    {
      message: '올바른 아이디(이메일)를 입력하세요.',
    },
  )
  email: string;

  @Field(() => CounselStatusType, {
    description: '상담 진행상태',
    nullable: true,
  })
  @IsOptional()
  @IsEnum(CounselStatusType, {
    message: '올바른 상담 진행상태를 입력하세요.',
  })
  latestCounselStatusType: CounselStatusType;

  @Field(() => CounselSearchDateType, {
    description: '상담 검색 날짜 종류',
    nullable: true,
  })
  @IsOptional()
  @IsEnum(CounselSearchDateType, {
    message: '올바른 상담 검색 날짜 종류를 입력하세요.',
  })
  counselSearchDateType: CounselSearchDateType;

  @Field(() => Date, { description: '시작일', nullable: true })
  @IsOptional()
  @IsDate({ message: '올바른 시작일을 입력하세요.' })
  startedAt: Date;

  @Field(() => Date, { description: '종료일', nullable: true })
  @IsOptional()
  @IsDate({ message: '올바른 종료일을 입력하세요.' })
  endedAt: Date;

  @Field(() => Boolean, { description: '정확한 검색어 여부', nullable: true })
  @IsOptional()
  @IsBoolean({ message: '올바른 정확한 검색어 여부를 입력하세요.' })
  isExact: boolean;
}
