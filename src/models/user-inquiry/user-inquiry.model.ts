import { Field, Int, ObjectType } from '@nestjs/graphql';
import { PlatformAdmin, UserInquiryCategory, User } from '..';

@ObjectType({ description: '권한' })
export class UserInquiry {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '내용' })
  content: string;

  @Field({ description: '답변', nullable: true })
  reply?: string;

  @Field(() => Date, { description: '답변 날짜', nullable: true })
  repliedAt?: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 작성한 회원
  user: User;

  // 문의 종류
  userInquiryCategory: UserInquiryCategory;

  // 답변한 관리자
  platformAdmin?: PlatformAdmin;
}
