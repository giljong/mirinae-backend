import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PartnershipInquiry } from '..';

@ObjectType({ description: '제휴 문의 종류' })
export class PartnershipInquiryCategory {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '문의 종류 이름' })
  name: string;

  // 제휴 문의들
  partnershipInquiries?: PartnershipInquiry[];
}
