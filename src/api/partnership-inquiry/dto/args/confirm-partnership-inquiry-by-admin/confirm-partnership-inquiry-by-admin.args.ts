import { ArgsType, Field, Int } from '@nestjs/graphql';
import { IsInt } from 'class-validator';

@ArgsType()
export class ConfirmPartnershipInquiryByAdminArgs {
  @Field(() => Int, { description: '제휴문의 ID' })
  @IsInt({
    message: '올바른 제휴문의 ID가 아닙니다.',
  })
  id: number;
}
