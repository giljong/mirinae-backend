import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import { Type } from 'class-transformer';
import {
  IsArray,
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  Min,
  MaxLength,
  ValidateNested,
} from 'class-validator';
import {
  OrderDirection,
  PackageGender,
  PackageSortStandard,
  ViewBy,
} from 'src/models';
import { PriceOnSeePackageByUserInput } from '../../input';

@ArgsType()
export class SeePackagesByUserArgs {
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

  @Field(() => Float, { description: '위도 (latitude)' })
  @IsNumber(
    {},
    {
      message: '올바른 위도 (latitude) 값이 아닙니다.',
    },
  )
  latitude: number;

  @Field(() => Float, { description: '경도 (longitude)' })
  @IsNumber(
    {},
    {
      message: '올바른 경도 (longitude) 값이 아닙니다.',
    },
  )
  longitude: number;

  @Field(() => [Int], { description: '시도 코드', nullable: true })
  @IsOptional()
  @IsInt({
    message: '올바른 시도 코드 값이 아닙니다.',
    each: true,
  })
  siDoCd: number[];

  @Field(() => [Int], { description: '병원 등급 ID 배열' })
  @IsArray({
    message: '올바른 병원 등급 ID 배열 값이 아닙니다.',
  })
  hospitalClasseIds: number[];

  @Field({
    description: '검색어(병원명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(병원명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;

  @Field({
    description: '기업 추천 코드',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 기업 추천 코드를 입력하세요.',
  })
  @MaxLength(20, {
    message: '기업 추천 코드는 20자 내로 입력하세요.',
  })
  usableEnterpriseCode: string;

  @Field(() => PackageSortStandard, {
    description: '패키지 검색 조건 (거리순/가격순/조회순)',
  })
  @IsEnum(PackageSortStandard, {
    message: '올바른 패키지 검색 조건 (거리순/가격순/조회순)을 입력하세요.',
  })
  packageSortStandard: PackageSortStandard;

  @Field(() => OrderDirection, {
    description: '패키지 정렬 방향 (오름차순/내림차순)',
    nullable: true,
  })
  @IsOptional()
  @IsEnum(OrderDirection, {
    message: '올바른 정렬 방향(오름차순/내림차순)을 입력하세요.',
  })
  orderDirection: OrderDirection;

  @Field(() => [PackageGender], {
    description: '패키지 검색 조건 (성별)',
    nullable: true,
  })
  @IsOptional()
  @IsEnum(PackageGender, {
    message: '올바른 패키지 검색 조건 (성별)을 입력하세요.',
    each: true,
  })
  gender: PackageGender[];

  @Field(() => ViewBy, {
    description: '보기 기준',
    defaultValue: ViewBy.PACKAGE,
  })
  @IsEnum(ViewBy, { message: '올바른 보기 기준을 입력하세요.' })
  viewBy: ViewBy;

  @Field(() => [String], {
    description: '주요 검진 종류',
    nullable: 'itemsAndList',
  })
  @IsString({
    message: '올바른 검진 종류를 입력하세요.',
    each: true,
  })
  @IsOptional()
  checkupType: string[];

  @Field(() => Boolean, { description: '이벤트 여부', nullable: true })
  @IsOptional()
  event: boolean;

  @Field(() => Int, { description: '병원 코드', nullable: true })
  @IsOptional()
  hospitalCode: number;

  @Field(() => [PriceOnSeePackageByUserInput], {
    description: '가격 범위',
    nullable: true,
  })
  @IsOptional()
  @Type(() => PriceOnSeePackageByUserInput)
  @ValidateNested()
  priceRange: PriceOnSeePackageByUserInput[];
}
