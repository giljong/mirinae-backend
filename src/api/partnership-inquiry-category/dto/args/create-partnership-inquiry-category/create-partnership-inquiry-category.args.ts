import { ArgsType, Field } from '@nestjs/graphql';
import { IsString, MaxLength } from 'class-validator';

@ArgsType()
export class CreatePartnershipInquiryCategoryArgs {
  @Field({
    description: '제휴문의 카테고리명',
  })
  @IsString({
    message: '올바른 제휴문의 카테고리명를 입력하세요.',
  })
  @MaxLength(20, {
    message: '카테고리명은 20자 내로 입력하세요.',
  })
  name: string;
}
