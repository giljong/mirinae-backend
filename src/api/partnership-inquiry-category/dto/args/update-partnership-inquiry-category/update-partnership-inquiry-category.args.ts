import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt, IsString } from 'class-validator';

@ArgsType()
export class UpdatePartnershipInquiryCategoryArgs {
  @Field(() => Int, { description: '제휴문의 ID' })
  @IsInt({
    message: '올바른 제휴 문의 ID가 아닙니다.',
  })
  id: number;

  @Field({ description: '문의 진행 사항' })
  @IsString({ message: '올바른 문의 진행 사항을 입력하세요.' })
  name: string;
}
