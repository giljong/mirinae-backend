import { Field, Int, ObjectType } from '@nestjs/graphql';
import {
  UserInquiry,
  UserInquiryCategory,
  User,
  PersonalInfo,
} from 'src/models';

@ObjectType({ description: '문의 목록 조회 (관리자) output' })
class UserOnSeeAllInquiriesByAdminOutput extends User {
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;
}

@ObjectType({ description: '문의 목록 조회 (관리자) output' })
class UserInquiriesOnSeeAllInquiriesByAdminOutput extends UserInquiry {
  @Field(() => UserInquiryCategory, { description: '문의 종류' })
  userInquiryCategory: UserInquiryCategory;

  @Field(() => UserOnSeeAllInquiriesByAdminOutput, {
    description: '작성한 회원',
  })
  user: UserOnSeeAllInquiriesByAdminOutput;
}

@ObjectType({ description: '문의 목록 조회 (관리자) output' })
export class SeeAllInquiriesByAdminOutput {
  @Field(() => [UserInquiriesOnSeeAllInquiriesByAdminOutput], {
    description: '문의들',
  })
  userInquiries: UserInquiriesOnSeeAllInquiriesByAdminOutput[];

  @Field(() => Int, { description: '총 개수' })
  totalCount: number;
}
