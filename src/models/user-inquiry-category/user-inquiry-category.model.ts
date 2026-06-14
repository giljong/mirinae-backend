import { Field, Int, ObjectType } from '@nestjs/graphql';
import { UserInquiry } from '..';

@ObjectType({ description: '1:1 문의 종류' })
export class UserInquiryCategory {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '문의 종류 이름' })
  name: string;

  // 삭제여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  // 문의들
  userInquiries?: [UserInquiry];
}
