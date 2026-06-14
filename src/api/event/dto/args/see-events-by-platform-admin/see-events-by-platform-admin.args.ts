import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsInt,
  Min,
  Max,
  IsOptional,
  IsString,
  MaxLength,
} from 'class-validator';

@ArgsType()
export class SeeEventsByPlatformAdminArgs {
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
    description: '검색어(패키지명, 병원명, 제목)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(패키지명, 병원명, 제목)를 입력하세요.',
  })
  @MaxLength(100, {
    message: '검색어는 100자 내로 입력하세요.',
  })
  searchWord: string;
}
