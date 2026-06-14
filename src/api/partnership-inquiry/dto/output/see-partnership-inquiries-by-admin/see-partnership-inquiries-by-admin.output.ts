import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PartnershipInquiry, PartnershipInquiryCategory } from 'src/models';

@ObjectType({ description: '제휴문의 목록 조회 (관리자) output' })
class PartnershipInquiriesOnSeePartnershipInquiriesByAdminOutput extends PartnershipInquiry {
  @Field(() => PartnershipInquiryCategory, { description: '제휴문의 카테고리' })
  partnershipInquiryCategory: PartnershipInquiryCategory;
}

@ObjectType({ description: '제휴문의 목록 조회 (관리자) output' })
export class SeePartnershipInquiriesByAdminOutput {
  @Field(() => [PartnershipInquiriesOnSeePartnershipInquiriesByAdminOutput], {
    description: '제휴문의들',
  })
  partnershipInquiries: PartnershipInquiriesOnSeePartnershipInquiriesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
