import { ArgsType, Field } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

@ArgsType()
export class SeeEnterprisePackagesArgs {
  @Field(() => String, { description: '기업 코드', nullable: true })
  @IsOptional()
  @IsString({
    message: '올바른 기업 코드 값이 아닙니다.',
  })
  @MinLength(0, { message: '올바른 기업 코드를 입력하세요.' })
  code: string;

  @Field({
    description: '검색어(패키지명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(패키지명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;
}
