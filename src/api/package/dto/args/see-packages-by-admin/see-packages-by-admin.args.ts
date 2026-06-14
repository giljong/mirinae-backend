import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsBoolean,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { PackageType } from 'src/models';

@ArgsType()
export class SeePackagesByAdminArgs {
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

  @Field(() => PackageType, { description: '패키지 종류', nullable: true })
  @IsOptional()
  @IsEnum(PackageType, { message: '올바른 패키지 종류를 입력하세요.' })
  packageType: PackageType;

  @Field({
    description: '이벤트 여부',
    nullable: true,
  })
  @IsOptional()
  @IsBoolean({
    message: '올바른 이벤트 여부를 입력하세요.',
  })
  isEvent: boolean;

  @Field({
    description: '검색어(패키지명, 병원명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(패키지명, 병원명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;
}
