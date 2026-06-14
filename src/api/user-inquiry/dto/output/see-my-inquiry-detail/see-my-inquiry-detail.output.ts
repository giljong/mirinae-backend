import { Field, ObjectType } from '@nestjs/graphql';
import { UserInquiry, UserInquiryCategory } from 'src/models';

@ObjectType({ description: '내 문의 목록 조회 (회원) output' })
export class SeeMyInquiryDetailOutput extends UserInquiry {
  @Field(() => UserInquiryCategory, { description: '문의 종류' })
  userInquiryCategory: UserInquiryCategory;
}
