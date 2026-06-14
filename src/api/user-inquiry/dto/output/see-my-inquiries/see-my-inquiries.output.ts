import { Field, Int, ObjectType } from '@nestjs/graphql';
import { UserInquiry, UserInquiryCategory } from 'src/models';

@ObjectType({ description: '내 문의 목록 조회 (회원) output' })
class InquiriesOnSeeMyInquiriesOutput extends UserInquiry {
  @Field(() => UserInquiryCategory, { description: '문의 종류' })
  userInquiryCategory: UserInquiryCategory;
}

@ObjectType({ description: '내 문의 목록 조회 (회원) output' })
export class SeeMyInquiriesOutput {
  @Field(() => [InquiriesOnSeeMyInquiriesOutput], {
    description: '문의들',
  })
  userInquiries: InquiriesOnSeeMyInquiriesOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
