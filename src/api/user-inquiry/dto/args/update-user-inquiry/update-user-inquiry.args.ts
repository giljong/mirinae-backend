import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString, Length, Min } from 'class-validator';

@ArgsType()
export class UpdateUserInquiryArgs {
  @Field(() => Int, {
    description: '문의 ID',
  })
  @IsInt({
    message: '올바른 문의 ID를 입력하세요.',
  })
  @Min(0, { message: '올바른 문의 ID를 입력하세요.' })
  id: number;

  @Field(() => Int, {
    description: '문의 카테고리 ID',
  })
  @IsInt({
    message: '올바른 문의 카테고리 ID를 입력하세요.',
  })
  @Min(0, { message: '올바른 문의 카테고리 ID를 입력하세요.' })
  userInquiryCategoryId: number;

  @Field({ description: '내용' })
  @IsString({
    message: '올바른 내용을 입력하세요.',
  })
  @Length(1, 10000, {
    message: '내용은 최대 10,000자 내로 입력 가능합니다.',
  })
  content: string;
}
