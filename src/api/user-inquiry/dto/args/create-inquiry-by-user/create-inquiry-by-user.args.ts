import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length, MinLength } from 'class-validator';

@ArgsType()
export class CreateInquiryByUserArgs {
  @Field(() => Int, {
    description: '문의 유형 ID',
  })
  @IsInt({
    message: '올바른 문의 유형 ID를 입력하세요.',
  })
  userInquiryCategoryId: number;

  @Field({ description: '내용' })
  @IsString({
    message: '올바른 내용을 입력하세요.',
  })
  @Length(1, 500, {
    message: '내용은 최대 500자 내로 입력 가능합니다.',
  })
  content: string;
}
