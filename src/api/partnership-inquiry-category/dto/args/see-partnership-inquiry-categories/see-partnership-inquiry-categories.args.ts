import { ArgsType, Field } from '@nestjs/graphql';
import { IsOptional, IsString, MaxLength } from 'class-validator';

@ArgsType()
export class SeePartnershipInquiryCategoriesArgs {
  @Field({
    description: '검색어(제휴문의 카테고리명)',
    nullable: true,
  })
  @IsOptional()
  @IsString({
    message: '올바른 검색어(제휴문의 카테고리명)를 입력하세요.',
  })
  @MaxLength(20, {
    message: '검색어는 20자 내로 입력하세요.',
  })
  searchWord: string;
}
