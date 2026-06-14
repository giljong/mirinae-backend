import { Field, ObjectType } from '@nestjs/graphql';
import {
  EnterpriseCode,
  PersonalInfo,
  Reserver,
  Review,
  UserInquiry,
  WithdrawalCategory,
} from '..';
import { LoginKind, Role } from '../enums';

@ObjectType({ description: '회원' })
export class User {
  id: string;

  @Field(() => Role, { description: '권한' })
  role: Role;

  @Field(() => LoginKind, { description: '로그인 종류' })
  kind: LoginKind;

  @Field({ description: '아이디(이메일)' })
  email: string;

  // 비밀번호
  password?: string;

  @Field({ description: '소셜 로그인 ID', nullable: true })
  socialLoginId?: string;

  // impUid
  impUid: string;

  // uniqueKey
  uniqueKey: string;

  // 삭제 여부
  isDelete: boolean;

  @Field(() => Date, { description: '탈퇴일', nullable: true })
  deletedAt: Date;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => Date, { description: '수정일' })
  updatedAt: Date;

  // 사용자 정보
  @Field(() => PersonalInfo, { description: '사용자 정보' })
  personalInfo: PersonalInfo;

  // 탈퇴 사유
  @Field(() => WithdrawalCategory, {
    description: '탈퇴 사유',
    nullable: true,
  })
  withdrawalCategory?: WithdrawalCategory;

  // 문의들
  userInquiries?: UserInquiry[];

  // 이용 후기
  reviews?: Review[];

  // 기업 코드들
  enterpriseCodes?: EnterpriseCode[];

  // 추가 예약자들
  reservers?: Reserver[];
}
