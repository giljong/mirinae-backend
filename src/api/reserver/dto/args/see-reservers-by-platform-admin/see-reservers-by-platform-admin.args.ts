import { ArgsType, Field, Int } from '@nestjs/graphql';
import {
  IsOptional,
  IsString,
  MaxLength,
  IsInt,
  Min,
  Max,
  IsEmail,
} from 'class-validator';

@ArgsType()
export class SeeReserversByPlatformAdminArgs {
  @Field({
    description: '검색어(이메일, 이름, 휴대폰, 신청인 이름)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(이메일, 이름, 휴대폰, 신청인 이름)을 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;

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
  @IsEmail({}, { message: '올바른 이메일을 입력하세요.' })
  email?: string;
}
