import { Field, Int, ObjectType } from '@nestjs/graphql';
import { Counsel, PlatformAdmin, User } from '..';
import { Gender } from '../enums';

@ObjectType({ description: '추가 예약자' })
export class Reserver {
  @Field(() => Int, { description: 'ID' })
  id: number;

  @Field({ description: '추가 예약자명' })
  name: string;

  @Field({ description: '생년월일', nullable: true })
  birth?: string;

  @Field({ description: '연락처', nullable: true })
  phone?: string;

  @Field(() => Gender, { description: '성별', nullable: true })
  gender?: Gender;

  @Field({ description: '이메일', nullable: true })
  email?: string;

  @Field({ description: '우편번호', nullable: true })
  zip?: string;

  @Field({ description: '주소', nullable: true })
  address?: string;

  @Field({ description: '상세 주소', nullable: true })
  addressDetail?: string;

  @Field({ description: '관계', nullable: true })
  relation?: string;

  @Field({ description: '외국인 여부', nullable: true })
  isForeigner?: boolean;

  // 삭제 여부
  isDelete: boolean;

  @Field({ description: '개인정보 수집 및 이용동의 동의 여부', nullable: true })
  isAgree?: boolean;

  @Field(() => Date, { description: '생성일' })
  createdAt: Date;

  @Field(() => User, { description: '신청인', nullable: true })
  user?: User;

  @Field({ description: '메모', nullable: true })
  memo?: string;

  // 생성한 관리자
  platformAdmin?: PlatformAdmin;

  // 상담들
  counsels?: Counsel[];
}
