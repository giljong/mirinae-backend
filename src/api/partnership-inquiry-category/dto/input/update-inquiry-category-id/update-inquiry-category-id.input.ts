import { InputType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@InputType()
export class UpdateInquiryCategoryIdInput {
  @Field(() => Int, { description: '제휴문의 카테고리 ID' })
  @IsInt({ message: '올바른 제휴문의 카테고리 ID를 입력하세요.' })
  id: number;
}
