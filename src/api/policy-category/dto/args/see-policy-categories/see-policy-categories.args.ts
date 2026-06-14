import { ArgsType, Field } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength } from 'class-validator';

@ArgsType()
export class SeePolicyCategoriesArgs {
  @Field({
    description: '검색어(약관 종류명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(약관 종류명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;

  @Field({
    description: '약관 위치',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 약관 위치를 입력하세요.',
  })
  @MaxLength(20, {
    message: '약관 위치는 20자 내로 입력하세요.',
  })
  kind: string;
}
