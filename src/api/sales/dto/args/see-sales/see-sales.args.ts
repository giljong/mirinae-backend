import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsDate,
  IsEmail,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  MinLength,
} from 'class-validator';
import { PackageType } from 'src/models';

@ArgsType()
export class SeeSalesArgs {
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

  @Field({ description: '이메일', nullable: true })
  @IsOptional()
  @IsEmail({}, { message: '이메일 형식이 올바르지 않습니다.' })
  email: string;

  @Field({
    description: '검색어(이름, 패키지명, 병원명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(이름, 패키지명, 병원명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;

  @Field(() => Int, { description: '병원 코드', nullable: true })
  @IsOptional()
  @IsInt({
    message: '올바른 병원 코드 값이 아닙니다.',
  })
  @Min(0, { message: '올바른 병원 코드를 입력하세요.' })
  hospitalCode: number;

  @Field({ description: '기업 코드', nullable: true })
  @IsOptional()
  @IsString({
    message: '올바른 기업 코드 값이 아닙니다.',
  })
  @MinLength(1, { message: '올바른 기업 코드를 입력하세요.' })
  enterpriseCode: string;

  @Field(() => PackageType, { description: '패키지 종류', nullable: true })
  @IsOptional()
  @IsEnum(PackageType, { message: '올바른 패키지 종류를 입력하세요.' })
  packageType: PackageType;

  @Field({ description: '패키지 코드', nullable: true })
  @IsOptional()
  @IsString({
    message: '올바른 패키지 코드 값이 아닙니다.',
  })
  @MinLength(1, { message: '올바른 패키지 코드를 입력하세요.' })
  packageCode: string;

  @Field({
    description: '검색 시작일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({
    message: '올바른 검색 시작일을 입력하세요.',
  })
  startedAt: Date;

  @Field({
    description: '검색 종료일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({
    message: '올바른 검색 종료일을 입력하세요.',
  })
  endedAt: Date;
}
