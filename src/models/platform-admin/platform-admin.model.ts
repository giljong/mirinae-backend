import { Field, ObjectType } from '@nestjs/graphql';
import {
  PlatformAdminRole,
  Faq,
  UserInquiry,
  Notice,
  Policy,
  EnterpriseCounsel,
  Reserver,
} from '..';
import { Role } from '../enums';

@ObjectType({ description: '플랫폼 관리자' })
export class PlatformAdmin {
  id: string;

  @Field(() => Role, { description: '권한' })
  role: Role;

  @Field({ description: '이메일(아이디)', nullable: true })
  email: string;

  // 비밀번호
  password: string;

  @Field({ description: 'OTP Secret', nullable: true })
  otpSecret?: string;

  @Field({ description: '이름' })
  name: string;

  @Field({ description: '연락처', nullable: true })
  phone: string;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => [PlatformAdminRole], { description: '관리자 권한들' })
  platformAdminRoles: PlatformAdminRole[];

  // 1:1문의들
  userInquiries?: UserInquiry[];

  // 공지사항들
  notices?: Notice[];

  // 약관들
  policies?: Policy[];

  // FAQ들
  faqs?: Faq[];

  // 기업/단체 상담들
  enterpriseCounsels?: EnterpriseCounsel[];

  // 등록한 추가 예약자들
  reservers?: Reserver[];
  // 추가 예액자들
}
