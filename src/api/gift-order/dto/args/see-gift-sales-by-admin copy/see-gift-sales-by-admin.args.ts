import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsInt,
  Max,
  IsOptional,
  IsString,
  Min,
  MaxLength,
  IsDate,
} from 'class-validator';

@ArgsType()
export class SeeGiftSalesByAdminArgs {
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
    description: '검색어(상품명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({ message: '올바른 검색어(상품명)를 입력하세요.' })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string = null;

  @Field(() => Date, {
    description: '검색 시작일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({ message: '올바른 검색 시작일을 입력하세요.' })
  startedAt: string | null = null;

  @Field(() => Date, {
    description: '검색 종료일',
    nullable: true,
  })
  @IsOptional()
  @IsDate({ message: '올바른 검색 종료일을 입력하세요.' })
  endedAt: string | null = null;
}
