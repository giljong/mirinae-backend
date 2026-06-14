import { ArgsType, Field, Float, Int } from '@nestjs/graphql';
import {
  IsEnum,
  IsInt,
  IsNumber,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PackageType } from 'src/models';
import { OrderDirection } from 'src/models/enums/order-direction.enum';
import { PackageSortStandard } from 'src/models/enums/package-sort-standard.enum';

@ArgsType()
export class SeeMyFavoritePackagesByUserArgs {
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

  @Field(() => PackageType, {
    description: '패키지 종류(일반/기업)',
  })
  @IsEnum(PackageType, {
    message: '올바른 기업 추천 코드를 입력하세요.',
  })
  packageType: PackageType;

  @Field(() => PackageSortStandard, {
    description: '패키지 검색 조건 (거리순/가격순)',
  })
  @IsEnum(PackageSortStandard, {
    message: '올바른 패키지 검색 조건 (거리순/가격순)을 입력하세요.',
  })
  packageSortStandard: PackageSortStandard;

  @Field(() => OrderDirection, {
    description: '패키지 정렬 방향 (오름차순/내림차순)',
  })
  @IsEnum(OrderDirection, {
    message: '올바른 정렬 방향(오름차순/내림차순)을 입력하세요.',
  })
  orderDirection: OrderDirection;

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
}
